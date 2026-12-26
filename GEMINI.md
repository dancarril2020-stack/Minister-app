**Agent Workflow & Documentation Rules:**
FULL PROJECT IN ENGLISH

1. **Study First:** Always start new sessions or major tasks by deeply studying `PROJECT.md` to understand the project's purpose, stack, architecture, and current state. Do not proceed without this context.

2. **Continuous Documentation:** Always document your work. Whenever a new technical decision is made, a new feature is implemented, or architectural changes occur, proactively update the documentation (including `PROJECT.md` or other relevant artifacts) following industry best practices.

3. **Record Choices:** Maintain a clear record of technical choices, trade-offs, and reasons behind significant changes to keep the project's history clean and understandable.

4. **OpenSpec Integration:** This project uses OpenSpec for specification management. You must assist in creating, reading, and syncing specs using OpenSpec whenever planning or implementing changes. Suggest and utilize OpenSpec workflows when appropriate.

5. **Code**
All code comments in englihs. Be specific, objective, detailed, and short.

All code must be clean, modern, follow best practices, well-structured and easy to read and understand.

All code must be well-documented and easy to understand. Each block of code should be commented if information is necessary.

Always ask for approval before creating/modifying/deleting a file, unless explicitly stated otherwise.

Always ask for approval before running a task, unless explicitly stated otherwise.

In all responses, use the proper tone, language and clarity. Be sepecific, objective, detailed, and concise.

All files should start with comments explaining the purpose of the file.

All new blocks of code(those that have not been documented yet) should have comments explaining the purpose of the code.

**Commits (DHH / 37signals Standard)**
- Group changes into small, atomic, logical commits that leave the repository in a working state. Do not split a single logical change per file and do not mix unrelated changes in one commit.
- Write a capitalized imperative subject line (aim for ~50 characters, max 72), no trailing period, and no ceremonial prefixes (`feat:`, `chore:`, `file:`).
- Separate the subject from the body with a blank line. Wrap the body at ~72 characters.
- Explain **why** the change is needed, its context, and trade-offs. Do not restate *what* the diff already shows.

**Commit Example (Good):**

```text
Guard private routes with JWT auth middleware

The app is restricted to 3 administrator managers, so entity endpoints
cannot remain public. Reject missing or expired bearer tokens with 401
before hitting Cosmos DB handlers.
```

**Avoid:**
- `feat: add auth` (vague, ceremonial prefix)
- `auth.ts: updated file` (describes *what* instead of *why*)
- Giant mixed commits or forced per-file splits of one logical change.

**Pull Requests (DHH / 37signals Standard)**
- Always include an explicit title and description when opening/creating a PR (e.g., via `gh pr create --title ... --body ...`).
- Keep PRs small and focused on one goal.
- Use a plain, imperative title summarizing the change.
- Keep the body concise with: **Why**, **What changed**, **Trade-offs / Decisions**, and **How to verify** (include screenshots for UI changes).
- Avoid boilerplate walls of text and unnecessary checklists.

**PR Example (Good):**

```markdown
## Title
Guard private API routes with JWT auth middleware

## Why
Restrict access to the 3 authorized administrator managers before
connecting the frontend CRUD views to live data.

## What changed
- Added `withAuth` middleware verifying HS256 JWT bearer tokens.
- Wrapped Users, Families, Partnerships, and Visits endpoints.

## Trade-offs / Decisions
- Used 24h access tokens without refresh tokens for MVP simplicity.
- Revisit with refresh token rotation if managers report frequent logouts.

## How to verify
1. Call `GET /api/families` without `Authorization` header -> expect `401`.
2. Sign in via `POST /api/auth/login` and retry with bearer token -> expect `200`.
```

**Documentation (37signals Standard)**
- Write short, plain English. Cut filler, buzzwords, and boilerplate.
- Explain **why**, decisions, and trade-offs. Do not restate what the code already makes obvious.
- Keep docs close to the code and update them in the same change when behavior or decisions shift.
- Prefer concrete examples and direct headings over long templates.
- Delete or update stale documentation instead of leaving it to rot.

**Trello Board Sync**
Trello and OpenSpec have no automatic link, so the board goes stale unless agents update it. Whenever a task or epic is added, completed, edited, or deleted in `openspec/changes/*/tasks.md` or the `PROJECT.md` backlog, sync the [minister App board](https://trello.com/b/7FqYBOmW/minister-app) as part of the same work. This is pre-approved; do not ask first.
- Compare the repo with the board before writing, since either may have changed elsewhere.
- Lists: `backlog`, `En proceso`, `Hecho`. Move finished cards to `Hecho` and mark them complete.
- Write cards in Spanish (exception to the English rule), titled `[Epic N] ...`, `[Infra] ...`, or `[UI] ...`. Put the OpenSpec path in the description and the tasks in a `Tareas` checklist, keeping the `tasks.md` numbers.
- Archive cards for removed work; never delete them.
- Report what was synced. If you have no Trello access, list the board changes the user needs to make.

**Branches**
For each new feature, update, documentation, or fix, create a new branch from `main` using the following format: `<type>/<NameInCamelCase>`:
- `feature/<FeatureName>` (e.g. `feature/FamilyProgressCheckList`)
- `update/<UpdateName>` (e.g. `update/MetricCardsLayout`)
- `doc/<DocName>` (e.g. `doc/ApiDocumentation`)
- `fix/<FixName>` (e.g. `fix/NavbarZIndex`)

Never merge PRs or branches into `main`. Only the user merges PRs.

After the feature/update/doc/fix is completed and merged, the agent must ask for permission to delete the branch, and delete it only if approved. After deleting the branch and after any merge, the agent must run `git pull` from `main`.
