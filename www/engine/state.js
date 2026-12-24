let setupConfig = {
    gender: 'Male',
    race: 'South Asian',
    firstName: 'Aarav',
    lastName: 'Nair',
    country: 'USA',
    city: 'New York',
    familyTier: 'random',
    startAge: 0,
    testing: false,
    sexuality: 20,
    previewAge: 25,
    previewLooks: 75,
    previewHealth: 95,
    appearance: {
        skinIdx: 4, hairStyleIdx: 3, hairColorIdx: 0, eyeColorIdx: 0,
        eyebrowsIdx: 1, facialHairIdx: 0, mouthIdx: 0, glassesIdx: 0, hatIdx: 0, bgIdx: 0
    }
};

const DEFAULT_STATE = {
    name: 'Aarav Nair',
    gender: 'Male',
    sexuality: 20,
    race: 'South Asian',
    country: 'USA',
    city: 'New York',
    currency: '$',
    costMult: 1,
    age: 0,
    cash: 50,
    salary: 0,
    debt: 0,
    savings: 0,
    deposit: 0,
    depositYearsLeft: 0,
    autoSaveShare: 0,
    autoSaveSet: false,
    investments: {},
    holdings: {},
    lifestyle: 'modest',
    housingUnit: null,
    properties: [],
    livePropertyId: null,
    creditScore: 500,
    bankLoan: null,
    teenJob: false,
    retired: false,
    yearsWorked: 0,
    lastPay: 0,
    missedRentYears: 0,
    bankruptUsed: false,
    brokeYears: 0,
    studentLoan: null,
    mortgage: null,
    homeValue: 0,
    collegeFunded: null,
    collegePaidAge: null,
    isDead: false,
    lifeId: null,
    lifeStarted: false,
    startedAt: null,
    updatedAt: null,
    archived: false,
    movedOut: false,
    housingType: 'parents',
    parentPressure: 0,
    parentAllowance: {
        consecutiveYears: 0,
        cooldownYearsLeft: 0,
        lastGrantedYear: null,
        askedThisYear: false
    },
    schoolStage: 'early_childhood',
    schoolName: null,
    schoolTier: null,
    termsCompleted: 0,
    termIndex: 0,
    subYearMode: 'year',
    halfYearIndex: 0,
    gpa: 3.5,
    disciplinaryStanding: 'Good Standing',
    courseName: null,
    courseYearsLeft: 0,
    graduatedHS: false,
    isEmployed: false,
    career: null,
    jobTitle: null,
    hasLicense: false,
    stats: { smart: 45, happy: 85, looks: 75, health: 95, energy: 100, athletic: 55 },
    fame: 0,
    isLegend: false,
    pendingEarlyDilemmaAge: null,
    _yearBuckets: {},
    metricTracking: {
        termKey: '0_0',
        domainStreakYears: { study: 0, physical: 0, social: 0 },
        lastYearStats: null,
        burnoutNoticeYear: null
    },
    assets: [],
    logs: [{ age: 0, text: 'Born in New York, United States. Drag map or tap any place to explore!' }],
    partner: null,
    mistress: null,
    loveProspects: [],
    loveThreads: [],
    children: [],
    friends: [],
    rivals: [],
    familyTree: null,
    story: null,
    people: {
        school: [
            { id: 'prof', name: 'Dean Aris Thorne', role: 'Principal', isFaculty: true, strictness: 75, age: 48, rel: 40, lifeStage: 'Mid-Life', meta: 'Principal • Strictness 75%', appearance: { skinIdx: 1, hairStyleIdx: 0, hairColorIdx: 7, eyeColorIdx: 4, eyebrowsIdx: 1, facialHairIdx: 0, mouthIdx: 2, glassesIdx: 2, hatIdx: 0 } },
            { id: 'fac_homeroom', name: 'Ms. Clara Holloway', role: 'Homeroom Teacher', isFaculty: true, strictness: 45, age: 34, rel: 42, lifeStage: 'Adult', meta: 'Faculty • Strictness 45%', appearance: { skinIdx: 2, hairStyleIdx: 6, hairColorIdx: 2, eyeColorIdx: 3, eyebrowsIdx: 3, facialHairIdx: 0, mouthIdx: 0, glassesIdx: 1, hatIdx: 0 } },
            { id: 'fac_stem', name: 'Prof. Marcus Vance', role: 'Science & Math Faculty', isFaculty: true, strictness: 85, age: 52, rel: 38, lifeStage: 'Mid-Life', meta: 'Faculty • Strictness 85%', appearance: { skinIdx: 3, hairStyleIdx: 3, hairColorIdx: 7, eyeColorIdx: 0, eyebrowsIdx: 1, facialHairIdx: 2, mouthIdx: 2, glassesIdx: 2, hatIdx: 0 } }
        ],
        work: [{ id: 'boss', name: 'Victoria Sterling', role: 'Coworker / Manager', isCoworker: true, age: 42, rel: 45, lifeStage: 'Adult', meta: 'Coworker • Department Lead', appearance: { skinIdx: 1, hairStyleIdx: 9, hairColorIdx: 2, eyeColorIdx: 3, eyebrowsIdx: 3, facialHairIdx: 0, mouthIdx: 1, glassesIdx: 1, hatIdx: 0 } }],
        park: [{ id: 'stranger', name: 'Leo Hayes', role: 'Neighborhood Runner', age: 25, rel: 40, lifeStage: 'Young Adult', meta: 'Park Regular', appearance: { skinIdx: 0, hairStyleIdx: 4, hairColorIdx: 3, eyeColorIdx: 4, eyebrowsIdx: 0, facialHairIdx: 1, mouthIdx: 0, glassesIdx: 0, hatIdx: 1 } }],
        gym: [{ id: 'coach', name: 'Darius Reed', role: 'Athletic Trainer', age: 32, rel: 42, lifeStage: 'Adult', meta: 'Fitness Coach', appearance: { skinIdx: 6, hairStyleIdx: 1, hairColorIdx: 0, eyeColorIdx: 0, eyebrowsIdx: 1, facialHairIdx: 2, mouthIdx: 3, glassesIdx: 0, hatIdx: 0 } }],
        club: [{ id: 'vip', name: 'Elena Carter', role: 'Promoter', age: 26, rel: 40, lifeStage: 'Young Adult', meta: 'Nightlife Promoter', appearance: { skinIdx: 2, hairStyleIdx: 7, hairColorIdx: 9, eyeColorIdx: 6, eyebrowsIdx: 3, facialHairIdx: 0, mouthIdx: 1, glassesIdx: 4, hatIdx: 0 } }],
        hospital: [{ id: 'doc', name: 'Dr. Priya Sharma', role: 'Chief Physician', age: 41, rel: 44, lifeStage: 'Adult', meta: 'Medical Specialist', appearance: { skinIdx: 4, hairStyleIdx: 8, hairColorIdx: 0, eyeColorIdx: 0, eyebrowsIdx: 0, facialHairIdx: 0, mouthIdx: 0, glassesIdx: 1, hatIdx: 0 } }],
        bank: [{ id: 'banker', name: 'Morgan Brooks', role: 'Wealth Advisor', age: 38, rel: 41, lifeStage: 'Adult', meta: 'Financial Services', appearance: { skinIdx: 1, hairStyleIdx: 3, hairColorIdx: 2, eyeColorIdx: 5, eyebrowsIdx: 1, facialHairIdx: 0, mouthIdx: 2, glassesIdx: 1, hatIdx: 0 } }],
        alley: [{ id: 'fixer', name: 'Shadow', role: 'Street Broker', age: 34, rel: 36, lifeStage: 'Adult', meta: 'Alley Contact', appearance: { skinIdx: 5, hairStyleIdx: 11, hairColorIdx: 8, eyeColorIdx: 2, eyebrowsIdx: 5, facialHairIdx: 1, mouthIdx: 1, glassesIdx: 4, hatIdx: 2 } }]
    },
    hospitalState: {
        psychSessionsThisYear: 0,
        psychLastYear: 0,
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
    }
};

let state = JSON.parse(JSON.stringify(DEFAULT_STATE));
let activeLocationKey = 'home';
let currentMapLocKey = 'home';
let activeModalTab = 'actions';
let activeRelFilter = 'all';
let mapCam = { x: 0, y: -24 };
let mapDrag = { active: false, startX: 0, startY: 0, origX: 0, origY: 0, moved: false };

function ensureParentAllowanceState(s = state) {
    if (!s.parentAllowance || typeof s.parentAllowance !== 'object') {
        s.parentAllowance = { consecutiveYears: 0, cooldownYearsLeft: 0, lastGrantedYear: null, askedThisYear: false };
    }
    return s.parentAllowance;
}

function ensureMetricTracking(s = state) {
    if (!s.metricTracking || typeof s.metricTracking !== 'object') {
        s.metricTracking = {
            termKey: `${s.age || 0}_${s.termIndex || 0}`,
            domainStreakYears: { study: 0, physical: 0, social: 0 },
            lastYearStats: null,
            burnoutNoticeYear: null
        };
    }
    if (!s.metricTracking.domainStreakYears || typeof s.metricTracking.domainStreakYears !== 'object') {
        s.metricTracking.domainStreakYears = { study: 0, physical: 0, social: 0 };
    }
    return s.metricTracking;
}

function ensureLoansState(s = state) {
    if (!Array.isArray(s.personalLoans)) s.personalLoans = [];
    if (!s.loanAttemptsByYear || typeof s.loanAttemptsByYear !== 'object') s.loanAttemptsByYear = {};
    if (!Array.isArray(s.pendingLoanReminders)) s.pendingLoanReminders = [];
    return s.personalLoans;
}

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

function saveLifeManual() {
    if (!state.lifeStarted || state.isDead || state.archived) {
        showToast(state.isDead ? 'This life is in the cemetery' : 'Finish creating this life first');
        return;
    }
    try {
        persistActiveLife(state);
        showToast('Life saved!');
    } catch (e) {
        showToast('Could not save');
    }
}

function resetSimulation() {
    if (state.lifeStarted && !state.isDead && !state.archived) {
        try { persistActiveLife(state); } catch (e) {}
    }
    localStorage.removeItem(STORAGE_KEY);
    state = JSON.parse(JSON.stringify(DEFAULT_STATE));
    if (typeof beginNewLifeSession === 'function') beginNewLifeSession(state);
    if (typeof closeListedModals === 'function') closeListedModals();
    initSetupUI();
    const p2 = document.getElementById('setup-page-2');
    p2.classList.add('hidden');
    p2.classList.remove('flex');
    document.getElementById('setup-page-1').classList.remove('hidden');
}
