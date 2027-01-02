## Why

The application currently relies entirely on static mock data in the frontend. To become a functioning system, we must build the serverless backend API using Azure Functions (Node.js & TypeScript), integrate Azure Cosmos DB (MongoDB API) for persistence, configure Azure Blob Storage for photo assets, and implement the frontend CRUD panels and forms (Screens 06 & 07).

## What Changes

- Scaffold and configure the Azure Functions backend project with TypeScript and Node.js.
- Connect to Azure Cosmos DB using the MongoDB Node.js driver or Mongoose.
- Establish database models and validation for Users, Members, Families, Partnerships, and Visit Records.
- Configure Azure Blob Storage integration for uploading and serving family/member photos.
- Implement REST API endpoints for:
  - Users: list, create, update, delete.
  - Members (ministrants, no login): list, create, update, delete.
  - Families: list, create, update, delete with photo upload.
  - Partnerships: list, assign companions and families, update status.
  - Visits: fetch and record visit checklists and observations.
- Build frontend management screens (Screen 06 Gestión CRUD and Screen 07 Formulario) with real API integration.

## Capabilities

### New Capabilities
- `backend-api`: Core Azure Functions HTTP endpoints for entities (Users, Families, Partnerships, Visits).
- `data-persistence`: Cosmos DB connection and schema models.
- `media-storage`: Azure Blob Storage client for uploading and accessing member and family photos.
- `family-user-crud`: Frontend forms and directory management views.

### Modified Capabilities
- `dashboard-summary`: Connect metric cards and urgent alerts to live API data.
- `partnership-management`: Persist checklist updates and companionship assignments to live API.

## Impact

- Adds backend codebase under `backend/` (Azure Functions).
- Replaces static mock data in `frontend/src/data/` with API service calls.
- Adds new views for Directory Management (`/directory`) and Member/Family Creation (`/directory/new`, `/directory/edit/:id`).
