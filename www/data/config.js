const APP_CONFIG = {
    name: 'MOKSHA',
    version: '1.0.1',
    displayTitle: 'MOKSHA - v1.01'
};

const STORAGE_KEY = 'moksha_v1_0_1';
const MAX_AGE_CAP = 125;

// Per-activity redundancy limits (maxSameActivity) apply per active period:
// year, school semester, or future half-year. Global annualGainCap is kept high
// so players are never blocked across distinct activities.
const BUCKET_CONFIG = {
    smart:        { bucket: 'smart',        maxSameActivity: 3, perActionCap: 8,    annualGainCap: 1000, minVal: 0, maxVal: 100, decimals: 0 },
    gpa:          { bucket: 'gpa',          maxSameActivity: 3, perActionCap: 0.25, annualGainCap: 4.0,  minVal: 0, maxVal: 4.0, decimals: 2 },
    happy:        { bucket: 'happy',        maxSameActivity: 3, perActionCap: 9,    annualGainCap: 1000, minVal: 0, maxVal: 100, decimals: 0 },
    looks:        { bucket: 'looks',        maxSameActivity: 3, perActionCap: 8,    annualGainCap: 1000, minVal: 0, maxVal: 100, decimals: 0 },
    health:       { bucket: 'health',       maxSameActivity: 3, perActionCap: 8,    annualGainCap: 1000, minVal: 0, maxVal: 100, decimals: 0 },
    athletic:     { bucket: 'athletic',     maxSameActivity: 3, perActionCap: 8,    annualGainCap: 1000, minVal: 0, maxVal: 100, decimals: 0 },
    energy:       { bucket: 'energy',       maxSameActivity: 6, perActionCap: 40,   annualGainCap: 1000, minVal: 0, maxVal: 100, decimals: 0 },
    relationship: { bucket: 'relationship', maxSameActivity: 3, perActionCap: 8,    annualGainCap: 1000, minVal: 0, maxVal: 100, decimals: 0 },
    knowledge:    { bucket: 'knowledge',    maxSameActivity: 3, perActionCap: 8,    annualGainCap: 24,   minVal: 0, maxVal: 100, decimals: 0 },
    street:       { bucket: 'street',       maxSameActivity: 3, perActionCap: 8,    annualGainCap: 24,   minVal: 0, maxVal: 100, decimals: 0 },
    cheer:        { bucket: 'cheer',        maxSameActivity: 3, perActionCap: 8,    annualGainCap: 24,   minVal: 0, maxVal: 100, decimals: 0 },
    charm:        { bucket: 'charm',        maxSameActivity: 3, perActionCap: 8,    annualGainCap: 24,   minVal: 0, maxVal: 100, decimals: 0 },
    fitness:      { bucket: 'fitness',      maxSameActivity: 3, perActionCap: 8,    annualGainCap: 24,   minVal: 0, maxVal: 100, decimals: 0 },
    constitution: { bucket: 'constitution', maxSameActivity: 3, perActionCap: 8,    annualGainCap: 24,   minVal: 0, maxVal: 100, decimals: 0 },
    willpower:    { bucket: 'willpower',    maxSameActivity: 3, perActionCap: 8,    annualGainCap: 24,   minVal: 0, maxVal: 100, decimals: 0 }
};

const ERA_CONFIG = {
    INFANT_ERA:         { key: 'infant_era',         label: 'INFANT ERA',         titleCase: 'Infant Era',         range: '0–3',     activityTag: 'Early Attachment & Senses',       energyCostMult: 0.55, energyRecovery: 100, fameDecay: 0,  fameFloor: 0 },
    EARLY_ERA:          { key: 'early_era',          label: 'EARLY ERA',          titleCase: 'Early Era',          range: '4–7',     activityTag: 'Moral & Character Formation',     energyCostMult: 0.72, energyRecovery: 100, fameDecay: 0,  fameFloor: 0 },
    SCHOOL_ERA:         { key: 'school_era',         label: 'SCHOOL ERA',         titleCase: 'School Era',         range: '8–17',    activityTag: 'Studies, Peers & Growing Up',     energyCostMult: 0.88, energyRecovery: 100, fameDecay: 0,  fameFloor: 0 },
    YOUNG_ADULT_ERA:    { key: 'young_adult_era',    label: 'YOUNG ADULT ERA',    titleCase: 'Young Adult Era',    range: '18–21',   activityTag: 'Exploration & Independence',      energyCostMult: 0.95, energyRecovery: 100, fameDecay: 1,  fameFloor: 0 },
    COLLEGE_ERA:        { key: 'college_era',        label: 'COLLEGE ERA',        titleCase: 'College Era',        range: '18–25',   activityTag: 'Higher Ed & Campus Life',         energyCostMult: 1.0,  energyRecovery: 96,  fameDecay: 1,  fameFloor: 0 },
    ADULT_ERA:          { key: 'adult_era',          label: 'ADULT ERA',          titleCase: 'Adult Era',          range: '22–30',   activityTag: 'Life Building & Pivots',          energyCostMult: 1.0,  energyRecovery: 95,  fameDecay: 2,  fameFloor: 0 },
    EARLY_CAREER_ERA:   { key: 'early_career_era',   label: 'EARLY CAREER ERA',   titleCase: 'Early Career Era',   range: '18–30',   activityTag: 'Career Launch & Hustle',          energyCostMult: 1.08, energyRecovery: 92,  fameDecay: 1,  fameFloor: 0 },
    WORKHORSE_ERA:      { key: 'workhorse_era',      label: 'WORKHORSE ERA',      titleCase: 'Workhorse Era',      range: '31–45',   activityTag: 'High-Output Career & Grind',      energyCostMult: 1.25, energyRecovery: 88,  fameDecay: 2,  fameFloor: 0 },
    STABLE_ERA:         { key: 'stable_era',         label: 'STABLE ERA',         titleCase: 'Stable Era',         range: '46–60',   activityTag: 'Steady Mastery & Balance',        energyCostMult: 1.15, energyRecovery: 86,  fameDecay: 2,  fameFloor: 0 },
    UNEMPLOYED_ERA:     { key: 'unemployed_era',     label: 'UNEMPLOYED ERA',     titleCase: 'Unemployed Era',     range: '31–60',   activityTag: 'Rebuilding & Job Hunt',           energyCostMult: 1.0,  energyRecovery: 90,  fameDecay: 4,  fameFloor: 0 },
    RETIREMENT_ERA:     { key: 'retirement_era',     label: 'RETIREMENT ERA',     titleCase: 'Retirement Era',     range: '61–75',   activityTag: 'Leisure, Family & Craft',         energyCostMult: 1.35, energyRecovery: 82,  fameDecay: 5,  fameFloor: 0 },
    OLD_AGE_ERA:        { key: 'old_age_era',        label: 'OLD AGE ERA',        titleCase: 'Old Age Era',        range: '76–90',   activityTag: 'Elder Wisdom & Vitality',         energyCostMult: 1.65, energyRecovery: 75,  fameDecay: 8,  fameFloor: 25 },
    GOLDEN_AGE_ERA:     { key: 'golden_age_era',     label: 'GOLDEN AGE ERA',     titleCase: 'Golden Age Era',     range: '91–105',  activityTag: 'Legacy, Will & Quiet Talks',      energyCostMult: 2.1,  energyRecovery: 68,  fameDecay: 10, fameFloor: 30 },
    CENTENNIAL_AGE_ERA: { key: 'centennial_age_era', label: 'CENTENNIAL AGE ERA', titleCase: 'Centennial Age Era', range: '106–125', activityTag: 'Centennial Milestone & Reflections', energyCostMult: 2.5, energyRecovery: 60, fameDecay: 10, fameFloor: 35 }
};

const LAYER_WEIGHTS = {
    1: { label: 'Layer 1 • Core Circle', bondScale: 1.35, borrowMult: 1.8 },
    2: { label: 'Layer 2 • Inner Kin & Best Friend', bondScale: 1.15, borrowMult: 1.1 },
    3: { label: 'Layer 3 • Extended Relatives', bondScale: 0.95, borrowMult: 0.65 },
    4: { label: 'Layer 4 • Peers, Faculty & Work', bondScale: 0.80, borrowMult: 0.35 }
};
