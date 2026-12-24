// Owned homes: listings, condition, mortgage or cash, renovate, sell, rent out.

function homeRules() {
    return typeof moneyRules === 'function' ? moneyRules() : {};
}

function ensureHomeState(s = state) {
    if (!s) return s;
    if (!Array.isArray(s.properties)) s.properties = [];
    if (typeof s.livePropertyId !== 'string') s.livePropertyId = s.livePropertyId || null;
    migrateOwnedHome(s);
    s.properties.forEach(p => syncPropertyValue(p, s));
    syncLivingHome(s);
    if (!Array.isArray(s.homeListings) || s.homeListingsAge !== s.age || s.homeListingsCity !== s.city || s.homeListingsMix !== '1.8.1' || s.homeListings.length < 12 || s.homeListings.length > 25) {
        refreshHomeListings(s);
    }
    return s;
}

function migrateOwnedHome(s) {
    if (s.housingType !== 'owned' || (s.properties && s.properties.length)) return;
    const kind = s.housingUnit || 'sfh';
    const price = s.homeValue || (typeof homePriceFor === 'function' ? homePriceFor(s, kind) : 250000);
    const prop = makeOwnedProperty(s, {
        kind,
        price,
        condition: 78,
        ageYears: 12,
        address: `${10 + ((s.age || 18) % 80)} ${(homeRules().streetNames || ['Oak'])[0]} Street`,
        haunted: 0
    });
    if (s.mortgage && s.mortgage.remaining > 0) prop.mortgage = Object.assign({}, s.mortgage);
    s.properties = [prop];
    s.livePropertyId = prop.id;
}

function makeOwnedProperty(s, spec) {
    const id = `home_${s.age || 0}_${Math.floor(Math.random() * 9000) + 1000}`;
    return {
        id,
        kind: spec.kind,
        address: spec.address,
        ageYears: spec.ageYears || 8,
        condition: spec.condition || 70,
        boughtFor: spec.price,
        baseValue: spec.price,
        value: spec.price,
        haunted: spec.haunted || 0,
        amenities: [],
        mortgage: null,
        rented: false,
        tenant: null,
        rentMonthly: 0,
        partyAge: null
    };
}

function propertyLabel(p) {
    const labels = homeRules().buyLabel || {};
    return labels[p.kind] || p.kind || 'Home';
}

function conditionFactor(condition) {
    return 0.55 + 0.45 * (Math.max(0, Math.min(100, condition || 0)) / 100);
}

function syncPropertyValue(p, s = state) {
    if (!p) return 0;
    const amenity = (p.amenities || []).reduce((sum, id) => {
        const row = (homeRules().amenities || []).find(a => a.id === id);
        return sum + (row ? row.valueShare || 0 : 0);
    }, 0);
    const haunt = p.haunted > 0 ? (1 - Math.min(0.35, p.haunted / 250)) : 1;
    p.value = Math.max(1, Math.round((p.baseValue || p.boughtFor || 1) * conditionFactor(p.condition) * (1 + amenity) * haunt));
    return p.value;
}

function propertyUpkeep(p) {
    const share = homeRules().homeUpkeepShare || 0.01;
    return Math.round((p.value || 0) * share);
}

function liveProperty(s = state) {
    ensureHomeState(s);
    return (s.properties || []).find(p => p.id === s.livePropertyId) || null;
}

function syncLivingHome(s = state) {
    const live = (s.properties || []).find(p => p.id === s.livePropertyId);
    if (s.housingType === 'owned' && live) {
        s.homeValue = live.value;
        s.housingUnit = live.kind;
        s.mortgage = live.mortgage && live.mortgage.remaining > 0 ? live.mortgage : null;
        if (!Array.isArray(s.assets)) s.assets = [];
        s.assets = s.assets.filter(a => !a || a.id !== 'home');
        s.assets.push({ id: 'home', name: `${live.address}`, value: live.value });
    } else if (s.housingType === 'owned' && !live && (s.properties || []).length) {
        const next = s.properties.find(p => !p.rented) || s.properties[0];
        s.livePropertyId = next.id;
        next.rented = false;
        next.tenant = null;
        s.homeValue = next.value;
        s.housingUnit = next.kind;
        s.mortgage = next.mortgage && next.mortgage.remaining > 0 ? next.mortgage : null;
    } else if (!(s.properties || []).length) {
        if (s.housingType === 'owned') {
            if ((s.age || 0) < 28) {
                s.movedOut = false;
                s.housingType = 'parents';
            } else {
                s.housingType = 'shelter';
                s.movedOut = true;
            }
            s.housingUnit = null;
        }
        s.homeValue = 0;
        s.mortgage = null;
        s.livePropertyId = null;
        if (Array.isArray(s.assets)) s.assets = s.assets.filter(a => !a || a.id !== 'home');
    }
}

function propertyYearBills(s = state) {
    ensureHomeState(s);
    let upkeep = 0;
    let mort = 0;
    let rentIn = 0;
    (s.properties || []).forEach(p => {
        upkeep += propertyUpkeep(p);
        if (p.mortgage && p.mortgage.remaining > 0) mort += p.mortgage.payment || 0;
        if (p.rented && p.tenant) rentIn += Math.round((p.rentMonthly || 0) * 12);
    });
    return { upkeep, mort, rentIn };
}

function houseRank(kind) {
    const ranks = homeRules().buyRank || { trailer: 1, condo: 2, townhome: 3, sfh: 4, villa: 5, manor: 6, estate: 7 };
    return ranks[kind] || 4;
}

function mortgageStanding(s = state) {
    if (typeof ensureBankState === 'function') ensureBankState(s);
    const rules = homeRules();
    const score = (s && s.creditScore) || rules.creditStart || 500;
    const standing = typeof creditLabel === 'function' ? creditLabel(score) : 'Fair';
    const floor = rules.mortgageCreditFloor || 400;
    const table = rules.downByStanding || { Poor: 0.25, Fair: 0.18, Good: 0.10, 'Very good': 0.05, Excellent: 0 };
    const minDownShare = table[standing] != null ? table[standing] : (rules.downPaymentShare || 0.2);
    let rate = (rules.mortgageRate || {})[(s && s.country) || 'USA'] || 0.065;
    rate += Math.max(0, 670 - score) * 0.000035;
    rate -= Math.max(0, score - 740) * 0.000018;
    rate = Math.round(Math.max(0.012, rate) * 1000) / 1000;
    if (score < floor) {
        return { ok: false, score, standing, minDownShare: 0.25, rate, reason: 'Credit is too low for a home loan' };
    }
    if (s && s.bankruptUsed && (s.brokeYears || 0) > 0) {
        return { ok: false, score, standing, minDownShare, rate, reason: 'The bank will not lend right now' };
    }
    return { ok: true, score, standing, minDownShare, rate, reason: '' };
}

function listingReachPrice(s = state) {
    const purse = purseOf(s);
    const stand = mortgageStanding(s);
    const income = Math.max((s && s.salary) || 0, (s && s.lastPay) || 0);
    const trailer = typeof homePriceFor === 'function' ? homePriceFor(s, 'trailer') : 70000;
    let reach = purse;
    if (stand.ok) {
        if (stand.minDownShare <= 0.001) {
            const book = typeof homePriceFor === 'function' ? homePriceFor(s, 'sfh') : 250000;
            reach = Math.max(reach, income > 0 ? Math.min(book * 1.35, income * 8) : book * 0.32);
        } else {
            reach = Math.max(reach, purse / stand.minDownShare);
        }
    }
    if (income > 0) reach = Math.max(reach, income * 3.2);
    return Math.max(reach, trailer * 0.85);
}

function makeHomeListing(s, kind, broker, n, band) {
    const rules = homeRules();
    const streets = rules.streetNames || ['Oak'];
    const book = typeof homePriceFor === 'function' ? homePriceFor(s, kind) : 250000;
    const condition = band === 'aspire'
        ? 62 + Math.floor(Math.random() * 36)
        : 38 + Math.floor(Math.random() * 58);
    const ageYears = band === 'aspire' ? 1 + Math.floor(Math.random() * 28) : 2 + Math.floor(Math.random() * 70);
    const haunted = band === 'aspire' ? 0 : (Math.random() < (rules.hauntedChance || 0.08) ? 20 + Math.floor(Math.random() * 60) : 0);
    const bump = band === 'aspire' ? (1.04 + Math.random() * 0.18) : (0.90 + Math.random() * 0.16);
    const price = Math.round(book * conditionFactor(condition) * (haunted ? 0.82 : 1) * bump);
    return {
        id: `list_${s.age || 0}_${n}_${Math.floor(Math.random() * 9000) + 1000}`,
        broker,
        kind,
        rank: houseRank(kind),
        band,
        address: `${12 + Math.floor(Math.random() * 180)} ${streets[Math.floor(Math.random() * streets.length)]} Street`,
        ageYears,
        condition,
        price,
        haunted,
        artSeed: Math.floor(Math.random() * 1000),
        monthly: Math.round(price * (rules.homeUpkeepShare || 0.01) / 12)
    };
}

function pricedHomeKinds(kinds, s) {
    return kinds.map(kind => ({
        kind,
        book: typeof homePriceFor === 'function' ? homePriceFor(s, kind) : 250000
    })).sort((a, b) => a.book - b.book);
}

function pickKindForBand(kinds, s, reach, band, n) {
    const priced = pricedHomeKinds(kinds, s);
    const floor = priced[0] ? priced[0].book : reach;
    const relevantPool = priced.filter(row => row.book <= Math.max(reach * 1.35, floor * 1.15));
    const rel = relevantPool.length ? relevantPool : priced.slice(0, Math.min(2, priced.length));
    const topRel = rel[rel.length - 1] ? rel[rel.length - 1].book : floor;
    const aspirePool = priced.filter(row => row.book > topRel);
    const asp = aspirePool.length ? aspirePool : priced.slice(-Math.min(2, priced.length));
    const use = band === 'aspire' ? asp : rel;
    return use[Math.abs(n || 0) % use.length].kind;
}

function refreshHomeListings(s = state) {
    const rules = homeRules();
    const brokers = rules.brokerNames || ['Harbor Realty', 'City Homes'];
    const kinds = Object.keys(rules.buyFactor || { condo: 1, townhome: 1, sfh: 1 });
    const minN = rules.listingMin || 12;
    const maxN = rules.listingMax || 25;
    const count = minN + Math.floor(Math.random() * (maxN - minN + 1));
    const shareMin = rules.relevantShareMin ?? 0.50;
    const shareMax = rules.relevantShareMax ?? 0.70;
    const relShare = shareMin + Math.random() * (shareMax - shareMin);
    const relCount = Math.max(1, Math.min(count - 1, Math.round(count * relShare)));
    const aspCount = count - relCount;
    const reach = listingReachPrice(s);
    const listings = [];
    for (let i = 0; i < relCount; i++) {
        const kind = pickKindForBand(kinds, s, reach, 'relevant', i);
        listings.push(makeHomeListing(s, kind, brokers[i % brokers.length], i, 'relevant'));
    }
    for (let i = 0; i < aspCount; i++) {
        const kind = pickKindForBand(kinds, s, reach, 'aspire', i);
        listings.push(makeHomeListing(s, kind, brokers[(relCount + i) % brokers.length], relCount + i, 'aspire'));
    }
    listings.sort((a, b) => a.price - b.price);
    s.homeListings = listings;
    s.homeListingsAge = s.age;
    s.homeListingsCity = s.city;
    s.homeListingsMix = '1.8.1';
    s.homeListingsReach = reach;
    return listings;
}

function listingMortgage(s, listing, downShare) {
    const stand = mortgageStanding(s);
    const minShare = stand.minDownShare;
    const share = Math.max(minShare, Math.min(0.95, downShare != null ? downShare : minShare));
    const down = Math.round(listing.price * share);
    let rate = stand.rate;
    rate += Math.max(0, 80 - (listing.condition || 70)) * 0.0004;
    rate = Math.round(rate * 1000) / 1000;
    const years = homeRules().mortgageYears || 25;
    const financed = Math.max(0, listing.price - down);
    const payment = typeof loanPayment === 'function' ? loanPayment(financed, rate, years) : Math.round(financed / years);
    return { down, downShare: share, minDownShare: minShare, rate, years, payment, financed, standing: stand };
}

function purseOf(s) {
    return (s.cash || 0) + (s.savings || 0);
}

function takePurse(s, amount) {
    let need = Math.max(0, Math.round(amount || 0));
    const fromCash = Math.min(s.cash || 0, need);
    s.cash -= fromCash;
    need -= fromCash;
    if (need > 0) s.savings = Math.max(0, (s.savings || 0) - need);
    return need <= 0;
}

function canBuyListing(s, listing, opts) {
    if (!listing) return { ok: false, reason: 'Gone' };
    const cashBuy = !!(opts && opts.cash);
    const live = !opts || opts.live !== false;
    const mort = listingMortgage(s, listing, opts && opts.downShare);
    if (!cashBuy && mort.standing && !mort.standing.ok) {
        return { ok: false, reason: mort.standing.reason, need: mort.down, mort };
    }
    const need = cashBuy ? listing.price : mort.down;
    if (purseOf(s) < need) return { ok: false, reason: cashBuy ? `Need ${fmtMoney(listing.price)} cash` : `Need ${fmtMoney(mort.down)} down`, need, mort };
    const fake = JSON.parse(JSON.stringify(s));
    fake.properties = fake.properties || [];
    const prop = makeOwnedProperty(fake, listing);
    prop.boughtFor = listing.price;
    prop.baseValue = listing.price / conditionFactor(listing.condition);
    if (!cashBuy) prop.mortgage = { remaining: mort.financed, payment: mort.payment, rate: mort.rate, yearsLeft: mort.years };
    fake.properties.push(prop);
    if (live) {
        fake.movedOut = true;
        fake.housingType = 'owned';
        fake.livePropertyId = prop.id;
        fake.housingUnit = listing.kind;
    }
    const quote = typeof yearQuote === 'function' ? yearQuote(fake) : { leftover: 1 };
    if (quote.leftover <= 0) return { ok: false, reason: 'The year cannot carry this', need, mort, leftover: quote.leftover };
    return { ok: true, reason: '', need, mort, leftover: quote.leftover };
}

function buyListing(listingId, opts, s = state) {
    if (typeof homesOpen === 'function' && !homesOpen(s)) return false;
    if (typeof ensureMoneyState === 'function') ensureMoneyState(s);
    ensureHomeState(s);
    const listing = (s.homeListings || []).find(row => row.id === listingId);
    const check = canBuyListing(s, listing, opts || {});
    if (!check.ok) return false;
    if (!takePurse(s, check.need)) return false;
    const prop = makeOwnedProperty(s, listing);
    prop.boughtFor = listing.price;
    prop.baseValue = listing.price / conditionFactor(listing.condition);
    prop.condition = listing.condition;
    prop.haunted = listing.haunted || 0;
    if (!(opts && opts.cash)) {
        prop.mortgage = { remaining: check.mort.financed, payment: check.mort.payment, rate: check.mort.rate, yearsLeft: check.mort.years, down: check.need };
    }
    syncPropertyValue(prop, s);
    s.properties.push(prop);
    s.homeListings = (s.homeListings || []).filter(row => row.id !== listingId);
    const live = !opts || opts.live !== false;
    if (live) {
        if (s.livePropertyId) {
            const prev = s.properties.find(p => p.id === s.livePropertyId);
            if (prev && prev.id !== prop.id) {
                prev.rented = false;
            }
        }
        s.movedOut = true;
        s.housingType = 'owned';
        s.livePropertyId = prop.id;
        s.housingUnit = prop.kind;
        s.missedRentYears = 0;
    }
    syncLivingHome(s);
    const how = opts && opts.cash ? 'cash' : `mortgage, down ${fmtMoney(check.need)}`;
    if (typeof addLog === 'function') addLog(`Bought ${listing.address} (${propertyLabel(prop)}) for ${fmtMoney(listing.price)} with ${how}.`);
    return true;
}

function liveInProperty(id, s = state) {
    ensureHomeState(s);
    const prop = (s.properties || []).find(p => p.id === id);
    if (!prop) return false;
    if (prop.rented) {
        prop.rented = false;
        prop.tenant = null;
        if (typeof addLog === 'function') addLog(`The tenant left ${prop.address} so you could move in.`);
    }
    s.movedOut = true;
    s.housingType = 'owned';
    s.livePropertyId = prop.id;
    syncLivingHome(s);
    if (typeof addLog === 'function') addLog(`Moved into ${prop.address}.`);
    return true;
}

function renovateCost(p, s = state) {
    const missing = Math.max(0, 100 - (p.condition || 0));
    const share = homeRules().renovateShare || 0.10;
    return Math.max(1, Math.round((p.value || 0) * share * (missing / 100) * (missing > 40 ? 1.25 : 1)));
}

function renovateProperty(id, s = state) {
    ensureHomeState(s);
    const prop = (s.properties || []).find(p => p.id === id);
    if (!prop) return false;
    const cost = renovateCost(prop, s);
    if (purseOf(s) < cost) return false;
    takePurse(s, cost);
    prop.condition = Math.min(100, (prop.condition || 0) + 28);
    prop.baseValue = Math.round((prop.baseValue || prop.value) * 1.03);
    if (prop.mortgage && prop.mortgage.remaining > 0) {
        prop.mortgage.rate = Math.round(((prop.mortgage.rate || 0.06) + 0.004) * 1000) / 1000;
        const years = Math.max(1, prop.mortgage.yearsLeft || 1);
        prop.mortgage.payment = typeof loanPayment === 'function' ? loanPayment(prop.mortgage.remaining, prop.mortgage.rate, years) : prop.mortgage.payment;
    }
    syncPropertyValue(prop, s);
    syncLivingHome(s);
    if (typeof addLog === 'function') addLog(`Renovated ${prop.address} for ${fmtMoney(cost)}. Condition ${Math.round(prop.condition)}.`);
    return true;
}

function addAmenity(id, amenityId, s = state) {
    ensureHomeState(s);
    const prop = (s.properties || []).find(p => p.id === id);
    const row = (homeRules().amenities || []).find(a => a.id === amenityId);
    if (!prop || !row) return false;
    if ((prop.amenities || []).indexOf(amenityId) >= 0) return false;
    if (prop.rented) return false;
    const cost = typeof localWage === 'function' ? localWage(row.costUSD, s) : row.costUSD;
    if (purseOf(s) < cost) return false;
    takePurse(s, cost);
    prop.amenities = prop.amenities || [];
    prop.amenities.push(amenityId);
    syncPropertyValue(prop, s);
    syncLivingHome(s);
    if (typeof addLog === 'function') addLog(`Added a ${row.name} at ${prop.address} for ${fmtMoney(cost)}.`);
    return true;
}

function rentOutProperty(id, s = state) {
    ensureHomeState(s);
    const prop = (s.properties || []).find(p => p.id === id);
    if (!prop || prop.rented) return false;
    if (s.livePropertyId === prop.id && s.housingType === 'owned') return false;
    const monthly = typeof monthlyRent === 'function' ? monthlyRent(s, prop.kind === 'trailer' ? 'studio' : ((prop.kind === 'manor' || prop.kind === 'estate' || prop.kind === 'villa') ? '2b2b' : '1b1b')) : Math.round((prop.value || 0) * 0.005);
    prop.rented = true;
    prop.rentMonthly = Math.round(monthly * (0.85 + (prop.condition || 50) / 400));
    prop.tenant = { name: ['Sam', 'Riley', 'Noor', 'Chris', 'Asha'][Math.floor(Math.random() * 5)], satisfaction: 55 + Math.round((prop.condition || 50) / 4) };
    if (typeof addLog === 'function') addLog(`Rented ${prop.address} to ${prop.tenant.name} for ${fmtMoney(prop.rentMonthly)}/mo.`);
    return true;
}

function stopRentOut(id, s = state) {
    ensureHomeState(s);
    const prop = (s.properties || []).find(p => p.id === id);
    if (!prop || !prop.rented) return false;
    prop.rented = false;
    prop.tenant = null;
    if (typeof addLog === 'function') addLog(`Stopped renting ${prop.address}.`);
    return true;
}

function maintainProperty(id, s = state) {
    ensureHomeState(s);
    const prop = (s.properties || []).find(p => p.id === id);
    if (!prop) return false;
    const cost = Math.max(1, Math.round(propertyUpkeep(prop) * 0.35));
    if (purseOf(s) < cost) return false;
    takePurse(s, cost);
    prop.condition = Math.min(100, (prop.condition || 0) + 8);
    if (prop.tenant) prop.tenant.satisfaction = Math.min(100, (prop.tenant.satisfaction || 50) + 10);
    syncPropertyValue(prop, s);
    if (typeof addLog === 'function') addLog(`Maintained ${prop.address} for ${fmtMoney(cost)}.`);
    return true;
}

function sellProperty(id, listPrice, s = state) {
    ensureHomeState(s);
    const prop = (s.properties || []).find(p => p.id === id);
    if (!prop) return { ok: false, text: 'No house' };
    const ask = Math.max(1, Math.round(listPrice || prop.value));
    const cond = prop.condition || 50;
    const over = ask / Math.max(1, prop.value);
    let chance = 0.72 + (cond - 50) / 200 - Math.max(0, over - 1) * 0.8;
    if (prop.haunted) chance -= 0.15;
    if (typeof karmaLuckSwing === 'function') chance += karmaLuckSwing() / 200;
    const roll = Math.random();
    if (roll > chance + 0.18) {
        if (typeof addLog === 'function') addLog(`No buyer for ${prop.address} at ${fmtMoney(ask)}.`);
        return { ok: false, text: 'No buyer' };
    }
    const paid = roll > chance ? Math.round(ask * (0.86 + Math.random() * 0.10)) : ask;
    const mort = prop.mortgage && prop.mortgage.remaining ? prop.mortgage.remaining : 0;
    const net = paid - mort;
    s.cash = (s.cash || 0) + Math.max(0, net);
    if (net < 0) s.debt = (s.debt || 0) + Math.abs(net);
    const profit = paid - (prop.boughtFor || paid);
    removeProperty(id, s, 'Sold');
    if (typeof addLog === 'function') addLog(`Sold ${prop.address} for ${fmtMoney(paid)}. ${profit >= 0 ? 'Made' : 'Lost'} ${fmtMoney(Math.abs(profit))}.`);
    return { ok: true, paid, profit, text: `Sold for ${fmtMoney(paid)}` };
}

function removeProperty(id, s = state, verb) {
    ensureHomeState(s);
    const prop = (s.properties || []).find(p => p.id === id);
    s.properties = (s.properties || []).filter(p => p.id !== id);
    if (s.livePropertyId === id) s.livePropertyId = null;
    syncLivingHome(s);
    return prop;
}

function hostHouseParty(id, s = state) {
    ensureHomeState(s);
    const prop = (s.properties || []).find(p => p.id === id);
    if (!prop || prop.rented) return false;
    if (prop.partyAge === s.age) return false;
    const cost = typeof localWage === 'function' ? localWage(homeRules().partyCostUSD || 400, s) : 400;
    if ((s.cash || 0) < cost) return false;
    s.cash -= cost;
    prop.partyAge = s.age;
    if (typeof modStat === 'function') modStat('happy', 5, { silentToast: true, bypassCap: true });
    if (Math.random() < 0.12) {
        if (typeof writeStress === 'function') writeStress(4, s);
        if (typeof addLog === 'function') addLog(`A neighbor called in a noise complaint after the party at ${prop.address}.`);
    } else if (typeof addLog === 'function') {
        addLog(`Hosted a house party at ${prop.address}.`);
    }
    return true;
}

function payExtraOnProperty(id, amount, s = state) {
    ensureHomeState(s);
    const prop = (s.properties || []).find(p => p.id === id);
    if (!prop || !prop.mortgage || !(prop.mortgage.remaining > 0)) return false;
    const n = Math.max(0, Math.min(s.cash || 0, prop.mortgage.remaining, Math.round(amount || 0)));
    if (!n) return false;
    s.cash -= n;
    prop.mortgage.remaining -= n;
    if (prop.mortgage.remaining <= 0) {
        prop.mortgage.remaining = 0;
        if (typeof addLog === 'function') addLog(`The mortgage on ${prop.address} is paid off.`);
    }
    syncLivingHome(s);
    return true;
}

function stepProperties(s = state) {
    ensureHomeState(s);
    if (!(s.properties || []).length) return;
    const decay = homeRules().conditionDecay || 6;
    const grow = homeRules().homeAppreciate || 0.03;
    (s.properties || []).forEach(p => {
        p.ageYears = (p.ageYears || 0) + 1;
        const slip = decay + (p.haunted ? 2 : 0) + (p.rented ? 1 : 0) - ((p.amenities || []).length ? 1 : 0);
        p.condition = Math.max(0, (p.condition || 0) - slip);
        p.baseValue = Math.round((p.baseValue || p.value) * (1 + grow + ((p.condition || 0) - 50) / 2000));
        syncPropertyValue(p, s);
        if (typeof payBill === 'function') payBill(s, propertyUpkeep(p), `${p.address} upkeep`);
        if (p.mortgage && p.mortgage.remaining > 0) {
            if (typeof payBill === 'function') payBill(s, p.mortgage.payment || 0, `${p.address} mortgage`);
            if (typeof amortize === 'function') amortize(p.mortgage);
        }
        if (p.rented && p.tenant) {
            if ((p.condition || 0) < 25 || Math.random() < 0.08) {
                if (typeof addLog === 'function') addLog(`${p.tenant.name} left ${p.address}.`);
                p.rented = false;
                p.tenant = null;
            } else {
                const rent = Math.round((p.rentMonthly || 0) * 12);
                s.cash = (s.cash || 0) + rent;
                p.tenant.satisfaction = Math.max(10, Math.min(100, (p.tenant.satisfaction || 50) + Math.round(((p.condition || 50) - 55) / 8)));
                if (typeof addLog === 'function') addLog(`${p.tenant.name} paid ${fmtMoney(rent)} rent for ${p.address}.`);
            }
        }
        if (s.livePropertyId === p.id && (p.condition || 0) < 30) {
            if (typeof modStat === 'function') modStat('happy', -3, { silentToast: true, bypassCap: true });
        }
        if (p.haunted && Math.random() < 0.25 && typeof addLog === 'function') {
            addLog(`Something moved in ${p.address} after midnight.`);
        }
    });
    syncLivingHome(s);
}

function propertyEquity(s = state) {
    ensureHomeState(s);
    return (s.properties || []).reduce((sum, p) => {
        const mort = p.mortgage && p.mortgage.remaining ? p.mortgage.remaining : 0;
        return sum + (p.value || 0) - mort;
    }, 0);
}
