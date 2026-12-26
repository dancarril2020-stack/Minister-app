## ADDED Requirements

### Requirement: Interactive Map with Zone Boundaries
The system SHALL display an interactive OpenStreetMap view rendering family markers and geographic zone polygons.

#### Scenario: Viewing map with families and zones
- **WHEN** the user opens the Map view
- **THEN** the system renders color-coded polygons for each zone and markers for all families with coordinates.

#### Scenario: Clicking a family marker
- **WHEN** the user clicks on a family marker on the map
- **THEN** the system displays a popup card with family name, companions assigned, visit status, and navigation link.

### Requirement: Zone Boundary Management
The system SHALL allow managers to draw, edit, and save zone polygon coordinates.

#### Scenario: Modifying a zone polygon
- **WHEN** a manager edits zone vertices and saves
- **THEN** the system persists the GeoJSON polygon coordinates to the database.

### Requirement: Global Analytics Dashboard
The system SHALL present charts and progress breakdowns across zones and time periods.

#### Scenario: Viewing analytics breakdown
- **WHEN** the user opens the Analytics view
- **THEN** the system displays percentage of visits completed by zone, historical monthly trends, and attention metrics.
