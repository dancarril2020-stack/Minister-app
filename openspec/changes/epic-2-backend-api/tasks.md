## 1. Backend Project Initialization
- [x] 1.1 Scaffold Azure Functions TypeScript project in `/backend` with `host.json`, `package.json`, and `tsconfig.json`.
- [x] 1.2 Configure environment variables (`local.settings.json`) for Cosmos DB connection string and Azure Storage credentials.
- [x] 1.3 Setup database connection module with error handling and pooling.

## 2. Data Models and Storage
- [x] 2.1 Implement schemas and TypeScript interfaces for User, Member, Family, Partnership, and VisitRecord.
- [x] 2.2 Implement Azure Blob Storage service for handling private file uploads and 1-hour photo links.
- [x] 2.3 Implement HTTP trigger function `POST /api/upload` for multipart image uploads.

## 3. CRUD HTTP Triggers
- [x] 3.1 Implement Users HTTP trigger (`GET /api/users`, `POST /api/users`, `PUT /api/users/{id}`, `DELETE /api/users/{id}`). Reject requests that include `role`; new users are managers.
- [x] 3.2 Implement Families HTTP trigger (`GET /api/families`, `POST /api/families`, `PUT /api/families/{id}`, `DELETE /api/families/{id}`).
- [x] 3.3 Implement Partnerships HTTP trigger (`GET /api/partnerships`, `POST /api/partnerships`, `PUT /api/partnerships/{id}`).
- [x] 3.4 Implement Visits HTTP trigger (`GET /api/visits`, `POST /api/visits`).
- [x] 3.5 Implement Members HTTP trigger (`GET /api/members`, `POST /api/members`, `PUT /api/members/{id}`, `DELETE /api/members/{id}`).
- [x] 3.6 Require a function key on every endpoint except `GET /api/health`, with a test that fails if one is left public.

## 4. Frontend Management Views & API Client
- [x] 4.1 Create `frontend/src/services/apiClient.ts` with typed fetchers for all endpoints.
- [x] 4.2 Connect `DashboardView`, `PartnershipList`, and `PartnershipDetail` to live API endpoints.
- [x] 4.3 Implement `DirectoryView.tsx` (Screen 06 Gestión CRUD) with search and zone filter.
- [x] 4.4 Implement `FamilyFormView.tsx` (Screen 07 Formulario) with image uploader and validation.
- [x] 4.5 Register new routes in `App.tsx` and verify mobile navigation flow.
