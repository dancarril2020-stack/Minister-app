# Web App de Ministración

## 1. Propósito y Objetivos
**Web App de Ministración** es una aplicación diseñada para gestionar, organizar y dar seguimiento a los esfuerzos de ministración (visitas, atención y cuidado de miembros). 
Se enfoca en proporcionar una herramienta centralizada y exclusiva para **3 gestores administradores**. Todo está diseñado bajo un enfoque **Mobile-First moderno** (PWA y Desktop Web), buscando una experiencia de usuario rápida, fluida y sumamente visual.

**Objetivos clave:**
- Trackear visitas y organizar directorios.
- Controlar zonas geográficas a través de mapas interactivos.
- Monitorear métricas vitales (familias visitadas, atenciones urgentes, etc.).
- Agilizar la asignación de familias a ministrantes mediante inteligencia artificial (Fase 2).

---

## 2. Stack Tecnológico (Ecosistema Microsoft Azure)
El proyecto está construido íntegramente sobre un ecosistema de **Microsoft Azure** (aprovechando sus capas "Always Free" donde sea posible) y tecnologías web modernas.

- **Frontend (PWA y Web App):** React inicializado con Vite y **TypeScript**.
- **Estilos y UI:** Tailwind CSS, enfocado en un Design System premium, vibrante y con soporte para Dark Mode, micro-interacciones y diseño "glassmorphism".
- **Backend Custom (API Serverless):** Desarrollado con **Azure Functions** (Node.js y TypeScript).
- **Base de Datos:** **Azure Cosmos DB** (Usando la API compatible con MongoDB).
- **Almacenamiento de Archivos:** **Azure Blob Storage** (Para almacenar de forma segura las fotografías de las familias/usuarios).
- **Hosting Frontend:** **Azure Static Web Apps**.
- **Autenticación:** Sistema propio utilizando **JWT** y Bcrypt, con flujo completo de recuperación de contraseñas.
- **Mapas y Geolocalización:** Leaflet.js + OpenStreetMap.
- **Asistente IA (Fase 2):** Google Gemini API.

---

## 3. Sistema de Testing
- **Pruebas Unitarias y de Componentes:** **Vitest** en combinación con **React Testing Library**.

---

## 4. Arquitectura y Diagrama del Sistema

El sistema se divide en cuatro capas principales: una capa de Frontend alojada estáticamente que se comunica con una API Serverless. Dicha API maneja la autenticación y conecta tanto con la base de datos (Cosmos DB) como con el Storage y servicios de Inteligencia Artificial de terceros.

![Diagrama de Sistema](./system_diagram.png)

*Para una vista profunda de las relaciones de infraestructura, el diagrama superior muestra cómo el administrador interactúa con la ReactApp, que a su vez se apoya en Azure Functions para cualquier solicitud externa de datos, mapas o autenticación.*

---

## 5. Backlog y Fases de Desarrollo (Agile)

### Hecho (Done)
- **[Epic 0]** Diseño de las pantallas
- **[Epic 0]** Diseño del diagrama
- **[Epic 1]** Pantalla "Resumen General" (NUEVO HOME) - dashboard
- **[Epic 1]** Tablero de Compañerismos (Lista)
- **[Epic 1]** Vista de Detalle del Compañerismo
- **[Epic 1]** Vista de Formación
- **[Epic 1]** UI fixes archived (`openspec/changes/archive/2026-10-25-epic-1-ui-fixes/`)
- **[Epic 2]** Desarrollo API (Azure Functions + Cosmos DB + Blob Storage) — OpenSpec archived: `openspec/changes/archive/2027-01-02-epic-2-backend-api/`
- **[Epic 2]** Panel y Formulario de Creación de Usuarios/Familias

### En proceso (In Progress)
- Configurar cuentas y stack
- **[Infra]** CI/CD pipeline (GitHub Actions + Azure) — OpenSpec: `openspec/changes/ci-cd-pipeline/`

### Backlog
- **[Epic 3]** Sistema Login (JWT y Bcrypt) — OpenSpec: `openspec/changes/epic-3-auth-system/`
- **[Epic 3]** [NUEVO] Flujo de Recuperación de Contraseña
- **[Epic 4]** Mapa interactivo con División de Zonas — OpenSpec: `openspec/changes/epic-4-maps-analytics/` *(Nota: Ya existe un prototipo funcional en `C:/Users/dan-b/Documents/igreja/quoum/cuadro_ministracion/index.html` que incluye Leaflet, Geoman y drag-and-drop. Se integrará y refactorizará a React/Tailwind en esta fase).*
- **[Epic 4]** Asignación de Coordenadas (Manual y Mapa)
- **[Epic 4]** Panel de Analítica Global
- **[Epic 5]** Configurar Vitest y pruebas unitarias — OpenSpec: `openspec/changes/epic-5-testing-suite/`
- **[Epic 6]** Sugerencias de Asignación con IA (Gemini) — OpenSpec: `openspec/changes/epic-6-ai-assistant/`
- **[UI]** Modo oscuro
- **PRUEBAS FINALES**
- **PRODUCCION**

---

## 5.1 Technical Decisions Log

- **OpenSpec structure:** Keep separate OpenSpec changes per epic (Epics 2–6) so each epic can be planned, reviewed, implemented, and archived independently.
- **Branching, commits, and PRs:** Use `<type>/<NameInCamelCase>` branches from `main`, never let the agent merge PRs or branches (only the user merges), ask approval before deleting merged branches, and run `git pull` from `main` after merges and branch deletions. Follow DHH / 37signals standards for atomic imperative commits and concise PRs (see `GEMINI.md`).
- **Backend & Storage (Epic 2):** Azure Functions v4 TypeScript project under `/backend`, Cosmos DB (MongoDB API), and Azure Blob Storage container `family-photos` (JPEG/PNG/WebP, max 5 MB). Uses the native `mongodb` driver instead of Mongoose: fewer dependencies and faster cold starts, with Zod validating requests. Ministrants are `Member` records without login, separate from the 3 manager `User` accounts. Photos are private, stripped of metadata such as GPS position, and served through 1-hour HTTPS links. Until login exists, the API requires a function key, and the users endpoints never accept a `role`. Stays on driver 7.x because 8.x requires Node 22.24+.
- **Authentication (Epic 3):** Bcrypt password hashing (12+ salt rounds), HS256 JWT tokens with 24-hour expiration (no refresh tokens in MVP) kept in an `HttpOnly` cookie so page scripts cannot read them, limited login attempts, single-use 1-hour password reset tokens stored hashed, and `withAuth` middleware for private endpoints. Only admins manage users and roles. The cookie needs the frontend and API on the same site; how to host them is still open (see the Epic 3 design).
- **Maps & Analytics (Epic 4):** Leaflet + OpenStreetMap with `@geoman-io/leaflet-geoman-free`, GeoJSON polygons/points (`2dsphere`-compatible) in Cosmos DB, and responsive `recharts` or SVG charts.
- **Testing (Epic 5):** Vitest with React Testing Library, `@testing-library/jest-dom`, and `jsdom` environment in `frontend/`.
- **AI Assistant (Epic 6):** Server-side `@google/genai` integration with `GEMINI_API_KEY` stored only in backend settings and anonymized context (no phone numbers or sensitive notes sent to the model). Personal details typed in the chat are removed before each call, and suggestions are checked on the server before they are applied.
- **CI/CD Pipeline:** Use GitHub Actions split into immediate frontend CI (`oxlint`, blocking `vitest run` without `--passWithNoTests`, `tsc -b && vite build`) pinned to Node.js `22.x` LTS with a minimal Vitest harness pulled into Phase 1, and phased Azure CD (Static Web Apps with `frontend/staticwebapp.config.json` SPA fallback, then Azure Functions after Epic 2 using GitHub Secrets / OIDC). Keep broader test coverage in Epic 5.
- **Dark Mode:** Planned in `openspec/specs/ui_layout.yaml`, `PROJECT.md`, and `README.md`; not yet wired into `frontend/tailwind.config.js`.
- **Documentation standard:** Follow 37signals best practices — short plain English, explain *why* and trade-offs, concrete examples, updated alongside changes, no stale docs or boilerplate (see `GEMINI.md`).


---

## 6. Diseños de Pantalla (Diseños Premium)

A continuación se presentan los mockups oficiales de la aplicación (enfoque Mobile-First). Todos los diseños buscan proveer una experiencia visual atractiva y fluida.

| Pantalla | Descripción e Imagen |
|----------|----------------------|
| **01 Login** | Flujo de entrada de los gestores.<br>![01 Login](./diseños/png/atualizado/01%20_%20Login%20(1).png) |
| **02 Layout Base** | Estructura general de navegación de la App.<br>![02 Layout Base](./diseños/png/atualizado/02%20_%20Layout%20base.png) |
| **03 Dashboard** | Pantalla principal "Resumen General" con métricas.<br>![03 Dashboard](./diseños/png/atualizado/03%20_%20Dashboard.png) |
| **04 Formación** | Organigrama visual interactivo de los compañeros.<br>![04 Formación](./diseños/png/atualizado/04%20_%20Formacion.png) |
| **05 Detalle Checklist** | Vista profunda para verificar atenciones e hitos.<br>![05 Detalle Checklist](./diseños/png/atualizado/05%20_%20Detalle%20_%20Checklist.png) |
| **06 Gestión CRUD** | Panel general de Directorio y Tableros.<br>![06 Gestión CRUD](./diseños/png/atualizado/06%20_%20Gesti_n%20_CRUD_.png) |
| **07 Formulario** | Inserción de nuevas familias, control de miembros y fotos.<br>![07 Formulario](./diseños/png/atualizado/07%20_%20Formulario.png) |
| **08 Mapa y Zonas** | Visualización interactiva Leaflet + OpenStreetMap.<br>![08 Mapa y Zonas](./diseños/png/atualizado/08%20_%20Mapa%20y%20zonas.png) |
| **09 Analítica** | Gráficos y reportes de estado del servicio.<br>![09 Analítica](./diseños/png/atualizado/09%20_%20Anal_tica.png) |
| **10 Asistente IA** | Chat de sugerencias y soporte basado en Gemini API.<br>![10 Asistente IA](./diseños/png/atualizado/10%20_%20Asistente%20IA%20(1).png) |
