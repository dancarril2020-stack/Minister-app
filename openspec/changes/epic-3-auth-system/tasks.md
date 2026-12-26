## 1. Backend Auth Endpoints
- [ ] 1.1 Install and configure `jsonwebtoken` and `bcryptjs` in `/backend`.
- [ ] 1.2 Implement `POST /api/auth/login` with Bcrypt password verification.
- [ ] 1.3 Implement `POST /api/auth/forgot-password` and `POST /api/auth/reset-password` logic.
- [ ] 1.4 Create reusable `withAuth` authentication middleware for Azure Functions.
- [ ] 1.5 Protect all private entity routes with `withAuth`.

## 2. Frontend Auth State & Views
- [ ] 2.1 Implement `AuthContext` and provider to manage user session and JWT storage.
- [ ] 2.2 Configure HTTP interceptor in `apiClient.ts` to attach bearer tokens and handle 401s.
- [ ] 2.3 Implement Screen 01 `LoginView.tsx` with mobile-first styling and form validation.
- [ ] 2.4 Implement Password Recovery modal and reset password view.
- [ ] 2.5 Wrap protected routes in `App.tsx` with `<ProtectedRoute />`.
