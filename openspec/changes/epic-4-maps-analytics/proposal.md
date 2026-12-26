## Why

Ministering supervisors need geographic visibility to balance companion workloads, visualize boundaries, and track member care across geographical areas. We must migrate the Leaflet and Geoman prototype into the React app (Screen 08) and implement global analytics charts (Screen 09).

## What Changes

- Integrate Leaflet.js, React-Leaflet, and OpenStreetMap into the React frontend.
- Refactor the prototype polygon drawing and editing tools (Geoman) into React components.
- Implement family markers on the map with color-coded status (visited, pending, urgent).
- Enable coordinate assignment for families (both manual latitude/longitude input and pin dropping).
- Implement interactive zone boundary editing and persistence.
- Implement Screen 09 (`AnalyticsView.tsx`) with charts for monthly visit progress, zone comparisons, and attention trends.

## Capabilities

### New Capabilities
- `interactive-map`: Leaflet map view with family markers, zone polygon layers, and popup details.
- `zone-editing`: Drawing and modifying geographic zones using Geoman.
- `coordinate-assignment`: Drag-and-drop or click-to-pin coordinate assignment.
- `global-analytics`: Visual statistical reports and trend graphs.

### Modified Capabilities
- `backend-api`: Add endpoints for zone boundaries (`/api/zones`) and analytics aggregates (`/api/analytics`).

## Impact

- Replaces the placeholder `MapView` in `App.tsx` with a fully featured interactive map.
- Replaces the placeholder `AnalyticsView` in `App.tsx` with real charts.
- Adds `leaflet` and charting libraries (e.g. `recharts` or `chart.js`) to `frontend/package.json`.
