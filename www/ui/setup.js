function initSetupUI() {
    onCountryChange();
    setStartAge(0);
    setFamilyTier('random');
    renderAppearanceSwatches();
    updateAppearancePreview();
}

function setSetupGender(g) {
    setupConfig.gender = g;
    ['Male', 'Female', 'Non-Binary'].forEach(opt => {
        const btn = document.getElementById(`btn-gender-${opt}`);
        btn.className = opt === g
            ? "py-1.5 rounded-xl text-xs font-bold border transition bg-neoncyan/15 border-neoncyan text-neoncyan"
            : "py-1.5 rounded-xl text-xs font-bold border transition bg-cardbg border-slate-800 text-slate-400 hover:text-slate-200";
    });
    randomizeIdentityName();
    updateAppearancePreview();
}

function onRaceChange() {
    const race = document.getElementById('setup-race').value;
    setupConfig.race = race;
    const rule = RACE_RULES[race] || RACE_RULES["South Asian"];
    const a = setupConfig.appearance;

    if (!rule.skinIndices.includes(a.skinIdx)) a.skinIdx = rule.skinIndices[Math.floor(rule.skinIndices.length / 2)];
    if (!rule.hairColorIndices.includes(a.hairColorIdx)) a.hairColorIdx = rule.hairColorIndices[0];
    if (!rule.eyeColorIndices.includes(a.eyeColorIdx)) a.eyeColorIdx = rule.eyeColorIndices[0];
    const styles = setupConfig.gender === 'Female' ? rule.femaleHairStyles : rule.maleHairStyles;
    if (!styles.includes(a.hairStyleIdx)) a.hairStyleIdx = styles[0];

    renderAppearanceSwatches();
    updateAppearancePreview();
}

function setFamilyTier(tier) {
    setupConfig.familyTier = tier;
    ['random', 'working', 'upper', 'elite'].forEach(t => {
        const btn = document.getElementById(`btn-fam-${t}`);
        btn.className = t === tier
            ? "py-1.5 px-1 rounded-xl text-[10px] font-bold border transition bg-neonamber/15 border-neonamber text-neonamber"
            : "py-1.5 px-1 rounded-xl text-[10px] font-bold border transition bg-appbg border-slate-800 text-slate-400";
    });
    const badge = document.getElementById('setup-family-badge');
    const desc = document.getElementById('setup-family-desc');
    if (tier === 'random') {
        badge.textContent = "Randomized";
        desc.textContent = "Family starts at 70–90%, relatives at 60–80%, strangers at 35–45%, and coworkers/rivals at 20–70%.";
    } else if (tier === 'working') {
        badge.textContent = "Working-Class";
        desc.textContent = "Modest household income. Full maternal & paternal trees with varied marital statuses and 0–5 kids.";
    } else if (tier === 'upper') {
        badge.textContent = "Upper-Middle";
        desc.textContent = "Comfortable household income. Full maternal & paternal branches with spouses and cousins.";
    } else {
        badge.textContent = "Top 30% Elite";
        desc.textContent = "High-earning household in Top 30%. Full maternal & paternal extended families.";
    }
}

function setStartAge(age) {
    setupConfig.startAge = age;
    setupConfig.previewAge = age;
    document.getElementById('btn-age-0').className = age === 0 ? "py-1.5 px-3 rounded-xl text-xs font-bold border transition bg-neonemerald/15 border-neonemerald text-neonemerald" : "py-1.5 px-3 rounded-xl text-xs font-bold border transition bg-appbg border-slate-800 text-slate-400";
    document.getElementById('btn-age-18').className = age === 18 ? "py-1.5 px-3 rounded-xl text-xs font-bold border transition bg-neonemerald/15 border-neonemerald text-neonemerald" : "py-1.5 px-3 rounded-xl text-xs font-bold border transition bg-appbg border-slate-800 text-slate-400";
}

function onCountryChange() {
    const countryKey = document.getElementById('setup-country').value;
    setupConfig.country = countryKey;
    const data = COUNTRY_DATA[countryKey];
    const citySelect = document.getElementById('setup-city');
    citySelect.innerHTML = '';
    data.cities.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c; opt.textContent = c;
        citySelect.appendChild(opt);
    });
    setupConfig.city = data.cities[0];
    randomizeIdentityName();
}

function randomizeIdentityName() {
    const data = COUNTRY_DATA[document.getElementById('setup-country').value];
    const pool = setupConfig.gender === 'Female' ? data.femaleNames : data.maleNames;
    const fn = pool[randInt(0, pool.length - 1)];
    const ln = data.lastNames[randInt(0, data.lastNames.length - 1)];
    document.getElementById('setup-first-name').value = fn;
    document.getElementById('setup-last-name').value = ln;
    setupConfig.firstName = fn;
    setupConfig.lastName = ln;
}

function goToSetupPage2() {
    setupConfig.firstName = document.getElementById('setup-first-name').value.trim() || "Aarav";
    setupConfig.lastName = document.getElementById('setup-last-name').value.trim() || "Nair";
    setupConfig.country = document.getElementById('setup-country').value;
    setupConfig.city = document.getElementById('setup-city').value;
    setupConfig.previewAge = setupConfig.startAge;

    document.getElementById('preview-char-name').textContent = `${setupConfig.firstName} ${setupConfig.lastName}`;
    document.getElementById('preview-char-origin').textContent = `${setupConfig.city}, ${COUNTRY_DATA[setupConfig.country].label}`;
    document.getElementById('preview-char-gender').textContent = setupConfig.gender;
    document.getElementById('sim-age-slider').value = setupConfig.previewAge;
    document.getElementById('sim-looks-slider').value = setupConfig.previewLooks;
    document.getElementById('sim-health-slider').value = setupConfig.previewHealth;

    updateAppearancePreview();
    document.getElementById('setup-page-1').classList.add('hidden');
    document.getElementById('setup-page-2').classList.remove('hidden');
    document.getElementById('setup-page-2').classList.add('flex');
}

function goToSetupPage1() {
    document.getElementById('setup-page-2').classList.add('hidden');
    document.getElementById('setup-page-2').classList.remove('flex');
    document.getElementById('setup-page-1').classList.remove('hidden');
    updateAppearancePreview();
}

function onPreviewSimChange() {
    setupConfig.previewAge = parseInt(document.getElementById('sim-age-slider').value, 10);
    setupConfig.previewLooks = parseInt(document.getElementById('sim-looks-slider').value, 10);
    setupConfig.previewHealth = parseInt(document.getElementById('sim-health-slider').value, 10);
    updateAppearancePreview();
}

function resetPreviewSim() {
    setupConfig.previewAge = setupConfig.startAge;
    setupConfig.previewLooks = 75;
    setupConfig.previewHealth = 95;
    document.getElementById('sim-age-slider').value = setupConfig.previewAge;
    document.getElementById('sim-looks-slider').value = setupConfig.previewLooks;
    document.getElementById('sim-health-slider').value = setupConfig.previewHealth;
    updateAppearancePreview();
}

function renderAppearanceSwatches() {
    const skinBox = document.getElementById('swatches-skin');
    skinBox.innerHTML = '';
    APPEARANCE_OPTIONS.skin.forEach((s, idx) => {
        const btn = document.createElement('button');
        btn.type = "button";
        btn.className = `h-7 rounded-lg border-2 transition ${setupConfig.appearance.skinIdx === idx ? 'border-neoncyan scale-110' : 'border-slate-700'}`;
        btn.style.backgroundColor = s.hex;
        btn.onclick = () => { setupConfig.appearance.skinIdx = idx; renderAppearanceSwatches(); updateAppearancePreview(); };
        skinBox.appendChild(btn);
    });

    const hcBox = document.getElementById('swatches-hairColor');
    hcBox.innerHTML = '';
    APPEARANCE_OPTIONS.hairColor.forEach((h, idx) => {
        const btn = document.createElement('button');
        btn.type = "button";
        btn.className = `h-6 rounded-md border-2 transition ${setupConfig.appearance.hairColorIdx === idx ? 'border-neoncyan scale-110' : 'border-slate-700'}`;
        btn.style.backgroundColor = h.hex;
        btn.onclick = () => { setupConfig.appearance.hairColorIdx = idx; renderAppearanceSwatches(); updateAppearancePreview(); };
        hcBox.appendChild(btn);
    });

    const ecBox = document.getElementById('swatches-eyeColor');
    ecBox.innerHTML = '';
    APPEARANCE_OPTIONS.eyeColor.forEach((e, idx) => {
        const btn = document.createElement('button');
        btn.type = "button";
        btn.className = `h-6 rounded-full border-2 transition ${setupConfig.appearance.eyeColorIdx === idx ? 'border-neoncyan scale-110' : 'border-slate-700'}`;
        btn.style.backgroundColor = e.hex;
        btn.onclick = () => { setupConfig.appearance.eyeColorIdx = idx; renderAppearanceSwatches(); updateAppearancePreview(); };
        ecBox.appendChild(btn);
    });
}

function cycleAppearance(field, dir) {
    const list = APPEARANCE_OPTIONS[field];
    const key = `${field}Idx`;
    setupConfig.appearance[key] = (setupConfig.appearance[key] + dir + list.length) % list.length;
    updateAppearancePreview();
}

function randomizeAppearance() {
    const race = document.getElementById('setup-race').value;
    setupConfig.race = race;
    const rule = RACE_RULES[race] || RACE_RULES["South Asian"];
    const a = setupConfig.appearance;
    a.skinIdx = rule.skinIndices[randInt(0, rule.skinIndices.length - 1)];
    a.hairColorIdx = rule.hairColorIndices[randInt(0, rule.hairColorIndices.length - 1)];
    a.eyeColorIdx = rule.eyeColorIndices[randInt(0, rule.eyeColorIndices.length - 1)];
    const stylePool = setupConfig.gender === 'Female' ? rule.femaleHairStyles : rule.maleHairStyles;
    a.hairStyleIdx = stylePool[randInt(0, stylePool.length - 1)];
    a.eyebrowsIdx = randInt(0, APPEARANCE_OPTIONS.eyebrows.length - 1);
    a.facialHairIdx = setupConfig.gender === 'Female' ? 0 : randInt(0, APPEARANCE_OPTIONS.facialHair.length - 1);
    a.mouthIdx = randInt(0, APPEARANCE_OPTIONS.mouth.length - 1);
    a.glassesIdx = Math.random() < 0.3 ? randInt(1, APPEARANCE_OPTIONS.glasses.length - 1) : 0;
    a.hatIdx = Math.random() < 0.2 ? randInt(1, APPEARANCE_OPTIONS.hat.length - 1) : 0;
    renderAppearanceSwatches();
    updateAppearancePreview();
}

function updateAppearancePreview() {
    const a = setupConfig.appearance;
    document.getElementById('lbl-skin').textContent = APPEARANCE_OPTIONS.skin[a.skinIdx].name;
    document.getElementById('lbl-hairStyle').textContent = APPEARANCE_OPTIONS.hairStyle[a.hairStyleIdx];
    document.getElementById('box-hairStyle').textContent = APPEARANCE_OPTIONS.hairStyle[a.hairStyleIdx];
    document.getElementById('lbl-hairColor').textContent = APPEARANCE_OPTIONS.hairColor[a.hairColorIdx].name;
    document.getElementById('lbl-eyeColor').textContent = APPEARANCE_OPTIONS.eyeColor[a.eyeColorIdx].name;
    document.getElementById('lbl-eyebrows').textContent = APPEARANCE_OPTIONS.eyebrows[a.eyebrowsIdx];
    document.getElementById('box-eyebrows').textContent = APPEARANCE_OPTIONS.eyebrows[a.eyebrowsIdx];
    document.getElementById('box-facialHair').textContent = APPEARANCE_OPTIONS.facialHair[a.facialHairIdx];
    document.getElementById('box-mouth').textContent = APPEARANCE_OPTIONS.mouth[a.mouthIdx];
    document.getElementById('box-glasses').textContent = APPEARANCE_OPTIONS.glasses[a.glassesIdx];
    document.getElementById('box-hat').textContent = APPEARANCE_OPTIONS.hat[a.hatIdx];

    const pAge = setupConfig.previewAge, pLooks = setupConfig.previewLooks, pHealth = setupConfig.previewHealth;
    document.getElementById('sim-age-val').textContent = pAge;
    document.getElementById('sim-looks-val').textContent = `${pLooks}%`;
    document.getElementById('sim-health-val').textContent = `${pHealth}%`;

    const stage = getLifeStageInfo(pAge);
    const prof = getLooksHealthProfile(pLooks, pHealth);
    document.getElementById('preview-stage-badge').textContent = `${stage.label} • AGE ${pAge}`;
    const tagEl = document.getElementById('preview-vitality-tag');
    tagEl.textContent = prof.label;
    tagEl.className = `px-2 py-0.5 rounded border text-[10px] font-bold ${prof.badgeClass}`;

    const svg = buildCharacterSVG(a, pAge, pLooks, pHealth);
    const pBox = document.getElementById('preview-portrait-box');
    pBox.className = `w-16 h-16 rounded-2xl bg-gradient-to-b from-slate-800 to-slate-900 border-2 flex items-center justify-center overflow-hidden shrink-0 transition-all duration-200 ${prof.ringBorder}`;
    pBox.innerHTML = svg;
    document.getElementById('setup-p1-avatar').innerHTML = buildCharacterSVG(a, setupConfig.startAge, 75, 95);
}

function startNewCustomLife() {
    state = JSON.parse(JSON.stringify(DEFAULT_STATE));
    if (typeof beginNewLifeSession === 'function') beginNewLifeSession(state);
    const fullName = `${setupConfig.firstName} ${setupConfig.lastName}`;
    const cData = COUNTRY_DATA[setupConfig.country];

    state.name = fullName;
    state.gender = setupConfig.gender;
    state.race = setupConfig.race;
    state.country = setupConfig.country;
    state.city = setupConfig.city;
    state.currency = cData.currency;
    state.costMult = cData.costMult || 1;
    state.age = setupConfig.startAge;
    state.isDead = false;
    state.termIndex = 0;
    state.disciplinaryStanding = "Good Standing";
    state.appearance = JSON.parse(JSON.stringify(setupConfig.appearance));
    state.cash = setupConfig.startAge >= 18 ? localCost(1500) : localCost(50);
    state.stats.looks = setupConfig.previewLooks;
    state.stats.health = setupConfig.previewHealth;
    ensureMetricTracking(state);
    state.movedOut = setupConfig.startAge >= 18;
    state.housingType = setupConfig.startAge >= 18 ? "rent" : "parents";

    if (setupConfig.startAge >= 18) {
        state.schoolStage = "post_hs_choice";
        state.graduatedHS = true;
        state.schoolName = `${state.city} High School (Graduated)`;
    } else {
        state.schoolStage = "early_childhood";
    }

    state.familyTree = generateFamilyTree(cData, setupConfig.race, setupConfig.lastName, setupConfig.startAge, state.appearance, setupConfig.familyTier);
    const issues = validateFamilyTreeConsistency(state.familyTree, setupConfig.lastName);
    if (issues.length) console.warn("Family consistency notes:", issues);

    if (state.movedOut && state.cash >= localCost(1200)) {
        state.cash -= localCost(1200);
    } else if (state.movedOut) {
        state.housingType = "shelter";
    }

    state.lifeId = newLifeId();
    state.lifeStarted = true;
    state.startedAt = Date.now();
    state.archived = false;
    state.logs = [{ age: state.age, text: `Started life as ${fullName} (${state.race}) in ${setupConfig.city}, ${cData.label}.` }];

    document.getElementById('setup-page-2').classList.add('hidden');
    document.getElementById('setup-page-2').classList.remove('flex');
    document.getElementById('setup-page-1').classList.add('hidden');
    document.getElementById('ticker-text').textContent = state.logs[0].text;
    currentMapLocKey = 'home';
    resetMapCamera();
    if (setupConfig.startAge >= 18) {
        state.pendingPlansChoice = true;
        state.postHsOffered = true;
        state.graduatedHS = true;
    }
    renderAll();

    if (state.pendingPlansChoice) openPlansChoice(state);
    else showToast(`Welcome to ${setupConfig.city}!`);
}
