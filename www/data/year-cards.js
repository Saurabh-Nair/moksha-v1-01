// Year cards. One fallback scene when the birthday opened nothing else.
// Each scene has a bank of lines and at least four real options.

const YEAR_CARD_SCENES = [
    {
        id: 'kid-medal',
        minAge: 0,
        maxAge: 12,
        pill: 'Home',
        title: 'The other kid won something',
        lines: [
            ['Mom, from the kitchen. "{cousin} posted a medal. You posted a nap."', 'I can clap. I can also disappear.'],
            ['The family chat is a trophy case with your name missing.', 'A nap is not a crime. The chat thinks it is.'],
            ['Dad holds up a phone. "Say something nice. Mean it halfway."', 'Halfway is the family dialect.'],
            ['{cousin} got a ribbon. You got leftover cake and a speech.', 'Cake is honest. Speeches are not.'],
            ['Auntie forwarded the medal photo with twelve heart eyes.', 'My thumbs know how to lie. My face does not.'],
            ['The fridge now has two magnets and one of them is not yours.', 'I live here. The magnet does not care.'],
            ['Mom says pride is free. The photo says otherwise.', 'I will clap. I will not write a poem.'],
            ['Someone asks if you are proud. The room waits like a test.', 'I am proud of surviving the question.']
        ],
        choices: [
            { id: 'clap', label: 'Clap in the family chat', detail: 'Cheap peace. A little warmth.', hits: { cheer: 2, generosity: 2 }, rel: { who: 'parent', delta: 3 }, log: 'You clapped for {cousin} in the family chat.', thought: 'The medal is theirs. The peace is mine for an hour.' },
            { id: 'read', label: 'Leave it on read', detail: 'Quiet. The chat notices.', hits: { cheer: -2, willpower: 2 }, rel: { who: 'parent', delta: -3 }, log: 'You left the medal photo on read.', thought: 'Silence is also a reply. Mom heard it.' },
            { id: 'ask', label: 'Ask what the medal was for', detail: 'Curious. Slightly dangerous.', hits: { knowledge: 2, charm: 2 }, log: 'You asked what {cousin}\'s medal was actually for.', thought: 'If it was participation, I want that on the record.' },
            { id: 'own', label: 'Make your own small win', detail: 'Study, a chore, a drawing. Costs the evening.', hits: { knowledge: 2, ambition: 2, cheer: -2 }, energy: 8, log: 'You made a small win of your own and did not post it.', thought: 'No medal. A finished page. That counts in this house, barely.' },
            { id: 'joke', label: 'Joke that naps are a sport', detail: 'Charm up. Pride down.', hits: { charm: 2, cheer: 2, ambition: -2 }, log: 'You told the chat that naps are an Olympic sport.', thought: 'They laughed. I am not sure they were laughing with me.' }
        ]
    },
    {
        id: 'kid-blame',
        minAge: 0,
        maxAge: 12,
        pill: 'House',
        title: 'Something broke',
        lines: [
            ['A glass is on the floor. Every eye in the room auditions you.', 'I did not do it. That has never been the point.'],
            ['Dad says "who." The dog leaves the room. Smart dog.', 'If I tell the truth, someone still pays.'],
            ['Mom finds the pieces and starts collecting names.', 'My name is already in the pile.'],
            ['The good cup is gone. The cheap cup looks guilty by association.', 'I liked that cup. I also like not being grounded.'],
            ['Your sibling is already pointing. Their finger is faster than the truth.', 'Of course they pointed. Pointing is free.'],
            ['The crash was loud. The silence after is louder.', 'I can hear my own pulse making a case.'],
            ['Someone has to say it. The room elected you by staring.', 'I hate democracy.'],
            ['The floor has evidence. The family has a story ready.', 'Stories travel faster than glass.']
        ],
        choices: [
            { id: 'truth', label: 'Say what you saw', detail: 'Clean. Someone gets mad.', hits: { willpower: 2, street: 2 }, log: 'You said what you saw about the broken glass.', thought: 'Truth is a bill. I paid it anyway.' },
            { id: 'cover', label: 'Cover for the other kid', detail: 'Bond up. You take the heat.', hits: { generosity: 2, cheer: -2 }, rel: { who: 'friend', delta: 4 }, log: 'You covered for the other kid after the glass broke.', thought: 'I bought a friend with a scolding. Fair trade, maybe.' },
            { id: 'blame', label: 'Point first', detail: 'Street up. Warmth down.', hits: { street: 2, generosity: -2, charm: -2 }, rel: { who: 'parent', delta: -2 }, log: 'You pointed first when the glass broke.', thought: 'If I wait, I become the story.' },
            { id: 'quiet', label: 'Go quiet and clean it', detail: 'Willpower. Mood dips.', hits: { willpower: 2, cheer: -2 }, log: 'You cleaned the glass and said nothing.', thought: 'The floor is honest. The room is not.' },
            { id: 'joke', label: 'Joke that the cup wanted freedom', detail: 'A laugh. Thin ice.', hits: { charm: 2, cheer: 2 }, log: 'You joked that the cup wanted freedom.', thought: 'They laughed. The grounding is still on the table.' }
        ]
    },
    {
        id: 'teen-run',
        minAge: 13,
        maxAge: 17,
        pill: 'Block',
        title: 'Easy money, easy story',
        lines: [
            ['A kid from the block. "Easy money. Easy story if it goes wrong."', 'My shoes already know this street. My record does not.'],
            ['The offer is cash now and a problem later. Later always collects.', 'I can smell the trap. I can also smell rent in this house.'],
            ['They smile like a receipt. "You in, or you telling?"', 'Both answers have a price.'],
            ['A phone lights up. A pin. A time. No names.', 'Names are how people get caught. Cash is how people get tempted.'],
            ['Someone older is watching from a stoop like a referee.', 'If I walk, I am a story. If I stay, I am a file.'],
            ['The block calls this a favor. Favors here have interest.', 'I know the interest rate. I still counted the cash.'],
            ['"One run. Nobody gets hurt." That sentence has a body count.', 'Nobody is a generous word.'],
            ['Your pocket is empty. Their offer is not.', 'Empty pockets make philosophers. Then they make exceptions.']
        ],
        choices: [
            { id: 'take', label: 'Take the run', detail: 'Cash chance. Heat. Health risk.', hits: { street: 4, notoriety: 2, cheer: 2 }, heat: true, cash: 1, log: 'You took the run on the block.', thought: 'Street smarts +4 if it pays. The street keeps a copy either way.' },
            { id: 'ask', label: 'Ask who else is in', detail: 'Street sense. No cash yet.', hits: { street: 2, knowledge: 2 }, log: 'You asked who else was in before you moved.', thought: 'A name is a door. I wanted to see the room first.' },
            { id: 'sell', label: 'Sell them out for a cleaner name', detail: 'Safe-ish. The block remembers.', hits: { street: 2, generosity: -4, notoriety: 2, willpower: 2 }, tag: 'mixed', log: 'You sold the run out for a cleaner name.', thought: 'Clean is a costume. The block saw the zipper.' },
            { id: 'walk', label: 'Walk home', detail: 'No cash. No file.', hits: { willpower: 2, cheer: -2 }, log: 'You walked home and left the run on the corner.', thought: 'Empty pocket. Intact evening. I can live with that.' },
            { id: 'stall', label: 'Stall and text a friend', detail: 'Time. Maybe backup.', hits: { charm: 2, street: 2 }, rel: { who: 'friend', delta: 2 }, log: 'You stalled the run and texted a friend.', thought: 'Backup is a luxury. I spent the minute anyway.' }
        ]
    },
    {
        id: 'teen-chat',
        minAge: 13,
        maxAge: 17,
        pill: 'Phone',
        title: 'The screenshot already left',
        lines: [
            ['Your name is in a chat you were not invited to. The screenshot was.', 'Privacy died. The funeral is this hallway.'],
            ['Someone cropped your message until it meant something worse.', 'I wrote a sentence. They published a weapon.'],
            ['A friend says "don\'t look." You look.', 'Of course I look. Looking is the injury.'],
            ['The group chat has a nickname for you now. It is not kind.', 'Nicknames stick longer than apologies.'],
            ['Mom asks why your phone is face down. You lie badly.', 'The phone is a crime scene. I am the chalk outline.'],
            ['They want a reply. Silence will be screenshotted too.', 'Every option is content now.'],
            ['A teacher heard a version. The version is not yours.', 'Adults love a finished story.'],
            ['You can feel the school ranking you in real time.', 'Rank is a sport. I did not sign up.']
        ],
        choices: [
            { id: 'reply', label: 'Reply once, cold', detail: 'Street. The chat gets a clip.', hits: { street: 2, charm: -2, notoriety: 2 }, log: 'You replied once, cold, after the screenshot.', thought: 'One line. They will crop that too.' },
            { id: 'joke', label: 'Make it a joke before they do', detail: 'Charm. Pride takes a hit.', hits: { charm: 2, cheer: 2, ambition: -2 }, log: 'You made the screenshot a joke before they could.', thought: 'If I laugh first, they have less to sell.' },
            { id: 'tell', label: 'Tell a parent or teacher', detail: 'Safer. Social cost.', hits: { willpower: 2, cheer: -2 }, rel: { who: 'parent', delta: 2 }, log: 'You told an adult about the screenshot.', thought: 'Snitch is a school word. So is drowning.' },
            { id: 'ignore', label: 'Starve it', detail: 'Willpower. Mood dips.', hits: { willpower: 2, cheer: -2 }, log: 'You starved the screenshot and said nothing.', thought: 'Hunger works on rumors. Slowly. Loudly.' },
            { id: 'friend', label: 'Ask who sent it', detail: 'A name. A new problem.', hits: { street: 2, knowledge: 2 }, log: 'You asked who sent the screenshot.', thought: 'A name turns a rumor into a person. Persons can be answered.' }
        ]
    },
    {
        id: 'adult-credit',
        minAge: 18,
        maxAge: 64,
        pill: 'Work',
        title: 'Someone took the credit',
        lines: [
            ['Your idea is in the meeting. Your name is not.', 'I did the work. They did the smile.'],
            ['The boss says "great teamwork" and looks at the wrong person.', 'Teamwork is theft with a nicer font.'],
            ['A coworker presents your slide like a birth announcement.', 'I should clap. I should also set something on fire. Quietly.'],
            ['The email went out. You are cc\'d like a witness.', 'Witnesses do not get the raise.'],
            ['They thank the room. The room thanks them.', 'I am furniture with a login.'],
            ['Lunch will pretend this is normal. Lunch is lying.', 'Normal is how this building digests people.'],
            ['You can feel the story setting like cheap cement.', 'If I wait a day, the cement wins.'],
            ['HR is a rumor. Pride is a bill. Both are due.', 'I can be professional. I can also keep the receipt.']
        ],
        choices: [
            { id: 'claim', label: 'Claim it in the room', detail: 'Name back. Friction.', hits: { ambition: 2, street: 2, charm: -2 }, log: 'You claimed the work in the room.', thought: 'They heard my name. They also heard the temperature drop.' },
            { id: 'mail', label: 'Send the receipt after', detail: 'Cleaner. Slower.', hits: { knowledge: 2, willpower: 2 }, log: 'You sent the receipt after the meeting.', thought: 'Paper lasts longer than a glare.' },
            { id: 'joke', label: 'Joke and let it slide', detail: 'Peace. Credit stays gone.', hits: { charm: 2, cheer: -2, ambition: -2 }, log: 'You joked and let the credit slide.', thought: 'I kept the peace. The peace kept their name.' },
            { id: 'boss', label: 'Tell the boss privately', detail: 'A door. A risk.', hits: { street: 2, willpower: 2 }, log: 'You told the boss privately whose work it was.', thought: 'Private is safer. Private is also deniable.' },
            { id: 'keep', label: 'Keep the next idea locked', detail: 'Drive down. Self-respect up.', hits: { willpower: 2, ambition: -2, street: 2 }, log: 'You locked the next idea and smiled anyway.', thought: 'They can steal a slide. They cannot steal the next one if I never show it.' }
        ]
    },
    {
        id: 'adult-family',
        minAge: 18,
        maxAge: 64,
        pill: 'Family',
        title: 'A relative needs a number',
        lines: [
            ['A cousin calls. The hello is short. The ask is not.', 'Family is a bank with worse hours.'],
            ['Mom says "just this once." Once has a sequel.', 'I know the sequel. I have paid for it.'],
            ['They need cash by Friday. Friday is a threat with a calendar.', 'My account is not a charity with a PIN.'],
            ['The story is sad. The story is also familiar.', 'Sad and true can share a coat.'],
            ['Dad stays quiet. Quiet is how he votes.', 'I can hear the vote.'],
            ['If I say no, I become the villain at dinner.', 'Dinner villains still eat. They just eat cold.'],
            ['If I say yes, the next call comes faster.', 'Yes is a subscription.'],
            ['They promise to pay back. The promise has no due date.', 'Due dates are for people who plan to pay.']
        ],
        choices: [
            { id: 'give', label: 'Send a small amount', detail: 'Cash leaves. Warmth stays.', hits: { generosity: 4, cheer: -2 }, cash: -1, log: 'You sent a small amount to family.', thought: 'Generosity +4. The account noticed.' },
            { id: 'loan', label: 'Call it a loan, write it down', detail: 'Street. Awkward.', hits: { street: 2, generosity: 2 }, log: 'You called the family money a loan and wrote it down.', thought: 'Paper makes love look like business. Good.' },
            { id: 'no', label: 'Say no', detail: 'Cash stays. Bond dips.', hits: { willpower: 2, generosity: -2 }, rel: { who: 'parent', delta: -3 }, log: 'You said no to the family ask.', thought: 'No is a complete sentence. Dinner will disagree.' },
            { id: 'time', label: 'Offer time, not cash', detail: 'Help. Evening gone.', hits: { generosity: 2, cheer: 2 }, energy: 10, log: 'You offered time instead of cash.', thought: 'Time is money they cannot spend at the store. Still help.' },
            { id: 'stall', label: 'Stall until Friday passes', detail: 'Quiet. They will remember.', hits: { street: 2, cheer: -2 }, rel: { who: 'parent', delta: -2 }, log: 'You stalled the family ask until Friday passed.', thought: 'Delay is a no wearing a nicer shirt.' }
        ]
    },
    {
        id: 'elder-body',
        minAge: 65,
        maxAge: 120,
        pill: 'Body',
        title: 'The stairs filed a complaint',
        lines: [
            ['The stairs used to be furniture. Now they are a meeting.', 'My knees opened the meeting without me.'],
            ['A younger person offers an arm. Pride files a counterclaim.', 'I can take the arm. I can also take the insult. Apparently both.'],
            ['The doctor\'s office sent a reminder with too many exclamation marks.', 'Exclamation marks are how clinics pretend this is fine.'],
            ['You forgot a name and remembered a grudge. Typical.', 'Memory is a thief with favorites.'],
            ['The mirror is honest in a way friends are not.', 'Friends say I look rested. The mirror says I look archived.'],
            ['A nap ambushed you in a chair. The chair won.', 'I used to nap on purpose. Now the nap has a schedule.'],
            ['Someone says "for your age." That phrase should be illegal.', 'For my age, I am still here. That is the statistic.'],
            ['The body wants a quieter year. The year did not ask.', 'I can negotiate. The body has a better lawyer.']
        ],
        choices: [
            { id: 'rest', label: 'Take the slower day', detail: 'Health. Drive dips.', hits: { fitness: -2, cheer: 2, ambition: -2 }, log: 'You took the slower day.', thought: 'The stairs can wait. I cannot keep pretending they cannot.' },
            { id: 'walk', label: 'Walk anyway', detail: 'Body. Energy cost.', hits: { fitness: 2, willpower: 2 }, energy: 8, log: 'You walked anyway.', thought: 'Pride is a terrible trainer. It still got me outside.' },
            { id: 'doctor', label: 'Book the appointment', detail: 'A door to the hospital. No bill yet.', hits: { knowledge: 2, willpower: 2 }, openHospital: true, log: 'You booked the appointment.', thought: 'The reminder wins. I hate that it wins.' },
            { id: 'joke', label: 'Joke about the stairs', detail: 'Mood. Denial with charm.', hits: { charm: 2, cheer: 2 }, log: 'You joked about the stairs.', thought: 'If I laugh, the complaint sounds smaller. It is not smaller.' },
            { id: 'call', label: 'Call someone and admit it', detail: 'Warmth. Pride down.', hits: { generosity: 2, cheer: 2, willpower: -2 }, rel: { who: 'friend', delta: 3 }, log: 'You called someone and admitted the stairs won.', thought: 'Saying it out loud made it real. Real is lighter than pretending.' }
        ]
    },
    {
        id: 'elder-rival',
        minAge: 65,
        maxAge: 120,
        pill: 'Old name',
        title: 'An old rival sent a card',
        lines: [
            ['The envelope is polite. The handwriting is a dare.', 'Decades later, they still know how to knock.'],
            ['They wrote "thinking of you." I do not trust the verb.', 'Thinking can mean remembering. Remembering can mean keeping score.'],
            ['A reunion invite. Your name is spelled correctly. Suspicious.', 'Correct spelling is how traps dress up.'],
            ['They mention the old fight like weather.', 'Weather is never just weather with them.'],
            ['Mom would say forgive. Mom is not the one who lost.', 'Forgiveness is cheaper for the audience.'],
            ['You could go. You could send a better card. You could burn this one.', 'Fire is honest. Cards are politics.'],
            ['The past wants a seat at the table. The table is smaller now.', 'I have fewer evenings to waste on old wars.'],
            ['They signed with the old nickname. That is not nostalgia. That is aim.', 'I remember the nickname. I remember the bill.']
        ],
        choices: [
            { id: 'go', label: 'Go and be civil', detail: 'Charm. Old heat.', hits: { charm: 2, cheer: -2, willpower: 2 }, log: 'You went and stayed civil with the old rival.', thought: 'Civil is a costume. I wore it for one evening.' },
            { id: 'card', label: 'Send a colder card back', detail: 'Street. Score kept.', hits: { street: 2, charm: -2 }, log: 'You sent a colder card back.', thought: 'They started the mail. I finished the tone.' },
            { id: 'forgive', label: 'Write that it is done', detail: 'Warmth. Pride pays.', hits: { generosity: 2, cheer: 2, ambition: -2 }, log: 'You wrote that the old fight is done.', thought: 'Done is a gift. I am not sure I meant it. I sent it anyway.' },
            { id: 'ignore', label: 'Leave the card in a drawer', detail: 'Quiet. The dare sits there.', hits: { willpower: 2, cheer: -2 }, log: 'You left the rival\'s card in a drawer.', thought: 'Drawers are where unfinished wars go to nap.' },
            { id: 'friend', label: 'Show a friend and laugh', detail: 'Mood. The story shrinks.', hits: { cheer: 2, charm: 2 }, rel: { who: 'friend', delta: 2 }, log: 'You showed a friend the rival\'s card and laughed.', thought: 'A witness makes the dare smaller. Good.' }
        ]
    }
];

function yearCardBandScenes(age) {
    const n = Number(age) || 0;
    return YEAR_CARD_SCENES.filter(scene => n >= scene.minAge && n <= scene.maxAge);
}

function yearCardFill(text, vars) {
    return String(text || '').replace(/\{(\w+)\}/g, (_, key) => (vars && vars[key] != null ? String(vars[key]) : ''));
}

function yearCardHash(text) {
    let h = 2166136261;
    const s = String(text || '');
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

function yearCardVars(s) {
    const mom = s.familyTree && s.familyTree.mom;
    const dad = s.familyTree && s.familyTree.dad;
    const friend = (s.friends && s.friends[0]) || null;
    const rival = (s.rivals && s.rivals[0]) || null;
    return {
        name: s.name || 'You',
        city: s.city || 'town',
        mom: (mom && mom.name) || 'Mom',
        dad: (dad && dad.name) || 'Dad',
        cousin: (friend && friend.name) || (rival && rival.name) || 'your cousin',
        friend: (friend && friend.name) || 'a friend',
        rival: (rival && rival.name) || 'an old rival'
    };
}

function yearCardPick(s = state) {
    const scenes = yearCardBandScenes(s.age);
    if (!scenes.length) return null;
    const seed = yearCardHash(`${s.lifeId || s.name || 'life'}|${s.age}|year`);
    const scene = scenes[seed % scenes.length];
    const line = scene.lines[seed % scene.lines.length];
    const vars = yearCardVars(s);
    const choices = scene.choices.slice();
    const start = seed % choices.length;
    const shown = [];
    for (let i = 0; i < choices.length && shown.length < 4; i++) {
        shown.push(choices[(start + i) % choices.length]);
    }
    return {
        scene,
        title: scene.title,
        pill: scene.pill,
        npcLine: yearCardFill(line[0], vars),
        monologue: yearCardFill(line[1], vars),
        choices: shown.map(choice => ({
            ...choice,
            label: yearCardFill(choice.label, vars),
            detail: yearCardFill(choice.detail, vars),
            log: yearCardFill(choice.log, vars),
            thought: yearCardFill(choice.thought, vars)
        }))
    };
}
