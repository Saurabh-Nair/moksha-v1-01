// Career domains, companies, and the phone job board.
// A domain is the ladder and the words. A company is who pays.
// The year tick does not promote and does not post these openings.

const CAREER_RANK_MULT = [1, 1.12, 1.26, 1.42, 1.62, 1.85, 2.12, 2.45, 2.9, 3.4, 4.0, 4.8, 5.8, 7.0, 8.5];

const CAREER_RANKS = [
    { id: 'trainee', high: 2, bar: 48 },
    { id: 'junior', high: 3, bar: 51 },
    { id: 'junior2', high: 3, bar: 54 },
    { id: 'junior3', high: 4, bar: 57 },
    { id: 'senior', high: 4, bar: 60 },
    { id: 'senior2', high: 5, bar: 63 },
    { id: 'senior3', high: 5, bar: 66 },
    { id: 'associate', high: 6, bar: 69 },
    { id: 'manager', high: 6, bar: 72 },
    { id: 'seniorManager', high: 7, bar: 75 },
    { id: 'departmentLead', high: 7, bar: 78 },
    { id: 'director', high: 8, bar: 82 },
    { id: 'above', high: 8, bar: 86 },
    { id: 'second', high: 9, bar: 90 },
    { id: 'top', high: 9, bar: 100 }
];

const CAREER_ROLL_CAP = { 11: 35, 12: 28, 13: 22 };

const CAREER_DOMAINS_FALLBACK = [
    { id: 'desk', name: 'Desk', sector: 'Companies and offices', collar: 'white', mark: 'fa-briefcase', accent: 'cyan', minAge: 16, traineeUSD: 34000, stressStart: 12, voice: 'The work is quiet, and the calendar is full.', titles: ['Trainee', 'Analyst', 'Analyst II', 'Analyst III', 'Senior Analyst', 'Senior Analyst II', 'Senior Analyst III', 'Associate Manager', 'Manager', 'Senior Manager', 'Department Lead', 'Director', 'Vice President', 'Senior Vice President', 'Chief Operating Officer'] },
    { id: 'ledger', name: 'Ledger', sector: 'Books and banks', collar: 'white', mark: 'fa-calculator', accent: 'emerald', minAge: 18, traineeUSD: 38000, stressStart: 14, degree: true, voice: 'The numbers have to match.', pit: { title: 'Bookkeeping clerk', low: 5, high: 8, bar: 54 }, titles: ['Trainee Accountant', 'Junior Accountant', 'Junior Accountant II', 'Junior Accountant III', 'Senior Accountant', 'Senior Accountant II', 'Senior Accountant III', 'Assistant Controller', 'Controller', 'Senior Controller', 'Finance Lead', 'Finance Director', 'VP Finance', 'SVP Finance', 'Chief Financial Officer'] },
    { id: 'counsel', name: 'Counsel', sector: 'Firms and clients', collar: 'white', mark: 'fa-scale-balanced', accent: 'amber', minAge: 18, traineeUSD: 52000, stressStart: 16, degree: true, voice: 'Someone is always waiting on the answer.', pit: { title: 'Filing clerk', low: 6, high: 10, bar: 54 }, titles: ['Trainee', 'Junior Associate', 'Junior Associate II', 'Junior Associate III', 'Senior Associate', 'Senior Associate II', 'Senior Associate III', 'Counsel', 'Senior Counsel', 'Managing Counsel', 'Practice Lead', 'Partner', 'Senior Partner', 'Managing Partner', 'Chair'] },
    { id: 'ward', name: 'Ward', sector: 'Clinics and hospitals', collar: 'white', mark: 'fa-staff-snake', accent: 'cyan', minAge: 18, traineeUSD: 48000, stressStart: 18, degree: true, voice: 'The chart is the job, and so is the person in the bed.', pit: { title: 'Ward aide', low: 8, high: 10, bar: 54 }, titles: ['Intern', 'Resident', 'Resident II', 'Resident III', 'Fellow', 'Fellow II', 'Fellow III', 'Attending', 'Senior Attending', 'Service Chief', 'Department Chief', 'Medical Director', 'Chief of Staff', 'Deputy Chief Medical Officer', 'Chief Medical Officer'] },
    { id: 'floor', name: 'Floor', sector: 'Rooms and tables', collar: 'blue', mark: 'fa-utensils', accent: 'amber', minAge: 16, traineeUSD: 26000, stressStart: 22, voice: 'The floor is loud, and the tickets do not stop.', titles: ['Trainee', 'Server', 'Server II', 'Head Server', 'Senior Server', 'Captain', 'Lead Captain', 'Shift Supervisor', 'Assistant Manager', 'Manager', 'Floor Lead', 'General Manager', 'Regional Manager', 'Area Director', 'Brand Director'] },
    { id: 'site', name: 'Site', sector: 'Trades and builds', collar: 'blue', mark: 'fa-helmet-safety', accent: 'amber', minAge: 16, traineeUSD: 36000, stressStart: 20, voice: 'The day starts when the site opens.', titles: ['Apprentice', 'Laborer', 'Laborer II', 'Improver', 'Journeyman', 'Journeyman II', 'Lead Hand', 'Foreman', 'General Foreman', 'Superintendent', 'Senior Superintendent', 'Project Lead', 'Project Director', 'Construction Director', 'Chief of Sites'] },
    { id: 'yard', name: 'Yard', sector: 'Docks and routes', collar: 'blue', mark: 'fa-truck', accent: 'emerald', minAge: 16, traineeUSD: 30000, stressStart: 16, voice: 'The freight does not wait.', titles: ['Trainee', 'Picker', 'Picker II', 'Operator', 'Senior Operator', 'Senior Operator II', 'Senior Operator III', 'Team Lead', 'Shift Supervisor', 'Warehouse Manager', 'Dock Lead', 'Site Director', 'Regional Director', 'VP Logistics', 'Chief of Distribution'] },
    { id: 'line', name: 'Line', sector: 'Plants and shifts', collar: 'blue', mark: 'fa-industry', accent: 'cyan', minAge: 16, traineeUSD: 32000, stressStart: 18, voice: 'The line moves, and so do you.', titles: ['Trainee', 'Operator', 'Operator II', 'Operator III', 'Senior Operator', 'Senior Operator II', 'Senior Operator III', 'Team Lead', 'Supervisor', 'Senior Supervisor', 'Production Lead', 'Plant Superintendent', 'Plant Manager', 'VP Manufacturing', 'Chief of Plants'] }
];

const CAREER_COMPANIES_FALLBACK = [
    { id: 'northline', domainId: 'desk', name: 'Northline Retail', rate: 0.90 },
    { id: 'halden', domainId: 'desk', name: 'Halden & Birch', rate: 0.98 },
    { id: 'plover', domainId: 'desk', name: 'Plover Municipal', rate: 1.00 },
    { id: 'kessler', domainId: 'desk', name: 'Kessler Mutual', rate: 1.08 },
    { id: 'vantage', domainId: 'desk', name: 'Vantage Domestic', rate: 1.18 },
    { id: 'alder', domainId: 'desk', name: 'Alder & Quinn', rate: 1.32 },
    { id: 'cornerpost', domainId: 'ledger', name: 'Corner Post Books', rate: 0.88 },
    { id: 'millwright', domainId: 'ledger', name: 'Millwright Credit', rate: 0.98 },
    { id: 'harborpine', domainId: 'ledger', name: 'Harbor & Pine Audit', rate: 1.06 },
    { id: 'sableledger', domainId: 'ledger', name: 'Sable Ledger', rate: 1.12 },
    { id: 'meridianbank', domainId: 'ledger', name: 'North Meridian Bank', rate: 1.22 },
    { id: 'cresswell', domainId: 'ledger', name: 'Cresswell Capital', rate: 1.40 },
    { id: 'rowe', domainId: 'counsel', name: 'Rowe Legal Clinic', rate: 0.86 },
    { id: 'diazholt', domainId: 'counsel', name: 'Diaz & Holt', rate: 0.96 },
    { id: 'parish', domainId: 'counsel', name: 'Parish County Counsel', rate: 1.02 },
    { id: 'fenwick', domainId: 'counsel', name: 'Fenwick Moore', rate: 1.14 },
    { id: 'blake', domainId: 'counsel', name: 'Blake, Iyer, Solt', rate: 1.28 },
    { id: 'atwell', domainId: 'counsel', name: 'Chambers Atwell', rate: 1.42 },
    { id: 'riverside', domainId: 'ward', name: 'Riverside Clinic', rate: 0.90 },
    { id: 'brigid', domainId: 'ward', name: 'St. Brigid Community', rate: 0.98 },
    { id: 'countygeneral', domainId: 'ward', name: 'County General', rate: 1.05 },
    { id: 'lumen', domainId: 'ward', name: 'Lumen Specialty', rate: 1.16 },
    { id: 'westmere', domainId: 'ward', name: 'Westmere Medical', rate: 1.28 },
    { id: 'halcyon', domainId: 'ward', name: 'Halcyon Institute', rate: 1.40 },
    { id: 'mabels', domainId: 'floor', name: "Mabel's Diner", rate: 0.88 },
    { id: 'nightwindow', domainId: 'floor', name: 'The Night Window', rate: 0.96 },
    { id: 'platform', domainId: 'floor', name: 'Platform Cafe Group', rate: 1.04 },
    { id: 'marrow', domainId: 'floor', name: 'Hotel Marrow', rate: 1.12 },
    { id: 'sableservice', domainId: 'floor', name: 'Sable Service', rate: 1.22 },
    { id: 'orchid', domainId: 'floor', name: 'Orchid House', rate: 1.34 },
    { id: 'briggs', domainId: 'site', name: 'Briggs & Son', rate: 0.90 },
    { id: 'redline', domainId: 'site', name: 'Redline Concrete', rate: 0.98 },
    { id: 'muniworks', domainId: 'site', name: 'Municipal Works', rate: 1.04 },
    { id: 'hartwell', domainId: 'site', name: 'Hartwell Builders', rate: 1.14 },
    { id: 'kestrel', domainId: 'site', name: 'Kestrel Industrial', rate: 1.26 },
    { id: 'apexcivil', domainId: 'site', name: 'Apex Civil', rate: 1.36 },
    { id: 'lanebrothers', domainId: 'yard', name: 'Lane Brothers Haul', rate: 0.90 },
    { id: 'dock14', domainId: 'yard', name: 'Dock 14', rate: 0.98 },
    { id: 'parcelnorth', domainId: 'yard', name: 'Parcel North', rate: 1.06 },
    { id: 'greenbelt', domainId: 'yard', name: 'Greenbelt Freight', rate: 1.14 },
    { id: 'meridianlog', domainId: 'yard', name: 'Meridian Logistics', rate: 1.26 },
    { id: 'helio', domainId: 'yard', name: 'Helio Distribution', rate: 1.36 },
    { id: 'ott', domainId: 'line', name: 'Ott Tool & Die', rate: 0.90 },
    { id: 'secondshift', domainId: 'line', name: 'Second Shift Metals', rate: 0.98 },
    { id: 'countypack', domainId: 'line', name: 'County Packing', rate: 1.05 },
    { id: 'brightasm', domainId: 'line', name: 'Bright Assembly', rate: 1.14 },
    { id: 'solent', domainId: 'line', name: 'Solent Motors', rate: 1.26 },
    { id: 'vanta', domainId: 'line', name: 'Vanta Precision', rate: 1.38 }
];

const CAREER_QUESTIONS = [
    { id: 'b1', collar: 'blue', prompt: 'How many minutes are in one hour?', options: ['60', '100', '12'], answer: 0, hit: { knowledge: -3, cheer: -2 } },
    { id: 'b2', collar: 'blue', prompt: 'Water freezes at which temperature?', options: ['0°C', '50°C', '100°C'], answer: 0, hit: { knowledge: -3, fitness: -2 } },
    { id: 'b3', collar: 'blue', prompt: 'A red traffic light means you should…', options: ['Stop', 'Speed up', 'Ignore it if the road looks empty'], answer: 0, hit: { street: -3, willpower: -2 } },
    { id: 'b4', collar: 'blue', prompt: 'The floor at work is wet. What do you do first?', options: ['Sign it and slow down', 'Run across it', 'Leave it for the next shift'], answer: 0, hit: { fitness: -3, cheer: -2 } },
    { id: 'b5', collar: 'blue', prompt: 'How many hours are in a day?', options: ['24', '12', '48'], answer: 0, hit: { knowledge: -2, ambition: -2 } },
    { id: 'b6', collar: 'blue', prompt: 'Which is the safer way to lift a box?', options: ['Bend your knees and keep it close', 'Twist and yank it', 'Lift with a locked straight back'], answer: 0, hit: { fitness: -3, willpower: -2 } },
    { id: 'b7', collar: 'blue', prompt: 'A coworker is hurt. What is the first move?', options: ['Get emergency help', 'Film it', 'Wait and see if they get up'], answer: 0, hit: { generosity: -3, charm: -2 } },
    { id: 'b8', collar: 'blue', prompt: 'A full-time week is usually about how many hours?', options: ['40', '10', '80 with no break'], answer: 0, hit: { knowledge: -2, street: -2 } },
    { id: 'b9', collar: 'blue', prompt: 'Someone offers cash to skip a safety check. You…', options: ['Refuse and do the check', 'Take the cash', 'Skip it and tell nobody'], answer: 0, hit: { notoriety: 3, willpower: -2 } },
    { id: 'b10', collar: 'blue', prompt: 'You are on the clock and someone asks you to disappear into the back with them. You…', options: ['Stay on the job', 'Leave the post', 'Clock out without a word'], answer: 0, hit: { lust: -3, charm: -2 } },
    { id: 'd1', domain: 'desk', prompt: 'You will miss a deadline. The useful move is to…', options: ['Say so early', 'Hide it until the hour', 'Blame a colleague'], answer: 0, hit: { ambition: -2, generosity: -2 } },
    { id: 'd2', domain: 'desk', prompt: 'Reply-all is for…', options: ['The people who need the answer', 'The whole company, every time', 'A complaint about your boss'], answer: 0, hit: { street: -2, cheer: -2 } },
    { id: 'd3', domain: 'desk', prompt: 'A meeting you cannot attend should be…', options: ['Declined with a note', 'Ignored', 'Accepted, then skipped'], answer: 0, hit: { charm: -2, willpower: -2 } },
    { id: 'l1', domain: 'ledger', prompt: 'Which statement shows what the company owns and owes?', options: ['The balance sheet', 'The lunch menu', 'The shift roster'], answer: 0, hit: { knowledge: -3, ambition: -2 } },
    { id: 'l2', domain: 'ledger', prompt: 'Profit is revenue minus…', options: ['Expenses', 'The headcount', 'The office rent only, never wages'], answer: 0, hit: { knowledge: -3, cheer: -2 } },
    { id: 'l3', domain: 'ledger', prompt: 'A number that does not tie out should be…', options: ['Found and fixed', 'Rounded until it looks fine', 'Left for next year'], answer: 0, hit: { willpower: -3, knowledge: -2 } },
    { id: 'c1', domain: 'counsel', prompt: 'A contract binds when…', options: ['Both sides agree to it', 'You shake and forget it', 'One side posts a rumor'], answer: 0, hit: { knowledge: -3, charm: -2 } },
    { id: 'c2', domain: 'counsel', prompt: 'Talk between a lawyer and a client is meant to stay…', options: ['Private', 'On the break-room wall', 'With the other side, for fun'], answer: 0, hit: { willpower: -3, generosity: -2 } },
    { id: 'c3', domain: 'counsel', prompt: 'The lawyer’s duty runs to…', options: ['The client', 'Whoever hands over cash in the hall', 'The loudest person in the room'], answer: 0, hit: { street: -2, notoriety: 2 } },
    { id: 'w1', domain: 'ward', prompt: 'Normal body temperature is about…', options: ['37°C', '28°C', '45°C'], answer: 0, hit: { knowledge: -3, fitness: -2 } },
    { id: 'w2', domain: 'ward', prompt: 'Before you touch a patient, you…', options: ['Wash your hands', 'Skip it if you are late', 'Wipe them on your coat'], answer: 0, hit: { fitness: -2, generosity: -2 } },
    { id: 'w3', domain: 'ward', prompt: 'A chart error should be…', options: ['Corrected and noted', 'Erased with no trace', 'Ignored'], answer: 0, hit: { willpower: -3, knowledge: -2 } }
];

let activeCareerDomains = CAREER_DOMAINS_FALLBACK.slice();
let activeCareerCompanies = CAREER_COMPANIES_FALLBACK.slice();

function getCareerDomains() {
    return activeCareerDomains;
}

function getCareerDomain(id) {
    return getCareerDomains().find(domain => domain.id === id) || null;
}

function getCareerCompanies(domainId) {
    return activeCareerCompanies.filter(company => !domainId || company.domainId === domainId);
}

function getCareerCompany(id) {
    return activeCareerCompanies.find(company => company.id === id) || null;
}

async function loadCareerSkins() {
    if (typeof fetch !== 'function' || (location.protocol && !location.protocol.startsWith('http'))) return activeCareerDomains;
    try {
        const resp = await fetch('content/career-world.json', { cache: 'no-store' });
        if (!resp.ok) return activeCareerDomains;
        const json = await resp.json();
        if (Array.isArray(json.domains) && json.domains.length && json.domains.every(d => Array.isArray(d.titles) && d.titles.length === 15)) {
            activeCareerDomains = json.domains;
        }
        if (Array.isArray(json.companies) && json.companies.length) activeCareerCompanies = json.companies;
    } catch (e) {}
    return activeCareerDomains;
}

function careerHash(text) {
    let h = 2166136261;
    const str = String(text || '');
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

function careerHasDegree(s = state) {
    return !!(s && (s.hasDegree || s.degreeName));
}

function careerKnowledge(s = state) {
    return typeof sheetValue === 'function' ? sheetValue(s, 'knowledge') : ((s.stats && s.stats.smart) || 0);
}

function careerLeadership(s = state) {
    const charm = typeof sheetValue === 'function' ? sheetValue(s, 'charm') : 50;
    const ambition = typeof sheetValue === 'function' ? sheetValue(s, 'ambition') : 50;
    const street = typeof sheetValue === 'function' ? sheetValue(s, 'street') : 50;
    return clamp(charm * 0.45 + ambition * 0.35 + street * 0.20);
}

function careerRapport(s = state) {
    const charm = typeof sheetValue === 'function' ? sheetValue(s, 'charm') : 50;
    const generosity = typeof sheetValue === 'function' ? sheetValue(s, 'generosity') : 50;
    return clamp(charm * 0.60 + generosity * 0.40);
}

function careerMetric(s, key) {
    return typeof sheetValue === 'function' ? sheetValue(s, key) : 50;
}

function careerYearsIn(post, s = state) {
    if (!post || typeof post.sinceAge !== 'number') return 0;
    return Math.max(0, (s.age || 0) - post.sinceAge);
}

function careerTitle(domain, rung) {
    if (!domain) return 'Job';
    if (rung < 0) return (domain.pit && domain.pit.title) || 'Clerk';
    return domain.titles[rung] || domain.titles[0];
}

function careerPay(domain, company, rung) {
    if (!domain || !company) return 0;
    const mult = rung < 0 ? 0.72 : (CAREER_RANK_MULT[rung] || 1);
    return localWage(Math.round(domain.traineeUSD * company.rate * mult));
}

function careerStanding(post) {
    const roster = post && post.roster;
    if (!roster) return 50;
    const boss = roster.boss ? roster.boss.rel : 50;
    const skip = roster.skip ? roster.skip.rel : 50;
    const cols = roster.colleagues || [];
    const avg = cols.length ? cols.reduce((sum, person) => sum + (person.rel || 0), 0) / cols.length : 50;
    if ((post.rung || 0) >= 7) return clamp(boss * 0.45 + skip * 0.35 + avg * 0.20);
    return clamp(boss * 0.25 + avg * 0.75);
}

function careerRivalDrag(post) {
    const lead = post && post.rung >= 7;
    const cap = lead ? 22 : 10;
    let drag = 0;
    ((post && post.roster && post.roster.colleagues) || []).forEach(person => {
        if (person.rivalTarget === 'you' && (person.rivalHeat || 0) >= 40) {
            drag += Math.min(lead ? 10 : 6, Math.round(person.rivalHeat * (lead ? 0.12 : 0.08)));
        }
    });
    return Math.min(cap, drag);
}

function careerHabit(post, s = state) {
    const consistency = post && typeof post.consistency === 'number' ? post.consistency : 40;
    const work = s.habits && s.habits.work && typeof s.habits.work.consistency === 'number' ? s.habits.work.consistency : null;
    return work == null ? consistency : clamp(consistency * 0.7 + work * 0.3);
}

function careerYearGate(post, s = state) {
    const domain = post && getCareerDomain(post.domainId);
    const years = careerYearsIn(post, s);
    let low = 1;
    let high = 2;
    if (post && post.rung < 0 && domain && domain.pit) {
        low = domain.pit.low;
        high = domain.pit.high;
    } else if (post && CAREER_RANKS[post.rung]) {
        high = CAREER_RANKS[post.rung].high;
    }
    const open = years >= low;
    const span = Math.max(1, high - low);
    const fill = open ? clamp((years - low) / span, 0, 1) : 0;
    return { years, low, high, open, fill };
}

function careerScoreParts(s, post) {
    const domain = post && getCareerDomain(post.domainId);
    const collar = domain ? domain.collar : 'white';
    const lead = !!(post && post.rung >= 7);
    const gate = careerYearGate(post, s);
    const standing = careerStanding(post);
    const habit = careerHabit(post, s);
    const streak = clamp((post && post.streak ? post.streak : 0) * 20);
    const contribution = post && typeof post.contribution === 'number' ? post.contribution : 40;
    const knowledge = careerKnowledge(s);
    const leadership = careerLeadership(s);
    const rapport = careerRapport(s);
    let raw = gate.fill * 25;
    if (collar === 'blue') {
        if (lead) {
            raw += careerMetric(s, 'fitness') * 0.08 + careerMetric(s, 'street') * 0.08 + knowledge * 0.04 + leadership * 0.10 + rapport * 0.08 + standing * 0.25 + contribution * 0.06 + habit * 0.04 + streak * 0.02;
        } else {
            raw += careerMetric(s, 'fitness') * 0.24 + careerMetric(s, 'street') * 0.10 + knowledge * 0.08 + leadership * 0.12 + rapport * 0.04 + standing * 0.05 + contribution * 0.07 + habit * 0.03 + streak * 0.02;
        }
    } else if (lead) {
        raw += knowledge * 0.10 + leadership * 0.12 + rapport * 0.08 + standing * 0.28 + contribution * 0.08 + habit * 0.05 + streak * 0.04;
    } else {
        raw += knowledge * 0.32 + leadership * 0.18 + rapport * 0.08 + standing * 0.05 + contribution * 0.07 + habit * 0.03 + streak * 0.02;
    }
    const drag = careerRivalDrag(post);
    const politics = post && post.politics ? post.politics : 0;
    return { score: clamp(Math.round(raw - drag - politics)), gate, lead, drag, standing, politics };
}

function careerSkillOnly(s, domain) {
    const collar = domain && domain.collar === 'blue' ? 'blue' : 'white';
    const knowledge = careerKnowledge(s);
    const leadership = careerLeadership(s);
    const rapport = careerRapport(s);
    let raw = 0;
    if (collar === 'blue') {
        raw = careerMetric(s, 'fitness') * 0.34 + careerMetric(s, 'street') * 0.16 + knowledge * 0.14 + leadership * 0.22 + rapport * 0.14;
    } else {
        raw = knowledge * 0.46 + leadership * 0.28 + rapport * 0.16 + careerMetric(s, 'ambition') * 0.10;
    }
    return clamp(Math.round(raw));
}

function careerSelectChance(s, opening, viaRecruiter) {
    const domain = getCareerDomain(opening.domainId);
    const company = getCareerCompany(opening.companyId);
    const skill = careerSkillOnly(s, domain);
    const rate = company ? company.rate : 1;
    const bar = 35 + rate * 22;
    let chance = Math.round(36 + (skill - bar) * 0.85);
    if (viaRecruiter) chance += 40;
    if (opening.pit) chance += 8;
    return clamp(chance, viaRecruiter ? 70 : 8, viaRecruiter ? 92 : 74);
}

function careerMarketKey(s = state) {
    const post = s.career;
    return `${s.age}|${careerHasDegree(s) ? 1 : 0}|${post ? post.domainId : ''}|${post ? post.companyId : ''}|${post ? post.rung : ''}`;
}

function careerLevelPair(companyIndex, baseRung, sameDomain, age) {
    if (!sameDomain) {
        const top = age >= 30 ? 3 : (age >= 24 ? 2 : 1);
        const first = Math.min(top, companyIndex % 3);
        const second = Math.min(top, (companyIndex % 3) + 1);
        return first === second ? [first] : [first, second];
    }
    const shift = (companyIndex % 3) - 1;
    const first = clamp(baseRung + shift, 0, 14);
    const second = clamp(baseRung + shift + 1, 0, 14);
    return first === second ? [first] : [first, second];
}

function careerOpenings(domainId, s = state) {
    const domain = getCareerDomain(domainId);
    if (!domain || (s.age || 0) < domain.minAge) return [];
    if (!s.jobMarket || s.jobMarket.key !== careerMarketKey(s)) s.jobMarket = { key: careerMarketKey(s), age: s.age, domains: {} };
    if (s.jobMarket.domains[domainId]) return s.jobMarket.domains[domainId];
    const post = s.career;
    const same = !!(post && post.domainId === domainId);
    const pitOnly = !!(domain.degree && domain.pit && !careerHasDegree(s));
    const companies = getCareerCompanies(domainId).filter(company => !(same && post.companyId === company.id));
    const openings = [];
    companies.forEach((company, index) => {
        if (pitOnly || (same && post.rung < 0)) {
            openings.push({ id: `${s.age}:${company.id}:pit`, domainId, companyId: company.id, pit: true, rung: -1 });
            return;
        }
        const base = same && post.rung >= 0 ? post.rung : 0;
        careerLevelPair(index, base, same && post.rung >= 0, s.age || 0).forEach(rung => {
            openings.push({ id: `${s.age}:${company.id}:${rung}`, domainId, companyId: company.id, pit: false, rung });
        });
    });
    s.jobMarket.domains[domainId] = openings;
    return openings;
}

function careerTried(s, openingId) {
    if (!s.jobTried || s.jobTried.age !== s.age) return false;
    return !!s.jobTried.ids[openingId];
}

function careerMarkTried(s, openingId) {
    if (!s.jobTried || s.jobTried.age !== s.age) s.jobTried = { age: s.age, ids: {} };
    s.jobTried.ids[openingId] = true;
}

function careerDealQuestions(opening, s = state) {
    const domain = getCareerDomain(opening.domainId);
    const pool = CAREER_QUESTIONS.filter(q => domain && domain.collar === 'blue' ? q.collar === 'blue' : q.domain === opening.domainId);
    const count = domain && domain.collar === 'white' ? 2 : 1;
    const seed = careerHash(`${opening.id}:${s.lifeId || ''}:${s.age || 0}`);
    const questions = [];
    for (let i = 0; i < count; i++) {
        const source = pool[(seed + i * 5) % pool.length];
        const rot = (seed >> (i * 4)) % 3;
        const options = [0, 1, 2].map(slot => source.options[(slot + rot) % 3]);
        questions.push({
            id: source.id,
            prompt: source.prompt,
            options,
            answer: (source.answer - rot + 3) % 3,
            hit: source.hit
        });
    }
    return questions;
}

function careerApply(openingId, domainId, s = state) {
    const opening = careerOpenings(domainId, s).find(row => row.id === openingId);
    if (!opening) return { ok: false, reason: 'That opening is gone.' };
    if ((s.age || 0) < 16) return { ok: false, reason: 'Listings open at 16.' };
    if (careerTried(s, opening.id)) return { ok: false, reason: 'You already tried that opening this year.' };
    const chance = careerSelectChance(s, opening, false);
    careerMarkTried(s, opening.id);
    if (Math.random() * 100 >= chance) {
        addLog(`${getCareerCompany(opening.companyId).name} passed on the application.`);
        return { ok: false, reason: `${getCareerCompany(opening.companyId).name} did not call you in.`, chance };
    }
    s.jobInterview = {
        opening,
        viaRecruiter: false,
        questions: careerDealQuestions(opening, s),
        index: 0,
        misses: 0
    };
    return { ok: true, interview: true, chance };
}

function careerRecruiterFee(s = state) {
    return localWage(900);
}

function careerHireRecruiter(s = state) {
    if ((s.age || 0) < 16) return { ok: false, reason: 'Listings open at 16.' };
    if (s.jobInterview) return { ok: false, reason: 'Finish the interview you already have.' };
    const fee = careerRecruiterFee(s);
    if ((s.cash || 0) < fee) return { ok: false, reason: `A recruiter wants ${fmtMoney(fee)} up front.` };
    const domains = getCareerDomains().filter(domain => (s.age || 0) >= domain.minAge);
    if (!domains.length) return { ok: false, reason: 'Nothing is open at this age.' };
    const home = s.career && getCareerDomain(s.career.domainId);
    const domain = home && Math.random() < 0.75 ? home : domains[Math.floor(Math.random() * domains.length)];
    const companies = getCareerCompanies(domain.id)
        .filter(company => !(s.career && s.career.companyId === company.id))
        .slice()
        .sort((a, b) => a.rate - b.rate);
    const company = companies[0];
    if (!company) return { ok: false, reason: 'No other company will take the recruiter’s call.' };
    s.cash -= fee;
    const pit = !!(domain.degree && domain.pit && !careerHasDegree(s));
    let rung = pit ? -1 : 0;
    if (!pit && s.career && s.career.domainId === domain.id && s.career.rung > 0) rung = s.career.rung - 1;
    else if (!pit && s.career && s.career.domainId === domain.id && s.career.rung === 0) rung = 0;
    const opening = { id: `${s.age}:recruiter:${company.id}:${rung}`, domainId: domain.id, companyId: company.id, pit, rung, recruiter: true };
    const chance = careerSelectChance(s, opening, true);
    if (Math.random() * 100 >= chance) {
        addLog(`A recruiter took ${fmtMoney(fee)} and could not get you into a room at ${company.name}.`);
        return { ok: false, reason: `${company.name} still passed. The fee is spent.`, chance };
    }
    s.jobInterview = { opening, viaRecruiter: true, questions: careerDealQuestions(opening, s), index: 0, misses: 0 };
    addLog(`A recruiter took ${fmtMoney(fee)} and got you an interview at ${company.name}. The seat is ${careerTitle(domain, rung)}.`);
    return { ok: true, interview: true, chance };
}

function careerAnswer(choice, s = state) {
    const interview = s.jobInterview;
    if (!interview) return { ok: false, reason: 'No interview is open.' };
    const question = interview.questions[interview.index];
    if (!question) return { ok: false, reason: 'That interview is already over.' };
    const right = choice === question.answer;
    if (!right) {
        interview.misses += 1;
        Object.entries(question.hit || {}).forEach(([key, delta]) => {
            if (typeof nudgeCharacter === 'function') nudgeCharacter(key, delta, s);
        });
    }
    interview.index += 1;
    if (interview.index < interview.questions.length) return { ok: true, more: true, right };
    const hired = interview.misses === 0;
    const opening = interview.opening;
    const viaRecruiter = !!interview.viaRecruiter;
    s.jobInterview = null;
    if (!hired) {
        const company = getCareerCompany(opening.companyId);
        addLog(`${company ? company.name : 'The company'} ended the interview.`);
        return { ok: true, hired: false, right };
    }
    return careerAccept(opening, viaRecruiter, s);
}

function careerNpcName(seed) {
    const book = (typeof COUNTRY_DATA !== 'undefined' && COUNTRY_DATA[state.country]) || (typeof COUNTRY_DATA !== 'undefined' && COUNTRY_DATA.USA) || null;
    if (!book) return 'Alex Reed';
    const female = seed % 2 === 0;
    const firsts = female ? book.femaleNames : book.maleNames;
    const first = firsts[seed % firsts.length] || 'Alex';
    const last = book.lastNames[(seed >> 2) % book.lastNames.length] || 'Reed';
    return `${first} ${last}`;
}

function careerRivalLine(person) {
    return person && person.odd ? 18 : 36;
}

function careerAddHeat(person, amount) {
    if (!person || !amount) return false;
    const was = person.rivalTarget === 'you';
    const gain = person.odd ? Math.round(amount * 1.6) : amount;
    person.rivalHeat = clamp((person.rivalHeat || 0) + gain);
    if (person.rivalHeat >= careerRivalLine(person)) person.rivalTarget = 'you';
    return !was && person.rivalTarget === 'you';
}

function careerEnmityTarget(roster) {
    const colleagues = (roster && roster.colleagues) || [];
    if (!colleagues.length) return null;
    const odd = colleagues.find(person => person.odd && person.rivalTarget !== 'you');
    if (odd) return odd;
    return colleagues.slice().sort((a, b) => (a.rel || 0) - (b.rel || 0))[0];
}

function careerNoteEnmity(post, kind) {
    if (!post || !post.roster) return '';
    const person = careerEnmityTarget(post.roster);
    if (!person) return '';
    const amount = kind === 'step' ? 22 : kind === 'raise' ? 16 : kind === 'work' ? 10 : 12;
    const fresh = careerAddHeat(person, amount);
    person.rel = clamp((person.rel || 0) - (kind === 'step' ? 8 : kind === 'raise' ? 6 : 3));
    if (fresh) return `${person.name} took that personally. It is a rivalry now.`;
    return `${person.name} is sore about it.`;
}

function careerMarkOdd(roster, seed) {
    const colleagues = (roster && roster.colleagues) || [];
    if (!colleagues.length || colleagues.some(person => person.odd)) return;
    if ((seed % 3) !== 0) return;
    const person = colleagues[seed % colleagues.length];
    person.odd = true;
    person.rel = clamp((person.rel || 40) - 8);
}

function careerUnseedRivals(post, seed) {
    if (!post || post.enmityReady || !post.roster) return;
    const clear = (person) => {
        if (!person) return;
        person.rivalTarget = '';
        person.rivalHeat = 0;
    };
    clear(post.roster.boss);
    clear(post.roster.skip);
    (post.roster.colleagues || []).forEach(clear);
    (post.roster.team || []).forEach(clear);
    careerMarkOdd(post.roster, seed);
    post.enmityReady = true;
}

function careerOddBirthday(s = state) {
    const post = s && s.career;
    if (!post || !post.roster || !s.isEmployed || s.isDead) return;
    if (post.oddRolledAge === s.age) return;
    post.oddRolledAge = s.age;
    const odd = (post.roster.colleagues || []).find(person => person.odd && person.rivalTarget !== 'you');
    if (odd && Math.random() * 100 < 40) {
        const fresh = careerAddHeat(odd, 14);
        odd.rel = clamp((odd.rel || 0) - 8);
        if (typeof addLog === 'function') {
            addLog(fresh
                ? `${odd.name} decided, for no good reason, that you are the problem. It is a rivalry now.`
                : `${odd.name} has been weird about you. It is not a rivalry yet.`);
        }
    }
    if (s.lifeStarted && typeof persistActiveLife === 'function') {
        try { persistActiveLife(s); } catch (e) {}
    }
}

function careerBuildRoster(domain, rung, seed) {
    const titleAt = (index) => careerTitle(domain, clamp(index, 0, 14));
    const playerRung = rung < 0 ? 0 : rung;
    const roster = {
        skip: playerRung >= 13 ? null : { id: 'skip', name: careerNpcName(seed + 3), title: titleAt(Math.min(14, playerRung + 2)), rel: 40 + (seed % 25), rivalHeat: 0, rivalTarget: '' },
        boss: playerRung >= 14 ? null : { id: 'boss', name: careerNpcName(seed + 9), title: titleAt(Math.min(14, playerRung + 1)), rel: 45 + (seed % 30), rivalHeat: 0, rivalTarget: '' },
        colleagues: [0, 1, 2, 3].map(i => ({
            id: `c${i}`,
            name: careerNpcName(seed + 20 + i * 4),
            title: titleAt(playerRung),
            rel: 35 + ((seed + i * 9) % 40),
            rivalHeat: 0,
            rivalTarget: ''
        })),
        team: playerRung >= 8 ? [0, 1, 2].map(i => ({
            id: `t${i}`,
            name: careerNpcName(seed + 80 + i),
            title: titleAt(i),
            rel: 50 + ((seed + i) % 20),
            rivalHeat: 0,
            rivalTarget: ''
        })) : []
    };
    careerMarkOdd(roster, seed);
    return roster;
}

function careerQualifiedBlue(s = state) {
    return getCareerDomains().filter(domain => domain.collar === 'blue' && (s.age || 0) >= (domain.minAge || 0));
}

function careerAssignQualifiedBlue(s = state) {
    const domains = careerQualifiedBlue(s);
    if (!domains.length) return { ok: false, reason: 'No blue-collar seat is open at this age.' };
    const domain = domains[randInt(0, domains.length - 1)];
    const companies = getCareerCompanies(domain.id).slice().sort((a, b) => a.rate - b.rate);
    const qualified = companies.filter(company => careerSelectChance(s, { domainId: domain.id, companyId: company.id, rung: 0, pit: false }, false) >= 40);
    const pool = qualified.length ? qualified : companies.slice(0, 1);
    const company = pool[randInt(0, pool.length - 1)];
    if (!company) return { ok: false, reason: 'No company will take that seat.' };
    s.jobSearch = null;
    s.jobYearAsk = false;
    const opening = { id: `${s.age}:assigned:${company.id}:0`, domainId: domain.id, companyId: company.id, pit: false, rung: 0 };
    return careerAccept(opening, false, s);
}

function careerAccept(opening, viaRecruiter, s = state) {
    const domain = getCareerDomain(opening.domainId);
    const company = getCareerCompany(opening.companyId);
    if (!domain || !company) return { ok: false, reason: 'That company is missing.' };
    const rung = opening.pit ? -1 : opening.rung;
    const pay = careerPay(domain, company, rung);
    const seed = careerHash(`${s.lifeId || ''}:${company.id}:${s.age}:${rung}`);
    s.career = {
        domainId: domain.id,
        companyId: company.id,
        rung,
        sinceAge: s.age || 0,
        lastRaiseAge: null,
        lastStepAge: null,
        stress: domain.stressStart || 15,
        consistency: 40,
        streak: 0,
        contribution: 40,
        extraWorkAge: null,
        roster: careerBuildRoster(domain, rung, seed)
    };
    s.isEmployed = true;
    s.jobId = company.id;
    s.jobTitle = careerTitle(domain, rung);
    s.jobCollar = domain.collar;
    s.jobLadderIndex = Math.max(0, rung);
    s.salary = pay;
    if (typeof markCareerPath === 'function') markCareerPath(s);
    if (!['higher_ed', 'elementary', 'middle', 'high_school'].includes(s.schoolStage)) s.schoolStage = 'working';
    if (typeof nudgeCharacter === 'function') nudgeCharacter('ambition', 4, s);
    let commission = 0;
    if (viaRecruiter) {
        commission = Math.round(pay * 0.10);
        if ((s.cash || 0) >= commission) s.cash -= commission;
        else {
            s.debt = (s.debt || 0) + (commission - (s.cash || 0));
            s.cash = 0;
        }
    }
    s.jobMarket = null;
    addLog(`Hired at ${company.name} as ${s.jobTitle} (${fmtMoney(pay)}/yr).${commission ? ` Recruiter commission ${fmtMoney(commission)}.` : ''}`);
    showToast(`${company.name}: ${s.jobTitle}`);
    return { ok: true, hired: true };
}

function careerAskRaise(s = state) {
    const post = s.career;
    const domain = post && getCareerDomain(post.domainId);
    if (!post || !domain) return { ok: false, reason: 'You are not on a career.' };
    if (post.lastRaiseAge === s.age) return { ok: false, reason: 'You already asked this year.' };
    const scored = careerScoreParts(s, post);
    if (!scored.gate.open && scored.gate.years < 1) return { ok: false, reason: 'Spend a year in the role first.' };
    if (scored.score < 45) return { ok: false, reason: `The review is ${scored.score}. A raise wants 45.` };
    s.salary = Math.round((s.salary || 0) * 1.08);
    post.lastRaiseAge = s.age;
    post.stress = clamp((post.stress || 0) + 4);
    if (typeof nudgeCharacter === 'function') nudgeCharacter('ambition', 2, s);
    const sore = careerNoteEnmity(post, 'raise');
    addLog(`A raise at ${getCareerCompany(post.companyId).name}. Pay is now ${fmtMoney(s.salary)}/yr. ${sore}`);
    showToast(`Pay is ${fmtMoney(s.salary)}/yr`);
    return { ok: true };
}

function careerExtraWork(s = state) {
    const post = s.career;
    if (!post) return { ok: false, reason: 'You are not on a career.' };
    if (post.extraWorkAge === s.age) return { ok: false, reason: 'You already put in extra work this year.' };
    post.extraWorkAge = s.age;
    post.contribution = 100;
    post.consistency = clamp((post.consistency || 40) + 8);
    post.streak = post.lastWorkAge === (s.age || 0) - 1 ? (post.streak || 0) + 1 : 1;
    post.lastWorkAge = s.age;
    post.stress = clamp((post.stress || 0) + 6);
    if (s.stats) s.stats.energy = clamp((s.stats.energy || 0) - 12);
    const sore = careerNoteEnmity(post, 'work');
    addLog(`Put in extra work. The review will see it. ${sore}`);
    showToast('Extra work is on the year');
    return { ok: true };
}

function careerStepUp(s = state) {
    const post = s.career;
    const domain = post && getCareerDomain(post.domainId);
    const company = post && getCareerCompany(post.companyId);
    if (!post || !domain || !company) return { ok: false, reason: 'You are not on a career.' };
    if (post.rung >= 14) return { ok: false, reason: 'This is the top seat.' };
    if (post.lastStepAge === s.age) return { ok: false, reason: 'You already went for a step this year.' };
    const scored = careerScoreParts(s, post);
    const nextRung = post.rung + 1;
    const bar = post.rung < 0 && domain.pit ? domain.pit.bar : (CAREER_RANKS[post.rung] ? CAREER_RANKS[post.rung].bar : 100);
    if (!scored.gate.open) return { ok: false, reason: `The earliest step here is year ${scored.gate.low}. You have ${scored.gate.years}.` };
    if (scored.score < bar) return { ok: false, reason: `The review is ${scored.score}. This step wants ${bar}.` };
    post.lastStepAge = s.age;
    if (post.rung >= 11) {
        const cap = CAREER_ROLL_CAP[post.rung] || 15;
        const chance = Math.min(cap, Math.max(4, scored.score - bar + 8));
        if (Math.random() * 100 >= chance) {
            post.stress = clamp((post.stress || 0) + 4);
            addLog(`The step to ${careerTitle(domain, nextRung)} was a ${chance}% roll. It missed.`);
            return { ok: false, reason: `The roll was ${chance}%. It missed.` };
        }
    }
    post.rung = nextRung;
    post.sinceAge = s.age || 0;
    post.stress = clamp(Math.max(0, (post.stress || 0) - 4));
    post.contribution = 40;
    s.jobTitle = careerTitle(domain, post.rung);
    s.jobLadderIndex = post.rung;
    s.salary = careerPay(domain, company, post.rung);
    post.roster = careerBuildRoster(domain, post.rung, careerHash(`${s.lifeId || ''}:${company.id}:${s.age}:up`));
    post.enmityReady = true;
    const sore = careerNoteEnmity(post, 'step');
    if (typeof nudgeCharacter === 'function') nudgeCharacter('ambition', 4, s);
    addLog(`Stepped up at ${company.name} to ${s.jobTitle} (${fmtMoney(s.salary)}/yr). ${sore}`);
    showToast(s.jobTitle);
    return { ok: true };
}

function careerLetGo(s = state, reason) {
    const post = s.career;
    const company = post && getCareerCompany(post.companyId);
    const title = s.jobTitle || 'the job';
    s.career = null;
    s.isEmployed = false;
    s.jobId = null;
    s.jobTitle = null;
    s.jobCollar = null;
    s.jobLadderIndex = 0;
    s.salary = 0;
    s.jobInterview = null;
    if (typeof nudgeCharacter === 'function') nudgeCharacter('ambition', -4, s);
    addLog(`${reason} ${company ? company.name + ' let you go from' : 'You lost'} ${title}.`);
    showToast('Let go');
    return { ok: false, fired: true, reason };
}

function careerMarkSnitch(post, key, s) {
    if (!post.snitchKeys || post.snitchAge !== s.age) {
        post.snitchKeys = {};
        post.snitchAge = s.age;
    }
    if (post.snitchKeys[key]) return false;
    post.snitchKeys[key] = true;
    return true;
}

function careerStampRoster(roster) {
    if (!roster) return;
    if (roster.skip && !roster.skip.id) roster.skip.id = 'skip';
    if (roster.boss && !roster.boss.id) roster.boss.id = 'boss';
    (roster.colleagues || []).forEach((person, index) => { if (!person.id) person.id = `c${index}`; });
    (roster.team || []).forEach((person, index) => { if (!person.id) person.id = `t${index}`; });
}

function careerFindPerson(roster, key) {
    if (!roster || !key) return null;
    careerStampRoster(roster);
    if (key === 'boss' || (roster.boss && (roster.boss.id === key || roster.boss.careerKey === key))) return roster.boss || null;
    if (key === 'skip' || (roster.skip && (roster.skip.id === key || roster.skip.careerKey === key))) return roster.skip || null;
    const match = (person) => person && (person.id === key || person.careerKey === key || person.name === key);
    return (roster.colleagues || []).find(match) || (roster.team || []).find(match) || null;
}

function careerHydratePerson(person, seat, s = state) {
    if (!person) return null;
    if (!person.careerKey) {
        person.careerKey = person.id || seat;
        const company = (s.career && s.career.companyId) || 'job';
        person.id = `wrk_${company}_${person.careerKey}`;
    }
    let minted = false;
    if (!person.appearance) {
        minted = true;
        const seed = typeof careerHash === 'function' ? careerHash(`${s.lifeId || ''}:${person.careerKey}:${person.name}`) : 1;
        const gender = seed % 2 === 0 ? 'Female' : 'Male';
        const age = seat === 'skip'
            ? Math.max(28, (s.age || 18) + 14)
            : seat === 'boss'
                ? Math.max(24, (s.age || 18) + 8)
                : Math.max(18, (s.age || 18) + (seed % 9) - 3);
        person.gender = gender;
        person.age = age;
        person.lifeStage = typeof getLifeStageInfo === 'function' ? getLifeStageInfo(age).titleCase : 'Adult';
        const base = s.appearance || (typeof setupConfig !== 'undefined' && setupConfig.appearance) || {};
        if (typeof buildRelatedAppearance === 'function') person.appearance = buildRelatedAppearance(base, age, gender, age >= 55);
        if (typeof ensureNpcGenerosityAndWealth === 'function') ensureNpcGenerosityAndWealth(person, s);
    }
    person.careerSeat = seat;
    person.role = 'Coworker';
    person.isCoworker = true;
    person.workPick = person.workPick || null;
    const seatLabel = seat === 'boss' ? 'Boss' : seat === 'skip' ? 'Skip-level' : seat === 'team' ? 'Your team' : 'Coworker';
    person.meta = `${seatLabel}${person.title ? ` • ${person.title}` : ''}${person.odd ? ' • Odd' : ''}`;
    if (person.rivalTarget === 'you') person.tier = 'Rival';
    else if (person.tier === 'Rival') person.tier = 'Coworker';
    if (minted && s.lifeStarted && typeof persistActiveLife === 'function') {
        try { persistActiveLife(s); } catch (e) {}
    }
    return person;
}

function careerSeatOf(roster, person) {
    if (!roster || !person) return '';
    if (roster.boss === person) return 'boss';
    if (roster.skip === person) return 'skip';
    return 'colleague';
}

function careerReplaceBoss(post, seed) {
    const domain = getCareerDomain(post.domainId);
    const playerRung = post.rung < 0 ? 0 : post.rung;
    post.roster.boss = {
        id: 'boss',
        name: careerNpcName(seed),
        title: careerTitle(domain, Math.min(14, playerRung + 1)),
        rel: 34,
        rivalHeat: 0,
        rivalTarget: ''
    };
}

function careerReplaceSkip(post, seed) {
    const domain = getCareerDomain(post.domainId);
    const playerRung = post.rung < 0 ? 0 : post.rung;
    post.roster.skip = {
        id: 'skip',
        name: careerNpcName(seed),
        title: careerTitle(domain, Math.min(14, playerRung + 2)),
        rel: 36,
        rivalHeat: 0,
        rivalTarget: ''
    };
}

function careerReplaceColleague(post, person, seed) {
    const domain = getCareerDomain(post.domainId);
    const playerRung = post.rung < 0 ? 0 : post.rung;
    const list = post.roster.colleagues || [];
    const index = list.findIndex(row => row === person || (person.id && row.id === person.id));
    if (index < 0) return;
    list[index] = {
        id: person.id || `c${index}`,
        name: careerNpcName(seed),
        title: careerTitle(domain, playerRung),
        rel: 40,
        rivalHeat: 0,
        rivalTarget: ''
    };
}

function careerSnitchColleague(name, to, s = state) {
    const post = s.career;
    if (!post || !post.roster) return { ok: false, reason: 'You are not on a career.' };
    const person = (post.roster.colleagues || []).find(row => row.id === name || row.careerKey === name || row.name === name);
    if (!person) return { ok: false, reason: 'That colleague is not here.' };
    const listener = to === 'skip' ? post.roster.skip : post.roster.boss;
    if (!listener) return { ok: false, reason: to === 'skip' ? 'There is no skip-level.' : 'There is no boss.' };
    if (!careerMarkSnitch(post, `${to}:${name}`, s)) return { ok: false, reason: 'You already carried that story this year.' };
    const street = careerMetric(s, 'street');
    const belief = clamp(28 + (listener.rel - 40) * 0.4 + (person.rivalHeat || 0) * 0.12 + (street - 50) * 0.1);
    const believed = Math.random() * 100 < belief;
    post.stress = clamp((post.stress || 0) + (to === 'skip' ? 10 : 6));
    if (believed) {
        person.rel = clamp((person.rel || 0) - 16);
        const fresh = careerAddHeat(person, 18);
        listener.rel = clamp((listener.rel || 0) + 3);
        if (to === 'skip' && post.roster.boss) post.roster.boss.rel = clamp(post.roster.boss.rel - 8);
        addLog(`${listener.name} took your word on ${person.name}.${fresh ? ` ${person.name} is a rival now.` : ''}`);
        showToast('They listened');
        return { ok: true };
    }
    person.rel = clamp((person.rel || 0) - 8);
    const caught = careerAddHeat(person, 40);
    listener.rel = clamp((listener.rel || 0) - 12);
    post.politics = clamp((post.politics || 0) + (to === 'skip' ? 10 : 6));
    post.jobRisk = clamp((post.jobRisk || 0) + (to === 'skip' ? 8 : 5));
    addLog(`${person.name} found out you went to ${listener.name}.${caught ? ' It is a rivalry now.' : ' The heat is building.'}`);
    showToast('It got back');
    return { ok: true, bad: true };
}

function careerSnitchBossToPeer(id, s = state) {
    const post = s.career;
    const boss = post && post.roster && post.roster.boss;
    const peer = post && careerFindPerson(post.roster, id);
    if (!post) return { ok: false, reason: 'You are not on a career.' };
    if (!boss || !peer || careerSeatOf(post.roster, peer) !== 'colleague') return { ok: false, reason: 'That colleague is not here.' };
    if (!careerMarkSnitch(post, `boss-peer:${peer.id}`, s)) return { ok: false, reason: 'You already took that story to them this year.' };
    const street = careerMetric(s, 'street');
    const carry = clamp(Math.round(42 + (50 - (peer.rel || 0)) * 0.45 + (peer.rivalTarget === 'you' ? 20 : 0) - (street - 50) * 0.12), 18, 86);
    const backfires = Math.random() * 100 < carry;
    post.stress = clamp((post.stress || 0) + 12);
    if (backfires) {
        boss.rel = clamp((boss.rel || 0) - 24);
        peer.rel = clamp((peer.rel || 0) - 8);
        const fresh = careerAddHeat(peer, 24);
        careerAddHeat(boss, 28);
        post.politics = clamp((post.politics || 0) + 14);
        post.jobRisk = clamp((post.jobRisk || 0) + 16);
        addLog(`${peer.name} carried the story about ${boss.name} straight back to them.${fresh ? ` ${peer.name} is a rival now.` : ''}`);
        const chance = Math.min(28, post.jobRisk || 0);
        if (Math.random() * 100 < chance) return careerLetGo(s, 'The boss heard it from the floor.');
        showToast('It came back');
        return { ok: true, bad: true };
    }
    boss.rel = clamp((boss.rel || 0) - 8);
    peer.rel = clamp((peer.rel || 0) + 2);
    post.politics = clamp((post.politics || 0) + 4);
    addLog(`${peer.name} kept what you said about ${boss.name}. It did not reach the chair.`);
    showToast('They kept it');
    return { ok: true };
}

function careerSnitchSkip(s = state) {
    const post = s.career;
    const boss = post && post.roster && post.roster.boss;
    const skip = post && post.roster && post.roster.skip;
    if (!post) return { ok: false, reason: 'You are not on a career.' };
    if (!boss || !skip) return { ok: false, reason: 'There is no boss under that skip-level.' };
    if (!careerMarkSnitch(post, 'skip-to-boss', s)) return { ok: false, reason: 'You already took the skip-level to the boss this year.' };
    const street = careerMetric(s, 'street');
    const backfireChance = clamp(Math.round(34 + (boss.rel || 0) * 0.28 - (street - 50) * 0.1), 20, 82);
    const backfires = Math.random() * 100 < backfireChance;
    post.stress = clamp((post.stress || 0) + 14);
    if (backfires) {
        skip.rel = clamp((skip.rel || 0) - 18);
        boss.rel = clamp((boss.rel || 0) - 14);
        post.politics = clamp((post.politics || 0) + 16);
        post.jobRisk = clamp((post.jobRisk || 0) + 16);
        addLog(`${boss.name} told ${skip.name} you came to them. The review takes the hit.`);
        const chance = Math.min(26, post.jobRisk || 0);
        if (Math.random() * 100 < chance) return careerLetGo(s, 'The skip-level heard it from the boss.');
        showToast('It came back');
        return { ok: true, bad: true };
    }
    const falls = Math.random() * 100 < clamp(Math.round(28 + (50 - (skip.rel || 0)) * 0.35), 12, 58);
    if (falls) {
        const fallen = skip.name;
        careerReplaceSkip(post, careerHash(`${s.lifeId || ''}:${s.age}:newskip`));
        boss.rel = clamp((boss.rel || 0) + 4);
        post.politics = clamp((post.politics || 0) + 6);
        post.jobRisk = clamp((post.jobRisk || 0) + 8);
        addLog(`${fallen} is out of the skip seat. ${boss.name} used what you brought.`);
        showToast('The skip-level is gone');
        return { ok: true, survived: false };
    }
    skip.rel = clamp((skip.rel || 0) - 12);
    boss.rel = clamp((boss.rel || 0) + 3);
    post.politics = clamp((post.politics || 0) + 4);
    addLog(`${boss.name} heard you on ${skip.name}. The seat stayed. The standing did not.`);
    showToast('They heard it');
    return { ok: true };
}

function careerSpreadRumor(key, s = state) {
    const post = s.career;
    if (!post || !post.roster) return { ok: false, reason: 'You are not on a career.' };
    const person = careerFindPerson(post.roster, key);
    if (!person) return { ok: false, reason: 'That person is not here.' };
    const seat = careerSeatOf(post.roster, person);
    if (!careerMarkSnitch(post, `rumor:${person.id || key}`, s)) return { ok: false, reason: 'That rumor is already moving this year.' };
    const roll = Math.random();
    const doKick = roll < 0.34 || roll >= 0.74;
    const doBack = roll >= 0.34;
    post.stress = clamp((post.stress || 0) + (doKick && doBack ? 16 : 10));
    const name = person.name;
    if (doBack) {
        person.rel = clamp((person.rel || 0) - 22);
        post.politics = clamp((post.politics || 0) + (seat === 'colleague' ? 8 : 14));
        post.jobRisk = clamp((post.jobRisk || 0) + (seat === 'boss' ? 18 : seat === 'skip' ? 14 : 6));
        (post.roster.colleagues || []).forEach(peer => {
            if (peer !== person && (peer.rel || 0) >= 60) careerAddHeat(peer, 12);
        });
    }
    if (doKick) {
        const seed = careerHash(`${s.lifeId || ''}:${s.age}:rumor:${person.id || key}`);
        if (seat === 'boss') careerReplaceBoss(post, seed);
        else if (seat === 'skip') careerReplaceSkip(post, seed);
        else careerReplaceColleague(post, person, seed);
    }
    if (doKick && doBack) {
        addLog(`The rumor about ${name} removed them, and your name was on it.`);
    } else if (doKick) {
        addLog(`The rumor about ${name} stuck. They are off the floor.`);
    } else {
        addLog(`The rumor about ${name} came back with your name on it.`);
    }
    if (doBack && seat !== 'colleague') {
        const chance = Math.min(doKick ? 30 : 22, post.jobRisk || 0);
        if (chance >= 12 && Math.random() * 100 < chance) {
            return careerLetGo(s, doKick ? 'The rumor landed, and then it landed on you.' : 'The rumor came back, and the building ended it.');
        }
    }
    showToast(doKick && doBack ? 'Both' : doKick ? 'It stuck' : 'It came back');
    return { ok: true, bad: doBack, kicked: doKick };
}

function careerOfferTip(s = state) {
    const post = s && s.career;
    if (!post || !post.roster || !s.isEmployed) return;
    careerStampRoster(post.roster);
    if (post.tip && post.tip.age === s.age) return;
    if (post.tipRolledAge === s.age) return;
    post.tipRolledAge = s.age;
    post.tip = null;
    const colleagues = post.roster.colleagues || [];
    if (colleagues.length && Math.random() * 100 < 38) {
        const about = post.roster.boss && post.roster.skip
            ? (Math.random() < 0.6 ? 'boss' : 'skip')
            : post.roster.boss ? 'boss' : post.roster.skip ? 'skip' : '';
        if (about) {
            const friendly = colleagues.filter(person => (person.rel || 0) >= 45 && person.rivalTarget !== 'you');
            const pool = friendly.length ? friendly : colleagues;
            const from = pool[Math.floor(Math.random() * pool.length)];
            post.tip = { fromId: from.id, about, age: s.age || 0 };
        }
    }
    if (typeof persistActiveLife === 'function' && s.lifeStarted) {
        try { persistActiveLife(s); } catch (e) {}
    }
}

function careerPassTip(s = state) {
    const post = s.career;
    const tip = post && post.tip;
    if (!post || !tip || tip.age !== s.age) return { ok: false, reason: 'No one has brought you anything this year.' };
    careerStampRoster(post.roster);
    const from = (post.roster.colleagues || []).find(person => person.id === tip.fromId);
    const aboutBoss = tip.about !== 'skip';
    const target = aboutBoss ? post.roster.boss : post.roster.skip;
    const listener = aboutBoss ? post.roster.skip : post.roster.boss;
    post.tip = null;
    if (!target || !listener) return { ok: false, reason: 'There is no one left to tell.' };
    const sour = !!(from && (from.rivalTarget === 'you' || (from.rivalHeat || 0) >= 24));
    const backfires = Math.random() * 100 < (sour ? 48 : 28);
    post.stress = clamp((post.stress || 0) + (backfires ? 10 : 4));
    const fromName = from ? from.name : 'A colleague';
    if (backfires) {
        target.rel = clamp((target.rel || 0) - 16);
        listener.rel = clamp((listener.rel || 0) - 10);
        if (from) {
            from.rel = clamp((from.rel || 0) - 8);
            from.rivalTarget = 'you';
            from.rivalHeat = clamp((from.rivalHeat || 0) + 12);
        }
        post.politics = clamp((post.politics || 0) + 12);
        post.jobRisk = clamp((post.jobRisk || 0) + 10);
        addLog(`You passed ${fromName}'s story about ${target.name} to ${listener.name}. It came back on you.`);
        showToast('It came back');
        return { ok: true, bad: true };
    }
    listener.rel = clamp((listener.rel || 0) + 8);
    target.rel = clamp((target.rel || 0) - 10);
    post.politics = Math.max(0, (post.politics || 0) - 6);
    post.jobRisk = Math.max(0, (post.jobRisk || 0) - 4);
    if (from) from.rel = clamp((from.rel || 0) + 4);
    addLog(`${listener.name} used what ${fromName} brought you about ${target.name}. The review eases a little.`);
    showToast('They used it');
    return { ok: true };
}

function careerDropTip(s = state) {
    if (s.career) s.career.tip = null;
    return { ok: true };
}

function careerSnitchBoss(s = state) {
    const post = s.career;
    const boss = post && post.roster && post.roster.boss;
    const skip = post && post.roster && post.roster.skip;
    if (!post) return { ok: false, reason: 'You are not on a career.' };
    if (!boss || !skip) return { ok: false, reason: 'There is no skip-level above the boss.' };
    if (!careerMarkSnitch(post, 'boss', s)) return { ok: false, reason: 'You already went over the boss this year.' };
    const survive = clamp(Math.round(46 + boss.rel * 0.38 - skip.rel * 0.18), 22, 90);
    const survives = Math.random() * 100 < survive;
    post.stress = clamp((post.stress || 0) + 18);
    if (survives) {
        boss.rel = clamp((boss.rel || 0) - 30);
        skip.rel = clamp((skip.rel || 0) - 12);
        post.politics = clamp((post.politics || 0) + 18);
        post.jobRisk = clamp((post.jobRisk || 0) + 26);
        const freshBoss = careerAddHeat(boss, 40);
        addLog(`${boss.name} is still the boss. ${skip.name} let it come back down.${freshBoss ? ` ${boss.name} is a rival now.` : ''} A raise and a step up are harder, and the job is less safe.`);
        const chance = Math.min(42, post.jobRisk);
        if (Math.random() * 100 < chance) return careerLetGo(s, 'The boss stayed, and the building ended it.');
        showToast('The boss stayed');
        return { ok: true, survived: true };
    }
    const fallen = boss.name;
    careerReplaceBoss(post, careerHash(`${s.lifeId || ''}:${s.age}:newboss`));
    skip.rel = clamp((skip.rel || 0) - 6);
    post.politics = clamp((post.politics || 0) + 8);
    post.jobRisk = clamp((post.jobRisk || 0) + 10);
    (post.roster.colleagues || []).forEach(person => {
        if ((person.rel || 0) >= 55) careerAddHeat(person, 16);
    });
    addLog(`${fallen} is out. Someone new has the chair, and part of the floor is sour.`);
    showToast('The boss is gone');
    return { ok: true, survived: false };
}

function markCareerPath(s = state) {
    if (!s) return;
    s.hadCareer = true;
    if (typeof s.professionalism !== 'number') s.professionalism = 22;
}

function professionalismWatch(s = state) {
    if (!s || s.isDead) return;
    if (s.isEmployed) markCareerPath(s);
    if (!s.hadCareer) return;
    if (s.professionalismAge === s.age) return;
    s.professionalismAge = s.age;
    if (!s.isEmployed) s.professionalism = Math.max(0, Math.round((s.professionalism || 0) - 8));
}

function careerWatch(s = state) {
    const post = s && s.career;
    if (!post || !s.isEmployed) return { fired: false };
    careerUnseedRivals(post, typeof careerHash === 'function' ? careerHash(`${s.lifeId || ''}:${post.companyId || ''}:odd`) : 3);
    const score = careerScoreParts(s, post).score;
    if (!post.pip && score < 40) {
        post.pip = { startAge: s.age || 0, startScore: score };
        addLog(`Review is ${score}. A performance plan starts. +10 in the first year clears it. Otherwise it takes +20 within two years, or the job ends.`);
    }
    if (post.pip) {
        const years = (s.age || 0) - post.pip.startAge;
        const gain = score - post.pip.startScore;
        if ((years >= 1 && gain >= 10) || (years >= 2 && gain >= 20)) {
            post.pip = null;
            addLog('The performance plan is over. The review came up enough.');
        } else if (years >= 2) {
            return careerLetGo(s, 'Two years on the performance plan, and the review did not come up 20.');
        }
    }
    if (post.riskRolledAge !== s.age) {
        post.riskRolledAge = s.age;
        const chance = Math.min(48, post.jobRisk || 0);
        if (chance >= 12 && Math.random() * 100 < chance) {
            return careerLetGo(s, 'The building had already turned.');
        }
        if (post.jobRisk) post.jobRisk = Math.max(0, post.jobRisk - 6);
    }
    return { fired: false, score };
}

function careerQuit(s = state) {
    const post = s.career;
    const company = post && getCareerCompany(post.companyId);
    const title = s.jobTitle || 'the job';
    s.career = null;
    s.isEmployed = false;
    s.jobId = null;
    s.jobTitle = null;
    s.jobCollar = null;
    s.jobLadderIndex = 0;
    s.salary = 0;
    s.jobInterview = null;
    if (typeof nudgeCharacter === 'function') nudgeCharacter('ambition', -4, s);
    addLog(`Quit ${title}${company ? ` at ${company.name}` : ''}.`);
    showToast('Quit');
    return { ok: true };
}

function getCareerSkins() {
    return getCareerDomains();
}

function getCareerSkin(id) {
    return getCareerDomain(id);
}
