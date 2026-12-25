# Personality Hire

A hiring site. Candidates sign up, play short games and get a work-style profile. Employers post a job and see the people who applied, ranked by fit, with an explanation for each.

We are rebuilding from a prototype. The prototype was built for forming teams inside one company. Our product matches **outside candidates to a job**, so do not carry over its team-building ideas.

## Status of decisions

**Decided**
- Core of the product: fit between a candidate and a job. Fit with an existing team is not in version 1.
- An employer sees only candidates who applied to their job. There is no search of all candidates.
- Three games in version 1.
- The avatar stays.
- Frontend in TypeScript. Backend in Python with FastAPI, exposing a REST API.
- A new clean codebase. Code moves over from the prototype piece by piece.

**Working assumptions (confirm before building on them heavily)**
- The three games are Think Outside the Box, The Missing Piece and Better Together.
- The avatar is random at sign-up and editable in the profile. It never affects matching.
- Candidates also give skills, experience and interests, not only game results.
- React with Vite.

**Open: ask, do not decide alone**
- The matching algorithm (see "Matching")
- Database, sign-in method and hosting
- Before going live: hosting must provide HTTPS, and http:// must redirect to https://.
- Before going live, check that the lock covers libraries that only install on Linux.
- Which fields a job has, and which are hard requirements
- What exactly an employer sees about a candidate
- Whether the 8 perspectives stay or are replaced by another model
- Deadline, and who does what

## Version 1 scope

**Candidate:** sign up, profile, play games, see results, browse jobs, apply, track applications.

**Employer:** sign in, create a job with requirements, see ranked applicants, see why each one fits, invite or decline.

**Privacy:** candidates agree before an employer can see their results. An employer can reach only their own jobs and the applicants to them. Enforce this on the server.

**Later:** company-branded games, badges, fit with an existing team, richer notifications.

**Out:** building whole teams, team simulator, team insights and feedback, pair guides, "all people" screen, simulated replies, Demo buttons that insert fake scores.

## Folder structure

```
prototype/          original code, read-only reference
frontend/src/
  games/            one folder per game: screen and config
  candidate/        sign-up, profile, browse, apply, track
  employer/         jobs, applicants, fit explanation
  shared/           buttons, avatar, icons, base components
  api/              calls to the server, types generated from the API
backend/
  app/api/          REST endpoints, no calculations
  app/scoring/      game actions in, skill and perspective scores out
  app/matching/     fit calculation behind one function
  app/config/       perspectives, skill mapping, weights
  tests/
```

## Code rules

- One component per file. Split a file that starts doing more than one job.
- Clear names. No single-letter variables except in very short callbacks.
- Scoring and matching are pure Python functions in the backend, separate from the endpoints, and have tests.
- The browser sends what the player did, never a score. Only the server calculates scores, so scoring is written once.
- FastAPI describes the API. Generate the TypeScript types from that description instead of writing them by hand.
- Perspectives, skill mapping and weights live in config, not inside functions, so the model can be replaced.
- Save the config version with every score and match result.
- Demo data stays in its own folder and is never mixed with logic.
- Do not add a library without saying why it is needed.
- Install only library versions that have been public for at least 7 days, and pin exact versions. If the newest version is younger, use the latest one that is not.
- When a library is added, updated or removed, update the lock file in the same commit.

## How scoring works in the prototype

Game → skills (0-100) → 8 perspectives (0-100). See `prototype/src/model.js` (`PERSPECTIVES`, `SKILL_MAP`, `meProfile`) and the scoring code inside each file in `prototype/src/games/`.

| Key | Perspective | Meaning |
|---|---|---|
| `vis` | Visionary | Imagines new directions |
| `cha` | Challenger | Questions assumptions |
| `ana` | Analyst | Grounds ideas in evidence |
| `eva` | Risk spotter | Spots risks early |
| `org` | Organizer | Turns plans into structure |
| `bui` | Builder | Gets things moving |
| `con` | Connector | Keeps people heard |
| `sto` | Storyteller | Explains and aligns |

All weights were set by hand. Nothing shows yet that these scores measure what they claim, so do not describe them in the UI or docs as validated.

Known problems to fix when moving a game:
- **Missing Piece:** the valid link between generator and breaker counts as wrong. The key is written `fuel|breaker`, but lookups sort it to `breaker|fuel`.
- **Missing Piece:** the correct answer adds 20 points to Logical reasoning, while the intro says there are no right answers. Make the text and the scoring agree.
- **All three games:** doing nothing still gives a score (Think Outside the Box 34-40, Missing Piece and Better Together 36-46). Set a minimum number of actions per game; below it, return "not measured" instead of a score.

## Matching: open research question

The matching algorithm is **not chosen**. It is the subject of a literature review. Do not pick, implement or recommend a formula until the team records a decision here.

Until then, build only the boundary around it:
- `backend/app/matching/` exposes one function: candidate + job in, result out. The result has a score, reasons, and a list of what was not measured.
- Use a clearly named placeholder behind that function, never shown to users as a real match.
- Swapping the algorithm must not require changes in the screens or the API.

Limits that hold for any algorithm:
- It supports a person's decision and never hides or rejects a candidate automatically.
- "Not measured" is not zero.
- There is no hiring history yet, so a method that needs past matches cannot be the first version.

## What to take from the prototype

| Prototype file | What to do |
|---|---|
| `avatar.jsx`, `art.jsx`, `ui.jsx`, `shared.jsx` | Move with light changes. Skip art for removed games and badges |
| `games/ThinkBox`, `MissingPiece`, `Together` | Move the screen to `frontend`. Rewrite the scoring in Python and have the game record player actions |
| `emp.jsx`, `employee.jsx` | Split into one file per screen. Skip team screens and the old unused copies |
| `mgr.jsx`, `manager.jsx` | Rewrite for jobs and applicants. Reuse the visual design only |
| `store.jsx`, `hub.js` | Do not move. Use as a reference for actions and statuses |
| CSS files | Take colors, spacing and the components in use. Many classes are unused |
| `games/Cafe`, `Island`, `Connect` | Do not move |

## Build order

The next steps build only what does not depend on an open decision.

1. Skeleton: frontend with a dev server, a minimal FastAPI server with one health endpoint, the frontend calling it, tests on both sides, and one command that runs both. No database or sign-in yet. **Done.**
2. Design foundation: colors, fonts, spacing and the base components (buttons, cards, form fields, icons), moved from the prototype's CSS and `ui.jsx`.
3. App shell: layout, header, and navigation between a candidate area and an employer area, with empty pages.
4. Avatar (optional): the drawing component, moved from `avatar.jsx`.
5. Candidate views with clearly marked demo data: sign-up form, profile, job list, my applications. Fields that depend on open decisions are placeholders.

After the open decisions are made:
- Think Outside the Box from start to result: the frontend records actions, the backend scores them, tests cover the scoring. Then the other two games.
- Job creation and applicant list.
- Matching and explanations, only after the algorithm is chosen.

Choose the database and sign-in method before any screen uses real data. Work in small steps, and stop for review after each one.