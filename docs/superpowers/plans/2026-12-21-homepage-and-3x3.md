# Home Page & Focus 3×3 Default Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a hand-drawn Home Page (`/`) that explains the Mandala Chart and Shohei Ohtani method, move the interactive builder to `/builder`, and make Focus 3×3 the default view on all screen sizes.

**Architecture:** Extend `AppRoute` in `src/components/Header.tsx` and `src/App.tsx` to `'home' | 'builder' | 'insights'` mapped to `/`, `/builder`, and `/insights`. Create `src/pages/HomePage.tsx` reusing existing `StickmanArt`, `SketchCard`, `SketchPill`, `ThemePicker`, `EXAMPLE_CHART_2027`, and `CATEGORY_BY_ID`. Update `getInitialViewMode()` in `src/pages/BuilderPage.tsx` to always return `'focus'`, with an optional `initialBlock` prop so clicking a pillar in the Home Page preview opens that pillar directly in `/builder`.

**Tech Stack:** React 19, TypeScript, Tailwind CSS v4, Vitest + React Testing Library + jsdom, Cloudflare Workers Static Assets (`not_found_handling: "single-page-application"`).

**Spec:** [2026-12-21-homepage-and-3x3-design.md](../specs/2026-12-21-homepage-and-3x3-design.md)

## Global Constraints

- Match the existing Style B + D hand-drawn stickman aesthetic (`sketch-border`, `sketch-dashed`, `sketch-btn`, `font-hand`, `StickmanArt`, and all 4 `THEMES`).
- Zero new runtime dependencies.
- Zero backend, Worker, or D1 changes.
- Do not break existing saved `localStorage` drafts or remove the Full 9×9 Grid toggle.
- Maintain accessibility and contrast across all 4 themes including dark Chalkboard.

## Review Focus

1. Returning visitor with a saved draft in `localStorage` (`totalHabits > 0` or any named pillar): Home Page primary CTA reads `Continue your chart (X/64) →` instead of `Start my 2027 chart →`, and navigates to `/builder` preserving their draft.
2. Direct visit to `/builder` or `/insights` (including `popstate` back/forward navigation and unknown paths like `/foo`): `/builder` renders `BuilderPage` in Focus 3×3 mode, `/insights` renders `InsightsPage`, unknown paths fall back to `/` (`HomePage`).
3. Clicking a pillar tile in the Home Page 3×3 preview: updates the active preview caption (showing sample habits for that pillar) and clicking `Open this pillar in Builder →` (or the tile CTA) opens `/builder` focused on that exact pillar index.
4. Clicking `Try the 2027 Example` on the Home Page when the user already has a draft: navigates to `/builder` safely (only auto-loading when empty, or confirming overwrite via existing behavior — simplest safe behavior: navigate to `/builder` and only auto-load if chart has no user content, otherwise preserve their draft and let Builder handle Load Example confirmation).
5. Switching paper themes on the Home Page (Notebook Cream, Graph Paper, Chalkboard, Newspaper Zine): updates root `paper-*` class and keeps text/buttons legible on Chalkboard dark mode.

---

### Task 1: Add `HomePage` component (`src/pages/HomePage.tsx`)

**Files:**
- Create: `src/pages/HomePage.tsx`
- Test: `tests/home.test.tsx`

**Interfaces:**
- Consumes: `ThemeSpec` (`src/shared/themes`), `ThemeId` (`src/shared/types`), `EXAMPLE_CHART_2027` & `CATEGORY_BY_ID` (`src/shared/catalog`), `countBlockFilled` (`src/shared/chartState`), `StickmanArt`, `SketchCard`, `SketchPill`, `ThemePicker`.
- Produces: `export interface HomePageProps` and `export function HomePage(props: HomePageProps): JSX.Element`:
  ```ts
  export interface HomePageProps {
    theme: ThemeSpec;
    activeTheme: ThemeId;
    totalHabits: number;
    hasDraft: boolean;
    onSelectTheme: (themeId: ThemeId) => void;
    onStartBuilder: (initialBlock?: 'center' | number) => void;
    onTryExample: () => void;
    onGoInsights: () => void;
  }
  ```

- [ ] **Step 1: Write unit tests in `tests/home.test.tsx`** covering hero rendering, Ohtani story, 3 steps, privacy promise, 3×3 preview pillar selection showing sample habits, live theme switching callback, new vs. returning user CTA (`Start my 2027 chart` vs. `Continue your chart (X/64)`), and `Open in Builder` pillar handoff callback.
- [ ] **Step 2: Run `npm.cmd run test -- tests/home.test.tsx` and confirm it fails** (module missing).
- [ ] **Step 3: Implement `src/pages/HomePage.tsx`** with airy hand-drawn sections matching the spec.
- [ ] **Step 4: Run `npm.cmd run test -- tests/home.test.tsx` and confirm it passes.**

### Task 2: Wire `/`, `/builder`, `/insights` routes and Focus 3×3 default everywhere

**Files:**
- Modify: `src/components/Header.tsx`
- Modify: `src/pages/BuilderPage.tsx`
- Modify: `src/App.tsx`
- Modify: `tests/builder.test.tsx`

**Interfaces:**
- `Header.tsx`: `export type AppRoute = 'home' | 'builder' | 'insights';` with `Home`, `Builder`, and `2027 Insights` nav buttons; brand logo calls `onNavigate('home')`.
- `BuilderPage.tsx`: add optional `initialBlock?: ActiveBlockId;` prop; `getInitialViewMode()` always returns `'focus'` on desktop and mobile; sync `activeBlock` when `initialBlock` changes.
- `App.tsx`: `readRouteFromLocation()` maps `/` → `'home'`, `/builder` → `'builder'`, `/insights` → `'insights'`, anything else → `'home'`. Add `builderInitialBlock` state and `hasDraft` computation (`countTotalHabits > 0 || subtitle trimmed || any pillar title/non-other category`). Pass `onStartBuilder` and `onTryExample` to `HomePage`.

- [ ] **Step 1: Update `src/components/Header.tsx`, `src/pages/BuilderPage.tsx`, and `src/App.tsx`.**
- [ ] **Step 2: Update `tests/builder.test.tsx`** so tests navigate to `/builder` (or start from `/` and click through), assert Focus 3×3 is the desktop default, verify Full 9×9 toggle still works for bidirectional mirroring, and add tests for unknown path fallback and Home → Builder returning-user CTA.
- [ ] **Step 3: Run full verification:** `npm.cmd run test`, `npm.cmd run typecheck`, `npm.cmd run build`.
- [ ] **Step 4: Commit all Part 1 changes cleanly.**
