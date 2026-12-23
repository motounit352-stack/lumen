# Component Guidelines — Lumen AI

Reusable UI component standards shared across all **23 modules** (designed for Google Stitch consistency and future Tailwind CSS / shadcn-style primitives).

---

## 1. Buttons
| Variant | Visual Style | When to Use |
| :--- | :--- | :--- |
| **Primary** | Fill `#3525CD` (hover `#4F46E5`), text `#FFFFFF`, `10px` radius, `14px` Medium (`label-lg`), height `40px` (`36px` compact) | One primary action per region (*Ask AI Tutor*, *Submit Quiz*, *Save Plan*) |
| **Secondary** | Fill `#FFFFFF`, border `1px solid #C7C4D8`, text `#1B1B24`, hover `#F3F2FA` | Supporting actions (*Save to Notes*, *Edit*, *Export*) |
| **Soft / AI Accent** | Fill `#EEF2FF` (or `#F3E8FF` for AI triggers), text `#3525CD` / `#712AE2` | Contextual workflow triggers (*Generate Flashcards*, *Generate Quiz*) |
| **Ghost / Icon** | Transparent, hover `#F3F2FA`, text `#464555` (`36px × 36px` min tap target `44px` on mobile) | Toolbar controls, collapse toggle, card menus (must include `aria-label`) |
| **Destructive** | Fill `#BA1A1A` (or soft `#FFDAD6` with `#93000A` text for inline), requires confirmation modal for permanent deletes | Delete note, delete conversation, delete account |

- **Loading State:** Replace or prefix icon with subtle spinner, disable clicks (`aria-busy="true"`), preserve button width to prevent layout jump.

---

## 2. Inputs, Textareas & Search Bars
- **Standard Input:** Height `40px` (`44px` on mobile), fill `#FFFFFF`, border `1px solid #C7C4D8`, radius `10px`, padding `10px 14px`.
- **Focus State:** Border `#3525CD` + subtle outer ring `0 0 0 3px rgba(53, 37, 205, 0.14)`.
- **Error State:** Border `#BA1A1A` + `12px` error text with `AlertCircle` icon directly below field (`aria-invalid="true"`).
- **Search Bar:** Leading `Search` icon (`#777587`), clear `X` button when populated, optional keyboard hint chip (`Ctrl+K`) in global header only.
- **Doubt / Answer Composer:** Auto-expanding textarea (`min-height: 52px`, `max-height: 200px`), attached context bar above/below (Subject, Language, Mode), explicit Submit button + `Enter` / `Shift+Enter` hint.

---

## 3. Cards
| Card Type | Styling | Usage |
| :--- | :--- | :--- |
| **Standard Elevated** | `#FFFFFF` fill, `1px solid #C7C4D8`, `16px` radius, `20px–24px` padding, `shadow-sm` | Dashboard summary blocks, Mistake items, Quiz setup |
| **Interactive / Action Card** | Hover lifts border to `#4F46E5` or soft `#EEF2FF` tint + `shadow-md` (`120ms ease-out`) | Quick action tiles, Flashcard set cards, Library cards |
| **Recessed Well** | `#F3F2FA` fill, no shadow, `12px` radius | Embedded explanations, AI disclaimer callouts, code/math blocks |
| **AI Provenance Card** | Subtle `1px solid #E3E0F4` border + `#F3E8FF` / `#712AE2` badge (`General AI Explanation` vs. `Source-Grounded`) | Doubt Box replies, AI Weekly Plan previews, Answer Checker feedback |

---

## 4. Navigation, Tabs & Dropdowns
- **Sidebar Items:** Height `40px`, radius `10px`, `12px` horizontal padding, `12px` icon-to-label gap. Active state uses `#EEF2FF` fill, `#3525CD` text/icon, `3px` left accent pill, and `aria-current="page"`.
- **Tabs:** Clean underline or segmented `#ECEAF5` track (`10px` radius) with `#FFFFFF` active pill. Always support arrow-key navigation.
- **Dropdowns / Selects:** `#FFFFFF` surface, `12px` radius, `shadow-lg`, `4px` item radius, keyboard highlight `#F3F2FA`, selected checkmark `#3525CD`.

---

## 5. Modals, Dialogs & Tooltips
- **Modals / Drawers:** `#FFFFFF` surface, `16px` radius, `shadow-modal`, dimmed backdrop `rgba(27, 27, 36, 0.35)`. Include clear title, close `X` button (`Escape` closes), and footer action alignment (secondary left/right, primary rightmost).
- **Confirmation Dialogs:** Mandatory for destructive actions (delete account, delete note, submit timed Mock Exam). Explain exact impact (e.g., *"Deleting this mistake will keep your original quiz attempt intact"*).
- **Tooltips:** Dark inverse `#302F39` with `#FFFFFF` `12px` text, `8px` radius, `4px–8px` offset. Required on all collapsed sidebar icons and metric formula `"How this is calculated"` icons.

---

## 6. Badges, Progress Bars & Tables
- **Badges / Pills:** `9999px` pill radius, `12px` Medium (`label-md`), `4px 10px` padding. Semantic variants must include a `12px–14px` Lucide icon + text (*Never* colour-only). Phase pills (`Soon`, `Phase 2`, `Phase 3`) use soft `#EEF2FF` / `#4F46E5` or neutral `#ECEAF5` / `#464555`.
- **Progress Bars:** Height `6px–8px`, track `#ECEAF5`, fill `#3525CD` (or `#15803D` on 100% completion), `9999px` radius. **Only** render when backed by real counts (e.g., `2 / 4 tasks done`).
- **Tables:** `#F3F2FA` sticky header (`12px` Medium uppercase/sentence), `1px solid #C7C4D8` row dividers, generous `12px 16px` cell padding, `tabular-nums` on numbers, and responsive card-stack or horizontal scroll wrapper on mobile.

---

## 7. Empty States, Skeletons & Toast Notifications
- **Empty States:** Centered inside the card/workspace with a `40px–48px` soft `#EEF2FF` icon circle, `title-md` heading, 1–2 line plain explanation of *what will appear here*, and **one** clear Primary CTA. Zero fake numbers.
- **Loading Skeletons:** `#DDD9E8` → `#ECEAF5` subtle shimmer (static pulse disabled when `prefers-reduced-motion` is on), matching exact geometry of target cards/lists to avoid layout shift.
- **Toast Notifications:** Bottom-right on desktop, top/bottom full-width safe-area on mobile (`z-toast: 60`). Concise 1-line confirmation + optional *Undo* button, auto-dismissing after `4s` (error toasts remain until dismissed or retried).
