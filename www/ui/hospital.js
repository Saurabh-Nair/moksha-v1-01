(function attachHospitalExpansion() {
    const DISEASE_CATALOG = [
{ id: 'arrhythmia', name: 'Cardiac Arrhythmia', category: 'major', annualDamage: 4, specialistName: 'Dr. Victor Sterling (Cardiologist)', treatCostUSD: 420, cureChance: 0.78 },
{ id: 'asthma', name: 'Chronic Bronchial Asthma', category: 'major', annualDamage: 3, specialistName: 'Dr. Priya Nair (Pulmonologist)', treatCostUSD: 340, cureChance: 0.85 },
{ id: 'diabetes', name: 'Metabolic Syndrome', category: 'major', annualDamage: 4, specialistName: 'Dr. Kenji Sato (Endocrinologist)', treatCostUSD: 380, cureChance: 0.75 },
{ id: 'disc_hernia', name: 'Lumbar Disc Herniation', category: 'major', annualDamage: 3, specialistName: 'Dr. Hannah Brooks (Orthopedist)', treatCostUSD: 360, cureChance: 0.82 },
{ id: 'lymphoma', name: 'Stage III Lymphoma', category: 'lethal', annualDamage: 11, specialistName: 'Dr. Marcus Vance (Oncologist)', treatCostUSD: 1450, cureChance: 0.35 },
{ id: 'coronary_occ', name: 'Coronary Artery Occlusion', category: 'lethal', annualDamage: 12, specialistName: 'Dr. Victor Sterling (Cardiothoracic Surgeon)', treatCostUSD: 1650, cureChance: 0.32 },
{ id: 'neuro_deg', name: 'Neurodegenerative Disorder', category: 'lethal', annualDamage: 10, specialistName: 'Dr. Clara Chen (Neurologist)', treatCostUSD: 1550, cureChance: 0.28 }
    ];

    function ensureHospitalState(s = state) {
if (!s.hospitalState || typeof s.hospitalState !== 'object') {
    s.hospitalState = {
        psychSessionsThisYear: 0,
        psychLastYear: s.age || 0,
        lastBloodDonationYear: -99,
        lastPlasmaDonationYear: -99,
        lastSpermDonationYear: -99,
        kidneyDonated: false,
        organPledge: 'unasked',
        eyePledge: 'unasked',
        organExecuted: false,
        eyeExecuted: false,
        hasLasik: false,
        diseases: []
    };
}
const hs = s.hospitalState;
if (!Array.isArray(hs.diseases)) hs.diseases = [];
if (typeof hs.psychSessionsThisYear !== 'number') hs.psychSessionsThisYear = 0;
if (typeof hs.psychLastYear !== 'number') hs.psychLastYear = s.age || 0;
if (hs.psychLastYear !== (s.age || 0)) {
    hs.psychSessionsThisYear = 0;
    hs.psychLastYear = s.age || 0;
}
if (!hs.organPledge) hs.organPledge = 'unasked';
if (!hs.eyePledge) hs.eyePledge = 'unasked';
return hs;
    }

    function renderSubmenuHeader(body, title, badgeText, badgeClass = 'text-neoncyan') {
body.innerHTML = `
    <div class="flex items-center justify-between mb-2">
        <span class="text-[10px] font-bold uppercase tracking-wider ${badgeClass}">${title}${badgeText ? ` • ${badgeText}` : ''}</span>
        <button type="button" id="hosp-back-btn" class="px-2.5 py-1 rounded-lg bg-surface border border-slate-700 hover:border-neoncyan/50 text-[10px] font-bold text-slate-200 transition">← Hospital</button>
    </div>
`;
body.querySelector('#hosp-back-btn').onclick = () => renderActionsTab();
    }

    function appendHospitalSubmenuButton(body, opts) {
const scaledEnergy = opts.energy > 0 ? getScaledEnergyCost(opts.energy, state) : (opts.energy || 0);
const ageLocked = opts.minAge && state.age < opts.minAge;
const cashLocked = opts.cost > 0 && state.cash < opts.cost;
const energyLocked = scaledEnergy > 0 && state.stats.energy < scaledEnergy;
const customLocked = Boolean(opts.disabled);
const locked = ageLocked || cashLocked || energyLocked || customLocked;

const row = document.createElement('button');
row.type = 'button';
row.className = `w-full p-3 rounded-2xl border text-left transition flex items-center justify-between gap-3 ${locked ? 'bg-appbg/50 border-slate-800/70 opacity-60 cursor-not-allowed' : (opts.cardClass || 'bg-appbg hover:bg-surface border-slate-800 hover:border-neoncyan/40')}`;
const metaBits = [];
if (opts.cost > 0) metaBits.push(`Cost: ${fmtMoney(opts.cost)}`);
else if (opts.freeLabel) metaBits.push(opts.freeLabel);
if (scaledEnergy > 0) metaBits.push(`Energy: -${scaledEnergy}`);
if (opts.minAge) metaBits.push(`Age ${opts.minAge}+`);
if (opts.extraMeta) metaBits.push(opts.extraMeta);

row.innerHTML = `
    <div class="min-w-0">
        <div class="font-bold text-xs text-white truncate">${opts.title}</div>
        <p class="text-[11px] text-slate-400 mt-0.5">${opts.desc}</p>
        ${metaBits.length ? `<div class="text-[10px] font-mono-num text-slate-400 mt-1">${metaBits.join(' • ')}</div>` : ''}
    </div>
    <span class="px-2 py-1 rounded-lg bg-surface border border-slate-700 text-[10px] font-bold ${opts.badgeClass || 'text-neoncyan'} shrink-0">${ageLocked ? `Age ${opts.minAge}+` : opts.badge}</span>
`;
row.onclick = () => {
    if (customLocked) { showToast(opts.disabledReason || 'Unavailable right now'); return; }
    if (ageLocked) { showToast(`Available at Age ${opts.minAge}+`); return; }
    if (cashLocked) { showToast(`Need ${fmtMoney(opts.cost)}`); return; }
    if (energyLocked) { showToast(`Need ${scaledEnergy} Energy`); return; }
    if (opts.cost > 0) state.cash -= opts.cost;
    if (scaledEnergy !== 0) modStat('energy', -scaledEnergy);
    const prevActKey = _activeActivityKey;
    _activeActivityKey = `hosp_${opts.activityId || opts.title}`;
    try {
        opts.run();
    } finally {
        _activeActivityKey = prevActKey;
    }
    if (!state.isDead) {
        renderAll();
        if (opts.refresh) opts.refresh();
    }
};
body.appendChild(row);
    }

    function tryScreenForHiddenDisease(detectChance = 0.65) {
const hs = ensureHospitalState(state);
const hidden = hs.diseases.find(d => !d.detected);
if (hidden && Math.random() < detectChance) {
    hidden.detected = true;
    addLog(`Medical screening detected a ${hidden.category.toUpperCase()} condition: ${hidden.name}! Specialist care is now available.`);
    showToast(`Detected: ${hidden.name}!`);
    return hidden;
}
return null;
    }

    function openHospitalDoctorsSubmenu() {
const body = document.getElementById('loc-modal-body');
if (!body) return;
const hs = ensureHospitalState(state);
const detectedDiseases = hs.diseases.filter(d => d.detected);
renderSubmenuHeader(body, 'Doctors & Specialists', detectedDiseases.length ? `${detectedDiseases.length} Detected` : 'General Care');

const clinics = [
    { title: 'Dr. Julian Reid — Community Clinic', desc: 'Local family physician • Basic checkup & screening', cost: localCost(80), energy: 10, badge: '+15 Health', health: 15, happy: 0, detectProb: 0.45 },
    { title: 'Dr. Maya Lin — Family Care Clinic', desc: 'Local clinic consultation • Comprehensive exam & wellness', cost: localCost(120), energy: 10, badge: '+22 Health', health: 22, happy: 5, detectProb: 0.65 },
    { title: 'Dr. Mateo Silva — Metro Urgent Clinic', desc: 'Local diagnostic clinic • Thorough physical & lab panel', cost: localCost(160), energy: 12, badge: '+28 Health', health: 28, happy: 4, detectProb: 0.85 }
];

const clinicLabel = document.createElement('div');
clinicLabel.className = 'text-[10px] font-bold uppercase tracking-wider text-slate-400 pt-1';
clinicLabel.textContent = 'Local Clinics';
body.appendChild(clinicLabel);

clinics.forEach(doc => {
    appendHospitalSubmenuButton(body, {
        title: doc.title,
        desc: doc.desc,
        cost: doc.cost,
        energy: doc.energy,
        badge: doc.badge,
        run: () => {
            modStat('health', doc.health, { bypassCap: true });
            if (doc.happy) modStat('happy', doc.happy, { bypassCap: true });
            const found = tryScreenForHiddenDisease(doc.detectProb);
            if (!found) {
                addLog(`Visited ${doc.title.split(' — ')[0]} for a clinic checkup (+${doc.health} Health).`);
                showToast(`+${doc.health} Health!`);
            }
        },
        refresh: openHospitalDoctorsSubmenu
    });
});

const specLabel = document.createElement('div');
specLabel.className = 'text-[10px] font-bold uppercase tracking-wider text-neonpurple pt-2';
specLabel.textContent = detectedDiseases.length ? 'Detected Disease Specialists' : 'Specialist (1 Available)';
body.appendChild(specLabel);

if (!detectedDiseases.length) {
    appendHospitalSubmenuButton(body, {
        title: 'Dr. Elena Vance — Internal Medicine Specialist',
        desc: 'Full specialist diagnostic scan (detects hidden major/lethal diseases)',
        cost: localCost(250),
        energy: 12,
        badge: 'Specialist',
        badgeClass: 'text-neonpurple',
        run: () => {
            modStat('health', 20);
            const found = tryScreenForHiddenDisease(1.0);
            if (!found) {
                addLog('Consulted Internal Medicine Specialist: no major diseases detected (+20 Health).');
                showToast('Clear scan! +20 Health');
            }
        },
        refresh: openHospitalDoctorsSubmenu
    });
} else {
    detectedDiseases.forEach(d => {
        const treatCost = localCost(d.treatCostUSD);
        appendHospitalSubmenuButton(body, {
            title: `${d.specialistName}`,
            desc: `Targeted treatment for ${d.name} (${d.category.toUpperCase()})`,
            cost: treatCost,
            energy: 15,
            badge: d.category === 'lethal' ? 'Lethal Care' : 'Treat Major',
            badgeClass: d.category === 'lethal' ? 'text-rose-400' : 'text-neonpurple',
            run: () => {
                modStat('health', 18, { bypassCap: true });
                if (Math.random() < d.cureChance) {
                    hs.diseases = hs.diseases.filter(x => x.id !== d.id);
                    modStat('happy', 15, { bypassCap: true });
                    addLog(`${d.specialistName} successfully cured your ${d.name}!`);
                    showToast(`Cured ${d.name}!`);
                } else {
                    addLog(`Received specialist treatment for ${d.name}. Symptoms stabilized (+18 Health).`);
                    showToast('Condition stabilized (+18 Health)');
                }
            },
            refresh: openHospitalDoctorsSubmenu
        });
    });
}
    }

    function openHospitalAltDoctorsSubmenu() {
const body = document.getElementById('loc-modal-body');
if (!body) return;
renderSubmenuHeader(body, 'Alternative Doctors', 'Holistic & Traditional', 'text-neonemerald');

const alts = [
    { title: 'Acupuncture', desc: 'Meridian needle therapy to relieve tension & pain', cost: localCost(90), energy: 10, badge: '+10 Health +8 Happy', run: () => { modStat('health', 10); modStat('happy', 8); modStat('energy', 5); addLog('Completed an acupuncture session.'); showToast('+10 Health, +8 Happy'); } },
    { title: 'Chiropractor', desc: 'Spinal alignment & posture adjustment', cost: localCost(110), energy: 10, badge: '+12 Health +6 Fit', run: () => { modStat('health', 12); modStat('athletic', 6); modStat('happy', 5); addLog('Visited a chiropractor for spinal adjustment.'); showToast('+12 Health, +6 Athletic'); } },
    { title: 'Aura Cleanser', desc: 'Energy field balancing & spiritual stress relief', cost: localCost(75), energy: 5, badge: '+14 Happy', run: () => { modStat('happy', 14); modStat('health', 4); addLog('Had an aura cleansing session.'); showToast('+14 Happy!'); } },
    { title: 'Homeopathic Doctor', desc: 'Diluted natural remedies for gentle recovery', cost: localCost(85), energy: 8, badge: '+8 Health +6 Happy', run: () => { modStat('health', 8); modStat('happy', 6); addLog('Consulted a homeopathic doctor.'); showToast('+8 Health, +6 Happy'); } },
    { title: 'Ayurvedic Doctor', desc: 'Herbal dosha balancing & traditional vitality care', cost: localCost(100), energy: 10, badge: '+14 Health +4 Energy', run: () => { modStat('health', 14); modStat('happy', 6); modStat('energy', 4); addLog('Completed an Ayurvedic consultation and herbal regimen.'); showToast('+14 Health!'); } }
];

alts.forEach(a => appendHospitalSubmenuButton(body, { ...a, badgeClass: 'text-neonemerald', refresh: openHospitalAltDoctorsSubmenu }));
    }

    function openHospitalDonationSubmenu() {
const body = document.getElementById('loc-modal-body');
if (!body) return;
const hs = ensureHospitalState(state);
renderSubmenuHeader(body, 'Donation Bank', 'Donor & Pledges', 'text-neonamber');

const bloodDoneThisYear = hs.lastBloodDonationYear === state.age;
appendHospitalSubmenuButton(body, {
    title: 'Blood Donation',
    desc: 'Donate 1 pint of whole blood to the hospital bank (once/year)',
    cost: 0, freeLabel: 'Free', energy: 10, minAge: 18,
    disabled: bloodDoneThisYear,
    disabledReason: 'Already donated blood this year',
    badge: bloodDoneThisYear ? 'Done This Yr' : '+10 Happy',
    badgeClass: 'text-rose-400',
    run: () => {
        hs.lastBloodDonationYear = state.age;
        modStat('health', -8);
        modStat('happy', 10);
        addLog('Donated blood at the hospital Donation Bank (+10 Happy, -8 Health).');
        showToast('Blood donated! +10 Happy');
    },
    refresh: openHospitalDonationSubmenu
});

const plasmaDoneThisYear = hs.lastPlasmaDonationYear === state.age;
const plasmaPay = localCost(75);
appendHospitalSubmenuButton(body, {
    title: 'Plasma Donation',
    desc: `Donate plasma for medical research & earn ${fmtMoney(plasmaPay)} (once/year)`,
    cost: 0, freeLabel: `Pays ${fmtMoney(plasmaPay)}`, energy: 8, minAge: 18,
    disabled: plasmaDoneThisYear,
    disabledReason: 'Already donated plasma this year',
    badge: plasmaDoneThisYear ? 'Done This Yr' : `+${fmtMoney(plasmaPay)}`,
    badgeClass: 'text-neonemerald',
    run: () => {
        hs.lastPlasmaDonationYear = state.age;
        state.cash += plasmaPay;
        modStat('health', -6);
        modStat('happy', 4);
        addLog(`Donated plasma and received ${fmtMoney(plasmaPay)}.`);
        showToast(`+${fmtMoney(plasmaPay)}!`);
    },
    refresh: openHospitalDonationSubmenu
});

const kidneyPay = localCost(3500);
appendHospitalSubmenuButton(body, {
    title: 'Kidney Donation',
    desc: hs.kidneyDonated ? 'You have already donated one kidney' : `Major live organ donation • Earn ${fmtMoney(kidneyPay)} (-25 Health)`,
    cost: 0, freeLabel: hs.kidneyDonated ? 'Completed' : `Pays ${fmtMoney(kidneyPay)}`, energy: 25, minAge: 18,
    disabled: hs.kidneyDonated,
    disabledReason: 'You can only donate a kidney once',
    badge: hs.kidneyDonated ? 'Donated (1/1)' : `+${fmtMoney(kidneyPay)}`,
    badgeClass: 'text-neonamber',
    run: () => {
        hs.kidneyDonated = true;
        state.cash += kidneyPay;
        modStat('health', -25);
        modStat('happy', 20);
        addLog(`Donated a kidney to save a patient and received ${fmtMoney(kidneyPay)} (-25 Health, +20 Happy).`);
        showToast(`Kidney donated! +${fmtMoney(kidneyPay)}`);
    },
    refresh: openHospitalDonationSubmenu
});

const spermDoneThisYear = hs.lastSpermDonationYear === state.age;
const spermPay = localCost(120);
const spermEligible = state.gender !== 'Female';
appendHospitalSubmenuButton(body, {
    title: 'Sperm Donation',
    desc: !spermEligible ? 'Available for Male / Non-Binary donors' : `Contribute to fertility bank & earn ${fmtMoney(spermPay)} (once/year)`,
    cost: 0, freeLabel: spermEligible ? `Pays ${fmtMoney(spermPay)}` : 'Ineligible', energy: 5, minAge: 18,
    disabled: !spermEligible || spermDoneThisYear,
    disabledReason: !spermEligible ? 'Not eligible for sperm donation' : 'Already donated this year',
    badge: !spermEligible ? 'N/A' : (spermDoneThisYear ? 'Done This Yr' : `+${fmtMoney(spermPay)}`),
    badgeClass: 'text-neoncyan',
    run: () => {
        hs.lastSpermDonationYear = state.age;
        state.cash += spermPay;
        modStat('happy', 4);
        addLog(`Donated sperm at the Donation Bank (+${fmtMoney(spermPay)}).`);
        showToast(`+${fmtMoney(spermPay)}!`);
    },
    refresh: openHospitalDonationSubmenu
});

// Posthumous Pledges (Organ & Eye): 1 chance to accept; if removed after accepting, no second chance!
const pledgeConfigs = [
    { key: 'organPledge', label: 'Organ Donation Pledge', desc: 'Executed upon death to save lives with your organs.' },
    { key: 'eyePledge', label: 'Eye Donation Pledge', desc: 'Executed upon death to restore sight via corneal transplant.' }
];

pledgeConfigs.forEach(cfg => {
    const status = hs[cfg.key];
    const card = document.createElement('div');
    card.className = 'p-3 rounded-2xl bg-appbg border border-slate-800 space-y-2';
    let statusBadge = '<span class="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-slate-300">Unpledged</span>';
    let controlsHtml = '';

    if (state.age < 18) {
        statusBadge = '<span class="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-slate-400">Age 18+</span>';
        controlsHtml = `<div class="text-[10px] text-slate-500">Available at Age 18+.</div>`;
    } else if (status === 'unasked') {
        statusBadge = '<span class="px-2 py-0.5 rounded bg-neoncyan/15 border border-neoncyan/40 text-[10px] font-bold text-neoncyan">1 Chance</span>';
        controlsHtml = `
            <div class="grid grid-cols-2 gap-2 pt-1">
                <button type="button" data-action="accept" class="py-1.5 rounded-xl bg-neonemerald/15 hover:bg-neonemerald/25 border border-neonemerald/50 text-[11px] font-bold text-neonemerald transition">Accept Pledge</button>
                <button type="button" data-action="decline" class="py-1.5 rounded-xl bg-surface hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-slate-300 transition">Decline</button>
            </div>
        `;
    } else if (status === 'accepted') {
        statusBadge = '<span class="px-2 py-0.5 rounded bg-neonemerald/15 border border-neonemerald/40 text-[10px] font-bold text-neonemerald">Pledged ✓</span>';
        controlsHtml = `
            <button type="button" data-action="remove" class="w-full py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-[11px] font-bold text-rose-400 transition">Remove Pledge (Permanent)</button>
        `;
    } else {
        statusBadge = '<span class="px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/40 text-[10px] font-bold text-rose-400">Permanently Closed</span>';
        controlsHtml = `<div class="text-[10px] text-slate-500">${status === 'revoked' ? 'You removed this pledge and cannot pledge again.' : 'You declined your one chance to pledge.'}</div>`;
    }

    card.innerHTML = `
        <div class="flex items-center justify-between gap-2">
            <div class="font-bold text-xs text-white">${cfg.label}</div>
            ${statusBadge}
        </div>
        <p class="text-[11px] text-slate-400">${cfg.desc}</p>
        ${controlsHtml}
    `;

    const acceptBtn = card.querySelector('[data-action="accept"]');
    const declineBtn = card.querySelector('[data-action="decline"]');
    const removeBtn = card.querySelector('[data-action="remove"]');

    if (acceptBtn) {
        acceptBtn.onclick = () => {
            hs[cfg.key] = 'accepted';
            modStat('happy', 6);
            addLog(`Signed the ${cfg.label} (will execute upon death).`);
            showToast(`${cfg.label} accepted!`);
            renderAll();
            openHospitalDonationSubmenu();
        };
    }
    if (declineBtn) {
        declineBtn.onclick = () => {
            hs[cfg.key] = 'declined';
            addLog(`Declined the ${cfg.label}.`);
            showToast('Pledge declined');
            renderAll();
            openHospitalDonationSubmenu();
        };
    }
    if (removeBtn) {
        removeBtn.onclick = () => {
            hs[cfg.key] = 'revoked';
            addLog(`Removed ${cfg.label}. You can no longer pledge for this again.`);
            showToast('Pledge removed permanently');
            renderAll();
            openHospitalDonationSubmenu();
        };
    }
    body.appendChild(card);
});
    }

    function openHospitalOptometristSubmenu() {
const body = document.getElementById('loc-modal-body');
if (!body) return;
const hs = ensureHospitalState(state);
const curIdx = state.appearance?.glassesIdx || 0;
const curGlasses = APPEARANCE_OPTIONS.glasses[curIdx] || 'None';
renderSubmenuHeader(body, 'Optometrist', `Current: ${curGlasses}`, 'text-neoncyan');

appendHospitalSubmenuButton(body, {
    title: 'Eye Check-Up',
    desc: 'Comprehensive vision exam & retinal scan',
    cost: localCost(70),
    energy: 5,
    badge: '+6 Health +4 Happy',
    run: () => {
        modStat('health', 6);
        modStat('happy', 4);
        if (curIdx === 0 && !hs.hasLasik && Math.random() < 0.22) {
            state.appearance.glassesIdx = randInt(1, 2);
            addLog(`Eye check-up completed: prescribed ${APPEARANCE_OPTIONS.glasses[state.appearance.glassesIdx]} glasses.`);
            showToast('Prescribed glasses!');
        } else {
            addLog('Completed an eye check-up at the optometrist (+6 Health).');
            showToast('Vision checked! +6 Health');
        }
    },
    refresh: openHospitalOptometristSubmenu
});

const lasikCost = localCost(1800);
const alreadyClear = curIdx === 0 && hs.hasLasik;
appendHospitalSubmenuButton(body, {
    title: 'LASIK Eye Surgery',
    desc: alreadyClear ? 'You already had LASIK and wear no eyewear' : 'Permanent laser vision correction to remove eyewear',
    cost: alreadyClear ? 0 : lasikCost,
    energy: 15,
    minAge: 18,
    disabled: alreadyClear,
    disabledReason: 'LASIK already completed',
    badge: alreadyClear ? 'Completed ✓' : '+10 Looks +12 Happy',
    badgeClass: 'text-neonemerald',
    run: () => {
        state.appearance.glassesIdx = 0;
        hs.hasLasik = true;
        modStat('looks', 10);
        modStat('happy', 12);
        modStat('health', 5);
        addLog('Underwent LASIK surgery! Eyewear removed (+10 Looks, +12 Happy).');
        showToast('LASIK complete! Eyewear removed');
    },
    refresh: openHospitalOptometristSubmenu
});

const eyewearLabel = document.createElement('div');
eyewearLabel.className = 'text-[10px] font-bold uppercase tracking-wider text-slate-400 pt-2';
eyewearLabel.textContent = 'Change Eyewear';
body.appendChild(eyewearLabel);

const grid = document.createElement('div');
grid.className = 'grid grid-cols-2 gap-2';
APPEARANCE_OPTIONS.glasses.forEach((gName, idx) => {
    const isCurrent = idx === curIdx;
    const frameCost = idx === 0 ? 0 : localCost(60);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `p-2.5 rounded-xl border text-left transition ${isCurrent ? 'bg-neoncyan/15 border-neoncyan text-neoncyan' : 'bg-appbg hover:bg-surface border-slate-800 text-slate-200'}`;
    btn.innerHTML = `<div class="font-bold text-xs truncate">${gName}</div><div class="text-[10px] text-slate-400 mt-0.5">${isCurrent ? 'Equipped' : (frameCost > 0 ? fmtMoney(frameCost) : 'Free')}</div>`;
    btn.onclick = () => {
        if (isCurrent) return;
        if (frameCost > 0 && state.cash < frameCost) { showToast(`Need ${fmtMoney(frameCost)}`); return; }
        if (frameCost > 0) state.cash -= frameCost;
        state.appearance.glassesIdx = idx;
        addLog(idx === 0 ? 'Removed eyewear at the optometrist.' : `Switched eyewear to ${gName} (${fmtMoney(frameCost)}).`);
        showToast(idx === 0 ? 'Eyewear removed' : `Equipped ${gName}`);
        renderAll();
        openHospitalOptometristSubmenu();
    };
    grid.appendChild(btn);
});
body.appendChild(grid);
    }

    function openHospitalPsychiatristSubmenu() {
const body = document.getElementById('loc-modal-body');
if (!body) return;
const hs = ensureHospitalState(state);
renderSubmenuHeader(body, 'Psychiatrist', `Sessions this year: ${hs.psychSessionsThisYear}`, 'text-neonpurple');

const info = document.createElement('div');
info.className = 'p-3 rounded-2xl bg-surface/60 border border-slate-800 text-[11px] text-slate-300';
info.innerHTML = `First <span class="font-bold text-neonemerald">2 sessions/year</span> boost Happiness & Health. You can still take more sessions, but extra sessions make <span class="font-bold text-slate-200">no stat changes</span>.`;
body.appendChild(info);

const sessionCost = localCost(120);
const effectiveLeft = Math.max(0, 2 - hs.psychSessionsThisYear);
appendHospitalSubmenuButton(body, {
    title: 'Take 1 Therapy Session',
    desc: effectiveLeft > 0 ? `Improves Happy & Health (${effectiveLeft} effective left this year)` : 'No stat changes after 2 sessions/year (still available)',
    cost: sessionCost,
    energy: 10,
    badge: effectiveLeft > 0 ? '+Happy +Health' : 'No Stat Effect',
    badgeClass: effectiveLeft > 0 ? 'text-neonemerald' : 'text-slate-400',
    run: () => {
        hs.psychSessionsThisYear += 1;
        if (hs.psychSessionsThisYear <= 2) {
            modStat('happy', 14, { bypassCap: true });
            modStat('health', 8, { bypassCap: true });
            addLog(`Completed psychiatrist session #${hs.psychSessionsThisYear} this year (+14 Happy, +8 Health).`);
            showToast('+14 Happy, +8 Health!');
        } else {
            addLog(`Completed psychiatrist session #${hs.psychSessionsThisYear} this year (no stat changes).`);
            showToast('Session complete (no stat changes)');
        }
    },
    refresh: openHospitalPsychiatristSubmenu
});
    }

    function openHospitalWitchcraftSubmenu() {
const body = document.getElementById('loc-modal-body');
if (!body) return;
const hs = ensureHospitalState(state);
const lethalList = hs.diseases.filter(d => d.category === 'lethal');
renderSubmenuHeader(body, 'Witchcraft', 'Forbidden Rituals', 'text-rose-400');

const warn = document.createElement('div');
warn.className = 'p-3 rounded-2xl bg-rose-950/35 border border-rose-500/40 text-[11px] text-rose-200 space-y-1';
warn.innerHTML = `
    <div class="font-bold text-rose-400"><i class="fa-solid fa-skull-crossbones mr-1"></i> Extreme Danger</div>
    <p>Evil rituals drain your health and stats with <b>no lower limit</b> (all stats can drop to 0 and end your life). No stat gains—only a tiny chance to cure a <b>lethal disease</b>.</p>
    ${lethalList.length ? `<div class="text-[10px] text-neonamber font-semibold pt-1">Active Lethal Disease: ${lethalList.map(d => d.name).join(', ')}</div>` : `<div class="text-[10px] text-slate-400 pt-1">No lethal disease currently active.</div>`}
`;
body.appendChild(warn);

const rituals = [
    { title: 'Consume Shadow Bone Brew', desc: 'Bitter dark elixir • Heavy health & vitality drain', cost: localCost(60), energy: 5, healthDmg: [15, 28], otherDmg: [5, 14], cureChance: 0.05 },
    { title: 'Perform Blood Moon Hex', desc: 'Forbidden nocturnal ritual • Severe all-stat drain', cost: localCost(120), energy: 5, healthDmg: [20, 35], otherDmg: [8, 18], cureChance: 0.08 }
];

rituals.forEach(r => {
    appendHospitalSubmenuButton(body, {
        title: r.title,
        desc: r.desc,
        cost: r.cost,
        energy: r.energy,
        badge: 'Evil Ritual',
        badgeClass: 'text-rose-400',
        cardClass: 'bg-appbg hover:bg-rose-950/25 border-rose-900/50 hover:border-rose-500/60',
        run: () => {
            const hDmg = randInt(r.healthDmg[0], r.healthDmg[1]);
            state.stats.health = Math.max(0, state.stats.health - hDmg);
            ['happy', 'looks', 'smart', 'athletic'].forEach(k => {
                const d = randInt(r.otherDmg[0], r.otherDmg[1]);
                state.stats[k] = Math.max(0, state.stats[k] - d);
            });

            const activeLethal = hs.diseases.find(d => d.category === 'lethal');
            if (activeLethal && Math.random() < r.cureChance) {
                hs.diseases = hs.diseases.filter(d => d.id !== activeLethal.id);
                addLog(`Performed ${r.title}: suffered -${hDmg} Health & stat drain, but miraculously CURED ${activeLethal.name}!`);
                showToast(`Cured ${activeLethal.name}!`);
            } else {
                addLog(`Performed ${r.title}: dark backlash drained -${hDmg} Health and all stats.`);
                showToast(`Dark backlash! -${hDmg} Health`);
            }

            const allZero = ['smart', 'happy', 'looks', 'health', 'athletic'].every(k => (state.stats[k] || 0) <= 0);
            if (state.stats.health <= 0 || allZero) {
                closeLocationModal();
                triggerDeath('Consumed by Dark Witchcraft Rituals');
            }
        },
        refresh: openHospitalWitchcraftSubmenu
    });
});
    }

    const prevGetActions = getActionsForLocation;
    getActionsForLocation = function(locKey) {
if (locKey === 'hospital') {
    const hs = ensureHospitalState(state);
    const detectedCount = hs.diseases.filter(d => d.detected).length;
    return [
        {
            title: 'Doctors',
            desc: detectedCount ? `3 local clinics & specialist care (${detectedCount} detected)` : '3 local clinics & 1 diagnostic specialist',
            cost: 0, energy: 0, isSubmenu: true,
            badge: '<i class="fa-solid fa-chevron-right text-xs text-neoncyan"></i>',
            run: () => openHospitalDoctorsSubmenu()
        },
        {
            title: 'Alternative Doctors',
            desc: 'Acupuncture, Chiropractor, Aura Cleanser, Homeopathic & Ayurvedic',
            cost: 0, energy: 0, isSubmenu: true,
            badge: '<i class="fa-solid fa-chevron-right text-xs text-neonemerald"></i>',
            run: () => openHospitalAltDoctorsSubmenu()
        },
        {
            title: 'Emergency Room',
            desc: 'Immediate critical care & rapid health stabilization',
            cost: localCost(450), energy: 0,
            badge: '+45 Health',
            run: () => {
                modStat('health', 45, { bypassCap: true });
                modStat('happy', 5, { bypassCap: true });
                addLog('Admitted to the Emergency Room and stabilized (+45 Health).');
                showToast('ER stabilized! +45 Health');
            }
        },
        {
            title: 'Donation Bank',
            desc: 'Blood, Plasma, Kidney, Sperm & Organ/Eye death pledges',
            cost: 0, energy: 0, isSubmenu: true,
            badge: '<i class="fa-solid fa-chevron-right text-xs text-neonamber"></i>',
            run: () => openHospitalDonationSubmenu()
        },
        {
            title: 'Optometrist',
            desc: 'Eye check-up, change eyewear, or LASIK surgery',
            cost: 0, energy: 0, isSubmenu: true,
            badge: '<i class="fa-solid fa-chevron-right text-xs text-neoncyan"></i>',
            run: () => openHospitalOptometristSubmenu()
        },
        {
            title: 'Psychiatrist',
            desc: 'Mental health therapy ($120/session • 2 effective/year)',
            cost: 0, energy: 0, isSubmenu: true,
            badge: '<i class="fa-solid fa-chevron-right text-xs text-neonpurple"></i>',
            run: () => openHospitalPsychiatristSubmenu()
        },
        {
            title: 'Witchcraft',
            desc: 'Evil rituals — severe stat drain to 0, rare lethal disease cure',
            cost: 0, energy: 0, isSubmenu: true,
            badge: '<i class="fa-solid fa-skull text-xs text-rose-400"></i>',
            run: () => openHospitalWitchcraftSubmenu()
        }
    ];
}
return prevGetActions(locKey);
    };

    window.openHospitalDoctorsSubmenu = openHospitalDoctorsSubmenu;
})();
