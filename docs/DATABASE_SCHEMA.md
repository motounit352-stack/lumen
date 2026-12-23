# Lumen AI — Database Schema Specification

**Database:** MongoDB Atlas (via Mongoose ODM)  
**Aligned With:** `PRD.md` Section 13 & 19  
**Status:** Phase 6 Models Implemented (16 Core Entities: 14 Phase 2 + `StudySession` & `RevisionItem`)

---

## 1. Ownership & Indexing Principles
1. Every user-owned collection stores a `userId` (`ObjectId` ref `User`) indexed as the leading field in compound queries.
2. Deletion of a `Mistake` document must **never** delete its source `QuizAttempt`.
3. Large binary files (PDFs, images) are **never** stored inside MongoDB documents—only metadata and private object-storage references.
4. Quiz `correctAnswer` fields are stored server-side and excluded from pre-submission API payloads.

---

## 2. Phase 2 Implemented Models (14 Entities)

| # | Model | Collection | Key Fields | Key Indexes |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **User** | `users` | `email`, `passwordHash?`, `displayName`, `avatarUrl?`, `role` (`student`), `status`, `subscriptionTier` (`free`/`premium`) | `email` (unique) |
| 2 | **StudentProfile** | `studentprofiles` | `userId`, `educationLevel`, `boardOrCurriculum`, `boardLabel?`, `gradeOrCourse?`, `semester?`, `preferredLanguage` (`english`/`hindi`/`hinglish`), `explanationMode`, `learningGoals?` | `userId` (unique) |
| 3 | **Subject** | `subjects` | `userId?`, `name`, `code?`, `coverageStatus` (`verified`/`partially_mapped`/`user_defined`/`not_yet_available`), `topics[]`, `archived` | `{ userId: 1, archived: 1, name: 1 }` |
| 4 | **Conversation** | `conversations` | `userId`, `title`, `subjectId?`, `topicName?`, `language`, `lastMessageAt` | `{ userId: 1, lastMessageAt: -1 }` |
| 5 | **Message** | `messages` | `conversationId`, `userId`, `role` (`user`/`assistant`), `content`, `structuredBlocks?`, `provenanceTag`, `idempotencyKey?` | `{ conversationId: 1, createdAt: 1 }`, `{ userId: 1, idempotencyKey: 1 }` (sparse unique) |
| 6 | **Note** | `notes` | `userId`, `title`, `content`, `subjectId?`, `folder?`, `tags[]`, `sourceType`, `sourceReferenceId?` | `{ userId: 1, updatedAt: -1 }`, text index on `title` & `content` |
| 7 | **Flashcard** | `flashcards` | `userId`, `setId`, `setTitle`, `subjectId?`, `front`, `back`, `reviewStatus`, `lastConfidence?`, `reviewCount`, `lastReviewedAt?`, `dueAt?` | `{ userId: 1, setId: 1 }`, `{ userId: 1, dueAt: 1 }` |
| 8 | **Quiz** | `quizzes` | `userId`, `title`, `subjectId?`, `topicName?`, `difficulty`, `language`, `mode` (`practice`/`mock_exam`), `questions[]` (prompt, options, `correctAnswer`, explanation) | `{ userId: 1, createdAt: -1 }` |
| 9 | **QuizAttempt** | `quizattempts` | `quizId`, `userId`, `answers[]` (`questionId`, `selectedAnswer`, `isCorrect`), `score`, `maxScore`, `startedAt`, `submittedAt`, `idempotencyKey` | `{ userId: 1, submittedAt: -1 }`, `{ userId: 1, idempotencyKey: 1 }` (unique) |
| 10 | **Mistake** | `mistakes` | `userId`, `attemptId?`, `subjectId?`, `topicName?`, `questionSnapshot`, `studentAnswer`, `correctAnswer`, `explanation`, `reviewStatus`, `repeatCount` | `{ userId: 1, reviewStatus: 1, createdAt: -1 }` |
| 11 | **StudyPlan** | `studyplans` | `userId`, `title`, `examDates[]`, `dailyAvailableMinutes`, `tasks[]` (title, subjectId, scheduledDate, durationMin, priority, status, source), `status` | `{ userId: 1, status: 1 }` |
| 12 | **Progress** | `progresses` | `userId`, `periodKey`, `recordedStudyMinutes`, `completedTasksCount`, `completedQuizzesCount`, `totalQuestionsAnswered`, `correctAnswersCount`, `lastComputedAt` | `{ userId: 1, periodKey: 1 }` (unique) |
| 13 | **AIUsage** | `aiusages` | `userId`, `feature`, `provider`, `model`, `inputTokens`, `outputTokens`, `estimatedCostUsd`, `latencyMs`, `status` | `{ userId: 1, createdAt: -1 }`, `{ feature: 1, createdAt: -1 }` |
| 14 | **SubscriptionPlan** | `subscriptionplans` | `code` (`free`/`premium`), `name`, `dailyAiRequestsLimit`, `monthlyTokenLimit`, `features[]`, `active` | `code` (unique) |

---

## 3. Unresolved Decisions (Tracked from PRD §33.2)
- `OD-01`: Final authentication provider / passwordless vs. password-based `passwordHash` usage (Phase 3).
- `OD-09`: Exact TTL/purge retention schedule for deleted accounts, old `AIUsage` logs, and uploaded files.
- `OD-10`: Final numeric daily/monthly quota values for `free` vs. `premium` `SubscriptionPlan` documents.

---

## 4. Phase 6 Models & Scheduling Notes
- **StudySession (`studysessions`):** `{ userId, subjectName?, label?, mode, plannedDurationSec, actualDurationSec, startedAt, endedAt, completed }` with index `{ userId: 1, endedAt: -1 }`.
- **RevisionItem (`revisionitems`):** `{ userId, sourceType, sourceId?, title, subjectName?, topicName?, dueDate, status, revisedAt? }` with indexes `{ userId: 1, status: 1, dueDate: 1 }` and `{ userId: 1, sourceType: 1, sourceId: 1 }`.
- **Timezone Handling:** Planner task dates and Revision due dates are normalized to canonical UTC `YYYY-MM-DD` strings (`toIsoDateString` / `parseUtcDate`) so daily/weekly/monthly buckets and overdue calculations remain consistent across client timezones.
- **Analytics & Streak Calculation:** `computeRealStudyStreak` counts consecutive `YYYY-MM-DD` dates ending today (or yesterday) with at least one recorded Focus session, submitted Quiz attempt, or completed Study task.
