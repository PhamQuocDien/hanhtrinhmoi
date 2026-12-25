# Hành Trình Mới — Stage 1 Audit Report

**Audit date:** 2026-12-25 (UTC)  
**Repository:** `PhamQuocDien/hanhtrinhmoi`  
**Pull request:** [#14 — Stage 1 platform stability](https://github.com/PhamQuocDien/hanhtrinhmoi/pull/14)  
**Branch:** `hardening/stage1-platform-stability`  
**Final CI-verified PR head before this report metadata refresh:** `06958136b2f6d066271ec809a3b42db7093b0497`  
**Production commit at audit time:** `68f8b959815351d4ccce532dd899b3100e66ffc2`  
**Production deploy:** `dep-dcmuhhtckfvc73897an0` — Live

> This report distinguishes PR/CI evidence from production evidence. The PR is not merged, Render production is unchanged, and no production MongoDB documents were read, written, deleted or migrated.

## 1. Executive status

Stage 1 is **not yet 100% complete**. Code, dependency and CI work is complete and verified on the PR branch. Three acceptance gates remain open: a real encrypted offsite production backup, a successful restore in a separate environment, and the controlled production release/smoke test after those database gates.

| Workstream | Verified state |
|---|---|
| GitHub / Render / Atlas inventory | Complete |
| Dependency security | 0 vulnerabilities reported by final npm audit |
| Lockfile / clean install | Committed lockfile; npm ci passes |
| Node.js / npm | Node 26.15.1 + npm 11.21.3 pinned and enforced |
| GitHub Actions | Node 26 app runtime, security gate, 168 regression tests pass |
| Release metadata | Single package version source and validated deployment SHA |
| Structured logs / health endpoints | Implemented and tested in PR; not yet deployed |
| Backup / restore tooling | Encrypted and guarded scripts implemented; not executed |
| Actual backup / recovery proof | Not available yet |
| Production release | Deliberately held; no PR merge or Render deploy |

## 2. Verified production inventory

### Render

- Service: `hanhtrinhmoi` (`srv-dcmbs8n40ujc73ae7bb0`), Web Service, Free plan, Singapore, one instance.
- Linked repository/branch: `PhamQuocDien/hanhtrinhmoi` / `main`.
- Auto deploy on main commits: enabled.
- Runtime observed in the latest production startup log: Node.js 26.15.1.
- Build command currently configured on production: `npm install`.
- Start command: `npm start`.
- Health check path currently configured: `/api/health`.
- Current production deploy remains `dep-dcmuhhtckfvc73897an0`, commit `68f8b959815351d4ccce532dd899b3100e66ffc2`.
- Render environment variable names were inspected without retrieving values. `MONGO_URI`, `SESSION_SECRET`, `NODE_ENV`, and the existing account/bootstrap keys are present. No values are included in this report.

### MongoDB Atlas

- Production project: `HanhTrinhMoi-Production`.
- Cluster: `HanhTrinhMoiFree`, M0/Free, AWS Singapore, MongoDB 8.0.40, state `IDLE`.
- Application database: `hanhtrinhmoi_prod`.
- Atlas metadata lists 21 collections. The database listing reported approximately 2.98 MB in its `size` field; this is not a full storage-capacity or growth-rate measurement.
- OPEN alerts: 0. TRACKING alerts: 0.
- Performance Advisor returned no index/slow-query suggestions. The Free tier's absence of advisor data is not evidence that every query is optimal.
- A second Free cluster exists in Atlas project `Project 0`, but it already contains `devhub`, `hanhtrinhmoi`, `sample_mflix`, `test` and `vnt_empire`. It is not an empty, approved restore target and was not modified.

## 3. Dependency security

### Before

The first dependency audit was performed on Node.js 26 after generating a diagnostic dependency tree. The audit metadata reported **3 Critical package-level findings** (0 High, 0 Moderate, 0 Low).

| Package | Resolved before | Finding |
|---|---:|---|
| `connect-mongo` | 5.1.0 | Critical package-level finding through MongoDB driver |
| `mongoose` | 8.24.15 | Critical package-level finding through nested MongoDB driver |
| `mongodb` root | 6.22.0 | Critical package-level finding; nested Mongoose driver was 6.20.0 |
| `multer` | 1.4.5-lts.2 | Deprecated 1.x line; affected by upstream High DoS advisories for multipart field names/nesting |

A second check beyond npm audit found that Multer 1.x was deprecated and covered by upstream security advisories even though npm audit did not count it in the earlier report. The current admin upload uses one synchronous fileFilter, a single DOCX file and admin-only authorization; the upload middleware was still upgraded to the current patched Multer line and its multipart limits were tightened.

Multer advisories relevant to the old 1.4.5-lts.2 package included:
- `GHSA-wc9g-mqfw-jrwm` (High): crafted multipart field names can crash the process; versions `<2.3.0` affected, fixed in `2.3.0`.
- `GHSA-72gw-mp4g-v24j` (High): deeply nested multipart field names; versions `>=1.0.0, <2.2.0` affected, fixed in `2.2.0`.
- `GHSA-q7qp-rjg7-q26m` (High): asynchronous fileFilter teardown race in versions `>=2.0.0, <2.5.0`; current application used a synchronous filter, but upgrading to `2.5.0` includes the fix.

The MongoDB driver advisory paths included:

- `GHSA-qmhq-mh7j-xr7c` — Critical SRV validation / DNS redirection issue; fixed from driver 7.8.0.
- `GHSA-77w5-j825-v4qm` — High driver timeout response-isolation issue; fixed in driver 6.22.0 or 7.8.0.
- `GHSA-c5cf-gf4q-92vj` — Moderate OIDC environment/allowed-hosts issue; fixed from driver 7.9.0.

### After

The PR pins a single, consistent MongoDB driver line and a patched upload middleware:

| Package | Exact PR version |
|---|---:|
| `connect-mongo` | 6.0.0 |
| `mongoose` | 9.13.6 |
| `mongodb` | 7.9.1 |
| `multer` | 2.5.0 |

- `package-lock.json` is committed (lockfileVersion 3).
- Lockfile inspection confirms no separate nested `mongoose/node_modules/mongodb` driver remains.
- Final `npm audit --json` reports: **0 Critical / 0 High / 0 Moderate / 0 Low**.
- The CI gate `npm audit --audit-level=high` passes.
- The major upgrades were not made with `npm audit fix --force`.

## 4. Runtime and install reproducibility

The PR now fixes the toolchain in:

- `.node-version`: `26.15.1`
- `.nvmrc`: `26.15.1`
- `package.json` engines: `>=26 <27`
- `package.json` devEngines: exact Node.js `26.15.1`, exact npm `11.21.3`
- `package.json` packageManager: `npm@11.21.3`

The final GitHub Actions log explicitly verified:

- Node.js: `26.15.1`
- npm: `11.21.3`

GitHub Actions now run the application toolchain consistently using the repository Node version file and `npm ci`.

## 5. GitHub Actions and regression evidence

The PR updates:

- `HTM CI`
- `Validate Hanh Trinh Moi`
- `Stage 1 - Dependency security`

Each workflow uses Node.js from `.node-version`, verifies the exact runtime/npm pair, installs from the committed lockfile, blocks High/Critical npm advisories, and runs syntax/configuration checks plus regression tests.

Action versions were updated to current Node 24-compatible major lines (`actions/checkout@v7`, `actions/setup-node@v7`, `actions/upload-artifact@v7`). Dependabot now checks both npm dependencies and GitHub Actions weekly.

**Latest dependency regeneration evidence for the Multer 2.5.0 change:**

- HTM CI: success.
- Validate Hanh Trinh Moi: success.
- Stage 1 - Dependency security: success.
- Automated regression tests: **168 passed, 0 failed**.
- Final npm audit: **0 vulnerabilities at all severity levels**.
- Node 20 GitHub Action deprecation warnings in the previous workflow were not present in the final run.

## 6. Application monitoring and release metadata added in the PR

- Added JSON HTTP access logging with request ID, method, route template, status and duration.
- The access log deliberately excludes query strings, request bodies, cookies, authorization headers, IP addresses and user identifiers.
- Added structured MongoDB connected/disconnected/reconnected/error events and server start/shutdown events.
- Added `/api/health/live` and `/api/health/ready`; readiness returns HTTP 503 when MongoDB is disconnected.
- Preserved `/api/health` compatibility and added canonical version/commit metadata.
- `package.json` is the version source (`8.4.0`); server startup, health endpoint and career catalog API read that source rather than declaring independent release versions.
- Render exposes `RENDER_GIT_COMMIT` as a built-in deployment variable; release metadata validates and shortens it before exposing it.

These code changes are on the PR branch only. They are not active in production until a reviewed merge/deploy.

## 7. Backup and recovery

The PR adds:

- `scripts/database/backup-production.sh`
- `scripts/database/restore-validation.sh`

The backup script requires an age public recipient and encrypts the mongodump archive before writing the final artifact. The restore script verifies a SHA-256 checksum, requires a protected age identity file, compares source and target replica-set identities to refuse the production cluster, requires an empty `restore_validation_*` database, remaps namespaces, does not use `--drop`, and reports document/index counts.

**Actual backup and restore have not been executed.** The Atlas Free/M0 cluster has no confirmed active snapshot policy in the project inspection. The optional Free-cluster daily backup preview was not enabled because it can incur a charge and the user did not authorize a paid option.

The existing `Project 0/Cluster0` contains unrelated databases, so it was not used or altered.

The following are still required in a trusted environment, not in chat:

1. Securely provision `MONGO_URI` for the source, a **separate non-production** `MONGO_RESTORE_URI`, an age recipient/identity pair, and an approved encrypted offsite destination.
2. Install MongoDB Database Tools, `mongosh` and `age`.
3. Create the encrypted backup and retain the archive/checksum offsite.
4. Restore to the isolated target and compare collection names, document counts and indexes.

Proposed recovery objectives are RPO <=24 hours and RTO <=4 hours, but **actual RPO/RTO are currently unknown** because no offsite backup or restore exercise has been verified.

## 8. Production release and remaining gates

Production was deliberately not changed:

- PR #14 is still open and unmerged.
- Render continues to run commit `68f8b959815351d4ccce532dd899b3100e66ffc2`.
- Render build command remains `npm install`; the Render service-settings tool available during this audit is read-only. After the lockfile reaches `main`, set the production Build Command to `npm ci` in Render Dashboard and verify a deployment.
- Render health check path remains `/api/health`; after deployment, consider setting it to `/api/health/ready` so the platform checks database readiness.
- No production database writes, migrations, data exports or deletes were performed.
- No production smoke test of the new code or rollback drill was performed because the PR was not deployed.

The current last-known-good deploy is `dep-dcmuhhtckfvc73897an0`. A production rollback should use Render's previous known-good deploy for an application regression; database restore is only appropriate when evidence indicates data loss/corruption.

## 9. Acceptance checklist

| # | Acceptance criterion | Result |
|---:|---|---|
| 1 | GitHub / Render / Atlas inventory | Verified |
| 2 | Critical dependency findings remediated and re-audited | Pass on PR |
| 3 | Valid package lock committed | Pass on PR |
| 4 | Clean `npm ci` installation | Pass in CI; Render setting still needs update |
| 5 | Node.js runtime aligned | Pass (26.15.1) |
| 6 | Security scan in CI | Pass; 0 all severities |
| 7 | Automated tests | Pass; 168/168 |
| 8 | Real production backup retained offsite | Not done |
| 9 | Restore validated in an isolated target | Not done |
| 10 | Application monitoring code | Implemented in PR; not deployed |
| 11 | API error/latency monitoring | Implemented in PR; no live samples yet |
| 12 | Database usage monitoring | Partial; Atlas metadata/alerts inspected, no full usage series |
| 13 | Single version source | Pass in PR |
| 14 | Release/commit traceability | Implemented in PR; production release pending |
| 15 | Regression testing | Pass |
| 16 | Production deployment and smoke test | Intentionally held |
| 17 | Rollback exercise | Runbook exists; not tested |

**Current acceptance status:** 8 criteria fully verified, 6 partially implemented, and 3 not met/blocked. Stage 1 must not be labelled complete until the backup, restore, production configuration, smoke-test and rollback gates are evidenced.
