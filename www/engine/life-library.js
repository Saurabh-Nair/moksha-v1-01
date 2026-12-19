// Local life files. Living lives are full saves. The cemetery keeps a short archive only.
const LIVES_LIBRARY_KEY = 'moksha_lives_v1';
const CEMETERY_KEY = 'moksha_cemetery_v1';

function newLifeId() {
    return 'life_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
}

function readJsonStore(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch (e) {
        return fallback;
    }
}

function writeJsonStore(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function listLivingLives() {
    const lib = readJsonStore(LIVES_LIBRARY_KEY, { lives: {} });
    return Object.values(lib.lives || {}).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

function listCemetery() {
    const cem = readJsonStore(CEMETERY_KEY, { graves: {} });
    return Object.values(cem.graves || {}).sort((a, b) => (b.diedAt || 0) - (a.diedAt || 0));
}

function persistActiveLife(s = state) {
    if (!s || !s.lifeStarted || !s.lifeId || s.isDead || s.archived) return false;
    const copy = JSON.parse(JSON.stringify(s));
    copy.updatedAt = Date.now();
    const lib = readJsonStore(LIVES_LIBRARY_KEY, { lives: {} });
    if (!lib.lives) lib.lives = {};
    lib.lives[copy.lifeId] = copy;
    writeJsonStore(STORAGE_KEY, copy);
    writeJsonStore(LIVES_LIBRARY_KEY, lib);
    s.updatedAt = copy.updatedAt;
    return true;
}

function removeLivingLife(lifeId) {
    if (!lifeId) return;
    const lib = readJsonStore(LIVES_LIBRARY_KEY, { lives: {} });
    if (lib.lives && lib.lives[lifeId]) {
        delete lib.lives[lifeId];
        writeJsonStore(LIVES_LIBRARY_KEY, lib);
    }
}

function personLabel(person) {
    if (!person) return null;
    if (typeof person === 'string') return person;
    return person.name || null;
}

function buildCemeteryRecord(s, reason) {
    const logs = Array.isArray(s.logs) ? s.logs : [];
    const highlights = logs.slice(0, 6).map(entry => {
        if (!entry || !entry.text) return '';
        return 'Age ' + entry.age + ': ' + entry.text;
    }).filter(Boolean);
    const stats = s.stats || {};
    const childNames = (s.children || []).map(personLabel).filter(Boolean).slice(0, 4);
    return {
        lifeId: s.lifeId,
        name: s.name,
        gender: s.gender,
        race: s.race,
        country: s.country,
        city: s.city,
        age: s.age,
        cause: reason || 'Unknown',
        jobTitle: s.jobTitle || null,
        education: typeof getEducationLabel === 'function' ? getEducationLabel() : (s.schoolStage || ''),
        housingType: s.housingType || 'parents',
        netWorth: typeof getNetWorth === 'function' ? getNetWorth() : (s.cash || 0),
        partner: personLabel(s.partner),
        children: Array.isArray(s.children) ? s.children.length : 0,
        childNames,
        friends: Array.isArray(s.friends) ? s.friends.length : 0,
        stats: {
            smart: stats.smart || 0,
            happy: stats.happy || 0,
            looks: stats.looks || 0,
            health: 0,
            energy: stats.energy || 0
        },
        highlights,
        startedAt: s.startedAt || null,
        diedAt: Date.now()
    };
}

function archiveLifeToCemetery(s = state, reason) {
    if (!s || !s.lifeId || s.archived) return null;
    const record = buildCemeteryRecord(s, reason);
    const cem = readJsonStore(CEMETERY_KEY, { graves: {} });
    if (!cem.graves) cem.graves = {};
    cem.graves[s.lifeId] = record;
    writeJsonStore(CEMETERY_KEY, cem);
    removeLivingLife(s.lifeId);
    s.archived = true;
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    return record;
}

function hideSetupScreens() {
    const p1 = document.getElementById('setup-page-1');
    const p2 = document.getElementById('setup-page-2');
    if (p1) p1.classList.add('hidden');
    if (p2) {
        p2.classList.add('hidden');
        p2.classList.remove('flex');
    }
}

function closePlayModals() {
    ['location-modal', 'log-modal', 'school-modal', 'housing-modal', 'love-modal', 'phone-modal', 'person-modal', 'relationships-drawer', 'death-modal', 'era-dilemma-modal', 'loan-reminder-modal', 'butterfly-event-modal', 'choice-card-modal', 'life-files-modal', 'character-modal', 'career-modal']
        .forEach(id => {
            const el = document.getElementById(id);
            if (el) el.classList.add('hidden');
        });
}

function adoptSavedLife(saved) {
    state = JSON.parse(JSON.stringify(saved));
    if (typeof beginNewLifeSession === 'function') beginNewLifeSession(state);
    if (typeof adoptWageScale === 'function') adoptWageScale(state);
    currentMapLocKey = 'home';
    if (typeof resetMapCamera === 'function') resetMapCamera();
    hideSetupScreens();
    closePlayModals();
    if (typeof renderAll === 'function') renderAll();
    restorePendingPrompt(state);
}

function restorePendingPrompt(s) {
    if (!s || s.isDead || typeof openChoiceCard !== 'function') return;
    if (s.pendingPlansChoice && typeof openPlansChoice === 'function') {
        openPlansChoice(s);
        return;
    }
    if (s.pendingSymptomId && typeof openSymptomChoice === 'function') {
        const disease = ((s.hospitalState && s.hospitalState.diseases) || []).find(d => d.id === s.pendingSymptomId);
        if (disease) openSymptomChoice(s, disease);
        return;
    }
    if (s.wantHousingPrompt && typeof openMoveOutChoice === 'function') {
        openMoveOutChoice(s, s.wantHousingPrompt.deadline);
    }
}

function resumeActiveLife() {
    let saved = null;
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) saved = JSON.parse(raw);
    } catch (e) {
        saved = null;
    }
    if (!saved || !saved.lifeStarted || saved.isDead || saved.archived || !saved.lifeId) return false;
    adoptSavedLife(saved);
    return true;
}

function loadLifeFromLibrary(lifeId) {
    if (state && state.lifeStarted && !state.isDead && !state.archived && state.lifeId !== lifeId) {
        try { persistActiveLife(state); } catch (e) {}
    }
    const lib = readJsonStore(LIVES_LIBRARY_KEY, { lives: {} });
    const saved = lib.lives && lib.lives[lifeId];
    if (!saved || saved.isDead || saved.archived) return false;
    adoptSavedLife(saved);
    return true;
}
