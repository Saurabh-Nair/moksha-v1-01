function getActionsForLocation(locKey) {
    if (locKey === 'home') {
        const acts = [];
        if (!state.movedOut && state.age < 19 && state.familyTree) {
            const askInfo = getAskParentsMoneyStatus(state);
            const askLabel = getAgeBasedAskLabel(state);
            acts.push({
                title: askLabel,
                desc: askInfo.eligible ? `Gift (no repayment) • ${askInfo.reason}` : askInfo.reason,
                cost: 0,
                energy: 5,
                badge: askInfo.eligible ? `Ask (${askInfo.odds}%)` : "Locked",
                run: () => {
                    if (!askInfo.eligible) { showToast(askInfo.reason); return; }
                    askParentsForMoney();
                }
            });
        }
        if (!state.movedOut && state.age >= 18) {
            acts.push({ title: "Move Out on Your Own", desc: `See every listing. Sign or buy only if cash and the year can carry it. Pressure: ${state.parentPressure}%`, cost: 0, energy: 10, badge: "Move Out", run: () => { closeLocationModal(); openHousingModal("Find a place", "Every listing is here. Sign or buy stays locked until cash and the year both clear."); } });
        }
        if (state.movedOut) {
            acts.push({ title: "Homes", desc: "See the house, the price, then buy with cash or a loan", cost: 0, energy: 5, badge: "Homes", run: () => { closeLocationModal(); openHousingModal("Homes", "Tap a house to see the price. Buy with cash, or ask the bank for a loan."); } });
        }
        acts.push({ title: "Rest", desc: "Settle the mood and take some load off", cost: 0, energy: 0, badge: "+Happy", run: () => { modStat('happy', 4); if (typeof writeStress === 'function') writeStress(-5); addLog("Rested and felt lighter."); showToast("+Happy, Stress down"); } });
        acts.push({ title: "Self-Study", desc: "Boost Savvy", cost: 0, energy: 0, badge: "+Savvy", run: () => { modStat('smart', 6); if (typeof writeStress === 'function') writeStress(1); if (typeof markKpiStreak === 'function') markKpiStreak('study'); addLog("Spent time studying."); showToast("+Savvy!"); } });
        return acts;
    }
    if (locKey === 'parentsHouse') {
        const acts = [{
            title: "Visit Parents & Siblings",
            desc: "Catch up with your parents and siblings",
            cost: 0,
            energy: 10,
            badge: "+Happy +Rel",
            run: () => {
                if (state.familyTree) {
                    modRelationship(state.familyTree.mom, 7);
                    modRelationship(state.familyTree.dad, 7);
                    state.familyTree.siblings.forEach(s => modRelationship(s, 7));
                }
                modStat('happy', 6);
                if (typeof writeProfile === 'function') writeProfile('charm', 3);
                if (typeof writeStress === 'function') writeStress(-2);
                if (typeof markKpiStreak === 'function') markKpiStreak('people');
                if (typeof nudgeCharacter === 'function') nudgeCharacter('generosity', 4);
                addLog("Visited your parents and siblings.");
                showToast("Visited parents & siblings!");
                if (typeof renderAll === 'function') renderAll();
            }
        }];
        if (state.age < 19 && state.familyTree) {
            const askInfo = getAskParentsMoneyStatus(state);
            acts.push({
                title: getAgeBasedAskLabel(state),
                desc: askInfo.eligible ? `Gift (no repayment) • ${askInfo.reason}` : askInfo.reason,
                cost: 0,
                energy: 5,
                badge: askInfo.eligible ? `Ask (${askInfo.odds}%)` : "Locked",
                run: () => {
                    if (!askInfo.eligible) { showToast(askInfo.reason); return; }
                    askParentsForMoney();
                }
            });
        }
        return acts;
    }
    if (locKey === 'maternalGPHouse' || locKey === 'paternalGPHouse') {
        const sideLabel = locKey === 'maternalGPHouse' ? 'Maternal' : 'Paternal';
        return [{ title: `Visit ${sideLabel} Grandparents`, desc: `Spend quality time with your ${sideLabel.toLowerCase()} grandparents`, cost: 0, energy: 10, badge: "+Savvy +Happy", run: () => {
            getPeopleForLocation(locKey).forEach(g => modRelationship(g, 9));
            modStat('smart', 3); modStat('happy', 6);
            if (typeof markKpiStreak === 'function') markKpiStreak('people');
            if (typeof nudgeCharacter === 'function') nudgeCharacter('generosity', 4);
            addLog(`Visited your ${sideLabel.toLowerCase()} grandparents.`); showToast(`Great visit with ${sideLabel} GP!`);
            if (typeof renderAll === 'function') renderAll();
        } }];
    }
    if (locKey.startsWith('au_house_')) {
        const h = (state.familyTree?.auntUncleHouseholds || []).find(item => item.id === locKey);
        return [{ title: `Visit ${h ? h.head.name : 'Family'}`, desc: "Spend time with your aunt/uncle, spouse & cousins", cost: 0, energy: 12, badge: "+Happy +Rel", run: () => {
            getPeopleForLocation(locKey).forEach(p => modRelationship(p, 8));
            modStat('happy', 6);
            if (typeof markKpiStreak === 'function') markKpiStreak('people');
            if (typeof nudgeCharacter === 'function') nudgeCharacter('generosity', 4);
            addLog(`Visited ${h ? h.head.name : 'extended family'}.`); showToast("Fun family visit!");
            if (typeof renderAll === 'function') renderAll();
        } }];
    }
    if (locKey === 'park') {
        return [
            { title: "Walk & Jog in Park", desc: "Boost Happy, Health & Athletics", cost: 0, energy: 10, badge: "+Happy +Fit", run: () => {
                modStat('happy', 3); modStat('health', 3); modStat('athletic', 3);
                if (typeof writeStress === 'function') writeStress(-3);
                if (typeof markKpiStreak === 'function') markKpiStreak('workout');
                addLog("Spent time outdoors at the park."); showToast("Refreshed at the park!");
            } },
            { title: "See who's at the park", desc: "You might meet someone. They can still say no.", cost: 0, energy: 6, minAge: 16, badge: "Meet", run: () => { if (typeof loveMeetSomeone === 'function') loveMeetSomeone('park', 'park'); } },
            { title: "Hang Out & Make a Friend", desc: `Meet a new friend (Cap: ${(state.friends || []).length}/${getDynamicFriendCap(state)})`, cost: 0, energy: 10, minAge: 5, badge: "+Friend", run: () => {
                if (!tryMeetNewFriend("Friend") && (state.friends || []).length > 0) {
                    const f = state.friends[0];
                    const res = modRelationship(f, 7);
                    f.interactionsThisYear = (f.interactionsThisYear || 0) + 1;
                    f.drifted = false;
                    modStat('happy', 6);
                    addLog(`Hung out at the park with ${f.name} (+${res.applied}% rel).`);
                }
            } }
        ];
    }
    if (locKey === 'school') {
        const schoolActs = [];
        if (isInActiveSchool()) {
            schoolActs.push({
                title: "Study Harder",
                desc: "Intensive study session • Boosts Savvy & GPA/Grades",
                cost: 0,
                energy: 15,
                badge: "+Savvy +GPA",
                run: () => {
                    modStat('smart', 6);
                    modStat('happy', -2);
                    if (typeof writeStress === 'function') writeStress(2);
                    if (typeof markKpiStreak === 'function') markKpiStreak('study');
                    modGPA(0.18);
                    const g = getFormattedGradeInfo(state);
                    addLog(`Studied harder at ${state.schoolName || state.courseName || 'School'} • Standing: ${g.text}.`);
                    updateSchoolSubHeader();
                    showToast(`Savvy +7 • ${g.text}`);
                }
            });
            schoolActs.push({
                title: "Nurse's Room",
                desc: "Rest & get checked up by the campus nurse",
                cost: 0,
                energy: -20,
                badge: "+Health +20⚡",
                run: () => {
                    modStat('health', 8);
                    modStat('happy', 4);
                    if (typeof writeStress === 'function') writeStress(-4);
                    addLog("Visited the school nurse's room for rest and care.");
                    showToast("+Health");
                }
            });
            schoolActs.push({
                title: "Meet / Hang Out With Classmate",
                desc: `Gel with a new classmate or hang out (${(state.friends || []).length}/${getDynamicFriendCap(state)} cap)`,
                cost: 0,
                energy: 12,
                badge: "+Social",
                run: () => {
                    const classmates = (state.friends || []).filter(f => f.role.includes("Classmate"));
                    if ((state.friends || []).length < getDynamicFriendCap(state) && (classmates.length === 0 || Math.random() < 0.65)) {
                        tryMeetNewFriend("Classmate");
                    } else if (classmates.length > 0) {
                        const pick = classmates[randInt(0, classmates.length - 1)];
                        const res = modRelationship(pick, 8);
                        pick.interactionsThisYear = (pick.interactionsThisYear || 0) + 1;
                        pick.drifted = false;
                        evaluateFriendTier(pick);
                        modStat('happy', 5);
                        if (typeof writeProfile === 'function') writeProfile('charm', 3);
                        if (typeof markKpiStreak === 'function') markKpiStreak('people');
                        addLog(`Hung out between classes with ${pick.name} (+${res.applied}% rel, now ${pick.rel}%).`);
                        showToast(res.applied > 0 ? `Hung out with ${pick.name} (+${res.applied}%)` : `${pick.name} at yearly rel cap`);
                    } else {
                        tryMeetNewFriend("Classmate");
                    }
                    updateSchoolSubHeader();
                }
            });
            const schoolAct = state.schoolLife && state.schoolLife.activityId && typeof schoolActivity === 'function' ? schoolActivity(state.schoolLife.activityId) : null;
            schoolActs.push({
                title: schoolAct ? `Practice ${schoolAct.name}` : 'Practice',
                desc: 'Shows up for the activity. Rank needs this, more than once, across years.',
                cost: 0,
                energy: 12,
                badge: 'Practice',
                run: () => { if (typeof schoolPractice === 'function') schoolPractice(state); }
            });
            schoolActs.push({
                title: "Advance Term",
                desc: "Complete current semester or summer break",
                cost: 0,
                energy: 15,
                badge: "Term ↑",
                run: () => { closeLocationModal(); advanceLife(); }
            });
        }
        if (state.age >= 18) {
            schoolActs.push({ title: "Enroll in Course / College", desc: "Funding, scholarships, sports draft or career paths", cost: 0, energy: 5, badge: "Enroll", run: () => { closeLocationModal(); openPostHighSchoolModal(); } });
        }
        return schoolActs;
    }
    if (locKey === 'work') return [];
    if (locKey === 'gym') return [
        { title: "Workout Session", desc: "Boost Fitness, Health, and Looks (16+)", cost: localCost(25), energy: 0, minAge: 16, badge: "+Fit +Looks", run: () => { modStat('athletic', 6); modStat('health', 4); modStat('looks', 3); if (typeof writeStress === 'function') writeStress(-2); if (typeof markKpiStreak === 'function') markKpiStreak('workout'); addLog("Completed a workout session."); showToast("+Fit +Looks +Health"); } },
        { title: "See who's at the gym", desc: "You might meet someone. They can still say no.", cost: 0, energy: 6, minAge: 16, badge: "Meet", run: () => { if (typeof loveMeetSomeone === 'function') loveMeetSomeone('gym', 'gym'); } }
    ];
    if (locKey === 'library') return [
        { title: "Read", desc: "Quiet time with a book", cost: 0, energy: 0, badge: "+Savvy", run: () => { modStat('smart', 4); if (typeof markKpiStreak === 'function') markKpiStreak('study'); addLog("Read at the library."); showToast("+Savvy"); } },
        { title: "See who's at the library", desc: "You might meet someone. They can still say no.", cost: 0, energy: 6, minAge: 16, badge: "Meet", run: () => { if (typeof loveMeetSomeone === 'function') loveMeetSomeone('library', 'library'); } }
    ];
    if (locKey === 'club') return [{ title: "Night Out", desc: "Boost Happy (18+)", cost: localCost(90), energy: 0, minAge: 18, badge: "+Happy", run: () => { modStat('happy', 6); if (typeof writeProfile === 'function') writeProfile('charm', 3); if (typeof writeStress === 'function') writeStress(-2); if (typeof nudgeCharacter === 'function') nudgeCharacter('lust', 2); addLog("Had a night out at the club."); showToast("+Happy!"); if (typeof renderAll === 'function') renderAll(); } }];
    if (locKey === 'hospital') return [{ title: "Medical Checkup", desc: "Restore Health", cost: localCost(120), energy: 0, badge: "+Health", run: () => { modStat('health', 8); addLog("Completed a medical checkup."); showToast("+Health!"); } }];
    if (locKey === 'bank') {
        const acts = [];
        if (typeof bankOpen === 'function' && bankOpen(state)) {
            acts.push({ title: "Open Bank", desc: "Checking, savings, debts, and yearly bills.", cost: 0, energy: 0, badge: "Bank", run: () => { closeLocationModal(); if (typeof openBankApp === 'function') openBankApp(); } });
        }
        acts.push({ title: "Buy or Sell Assets", desc: "A phone, a bike, or a car. Each one adds a yearly bill.", cost: 0, energy: 0, minAge: 8, badge: "Assets", run: () => { closeLocationModal(); if (typeof openAssetShop === 'function') openAssetShop(); } });
        if ((state.debt || 0) > 0) {
            const payAmt = Math.min(state.cash, state.debt);
            acts.push({ title: `Pay Down Debt (${fmtMoney(payAmt)})`, desc: `Remaining debt: ${fmtMoney(state.debt)}`, cost: 0, energy: 5, badge: "Pay Debt", run: () => { if (typeof payDownDebt === 'function') payDownDebt(payAmt, state); else { state.cash -= payAmt; state.debt = Math.max(0, state.debt - payAmt); } showToast("Debt reduced!"); } });
        }
        return acts;
    }
    if (locKey === 'alley') return [{ title: "Risky Side Hustle", desc: "High-risk quick cash (14+)", cost: 0, energy: 0, minAge: 14, badge: "Risky", run: () => { const paid = typeof karmaSucceeds === 'function' ? karmaSucceeds(55) : Math.random() < 0.55; if (paid) { const gain = localCost(450); state.cash += gain; if (typeof writeCrime === 'function') writeCrime(2); if (typeof writeStress === 'function') writeStress(4); addLog(`Side hustle paid off (+${fmtMoney(gain)}).`); showToast(`+${fmtMoney(gain)}!`); } else { modStat('health', -10); modStat('happy', -8); if (typeof writeStress === 'function') writeStress(6); addLog("Side hustle went wrong."); showToast("Hustle went sideways!"); } if (typeof renderAll === 'function') renderAll(); } }];
    return [];
}

const RELATIVE_LOC_KEYS = new Set(['parentsHouse', 'maternalGPHouse', 'paternalGPHouse']);
function isRelativeOrHomeLocation(locKey) {
    return locKey === 'home' || RELATIVE_LOC_KEYS.has(locKey) || (typeof locKey === 'string' && locKey.startsWith('au_house_'));
}

function getLocationTabPolicy(locKey) {
    if (locKey === 'school') {
return { showActions: true, showPeople: false, defaultTab: 'actions' };
    }
    if (isRelativeOrHomeLocation(locKey)) {
return { showActions: false, showPeople: true, defaultTab: 'people' };
    }
    return { showActions: true, showPeople: true, defaultTab: 'actions' };
}

function selectLocation(locKey, x, y) {
    if (state.isDead) { showToast("This life has ended. Start a New Life!"); return; }
    if (locKey === 'work') {
        currentMapLocKey = locKey;
        activeLocationKey = locKey;
        const pin = document.getElementById('player-pin');
        pin.classList.remove('hidden');
        pin.style.left = `${x}px`;
        pin.style.top = `${y - 26}px`;
        renderMapButtons();
        if (state.isEmployed && typeof openCareerPage === 'function') openCareerPage();
        else showToast('Job listings are on your phone.');
        return;
    }
    currentMapLocKey = locKey;
    activeLocationKey = locKey;
    const pin = document.getElementById('player-pin');
    pin.classList.remove('hidden');
    pin.style.left = `${x}px`;
    pin.style.top = `${y - 26}px`;
    renderMapButtons();
    const policy = getLocationTabPolicy(locKey);
    openLocationModal(locKey, policy.defaultTab);
}

function openLocationModal(locKey, requestedTab = null) {
    activeLocationKey = locKey;
    const policy = getLocationTabPolicy(locKey);
    const chosenTab = requestedTab && ((requestedTab === 'actions' && policy.showActions) || (requestedTab === 'people' && policy.showPeople))
? requestedTab
: policy.defaultTab;
    activeModalTab = chosenTab;

    const meta = getLocationMeta(locKey);
    document.getElementById('loc-modal-icon').textContent = meta.icon;
    document.getElementById('loc-modal-title').textContent = meta.title;
    document.getElementById('loc-modal-subtitle').textContent = meta.subtitle;
    document.getElementById('people-count-badge').textContent = getPeopleForLocation(locKey).length;

    const bAct = document.getElementById('tab-btn-actions');
    const bPpl = document.getElementById('tab-btn-people');
    const tabBar = bAct.parentElement;

    bAct.classList.toggle('hidden', !policy.showActions);
    bPpl.classList.toggle('hidden', !policy.showPeople);
    tabBar.className = (policy.showActions && policy.showPeople)
? "grid grid-cols-2 p-1.5 bg-appbg border-b border-slate-800 gap-1.5"
: "grid grid-cols-1 p-1.5 bg-appbg border-b border-slate-800 gap-1.5";

    updateSchoolSubHeader();
    switchModalTab(chosenTab);
    document.getElementById('location-modal').classList.remove('hidden');
}

function closeLocationModal() {
    document.getElementById('location-modal').classList.add('hidden');
}

function switchModalTab(tab) {
    const policy = getLocationTabPolicy(activeLocationKey);
    if (tab === 'actions' && !policy.showActions) tab = 'people';
    if (tab === 'people' && !policy.showPeople) tab = 'actions';
    activeModalTab = tab;

    const bAct = document.getElementById('tab-btn-actions'), bPpl = document.getElementById('tab-btn-people');
    if (tab === 'actions') {
bAct.className = `${policy.showActions ? '' : 'hidden '}py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition bg-neoncyan/15 text-neoncyan border border-neoncyan/40`;
bPpl.className = `${policy.showPeople ? '' : 'hidden '}py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition text-slate-400 hover:text-slate-200 border border-transparent`;
renderActionsTab();
    } else {
bPpl.className = `${policy.showPeople ? '' : 'hidden '}py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition bg-neonpurple/15 text-neonpurple border border-neonpurple/40`;
bAct.className = `${policy.showActions ? '' : 'hidden '}py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition text-slate-400 hover:text-slate-200 border border-transparent`;
renderPeopleTab();
    }
}

function renderBankSummary(body) {
    if (activeLocationKey !== 'bank' || !body) return;
    const cash = typeof fmtMoney === 'function' ? fmtMoney(state.cash) : state.cash;
    const worth = typeof getNetWorth === 'function' ? getNetWorth() : (state.cash || 0);
    const worthText = typeof fmtMoney === 'function' ? fmtMoney(worth) : worth;
    const salaryText = typeof fmtMoney === 'function' ? fmtMoney(state.salary || 0) : (state.salary || 0);
    const debt = state.debt || 0;
    const card = document.createElement('div');
    card.className = 'p-3 rounded-2xl bg-appbg border border-slate-800 space-y-1.5';
    card.innerHTML = `
        <div class="flex items-center justify-between gap-2">
            <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">${typeof checkingName === 'function' ? checkingName(state) : 'Cash'}</span>
            <span class="text-sm font-extrabold font-mono-num text-neonemerald">${cash}</span>
        </div>
        <div class="flex items-center justify-between gap-2">
            <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Net worth</span>
            <span class="text-xs font-extrabold font-mono-num text-neonpurple">${worthText}</span>
        </div>
        <div class="flex items-center justify-between gap-2">
            <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Salary</span>
            <span class="text-[11px] font-mono-num text-slate-300">${salaryText}/yr</span>
        </div>
        ${debt > 0 ? `<div class="flex items-center justify-between gap-2"><span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Debt</span><span class="text-[11px] font-mono-num text-neonpink">${typeof fmtMoney === 'function' ? fmtMoney(debt) : debt}</span></div>` : ''}`;
    body.appendChild(card);
}

function renderActionsTab() {
    const body = document.getElementById('loc-modal-body');
    body.innerHTML = '';
    renderBankSummary(body);
    const acts = getActionsForLocation(activeLocationKey);
    if (!acts.length) {
        if (activeLocationKey !== 'bank') body.innerHTML = `<div class="p-4 rounded-2xl bg-appbg border border-slate-800 text-center text-xs text-slate-400">No actions available here right now.</div>`;
        return;
    }

    acts.forEach(act => {
        const scaledEnergy = 0;
        const ageLocked = act.minAge && state.age < act.minAge;
        const cashLocked = act.cost > 0 && state.cash < act.cost;
        const energyLocked = false;
        const locked = ageLocked || cashLocked;

        const row = document.createElement('button');
        row.type = "button";
        row.className = `w-full p-3 rounded-2xl border text-left transition flex items-center justify-between gap-3 ${locked ? 'bg-appbg/50 border-slate-800/70 opacity-60 cursor-not-allowed' : 'bg-appbg hover:bg-surface border-slate-800 hover:border-neoncyan/40'}`;
        const metaBits = [];
        if (act.cost > 0) metaBits.push(`Cost: ${fmtMoney(act.cost)}`);
        if (act.minAge) metaBits.push(`Age ${act.minAge}+`);

        row.innerHTML = `<div class="min-w-0"><div class="font-bold text-xs text-white truncate">${act.title}</div><p class="text-[11px] text-slate-400 mt-0.5">${act.desc}</p>${metaBits.length ? `<div class="text-[10px] font-mono-num text-slate-400 mt-1">${metaBits.join(' • ')}</div>` : ''}</div><span class="px-2 py-1 rounded-lg bg-surface border border-slate-700 text-[10px] font-bold text-neoncyan shrink-0">${ageLocked ? `Age ${act.minAge}+` : act.badge}</span>`;
        row.onclick = () => {
            if (ageLocked) { showToast(`Available at Age ${act.minAge}+`); return; }
            if (cashLocked) { showToast(`Need ${fmtMoney(act.cost)}`); return; }
            if (act.cost > 0) state.cash -= act.cost;
            const keepSubmenu = Boolean(act.isSubmenu);
            const prevActKey = _activeActivityKey;
            _activeActivityKey = `loc_${activeLocationKey}_${act.activityId || act.title}`;
            try {
                act.run();
            } finally {
                _activeActivityKey = prevActKey;
            }
            if (!keepSubmenu) {
                renderAll();
                if (!document.getElementById('location-modal').classList.contains('hidden')) renderActionsTab();
            }
        };
        body.appendChild(row);
    });
}

function renderPeopleTab() {
    const body = document.getElementById('loc-modal-body');
    body.innerHTML = '';
    const people = getPeopleForLocation(activeLocationKey);
    if (!people.length) {
        body.innerHTML = `<div class="p-4 rounded-2xl bg-appbg border border-slate-800 text-center text-xs text-slate-400">${activeLocationKey === 'home' && state.movedOut ? "You live on your own. Visit Parents' House on the map to see family!" : "No one is around here right now."}</div>`;
        return;
    }
    people.forEach(p => {
        const isBest = p.tier === 'Best Friend';
        const isRival = p.tier === 'Rival';
        const badge = isBest
            ? `<span class="px-1.5 py-[1px] rounded bg-neonamber/20 border border-neonamber/50 text-[8px] font-extrabold uppercase text-neonamber">Best Friend</span>`
            : (p.drifted ? `<span class="px-1.5 py-[1px] rounded bg-slate-800 border border-slate-600 text-[8px] font-bold uppercase text-slate-400">Drifting</span>`
                : (isRival ? `<span class="px-1.5 py-[1px] rounded bg-rose-500/20 border border-rose-500/40 text-[8px] font-extrabold uppercase text-rose-400">Rival</span>` : ''));
        const card = document.createElement('button');
        card.type = "button";
        card.className = "w-full p-3 rounded-2xl bg-appbg hover:bg-surface border border-slate-800 transition flex items-center justify-between gap-3 text-left";
        card.innerHTML = `<div class="flex items-center gap-2.5 min-w-0"><div class="w-11 h-11 rounded-2xl bg-surface border border-slate-700 overflow-hidden shrink-0">${buildCharacterSVG(p.appearance, p.age, 72, 85, p.gender, p.race || state.race)}</div><div class="min-w-0"><div class="flex items-center gap-1.5 flex-wrap"><h4 class="font-bold text-xs text-white truncate">${p.name}</h4>${badge}</div><p class="text-[11px] text-slate-400 truncate">${p.role} • Age ${p.age}</p><p class="text-[10px] text-slate-500 truncate">${p.meta || p.lifeStage || ''}</p></div></div><div class="text-right shrink-0"><span class="text-xs font-mono-num font-bold text-neonemerald">${p.rel}%</span><div class="text-[9px] text-slate-400">Bond</div></div>`;
        card.onclick = () => openPersonModal(p);
        body.appendChild(card);
    });
}

function openPersonModal(person) {
    document.getElementById('pm-portrait').innerHTML = buildCharacterSVG(person.appearance, person.age, 72, 85, person.gender, person.race || state.race);
    document.getElementById('pm-name').textContent = person.name;

    const tierBadge = document.getElementById('pm-tier-badge');
    if (person.tier === 'Best Friend') {
        tierBadge.textContent = "BEST FRIEND";
        tierBadge.className = "px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase bg-neonamber/20 border border-neonamber/50 text-neonamber";
        tierBadge.classList.remove('hidden');
    } else if (person.tier === 'Rival') {
        tierBadge.textContent = "RIVAL";
        tierBadge.className = "px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase bg-rose-500/20 border border-rose-500/40 text-rose-400";
        tierBadge.classList.remove('hidden');
    } else if (person.drifted) {
        tierBadge.textContent = "DRIFTING";
        tierBadge.className = "px-1.5 py-0.2 rounded text-[9px] font-bold uppercase bg-slate-800 border border-slate-600 text-slate-400";
        tierBadge.classList.remove('hidden');
    } else {
        tierBadge.classList.add('hidden');
    }

    document.getElementById('pm-role').textContent = `${person.role} • Age ${person.age}`;
    document.getElementById('pm-meta').textContent = person.meta || person.lifeStage || '';
    document.getElementById('pm-rel-val').textContent = `${person.rel}%`;
    document.getElementById('pm-rel-bar').style.width = `${person.rel}%`;

    const actBox = document.getElementById('pm-actions');
    if (actBox) actBox.innerHTML = '';

    document.getElementById('person-modal').classList.remove('hidden');
}

function closePersonModal() { document.getElementById('person-modal').classList.add('hidden'); }

