# MOKSHA — Core loop (frozen)

**Version:** `1.2.0` (`CORE_LOOP_VERSION` in `www/engine/life-cycle.js`)

The KPI rewrite opened this loop. Savvy, Happy, Looks, and Health are derived. The birthday refills Energy toward an age cap. Illness writes the disease list; Health is recalculated. School terms still do not run the full year. After the playthrough for this version, freeze again.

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

- `content/events.json`, `content/careers.json`, `content/economics.json`, `data/*.js`
- Each adult year pays salary, then tax, then living costs, then rent × 12 if renting, then the yearly bill on anything owned. Tax is marginal bands for the country, plus that state, plus that city, from `content/economics.json`. Monthly rent is the country base × state × city × lifestyle (0.75 / 0.90 / 1.00 / 1.15 / 1.25). Living each month is 0.40 of that rent, then × 12. Asset prices and their yearly bills live in `content/assets.json`. Savvy, Happy, Looks, and Health are re-derived from the character sheet in [CHARACTER.md](CHARACTER.md) when the screen refreshes. Energy refills toward the age cap on the birthday. A school term does not refill Energy. The quiet-year fade is still off. Love is dating, sneaking, and a mistress, outside this clock: the birthday does not open a love card. A divorce is a one-time ruling from `content/law.json`, paid when the court card is accepted, not by the year. Engagement, the wedding, kids, and pregnancy are the family pack and are not on this clock.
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

The freeze is on. Leave it. If the user asks to unfreeze:

1. Bump `CORE_LOOP_VERSION` in `life-cycle.js`
2. Document the change in this file
3. Run one full life: birth → school → job → 65+ → death → new life