function getSchoolTierOptions(targetStage) {
    const c = state.city;
    const stageWord = targetStage === 'elementary' ? 'Elementary' : (targetStage === 'middle' ? 'Middle School' : 'High School');
    const gate = typeof schoolAdmission === 'function' ? schoolAdmission(state) : null;
    const fees = gate ? gate.fees : { privateMonthly: 0, prepMonthly: 0 };
    return [
        { tier: "public", badge: "FREE", badgeClass: "bg-neonemerald/15 border-neonemerald/40 text-neonemerald", name: `${c} Public ${stageWord}`, desc: "The seat the city pays for.", tuition: 0, smartGain: 6, happyGain: 5, gate },
        { tier: "private", badge: `${fmtMoney(fees.privateMonthly)}/mo`, badgeClass: "bg-neoncyan/15 border-neoncyan/40 text-neoncyan", name: `${c} Private ${stageWord}`, desc: "Smaller classes. Someone still has to cover the month.", tuition: fees.privateMonthly, smartGain: 9, happyGain: 7, gate },
        { tier: "prep", badge: `${fmtMoney(fees.prepMonthly)}/mo`, badgeClass: "bg-neonpurple/15 border-neonpurple/40 text-neonpurple", name: `${c} Elite Prep Academy`, desc: "The name. Someone still has to cover the month.", tuition: fees.prepMonthly, smartGain: 14, happyGain: 6, gate }
    ];
}

function schoolDoorNote(tier, gate) {
    if (!gate) return '';
    const left = fmtMoney(gate.home.leftover);
    if (tier === 'public') return 'Free for you. The household is not billed.';
    if (tier === 'private') {
        const fee = fmtMoney(gate.fees.privateMonthly);
        const pay = gate.privateAfford
            ? `Parents can pay ${fee}/mo. ${left} is left after tax, rent, living, and the kids.`
            : `Parents cannot pay ${fee}/mo. ${left} is left after tax, rent, living, and the kids.`;
        const mind = gate.privateScholarship
            ? 'Knowledge clears the scholarship.'
            : `Scholarship wants knowledge 60. Yours is ${gate.talent.knowledge}.`;
        return `${pay} ${mind}`;
    }
    const fee = fmtMoney(gate.fees.prepMonthly);
    const blocks = [];
    if (!gate.prepAfford) blocks.push(`${fee}/mo does not fit what is left (${left})`);
    if (!gate.schools.any) blocks.push('neither parent went to prep');
    if (!gate.jobs.highPay) blocks.push('neither job is high paying');
    if (!gate.prepSmart) blocks.push(`knowledge is ${gate.talent.knowledge}, and the seat wants 45`);
    const seat = gate.prepSeat
        ? `The seat is open. Parents can pay ${fee}/mo, one of them went to prep, a job pays at that level, and knowledge clears 45.`
        : `The seat stays shut: ${blocks.join('; ')}.`;
    const talent = gate.prepScholarship
        ? 'A sport or an art, knowledge 50, and a previous score of 3.0 clear the scholarship.'
        : 'Scholarship wants a sport or an art at that level, knowledge 50, and a previous score of 3.0.';
    const bought = gate.bribe
        ? 'They can buy the seat. The fee fits, a job is at the top, and they care about the name.'
        : 'They will not buy the seat.';
    return `${seat} ${talent} ${bought}`;
}

function schoolChoiceButton(id, label, on, tone) {
    const live = {
        free: 'bg-neonemerald/20 hover:bg-neonemerald/30 border-neonemerald/40 text-neonemerald',
        pay: 'bg-neoncyan/15 hover:bg-neoncyan/25 border-neoncyan/40 text-neoncyan',
        scholarship: 'bg-neonamber/15 hover:bg-neonamber/25 border-neonamber/40 text-neonamber',
        buy: 'bg-neonpink/15 hover:bg-neonpink/25 border-neonpink/40 text-neonpink'
    };
    const look = on ? live[tone] : 'bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed';
    return `<button type="button" id="${id}" ${on ? '' : 'disabled'} class="px-2.5 py-1.5 rounded-xl text-[11px] font-bold border ${look}">${label}</button>`;
}

function enrollInSchoolOption(opt, targetStage, gradLabel, methodLabel, mood, warm) {
    const _prevStage = state.schoolStage; const _prevTier = state.schoolTier;
state.schoolStage = targetStage; state.schoolName = opt.name; state.schoolTier = opt.tier;
if (typeof handleSchoolTransitionRosterAndFaculty === 'function') {
    handleSchoolTransitionRosterAndFaculty(state, _prevStage, _prevTier, targetStage, opt.tier);
}
    state.disciplinaryStanding = "Good Standing";
    state.termIndex = 0;
    state.termsCompleted = (state.termsCompleted || 0) + 1;
    updateGPAForTerm();
    modStat('smart', opt.smartGain);
    if (mood === 'told') {
        if (methodLabel) addLog(methodLabel);
    } else if (mood === 'bought') {
        if (warm) {
            modStat('happy', 2);
            if (typeof nudgeCharacter === 'function') {
                nudgeCharacter('ambition', -4);
                nudgeCharacter('charm', -3);
            }
            addLog(`Parents bought ${opt.name}. You are glad to be in. It still sits wrong.`);
        } else {
            modStat('happy', -6);
            if (typeof nudgeCharacter === 'function') {
                nudgeCharacter('charm', -4);
                nudgeCharacter('ambition', -3);
            }
            if (state.familyTree && state.familyTree.mom) modRelationship(state.familyTree.mom, -4);
            if (state.familyTree && state.familyTree.dad) modRelationship(state.familyTree.dad, -4);
            addLog(`Parents bought ${opt.name} and let you know the school was not going to take you.`);
        }
    } else {
        modStat('happy', opt.happyGain);
        if (typeof nudgeCharacter === 'function') nudgeCharacter('ambition', 4);
        addLog(`Graduated ${gradLabel} and entered ${opt.name} (${methodLabel}).`);
    }
    closeSchoolModal(); renderAll(); showToast(`Enrolled: ${opt.name}`);
}

function attemptScholarship(opt, targetStage, gradLabel) {
    const gate = typeof schoolAdmission === 'function' ? schoolAdmission(state) : null;
    const open = gate && (opt.tier === 'prep' ? gate.prepScholarship : gate.privateScholarship);
    if (!open) {
        showToast(opt.tier === 'prep' ? 'The scholarship is not open.' : 'Knowledge 60 opens this scholarship.');
        return;
    }
    enrollInSchoolOption(opt, targetStage, gradLabel, opt.tier === 'prep' ? 'Talent Scholarship' : 'Merit Scholarship');
}

function attemptParentBribe(opt, targetStage, gradLabel) {
    const gate = typeof schoolAdmission === 'function' ? schoolAdmission(state) : null;
    if (!gate || !gate.bribe || opt.tier !== 'prep') {
        showToast('They will not buy this seat.');
        return;
    }
    enrollInSchoolOption(opt, targetStage, gradLabel, 'Parents bought the seat', 'bought', gate.prestige.warm);
}

function schoolTakeSeat(targetStage, gradLabel, clicked) {
    const result = schoolResolvePick(state, targetStage, clicked);
    closeSchoolModal();
    (result.steps || []).forEach(id => {
        const step = schoolAdmitPack(id);
        addLog(step.feed);
        schoolApplyAdmitStats(step);
    });
    if (result.note) addLog(result.note);
    const pack = schoolAdmitPack(result.scene);
    const opt = getSchoolTierOptions(targetStage).find(row => row.tier === result.landed);
    const reactions = typeof schoolReactMenu === 'function' ? schoolReactMenu(state, result) : [];
    if (typeof openChoiceCard === 'function') {
        openChoiceCard({
            pill: 'Enrollment',
            title: opt ? opt.name : 'School',
            npcLine: pack.npc,
            monologue: pack.mono,
            choices: reactions.length ? reactions : [{ id: 'take', label: 'Take it', detail: 'This is the seat.', weight: () => 10, run: () => {} }]
        });
    }
    schoolApplyAdmitStats(pack);
    enrollInSchoolOption(opt, targetStage, gradLabel, pack.feed, 'told');
}

function openSchoolSelectionModal(targetStage, gradLabel) {
    const gate = typeof schoolAdmission === 'function' ? schoolAdmission(state) : null;
    const merit = typeof schoolMerit === 'function' ? schoolMerit(state, targetStage) : null;
    const opts = getSchoolTierOptions(targetStage);
    const stageName = targetStage === 'elementary' ? 'Elementary' : (targetStage === 'middle' ? 'Middle School' : 'High School');
    document.getElementById('sm-pill').textContent = `${gradLabel} → Next School`;
    document.getElementById('sm-title').textContent = `Enroll in ${stageName}`;
    const knowledge = merit ? merit.knowledge : (gate ? gate.talent.knowledge : 0);
    const grade = typeof getFormattedGradeInfo === 'function' ? getFormattedGradeInfo(state).text : '';
    const act = merit && merit.act ? `${merit.act.name}, ${merit.act.ranks[merit.rank] || merit.act.ranks[0]}` : 'No activity yet';
    document.getElementById('sm-subtitle').textContent = `Knowledge ${knowledge} • ${grade} • ${act}`;

    const box = document.getElementById('sm-options');
    box.innerHTML = '';
    opts.forEach(o => {
        const wrap = document.createElement('div');
        wrap.className = "p-3 rounded-2xl bg-appbg border border-slate-800 space-y-2";
        wrap.innerHTML = `<div class="flex items-start justify-between gap-2"><div><div class="font-bold text-xs text-white">${o.name}</div><p class="text-[11px] text-slate-400 mt-0.5">${o.desc}</p></div><span class="px-2 py-0.5 rounded-lg border text-[10px] font-bold shrink-0 ${o.badgeClass}">${o.badge}</span></div><div class="flex flex-wrap gap-1.5 pt-1">${schoolChoiceButton(`enroll-${o.tier}`, 'Enroll', true, o.tier === 'public' ? 'free' : (o.tier === 'private' ? 'pay' : 'buy'))}</div>`;
        const enrollBtn = wrap.querySelector(`#enroll-${o.tier}`);
        if (enrollBtn) enrollBtn.onclick = () => schoolTakeSeat(targetStage, gradLabel, o.tier);
        box.appendChild(wrap);
    });
    document.getElementById('school-modal').classList.remove('hidden');
}

function computeCollegeFunding(course) {
    const baseTuition = typeof localWage === 'function' ? localWage(course.tuitionUSD) : localCost(course.tuitionUSD);
    const knowledge = typeof sheetValue === 'function' ? sheetValue(state, 'knowledge') : state.stats.smart;
    const fitness = typeof sheetValue === 'function' ? sheetValue(state, 'fitness') : state.stats.athletic;
    const pull = typeof schoolSportPull === 'function' ? schoolSportPull(state) : { bonus: 0, label: '' };
    const smartDisc = knowledge >= 70 ? Math.min(60, Math.round((knowledge - 65) * 1.8)) : 0;
    let sportDisc = fitness >= 70 ? Math.min(65, Math.round((fitness - 65) * 1.9)) : 0;
    if (pull.bonus) sportDisc = Math.min(80, sportDisc + pull.bonus);
    const totalDisc = Math.min(95, smartDisc + sportDisc);
    const netTuition = Math.max(localCost(150), Math.round(baseTuition * (1 - totalDisc / 100)));

    const incUSD = state.familyTree?.parentsIncomeUSD || 75000;
    const savUSD = state.familyTree?.parentsSavingsUSD || 40000;
    const wealthBase = 0.55 * Math.min(1, incUSD / 180000) + 0.45 * Math.min(1, savUSD / 160000);
    const smartWeight = ((knowledge - 50) / 100) * 0.12;
    const sportWeight = ((fitness - 50) / 100) * 0.08;
    let parentPayChance = clamp(Math.round((wealthBase * 0.85 + smartWeight + sportWeight) * 100), 8, 95);
    if (pull.bonus) parentPayChance = clamp(parentPayChance + Math.round(pull.bonus * 0.8), 8, 97);

    const canDraft = fitness >= 75;
    const draftChance = canDraft ? clamp(Math.round(((fitness - 70) / 30) * 65), 10, 65) : 0;

    return { baseTuition, smartDisc, sportDisc, totalDisc, netTuition, parentPayChance, canDraft, draftChance, sportTitle: pull.label || '', sportBonus: pull.bonus || 0 };
}

function openPostHighSchoolModal() {
    state.graduatedHS = true;
    document.getElementById('sm-pill').textContent = "College, Scholarships, Draft & Career";
    document.getElementById('sm-title').textContent = "Choose Course & Funding Path";
    const knowledgeNow = typeof sheetValue === 'function' ? sheetValue(state, 'knowledge') : state.stats.smart;
    const fitnessNow = typeof sheetValue === 'function' ? sheetValue(state, 'fitness') : state.stats.athletic;
    const pullNow = typeof schoolSportPull === 'function' ? schoolSportPull(state) : { bonus: 0, label: '' };
    document.getElementById('sm-subtitle').textContent = `Knowledge ${knowledgeNow} • Fitness ${fitnessNow}${pullNow.bonus ? ` • ${pullNow.label} scholarship` : ''} • Cash ${fmtMoney(state.cash)} • Debt ${fmtMoney(state.debt || 0)}`;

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
                    <p class="text-[10px] text-neoncyan mt-0.5">Aid: Smart -${fund.smartDisc}% • Sports -${fund.sportDisc}%${fund.sportBonus ? ` • ${fund.sportTitle} scholarship` : ''} → Net ${fmtMoney(fund.netTuition)}/yr</p>
                </div>
                <span class="px-2 py-0.5 rounded bg-neoncyan/10 border border-neoncyan/30 text-[10px] font-mono-num font-bold text-neoncyan shrink-0">${fmtMoney(fund.netTuition)}/yr</span>
            </div>
            <div class="flex flex-wrap gap-1.5 pt-1">
                <button type="button" class="btn-pay-self px-2.5 py-1.5 rounded-xl bg-neonemerald/15 hover:bg-neonemerald/25 border border-neonemerald/40 text-[10px] font-bold text-neonemerald">Pay Cash (${fmtMoney(fund.netTuition)}/yr)</button>
                <button type="button" class="btn-ask-parents px-2.5 py-1.5 rounded-xl bg-neoncyan/15 hover:bg-neoncyan/25 border border-neoncyan/40 text-[10px] font-bold text-neoncyan">Ask Parents (${fund.parentPayChance}%)</button>
                <button type="button" class="btn-bank-loan px-2.5 py-1.5 rounded-xl bg-neonamber/15 hover:bg-neonamber/25 border border-neonamber/40 text-[10px] font-bold text-neonamber">Student Loan</button>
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
            state.collegePaidAge = state.age;
            state.disciplinaryStanding = "Good Standing";
            state.termIndex = 0;
            state.targetSalaryUSD = course.salaryUSD;
            state.targetSmartGain = course.smartGain;
            updateGPAForTerm();
            modStat('smart', 6);
            if (typeof nudgeCharacter === 'function') nudgeCharacter('ambition', 4);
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
            paySelfBtn.onclick = () => { state.cash -= fund.netTuition; state.collegeFunded = 'cash'; enrollCourse(`Cash (${fmtMoney(fund.netTuition)})`); };
        }

        wrap.querySelector('.btn-ask-parents').onclick = () => {
            if (Math.random() * 100 <= fund.parentPayChance) {
                state.collegeFunded = 'parents';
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
            const total = fund.netTuition * course.duration;
            if (typeof startStudentLoan === 'function') startStudentLoan(total, state);
            else state.debt = (state.debt || 0) + total;
            state.collegeFunded = 'loan';
            enrollCourse(`Student loan (${fmtMoney(total)})`);
        };

        const draftBtn = wrap.querySelector('.btn-sports-draft');
        if (draftBtn) {
            draftBtn.onclick = () => {
                if (Math.random() * 100 <= fund.draftChance) {
                    const bonus = localWage(45000);
                    state.cash += bonus;
                    state.isEmployed = true;
                    state.jobTitle = "Pro Rookie Athlete";
                    state.salary = localWage(120000);
                    state.schoolStage = "working";
                    if (typeof nudgeCharacter === 'function') nudgeCharacter('ambition', 4);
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
        addLog('Looking for work.');
        closeSchoolModal();
        renderAll();
        if (typeof openJobsApp === 'function') openJobsApp();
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
            const gradSalary = localWage(state.targetSalaryUSD || 72000);
            const finishedCourse = state.courseName || "Degree";
            state.hasDegree = true;
            state.degreeName = finishedCourse;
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
