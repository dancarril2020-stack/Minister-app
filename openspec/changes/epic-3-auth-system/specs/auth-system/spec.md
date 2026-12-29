## ADDED Requirements

### Requirement: Manager Authentication
The system SHALL authenticate managers using email and password, and keep the session in a cookie that page scripts cannot read.

#### Scenario: Successful login
- **WHEN** a manager submits valid email and password credentials
- **THEN** the system returns HTTP 200 with the manager's profile and sets an `HttpOnly`, `Secure`, `SameSite=Strict` session cookie. The response body does not contain the token.

#### Scenario: Invalid login attempt
- **WHEN** credentials do not match
- **THEN** the system returns HTTP 401 with the same error whether the email or the password was wrong.

#### Scenario: Too many failed logins
- **WHEN** an email has 5 failed logins within 15 minutes
- **THEN** further attempts for it return HTTP 429 until the 15 minutes pass, even with the correct password.

#### Scenario: Logging out
- **WHEN** a manager logs out
- **THEN** the system clears the session cookie.

### Requirement: Password Recovery Flow
The system SHALL allow managers to request a password reset via secure one-time tokens.

#### Scenario: Requesting password reset
- **WHEN** a registered manager submits their email for recovery
- **THEN** the system generates a secure token that expires after 1 hour, stores only its hash, and initiates recovery.

#### Scenario: Requesting a reset for an unknown email
- **WHEN** someone submits an email that has no account
- **THEN** the system gives the same reply as for a registered email and creates no token.

#### Scenario: Reusing a reset token
- **WHEN** a reset token is expired or has already been used
- **THEN** the system rejects it and leaves the password unchanged.

#### Scenario: Submitting new password
- **WHEN** a manager submits a valid reset token with a new password
- **THEN** the system updates the hashed password in Cosmos DB and invalidates the reset token.

### Requirement: Route Protection
The system SHALL restrict access to authenticated users on protected frontend routes and backend APIs.

#### Scenario: Unauthenticated route access
- **WHEN** an unauthenticated user accesses a protected route
- **THEN** the frontend redirects the user to `/login`.

#### Scenario: Request from another website
- **WHEN** a request that changes data has a valid session cookie but comes from another website
- **THEN** the API returns HTTP 403 and changes nothing.

### Requirement: Admin-Only User Management
The system SHALL allow only admins to create users, delete users, and change roles, based on the user's current role in the database.

#### Scenario: Manager tries to become an admin
- **WHEN** a user with the `manager` role tries to change any role, including their own
- **THEN** the API returns HTTP 403 and changes nothing.

#### Scenario: Admin loses the role during a session
- **WHEN** an admin is changed to `manager` while still logged in
- **THEN** their next admin-only request returns HTTP 403.
