// Character sheet. Ten metrics beside the five bars. The birthday does not fade them yet.
const CHARACTER_BORN = ['knowledge', 'street', 'willpower', 'generosity', 'cheer', 'charm'];

const CHARACTER_ROWS = [
    { id: 'knowledge', label: 'Knowledge' },
    { id: 'street', label: 'Street smarts' },
    { id: 'lust', label: 'Lust' },
    { id: 'willpower', label: 'Willpower' },
    { id: 'generosity', label: 'Generosity' },
    { id: 'cheer', label: 'Cheer' },
    { id: 'charm', label: 'Charm' },
    { id: 'ambition', label: 'Ambition' },
    { id: 'fitness', label: 'Fitness' },
    { id: 'notoriety', label: 'Notoriety' }
];

function metricLabel(key) {
    const row = CHARACTER_ROWS.find(item => item.id === key);
    return row ? row.label : key;
}

function ensureCharacter(s = state) {
    if (!s.character || typeof s.character !== 'object') s.character = {};
    const sheet = s.character;
    CHARACTER_BORN.forEach(key => {
        if (typeof sheet[key] === 'number') return;
        let rolled = randInt(30, 80);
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
    return sheet;
}

function characterBarValues(s = state) {
    const sheet = ensureCharacter(s);
    const willShown = sheet.willpower - Math.max(0, (sheet.lust - 50) * 0.15);
    let notorietyMood = 0;
    if (sheet.notorietyTag === 'respected') notorietyMood = Math.min(8, Math.round(sheet.notoriety * 0.08));
    else if (sheet.notorietyTag === 'infamous') notorietyMood = -Math.min(12, Math.round(sheet.notoriety * 0.12));
    return {
        smart: clamp(Math.round(0.60 * sheet.knowledge + 0.40 * sheet.street)),
        happy: clamp(Math.round(0.50 * sheet.cheer + 0.25 * willShown + 0.15 * sheet.generosity + 0.10 * sheet.charm + notorietyMood)),
        looks: clamp(Math.round(0.45 * sheet.face + 0.30 * sheet.charm + 0.25 * sheet.fitness)),
        health: clamp(Math.round(0.40 * sheet.constitution + 0.40 * sheet.fitness + 0.20 * sheet.cheer))
    };
}

function applyCharacterBars(s = state) {
    if (!s.stats) return null;
    const bars = characterBarValues(s);
    s.stats.smart = bars.smart;
    s.stats.happy = bars.happy;
    s.stats.looks = bars.looks;
    s.stats.health = bars.health;
    s._characterBars = { smart: bars.smart, happy: bars.happy, looks: bars.looks, health: bars.health };
    return bars;
}

function absorbCharacterBars(s = state) {
    const last = s._characterBars;
    if (!last || !s.stats || !s.character) return;
    const sheet = s.character;
    const dSmart = (s.stats.smart ?? last.smart) - last.smart;
    const dHappy = (s.stats.happy ?? last.happy) - last.happy;
    const dLooks = (s.stats.looks ?? last.looks) - last.looks;
    const dHealth = (s.stats.health ?? last.health) - last.health;
    if (dSmart) sheet.knowledge = clamp(sheet.knowledge + dSmart / 0.60);
    if (dHappy) sheet.cheer = clamp(sheet.cheer + dHappy / 0.50);
    if (dLooks) sheet.charm = clamp(sheet.charm + dLooks / 0.30);
    if (dHealth) sheet.constitution = clamp(sheet.constitution + dHealth / 0.40);
}

function sheetValue(s, key) {
    const sheet = ensureCharacter(s || state);
    const value = sheet[key];
    return typeof value === 'number' ? value : 50;
}

function nudgeCharacter(key, delta, s = state) {
    if (!delta) return 0;
    const sheet = ensureCharacter(s);
    const before = sheet[key] || 0;
    sheet[key] = clamp(before + delta);
    applyCharacterBars(s);
    syncCharacterSkills(s);
    return sheet[key] - before;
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

function syncCharacterBars(s = state) {
    ensureCharacter(s);
    absorbCharacterBars(s);
    const bars = applyCharacterBars(s);
    syncCharacterSkills(s);
    return bars;
}
