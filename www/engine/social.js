function getDynamicFriendCap(s = state) {
    const charm = typeof sheetValue === 'function' ? sheetValue(s, 'charm') : 50;
    const generosity = typeof sheetValue === 'function' ? sheetValue(s, 'generosity') : 50;
    const cheer = typeof sheetValue === 'function' ? sheetValue(s, 'cheer') : 50;
    const socialScore = Math.round(charm * 0.40 + generosity * 0.25 + cheer * 0.35);
    let baseCap = 3 + Math.floor(socialScore / 20);
    if (s.schoolStage === 'higher_ed') baseCap += 1;
    if (s.age >= 65) baseCap = Math.max(4, baseCap - 1);
    return clamp(baseCap, 3, 10);
}

function getDominantPlayerVibe(s = state) {
    const read = (key, fallback) => (typeof sheetValue === 'function' ? sheetValue(s, key) : fallback);
    const pairs = [
        { vibe: "Studious", val: read('knowledge', 0) },
        { vibe: "Athletic", val: read('fitness', 0) },
        { vibe: "Creative", val: read('cheer', 0) },
        { vibe: "Ambitious", val: read('ambition', 0) }
    ];
    pairs.sort((a, b) => b.val - a.val);
    return pairs[0].vibe;
}

function checkFriendGel(candidateVibe, s = state) {
    const playerVibe = getDominantPlayerVibe(s);
    const compatMap = {
        Studious: ["Studious", "Ambitious", "Creative", "Witty"],
        Athletic: ["Athletic", "Bold", "Chill", "Loyal"],
        Creative: ["Creative", "Witty", "Chill", "Studious"],
        Ambitious: ["Ambitious", "Studious", "Bold", "Witty"]
    };
    const goodMatches = compatMap[playerVibe] || ["Chill", "Loyal"];
    const isMatch = goodMatches.includes(candidateVibe);
    const socialAvg = typeof sheetValue === 'function'
        ? (sheetValue(s, 'charm') + sheetValue(s, 'generosity')) / 2
        : 50;
    const gelChance = clamp((isMatch ? 72 : 42) + Math.round((socialAvg - 50) * 0.45), 25, 96);
    return {
        passed: typeof karmaSucceeds === 'function' ? karmaSucceeds(gelChance) : Math.random() * 100 <= gelChance,
        gelChance,
        playerVibe,
        isMatch
    };
}

function evaluateFriendTier(friend) {
    if (!friend) return "Friend";
    if (friend.loveStatus) return friend.tier || "Partner";
    if ((friend.highRelYears || 0) >= 2 && friend.rel >= 85) {
        friend.tier = "Best Friend";
    } else if (friend.rel >= 92 && (friend.interactionsThisYear || 0) >= 2) {
        friend.tier = "Best Friend";
    } else if (friend.rel < 70 && friend.tier === "Best Friend") {
        friend.tier = "Friend";
    } else if (!friend.tier) {
        friend.tier = "Friend";
    }
    return friend.tier;
}

function promoteFriendToRival(friend, reason) {
    if (!friend) return;
    state.friends = (state.friends || []).filter(f => f.id !== friend.id);
    if (!Array.isArray(state.rivals)) state.rivals = [];
    const rivalEntry = {
        ...friend,
        role: friend.role.includes("Classmate") ? "School Rival" : (friend.role.includes("Coworker") ? "Work Rival" : "Rival"),
        tier: "Rival",
        rel: clamp(Math.min(friend.rel, rollInitialRelationship('rival')), 15, 45),
        meta: `${reason || "Falling out"} • Age ${friend.age}`
    };
    state.rivals.unshift(rivalEntry);
    addLog(`${friend.name} became your rival (${reason})!`);
}

function applyAnnualRelationshipDrift(stageChanged = false) {
    if (!Array.isArray(state.friends)) state.friends = [];
    const driftedOut = [];

    state.friends.forEach(f => {
        f.age += 1;
        f.lifeStage = getLifeStageInfo(f.age).titleCase;
        ensurePersonRelTracker(f, state);
        const interacted = (f.interactionsThisYear || 0) > 0;
        let drift = 0;

        if (!interacted) {
            drift -= f.tier === "Best Friend" ? 4 : 7;
            f.drifted = true;
        } else {
            f.drifted = false;
        }

        if (stageChanged && (f.role.includes("Classmate") || f.tier !== "Best Friend")) {
            drift -= 6;
            f.drifted = true;
        }

        if (drift < 0) modRelationship(f, drift);
        if (f.rel >= 85) {
            f.highRelYears = (f.highRelYears || 0) + 1;
        } else {
            f.highRelYears = Math.max(0, (f.highRelYears || 0) - 1);
        }

        const prevTier = f.tier;
        evaluateFriendTier(f);
        if (prevTier !== "Best Friend" && f.tier === "Best Friend") {
            addLog(`${f.name} is now your Best Friend!`);
        }

        f.interactionsThisYear = 0;
        if (f.rel <= 12) {
            driftedOut.push(f);
        }
    });

    driftedOut.forEach(f => {
        state.friends = state.friends.filter(item => item.id !== f.id);
        addLog(`Lost touch with ${f.name} after drifting apart.`);
    });

    if (Array.isArray(state.rivals)) {
        state.rivals.forEach(r => {
            r.age += 1;
            r.lifeStage = getLifeStageInfo(r.age).titleCase;
            ensurePersonRelTracker(r, state);
        });
    }
    if (state.partner) {
        state.partner.age += 1;
        state.partner.lifeStage = getLifeStageInfo(state.partner.age).titleCase;
        ensurePersonRelTracker(state.partner, state);
        if ((state.partner.interactionsThisYear || 0) === 0) {
            modRelationship(state.partner, -4);
        }
        state.partner.interactionsThisYear = 0;
        if (typeof loveAfterYear === 'function') loveAfterYear(state);
    }
    (state.children || []).forEach(c => {
        c.age += 1;
        c.lifeStage = getLifeStageInfo(c.age).titleCase;
        ensurePersonRelTracker(c, state);
    });
}

function createNewFriendCandidate(roleLabel = "Classmate", ageAnchor = state.age) {
    const cData = COUNTRY_DATA[state.country] || COUNTRY_DATA.USA;
    const lastName = (state.name || "Nair").split(" ").slice(-1)[0] || "Nair";
    const g = Math.random() < 0.5 ? 'Female' : 'Male';
    const fn = g === 'Female' ? cData.femaleNames[randInt(0, cData.femaleNames.length - 1)] : cData.maleNames[randInt(0, cData.maleNames.length - 1)];
    const ln = pickDistinctLastName(cData, lastName);
    const vibe = PERSONALITY_VIBE_POOL[randInt(0, PERSONALITY_VIBE_POOL.length - 1)];
    const peerAge = Math.max(4, ageAnchor + randInt(-1, 1));
    const bucketType = roleLabel.toLowerCase().includes("coworker") ? "coworker" : "stranger";
    const initialRel = rollInitialRelationship(bucketType);
    return {
        id: `friend_${state.age}_${randInt(1000, 9999)}`,
        name: `${fn} ${ln}`,
        gender: g,
        role: roleLabel,
        tier: "Friend",
        vibe,
        age: peerAge,
        rel: initialRel,
        relYearTracker: { year: state.age, gained: 0 },
        highRelYears: 0,
        interactionsThisYear: 1,
        drifted: false,
        lifeStage: getLifeStageInfo(peerAge).titleCase,
        meta: `${roleLabel} • Vibe: ${vibe}`,
        appearance: buildRelatedAppearance(state.appearance || setupConfig.appearance, peerAge, g, false)
    };
}

function tryMeetNewFriend(roleLabel = "Classmate") {
    if (!Array.isArray(state.friends)) state.friends = [];
    const cap = getDynamicFriendCap(state);
    if (state.friends.length >= cap) {
        showToast(`Friend cap reached (${state.friends.length}/${cap})! Boost Happy/Looks or drift from old peers.`);
        return false;
    }
    const cand = createNewFriendCandidate(roleLabel, state.age);
    const gel = checkFriendGel(cand.vibe, state);
    if (!gel.passed) {
        modStat('happy', -2);
        addLog(`Tried hanging out with ${cand.name} (${cand.vibe}), but your vibes didn't quite gel (${gel.gelChance}% match).`);
        showToast(`Didn't gel with ${cand.name} (${cand.vibe})`);
        return false;
    }
    state.friends.unshift(cand);
    modStat('happy', 6);
    addLog(`Met ${cand.name} (${cand.role} • ${cand.vibe}) — starting bond ${cand.rel}%!`);
    showToast(`New ${cand.role}: ${cand.name} (${cand.rel}%)`);
    return true;
}

function getAllLivingRelationshipGroups(s = state) {
    const groups = [
        { key: 'partner', label: 'Partner', title: 'Partner / Spouse', icon: 'fa-heart', colorClass: 'text-neonpink', items: [] },
        { key: 'parents', label: 'Parents', title: 'Parents', icon: 'fa-house-user', colorClass: 'text-neoncyan', items: [] },
        { key: 'kids', label: 'Kids', title: 'Children', icon: 'fa-child-reaching', colorClass: 'text-neonemerald', items: [] },
        { key: 'siblings', label: 'Siblings', title: 'Siblings', icon: 'fa-user-group', colorClass: 'text-sky-400', items: [] },
        { key: 'friends', label: 'Friends', title: 'Friends & Best Friends', icon: 'fa-star', colorClass: 'text-neonamber', items: [] },
        { key: 'school_work', label: 'School/Work', title: 'Classmates / Coworkers / Faculty', icon: 'fa-graduation-cap', colorClass: 'text-neonpurple', items: [] },
        { key: 'relatives', label: 'Relatives', title: 'Extended Relatives', icon: 'fa-sitemap', colorClass: 'text-indigo-300', items: [] },
        { key: 'rivals', label: 'Rivals', title: 'Enemies / Rivals', icon: 'fa-bolt', colorClass: 'text-rose-400', items: [] }
    ];

    const byKey = Object.fromEntries(groups.map(g => [g.key, g]));

    if (s.partner) byKey.partner.items.push(s.partner);

    if (s.familyTree) {
        if (s.familyTree.mom) byKey.parents.items.push(s.familyTree.mom);
        if (s.familyTree.dad) byKey.parents.items.push(s.familyTree.dad);
        (s.familyTree.siblings || []).forEach(sib => byKey.siblings.items.push(sib));
        (s.familyTree.maternalGrandparents || []).forEach(gp => byKey.relatives.items.push(gp));
        (s.familyTree.paternalGrandparents || []).forEach(gp => byKey.relatives.items.push(gp));
        (s.familyTree.auntUncleHouseholds || []).forEach(h => {
            (h.members || []).forEach(m => byKey.relatives.items.push(m));
        });
    }

    (s.children || []).forEach(c => byKey.kids.items.push(c));

    (s.friends || []).forEach(f => {
        evaluateFriendTier(f);
        byKey.friends.items.push(f);
        if (f.role && (f.role.includes('Classmate') || f.role.includes('Coworker'))) {
            byKey.school_work.items.push(f);
        }
    });

    if (isInActiveSchool()) {
        (s.people?.school || []).forEach(fac => byKey.school_work.items.push(fac));
    }
    if (s.isEmployed) {
        const cols = getColleaguesRoster(s);
        cols.forEach(cw => {
            if (!byKey.school_work.items.some(existing => existing.id === cw.id)) {
                byKey.school_work.items.push(cw);
            }
        });
    }

    (s.rivals || []).forEach(rv => byKey.rivals.items.push(rv));

    return groups;
}

function getTotalRelationshipsCount(s = state) {
    const groups = getAllLivingRelationshipGroups(s);
    const seen = new Set();
    groups.forEach(g => g.items.forEach(p => { if (p && p.id) seen.add(p.id); }));
    return seen.size;
}

function getBestFriendCount(s = state) {
    return (s.friends || []).filter(f => f.tier === 'Best Friend').length;
}

function promoteToBestFriend(person, s = state) {
    if (!person) return false;
    if (person.tier === 'Best Friend') {
showToast(`${person.name} is already your Best Friend.`);
return true;
    }
    if (getBestFriendCount(s) >= 1) {
showToast("Capped at 1 Best Friend at a time! Demote or lose your current Best Friend first.");
return false;
    }
    if (person.rel < 70) {
showToast(`Need at least 70% bond with ${person.name} (currently ${person.rel}%).`);
return false;
    }
    person.tier = 'Best Friend';
    person.highRelYears = Math.max(person.highRelYears || 0, 2);
    modRelationship(person, 6);
    addLog(`Promoted ${person.name} to Best Friend (Layer 2)!`);
    showToast(`${person.name} is now your Best Friend!`);
    renderAll();
    return true;
}

function findPersonById(id) {
    if (!id) return null;
    const groups = getAllLivingRelationshipGroups(state);
    for (const g of groups) {
const hit = g.items.find(p => p && p.id === id);
if (hit) return hit;
    }
    return null;
}
