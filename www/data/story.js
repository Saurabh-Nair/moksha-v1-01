// Story banks. The writer picks a thought from the beat layer, thread, outcome, and age.
// Birth lines open a new life. Later lines dress the feed. The year door stays untouched.

const STORY_AGE_BANDS = [
    { id: 'infant', max: 3 },
    { id: 'child', max: 12 },
    { id: 'teen', max: 17 },
    { id: 'adult', max: 64 },
    { id: 'elder', max: 200 }
];

function storyAgeBand(age) {
    const n = Number(age) || 0;
    return (STORY_AGE_BANDS.find(band => n <= band.max) || STORY_AGE_BANDS[STORY_AGE_BANDS.length - 1]).id;
}

function storyPick(list) {
    if (!list || !list.length) return '';
    return list[Math.floor(Math.random() * list.length)];
}

function storyPickStable(list, seed) {
    if (!list || !list.length) return '';
    const text = String(seed || '');
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) {
        hash ^= text.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    return list[(hash >>> 0) % list.length];
}

function storyFill(text, vars) {
    return String(text || '').replace(/\{(\w+)\}/g, (_, key) => (vars && vars[key] != null ? String(vars[key]) : ''));
}

const STORY_BIRTH = {
    ordinary: [
        'I arrived the ordinary way, loud and late to my own entrance.',
        'No shortcut. I came in screaming, which felt like a fair review of the lighting.'
    ],
    cesarean: [
        'They took a shortcut. I still arrived like a complaint with lungs.',
        'The room opened early. I did not get a vote, and I used the only protest I had.'
    ],
    early: [
        'I showed up before the calendar agreed. The room was not ready. Neither was I.',
        'Early is a dramatic word for a person who cannot hold their own head.'
    ],
    adopted: [
        'This house took me in. The other door stays shut until a later year wants it.',
        'I was chosen by these people. That is a warmer sentence than it feels at this size.'
    ]
};

const STORY_THOUGHTS = {
    birth: {
        infant: [
            'The lights are rude. The names are already happening around me, and I cannot argue yet.',
            'I do not know these people. I already have notes, and none of them are polite.'
        ]
    },
    year: {
        infant: [
            'Another year happened to me. I mostly attended by drooling, which still counts as a review.',
            'The city did not send a card. The house did the year anyway, loudly.'
        ],
        child: [
            'Another year on the books. I am taller, louder, and still not in charge of anything that matters.',
            'The year moved. I moved with it, mostly because nobody asked if I wanted a quieter plot.'
        ],
        teen: [
            'Another year. I keep waiting to feel older in a useful way. Mostly I just know more ways to be embarrassed.',
            'The calendar flipped. My face did the same thing it always does when a year ends: pretend this one will be different.'
        ],
        adult: [
            'Another year closed. I paid for some of it, ignored some of it, and remembered the parts that stung.',
            'The year did not ask if I was ready. Years never do. I still checked my pockets like that would help.'
        ],
        elder: [
            'Another year. The body keeps a ledger now, and it does not do discounts for charm.',
            'I turned the page again. Some pages are thinner. I still read them like they owe me a better ending.'
        ]
    },
    love_good: {
        teen: [
            'I kept replaying the part where they laughed. I want another night like that, and I hate how obvious that is.',
            'It went well enough that I am already planning the next ask. That is either hope or a hobby. I will take either.'
        ],
        adult: [
            'The night landed. I can still feel the good part, which is inconvenient, because now I want a sequel.',
            'I left lighter than I arrived. That is rare. I should pursue it before my brain talks me out of wanting things.'
        ]
    },
    love_mixed: {
        teen: [
            'Nothing broke. Nothing started either. I am still deciding if that is peace or a warning.',
            'It was fine. Fine is a dangerous word. Fine does not make me text first, and I noticed that.'
        ],
        adult: [
            'The date did its job and then sat down. I am not hurt. I am also not writing poetry. That is information.',
            'We were polite and almost interesting. I can try again, or I can stop spending evenings on almost.'
        ]
    },
    love_bad: {
        teen: [
            'They were polite. Polite is how a no dresses for dinner. I heard it anyway.',
            'I wanted a spark and got a weather report. I can hesitate. Hesitating is allowed.'
        ],
        adult: [
            'The evening cooled in public. I smiled like a professional and filed the feeling under later.',
            'That did not land. I can chase it, or I can keep my dignity and my receipt. Tonight I am leaning toward the receipt.'
        ]
    },
    school: {
        child: [
            'School is a room that keeps score. I am learning the rules, and the rules are mostly about being seen.',
            'I did the school thing. The hallway will remember a version of it, and that version may not be mine.'
        ],
        teen: [
            'School moved again. Rank, friends, and one person who wants a reaction. I felt all three, which is exhausting and useful.',
            'The year at school left a mark. I can chase it or I can pretend hallways forget. Hallways do not forget.'
        ]
    },
    job: {
        adult: [
            'Work wrote another line in a file with my name on it. I smiled. The file did not smile back.',
            'The job moved, or refused to. Either way I felt the building watching, and I hate that I care.'
        ],
        elder: [
            'Work still thinks it owns the day. My back has started filing complaints in a language management does not read.',
            'Another work beat. I have done this long enough to know when a smile is just armor.'
        ]
    },
    health: {
        child: [
            'My body filed a complaint. I do not like being a patient. Patients have to sit still and hear bad nouns.',
            'Something in me went wrong enough to get a name. Names make it real. I wanted it to stay a rumor.'
        ],
        teen: [
            'Health took a swing. I can see a doctor, or I can bargain with a body that does not bargain. I know which one is smarter. I still hate the waiting room.',
            'The sickness has a name now. I keep poking the feeling like it might apologize.'
        ],
        adult: [
            'The body sent a bill. I can pay a doctor, or I can pretend adulthood includes ignoring symptoms. It does not.',
            'Health dipped and the day got smaller. I felt mortal in a fluorescent way, which is the least poetic way to feel mortal.'
        ],
        elder: [
            'The body kept the receipt. At this age every ache arrives with a footnote. I read the footnote twice.',
            'Health moved the wrong way. I am old enough to know that hope is useful and denial is a hobby with a short season.'
        ]
    },
    money: {
        child: [
            'Money moved in the house, and I felt it even if nobody explained the numbers. Kids hear tone before they hear math.',
            'Cash is a grown-up weather system. Today it rained a little, or it did not. I noticed.'
        ],
        teen: [
            'Money showed up or left. Either way I did the math in my head and hated how fast I did it.',
            'Cash changed hands. I told myself it was practical. Practical still feels like a personality I did not order.'
        ],
        adult: [
            'The account moved. I felt richer or smaller for a minute, which is embarrassing, and also the whole point of money.',
            'A bill, a wage, or a risk. Money is never just money. It is a mood with a currency symbol.'
        ]
    },
    family: {
        infant: [
            'These are my people. They talk over me like I am furniture that cries. I am taking notes anyway.',
            'Home is loud and warm and already full of opinions. I cannot answer yet. I am still collecting evidence.'
        ],
        child: [
            'Family did the family thing. I felt looked after, or managed, and those are not the same feeling.',
            'Home moved around me. I wanted to be good, or I wanted to be left alone. Both showed up.'
        ],
        teen: [
            'Family again. Love and surveillance share a kitchen in this house. I ate anyway.',
            'I went home, or home came to me. Either way I left with a feeling I will pretend is smaller than it is.'
        ],
        adult: [
            'Family still knows how to find the old bruise. I visited, or they did. The bond moved. So did my patience.',
            'Home is a place I can leave and still carry. Today I carried it on purpose.'
        ]
    },
    rival: {
        child: [
            'Someone decided I was a problem. I felt it in the room. I can answer it, or I can let it sit. Sitting still is harder than it looks.',
            'A slight landed. I smiled like I did not care. I cared. That is the annoying part.'
        ],
        teen: [
            'They want a reaction. I can give them one, or I can starve the hobby. Both cost something. I felt the cost already.',
            'Rivalry is just attention with teeth. I noticed the teeth. I am still deciding if I bite back.'
        ],
        adult: [
            'Someone kept score without asking me to play. I felt the heat. I can cool it, or I can make it a season.',
            'The slight was small and personal. Those are the ones that stay. I will remember the face.'
        ]
    },
    quest_good: {
        infant: [
            'Something small happened and I survived it. That is the whole review. I would like a snack.',
            'A little comfort arrived. I took it. At this age that is wisdom.'
        ],
        child: [
            'I did a small thing and the day got a little better. Small is allowed. Small is most of childhood.',
            'That helped. I will not write a speech about it. I might do it again, which is the honest version of a speech.'
        ],
        teen: [
            'A small win. I will take it. The year is mostly small wins pretending they are not keeping me alive.',
            'That was fine in a good way. I felt the lift. I do not need every hour to be a plot twist.'
        ],
        adult: [
            'A small useful hour. I spent it, I got something back, and the city did not collapse. That is a decent trade.',
            'It worked. I felt the ordinary relief of a thing going the way it was supposed to. Rare enough to notice.'
        ],
        elder: [
            'A small good thing. At this age I collect those on purpose. The big ones got expensive.',
            'It helped. I noticed. I am old enough to thank a quiet hour without making a speech about gratitude.'
        ]
    },
    quest_bad: {
        child: [
            'That went sideways. I felt it in my stomach first, then in my face. I will remember the order.',
            'The small thing failed. Small failures still sting. I hate that they do.'
        ],
        teen: [
            'That did not work. I can laugh, or I can sulk. I will probably do both, in that order, like a coward with timing.',
            'A bad little hour. I felt stupid, then annoyed, then weirdly awake. Failure has caffeine in it.'
        ],
        adult: [
            'It went wrong in a practical way. I paid for the lesson with mood, health, or pride. The receipt is internal and rude.',
            'A miss. I can dress it up as experience. Experience is just a bruise that learned vocabulary.'
        ],
        elder: [
            'That went poorly. I have less patience for poorly than I used to. The body agrees, loudly.',
            'A bad hour. I have had worse. That does not make this one polite.'
        ]
    },
    quest_quiet: {
        infant: [
            'The hour passed. I was there for it. That is the whole epic.',
            'Quiet happened. I allowed it. Nobody asked my opinion, which is becoming a theme.'
        ],
        child: [
            'I did the thing. The day continued. Not every hour needs a moral. I am still going to remember the feeling.',
            'Ordinary happened. Ordinary is underrated until it goes missing.'
        ],
        teen: [
            'I did it. No fireworks. I can live with a quiet result. Quiet is not the same as empty.',
            'The hour passed without a speech. I noticed anyway. I notice too much. That might be the personality.'
        ],
        adult: [
            'Done. The day did not applaud. I did not need it to. I still checked, which is a little sad and very human.',
            'A plain hour. I spent it. The story did not turn. Sometimes the story is just staying in the room.'
        ],
        elder: [
            'A quiet hour. I used to rush those. Now I count them. That is either wisdom or surrender. I will call it wisdom.',
            'It happened. I was there. At this age that is not nothing.'
        ]
    },
    death: {
        elder: [
            'The life closed. I hope the last feeling was honest. Honest is the only ending that does not insult the years.',
            'This is the last page. I would like it known that I noticed the whole ridiculous beautiful mess.'
        ],
        adult: [
            'The life stopped in the middle of a sentence. That feels rude. Lives are rude that way.',
            'End of the feed. I did not get to finish the argument with myself. Maybe that was the argument.'
        ]
    }
};

function storyThoughtBank(thread, outcome, age) {
    const band = storyAgeBand(age);
    const key = thread === 'love'
        ? (outcome === 'good' ? 'love_good' : outcome === 'bad' ? 'love_bad' : 'love_mixed')
        : thread === 'quest'
            ? (outcome === 'good' ? 'quest_good' : outcome === 'bad' ? 'quest_bad' : 'quest_quiet')
            : thread;
    const book = STORY_THOUGHTS[key] || STORY_THOUGHTS.quest_quiet;
    return book[band] || book.adult || book.teen || book.child || book.infant || STORY_THOUGHTS.quest_quiet.adult;
}

const STORY_FACT_FLOW = [
    {
        test: /^Started life/i,
        lines: [
            'I started this life as {name} in {city}, and the names arrived before I had a vote in any of them. The city is already outside the window, and I am already collecting notes I cannot say out loud.',
            'They wrote my name down and called it a beginning. I am in {city} with a family, a body, and no idea yet which of those will be the plot.'
        ]
    },
    {
        test: /^Born in/i,
        lines: [
            'I arrived in {city} the way the room allowed, loud or quiet, chosen or ordinary, and none of it asked what I wanted. The people who took me home are already the first chapter, whether I like the casting or not.',
            'Birth is a rude opening scene. I got {city}, a house, and a set of adults who already have opinions about who I am going to be.'
        ]
    },
    {
        test: /^Turned \d+/i,
        lines: [
            'I turned {age} and the house treated it like a promotion I never applied for. I am supposed to be further along than last year, and mostly I just know more ways for a year to leave a mark.',
            'Another birthday landed in {city}. Nobody asked if I was ready, which is how years work, and I still checked the room like readiness might be hiding in a corner.'
        ]
    },
    {
        test: /left .+ on read/i,
        lines: [
            'I left {person} on read and told myself silence was cleaner than a reply. It was not cleaner. The message is sitting there like a little unpaid bill, and I already know they will notice.',
            'The phone lit up with {person}, and I let it go dark on purpose. That felt powerful for about a second, then it just felt small, and small things have a way of becoming the story.'
        ]
    },
    {
        test: /answered .+ straight/i,
        lines: [
            'I answered {person} straight, with no costume and no extra performance. It should have been nothing, but a plain reply still changes the temperature between two people, and I felt that after I hit send.',
            'I gave {person} a normal answer and waited to see if normal was enough. Sometimes a simple reply is how a bond stays alive, and sometimes it is how I hide that I have more to say.'
        ]
    },
    {
        test: /told .+ you were thriving/i,
        lines: [
            'I told {person} I was thriving, which is a neat sentence for a stretch that was not neat at all. The lie was easy to send. Living with it is the part that stays in the room after the phone goes dark.',
            'The message to {person} said I was doing great, and my face did not get a vote. I wanted to look fine more than I wanted to be known, and that choice is already sitting heavier than the words.'
        ]
    },
    {
        test: /cleaned the glass/i,
        lines: [
            'I cleaned the glass and said nothing, because in this house a quiet kid gets less trouble than a true one. The room still felt loud after, and I kept replaying the crack like it might tell me who I am supposed to be.',
            'The glass was on the floor and I picked it up without offering a story. Silence kept me out of the blame for a minute, and it also left the real mess sitting in my chest where nobody else has to look at it.'
        ]
    },
    {
        test: /naps are an Olympic/i,
        lines: [
            'I told the chat that naps are an Olympic sport, and they laughed, which should have been the whole win. I am still not sure they were laughing with me, and that little doubt is already louder than the joke.',
            'The nap joke landed, or it looked like it landed. I wanted the room on my side for one second, and now I am replaying faces like a detective with no case and too much pride.'
        ]
    },
    {
        test: /dinner with/i,
        lines: [
            'Dinner with {person} is over, and I am still sorting the evening into what I felt and what I only performed. If it went well I want another night like that, and if it only went politely I need to admit that polite is not the same as wanting more.',
            'I sat across from {person} and tried to read the night while it was still happening. A meal can be a door or a receipt, and I left already knowing which one I hope it was.'
        ]
    },
    {
        test: /movie with/i,
        lines: [
            'The movie with {person} gave us a dark room and an easy excuse not to say the real thing. I left wanting the next scene, or I left knowing I was only borrowing the feeling, and I hate that I can tell the difference.',
            'We watched the film and I watched {person} more than the screen. That is either the start of something or a very expensive maybe, and I am not done deciding which.'
        ]
    },
    {
        test: /still carry this from age/i,
        lines: [
            'I still carry that earlier beat, and memory is just a side story that refused to die. I can pick it up or pretend I forgot, and I already know which one my brain is doing.',
            'That old moment walked back into the room without knocking. I can leave it alone or poke it, and poking it is how sequels happen whether I asked for one or not.'
        ]
    },
    {
        test: /took me home/i,
        lines: [
            '{person} is one of the people who took me home, and the other name in that sentence is already a whole weather system. I do not know them yet. I already have notes, and the notes are mostly about tone, money, and who talks first.',
            'These are the adults who carried me out of the hospital and into a life with jobs, moods, and rules. I cannot answer them yet, which is rude, because I already have opinions.'
        ]
    },
    {
        test: /house already has|only child in the house/i,
        lines: [
            'I arrived into a house that already had a cast, and nobody asked if I wanted a sibling in the opening scene. Sharing starts early here, and quiet was never going to be the plot.',
            'The family was already mid-story when I showed up. That can be a throne or a waiting room, and I will find out which one this house is by watching who gets held first.'
        ]
    },
    {
        test: /Talked with .+ about/i,
        lines: [
            'I talked with {person} about {topic}, and the useful part was the tone under the words. A conversation is how this house tells me who I am allowed to be today, and I listened harder than I let on.',
            'The talk with {person} about {topic} should have been small. It was not small. I left with a feeling I will pretend is lighter than it is, which is how these rooms usually write the next scene.',
            '{person} and I talked about {topic}, and I heard what they were not saying as clearly as what they were. That is either closeness or surveillance, and in a family it is often both at once.'
        ]
    },
    {
        test: /Complimented /i,
        lines: [
            'I complimented {person} and watched the look land. If they took it well, I want to remember that warmth, and if they did not, I already know I will replay the miss longer than the sentence.',
            'A compliment to {person} is a small gift with my fingerprints on it. They took it, or they did not, and either way I learned something about how this bond likes to be touched.'
        ]
    },
    {
        test: /turned down spending time/i,
        lines: [
            '{person} turned down spending time together, and I felt the no even if I could not argue it cleanly. A refusal from someone this close is a whole weather system, and I am still standing in it.',
            'I asked {person} for time and got a no. That should be ordinary. It did not feel ordinary. I am already deciding whether to ask again or pretend I did not want the hour.'
        ]
    },
    {
        test: /Spent time with/i,
        lines: [
            'I spent the hour with {person} and paid attention to whether the bond actually moved or only the clock did. If it landed I want another hour, and if it did not I am still deciding whether that means enough or just enough for today.',
            'Time with {person} should have been simple. It was not simple. I left with a feeling I will pretend is smaller than it is, which is how these things usually start.'
        ]
    }
];

const STORY_FLOW = {
    birth: {
        infant: [
            'The lights are rude, the names are already happening around me, and I cannot argue yet. I do not know these people, and I already have notes, none of them polite.',
            'I arrived into a room that had already decided my first chapter. All I can do is feel it, which is a humiliating amount of plot for someone this small.'
        ]
    },
    year: {
        infant: [
            'I turned {age} and the house treated it like a promotion I never applied for. I am supposed to be further along than last year, and mostly I just know more ways for a year to leave a mark.',
            'Another birthday landed in {city}. Nobody asked if I was ready, which is how years work, and I still checked the room like readiness might be hiding in a corner.'
        ],
        child: [
            'Another year closed and I am taller, louder, and still not in charge of anything that matters. I carried last year into this one, which is either growing up or just not being allowed to put it down.',
            'The calendar flipped and the house expected a slightly better version of me. I can try that, or I can keep being the kid who notices too much and says too little.'
        ],
        adult: [
            'Another year closed in {city}, and I paid for some of it, ignored some of it, and remembered the parts that stung. The calendar did not ask if I was ready, and I still checked my pockets like that would help.',
            'The year moved and I moved with it, mostly because nobody offered a quieter plot. I am carrying last year into this one, which is either continuity or a bad habit with better branding.'
        ]
    },
    love: {
        teen: [
            'This thing with {person} moved, and I felt it more than I meant to show. I can lean in or I can pretend it was only an evening, and pretending is already starting to feel like work.',
            'Whatever just happened with {person} is still in the room with me. I want to know if this is a door I should walk through, or a feeling I should leave alone before it starts asking for sequels.'
        ],
        adult: [
            'The beat with {person} landed in my chest before it landed in the story. I can pursue it or keep my dignity and my receipt, and tonight those two options are arguing like they both pay rent.',
            'Whatever just happened with {person} is still warm. I want another hour if it was good, and if it was only polite I need to admit that polite is not the same as wanting more.'
        ]
    },
    school: {
        child: [
            'School did the school thing again, which means being seen, being scored, and hoping the hallway likes my version of the day. I felt it, and I am already writing a smaller story than the one they will tell.',
            'The school hour left a mark I can chase or ignore. Kids remember tone longer than lessons, and I am carrying the tone home like homework I did not ask for.'
        ],
        teen: [
            'School did the school thing again, which means rank, friends, and at least one person who wants a reaction. I felt all three, and the hallway will remember a version of this that may not be mine.',
            'The year at school left a mark I can chase or ignore. Hallways do not forget as cleanly as I pretend they do, and I am already writing the next scene in my head.'
        ]
    },
    job: {
        adult: [
            'Work wrote another line in a file with my name on it, and I smiled because that is what the building expects. The file did not smile back, and I hate that I care what a building thinks of me.',
            'The job moved or refused to, and either way I felt watched. I can chase the next rung or I can keep my head down, and both choices are already arguing in my chest.'
        ]
    },
    health: {
        infant: [
            'My body did something the adults noticed, and names make these things real even when I wanted them to stay weather. I hate being a patient this small, because patients have to sit still and hear bad nouns.',
            'Something in me went wrong enough to get attention. Attention is not the same as comfort, and I already know the difference.'
        ],
        adult: [
            'My body filed a complaint, and names make these things real even when I wanted them to stay rumors. I can see a doctor or bargain with a body that does not bargain, and I already know which one is smarter.',
            'Health moved and the day got smaller around it. I felt mortal in a fluorescent way, which is the least poetic way to feel mortal, and I am still hoping this is a short chapter.'
        ]
    },
    money: {
        infant: [
            'Money moved in the house, and I felt the tone even if nobody explained the numbers. Kids hear weather before they hear math, and today the weather changed.',
            'Cash is a grown-up storm. I cannot spend it, and I can still feel when the room gets tighter around it.'
        ],
        adult: [
            'Money moved, and I felt richer or smaller for a minute, which is embarrassing and also the whole point of money. A bill, a wage, or a risk is never just a number. It is a mood with a currency symbol, and today it picked mine.',
            'Cash changed hands and I did the math faster than I wanted to. I told myself it was practical, and practical still feels like a personality I did not order.'
        ]
    },
    family: {
        infant: [
            'The house moved around me and I felt looked after or managed, which are not the same feeling even when they arrive in the same arms. I cannot answer yet. I am still collecting evidence.',
            'Family did the family thing, loud and warm and already full of opinions. I wanted to be held or I wanted to be left alone, and both showed up before I had words for either.',
            'Home is already a plot. These people talk over me like I am furniture that cries, and I am taking notes anyway.'
        ],
        child: [
            'Family did the family thing, and I felt looked after or managed, which are not the same feeling even when they share a kitchen. I wanted to be good, or I wanted to be left alone, and both showed up.',
            'Home moved around me and I carried it, because kids do not get to put a house down just because the feeling is heavy.'
        ],
        adult: [
            'Family still knows how to find the old bruise, and I felt looked after or managed, which are not the same feeling. Home is a place I can leave and still carry, and today I carried it on purpose.',
            'The house moved around me and I wanted to be good or I wanted to be left alone. Both showed up, which is how family usually writes a scene: love and surveillance sharing a table.'
        ]
    },
    rival: {
        child: [
            'Someone decided I was a problem, and I felt it in the room before anyone said it cleanly. I can answer it or starve the hobby, and both cost something I already felt in my face.',
            'The slight was small and personal, which are the ones that stay. I smiled like I did not care, and I cared, and that is how a rivalry learns my name.'
        ],
        adult: [
            'Someone kept score without asking me to play, and I felt the heat. I can cool it or make it a season, and both choices are already sitting in the room.',
            'The slight was small and personal, which are the ones that stay. I will remember the face, even if I pretend the evening was only ordinary.'
        ]
    },
    quest: {
        infant: [
            'Something small happened and I survived it, which is the whole review at this size. I still noticed how it felt, and noticing is how a little hour becomes part of the story.',
            'The hour passed and I was there for it. Quiet is not empty when you are this new, and I am already keeping the feeling even if I cannot name it.'
        ],
        adult: [
            'I did the thing and the day continued, which should have been enough. It was not quite enough, because I still noticed how it felt, and noticing is how a small hour becomes part of the story.',
            'The hour passed and I was there for it. Not every beat needs a moral, but this one still left a taste, and I am going to remember the taste longer than the task.'
        ]
    },
    death: {
        adult: [
            'The life closed, and I hope the last feeling was honest, because honest is the only ending that does not insult the years. I noticed the whole ridiculous beautiful mess, and that will have to be enough.',
            'The feed stopped in the middle of a sentence, which feels rude, and lives are rude that way. I did not get to finish the argument with myself. Maybe that argument was the life.'
        ]
    }
};

function storyFlowBank(thread, outcome, age) {
    const band = storyAgeBand(age);
    const book = STORY_FLOW[thread] || STORY_FLOW.quest;
    if (Array.isArray(book)) return book;
    return book[band] || book.adult || book.teen || book.child || book.infant || STORY_FLOW.quest.adult;
}

function storyFactLines(text) {
    const line = String(text || '');
    const hit = STORY_FACT_FLOW.find(row => row.test.test(line));
    return hit ? hit.lines : null;
}
