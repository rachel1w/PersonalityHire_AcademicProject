# Personality Hire — Team Building Platform

Interactive prototype: employee app (mobile) + manager dashboard (desktop), sharing one state.
React 18, bundled with esbuild into a single self-contained `dist/index.html`.

## Build
```
npm install
npx esbuild src/main.jsx --bundle --minify --format=iife --loader:.js=jsx --outdir=dist --define:process.env.NODE_ENV='"production"'
python3 build.py        # inlines CSS + JS into dist/index.html
```
Open `dist/index.html` in a browser.

## Structure
- `src/main.jsx` — routing, phone frame, landing page
- `src/store.jsx` — shared state (localStorage), actions that sync both sides
- `src/hub.js` — projects, challenges, AI analysis & team engine (simulated)
- `src/model.js` — perspectives, thinking styles, sample people
- `src/emp.jsx`, `src/employee.jsx` — employee screens (onboarding, games, explore, applications, teams)
- `src/mgr.jsx`, `src/manager.jsx` — manager screens (dashboard, projects, team builder, challenges)
- `src/games/` — the six games
- `src/avatar.jsx`, `src/art.jsx` — characters and illustrations
- `*.css` — styles

All people, projects and AI outputs are fictional demo data.
