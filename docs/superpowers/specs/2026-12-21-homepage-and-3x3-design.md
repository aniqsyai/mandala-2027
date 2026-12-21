# Home Page & Focus 3×3 Default — Short Design Document

**Date:** 2026-12-21
**Status:** Draft — awaiting user approval
**Scope:** Part 1 of 3 (Website Update → Remotion LinkedIn Ad Video → LinkedIn Post)

---

## 1. Intent & The Why

Visitors arriving from LinkedIn, TikTok, or recruiter portfolios currently land directly on a dense 9×9 grid (81 cells) on desktop, with the explanation and Shohei Ohtani story hidden inside a modal. Adding a welcoming, hand-drawn Home Page (`/`) and making **Focus 3×3** the default view inside `/builder` makes the app immediately clear, less overwhelming, and stronger as both a consumer product and a portfolio piece.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Add a clean, hand-drawn **Home Page (`/`)** featuring:
  - Hero with headline, clear subtitle, primary CTA (`Start my 2027 chart →`, or `Continue your chart (X/64) →` when a saved draft exists in `localStorage`), and secondary CTA (`See 2027 Insights →`).
  - Interactive **3×3 preview card** showing `2027` and 8 example pillars with stickman doodles so visitors immediately grasp the method without facing 81 text inputs. Clicking a preview pillar opens `/builder` focused on that pillar (or jumps straight in).
  - Plain-language **Shohei Ohtani / Mandalart story** (promoted out of the modal onto the page, highlighting his *Luck* pillar and *Pick up trash* habit).
  - **3-step walkthrough** (1. Pick 8 pillars around 2027 → 2. Wake up 8 tiny habits per pillar in 3×3 → 3. Export Square PNG, Phone Wallpaper, or printable A4 PDF) with a note explaining why 3×3 is calmer than starting on 9×9 (and that Full 9×9 is always one toggle away).
  - **4 paper themes switcher strip** (Notebook Cream, Graph Paper, Chalkboard, Newspaper Zine) that updates the live site theme immediately.
  - **Privacy-first promise** (No logins, auto-saved locally in the browser, zero custom text ever sent, strict opt-in tag-only Trends).
  - Closing CTA strip to start the chart or view 2027 Insights.
- Move the interactive workspace to **`/builder`** and set **Focus 3×3 (`focus`) as the default view on all screen sizes** (desktop and mobile). Keep the **Full 9×9 Grid** toggle right in the toolbar for overview and editing.
- Update navigation so the Header shows **Home**, **Builder**, and **2027 Insights**, with the brand logo linking back to `/`. Keep the existing `How it works?` modal and `Export PNG / PDF` button working seamlessly.

### Non-Goals
- No backend, Worker, or D1 database changes (`wrangler.jsonc` already has `not_found_handling: "single-page-application"` so `/builder` and `/insights` serve `index.html` cleanly).
- No changes to the `localStorage` schema, Canvas/PDF export engine, or opt-in contribution flow.
- Remotion video (Part 2) and LinkedIn post (Part 3) are handled separately after Part 1 is shipped.

### Anti-Goals
- No generic SaaS/AI-slop landing page patterns (no purple gradients, glassmorphism, or fake testimonials/metrics).
- No cluttering the Home Page with 81 editable cells or overwhelming walls of text.
- No breaking existing saved user drafts or removing the Full 9×9 Grid option.

---

## 3. Constraints

- Strictly match the existing **Style B + D hand-drawn stickman aesthetic** (`sketch-border`, `sketch-dashed`, `sketch-btn`, `font-hand`, existing `StickmanArt` SVGs, and all 4 `THEMES`).
- Zero new runtime dependencies.
- Maintain accessibility (semantic headings, button labels, keyboard navigation, contrast across all 4 themes including dark Chalkboard).
- Update existing Vitest + React Testing Library tests in `tests/builder.test.tsx` to cover `/` Home Page rendering, `/builder` routing, returning-user CTA state, and desktop Focus 3×3 default.

---

## 4. Approaches Considered

| Approach | Summary | Trade-offs |
|---|---|---|
| **Option A (Selected)** | **Dedicated `/` Home Page + `/builder` route (Focus 3×3 default everywhere)** | Cleanest first impression for LinkedIn traffic and recruiters; moves Ohtani story and 3 steps onto a dedicated landing page; returning users get a `Continue your chart (X/64) →` shortcut. Adds one route and updates routing tests. |
| **Option B** | Single `/` page with a compact explainer banner above the Focus 3×3 editor | Fewer clicks to start typing and smaller diff, but feels crowded on first load and weakens the product showcase frame for LinkedIn and the promo video. |

**Why Option A was picked:** User selected Option A for a calmer, more polished front door that explains the idea before asking visitors to type, while keeping the full product flow snappy.

---

## 5. Key Implementation Details (Builder Calls)

- **Routes (`src/App.tsx` + `src/components/Header.tsx`):**
  - `AppRoute` becomes `'home' | 'builder' | 'insights'` mapped to `/`, `/builder`, and `/insights` (unknown paths fall back to `/`).
  - Clicking **Start my 2027 chart →** or **Continue your chart →** navigates to `/builder`.
  - Clicking a pillar tile in the Home Page's 3×3 preview can navigate to `/builder` (optionally pre-selecting that block or loading the example chart if the user clicks "Try the 2027 Example").
  - Keep **Load Example** easy to reach inside both the Home Page CTA and the Builder toolbar.
- **Default 3×3 View (`src/pages/BuilderPage.tsx`):**
  - Change `getInitialViewMode()` to always return `'focus'`.
  - Ensure the toolbar still offers **Focus 3×3** (active by default) and **Full 9×9 Grid** (one click away), and remove any desktop-vs-mobile branching on initial view mode.
- **Builder (`src/pages/HomePage.tsx`):**
  - Reuse `StickmanArt`, `SketchCard`, `SketchPill`, `ThemePicker`, `THEMES`, `EXAMPLE_CHART_2027`, and `CATEGORY_BY_ID` directly—no duplicated data or SVGs.
  - Keep the 3×3 hero preview lightweight, interactive on hover/focus (brief tooltip or caption showing 2–3 sample habits for the hovered pillar), and visually crisp across all 4 themes.
- **Header (`src/components/Header.tsx`):**
  - Keep navigation compact and mobile-friendly with `Home`, `Builder`, and `2027 Insights`.
  - On `/`, the header brand button points to `/` (already consistent with `2027 Mandala home`).

---

## 6. Left to the Builder

- Exact responsive spacing, typography scale, and visual rhythm of `HomePage.tsx` sections so it stays airy on both `1280px` desktop and `390px` mobile.
- Exact micro-copy phrasing for the 3-step cards, Ohtani callout, and 3×3-vs-9×9 note (grounded in the existing `HowItWorksModal.tsx` copy so the voice stays consistent).
- Exact test assertions added for `HomePage` and updated routing in `tests/builder.test.tsx`.
