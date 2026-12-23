# MOKSHA — Core loop (frozen)

**Version:** `1.4.0` (`CORE_LOOP_VERSION` in `www/engine/life-cycle.js`)

The KPI rewrite opened this loop. The birthday settles Stress, streaks, Fame, and Crime. The HUD bars are Savvy, Happy, Looks, Health, and Stress. Money stays on `1.3.0` rules. Inflation stays off. After the playthrough for this version, freeze again.

## Player journey (one loop)

1. **Setup** — `ui/setup.js` → `startNewCustomLife()` → `beginNewLifeSession()`
2. **Play** — map, locations, school/work, relationships, hospital, butterfly events, phone apps
3. **Advance time** — `primaryAdvanceAction()` (semester) or `ageUpFullYear()` (full year)
4. **End** — `triggerDeath()` writes a short cemetery archive, removes the playable file, then shows the death modal
5. **Saves** — creating a character writes a full living file (`life-library.js`). Age-up and **Save Life** update it. **Switch Life** reopens one. A cemetery entry is a glimpse, not a save you can play

## Core engine (do not fork alternate tick paths)

| File | Role |
|------|------|
| `engine/life-cycle.js` | **Single orchestrator:** session init, post-year tick, death rites |
| `engine/time-loop.js` | Year/semester advance, mortality, school triggers |
| `engine/money.js` | Wallet, Bank, Invest, Homes, yearly money |
| `engine/state.js` | Save shape, `DEFAULT_STATE`, reset |
| `engine/stats-buckets.js` | Stat/GPA/relationship caps |
| `engine/life-meta.js` | Life stage + era resolution |
| `engine/butterfly.js` | Story/habits/NPC registry (simulation rules) |

UI files may **add menus** (hospital submenus, class rosters, phone money apps) but must **not** wrap `ageUpFullYear` again.

## Extension points (safe for later packs)

- `content/events.json`, `content/careers.json`, `content/economics.json`, `content/investments.json`, `content/assets.json`, `data/*.js`
- Each adult year walks `stepMoneyYear`: income (job, teen job, or pension), tax, living, housing, college tuition if due, student loan, owned things, savings and deposit growth, then investments. Cash never goes below zero. A missed bill becomes debt, except shelter. Three missed rent years open shelter. Debt caps at two years of pay. One bankruptcy a life.
- Tax is marginal bands for the country, plus that state, plus that city, from `content/economics.json`. Monthly 1b1b rent is the country base × state × city. Other units scale from that: room in a 2b2b 0.48, studio 0.82, 1b1b 1.00, 2b2b 1.42. Living follows the Bank lifestyle, with a mild city mix. Stay-home board is 45% of modest living. College at home: parents cover board. A lease needs a two-month deposit. Adult start cash is three months of that city's room. A home is `$250,000 × wage scale × place`, then condo 0.72 / townhome 0.88 / single family 1.00, with 20% down, a 25-year mortgage, and 1% upkeep. Pay, shop prices, tuition, and start cash follow one wage scale. Inflation stays off.
- Bank opens at 16. Invest and Homes open at 18. Until 16, pocket money stays in the wallet. Lifestyle lives in Bank. Homes shows every listing and locks Sign or Buy until cash and the year can carry it.
- Savvy, Happy, Looks, Health, and Stress are written directly. Fitness, Charisma, and Reputation sit on the profile. See [CHARACTER.md](CHARACTER.md). The birthday runs `tickYearKpis`. Energy does not lock an action. The quiet-year fade is still off. Love is dating, sneaking, and a mistress, outside this clock: the birthday does not open a love card. A divorce is a one-time ruling from `content/law.json`, paid when the court card is accepted, not by the year. Engagement, the wedding, kids, and pregnancy are the family pack and are not on this clock.
- `ui/locations.js` — new `getActionsForLocation` entries via data later
- `ui/hooks.js` — extra action menus only
- `ui/hospital.js` — hospital UI only
- `ui/butterfly-ui.js` — butterfly modal + habit tagging on actions
- `ui/money-ui.js` — Bank, Invest, and Homes phone apps

## Not in core v1 (piece-by-piece after loop is stable)

- Era foundation / latent base factors
- Unified relationship graph (rival as bond mode)
- Content pack manifests
- Save migration between app versions
- Inflation

## Changing the core

The freeze is on. Leave it. If the user asks to unfreeze:

1. Bump `CORE_LOOP_VERSION` in `life-cycle.js`
2. Document the change in this file
3. Run one full life: birth → school → job → 65+ → death → new life
