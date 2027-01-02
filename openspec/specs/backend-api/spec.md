# backend-api Specification

## Purpose
Define the API that stores and serves the app's people, families, partnerships, visits, and photos, and who may call it. It holds personal data, so only the health check is public.

## Requirements

### Requirement: User, Member and Family Endpoints
The backend API SHALL expose RESTful HTTP endpoints for managing Users, Members and Families. Members SHALL NOT have login credentials.

#### Scenario: Creating a family with photo
- **WHEN** an administrator posts a valid family payload including name, zone, members, phone, and uploaded photo name
- **THEN** the API persists the family in Cosmos DB and returns HTTP 201 with the created family object.

#### Scenario: Fetching all families
- **WHEN** an authenticated request requests the families list
- **THEN** the API returns HTTP 200 with all families and their current assignment status.

#### Scenario: Setting a role through the users endpoints
- **WHEN** a request to create or update a user includes `role`
- **THEN** the API returns HTTP 400 and changes nothing.

#### Scenario: Deleting a family with visit reports
- **WHEN** a family that has visit reports is deleted
- **THEN** the API deletes its record and photo, removes it from its partnership, and keeps the reports with the family's name.

#### Scenario: Deleting a member of an active partnership
- **WHEN** a member of an active partnership is deleted
- **THEN** the partnership stays active with the remaining companions, or becomes inactive if none remain.

### Requirement: Restricted API Access
The deployed backend API SHALL reject requests without valid credentials on every endpoint except the health check.

#### Scenario: Calling an endpoint without credentials
- **WHEN** a request without valid credentials reaches any endpoint other than `GET /api/health`
- **THEN** it is rejected with HTTP 401 and no data is returned or changed.

### Requirement: Partnership and Visit Endpoints
The backend API SHALL expose RESTful HTTP endpoints for managing Partnerships and recording Visits.

#### Scenario: Updating a family checklist in a partnership
- **WHEN** a client submits an updated 4-item checklist and notes for a family visit
- **THEN** the API updates the visit history and returns HTTP 200 with the updated partnership state.

### Requirement: Blob Storage Upload
The backend API SHALL store uploaded photos in a private Azure Blob Storage container and expose them only through links that expire after 1 hour.

#### Scenario: Uploading a member or family image
- **WHEN** an administrator uploads an image file (PNG/JPEG)
- **THEN** the service saves the file to the blob container and returns its photo name and a temporary link.

#### Scenario: Uploading a photo that contains metadata
- **WHEN** an uploaded photo contains metadata such as its GPS position
- **THEN** the service stores the photo without that metadata.

#### Scenario: Uploading without authorization
- **WHEN** a request to the deployed upload endpoint has no valid credentials
- **THEN** it is rejected with HTTP 401 and nothing is stored.

#### Scenario: Opening a photo link without HTTPS
- **WHEN** a photo link is opened over plain HTTP outside local development
- **THEN** the storage service denies access.

#### Scenario: Opening an expired photo link
- **WHEN** a photo link is opened more than 1 hour after it was created
- **THEN** the storage service denies access.
