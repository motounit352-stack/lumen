# Lumen AI — Implementation Changelog

---

## Phase 2 — Backend & Database Foundation (23 December 2026)

### Summary of Changes
1. **Scaffolded `apps/api`** with Node.js, Express 5, TypeScript (strict), Mongoose, Zod, Helmet, CORS, and `express-rate-limit`.
2. **Database Foundation (`src/database/connection.ts`):** Implemented MongoDB Atlas connection, lifecycle event logging (`connected`, `disconnected`, `error`), graceful shutdown disconnect, and degraded-mode handling when `MONGODB_URI` is absent or unreachable.
3. **Implemented 14 Mongoose Models (`src/models/`):**
   - `User`, `StudentProfile`, `Subject`, `Conversation`, `Message`, `Note`, `Flashcard`, `Quiz`, `QuizAttempt`, `Mistake`, `StudyPlan`, `Progress`, `AIUsage`, `SubscriptionPlan` with compound `userId` indexes and schema validation.
4. **API v1 Foundation (`src/app.ts`, `src/routes/`, `src/middleware/`):**
   - Versioned `/api/v1` router (`/api/v1/health`, `/api/v1/meta`, `/api/v1/system/validate-sample`).
   - Helmet security headers, strict `CORS_ORIGINS` allow-list, request ID + structured JSON request logging, global rate limiting, Zod request validation, 404 handler, and centralized error handler (no stack trace leaks).
5. **Documentation & Security Hygiene:**
   - Added `.gitignore`, `apps/api/.env.example`, `docs/TECHNICAL_ARCHITECTURE.md`, `docs/DATABASE_SCHEMA.md`, `docs/API_DESIGN.md`, and root `README.md`.
   - Authentication (Phase 3), Gemini AI integration (Phase 4+), and payments remain intentionally unimplemented per phase boundaries.

---

## Phase 1 — Frontend Foundation & Application Shell (23 December 2026)
- Scaffolded `apps/web` (React 19, Vite 6, TypeScript, Tailwind CSS v4, React Router, Lucide Icons).
- Implemented `design-preferences/` tokens, collapsible 5-group 23-item sidebar, responsive mobile drawer/bottom nav, reusable UI components, Dashboard (with Demo & First-Use Empty toggle), and all 23 module routes.

---

## Phase 3 — Authentication & Student Profiles (23 December 2026)

### Summary of Changes
1. **Backend Authentication (`apps/api`):**
   - Added Argon2id password hashing (`src/utils/password.ts`) with dummy-hash timing mitigation on unknown emails.
   - Implemented short-lived `lumen_access_token` (15m) and `lumen_refresh_token` (7d) in `HttpOnly`, `SameSite=Lax` cookies (`Secure` in production), plus double-submit `lumen_csrf_token` / `X-CSRF-Token` validation (`src/middleware/auth.ts`).
   - Added `authRateLimiter`, `sessionVersion` invalidation on password reset/change, and endpoints `/api/v1/auth/csrf`, `/register`, `/login`, `/refresh`, `/logout`, `/me`, `/forgot-password`, `/reset-password`, `/change-password`.
2. **Backend Student Profile System (`apps/api`):**
   - Extended `User` (`sessionVersion`, `termsAcceptedAt`, `privacyAcceptedAt`, `resetPasswordTokenHash`, `resetPasswordExpiresAt`) and `StudentProfile` (`institutionName`, `subjects[]`, `studyPreferences`, `onboardingCompleted`).
   - Added `/api/v1/profile` (`GET`, `PATCH`) and `/api/v1/profile/delete-account` (`POST` with `DELETE` confirmation).
3. **Frontend Auth & Profile Screens (`apps/web`):**
   - Added `AuthProvider` (`src/context/AuthContext.tsx`) and cookie-based `apiRequest` (`src/lib/api.ts`) with zero `localStorage` tokens.
   - Implemented `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/onboarding`, `/student-profile`, and `/settings` (with Preferences, Security/Change Password, Logout confirmation, and Account Deletion confirmation).

---

## Phase 4 — Core AI Learning Engine: Doubt Box (23 December 2026)

### Summary of Changes
1. **Server-Side Gemini Provider Abstraction (`apps/api/src/ai/`):**
   - Installed `@google/genai` (official Google GenAI SDK) on the backend only.
   - Added `AIProvider` interface (`src/ai/types.ts`), pedagogical & prompt-injection-resistant `buildLumenSystemPrompt` (`src/ai/prompts.ts`), and `GeminiProvider` (`src/ai/gemini.provider.ts`) with env-driven `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_TIMEOUT_MS`, `GEMINI_TEMPERATURE`, and `GEMINI_MAX_OUTPUT_TOKENS`.
2. **Doubt Box API & Usage Tracking (`apps/api/src/modules` / `services/doubt.service.ts`):**
   - Implemented authenticated, owner-scoped conversation CRUD, idempotent message submission, daily Free/Premium quota checks, `aiRateLimiter`, and `AIUsageModel` logging (recording real provider token counts when returned without inventing missing counts).
   - Extended `Conversation`, `Message`, and `AIUsage` schemas cleanly for `explanationFormat`, `status`, `suggestedFollowUps`, and `errorCategory`.
3. **Doubt Box Frontend (`apps/web/src/pages/DoubtBoxPage.tsx`):**
   - Implemented two-pane Doubt Box workspace with conversation history sidebar (search, rename, delete, `+ New Doubt`), English/Hindi/Hinglish switcher, 6 explanation formats, structured AI cards with `General AI Explanation` badge, copy response, suggested follow-ups, empty-state starters, loading state, and idempotent error/retry.

---

## Phase 5 — Smart Notes, Flashcards, Quiz & Mistake Bank (23 December 2026)

### Summary of Changes
1. **Connected Learning Loop Implemented:**
   - `Doubt Box → Save to Smart Notes → Generate Flashcards / Generate Quiz → Server-Graded Quiz Attempt → Auto Mistake Bank → Retry / Ask Doubt Box`.
2. **Backend APIs & AI Extensions (`apps/api`):**
   - Extended `AIProvider` and `GeminiProvider` with `generateStudyNote`, `generateFlashcards`, and `generateQuizMCQs` (plus `validateGeneratedMCQs` rejecting malformed questions or missing options).
   - Added `/api/v1/notes`, `/api/v1/flashcards`, `/api/v1/quizzes`, and `/api/v1/mistakes` with owner-scoped authorization, pagination, Zod validation, `AIUsage` tracking, pre-submission answer-key stripping, and deterministic basic spaced-repetition scheduling (`computeNextReview`).
3. **Frontend Modules (`apps/web`):**
   - Implemented [SmartNotesPage.tsx](file:///d:/Downloads/lumen/apps/web/src/pages/SmartNotesPage.tsx), [FlashcardsPage.tsx](file:///d:/Downloads/lumen/apps/web/src/pages/FlashcardsPage.tsx), [QuizTestsPage.tsx](file:///d:/Downloads/lumen/apps/web/src/pages/QuizTestsPage.tsx), and [MistakeBankPage.tsx](file:///d:/Downloads/lumen/apps/web/src/pages/MistakeBankPage.tsx), and wired cross-module actions from [DoubtBoxPage.tsx](file:///d:/Downloads/lumen/apps/web/src/pages/DoubtBoxPage.tsx).

---

## Phase 6 — Study Management & Revision System (23 December 2026)

### Summary of Changes
1. **Study Planner (`StudyPlannerPage.tsx`, `/api/v1/planner`):** Daily/Weekly/Monthly views, List & Calendar modes, task CRUD, overlap warnings, explicit overdue rescheduling, student-entered exam dates, and editable AI study plan drafts requiring confirmation.
2. **Revision Center (`RevisionCenterPage.tsx`, `/api/v1/revision`):** Unified `overdue` / `today` / `upcoming` queue deduplicated across spaced-repetition flashcards, Mistake Bank items, weak quiz topics, and student-marked topics.
3. **Focus Room (`FocusRoomPage.tsx`, `/api/v1/focus`):** Pomodoro (25/5/15) and custom focus timer persisting across page navigation/refresh via `localStorage` timestamps, recording only genuinely completed sessions.
4. **Progress & Analytics + Dashboard (`ProgressAnalyticsPage.tsx`, `DashboardPage.tsx`, `/api/v1/analytics`):** Real date-filtered study time, completed tasks, study streak, quiz accuracy, subject performance, flashcard progress, and live Dashboard wiring.
