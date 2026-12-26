## ADDED Requirements

### Requirement: Manager Authentication
The system SHALL authenticate managers using email and password, returning a signed JWT.

#### Scenario: Successful login
- **WHEN** a manager submits valid email and password credentials
- **THEN** the system returns HTTP 200 with a JWT access token and manager profile details.

#### Scenario: Invalid login attempt
- **WHEN** credentials do not match
- **THEN** the system returns HTTP 401 Unauthorized with a descriptive error.

### Requirement: Password Recovery Flow
The system SHALL allow managers to request a password reset via secure one-time tokens.

#### Scenario: Requesting password reset
- **WHEN** a registered manager submits their email for recovery
- **THEN** the system generates a secure time-limited token and initiates recovery.

#### Scenario: Submitting new password
- **WHEN** a manager submits a valid reset token with a new password
- **THEN** the system updates the hashed password in Cosmos DB and invalidates the reset token.

### Requirement: Route Protection
The system SHALL restrict access to authenticated users on protected frontend routes and backend APIs.

#### Scenario: Unauthenticated route access
- **WHEN** an unauthenticated user accesses a protected route
- **THEN** the frontend redirects the user to `/login`.
