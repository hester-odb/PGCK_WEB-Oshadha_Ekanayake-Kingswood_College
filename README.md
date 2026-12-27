# URUMAYA — Digital Preservation of Sri Lankan Cultural Heritage

An interactive, full-stack web platform celebrating and preserving Sri Lanka's living heritage: **Sigiriya Lion Rock**, **Kandyan Ves Dance**, **Kandy Esala Perahera**, **Ambalangoda Kolam Masks**, **Beeralu Bobbin Lace**, **Dumbara Rataa Weaving**, **Anuradhapura & Sacred Wewas**, **Nallur Kandaswamy Festival**, **Jana Kavi & Pel Kavi Folk Songs**, and **Galle Dutch Fort**.

## Quick Start (Double-Click `index.html`)

Just like a standalone static site, **open [frontend/index.html](frontend/index.html) directly in Chrome, Edge, or Firefox**—no build step, no server, and zero CORS errors required!

- Works **100% offline** with embedded Sri Lankan heritage data and `localStorage` persistence for bookmarks, community submissions, and curator approvals.
- Automatically shows **`Offline Ready`** in the top bar when opened directly from disk.

## Optional: Run the Live Encapsulated Backend API

```powershell
cd backend
npm install
npm run dev
```

When `http://localhost:4000/api/v1` is running, `frontend/index.html` automatically detects it, switches the top indicator to **`Live API`**, and syncs all heritage queries, quiz grading, bookmarks, and community submissions through the Node.js + Express + TypeScript backend.

## Architecture & Encapsulation

- **`frontend/`** — Zero-build standalone web app (`index.html`, `css/`, `js/`, `images/`):
  - `js/core/HeritageAgent.js` — Encapsulated **Kala AI Heritage Guide** (grounded archive search, intent routing, action planning, seamless live-API + offline fallback).
  - `js/components/AgentWidget.js` — Floating museum concierge chat drawer with quick prompts, tool badges, and one-click navigate/bookmark/narrate actions.
  - `js/core/NarratorEngine.js` — OOP Web Speech API oral narrator using `#private` fields.
  - `js/core/ToastService.js` — Encapsulated notification queue.
  - `js/services/ArchiveService.js` — Dual-mode adapter (Live REST API + seamless `localStorage` fallback).
  - `js/app.js` — Encapsulated `UrumayaApp` controller with hash routing (`#/`, `#/explore`, `#/story/...`, `#/atlas`, `#/timeline`, `#/quiz`, `#/contribute`, `#/collection`) and an interactive **Sri Lanka SVG Atlas**.
- **`backend/`** — Layered OOP TypeScript API:
  - `POST /api/v1/agent/chat` — Encapsulated `AgentService` + `AgentController` (grounded archive RAG + optional `GEMINI_API_KEY` Gemini reasoning).
  - `Route → Middleware → Controller → Service → Repository → JsonDataStore<T>`
  - Atomic JSON persistence with `structuredClone` defensive caching in `backend/src/data/`.
