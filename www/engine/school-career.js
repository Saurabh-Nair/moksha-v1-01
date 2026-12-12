function getSchoolTierOptions(targetStage) {
    const c = state.city;
    const stageWord = targetStage === 'elementary' ? 'Elementary' : (targetStage === 'middle' ? 'Middle School' : 'High School');
    const baseTuition = localCost(targetStage === 'elementary' ? 600 : (targetStage === 'middle' ? 950 : 1400));
    const prepTuition = Math.round(baseTuition * 2.2);

    return [
        { tier: "public", badge: "FREE", badgeClass: "bg-neonemerald/15 border-neonemerald/40 text-neonemerald", name: `${c} Public ${stageWord}`, desc: "Tuition-free local school • Balanced academics & social life", tuition: 0, bribeCost: 0, smartGain: 6, happyGain: 5, minSmart: 0 },
        { tier: "private", badge: `Tuition ${fmtMoney(baseTuition)}`, badgeClass: "bg-neoncyan/15 border-neoncyan/40 text-neoncyan", name: `${c} Private ${stageWord}`, desc: "Smaller classes & strong support • Scholarship eligible at Smart ≥ 60%", tuition: baseTuition, bribeCost: Math.round(baseTuition * 1.4), smartGain: 9, happyGain: 7, minSmart: 60 },
        { tier: "prep", badge: `Elite ${fmtMoney(prepTuition)}`, badgeClass: "bg-neonpurple/15 border-neonpurple/40 text-neonpurple", name: `${c} Elite Prep Academy`, desc: "Prestigious prep school • Scholarship at Smart ≥ 75% or Parent Bribe", tuition: prepTuition, bribeCost: Math.round(prepTuition * 1.6), smartGain: 14, happyGain: 6, minSmart: 75 }
    ];
}

function enrollInSchoolOption(opt, targetStage, gradLabel, methodLabel) {
    const _prevStage = state.schoolStage; const _prevTier = state.schoolTier;
state.schoolStage = targetStage; state.schoolName = opt.name; state.schoolTier = opt.tier;
if (typeof handleSchoolTransitionRosterAndFaculty === 'function') {
    handleSchoolTransitionRosterAndFaculty(state, _prevStage, _prevTier, targetStage, opt.tier);
}
    state.disciplinaryStanding = "Good Standing";
    state.termIndex = 0;
    state.termsCompleted = (state.termsCompleted || 0) + 1;
    updateGPAForTerm();
    modStat('smart', opt.smartGain); modStat('happy', opt.happyGain);
    addLog(`Graduated ${gradLabel} and entered ${opt.name} (${methodLabel}).`);
    closeSchoolModal(); renderAll(); showToast(`Enrolled: ${opt.name}`);
}

function attemptScholarship(opt, targetStage, gradLabel) {
    const chance = clamp((state.stats.smart - opt.minSmart) * 2 + 45, 15, 95);
    if (state.stats.smart >= opt.minSmart && Math.random() * 100 <= chance) enrollInSchoolOption(opt, targetStage, gradLabel, "Merit Scholarship");
    else { modStat('happy', -4); addLog(`Scholarship application for ${opt.name} was not awarded.`); showToast(`Scholarship missed (Need Smart ${opt.minSmart}%+)`); openSchoolSelectionModal(targetStage, gradLabel); }
}

function attemptParentBribe(opt, targetStage, gradLabel) {
    if (!state.familyTree) { showToast("No parents available."); return; }
    const tierBonus = state.familyTree.tier === 'elite' ? 35 : (state.familyTree.tier === 'upper' ? 15 : -10);
    const relAvg = Math.round((state.familyTree.mom.rel + state.familyTree.dad.rel) / 2);
    const successChance = clamp(45 + tierBonus + (relAvg - 70) * 0.4, 15, 92);
    if (Math.random() * 100 <= successChance) {
        modRelationship(state.familyTree.mom, -4);
        modRelationship(state.familyTree.dad, -4);
        enrollInSchoolOption(opt, targetStage, gradLabel, `Parent Bribe (${fmtMoney(opt.bribeCost)})`);
    } else {
        modRelationship(state.familyTree.mom, -12);
        modRelationship(state.familyTree.dad, -12);
        modStat('happy', -8); addLog(`Parents' bribe attempt for ${opt.name} fell through.`);
        showToast("Bribe failed! Parent rel dropped"); openSchoolSelectionModal(targetStage, gradLabel);
    }
}

function openSchoolSelectionModal(targetStage, gradLabel) {
    const opts = getSchoolTierOptions(targetStage);
    document.getElementById('sm-pill').textContent = `${gradLabel} → Next School`;
    document.getElementById('sm-title').textContent = `Select ${targetStage === 'elementary' ? 'Elementary' : (targetStage === 'middle' ? 'Middle School' : 'High School')}`;
    document.getElementById('sm-subtitle').textContent = `Smart: ${state.stats.smart}% • Cash: ${fmtMoney(state.cash)} • Family Tier: ${(state.familyTree?.tier || 'working').toUpperCase()}`;

    const box = document.getElementById('sm-options');
    box.innerHTML = '';
    opts.forEach(o => {
        const wrap = document.createElement('div');
        wrap.className = "p-3 rounded-2xl bg-appbg border border-slate-800 space-y-2";
        const canPay = state.cash >= o.tuition;
        const actionButtons = o.tuition === 0
            ? [`<button type="button" id="enroll-${o.tier}" class="px-3 py-1.5 rounded-xl bg-neonemerald/20 hover:bg-neonemerald/30 border border-neonemerald/40 text-[11px] font-bold text-neonemerald">Enroll Free</button>`]
            : [
                `<button type="button" id="enroll-${o.tier}" ${!canPay ? 'disabled' : ''} class="px-2.5 py-1.5 rounded-xl text-[11px] font-bold border ${canPay ? 'bg-neoncyan/15 hover:bg-neoncyan/25 border-neoncyan/40 text-neoncyan' : 'bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed'}">Pay ${fmtMoney(o.tuition)}</button>`,
                `<button type="button" id="schol-${o.tier}" class="px-2.5 py-1.5 rounded-xl bg-neonamber/15 hover:bg-neonamber/25 border border-neonamber/40 text-[11px] font-bold text-neonamber">Scholarship</button>`,
                `<button type="button" id="bribe-${o.tier}" class="px-2.5 py-1.5 rounded-xl bg-neonpink/15 hover:bg-neonpink/25 border border-neonpink/40 text-[11px] font-bold text-neonpink">Parent Bribe</button>`
            ];
        wrap.innerHTML = `<div class="flex items-start justify-between gap-2"><div><div class="font-bold text-xs text-white">${o.name}</div><p class="text-[11px] text-slate-400 mt-0.5">${o.desc}</p></div><span class="px-2 py-0.5 rounded-lg border text-[10px] font-bold shrink-0 ${o.badgeClass}">${o.badge}</span></div><div class="flex flex-wrap gap-1.5 pt-1">${actionButtons.join('')}</div>`;
        const enrollBtn = wrap.querySelector(`#enroll-${o.tier}`);
        if (enrollBtn) enrollBtn.onclick = () => { if (o.tuition > 0) state.cash -= o.tuition; enrollInSchoolOption(o, targetStage, gradLabel, o.tuition > 0 ? "Paid Tuition" : "Public Enrollment"); };
        const scholBtn = wrap.querySelector(`#schol-${o.tier}`);
        if (scholBtn) scholBtn.onclick = () => attemptScholarship(o, targetStage, gradLabel);
        const bribeBtn = wrap.querySelector(`#bribe-${o.tier}`);
        if (bribeBtn) bribeBtn.onclick = () => attemptParentBribe(o, targetStage, gradLabel);
        box.appendChild(wrap);
    });
    document.getElementById('school-modal').classList.remove('hidden');
}

function computeCollegeFunding(course) {
    const baseTuition = localCost(course.tuitionUSD);
    const smartDisc = state.stats.smart >= 70 ? Math.min(60, Math.round((state.stats.smart - 65) * 1.8)) : 0;
    const sportDisc = state.stats.athletic >= 70 ? Math.min(65, Math.round((state.stats.athletic - 65) * 1.9)) : 0;
    const totalDisc = Math.min(95, smartDisc + sportDisc);
    const netTuition = Math.max(localCost(150), Math.round(baseTuition * (1 - totalDisc / 100)));

    const incUSD = state.familyTree?.parentsIncomeUSD || 75000;
    const savUSD = state.familyTree?.parentsSavingsUSD || 40000;
    const wealthBase = 0.55 * Math.min(1, incUSD / 180000) + 0.45 * Math.min(1, savUSD / 160000);
    const smartWeight = ((state.stats.smart - 50) / 100) * 0.12;
    const sportWeight = ((state.stats.athletic - 50) / 100) * 0.08;
    const parentPayChance = clamp(Math.round((wealthBase * 0.85 + smartWeight + sportWeight) * 100), 8, 95);

    const canDraft = state.stats.athletic >= 75;
    const draftChance = canDraft ? clamp(Math.round(((state.stats.athletic - 70) / 30) * 65), 10, 65) : 0;

    return { baseTuition, smartDisc, sportDisc, totalDisc, netTuition, parentPayChance, canDraft, draftChance };
}

function openPostHighSchoolModal() {
    state.graduatedHS = true;
    document.getElementById('sm-pill').textContent = "College, Scholarships, Draft & Career";
    document.getElementById('sm-title').textContent = "Choose Course & Funding Path";
    document.getElementById('sm-subtitle').textContent = `Smart ${state.stats.smart}% • Athletic ${state.stats.athletic}% • Cash ${fmtMoney(state.cash)} • Debt ${fmtMoney(state.debt || 0)}`;

    const box = document.getElementById('sm-options');
    box.innerHTML = '';

    SPECIALIZED_COURSES.forEach(course => {
        const fund = computeCollegeFunding(course);
        const wrap = document.createElement('div');
        wrap.className = "p-3 rounded-2xl bg-appbg border border-slate-800 space-y-2";
        wrap.innerHTML = `
            <div class="flex items-start justify-between gap-2">
                <div>
                    <div class="font-bold text-xs text-white">${course.name} <span class="text-neonpurple font-mono-num">(${course.duration} yrs)</span></div>
                    <p class="text-[10px] text-slate-400 mt-0.5">${course.desc}</p>
                    <p class="text-[10px] text-neoncyan mt-0.5">Aid: Smart -${fund.smartDisc}% • Sports -${fund.sportDisc}% → Net ${fmtMoney(fund.netTuition)}</p>
                </div>
                <span class="px-2 py-0.5 rounded bg-neoncyan/10 border border-neoncyan/30 text-[10px] font-mono-num font-bold text-neoncyan shrink-0">${fmtMoney(fund.netTuition)}</span>
            </div>
            <div class="flex flex-wrap gap-1.5 pt-1">
                <button type="button" class="btn-pay-self px-2.5 py-1.5 rounded-xl bg-neonemerald/15 hover:bg-neonemerald/25 border border-neonemerald/40 text-[10px] font-bold text-neonemerald">Pay Cash (${fmtMoney(fund.netTuition)})</button>
                <button type="button" class="btn-ask-parents px-2.5 py-1.5 rounded-xl bg-neoncyan/15 hover:bg-neoncyan/25 border border-neoncyan/40 text-[10px] font-bold text-neoncyan">Ask Parents (${fund.parentPayChance}%)</button>
                <button type="button" class="btn-bank-loan px-2.5 py-1.5 rounded-xl bg-neonamber/15 hover:bg-neonamber/25 border border-neonamber/40 text-[10px] font-bold text-neonamber">Bank Loan</button>
                ${fund.canDraft ? `<button type="button" class="btn-sports-draft px-2.5 py-1.5 rounded-xl bg-neonpink/15 hover:bg-neonpink/25 border border-neonpink/40 text-[10px] font-bold text-neonpink">Sports Draft (${fund.draftChance}%)</button>` : ''}
            </div>
        `;

        const enrollCourse = (label) => {
            const _prevStageC = state.schoolStage;
            const _prevTierC = state.schoolTier;
            state.schoolStage = "higher_ed";
            state.schoolTier = course.id;
            if (typeof handleSchoolTransitionRosterAndFaculty === 'function') {
                handleSchoolTransitionRosterAndFaculty(state, _prevStageC, _prevTierC, 'higher_ed', course.id);
            }
            state.courseName = course.name;
            state.courseYearsLeft = course.duration;
            state.disciplinaryStanding = "Good Standing";
            state.termIndex = 0;
            state.targetSalaryUSD = course.salaryUSD;
            state.targetSmartGain = course.smartGain;
            updateGPAForTerm();
            modStat('smart', 6);
            addLog(`Enrolled in ${course.name} (${course.duration} yrs) via ${label}.`);
            closeSchoolModal();
            renderAll();
            showToast(`Enrolled: ${course.name}`);
        };

        const paySelfBtn = wrap.querySelector('.btn-pay-self');
        if (state.cash < fund.netTuition) {
            paySelfBtn.disabled = true;
            paySelfBtn.className = "px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-[10px] font-bold text-slate-500 cursor-not-allowed";
        } else {
            paySelfBtn.onclick = () => { state.cash -= fund.netTuition; enrollCourse(`Cash (${fmtMoney(fund.netTuition)})`); };
        }

        wrap.querySelector('.btn-ask-parents').onclick = () => {
            if (Math.random() * 100 <= fund.parentPayChance) {
                enrollCourse(`Parents Funded (${fund.parentPayChance}% odds)`);
            } else {
                if (state.familyTree) {
                    modRelationship(state.familyTree.mom, -5);
                    modRelationship(state.familyTree.dad, -5);
                }
                addLog(`Parents could not cover ${course.name} (${fund.parentPayChance}% odds).`);
                showToast("Parents couldn't fund it");
            }
        };

        wrap.querySelector('.btn-bank-loan').onclick = () => {
            state.debt = (state.debt || 0) + fund.netTuition;
            enrollCourse(`Bank Loan (+${fmtMoney(fund.netTuition)} debt)`);
        };

        const draftBtn = wrap.querySelector('.btn-sports-draft');
        if (draftBtn) {
            draftBtn.onclick = () => {
                if (Math.random() * 100 <= fund.draftChance) {
                    const bonus = localCost(45000);
                    state.cash += bonus;
                    state.isEmployed = true;
                    state.jobTitle = "Pro Rookie Athlete";
                    state.salary = localCost(120000);
                    state.schoolStage = "working";
                    state.termIndex = 0;
                    addLog(`Drafted into the pros! Signed ${fmtMoney(bonus)} bonus & ${fmtMoney(state.salary)}/yr contract.`);
                    closeSchoolModal();
                    renderAll();
                    showToast("Drafted Pro Athlete!");
                } else {
                    addLog(`Went undrafted (${fund.draftChance}% chance). College option still open.`);
                    showToast("Not drafted this round");
                }
            };
        }

        box.appendChild(wrap);
    });

    const workBtn = document.createElement('button');
    workBtn.type = "button";
    workBtn.className = "w-full p-3 rounded-2xl bg-appbg hover:bg-surface border border-neonemerald/40 text-left transition flex items-center justify-between gap-2";
    workBtn.innerHTML = `<div><div class="font-bold text-xs text-neonemerald">Start Working</div><p class="text-[11px] text-slate-400 mt-0.5">Unlock Workplace & earn an immediate salary</p></div><span class="px-2 py-1 rounded-lg bg-neonemerald/15 text-[10px] font-bold text-neonemerald shrink-0">Career</span>`;
    workBtn.onclick = () => {
        state.schoolStage = "working"; state.courseName = null; state.courseYearsLeft = 0; state.termIndex = 0;
        state.isEmployed = true; state.jobTitle = "Entry-Level Associate"; state.salary = localCost(34000);
        addLog(`Started working as an ${state.jobTitle} (${fmtMoney(state.salary)}/yr).`);
        closeSchoolModal(); renderAll(); showToast("Started working!");
    };
    box.appendChild(workBtn);

    const nothingBtn = document.createElement('button');
    nothingBtn.type = "button";
    nothingBtn.className = "w-full p-3 rounded-2xl bg-appbg hover:bg-surface border border-slate-700 text-left transition flex items-center justify-between gap-2";
    nothingBtn.innerHTML = `<div><div class="font-bold text-xs text-slate-200">Do Nothing</div><p class="text-[11px] text-slate-400 mt-0.5">Take a break; enroll in a course or take a job later</p></div><span class="px-2 py-1 rounded-lg bg-slate-800 text-[10px] font-bold text-slate-300 shrink-0">Chill</span>`;
    nothingBtn.onclick = () => {
        state.schoolStage = "nothing"; state.courseName = null; state.courseYearsLeft = 0; state.termIndex = 0;
        state.isEmployed = false; state.jobTitle = null; state.salary = 0;
        modStat('happy', 6); addLog("Decided to take a break.");
        closeSchoolModal(); renderAll(); showToast("Doing nothing for now");
    };
    box.appendChild(nothingBtn);
    document.getElementById('school-modal').classList.remove('hidden');
}

function closeSchoolModal() { document.getElementById('school-modal').classList.add('hidden'); }

function processSchoolProgression() {
    if (state.age >= 5 && state.schoolStage === 'early_childhood') { openSchoolSelectionModal('elementary', 'Early Childhood'); return true; }
    if (state.age >= 11 && state.schoolStage === 'elementary') { openSchoolSelectionModal('middle', 'Elementary School'); return true; }
    if (state.age >= 14 && state.schoolStage === 'middle') { openSchoolSelectionModal('high_school', 'Middle School'); return true; }
    if (state.age >= 18 && !state.postHsOffered && !state.isEmployed && (state.schoolStage === 'high_school' || state.schoolStage === 'post_hs_choice')) {
        state.postHsOffered = true;
        state.pendingPlansChoice = true;
        return false;
    }
    if (state.schoolStage === 'higher_ed') {
        state.courseYearsLeft = (state.courseYearsLeft || 1) - 1;
        modStat('smart', state.targetSmartGain || 10);
        if (state.courseYearsLeft <= 0) {
            const gradSalary = localCost(state.targetSalaryUSD || 72000);
            const finishedCourse = state.courseName || "Degree";
            state.schoolStage = 'working'; state.courseName = null; state.courseYearsLeft = 0; state.termIndex = 0;
            state.isEmployed = true; state.jobTitle = `${finishedCourse} Graduate`; state.salary = gradSalary;
            addLog(`Graduated with ${finishedCourse}! Started career earning ${fmtMoney(gradSalary)}/yr.`);
            showToast(`Graduated! ${fmtMoney(gradSalary)}/yr`);
        } else {
            addLog(`Completed a year of ${state.courseName} (${state.courseYearsLeft} yr${state.courseYearsLeft > 1 ? 's' : ''} left).`);
        }
    }
    return false;
}
