// Story layer. Simulation stays where it is. This writer turns a beat into feed, memory, and a cue.
// It does not open the year door and it does not wrap age-up.

function ensureStory(s = state) {
    if (!s.story || typeof s.story !== 'object') s.story = {};
    if (!s.story.threads || typeof s.story.threads !== 'object') s.story.threads = {};
    if (!s.story.origin || typeof s.story.origin !== 'object') s.story.origin = null;
    if (typeof s.story.payoffAge !== 'number') s.story.payoffAge = -1;
    return s.story;
}

function storyThread(id, s = state) {
    const story = ensureStory(s);
    if (!story.threads[id]) {
        story.threads[id] = { id, stage: 'planted', heat: 0, lastAge: s.age || 0, lastFact: '', cue: 'none' };
    }
    return story.threads[id];
}

function storyTouchThread(id, outcome, fact, cue, s = state) {
    if (!id) return null;
    const thread = storyThread(id, s);
    thread.lastAge = s.age || 0;
    thread.lastFact = String(fact || '');
    thread.cue = cue || thread.cue || 'none';
    if (outcome === 'good') thread.heat = Math.min(8, (thread.heat || 0) + 1);
    if (outcome === 'bad') thread.heat = Math.min(8, (thread.heat || 0) + 2);
    if (thread.stage === 'planted') thread.stage = 'warm';
    else if (thread.heat >= 4 && thread.stage === 'warm') thread.stage = 'turning';
    return thread;
}

function storyFindPerson(name, s = state) {
    if (!name) return null;
    const want = String(name).trim();
    const pool = [];
    const tree = s.familyTree || {};
    if (tree.mom) pool.push(tree.mom);
    if (tree.dad) pool.push(tree.dad);
    (tree.siblings || []).forEach(person => pool.push(person));
    if (s.partner) pool.push(s.partner);
    (s.friends || []).forEach(person => pool.push(person));
    (s.rivals || []).forEach(person => pool.push(person));
    (s.loveProspects || []).forEach(person => pool.push(person));
    return pool.find(person => person && person.name === want) || null;
}

function storyRemember(person, summary, sentiment) {
    if (!person || !summary) return;
    if (typeof rememberPerson === 'function') {
        rememberPerson(person, summary, sentiment);
        return;
    }
    if (!Array.isArray(person.memories)) person.memories = [];
    person.memories.unshift({ age: state.age || 0, summary: String(summary), sentiment: sentiment || 'mixed' });
    person.memories = person.memories.slice(0, 8);
}

function storyExtractName(text) {
    const line = String(text || '')
        .replace(/^(You |I )/i, '')
        .replace(/^(Talked with|Complimented|Insulted|Helped|Visited|Spent time with|Had dinner with|Saw a movie with|Noticed)\s+/i, '');
    const named = line.match(/\b([A-Z][a-z]+(?:\s[A-Z][a-z]+)+)\b/);
    return named ? named[1] : '';
}

function storyClassify(text, s = state) {
    const line = String(text || '');
    const named = storyExtractName(line);
    if (/^Started life|^Born in/i.test(line)) return { layer: 'main', thread: 'birth', outcome: 'quiet', cue: 'none', personName: '' };
    if (/took me home|house already has|only child in the house/i.test(line)) return { layer: 'main', thread: 'family', outcome: 'quiet', cue: 'none', personName: named };
    if (/^Turned \d+/.test(line)) return { layer: 'main', thread: 'year', outcome: 'quiet', cue: 'none', personName: '' };
    if (/passed away|end of life|organs saved|corneas restored/i.test(line)) return { layer: 'main', thread: 'death', outcome: 'bad', cue: 'none', personName: '' };
    if (/moving out|shelter|rent|housing|parents mention moving/i.test(line)) return { layer: 'main', thread: 'family', outcome: /shelter/i.test(line) ? 'bad' : 'mixed', cue: 'hesitate', personName: '' };
    if (/Talked with|Complimented|turned down spending time|Insulted|Helped|Gave |Lent /i.test(line)) {
        const bad = /disagreement|Insulted|turned down|did not move/i.test(line);
        return { layer: 'side', thread: 'family', outcome: bad ? 'bad' : 'good', cue: bad ? 'hesitate' : 'pursue', personName: named };
    }
    if (/dinner with|movie with|kissed|dating|kept it casual|goodbye|pulled back|turned you down|ghosted|stopped answering|Spent time with/i.test(line)) {
        const bad = /turned you down|pulled back|awkward|ghosted|stopped answering|insulted/i.test(line);
        const good = /kissed|dating|kept it casual|sweet|closer/i.test(line) || (/dinner with|movie with|Spent time with/i.test(line) && !bad);
        return { layer: 'side', thread: 'love', outcome: bad ? 'bad' : good ? 'good' : 'mixed', cue: bad ? 'hesitate' : 'pursue', personName: named };
    }
    if (/rival|snitch|rumor|gossip|heat|performance plan|let you go|fired/i.test(line)) {
        return { layer: 'side', thread: /rival|snitch|rumor|gossip/i.test(line) ? 'rival' : 'job', outcome: /rival|fired|let you go|came back/i.test(line) ? 'bad' : 'mixed', cue: 'hesitate', personName: named };
    }
    if (/Hired|raise|interview|recruiter|Quit |step to|Stepped up|job search/i.test(line)) {
        const bad = /passed|could not|ended the interview|missed|Quit /i.test(line);
        return { layer: 'side', thread: 'job', outcome: bad ? 'bad' : 'good', cue: bad ? 'hesitate' : 'pursue', personName: named };
    }
    if (/school|classmate|function|GPA|term|rival now|practice/i.test(line)) {
        return { layer: 'side', thread: 'school', outcome: /rival|alone|skipped|said no/i.test(line) ? 'bad' : 'mixed', cue: /rival/i.test(line) ? 'hesitate' : 'pursue', personName: named };
    }
    if (/Health|doctor|clinic|Fever|Cold|Asthma|Lymphoma|disease|checkup|treatment|came down with|passed on its own|witchcraft|rite/i.test(line)) {
        const good = /cured|passed on its own|checkup|Clear scan|\+[0-9]+ Health/i.test(line);
        return { layer: /came down with|linger|untreated|Health -/i.test(line) ? 'side' : 'quest', thread: 'health', outcome: good ? 'good' : 'bad', cue: good ? 'none' : 'pursue', personName: '' };
    }
    if (/debt|Paid |Bought|sold|Side hustle|allowance|Asked .* money|cash/i.test(line)) {
        const bad = /went wrong|could not cover|debt/i.test(line);
        return { layer: 'quest', thread: 'money', outcome: bad ? 'bad' : 'good', cue: bad ? 'hesitate' : 'none', personName: named };
    }
    if (/parents|siblings|Mother|Father|Visited your/i.test(line)) {
        return { layer: 'side', thread: 'family', outcome: 'good', cue: 'none', personName: named };
    }
    if (/studying|Read at the library|workout|Rested|Walk|Jog|night out|clinic|library/i.test(line)) {
        return { layer: 'quest', thread: 'quest', outcome: /night out|workout|Rested/i.test(line) ? 'good' : 'quiet', cue: 'none', personName: '' };
    }
    return { layer: 'quest', thread: 'quest', outcome: 'quiet', cue: 'none', personName: named };
}

function storyIsThinThought(thought) {
    const text = String(thought || '').replace(/\s+/g, ' ').trim();
    if (!text) return true;
    if (/[+\-−]\s*\d+/.test(text)) return true;
    if (/\b(Willpower|Street smarts|Generosity|Charisma|Drive|Mood|Knowledge|Cheer|Charm|Ambition|Fitness|Notoriety|Lust)\b/i.test(text) && /\d/.test(text)) return true;
    if (text.length < 110) return true;
    const sentences = text.split(/(?<=[.!?])\s+/).filter(part => part.trim().length > 12);
    return sentences.length < 2;
}

function storyPersonFromFact(text, beat) {
    if (beat && beat.personName) return beat.personName;
    return storyExtractName(text);
}

function storyMakeThought(beat, s = state, seed, fact) {
    const line = String(fact || '');
    const person = storyPersonFromFact(line, beat) || 'them';
    const vars = {
        name: s.name || 'me',
        person,
        city: s.city || 'the city',
        age: String(s.age || 0),
        fact: line,
        topic: ((line.match(/about (.+?)(?: and |$)/i) || [])[1] || 'whatever was in the room').replace(/\.$/, '')
    };
    const factBank = typeof storyFactLines === 'function' ? storyFactLines(line) : null;
    const flowBank = typeof storyFlowBank === 'function' ? storyFlowBank(beat.thread, beat.outcome, s.age) : null;
    const bank = (factBank && factBank.length) ? factBank : (flowBank && flowBank.length ? flowBank : storyThoughtBank(beat.thread, beat.outcome, s.age));
    const pick = seed && typeof storyPickStable === 'function' ? storyPickStable(bank, seed) : storyPick(bank);
    let thought = storyFill(pick, vars);
    const thread = s.story && s.story.threads ? s.story.threads[beat.thread] : null;
    if (thread && thread.lastFact && thread.lastFact !== line && (s.age || 0) > (thread.lastAge || 0) && (thread.heat || 0) >= 2) {
        thought += ` This sits on top of what already happened, and I have not put that down.`;
    }
    return thought;
}

function storyDress(text, thought, s = state) {
    const line = String(text || '');
    const beat = storyClassify(line, s);
    const incoming = thought && String(thought).trim() ? String(thought).trim() : '';
    const finalThought = incoming && !storyIsThinThought(incoming)
        ? incoming
        : storyMakeThought(beat, s, `${s.age || 0}|${line}`, line);
    return { text: line, thought: finalThought, beat };
}

function storyExplainEvent(text) {
    const line = String(text || '').replace(/\s+/g, ' ').trim();
    if (!line) return '';
    let match;
    if ((match = line.match(/^Complimented (.+?)\.\s*They took it well\.?$/i))) {
        return `I complimented ${match[1]}, and they took it well.`;
    }
    if ((match = line.match(/^Complimented (.+?)\.?$/i))) {
        return `I complimented ${match[1]}.`;
    }
    if ((match = line.match(/^(.+?) turned down spending time together\.?$/i))) {
        return `I asked ${match[1]} to spend time together, and they said no.`;
    }
    if ((match = line.match(/^Talked with (.+?) about (.+?) and felt understood about it\.?$/i))) {
        return `I talked with ${match[1]} about ${match[2]}, and they understood me.`;
    }
    if ((match = line.match(/^Talked with (.+?) about (.+?) and felt closer about it\.?$/i))) {
        return `I talked with ${match[1]} about ${match[2]}, and we felt closer after.`;
    }
    if ((match = line.match(/^Talked with (.+?) about (.+?)\.?$/i))) {
        return `I talked with ${match[1]} about ${match[2].replace(/\.$/, '')}.`;
    }
    if ((match = line.match(/^Spent time with (.+?)\.?$/i))) {
        return `I spent time with ${match[1]}.`;
    }
    if (/^Rested and recharged energy\.?$/i.test(line)) return 'I rested and got some energy back.';
    if (/^Spent time studying\.?$/i.test(line)) return 'I spent time studying.';
    if (/^Read at the library\.?$/i.test(line)) return 'I read at the library.';
    if (/^Visited your parents and siblings\.?$/i.test(line)) return 'I visited my parents and siblings.';
    if (/^Completed a workout session\.?$/i.test(line)) return 'I finished a workout.';
    if ((match = line.match(/^Turned (\d+)(.*)$/i))) return `I turned ${match[1]}${match[2] || '.'}`.replace(/\.\.$/, '.');
    if (/^You /i.test(line)) return `I ${line.slice(4)}`;
    return line;
}

function storyWantsAside(beat, seed) {
    if (beat && (beat.layer === 'main' || beat.outcome === 'bad')) return true;
    const roll = typeof storyPickStable === 'function'
        ? storyPickStable(['yes', 'no'], seed)
        : 'yes';
    return roll === 'yes';
}

function storyFunnyAside(beat, text, s = state, seed) {
    const person = storyPersonFromFact(text, beat) || 'them';
    const banks = {
        family_bad: [
            'The no landed faster than my dignity.',
            'Apparently even a baby can get a calendar rejection.',
            'I smiled like that had been the plan all along.'
        ],
        family_good: [
            'Tiny win. I am taking it anyway.',
            'I will pretend that warmth was casual. It was not.',
            'The house noticed. I noticed the house noticing.',
            'That landed better than my poker face did.',
            'I filed that under good news and tried not to grin.'
        ],
        love_bad: [
            'Polite is just a no wearing nicer shoes.',
            'I kept my face calm and my pride in a drawer.'
        ],
        love_good: [
            'I am already planning a sequel, which is embarrassing and useful.',
            'That went well enough to be dangerous.'
        ],
        health: [
            'My body filed a complaint, and the complaint has opinions.',
            'Being a patient is a terrible hobby at any size.'
        ],
        money: [
            'The account moved, and my mood tried to follow it.',
            'Money is a mood with a currency symbol. Today it picked mine.'
        ],
        school: [
            'The hallway will remember a version of this. I hope it is mine.',
            'School keeps score. I am still learning the scoring.'
        ],
        job: [
            'I smiled. The building did not smile back.',
            'Work wrote another line. I am still reading the fine print.'
        ],
        year: [
            'Another year, same face, slightly more opinions.',
            'The calendar flipped. I attended, mostly.'
        ],
        birth: [
            'Loud entrance. No notes from management.',
            'I arrived with lungs and zero legal authority.'
        ],
        quest: [
            'Small hour. I survived it with style I do not actually have.',
            'Done. The city did not applaud. I checked anyway.'
        ]
    };
    const key = beat && beat.thread === 'love'
        ? (beat.outcome === 'bad' ? 'love_bad' : 'love_good')
        : beat && beat.thread === 'family'
            ? (beat.outcome === 'bad' ? 'family_bad' : 'family_good')
            : (beat && banks[beat.thread] ? beat.thread : 'quest');
    const bank = banks[key] || banks.quest;
    const pick = typeof storyPickStable === 'function' ? storyPickStable(bank, seed) : bank[0];
    return String(pick || '').replace(/\{person\}/g, person).replace(/\{city\}/g, s.city || 'the city');
}

function storyFeedLine(text, thought, s = state) {
    const explained = storyExplainEvent(text);
    const beat = storyClassify(text, s);
    const seed = `${s.age || 0}|${text || ''}`;
    if (!storyWantsAside(beat, seed)) return explained;
    const aside = storyFunnyAside(beat, text, s, seed);
    if (!aside) return explained;
    if (explained.includes(aside)) return explained;
    return `${explained} ${aside}`.replace(/\s+/g, ' ').trim();
}

function storyApplyBeat(beat, fact, s = state) {
    if (!beat) return;
    if (beat.layer !== 'quest' || beat.thread !== 'quest') {
        storyTouchThread(beat.thread, beat.outcome, fact, beat.cue, s);
    }
    if (beat.personName) {
        const person = storyFindPerson(beat.personName, s);
        if (person) {
            storyRemember(person, fact, beat.outcome === 'bad' ? 'grudge' : beat.outcome === 'good' ? 'positive' : 'mixed');
            if (beat.thread === 'love' || beat.thread === 'rival' || beat.thread === 'family') {
                storyTouchThread(`${beat.thread}:${person.id}`, beat.outcome, fact, beat.cue, s);
            }
        }
    }
}

function storyWrite(text, thought, s = state) {
    const dressed = storyDress(text, thought, s);
    storyApplyBeat(dressed.beat, dressed.text, s);
    return dressed;
}

function storyRollOrigin(s = state) {
    const roll = Math.random();
    let kind = 'ordinary';
    if (roll < 0.08) kind = 'adopted';
    else if (roll < 0.16) kind = 'early';
    else if (roll < 0.36) kind = 'cesarean';
    const tree = s.familyTree || {};
    return {
        kind,
        city: s.city || '',
        country: s.country || '',
        tier: tree.tier || 'working',
        mom: tree.mom ? tree.mom.name : '',
        dad: tree.dad ? tree.dad.name : '',
        momJob: tree.momJob || '',
        dadJob: tree.dadJob || '',
        siblings: (tree.siblings || []).map(sib => sib.name)
    };
}

function storyBirthLogs(s = state) {
    const origin = storyRollOrigin(s);
    ensureStory(s).origin = origin;
    const band = typeof storyAgeBand === 'function' ? storyAgeBand(s.age) : 'infant';
    const bandThought = band === 'infant'
        ? storyPick(STORY_THOUGHTS.birth.infant)
        : storyMakeThought({ thread: 'family', outcome: 'quiet', cue: 'none', personName: '' }, s);
    const kindLine = storyPick(STORY_BIRTH[origin.kind] || STORY_BIRTH.ordinary);
    const sibText = origin.siblings.length
        ? origin.siblings.join(' and ')
        : 'no sibling yet';
    const money = origin.tier === 'elite' ? 'The house has money, and money has opinions.'
        : origin.tier === 'upper' ? 'The house is comfortable enough to pretend comfort is normal.'
            : 'The house counts money out loud, even when nobody means to.';
    const logs = [
        {
            age: s.age || 0,
            text: `Born in ${origin.city}, ${origin.country}. ${kindLine}`,
            thought: bandThought
        },
        {
            age: s.age || 0,
            text: `${origin.mom || 'Mom'} and ${origin.dad || 'Dad'} are the ones who took me home. ${origin.mom || 'Mom'} works as ${origin.momJob || 'whatever pays'}. ${origin.dad || 'Dad'} works as ${origin.dadJob || 'whatever pays'}.`,
            thought: `${money} These are my people. I do not know them yet. I already have notes.`
        },
        {
            age: s.age || 0,
            text: origin.siblings.length
                ? `The house already has ${sibText}. I arrived into a cast that did not audition me.`
                : 'I am the only child in the house for now. The quiet will not last, or it will, and that is its own plot.',
            thought: origin.siblings.length
                ? 'Siblings. Of course. I was never going to get a quiet entrance.'
                : 'Just me. That can be a throne or a waiting room. I will find out later.'
        }
    ];
    storyTouchThread('birth', 'quiet', logs[0].text, 'none', s);
    storyTouchThread('family', 'quiet', logs[1].text, 'none', s);
    return logs;
}

function storyOpenBirth(s = state) {
    if (!s || !s.lifeStarted) return false;
    s.logs = storyBirthLogs(s);
    return true;
}

function storyMaybePayoff(s = state) {
    if (!s || s.isDead) return false;
    const story = ensureStory(s);
    if (story.payoffAge === s.age) return false;
    const live = Object.values(story.threads || {}).filter(thread => thread && thread.stage !== 'resolved' && thread.lastFact && (s.age - (thread.lastAge || 0)) >= 1);
    if (!live.length) return false;
    const thread = live.sort((a, b) => (b.heat || 0) - (a.heat || 0))[0];
    if ((thread.heat || 0) < 2) return false;
    story.payoffAge = s.age;
    const cue = thread.cue === 'pursue'
        ? 'That thread is still warm. I can pick it up, or I can pretend I forgot. I did not forget.'
        : thread.cue === 'hesitate'
            ? 'That old beat is still sitting in the room. I can leave it, or I can poke it. Poking it is how sequels happen.'
            : 'I still remember that. Memory is just a side story that refused to die.';
    if (typeof addLog === 'function') {
        addLog(`You still carry this from age ${thread.lastAge}: ${thread.lastFact}`, cue);
    }
    return true;
}

if (typeof addLog === 'function' && !addLog._storyWriter) {
    const previousLog = addLog;
    const writtenLog = function (text, thought) {
        const dressed = storyWrite(text, thought, state);
        return previousLog(dressed.text, dressed.thought);
    };
    writtenLog._storyWriter = true;
    addLog = writtenLog;
}
