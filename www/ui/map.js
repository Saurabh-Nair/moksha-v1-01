const MAP_WORLD_W = 440;
const MAP_WORLD_H = 320;
const MAP_COVER_BLEED = 1.02;

function mapViewportSize() {
    const vp = document.getElementById('map-viewport');
    return {
        w: vp ? vp.clientWidth : 448,
        h: vp ? vp.clientHeight : 220
    };
}
function mapWorldScale() {
    const vp = mapViewportSize();
    const cover = Math.max(vp.w / MAP_WORLD_W, vp.h / MAP_WORLD_H);
    return cover * MAP_COVER_BLEED;
}
function clampMapCam(x, y) {
    const vp = mapViewportSize();
    const scale = mapWorldScale();
    const minX = Math.min(0, vp.w - MAP_WORLD_W * scale);
    const minY = Math.min(0, vp.h - MAP_WORLD_H * scale);
    return {
        x: Math.max(minX, Math.min(0, x)),
        y: Math.max(minY, Math.min(0, y))
    };
}
function applyMapTransform() {
    const el = document.getElementById('map-world-layer');
    if (!el) return;
    const scale = mapWorldScale();
    el.style.transform = `translate3d(${mapCam.x}px, ${mapCam.y}px, 0) scale(${scale})`;
}
function fitMapCamera() {
    mapCam = clampMapCam(mapCam.x, mapCam.y);
    applyMapTransform();
}
function nudgeMapCamera(dx, dy) {
    mapCam = clampMapCam(mapCam.x + dx, mapCam.y + dy);
    applyMapTransform();
}
function resetMapCamera() {
    const vp = mapViewportSize();
    const scale = mapWorldScale();
    mapCam = clampMapCam((vp.w - MAP_WORLD_W * scale) / 2, (vp.h - MAP_WORLD_H * scale) / 2);
    applyMapTransform();
}
function mapPointerScale() {
    const scale = window.__appScale;
    return scale && isFinite(scale) && scale > 0 ? scale : 1;
}
function flushMapDrag() {
    mapDrag.raf = 0;
    if (!mapDrag.active) return;
    mapCam = clampMapCam(mapDrag.origX + mapDrag.dx, mapDrag.origY + mapDrag.dy);
    applyMapTransform();
}
function onMapPointerDown(e) {
    if (e.target.closest('button')) return;
    mapDrag = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        origX: mapCam.x,
        origY: mapCam.y,
        dx: 0,
        dy: 0,
        raf: 0,
        moved: false
    };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
}
function onMapPointerMove(e) {
    if (!mapDrag.active) return;
    if (mapDrag.pointerId != null && e.pointerId !== mapDrag.pointerId) return;
    const scale = mapPointerScale();
    mapDrag.dx = (e.clientX - mapDrag.startX) / scale;
    mapDrag.dy = (e.clientY - mapDrag.startY) / scale;
    if (Math.abs(mapDrag.dx) > 4 || Math.abs(mapDrag.dy) > 4) mapDrag.moved = true;
    if (!mapDrag.raf) mapDrag.raf = requestAnimationFrame(flushMapDrag);
}
function onMapPointerUp(e) {
    if (mapDrag.raf) {
        cancelAnimationFrame(mapDrag.raf);
        flushMapDrag();
    }
    if (e && e.currentTarget && mapDrag.pointerId != null) {
        try { e.currentTarget.releasePointerCapture(mapDrag.pointerId); } catch (err) {}
    }
    mapDrag.active = false;
    setTimeout(() => { mapDrag.moved = false; }, 0);
}

function getDynamicMapNodes() {
    const nodes = [
        { key: 'home', x: 220, y: 152, icon: state.housingType === 'shelter' ? '🏚️' : '🏠', label: state.housingType === 'shelter' ? 'Shelter' : (state.movedOut ? 'My Place' : 'Home') }
    ];

    if (state.movedOut) nodes.push({ key: 'parentsHouse', x: 155, y: 98, icon: '🏡', label: 'Parents' });
    if (state.age >= 2) nodes.push({ key: 'park', x: 120, y: 108, icon: '🌳', label: 'Park' });
    if (state.age >= 8) nodes.push({ key: 'library', x: 300, y: 150, icon: '📚', label: 'Library' });

    const showSchool = ['elementary', 'middle', 'high_school', 'higher_ed'].includes(state.schoolStage) || state.age >= 18;
    if (showSchool) {
        nodes.push({ key: 'school', x: 315, y: 278, icon: '🎓', label: state.schoolStage === 'higher_ed' ? 'College' : 'School' });
    }

    if (state.isEmployed) {
        nodes.push({ key: 'work', x: 135, y: 278, icon: '💼', label: 'Work' });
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

// Street centers. Lots sit in the blocks between them.
const CITY_STREETS = [68, 155, 220, 325, 385];
const CITY_AVENUES = [68, 152, 215, 278];
const CITY_ROAD = 20;

function nearestAxis(value, axes) {
    return axes.reduce((best, n) => Math.abs(n - value) < Math.abs(best - value) ? n : best);
}

function cityRect(x, y, w, h, attrs) {
    if (w < 3 || h < 3) return '';
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" ${attrs || ''}/>`;
}

function nearAnyNode(x, y, nodes, pad) {
    return (nodes || []).some(n => Math.hypot(n.x - x, n.y - y) < pad);
}

function cityLayers(nodes) {
    const half = CITY_ROAD / 2;
    const left = 0;
    const right = 440;
    const top = 0;
    const bottom = 320;
    const sidewalks = [];
    const lots = [];
    const roads = [];
    const detail = [];
    const xEdges = [left, ...CITY_STREETS, right];
    const yEdges = [top, ...CITY_AVENUES, bottom];

    const roadPaint = 'fill="#1a2636" stroke="#22d3ee" stroke-width="0.6" stroke-opacity="0.28"';
    CITY_STREETS.forEach(x => {
        roads.push(cityRect(x - half, top, CITY_ROAD, bottom - top, roadPaint));
        for (let y = top + 12; y < bottom - 10; y += 18) {
            if (CITY_AVENUES.some(ay => Math.abs(y - ay) < half + 6)) continue;
            detail.push(`<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 7}" stroke="#a5f3fc" stroke-width="1" opacity="0.7"/>`);
        }
    });
    CITY_AVENUES.forEach(y => {
        roads.push(cityRect(left, y - half, right - left, CITY_ROAD, roadPaint));
        for (let x = left + 12; x < right - 10; x += 18) {
            if (CITY_STREETS.some(sx => Math.abs(x - sx) < half + 6)) continue;
            detail.push(`<line x1="${x}" y1="${y}" x2="${x + 7}" y2="${y}" stroke="#a5f3fc" stroke-width="1" opacity="0.7"/>`);
        }
    });

    (nodes || []).forEach(n => {
        const sx = nearestAxis(n.x, CITY_STREETS);
        const sy = nearestAxis(n.y, CITY_AVENUES);
        const dx = Math.abs(n.x - sx);
        const dy = Math.abs(n.y - sy);
        if (dx < 18 && dy < 18) return;
        if (dx <= dy) roads.push(cityRect(Math.min(n.x, sx), n.y - 4, Math.abs(n.x - sx), 8));
        else roads.push(cityRect(n.x - 4, Math.min(n.y, sy), 8, Math.abs(n.y - sy)));
    });

    for (let i = 0; i < xEdges.length - 1; i++) {
        for (let j = 0; j < yEdges.length - 1; j++) {
            const x1 = xEdges[i] + (i === 0 ? 2 : half);
            const x2 = xEdges[i + 1] - (i === xEdges.length - 2 ? 2 : half);
            const y1 = yEdges[j] + (j === 0 ? 2 : half);
            const y2 = yEdges[j + 1] - (j === yEdges.length - 2 ? 2 : half);
            const w = x2 - x1;
            const h = y2 - y1;
            if (w < 8 || h < 8) continue;
            const cx = (x1 + x2) / 2;
            const cy = (y1 + y2) / 2;
            const yard = (i + j) % 3 === 0 && !nearAnyNode(cx, cy, nodes, 26);
            sidewalks.push(cityRect(x1, y1, w, h, 'rx="1"'));
            lots.push(cityRect(x1 + 2.5, y1 + 2.5, w - 5, h - 5, yard ? 'fill="#10241f" rx="1"' : 'rx="1"'));
            if (w < 26 || h < 20 || nearAnyNode(cx, cy, nodes, 24)) {
                if (yard) {
                    detail.push(`<circle cx="${(x1 + 7).toFixed(1)}" cy="${(y1 + 7).toFixed(1)}" r="2.2" fill="#14584c"/>`);
                }
                continue;
            }
            const bw = Math.min(16, w * 0.42);
            const bh = Math.min(12, h * 0.38);
            const bx = x1 + 5;
            const by = y1 + 4;
            if (nearAnyNode(bx + bw / 2, by + bh / 2, nodes, 22)) continue;
            const edge = (i + j) % 2 === 0 ? '#22d3ee' : '#e879f9';
            detail.push(cityRect(bx, by, bw, bh, `fill="#243656" stroke="${edge}" stroke-width="0.8" stroke-opacity="0.8" rx="0.5"`));
            if (w > 42 && h > 28) {
                const bx2 = x2 - bw - 4;
                const by2 = y2 - bh - 4;
                if (!nearAnyNode(bx2 + bw / 2, by2 + bh / 2, nodes, 22)) {
                    detail.push(cityRect(bx2, by2, bw * 0.8, bh * 0.75, 'fill="#1c2c48" stroke="#22d3ee" stroke-width="0.7" stroke-opacity="0.55"'));
                }
            }
            if (yard) {
                detail.push(`<circle cx="${(x2 - 8).toFixed(1)}" cy="${(y1 + 8).toFixed(1)}" r="3.1" fill="#166554"/>`);
                detail.push(`<circle cx="${(x2 - 14).toFixed(1)}" cy="${(y1 + 12).toFixed(1)}" r="2" fill="#0e7490" opacity="0.85"/>`);
            }
        }
    }

    return {
        sidewalks: sidewalks.join(''),
        lots: lots.join(''),
        roads: roads.join(''),
        detail: detail.join('')
    };
}

function renderActivityPaths(nodes) {
    const glow = document.getElementById('activity-paths-glow');
    const bg = document.getElementById('activity-paths-bg');
    const asphalt = document.getElementById('activity-paths-asphalt');
    const fg = document.getElementById('activity-paths-fg');
    if (!bg || !fg || !glow) return;
    const layers = cityLayers(nodes || []);
    glow.innerHTML = layers.sidewalks;
    bg.innerHTML = layers.lots;
    if (asphalt) asphalt.innerHTML = layers.roads;
    fg.innerHTML = layers.detail;
}

function renderMapButtons() {
    const box = document.getElementById('map-buttons-container');
    box.innerHTML = '';
    const nodes = getDynamicMapNodes();
    renderActivityPaths(nodes);
    fitMapCamera();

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
    const meets = (state.loveMeets && state.loveMeets[locKey]) || [];
    if (locKey === 'school') return [...basePeople, ...friendList.filter(f => f.role.includes('Classmate') || f.role === 'Friend')];
    if (locKey === 'work') return [...friendList.filter(f => f.role.includes('Coworker') || f.role === 'Friend'), ...basePeople];
    if (locKey === 'club' || locKey === 'park') return [...friendList, ...basePeople, ...meets];
    if (locKey === 'gym' || locKey === 'library') return [...basePeople, ...meets];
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
        park: { title: "Neighborhood Park", subtitle: "Fresh air, a walk, and people passing through", icon: "🌳" },
        library: { title: "Library", subtitle: "Read, or notice who else is here", icon: "📚" },
        school: { title: state.courseName || state.schoolName || "Campus & Academics", subtitle: isInActiveSchool() ? `${getCurrentTermName()} • Active Enrollment` : "Courses, degrees & post-HS tracks", icon: "🎓" },
        work: { title: state.isEmployed ? (state.jobTitle || "Workplace") : "Job Board", subtitle: state.isEmployed ? `${fmtMoney(state.salary)}/yr • Quit or switch anytime` : "Pick a job to start working", icon: "💼" },
        gym: { title: "Gym & Spa", subtitle: "Health, athletics & looks (16+)", icon: "🏋️" },
        club: { title: "Nightclub", subtitle: "Socialize & party (18+)", icon: "🍸" },
        hospital: { title: "Hospital", subtitle: "Medical care", icon: "🏥" },
        bank: { title: "Bank", subtitle: "Cash, savings, debts, and things you own", icon: "🏦" },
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
    const actWrap = document.getElementById('sh-activity-wrap');
    const progress = typeof schoolActivityProgress === 'function' ? schoolActivityProgress(state) : null;
    if (!actWrap) return;
    if (!progress) {
        actWrap.classList.add('hidden');
        return;
    }
    actWrap.classList.remove('hidden');
    document.getElementById('sh-activity-label').textContent = `${progress.name} · ${progress.title}`;
    document.getElementById('sh-activity-next').textContent = progress.next;
    document.getElementById('sh-activity-bar').style.width = `${progress.pct}%`;
}
