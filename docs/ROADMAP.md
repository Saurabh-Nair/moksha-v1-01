# After the freeze — what to work next

Banking, investing, and housing are on `1.8.0`. See [CORE-LOOP.md](CORE-LOOP.md). After that playthrough, freeze again. Do not open `life-cycle.js`, the year door in `time-loop.js`, or `money.js` for any item below. Later Bank and Invest depth waits in [INVEST-LATER.md](INVEST-LATER.md).

The character sheet is locked in [CHARACTER.md](CHARACTER.md). Savvy, Happy, Looks, Health, and Stress are written directly. Fitness, Charisma, and Reputation sit on the profile. The quiet-year fade is still off. Sexuality is separate from those ten metrics: a 0–100 spectrum set at birth. 0–40 is straight, 41–70 is bisexual, 71–100 is gay. From 18 it can move between those three bands. The band decides who a flirt and the love pack will approach. Play setup starts at birth with a random family. Starting age and family background stay on the testing setup.

Love is the pack in progress. Family is a separate pack and stays later. Inflation stays off until a later yes or no. The other items wait their turn.

## 1. Pull the buttons that fight the year

These menus still skip the frozen clock or print cash. Leave the year door as it is.

- Promote on the work menu is already off the screen.
- Career Mentoring stays, for Smart and the bond. The raise on that button comes off. Ask for a raise stays on the career page, once a year.
- Donation stays. Blood, plasma, and sperm pay a small amount, once a year. A kidney pays once a life. A later health pass can decide if that kidney comes back as trouble.
- Witchcraft stays on a choice card: try a rite, or walk away. Anyone who wants the rite can take it. Health drops either way. A known lethal illness can rarely lift. With nothing to cure, the rite cures nothing and can still leave a later sickness. It never raises a stat.
- The same button can raise a metric three times in a year or a school term, then it stops.

Age −1 steps back one year. The copy for each age is the life at the moment that age's age-up was pressed, and the steps continue to age 0. A school term is not its own step. The year door is unchanged.

## 2. Career pack

The career page is the job you already hold. The phone Jobs app is the board: a domain, that year's openings at each company, then an interview. A paid recruiter buys a higher chance at a weaker seat and takes a commission if you are hired. Years in a rung are a range inside the review score. Leadership rungs weigh the building more than the early rungs do. Ledger, Counsel, and Ward without a degree start in the long bottom layer. The year tick still does not climb the ladder. Actions and People are separate tabs. Stress sits beside the review. A review under 40 starts a performance plan: up 10 in the first year, or up 20 by the end of year two, or the job ends. Snitching on the People tab is two doors: the boss (skip-level or your boss) and a colleague list. Telling a colleague about the boss, or telling your boss about the skip-level, can come back on you. Office gossip is a birthday card when no other card took the year: spread it, tell the person, or stay quiet. The pick moves the ten metrics. The person screen is one base for everyone: chat, compliment, spend time, and befriend. Flirt, conflict, money, and help show when that life allows them. Each of those writes the life feed, with a thought under the line that follows the stats. Professionalism starts with a job, stays after you quit, and fades toward 0 in years without work. Nobody starts as a rival. A raise, a step, extra work, gossip, or a snitch adds heat. Enough heat becomes a rivalry. About one floor in three has someone odd, and they tip faster. A quiet birthday can be the slight that does it.

## 3. More things to buy

Grow `content/assets.json` and the offline copy in `data/assets.js`. Each row is a price now and a yearly bill after. The bank shop and the birthday subtraction already exist. A trip belongs here if it has a price. Do not add a second money system.

## 4. Love pack

Dating through layers, not one ask-out. Phone, beside the age button, holds Rinder and Messages. Rinder select or reject uses looks and money. A match can become a date or a casual hookup. Casual does not take the only slot. Dinner and a movie leave the place you met. A later scene can be a kiss, a softer goodbye, or distance. Each no makes the next lean harder. Dating can become committed. Parents introduce a first meeting, not a relationship.

A kiss while you already have someone asks first. If you lean in, your stats rise, then your partner may or may not catch you. Not caught: you can end the current relationship and date them, or ask them to be a mistress. A mistress does not replace your partner. Every two birthdays that secret gets harder to keep, and the catch chance climbs. A refusal burns that bond from their smarts, craziness, bond, and how hurt they are, and they may tell your partner. Caught: they cry, hit, dress you down and leave, or stay and know. A breakup is free. A marriage ends in the courthouse.

No wedding ceremony and no children here.

## 5. Family pack

Engagement, marriage, kids, pregnancy, and the household. Separate from love. A family match only means the parents introduced you. The wedding itself waits for this pack. The Kids row stays empty until then. Do not build it inside the love files, and do not fill `state.children` from a love action.

## 6. Later, one pass each

- Inflation, if it is signed later. Until then prices, wages, and tax brackets stay still.
- A grave that keeps more than the last six log lines.
- Early dilemmas at ages 4–7 stay in the same birthday slot. The card itself now uses the choice card. Changing which prompt fires still waits for an unfreeze.
- Era latent bases. A gym in one era changing health or looks at 70.
- Rivalry as a mode of one relationship.
- One action door, split `renderAll`, debounced save.
- TypeScript, and save migration across app versions.
- Mobile ship: Capacitor, `manifest.json`, safe areas, then an internal build.

## How to add something

- **Prices, tax, rent, lifestyles, bank products, bank loans, mortgage, college loan, pension, house kinds, amenities:** `content/economics.json` and `data/economics.js`.
- **Funds, local stocks, bonds, gold, penny stocks, crypto:** `content/investments.json` and `data/investments.js`.
- **Something you can own:** `content/assets.json` and `data/assets.js`.
- **Events, jobs, countries:** `content/` and the matching `data/` file.
- **A new place or a button:** `ui/locations.js`.
- **Bank, Invest, Homes screens:** `ui/money-ui.js`.
- **Later Bank and Invest depth:** `docs/INVEST-LATER.md`. Do not fold those items into a casual Bank pass.
- **Love:** `content/love.json`, `data/love.js`, `ui/love-ui.js`. Dating, sneaking, and a mistress. No proposal, wedding, or kids in those files.
- **Law:** `content/law.json` and `data/law.js`. Divorce is the only condition. One payment, then debt if short. Do not add it to the year door.
- **Year, death, yearly money, or which card shows:** ask to unfreeze first. Then bump `CORE_LOOP_VERSION` and update CORE-LOOP.md.
