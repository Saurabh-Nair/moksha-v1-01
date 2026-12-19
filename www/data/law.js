// Law pack. One ruling for now: a divorce is a one-time courthouse payment.
// Other laws can be added as more conditions. The year door does not bill these.
const LAW_FALLBACK = {
    conditions: {
        divorce: {
            label: 'Divorce',
            settlement: 'one-time',
            cashShare: 0.05,
            floorUSD: 2000,
            defaultShare: 0.25,
            shares: {
                India: 0.15,
                Japan: 0.20,
                Germany: 0.22,
                UK: 0.25,
                Australia: 0.25,
                Canada: 0.28,
                USA: 0.30,
                Dubai: 0.35
            }
        }
    }
};

let activeLaw = LAW_FALLBACK;

function getLaw() {
    return activeLaw;
}

function lawCondition(id) {
    const table = (getLaw().conditions) || {};
    return table[id] || null;
}

function lawRuling(conditionId, s = state) {
    const rule = lawCondition(conditionId);
    if (!rule || conditionId !== 'divorce') return null;
    const shares = rule.shares || {};
    const share = typeof shares[s.country] === 'number' ? shares[s.country] : (rule.defaultShare || 0.25);
    const salaryPart = Math.round((s.salary || 0) * share);
    const cashPart = Math.round(Math.max(0, s.cash || 0) * (rule.cashShare ?? 0.05));
    const floor = typeof localCost === 'function' ? localCost(rule.floorUSD || 2000) : (rule.floorUSD || 2000);
    const amount = Math.max(floor, salaryPart + cashPart);
    return {
        condition: 'divorce',
        label: rule.label || 'Divorce',
        country: s.country,
        share,
        amount,
        salaryPart,
        cashPart,
        floor
    };
}

function lawApplyRuling(ruling, s = state) {
    if (!ruling) return { paid: 0, owed: 0 };
    const amount = Math.max(0, ruling.amount || 0);
    const paid = Math.min(Math.max(0, s.cash || 0), amount);
    s.cash = (s.cash || 0) - paid;
    const owed = amount - paid;
    if (owed > 0) s.debt = (s.debt || 0) + owed;
    return { paid, owed };
}

async function loadLaw() {
    if (typeof fetch !== 'function' || (location.protocol && !location.protocol.startsWith('http'))) return activeLaw;
    try {
        const resp = await fetch('content/law.json', { cache: 'no-store' });
        if (!resp.ok) return activeLaw;
        const json = await resp.json();
        if (json && json.conditions && json.conditions.divorce) activeLaw = json;
    } catch (_) {}
    return activeLaw;
}
