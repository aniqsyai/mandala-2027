# 2027 Mandala Chart

A public-facing, zero-login **2027 New Year's Resolution** web app built around the Japanese **9×9 Mandala Chart** (Matsumura / Harada *Open Window 64* method popularized by Shohei Ohtani). Turn `2027` into **8 life pillars** and **64 actionable habits**, export a crisp PNG / phone lock-screen wallpaper / printable A4 PDF, and browse aggregate **2027 Community Insights**.

## Highlights

- **9×9 Mandala Chart Builder (`/`):**
  - Type into any of the 8 inner pillar slots around `2027` and watch it sync live into the center of its outer 3×3 block (and vice versa).
  - **Responsive editing:** Full 9×9 interactive overview on desktop (`>= 1024px`) with 1-click block zoom; thumb-friendly focused 3×3 block editor + 3×3 mini-map navigator on mobile.
  - **Progressive "Block Wake-Up" UX:** Empty habit cells begin as soft dashed pencil boxes and wake up into solid ink with low-saturation highlighter tints as you fill them. Hitting `8/8` unlocks a celebrating stickman banner and a vermilion checkmark seal in the center `2027` block.
- **Hand-Drawn Stickman Aesthetic (Style B + D Hybrid):**
  - Thin, slightly wobbly notebook fine-liner SVGs paired with expressive comic faces, motion lines, and sweat drops across 12 pillar categories + special states.
  - **4 switchable paper themes:** *Notebook Cream — Sunrise* (default Japanese New Year warm paper `#FAF7F0`, charcoal ink `#1F2421`, vermilion `#E05A36`, gold `#E9B44C`, pine sage `#2A7B6F`), *Graph Paper*, *Chalkboard*, and print-friendly *Newspaper Zine*.
- **100% Client-Side Exports:**
  - **Square PNG (`2160×2160`)** for desktop, Instagram, or TikTok carousels.
  - **Phone Wallpaper PNG (`1080×1920`)** with top headroom for the lock-screen clock.
  - **Printable A4 PDF** (with optional *Newspaper Zine* ink-saver toggle).
- **2027 Community Insights (`/insights`):**
  - Public hand-drawn bar charts showing top 2027 pillars, expandable starter habits per pillar, and favorite visual themes.

## Privacy Model (Strict Opt-In, Tag-Only)

- **Zero accounts, zero PII, zero tracking cookies.**
- Your chart auto-saves locally in your browser (`localStorage` key `mandala2027:v1`).
- **Custom text never leaves your device.** Editing a starter habit immediately detaches its `presetId`.
- Contributing to **2027 Community Insights** is **strictly opt-in** (unchecked by default in the Export modal, plus an explicit standalone button). Only allowlisted category IDs, untouched starter preset IDs, and the active theme ID are ever sent—and a local receipt prevents double-counting when exporting multiple formats.

## Tech Stack & Free-Tier Architecture

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), HTML5 Canvas 2D + `jspdf`
- **Backend & Hosting (\$0/month):** Cloudflare Workers Static Assets (`run_worker_first: ["/api/*"]`, so static pages bypass Worker invocations with unlimited free bandwidth) + Cloudflare D1 (`insight_snapshot` 1-row JSON counter = 1 row write per contribution, 60s in-isolate cache on reads)
- **Testing:** Vitest + React Testing Library + jsdom

## Local Development

> **Windows PowerShell note:** Use `npm.cmd` and `npx.cmd` if PowerShell blocks `.ps1` shims. On macOS/Linux, use `npm` and `npx`.

```powershell
# 1. Install dependencies
npm.cmd install

# 2. Apply the local D1 schema migration
npx.cmd wrangler d1 migrations apply DB --local

# 3. Start the local dev server (Vite + Cloudflare Worker + local D1)
npm.cmd run dev
```

Useful verification commands:

```powershell
# Run the full test suite
npm.cmd run test

# Typecheck both app and Worker configs
npm.cmd run typecheck

# Regenerate Worker binding types after editing wrangler.jsonc
npx.cmd wrangler types

# Build client assets and Worker bundle
npm.cmd run build
```

## Free \$0/Month Deployment (Cloudflare Workers + D1)

No credit card is required to launch on Cloudflare's free `*.workers.dev` subdomain.

1. **Log in to Cloudflare:**
   ```powershell
   npx.cmd wrangler login
   ```
2. **Create your D1 database:**
   ```powershell
   npx.cmd wrangler d1 create mandala-2027-db
   ```
   Copy the `database_id` printed by Wrangler and paste it into `wrangler.jsonc` under `d1_databases[0].database_id`.
3. **Run the remote D1 migration:**
   ```powershell
   npx.cmd wrangler d1 migrations apply DB --remote
   ```
4. **Build and deploy:**
   ```powershell
   npm.cmd run deploy
   ```
   Your app is now live on `https://mandala-2027.<your-subdomain>.workers.dev`!

### Optional: Custom Student Domain (GitHub Student Developer Pack)

If you have the [GitHub Student Developer Pack](https://education.github.com/pack), you can claim a free 1-year `.me` domain (via Namecheap) and attach it to your Cloudflare Worker under **Workers & Pages → mandala-2027 → Settings → Domains & Routes**. Because `GET /api/insights` already returns `Cache-Control: public, max-age=60`, attaching a custom domain on Cloudflare DNS automatically enables Cloudflare edge caching with zero code changes.

## License

MIT
