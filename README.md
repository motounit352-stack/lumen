# Lumen AI — Your AI-Powered Learning Companion

Lumen AI is an AI-powered learning workspace for Indian school, senior secondary, college/university, and independent students built around the connected learning loop:

**ASK → UNDERSTAND → CREATE → PRACTICE → REVISE → IMPROVE**

---

## Project Structure

```text
lumen/
├── apps/
│   ├── web/                  # Phase 1: React + Vite + TypeScript + Tailwind CSS frontend
│   └── api/                  # Phase 2: Node.js + Express + TypeScript + MongoDB backend
├── design-preferences/       # Design system tokens, guidelines, and Google Stitch prompts
├── docs/                     # Technical Architecture, API Design, Database Schema & Changelogs
├── PRD.md                    # Product Requirements Document v2.0
└── implementation_plan.md    # Master phased implementation plan
```

---

## Prerequisites
- **Node.js** v20+ (tested on v24.22.1)
- **npm** v10+
- **MongoDB Atlas** cluster URI (optional for Phase 2 degraded health check; required for live DB persistence)

---

## Running the Frontend (`apps/web`)

```bash
npm --prefix apps/web install
npm --prefix apps/web run dev
```

Frontend runs at `http://localhost:5173/`.

To typecheck and build for production:
```bash
npm --prefix apps/web run typecheck
npm --prefix apps/web run build
```

---

## Running the Backend (`apps/api`)

1. Create your local environment file from the safe template:
   ```bash
   cp apps/api/.env.example apps/api/.env
   ```
2. Update `MONGODB_URI` in `apps/api/.env` with your MongoDB Atlas connection string (ensure your Atlas IP allow-list restricts public access and never commit `.env`).
3. Install dependencies and start the API server:
   ```bash
   npm --prefix apps/api install
   npm --prefix apps/api run dev
   ```

Backend runs at `http://localhost:4000/` (base path `/api/v1`).

To typecheck, build, and run backend tests:
```bash
npm --prefix apps/api run typecheck
npm --prefix apps/api run build
npm --prefix apps/api run test
```

---

## 5. Phase 4 AI Gateway & Environment Setup

To enable live Doubt Box AI explanations in `apps/api/.env`:
```bash
GEMINI_API_KEY=your-server-side-gemini-api-key
GEMINI_MODEL=gemini-2.5-flash
```
- `GEMINI_API_KEY` is read strictly on the backend; students never enter API keys.
- Without `GEMINI_API_KEY`, `/api/v1/doubts/conversations/:id/messages` returns `503 AI_NOT_CONFIGURED`.
