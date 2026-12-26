## ADDED Requirements

### Requirement: User and Family Endpoints
The backend API SHALL expose RESTful HTTP endpoints for managing Users and Families.

#### Scenario: Creating a family with photo
- **WHEN** an administrator posts a valid family payload including name, zone, members, and uploaded photo URL
- **THEN** the API persists the family in Cosmos DB and returns HTTP 201 with the created family object.

#### Scenario: Fetching all families
- **WHEN** an authenticated request requests the families list
- **THEN** the API returns HTTP 200 with all families and their current assignment status.

### Requirement: Partnership and Visit Endpoints
The backend API SHALL expose RESTful HTTP endpoints for managing Partnerships and recording Visits.

#### Scenario: Updating a family checklist in a partnership
- **WHEN** a client submits an updated 4-item checklist and notes for a family visit
- **THEN** the API updates the visit history and returns HTTP 200 with the updated partnership state.

### Requirement: Blob Storage Upload
The backend API SHALL generate secure upload URLs or handle multipart photo uploads to Azure Blob Storage.

#### Scenario: Uploading a member or family image
- **WHEN** an administrator uploads an image file (PNG/JPEG)
- **THEN** the service saves the file to the blob container and returns the accessible image URL.
