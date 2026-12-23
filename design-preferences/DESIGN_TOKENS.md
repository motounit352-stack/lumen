# Design Tokens — Lumen AI

Canonical token reference aligning **Google Stitch** designs with future **Tailwind CSS / CSS Custom Properties** implementation.

---

## 1. Spacing Scale (4px / 8px Rhythm)
| Token | Value | Primary Usage |
| :--- | :--- | :--- |
| `space-1` (`gutter-xs`) | `4px` | Icon-to-label tight gap, badge internal vertical padding |
| `space-2` (`gutter-sm`) | `8px` | Inline button gaps, chip spacing, form label-to-input gap |
| `space-3` | `12px` | Compact list item spacing, sidebar item vertical spacing |
| `space-4` (`gutter-md`) | `16px` | Standard card internal gap, form field vertical stack |
| `space-5` | `20px` | Compact card padding (mobile/dense lists) |
| `space-6` (`gutter-lg`) | `24px` | Standard desktop card padding, grid column/row gap, mobile page margin |
| `space-8` (`gutter-xl`) | `32px` | Desktop page padding, major section separation |
| `space-12` (`section`) | `48px` | Vertical separation between distinct page regions |

---

## 2. Border Radius Scale
| Token | Value | Usage |
| :--- | :--- | :--- |
| `radius-sm` | `6px` | Checkboxes, small tags, code snippets, compact icon buttons |
| `radius-default` | `10px` | Standard buttons, text inputs, dropdown triggers, sidebar nav items |
| `radius-md` | `12px` | Standard content cards, alert banners, tooltips |
| `radius-lg` | `16px` | Elevated dashboard cards, modals, dialogs, Doubt Box message bubbles |
| `radius-xl` | `20px` | Hero feature containers, Flashcard study deck stage |
| `radius-full` | `9999px` | Status pills, subject chips, avatars, toggle switches |

---

## 3. Elevation, Borders & Shadows
Hierarchy comes primarily from **surface stepping** (`#F8F8FC` → `#FFFFFF`) + **`1px solid #C7C4D8`** hairlines, with soft indigo-tinted shadows reserved for elevated or floating layers:

| Token | Value | Usage |
| :--- | :--- | :--- |
| `border-hairline` | `1px solid #C7C4D8` (light) / `1px solid #464555` (dark) | Default card outlines, dividers, table separators |
| `shadow-none` | `none` | Recessed containers (`surface-container-low`) |
| `shadow-sm` | `0 1px 2px rgba(27, 27, 36, 0.04)` | Interactive cards at rest, primary input fields |
| `shadow-md` | `0 4px 12px rgba(27, 27, 36, 0.06)` | Card hover state, sticky toolbars |
| `shadow-lg` | `0 12px 28px rgba(27, 27, 36, 0.10)` | Dropdown menus, popovers, mobile drawer, command palette |
| `shadow-modal` | `0 20px 44px rgba(27, 27, 36, 0.14)` | Centered modals and confirmation dialogs |

---

## 4. Layout & Breakpoint Tokens
| Token | Value | Usage |
| :--- | :--- | :--- |
| `sidebar-expanded` | `256px` | Desktop expanded navigation rail |
| `sidebar-collapsed` | `72px` | Desktop collapsed icon-only rail |
| `topbar-height` | `64px` | Compact top utility bar |
| `content-max-width` | `1200px` | Max readable workspace width (centered inside fluid main pane) |
| `prose-max-width` | `720px` | Max line width for Doubt Box replies, Notes, and Storyteller |
| `bp-mobile` | `< 768px` | Single-column layout, slide-over drawer + optional compact bottom nav |
| `bp-tablet` | `768px – 1023px` | Collapsible overlay sidebar, 2-column adaptable grids |
| `bp-desktop` | `>= 1024px` | Persistent collapsible sidebar + multi-column workspace |

---

## 5. Motion & Z-Index Tokens
| Token | Value | Usage |
| :--- | :--- | :--- |
| `duration-fast` | `120ms ease-out` | Button hover, checkbox tick, nav active switch |
| `duration-enter` | `220ms cubic-bezier(0.2, 0, 0, 1)` | Modal/drawer open, AI response block reveal, sidebar width transition |
| `duration-exit` | `150ms cubic-bezier(0.3, 0, 1, 1)` | Modal/drawer close, toast dismiss |
| `z-base` | `1` | Normal content |
| `z-sticky` | `20` | Sticky top bar, table headers, quiz progress bar |
| `z-sidebar` | `30` | Desktop sidebar & mobile drawer |
| `z-popover` | `40` | Dropdowns, tooltips, command launcher |
| `z-modal` | `50` | Dialogs, OCR preview modal, delete confirmations |
| `z-toast` | `60` | Non-blocking toast notifications |
