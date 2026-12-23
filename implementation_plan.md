# Lumen AI — Master Implementation Plan

**Product:** Lumen AI — *Your AI-Powered Learning Companion*  
**Document Type:** Production-Oriented Technical & Delivery Implementation Plan  
**Prepared Date:** 23 December 2026  
**Planning Scope:** Audit, Architecture, Phased Execution (Phase 0 → Phase 5), AI/API Governance, Testing, and Risk Mitigation  
**Implementation Status:** **Planning only.** Zero application code has been written yet.

---

## 1. Document Audit & Current Project State

A full inspection of `d:\Downloads\lumen` and the external Google Stitch export directory (`d:\Downloads\stitch_lumen_ai_edtech_platform`) confirms the following facts, gaps, and contradictions:

### 1.1 Document & Workspace Inventory
| Expected Artefact | Actual Status in Workspace | Notes |
| :--- | :--- | :--- |
| `PRD.md` | **Present** (`d:\Downloads\lumen\PRD.md`, v2.0) | Comprehensive 34-section PRD covering all 23 modules, connected workflows A–E, MoSCoW (`11 P0 + 8 P1 + 4 P2`), privacy/DPDP, and acceptance criteria. |
| `docs/TECHNICAL_ARCHITECTURE.md` | **Missing** | Does not exist yet (`docs/` currently contains only `PRD_CHANGELOG.md`). Must be authored in **Phase 0** before coding. |
| `design-preferences/` | **Present** (all 17 markdown specs) | Complete design tokens, Light/Dark HEX palettes, typography (`Poppins`, `Commissioner`, `Source Code Pro`, `Noto Sans Devanagari`), Lucide icons, responsive layouts, 23 module specs, and Stitch prompts. |
| `stitch-designs/` (in workspace) | **Missing locally**; external exports at `d:\Downloads\stitch_lumen_ai_edtech_platform` | External folder contains `lumen_ai_design_system.md` + **7 screen exports** (`1._dashboard` through `7._mistake_bank`). **16 of 23 modules have no Stitch export yet**, including 4 P0 MVP modules (`My Study Library`, `My Subjects & Syllabus`, `Settings`, `Student Profile`) plus Auth/Onboarding. |
| Application source code | **None** | No `frontend/`, `backend/`, `package.json`, or infrastructure config exists yet. |
| `implementation_plan.md` | **Created by this task** | Previously absent. |

### 1.2 Contradictions & Gaps Identified (Must Resolve Before Coding)
1. **Stitch Exports vs. PRD Honesty Rules:**
   - `1._dashboard/screen.png` and `2._study_planner/screen.png` show `14d Streak • 2,450 XP` badges, `76% syllabus mastery`, and fabricated hours/chapter percentages. `PRD.md` (§5, §7.1) explicitly prohibits manipulative streak/XP mechanics and invented mastery/study-hour metrics.
   - `2._study_planner/screen.png` surfaces P1 features (*adaptive rebalancing*, *Focus Room launch*) as live, and sidebar items lack `Soon` indicators for unimplemented P1/P2 modules (`PRD.md` §20, §28).
   - `3._doubt_box/screen.png` shows active image, PDF, and microphone (voice) controls in the composer—whereas in `PRD.md`, image/PDF/OCR is **P1** and voice/TTS is **P2**. It also omits the `General AI Explanation` vs. `Source-Grounded` provenance badge and `Helpful / Not Helpful / Report` buttons.
2. **Missing Technical Architecture & API Contract:** No `docs/TECHNICAL_ARCHITECTURE.md`, OpenAPI spec, MongoDB Mongoose/JSON schemas, or environment variable contract exists yet.
3. **Unresolved Production Decisions (`PRD.md` §33.2 `OD-01..OD-12`):** Auth provider choice, under-18 / India DPDP parental-consent legal design, exact upload limits/storage vendor, AI model tiering, and Free/Premium quota numbers remain open.

---

## 2. Target System Architecture & Critical API Flow

### 2.1 End-to-End Request Architecture
Students **never** supply their own Gemini API keys and **never** call AI providers from the browser:

```text
Student (Browser: Desktop / Tablet / Mobile)
   │  HTTPS + Session Auth (Cookie / Bearer Token)
   ▼
Lumen AI Frontend (React + Vite + TypeScript on Vercel)
   │  HTTPS API Calls (No AI Keys, No Answer Keys Pre-Submit)
   ▼
Secure Lumen AI Backend (Node.js + Express + TypeScript on Render)
   ├── Auth & Ownership Middleware (JWT / Session + Strict user_id Scoping)
   ├── Rate Limiter & Tier Quota Guard (Free vs. Premium Daily/Monthly Caps)
   ├── Input Validation & Prompt-Injection Delimiting
   ├── AI Provider Abstraction Layer (GeminiAdapter → Future Providers)
   │      ├── Calls Gemini API using server-side ENV secret (GEMINI_API_KEY)
   │      ├── Enforces timeouts, retries, schema validation & safety checks
   │      └── Writes UsageRecord (tokens, latency, estimated cost, feature)
   └── MongoDB Atlas (Least-Privilege DB User + Restricted Network Access)
```

### 2.2 Mandatory API & AI Governance Requirements
| Capability | Architectural Design | Phase |
| :--- | :--- | :---: |
| **Server-Side AI Keys** | `GEMINI_API_KEY` stored solely in backend environment/secret manager; verified absent from Vite client bundles via CI check. | Phase 1 |
| **Modular AI Provider Abstraction** | Define a TypeScript `AIProvider` interface (`generateStructuredExplanation`, `generateQuizMCQs`, `generateFlashcards`, `generateStudyPlan`, `summarizeText`, etc.) with `GeminiProvider` as the first implementation so OpenAI/Anthropic/local adapters can swap in cleanly. | Phase 1 |
| **Authentication & Authorization** | Authenticated routes verify session/token; every DB query/mutation scopes strictly by `req.user.id` (server-side IDOR protection). | Phase 1 |
| **Rate Limiting & Abuse Prevention** | Layered limits: IP-based auth brute-force limiter + per-user sliding-window request limiter + per-feature AI concurrency guard. | Phase 1 |
| **Usage Tracking & Quotas** | Every AI call logs a `UsageRecord` (`user_id`, `feature`, `provider`, `model`, `input_tokens`, `output_tokens`, `estimated_cost`, `latency_ms`, `status`). Daily and monthly quota middleware checks remaining allowance before calling Gemini. | Phase 1 |
| **Free & Premium Tier Entitlements** | Design a `SubscriptionTier` / `EntitlementConfig` (`free` vs. `premium`) on `User` or `AccountEntitlement` from Day 1—controlling daily/monthly AI credits, quiz/plan generation caps, and future P1/P2 feature gates—without wiring live payment processing until pricing/legal decisions (`OD-10`) are finalized. | Phase 1 (model) / Phase 5 (billing) |
| **AI Cost Monitoring & Alerts** | Aggregate `UsageRecord` daily/monthly spend per feature & tier; expose internal ops summary and configurable global circuit-breaker threshold to prevent runaway API bills. | Phase 1–3 |
| **Error Handling & Idempotency** | Typed error taxonomy (`AI_TIMEOUT`, `AI_RATE_LIMITED`, `QUOTA_EXCEEDED`, `VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`) + idempotency keys on Doubt Box message sends and Quiz submissions so retries never duplicate records or double-charge quotas. | Phase 1–2 |

---

## 3. Technical Stack & Pre-Implementation Verification

### 3.1 Approved Stack Baseline
| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Frontend** | React + Vite + TypeScript + Tailwind CSS + React Router + Lucide Icons + reusable UI primitives (shadcn/ui pattern) | Responsive SPA, design tokens, accessible components |
| **Backend** | Node.js + Express + TypeScript | REST API, authz, rate limiting, AI orchestration, server-side quiz grading |
| **Database** | MongoDB Atlas (Mongoose or native driver with schema validation & compound indexes) | User-owned learning data, attempts, usage & audit logs |
| **AI** | Gemini API (`@google/genai` or official current SDK) behind backend `AIProvider` | Structured tutoring, summaries, flashcards, MCQs, study plans |
| **Hosting & VCS** | GitHub (VCS + CI), Vercel (Frontend), Render (Backend) | Automated deployments, preview branches, env secrets |
| **Testing** | Vitest/Jest (Unit & Integration), Supertest (API/IDOR), Playwright (E2E), **TestSprite** (supplemental automated E2E/API validation) | End-to-end quality, security, and AI evaluation |

### 3.2 Decisions & Limits to Verify Before Coding (Phase 0)
1. **LTS & SDK Versions:** Confirm current Node.js LTS version supported on Render, latest React/Vite/Tailwind versions, and current official Google Gemini SDK & model IDs/rate limits/pricing.
2. **Authentication Strategy (`OD-01`):** Decide between custom email/password (`bcrypt`/`argon2` + HTTP-only JWT cookies + email reset) vs. managed auth (e.g., Clerk/Auth0/Supabase Auth) considering minor-onboarding and cost.
3. **Render Free/Starter Cold Starts:** Verify Render tier wake-up latency and configure health pings / graceful UI timeout handling for demos.
4. **MongoDB Atlas Network & Region:** Confirm India/closest-region cluster (e.g., Mumbai `ap-south-1` for DPDP/latency), IP allow-listing/VPC peering with Render, and automated backup policy.
5. **Private File Storage (`OD-05`):** Select private object storage (e.g., S3-compatible / R2 / GCS with signed URLs) prior to Phase 4 (P1 uploads).

---

## 4. Proposed Repository Structure

```text
lumen/
├── PRD.md
├── implementation_plan.md
├── design-preferences/          # Canonical UI tokens, module specs & Stitch prompts
├── stitch-designs/              # Optional mirrored/cleaned Stitch exports for reference
├── docs/
│   ├── PRD_CHANGELOG.md
│   └── TECHNICAL_ARCHITECTURE.md  # To be created in Phase 0
├── packages/
│   └── shared/                  # Shared TS types, Zod validation schemas, enums (EN/HI/Hinglish, boards)
├── apps/
│   ├── web/                     # React + Vite + TS + Tailwind + React Router
│   │   ├── src/
│   │   │   ├── components/      # Reusable UI primitives + AppShell (Sidebar, TopBar)
│   │   │   ├── features/        # Domain modules matching the 23 destinations
│   │   │   ├── hooks/
│   │   │   ├── lib/             # API client, auth context, formatters
│   │   │   └── styles/          # Tailwind & design-preferences CSS variables
│   └── api/                     # Node.js + Express + TS
│       ├── src/
│       │   ├── config/          # Env validation (fails fast if GEMINI_API_KEY/DB_URI missing)
│       │   ├── middleware/      # Auth, ownership check, rate limit, quota guard, error handler
│       │   ├── ai/              # AIProvider interface, GeminiAdapter, prompt templates, schema validators
│       │   ├── models/          # MongoDB schemas & indexes
│       │   ├── modules/         # Domain routes/services (auth, doubts, notes, flashcards, quizzes, etc.)
│       │   └── jobs/            # Background tasks (P1 document parsing, retention cleanup)
└── tests/                       # E2E (Playwright), AI eval datasets, TestSprite configs
```

---

## 5. Complete Module-to-Phase Mapping (All 23 Modules)

| # | Group | Module Name | PRD Priority | Implementation Phase |
| :---: | :--- | :--- | :---: | :--- |
| 1 | My Learning | **Dashboard** | P0 | **Phase 2** *(shell in Phase 1, live wiring in Phase 2)* |
| 2 | My Learning | **Study Planner** *(basic; P1 adaptive)* | P0 | **Phase 2** *(P1 adaptive in Phase 4)* |
| 3 | My Learning | **Doubt Box** *(text; P1 media/OCR)* | P0 | **Phase 2** *(P1 media/OCR in Phase 4)* |
| 4 | My Learning | **Smart Notes** *(CRUD + AI summary)* | P0 | **Phase 2** *(P1 export/print in Phase 4)* |
| 5 | My Learning | **Flashcards** *(basic; P1 SRS)* | P0 | **Phase 2** *(P1 SRS & daily queue in Phase 4)* |
| 6 | My Learning | **Quiz & Tests** | P0 | **Phase 2** |
| 7 | My Learning | **Mistake Bank** | P0 | **Phase 2** |
| 8 | Learn Visually | **Game Studio** | P2 | **Phase 5** *(placeholder `Soon` card in MVP)* |
| 9 | Learn Visually | **Storyteller** | P2 | **Phase 5** *(placeholder `Soon` card in MVP)* |
| 10 | Learn Visually | **Photo Essay** | P2 | **Phase 5** *(placeholder `Soon` card in MVP)* |
| 11 | Learn Visually | **Mind Map** | P1 | **Phase 4** *(placeholder `Soon` card in MVP)* |
| 12 | Learn Visually | **Root Tree** | P1 | **Phase 4** *(placeholder `Soon` card in MVP)* |
| 13 | Exam Preparation | **Answer Checker** | P1 | **Phase 4** *(placeholder `Soon` card in MVP)* |
| 14 | Exam Preparation | **Compare & Glossary** | P1 | **Phase 4** *(placeholder `Soon` card in MVP)* |
| 15 | Exam Preparation | **Mock Exams** | P1 | **Phase 4** *(placeholder `Soon` card in MVP)* |
| 16 | Exam Preparation | **Previous Year Papers** | P2 | **Phase 5** *(placeholder `Soon` card in MVP)* |
| 17 | Exam Preparation | **Revision Center** | P1 | **Phase 4** *(placeholder `Soon` card in MVP)* |
| 18 | Productivity | **Focus Room** | P1 | **Phase 4** *(placeholder `Soon` card in MVP)* |
| 19 | Productivity | **Progress & Analytics** | P1 | **Phase 4** *(placeholder `Soon` card in MVP)* |
| 20 | Productivity | **My Study Library** *(basic; P1 uploads)* | P0 | **Phase 2** *(P1 doc uploads in Phase 4)* |
| 21 | Productivity | **My Subjects & Syllabus** *(flexible; P1 verified)* | P0 | **Phase 1** *(P1 verified datasets in Phase 4)* |
| 22 | Account | **Settings** | P0 | **Phase 1** *(usage meter wired in Phase 2/3)* |
| 23 | Account | **Student Profile** | P0 | **Phase 1** |

---

## 6. Detailed Development Phases

### Phase 0 — Project Audit and Preparation
**Goal:** Eliminate ambiguity, lock technical architecture, and align Stitch designs with PRD rules before writing product code.
- **Tasks:**
  1. Author `docs/TECHNICAL_ARCHITECTURE.md` defining system boundaries, auth design (`OD-01`), MongoDB schema/index specs, API contract conventions, AI provider abstraction, and deployment topology.
  2. Resolve core pre-MVP open decisions (`OD-01` auth provider, `OD-04` Gemini model selection & rate limits, `OD-09` retention baseline, `OD-10` Free vs. Premium quota defaults).
  3. Audit the 7 existing Stitch exports in `d:\Downloads\stitch_lumen_ai_edtech_platform` and generate/update Stitch designs for the **4 missing P0 screens** (`My Study Library`, `My Subjects & Syllabus`, `Settings`, `Student Profile`) plus **Auth & Onboarding**, removing fake streaks/XP and adding `Soon` pills for P1/P2 tabs.
  4. Verify Node.js LTS, React/Vite/Tailwind, MongoDB Atlas region, Render/Vercel limits, and Gemini API quotas/pricing.
  5. Initialize GitHub repository, branch protection, `.env.example` templates (zero real secrets), and CI lint/typecheck workflow.
- **Exit Gate:** `docs/TECHNICAL_ARCHITECTURE.md` approved; all P0 Stitch references aligned with `DESIGN_QA_CHECKLIST.md`; tech stack versions verified.

### Phase 1 — Foundation, Auth, Security & Design Shell
**Goal:** Establish a secure multi-user foundation, persistent data ownership, AI gateway, and the calm Lumen AI app shell.
- **Tasks:**
  1. **Workspace & CI:** Scaffold `apps/web`, `apps/api`, and `packages/shared` with TypeScript strict mode.
  2. **Design System & App Shell:** Implement `design-preferences/` tokens in Tailwind (`#F8F8FC`, `#FFFFFF`, `#3525CD`, `#712AE2`, `Poppins`, `Commissioner`, `Source Code Pro`, `Noto Sans Devanagari`), reusable UI primitives, and the responsive **5-group 23-item Sidebar + Top Bar + Mobile Drawer** (P1/P2 routes render honest *Coming Soon* preview cards).
  3. **Auth & Account:** Implement sign-up, sign-in, sign-out, session refresh, password reset/recovery, protected route guards, and rate-limited auth endpoints.
  4. **Onboarding, Profile & Subjects (Modules 21, 22, 23):** Build skippable onboarding, **Student Profile** (data-minimized), **My Subjects & Syllabus** (CBSE, ICSE/CISCE, NIOS, State Board, University, Custom + custom subjects/topics + honest coverage badges), and **Settings** (language EN/HI/Hinglish, notifications, privacy, account deletion workflow).
  5. **Backend AI Gateway & Tier Entitlements:** Build `AIProvider` interface + `GeminiProvider`, server-side env config, request timeouts/retries, safety moderation hooks, `UsageRecord` logging, per-user rate limiting, daily/monthly quota enforcement, and Free vs. Premium entitlement schema.
- **Exit Gate:** User A and User B can register, configure profiles/subjects, navigate all 23 routes safely, and User A cannot access User B's records; AI gateway passes mock/unit tests with zero client-side keys.

### Phase 2 — Core Connected Learning Loop (MVP P0 Modules)
**Goal:** Deliver the complete end-to-end connected student workflow (`Ask → Understand → Create → Practice → Revise → Improve`) across all remaining P0 modules.
- **Tasks:**
  1. **Doubt Box (Module 3 — P0 Text):** Context selector (subject/topic, EN/HI/Hinglish, Guided Hint vs. Full Explanation), structured AI reply blocks, follow-up threads, conversation history (search/rename/delete), `General AI Explanation` provenance badge, Helpful/Report actions, idempotent retry, and one-click *Save to Smart Notes*, *Generate Flashcards*, *Generate Quiz*.
  2. **Smart Notes (Module 4 — P0):** Rich text CRUD (headings, lists, code/math), folder/tag/subject organization, search, non-destructive AI summary preview, saved Doubt Box provenance preservation, and *Create Flashcards / Quiz* triggers.
  3. **Flashcards (Module 5 — P0 Basic):** Manual set/card CRUD, AI draft card generation from topic/note/doubt (editable before saving), accessible flip stage, and confidence ratings (*Again / Hard / Good / Easy*) updating real counts.
  4. **Quiz & Tests (Module 6 — P0):** Topic/note/doubt MCQ generator with structural validation, distraction-free runner, **server-side scoring** (answer keys never sent pre-submit), idempotent submission, per-question explanations, attempt history, retry with new set, and question reporting.
  5. **Mistake Bank (Module 7 — P0):** Auto-ingest wrong answers from submitted quizzes (never correct ones), manual add/remove (preserving original `QuizAttempt`), filters, *Repeated* indicator only when `>= 2` recorded attempts support it, individual retry, and *Generate Revision Quiz*.
  6. **Study Planner (Module 2 — P0 Basic):** Exam dates & availability, manual task CRUD + reorder, Daily/Weekly views, overlap conflict warning, explicit overdue handling (no silent moves), and editable AI weekly plan draft requiring student confirmation.
  7. **My Study Library (Module 20 — P0 Basic):** Unified searchable/filterable index across saved Notes, Flashcards, and Saved Doubt explanations with owner-scoped deletion.
  8. **Dashboard (Module 1 — P0):** Wire Welcome header, Quick Actions, Today's Tasks, Upcoming Exams, Continue Learning, real recorded Quiz Accuracy & Open Mistakes, reasoned recommendations, and honest First-Use Empty State.
- **Exit Gate:** Complete Workflow A (`Doubt Box → Smart Notes → Flashcards → Quiz & Tests → Mistake Bank → Dashboard`) and basic Workflow B (`Profile → Subjects → Study Planner → Dashboard`) work end to end with real database persistence.

### Phase 3 — MVP Hardening, Testing & Pilot/Demo Release
**Goal:** Verify security, AI quality, UX polish, accessibility, and production deployment readiness before exposing the MVP to users or judges.
- **Tasks:**
  1. **Security & Privacy Audit:** Run automated IDOR tests across every endpoint, verify MongoDB Atlas network restrictions & least-privilege credentials, check client bundles for zero secret leakage, validate upload/XSS sanitization, and complete India DPDP / minor-safety legal review checklist (`OD-02`, `OD-03`, `OD-09`) before open public launch.
  2. **Testing Suite Execution:** Unit + Integration (Vitest/Supertest), Playwright E2E across desktop & mobile, and **TestSprite** supplemental flows.
  3. **AI Quality Evaluation:** Run representative test set across Maths, Science, Humanities, and Languages in **English, Hindi, and Hinglish** (checking step correctness, level fit, uncertainty honesty, zero hallucinated citations, and MCQ key consistency).
  4. **UX & Accessibility Polish:** Verify all 6 UI states on every P0 screen, keyboard-only navigation, `Noto Sans Devanagari` rendering, reduced motion, and mobile drawer ergonomics.
  5. **Production Deployment & Monitoring:** Deploy Frontend to Vercel, Backend to Render, configure health checks, error/latency/cost alerts, and cold-start readiness checks.
- **Exit Gate:** All MVP Definition of Done criteria (`PRD.md` §34) and Release Gate checks (`PRD.md` §30.5) pass.

### Phase 4 — Phase 2 Expansion (P1 Should-Have Modules & Enhancements)
**Goal:** Deepen comprehension, exam readiness, focused execution, and multimodal inputs once MVP is stable.
- **Wave 4A — Infrastructure & Core Upgrades:**
  - Private object storage + MIME/magic-byte validation + size/page limits + signed URLs (`OD-05`).
  - **Doubt Box (P1):** Image upload (textbook/handwritten) with crop/rotate and **mandatory editable OCR preview**; PDF/doc Q&A.
  - **My Study Library (P1):** Background document upload & status tracking (`pending → processing → ready → failed`).
  - **Flashcards (P1):** Spaced repetition scheduling, daily review queue, import/export.
  - **Study Planner (P1):** Adaptive rebalancing preview (approval-gated) + opt-in reminders (`OD-08`).
  - **Smart Notes (P1):** Export/print + uploaded doc summarization.
- **Wave 4B — Exam Prep, Visual & Productivity Modules (8 P1 Modules):**
  - **Mind Map (11)** with synchronized Text Outline fallback; **Root Tree (12)** with prerequisites & custom topics; **Answer Checker (13)** with rubric-gated estimate & non-official disclaimer; **Compare & Glossary (14)**; **Mock Exams (15)** with server-anchored timer & mark-for-review; **Revision Center (17)** unified rationale queue; **Focus Room (18)** Pomodoro/custom timer; **Progress & Analytics (19)** with sample counts & metric formulas; curated *Verified* syllabus mappings (`OD-07`) only where checked.

### Phase 5 — Phase 3 Expansion (P2 Could-Have & Monetization/Scale)
**Goal:** Add creative visual modes, past-paper archives, voice, and optional subscription billing.
- **Tasks:**
  1. **Game Studio (8):** Reusable validated templates (Match Pairs, Word Puzzle, Concept Sorting, Quick Recall)—no public leaderboards.
  2. **Storyteller (9):** Narrative explanations with prominent *Fictional Analogy* banner, concept highlights, factual recap, and optional quiz.
  3. **Photo Essay (10):** Editable sequential panels with explicit *AI Illustration* vs. *Sourced Photo* provenance and alt text.
  4. **Previous Year Papers (16):** User-uploaded rights-attested archive organized by board/subject/year with honest provenance (never auto-badged *Official*).
  5. **Voice Input / TTS (`OD-06`):** Enable only after English/Hindi/Hinglish speech quality validation.
  6. **Premium Tier Billing & Advanced Scale:** Activate payment gateway integration for Premium tiers (`OD-10`), Mind Map export, and (only after separate privacy/RBAC design) optional parent/institutional portals.

---

## 7. AI Cost Monitoring, Tier Quotas & Error Handling

| Mechanism | Concrete Implementation Plan |
| :--- | :--- |
| **Tiered Quota Model** | `Entitlement` config defines `daily_ai_requests`, `monthly_token_budget`, and feature access for `free` vs. `premium` accounts. Settings displays live personal usage transparently. |
| **Model Routing** | Route lightweight tasks (summaries, flashcard drafts, simple doubts) to fast/cost-efficient Gemini models and reserve heavier reasoning models for complex multi-step STEM or Answer Checker tasks (`OD-04`). |
| **Token & Cost Telemetry** | Log input/output tokens and estimated INR/USD cost per `UsageRecord` (never logging raw sensitive prompts in ops logs). Trigger admin alerts at 75% / 90% monthly budget thresholds. |
| **Graceful Error Handling** | Backend maps Gemini timeouts/429s/safety blocks to clean user-safe responses; frontend preserves typed drafts, prevents duplicate submissions via idempotency keys, and offers a single-click *Retry* or clear quota-reset message. |

---

## 8. Testing & Quality Assurance Strategy

1. **Unit Tests (Vitest/Jest):** Quota calculation, server-side quiz scoring, Mistake Bank deduplication/repeat counts, Study Planner overlap detection, Zod schema validation, and AI response parsers.
2. **Integration & Security Tests (Supertest + MongoDB test instance):** Auth flows, cross-user IDOR negative tests (User A vs. User B on all endpoints), rate-limit enforcement, and idempotent quiz/doubt submissions.
3. **End-to-End Tests (Playwright):** Core journeys (Onboarding → Doubt → Note → Flashcards → Quiz → Mistake Bank → Planner → Dashboard) across Desktop (`1440px`) and Mobile (`390px`).
4. **TestSprite:** Run TestSprite against staging APIs and core UI flows as a supplemental regression layer—always paired with human review of assertions and edge cases.
5. **AI Evaluation Harness:** Curated benchmark prompt set across Maths, Science, Humanities, and Languages in **English, Hindi, and Hinglish** run before every prompt/model change.

---

## 9. Risks, Gaps & Open Decisions Register

| Risk / Decision | Impact | Mitigation / Action Owner |
| :--- | :--- | :--- |
| **Missing `docs/TECHNICAL_ARCHITECTURE.md` & 16 Stitch screens** | High — coding without them causes inconsistent APIs and UI | Mandatory **Phase 0** gate before Phase 1 coding starts |
| **Stitch vs. PRD drift** (fake streaks/XP, P1/P2 features shown active) | High — violates core PRD honesty principles | Enforce `DESIGN_QA_CHECKLIST.md` on all new/updated Stitch screens |
| **Unbounded Gemini API costs on Free tier** | High — unexpected spend during viral growth or demo | Per-user daily/monthly quotas, rate limits, `UsageRecord` alerts, model tiering |
| **Minors' privacy & India DPDP Act compliance (`OD-02`, `OD-03`)** | Critical — legal/regulatory blocker for public launch | Data minimization from Phase 1; formal legal review & consent flow before public launch |
| **Render cold starts during live demos** | Medium — slow first AI/API response | Health checks, demo warm-up, graceful loading/retry states |
| **Hindi / Hinglish & OCR accuracy (`OD-04`, `OD-06`)** | Medium — poor academic trust if garbled | Separate language eval suites; mandatory editable OCR preview in Phase 4 |
| **Open Decisions (`OD-01..OD-12`)** | Blocks specific phase starts | Resolve `OD-01, 04, 10, 12` in Phase 0; `OD-05, 07, 08, 11` before Phase 4; `OD-02, 03, 06, 09` before public launch |

---

*Plan Status: Ready for Phase 0 review. No application code or UI screens have been modified.*
