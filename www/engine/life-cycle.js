// Frozen orchestrator — see docs/CORE-LOOP.md. Bump CORE_LOOP_VERSION when this contract changes.
const CORE_LOOP_VERSION = '1.7.0';

function beginNewLifeSession(s = state) {
    ensureButterflyState(s);
    ensureMetricTracking(s);
    ensureLoansState(s);
    ensureHospitalState(s);
    ensureParentAllowanceState(s);
    if (typeof ensureMoneyState === 'function') ensureMoneyState(s);
    return s;
}

function applyDeathRites(s = state) {
    const hs = ensureHospitalState(s);
    if (hs.organPledge === 'accepted' && !hs.organExecuted) {
        hs.organExecuted = true;
        addLog('Organ Donation Pledge executed: Your donated organs saved multiple lives.');
    }
    if (hs.eyePledge === 'accepted' && !hs.eyeExecuted) {
        hs.eyeExecuted = true;
        addLog('Eye Donation Pledge executed: Your corneas restored sight to two recipients.');
    }
}

function applySeniorYearDecline(s = state) {
    if (s.age < 65 || s.isDead) return;
    const mods = typeof getLongevityHabitModifiers === 'function'
        ? getLongevityHabitModifiers(s)
        : { post65HealthDeclineMult: 1, post65LooksDeclineMult: 1 };

    const healthRaw = Math.min(6, 2 + Math.floor((s.age - 65) / 10));
    const looksRaw = Math.min(4, 1 + Math.floor((s.age - 65) / 14));
    const healthLoss = Math.max(1, Math.round(healthRaw * (mods.post65HealthDeclineMult || 1)));
    const looksLoss = Math.max(0, Math.round(looksRaw * (mods.post65LooksDeclineMult || 1)));

    if (typeof writeHud === 'function') {
        writeHud('health', -healthLoss, s);
        if (looksLoss > 0) writeHud('looks', -looksLoss, s);
    } else {
        modStat('health', -healthLoss, { silentToast: true });
        if (looksLoss > 0) modStat('looks', -looksLoss, { silentToast: true });
    }
    if (typeof writeProfile === 'function') writeProfile('fitness', -Math.min(3, healthLoss), s);
}

const SUDDEN_FATAL_EVENTS = [
    { name: 'Fatal Accident', minAge: 16, chance: 0.003 },
    { name: 'Massive Heart Attack', minAge: 42, chance: 0.004 }
];

function rollSuddenFatalEvent(s = state) {
    if (s.isDead) return false;
    for (const ev of SUDDEN_FATAL_EVENTS) {
        if ((s.age || 0) < ev.minAge) continue;
        let chance = ev.chance;
        if (ev.name === 'Massive Heart Attack' && (s.stats?.health || 100) < 40) chance += 0.004;
        if ((s.age || 0) >= 75) chance += 0.008;
        if (Math.random() < chance) {
            triggerDeath(ev.name);
            return true;
        }
    }
    return false;
}

function pickWeightedDisease(pool) {
    const total = pool.reduce((sum, d) => sum + (d.weight || 1), 0);
    let roll = Math.random() * total;
    for (const d of pool) {
        roll -= d.weight || 1;
        if (roll <= 0) return d;
    }
    return pool[pool.length - 1];
}

function processHospitalAnnualTick(s = state) {
    if (s.isDead) return;
    const hs = ensureHospitalState(s);
    hs.psychSessionsThisYear = 0;
    hs.psychLastYear = s.age;
    s.wantDoctorPrompt = false;

    if (rollSuddenFatalEvent(s)) return;

    const catalog = typeof DISEASE_CATALOG !== 'undefined' ? DISEASE_CATALOG : [];

    hs.diseases = hs.diseases.filter(d => {
        if ((d.course || 'chronic') === 'mild' && (d.yearsHad || 0) >= 1) {
            addLog(`${d.name} passed on its own.`);
            return false;
        }
        return true;
    });

    if (hs.diseases.length) {
        let mildDmg = 0;
        let chronicDmg = 0;
        let seriousDmg = 0;
        const notes = [];
        hs.diseases.forEach(d => {
            const course = d.course || 'chronic';
            const dmg = d.annualDamage || 0;
            if (course === 'mild') {
                mildDmg += dmg;
                notes.push(d.name);
            } else if (course === 'serious') {
                seriousDmg += dmg;
                notes.push(d.name);
            } else {
                chronicDmg += dmg;
                notes.push(d.name);
            }
            d.yearsHad = (d.yearsHad || 0) + 1;
        });
        const totalDmg = mildDmg + chronicDmg + seriousDmg;
        if (typeof applyCharacterBars === 'function') applyCharacterBars(s);
        if (totalDmg > 0) {
            addLog(`${notes.join(', ')} weighed on health this year.`);
            if ((s.stats.health || 0) <= 0 && seriousDmg > 0) {
                const killer = hs.diseases.find(d => (d.course || '') === 'serious') || hs.diseases[0];
                triggerDeath(killer ? killer.name : 'Severe Illness');
                return;
            }
        }
    }

    const mildCount = hs.diseases.filter(d => (d.course || '') === 'mild').length;
    const lastingCount = hs.diseases.length - mildCount;
    if (s.age >= 4 && mildCount < 1 && lastingCount < 2 && catalog.length) {
        const longevityMult = typeof getLongevityHabitModifiers === 'function'
            ? getLongevityHabitModifiers(s).illnessChanceMult
            : 1;
        let baseRisk = s.age >= 50 ? 0.12 : 0.08;
        const fitness = typeof sheetValue === 'function' ? sheetValue(s, 'fitness') : ((s.stats && s.stats.athletic) || 50);
        const chronicYears = (s.character && s.character.chronicStressYears) || 0;
        if (fitness < 40) baseRisk *= 1.35;
        if (chronicYears >= 2) baseRisk *= 1.40;
        const illnessChance = Math.round(baseRisk * longevityMult * 100);
        const caughtIll = typeof karmaSucceeds === 'function'
            ? !karmaSucceeds(100 - illnessChance, s)
            : Math.random() < baseRisk * longevityMult;
        if (caughtIll) {
            const existingIds = new Set(hs.diseases.map(d => d.id));
            const pool = catalog.filter(d => !existingIds.has(d.id) && s.age >= (d.minAge || 0));
            if (pool.length) {
                const picked = pickWeightedDisease(pool);
                const course = picked.course || 'chronic';
                hs.diseases.push({ ...picked, detected: true, foundAge: s.age, yearsHad: 1, treated: false });
                if (typeof applyCharacterBars === 'function') applyCharacterBars(s);
                if (!s.pendingSymptomId) s.pendingSymptomId = picked.id;
                if (course === 'mild') {
                    addLog(`You came down with ${picked.name}. It should pass without a doctor.`);
                } else if (course === 'serious') {
                    addLog(`${picked.name} settled in. See a doctor, or it keeps costing health.`);
                    if ((s.stats.health || 0) <= 0) {
                        triggerDeath(picked.name);
                        return;
                    }
                } else {
                    addLog(`${picked.name} will linger until a doctor treats it.`);
                }
            }
        }
    }
}

function pickStarterJob(s = state) {
    const jobs = (typeof getJobCatalog === 'function' ? getJobCatalog() : []).slice()
        .sort((a, b) => (a.salaryUSD || 0) - (b.salaryUSD || 0));
    if (!jobs.length) return null;
    return jobs.find(j => j.collar === 'blue' && playerMeetsJob(j, s))
        || jobs.find(j => playerMeetsJob(j, s))
        || jobs.find(j => (s.age || 0) >= (j.minAge || 0))
        || jobs[0];
}

function processJobSearch(s = state) {
    s.wantJobPrompt = false;
    if (s.isDead) return;
    if (s.isEmployed) {
        s.jobSearch = null;
        return;
    }
    if ((s.age || 0) < 18 || (typeof isInActiveSchool === 'function' && isInActiveSchool())) return;

    if (!s.jobSearch) s.jobSearch = { startAge: s.age, pushYears: randInt(3, 5) };
    const hireAt = s.jobSearch.startAge <= 21 ? 21 : s.jobSearch.startAge + s.jobSearch.pushYears;
    if (s.age >= hireAt) {
        const job = pickStarterJob(s);
        if (job && typeof hireForJob === 'function') {
            hireForJob(job, s);
            addLog(`The job search ran out at ${s.age}. You took the open ${job.title} role.`);
            s.jobSearch = null;
        }
        return;
    }
}

function processParentMoveOut(s = state) {
    s.wantHousingPrompt = null;
    if (s.isDead || s.movedOut || !s.isEmployed || (s.age || 0) < 18) return;
    if (!s.housingPush) s.housingPush = { startAge: s.age, pushYears: randInt(2, 3) };
    const deadline = Math.min(28, s.housingPush.startAge + s.housingPush.pushYears);
    if (s.age < deadline || s.housingPromptShown) {
        if (s.age > s.housingPush.startAge && s.age < deadline && !s.housingMentioned) {
            s.housingMentioned = true;
            addLog(`Your parents mention moving out. You have until ${deadline}.`);
        }
        return;
    }
    s.wantHousingPrompt = { due: true, deadline };
}

function openPlansChoice(s = state) {
    const dad = s.familyTree && s.familyTree.dad;
    const friend = (s.friends || [])[0];
    const useFriend = friend && Math.random() < 0.5;
    const speaker = useFriend ? friend.name : (dad ? dad.name : 'Dad');
    const npcLine = useFriend
        ? `${speaker} says he is starting computer engineering. He thinks that is the way to become an AI developer, then asks if you are just going to keep playing football or if you actually have an aim.`
        : `${speaker} looks at you. "What are your plans now that you finished high school?"`;
    const monologue = useFriend
        ? 'This idiot thinks I am an aimless kid who is good for nothing. I will show him. Wait. Have I even thought about it?'
        : 'Looks like Dad wants me to have a goal in life.';
    openChoiceCard({
        pill: 'After high school',
        title: speaker,
        npcLine,
        monologue,
        settle: () => { s.pendingPlansChoice = false; s.postHsOffered = true; },
        choices: [
            {
                id: 'studies',
                label: 'Pursue further studies',
                detail: 'Opens the course list',
                weight: (st) => st.smart * 2 + st.health * 0.4,
                run: () => { if (typeof openPostHighSchoolModal === 'function') openPostHighSchoolModal(); }
            },
            {
                id: 'year_off',
                label: 'Take a year off to figure things out',
                detail: 'No screen. A job still finds you later if you never choose.',
                weight: (st) => st.happy * 1.4 + st.energy * 0.8 + st.looks * 0.3,
                run: () => {
                    s.tookYearOff = true;
                    addLog('Took a year off to figure out what comes next.');
                    showToast('Year off');
                }
            },
            {
                id: 'job',
                label: 'Start finding a job',
                detail: 'Opens the job list',
                weight: (st) => st.energy * 1.3 + (100 - st.happy) * 0.4 + 15,
                run: () => { if (typeof openLocationModal === 'function') openLocationModal('work', 'actions'); }
            }
        ]
    });
}

function openSymptomChoice(s = state, disease) {
    const course = disease.course || 'chronic';
    const mild = course === 'mild';
    openChoiceCard({
        pill: mild ? 'You feel off' : 'Health',
        title: disease.name,
        settle: () => { s.pendingSymptomId = null; },
        npcLine: mild
            ? 'You sneezed and saw green phlegm on your hand. What now?'
            : `This does not feel like a cold. ${disease.name} is still there.`,
        monologue: mild
            ? 'It might be nothing. It might not be.'
            : 'If I ignore this, it is not going to walk off by itself.',
        choices: [
            {
                id: 'doctor',
                label: 'See a doctor',
                detail: 'Opens the doctor page',
                weight: (st) => (100 - st.health) * 2 + st.smart,
                run: () => {
                    if (typeof openLocationModal === 'function') openLocationModal('hospital', 'actions');
                    if (typeof openHospitalDoctorsSubmenu === 'function') openHospitalDoctorsSubmenu();
                }
            },
            {
                id: 'ignore',
                label: mild ? 'Wipe your hand and not think of this much' : 'Leave it alone',
                detail: mild ? 'A fever or cold still passes on its own' : 'It keeps costing a little health each year',
                weight: (st) => st.health * 1.6 + st.happy * 0.5,
                run: () => {
                    addLog(mild ? `Ignored ${disease.name}.` : `Left ${disease.name} untreated.`);
                    showToast('Left it alone');
                }
            }
        ]
    });
}

function openMoveOutChoice(s = state, deadline) {
    const parent = (s.familyTree && s.familyTree.dad && s.familyTree.dad.name) || 'Dad';
    openChoiceCard({
        pill: 'Move out',
        title: parent,
        npcLine: `${parent} says it is time. You need your own place by ${deadline}.`,
        monologue: 'They are not asking anymore.',
        settle: () => { s.wantHousingPrompt = null; s.housingPromptShown = true; },
        choices: [
            {
                id: 'look',
                label: 'Look for a place',
                detail: 'Opens rent, buy, or shelter',
                weight: (st) => st.smart + st.energy,
                run: () => {
                    if (typeof openHousingModal === 'function') {
                        openHousingModal('Find Your Own Place', `Your parents need you out by ${deadline}.`);
                    }
                }
            },
            {
                id: 'shelter',
                label: 'Go to a shelter for now',
                detail: 'Free, and it wears on you',
                weight: (st) => (100 - st.happy) + (100 - st.smart) * 0.3,
                run: () => {
                    s.movedOut = true;
                    s.housingType = 'shelter';
                    addLog('Moved into a free community shelter.');
                    showToast('Housing: Shelter');
                    if (typeof renderAll === 'function') renderAll();
                }
            }
        ]
    });
}

function revealYearPrompt(s = state, openedSchool = false) {
    if (s.isDead || openedSchool) return;
    if (s.pendingPlansChoice && typeof openChoiceCard === 'function') {
        s.pendingPlansChoice = false;
        openPlansChoice(s);
        return;
    }
    if (s.pendingSymptomId && typeof openChoiceCard === 'function') {
        const disease = (s.hospitalState && s.hospitalState.diseases || []).find(d => d.id === s.pendingSymptomId);
        s.pendingSymptomId = null;
        if (disease) {
            openSymptomChoice(s, disease);
            return;
        }
    }
    if (s.wantHousingPrompt && typeof openChoiceCard === 'function') {
        s.housingPromptShown = true;
        const deadline = s.wantHousingPrompt.deadline;
        s.wantHousingPrompt = null;
        openMoveOutChoice(s, deadline);
        return;
    }
    if (typeof EARLY_ERA_DILEMMAS !== 'undefined' && EARLY_ERA_DILEMMAS[s.age]) {
        openEarlyEraDilemmaModal(s.age);
        return;
    }
    if (typeof selectDeterministicEvent === 'function' && typeof openButterflyEventModal === 'function') {
        const ev = selectDeterministicEvent(s);
        if (ev) openButterflyEventModal(ev);
    }
}

/**
 * Runs once per full year after core age-up logic (school, mortality gates, etc.).
 * options.tryButterflyEvent — show a story modal when an event is selected (default true).
 */
function runPostAnnualYearTick(s = state, options = {}) {
    if (s.isDead) return;

    const tryButterfly = options.tryButterflyEvent !== false;

    if (typeof churnClassmatesForNewYear === 'function') churnClassmatesForNewYear(s);
    if (typeof churnCoworkersForNewYear === 'function') churnCoworkersForNewYear(s);
    if (typeof processAnnualLoansOnAgeUp === 'function') processAnnualLoansOnAgeUp();

    processHospitalAnnualTick(s);
    if (s.isDead) return;

    if (typeof advanceHabitsOnYearEnd === 'function') advanceHabitsOnYearEnd(s);

    if (typeof BITLIFE_CORE_LOOP !== 'undefined' && BITLIFE_CORE_LOOP.stepAnnualHealthAndMortality) {
        BITLIFE_CORE_LOOP.stepAnnualHealthAndMortality(s);
        if (s.isDead) return;
    }

    if (typeof applyCharacterBars === 'function') applyCharacterBars(s);
    if (typeof tickStress === 'function') tickStress(s, 2);

    if (tryButterfly && typeof selectDeterministicEvent === 'function') {
        const ev = selectDeterministicEvent(s);
        if (ev && !s.isDead && typeof openButterflyEventModal === 'function') {
            openButterflyEventModal(ev);
        }
    }
}