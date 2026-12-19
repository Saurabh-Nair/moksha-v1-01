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
            acts.push({ title: "Move Out on Your Own", desc: `Shelter (free), rent, or buy • Pressure: ${state.parentPressure}%`, cost: 0, energy: 10, badge: "Move Out", run: () => { closeLocationModal(); openHousingModal("Voluntary Move-Out", "Select how you want to move out of your parents' home."); } });
        }
        if (state.movedOut && state.housingType !== 'owned') {
            acts.push({ title: "Change Housing (Shelter / Rent / Buy)", desc: "Switch between free shelter, rental, or home purchase", cost: 0, energy: 5, badge: "Housing", run: () => { closeLocationModal(); openHousingModal("Housing Options", "Choose a free shelter, rent a place, or buy a home."); } });
        }
        acts.push({ title: "Rest & Recharge", desc: "Recover energy and mood", cost: 0, energy: -35, badge: "+35 Energy", run: () => { modStat('happy', 6); addLog("Rested and recharged energy."); showToast("+35 Energy!"); } });
        acts.push({ title: "Self-Study", desc: "Boost Smart", cost: 0, energy: 15, badge: "+Smart", run: () => { modStat('smart', 8); addLog("Spent time studying."); showToast("+Smart!"); } });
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
                modStat('happy', 12);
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
        return [{ title: `Visit ${sideLabel} Grandparents`, desc: `Spend quality time with your ${sideLabel.toLowerCase()} grandparents`, cost: 0, energy: 10, badge: "+Smart +Happy", run: () => {
            getPeopleForLocation(locKey).forEach(g => modRelationship(g, 9));
            modStat('smart', 6); modStat('happy', 12);
            if (typeof nudgeCharacter === 'function') nudgeCharacter('generosity', 4);
            addLog(`Visited your ${sideLabel.toLowerCase()} grandparents.`); showToast(`Great visit with ${sideLabel} GP!`);
            if (typeof renderAll === 'function') renderAll();
        } }];
    }
    if (locKey.startsWith('au_house_')) {
        const h = (state.familyTree?.auntUncleHouseholds || []).find(item => item.id === locKey);
        return [{ title: `Visit ${h ? h.head.name : 'Family'}`, desc: "Spend time with your aunt/uncle, spouse & cousins", cost: 0, energy: 12, badge: "+Happy +Rel", run: () => {
            getPeopleForLocation(locKey).forEach(p => modRelationship(p, 8));
            modStat('happy', 13);
            if (typeof nudgeCharacter === 'function') nudgeCharacter('generosity', 4);
            addLog(`Visited ${h ? h.head.name : 'extended family'}.`); showToast("Fun family visit!");
            if (typeof renderAll === 'function') renderAll();
        } }];
    }
    if (locKey === 'park') {
        return [
            { title: "Walk & Jog in Park", desc: "Boost Happy, Health & Athletics", cost: 0, energy: 10, badge: "+Happy +Fit", run: () => {
                modStat('happy', 8); modStat('health', 4); modStat('athletic', 5);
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
                desc: "Intensive study session • Boosts Smart & GPA/Grades",
                cost: 0,
                energy: 15,
                badge: "+Smart +GPA",
                run: () => {
                    modStat('smart', 7);
                    modStat('happy', -2);
                    modGPA(0.18);
                    const g = getFormattedGradeInfo(state);
                    addLog(`Studied harder at ${state.schoolName || state.courseName || 'School'} • Standing: ${g.text}.`);
                    updateSchoolSubHeader();
                    showToast(`Smart +7 • ${g.text}`);
                }
            });
            schoolActs.push({
                title: "Nurse's Room",
                desc: "Rest & get checked up by the campus nurse",
                cost: 0,
                energy: -20,
                badge: "+Health +20⚡",
                run: () => {
                    modStat('health', 12);
                    modStat('happy', 4);
                    addLog("Visited the school nurse's room for rest and care.");
                    showToast("+12 Health • +20 Energy");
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
                        modStat('happy', 7);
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
        { title: "Workout Session", desc: "Boost Health, Athletics & Looks (16+)", cost: localCost(25), energy: 20, minAge: 16, badge: "+Fit +Looks", run: () => { modStat('health', 10); modStat('athletic', 8); modStat('looks', 7); addLog("Completed a workout session."); showToast("+Fit +Looks!"); } },
        { title: "See who's at the gym", desc: "You might meet someone. They can still say no.", cost: 0, energy: 6, minAge: 16, badge: "Meet", run: () => { if (typeof loveMeetSomeone === 'function') loveMeetSomeone('gym', 'gym'); } }
    ];
    if (locKey === 'library') return [
        { title: "Read", desc: "Quiet time with a book", cost: 0, energy: 8, badge: "+Smart", run: () => { modStat('smart', 5); addLog("Read at the library."); showToast("+Smart"); } },
        { title: "See who's at the library", desc: "You might meet someone. They can still say no.", cost: 0, energy: 6, minAge: 16, badge: "Meet", run: () => { if (typeof loveMeetSomeone === 'function') loveMeetSomeone('library', 'library'); } }
    ];
    if (locKey === 'club') return [{ title: "Night Out", desc: "Boost Happy (18+)", cost: localCost(90), energy: 20, minAge: 18, badge: "+Happy", run: () => { modStat('happy', 18); if (typeof nudgeCharacter === 'function') nudgeCharacter('lust', 2); addLog("Had a night out at the club."); showToast("+Happy!"); if (typeof renderAll === 'function') renderAll(); } }];
    if (locKey === 'hospital') return [{ title: "Medical Checkup", desc: "Restore Health", cost: localCost(120), energy: 10, badge: "+Health", run: () => { modStat('health', 25); addLog("Completed a medical checkup."); showToast("+Health!"); } }];
    if (locKey === 'bank') {
        const acts = [{ title: "Deposit Savings Bonus", desc: "Earn interest on current cash", cost: 0, energy: 5, minAge: 14, badge: "+5% Cash", run: () => { const bonus = Math.max(localCost(10), Math.round(state.cash * 0.05)); state.cash += bonus; addLog(`Earned ${fmtMoney(bonus)} in bank yield.`); showToast(`+${fmtMoney(bonus)}`); } }];
        acts.push({ title: "Buy or Sell Assets", desc: "A phone, a bike, or a car. Each one adds a yearly bill.", cost: 0, energy: 0, minAge: 8, badge: "Assets", run: () => { closeLocationModal(); if (typeof openAssetShop === 'function') openAssetShop(); } });
        if ((state.debt || 0) > 0) {
            const payAmt = Math.min(state.cash, state.debt);
            acts.push({ title: `Pay Down Debt (${fmtMoney(payAmt)})`, desc: `Remaining debt: ${fmtMoney(state.debt)}`, cost: payAmt, energy: 5, badge: "Pay Debt", run: () => { state.debt = Math.max(0, state.debt - payAmt); addLog(`Paid ${fmtMoney(payAmt)} toward debt.`); showToast("Debt reduced!"); } });
        }
        return acts;
    }
    if (locKey === 'alley') return [{ title: "Risky Side Hustle", desc: "High-risk quick cash (14+)", cost: 0, energy: 20, minAge: 14, badge: "Risky", run: () => { if (Math.random() < 0.55) { const gain = localCost(450); state.cash += gain; if (typeof nudgeCharacter === 'function') nudgeCharacter('street', 4); addLog(`Side hustle paid off (+${fmtMoney(gain)}).`); showToast(`+${fmtMoney(gain)}!`); } else { modStat('health', -12); modStat('happy', -8); addLog("Side hustle went wrong."); showToast("Hustle went sideways!"); } if (typeof renderAll === 'function') renderAll(); } }];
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

function renderActionsTab() {
    const body = document.getElementById('loc-modal-body');
    body.innerHTML = '';
    const acts = getActionsForLocation(activeLocationKey);
    if (!acts.length) { body.innerHTML = `<div class="p-4 rounded-2xl bg-appbg border border-slate-800 text-center text-xs text-slate-400">No actions available here right now.</div>`; return; }

    acts.forEach(act => {
        const scaledEnergy = act.energy > 0 ? getScaledEnergyCost(act.energy, state) : act.energy;
        const ageLocked = act.minAge && state.age < act.minAge;
        const cashLocked = act.cost > 0 && state.cash < act.cost;
        const energyLocked = scaledEnergy > 0 && state.stats.energy < scaledEnergy;
        const locked = ageLocked || cashLocked || energyLocked;

        const row = document.createElement('button');
        row.type = "button";
        row.className = `w-full p-3 rounded-2xl border text-left transition flex items-center justify-between gap-3 ${locked ? 'bg-appbg/50 border-slate-800/70 opacity-60 cursor-not-allowed' : 'bg-appbg hover:bg-surface border-slate-800 hover:border-neoncyan/40'}`;
        const metaBits = [];
        if (act.cost > 0) metaBits.push(`Cost: ${fmtMoney(act.cost)}`);
        if (scaledEnergy > 0) metaBits.push(`Energy: -${scaledEnergy}`);
        if (scaledEnergy < 0) metaBits.push(`Energy: +${Math.abs(scaledEnergy)}`);
        if (act.minAge) metaBits.push(`Age ${act.minAge}+`);

        row.innerHTML = `<div class="min-w-0"><div class="font-bold text-xs text-white truncate">${act.title}</div><p class="text-[11px] text-slate-400 mt-0.5">${act.desc}</p>${metaBits.length ? `<div class="text-[10px] font-mono-num text-slate-400 mt-1">${metaBits.join(' • ')}</div>` : ''}</div><span class="px-2 py-1 rounded-lg bg-surface border border-slate-700 text-[10px] font-bold text-neoncyan shrink-0">${ageLocked ? `Age ${act.minAge}+` : act.badge}</span>`;
        row.onclick = () => {
            if (ageLocked) { showToast(`Available at Age ${act.minAge}+`); return; }
            if (cashLocked) { showToast(`Need ${fmtMoney(act.cost)}`); return; }
            if (energyLocked) { showToast(`Need ${scaledEnergy} Energy`); return; }
            if (act.cost > 0) state.cash -= act.cost;
            if (scaledEnergy !== 0) modStat('energy', -scaledEnergy);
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
        card.innerHTML = `<div class="flex items-center gap-2.5 min-w-0"><div class="w-11 h-11 rounded-2xl bg-surface border border-slate-700 overflow-hidden shrink-0">${buildCharacterSVG(p.appearance, p.age, 72, 85)}</div><div class="min-w-0"><div class="flex items-center gap-1.5 flex-wrap"><h4 class="font-bold text-xs text-white truncate">${p.name}</h4>${badge}</div><p class="text-[11px] text-slate-400 truncate">${p.role} • Age ${p.age}</p><p class="text-[10px] text-slate-500 truncate">${p.meta || p.lifeStage || ''}</p></div></div><div class="text-right shrink-0"><span class="text-xs font-mono-num font-bold text-neonemerald">${p.rel}%</span><div class="text-[9px] text-slate-400">Bond</div></div>`;
        card.onclick = () => openPersonModal(p);
        body.appendChild(card);
    });
}

function openPersonModal(person) {
    document.getElementById('pm-portrait').innerHTML = buildCharacterSVG(person.appearance, person.age, 72, 85);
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
    actBox.innerHTML = '';

    const isParentPerson = person.role === 'Mother' || person.role === 'Father';
    if (isParentPerson && state.age < 19 && state.familyTree) {
        const askInfo = getAskParentsMoneyStatus(state);
        const askBtn = document.createElement('button');
        askBtn.type = "button";
        askBtn.className = askInfo.eligible
            ? "col-span-2 p-2.5 rounded-xl bg-neonemerald/15 hover:bg-neonemerald/25 border border-neonemerald/40 text-xs font-bold text-neonemerald flex items-center justify-between"
            : "col-span-2 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-bold text-slate-500 flex items-center justify-between cursor-not-allowed";
        askBtn.innerHTML = `<span><i class="fa-solid fa-hand-holding-dollar mr-1.5"></i>${getAgeBasedAskLabel(state)}</span><span class="text-[10px] font-mono-num">${askInfo.eligible ? `${askInfo.odds}% odds` : askInfo.reason}</span>`;
        askBtn.onclick = () => {
            if (!askInfo.eligible) { showToast(askInfo.reason); return; }
            askParentsForMoney(person);
            openPersonModal(person);
        };
        actBox.appendChild(askBtn);
    }

    const standardSocial = !isParentPerson && !person.isFaculty;
    if (person.isManager) {
        const m1 = document.createElement('button');
        m1.type = "button";
        m1.className = "p-2.5 rounded-xl bg-appbg hover:bg-surface border border-slate-700 text-xs font-bold text-neoncyan text-left";
        m1.innerHTML = `Compliment <span class="block text-[10px] text-slate-400 font-normal">+Rel • Rapport</span>`;
        m1.onclick = () => {
            const res = modRelationship(person, 6, state, { activityKey: 'rel_compliment_mgr' });
            person.interactionsThisYear = (person.interactionsThisYear || 0) + 1;
            addLog(`Complimented manager ${person.name} (+${res.applied}% rel).`);
            renderAll(); openPersonModal(person); showToast(res.applied > 0 ? `+${res.applied}% rel` : `Compliment maxed ${getTimePeriodInfo().label} — try another!`);
        };

        const m2 = document.createElement('button');
        m2.type = "button";
        m2.className = "p-2.5 rounded-xl bg-appbg hover:bg-surface border border-slate-700 text-xs font-bold text-neonemerald text-left";
        m2.innerHTML = `Career Mentoring <span class="block text-[10px] text-slate-400 font-normal">+Smart +Raise Odds</span>`;
        m2.onclick = () => {
            const c = getScaledEnergyCost(12, state);
            if (state.stats.energy < c) { showToast(`Need ${c} Energy`); return; }
            modStat('energy', -c);
            modStat('smart', 5, { activityKey: 'rel_career_mentoring' });
            const res = modRelationship(person, 5, state, { activityKey: 'rel_career_mentoring' });
            person.interactionsThisYear = (person.interactionsThisYear || 0) + 1;
            if (person.rel >= 78 && Math.random() < 0.25) {
                const bump = Math.round((state.salary || localWage(45000)) * 0.08);
                state.salary = (state.salary || 0) + bump;
                addLog(`Mentoring with ${person.name} led to a ${fmtMoney(bump)}/yr merit raise!`);
                showToast(`Merit raise! +${fmtMoney(bump)}/yr`);
            } else {
                addLog(`Had a career mentoring 1:1 with ${person.name} (+Smart, +${res.applied}% rel).`);
                showToast(`Mentoring complete! (+${res.applied}% rel)`);
            }
            renderAll(); openPersonModal(person);
        };
        actBox.appendChild(m1); actBox.appendChild(m2);
    }
    if (person.isFaculty) {
        const b1 = document.createElement('button');
        b1.type = "button";
        b1.className = "p-2.5 rounded-xl bg-appbg hover:bg-surface border border-slate-700 text-xs font-bold text-neoncyan text-left";
        b1.innerHTML = `Compliment <span class="block text-[10px] text-slate-400 font-normal">+Rel • Standing</span>`;
        b1.onclick = () => {
            const res = modRelationship(person, 6, state, { activityKey: 'rel_compliment_fac' });
            person.interactionsThisYear = (person.interactionsThisYear || 0) + 1;
            if (person.rel >= 65 && state.disciplinaryStanding !== "Good Standing" && Math.random() < 0.65) {
                state.disciplinaryStanding = "Good Standing";
                addLog(`Apologized to ${person.name} and restored Good Standing.`);
            } else {
                addLog(`Complimented ${person.name} (+${res.applied}% rel).`);
            }
            renderAll(); openPersonModal(person); showToast(res.applied > 0 ? `+${res.applied}% rel` : `Compliment maxed ${getTimePeriodInfo().label} — try another!`);
        };

        const b2 = document.createElement('button');
        b2.type = "button";
        b2.className = "p-2.5 rounded-xl bg-appbg hover:bg-surface border border-slate-700 text-xs font-bold text-neonemerald text-left";
        b2.innerHTML = `Ask Extra Tutoring <span class="block text-[10px] text-slate-400 font-normal">+Smart +GPA</span>`;
        b2.onclick = () => {
            const c = getScaledEnergyCost(12, state);
            if (state.stats.energy < c) { showToast(`Need ${c} Energy`); return; }
            modStat('energy', -c);
            modStat('smart', 6, { activityKey: 'rel_extra_tutoring' });
            modGPA(0.14);
            const res = modRelationship(person, 4, state, { activityKey: 'rel_extra_tutoring' });
            person.interactionsThisYear = (person.interactionsThisYear || 0) + 1;
            const g = getFormattedGradeInfo(state);
            addLog(`Got extra tutoring from ${person.name} (+Smart, ${g.text}, +${res.applied}% rel).`);
            updateSchoolSubHeader();
            renderAll(); openPersonModal(person); showToast(`Tutoring complete! ${g.text}`);
        };
        actBox.appendChild(b1); actBox.appendChild(b2);
    }
    if (standardSocial) {
        const b1 = document.createElement('button');
        b1.type = "button";
        b1.className = "p-2.5 rounded-xl bg-appbg hover:bg-surface border border-slate-700 text-xs font-bold text-white text-left";
        b1.innerHTML = `Chat <span class="block text-[10px] text-neonemerald font-normal">+Rel • +Happy</span>`;
        b1.onclick = () => {
            const res = modRelationship(person, 7, state, { activityKey: 'rel_chat' });
            person.interactionsThisYear = (person.interactionsThisYear || 0) + 1;
            person.drifted = false;
            evaluateFriendTier(person);
            modStat('happy', 5, { activityKey: `rel_chat_${person.id}` });
            addLog(`Had a great chat with ${person.name} (+${res.applied}% rel).`);
            renderAll(); openPersonModal(person); showToast(res.applied > 0 ? `Chatted (+${res.applied}% rel)` : `Chat maxed ${getTimePeriodInfo().label} — try Gift or another activity!`);
        };

        const giftCost = localCost(40);
        const b2 = document.createElement('button');
        b2.type = "button";
        b2.className = "p-2.5 rounded-xl bg-appbg hover:bg-surface border border-slate-700 text-xs font-bold text-white text-left";
        b2.innerHTML = `Gift (${fmtMoney(giftCost)}) <span class="block text-[10px] text-neoncyan font-normal">+Rel</span>`;
        b2.onclick = () => {
            if (state.cash < giftCost) { showToast(`Need ${fmtMoney(giftCost)}`); return; }
            state.cash -= giftCost;
            const res = modRelationship(person, 11, state, { activityKey: 'rel_gift' });
            person.interactionsThisYear = (person.interactionsThisYear || 0) + 1;
            person.drifted = false;
            evaluateFriendTier(person);
            if (typeof nudgeCharacter === 'function') nudgeCharacter('generosity', 4);
            addLog(`Gave a gift to ${person.name} (+${res.applied}% rel).`);
            renderAll(); openPersonModal(person); showToast(res.applied > 0 ? `Gift given (+${res.applied}% rel)!` : `Gift maxed ${getTimePeriodInfo().label} — try another activity!`);
        };
        actBox.appendChild(b1); actBox.appendChild(b2);

        const isFriend = (state.friends || []).some(f => f.id === person.id);
        if (isFriend && person.tier !== 'Rival') {
            const b3 = document.createElement('button');
            b3.type = "button";
            b3.className = "col-span-2 p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/35 text-xs font-bold text-rose-300 flex items-center justify-between";
            b3.innerHTML = `<span><i class="fa-solid fa-fire mr-1.5"></i>Argue / Push Away</span><span class="text-[10px] font-normal">-Rel • Rival Risk</span>`;
            b3.onclick = () => {
                modRelationship(person, -26);
                modStat('happy', -5);
                if (person.rel <= 25) {
                    promoteFriendToRival(person, "Heated argument");
                    closePersonModal();
                } else {
                    addLog(`Had a heated argument with ${person.name} (-26% rel).`);
                    openPersonModal(person);
                }
                renderAll();
                if (!document.getElementById('relationships-drawer').classList.contains('hidden')) renderRelationshipsDrawer();
                showToast(`Argument with ${person.name}`);
            };
            actBox.appendChild(b3);
        }
    }

    document.getElementById('person-modal').classList.remove('hidden');
}

function closePersonModal() { document.getElementById('person-modal').classList.add('hidden'); }

function openHousingModal(title, reasonText) {
    const pill = document.getElementById('hm-pill');
    if (pill) pill.textContent = 'Housing';
    document.getElementById('hm-title').textContent = title;
    document.getElementById('hm-reason').textContent = reasonText;
    const cards = document.getElementById('hm-cards');
    cards.innerHTML = '';

    const homePrice = typeof homePriceFor === 'function' ? homePriceFor(state) : (COUNTRY_DATA[state.country] || COUNTRY_DATA.USA).homePrice;
    const fit = typeof suggestedLifestyle === 'function' ? suggestedLifestyle(state) : 'modest';

    const shCard = document.createElement('div');
    shCard.className = "p-3.5 rounded-2xl bg-appbg border border-slate-700 space-y-2";
    shCard.innerHTML = `<div class="flex items-center justify-between"><span class="font-bold text-xs text-white">Free Community Shelter</span><span class="px-2 py-0.5 rounded bg-neonemerald/15 text-[10px] font-bold text-neonemerald">FREE</span></div><p class="text-[11px] text-slate-400">Costs $0 • Slight Happy & Health penalty each year until you rent or buy.</p><button type="button" class="w-full py-2 rounded-xl bg-surface hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white">Stay at Shelter</button>`;
    shCard.querySelector('button').onclick = () => { state.movedOut = true; state.housingType = 'shelter'; state.housingLifestyle = null; addLog("Moved into a free community shelter."); closeHousingModal(); renderAll(); showToast("Housing: Shelter"); };
    cards.appendChild(shCard);

    const lifestyleOrder = (typeof getEconomics === 'function' && getEconomics().lifestyleOrder) || ['basic', 'simple', 'modest', 'comfortable', 'high'];
    lifestyleOrder.forEach(lifestyle => {
        const bill = housingBill(Object.assign({}, state, { movedOut: true, housingType: 'rent' }), lifestyle);
        const label = (getEconomics().lifestyleLabel || {})[lifestyle] || lifestyle;
        const canRent = state.cash >= bill.annualRent;
        const fits = lifestyle === fit;
        const rnCard = document.createElement('div');
        rnCard.className = "p-3.5 rounded-2xl bg-appbg border border-neoncyan/40 space-y-2";
        rnCard.innerHTML = `<div class="flex items-center justify-between gap-2"><span class="font-bold text-xs text-white">${label} in ${state.city}</span><span class="px-2 py-0.5 rounded bg-neoncyan/15 text-[10px] font-mono-num font-bold text-neoncyan">${fmtMoney(bill.monthly)}/mo</span></div><p class="text-[11px] text-slate-400">Place ×${bill.place.toFixed(2)} · Life ×${bill.lifeFactor.toFixed(2)} · Rent ${fmtMoney(bill.annualRent)}/yr · Living ${fmtMoney(bill.livingMonthly)}/mo (${fmtMoney(bill.living)}/yr)${fits ? ' · Fits your pay' : ''}</p><button type="button" ${!canRent ? 'disabled' : ''} class="w-full py-2 rounded-xl text-xs font-bold ${canRent ? 'bg-neoncyan/20 hover:bg-neoncyan/30 border border-neoncyan/40 text-neoncyan' : 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed'}">${canRent ? `Rent (${fmtMoney(bill.annualRent)}/yr)` : `Need ${fmtMoney(bill.annualRent)}`}</button>`;
        if (canRent) rnCard.querySelector('button').onclick = () => {
            state.cash -= bill.annualRent;
            state.movedOut = true;
            state.housingType = 'rent';
            state.housingLifestyle = lifestyle;
            addLog(`Rented a ${label.toLowerCase()} place in ${state.city} (${fmtMoney(bill.monthly)}/mo).`);
            closeHousingModal();
            renderAll();
            showToast('Rented apartment!');
        };
        cards.appendChild(rnCard);
    });

    const byCard = document.createElement('div');
    byCard.className = "p-3.5 rounded-2xl bg-appbg border border-neonpurple/40 space-y-2";
    const canBuy = state.cash >= homePrice;
    byCard.innerHTML = `<div class="flex items-center justify-between"><span class="font-bold text-xs text-white">Buy a Home</span><span class="px-2 py-0.5 rounded bg-neonpurple/15 text-[10px] font-mono-num font-bold text-neonpurple">${fmtMoney(homePrice)}</span></div><p class="text-[11px] text-slate-400">Permanent asset • Boosts Net Worth & removes yearly rent.</p><button type="button" ${!canBuy ? 'disabled' : ''} class="w-full py-2 rounded-xl text-xs font-bold ${canBuy ? 'bg-neonpurple/20 hover:bg-neonpurple/30 border border-neonpurple/40 text-neonpurple' : 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed'}">${canBuy ? `Buy Home (${fmtMoney(homePrice)})` : `Need ${fmtMoney(homePrice)}`}</button>`;
    if (canBuy) byCard.querySelector('button').onclick = () => {
        state.cash -= homePrice;
        state.movedOut = true;
        state.housingType = 'owned';
        state.housingLifestyle = fit;
        state.assets.push({ name: `${state.city} Home`, value: homePrice });
        addLog(`Bought a home in ${state.city} for ${fmtMoney(homePrice)}!`);
        closeHousingModal();
        renderAll();
        showToast("Home purchased!");
    };
    cards.appendChild(byCard);

    document.getElementById('housing-modal').classList.remove('hidden');
}

function closeHousingModal() { document.getElementById('housing-modal').classList.add('hidden'); }
