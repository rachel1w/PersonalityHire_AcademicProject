# Personality Hire

A hiring website: candidates sign up, play short games and get a work-style profile. Employers post a job and see the people who applied, ranked by fit, with an explanation for each one.

**New here?** Start with [docs/project-overview.md](docs/project-overview.md): what we are building, what was decided and why. Project rules are in [CLAUDE.md](CLAUDE.md).

## Requirements

- **Python 3.14.11 or newer.** Older versions come with an older pip (Python's library installer) that has known security flaws.
- **Node.js 24**, which includes npm.
- **Git**

On Windows, keep "Add python.exe to PATH" ticked in the Python installer.

## Setup

Commands are for Windows PowerShell. **On Mac,** write `python3.14` instead of `py -3.14`, and `.venv/bin/python` instead of `.venv\Scripts\python`.

```
git clone <link to our repository>
cd Personality_hire
```

**Backend** (the server, in Python):

```
cd backend
py -3.14 -m venv .venv
.venv\Scripts\python -m pip --version
.venv\Scripts\python -m pip install -r requirements-dev.txt
cd ..
```

The pip version must be **26.2.2 or newer**. If it is older, install a newer Python, delete `backend/.venv`, and start again. The install uses the lock file `constraints.txt` by itself, so everyone gets the same versions.

**Frontend** (the website, in TypeScript):

```
cd frontend
npm ci
cd ..
```

## Run

In the project root:

```
npm run dev
```

This starts the backend and the frontend together, and labels each output line `[backend]` or `[frontend]`. `Ctrl+C` stops both. Both servers are reachable only from your own computer.

| Open in your browser | You should see |
|---|---|
| http://127.0.0.1:5173 | "Personality Hire", "The frontend is running." and **"Server: OK"** |
| http://127.0.0.1:8000/api/health | `{"status":"ok"}`: the server is running |
| http://127.0.0.1:8000/docs | the API documentation page, made by FastAPI |

To run them separately instead, use two terminals: `.venv\Scripts\python -m uvicorn app.main:app --host 127.0.0.1 --port 8000` in `backend/`, and `npm run dev` in `frontend/`.

## Checks before you commit

In `backend/`:

```
.venv\Scripts\python -m pytest
.venv\Scripts\python -m ruff check .
.venv\Scripts\python -m pip_audit
```

In `frontend/`:

```
npm test
npm audit
npm run lint
npm run build
```

All seven should finish without errors.

## Common problems

**PowerShell says "running scripts is disabled on this system" when you type `npm`.**
Type `npm.cmd` instead of `npm`, or allow scripts for your user once: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

**`pip --version` shows a version older than 26.2.2.**
Your Python is too old. Install Python 3.14.11 or newer, delete `backend/.venv`, and do the backend setup again.

**`npm run dev` says "Port … is already in use".**
Another dev server is still running. Stop it with `Ctrl+C` in its terminal, or close that terminal, and try again.

**Git shows "warning: LF will be replaced by CRLF".**
Harmless. Windows and Mac end lines differently, and Git converts them for you.

## Updating or adding a library

See [docs/updating-libraries.md](docs/updating-libraries.md). In short: only versions at least 7 days old, and the lock file changes in the same commit.
