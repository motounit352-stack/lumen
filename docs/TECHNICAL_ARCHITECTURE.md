# Lumen AI — Technical Architecture

**Document Status:** Phase 6 Verified Baseline (Updated 23 December 2026)  
**Aligned With:** `PRD.md` (v2.0) and `implementation_plan.md`

---

## 1. System Architecture Overview

Lumen AI uses a decoupled **monorepo** architecture separating the React frontend, Express/TypeScript backend API, MongoDB Atlas database, and server-side AI gateway:

```text
Student Browser (Desktop / Tablet / Mobile)
   │  HTTPS
   ▼
Frontend: apps/web (React 19 + Vite + TypeScript + Tailwind CSS on Vercel)
   │  HTTPS JSON (/api/v1/*)
   ▼
Backend: apps/api (Node.js + Express + TypeScript on Render)
   ├── Security Layer: Helmet headers, strict CORS allow-list, rate limiting, Zod validation
   ├── Auth & Ownership Layer (Phase 3 — Argon2id, HttpOnly JWT Cookies, CSRF)
   ├── AI Provider Abstraction (Phase 4–6 — server-side GEMINI_API_KEY via @google/genai)
   └── Persistence Layer: Mongoose ODM → MongoDB Atlas (Mumbai/closest region, restricted IP access)
```

---

## 2. Repository Layout

```text
lumen/
├── apps/
│   ├── web/                 # Phase 1: React + Vite + TS + Tailwind + React Router
│   └── api/                 # Phase 2: Node.js + Express + TS + Mongoose + Zod
│       └── src/
│           ├── config/      # Typed Zod environment & CORS configuration
│           ├── database/    # MongoDB Atlas connection & lifecycle management
│           ├── models/      # 14 Mongoose schemas + indexes
│           ├── controllers/ # HTTP request/response orchestration
│           ├── routes/      # Versioned /api/v1 route modules
│           ├── services/    # Domain & system services
│           ├── middleware/  # Logging, security, rate limiting, validation, error handling
│           ├── validators/  # Zod request schemas
│           ├── utils/       # ApiError, standard response envelope, logger
│           └── types/       # Shared Express & API TypeScript definitions
├── design-preferences/      # 17 UI/UX & Google Stitch design system specs
├── docs/                    # Architecture, API, Schema & Changelogs
├── PRD.md                   # Product Requirements Document v2.0
└── implementation_plan.md   # Master phased delivery plan
```

---

## 3. Core Architectural Decisions

| Area | Decision | Rationale | Phase |
| :--- | :--- | :--- | :---: |
| **API Versioning** | Prefix all routes under `/api/v1` | Enables non-breaking future evolution | Phase 2 |
| **Validation** | Runtime validation via **Zod** (`body`, `query`, `params`) | Single source of truth for request safety and TypeScript inference | Phase 2 |
| **Error Handling** | Centralized `ApiError` + global Express error middleware | Never leaks stack traces or DB internals in production | Phase 2 |
| **Database ODM** | **Mongoose** with strict schemas and explicit indexes | Enforces logical data model integrity over MongoDB Atlas | Phase 2 |
| **CORS & Headers** | `helmet` + explicit `CORS_ORIGINS` allow-list | Blocks unauthorized cross-origin browser requests | Phase 2 |
| **Rate Limiting** | `express-rate-limit` foundation (global + stricter AI/auth tiers) | Protects backend and future AI quotas from abuse | Phase 2 |
| **Authentication** | Deferred to Phase 3 (`OD-01`) | Keeps Phase 2 focused on clean DB/API foundation | Phase 3 |
| **AI Integration** | Server-side `AIProvider` interface + Gemini API (`GEMINI_API_KEY` in backend ENV) | Students never supply or see API keys | Phase 4+ |

---

## 4. Environment & Deployment Topology

- **Frontend Hosting:** Vercel (`apps/web`, `VITE_API_BASE_URL` pointing to Render API origin—no secrets in `VITE_*` variables).
- **Backend Hosting:** Render (`apps/api`, `NODE_ENV`, `PORT`, `MONGODB_URI`, `CORS_ORIGINS`, future `GEMINI_API_KEY`).
- **Database:** MongoDB Atlas with least-privilege database user and restricted network access (never `0.0.0.0/0` in production).
