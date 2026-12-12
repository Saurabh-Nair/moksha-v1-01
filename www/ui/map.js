function clampMapCam(x, y) {
    return { x: Math.max(-65, Math.min(65, x)), y: Math.max(-55, Math.min(55, y)) };
}
function applyMapTransform() {
    const el = document.getElementById('map-world-layer');
    if (el) el.style.transform = `translate(${mapCam.x}px, ${mapCam.y}px)`;
}
function nudgeMapCamera(dx, dy) {
    mapCam = clampMapCam(mapCam.x + dx, mapCam.y + dy);
    applyMapTransform();
}
function resetMapCamera() {
    mapCam = { x: 0, y: 0 };
    applyMapTransform();
}
function onMapPointerDown(e) {
    if (e.target.closest('button')) return;
    mapDrag = { active: true, startX: e.clientX, startY: e.clientY, origX: mapCam.x, origY: mapCam.y, moved: false };
}
function onMapPointerMove(e) {
    if (!mapDrag.active) return;
    const dx = e.clientX - mapDrag.startX;
    const dy = e.clientY - mapDrag.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) mapDrag.moved = true;
    mapCam = clampMapCam(mapDrag.origX + dx, mapDrag.origY + dy);
    applyMapTransform();
}
function onMapPointerUp() {
    mapDrag.active = false;
    setTimeout(() => { mapDrag.moved = false; }, 0);
}

function getDynamicMapNodes() {
    const nodes = [
        { key: 'home', x: 220, y: 152, icon: state.housingType === 'shelter' ? '🏚️' : '🏠', label: state.housingType === 'shelter' ? 'Shelter' : (state.movedOut ? 'My Place' : 'Home') }
    ];

    if (state.movedOut) nodes.push({ key: 'parentsHouse', x: 155, y: 98, icon: '🏡', label: 'Parents' });
    if (state.age >= 2) nodes.push({ key: 'park', x: 120, y: 108, icon: '🌳', label: 'Park' });

    const showSchool = ['elementary', 'middle', 'high_school', 'higher_ed'].includes(state.schoolStage) || state.age >= 18;
    if (showSchool) {
        nodes.push({ key: 'school', x: 315, y: 278, icon: '🎓', label: state.schoolStage === 'higher_ed' ? 'College' : 'School' });
    }

    if (state.isEmployed || state.age >= 16) {
        nodes.push({ key: 'work', x: 135, y: 278, icon: '💼', label: state.isEmployed ? 'Work' : 'Jobs' });
    }

    if (state.age >= 16) {
        nodes.push({ key: 'gym', x: 65, y: 198, icon: '🏋️', label: 'Gym & Spa' });
    }

    if (state.age >= 14) {
        nodes.push({ key: 'bank', x: 225, y: 294, icon: '🏦', label: 'Bank' });
    }

    if (state.age >= 18) {
        nodes.push({ key: 'club', x: 280, y: 215, icon: '🍸', label: 'Nightclub' });
    }

    nodes.push({ key: 'hospital', x: 155, y: 215, icon: '🏥', label: 'Hospital' });

    if (state.age >= 14) {
        nodes.push({ key: 'alley', x: 385, y: 215, icon: '🕶️', label: 'Alley' });
    }

    nodes.push({ key: 'maternalGPHouse', x: 220, y: 38, icon: '👵', label: 'Grandparents' });
    nodes.push({ key: 'paternalGPHouse', x: 325, y: 68, icon: '👴', label: "Chloe's House" });

    const allHouses = state.familyTree?.auntUncleHouseholds || [];
    const matHouses = allHouses.filter(h => h.side === 'Maternal');
    const patHouses = allHouses.filter(h => h.side === 'Paternal');

    const matCoords = [{ x: 68, y: 148 }, { x: 112, y: 62 }];
    const patCoords = [{ x: 375, y: 132 }, { x: 355, y: 212 }];

    matHouses.forEach((h, idx) => {
        const pos = matCoords[idx % matCoords.length];
        nodes.push({ key: h.id, x: pos.x, y: pos.y, icon: h.head.role.includes('Aunt') ? '👩🏽‍🦱' : '👨🏽‍🦱', label: h.label });
    });
    patHouses.forEach((h, idx) => {
        const pos = patCoords[idx % patCoords.length];
        nodes.push({ key: h.id, x: pos.x, y: pos.y, icon: h.head.role.includes('Aunt') ? '👩🏻‍🦰' : '👨🏻‍🦰', label: h.label });
    });

    return nodes;
}

function renderActivityPaths(nodes) {
    const glow = document.getElementById('activity-paths-glow');
    const bg = document.getElementById('activity-paths-bg');
    const fg = document.getElementById('activity-paths-fg');
    if (!bg || !fg || !glow) return;

    const byKey = Object.fromEntries(nodes.map(n => [n.key, n]));
    const home = byKey.home;
    if (!home) { glow.innerHTML = ''; bg.innerHTML = ''; fg.innerHTML = ''; return; }

    const edges = [];
    const seen = new Set();
    const addEdge = (aKey, bKey) => {
        const a = byKey[aKey], b = byKey[bKey];
        if (!a || !b) return;
        const pair = aKey < bKey ? `${aKey}|${bKey}` : `${bKey}|${aKey}`;
        if (seen.has(pair)) return;
        seen.add(pair);
        edges.push([a, b]);
    };

    nodes.forEach(n => {
        if (n.key !== 'home') addEdge('home', n.key);
    });

    const loopPairs = [
        ['maternalGPHouse', 'paternalGPHouse'],
        ['maternalGPHouse', 'park'],
        ['paternalGPHouse', 'alley'],
        ['park', 'gym'],
        ['gym', 'hospital'],
        ['hospital', 'work'],
        ['work', 'bank'],
        ['bank', 'school'],
        ['school', 'club'],
        ['club', 'alley'],
        ['hospital', 'club'],
        ['park', 'parentsHouse']
    ];
    loopPairs.forEach(([k1, k2]) => addEdge(k1, k2));

    const auNodes = nodes.filter(n => n.key.startsWith('au_house_'));
    auNodes.forEach(n => {
        addEdge(n.key, n.key.includes('maternal') ? 'maternalGPHouse' : 'paternalGPHouse');
    });

    const lines = edges
        .map(([a, b]) => `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" />`)
        .join('');
    glow.innerHTML = lines;
    bg.innerHTML = lines;
    fg.innerHTML = lines;
}

function renderMapButtons() {
    const box = document.getElementById('map-buttons-container');
    box.innerHTML = '';
    const nodes = getDynamicMapNodes();
    renderActivityPaths(nodes);

    nodes.forEach(node => {
        const isHere = currentMapLocKey === node.key;
        const btn = document.createElement('button');
        btn.type = "button";
        btn.onclick = (e) => {
            e.stopPropagation();
            if (mapDrag.moved) return;
            selectLocation(node.key, node.x, node.y);
        };
        btn.style.left = `${node.x}px`;
        btn.style.top = `${node.y}px`;
        btn.className = "absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center z-10 focus:outline-none";

        const ringStyle = isHere
            ? "w-10 h-10 bg-slate-900/95 border-2 border-neoncyan shadow-[0_0_18px_rgba(0,240,255,0.85)] scale-105"
            : "w-9 h-9 bg-slate-900/90 border border-slate-700/90 group-hover:border-neoncyan/70 shadow-md";
        const labelStyle = isHere
            ? "bg-neoncyan text-slate-950 font-extrabold border-neoncyan shadow-[0_0_10px_rgba(0,240,255,0.45)]"
            : "bg-slate-900/95 text-slate-200 font-semibold border-slate-700/80";

        btn.innerHTML = `<div class="${ringStyle} rounded-full flex items-center justify-center text-base transition-all duration-200">${node.icon}</div><span class="mt-1 px-2 py-[1px] rounded-md border text-[9px] tracking-tight whitespace-nowrap ${labelStyle}">${node.label}</span>`;
        box.appendChild(btn);
    });
}

function getPeopleForLocation(locKey) {
    if (locKey === 'home') {
        if (state.movedOut || !state.familyTree) return [];
        return [state.familyTree.mom, state.familyTree.dad, ...state.familyTree.siblings];
    }
    if (locKey === 'parentsHouse') return state.familyTree ? [state.familyTree.mom, state.familyTree.dad, ...state.familyTree.siblings] : [];
    if (locKey === 'maternalGPHouse') return state.familyTree?.maternalGrandparents || [];
    if (locKey === 'paternalGPHouse') return state.familyTree?.paternalGrandparents || [];
    if (locKey.startsWith('au_house_')) {
        const h = (state.familyTree?.auntUncleHouseholds || []).find(item => item.id === locKey);
        return h ? h.members : [];
    }
    const basePeople = state.people[locKey] || [];
    const friendList = state.friends || [];
    if (locKey === 'school') return [...basePeople, ...friendList.filter(f => f.role.includes('Classmate') || f.role === 'Friend')];
    if (locKey === 'work') return [...friendList.filter(f => f.role.includes('Coworker') || f.role === 'Friend'), ...basePeople];
    if (locKey === 'club' || locKey === 'park') return [...friendList, ...basePeople];
    return basePeople;
}

function getLocationMeta(locKey) {
    if (locKey === 'home') {
        const subMap = { parents: "Living with parents & siblings", shelter: "Free community shelter", rent: "Your rented apartment", owned: "Your owned home" };
        return { title: state.housingType === 'shelter' ? "Community Shelter" : (state.movedOut ? "Your Home" : "Family Home"), subtitle: subMap[state.housingType] || "Home", icon: state.housingType === 'shelter' ? "🏚️" : "🏠" };
    }
    if (locKey === 'parentsHouse') return { title: "Parents' House", subtitle: "Parents & siblings live here", icon: "🏡" };
    if (locKey === 'maternalGPHouse') return { title: "Grandparents", subtitle: `Maternal grandparents (${state.familyTree?.maternalMaidenName || ''} line)`, icon: "👵" };
    if (locKey === 'paternalGPHouse') return { title: "Chloe's House", subtitle: "Neighbor & family circle", icon: "👴" };
    if (locKey.startsWith('au_house_')) {
        const h = (state.familyTree?.auntUncleHouseholds || []).find(item => item.id === locKey);
        return { title: h ? `${h.head.name}'s House` : "Relative's House", subtitle: h ? h.subtitle : "Extended family", icon: h?.side === 'Maternal' ? "💜" : "🩵" };
    }
    const staticMeta = {
        park: { title: "Neighborhood Park", subtitle: "Fresh air & light exercise", icon: "🌳" },
        school: { title: state.courseName || state.schoolName || "Campus & Academics", subtitle: isInActiveSchool() ? `${getCurrentTermName()} • Active Enrollment` : "Courses, degrees & post-HS tracks", icon: "🎓" },
        work: { title: state.isEmployed ? (state.jobTitle || "Workplace") : "Job Board", subtitle: state.isEmployed ? `${fmtMoney(state.salary)}/yr • Quit or switch anytime` : "Pick a job to start working", icon: "💼" },
        gym: { title: "Gym & Spa", subtitle: "Health, athletics & looks (16+)", icon: "🏋️" },
        club: { title: "Nightclub", subtitle: "Socialize & party (18+)", icon: "🍸" },
        hospital: { title: "Hospital", subtitle: "Medical care", icon: "🏥" },
        bank: { title: "Bank", subtitle: "Savings, loans & investments (14+)", icon: "🏦" },
        alley: { title: "Alley", subtitle: "Risky hustles (14+)", icon: "🕶️" }
    };
    return staticMeta[locKey] || { title: "Location", subtitle: "", icon: "📍" };
}

function updateSchoolSubHeader() {
    const subHdr = document.getElementById('school-sub-header');
    if (!subHdr) return;
    if (activeLocationKey !== 'school' || !isInActiveSchool()) {
        subHdr.classList.add('hidden');
        return;
    }
    subHdr.classList.remove('hidden');

    const stageLabels = {
        elementary: "ELEMENTARY SCHOOL",
        middle: "MIDDLE SCHOOL",
        high_school: "HIGH SCHOOL",
        higher_ed: "COLLEGE / UNIVERSITY"
    };
    document.getElementById('sh-stage-pill').textContent = stageLabels[state.schoolStage] || "SCHOOL";

    const standing = state.disciplinaryStanding || "Good Standing";
    const stEl = document.getElementById('sh-standing-pill');
    stEl.textContent = standing;
    stEl.className = standing === "Good Standing"
        ? "px-2 py-0.5 rounded-md bg-neonemerald/15 border border-neonemerald/40 text-[9px] font-bold text-neonemerald"
        : "px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/40 text-[9px] font-bold text-amber-300";

    const cap = getDynamicFriendCap(state);
    const curFriends = (state.friends || []).length;
    document.getElementById('sh-friend-cap').textContent = `Friends: ${curFriends} / ${cap}`;

    const gradeInfo = getFormattedGradeInfo(state);
    document.getElementById('sh-grade-scale-label').textContent = gradeInfo.scaleLabel;
    document.getElementById('sh-grade-display').textContent = gradeInfo.text;
    document.getElementById('sh-grade-bar').style.width = `${gradeInfo.pct}%`;
}
