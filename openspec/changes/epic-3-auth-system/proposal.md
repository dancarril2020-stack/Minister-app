## Why

The application is restricted to 3 administrator managers. We need a secure, custom authentication and authorization system using JWT and Bcrypt, complete with a password recovery workflow and protected routes in the frontend (Screen 01 Login).

## What Changes

- Implement user authentication with password hashing using Bcrypt.
- Generate and verify signed JWT tokens for protected API endpoints.
- Provide endpoints for `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/forgot-password`, and `POST /api/auth/reset-password`.
- Limit repeated login and password reset attempts.
- Let only admins create users, delete users, or change roles.
- Implement authentication middleware in Azure Functions to guard routes.
- Build Screen 01 (`LoginView.tsx`) with password recovery modal/view.
- Keep the session in an `HttpOnly` cookie, and add a frontend auth context with route guarding.

## Capabilities

### New Capabilities
- `authentication`: User login, password hashing (Bcrypt), JWT generation and verification.
- `password-recovery`: Secure token generation and reset flow.
- `auth-guard`: Frontend protected route wrappers and backend middleware.

### Modified Capabilities
- `backend-api`: Integrate authentication middleware into all private entity routes.

## Impact

- Adds authentication functions in `backend/src/functions/auth/`.
- Updates `frontend/src/App.tsx` with authentication guard wrapper `<ProtectedRoute />`.
- Adds `frontend/src/pages/LoginView.tsx`.
