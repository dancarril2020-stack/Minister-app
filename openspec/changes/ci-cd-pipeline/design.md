# Design: CI/CD Pipeline (GitHub Actions + Azure)

## 1. Platform Decision

Use **GitHub Actions** as the single CI/CD platform because the repository is hosted on GitHub, the free tier fits a small 3-manager app, and Microsoft maintains official actions for Azure Static Web Apps and Azure Functions.

## 2. Phased Rollout

Splitting CI from CD prevents blocked work before Azure resources exist:

1. **Phase 1 — CI + Blocking Unit Test Gate (Immediate):**
   - Minimal test harness in `frontend/`:
     - Install `vitest`, `jsdom`, `@testing-library/react`, and `@testing-library/jest-dom`.
     - Add `frontend/vitest.config.ts`, `frontend/src/test/setup.ts`, and `"test": "vitest run"` in `frontend/package.json`.
     - Add one real baseline component test (e.g., `MetricCard.test.tsx`).
     - Broader test coverage for remaining components and utilities stays in Epic 5.
   - File: `.github/workflows/ci.yml`
   - Triggers: `pull_request` targeting `main`, `push` to `main`.
   - Permissions: `contents: read` (least privilege).
   - Concurrency: cancel stale runs per branch/PR ref.
   - Node.js version: LTS (`20.x` or `22.x`) with `cache: npm` and `cache-dependency-path: frontend/package-lock.json`.
   - Working directory: `frontend/`.
   - Steps:
     1. `npm ci`
     2. `npm run lint` (`oxlint`)
     3. `npm test` (`vitest run`, no `--passWithNoTests`)
     4. `npm run build` (`tsc -b && vite build`)
   - Deferred hooks (added in follow-up epics):
     - Epic 2: separate `backend` job with `npm ci`, lint, tests, and `npm run build` when `backend/package.json` exists.

2. **Phase 2 — Frontend CD (After Azure Static Web Apps provisioning):**
   - Config: `frontend/staticwebapp.config.json`
     - `navigationFallback.rewrite`: `/index.html`
     - Exclude `/assets/*`, `/api/*`, and common static file extensions.
     - Security response headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`).
   - File: `.github/workflows/deploy-frontend.yml`
   - Action: `Azure/static-web-apps-deploy@v1`
   - Triggers: `push` to `main` (production) and `pull_request` events (staging previews and cleanup on close).
   - Secret: `AZURE_STATIC_WEB_APPS_API_TOKEN` stored in GitHub Secrets.
   - Build config: `app_location: "frontend"`, `output_location: "dist"`, `api_location: ""` (backend deploys separately).

3. **Phase 3 — Backend CD (After Epic 2 and Azure Functions provisioning):**
   - File: `.github/workflows/deploy-backend.yml`
   - Action: `azure/login@v2` (OIDC preferred) + `Azure/functions-action@v1`.
   - Triggers: `push` to `main` with path filter `backend/**`.
   - Builds TypeScript project in `backend/` and deploys to the configured Function App.
   - Auth: Prefer OIDC federated credentials (`AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`) over long-lived publish profiles.

## 3. Repository Settings & Guardrails

- Enable branch protection on `main`:
  - Require pull requests before merging (matches project rule: only the user merges PRs).
  - Require the CI status check (`frontend-ci`) to pass before merge.
- Pin GitHub Actions to major versions (or commit SHAs when hardening).
- Never print or echo secret values in workflow logs.

## 4. Verification Strategy

- Trigger `.github/workflows/ci.yml` on a test PR and verify green checks for `npm ci`, `npm run lint`, `npm test`, and `npm run build`.
- Confirm a temporarily failing test assertion causes `frontend-ci` to fail and block merge.
- After Phase 2 provisioning, verify deep-link refresh (e.g., `/formation`, `/partnership/1`) returns HTTP 200 with the React app instead of 404.
- After Phase 3 provisioning, verify a change under `backend/` deploys and responds to health/API checks.
