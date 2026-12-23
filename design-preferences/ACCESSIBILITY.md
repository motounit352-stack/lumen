# Accessibility — Lumen AI

Lumen AI targets **WCAG 2.1 AA** compliance across all core learning journeys so students using keyboards, screen readers, small mobile screens, or Indian-language scripts can study independently.

---

## 1. Visual & Contrast Standards
- **Text Contrast:** Minimum `4.5:1` for normal body/UI text (`#1B1B24` on `#FFFFFF`/`#F8F8FC` and `#464555` on `#FFFFFF` exceed this) and `>= 3:1` for large headings (`>= 18px` bold / `24px` regular) and UI borders/icons.
- **No Colour-Only Signalling:** Quiz correctness, Mistake Bank status, overdue Study Planner tasks, and syllabus coverage badges must always combine **colour + Lucide icon + concise text label**.
- **Responsive Typography:** Support browser text zoom up to `200%` without clipping buttons, overlapping cards, or forcing horizontal scroll.
- **Multilingual Script Clarity:** Include `Noto Sans Devanagari` fallback and `1.5` line-height so Hindi and Hinglish words remain crisp.

---

## 2. Keyboard Navigation & Focus Management
- **Full Keyboard Reachability:** Every sidebar link, collapse toggle, modal, dropdown, tab, quiz option, flashcard flip (`Space`/`Enter`), confidence button (`1–4` optional shortcut), and Mind Map outline item must be operable via `Tab`, `Shift+Tab`, `Arrow` keys, `Enter`, and `Escape`.
- **Visible Focus Rings:** Consistent `2px solid #3525CD` (light) / `#C3C0FF` (dark) with `2px` offset (`outline-offset: 2px`) on `:focus-visible`. Never suppress focus outlines without an accessible replacement.
- **Focus Trapping:** Modals, confirmation dialogs, and mobile navigation drawers must trap focus while open and return focus to the triggering button when closed.
- **Skip Link:** Include a visually hidden *"Skip to main content"* link as the first focusable element on every page.

---

## 3. Touch Targets & Mobile Ergonomics
- **Minimum Touch Target:** `44px × 44px` on mobile/touch viewports for buttons, checkboxes, quiz option rows, and drawer items (with `>= 8px` gap between adjacent destructive/primary controls).

---

## 4. Screen Reader & Semantic Structure
- **Landmarks:** Proper `<nav aria-label="Main navigation">`, `<header>`, `<main id="main-content">`, and single `<h1>` per page.
- **Icon-Only Controls:** Mandatory descriptive `aria-label` (e.g., `aria-label="Collapse sidebar"`, `aria-label="Save answer to Smart Notes"`).
- **Live Announcements:** Use `aria-live="polite"` for AI response completion, quiz submission confirmation, Focus Room timer milestones (when opted in), and inline form errors.
- **Alternative Formats for Visual Modules:**
  - **Mind Map (P1):** Synchronized accessible **Text Outline View**.
  - **Root Tree (P1):** Semantic nested list / treegrid with `aria-expanded`.
  - **Photo Essay (P2):** Descriptive `alt` text and captions on every panel.
  - **Progress & Analytics (P1):** Accessible HTML data table toggle alongside every chart.
- **Reduced Motion:** Respect `@media (prefers-reduced-motion: reduce)` and user preference in Settings.
