const APPEARANCE_OPTIONS = {
    skin: [
        { name: 'Porcelain', hex: '#fde7d6' }, { name: 'Warm Ivory', hex: '#f5cfa8' },
        { name: 'Sand', hex: '#e4b282' }, { name: 'Golden Tan', hex: '#cc935c' },
        { name: 'Olive Bronze', hex: '#b07644' }, { name: 'Caramel', hex: '#8d552c' },
        { name: 'Rich Umber', hex: '#64381a' }, { name: 'Deep Espresso', hex: '#3e200e' }
    ],
    hairStyle: ['Bald', 'Buzz Cut', 'Short Crop', 'Side Part', 'Messy Quiff', 'Curly Afro', 'Long Straight', 'Long Wavy', 'Ponytail', 'Top Bun', 'Braids', 'Spiky', 'Bob Cut', 'Mullet'],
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
    eyebrows: ['Natural', 'Thick', 'Thin', 'Arched', 'Unibrow', 'Slit'],
    facialHair: ['Clean', 'Stubble', 'Goatee', 'Full Beard', 'Mustache'],
    mouth: ['Smile', 'Smirk', 'Neutral', 'Grin'],
    glasses: ['None', 'Rectangular', 'Round', 'Aviators', 'Cyber Shades'],
    hat: ['None', 'Cap', 'Beanie', 'Crown']
};

const RACE_RULES = {
    'South Asian':        { skinIndices: [3, 4, 5],          hairColorIndices: [0, 1, 2],          eyeColorIndices: [0, 1, 2],       maleHairStyles: [1, 2, 3, 4],     femaleHairStyles: [6, 7, 8, 9],     sibRange: [1, 2], auRange: [1, 2] },
    'East Asian':         { skinIndices: [0, 1, 2, 3],       hairColorIndices: [0, 1],             eyeColorIndices: [0, 1],          maleHairStyles: [1, 2, 3, 12],    femaleHairStyles: [6, 7, 8, 12],    sibRange: [0, 2], auRange: [1, 2] },
    'White / European':   { skinIndices: [0, 1, 2],          hairColorIndices: [1, 2, 3, 4, 5, 6], eyeColorIndices: [1, 3, 4, 5],    maleHairStyles: [1, 2, 3, 4, 11], femaleHairStyles: [6, 7, 8, 12],    sibRange: [1, 3], auRange: [1, 2] },
    'Black / African':    { skinIndices: [5, 6, 7],          hairColorIndices: [0, 1, 2],          eyeColorIndices: [0, 1],          maleHairStyles: [0, 1, 5, 10],    femaleHairStyles: [5, 8, 9, 10],    sibRange: [1, 4], auRange: [1, 3] },
    'Hispanic / Latino':  { skinIndices: [2, 3, 4, 5],       hairColorIndices: [0, 1, 2, 5],       eyeColorIndices: [0, 1, 2],       maleHairStyles: [1, 2, 3, 4],     femaleHairStyles: [6, 7, 8, 12],    sibRange: [1, 3], auRange: [1, 3] },
    'Middle Eastern':     { skinIndices: [2, 3, 4],          hairColorIndices: [0, 1, 2],          eyeColorIndices: [0, 1, 2],       maleHairStyles: [1, 2, 3, 4],     femaleHairStyles: [6, 7, 8, 12],    sibRange: [1, 4], auRange: [1, 2] },
    'Indigenous / Native':{ skinIndices: [3, 4, 5],          hairColorIndices: [0, 1],             eyeColorIndices: [0, 1],          maleHairStyles: [1, 2, 6, 13],    femaleHairStyles: [6, 7, 10],       sibRange: [1, 3], auRange: [1, 2] },
    'Pacific Islander':   { skinIndices: [3, 4, 5, 6],       hairColorIndices: [0, 1, 2],          eyeColorIndices: [0, 1, 2],       maleHairStyles: [1, 2, 3, 13],    femaleHairStyles: [6, 7, 8, 10],    sibRange: [1, 4], auRange: [1, 3] },
    'Mixed / Multiracial':{ skinIndices: [1, 2, 3, 4, 5, 6], hairColorIndices: [0, 1, 2, 3, 5],    eyeColorIndices: [0, 1, 2, 3, 4], maleHairStyles: [1, 2, 3, 4, 5],  femaleHairStyles: [5, 6, 7, 8, 12], sibRange: [0, 3], auRange: [1, 2] }
};

const PERSONALITY_VIBE_POOL = ['Studious', 'Chill', 'Athletic', 'Creative', 'Ambitious', 'Witty', 'Loyal', 'Bold'];
