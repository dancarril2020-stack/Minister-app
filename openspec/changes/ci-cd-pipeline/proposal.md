## Why

The repository currently has no automated CI/CD checks or deployment workflows. Changes can be pushed or merged to `main` without verifying linting, TypeScript compilation, or production builds, and deployments to Azure Static Web Apps and Azure Functions will be manual and error-prone.

## What Changes

- Add a minimal Vitest test harness in `frontend/` (`vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `"test": "vitest run"`, and one baseline component test) so the PR test gate enforces real tests immediately while broader coverage remains in Epic 5.
- Add a GitHub Actions CI workflow (`.github/workflows/ci.yml`) running on pull requests and pushes to `main` that installs dependencies, runs `oxlint`, runs `npm test` (`vitest run`), and runs the production build (`tsc -b && vite build`) for `frontend/`.
- Add `frontend/staticwebapp.config.json` defining React Router SPA fallback routing to `/index.html` and basic security headers.
- Define Azure Static Web Apps deployment workflow (`.github/workflows/deploy-frontend.yml`) for `frontend/dist` on pushes to `main` and preview environments on pull requests (activated after Azure provisioning).
- Define Azure Functions deployment workflow (`.github/workflows/deploy-backend.yml`) for `/backend` on pushes to `main` (activated after Epic 2 and Azure provisioning).
- Document required GitHub repository secrets and branch protection recommendations.

## Capabilities

### New Capabilities
- `ci-pipeline`: Automated lint, type-check, and production build checks on PRs and pushes to `main`.
- `cd-deployment`: Automated deployments for Azure Static Web Apps (frontend) and Azure Functions (backend) with SPA fallback routing.

### Modified Capabilities
- `epic-5-testing-suite`: Builds broader component and unit test coverage on top of the minimal Vitest harness introduced here.
- `epic-2-backend-api`: Later hook to enable backend lint, build, and deployment steps.

## Non-Goals

- Does not provision Azure cloud resources (Static Web App, Function App, Cosmos DB, Blob Storage).
- Does not commit secrets, publish profiles, or API tokens to git.
- Does not include full component/unit test coverage across all views (remains in Epic 5).
- Does not use `--passWithNoTests`; CI enforces at least one real baseline test.

## Impact

- Adds `.github/workflows/ci.yml`, `.github/workflows/deploy-frontend.yml`, and `.github/workflows/deploy-backend.yml`.
- Adds `frontend/staticwebapp.config.json`.
- Adds minimal Vitest config, test setup, and one baseline test under `frontend/` plus `"test": "vitest run"` in `frontend/package.json`.
- Updates `README.md` with CI/CD badges, required secrets, and deployment documentation.
