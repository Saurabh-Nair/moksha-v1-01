
function getLifeStageInfo(age) {
    if (age <= 2) return { key: 'infant', label: 'INFANT', titleCase: 'Infant' };
    if (age <= 5) return { key: 'toddler', label: 'TODDLER', titleCase: 'Toddler' };
    if (age <= 10) return { key: 'child', label: 'CHILD', titleCase: 'Child' };
    if (age <= 17) return { key: 'teen', label: 'TEEN', titleCase: 'Teen' };
    if (age <= 29) return { key: 'young_adult', label: 'YOUNG ADULT', titleCase: 'Young Adult' };
    if (age <= 44) return { key: 'adult', label: 'ADULT', titleCase: 'Adult' };
    if (age <= 64) return { key: 'middle_aged', label: 'MID-LIFE', titleCase: 'Mid-Life' };
    return { key: 'senior', label: 'SENIOR', titleCase: 'Senior' };
}

function getLooksHealthProfile(looks, health) {
    if (looks >= 68 && health >= 65) return { label: 'Radiant & Sculpted', badgeClass: 'bg-neonemerald/15 border-neonemerald/40 text-neonemerald', ringBorder: 'border-neonemerald shadow-[0_0_16px_rgba(0,255,136,0.45)]' };
    if (health < 40) return { label: 'Under the Weather', badgeClass: 'bg-rose-500/15 border-rose-500/40 text-rose-400', ringBorder: 'border-rose-500' };
    if (looks >= 68) return { label: 'Attractive & Stylish', badgeClass: 'bg-neonpink/15 border-neonpink/40 text-neonpink', ringBorder: 'border-neonpink/80' };
    return { label: 'Healthy & Everyday', badgeClass: 'bg-slate-800/90 border-slate-700 text-slate-200', ringBorder: 'border-neoncyan/60' };
}

function getUiStatusLabel(s = state) {
    if (s.isDead) return 'Deceased';
    const inSchoolOrCollege = ['elementary', 'middle', 'high_school', 'higher_ed'].includes(s.schoolStage);
    if (inSchoolOrCollege) return 'Student';
    if (s.isEmployed) return s.jobTitle ? `Employed • ${s.jobTitle}` : 'Employed';
    if (s.age >= 18) {
        if (s.schoolStage === 'nothing' || s.graduatedHS) return 'Unemployed';
        return s.age <= 24 ? 'Young Adult' : 'Adult';
    }
    return getLifeStageInfo(s.age).titleCase;
}

function resolveLifeEra(s = state) {
    const age = Number(s.age || 0);
    const inCollege = s.schoolStage === 'higher_ed';
    const employed = Boolean(s.isEmployed);

    if (age <= 3) return ERA_CONFIG.INFANT_ERA;
    if (age <= 7) return ERA_CONFIG.EARLY_ERA;
    if (age <= 17) return ERA_CONFIG.SCHOOL_ERA;

    if (age >= 18 && age <= 25) {
        if (inCollege) return ERA_CONFIG.COLLEGE_ERA;
        if (employed) return ERA_CONFIG.EARLY_CAREER_ERA;
        return age <= 21 ? ERA_CONFIG.YOUNG_ADULT_ERA : ERA_CONFIG.ADULT_ERA;
    }
    if (age >= 26 && age <= 30) return employed ? ERA_CONFIG.EARLY_CAREER_ERA : ERA_CONFIG.ADULT_ERA;
    if (age >= 31 && age <= 60) {
        if (employed) return age <= 45 ? ERA_CONFIG.WORKHORSE_ERA : ERA_CONFIG.STABLE_ERA;
        return ERA_CONFIG.UNEMPLOYED_ERA;
    }
    if (age >= 61 && age <= 75) return ERA_CONFIG.RETIREMENT_ERA;
    if (age >= 76 && age <= 90) return ERA_CONFIG.OLD_AGE_ERA;
    if (age >= 91 && age <= 105) return ERA_CONFIG.GOLDEN_AGE_ERA;
    return ERA_CONFIG.CENTENNIAL_AGE_ERA;
}

function getScaledEnergyCost(baseEnergy, s = state) {
    if (!baseEnergy || baseEnergy <= 0) return baseEnergy || 0;
    const era = resolveLifeEra(s);
    return Math.max(1, Math.round(baseEnergy * (era.energyCostMult || 1)));
}
