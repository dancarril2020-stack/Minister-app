## 1. Phase 1: Continuous Integration & Blocking Test Gate (Immediate)
- [x] 1.1 Install `vitest`, `jsdom`, `@testing-library/react`, and `@testing-library/jest-dom` in `frontend/` and add `"test": "vitest run"` to `frontend/package.json`.
- [x] 1.2 Create `frontend/vitest.config.ts`, `frontend/src/test/setup.ts`, and one baseline component test (e.g., `MetricCard.test.tsx`).
- [x] 1.3 Create `.github/workflows/ci.yml` targeting `pull_request` and `push` to `main` with least-privilege permissions and concurrency cancellation.
- [x] 1.4 Configure Node.js LTS with npm cache and run `npm ci`, `npm run lint`, `npm test` (no `--passWithNoTests`), and `npm run build` in `frontend/`.
- [x] 1.5 Open a PR and verify the `frontend-ci` workflow executes and passes on GitHub (and fails if a test fails).
- [x] 1.6 Enable GitHub branch protection on `main` requiring PRs and passing `frontend-ci` check.

## 2. Phase 2: Frontend Deployment (After Azure Setup)
- [ ] 2.1 Create `frontend/staticwebapp.config.json` with SPA fallback to `/index.html` and security headers.
- [ ] 2.2 Add `AZURE_STATIC_WEB_APPS_API_TOKEN` to GitHub repository secrets.
- [ ] 2.3 Create `.github/workflows/deploy-frontend.yml` using `Azure/static-web-apps-deploy@v1` for production and PR preview deploys.
- [ ] 2.4 Verify production deployment and deep-link route refresh (`/formation`, `/partnership/1`) on Azure Static Web Apps.

## 3. Phase 3: Backend Deployment & Epic Hooks
- [x] 3.1 After Epic 2 creates `/backend`, add a `backend-ci` job to `.github/workflows/ci.yml`.
- [ ] 3.2 Configure Azure OIDC federated credentials (or publish profile fallback) as GitHub secrets.
- [ ] 3.3 Create `.github/workflows/deploy-backend.yml` triggered on `main` pushes matching `backend/**`.
- [ ] 3.4 Expand unit and component test coverage across remaining views in Epic 5 (already enforced by CI).

## 4. Documentation
- [ ] 4.1 Update `README.md` with CI/CD overview, required GitHub secrets, and deployment verification steps.
