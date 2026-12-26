## ADDED Requirements

### Requirement: Automated Component Testing
The test runner SHALL execute component tests rendering UI elements and verifying DOM assertions.

#### Scenario: Testing MetricCard rendering
- **WHEN** the test suite executes the MetricCard test
- **THEN** the component renders the title, values, progress bar, and trend indicator correctly without errors.

#### Scenario: Testing Interactive Checklist toggle
- **WHEN** a user clicks a checklist item in a test simulation
- **THEN** the corresponding toggle callback is invoked with the expected item identifier.

### Requirement: Utility and Helper Unit Tests
The test runner SHALL execute unit tests for date formatting, calculation helpers, and auth token parsers.

#### Scenario: Formatting visit timestamps
- **WHEN** an ISO timestamp is passed to the date formatter
- **THEN** it returns human-readable formatted localized strings.
