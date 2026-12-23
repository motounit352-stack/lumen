# Design QA Checklist — Lumen AI

Run this checklist on every **Google Stitch** screen before approval and on every **Google Antigravity** PR before merge.

---

## 1. PRD & Honesty Compliance (Critical Gate)
- [ ] **Zero Fake Gamification:** No streak flames (`14d Streak`), XP counters (`2,450 XP`), or public leaderboards anywhere.
- [ ] **Zero Fabricated Metrics:** No invented mastery percentages, fake study hours, or hardcoded chapter counts. Sparse/new states show honest empty states.
- [ ] **Phase Honesty:** Any visible P1/P2 module or control in MVP displays a clear `Soon` / `Phase 2` / `Phase 3` indicator—never a fake working AI screen.
- [ ] **Curriculum Honesty:** Unmapped/custom boards display `User-Defined`, `Partially Mapped`, or `Not Yet Available`—never falsely labeled `Verified`.
- [ ] **AI Disclaimers & Provenance:** Doubt Box distinguishes `General AI Explanation` vs. `Source-Grounded`; Answer Checker states *Not an official mark*; Storyteller labels *Fictional Analogy*; Photo Essay labels *AI Illustration* vs. *Sourced Photo*; Past Papers never auto-badge *Official*.
- [ ] **Student Control:** AI schedules, flashcards, and plan rebalances show editable previews requiring student confirmation; missed tasks never move silently.

---

## 2. Visual System & Brand Consistency
- [ ] **Palette:** Canvas `#F8F8FC`, cards `#FFFFFF`, recessed wells `#F3F2FA`, primary `#3525CD` / `#4F46E5`, secondary AI `#712AE2`, hairline borders `#C7C4D8`.
- [ ] **Typography:** `Poppins` headings, `Commissioner` body/labels, `Source Code Pro` formulas/code/tabular numbers, `Noto Sans Devanagari` fallback included.
- [ ] **Icons:** 100% consistent **Lucide outline** icons (`1.75px` stroke); zero mixed icon styles.
- [ ] **Distinct Layouts:** Module layout matches its functional identity in [MODULE_DESIGN_GUIDELINES.md](./MODULE_DESIGN_GUIDELINES.md) (not a cookie-cutter template).

---

## 3. Navigation & Responsive Layout
- [ ] **Exact 5-Group Sidebar:** `MY LEARNING`, `LEARN VISUALLY`, `EXAM PREPARATION`, `PRODUCTIVITY`, `ACCOUNT` with all 23 items in exact PRD order.
- [ ] **Desktop (`>= 1024px`):** `256px`/`72px` collapsible scrollable sidebar, `64px` top bar, `1200px` max content width, tooltips in collapsed mode.
- [ ] **Mobile (`< 768px`):** Slide-out drawer (never squeezed desktop rail), single-column stacked cards, `44px+` touch targets, zero horizontal overflow.

---

## 4. Accessibility & Required States
- [ ] **All 6 States Covered:** Populated, First-Use Empty, Loading/Skeleton, Error/Retry, Success/Confirmation, and Disabled/Permission-Limited.
- [ ] **Contrast & Non-Colour:** `>= 4.5:1` text contrast; every semantic colour paired with icon + text label.
- [ ] **Keyboard & Screen Reader:** Visible `#3525CD` focus rings, logical tab order, `aria-label` on icon-only buttons, Mind Map Text Outline fallback, Analytics table toggle, and `prefers-reduced-motion` support.
