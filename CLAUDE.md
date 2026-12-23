# Personality Hire

A hiring site. Candidates sign up, play short games and get a work-style profile. Employers post a job and see the people who applied, ranked by fit, with an explanation for each.

We are rebuilding from a prototype. The prototype was built for forming teams inside one company. Our product matches **outside candidates to a job**, so do not carry over its team-building ideas.

## Status of decisions

**Decided**
- Core of the product: fit between a candidate and a job. Fit with an existing team is not in version 1.
- An employer sees only candidates who applied to their job. There is no search of all candidates.
- Three games in version 1.
- The avatar stays.
- TypeScript, with a new clean codebase. Code moves over from the prototype piece by piece.

**Working assumptions (confirm before building on them heavily)**
- The three games are Think Outside the Box, The Missing Piece and Better Together.
- The avatar is random at sign-up and editable in the profile. It never affects matching.
- Candidates also give skills, experience and interests, not only game results.
- React with Vite.

**Open: ask, do not decide alone**
- Backend language, framework, database and hosting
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
prototype/        original code, read-only reference
src/
  games/          one folder per game: screen, scoring, config
  candidate/      sign-up, profile, browse, apply, track
  employer/       jobs, applicants, fit explanation
  matching/       fit calculation, no UI code
  shared/         buttons, avatar, icons, base components
  api/            calls to the server
```

## Code rules

- One component per file. Split a file that starts doing more than one job.
- Clear names. No single-letter variables except in very short callbacks.
- Scoring and matching are pure functions, separate from screens, and have tests.
- Final scores are calculated on the server from the recorded game actions. Never trust a score sent by the browser.
- Perspectives, skill mapping and weights live in config, not inside functions, so the model can be replaced.
- Save the config version with every score and match result.
- Demo data stays in its own folder and is never mixed with logic.
- Do not add a library without saying why it is needed.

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
- **Think Outside the Box:** doing nothing still scores about 34-40.

## Matching: proposed starting point

Not final. A literature review on matching methods is in progress.

1. Filter by hard requirements.
2. For each remaining requirement: importance × how well the candidate meets it. Falling short costs more than exceeding.
3. Keep separate sub-scores: skills and experience, interests, game profile.
4. Return the reasons along with the score.
5. Log employer choices and hiring outcomes from day one, so weights can be tuned later.

Do not use machine learning in version 1. There is no hiring history to learn from. The score supports a person's decision and never rejects anyone automatically. Handle missing data openly: "not measured" is not zero.

## What to take from the prototype

| Prototype file | What to do |
|---|---|
| `avatar.jsx`, `art.jsx`, `ui.jsx`, `shared.jsx` | Move with light changes. Skip art for removed games and badges |
| `games/ThinkBox`, `MissingPiece`, `Together` | Move, and separate scoring from the screen |
| `emp.jsx`, `employee.jsx` | Split into one file per screen. Skip team screens and the old unused copies |
| `mgr.jsx`, `manager.jsx` | Rewrite for jobs and applicants. Reuse the visual design only |
| `store.jsx`, `hub.js` | Do not move. Use as a reference for actions and statuses |
| CSS files | Take colors, spacing and the components in use. Many classes are unused |
| `games/Cafe`, `Island`, `Connect` | Do not move |

## Build order

1. Project skeleton with TypeScript, a dev server and tests.
2. Think Outside the Box working from start to result, with scoring separate and tested.
3. The other two games.
4. Candidate screens.
5. Job creation and applicant list.
6. Matching and explanations.

Agree on the backend before step 4. Work in small steps, and stop for review after each one.
