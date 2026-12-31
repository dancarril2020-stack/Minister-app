# Design: Epic 2 - Backend API, Cosmos DB, Blob Storage & CRUD Panels

## 1. Architecture

The backend will reside in a top-level directory `/backend` using Azure Functions v4 programming model with TypeScript.

```
/backend
├── src/
│   ├── functions/        # Azure Function HTTP triggers
│   │   ├── users.ts
│   │   ├── members.ts
│   │   ├── families.ts
│   │   ├── partnerships.ts
│   │   ├── visits.ts
│   │   └── upload.ts
│   ├── models/           # TypeScript data models (native mongodb driver)
│   ├── services/         # Cosmos DB & Blob Storage connectors
│   └── utils/            # Endpoint registration, validation and error responses
├── host.json
├── package.json
└── tsconfig.json
```

## 2. Data Models (Cosmos DB MongoDB API)

- **User**: `_id`, `name`, `email`, `role` (`admin` | `manager`), `phone`, `photoName`
- **Member**: `_id`, `name`, `phone`, `zoneId`, `photoName`
- **Family**: `_id`, `familyName`, `headOfHousehold`, `membersCount`, `phone`, `address`, `zoneId`, `latitude`, `longitude`, `photoName`, `notes`, `urgentReason`
- **Partnership**: `_id`, `companions`: `[memberId]`, `families`: `[familyId]`, `zoneId`, `active`: `boolean`
- **VisitRecord**: `_id`, `partnershipId`, `familyId`, `month` (1-12), `year`, `checklist`: `{ scriptureReading: boolean, prayer: boolean, homeEvening: boolean, templeAttendance: boolean }`, `notes`: `string`, `visitedAt`: `Date` or `null` when not visited yet, `familyName` (only once the family is deleted)

All records also have `createdAt` and `updatedAt`.

### Decisions
- **Members are not users.** Users are the 3 managers who log in. Members are the ministrants paired into partnerships, and have no account, so Epic 3 cannot give them access by mistake. A manager who also ministers has two records.
- **Family assignment status is not stored.** The API derives `assigned` / `unassigned` from active partnerships, so the two can never disagree.
- **A family has one partnership.** Assigning it to another one moves it, as the single selector in Screen 07 suggests.
- **Deleting a family keeps its visit reports,** so past months do not lose visits. The API copies the family's name onto them, because the record that held it is gone. Its photo is erased. The cost is that private notes outlive the family's record.
- **Deleting a member can leave the companion alone.** The partnership stays active with its families. When the last companion is deleted it becomes inactive, so its families show as unassigned. New partnerships still need two members.
- **The caller states the month** when reading partnerships, because the server's clock (UTC) can already be in another month.
- **The API sorts records itself.** Cosmos DB refuses to sort by fields without an index, and its order ignores Spanish accents. Fine for hundreds of records.
- **Endpoint tests use a real MongoDB,** because mocks hide query mistakes. The cost is that `npm test` needs Docker running.
- **Zod defines each model once.** The same schema validates requests and produces the TypeScript type.

## 3. Storage Design

- Azure Blob Storage container: `family-photos`.
- The container is private. The API returns SAS links that expire after 1 hour, because these are photos of real families. The cost is that a screen left open longer must reload its photos.
- Records store the file name (`photoName`), never a link.
- Max file size: 5MB, accepted formats: JPEG, PNG, WebP. The API checks the file content, because names and headers can lie.
- The API re-encodes every photo with `sharp` before storing it, because phone photos can carry the GPS position of a family's home. The cost is a slight quality loss and a native dependency, so deploys must install packages on the same platform as Azure.
- Photo links only work over HTTPS, except with the local emulator, which has none.
- Uploads use multipart forms, not base64, which would make each photo a third larger.
- The form uploads the photo only when it is saved, so an abandoned form leaves nothing behind. Replacing a photo leaves the old one in storage. Acceptable at this scale.

## 4. Access Control

- Until Epic 3 adds `withAuth`, every endpoint except `GET /api/health` requires an Azure function key. The key must not go in the frontend, so the online app cannot use the API before then. Local development is unaffected.
- The users endpoints reject requests that include `role`, and new users are always `manager`. Otherwise, anyone allowed to edit a user could make themselves an admin. Epic 3 adds a separate, admin-only way to change roles.

## 5. Frontend Integration

- `frontend/src/services/apiClient.ts` uses `fetch` with the base URL from `VITE_API_URL`, or `/api` when it is not set. Vite forwards `/api` to the local Functions.
- Build Screen 06 (`Gestión CRUD`) as `DirectoryView.tsx` with search, zone filtering, and edit/delete actions.
- Build Screen 07 (`Formulario`) as `FamilyFormView.tsx` with image preview/uploader, partnership selector, and validation. `MemberFormView.tsx` reuses its design for ministrants.
- Zones are a fixed list in `frontend/src/data/zones.ts` until Epic 4 stores them.
