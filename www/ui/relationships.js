function openRelationshipsDrawer(filterKey = 'all') {
    activeRelFilter = filterKey || 'all';
    renderRelationshipsDrawer();
    document.getElementById('relationships-drawer').classList.remove('hidden');
}

function closeRelationshipsDrawer() {
    document.getElementById('relationships-drawer').classList.add('hidden');
}

function setRelFilter(key) {
    activeRelFilter = key;
    renderRelationshipsDrawer();
}

function spendTimeWithAll() {
    if (state.isDead) { showToast("This life has ended."); return; }
    const costEnergy = getScaledEnergyCost(15, state);
    if (state.stats.energy < costEnergy) {
        showToast(`Need ${costEnergy}⚡ Energy to spend time with everyone!`);
        return;
    }
    modStat('energy', -costEnergy);
    modStat('happy', 10);

    let bumpedCount = 0;
    let totalRelGain = 0;
    const bump = (p, amt = 4) => {
        if (!p) return;
        const res = modRelationship(p, amt);
        totalRelGain += res.applied;
        p.interactionsThisYear = (p.interactionsThisYear || 0) + 1;
        p.drifted = false;
        bumpedCount++;
    };

    if (state.partner) bump(state.partner, 5);
    if (state.familyTree) {
        bump(state.familyTree.mom, 4);
        bump(state.familyTree.dad, 4);
        (state.familyTree.siblings || []).forEach(s => bump(s, 4));
        (state.familyTree.maternalGrandparents || []).forEach(g => bump(g, 3));
        (state.familyTree.paternalGrandparents || []).forEach(g => bump(g, 3));
        (state.familyTree.auntUncleHouseholds || []).forEach(h => (h.members || []).forEach(m => bump(m, 2)));
    }
    (state.children || []).forEach(c => bump(c, 5));
    (state.friends || []).forEach(f => {
        bump(f, 5);
        evaluateFriendTier(f);
    });

    addLog(`Spent quality time with family & friends (${bumpedCount} people, +${totalRelGain}% combined rel) • +Happy.`);
    renderAll();
    renderRelationshipsDrawer();
    showToast(`Spent time with ${bumpedCount} people! (+${totalRelGain}% rel)`);
}

function renderRelationshipsDrawer() {
    const groups = getAllLivingRelationshipGroups(state);
    const totalCount = getTotalRelationshipsCount(state);
    const friendCap = getDynamicFriendCap(state);
    const friendCount = (state.friends || []).length;
    const spendCost = getScaledEnergyCost(15, state);

    document.getElementById('rd-total-badge').textContent = totalCount;
    document.getElementById('rd-cap-subtitle').textContent = `Friend Cap: ${friendCount} / ${friendCap} • Vibe: ${getDominantPlayerVibe(state)}`;
    document.getElementById('rd-spend-all-cost').textContent = `(-${spendCost}⚡)`;

    const spendBtn = document.getElementById('btn-spend-time-all');
    spendBtn.disabled = state.stats.energy < spendCost || state.isDead;
    spendBtn.className = spendBtn.disabled
        ? "flex-1 py-2 px-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-500 font-extrabold text-xs cursor-not-allowed flex items-center justify-center gap-1.5"
        : "flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-neonpurple to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-xs shadow-md transition flex items-center justify-center gap-1.5";

    const pillsBox = document.getElementById('rd-filter-pills');
    pillsBox.innerHTML = '';
    const filterDefs = [{ key: 'all', label: `All (${totalCount})` }, ...groups.map(g => ({ key: g.key, label: `${g.label}${g.items.length ? ` (${g.items.length})` : ''}` }))];

    filterDefs.forEach(fd => {
        const active = activeRelFilter === fd.key;
        const b = document.createElement('button');
        b.type = 'button';
        b.onclick = () => setRelFilter(fd.key);
        b.className = active
            ? "px-2.5 py-1 rounded-full bg-neonpurple text-white font-extrabold text-[10px] whitespace-nowrap shrink-0 shadow"
            : "px-2.5 py-1 rounded-full bg-cardbg hover:bg-surface border border-slate-700/90 text-slate-300 font-semibold text-[10px] whitespace-nowrap shrink-0 transition";
        b.textContent = fd.label;
        pillsBox.appendChild(b);
    });

    const body = document.getElementById('rd-list-body');
    body.innerHTML = '';

    const showEmptyPartner = typeof loveIsOpen === 'function' && loveIsOpen();
    const visibleGroups = activeRelFilter === 'all'
        ? groups.filter(g => g.items.length > 0 || (g.key === 'partner' && showEmptyPartner))
        : groups.filter(g => g.key === activeRelFilter);

    if (visibleGroups.length === 0) {
        body.innerHTML = `<div class="p-5 rounded-2xl bg-appbg border border-slate-800 text-center text-xs text-slate-400">No people in this category yet.</div>`;
        return;
    }

    visibleGroups.forEach(grp => {
        const sec = document.createElement('div');
        sec.className = "space-y-1.5";
        sec.innerHTML = `
            <div class="flex items-center justify-between px-1">
                <span class="text-[10px] font-extrabold uppercase tracking-wider ${grp.colorClass} flex items-center gap-1.5">
                    <i class="fa-solid ${grp.icon}"></i> ${grp.title}
                </span>
                <span class="text-[10px] font-mono-num text-slate-500">${grp.items.length}</span>
            </div>
        `;

        if (grp.items.length === 0) {
            const emptyNote = document.createElement('div');
            emptyNote.className = "p-3 rounded-2xl bg-appbg/60 border border-slate-800/80 text-[11px] text-slate-400 text-center";
            if (grp.key === 'partner' && typeof loveIsOpen === 'function' && loveIsOpen()) {
                emptyNote.innerHTML = '<div>No partner yet.</div>';
                const find = document.createElement('button');
                find.type = 'button';
                find.className = 'mt-2 w-full py-2 rounded-xl bg-neonpink/20 border border-neonpink/40 text-xs font-bold text-neonpink';
                find.textContent = 'Rinder';
                find.onclick = () => { if (typeof openPhoneApp === 'function') openPhoneApp('rinder'); };
                emptyNote.appendChild(find);
            } else if (grp.key === 'partner') {
                emptyNote.textContent = 'Love starts at 16.';
            } else if (grp.key === 'kids') {
                emptyNote.textContent = 'No children yet.';
            } else {
                emptyNote.textContent = `No ${grp.title.toLowerCase()} yet.`;
            }
            sec.appendChild(emptyNote);
        } else {
            grp.items.forEach(person => {
                const isBest = person.tier === 'Best Friend';
                const isRival = person.tier === 'Rival' || grp.key === 'rivals';
                const loveLabel = person.loveStatus === 'married' ? 'Married' : (person.loveStatus === 'engaged' ? 'Engaged' : (person.loveStatus === 'mistress' ? 'Mistress' : (person.loveStatus === 'sneak' ? 'Sneaking' : (person.loveStatus === 'scorned' ? 'Cut off' : (person.loveStatus === 'committed' ? 'Committed' : (person.familyMatch ? 'Family match' : 'Dating'))))));
                const loveHTML = person.loveStatus
                    ? `<span class="px-1.5 py-[1px] rounded bg-neonpink/15 border border-neonpink/30 text-[8px] font-extrabold uppercase text-neonpink">${loveLabel}</span>`
                    : '';
                const badgeHTML = loveHTML || (isBest
                    ? `<span class="px-1.5 py-[1px] rounded bg-neonamber/20 border border-neonamber/50 text-[8px] font-extrabold uppercase text-neonamber">Best Friend</span>`
                    : (person.drifted
                        ? `<span class="px-1.5 py-[1px] rounded bg-slate-800 border border-slate-600 text-[8px] font-bold uppercase text-slate-400">Drifting</span>`
                        : (isRival ? `<span class="px-1.5 py-[1px] rounded bg-rose-500/20 border border-rose-500/40 text-[8px] font-extrabold uppercase text-rose-400">Rival</span>` : '')));

                const relColor = isRival ? 'text-rose-400' : (person.rel >= 80 ? 'text-neonemerald' : (person.rel >= 45 ? 'text-neoncyan' : 'text-neonamber'));

                const card = document.createElement('button');
                card.type = 'button';
                card.className = "w-full p-2.5 rounded-2xl bg-appbg hover:bg-surface border border-slate-800 hover:border-neonpurple/40 transition flex items-center justify-between gap-2.5 text-left";
                card.innerHTML = `
                    <div class="flex items-center gap-2.5 min-w-0">
                        <div class="w-10 h-10 rounded-xl bg-surface border border-slate-700 overflow-hidden shrink-0">${buildCharacterSVG(person.appearance, person.age, 72, 85, person.gender, person.race || state.race)}</div>
                        <div class="min-w-0">
                            <div class="flex items-center gap-1.5 flex-wrap">
                                <h4 class="font-bold text-xs text-white truncate">${person.name}</h4>
                                ${badgeHTML}
                            </div>
                            <p class="text-[10px] text-slate-400 truncate mt-0.5">${person.role} • Age ${person.age}${person.vibe ? ` • ${person.vibe}` : ''}</p>
                        </div>
                    </div>
                    <div class="text-right shrink-0">
                        <span class="text-xs font-mono-num font-extrabold ${relColor}">${person.rel}%</span>
                    </div>
                `;
                card.onclick = () => openPersonModal(person);
                sec.appendChild(card);
            });
            if (grp.key === 'partner' && typeof loveIsOpen === 'function' && loveIsOpen()) {
                const app = document.createElement('button');
                app.type = 'button';
                app.className = 'w-full py-2 rounded-xl bg-neonpink/15 border border-neonpink/30 text-[11px] font-bold text-neonpink';
                app.textContent = 'Rinder';
                app.onclick = () => { if (typeof openPhoneApp === 'function') openPhoneApp('rinder'); };
                sec.appendChild(app);
            }
        }

        body.appendChild(sec);
    });
}

function toggleHamburgerMenu() { document.getElementById('hamburger-menu').classList.toggle('hidden'); }
function closeHamburgerMenu() { document.getElementById('hamburger-menu').classList.add('hidden'); }
