function renderAll() {
    if (typeof professionalismWatch === 'function') professionalismWatch(state);
    if (typeof careerWatch === 'function') careerWatch(state);
    if (typeof schoolWatch === 'function') schoolWatch(state);
    const stage = getLifeStageInfo(state.age);
    if (typeof syncCharacterBars === 'function') syncCharacterBars(state);
    else if (typeof ensureCharacter === 'function') ensureCharacter(state);
    const prof = getLooksHealthProfile(state.stats.looks, state.stats.health);
    const charSVG = buildCharacterSVG(state.appearance, state.age, state.stats.looks, state.stats.health);

    document.getElementById('hud-name').textContent = state.name;
    document.getElementById('hud-age-badge').textContent = `Age ${state.age}`;
    document.getElementById('hud-stage-pill').textContent = stage.label;
    document.getElementById('hud-role').textContent = `${getUiStatusLabel(state)} • ${state.city}`;

    const eduBadge = document.getElementById('hud-edu-badge');
    const termBadge = document.getElementById('hud-term-badge');
    const housingBadge = document.getElementById('hud-housing-badge');

    if (isInActiveSchool()) {
        const gradeInfo = getFormattedGradeInfo(state);
        eduBadge.textContent = `${state.courseName || state.schoolName || getEducationLabel()} • ${gradeInfo.text}`;
        termBadge.textContent = `${getCurrentTermName()} (${(state.termIndex || 0) + 1}/4)`;
        termBadge.classList.remove('hidden');
    } else {
        eduBadge.textContent = getEducationLabel();
        termBadge.classList.add('hidden');
    }

    if (state.housingType === 'shelter') housingBadge.textContent = "Shelter";
    else if (state.housingType === 'rent') housingBadge.textContent = "Renting";
    else if (state.housingType === 'owned') housingBadge.textContent = "Homeowner";
    else housingBadge.textContent = "With Parents";

    const mainTop = document.getElementById('btn-main-top');
    const mainVal = document.getElementById('btn-main-val');
    const plusOneBtn = document.getElementById('btn-age-plus-one');
    if (isSemesterModeActive()) {
        mainTop.textContent = getCurrentTermName();
        mainVal.textContent = "TERM";
        plusOneBtn.classList.remove('hidden');
        plusOneBtn.classList.add('flex');
    } else {
        mainTop.textContent = "Age";
        mainVal.textContent = "+1";
        plusOneBtn.classList.add('hidden');
        plusOneBtn.classList.remove('flex');
    }

    document.getElementById('hud-cash').textContent = fmtMoney(state.cash);
    document.getElementById('hud-salary').textContent = `${fmtShortMoney(state.salary)}/yr`;
    document.getElementById('hud-networth').textContent = `NW ${fmtShortMoney(getNetWorth())}`;
    document.getElementById('hud-avatar').innerHTML = charSVG;
    document.getElementById('hud-avatar').className = `w-11 h-11 rounded-2xl bg-gradient-to-br from-neoncyan/20 to-neonpurple/30 border-2 flex items-center justify-center overflow-hidden transition-all duration-300 ${prof.ringBorder}`;
    document.getElementById('pin-avatar-box').innerHTML = charSVG;

    const appTag = document.getElementById('hud-appearance-tag');
    appTag.textContent = prof.label;
    appTag.className = `text-[9px] font-bold px-2 py-0.5 rounded-full border ${prof.badgeClass}`;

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
    renderLifeFeed();
    if (!document.getElementById('relationships-drawer').classList.contains('hidden')) {
        renderRelationshipsDrawer();
    }

    renderMapButtons();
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
        line.textContent = entry.text || '';
        copy.appendChild(line);
        const view = Object.assign({}, state, { age: entry.age ?? state.age });
        const spoken = typeof storyDress === 'function'
            ? storyDress(entry.text, entry.thought || '', view).thought
            : (entry.thought || '');
        if (spoken) {
            const thought = document.createElement('p');
            thought.className = 'text-[11px] leading-snug italic text-slate-400 mt-0.5';
            thought.textContent = spoken;
            copy.appendChild(thought);
        }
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
