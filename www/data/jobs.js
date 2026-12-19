// Offline copy of content/jobs.json. The career pack owns this list.
// ladder and yearly are reserved for the career pack. The core year tick does not apply them yet.
const STARTER_JOBS = [
    { id: 'job_waiter', title: 'Waiter', collar: 'blue', sector: 'Hospitality', salaryUSD: 28000, minAge: 16, minSmart: 0, requiresHighSchool: false, ladder: ['Waiter', 'Head Server', 'Shift Lead'], yearly: { stress: 2, happy: 1 } },
    { id: 'job_janitor', title: 'Janitor', collar: 'blue', sector: 'Facilities', salaryUSD: 26000, minAge: 16, minSmart: 0, requiresHighSchool: false, ladder: ['Janitor', 'Lead Custodian', 'Facilities Supervisor'], yearly: { stress: 1, health: -1 } },
    { id: 'job_cashier', title: 'Cashier', collar: 'blue', sector: 'Retail', salaryUSD: 27000, minAge: 16, minSmart: 0, requiresHighSchool: false, ladder: ['Cashier', 'Shift Supervisor'], yearly: { stress: 2 } },
    { id: 'job_line_cook', title: 'Line Cook', collar: 'blue', sector: 'Hospitality', salaryUSD: 31000, minAge: 16, minSmart: 0, requiresHighSchool: false, ladder: ['Line Cook', 'Sous Chef'], yearly: { stress: 3, health: -1 } },
    { id: 'job_warehouse', title: 'Warehouse Associate', collar: 'blue', sector: 'Logistics', salaryUSD: 33000, minAge: 18, minSmart: 0, requiresHighSchool: false, ladder: ['Warehouse Associate', 'Floor Lead'], yearly: { stress: 2, athletic: 1 } },
    { id: 'job_delivery', title: 'Delivery Driver', collar: 'blue', sector: 'Logistics', salaryUSD: 34000, minAge: 18, minSmart: 0, requiresHighSchool: false, ladder: ['Delivery Driver', 'Route Lead'], yearly: { stress: 2 } },
    { id: 'job_construction', title: 'Construction Laborer', collar: 'blue', sector: 'Trades', salaryUSD: 38000, minAge: 18, minSmart: 0, requiresHighSchool: false, ladder: ['Laborer', 'Apprentice', 'Journeyman'], yearly: { stress: 3, athletic: 1, health: -1 } },
    { id: 'job_security', title: 'Security Guard', collar: 'blue', sector: 'Facilities', salaryUSD: 33000, minAge: 18, minSmart: 0, requiresHighSchool: false, ladder: ['Security Guard', 'Site Supervisor'], yearly: { stress: 2 } },
    { id: 'job_clerk', title: 'Office Clerk', collar: 'white', sector: 'Office', salaryUSD: 36000, minAge: 18, minSmart: 25, requiresHighSchool: true, ladder: ['Office Clerk', 'Administrative Assistant'], yearly: { stress: 1, smart: 1 } },
    { id: 'job_receptionist', title: 'Receptionist', collar: 'white', sector: 'Office', salaryUSD: 34000, minAge: 18, minSmart: 20, requiresHighSchool: true, ladder: ['Receptionist', 'Office Coordinator'], yearly: { stress: 1, happy: 1 } },
    { id: 'job_support', title: 'Customer Support Rep', collar: 'white', sector: 'Office', salaryUSD: 37000, minAge: 18, minSmart: 30, requiresHighSchool: true, ladder: ['Support Rep', 'Support Lead'], yearly: { stress: 3, happy: -1 } },
    { id: 'job_bookkeeper', title: 'Bookkeeper', collar: 'white', sector: 'Finance', salaryUSD: 42000, minAge: 18, minSmart: 40, requiresHighSchool: true, ladder: ['Bookkeeper', 'Staff Accountant'], yearly: { stress: 2, smart: 1 } },
    { id: 'job_accountant', title: 'Junior Accountant', collar: 'white', sector: 'Finance', salaryUSD: 48000, minAge: 18, minSmart: 45, requiresHighSchool: true, ladder: ['Junior Accountant', 'Accountant', 'Senior Accountant'], yearly: { stress: 2, smart: 1 } },
    { id: 'job_retail_supervisor', title: 'Retail Supervisor', collar: 'white', sector: 'Retail', salaryUSD: 40000, minAge: 18, minSmart: 30, requiresHighSchool: true, ladder: ['Retail Supervisor', 'Store Manager'], yearly: { stress: 2 } }
];

let activeJobCatalog = STARTER_JOBS.slice();

function getJobCatalog() {
    return activeJobCatalog;
}

function playerMeetsJob(job, s = state) {
    if ((s.age || 0) < (job.minAge || 0)) return false;
    if ((s.stats?.smart || 0) < (job.minSmart || 0)) return false;
    if (job.requiresHighSchool && !s.graduatedHS && s.schoolStage !== 'higher_ed' && s.schoolStage !== 'working') return false;
    return true;
}

function hireForJob(job, s = state) {
    const sal = typeof localWage === 'function' ? localWage(job.salaryUSD || 0) : localCost(job.salaryUSD || 0);
    s.isEmployed = true;
    s.jobId = job.id || null;
    s.jobTitle = job.title;
    s.jobCollar = job.collar || null;
    s.jobLadderIndex = 0;
    s.salary = sal;
    if (typeof markCareerPath === 'function') markCareerPath(s);
    if (!['higher_ed', 'elementary', 'middle', 'high_school'].includes(s.schoolStage)) s.schoolStage = 'working';
    addLog(`Now working as ${job.title} (${fmtMoney(sal)}/yr).`);
    showToast(`Hired: ${job.title}`);
}

async function loadJobCatalog() {
    if (typeof fetch !== 'function' || (location.protocol && !location.protocol.startsWith('http'))) return activeJobCatalog;
    try {
        const resp = await fetch('content/jobs.json', { cache: 'no-store' });
        if (!resp.ok) return activeJobCatalog;
        const json = await resp.json();
        const jobs = Array.isArray(json?.jobs) ? json.jobs.filter(j => j && j.title && j.salaryUSD) : [];
        if (jobs.length) activeJobCatalog = jobs;
    } catch (_) {}
    return activeJobCatalog;
}
