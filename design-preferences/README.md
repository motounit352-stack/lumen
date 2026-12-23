# Lumen AI — Design Preferences & System Reference

**Product:** Lumen AI — *Your AI-Powered Learning Companion*  
**Primary Style:** Premium Minimal SaaS Workspace  
**Status:** Central Design Reference for **Google Stitch** (UI generation) and **Google Antigravity** (future engineering)  
**Aligned With:** [PRD.md](../PRD.md) (v2.0) and the existing Stitch visual baseline (`lumen_ai_design_system.md`)

> [!IMPORTANT]
> **Scope Notice:** This folder contains design guidelines, tokens, component rules, module layouts, and Google Stitch prompts only. No application source code or fake screenshots are included here.

---

## How This Folder Is Organized

| File | Purpose |
| :--- | :--- |
| [BRAND_IDENTITY.md](./BRAND_IDENTITY.md) | Brand personality, voice & tone, Indian student positioning, and visual trust principles |
| [VISUAL_DIRECTION.md](./VISUAL_DIRECTION.md) | Premium Minimal SaaS aesthetic, surface philosophy, and explicit "Do / Avoid" visual rules |
| [DESIGN_TOKENS.md](./DESIGN_TOKENS.md) | Canonical token index (colors, typography, spacing, radii, elevation, motion, z-index) |
| [COLOR_SYSTEM.md](./COLOR_SYSTEM.md) | Exact Light & Dark HEX palettes, semantic states, contrast rules, and surface stepping |
| [TYPOGRAPHY.md](./TYPOGRAPHY.md) | Poppins + Commissioner + Source Code Pro + Noto Sans Devanagari (Hindi) scale & rules |
| [COMPONENT_GUIDELINES.md](./COMPONENT_GUIDELINES.md) | Specs for buttons, inputs, cards, tabs, modals, tables, skeletons, empty states, and toasts |
| [LAYOUT_AND_RESPONSIVE.md](./LAYOUT_AND_RESPONSIVE.md) | Desktop, tablet, and mobile layouts, 1200px workspace rhythm, and responsive grids |
| [ICONOGRAPHY.md](./ICONOGRAPHY.md) | Lucide icon rules, stroke weight, sizing, semantic pairing, and phase-status badges |
| [ANIMATION_AND_INTERACTIONS.md](./ANIMATION_AND_INTERACTIONS.md) | Purposeful micro-interactions, AI streaming behavior, timings, and reduced-motion rules |
| [ACCESSIBILITY.md](./ACCESSIBILITY.md) | WCAG 2.1 AA contrast, keyboard navigation, focus rings, touch targets, and screen readers |
| [SIDEBAR_AND_NAVIGATION.md](./SIDEBAR_AND_NAVIGATION.md) | 256px/72px collapsible sidebar, 5 required PRD groups, mobile drawer, and top bar |
| [DASHBOARD_DESIGN.md](./DASHBOARD_DESIGN.md) | Personalized student workspace layout, truthful metrics, and Stitch-vs-PRD alignment |
| [MODULE_DESIGN_GUIDELINES.md](./MODULE_DESIGN_GUIDELINES.md) | Individual visual & functional design specs for all **23 modules** (no cookie-cutter pages) |
| [GOOGLE_STITCH_MASTER_PROMPT.md](./GOOGLE_STITCH_MASTER_PROMPT.md) | Copy-ready Master Design Prompt + Consistency Wrapper for Google Stitch |
| [GOOGLE_STITCH_SCREEN_PROMPTS.md](./GOOGLE_STITCH_SCREEN_PROMPTS.md) | Ready-to-use Stitch screen prompt templates covering all 23 modules |
| [DESIGN_QA_CHECKLIST.md](./DESIGN_QA_CHECKLIST.md) | Pre-handoff design & PRD-compliance checklist for Stitch outputs and Antigravity builds |

---

## Using This Folder With Google Stitch

Google Stitch cannot automatically browse local folders unless you attach or paste the relevant files into your Stitch prompt context:

1. **Start every Stitch session** by pasting [GOOGLE_STITCH_MASTER_PROMPT.md](./GOOGLE_STITCH_MASTER_PROMPT.md) (and attaching/pasting `COLOR_SYSTEM.md`, `TYPOGRAPHY.md`, and `SIDEBAR_AND_NAVIGATION.md` if generating full-shell screens).
2. **Select the target module prompt** from [GOOGLE_STITCH_SCREEN_PROMPTS.md](./GOOGLE_STITCH_SCREEN_PROMPTS.md) and pair it with the module's layout spec in [MODULE_DESIGN_GUIDELINES.md](./MODULE_DESIGN_GUIDELINES.md) (or [DASHBOARD_DESIGN.md](./DASHBOARD_DESIGN.md)).
3. **Verify every generated screen** against [DESIGN_QA_CHECKLIST.md](./DESIGN_QA_CHECKLIST.md)—especially ensuring **zero fake streaks/XP**, **zero invented mastery percentages**, **honest empty/coming-soon states**, and **strictly consistent 5-group Lucide sidebar**.
4. **Adapt desktop to mobile** by generating the desktop frame first (`1440px` / `1200px` content container) and then requesting the responsive mobile (`390px`) drawer/stacked adaptation using [LAYOUT_AND_RESPONSIVE.md](./LAYOUT_AND_RESPONSIVE.md).
