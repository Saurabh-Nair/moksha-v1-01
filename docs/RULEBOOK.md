# MOKSHA rulebook

Read this file first after any gap. It is the context for how the game works, which files to edit, and which files to leave alone. The loop contract in detail is [CORE-LOOP.md](CORE-LOOP.md). Later work is listed in [ROADMAP.md](ROADMAP.md).

**App version:** `1.0.1` in `www/data/config.js` (`APP_CONFIG`).
**Core loop version:** `CORE_LOOP_VERSION` `1.8.0` in `www/engine/life-cycle.js`. Bank is the casual place: checking, one country savings product, and yearly auto-save. Lifestyle is a bill that follows housing. Debt is every loan plus missed bills. Invest is the deeper place: categories, price history, liquidity, tips, and a yearly report. Homes lists 12 to 25 houses with pictures. Most match current money. A tap opens cash or a loan. Credit standing sets the minimum down from 0% to 25%, and a bigger down payment lowers the yearly EMI. Later finance depth lives in [INVEST-LATER.md](INVEST-LATER.md). Inflation stays off. After this lands, freeze again unless the user asks.
**Git:** this folder is its own repo. `main` commit history is the backup. Before a risky change, commit the working game. To undo a bad update, check out the earlier commit. Do not edit the old single-file build at `neon-life-simulator/v6.6.1`.

## What this is

A BitLife-style life sim. One life runs setup → play → age or school terms → death → new life. Vanilla JS, no bundler, no modules. Scripts load in the order listed at the bottom of `www/index.html`. Tailwind, Font Awesome, and fonts come from a CDN. Capacitor `webDir` is `www`. App id `com.moksha.lifesim`.

The five HUD KPIs are Savvy, Happy, Looks, Health, and Stress. Savvy still lives on `stats.smart` in the save. Fitness, Charisma, and Reputation live on the profile. Changes go through `modStat` / `nudgeCharacter` / `applyKpiWrites` and land on the meter itself. Bars are written by hand. They are not calculated from other meters. Energy no longer locks an action.

## Edit this / leave this

| Want to change | Edit | Leave alone |
|---|---|---|
| Year tick, death, job-search clock, parent move-out clock, which prompt shows on a birthday, yearly money | Frozen in `www/engine/life-cycle.js`, the year door in `www/engine/time-loop.js`, and `www/engine/money.js` plus `money-bank.js`, `money-invest.js`, and `money-homes.js` | Do not edit these for a content or menu change. Do not wrap `ageUpFullYear` from UI files. Later Bank and Invest depth is listed in `docs/INVEST-LATER.md` |
| Save shape, new-life reset | `www/engine/state.js` | Do not add a second save format |
| Living lives and cemetery | `www/engine/life-library.js`, `www/ui/life-files.js` | Cemetery records stay short. Do not store a full playable state there |
| Choice card shell (NPC line, monologue, options, Randomise) | `www/ui/choice-card.js` and the `#choice-card-modal` markup | Do not open school, work, or the doctor from the year tick itself |
| A specific prompt's words and options | `openPlansChoice`, `openSymptomChoice`, `openMoveOutChoice` in `life-cycle.js` | |
| Courses, jobs list, countries, diseases, events, tax, place prices, investments, owned assets, love, and law | `www/content/*.json` and the matching `www/data/*.js` offline copy | Job `ladder` and `yearly` fields are reserved. The year tick does not apply them. Rent, living, bank products, mortgage, bank loans, college loan, pension, house kinds, amenities, and the debt floor live in `content/economics.json`. Funds, stocks, bonds, gold, penny stocks, and crypto live in `content/investments.json`. Asset prices and yearly bills live in `content/assets.json`. Dating lives in `content/love.json`. A divorce ruling lives in `content/law.json` and is paid once, when the court card is accepted. Engagement, marriage, kids, and pregnancy do not |
| A place on the map and its buttons | `www/ui/locations.js` | |
| Hospital screens | `www/ui/hospital.js` | The year tick and the hospital both read `DISEASE_CATALOG` in `www/data/dilemmas-and-diseases.js` |
| Look of the HUD, map, modals | `www/index.html`, `www/css/styles.css`, `www/ui/render.js` | |
| Life-feed story, birth opening, thread memory | `www/data/story.js`, `www/engine/story.js` | Do not put story checks in the year door. A new life opens the birth arc. An old save keeps its existing first line |
| Era latent bases, rivalry-as-a-bond, splitting `renderAll` | Not started. See ROADMAP phase 5 | Do not sneak these into a content change |

The next queue lives in [ROADMAP.md](ROADMAP.md). Work that list. Do not open the frozen files to do it.

## One birthday

`ageUpFullYear` in `time-loop.js` is the only full-year door. This order is the freeze:

1. Age goes up by one. `tickYearKpis` walks Stress, pays streaks, cools Fame and Heat, and can open a stress crisis. Senior decline writes Health, Looks, and Fitness.
2. NPCs age. Relationships drift.
3. `stepMoneyYear`: income into checking, tax, living, housing, property upkeep and rent-out, college, student loan, bank loan, owned things, Bank growth, auto-save, and the share market. Inflation stays off.
4. Cash stops at 0. A missed bill draws savings, then becomes debt, except shelter. Three missed rent years open shelter.
5. The year log line. Then the mortality check. A death stops the year.
6. `handleAge18Transition` marks high school finished. It does not force housing and does not open a screen.
7. `runPostAnnualYearTick` with `tryButterflyEvent: false` (classmates, loans, disease, habits).
8. `processSchoolProgression` may open the school picker at 5, 11, and 14. After high school it only sets `pendingPlansChoice` and returns false.
9. `processJobSearch`, then `processParentMoveOut`.
10. `renderAll` (also writes the living save when `lifeStarted` is true).
11. `revealYearPrompt` shows **one** card.

Prompt order in `revealYearPrompt`: plans choice, else symptom choice, else move-out deadline, else early dilemma ages 4–7, else one butterfly event. If a school picker already opened, no second card that year.

School terms use `primaryAdvanceAction`. Non-final terms do not run the full year tick.

## Choice card

Every core prompt uses the same card:

1. **NPC line.** Who is talking. A parent, a friend, or the body.
2. **Monologue.** What the character thinks.
3. **Numbered options.** A pick may open an existing pack screen (courses, jobs, doctor, housing) or do a small thing and close.
4. **Randomise.** Always last. `pickWeightedChoice` weights the real options by Savvy, Happy, Looks, Health, and a luck swing. It never invents a fourth outcome.

After high school, once: dad or a friend. Options are further studies (course list), a year off (no screen, sets the break), or find a job (work list). Starting at age 18 from setup uses this same card.

A new illness, once: see a doctor (hospital doctor page) or ignore. A fever or cold still passes on its own next year. A chronic or serious illness keeps its yearly health cost if ignored. Accident and massive heart attack skip the card and can kill immediately.

Move-out, once, on the deadline year only: look for a place, or go to a shelter.

## Idle adult rules

These run even if the player only presses Age.

- Job push starts the first adult year out of school and unemployed. Auto-hire is at 21, or `startAge + 3 to 5 years` when that is later. College pauses it. The job screen does not open by itself. Hire pays on the **next** year (`stepMoneyYear`).
- Parents stay quiet until a job exists. Then the move-out deadline is the earlier of age 28 or start + 2 or 3 years. One log line in between. The choice card appears only on the deadline.
- Disease courses live on the catalog: `mild` (one hit, gone next year, health floor 1), `chronic` (yearly nick, cannot reach 0 by itself), `serious` (can kill). Sudden fatal events are separate.

## Saves

Browser `localStorage` on this device. The menu shows them as folders. They are not files in the git repo.

| Key | What |
|---|---|
| `moksha_v1_0_1` | The life currently open |
| `moksha_lives_v1` | Folder of full living saves, keyed by `lifeId` |
| `moksha_cemetery_v1` | Folder of short archives. Name, age, cause, role, money, family counts, a few log lines. Not playable |
| `moksha_butterfly_v1_0_1` | Butterfly content cache |

Creating a character sets `lifeId`, `lifeStarted`, and `startedAt`, then `persistActiveLife` stores the full state. Aging and Save Life update that same file. New Life parks the current living file and opens setup. Switch Life (hamburger, and Saved lives on setup) lists the living folder and loads the chosen file. Death calls `archiveLifeToCemetery` from `triggerDeath`, deletes the full living file, and leaves the archive. Opening a grave is not possible.

Do not resume a save with `lifeStarted` false. That flag is what separates a real character from the blank setup state.

## Still later

Love is its own pack (`content/love.json`): layered dating. A kiss while you already have someone is a warning, then a chance they find out. A mistress is a separate person and does not take the partner slot. The phone holds Rinder, Messages, Jobs, Bank from 16, and Invest and Homes from 18. The law pack (`content/law.json`) has one ruling so far: divorce is a one-time courthouse payment, and anything unpaid becomes debt. The year does not bill it. Engagement, the wedding, kids, and pregnancy belong to the family pack. Do not put any of these on the birthday card. Inflation stays off.

The character sheet is [CHARACTER.md](CHARACTER.md). Savvy, Happy, Looks, Health, and Stress are written directly. Fitness, Charisma, and Reputation sit on the profile. Karma is hidden. The quiet-year fade is not running.

These stay off the birthday until the roadmap queue reaches them: job promotion, stress, and firing; era bases; rivalry as a mode of one relationship; one action door; split `renderAll`; debounced save; TypeScript; save migration across app versions. Do not fold them into a prompt or a content edit.

## Script order

`data/*` → `engine/utils.js` → `life-meta.js` → `state.js` → `life-library.js` → the rest of `engine/*` including `money.js`, then `money-bank.js`, `money-invest.js`, and `money-homes.js` → `ui/*` with `life-files.js` after `render.js` and `money-ui.js` after `love-ui.js` → `boot.js` last. A new file only runs if its script tag is in `www/index.html`.
