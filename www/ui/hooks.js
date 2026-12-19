(function attachExtendedHooks() {
    const origGetActions = getActionsForLocation;
    getActionsForLocation = function(locKey) {
const base = origGetActions(locKey) || [];
if (locKey === 'school' && isInActiveSchool()) {
    const roster = ensureClassmatesRoster(state);
    base.unshift({
        title: `Classmates Roster (${roster.length})`,
        desc: `Befriend, promote 1 Best Friend, Gift, Sleepover, Flirt, Mess With`,
        cost: 0,
        energy: 0,
        isSubmenu: true,
        badge: '<i class="fa-solid fa-chevron-right text-xs text-neoncyan"></i>',
        run: () => {
            const b = document.getElementById('loc-modal-body');
            if (!b) return;
            b.innerHTML = `<div class="flex items-center justify-between mb-2"><span class="text-[10px] font-bold uppercase tracking-wider text-neoncyan">Classmates (${roster.length}/15) • Best Friend Cap: ${getBestFriendCount(state)}/1</span><button type="button" id="back-school-acts" class="px-2.5 py-1 rounded-lg bg-surface border border-slate-700 text-[10px] font-bold text-slate-200">← Actions</button></div>`;
            b.querySelector('#back-school-acts').onclick = () => renderActionsTab();
            roster.forEach(stu => {
                const row = document.createElement('button');
                row.type = 'button';
                row.className = "w-full p-2.5 rounded-2xl bg-appbg hover:bg-surface border border-slate-800 flex items-center justify-between gap-2 text-left mb-1.5";
                row.innerHTML = `<div class="flex items-center gap-2.5 min-w-0"><div class="w-9 h-9 rounded-xl bg-surface border border-slate-700 overflow-hidden shrink-0">${buildCharacterSVG(stu.appearance, stu.age, 72, 85)}</div><div class="min-w-0"><div class="font-bold text-xs text-white truncate">${stu.name} ${stu.tier === 'Best Friend' ? '<span class="text-neonamber">★ Best</span>' : ''}</div><div class="text-[10px] text-slate-400 truncate">Age ${stu.age} • ${stu.vibe} • L4</div></div></div><div class="flex items-center gap-2"><span class="text-xs font-mono-num font-bold text-neonemerald">${stu.rel}%</span><i class="fa-solid fa-chevron-right text-[10px] text-slate-500"></i></div>`;
                row.onclick = () => openPersonModal(stu);
                b.appendChild(row);
            });
        }
    });

    const faculty = (state.people?.school || []).filter(p => p.isFaculty);
    if (faculty.length) {
        base.splice(1, 0, {
            title: `Faculty & Principal (${faculty.length})`,
            desc: "Compliment or ask for extra tutoring",
            cost: 0,
            energy: 0,
            isSubmenu: true,
            badge: '<i class="fa-solid fa-chevron-right text-xs text-neonpurple"></i>',
            run: () => {
                const b = document.getElementById('loc-modal-body');
                if (!b) return;
                b.innerHTML = `<div class="flex items-center justify-between mb-2"><span class="text-[10px] font-bold uppercase tracking-wider text-neonpurple">Principal & Teachers</span><button type="button" id="back-school-acts-2" class="px-2.5 py-1 rounded-lg bg-surface border border-slate-700 text-[10px] font-bold text-slate-200">← Actions</button></div>`;
                b.querySelector('#back-school-acts-2').onclick = () => renderActionsTab();
                faculty.forEach(fac => {
                    const row = document.createElement('button');
                    row.type = 'button';
                    row.className = "w-full p-2.5 rounded-2xl bg-appbg hover:bg-surface border border-slate-800 flex items-center justify-between gap-2 text-left mb-1.5";
                    row.innerHTML = `<div class="flex items-center gap-2.5 min-w-0"><div class="w-9 h-9 rounded-xl bg-surface border border-slate-700 overflow-hidden shrink-0">${buildCharacterSVG(fac.appearance, fac.age, 72, 85)}</div><div class="min-w-0"><div class="font-bold text-xs text-white truncate">${fac.name}</div><div class="text-[10px] text-slate-400 truncate">${fac.role} • Strictness ${fac.strictness || 60}%</div></div></div><div class="flex items-center gap-2"><span class="text-xs font-mono-num font-bold text-neoncyan">${fac.rel}%</span><i class="fa-solid fa-chevron-right text-[10px] text-slate-500"></i></div>`;
                    row.onclick = () => openPersonModal(fac);
                    b.appendChild(row);
                });
            }
        });
    }
}

if (locKey === 'work' && state.isEmployed) {
    const cols = getColleaguesRoster(state);
    const mgrList = cols.filter(c => c.isManager);
    const coworkers = cols.filter(c => !c.isManager);
    base.unshift({
        title: `Coworkers Roster (${coworkers.length})`,
        desc: `Befriend, promote 1 Best Friend, Gift, Hangout, Flirt, Mess With`,
        cost: 0,
        energy: 0,
        isSubmenu: true,
        badge: '<i class="fa-solid fa-chevron-right text-xs text-neonemerald"></i>',
        run: () => {
            const b = document.getElementById('loc-modal-body');
            if (!b) return;
            b.innerHTML = `<div class="flex items-center justify-between mb-2"><span class="text-[10px] font-bold uppercase tracking-wider text-neonemerald">Coworkers (${coworkers.length}) • Best Friend Cap: ${getBestFriendCount(state)}/1</span><button type="button" id="back-work-acts" class="px-2.5 py-1 rounded-lg bg-surface border border-slate-700 text-[10px] font-bold text-slate-200">← Actions</button></div>`;
            b.querySelector('#back-work-acts').onclick = () => renderActionsTab();
            coworkers.forEach(cw => {
                const row = document.createElement('button');
                row.type = 'button';
                row.className = "w-full p-2.5 rounded-2xl bg-appbg hover:bg-surface border border-slate-800 flex items-center justify-between gap-2 text-left mb-1.5";
                row.innerHTML = `<div class="flex items-center gap-2.5 min-w-0"><div class="w-9 h-9 rounded-xl bg-surface border border-slate-700 overflow-hidden shrink-0">${buildCharacterSVG(cw.appearance, cw.age, 72, 85)}</div><div class="min-w-0"><div class="font-bold text-xs text-white truncate">${cw.name} ${cw.tier === 'Best Friend' ? '<span class="text-neonamber">★ Best</span>' : ''}</div><div class="text-[10px] text-slate-400 truncate">Age ${cw.age} • ${cw.vibe || 'Team'} • L4</div></div></div><div class="flex items-center gap-2"><span class="text-xs font-mono-num font-bold text-neonemerald">${cw.rel}%</span><i class="fa-solid fa-chevron-right text-[10px] text-slate-500"></i></div>`;
                row.onclick = () => openPersonModal(cw);
                b.appendChild(row);
            });
        }
    });

    if (mgrList.length) {
        base.splice(1, 0, {
            title: `Management & Leads (${mgrList.length})`,
            desc: "Compliment or ask for career mentoring",
            cost: 0,
            energy: 0,
            isSubmenu: true,
            badge: '<i class="fa-solid fa-chevron-right text-xs text-neonpurple"></i>',
            run: () => {
                const b = document.getElementById('loc-modal-body');
                if (!b) return;
                b.innerHTML = `<div class="flex items-center justify-between mb-2"><span class="text-[10px] font-bold uppercase tracking-wider text-neonpurple">Department Management</span><button type="button" id="back-work-acts-2" class="px-2.5 py-1 rounded-lg bg-surface border border-slate-700 text-[10px] font-bold text-slate-200">← Actions</button></div>`;
                b.querySelector('#back-work-acts-2').onclick = () => renderActionsTab();
                mgrList.forEach(mgr => {
                    const row = document.createElement('button');
                    row.type = 'button';
                    row.className = "w-full p-2.5 rounded-2xl bg-appbg hover:bg-surface border border-slate-800 flex items-center justify-between gap-2 text-left mb-1.5";
                    row.innerHTML = `<div class="flex items-center gap-2.5 min-w-0"><div class="w-9 h-9 rounded-xl bg-surface border border-slate-700 overflow-hidden shrink-0">${buildCharacterSVG(mgr.appearance, mgr.age, 72, 85)}</div><div class="min-w-0"><div class="font-bold text-xs text-white truncate">${mgr.name}</div><div class="text-[10px] text-slate-400 truncate">${mgr.role} • Strictness ${mgr.strictness || 60}%</div></div></div><div class="flex items-center gap-2"><span class="text-xs font-mono-num font-bold text-neoncyan">${mgr.rel}%</span><i class="fa-solid fa-chevron-right text-[10px] text-slate-500"></i></div>`;
                    row.onclick = () => openPersonModal(mgr);
                    b.appendChild(row);
                });
            }
        });
    }
}

const activeLoans = ensureLoansState(state).filter(l => l.status === 'active');
if (activeLoans.length && (locKey === 'bank' || locKey === 'home')) {
    activeLoans.forEach(loan => {
        const payStep = Math.min(state.cash, loan.remaining, Math.max(localCost(25), Math.round(loan.remaining * 0.25)));
        base.push({
            title: `Repay ${loan.lenderName} Loan (${fmtMoney(payStep)})`,
            desc: `0% APR • Balance ${fmtMoney(loan.remaining)} • Yr ${loan.yearsElapsed}/${loan.agreedYears}`,
            cost: payStep,
            energy: 2,
            badge: "Repay",
            run: () => {
                state.cash += payStep;
                repayPersonalLoan(loan.id, payStep);
            }
        });
    });
}

return base;
    };

    const origOpenPerson = openPersonModal;
    openPersonModal = function(person) {
ensureNpcGenerosityAndWealth(person, state);
origOpenPerson(person);

const layer = getRelationshipLayer(person, state);
const layerMeta = LAYER_WEIGHTS[layer] || LAYER_WEIGHTS[4];
const metaEl = document.getElementById('pm-meta');
if (metaEl) {
    const wealthTag = person.isMillionaire ? ` • Wealthy (${fmtShortMoney(person.netWorth)})` : '';
    metaEl.textContent = `${layerMeta.label}${wealthTag} • ${person.meta || person.lifeStage || ''}`;
}

const actBox = document.getElementById('pm-actions');
if (!actBox) return;

const isParent = person.role === 'Mother' || person.role === 'Father';
const isClassmateOrPeer = person.role === 'Classmate' || person.role === 'Friend' || person.role === 'Coworker' || person.isCoworker || person.isManager || person.careerSeat;

if (isParent) {
    if (state.age < 19) {
        const askTitle = getAgeBasedAskLabel(state);
        const askBtn = document.createElement('button');
        askBtn.type = "button";
        askBtn.className = "col-span-2 p-2.5 rounded-xl bg-neoncyan/15 hover:bg-neoncyan/25 border border-neoncyan/40 text-xs font-bold text-neoncyan flex items-center justify-between";
        askBtn.innerHTML = `<span><i class="fa-solid fa-sparkles mr-1.5"></i>${askTitle}</span><span class="text-[10px] font-mono-num">Allowance / Gift</span>`;
        askBtn.onclick = () => {
            const st = getAskParentsMoneyStatus(state);
            if (!st.eligible) { showToast(st.reason); return; }
            askParentsForMoney(person);
            openPersonModal(person);
        };
        actBox.appendChild(askBtn);
    }

    const extraRow = document.createElement('div');
    extraRow.className = "col-span-2 grid grid-cols-3 gap-1.5";
    extraRow.innerHTML = `
        <button type="button" id="pm-par-movie" class="p-2 rounded-xl bg-appbg hover:bg-surface border border-slate-700 text-[10px] font-bold text-white">Movie Theater</button>
        <button type="button" id="pm-par-time" class="p-2 rounded-xl bg-appbg hover:bg-surface border border-slate-700 text-[10px] font-bold text-neonemerald">Spend Time</button>
        <button type="button" id="pm-par-insult" class="p-2 rounded-xl bg-appbg hover:bg-surface border border-rose-500/40 text-[10px] font-bold text-rose-300">Insult</button>
    `;
    extraRow.querySelector('#pm-par-movie').onclick = () => {
        const c = localCost(20);
        if (state.cash < c) { showToast(`Need ${fmtMoney(c)}`); return; }
        state.cash -= c; modRelationship(person, 7, state, { activityKey: 'rel_movie' }); modStat('happy', 7, { activityKey: `rel_movie_${person.id}` });
        if (typeof nudgeCharacter === 'function') nudgeCharacter('generosity', 4);
        addLog(`Went to a movie theater with ${person.name}.`);
        renderAll(); openPersonModal(person);
    };
    extraRow.querySelector('#pm-par-time').onclick = () => {
        const activities = ["cook dinner together", "take a long weekend walk", "play board games", "swap childhood stories"];
        const pickAct = activities[randInt(0, activities.length - 1)];
        modRelationship(person, 6, state, { activityKey: 'rel_spend_time' }); modStat('happy', 6, { activityKey: `rel_spend_time_${person.id}` });
        if (typeof nudgeCharacter === 'function') nudgeCharacter('generosity', 4);
        addLog(`Spent time with ${person.name} to ${pickAct}.`);
        renderAll(); openPersonModal(person);
    };
    extraRow.querySelector('#pm-par-insult').onclick = () => {
        modRelationship(person, -12); modStat('happy', -5);
        if (typeof nudgeCharacter === 'function') nudgeCharacter('generosity', -4);
        addLog(`Insulted ${person.name} (-12% bond).`);
        renderAll(); openPersonModal(person);
    };
    actBox.appendChild(extraRow);
}

if (isClassmateOrPeer) {
    const peerGrid = document.createElement('div');
    peerGrid.className = "col-span-2 grid grid-cols-3 gap-1.5";
    peerGrid.innerHTML = `
        <button type="button" id="pm-peer-befriend" class="p-2 rounded-xl bg-appbg hover:bg-surface border border-neonemerald/40 text-[10px] font-bold text-neonemerald">${person.tier === 'Best Friend' ? '★ Best Friend' : 'Befriend / Best'}</button>
        <button type="button" id="pm-peer-flirt" class="p-2 rounded-xl bg-appbg hover:bg-surface border border-neonpink/40 text-[10px] font-bold text-neonpink">Flirt</button>
        <button type="button" id="pm-peer-sleepover" class="p-2 rounded-xl bg-appbg hover:bg-surface border border-neonpurple/40 text-[10px] font-bold text-neonpurple">${person.role === 'Coworker' ? 'Happy Hour' : 'Sleepover'}</button>
        <button type="button" id="pm-peer-mess" class="p-2 rounded-xl bg-appbg hover:bg-surface border border-amber-500/40 text-[10px] font-bold text-amber-300">Mess With</button>
        <button type="button" id="pm-peer-insult" class="col-span-2 p-2 rounded-xl bg-appbg hover:bg-surface border border-rose-500/40 text-[10px] font-bold text-rose-300">Insult</button>
    `;
    peerGrid.querySelector('#pm-peer-befriend').onclick = () => {
        if (person.rel >= 70 && person.tier !== 'Best Friend') {
            promoteToBestFriend(person, state);
        } else {
            const res = modRelationship(person, 7, state, { activityKey: 'rel_befriend' });
            person.interactionsThisYear = (person.interactionsThisYear || 0) + 1;
            if (!Array.isArray(state.friends)) state.friends = [];
            if (!state.friends.some(f => f.id === person.id)) {
                state.friends.push({ ...person, tier: 'Friend' });
            }
            addLog(`Befriended ${person.name} (+${res.applied}% bond).`);
            renderAll(); openPersonModal(person);
        }
    };
    peerGrid.querySelector('#pm-peer-flirt').onclick = () => {
        if (state.age < 13) { showToast("Too young to flirt."); return; }
        const res = modRelationship(person, 5, state, { activityKey: 'rel_flirt' }); modStat('happy', 4, { activityKey: `rel_flirt_${person.id}` });
        if (typeof nudgeCharacter === 'function') nudgeCharacter('lust', 2);
        addLog(`Flirted with ${person.name} (+${res.applied}% bond).`);
        renderAll(); openPersonModal(person);
    };
    peerGrid.querySelector('#pm-peer-sleepover').onclick = () => {
        const res = modRelationship(person, 8, state, { activityKey: 'rel_sleepover' }); modStat('happy', 8, { activityKey: `rel_sleepover_${person.id}` });
        addLog(`Had a sleepover / hangout night with ${person.name} (+${res.applied}% bond).`);
        renderAll(); openPersonModal(person);
    };
    peerGrid.querySelector('#pm-peer-mess').onclick = () => {
        modRelationship(person, -6, state, { activityKey: 'rel_mess' }); modStat('happy', 3, { activityKey: `rel_mess_${person.id}` });
        addLog(`Messed around with ${person.name} (-6% bond).`);
        renderAll(); openPersonModal(person);
    };
    peerGrid.querySelector('#pm-peer-insult').onclick = () => {
        modRelationship(person, -14); modStat('happy', -5);
        if (typeof nudgeCharacter === 'function') nudgeCharacter('generosity', -4);
        addLog(`Insulted ${person.name} (-14% bond).`);
        renderAll(); openPersonModal(person);
    };
    actBox.appendChild(peerGrid);
}

if (person.careerSeat && state.career && state.career.roster && person.careerSeat !== 'team') {
    const roster = state.career.roster;
    const work = document.createElement('div');
    work.className = 'col-span-2 grid grid-cols-1 gap-1.5 pt-2 border-t border-slate-800';
    const head = document.createElement('p');
    head.className = 'text-[10px] font-extrabold uppercase tracking-wider text-slate-500';
    head.textContent = 'Work';
    work.appendChild(head);
    const addWork = (label, detail, run) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'w-full p-2.5 rounded-xl bg-appbg hover:bg-surface border border-slate-700 text-left';
        const title = document.createElement('div');
        title.className = 'text-xs font-bold text-white';
        title.textContent = label;
        const sub = document.createElement('div');
        sub.className = 'text-[10px] text-slate-400 mt-0.5';
        sub.textContent = detail;
        btn.append(title, sub);
        btn.onclick = () => {
            const result = run();
            if (result && result.ok === false && result.reason && !result.fired && typeof showToast === 'function') showToast(result.reason);
            if (typeof renderAll === 'function') renderAll();
            if (!state.isEmployed || (result && result.fired)) {
                if (typeof closePersonModal === 'function') closePersonModal();
                if (typeof closeCareerPage === 'function') closeCareerPage();
                return;
            }
            person.workPick = result && Object.prototype.hasOwnProperty.call(result, 'pick') ? result.pick : null;
            openPersonModal(person);
        };
        work.appendChild(btn);
    };
    if (person.workPick === 'peer' && person.careerSeat === 'boss') {
        (roster.colleagues || []).forEach(colleague => {
            addWork(`Tell ${colleague.name}`, colleague.rivalTarget === 'you' ? 'Already at odds with you.' : 'They can sit on it, or walk it back to the boss.', () => careerSnitchBossToPeer(colleague.careerKey || colleague.id, state));
        });
        addWork('Back', 'The boss, without picking a colleague.', () => ({ ok: true, pick: null }));
    } else if (person.careerSeat === 'colleague') {
        if (roster.boss) addWork(`Snitch to ${roster.boss.name}`, 'Your boss. A miss makes both of you colder.', () => careerSnitchColleague(person.careerKey || person.id, 'boss', state));
        if (roster.skip) addWork(`Snitch to ${roster.skip.name}`, 'The skip-level. It travels further than the boss.', () => careerSnitchColleague(person.careerKey || person.id, 'skip', state));
    } else if (person.careerSeat === 'boss') {
        if (roster.skip) addWork(`Snitch to ${roster.skip.name}`, 'If you stay under this boss, the review drops and the job gets less safe.', () => careerSnitchBoss(state));
        if ((roster.colleagues || []).length) addWork('Snitch to a colleague', 'Same level. They can keep it, or take it upstairs.', () => ({ ok: true, pick: 'peer' }));
    } else if (person.careerSeat === 'skip' && roster.boss) {
        addWork(`Tell ${roster.boss.name}`, 'Your boss can use it, or hand it straight back.', () => careerSnitchSkip(state));
    }
    actBox.appendChild(work);
}

if (person.careerSeat && typeof renderCareerPage === 'function') {
    const careerModal = document.getElementById('career-modal');
    if (careerModal && !careerModal.classList.contains('hidden')) renderCareerPage();
}

if (state.age > 20) {
const loanBox = document.createElement('div');
loanBox.className = "col-span-2 pt-2.5 border-t border-slate-800 space-y-2";

const slotInfo = getRelationshipLoanSlotStatus(state);
const usedAttempts = getPersonAnnualLoanAttempts(person.id, state);
const attemptsLeft = Math.max(0, 2 - usedAttempts);
const maxCap = getContactMaxLoanCapacity(person, state);
const maxYears = getRelationshipLayer(person, state) === 4 ? 2 : 6;
const defaultAmt = Math.max(100, Math.min(maxCap, Math.round(maxCap * 0.35)));
const defaultYears = Math.min(maxYears, 2);

const lockedReason = !slotInfo.canBorrowMore
    ? `Active cap reached (${slotInfo.activeCount}/${slotInfo.maxSlots} loans)`
    : (attemptsLeft <= 0 ? `0/2 attempts left this year` : null);

loanBox.innerHTML = `
    <div class="flex items-center justify-between">
        <span class="text-[10px] font-bold uppercase tracking-wider text-neonamber">0% Personal Loan</span>
        <span class="text-[10px] font-mono-num text-slate-400">Slots: ${slotInfo.activeCount}/${slotInfo.maxSlots} • Attempts: ${attemptsLeft}/2</span>
    </div>
    ${slotInfo.hasOverdueLoan && slotInfo.activeCount < 3 ? `<div class="text-[9px] text-rose-300 bg-rose-950/40 border border-rose-500/30 rounded-lg px-2 py-1">Emergency slot unlocked (1+ active loan past due)</div>` : ''}
    <div class="p-2.5 rounded-xl bg-appbg border border-slate-800 space-y-2">
        <div class="flex items-center justify-between text-xs">
            <span class="text-slate-400">Amount</span>
            <span id="pm-loan-amt-val" class="font-mono-num font-extrabold text-neoncyan">${fmtMoney(defaultAmt)}</span>
        </div>
        <input id="pm-loan-slider" type="range" min="100" max="${maxCap}" step="10" value="${defaultAmt}" ${lockedReason ? 'disabled' : ''} class="w-full neon-slider">
        <div class="flex items-center justify-between text-[10px] text-slate-500 font-mono-num">
            <span>${fmtMoney(100)}</span>
            <span>Max: ${fmtMoney(maxCap)}</span>
        </div>
        <div class="flex items-center justify-between gap-2 pt-1">
            <label class="text-[10px] text-slate-400 font-semibold">Term (Yrs)</label>
            <select id="pm-loan-years" ${lockedReason ? 'disabled' : ''} class="cohesive-select px-2.5 py-1 rounded-lg bg-surface border border-slate-700 text-[11px] font-bold text-white appearance-none">
                ${Array.from({ length: maxYears }, (_, i) => i + 1).map(y => `<option value="${y}" ${y === defaultYears ? 'selected' : ''}>${y} yr${y > 1 ? 's' : ''}</option>`).join('')}
            </select>
        </div>
        <button type="button" id="pm-loan-submit" ${lockedReason ? 'disabled' : ''} class="w-full py-2 rounded-xl text-xs font-extrabold transition ${lockedReason ? 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed' : 'bg-neonamber/20 hover:bg-neonamber/30 border border-neonamber/50 text-neonamber'}">
            ${lockedReason ? lockedReason : `Request Loan (${fmtMoney(defaultAmt)})`}
        </button>
    </div>
`;

const sliderEl = loanBox.querySelector('#pm-loan-slider');
const amtValEl = loanBox.querySelector('#pm-loan-amt-val');
const yearsEl = loanBox.querySelector('#pm-loan-years');
const submitEl = loanBox.querySelector('#pm-loan-submit');

if (sliderEl && !lockedReason) {
    sliderEl.oninput = () => {
        const v = Number(sliderEl.value);
        amtValEl.textContent = fmtMoney(v);
        submitEl.textContent = `Request Loan (${fmtMoney(v)})`;
    };
    submitEl.onclick = () => {
        requestPersonalLoanCustom(person, Number(sliderEl.value), Number(yearsEl.value));
    };
}

actBox.appendChild(loanBox);
}
    };
})();
