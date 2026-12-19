const HABIT_KEYS = ['gym', 'study', 'sleep', 'finance'];

const ButterflyContentLayer = (() => {
    const DEFAULT_CONTENT = {
        events: EMBEDDED_EVENTS_DATA.events,
        careers: EMBEDDED_CAREERS_DATA.tracks,
        source: 'embedded-json'
    };

    let activeContent = {
        events: [...DEFAULT_CONTENT.events],
        careers: [...DEFAULT_CONTENT.careers],
        source: DEFAULT_CONTENT.source
    };

    function validateEventNode(ev) {
        return Boolean(ev && typeof ev.id === 'string' && Array.isArray(ev.choices) && ev.choices.length > 0);
    }

    function validateCareerTrack(tr) {
        return Boolean(tr && typeof tr.id === 'string' && typeof tr.title === 'string');
    }

    function setContentBundle(bundle, sourceLabel = 'json') {
        const events = Array.isArray(bundle?.events) ? bundle.events.filter(validateEventNode) : [];
        const careers = Array.isArray(bundle?.careers) ? bundle.careers.filter(validateCareerTrack) : [];
        activeContent = {
            events: events.length ? events : [...DEFAULT_CONTENT.events],
            careers: careers.length ? careers : [...DEFAULT_CONTENT.careers],
            source: sourceLabel
        };
        return activeContent;
    }

    async function loadContent(options = {}) {
        const { eventsUrl = 'content/events.json', careersUrl = 'content/careers.json', jsonBundle = null } = options;
        if (jsonBundle) return setContentBundle(jsonBundle, 'json-object');
        if (typeof fetch === 'function' && (!location.protocol || location.protocol.startsWith('http'))) {
            try {
                const [evResp, crResp] = await Promise.all([
                    fetch(eventsUrl, { cache: 'no-store' }),
                    fetch(careersUrl, { cache: 'no-store' })
                ]);
                if (evResp.ok && crResp.ok) {
                    const [evJson, crJson] = await Promise.all([evResp.json(), crResp.json()]);
                    return setContentBundle({ events: evJson.events || evJson, careers: crJson.careers || crJson.tracks || crJson }, 'fetch-json');
                }
            } catch (_) {}
        }
        return setContentBundle(DEFAULT_CONTENT, 'embedded-json');
    }

    function getEvents() { return activeContent.events; }
    function getCareers() { return activeContent.careers; }

    return { loadContent, setContentBundle, getEvents, getCareers };
})();

function createDefaultHabits() {
    return {
        gym:     { activeThisYear: false, streakYears: 0, totalYears: 0, consistencyScore: 0.15, lastActiveAge: null },
        study:   { activeThisYear: false, streakYears: 0, totalYears: 0, consistencyScore: 0.15, lastActiveAge: null },
        sleep:   { activeThisYear: false, streakYears: 0, totalYears: 0, consistencyScore: 0.25, lastActiveAge: null },
        finance: { activeThisYear: false, streakYears: 0, totalYears: 0, consistencyScore: 0.20, lastActiveAge: null }
    };
}

function ensureButterflyState(s = state) {
    if (!s || typeof s !== 'object') return s;
    if (!s.habits || typeof s.habits !== 'object') {
        s.habits = createDefaultHabits();
    } else {
        const def = createDefaultHabits();
        HABIT_KEYS.forEach((k) => {
            s.habits[k] = { ...def[k], ...(s.habits[k] || {}) };
            s.habits[k].consistencyScore = clampFloat(s.habits[k].consistencyScore ?? 0, 0, 1);
        });
    }
    if (!Array.isArray(s.rivals)) s.rivals = [];
    if (!Array.isArray(s.dynastyGrudges)) s.dynastyGrudges = [];
    if (!Array.isArray(s.children)) s.children = [];
    if (!Array.isArray(s.npcRegistry)) s.npcRegistry = [];
    if (!Array.isArray(s.consequenceLedger)) s.consequenceLedger = [];
    if (!s.storyArcs || typeof s.storyArcs !== 'object') s.storyArcs = {};
    if (!s.eventFlags || typeof s.eventFlags !== 'object') s.eventFlags = {};
    if (!s.eventCooldowns || typeof s.eventCooldowns !== 'object') s.eventCooldowns = {};
    if (!Array.isArray(s.triggeredEventHistory)) s.triggeredEventHistory = [];
    if (typeof s.karma !== 'number') s.karma = 0;
    if (!s.careerTrackProgress || typeof s.careerTrackProgress !== 'object') s.careerTrackProgress = {};
    if (!s.education || typeof s.education !== 'object') s.education = { level: 'secondary', honors: [] };
    if (!s.skills || typeof s.skills !== 'object') s.skills = { analytical: 10, leadership: 10, wellness: 10 };
    return s;
}

function hydrateNpcFromAge(rawNpc, currentAge = 25, s = state) {
    ensureButterflyState(s);
    const npc = rawNpc && typeof rawNpc === 'object' ? { ...rawNpc } : {};
    const age = Math.max(1, Number(npc.age ?? currentAge ?? 25));
    const seedBase = `${npc.id || npc.name || 'npc'}_${age}`;
    const r1 = hashSeedString(`${seedBase}_a`);
    const r2 = hashSeedString(`${seedBase}_b`);
    const r3 = hashSeedString(`${seedBase}_c`);

    const nameParts = String(npc.name || 'Alex Mercer').trim().split(/\s+/);
    const familyName = npc.familyName || nameParts[nameParts.length - 1] || 'Mercer';

    const traits = Array.isArray(npc.traits) && npc.traits.length
        ? [...npc.traits]
        : [
            NPC_TRAIT_POOL[Math.floor(r1 * NPC_TRAIT_POOL.length)],
            NPC_TRAIT_POOL[Math.floor(r2 * NPC_TRAIT_POOL.length)]
        ].filter((v, i, arr) => arr.indexOf(v) === i);

    const goals = Array.isArray(npc.goals) && npc.goals.length
        ? [...npc.goals]
        : [NPC_GOAL_POOL[Math.floor(r3 * NPC_GOAL_POOL.length)]];

    let health = clampFloat(npc.health ?? (88 - Math.max(0, age - 25) * 0.55 + (r1 - 0.5) * 14), 20, 100);
    let looks = clampFloat(npc.looks ?? (76 - Math.max(0, age - 28) * 0.45 + (r2 - 0.5) * 16), 15, 100);
    let smart = clampFloat(npc.smart ?? (45 + Math.min(40, age * 0.95) + (r3 - 0.5) * 14), 10, 100);
    let happy = clampFloat(npc.happy ?? (62 + (r1 - 0.5) * 20), 10, 100);
    const energy = clampFloat(npc.energy ?? (85 - Math.max(0, age - 30) * 0.4), 15, 100);
    let wealth = Math.max(0, Math.round(npc.wealth ?? (age >= 18 ? (age - 17) * 4200 * (0.6 + r2) : 250)));
    let karma = clampFloat(npc.karma ?? Math.round((r3 - 0.5) * 40), -100, 100);

    if (traits.includes('disciplined')) { health = clampFloat(health + 8); smart = clampFloat(smart + 6); }
    if (traits.includes('ambitious')) { smart = clampFloat(smart + 8); wealth = Math.round(wealth * 1.25); }
    if (traits.includes('vengeful') || traits.includes('calculating')) { karma = clampFloat(karma - 12, -100, 100); }
    if (traits.includes('empathetic') || traits.includes('loyal')) { karma = clampFloat(karma + 12, -100, 100); happy = clampFloat(happy + 6); }

    const skills = {
        analytical: clampFloat(npc.skills?.analytical ?? Math.round(smart * 0.75), 5, 100),
        leadership: clampFloat(npc.skills?.leadership ?? Math.round((smart * 0.5) + (r1 * 25)), 5, 100),
        wellness: clampFloat(npc.skills?.wellness ?? Math.round(health * 0.7), 5, 100)
    };

    const backstoryMemories = [];
    if (age >= 18) {
        backstoryMemories.push({ age: Math.min(age, 18), type: 'formative_education', summary: `Completed early schooling and shaped core ${traits[0]} instincts.`, delta: { smart: 4 } });
    }
    if (age >= 24) {
        backstoryMemories.push({ age: Math.min(age, 24), type: 'early_career', summary: `Entered ${npc.role || 'the workforce'} pursuing ${goals[0]}.`, delta: { wealth: 3500 } });
    }
    if (age >= 32) {
        backstoryMemories.push({ age: Math.min(age, 32), type: 'midlife_turning_point', summary: `Navigated high-stakes pressure and refined ${goals[0]}.`, delta: { smart: 3 } });
    }

    return {
        id: npc.id || ('npc_' + nameParts.join('_').toLowerCase() + '_' + Math.floor(r1 * 10000)),
        name: npc.name || 'Alex Mercer',
        familyName,
        role: npc.role || 'Coworker',
        age,
        bornYear: (s.year || 2026) - age,
        traits,
        goals,
        health: Math.round(health),
        looks: Math.round(looks),
        smart: Math.round(smart),
        happy: Math.round(happy),
        energy: Math.round(energy),
        wealth,
        karma: Math.round(karma),
        skills,
        affinity: clampFloat(npc.affinity ?? (typeof npc.rel === 'number' ? npc.rel : 50), -100, 100),
        trust: clampFloat(npc.trust ?? 50, -100, 100),
        respect: clampFloat(npc.respect ?? 50, -100, 100),
        grudgeScore: typeof npc.grudgeScore === 'number' ? clampFloat(npc.grudgeScore, -100, 100) : 0,
        feudYears: Number(npc.feudYears || 0),
        generation: Number(npc.generation || 1),
        tags: Array.isArray(npc.tags) ? [...npc.tags] : [],
        memories: Array.isArray(npc.memories) && npc.memories.length ? npc.memories.slice(-MAX_NPC_MEMORIES) : backstoryMemories,
        hydratedAtAge: s.age ?? age,
        lastTickAge: s.age ?? age
    };
}

function pruneNpcRegistry(s = state) {
    if (!Array.isArray(s.npcRegistry) || s.npcRegistry.length <= MAX_ACTIVE_NPCS) return;
    const scored = s.npcRegistry.map((npc, idx) => {
        const isRival = Math.abs(npc.grudgeScore || 0) >= 25 || (npc.feudYears || 0) > 0;
        const isClose = Math.abs((npc.affinity ?? 50) - 50) >= 20;
        return { npc, priority: (isRival ? 1000 : 0) + (isClose ? 300 : 0) + (MAX_ACTIVE_NPCS - idx) };
    });
    scored.sort((a, b) => b.priority - a.priority);
    s.npcRegistry = scored.slice(0, MAX_ACTIVE_NPCS).map(item => item.npc);
}

function upsertNpcProfile(npcInput, s = state) {
    ensureButterflyState(s);
    const currentAge = Number(s.age ?? 25);
    const existingIdx = s.npcRegistry.findIndex(
        n => (npcInput.id && n.id === npcInput.id) || (npcInput.name && n.name.toLowerCase() === String(npcInput.name).toLowerCase())
    );

    if (existingIdx >= 0) {
        const existing = s.npcRegistry.splice(existingIdx, 1)[0];
        const merged = { ...existing, ...npcInput };
        if (Array.isArray(npcInput.memories)) {
            merged.memories = [...existing.memories, ...npcInput.memories].slice(-MAX_NPC_MEMORIES);
        }
        s.npcRegistry.unshift(merged);
        pruneNpcRegistry(s);
        return merged;
    }

    const created = hydrateNpcFromAge(npcInput, npcInput.age ?? currentAge, s);
    s.npcRegistry.unshift(created);
    pruneNpcRegistry(s);
    return created;
}

function addNpcMemory(npc, entry, s = state) {
    if (!npc) return;
    if (!Array.isArray(npc.memories)) npc.memories = [];
    npc.memories.unshift({
        age: s.age ?? npc.age ?? 0,
        year: s.year ?? null,
        type: entry.type || 'interaction',
        summary: interpolateEventTemplate(entry.summary || '', s),
        delta: entry.delta || {}
    });
    if (npc.memories.length > MAX_NPC_MEMORIES) npc.memories.length = MAX_NPC_MEMORIES;
}

function tickNpcsOnSemUp(s = state) {
    ensureButterflyState(s);
    const list = s.npcRegistry || [];
    for (let i = 0; i < list.length; i++) {
        const npc = list[i];
        const traits = npc.traits || [];
        npc.energy = clampFloat((npc.energy ?? 80) - 4 + (traits.includes('disciplined') ? 2 : 0), 15, 100);
        npc.happy = clampFloat((npc.happy ?? 60) + ((npc.affinity ?? 50) >= 60 ? 2 : ((npc.affinity ?? 50) <= 25 ? -2 : 0)), 10, 100);
        if (traits.includes('ambitious')) {
            npc.skills.analytical = clampFloat((npc.skills?.analytical ?? 20) + 1, 5, 100);
            npc.skills.leadership = clampFloat((npc.skills?.leadership ?? 20) + 1, 5, 100);
        }
        if (traits.includes('disciplined')) {
            npc.skills.wellness = clampFloat((npc.skills?.wellness ?? 20) + 1, 5, 100);
        }
    }
    return list;
}

function tickNpcsOnYearUp(s = state) {
    ensureButterflyState(s);
    const list = s.npcRegistry || [];
    for (let i = 0; i < list.length; i++) {
        const npc = list[i];
        npc.age = (npc.age ?? 25) + 1;
        npc.lastTickAge = s.age ?? npc.age;

        const traits = npc.traits || [];
        const wellnessSkill = npc.skills?.wellness ?? 40;
        const healthCushion = wellnessSkill >= 65 ? 0.65 : (wellnessSkill >= 40 ? 0.85 : 1.05);
        const ageHealthLoss = npc.age > 65 ? Math.max(1, Math.round(3.5 * healthCushion)) : Math.max(0, Math.round(0.6 * healthCushion));
        const ageLooksLoss = npc.age > 35 ? Math.max(0, Math.round(0.8 * healthCushion)) : 0;

        npc.health = clampFloat((npc.health ?? 80) - ageHealthLoss + (traits.includes('disciplined') ? 1 : 0), 15, 100);
        npc.looks = clampFloat((npc.looks ?? 75) - ageLooksLoss, 15, 100);
        npc.energy = clampFloat((npc.energy ?? 80) + 6, 15, 100);

        const skillGain = traits.includes('ambitious') ? 2 : 1;
        npc.skills = {
            analytical: clampFloat((npc.skills?.analytical ?? 20) + skillGain, 5, 100),
            leadership: clampFloat((npc.skills?.leadership ?? 20) + (traits.includes('ambitious') ? 2 : 0), 5, 100),
            wellness: clampFloat((npc.skills?.wellness ?? 20) + (traits.includes('disciplined') ? 2 : 0), 5, 100)
        };
        npc.smart = clampFloat((npc.smart ?? 50) + (npc.skills.analytical >= 60 ? 1 : 0), 10, 100);
        npc.wealth = Math.max(0, Math.round((npc.wealth ?? 10000) * (npc.age < 65 ? 1.04 : 0.98)));

        if ((npc.grudgeScore ?? 0) <= -35) {
            npc.feudYears = (npc.feudYears || 0) + 1;
            npc.affinity = clampFloat((npc.affinity ?? 20) - 2, -100, 100);
        }
        if (Array.isArray(npc.memories) && npc.memories.length > MAX_NPC_MEMORIES) {
            npc.memories.length = MAX_NPC_MEMORIES;
        }
    }
    return list;
}

function getPrimaryRival(s = state) {
    ensureButterflyState(s);
    if (s.rivals.length > 0) return s.rivals[0];
    if (s.dynastyGrudges.length > 0) return s.dynastyGrudges[0];
    return null;
}

function applyNpcEffects(effects, s = state) {
    ensureButterflyState(s);
    if (!Array.isArray(effects) || !effects.length) return [];
    const updated = [];

    effects.forEach((eff) => {
        let targetNpc = null;
        if (eff.target === 'primaryRival') {
            const rv = getPrimaryRival(s);
            if (rv) {
                targetNpc = upsertNpcProfile({
                    id: rv.id, name: rv.name, familyName: rv.familyName, role: eff.role || rv.role || 'Rival',
                    age: rv.age ?? s.age, grudgeScore: rv.grudgeScore ?? -40, traits: eff.traits, goals: eff.goals
                }, s);
            } else if (eff.createIfMissing) {
                targetNpc = upsertNpcProfile({ role: eff.role || 'Rival', traits: eff.traits, goals: eff.goals, grudgeScore: -35 }, s);
            }
        } else {
            targetNpc = s.npcRegistry[0] || (eff.createIfMissing ? upsertNpcProfile({ role: eff.role || 'Colleague', traits: eff.traits, goals: eff.goals }, s) : null);
        }

        if (!targetNpc) return;

        if (Array.isArray(eff.traits) && eff.traits.length) targetNpc.traits = Array.from(new Set([...(targetNpc.traits || []), ...eff.traits]));
        if (Array.isArray(eff.goals) && eff.goals.length) targetNpc.goals = Array.from(new Set([...(targetNpc.goals || []), ...eff.goals]));
        if (typeof eff.affinityDelta === 'number') targetNpc.affinity = clampFloat((targetNpc.affinity ?? 50) + eff.affinityDelta, -100, 100);
        if (typeof eff.trustDelta === 'number') targetNpc.trust = clampFloat((targetNpc.trust ?? 50) + eff.trustDelta, -100, 100);
        if (typeof eff.respectDelta === 'number') targetNpc.respect = clampFloat((targetNpc.respect ?? 50) + eff.respectDelta, -100, 100);
        if (eff.statDeltas && typeof eff.statDeltas === 'object') {
            ['health', 'looks', 'smart', 'happy', 'energy', 'karma'].forEach((k) => {
                if (typeof eff.statDeltas[k] === 'number') {
                    targetNpc[k] = clampFloat((targetNpc[k] ?? 50) + eff.statDeltas[k], k === 'karma' ? -100 : 0, 100);
                }
            });
            if (typeof eff.statDeltas.wealth === 'number') {
                targetNpc.wealth = Math.max(0, Math.round((targetNpc.wealth ?? 0) + eff.statDeltas.wealth));
            }
        }
        if (eff.memorySummary) {
            addNpcMemory(targetNpc, { type: eff.memoryType || 'event_choice', summary: eff.memorySummary, delta: eff.statDeltas || {} }, s);
        }
        updated.push(targetNpc);
    });

    return updated;
}

function recordConsequenceTags(tags, sourceEventId, s = state) {
    ensureButterflyState(s);
    if (!Array.isArray(tags) || !tags.length) return;
    tags.forEach((tag) => {
        s.consequenceLedger.unshift({ tag, sourceEventId: sourceEventId || null, age: s.age ?? 0, year: s.year ?? null });
    });
    if (s.consequenceLedger.length > MAX_CONSEQUENCE_TAGS) s.consequenceLedger.length = MAX_CONSEQUENCE_TAGS;
}

function advanceStoryArc(ev, s = state) {
    ensureButterflyState(s);
    if (!ev || !ev.arcId) return null;
    const current = s.storyArcs[ev.arcId] || { arcId: ev.arcId, stage: 0, startedAge: s.age ?? 0, lastUpdatedAge: s.age ?? 0 };
    current.stage = Math.max(current.stage + 1, Number(ev.arcStage || 1));
    current.lastUpdatedAge = s.age ?? 0;
    s.storyArcs[ev.arcId] = current;
    return current;
}

function applyKarmaAndSkillDeltas(deltaKarma = 0, statDeltas = {}, s = state) {
    ensureButterflyState(s);
    if (typeof deltaKarma === 'number' && deltaKarma !== 0) {
        s.karma = clampFloat((s.karma || 0) + deltaKarma, -100, 100);
        if (typeof s.reputation === 'number') s.reputation = clampFloat(s.reputation + deltaKarma, 0, 100);
    }
    if (statDeltas && typeof statDeltas === 'object') {
        if (typeof statDeltas.smart === 'number') s.skills.analytical = clampFloat((s.skills.analytical ?? 10) + Math.round(statDeltas.smart * 0.6), 0, 100);
        if (typeof statDeltas.health === 'number') s.skills.wellness = clampFloat((s.skills.wellness ?? 10) + Math.round(statDeltas.health * 0.5), 0, 100);
    }
}

function recordHabitActivity(habitKey, opts = {}, s = state) {
    ensureButterflyState(s);
    if (!HABIT_KEYS.includes(habitKey)) return null;
    const h = s.habits[habitKey];
    h.activeThisYear = opts.activeThisYear !== undefined ? Boolean(opts.activeThisYear) : true;
    h.lastActiveAge = s.age ?? 0;
    const delta = typeof opts.consistencyDelta === 'number' ? opts.consistencyDelta : 0.04;
    h.consistencyScore = clampFloat(Number((h.consistencyScore + delta).toFixed(3)), 0, 1);
    if (habitKey === 'study') s.skills.analytical = clampFloat((s.skills.analytical ?? 10) + 1, 0, 100);
    else if (habitKey === 'gym') s.skills.wellness = clampFloat((s.skills.wellness ?? 10) + 1, 0, 100);
    return h;
}

function advanceHabitsOnYearEnd(s = state) {
    ensureButterflyState(s);
    HABIT_KEYS.forEach((key) => {
        const h = s.habits[key];
        if (h.activeThisYear) {
            h.streakYears = (h.streakYears || 0) + 1;
            h.totalYears = (h.totalYears || 0) + 1;
            h.consistencyScore = clampFloat(Number((h.consistencyScore + 0.09).toFixed(3)), 0, 1);
            h.lastActiveAge = s.age;
        } else {
            h.streakYears = 0;
            h.consistencyScore = clampFloat(Number((h.consistencyScore - 0.05).toFixed(3)), 0, 1);
        }
        h.activeThisYear = false;
    });

    (s.rivals || []).forEach((rv) => {
        if (rv && rv.grudgeScore <= -35) {
            rv.feudYears = (rv.feudYears || 0) + 1;
            if (rv.feudYears >= 5 && rv.rivalryStage !== 'lifelong' && rv.rivalryStage !== 'generational') {
                rv.rivalryStage = 'lifelong';
                rv.role = 'Lifelong Nemesis';
                s.eventFlags.lifelong_rivalry_active = true;
            }
        }
    });

    tickNpcsOnYearUp(s);
    return s.habits;
}

function getLongevityHabitModifiers(s = state) {
    ensureButterflyState(s);
    const gym = s.habits.gym || { consistencyScore: 0, totalYears: 0 };
    const tier = (gym.consistencyScore >= 0.7 && gym.totalYears >= 10)
        ? 'longevity_master'
        : (gym.totalYears > 0 && gym.consistencyScore >= 0.45 ? 'moderate_active' : 'sporadic_or_inactive');

    if (tier === 'longevity_master') {
        const decadeBonus = Math.min(0.15, Math.max(0, (gym.totalYears - 10) * 0.015));
        return { tier, illnessChanceMult: Math.max(0.35, 0.55 - decadeBonus), post65HealthDeclineMult: 0.55, post65LooksDeclineMult: 0.60, hospitalRecoveryBonus: 10 };
    }
    if (tier === 'moderate_active') {
        return { tier, illnessChanceMult: 0.85, post65HealthDeclineMult: 0.85, post65LooksDeclineMult: 0.85, hospitalRecoveryBonus: 4 };
    }
    return { tier, illnessChanceMult: gym.totalYears === 0 ? 1.25 : 1.12, post65HealthDeclineMult: 1.15, post65LooksDeclineMult: 1.1, hospitalRecoveryBonus: 0 };
}

function applyRivalImpact(impact, s = state) {
    ensureButterflyState(s);
    if (!impact || !impact.action || impact.action === 'none') return null;

    const baseLastName = (s.name || 'Nair').split(' ').slice(-1)[0] || 'Nair';
    const cData = COUNTRY_DATA[s.country] || null;
    const fallbackFamily = impact.familyName || (cData ? pickDistinctLastName(cData, baseLastName) : 'Vance');

    if (impact.action === 'create') {
        const id = `rival_${Date.now()}_${randInt(100, 999)}`;
        const rivalName = impact.rivalName || (cData ? `${cData.maleNames[0]} ${fallbackFamily}` : `Julian ${fallbackFamily}`);
        const grudge = clampFloat(Number(impact.grudgeScore ?? -45), -100, 100);
        const rivalryStage = grudge <= -45 ? 'career_major' : 'petty';
        const entry = {
            id,
            name: rivalName,
            familyName: fallbackFamily,
            role: impact.role || (rivalryStage === 'petty' ? 'Petty Rival' : 'Career Rival'),
            rivalryStage,
            feudYears: 1,
            tier: 'Rival',
            age: Math.max(10, (s.age || 18) + (impact.ageOffset || 0)),
            rel: clampFloat(50 + Math.round(grudge / 2), 0, 100),
            grudgeScore: grudge,
            originAge: s.age || 0,
            generation: impact.generation || 1,
            parentRivalId: impact.parentRivalId || null,
            tags: Array.isArray(impact.tags) ? [...impact.tags] : ['rival'],
            lifeStage: getLifeStageInfo(s.age || 18).titleCase,
            meta: `${fallbackFamily} Line • Grudge ${grudge}`,
            appearance: buildRelatedAppearance(s.appearance || setupConfig.appearance, s.age || 18, 'Male', false)
        };
        s.rivals.unshift(entry);
        s.dynastyGrudges.unshift({ ...entry, status: 'active' });
        upsertNpcProfile({ id: entry.id, name: entry.name, familyName: entry.familyName, role: entry.role, age: entry.age, grudgeScore: entry.grudgeScore, affinity: entry.rel, tags: entry.tags }, s);
        return entry;
    }

    const target = s.rivals[0] || s.dynastyGrudges[0];
    if (!target) return applyRivalImpact({ ...impact, action: 'create', familyName: fallbackFamily }, s);

    if (impact.action === 'escalate') {
        const delta = Number(impact.grudgeDelta ?? -20);
        target.grudgeScore = clampFloat((target.grudgeScore ?? -40) + delta, -100, 100);
        target.rel = clampFloat(50 + Math.round(target.grudgeScore / 2), 0, 100);
        target.feudYears = (target.feudYears || 1) + 2;
        if (target.grudgeScore <= -70 || target.feudYears >= 5) target.rivalryStage = 'lifelong';
        target.role = target.rivalryStage === 'lifelong' ? 'Lifelong Nemesis' : 'Escalated Rival';
        target.tags = Array.from(new Set([...(target.tags || []), ...(impact.tags || [])]));
        target.meta = `${target.familyName || fallbackFamily} Line • Grudge ${target.grudgeScore}`;
        upsertNpcProfile({ id: target.id, name: target.name, role: target.role, grudgeScore: target.grudgeScore, affinity: target.rel }, s);
        return target;
    }

    if (impact.action === 'resolve') {
        const delta = Number(impact.grudgeDelta ?? 35);
        target.grudgeScore = clampFloat((target.grudgeScore ?? -40) + delta, -100, 100);
        target.rel = clampFloat((target.rel ?? 20) + Math.max(10, Math.round(delta / 2)), 0, 100);
        if (target.grudgeScore >= (impact.resolveIfAbove ?? 25)) {
            target.rivalryStage = 'resolved';
            s.rivals = s.rivals.filter(r => r.id !== target.id);
            s.dynastyGrudges = s.dynastyGrudges.map(g => g.id === target.id ? { ...g, grudgeScore: target.grudgeScore, status: 'resolved', rivalryStage: 'resolved' } : g);
            if (Array.isArray(s.friends)) s.friends.unshift({ ...target, tier: 'Friend', role: 'Friend' });
        }
        return target;
    }

    if (impact.action === 'inherit_next_gen') {
        const nextGen = (target.generation || 1) + 1;
        const childName = (Array.isArray(s.children) && s.children[0]?.name)
            ? `${s.children[0].name.split(' ')[0]} ${target.familyName || fallbackFamily}`
            : `Next-Gen ${target.familyName || fallbackFamily}`;
        const inherited = {
            id: `rival_gen${nextGen}_${Date.now()}`,
            name: childName,
            familyName: target.familyName || fallbackFamily,
            role: `Gen ${nextGen} Generational Rival`,
            rivalryStage: 'generational',
            feudYears: (target.feudYears || 1) + 3,
            tier: 'Rival',
            age: Math.max(1, (Array.isArray(s.children) && s.children[0]?.age) ? s.children[0].age : 10),
            rel: 10,
            grudgeScore: clampFloat((target.grudgeScore ?? -55) + (impact.grudgeDelta ?? -15), -100, 100),
            originAge: s.age || 0,
            generation: nextGen,
            parentRivalId: target.id,
            tags: Array.from(new Set([...(target.tags || []), 'inherited', 'generational', ...(impact.tags || [])])),
            lifeStage: 'Young Adult',
            meta: `Gen ${nextGen} ${target.familyName || fallbackFamily}`,
            appearance: target.appearance
        };
        s.rivals.unshift(inherited);
        s.dynastyGrudges.unshift({ ...inherited, status: 'generational' });
        upsertNpcProfile({ id: inherited.id, name: inherited.name, familyName: inherited.familyName, role: inherited.role, age: inherited.age, grudgeScore: inherited.grudgeScore, generation: inherited.generation, tags: inherited.tags }, s);
        return inherited;
    }

    return target;
}

function interpolateEventTemplate(template, s = state) {
    ensureButterflyState(s);
    const rival = getPrimaryRival(s);
    const activeNpc = s.npcRegistry[0] || rival || null;
    const heirName = (Array.isArray(s.children) && s.children[0]?.name) ? s.children[0].name : 'your heir';
    const latestMemory = (activeNpc && Array.isArray(activeNpc.memories) && activeNpc.memories[0]?.summary)
        ? activeNpc.memories[0].summary
        : 'no prior clash recorded';

    const map = {
        '{name}': s.name || 'You',
        '{city}': s.city || 'Your City',
        '{jobTitle}': s.jobTitle || 'Citizen',
        '{rivalName}': rival?.name || activeNpc?.name || 'an old rival',
        '{rivalFamily}': rival?.familyName || activeNpc?.familyName || 'the rival family',
        '{npcName}': activeNpc?.name || rival?.name || 'a colleague',
        '{npcRole}': activeNpc?.role || rival?.role || 'Peer',
        '{npcFamily}': activeNpc?.familyName || rival?.familyName || 'their family',
        '{npcMemory}': latestMemory,
        '{heirName}': heirName
    };
    let out = String(template || '');
    Object.entries(map).forEach(([k, v]) => { out = out.split(k).join(v); });
    return out;
}

function evaluateEventConditions(ev, s = state) {
    ensureButterflyState(s);
    const cond = ev.conditions || {};
    const age = Number(s.age ?? 0);
    if (typeof cond.minAge === 'number' && age < cond.minAge) return false;
    if (typeof cond.maxAge === 'number' && age > cond.maxAge) return false;

    const stageKey = getLifeStageInfo(age).key;
    if (Array.isArray(cond.lifeStages) && cond.lifeStages.length > 0 && !cond.lifeStages.includes(stageKey)) return false;

    if (Array.isArray(cond.requiredFlags)) {
        for (const flg of cond.requiredFlags) {
            if (flg === 'has_children') {
                if (!Array.isArray(s.children) || s.children.length === 0) return false;
            } else if (!s.eventFlags[flg]) return false;
        }
    }
    if (Array.isArray(cond.forbiddenFlags)) {
        for (const flg of cond.forbiddenFlags) {
            if (s.eventFlags[flg]) return false;
        }
    }
    if (Array.isArray(cond.requiredConsequences)) {
        const ledgerTags = new Set((s.consequenceLedger || []).map(item => item.tag));
        for (const tag of cond.requiredConsequences) {
            if (!ledgerTags.has(tag)) return false;
        }
    }
    if (cond.minHabitYears && typeof cond.minHabitYears === 'object') {
        for (const [hKey, reqYears] of Object.entries(cond.minHabitYears)) {
            if ((s.habits[hKey]?.totalYears || 0) < reqYears) return false;
        }
    }
    if (typeof cond.hasActiveRival === 'boolean') {
        const activeRivals = s.rivals.length > 0 || s.dynastyGrudges.some(g => g.status !== 'resolved');
        if (cond.hasActiveRival !== activeRivals) return false;
    }
    if (age < (s.eventCooldowns[ev.id] ?? -Infinity)) return false;
    return true;
}

function selectDeterministicEvent(s = state, rngFn = Math.random) {
    ensureButterflyState(s);
    const candidates = ButterflyContentLayer.getEvents().filter(ev => evaluateEventConditions(ev, s));
    if (!candidates.length) return null;

    const sorted = [...candidates].sort((a, b) => String(a.id).localeCompare(String(b.id)));
    const totalWeight = sorted.reduce((sum, ev) => sum + Math.max(0.01, Number(ev.weight ?? 1)), 0);
    const roll = Math.max(0, Math.min(0.999999, Number(rngFn()))) * totalWeight;

    let acc = 0;
    for (const ev of sorted) {
        acc += Math.max(0.01, Number(ev.weight ?? 1));
        if (roll <= acc) return ev;
    }
    return sorted[sorted.length - 1];
}

function applyEventChoice(ev, choiceId, s = state) {
    ensureButterflyState(s);
    const choice = (ev.choices || []).find(c => c.id === choiceId) || ev.choices?.[0];
    if (!choice) return null;

    s.eventCooldowns[ev.id] = (s.age ?? 0) + Math.max(0, Number(ev.cooldownYears ?? 3));

    if (choice.statDeltas && typeof choice.statDeltas === 'object') {
        Object.entries(choice.statDeltas).forEach(([k, d]) => {
            if (k === 'money' || k === 'cash') {
                s.cash = Math.max(0, (s.cash || 0) + localCost(d * 100));
            } else {
                modStat(k, d, { bypassCap: true });
            }
        });
    }

    applyKarmaAndSkillDeltas(choice.karmaDelta || 0, choice.statDeltas || {}, s);

    if (choice.habitImpacts && typeof choice.habitImpacts === 'object') {
        Object.entries(choice.habitImpacts).forEach(([hKey, impact]) => {
            recordHabitActivity(hKey, impact || { activeThisYear: true }, s);
        });
    }

    const rivalResult = choice.rivalImpact ? applyRivalImpact(choice.rivalImpact, s) : null;
    const npcUpdates = applyNpcEffects(choice.npcEffects || [], s);
    recordConsequenceTags(choice.consequenceTags || [], ev.id, s);
    const arcState = advanceStoryArc(ev, s);

    if (Array.isArray(choice.setFlags)) choice.setFlags.forEach((f) => { s.eventFlags[f] = true; });
    if (Array.isArray(choice.clearFlags)) choice.clearFlags.forEach((f) => { delete s.eventFlags[f]; });

    const outcomeText = interpolateEventTemplate(choice.outcomeTemplate || ev.promptTemplate || ev.title, s);
    s.triggeredEventHistory.unshift({ age: s.age ?? 0, eventId: ev.id, choiceId: choice.id, title: ev.title, outcome: outcomeText });
    addLog(`Age ${s.age}: ${outcomeText}`);
    return { event: ev, choice, outcomeText, rivalResult, npcUpdates, arcState };
}

function getButterflyCareerTrackActions(s = state) {
    ensureButterflyState(s);
    const tracks = ButterflyContentLayer.getCareers() || [];
    return tracks.map((tr) => {
        const stageIdx = s.careerTrackProgress[tr.id] ?? 0;
        const stageTitle = tr.stages?.[Math.min(stageIdx, (tr.stages?.length || 1) - 1)] || tr.title;
        const knowledge = typeof sheetValue === 'function' ? sheetValue(s, 'knowledge') : (s.stats?.smart || 0);
        const meetsSmart = knowledge >= (tr.minSmart || 0);
        const reqHabits = tr.requiredHabits || {};
        const meetsHabits = Object.entries(reqHabits).every(([hk, minY]) => (s.habits[hk]?.totalYears || 0) >= minY);
        const sal = localWage(Math.round((tr.baseSalaryUSD || 60000) * (1 + stageIdx * 0.25)));
        const onThisTrack = s.jobTitle === stageTitle;
        const nextStage = tr.stages?.[stageIdx + 1];
        const reqStr = [`Knowledge ${tr.minSmart}+`, ...Object.entries(reqHabits).map(([hk, y]) => `${hk} ${y}yr`)].join(' • ');

        return {
            activityId: `career_track_${tr.id}`,
            title: onThisTrack && nextStage ? `Promote: ${nextStage} (${tr.title})` : `Track: ${stageTitle} (${tr.title})`,
            desc: `${tr.sector} • ${fmtMoney(sal)}/yr • Req: ${reqStr}`,
            cost: 0,
            energy: 12,
            minAge: 18,
            badge: onThisTrack && nextStage ? 'Promote' : `${fmtShortMoney(sal)}/yr`,
            run: () => {
                if (!meetsSmart || !meetsHabits) {
                    showToast(`Requires ${reqStr}`);
                    return;
                }
                if (onThisTrack && nextStage) {
                    const nextIdx = stageIdx + 1;
                    s.careerTrackProgress[tr.id] = nextIdx;
                    s.jobTitle = nextStage;
                    s.salary = localWage(Math.round((tr.baseSalaryUSD || 60000) * (1 + nextIdx * 0.25)));
                    addLog(`Promoted to ${nextStage} in ${tr.title}!`);
                    showToast(`Promoted: ${nextStage}!`);
                } else {
                    s.isEmployed = true;
                    s.jobTitle = stageTitle;
                    s.salary = sal;
                    if (!['higher_ed', 'elementary', 'middle', 'high_school'].includes(s.schoolStage)) s.schoolStage = 'working';
                    addLog(`Joined career track ${tr.title} as ${stageTitle} (${fmtMoney(sal)}/yr).`);
                    showToast(`Hired: ${stageTitle}`);
                }
                if (tr.rivalProne && !getPrimaryRival(s) && Math.random() < 0.35) {
                    const ev = ButterflyContentLayer.getEvents().find(e => e.id === 'evt_career_backstab_deal');
                    if (ev && typeof openButterflyEventModal === 'function') openButterflyEventModal(ev);
                }
            }
        };
    });
}
