## Why

The codebase lacks automated tests. To ensure reliability as features and backend integrations expand, we must set up Vitest and React Testing Library for frontend testing and backend unit tests.

## What Changes

- Configure Vitest in `frontend/` with jsdom test environment.
- Configure `@testing-library/react` and `@testing-library/jest-dom`.
- Write unit and component tests for core components (`MetricCard`, `UrgentAttentionList`, `PartnershipCard`, `Checklist`).
- Write unit tests for API utilities, data formatting, and auth helpers.
- Add test script commands to `package.json` and verify pipeline passes.

## Capabilities

### New Capabilities
- `test-suite`: Vitest execution environment with component and unit testing capabilities.

### Modified Capabilities
- `frontend`: Add test scripts, setup files, and test mocks.

## Impact

- Adds `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, and `jsdom` to `frontend/package.json`.
- Adds test configuration files (`vitest.config.ts`, `src/test/setup.ts`).
