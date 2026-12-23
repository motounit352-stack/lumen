# Lumen AI — API Design Specification

**Base Path:** `/api/v1`  
**Format:** JSON (`application/json`)  
**Status:** Phase 2 Foundation (Auth, Gemini AI, and Payments deferred to later phases)

---

## 1. Standard Response Envelope

All API responses follow a predictable envelope so the frontend can handle data, pagination, and errors uniformly:

### Success Response
```json
{
  "success": true,
  "message": "Human-readable status",
  "data": {},
  "meta": {
    "requestId": "req_...",
    "timestamp": "2026-12-23T18:35:00.000Z"
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": []
  },
  "meta": {
    "requestId": "req_...",
    "timestamp": "2026-12-23T18:35:00.000Z"
  }
}
```

Internal stack traces, MongoDB connection strings, and environment secrets are **never** included in API responses.

---

## 2. Phase 2 Implemented Endpoints

| Method | Path | Purpose | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Service liveness, uptime, environment, and live MongoDB connection state (`connected` / `disconnected`) | `200` (healthy), `503` (DB unavailable/degraded) |
| `GET` | `/api/v1/meta` | Non-sensitive API capabilities, version, and active phase flags | `200` |
| `POST` | `/api/v1/system/validate-sample` | Foundation Zod validation verification endpoint (validates language/board/query payload without DB write) | `200` (valid), `400` (`VALIDATION_ERROR`) |
| `*` | `/api/v1/*` (unmatched) | Standardized 404 Not Found JSON response | `404` (`NOT_FOUND`) |

---

## 3. Planned Route Groups (Phase 3+)
- `/api/v1/auth/*` — Registration, login, logout, session refresh (Phase 3)
- `/api/v1/profile`, `/api/v1/subjects` — Student profile & curriculum CRUD (Phase 3)
- `/api/v1/doubts`, `/api/v1/notes`, `/api/v1/flashcards`, `/api/v1/quizzes`, `/api/v1/mistakes`, `/api/v1/planner`, `/api/v1/library` — Core MVP modules (Phase 4 / MVP Loop)

---

## 4. Phase 3 Authentication & Student Profile Endpoints

| Method | Path | Auth / CSRF | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/auth/csrf` | Public | Issues `lumen_csrf_token` cookie for double-submit CSRF checks |
| `POST` | `/api/v1/auth/register` | Public + Auth Rate Limit | Creates student account (Argon2id), creates `StudentProfile`, sets HttpOnly cookies |
| `POST` | `/api/v1/auth/login` | Public + Auth Rate Limit | Authenticates email/password without user enumeration, sets HttpOnly cookies |
| `POST` | `/api/v1/auth/refresh` | Refresh Cookie + CSRF | Rotates access & refresh cookies when `sessionVersion` matches |
| `POST` | `/api/v1/auth/logout` | CSRF | Clears auth & CSRF cookies |
| `GET` | `/api/v1/auth/me` | `requireAuth` | Returns safe authenticated `user` & `profile` |
| `POST` | `/api/v1/auth/forgot-password` | Public + Auth Rate Limit | Prepares SHA-256 hashed 30-min reset token without enumerating emails |
| `POST` | `/api/v1/auth/reset-password` | Public + Auth Rate Limit | Validates reset token, updates Argon2id hash, increments `sessionVersion` |
| `POST` | `/api/v1/auth/change-password` | `requireAuth` + CSRF | Verifies current password, updates hash, invalidates all sessions |
| `GET` | `/api/v1/profile` | `requireAuth` | Returns authenticated student's `user` & `profile` |
| `PATCH` | `/api/v1/profile` | `requireAuth` + CSRF | Updates flexible academic profile, subjects, language, goals & preferences |
| `POST` | `/api/v1/profile/delete-account` | `requireAuth` + CSRF | Marks account `pending_deletion`, increments `sessionVersion`, clears cookies |

---

## 5. Phase 4 Doubt Box & AI Tutor Endpoints

| Method | Path | Auth / CSRF | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/doubts/usage` | `requireAuth` | Returns student's daily AI explanation usage vs. tier limit |
| `GET` | `/api/v1/doubts/conversations` | `requireAuth` | Lists paginated conversations owned by the authenticated student |
| `POST` | `/api/v1/doubts/conversations` | `requireAuth` + CSRF | Creates a new Doubt Box conversation |
| `GET` | `/api/v1/doubts/conversations/:id` | `requireAuth` | Retrieves conversation and message history (owner-scoped) |
| `PATCH` | `/api/v1/doubts/conversations/:id` | `requireAuth` + CSRF | Renames an owned conversation |
| `DELETE` | `/api/v1/doubts/conversations/:id` | `requireAuth` + CSRF | Deletes an owned conversation and its messages |
| `POST` | `/api/v1/doubts/conversations/:id/messages` | `requireAuth` + CSRF + `aiRateLimiter` | Persists question, invokes server-side Gemini provider, logs `AIUsage`, returns structured reply |

---

## 6. Phase 5 Core Learning Loop Endpoints

### Smart Notes (`/api/v1/notes`)
- `GET /api/v1/notes` — Paginated list with `search`, `subjectName`, `topicName`, `archived`, `favourite` filters
- `POST /api/v1/notes` — Create manual or Doubt Box-linked note
- `POST /api/v1/notes/generate` — Generate editable AI note draft (`short_notes`, `detailed_notes`, `exam_revision`, `important_points`, `definitions_terms`, `formula_summary`)
- `GET /api/v1/notes/:id`, `PATCH /api/v1/notes/:id`, `DELETE /api/v1/notes/:id`

### Flashcards (`/api/v1/flashcards`)
- `GET /api/v1/flashcards/decks` — Grouped decks with due/known/difficult counts
- `POST /api/v1/flashcards/sets` — Save new manual or AI-edited flashcard deck
- `POST /api/v1/flashcards/cards` — Add card to existing deck
- `POST /api/v1/flashcards/generate` — Generate editable card drafts from topic, text, or `noteId`
- `PATCH /api/v1/flashcards/cards/:id`, `DELETE /api/v1/flashcards/cards/:id`
- `POST /api/v1/flashcards/cards/:id/review` — Record confidence (`again`, `hard`, `good`, `easy`) and compute next `dueAt` via basic deterministic interval scheduling

### Quiz & Tests (`/api/v1/quizzes`)
- `GET /api/v1/quizzes` & `GET /api/v1/quizzes/attempts` — Paginated quizzes, attempt history, and subject accuracy summary
- `POST /api/v1/quizzes/generate` — Generate and validate MCQs from topic or `noteId` (strips `correctAnswer` & `explanation` before returning)
- `GET /api/v1/quizzes/:id` — Retrieve quiz for attempt without answer keys
- `POST /api/v1/quizzes/:id/submit` — Idempotent server-side scoring + automatic Mistake Bank creation for incorrect answers

### Mistake Bank (`/api/v1/mistakes`)
- `GET /api/v1/mistakes` — Paginated list filtered by `subjectName`, `topicName`, `reviewStatus`
- `PATCH /api/v1/mistakes/:id` — Update `reviewStatus` or `personalNote`
- `POST /api/v1/mistakes/:id/retry` — Evaluate retry answer and update `reviewStatus` / `repeatCount`
- `DELETE /api/v1/mistakes/:id` — Remove mistake without deleting original `QuizAttempt`

---

## 7. Phase 6 Study Management, Revision & Analytics Endpoints

### Study Planner (`/api/v1/planner`)
- `GET /api/v1/planner` — Active study plan, exam dates, and tasks (filterable by `subjectName`, `status`, `from`, `to`; canonical UTC `YYYY-MM-DD` date strings)
- `POST /api/v1/planner/tasks` — Create task with overlap detection (`overlapWarning`)
- `PATCH /api/v1/planner/tasks/:taskId`, `DELETE /api/v1/planner/tasks/:taskId` — Edit, complete, reschedule, or delete task
- `PUT /api/v1/planner/exams` — Save student-entered exam dates, daily available minutes, and preferred study days
- `POST /api/v1/planner/generate` — Generate editable AI 7-day study plan draft respecting daily time limits
- `POST /api/v1/planner/confirm-draft` — Save student-confirmed AI draft tasks into the active plan

### Revision Center (`/api/v1/revision`)
- `GET /api/v1/revision` — Unified queue (`overdue`, `today`, `upcoming`) deduplicated across due flashcards, open Mistake Bank entries, weak quiz topics (`< 70%`), and student-marked topics
- `POST /api/v1/revision/items`, `POST /api/v1/revision/items/:id/complete`, `PATCH /api/v1/revision/items/:id/reschedule`

### Focus Room (`/api/v1/focus`)
- `GET /api/v1/focus/sessions` — Paginated completed sessions + real today/7-day/total focus minutes
- `POST /api/v1/focus/sessions` — Record completed focus session (incomplete sessions rejected with `400`)

### Progress & Analytics + Dashboard (`/api/v1/analytics`)
- `GET /api/v1/analytics?days=30` — Real study time, completed tasks, consecutive-day study streak, quiz accuracy, subject performance (with sample question counts), flashcard progress, and mistake resolution rate (shown only when `>= 3` mistakes exist)
- `GET /api/v1/analytics/dashboard` — Aggregated real-data Dashboard summary
