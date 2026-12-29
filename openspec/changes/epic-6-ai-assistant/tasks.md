## 1. Backend Gemini Integration
- [ ] 1.1 Install `@google/genai` in `/backend` and configure `GEMINI_API_KEY`.
- [ ] 1.2 Implement prompt engineering service with context builder for ministering statistics and pairings.
- [ ] 1.3 Implement HTTP triggers `POST /api/ai/chat` and `POST /api/ai/suggest-assignments`.
- [ ] 1.4 Implement `POST /api/ai/apply-suggestion` to commit AI recommendations to Cosmos DB, checking the IDs and current assignments on the server.
- [ ] 1.5 Remove personal details from chat messages and history before they reach Gemini, with tests for names, phone numbers, emails, and addresses.

## 2. Frontend AI Assistant View
- [ ] 2.1 Implement chat message list and input bar with quick prompt chips and a notice not to type personal or health details.
- [ ] 2.2 Implement suggestion card renderer with "Apply" action button and feedback state.
- [ ] 2.3 Integrate `AiAssistantView.tsx` with `/ai` route in `App.tsx`.
- [ ] 2.4 Verify end-to-end conversation flow and mobile layout.
