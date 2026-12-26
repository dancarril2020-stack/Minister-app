# Design: Epic 5 - Vitest & Component Testing Suite

## 1. Testing Framework

- **Runner**: Vitest (natively integrated with Vite, blazing fast TS execution).
- **Environment**: `jsdom` for simulating browser DOM.
- **Assertions**: `expect` from Vitest + `@testing-library/jest-dom/matchers`.
- **Test Structure**:
  - `frontend/src/test/setup.ts`: Global test setup and mock extensions.
  - Colocated or dedicated test folder: `src/__tests__/` or `*.test.tsx`.

## 2. Test Coverage Scope

1. **Components**:
   - `MetricCard.test.tsx`: Validates progress bar calculation, color classes, and trend arrows.
   - `UrgentAttentionList.test.tsx`: Validates severity tags and list rendering.
   - `PartnershipDetail.test.tsx`: Validates 4-item checklist toggling and notes input.
2. **Utilities**:
   - `formatters.test.ts`: Date and metric formatting.
   - `auth.test.ts`: Token decoding and expiration checks.
