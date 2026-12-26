# Design: Epic 4 - Interactive Map, Zone Division & Analytics

## 1. Map Architecture

- **Engine**: Leaflet.js with OpenStreetMap tiles (standard OSM tile server).
- **React Wrapper**: `react-leaflet` or imperative Leaflet integration within a React `useEffect` container for optimal performance.
- **Drawing Tools**: `@geoman-io/leaflet-geoman-free` for drawing polygons, cutting, editing vertices, and drag-and-drop.
- **Marker Layer**: Clustered family markers with custom SVG icons indicating status:
  - Green: Visited this month
  - Yellow: Pending visit
  - Red: Urgent attention required

## 2. Geo Data Models

- **Zone**: `_id`, `name`, `color` (hex), `geoJson`: `{ type: "Polygon", coordinates: [...] }`, `managerId`
- **Family Location**: `location`: `{ type: "Point", coordinates: [longitude, latitude] }` in Cosmos DB (supports 2dsphere indexes).

## 3. Analytics Architecture

- Lightweight SVG charting or `recharts` for mobile-first responsiveness.
- Key Metrics Visualized:
  - Visit Completion Rate by Zone (bar/donut chart).
  - Monthly Evolution (line chart of the last 6 months).
  - Attention Severity Breakdown (high/medium/pending).
