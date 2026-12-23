# Sidebar and Navigation — Lumen AI

The sidebar is the persistent structural backbone of Lumen AI, organizing all **23 destinations** into **5 clear groups** while keeping the workspace calm and navigable on desktop, tablet, and mobile.

---

## 1. Exact Navigation Structure (All 23 Items)

The 5 group headings and their module order **must remain identical** across all screens:

1. **MY LEARNING**
   - Dashboard *(P0)*
   - Study Planner *(P0)*
   - Doubt Box *(P0)*
   - Smart Notes *(P0)*
   - Flashcards *(P0)*
   - Quiz & Tests *(P0)*
   - Mistake Bank *(P0)*
2. **LEARN VISUALLY**
   - Game Studio *(P2 — `Soon`)*
   - Storyteller *(P2 — `Soon`)*
   - Photo Essay *(P2 — `Soon`)*
   - Mind Map *(P1 — `Soon`)*
   - Root Tree *(P1 — `Soon`)*
3. **EXAM PREPARATION**
   - Answer Checker *(P1 — `Soon`)*
   - Compare & Glossary *(P1 — `Soon`)*
   - Mock Exams *(P1 — `Soon`)*
   - Previous Year Papers *(P2 — `Soon`)*
   - Revision Center *(P1 — `Soon`)*
4. **PRODUCTIVITY**
   - Focus Room *(P1 — `Soon`)*
   - Progress & Analytics *(P1 — `Soon`)*
   - My Study Library *(P0)*
   - My Subjects & Syllabus *(P0)*
5. **ACCOUNT**
   - Settings *(P0)*
   - Student Profile *(P0)*

> [!NOTE]
> In MVP builds, P1/P2 items display a subtle, low-noise `Soon` pill on the right of the row (and open an honest *Coming Soon* preview card if clicked) so the user can explore the full architecture without mistaking unbuilt modules for live AI tools.

---

## 2. Desktop Sidebar Specification
- **Dimensions:** `256px` width expanded; `72px` width collapsed.
- **Surface & Border:** `#FFFFFF` (`surface-container-lowest`) with `1px solid #C7C4D8` right hairline.
- **Vertical Regions:**
  1. **Brand Header (`64px` height):** Lumen AI Indigo/Violet mark + *"Lumen AI"* wordmark + *"Learning Companion"* subtitle (hidden when collapsed) + right-aligned Collapse/Expand icon button (`PanelLeftClose` / `PanelLeftOpen`).
  2. **Scrollable Nav Area (`flex-1 overflow-y-auto`):** Subtle thin scrollbar; padded `12px`. Group headers (`MY LEARNING`, etc.) use `11px` SemiBold uppercase `#464555` (`letter-spacing: 0.6px`), `16px` top margin between groups. When collapsed, group headers turn into thin `#E4E1EE` horizontal dividers.
  3. **Pinned Profile Footer:** Compact student card showing initials/avatar, display name, academic context line (e.g., `Class 12 • CBSE` or `B.Tech • Custom`), and quick link to Student Profile / Settings. *(Never show fake XP or Streak counts here.)*
- **Active Item State:** `#EEF2FF` fill, `#3525CD` text & Lucide icon, `3px` vertical `#3525CD` indicator on left edge, `10px` radius, `aria-current="page"`.
- **Hover State:** `#F3F2FA` fill (`120ms ease-out`), text `#1B1B24`.
- **Collapsed Mode Tooltips:** Hovering or focusing any icon in `72px` mode shows a dark `#302F39` tooltip (`Module Name` + `Soon` if P1/P2) aligned cleanly to the right.

---

## 3. Top Bar & Responsive Navigation
- **Compact Top Bar (`64px`):**
  - **Left:** Mobile/Tablet `Menu` drawer button (`< 1024px`) + current module title or concise breadcrumb.
  - **Center/Right:** Optional search trigger (`Ctrl+K`), current language indicator pill (`EN` / `HI` / `Hinglish`), opt-in Notifications bell (hidden or quiet by default), and Profile avatar menu.
  - **Do NOT** place fake `14d Streak • 2,450 XP` chips in the top bar.
- **Mobile Navigation (`< 768px`):**
  - Hamburger opens a full-height `280px` slide-out drawer (`z-sidebar: 30`) with backdrop scrim, focus trap, and all 5 groups.
  - Optional sticky bottom navigation bar for 4–5 key P0 destinations (*Dashboard*, *Doubt Box*, *Smart Notes*, *Quiz*, *More*).
