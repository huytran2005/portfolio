# Security & Secret Hygiene Rules

Mandatory pre-commit checklist for every change in this repository:

1. **Never stage secret files**: `.env`, `.env.*` (except `.env.example`), `*.pem`, `*.key`, `*.p12`, `secrets.*`, and `credentials.json` must remain untracked and ignored.
2. **Scan staged diffs** before committing:
   ```powershell
   git diff --cached | Select-String -Pattern "ghp_|sk-|AIza|AKIA|BEGIN PRIVATE KEY"
   ```
   Also watch for high-entropy strings or hardcoded credentials.
3. **No machine-specific paths**: Never commit absolute local filesystem paths or personal user directories.
4. **Verify repository state** before pushing:
   ```powershell
   git status -sb
   git diff --cached --stat
   ```
