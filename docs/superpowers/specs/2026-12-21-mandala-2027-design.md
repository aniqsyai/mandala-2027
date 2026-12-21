# 2027 Mandala Chart — Design Document

**Date:** 2026-12-21
**Status:** Approved by user — ready for implementation plan

---

## 1. Intent & The Why

Build a public-facing **2027 New Year's Resolution** web application centered on the Japanese **9×9 Mandala Chart** (originating from Yasuo Matsumura's 1979 Mandala Chart / Hiroaki Imaizumi's 1987 Mandalart, structured through Takashi Harada's *Open Window 64* method, and popularized globally by Shohei Ohtani's high school chart).

Existing Mandala Chart sites are strictly solo utilities (fill a grid, download an image, leave), while public New Year's resolution walls only collect one-liners. This site combines both:
1. A frictionless, no-login **2027 Mandala Chart Builder** where anyone turns `2027` into **8 life pillars** and **64 actionable habits**, then walks away with a shareable PNG or printable A4 PDF.
2. A public **2027 Community Insights** page showing aggregate trends of what people want to achieve in 2027—built privacy-first so personal text never leaves the visitor's device.
3. A **hand-drawn stickman aesthetic** (inspired by CGP Grey's Theme System, `xkcd`, and hand-sketched notebooks) so the site and exported charts feel unmistakably human—never generic "AI slop."

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Frictionless 9×9 planning:** Zero accounts or sign-ups. Typing into the 8 inner cells around `2027` automatically syncs to the centers of the 8 outer 3×3 blocks. Works comfortably on both mobile phones (TikTok/social traffic) and desktops.
- **Tangible take-away (Build & Export):** Auto-save draft locally in `localStorage`, pick from hand-drawn visual themes, and export as high-resolution PNG (square social/desktop and phone lock-screen wallpaper) or printable A4 PDF.
- **Privacy-first public insights:** Everyone can view aggregate **2027 Community Insights** (top pillars, top starter habits, popular themes) powered by opt-in, anonymized tag/preset counts. Custom text typed by users stays 100% private in their browser.
- **Human stickman aesthetic:** Hand-drawn sketchy borders, expressive custom SVG stickman illustrations per pillar category, warm paper/ink palettes, and sketchy hand-drawn bar charts on the Insights page.
- **Student-budget friendly (\$0/month):** Single free hosting + serverless counter architecture with minimal backend/database maintenance and no credit card required to launch.

### Non-Goals (Deferred Beyond v1)
- User accounts, logins, or cloud-synced personal charts.
- Long-term 2027 habit check-off tracking or streaks (explicitly deferred for a potential v2).
- Collecting, storing, or publicly displaying raw free-text user resolutions (Option B deferred).
- AI-generated goals or chatbot assistants.

### Anti-Goals (Failure Modes to Avoid)
- **AI-slop visuals:** No purple/blue SaaS gradients, glossy glassmorphism, generic corporate illustrations, or overly polished dashboard widgets.
- **Privacy leaks or public spam:** No raw user strings ever stored in the backend or displayed publicly; no possibility of trolls/profanity appearing on the Insights page.
- **Mobile frustration:** Forcing phone visitors to pinch-zoom 81 tiny `<textarea>` cells on first load.
- **Idle downtime / surprise bills:** Using a free tier that pauses after 7 days of inactivity or bills automatically on a traffic spike.

---

## 3. Constraints

- **Cost:** Strictly \$0/month on Cloudflare Workers Free + Cloudflare D1 Free (100,000 Worker `/api/*` requests/day, 100,000 D1 rows written/day, 5,000,000 D1 rows read/day, 5 GB storage, unlimited static asset bandwidth, zero idle pausing).
- **Domain:** Launches immediately on Cloudflare's free `*.workers.dev` URL (no credit card required). Optionally attaches a free 1-year student domain (e.g., Namecheap `.me` via GitHub Student Developer Pack) later without code changes.
- **Privacy & Compliance:** No PII, no user accounts, no tracking cookies (optional cookie-free Cloudflare Web Analytics). Strict opt-in (unchecked by default) before sending anonymous tag/preset counts; direct exports never fire a hidden network request.
- **Traffic-spike resilience:** Static frontend routes (`/`, `/insights`, JS/CSS/SVGs) bypass the Worker completely so the 9×9 Builder and PNG/PDF exports stay 100% online regardless of viral spikes. `POST /api/contribute` validates against a strict static allowlist and updates a single-row D1 JSON counter (1 row written per submission). `GET /api/insights` uses a 60-second in-isolate memory cache + `Cache-Control: public, max-age=60` (and automatically gains Cloudflare edge caching if a custom domain is attached later). If the 100k/day Worker free invocation cap ever trips on `/api/*`, `/insights` renders a friendly stickman fallback while the Builder keeps working seamlessly.

---

## 4. Approaches Considered

All three approaches share the same client-side frontend (**React + Vite + TypeScript**, hand-drawn SVGs, `localStorage` auto-save, client-side PNG/PDF export). They differ in how the anonymous community counter is hosted and stored:

| Approach | Stack | Trade-offs |
|---|---|---|
| **Approach 1 (Selected)** | **Cloudflare Workers** (Static Assets + API routes) + **Cloudflare D1** (1 tiny counter table) | Single free platform, one deploy command, 100k writes/day & 5M reads/day free, never pauses on idle. Requires a tiny 1-table SQLite schema (~15 lines, set once and forget) and a free Cloudflare account. |
| **Approach 2** | **Vercel Hobby** (Static + Serverless API) + **Upstash Redis** | Truly zero-SQL key-value hash counters. Two separate platforms/env secrets to manage, and a tighter 500k commands/month shared free pool. |
| **Approach 3** | **GitHub Pages / Vercel** + **Supabase** (Postgres RPC) | No custom API code needed. Overkill for simple counters, and Supabase pauses free projects after 7 days of inactivity. |

*Dropped options:* Pure static with zero backend (cannot serve shared community insights); Google Sheets / Apps Script (fragile rate limits under traffic spikes).

**Why Approach 1 was picked:** Lowest friction for a student project (one platform, \$0, never goes to sleep later in 2027, generous daily quotas for a New Year surge, minimal database surface area).

---

## 5. Product & Technical Specification

### 5.1 Decided by User
- **Core format:** 9×9 Mandala Chart (`2027` in the center → 8 pillars around it → 8 actionable steps around each pillar = 81 total cells).
- **Visitor flow (Option 1 — Build & Export):** No login; local auto-save while editing; choose a visual theme; export PNG and printable A4 PDF.
- **Insights privacy model (Option A — Tag-based trends, strict opt-in):** Public **2027 Community Insights** view visible to everyone; powered only by anonymous category tags and starter habit presets; custom text stays strictly private on the user's device. Contribution toggle is **unchecked by default** (strict opt-in).
- **Visual identity:** Hand-drawn **stickman aesthetic — mix of Style B (`xkcd` Notebook Sketch) & Style D (Chaotic Whiteboard)**: thin, slightly wobbly fine-liner pen strokes on notebook/paper surfaces paired with expressive dramatic faces, comic motion lines, sweat drops, and funny relatable TikTok energy (anti-AI-slop).
- **Architecture:** **Approach 1** — Cloudflare Workers (Static Assets + API) + Cloudflare D1.

### 5.2 Design Calls (Proposed by Assistant — Review & Adjust as Needed)

#### A. Information Architecture & Pages
Two lightweight views with a simple hand-drawn top bar (and a subtle "What is a Mandala Chart?" expandable modal/drawer explaining the 9×9 method & Shohei Ohtani story):
1. **Builder (`/`):** Interactive 2027 Mandala Chart workspace + Theme picker + Export & Opt-in Share controls.
2. **2027 Community Insights (`/insights`):** Public dashboard showing total charts contributed, sketchy hand-drawn bar charts of top 2027 pillar categories (paired with their stickman doodles), top chosen starter habits per category, and popular themes.

#### B. Pillar Categories & Starter Habit Presets (`src/shared/catalog.ts`)
A shared TypeScript catalog (imported by both frontend UI and Worker API validation) defining **12 pillar categories**, each with:
- Stable `id` (allowlisted by the backend), human `label`, custom **SVG stickman doodle**, and **6–8 clickable starter habit presets** (each with its own stable `presetId`).
- Proposed 12 categories:
  1. `sleep` — **Better Sleep** (stickman yawning/sleeping with Zzz)
  2. `body` — **Better Body & Fitness** (stickman lifting a tiny dumbbell)
  3. `nutrition` — **Eat & Drink Better** (stickman holding a water bottle / bowl)
  4. `finances` — **Finances & Saving** (stickman stacking coins)
  5. `study_career` — **Study & Career** (stickman at a desk with a book/laptop)
  6. `mindset` — **Mindset & Calm** (stickman meditating / deep breath)
  7. `relationships` — **Relationships & Social** (two stickmen waving)
  8. `hobbies` — **Hobbies & Creativity** (stickman painting / playing guitar)
  9. `digital_detox` — **Less Screen Time** (stickman tossing a phone aside)
  10. `habits_luck` — **Daily Habits & Luck** (stickman picking up trash / sweeping — nod to Ohtani!)
  11. `travel_adventure` — **Explore & Travel** (stickman with a backpack)
  12. `other` — **Something Else** (stickman with a lightbulb / question mark)

**How tagging works without friction:**
- When clicking any of the 8 pillar slots around `2027`, the user can either:
  - Pick one of the 12 starter pillars (auto-sets both the `categoryTag` and editable title, and offers clickable starter habit chips for its 8 outer boxes), OR
  - Type a custom pillar title and optionally pick a category tag from a quick pill row (defaults to `other` if untagged).
- Clicking a starter habit preset fills an empty action cell and records its `presetId` locally; if the user edits that preset text into something completely different, the `presetId` detaches so analytics remain honest (only the pillar's `categoryTag` is still counted).
- The center cell defaults to `2027` and optionally allows a short subtitle (e.g., *"Year of Focus"* — stays strictly local/private).

#### C. Responsive Editing UX (Desktop + Mobile)
- **Desktop (`>= 1024px`):**
  - Default view shows the full **9×9 Mandala Grid** with clear visual separation between the nine 3×3 blocks (the center 3×3 block subtly highlighted with a hand-drawn double border).
  - Clicking any cell edits directly inline; clicking a block header or pressing a "Zoom Block" button opens a comfortable **Focused 3×3 View** for that block (with its stickman doodle + clickable starter habit chips right alongside it).
  - Typing in any of the 8 center-block pillar cells mirrors live into the center of its corresponding outer 3×3 block (and vice versa).
- **Mobile (`< 1024px`):**
  - Default view is the **Focused 3×3 Block Editor** so inputs are large and thumb-friendly.
  - A compact **3×3 Mini-Map Navigator** sits above the editor showing completion progress (`3/8`) for all 9 blocks; tapping any mini-square jumps straight to that block.
  - A **"Preview Full 9×9"** button lets mobile users inspect the full chart and export it.
- **Persistence & Safety:**
  - Auto-saves every keystroke (debounced ~300ms) to `localStorage` under a versioned schema key (`mandala2027:v1`).
  - Includes a "Load Example Chart" button (pre-fills a charming sample 2027 chart so new visitors immediately understand how it works, with confirmation if they already typed content) and a "Clear Chart" button with confirmation.

#### D. Stickman Visual Themes, Sunrise Color Theory & Export
- **Fresh Start + Progressive "Block Wake-Up" Behavior (approved by user):**
  - The workspace opens like a crisp, uncluttered Japanese stationery notebook page with `2027` anchored in the center.
  - Empty outer habit cells render in soft dashed pencil lines; as a user types or clicks a starter chip, each box snaps to crisp charcoal ink with its low-saturation highlighter tint and updates the block progress meter (`X/8`).
  - Reaching `8/8` on any pillar triggers a celebratory B+D stickman pose (`8/8 UNLOCKED!`), a warm gold halo on the outer block, and a hand-drawn vermilion checkmark seal on that pillar in the center `2027` block.
- **Four hand-drawn visual themes** switchable anytime (affecting both the preview and exported files):
  1. **Notebook Cream — Sunrise (default):** Warm *Hobonichi*-style paper (`#FAF7F0`), charcoal fine-liner ink (`#1F2421`), traditional Japanese New Year (*Shōgatsu*) accents — Vermilion Sunrise (`#E05A36`) + Warm Gold (`#E9B44C`) + Pine Sage (`#2A7B6F`) — plus 8 soft low-saturation highlighter tints per block.
  2. **Graph Paper:** Pale notebook grid lines (`#F7FAFD`), classic blue ballpoint ink (`#1B3B6F`), red margin accent (`#C93B3B`).
  3. **Chalkboard:** Matte charcoal slate (`#1E2226`), chalk white (`#F2F2EE`), warm chalk coral/gold/mint accents.
  4. **Newspaper Zine (Print-friendly):** Pure white background (`#FFFFFF`), crisp high-contrast black ink (`#111111`), ideal for black-and-white A4 home printers.

**Export formats (100% client-side):**
1. **Square PNG (`2160×2160`):** Clean 9×9 grid with subtle hand-drawn borders, title header (`2027 Mandala Chart`), stickman corner/header doodles, and tiny unobtrusive site footer watermark. Ready for desktop, Instagram, or TikTok carousel.
2. **Phone Wallpaper PNG (`1080×1920`):** Places the 9×9 grid cleanly in the lower ~65% of the frame with breathing room at the top so the lock-screen clock doesn't cover the user's goals.
3. **Printable A4 PDF:** Crisp A4 portrait layout (with option to force *Newspaper Zine* ink-saver styling) generated client-side so users can print and pin it to their wall.

#### E. Opt-In Anonymous Contribution & D1 Backend
- **User consent flow (strict opt-in — decided by user):**
  - Inside the Export modal, show a prominent, friendly stickman callout with an **unchecked-by-default** checkbox:
    > `[ ] Add my pillar categories anonymously to 2027 Community Insights (none of your custom text is ever sent)`
  - Direct quick-export buttons never silently trigger `POST /api/contribute`.
  - Include a live privacy preview next to the checkbox (e.g., *"What gets sent if checked: `sleep, body, finances` — 0 custom words"*) plus a standalone **"Count me in for 2027 Trends"** button so visitors who want to contribute can do so with one click even before exporting.
- **Deduplication & Anti-Abuse:**
  - Client stores a local `contributionReceipt` in `localStorage` so exporting multiple formats (PNG + Wallpaper + PDF) only submits once per chart.
  - Worker validates payload strictly against `catalog.ts`:
    - `pillars`: array of 1–8 unique valid `categoryId` strings (no arbitrary strings allowed).
    - `presets`: array of 0–64 unique valid `presetId` strings.
    - `theme`: single valid `themeId` string.
  - Rejects empty/invalid payloads with `400`.
  - Basic IP-based rate limit prevents automated ballot stuffing.
- **Cloudflare Workers + D1 Schema (assistant engineering call for viral free-tier headroom):**
  - Configured in `wrangler.jsonc` with current compatibility date (`2026-12-21`), D1 binding (`DB`), Static Assets configured so only `/api/*` invokes the Worker (static assets bypass the Worker with unlimited free bandwidth), and `observability: { enabled: true, traces: { enabled: true } }`. Run `wrangler types` whenever bindings change.
  - **Single-row JSON counter table** (`migrations/0001_init.sql`) instead of 1-row-per-metric—keeps every submission to **1 row written** (supporting up to 100,000 submissions/day on D1 Free instead of ~1,350/day) and every read to **1 row read**:
    ```sql
    CREATE TABLE IF NOT EXISTS insight_snapshot (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      payload TEXT NOT NULL DEFAULT '{}'
    );
    INSERT OR IGNORE INTO insight_snapshot (id, payload) VALUES (1, '{}');
    ```
  - `POST /api/contribute`: Executes a single atomic D1 `UPDATE` using SQLite `json_set` and `COALESCE(json_extract(payload, ?), 0) + 1` for `meta.total_charts`, each allowlisted `pillars.<id>`, each allowlisted `presets.<id>`, and `themes.<id>` (keys strictly mapped from `catalog.ts` so JSON paths are 100% safe). Invalidates the local isolate cache and returns `{ ok: true }`.
  - `GET /api/insights`: Checks a 60-second in-isolate memory cache first; on miss, reads the 1 row from `insight_snapshot`, formats totals/percentages, and responds with `Cache-Control: public, max-age=60` (browser-cached on `*.workers.dev` and automatically edge-cached if a custom domain is attached later).
  - **Graceful quota fallback:** If the 100k/day Worker Free invocation cap ever trips on `/api/*`, the Builder (`/`) and all PNG/PDF exports remain 100% functional, while `/insights` displays a friendly chaotic-stickman notice inviting visitors to check back after 00:00 UTC.

#### F. Public 2027 Community Insights Page (`/insights`)
- Displays:
  - Headline counter with a celebratory stickman doodle (e.g., *"X people have mapped their 2027"*).
  - **Top 2027 Pillars:** Hand-drawn horizontal bar chart (ranking all categories with % of charts including each pillar + its stickman icon).
  - **Popular Habits by Pillar:** Click/expand any pillar bar to see the most-picked starter habits under that pillar.
  - **Favorite Visual Themes:** Small sketchy breakdown bar of which paper/chalkboard theme people prefer.
- **Early-launch / empty state:** When `total_charts < 5`, still shows real counts honestly (never fakes data) alongside a friendly stickman sketch inviting the visitor to build their chart and be among the first contributors.

---

## 6. Left to the Builder

The builder has full freedom on:
- Exact SVG paths and proportions for the 12+ stickman doodles (staying true to the **Style B + D mix**: thin, slightly wobbly notebook fine-liner strokes paired with expressive faces, comic motion lines, sweat drops, and humorous energy).
- Choice of client-side rendering strategy for PNG/PDF exports (e.g., programmatic SVG/Canvas renderer vs. `html-to-image` + `jsPDF` — programmatic Canvas/SVG rendering is encouraged if DOM-to-PNG shows Safari/iOS font quirks).
- Exact hand-drawn border implementation (`rough.js` vs. lightweight custom hand-drawn SVG borders) and font pairing (hand-lettered display font + clean legible humanist font for small 9×9 cells).
- Exact Tailwind / CSS token structure, component file layout, and Cloudflare Vite plugin setup (`@cloudflare/vite-plugin` vs. separate `vite build` + Worker assets config).
- Automated test suite setup (unit tests for grid syncing, catalog allowlist validation, Worker API endpoints with D1 local testing).
