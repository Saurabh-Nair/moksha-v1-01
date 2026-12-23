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
                row.innerHTML = `<div class="flex items-center gap-2.5 min-w-0"><div class="w-9 h-9 rounded-xl bg-surface border border-slate-700 overflow-hidden shrink-0">${buildCharacterSVG(stu.appearance, stu.age, 72, 85, stu.gender, stu.race || state.race)}</div><div class="min-w-0"><div class="font-bold text-xs text-white truncate">${stu.name} ${stu.tier === 'Best Friend' ? '<span class="text-neonamber">★ Best</span>' : ''}</div><div class="text-[10px] text-slate-400 truncate">Age ${stu.age} • ${stu.vibe} • L4</div></div></div><div class="flex items-center gap-2"><span class="text-xs font-mono-num font-bold text-neonemerald">${stu.rel}%</span><i class="fa-solid fa-chevron-right text-[10px] text-slate-500"></i></div>`;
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
                    row.innerHTML = `<div class="flex items-center gap-2.5 min-w-0"><div class="w-9 h-9 rounded-xl bg-surface border border-slate-700 overflow-hidden shrink-0">${buildCharacterSVG(fac.appearance, fac.age, 72, 85, fac.gender, fac.race || state.race)}</div><div class="min-w-0"><div class="font-bold text-xs text-white truncate">${fac.name}</div><div class="text-[10px] text-slate-400 truncate">${fac.role} • Strictness ${fac.strictness || 60}%</div></div></div><div class="flex items-center gap-2"><span class="text-xs font-mono-num font-bold text-neoncyan">${fac.rel}%</span><i class="fa-solid fa-chevron-right text-[10px] text-slate-500"></i></div>`;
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
                row.innerHTML = `<div class="flex items-center gap-2.5 min-w-0"><div class="w-9 h-9 rounded-xl bg-surface border border-slate-700 overflow-hidden shrink-0">${buildCharacterSVG(cw.appearance, cw.age, 72, 85, cw.gender, cw.race || state.race)}</div><div class="min-w-0"><div class="font-bold text-xs text-white truncate">${cw.name} ${cw.tier === 'Best Friend' ? '<span class="text-neonamber">★ Best</span>' : ''}</div><div class="text-[10px] text-slate-400 truncate">Age ${cw.age} • ${cw.vibe || 'Team'} • L4</div></div></div><div class="flex items-center gap-2"><span class="text-xs font-mono-num font-bold text-neonemerald">${cw.rel}%</span><i class="fa-solid fa-chevron-right text-[10px] text-slate-500"></i></div>`;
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
                    row.innerHTML = `<div class="flex items-center gap-2.5 min-w-0"><div class="w-9 h-9 rounded-xl bg-surface border border-slate-700 overflow-hidden shrink-0">${buildCharacterSVG(mgr.appearance, mgr.age, 72, 85, mgr.gender, mgr.race || state.race)}</div><div class="min-w-0"><div class="font-bold text-xs text-white truncate">${mgr.name}</div><div class="text-[10px] text-slate-400 truncate">${mgr.role} • Strictness ${mgr.strictness || 60}%</div></div></div><div class="flex items-center gap-2"><span class="text-xs font-mono-num font-bold text-neoncyan">${mgr.rel}%</span><i class="fa-solid fa-chevron-right text-[10px] text-slate-500"></i></div>`;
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

        if (person.careerSeat && typeof renderCareerPage === 'function') {
            const careerModal = document.getElementById('career-modal');
            if (careerModal && !careerModal.classList.contains('hidden')) renderCareerPage();
        }
    };
})();
