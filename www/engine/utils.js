function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function clamp(val, min = 0, max = 100) {
    return Math.max(min, Math.min(max, Math.round(val)));
}

function clampFloat(val, min = 0, max = 100) {
    return Math.max(min, Math.min(max, Number(val)));
}

function pickDistinctLastName(cData, excludeLastName) {
    const pool = cData.lastNames.filter(ln => ln !== excludeLastName);
    return pool.length ? pool[randInt(0, pool.length - 1)] : `${excludeLastName}-Roy`;
}

function rollInitialRelationship(bucketType) {
    switch (bucketType) {
        case 'stranger': return randInt(35, 45);
        case 'relative': return randInt(60, 80);
        case 'family': return randInt(70, 90);
        case 'coworker':
        case 'rival': return randInt(20, 70);
        default: return randInt(40, 65);
    }
}

function blendHex(hex1, hex2, weight) {
    const w = Math.max(0, Math.min(1, weight));
    const c1 = parseInt(hex1.replace('#', ''), 16);
    const c2 = parseInt(hex2.replace('#', ''), 16);
    const r1 = (c1 >> 16) & 255, g1 = (c1 >> 8) & 255, b1 = c1 & 255;
    const r2 = (c2 >> 16) & 255, g2 = (c2 >> 8) & 255, b2 = c2 & 255;
    return `#${((1 << 24) + (Math.round(r1 * (1 - w) + r2 * w) << 16) + (Math.round(g1 * (1 - w) + g2 * w) << 8) + Math.round(b1 * (1 - w) + b2 * w)).toString(16).slice(1)}`;
}

function localCost(baseUSD) {
    if (typeof wageScale === 'function') return Math.round((baseUSD || 0) * wageScale(state));
    return Math.round(baseUSD * (state.costMult || 1));
}

// Pay, shop prices, tuition, and start cash follow the working wage of the country you are born in.
// Rent uses the country rent book. Inflation stays off.
function wageScale(s = state) {
    const book = (typeof COUNTRY_DATA !== 'undefined' && COUNTRY_DATA[s.country || 'USA']) || null;
    const local = book && book.parentJobs && book.parentJobs.working && book.parentJobs.working[0] && book.parentJobs.working[0].income;
    const usa = (typeof COUNTRY_DATA !== 'undefined' && COUNTRY_DATA.USA && COUNTRY_DATA.USA.parentJobs.working[0].income) || 42000;
    if (!local || !usa) return 1;
    return local / usa;
}

function localWage(usd, s = state) {
    return Math.round((usd || 0) * wageScale(s));
}

function adoptWageScale(s = state) {
    if (!s || s.wageScaled) return false;
    const from = s.costMult || 1;
    const to = wageScale(s);
    if (s.salary && from > 0 && Math.abs(from - to) > 0.001) {
        s.salary = Math.round(s.salary / from * to);
    }
    s.wageScaled = true;
    return true;
}

const PLAY_MODAL_IDS = [
    'location-modal', 'log-modal', 'school-modal', 'housing-modal', 'love-modal', 'phone-modal',
    'person-modal', 'relationships-drawer', 'death-modal', 'era-dilemma-modal', 'loan-reminder-modal',
    'butterfly-event-modal', 'choice-card-modal', 'life-files-modal', 'character-modal', 'career-modal'
];

function closeListedModals(ids) {
    (ids || PLAY_MODAL_IDS).forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
    });
}

function fmtMoney(amount) {
    return `${state.currency || '$'}${Math.round(amount).toLocaleString()}`;
}

function fmtShortMoney(amount) {
    const abs = Math.abs(amount);
    const sym = state.currency || '$';
    if (abs >= 1000000) return `${sym}${(amount / 1000000).toFixed(1)}M`;
    if (abs >= 1000) return `${sym}${Math.round(amount / 1000)}K`;
    return `${sym}${Math.round(amount)}`;
}

function hashSeedString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return (h >>> 0) / 4294967296;
}
