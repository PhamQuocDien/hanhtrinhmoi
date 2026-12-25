# Stage 1 Operations Runbook

Detailed evidence and acceptance status: [Stage 1 Audit Report](STAGE1-AUDIT-REPORT.md).

## Current production facts (verified 2026-12-25)

- Render Web Service: `hanhtrinhmoi`, Free plan, Singapore, one instance.
- Render branch: `main`; auto deploy on commit is enabled.
- Production build command remains `npm install` at the time of this audit; the Render service configuration tool available here is read-only, so the service setting has not been changed. The Stage 1 PR now contains a lockfile and is converting all GitHub CI workflows to `npm ci`; Render must be changed to `npm ci` in the Dashboard after merge, subject to the backup/restore release gate.
- MongoDB Atlas project: `HanhTrinhMoi-Production`; cluster: `HanhTrinhMoiFree`, Free tier, MongoDB 8.0.40, state `IDLE`.
- Production database: `hanhtrinhmoi_prod`; Atlas metadata lists 21 collections.
- The application was observed connecting to `hanhtrinhmoi_prod` in Render runtime logs.
- A separate Free cluster exists in the other Atlas project `Project 0`, but its `Cluster0` already contains unrelated databases (`devhub`, `hanhtrinhmoi`, `sample_mflix`, `test`, `vnt_empire`). It was not used as a restore target.
- No OPEN or TRACKING Atlas alerts were returned in the inspection.
- Atlas Performance Advisor returned no data; the current Free cluster does not provide the same advisor/backup capabilities as dedicated clusters.

## Dependency security finding

A clean dependency resolution on Node.js 26 generated the first npm lockfile in CI and ran `npm audit`.

Before remediation, npm reported:
- 3 Critical top-level vulnerable packages: `connect-mongo`, `mongodb`, and `mongoose`.
- The previous tree also resolved `multer@1.4.5-lts.2`. Although npm audit did not count this in the initial totals, upstream Multer advisories covered the 1.x line: GHSA-wc9g-mqfw-jrwm (High crafted multipart field-name DoS, fixed 2.3.0) and GHSA-72gw-mp4g-v24j (High deeply nested field-name DoS, fixed 2.2.0). The application upload route is admin-only, uses a synchronous `fileFilter` and accepts one DOCX file, but the dependency was still updated.
- The affected MongoDB driver advisory included GHSA-qmhq-mh7j-xr7c (fixed in mongodb 7.8.0), GHSA-77w5-j825-v4qm (MongoDB driver 6.x fix 6.22.0 / 7.x fix 7.8.0), and GHSA-c5cf-gf4q-92vj (7.9.0 or later).
- The isolated PR branch pins `connect-mongo` 6.0.0, `mongoose` 9.13.6 and the shared `mongodb` driver 7.9.1. The final lockfile confirms these exact versions and removes the nested MongoDB driver version split.
- The PR pins `multer` 2.5.0. Upstream v2.5.0 fixes GHSA-q7qp-rjg7-q26m (High asynchronous `fileFilter` teardown DoS) in the `>=2.0.0, <2.5.0` range; the pre-upgrade app used a synchronous `fileFilter`, but the current patched line was selected.
- The admin DOCX route limits uploads to one file <=10 MB, no text fields, one multipart part, 100-byte field names, nesting depth 1, array index 10 and 100 header pairs. The client appends only the `file` field.
- Final `npm audit --json` on the current PR head reports 0 Critical, 0 High, 0 Moderate and 0 Low vulnerabilities. The `npm audit --audit-level=high` gate passes.
- Mongoose 9 is a major upgrade. Node.js 26 installation, `npm ci`, syntax/configuration checks and all 168 regression tests pass on the current PR head.
- The PR pins Node.js 26.15.1 and npm 11.21.3 using `.node-version`, `.nvmrc`, `packageManager` and `devEngines`; CI verifies both runtime versions.
- The PR is not merged and production is not changed. Keep it that way until backup/restore and production release gates pass.

## Database backup

The production cluster is a Free/M0 cluster. Atlas Cloud Backup is not generally enabled by default for this tier. MongoDB currently documents an optional Free-cluster daily backup private preview (daily snapshots, last four snapshots, billed $0.10/day up to $3/month, requires a payment method and may not be rolled out to every project). The current project inspection did not establish that this option is enabled. Do not assume Atlas snapshots exist.

Manual backup and restore scripts are provided:
- `scripts/database/backup-production.sh`
- `scripts/database/restore-validation.sh`

Prerequisites:
1. Install MongoDB Database Tools (`mongodump`, `mongorestore`), MongoDB Shell (`mongosh`) and `age` on a trusted machine.
2. Set `MONGO_URI` in the process environment from a secure secret manager or local protected shell. Do not paste it into chat, source code, shell history, CI logs or this repository.
3. Set `BACKUP_AGE_RECIPIENT` to an approved public age recipient (public keys are not private credentials). Run `bash scripts/database/backup-production.sh`. It creates a compressed archive, encrypts it with age before saving the final file, writes a SHA-256 checksum, and uses restrictive permissions under `./backups`, which is gitignored.
4. Copy the `.age` archive and checksum to an encrypted, access-controlled offsite location outside the machine. A local file alone is not a durable offsite backup.
5. To test recovery, set `MONGO_RESTORE_URI` to a separately provisioned staging/isolated cluster, `BACKUP_ARCHIVE` to the encrypted archive, `BACKUP_AGE_IDENTITY` to a protected private identity-file path, and `RESTORE_TARGET_CONFIRMATION=I_UNDERSTAND_THIS_IS_NOT_PRODUCTION`; keep `MONGO_URI` set to the source production URI for cluster identity comparison. Run `bash scripts/database/restore-validation.sh`.
6. The restore script refuses to run if source and target resolve to the same replica-set hosts, if the target database name does not begin `restore_validation_`, or if that target database is not empty. It verifies the checksum, decrypts to a mode-600 temporary file, remaps namespaces, does not use `--drop`, then reports collection document and index counts.
7. Compare the restored collection inventory/counts and indexes against expected production evidence. Do not call backup/recovery complete until an archive is retained offsite and a restore has succeeded in an isolated cluster.

The scripts are tooling only. They have not been run in this environment because no raw database URI, approved offsite backup destination, or isolated restore URI was available through the permitted tools. No production documents were read or modified.

### Proposed recovery objectives (not yet achieved)

- Proposed RPO: 24 hours maximum, which requires at least one successful offsite backup per day and a verified alert on missed backups.
- Proposed RTO: 4 hours maximum, which requires a tested restore, working access to the deployment environment, a documented DNS/service recovery path and an operator with the required permissions.
- Actual RPO/RTO are currently **unknown** because there is no verified offsite backup and no restore exercise. Do not advertise these proposed targets as service guarantees.

## Monitoring

- Render provides logs and service metrics in its dashboard. The current metrics query returned no CPU/HTTP request/latency time-series samples; storage and load capacity are therefore not certified by this audit.
- The Stage 1 PR adds structured JSON application logs with request ID, route template, response code and duration. This is present in the PR branch only and will not appear in production until deployed.
- Do not add request query strings, bodies, cookies, authorization headers, IP addresses or user identifiers to access logs.
- The Stage 1 PR adds `/api/health/live` for process liveness and `/api/health/ready` for MongoDB readiness (HTTP 503 when disconnected).
- `/api/health` remains backward-compatible with the existing Render health-check path and includes release version/commit plus database state. Render currently continues to probe `/api/health`; the readiness path has not been set in Render configuration.
- Use Render Logs to filter `http.access`, `mongodb.disconnected`, `mongodb.reconnected`, `mongodb.connection_error`, `server.started` and `server.shutdown_started`.
- The current Render Metrics query did not return CPU or HTTP request/latency samples. Do not infer load capacity from missing metrics.

## Release and rollback

- `package.json` is the canonical version source.
- `apps/api/src/config/release.js` derives the application version from package metadata and exposes only a validated short commit SHA.
- Keep a release's full commit SHA, Render deploy id and health response together in the release record.
- The repository's `.node-version` and `.nvmrc` pin Node.js 26.15.1; `package.json` pins npm 11.21.3 and enforces both through `devEngines`.
- GitHub Actions use `actions/checkout@v7`, `actions/setup-node@v7` and `actions/upload-artifact@v7`. Dependabot monitors npm and GitHub Actions weekly.
- Last validated PR head `e59558b12434129447865cc32893e17349fe3c37`: HTM CI, Validate and Stage 1 dependency-security workflows all succeeded; 168/168 tests passed, Node.js 26.15.1/npm 11.21.3 were verified, and npm audit reported zero vulnerabilities including after upgrading Multer to 2.5.0.
- Render currently auto-deploys `main` on every commit. Keep Stage 1 changes on the PR branch until backup/restore requirements are evidenced and PR checks pass.
- For an application-only regression, prefer Render rollback to the last known-good deploy; do not restore a database unless evidence shows persistent data corruption or data loss.
- Migrations must be backward-compatible and must have a tested rollback plan before running against production.
