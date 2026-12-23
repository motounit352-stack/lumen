# Google Stitch Screen Prompts (All 23 Modules) — Lumen AI

Always paste the **Master Visual Design Prompt** (or Consistency Wrapper) from [GOOGLE_STITCH_MASTER_PROMPT.md](./GOOGLE_STITCH_MASTER_PROMPT.md) alongside the module prompt below.

---

## MY LEARNING (1–7)

### 1. Dashboard (`P0`)
```text
Create the "Dashboard" screen for Lumen AI.
Layout:
- Welcome header: "Good morning, Aarav" with subtitle "Class 12 • CBSE" (NO streak/XP badges) + Secondary button "View Study Plan" + Primary button "Ask Doubt Box" (#3525CD).
- 4-card Quick Actions strip: Doubt Box ("Ask in EN / HI / Hinglish"), Smart Notes ("Create or search notes"), Flashcards ("Review or generate cards"), Quiz & Tests ("Start a topic MCQ quiz").
- 3 truthful recorded-activity summary cards: Today's Plan ("2 / 4 tasks done" with progress bar), Quiz Accuracy ("80% across 3 quizzes"), Open Mistakes ("4 items to review").
- Asymmetric 7/5 two-column grid:
  - Left column: "Today's Planned Tasks" (interactive checklist with subject chips, duration, priority) and "Continue Learning" (recent Doubt Box thread + Smart Note).
  - Right column: "Recommended Next Steps" (#F3E8FF / #712AE2 subtle AI card with explicit reason: "Revise Rotational Motion: 3 recent quiz questions were incorrect" + "Open Mistake Bank" link), "Upcoming Exams" (student-entered dates with days-left pill), and "Your Subjects" (real note/quiz counts, no fake mastery %).
Also show a clean variant or note for the First-Use Empty State (3-step Getting Started card, zero fake charts).
```

### 2. Study Planner (`P0`)
```text
Create the "Study Planner" screen for Lumen AI.
Layout:
- Top bar with exam countdown chips (e.g. "Physics Pre-Board • 4 Jan", "Chemistry • 8 Jan"), available daily hours indicator ("2.5 hrs/day"), Primary "+ Add Task" button, and Secondary "Generate AI Weekly Plan" button.
- Segmented View Switcher: "Daily" | "Weekly" (Weekly active).
- Calm overdue alert banner at top: "1 missed task from yesterday — Choose to Reschedule or Keep" (showing student-controlled approval, never auto-moved).
- 7-day or focused Weekly schedule columns with task cards showing checkbox, title, subject chip, duration ("45m"), priority pill, and drag/reorder handle.
- Right-side collapsible "AI Plan Draft Preview" panel (#F3E8FF subtle accent) allowing the student to edit suggested tasks and click "Confirm & Save Plan".
```

### 3. Doubt Box (`P0`)
```text
Create the "Doubt Box" AI Tutor screen for Lumen AI.
Layout:
- Two-pane workspace:
  - Left pane (280px): "+ New Doubt" button, search conversations input, and grouped conversation history ("Today", "This Week") with rename/delete hover icons.
  - Main pane (centered 760px thread): Top context bar with Subject selector ("Physics — Class 12"), Language segmented control ("English" | "Hindi" | "Hinglish" — Hinglish active), and Mode toggle ("Guided Hint" | "Full Explanation").
- Conversation thread showing a realistic student question (e.g., inclined plane friction or organic reaction mechanism) and a structured AI Tutor reply card with:
  - Provenance badge: "General AI Explanation" (#F3E8FF / #712AE2).
  - Clean sections: "Short Answer", "Step-by-Step Solution" (Source Code Pro equations/units), "Example", and "Quick Recap".
  - Reply action toolbar: "Copy", "Save to Smart Notes", "Generate Flashcards", "Generate Quiz", Helpful/Not Helpful thumbs, and "Report Issue".
- Sticky bottom composer with auto-expanding textarea, disabled/badged "Image / PDF (Phase 2)" icon hint, and Primary Send button.
```

### 4. Smart Notes (`P0`)
```text
Create the "Smart Notes" screen for Lumen AI.
Layout:
- Three-zone workspace:
  - Narrow left filter rail (200px): "All Notes", Subjects ("Physics", "Chemistry", "Mathematics"), Folders, and Tags.
  - Note list pane (280px): Search notes input, "+ New Note" button, and compact note cards showing title, 2-line preview, subject pill, "From Doubt Box" badge where applicable, and updated timestamp.
  - Main Rich Text Editor (720px prose width): Clean formatting toolbar (H1/H2, Bold, List, Code/Math), editable note title, structured study content with a math formula block, and top-right actions: "Summarize" (#712AE2 soft), "Create Flashcards", "Create Quiz", and "Delete".
```

### 5. Flashcards (`P0`)
```text
Create the "Flashcards" Study Stage screen for Lumen AI (with a subtle tab/back link to "All Sets").
Layout:
- Top bar: "← Back to Sets", Deck title ("Organic Chemistry — Named Reactions"), progress indicator ("Card 4 of 12"), and Secondary "Edit Cards" button.
- Centered interactive Flashcard stage (640px wide, #FFFFFF, 20px radius, subtle shadow):
  - Front/Back flipped state showing clear concept title, concise definition/reaction equation in Source Code Pro, and subtle "Tap or press Space to flip" hint.
- Bottom 4-button confidence rating bar: "Again" (soft red), "Hard" (soft amber), "Good" (soft indigo), "Easy" (soft green) — each with icon + text label.
```

### 6. Quiz & Tests (`P0`)
```text
Create the "Quiz & Tests" active runner & post-submit review screen for Lumen AI.
Layout:
- Clean distraction-reduced runner (centered 740px):
  - Top bar: Quiz title ("Physics — Rotational Motion"), progress bar ("Question 3 of 10"), and "Submit Quiz" button.
  - Question card with clear prompt, 4 selectable MCQ option rows (A–D) with 44px+ height and clear selected indigo border (#3525CD).
  - Compact Question Number Navigator strip (1–10) showing answered vs. unanswered states using icons/outlines, not colour alone.
- Also include a Post-Submit Review card variant showing score ("7 / 10"), clear "Correct" (#15803D) / "Incorrect" (#BA1A1A) badges with icons, per-question explanation well (#F3F2FA), "View in Mistake Bank" button, and "Report Question" link.
```

### 7. Mistake Bank (`P0`)
```text
Create the "Mistake Bank" screen for Lumen AI.
Layout:
- Header: "Mistake Bank" + "+ Add Mistake Manually" secondary button + Primary "Generate Revision Quiz" button.
- Summary strip: "6 Needs Review", "4 Reviewed", "2 Repeated" (real counts).
- Filter bar: Search, Subject dropdown, Status filter, Date sort.
- Vertical list of expandable Mistake Cards:
  - Question prompt + subject/topic chip + "Repeated (2 attempts)" amber badge.
  - Side-by-side comparison boxes: "Your Answer" (soft red #FFDAD6 / #93000A with X icon) vs. "Correct Answer" (soft green #DCFCE7 / #14532D with Check icon).
  - Recessed explanation block (#F3F2FA) + bottom actions: "Retry Question", "Ask Doubt Box", "Mark Reviewed", and "Remove".
```

---

## LEARN VISUALLY (8–12 — Include Subtle `Phase 2` / `Phase 3` Preview Badges)

### 8. Game Studio (`P2`)
```text
Create the "Game Studio" (Phase 3 preview / template concept) screen for Lumen AI.
Layout:
- Header with "Phase 3 — Coming Soon" pill, topic/subject selector, and 4 clean template cards: "Match Pairs", "Word Puzzle", "Concept Sorting", "Quick Recall Challenge".
- Featured active template preview: "Match Pairs — Chemical Elements & Symbols" showing a clear "Learning Objective" banner at top and a clean 2-column matching board (NO public leaderboards or cartoonish clutter).
```

### 9. Storyteller (`P2`)
```text
Create the "Storyteller" screen for Lumen AI.
Layout:
- Top compact configurator bar: Topic ("Osmosis & Diffusion"), Subject ("Biology"), Language ("Hinglish"), Length ("Medium"), and "Phase 3" badge.
- Centered 680px editorial reading card:
  - Prominent soft-violet banner: "Fictional Analogy — Used to explain the concept; see Factual Recap below."
  - Clean sectioned narrative with highlighted concept chips inline.
  - Bottom "Factual Recap" well (#F3F2FA) + "Save to Smart Notes" & "Take Understanding Quiz" buttons.
```

### 10. Photo Essay (`P2`)
```text
Create the "Photo Essay" screen for Lumen AI.
Layout:
- Header with topic ("India's Monsoon Mechanism"), "Phase 3" badge, and "Preview Slideshow" / "Save to Library" buttons.
- Ordered vertical sequence of 3–4 editable visual panel cards: each card has a clean visual placeholder/illustration frame, explicit provenance pill ("AI Illustration" vs. "Documented Photo"), drag handle, editable caption, and key takeaway line.
```

### 11. Mind Map (`P1`)
```text
Create the "Mind Map" screen for Lumen AI.
Layout:
- Top toolbar: Topic title ("Thermodynamics Laws"), "Phase 2" pill, segmented toggle ("Visual Map" | "Text Outline"), Zoom controls, "Send Outline to Notes", and Primary "Save Map".
- Main canvas on subtle dot-grid #F8F8FC showing a central indigo node connected by clean curved lines to editable Level-1 and Level-2 branch nodes with expand/collapse (-) (+) handles.
- Right/side collapsible "Text Outline" preview drawer showing the synchronized accessible hierarchy.
```

### 12. Root Tree (`P1`)
```text
Create the "Root Tree" screen for Lumen AI.
Layout:
- Top Subject & Honesty Banner: "Physics — Class 12" with badge "User-Defined Curriculum" (#EEF2FF / #1E1B4B) and "+ Add Custom Topic" button ("Phase 2" badge in header).
- Expandable 4-level tree list (Subject → Chapter → Topic → Subtopic) with prerequisite link chips ("Requires: Vectors") and user-set status dropdowns ("Not Started", "Learning", "Practising", "Completed").
- Right detail drawer with quick actions: "Ask Doubt Box", "Open Notes", "Topic Quiz".
```

---

## EXAM PREPARATION (13–17)

### 13. Answer Checker (`P1`)
```text
Create the "Answer Checker" screen for Lumen AI.
Layout:
- Top prominent honesty banner: "Formative AI Feedback — Not an official mark, board evaluation, or teacher decision" + "Phase 2" pill.
- 50/50 split workspace:
  - Left: Question input, written answer textarea, Subject/Language selectors, and collapsible "Optional Rubric & Max Marks" accordion (left empty by default).
  - Right: Structured Feedback Report with "Key Points Covered", "Missing Concepts", "Clarity & Structure", "Language Suggestions" (NO numeric mark shown when rubric is empty), plus "Edit & Resubmit" and "Save Improved Answer to Notes" buttons.
```

### 14. Compare & Glossary (`P1`)
```text
Create the "Compare & Glossary" screen for Lumen AI.
Layout:
- Top segmented tabs: "Compare Two Concepts" (active) | "Personal Glossary" + "Phase 2" pill.
- Two concept inputs ("Mitosis" vs. "Meiosis") + Subject ("Biology") + "Compare" button.
- Clean responsive comparison table (#F3F2FA header, #FFFFFF rows) comparing Definition, Similarities, Key Differences, and Examples, with "Save to Smart Notes" and "Convert to Flashcards" buttons.
```

### 15. Mock Exams (`P1`)
```text
Create the "Mock Exams" timed runner screen for Lumen AI.
Layout:
- Top sticky exam header: "Mock Exam — Mathematics (User-Configured Practice)", tabular-nums Countdown Timer ("42:18 remaining"), "Phase 2" pill, and "Submit Exam" button.
- Two-column exam layout:
  - Left (flex-1): Active Question card with MCQ options and bottom "Previous", "Mark for Review", and "Save & Next" buttons.
  - Right (280px): Question Palette grid (1–30) with icon/outline legend ("Answered", "Unanswered", "Marked for Review").
```

### 16. Previous Year Papers (`P2`)
```text
Create the "Previous Year Papers" screen for Lumen AI.
Layout:
- Header with "Phase 3" badge, Search/Filter bar (Board/Course, Subject, Year, Exam), and Primary "+ Upload Paper" button (with note: "Upload papers you have rights to use").
- Grid of paper cards showing title ("CBSE Class 12 Physics — 2024 Set 1"), explicit provenance badge ("User-Uploaded • Unverified"), file status ("Ready"), and "Open Practice View" button.
```

### 17. Revision Center (`P1`)
```text
Create the "Revision Center" screen for Lumen AI.
Layout:
- Header with "Phase 2" badge + 4 source summary chips ("5 Due Flashcards", "4 Open Mistakes", "2 Weak Topics", "3 Planner Tasks") + Subject/Date filter bar.
- Prioritized Revision Queue cards: each card shows source icon, topic title, subject chip, explicit "Why Recommended" rationale line ("2 recent wrong answers in Mistake Bank"), and action buttons: Primary "Start", Secondary "Snooze", and "Mark Done".
```

---

## PRODUCTIVITY (18–21)

### 18. Focus Room (`P1`)
```text
Create the "Focus Room" screen for Lumen AI.
Layout:
- Centered distraction-free stage (560px):
  - Header with "Phase 2" pill and quiet preset pills ("25 / 5", "50 / 10", "Custom").
  - Large Source Code Pro tabular-nums timer ("24:35") inside a subtle indigo ring.
  - Subject & Linked Planner Task dropdowns + optional session label input.
  - Primary "Pause" / "Start", Secondary "Reset", and "End & Save" buttons + quiet Sound & Notification toggle switches.
- Compact "Recent Recorded Sessions" list below showing real logged minutes.
```

### 19. Progress & Analytics (`P1`)
```text
Create the "Progress & Analytics" screen for Lumen AI.
Layout:
- Header with "Phase 2" pill, Date Range ("Last 30 Days"), and Subject filter.
- 4 truthful KPI cards with small info tooltips ("How this is calculated"): "Recorded Focus Time", "Quiz Accuracy", "Tasks Completed", "Mistakes Resolved".
- Clean trend chart card with a "View Data Table" accessibility toggle + "Topic Performance" table showing exact sample counts (e.g., "67% — 4/6 questions") and an "Insufficient data yet" notice for topics below threshold.
```

### 20. My Study Library (`P0`)
```text
Create the "My Study Library" screen for Lumen AI.
Layout:
- Top Search bar, filters (Type: All / Notes / Flashcards / Saved Doubts / Uploads; Subject; Date), Grid/List toggle, and secondary upload action ("Document Upload — Phase 2").
- 3-column responsive grid of resource cards showing item type icon + label, title, subject chip, date, and quick "Open" / "Delete" menu.
```

### 21. My Subjects & Syllabus (`P0`)
```text
Create the "My Subjects & Syllabus" screen for Lumen AI.
Layout:
- Top Academic Profile Banner: "Senior Secondary • Class 12 • CBSE" (with "Edit Profile" button supporting CBSE, ICSE/CISCE, NIOS, State Board, University, Custom) + Primary "+ Add Custom Subject" button.
- Grid of Subject Cards (Physics, Chemistry, Mathematics, plus a user-added custom subject) where each card displays an honest Coverage Status Badge ("User-Defined" or "Partially Mapped" — never falsely "Verified"), topic count, and "Manage Topics" link.
```

---

## ACCOUNT (22–23)

### 22. Settings (`P0`)
```text
Create the "Settings" screen for Lumen AI.
Layout:
- Clean 680px centered layout with section tabs: "Preferences" (active), "Notifications", "Privacy & Data", "Security", "Usage", "Account".
- Preferences tab showing Preferred Language segmented control ("English" | "Hindi" | "Hinglish"), Default AI Tutor Mode ("Guided Hint" | "Full Explanation"), and Accessibility Reduced Motion toggle.
- Bottom/Privacy preview card showing clear Data Export & Delete Account controls and Sign Out button.
```

### 23. Student Profile (`P0`)
```text
Create the "Student Profile" screen for Lumen AI.
Layout:
- Centered 760px layout:
  - Top Identity Card: Clean initials/avatar, Display Name ("Aarav Sharma"), Academic Summary ("Class 12 • CBSE • Hinglish"), and "Edit Profile" button.
  - Learning Goals Card: Editable student goal ("Strengthen Rotational Motion & Organic Mechanisms before Jan pre-boards").
  - Academic Context Quick Link Card to "My Subjects & Syllabus".
  - Subtle "Privacy & Data Minimization" note reassuring that no phone number, home address, or public profile exists.
```
