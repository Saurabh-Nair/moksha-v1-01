const COUNTRY_CODES = {
    USA: 'USA',
    India: 'IND',
    UK: 'GBR',
    Dubai: 'UAE',
    Canada: 'CAN',
    Germany: 'DEU',
    Japan: 'JPN',
    Australia: 'AUS'
};

function countryCode(countryKey) {
    return COUNTRY_CODES[countryKey] || String(countryKey || '').slice(0, 3).toUpperCase();
}

const COUNTRY_DATA = {
    USA: {
        label: 'United States', currency: '$', costMult: 1, rentAnnual: 16800, homePrice: 285000,
        cities: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'Austin', 'San Jose', 'Seattle', 'Denver', 'Boston', 'Miami', 'Atlanta', 'Bethesda', 'San Francisco', 'St. Louis'],
        maleNames: ['Liam', 'Noah', 'Ethan', 'Mason', 'Lucas', 'Logan', 'Caleb', 'Ryan'],
        femaleNames: ['Olivia', 'Emma', 'Sophia', 'Mia', 'Ava', 'Chloe', 'Harper', 'Zoe'],
        lastNames: ['Vance', 'Miller', 'Carter', 'Brooks', 'Hayes', 'Walker', 'Bennett', 'Reed'],
        parentJobs: { working: [{ title: 'Retail Supervisor', income: 42000 }], upper: [{ title: 'Senior Accountant', income: 92000 }], elite: [{ title: 'Neurosurgeon', income: 340000 }] }
    },
    India: {
        label: 'India', currency: '₹', costMult: 40, rentAnnual: 240000, homePrice: 5500000,
        cities: ['Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Ahmedabad', 'Chennai', 'Kolkata', 'Pune', 'Jaipur', 'Kochi', 'Navi Mumbai', 'Patna'],
        maleNames: ['Aarav', 'Vihaan', 'Rohan', 'Arjun', 'Kabir', 'Aditya', 'Siddharth', 'Vikram'],
        femaleNames: ['Ananya', 'Diya', 'Aadhya', 'Kavya', 'Isha', 'Meera', 'Riya', 'Nandini'],
        lastNames: ['Sharma', 'Patel', 'Verma', 'Deshmukh', 'Nair', 'Kapoor', 'Mehta', 'Reddy'],
        parentJobs: { working: [{ title: 'Bank Clerk', income: 550000 }], upper: [{ title: 'Senior Software Engineer', income: 1800000 }], elite: [{ title: 'Chief Surgeon', income: 6500000 }] }
    },
    UK: { label: 'United Kingdom', currency: '£', costMult: 0.85, rentAnnual: 14400, homePrice: 240000, cities: ['London', 'Birmingham', 'Manchester', 'Glasgow', 'Liverpool', 'Bristol', 'Edinburgh', 'Leeds'], maleNames: ['Oliver', 'George', 'Harry', 'Arthur'], femaleNames: ['Amelia', 'Isla', 'Ava', 'Freya'], lastNames: ['Pendelton', 'Clarke', 'Wright', 'Hughes'], parentJobs: { working: [{ title: 'Postal Officer', income: 32000 }], upper: [{ title: 'Civil Architect', income: 68000 }], elite: [{ title: 'Harley St. Surgeon', income: 240000 }] } },
    Dubai: { label: 'UAE (Dubai)', currency: 'AED ', costMult: 3.6, rentAnnual: 68000, homePrice: 1250000, cities: ['Downtown Dubai', 'Dubai Marina', 'Palm Jumeirah', 'Business Bay', 'Deira', 'Jumeirah', 'DIFC'], maleNames: ['Zayed', 'Omar', 'Tariq', 'Rashid'], femaleNames: ['Layla', 'Noor', 'Amira', 'Zara'], lastNames: ['Al Maktoum', 'Al Mansoori', 'Al Hashimi', 'Al Suwaidi'], parentJobs: { working: [{ title: 'Logistics Coordinator', income: 140000 }], upper: [{ title: 'Aviation Captain', income: 340000 }], elite: [{ title: 'DIFC Managing Partner', income: 1150000 }] } },
    Canada: { label: 'Canada', currency: 'C$', costMult: 0.95, rentAnnual: 15600, homePrice: 265000, cities: ['Toronto', 'Vancouver', 'Montreal', 'Calgary', 'Ottawa'], maleNames: ['Liam', 'Noah', 'Jack', 'Leo'], femaleNames: ['Olivia', 'Charlotte', 'Amelia', 'Chloe'], lastNames: ['Tremblay', 'Roy', 'Gagnon', 'Lee'], parentJobs: { working: [{ title: 'Transit Operator', income: 44000 }], upper: [{ title: 'Systems Analyst', income: 86000 }], elite: [{ title: 'Cardiothoracic Surgeon', income: 320000 }] } },
    Germany: { label: 'Germany', currency: '€', costMult: 0.92, rentAnnual: 13200, homePrice: 230000, cities: ['Berlin', 'Munich', 'Hamburg', 'Frankfurt', 'Cologne'], maleNames: ['Noah', 'Matteo', 'Leon', 'Finn'], femaleNames: ['Emilia', 'Hannah', 'Sophia', 'Mia'], lastNames: ['Muller', 'Schmidt', 'Schneider', 'Fischer'], parentJobs: { working: [{ title: 'Rail Technician', income: 38000 }], upper: [{ title: 'Automotive Engineer', income: 78000 }], elite: [{ title: 'Chief Physician', income: 260000 }] } },
    Japan: { label: 'Japan', currency: '¥', costMult: 110, rentAnnual: 1450000, homePrice: 34000000, cities: ['Tokyo', 'Osaka', 'Yokohama', 'Nagoya', 'Kyoto'], maleNames: ['Ren', 'Haruto', 'Sota', 'Yuto'], femaleNames: ['Himari', 'Hina', 'Yua', 'Mei'], lastNames: ['Sato', 'Suzuki', 'Takahashi', 'Tanaka'], parentJobs: { working: [{ title: 'Station Staff', income: 4200000 }], upper: [{ title: 'Robotics Engineer', income: 9500000 }], elite: [{ title: 'Hospital Director', income: 32000000 }] } },
    Australia: { label: 'Australia', currency: 'A$', costMult: 1.15, rentAnnual: 19200, homePrice: 360000, cities: ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide'], maleNames: ['Oliver', 'Noah', 'Jack', 'Leo'], femaleNames: ['Charlotte', 'Olivia', 'Amelia', 'Isla'], lastNames: ['Smith', 'Jones', 'Williams', 'Brown'], parentJobs: { working: [{ title: 'Cafe Manager', income: 54000 }], upper: [{ title: 'Mining Geoscientist', income: 118000 }], elite: [{ title: 'Orthopedic Surgeon', income: 390000 }] } }
};

const COUNTRY_GRADING_HOOKS = {
    USA: {
        scaleLabel: 'Grade Performance (USA 4.00 Scale)',
        format(gpa) {
            const g = Math.max(0, Math.min(4.0, Number(gpa) || 0));
            let letter = 'F';
            if (g >= 3.85) letter = 'A';
            else if (g >= 3.55) letter = 'A-';
            else if (g >= 3.20) letter = 'B+';
            else if (g >= 2.85) letter = 'B';
            else if (g >= 2.50) letter = 'B-';
            else if (g >= 2.15) letter = 'C+';
            else if (g >= 1.80) letter = 'C';
            else if (g >= 1.00) letter = 'D';
            return { text: `${g.toFixed(2)} GPA (${letter})`, pct: Math.round((g / 4.0) * 100) };
        }
    },
    India: {
        scaleLabel: 'Academic Percentage (CBSE / Board)',
        format(gpa) {
            const pct = Math.max(33, Math.min(99, Math.round(35 + ((Number(gpa) || 0) / 4.0) * 63)));
            const div = pct >= 85 ? 'Distinction' : (pct >= 70 ? 'First Class' : (pct >= 55 ? 'Second Class' : 'Pass'));
            return { text: `${pct}% (${div})`, pct };
        }
    },
    UK: {
        scaleLabel: 'UK Academic Classification',
        format(gpa) {
            const pct = Math.max(35, Math.min(95, Math.round(35 + ((Number(gpa) || 0) / 4.0) * 58)));
            const band = pct >= 70 ? 'First / A*' : (pct >= 60 ? '2:1 / A-B' : (pct >= 50 ? '2:2 / C' : 'Pass'));
            return { text: `${pct}% (${band})`, pct };
        }
    },
    Dubai: {
        scaleLabel: 'MOE / IB Academic Score',
        format(gpa) {
            const pct = Math.max(50, Math.min(100, Math.round(50 + ((Number(gpa) || 0) / 4.0) * 50)));
            const band = pct >= 90 ? 'Outstanding' : (pct >= 80 ? 'Very Good' : (pct >= 70 ? 'Good' : 'Acceptable'));
            return { text: `${pct}% (${band})`, pct };
        }
    },
    Canada: {
        scaleLabel: 'Canadian 4.00 / Percentage Scale',
        format(gpa) {
            const g = Math.max(0, Math.min(4.0, Number(gpa) || 0));
            const pct = Math.round(50 + (g / 4.0) * 48);
            return { text: `${g.toFixed(2)} GPA (${pct}%)`, pct };
        }
    },
    Germany: {
        scaleLabel: 'German Note Scale (1.0 Best – 5.0)',
        format(gpa) {
            const g = Math.max(0, Math.min(4.0, Number(gpa) || 0));
            const note = Math.max(1.0, Math.min(5.0, 5.0 - (g / 4.0) * 4.0));
            const label = note <= 1.5 ? 'Sehr Gut' : (note <= 2.5 ? 'Gut' : (note <= 3.5 ? 'Befriedigend' : 'Ausreichend'));
            return { text: `Note ${note.toFixed(1)} (${label})`, pct: Math.round((g / 4.0) * 100) };
        }
    },
    Japan: {
        scaleLabel: 'Japanese Hyōka Scale (S / A / B / C)',
        format(gpa) {
            const pct = Math.max(40, Math.min(100, Math.round(45 + ((Number(gpa) || 0) / 4.0) * 55)));
            const rank = pct >= 90 ? 'S (秀)' : (pct >= 80 ? 'A (優)' : (pct >= 70 ? 'B (良)' : 'C (可)'));
            return { text: `${pct} pts • Rank ${rank}`, pct };
        }
    },
    Australia: {
        scaleLabel: 'Australian ATAR / Grade Band',
        format(gpa) {
            const g = Math.max(0, Math.min(4.0, Number(gpa) || 0));
            const band = g >= 3.6 ? 'HD (High Distinction)' : (g >= 3.0 ? 'D (Distinction)' : (g >= 2.2 ? 'C (Credit)' : 'P (Pass)'));
            return { text: `${band}`, pct: Math.round((g / 4.0) * 100) };
        }
    }
};

const SPECIALIZED_COURSES = [
    { id: 'cs_4', name: 'Computer Science & AI', duration: 4, tuitionUSD: 7000, salaryUSD: 88000, smartGain: 14, desc: '4-year degree • High-growth tech & software career' },
    { id: 'med_5', name: 'Pre-Med & Clinical Sciences', duration: 5, tuitionUSD: 18000, salaryUSD: 115000, smartGain: 16, desc: '5-year intensive track • Medical & healthcare career' },
    { id: 'eng_4', name: 'Mechanical & Robotics Eng.', duration: 4, tuitionUSD: 7000, salaryUSD: 82000, smartGain: 13, desc: '4-year engineering track • Hardware & systems career' },
    { id: 'biz_3', name: 'Business & Product Analytics', duration: 3, tuitionUSD: 7000, salaryUSD: 74000, smartGain: 11, desc: '3-year fast-track degree • Strategy & product career' },
    { id: 'arch_5', name: 'Architecture & Urban Design', duration: 5, tuitionUSD: 18000, salaryUSD: 79000, smartGain: 12, desc: '5-year studio track • Spatial & city design career' },
    { id: 'trade_3', name: 'Applied Trades & Culinary Arts', duration: 3, tuitionUSD: 3500, salaryUSD: 58000, smartGain: 8, desc: '3-year hands-on diploma • Practical skilled work' }
];

