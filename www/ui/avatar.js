function buildCharacterSVG(app, age = 18, looks = 75, health = 95) {
    const safeApp = app || setupConfig.appearance;
    const baseSkin = APPEARANCE_OPTIONS.skin[safeApp.skinIdx]?.hex || "#f5cfa8";
    const baseHairCol = APPEARANCE_OPTIONS.hairColor[safeApp.hairColorIdx]?.hex || "#2f1e14";
    const eyeCol = APPEARANCE_OPTIONS.eyeColor[safeApp.eyeColorIdx]?.hex || "#6b5428";
    const hairStyle = APPEARANCE_OPTIONS.hairStyle[safeApp.hairStyleIdx] || "Side Part";
    const brows = APPEARANCE_OPTIONS.eyebrows[safeApp.eyebrowsIdx] || "Natural";
    const beard = APPEARANCE_OPTIONS.facialHair[safeApp.facialHairIdx] || "Clean";
    const mouth = APPEARANCE_OPTIONS.mouth[safeApp.mouthIdx] || "Smile";
    const glasses = APPEARANCE_OPTIONS.glasses[safeApp.glassesIdx] || "None";
    const hat = APPEARANCE_OPTIONS.hat[safeApp.hatIdx] || "None";
    const L = clamp(looks) / 100;
    const H = clamp(health) / 100;

    let skin = baseSkin;
    if (H < 0.45) skin = blendHex(skin, "#c5c8a8", (0.45 - H) * 0.85);
    if (age >= 68) skin = blendHex(skin, "#d6c7bc", Math.min(0.25, (age - 68) * 0.01));

    let grayFactor = 0;
    if (age >= 45 && age < 62) grayFactor = (age - 45) * 0.025;
    else if (age >= 62 && age < 75) grayFactor = 0.45 + (age - 62) * 0.035;
    else if (age >= 75) grayFactor = 0.95;
    const hairCol = blendHex(baseHairCol, "#e2e8f0", grayFactor);

    const isBaby = age <= 2, isChild = age >= 3 && age <= 11, isSenior = age >= 65;
    const headX = isBaby ? 22 : (isChild ? 24 : 26);
    const headY = isBaby ? 27 : 24;
    const headW = isBaby ? 56 : (isChild ? 52 : 48);
    const headH = isBaby ? 54 : 56;
    const headRx = isBaby ? 27 : (L >= 0.72 ? 21 : 24);

    const outfitSVG = isBaby
        ? `<path d="M22,98 C24,84 76,84 78,98 Z" fill="#38bdf8" />`
        : `<path d="M18,98 C20,82 80,82 82,98 Z" fill="${isSenior ? "#475569" : "#1e293b"}" />`;

    let backHair = '';
    if (!isBaby) {
        if (hairStyle === 'Long Straight') backHair = `<rect x="22" y="34" width="56" height="58" rx="18" fill="${hairCol}" />`;
        else if (hairStyle === 'Long Wavy') backHair = `<path d="M22,38 Q14,62 24,90 L76,90 Q86,62 78,38 Z" fill="${hairCol}" />`;
        else if (hairStyle === 'Curly Afro') backHair = `<circle cx="50" cy="44" r="${isSenior ? 29 : 34}" fill="${hairCol}" />`;
        else if (hairStyle === 'Ponytail') backHair = `<ellipse cx="76" cy="46" rx="11" ry="22" transform="rotate(18 76 46)" fill="${hairCol}" />`;
        else if (hairStyle === 'Top Bun') backHair = `<circle cx="50" cy="14" r="12" fill="${hairCol}" />`;
        else if (hairStyle === 'Braids') backHair = `<rect x="23" y="42" width="8" height="48" rx="4" fill="${hairCol}" /><rect x="69" y="42" width="8" height="48" rx="4" fill="${hairCol}" />`;
        else if (hairStyle === 'Mullet') backHair = `<rect x="25" y="46" width="50" height="42" rx="10" fill="${hairCol}" />`;
    }

    let frontHair = '';
    if (isBaby) {
        frontHair = `<path d="M44,28 Q50,17 56,26 Q51,23 47,29" stroke="${hairCol}" stroke-width="2.6" fill="none" stroke-linecap="round" />`;
    } else {
        if (hairStyle === 'Buzz Cut') frontHair = `<path d="M26,42 C26,20 74,20 74,42 C70,30 30,30 26,42 Z" fill="${hairCol}" opacity="0.7" />`;
        else if (['Short Crop', 'Ponytail', 'Top Bun'].includes(hairStyle)) frontHair = `<path d="M25,42 C24,18 76,18 75,42 C66,28 34,28 25,42 Z" fill="${hairCol}" />`;
        else if (['Side Part', 'Mullet'].includes(hairStyle)) frontHair = `<path d="M24,44 C22,16 78,16 76,43 C64,25 42,32 24,44 Z" fill="${hairCol}" />`;
        else if (hairStyle === 'Messy Quiff') frontHair = `<path d="M24,43 C20,14 55,8 76,24 C80,32 76,42 75,42 C62,26 36,28 24,43 Z" fill="${hairCol}" />`;
        else if (hairStyle === 'Spiky') frontHair = `<polygon points="25,42 28,18 39,27 50,12 61,27 72,18 75,42 62,30 38,30" fill="${hairCol}" />`;
        else if (hairStyle === 'Bob Cut') frontHair = `<path d="M22,45 C22,16 78,16 78,45 L78,68 L68,68 L68,38 L32,38 L32,68 L22,68 Z" fill="${hairCol}" />`;
        else if (['Long Straight', 'Long Wavy', 'Braids'].includes(hairStyle)) frontHair = `<path d="M24,44 C24,18 76,18 76,44 C64,27 36,27 24,44 Z" fill="${hairCol}" />`;
    }

    const eyeY = isBaby ? 53 : 51;
    const browW = brows === 'Thick' ? 3.2 : (brows === 'Thin' ? 1.3 : 2.3);
    const browY = isBaby ? 46 : 44;
    const browSVG = brows === 'Unibrow'
        ? `<path d="M32,${browY} Q50,${browY - 3} 68,${browY}" stroke="${hairCol}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`
        : `<line x1="33" y1="${browY}" x2="44" y2="${browY - 0.8}" stroke="${hairCol}" stroke-width="${browW}" stroke-linecap="round"/><line x1="56" y1="${browY - 0.8}" x2="67" y2="${browY}" stroke="${hairCol}" stroke-width="${browW}" stroke-linecap="round"/>`;

    let beardSVG = '';
    if (age >= 15 && beard !== 'Clean') {
        if (beard === 'Stubble' || age < 18) beardSVG = `<path d="M29,58 Q50,84 71,58" fill="none" stroke="${hairCol}" stroke-width="5" stroke-dasharray="1.5 2" opacity="0.45"/>`;
        else if (beard === 'Goatee') beardSVG = `<path d="M42,67 Q50,82 58,67 Q50,72 42,67 Z" fill="${hairCol}"/>`;
        else if (beard === 'Full Beard') beardSVG = `<path d="M27,54 Q28,83 50,84 Q72,83 73,54 L67,56 Q65,73 50,74 Q35,73 33,56 Z" fill="${hairCol}"/>`;
        else if (beard === 'Mustache') beardSVG = `<path d="M39,63 Q50,58 61,63 Q50,65 39,63 Z" fill="${hairCol}" stroke="${hairCol}" stroke-width="2"/>`;
    }

    const mouthY = isBaby ? 67 : 66;
    let mouthSVG = `<path d="M41,${mouthY} Q50,${mouthY + 7} 59,${mouthY}" stroke="#7f1d1d" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    if (mouth === 'Smirk') mouthSVG = `<path d="M42,${mouthY + 1} Q51,${mouthY + 4} 60,${mouthY - 2}" stroke="#7f1d1d" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    else if (mouth === 'Grin') mouthSVG = `<path d="M40,${mouthY - 1} Q50,${mouthY + 9} 60,${mouthY - 1} Z" fill="#ffffff" stroke="#7f1d1d" stroke-width="1.8"/>`;
    else if (mouth === 'Neutral') mouthSVG = `<line x1="43" y1="${mouthY + 1}" x2="57" y2="${mouthY + 1}" stroke="#7f1d1d" stroke-width="2.2" stroke-linecap="round"/>`;

    let glassesSVG = '';
    if (!isBaby && glasses !== 'None') {
        if (glasses === 'Rectangular') glassesSVG = `<rect x="30" y="46" width="16" height="10" rx="2" fill="rgba(255,255,255,0.12)" stroke="#1e293b" stroke-width="2"/><rect x="54" y="46" width="16" height="10" rx="2" fill="rgba(255,255,255,0.12)" stroke="#1e293b" stroke-width="2"/><line x1="46" y1="50" x2="54" y2="50" stroke="#1e293b" stroke-width="2"/>`;
        else if (glasses === 'Round') glassesSVG = `<circle cx="38" cy="51" r="7.5" fill="rgba(255,255,255,0.12)" stroke="#d97706" stroke-width="2"/><circle cx="62" cy="51" r="7.5" fill="rgba(255,255,255,0.12)" stroke="#d97706" stroke-width="2"/><line x1="45.5" y1="51" x2="54.5" y2="51" stroke="#d97706" stroke-width="2"/>`;
        else if (glasses === 'Aviators') glassesSVG = `<path d="M29,46 L46,46 L44,57 Q37,60 30,55 Z" fill="rgba(15,23,42,0.82)" stroke="#fbbf24" stroke-width="1.6"/><path d="M54,46 L71,46 L70,55 Q63,60 56,57 Z" fill="rgba(15,23,42,0.82)" stroke="#fbbf24" stroke-width="1.6"/><line x1="46" y1="48" x2="54" y2="48" stroke="#fbbf24" stroke-width="1.8"/>`;
        else glassesSVG = `<polygon points="27,46 73,46 69,56 54,56 50,52 46,56 31,56" fill="rgba(0,240,255,0.75)" stroke="#00f0ff" stroke-width="1.5"/>`;
    }

    let hatSVG = '';
    if (!isBaby && hat !== 'None') {
        if (hat === 'Cap') hatSVG = `<path d="M24,33 C24,14 76,14 76,33 Z" fill="#0284c7"/><rect x="24" y="30" width="60" height="5" rx="2.5" fill="#0369a1"/>`;
        else if (hat === 'Beanie') hatSVG = `<path d="M23,36 C23,12 77,12 77,36 Z" fill="#7c3aed"/><rect x="22" y="30" width="56" height="7" rx="3" fill="#6d28d9"/>`;
        else if (hat === 'Crown') hatSVG = `<polygon points="28,31 28,15 39,23 50,12 61,23 72,15 72,31" fill="#fbbf24" stroke="#d97706" stroke-width="1.5"/>`;
    }

    return `
        <svg viewBox="0 0 100 100" class="w-full h-full">
            ${backHair}
            ${outfitSVG}
            <rect x="41" y="72" width="18" height="16" rx="5" fill="${skin}" />
            <circle cx="${headX}" cy="52" r="5.2" fill="${skin}" />
            <circle cx="${headX + headW}" cy="52" r="5.2" fill="${skin}" />
            <rect x="${headX}" y="${headY}" width="${headW}" height="${headH}" rx="${headRx}" fill="${skin}" />
            <circle cx="38" cy="${eyeY}" r="4" fill="#ffffff" />
            <circle cx="62" cy="${eyeY}" r="4" fill="#ffffff" />
            <circle cx="38" cy="${eyeY}" r="2.4" fill="${eyeCol}" />
            <circle cx="62" cy="${eyeY}" r="2.4" fill="${eyeCol}" />
            <circle cx="38.9" cy="${eyeY - 0.9}" r="0.9" fill="#ffffff" />
            <circle cx="62.9" cy="${eyeY - 0.9}" r="0.9" fill="#ffffff" />
            ${browSVG}
            <path d="M50,51 L48,59 L52,59" stroke="rgba(0,0,0,0.25)" stroke-width="1.8" fill="none" stroke-linecap="round"/>
            ${beardSVG}
            ${mouthSVG}
            ${frontHair}
            ${glassesSVG}
            ${hatSVG}
        </svg>
    `;
}
