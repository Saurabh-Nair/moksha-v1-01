const APPEARANCE_OPTIONS = {
    skin: [
        { name: 'Porcelain', hex: '#fde7d6' }, { name: 'Warm Ivory', hex: '#f5cfa8' },
        { name: 'Sand', hex: '#e4b282' }, { name: 'Golden Tan', hex: '#cc935c' },
        { name: 'Olive Bronze', hex: '#b07644' }, { name: 'Caramel', hex: '#8d552c' },
        { name: 'Rich Umber', hex: '#64381a' }, { name: 'Deep Espresso', hex: '#3e200e' }
    ],
    hairStyle: [
        'Bald', 'Buzz Cut', 'Short Crop', 'Side Part', 'Messy Quiff', 'Curly Afro',
        'Long Straight', 'Long Wavy', 'Ponytail', 'Top Bun', 'Braids', 'Spiky', 'Bob Cut', 'Mullet',
        'Fade', 'Undercut', 'Man Bun', 'Slick Back', 'Curtains', 'Locs', 'Twists', 'Cornrows',
        'Pixie', 'Lob', 'Hollywood Waves', 'Half Up'
    ],
    hairColor: [
        { name: 'Jet Black', hex: '#141418' }, { name: 'Dark Brown', hex: '#2f1e14' },
        { name: 'Chestnut', hex: '#5a3219' }, { name: 'Dirty Blonde', hex: '#a88344' },
        { name: 'Platinum', hex: '#e7d8b1' }, { name: 'Auburn Red', hex: '#8c2d19' },
        { name: 'Ginger', hex: '#c85224' }, { name: 'Silver Grey', hex: '#9ca3af' },
        { name: 'Neon Blue', hex: '#00f0ff' }, { name: 'Hot Pink', hex: '#f43f5e' }
    ],
    eyeColor: [
        { name: 'Dark Brown', hex: '#2b170a' }, { name: 'Hazel', hex: '#6b5428' },
        { name: 'Amber', hex: '#b4691e' }, { name: 'Emerald', hex: '#10b981' },
        { name: 'Ocean Blue', hex: '#0284c7' }, { name: 'Storm Grey', hex: '#64748b' },
        { name: 'Neon Violet', hex: '#a855f7' }
    ],
    eyebrows: ['Natural', 'Thick', 'Thin', 'Arched', 'Unibrow', 'Slit', 'Straight', 'Soft Arch'],
    facialHair: ['Clean', 'Stubble', 'Goatee', 'Full Beard', 'Mustache', 'Van Dyke', 'Chinstrap', 'Mutton Chops', 'Circle Beard', 'Heavy Stubble', 'Anchor'],
    mouth: ['Smile', 'Smirk', 'Neutral', 'Grin', 'Soft Smile', 'Closed'],
    glasses: ['None', 'Rectangular', 'Round', 'Aviators', 'Cyber Shades', 'Thin Metal', 'Cat Eye'],
    hat: ['None', 'Cap', 'Beanie', 'Crown', 'Headscarf'],
    portraitBg: [
        { name: 'Night', top: '#2c3b56', bottom: '#1c273b' },
        { name: 'Ivory', top: '#f4efe6', bottom: '#e4d8c8' },
        { name: 'Sand', top: '#e8c9a0', bottom: '#d4ae7e' },
        { name: 'Sky', top: '#9ec9e8', bottom: '#6fa4cc' },
        { name: 'Sage', top: '#b7c9b0', bottom: '#8eaa86' },
        { name: 'Clay', top: '#d7a48a', bottom: '#b87d64' },
        { name: 'Lilac', top: '#c9b6e4', bottom: '#a48cc8' },
        { name: 'Rose', top: '#e8b4c0', bottom: '#d08a9a' },
        { name: 'Teal', top: '#1f6f78', bottom: '#134850' },
        { name: 'Charcoal', top: '#3a3f4a', bottom: '#23262e' }
    ]
};

function portraitBgChoice(app) {
    const list = APPEARANCE_OPTIONS.portraitBg;
    const idx = app && Number.isInteger(app.bgIdx) ? app.bgIdx : 0;
    return list[idx] || list[0];
}

const RACE_RULES = {
    'South Asian': {
        skinIndices: [3, 4, 5], hairColorIndices: [0, 1, 2], eyeColorIndices: [0, 1, 2],
        maleHairStyles: [1, 2, 3, 4, 14, 15, 17, 18],
        femaleHairStyles: [6, 7, 8, 9, 10, 23, 24, 25],
        nbHairStyles: [2, 3, 6, 8, 14, 18, 23, 25],
        sibRange: [1, 2], auRange: [1, 2]
    },
    'East Asian': {
        skinIndices: [0, 1, 2, 3], hairColorIndices: [0, 1], eyeColorIndices: [0, 1],
        maleHairStyles: [1, 2, 3, 12, 14, 15, 18],
        femaleHairStyles: [6, 7, 8, 12, 18, 22, 23, 25],
        nbHairStyles: [2, 3, 8, 12, 14, 18, 22, 23],
        sibRange: [0, 2], auRange: [1, 2]
    },
    'White': {
        skinIndices: [0, 1, 2], hairColorIndices: [1, 2, 3, 4, 5, 6], eyeColorIndices: [1, 3, 4, 5],
        maleHairStyles: [1, 2, 3, 4, 11, 14, 15, 16, 17, 18],
        femaleHairStyles: [6, 7, 8, 12, 18, 22, 23, 24, 25],
        nbHairStyles: [2, 3, 4, 8, 12, 14, 18, 22, 23],
        sibRange: [1, 3], auRange: [1, 2]
    },
    'Black': {
        skinIndices: [5, 6, 7], hairColorIndices: [0, 1, 2], eyeColorIndices: [0, 1],
        maleHairStyles: [0, 1, 5, 10, 14, 19, 20, 21],
        femaleHairStyles: [5, 8, 9, 10, 19, 20, 21, 22],
        nbHairStyles: [1, 5, 10, 14, 19, 20, 21, 22],
        sibRange: [1, 4], auRange: [1, 3]
    },
    'Hispanic / Latino': {
        skinIndices: [2, 3, 4, 5], hairColorIndices: [0, 1, 2, 5], eyeColorIndices: [0, 1, 2],
        maleHairStyles: [1, 2, 3, 4, 14, 17, 18],
        femaleHairStyles: [6, 7, 8, 9, 12, 23, 24, 25],
        nbHairStyles: [2, 3, 8, 12, 14, 18, 23, 25],
        sibRange: [1, 3], auRange: [1, 3]
    },
    'Middle Eastern': {
        skinIndices: [2, 3, 4], hairColorIndices: [0, 1, 2], eyeColorIndices: [0, 1, 2],
        maleHairStyles: [1, 2, 3, 4, 14, 17, 18],
        femaleHairStyles: [6, 7, 8, 9, 12, 23, 25],
        nbHairStyles: [2, 3, 8, 12, 14, 18, 23],
        sibRange: [1, 4], auRange: [1, 2]
    },
    'Indigenous / Native': {
        skinIndices: [3, 4, 5], hairColorIndices: [0, 1], eyeColorIndices: [0, 1],
        maleHairStyles: [1, 2, 6, 10, 13, 15],
        femaleHairStyles: [6, 7, 8, 10, 25],
        nbHairStyles: [2, 6, 8, 10, 13, 25],
        sibRange: [1, 3], auRange: [1, 2]
    },
    'Pacific Islander': {
        skinIndices: [3, 4, 5, 6], hairColorIndices: [0, 1, 2], eyeColorIndices: [0, 1, 2],
        maleHairStyles: [1, 2, 3, 13, 14, 19],
        femaleHairStyles: [6, 7, 8, 9, 10, 25],
        nbHairStyles: [2, 3, 8, 10, 14, 25],
        sibRange: [1, 4], auRange: [1, 3]
    },
    'Mixed / Multiracial': {
        skinIndices: [1, 2, 3, 4, 5, 6], hairColorIndices: [0, 1, 2, 3, 5], eyeColorIndices: [0, 1, 2, 3, 4],
        maleHairStyles: [1, 2, 3, 4, 5, 14, 15, 18, 19],
        femaleHairStyles: [5, 6, 7, 8, 12, 19, 22, 23, 25],
        nbHairStyles: [2, 3, 5, 8, 12, 14, 18, 19, 23],
        sibRange: [0, 3], auRange: [1, 2]
    }
};

const RACE_ALIASES = {
    'White / European': 'White',
    'Black / African': 'Black'
};

function normalizeRace(race) {
    const key = RACE_ALIASES[race] || race;
    return RACE_RULES[key] ? key : 'South Asian';
}

function raceRule(race) {
    return RACE_RULES[normalizeRace(race)] || RACE_RULES['South Asian'];
}

function hairStylesFor(gender, race) {
    const rule = raceRule(race);
    if (gender === 'Female') return rule.femaleHairStyles;
    if (gender === 'Non-Binary') return rule.nbHairStyles || rule.maleHairStyles;
    return rule.maleHairStyles;
}

function facialHairFor(gender) {
    if (gender === 'Female') return [0];
    return APPEARANCE_OPTIONS.facialHair.map((_, idx) => idx);
}

const PERSONALITY_VIBE_POOL = ['Studious', 'Chill', 'Athletic', 'Creative', 'Ambitious', 'Witty', 'Loyal', 'Bold'];
