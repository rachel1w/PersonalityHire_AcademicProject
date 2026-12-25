# Project overview

This file explains what we are building, how we are getting there, and what has been decided so far. To get the project running, see [README.md](../README.md). The binding rules and the list of open questions are in [CLAUDE.md](../CLAUDE.md).

*Status: build step 1 is complete. Updated on 2026-12-25.*

## What we are building

A hiring website. **Candidates** sign up, play three short games and get a work-style profile. **Employers** post a job and see the people who applied, ranked by how well they fit, with an explanation for each one.

The score supports the employer's decision. It never rejects anyone automatically.

## The big move: from prototype to a real app

We started from a **prototype**: a working demo built for a different purpose, forming teams *inside one company*. Our product matches *outside candidates to a job*, so a lot of it has to change.

Instead of editing the prototype, we:

1. **keep the prototype** in `prototype/`, untouched, as a reference
2. **build a new, clean app** next to it, in `frontend/` and `backend/`
3. **move pieces over one at a time**, changing them on the way

The prototype ran entirely in the browser and kept its data there. The new app has a real server, because scores and privacy must be handled on the server, where a user cannot change them.

### What happens to each part of the prototype

| Prototype | Where it goes | What changes |
|---|---|---|
| Avatar, art, basic UI components | `frontend/src/shared/` | Light changes. Art for removed games and badges is dropped. |
| Games: Think Outside the Box, The Missing Piece, Better Together | Screens in `frontend/src/games/`, scoring in `backend/app/scoring/` | Scoring is rewritten in Python on the server. The browser sends only what the player did, never a score. Known scoring bugs are fixed on the way. |
| Employee screens (`emp.jsx`, `employee.jsx`) | `frontend/src/candidate/` | Split into one file per screen. Team screens are dropped. |
| Manager screens (`mgr.jsx`, `manager.jsx`) | `frontend/src/employer/` | Rewritten for jobs and applicants. Only the visual design is reused. |
| State and simulated "AI" (`store.jsx`, `hub.js`) | Not moved | Used only as a reference for actions and statuses. |
| Other games (Cafe, Island, Connect) | Not moved | Out of scope. |
| CSS | Frontend styles | Only the colors, spacing and components we actually use. |

## Build order: where we are

The next steps build only what does not depend on an open decision.

| Step | What | Status |
|---|---|---|
| 1 | Skeleton: website, server, connected and tested | **Done** |
| **2** | **Design foundation:** colors, fonts, spacing and base components, from the prototype | **Next** |
| 3 | App shell: layout, header, navigation between a candidate area and an employer area | |
| 4 | Avatar, from the prototype | Optional |
| 5 | Candidate views with clearly marked demo data | Fields that depend on open decisions are placeholders |

**After the open decisions are made together:** the three games with their scoring, job creation and the applicant list, and matching and explanations. The matching method is not chosen yet; a literature review is in progress.

Step 1 built no features. It gives the next steps a tested base: the website runs, the server runs, they talk to each other (the page shows "Server: OK"), one command starts both, and the checks pass on both sides.

## Decisions so far, and why

**Product**
- **Fit between a candidate and a job** is the core. Fit with an existing team is not in version 1.
- **An employer sees only people who applied to their job.** There is no search of all candidates.
- **Scores are calculated only on the server**, from what the player did. A score sent by the browser could be faked.

**Technology**
- **Frontend: TypeScript, React, Vite.** **Backend: Python with FastAPI.** React with Vite is still a working assumption, not final.
- **Strict TypeScript**, so type mistakes stop the build instead of showing up later.
- **Clean start:** we removed Vite's demo page, and we create folders only when they have real content.
- **One command starts everything** (`npm run dev`), using a small script of our own instead of a library, so there are no extra libraries to keep checked.

**Security and safety**
- **Every library version is pinned exactly and locked**, including the libraries our libraries bring in. Everyone installs the same thing, and nothing changes by surprise.
- **Only library versions at least 7 days old.** When a library's account is hijacked and a harmful version is published, it is usually caught and removed within days. Waiting avoids most of these cases.
- **Python 3.14.11 or newer, with pip 26.2.2 or newer.** Older Python versions ship an older pip: pip-audit found 6 known flaws in the pip that came with Python 3.13.0. We require 26.2.2 following the official advisory for CVE-2026-133949, in which pip shipped security certificates from a compromised certificate authority.
- **Vulnerability checks on both sides** (`npm audit` and `pip-audit`) are part of every check run. Our Vite version was also checked against CVE-2026-140097: it is not affected.
- **Dev servers are reachable only from your own computer** (`127.0.0.1`). A dev server is not built to face other people: CVE-2026-140097 let anyone on the same network run code on a developer's computer through an exposed Vite dev server.
- **Before going live, the site must use HTTPS.**

Open questions (database, hosting, job fields, what employers see, the matching method) are listed in [CLAUDE.md](../CLAUDE.md). We decide them together.

## The tools and what they are for

Exact versions are in `frontend/package.json`, `backend/requirements.txt`, `backend/requirements-dev.txt` and the two lock files. They are not repeated here, because they change with every update.

**Frontend**

| Tool | What it is and what it does | Notes |
|---|---|---|
| Node.js | A **JavaScript runtime**: runs JavaScript outside the browser. Vite and npm run on it. | |
| npm | A **package manager** for JavaScript: installs the libraries listed in `package.json`, and runs the project's commands (`dev`, `build`, `lint`, `test`). | Comes with Node.js. |
| React | A **UI library**: builds the website's screens from small reusable pieces called components. | Still a working assumption. The prototype uses it, so its screens can move over. |
| TypeScript | A **programming language**: JavaScript with types. Its checker reads the code and finds many mistakes before it runs. | Strict mode is on. |
| Vite | A **build tool and development server**. While you work, it serves the website on your computer and reloads it on every save. For release, it packs the code into a few files a browser can load. | |
| @vitejs/plugin-react | A **plugin** (add-on) for Vite that lets it handle React files. | |
| oxlint | A **linter**: reads the code and points out likely mistakes without running it (`npm run lint`). | Came with the Vite starter, in place of the more common ESLint. |
| Vitest | A **testing framework** for the frontend, the frontend's pytest: finds the `*.test.ts` files, runs them, and reports which passed or failed (`npm test`). | Built to work with Vite, so it reuses the same setup. |

**Backend**

| Tool | What it is and what it does | Notes |
|---|---|---|
| pip, venv | pip is Python's **package manager**, like npm. venv creates a **virtual environment**: a private Python folder for this project. | Both come with Python. pip must be 26.2.2 or newer. |
| FastAPI | A **web framework** for Python: you write normal functions, and it makes each one reachable at a web address (an API endpoint). It also generates the documentation page at `/docs`. | Its API description will later generate the frontend's TypeScript types. |
| Pydantic | A **data validation library**: describes the shape of data (fields and types) and checks it. FastAPI uses it for every request and response. | Comes with FastAPI. |
| Uvicorn | A **web server**: the program that listens for requests from the browser and passes them to the FastAPI app. | |
| pytest | A **testing framework**: finds the test functions in `tests/`, runs them, and reports which passed or failed. | |
| httpx2 | An **HTTP client library**: sends web requests from Python code. FastAPI's test tool uses it to call the app inside tests, without starting a server. | Replaced httpx, which the test tool now marks as deprecated. |
| Ruff | A **linter** for Python, like oxlint for the frontend. | |
| pip-audit | A **security scanner**: compares the installed libraries with a public database of known vulnerabilities. | It caught the unsafe pip that came with Python 3.13, which is why we moved to 3.14.11. |

### Words you will see

- **API / endpoint:** a web address the website calls to get or send data, such as `/api/health`.
- **Virtual environment (`.venv`):** a private folder of Python libraries just for this project.
- **Lock file:** a list of the exact version of every library, including indirect ones. Ours are `frontend/package-lock.json` and `backend/constraints.txt`.
- **Indirect library:** a library that one of our libraries needs, installed automatically.
- **Linter:** a tool that reads the code and points out likely mistakes without running it.

## Folder structure, as of step 1

```
Personality_hire/
├── CLAUDE.md               project rules, decisions and open questions
├── README.md               how to install and run
├── package.json            only the "npm run dev" command, no libraries
├── scripts/dev.mjs         starts backend and frontend together
├── docs/                   explanations like this one
├── prototype/              the original prototype: read-only reference
├── frontend/               the website
│   ├── src/
│   │   ├── main.tsx        starts React and puts the app on the page
│   │   ├── App.tsx         the only screen so far
│   │   ├── ServerStatus.tsx  shows "Server: OK" or "Server: not reachable"
│   │   └── api/
│   │       ├── health.ts       asks the backend whether it is running
│   │       └── health.test.ts  tests for health.ts
│   ├── index.html          the page the browser opens first
│   ├── vite.config.ts      Vite settings: the /api proxy, local-only address
│   ├── package.json        frontend libraries and commands
│   └── package-lock.json   lock file
└── backend/                the server
    ├── app/
    │   ├── main.py         creates the FastAPI app
    │   └── api/health.py   the /api/health endpoint
    ├── tests/test_health.py
    ├── requirements.txt      libraries the server needs
    ├── requirements-dev.txt  the above, plus developer tools
    └── constraints.txt       lock file
```

This is a snapshot. The planned folders, such as `games/`, `candidate/`, `scoring/` and `matching/`, are described in [CLAUDE.md](../CLAUDE.md), and appear when they get real content.
