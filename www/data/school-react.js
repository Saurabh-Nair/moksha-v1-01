// Enrollment reactions. The seat is already chosen. The reaction writes the character.
// Lines are built from the life so far, so the same button does not read the same way twice.

const SCHOOL_REACT = [
    {
        id: 'stride',
        hits: { cheer: 2, willpower: 2 },
        weight: (st) => (st.happy || 0) + (st.health || 0) * 0.3,
        labels: [
            'Take the seat and keep walking',
            'Nod like this was the plan',
            'Swallow it. School still starts',
            'Act unbothered. Be unbothered later',
            'Put the bag on and go',
            'Let the adults have the win',
            'File it under fine',
            'Show up anyway'
        ],
        thoughts: [
            'If I make it small, it stays small. Maybe.',
            'Pride can wait until I know the bus route.',
            'I can hate the how and still use the chair.',
            'A calm face is cheaper than a speech.',
            'The year does not pause for my review.',
            'I will be fine in public. Private can wait.',
            'Keep the voice down. Keep the feet moving.',
            'Surviving the doorway is the whole assignment.'
        ]
    },
    {
        id: 'score',
        hits: { street: 2, ambition: 2, cheer: -2 },
        weight: (st) => (st.smart || 0) + (100 - (st.happy || 0)) * 0.4,
        labels: [
            'Smile. Keep the receipt',
            'Remember who decided',
            'Say thank you. Mean the opposite',
            'Write it down where they will not look',
            'Agree out loud. Disagree in the notes',
            'Let them think I forgot',
            'Save the no for later',
            'Count this as a debt'
        ],
        thoughts: [
            'I asked for {clicked}. I got {landed}. That gap has a name.',
            '{decider} made the call. I am old enough to keep score and young enough to have to.',
            'A receipt is just a memory with better posture.',
            'They think the subject is closed. I am still taking minutes.',
            'Ambition likes a grudge if the grudge has a uniform.',
            'I will be impressive later. Today I am only accurate.',
            'The smile is rented. The memory is owned.',
            'Later is a long time. I can wait in it.'
        ]
    },
    {
        id: 'say',
        hits: { street: 2, charm: -2, parents: -2 },
        weight: (st) => (100 - (st.happy || 0)) + (st.energy || 0) * 0.2,
        labels: [
            'Say what actually happened',
            'Ask why my vote was decorative',
            'Name the no at the table',
            'Tell {decider} the quiet part',
            'Refuse the grateful script',
            'Call the seat what it is',
            'Make them hear the ask again',
            'Drop the polite version'
        ],
        thoughts: [
            'If I do not say it, the story becomes theirs.',
            'Charm can take the hit. The sentence cannot stay swallowed.',
            '{city} is full of kids who smiled through worse. I am not applying.',
            'The truth is short. Their faces will be long.',
            'I wanted {clicked}. Saying that is not a crime. Yet.',
            'A quiet kid is convenient. I am retiring from convenient.',
            'They can have the school. They cannot have the caption.',
            'My mouth got there before my survival instinct. Good.'
        ]
    },
    {
        id: 'joke',
        hits: { charm: 2, cheer: 2, ambition: -2 },
        weight: (st) => (st.looks || 0) + (st.happy || 0) * 0.4,
        labels: [
            'Make it a joke before they do',
            'Laugh first. Own the punchline',
            'Turn the seat into a bit',
            'Roast the uniform, wear it anyway',
            'Get the laugh. Skip the speech',
            'Call it content and move on',
            'Be funny so it hurts less',
            'Narrate the disaster like a host'
        ],
        thoughts: [
            'If I laugh, they cannot tell I did the math.',
            'A joke is a shield with better lighting.',
            '{landed} is ridiculous. I might as well be the one who says so.',
            'Funny is safer than honest. Also cheaper than honest.',
            'I will be the story before the group chat is.',
            'Ambition can sit this one out. Survival brought snacks.',
            'The bit lands. The feeling can file a complaint later.',
            'If the year is a farce, I would like a writing credit.'
        ]
    },
    {
        id: 'quiet',
        hits: { willpower: 2, cheer: -2 },
        weight: (st) => (100 - (st.energy || 0)) + (st.health || 0) * 0.2,
        labels: [
            'Go quiet and keep it',
            'Say nothing they can quote',
            'Disappear into the timetable',
            'Answer in one word',
            'Let the silence do the insult',
            'Save the feeling for later',
            'Become hard to read',
            'Close the subject with a shrug'
        ],
        thoughts: [
            'Anything I say becomes a family anecdote. No.',
            'Quiet is not peace. Quiet is storage.',
            'I can carry {landed} without narrating it.',
            'They want a reaction. A blank face is a reaction they cannot use.',
            'Cheer takes the loss. Willpower takes the notes.',
            'I will speak when the words are mine again.',
            'The less I give them, the less they can replay.',
            'Silence is the only door I still control.'
        ]
    },
    {
        id: 'thank',
        hits: { generosity: 2, cheer: -2, parents: 2 },
        weight: (st) => (st.happy || 0) * 0.5 + 20,
        labels: [
            'Thank them and mean half of it',
            'Give them the grateful scene',
            'Say the line they rehearsed',
            'Hug the decision, not the feeling',
            'Play the good kid for one evening',
            'Thank {decider} like it was a gift',
            'Pay the gratitude tax',
            'Be easy, just this once'
        ],
        thoughts: [
            'Gratitude is a costume. It fits if I do not breathe.',
            'They spent worry, or money, or both. I can spend one thank you.',
            'Half a thank you is still a thank you. The other half stays mine.',
            'Being easy buys quiet. Quiet is useful.',
            'I can love them and still hate the seat. Both can be true. Annoying.',
            'The thank you is for the effort, not the outcome.',
            'Generosity today. The private review stays private.',
            'I will be good at dinner. The rest of the week is unscheduled.'
        ]
    }
];

function schoolReactPick(list, salt) {
    if (!list || !list.length) return '';
    const n = Math.abs(salt) % list.length;
    return list[n];
}

function schoolReactFill(text, story) {
    return String(text || '').replace(/\{(\w+)\}/g, (_, key) => (story[key] != null ? String(story[key]) : ''));
}

function schoolReactStory(s, result) {
    const tree = (s && s.familyTree) || {};
    const mom = tree.mom && tree.mom.name ? tree.mom.name : 'Mom';
    const dad = tree.dad && tree.dad.name ? tree.dad.name : 'Dad';
    const names = { public: 'Public school', private: 'Private school', prep: 'Prep school' };
    const logs = Array.isArray(s && s.logs) ? s.logs : [];
    const recent = logs.find(row => row && row.text) || null;
    const knowledge = typeof sheetValue === 'function' ? sheetValue(s, 'knowledge') : ((s.stats && s.stats.smart) || 0);
    const ambition = typeof sheetValue === 'function' ? sheetValue(s, 'ambition') : 50;
    const cheer = typeof sheetValue === 'function' ? sheetValue(s, 'cheer') : ((s.stats && s.stats.happy) || 50);
    return {
        name: (s && (s.name || s.firstName)) || 'I',
        age: (s && s.age) || 0,
        city: (s && s.city) || 'this city',
        mom,
        dad,
        decider: ((s && s.age) || 0) % 2 === 0 ? dad : mom,
        clicked: names[result && result.clicked] || 'a school',
        landed: names[result && result.landed] || 'this seat',
        scene: (result && result.scene) || 'public-ok',
        recent: recent ? recent.text : 'the year so far',
        knowledge,
        ambition,
        cheer,
        salt: String((s && s.lifeId) || '') + ':' + String((s && s.age) || 0) + ':' + String((result && result.scene) || '')
    };
}

function schoolReactSalt(story, extra) {
    const raw = String(story.salt || '') + ':' + String(extra || '');
    let hash = 0;
    for (let i = 0; i < raw.length; i++) hash = ((hash << 5) - hash + raw.charCodeAt(i)) | 0;
    return hash;
}

const SCHOOL_REACT_STING = {
    win: [
        'The yes is real. My face has not decided.',
        'A win can still feel like someone else\'s idea.',
        'Good news, badly digested.',
        'I got the seat. The feeling is late.'
    ],
    bought: [
        'Money did the talking. I am the receipt.',
        'A bought yes still spends me.',
        'The envelope worked. The taste did not.',
        'Purchased, and expected to sparkle.'
    ],
    refused: [
        'The no is louder than the classroom.',
        'I can hear the door from here.',
        'Refused, and still expected to be pleasant.',
        'The seat I got is the leftover with homework.'
    ],
    hijack: [
        'I asked. They answered with a different building.',
        'My vote was a suggestion. Theirs was a uniform.',
        'Overruled, then told it was love.',
        'The ask is still in my mouth. The seat is not.'
    ],
    miss: [
        'Another door, same hallway.',
        'The list is still walking. I am the luggage.',
        'A no with more nos behind it.',
        'Not finished. Already tired.'
    ]
};

function schoolReactFamily(scene) {
    if (/^bribe-/.test(scene)) return 'bought';
    if (/^hijack-/.test(scene)) return 'hijack';
    if (/^step-/.test(scene)) return 'miss';
    if (/scholarship|paid-|public-ok/.test(scene)) return 'win';
    return 'refused';
}

function schoolReactLine(reaction, story, salt) {
    const label = schoolReactFill(schoolReactPick(reaction.labels, salt), story);
    const thought = schoolReactFill(schoolReactPick(reaction.thoughts, salt + 3), story);
    const stingPool = SCHOOL_REACT_STING[schoolReactFamily(story.scene)] || SCHOOL_REACT_STING.refused;
    const sting = schoolReactPick(stingPool, salt + 7);
    const mood = story.cheer < 45
        ? ' The mood is already thin.'
        : (story.ambition >= 60 ? ' Ambition is taking notes.' : '');
    const memory = story.recent ? ' Last thing that happened: ' + story.recent : '';
    return {
        label: label + ' — ' + story.landed,
        detail: thought + ' ' + sting + mood,
        feed: label + '. Asked for ' + story.clicked + ', got ' + story.landed + ', age ' + story.age + ', ' + story.city + '.',
        thought: thought + ' ' + sting + memory
    };
}

function schoolReactMenu(s, result) {
    const story = schoolReactStory(s, result);
    const start = Math.abs(schoolReactSalt(story, 'menu')) % SCHOOL_REACT.length;
    const chosen = [];
    for (let i = 0; i < 4; i++) chosen.push(SCHOOL_REACT[(start + i) % SCHOOL_REACT.length]);
    return chosen.map((reaction, index) => {
        const line = schoolReactLine(reaction, story, schoolReactSalt(story, reaction.id + index));
        return {
            id: reaction.id,
            label: line.label,
            detail: line.detail,
            weight: reaction.weight,
            run: () => schoolReactApply(reaction, line, story)
        };
    });
}

function schoolReactApply(reaction, line, story) {
    const hits = reaction.hits || {};
    Object.keys(hits).forEach(key => {
        if (key === 'parents') {
            const delta = hits.parents;
            if (state.familyTree && typeof modRelationship === 'function') {
                if (state.familyTree.mom) modRelationship(state.familyTree.mom, delta);
                if (state.familyTree.dad) modRelationship(state.familyTree.dad, delta);
            }
            return;
        }
        if (typeof nudgeCharacter === 'function') nudgeCharacter(key, hits[key]);
    });
    addLog(line.feed, line.thought);
    showToast(line.label);
    if (typeof renderAll === 'function') renderAll();
}
