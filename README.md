# MOKSHA - v1.01

Playable life simulation (BitLife-style), retrofitted from Neon Life Simulator v6.6.1 into this folder layout. Multi-era progression, relationships and loans, hospital systems, and the Butterfly Effect story engine.

## Project Structure
- `www/index.html` — Lean HTML shell & ordered script imports
- `www/css/styles.css` — Custom animations, terrain grid, scrollbars, and slider styles
- `www/content/` — External JSON content packs (`events.json`, `careers.json`)
- `www/data/` — Static catalogs, countries, grading hooks, appearance rules, and offline content fallbacks
- `www/engine/` — Core simulation engine (state, period-aware activity caps, relationships, school/career, health/economy, time loop, butterfly engine)
- `www/ui/` — DOM renderers, SVG avatar builder, map controls, setup wizard, and modals
- `www/manifest.json` — PWA manifest
- `capacitor.config.json` — Capacitor build config (`webDir: "www"`)

## Core loop (frozen)

One life: **setup → play → age/semesters → death → new life**. Orchestration lives in `www/engine/life-cycle.js` (`CORE_LOOP_VERSION`). Read [docs/RULEBOOK.md](docs/RULEBOOK.md) first. The loop contract is [docs/CORE-LOOP.md](docs/CORE-LOOP.md).

This folder is a git repo. The first commit on `main` is the rollback point from before life files. Living saves and the cemetery stay in the browser (`localStorage`), not in git.

## Run Locally
Serve `www/` over HTTP (recommended) or open `www/index.html` directly:
```bash
cd www
python3 -m http.server 8000
```
Then open `http://localhost:8000`.
