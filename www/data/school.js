// School activities, the function invite, and the semester paper.
// The year door does not open these. A term start does.

const SCHOOL_ACTIVITIES = [
    { id: 'football', name: 'Football', kind: 'sport', stat: 'fitness', day: 'Sports day', prize: 'the cup', ranks: ['Squad', 'Regular', 'Starter', 'Vice Captain', 'Captain'] },
    { id: 'basketball', name: 'Basketball', kind: 'sport', stat: 'fitness', day: 'Sports day', prize: 'the cup', ranks: ['Squad', 'Regular', 'Starter', 'Vice Captain', 'Captain'] },
    { id: 'track', name: 'Track', kind: 'sport', stat: 'fitness', day: 'Sports day', prize: 'the medal', ranks: ['Squad', 'Regular', 'Starter', 'Vice Captain', 'Captain'] },
    { id: 'swimming', name: 'Swimming', kind: 'sport', stat: 'fitness', day: 'Sports day', prize: 'the medal', ranks: ['Squad', 'Regular', 'Starter', 'Vice Captain', 'Captain'] },
    { id: 'drama', name: 'Drama', kind: 'art', stat: 'charm', day: 'Cultural day', prize: 'the show', ranks: ['Cast', 'Regular', 'Featured', 'Co-lead', 'Lead'] },
    { id: 'music', name: 'Music', kind: 'art', stat: 'charm', day: 'Cultural day', prize: 'the concert', ranks: ['Member', 'Regular', 'Featured', 'Co-lead', 'Lead'] },
    { id: 'dance', name: 'Dance', kind: 'art', stat: 'charm', day: 'Cultural day', prize: 'the night', ranks: ['Member', 'Regular', 'Featured', 'Co-lead', 'Lead'] },
    { id: 'art', name: 'Art', kind: 'art', stat: 'charm', day: 'Cultural day', prize: 'the exhibit', ranks: ['Member', 'Regular', 'Featured', 'Co-lead', 'Lead'] },
    { id: 'debate', name: 'Debate', kind: 'art', stat: 'knowledge', day: 'Cultural day', prize: 'the debate', ranks: ['Member', 'Speaker', 'Floor lead', 'Vice Chair', 'Chair'] }
];

const SCHOOL_QUESTIONS = [
    { stage: 'elementary', subject: 'Math', prompt: 'What is 2 + 2?', options: ['4', '5', '22'], answer: 0 },
    { stage: 'elementary', subject: 'Science', prompt: 'Which one is a living thing?', options: ['A tree', 'A rock', 'A spoon'], answer: 0 },
    { stage: 'elementary', subject: 'Geography', prompt: 'The sun rises in the…', options: ['East', 'West', 'Ground'], answer: 0 },
    { stage: 'elementary', subject: 'History', prompt: 'A calendar counts…', options: ['Days and years', 'Only shoes', 'The lunch menu'], answer: 0 },
    { stage: 'elementary', subject: 'Literature', prompt: 'A story has a…', options: ['Beginning and an end', 'Only a number', 'No words'], answer: 0 },
    { stage: 'elementary', subject: 'Art', prompt: 'A painting is made with…', options: ['Color', 'A stopwatch', 'A bus ticket'], answer: 0 },
    { stage: 'elementary', subject: 'General', prompt: 'How many days are in a week?', options: ['7', '10', '3'], answer: 0 },
    { stage: 'elementary', subject: 'Current', prompt: 'A news story is about something that…', options: ['Just happened', 'Is a made-up spell', 'Is your lunchbox'], answer: 0 },
    { stage: 'middle', subject: 'Math', prompt: 'What is 12 × 12?', options: ['144', '124', '112'], answer: 0 },
    { stage: 'middle', subject: 'Science', prompt: 'Water boils at…', options: ['100°C', '0°C', '50°C'], answer: 0 },
    { stage: 'middle', subject: 'Geography', prompt: 'A continent is…', options: ['A large land mass', 'A single street', 'A kind of cloud only'], answer: 0 },
    { stage: 'middle', subject: 'History', prompt: 'A primary source is…', options: ['From the time itself', 'A rumor three years later', 'A guess'], answer: 0 },
    { stage: 'middle', subject: 'Literature', prompt: 'A metaphor says one thing…', options: ['Is another, for the picture', 'Is a footnote', 'Is the page number'], answer: 0 },
    { stage: 'middle', subject: 'Art', prompt: 'A portrait is a picture of…', options: ['A person', 'Only the weather', 'A train timetable'], answer: 0 },
    { stage: 'middle', subject: 'General', prompt: 'How many minutes are in an hour?', options: ['60', '100', '24'], answer: 0 },
    { stage: 'middle', subject: 'Current', prompt: 'A headline should be…', options: ['What happened', 'A private insult', 'The answer key'], answer: 0 },
    { stage: 'high_school', subject: 'Math', prompt: 'The slope of a straight line is…', options: ['Rise over run', 'The y-intercept only', 'Always zero'], answer: 0 },
    { stage: 'high_school', subject: 'Science', prompt: 'Mitochondria are mainly for…', options: ['Releasing energy in the cell', 'Storing the cell’s shoes', 'Making the cell wall in animals'], answer: 0 },
    { stage: 'high_school', subject: 'Geography', prompt: 'A rain shadow is dry because…', options: ['A mountain took the rain on the other side', 'The map was printed wrong', 'Rivers refuse to flow downhill'], answer: 0 },
    { stage: 'high_school', subject: 'History', prompt: 'Corroborating a source means you…', options: ['Check it against another source', 'Believe the loudest account', 'Erase the date'], answer: 0 },
    { stage: 'high_school', subject: 'Literature', prompt: 'An unreliable narrator…', options: ['Cannot be taken at their word', 'Is the index of the book', 'Speaks only in stage directions'], answer: 0 },
    { stage: 'high_school', subject: 'Art', prompt: 'Negative space in a picture is…', options: ['The empty shape that still works', 'The signature only', 'A color that does not exist'], answer: 0 },
    { stage: 'high_school', subject: 'General', prompt: 'A leap year adds a day because…', options: ['The Earth’s orbit is not exactly 365 days', 'Clocks run faster in February', 'February is always shorter on purpose with no reason'], answer: 0 },
    { stage: 'high_school', subject: 'Current', prompt: 'A primary poll and an election differ because…', options: ['A poll samples. An election counts the vote.', 'They are the same thing', 'A poll is legally the result'], answer: 0 },
    { stage: 'college', subject: 'Math', prompt: 'A sample mean is a poor stand-in for the whole group when…', options: ['The sample is biased', 'You wrote the number down', 'The average has two digits'], answer: 0 },
    { stage: 'college', subject: 'Science', prompt: 'A control group exists so you can…', options: ['See what changed when you did not apply the treatment', 'Give everyone the treatment twice', 'Skip the measurement'], answer: 0 },
    { stage: 'college', subject: 'Geography', prompt: 'Urban sprawl raises the cost of services because…', options: ['The same roads and pipes have to reach farther', 'Cities ban maps', 'Density always lowers every cost'], answer: 0 },
    { stage: 'college', subject: 'History', prompt: 'Presentism is the mistake of…', options: ['Judging the past only by today’s standards', 'Citing a date', 'Reading more than one archive'], answer: 0 },
    { stage: 'college', subject: 'Literature', prompt: 'Close reading privileges…', options: ['The words on the page', 'The author’s grocery list', 'A summary you did not check'], answer: 0 },
    { stage: 'college', subject: 'Art', prompt: 'A critique is useful when it…', options: ['Points at a choice and what it does', 'Only says “I like it”', 'Scores the artist’s clothes'], answer: 0 },
    { stage: 'college', subject: 'General', prompt: 'Opportunity cost is…', options: ['What you give up by choosing this', 'The price tag alone', 'A refund'], answer: 0 },
    { stage: 'college', subject: 'Current', prompt: 'A conflict of interest should be…', options: ['Disclosed before the decision', 'Hidden if the work is good', 'Ignored once you are paid'], answer: 0 },
    { stage: 'grad', subject: 'Math', prompt: 'A result that is statistically significant can still be…', options: ['Too small to matter in practice', 'Proof you skipped the data', 'True for every person on earth'], answer: 0 },
    { stage: 'grad', subject: 'Science', prompt: 'The first threat to a study you are about to publish is…', options: ['A method that cannot be repeated', 'A short title', 'Using the library'], answer: 0 },
    { stage: 'grad', subject: 'History', prompt: 'A committee asks for the limit of your claim. You…', options: ['Say what the evidence does not reach', 'Widen it until it sounds important', 'Drop the sources'], answer: 0 },
    { stage: 'grad', subject: 'General', prompt: 'Funding that shapes the conclusion should be…', options: ['Named, and the design kept honest', 'Spent before anyone reads the brief', 'Treated as a private favor'], answer: 0 }
];

function schoolActivity(id) {
    return SCHOOL_ACTIVITIES.find(row => row.id === id) || null;
}

function schoolPaperStage(s = state) {
    const name = `${(s && s.courseName) || ''} ${(s && s.schoolTier) || ''}`;
    if (/master|phd|doctorate/i.test(name)) return 'grad';
    if (s && s.schoolStage === 'higher_ed') return 'college';
    if (s && s.schoolStage === 'high_school') return 'high_school';
    if (s && s.schoolStage === 'middle') return 'middle';
    return 'elementary';
}

function schoolFunctionAgreeChance(rel) {
    const bond = clamp(Math.round(Number(rel) || 0), 0, 100);
    if (bond >= 40) return clamp(Math.round(62 + (bond - 40) * 0.55), 62, 94);
    return clamp(Math.round(10 + bond * 0.7), 8, 38);
}

function schoolWinChance(s = state) {
    const life = s.schoolLife || {};
    const act = schoolActivity(life.activityId);
    if (!act) return 0;
    const stat = typeof sheetValue === 'function' ? sheetValue(s, act.stat) : 50;
    const practice = life.practiceYear === s.age ? (life.practice || 0) : 0;
    return clamp(Math.round(22 + Math.min(practice, 4) * 9 + (life.streak || 0) * 7 + (life.rank || 0) * 6 + (stat - 45) * 0.35), 8, 88);
}

function schoolExamSwing(s = state) {
    const stage = schoolPaperStage(s);
    if (stage === 'grad') return 0.65;
    if (stage === 'college') return 0.5;
    if (stage === 'high_school') return 0.45;
    if (stage === 'middle') return 0.3;
    return 0.18;
}

function schoolRankBar(life, stat) {
    const years = life.years || 0;
    const streak = life.streak || 0;
    const practice = Math.min(life.practice || 0, 4);
    return years * 16 + streak * 14 + practice * 6 + Math.round((stat - 40) * 0.25);
}

const SCHOOL_RANK_NEED = [0, 32, 58, 88, 120];
const SCHOOL_RANK_YEARS = [0, 1, 1, 2, 3];

// One festival a year, shown in the term that fits it. 0 sem 1, 1 sem 2, 2 sem 3, 3 summer.
const SCHOOL_FESTIVALS = {
    USA: [
        { id: 'july4', name: 'Fourth of July', term: 0, line: 'Cookout, cousins, and the evening in the street.' },
        { id: 'halloween', name: 'Halloween', term: 1, line: 'The block is out. Family expects you in the crowd.' },
        { id: 'thanksgiving', name: 'Thanksgiving', term: 2, line: 'The long table. Aunts, uncles, and the cousins you only see here.' },
        { id: 'christmas', name: 'Christmas', term: 3, line: 'The break starts at someone else’s house.' },
        { id: 'easter', name: 'Easter', term: 2, line: 'A morning with the family and a loud lunch after.' },
        { id: 'juneteenth', name: 'Juneteenth', term: 0, line: 'A neighborhood gathering. Relatives want you there.' },
        { id: 'diwali_us', name: 'Diwali', term: 1, line: 'Lights at a relative’s place. You are expected.' },
        { id: 'lunar_us', name: 'Lunar New Year', term: 1, line: 'A family meal and red envelopes for the kids.' }
    ],
    India: [
        { id: 'independence', name: 'Independence Day', term: 0, line: 'The house is up early. Family will be in the street.' },
        { id: 'diwali', name: 'Diwali', term: 1, line: 'The whole family under one roof for the lights.' },
        { id: 'eid', name: 'Eid', term: 1, line: 'Prayers, then every uncle’s house in turn.' },
        { id: 'holi', name: 'Holi', term: 2, line: 'Color in the courtyard. Cousins do not stay clean.' },
        { id: 'christmas_in', name: 'Christmas', term: 3, line: 'Cake, lights, and the relatives who always come.' },
        { id: 'onam', name: 'Onam', term: 0, line: 'A long sadhya. The cousins compare how much they ate.' },
        { id: 'pongal', name: 'Pongal', term: 1, line: 'The harvest meal. Grandparents run the kitchen.' },
        { id: 'vaisakhi', name: 'Vaisakhi', term: 2, line: 'A family gathering and more food than the table holds.' }
    ],
    UK: [
        { id: 'carnival', name: 'Notting Hill Carnival', term: 0, line: 'The city is loud. Family goes if someone will walk with them.' },
        { id: 'bonfire', name: 'Bonfire Night', term: 1, line: 'A fire, a field, and the cousins in every direction.' },
        { id: 'diwali_uk', name: 'Diwali', term: 1, line: 'Lights at a relative’s house.' },
        { id: 'eid_uk', name: 'Eid', term: 1, line: 'The family rotates houses until evening.' },
        { id: 'easter_uk', name: 'Easter', term: 2, line: 'Lunch that runs long. Someone always brings a cousin.' },
        { id: 'mayday', name: 'May Day', term: 2, line: 'A day off and a family walk that becomes a meal.' },
        { id: 'christmas_uk', name: 'Christmas', term: 3, line: 'Crackers, too many people, someone’s spare room.' },
        { id: 'hogmanay', name: 'Hogmanay', term: 3, line: 'New Year with whoever drew the short straw to host.' }
    ],
    Dubai: [
        { id: 'iftar', name: 'Ramadan iftar', term: 0, line: 'The fast opens at a full table. You are seated with the cousins.' },
        { id: 'eid_fitr', name: 'Eid al-Fitr', term: 1, line: 'New clothes, every relative’s majlis, and too many sweets.' },
        { id: 'diwali_ae', name: 'Diwali', term: 1, line: 'A relative’s flat is full of lights and people from home.' },
        { id: 'eid_adha', name: 'Eid al-Adha', term: 2, line: 'A long family day. The cousins stay over.' },
        { id: 'nowruz', name: 'Nowruz', term: 2, line: 'A new-year table and the relatives who keep the old calendar.' },
        { id: 'national_ae', name: 'UAE National Day', term: 3, line: 'Flags, a family outing, and the city dressed up.' },
        { id: 'christmas_ae', name: 'Christmas', term: 3, line: 'The malls are bright. Family dinner is still at home.' }
    ],
    Canada: [
        { id: 'canada_day', name: 'Canada Day', term: 0, line: 'A park, a blanket, and more cousins than chairs.' },
        { id: 'indigenous_day', name: 'National Indigenous Peoples Day', term: 0, line: 'The family goes to the community gathering and stays for the food.' },
        { id: 'lunar_ca', name: 'Lunar New Year', term: 1, line: 'A relative’s table. You are introduced to everyone twice.' },
        { id: 'diwali_ca', name: 'Diwali', term: 1, line: 'Lights in a cold month. The cousins still set off what they can.' },
        { id: 'victoria', name: 'Victoria Day', term: 2, line: 'The first long weekend the family treats as summer.' },
        { id: 'thanksgiving_ca', name: 'Thanksgiving', term: 2, line: 'October, a turkey, and the drive to someone’s house.' },
        { id: 'easter_ca', name: 'Easter', term: 2, line: 'Church or no church, lunch is not optional.' },
        { id: 'christmas_ca', name: 'Christmas', term: 3, line: 'Snow, a spare mattress, and the relatives who fly in.' }
    ],
    Germany: [
        { id: 'unity', name: 'Day of German Unity', term: 0, line: 'A day off. The family makes a plan and then changes it.' },
        { id: 'oktoberfest', name: 'Oktoberfest', term: 0, line: 'The city is in tents. Family goes for the afternoon, not the night.' },
        { id: 'nikolaus', name: 'Nikolaustag', term: 1, line: 'Shoes by the door. The younger cousins still believe it.' },
        { id: 'karneval', name: 'Karneval', term: 1, line: 'Costumes. An uncle will overdo it.' },
        { id: 'easter_de', name: 'Easter', term: 2, line: 'A walk, then a table that does not end.' },
        { id: 'may_de', name: 'Tag der Arbeit', term: 2, line: 'A holiday the family spends outside if the weather allows.' },
        { id: 'weihnachten', name: 'Weihnachten', term: 3, line: 'Christmas Eve is the one that matters. Everyone is there.' },
        { id: 'silvester', name: 'Silvester', term: 3, line: 'New Year from a relative’s window.' }
    ],
    Japan: [
        { id: 'obon', name: 'Obon', term: 0, line: 'The family goes home. Graves, a meal, and the cousins in one room.' },
        { id: 'tanabata', name: 'Tanabata', term: 0, line: 'Wishes on paper. The younger ones take it seriously.' },
        { id: 'setsubun', name: 'Setsubun', term: 1, line: 'Beans, a doorway, and a grandparent throwing too hard.' },
        { id: 'culture_day', name: 'Culture Day', term: 1, line: 'A quiet national holiday. Someone still calls a family lunch.' },
        { id: 'hanami', name: 'Hanami', term: 2, line: 'A blue tarp under the trees. Cousins arrive with too much food.' },
        { id: 'golden_week', name: 'Golden Week', term: 2, line: 'Days off in a row. The family actually travels, or argues about it.' },
        { id: 'shogatsu', name: 'Shogatsu', term: 3, line: 'New Year at the family house. Osechi and a long visit.' },
        { id: 'christmas_jp', name: 'Christmas', term: 3, line: 'Not a day off for everyone. The family still eats together.' }
    ],
    Australia: [
        { id: 'naidoc', name: 'NAIDOC Week', term: 0, line: 'The family goes to the community day and stays through the afternoon.' },
        { id: 'kings_bday', name: "King's Birthday", term: 0, line: 'A long weekend. Someone suggests the beach and means the whole family.' },
        { id: 'australia_day', name: 'Australia Day', term: 1, line: 'A barbecue. Cousins in the yard, an aunt in charge of the tongs.' },
        { id: 'lunar_au', name: 'Lunar New Year', term: 1, line: 'A relative hosts. You will be fed more than once.' },
        { id: 'diwali_au', name: 'Diwali', term: 1, line: 'Lights and a house full of people who flew in or drove.' },
        { id: 'anzac', name: 'ANZAC Day', term: 2, line: 'A dawn service with the family, then a quiet breakfast.' },
        { id: 'easter_au', name: 'Easter', term: 2, line: 'A long weekend and a table that includes whoever is in town.' },
        { id: 'christmas_au', name: 'Christmas', term: 3, line: 'Christmas is hot. Lunch is outside. The cousins swim.' }
    ]
};

function schoolFestivalsFor(s = state) {
    const key = (s && s.country) || 'USA';
    return SCHOOL_FESTIVALS[key] || SCHOOL_FESTIVALS.USA;
}

function schoolParentProfile(s = state) {
    const tree = s && s.familyTree;
    if (!tree || !tree.mom || !tree.dad) return null;
    if (typeof ensureNpcGenerosityAndWealth === 'function') {
        ensureNpcGenerosityAndWealth(tree.mom, s);
        ensureNpcGenerosityAndWealth(tree.dad, s);
    }
    const bond = ((tree.mom.rel || 50) + (tree.dad.rel || 50)) / 2;
    const generosity = ((tree.mom.generosity || 50) + (tree.dad.generosity || 50)) / 2;
    const tier = tree.tier || 'working';
    const smart = tier === 'elite' ? 78 : tier === 'upper' ? 64 : 46;
    const happy = clamp(Math.round(bond * 0.65 + 18), 0, 100);
    const score = generosity * 0.34 + bond * 0.34 + smart * 0.16 + happy * 0.16;
    return { bond, generosity, smart, happy, score, tier };
}

function schoolParentPurse(s = state) {
    const tree = s && s.familyTree;
    const income = (tree && tree.parentsIncomeUSD) || 0;
    const mult = (s && s.costMult) || 1;
    const savings = Math.round(((tree && tree.parentsSavingsUSD) || 0) * (mult > 1.5 ? mult : 1));
    const kids = 1 + ((tree && tree.siblings) || []).length + ((s && s.children) || []).length;
    const tier = (tree && tree.tier) || 'working';
    const lifestyle = tier === 'elite' ? 'high' : tier === 'upper' ? 'comfortable' : 'modest';
    let annualRent = 0;
    let living = 0;
    if (typeof housingBill === 'function') {
        const bill = housingBill(Object.assign({}, s, { movedOut: false, housingLifestyle: lifestyle }), lifestyle);
        annualRent = bill.annualRent || 0;
        living = bill.living || 0;
    }
    const burden = annualRent + Math.round(living * (1 + 0.15 * Math.max(0, kids - 1)));
    const leftover = income - burden;
    const cushion = leftover + Math.round(savings * 0.1);
    return { income, savings, kids, annualRent, living, burden, leftover, cushion, lifestyle };
}

function schoolVacationPlan(s = state) {
    const profile = schoolParentProfile(s);
    const purse = schoolParentPurse(s);
    if (!profile || purse.income <= 0) {
        return { offer: false, chance: 0, kind: null, reason: 'The family books are not there.', profile, purse };
    }
    const localCost = purse.income * 0.035;
    const domesticCost = purse.income * 0.09;
    const intlCost = purse.income * 0.2;
    const moneyScore = clamp(purse.cushion / (purse.income * 0.12), 0, 2.2);
    let chance = 16 + moneyScore * 24 + (profile.score - 50) * 0.55 - Math.max(0, purse.kids - 2) * 5;
    if (purse.leftover < 0) chance -= 22;
    if (purse.cushion < localCost) chance = Math.min(chance, 8);
    chance = clamp(Math.round(chance), 4, 90);
    let kind = null;
    if (purse.cushion >= intlCost && profile.score >= 58) kind = 'international';
    else if (purse.cushion >= domesticCost) kind = 'domestic';
    else if (purse.cushion >= localCost) kind = 'local';
    const ask = clamp(Math.round(chance * 0.9 + (profile.bond - 50) * 0.25 + (profile.generosity - 50) * 0.2), 8, 82);
    const reason = kind
        ? `${kind} fits what is left after rent, living, and ${purse.kids} kids.`
        : 'After rent, living, and the kids, a trip does not fit.';
    return { offer: !!kind, chance, kind, ask, reason, profile, purse, localCost, domesticCost, intlCost };
}

// School seats. Public is free on the card. The sticker under it is $1,000 a month
// in US dollars, then the country's cost. Private is 2.5 times that sticker.
// Prep is 5 times private. A year of school is not billed here. The household
// has to be able to cover the month from salary after tax, rent, lifestyle, and the kids.

function schoolLocal(usd, s) {
    if (typeof wageScale === 'function') return Math.round((usd || 0) * wageScale(s || state));
    const mult = (s && s.costMult) || 1;
    return Math.round((usd || 0) * mult);
}

function schoolFees(s) {
    const publicMonthly = schoolLocal(1000, s);
    const privateMonthly = Math.round(publicMonthly * 2.5);
    const prepMonthly = privateMonthly * 5;
    return { publicMonthly, privateMonthly, prepMonthly };
}

function schoolHouseholdMonth(s) {
    const tree = s && s.familyTree;
    const income = (tree && tree.parentsIncomeUSD) || 0;
    const tier = (tree && tree.tier) || 'working';
    const lifestyle = tier === 'elite' ? 'high' : tier === 'upper' ? 'comfortable' : 'modest';
    const kids = 1 + ((tree && tree.siblings) || []).length + ((s && s.children) || []).length;
    const taxAnnual = typeof incomeTaxBill === 'function'
        ? incomeTaxBill(s.country, s.city, income).total
        : Math.round(income * 0.15);
    let rent = 0;
    let living = 0;
    if (typeof housingBill === 'function') {
        const bill = housingBill(Object.assign({}, s, { movedOut: false }), lifestyle);
        rent = bill.monthly || 0;
        living = bill.livingMonthly || 0;
    }
    const kidBill = Math.round(living * 0.25 * kids);
    const tax = Math.round(taxAnnual / 12);
    const incomeMonth = Math.round(income / 12);
    const obligations = tax + rent + living + kidBill;
    return {
        income,
        incomeMonth,
        tax,
        rent,
        living,
        kids,
        kidBill,
        obligations,
        leftover: incomeMonth - obligations,
        lifestyle
    };
}

function schoolUnit(text) {
    let h = 2166136261;
    const str = String(text || '');
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return (h >>> 0) / 4294967296;
}

function schoolParentRecord(s) {
    const tree = (s && s.familyTree) || {};
    const tier = tree.tier || 'working';
    const cut = tier === 'elite' ? 0.7 : tier === 'upper' ? 0.32 : 0.07;
    const alum = (person, slot) => {
        if (!person) return false;
        return schoolUnit(`${person.name}|${slot}|${tree.momJob}|${tree.dadJob}|${tier}`) < cut;
    };
    const mom = alum(tree.mom, 'mom');
    const dad = alum(tree.dad, 'dad');
    return { mom, dad, any: mom || dad, cut };
}

function schoolJobBook(s) {
    const tree = (s && s.familyTree) || {};
    const book = (typeof COUNTRY_DATA !== 'undefined' && (COUNTRY_DATA[s.country] || COUNTRY_DATA.USA)) || { parentJobs: {} };
    const find = (title) => {
        const tiers = ['elite', 'upper', 'working'];
        for (let i = 0; i < tiers.length; i++) {
            const rows = book.parentJobs[tiers[i]] || [];
            for (let j = 0; j < rows.length; j++) {
                if (rows[j].title === title) return { title, tier: tiers[i], income: rows[j].income };
            }
        }
        return { title: title || '', tier: 'working', income: 0 };
    };
    const mom = find(tree.momJob);
    const dad = find(tree.dadJob);
    return {
        mom,
        dad,
        highPay: mom.tier !== 'working' || dad.tier !== 'working',
        elitePay: mom.tier === 'elite' || dad.tier === 'elite'
    };
}

function schoolKnowledge(s) {
    if (typeof sheetValue === 'function') return sheetValue(s, 'knowledge');
    return (s && s.stats && s.stats.smart) || 0;
}

function schoolTalent(s) {
    const fitness = typeof sheetValue === 'function' ? sheetValue(s, 'fitness') : ((s && s.stats && s.stats.athletic) || 0);
    const charm = typeof sheetValue === 'function' ? sheetValue(s, 'charm') : 0;
    const life = (s && s.schoolLife) || {};
    const act = typeof schoolActivity === 'function' ? schoolActivity(life.activityId) : null;
    const rank = life.rank || 0;
    const sport = (act && act.kind === 'sport' && rank >= 2) || fitness >= 76;
    const art = (act && act.kind === 'art' && rank >= 2) || charm >= 76;
    const gpa = Number(s && s.gpa);
    const knowledge = schoolKnowledge(s);
    return {
        fitness,
        charm,
        sport,
        art,
        excel: sport || art,
        grades: (Number.isFinite(gpa) ? gpa : 0) >= 3,
        gpa: Number.isFinite(gpa) ? gpa : 0,
        knowledge
    };
}

function schoolPrestige(s) {
    const profile = schoolParentProfile(s);
    if (!profile) return { score: 0, warm: false, cares: false };
    const tierWeight = profile.tier === 'elite' ? 62 : profile.tier === 'upper' ? 36 : 12;
    const cold = Math.max(0, 58 - profile.happy);
    const score = Math.round(tierWeight + profile.generosity * 0.2 + cold * 0.35);
    const warm = profile.happy >= 55 && profile.generosity >= 55;
    return { score, warm, cares: score >= 60, profile };
}

function schoolAdmission(s) {
    const fees = schoolFees(s);
    const home = schoolHouseholdMonth(s);
    const jobs = schoolJobBook(s);
    const schools = schoolParentRecord(s);
    const talent = schoolTalent(s);
    const prestige = schoolPrestige(s);
    const privateAfford = home.leftover >= fees.privateMonthly;
    const prepAfford = home.leftover >= fees.prepMonthly;
    const prepSmart = talent.knowledge >= 45;
    const prepSeat = prepAfford && schools.any && jobs.highPay && prepSmart;
    const prepScholarship = talent.excel && talent.knowledge >= 50 && talent.grades;
    const privateScholarship = talent.knowledge >= 60;
    const bribe = prepAfford && jobs.elitePay && prestige.cares && !prepSeat;
    return {
        fees,
        home,
        jobs,
        schools,
        talent,
        prestige,
        privateAfford,
        prepAfford,
        prepSmart,
        prepSeat,
        prepScholarship,
        privateScholarship,
        bribe,
        plan: schoolParentPlan(prestige, jobs, schools, prepAfford, privateAfford)
    };
}

function schoolParentPlan(prestige, jobs, schools, prepAfford, privateAfford) {
    if (prestige.cares && (jobs.elitePay || schools.any) && (prepAfford || privateAfford)) return 'climb';
    if (jobs.highPay && privateAfford && prestige.score >= 40) return 'private';
    return 'public';
}

function schoolMerit(s, targetStage) {
    const talent = schoolTalent(s);
    const life = (s && s.schoolLife) || {};
    const act = schoolActivity(life.activityId);
    const rank = life.rank || 0;
    const actStat = act && typeof sheetValue === 'function' ? sheetValue(s, act.stat) : 0;
    const elementary = targetStage === 'elementary';
    let privateScholarship = false;
    let prepScholarship = false;
    if (elementary) {
        privateScholarship = talent.knowledge >= 60;
        prepScholarship = talent.knowledge >= 50 && (talent.fitness >= 76 || talent.charm >= 76);
    } else {
        privateScholarship = talent.gpa >= 3.2 && ((rank >= 2 && actStat >= 60) || talent.knowledge >= 55);
        prepScholarship = talent.gpa >= 3.5 && rank >= 3 && actStat >= 68;
    }
    return Object.assign({}, talent, { rank, actStat, act, privateScholarship, prepScholarship });
}

function schoolWillChance(s, scholarship, band) {
    const profile = schoolParentProfile(s);
    if (!profile) return 10;
    const low = band === 'low';
    const base = low ? 8 : 18;
    const lift = scholarship ? (low ? 10 : 12) : 0;
    return clamp(
        Math.round(base + profile.generosity * (low ? 0.15 : 0.3) + (profile.bond - 50) * (low ? 0.1 : 0.2) + lift),
        low ? 6 : 10,
        low ? 40 : 70
    );
}

function schoolBribeChance(s, school, gate) {
    const g = gate || schoolAdmission(s);
    const profile = g.prestige.profile || schoolParentProfile(s);
    const fee = school === 'prep' ? g.fees.prepMonthly : g.fees.privateMonthly;
    const slack = fee > 0 ? Math.max(0, Math.min(3, g.home.leftover / fee)) : 0;
    const bond = profile ? profile.bond : 50;
    const prep = school === 'prep';
    return clamp(Math.round((prep ? 28 : 40) + (g.prestige.score - 60) * 0.7 + (bond - 50) * 0.15 + slack * 8), prep ? 18 : 28, prep ? 74 : 84);
}

function schoolPromote(life, act, practiced, stat) {
    const bar = schoolRankBar(life, stat);
    let steps = 0;
    while (steps < 2) {
        const next = (life.rank || 0) + 1;
        if (next >= act.ranks.length) break;
        const need = SCHOOL_RANK_NEED[next];
        const yearNeed = SCHOOL_RANK_YEARS[next];
        if (!(practiced && (life.years || 0) >= yearNeed && bar >= need)) break;
        life.rank = next;
        steps += 1;
    }
    const rank = life.rank || 0;
    const next = rank + 1;
    let line;
    if (steps > 0) line = `${act.name}: you are ${act.ranks[rank]} now. The bar was ${bar}.`;
    else if (next < act.ranks.length) {
        const need = SCHOOL_RANK_NEED[next];
        const yearNeed = SCHOOL_RANK_YEARS[next];
        line = `${act.name}: still ${act.ranks[rank]}. Bar ${bar}. ${act.ranks[next]} wants ${yearNeed} year${yearNeed === 1 ? '' : 's'} and ${need}, plus practice.`;
    } else line = `${act.name}: ${act.ranks[rank]} holds. There is no rung above it at this school.`;
    return { bar, rank, steps, line };
}

function schoolActivityProgress(s) {
    const life = (s && s.schoolLife) || {};
    const act = schoolActivity(life.activityId);
    if (!act) return null;
    const stat = typeof sheetValue === 'function' ? sheetValue(s, act.stat) : 50;
    const bar = schoolRankBar(life, stat);
    const rank = life.rank || 0;
    const next = rank + 1;
    const top = next >= act.ranks.length;
    const need = top ? (SCHOOL_RANK_NEED[rank] || 1) : SCHOOL_RANK_NEED[next];
    const pct = top ? 100 : Math.max(6, Math.min(100, Math.round((bar / Math.max(need, 1)) * 100)));
    return { name: act.name, title: act.ranks[rank] || act.ranks[0], next: top ? 'Top of the ladder' : act.ranks[next], pct };
}

function schoolRememberSport(s) {
    const life = (s && s.schoolLife) || {};
    const act = schoolActivity(life.activityId);
    if (!act || act.kind !== 'sport') return;
    s.schoolSport = { rank: life.rank || 0, label: act.ranks[life.rank || 0] || act.ranks[0] };
}

function schoolSportPull(s) {
    const life = (s && s.schoolLife) || {};
    const act = schoolActivity(life.activityId);
    const saved = act && act.kind === 'sport'
        ? { rank: life.rank || 0, label: act.ranks[life.rank || 0] || '' }
        : (s && s.schoolSport);
    if (!saved) return { bonus: 0, label: '' };
    if (saved.rank >= 4) return { bonus: 18, label: saved.label };
    if (saved.rank >= 3) return { bonus: 10, label: saved.label };
    return { bonus: 0, label: saved.label || '' };
}

function schoolResolvePick(s, targetStage, clicked, rng) {
    const roll = typeof rng === 'function' ? rng : Math.random;
    const gate = schoolAdmission(s);
    const merit = schoolMerit(s, targetStage);
    const steps = [];
    let landed = 'public';
    let how = 'public-ok';
    const honest = (school) => {
        if (school === 'prep') {
            if (merit.prepScholarship) return 'scholarship-prep';
            if (gate.prepAfford && gate.schools.any && gate.jobs.highPay && merit.knowledge >= 45) return 'paid-prep';
            return null;
        }
        if (merit.privateScholarship) return 'scholarship-private';
        if (gate.privateAfford) return 'paid-private';
        return null;
    };
    const buy = (school) => {
        const afford = school === 'prep' ? gate.prepAfford : gate.privateAfford;
        if (!afford) return false;
        return roll() * 100 < schoolBribeChance(s, school, gate);
    };
    if (gate.plan === 'climb') {
        const prepHow = honest('prep');
        if (prepHow) {
            landed = 'prep';
            how = prepHow;
        } else {
            steps.push('step-prep-miss');
            const privHow = honest('private');
            if (privHow) {
                landed = 'private';
                how = privHow;
            } else {
                steps.push('step-private-miss');
                if (gate.prepAfford && buy('prep')) {
                    landed = 'prep';
                    how = gate.prestige.warm ? 'bribe-prep-warm' : 'bribe-prep-cold';
                } else {
                    if (gate.prepAfford) steps.push('step-bribe-prep-miss');
                    if (gate.privateAfford && buy('private')) {
                        landed = 'private';
                        how = 'bribe-private';
                    } else {
                        if (gate.privateAfford) steps.push('step-bribe-private-miss');
                        landed = 'public';
                        how = gate.privateAfford ? 'cascade-fail' : 'prep-only-fail';
                    }
                }
            }
        }
    } else if (gate.plan === 'private') {
        if (clicked === 'prep') {
            const prepHow = honest('prep');
            if (prepHow && roll() * 100 < schoolWillChance(s, !!merit.prepScholarship, 'low')) {
                landed = 'prep';
                how = prepHow;
            } else {
                steps.push('step-prep-miss');
                const privHow = honest('private');
                if (privHow) {
                    landed = 'private';
                    how = privHow;
                } else {
                    landed = 'public';
                    how = 'broke-private';
                }
            }
        } else {
            const privHow = honest('private');
            if (privHow) {
                landed = 'private';
                how = privHow;
            } else {
                landed = 'public';
                how = 'broke-private';
            }
        }
    } else if (clicked === 'public') {
        landed = 'public';
        how = 'public-ok';
    } else {
        const askHow = honest(clicked);
        const scholarship = clicked === 'prep' ? merit.prepScholarship : merit.privateScholarship;
        const afford = clicked === 'prep' ? gate.prepAfford : gate.privateAfford;
        if (askHow && roll() * 100 < schoolWillChance(s, !!scholarship, 'high')) {
            landed = clicked;
            how = askHow;
        } else if (!askHow && !afford) {
            landed = 'public';
            how = clicked === 'prep' ? 'broke-prep' : 'broke-private';
        } else if (!askHow && clicked === 'prep') {
            landed = 'public';
            how = 'background-prep';
        } else {
            landed = 'public';
            how = 'refuse-private';
        }
    }
    let scene = how;
    if (clicked === 'public' && landed === 'prep') scene = 'hijack-prep';
    else if (clicked === 'public' && landed === 'private') scene = 'hijack-private';
    const names = { public: 'public school', private: 'private school', prep: 'prep' };
    const note = clicked !== landed && scene === how
        ? `You asked for ${names[clicked] || clicked}. They chose ${names[landed] || landed}.`
        : '';
    return { landed, how, scene, steps, note, plan: gate.plan, clicked };
}
