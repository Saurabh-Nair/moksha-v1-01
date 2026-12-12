# After core loop — piece-by-piece

Complete **one full life** using [CORE-LOOP.md](CORE-LOOP.md) before starting a phase. Do not change `life-cycle.js` / `time-loop.js` inside a content-only phase unless the loop breaks.

| Phase | Focus | Main files | Done when |
|-------|--------|------------|-----------|
| **0** | Core loop frozen | `engine/life-cycle.js`, `engine/time-loop.js` | Setup → death → new life works |
| **1** | Balance & bugs | `stats-buckets.js`, `school-career.js`, `locations.js` | School→job→housing path feels fair |
| **2** | Data hygiene | `content/*.json`, `data/content-fallback.js` | Events/careers load; no duplicate embedded drift |
| **3** | Hospital & health | `ui/hospital.js`, `data/dilemmas-and-diseases.js` | Diseases detect/treat/cure loop clear |
| **4** | Relationships UI | `ui/relationships.js`, `ui/locations.js` person modal | Loans, best friend, rivals usable end-to-end |
| **5** | Foundation / eras (design) | new `engine/foundation.js` later | Era close writes latent bases (separate version bump) |
| **6** | Mobile ship | Capacitor, `manifest.json`, safe areas | TestFlight / internal APK |

## Rules for updates after Phase 0

- **Content** (events, careers, countries): edit `content/` and `data/` only.
- **New place or activity**: `ui/locations.js` + optional JSON later.
- **Year/death/school gates**: bump `CORE_LOOP_VERSION` and update CORE-LOOP.md.