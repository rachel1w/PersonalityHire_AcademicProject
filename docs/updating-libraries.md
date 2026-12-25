# Updating a library

Two rules apply to every change (see [CLAUDE.md](../CLAUDE.md)):

- Use only versions that have been public for **at least 7 days**. If the newest version is younger, use the latest one that is not.
- When a library is added, updated or removed, **update the lock file in the same commit**.

## Updating a backend library

All commands run in `backend/`. On Mac, write `.venv/bin/python` instead of `.venv\Scripts\python`.

1. **Choose the version.** On the library's page at pypi.org, open "Release history" and pick the newest version released at least 7 days ago. Read its changelog for breaking changes.
2. **Change the version** in `constraints.txt`, and also in `requirements.txt` or `requirements-dev.txt` if the library is listed there.
3. **Install:**
   ```
   .venv\Scripts\python -m pip install -r requirements-dev.txt
   ```
   If pip reports a conflict, the new version needs a newer version of another library. Update that line in `constraints.txt` too, following the same 7-day rule, and install again.
4. **Check for broken requirements:**
   ```
   .venv\Scripts\python -m pip check
   ```
5. **Rewrite the lock file** from what is now installed. This keeps the comment lines at the top and adds any new indirect libraries.

   Windows (PowerShell):
   ```
   $header = Get-Content constraints.txt | Where-Object { $_.StartsWith('#') }
   $header + (.venv\Scripts\python -m pip freeze --all) | Out-File -Encoding ascii constraints.txt
   ```
   Mac (Terminal):
   ```
   { grep '^#' constraints.txt; .venv/bin/python -m pip freeze --all; } > constraints.new
   mv constraints.new constraints.txt
   ```
6. **Run all backend checks** (see "Checks before you commit" in [README.md](../README.md)).
7. **Commit** the requirements file and `constraints.txt` together.

**Adding a library:** add it with an exact version (`name==version`) to `requirements.txt`, or to `requirements-dev.txt` if only developers need it. Then follow steps 3–7. In the commit message, say why the library is needed.

**Removing a library:** remove its line from the requirements file. Then delete `.venv`, create it again, and install (see [README.md](../README.md)), because pip does not remove the libraries a removed library brought in. Then follow steps 4–7.

## Updating a frontend library

All commands run in `frontend/`.

1. **Choose the version.** Run `npm view <name> time` to see release dates, and pick the newest version released at least 7 days ago. Read its changelog for breaking changes.
2. **Install it with an exact version,** allowing only versions published at least 7 days ago. Use the date and time exactly 7 days before now:
   ```
   npm install <name>@<version> --save-exact --before=<YYYY-MM-DDTHH:MM:SSZ>
   ```
   This updates `package.json` and `package-lock.json` together.
3. **Run all frontend checks** (see "Checks before you commit" in [README.md](../README.md)).
4. **Commit** `package.json` and `package-lock.json` together.
