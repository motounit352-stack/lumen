# Animation and Interactions — Lumen AI

Motion in Lumen AI is **calm, crisp, and purposeful**—guiding attention and confirming actions without distracting students or delaying study flow.

---

## 1. Motion Tokens & Principles
- **GPU-Friendly Properties Only:** Animate only `transform`, `opacity`, `background-color`, and `border-color`. Never animate `width`, `height`, or `margin` where layout thrashing occurs (use CSS grid/flex/transform patterns cleanly).
- **Duration Caps:** Micro-interactions stay within `120ms–220ms`; nothing should feel sluggish or theatrical.

| Interaction | Spec |
| :--- | :--- |
| **Button Hover & Press** | `120ms ease-out` subtle fill shift (`#3525CD` → `#4F46E5`) + slight active scale `0.98` on click |
| **Card Hover** | `120ms ease-out` border tint to `#4F46E5` / `#C7C4D8` + `shadow-sm` → `shadow-md` (no aggressive upward bounce) |
| **Sidebar Collapse / Expand** | `220ms cubic-bezier(0.2, 0, 0, 1)` width transition; text labels fade cleanly (`120ms`) so they never wrap mid-collapse |
| **Page / Tab Transitions** | Instant content swap or ultra-subtle `120ms` opacity fade (`0.96 → 1`); never block navigation with multi-step transitions |
| **Modals & Mobile Drawers** | Enter: `220ms cubic-bezier(0.2, 0, 0, 1)` (fade + `8px` upward slide or drawer slide-in); Exit: `150ms cubic-bezier(0.3, 0, 1, 1)` |
| **Flashcard Flip** | `220ms ease-out` clean 3D Y-axis flip (`transform: rotateY(180deg)`), gracefully degrading to an instant `120ms` cross-fade when reduced motion is enabled |
| **Loading Skeletons** | Gentle `1.6s` linear opacity/gradient shimmer across `#DDD9E8` → `#ECEAF5` |
| **AI Response Streaming** | Smooth incremental text/markdown appearance with a subtle blinking caret or soft status pill (*"Explaining step by step..."*); avoid jarring layout jumps by reserving stable action toolbar space |
| **Toast Notifications** | Slide up `180ms` on enter, fade out `150ms` on dismiss |

---

## 2. Reduced-Motion Accessibility (`prefers-reduced-motion: reduce`)
When the user's OS or Lumen AI Settings enables reduced motion:
- Disable 3D flashcard flip, slide/translate transitions, and skeleton shimmer animations.
- Replace with instant state changes or minimal `100ms` opacity cross-fades.
- Keep Focus Room timer updates purely numerical (`tabular-nums`) without animated ring pulses.
