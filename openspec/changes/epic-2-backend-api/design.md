# Design: Epic 2 - Backend API, Cosmos DB, Blob Storage & CRUD Panels

## 1. Architecture

The backend will reside in a top-level directory `/backend` using Azure Functions v4 programming model with TypeScript.

```
/backend
├── src/
│   ├── functions/        # Azure Function HTTP triggers
│   │   ├── users.ts
│   │   ├── families.ts
│   │   ├── partnerships.ts
│   │   ├── visits.ts
│   │   └── upload.ts
│   ├── models/           # TypeScript data models (native mongodb driver)
│   ├── services/         # Cosmos DB & Blob Storage connectors
│   └── utils/
├── host.json
├── package.json
└── tsconfig.json
```

## 2. Data Models (Cosmos DB MongoDB API)

- **User**: `_id`, `name`, `email`, `role` (`admin` | `manager`), `phone`, `avatarUrl`, `createdAt`
- **Family**: `_id`, `familyName`, `headOfHousehold`, `membersCount`, `address`, `zoneId`, `latitude`, `longitude`, `photoUrl`, `notes`, `status` (`assigned` | `unassigned`), `urgentReason`
- **Partnership**: `_id`, `companions`: `[userId]`, `families`: `[familyId]`, `zoneId`, `active`: `boolean`
- **VisitRecord**: `_id`, `partnershipId`, `familyId`, `month`: `string`, `year`: `number`, `checklist`: `{ scriptureReading: boolean, prayer: boolean, homeEvening: boolean, templeAttendance: boolean }`, `notes`: `string`, `visitedAt`: `Date`

## 3. Storage Design

- Azure Blob Storage container: `family-photos`.
- Public read access for images or short-lived SAS tokens.
- Max file size: 5MB, accepted formats: JPEG, PNG, WebP.

## 4. Frontend Integration

- Create `frontend/src/services/apiClient.ts` configuring `fetch` or `axios` with base URL from environment variables (`VITE_API_URL`).
- Build Screen 06 (`Gestión CRUD`) as `DirectoryView.tsx` with search, zone filtering, and edit/delete actions.
- Build Screen 07 (`Formulario`) as `FamilyFormView.tsx` with dynamic member inputs, image preview/uploader, and validation.
