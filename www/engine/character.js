// Character sheet. Traits write the five bars. Bars are never the source of truth.
const CHARACTER_BORN = ['knowledge', 'street', 'willpower', 'generosity', 'cheer', 'charm'];
const YEAR_TRAIT_CAP = 8;

const CHARACTER_ROWS = [
    { id: 'knowledge', label: 'Knowledge' },
    { id: 'street', label: 'Instinct' },
    { id: 'lust', label: 'Lust' },
    { id: 'willpower', label: 'Willpower' },
    { id: 'generosity', label: 'Generosity' },
    { id: 'cheer', label: 'Cheer' },
    { id: 'charm', label: 'Charisma' },
    { id: 'ambition', label: 'Ambition' },
    { id: 'fitness', label: 'Fitness' },
    { id: 'notoriety', label: 'Notoriety' }
];

function metricLabel(key) {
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

function ensureCharacter(s = state) {
    if (!s.character || typeof s.character !== 'object') s.character = {};
    const sheet = s.character;
    CHARACTER_BORN.forEach(key => {
        if (typeof sheet[key] === 'number' && Number.isFinite(sheet[key])) return;
        let rolled = randInt(40, 60);
        const tree = s.familyTree;
        const pulls = [];
        if (tree) {
            [tree.mom, tree.dad].forEach(parent => {
                if (parent && parent.character && typeof parent.character[key] === 'number') pulls.push(parent.character[key]);
            });
        }
        if (pulls.length) {
            const avg = pulls.reduce((sum, n) => sum + n, 0) / pulls.length;
            rolled = Math.round(rolled * 0.8 + avg * 0.2);
        }
        sheet[key] = clamp(rolled);
    });
    if (typeof sheet.lust !== 'number') sheet.lust = 50;
    if (typeof sheet.ambition !== 'number') sheet.ambition = 50;
    if (typeof sheet.fitness !== 'number') sheet.fitness = clamp((s.stats && s.stats.athletic) || 55);
    if (typeof sheet.notoriety !== 'number') sheet.notoriety = 0;
    if (typeof sheet.notorietyTag !== 'string') sheet.notorietyTag = '';
    if (typeof sheet.face !== 'number') sheet.face = clamp((s.stats && s.stats.looks) || 50);
    if (typeof sheet.constitution !== 'number') sheet.constitution = clamp((s.stats && s.stats.health) || 70);
    if (typeof sheet.stress !== 'number') sheet.stress = (s.age || 0) <= 4 ? 4 : 12;
    if (typeof sheet.chronicStressYears !== 'number') sheet.chronicStressYears = 0;
    if (typeof sheet.energyCap !== 'number') sheet.energyCap = energyCapTarget(s);
    if (!sheet._yearGain || typeof sheet._yearGain !== 'object') sheet._yearGain = {};
    if (sheet._yearGainAge !== (s.age || 0)) {
        sheet._yearGain = {};
        sheet._yearGainAge = s.age || 0;
    }
    return sheet;
}

function parentBond(s) {
    const tree = s && s.familyTree;
    const rels = [];
    if (tree && tree.mom && typeof tree.mom.rel === 'number') rels.push(tree.mom.rel);
    if (tree && tree.dad && typeof tree.dad.rel === 'number') rels.push(tree.dad.rel);
    if (!rels.length) return 50;
    return rels.reduce((sum, n) => sum + n, 0) / rels.length;
}

function bestFriendBond(s) {
    const friends = (s && s.friends) || [];
    let best = null;
    friends.forEach(person => {
        if (!person || typeof person.rel !== 'number') return;
        if (best == null || person.rel > best) best = person.rel;
    });
    return best;
}

function bondScore(s = state) {
    if (s.partner && typeof s.partner.rel === 'number') return clamp(s.partner.rel);
    if ((s.age || 0) < 18) return clamp(parentBond(s));
    const friend = bestFriendBond(s);
    if (friend != null) return clamp(friend);
    if (s.familyTree && (s.familyTree.mom || s.familyTree.dad)) return clamp(parentBond(s));
    return 28;
}

function standingScore(s = state) {
    const age = s.age || 0;
    if (age <= 4) return 62;
    if (typeof isInActiveSchool === 'function' && isInActiveSchool()) {
        const gpa = finiteNum(s.gpa, 2.5);
        return clamp(Math.max(25, (gpa / 4) * 100));
    }
    if (s.isEmployed) {
        if (typeof careerScoreParts === 'function' && s.career) {
            try {
                const scored = careerScoreParts(s, s.career);
                if (scored && typeof scored.score === 'number') return clamp(scored.score);
            } catch (e) {}
        }
        const review = s.career && typeof s.career.review === 'number' ? s.career.review
            : (s.career && typeof s.career.performance === 'number' ? s.career.performance : 55);
        return clamp(review);
    }
    if (age >= 65) return 58;
    if (age >= 18) return 36;
    return 50;
}

function stressCap(stress) {
    return clamp(100 - 0.85 * Math.max(0, finiteNum(stress, 0) - 30), 28, 100);
}

function illnessHit(s = state) {
    const diseases = (s.hospitalState && s.hospitalState.diseases) || [];
    const raw = diseases.reduce((sum, d) => {
        if (!d) return sum;
        const dmg = Math.max(0, finiteNum(d.annualDamage, 0));
        const treated = Boolean(d.treated);
        const base = treated ? dmg * 0.5 : dmg;
        const yearsHad = Math.max(1, finiteNum(d.yearsHad, 1));
        const course = d.course || 'chronic';
        const worsen = course === 'serious' ? 2 * Math.max(0, yearsHad - 1) : 0;
        return sum + base + (treated ? worsen * 0.5 : worsen);
    }, 0);
    return Math.round(raw);
}

function moneyPressure(s = state) {
    if ((s.age || 0) < 18 && !s.movedOut) return 0;
    let p = 0;
    if (s.housingType === 'shelter') p += 45;
    if (s._missedBillYear === s.age) p += 25;
    if (finiteNum(s.cash, 0) <= 0) p += 15;
    const income = Math.max(1, finiteNum(s.salary, 0) || 8000);
    p += clamp((finiteNum(s.debt, 0) / income) * 20, 0, 25);
    const loans = Array.isArray(s.personalLoans) ? s.personalLoans : [];
    if (loans.some(loan => loan && loan.status === 'active' && (loan.overdueYears || 0) > 0)) p += 15;
    return clamp(p);
}

function energyCapTarget(s = state) {
    const sheet = s.character || {};
    const age = Math.max(0, finiteNum(s.age, 0));
    const fitness = clamp(sheet.fitness ?? (s.stats && s.stats.athletic) ?? 50);
    const bars = s._characterBars || {};
    const happy = clamp(bars.happy ?? (s.stats && s.stats.happy) ?? 50);
    const health = clamp(bars.health ?? (s.stats && s.stats.health) ?? 50);
    let base;
    if (age <= 4) base = 54 + age * 3;
    else if (age <= 12) base = 66 + (age - 4) * 2.25;
    else if (age <= 17) base = 84 + (age - 12) * 2;
    else if (age <= 24) base = 94 + (age - 17);
    else base = 100;

    const condition = ((fitness - 50) + (happy - 50) + (health - 50)) / 3;
    let cap = base;
    if (age >= 30 && age <= 50) {
        const slipYears = age - 30;
        const hold = condition >= 8 ? 0 : condition >= -8 ? 0.25 : 0.7;
        cap = 100 - slipYears * hold + Math.max(-6, Math.min(4, condition * 0.12));
    } else if (age > 50) {
        const at50 = energyCapTargetAtAge(50, fitness, happy, health);
        const decadeDrop = age <= 60 ? (age - 50) * 0.6
            : age <= 70 ? 6 + (age - 60) * 0.8
            : age <= 80 ? 14 + (age - 70) * 1.0
            : age <= 90 ? 24 + (age - 80) * 1.1
            : 35 + (age - 90) * 1.2;
        cap = at50 - decadeDrop + Math.max(-3, Math.min(2, condition * 0.04));
    } else if (age < 18) {
        cap = base + Math.max(-3, Math.min(3, (fitness - 50) * 0.06));
    } else {
        cap = Math.min(100, base) + Math.max(-4, Math.min(3, condition * 0.08));
    }
    return clamp(cap, 40, 100);
}

function energyCapTargetAtAge(age, fitness, happy, health) {
    return energyCapTarget({
        age,
        character: { fitness },
        stats: { athletic: fitness, happy, health },
        _characterBars: { happy, health }
    });
}

function characterBarValues(s = state) {
    const sheet = ensureCharacter(s);
    const knowledge = clamp(sheet.knowledge);
    const instinct = clamp(sheet.street);
    const fitness = clamp(sheet.fitness);
    const charisma = clamp(sheet.charm);
    const cheer = clamp(sheet.cheer);
    const willpower = clamp(sheet.willpower);
    const stress = clamp(sheet.stress);
    const bond = bondScore(s);
    const standing = standingScore(s);
    const savvy = clamp(0.60 * knowledge + 0.40 * instinct);
    const looks = clamp(0.55 * fitness + 0.45 * charisma);
    const happyRaw = 0.40 * cheer + 0.22 * willpower + 0.23 * bond + 0.15 * standing;
    const cap = stressCap(stress);
    const happy = clamp(Math.min(happyRaw, cap));
    const stressHit = Math.round(Math.max(0, stress - 40) * 0.15);
    const ill = illnessHit(s);
    let health = clamp(0.60 * fitness + 0.40 * happy - stressHit - ill);
    const diseases = (s.hospitalState && s.hospitalState.diseases) || [];
    const hasSerious = diseases.some(d => (d.course || '') === 'serious');
    if (!hasSerious && health < 1 && !s.isDead) health = 1;
    if (s.isDead) health = 0;
    return {
        smart: savvy,
        happy,
        looks,
        health,
        savvy,
        bond,
        standing,
        stress,
        stressCap: cap,
        stressHit,
        illnessHit: ill,
        happyRaw: Math.round(happyRaw)
    };
}

function applyCharacterBars(s = state) {
    if (!s.stats) return null;
    const bars = characterBarValues(s);
    s.stats.smart = bars.smart;
    s.stats.happy = bars.happy;
    s.stats.looks = bars.looks;
    s.stats.health = bars.health;
    s._characterBars = {
        smart: bars.smart,
        happy: bars.happy,
        looks: bars.looks,
        health: bars.health
    };
    return bars;
}

function absorbCharacterBars() {
    // Bars are derived. Direct bar writes are no longer folded back into the sheet.
}

function sheetValue(s, key) {
    const sheet = ensureCharacter(s || state);
    const value = sheet[key];
    return typeof value === 'number' ? value : 50;
}

function yearGainRoom(sheet, key) {
    const gained = finiteNum(sheet._yearGain && sheet._yearGain[key], 0);
    return Math.max(0, YEAR_TRAIT_CAP - gained);
}

function nudgeCharacter(key, delta, s = state) {
    if (!delta) return 0;
    const sheet = ensureCharacter(s);
    const before = finiteNum(sheet[key], 0);
    let applied = delta;
    if (delta > 0) applied = Math.min(delta, yearGainRoom(sheet, key));
    sheet[key] = clamp(before + applied);
    const moved = sheet[key] - before;
    if (moved > 0) sheet._yearGain[key] = finiteNum(sheet._yearGain[key], 0) + moved;
    applyCharacterBars(s);
    syncCharacterSkills(s);
    return moved;
}

function markInfamous(delta, s = state) {
    const sheet = ensureCharacter(s);
    sheet.notorietyTag = 'infamous';
    return nudgeCharacter('notoriety', delta, s);
}

function syncCharacterSkills(s = state) {
    if (!s.skills || typeof s.skills !== 'object') s.skills = { analytical: 10, leadership: 10, wellness: 10 };
    const knowledge = sheetValue(s, 'knowledge');
    const street = sheetValue(s, 'street');
    const fitness = sheetValue(s, 'fitness');
    const charm = sheetValue(s, 'charm');
    const ambition = sheetValue(s, 'ambition');
    const generosity = sheetValue(s, 'generosity');
    s.skills.analytical = clamp(Math.round(knowledge));
    s.skills.wellness = clamp(Math.round(fitness));
    s.skills.leadership = clamp(Math.round(charm * 0.45 + ambition * 0.35 + street * 0.20));
    s.skills.rapport = clamp(Math.round(charm * 0.60 + generosity * 0.40));
    return s.skills;
}

function stressTarget(s = state) {
    const sheet = ensureCharacter(s);
    let target = (s.age || 0) <= 4 ? 6 : 14;
    if (typeof isInActiveSchool === 'function' && isInActiveSchool()) target += 8;
    if (s.isEmployed) {
        const jobStress = s.career && typeof s.career.stress === 'number' ? s.career.stress : 18;
        target += Math.round(jobStress * 0.35);
    } else if ((s.age || 0) >= 18 && (s.age || 0) < 65) {
        target += 8;
    }
    target += Math.round(moneyPressure(s) * 0.35);
    if ((s.stats && s.stats.energy) <= 0) target += 8;
    const diseases = (s.hospitalState && s.hospitalState.diseases) || [];
    target += Math.min(12, diseases.length * 4);
    if (s.housingType === 'shelter') target += 8;
    return clamp(target);
}

function tickStress(s = state, step = 3) {
    const sheet = ensureCharacter(s);
    const target = stressTarget(s);
    const next = Math.round(approachValue(sheet.stress, target, Math.max(step, Math.round(Math.abs(target - sheet.stress) * 0.30))));
    sheet.stress = clamp(next);
    return sheet.stress;
}

function tickChronicStressYears(s = state) {
    const sheet = ensureCharacter(s);
    if (sheet.stress >= 70) sheet.chronicStressYears = (sheet.chronicStressYears || 0) + 1;
    else sheet.chronicStressYears = Math.max(0, (sheet.chronicStressYears || 0) - 1);
    return sheet.chronicStressYears;
}

function tickEnergyCap(s = state) {
    const sheet = ensureCharacter(s);
    applyCharacterBars(s);
    const target = energyCapTarget(s);
    sheet.energyCap = clamp(Math.round(approachValue(sheet.energyCap, target, 3)), 40, 100);
    return sheet.energyCap;
}

function refillEnergyForYear(s = state) {
    const sheet = ensureCharacter(s);
    const cap = tickEnergyCap(s);
    const bars = characterBarValues(s);
    let refill = cap;
    if (bars.health < 40) refill -= 6;
    else if (bars.health < 60) refill -= 3;
    if (sheet.fitness < 50) refill -= 2;
    if ((s.stats.energy || 0) <= 0 && sheet.stress >= 70) refill -= 6;
    s.stats.energy = clamp(refill, 0, cap);
    return s.stats.energy;
}

function syncCharacterBars(s = state) {
    ensureCharacter(s);
    const bars = applyCharacterBars(s);
    syncCharacterSkills(s);
    if (s.stats && typeof s.character.energyCap === 'number') {
        s.stats.energy = clamp(s.stats.energy || 0, 0, s.character.energyCap);
    }
    return bars;
}

function currentEnergyCap(s = state) {
    const sheet = ensureCharacter(s);
    return clamp(sheet.energyCap || energyCapTarget(s), 40, 100);
}
