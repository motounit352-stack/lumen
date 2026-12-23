# Dashboard Design Direction — Lumen AI

The **Dashboard** is the student's calm daily home base—summarizing real recorded activity, today's tasks, upcoming exams, and evidence-based next actions without vanity clutter.

---

## 1. Stitch-vs-PRD Reconciliation (Important)
The earlier Stitch prototype (`1._dashboard/screen.png`) established the exact visual polish we want (white cards on `#F8F8FC`, Indigo/Violet accents, asymmetric 2-column bento, clean quick-action strip), **but introduced elements prohibited by `PRD.md`**:
- **Remove:** `14d Streak • 2,450 XP` top-bar pill and `Streak & XP` KPI card (PRD §5 & §7.1 forbid manipulative streak mechanics and XP gamification).
- **Remove:** Unsubstantiated `76% syllabus mastery` or fabricated `18.5 hrs` / `11/14 chapters` percentages when no real sessions/attempts exist.
- **Keep & Refine:** Personalized greeting, 4-card Quick Actions strip, Today's Tasks card, Recorded Activity cards (populated strictly from saved DB records), Upcoming Exams widget, Continue Learning / Recent Tools, AI Recommendations with explicit reasons, and a dedicated First-Use Empty State.

---

## 2. Dashboard Section Blueprint

### A. Welcome Header & Primary CTA
- **Left:** Personalized greeting (`"Good morning, Aarav"` or `"Welcome back"` if name unset) + single factual context line (`"Class 12 • CBSE"` or `"Independent Learning • Custom"`—never `"76% mastery"`).
- **Right:** Two clear actions: Secondary `"View Study Plan"` + Primary `"Ask Doubt Box"` (`#3525CD`).

### B. Quick Actions Strip (4 Equal Cards)
Calm interactive tiles (`#FFFFFF`, `1px solid #C7C4D8`, hover border `#4F46E5`):
1. **Doubt Box** — *"Ask a question (EN / HI / Hinglish)"*
2. **Smart Notes** — *"Create or search notes"*
3. **Flashcards** — *"Review or generate cards"*
4. **Quiz & Tests** — *"Start a topic MCQ quiz"*

### C. Recorded Activity Row (3–4 Truthful Metric Cards)
*Only render real numbers from saved records; show clean `0` or `"No sessions yet"` guidance when empty:*
1. **Today's Plan:** `X / Y tasks done` with real progress bar (or *"No tasks scheduled today"* + link to Study Planner).
2. **Quiz Accuracy:** Real average across completed attempts + sample note (e.g., `"80% across 3 quizzes"`—or *"Take your first quiz"*).
3. **Open Mistakes:** Real count in Mistake Bank (e.g., `"4 items to review"`—or *"No mistakes recorded"*).
4. **Next Exam / Focus Time:** Nearest student-entered exam countdown (e.g., `"Physics Pre-Board • 4 Jan"`) or recorded Focus Room hours once P1 Focus Room ships.

### D. Main Asymmetric Workspace Grid (`7/5` or `8/4` Split on Desktop)
- **Left Column (Primary Focus):**
  1. **Today's Planned Tasks:** Interactive checklist from Study Planner (checkbox, task title, subject chip, duration, priority). Toggling updates Dashboard counts immediately.
  2. **Continue Learning / Recent Activity:** Links back to the student's most recent Doubt Box thread, Smart Note, or Flashcard set—sourced strictly from real timestamps.
- **Right Column (Guidance & Context):**
  1. **Recommended Next Steps:** Evidence-backed suggestion cards with a **mandatory short reason** (e.g., *"Revise Fractions: 3 recent quiz questions were incorrect"* → `"Open Mistake Bank"`). Soft `#F3E8FF` / `#712AE2` AI accent.
  2. **Upcoming Exams:** Chronological list of student-entered exam dates with concise days-left badges (hidden/replaced by `"Add an exam date"` prompt if none entered).
  3. **Subject Snapshot (Real Counts Only):** List of the student's configured subjects showing real counts (e.g., `4 notes • 2 quizzes`)—never fake chapter mastery percentages.

---

## 3. First-Use Empty State (New Student)
When a brand-new student lands on Dashboard after onboarding:
- Show the Welcome Header + Quick Actions Strip.
- Replace empty task/metric/recommendation blocks with a calm **Getting Started Card** (3–4 simple checklist steps: *1. Confirm your subjects*, *2. Ask your first doubt in Doubt Box*, *3. Save a note or take a 5-question quiz*) and zero synthetic charts or `0%` shame badges.
