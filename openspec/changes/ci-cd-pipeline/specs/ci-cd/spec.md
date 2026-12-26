## ADDED Requirements

### Requirement: Automated Frontend CI Checks
The repository SHALL run automated frontend checks on every pull request and push to `main`.

#### Scenario: Pull request passes CI
- **WHEN** a pull request targeting `main` is opened or updated with valid code
- **THEN** GitHub Actions runs `npm ci`, `npm run lint`, `npm test`, and `npm run build` in `frontend/` and reports a passing status check.

#### Scenario: Pull request fails lint, tests, or type-check
- **WHEN** a pull request introduces an `oxlint` error, failing Vitest test, TypeScript error, or Vite build failure
- **THEN** the CI workflow fails and blocks the status check before merge.

#### Scenario: Baseline test enforcement
- **WHEN** CI runs `npm test` (`vitest run`)
- **THEN** it executes without `--passWithNoTests` and fails if no test files exist or any assertion fails.

### Requirement: SPA Fallback Routing
The frontend hosting configuration SHALL redirect client-side routes to `/index.html` while preserving API and static asset paths.

#### Scenario: Direct navigation to a client route
- **WHEN** a user opens `/partnership/123` or `/formation` directly in the browser on Azure Static Web Apps
- **THEN** the host serves `/index.html` so React Router renders the matching view instead of returning HTTP 404.

### Requirement: Automated Azure Deployments
The repository SHALL deploy validated builds from `main` to Azure Static Web Apps and Azure Functions without storing credentials in source control.

#### Scenario: Deploying frontend on merge to main
- **WHEN** commits are merged into `main` after Azure Static Web Apps is provisioned
- **THEN** the deployment workflow builds `frontend/` and publishes `frontend/dist` using repository secrets or OIDC credentials.

#### Scenario: Deploying backend after Epic 2
- **WHEN** changes under `backend/` are merged into `main` after Epic 2 and Azure Functions provisioning
- **THEN** the backend workflow builds the TypeScript Azure Functions project and deploys it using repository secrets or OIDC credentials.

### Requirement: Pull Request Preview Isolation
The frontend deployment workflow SHALL avoid deploying secrets or mutating production when running on pull requests.

#### Scenario: Opening a pull request
- **WHEN** a pull request targets `main`
- **THEN** CI runs without production deployment credentials, and Azure Static Web Apps preview deployment runs only when configured for the repository.
