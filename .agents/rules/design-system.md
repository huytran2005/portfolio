# Design System Rules (Swiss-Grid / JVDS)

Enforce these constraints on all UI and CSS updates:

1. **Sharp Framing**: `.frame-box` elements must keep `border-radius: 0` and `border: 1px solid var(--line)`.
2. **Corner Nodes**: Use `.corner-node` (`tl`, `tr`, `bl`, `br`) `3px × 3px` `#000000` squares at grid intersections.
3. **Color Discipline**: Use defined CSS variables (`--paper`, `--ink`, `--muted`, `--line`, `--lime`, `--black`) instead of arbitrary hex values.
4. **Semantic Landmarks**: Maintain `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, and `<footer>` hierarchy.
5. **Motion & Keyboard Accessibility**:
   - Respect `@media (prefers-reduced-motion: reduce)` for animations and transitions.
   - Interactive controls (carousel cards, FAQ accordions, buttons) must remain reachable via `Tab` and operable via `Enter` / `Space`.
