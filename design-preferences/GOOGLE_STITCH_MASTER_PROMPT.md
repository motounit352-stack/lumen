# Google Stitch Master Prompt — Lumen AI

> [!IMPORTANT]
> **How to Provide Context to Google Stitch**
> Google Stitch cannot read your local `design-preferences/` folder automatically. Whenever you start a new Stitch project or screen:
> 1. **Paste the Master Visual Design Prompt** below into Stitch's system/context prompt (or attach `COLOR_SYSTEM.md`, `TYPOGRAPHY.md`, and `SIDEBAR_AND_NAVIGATION.md`).
> 2. **Append the Reusable Consistency Wrapper** + the specific module prompt from [GOOGLE_STITCH_SCREEN_PROMPTS.md](./GOOGLE_STITCH_SCREEN_PROMPTS.md).
> 3. **Design Desktop (`1440px`) first**, inspect against [DESIGN_QA_CHECKLIST.md](./DESIGN_QA_CHECKLIST.md), and then prompt Stitch for the **Mobile (`390px`) responsive adaptation**.

---

## 1. Master Visual Design Prompt (Copy & Paste)

```text
Design a web application screen for "Lumen AI — Your AI-Powered Learning Companion", a calm, premium, minimal EdTech SaaS workspace for Indian school, senior secondary, college/university, and independent students.

VISUAL DIRECTION & DESIGN TOKENS:
- Aesthetic: Premium Minimal SaaS (like Linear + Notion tailored for focused studying). Calm, airy, trustworthy, distraction-free.
- Colors (Light Mode):
  - App background canvas: #F8F8FC
  - Elevated cards, modals & sidebar: #FFFFFF with subtle 1px border #C7C4D8 and soft shadow
  - Recessed containers / secondary panels: #F3F2FA and #ECEAF5
  - Primary Accent (Indigo): #3525CD (hover #4F46E5, soft tint #EEF2FF)
  - Secondary AI Accent (Violet): #712AE2 (soft tint #F3E8FF)
  - Text: Primary #1B1B24, Secondary #464555, Muted #6E6C7E
  - Semantic: Success #15803D (#DCFCE7), Warning #B45309 (#FEF3C7), Error #BA1A1A (#FFDAD6)
- Typography:
  - Headings: Poppins (SemiBold 600, tight tracking)
  - Body & UI Labels: Commissioner (Regular 400 / Medium 500, comfortable 1.5 line height)
  - Math, formulas, code & tabular numbers: Source Code Pro (Medium 500, tabular-nums)
  - Always support crisp Devanagari script rendering (Noto Sans Devanagari fallback) for Hindi and Hinglish.
- Geometry & Icons:
  - Cards: 12px–16px border radius; Buttons & inputs: 10px radius; Badges/pills: 9999px full pill.
  - Icons: Consistent Lucide outline icons (1.75px stroke) everywhere. Never mix icon styles.
  - Every status colour must pair with an icon and text label (never colour alone).

PERSISTENT APP SHELL (DESKTOP 1440px):
- Left collapsible sidebar (256px expanded, 72px collapsed) on #FFFFFF with 1px #C7C4D8 right border.
- Brand header at top: Lumen AI indigo/violet mark + "Lumen AI / Learning Companion" + collapse button.
- Scrollable middle navigation with EXACTLY these 5 grouped sections and 23 items:
  1. MY LEARNING: Dashboard, Study Planner, Doubt Box, Smart Notes, Flashcards, Quiz & Tests, Mistake Bank
  2. LEARN VISUALLY: Game Studio (Soon), Storyteller (Soon), Photo Essay (Soon), Mind Map (Soon), Root Tree (Soon)
  3. EXAM PREPARATION: Answer Checker (Soon), Compare & Glossary (Soon), Mock Exams (Soon), Previous Year Papers (Soon), Revision Center (Soon)
  4. PRODUCTIVITY: Focus Room (Soon), Progress & Analytics (Soon), My Study Library, My Subjects & Syllabus
  5. ACCOUNT: Settings, Student Profile
- Pinned student footer at bottom of sidebar (avatar/initials, display name, e.g., "Class 12 • CBSE").
- Compact 64px top bar: Page breadcrumb/title, optional search bar, language pill (EN / HI / Hinglish), profile avatar.
- Main content centered up to 1200px max width with 24px–32px padding.

STRICT PRODUCT & CONTENT HONESTY RULES:
- NEVER include fake streaks ("14d Streak"), XP points ("2,450 XP"), public leaderboards, or invented mastery percentages.
- All numbers must look realistic and grounded in recorded student actions (or show a calm, helpful Empty State).
- Use realistic Indian student academic examples (CBSE/ICSE/NIOS/State Board/University, e.g. Physics, Organic Chemistry, Calculus, Economics, History) in English, Hindi, or Hinglish—never "Lorem ipsum" or generic SaaS filler.
- Avoid neon gradients, cartoonish clip art, and overcrowded card grids.
```

---

## 2. Reusable Design Consistency Prompt (Append to Follow-Up Screens)

```text
Maintain 100% visual consistency with the Lumen AI design system:
- Keep the exact same 256px white (#FFFFFF) collapsible left sidebar with all 5 groups (MY LEARNING, LEARN VISUALLY, EXAM PREPARATION, PRODUCTIVITY, ACCOUNT) and Lucide outline icons, highlighting only the active route in #EEF2FF with #3525CD text/icon and a 3px left accent bar.
- Keep the exact same 64px top bar, #F8F8FC canvas, #FFFFFF cards with 1px #C7C4D8 borders, Poppins headings, Commissioner body text, and Source Code Pro formulas/numbers.
- Do not add fake streak/XP badges or invented mastery scores.
- Give this screen its own purpose-built layout rather than copying a generic card grid.
```

---

## 3. Desktop-to-Mobile Adaptation Prompt

```text
Now adapt this exact desktop screen for a Mobile viewport (390px × 844px):
- Replace the persistent left sidebar with a top-bar hamburger menu button that opens a 280px slide-out drawer containing all 5 navigation groups, plus an optional compact 5-item bottom bar (Dashboard, Doubt Box, Smart Notes, Quiz, More).
- Stack multi-column grids and split panes cleanly into a single vertical column with 16px horizontal padding and 16px gaps.
- Convert wide tables or side-by-side comparisons into stacked cards.
- Ensure all buttons and interactive rows have at least 44px touch height and zero horizontal overflow.
```
