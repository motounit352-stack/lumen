# Color System — Lumen AI

Lumen AI uses a **light-first, high-contrast Indigo & Violet palette** over cool off-white surfaces, with a calibrated **Dark Mode** counterpart for late-night study sessions. All foreground/background pairs target **WCAG 2.1 AA** contrast (`>= 4.5:1` for normal text, `>= 3:1` for large text and UI components).

---

## 1. Light Mode Palette (Default)

### Brand & Accent Colors
| Token | HEX | Usage |
| :--- | :--- | :--- |
| `primary` | `#3525CD` | Primary buttons, active navigation indicator, primary links, focus rings |
| `on-primary` | `#FFFFFF` | Text & icons on `primary` surfaces |
| `primary-container` | `#4F46E5` | Hover/gradient end for primary CTAs, primary FABs, active progress fills |
| `on-primary-container` | `#FFFFFF` | Text & icons on `primary-container` |
| `primary-soft` | `#EEF2FF` | Active sidebar item fill, subtle selected chip/card tint |
| `on-primary-soft` | `#1E1B4B` | High-contrast text on `primary-soft` |
| `secondary` | `#712AE2` | AI insight highlights, Doubt Box / AI summary accents, secondary badges |
| `on-secondary` | `#FFFFFF` | Text & icons on `secondary` |
| `secondary-container` | `#F3E8FF` | Soft AI suggestion banners, "AI-Generated" provenance chip background |
| `on-secondary-container` | `#3B0764` | Text & icons on `secondary-container` |
| `tertiary` | `#7E3000` | Warm amber-brown highlight used sparingly for exam urgency tags |
| `tertiary-container` | `#FFDBCC` | Soft container for high-priority exam/deadline callouts |
| `on-tertiary-container` | `#351000` | Text on `tertiary-container` |

### Background, Surface & Border Colors
| Token | HEX | Usage |
| :--- | :--- | :--- |
| `background` | `#F8F8FC` | Main application canvas behind cards and workspace |
| `surface` | `#F8F8FC` | Default page background |
| `surface-container-lowest` | `#FFFFFF` | Primary elevated cards, modals, editors, sidebar rail |
| `surface-container-low` | `#F3F2FA` | Subtle recessed panels, secondary sidebars, table headers, input backgrounds |
| `surface-container` | `#ECEAF5` | Nested card wells, inactive segmented-control tracks |
| `surface-container-high` | `#E4E1EE` | Hover state on subtle neutral containers |
| `surface-container-highest` | `#DDD9E8` | Active/pressed neutral state, skeleton base |
| `outline` | `#777587` | Focused input borders, explicit control outlines |
| `outline-variant` | `#C7C4D8` | Default `1px` card hairlines, dividers, table rules |

### Text Colors (Light Mode)
| Token | HEX | Usage |
| :--- | :--- | :--- |
| `on-surface` | `#1B1B24` | Primary headings, body copy, key metrics |
| `on-surface-variant` | `#464555` | Secondary descriptions, metadata, timestamps, inactive sidebar labels |
| `text-muted` | `#6E6C7E` | Placeholders, disabled labels, subtle captions (use `#464555` for critical small text) |

---

## 2. Semantic Status Colors (Light Mode)
Semantic colors are reserved strictly for meaningful academic/system states and **must always pair with an icon and text label**:

| State | Token | HEX | Soft Container | Text on Container | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Success** | `success` | `#15803D` | `#DCFCE7` | `#14532D` | Correct quiz answer, completed task, `Verified` syllabus badge |
| **Warning** | `warning` | `#B45309` | `#FEF3C7` | `#78350F` | Overdue task, schedule overlap warning, `Partially Mapped` badge, timer <5m |
| **Error** | `error` | `#BA1A1A` | `#FFDAD6` | `#93000A` | Wrong quiz answer, Mistake Bank tag, validation/upload error, destructive action |
| **Info** | `info` | `#4F46E5` | `#EEF2FF` | `#1E1B4B` | `User-Defined` syllabus badge, neutral guidance tips, `Coming Soon` P1/P2 tag |

---

## 3. Dark Mode Direction (Optional / P1+ Preference)
Dark mode preserves calm contrast without pure `#000000` harshness:

| Token | Dark HEX | Usage |
| :--- | :--- | :--- |
| `background` / `surface` | `#13121B` | Deep indigo-charcoal canvas |
| `surface-container-lowest` | `#0E0D16` | Deep recessed wells / code blocks |
| `surface-container-low` | `#1B1B24` | Sidebar & secondary panes |
| `surface-container` | `#1F1F28` | Standard elevated cards |
| `surface-container-high` | `#2A2933` | Hover states, modals, dropdowns |
| `primary` | `#C3C0FF` | Primary links, active icons, focus rings |
| `primary-container` | `#4F46E5` | Filled primary CTA buttons (with `#FFFFFF` text) |
| `primary-soft` | `#26234E` | Active sidebar pill (`#E2DFFF` text) |
| `secondary` | `#D2BBFF` | AI accents & secondary highlights |
| `secondary-container` | `#4C1D95` | Soft AI badges (`#F3E8FF` text) |
| `on-surface` | `#E4E1EE` | Primary text |
| `on-surface-variant` | `#C7C4D8` | Secondary text |
| `outline-variant` | `#464555` | Subtle card borders & dividers |
| `error` | `#FFB4AB` | Error text/icons (`#93000A` container) |

---

## 4. Usage Guardrails
- **80 / 15 / 5 Balance:** ~80% neutral surfaces (`#FFFFFF`, `#F8F8FC`, `#F3F2FA`), ~15% readable dark ink (`#1B1B24`, `#464555`), ~5% Indigo/Violet accents & semantic indicators.
- **No Unpaired Color Coding:** Never indicate quiz correctness or mistake status with red/green dots alone.
- **Gradient Discipline:** If using an Indigo→Violet gradient (`#3525CD` → `#712AE2`), restrict it to the Lumen AI brand mark or a single primary AI action trigger—never across data cards.
