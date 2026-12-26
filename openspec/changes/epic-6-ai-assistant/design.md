# Design: Epic 6 - AI Ministering Assistant (Google Gemini)

## 1. AI Integration Architecture

- **SDK**: `@google/genai` (official Google Gen AI SDK) in Azure Functions backend.
- **Model**: `gemini-2.5-flash` or `gemini-1.5-pro` for balanced reasoning and fast latency.
- **Security**: The Gemini API key is kept strictly server-side in backend environment variables (`GEMINI_API_KEY`). The frontend never receives the key.
- **Data Privacy**: No personally identifiable contact numbers or sensitive notes are sent to the model; only IDs, zone names, approximate distance matrices, and generic tags.

## 2. API Endpoints

- `POST /api/ai/chat`: `{ message: string, history: Array<{ role, parts }> }` -> `{ reply: string }`
- `POST /api/ai/suggest-assignments`: `{ zoneId?: string }` -> `{ suggestions: Array<{ companionIds: string[], familyId: string, rationale: string }> }`
- `POST /api/ai/apply-suggestion`: `{ companionIds: string[], familyId: string }` -> Updates Cosmos DB.

## 3. UI Component (Screen 10)

- `AiAssistantView.tsx`: Mobile-first conversational interface.
- Includes quick-prompt pills ("Suggest unassigned families", "Summarize monthly alerts", "Zone 1 progress").
- Renders structured recommendation cards with interactive "Apply" buttons.
