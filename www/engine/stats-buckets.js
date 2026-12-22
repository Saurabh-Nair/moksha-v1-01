let _activeActivityKey = null;

function withActivityKey(activityKey, fn) {
    const prevActKey = _activeActivityKey;
    _activeActivityKey = activityKey;
    try {
        return fn();
    } finally {
        _activeActivityKey = prevActKey;
    }
}

function isInActiveSchool() {
    return ['elementary', 'middle', 'high_school', 'higher_ed'].includes(state.schoolStage) && !state.isDead;
}

function isSemesterModeActive() {
    return isInActiveSchool() && state.age >= 5;
}

function getCurrentTermName() {
    const names = ['SEM 1', 'SEM 2', 'SEM 3', 'SUMMER'];
    return names[state.termIndex || 0] || 'SEM 1';
}

// Scales seamlessly across Year-Up, School Semester-Up, and future Half-Year (1/2 yr) eras
function getTimePeriodInfo(s = state) {
    const age = Number(s?.age || 0);
    if (s === state ? isSemesterModeActive() : ['elementary', 'middle', 'high_school', 'higher_ed'].includes(s?.schoolStage) && !s?.isDead && age >= 5) {
        return { mode: 'semester', key: `${age}_sem${s.termIndex || 0}`, label: 'this term' };
    }
    if (s?.subYearMode === 'half_year') {
        return { mode: 'half_year', key: `${age}_hy${s.halfYearIndex || 0}`, label: 'this half-year' };
    }
    return { mode: 'year', key: `${age}_yr`, label: 'this year' };
}

function getYearBucketState(obj, bucketName, periodKeyOrYear) {
    if (!obj || typeof obj !== 'object') {
        return { posEventsUsed: 0, negEventsCount: 0, recoveryUsed: false, annualGained: 0, activityCounts: {} };
    }
    if (!obj._yearBuckets || typeof obj._yearBuckets !== 'object') obj._yearBuckets = {};
    const periodStr = String(periodKeyOrYear ?? getTimePeriodInfo().key);
    const k = `${periodStr}_${bucketName}`;
    // Keep save objects compact by pruning stale period keys
    const existingKeys = Object.keys(obj._yearBuckets);
    if (existingKeys.length > 24) {
        existingKeys.forEach((oldKey) => {
            if (!oldKey.startsWith(`${periodStr}_`)) delete obj._yearBuckets[oldKey];
        });
    }
    if (!obj._yearBuckets[k]) {
        obj._yearBuckets[k] = {
            posEventsUsed: 0,
            negEventsCount: 0,
            recoveryUsed: false,
            annualGained: 0,
            activityCounts: {}
        };
    }
    if (!obj._yearBuckets[k].activityCounts) obj._yearBuckets[k].activityCounts = {};
    return obj._yearBuckets[k];
}

function getHighEndDiminishingMultiplier(normPos) {
    const p = Math.max(0, Math.min(1, normPos));
    return p > 0.80
        ? Math.max(0.22, 1.0 - Math.pow((p - 0.80) / 0.20, 1.25) * 0.78)
        : 1.0;
}

function applyBucketBoundedChange(container, field, rawDelta, periodKeyOrYear, ruleKey = field, opts = {}) {
    if (!container || typeof rawDelta !== 'number' || Number.isNaN(rawDelta) || rawDelta === 0) {
        return { applied: 0, blocked: false, reason: 'none' };
    }
    const cfg = BUCKET_CONFIG[ruleKey] || BUCKET_CONFIG.relationship;
    const current = typeof container[field] === 'number' && !Number.isNaN(container[field]) ? container[field] : cfg.minVal;

    const roundVal = (v) => {
        const clamped = Math.max(cfg.minVal, Math.min(cfg.maxVal, v));
        if (cfg.decimals > 0) {
            const p = Math.pow(10, cfg.decimals);
            return Math.round(clamped * p) / p;
        }
        return Math.round(clamped);
    };

    const roundDelta = (d) => {
        if (cfg.decimals > 0) {
            const p = Math.pow(10, cfg.decimals);
            return Math.round(d * p) / p;
        }
        return Math.round(d);
    };

    if (opts && opts.bypassCap) {
        const nextVal = roundVal(current + rawDelta);
        const applied = roundDelta(nextVal - current);
        container[field] = nextVal;
        return { applied, blocked: false, bypassed: true };
    }

    const periodInfo = getTimePeriodInfo();
    const bucket = getYearBucketState(container, cfg.bucket, opts?.periodKey || periodKeyOrYear || periodInfo.key);
    const span = Math.max(1e-6, cfg.maxVal - cfg.minVal);
    const normPos = Math.max(0, Math.min(1, (current - cfg.minVal) / span));

    if (rawDelta < 0) {
        bucket.negEventsCount += 1;
        const absRaw = Math.min(Math.abs(rawDelta), cfg.perActionCap * 1.5);
        const extremeDownMult = 0.55 + 0.45 * getHighEndDiminishingMultiplier(normPos);
        const downMagnitude = absRaw * extremeDownMult;
        const nextVal = roundVal(current - downMagnitude);
        const applied = roundDelta(nextVal - current);
        container[field] = nextVal;
        return {
            applied,
            blocked: false,
            negEventsCount: bucket.negEventsCount
        };
    }

    const actKey = opts?.activityKey || _activeActivityKey || `generic_${cfg.bucket}`;
    const maxSame = cfg.maxSameActivity || 2;
    const prevUses = bucket.activityCounts[actKey] || 0;
    if (prevUses >= maxSame) {
        return {
            applied: 0,
            blocked: true,
            reason: 'same_activity_redundant',
            activityKey: actKey,
            periodLabel: periodInfo.label
        };
    }

    const remainingCeiling = roundDelta(cfg.maxVal - current);
    if (remainingCeiling <= 0) {
        return {
            applied: 0,
            blocked: true,
            reason: 'max_cap_reached',
            activityKey: actKey,
            periodLabel: periodInfo.label
        };
    }

    bucket.activityCounts[actKey] = prevUses + 1;
    bucket.posEventsUsed += 1;

    const compressedRaw = Math.min(rawDelta, cfg.perActionCap);
    const extremeMult = getHighEndDiminishingMultiplier(normPos);
    const scaledGain = compressedRaw * extremeMult;
    const minStep = cfg.decimals > 0 ? 0.02 : 1;
    const desiredGain = scaledGain >= minStep ? scaledGain : (cfg.decimals > 0 ? Math.min(minStep, scaledGain) : (scaledGain >= 0.5 ? 1 : 0));
    const boundedGain = Math.min(desiredGain, remainingCeiling);

    const nextVal = roundVal(current + boundedGain);
    const applied = roundDelta(Math.max(0, nextVal - current));
    container[field] = nextVal;
    bucket.annualGained = roundDelta(bucket.annualGained + applied);

    return {
        applied,
        blocked: false,
        reason: null,
        activityKey: actKey,
        activityUses: bucket.activityCounts[actKey],
        periodLabel: periodInfo.label
    };
}

const CHARACTER_FEED = { smart: 'knowledge', happy: 'cheer', looks: 'charm', health: 'fitness' };

function modStat(stat, rawDelta, opts = {}) {
    if (!state.stats || typeof state.stats[stat] !== 'number') return 0;
    if (CHARACTER_FEED[stat] && typeof ensureCharacter === 'function' && typeof applyCharacterBars === 'function') {
        const before = state.stats[stat];
        const sheet = ensureCharacter(state);
        const feed = CHARACTER_FEED[stat];
        let delta = rawDelta;
        if (delta > 0 && typeof yearGainRoom === 'function') {
            delta = Math.min(delta, yearGainRoom(sheet, feed));
            if (delta <= 0) return 0;
        }
        const beforeTrait = sheet[feed];
        const res = applyBucketBoundedChange(sheet, feed, delta, getTimePeriodInfo().key, feed, opts);
        const moved = (sheet[feed] || 0) - (beforeTrait || 0);
        if (moved > 0) sheet._yearGain[feed] = (sheet._yearGain[feed] || 0) + moved;
        if (feed === 'fitness') state.stats.athletic = clamp(sheet.fitness);
        applyCharacterBars(state);
        if (!opts?.silentToast && res.blocked && res.reason === 'same_activity_redundant' && typeof showToast === 'function') {
            showToast(`No more ${stat} gain from this activity ${res.periodLabel || 'this period'} — try something else!`);
        }
        return (state.stats[stat] || 0) - before;
    }
    if (stat === 'energy' && typeof currentEnergyCap === 'function') {
        const cap = currentEnergyCap(state);
        const before = state.stats.energy || 0;
        const next = Math.max(0, Math.min(cap, Math.round(before + rawDelta)));
        state.stats.energy = next;
        return next - before;
    }
    const res = applyBucketBoundedChange(state.stats, stat, rawDelta, getTimePeriodInfo().key, stat, opts);
    if (stat === 'athletic' && state.character && typeof applyCharacterBars === 'function') {
        ensureCharacter(state);
        state.character.fitness = clamp(state.stats.athletic);
        applyCharacterBars(state);
    }
    if (!opts?.silentToast && res.blocked && res.reason === 'same_activity_redundant' && typeof showToast === 'function') {
        showToast(`No more ${stat} gain from this activity ${res.periodLabel || 'this period'} — try something else!`);
    }
    return res.applied;
}

function ensurePersonRelTracker(person, s = state) {
    if (!person || typeof person !== 'object') return null;
    return getYearBucketState(person, 'relationship', getTimePeriodInfo(s).key);
}

function modRelationship(person, rawDelta, opts = {}, s = state) {
    if (!person || typeof rawDelta !== 'number' || Number.isNaN(rawDelta) || rawDelta === 0) {
        return { applied: 0, blocked: false, reason: 'none' };
    }
    const periodInfo = getTimePeriodInfo(s);
    const res = applyBucketBoundedChange(person, 'rel', rawDelta, opts?.periodKey || periodInfo.key, 'relationship', opts);
    return {
        ...res,
        periodLabel: res.periodLabel || periodInfo.label
    };
}

function formatRelOutcomeToast(person, actionVerb, res) {
    if (res.applied > 0) return `${actionVerb} (+${res.applied}% rel)`;
    if (res.reason === 'same_activity_redundant') {
        return `No more rel gain from ${actionVerb} ${res.periodLabel || 'this period'} — try another activity!`;
    }
    if (res.reason === 'max_cap_reached') {
        return `${person.name} is already at 100% bond!`;
    }
    return `${actionVerb} completed`;
}

function formatGPA(val) {
    const n = Math.max(0, Math.min(4.0, Number(val) || 0));
    return n.toFixed(2);
}

function getFormattedGradeInfo(s = state) {
    const hook = COUNTRY_GRADING_HOOKS[s.country] || COUNTRY_GRADING_HOOKS.USA;
    const res = hook.format(s.gpa);
    return { scaleLabel: hook.scaleLabel, text: res.text, pct: clamp(res.pct, 0, 100) };
}

function modGPA(rawDelta, opts = {}) {
    const res = applyBucketBoundedChange(state, 'gpa', rawDelta, getTimePeriodInfo().key, 'gpa', opts);
    return res.applied;
}

function updateGPAForTerm(bonus = 0) {
    const knowledge = typeof sheetValue === 'function' ? sheetValue(state, 'knowledge') : state.stats.smart;
    const target = Math.max(1.2, Math.min(4.0, 1.5 + (knowledge / 100) * 2.4 + bonus));
    const delta = (target - state.gpa) * 0.45;
    if (Math.abs(delta) >= 0.01) modGPA(delta, { bypassCap: true });
    state.gpa = Number(formatGPA(state.gpa));
}

function resetYearlyMetricCapsForNewYear(s = state) {
    s._yearBuckets = {};
    if (s.character) {
        s.character._yearGain = {};
        s.character._yearGainAge = s.age || 0;
    }
    const mt = ensureMetricTracking(s);
    mt.termKey = `${s.age || 0}_${s.termIndex || 0}`;

    const st = s.stats || {};
    const scores = [
        { key: 'study', val: st.smart || 0, label: 'Academics & Study' },
        { key: 'physical', val: Math.round(((st.health || 0) + (st.athletic || 0) + (st.looks || 0)) / 3), label: 'Fitness & Health' },
        { key: 'social', val: Math.round(((st.happy || 0) + (st.looks || 0)) / 2), label: 'Social & Mood' }
    ].sort((a, b) => b.val - a.val);

    const top = scores[0];
    ['study', 'physical', 'social'].forEach(k => {
        mt.domainStreakYears[k] = (k === top.key) ? (mt.domainStreakYears[k] || 0) + 1 : 0;
    });

    const streak = mt.domainStreakYears[top.key] || 0;
    if (streak >= 3 && mt.burnoutNoticeYear !== s.age) {
        mt.burnoutNoticeYear = s.age;
        const extraDrift = Math.min(3, streak - 2);
        if (typeof nudgeCharacter === 'function') nudgeCharacter('cheer', -extraDrift, s);
        else {
            const prevHappy = st.happy || 50;
            st.happy = clamp(prevHappy - extraDrift);
        }
        if (typeof addLog === 'function') {
            addLog(`Age ${s.age}: ${streak} straight years focused on ${top.label} — a little fatigue. Balance other areas!`);
        }
    }

    mt.lastYearStats = { ...st };
}
