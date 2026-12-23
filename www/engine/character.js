// Direct KPIs. A tap writes the meter. No bar is computed from another.
const KPI_HUD = ['smart', 'happy', 'looks', 'health'];
const KPI_PROFILE = ['fitness', 'charm', 'reputation'];
const STREAK_MARKS = [3, 5, 10];

const CHARACTER_ROWS = [
    { id: 'fitness', label: 'Fitness' },
    { id: 'charm', label: 'Charisma' },
    { id: 'reputation', label: 'Reputation' }
];

function metricLabel(key) {
    if (key === 'smart' || key === 'savvy' || key === 'knowledge') return 'Savvy';
    if (key === 'charm') return 'Charisma';
    const row = CHARACTER_ROWS.find(item => item.id === key);
    return row ? row.label : key;
}

function finiteNum(value, fallback) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
}

function approachValue(current, target, maxStep) {
    const c = finiteNum(current, target);
    const t = finiteNum(target, c);
    const d = t - c;
    if (Math.abs(d) <= maxStep) return t;
    return c + Math.sign(d) * maxStep;
}

function rollKarmaBand() {
    const roll = Math.random() * 100;
    if (roll < 1) return { band: 'blessed', breeze: true, karma: randInt(86, 96) };
    if (roll < 5) return { band: 'blessed', breeze: false, karma: randInt(70, 84) };
    if (roll < 20) return { band: 'hard', breeze: false, karma: randInt(12, 32) };
    return { band: 'ordinary', breeze: false, karma: randInt(42, 58) };
}

function ensureKpiStreaks(sheet) {
    if (!sheet.streaks || typeof sheet.streaks !== 'object') sheet.streaks = {};
    ['study', 'workout', 'people', 'finish'].forEach(key => {
        if (!sheet.streaks[key] || typeof sheet.streaks[key] !== 'object') {
            sheet.streaks[key] = { years: 0, paid: {}, activeAge: null };
        }
        if (!sheet.streaks[key].paid || typeof sheet.streaks[key].paid !== 'object') sheet.streaks[key].paid = {};
    });
    return sheet.streaks;
}

function ensureCharacter(s = state) {
    if (!s.stats) s.stats = { smart: 45, happy: 85, looks: 75, health: 95, energy: 100, athletic: 55 };
    if (!s.character || typeof s.character !== 'object') s.character = {};
    const sheet = s.character;
    if (typeof sheet.fitness !== 'number') sheet.fitness = clamp((s.stats && s.stats.athletic) || 55);
    if (typeof sheet.charm !== 'number') sheet.charm = clamp(randInt(40, 60));
    if (typeof sheet.reputation !== 'number') {
        const born = typeof sheet.ambition === 'number' ? Math.round((sheet.ambition + 20) / 2) : 25;
        sheet.reputation = clamp(born, 8, 40);
    }
    if (typeof sheet.lust !== 'number') sheet.lust = 50;
    if (typeof sheet.generosity !== 'number') sheet.generosity = clamp(randInt(40, 60));
    if (typeof sheet.face !== 'number') sheet.face = clamp((s.stats && s.stats.looks) || 50);
    if (typeof sheet.stress !== 'number') sheet.stress = (s.age || 0) <= 4 ? 8 : 15;
    if (typeof sheet.chronicStressYears !== 'number') sheet.chronicStressYears = 0;
    if (typeof sheet.crime !== 'number') sheet.crime = 0;
    if (typeof sheet.heat !== 'number') sheet.heat = 0;
    if (typeof sheet.notorietyTag !== 'string') sheet.notorietyTag = '';
    if (typeof sheet.karma !== 'number' || typeof sheet.karmaBand !== 'string') {
        const rolled = rollKarmaBand();
        sheet.karma = rolled.karma;
        sheet.karmaBand = rolled.band;
        sheet.karmaBreeze = rolled.breeze;
    }
    if (typeof sheet.karmaBreeze !== 'boolean') sheet.karmaBreeze = false;
    if (typeof s.fame !== 'number') s.fame = 0;
    s.stats.athletic = clamp(sheet.fitness);
    s.stats.energy = 100;
    s.stats.stress = clamp(sheet.stress);
    ensureKpiStreaks(sheet);
    if (!sheet._yearGain || typeof sheet._yearGain !== 'object') sheet._yearGain = {};
    if (sheet._yearGainAge !== (s.age || 0)) {
        sheet._yearGain = {};
        sheet._yearGainAge = s.age || 0;
    }
    if (!sheet.moneyMarks || typeof sheet.moneyMarks !== 'object') sheet.moneyMarks = {};
    return sheet;
}

function kpiAgeScale(delta, s = state) {
    if (!delta) return 0;
    const age = s.age || 0;
    let scaled = delta;
    if (delta > 0 && age > 0 && age < 13) scaled = delta + 2;
    if (delta > 0 && age >= 85) scaled = Math.max(1, Math.round(delta * 0.5));
    return scaled;
}

function markKpiStreak(kind, s = state) {
    const sheet = ensureCharacter(s);
    const row = sheet.streaks[kind];
    if (!row) return;
    row.activeAge = s.age || 0;
}

function writeHud(key, delta, s = state) {
    if (!s.stats || !KPI_HUD.includes(key) || !delta) return 0;
    const before = clamp(s.stats[key] || 0);
    s.stats[key] = clamp(before + delta);
    return s.stats[key] - before;
}

function writeProfile(key, delta, s = state) {
    const sheet = ensureCharacter(s);
    if (!KPI_PROFILE.includes(key) || !delta) return 0;
    const before = clamp(sheet[key] || 0);
    sheet[key] = clamp(before + delta);
    if (key === 'fitness') s.stats.athletic = sheet.fitness;
    return sheet[key] - before;
}

function writeStress(delta, s = state) {
    const sheet = ensureCharacter(s);
    const before = clamp(sheet.stress || 0);
    sheet.stress = clamp(before + delta);
    s.stats.stress = sheet.stress;
    return sheet.stress - before;
}

function writeFame(delta, s = state) {
    const before = Math.max(0, finiteNum(s.fame, 0));
    s.fame = clamp(before + delta, 0, 100);
    if (delta > 0 && s.fame >= 20) writeProfile('reputation', 2, s);
    return s.fame - before;
}

function writeCrime(delta, s = state) {
    const sheet = ensureCharacter(s);
    const before = clamp(sheet.crime || 0);
    sheet.crime = clamp(before + delta);
    if (delta > 0) sheet.heat = clamp((sheet.heat || 0) + Math.max(2, Math.round(delta / 2)));
    return sheet.crime - before;
}

function applyKpiWrites(writes, s = state) {
    if (!writes || typeof writes !== 'object') return writes;
    Object.keys(writes).forEach(key => {
        const delta = writes[key];
        if (!delta) return;
        if (KPI_HUD.includes(key) || key === 'savvy') writeHud(key === 'savvy' ? 'smart' : key, delta, s);
        else if (KPI_PROFILE.includes(key) || key === 'charisma') writeProfile(key === 'charisma' ? 'charm' : key, delta, s);
        else if (key === 'stress') writeStress(delta, s);
        else if (key === 'fame') writeFame(delta, s);
        else if (key === 'crime') writeCrime(delta, s);
        else if (key === 'lust' || key === 'generosity') {
            const sheet = ensureCharacter(s);
            sheet[key] = clamp((sheet[key] || 50) + delta);
        }
    });
    return writes;
}

function characterBarValues(s = state) {
    const sheet = ensureCharacter(s);
    return {
        smart: clamp(s.stats.smart),
        happy: clamp(s.stats.happy),
        looks: clamp(s.stats.looks),
        health: clamp(s.stats.health),
        savvy: clamp(s.stats.smart),
        stress: clamp(sheet.stress),
        fitness: clamp(sheet.fitness),
        charm: clamp(sheet.charm),
        reputation: clamp(sheet.reputation),
        fame: clamp(s.fame || 0),
        crime: clamp(sheet.crime || 0),
        heat: clamp(sheet.heat || 0)
    };
}

function applyCharacterBars(s = state) {
    if (!s.stats) return null;
    ensureCharacter(s);
    KPI_HUD.forEach(key => { s.stats[key] = clamp(s.stats[key] || 0); });
    s.stats.athletic = clamp(s.character.fitness);
    s.stats.energy = 100;
    s.stats.stress = clamp(s.character.stress);
    if (s.isDead) s.stats.health = 0;
    else if (s.stats.health < 1) s.stats.health = 1;
    s._characterBars = {
        smart: s.stats.smart,
        happy: s.stats.happy,
        looks: s.stats.looks,
        health: s.stats.health,
        stress: s.stats.stress
    };
    return characterBarValues(s);
}

function absorbCharacterBars() {}

function sheetValue(s, key) {
    const life = s || state;
    const sheet = ensureCharacter(life);
    if (key === 'knowledge' || key === 'smart' || key === 'savvy' || key === 'street') return clamp(life.stats.smart);
    if (key === 'cheer') return clamp(life.stats.happy);
    if (key === 'fitness') return clamp(sheet.fitness);
    if (key === 'charm') return clamp(sheet.charm);
    if (key === 'ambition' || key === 'willpower' || key === 'reputation') return clamp(sheet.reputation);
    if (key === 'notoriety' || key === 'fame') return clamp(life.fame || 0);
    if (key === 'crime') return clamp(sheet.crime || 0);
    if (key === 'stress') return clamp(sheet.stress || 0);
    if (key === 'face') return clamp(sheet.face || life.stats.looks || 50);
    const value = sheet[key];
    return typeof value === 'number' ? value : 50;
}

function yearGainRoom() {
    return 100;
}

function nudgeCharacter(key, delta, s = state) {
    if (!delta) return 0;
    const scaled = key === 'reputation' || key === 'ambition' || key === 'willpower'
        ? delta
        : kpiAgeScale(delta, s);
    if (key === 'knowledge' || key === 'smart' || key === 'savvy' || key === 'street') return writeHud('smart', scaled, s);
    if (key === 'cheer' || key === 'happy') return writeHud('happy', scaled, s);
    if (key === 'looks') return writeHud('looks', scaled, s);
    if (key === 'health') return writeHud('health', scaled, s);
    if (key === 'fitness') return writeProfile('fitness', scaled, s);
    if (key === 'charm') return writeProfile('charm', scaled, s);
    if (key === 'ambition' || key === 'willpower' || key === 'reputation') {
        const step = Math.sign(delta) * Math.max(1, Math.round(Math.abs(delta) / 2));
        return writeProfile('reputation', step, s);
    }
    if (key === 'notoriety' || key === 'fame') return writeFame(scaled, s);
    if (key === 'crime') return writeCrime(scaled, s);
    if (key === 'stress') return writeStress(delta, s);
    if (key === 'lust' || key === 'generosity') {
        const sheet = ensureCharacter(s);
        const before = finiteNum(sheet[key], 50);
        sheet[key] = clamp(before + delta);
        return sheet[key] - before;
    }
    return 0;
}

function markInfamous(delta, s = state) {
    const sheet = ensureCharacter(s);
    sheet.notorietyTag = 'infamous';
    writeCrime(Math.max(4, delta || 4), s);
    return writeFame(delta || 4, s);
}

function syncCharacterSkills(s = state) {
    if (!s.skills || typeof s.skills !== 'object') s.skills = { analytical: 10, leadership: 10, wellness: 10 };
    const sheet = ensureCharacter(s);
    s.skills.analytical = clamp(Math.round(s.stats.smart));
    s.skills.wellness = clamp(Math.round(sheet.fitness));
    s.skills.leadership = clamp(Math.round(sheet.charm * 0.55 + sheet.reputation * 0.45));
    s.skills.rapport = clamp(Math.round(sheet.charm * 0.60 + sheet.generosity * 0.40));
    return s.skills;
}

function karmaLuckSwing(s = state) {
    const sheet = ensureCharacter(s);
    const breeze = Boolean(sheet.karmaBreeze);
    const bus = Math.random() < (breeze ? 0.22 : 0.12);
    const mag = bus ? randInt(16, 28) : randInt(1, 8);
    const bias = (sheet.karma || 50) - 50;
    const favor = 50 + bias * (breeze ? 0.85 : 0.55);
    const dir = Math.random() * 100 < favor ? 1 : -1;
    return dir * mag;
}

function karmaChance(statChance, s = state) {
    const sheet = ensureCharacter(s);
    const stats = clamp(finiteNum(statChance, 50), 0, 100);
    let luck = 50 + karmaLuckSwing(s) + ((sheet.karma || 50) - 50) * 0.35;
    if (sheet.karmaBreeze) luck += 8;
    luck = clamp(luck, 0, 100);
    return clamp(Math.round(stats * 0.65 + luck * 0.35), 2, 98);
}

function karmaSucceeds(statChance, s = state) {
    return Math.random() * 100 < karmaChance(statChance, s);
}

function stressTarget(s = state) {
    let target = (s.age || 0) <= 4 ? 8 : 16;
    if (typeof isInActiveSchool === 'function' && isInActiveSchool()) target += 10;
    if (s.isEmployed) {
        const jobStress = s.career && typeof s.career.stress === 'number' ? s.career.stress : 18;
        target += Math.round(jobStress * 0.4);
    } else if ((s.age || 0) >= 18 && (s.age || 0) < 65) {
        target += 8;
    }
    if (s.housingType === 'shelter') target += 12;
    if ((s.debt || 0) > 0) target += 6;
    if ((s.cash || 0) <= 0 && (s.age || 0) >= 18) target += 4;
    const diseases = (s.hospitalState && s.hospitalState.diseases) || [];
    target += Math.min(12, diseases.length * 4);
    if (s.mistress) target += 6;
    return clamp(target);
}

function tickStress(s = state, step = 3) {
    const sheet = ensureCharacter(s);
    const target = stressTarget(s);
    sheet.stress = clamp(Math.round(approachValue(sheet.stress, target, Math.max(step, 4))));
    s.stats.stress = sheet.stress;
    return sheet.stress;
}

function tickChronicStressYears(s = state) {
    const sheet = ensureCharacter(s);
    if (sheet.stress >= 70) sheet.chronicStressYears = (sheet.chronicStressYears || 0) + 1;
    else sheet.chronicStressYears = Math.max(0, (sheet.chronicStressYears || 0) - 1);
    return sheet.chronicStressYears;
}

function payKpiStreaks(s = state) {
    const sheet = ensureCharacter(s);
    const streaks = ensureKpiStreaks(sheet);
    const pays = {
        study: () => writeHud('smart', 4, s),
        workout: () => { writeProfile('fitness', 4, s); writeHud('health', 2, s); },
        people: () => writeProfile('charm', 4, s),
        finish: () => writeProfile('reputation', 2, s)
    };
    Object.keys(streaks).forEach(kind => {
        const row = streaks[kind];
        if (row.activeAge === (s.age || 0) - 1 || row.activeAge === s.age) row.years = (row.years || 0) + 1;
        else row.years = Math.max(0, (row.years || 0) - 1);
        STREAK_MARKS.forEach(mark => {
            if (row.years >= mark && !row.paid[mark]) {
                row.paid[mark] = true;
                if (mark === 3 && pays[kind]) pays[kind]();
                if (mark === 5) {
                    if (kind === 'study') writeHud('smart', 5, s);
                    if (kind === 'workout') { writeProfile('fitness', 5, s); writeHud('health', 2, s); }
                    if (kind === 'people') writeProfile('charm', 5, s);
                    if (kind === 'finish') writeProfile('reputation', 2, s);
                }
                if (mark === 10) {
                    if (kind === 'study') writeHud('smart', 6, s);
                    if (kind === 'workout') { writeProfile('fitness', 6, s); writeHud('health', 3, s); }
                    if (kind === 'people') writeProfile('charm', 6, s);
                    if (kind === 'finish') writeProfile('reputation', 3, s);
                }
                if (typeof addLog === 'function') {
                    addLog(`A ${mark}-year ${kind} streak paid off.`);
                }
            }
        });
    });
}

function tickYearKpis(s = state) {
    const sheet = ensureCharacter(s);
    tickStress(s, 4);
    tickChronicStressYears(s);
    if (sheet.stress >= 56 && sheet.stress < 70) writeHud('happy', -3, s);
    if ((sheet.chronicStressYears || 0) >= 2 && sheet.stress >= 70) {
        writeHud('health', -6, s);
        writeHud('happy', -6, s);
        writeStress(-8, s);
        if (typeof addLog === 'function') addLog('The load of the last years broke into a crisis.');
    }
    if ((s.fame || 0) > 0) writeFame(-2, s);
    if ((sheet.heat || 0) > 0) sheet.heat = Math.max(0, sheet.heat - 3);
    if (s.housingType === 'owned' && !sheet.moneyMarks.home) {
        sheet.moneyMarks.home = true;
        writeProfile('reputation', 2, s);
    }
    const worth = typeof moneyNetWorth === 'function' ? moneyNetWorth(s) : ((s.cash || 0) + (s.savings || 0));
    if (worth >= 250000 && !sheet.moneyMarks.rich) {
        sheet.moneyMarks.rich = true;
        writeProfile('reputation', 2, s);
    }
    if (s.isEmployed || (typeof isInActiveSchool === 'function' && isInActiveSchool())) {
        markKpiStreak('finish', s);
        writeProfile('reputation', 2, s);
        writeStress(-1, s);
    }
    if (s.career && typeof s.career.review === 'number' && s.career.review < 40) {
        writeProfile('reputation', -6, s);
        writeStress(4, s);
    }
    payKpiStreaks(s);
    applyCharacterBars(s);
}

function refillEnergyForYear(s = state) {
    if (s.stats) s.stats.energy = 100;
    return 100;
}

function tickEnergyCap(s = state) {
    return 100;
}

function currentEnergyCap() {
    return 100;
}

function energyCapTarget() {
    return 100;
}

function syncCharacterBars(s = state) {
    ensureCharacter(s);
    const bars = applyCharacterBars(s);
    syncCharacterSkills(s);
    return bars;
}

function moneyPressure(s = state) {
    if ((s.age || 0) < 18 && !s.movedOut) return 0;
    let p = 0;
    if (s.housingType === 'shelter') p += 45;
    if (s._missedBillYear === s.age) p += 25;
    if (finiteNum(s.cash, 0) <= 0) p += 15;
    const income = Math.max(1, finiteNum(s.salary, 0) || 8000);
    p += clamp((finiteNum(s.debt, 0) / income) * 20, 0, 25);
    return clamp(p);
}
