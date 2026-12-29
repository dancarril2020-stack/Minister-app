# Design: Epic 3 - Authentication System & Password Recovery

## 1. Security Architecture

- **Password Hashing**: Bcrypt with minimum 12 salt rounds.
- **JWT Tokens**: Signed with `JWT_SECRET` (HMAC SHA-256), expiring in 24 hours. Payload contains only `userId`.
- **Session Cookie**: The JWT travels only in an `HttpOnly`, `Secure`, `SameSite=Strict` cookie. Page scripts cannot read it, so a script injection cannot steal the session. Encrypting it in `localStorage` would not help, because the page would also hold the key.
- **Cross-Site Requests**: Browsers send cookies automatically, so `withAuth` also rejects `POST`, `PUT`, and `DELETE` requests whose `Origin` header is not the app's own address.
- **Login Limit**: After 5 failed logins for one email in 15 minutes, further attempts return `429` until the 15 minutes pass. Password reset requests have the same limit. Counts are stored in Cosmos DB, because Azure Functions instances do not share memory. The cost is that someone who knows a manager's email can block their login for a short time.
- **Password Reset**: Random cryptographically secure token that works once and expires after 1 hour. Only its SHA-256 hash is stored, so a database leak does not expose usable tokens.
- **No Account Hints**: Login and password reset reply the same way, and take a similar time, whether or not the email exists.
- **Backend Middleware**: Wrapper function `withAuth(handler, { roles })` for Azure Functions that validates the session cookie, loads the user from Cosmos DB, and checks their role. The role is read on each request instead of trusted from the JWT, so role changes and deleted users take effect at once.
- **Roles**: Both roles can manage ministering data. Only an `admin` can create or delete users and change roles. The first admin is created with a one-off script, because no one can grant that role before an admin exists.

### Open decision: hosting
Browsers can block cookies between different sites, and the default Azure addresses for the frontend (`azurestaticapps.net`) and the API (`azurewebsites.net`) are different sites. Choose one before starting task 1.2:
- **Link the API to Azure Static Web Apps**, which serves it under the frontend's own `/api`. Simplest setup, but it [requires the paid Standard plan](https://learn.microsoft.com/en-us/azure/static-web-apps/functions-bring-your-own), and pull request previews cannot use a linked API.
- **Use one custom domain for both**, such as `app.example.org` and `api.example.org`. Works without the Standard plan, but needs a domain and CORS settings that allow credentials.

## 2. API Endpoints

- `POST /api/auth/login`: `{ email, password }` -> `{ user }`, and sets the session cookie.
- `POST /api/auth/logout`: Clears the session cookie, which page scripts cannot do themselves.
- `POST /api/auth/forgot-password`: `{ email }` -> `{ message }`
- `POST /api/auth/reset-password`: `{ token, newPassword }` -> `{ message }`
- `GET /api/auth/me`: Validates the session and returns the current user profile.
- `PUT /api/users/{id}/role`: `{ role }` -> `{ user }`. Admins only.

## 3. Frontend Architecture

- **AuthContext**: React context storing `user`, `login()`, `logout()`, `isAuthenticated`. It loads the user from `GET /api/auth/me` on startup and never sees the token.
- **API Client**: Sends the session cookie with each request and redirects to `/login` on 401.
- **UI Screen 01**: `LoginView.tsx` matching the mockup design, including password visibility toggle and forgot-password modal.
