// Semester cards for school. The year door is untouched.
// Sem 1 of a new school: pick an activity, then a rival or a fleeting crush.
// Sem 2: the annual function. Sem 3: the day, then the paper.
// Summer: the grade, then a rank if the bar and the years are there.

function schoolBusy() {
    return typeof yearPromptBusy === 'function' ? yearPromptBusy() : false;
}

function schoolEnsure(s = state) {
    if (!s.schoolLife) s.schoolLife = {};
    return s.schoolLife;
}

function schoolResetStage(s = state) {
    const life = schoolEnsure(s);
    if (life.stage === s.schoolStage) return life;
    if (typeof schoolRememberSport === 'function') schoolRememberSport(s);
    life.stage = s.schoolStage;
    life.activityId = null;
    life.rank = 0;
    life.years = 0;
    life.streak = 0;
    life.practice = 0;
    life.practiceYear = null;
    life.shown = '';
    life.pending = null;
    return life;
}

function schoolTermKey(s, kind, term) {
    const at = term == null ? (s.termIndex || 0) : term;
    return `${s.schoolStage}:${s.age}:${at}:${kind || ''}`;
}

function schoolStudents(s = state) {
    if (typeof ensureClassmatesRoster === 'function') return ensureClassmatesRoster(s);
    return (s.schoolRoster && s.schoolRoster.students) || [];
}

function schoolBestFriend(s = state) {
    const friends = (s.friends || []).filter(person => (person.rel || 0) >= 65);
    friends.sort((a, b) => (b.rel || 0) - (a.rel || 0));
    return friends[0] || null;
}

function schoolAskTarget(s = state) {
    if ((s.age || 0) < 13) return null;
    const pool = schoolStudents(s).filter(person => {
        if (s.partner && person.id === s.partner.id) return false;
        if ((person.age || 0) < 13) return false;
        if (typeof loveOrientationAllows === 'function' && !loveOrientationAllows(person, s)) return false;
        return true;
    });
    pool.sort((a, b) => (b.rel || 0) - (a.rel || 0));
    return pool[0] || null;
}

function schoolNudge(key, delta, s = state) {
    if (typeof nudgeCharacter === 'function') nudgeCharacter(key, delta, s);
}

function schoolMood(delta) {
    if (typeof modStat === 'function') modStat('happy', delta);
}

function schoolMarkRival(person, s) {
    if (!person) return;
    person.rel = clamp((person.rel || 40) - 10);
    person.rivalTarget = 'you';
    person.rivalHeat = Math.max(person.rivalHeat || 0, 24);
    schoolEnsure(s).rivalName = person.name;
    addLog(`${person.name} is a rival now. It started at school.`, 'I felt the room pick a side.');
}

function schoolMarkFleeting(person, s) {
    if (!person) return;
    person.fleeting = s.age;
    person.rel = clamp((person.rel || 30) + 12);
    schoolEnsure(s).fleetingName = person.name;
    schoolEnsure(s).fleetingAge = s.age;
    addLog(`${person.name} is around for this year. It is not a relationship.`, 'I know it fades. I still like the week.');
}

function schoolPractice(s = state) {
    const life = schoolEnsure(s);
    const act = typeof schoolActivity === 'function' ? schoolActivity(life.activityId) : null;
    if (!act) {
        showToast('Pick an activity when the term asks.');
        return;
    }
    if (life.practiceYear !== s.age) {
        life.practiceYear = s.age;
        life.practice = 0;
    }
    life.practice += 1;
    schoolNudge(act.stat, 2, s);
    if (act.stat === 'fitness' && typeof modStat === 'function') modStat('health', 2);
    addLog(`Practiced ${act.name}. ${life.practice} this year.`, 'The streak is the only way up.');
    showToast(`${act.name} practice`);
    if (typeof renderAll === 'function') renderAll();
}

function schoolShowPending(s = state) {
    const life = schoolEnsure(s);
    const kind = life.pending;
    if (!kind || schoolBusy()) return;
    life.pending = null;
    if (kind === 'activity') openSchoolActivityCard(s);
    else if (kind === 'drama') openSchoolDramaCard(s);
    else if (kind === 'function') openSchoolFunctionCard(s);
    else if (kind === 'result') openSchoolResultCard(s);
    else if (kind === 'exam') openSchoolExamCard(s);
    else if (kind === 'grade') openSchoolGradeCard(s);
    else if (kind === 'promo') openSchoolPromoCard(s);
    else if (kind === 'festival') openSchoolFestivalCard(s);
    else if (kind === 'vacation') openSchoolVacationCard(s);
}

function schoolThisFestival(s = state) {
    const list = schoolFestivalsFor(s);
    const life = schoolEnsure(s);
    if (life.festivalAge !== s.age) {
        life.festivalAge = s.age;
        life.festivalId = list[Math.abs(s.age || 0) % list.length].id;
        life.festivalShown = false;
        life.vacationDone = false;
    }
    return list.find(row => row.id === life.festivalId) || list[0];
}

function schoolChain(s = state) {
    if (s && s._schoolFeedOnly) return;
    const term = s.termIndex || 0;
    const fest = schoolThisFestival(s);
    const life = schoolEnsure(s);
    if (fest && fest.term === term && !life.festivalShown) {
        schoolQueue(s, 'festival');
        return;
    }
    if (term === 3 && !life.vacationDone) schoolQueue(s, 'vacation');
}

function schoolQueue(s, kind) {
    const life = schoolEnsure(s);
    life.pending = kind;
    if (!schoolBusy()) schoolShowPending(s);
}

function schoolWatch(s = state) {
    if (!s || s.isDead || typeof isInActiveSchool !== 'function' || !isInActiveSchool()) return;
    const life = schoolResetStage(s);
    if (life.pending && !schoolBusy()) schoolShowPending(s);
    if ((s.termIndex || 0) !== 0 || life.activityId) return;
    const key = schoolTermKey(s, 'activity');
    if (life.shown === key || schoolBusy()) return;
    life.shown = key;
    schoolQueue(s, 'activity');
}

function openSchoolActivityCard(s = state) {
    const choices = SCHOOL_ACTIVITIES.map(act => ({
        id: act.id,
        label: act.name,
        detail: act.kind === 'sport' ? 'Sports day, and a ladder up to captain' : 'Cultural day, and a ladder up to the lead',
        weight: () => 10,
        run: () => {
            const life = schoolEnsure(s);
            life.activityId = act.id;
            life.rank = 0;
            life.years = 0;
            life.streak = 0;
            life.joinedAge = s.age;
            addLog(`Joined ${act.name} as ${act.ranks[0]}.`);
            showToast(act.name);
            schoolQueue(s, 'drama');
        }
    }));
    const voice = typeof voicePick === 'function' ? voicePick('school-activity') : null;
    openChoiceCard({
        pill: 'Semester 1',
        title: 'Pick an activity',
        npcLine: voice ? voice.npc : 'The first term of this school wants one activity. Sports day or cultural day will follow it every year.',
        monologue: voice ? voice.mono : 'This is the thing I show up for. Rank comes later, if I keep practicing.',
        choices
    });
}

function openSchoolDramaCard(s = state) {
    const people = schoolStudents(s);
    const person = people[randInt(0, Math.max(0, people.length - 1))] || null;
    const rivalScene = Math.random() < 0.5 || !person;
    if (!person) {
        addLog('The year started quietly. No one new stepped in.');
        schoolChain(s);
        return;
    }
    if (rivalScene) {
        const rivalVoice = typeof voicePick === 'function' ? voicePick('school-rival', { name: person.name }) : null;
        openChoiceCard({
            pill: 'Semester 1',
            title: person.name,
            npcLine: rivalVoice ? rivalVoice.npc : `${person.name} has decided you are the one to beat. It is small, and it is already personal.`,
            monologue: rivalVoice ? rivalVoice.mono : 'I can answer it, or I can let it die in the hall.',
            choices: [
                {
                    id: 'snap',
                    label: 'Snap back',
                    detail: 'They become a rival',
                    weight: (st) => (100 - st.happy) + 20,
                    run: () => { schoolMarkRival(person, s); schoolChain(s); }
                },
                {
                    id: 'drop',
                    label: 'Let it go',
                    detail: 'No rival. A little happiness goes.',
                    weight: (st) => st.happy + 10,
                    run: () => {
                        schoolMood(-3);
                        addLog(`Let the slight from ${person.name} pass.`);
                        schoolChain(s);
                    }
                }
            ]
        });
        return;
    }
    const crushVoice = typeof voicePick === 'function' ? voicePick('school-crush', { name: person.name }) : null;
    openChoiceCard({
        pill: 'Semester 1',
        title: person.name,
        npcLine: crushVoice ? crushVoice.npc : `${person.name} keeps finding you between classes. It feels like a crush that will not last the year.`,
        monologue: crushVoice ? crushVoice.mono : 'Fleeting is still a feeling.',
        choices: [
            {
                id: 'walk',
                label: 'Walk with them',
                detail: 'A fleeting tie for this year',
                weight: (st) => st.happy + st.looks * 0.4,
                run: () => { schoolMarkFleeting(person, s); schoolChain(s); }
            },
            {
                id: 'friends',
                label: 'Stay with your friends',
                detail: 'The crush fades',
                weight: (st) => st.smart + 10,
                run: () => {
                    schoolMood(2);
                    addLog(`Stayed with friends instead of ${person.name}.`);
                    schoolChain(s);
                }
            }
        ]
    });
}

function schoolAfterReject(s, person) {
    schoolMood(-4);
    schoolNudge('charm', -2, s);
    const best = schoolBestFriend(s);
    if (best && (!person || best.id !== person.id)) {
        schoolMood(6);
        schoolNudge('charm', -3, s);
        addLog(`${person ? person.name : 'They'} said no. ${best.name} went with you instead.`, 'Ambition stayed put. Charm took the hit. I was glad not to walk in alone.');
        showToast(`With ${best.name}`);
        return;
    }
    schoolMood(-3);
    schoolNudge('charm', -2, s);
    addLog(`${person ? person.name : 'They'} said no. You went to the function alone.`, 'The dent was small, and the room was large.');
    showToast('Went alone');
    schoolChain(s);
}

function schoolInvite(s, person, label) {
    const chance = schoolFunctionAgreeChance(person && person.rel);
    const yes = Math.random() * 100 < chance;
    if (!yes) {
        schoolAfterReject(s, person);
        return;
    }
    schoolMood(8);
    schoolNudge('charm', 4, s);
    schoolNudge('ambition', 3, s);
    if (person && !(s.partner && person.id === s.partner.id)) schoolMarkFleeting(person, s);
    addLog(`${person.name} came to the function with you.`, 'Happy, charm, ambition. All three moved.');
    showToast(`${label} said yes`);
    schoolChain(s);
}

function openSchoolFunctionCard(s = state) {
    const life = schoolEnsure(s);
    if (!life.activityId) {
        schoolQueue(s, 'activity');
        return;
    }
    life.functionAge = s.age;
    const choices = [
        {
            id: 'skip',
            label: 'Do not go',
            detail: 'Happiness and charm fall. Friends get harder this year.',
            weight: (st) => (100 - st.happy) * 0.6 + 8,
            run: () => {
                schoolMood(-6);
                schoolNudge('charm', -4, s);
                life.aloofAge = s.age;
                addLog('Skipped the annual function. The year felt more aloof.', 'Making a friend is going to be harder.');
                schoolChain(s);
            }
        },
        {
            id: 'friends',
            label: 'Go with friends',
            detail: 'Mostly steady. A small lift in happiness.',
            weight: (st) => st.happy + 20,
            run: () => {
                const best = schoolBestFriend(s);
                schoolMood(best ? 4 : 1);
                addLog(best ? `Went to the function with ${best.name} and the others.` : 'Went to the function. Friends were thin, so it stayed quiet.', 'Nothing swung hard. Happiness ticked up.');
                schoolChain(s);
            }
        }
    ];
    const partner = s.partner;
    if (partner && (s.age || 0) >= 13 && (partner.age || 0) >= 13) {
        const chance = schoolFunctionAgreeChance(partner.rel);
        choices.push({
            id: 'partner',
            label: `Ask ${partner.name}`,
            detail: `About ${chance}% they agree. Under 40, the no is more likely, and it is not certain.`,
            weight: (st) => st.looks + (partner.rel || 0) * 0.3,
            run: () => schoolInvite(s, partner, partner.name)
        });
    }
    const crush = schoolAskTarget(s);
    if (crush) {
        const chance = schoolFunctionAgreeChance(crush.rel);
        choices.push({
            id: 'ask',
            label: `Ask ${crush.name}`,
            detail: `About ${chance}% they agree. A no sends you alone, unless a best friend steps in.`,
            weight: (st) => st.looks * 0.8 + st.happy * 0.4,
            run: () => schoolInvite(s, crush, crush.name)
        });
    }
    const functionVoice = typeof voicePick === 'function' ? voicePick('school-function') : null;
    openChoiceCard({
        pill: 'Semester 2',
        title: 'Annual function',
        npcLine: functionVoice ? functionVoice.npc : 'The function is this term. Who you walk in with changes the year.',
        monologue: functionVoice ? functionVoice.mono : 'Skip it and I get smaller. Ask someone and it can go either way.',
        choices
    });
}

function openSchoolResultCard(s = state) {
    const life = schoolEnsure(s);
    const act = schoolActivity(life.activityId);
    if (!act) {
        schoolQueue(s, 'exam');
        return;
    }
    const chance = schoolWinChance(s);
    const won = Math.random() * 100 < chance;
    life.lastResult = won ? 'won' : 'lost';
    life.resultAge = s.age;
    const line = won
        ? `${act.day}. ${act.name} takes ${act.prize}.`
        : `${act.day}. ${act.name} does not take ${act.prize}.`;
    addLog(line);
    openChoiceCard({
        pill: 'Semester 3',
        title: act.day,
        npcLine: `${line} The paper is next, and it moves the grade.`,
        monologue: won ? 'The day landed.' : 'The day did not land. The paper still can.',
        choices: [
            {
                id: 'paper',
                label: 'Sit the paper',
                detail: won ? `About ${chance}% was the day’s chance. You were on the right side of it.` : `About ${chance}% was the day’s chance.`,
                weight: () => 10,
                run: () => schoolQueue(s, 'exam')
            }
        ]
    });
}

function openSchoolExamCard(s = state) {
    const stage = schoolPaperStage(s);
    const pool = SCHOOL_QUESTIONS.filter(row => row.stage === stage);
    const source = pool[randInt(0, pool.length - 1)];
    const rot = randInt(0, 2);
    const options = [0, 1, 2].map(slot => source.options[(slot + rot) % 3]);
    const answer = (source.answer - rot + 3) % 3;
    openChoiceCard({
        pill: 'Semester 3',
        title: source.subject,
        npcLine: source.prompt,
        monologue: stage === 'high_school' || stage === 'college' || stage === 'grad'
            ? 'This one is built to be missed.'
            : 'One of these is the answer.',
        choices: options.map((option, index) => ({
            id: `q${index}`,
            label: option,
            detail: index === answer ? '' : '',
            weight: () => (index === answer ? 12 : 8),
            run: () => {
                const passed = index === answer;
                const swing = schoolExamSwing(s);
                s.gpa = Number(formatGPA((Number(s.gpa) || 2.5) + (passed ? swing : -swing)));
                schoolNudge('knowledge', passed ? 2 : -2, s);
                const life = schoolEnsure(s);
                life.exam = passed ? 'pass' : 'fail';
                life.examAge = s.age;
                life.examSubject = source.subject;
                addLog(passed
                    ? `Passed the ${source.subject} paper. The grade moves up.`
                    : `Missed the ${source.subject} paper. The grade moves down.`);
                showToast(passed ? 'Paper passed' : 'Paper missed');
                schoolChain(s);
            }
        }))
    });
}

function openSchoolGradeCard(s = state) {
    const info = getFormattedGradeInfo(s);
    const life = schoolEnsure(s);
    const paper = life.examAge === s.age
        ? (life.exam === 'pass' ? `The ${life.examSubject} paper lifted it.` : `The ${life.examSubject} paper pulled it down.`)
        : 'The paper never landed, so the grade is the year’s work alone.';
    openChoiceCard({
        pill: 'Summer',
        title: 'The grade',
        npcLine: `This year comes out as ${info.text}. ${paper}`,
        monologue: 'That is the number they will remember.',
        choices: [
            {
                id: 'next',
                label: 'See the activity',
                detail: 'Rank moves only after years, practice, and a streak.',
                weight: () => 10,
                run: () => schoolQueue(s, 'promo')
            }
        ]
    });
}

function openSchoolPromoCard(s = state) {
    const life = schoolEnsure(s);
    const act = schoolActivity(life.activityId);
    if (!act) {
        addLog('No activity this year, so no rank to move.');
        life.rankedAge = s.age;
        schoolChain(s);
        return;
    }
    if (life.rankedAge === s.age) {
        schoolChain(s);
        return;
    }
    life.rankedAge = s.age;
    if (life.practiceYear !== s.age) life.practice = 0;
    const practiced = (life.practice || 0) >= 2;
    if (practiced) life.streak = (life.streak || 0) + 1;
    else life.streak = 0;
    life.years = (life.years || 0) + 1;
    const stat = typeof sheetValue === 'function' ? sheetValue(s, act.stat) : 50;
    const promoted = schoolPromote(life, act, practiced, stat);
    const line = promoted.line;
    if (promoted.steps) schoolNudge('ambition', 3, s);
    life.practice = 0;
    addLog(line);
    openChoiceCard({
        pill: 'Summer',
        title: act.name,
        npcLine: line,
        monologue: 'Show up next year. The streak is the climb.',
        choices: [
            {
                id: 'ok',
                label: 'Start the break',
                detail: act.ranks[life.rank || 0],
                weight: () => 10,
                run: () => { showToast(act.ranks[life.rank || 0]); schoolChain(s); }
            }
        ]
    });
}

function schoolNextRelative(s = state) {
    const tree = s.familyTree;
    const people = [];
    if (!tree) return null;
    (tree.siblings || []).forEach(person => people.push(person));
    (tree.maternalGrandparents || []).forEach(person => people.push(person));
    (tree.paternalGrandparents || []).forEach(person => people.push(person));
    (tree.auntUncleHouseholds || []).forEach(house => (house.members || []).forEach(person => people.push(person)));
    if (!people.length) return tree.mom || tree.dad || null;
    const life = schoolEnsure(s);
    const index = (life.relativeCursor || 0) % people.length;
    life.relativeCursor = index + 1;
    return people[index];
}

function schoolBumpParents(s, delta) {
    const tree = s.familyTree;
    if (!tree) return;
    if (tree.mom && typeof modRelationship === 'function') modRelationship(tree.mom, delta);
    if (tree.dad && typeof modRelationship === 'function') modRelationship(tree.dad, delta);
}

function schoolFestivalMood(s, relative, fest, happy) {
    if (happy) {
        schoolMood(4);
        schoolNudge('charm', 2, s);
        if (relative && typeof modRelationship === 'function') modRelationship(relative, 8);
        addLog(`Went to ${fest.name} with ${relative ? relative.name : 'the family'} and joined in.`, 'It felt like the year had a middle.');
        return;
    }
    schoolMood(-3);
    schoolNudge('charm', -2, s);
    if (relative && typeof modRelationship === 'function') modRelationship(relative, -5);
    addLog(`Went to ${fest.name} with ${relative ? relative.name : 'the family'} and complained the whole way.`, 'I was there. I made sure they knew I did not want to be.');
}

function openSchoolFestivalCard(s = state) {
    const fest = schoolThisFestival(s);
    const life = schoolEnsure(s);
    life.festivalShown = true;
    const relative = schoolNextRelative(s);
    const who = relative ? relative.name : 'The family';
    const festVoice = typeof voicePick === 'function' ? voicePick('school-festival', { who, fest: fest.name, line: fest.line }) : null;
    openChoiceCard({
        pill: fest.name,
        title: who,
        npcLine: festVoice ? festVoice.npc : `${who} wants you there. ${fest.line}`,
        monologue: festVoice ? festVoice.mono : 'I can show up properly, or show up and make it heavy.',
        choices: [
            {
                id: 'happy',
                label: 'Go and join in',
                detail: 'Happiness and charm up. The relative warms.',
                weight: (st) => st.happy + 20,
                run: () => { schoolFestivalMood(s, relative, fest, true); schoolChain(s); }
            },
            {
                id: 'complain',
                label: 'Complain, but go',
                detail: 'You still go. Happiness, charm, and that relative drop.',
                weight: (st) => (100 - st.happy) + 10,
                run: () => { schoolFestivalMood(s, relative, fest, false); schoolChain(s); }
            }
        ]
    });
}

function schoolVacationMood(s, plan, grateful) {
    const kind = plan.kind || 'local';
    const word = kind === 'international' ? 'an international' : kind === 'domestic' ? 'a domestic' : 'a local';
    if (grateful) {
        schoolMood(7);
        schoolNudge('charm', 3, s);
        schoolNudge('ambition', 2, s);
        schoolNudge('generosity', 2, s);
        schoolBumpParents(s, 5);
        addLog(`Grateful for ${word} vacation.`, 'They spent what was left. I acted like I knew that.');
        return;
    }
    schoolMood(-4);
    schoolNudge('charm', -3, s);
    schoolNudge('ambition', -2, s);
    schoolBumpParents(s, -2);
    addLog(`Went on ${word} vacation and stayed compliant, not glad.`, 'I went. The thanks never made it out.');
}

function openSchoolVacationCard(s = state) {
    const life = schoolEnsure(s);
    life.vacationDone = true;
    const plan = schoolVacationPlan(s);
    const speaker = (s.familyTree && s.familyTree.dad && s.familyTree.dad.name) || 'Dad';
    if (!(plan.offer && plan.kind) || Math.random() * 100 >= plan.chance) {
        life.drySummers = (life.drySummers || 0) + 1;
        if (life.drySummers >= 2) {
            openSchoolAskTripCard(s, plan);
            return;
        }
        addLog(`No vacation this summer. ${plan.reason}`, 'They did the math out loud without meaning to.');
        return;
    }
    life.drySummers = 0;
    life.lastTrip = plan.kind;
    const profile = plan.profile;
    const tripVoice = typeof voicePick === 'function' ? voicePick('school-vacation', { speaker, kind: plan.kind, reason: plan.reason || '' }) : null;
    openChoiceCard({
        pill: 'Summer',
        title: speaker,
        npcLine: tripVoice ? tripVoice.npc : `${speaker} says there is room for a ${plan.kind} vacation. ${plan.reason}`,
        monologue: tripVoice ? tripVoice.mono : 'Both ways, I get in the car. Only one of them makes anyone glad.',
        choices: [
            {
                id: 'grateful',
                label: 'Be grateful',
                detail: 'Happiness, charm, ambition, and generosity rise. Parents warm.',
                weight: (st) => st.happy + 15,
                run: () => schoolVacationMood(s, plan, true)
            },
            {
                id: 'compliant',
                label: 'Go, without thanks',
                detail: 'The opposite. Happiness, charm, and ambition fall. Parents cool.',
                weight: (st) => (100 - st.happy) + 12,
                run: () => schoolVacationMood(s, plan, false)
            }
        ]
    });
}

function openSchoolAskTripCard(s, plan) {
    const speaker = (s.familyTree && s.familyTree.mom && s.familyTree.mom.name) || 'Mom';
    const chance = plan.ask || 30;
    openChoiceCard({
        pill: 'Summer',
        title: speaker,
        npcLine: `Two summers with no trip. ${speaker} has not offered. Asking lands about ${chance}% of the time, from the bond, their generosity, and what is left after the bills.`,
        monologue: 'I can ask. The answer is not mine.',
        choices: [
            {
                id: 'ask',
                label: 'Ask for a vacation',
                detail: chance >= 50 ? 'They are more likely to say yes.' : 'A no is more likely.',
                weight: (st) => st.happy + 10,
                run: () => {
                    const yes = Math.random() * 100 < chance;
                    const life = schoolEnsure(s);
                    if (yes) {
                        life.drySummers = 0;
                        const kind = plan.kind || 'local';
                        life.lastTrip = kind;
                        schoolMood(5);
                        schoolNudge('charm', 2, s);
                        schoolBumpParents(s, 4);
                        addLog(`Asked, and they said yes to a ${kind} vacation.`, 'I did not expect the yes to feel this large.');
                    } else {
                        life.drySummers = 0;
                        schoolMood(-5);
                        schoolNudge('charm', -2, s);
                        schoolBumpParents(s, -4);
                        addLog('Asked for a vacation. They said no.', 'The no sat in the kitchen after.');
                    }
                }
            },
            {
                id: 'leave',
                label: 'Do not ask',
                detail: 'The quiet summers keep counting.',
                weight: (st) => (100 - st.happy) + 8,
                run: () => addLog('Did not ask for a vacation.')
            }
        ]
    });
}

const SCHOOL_TERM_LABEL = ['SEM 1', 'SEM 2', 'SEM 3', 'SUMMER'];

function schoolFeed(term, text, thought) {
    addLog(`${SCHOOL_TERM_LABEL[term] || 'School'}: ${text}`, thought);
}

function schoolFastMark(s, term, kind) {
    const life = schoolEnsure(s);
    const key = schoolTermKey(s, kind, term);
    if (life.shown === key) return false;
    life.shown = key;
    return true;
}

function schoolFastForward(s = state) {
    if (!s || typeof isInActiveSchool !== 'function' || !isInActiveSchool()) return 0;
    schoolResetStage(s);
    const from = s.termIndex || 0;
    let count = 0;
    s._schoolFeedOnly = true;
    try {
        for (let term = from; term <= 3; term++) count += schoolResolveTerm(s, term);
    } finally {
        s._schoolFeedOnly = false;
    }
    return count;
}

function schoolResolveTerm(s, term) {
    let n = 0;
    const life = schoolEnsure(s);
    if (term === 0) {
        if (!life.activityId && schoolFastMark(s, term, 'activity')) {
            const act = SCHOOL_ACTIVITIES[randInt(0, SCHOOL_ACTIVITIES.length - 1)];
            life.activityId = act.id;
            life.rank = 0;
            life.years = 0;
            life.streak = 0;
            life.joinedAge = s.age;
            schoolFeed(term, `Joined ${act.name} as ${act.ranks[0]}.`);
            n += 1;
        }
        if (schoolFastMark(s, term, 'drama')) {
            const people = schoolStudents(s);
            const person = people.length ? people[randInt(0, people.length - 1)] : null;
            if (person && Math.random() < 0.5) schoolMarkRival(person, s);
            else if (person) schoolMarkFleeting(person, s);
            else schoolFeed(term, 'The year started quietly.');
            n += 1;
        }
    }
    if (term === 1 && life.activityId && life.functionAge !== s.age && schoolFastMark(s, term, 'function')) {
        const crush = schoolAskTarget(s);
        const partner = s.partner && (s.age || 0) >= 13 ? s.partner : null;
        const roll = Math.random();
        if ((partner || crush) && roll < 0.45) schoolInvite(s, partner || crush, (partner || crush).name);
        else if (roll < 0.8) {
            const best = schoolBestFriend(s);
            schoolMood(best ? 4 : 1);
            schoolFeed(term, best ? `Went to the function with ${best.name}.` : 'Went to the function. It stayed quiet.');
        } else {
            schoolMood(-6);
            schoolNudge('charm', -4, s);
            life.aloofAge = s.age;
            schoolFeed(term, 'Skipped the annual function. Friends got harder.');
        }
        n += 1;
    }
    if (term === 2 && life.activityId && life.resultAge !== s.age && schoolFastMark(s, term, 'result')) {
        const act = schoolActivity(life.activityId);
        const won = Math.random() * 100 < schoolWinChance(s);
        life.lastResult = won ? 'won' : 'lost';
        schoolFeed(term, won ? `${act.day}. ${act.name} takes ${act.prize}.` : `${act.day}. ${act.name} does not take ${act.prize}.`);
        n += 1;
    }
    if (term === 2 && life.examAge !== s.age && schoolFastMark(s, term, 'exam')) {
        const know = typeof sheetValue === 'function' ? sheetValue(s, 'knowledge') : 50;
        const stage = schoolPaperStage(s);
        const harder = stage === 'grad' ? 18 : stage === 'high_school' ? 12 : stage === 'college' ? 8 : 0;
        const pass = Math.random() * 100 < clamp(40 + (know - 40) * 0.8 - harder, 12, 92);
        const swing = schoolExamSwing(s);
        s.gpa = Number(formatGPA((Number(s.gpa) || 2.5) + (pass ? swing : -swing)));
        schoolNudge('knowledge', pass ? 2 : -2, s);
        life.exam = pass ? 'pass' : 'fail';
        life.examAge = s.age;
        schoolFeed(term, pass ? 'Passed the paper. The grade moves up.' : 'Missed the paper. The grade moves down.');
        n += 1;
    }
    if (term === 3 && schoolFastMark(s, term, 'grade')) {
        const info = typeof getFormattedGradeInfo === 'function' ? getFormattedGradeInfo(s) : { text: String(s.gpa || '') };
        schoolFeed(term, `The year comes out as ${info.text}.`);
        n += 1;
    }
    if (term === 3 && life.activityId && life.rankedAge !== s.age && schoolFastMark(s, term, 'promo')) {
        const line = schoolApplyRank(s);
        schoolFeed(term, line || 'The activity stays where it was.');
        n += 1;
    }
    const fest = schoolThisFestival(s);
    if (fest && fest.term === term && !life.festivalShown) {
        life.festivalShown = true;
        const relative = schoolNextRelative(s);
        schoolFestivalMood(s, relative, fest, Math.random() < 0.6);
        n += 1;
    }
    if (term === 3 && !life.vacationDone) {
        life.vacationDone = true;
        const plan = schoolVacationPlan(s);
        const offered = plan.offer && plan.kind && Math.random() * 100 < plan.chance;
        if (offered) {
            life.drySummers = 0;
            life.lastTrip = plan.kind;
            schoolVacationMood(s, plan, Math.random() < 0.55);
        } else {
            life.drySummers = (life.drySummers || 0) + 1;
            if (life.drySummers >= 2) {
                const yes = Math.random() * 100 < (plan.ask || 30);
                life.drySummers = 0;
                if (yes) {
                    schoolMood(5);
                    schoolNudge('charm', 2, s);
                    schoolBumpParents(s, 4);
                    schoolFeed(term, `Asked for a vacation. They said yes to a ${plan.kind || 'local'} one.`);
                } else {
                    schoolMood(-5);
                    schoolNudge('charm', -2, s);
                    schoolBumpParents(s, -4);
                    schoolFeed(term, 'Asked for a vacation. They said no.');
                }
            } else {
                schoolFeed(term, `No vacation. ${plan.reason}`);
            }
        }
        n += 1;
    }
    return n;
}

function schoolApplyRank(s) {
    const life = schoolEnsure(s);
    const act = schoolActivity(life.activityId);
    if (!act || life.rankedAge === s.age) return;
    life.rankedAge = s.age;
    if (life.practiceYear !== s.age) life.practice = 0;
    const practiced = (life.practice || 0) >= 2;
    if (practiced) life.streak = (life.streak || 0) + 1;
    else life.streak = 0;
    life.years = (life.years || 0) + 1;
    const stat = typeof sheetValue === 'function' ? sheetValue(s, act.stat) : 50;
    const promoted = schoolPromote(life, act, practiced, stat);
    if (promoted.steps) schoolNudge('ambition', 3, s);
    life.practice = 0;
    return promoted.line;
}

function schoolOffer(s, kind) {
    const life = schoolEnsure(s);
    const key = schoolTermKey(s, kind);
    if (life.shown === key) return;
    life.shown = key;
    if (kind === 'year') {
        if (!life.activityId) {
            life.shown = schoolTermKey(s, 'activity');
            schoolQueue(s, 'activity');
            return;
        }
        schoolQueue(s, 'drama');
        return;
    }
    schoolQueue(s, kind);
}

if (typeof advanceFullYear === 'function' && !advanceFullYear._schoolYear) {
    const coreFullYear = advanceFullYear;
    const wrappedFullYear = async function () {
        if (typeof isSemesterModeActive === 'function' && isSemesterModeActive() && typeof schoolFastForward === 'function') {
            schoolFastForward(state);
        }
        const result = await coreFullYear();
        if (state && !state.isDead && typeof isInActiveSchool === 'function' && isInActiveSchool()) schoolOffer(state, 'year');
        if (typeof renderAll === 'function') renderAll();
        return result;
    };
    wrappedFullYear._schoolYear = true;
    advanceFullYear = wrappedFullYear;
}

if (typeof primaryAdvanceAction === 'function' && !primaryAdvanceAction._schoolTerms) {
    const coreAdvance = primaryAdvanceAction;
    const wrappedAdvance = function () {
        const wasSchool = typeof isSemesterModeActive === 'function' && isSemesterModeActive();
        const prevTerm = state.termIndex || 0;
        const prevAge = state.age;
        coreAdvance();
        if (!state || state.isDead || !wasSchool) return;
        if (typeof isInActiveSchool !== 'function' || !isInActiveSchool()) return;
        schoolResetStage(state);
        if (state.age !== prevAge) {
            schoolOffer(state, 'year');
            return;
        }
        const term = state.termIndex || 0;
        if (term === prevTerm) return;
        if (term === 1) schoolOffer(state, 'function');
        else if (term === 2) schoolOffer(state, 'result');
        else if (term === 3) schoolOffer(state, 'grade');
    };
    wrappedAdvance._schoolTerms = true;
    primaryAdvanceAction = wrappedAdvance;
}

if (typeof closeChoiceCard === 'function' && !closeChoiceCard._school) {
    const previousClose = closeChoiceCard;
    const wrappedClose = function () {
        previousClose();
        if (state && state.schoolLife && state.schoolLife.pending && !schoolBusy()) schoolShowPending(state);
    };
    wrappedClose._school = true;
    closeChoiceCard = wrappedClose;
}

if (typeof tryMeetNewFriend === 'function' && !tryMeetNewFriend._schoolAloof) {
    const coreMeet = tryMeetNewFriend;
    const aloofMeet = function (roleLabel) {
        const life = state && state.schoolLife;
        if (life && life.aloofAge === state.age && Math.random() < 0.55) {
            if (typeof modStat === 'function') modStat('happy', -2);
            addLog('Stayed on the edge of the crowd. A friend did not happen.', 'Skipping the function is still costing me.');
            showToast('Too aloof to connect');
            return false;
        }
        return coreMeet(roleLabel);
    };
    aloofMeet._schoolAloof = true;
    tryMeetNewFriend = aloofMeet;
}
