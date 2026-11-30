---
name: senior-git-workflow
description: Pre-commit secret audit, atomic commits, branch hygiene, safe push verification.
---

# Senior Git Workflow

Use this skill before staging, committing, or pushing any changes to GitHub.

## Steps

1. **Check working tree**:
   ```powershell
   git status -sb
   ```
   Confirm no `.env*`, key files, or unintended directories are staged.
2. **Stage intentionally** (avoid blind `git add -A` when untracked local folders exist):
   ```powershell
   git add <specific-files>
   ```
3. **Run pre-commit secret audit** on staged diff:
   ```powershell
   git diff --cached | Select-String -Pattern "ghp_|sk-|AIza|AKIA|BEGIN PRIVATE KEY"
   ```
   Verify zero matches. Also check for absolute local machine paths.
4. **Create an atomic commit** with a concise, imperative message:
   ```powershell
   git commit -m "<concise summary>"
   ```
5. **Verify and push** to `origin/main` (or feature branch):
   ```powershell
   git log -1 --oneline
   git push -u origin main
   ```
