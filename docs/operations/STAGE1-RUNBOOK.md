# Stage 1 Operations Runbook

## Current production facts (verified 2026-12-25)

- Render Web Service: `hanhtrinhmoi`, Free plan, Singapore, one instance.
- Render branch: `main`; auto deploy on commit is enabled.
- Build command remains `npm install` until the lockfile PR is reviewed and the Render service setting is deliberately changed to `npm ci`.
- MongoDB Atlas project: `HanhTrinhMoi-Production`; cluster: `HanhTrinhMoiFree`, Free tier, MongoDB 8.0.40, state `IDLE`.
- Production database: `hanhtrinhmoi_prod`; Atlas metadata lists 21 collections.
- The application was observed connecting to `hanhtrinhmoi_prod` in Render runtime logs.
- No OPEN or TRACKING Atlas alerts were returned in the inspection.
- Atlas Performance Advisor returned no data; the current Free cluster does not provide the same advisor/backup capabilities as dedicated clusters.

## Dependency security finding

A clean dependency resolution on Node.js 26 generated the first npm lockfile in CI and ran `npm audit`.

Before remediation, npm reported:
- 3 Critical top-level vulnerable packages: `connect-mongo`, `mongodb`, and `mongoose`.
- The affected MongoDB driver advisory included GHSA-qmhq-mh7j-xr7c (fixed in mongodb 7.8.0), GHSA-77w5-j825-v4qm (MongoDB driver 6.x fix 6.22.0 / 7.x fix 7.8.0), and GHSA-c5cf-gf4q-92vj (7.9.0 or later).
- Remediation is being tested on a PR branch by moving to connect-mongo 6.0.0 and Mongoose 9.13.6, then regenerating the lockfile and rerunning npm audit and all tests.
- Do not merge until audit confirms zero unapproved Critical/High issues and integration tests pass.

## Database backup

The production cluster is a Free/M0 cluster. Atlas Cloud Backup is not generally enabled by default for this tier. MongoDB currently documents an optional Free-cluster daily backup private preview (daily snapshots, last four snapshots, billed $0.10/day up to $3/month, requires a payment method and may not be rolled out to every project). The current project inspection did not establish that this option is enabled. Do not assume Atlas snapshots exist.

Manual backup and restore scripts are provided:
- `scripts/database/backup-production.sh`
- `scripts/database/restore-validation.sh`

Prerequisites:
1. Install MongoDB Database Tools (`mongodump`, `mongorestore`) and MongoDB Shell (`mongosh`) on a trusted machine.
2. Set `MONGO_URI` in the process environment from a secure secret manager or local protected shell. Do not paste it into chat, source code, shell history, CI logs or this repository.
3. Run `bash scripts/database/backup-production.sh`. It creates a gzip archive with mode 600 and a SHA-256 checksum. It writes under `./backups`, which is gitignored.
4. Copy the archive and checksum to an encrypted, access-controlled location outside the machine. A local file alone is not a durable offsite backup.
5. To test recovery, set `MONGO_RESTORE_URI` to a staging/isolated target, set `BACKUP_ARCHIVE` to the archive, and run `bash scripts/database/restore-validation.sh`. The script only allows a target database name beginning `restore_validation_`, uses namespace remapping, does not use `--drop`, and prints collection counts.
6. Compare the restored collection inventory/counts against expected production evidence. Do not call backup/recovery complete until an archive is retained offsite and a restore has succeeded in an isolated target.

The scripts are tooling only. They have not been run in this environment because no raw database URI, approved offsite backup destination, or isolated restore URI was available through the permitted tools. No production documents were read or modified.

## Monitoring

- Render provides logs and service metrics in its dashboard.
- New application logs use structured JSON and include a request ID, route template, response code and duration.
- Do not add request query strings, bodies, cookies, authorization headers, IP addresses or user identifiers to access logs.
- `/api/health/live` reports process liveness.
- `/api/health/ready` reports MongoDB readiness (HTTP 503 when disconnected).
- `/api/health` remains backward-compatible with the existing Render health-check path and includes release version/commit plus database state.
- Use Render Logs to filter `http.access`, `mongodb.disconnected`, `mongodb.reconnected`, `mongodb.connection_error`, `server.started` and `server.shutdown_started`.
- The current Render Metrics query did not return CPU or HTTP request/latency samples. Do not infer load capacity from missing metrics.

## Release and rollback

- `package.json` is the canonical version source.
- `apps/api/src/config/release.js` derives the application version from package metadata and exposes only a validated short commit SHA.
- Keep a release's full commit SHA, Render deploy id and health response together in the release record.
- Render currently auto-deploys `main` on every commit. Keep Stage 1 changes on the PR branch until backup/restore requirements are evidenced and PR checks pass.
- For an application-only regression, prefer Render rollback to the last known-good deploy; do not restore a database unless evidence shows persistent data corruption or data loss.
- Migrations must be backward-compatible and must have a tested rollback plan before running against production.
