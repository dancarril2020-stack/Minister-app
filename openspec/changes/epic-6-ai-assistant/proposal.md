## Why

Pairing companions and allocating unassigned families efficiently requires balancing language, proximity, special needs, and companion capacity. We need an intelligent ministering assistant powered by Google Gemini API to analyze current assignments and suggest optimal pairings (Screen 10 Asistente IA).

## What Changes

- Integrate Google Gemini API via serverless backend function `POST /api/ai/suggest-assignments`.
- Structure context prompts with anonymized geographic proximity, family needs, and companion availability.
- Parse structured AI responses (JSON) into concrete assignment recommendations.
- Implement Screen 10 (`AiAssistantView.tsx`) with interactive chat and direct "Apply Suggestion" buttons.
- Allow managers to query ministering statistics and receive natural language insights.

## Capabilities

### New Capabilities
- `ai-assistant`: Gemini API integration for generating assignment recommendations and answering supervisor queries.
- `suggestion-apply`: Ability to accept AI suggestions and automatically update companionship assignments.

### Modified Capabilities
- `partnership-management`: Allow programmatic updates from accepted AI suggestions.

## Impact

- Replaces placeholder `AiView` in `App.tsx` with `AiAssistantView.tsx`.
- Adds backend AI handler utilizing `@google/genai` or Gemini REST API.
- Stores `GEMINI_API_KEY` securely in backend application settings.
