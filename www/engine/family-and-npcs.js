function buildRelatedAppearance(baseApp, age, gender, isSenior = false) {
    const rule = RACE_RULES[setupConfig.race] || RACE_RULES['South Asian'];
    const skinPool = rule.skinIndices;
    const curSkinPos = Math.max(0, skinPool.indexOf(baseApp.skinIdx));
    const skinIdx = skinPool[clamp(curSkinPos + randInt(-1, 1), 0, skinPool.length - 1)];
    const hairColorIdx = rule.hairColorIndices[randInt(0, rule.hairColorIndices.length - 1)];
    const eyeColorIdx = rule.eyeColorIndices[randInt(0, rule.eyeColorIndices.length - 1)];
    const stylePool = gender === 'Female' ? rule.femaleHairStyles : rule.maleHairStyles;
    const hairStyleIdx = stylePool[randInt(0, stylePool.length - 1)];
    return {
        skinIdx,
        hairStyleIdx,
        hairColorIdx,
        eyeColorIdx,
        eyebrowsIdx: baseApp.eyebrowsIdx ?? 0,
        facialHairIdx: (gender === 'Male' && age >= 20 && Math.random() < 0.45) ? randInt(1, 3) : 0,
        mouthIdx: randInt(0, 3),
        glassesIdx: (isSenior || Math.random() < 0.25) ? randInt(1, 2) : 0,
        hatIdx: 0
    };
}

// Unified random NPC builder shared across friends, classmates, coworkers, faculty & managers
function generateRandomNpcIdentity(s = state, opts = {}) {
    const cData = COUNTRY_DATA[s.country] || COUNTRY_DATA.USA;
    const mainLast = (s.name || 'Nair').split(' ').slice(-1)[0] || 'Nair';
    const gender = opts.gender || (Math.random() < 0.5 ? 'Female' : 'Male');
    const firstPool = gender === 'Female'
        ? cData.femaleNames
        : gender === 'Non-Binary'
            ? (Math.random() < 0.5 ? cData.femaleNames : cData.maleNames)
            : cData.maleNames;
    const fn = firstPool[randInt(0, firstPool.length - 1)];
    const ln = pickDistinctLastName(cData, mainLast);
    const vibe = PERSONALITY_VIBE_POOL[randInt(0, PERSONALITY_VIBE_POOL.length - 1)];
    return { cData, gender, firstName: fn, lastName: ln, fullName: `${fn} ${ln}`, vibe };
}

function rollKidCount(auAge, maritalStatus) {
    if (auAge < 22) return 0;
    const isSingle = maritalStatus === 'Single';
    const r = Math.random();
    if (isSingle) return r < 0.78 ? 0 : (r < 0.94 ? 1 : 2);
    if (auAge < 29) return r < 0.55 ? 0 : (r < 0.85 ? 1 : 2);
    if (r < 0.28) return 0;
    if (r < 0.54) return 1;
    if (r < 0.78) return 2;
    if (r < 0.90) return 3;
    if (r < 0.97) return 4;
    return 5;
}

function rollMaritalStatus(age) {
    if (age < 23) return Math.random() < 0.8 ? 'Single' : 'Partnered';
    const r = Math.random();
    if (age >= 65) return r < 0.58 ? 'Married' : (r < 0.82 ? 'Widowed' : (r < 0.92 ? 'Divorced' : 'Single'));
    if (r < 0.56) return 'Married';
    if (r < 0.70) return 'Partnered';
    if (r < 0.88) return 'Single';
    return 'Divorced';
}

function generateFamilyTree(cData, race, lastName, startAge, baseApp, famTier) {
    const rule = RACE_RULES[race] || RACE_RULES['South Asian'];
    let tier = famTier;
    if (tier === 'random') {
        const roll = Math.random();
        tier = roll < 0.35 ? 'working' : (roll < 0.70 ? 'upper' : 'elite');
    }
    const jobPool = cData.parentJobs[tier];
    const momJob = jobPool[randInt(0, jobPool.length - 1)];
    const dadJob = jobPool[randInt(0, jobPool.length - 1)];

    const maternalMaidenName = pickDistinctLastName(cData, lastName);
    const momAge = 28 + startAge;
    const dadAge = 30 + startAge;

    const mom = {
        id: 'mom',
        name: `${cData.femaleNames[randInt(0, cData.femaleNames.length - 1)]} ${lastName}`,
        role: 'Mother',
        side: 'Immediate',
        age: momAge,
        rel: rollInitialRelationship('family'),
        lifeStage: getLifeStageInfo(momAge).titleCase,
        meta: `Maiden: ${maternalMaidenName} • ${momJob.title}`,
        appearance: buildRelatedAppearance(baseApp, momAge, 'Female', false)
    };
    const dad = {
        id: 'dad',
        name: `${cData.maleNames[randInt(0, cData.maleNames.length - 1)]} ${lastName}`,
        role: 'Father',
        side: 'Immediate',
        age: dadAge,
        rel: rollInitialRelationship('family'),
        lifeStage: getLifeStageInfo(dadAge).titleCase,
        meta: dadJob.title,
        appearance: buildRelatedAppearance(baseApp, dadAge, 'Male', false)
    };

    const sibCount = randInt(rule.sibRange[0], rule.sibRange[1]);
    const siblings = [];
    for (let i = 0; i < sibCount; i++) {
        const g = Math.random() < 0.5 ? 'Female' : 'Male';
        const fn = g === 'Female' ? cData.femaleNames[randInt(0, cData.femaleNames.length - 1)] : cData.maleNames[randInt(0, cData.maleNames.length - 1)];
        const sibAge = Math.max(0, startAge + randInt(-5, 5));
        siblings.push({
            id: `sib_${i}`,
            name: `${fn} ${lastName}`,
            role: sibAge < startAge ? 'Younger Sibling' : (sibAge > startAge ? 'Older Sibling' : 'Twin / Sibling'),
            side: 'Immediate',
            age: sibAge,
            rel: rollInitialRelationship('family'),
            lifeStage: getLifeStageInfo(sibAge).titleCase,
            meta: getLifeStageInfo(sibAge).titleCase,
            appearance: buildRelatedAppearance(baseApp, sibAge, g, false)
        });
    }

    const matGpAge = momAge + randInt(24, 30);
    const maternalGrandparents = [
        { id: 'mat_gm', name: `${cData.femaleNames[randInt(0, cData.femaleNames.length - 1)]} ${maternalMaidenName}`, role: 'Maternal Grandmother', side: 'Maternal', age: matGpAge, rel: rollInitialRelationship('relative'), lifeStage: getLifeStageInfo(matGpAge).titleCase, meta: `Mom's Mother • ${getLifeStageInfo(matGpAge).titleCase}`, appearance: buildRelatedAppearance(baseApp, matGpAge, 'Female', true) },
        { id: 'mat_gf', name: `${cData.maleNames[randInt(0, cData.maleNames.length - 1)]} ${maternalMaidenName}`, role: 'Maternal Grandfather', side: 'Maternal', age: matGpAge + 2, rel: rollInitialRelationship('relative'), lifeStage: getLifeStageInfo(matGpAge + 2).titleCase, meta: `Mom's Father • ${getLifeStageInfo(matGpAge + 2).titleCase}`, appearance: buildRelatedAppearance(baseApp, matGpAge + 2, 'Male', true) }
    ];

    const patGpAge = dadAge + randInt(24, 30);
    const paternalGrandparents = [
        { id: 'pat_gm', name: `${cData.femaleNames[randInt(0, cData.femaleNames.length - 1)]} ${lastName}`, role: 'Paternal Grandmother', side: 'Paternal', age: patGpAge, rel: rollInitialRelationship('relative'), lifeStage: getLifeStageInfo(patGpAge).titleCase, meta: `Dad's Mother • ${getLifeStageInfo(patGpAge).titleCase}`, appearance: buildRelatedAppearance(baseApp, patGpAge, 'Female', true) },
        { id: 'pat_gf', name: `${cData.maleNames[randInt(0, cData.maleNames.length - 1)]} ${lastName}`, role: 'Paternal Grandfather', side: 'Paternal', age: patGpAge + 2, rel: rollInitialRelationship('relative'), lifeStage: getLifeStageInfo(patGpAge + 2).titleCase, meta: `Dad's Father • ${getLifeStageInfo(patGpAge + 2).titleCase}`, appearance: buildRelatedAppearance(baseApp, patGpAge + 2, 'Male', true) }
    ];

    const auntUncleHouseholds = [];
    const buildSideHouseholds = (side, anchorParentAge, parentLabel, baseSurname) => {
        const count = randInt(rule.auRange[0], rule.auRange[1]);
        for (let i = 0; i < count; i++) {
            const isAunt = Math.random() < 0.5;
            const g = isAunt ? 'Female' : 'Male';
            const fn = isAunt ? cData.femaleNames[randInt(0, cData.femaleNames.length - 1)] : cData.maleNames[randInt(0, cData.maleNames.length - 1)];

            let offset = randInt(-11, 11);
            if (offset === 0) offset = Math.random() < 0.5 ? -2 : 2;
            const auAge = Math.max(19, anchorParentAge + offset);
            const relToParent = offset > 0 ? `Older than ${parentLabel} (+${offset}y)` : `Younger than ${parentLabel} (${offset}y)`;

            const maritalStatus = rollMaritalStatus(auAge);
            const hasSpouse = maritalStatus === 'Married' || maritalStatus === 'Partnered';
            const marriedSurname = (isAunt && maritalStatus === 'Married') ? pickDistinctLastName(cData, lastName) : baseSurname;
            const headSurname = side === 'Paternal'
                ? (isAunt && maritalStatus === 'Married' ? marriedSurname : lastName)
                : (isAunt && maritalStatus === 'Married' ? marriedSurname : maternalMaidenName);

            const auStage = getLifeStageInfo(auAge).titleCase;
            const head = {
                id: `${side.toLowerCase()}_au_${i}`,
                name: `${fn} ${headSurname}`,
                role: `${side} ${isAunt ? 'Aunt' : 'Uncle'}`,
                side,
                age: auAge,
                rel: rollInitialRelationship('relative'),
                lifeStage: auStage,
                maritalStatus,
                meta: `${auStage} • ${maritalStatus} • ${relToParent}`,
                appearance: buildRelatedAppearance(baseApp, auAge, g, auAge >= 65)
            };

            const members = [head];
            if (hasSpouse) {
                const spGender = isAunt ? 'Male' : 'Female';
                const spFn = spGender === 'Female' ? cData.femaleNames[randInt(0, cData.femaleNames.length - 1)] : cData.maleNames[randInt(0, cData.maleNames.length - 1)];
                const spAge = Math.max(19, auAge + randInt(-4, 4));
                const spStage = getLifeStageInfo(spAge).titleCase;
                const spRole = maritalStatus === 'Married'
                    ? `${side} ${spGender === 'Female' ? 'Aunt-in-Law' : 'Uncle-in-Law'}`
                    : `${head.role}'s Partner`;
                members.push({
                    id: `${side.toLowerCase()}_au_${i}_sp`,
                    name: `${spFn} ${headSurname}`,
                    role: spRole,
                    side,
                    age: spAge,
                    rel: rollInitialRelationship('relative'),
                    lifeStage: spStage,
                    meta: `${spStage} • Spouse of ${fn}`,
                    appearance: buildRelatedAppearance(baseApp, spAge, spGender, spAge >= 65)
                });
            }

            const kidCount = rollKidCount(auAge, maritalStatus);
            for (let c = 0; c < kidCount; c++) {
                const cg = Math.random() < 0.5 ? 'Female' : 'Male';
                const cfn = cg === 'Female' ? cData.femaleNames[randInt(0, cData.femaleNames.length - 1)] : cData.maleNames[randInt(0, cData.maleNames.length - 1)];
                const maxKidAge = Math.max(0, auAge - 21);
                const cAge = Math.min(maxKidAge, Math.max(0, startAge + offset + randInt(-5, 4)));
                const cStage = getLifeStageInfo(cAge).titleCase;
                members.push({
                    id: `${side.toLowerCase()}_au_${i}_c_${c}`,
                    name: `${cfn} ${headSurname}`,
                    role: `${side} Cousin`,
                    side,
                    age: cAge,
                    rel: rollInitialRelationship('relative'),
                    lifeStage: cStage,
                    meta: `${cStage} • Child of ${fn}`,
                    appearance: buildRelatedAppearance(baseApp, cAge, cg, false)
                });
            }

            const kidText = kidCount === 0 ? 'No kids' : `${kidCount} ${kidCount === 1 ? 'kid' : 'kids'}`;
            const spouseText = hasSpouse ? ' & Spouse' : ` (${maritalStatus})`;
            auntUncleHouseholds.push({
                id: `au_house_${side.toLowerCase()}_${i}`,
                side,
                head,
                label: `${fn}'s House`,
                subtitle: `${side} ${isAunt ? 'Aunt' : 'Uncle'}${spouseText} • ${kidText}`,
                members
            });
        }
    };

    buildSideHouseholds('Maternal', momAge, 'Mom', maternalMaidenName);
    buildSideHouseholds('Paternal', dadAge, 'Dad', lastName);

    return {
        tier,
        maternalMaidenName,
        momJob: momJob.title,
        dadJob: dadJob.title,
        parentsIncomeUSD: momJob.income + dadJob.income,
        parentsSavingsUSD: tier === 'elite' ? 180000 : (tier === 'upper' ? 85000 : 22000),
        mom,
        dad,
        siblings,
        maternalGrandparents,
        paternalGrandparents,
        auntUncleHouseholds
    };
}

function validateFamilyTreeConsistency(tree, mainLastName) {
    const issues = [];
    if (!tree) return issues;
    if (tree.maternalMaidenName && tree.maternalMaidenName.toLowerCase() === (mainLastName || '').toLowerCase()) {
        issues.push(`Maternal maiden name ("${tree.maternalMaidenName}") matches main surname ("${mainLastName}").`);
    }
    const seenIds = new Set();
    const checkMember = (m) => {
        if (!m) return;
        if (seenIds.has(m.id)) issues.push(`Duplicate family ID: ${m.id}`);
        seenIds.add(m.id);
        if (m.side === 'Paternal' && !m.role.includes('in-Law') && !m.role.includes('Partner') && !m.name.endsWith(` ${mainLastName}`)) {
            issues.push(`Paternal relative ${m.name} has surname mismatch vs ${mainLastName}.`);
        }
    };
    checkMember(tree.mom);
    checkMember(tree.dad);
    (tree.siblings || []).forEach(checkMember);
    (tree.maternalGrandparents || []).forEach(checkMember);
    (tree.paternalGrandparents || []).forEach(checkMember);
    (tree.auntUncleHouseholds || []).forEach(h => (h.members || []).forEach(checkMember));
    return issues;
}

function getRelationshipLayer(person, s = state) {
    if (!person) return 4;
    if (person.isPartner || person.role === 'Mother' || person.role === 'Father' || person.role === 'Partner' || person.role === 'Spouse') return 1;
    if (person.tier === 'Best Friend' || (person.role && (person.role.includes('Sibling') || person.role.includes('Grandparent') || person.role.includes('Grandmother') || person.role.includes('Grandfather')))) return 2;
    if (person.side === 'Maternal' || person.side === 'Paternal' || (person.role && (person.role.includes('Aunt') || person.role.includes('Uncle') || person.role.includes('Cousin')))) return 3;
    return 4;
}

function ensureNpcGenerosityAndWealth(person, s = state) {
    if (!person || typeof person !== 'object') return person;
    if (typeof person.generosity !== 'number') {
        const layer = getRelationshipLayer(person, s);
        const baseGen = layer === 1 ? randInt(65, 92) : (layer === 2 ? randInt(55, 85) : (layer === 3 ? randInt(40, 78) : randInt(25, 75)));
        person.generosity = clamp(baseGen, 10, 98);
    }
    if (typeof person.netWorth !== 'number') {
        const tier = s.familyTree?.tier || 'working';
        const mult = s.costMult || 1;
        const isWealthyRoll = Math.random() < (tier === 'elite' ? 0.45 : (tier === 'upper' ? 0.22 : 0.08));
        if (isWealthyRoll) {
            person.isMillionaire = true;
            person.netWorth = Math.round(randInt(1100000, 4500000) * mult);
        } else {
            person.isMillionaire = false;
            const baseUSD = tier === 'elite' ? randInt(160000, 550000) : (tier === 'upper' ? randInt(75000, 220000) : randInt(18000, 75000));
            person.netWorth = Math.round(baseUSD * mult);
        }
    }
    if (typeof person.disposableIncome !== 'number') {
        const mult = s.costMult || 1;
        const baseDispUSD = person.isMillionaire ? randInt(60000, 180000) : randInt(6000, 32000);
        person.disposableIncome = Math.round(baseDispUSD * mult);
    }
    return person;
}

function generateSingleClassmate(s = state, idx = 0, statusLabel = 'Classmate') {
    const idn = generateRandomNpcIdentity(s);
    const peerAge = Math.max(5, s.age + randInt(-1, 1));
    const stu = {
        id: `classmate_${s.age}_${idx}_${randInt(1000, 9999)}`,
        name: idn.fullName,
        gender: idn.gender,
        role: 'Classmate',
        tier: 'Classmate',
        statusLabel,
        vibe: idn.vibe,
        age: peerAge,
        rel: rollInitialRelationship('stranger'),
        interactionsThisYear: 0,
        drifted: false,
        lifeStage: getLifeStageInfo(peerAge).titleCase,
        meta: `Classmate • Vibe: ${idn.vibe}`,
        appearance: buildRelatedAppearance(s.appearance || setupConfig.appearance, peerAge, idn.gender, false)
    };
    ensureNpcGenerosityAndWealth(stu, s);
    return stu;
}

function generateSchoolFaculty(s = state, stageKey = s.schoolStage, tierKey = s.schoolTier) {
    const isCollege = stageKey === 'higher_ed';
    const roles = isCollege
        ? [
            { id: 'fac_dean', role: 'Academic Dean', strictness: randInt(60, 88), g: 'Male' },
            { id: 'fac_advisor', role: 'Faculty Advisor', strictness: randInt(40, 70), g: 'Female' },
            { id: 'fac_prof', role: 'Department Professor', strictness: randInt(55, 90), g: 'Male' }
        ]
        : [
            { id: 'fac_principal', role: 'Principal', strictness: tierKey === 'prep' ? randInt(72, 92) : randInt(50, 80), g: 'Male' },
            { id: 'fac_homeroom', role: 'Homeroom Teacher', strictness: randInt(35, 65), g: 'Female' },
            { id: 'fac_stem', role: tierKey === 'prep' ? 'Honors Faculty' : 'Subject Teacher', strictness: randInt(50, 85), g: 'Male' }
        ];

    return roles.map((r, i) => {
        const idn = generateRandomNpcIdentity(s, { gender: r.g });
        const fAge = randInt(31, 61);
        const prefix = isCollege ? 'Prof. ' : (r.role === 'Principal' ? 'Principal ' : (r.g === 'Female' ? 'Ms. ' : 'Mr. '));
        const fac = {
            id: `${r.id}_${stageKey}_${tierKey || 'std'}_${i}_${randInt(100, 999)}`,
            name: `${prefix}${idn.fullName}`,
            role: r.role,
            isFaculty: true,
            strictness: r.strictness,
            age: fAge,
            rel: rollInitialRelationship('stranger'),
            lifeStage: getLifeStageInfo(fAge).titleCase,
            meta: `${r.role} • Strictness ${r.strictness}%`,
            appearance: buildRelatedAppearance(s.appearance || setupConfig.appearance, fAge, r.g, false)
        };
        ensureNpcGenerosityAndWealth(fac, s);
        return fac;
    });
}

function handleSchoolTransitionRosterAndFaculty(s, prevStage, prevTier, nextStage, nextTier) {
    if (!s.schoolRoster || typeof s.schoolRoster !== 'object') {
        s.schoolRoster = { year: s.age, stage: nextStage, tier: nextTier, students: [] };
    }
    const existing = Array.isArray(s.schoolRoster.students) ? s.schoolRoster.students : [];
    const targetTotal = randInt(10, 15);
    const sameCategory = prevTier && nextTier && prevTier === nextTier && prevStage !== nextStage && nextStage !== 'higher_ed';

    if (sameCategory && existing.length > 0) {
        const keepRatio = randInt(40, 60) / 100;
        const shuffled = [...existing].sort(() => Math.random() - 0.5);
        const keepCount = Math.max(1, Math.min(targetTotal - 1, Math.round(existing.length * keepRatio)));
        const kept = shuffled.slice(0, keepCount).map(stu => ({
            ...stu,
            age: Math.max(5, s.age + randInt(-1, 1)),
            statusLabel: 'Returning Classmate'
        }));
        const needed = Math.max(0, targetTotal - kept.length);
        for (let i = 0; i < needed; i++) kept.push(generateSingleClassmate(s, i, 'Classmate'));
        s.schoolRoster.students = kept.slice(0, 15);
    } else {
        const fresh = [];
        for (let i = 0; i < targetTotal; i++) fresh.push(generateSingleClassmate(s, i, 'Classmate'));
        s.schoolRoster.students = fresh;
    }

    s.schoolRoster.year = s.age;
    s.schoolRoster.stage = nextStage;
    s.schoolRoster.tier = nextTier;
    if (!s.people) s.people = {};
    s.people.school = generateSchoolFaculty(s, nextStage, nextTier);
}

function ensureClassmatesRoster(s = state) {
    if (!s.schoolRoster || typeof s.schoolRoster !== 'object') {
        s.schoolRoster = { year: s.age, stage: s.schoolStage, tier: s.schoolTier, students: [] };
    }
    if (!Array.isArray(s.schoolRoster.students) || s.schoolRoster.students.length < 10) {
        const targetCount = randInt(10, 15);
        const list = [];
        for (let i = 0; i < targetCount; i++) list.push(generateSingleClassmate(s, i, 'Classmate'));
        s.schoolRoster.students = list;
        s.schoolRoster.year = s.age;
        s.schoolRoster.stage = s.schoolStage;
        s.schoolRoster.tier = s.schoolTier;
    }
    if (!s.people?.school || s.people.school.length === 0) {
        if (!s.people) s.people = {};
        s.people.school = generateSchoolFaculty(s, s.schoolStage, s.schoolTier);
    }
    return s.schoolRoster.students;
}

function churnClassmatesForNewYear(s = state) {
    if (!isInActiveSchool()) return;
    const roster = ensureClassmatesRoster(s);

    if (randInt(0, 1) > 0 && roster.length > 10) {
        const left = roster.splice(randInt(0, roster.length - 1), 1)[0];
        if (left && left.rel >= 70) addLog(`Classmate ${left.name} transferred away from school.`);
    }

    roster.forEach(st => {
        st.age += 1;
        st.lifeStage = getLifeStageInfo(st.age).titleCase;
        if ((st.interactionsThisYear || 0) === 0 && st.tier !== 'Best Friend') modRelationship(st, -2);
        st.interactionsThisYear = 0;
    });

    const joinsCount = randInt(0, 2);
    for (let j = 0; j < joinsCount && roster.length < 15; j++) {
        roster.push(generateSingleClassmate(s, j, 'New Classmate'));
    }
    while (roster.length < 10) roster.push(generateSingleClassmate(s, roster.length, 'Classmate'));
    s.schoolRoster.year = s.age;

    const faculty = s.people?.school || [];
    faculty.forEach(f => {
        f.age += 1;
        f.lifeStage = getLifeStageInfo(f.age).titleCase;
    });
    if (faculty.length > 1 && Math.random() < 0.06) {
        const nonPrincipalIdx = faculty.findIndex(f => f.role !== 'Principal' && f.role !== 'Academic Dean');
        if (nonPrincipalIdx !== -1) {
            const oldFac = faculty[nonPrincipalIdx];
            const freshPool = generateSchoolFaculty(s, s.schoolStage, s.schoolTier);
            const replacement = freshPool[nonPrincipalIdx] || freshPool[0];
            replacement.role = oldFac.role;
            replacement.meta = `${replacement.role} • Strictness ${replacement.strictness}%`;
            faculty[nonPrincipalIdx] = replacement;
            addLog(`${oldFac.name} retired mid-year; ${replacement.name} took over as ${replacement.role}.`);
        }
    }
}

function generateSingleCoworker(s = state, idx = 0, statusLabel = 'Coworker') {
    const idn = generateRandomNpcIdentity(s);
    const cwAge = Math.max(20, s.age + randInt(-5, 14));
    const cw = {
        id: `coworker_${s.age}_${idx}_${randInt(1000, 9999)}`,
        name: idn.fullName,
        gender: idn.gender,
        role: 'Coworker',
        isCoworker: true,
        tier: 'Coworker',
        statusLabel,
        vibe: idn.vibe,
        age: cwAge,
        rel: rollInitialRelationship('coworker'),
        interactionsThisYear: 0,
        drifted: false,
        lifeStage: getLifeStageInfo(cwAge).titleCase,
        meta: `${statusLabel} • ${s.jobTitle || 'Team'} • Vibe: ${idn.vibe}`,
        appearance: buildRelatedAppearance(s.appearance || setupConfig.appearance, cwAge, idn.gender, false)
    };
    ensureNpcGenerosityAndWealth(cw, s);
    return cw;
}

function generateWorkplaceManager(s = state) {
    const idn = generateRandomNpcIdentity(s);
    const mgrAge = Math.max(29, s.age + randInt(6, 18));
    const strictness = randInt(40, 85);
    const mgr = {
        id: `mgr_${s.age}_${randInt(100, 999)}`,
        name: idn.fullName,
        role: 'Department Manager',
        isCoworker: true,
        isManager: true,
        strictness,
        age: mgrAge,
        rel: rollInitialRelationship('coworker'),
        interactionsThisYear: 0,
        lifeStage: getLifeStageInfo(mgrAge).titleCase,
        meta: `Manager • Strictness ${strictness}%`,
        appearance: buildRelatedAppearance(s.appearance || setupConfig.appearance, mgrAge, idn.gender, false)
    };
    ensureNpcGenerosityAndWealth(mgr, s);
    return mgr;
}

function initializeWorkplaceRoster(s = state) {
    if (!s.isEmployed) {
        s.colleaguesRoster = [];
        return [];
    }
    const targetCoworkers = randInt(8, 12);
    const mgr = generateWorkplaceManager(s);
    const peers = [];
    for (let i = 0; i < targetCoworkers; i++) peers.push(generateSingleCoworker(s, i, 'Coworker'));
    s.colleaguesRoster = [mgr, ...peers];
    s.workRosterJobTitle = s.jobTitle || 'Employed';
    if (!s.people) s.people = {};
    s.people.work = [mgr];
    return s.colleaguesRoster;
}

function getColleaguesRoster(s = state) {
    if (!s.isEmployed) return [];
    if (!Array.isArray(s.colleaguesRoster) || s.colleaguesRoster.length < 4 || s.workRosterJobTitle !== (s.jobTitle || 'Employed')) {
        return initializeWorkplaceRoster(s);
    }
    return s.colleaguesRoster;
}

function churnCoworkersForNewYear(s = state) {
    if (!s.isEmployed) return;
    const roster = getColleaguesRoster(s);
    const peers = roster.filter(p => !p.isManager);
    const mgr = roster.find(p => p.isManager);

    if (randInt(0, 1) > 0 && peers.length > 6) {
        const left = peers.splice(randInt(0, peers.length - 1), 1)[0];
        if (left && left.rel >= 70) addLog(`Coworker ${left.name} left the company for another role.`);
    }

    peers.forEach(cw => {
        cw.age += 1;
        cw.lifeStage = getLifeStageInfo(cw.age).titleCase;
        if ((cw.interactionsThisYear || 0) === 0 && cw.tier !== 'Best Friend') modRelationship(cw, -2);
        cw.interactionsThisYear = 0;
    });

    if (mgr) {
        mgr.age += 1;
        mgr.lifeStage = getLifeStageInfo(mgr.age).titleCase;
        mgr.interactionsThisYear = 0;
    }

    const joinsCount = randInt(0, 2);
    for (let j = 0; j < joinsCount && peers.length < 13; j++) {
        peers.push(generateSingleCoworker(s, j, 'New Hire'));
    }
    while (peers.length < 7) peers.push(generateSingleCoworker(s, peers.length, 'Coworker'));
    s.colleaguesRoster = mgr ? [mgr, ...peers] : peers;
}

function getPersonAnnualLoanAttempts(lenderId, s = state) {
    ensureLoansState(s);
    return s.loanAttemptsByYear[`${s.age || 0}_${lenderId}`] || 0;
}

function getRelationshipLoanSlotStatus(s = state) {
    const active = ensureLoansState(s).filter(l => l.status === 'active');
    const hasOverdueLoan = active.some(l => (l.yearsElapsed || 0) > (l.agreedYears || 1));
    const maxSlots = hasOverdueLoan ? 3 : 2;
    return { activeCount: active.length, maxSlots, hasOverdueLoan, canBorrowMore: active.length < maxSlots };
}

function calculateLoanApprovalOdds(lender, amount, years, s = state) {
    ensureNpcGenerosityAndWealth(lender, s);
    const layer = getRelationshipLayer(lender, s);
    const bondFactor = (lender.rel || 50) * 0.42;
    const genFactor = (lender.generosity || 50) * 0.35;
    const layerBonus = layer === 1 ? 16 : (layer === 2 ? 8 : (layer === 3 ? 0 : -10));
    const disp = Math.max(localCost(2000), lender.disposableIncome || localCost(12000));
    const ratio = amount / Math.max(1, disp * Math.max(1, years));
    const burdenPenalty = Math.min(45, Math.round(ratio * 42));
    return clamp(Math.round(24 + bondFactor + genFactor + layerBonus - burdenPenalty), 6, 95);
}

function getContactMaxLoanCapacity(lender, s = state) {
    ensureNpcGenerosityAndWealth(lender, s);
    const layer = getRelationshipLayer(lender, s);
    const mult = s.costMult || 1;
    const disp = Math.max(localCost(3000), lender.disposableIncome || localCost(15000));

    if (layer === 4) {
        const cap = lender.isMillionaire
            ? Math.min(Math.round(2500 * mult), Math.max(Math.round(250 * mult), Math.round((lender.netWorth || 1000000) * 0.002)))
            : Math.round(250 * mult);
        return Math.max(100, cap);
    }

    const layerMult = layer === 1 ? 1.0 : (layer === 2 ? 0.55 : 0.30);
    return Math.max(100, Math.round(disp * 0.72 * layerMult));
}

function requestPersonalLoanCustom(lender, amount, years) {
    ensureLoansState(state);
    const slotInfo = getRelationshipLoanSlotStatus(state);
    if (!slotInfo.canBorrowMore) {
        showToast(`Relationship loan cap reached (${slotInfo.activeCount}/${slotInfo.maxSlots}). Pay off a loan first.`);
        return;
    }

    const usedAttempts = getPersonAnnualLoanAttempts(lender.id, state);
    if (usedAttempts >= 2) {
        showToast(`Used all 2 loan attempts with ${lender.name} for Age ${state.age}.`);
        return;
    }

    const maxCap = getContactMaxLoanCapacity(lender, state);
    const cleanAmt = clamp(Math.round(amount), 100, maxCap);
    const cleanYears = clamp(Math.round(years), 1, getRelationshipLayer(lender, state) === 4 ? 2 : 6);
    state.loanAttemptsByYear[`${state.age || 0}_${lender.id}`] = usedAttempts + 1;

    const odds = calculateLoanApprovalOdds(lender, cleanAmt, cleanYears, state);
    if (Math.random() * 100 > odds) {
        modRelationship(lender, -4);
        addLog(`Requested a 0% loan of ${fmtMoney(cleanAmt)} (${cleanYears} yrs) from ${lender.name} — declined.`);
        showToast(`${lender.name} turned down your loan request.`);
        openPersonModal(lender);
        return;
    }

    state.cash += cleanAmt;
    state.personalLoans.push({
        id: `loan_${state.age}_${randInt(1000, 9999)}`,
        lenderId: lender.id,
        lenderName: lender.name,
        lenderRole: lender.role,
        tierLabel: 'Personal',
        principal: cleanAmt,
        remaining: cleanAmt,
        agreedYears: cleanYears,
        yearsElapsed: 0,
        overdueYears: 0,
        backendRel: lender.rel,
        status: 'active'
    });
    modRelationship(lender, 4, { activityKey: 'loan_approved' });
    addLog(`Approved for a 0%-interest loan of ${fmtMoney(cleanAmt)} from ${lender.name} (${cleanYears}-yr term).`);
    showToast(`Borrowed ${fmtMoney(cleanAmt)} (0% APR, ${cleanYears} yrs)!`);
    renderAll();
    openPersonModal(lender);
}

function repayPersonalLoan(loanId, amt) {
    const loans = ensureLoansState(state);
    const loan = loans.find(l => l.id === loanId && l.status === 'active');
    if (!loan) return;
    const pay = Math.min(state.cash, loan.remaining, amt);
    if (pay <= 0) { showToast('Not enough cash to repay.'); return; }

    state.cash -= pay;
    loan.remaining = Math.max(0, loan.remaining - pay);
    const lender = findPersonById(loan.lenderId);

    if (loan.remaining === 0) {
        loan.status = 'paid';
        const graceLimit = Math.ceil(loan.agreedYears * 1.75);
        if (loan.yearsElapsed > loan.agreedYears && loan.yearsElapsed <= graceLimit) {
            const boost = randInt(25, 45);
            loan.backendRel = Math.min(100, (loan.backendRel ?? 50) + boost);
            if (lender) {
                lender.rel = clamp(Math.max(lender.rel, loan.backendRel), 0, 100);
                addLog(`Paid off ${fmtMoney(loan.principal)} loan to ${loan.lenderName} inside 75% grace window (+${boost}% recovery boost)!`);
                showToast(`Loan cleared in grace window! +${boost}% rel boost`);
            }
        } else if (lender) {
            modRelationship(lender, 8, { activityKey: 'loan_repaid' });
            addLog(`Paid off ${fmtMoney(loan.principal)} loan to ${loan.lenderName} in full!`);
            showToast('Loan paid off in full!');
        }
    } else {
        addLog(`Repaid ${fmtMoney(pay)} toward ${loan.lenderName} loan (${fmtMoney(loan.remaining)} left).`);
        showToast(`Repaid ${fmtMoney(pay)}`);
    }
    renderAll();
}

function processAnnualLoansOnAgeUp() {
    const active = ensureLoansState(state).filter(l => l.status === 'active');
    if (!active.length) return;

    const reminders = [];
    active.forEach(loan => {
        loan.yearsElapsed = (loan.yearsElapsed || 0) + 1;
        const lender = findPersonById(loan.lenderId);

        if (loan.yearsElapsed <= loan.agreedYears) {
            const yrsLeft = loan.agreedYears - loan.yearsElapsed;
            const lines = [
                `"Hey ${state.name}, just checking in casually — ${fmtMoney(loan.remaining)} left on that ${loan.agreedYears}-yr plan (${yrsLeft} yr${yrsLeft === 1 ? '' : 's'} to go). No rush!"`,
                `"Friendly coffee check-in! Still tracking on the ${fmtMoney(loan.remaining)} balance? Hope life's treating you well."`
            ];
            reminders.push({
                heading: `${loan.lenderName} (${loan.tierLabel} Loan)`,
                sub: `Remaining: ${fmtMoney(loan.remaining)} • Yr ${loan.yearsElapsed}/${loan.agreedYears}`,
                msg: lines[loan.yearsElapsed % lines.length],
                tone: 'friendly'
            });
        } else {
            loan.overdueYears = (loan.overdueYears || 0) + 1;
            const graceLimit = Math.ceil(loan.agreedYears * 1.75);
            const inGrace = loan.yearsElapsed <= graceLimit;
            const penalty = Math.min(35, 16 + loan.overdueYears * 6);
            loan.backendRel = Math.max(-100, (loan.backendRel ?? (lender ? lender.rel : 50)) - penalty);
            if (lender) lender.rel = clamp(loan.backendRel, 0, 100);
            const angryLines = [
                `"Seriously, ${state.name}?! That loan was due ${loan.overdueYears} yr${loan.overdueYears === 1 ? '' : 's'} ago (${fmtMoney(loan.remaining)} still owed)!"`,
                `"I'm losing my patience! You owe ${fmtMoney(loan.remaining)} past due — clear it within the grace window before it's permanent!"`
            ];
            reminders.push({
                heading: `OVERDUE: ${loan.lenderName}`,
                sub: `${fmtMoney(loan.remaining)} owed • Backend Rel: ${loan.backendRel} • ${inGrace ? `Grace open (Yr ${loan.yearsElapsed}/${graceLimit})` : 'Past grace window'}`,
                msg: angryLines[loan.overdueYears % angryLines.length],
                tone: 'angry'
            });
            addLog(`Overdue loan with ${loan.lenderName}: ${fmtMoney(loan.remaining)} unpaid (backend rel ${loan.backendRel}).`);
        }
    });

    if (reminders.length && typeof openLoanReminderModal === 'function') {
        openLoanReminderModal(reminders);
    }
}
