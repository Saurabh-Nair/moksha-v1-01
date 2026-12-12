const EARLY_ERA_DILEMMAS = {
    4: {
        title: 'The Shared Toy',
        prompt: 'At Age 4, a younger child grabs your favorite toy while you are playing with it. How do you respond?',
        choices: [
            { label: 'Share & take turns', sub: '+6 Happy • +4 Smart', stats: { happy: 6, smart: 4 }, log: 'Age 4 (Early Era): Chose to share your favorite toy and take turns.' },
            { label: 'Keep it & explain you were first', sub: '+4 Smart • -2 Happy', stats: { smart: 4, happy: -2 }, log: 'Age 4 (Early Era): Held onto your toy and stood your ground.' },
            { label: 'Toss it away so no one has it', sub: '+4 Happy • -5 Smart • -3 Health', stats: { happy: 4, smart: -5, health: -3 }, log: 'Age 4 (Early Era): Reacted impulsively over a toy during play.' }
        ]
    },
    5: {
        title: 'The Broken Vase',
        prompt: 'At Age 5, a decorative item breaks near you while nobody else is looking. What do you do?',
        choices: [
            { label: 'Own up to it right away', sub: '+6 Smart • +3 Happy', stats: { smart: 6, happy: 3 }, log: 'Age 5 (Early Era): Owned up honestly after a household mishap.' },
            { label: 'Stay quiet and blame a sibling or pet', sub: '+3 Happy • -4 Smart', stats: { happy: 3, smart: -4 }, log: 'Age 5 (Early Era): Kept quiet and dodged blame at Age 5.' },
            { label: 'Try to sweep & hide the pieces', sub: '+5 Smart • -3 Happy', stats: { smart: 5, happy: -3 }, log: 'Age 5 (Early Era): Tried to cover up a mishap on your own.' }
        ]
    },
    6: {
        title: 'Left Out at Recess',
        prompt: 'At Age 6, a quiet classmate is sitting alone while everyone else pairs up. What is your move?',
        choices: [
            { label: 'Invite them to join your game', sub: '+7 Happy • +4 Smart', stats: { happy: 7, smart: 4 }, log: 'Age 6 (Early Era): Invited a lonely classmate into your game.' },
            { label: 'Stick with your main group', sub: '+4 Happy • +2 Smart', stats: { happy: 4, smart: 2 }, log: 'Age 6 (Early Era): Stuck close with your regular play group.' },
            { label: 'Tease them for being alone', sub: '-6 Happy • -4 Smart', stats: { happy: -6, smart: -4 }, log: 'Age 6 (Early Era): Teased a quiet classmate instead of reaching out.' }
        ]
    },
    7: {
        title: 'Found Pocket Money',
        prompt: 'At Age 7, you spot loose coins/bills on the floor near a shop counter. How do you handle it?',
        choices: [
            { label: 'Hand it to the adult or clerk', sub: '+7 Smart • +4 Happy', stats: { smart: 7, happy: 4 }, log: 'Age 7 (Early Era): Turned in found money to a responsible adult.' },
            { label: 'Keep it for a treat later', sub: '+6 Happy • -3 Smart', stats: { happy: 6, smart: -3 }, log: 'Age 7 (Early Era): Pocketed found money for a future treat.' },
            { label: 'Split it with a friend', sub: '+5 Happy • +3 Smart', stats: { happy: 5, smart: 3 }, log: 'Age 7 (Early Era): Split found money with a friend.' }
        ]
    }
};

// course: mild (passes on its own), chronic (lingers, small yearly cost), serious (doctor matters, can kill).
const DISEASE_CATALOG = [
    { id: 'fever', name: 'Fever', course: 'mild', category: 'minor', annualDamage: 3, minAge: 1, weight: 8, specialistName: 'Clinic Physician', treatCostUSD: 40, cureChance: 0.98 },
    { id: 'cold', name: 'Common Cold', course: 'mild', category: 'minor', annualDamage: 2, minAge: 1, weight: 8, specialistName: 'Clinic Physician', treatCostUSD: 30, cureChance: 0.99 },
    { id: 'stomach', name: 'Stomach Bug', course: 'mild', category: 'minor', annualDamage: 3, minAge: 1, weight: 6, specialistName: 'Clinic Physician', treatCostUSD: 35, cureChance: 0.98 },
    { id: 'asthma', name: 'Chronic Bronchial Asthma', course: 'chronic', category: 'major', annualDamage: 2, minAge: 8, weight: 3, specialistName: 'Dr. Priya Nair (Pulmonologist)', treatCostUSD: 340, cureChance: 0.85 },
    { id: 'diabetes', name: 'Metabolic Syndrome', course: 'chronic', category: 'major', annualDamage: 3, minAge: 25, weight: 2, specialistName: 'Dr. Kenji Sato (Endocrinologist)', treatCostUSD: 380, cureChance: 0.75 },
    { id: 'disc_hernia', name: 'Lumbar Disc Herniation', course: 'chronic', category: 'major', annualDamage: 2, minAge: 30, weight: 2, specialistName: 'Dr. Hannah Brooks (Orthopedist)', treatCostUSD: 360, cureChance: 0.82 },
    { id: 'arrhythmia', name: 'Cardiac Arrhythmia', course: 'chronic', category: 'major', annualDamage: 3, minAge: 40, weight: 2, specialistName: 'Dr. Victor Sterling (Cardiologist)', treatCostUSD: 420, cureChance: 0.78 },
    { id: 'lymphoma', name: 'Lymphoma', course: 'serious', category: 'lethal', annualDamage: 7, minAge: 35, weight: 1, specialistName: 'Dr. Marcus Vance (Oncologist)', treatCostUSD: 1450, cureChance: 0.35 },
    { id: 'coronary_occ', name: 'Coronary Artery Disease', course: 'serious', category: 'lethal', annualDamage: 8, minAge: 45, weight: 1, specialistName: 'Dr. Victor Sterling (Cardiothoracic Surgeon)', treatCostUSD: 1650, cureChance: 0.32 },
    { id: 'neuro_deg', name: 'Neurodegenerative Disorder', course: 'serious', category: 'lethal', annualDamage: 6, minAge: 55, weight: 1, specialistName: 'Dr. Clara Chen (Neurologist)', treatCostUSD: 1550, cureChance: 0.28 }
];
