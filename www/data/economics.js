// Offline copy of content/economics.json. Prices live here. The year tick only multiplies them.
// Monthly 1b1b rent = country base × state × city. Other units scale from that.
// Living follows the place you rent or own. Inflation stays off.
// Income tax walks country bands, then the state, then the city.
const ECONOMICS_FALLBACK = {
    adultAge: 18,
    defaultTaxRate: 0.15,
    shortfallHappy: -4,
    rentMonths: 12,
    livingShareOfRent: 0.42,
    taxBrackets: {
        USA: [{ upTo: 15000, rate: 0 }, { upTo: 50000, rate: 0.12 }, { upTo: 100000, rate: 0.22 }, { upTo: 200000, rate: 0.24 }, { upTo: null, rate: 0.32 }],
        India: [{ upTo: 700000, rate: 0 }, { upTo: 1000000, rate: 0.1 }, { upTo: 1200000, rate: 0.15 }, { upTo: 1500000, rate: 0.2 }, { upTo: null, rate: 0.3 }],
        UK: [{ upTo: 12570, rate: 0 }, { upTo: 50270, rate: 0.2 }, { upTo: 125140, rate: 0.4 }, { upTo: null, rate: 0.45 }],
        Dubai: [{ upTo: null, rate: 0 }],
        Canada: [{ upTo: 55867, rate: 0.15 }, { upTo: 111733, rate: 0.205 }, { upTo: 154906, rate: 0.26 }, { upTo: 220000, rate: 0.29 }, { upTo: null, rate: 0.33 }],
        Germany: [{ upTo: 11604, rate: 0 }, { upTo: 17005, rate: 0.14 }, { upTo: 66761, rate: 0.24 }, { upTo: 277825, rate: 0.42 }, { upTo: null, rate: 0.45 }],
        Japan: [{ upTo: 1950000, rate: 0.05 }, { upTo: 3300000, rate: 0.1 }, { upTo: 6950000, rate: 0.2 }, { upTo: 18000000, rate: 0.33 }, { upTo: null, rate: 0.4 }],
        Australia: [{ upTo: 18200, rate: 0 }, { upTo: 45000, rate: 0.16 }, { upTo: 135000, rate: 0.3 }, { upTo: 190000, rate: 0.37 }, { upTo: null, rate: 0.45 }]
    },
    stateTax: {
        USA: {
            California: { brackets: [{ upTo: 10000, rate: 0.01 }, { upTo: 25000, rate: 0.02 }, { upTo: 70000, rate: 0.04 }, { upTo: 350000, rate: 0.093 }, { upTo: null, rate: 0.123 }] },
            'New York': { brackets: [{ upTo: 8500, rate: 0.04 }, { upTo: 80000, rate: 0.055 }, { upTo: 215000, rate: 0.06 }, { upTo: null, rate: 0.0685 }] },
            Massachusetts: { brackets: [{ upTo: null, rate: 0.05 }] },
            Maryland: { brackets: [{ upTo: 3000, rate: 0.02 }, { upTo: 100000, rate: 0.0475 }, { upTo: null, rate: 0.0575 }] },
            Illinois: { brackets: [{ upTo: null, rate: 0.0495 }] },
            Colorado: { brackets: [{ upTo: null, rate: 0.044 }] },
            Pennsylvania: { brackets: [{ upTo: null, rate: 0.0307 }] },
            Georgia: { brackets: [{ upTo: null, rate: 0.0539 }] },
            Arizona: { brackets: [{ upTo: null, rate: 0.025 }] },
            Missouri: { brackets: [{ upTo: 1200, rate: 0 }, { upTo: null, rate: 0.048 }] },
            Texas: { brackets: [{ upTo: null, rate: 0 }] },
            Florida: { brackets: [{ upTo: null, rate: 0 }] },
            Washington: { brackets: [{ upTo: null, rate: 0 }] }
        },
        UK: {
            Scotland: { replacesCountry: true, brackets: [{ upTo: 12570, rate: 0 }, { upTo: 43662, rate: 0.2 }, { upTo: 75000, rate: 0.42 }, { upTo: 125140, rate: 0.45 }, { upTo: null, rate: 0.48 }] }
        },
        Canada: {
            Ontario: { brackets: [{ upTo: 51446, rate: 0.0505 }, { upTo: 102894, rate: 0.0915 }, { upTo: 150000, rate: 0.1116 }, { upTo: 220000, rate: 0.1216 }, { upTo: null, rate: 0.1316 }] },
            'British Columbia': { brackets: [{ upTo: 47937, rate: 0.0506 }, { upTo: 95875, rate: 0.077 }, { upTo: 133664, rate: 0.105 }, { upTo: 181232, rate: 0.147 }, { upTo: null, rate: 0.168 }] },
            Alberta: { brackets: [{ upTo: null, rate: 0.1 }] },
            Quebec: { federalFactor: 0.835, brackets: [{ upTo: 51780, rate: 0.14 }, { upTo: 103545, rate: 0.19 }, { upTo: 126000, rate: 0.24 }, { upTo: null, rate: 0.2575 }] }
        }
    },
    stateTaxDefault: {
        Japan: { brackets: [{ upTo: 450000, rate: 0 }, { upTo: null, rate: 0.04 }] }
    },
    cityTax: {
        'New York': { brackets: [{ upTo: 50000, rate: 0.03078 }, { upTo: 500000, rate: 0.03762 }, { upTo: null, rate: 0.03876 }] },
        Philadelphia: { brackets: [{ upTo: null, rate: 0.0375 }] },
        Bethesda: { brackets: [{ upTo: null, rate: 0.032 }] }
    },
    cityTaxDefault: {
        Japan: [{ upTo: 450000, rate: 0 }, { upTo: null, rate: 0.06 }]
    },
    baseMonthlyRent: {
        USA: 1387, India: 20455, UK: 1146, Dubai: 6213,
        Canada: 1251, Germany: 1191, Japan: 132358, Australia: 1930
    },
    lifestyleOrder: ['basic', 'simple', 'modest', 'comfortable', 'high'],
    lifestyleFactor: { basic: 0.78, simple: 0.9, modest: 1, comfortable: 1.18, high: 1.38 },
    lifestyleLabel: { basic: 'Basic', simple: 'Simple', modest: 'Modest', comfortable: 'Comfortable', high: 'High' },
    livingShare: { basic: 0.30, simple: 0.36, modest: 0.42, comfortable: 0.52, high: 0.64 },
    livingCityBase: 0.70,
    livingCityPlace: 0.30,
    stayHomeShare: 0.45,
    shelterLivingShare: 0.35,
    earnLifestyleUSD: { simple: 18000, modest: 32000, comfortable: 42000, high: 90000 },
    inflationOn: false,
    bankMinAge: 16,
    investMinAge: 18,
    homesMinAge: 18,
    checkingName: 'Checking',
    autoSaveShares: [0, 0.10, 0.25, 0.50],
    autoSaveReserveShare: 0.20,
    depositMonths: 2,
    startCashMonths: 3,
    homeBookUSD: 250000,
    downPaymentShare: 0.20,
    downByStanding: { Poor: 0.25, Fair: 0.18, Good: 0.10, 'Very good': 0.05, Excellent: 0 },
    mortgageCreditFloor: 400,
    listingMin: 12,
    listingMax: 25,
    relevantShareMin: 0.50,
    relevantShareMax: 0.70,
    mortgageYears: 25,
    homeUpkeepShare: 0.010,
    teenJobShare: 0.28,
    teenJobMinAge: 16,
    pensionAge: 65,
    pensionShare: 0.40,
    pensionYears: 20,
    studentRate: 0.05,
    studentYears: 10,
    debtCapYears: 2,
    unitFactor: { room_2b2b: 0.48, studio: 0.82, '1b1b': 1, '2b2b': 1.42 },
    unitLabel: { room_2b2b: 'Room in a 2b2b', studio: 'Studio', '1b1b': '1b1b', '2b2b': '2b2b' },
    buyFactor: { trailer: 0.28, condo: 0.72, townhome: 0.88, sfh: 1, villa: 1.55, manor: 2.4, estate: 3.8 },
    buyLabel: { trailer: 'Trailer', condo: 'Condo', townhome: 'Townhome', sfh: 'Single family', villa: 'Villa', manor: 'Manor', estate: 'Estate' },
    buyRank: { trailer: 1, condo: 2, townhome: 3, sfh: 4, villa: 5, manor: 6, estate: 7 },
    mortgageRate: { USA: 0.065, India: 0.085, UK: 0.055, Dubai: 0.045, Canada: 0.055, Germany: 0.040, Japan: 0.015, Australia: 0.060 },
    loanMinAge: 18,
    loanCapUSD: 100000,
    loanYears: 5,
    loanRateBase: 0.20,
    loanRateFloor: 0.12,
    creditStart: 500,
    homeAppreciate: 0.03,
    conditionDecay: 6,
    renovateShare: 0.10,
    hauntedChance: 0.08,
    brokerNames: ['Harbor Realty', 'City Homes', 'Park and Key'],
    streetNames: ['Oak', 'Maple', 'Pine', 'River', 'King', 'Queen', 'Market', 'Harbor', 'Lake', 'Hill', 'Park', 'Station'],
    amenities: [
        { id: 'patio', name: 'Patio', costUSD: 14000, valueShare: 0.04 },
        { id: 'gym', name: 'Gym', costUSD: 15000, valueShare: 0.03 },
        { id: 'hottub', name: 'Hot tub', costUSD: 8000, valueShare: 0.02 },
        { id: 'pool', name: 'Pool', costUSD: 52000, valueShare: 0.05 }
    ],
    partyCostUSD: 400,
    bankProducts: {
        USA: { liquidName: 'HYSA', liquidRate: 0.032, lockedName: 'HYSA', lockedRate: 0.032 },
        India: { liquidName: 'FD', liquidRate: 0.065, lockedName: 'FD', lockedRate: 0.065 },
        UK: { liquidName: 'Savings', liquidRate: 0.028, lockedName: 'Savings', lockedRate: 0.028 },
        Dubai: { liquidName: 'Savings', liquidRate: 0.025, lockedName: 'Savings', lockedRate: 0.025 },
        Canada: { liquidName: 'Savings', liquidRate: 0.030, lockedName: 'Savings', lockedRate: 0.030 },
        Germany: { liquidName: 'Savings', liquidRate: 0.022, lockedName: 'Savings', lockedRate: 0.022 },
        Japan: { liquidName: 'Savings', liquidRate: 0.008, lockedName: 'Savings', lockedRate: 0.008 },
        Australia: { liquidName: 'Savings', liquidRate: 0.030, lockedName: 'Savings', lockedRate: 0.030 }
    },
    stateFactor: {
        USA: { 'New York': 1.35, California: 1.25, Massachusetts: 1.2, Washington: 1.15, Maryland: 1.15, Illinois: 1.05, Colorado: 1.05, Florida: 1.05, Pennsylvania: 1, Texas: 0.95, Georgia: 0.95, Arizona: 0.9, Missouri: 0.85 },
        India: { Maharashtra: 1.3, Delhi: 1.2, Karnataka: 1.15, Telangana: 1, 'Tamil Nadu': 1, Gujarat: 0.95, Kerala: 0.9, 'West Bengal': 0.85, Rajasthan: 0.8, Bihar: 0.7 },
        UK: { England: 1.05, Scotland: 0.95 },
        Dubai: { Dubai: 1.1 },
        Canada: { 'British Columbia': 1.2, Ontario: 1.1, Alberta: 1, Quebec: 0.95 },
        Germany: { Bavaria: 1.15, Hesse: 1.1, Berlin: 1.05, Hamburg: 1.05, 'North Rhine-Westphalia': 0.95 },
        Japan: { Tokyo: 1.25, Kanagawa: 1.1, Kyoto: 1.05, Osaka: 1.05, Aichi: 1 },
        Australia: { 'New South Wales': 1.15, Victoria: 1.1, 'Western Australia': 1, Queensland: 0.95, 'South Australia': 0.85 }
    },
    cityState: {
        'New York': 'New York', 'Los Angeles': 'California', 'San Diego': 'California', 'San Jose': 'California', 'San Francisco': 'California',
        Chicago: 'Illinois', Houston: 'Texas', 'San Antonio': 'Texas', Dallas: 'Texas', Austin: 'Texas', Phoenix: 'Arizona', Philadelphia: 'Pennsylvania',
        Seattle: 'Washington', Denver: 'Colorado', Boston: 'Massachusetts', Miami: 'Florida', Atlanta: 'Georgia', Bethesda: 'Maryland', 'St. Louis': 'Missouri',
        Mumbai: 'Maharashtra', 'Navi Mumbai': 'Maharashtra', Pune: 'Maharashtra', Delhi: 'Delhi', Bengaluru: 'Karnataka', Hyderabad: 'Telangana',
        Chennai: 'Tamil Nadu', Ahmedabad: 'Gujarat', Kochi: 'Kerala', Kolkata: 'West Bengal', Jaipur: 'Rajasthan', Patna: 'Bihar',
        London: 'England', Birmingham: 'England', Manchester: 'England', Liverpool: 'England', Bristol: 'England', Leeds: 'England', Glasgow: 'Scotland', Edinburgh: 'Scotland',
        'Downtown Dubai': 'Dubai', 'Dubai Marina': 'Dubai', 'Palm Jumeirah': 'Dubai', 'Business Bay': 'Dubai', Deira: 'Dubai', Jumeirah: 'Dubai', DIFC: 'Dubai',
        Toronto: 'Ontario', Ottawa: 'Ontario', Vancouver: 'British Columbia', Montreal: 'Quebec', Calgary: 'Alberta',
        Munich: 'Bavaria', Frankfurt: 'Hesse', Berlin: 'Berlin', Hamburg: 'Hamburg', Cologne: 'North Rhine-Westphalia',
        Tokyo: 'Tokyo', Yokohama: 'Kanagawa', Kyoto: 'Kyoto', Osaka: 'Osaka', Nagoya: 'Aichi',
        Sydney: 'New South Wales', Melbourne: 'Victoria', Perth: 'Western Australia', Brisbane: 'Queensland', Adelaide: 'South Australia'
    },
    cityFactor: {
        'New York': 1.4, 'Los Angeles': 1.3, 'San Francisco': 1.5, 'San Jose': 1.45, Boston: 1.3, Seattle: 1.25, 'San Diego': 1.2, Miami: 1.2, Bethesda: 1.2,
        Chicago: 1.1, Denver: 1.1, Austin: 1.08, Philadelphia: 1.05, Dallas: 1, Atlanta: 1, Houston: 0.9, Phoenix: 0.88, 'San Antonio': 0.82, 'St. Louis': 0.8,
        Mumbai: 1.4, Delhi: 1.25, Bengaluru: 1.2, 'Navi Mumbai': 1.2, Pune: 1.1, Hyderabad: 1.05, Chennai: 1.05, Ahmedabad: 0.95, Kochi: 0.85, Kolkata: 0.8, Jaipur: 0.75, Patna: 0.75,
        London: 1.45, Bristol: 1, Manchester: 0.95, Edinburgh: 1.05, Birmingham: 0.9, Glasgow: 0.9, Leeds: 0.85, Liverpool: 0.85,
        DIFC: 1.45, 'Palm Jumeirah': 1.5, 'Downtown Dubai': 1.4, 'Business Bay': 1.3, 'Dubai Marina': 1.25, Jumeirah: 1.2, Deira: 0.8,
        Vancouver: 1.4, Toronto: 1.3, Ottawa: 1.05, Montreal: 1, Calgary: 0.95,
        Munich: 1.4, Frankfurt: 1.25, Berlin: 1.1, Hamburg: 1.05, Cologne: 0.9,
        Tokyo: 1.4, Yokohama: 1.15, Osaka: 1.1, Kyoto: 1, Nagoya: 0.95,
        Sydney: 1.4, Melbourne: 1.2, Brisbane: 0.95, Perth: 1, Adelaide: 0.8
    }
};

let activeEconomics = ECONOMICS_FALLBACK;

function getEconomics() {
    return activeEconomics;
}

function economicsTaxRate(country) {
    const rates = getEconomics().taxRate || {};
    if (country && Object.prototype.hasOwnProperty.call(rates, country)) return rates[country];
    return getEconomics().defaultTaxRate ?? 0.15;
}

function walkTaxBrackets(amount, brackets) {
    if (!brackets || !brackets.length || !(amount > 0)) return 0;
    let tax = 0;
    let prev = 0;
    for (let i = 0; i < brackets.length; i++) {
        const cap = brackets[i].upTo == null ? Infinity : brackets[i].upTo;
        const slice = Math.max(0, Math.min(amount, cap) - prev);
        tax += slice * (brackets[i].rate || 0);
        prev = cap;
        if (amount <= cap) break;
    }
    return tax;
}

function taxRuleBrackets(rule) {
    if (!rule) return null;
    if (Array.isArray(rule)) return rule;
    return rule.brackets || null;
}

function incomeTaxBill(country, city, salary) {
    const econ = getEconomics();
    const amount = Math.max(0, salary || 0);
    const stateName = (econ.cityState && econ.cityState[city]) || '';
    const stateTable = (econ.stateTax && econ.stateTax[country]) || {};
    const stateRule = stateTable[stateName] || (econ.stateTaxDefault && econ.stateTaxDefault[country]) || null;
    const replaces = !!(stateRule && stateRule.replacesCountry);
    const countryBands = (econ.taxBrackets && econ.taxBrackets[country]) || null;
    let countryTax = replaces ? 0 : walkTaxBrackets(amount, countryBands);
    if (!replaces && !countryBands) countryTax = amount * (econ.defaultTaxRate ?? 0.15);
    const federalFactor = stateRule && stateRule.federalFactor != null ? stateRule.federalFactor : 1;
    countryTax *= federalFactor;
    const stateTax = walkTaxBrackets(amount, taxRuleBrackets(stateRule));
    const cityRule = (econ.cityTax && econ.cityTax[city]) || (econ.cityTaxDefault && econ.cityTaxDefault[country]) || null;
    const cityTax = walkTaxBrackets(amount, taxRuleBrackets(cityRule));
    const countryDue = Math.round(countryTax);
    const stateDue = Math.round(stateTax);
    const cityDue = Math.round(cityTax);
    return {
        country: countryDue,
        state: stateDue,
        stateName,
        city: cityDue,
        total: countryDue + stateDue + cityDue
    };
}

function placeFactors(country, city) {
    const econ = getEconomics();
    const stateName = (econ.cityState && econ.cityState[city]) || '';
    const stateTable = (econ.stateFactor && econ.stateFactor[country]) || {};
    const stateMult = stateName && stateTable[stateName] != null ? stateTable[stateName] : 1;
    const cityMult = (econ.cityFactor && econ.cityFactor[city] != null) ? econ.cityFactor[city] : 1;
    return { stateName, stateMult, cityMult, place: stateMult * cityMult };
}

function lifestyleFactor(name) {
    const table = getEconomics().lifestyleFactor || {};
    return name && table[name] != null ? table[name] : 1;
}

function suggestedLifestyle(s = state) {
    const econ = getEconomics();
    const gates = econ.earnLifestyleUSD || {};
    const order = econ.lifestyleOrder || ['basic', 'simple', 'modest', 'comfortable', 'high'];
    const usd = (s.salary || 0) / (typeof wageScale === 'function' ? wageScale(s) : (s.costMult || 1));
    let pick = order[0] || 'basic';
    order.forEach(name => {
        if (gates[name] != null && usd >= gates[name]) pick = name;
    });
    return pick;
}

function countryRentBase(s = state) {
    const econ = getEconomics();
    const country = (s && s.country) || 'USA';
    const bases = econ.baseMonthlyRent || {};
    const countryData = (typeof COUNTRY_DATA !== 'undefined' && (COUNTRY_DATA[country] || COUNTRY_DATA.USA)) || {};
    return bases[country] || Math.round((countryData.rentAnnual || 16800) / 12);
}

function monthlyRent(s = state, unit) {
    const econ = getEconomics();
    const country = (s && s.country) || 'USA';
    const place = placeFactors(country, s && s.city).place;
    const kind = unit || (s && s.housingUnit) || '1b1b';
    const factor = (econ.unitFactor && econ.unitFactor[kind] != null) ? econ.unitFactor[kind] : 1;
    return Math.max(1, Math.round(countryRentBase(s) * place * factor));
}

function housingYearAnchor(s = state) {
    const econ = getEconomics();
    if (s && s.housingType === 'rent') return monthlyRent(s, s.housingUnit || '1b1b') * 12;
    if (s && s.housingType === 'owned') {
        const kind = s.housingUnit || 'sfh';
        const factor = (econ.buyFactor && econ.buyFactor[kind] != null) ? econ.buyFactor[kind] : 1;
        return Math.round(monthlyRent(s, '1b1b') * 12 * factor);
    }
    return monthlyRent(s, '1b1b') * 12;
}

function livingYearCost(s = state, lifestyle) {
    const econ = getEconomics();
    if (s && s.movedOut && s.housingType !== 'parents' && s.housingType !== 'shelter') {
        const share = econ.livingShareOfRent ?? 0.42;
        return Math.max(0, Math.round(housingYearAnchor(s) * share));
    }
    const country = (s && s.country) || 'USA';
    const life = lifestyle || (s && s.lifestyle) || (s && s.housingLifestyle) || 'modest';
    const share = (econ.livingShare && econ.livingShare[life] != null) ? econ.livingShare[life] : 0.42;
    const place = placeFactors(country, s && s.city).place;
    const mix = (econ.livingCityBase ?? 0.70) + (econ.livingCityPlace ?? 0.30) * place;
    return Math.max(0, Math.round(countryRentBase(s) * mix * 12 * share));
}

function housingBill(s = state, lifestyle) {
    const floor = !s.movedOut ? 'modest' : (s.housingType === 'shelter' ? 'basic' : 'modest');
    const life = lifestyle || s.lifestyle || s.housingLifestyle || floor;
    const where = placeFactors(s.country || 'USA', s.city);
    const unit = s.housingUnit || '1b1b';
    const monthly = s.housingType === 'rent' || !s.movedOut ? monthlyRent(s, unit) : 0;
    const months = getEconomics().rentMonths || 12;
    let living = livingYearCost(s, life);
    if (!s.movedOut) living = Math.round(livingYearCost(s, 'modest') * (getEconomics().stayHomeShare ?? 0.45));
    if (s.housingType === 'shelter') living = Math.round(livingYearCost(s, 'basic') * (getEconomics().shelterLivingShare ?? 0.35));
    return {
        lifestyle: life,
        unit,
        stateName: where.stateName,
        stateMult: where.stateMult,
        cityMult: where.cityMult,
        place: where.place,
        monthly,
        livingMonthly: Math.round(living / 12),
        annualRent: monthly * months,
        living
    };
}

function homePriceFor(s = state, kind) {
    const econ = getEconomics();
    const book = econ.homeBookUSD || 250000;
    const scale = typeof wageScale === 'function' ? wageScale(s) : 1;
    const place = placeFactors((s && s.country) || 'USA', s && s.city).place;
    const factor = kind && econ.buyFactor && econ.buyFactor[kind] != null ? econ.buyFactor[kind] : 1;
    return Math.round(book * scale * place * factor);
}

function adultStartCash(s = state) {
    const months = getEconomics().startCashMonths || 3;
    return monthlyRent(s, 'room_2b2b') * months;
}

function rentDeposit(s = state, unit) {
    const months = getEconomics().depositMonths || 2;
    return monthlyRent(s, unit || 'room_2b2b') * months;
}

async function loadEconomics() {
    if (typeof fetch !== 'function' || (location.protocol && !location.protocol.startsWith('http'))) return activeEconomics;
    try {
        const resp = await fetch('content/economics.json', { cache: 'no-store' });
        if (!resp.ok) return activeEconomics;
        const json = await resp.json();
        if (json && json.taxBrackets && json.baseMonthlyRent && json.cityFactor) activeEconomics = json;
    } catch (_) {}
    return activeEconomics;
}
