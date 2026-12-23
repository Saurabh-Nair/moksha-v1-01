function initSetupUI() {
    onCountryChange();
    setSetupTesting(false);
    setStartAge(0);
    setFamilyTier('random');
    onSetupSexuality();
    renderAppearanceSwatches();
    updateAppearancePreview();
}

function setSetupTesting(on) {
    setupConfig.testing = !!on;
    const block = document.getElementById('setup-testing-block');
    if (block) block.classList.toggle('hidden', !setupConfig.testing);
    const btn = document.getElementById('btn-setup-testing');
    if (btn) btn.textContent = setupConfig.testing ? 'Play setup' : 'Testing setup';
    if (!setupConfig.testing) {
        setStartAge(0);
        setFamilyTier('random');
    }
}

function sexualityBand(value) {
    const n = clamp(Math.round(Number(value) || 0), 0, 100);
    if (n <= 40) return 'straight';
    if (n <= 70) return 'bi';
    return 'gay';
}

function sexualityLabel(value) {
    const band = sexualityBand(value);
    if (band === 'straight') return 'Straight';
    if (band === 'bi') return 'Bisexual';
    return 'Gay';
}

function onSetupSexuality() {
    const input = document.getElementById('setup-sexuality');
    const n = clamp(Math.round(Number(input && input.value) || 0), 0, 100);
    setupConfig.sexuality = n;
    const band = sexualityLabel(n);
    const label = document.getElementById('setup-sexuality-label');
    if (label) label.textContent = band;
    const chip = document.getElementById('preview-char-sexuality');
    if (chip) chip.textContent = band;
}

function paintSetupGender(g) {
    setupConfig.gender = g;
    ['Male', 'Female', 'Non-Binary'].forEach(opt => {
        const btn = document.getElementById(`btn-gender-${opt}`);
        if (!btn) return;
        btn.className = opt === g
            ? "py-1.5 rounded-xl text-xs font-bold border transition bg-neoncyan/15 border-neoncyan text-neoncyan"
            : "py-1.5 rounded-xl text-xs font-bold border transition bg-cardbg border-slate-800 text-slate-400 hover:text-slate-200";
    });
    const genderLabel = document.getElementById('preview-char-gender');
    if (genderLabel) genderLabel.textContent = g;
}

function setSetupGender(g) {
    paintSetupGender(g);
    randomizeIdentityName();
    renderAppearanceSwatches();
    updateAppearancePreview();
}

function onRaceChange() {
    const race = typeof normalizeRace === 'function' ? normalizeRace(document.getElementById('setup-race').value) : document.getElementById('setup-race').value;
    setupConfig.race = race;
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

function fillCitySelect(countryKey, city) {
    const data = COUNTRY_DATA[countryKey];
    const citySelect = document.getElementById('setup-city');
    citySelect.innerHTML = '';
    data.cities.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = c;
        if (c === city) opt.selected = true;
        citySelect.appendChild(opt);
    });
    document.getElementById('setup-country').value = countryKey;
    setupConfig.country = countryKey;
    setupConfig.city = city || data.cities[0];
    citySelect.value = setupConfig.city;
}

function onCountryChange() {
    const countryKey = document.getElementById('setup-country').value;
    const data = COUNTRY_DATA[countryKey];
    fillCitySelect(countryKey, data.cities[0]);
    randomizeIdentityName();
}

function namePoolForGender(data, gender) {
    if (gender === 'Female') return data.femaleNames;
    if (gender === 'Non-Binary') return Math.random() < 0.5 ? data.femaleNames : data.maleNames;
    return data.maleNames;
}

function randomizeIdentityName() {
    const data = COUNTRY_DATA[setupConfig.country || document.getElementById('setup-country').value];
    const pool = namePoolForGender(data, setupConfig.gender);
    const fn = pool[randInt(0, pool.length - 1)];
    const ln = data.lastNames[randInt(0, data.lastNames.length - 1)];
    document.getElementById('setup-first-name').value = fn;
    document.getElementById('setup-last-name').value = ln;
    setupConfig.firstName = fn;
    setupConfig.lastName = ln;
    const title = document.getElementById('preview-char-name');
    if (title) title.textContent = `${fn} ${ln}`;
    const origin = document.getElementById('preview-char-origin');
    if (origin) origin.textContent = `${setupConfig.city}, ${data.label}`;
}

function raceForCountry(countryKey, avoid) {
    const table = {
        India: ['South Asian'],
        Japan: ['East Asian'],
        Dubai: ['Middle Eastern'],
        Germany: ['White'],
        UK: ['White', 'Black', 'South Asian'],
        USA: ['White', 'Black', 'Hispanic / Latino', 'East Asian'],
        Canada: ['White', 'East Asian', 'South Asian'],
        Australia: ['White', 'East Asian']
    };
    let list = table[countryKey] || ['Mixed / Multiracial'];
    const other = list.filter(race => race !== avoid);
    if (other.length) list = other;
    return list[randInt(0, list.length - 1)];
}

function randomizeSexuality() {
    const bands = [
        [0, 40],
        [41, 70],
        [71, 100]
    ];
    const current = sexualityBand(setupConfig.sexuality);
    const open = bands.filter((_, index) => ['straight', 'bi', 'gay'][index] !== current);
    const span = open[randInt(0, open.length - 1)];
    const input = document.getElementById('setup-sexuality');
    if (input) input.value = String(randInt(span[0], span[1]));
    onSetupSexuality();
}

function randomizeSetup() {
    const genders = ['Male', 'Female', 'Non-Binary'].filter(g => g !== setupConfig.gender);
    paintSetupGender(genders[randInt(0, genders.length - 1)]);
    const keys = Object.keys(COUNTRY_DATA).filter(key => key !== setupConfig.country);
    const countryKey = keys[randInt(0, keys.length - 1)];
    const data = COUNTRY_DATA[countryKey];
    const city = data.cities[randInt(0, data.cities.length - 1)];
    fillCitySelect(countryKey, city);
    randomizeIdentityName();
    const race = raceForCountry(countryKey, setupConfig.race);
    setupConfig.race = race;
    const raceSelect = document.getElementById('setup-race');
    if (raceSelect) raceSelect.value = race;
    randomizeSexuality();
    const tiers = ['random', 'working', 'upper', 'elite'].filter(tier => tier !== setupConfig.familyTier);
    setFamilyTier(tiers[randInt(0, tiers.length - 1)]);
    setStartAge(setupConfig.startAge === 0 ? 18 : 0);
    randomizeAppearance();
}

function goToSetupPage2() {
    setupConfig.firstName = document.getElementById('setup-first-name').value.trim() || "Aarav";
    setupConfig.lastName = document.getElementById('setup-last-name').value.trim() || "Nair";
    setupConfig.country = document.getElementById('setup-country').value;
    setupConfig.city = document.getElementById('setup-city').value;
    if (!setupConfig.testing) {
        setupConfig.startAge = 0;
        setupConfig.familyTier = 'random';
    }
    onSetupSexuality();

    document.getElementById('preview-char-name').textContent = `${setupConfig.firstName} ${setupConfig.lastName}`;
    document.getElementById('preview-char-origin').textContent = `${setupConfig.city}, ${COUNTRY_DATA[setupConfig.country].label}`;
    document.getElementById('preview-char-gender').textContent = setupConfig.gender;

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
    updateAppearancePreview();
}

function resetPreviewSim() {
    updateAppearancePreview();
}

function appearancePool(field) {
    return APPEARANCE_OPTIONS[field].map((_, idx) => idx);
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

    const bgBox = document.getElementById('swatches-bg');
    if (bgBox) {
        bgBox.innerHTML = '';
        if (setupConfig.appearance.bgIdx == null) setupConfig.appearance.bgIdx = 0;
        APPEARANCE_OPTIONS.portraitBg.forEach((bg, idx) => {
            const btn = document.createElement('button');
            btn.type = "button";
            btn.title = bg.name;
            btn.className = `h-7 rounded-lg border-2 transition ${setupConfig.appearance.bgIdx === idx ? 'border-neoncyan scale-110' : 'border-slate-700'}`;
            btn.style.background = `linear-gradient(to bottom, ${bg.top}, ${bg.bottom})`;
            btn.onclick = () => { setupConfig.appearance.bgIdx = idx; renderAppearanceSwatches(); updateAppearancePreview(); };
            bgBox.appendChild(btn);
        });
    }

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
    const pool = appearancePool(field);
    const key = `${field}Idx`;
    let pos = pool.indexOf(setupConfig.appearance[key]);
    if (pos < 0) pos = 0;
    setupConfig.appearance[key] = pool[(pos + dir + pool.length) % pool.length];
    updateAppearancePreview();
}

function randomizeAppearance() {
    const race = setupConfig.race || document.getElementById('setup-race').value;
    setupConfig.race = race;
    const a = setupConfig.appearance;
    a.skinIdx = randInt(0, APPEARANCE_OPTIONS.skin.length - 1);
    a.hairColorIdx = randInt(0, APPEARANCE_OPTIONS.hairColor.length - 1);
    a.eyeColorIdx = randInt(0, APPEARANCE_OPTIONS.eyeColor.length - 1);
    a.hairStyleIdx = randInt(0, APPEARANCE_OPTIONS.hairStyle.length - 1);
    a.eyebrowsIdx = randInt(0, APPEARANCE_OPTIONS.eyebrows.length - 1);
    a.facialHairIdx = randInt(0, APPEARANCE_OPTIONS.facialHair.length - 1);
    a.mouthIdx = randInt(0, APPEARANCE_OPTIONS.mouth.length - 1);
    a.glassesIdx = Math.random() < 0.3 ? randInt(1, APPEARANCE_OPTIONS.glasses.length - 1) : 0;
    a.hatIdx = Math.random() < 0.2 ? randInt(1, APPEARANCE_OPTIONS.hat.length - 1) : 0;
    a.bgIdx = randInt(0, APPEARANCE_OPTIONS.portraitBg.length - 1);
    renderAppearanceSwatches();
    updateAppearancePreview();
}

function updateAppearancePreview() {
    const a = setupConfig.appearance;
    document.getElementById('lbl-skin').textContent = APPEARANCE_OPTIONS.skin[a.skinIdx].name;
    const bgChoice = typeof portraitBgChoice === 'function' ? portraitBgChoice(a) : APPEARANCE_OPTIONS.portraitBg[0];
    const bgLabel = document.getElementById('lbl-bg');
    if (bgLabel) bgLabel.textContent = bgChoice.name;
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

    const pAge = 25;
    const pLooks = 75;
    const pHealth = 95;
    setupConfig.previewAge = pAge;
    setupConfig.previewLooks = pLooks;
    setupConfig.previewHealth = pHealth;

    const stage = getLifeStageInfo(pAge);
    const prof = getLooksHealthProfile(pLooks, pHealth);
    document.getElementById('preview-stage-badge').textContent = `${stage.label} • AGE ${pAge}`;
    const raceChip = document.getElementById('preview-char-race');
    if (raceChip) raceChip.textContent = setupConfig.race || 'South Asian';
    const tagEl = document.getElementById('preview-vitality-tag');
    tagEl.textContent = prof.label;
    tagEl.className = `px-2 py-0.5 rounded border text-[10px] font-bold ${prof.badgeClass}`;

    const svg = buildCharacterSVG(a, pAge, pLooks, pHealth, setupConfig.gender, setupConfig.race);
    const pBox = document.getElementById('preview-portrait-box');
    pBox.className = `w-20 h-20 rounded-2xl border-2 flex items-center justify-center overflow-hidden shrink-0 transition-all duration-200 ${prof.ringBorder}`;
    pBox.style.background = `linear-gradient(to bottom, ${bgChoice.top}, ${bgChoice.bottom})`;
    pBox.innerHTML = svg;
    document.getElementById('setup-p1-avatar').innerHTML = buildCharacterSVG(a, 25, 75, 95, setupConfig.gender, setupConfig.race);
    const beardWrap = document.getElementById('setup-facial-hair-wrap');
    if (beardWrap) beardWrap.classList.remove('hidden');
}

function startNewCustomLife() {
    state = JSON.parse(JSON.stringify(DEFAULT_STATE));
    if (typeof beginNewLifeSession === 'function') beginNewLifeSession(state);
    const fullName = `${setupConfig.firstName} ${setupConfig.lastName}`;
    const cData = COUNTRY_DATA[setupConfig.country];

    state.name = fullName;
    if (!setupConfig.testing) {
        setupConfig.startAge = 0;
        setupConfig.familyTier = 'random';
    }
    onSetupSexuality();
    state.gender = setupConfig.gender;
    state.sexuality = setupConfig.sexuality;
    state.race = setupConfig.race;
    state.country = setupConfig.country;
    state.city = setupConfig.city;
    state.currency = cData.currency;
    state.costMult = cData.costMult || 1;
    state.wageScaled = true;
    state.age = setupConfig.startAge;
    state.isDead = false;
    state.termIndex = 0;
    state.disciplinaryStanding = "Good Standing";
    state.appearance = JSON.parse(JSON.stringify(setupConfig.appearance));
    state.cash = setupConfig.startAge >= 18 ? localCost(1500) : localCost(50);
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
    state.logs = [{ age: state.age, text: `Started life as ${fullName} (${state.race}, ${sexualityLabel(state.sexuality)}) in ${setupConfig.city}, ${cData.label}.` }];
    if (typeof storyOpenBirth === 'function') storyOpenBirth(state);
    if (typeof ensureCharacter === 'function') ensureCharacter(state);
    if (typeof syncCharacterBars === 'function') syncCharacterBars(state);
    else if (typeof applyCharacterBars === 'function') applyCharacterBars(state);

    document.getElementById('setup-page-2').classList.add('hidden');
    document.getElementById('setup-page-2').classList.remove('flex');
    document.getElementById('setup-page-1').classList.add('hidden');
    if (typeof renderLifeFeed === 'function') renderLifeFeed();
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
