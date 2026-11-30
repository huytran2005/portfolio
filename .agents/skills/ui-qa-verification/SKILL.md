---
name: ui-qa-verification
description: Structured QA pass — desktop/mobile viewports, zero console errors, keyboard nav, alt/fallback checks.
---

# UI QA Verification

Use this skill after any HTML, CSS, or JavaScript edit before committing.

## QA Matrix

1. **Console & Network**:
   - Serve locally and open `index.html` in a browser.
   - Confirm HTTP `200` for `index.html`, `styles.css`, `script.js`, and zero console errors.
2. **Viewport Checks**:
   - **Desktop (`1440×900`)**: Verify header alignment, Hero 2-column split + photo frame, 4-column Capabilities/Metrics/Tech Stack grids, Hanging Carousel, FAQ row expansion, CTA gradient, and black footer.
   - **Mobile (`390×844`)**: Verify single-column stacking, no horizontal overflow (`scrollWidth <= innerWidth`), and readable typography.
3. **Keyboard Accessibility**:
   - Press `Tab` through nav links, `Copy Email`, carousel controls, and `.faq-card` items.
   - Press `Enter` or `Space` on `.faq-card` to confirm horizontal expansion and `+` ↔ `×` toggle.
4. **Images & Fallbacks**:
   - Confirm every `<img>` has a descriptive `alt` attribute.
   - Verify `.banner-photo-frame` displays `.photo-placeholder` cleanly when `images/profile.jpg` is absent, and fills cleanly with `object-fit: cover` when present.
