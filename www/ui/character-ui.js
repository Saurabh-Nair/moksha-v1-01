function characterTagLabel(tag) {
    if (tag === 'respected') return 'Respected';
    if (tag === 'infamous') return 'Infamous';
    if (tag === 'mixed') return 'Mixed';
    return 'No name yet';
}

function housingLabel(s = state) {
    if (s.housingType === 'shelter') return 'Shelter';
    if (s.housingType === 'rent') return 'Renting';
    if (s.housingType === 'owned') return 'Homeowner';
    return 'With Parents';
}

function educationFact(s = state) {
    if (typeof isInActiveSchool === 'function' && isInActiveSchool()) {
        const gradeInfo = typeof getFormattedGradeInfo === 'function' ? getFormattedGradeInfo(s) : null;
        const school = s.courseName || s.schoolName || (typeof getEducationLabel === 'function' ? getEducationLabel() : 'School');
        const grade = gradeInfo && gradeInfo.text ? ` · ${gradeInfo.text}` : '';
        const term = typeof getCurrentTermName === 'function' ? ` · ${getCurrentTermName()} (${(s.termIndex || 0) + 1}/4)` : '';
        return `${school}${grade}${term}`;
    }
    return typeof getEducationLabel === 'function' ? getEducationLabel() : (s.schoolStage || 'Early Childhood');
}

function renderCharacterSheet() {
    const sheet = ensureCharacter(state);
    const box = document.getElementById('character-rows');
    if (!box) return;
    box.innerHTML = '';
    const facts = document.getElementById('character-facts');
    const stage = typeof getLifeStageInfo === 'function' ? getLifeStageInfo(state.age).titleCase : '';
    const placeCode = typeof countryCode === 'function' ? countryCode(state.country) : '';
    if (facts) {
        facts.textContent = [stage, housingLabel(state), educationFact(state), state.city && placeCode ? `${state.city} · ${placeCode}` : state.city]
            .filter(Boolean)
            .join(' · ');
    }
    const identity = document.createElement('div');
    identity.className = 'grid grid-cols-2 gap-1.5 pb-1';
    [
        ['Age stage', stage || '—'],
        ['Housing', housingLabel(state)],
        ['School', educationFact(state)],
        ['Place', state.city && placeCode ? `${state.city} · ${placeCode}` : (state.city || '—')]
    ].forEach(([label, value]) => {
        const cell = document.createElement('div');
        cell.className = 'rounded-xl bg-appbg border border-slate-800 px-2.5 py-2';
        cell.innerHTML = `<p class="text-[9px] font-bold uppercase tracking-wider text-slate-500">${label}</p><p class="text-[11px] font-bold text-slate-100 mt-0.5 leading-snug">${value}</p>`;
        identity.appendChild(cell);
    });
    box.appendChild(identity);
    CHARACTER_ROWS.forEach(row => {
        const value = clamp(sheet[row.id] || 0);
        const line = document.createElement('div');
        line.className = 'space-y-1';
        line.innerHTML = `
            <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-bold text-slate-200">${row.label}</span>
                <span class="text-[11px] font-mono-num font-extrabold text-neoncyan">${value}</span>
            </div>
            <div class="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div class="h-full rounded-full bg-neoncyan" style="width:${value}%"></div>
            </div>`;
        box.appendChild(line);
    });
    const fame = clamp(state.fame || 0);
    const crime = clamp(sheet.crime || 0);
    if (fame > 0 || crime > 0) {
        [['Fame', fame], ['Crime', crime]].forEach(([label, value]) => {
            if (value <= 0) return;
            const line = document.createElement('div');
            line.className = 'space-y-1';
            line.innerHTML = `
                <div class="flex items-center justify-between gap-2">
                    <span class="text-[11px] font-bold text-slate-200">${label}</span>
                    <span class="text-[11px] font-mono-num font-extrabold text-neoncyan">${value}</span>
                </div>
                <div class="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div class="h-full rounded-full bg-neonpink" style="width:${value}%"></div>
                </div>`;
            box.appendChild(line);
        });
    }
    renderSexualityControls(box, state);
}

function sexualityBandValue(band) {
    if (band === 'bi') return 55;
    if (band === 'gay') return 85;
    return 20;
}

function setSexualityBand(band, s = state) {
    if (!s || (s.age || 0) < 18) return;
    const next = sexualityBandValue(band);
    const before = typeof sexualityLabel === 'function' ? sexualityLabel(s.sexuality) : '';
    const after = typeof sexualityLabel === 'function' ? sexualityLabel(next) : band;
    s.sexuality = next;
    if (before !== after) addLog(`You moved from ${before} toward ${after}. It can move again.`);
    if (typeof renderAll === 'function') renderAll();
    else renderCharacterSheet();
}

function openSexualityCard(s = state) {
    if (!s || typeof openChoiceCard !== 'function') return;
    const now = typeof sexualityLabel === 'function' ? sexualityLabel(s.sexuality) : 'Straight';
    openChoiceCard({
        pill: 'Eighteen',
        title: 'Who you want',
        npcLine: 'This can move. It does not lock.',
        monologue: `Right now you read as ${now}. Straight, bisexual, and gay are all open, and you can move between them as often as you want.`,
        choices: [
            { id: 'straight', label: 'Straight', detail: 'The other gender.', run: () => setSexualityBand('straight', s) },
            { id: 'bi', label: 'Bisexual', detail: 'Any gender.', run: () => setSexualityBand('bi', s) },
            { id: 'gay', label: 'Gay', detail: 'The same gender.', run: () => setSexualityBand('gay', s) }
        ]
    });
}

function queueSexualityOffer(s = state) {
    if (!s || s.isDead || s.sexualityAdultOffered || (s.age || 0) !== 18) return;
    const busy = typeof yearPromptBusy === 'function' ? yearPromptBusy() : false;
    if (busy) {
        s.sexualityOfferWaiting = true;
        return;
    }
    s.sexualityAdultOffered = true;
    openSexualityCard(s);
}

function renderSexualityControls(box, s) {
    const n = clamp(Math.round(Number(s.sexuality) || 0), 0, 100);
    const label = typeof sexualityLabel === 'function' ? sexualityLabel(n) : 'Straight';
    const wrap = document.createElement('div');
    wrap.className = 'pt-2 space-y-2 border-t border-slate-800';
    const head = document.createElement('p');
    head.className = 'text-[11px] font-bold text-slate-200';
    head.textContent = `${n} · ${label}`;
    wrap.appendChild(head);
    const copy = document.createElement('p');
    copy.className = 'text-[10px] text-slate-400 leading-snug';
    if ((s.age || 0) < 18) {
        copy.textContent = 'Set at the start. At 18 it can move between straight, bisexual, and gay, as often as you want.';
        wrap.appendChild(copy);
        box.appendChild(wrap);
        return;
    }
    copy.textContent = 'Who a flirt and the love pack will approach. Move it as often as you want.';
    wrap.appendChild(copy);
    const row = document.createElement('div');
    row.className = 'grid grid-cols-3 gap-1.5';
    [
        ['straight', 'Straight'],
        ['bi', 'Bisexual'],
        ['gay', 'Gay']
    ].forEach(([band, name]) => {
        const on = (typeof sexualityBand === 'function' ? sexualityBand(n) : '') === band;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = on
            ? 'py-2 rounded-xl text-[10px] font-bold border bg-neonpink/15 border-neonpink text-neonpink'
            : 'py-2 rounded-xl text-[10px] font-bold border bg-appbg border-slate-700 text-slate-300';
        btn.textContent = name;
        btn.onclick = () => setSexualityBand(band, s);
        row.appendChild(btn);
    });
    wrap.appendChild(row);
    box.appendChild(wrap);
}

function openCharacterSheet() {
    if (!state || !state.lifeStarted) {
        showToast('Start a life to see the sheet');
        return;
    }
    renderCharacterSheet();
    const modal = document.getElementById('character-modal');
    if (modal) modal.classList.remove('hidden');
}

function closeCharacterSheet() {
    const modal = document.getElementById('character-modal');
    if (modal) modal.classList.add('hidden');
}

if (typeof closeChoiceCard === 'function' && !closeChoiceCard._sexuality) {
    const previousCloseChoice = closeChoiceCard;
    const wrappedCloseChoice = function () {
        previousCloseChoice();
        if (state && state.sexualityOfferWaiting) {
            state.sexualityOfferWaiting = false;
            state.sexualityAdultOffered = true;
            openSexualityCard(state);
        }
    };
    wrappedCloseChoice._sexuality = true;
    closeChoiceCard = wrappedCloseChoice;
}
