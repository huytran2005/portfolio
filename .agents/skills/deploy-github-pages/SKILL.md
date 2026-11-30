---
name: deploy-github-pages
description: Release verification checklist before pushing main to GitHub Pages.
---

# Deploy to GitHub Pages

Use this skill before releasing updates to `https://huytran2005.github.io/portfolio/`.

## Pre-Push Checklist

1. **Clean Working Tree**:
   ```powershell
   git status -sb
   ```
   Ensure no unintended untracked files or dirty edits remain.
2. **Secret & Path Scan**:
   Run the `senior-git-workflow` secret audit on staged/recent commits.
3. **QA Pass**:
   Confirm `ui-qa-verification` passed with zero console errors and intact responsive layout.
4. **Push & Verify Live Site**:
   ```powershell
   git push origin main
   ```
   Wait 1–2 minutes for GitHub Pages to rebuild, then verify `https://huytran2005.github.io/portfolio/` loads cleanly with updated assets.
