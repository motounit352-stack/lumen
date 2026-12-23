# Module Design Guidelines (All 23 Modules) — Lumen AI

Every module shares the same design tokens, typography, and sidebar shell, while adopting a **purpose-built layout** suited to its specific learning task—never 23 identical card grids.

---

## MY LEARNING (Modules 1–7)

### 1. Dashboard (`P0`)
- **Visual Purpose:** Calm daily command hub surfacing real tasks, recent work, and reasoned next steps.
- **Layout:** Asymmetric `7/5` bento below Welcome Header, 4-card Quick Actions, and 3–4 truthful KPI cards (see [DASHBOARD_DESIGN.md](./DASHBOARD_DESIGN.md)).
- **Key Components:** Greeting header, Quick Action tiles, Interactive Today's Tasks list, AI Recommendation card (with reason), Upcoming Exams card, Recent Activity feed.
- **Hierarchy:** Greeting & Today's Tasks first → Quick Actions → Recommendations & Exams → Subject counts.
- **Actions:** Primary: *Ask Doubt Box*; Secondary: *View Study Plan*, toggle tasks, open recommendations.
- **States:** Empty: 3-step *Getting Started* card (no fake metrics); Loading: matching card skeletons; Error: per-card retry without breaking whole page; Responsive: stacks to 1 column on mobile.

### 2. Study Planner (`P0 basic | P1 adaptive`)
- **Visual Purpose:** Turn exam dates and available hours into a calm, controllable schedule.
- **Layout:** Top header + Exam Dates & Availability strip → View Switcher (**Daily** / **Weekly**) + Calendar/List timeline + right/drawer **AI Plan Draft** preview panel.
- **Key Components:** View toggle, Exam Countdown chips, Task cards (checkbox, duration, priority, subject chip), Conflict overlap alert banner, Overdue/Missed Task approval bar, AI Weekly Plan Preview modal/drawer.
- **Hierarchy:** Today's/This Week's schedule → Overdue prompt (if any) → Exam dates.
- **Actions:** Primary: *+ Add Task* / *Generate Weekly Plan*; Secondary: *Reschedule*, *Reorder*, *Confirm & Save Draft*.
- **States:** Empty: guide to add exam date or first manual task; Loading: timeline skeletons + AI draft spinner; Error: inline overlap warning & retryable save; Responsive: Weekly columns collapse to Day-by-Day tabs on mobile.

### 3. Doubt Box (`P0 text | P1 image/PDF/OCR/voice`)
- **Visual Purpose:** Distraction-free conversational tutoring optimized for reading structured explanations.
- **Layout:** Two-pane workspace: collapsible left **Conversation History (`280px`)** + main centered **Chat Thread (`760px` max width)** with sticky bottom Composer.
- **Key Components:** History list (search, rename, delete), Context Bar (Subject, Language: `EN/HI/Hinglish`, Mode: `Guided Hint / Full Explanation`), Structured AI Reply Card (Short Answer, Steps, Example, Recap, Provenance badge), Action Toolbar (*Copy*, *Save to Smart Notes*, *Generate Flashcards*, *Generate Quiz*, *Helpful/Report*), Composer (P1 image/PDF upload + editable OCR preview modal gated `Soon` until P1).
- **Hierarchy:** Active AI explanation steps & formulas dominate; secondary actions sit cleanly in the reply footer.
- **Actions:** Primary: *Send Doubt*; Secondary: *Save to Smart Notes*, *Generate Quiz/Flashcards*, *Retry*.
- **States:** Empty: subject-aware starter prompts + AI limits note; Loading: streaming caret / structured skeleton; Error: idempotent *Retry* (never duplicates user message); Responsive: history moves to slide-over drawer on tablet/mobile.

### 4. Smart Notes (`P0 | P1 export`)
- **Visual Purpose:** Focused personal knowledge notebook connected to doubts, flashcards, and quizzes.
- **Layout:** Three-zone or two-pane workspace: collapsible **Subject/Folder Filter (`220px`)** + **Note List (`280px`)** + clean **Rich Text Editor (`flex-1`, `720px` prose width)** with optional slide-out **AI Summary** drawer.
- **Key Components:** Search & tag filter bar, Note cards (title, snippet, source badge e.g. *From Doubt Box*, timestamp), Formatting toolbar (Headings, Lists, Code/Math), Non-destructive AI Summary preview panel, Downstream CTA bar (*Create Flashcards*, *Create Quiz*).
- **Hierarchy:** Note title & editor body first; metadata/tags & timestamps subtle at top/bottom.
- **Actions:** Primary: *+ New Note*; Secondary: *Summarize*, *Create Flashcards*, *Create Quiz*, *Delete*.
- **States:** Empty: prompt to write note or save from Doubt Box; Loading: list + editor skeletons; Error: unsaved-draft protection + retry save; Responsive: mobile navigates List → Editor view cleanly.

### 5. Flashcards (`P0 basic | P1 SRS`)
- **Visual Purpose:** High-focus active recall with crisp front/back card interaction.
- **Layout:** Two modes: (1) **Deck Library Grid** (3-col desktop, subject filter + *Generate Set* CTA) and (2) **Centered Study Stage (`640px` card)** with top progress bar and bottom 4-button confidence bar.
- **Key Components:** Set cards (total/reviewed/due counts), Editable AI Card Generator preview list, 3D/Fade Flip Card, 4-button Rating Bar (*Again*, *Hard*, *Good*, *Easy*), Session Complete summary.
- **Hierarchy:** Card prompt/answer fills the stage; secondary edit/flip hints sit quietly below.
- **Actions:** Primary: *Study Deck* / *Flip Card* / Confidence rating; Secondary: *+ New Set*, *Generate from Note/Topic*, *Edit Cards*.
- **States:** Empty: prompt to create set manually or generate from Notes/Doubt Box; Loading: deck skeletons / card generation progress; Error: preserves unsaved card edits on save failure; Responsive: full-width swipeable/tappable card on mobile.

### 6. Quiz & Tests (`P0`)
- **Visual Purpose:** Clean, credible practice testing with immediate post-submit learning.
- **Layout:** Three-stage flow: (1) **Setup Configurator** (subject, topic/source, difficulty, count, language) → (2) **Distraction-Free Quiz Runner** (centered `740px` question card + compact Question Navigator) → (3) **Results & Explanations Review**.
- **Key Components:** Setup form, Top progress bar, Single-question card with accessible radio option rows, Submit Confirmation modal (warns if unanswered), Post-submit Scorecard + per-question Explanation cards (icon + text status), Attempt History table, *Report Question* modal.
- **Hierarchy:** Active question & options during test; score + wrong-answer explanations post-submit.
- **Actions:** Primary: *Generate Quiz* / *Submit Quiz*; Secondary: *Retry New Set*, *View in Mistake Bank*, *Report*.
- **States:** Empty: prompt to start first quiz or generate from note; Loading: generation skeleton; Error: retains selected answers locally on submit failure; Responsive: Question Navigator collapses to compact pill strip on mobile.

### 7. Mistake Bank (`P0`)
- **Visual Purpose:** Calm, systematic review of incorrect answers without shame.
- **Layout:** Top **Summary Strip** (Open / Reviewed / Repeated counts) + **Filter Bar** (subject, topic, status, date) + **Expandable Mistake Cards** showing side-by-side *Your Answer* vs. *Correct Answer* + *Explanation*.
- **Key Components:** Filter bar, Mistake comparison cards, *Repeated Mistake* badge (only when `>= 2` attempts), Manual Add modal, *Retry Question* inline drawer, *Generate Revision Quiz* CTA.
- **Hierarchy:** Question prompt & *Correct vs. Your Answer* comparison first; explanation & retry controls immediately beneath.
- **Actions:** Primary: *Generate Revision Quiz* / *Retry*; Secondary: *Mark Reviewed*, *Ask Doubt Box*, *Remove* (explains original quiz attempt stays intact).
- **States:** Empty: encouraging message (*"No recorded mistakes yet"*); Loading: card skeletons; Error: retryable status/delete error; Responsive: side-by-side answer comparison stacks vertically on mobile.

---

## LEARN VISUALLY (Modules 8–12)

### 8. Game Studio (`P2 — Soon`)
- **Visual Purpose:** Lightweight, age-appropriate template mini-games for active recall.
- **Layout:** **Template Gallery** (Match Pairs, Word Puzzle, Concept Sorting, Quick Challenge) → **Objective & Setup Banner** → **Centered Game Board** (zero public leaderboards).
- **Key Components:** Template cards, Learning Objective card, Interactive Board (with keyboard-accessible pairing/sorting controls), Completion Recap card.
- **Hierarchy:** Learning objective & active game board central; score summary post-completion.
- **Actions:** Primary: *Start Game*; Secondary: *Replay*, *Switch Template*.
- **States:** Empty/Pre-launch: `Coming Soon (Phase 3)` preview explaining the 4 templates; Loading: board generation loader; Error: schema-validation fallback; Responsive: touch-friendly tap-to-match on mobile.

### 9. Storyteller (`P2 — Soon`)
- **Visual Purpose:** Narrative comprehension clearly separated from factual syllabus takeaways.
- **Layout:** Top/left compact **Story Configurator** (topic, subject, level, language, length) → Centered **Editorial Reading Column (`680px`)** with highlighted concept chips + bottom **Factual Recap** card.
- **Key Components:** Config form, Prominent *Fictional Analogy* banner, Sectioned Story reader, Highlighted Concept popovers, Factual Recap box, *Save to Notes* & *Optional Quiz* CTAs.
- **Hierarchy:** Clear fictional-analogy label + story prose → Factual Recap.
- **Actions:** Primary: *Generate Story*; Secondary: *Save to Smart Notes*, *Check Understanding Quiz*.
- **States:** Empty/Pre-launch: `Coming Soon` preview + example themes; Loading: reading skeleton; Error: moderation/timeout retry; Responsive: single reading column on mobile.

### 10. Photo Essay (`P2 — Soon`)
- **Visual Purpose:** Sequential visual storytelling with transparent illustration vs. photo provenance.
- **Layout:** Horizontal or vertical **Ordered Panel Sequence** (editable cards with visual frame, provenance pill, caption editor, takeaway) + **Slideshow Preview** toggle.
- **Key Components:** Topic bar, Reorderable Panel cards, Provenance badges (`AI Illustration` vs. `Sourced Photo` vs. `Text Placeholder`), Alt-text/Caption editor, *Save to Library* CTA.
- **Hierarchy:** Visual panel + provenance label → caption & takeaway.
- **Actions:** Primary: *Generate Sequence* / *Save*; Secondary: *Reorder*, *Preview*, *Edit Caption*.
- **States:** Empty/Pre-launch: `Coming Soon (Phase 3)` preview; Loading: panel-by-panel progress; Error: broken visual degrades gracefully to alt-text card; Responsive: vertical swipeable cards on mobile.

### 11. Mind Map (`P1 — Soon`)
- **Visual Purpose:** Spatial concept relationships with guaranteed mobile/keyboard accessibility.
- **Layout:** Top Toolbar (Topic/Note source, **Visual Canvas / Text Outline** toggle, Zoom/Fit, *Save*) + Full-bleed **Interactive Node Canvas** (or synchronized **Indented Text Outline**).
- **Key Components:** View switcher, Zoom/Pan controls, Editable Mind Map nodes with expand/collapse handles, Synchronized Text Outline view, *Save to Library* & *Send Outline to Notes* buttons.
- **Hierarchy:** Central topic node & Level-1 branches clear; subtopics collapsible.
- **Actions:** Primary: *Generate Mind Map* / *Save*; Secondary: *Add Node*, *Toggle Outline*, *Send to Notes*.
- **States:** Empty/Pre-launch: `Coming Soon (Phase 2)` preview; Loading: canvas skeleton; Error: retains unsaved node edits on retry; Responsive: defaults to **Text Outline** on small mobile screens with optional pan-canvas toggle.

### 12. Root Tree (`P1 — Soon`)
- **Visual Purpose:** Prerequisite and syllabus hierarchy (`Subject → Chapter → Topic → Subtopic`).
- **Layout:** Subject & **Coverage Status Banner** (`User-Defined` / `Partially Mapped` / `Verified`) + Interactive **Collapsible Tree List** + right/bottom **Topic Detail Drawer** (prerequisites, user status, quick links).
- **Key Components:** Coverage badge, Tree rows (expand/collapse + user status pill: *Not Started / Learning / Practising / Completed*), Prerequisite link chips, *Add Custom Topic* modal.
- **Hierarchy:** Subject coverage honesty banner → chapter/topic hierarchy → prerequisite links.
- **Actions:** Primary: *Update Topic Status* / *+ Add Custom Topic*; Secondary: *Ask Doubt Box*, *Take Topic Quiz*.
- **States:** Empty/Pre-launch: `Coming Soon (Phase 2)` preview; Loading: tree row skeletons; Error: retryable status update; Responsive: detail drawer becomes bottom sheet on mobile.

---

## EXAM PREPARATION (Modules 13–17)

### 13. Answer Checker (`P1 — Soon`)
- **Visual Purpose:** Formative feedback on descriptive answers with clear non-official boundaries.
- **Layout:** Split desktop view (`50/50`): Left **Question, Answer Editor & Optional Rubric/Marks**; Right **Formative Feedback Report** (with prominent *"Not an official mark"* banner).
- **Key Components:** Disclaimer banner, Answer composer, Optional Rubric accordion, Structured Feedback cards (Strengths, Missing Concepts, Clarity, Language, Rubric-gated Estimate), *Edit & Resubmit* + Draft History toggle.
- **Hierarchy:** Non-official disclaimer & Missing Concepts first; optional estimate shown *only* when rubric + max marks exist.
- **Actions:** Primary: *Check Answer* / *Resubmit*; Secondary: *Save Improved Answer to Notes*.
- **States:** Empty/Pre-launch: `Coming Soon (Phase 2)` preview; Loading: structured feedback skeleton; Error: preserves student's draft safely; Responsive: Feedback stacks cleanly below Editor on mobile.

### 14. Compare & Glossary (`P1 — Soon`)
- **Visual Purpose:** Resolve confusing concept pairs and maintain a searchable personal glossary.
- **Layout:** Segmented Mode Tabs (**Compare Two Concepts** | **Personal Glossary**) → Input/Search bar → Structured **Side-by-Side Comparison Table** or **Alphabetical/Subject Glossary Cards**.
- **Key Components:** Mode switcher, Concept A vs. B inputs, Responsive Comparison Table (Definitions, Similarities, Differences, Examples), Glossary search & subject chips, *Save to Notes / Flashcards* buttons.
- **Hierarchy:** Clear criteria rows in Compare; Term + concise definition in Glossary.
- **Actions:** Primary: *Compare* / *+ Add Term*; Secondary: *Save to Notes*, *Convert to Flashcards*.
- **States:** Empty/Pre-launch: `Coming Soon (Phase 2)` preview; Loading: table/card skeletons; Error: retryable generation; Responsive: Comparison table converts to stacked criteria cards on mobile.

### 15. Mock Exams (`P1 — Soon`)
- **Visual Purpose:** Timed exam simulation with pacing discipline and post-exam review.
- **Layout:** **Exam Configurator** → **Distraction-Reduced Timed Runner** (sticky Countdown Timer, Question Canvas, right **Question Palette** with *Answered / Unanswered / Marked for Review* legend) → **Scorecard & Explanations**.
- **Key Components:** Config form (user-defined or verified format only), Sticky Timer bar, Question Palette, *Mark for Review* toggle, Submit Confirmation modal, Auto-Submit notice, Scorecard.
- **Hierarchy:** Active question & remaining time always visible; palette accessible without crowding.
- **Actions:** Primary: *Start Mock Exam* / *Submit Exam*; Secondary: *Mark for Review*, *Review Mistakes*.
- **States:** Empty/Pre-launch: `Coming Soon (Phase 2)` preview; Loading: timer **waits** until questions load; Error: buffers answers locally on network drop; Responsive: Question Palette opens as a bottom/side sheet on mobile.

### 16. Previous Year Papers (`P2 — Soon`)
- **Visual Purpose:** Legal, organized repository for user-uploaded past papers with honest provenance.
- **Layout:** Filter Bar (board/course, subject, year, exam) + **Paper Cards Grid** (with provenance badge—never auto-labeled *Official*) → **Split Practice View** (paper reader + notes/answers).
- **Key Components:** Upload & Mandatory Rights Attestation modal, Filter bar, Paper cards (year, provenance, processing status), Practice Viewer.
- **Hierarchy:** Provenance & year clearly visible on every card; clean reading pane during practice.
- **Actions:** Primary: *Upload Paper* / *Open Practice View*; Secondary: *Filter*, *Delete*.
- **States:** Empty/Pre-launch: `Coming Soon (Phase 3)` preview; Loading: upload/processing progress; Error: rejects unsupported MIME/size cleanly; Responsive: reader & answer pane tab-switched on mobile.

### 17. Revision Center (`P1 — Soon`)
- **Visual Purpose:** Unified daily revision queue combining due flashcards, mistakes, weak topics, and tasks.
- **Layout:** Top **Queue Summary Strip** (counts by source) + **Filter Bar** + **Prioritized Revision Queue List** where every card states *Why it is recommended*.
- **Key Components:** Source summary chips, Filter bar, Queue cards (source icon, subject, *Why Recommended* rationale, *Start*, *Mark Done*, *Snooze*), Snooze date popover.
- **Hierarchy:** *Why Recommended* rationale + *Start* CTA lead each card.
- **Actions:** Primary: *Start Revision*; Secondary: *Snooze*, *Mark Complete*.
- **States:** Empty/Pre-launch: `Coming Soon (Phase 2)` preview (or *"Nothing due right now"* when live); Loading: queue skeletons; Error: per-source partial retry; Responsive: single-column queue cards on mobile.

---

## PRODUCTIVITY (Modules 18–21)

### 18. Focus Room (`P1 — Soon`)
- **Visual Purpose:** Calm, distraction-free study timer logging real study sessions.
- **Layout:** Centered **Minimal Timer Stage (`560px`)** (Preset `25/5`, `50/10`, Custom selector, Subject/Task linker, Sound/Notification toggles) + collapsible **Recent Sessions** log below.
- **Key Components:** Tabular-nums Timer display, Preset pills, Subject & Planner Task selector, Start/Pause/Resume/Reset/End controls, Opt-in Sound/Notification toggles, Daily/Weekly real totals.
- **Hierarchy:** Timer & Start/Pause controls dominate; settings stay unobtrusive.
- **Actions:** Primary: *Start / Pause Focus*; Secondary: *Reset*, *End & Save*, *Link Task*.
- **States:** Empty/Pre-launch: `Coming Soon (Phase 2)` preview; Loading: session list skeleton; Error: queues completed session locally if save fails; Responsive: clean centered timer on mobile.

### 19. Progress & Analytics (`P1 — Soon`)
- **Visual Purpose:** Honest, transparent learning metrics derived strictly from recorded activity.
- **Layout:** Top **Date Range & Subject Filter** → **4 Truthful KPI Cards** (each with *"How calculated"* tooltip) → **Trend Charts** (with accessible Data Table toggle) → **Topic Performance Table** (with sample counts `n`).
- **Key Components:** Period/Subject filters, KPI cards, Formula tooltips, Accessible charts + table toggle, *Insufficient Data* notices below threshold.
- **Hierarchy:** KPIs + calculation transparency first; topic table & trends below.
- **Actions:** Primary: *Filter Period*; Secondary: *Toggle Table View*, *Revise Weak Topic*.
- **States:** Empty/Pre-launch: `Coming Soon (Phase 2)` preview (and clear empty guidance for sparse accounts); Loading: chart skeletons; Error: per-widget retry; Responsive: charts resize cleanly and tables scroll/stack on mobile.

### 20. My Study Library (`P0 basic | P1 richer uploads`)
- **Visual Purpose:** Unified, searchable home for all saved learning artefacts and uploads.
- **Layout:** Top **Search, Type/Subject/Date Filters & View Toggle (Grid/List)** + **(P1) Upload Dropzone** + Paginated **Resource Cards/Rows**.
- **Key Components:** Search & filter bar, Grid/List switcher, Resource cards (type icon + label, subject chip, date, P1 processing status pill, actions menu), Delete confirmation modal.
- **Hierarchy:** Title, type, and subject immediately scannable; processing status clear on uploads.
- **Actions:** Primary: *Open Item* (or P1 *Upload Document*); Secondary: *Filter*, *Delete*.
- **States:** Empty: explains items appear as notes, cards, and doubts are saved; Loading: paginated card skeletons; Error: upload type/size rejection & retry; Responsive: 3-col → 2-col → 1-col grid.

### 21. My Subjects & Syllabus (`P0 flexible | P1 verified mapping`)
- **Visual Purpose:** Flexible academic personalization without forcing one board or faking verification.
- **Layout:** Top **Academic Profile Banner** (Education Level, Board/Curriculum, Class/Course, *Edit Profile*) + **Subjects Grid** (each showing **Coverage Status Badge** + Topic count + *Add Custom Subject/Topic*).
- **Key Components:** Profile Context card, Board/Curriculum selector (`CBSE`, `ICSE/CISCE`, `NIOS`, `State Board`, `University`, `Custom`), Subject cards with honest badges (`Verified`, `Partially Mapped`, `User-Defined`, `Not Yet Available`), Add Custom Subject/Topic modal.
- **Hierarchy:** Active academic context + honest coverage badges lead the page.
- **Actions:** Primary: *+ Add Custom Subject*; Secondary: *Edit Academic Profile*, *Manage Topics*, *Archive*.
- **States:** Empty: guided setup prompt; Loading: subject card skeletons; Error: duplicate/empty validation; Responsive: single-column subject cards on mobile.

---

## ACCOUNT (Modules 22–23)

### 22. Settings (`P0`)
- **Visual Purpose:** Clear, trustworthy control over preferences, privacy, security, and usage.
- **Layout:** Left/Top **Section Tabs** (*Preferences*, *Notifications*, *Privacy & Data*, *Security*, *Usage*, *Account*) + Clean single-column **Settings Form (`680px` max width)**.
- **Key Components:** Language & Explanation Mode selectors, Opt-in Notification switches, Privacy Summary + Data Export/Delete Account flow (with confirmation dialog), Password/Session controls, AI Usage meter, Sign Out button.
- **Hierarchy:** Grouped logically with destructive Account Deletion clearly separated at the bottom.
- **Actions:** Primary: *Save Changes*; Secondary: *Sign Out*, *Request Data Export*, *Delete Account*.
- **States:** Empty: Usage tab shows *"No AI usage recorded yet"* if unused; Loading: form skeletons; Error: re-auth prompt for sensitive actions; Responsive: horizontal scrollable tabs on mobile.

### 23. Student Profile (`P0`)
- **Visual Purpose:** Minimal, student-controlled identity, goals, and academic summary.
- **Layout:** Centered **Profile Layout (`760px` max width)**: Top **Identity Card** (Avatar/Initials, Display Name, Education Summary) + **Learning Goals Card** + **Preferences & Academic Link Card** + **Data Minimization Note**.
- **Key Components:** Editable Avatar/Initials selector, Display Name & Language form, Learning Goals editor, Quick link to *My Subjects & Syllabus*, Privacy reassurance note.
- **Hierarchy:** Identity & Learning Goals first; edit controls clear and accessible.
- **Actions:** Primary: *Edit / Save Profile*; Secondary: *Manage Subjects & Syllabus*.
- **States:** Empty: clean prompts for optional learning goal & initials avatar; Loading: profile skeleton; Error: avatar validation / save retry; Responsive: stacked header on mobile.
