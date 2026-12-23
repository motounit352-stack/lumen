# Layout and Responsive Design — Lumen AI

Lumen AI follows a **desktop-first workspace architecture** that adapts cleanly to tablet and mobile viewports without squeezing desktop columns or hiding core learning tools.

---

## 1. Breakpoints
| Breakpoint | Width | Layout Mode |
| :--- | :--- | :--- |
| **Desktop** | `>= 1024px` (`lg` / `xl`) | Persistent collapsible left sidebar (`256px` / `72px`) + fluid workspace capped at `1200px` |
| **Tablet** | `768px – 1023px` (`md`) | Collapsible overlay drawer (default closed) + 2-column adaptable grids |
| **Mobile** | `< 768px` (`sm` / `xs`) | Slide-out full navigation drawer + optional compact bottom nav (key P0 destinations) + single-column cards |

---

## 2. Shell Anatomy

### Desktop (`>= 1024px`)
- **Left Sidebar (`256px` expanded / `72px` collapsed):** Fixed height `100vh`, independently scrollable middle nav list, pinned brand header top, pinned student profile summary bottom.
- **Top Utility Bar (`64px` height):** Sticky over main scroll area with subtle `1px solid #C7C4D8` bottom hairline. Holds page context/breadcrumb, optional Global Search, Language indicator, Notifications (if configured), and Profile menu.
- **Main Content Area:** Centered `max-width: 1200px`, padding `24px 32px` (`32px` on `>= 1280px`).
- **Reading / Focused Views:** Doubt Box thread, Smart Notes editor, Storyteller, and Answer Checker constrain prose to `720px`–`840px` or use balanced two-pane split layouts (`320px` list + `flex-1` editor).

### Tablet (`768px – 1023px`)
- Top bar adds the `Menu` icon button to toggle the sidebar as a `280px` slide-over drawer.
- 3-column desktop grids step down to 2 columns; split panes (e.g., Doubt Box history + thread, Smart Notes list + editor) collapse the left list into a toggleable drawer or top selector.
- Page padding: `20px 24px`.

### Mobile (`< 768px`)
- **Never squeeze the desktop sidebar** onto a `375px–430px` screen.
- **Slide-Out Drawer:** Triggered from top-left hamburger button; renders all 5 grouped navigation sections clearly with `44px+` touch rows.
- **Optional Compact Bottom Nav (P0 Quick Access):** Up to 4–5 core destinations (*Dashboard*, *Doubt Box*, *Notes*, *Quiz*, *More* → opens drawer) with `56px`–`64px` height + safe-area inset.
- **Content Stacking:** All multi-column cards stack into a single vertical column (`16px` padding, `16px` vertical gap).
- **Wide Tables / Comparisons:** Convert Comparison tables and Attempt History tables into stacked mobile cards or clearly scrollable horizontal containers.

---

## 3. Responsive Grid Patterns
| Pattern | Desktop | Tablet | Mobile |
| :--- | :--- | :--- | :--- |
| **Quick Actions Strip** | 4 equal columns | 2×2 grid | 2×2 grid or horizontal snap strip |
| **Dashboard Bento** | 12-col asymmetric (e.g., `7/5` or `8/4` split) | 2-col or stacked | 1-col vertical stack |
| **Library / Flashcard Sets / Subjects** | 3 columns (`grid-cols-3`) | 2 columns | 1 column |
| **Two-Pane Tools** *(Doubt Box, Smart Notes)* | `280px–320px` list + `flex-1` canvas | Toggleable drawer + canvas | List view → push to detail/canvas view |
| **Distraction-Free Stage** *(Flashcards, Quiz, Focus Room)* | Centered `720px`–`800px` card | Centered `680px` card | Full-width padded card |
