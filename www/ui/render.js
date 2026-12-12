function renderAll() {
    const stage = getLifeStageInfo(state.age);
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
        const v = clamp(state.stats[k] ?? 0);
        document.getElementById(`bar-${k}`).style.width = `${v}%`;
        document.getElementById(`val-${k}`).textContent = `${v}%`;
    });

    document.getElementById('footer-rel-count').textContent = getTotalRelationshipsCount(state);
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

let toastTimer = null;
function showToast(msg) {
    const el = document.getElementById('toast');
    document.getElementById('toast-msg').textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2200);
}
