# Design: Epic 3 - Authentication System & Password Recovery

## 1. Security Architecture

- **Password Hashing**: Bcrypt with minimum 12 salt rounds.
- **JWT Tokens**: Signed with `JWT_SECRET` (HMAC SHA-256), expiring in 24 hours. Payload contains `userId`, `email`, and `role`.
- **Password Reset**: Random cryptographically secure hex token saved with a 1-hour expiration timestamp.
- **Backend Middleware**: Wrapper function `withAuth(handler)` for Azure Functions that parses `Authorization: Bearer <token>`, validates signature, and injects `req.user`.

## 2. API Endpoints

- `POST /api/auth/login`: `{ email, password }` -> `{ token, user }`
- `POST /api/auth/forgot-password`: `{ email }` -> `{ message }`
- `POST /api/auth/reset-password`: `{ token, newPassword }` -> `{ message }`
- `GET /api/auth/me`: Validates token and returns current user profile.

## 3. Frontend Architecture

- **AuthContext**: React context storing `token`, `user`, `login()`, `logout()`, `isAuthenticated`.
- **Token Storage**: Encrypted in `localStorage` or `sessionStorage`.
- **Axios/Fetch Interceptor**: Automatically attaches `Authorization: Bearer <token>` to requests and redirects on 401.
- **UI Screen 01**: `LoginView.tsx` matching the mockup design, including password visibility toggle and forgot-password modal.
