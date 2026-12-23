function getAgeBasedAskLabel(s = state) {
    const age = Number(s.age || 0);
    if (age < 19) {
        return "Ask Money";
    }
    if (age <= 29) {
        return "Ask for a Car / Loan";
    }
    return "Ask Major Financial Loan";
}

function getAskParentsMoneyStatus(s = state) {
    const pa = ensureParentAllowanceState(s);
    if (s.age >= 19) {
        return { eligible: false, reason: "Age 19+ uses 3-tier loan / request flow", odds: 0, amount: 0 };
    }
    if (!s.familyTree || (!s.familyTree.mom && !s.familyTree.dad)) {
        return { eligible: false, reason: "No parents available", odds: 0, amount: 0 };
    }
    if (pa.cooldownYearsLeft > 0) {
        return {
            eligible: false,
            reason: `Cooldown: ${pa.cooldownYearsLeft} yr${pa.cooldownYearsLeft === 1 ? '' : 's'} left`,
            odds: 0,
            amount: 0
        };
    }
    if (pa.askedThisYear) {
        return {
            eligible: false,
            reason: "Already asked this year",
            odds: 0,
            amount: 0
        };
    }

    const tier = s.familyTree.tier || 'working';
    const capacityMod = tier === 'elite' ? 18 : (tier === 'upper' ? 6 : -10);
    const baseUSD = tier === 'elite' ? randInt(140, 320) : (tier === 'upper' ? randInt(55, 130) : randInt(15, 45));

    const momRel = s.familyTree.mom ? s.familyTree.mom.rel : 50;
    const dadRel = s.familyTree.dad ? s.familyTree.dad.rel : 50;
    const avgRel = Math.round((momRel + dadRel) / 2);
    const relMod = Math.round((avgRel - 65) * 0.45);
    const generosity = typeof sheetValue === 'function' ? sheetValue(s, 'generosity') : 50;
    const generosityMod = Math.round((generosity - 50) * 0.16);

    let ageMod = 0;
    let ageScale = 1.0;
    if (s.age < 8) {
        ageMod = -24 - (8 - s.age) * 3;
        ageScale = 0.25 + (s.age / 8) * 0.35;
    } else if (s.age < 13) {
        ageMod = -12;
        ageScale = 0.65;
    } else if (s.age < 18) {
        ageMod = -4;
        ageScale = 0.85;
    }

    const streak = pa.consecutiveYears || 0;
    const streakPenalty = streak * 16;

    const odds = clamp(58 + capacityMod + relMod + generosityMod + ageMod - streakPenalty, 5, 92);
    const amount = Math.max(localCost(5), localCost(Math.round(baseUSD * ageScale * (avgRel / 80))));

    return {
        eligible: true,
        reason: `Odds ${odds}% • Streak ${streak}/4 yrs`,
        odds,
        amount,
        avgRel,
        tier
    };
}

function askParentsForMoney(specificParent = null) {
    const st = getAskParentsMoneyStatus(state);
    if (!st.eligible) {
        showToast(st.reason);
        return;
    }

    const pa = ensureParentAllowanceState(state);
    pa.askedThisYear = true;

    const askerLabel = specificParent ? specificParent.name : "your parents";
    const success = typeof karmaSucceeds === 'function' ? karmaSucceeds(st.odds) : Math.random() * 100 <= st.odds;

    if (success) {
        state.cash += st.amount;
        pa.consecutiveYears = (pa.consecutiveYears || 0) + 1;
        pa.lastGrantedYear = state.age;
        modStat('happy', 4);

        if (pa.consecutiveYears >= 3) {
            if (specificParent) modRelationship(specificParent, -3);
            else {
                if (state.familyTree.mom) modRelationship(state.familyTree.mom, -2);
                if (state.familyTree.dad) modRelationship(state.familyTree.dad, -2);
            }
        }

        if (pa.consecutiveYears >= 4) {
            pa.cooldownYearsLeft = 2;
            pa.consecutiveYears = 0;
            addLog(`Asked ${askerLabel} for money (${st.odds}% odds) and received ${fmtMoney(st.amount)} (no repayment expected). Hit 4-year limit — 2-year cooldown started!`);
            showToast(`+${fmtMoney(st.amount)}! 2-yr cooldown starts`);
        } else {
            addLog(`Asked ${askerLabel} for money (${st.odds}% odds) and received ${fmtMoney(st.amount)} (no repayment expected • ${pa.consecutiveYears}/4 consecutive yrs).`);
            showToast(`Got ${fmtMoney(st.amount)} from parents!`);
        }
    } else {
        pa.consecutiveYears = 0;
        modStat('happy', -3);
        if (specificParent) {
            modRelationship(specificParent, -4);
        } else if (state.familyTree) {
            if (state.familyTree.mom) modRelationship(state.familyTree.mom, -3);
            if (state.familyTree.dad) modRelationship(state.familyTree.dad, -3);
        }
        addLog(`Asked ${askerLabel} for money (${st.odds}% odds), but they turned you down.`);
        showToast(`Parents said no (${st.odds}% odds)`);
    }

    renderAll();
}
