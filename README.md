# Portfolio — Huy Tran

Personal portfolio website for **@huytran2005**, redesigned in a **Retro Pixel Art + Nocturnal Engineering** aesthetic using **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS v4**, statically exported to GitHub Pages.

Live: https://huytran2005.github.io/portfolio/

## Scripts

```bash
npm install
npm run dev        # Local dev server (http://localhost:3000)
npm run lint       # ESLint check
npm run typecheck  # TypeScript check
npm run build      # Static export to ./out (defaults to basePath /portfolio in prod)
```

To preview the exported `./out` bundle from root locally:

```bash
NEXT_PUBLIC_BASE_PATH="" npm run build
npx --yes serve out
```

## Structure

- `src/app/` — App Router layout, SEO/OpenGraph metadata, pixel icon, nocturnal CSS tokens, and home Server Component.
- `src/components/primitives/` — `PixelPanel`, `PixelBadge`, `PixelCanvasTransition` (Bayer 4×4 dither wipe), `SectionSpriteCue` (IntersectionObserver bot cues), `CopyEmailButton`.
- `src/components/sections/` — Hero, Metrics, `#projects` Lab Explorer & Drawer, Tech Stack Supply Crates, Certificates Accordion, Contact Mailto Composer.
- `data/projects.json` — Real project records and weekly logs (compatible with `.pages.yml`).
- `public/images/` & `public/files/` — Static portrait and real project deliverables.
