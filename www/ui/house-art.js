// House pictures for Homes. Better and bigger kinds look richer.

function houseArtRank(kind) {
    if (typeof houseRank === 'function') return houseRank(kind);
    return { trailer: 1, condo: 2, townhome: 3, sfh: 4, villa: 5, manor: 6, estate: 7 }[kind] || 4;
}

function houseArtPalette(kind, condition) {
    const rank = houseArtRank(kind);
    const wear = Math.max(0, Math.min(1, (100 - (condition || 70)) / 100));
    const skies = ['#1b2436', '#17263a', '#14283c', '#122a40', '#102c44', '#0e2e48', '#0c304c'];
    const lawns = ['#3f4a32', '#35553a', '#2f5c3c', '#2a6440', '#246844', '#1f6c48', '#1a704c'];
    return {
        rank,
        wear,
        sky: skies[rank - 1] || skies[3],
        lawn: lawns[rank - 1] || lawns[3],
        wall: wear > 0.45 ? '#8b8174' : (rank >= 6 ? '#f3e6c8' : (rank >= 4 ? '#e8d7b8' : '#cfc3ae')),
        trim: rank >= 6 ? '#d4af67' : (rank >= 4 ? '#c9a36a' : '#9aa3ad'),
        roof: rank >= 6 ? '#6b2d3c' : (rank >= 4 ? '#7a3b32' : '#5b463c'),
        glow: rank >= 5 ? '#fbbf24' : '#fde68a',
        glass: wear > 0.5 ? '#64748b' : '#7dd3fc'
    };
}

function houseArtWindows(x, y, cols, rows, pal, lit) {
    let out = '';
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const wx = x + c * 16;
            const wy = y + r * 16;
            const on = lit && ((c + r) % 2 === 0);
            out += `<rect x="${wx}" y="${wy}" width="10" height="11" rx="1.5" fill="${on ? pal.glow : pal.glass}" opacity="${on ? 0.95 : 0.7}"/>`;
        }
    }
    return out;
}

function houseArtSvg(kind, condition, seed, haunted) {
    const pal = houseArtPalette(kind, condition);
    const rank = pal.rank;
    const n = (seed || 1) % 7;
    const wearBits = pal.wear > 0.4
        ? `<path d="M18 118 L28 108 M150 120 L162 110" stroke="#6b7280" stroke-width="1.4" opacity="0.7"/>`
        : '';
    const haunt = haunted ? `<circle cx="168" cy="28" r="10" fill="#f43f5e" opacity="0.35"/><text x="164" y="32" font-size="10" fill="#fecdd3">!</text>` : '';
    const trees = rank >= 4
        ? `<ellipse cx="${22 + n}" cy="108" rx="12" ry="16" fill="#1f6b45"/><rect x="${20 + n}" y="112" width="4" height="14" fill="#5b3a24"/>
           <ellipse cx="${176 - n}" cy="110" rx="11" ry="15" fill="#1a5c3c"/><rect x="${174 - n}" y="114" width="4" height="12" fill="#5b3a24"/>`
        : `<ellipse cx="24" cy="116" rx="8" ry="7" fill="#4b5563" opacity="0.7"/>`;
    const badge = rank >= 6
        ? `<rect x="8" y="8" width="46" height="14" rx="7" fill="#d4af67"/><text x="14" y="18" font-size="8" font-weight="700" fill="#1f1304">${rank >= 7 ? 'ESTATE' : 'MANOR'}</text>`
        : (rank >= 4 ? `<rect x="8" y="8" width="40" height="14" rx="7" fill="#00f0ff" opacity="0.85"/><text x="14" y="18" font-size="8" font-weight="700" fill="#042028">HOME</text>` : '');

    let body = '';
    if (kind === 'trailer') {
        body = `
            <rect x="38" y="78" width="124" height="36" rx="6" fill="${pal.wall}"/>
            <rect x="46" y="86" width="22" height="16" rx="2" fill="${pal.glass}"/>
            <rect x="78" y="86" width="22" height="16" rx="2" fill="${pal.glow}" opacity="0.8"/>
            <rect x="118" y="84" width="18" height="30" rx="2" fill="#6b5344"/>
            <circle cx="58" cy="116" r="7" fill="#1f2937"/><circle cx="142" cy="116" r="7" fill="#1f2937"/>
            <rect x="34" y="74" width="132" height="6" rx="2" fill="${pal.roof}"/>`;
    } else if (kind === 'condo') {
        body = `
            <rect x="62" y="28" width="76" height="92" rx="4" fill="${pal.wall}"/>
            <rect x="58" y="24" width="84" height="8" fill="${pal.trim}"/>
            ${houseArtWindows(72, 38, 3, 4, pal, pal.wear < 0.45)}
            <rect x="92" y="98" width="16" height="22" fill="#5b463c"/>`;
    } else if (kind === 'townhome') {
        body = `
            <polygon points="36,70 70,42 104,70" fill="${pal.roof}"/>
            <polygon points="96,70 130,42 164,70" fill="${pal.roof}"/>
            <rect x="40" y="70" width="60" height="50" fill="${pal.wall}"/>
            <rect x="100" y="70" width="60" height="50" fill="${pal.wall}"/>
            ${houseArtWindows(48, 78, 2, 2, pal, true)}
            ${houseArtWindows(110, 78, 2, 2, pal, pal.wear < 0.5)}
            <rect x="62" y="98" width="14" height="22" fill="#5b463c"/>
            <rect x="122" y="98" width="14" height="22" fill="#5b463c"/>`;
    } else if (kind === 'villa') {
        body = `
            <polygon points="34,68 100,28 166,68" fill="${pal.roof}"/>
            <rect x="42" y="68" width="116" height="52" fill="${pal.wall}"/>
            <rect x="38" y="64" width="124" height="6" fill="${pal.trim}"/>
            ${houseArtWindows(54, 76, 4, 2, pal, true)}
            <rect x="90" y="92" width="20" height="28" fill="#6b3f2a"/>
            <rect x="28" y="108" width="28" height="12" rx="3" fill="#38bdf8" opacity="0.55"/>
            <ellipse cx="168" cy="112" rx="16" ry="8" fill="#1f6b45"/>`;
    } else if (kind === 'manor') {
        body = `
            <polygon points="28,64 100,22 172,64" fill="${pal.roof}"/>
            <rect x="36" y="64" width="128" height="56" fill="${pal.wall}"/>
            <rect x="30" y="58" width="18" height="62" fill="${pal.trim}"/>
            <rect x="152" y="58" width="18" height="62" fill="${pal.trim}"/>
            ${houseArtWindows(56, 72, 5, 2, pal, true)}
            <rect x="90" y="90" width="20" height="30" fill="#5b3a24"/>
            <rect x="86" y="86" width="28" height="6" fill="${pal.trim}"/>
            <circle cx="100" cy="48" r="5" fill="${pal.glow}"/>`;
    } else if (kind === 'estate') {
        body = `
            <rect x="18" y="108" width="164" height="8" fill="${pal.trim}" opacity="0.7"/>
            <polygon points="22,70 70,34 118,70" fill="${pal.roof}"/>
            <polygon points="108,74 146,42 184,74" fill="${pal.roof}"/>
            <rect x="28" y="70" width="86" height="50" fill="${pal.wall}"/>
            <rect x="114" y="74" width="64" height="46" fill="${pal.wall}"/>
            <rect x="22" y="64" width="14" height="56" fill="${pal.trim}"/>
            <rect x="100" y="64" width="14" height="56" fill="${pal.trim}"/>
            ${houseArtWindows(40, 78, 3, 2, pal, true)}
            ${houseArtWindows(124, 82, 2, 2, pal, true)}
            <rect x="62" y="94" width="18" height="26" fill="#5b3a24"/>
            <rect x="8" y="96" width="10" height="24" fill="${pal.trim}"/>
            <rect x="182" y="96" width="10" height="24" fill="${pal.trim}"/>
            <circle cx="70" cy="50" r="4" fill="${pal.glow}"/>`;
    } else {
        body = `
            <polygon points="40,68 100,30 160,68" fill="${pal.roof}"/>
            <rect x="48" y="68" width="104" height="52" fill="${pal.wall}"/>
            ${houseArtWindows(60, 76, 3, 2, pal, pal.wear < 0.5)}
            <rect x="90" y="94" width="18" height="26" fill="#5b463c"/>
            <rect x="132" y="52" width="10" height="18" fill="${pal.roof}"/>`;
    }

    return `<svg viewBox="0 0 200 132" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="200" height="132" fill="${pal.sky}"/>
        <circle cx="${160 - n * 3}" cy="26" r="${rank >= 5 ? 12 : 8}" fill="${rank >= 5 ? '#fde68a' : '#94a3b8'}" opacity="0.55"/>
        <rect y="108" width="200" height="24" fill="${pal.lawn}"/>
        ${trees}
        ${body}
        ${wearBits}
        ${badge}
        ${haunt}
    </svg>`;
}

function houseArtHtml(kind, condition, seed, haunted, size) {
    const rank = houseArtRank(kind);
    const cls = `home-art home-art-${size || 'md'} home-rank-${rank}`;
    return `<div class="${cls}">${houseArtSvg(kind, condition, seed, haunted)}</div>`;
}
