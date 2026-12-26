## Purpose

TBD

## Requirements

### Requirement: Partnership Board Listing
The system SHALL display a list of all ministering partnerships with companion avatars, zone tags, and formation navigation.

#### Scenario: Filtering by zone
- **WHEN** user selects a specific geographic zone from the filter
- **THEN** the list updates to show only partnerships within that zone with color-coded zone tags and companion avatars.

#### Scenario: Formacion navigation
- **WHEN** the user views the partnership list
- **THEN** the system displays a "Formacion" navigation button alongside the existing floating elements, and the bottom margin is sufficient to prevent the floating menu from hiding the last card.

### Requirement: Interactive Checklist
The system SHALL provide a detailed view for each partnership containing an interactive 4-item checklist, family avatar, and address.

#### Scenario: Toggling a checklist item
- **WHEN** user clicks a checklist item
- **THEN** the item state toggles between completed and pending for the 4 specific items: Lectura de Escrituras, Oracion, Noche de Hogar, y Asistencia al Templo.

#### Scenario: Viewing family specific checklist
- **WHEN** the user opens a partnership detail view for a family
- **THEN** the system displays the family's avatar and address.
- **AND** the system displays exactly four specific checklist items: Lectura de Escrituras, Oracion, Noche de Hogar, y Asistencia al Templo.
- **AND** the system displays a family-specific notes section.

### Requirement: Partnership Notes
The system SHALL provide a text area in the detailed view for administrators to add and view notes regarding the partnership.

#### Scenario: Adding a note
- **WHEN** user types into the notes section and saves
- **THEN** the system displays the updated notes for that specific partnership
