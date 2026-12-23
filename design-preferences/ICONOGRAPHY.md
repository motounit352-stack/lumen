# Iconography — Lumen AI

Lumen AI uses a **single consistent outline icon system — Lucide Icons** across every navigation item, button, card, and status indicator. Never mix filled, duotone, or unrelated icon packs.

---

## 1. Global Icon Rules
- **Library:** Lucide (`lucide-react` / standard Lucide SVG strokes).
- **Stroke Width:** `1.75px` default for UI & navigation (`2px` for tiny `12px–14px` status icons; `1.5px` for large `40px+` empty-state icons).
- **Sizing Scale:**
  - `14px` (`w-3.5 h-3.5`): Inside status badges, inline chips, external link indicators.
  - `16px` (`w-4 h-4`): Inside standard buttons, form input prefixes, dropdown items.
  - `18px–20px` (`w-4.5 h-4.5` / `w-5 h-5`): Sidebar navigation items, top bar actions.
  - `24px` (`w-6 h-6`): Module headers, quick-action card icons.
  - `40px–48px`: Empty state & error state hero circles.
- **Accessibility:** Every icon-only button (sidebar collapse, close modal, delete, audio/filter) **must** have an explicit `aria-label` and tooltip. Decorative icons alongside text get `aria-hidden="true"`.

---

## 2. Canonical Icon Mapping (All 23 Modules)

### MY LEARNING
| # | Module | Recommended Lucide Icon |
| :---: | :--- | :--- |
| 1 | Dashboard | `LayoutDashboard` |
| 2 | Study Planner | `CalendarDays` |
| 3 | Doubt Box | `MessageSquareSparkles` or `MessageCircleQuestion` |
| 4 | Smart Notes | `NotebookPen` |
| 5 | Flashcards | `Layers` |
| 6 | Quiz & Tests | `ClipboardCheck` |
| 7 | Mistake Bank | `AlertTriangle` or `RotateCcw` |

### LEARN VISUALLY
| # | Module | Recommended Lucide Icon |
| :---: | :--- | :--- |
| 8 | Game Studio | `Gamepad2` |
| 9 | Storyteller | `BookOpenText` |
| 10 | Photo Essay | `Images` |
| 11 | Mind Map | `Network` |
| 12 | Root Tree | `GitFork` |

### EXAM PREPARATION
| # | Module | Recommended Lucide Icon |
| :---: | :--- | :--- |
| 13 | Answer Checker | `FileCheck2` |
| 14 | Compare & Glossary | `Scale` or `BookA` |
| 15 | Mock Exams | `Timer` |
| 16 | Previous Year Papers | `Archive` |
| 17 | Revision Center | `RefreshCw` |

### PRODUCTIVITY
| # | Module | Recommended Lucide Icon |
| :---: | :--- | :--- |
| 18 | Focus Room | `Clock` |
| 19 | Progress & Analytics | `BarChart3` |
| 20 | My Study Library | `FolderKanban` or `Library` |
| 21 | My Subjects & Syllabus | `GraduationCap` |

### ACCOUNT
| # | Module | Recommended Lucide Icon |
| :---: | :--- | :--- |
| 22 | Settings | `Settings` |
| 23 | Student Profile | `UserCircle` |

---

## 3. Semantic & Phase Icons
- **Success / Verified:** `CheckCircle2` (`#15803D`)
- **Warning / Overdue / Partial:** `AlertTriangle` (`#B45309`)
- **Error / Incorrect:** `XCircle` (`#BA1A1A`)
- **AI Provenance / Insight:** `Sparkles` (`#712AE2`) — used **sparingly** only for genuine AI actions/labels.
- **Coming Soon (P1/P2 tabs):** Concise pill badge (`Soon` / `Phase 2` / `Phase 3`) next to label in expanded sidebar (omitted or shown in tooltip when collapsed).
