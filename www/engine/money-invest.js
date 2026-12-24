// Share market. Holdings are units. Prices live on the save. Inflation stays off.
// Casual players can ignore this app. Bank savings is the stable option.

const ADVISOR_NAMES = ['Priya Shah', 'Marcus Hale', 'Elena Voss', 'Kenji Mori', 'Amira Cole'];

const INVEST_CATEGORIES = [
    { id: 'indexes', label: 'Indexes', kinds: ['fund'] },
    { id: 'stocks', label: 'Stocks', kinds: ['stock', 'penny'] },
    { id: 'bonds', label: 'Bonds', kinds: ['bond'] },
    { id: 'gold', label: 'Gold', kinds: ['gold'] },
    { id: 'crypto', label: 'Crypto', kinds: ['crypto'] }
];

function investBook() {
    return typeof getInvestments === 'function' ? getInvestments() : {};
}

function localPx(usd, s = state) {
    const n = Number(usd) || 0;
    return typeof wageScale === 'function' ? Math.max(0.01, n * wageScale(s)) : Math.max(0.01, n);
}

function marketShockSafe(mean, vol, floor, cap) {
    if (typeof marketShock === 'function') return marketShock(mean, vol, floor, cap);
    return mean;
}

function productCatalog(s = state) {
    const book = investBook();
    const country = (s && s.country) || 'USA';
    const idx = (book.index && book.index[country]) || { name: 'Index fund', startPrice: 100, mean: 0.07, vol: 0.15 };
    const listed = (s && s.market && s.market.listed) || {};
    const rows = [
        { key: 'index', kind: 'fund', category: 'indexes', name: idx.name, ticker: 'FUND', startPrice: idx.startPrice || 100, mean: idx.mean, vol: idx.vol, health: false },
        { key: 'bond', kind: 'bond', category: 'bonds', name: (book.bondName && book.bondName[country]) || 'Bond', ticker: 'BOND', startPrice: book.bondStartPrice || 100, mean: (book.bondRate && book.bondRate[country]) || 0.03, vol: 0.04, health: true },
        { key: 'gold', kind: 'gold', category: 'gold', name: (book.gold && book.gold.name) || 'Gold', ticker: 'GOLD', startPrice: (book.gold && book.gold.startPrice) || 80, mean: (book.gold && book.gold.mean) || 0.045, vol: (book.gold && book.gold.vol) || 0.14, health: false }
    ];
    ((book.stocks && book.stocks[country]) || []).forEach(st => {
        rows.push({ key: `stock:${st.id}`, kind: 'stock', category: 'stocks', name: st.name, ticker: st.ticker, startPrice: st.startPrice || 40, mean: (idx.mean || 0.07) + 0.01, vol: (idx.vol || 0.15) + 0.18, health: true });
    });
    (book.penny || []).forEach(st => {
        const up = listed[st.id];
        if (up) {
            rows.push({ key: `penny:${st.id}`, kind: 'stock', category: 'stocks', name: st.name, ticker: st.ticker, startPrice: st.startPrice || 1, mean: (idx.mean || 0.07) + 0.02, vol: (idx.vol || 0.15) + 0.22, health: true, graduated: true });
        } else {
            rows.push({ key: `penny:${st.id}`, kind: 'penny', category: 'stocks', name: st.name, ticker: st.ticker, startPrice: st.startPrice || 1, mean: st.mean || 0.02, vol: st.vol || 0.75, health: false });
        }
    });
    (book.cryptos || []).forEach(st => {
        rows.push({ key: `crypto:${st.id}`, kind: 'crypto', category: 'crypto', name: st.name, ticker: st.ticker, startPrice: st.startPrice || 10, mean: st.mean || 0.10, vol: st.vol || 0.55, health: false });
    });
    return rows;
}

function productByKey(key, s = state) {
    return productCatalog(s).find(row => row.key === key) || null;
}

function productsInCategory(category, s = state) {
    return productCatalog(s).filter(row => row.category === category);
}

function ensureInvestState(s = state) {
    if (!s) return s;
    if (!s.holdings || typeof s.holdings !== 'object') s.holdings = {};
    if (!s.market || typeof s.market !== 'object') s.market = { prices: {}, next: {}, news: [], health: { stocks: 60, bonds: 70 }, startedAge: null, invested: 0, withdrawn: 0 };
    if (!s.market.prices) s.market.prices = {};
    if (!s.market.next) s.market.next = {};
    if (!s.market.history) s.market.history = {};
    if (!s.market.listed) s.market.listed = {};
    if (!Array.isArray(s.market.news)) s.market.news = [];
    if (!s.market.health) s.market.health = { stocks: 60, bonds: 70 };
    if (typeof s.market.invested !== 'number') s.market.invested = 0;
    if (typeof s.market.withdrawn !== 'number') s.market.withdrawn = 0;
    productCatalog(s).forEach(row => {
        if (!(s.market.prices[row.key] > 0)) s.market.prices[row.key] = localPx(row.startPrice, s);
        if (s.market.next[row.key] == null) s.market.next[row.key] = plannedShock(row, s);
        if (!Array.isArray(s.market.history[row.key]) || !s.market.history[row.key].length) {
            s.market.history[row.key] = [{ age: 0, price: s.market.prices[row.key] }];
        }
    });
    catchUpMarketHistory(s);
    migrateDollarHoldings(s);
    if (!s.market.news.length) refreshMarketNews(s);
    if (s.advisor && typeof s.advisor !== 'object') s.advisor = null;
    return s;
}

function clampMarketPrice(row, next, s) {
    if (row.kind === 'crypto' || row.kind === 'penny') return Math.max(0, next);
    return Math.max(localPx(row.startPrice, s) * 0.15, next);
}

function walkMarketPrice(row, price, s) {
    return clampMarketPrice(row, price * (1 + plannedShock(row, s)), s);
}

function catchUpMarketHistory(s = state) {
    if (!s || !s.market) return;
    const age = s.age || 0;
    const cap = investBook().historyYears || 80;
    productCatalog(s).forEach(row => {
        let hist = Array.isArray(s.market.history[row.key]) ? s.market.history[row.key].slice() : [];
        const startPx = s.market.prices[row.key] || localPx(row.startPrice, s);
        if (!hist.length) hist = [{ age: 0, price: startPx }];
        if (hist.length === 1 && (hist[0].age || 0) >= age && age > 0) {
            const end = { age, price: hist[0].price || startPx };
            const rebuilt = [];
            let px = localPx(row.startPrice, s);
            for (let a = 0; a < age; a++) {
                rebuilt.push({ age: a, price: px });
                px = walkMarketPrice(row, px, s);
            }
            rebuilt.push(end);
            hist = rebuilt;
        } else {
            const filled = [{ age: hist[0].age || 0, price: hist[0].price || startPx }];
            for (let i = 1; i < hist.length; i++) {
                let prev = filled[filled.length - 1];
                const targetAge = hist[i].age || 0;
                while (prev.age + 1 < targetAge) {
                    prev = { age: prev.age + 1, price: walkMarketPrice(row, prev.price, s) };
                    filled.push(prev);
                }
                filled.push({ age: targetAge, price: hist[i].price || prev.price });
            }
            let last = filled[filled.length - 1];
            while (last.age < age) {
                last = { age: last.age + 1, price: walkMarketPrice(row, last.price, s) };
                filled.push(last);
            }
            hist = filled;
        }
        if (hist.length > cap) hist = hist.slice(-cap);
        s.market.history[row.key] = hist;
        s.market.prices[row.key] = hist[hist.length - 1].price;
    });
}

function migrateDollarHoldings(s) {
    const book = s.investments || {};
    Object.keys(book).forEach(key => {
        const row = book[key];
        if (typeof row !== 'number' || !(row > 0) || s.holdings[key]) return;
        const px = marketPrice(s, key) || 1;
        s.holdings[key] = { units: row / px, cost: row };
        book[key] = 0;
    });
    if ((book.crypto || 0) > 0 && !s.holdings['crypto:btc']) {
        const px = marketPrice(s, 'crypto:btc') || 1;
        s.holdings['crypto:btc'] = { units: book.crypto / px, cost: book.crypto };
        book.crypto = 0;
    }
}

function plannedShock(row, s) {
    const health = s.market && s.market.health ? s.market.health : { stocks: 60, bonds: 70 };
    let mean = row.mean || 0;
    if (row.kind === 'stock') mean += ((health.stocks || 60) - 50) / 400;
    if (row.kind === 'bond') mean += ((health.bonds || 70) - 50) / 800;
    const floor = row.kind === 'crypto' || row.kind === 'penny' ? -0.95 : (row.kind === 'stock' ? -0.60 : -0.35);
    const cap = row.kind === 'crypto' ? 1.50 : (row.kind === 'penny' ? 1.20 : 0.40);
    return marketShockSafe(mean, row.vol || 0.15, floor, cap);
}

function marketPrice(s, key) {
    if (!s.market || !s.market.prices) ensureInvestState(s);
    return Math.max(0, (s.market && s.market.prices && s.market.prices[key]) || 0);
}

function priceHistory(key, s = state, years) {
    ensureInvestState(s);
    const rows = (s.market.history && s.market.history[key]) || [];
    if (!(years > 0) || rows.length <= years) return rows.slice();
    return rows.slice(rows.length - years);
}

function lastYearChange(key, s = state) {
    const rows = priceHistory(key, s);
    if (rows.length < 2) return 0;
    const prev = rows[rows.length - 2].price;
    const now = rows[rows.length - 1].price;
    if (!(prev > 0)) return 0;
    return (now - prev) / prev;
}

function riskLabel(row) {
    if (!row) return 'Unknown';
    if (row.kind === 'bond' || row.kind === 'gold') return 'Low';
    if (row.kind === 'fund') return 'Moderate';
    if (row.kind === 'stock') return 'High';
    return 'Very high';
}

function marketDepth(row, s = state) {
    const table = investBook().liquidityUSD || {};
    const usd = table[row && row.kind] || 1000000;
    return typeof localWage === 'function' ? localWage(usd, s) : usd;
}

function holdingUnits(s, key) {
    const row = s.holdings && s.holdings[key];
    return row && row.units > 0 ? row.units : 0;
}

function holdingWorth(s, key) {
    return holdingUnits(s, key) * marketPrice(s, key);
}

function holdingValue(s = state) {
    if (!s.holdings || !s.market) {
        if (typeof ensureMoneyState === 'function') ensureMoneyState(s);
        else ensureInvestState(s);
    }
    return Object.keys(s.holdings || {}).reduce((sum, key) => sum + Math.max(0, holdingWorth(s, key)), 0);
}

function fillOrder(key, units, side, s = state) {
    const row = productByKey(key, s);
    const px = marketPrice(s, key);
    if (!row || !(units > 0) || !(px > 0)) return { units: 0, price: px, moved: false };
    const depth = marketDepth(row, s);
    const want = units * px;
    const cap = Math.max(px, depth * 0.18);
    let fillUnits = units;
    let fillPx = px;
    let moved = false;
    if (want > cap) {
        fillUnits = Math.max(0, cap / px);
        const impact = Math.min(0.35, (want - cap) / Math.max(depth, 1) * 0.45);
        fillPx = side === 'buy' ? px * (1 + impact) : px * (1 - impact);
        moved = impact > 0.01;
        s.market.prices[key] = Math.max(0.0001, fillPx);
    }
    return { units: fillUnits, price: fillPx, moved };
}

function buyUnits(key, units, s = state) {
    if (typeof investOpen === 'function' && !investOpen(s)) return false;
    if (typeof ensureMoneyState === 'function') ensureMoneyState(s);
    ensureInvestState(s);
    const n = Math.max(0, Number(units) || 0);
    const px = marketPrice(s, key);
    if (!(n > 0) || !(px > 0)) return false;
    const before = marketPrice(s, key);
    const fill = fillOrder(key, n, 'buy', s);
    if (!(fill.units > 0)) return false;
    const cost = fill.units * fill.price;
    if ((s.cash || 0) + 0.0001 < cost) {
        s.market.prices[key] = before;
        return false;
    }
    s.cash -= cost;
    const held = s.holdings[key] || { units: 0, cost: 0 };
    held.units += fill.units;
    held.cost += cost;
    s.holdings[key] = held;
    s.market.invested += cost;
    if (s.market.startedAge == null) s.market.startedAge = s.age;
    if (fill.moved && typeof addLog === 'function') addLog(`A large buy moved ${productByKey(key, s).name}.`);
    return true;
}

function sellUnits(key, units, s = state) {
    if (typeof ensureMoneyState === 'function') ensureMoneyState(s);
    ensureInvestState(s);
    const have = holdingUnits(s, key);
    const n = Math.max(0, Math.min(have, Number(units) || 0));
    if (!(n > 0)) return false;
    const fill = fillOrder(key, n, 'sell', s);
    if (!(fill.units > 0)) return false;
    const take = fill.units * fill.price;
    const held = s.holdings[key];
    held.units -= fill.units;
    held.cost = held.units > 0 ? held.cost * (held.units / (held.units + fill.units)) : 0;
    if (held.units <= 0.0000001) delete s.holdings[key];
    s.cash = (s.cash || 0) + take;
    s.market.withdrawn += take;
    if (fill.moved && typeof addLog === 'function') addLog(`A large sale moved ${productByKey(key, s).name}.`);
    return true;
}

function maxBuyUnits(key, s = state) {
    const px = marketPrice(s, key);
    if (!(px > 0)) return 0;
    return Math.floor(((s.cash || 0) / px) * 1000) / 1000;
}

function refreshMarketNews(s = state) {
    if (!s.market) return [];
    const catalog = productCatalog(s);
    const picks = [];
    const pool = catalog.slice();
    while (picks.length < 3 && pool.length) {
        const i = Math.floor(Math.random() * pool.length);
        picks.push(pool.splice(i, 1)[0]);
    }
    s.market.news = picks.map(row => {
        const shock = s.market.next[row.key] || 0;
        const truth = shock >= 0.04 ? 'up' : (shock <= -0.04 ? 'down' : 'flat');
        const lie = Math.random() < 0.30;
        const said = lie ? (truth === 'up' ? 'down' : (truth === 'down' ? 'up' : (Math.random() < 0.5 ? 'up' : 'down'))) : truth;
        const line = said === 'up'
            ? `${row.name} looks set to rise.`
            : (said === 'down' ? `${row.name} looks set to fall.` : `${row.name} looks quiet this year.`);
        return { key: row.key, name: row.name, said, text: line };
    });
    return s.market.news;
}

function marketTip(key, s = state) {
    if (typeof ensureMoneyState === 'function') ensureMoneyState(s);
    const row = productByKey(key, s);
    if (!row) return null;
    if (row.kind === 'penny') return { who: 'Nobody', name: row.name, up: false, text: 'Nobody will give an opinion on a penny stock.', trusted: false };
    const people = []
        .concat(s.friends || [])
        .concat((s.familyTree && s.familyTree.members) || [])
        .concat(s.partner ? [s.partner] : []);
    const person = people.length ? people[Math.floor(Math.random() * people.length)] : { name: 'A neighbor', smart: 40 };
    const shock = (s.market.next && s.market.next[key]) || 0;
    const smart = person.smart || person.stats && person.stats.smart || 45;
    const right = Math.random() < (0.40 + smart / 250);
    const up = right ? shock >= 0 : shock < 0;
    const who = person.name || 'Someone';
    return { who, name: row.name, up, text: `${who} thinks ${row.name} will ${up ? 'rise' : 'fall'}.`, trusted: true, key };
}

function askMarketOpinion(key, s = state) {
    const tip = marketTip(key, s);
    return tip ? tip.text : 'Nobody has a view.';
}

function advisorMin(s = state) {
    const usd = investBook().advisorMinUSD || 150000;
    return typeof localWage === 'function' ? localWage(usd, s) : usd;
}

function hireAdvisor(s = state) {
    if (typeof ensureMoneyState === 'function') ensureMoneyState(s);
    if (s.advisor) return false;
    if (holdingValue(s) < advisorMin(s)) return false;
    const name = ADVISOR_NAMES[Math.floor(Math.random() * ADVISOR_NAMES.length)];
    s.advisor = { name, skill: 40 + Math.floor(Math.random() * 51), fee: investBook().advisorFee || 0.01 };
    if (typeof addLog === 'function') addLog(`Hired ${name} as a financial advisor.`);
    return true;
}

function fireAdvisor(s = state) {
    if (!s.advisor) return false;
    const name = s.advisor.name;
    s.advisor = null;
    if (typeof addLog === 'function') addLog(`Fired ${name}.`);
    return true;
}

function advisorYearFee(s = state) {
    if (!s.advisor) return 0;
    return Math.round(holdingValue(s) * (s.advisor.fee || 0.01));
}

function stepAdvisor(s = state) {
    ensureInvestState(s);
    if (!s.advisor) return;
    const fee = advisorYearFee(s);
    if (fee > 0 && typeof payBill === 'function') payBill(s, fee, `${s.advisor.name} advisor fee`);
    const skill = s.advisor.skill || 50;
    productCatalog(s).forEach(row => {
        const shock = (s.market.next && s.market.next[row.key]) || 0;
        const units = holdingUnits(s, row.key);
        const smart = Math.random() < skill / 100;
        if (units > 0 && shock < -0.05 && smart) sellUnits(row.key, units, s);
        if (shock > 0.06 && smart && (s.cash || 0) > marketPrice(s, row.key)) {
            const n = Math.min(maxBuyUnits(row.key, s), Math.max(1, Math.floor(maxBuyUnits(row.key, s) * 0.25)));
            if (n > 0) buyUnits(row.key, n, s);
        }
    });
}

function recordHistory(s, key, price) {
    if (!s.market.history) s.market.history = {};
    if (!Array.isArray(s.market.history[key])) s.market.history[key] = [];
    const last = s.market.history[key][s.market.history[key].length - 1];
    if (last && last.age === (s.age || 0)) last.price = price;
    else s.market.history[key].push({ age: s.age || 0, price });
    const cap = investBook().historyYears || 80;
    if (s.market.history[key].length > cap) s.market.history[key] = s.market.history[key].slice(-cap);
}

function stepPennyBoard(s = state) {
    const book = investBook();
    const graduateAt = localPx(book.pennyGraduatePrice || 8, s);
    const collapseShare = book.pennyCollapseShare || 0.15;
    (book.penny || []).forEach(st => {
        const key = `penny:${st.id}`;
        const px = marketPrice(s, key);
        const start = localPx(st.startPrice || 1, s);
        if (s.market.listed[st.id]) return;
        if (px >= graduateAt) {
            s.market.listed[st.id] = true;
            if (typeof addLog === 'function') addLog(`${st.name} graduated to the main stock list.`);
        } else if (px > 0 && px <= start * collapseShare) {
            if (holdingUnits(s, key) > 0) {
                delete s.holdings[key];
                if (typeof addLog === 'function') addLog(`${st.name} collapsed. The shares are gone.`);
            } else if (typeof addLog === 'function') {
                addLog(`${st.name} collapsed off the penny board.`);
            }
            s.market.prices[key] = Math.max(0.01, start * 0.4);
        }
    });
}

function writeYearReport(s = state) {
    const held = Object.keys(s.holdings || {}).map(key => {
        const row = productByKey(key, s);
        return { key, name: row ? row.name : key, change: lastYearChange(key, s), worth: holdingWorth(s, key) };
    }).filter(row => row.worth > 0);
    held.sort((a, b) => b.change - a.change);
    s.market.lastReport = {
        age: s.age || 0,
        worth: holdingValue(s),
        best: held[0] || null,
        worst: held.length ? held[held.length - 1] : null
    };
    if (held.length && typeof addLog === 'function') {
        const best = held[0];
        const worst = held[held.length - 1];
        addLog(`Investments now sit at ${fmtMoney(s.market.lastReport.worth)}. Best: ${best.name}. Worst: ${worst.name}.`);
    } else if (holdingValue(s) > 0 && typeof addLog === 'function') {
        addLog(`Investments now sit at ${fmtMoney(holdingValue(s))}.`);
    }
}

function stepInvestments(s = state) {
    if (typeof ensureMoneyState === 'function') ensureMoneyState(s);
    ensureInvestState(s);
    if (typeof investOpen === 'function' && !investOpen(s) && holdingValue(s) <= 0) {
        productCatalog(s).forEach(row => {
            const shock = s.market.next[row.key] != null ? s.market.next[row.key] : plannedShock(row, s);
            let next = (s.market.prices[row.key] || localPx(row.startPrice, s)) * (1 + shock);
            if (row.kind === 'crypto' || row.kind === 'penny') next = Math.max(0, next);
            else next = Math.max(localPx(row.startPrice, s) * 0.15, next);
            s.market.prices[row.key] = next;
            s.market.next[row.key] = plannedShock(row, s);
            recordHistory(s, row.key, next);
        });
        return;
    }
    const health = s.market.health;
    health.stocks = Math.max(5, Math.min(95, (health.stocks || 60) + Math.round((Math.random() - 0.48) * 18)));
    health.bonds = Math.max(10, Math.min(95, (health.bonds || 70) + Math.round((Math.random() - 0.48) * 12)));
    productCatalog(s).forEach(row => {
        const shock = s.market.next[row.key] != null ? s.market.next[row.key] : plannedShock(row, s);
        let next = (s.market.prices[row.key] || localPx(row.startPrice, s)) * (1 + shock);
        if (row.kind === 'crypto' || row.kind === 'penny') next = Math.max(0, next);
        else next = Math.max(localPx(row.startPrice, s) * 0.15, next);
        s.market.prices[row.key] = next;
        s.market.next[row.key] = plannedShock(row, s);
        recordHistory(s, row.key, next);
        if ((row.kind === 'crypto' || row.kind === 'penny') && next <= 0.0001 && holdingUnits(s, row.key) > 0) {
            delete s.holdings[row.key];
            if (typeof addLog === 'function') addLog(`${row.name} went to zero.`);
        }
    });
    stepPennyBoard(s);
    refreshMarketNews(s);
    writeYearReport(s);
    stepAdvisor(s);
}

function portfolioStats(s = state) {
    if (typeof ensureMoneyState === 'function') ensureMoneyState(s);
    const worth = holdingValue(s);
    const invested = s.market.invested || 0;
    const withdrawn = s.market.withdrawn || 0;
    const roi = invested > 0 ? ((worth + withdrawn - invested) / invested) : 0;
    return {
        worth,
        invested,
        withdrawn,
        roi,
        startedAge: s.market.startedAge,
        years: s.market.startedAge != null ? Math.max(0, (s.age || 0) - s.market.startedAge) : 0,
        report: s.market.lastReport || null
    };
}

function cryptoBoard(s = state) {
    ensureInvestState(s);
    const rows = productsInCategory('crypto', s).map(row => {
        const px = marketPrice(s, row.key);
        const start = localPx(row.startPrice, s);
        return {
            key: row.key,
            name: row.name,
            ticker: row.ticker,
            price: px,
            change: lastYearChange(row.key, s),
            cap: px * (start > 0 ? 1000000 * (row.startPrice || 1) : 1000000)
        };
    }).sort((a, b) => b.cap - a.cap);
    const rising = rows.filter(row => row.change > 0).length;
    const falling = rows.filter(row => row.change < 0).length;
    const best = rows.slice().sort((a, b) => b.change - a.change)[0] || null;
    const worst = rows.slice().sort((a, b) => a.change - b.change)[0] || null;
    return { rows, rising, falling, best, worst, mood: rising >= falling ? 'Bull' : 'Bear' };
}
