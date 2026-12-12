# MOKSHA rulebook

Read this file first after any gap. It is the context for how the game works, which files to edit, and which files to leave alone. The loop contract in detail is [CORE-LOOP.md](CORE-LOOP.md). Later work is listed in [ROADMAP.md](ROADMAP.md).

**App version:** `1.0.1` in `www/data/config.js` (`APP_CONFIG`).
**Core loop version:** `CORE_LOOP_VERSION` in `www/engine/life-cycle.js` (currently `1.0.0`).
**Git:** this folder is its own repo. `main` commit history is the backup. Before a risky core change, commit the working game. To undo a bad update, check out the earlier commit. Do not edit the old single-file build at `neon-life-simulator/v6.6.1`.

## What this is

A BitLife-style life sim. One life runs setup → play → age or school terms → death → new life. Vanilla JS, no bundler, no modules. Scripts load in the order listed at the bottom of `www/index.html`. Tailwind, Font Awesome, and fonts come from a CDN. Capacitor `webDir` is `www`. App id `com.moksha.lifesim`.

The five HUD KPIs are Smart, Happy, Looks, Health, and Energy. `athletic` exists in state but is not one of those five. Changes go through `modStat` / `modRelationship` in `www/engine/stats-buckets.js`.

## Edit this / leave this

| Want to change | Edit | Leave alone |
|---|---|---|
| Year tick, death, job-search clock, parent move-out clock, which prompt shows on a birthday | `www/engine/life-cycle.js`, `www/engine/time-loop.js` | Do not wrap `ageUpFullYear` again from UI files |
| Save shape, new-life reset | `www/engine/state.js` | Do not add a second save format |
| Living lives and cemetery | `www/engine/life-library.js`, `www/ui/life-files.js` | Cemetery records stay short. Do not store a full playable state there |
| Choice card shell (NPC line, monologue, options, Randomise) | `www/ui/choice-card.js` and the `#choice-card-modal` markup | Do not open school, work, or the doctor from the year tick itself |
| A specific prompt's words and options | `openPlansChoice`, `openSymptomChoice`, `openMoveOutChoice` in `life-cycle.js` | |
| Courses, jobs list, countries, diseases, events | `www/content/*.json` and the matching `www/data/*.js` offline copy | Job `ladder` and `yearly` fields are reserved. The year tick does not apply them |
| A place on the map and its buttons | `www/ui/locations.js` | |
| Hospital screens | `www/ui/hospital.js` | The year tick uses `DISEASE_CATALOG` in `www/data/dilemmas-and-diseases.js`. The hospital file has its own list for the specialist screen. Keep those in mind if labels drift |
| Look of the HUD, map, modals | `www/index.html`, `www/css/styles.css`, `www/ui/render.js` | |
| Era latent bases, rivalry-as-a-bond, splitting `renderAll` | Not started. See ROADMAP phase 5 | Do not sneak these into a content change |

Bump `CORE_LOOP_VERSION` and update CORE-LOOP.md when the year, death, or birthday-prompt order changes.

## One birthday

`ageUpFullYear` in `time-loop.js` is the only full-year door:

1. Mortality check. Dead lives stop.
2. `handleAge18Transition` marks high school finished. It does not force housing and does not open a screen.
3. `runPostAnnualYearTick` with `tryButterflyEvent: false` (classmates, loans, disease, habits, senior decline).
4. `processSchoolProgression` may open the school picker at 5, 11, and 14. After high school it only sets `pendingPlansChoice` and returns false.
5. `processJobSearch`, then `processParentMoveOut`.
6. `renderAll` (also writes the living save when `lifeStarted` is true).
7. `revealYearPrompt` shows **one** card.

Prompt order in `revealYearPrompt`: plans choice, else symptom choice, else move-out deadline, else early dilemma ages 4–7, else one butterfly event. If a school picker already opened, no second card that year.

School terms use `primaryAdvanceAction`. Non-final terms do not run the full year tick.

## Choice card

Every core prompt uses the same card:

1. **NPC line.** Who is talking. A parent, a friend, or the body.
2. **Monologue.** What the character thinks.
3. **Numbered options.** A pick may open an existing pack screen (courses, jobs, doctor, housing) or do a small thing and close.
4. **Randomise.** Always last. `pickWeightedChoice` weights the real options by the five HUD KPIs. It never invents a fourth outcome.

After high school, once: dad or a friend. Options are further studies (course list), a year off (no screen, sets the break), or find a job (work list). Starting at age 18 from setup uses this same card.

A new illness, once: see a doctor (hospital doctor page) or ignore. A fever or cold still passes on its own next year. A chronic or serious illness keeps its yearly health cost if ignored. Accident and massive heart attack skip the card and can kill immediately.

Move-out, once, on the deadline year only: look for a place, or go to a shelter.

## Idle adult rules

These run even if the player only presses Age.

- Job push starts the first adult year out of school and unemployed. Auto-hire is at 21, or `startAge + 3 to 5 years` when that is later. College pauses it. The job screen does not open by itself. Hire pays on the **next** year (`stepAnnualFinances`).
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

## Still deferred

Era bases (gym through an era changing health/looks at 70), rivalry as a mode of one relationship, one action door, split `renderAll`, debounced save, job promotion/stress/firing, TypeScript, save migration across app versions. Add those piece by piece. Do not fold them into a prompt or content edit.

## Script order

`data/*` → `engine/utils.js` → `life-meta.js` → `state.js` → `life-library.js` → the rest of `engine/*` → `ui/*` with `life-files.js` after `render.js` → `boot.js` last. A new file only runs if its script tag is in `www/index.html`.
