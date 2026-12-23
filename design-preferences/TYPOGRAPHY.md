# Typography — Lumen AI

Lumen AI pairs **Poppins** (clean, approachable geometric headings), **Commissioner** (crisp, highly legible body copy for long study sessions), and **Source Code Pro** (equations, code blocks, chemical notation, and tabular figures), backed by **Noto Sans Devanagari** so **Hindi** and **Hinglish** render with equal visual polish.

---

## 1. Font Families & Fallbacks

| Role | Primary Font | Mandatory Fallback Stack |
| :--- | :--- | :--- |
| **Headings / Display** | `Poppins` | `'Noto Sans Devanagari', system-ui, -apple-system, sans-serif` |
| **Body / UI Labels** | `Commissioner` | `'Noto Sans Devanagari', system-ui, -apple-system, sans-serif` |
| **Math / Code / Tabular** | `Source Code Pro` | `ui-monospace, SFMono-Regular, Menlo, monospace` |

> [!NOTE]
> **Indian Language Support (PRD §18):** Because students switch between **English**, **Hindi (Devanagari)**, and **Hinglish**, always include `Noto Sans Devanagari` in the CSS font stack and ensure line-height (`>= 1.5` for body prose) prevents Devanagari matras (vowel marks) from clipping.

---

## 2. Type Scale

### Headings & Titles (`Poppins`)
| Token | Desktop Size | Mobile Size | Weight | Line Height | Letter Spacing | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `display-lg` | `40px` | `28px` | `600` (SemiBold) | `48px` / `36px` | `-0.5px` | Onboarding hero, Focus Room timer display |
| `headline-lg` | `32px` | `26px` | `600` | `40px` / `34px` | `-0.25px` | Dashboard personalized greeting |
| `headline-md` | `24px` | `22px` | `600` | `32px` / `28px` | `-0.2px` | Standard module page title |
| `headline-sm` | `20px` | `18px` | `600` | `28px` / `26px` | `-0.1px` | Modal titles, Flashcard prompt front |
| `title-lg` | `18px` | `17px` | `600` | `26px` | `0px` | Major section headings inside a page |
| `title-md` | `16px` | `16px` | `600` | `24px` | `0px` | Card titles, Smart Note subheadings |
| `title-sm` | `14px` | `14px` | `600` | `20px` | `0px` | Compact card headers, group headings |

### Body Copy (`Commissioner`)
| Token | Size | Weight | Line Height | Letter Spacing | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `body-lg` | `16px` | `400` (Regular) | `24px` (`1.5`) | `0px` | Doubt Box explanations, Smart Notes editor, Storyteller reading view |
| `body-md` | `14px` | `400` | `21px` (`1.5`) | `0px` | Standard UI copy, task descriptions, quiz options, table cells |
| `body-sm` | `12px` | `400` | `18px` (`1.5`) | `0.1px` | Timestamps, secondary metadata, helper text |

### UI Labels & Captions (`Commissioner`)
| Token | Size | Weight | Line Height | Letter Spacing | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `label-lg` | `14px` | `500` (Medium) | `20px` | `0.1px` | Buttons, sidebar nav items, tab labels, form field labels |
| `label-md` | `12px` | `500` | `16px` | `0.2px` | Status badges, subject chips, filter pills |
| `label-sm` | `11px`–`12px` | `600` | `14px` | `0.6px` (uppercase) | Sidebar group headers (`MY LEARNING`, `LEARN VISUALLY`, etc.) |

### Monospace & Numerical (`Source Code Pro`)
| Token | Size | Weight | Line Height | Usage |
| :--- | :--- | :--- | :--- | :--- |
| `mono-md` | `14px` | `500` | `20px` | Inline code, chemical/math formulas, step-by-step calculations |
| `mono-sm` | `12px` | `500` | `16px` | Keyboard shortcuts (`Ctrl+K`), formula badges |

---

## 3. Reading & Formatting Rules
- **Optimal Line Length:** Constrain long reading blocks (Doubt Box answers, Smart Notes, Storyteller, Answer Checker feedback) to `65ch–75ch` (`~680px–740px`) for comfortable comprehension.
- **Tabular Numerals:** Apply `font-variant-numeric: tabular-nums` to all timers, exam countdowns, quiz scores, and analytics tables so numbers align vertically without jitter.
- **Minimum Readable Size:** Never drop interactive text or essential academic content below `12px`.
