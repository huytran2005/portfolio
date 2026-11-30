---
name: add-portfolio-project
description: Runbook to add a new .hanger-card and verify carousel/progress math + responsive breakpoints.
---

# Add Portfolio Project

Use this skill when adding or updating a project in the **Featured Projects** Hanging Card Carousel.

## Steps

1. **Add card markup** inside `#hanger-track` in `index.html`:
   - Copy an existing `<article class="hanger-card" data-index="N">` block.
   - Increment `data-index` sequentially (`0`, `1`, `2`, `3`, ...).
   - Update `.hanger-num` (`05`, ...), `.hanger-badge`, `<h3>`, `<p>`, `.hanger-tags`, and `.hanger-link`.
2. **Check grid columns** in `styles.css`:
   - Desktop `.hanger-track` defaults to `repeat(4, 1fr)`. Adjust column count or overflow behavior if adding a 5th+ card.
   - Verify `1024px` (2-column) and `800px` (1-column) breakpoints still align cleanly.
3. **Verify carousel & progress bar math** in `script.js`:
   - `hangerCards` dynamically queries `.hanger-card`.
   - Confirm `#carousel-counter` formats `01/0N` (or `String(i + 1).padStart(2, "0")` if `N >= 10`) and `#hanger-progress-bar` width calculates `((activeProject + 1) / hangerCards.length) * 100%`.
4. **Test in browser**: Click `←` / `→` arrows and direct cards to confirm `.is-active` (`#e0f94c` fill, upright transform) switches accurately.
