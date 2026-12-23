function triggerDeath(reason) {
    if (state.isDead || state.archived) return;
    if (typeof applyDeathRites === 'function') applyDeathRites(state);
    state.isDead = true;
    state.stats.health = 0;
    addLog(`Passed away at Age ${state.age} (${reason}).`);
    if (typeof archiveLifeToCemetery === 'function') archiveLifeToCemetery(state, reason);
    renderAll();

    document.getElementById('death-portrait').innerHTML = buildCharacterSVG(state.appearance, state.age, state.stats.looks, 0);
    document.getElementById('death-name').textContent = state.name;
    document.getElementById('death-cause').textContent = `${reason} • Age ${state.age}`;
    document.getElementById('death-age').textContent = `${state.age} yrs`;
    document.getElementById('death-nw').textContent = fmtMoney(getNetWorth());
    document.getElementById('death-role').textContent = state.jobTitle || getEducationLabel();
    document.getElementById('death-modal').classList.remove('hidden');
}

function checkMortalityAfterYear() {
    if (state.isDead) return true;
    if (state.stats.health <= 0) { triggerDeath("Poor Health"); return true; }
    if (state.stats.health <= 12 && Math.random() < 0.45) { triggerDeath("Critical Health Failure"); return true; }
    if (state.age >= MAX_AGE_CAP) { triggerDeath("Reached Maximum Lifespan (125)"); return true; }

    if (state.age >= 70) {
        const ageSpan = Math.max(1, MAX_AGE_CAP - 70);
        const progress = (state.age - 70) / ageSpan;
        let baseChance = Math.pow(progress, 2.35) * 0.65;
        if (state.age > 90) baseChance += (state.age - 90) * 0.022;
        if (state.age > 100 && state.stats.health < 85) baseChance += 0.35;
        const healthFactor = state.stats.health >= 85 ? 0.45 : (state.stats.health < 45 ? 1.65 : 1.0);
        if (Math.random() < Math.min(0.96, baseChance * healthFactor)) {
            triggerDeath(state.age >= 90 ? "Advanced Old Age" : "Old Age");
            return true;
        }
    }
    return false;
}

function primaryAdvanceAction() {
    if (state.isDead) { showToast("This life has ended. Start a New Life!"); return; }
    if (!isSemesterModeActive()) {
        ageUpFullYear();
        return;
    }

    const tIdx = state.termIndex || 0;
    const tName = getCurrentTermName();
    state.termsCompleted = (state.termsCompleted || 0) + 1;
    if (typeof nudgeCharacter === 'function') {
        nudgeCharacter('knowledge', tIdx === 3 ? 1 : 2);
        nudgeCharacter('cheer', tIdx === 3 ? 2 : 1);
    } else {
        modStat('smart', tIdx === 3 ? 1 : 2);
        modStat('happy', tIdx === 3 ? 2 : 1);
    }
    if (typeof tickStress === 'function') tickStress(state, 2);
    updateGPAForTerm();
    const gradeInfo = getFormattedGradeInfo(state);

    if (tIdx < 3) {
        state.termIndex = tIdx + 1;
        addLog(`Completed ${tName} (${state.schoolName || state.courseName || 'School'}) • ${gradeInfo.text}.`);
        showToast(`${tName} complete! ${gradeInfo.text}`);
        if (typeof tickNpcsOnSemUp === 'function') tickNpcsOnSemUp(state);
        renderAll();
    } else {
        state.termIndex = 0;
        addLog(`Finished ${tName} break! Advancing a full year...`);
        ageUpFullYear();
    }
}

const BITLIFE_CORE_LOOP = {
    getLifePhase(age, s = state) {
        if (age <= 4) return "Early Childhood";
        if (age <= 11) return "Elementary School";
        if (age <= 13) return "Middle School";
        if (age <= 17) return "High School";
        if (s && s.courseName) return `Higher Ed (${s.courseName})`;
        if (age >= 65) return "Senior / Retirement";
        return s && s.isEmployed ? (s.jobTitle || "Working Adult") : "Young / Working Adult";
    },
    stepAnnualNpcAging(s = state) {
        if (!s.familyTree) return;
        const bump = (p) => {
            if (!p) return;
            p.age = (p.age || 0) + 1;
            if (typeof getLifeStageInfo === 'function') {
                p.lifeStage = getLifeStageInfo(p.age).titleCase;
            }
        };
        bump(s.familyTree.mom);
        bump(s.familyTree.dad);
        (s.familyTree.siblings || []).forEach(bump);
        (s.familyTree.maternalGrandparents || []).forEach(bump);
        (s.familyTree.paternalGrandparents || []).forEach(bump);
        (s.familyTree.auntUncleHouseholds || []).forEach(h => {
            (h.members || []).forEach(bump);
            if (h.head) {
                h.subtitle = `${h.side} ${h.head.role && h.head.role.includes('Aunt') ? 'Aunt' : 'Uncle'} • ${Math.max(0, (h.members || []).length - 1)} household members`;
            }
        });
    },
    stepAnnualFinances(s = state) {
        if (s.isEmployed && s.salary > 0) {
            s.cash += s.salary;
            addLog(`Earned annual salary of ${fmtMoney(s.salary)} as ${s.jobTitle || "Employee"}.`);
            const tax = typeof incomeTaxBill === 'function'
                ? incomeTaxBill(s.country, s.city, s.salary)
                : { total: 0, country: 0, state: 0, city: 0, stateName: '' };
            if (tax.total > 0) {
                s.cash -= tax.total;
                const parts = [];
                if (tax.country > 0) parts.push(`country ${fmtMoney(tax.country)}`);
                if (tax.state > 0) parts.push(`${tax.stateName || 'state'} ${fmtMoney(tax.state)}`);
                if (tax.city > 0) parts.push(`${s.city} ${fmtMoney(tax.city)}`);
                const detail = (tax.state > 0 || tax.city > 0) ? ` (${parts.join(', ')})` : '';
                addLog(`Paid ${fmtMoney(tax.total)} in tax${detail}.`);
            }
        }

        const rules = typeof getEconomics === 'function' ? getEconomics() : null;
        const adultAge = rules && rules.adultAge != null ? rules.adultAge : 18;
        if ((s.age || 0) < adultAge) return;

        const life = !s.movedOut ? 'modest' : (s.housingType === 'shelter' ? 'basic' : (s.housingLifestyle || 'comfortable'));
        const bill = typeof housingBill === 'function' ? housingBill(s, life) : null;
        const living = bill ? bill.living : 0;
        if (living <= 0) return;

        if (s.cash >= living) {
            s.cash -= living;
            addLog(`Living costs came to ${fmtMoney(living)}.`);
            return;
        }

        s.cash = 0;
        s._missedBillYear = s.age;
        if (!s.movedOut) addLog(`Couldn't cover ${fmtMoney(living)} in living costs. Your parents covered the rest.`);
        else addLog(`Couldn't cover ${fmtMoney(living)} in living costs.`);
        const dip = rules && typeof rules.shortfallHappy === 'number' ? rules.shortfallHappy : -4;
        if (dip !== 0 && typeof modStat === 'function') modStat('happy', dip, { silentToast: true, bypassCap: true });
    },
    stepAnnualHealthAndMortality(s = state) {
        if (s.stats.health <= 15 && s.age >= 50 && Math.random() < 0.25) {
            triggerDeath("Severe Health Decline");
        }
    }
};

function handleAge18Transition() {
    if (!state.graduatedHS && ['early_childhood', 'elementary', 'middle', 'high_school'].includes(state.schoolStage)) {
        state.graduatedHS = true;
        state.schoolStage = 'post_hs_choice';
        addLog("Graduated High School at Age 18! Time to choose your next path.");
    }
}

function processYearlyHousing() {
    if (!state.movedOut) return;
    if (state.housingType === 'rent') {
        const bill = typeof housingBill === 'function'
            ? housingBill(state, state.housingLifestyle || 'comfortable')
            : { annualRent: 0, monthly: 0 };
        const rentCost = bill.annualRent;
        if (state.cash >= rentCost) {
            state.cash -= rentCost;
            addLog(`Paid ${fmtMoney(rentCost)} rent in ${state.city} (${fmtMoney(bill.monthly)}/mo × 12).`);
        } else {
            state.housingType = 'shelter';
            state.housingLifestyle = null;
            state._missedBillYear = state.age;
            modStat('happy', -4);
            addLog("Couldn't afford rent — moved into a free shelter.");
        }
    } else if (state.housingType === 'shelter') {
        modStat('happy', -3); modStat('health', -2); addLog("Spent the year at a community shelter.");
    }
}

function ageUpFullYear() {
    if (state.isDead) { showToast("This life has ended. Start a New Life!"); return; }
    const nextAge = Math.min(MAX_AGE_CAP, state.age + 1);
    if (nextAge === state.age) { checkMortalityAfterYear(); return; }
    const prevStage = state.schoolStage;
    state.age = nextAge;
    state.termIndex = 0;
    resetYearlyMetricCapsForNewYear(state);

    const pa = ensureParentAllowanceState(state);
    pa.askedThisYear = false;
    if (pa.cooldownYearsLeft > 0) {
        pa.cooldownYearsLeft = Math.max(0, pa.cooldownYearsLeft - 1);
    }

    const era = resolveLifeEra(state);
    if (typeof refillEnergyForYear === 'function') refillEnergyForYear(state);
    else state.stats.energy = era.energyRecovery;
    if (typeof tickStress === 'function') tickStress(state, 3);
    if (typeof tickChronicStressYears === 'function') tickChronicStressYears(state);
    if (era.fameDecay > 0 || era.fameFloor > 0) {
        state.fame = Math.max(era.fameFloor || 0, (state.fame || 0) - (era.fameDecay || 0));
    }
    if (typeof applySeniorYearDecline === 'function') applySeniorYearDecline(state);

    BITLIFE_CORE_LOOP.stepAnnualNpcAging(state);
    applyAnnualRelationshipDrift(prevStage !== state.schoolStage);
    if (typeof stepMoneyYear === 'function') stepMoneyYear(state);
    else {
        BITLIFE_CORE_LOOP.stepAnnualFinances(state);
        processYearlyHousing();
        if (typeof chargeOwnedAssets === 'function') chargeOwnedAssets(state);
    }

    if (isInActiveSchool()) {
        updateGPAForTerm();
    }

    addLog(`Turned ${state.age} (${BITLIFE_CORE_LOOP.getLifePhase(state.age, state)} • ${era.titleCase}).`);

    if (typeof applyCharacterBars === 'function') applyCharacterBars(state);
    if (checkMortalityAfterYear()) return;
    if (state.age >= 18) handleAge18Transition();
    if (!state.isDead && typeof runPostAnnualYearTick === 'function') {
        runPostAnnualYearTick(state, { tryButterflyEvent: false });
    }
    if (state.isDead) return;
    const openedSchoolChoice = processSchoolProgression();
    if (typeof processJobSearch === 'function') processJobSearch(state);
    if (typeof processParentMoveOut === 'function') processParentMoveOut(state);
    renderAll();

    if (typeof revealYearPrompt === 'function') revealYearPrompt(state, openedSchoolChoice);
    else if (!openedSchoolChoice && EARLY_ERA_DILEMMAS[state.age]) openEarlyEraDilemmaModal(state.age);
}

function ageDown() {
    if (state.age <= 0) { showToast("Already at Age 0"); return; }
    state.isDead = false;
    state.age -= 1;
    state.termIndex = 0;
    state.stats.energy = 100;
    if (state.age < 18) { state.movedOut = false; state.housingType = 'parents'; state.parentPressure = 0; }
    addLog(`Rewound to Age ${state.age}.`);
    renderAll();
    showToast(`Rewound to Age ${state.age}`);
}

function modStatLegacyUnused(stat, delta) {
    state.stats[stat] = clamp((state.stats[stat] || 0) + delta);
}

function getNetWorth() {
    if (typeof moneyNetWorth === 'function') return moneyNetWorth(state);
    const assetSum = (state.assets || []).reduce((acc, a) => acc + (a.value || 0), 0);
    const loanSum = (state.personalLoans || []).reduce((acc, loan) => {
        if (!loan || loan.status !== 'active') return acc;
        return acc + (loan.remaining || 0);
    }, 0);
    return state.cash + assetSum - (state.debt || 0) - loanSum;
}

function getEducationLabel() {
    if (state.courseName) return `${state.courseName} (${state.courseYearsLeft}y left)`;
    if (state.schoolName) return state.schoolName;
    if (state.age < 5) return "Early Childhood";
    if (state.graduatedHS) return state.schoolStage === 'nothing' ? "Taking a Break" : "High School Grad";
    return "Pre-School";
}

function addLog(text, thought) {
    const entry = { age: state.age, text };
    if (thought) entry.thought = thought;
    state.logs.unshift(entry);
    if (state.logs.length > 80) state.logs.pop();
    if (typeof renderLifeFeed === 'function') renderLifeFeed();
}
