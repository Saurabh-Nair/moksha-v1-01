function renderAll() {
    if (typeof professionalismWatch === 'function') professionalismWatch(state);
    if (typeof careerWatch === 'function') careerWatch(state);
    if (typeof schoolWatch === 'function') schoolWatch(state);
    if (typeof syncCharacterBars === 'function') syncCharacterBars(state);
    else if (typeof ensureCharacter === 'function') ensureCharacter(state);
    const prof = getLooksHealthProfile(state.stats.looks, state.stats.health);
    const charSVG = buildCharacterSVG(state.appearance, state.age, state.stats.looks, state.stats.health, state.gender, state.race);
    const placeCode = typeof countryCode === 'function' ? countryCode(state.country) : '';

    document.getElementById('hud-name').textContent = state.name;
    document.getElementById('hud-age-badge').textContent = `Age ${state.age}`;
    document.getElementById('hud-place').textContent = placeCode ? `${state.city} · ${placeCode}` : (state.city || '');

    const mainTop = document.getElementById('btn-main-top');
    const mainVal = document.getElementById('btn-main-val');
    const plusOneBtn = document.getElementById('btn-age-plus-one');
    if (isSemesterModeActive()) {
        const termName = getCurrentTermName();
        mainTop.textContent = termName;
        mainTop.className = termName === 'SUMMER'
            ? 'text-[8px] uppercase tracking-wide font-extrabold opacity-90 leading-none'
            : 'text-[10px] uppercase tracking-wider font-extrabold opacity-90 leading-none';
        mainVal.textContent = "+";
        plusOneBtn.classList.remove('hidden');
        plusOneBtn.classList.add('flex');
    } else {
        mainTop.textContent = "AGE";
        mainTop.className = 'text-[10px] uppercase tracking-wider font-extrabold opacity-90 leading-none';
        mainVal.textContent = "+";
        plusOneBtn.classList.add('hidden');
        plusOneBtn.classList.remove('flex');
    }

    document.getElementById('hud-cash').textContent = fmtMoney(state.cash);
    document.getElementById('hud-avatar').innerHTML = charSVG;
    document.getElementById('hud-avatar').className = `h-full w-full rounded-xl bg-gradient-to-br from-neoncyan/20 to-neonpurple/30 border-2 flex items-center justify-center overflow-hidden transition-all duration-300 ${prof.ringBorder}`;
    document.getElementById('pin-avatar-box').innerHTML = charSVG;

    ['smart', 'happy', 'looks', 'health', 'energy'].forEach(k => {
        let v = clamp(state.stats[k] ?? 0);
        if (k === 'energy' && typeof currentEnergyCap === 'function') {
            const cap = currentEnergyCap(state);
            v = cap > 0 ? clamp(Math.round(((state.stats.energy || 0) / cap) * 100)) : 0;
            document.getElementById(`val-${k}`).textContent = `${state.stats.energy || 0}`;
        } else {
            document.getElementById(`val-${k}`).textContent = `${v}%`;
        }
        document.getElementById(`bar-${k}`).style.width = `${v}%`;
    });

    const characterModal = document.getElementById('character-modal');
    if (characterModal && !characterModal.classList.contains('hidden') && typeof renderCharacterSheet === 'function') {
        renderCharacterSheet();
    }

    document.getElementById('footer-rel-count').textContent = getTotalRelationshipsCount(state);
    const phoneBtn = document.getElementById('btn-phone');
    const phoneIcon = document.getElementById('btn-phone-icon');
    const phoneLabel = document.getElementById('btn-phone-label');
    const phoneOpen = typeof phoneUnlocked === 'function' ? phoneUnlocked(state) : (state.age || 0) >= 10;
    if (phoneBtn) {
        phoneBtn.title = phoneOpen ? 'Phone' : 'Phone unlocks at age 10';
        phoneBtn.className = phoneOpen
            ? 'absolute right-2.5 bg-appbg/95 hover:bg-surface border border-neonpink/45 hover:border-neonpink rounded-2xl px-2.5 py-1.5 flex flex-col items-center justify-center transition group'
            : 'absolute right-2.5 bg-appbg/70 border border-slate-700 rounded-2xl px-2.5 py-1.5 flex flex-col items-center justify-center transition opacity-60';
    }
    if (phoneIcon) {
        phoneIcon.className = phoneOpen
            ? 'fa-solid fa-mobile-screen text-neonpink text-sm group-hover:scale-110 transition'
            : 'fa-solid fa-lock text-slate-400 text-sm';
    }
    if (phoneLabel) phoneLabel.textContent = phoneOpen ? 'Phone' : 'Age 10';
    renderLifeFeed();
    if (!document.getElementById('relationships-drawer').classList.contains('hidden')) {
        renderRelationshipsDrawer();
    }

    renderMapButtons();
    if (typeof fitMapCamera === 'function') fitMapCamera();
    if (!document.getElementById('location-modal').classList.contains('hidden')) {
        updateSchoolSubHeader();
        document.getElementById('people-count-badge').textContent = getPeopleForLocation(activeLocationKey).length;
        if (activeModalTab === 'actions') renderActionsTab();
        else renderPeopleTab();
    }
    if (state.lifeStarted && !state.isDead && !state.archived && typeof persistActiveLife === 'function') {
        try { persistActiveLife(state); } catch (e) {}
    }
}

function renderLifeFeed() {
    const list = document.getElementById('life-feed-list');
    if (!list) return;
    list.replaceChildren();
    (state.logs || []).slice(0, 24).forEach((entry, index) => {
        const row = document.createElement('div');
        row.className = index === 0
            ? 'flex items-start gap-2 rounded-xl bg-surface/90 border border-neoncyan/30 px-2 py-1.5'
            : 'flex items-start gap-2 px-2 py-1';
        const age = document.createElement('span');
        age.className = 'shrink-0 mt-0.5 px-1 py-0.5 rounded bg-slate-800 text-neoncyan font-mono-num text-[9px] font-bold';
        age.textContent = `Age ${entry.age ?? 0}`;
        const copy = document.createElement('div');
        copy.className = 'min-w-0';
        const line = document.createElement('p');
        line.className = index === 0
            ? 'text-[12px] leading-snug text-white'
            : 'text-[11px] leading-snug text-slate-300';
        const view = Object.assign({}, state, { age: entry.age ?? state.age });
        line.textContent = typeof storyFeedLine === 'function'
            ? storyFeedLine(entry.text, entry.thought || '', view)
            : (entry.text || '');
        copy.appendChild(line);
        row.append(age, copy);
        list.append(row);
    });
}

let toastTimer = null;
function showToast(msg) {
    const el = document.getElementById('toast');
    document.getElementById('toast-msg').textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2200);
}
