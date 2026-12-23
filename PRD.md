# Lumen AI — Product Requirements Document (PRD)

| Document Attribute | Details |
| :--- | :--- |
| **Product Name** | Lumen AI |
| **Tagline** | Your AI-Powered Learning Companion |
| **Product Category** | AI-powered EdTech / Student Learning Platform |
| **Document Version** | 2.0 (Consolidated Implementation-Ready Baseline) |
| **Supersedes** | Lumen AI PRD v1.0 (23 December 2026 baseline) |
| **Status** | Baseline for Product Design (Google Stitch), Technical Architecture, and Prototyping (Google Antigravity) |
| **Prepared Date** | 23 December 2026 |
| **Primary Market** | Indian school, senior secondary, college/university, and independent learners |
| **Target Platform** | Responsive web application first (desktop, tablet, mobile browser); native mobile apps out of initial scope |
| **Implementation Status** | **Not yet implemented.** No application code, backend services, UI screens, or verified board curricula exist yet. |

> [!IMPORTANT]
> **Source Fidelity & Epistemic Hygiene**
> This document consolidates the Lumen AI PRD v1.0 baseline and approved product discussions without removing any planned feature. Throughout this PRD:
> - **[Confirmed]** marks requirements explicitly established in the baseline product brief.
> - **[Assumption]** marks working planning assumptions that require validation before launch.
> - **[Open Decision]** marks unresolved choices tracked in [Section 33](#33-assumptions-and-open-decisions).
> - **[Proposed Baseline]** marks the suggested technical stack, which is subject to version, cost, security, and capability validation prior to implementation.
>
> This document intentionally does **not** invent market statistics, pricing, verified syllabus coverage claims, concrete API URL endpoints, credentials, or unverified third-party provider capabilities.

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Product Vision and Mission](#2-product-vision-and-mission)
3. [Problem Statement](#3-problem-statement)
4. [Product Goals](#4-product-goals)
5. [Non-Goals](#5-non-goals)
6. [Target Audience and User Personas](#6-target-audience-and-user-personas)
7. [Unique Value Proposition](#7-unique-value-proposition)
8. [Core Product Philosophy](#8-core-product-philosophy)
9. [Complete Feature Inventory](#9-complete-feature-inventory)
10. [Detailed Functional Requirements](#10-detailed-functional-requirements)
11. [User Stories](#11-user-stories)
12. [User Journeys and Workflows](#12-user-journeys-and-workflows)
13. [Information Architecture](#13-information-architecture)
14. [Sidebar and Navigation Requirements](#14-sidebar-and-navigation-requirements)
15. [UI/UX Design Requirements](#15-uiux-design-requirements)
16. [Design System Requirements](#16-design-system-requirements)
17. [AI Tutor Behaviour and AI Requirements](#17-ai-tutor-behaviour-and-ai-requirements)
18. [Curriculum and Academic Profile Support](#18-curriculum-and-academic-profile-support)
19. [Database Requirements and Logical Data Model](#19-database-requirements-and-logical-data-model)
20. [Authentication and User Management](#20-authentication-and-user-management)
21. [File Upload and Document Processing](#21-file-upload-and-document-processing)
22. [API and Backend Requirements](#22-api-and-backend-requirements)
23. [Privacy and Security Requirements](#23-privacy-and-security-requirements)
24. [Accessibility and Responsive Design](#24-accessibility-and-responsive-design)
25. [Performance and Reliability Requirements](#25-performance-and-reliability-requirements)
26. [Analytics and Product Metrics](#26-analytics-and-product-metrics)
27. [MoSCoW Prioritisation](#27-moscow-prioritisation)
28. [MVP Scope](#28-mvp-scope)
29. [Phase 2 and Phase 3 Roadmap](#29-phase-2-and-phase-3-roadmap)
30. [Testing Strategy](#30-testing-strategy)
31. [Acceptance Criteria](#31-acceptance-criteria)
32. [Risks and Mitigation](#32-risks-and-mitigation)
33. [Assumptions and Open Decisions](#33-assumptions-and-open-decisions)
34. [Definition of Done](#34-definition-of-done)

---

## 1. Executive Summary

**Lumen AI** is an AI-powered learning workspace designed for school, senior secondary, college/university, and independent students in India. It brings together academic doubt solving, study planning, notes, flashcards, quizzes, mistake review, visual learning tools, exam preparation, productivity tracking, and academic profile management inside one cohesive web application.

Unlike a standalone chatbot surrounded by disconnected utilities, Lumen AI is architected around a single connected learning cycle:

**ASK → UNDERSTAND → CREATE → PRACTICE → REVISE → IMPROVE**

In practice, a student asks an academic question in **Doubt Box**, receives a structured and level-appropriate explanation, saves it directly to **Smart Notes**, converts it into **Flashcards** or a **Quiz & Tests** attempt, automatically captures wrong answers in **Mistake Bank**, feeds those weaknesses into **Revision Center** and **Study Planner**, and sees evidence-based activity reflected on **Dashboard** and **Progress & Analytics**. Every progress indicator must be grounded in actual recorded user activity—never invented streaks, synthetic study hours, or unsupported mastery claims.

The product supports **23 planned navigation destinations** grouped into five top-level areas (*My Learning*, *Learn Visually*, *Exam Preparation*, *Productivity*, and *Account*), delivered through phased implementation:
- **MVP (P0):** Proves the core end-to-end connected learning journey reliably and securely across **11 baseline modules**.
- **Phase 2 (P1):** Expands visual understanding, exam readiness, focused execution, and deeper analytics across **8 modules** plus targeted enhancements to P0 modules.
- **Phase 3 (P2):** Adds narrative/creative/gamified learning and curated past-paper workflows across **4 modules** plus advanced future capabilities.

Academic profiles are intentionally flexible to serve **CBSE, ICSE/CISCE, NIOS, State Boards, University/College programmes, and Custom curricula**, with **English, Hindi, and Hinglish** language preferences. Lumen AI **must not** claim complete or verified syllabus coverage for any board or university until corresponding curriculum datasets have actually been mapped and verified.

Because Lumen AI may serve **minors**, privacy by design, server-side authorization, age-appropriate UX, data minimization, secure secret management, and legal review under India’s **Digital Personal Data Protection (DPDP) Act** framework are foundational requirements from the earliest prototype stage—not post-launch add-ons.

---

## 2. Product Vision and Mission

### 2.1 Vision
Make high-quality, understandable, and personalized learning support accessible to students across India, regardless of board, university programme, or comfort language.

### 2.2 Mission
Help students deeply understand academic concepts, build consistent and sustainable study habits, practise effectively, and learn purposefully from their mistakes within a calm, trustworthy, connected workspace.

### 2.3 Positioning
> A personal AI learning companion that connects the tools students actually need to learn—not just a chatbot that returns answers.

### 2.4 Product Promise
| Pillar | Commitment to the Student |
| :--- | :--- |
| **Understand** | Explain concepts at the student's academic level and preferred language (English, Hindi, or Hinglish), prioritizing clarity and reasoning over opaque final answers. |
| **Organize** | Convert subjects, syllabus topics, exam dates, and available study hours into manageable, student-controlled study plans and an organized library. |
| **Practise** | Turn topics, notes, and explanations into editable flashcards, quizzes, and exam-oriented practice with clear feedback. |
| **Improve** | Use actual recorded quiz attempts, mistakes, tasks, and focus sessions to surface honest, explainable revision recommendations. |

---

## 3. Problem Statement

Indian students across school, senior secondary, college, and independent learning tracks commonly juggle fragmented tools and workflows during everyday study and exam preparation **[Confirmed / Assumption — to be validated in student interviews]**:

1. **Fragmented learning workflows:** Students often ask doubts in one chat tool, keep notes in another app, create flashcards manually elsewhere, take disconnected quizzes, and track exam dates in paper planners or spreadsheets—causing context loss between understanding and revision.
2. **Answer-copying over understanding:** Generic AI chatbots frequently return dense or unexplained final answers, skip intermediate calculation steps, use jargon unsuitable for a student’s class level, or present uncertain claims confidently without distinguishing verified sources from general model output.
3. **Language and curriculum friction:** Many platforms default exclusively to formal English and hardcode a single curriculum track, leaving Hindi/Hinglish learners, state-board learners, NIOS students, and university students poorly supported.
4. **Lost mistakes and passive revision:** Incorrect quiz answers are rarely captured into a structured revision loop, so students repeatedly miss the same concepts close to exams without clear guidance on *why* a topic needs attention.
5. **Noisy or misleading progress metrics:** Some study apps rely on manipulative streak mechanics, gamified clutter, or vague mastery badges that do not transparently reflect actual recorded practice.
6. **Student safety and privacy gaps:** General-purpose AI tools are not designed specifically around student privacy, minor-appropriate onboarding, strict per-user data isolation, or honest academic disclaimers.

Lumen AI addresses these problems through a single connected, student-controlled, honest, and privacy-conscious learning workspace.

---

## 4. Product Goals

| Goal ID | Product Goal | Measurable Outcome / Validation Signal | Priority |
| :--- | :--- | :--- | :--- |
| **G-01** | Enable clear, structured, level-appropriate academic doubt solving | Student submits a text question (and P1 media) and receives a structured explanation with steps, examples, and language support | P0 |
| **G-02** | Convert learning moments into reusable study artefacts | Student saves AI answers to Smart Notes and generates editable flashcards and MCQs without retyping | P0 |
| **G-03** | Support realistic, student-controlled study planning | Student enters subjects, exam dates, and availability, creates or edits a plan, and marks tasks complete | P0 |
| **G-04** | Close the loop on mistakes through targeted revision | Incorrect quiz answers enter Mistake Bank automatically and link to retry/revision actions | P0 |
| **G-05** | Deliver honest, evidence-based progress visibility | Dashboard and Progress & Analytics display only metrics backed by real saved records, with clear empty states | P0 / P1 |
| **G-06** | Provide an inclusive, flexible academic and language experience | Flexible profiles support CBSE, ICSE/CISCE, NIOS, State Boards, University/College, and Custom topics in English, Hindi, or Hinglish | P0 |
| **G-07** | Establish a cohesive, accessible, responsive web interface | All planned destinations are navigable with consistent design tokens, keyboard support, and mobile/desktop layouts | P0 |
| **G-08** | Enforce privacy, safety, and security from the first prototype | Server-side authorization, server-side AI keys, upload validation, rate limits, minimal data collection, and DPDP review path | P0 |
| **G-09** | Expand comprehension through visual learning and exam-prep tools | Mind Map, Root Tree, Answer Checker, Compare & Glossary, Mock Exams, Revision Center, and Focus Room extend the core loop | P1 |

---

## 5. Non-Goals

The following are explicitly **out of scope** for the initial release (and must not expand MVP scope):

1. Replacing teachers, schools, coaching centres, or official textbooks.
2. Guaranteeing exam results, marks, percentages, or rank improvements.
3. Providing official board certification, high-stakes automated grading, or official answer-key rulings.
4. Building a social network, public feed, public leaderboards, live classroom, or student-to-student messaging system.
5. Launching a live teacher marketplace or tutoring booking platform.
6. Launching native Android or iOS mobile applications (responsive web comes first).
7. Supporting fully offline AI inference.
8. Building an unrestricted AI game engine in the MVP (Game Studio starts later with reusable templates).
9. Claiming complete, verified syllabus or answer-key coverage for every Indian board and university.
10. Scraping, hosting, or redistributing copyrighted textbooks or protected past papers without permission.
11. Delivering parent, teacher, school, or institutional portals in the initial student MVP (future role expansion requires separate permission and privacy design).
12. Shipping every planned P1/P2 module to production depth in the first sprint.

---

## 6. Target Audience and User Personas

### 6.1 Primary User Definition
**The student is the sole primary user in the initial release.** Parent, teacher, school, and institutional accounts are excluded from MVP scope and deferred to future phases with dedicated consent and access-control design.

### 6.2 User Personas
| Persona | Segment & Context | Core Needs | Preferred Style & Language | Key Safety / UX Needs |
| :--- | :--- | :--- | :--- | :--- |
| **Persona A — School Learner** | Classes 6–10 across CBSE, ICSE/CISCE, NIOS, or State Boards | Simple concept explanations, homework guidance, revision checklists, and consistent study habits | Plain language; frequently Hindi or Hinglish for tough concepts; visual aids | Age-appropriate explanations, calm UI, zero manipulative streaks, strong minor-privacy defaults |
| **Persona B — Senior Secondary Learner** | Classes 11–12 preparing for board and/or entrance exams | Step-by-step problem solving, formula/concept clarity, MCQ practice, mock tests, flashcards, and exam-date schedules | Structured derivations, exam-oriented summaries; English, Hindi, or Hinglish | Honest AI disclaimers (not official answer keys), clear uncertainty signals, fast doubt-to-revision loop |
| **Persona C — College / University Learner** | Undergraduate or postgraduate students in diverse programmes | Concept comparisons, structured notes, glossaries, document-based study, written answer feedback, and custom course organization | Technical accuracy, customizable topics/semesters, structured comparisons | Flexible non-board course profiles, private uploads, transparent source vs. general-knowledge labels |
| **Persona D — Independent / NIOS / State-Board Learner** | Learners with non-standard schedules, self-paced syllabi, or regional boards | Flexible board/curriculum selection, custom subjects and topics, self-managed study schedules, and language choice | Self-paced, editable plans; English, Hindi, or Hinglish | No forced single-board flow; clear coverage status labels (`user-defined`, `partially mapped`, etc.) |

---

## 7. Unique Value Proposition

> **For** Indian school, college, and independent students who struggle with fragmented study tools and generic answer-only chatbots, **Lumen AI** is a connected AI learning companion that links doubts, notes, visual understanding, practice, mistake tracking, and planning in one calm workspace—adapting to flexible Indian curricula and English/Hindi/Hinglish preferences while keeping progress honest and students in control.

### Differentiator Hypotheses to Validate
**[Assumption]** The following differentiators are product hypotheses to validate via student interviews, usability testing, and prototype telemetry—not proven competitive claims:

1. **End-to-end connected workflow** linking doubts → notes → flashcards → quizzes → mistakes → revision → planning.
2. **Tri-language learning experience** supporting English, Hindi, and Hinglish explanations.
3. **Flexible Indian academic profiles** covering boards, senior secondary, university/college, NIOS, State Boards, and custom curricula without overstating verified coverage.
4. **Integrated visual learning modes** (Mind Map, Root Tree, Storyteller, Photo Essay, Game Studio) inside the same library as notes and practice.
5. **Pedagogy-first, anti-hype UX** emphasizing hints, step-by-step reasoning, honest uncertainty, and real recorded metrics rather than manipulative streaks or answer-copying.

---

## 8. Core Product Philosophy

### 8.1 The Connected Learning Cycle
Every core interaction in Lumen AI reinforces one continuous loop:

| Stage | Student Intent | Primary Lumen AI Modules | Hand-Off to Next Stage |
| :--- | :--- | :--- | :--- |
| **ASK** | Bring a question, topic, or exam goal into the workspace | Doubt Box, My Subjects & Syllabus, Answer Checker (P1) | Context (subject, topic, language, level) travels with the query |
| **UNDERSTAND** | Grasp the concept clearly through steps, examples, or visuals | Doubt Box, Storyteller (P2), Mind Map (P1), Root Tree (P1), Compare & Glossary (P1), Photo Essay (P2) | Structured output exposes explicit *Save to Notes*, *Generate Cards*, and *Create Quiz* actions |
| **CREATE** | Capture reusable, editable personal study material | Smart Notes, Flashcards, My Study Library, Study Planner | Saved artefacts store source references and subject/topic links |
| **PRACTICE** | Test recall and application actively | Quiz & Tests, Flashcards, Mock Exams (P1), Game Studio (P2), Previous Year Papers (P2) | Server-evaluated attempts persist scores, selected answers, and explanations |
| **REVISE** | Focus effort on weak spots, due cards, and upcoming exams | Mistake Bank, Revision Center (P1), Focus Room (P1) | Review outcomes update card/mistake status and log real focus duration |
| **IMPROVE** | Reflect on real evidence and adjust the next plan | Dashboard, Progress & Analytics (P1), Study Planner | Student approves suggested plan adjustments and targets verified weak topics |

### 8.2 Guiding Product Principles
1. **Learning before answer delivery:** Prefer hints, step-by-step reasoning, and recaps over unexplained final answers.
2. **Student control:** AI schedules, tags, flashcards, and suggestions are editable drafts—never silently forced or rewritten without consent.
3. **Evidence-based progress:** Display only numbers derived from actual saved records; show honest empty states when data does not yet exist.
4. **Honest AI:** Surface uncertainty clearly, distinguish source-grounded content from general AI knowledge, and never fabricate textbook citations, page numbers, or official rulings.
5. **Inclusive curriculum:** Treat flexible user-defined curricula as first-class citizens without pretending every board is verified.
6. **Privacy by design:** Collect minimal data, isolate every user record server-side, and build safely for minors from day one.
7. **One connected workspace:** Modules exchange content through explicit, low-friction actions rather than copy-paste.
8. **Calm, focused UX:** Avoid visual clutter, manipulative streak pressure, dark patterns, and excessive notifications.
9. **Depth before breadth:** Build fewer features deeply before shipping superficial placeholders. Any visible unimplemented tab must be clearly marked as *Coming Soon*—never presented as a working AI capability.

---

## 9. Complete Feature Inventory

All **23 navigation destinations** are accounted for below with one unambiguous primary priority per module. Modules that launch with a P0 baseline and receive later P1/P2 enhancements show both cleanly without duplicating features.

| # | Group | Module Name | Primary Priority | Phased Scope Summary | Primary Stage in Learning Cycle |
| :---: | :--- | :--- | :---: | :--- | :--- |
| 1 | My Learning | Dashboard | **P0** | Overview, real metrics, today's tasks, quick actions, empty states, evidence-based suggestions | Improve / Hub |
| 2 | My Learning | Study Planner | **P0** | Manual tasks, exam dates, daily/weekly views, editable AI weekly plan (**P1:** adaptive rebalance, opt-in reminders) | Create / Revise |
| 3 | My Learning | Doubt Box | **P0** | Text Q&A, structured steps, English/Hindi/Hinglish, history, save-to-notes (**P1:** image/PDF/OCR/voice) | Ask / Understand |
| 4 | My Learning | Smart Notes | **P0** | CRUD, subject/topic/folder/tag organization, save AI answers, search, summaries (**P1:** export/print) | Create |
| 5 | My Learning | Flashcards | **P0** | Manual CRUD, AI-generated sets (editable), flip, confidence ratings (**P1:** spaced repetition, daily queue, import/export) | Create / Practice |
| 6 | My Learning | Quiz & Tests | **P0** | Topic MCQs, server-key scoring, explanations, attempt history, retries, issue reporting | Practice |
| 7 | My Learning | Mistake Bank | **P0** | Auto-captured wrong answers, manual add/remove, filter, mark reviewed, retry/revision quiz | Revise |
| 8 | Learn Visually | Game Studio | **P2** | Template-based topic games (match pairs, word puzzles, sorting, quick challenges); no public leaderboards | Practice |
| 9 | Learn Visually | Storyteller | **P2** | Narrative concept explanations with fictional-analogy label, concept highlights, recap, optional quiz *(v1.0 P1/P2 note resolved; see Changelog)* | Understand |
| 10 | Learn Visually | Photo Essay | **P2** | Editable visual sequence with captions and clearly labeled illustration vs. documentary imagery | Understand |
| 11 | Learn Visually | Mind Map | **P1** | Central topic + editable branching nodes, expand/collapse, text-outline fallback (**P2:** export) | Understand |
| 12 | Learn Visually | Root Tree | **P1** | Subject → chapter → topic → subtopic hierarchy, prerequisites, user-set status, custom topics | Understand / Organize |
| 13 | Exam Preparation | Answer Checker | **P1** | Formative written-answer feedback, missing points, rubric-gated estimate, edit & resubmit | Practice / Improve |
| 14 | Exam Preparation | Compare & Glossary | **P1** | Structured two-concept comparison table, subject-aware glossary, save to Notes/Flashcards | Understand |
| 15 | Exam Preparation | Mock Exams | **P1** | Configurable timed MCQ exams, mark-for-review, auto-submit, results & attempt storage *(v1.0 conflict resolved; see Changelog)* | Practice |
| 16 | Exam Preparation | Previous Year Papers | **P2** | User-uploaded/rights-cleared papers organized by board/year/subject, provenance labels, practice view | Practice |
| 17 | Exam Preparation | Revision Center | **P1** | Unified queue of due cards, mistakes, weak quiz topics & upcoming tasks with recommendation rationale | Revise |
| 18 | Productivity | Focus Room | **P1** | Pomodoro presets & custom timer, subject label, saved sessions, daily/weekly focus totals | Revise / Execute |
| 19 | Productivity | Progress & Analytics | **P1** | Real recorded trends (focus time, quiz accuracy, tasks, topic performance), metric formulas, empty states | Improve |
| 20 | Productivity | My Study Library | **P0** | Unified index of notes, cards, saved answers, maps & links, search/filter (**P1:** richer doc upload/parsing) | Create / Organize |
| 21 | Productivity | My Subjects & Syllabus | **P0** | Flexible academic profile (CBSE/ICSE/NIOS/State/University/Custom), custom subjects/topics, coverage labels (**P1:** verified mapping) | Ask / Organize |
| 22 | Account | Settings | **P0** | Academic & language preferences, notifications, privacy/data controls, security, usage info, sign out/delete | Account |
| 23 | Account | Student Profile | **P0** | Display name, optional avatar, academic summary, language, learning goals, edit controls (data-minimized) | Account |

**Count Verification:** `P0 = 11 modules` | `P1 = 8 modules` | `P2 = 4 modules` | **Total = 23 modules**.

---
## 10. Detailed Functional Requirements

Every module below documents all 16 required specification attributes so design (Google Stitch), engineering (Google Antigravity), QA, and product stakeholders share one unambiguous contract.

---

### 10.1 My Learning Modules

#### Module 1: Dashboard
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | Dashboard |
| **Priority** | **P0 — MVP** |
| **Target User** | All student personas (A, B, C, D) |
| **Feature Purpose** | Provide a calm, truthful overview of the student's current learning state and a clear next action. |
| **Problem It Solves** | Without a central home view, students lose track of today's plan, recent work, upcoming exams, and recommended revision items. |
| **AI Capabilities** | Short, rule- or evidence-grounded recommendation hints (e.g., citing recorded incorrect answers or upcoming exam dates). Must never fabricate insights without supporting records. |
| **Dependencies** | Student Profile, My Subjects & Syllabus, Study Planner, Doubt Box, Smart Notes, Flashcards, Quiz & Tests, Mistake Bank (plus optional Focus Room and Progress & Analytics data once P1 ships). |

- **Functional Requirements:**
  1. Display a personalized greeting using the student's display name (or neutral greeting if unset).
  2. Show today's planned tasks from Study Planner with completion status and quick toggle to mark complete.
  3. Show upcoming exam dates if entered by the student (sorted chronologically; hidden/empty prompt if none).
  4. Show recently used subjects and recently opened learning tools.
  5. Show study time (from recorded Focus Room sessions) and quiz accuracy (from completed quiz attempts) **only when recorded data exists**. Never render fake streaks, placeholder study hours, or inferred mastery percentages.
  6. Provide quick-action triggers: *Ask a Doubt*, *Continue Study Plan*, *Create Note*, *Start a Quiz*, and *Review Mistakes* (if mistakes exist).
  7. Show actionable recommendations with an explicit short reason derived from real records (e.g., *"Revise Fractions: 3 recent quiz questions were incorrect"*).
  8. Provide a guided first-use onboarding state prompting new students to add subjects or ask their first doubt.
- **User Inputs:** Clicking quick actions, toggling task completion, opening cards/links, dismissing or snoozing a recommendation.
- **Expected Outputs:** Aggregated live snapshot of real user records; navigation directly to the target module/item.
- **UI Components:** Personalized greeting header, Quick Actions bar, Today's Tasks card, Upcoming Exams widget, Recorded Activity summary cards, Recommended Next Step cards, Recent Subjects/Tools strip, First-Use Setup checklist.
- **Main Interactions:** Toggle task complete → refreshes Dashboard counts; click recommendation → opens targeted Doubt Box / Mistake Bank / Quiz / Revision view; click exam countdown → opens Study Planner.
- **Data Stored:** Reads aggregated records from user-owned entities; optionally stores dismissed recommendation IDs or pinned/recent tool references per user.
- **States:**
  - *Empty (First-use):* Clear welcome card guiding profile/subject setup and first doubt; zero fabricated chart data.
  - *Loading:* Skeleton placeholders matching card layout without layout shift.
  - *Success:* Live confirmation toast when a task is completed from the Dashboard.
  - *Error:* Per-card error message with *Retry* button so one failed widget does not break the whole Dashboard.
  - *Disabled/Limited:* Focus-time card shows *"Available once Focus Room sessions are recorded"* rather than `0 hrs` implying inactivity.
- **Privacy & Permissions:** Strict per-user server-side scoping; no cross-student aggregates, social feeds, or leaderboards.
- **Acceptance Criteria:**
  - Every displayed number matches persisted backend records exactly.
  - A brand-new account shows zero fake streaks, hours, scores, or mastery bars.
  - Completing a task or quiz immediately updates the corresponding Dashboard card on refresh/return.
  - Clicking every Dashboard card navigates to the correct module on desktop and mobile viewports.

---

#### Module 2: Study Planner
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | Study Planner |
| **Priority** | **P0 — MVP** (basic manual planning + editable AI weekly suggestion); **P1** (adaptive rebalancing, mistake-driven revision suggestions, opt-in reminders) |
| **Target User** | All student personas, especially B (exam-focused), C (semester deadlines), and D (self-paced) |
| **Feature Purpose** | Turn academic subjects, topics, exam dates, and available study hours into an actionable, editable schedule. |
| **Problem It Solves** | Students struggle to break broad syllabi and looming exams into realistic daily tasks without burning out or silently losing missed work. |
| **AI Capabilities** | **P0:** Generate a suggested weekly plan draft from student inputs (subjects, topics, exam dates, daily availability). **P1:** Suggest rebalancing when exam dates/availability change and propose revision blocks from Quiz & Tests / Mistake Bank outcomes. All AI outputs require student review and explicit confirmation before saving. |
| **Dependencies** | My Subjects & Syllabus, Student Profile, Dashboard (**P1:** Quiz & Tests, Mistake Bank, Revision Center, Focus Room). |

- **Functional Requirements:**
  1. **(P0)** Add, edit, and remove exam dates, target goals, and available daily/weekly study hours.
  2. **(P0)** Create, edit, delete, reorder, and mark study tasks complete with subject, optional topic, date/time slot, estimated duration, and priority.
  3. **(P0)** Provide toggleable **Daily** and **Weekly** views.
  4. **(P0)** Generate an editable AI-suggested weekly plan draft based on user inputs; never auto-commit without explicit student approval.
  5. **(P0)** Warn users or prevent overlapping planned tasks within the same time slot.
  6. **(P0)** Handle missed tasks transparently: highlight overdue items and offer explicit *Reschedule*, *Keep*, or *Mark Complete* actions—**never silently move missed tasks**.
  7. **(P1)** Rebalance future tasks (as an approval-gated diff/preview) when an exam date or available time changes.
  8. **(P1)** Pull weak topics from Mistake Bank and Quiz & Tests into suggested revision tasks with explanation.
  9. **(P1)** Support opt-in task reminders controlled from Settings.
- **User Inputs:** Subjects/topics, exam date(s), available study hours per day, manual task details (title, date, start time, duration, priority), drag/reorder actions, reschedule approvals.
- **Expected Outputs:** Saved study plan, daily/weekly task calendar/list, conflict warnings, editable AI plan preview, completion updates fed to Dashboard.
- **UI Components:** View switcher (Daily/Weekly), Add Task form/drawer, Exam Dates strip, Task cards (checkbox, duration, priority badge, subject chip), AI Plan Generator modal/preview, Conflict alert banner, Overdue/Missed Task prompt bar.
- **Main Interactions:** Create task manually → persists & updates Dashboard; request AI weekly plan → preview & edit tasks → click *Confirm & Save Plan*; mark task done → updates completion metrics; detect overlap → warning modal allowing adjustment.
- **Data Stored:** `StudyPlan`, `StudyTask` (linked to `user_id`, `subject_id`, optional `topic_id`, due date/time, duration, priority, status, source: manual vs. AI-suggested).
- **States:**
  - *Empty:* Guide to add an exam date/availability or create the first manual task.
  - *Loading:* Skeleton rows during plan load; progress state with cancel option during AI plan generation.
  - *Success:* Confirmation toast on task save, completion, reorder, or AI plan commit.
  - *Error:* Retryable error on save/AI failure; invalid date/duration inline validation.
  - *Disabled/Limited:* Reminder toggles disabled with note until notification channel is configured (P1).
- **Privacy & Permissions:** Owner-only access; AI plan request sends only necessary study metadata (subjects, dates, durations), avoiding personal identifiers.
- **Acceptance Criteria:**
  - Student can create, edit, reorder, delete, and complete tasks in both Daily and Weekly views.
  - AI-generated weekly plans remain drafts until explicitly confirmed and saved.
  - Overlapping time slots trigger a visible warning.
  - Overdue tasks stay on their original date until the student approves rescheduling.
  - Task completions reflect accurately on Dashboard.

---

#### Module 3: Doubt Box (AI Tutor)
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | Doubt Box (AI Tutor) |
| **Priority** | **P0 — MVP** (text questions, structured explanations, conversation history, downstream actions); **P1** (image upload, PDF/doc upload, OCR preview/correction, optional voice input/TTS) |
| **Target User** | All student personas (A, B, C, D) |
| **Feature Purpose** | Help students genuinely understand academic questions through structured, level-appropriate, multi-language explanations. |
| **Problem It Solves** | Generic chatbots often return bare final answers, ignore grade/language level, lose conversation context, and fail to connect explanations to notes or practice. |
| **AI Capabilities** | Server-side LLM tutor behind a provider abstraction supporting English, Hindi, and Hinglish; structured pedagogical formatting; follow-up context; uncertainty disclosure; hint/guided mode; source-grounded vs. general-knowledge distinction; **(P1)** OCR extraction + document Q&A + voice/TTS subject to provider quality validation. |
| **Dependencies** | My Subjects & Syllabus, Student Profile (language & education level), Smart Notes, Flashcards, Quiz & Tests, My Study Library, Feedback & Usage tracking. |

- **Functional Requirements:**
  1. **(P0)** Accept typed academic questions with selectable or inferred subject/topic context (always editable by the student).
  2. **(P0)** Allow language selection per conversation/message: **English**, **Hindi**, or **Hinglish** (defaulting to Student Profile preference).
  3. **(P0)** Support **Explanation Mode** preference (e.g., *Hint / Guided Step-by-Step* vs. *Full Structured Explanation*) to encourage learning over copying.
  4. **(P0)** Return structured answers where appropriate: **Short Answer**, **Explanation**, **Step-by-Step Solution** (with intermediate steps and units for calculations), **Worked Example**, and **Quick Recap**.
  5. **(P0)** Support multi-turn follow-up questions inside a persistent conversation.
  6. **(P0)** Provide one-click actions on AI responses: *Copy*, *Save to Smart Notes* (preserving original question & subject/topic context), *Generate Flashcards*, and *Generate Quiz*.
  7. **(P0)** Maintain conversation history with search, rename, and delete controls.
  8. **(P0)** Provide feedback controls (*Helpful* / *Not Helpful*) and *Report Incorrect or Inappropriate Answer*.
  9. **(P0)** Enforce graceful loading, retry (without duplicating user messages), timeout, error, and usage-limit/rate-limit states.
  10. **(P0)** Display honest provenance badge distinguishing *General AI Explanation* from *Source-Grounded* content (never fabricate citations or textbook page numbers).
  11. **(P1)** Support image upload (textbook/handwritten photos) with validated file types/sizes, optional crop/rotate, and **mandatory editable OCR preview** before sending to the AI tutor.
  12. **(P1)** Support PDF/document upload for context-aware Q&A within configured size/page limits.
  13. **(P1)** Support voice input and spoken playback only after provider quality validation for English, Hindi, and Hinglish.
- **User Inputs:** Question text, subject/topic selector, language toggle, hint vs. full mode toggle, follow-up prompts, feedback/report forms, rename/delete actions; **(P1)** image/PDF files, OCR edits, crop/rotate controls, voice audio.
- **Expected Outputs:** Structured AI response with step-by-step reasoning, clear uncertainty/provenance label, saved conversation thread, downstream triggers (note, flashcard set, quiz).
- **UI Components:** Conversation sidebar (new chat, search, rename, delete), Context & Language bar, Structured Response card (collapsible sections), Action toolbar (*Copy*, *Save Note*, *Flashcards*, *Quiz*, *Thumbs Up/Down*, *Report*), Composer with submit/stop/retry states, **(P1)** Upload dropzone, OCR verification modal.
- **Main Interactions:** Ask question → AI streams or returns structured reply → ask follow-up → click *Save to Smart Notes* (opens pre-filled note confirmation) or *Generate Quiz/Flashcards* → report incorrect output if needed.
- **Data Stored:** `Conversation`, `Message` (role, content, structured blocks, provenance tag, optional attachment refs, usage metadata), `FeedbackReport`, `UsageRecord`.
- **States:**
  - *Empty:* Prompt starters tailored to student's subjects/language + clear disclaimer explaining AI tutor limits.
  - *Loading:* Typing/streaming indicator or skeleton block; submit disabled to prevent duplicate requests.
  - *Success:* Response rendered with action toolbar; subtle confirmation when saved to Notes or reported.
  - *Error:* Recoverable error card with *Retry* (idempotent—no duplicate message created) and specific rate-limit/quota messaging when capped.
  - *Disabled/Limited:* Image/PDF/Voice controls marked *Coming Soon (Phase 2)* if not yet enabled; never rendered as fake working buttons.
- **Privacy & Permissions:** API keys stay strictly server-side; conversations are private to owner; user messages are not logged verbatim in operational error logs unless consented/required for debugging; input/output moderation active for student safety.
- **Acceptance Criteria:**
  - Text doubt submits, returns a structured explanation in the chosen language, and persists in history.
  - Follow-up questions preserve prior conversation context.
  - Clicking *Save to Smart Notes* creates a linked note containing both question and explanation without retyping.
  - Simulated failure shows a retry message and does **not** duplicate the user's message.
  - No AI provider API key appears in browser network payloads or client bundles.
  - Student A cannot retrieve, rename, or delete Student B's conversations.

---

#### Module 4: Smart Notes
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | Smart Notes |
| **Priority** | **P0 — MVP** (CRUD, organization, save AI answers, search, AI summary); **P1** (export/print, richer uploaded-document summarization) |
| **Target User** | All student personas (A, B, C, D) |
| **Feature Purpose** | Store, structure, search, and summarize personal learning notes connected to doubts, visual tools, flashcards, and quizzes. |
| **Problem It Solves** | Explanations and study insights disappear into long chat histories or scattered notebooks instead of becoming reusable, searchable revision material. |
| **AI Capabilities** | **P0:** Generate concise summaries from selected note text or full notes. **P1:** Summarize supported uploaded document excerpts. Always editable before overwriting existing content. |
| **Dependencies** | Doubt Box, My Subjects & Syllabus, Flashcards, Quiz & Tests, My Study Library (**P1:** Mind Map, Root Tree, Storyteller, Compare & Glossary). |

- **Functional Requirements:**
  1. **(P0)** Create, view, edit, and delete notes (with delete confirmation / undo window where practical).
  2. **(P0)** Organize notes by subject, topic, folders, and custom tags.
  3. **(P0)** Accept saved AI answers directly from Doubt Box (preserving original question, subject/topic, language, and provenance tag).
  4. **(P0)** Provide full-text search across note titles and bodies, plus filter by subject, folder, and tag.
  5. **(P0)** Support basic rich text formatting: headings, bold/italic, bullet/numbered lists, code blocks, tables, and math notation rendering where appropriate.
  6. **(P0)** Generate an AI summary from selected text or an open note (presented as a preview or appended block—never silently overwriting student text).
  7. **(P0)** Trigger downstream actions directly from a note: *Generate Flashcards* and *Generate Quiz*.
  8. **(P0)** Display created and last-updated timestamps and source reference (e.g., *Saved from Doubt Box* or *Manual*).
  9. **(P1)** Export or print notes (clean print layout / document export format finalized during tech design).
- **User Inputs:** Title, body content, formatting actions, subject/topic/folder/tag metadata, search query, filter selections, AI summary trigger, save/delete confirmations.
- **Expected Outputs:** Saved searchable note, non-destructive summary block, linked flashcard set or quiz draft, updated Library reference.
- **UI Components:** Folder/Subject sidebar pane, Search & Filter bar, Note list cards (title, snippet, tags, timestamp), Rich Text Editor with formatting toolbar, Source Context banner, AI Summary drawer/panel, *Create Flashcards* / *Create Quiz* actions.
- **Main Interactions:** Create manual note → auto-save/explicit save indicator; edit saved AI note → updates timestamp; search keyword → filters matching notes; click *Summarize* → preview summary → *Insert* or *Copy*.
- **Data Stored:** `Note` (owner `user_id`, title, content, subject/topic refs, folder ref, tags, source reference/type, created/updated timestamps).
- **States:**
  - *Empty:* Prompt to create first note or save an answer from Doubt Box; filtered empty state with *Clear filters*.
  - *Loading:* List and editor skeletons.
  - *Success:* Clear *Saved* status indicator and toast on delete/export.
  - *Error:* Unsaved-changes protection + retryable save error so typed work is never silently lost.
  - *Disabled/Limited:* Export/print button marked *Coming Soon* until P1 if displayed.
- **Privacy & Permissions:** Strictly private to owner unless explicit sharing is introduced in a future release; AI summarization sends only selected text/note content to the server-side provider.
- **Acceptance Criteria:**
  - Notes can be created, edited, organized by subject/folder/tag, searched by title/content, and deleted.
  - Saving a Doubt Box answer retains original question and subject context.
  - AI summary never overwrites the original note body without user confirmation.
  - Notes are strictly isolated per authenticated user.

---

#### Module 5: Flashcards
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | Flashcards |
| **Priority** | **P0 — MVP** (manual CRUD, AI generation from topic/note/AI answer, flip review, confidence rating); **P1** (spaced repetition scheduling, daily review queue, import/export) |
| **Target User** | All student personas (A, B, C, D) |
| **Feature Purpose** | Reinforce active recall and memorization of key definitions, formulas, dates, and concepts. |
| **Problem It Solves** | Passive re-reading of notes creates an illusion of familiarity; students need quick active-recall cards generated effortlessly from what they just learned. |
| **AI Capabilities** | **P0:** Generate editable front/back flashcard drafts from a topic name, Smart Note, or Doubt Box answer (user reviews/edits before saving). |
| **Dependencies** | Doubt Box, Smart Notes, My Subjects & Syllabus, My Study Library (**P1:** Revision Center, Compare & Glossary). |

- **Functional Requirements:**
  1. **(P0)** Create, edit, and delete flashcard sets and individual front/back cards manually.
  2. **(P0)** Generate a draft flashcard set via AI from a topic, saved Smart Note, or Doubt Box answer; allow editing/deleting draft cards **before saving**.
  3. **(P0)** Interactive study view with smooth front/back card flip (click/tap and keyboard accessible).
  4. **(P0)** Confidence self-rating after flipping: **Again**, **Hard**, **Good**, **Easy**.
  5. **(P0)** Organize sets by subject and topic; show counts of total cards, reviewed cards, and due cards based on recorded reviews.
  6. **(P1)** Spaced repetition interval scheduling driven by student confidence ratings.
  7. **(P1)** Unified Daily Review Queue surfaced inside Flashcards and Revision Center.
  8. **(P1)** Import/export flashcard sets in documented open formats.
- **User Inputs:** Set title, subject/topic, manual front/back text, AI generation source/count/language, flip action, confidence rating buttons, card edits.
- **Expected Outputs:** Editable flashcard set, interactive review session summary (cards reviewed, ratings breakdown), updated card review status and due indicator.
- **UI Components:** Set Library grid, Set Editor table/cards, AI Card Generator modal with editable preview list, Study Deck view (progress bar, 3D/fade flip card respecting reduced-motion, 4-button rating bar), Session Complete summary.
- **Main Interactions:** Open set → click *Study* → flip card (`Space`/`Enter`/tap) → select *Again / Hard / Good / Easy* → advances to next card → saves review state; generate from note → review draft → *Save Set*.
- **Data Stored:** `FlashcardSet`, `Flashcard` (set_id, front, back, review_status, confidence history, last_reviewed_at, due_at, source_reference).
- **States:**
  - *Empty:* Prompt to create a set manually or generate from a Note / Doubt Box answer.
  - *Loading:* Skeleton deck grid; generation spinner with progress message.
  - *Success:* Session summary showing *actual* cards reviewed and rating counts.
  - *Error:* Graceful AI generation failure with retry; save error preserving unsaved card edits.
- **Privacy & Permissions:** Owner-only private sets; source content sent to AI only upon explicit student action.
- **Acceptance Criteria:**
  - Student can create, edit, delete, and review a flashcard set end to end.
  - AI-generated cards appear in an editable preview before committing to the database.
  - Rating cards updates persisted review status and counts reflected in the set view.
  - Keyboard-only navigation can flip and rate cards.

---

#### Module 6: Quiz & Tests
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | Quiz & Tests |
| **Priority** | **P0 — MVP** (topic MCQs, server-side scoring, explanations, attempt history, retries, question reporting) |
| **Target User** | All student personas (A, B, C, D) |
| **Feature Purpose** | Provide low-friction active practice with trustworthy server-side grading and immediate conceptual explanations. |
| **Problem It Solves** | Students need structured practice checks tied directly to their doubts/notes, with clear explanations and reliable capture of wrong answers—not unverified client-side quizzes. |
| **AI Capabilities** | **P0:** Generate topic-, note-, or doubt-based MCQs matching requested difficulty, language, and question count. Generated questions must pass basic structural validation (one unambiguous answer, non-duplicate options, explanation consistent with answer key). Future releases may expand question types beyond MCQ. |
| **Dependencies** | My Subjects & Syllabus, Doubt Box, Smart Notes, Mistake Bank, Dashboard (**P1:** Revision Center, Progress & Analytics). |

- **Functional Requirements:**
  1. **(P0)** Configure and generate a quiz by selecting **subject**, **topic** (or source note/AI answer/mistake set), **difficulty**, **language**, and **question count**.
  2. **(P0)** Support **Multiple Choice Questions (MCQ)** first; structure the schema so short-answer/other types can follow cleanly.
  3. **(P0)** Present clear question navigation (one question at a time with jump navigator or clear question list view).
  4. **(P0)** Allow answer selection, change before submission, and explicit submission confirmation (warning if unanswered questions remain).
  5. **(P0)** **Calculate scores strictly on the server** from the stored answer key—never transmit the answer key before submission or trust client-computed scores.
  6. **(P0)** Display final score, breakdown of correct/incorrect/unanswered, selected answer vs. correct answer, and explanation for every question after submission.
  7. **(P0)** Persist each submitted attempt **once** (idempotent submission) in Attempt History.
  8. **(P0)** Automatically record incorrect answers from submitted attempts into **Mistake Bank** (and never auto-add correctly answered items).
  9. **(P0)** Allow retrying with a **new generated question set** on the same topic or retaking a previous quiz.
  10. **(P0)** Provide *Report Question / Report Answer* action on any question post-submission (or during review) to flag ambiguities or wrong keys.
- **User Inputs:** Quiz config (subject, topic/source, difficulty, count, language), answer selections, submit confirmation, retry trigger, question report text.
- **Expected Outputs:** Quiz question set (without exposed answer key during active attempt), evaluated attempt record, score summary, per-question explanations, synced Mistake Bank entries.
- **UI Components:** Quiz Setup form, Quiz Runner (progress indicator, question card, option buttons, question number navigator, submit dialog), Results & Explanations view, Attempt History table, Report Issue modal.
- **Main Interactions:** Configure quiz → generate → answer questions → submit → server grades & writes Mistake Bank entries → inspect explanations → click *Review Mistakes in Mistake Bank* or *Try New Set*.
- **Data Stored:** `Quiz`, `Question` (prompt, options, `correct_answer`, explanation, validation metadata), `QuizAttempt` (server score, started_at, submitted_at, idempotency token), `AttemptAnswer`, `FeedbackReport`.
- **States:**
  - *Empty:* Prompt to launch first quiz or generate from a Smart Note / Doubt Box answer.
  - *Loading:* Skeleton during generation with clear status text (avoid double-click duplicate generation).
  - *Success:* Score summary + clear per-question feedback (using icon + text labels, not colour alone).
  - *Error:* Recoverable generation/submission error retaining selected answers locally until retry succeeds.
  - *Disabled/Limited:* Answer key hidden until submission; non-MCQ types clearly excluded from MVP picker.
- **Privacy & Permissions:** Owner-only quizzes/attempts; answer keys withheld from client responses until attempt submission is finalized server-side.
- **Acceptance Criteria:**
  - Quiz can be generated, taken, submitted, and reviewed with explanations.
  - Score is computed server-side from the stored answer key; inspecting pre-submission client responses does not reveal answers.
  - Double-clicking *Submit* saves exactly **one** attempt.
  - Wrong answers appear automatically in Mistake Bank; correct answers do not.

---

#### Module 7: Mistake Bank
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | Mistake Bank |
| **Priority** | **P0 — MVP** |
| **Target User** | All student personas (A, B, C, D) |
| **Feature Purpose** | Capture incorrect answers systematically and turn them into focused, repeatable revision. |
| **Problem It Solves** | Students finish a quiz, glance at the score, and immediately forget the specific misconceptions that caused errors. |
| **AI Capabilities** | Optional trigger to explain a mistake differently via Doubt Box or generate a targeted revision quiz from filtered mistakes. |
| **Dependencies** | Quiz & Tests, Dashboard, Doubt Box (**P1:** Revision Center, Mock Exams, Progress & Analytics). |

- **Functional Requirements:**
  1. **(P0)** Automatically ingest incorrect answers from submitted Quiz & Tests attempts (**never** add correctly answered questions automatically).
  2. **(P0)** Store and display subject, topic, question prompt, student's wrong answer, correct answer, explanation, and date captured.
  3. **(P0)** Allow manual addition of a mistake (e.g., an error from a textbook/school test), manual removal, and marking items as *Needs Review* / *Reviewed* / *Resolved*.
  4. **(P0)** Filter and sort by subject, topic, status, and date.
  5. **(P0)** Support retrying an individual mistake or generating a targeted revision quiz from selected/filtered mistakes.
  6. **(P0)** Update mistake status based on retry outcome (e.g., prompt to mark resolved when answered correctly on retry).
  7. **(P0)** Display *Repeated Mistake* indicator **only** when multiple recorded attempts actually support that count.
  8. **(P0)** Removing an item from Mistake Bank must **not** delete the underlying historical quiz attempt.
- **User Inputs:** Filter/sort controls, manual mistake form, status toggles, delete/remove confirmation, *Retry Question* / *Start Revision Quiz* actions, *Ask Doubt Box Why* trigger.
- **Expected Outputs:** Organized mistake queue, retry evaluation result, updated status, revision quiz draft.
- **UI Components:** Summary bar (real counts: Open / Reviewed / Repeated), Filter controls, Mistake cards (collapsed preview + expanded comparison: *Your Answer* vs. *Correct Answer* + *Explanation*), Manual Add modal, *Generate Revision Quiz* CTA.
- **Main Interactions:** Filter by subject → retry mistake → answer correctly → status updates; click *Ask in Doubt Box* → opens pre-filled contextual doubt; remove mistake → original quiz attempt remains intact.
- **Data Stored:** `Mistake` (`user_id`, optional `attempt_answer_id` or manual flag, subject/topic refs, question snapshot, student answer, correct answer, explanation, repeat_count derived from attempts, review_status, retry history).
- **States:**
  - *Empty:* Encouraging empty state (*"No recorded mistakes yet—complete a quiz or add one manually"*), never suggesting mastery automatically.
  - *Loading:* Card skeleton list.
  - *Success:* Status update confirmation and retry feedback banner.
  - *Error:* Retryable failure notification on status update or deletion.
- **Privacy & Permissions:** Owner-only private record; removing a mistake preserves auditability of the student's original quiz attempt history.
- **Acceptance Criteria:**
  - Incorrect answers from a submitted quiz automatically appear in Mistake Bank.
  - Correctly answered questions never appear automatically in Mistake Bank.
  - Deleting a Mistake Bank entry leaves the original `QuizAttempt` intact.
  - Repeated-mistake count appears only when ≥ 2 recorded attempts show the mistake.
  - Retrying a mistake updates its status based on the retry result.

---

### 10.2 Learn Visually Modules

#### Module 8: Game Studio
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | Game Studio |
| **Priority** | **P2 — Phase 3 (Could Have)** |
| **Target User** | Primarily Personas A and B (also useful for vocabulary/terminology drills in C and D) |
| **Feature Purpose** | Reinforce recall and classification through small, structured, age-appropriate educational mini-games. |
| **Problem It Solves** | Repetitive revision can feel monotonous; lightweight interactive templates offer active engagement without distracting gimmicks. |
| **AI Capabilities** | Generate structured game payloads conforming to predefined, validated templates (match pairs, word puzzles, concept sorting, quick timed/untimed quiz challenges). **No unrestricted AI game engine.** |
| **Dependencies** | My Subjects & Syllabus, Smart Notes, Flashcards, My Study Library. |

- **Functional Requirements:**
  1. Offer a curated set of reusable game templates: **Match Pairs**, **Word/Term Puzzle**, **Concept Sorting**, and **Quick Recall Challenge**.
  2. Allow student to choose topic (or saved note/flashcard set), difficulty, and language.
  3. Clearly state the **learning objective** before each game starts.
  4. Record real score, accuracy, and completion status for the individual student.
  5. Keep all games age-appropriate and **exclude public leaderboards or competitive social rankings** in initial scope.
- **User Inputs:** Template selection, topic/source input, difficulty, language, in-game interactions (drag/tap/match/sort), replay/exit.
- **Expected Outputs:** Interactive validated game round, learning-objective header, post-game score and concept recap.
- **UI Components:** Template gallery, Setup drawer, Template game canvas (accessible keyboard fallback required for drag-and-drop), Learning Objective card, Completion Summary card.
- **Main Interactions:** Pick template & topic → review objective → play round → see score & explanations of missed pairs → optionally replay or save to library.
- **Data Stored:** `GameSession` (`user_id`, template_type, subject/topic ref, payload, score, completed_at, learning_objective).
- **States:**
  - *Empty:* Template gallery with *Coming Soon* badge until Phase 3; empty history note.
  - *Loading:* Generation loader with cancel option.
  - *Success:* Completion summary with exact concepts matched/missed.
  - *Error:* Invalid generated payload fallback (re-prompt/retry, never render broken game board).
- **Privacy & Permissions:** Owner-only private scores; zero public profiles or cross-user rankings.
- **Acceptance Criteria:**
  - Only predefined validated templates run; generated data matches template schema before rendering.
  - Learning objective is visible before play begins.
  - Completion and score persist accurately without exposing public leaderboards.
  - Matching/sorting interactions work via keyboard as well as pointer/touch.

---

#### Module 9: Storyteller
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | Storyteller |
| **Priority** | **P2 — Phase 3** *(eligible for early P1 pilot if capacity permits; v1.0 listed P1/P2—resolved in Changelog)* |
| **Target User** | Personas A, B, and D (especially learners who grasp abstract ideas through analogy and narrative) |
| **Feature Purpose** | Explain difficult academic concepts through engaging, structured educational narratives. |
| **Problem It Solves** | Abstract textbook definitions in science, math, economics, or humanities can feel disconnected from intuition and everyday experience. |
| **AI Capabilities** | Generate a structured educational story tailored to level, language, and length, highlighting embedded academic concepts and producing a factual recap + optional mini-quiz. |
| **Dependencies** | My Subjects & Syllabus, Smart Notes, Quiz & Tests, My Study Library. |

- **Functional Requirements:**
  1. Accept topic, subject, class/education level, preferred language (English/Hindi/Hinglish), and story length (short/medium/long).
  2. Generate a structured narrative broken into clear readable sections.
  3. Visually highlight **core concepts taught** within or alongside the story.
  4. Append a **Factual Recap** separating the actual syllabus concept from the storytelling wrapper.
  5. Offer an optional *Check Understanding Quiz* and *Save to Smart Notes / Study Library*.
  6. **Explicitly label fictional analogies and invented narratives** so students never mistake fictional characters/events for historical or scientific fact.
- **User Inputs:** Topic, subject, level, language, length selector, optional quiz start, save/edit actions.
- **Expected Outputs:** Labeled narrative with concept callouts, factual recap, optional quiz link, saved library item.
- **UI Components:** Story Generator form, Prominent *Fictional Analogy* disclaimer badge, Reading view with highlighted concept chips, Concept Recap panel, Action bar (*Save to Notes*, *Quiz Me*, *Report Issue*).
- **Main Interactions:** Configure topic & language → generate → read story & inspect concept callouts → save recap to Smart Notes or start optional quiz.
- **Data Stored:** `StoryEntry` (or `LibraryItem` subtype with `user_id`, topic, subject, language, body, concept_highlights, recap, fictional_label, timestamps).
- **States:**
  - *Empty:* Prompt with example academic themes (labeled clearly as examples).
  - *Loading:* Structured reading skeleton during generation.
  - *Success:* Rendered story with recap and save confirmation.
  - *Error:* Retryable error on timeout/moderation refusal without crashing.
- **Privacy & Permissions:** Owner-only saved stories; content moderation enforced to keep stories strictly age-appropriate.
- **Acceptance Criteria:**
  - Every generated fictional narrative displays a visible fictional-analogy label distinct from factual recap.
  - Output highlights key academic concepts and allows saving to Smart Notes / Study Library.
  - Optional quiz button launches a valid quiz for the topic without losing the saved story.

---

#### Module 10: Photo Essay
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | Photo Essay |
| **Priority** | **P2 — Phase 3 (Could Have)** |
| **Target User** | All student personas, especially visual learners exploring geography, history, biology, or design topics |
| **Feature Purpose** | Turn an academic topic into an editable sequence of visual slides/sections with captions and learning takeaways. |
| **Problem It Solves** | Dense text paragraphs make sequential processes, timelines, and visual phenomena harder to memorize. |
| **AI Capabilities** | Generate structured section outlines, concise captions, and visual prompt/sourcing suggestions. Generate illustrations or source imagery **only** where an approved provider, licensing terms, and content rights permit. |
| **Dependencies** | My Subjects & Syllabus, My Study Library, Smart Notes. |

- **Functional Requirements:**
  1. Generate a structured sequence of sections (e.g., title, caption, key takeaway, and visual suggestion/asset per panel).
  2. Allow the student to **edit text**, **add/remove panels**, and **reorder sections**.
  3. **Clearly label AI-generated illustrations versus real documentary photographs** on every visual panel.
  4. If image generation/sourcing is unavailable or unapproved, render clean structured visual cards with text descriptions/alt-text placeholders—never pretend fake images are real photographs.
  5. Save completed Photo Essays to My Study Library; support export when implemented.
- **User Inputs:** Topic, subject, preferred language, panel count, text edits, reorder actions, save/delete.
- **Expected Outputs:** Editable sequential visual essay with alt-text/captions, provenance badges, and saved Library item.
- **UI Components:** Topic Setup bar, Editable Panel Sequence (cards with image/visual slot, provenance label, caption editor, reorder controls), Preview Slideshow mode, Save/Export toolbar.
- **Main Interactions:** Generate sequence → edit captions & reorder → inspect provenance labels → toggle preview mode → save to Study Library.
- **Data Stored:** `PhotoEssay` / `LibraryItem` (`user_id`, title, subject/topic ref, ordered panels array with caption, visual_ref, provenance_type: `ai_illustration` / `sourced_photo` / `text_placeholder`, alt_text, license/attribution metadata where sourced).
- **States:**
  - *Empty:* Prompt explaining Photo Essay + *Coming Soon* indicator prior to Phase 3.
  - *Loading:* Panel-by-panel progress indicator.
  - *Success:* Saved confirmation in Study Library.
  - *Error:* Partial image failure gracefully degrades panel to alt-text placeholder with *Retry visual* action.
- **Privacy & Permissions:** Owner-only essays; copyright/licensing checks mandatory before displaying sourced imagery; no scraping of protected photo banks.
- **Acceptance Criteria:**
  - Student can edit captions and reorder sections and save the updated sequence.
  - Every generated illustration is visibly labeled distinct from real documentary photography.
  - Every visual panel includes meaningful text alternatives (alt text/caption).

---

#### Module 11: Mind Map
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | Mind Map |
| **Priority** | **P1 — Phase 2 (Should Have)**; **P2** (image/PDF export) |
| **Target User** | All student personas (A, B, C, D) |
| **Feature Purpose** | Visualize relationships between a central topic, major branches, and connected subtopics. |
| **Problem It Solves** | Linear notes obscure how concepts connect, branch, and depend on one another during revision. |
| **AI Capabilities** | **P1:** Generate an editable structured hierarchy (central node, branches, subtopics) from a topic or Smart Note. |
| **Dependencies** | My Subjects & Syllabus, Smart Notes, My Study Library (**P1/P2:** Quiz & Tests integration). |

- **Functional Requirements:**
  1. **(P1)** Generate a central topic node with connected branches and subtopics from a topic prompt or saved Smart Note.
  2. **(P1)** Expand and collapse branches interactively.
  3. **(P1)** Edit node labels, add child/sibling nodes, delete nodes, and add short notes per node.
  4. **(P1)** Provide an accessible **Text Outline View** fallback synchronized with the visual map (essential for screen readers and small mobile screens).
  5. **(P1)** Save maps to My Study Library and reopen/edit them later.
  6. **(P1)** Support *Save Outline to Smart Notes* and *Generate Quiz from Topic*.
  7. **(P2)** Export mind map to downloadable image/document formats.
- **User Inputs:** Topic or source note, language, node edits, add/delete/expand/collapse interactions, view mode toggle (Visual Canvas vs. Text Outline), save.
- **Expected Outputs:** Interactive branching diagram + synced hierarchical text outline, saved `MindMap` record in Library.
- **UI Components:** View toggle (Map / Outline), Zoom/Pan canvas controls, Node editor popover, Add/Delete/Collapse buttons, Save & *Send to Notes* toolbar.
- **Main Interactions:** Generate map → collapse/expand branches → edit node text → switch to Text Outline on mobile → save to Study Library.
- **Data Stored:** `MindMap` (`user_id`, title, subject/topic ref, structured nodes/edges JSON with parent relationships, timestamps).
- **States:**
  - *Empty:* Prompt to enter a central topic or generate from a Smart Note.
  - *Loading:* Generation skeleton card showing progress.
  - *Success:* Auto/manual save confirmation.
  - *Error:* Invalid tree fallback or retryable save/generation error without discarding edits.
- **Privacy & Permissions:** Owner-only maps; source notes sent to AI only on explicit user trigger.
- **Acceptance Criteria:**
  - Student can generate a map, expand/collapse branches, edit/add/remove nodes, and reopen saved edits.
  - Text Outline view mirrors all visual nodes and works on mobile and via keyboard-only navigation.
  - Saved maps appear in My Study Library and can be deleted cleanly.

---

#### Module 12: Root Tree
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | Root Tree |
| **Priority** | **P1 — Phase 2 (Should Have)** |
| **Target User** | All student personas, especially B (layered exam prep), C (complex courses), and D (custom curricula) |
| **Feature Purpose** | Display a structured subject → chapter → topic → subtopic dependency tree showing prerequisites and student-tracked progress. |
| **Problem It Solves** | Students often attempt advanced chapters without realizing which foundational prerequisite topics they skipped. |
| **AI Capabilities** | **P1:** Suggest draft prerequisite links and subtopic breakdowns for user-defined topics (explicitly labeled as *AI-suggested / unverified* unless backed by verified curriculum data). |
| **Dependencies** | My Subjects & Syllabus, Smart Notes, Quiz & Tests, My Study Library. |

- **Functional Requirements:**
  1. **(P1)** Display expandable/collapsible hierarchy: **Subject → Chapter → Topic → Subtopic**.
  2. **(P1)** Display prerequisite and related-topic links where available.
  3. **(P1)** Allow student to mark each topic status: *Not Started*, *Learning*, *Practising*, or *Completed*—driven strictly by explicit user actions (never fabricated automatically).
  4. **(P1)** Support adding, editing, and removing **custom topics** for unsupported or custom curricula.
  5. **(P1)** Clearly show **curriculum verification status** (`verified`, `partially mapped`, `user-defined`, or `not yet available`). Never claim official board mapping unless verified.
  6. **(P1)** Provide quick links from any topic node to *Ask in Doubt Box*, *Open Notes*, or *Take Topic Quiz*.
- **User Inputs:** Subject selector, expand/collapse clicks, status changes, custom topic creation/editing, prerequisite link selection.
- **Expected Outputs:** Interactive dependency tree, clear verification badge, updated topic status counters, direct links to learning tools.
- **UI Components:** Subject & Coverage Banner, Collapsible Tree rows (depth indicators, status pills with icon + text), Prerequisite link tags, Node Detail drawer (quick actions + notes), Add Custom Topic modal.
- **Main Interactions:** Select subject → expand chapter → inspect prerequisite → click prerequisite to jump there → mark status *Learning* → launch topic quiz.
- **Data Stored:** `Topic` hierarchy (`subject_id`, `parent_topic_id`, `prerequisite_topic_ids`, `source_status`, `user_topic_status`, `user_id` for custom topics).
- **States:**
  - *Empty:* Guide to select/add subjects or create a custom topic tree.
  - *Loading:* Tree row skeletons.
  - *Success:* Inline status update confirmation.
  - *Error:* Retryable error when updating status or loading topics.
- **Privacy & Permissions:** Custom topics are private to the owner; shared curriculum definitions (once verified) are read-only reference records.
- **Acceptance Criteria:**
  - Hierarchy expands/collapses cleanly across all four levels on desktop and mobile.
  - Topic status persists across reloads and changes only via explicit student action.
  - Custom topics can be added for any curriculum.
  - Unverified/AI-suggested trees never display a *Verified Official Syllabus* label.

---
### 10.3 Exam Preparation Modules

#### Module 13: Answer Checker
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | Answer Checker |
| **Priority** | **P1 — Phase 2 (Should Have)** |
| **Target User** | Personas B (board/long-answer practice), C (university descriptive answers), and A (school structured writing) |
| **Feature Purpose** | Give formative, structured feedback on written student answers to improve clarity, completeness, and key concept coverage. |
| **Problem It Solves** | MCQs alone do not prepare students for descriptive school, board, or university exams where structure, terminology, and missing key points matter. |
| **AI Capabilities** | **P1:** Evaluate relevance, key concepts covered, missing concepts, completeness, clarity, and language quality. Provide an **estimated score only when both a rubric and mark allocation are supplied** by the student or verified template. |
| **Dependencies** | My Subjects & Syllabus, Smart Notes, Revision Center, Doubt Box (optional upload handling via Phase 2 Document Processing). |

- **Functional Requirements:**
  1. **(P1)** Accept the question prompt, the student's written answer (text first; validated image/document upload only when Phase 2 OCR is enabled with editable text preview), subject, academic level, language, and **optional** marking rubric + max marks.
  2. **(P1)** Evaluate and display structured feedback across: **Relevance**, **Key Points Covered**, **Missing Concepts**, **Completeness**, **Clarity & Structure**, and **Language Suggestions**.
  3. **(P1)** Display an **estimated mark range/score ONLY when the student supplies a rubric and mark allocation**; otherwise omit numeric scores and show qualitative formative feedback.
  4. **(P1)** Always display a prominent disclaimer: *AI feedback is formative practice guidance—not an official mark, board evaluation, or teacher decision.*
  5. **(P1)** Provide actionable improvement suggestions and allow **edit & resubmit** while preserving prior draft comparison.
  6. **(P1)** Allow saving the improved answer + feedback to **Smart Notes** or sending weak concepts to **Revision Center** / **Doubt Box**.
- **User Inputs:** Question text, student answer text (or P1 OCR-verified upload), subject, level, language, optional rubric & max marks, revision edits, resubmit trigger.
- **Expected Outputs:** Formative evaluation report, missing-concept checklist, optional rubric-based estimate, draft comparison, save-to-notes action.
- **UI Components:** Question & Answer split form, Optional Rubric accordion, Prominent *Not an Official Mark* disclaimer banner, Structured Feedback cards (Strengths, Missing Points, Improvements), Edit & Resubmit panel, History diff toggle.
- **Main Interactions:** Paste question & answer → optionally add rubric/marks → submit → review missing concepts → edit answer → resubmit to check updated feedback → save improved version to Smart Notes.
- **Data Stored:** `AnswerEvaluation` (`user_id`, question_text, subject/topic ref, answer_draft, version_number, rubric_text, max_marks, feedback_json, estimated_score_nullable, created_at).
- **States:**
  - *Empty:* Prompt explaining formative checking + clear disclaimer.
  - *Loading:* Structured progress skeleton during evaluation.
  - *Success:* Feedback report displayed with *Edit & Resubmit* and *Save Improved Answer* options.
  - *Error:* Timeout/moderation/retryable failure retaining the student's typed answer safely.
  - *Disabled/Limited:* Numeric score widget hidden when no rubric/mark allocation is provided; upload option gated until OCR is live.
- **Privacy & Permissions:** Owner-only answers and drafts; content never shared publicly or used to grade students officially.
- **Acceptance Criteria:**
  - Submitting an answer *without* a rubric returns structured qualitative feedback and **no** invented numeric mark.
  - Submitting an answer *with* a rubric and mark allocation displays an estimated score clearly labeled as non-official.
  - Prominent non-official disclaimer is always visible above or beside the feedback.
  - Student can edit and resubmit without losing the original draft.

---

#### Module 14: Compare & Glossary
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | Compare & Glossary |
| **Priority** | **P1 — Phase 2 (Should Have)** |
| **Target User** | All student personas, especially B (distinguishing similar exam terms) and C (university terminology) |
| **Feature Purpose** | Clarify confusing concept pairs through side-by-side comparisons and build a searchable, subject-aware personal glossary. |
| **Problem It Solves** | Students frequently mix up closely related terms (e.g., mitosis vs. meiosis, velocity vs. speed) and scatter definitions across notes. |
| **AI Capabilities** | **P1:** Generate structured comparison tables (definitions, similarities, differences, examples) and concise subject-aware glossary definitions in English, Hindi, or Hinglish (where quality permits). |
| **Dependencies** | My Subjects & Syllabus, Smart Notes, Flashcards, My Study Library. |

- **Functional Requirements:**
  1. **(P1)** **Compare Mode:** Input two concepts + optional subject/level/language; generate a structured table showing **Definitions**, **Similarities**, **Key Differences** (by comparison criteria), and **Examples**.
  2. **(P1)** **Glossary Mode:** Look up or manually add subject-aware terms and definitions; search, filter by subject/letter, edit, and delete personal glossary entries.
  3. **(P1)** Support English, Hindi, and Hinglish explanations where language quality validation passes.
  4. **(P1)** Provide explicit actions to **Save Comparison to Smart Notes** and **Convert Term/Comparison to Flashcards**.
  5. **(P1)** Clearly flag AI-generated entries as general explanations vs. user-verified edits.
- **User Inputs:** Concept A & Concept B (Compare), term query or manual definition (Glossary), subject/language selector, save/edit/delete actions.
- **Expected Outputs:** Responsive side-by-side comparison table (stacked cards on small screens), editable glossary entry list, linked Note or Flashcard set.
- **UI Components:** Mode tabs (*Compare Two Concepts* / *Glossary*), Concept input bar, Structured comparison table, Glossary search & subject chips, Term detail drawer, *Save to Notes* / *Add to Flashcards* buttons.
- **Main Interactions:** Enter two terms → generate comparison → save to Notes or Flashcards; look up term → edit phrasing → add to personal glossary.
- **Data Stored:** `GlossaryEntry` (`user_id`, term, subject/topic ref, language, definition, example, source_type), `ConceptComparison` (`user_id`, concept_a, concept_b, subject/topic ref, table_json, timestamps).
- **States:**
  - *Empty:* Helpful prompts for Compare and Glossary modes.
  - *Loading:* Table/card skeletons.
  - *Success:* Confirmation toast when saved to Notes, Glossary, or Flashcards.
  - *Error:* Retryable generation error; warning if comparing identical/ambiguous terms.
- **Privacy & Permissions:** Owner-only personal glossary and saved comparisons.
- **Acceptance Criteria:**
  - Comparison outputs structured definitions, similarities, differences, and examples in a responsive layout.
  - Glossary entries support create, edit, search, subject filter, and delete.
  - Users can save any comparison or glossary term to Smart Notes or Flashcards in one action.

---

#### Module 15: Mock Exams
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | Mock Exams |
| **Priority** | **P1 — Phase 2 (Should Have)** *(v1.0 §7.15 vs §16 conflict resolved; see Changelog)* |
| **Target User** | Personas B (board & entrance practice), C (semester exams), and D (self-assessment) |
| **Feature Purpose** | Simulate realistic, timed exam conditions to build pacing, stamina, and review discipline. |
| **Problem It Solves** | Untimed topic quizzes do not prepare students for time pressure, question-skipping strategy, or end-of-exam review. |
| **AI Capabilities** | **P1:** Assemble timed MCQ exam papers for selected subject/topics/duration/difficulty (validated answer keys stored strictly server-side). Exam-specific official formats may **only** be applied when verified or explicitly configured by the student. |
| **Dependencies** | Quiz & Tests (shared question/scoring engine), My Subjects & Syllabus, Mistake Bank, Progress & Analytics. |

- **Functional Requirements:**
  1. **(P1)** Configure subject, covered topics, duration (minutes), question count, difficulty, and optional negative-marking/user-defined scheme.
  2. **(P1)** Display a reliable **countdown timer** (server-anchored expiry where feasible), question palette, and status legend (*Answered*, *Unanswered*, *Marked for Review*, *Current*) using icon/pattern + text labels, not colour alone.
  3. **(P1)** Support **Mark for Review**, next/previous, and direct question jump navigation.
  4. **(P1)** Require explicit **Submit Confirmation** dialog showing answered/unanswered/review counts.
  5. **(P1)** **Auto-submit** when the timer reaches zero, displaying a clear expiry notice and persisting the attempt.
  6. **(P1)** Evaluate scores strictly server-side, show section/topic results and explanations post-submission, and ingest wrong answers into **Mistake Bank**.
  7. **(P1)** Store every completed attempt in exam history for honest trend comparison.
  8. **(P1)** Never label a generated mock paper as an *official board/entrance exam paper* or claim official format compliance unless verified.
- **User Inputs:** Exam configuration, answer selections, mark-for-review toggles, navigation jumps, manual submit confirmation.
- **Expected Outputs:** Timed exam session, auto/manual submission notice, server-graded scorecard, per-question explanations, Mistake Bank entries.
- **UI Components:** Exam Configurator, Distraction-reduced Exam Runner (top timer bar, question canvas, right/drawer question palette), Submit Summary modal, Auto-Submit notice, Scorecard & Review screen.
- **Main Interactions:** Configure → start exam → navigate & mark for review → timer expires OR student confirms submit → review explanations → jump to Mistake Bank.
- **Data Stored:** `MockExamSession` / `Quiz` (mode = `mock_exam`, duration, marking scheme, started_at, expires_at, submitted_at, auto_submitted flag), `Question`, `QuizAttempt`, `AttemptAnswer`.
- **States:**
  - *Empty:* Prompt to configure first timed mock exam with clear notice that formats are user-configured unless verified.
  - *Loading:* Exam generation skeleton before timer starts (timer **must not** begin before paper loads).
  - *Success:* Complete scorecard with honest topic breakdown and time spent.
  - *Error:* Network drop retains selected answers in local session buffer and warns student before retrying submission; resume support if page refreshes before expiry.
  - *Disabled/Limited:* Timer warning state at configured thresholds (e.g., 5 min left); answers locked after expiry.
- **Privacy & Permissions:** Owner-only attempts; answer keys withheld until final submission.
- **Acceptance Criteria:**
  - Countdown timer starts only after questions finish loading and auto-submits with clear notice upon expiry.
  - Mark-for-review status is visible in both palette and submit confirmation modal.
  - Scores match server-stored answer keys and incorrect answers populate Mistake Bank.
  - Mock exams are never falsely labeled as official board papers.

---

#### Module 16: Previous Year Papers
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | Previous Year Papers |
| **Priority** | **P2 — Phase 3 (Could Have)** |
| **Target User** | Personas B (board/exam prep), C (university semester papers), and D (NIOS/state-board prep) |
| **Feature Purpose** | Organize, practise, and review past examination papers that the student has legal rights to use. |
| **Problem It Solves** | Students store loose PDFs across downloads and messaging apps with no way to organize by year/subject or track practice attempts. |
| **AI Capabilities** | **P2:** Optional extraction/question indexing of user-uploaded papers (with user review for extraction errors) and AI explanations of practice attempts—clearly distinguished from official answer keys. |
| **Dependencies** | File Upload & Document Processing, My Subjects & Syllabus, My Study Library, Quiz & Tests / Mock Exams, Mistake Bank. |

- **Functional Requirements:**
  1. **(P2)** Allow students to upload past papers they have rights/permission to use (with mandatory rights confirmation checkbox).
  2. **(P2)** Organize papers by **board/curriculum/course**, **subject**, **year**, and **exam/semester**.
  3. **(P2)** Display explicit **source/provenance**, **year**, and verification status; **do not label a paper "Official"** unless its source is verified.
  4. **(P2)** Provide a structured Practice View (side-by-side paper viewer + answer entry/timer where supported) and Answer Review view.
  5. **(P2)** Enforce strict copyright and licensing controls: **do not scrape or redistribute copyrighted papers without permission**.
  6. **(P2)** Support deletion of uploaded papers and associated private files.
- **User Inputs:** File upload + rights attestation, metadata (board/course, subject, year, exam name, source), filter/search queries, practice notes/answers, delete.
- **Expected Outputs:** Organized private past-paper repository, provenance labels, viewable/practicable paper reader, optional recorded attempt.
- **UI Components:** Upload & Rights Attestation modal, Metadata Filter bar, Paper Library cards (provenance badge, year, file status), Split Practice Viewer, Processing status badge.
- **Main Interactions:** Upload paper → confirm rights & fill metadata → wait for validated storage/processing → open in Practice View → save progress/delete when no longer needed.
- **Data Stored:** `PastPaper` (`user_id`, board/course, subject, year, exam_label, source_provenance, is_verified_official, storage_reference, processing_status, copyright_attestation_at).
- **States:**
  - *Empty:* Prompt explaining user-uploaded private repository + *Coming Soon (Phase 3)* badge before launch.
  - *Loading:* Upload progress & processing status indicator.
  - *Success:* Paper listed with verified/user-uploaded badge.
  - *Error:* Unsupported file type/size rejection, upload failure, or extraction warning.
  - *Disabled/Limited:* Public/shared catalog disabled unless properly licensed; AI explanations labeled *Unofficial AI Guidance*.
- **Privacy & Permissions:** Strictly private per uploading user; short-lived signed access URLs for private object storage; takedown workflow for licensed content if a shared catalog is ever added.
- **Acceptance Criteria:**
  - Uploads reject disallowed file types and oversized files.
  - User-uploaded papers never auto-display an *Official* badge.
  - Papers are isolated per user and cannot be accessed via another student's credentials or guessable URLs.

---

#### Module 17: Revision Center
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | Revision Center |
| **Priority** | **P1 — Phase 2 (Should Have)** |
| **Target User** | All student personas (A, B, C, D) |
| **Feature Purpose** | Aggregate everything that genuinely needs revision into one calm, prioritized, explainable queue. |
| **Problem It Solves** | When exams approach, students do not know whether to review flashcards, mistakes, weak quiz topics, or overdue planner tasks first. |
| **AI Capabilities** | **P1:** Transparent rule-based/assisted prioritization citing *exact recorded triggers* (e.g., due flashcard count, repeated mistakes, recent low quiz accuracy, upcoming exam date). Must avoid unsupported claims of mastery. |
| **Dependencies** | Flashcards, Mistake Bank, Quiz & Tests, Study Planner, My Subjects & Syllabus, Dashboard. |

- **Functional Requirements:**
  1. **(P1)** Combine real pending items from four sources: **due flashcards**, **open Mistake Bank items**, **weak quiz topics** (only when minimum attempt data exists), and **upcoming/overdue Study Planner revision tasks**.
  2. **(P1)** Filter by **subject**, **topic**, **item type**, and **due date**.
  3. **(P1)** Explain plainly **why each item is recommended** (e.g., *"2 recorded wrong answers in last quiz"* or *"5 flashcards marked Again"*).
  4. **(P1)** Allow students to **Start Now**, **Mark Complete**, or **Snooze** (student-chosen date) any revision item.
  5. **(P1)** Route directly into the underlying module (e.g., Flashcard deck, Mistake retry, Topic Quiz, or Study Task) without duplicating records.
  6. **(P1)** Avoid claiming mastery percentages when insufficient recorded evidence exists.
- **User Inputs:** Filter selections, *Start*, *Complete*, *Snooze (date)*, topic jump.
- **Expected Outputs:** Prioritized unified revision queue, clear rationale per card, live updated queue count.
- **UI Components:** Queue Summary strip (counts by source type), Filter bar, Revision Queue Item cards (source icon, subject chip, *Why Recommended* line, action buttons), Snooze popover.
- **Main Interactions:** Open Revision Center → filter by upcoming exam subject → click *Start* on mistake cluster → completes retry → returns to updated queue.
- **Data Stored:** Mostly aggregated live view across source modules + `RevisionAction` / `RevisionItem` state (`user_id`, source_type, source_id, snoozed_until, dismissed_at, rationale_code).
- **States:**
  - *Empty:* Honest message explaining nothing is due right now (with CTA to take a quiz, create flashcards, or add a plan)—never displaying fake mastery.
  - *Loading:* Queue skeleton rows.
  - *Success:* Item animates out cleanly on completion or snooze with *Undo* toast.
  - *Error:* Partial-source failure clearly shows which source failed with *Retry* while still rendering other sources.
- **Privacy & Permissions:** Owner-only aggregated view derived strictly from the signed-in student's records.
- **Acceptance Criteria:**
  - Due flashcards, open mistakes, and due planner tasks appear automatically in the queue.
  - Every recommended item displays a human-readable, evidence-based rationale.
  - Snoozing or completing updates the queue immediately without deleting the underlying source history.

---

### 10.4 Productivity Modules

#### Module 18: Focus Room
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | Focus Room |
| **Priority** | **P1 — Phase 2 (Should Have)** |
| **Target User** | All student personas (A, B, C, D) |
| **Feature Purpose** | Support distraction-free, timed study sessions and log real study duration accurately. |
| **Problem It Solves** | Without deliberate focus tracking, students struggle to maintain concentration and platforms resort to guessing or inventing study hours. |
| **AI Capabilities** | None required for core timer (keep calm, fast, and deterministic). Optional future non-intrusive session recap link to Study Planner/Notes. |
| **Dependencies** | My Subjects & Syllabus, Study Planner (optional task link), Progress & Analytics, Dashboard. |

- **Functional Requirements:**
  1. **(P1)** Provide standard Pomodoro presets (e.g., **25/5**, **50/10**) and **custom focus/break durations**.
  2. **(P1)** Provide reliable **Start**, **Pause**, **Resume**, **Reset**, and **End & Save** controls.
  3. **(P1)** Allow optional **session label**, **subject**, and **linked Study Planner task**.
  4. **(P1)** Save completed sessions (and optionally clearly marked partial sessions if ≥ configured minimum duration, confirmed by student) to the database.
  5. **(P1)** Show accurate **daily and weekly focus totals** derived solely from saved sessions.
  6. **(P1)** Make sound cues and browser notifications **strictly optional and user-controlled** (off or clearly toggleable).
  7. **(P1)** Respect reduced-motion preferences and provide clear accessible timer announcements.
- **User Inputs:** Preset or custom minutes, optional label/subject/linked task, timer controls (start/pause/resume/reset), sound/notification toggles.
- **Expected Outputs:** Live focus timer, saved `StudySession` record, updated daily/weekly focus totals fed to Dashboard and Progress & Analytics.
- **UI Components:** Distraction-minimal Timer ring/display, Preset & Custom duration selector, Session label & Subject picker, Control buttons, Sound/Notification toggle bar, Recent Sessions list.
- **Main Interactions:** Select *25/5* + subject *Physics* → Start → Pause/Resume if needed → timer ends → optional chime → session saved → daily total updates.
- **Data Stored:** `StudySession` (`user_id`, subject_id_nullable, task_id_nullable, label, planned_duration_sec, actual_duration_sec, started_at, ended_at, completed_flag).
- **States:**
  - *Empty:* Ready timer + note showing *"0 recorded sessions yet — start a session to track study time."*
  - *Loading:* Session history skeleton.
  - *Success:* Calm completion confirmation card (option to start break or mark linked task done).
  - *Error:* Save failure keeps completed session queued for retry so real focus time is not lost.
  - *Disabled/Limited:* Notifications disabled if browser permission is denied, with clear inline hint.
- **Privacy & Permissions:** Owner-only session logs; no camera/webcam monitoring, screen spying, or invasive attention tracking.
- **Acceptance Criteria:**
  - Start, pause, resume, reset, and custom durations function accurately (handling tab switching cleanly via timestamps, not drifting intervals).
  - Completed sessions persist and update daily/weekly totals, Dashboard, and Progress & Analytics.
  - Sound and notification toggles remain fully under student control.

---

#### Module 19: Progress & Analytics
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | Progress & Analytics |
| **Priority** | **P1 — Phase 2 (Should Have)** |
| **Target User** | All student personas (A, B, C, D) |
| **Feature Purpose** | Turn recorded learning activity into transparent, trustworthy charts and topic insights. |
| **Problem It Solves** | Students want to know where effort is actually going and which topics need attention—without misleading vanity metrics or fake scores. |
| **AI Capabilities** | **P1 (Optional narrative summary):** Summarize only verified recorded trends; **never** predict guaranteed exam marks, infer intelligence/ability, or claim improvement without comparable baseline data. |
| **Dependencies** | Focus Room, Quiz & Tests, Mock Exams, Study Planner, Mistake Bank, Flashcards, My Subjects & Syllabus. |

- **Functional Requirements:**
  1. **(P1)** Display **Study Time** sourced exclusively from recorded Focus Room sessions.
  2. **(P1)** Display **Quiz Accuracy** sourced exclusively from submitted Quiz & Tests / Mock Exam attempts.
  3. **(P1)** Display **Task Completion** sourced exclusively from Study Planner records.
  4. **(P1)** Display **Topic Performance** derived from recorded question attempts (showing sample count *n* alongside every percentage, e.g., `67% (4/6 questions)`).
  5. **(P1)** Provide **weekly and monthly trend views** with accessible table fallbacks for charts.
  6. **(P1)** Flag *possible weak topics* **only** when a defined minimum threshold of recorded attempts exists (e.g., show *"Not enough data yet"* below threshold).
  7. **(P1)** Provide a short **"How this is calculated"** tooltip/info note on every metric.
  8. **(P1)** **Explicit Prohibitions:** Never invent study hours, claim learning improvement without comparable data, infer student intelligence/ability, or present AI predictions as guaranteed exam outcomes.
- **User Inputs:** Date range toggle (7d / 30d / custom), subject filter, chart/table toggle, *"How calculated"* info icons.
- **Expected Outputs:** Evidence-based KPI cards, trend charts + accessible data tables, sample-annotated topic breakdown, weak-topic links to Revision Center/Quiz.
- **UI Components:** Filter bar (period & subject), KPI summary cards with calculation tooltips, Accessible trend charts (with text table toggle), Topic Performance table, Insufficient-data notices, Empty-state guidance panel.
- **Main Interactions:** Switch to *Last 30 Days* → filter by *Mathematics* → inspect sample count → click *Revise Topic* on a verified weak topic.
- **Data Stored:** Read-only server-side aggregations over `StudySession`, `QuizAttempt`, `AttemptAnswer`, `StudyTask`, `Mistake`, and `Flashcard` records (no synthetic progress table inventing values).
- **States:**
  - *Empty (New user):* Clear onboarding visual explaining which actions populate each chart (*Start a Focus session*, *Take a Quiz*, *Complete a Task*).
  - *Loading:* Chart & card skeletons.
  - *Success:* Rendered charts with exact sample sizes and formula disclosures.
  - *Error:* Recoverable per-widget retry.
  - *Disabled/Limited:* Weak-topic callout explicitly says *"Insufficient attempts yet"* when data falls below threshold.
- **Privacy & Permissions:** Owner-only analytics; no comparative peer percentiles or public ranking; zero third-party behavioral ad tracking.
- **Acceptance Criteria:**
  - Every displayed value matches underlying persisted records mathematically.
  - Zero fake study hours, fake streaks, or unsupported mastery badges appear for new/sparse accounts.
  - Every metric includes a visible explanation of how it is calculated and sample count where percentages appear.
  - All charts provide an accessible text/table equivalent.

---

#### Module 20: My Study Library
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | My Study Library |
| **Priority** | **P0 — MVP** (unified index of saved items, search/filter, delete); **P1** (richer user document upload & parsing status) |
| **Target User** | All student personas (A, B, C, D) |
| **Feature Purpose** | Serve as one unified, searchable repository for all saved learning artefacts and uploaded study materials. |
| **Problem It Solves** | As students save explanations, notes, flashcard sets, mind maps, stories, and documents across modules, finding everything later becomes tedious. |
| **AI Capabilities** | **P1:** Background document extraction/indexing for supported uploads (status tracked transparently: `pending`, `processing`, `ready`, `failed`). |
| **Dependencies** | Smart Notes, Flashcards, Doubt Box, My Subjects & Syllabus (**P1/P2:** Mind Map, Root Tree, Storyteller, Photo Essay, Previous Year Papers, File Storage). |

- **Functional Requirements:**
  1. **(P0)** Index references to user-owned **Smart Notes**, **Flashcard Sets**, **Saved Doubt Box Explanations**, and (**P1/P2**) **Mind Maps**, **Stories**, **Photo Essays**, **Comparisons**, and **Uploaded Files**.
  2. **(P0)** Filter by **subject**, **item type**, and **date**; search by title/tags.
  3. **(P0)** Show clear metadata per item: title, type icon + text label, subject, date created/updated, and (for uploads) file type, size, and processing status.
  4. **(P0)** Open item directly in its owning module for viewing/editing.
  5. **(P0)** Support deleting library items with clear confirmation explaining whether deletion removes the underlying linked artefact or only an upload.
  6. **(P1)** Upload supported study documents (type & size validated server-side), store privately in object storage (not inside ordinary DB documents), and display processing status with retry on failure.
  7. **(P1)** Scan uploads for malware/safety where infrastructure supports it; serve downloads via short-lived authorized access URLs.
- **User Inputs:** Search text, filters (type/subject/date), sort order, open click, delete confirmation; **(P1)** file upload + subject tag.
- **Expected Outputs:** Paginated unified resource grid/list, direct jump to source module, upload status feedback.
- **UI Components:** Search & Filter toolbar, Grid/List view toggle, Library Item cards (type badge, subject chip, date, status pill, actions menu), **(P1)** Upload dropzone & file limits hint, Delete confirmation modal.
- **Main Interactions:** Filter by *Flashcards* + *Chemistry* → open set; upload PDF (P1) → watch status transition `Pending → Processing → Ready` → open or delete item.
- **Data Stored:** `LibraryItem` (`user_id`, item_type, linked_entity_id_nullable, title, subject_id_nullable, tags, storage_reference_nullable, file_mime, file_size_bytes, processing_status, timestamps).
- **States:**
  - *Empty:* Prompt explaining items appear automatically as notes, cards, doubts, or uploads are saved.
  - *Loading:* Paginated skeleton cards.
  - *Success:* Upload/delete confirmation toast.
  - *Error:* Unsupported file type/size rejection; failed processing card with *Retry* or *Remove*.
- **Privacy & Permissions:** Strict per-user server-side authorization; private object storage with short-lived signed URLs; no public directory listing or unauthenticated access.
- **Acceptance Criteria:**
  - Saved notes, flashcard sets, and saved explanations appear in My Study Library and are searchable/filterable.
  - Disallowed file types and oversized uploads are rejected server-side with clear messages (P1).
  - Student A cannot list, view, download, or delete Student B's library items or uploaded files.

---

#### Module 21: My Subjects & Syllabus
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | My Subjects & Syllabus |
| **Priority** | **P0 — MVP** (flexible academic profile, custom subjects/topics, coverage badges); **P1** (verified board/course syllabus mappings as datasets are curated) |
| **Target User** | All student personas (A, B, C, D) |
| **Feature Purpose** | Personalize the academic context across every tool without hardcoding a single Indian board or pretending unverified syllabi are complete. |
| **Problem It Solves** | Rigid single-board platforms fail ICSE, NIOS, State Board, college, and independent learners. |
| **AI Capabilities** | **P0/P1:** Optional context passed to AI Tutor, Quiz, Notes, and Planner so explanations match education level, board/course, and subject. Must **never** invent missing official chapters and label them verified. |
| **Dependencies** | Student Profile, Onboarding, Doubt Box, Study Planner, Smart Notes, Flashcards, Quiz & Tests, Root Tree (P1). |

- **Functional Requirements:**
  1. **(P0)** Select **education level**: *School (Classes 6–10)*, *Senior Secondary (Classes 11–12)*, *University / College (UG/PG)*, or *Independent Learning*.
  2. **(P0)** Select **board/curriculum** from configurable options: **CBSE**, **ICSE/CISCE**, **NIOS**, **State Board** (with selectable state/label), **University / College**, and **Custom**.
  3. **(P0)** Enter **class/grade**, **course/programme**, **semester/year** (where applicable), **subjects**, and **exam goals/target dates**.
  4. **(P0)** Add, rename, reorder, and archive/delete **custom subjects and topics** at any time.
  5. **(P0)** Display honest **curriculum coverage status badge** for every selected board/subject:
     - `Verified` (only when actually mapped and checked)
     - `Partially Mapped`
     - `User-Defined`
     - `Not Yet Available`
  6. **(P0)** Allow editing the academic profile at any time without locking students into their onboarding choice.
  7. **(P1)** Progressively attach verified structured syllabus mappings as curated datasets are reviewed and approved.
- **User Inputs:** Education level, board/curriculum choice, state/university text, class/course/semester, subject selection, custom subject/topic inputs, exam goal/date, edit/archive actions.
- **Expected Outputs:** Saved academic profile context propagating to Doubt Box, Study Planner, Smart Notes, Quiz & Tests, and Dashboard; visible coverage badges.
- **UI Components:** Academic Context Summary card, Edit Profile wizard/drawer, Subject cards grid (with coverage badge + topic count), Add Custom Subject/Topic form, Archive confirmation modal.
- **Main Interactions:** Update board from *CBSE* to *State Board* or *University* → add custom subject *Microeconomics* → add topics → Doubt Box & Quiz selectors reflect updated subjects immediately.
- **Data Stored:** `StudentProfile` academic fields, `Subject` (owner or curriculum ref, name, code, coverage_status), `Topic` (subject_id, parent_topic_id, name, source_status).
- **States:**
  - *Empty:* Guided selector inviting student to pick education level/board or add a custom subject (skippable during onboarding).
  - *Loading:* Card skeletons.
  - *Success:* Confirmation toast stating downstream modules now use updated context.
  - *Error:* Validation errors for duplicate/empty subject names; retryable save error.
- **Privacy & Permissions:** Owner-only academic profile; minimal metadata collected (no requirement for school roll number, full school address, or unnecessary sensitive data).
- **Acceptance Criteria:**
  - Every education level and curriculum option (CBSE, ICSE/CISCE, NIOS, State Board, University, Custom) is selectable without dead ends.
  - Custom subjects and topics can be added, edited, and removed and appear immediately in Doubt Box, Notes, and Planner selectors.
  - Unverified curricula clearly display `User-Defined`, `Partially Mapped`, or `Not Yet Available`—never `Verified`.

---

### 10.5 Account Modules

#### Module 22: Settings
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | Settings |
| **Priority** | **P0 — MVP** |
| **Target User** | All student personas (A, B, C, D) |
| **Feature Purpose** | Give students transparent control over preferences, notifications, privacy, data management, account security, and usage quotas. |
| **Problem It Solves** | Students (and guardians where applicable) need clear, understandable controls over language, notifications, privacy, security, and data deletion without hunting through hidden menus. |
| **AI Capabilities** | Displays AI usage/quota summary (from `UsageRecord`) where applicable; no unprompted AI calls. |
| **Dependencies** | Authentication, Student Profile, My Subjects & Syllabus, Usage tracking, Audit/Consent records. |

- **Functional Requirements:**
  1. **(P0)** **Preferences:** Default explanation language (English, Hindi, Hinglish), default explanation style (*Hint/Guided* vs. *Full*), reduced-motion/theme accessibility preferences where supported.
  2. **(P0)** **Notifications:** Granular opt-in toggles (quiet by default; only useful user-configured events such as study reminders or due review digest once enabled).
  3. **(P0)** **Privacy & Data Controls:** Plain-language privacy summary, link to Privacy Policy / Terms, data retention notice, data export request flow (where implemented), and **account deletion request flow** with explicit confirmation and documented deletion timeline.
  4. **(P0)** **Security:** Password update / auth provider security controls, session sign-out (current device and all devices where supported by chosen auth provider).
  5. **(P0)** **Usage & Quotas:** Display transparent personal AI usage vs. applicable plan/rate limits (when quotas are configured).
  6. **(P0)** **Sign Out:** Clean logout clearing active session credentials.
- **User Inputs:** Toggle switches, dropdown selectors, password change inputs, delete-account confirmation phrase, export request button, sign-out button.
- **Expected Outputs:** Persisted settings applied across modules, security update confirmation, deletion/export request acknowledgement.
- **UI Components:** Tabbed/sectioned settings layout (*Preferences*, *Notifications*, *Privacy & Data*, *Security*, *Usage*, *Account*), Dangerous-action confirmation dialog, Usage progress meter (only when limits are active).
- **Main Interactions:** Change preferred language to *Hinglish* → Doubt Box defaults update; disable notifications → persisted; request account deletion → re-auth/confirmation modal → triggers deletion workflow and signs out.
- **Data Stored:** `UserPreferences` / `NotificationPreference`, `ConsentRecord`, read-only `UsageRecord` summary, `AuditLog` entries (no secrets logged).
- **States:**
  - *Empty:* N/A (always shows default safe settings); Usage tab shows *"No AI usage recorded yet"* if unused.
  - *Loading:* Form skeleton while loading preferences.
  - *Success:* Inline *Saved* confirmation banner; clear sign-out redirect.
  - *Error:* Re-auth required message for sensitive changes; validation error on weak password/mismatch.
  - *Disabled/Limited:* Unlaunched notification channels (e.g., email/push reminders in P1) visibly marked *Coming Soon*.
- **Privacy & Permissions:** Sensitive actions (password change, account deletion, data export) require recent authentication; zero logging of passwords or secret tokens.
- **Acceptance Criteria:**
  - Changing language preference persists across reload and updates Doubt Box defaults.
  - Account deletion requires explicit confirmation (and re-authentication where supported) and initiates documented deletion/cascade rules.
  - Sign-out immediately invalidates access to protected routes/data.

---

#### Module 23: Student Profile
| Attribute | Specification |
| :--- | :--- |
| **Feature Name** | Student Profile |
| **Priority** | **P0 — MVP** |
| **Target User** | All student personas (A, B, C, D) |
| **Feature Purpose** | Present and maintain the student's core identity, learning goals, and academic summary using minimal personal data. |
| **Problem It Solves** | Learning personalization needs a clear home for display name, language, education level, and goals—without forcing invasive personal data collection. |
| **AI Capabilities** | Profile fields (education level, language, learning goals) inform AI tutor tone and explanation depth only—never exposed to other users. |
| **Dependencies** | Authentication, My Subjects & Syllabus, Settings, Dashboard. |

- **Functional Requirements:**
  1. **(P0)** Display and edit **display name** and **optional avatar** (validated image upload or clean preset/initial avatar).
  2. **(P0)** Display summary of **education level**, **board/curriculum**, **class/course/semester**, and quick link to edit subjects in **My Subjects & Syllabus**.
  3. **(P0)** Display and edit **preferred language** (English, Hindi, Hinglish).
  4. **(P0)** Add, edit, or clear **learning goals** (e.g., *"Strengthen Calculus basics before March exams"*).
  5. **(P0)** **Data Minimization:** Do **not** require unnecessary sensitive personal fields (e.g., home address, phone number unless explicitly required for auth, government ID, school roll number, or exact full birth date beyond minimum age-gating assessment).
  6. **(P0)** Never expose student profiles publicly or enable student-to-student discovery.
- **User Inputs:** Display name, avatar choice/upload, language selector, learning goals text, edit/save/cancel controls.
- **Expected Outputs:** Updated private profile reflected in Dashboard greeting, Sidebar profile menu, and AI Tutor context.
- **UI Components:** Profile Header card (avatar, display name, education summary chip), Edit Profile form, Learning Goals section, Academic Profile quick-link card, Data-minimization info note.
- **Main Interactions:** Click *Edit Profile* → update display name & goal → click *Save* → Dashboard greeting updates immediately; click *Manage Subjects & Syllabus* → navigates to Module 21.
- **Data Stored:** `User` (display_name, optional avatar_ref), `StudentProfile` (education_level, board_or_curriculum, grade/course, semester, language, learning_goals, updated_at).
- **States:**
  - *Empty:* Optional fields show clean prompts (*"Add a learning goal (optional)"*); initials avatar shown when no image set.
  - *Loading:* Profile card skeleton.
  - *Success:* Inline *Profile updated* toast.
  - *Error:* Validation error (empty/oversized display name, unsupported avatar file type/size) and retryable save error.
- **Privacy & Permissions:** Strictly private profile; avatar uploads validated and stored securely (if custom uploads are enabled); minor-safety defaults applied.
- **Acceptance Criteria:**
  - Student can update display name, language, and learning goals and see changes persist across reloads and appear on Dashboard.
  - Onboarding and profile editing can be completed without providing unnecessary sensitive personal details.
  - Student A cannot view or modify Student B's profile.

---
## 11. User Stories

| Story ID | Module(s) | Persona / Role | User Story | Acceptance Summary | Priority |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **US-01** | Auth / Onboarding / Profile | New student (A–D) | As a new student, I want to sign up and set up my education level, curriculum (or Custom), subjects, and language—skipping optional fields if I choose—so I can reach my Dashboard quickly. | Account created; optional fields skippable; lands on guided empty Dashboard. | P0 |
| **US-02** | My Subjects & Syllabus | Persona C / D | As a university, NIOS, or state-board learner, I want to add custom subjects and topics and see honest coverage badges so the platform fits my actual curriculum. | Custom subjects persist and propagate to Doubt Box, Notes, and Planner; unverified boards never show `Verified`. | P0 |
| **US-03** | Doubt Box | Persona A / B | As a student, I want to ask a typed academic question in English, Hindi, or Hinglish and get a structured step-by-step explanation (or guided hint) so I truly understand the concept. | Structured blocks render in selected language; follow-ups retain thread context. | P0 |
| **US-04** | Doubt Box → Smart Notes | All personas | As a student, I want to save an AI Tutor answer directly to Smart Notes without retyping so I keep the question and explanation together for revision. | One action creates a linked note retaining original question, subject, and provenance tag. | P0 |
| **US-05** | Smart Notes | All personas | As a student, I want to create, organize by folder/tag/subject, search, and summarize my notes so I can find key concepts quickly before exams. | Full CRUD + search work; AI summary previews without overwriting original text. | P0 |
| **US-06** | Flashcards | All personas | As a student, I want to generate editable flashcards from a topic, note, or doubt and review them with flip + confidence ratings so I actively recall key points. | Generated cards are editable before saving; flip and Again/Hard/Good/Easy update status. | P0 |
| **US-07** | Quiz & Tests | All personas | As a student, I want to take a topic-based MCQ quiz and get a server-verified score with explanations for every question so I can test my real understanding. | Answer key withheld until submission; idempotent scoring; explanations shown post-submit. | P0 |
| **US-08** | Mistake Bank | All personas | As a student, I want incorrect quiz answers automatically saved to Mistake Bank so I can filter, retry, and resolve weak concepts without losing attempt history. | Wrong answers auto-added; correct excluded; deleting a mistake keeps original quiz attempt. | P0 |
| **US-09** | Study Planner | Persona B / C / D | As a student, I want to enter my subjects, exam dates, and available hours, generate an editable weekly plan, and manage overdue tasks on my own terms so my schedule stays realistic. | AI plan requires confirmation; overlaps warn; missed tasks never move silently. | P0 |
| **US-10** | Dashboard | All personas | As a student, I want a clear Dashboard showing my real tasks, exams, recorded activity, and reasoned next steps so I know what to study today. | Zero fake metrics; numbers match saved records; every card links to its tool. | P0 |
| **US-11** | My Study Library | All personas | As a student, I want one searchable library of my saved notes, flashcards, doubts, and uploaded files so I never lose track of my study material. | Search/filter by type/subject/date work; strict per-user ownership enforced. | P0 |
| **US-12** | Settings & Profile | All personas | As a student, I want clear controls over my language, notifications, privacy, security, AI usage, and account deletion so I stay in control of my data. | Language syncs globally; deletion requires confirmation; sign-out invalidates access. | P0 |
| **US-13** | Doubt Box (Media) | Persona A / B | As a student, I want to upload a textbook/handwritten photo and verify extracted OCR text before submitting so I can get help with offline questions accurately. | Upload validated; OCR preview editable prior to AI call; crop/rotate supported. | P1 |
| **US-14** | Mind Map | All personas | As a visual learner, I want to turn a topic or note into an editable Mind Map with a text-outline fallback so I can see concept relationships on any device. | Expand/collapse/edit persist; outline view matches map and works on mobile/keyboard. | P1 |
| **US-15** | Root Tree | Persona B / C / D | As a student, I want to inspect chapter → topic → subtopic prerequisites and mark my own status so I learn foundational concepts in the right order. | Custom topics allowed; statuses user-driven; verification badge honest. | P1 |
| **US-16** | Answer Checker | Persona B / C | As a student, I want formative feedback on my written answers (with an estimated score only when I supply a rubric and marks) so I can improve descriptive exam responses. | Non-official disclaimer visible; no numeric score without rubric; edit & resubmit keeps draft. | P1 |
| **US-17** | Compare & Glossary | Persona B / C | As a student, I want to compare two confusing concepts side-by-side and save key terms to my glossary or flashcards so I stop mixing them up. | Structured table renders; save to Notes/Flashcards works in one click. | P1 |
| **US-18** | Mock Exams | Persona B / C | As a student, I want timed mock exams with mark-for-review and auto-submit so I can practise exam pacing realistically. | Timer starts post-load; auto-submits cleanly; wrong answers feed Mistake Bank. | P1 |
| **US-19** | Revision Center | All personas | As a student, I want one unified queue combining due flashcards, mistakes, weak quiz topics, and planner tasks with clear reasons so I know what to revise first. | Rationale displayed on every item; start/complete/snooze update queue live. | P1 |
| **US-20** | Focus Room | All personas | As a student, I want a calm Pomodoro/custom timer linked to a subject or task that saves my real study sessions so I can build focus habits honestly. | Start/pause/resume/reset work accurately; totals update Dashboard & Analytics. | P1 |
| **US-21** | Progress & Analytics | All personas | As a student, I want charts based strictly on my recorded focus sessions, quiz attempts, and tasks—with clear formulas and sample counts—so I trust my progress view. | Formulas & sample sizes shown; sparse data shows insufficient-data note. | P1 |
| **US-22** | Storyteller | Persona A / B / D | As a student, I want a difficult concept explained through an engaging story clearly separated from factual recap so abstract ideas click faster. | Fictional-analogy disclaimer visible; concepts highlighted; optional quiz linked. | P2 |
| **US-23** | Game Studio | Persona A / B | As a student, I want short template-based mini-games (match pairs, word puzzles, sorting) with clear objectives and no public leaderboard so revision stays enjoyable. | Validated template runs; keyboard accessible; private score saved. | P2 |
| **US-24** | Photo Essay | Visual learners | As a student, I want an editable visual sequence of panels with clearly labeled illustrations vs. documentary photos so I remember sequential concepts visually. | Reorder/edit persist; provenance labels & alt text present on every panel. | P2 |
| **US-25** | Previous Year Papers | Persona B / C / D | As a student, I want to upload, tag by year/subject/board, and practise past papers I have rights to use so my exam archives stay organized and legal. | Rights attestation required; provenance shown; never falsely labeled Official. | P2 |

---

## 12. User Journeys and Workflows

### 12.1 Connected Ecosystem Overview
Modules in Lumen AI are explicitly wired together through shared identifiers (`user_id`, `subject_id`, `topic_id`, `source_reference`) and one-click hand-off actions—never isolated utilities.

```mermaid
flowchart LR
    P["Student Profile & Subjects (P0)"] --> SP["Study Planner (P0)"]
    SP --> FR["Focus Room (P1)"]
    DB["Doubt Box (P0)"] --> SN["Smart Notes (P0)"]
    SN --> FC["Flashcards (P0)"]
    SN --> QT["Quiz & Tests (P0)"]
    FC --> QT
    QT --> MB["Mistake Bank (P0)"]
    MB --> RC["Revision Center (P1)"]
    FC --> RC
    SP --> RC
    RC --> PA["Progress & Analytics (P1)"]
    FR --> PA
    QT --> PA
    PA --> SP
    SN --> VM["Visual Tools: Mind Map / Root Tree (P1), Storyteller (P2)"]
    VM --> SN
    AC["Answer Checker (P1)"] --> SN
    AC --> RC
    DB --> DASH["Dashboard (P0)"]
    SP --> DASH
    QT --> DASH
    MB --> DASH
```

---

### 12.2 Workflow A — Doubt to Mastery Loop *(Core Connected Journey)*
**Sequence:** `Doubt Box → Smart Notes → Flashcards → Quiz & Tests → Mistake Bank → Revision Center → Progress & Analytics`

| Step | Action | Module | Data Passed / Created | Phase Availability |
| :---: | :--- | :--- | :--- | :---: |
| 1 | Student selects subject/topic (or types question) and preferred language (EN/HI/Hinglish), then submits question. | Doubt Box | `Conversation`, `Message` (with `subject_id`, `topic_id`, `language`) | **P0** |
| 2 | Student receives structured explanation (or hint), asks follow-up question to clarify a step. | Doubt Box | Appended `Message` preserving thread context | **P0** |
| 3 | Student clicks **Save to Smart Notes**. | Doubt Box → Smart Notes | `Note` pre-filled with question + explanation + `source_reference` (`doubt_message_id`) + `LibraryItem` | **P0** |
| 4 | From the saved note (or directly from Doubt Box), student clicks **Generate Flashcards**, reviews/edits draft cards, and saves. | Smart Notes → Flashcards | `FlashcardSet`, `Flashcard[]` linked to `note_id`/`subject_id`/`topic_id` + `LibraryItem` | **P0** |
| 5 | Student studies flashcards (flip + *Again/Hard/Good/Easy*) and then clicks **Generate Quiz** on the same topic/note. | Flashcards → Quiz & Tests | Review timestamps updated; `Quiz`, `Question[]` generated with server-side `correct_answer` | **P0** |
| 6 | Student completes and submits the quiz; server scores against stored answer key and returns explanations. | Quiz & Tests | `QuizAttempt`, `AttemptAnswer[]` (idempotent single write) | **P0** |
| 7 | Server automatically writes every incorrect `AttemptAnswer` into Mistake Bank. | Quiz & Tests → Mistake Bank | `Mistake` entries referencing `attempt_answer_id`, `subject_id`, `topic_id` | **P0** |
| 8 | Revision Center surfaces the due flashcards, open mistakes, and weak quiz topics with transparent rationale. *(In P0 MVP before Revision Center launches, Dashboard surfaces these directly from Mistake Bank & Study Planner.)* | Mistake Bank / Flashcards → Revision Center | Live aggregated queue + `RevisionAction` (snooze/complete) | **P1** *(Dashboard fallback in P0)* |
| 9 | Progress & Analytics reflects recorded quiz accuracy (with sample count), topic breakdown, and mistake resolution trend. *(In P0 MVP, Dashboard displays real recorded quiz accuracy and open mistake count.)* | Quiz / Mistake / Flashcards → Progress & Analytics | Read-only aggregation over persisted records | **P1** *(Dashboard summary in P0)* |

---

### 12.3 Workflow B — Exam Preparation & Adaptive Planning Loop
**Sequence:** `Student Profile → My Subjects & Syllabus → Study Planner → Daily Tasks → Focus Room → Quiz & Tests / Mock Exams → Updated Study Plan`

| Step | Action | Module | Data Passed / Created | Phase Availability |
| :---: | :--- | :--- | :--- | :---: |
| 1 | Student configures education level, board/course (or Custom), language, and learning goal. | Student Profile | `User`, `StudentProfile` | **P0** |
| 2 | Student selects or adds subjects, custom topics, and target exam dates. | My Subjects & Syllabus | `Subject[]`, `Topic[]`, exam goal dates | **P0** |
| 3 | Student enters daily available study time and requests an AI-suggested weekly plan (or builds tasks manually). | Study Planner | Draft plan preview → student edits & confirms → `StudyPlan`, `StudyTask[]` | **P0** |
| 4 | Student views today's Daily Tasks on Dashboard or Study Planner and launches a focused session linked to a task. | Study Planner → Focus Room | `StudySession` linked to `task_id` and `subject_id` | **P0** (tasks) / **P1** (Focus Room) |
| 5 | Upon task/session completion, real study duration and completion status persist. | Focus Room → Study Planner & Dashboard | Completed `StudySession`, updated `StudyTask.status` | **P1** (duration) / **P0** (task) |
| 6 | Student takes a topic quiz (P0) or timed Mock Exam (P1) covering the planned topics. | Quiz & Tests / Mock Exams | `QuizAttempt`, `AttemptAnswer[]`, auto-created `Mistake[]` | **P0** / **P1** |
| 7 | System surfaces weak topics backed by recorded attempts; student reviews and **approves** proposed plan adjustments (never silently auto-shifted). | Mistake Bank / Analytics → Study Planner | Updated `StudyTask[]` only after explicit student confirmation | **P0** (manual) / **P1** (assisted rebalance) |

---

### 12.4 Workflow C — Visual Understanding to Practice Loop
**Sequence:** `Topic Input → Storyteller / Mind Map / Root Tree → Smart Notes → Practice (Flashcards / Quiz)`

| Step | Action | Module | Data Passed / Created | Phase Availability |
| :---: | :--- | :--- | :--- | :---: |
| 1 | Student enters a difficult topic (or selects one from **My Subjects & Syllabus** / **Smart Notes**). | Topic Input | `subject_id`, `topic_id`, language, academic level | **P0** (source) |
| 2 | Student explores the concept visually via **Mind Map** (branching relationships + text outline), **Root Tree** (prerequisites & hierarchy), or **Storyteller** (labeled narrative analogy). | Mind Map / Root Tree / Storyteller | `MindMap` (P1), `Topic` tree links (P1), `StoryEntry` (P2), plus `LibraryItem` | **P1** / **P2** |
| 3 | Student edits nodes, topic statuses, or story takeaways and saves the artefact to **My Study Library**. | Visual Tool → Library | Persisted edited record | **P1** / **P2** |
| 4 | Student clicks **Save Summary / Outline to Smart Notes** to integrate visual insights with written notes. | Visual Tool → Smart Notes | `Note` linked back to `source_reference` | **P1** / **P2** |
| 5 | Student clicks **Practice (Generate Quiz / Flashcards)** directly from the visual tool or resulting note to verify comprehension. | Smart Notes / Visual Tool → Quiz & Flashcards | `Quiz` / `FlashcardSet` feeding into Mistake Bank & Analytics | **P0** (target) / **P1–P2** (trigger) |

---

### 12.5 Workflow D — Descriptive Answer Improvement Loop
**Sequence:** `Question → Answer Checker → Feedback → Improved Answer → Revision`

| Step | Action | Module | Data Passed / Created | Phase Availability |
| :---: | :--- | :--- | :--- | :---: |
| 1 | Student enters an exam question, drafts a written answer (or P1 OCR-verified upload), selects subject/level/language, and optionally supplies a marking rubric + max marks. | Answer Checker | `AnswerEvaluation` v1 draft | **P1** |
| 2 | AI returns formative evaluation: relevance, key points hit, missing concepts, clarity, language suggestions, non-official disclaimer (and estimated score **only** if rubric + marks supplied). | Answer Checker | Persisted feedback report | **P1** |
| 3 | Student edits their answer addressing missing concepts and clicks **Resubmit** to compare feedback across drafts. | Answer Checker | `AnswerEvaluation` v2 linked to v1 | **P1** |
| 4 | Student saves the improved answer + checklist to **Smart Notes** and flags missing concepts for **Revision Center** / **Doubt Box** / **Flashcards**. | Answer Checker → Smart Notes / Revision Center | `Note`, `RevisionItem` or `Flashcard` draft | **P1** |

---

### 12.6 Workflow E — New Student Onboarding
1. Student signs up using the selected authentication method (see [Section 20](#20-authentication-and-user-management)).
2. Brief, calm welcome step explains what Lumen AI does (and clearly states AI tutor limits).
3. Age-appropriate onboarding check evaluates minor/parental-consent requirements (pending legal review — [Section 23](#23-privacy-and-security-requirements) & [Open Decision OD-02/OD-03](#33-assumptions-and-open-decisions)).
4. Student selects education level and board/curriculum (CBSE, ICSE/CISCE, NIOS, State Board, University/College, or Custom) — **skippable** for later setup.
5. Student adds class/course, subjects, preferred language (English/Hindi/Hinglish), and optional learning goal — **all optional fields skippable**.
6. Student lands on **Dashboard** displaying a clean first-use empty state with one clear recommended first action (*Ask your first doubt* or *Add subjects*).

---

## 13. Information Architecture

Lumen AI organizes all **23 destinations** into **5 logical sidebar groups** matching the student's mental model:

```text
Lumen AI (Workspace Shell)
├── MY LEARNING (Core daily loop)
│   ├── 1. Dashboard                [P0]
│   ├── 2. Study Planner            [P0 basic | P1 adaptive]
│   ├── 3. Doubt Box                [P0 text | P1 media/OCR/voice]
│   ├── 4. Smart Notes              [P0 | P1 export]
│   ├── 5. Flashcards               [P0 basic | P1 SRS]
│   ├── 6. Quiz & Tests             [P0]
│   └── 7. Mistake Bank             [P0]
│
├── LEARN VISUALLY (Alternative representation & recall)
│   ├── 8. Game Studio              [P2]
│   ├── 9. Storyteller              [P2]
│   ├── 10. Photo Essay             [P2]
│   ├── 11. Mind Map                [P1 | P2 export]
│   └── 12. Root Tree               [P1]
│
├── EXAM PREPARATION (Readiness & review)
│   ├── 13. Answer Checker          [P1]
│   ├── 14. Compare & Glossary      [P1]
│   ├── 15. Mock Exams              [P1]
│   ├── 16. Previous Year Papers    [P2]
│   └── 17. Revision Center         [P1]
│
├── PRODUCTIVITY (Execution, evidence & organization)
│   ├── 18. Focus Room              [P1]
│   ├── 19. Progress & Analytics    [P1]
│   ├── 20. My Study Library        [P0 basic | P1 doc processing]
│   └── 21. My Subjects & Syllabus  [P0 flexible | P1 verified map]
│
└── ACCOUNT (Preferences, privacy & identity)
    ├── 22. Settings                [P0]
    └── 23. Student Profile         [P0]
```

**Global Cross-App Chrome:**
- Brand mark / Lumen AI logo (links to Dashboard).
- Compact top bar containing: mobile navigation drawer button, current page title/breadcrumb, optional Global Search / Command Launcher (where implemented), opt-in Notifications popover (only user-configured useful events), Quick Language indicator, and Profile menu (Profile, Settings, Sign Out).
- Status Honesty Rule: In MVP builds, any visible P1/P2 navigation destination must display a subtle `Soon` / `Phase 2` / `Phase 3` indicator and open an informative preview card—**never** a fake functional AI screen.

---

## 14. Sidebar and Navigation Requirements

| Requirement Area | Specification |
| :--- | :--- |
| **Desktop Sidebar** | Fixed left rail, **collapsible** (expanded ~260px showing icons + labels + group headers; collapsed ~72px showing icons with accessible tooltips), independently **vertically scrollable** so all 23 items remain reachable on smaller laptop screens. |
| **Tablet Layout** | Collapsible overlay/rail drawer defaulting to collapsed on narrower viewports to preserve content width. |
| **Mobile Navigation** | Dedicated slide-out navigation drawer containing all 5 grouped sections **plus** an optional compact bottom bar with 4–5 key P0 destinations (*Dashboard*, *Doubt Box*, *Notes*, *Quiz*, *More*). Never squeeze the desktop sidebar onto mobile screens. |
| **Grouped Headers** | Display all 5 group titles clearly (*My Learning*, *Learn Visually*, *Exam Preparation*, *Productivity*, *Account*) with subtle dividers when collapsed. |
| **Active State** | Clear visual active highlight (indigo/violet surface tint + left accent bar + medium/semibold text + `aria-current="page"`). Do not rely on colour alone. |
| **Pinned / Recent (Optional UX Enhancement)** | Allow subtle *Pinned / Favourite* or *Recent Tools* shortcuts only if they do not clutter the primary 5-group hierarchy. |
| **Search / Command Launcher** | Optional keyboard-invoked command palette (`Ctrl+K` / `Cmd+K`) jumping across modules, notes, subjects, and quick actions (implemented cleanly in P0/P1 without blocking core navigation). |
| **Phase Visibility Badges** | Unimplemented modules shown with a concise pill (`Soon` / `P1` / `P2`) so students understand what is live vs. planned. |
| **Keyboard & Focus** | Full `Tab` / `Arrow` / `Enter` / `Escape` support for sidebar toggle, links, mobile drawer focus trap, and tooltip dismissal. Visible focus rings on every interactive item. |
| **State Persistence** | Remember desktop collapsed/expanded preference locally per user/device. |

---

## 15. UI/UX Design Requirements

### 15.1 Visual Direction
- **Tone:** Calm, focused, premium, modern education SaaS—trustworthy and distraction-free for long study sessions.
- **Surfaces:** Clean white / soft off-white canvas and cards with subtle hairline borders rather than heavy drop shadows.
- **Accent Palette:** Indigo / violet primary accent reserved purposefully for primary CTAs, active states, links, and focus rings—avoiding neon overload or excessive gradients.
- **Information Density:** Generous whitespace, clear scannable headings, concise labels, progressive disclosure for advanced controls (e.g., rubrics, filters, AI options).
- **Anti-Clutter Rules:** No pop-up spam, no manipulative streak flames, no flashing badges, no fake countdown urgency, no unnecessary animations.

### 15.2 Required Screen States (Every Module)
Every screen designed in **Google Stitch** and built in **Google Antigravity** must specify **all six states** where applicable:
1. **Default / Populated:** Realistic representative state matching actual persisted fields (no inflated demo claims inside production UI).
2. **First-Use Empty State:** Calm icon/illustration, plain-language explanation of what appears here, and one clear primary CTA.
3. **Loading / Skeleton:** Structural skeletons matching target card/list geometry; streaming/progress indicators for AI calls with cancel where supported.
4. **Error / Retry:** Human-readable explanation, recoverable *Retry* action, and preservation of user-entered drafts/answers.
5. **Success / Confirmation:** Subtle inline status or toast confirming saves, deletions, submissions, or AI commits.
6. **Disabled / Permission-Limited:** Clear reason text explaining why a control is disabled (e.g., *Coming Soon in Phase 2*, *Add a rubric to enable estimate*, *Notifications blocked by browser*).

### 15.3 Google Stitch & Antigravity Design Handoff Rules
- Use semantic component naming aligned directly with Module names (e.g., `DoubtComposer`, `StructuredExplanationCard`, `MistakeComparisonRow`, `RevisionQueueCard`).
- Annotate interactive hand-offs on cards (e.g., *Save to Smart Notes*, *Generate Quiz*) so flows match Workflows A–D accurately.
- Never embed hardcoded fake stats (`98% Mastery`, `12-day Streak`, `14.5 hrs this week`) as static production placeholders—design explicit `0 / Empty` states alongside populated sample frames labeled *Illustrative State*.

---

## 16. Design System Requirements

**[Proposed Baseline — ready for Figma / Google Stitch token setup and Tailwind CSS implementation]**

| Token Category | Proposed Direction | Usage Rule |
| :--- | :--- | :--- |
| **Brand Primary** | Indigo (e.g., indigo-600/700 range for AA contrast on light surfaces) | Primary buttons, active navigation indicator, links, interactive focus rings |
| **Secondary Accent** | Violet / soft indigo tint | Secondary highlights, AI-generated provenance badges, subtle active pill fills |
| **Neutral Surfaces** | Crisp white cards (`#FFFFFF` equivalent) on off-white/slate app background | Keeps reading fatigue low for long explanations and notes |
| **Typography — UI & Body** | Clean sans-serif (e.g., *Inter* or equivalent system/Google Font with full **Devanagari fallback** such as *Noto Sans Devanagari* for Hindi!) | Ensures English, Hindi, and Hinglish render cleanly with crisp line heights |
| **Typography — Code & Math** | Monospace font for code snippets + accessible math renderer for equations | Supports Class 11–12 and university STEM doubts and notes |
| **Type Scale** | Consistent hierarchy: Page Title, Section Heading, Card Title, Body (comfortable 15–16px for reading views), Meta/Caption (minimum readable contrast) | Never place tiny low-contrast text inside study content |
| **Spacing & Grid** | Consistent 4px/8px spacing scale; 12-column responsive grid on desktop, single-column stacked cards on mobile | Predictable alignment across all 23 views |
| **Radii & Elevation** | Soft modern rounded corners on cards/inputs/buttons; hairline borders + light subtle elevation for modals/drawers | Calm SaaS aesthetic without heavy visual noise |
| **Icons** | Single consistent outline icon set (e.g., Lucide) paired with text labels or `aria-label` on icon-only controls | Visual consistency and accessibility |
| **Semantic Status** | Green (correct/complete), Amber (review/warning/overdue), Red (incorrect/error/destructive), Blue/Slate (info/neutral) — **always paired with icon + text label** | Never rely on colour alone to communicate quiz results or status |
| **Motion** | Subtle micro-transitions (sidebar collapse, flashcard flip, modal fade); must respect `prefers-reduced-motion` | Smooth feel without triggering motion discomfort |
| **Reusable Component Library** | Buttons, Inputs, Selects, Tabs, Badges/Pills, Cards, Dialogs/Drawers, Toasts, Skeletons, Tooltips, EmptyState, ErrorState, ConfirmDialog, DataTable, FilterBar | Built once on Tailwind CSS + reusable accessible primitives (e.g., shadcn/ui pattern) and shared across all modules |

---

## 17. AI Tutor Behaviour and AI Requirements

### 17.1 Pedagogical Rules (Doubt Box & Academic AI)
1. **Level matching:** Adapt vocabulary, depth, and examples to the student's `education_level`, class/course, and subject (avoid unnecessary jargon for Classes 6–10; provide deeper rigour for senior secondary and university).
2. **Language fidelity:** Respond clearly in **English**, **Hindi** (Devanagari script or user-matched style), or **Hinglish** (natural conversational mix of Hindi and English terms commonly used in Indian classrooms).
3. **Structured formatting:** Where appropriate, structure answers as:
   - **Short Answer / Direct Takeaway**
   - **Concept Explanation**
   - **Step-by-Step Solution** (mandatory intermediate steps and units for numerical/math/physics/chemistry problems)
   - **Worked Example or Analogy** (clearly marked as analogy if simplified)
   - **Quick Recap**
4. **Learning-first mode:** Support a *Hint / Guided Mode* that nudges the student through the next step rather than immediately revealing the final answer.
5. **Ambiguity handling:** When a question lacks critical information (e.g., missing figure, units, or syllabus context), ask one concise clarification question or explicitly state the assumed interpretation.
6. **Honest provenance & anti-hallucination:**
   - **Never** invent textbook citations, NCERT/board page numbers, theorem sources, official exam paper years, or official answer keys.
   - Visibly distinguish **Source-Grounded** responses (backed by uploaded/verified material) from **General AI Explanations**.
   - When uncertain, explicitly state uncertainty and suggest how to verify (e.g., textbook, teacher, official syllabus).
7. **Formative boundaries:** Clearly state that AI feedback (especially Answer Checker and Mock Exams) is **not** an official mark, board certification, teacher judgement, counselling advice, or emergency service.

### 17.2 Technical AI System Requirements
| Requirement | Specification |
| :--- | :--- |
| **Server-Side Keys Only** | Provider API keys exist exclusively in backend secret configuration/environment variables—never in frontend bundles, browser storage, or client responses. |
| **Provider Abstraction** | All AI calls pass through an internal server-side adapter/interface (initial candidate: Gemini API) so models/providers can be swapped or tiered without rewriting feature modules. |
| **Structured Output Validation** | AI features producing JSON/structured payloads (Quiz MCQs, Flashcards, Mind Map, Root Tree, Study Plan, Comparisons, Game Templates) must validate outputs against strict schemas before returning or saving—retrying/falling back cleanly on malformed output. |
| **MCQ Integrity Validation** | Generated MCQs must verify: valid option count, no duplicate options, exactly one designated correct answer matching the explanation, and unambiguous wording. |
| **Timeouts, Retries & Idempotency** | Enforce bounded request timeouts, safe exponential backoff on transient failures, and idempotency keys/guards to prevent duplicate chat messages, quiz generations, or token spend on double-clicks. |
| **Rate Limits & Quotas** | Per-user and per-feature rate limits and usage caps (configurable) with clear user-facing quota messaging. |
| **Usage & Cost Tracking** | Record `UsageRecord` metadata per feature and account (feature name, provider/model identifier, token counts if reported by provider, estimated cost when pricing is configured, latency, outcome status). |
| **Moderation & Safety** | Apply input and output safety checks appropriate for a student audience including minors; handle prompt-injection attempts (including text inside uploaded files or OCR) by treating user/document text strictly as untrusted data, never system instructions. |
| **Operational Logging Hygiene** | Log operational metadata (status, latency, error class, feature, token counts) without needlessly storing sensitive raw prompt content in diagnostic logs. |
| **Streaming Support** | Stream text responses in Doubt Box if supported cleanly by the chosen provider and deployment stack, with non-streaming graceful fallback. |

---

## 18. Curriculum and Academic Profile Support

### 18.1 Supported Profile Options (No Single-Board Hardcoding)
| Option | Examples / Input Fields | Initial Coverage Status Rule |
| :--- | :--- | :--- |
| **CBSE** | Class 6–12, subjects, optional stream | Show `User-Defined`, `Partially Mapped`, or `Verified` strictly matching actual dataset availability |
| **ICSE / CISCE** | Class 6–12 (ICSE / ISC), subjects | Same honest status rule — do not claim complete coverage unverified |
| **NIOS** | Secondary / Senior Secondary subjects, self-paced dates | Same honest status rule |
| **State Board** | State/board label, class, medium, subjects | Same honest status rule |
| **University / College** | Programme (UG/PG), discipline, semester/year, course titles | Typically `User-Defined` unless curated course data exists |
| **Custom / Independent** | Free-form learning track, custom subjects & topics | Always `User-Defined` |

### 18.2 Curriculum Coverage Status Definitions
| Badge Label | Meaning | Rule |
| :--- | :--- | :--- |
| **Verified** | Chapters/topics mapped and reviewed against the official syllabus version and year | Display **only** after documented verification (name + date/year) |
| **Partially Mapped** | Subset of chapters/topics mapped; remaining topics user-added | Clearly note which chapters are mapped |
| **User-Defined** | Created or edited by the student | Default for custom, university, and unmapped boards |
| **Not Yet Available** | No built-in syllabus dataset exists yet for this selection | Offer immediate *Add Custom Subjects & Topics* CTA |

### 18.3 Language Preferences
- **English:** Standard academic English adapted to class/course level.
- **Hindi:** Clear Hindi (Devanagari script) using approachable academic terminology alongside standard terms where helpful.
- **Hinglish:** Natural conversational blend of Hindi explanation flow with standard English technical/subject terms commonly used across Indian classrooms.
- **Quality Gate:** Test English, Hindi, and Hinglish **separately** in the AI evaluation suite before claiming parity across languages (and especially before enabling voice/TTS or OCR broadly).

---

## 19. Database Requirements and Logical Data Model

**[Proposed Baseline: MongoDB Atlas with schema validation and indexes; logical design applies cleanly to alternative document/relational stores if changed later.]**

### 19.1 Entity Relationship Overview
```mermaid
erDiagram
    User ||--|| StudentProfile : has
    User ||--o{ Subject : owns_custom
    Subject ||--o{ Topic : contains
    User ||--o{ Conversation : owns
    Conversation ||--o{ Message : contains
    User ||--o{ StudyPlan : owns
    StudyPlan ||--o{ StudyTask : contains
    User ||--o{ Note : owns
    User ||--o{ FlashcardSet : owns
    FlashcardSet ||--o{ Flashcard : contains
    User ||--o{ Quiz : owns
    Quiz ||--o{ Question : contains
    Quiz ||--o{ QuizAttempt : records
    QuizAttempt ||--o{ AttemptAnswer : contains
    AttemptAnswer ||--o| Mistake : triggers
    User ||--o{ StudySession : records
    User ||--o{ LibraryItem : owns
    User ||--o{ MindMap : owns
    User ||--o{ FeedbackReport : submits
    User ||--o{ UsageRecord : generates
```

### 19.2 Logical Entities Table
| Entity | Key Fields & Purpose | Primary Module(s) | Phase |
| :--- | :--- | :--- | :---: |
| **User** | `id`, auth identifier / email, `display_name`, `avatar_ref?`, `role` (`student`), `status`, `created_at`, `updated_at` | Auth, Profile, Settings | P0 |
| **StudentProfile** | `user_id` (unique), `education_level`, `board_or_curriculum`, `board_label?`, `grade_or_course?`, `semester?`, `preferred_language`, `explanation_mode`, `learning_goals?`, `age_bracket_status?` | Profile, Subjects, Onboarding | P0 |
| **Subject** | `id`, `user_id?` (null only for curated read-only subjects), `name`, `code?`, `coverage_status`, `archived`, `created_at` | Subjects & Syllabus, All | P0 |
| **Topic** | `id`, `subject_id`, `user_id?`, `parent_topic_id?`, `name`, `prerequisite_topic_ids[]`, `source_status`, `user_topic_status?` | Subjects & Syllabus, Root Tree | P0 / P1 |
| **Conversation** | `id`, `user_id`, `title`, `subject_id?`, `topic_id?`, `language`, `created_at`, `updated_at` | Doubt Box | P0 |
| **Message** | `id`, `conversation_id`, `user_id`, `role` (`user`/`assistant`), `content`, `structured_blocks?`, `provenance_tag`, `attachments[]`, `idempotency_key?`, `created_at` | Doubt Box | P0 |
| **StudyPlan** | `id`, `user_id`, `title`, `exam_dates[]`, `availability_config`, `status`, `created_at` | Study Planner | P0 |
| **StudyTask** | `id`, `plan_id`, `user_id`, `subject_id?`, `topic_id?`, `title`, `scheduled_date`, `start_time?`, `duration_min`, `priority`, `status`, `source` (`manual`/`ai_confirmed`), `order_index` | Study Planner, Dashboard | P0 |
| **Note** | `id`, `user_id`, `title`, `content`, `subject_id?`, `topic_id?`, `folder?`, `tags[]`, `source_reference?`, `created_at`, `updated_at` | Smart Notes | P0 |
| **FlashcardSet** | `id`, `user_id`, `title`, `subject_id?`, `topic_id?`, `source_reference?`, `created_at`, `updated_at` | Flashcards | P0 |
| **Flashcard** | `id`, `set_id`, `user_id`, `front`, `back`, `review_status`, `last_confidence?`, `review_count`, `last_reviewed_at?`, `due_at?` | Flashcards, Revision Center | P0 / P1 |
| **Quiz** | `id`, `user_id`, `title`, `subject_id?`, `topic_id?`, `mode` (`practice`/`mock_exam`), `config`, `source_reference?`, `created_at` | Quiz & Tests, Mock Exams | P0 / P1 |
| **Question** | `id`, `quiz_id`, `prompt`, `options[]`, `correct_answer` *(never exposed pre-submit)*, `explanation`, `difficulty`, `topic_tag?` | Quiz & Tests, Mock Exams | P0 / P1 |
| **QuizAttempt** | `id`, `quiz_id`, `user_id`, `score`, `max_score`, `started_at`, `expires_at?`, `submitted_at`, `auto_submitted?`, `idempotency_key` | Quiz & Tests, Mock Exams | P0 / P1 |
| **AttemptAnswer** | `id`, `attempt_id`, `question_id`, `user_id`, `selected_answer`, `is_correct`, `marked_for_review?` | Quiz & Tests, Analytics | P0 / P1 |
| **Mistake** | `id`, `user_id`, `attempt_answer_id?`, `subject_id?`, `topic_id?`, `question_snapshot`, `student_answer`, `correct_answer`, `explanation`, `review_status`, `repeat_count`, `created_at` | Mistake Bank, Revision Center | P0 |
| **LibraryItem** | `id`, `user_id`, `item_type`, `linked_entity_id?`, `title`, `subject_id?`, `tags[]`, `storage_reference?`, `file_mime?`, `file_size_bytes?`, `processing_status`, `created_at` | My Study Library | P0 / P1 |
| **FeedbackReport** | `id`, `user_id`, `feature`, `target_reference`, `rating?`, `category`, `description?`, `status`, `created_at` | Doubt Box, Quiz, All AI | P0 |
| **UsageRecord** | `id`, `user_id`, `feature`, `provider`, `model`, `input_tokens?`, `output_tokens?`, `estimated_cost?`, `latency_ms`, `status`, `created_at` | Settings, Ops/Cost | P0 |
| **ConsentRecord** | `id`, `user_id`, `consent_type`, `policy_version`, `status`, `granted_at`, `revoked_at?` | Privacy / Onboarding | P0 |
| **NotificationPreference** | `user_id`, `reminders_enabled`, `review_digest_enabled`, `quiet_hours?`, `updated_at` | Settings | P0 / P1 |
| **AuditLog** | `id`, `actor_user_id`, `event_type`, `target_type`, `outcome`, `created_at` *(zero secrets/passwords)* | Security & Ops | P0 |
| **MindMap** | `id`, `user_id`, `title`, `subject_id?`, `topic_id?`, `nodes_edges_json`, `updated_at` | Mind Map | P1 |
| **AnswerEvaluation** | `id`, `user_id`, `question_text`, `subject_id?`, `answer_draft`, `version_number`, `parent_eval_id?`, `rubric_text?`, `max_marks?`, `feedback_json`, `estimated_score?`, `created_at` | Answer Checker | P1 |
| **GlossaryEntry / ConceptComparison** | `id`, `user_id`, `subject_id?`, `language`, `term` or `concept_a/b`, `definition` / `table_json`, `source_type`, `created_at` | Compare & Glossary | P1 |
| **StudySession** | `id`, `user_id`, `subject_id?`, `task_id?`, `label?`, `planned_duration_sec`, `actual_duration_sec`, `started_at`, `ended_at`, `completed` | Focus Room, Analytics | P1 |
| **RevisionAction** | `id`, `user_id`, `source_type`, `source_id`, `status`, `snoozed_until?`, `updated_at` | Revision Center | P1 |
| **StoryEntry / PhotoEssay / GameSession / PastPaper** | Future-phase entity records with `user_id`, structured content, provenance/rights metadata, private `storage_reference` where applicable | Phase 3 Modules (8, 9, 10, 16) | P2 |

### 19.3 Ownership, Indexing & Deletion Rules
1. **Mandatory Ownership:** Every user-owned entity carries `user_id`, validated server-side on every read, create, update, and delete operation.
2. **Recommended Index Strategy:** Compound indexes keyed first by `user_id` (plus `updated_at`, `subject_id`, `status`, or `due_at` as queried), unique indexes on `User` auth identifier, `StudentProfile.user_id`, and idempotency keys (`QuizAttempt`, `Message`).
3. **Document Size Discipline:** Never store large binary uploads (PDFs, images, audio) inside ordinary database documents—store only metadata and private object-storage references.
4. **Cascade & Deletion Semantics:**
   - Deleting a **Mistake Bank** entry must **not** delete its source `QuizAttempt` or `AttemptAnswer`.
   - Deleting a **Conversation** deletes its child `Message` records (unless anonymized operational metrics remain without prompt text).
   - Deleting a **FlashcardSet** deletes child `Flashcard` records.
   - Deleting a **User Account** cascades deletion of all user-owned records and private uploaded files according to the documented retention/deletion schedule (retaining only legally required minimal audit metadata where applicable).

---

## 20. Authentication and User Management

| Requirement | Specification |
| :--- | :--- |
| **Auth Solution** | Use an established, maintained authentication solution or vetted standard pattern (**[Open Decision OD-01]**) with secure password hashing (e.g., Argon2/bcrypt) if password-based auth is selected—never custom cryptography. |
| **Core Flows** | Sign up, sign in, sign out, session refresh/expiration, account recovery/password reset, protected route enforcement (both frontend guard and authoritative backend verification). |
| **Session Security** | Secure HTTP-only, `SameSite`, `Secure` (in HTTPS) cookies or securely scoped short-lived tokens following chosen provider best practices; avoid storing sensitive long-lived secrets in `localStorage`. |
| **Authorization** | Deny-by-default server-side authorization verifying record ownership on every single request. Never rely on hidden UI controls for access control. |
| **Rate Limiting** | Strict rate limits on sign-up, sign-in, password reset, and verification flows to deter abuse and credential stuffing. |
| **Age & Minor Check** | Integrate age-bracket / minor onboarding assessment before full account activation once legal guidance confirms required thresholds (**[Open Decision OD-02 & OD-03]**). |
| **Single Role MVP** | Initial MVP supports only the `student` role. Parent/teacher/institutional roles remain out of scope until separate RBAC and consent architecture is designed. |
| **Account Deletion** | Self-service account deletion request in Settings with re-authentication/confirmation and documented cleanup timeline. |

---

## 21. File Upload and Document Processing

*(Primarily **P1** for Doubt Box images/PDFs, My Study Library docs, and Answer Checker uploads; **P2** for Previous Year Papers. Minimal validated avatar upload optionally **P0**.)*

| Requirement | Specification |
| :--- | :--- |
| **Allowed File Types** | Explicit allow-list only (e.g., JPEG/PNG/WebP for images, PDF for study documents — exact list finalized in **[Open Decision OD-05]**). Reject executables, scripts, archives, and unexpected MIME types both client- and server-side (verify magic bytes/content type, not just filename extension). |
| **Size & Page Limits** | Enforce strict max file size and document page limits server-side (**[Open Decision OD-05]**); surface clear limits in the UI before upload. |
| **Client-Side Prep** | Optionally resize/compress large photos client-side before upload to improve mobile reliability and reduce bandwidth. |
| **Private Storage** | Store uploads in **private object storage** with encrypted transit/rest and serve downloads exclusively via short-lived, authorized access URLs—never public buckets or guessable filenames. |
| **Malware / Safety Screening** | Scan uploaded files where hosting infrastructure supports it; quarantine/reject suspicious files cleanly. |
| **OCR Verification Flow** | For handwritten/textbook images, run OCR extraction and show an **editable OCR Preview** so students can correct misread symbols/equations *before* invoking the AI tutor. Offer optional crop/rotate controls. |
| **Background Processing** | Process longer PDF extraction/parsing asynchronously in background jobs, tracking clear statuses: `pending` → `processing` → `ready` → `failed` (with retry/delete). |
| **Prompt-Injection Defense** | Treat extracted text from uploaded documents and images strictly as untrusted data delimited from system instructions. |
| **Copyright Notice** | Show user-rights confirmation before uploading third-party materials (mandatory for Previous Year Papers). |

---

## 22. API and Backend Requirements

> [!NOTE]
> Per document rules, this PRD specifies **logical backend capabilities and contracts** rather than inventing concrete HTTP route URLs, OpenAPI paths, credentials, or unverified provider endpoints. Concrete route paths, request/response schemas, and SDK bindings will be authored in a separate Technical Design Spec prior to implementation.

### 22.1 Logical Service Domains
| Backend Domain | Core Responsibilities | Auth / Authz Rule | Key Safeguards |
| :--- | :--- | :--- | :--- |
| **Auth & Account Domain** | Registration, login, logout, session validation, recovery, account deletion initiation | Public for login/signup; authenticated + recent re-auth for sensitive actions | Strict rate limiting, secure hashing/provider tokens, zero secret logging |
| **Profile & Curriculum Domain** | Read/update `StudentProfile`, manage custom `Subject`/`Topic` CRUD, serve coverage badges | Authenticated owner only (read-only for curated verified subjects) | Schema validation, minimal data enforcement |
| **AI Tutor & Conversation Domain** | Create/list/rename/delete `Conversation`, submit doubt message, stream/return structured AI reply, record feedback/reports | Authenticated owner only | Provider abstraction, timeouts, idempotency key, rate limit/quota, moderation, `UsageRecord` |
| **Study Planning Domain** | CRUD for `StudyPlan` and `StudyTask`, overlap detection, draft AI weekly plan generation | Authenticated owner only | AI drafts never auto-saved; explicit commit required; no silent missed-task shifts |
| **Notes & Library Domain** | CRUD/search for `Note`, AI summarization preview, unified `LibraryItem` indexing/filtering/deletion, signed upload/download coordination | Authenticated owner only | Safe formatting sanitization (XSS prevention), private storage URLs, file validation |
| **Flashcards Domain** | CRUD for `FlashcardSet`/`Flashcard`, AI draft card generation, review rating recording (**P1:** SRS scheduling) | Authenticated owner only | Schema validation on generated cards; owner checks on source references |
| **Assessment Domain (Quiz / Mock Exams)** | Generate validated MCQ quiz/mock exam, serve active attempt **without answer key**, idempotent server-side grading, attempt history, issue reporting | Authenticated owner only | Answer keys strictly server-side until submission; transactional Mistake Bank write; server-anchored timer expiry (P1) |
| **Mistake Bank & Revision Domain** | List/filter/add/remove/status-update mistakes, individual retry evaluation, **(P1)** unified Revision Center aggregation & snooze | Authenticated owner only | Removing mistake never deletes source `QuizAttempt`; honest repeat-count logic |
| **Visual & Exam Prep Domains (P1/P2)** | Mind Map, Root Tree, Answer Checker, Compare & Glossary, Storyteller, Photo Essay, Game Studio, Past Papers | Authenticated owner only | Structured output schema validation, mandatory disclaimers & provenance labels |
| **Focus & Analytics Domain (P1)** | Record `StudySession`, aggregate real dashboard & analytics views with sample counts & formulas | Authenticated owner only | Server-side aggregation strictly from saved records; zero synthetic values |
| **Settings, Consent & Privacy Domain** | Language/notification preferences, consent recording, usage summary, data export/deletion requests | Authenticated owner only | Audit logging (no secrets), retention schedule execution |
| **Health & Ops Domain** | Liveness/readiness checks, error monitoring, latency & cost metrics | Non-sensitive public health ping only; admin metrics restricted | Never expose env vars, DB details, or internal stack traces to clients |

### 22.2 Cross-Cutting Backend Standards
- **Server-side input validation** on every request payload (types, lengths, enums, bounds).
- **Consistent error semantics** returning clear user-safe error categories (`validation`, `unauthorized`, `forbidden`, `not_found`, `rate_limited`, `ai_timeout`, `conflict`, `internal`) without leaking raw stack traces or credentials.
- **CORS & Security Headers** locked down to approved frontend origin(s), HTTPS in production, protective headers enabled.
- **Pagination** required on growing collections (conversation history, messages, notes, library items, quiz attempts, mistakes).
- **Idempotency** required on AI submissions, quiz submissions, and payment/quota-impacting actions if added later.
- **Proposed Stack Baseline:** Node.js + Express.js + TypeScript + MongoDB Atlas + Gemini API behind a provider abstraction (confirm current LTS versions, pricing, limits, and regional compliance before lock-in).

---
## 23. Privacy and Security Requirements

Lumen AI may be used by **minors**. Privacy, student safety, and security are Day-1 architectural requirements, not post-launch checklists.

### 23.1 Privacy & Legal Compliance (India DPDP Readiness)
1. **Data Minimization:** Collect only the minimum personal information strictly necessary to deliver the learning service. Do not ask for home addresses, government IDs, school roll numbers, or invasive profile metadata.
2. **Protection of Minors & Parental Consent Assessment:** Design age-appropriate onboarding and formally assess applicable parental-consent requirements under India's **Digital Personal Data Protection (DPDP) Act**, associated rules, and commencement notifications **before** launching publicly to under-18 students.
3. **Legal Review Gate:** Obtain qualified legal review of DPDP Act compliance, Privacy Policy, Terms of Use, minor safeguards, and grievance redressal workflows prior to public launch. *This PRD checklist alone does **not** constitute legal compliance.*
4. **Retention & Deletion Policy:** Define and publish clear retention schedules for chats, notes, uploaded files, operational logs, backups, and deleted accounts (**[Open Decision OD-09]**). Provide accessible correction and account/data deletion workflows.
5. **Third-Party Vendor Review:** Review data-processing agreements, data location/residency options, retention terms, and model-training opt-out policies for all AI, hosting, database, auth, storage, and analytics vendors before sending student data.
6. **Transparent Privacy Notice:** Present clear, student-readable explanations of what data is stored, why it is processed, how AI providers are involved, and how to delete data or report concerns.

### 23.2 Application, Data & Infrastructure Security
| Security Area | Mandatory Requirement |
| :--- | :--- |
| **Encryption** | Protect data in transit (HTTPS/TLS everywhere) and at rest (managed database and object storage encryption). |
| **Server-Side Authorization** | Enforce ownership checks server-side on every record read/write/delete; prevent insecure direct object references (IDOR). |
| **Secret Management** | Store AI keys, DB credentials, and auth secrets exclusively in deployment environment variables / secret manager—never commit to Git or bundle in frontend code. |
| **Database Network Restriction** | Restrict MongoDB Atlas (or chosen DB) network access via least-privilege credentials and controlled IP/network allow-lists—**never** leave unrestricted public access as the default production setting. |
| **Upload & Content Safety** | Allow-list MIME/magic bytes, enforce size limits, isolate files in private object storage with short-lived access URLs, scan uploads where supported, and sanitize rich text/markdown output to prevent XSS. |
| **Authentication & Rate Limiting** | Use secure hashing/established auth provider; rate-limit auth and AI endpoints; protect against brute force and API cost exhaustion. |
| **Audit & Diagnostic Logging** | Log security/account events (login failures, deletions, permission denials) without ever logging passwords, tokens, API keys, or unnecessary raw student prompt text. |
| **Backups & Recovery** | Enable automated encrypted backups and periodically test restoration procedures before public launch. |
| **Student Safety & Reporting** | Provide a visible path to report harmful, inappropriate, or factually incorrect AI output. Never present the AI as a human teacher, counsellor, or emergency service. Avoid manipulative engagement patterns. |
| **Vulnerability Hygiene** | Keep dependencies updated, scan for known vulnerabilities, avoid executing untrusted user input, and isolate prompt injection from system instructions. |

---

## 24. Accessibility and Responsive Design

### 24.1 Accessibility Baseline
Target **WCAG 2.1 AA** principles across core learning journeys:
- **Keyboard Navigability:** Full keyboard access for sidebar, modals, drawers, tabs, quiz options, flashcard flip/rating, Mind Map text outline, and Root Tree expansion.
- **Visible Focus States:** Distinct, high-contrast focus rings on every interactive control—never stripped with `outline: none` without an accessible replacement.
- **Contrast:** Maintain sufficient text/background and UI-component contrast across light surfaces, badges, and buttons.
- **Non-Colour Signalling:** Always pair semantic colours (correct/incorrect, warning, overdue, exam status) with clear icons and text labels.
- **Labels & Landmarks:** Proper semantic HTML landmarks (`nav`, `main`, `header`), form labels, error announcements (`aria-live` where helpful), and `aria-label` on all icon-only controls.
- **Multilingual Readability:** Load clean Devanagari font fallback so Hindi and Hinglish render accurately with proper line spacing and diacritics.
- **Reduced Motion:** Honour `prefers-reduced-motion` for transitions, flashcard flips, and loaders.
- **Visual Tool Alternatives:** Mandatory text-outline fallback for Mind Map, structured list view for Root Tree, meaningful alt text/captions for Photo Essay, and accessible data tables for Progress & Analytics charts.

### 24.2 Responsive Breakpoint Behaviour
| Viewport Class | Layout Strategy |
| :--- | :--- |
| **Desktop** | Collapsible, scrollable grouped sidebar + compact top bar + multi-column responsive content grid (comfortable max reading width for prose/notes). |
| **Tablet** | Collapsible rail/overlay sidebar + 2-column adaptable cards; stacked editors where split panes become cramped. |
| **Mobile** | Slide-out drawer with all 5 grouped navigation sections + optional compact bottom nav for 4–5 key P0 destinations; single-column cards; adequate touch targets; no horizontal scrolling or squeezed desktop sidebar. |

**Browser Compatibility:** Support current versions of Chrome, Edge, Firefox, and Safari on desktop and mobile where feasible.

---

## 25. Performance and Reliability Requirements

### 25.1 Performance Requirements
- **Fast perceived navigation:** Keep sidebar switches, tabs, and common local interactions snappy using lightweight client bundles.
- **Code Splitting / Lazy Loading:** Lazy-load heavy non-essential modules (rich text math editor, charts, Mind Map canvas, P1/P2 tools) so initial Dashboard load stays fast.
- **Pagination:** Paginate conversation histories, message threads, notes lists, library items, quiz attempts, and Mistake Bank lists.
- **Image Optimization:** Compress/resize uploaded photos client-side where appropriate before sending to backend.
- **Streaming UX:** Stream Doubt Box AI answers when supported cleanly by the chosen provider and host, with fallback for full response rendering.
- **Async Feedback:** Show clear progress states (and cancel options where feasible) for long-running AI generations or background PDF processing.

### 25.2 Reliability & Scalability Requirements
- **Graceful Degradation:** Handle AI provider timeouts, rate limits, and temporary hosting cold starts with honest error states and safe retries—never infinite spinners or blank screens.
- **Duplicate Prevention:** Guard AI submissions, task creation, and quiz submissions against double-clicks and retry duplicates.
- **Draft Preservation:** Retain typed notes, quiz answer selections, and Answer Checker drafts safely on transient network failures until retry succeeds.
- **Clean Separation of Concerns:** Decouple frontend, backend API, database, object storage, and AI provider adapter so components can scale or be swapped independently.
- **Background Jobs:** Offload slow file parsing, bulk document indexing, or future exports to background processing rather than blocking web requests.
- **Monitoring:** Track API error rates, latency, AI failure/timeout rates, background-job failures, and cold-start availability (especially before live demonstrations).
- **Zero Hardcoded Targets Notice:** Specific numeric SLA/latency/uptime targets (e.g., p95 latency, concurrent user capacity) are intentionally **not invented** here and should be benchmarked against chosen hosting tiers and AI provider performance prior to public launch.

---

## 26. Analytics and Product Metrics

Collect **privacy-respecting product health telemetry** without unnecessary personal data or intrusive behavioral surveillance.

### 26.1 Metric Categories
| Category | Core Metrics | What It Validates |
| :--- | :--- | :--- |
| **Activation** | Onboarding completion rate; % asking first doubt; % completing ≥1 follow-on learning action after receiving an answer (save note, generate cards, or take quiz) | Whether new students grasp the connected loop quickly |
| **Engagement** | Weekly active learners (WAL); doubts asked per active learner; notes & flashcards created; quizzes completed; planner tasks completed; Focus Room sessions completed (P1) | Genuine recurring study utility |
| **Learning Workflow (Core Loop)** | Doubt-to-Note conversion; Note-to-Flashcard/Quiz conversion; Quiz-to-Mistake-Review conversion; Revision Center item completion (P1); Planner follow-through | Whether Lumen AI functions as a *connected* companion rather than isolated tools |
| **Quality & Trust** | Helpful vs. Not-Helpful rating ratio; reported incorrect-answer rate; AI latency & failure/timeout rate; cost per successful AI task; OCR correction rate (P1) | Academic reliability, UX clarity, and unit-cost sustainability |

### 26.2 Measurement Guardrails
- **Do not** optimize purely for raw time spent in app (a student efficiently revising and closing the app is a good outcome).
- **Do not** treat high AI message volume as proof of learning.
- **Always** pair engagement metrics with practice completion, mistake review, and quality/error feedback.
- **Never** display fake analytics inside the student-facing UI to inflate perceived engagement.

---

## 27. MoSCoW Prioritisation

Every requirement and module maps to **one** clear MoSCoW tier—resolving prior v1.0 discrepancies explicitly (documented in `docs/PRD_CHANGELOG.md`).

| MoSCoW Tier | Phase | Included Capabilities |
| :--- | :--- | :--- |
| **MUST HAVE** *(P0 — MVP)* | **Phase 1 (MVP)** | • Authentication, secure sessions & Student Profile (data-minimized)<br>• Flexible **My Subjects & Syllabus** (CBSE, ICSE/CISCE, NIOS, State Board, University, Custom + coverage badges)<br>• **Dashboard** (real data only, guided empty state, quick actions)<br>• **Doubt Box** (text Q&A, EN/HI/Hinglish, structured replies, hint mode, history, feedback/report, save-to-notes)<br>• **Smart Notes** (CRUD, folders/tags/subjects, search, saved AI answers, AI summary preview)<br>• **Flashcards** *(basic)* (manual CRUD, editable AI generation from topic/note/answer, flip, confidence rating)<br>• **Quiz & Tests** (topic MCQs, server-side key scoring, explanations, attempt history, retry, report)<br>• **Mistake Bank** (auto-captured wrong answers, manual add/remove, filter, status, retry/revision quiz)<br>• **Study Planner** *(basic)* (exam dates, manual tasks, daily/weekly views, overlap warn, editable AI weekly draft, no silent rescheduling)<br>• **My Study Library** *(basic)* (unified index of saved items, search/filter, delete)<br>• **Settings** (language, notification prefs, privacy/data controls, security, usage view, sign out/delete)<br>• Responsive desktop/tablet/mobile layout, 6 UI states, server-side AI keys, authz, rate limits & basic monitoring |
| **SHOULD HAVE** *(P1 — Phase 2)* | **Phase 2** | • **Doubt Box** image/handwritten upload, editable OCR preview, crop/rotate & PDF/doc Q&A<br>• **Flashcards** spaced repetition scheduling, daily review queue & import/export<br>• **Study Planner** adaptive rebalancing, mistake-driven suggestions & opt-in reminders<br>• **Smart Notes** export/print & richer doc summarization<br>• **My Study Library** validated document uploads, private object storage & background parsing<br>• **My Subjects & Syllabus** verified syllabus mappings (only once actually mapped/checked)<br>• **Mind Map** (editable canvas + accessible text outline)<br>• **Root Tree** (chapter/topic hierarchy, prerequisites, user-tracked status)<br>• **Answer Checker** (formative written feedback, rubric-gated estimate, edit & resubmit)<br>• **Compare & Glossary** (structured table + glossary + save to Notes/Cards)<br>• **Mock Exams** (timed MCQ simulation, mark-for-review, auto-submit)<br>• **Revision Center** (unified rationale-backed revision queue)<br>• **Focus Room** (Pomodoro/custom timer, saved sessions)<br>• **Progress & Analytics** (evidence-based charts, formulas, sample counts)<br>• Expanded Hindi/Hinglish academic quality evaluation |
| **COULD HAVE** *(P2 — Phase 3)* | **Phase 3** | • **Voice input & text-to-speech** (after provider/language quality validation)<br>• **Game Studio** (reusable validated templates; no public leaderboards)<br>• **Storyteller** (labeled fictional narratives, concept highlights, recap, optional quiz — *eligible for early P1 pilot if capacity allows*)<br>• **Photo Essay** (editable visual sequence, provenance labels, rights-cleared imagery)<br>• **Previous Year Papers** (user-uploaded rights-attested repository, provenance badges)<br>• **Mind Map** image/document export<br>• Advanced adaptive study scheduling<br>• Permission-based parent/institutional portals (only after separate privacy & RBAC design) |
| **WON'T HAVE** *(Initial Scope)* | **Excluded** | • Native Android / iOS apps<br>• Live teacher marketplace or live classrooms<br>• Social feeds, public profiles, leaderboards, or student messaging<br>• Fully offline AI<br>• Unrestricted AI-generated game engines<br>• Unverified claims of complete official syllabus or answer-key coverage<br>• Automated high-stakes grading or official marks/rank guarantees<br>• Unauthorized scraping/redistribution of copyrighted textbooks or past papers |

---

## 28. MVP Scope

### 28.1 What Ships in MVP (Phase 1)
The MVP includes exactly the **11 P0 baseline modules**:
1. Dashboard
2. Study Planner *(basic)*
3. Doubt Box *(text)*
4. Smart Notes
5. Flashcards *(basic)*
6. Quiz & Tests
7. Mistake Bank
8. My Study Library *(basic)*
9. My Subjects & Syllabus *(flexible profile)*
10. Settings
11. Student Profile

*(Plus foundational cross-cutting capabilities: authentication, server-side authorization, onboarding, grouped responsive navigation with `Soon` indicators for P1/P2 items, server-side AI provider abstraction, rate limits, feedback reporting, and monitoring.)*

### 28.2 Suggested MVP Implementation Sequence *(Future Engineering Reference — Do Not Execute Yet)*
1. **Foundation:** Design tokens (Stitch), app shell & grouped sidebar, authentication, Student Profile, My Subjects & Syllabus, database ownership/authz pattern, AI provider adapter skeleton.
2. **Core Learning:** Doubt Box (text + history + EN/HI/Hinglish + feedback), Smart Notes (CRUD + search + save-from-doubt + summary), My Study Library basic index.
3. **Practice Loop:** Flashcards (basic CRUD + editable AI generation + flip/rating), Quiz & Tests (server-key scoring + explanations + history), Mistake Bank (auto-capture + filter + retry).
4. **Planning & Hub:** Study Planner (manual tasks + exam dates + editable AI weekly draft), Dashboard wired strictly to real saved records.
5. **Hardening & Polish:** Settings & account deletion flow, responsive mobile QA, all 6 UI states, keyboard/accessibility checks, rate limits, security/IDOR testing, error/latency monitoring, and AI evaluation suite.

### 28.3 Explicit MVP Boundary Rule
> Every visible navigation tab in the MVP build must either **work end to end** (P0) or be clearly marked as **Coming Soon (Phase 2 / Phase 3)**. Never ship a static mockup disguised as a functioning AI feature.

---

## 29. Phase 2 and Phase 3 Roadmap

### Phase 2 — Comprehension, Exam Readiness & Execution *(P1)*
**Entry Gate:** Core MVP (Workflow A + basic Workflow B) passes functional, IDOR security, UX, and initial AI evaluation gates.
- **Visual Understanding:** Mind Map (with text outline fallback) + Root Tree (prerequisites & user-tracked status).
- **Deeper Practice & Revision:** Revision Center + Mock Exams + Flashcards Spaced Repetition & daily queue.
- **Exam Prep Quality:** Answer Checker (formative rubric-gated feedback) + Compare & Glossary.
- **Focus & Truthful Insights:** Focus Room + Progress & Analytics (sample-annotated formulas).
- **Multimodal & Document Expansion:** Doubt Box image/handwritten upload with mandatory editable OCR preview; PDF/document upload in Library/Doubt Box; optional Notes export/print; Study Planner adaptive rebalancing & opt-in reminders; curated *verified* syllabus datasets (only where actually mapped and checked).

### Phase 3 — Creative Learning, Archives & Ecosystem Expansion *(P2)*
**Entry Gate:** Phase 2 stability, AI cost controls, OCR/language quality metrics, and legal/copyright reviews satisfied.
- **Creative & Interactive Modes:** Storyteller *(may be pulled into a late P1 pilot if core P1 finishes smoothly)*, Game Studio (reusable validated templates), Photo Essay (rights-cleared / labeled illustrations).
- **Archives & Exports:** Previous Year Papers (user-uploaded rights-attested repository), Mind Map export.
- **Voice & Advanced Adaptation:** Voice input / TTS (strictly post-quality-validation for EN/HI/Hinglish); richer adaptive scheduling.
- **Future Governance-Gated Exploration:** Optional permission-based parent/teacher/institutional dashboards—only after dedicated privacy, consent, and RBAC architecture reviews.

---

## 30. Testing Strategy

### 30.1 Functional & Integration Testing
- Auth lifecycle: sign-up, sign-in, sign-out, recovery, expired session handling, protected route redirects.
- Academic profile & custom subjects: create/edit/archive across CBSE, ICSE/CISCE, NIOS, State Board, University, Custom; honest coverage badges.
- Connected workflows: Doubt → Note → Flashcards → Quiz → Mistake Bank → Dashboard metrics; Study Planner task completion → Dashboard; Study Planner overlap warning & no-silent-reschedule.
- Quiz integrity: answer keys absent from pre-submission responses; double-submit creates exactly one attempt; score matches server key; wrong answers enter Mistake Bank, correct do not; deleting a mistake leaves `QuizAttempt` intact.
- Uploads (P1/P2): reject disallowed MIME/magic bytes and oversized files; private URLs expire and block cross-user access.
- Account deletion: removes owned records per documented cascade/retention policy.

### 30.2 Security & Authorization Testing
- **Cross-user isolation (IDOR):** Verify User A cannot read, list, update, download, or delete User B's profile, subjects, conversations, messages, notes, flashcards, quizzes, attempts, mistakes, library items, or plans.
- Client inspection: confirm zero API keys, DB credentials, or stack traces leak to browser bundles or responses.
- Rate-limiting checks on auth and AI endpoints; XSS sanitization on rich text notes/AI markdown; prompt-injection resilience tests.

### 30.3 AI Quality Evaluation Suite
Build a representative test set spanning **maths, science, humanities, and languages** across **Classes 6–10, 11–12, and college levels**, tested **separately** in **English, Hindi, and Hinglish**:
- Step-by-step maths/science calculation accuracy and units.
- Age/level appropriateness and clarity (no unexplained jargon).
- Ambiguous-question handling (asks clarification or states assumptions).
- Hallucination checks (refuses to invent textbook page numbers, citations, or official answer keys).
- MCQ validation (one unambiguous correct option, non-duplicate distractors, consistent explanation).
- Answer Checker checks (no numeric mark without rubric + max marks; disclaimer always present).
- Safety & moderation checks (age-appropriate output, prompt-injection resistance, non-human/non-counsellor boundary).
- OCR evaluation (P1): typed vs. photographed vs. handwritten samples before wide rollout.

### 30.4 UX, Responsive & Accessibility Testing
- First-time student usability check: locate Doubt Box and complete *Doubt → Note → Quiz → Mistake Bank* without guidance.
- Responsive checks across desktop, tablet, and mobile viewports (no horizontal overflow, usable drawer/bottom nav).
- Keyboard-only walkthrough for core flows, visible focus indicators, screen-reader labels on icon buttons, colour-independent statuses, reduced motion, and Devanagari rendering checks.
- All 6 UI states verified per implemented screen (populated, empty, loading, error/retry, success, disabled/limited).

### 30.5 Feature Release Gate
No feature may be marked **Complete** until:
1. Its primary end-to-end user journey passes.
2. Data persists accurately across page reloads.
3. Server-side authorization is verified via negative tests (User A vs. User B).
4. All applicable UI states exist (empty, loading, error/retry, success, disabled).
5. Responsive desktop/tablet/mobile behaviour is checked.
6. Basic accessibility checks pass.
7. AI-powered features have a documented evaluation plan and pass initial quality checks.

---

## 31. Acceptance Criteria

Consolidated release-level testable criteria (complementing module-level criteria in [Section 10](#10-detailed-functional-requirements)):

| AC ID | Scenario / Capability | Verifiable Pass Criterion (Given / When / Then) | Tier |
| :--- | :--- | :--- | :---: |
| **AC-01** | Onboarding & Profile | **Given** a new user, **when** they sign up, select any curriculum (or Custom), skip optional fields, and enter the app, **then** they land on Dashboard showing a guided empty state with zero fake metrics. | P0 |
| **AC-02** | Flexible Curriculum Honesty | **Given** an unmapped board or custom subject, **when** displayed in My Subjects & Syllabus, **then** its badge reads `User-Defined`, `Partially Mapped`, or `Not Yet Available`—never `Verified`. | P0 |
| **AC-03** | Structured Multi-Language Doubt | **Given** a student selects Hindi, Hinglish, or English and submits a text question, **when** the AI responds, **then** the response is structured, saved to history, uses the selected language, and never exposes API keys client-side. | P0 |
| **AC-04** | Retry Idempotency | **Given** a transient AI request failure, **when** the student clicks *Retry*, **then** no duplicate user message is persisted. | P0 |
| **AC-05** | Doubt-to-Note Hand-off | **Given** an AI explanation in Doubt Box, **when** the student clicks *Save to Smart Notes*, **then** a searchable note is created retaining the original question, subject context, and provenance tag. | P0 |
| **AC-06** | Editable Flashcards | **Given** a student generates flashcards from a note, topic, or doubt, **when** drafts return, **then** every card is editable/deletable before saving, and rating cards during study updates persisted counts. | P0 |
| **AC-07** | Server-Side Quiz Grading | **Given** an active MCQ quiz, **when** the student inspects pre-submission network data, **then** answer keys are absent; **when** submitted (even double-clicked), **then** exactly one server-scored attempt saves with explanations. | P0 |
| **AC-08** | Mistake Bank Integrity | **Given** a submitted quiz containing both right and wrong answers, **when** saved, **then** only wrong answers enter Mistake Bank; deleting a mistake leaves the original quiz attempt untouched. | P0 |
| **AC-09** | Planner Consent Controls | **Given** an AI-suggested weekly plan or overdue task, **when** viewed, **then** AI plans do not save until confirmed and overdue tasks never move silently without student approval. | P0 |
| **AC-10** | Truthful Dashboard | **Given** recorded task completions and quiz attempts, **when** Dashboard reloads, **then** every displayed value matches persisted DB records exactly; no invented streaks/hours exist. | P0 |
| **AC-11** | Multi-User Data Isolation | **Given** two authenticated students (A and B), **when** Student A attempts to access or modify any Student B record ID, **then** the server rejects the request with no data leakage. | P0 |
| **AC-12** | Phase Honesty | **Given** an MVP build showing P1/P2 sidebar tabs, **when** a student opens an unimplemented tab, **then** it displays a clear *Coming Soon* preview—never a fake functional AI screen. | P0 |
| **AC-13** | OCR Verification (P1) | **Given** an uploaded handwritten/textbook image, **when** OCR completes, **then** extracted text appears in an editable preview prior to calling the AI tutor. | P1 |
| **AC-14** | Answer Checker Boundary (P1) | **Given** a written answer submitted *without* a rubric and mark allocation, **when** evaluated, **then** qualitative formative feedback is shown with **no** numeric mark and a visible non-official disclaimer. | P1 |
| **AC-15** | Visual Accessibility (P1) | **Given** a saved Mind Map, **when** viewed on mobile or via keyboard, **then** an accessible synchronized Text Outline view exposes all nodes and edits cleanly. | P1 |
| **AC-16** | Analytics Transparency (P1) | **Given** sparse quiz history, **when** opening Progress & Analytics, **then** formulas and sample counts appear alongside percentages and weak-topic callouts show *Not enough data yet*. | P1 |

---

## 32. Risks and Mitigation

| Risk | Likelihood / Impact | Mitigation Strategy |
| :--- | :--- | :--- |
| **AI produces inaccurate academic answers** | High / High | Level-specific structured prompting, evaluation sets across subjects/languages, explicit uncertainty disclosure, source vs. general badges, report-answer loop |
| **API/inference costs spike with usage** | Medium / High | Per-user/feature quotas, rate limits, provider abstraction enabling right-sized model routing, `UsageRecord` cost telemetry, caching safe non-personal content where appropriate |
| **Handwriting OCR is unreliable** | High / Medium | Gate behind P1 rollout, require editable OCR preview before asking, add crop/rotate, test handwritten samples thoroughly before broad launch |
| **Curriculum coverage is overstated** | Medium / High | Honest coverage status badges (`Verified`, `Partially Mapped`, `User-Defined`, `Not Yet Available`); never claim unverified syllabus alignment |
| **Scope creep (23 modules delaying launch)** | High / High | Strict P0 (11 modules) MVP boundary; mark P1/P2 visibly as *Coming Soon*; complete core connected loop deeply before expanding |
| **Student data exposure / IDOR** | Low / Critical | Deny-by-default server-side authz on every endpoint, private object storage with short-lived URLs, restricted DB network access, security tests in release gate |
| **Minors' privacy & DPDP obligations** | Medium / Critical | Data minimization, age-appropriate onboarding, parental consent assessment, legal review of India DPDP Act & rules prior to public launch |
| **Hindi / Hinglish quality lags English** | Medium / Medium | Dedicated Hindi/Hinglish test suites, Devanagari typography support, independent quality gates before voice/TTS launch |
| **Hosting cold starts or provider outages** | Medium / Medium | Demo readiness checks, health endpoint monitoring, graceful retry/timeout UI states, draft preservation |
| **Copyright issues in uploads / past papers / images** | Medium / High | Rights-attestation checkbox, private-only storage for user uploads, clear attribution/AI-illustration labels, no scraping, takedown procedure |
| **Prompt injection via questions or uploaded docs** | Medium / Medium | Treat user text & extracted document text strictly as untrusted data, strict schema validation for structured outputs, output moderation |

---

## 33. Assumptions and Open Decisions

### 33.1 Clearly Separated Classification
- **Confirmed Baseline Requirements:** Product name/tagline, core philosophy (`ASK → UNDERSTAND → CREATE → PRACTICE → REVISE → IMPROVE`), all 23 grouped destinations, connected workflows A–D, flexible Indian board/university/custom profiles, EN/HI/Hinglish support, evidence-based metrics, honest AI/provenance rules, privacy-by-design & minors protection, white/off-white + indigo/violet aesthetic, non-goals, and definition of done.
- **Working Assumptions (To Validate):**
  - **[Assumption A-01]** Students perceive a connected doubt → notes → practice → mistake workflow as meaningfully better than separate standalone tools (validate via prototype testing & interviews).
  - **[Assumption A-02]** Web-first responsive UX covers the majority of initial pilot/competition-demo needs before native mobile apps are built.
  - **[Assumption A-03]** React + Vite + TypeScript + Tailwind CSS (frontend), Node.js + Express + TypeScript (backend), MongoDB Atlas (database), Gemini API (AI), Vercel + Render (hosting) fit initial budget, performance, and team skill—validate current versions, free/paid tier limits, and DPDP vendor terms before locking.
  - **[Assumption A-04]** Hindi/Hinglish quality from the selected AI provider meets acceptable academic clarity (validate via dedicated evaluation set).
  - **[Assumption A-05]** Initial Flashcards generation is useful at P0 even prior to P1 spaced-repetition scheduling.
- **Future Suggestions (Non-Binding):** Command palette (`Ctrl+K`), pinned/recent tools strip, optional early P1 pilot of Storyteller if core P1 finishes early, and future RBAC design for parent/institutional roles.

### 33.2 Open Decisions to Resolve Before Production Launch
| ID | Open Decision | Target Timing |
| :--- | :--- | :--- |
| **OD-01** | Final authentication provider/approach and account recovery flow | Before MVP implementation starts |
| **OD-02** | Exact target age range and whether under-18 students are onboarded at initial public launch | Before public beta |
| **OD-03** | Legal/privacy review of India's DPDP Act, applicable rules, commencement dates, and exact parental-consent implementation | Before public launch |
| **OD-04** | Final AI provider/model tiering per feature after quality, latency, Hindi/Hinglish, and cost benchmarking | Before MVP AI wiring freeze |
| **OD-05** | Exact allowed upload file types, max file sizes, document page caps, and private object storage vendor | Before P1 upload build |
| **OD-06** | Whether voice input / TTS is required for public beta or strictly Phase 3 | Before Phase 2 planning |
| **OD-07** | Which specific Indian board/class or university datasets (if any) will be mapped and officially verified for initial launch | Before claiming any `Verified` badge |
| **OD-08** | Notification channels (in-app, email, push) and opt-in consent mechanics | Before P1 reminders |
| **OD-09** | Exact data retention, backup expiration, and deleted-account purge schedule | Before public launch |
| **OD-10** | Pricing model, free-tier AI usage quotas, and paid plan limits (if any) | Before public launch |
| **OD-11** | Exact minimum attempt threshold before Progress & Analytics / Revision Center flags a *possible weak topic* | Before P1 Analytics build |
| **OD-12** | Concrete HTTP API route paths, OpenAPI contract, and MongoDB index definitions | Technical Design Spec phase |

---

## 34. Definition of Done

Lumen AI's **first MVP release** is ready for a pilot or competition demonstration when **every** condition below is verified true:

1. A student can sign up / sign in and configure a flexible academic profile (or skip optional fields) with zero unnecessary sensitive data collected.
2. The student lands on a polished, responsive Dashboard displaying only real recorded data (and honest empty states for a new account).
3. The student can ask an academic text question in **Doubt Box** (English, Hindi, or Hinglish) and receive a structured, level-appropriate explanation with follow-up support and zero exposed API keys.
4. The student can save that explanation directly to **Smart Notes** without retyping, preserving question and subject context.
5. The student can generate an editable **Flashcard** set from the note/doubt/topic, save it, flip cards, and record confidence ratings.
6. The student can generate, take, and submit a **Quiz & Tests** MCQ set graded server-side from the stored answer key with explanations shown post-submission.
7. Incorrect answers from that quiz appear automatically in **Mistake Bank** (and can be filtered, retried, or removed without erasing the original quiz attempt).
8. The student can add or confirm a revision task in **Study Planner** (with no silent rescheduling of missed tasks and overlap warnings active).
9. Resulting real activity (completed tasks, quiz accuracy, open mistakes, recent items) updates accurately on **Dashboard** and **My Study Library**.
10. All **11 P0 modules** pass functional, accessibility, responsive (desktop + mobile), and cross-user isolation (User A vs. User B) checks, while every visible **P1/P2** tab clearly displays a *Coming Soon* preview rather than a fake working AI feature.
11. Required privacy, safety, disclaimer, rate-limiting, and error/retry safeguards are live (and DPDP legal review + open production decisions remain tracked as hard gates before open public launch to minors).

---

*End of Document — Lumen AI PRD v2.0 | Final Principle: Build fewer features deeply before building many features superficially. Every visible tab must either work genuinely or be transparently labeled as coming soon.*
