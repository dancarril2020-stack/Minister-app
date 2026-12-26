## 1. Environment Expansion
- [ ] 1.1 Reuse the baseline Vitest harness (`vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `frontend/vitest.config.ts`, `frontend/src/test/setup.ts`, and `"test": "vitest run"`) introduced by `ci-cd-pipeline` Phase 1.
- [ ] 1.2 Install `@testing-library/user-event` in `frontend/` and add `"test:watch": "vitest"` to `frontend/package.json`.

## 2. Component and Unit Tests
- [ ] 2.1 Expand baseline `MetricCard.test.tsx` coverage introduced by `ci-cd-pipeline` Phase 1 (progress bar, color classes, trends).
- [ ] 2.2 Write unit tests for `UrgentAttentionList` component.
- [ ] 2.3 Write component integration tests for `PartnershipDetail` checklist interactions.
- [ ] 2.4 Write unit tests for auth and formatting utilities.
- [ ] 2.5 Run full test suite and confirm all tests pass cleanly.
