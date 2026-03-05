# PRODUCTION_READINESS_REPORT

## 1. Executive Summary
**Status: CONDITIONAL PASS**

Core frontend and API builds are reproducible and passing. Critical auth/admin controls are mostly in place, and E2E exists with persistence checks implemented. However, production readiness is conditional due to unresolved security and delivery risks:
- One high dependency vulnerability (`rollup` advisory) in frontend dependency tree.
- CI/CD does not enforce lint/typecheck/test/E2E gates on push/PR.
- Server-side rate limiting and stronger HTTP hardening are absent.
- E2E persistence flows requiring backend auth are currently skipped in this environment.

Targeted fixes were applied during this audit for two concrete high-risk issues:
- Removed insecure JWT default secret fallback in `api/src/lib/auth.ts`.
- Added guard to prevent deleting the last active admin in `api/src/functions/adminUsers.ts`.

---

## 2. Build & Test Results

### Repo/Env Discovery
- Repo root audited: `/Users/kevin.ritter/Desktop/Health Plan Demo/Health-Plan-Demo/health-plan-demo`
- Frontend: React 19 + TypeScript + Vite 6 (`package.json`)
- Backend: Azure Functions (Node/TypeScript) in `api/`
- Database: Azure Cosmos DB (`api/src/lib/cosmosClient.ts`)
- Auth: JWT (`api/src/lib/auth.ts`) sent via `X-Auth-Token`, stored client-side in `sessionStorage` (`src/lib/api.ts`)
- Deployment target: Azure Static Web Apps + Azure Functions (`.github/workflows/azure-static-web-apps-lemon-glacier-0ce065110.yml`)

### Versions / Lockfiles
- Node in CI: `20` (`.github/workflows/...yml`)
- No `.nvmrc` / `.node-version` found.
- Python stack not present (no `pyproject.toml`, `requirements.txt`, etc.).
- Lockfiles present:
  - `package-lock.json`
  - `api/package-lock.json`

### Commands Executed

#### Frontend
1. `npm ci` ✅
2. `npm run lint` ❌ (script missing)
3. `npm run build` ✅ (`tsc --noEmit && vite build`)
4. Unit tests: ❌ no unit test script configured

#### Backend (`api/`)
1. `npm ci` ✅
2. `npm run build` ✅ (`tsc`)
3. Lint/format check: ❌ no lint/format scripts configured
4. Unit tests: ❌ no test script configured
5. Server smoke start: ⚠️ Azure Functions Core Tools (`func`) not installed in this environment

### Notable Build Output
- Frontend bundle warning: `dist/assets/index-*.js` ~2.63 MB (631 KB gzip), Rollup large chunk warning.

---

## 3. E2E Coverage & Persistence Verification

Framework: Playwright (TypeScript)
- Config: `playwright.config.ts`
- Specs: `e2e/critical-flows.spec.ts`
- Helpers: `e2e/helpers/session.ts`

### Executed
- `npm run test:e2e`
- Result: **2 passed, 3 skipped**

### Coverage present in suite
- Login + sign-out flow
- Market selection -> persona selection -> dashboard
- Admin users + demo permission behavior
- Section access persistence (save -> refresh -> relogin)
- Optional navigation/access checks

### Why skipped
Backend-authenticated persistence flows are gated by JWT/token availability (`ci_auth_token`) in current runtime. The tests intentionally skip when backend auth is unavailable, preventing false negatives.

---

## 4. Security Findings (Deps, Secrets, Auth, OWASP Quick Pass)

### A) Dependency vulnerabilities
- Frontend `npm audit --json`: **1 high**
  - `rollup` advisory `GHSA-mw96-cpmx-2vgc` (path traversal / arbitrary file write), affected `<4.59.0`.
- Backend `api npm audit --json`: **0 vulnerabilities**.

### B) Secrets & configuration
- No committed `.env` with live secrets found.
- `.env.e2e.example` exists (test credentials only).
- Risk/gap: no dedicated backend env template documenting required secrets (`JWT_SECRET`, `COSMOS_CONNECTION_STRING`, `SEED_SECRET`, etc.).

### C) Auth/session safety (best effort)
- Sign-out clears local token (`src/lib/api.ts`) and calls server logout endpoint (`/api/auth/logout`).
- Admin endpoints enforce admin role server-side (`requireAdmin` in `api/src/functions/adminUsers.ts`, `auditlog` endpoints).
- Non-admin access to user admin returns 403 paths.

### D) OWASP quick checks
- Input handling: mostly basic required-field checks; no schema validation layer (e.g., zod/joi) on write endpoints.
- Injection risk: Cosmos queries use parameterization in reviewed endpoints.
- CORS: no explicit API CORS layer; SWA same-origin pattern expected.
- Security headers: set in `staticwebapp.config.json` but CSP includes `'unsafe-inline'` for scripts/styles.
- Rate limiting: not implemented at API layer.

### Fixes applied in this audit
1. **Removed insecure JWT fallback secret**
   - File: `api/src/lib/auth.ts:15-29`
   - Change: require `JWT_SECRET` env var at runtime via `getJwtSecret()`.
2. **Prevented deletion of last active admin**
   - File: `api/src/functions/adminUsers.ts:179-189`
   - Change: block delete when target is active admin and active admin count <= 1.

---

## 5. Data Persistence & Schema/Migrations

### Persisted data identified
- Users/roles/active state in Cosmos (`users` container).
- Section access/persona configuration via app config endpoint (`/api/config?type=personas`), persisted to Cosmos `appconfig`.
- Auth token persists per browser session (`sessionStorage`), not durable across browser restarts.

### Persistence integrity notes
- Section access save path writes server-side and then reads back (`src/config/AppConfigContext.tsx`, `savePersonasConfig`).
- E2E persistence assertions (refresh + relogin) are implemented in spec but backend-dependent runs were skipped here.

### Schema/migrations
- No formal migration framework detected (expected with Cosmos document model).
- Seed function exists (`api/src/functions/seed.ts`) with env/secret gating.

Risk: environment drift can occur without versioned migration strategy for config documents.

---

## 6. Branch/Environment Drift (branches ahead/behind, unmerged work)

`git fetch --all --prune` executed.

Default branch: `main` (`origin/HEAD -> origin/main`).

| Branch | Last Commit Date | Author | Ahead of main | Behind main | Status |
|---|---:|---|---:|---:|---|
| `main` | 2026-03-05 | kjrit11 | 0 | 0 | active |
| `origin/main` | 2026-03-05 | kjrit11 | 0 | 0 | active |
| `claude/epic-albattani` | 2026-03-04 | kjrit11 | 0 | 12 | stale/unmerged |
| `origin/claude/epic-albattani` | 2026-03-04 | kjrit11 | 0 | 12 | stale/unmerged |

### PRs / tags / releases
- Open PRs via `gh`: none.
- Git tags: none found.
- GitHub releases: none listed.

### Recommendations
- Rebase or retire `claude/epic-albattani` to reduce drift confusion.
- Define explicit env branches (`staging`, `production`, `release/*`) if production promotion requires branch-based controls.

---

## 7. CI/CD Readiness

Current workflow: `.github/workflows/azure-static-web-apps-lemon-glacier-0ce065110.yml`
- Triggers: push/PR on `main` only.
- Runs build/deploy, but **does not run lint/test/E2E gates**.
- Uses `npm install` instead of lockfile-strict `npm ci`.

### Drift/gap assessment
- No CI parity checks for release/staging branches (none configured).
- No required quality gates (lint/typecheck/unit/E2E/security audit).
- E2E not wired into CI/nightly.

Recommendation: add separate validation workflow for `main` + `release/*` + PRs with deterministic install (`npm ci`), build, and E2E (nightly or gated environment).

---

## 8. Prioritized Fix List

### P0 (must fix before production)
1. Upgrade vulnerable Rollup dependency chain to patched version (`>=4.59.0`) and verify Vite compatibility.
2. Add mandatory CI validation workflow (at minimum build + typecheck + API build; ideally E2E on deploy candidate).
3. Enforce production env provisioning for `JWT_SECRET` and Cosmos secrets in deployment pipelines (now required by code).

### P1 (should fix soon)
1. Add backend `.env.example` documenting required environment variables.
2. Add API rate limiting and/or gateway throttling policy for auth/admin endpoints.
3. Harden CSP by removing/reducing `'unsafe-inline'` where feasible.
4. Add unit/integration tests for admin user lifecycle and app config persistence.

### P2 (nice to have)
1. Reduce frontend bundle size (code splitting/manual chunks).
2. Add formal schema/versioning strategy for Cosmos config documents.
3. Clean up stale branches and define release branch strategy.

---

## Appendix: Git Hygiene and Working Tree Notes
- This repository currently has pre-existing local uncommitted changes outside this audit scope in multiple files (not auto-reverted).
- Generated test artifacts present: `playwright-report/`, `test-results/`.
