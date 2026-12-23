let portraitSeq = 0;

function portraitGender(app, gender) {
    if (gender === 'Female' || gender === 'Male' || gender === 'Non-Binary') return gender;
    if (typeof state !== 'undefined' && state && state.appearance === app && state.gender) return state.gender;
    if (typeof setupConfig !== 'undefined' && setupConfig && setupConfig.gender) return setupConfig.gender;
    return 'Male';
}

function portraitRace(race) {
    if (race) return race;
    if (typeof state !== 'undefined' && state && state.race) return state.race;
    if (typeof setupConfig !== 'undefined' && setupConfig && setupConfig.race) return setupConfig.race;
    return 'South Asian';
}

function shadeHex(hex, amount) {
    const raw = String(hex || '#f5cfa8').replace('#', '');
    const num = parseInt(raw.length === 3 ? raw.split('').map(c => c + c).join('') : raw, 16);
    const clampByte = (n) => Math.max(0, Math.min(255, n));
    const r = clampByte((num >> 16) + amount);
    const g = clampByte(((num >> 8) & 255) + amount);
    const b = clampByte((num & 255) + amount);
    if (r + g + b < 24) return '#1c1c22';
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

function scalpPath(fill, line) {
    return `<path d="M23,52 C20,8 80,8 77,52 C70,${line} 30,${line} 23,52 Z" fill="${fill}"/>`;
}

function hairShine(lite) {
    return `<path d="M34,18 Q50,12 66,18" stroke="${lite}" stroke-width="1.4" fill="none" opacity="0.38" stroke-linecap="round"/>`;
}

function sideHair(fill, endY) {
    return `<path d="M23,40 Q16,${Math.round((40 + endY) / 2)} 21,${endY} L29,${endY - 4} Q24,52 27,42 Z" fill="${fill}"/>`
        + `<path d="M77,40 Q84,${Math.round((40 + endY) / 2)} 79,${endY} L71,${endY - 4} Q76,52 73,42 Z" fill="${fill}"/>`;
}

function hangingLocks(fill, dark, width, endY) {
    const inner = Math.max(3.6, width - 2);
    return `<path d="M24,42 Q17,66 22,${endY}" stroke="${fill}" stroke-width="${width}" fill="none" stroke-linecap="round"/>`
        + `<path d="M76,42 Q83,66 78,${endY}" stroke="${fill}" stroke-width="${width}" fill="none" stroke-linecap="round"/>`
        + `<path d="M31,44 Q25,68 29,${endY - 3}" stroke="${dark}" stroke-width="${inner}" fill="none" stroke-linecap="round"/>`
        + `<path d="M69,44 Q75,68 71,${endY - 3}" stroke="${dark}" stroke-width="${inner}" fill="none" stroke-linecap="round"/>`
        + `<path d="M37,46 Q33,70 36,${endY - 6}" stroke="${fill}" stroke-width="${inner}" fill="none" stroke-linecap="round"/>`
        + `<path d="M63,46 Q67,70 64,${endY - 6}" stroke="${fill}" stroke-width="${inner}" fill="none" stroke-linecap="round"/>`;
}

function hairLayers(style, hairFill, hairDark, hairLite, isBaby, isSenior) {
    if (isBaby) {
        return {
            back: '',
            front: `<path d="M46,29 Q50,20 55,27" stroke="${hairFill}" stroke-width="2" fill="none" stroke-linecap="round"/>`
        };
    }

    let back = '';
    let front = scalpPath(hairFill, 30) + hairShine(hairLite);

    if (style === 'Bald') {
        front = '';
    } else if (style === 'Buzz Cut') {
        front = scalpPath(hairFill, 33) + hairShine(hairLite);
    } else if (style === 'Fade') {
        back = `<path d="M24,44 C24,32 76,32 76,44 L73,58 C68,44 32,44 27,58 Z" fill="${hairDark}" opacity="0.5"/>`;
        front = scalpPath(hairFill, 32) + hairShine(hairLite);
    } else if (style === 'Short Crop') {
        front = scalpPath(hairFill, 30) + hairShine(hairLite);
    } else if (style === 'Pixie') {
        front = scalpPath(hairFill, 29)
            + `<path d="M24,36 Q18,48 25,57" stroke="${hairFill}" stroke-width="4.2" fill="none" stroke-linecap="round"/>`
            + `<path d="M76,36 Q82,48 75,57" stroke="${hairFill}" stroke-width="4.2" fill="none" stroke-linecap="round"/>`
            + hairShine(hairLite);
    } else if (style === 'Side Part') {
        front = `<path d="M23,52 C20,8 80,8 77,48 C68,25 46,26 36,34 C28,38 24,45 23,52 Z" fill="${hairFill}"/>`
            + `<path d="M44,14 Q40,26 37,37" stroke="${hairDark}" stroke-width="1.5" fill="none" opacity="0.7"/>`
            + hairShine(hairLite);
    } else if (style === 'Mullet') {
        back = `<path d="M25,46 Q21,76 33,90 L67,90 Q79,76 75,46 Z" fill="${hairFill}"/>`;
        front = scalpPath(hairFill, 30) + hairShine(hairLite);
    } else if (style === 'Messy Quiff') {
        front = `<path d="M23,51 C16,10 38,2 54,8 C72,1 86,14 78,50 C68,26 36,28 23,51 Z" fill="${hairFill}"/>`
            + hairShine(hairLite);
    } else if (style === 'Spiky') {
        front = scalpPath(hairFill, 31)
            + `<path d="M25,34 L29,15 L36,30 L44,9 L52,28 L60,11 L69,30 L75,34 C67,28 33,28 25,34 Z" fill="${hairFill}"/>`;
    } else if (style === 'Undercut') {
        back = `<path d="M25,42 C25,32 75,32 75,42 L72,58 C67,44 33,44 28,58 Z" fill="${hairDark}"/>`;
        front = `<path d="M27,44 C28,7 72,5 74,40 C64,24 36,24 27,44 Z" fill="${hairFill}"/>` + hairShine(hairLite);
    } else if (style === 'Slick Back') {
        front = scalpPath(hairFill, 29)
            + `<path d="M35,17 Q50,11 65,17" stroke="${hairLite}" stroke-width="1.2" fill="none" opacity="0.4"/>`
            + `<path d="M37,21 Q50,15 63,21" stroke="${hairLite}" stroke-width="1" fill="none" opacity="0.28"/>`;
    } else if (style === 'Curtains') {
        front = `<path d="M23,52 C20,8 80,8 77,52 C71,28 58,26 50,39 C42,26 29,28 23,52 Z" fill="${hairFill}"/>`
            + `<path d="M50,16 L50,37" stroke="${hairDark}" stroke-width="1.1" opacity="0.45"/>`;
    } else if (style === 'Curly Afro') {
        const r = isSenior ? 30 : 35;
        back = `<circle cx="50" cy="37" r="${r}" fill="${hairFill}"/>`
            + `<circle cx="27" cy="43" r="11" fill="${hairFill}"/>`
            + `<circle cx="73" cy="43" r="11" fill="${hairFill}"/>`
            + `<circle cx="35" cy="23" r="10" fill="${hairFill}"/>`
            + `<circle cx="50" cy="17" r="11" fill="${hairFill}"/>`
            + `<circle cx="65" cy="23" r="10" fill="${hairFill}"/>`;
        front = scalpPath(hairFill, 32)
            + `<circle cx="32" cy="28" r="7" fill="${hairFill}"/>`
            + `<circle cx="44" cy="24" r="6.5" fill="${hairFill}"/>`
            + `<circle cx="56" cy="24" r="6.5" fill="${hairFill}"/>`
            + `<circle cx="68" cy="28" r="7" fill="${hairFill}"/>`;
    } else if (style === 'Long Straight' || style === 'Lob' || style === 'Hollywood Waves' || style === 'Long Wavy') {
        const long = style !== 'Lob';
        const endY = long ? 93 : 76;
        back = (style === 'Long Wavy' || style === 'Hollywood Waves')
            ? `<path d="M19,34 Q11,62 22,${endY} L78,${endY} Q89,62 81,34 Z" fill="${hairFill}"/>`
            : `<path d="M20,32 Q16,60 22,${endY} L78,${endY} Q84,60 80,32 Z" fill="${hairFill}"/>`;
        front = scalpPath(hairFill, 29) + sideHair(hairFill, long ? 70 : 62) + hairShine(hairLite);
    } else if (style === 'Ponytail') {
        back = `<ellipse cx="80" cy="58" rx="11" ry="28" transform="rotate(18 80 58)" fill="${hairFill}"/>`
            + `<circle cx="74" cy="34" r="6" fill="${hairDark}"/>`;
        front = scalpPath(hairFill, 29) + hairShine(hairLite);
    } else if (style === 'Half Up') {
        back = `<circle cx="50" cy="12" r="7.5" fill="${hairFill}"/>` + sideHair(hairFill, 84);
        front = scalpPath(hairFill, 29) + hairShine(hairLite);
    } else if (style === 'Top Bun' || style === 'Man Bun') {
        const cy = style === 'Man Bun' ? 12 : 10;
        const r = style === 'Man Bun' ? 8.5 : 10.5;
        back = `<circle cx="50" cy="${cy}" r="${r}" fill="${hairFill}"/>`
            + `<circle cx="50" cy="${cy}" r="${r - 4}" fill="${hairDark}" opacity="0.35"/>`;
        front = scalpPath(hairFill, 32) + hairShine(hairLite);
    } else if (style === 'Braids' || style === 'Twists' || style === 'Locs') {
        const width = style === 'Locs' ? 9 : (style === 'Twists' ? 7.8 : 7);
        back = hangingLocks(hairFill, hairDark, width, style === 'Locs' ? 93 : 89);
        front = scalpPath(hairFill, 30) + hairShine(hairLite);
    } else if (style === 'Cornrows') {
        front = scalpPath(hairFill, 30)
            + `<path d="M34,15 Q36,25 34,33" stroke="${hairDark}" stroke-width="1.6" fill="none"/>`
            + `<path d="M42,13 Q44,25 42,34" stroke="${hairDark}" stroke-width="1.6" fill="none"/>`
            + `<path d="M50,12 Q50,25 50,34" stroke="${hairDark}" stroke-width="1.6" fill="none"/>`
            + `<path d="M58,13 Q56,25 58,34" stroke="${hairDark}" stroke-width="1.6" fill="none"/>`
            + `<path d="M66,15 Q64,25 66,33" stroke="${hairDark}" stroke-width="1.6" fill="none"/>`;
    } else if (style === 'Bob Cut') {
        back = `<path d="M19,36 Q15,60 22,73 L78,73 Q85,60 81,36 Z" fill="${hairFill}"/>`;
        front = scalpPath(hairFill, 30) + sideHair(hairFill, 66) + hairShine(hairLite);
    }

    return { back, front };
}

function beardLayer(beard, hairFill, age) {
    if (age < 15 || !beard || beard === 'Clean') return '';
    if (beard === 'Stubble' || beard === 'Heavy Stubble' || age < 18) {
        const op = beard === 'Heavy Stubble' ? 0.52 : 0.38;
        return `<path d="M32,60 Q34,76 50,80 Q66,76 68,60 Q60,73 50,75 Q40,73 32,60 Z" fill="${hairFill}" opacity="${op}"/>`;
    }
    if (beard === 'Mustache') {
        return `<path d="M39,60.6 Q44.5,58 50,60.4 Q55.5,58 61,60.6 Q55.5,63.6 50,62.6 Q44.5,63.6 39,60.6 Z" fill="${hairFill}"/>`;
    }
    if (beard === 'Goatee') {
        return `<path d="M44,68.5 Q50,80 56,68.5 Q53.5,73.5 50,74.5 Q46.5,73.5 44,68.5 Z" fill="${hairFill}"/>`;
    }
    if (beard === 'Full Beard') {
        return `<path d="M28,53 Q25,70 34,78 Q50,85 66,78 Q75,70 72,53 L68,56 Q66,69 50,74 Q34,69 32,56 Z" fill="${hairFill}"/>`
            + `<path d="M35,67 Q50,82 65,67 Q61,76 50,79 Q39,76 35,67 Z" fill="${hairFill}"/>`
            + `<path d="M39,60.6 Q50,57.8 61,60.6 Q50,63.4 39,60.6 Z" fill="${hairFill}"/>`;
    }
    if (beard === 'Van Dyke') {
        return `<path d="M40,60.6 Q50,57.8 60,60.6 Q50,63.2 40,60.6 Z" fill="${hairFill}"/><path d="M45.5,69 Q50,79.5 54.5,69 Q50,72.8 45.5,69 Z" fill="${hairFill}"/>`;
    }
    if (beard === 'Chinstrap') {
        return `<path d="M30,55 Q29,72 50,81 Q71,72 70,55 L66.5,57 Q65.5,70 50,76 Q34.5,70 33.5,57 Z" fill="${hairFill}"/>`;
    }
    if (beard === 'Mutton Chops') {
        return `<path d="M28,51 Q24,65 32,75 L37.5,69 Q34,61 34,53 Z" fill="${hairFill}"/><path d="M72,51 Q76,65 68,75 L62.5,69 Q66,61 66,53 Z" fill="${hairFill}"/>`;
    }
    if (beard === 'Circle Beard') {
        return `<path d="M40,60.6 Q50,57.8 60,60.6 Q50,63.2 40,60.6 Z" fill="${hairFill}"/><path d="M43,67.5 Q50,80.5 57,67.5 Q54,73.5 50,74.5 Q46,73.5 43,67.5 Z" fill="${hairFill}"/>`;
    }
    if (beard === 'Anchor') {
        return `<path d="M40,60.6 Q50,57.8 60,60.6 Q50,63.2 40,60.6 Z" fill="${hairFill}"/><path d="M47,69 L47,77 Q50,80.5 53,77 L53,69 Z" fill="${hairFill}"/><path d="M43,77.5 Q50,81 57,77.5" stroke="${hairFill}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    }
    return '';
}

function browLayer(brows, hairDark, browY) {
    const lift = brows === 'Arched' || brows === 'Soft Arch' ? 2.2 : (brows === 'Straight' ? 0.2 : 0.8);
    const width = brows === 'Thick' ? 2.3 : (brows === 'Thin' ? 1 : (brows === 'Straight' ? 1.6 : 1.5));
    if (brows === 'Unibrow') {
        return `<path d="M33.5,${browY} Q50,${browY - 2.1} 66.5,${browY}" stroke="${hairDark}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    }
    if (brows === 'Slit') {
        return `<path d="M33.5,${browY} Q37,${browY - 1} 40.2,${browY - 0.3}" stroke="${hairDark}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
            + `<path d="M42.2,${browY - 0.4} Q43.4,${browY - 0.8} 44.4,${browY - 0.3}" stroke="${hairDark}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
            + `<path d="M55.6,${browY - 0.3} Q61.5,${browY - lift} 66.5,${browY}" stroke="${hairDark}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    }
    return `<path d="M33.5,${browY} Q38.6,${browY - lift} 44.2,${browY - 0.3}" stroke="${hairDark}" stroke-width="${width}" fill="none" stroke-linecap="round"/>`
        + `<path d="M55.8,${browY - 0.3} Q61.4,${browY - lift} 66.5,${browY}" stroke="${hairDark}" stroke-width="${width}" fill="none" stroke-linecap="round"/>`;
}

function eyeLayer(eyeY, eyeW, eyeH, eyeCol, spread, feminine) {
    const left = 38 + spread * 0.15;
    const right = 62 - spread * 0.15;
    const lid = feminine ? '#3f2a24' : '#2c211c';
    return `
        <path d="M${38 - eyeW},${eyeY} Q38,${eyeY - eyeH} ${38 + eyeW},${eyeY} Q38,${eyeY + eyeH * 0.72} ${38 - eyeW},${eyeY} Z" fill="#f7f1ea"/>
        <path d="M${62 - eyeW},${eyeY} Q62,${eyeY - eyeH} ${62 + eyeW},${eyeY} Q62,${eyeY + eyeH * 0.72} ${62 - eyeW},${eyeY} Z" fill="#f7f1ea"/>
        <circle cx="${left}" cy="${eyeY}" r="1.85" fill="${eyeCol}"/>
        <circle cx="${right}" cy="${eyeY}" r="1.85" fill="${eyeCol}"/>
        <circle cx="${left}" cy="${eyeY}" r="0.85" fill="#1a120e"/>
        <circle cx="${right}" cy="${eyeY}" r="0.85" fill="#1a120e"/>
        <circle cx="${left + 0.55}" cy="${eyeY - 0.55}" r="0.4" fill="#ffffff"/>
        <circle cx="${right + 0.55}" cy="${eyeY - 0.55}" r="0.4" fill="#ffffff"/>
        <path d="M${38 - eyeW},${eyeY - 0.2} Q38,${eyeY - eyeH - 0.3} ${38 + eyeW},${eyeY - 0.2}" stroke="${lid}" stroke-width="0.7" fill="none"/>
        <path d="M${62 - eyeW},${eyeY - 0.2} Q62,${eyeY - eyeH - 0.3} ${62 + eyeW},${eyeY - 0.2}" stroke="${lid}" stroke-width="0.7" fill="none"/>
    `;
}

function mouthLayer(mouth, mouthY, lip) {
    if (mouth === 'Smirk') return `<path d="M43.5,${mouthY + 0.4} Q51,${mouthY + 2.6} 58.2,${mouthY - 1.1}" stroke="${lip}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
    if (mouth === 'Grin') return `<path d="M42.2,${mouthY} Q50,${mouthY + 5.4} 57.8,${mouthY} Q50,${mouthY + 2.2} 42.2,${mouthY} Z" fill="#f8fafc" stroke="${lip}" stroke-width="1.1"/>`;
    if (mouth === 'Neutral') return `<path d="M44,${mouthY + 0.8} Q50,${mouthY + 1.1} 56,${mouthY + 0.8}" stroke="${lip}" stroke-width="1.45" fill="none" stroke-linecap="round"/>`;
    if (mouth === 'Closed') return `<path d="M44.2,${mouthY + 0.7} Q50,${mouthY + 1.5} 55.8,${mouthY + 0.7}" stroke="${lip}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
    if (mouth === 'Soft Smile') return `<path d="M43.6,${mouthY + 0.3} Q50,${mouthY + 2.8} 56.4,${mouthY + 0.3}" stroke="${lip}" stroke-width="1.45" fill="none" stroke-linecap="round"/>`;
    return `<path d="M42.8,${mouthY} Q50,${mouthY + 4.2} 57.2,${mouthY}" stroke="${lip}" stroke-width="1.55" fill="none" stroke-linecap="round"/>`;
}

function glassesLayer(glasses) {
    if (glasses === 'Rectangular') {
        return `<rect x="31" y="46.4" width="14.2" height="8.6" rx="1.4" fill="rgba(255,255,255,0.08)" stroke="#1e293b" stroke-width="1.3"/><rect x="54.8" y="46.4" width="14.2" height="8.6" rx="1.4" fill="rgba(255,255,255,0.08)" stroke="#1e293b" stroke-width="1.3"/><line x1="45.2" y1="50.2" x2="54.8" y2="50.2" stroke="#1e293b" stroke-width="1.2"/>`;
    }
    if (glasses === 'Thin Metal') {
        return `<rect x="31.2" y="46.6" width="13.8" height="8.2" rx="1.3" fill="rgba(255,255,255,0.06)" stroke="#94a3b8" stroke-width="0.9"/><rect x="55" y="46.6" width="13.8" height="8.2" rx="1.3" fill="rgba(255,255,255,0.06)" stroke="#94a3b8" stroke-width="0.9"/><line x1="45" y1="50.2" x2="55" y2="50.2" stroke="#94a3b8" stroke-width="0.8"/>`;
    }
    if (glasses === 'Round') {
        return `<circle cx="38" cy="50.4" r="6.6" fill="rgba(255,255,255,0.08)" stroke="#8a5a32" stroke-width="1.3"/><circle cx="62" cy="50.4" r="6.6" fill="rgba(255,255,255,0.08)" stroke="#8a5a32" stroke-width="1.3"/><line x1="44.6" y1="50.4" x2="55.4" y2="50.4" stroke="#8a5a32" stroke-width="1.2"/>`;
    }
    if (glasses === 'Cat Eye') {
        return `<path d="M29.5,48.2 L45,47.2 L44,55.4 Q37.2,58 30.2,54.6 Z" fill="rgba(255,255,255,0.08)" stroke="#1e293b" stroke-width="1.3"/><path d="M55,47.2 L70.5,48.2 L69.8,54.6 Q62.8,58 56,55.4 Z" fill="rgba(255,255,255,0.08)" stroke="#1e293b" stroke-width="1.3"/><line x1="45" y1="49" x2="55" y2="49" stroke="#1e293b" stroke-width="1.2"/>`;
    }
    if (glasses === 'Aviators') {
        return `<path d="M29.5,46.4 L45.6,46.4 L43.8,56.2 Q37.2,59 30.4,54.8 Z" fill="rgba(30,41,59,0.55)" stroke="#b45309" stroke-width="1.2"/><path d="M54.4,46.4 L70.5,46.4 L69.6,54.8 Q62.8,59 56.2,56.2 Z" fill="rgba(30,41,59,0.55)" stroke="#b45309" stroke-width="1.2"/><line x1="45.6" y1="48" x2="54.4" y2="48" stroke="#b45309" stroke-width="1.2"/>`;
    }
    if (glasses === 'Cyber Shades') {
        return `<path d="M29,46.8 L71,46.8 L67.8,55.4 L54.2,55.4 L50,52.4 L45.8,55.4 L32.2,55.4 Z" fill="rgba(15,23,42,0.62)" stroke="#67e8f9" stroke-width="1.1"/>`;
    }
    return '';
}

function hatLayer(hat) {
    if (hat === 'Cap') return `<path d="M26,33 C26,15 74,15 74,33 Z" fill="#1e3a5f"/><path d="M22,32.5 Q50,37 78,32.5 L76,36.2 Q50,40 24,36.2 Z" fill="#172f4d"/>`;
    if (hat === 'Beanie') return `<path d="M25,36 C25,13 75,13 75,36 Z" fill="#5b4b8a"/><rect x="24" y="30.5" width="52" height="6.5" rx="3" fill="#4c3d78"/>`;
    if (hat === 'Crown') return `<path d="M30,31 L30,17 L39,23 L50,13 L61,23 L70,17 L70,31 Z" fill="#d4a017" stroke="#a16207" stroke-width="1"/>`;
    if (hat === 'Headscarf') return `<path d="M23,42 C23,12 77,12 77,42 L73,38 C71,22 29,22 27,38 Z" fill="#6d4c9a"/><path d="M23,40 Q17,62 24,80 L31,74 Q26,58 28,42 Z" fill="#5b3d86"/><path d="M77,40 Q83,62 76,80 L69,74 Q74,58 72,42 Z" fill="#5b3d86"/>`;
    return '';
}

function buildCharacterSVG(app, age = 18, looks = 75, health = 95, gender, race) {
    const uid = `p${++portraitSeq}`;
    const safeApp = app || (typeof setupConfig !== 'undefined' ? setupConfig.appearance : {});
    const who = portraitGender(safeApp, gender);
    const heritage = portraitRace(race);
    const baseSkin = APPEARANCE_OPTIONS.skin[safeApp.skinIdx]?.hex || '#f5cfa8';
    const baseHairCol = APPEARANCE_OPTIONS.hairColor[safeApp.hairColorIdx]?.hex || '#2f1e14';
    const eyeCol = APPEARANCE_OPTIONS.eyeColor[safeApp.eyeColorIdx]?.hex || '#6b5428';
    const hairStyle = APPEARANCE_OPTIONS.hairStyle[safeApp.hairStyleIdx] || 'Side Part';
    const brows = APPEARANCE_OPTIONS.eyebrows[safeApp.eyebrowsIdx] || 'Natural';
    const beard = APPEARANCE_OPTIONS.facialHair[safeApp.facialHairIdx] || 'Clean';
    const mouth = APPEARANCE_OPTIONS.mouth[safeApp.mouthIdx] || 'Smile';
    const glasses = APPEARANCE_OPTIONS.glasses[safeApp.glassesIdx] || 'None';
    const hat = APPEARANCE_OPTIONS.hat[safeApp.hatIdx] || 'None';
    const bg = typeof portraitBgChoice === 'function' ? portraitBgChoice(safeApp) : { top: '#2c3b56', bottom: '#1c273b' };
    const L = clamp(looks) / 100;
    const H = clamp(health) / 100;

    let skin = baseSkin;
    if (H < 0.45) skin = blendHex(skin, '#c5c8a8', (0.45 - H) * 0.85);
    if (age >= 68) skin = blendHex(skin, '#d6c7bc', Math.min(0.25, (age - 68) * 0.01));
    const skinShadow = shadeHex(skin, -22);
    const skinLight = shadeHex(skin, 14);
    const lip = who === 'Female' ? '#a34b55' : '#8d4548';

    let grayFactor = 0;
    if (age >= 45 && age < 62) grayFactor = (age - 45) * 0.025;
    else if (age >= 62 && age < 75) grayFactor = 0.45 + (age - 62) * 0.035;
    else if (age >= 75) grayFactor = 0.95;
    let hairCol = blendHex(baseHairCol, '#e2e8f0', grayFactor);
    const hairRaw = String(hairCol).replace('#', '');
    const hairNum = parseInt(hairRaw.length === 3 ? hairRaw.split('').map(c => c + c).join('') : hairRaw, 16);
    const hairLum = ((hairNum >> 16) & 255) + ((hairNum >> 8) & 255) + (hairNum & 255);
    if (hairLum < 90) hairCol = blendHex(hairCol, '#6b5344', 0.18);
    const hairDark = shadeHex(hairCol, -22);
    const hairLite = shadeHex(hairCol, 28);

    const isBaby = age <= 2;
    const isChild = age >= 3 && age <= 11;
    const isSenior = age >= 65;
    const feminine = who === 'Female';
    const headX = isBaby ? 24 : (isChild ? 26 : (feminine ? 28 : 27));
    const headY = isBaby ? 27 : 22;
    const headW = isBaby ? 52 : (isChild ? 48 : (feminine ? 44 : 46));
    const headH = isBaby ? 52 : 58;
    const jaw = feminine || isBaby || isChild ? 20 : 15;
    const eyeY = isBaby ? 52 : 50;
    const eyeSpread = heritage === 'East Asian' ? 1 : 0;
    const eyeW = (heritage === 'East Asian' ? 4.7 : 5.2) + (L >= 0.72 ? 0.2 : 0);
    const eyeH = heritage === 'East Asian' ? 2.5 : 2.9;

    const hair = hairLayers(hairStyle, `url(#${uid}-hair)`, hairDark, hairLite, isBaby, isSenior);
    const shirt = isBaby ? '#5aa7d8' : (isSenior ? '#4b5568' : (feminine ? '#3d4a63' : '#2a3648'));
    const browY = isBaby ? 45.5 : 43.6;
    const lash = feminine
        ? `<path d="M33,${eyeY - 1.5} Q38,${eyeY - 3.6} 43,${eyeY - 1.4}" stroke="#2c211c" stroke-width="0.65" fill="none"/><path d="M57,${eyeY - 1.4} Q62,${eyeY - 3.6} 67,${eyeY - 1.5}" stroke="#2c211c" stroke-width="0.65" fill="none"/>`
        : '';
    const hideFrontHair = hat === 'Headscarf' || hat === 'Beanie' || hat === 'Cap';

    return `
        <svg viewBox="0 0 100 100" class="w-full h-full">
            <defs>
                <linearGradient id="${uid}-bg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="${bg.top}"/>
                    <stop offset="100%" stop-color="${bg.bottom}"/>
                </linearGradient>
                <linearGradient id="${uid}-skin" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="${skinLight}"/>
                    <stop offset="58%" stop-color="${skin}"/>
                    <stop offset="100%" stop-color="${skinShadow}"/>
                </linearGradient>
                <linearGradient id="${uid}-hair" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="${hairLite}"/>
                    <stop offset="45%" stop-color="${hairCol}"/>
                    <stop offset="100%" stop-color="${hairDark}"/>
                </linearGradient>
                <linearGradient id="${uid}-shirt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="${shadeHex(shirt, 16)}"/>
                    <stop offset="100%" stop-color="${shirt}"/>
                </linearGradient>
            </defs>
            <rect width="100" height="100" fill="url(#${uid}-bg)"/>
            ${hair.back}
            <path d="M18,100 C22,84 78,84 82,100 Z" fill="url(#${uid}-shirt)"/>
            <path d="M43,73 Q50,79 57,73 L56,85 Q50,89 44,85 Z" fill="${skinShadow}"/>
            <ellipse cx="${headX - 0.6}" cy="51.5" rx="3.8" ry="4.8" fill="${skin}"/>
            <ellipse cx="${headX + headW + 0.6}" cy="51.5" rx="3.8" ry="4.8" fill="${skin}"/>
            <path d="M${headX},${headY + 15} Q${headX},${headY} ${headX + 15},${headY} L${headX + headW - 15},${headY} Q${headX + headW},${headY} ${headX + headW},${headY + 15} L${headX + headW},${headY + headH - jaw} Q${headX + headW - 5},${headY + headH} 50,${headY + headH} Q${headX + 5},${headY + headH} ${headX},${headY + headH - jaw} Z" fill="url(#${uid}-skin)"/>
            <ellipse cx="34" cy="58" rx="5" ry="3.2" fill="${skinShadow}" opacity="0.12"/>
            <ellipse cx="66" cy="58" rx="5" ry="3.2" fill="${skinShadow}" opacity="0.12"/>
            ${eyeLayer(eyeY, eyeW, eyeH, eyeCol, eyeSpread, feminine)}
            ${lash}
            ${browLayer(brows, hairDark, browY)}
            <path d="M50,52.2 Q48.8,57.6 50,59.4 Q51.2,57.6 50,52.2" fill="${skinShadow}" opacity="0.42"/>
            ${isSenior ? `<path d="M34.5,60 Q36.2,62 34.6,64" stroke="${skinShadow}" stroke-width="0.6" fill="none" opacity="0.4"/><path d="M65.5,60 Q63.8,62 65.4,64" stroke="${skinShadow}" stroke-width="0.6" fill="none" opacity="0.4"/>` : ''}
            ${beardLayer(beard, hairCol, age)}
            ${mouthLayer(mouth, isBaby ? 66 : 65.4, lip)}
            ${hideFrontHair ? '' : hair.front}
            ${!isBaby && glasses !== 'None' ? glassesLayer(glasses) : ''}
            ${!isBaby && hat !== 'None' ? hatLayer(hat) : ''}
        </svg>
    `;
}
