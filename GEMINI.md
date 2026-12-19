# Project Rules — Portfolio (`@huytran2005`)

## Role & Architecture
- **Type**: Next.js App Router (`output: "export"`) + TypeScript + Tailwind CSS v4 static portfolio.
- **Build**: `npm run lint`, `npm run typecheck`, `npm run build` → exports static bundle into `out/`.
- **Data & Assets**:
  - Static project logs live in `data/projects.json` (read server-side at build time via `src/lib/projects.ts` and editable via `.pages.yml`).
  - Public assets live under `public/images/` and `public/files/`. Always resolve local asset URLs via `withBasePath()` (`src/lib/assets.ts`).
- **Remote**: `https://github.com/huytran2005/portfolio` → GitHub Pages: `https://huytran2005.github.io/portfolio/` (`basePath: /portfolio`).

## Design System Guardrails
Protect the **Retro Pixel Art + Nocturnal Engineering** visual system:
- **Color Tokens**:
  - `--bg-void`: `#090c14` (deep night canvas)
  - `--bg-panel`: `#0e1320` (panel surface)
  - `--bg-elevated`: `#141b2d` (interactive/elevated card surface)
  - `--text-primary`: `#e6edf7` / `--text-secondary`: `#9aa8c2` / `--text-muted`: `#7b89a6`
  - `--accent-cyan`: `#38bdf8` (primary active/focus HUD accent)
  - `--accent-amber`: `#fbbf24` (secondary builder/status accent)
  - `--border-pixel`: `#243049` (`1px`–`2px` crisp pixel borders)
- **Geometry & Art**: `0px` `border-radius` on `.pixel-box` containers; `image-rendering: pixelated` on pixel sprites/glyphs only (never human photography).
- **Motion & Accessibility**: Keep Canvas/animation strictly inside `'use client'` components; honor `prefers-reduced-motion: reduce` and the global `FX: ON/OFF` toggle; preserve semantic HTML landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), keyboard navigation, focus traps, and descriptive `alt` text.

## Security & Secret Hygiene
- **Prohibited in Git**: Never commit `.env`, `.env.*`, API keys, OAuth tokens, private keys (`*.pem`, `*.key`, `*.p12`), `credentials.json`, or machine-specific absolute paths.
- **Pre-Commit Gate**: Always inspect `git status -sb` and `git diff --cached` before committing or pushing.

## Definition of Done
Every UI or code change must pass:
1. `npm run lint`, `npm run typecheck`, and `npm run build` with zero errors.
2. Zero console errors and responsive layout verification at `375×844`, `768×1024`, and `1440×900`.
3. Secret-scan check on staged changes before `git commit`.
