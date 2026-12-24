# MOKSHA — Core loop (frozen)

**Version:** `1.8.0` (`CORE_LOOP_VERSION` in `www/engine/life-cycle.js`)

Bank is the casual money place. From 16, pay lands in Checking. Each country has one savings product with a fixed modest return: HYSA, FD, or Savings. Auto-save can move a slice of leftover checking each year, and a slider moves extra money. If checking is short, the year can still draw savings. Lifestyle is not a Bank choice. Dining, grocery, and day-to-day costs follow the place you rent or own, and they show as a bill. Debt on Bank is every loan plus missed bills. Invest is optional and deeper: Indexes, Stocks, Bonds, Gold, and Crypto each open their own list, with price history, liquidity on thin markets, a tip choice, and a yearly report. Homes shows 12 to 25 pictured listings. About half to seventy percent match current money. The rest are aspirational. A tap shows the price, then cash or a loan. The bank runs credit and sets minimum down from 0% to 25%. Paying that down sets the EMI, and a larger down payment lowers it. KPI bars stay on `1.4.0`. Inflation stays off. Later finance depth is in [INVEST-LATER.md](INVEST-LATER.md). After the playthrough for this version, freeze again.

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
| `engine/money-bank.js` | Credit score, bank loan offers, yearly loan payment, auto-save |
| `engine/money-invest.js` | Share prices, history, holdings, news, advisor, liquidity |
| `engine/money-homes.js` | Broker listings, owned homes, renovate, sell, rent out |
| `engine/state.js` | Save shape, `DEFAULT_STATE`, reset |
| `engine/stats-buckets.js` | Stat/GPA/relationship caps |
| `engine/life-meta.js` | Life stage + era resolution |
| `engine/butterfly.js` | Story/habits/NPC registry (simulation rules) |

UI files may **add menus** (hospital submenus, class rosters, phone money apps) but must **not** wrap `ageUpFullYear` again.

## Extension points (safe for later packs)

- `content/events.json`, `content/careers.json`, `content/economics.json`, `content/investments.json`, `content/assets.json`, `data/*.js`
- Each adult year walks `stepMoneyYear`: income (job, teen job, or pension) into checking, tax, living, housing, property upkeep, mortgage, and rent from tenants, college tuition if due, student loan, bank loan, owned things, savings and deposit growth, auto-save, then the share market. Cash never goes below zero. A missed bill draws savings first, then becomes debt, except shelter. Three missed rent years open shelter. Two missed bank-loan years can seize a house or turn the rest into debt. Debt caps at two years of pay. One bankruptcy a life.
- Tax is marginal bands for the country, plus that state, plus that city, from `content/economics.json`. Monthly 1b1b rent is the country base × state × city. Other units scale from that: room in a 2b2b 0.48, studio 0.82, 1b1b 1.00, 2b2b 1.42. Living follows the rent or home you chose, with a mild city mix. Stay-home board is 45% of modest living. College at home: parents cover board. A lease needs a two-month deposit. Adult start cash is three months of that city's room. A home is `$250,000 × wage scale × place`, then trailer 0.28 / condo 0.72 / townhome 0.88 / single family 1.00 / villa 1.55 / manor 2.40 / estate 3.80. Buy with cash, or with a loan whose minimum down is 0% to 25% from credit standing. A 25-year mortgage uses that down payment for the EMI. Upkeep is 1% even if paid in cash. Condition, age, street, and a house picture sit on each listing. Pay, shop prices, tuition, and start cash follow one wage scale. Inflation stays off.
- Bank opens at 16. Loans, Invest, and Homes open at 18. Until 16, pocket money stays in the wallet. From 16, that wallet is Checking, and every pay lands there. Lifestyle is a yearly bill, not a Bank picker. Country savings names sit in `content/economics.json`: HYSA in the USA, FD in India, Savings elsewhere. Auto-save can send 10%, 25%, or 50% of leftover checking after a reserve. A slider moves extra money. Bank shows net worth first, then Checking, then Debt as the sum of every loan. Credit starts at 500. One bank loan at a time, capped near `$100,000 × wage scale`, about 12–20% for five years. Invest buys and sells shares of indexes, stocks, penny stocks, bonds, gold, and crypto. Each category opens on its own. A product page keeps yearly price history from birth, even if the life starts later. Buy and sell use a slider. Large penny and crypto orders can move a thin market. A tip is a choice card. Financial news and a hired advisor sit on Tools. Homes keeps the rent ladder, then 12 to 25 pictured buy listings. Most match current money. A tap opens cash or a loan. Credit standing sets the minimum down. A house can be lived in, renovated, sold, or rented out. Sign or Buy stays locked until cash and the year can carry it.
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
