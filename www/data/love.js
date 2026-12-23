// Love pack. Dating, sneaking, and a mistress. A marriage ends in the law pack.
// Kids and pregnancy stay in the family pack. The year door does not bill a divorce.
const LOVE_FALLBACK = {
    dateMinAge: 16,
    nightMinAge: 18,
    nightMinRel: 35,
    walkAwayRel: 18,
    startRel: 48,
    matchStartRel: 58,
    prospectCount: 3,
    catchChance: 0.6,
    meetChance: 0.55,
    leanBase: 12,
    leanRel: 0.42,
    leanAttr: 0.32,
    leanFloor: 6,
    leanCeil: 84,
    rejectStep: 10,
    rejectGrowth: 4,
    romanticRel: 40,
    romanticAttr: 35,
    commitDates: 3,
    commitRel: 72,
    casualOutings: 3,
    casualRel: 62,
    dinnerUSD: 70,
    movieUSD: 30,
    spendEnergy: 8,
    dateEnergy: 12,
    movieEnergy: 6,
    nightEnergy: 10,
    catchBase: 8,
    catchSmart: 0.28,
    catchBond: 0.08,
    catchCharm: 0.14,
    catchStreet: 0.10,
    catchWill: 0.04,
    leanCharm: 0.06,
    leanLust: 0.04,
    catchFloor: 2,
    catchCeil: 85,
    catchKnows: 2,
    slipCrazy: 0.25,
    slipSmart: 0.15,
    affairPressureStep: 5,
    mistressKeepHit: 8,
    mistressLeaveRel: 12,
    scornCeil: 14,
    guiltHappy: -3,
    stayBondHit: 30,
    parentPush: {
        default: { title: 'They set you up', line: 'Your parents want you settled with someone, and they have a person in mind.', minAge: 26, relHit: 4 },
        USA: { title: 'They set you up', line: 'Your parents want you to meet someone. They have a person in mind.', minAge: 26, relHit: 3 },
        Canada: { title: 'They set you up', line: 'Your parents want you to meet someone. They have a person in mind.', minAge: 26, relHit: 3 },
        UK: { title: 'They set you up', line: 'Your parents keep asking you to bring someone home. They have a person in mind.', minAge: 26, relHit: 3 },
        Australia: { title: 'They set you up', line: 'Your parents want you to meet someone. They have a person in mind.', minAge: 26, relHit: 3 },
        Germany: { title: 'They set you up', line: 'Your parents think it is time you found someone. They have a person in mind.', minAge: 26, relHit: 3 },
        India: { title: 'Arranged introduction', line: 'Your parents have a match. The other family has already said yes. You can agree to start seeing them, or refuse.', minAge: 21, relHit: 8 },
        Dubai: { title: 'Family introduction', line: 'Your parents have someone from a family they trust. You can agree to start seeing them, or refuse.', minAge: 22, relHit: 6 },
        Japan: { title: 'Omiai', line: 'Your parents arranged a formal introduction. You can agree to start seeing them, or refuse.', minAge: 25, relHit: 5 }
    }
};

let activeLove = LOVE_FALLBACK;

function getLoveRules() {
    return activeLove;
}

function loveIsOpen(s = state) {
    return (s.age || 0) >= (getLoveRules().dateMinAge || 16);
}

function loveGender(person) {
    if (!person) return 'Female';
    if (person.gender === 'Female' || person.gender === 'Male' || person.gender === 'Non-Binary') return person.gender;
    if (person.appearance && person.appearance.facialHairIdx > 0) return 'Male';
    return 'Female';
}

function loveTitle(status, gender) {
    if (status === 'married') {
        if (gender === 'Female') return 'Wife';
        if (gender === 'Male') return 'Husband';
        return 'Spouse';
    }
    if (status === 'engaged') {
        if (gender === 'Female') return 'Fiancée';
        if (gender === 'Male') return 'Fiancé';
        return 'Fiancé';
    }
    if (gender === 'Female') return 'Girlfriend';
    if (gender === 'Male') return 'Boyfriend';
    return 'Partner';
}

function loveIsFamily(person, s = state) {
    if (!person) return true;
    if (person.side) return true;
    if (person.isFaculty || person.isManager) return true;
    const role = person.role || '';
    if (/mother|father|sibling|grandmother|grandfather|aunt|uncle|cousin|son|daughter|child/i.test(role)) return true;
    const tree = s.familyTree;
    if (!tree || !person.id) return false;
    const ids = [];
    if (tree.mom) ids.push(tree.mom.id);
    if (tree.dad) ids.push(tree.dad.id);
    (tree.siblings || []).forEach(sib => ids.push(sib.id));
    (tree.maternalGrandparents || []).forEach(g => ids.push(g.id));
    (tree.paternalGrandparents || []).forEach(g => ids.push(g.id));
    (tree.auntUncleHouseholds || []).forEach(h => (h.members || []).forEach(m => ids.push(m.id)));
    (s.children || []).forEach(c => ids.push(c.id));
    return ids.includes(person.id);
}

function loveOrientationAllows(person, s = state) {
    if (!person) return false;
    const n = clamp(Math.round(Number(s && s.sexuality) || 0), 0, 100);
    const band = n <= 40 ? 'straight' : n <= 70 ? 'bi' : 'gay';
    if (band === 'bi') return true;
    const theirs = loveGender(person);
    const mine = (s && s.gender) || 'Male';
    if (mine === 'Non-Binary') return band === 'gay' ? theirs === 'Non-Binary' : theirs === 'Male' || theirs === 'Female';
    if (band === 'gay') return theirs === mine;
    if (mine === 'Male') return theirs === 'Female';
    if (mine === 'Female') return theirs === 'Male';
    return theirs !== mine;
}

function loveDrawGender(s = state) {
    const pool = ['Male', 'Female', 'Non-Binary'].filter(gender => loveOrientationAllows({ gender }, s));
    const list = pool.length ? pool : ['Male', 'Female'];
    return list[randInt(0, list.length - 1)];
}

function loveCanAsk(person, s = state) {
    if (!person || !loveIsOpen(s)) return false;
    if ((person.age || 0) < (getLoveRules().dateMinAge || 16)) return false;
    if (!loveOrientationAllows(person, s)) return false;
    if (loveIsFamily(person, s)) return false;
    if (s.partner && s.partner.id === person.id) return false;
    const role = person.role || '';
    return role === 'Classmate' || role === 'Friend' || role === 'Coworker' || role === 'Date' || person.tier === 'Friend' || person.tier === 'Best Friend' || person.tier === 'Classmate' || person.tier === 'Coworker';
}

function loveEnsureTraits(person) {
    if (typeof person.craziness !== 'number') person.craziness = randInt(12, 88);
    if (typeof person.looks !== 'number') person.looks = randInt(30, 92);
    if (!person.gender) person.gender = loveGender(person);
    return person;
}

function loveAskChance(person, s = state) {
    loveEnsureTraits(person);
    const face = sheetValue(s, 'face');
    const charm = sheetValue(s, 'charm');
    const chance = 38 + (face - 50) * 0.25 + (charm - 50) * 0.25 + ((person.rel || 20) - 25) * 0.5 - (person.craziness - 40) * 0.2;
    const raw = Math.max(8, Math.min(90, Math.round(chance)));
    return typeof karmaChance === 'function' ? karmaChance(raw, s) : raw;
}

function loveTouch(person, delta, key) {
    const res = modRelationship(person, delta, { activityKey: key });
    person.interactionsThisYear = (person.interactionsThisYear || 0) + 1;
    person.drifted = false;
    return res;
}

function lovePay(usd) {
    const cost = typeof localCost === 'function' ? localCost(usd) : usd;
    if ((state.cash || 0) < cost) return null;
    state.cash -= cost;
    return cost;
}

function loveEnergy(base) {
    return 0;
}

function loveSetStatus(person, status) {
    person.loveStatus = 'dating';
    person.gender = loveGender(person);
    person.role = loveTitle('dating', person.gender);
    person.meta = person.familyMatch
        ? `${person.role} • Parents introduced you`
        : `${person.role} • ${person.vibe || 'Close'}`;
}

function loveTakePartner(person, s = state) {
    loveEnsureTraits(person);
    if (Array.isArray(s.friends)) s.friends = s.friends.filter(f => f.id !== person.id);
    if (Array.isArray(s.loveProspects)) s.loveProspects = s.loveProspects.filter(p => p.id !== person.id);
    if (s.loveParentMatch && s.loveParentMatch.id === person.id) s.loveParentMatch = null;
    if (s.mistress && s.mistress.id === person.id) s.mistress = null;
    const floor = person.familyMatch ? (getLoveRules().matchStartRel || 58) : (getLoveRules().startRel || 48);
    person.rel = Math.max(person.rel || 0, floor);
    loveSetStatus(person, 'dating');
    person.interactionsThisYear = 1;
    s.partner = person;
    loveTrack(person, 'dating', s);
    if (!person.loveQuiet) {
        if (person.familyMatch) addLog(`${person.name} is your ${person.role.toLowerCase()}.`);
        else addLog(`${person.name} is your ${person.role.toLowerCase()}.`);
    }
    person.loveQuiet = false;
    return person;
}

function loveClearPartner(s, line, happyDip) {
    const name = s.partner && s.partner.name;
    s.partner = null;
    if (line) addLog(line);
    if (happyDip && typeof modStat === 'function') modStat('happy', happyDip, { silentToast: true, bypassCap: true });
    return name;
}

function loveAskOut(person, s = state) {
    if (s.isDead) { showToast('This life has ended.'); return false; }
    if (!loveIsOpen(s)) { showToast(`Love starts at ${getLoveRules().dateMinAge}.`); return false; }
    if ((person.age || 0) < getLoveRules().dateMinAge) { showToast('They are too young.'); return false; }
    if (loveIsFamily(person, s)) { showToast('Not with family.'); return false; }
    if (s.partner && s.partner.id === person.id) return false;
    if (s.partner) {
        showToast(`You already have ${s.partner.name}. A kiss is the choice that risks them.`);
        return false;
    }
    loveEnsureTraits(person);
    const chance = loveAskChance(person, s);
    if (Math.random() * 100 >= chance) {
        modRelationship(person, -6, { activityKey: 'love_reject' });
        addLog(`${person.name} turned you down.`);
        showToast(`${person.name} said no`);
        return false;
    }
    loveTakePartner(person, s);
    showToast(`${person.name} said yes`);
    return true;
}

function loveSpendTime(person) {
    const spent = loveEnergy(getLoveRules().spendEnergy || 8);
    if (spent == null) { showToast('Not enough energy.'); return; }
    const res = loveTouch(person, 6, 'love_time');
    modStat('happy', 5, { activityKey: 'love_time' });
    addLog(`Spent time with ${person.name}.`, res.applied > 0
        ? `The hour with ${person.name} actually landed. I want another one, and I am already pretending that is casual.`
        : `We spent the time. The bond did not move. I am still deciding if that means enough, or just enough for today.`);
    showToast(res.applied > 0 ? `Closer (+${res.applied}%)` : 'You already spent that kind of time');
}

function loveDinner(person) {
    const cost = lovePay(getLoveRules().dinnerUSD || 70);
    if (cost == null) { showToast('Not enough cash for dinner.'); return; }
    const spent = loveEnergy(getLoveRules().dateEnergy || 12);
    if (spent == null) { state.cash += cost; showToast('Not enough energy.'); return; }
    const res = loveTouch(person, 8, 'love_dinner');
    modStat('happy', 6, { activityKey: 'love_dinner' });
    addLog(`Had dinner with ${person.name} (${fmtMoney(cost)}).`, res.applied > 0
        ? `Dinner with ${person.name} went well enough that I kept the good part. I want another night like that.`
        : `Dinner with ${person.name} was pleasant and finished. I am not hurt. I am also not writing a sequel in my head.`);
    showToast(res.applied > 0 ? `Dinner (+${res.applied}%)` : 'Dinner was nice, the bond is capped');
}

function loveMovie(person) {
    const cost = lovePay(getLoveRules().movieUSD || 30);
    if (cost == null) { showToast('Not enough cash for a movie.'); return; }
    const spent = loveEnergy(getLoveRules().movieEnergy || 6);
    if (spent == null) { state.cash += cost; showToast('Not enough energy.'); return; }
    const res = loveTouch(person, 5, 'love_movie');
    modStat('happy', 5, { activityKey: 'love_movie' });
    addLog(`Saw a movie with ${person.name} (${fmtMoney(cost)}).`, res.applied > 0
        ? `The movie with ${person.name} did the quiet work. I left wanting the next scene, which is annoying and useful.`
        : `We watched the movie. The dark made it easy to hide a maybe. I still do not know if I should pursue it.`);
    showToast(res.applied > 0 ? `Movie (+${res.applied}%)` : 'You already did a movie');
}

function loveNight(person) {
    const rules = getLoveRules();
    const nightAge = rules.nightMinAge || 18;
    if ((state.age || 0) < nightAge || (person.age || 0) < nightAge) {
        showToast(`That waits until ${nightAge}.`);
        return;
    }
    if ((person.rel || 0) < (rules.nightMinRel || 35)) {
        showToast(`${person.name} is not ready for that.`);
        return;
    }
    const spent = loveEnergy(rules.nightEnergy || 10);
    if (spent == null) { showToast('Not enough energy.'); return; }
    const res = loveTouch(person, 6, 'love_night');
    modStat('happy', 8, { activityKey: 'love_night' });
    addLog(`Spent the night with ${person.name}.`);
    showToast(res.applied > 0 ? `Night together (+${res.applied}%)` : 'They are already close');
}

function loveInsult(person) {
    const res = modRelationship(person, -12, { activityKey: 'love_insult' });
    person.interactionsThisYear = (person.interactionsThisYear || 0) + 1;
    modStat('happy', -4, { silentToast: true, bypassCap: true });
    if (typeof nudgeCharacter === 'function') nudgeCharacter('generosity', -4);
    addLog(`Insulted ${person.name}.`);
    const rules = getLoveRules();
    if (person.loveStatus !== 'married' && person.loveStatus !== 'engaged' && (person.rel || 0) <= (rules.walkAwayRel || 18)) {
        person.loveStatus = 'ex';
        loveTrack(person, 'ex');
        loveClearPartner(state, `${person.name} had enough and left.`, -6);
        showToast('They left');
        return 'ended';
    }
    showToast(`That landed (${res.applied}%)`);
    return 'ok';
}

function loveBreakUp(person) {
    if (!person) return;
    if (person.loveStatus === 'married') {
        person.divorcePending = true;
        if (typeof loveOpenCourt === 'function') loveOpenCourt(person, null);
        return 'ended';
    }
    person.loveStatus = 'ex';
    loveTrack(person, 'ex');
    loveClearPartner(state, `You broke up with ${person.name}.`, -8);
    showToast('Single');
}

function loveTrack(person, tag, s = state) {
    if (!person) return;
    person.loveThread = tag;
    if (!Array.isArray(s.loveThreads)) s.loveThreads = [];
    const idx = s.loveThreads.findIndex(entry => entry && entry.id === person.id);
    if (idx >= 0) s.loveThreads[idx] = person;
    else s.loveThreads.push(person);
}

function loveWords(person) {
    const g = loveGender(person);
    if (g === 'Male') return { sub: 'he', obj: 'him', pos: 'his', Sub: 'He' };
    if (g === 'Non-Binary') return { sub: 'they', obj: 'them', pos: 'their', Sub: 'They' };
    return { sub: 'she', obj: 'her', pos: 'her', Sub: 'She' };
}

function loveAttraction(person, s = state) {
    if (typeof person.attraction !== 'number') {
        const face = sheetValue(s, 'face');
        const charm = sheetValue(s, 'charm');
        person.attraction = Math.max(20, Math.min(92, Math.round(face * 0.40 + charm * 0.20 + randInt(-8, 12))));
    }
    return person.attraction;
}

function loveIsRomantic(person, s = state) {
    const rules = getLoveRules();
    return (person.outingsAway || 0) >= 1
        && (person.rel || 0) >= (rules.romanticRel || 40)
        && loveAttraction(person, s) >= (rules.romanticAttr || 35);
}

function loveLeanChance(person, s = state) {
    const rules = getLoveRules();
    const nos = person.leanNos || 0;
    const penalty = nos * ((rules.rejectStep || 10) + nos * (rules.rejectGrowth || 4));
    let chance = (rules.leanBase || 12)
        + (person.rel || 0) * (rules.leanRel || 0.42)
        + loveAttraction(person, s) * (rules.leanAttr || 0.32)
        + (sheetValue(s, 'charm') - 50) * (rules.leanCharm || 0.06)
        + (sheetValue(s, 'lust') - 50) * (rules.leanLust || 0.04)
        - penalty;
    if (person.scorn) chance -= person.scorn;
    chance = Math.max(rules.leanFloor || 6, Math.min(rules.leanCeil || 84, Math.round(chance)));
    if (person.scorn) chance = Math.min(chance, rules.scornCeil || 14);
    return typeof karmaChance === 'function' ? karmaChance(chance, s) : chance;
}

function loveClampPct(n, lo, hi) {
    return Math.max(lo, Math.min(hi, Math.round(n)));
}

function loveNpcSmart(person) {
    loveEnsureTraits(person);
    if (typeof person.smart !== 'number') {
        const id = String(person.id || person.name || 'npc');
        let n = 0;
        for (let i = 0; i < id.length; i++) n = (n + id.charCodeAt(i) * (i + 3)) % 97;
        person.smart = 18 + (n % 68);
    }
    return person.smart;
}

function loveIsTaken(person, s = state) {
    return !!(s.partner && s.partner.loveStatus && (!person || s.partner.id !== person.id));
}

function loveRejoinSecrets(s = state) {
    const threads = s.loveThreads || [];
    ['partner', 'mistress'].forEach(key => {
        const person = s[key];
        if (!person || !person.id) return;
        const hit = threads.find(entry => entry && entry.id === person.id);
        if (hit && hit !== person) {
            Object.assign(hit, person);
            s[key] = hit;
        }
    });
}

function loveCatchChance(other, s = state) {
    const partner = s.partner;
    if (!partner || (other && partner.id === other.id)) return 0;
    const rules = getLoveRules();
    const smart = loveNpcSmart(partner);
    const hidden = other || s.mistress;
    let slip = 0;
    if (hidden) {
        slip = (hidden.craziness || 40) * (rules.slipCrazy || 0.25) - loveNpcSmart(hidden) * (rules.slipSmart || 0.15);
    }
    const pressure = (s.mistress && s.mistress.affairPressure) || 0;
    const charm = sheetValue(s, 'charm');
    const street = sheetValue(s, 'street');
    const will = sheetValue(s, 'willpower');
    let chance = (rules.catchBase || 8)
        + smart * (rules.catchSmart || 0.28)
        - (partner.rel || 0) * (rules.catchBond || 0.08)
        + slip
        - charm * (rules.catchCharm || 0.14)
        - street * (rules.catchStreet || 0.10)
        - Math.max(0, will - 50) * (rules.catchWill || 0.04)
        + pressure;
    if (partner.loveKnows) chance *= (rules.catchKnows || 2);
    const raw = loveClampPct(chance, rules.catchFloor || 2, rules.catchCeil || 85);
    return typeof karmaChance === 'function' ? karmaChance(raw, s) : raw;
}

function loveMistressAccept(person, s = state) {
    loveEnsureTraits(person);
    const charm = sheetValue(s, 'charm');
    const street = sheetValue(s, 'street');
    const chance = 20
        + (person.craziness || 40) * 0.22
        + loveAttraction(person, s) * 0.25
        + charm * 0.08
        + street * 0.04
        - loveNpcSmart(person) * 0.20
        - (person.rel || 0) * 0.08;
    return loveClampPct(chance, 8, 80);
}

function loveMistressHurt(person) {
    const smart = loveNpcSmart(person);
    const crazy = person.craziness || 40;
    const bond = person.rel || 0;
    return Math.round(18 + smart * 0.15 + (100 - crazy) * 0.10 + (100 - bond) * 0.12);
}

function loveExposeChance(person, hurt, s = state) {
    const chance = 8
        + hurt * 0.40
        + (person.craziness || 40) * 0.18
        + loveNpcSmart(person) * 0.10
        - loveAttraction(person, s) * 0.10;
    return loveClampPct(chance, 5, 80);
}

function loveThrill(s = state) {
    if (typeof modStat === 'function') {
        modStat('happy', 6, { silentToast: true, bypassCap: true });
        modStat('looks', 2, { silentToast: true, bypassCap: true });
        modStat('energy', 2, { silentToast: true, bypassCap: true });
    }
    if (typeof nudgeCharacter === 'function') nudgeCharacter('lust', 4, s);
}

function loveGuilt(s = state) {
    if (typeof modStat === 'function') modStat('happy', getLoveRules().guiltHappy || -3, { silentToast: true, bypassCap: true });
}

function loveRollReaction(partner, s = state) {
    const smart = loveNpcSmart(partner);
    const crazy = partner.craziness || 40;
    const bond = partner.rel || 0;
    const charm = sheetValue(s, 'charm');
    const generosity = sheetValue(s, 'generosity');
    const knows = partner.loveKnows ? 0.5 : 1;
    const rows = [
        { id: 'stay', w: Math.max(1, (bond * 0.4 + (100 - crazy) * 0.3 + charm * 0.12 + generosity * 0.08) * knows) },
        { id: 'cry', w: Math.max(1, bond * 0.35 + (100 - crazy) * 0.25) },
        { id: 'hit', w: Math.max(1, crazy * 0.45 + (100 - bond) * 0.1) },
        { id: 'verbal', w: Math.max(1, smart * 0.35 + crazy * 0.15) }
    ];
    const total = rows.reduce((sum, row) => sum + row.w, 0);
    let roll = Math.random() * total;
    for (const row of rows) {
        roll -= row.w;
        if (roll <= 0) return row.id;
    }
    return rows[rows.length - 1].id;
}

function loveConfront(other, s = state) {
    const partner = s.partner;
    if (!partner) return { id: 'none' };
    if (typeof markInfamous === 'function') markInfamous(4, s);
    const id = loveRollReaction(partner, s);
    const scene = {
        id,
        otherName: other && other.name,
        partnerName: partner.name,
        married: partner.loveStatus === 'married',
        partner
    };
    if (id === 'stay') {
        partner.rel = Math.max(0, (partner.rel || 0) - (getLoveRules().stayBondHit || 30));
        partner.loveKnows = true;
        if (typeof modStat === 'function') modStat('happy', -8, { silentToast: true, bypassCap: true });
        addLog(`${partner.name} knows about ${other ? other.name : 'it'}. They stay. The bond is wrecked.`);
        showToast(`${partner.name} stayed`);
        scene.left = false;
        return scene;
    }
    if (id === 'hit') {
        if (typeof modStat === 'function') {
            modStat('health', -8, { silentToast: true, bypassCap: true });
            modStat('happy', -10, { silentToast: true, bypassCap: true });
        }
        scene.line = `${partner.name} hits you, then leaves.`;
    } else if (id === 'verbal') {
        if (typeof modStat === 'function') modStat('happy', -8, { silentToast: true, bypassCap: true });
        scene.line = `${partner.name} tears into you, then leaves.`;
    } else {
        if (typeof modStat === 'function') modStat('happy', -12, { silentToast: true, bypassCap: true });
        scene.line = `${partner.name} cries, then leaves.`;
        scene.id = 'cry';
    }
    scene.left = true;
    if (!scene.married) {
        partner.loveStatus = 'ex';
        loveTrack(partner, 'ex', s);
        loveClearPartner(s, scene.line, 0);
        showToast('They left');
        return scene;
    }
    partner.divorcePending = true;
    scene.needsCourt = true;
    addLog(scene.line);
    return scene;
}

function loveSecretMoment(person, outcome, s = state) {
    const landed = outcome === 'dating' || outcome === 'casual' || outcome === 'sweet';
    if (landed) {
        loveThrill(s);
        person.rel = Math.min(100, (person.rel || 0) + 8);
        person.attraction = Math.min(100, loveAttraction(person, s) + 4);
        addLog(`You leaned in with ${person.name}. For a moment, everything lifts.`);
    } else {
        addLog(`You reached for ${person.name}. It went nowhere, and it still sits wrong.`);
    }
    loveGuilt(s);
    person.heatAge = s.age;
    const full = loveCatchChance(person, s);
    const rollChance = landed ? full : Math.max(getLoveRules().catchFloor || 2, Math.round(full * 0.5));
    const caught = Math.random() * 100 < rollChance;
    if (!caught) {
        const partnerName = s.partner ? s.partner.name : 'They';
        if (landed && person.loveStatus !== 'mistress' && person.loveThread !== 'mistress') {
            person.loveStatus = outcome === 'casual' ? 'casual' : 'sneak';
            loveTrack(person, outcome === 'casual' ? 'hookup' : 'sneak', s);
        } else if (landed) {
            loveTrack(person, 'mistress', s);
        }
        addLog(landed
            ? `${partnerName} did not find out. You got away with it, and it sits wrong.`
            : `${partnerName} did not find out.`);
        showToast(`${partnerName} did not find out`);
        const offer = landed && person.loveThread !== 'mistress' && !person.affairOffered && !person.scorn;
        return { affair: offer ? 'offer' : 'clear', catch: rollChance };
    }
    const scene = loveConfront(person, s);
    return { affair: 'caught', scene, catch: rollChance };
}

function loveLeaveFree(oldPartner, next, s = state) {
    if (oldPartner) {
        oldPartner.loveStatus = 'ex';
        oldPartner.divorcePending = false;
        loveTrack(oldPartner, 'ex', s);
        loveClearPartner(s, `You ended it with ${oldPartner.name}. It cost nothing.`, -6);
    }
    if (next) {
        next.loveQuiet = true;
        loveBeginDating(next, s);
    }
}

function loveApplyDivorce(partner, s = state, next) {
    const ruling = typeof lawRuling === 'function' ? lawRuling('divorce', s) : null;
    const pay = ruling && typeof lawApplyRuling === 'function' ? lawApplyRuling(ruling, s) : { paid: 0, owed: 0 };
    if (partner) {
        partner.loveStatus = 'ex';
        partner.divorcePending = false;
        loveTrack(partner, 'ex', s);
        const amount = ruling ? fmtMoney(ruling.amount) : 'a settlement';
        loveClearPartner(s, `${partner.name} divorced you. The court ordered ${amount}.`, -6);
    }
    if (s.partner && partner && s.partner.id === partner.id) s.partner = null;
    if (pay.owed > 0) addLog(`You could not cover ${fmtMoney(pay.owed)}. It sits as debt.`);
    if (next) {
        next.loveQuiet = true;
        loveBeginDating(next, s);
    }
    showToast('Divorced');
    return ruling;
}

function loveOfferMistress(person, s = state) {
    if (s.mistress && s.mistress.id !== person.id) {
        showToast('You already keep someone on the side.');
        return { outcome: 'full' };
    }
    const chance = loveMistressAccept(person, s);
    if (Math.random() * 100 < chance) {
        person.loveStatus = 'mistress';
        person.affairStartAge = typeof person.affairStartAge === 'number' ? person.affairStartAge : (s.age || 0);
        person.affairPressure = person.affairPressure || 0;
        person.affairSteps = person.affairSteps || 0;
        person.scorn = 0;
        s.mistress = person;
        loveTrack(person, 'mistress', s);
        addLog(`${person.name} knows about ${s.partner ? s.partner.name : 'your partner'} and stays on the side.`);
        if (typeof nudgeCharacter === 'function') nudgeCharacter('lust', 4, s);
        showToast('They said yes');
        return { outcome: 'yes', chance };
    }
    const hurt = loveMistressHurt(person);
    person.rel = Math.max(0, (person.rel || 0) - hurt);
    person.scorn = hurt;
    person.loveStatus = 'scorned';
    loveTrack(person, 'scorned', s);
    const expose = loveExposeChance(person, hurt, s);
    const told = Math.random() * 100 < expose;
    addLog(`${person.name} refuses to be a secret. The bond falls by ${hurt}.`);
    return { outcome: 'no', chance, hurt, expose, told };
}

function loveHeatCheck(person, s = state) {
    if (!person || !s.partner || s.partner.divorcePending) return null;
    if (s.partner.id === person.id) return null;
    const secret = person.loveThread === 'mistress' || person.loveThread === 'sneak' || person.loveStatus === 'mistress' || person.loveStatus === 'sneak';
    if (!secret) return null;
    if (person.heatAge === s.age) return null;
    person.heatAge = s.age;
    const chance = loveCatchChance(person, s);
    if (Math.random() * 100 >= chance) return { caught: false, chance };
    return { caught: true, chance, scene: loveConfront(person, s) };
}

function loveAffairTick(s = state) {
    loveRejoinSecrets(s);
    const person = s.mistress;
    if (!person || typeof person.affairStartAge !== 'number') return;
    const steps = Math.floor(Math.max(0, (s.age || 0) - person.affairStartAge) / 2);
    if (steps <= (person.affairSteps || 0)) return;
    const rules = getLoveRules();
    const gain = (steps - (person.affairSteps || 0)) * (rules.affairPressureStep || 5);
    person.affairPressure = (person.affairPressure || 0) + gain;
    person.affairSteps = steps;
    person.rel = Math.max(0, (person.rel || 0) - (rules.mistressKeepHit || 8));
    addLog(`Another two years. Keeping ${person.name} quiet is harder.`);
    if ((person.rel || 0) <= (rules.mistressLeaveRel || 12)) {
        person.loveStatus = 'ex';
        loveTrack(person, 'ex', s);
        s.mistress = null;
        addLog(`${person.name} got tired of hiding and walked away.`);
    }
}

function rinderMoneyScore(s = state) {
    const money = (s.cash || 0) + (s.salary || 0) * 0.3;
    const bench = typeof localWage === 'function' ? localWage(80000, s) : 80000;
    return Math.max(0, Math.min(100, Math.round((money / Math.max(1, bench)) * 55)));
}

function rinderMatchChance(person, s = state) {
    const face = sheetValue(s, 'face');
    const charm = sheetValue(s, 'charm');
    const money = rinderMoneyScore(s);
    const standards = person.standards || 50;
    const chance = 18 + (face - 40) * 0.36 + (charm - 40) * 0.16 + (money - 40) * 0.36 - (standards - 50) * 0.3;
    return Math.max(6, Math.min(90, Math.round(chance)));
}

function rinderHookupChance(person, s = state) {
    const face = sheetValue(s, 'face');
    const charm = sheetValue(s, 'charm');
    const lust = sheetValue(s, 'lust');
    const chance = 10 + face * 0.08 + charm * 0.06 + lust * 0.04 + loveAttraction(person, s) * 0.2 + (person.craziness || 40) * 0.18 - (person.standards || 50) * 0.22;
    return Math.max(5, Math.min(72, Math.round(chance)));
}

function loveCommitReady(person) {
    const rules = getLoveRules();
    return person
        && person.loveStatus === 'dating'
        && !person.loveCommitAsked
        && (person.datesWhileDating || 0) >= (rules.commitDates || 3)
        && (person.rel || 0) >= (rules.commitRel || 72);
}

function loveResolveLean(person, mode, s = state) {
    if (mode === 'comfort' || mode === 'walk') {
        person.rel = Math.min(100, (person.rel || 0) + 5);
        person.attraction = Math.min(100, loveAttraction(person, s) + 2);
        loveTrack(person, person.loveStatus === 'casual' ? 'hookup' : 'interest', s);
        return { outcome: mode, chance: 0 };
    }
    let chance = loveLeanChance(person, s);
    if (mode === 'goodbye') chance = Math.max(8, Math.round(chance * 0.5));
    const hit = Math.random() * 100 < chance;
    if (mode === 'goodbye') {
        if (hit && (person.rel || 0) >= 55) return { outcome: 'dating', chance };
        if (hit) {
            person.rel = Math.min(100, (person.rel || 0) + 6);
            person.attraction = Math.min(100, loveAttraction(person, s) + 4);
            loveTrack(person, 'interest', s);
            return { outcome: 'sweet', chance };
        }
        person.rel = Math.max(0, (person.rel || 0) - 3);
        return { outcome: 'awkward', chance };
    }
    if (hit) {
        const rules = getLoveRules();
        const casual = (person.outingsAway || 0) >= (rules.casualOutings || 3)
            && (person.rel || 0) < (rules.casualRel || 62)
            && Math.random() < 0.45;
        return { outcome: casual ? 'casual' : 'dating', chance };
    }
    person.leanNos = (person.leanNos || 0) + 1;
    const nos = person.leanNos;
    person.rel = Math.max(0, (person.rel || 0) - (4 + nos * 2));
    const ghostChance = nos >= 2 ? (nos - 1) * 18 : 0;
    if (ghostChance && Math.random() * 100 < ghostChance) return { outcome: 'ghost', chance };
    loveTrack(person, 'interest', s);
    return { outcome: 'rejected', chance };
}

function loveBeginDating(person, s = state) {
    if (s.partner && s.partner.id !== person.id) return loveSecretMoment(person, 'dating', s);
    person.loveQuiet = true;
    loveTakePartner(person, s);
    person.loveStatus = 'dating';
    if (typeof nudgeCharacter === 'function') nudgeCharacter('lust', 4, s);
    loveTrack(person, 'dating', s);
    addLog(`You and ${person.name} kissed. You're dating.`);
    showToast("You're dating");
    return true;
}

function loveStartHookup(person, s = state) {
    if (s.partner && s.partner.id !== person.id) return loveSecretMoment(person, 'casual', s);
    person.loveStatus = 'casual';
    loveTrack(person, 'hookup', s);
    if (typeof nudgeCharacter === 'function') nudgeCharacter('lust', 4, s);
    addLog(`You and ${person.name} kept it casual.`);
    showToast('Kept it casual');
    return { affair: 'clear' };
}

function loveMarkGhost(person, s = state) {
    person.ghosted = true;
    person.loveStatus = 'ghost';
    loveTrack(person, 'ghost', s);
    if (s.loveMeets) {
        Object.keys(s.loveMeets).forEach(key => {
            s.loveMeets[key] = (s.loveMeets[key] || []).filter(entry => entry.id !== person.id);
        });
    }
    addLog(`${person.name} stopped answering.`);
    showToast('They ghosted');
}

function loveApplyLean(person, mode, s = state) {
    const taken = loveIsTaken(person, s) && (mode === 'lean' || mode === 'goodbye');
    const result = loveResolveLean(person, mode, s);
    if (taken) {
        if (result.outcome === 'ghost') loveMarkGhost(person, s);
        return Object.assign(result, loveSecretMoment(person, result.outcome, s));
    }
    if (result.outcome === 'dating') loveBeginDating(person, s);
    else if (result.outcome === 'casual') loveStartHookup(person, s);
    else if (result.outcome === 'ghost') loveMarkGhost(person, s);
    else if (result.outcome === 'rejected') {
        addLog(`${person.name} pulled back. Another no makes the next lean harder.`);
        showToast('Not this time');
    }     else if (result.outcome === 'sweet') {
        if (typeof nudgeCharacter === 'function') nudgeCharacter('lust', 4, s);
        addLog(`A goodbye kiss with ${person.name}. You are not official.`);
        showToast('A sweet goodbye');
    } else if (result.outcome === 'awkward') {
        addLog(`The goodbye with ${person.name} turned awkward.`);
        showToast('Awkward');
    } else if (result.outcome === 'comfort') {
        if (typeof nudgeCharacter === 'function') nudgeCharacter('lust', -4, s);
        addLog(`You stayed with ${person.name} and kept a little distance.`);
        showToast('You kept a little distance');
    } else if (result.outcome === 'walk') {
        if (typeof nudgeCharacter === 'function') nudgeCharacter('lust', -4, s);
        addLog(`You said goodnight to ${person.name} and walked away.`);
        showToast('Goodnight');
    }
    return result;
}

function loveNoteOuting(person, s = state) {
    person.outingsAway = (person.outingsAway || 0) + 1;
    person.attraction = Math.min(100, loveAttraction(person, s) + 6);
    if (person.loveStatus === 'dating') person.datesWhileDating = (person.datesWhileDating || 0) + 1;
    let tag = 'interest';
    if (person.loveStatus === 'mistress' || person.loveThread === 'mistress') tag = 'mistress';
    else if (person.loveStatus === 'sneak' || person.loveThread === 'sneak') tag = 'sneak';
    else if (person.loveStatus === 'scorned' || person.scorn) tag = 'scorned';
    else if (person.loveStatus === 'casual') tag = 'hookup';
    else if (s.partner && s.partner.id === person.id) tag = 'dating';
    loveTrack(person, tag, s);
}

function loveInviteDinner(person, opts = {}) {
    if (!person || person.ghosted) { showToast('They are not answering.'); return 'ghost'; }
    let cost = 0;
    if (!opts.hosted) {
        cost = lovePay(getLoveRules().dinnerUSD || 70);
        if (cost == null) { showToast('Not enough cash for dinner.'); return 'broke'; }
        const spent = loveEnergy(getLoveRules().dateEnergy || 12);
        if (spent == null) { state.cash += cost; showToast('Not enough energy.'); return 'tired'; }
    }
    const res = loveTouch(person, 8, 'love_dinner');
    loveNoteOuting(person, state);
    modStat('happy', 6, { activityKey: 'love_dinner' });
    const dinnerThought = res.applied > 0
        ? `Dinner with ${person.name} went well enough that I kept the good part. I want another night like that.`
        : `Dinner with ${person.name} was pleasant and finished. I am not hurt. I am also not writing a sequel in my head.`;
    if (opts.hosted) addLog(`You had dinner with ${person.name} after the introduction.`, dinnerThought);
    else addLog(`Had dinner with ${person.name} (${fmtMoney(cost)}).`, dinnerThought);
    if (loveCommitReady(person)) return 'commit';
    if (person.loveStatus !== 'dating' && person.loveStatus !== 'committed' && person.loveStatus !== 'married' && loveIsRomantic(person, state)) return 'doorstep';
    showToast('A good dinner');
    return 'dinner';
}

function loveInviteMovie(person) {
    if (!person || person.ghosted) { showToast('They are not answering.'); return 'ghost'; }
    const cost = lovePay(getLoveRules().movieUSD || 30);
    if (cost == null) { showToast('Not enough cash for a movie.'); return 'broke'; }
    const spent = loveEnergy(getLoveRules().movieEnergy || 6);
    if (spent == null) { state.cash += cost; showToast('Not enough energy.'); return 'tired'; }
    const res = loveTouch(person, 5, 'love_movie');
    loveNoteOuting(person, state);
    modStat('happy', 5, { activityKey: 'love_movie' });
    addLog(`Saw a movie with ${person.name}, away from where you met (${fmtMoney(cost)}).`, res.applied > 0
        ? `The movie with ${person.name} did the quiet work. I left wanting the next scene, which is annoying and useful.`
        : `We watched the movie. The dark made it easy to hide a maybe. I still do not know if I should pursue it.`);
    if (loveCommitReady(person)) return 'commit';
    showToast('Movie together');
    return 'movie';
}

function loveBeginSleepover(person) {
    if (!person || person.ghosted) { showToast('They are not answering.'); return 'ghost'; }
    const nightAge = getLoveRules().nightMinAge || 18;
    if ((state.age || 0) < nightAge || (person.age || 0) < nightAge) { showToast(`That waits until ${nightAge}.`); return 'young'; }
    if (!loveIsRomantic(person, state)) { showToast('Take them out a few times first.'); return 'early'; }
    const spent = loveEnergy(getLoveRules().nightEnergy || 10);
    if (spent == null) { showToast('Not enough energy.'); return 'tired'; }
    loveTouch(person, 4, 'love_sleepover');
    loveNoteOuting(person, state);
    return 'scene';
}

function loveMakeRinderProfile(s = state) {
    const person = loveMakePerson(s, 'rinder');
    person.metAt = 'rinder';
    person.standards = Math.max(22, Math.min(86, Math.round((person.looks || 50) * 0.4 + randInt(18, 48))));
    loveAttraction(person, s);
    person.meta = `Rinder • ${person.vibe}`;
    return person;
}

function loveThreadLabel(person) {
    if (!person) return 'Interest';
    if (person.ghosted || person.loveStatus === 'ghost') return 'Ghosted';
    if (person.loveStatus === 'mistress' || person.loveThread === 'mistress') return 'Mistress';
    if (person.loveStatus === 'sneak' || person.loveThread === 'sneak') return 'Sneaking';
    if (person.loveStatus === 'scorned' || person.scorn) return 'Cut off';
    if (person.loveStatus === 'casual' || person.loveThread === 'hookup') return 'Hookup';
    if (person.loveStatus === 'ex') return 'Ex';
    if (person.loveStatus === 'committed') return 'Committed';
    if (person.loveStatus === 'married') return 'Married';
    if (person.loveStatus === 'engaged') return 'Engaged';
    if (person.loveStatus === 'dating') return 'Dating';
    return 'Interest';
}

function loveMessagePeople(s = state) {
    loveRejoinSecrets(s);
    const list = [];
    const push = (person, label) => {
        if (!person || !person.id || list.some(row => row.person.id === person.id)) return;
        list.push({ person, label });
    };
    if (s.partner) push(s.partner, loveThreadLabel(s.partner));
    (s.loveThreads || []).forEach(person => {
        if (s.partner && person.id === s.partner.id) return;
        push(person, loveThreadLabel(person));
    });
    return list;
}

function loveParentRule(s = state) {
    const table = getLoveRules().parentPush || {};
    return table[s.country] || table.default || { title: 'They set you up', line: 'Your parents want you to meet someone.', minAge: 26, relHit: 4 };
}

function loveParentCanPush(s = state) {
    if (!s || s.partner || !loveIsOpen(s)) return false;
    if (!s.familyTree || (!s.familyTree.mom && !s.familyTree.dad)) return false;
    const rule = loveParentRule(s);
    if ((s.age || 0) < (rule.minAge || 26)) return false;
    if (s.loveParentDeclinedAge === s.age) return false;
    return true;
}

function loveMakePerson(s = state, idPrefix = 'love') {
    const rules = getLoveRules();
    const idn = generateRandomNpcIdentity(s, { gender: loveDrawGender(s) });
    const age = Math.max(rules.dateMinAge || 16, (s.age || 18) + randInt(-3, 5));
    return {
        id: `${idPrefix}_${s.age}_${randInt(1000, 9999)}`,
        name: idn.fullName,
        gender: idn.gender,
        role: 'Date',
        vibe: idn.vibe,
        age,
        rel: randInt(12, 28),
        craziness: randInt(12, 88),
        looks: randInt(28, 94),
        interactionsThisYear: 0,
        lifeStage: getLifeStageInfo(age).titleCase,
        meta: `Date • ${idn.vibe}`,
        appearance: buildRelatedAppearance(s.appearance || setupConfig.appearance, age, idn.gender, false)
    };
}

function loveMeetSomeone(placeKey, placeName) {
    if (state.isDead) { showToast('This life has ended.'); return null; }
    if (!loveIsOpen()) { showToast(`Love starts at ${getLoveRules().dateMinAge}.`); return null; }
    const chance = getLoveRules().meetChance ?? 0.55;
    if (Math.random() > chance) {
        addLog(`Looked around the ${placeName} and nobody caught your eye.`);
        showToast('Nobody caught your eye');
        return null;
    }
    const person = loveMakePerson(state, placeKey);
    person.metAt = placeKey;
    person.meta = `Met at the ${placeName} • ${person.vibe}`;
    if (!state.loveMeets || typeof state.loveMeets !== 'object') state.loveMeets = {};
    if (!Array.isArray(state.loveMeets[placeKey])) state.loveMeets[placeKey] = [];
    state.loveMeets[placeKey].push(person);
    while (state.loveMeets[placeKey].length > 3) state.loveMeets[placeKey].shift();
    addLog(`Noticed ${person.name} at the ${placeName}.`);
    showToast(`You noticed ${person.name}`);
    if (typeof openPersonModal === 'function') openPersonModal(person);
    return person;
}

function loveEnsureParentMatch(s = state) {
    if (s.loveParentMatch && s.loveParentMatch.name) return s.loveParentMatch;
    const person = loveMakePerson(s, 'match');
    person.familyMatch = true;
    person.rel = randInt(32, 48);
    person.meta = 'Parents\' introduction';
    s.loveParentMatch = person;
    return person;
}

function loveDeclineMatch(s = state) {
    const rule = loveParentRule(s);
    const hit = -(rule.relHit || 4);
    s.loveParentDeclinedAge = s.age;
    s.loveParentMatch = null;
    if (s.familyTree) {
        if (s.familyTree.mom) modRelationship(s.familyTree.mom, hit, { activityKey: 'love_decline_match' });
        if (s.familyTree.dad) modRelationship(s.familyTree.dad, hit, { activityKey: 'love_decline_match' });
    }
    modStat('happy', -3, { silentToast: true, bypassCap: true });
    addLog('You turned down your parents\' introduction. They will ask again next year.');
    showToast('They will ask again next year');
}

function loveMakeProspects(s = state) {
    const count = getLoveRules().prospectCount || 3;
    const list = [];
    for (let i = 0; i < count; i++) list.push(loveMakePerson(s, `love${i}`));
    s.loveProspects = list;
    return list;
}

function loveAfterYear(s = state) {
    loveAffairTick(s);
    const person = s.partner;
    if (!person || !person.loveStatus) return;
    if (person.loveStatus === 'married' || person.loveStatus === 'engaged') return;
    if ((person.rel || 0) > (getLoveRules().walkAwayRel || 18)) return;
    loveClearPartner(s, `${person.name} ended the relationship.`, -6);
}

async function loadLove() {
    if (typeof fetch !== 'function' || (location.protocol && !location.protocol.startsWith('http'))) return activeLove;
    try {
        const resp = await fetch('content/love.json', { cache: 'no-store' });
        if (!resp.ok) return activeLove;
        const json = await resp.json();
        if (json && typeof json.dateMinAge === 'number') activeLove = json;
    } catch (_) {}
    return activeLove;
}
