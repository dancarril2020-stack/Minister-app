## ADDED Requirements

### Requirement: AI Assignment Recommendations
The system SHALL query Google Gemini API to recommend optimal companion-to-family assignments.

#### Scenario: Requesting assignment suggestions
- **WHEN** a manager requests recommendations for unassigned families
- **THEN** the system analyzes distance, family needs, and companion load, returning structured pairings with explanations.

### Requirement: Interactive AI Chat
The system SHALL provide an interactive chat interface for supervisors to query ministering health.

#### Scenario: Asking questions about ministering metrics
- **WHEN** a manager submits a question like "Which zone needs more attention this month?"
- **THEN** the assistant analyzes aggregated metrics and returns actionable advice.

#### Scenario: Typing personal details in the chat
- **WHEN** a message or the chat history contains a known name or address, a phone number, or an email
- **THEN** the backend removes it or replaces it with a placeholder before anything is sent to Gemini.

### Requirement: One-Click Suggestion Application
The system SHALL allow managers to apply recommended pairings directly to the database.

#### Scenario: Applying an assignment suggestion
- **WHEN** a manager clicks "Apply Suggestion" on an AI recommendation card
- **THEN** the system creates or updates the companionship assignment in Cosmos DB.

#### Scenario: Applying an invalid or outdated suggestion
- **WHEN** a suggestion refers to a family or members that do not exist, are not in an active partnership, or a family that is already assigned
- **THEN** the API rejects it and changes nothing.
