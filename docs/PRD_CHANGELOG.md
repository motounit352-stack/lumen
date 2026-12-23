# Lumen AI — PRD Changelog

This changelog tracks updates between the supplied **Lumen AI PRD v1.0** baseline (23 December 2026) and the consolidated, implementation-ready **PRD.md (v2.0)**.

---

## v2.0 — 23 December 2026 (Consolidated Implementation-Ready Baseline)

### Source Basis
- Existing `PRD.md` check: No prior `PRD.md` existed inside `d:\Downloads\lumen`.
- Primary source read completely: **Lumen AI — Product Requirements Document (PRD) v1.0** (19 pages, dated 23 December 2026) plus the expanded PRD task requirements.
- Implementation status verified: Workspace contains **no** application code, backend services, UI screens, or verified syllabus datasets. All capabilities remain planned requirements.

### Major Improvements Over v1.0
1. **Expanded to 34-section formal PRD architecture:** Added dedicated sections for Problem Statement (§3), Unique Value Proposition (§7), Core Product Philosophy (§8), Complete Feature Inventory (§9), User Stories table (§11), Sidebar & Navigation (§14), Design System Tokens for Google Stitch & Google Antigravity (§16), Curriculum & Academic Profile Matrix (§18), Authentication & User Management (§20), File Upload & Document Processing (§21), API & Backend Logical Contracts (§22), Accessibility & Responsive Design (§24), MVP Scope (§28), Phase 2/3 Roadmap (§29), Consolidated Acceptance Criteria (§31), and Assumptions vs. Open Decisions (§33).
2. **Standardized all 23 module specifications (Section 10):** Every module across all 5 navigation groups now specifies all 16 required attributes: feature name, priority, target user, purpose, problem solved, functional requirements, user inputs, expected outputs, UI components, main interactions, AI capabilities, stored data, module dependencies, UI states (empty/loading/success/error/disabled), privacy/permissions, and testable acceptance criteria.
3. **Documented all 4 connected workflows + onboarding (Section 12):** Added visual Mermaid ecosystem diagram and step-by-step data hand-off tables for:
   - Workflow A: `Doubt Box → Smart Notes → Flashcards → Quiz & Tests → Mistake Bank → Revision Center → Progress & Analytics`
   - Workflow B: `Student Profile → My Subjects & Syllabus → Study Planner → Daily Tasks → Focus Room → Quiz & Tests / Mock Exams → Updated Study Plan`
   - Workflow C: `Topic Input → Storyteller / Mind Map / Root Tree → Smart Notes → Practice`
   - Workflow D: `Question → Answer Checker → Feedback → Improved Answer → Revision`
   - Workflow E: New Student Onboarding
4. **Expanded Logical Data Model (Section 19):** Added an ER diagram and expanded the 21 baseline entities from v1.0 with explicit Phase 1/2/3 support entities (`ConsentRecord`, `NotificationPreference`, `AuditLog`, `AnswerEvaluation`, `GlossaryEntry / ConceptComparison`, `RevisionAction`, and Phase 3 creative/archive records), index guidance, and cascade/deletion rules.
5. **Cleaned numbering & formatting:** Fixed continuous ordered-list numbering artifacts from v1.0 (e.g., sections that jumped to items 6–12, 13–20, 21–43, 44–73, 74–80, 81–90, 91–100) into consistent, referenceable section and requirement IDs (`G-01..G-09`, `US-01..US-25`, `AC-01..AC-16`, `OD-01..OD-12`).
6. **Added Epistemic Hygiene & Handoff Tags:** Explicitly separated `[Confirmed]`, `[Assumption]`, `[Open Decision]`, and `[Proposed Baseline]` statements. Added explicit Google Stitch & Google Antigravity design/handoff rules (no hardcoded fake stats, semantic component naming, 6 required UI states, honest `Coming Soon` badges).
7. **Preserved Strict Non-Fabrication Rule:** Did not invent market statistics, pricing, verified curriculum coverage claims, concrete HTTP API route URLs, credentials, or unverified provider capabilities.

### Contradictions & Discrepancies Resolved from v1.0
| Item | v1.0 Discrepancy | Resolution in v2.0 | Rationale |
| :--- | :--- | :--- | :--- |
| **Flashcards Priority** | §7.5 tagged Flashcards as `P0 basic; P1 spaced repetition`, whereas §16 MoSCoW placed *"Flashcards generated from notes/answers"* under **Should Have (P1)**. | **P0 (MVP)** for manual CRUD, editable AI generation from topic/note/doubt, flip review, and confidence ratings. **P1 (Phase 2)** for spaced repetition scheduling, daily review queue, and import/export. | Keeps Workflow A connected in MVP without forcing complex SRS scheduling into Phase 1. |
| **Mock Exams Priority** | §7.15 tagged Mock Exams as `P1`, whereas §16 MoSCoW placed Mock Exams under **Could Have (P2)**. | Assigned unambiguously to **P1 (Phase 2 — Should Have)** for configurable timed MCQ exams, mark-for-review, and auto-submit. | Builds directly on the P0 Quiz & Tests server-scoring engine and strengthens exam-prep value in Phase 2. |
| **Storyteller Priority** | §7.9 tagged Storyteller as `P1/P2`, while §16 listed Storyteller under **Could Have (P2)**. | Assigned unambiguously to **P2 (Phase 3 — Could Have)**, explicitly annotated as *eligible for early P1 pilot if capacity permits*. | Gives every module a single canonical priority across inventory, specs, and MoSCoW table (`11 P0 + 8 P1 + 4 P2 = 23`). |
| **Workflow A vs. MVP Boundary** | v1.0 Workflow A included Revision Center (`P1`) and Progress & Analytics (`P1`) without noting the P0 substitute. | Workflow A explicitly labels P0 vs. P1 hops and clarifies that **Dashboard (P0)** surfaces recorded quiz accuracy, open mistakes, and tasks until Revision Center and Progress & Analytics launch in Phase 2. | Prevents implying P1 modules must ship inside P0 MVP. |

### Unresolved Assumptions (To Validate)
- **A-01:** Students prefer a single connected doubt → notes → practice → mistake workflow over separate standalone tools.
- **A-02:** Responsive web-first experience sufficiently covers initial pilot and demo needs prior to native mobile apps.
- **A-03:** Proposed baseline stack (React + Vite + TS + Tailwind, Node.js + Express + TS, MongoDB Atlas, Gemini API, Vercel + Render) meets cost, LTS version, performance, and DPDP vendor-term requirements.
- **A-04:** Selected AI provider delivers acceptable academic clarity in English, Hindi, and Hinglish (must be validated separately before parity claims or voice/OCR rollout).
- **A-05:** Basic Flashcards generation provides strong MVP value prior to spaced repetition scheduling.

### Open Decisions Remaining Before Implementation / Public Launch
Tracked in `PRD.md` Section 33.2:
- **OD-01:** Final authentication provider/approach and account recovery flow.
- **OD-02:** Exact target age range and whether under-18 students are included at initial public launch.
- **OD-03:** Legal/privacy review of India's DPDP Act, applicable rules, commencement dates, and parental-consent implementation.
- **OD-04:** Final AI provider/model selection and tiering after quality, latency, Hindi/Hinglish, and cost evaluation.
- **OD-05:** Upload file type allow-list, size/page caps, and private object storage provider.
- **OD-06:** Whether voice input / TTS is required for public beta or remains Phase 3.
- **OD-07:** Specific board/class/university datasets (if any) to verify for initial launch.
- **OD-08:** Notification channels (in-app, email, push) and opt-in consent mechanics.
- **OD-09:** Data retention, backup expiration, and deleted-account purge schedule.
- **OD-10:** Pricing model, free-tier usage quotas, and paid plan limits.
- **OD-11:** Minimum recorded attempt threshold before flagging *possible weak topics* in Analytics / Revision Center.
- **OD-12:** Concrete HTTP API route paths, OpenAPI contract, and MongoDB index definitions (to be authored in Technical Design Spec).

---

*Note: No code, mock screens, or UI prototypes were generated as part of this documentation update.*
