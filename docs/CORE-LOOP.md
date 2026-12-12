# MOKSHA — Core loop (frozen)

**Version:** `CORE_LOOP_VERSION` in `www/engine/life-cycle.js` (currently `1.0.0`)

This document defines the **one life** players must be able to complete before we add foundation/era packs or deepen NPCs. Future work should extend **content** and **UI**, not replace this loop without a deliberate version bump.

## Player journey (one loop)

1. **Setup** — `ui/setup.js` → `startNewCustomLife()` → `beginNewLifeSession()`
2. **Play** — map, locations, school/work, relationships, hospital, butterfly events
3. **Advance time** — `primaryAdvanceAction()` (semester) or `ageUpFullYear()` (full year)
4. **End** — `triggerDeath()` writes a short cemetery archive, removes the playable file, then shows the death modal
5. **Saves** — creating a character writes a full living file (`life-library.js`). Age-up and **Save Life** update it. **Switch Life** reopens one. A cemetery entry is a glimpse, not a save you can play

## Core engine (do not fork alternate tick paths)

| File | Role |
|------|------|
| `engine/life-cycle.js` | **Single orchestrator:** session init, post-year tick, death rites |
| `engine/time-loop.js` | Year/semester advance, mortality, housing, school triggers |
| `engine/state.js` | Save shape, `DEFAULT_STATE`, reset |
| `engine/stats-buckets.js` | Stat/GPA/relationship caps |
| `engine/life-meta.js` | Life stage + era resolution |
| `engine/butterfly.js` | Story/habits/NPC registry (simulation rules) |

UI files may **add menus** (hospital submenus, class rosters) but must **not** wrap `ageUpFullYear` again.

## Extension points (safe for later packs)

- `content/events.json`, `content/careers.json`, `data/*.js`
- `ui/locations.js` — new `getActionsForLocation` entries via data later
- `ui/hooks.js` — extra action menus only
- `ui/hospital.js` — hospital UI only
- `ui/butterfly-ui.js` — butterfly modal + habit tagging on actions

## Not in core v1 (piece-by-piece after loop is stable)

- Era foundation / latent base factors
- Unified relationship graph (rival as bond mode)
- Content pack manifests
- Save migration between app versions

## Changing the core

1. Bump `CORE_LOOP_VERSION` in `life-cycle.js`
2. Document the change in this file
3. Run one full life: birth → school → job → 65+ → death → new life