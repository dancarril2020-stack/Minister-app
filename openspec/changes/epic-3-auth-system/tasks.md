## 1. Backend Auth Endpoints
- [ ] 1.1 Install and configure `jsonwebtoken` and `bcryptjs` in `/backend`.
- [ ] 1.2 Implement `POST /api/auth/login` with Bcrypt password verification and an `HttpOnly` session cookie, plus `POST /api/auth/logout` and `GET /api/auth/me`.
- [ ] 1.3 Implement `POST /api/auth/forgot-password` and `POST /api/auth/reset-password` with single-use, hashed tokens and the same reply whether or not the email exists.
- [ ] 1.4 Create reusable `withAuth` middleware for Azure Functions that checks the session cookie, the request origin, and the user's current role.
- [ ] 1.5 Protect all private entity routes with `withAuth`, replacing the function keys.
- [ ] 1.6 Limit failed logins and password reset requests to 5 per email every 15 minutes.
- [ ] 1.7 Allow only admins to create users, delete users, and change roles (`PUT /api/users/{id}/role`), and add a script that creates the first admin.

## 2. Frontend Auth State & Views
- [ ] 2.1 Implement `AuthContext` and provider to manage the signed-in user, without access to the JWT.
- [ ] 2.2 Configure `apiClient.ts` to send the session cookie and handle 401s.
- [ ] 2.3 Implement Screen 01 `LoginView.tsx` with mobile-first styling and form validation.
- [ ] 2.4 Implement Password Recovery modal and reset password view.
- [ ] 2.5 Wrap protected routes in `App.tsx` with `<ProtectedRoute />`.
