## 1. Leaflet & Map Setup
- [ ] 1.1 Install `leaflet`, `@types/leaflet`, and `@geoman-io/leaflet-geoman-free` in `frontend`.
- [ ] 1.2 Create reusable `MapContainer` component with Leaflet stylesheet loading and dark mode map tile options.
- [ ] 1.3 Implement family markers layer with status color indicators and popup modals.

## 2. Zone Polygons & Drawing Tools
- [ ] 2.1 Refactor polygon drawing and editing logic from the prototype into `ZoneEditor` component.
- [ ] 2.2 Add backend endpoints `GET /api/zones` and `PUT /api/zones/{id}` to save GeoJSON coordinates.
- [ ] 2.3 Implement coordinate assignment picker in `FamilyFormView`.

## 3. Analytics Dashboard
- [ ] 3.1 Install charting package (`recharts` or custom Tailwind SVG charts).
- [ ] 3.2 Implement backend endpoint `GET /api/analytics` calculating zone rates and monthly trends.
- [ ] 3.3 Implement `AnalyticsView.tsx` (Screen 09) matching design mockups with responsive cards.
- [ ] 3.4 Wire routes in `App.tsx` and test mobile touch responsiveness.
