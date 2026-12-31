# Ministración Web App

A modern, mobile-first web application designed to manage, organize, and track ministering efforts (visits, care, and support for members).

For the complete development backlog, architecture diagrams, and design mockups, please refer to [PROJECT.md](PROJECT.md).

---

## 🛠️ Tech Stack

*   **Frontend (PWA & Web):** React (Vite) + TypeScript
*   **Styling & UI:** Tailwind CSS (Premium Design, Glassmorphism, Dark Mode Support)
*   **Backend:** Azure Functions (Node.js + TypeScript)
*   **Database:** Azure Cosmos DB (MongoDB API)
*   **Storage:** Azure Blob Storage
*   **Authentication:** JWT + Bcrypt
*   **Maps:** Leaflet.js + OpenStreetMap
*   **AI Assistant (Phase 2):** Google Gemini API

---

## 📂 Project Structure

```text
├── .agent/            # Agent configurations and workflows
├── backend/           # Azure Functions API
├── frontend/          # React (Vite) Frontend Web App
├── diseños/           # Screen mockups (HTML and PNG)
├── openspec/          # System specifications (OpenSpec)
├── PROJECT.md         # Architecture, backlog, and design document
├── README.md          # Quickstart guide
└── .gitignore         # Git ignored files
```

---

## 🚀 Prerequisites

Make sure you have the following installed:
*   [Node.js](https://nodejs.org/) 22.x (the version CI uses)
*   [Azure Functions Core Tools](https://learn.microsoft.com/en-us/azure/azure-functions/functions-run-local) (for local backend development)
*   [Docker](https://www.docker.com/) (for the local database and storage)
*   A code editor like [VS Code](https://code.visualstudio.com/)

---

## ⚙️ Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/dancarril2020-stack/Minister-app.git
cd Minister-app
```

### 2. Frontend Configuration
```bash
cd frontend
npm install
npm run dev
```
The app reads its data from the backend, so start that too (next step).

### 3. Backend Configuration (Azure Functions)
No Azure account is needed for local development. Docker runs MongoDB in place of Cosmos DB, and Azurite in place of Blob Storage.
```bash
cd backend
npm install
cp local.settings.example.json local.settings.json
docker compose up -d
npm start
```
Stop the services with `docker compose down`; add `-v` to also erase their data.

Put real connection strings only in `local.settings.json`: Git ignores it. Then open `http://localhost:7071/api/health`. It returns `{"status":"ok"}` when the API can reach the database.

---

## 🧪 Testing

The project uses **Vitest** and **React Testing Library** for unit and component testing.
```bash
cd frontend   # or backend
npm run test
```
The backend tests need the local database: run `docker compose up -d` in `backend/` first. They use a temporary database and never touch your development data.
