# Project Rules — Portfolio (`@huytran2005`)

## Role & Architecture
- **Type**: Zero-dependency static personal portfolio (`HTML5` + `CSS3` + `Vanilla JS`).
- **Build**: No bundler, transpiler, or package manager required. All assets load directly from the repository root (`index.html`, `styles.css`, `script.js`).
- **Remote**: `https://github.com/huytran2005/portfolio` → GitHub Pages: `https://huytran2005.github.io/portfolio/`.

## Design System Guardrails
Protect the Swiss-grid / JVDS neo-brutalist visual system:
- **Color Tokens**:
  - `--paper`: `#f3f1eb` (page & header canvas)
  - `--ink`: `#282821` (primary text)
  - `--muted`: `#6e6e65` (secondary text)
  - `--line`: `#d9d7cf` (`1px solid` hairline borders)
  - `--lime`: `#e0f94c` (active states, hover fills, heading glow)
  - `--black`: `#000000` (buttons, corner nodes, footer)
- **Geometry**: `0px` `border-radius` on `.frame-box` containers; `1px solid var(--line)` borders; `3px × 3px` `.corner-node` square accents at intersections.
- **Accessibility**: Preserve semantic HTML landmarks (`<header>`, `<main>`, `<nav>`, `<footer>`), keyboard navigation, and descriptive `alt` text.

## Security & Secret Hygiene
- **Prohibited in Git**: Never commit `.env`, `.env.*`, API keys, OAuth tokens, private keys (`*.pem`, `*.key`, `*.p12`), `credentials.json`, or machine-specific absolute paths.
- **Pre-Commit Gate**: Always inspect `git status -sb` and `git diff --cached` before committing or pushing.

## Definition of Done
Every UI or JavaScript change must pass:
1. Zero console errors on page load and interaction.
2. Responsive layout verification at desktop (`1440×900`) and mobile (`390×844`).
3. Secret-scan check on staged changes before `git commit`.
