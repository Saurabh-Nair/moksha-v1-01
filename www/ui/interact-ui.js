// One interaction window. Chat, compliment, spend time, and befriend are the base.
// Flirt, conflict, money, and help appear when that person and that part of life allow them.

function interactPick(list) {
    return list[Math.floor(Math.random() * list.length)];
}

function interactRole(person) {
    return (person && person.role) || '';
}

function interactFamilyElder(person) {
    return /mother|father|grandmother|grandfather/i.test(interactRole(person));
}

function interactSibling(person) {
    return /sibling|twin/i.test(interactRole(person));
}

function interactProfessionalTarget(person) {
    if (!person) return false;
    if (person.isFaculty || person.isManager) return true;
    if (person.careerSeat === 'boss' || person.careerSeat === 'skip') return true;
    return (person.strictness || 0) >= 65;
}

function interactChatGoodChance(person) {
    const rel = person.rel || 0;
    if (person.tier === 'Rival' || person.rivalTarget === 'you') return 32;
    if (rel >= 75 && !interactSibling(person)) return 84;
    if (rel >= 50) return 70;
    return 60;
}

function interactButton(label, detail, run, tone) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `p-2.5 rounded-xl bg-appbg hover:bg-surface border text-left ${tone || 'border-slate-700'}`;
    const title = document.createElement('div');
    title.className = 'text-xs font-bold text-white';
    title.textContent = label;
    const sub = document.createElement('div');
    sub.className = 'text-[10px] text-slate-400 font-normal mt-0.5';
    sub.textContent = detail;
    btn.append(title, sub);
    btn.onclick = run;
    return btn;
}

function interactRefresh(person, view) {
    if (person) person.interactView = view || null;
    if (typeof renderAll === 'function') renderAll();
    if (person && typeof openPersonModal === 'function') openPersonModal(person);
}

function interactNudge(key, delta) {
    if (delta && typeof nudgeCharacter === 'function') nudgeCharacter(key, delta);
}

function interactStat(key) {
    if (key === 'professionalism') return state.professionalism || 0;
    if (key === 'happy' || key === 'smart' || key === 'looks' || key === 'health' || key === 'energy') {
        return (state.stats && state.stats[key]) || 50;
    }
    if (key === 'notoriety' && state.character && state.character.notorietyTag === 'infamous') return 80;
    if (typeof sheetValue === 'function') return sheetValue(state, key);
    return 50;
}

function interactLens(lines) {
    for (let i = 0; i < (lines || []).length; i++) {
        const row = lines[i];
        const value = interactStat(row.key);
        if (value >= 68 && row.high) return row.high;
        if (value <= 36 && row.low) return row.low;
    }
    return '';
}

const INTERACT_VOICE = {
    chat_good: {
        fallback: 'It sat well. I wanted another minute of it.',
        lines: [
            { key: 'knowledge', high: 'I followed the thread. It made sense, and so did they.' },
            { key: 'street', high: 'I heard what they were not saying. That was the useful part.' },
            { key: 'charm', high: 'I liked how easy it was to keep them talking.' },
            { key: 'cheer', high: 'I left lighter. I want more talks like that.', low: 'It was fine. I still walked away heavier than I went in.' },
            { key: 'willpower', low: 'I agreed with more of it than I meant to.' }
        ]
    },
    chat_bad: {
        fallback: 'I keep replaying the last thing I said.',
        lines: [
            { key: 'knowledge', high: 'I was sure I was right. That did not fix the silence after.' },
            { key: 'street', high: 'I saw the fight coming and still walked into it.' },
            { key: 'willpower', high: 'I held my line. The quiet after feels expensive.', low: 'I folded halfway through and still lost the mood.' },
            { key: 'cheer', low: 'Of course it turned. The good ones do not last on me.' },
            { key: 'professionalism', high: 'That was sloppy for the room we were in.' }
        ]
    },
    compliment_zero: {
        fallback: 'I meant it. They let it pass, and that is an answer.',
        lines: [
            { key: 'charm', high: 'I usually land these. This one slid off.', low: 'The words were fine. The timing was mine, and it was off.' },
            { key: 'professionalism', high: 'It sounded like I wanted something. I heard it too.' },
            { key: 'street', high: 'They clocked it. A compliment from here is a question.' },
            { key: 'cheer', low: 'I offered something warm and got the room temperature back.' }
        ]
    },
    compliment_hit: {
        fallback: 'They took it. I will remember the look.',
        lines: [
            { key: 'generosity', high: 'I wanted them to hear it. That was the whole point.' },
            { key: 'charm', high: 'It landed. I can feel when it does.' },
            { key: 'ambition', high: 'Useful, if I do not spend the same line again this week.' },
            { key: 'cheer', low: 'They smiled. I am still waiting to feel as pleased as they looked.' }
        ]
    },
    time_yes: {
        fallback: 'I lost track of the hour. That almost never happens.',
        lines: [
            { key: 'generosity', high: 'I was glad they said yes. I had the time, and I wanted to spend it.' },
            { key: 'cheer', high: 'The hour felt easy. I want another one.', low: 'It was good. I am still waiting to feel as good as it looked.' },
            { key: 'charm', high: 'We filled the time without forcing it.' },
            { key: 'fitness', high: 'Moving with someone else beats doing it alone.' }
        ]
    },
    time_no: {
        fallback: 'The no stung more than I let show.',
        lines: [
            { key: 'cheer', low: 'I knew they might say no. I asked, and I still felt it.' },
            { key: 'charm', low: 'I asked like someone who expected the no.' },
            { key: 'willpower', high: 'They said no. I can spend the hour on something that wants me.' },
            { key: 'street', high: 'The refusal was already in their face. I asked anyway.' }
        ]
    },
    friend_yes: {
        fallback: 'I have someone to call now. That changes the week.',
        lines: [
            { key: 'cheer', high: 'A friend. I needed one more than I said out loud.' },
            { key: 'street', high: 'They meant the yes. I can tell when a yes is a stall.' },
            { key: 'charm', high: 'I asked cleanly, and they came with me.' },
            { key: 'willpower', low: 'I almost took the question back. I am glad I left it there.' }
        ]
    },
    friend_no: {
        fallback: 'I put the question out there. They put it back.',
        lines: [
            { key: 'cheer', low: 'Another no. I know the shape of it now.' },
            { key: 'charm', low: 'I asked too plainly. The need was sitting on the words.' },
            { key: 'willpower', high: 'They said no. I will not ask a second time.' },
            { key: 'street', high: 'I heard the no before they finished the sentence.' }
        ]
    },
    friend_already: {
        fallback: 'They are already with me. The question was the funny part.',
        lines: [
            { key: 'cheer', high: 'I already have them. I do not need a new yes.' },
            { key: 'knowledge', high: 'I knew the answer and asked anyway. Habit.' }
        ]
    },
    flirt_yes: {
        fallback: 'Something opened. I want to see where it goes.',
        lines: [
            { key: 'lust', high: 'I wanted them to notice. They did, and I am not finished.' },
            { key: 'charm', high: 'The look worked. I felt it leave me and land.' },
            { key: 'willpower', low: 'I should have stopped at the joke. I did not want to.' },
            { key: 'cheer', high: 'It felt bright. I am still smiling at it.' }
        ]
    },
    flirt_no: {
        fallback: 'They let it die, and I felt the air go out of it.',
        lines: [
            { key: 'lust', high: 'I wanted it more than they did. That showed.' },
            { key: 'charm', low: 'I pushed. A lighter touch would have waited.' },
            { key: 'willpower', high: 'I can leave it there. The want does not get a second try today.' },
            { key: 'cheer', low: 'Of course it died. I felt foolish for hoping.' }
        ]
    },
    flirt_young: {
        fallback: 'The thought was there. The age is not.',
        lines: [
            { key: 'willpower', high: 'I stopped myself. That was the right stop.' },
            { key: 'lust', high: 'The want showed up early. I put it down.' }
        ]
    },
    flirt_wrong: {
        fallback: 'That door does not open. I knew it while I was reaching.',
        lines: [
            { key: 'knowledge', high: 'I knew the shape of the mistake before I made it.' },
            { key: 'willpower', high: 'I turned it off. Some people stay family, or boss, or gone.' }
        ]
    },
    date: {
        fallback: 'The outing made the flirt real. I am still in it.',
        lines: [
            { key: 'lust', high: 'Sitting across from them made the want louder.' },
            { key: 'charm', high: 'I knew how to keep the night easy.' },
            { key: 'generosity', high: 'I wanted the night to be good for them, not only for me.' },
            { key: 'cheer', low: 'It was a good night. I am still braced for it to spoil.' }
        ]
    },
    rival: {
        fallback: 'That is a rival now. I felt the door close.',
        lines: [
            { key: 'street', high: 'I made an enemy on purpose. I know what that costs.' },
            { key: 'cheer', low: 'Another person who will not be glad to see me.' },
            { key: 'willpower', high: 'I can live with an enemy. I said what I said.' },
            { key: 'generosity', high: 'I pushed a friend into this. I can feel the loss of them.' }
        ]
    },
    insult: {
        fallback: 'I wanted the last word. The room got colder after I had it.',
        lines: [
            { key: 'generosity', high: 'That was meaner than I am. I heard myself and kept going.' },
            { key: 'willpower', low: 'It came out before I decided to say it.' },
            { key: 'street', high: 'I wanted them smaller. It worked, and it will cost me.' },
            { key: 'notoriety', high: 'People will repeat that. I said it with my name on it.' },
            { key: 'cheer', low: 'I was already sour. They caught the spill.' }
        ]
    },
    prank: {
        fallback: 'It was stupid, and it worked.',
        lines: [
            { key: 'cheer', high: 'We both laughed. I needed that more than the joke.' },
            { key: 'street', high: 'I picked a joke they could survive. That was the skill.' },
            { key: 'charm', high: 'The timing was the whole trick.' }
        ]
    },
    prank_sour: {
        fallback: 'I thought it was funny until their face changed.',
        lines: [
            { key: 'professionalism', high: 'I knew a professional would not laugh. I did it anyway.' },
            { key: 'street', high: 'Wrong room for a joke. I saw that and still told it.' },
            { key: 'knowledge', high: 'I can explain why it failed. I still did it.' },
            { key: 'cheer', low: 'Even the joke came out mean. I heard it.' }
        ]
    },
    rumor: {
        fallback: 'I wanted them talked about. Now they will be.',
        lines: [
            { key: 'street', high: 'A story like that walks. I pointed it and stepped aside.' },
            { key: 'notoriety', high: 'My name is already loud. This makes it louder.' },
            { key: 'generosity', high: 'I should have kept it. I can still hear myself telling it.' },
            { key: 'ambition', high: 'One story can move a chair. I hope it moves theirs.' }
        ]
    },
    assault: {
        fallback: 'I went at them. The faces of the people watching are what stay.',
        lines: [
            { key: 'willpower', low: 'I lost the hold I usually have. People saw the part I cannot take back.' },
            { key: 'notoriety', high: 'Everyone will know. That is the part that stays.' },
            { key: 'fitness', high: 'I was the stronger one. That is the worst reason it went that way.' },
            { key: 'cheer', low: 'I was already gone before I moved. The anger had the wheel.' }
        ]
    },
    blackmail_back: {
        fallback: 'They told someone. The quiet I wanted is gone.',
        lines: [
            { key: 'street', high: 'I had the lever and I misjudged the hand on the other end.' },
            { key: 'knowledge', high: 'I knew the risk and priced it wrong.' },
            { key: 'willpower', low: 'I wanted the power more than I wanted the secret kept.' },
            { key: 'notoriety', high: 'Now the story includes me. I handed them that.' }
        ]
    },
    blackmail_hold: {
        fallback: 'They went cold and said nothing. That is the deal I made.',
        lines: [
            { key: 'generosity', high: 'It worked, and I do not like that it worked.', low: 'They stayed quiet. I can live with what that makes me.' },
            { key: 'street', high: 'The hold is real. I should not pull it twice.' },
            { key: 'willpower', high: 'I set the terms. I will remember I set them.' }
        ]
    },
    frame_back: {
        fallback: 'It slipped. I can feel it pointing back at me.',
        lines: [
            { key: 'street', high: 'I built it too neat. Neat stories point at the builder.' },
            { key: 'knowledge', high: 'The holes were obvious once someone looked. I left them.' },
            { key: 'notoriety', high: 'My name was already in the room. Of course it stuck to me.' }
        ]
    },
    frame_stick: {
        fallback: 'They took the fall. I am not proud, and I am not done with it.',
        lines: [
            { key: 'ambition', high: 'One less person in the way. I will not say that out loud.' },
            { key: 'generosity', high: 'It stuck. I keep checking whether I can still look at them.' },
            { key: 'street', high: 'The story held. I know exactly which piece did the holding.' },
            { key: 'willpower', low: 'I wanted out of the blame. I pushed it onto them.' }
        ]
    },
    help_work: {
        fallback: 'Their pile got smaller. Mine felt lighter too.',
        lines: [
            { key: 'ambition', high: 'This is how the building sees you. I meant the help, and I know the rest.' },
            { key: 'knowledge', high: 'I knew the work. Sharing it felt like the right use of that.' },
            { key: 'professionalism', high: 'This is the job. I took a piece of theirs and finished it.' },
            { key: 'generosity', high: 'They were buried. I had hands free.' }
        ]
    },
    help_school: {
        fallback: 'They needed a hand. I had one.',
        lines: [
            { key: 'knowledge', high: 'I could see the next step. Showing it felt good.' },
            { key: 'generosity', high: 'I wanted them to get through it. The credit can be theirs.' },
            { key: 'cheer', high: 'Helping them lifted my own afternoon.' },
            { key: 'ambition', high: 'Being the one who helps is a reputation. I will take it.' }
        ]
    },
    help_none: {
        fallback: 'I looked for a way in and there was no task waiting.',
        lines: [
            { key: 'knowledge', high: 'Nothing on their plate needed what I know.' },
            { key: 'generosity', high: 'I wanted to be useful and had nowhere to put it.' }
        ]
    },
    give: {
        fallback: 'It left my pocket. I hope it lands where I meant.',
        lines: [
            { key: 'generosity', high: 'The money was the easy part. I wanted them all right.', low: 'I counted it twice before I handed it over.' },
            { key: 'ambition', high: 'A gift with my name on it. I noticed that thought and gave it anyway.' },
            { key: 'willpower', high: 'I decided the number and I did not claw it back.' }
        ]
    },
    give_empty: {
        fallback: 'I reached to give and my hands were empty.',
        lines: [
            { key: 'generosity', high: 'I wanted to help and I had nothing to hand over.' },
            { key: 'cheer', low: 'Empty pockets on top of the ask. It fits the day.' },
            { key: 'street', high: 'I should have checked the cash before I offered.' }
        ]
    },
    loan_out: {
        fallback: 'It is theirs for now. I will want it back.',
        lines: [
            { key: 'street', high: 'Terms, interest, a date. I will remember the date.' },
            { key: 'generosity', high: 'I called it a loan so they could take it. I may never collect.' },
            { key: 'willpower', high: 'I wrote the terms. I intend to keep them.' },
            { key: 'knowledge', high: 'The numbers are clear. The trust is the part I cannot calculate.' }
        ]
    },
    loan_yes: {
        fallback: 'They handed it over. I felt the weight of paying it back.',
        lines: [
            { key: 'willpower', high: 'I will pay this on the terms. I decided that as I took it.' },
            { key: 'cheer', low: 'Relief and shame arrived together.' },
            { key: 'ambition', high: 'This buys time. I know what I have to turn it into.' },
            { key: 'street', high: 'A favor with a due date is still a favor with a due date.' }
        ]
    },
    loan_no: {
        fallback: 'They said no. I felt smaller for asking.',
        lines: [
            { key: 'cheer', low: 'I expected the no. It still landed.' },
            { key: 'willpower', high: 'I asked once. I can find another way.' },
            { key: 'street', high: 'I saw the refusal in how long they paused.' },
            { key: 'knowledge', high: 'The amount was too much for what we are to each other.' }
        ]
    },
    loan_block: {
        fallback: 'The ask died before they could answer. I already knew the limit.',
        lines: [
            { key: 'knowledge', high: 'I knew the cap and I still opened my mouth.' },
            { key: 'willpower', low: 'I keep asking the same people. That is the tell.' },
            { key: 'street', high: 'Pushing a closed door only marks you as the one who pushes.' }
        ]
    },
    allowance_yes: {
        fallback: 'They gave it. I felt looked after, and a little young.',
        lines: [
            { key: 'cheer', high: 'It felt like being taken care of. I needed that.' },
            { key: 'ambition', high: 'Their money is a bridge. I do not want to live on the bridge.' },
            { key: 'willpower', low: 'I asked because it was easier than earning it.' },
            { key: 'generosity', high: 'I will remember this when they need something from me.' }
        ]
    },
    allowance_no: {
        fallback: 'They turned me down. The house felt tighter after.',
        lines: [
            { key: 'cheer', low: 'A no from home sits heavier than a no from anyone else.' },
            { key: 'willpower', high: 'Fine. I will stop asking and start covering it myself.' },
            { key: 'street', high: 'I heard the lecture under the no.' },
            { key: 'knowledge', high: 'I have asked too often. The odds were telling me that.' }
        ]
    },
    allowance_block: {
        fallback: 'I cannot ask again yet. I knew that and still wanted to.',
        lines: [
            { key: 'willpower', high: 'The cooldown is the rule. I can wait it out.' },
            { key: 'cheer', low: 'Even the chance to ask is closed. That stings.' }
        ]
    },
    snitch: {
        fallback: 'I carried someone else’s trouble upstairs. My name is on the trip.',
        lines: [
            { key: 'street', high: 'I picked the listener on purpose. I know what they do with a story.' },
            { key: 'ambition', high: 'If the chair moves, I want to be the one who stayed standing.' },
            { key: 'generosity', high: 'I told it and I can already see their face when they find out.' },
            { key: 'willpower', low: 'I wanted the problem off me. Passing it up was the easy exit.' },
            { key: 'professionalism', high: 'This is how a building eats people. I just fed it.' }
        ]
    },
    snitch_block: {
        fallback: 'The story had nowhere new to go. I still wanted to tell it.',
        lines: [
            { key: 'street', high: 'Repeating it this year only marks me as the source.' },
            { key: 'knowledge', high: 'I already used that door. A second knock is the mistake.' }
        ]
    },
    fired: {
        fallback: 'The job ended in the same breath as the story. I felt that coming.',
        lines: [
            { key: 'street', high: 'I knew the odds and I still put my name on it.' },
            { key: 'willpower', high: 'I said it. The building answered. I can live with the order of those two facts.' },
            { key: 'ambition', high: 'A title is gone. The climb just got longer.' },
            { key: 'cheer', low: 'I am out. The day already felt like this.' }
        ]
    }
};

function interactThought(scene, person, extra) {
    const book = INTERACT_VOICE[scene];
    if (!book) return 'I will remember this.';
    const activity = extra && extra.activity;
    let line = '';
    if (scene === 'time_yes' && activity === 'a workout' && interactStat('fitness') >= 68) {
        line = 'My body wanted the work. Having them there made it better.';
    } else if (scene === 'time_yes' && activity === 'reading in the same room' && interactStat('knowledge') >= 68) {
        line = 'The quiet was the good part. I did not need to perform.';
    } else if (scene === 'time_yes' && activity === 'cooking' && interactStat('generosity') >= 68) {
        line = 'I liked feeding someone. The meal was the excuse.';
    } else if (scene === 'help_school' && activity === 'sports practice' && interactStat('fitness') >= 68) {
        line = 'My body knows this. Showing them was easy.';
    } else if (scene === 'help_school' && (activity === 'studying' || activity === 'exam prep') && interactStat('knowledge') >= 68) {
        line = 'I could explain it. That felt like a good use of what I know.';
    } else if (scene === 'help_school' && activity === 'the annual function' && interactStat('charm') >= 68) {
        line = 'I like being the one who shows up when there is a room watching.';
    } else {
        line = interactLens(book.lines) || book.fallback;
    }
    const name = (person && person.name) || 'them';
    return String(line).split('{name}').join(name);
}

function interactRecord(text, scene, person, extra) {
    addLog(text, interactThought(scene, person, extra));
}

function interactStamp(scene, person, extra) {
    const entry = state.logs && state.logs[0];
    if (!entry || entry.thought) return;
    entry.thought = interactThought(scene, person, extra);
    if (typeof renderLifeFeed === 'function') renderLifeFeed();
}

function interactAfterSnitch(result, person) {
    const logs = state.logs || [];
    if (result && result.ok === false) {
        if (result.reason && !(logs[0] && logs[0].text === result.reason)) interactRecord(result.reason, 'snitch_block', person);
        return;
    }
    if (result && result.fired) {
        if (logs[0] && !logs[0].thought) logs[0].thought = interactThought('fired', person);
        if (logs[1] && !logs[1].thought) logs[1].thought = interactThought('snitch', person);
    } else if (logs[0] && !logs[0].thought) {
        logs[0].thought = interactThought('snitch', person);
    }
    if (typeof renderLifeFeed === 'function') renderLifeFeed();
}

function interactChat(person) {
    const topics = ['the week', 'money', 'family', 'a show', 'work', 'school', 'nothing in particular', 'old stories'];
    const goodFeel = ['lighter', 'closer', 'amused', 'understood', 'hopeful'];
    const topic = interactPick(topics);
    const good = Math.random() * 100 < interactChatGoodChance(person);
    if (good) {
        const res = modRelationship(person, 6, state, { activityKey: 'rel_chat' });
        person.interactionsThisYear = (person.interactionsThisYear || 0) + 1;
        person.drifted = false;
        if (typeof evaluateFriendTier === 'function') evaluateFriendTier(person);
        modStat('happy', 4, { activityKey: `rel_chat_${person.id}` });
        interactNudge('charm', 2);
        interactRecord(`Talked with ${person.name} about ${topic} and felt ${interactPick(goodFeel)} about it.`, 'chat_good', person);
        showToast(res.applied > 0 ? `Chat (+${res.applied}%)` : 'The chat held');
    } else {
        modRelationship(person, interactSibling(person) || (person.rel || 0) < 35 ? -8 : -5, state, { activityKey: 'rel_chat_bad' });
        person.interactionsThisYear = (person.interactionsThisYear || 0) + 1;
        modStat('happy', -4, { activityKey: `rel_chat_bad_${person.id}` });
        interactNudge('cheer', -2);
        if (interactProfessionalTarget(person) && typeof state.professionalism === 'number') {
            state.professionalism = Math.max(0, (state.professionalism || 0) - 2);
        }
        interactRecord(`Talked with ${person.name} about ${topic}. It turned into a disagreement.`, 'chat_bad', person);
        showToast('That went badly');
    }
    interactRefresh(person);
}

function interactCompliment(person) {
    const closed = ['Studious', 'Ambitious', 'Loyal'].includes(person.vibe);
    const open = ['Chill', 'Witty', 'Bold', 'Creative'].includes(person.vibe);
    const opposite = person.gender && state.gender && person.gender !== state.gender;
    const stranger = (person.rel || 0) < 35;
    let zero = 8;
    if (interactProfessionalTarget(person)) zero = 42 + Math.round((state.professionalism || 0) * 0.35);
    if (opposite && stranger) zero = Math.max(zero, 58);
    if (!opposite && closed && stranger) zero = Math.max(zero, 46);
    if (open && !interactProfessionalTarget(person)) zero = Math.min(zero, 14);
    if (!interactProfessionalTarget(person) && (person.strictness || 100) < 45) zero = Math.min(zero, 18);
    if (Math.random() * 100 < clamp(zero, 0, 88)) {
        interactRecord(`Complimented ${person.name}. It did not move them.`, 'compliment_zero', person);
        showToast('No effect');
        interactRefresh(person);
        return;
    }
    const res = modRelationship(person, 6, state, { activityKey: 'rel_compliment' });
    person.interactionsThisYear = (person.interactionsThisYear || 0) + 1;
    interactNudge('charm', 2);
    if (interactProfessionalTarget(person) && state.hadCareer) state.professionalism = clamp((state.professionalism || 0) + 1);
    interactRecord(`Complimented ${person.name}. They took it well.`, 'compliment_hit', person);
    showToast(res.applied > 0 ? `Compliment (+${res.applied}%)` : 'They heard it');
    interactRefresh(person);
}

function interactSpendTime(person) {
    const activities = [
        { name: 'a long walk', happy: 4, fitness: 2 },
        { name: 'cooking', happy: 5, generosity: 2 },
        { name: 'board games', happy: 4, charm: 2 },
        { name: 'the market', happy: 3 },
        { name: 'a workout', happy: 2, fitness: 4 },
        { name: 'reading in the same room', happy: 2, knowledge: 2 }
    ];
    const accept = Math.random() * 100 < Math.max(20, interactChatGoodChance(person) - 8);
    if (!accept) {
        modRelationship(person, -3, state, { activityKey: 'rel_time_no' });
        modStat('happy', -6, { activityKey: `rel_time_no_${person.id}` });
        interactNudge('cheer', -2);
        interactRecord(`${person.name} turned down spending time together.`, 'time_no', person);
        showToast('They said no');
        interactRefresh(person);
        return;
    }
    const act = interactPick(activities);
    const res = modRelationship(person, 7, state, { activityKey: 'rel_spend_time' });
    person.interactionsThisYear = (person.interactionsThisYear || 0) + 1;
    person.drifted = false;
    modStat('happy', act.happy, { activityKey: `rel_spend_${person.id}` });
    if (act.fitness) interactNudge('fitness', act.fitness);
    if (act.generosity) interactNudge('generosity', act.generosity);
    if (act.charm) interactNudge('charm', act.charm);
    if (act.knowledge) interactNudge('knowledge', act.knowledge);
    interactRecord(`Spent time with ${person.name}: ${act.name}.`, 'time_yes', person, { activity: act.name });
    showToast(res.applied > 0 ? `Time together (+${res.applied}%)` : 'Time together');
    interactRefresh(person);
}

function interactBefriend(person) {
    const friends = state.friends || [];
    if (friends.some(row => row.id === person.id) || person.tier === 'Friend' || person.tier === 'Best Friend') {
        interactRecord(`${person.name} is already in your friends.`, 'friend_already', person);
        showToast('Already friends');
        return;
    }
    let chance = 18 + (person.rel || 0) * 0.7;
    if (interactSibling(person)) chance += 12;
    if ((person.rel || 0) < 30) chance -= 14;
    if (person.tier === 'Rival' || person.rivalTarget === 'you') chance = 12;
    const yes = Math.random() * 100 < clamp(chance, 8, 90);
    if (!yes) {
        modRelationship(person, -4, state, { activityKey: 'rel_befriend_no' });
        modStat('happy', -5, { activityKey: `rel_befriend_no_${person.id}` });
        interactRecord(`Asked ${person.name} to be friends. They said no.`, 'friend_no', person);
        showToast('They said no');
        interactRefresh(person);
        return;
    }
    const res = modRelationship(person, 8, state, { activityKey: 'rel_befriend' });
    person.tier = 'Friend';
    person.interactionsThisYear = (person.interactionsThisYear || 0) + 1;
    person.drifted = false;
    if (!Array.isArray(state.friends)) state.friends = [];
    state.friends.push(Object.assign({}, person, { tier: 'Friend', role: person.role || 'Friend' }));
    if (typeof evaluateFriendTier === 'function') evaluateFriendTier(person);
    interactRecord(`${person.name} agreed to be friends.`, 'friend_yes', person);
    showToast(res.applied > 0 ? `Friends (+${res.applied}%)` : 'Friends');
    interactRefresh(person);
}

function interactFlirt(person) {
    if ((state.age || 0) < 13 || (person.age || 0) < 13) {
        interactRecord(`Almost flirted with ${person.name}. The age stopped it.`, 'flirt_young', person);
        showToast('Too young to flirt.');
        return;
    }
    if (typeof loveCanAsk === 'function' && !loveCanAsk(person, state) && !(state.partner && state.partner.id === person.id)) {
        interactRecord(`Flirting with ${person.name} is the wrong door.`, 'flirt_wrong', person);
        showToast('That is not a flirt.');
        return;
    }
    interactNudge('lust', 2);
    const chance = typeof loveAskChance === 'function' ? loveAskChance(person, state) : 40;
    if (Math.random() * 100 > chance) {
        modRelationship(person, -3, state, { activityKey: 'rel_flirt_no' });
        modStat('happy', -3, { activityKey: `rel_flirt_no_${person.id}` });
        interactRecord(`Flirted with ${person.name}. They let it die.`, 'flirt_no', person);
        showToast('It died');
        interactRefresh(person);
        return;
    }
    person.loveThread = person.loveThread || 'interest';
    if (typeof loveEnsureTraits === 'function') loveEnsureTraits(person);
    modRelationship(person, 5, state, { activityKey: 'rel_flirt' });
    modStat('happy', 3, { activityKey: `rel_flirt_${person.id}` });
    interactNudge('charm', 2);
    const dinner = typeof localCost === 'function' ? localCost(70) : 70;
    if ((state.cash || 0) >= dinner && typeof loveInviteDinner === 'function' && typeof loveFollowOuting === 'function') {
        interactRecord(`Flirted with ${person.name}. It opened a door.`, 'flirt_yes', person);
        const code = loveInviteDinner(person);
        if (code === 'dinner' || code === 'doorstep' || code === 'commit') interactStamp('date', person);
        loveFollowOuting(person, code);
        return;
    }
    interactRecord(`Flirted with ${person.name}. They noticed. A dinner waits until you can pay.`, 'flirt_yes', person);
    showToast('They noticed');
    interactRefresh(person);
}

function interactInsult(person) {
    modRelationship(person, -14);
    modStat('happy', -4, { activityKey: `rel_insult_${person.id}` });
    interactNudge('generosity', -4);
    interactNudge('charm', -2);
    if (typeof careerAddHeat === 'function' && person.careerSeat) careerAddHeat(person, 12);
    interactRecord(`Insulted ${person.name}.`, 'insult', person);
    if (person.rel <= 25 && typeof promoteFriendToRival === 'function' && (state.friends || []).some(row => row.id === person.id)) {
        promoteFriendToRival(person, 'An insult');
        interactStamp('rival', person);
    }
    showToast('Insult');
    interactRefresh(person);
}

function interactPrank(person) {
    const sour = interactProfessionalTarget(person) || (state.professionalism || 0) >= 50;
    modRelationship(person, sour ? -10 : -6);
    modStat('happy', sour ? -2 : 2, { activityKey: `rel_prank_${person.id}` });
    interactNudge('street', 2);
    if (sour && person.careerSeat && state.career) state.career.jobRisk = clamp((state.career.jobRisk || 0) + 6);
    if (sour && person.isFaculty) interactRecord(`Pranking ${person.name} read as childish. The school noticed.`, 'prank_sour', person);
    else if (sour) interactRecord(`The prank on ${person.name} did not land. They are professional about it.`, 'prank_sour', person);
    else interactRecord(`Pranked ${person.name}. They laughed, mostly.`, 'prank', person);
    showToast(sour ? 'It fell flat' : 'Prank');
    interactRefresh(person);
}

function interactRumor(person) {
    modRelationship(person, -10);
    interactNudge('notoriety', 2);
    interactNudge('street', 2);
    interactNudge('generosity', -2);
    if (typeof careerAddHeat === 'function' && (person.careerSeat || person.isCoworker)) careerAddHeat(person, 14);
    interactRecord(`A rumor about ${person.name} got out with your name near it.`, 'rumor', person);
    showToast('Rumor');
    interactRefresh(person);
}

function interactAssault(person) {
    modRelationship(person, -28);
    modStat('happy', -8, { activityKey: `rel_assault_${person.id}` });
    interactNudge('notoriety', 6);
    interactNudge('willpower', -4);
    if (typeof markInfamous === 'function') markInfamous(4);
    if (person.careerSeat && state.career) state.career.jobRisk = clamp((state.career.jobRisk || 0) + 14);
    if (typeof careerAddHeat === 'function') careerAddHeat(person, 24);
    interactRecord(`You went at ${person.name}. People saw it, and it will follow you.`, 'assault', person);
    showToast('That was seen');
    interactRefresh(person);
}

function interactBlackmail(person) {
    const back = Math.random() * 100 < 45;
    interactNudge('street', 4);
    interactNudge('generosity', -4);
    interactNudge('notoriety', back ? 6 : 2);
    if (back) {
        modRelationship(person, -18);
        modStat('happy', -6, { activityKey: `rel_blackmail_${person.id}` });
        if (person.careerSeat && state.career) state.career.jobRisk = clamp((state.career.jobRisk || 0) + 10);
        interactRecord(`You tried to hold something over ${person.name}. They told someone.`, 'blackmail_back', person);
        showToast('It got out');
    } else {
        modRelationship(person, -8);
        interactRecord(`You leaned on ${person.name}. They stayed quiet, and colder.`, 'blackmail_hold', person);
        showToast('They stayed quiet');
    }
    interactRefresh(person);
}

function interactFrame(person) {
    const back = Math.random() * 100 < 40;
    interactNudge('street', 4);
    interactNudge('generosity', -4);
    interactNudge('notoriety', 4);
    if (typeof careerAddHeat === 'function') careerAddHeat(person, back ? 20 : 10);
    if (back) {
        modRelationship(person, -16);
        modStat('happy', -5, { activityKey: `rel_frame_${person.id}` });
        interactRecord(`The frame on ${person.name} slipped. It points back at you.`, 'frame_back', person);
        showToast('It slipped');
    } else {
        modRelationship(person, -12);
        interactRecord(`You set ${person.name} up to take a fall. It stuck, for now.`, 'frame_stick', person);
        showToast('It stuck');
    }
    interactRefresh(person);
}

function interactTutor(person) {
    const cost = typeof getScaledEnergyCost === 'function' ? getScaledEnergyCost(12, state) : 12;
    if ((state.stats.energy || 0) < cost) {
        showToast(`Need ${cost} Energy`);
        return;
    }
    modStat('energy', -cost);
    interactNudge('knowledge', 4);
    if (typeof modGPA === 'function') modGPA(0.14);
    const res = modRelationship(person, 4, state, { activityKey: 'rel_extra_tutoring' });
    person.interactionsThisYear = (person.interactionsThisYear || 0) + 1;
    const grade = typeof getFormattedGradeInfo === 'function' ? getFormattedGradeInfo(state) : { text: '' };
    interactRecord(`Got extra tutoring from ${person.name}${grade.text ? ` (${grade.text})` : ''}.`, 'help_school', person, { activity: 'studying' });
    if (typeof updateSchoolSubHeader === 'function') updateSchoolSubHeader();
    showToast(res.applied > 0 ? `Tutoring (+${res.applied}%)` : 'Tutoring');
    interactRefresh(person);
}

function interactMentor(person) {
    const cost = typeof getScaledEnergyCost === 'function' ? getScaledEnergyCost(12, state) : 12;
    if ((state.stats.energy || 0) < cost) {
        showToast(`Need ${cost} Energy`);
        return;
    }
    modStat('energy', -cost);
    interactNudge('knowledge', 4);
    const res = modRelationship(person, 5, state, { activityKey: 'rel_career_mentoring' });
    person.interactionsThisYear = (person.interactionsThisYear || 0) + 1;
    interactRecord(`Had a career mentoring talk with ${person.name}.`, 'help_work', person);
    showToast(res.applied > 0 ? `Mentoring (+${res.applied}%)` : 'Mentoring');
    interactRefresh(person);
}

function interactHelp(person) {
    const office = (person.isCoworker || person.careerSeat || person.isManager) && state.isEmployed;
    const school = person.isFaculty || person.role === 'Classmate' || (typeof isInActiveSchool === 'function' && isInActiveSchool());
    if (!office && !school) {
        interactRecord(`Looked for a way to help ${person.name}. There was nothing in front of us.`, 'help_none', person);
        showToast('Nothing to help with.');
        return;
    }
    if (office) {
        const jobs = ['a deck nobody wanted', 'a shift that ran long', 'a client who would not hang up', 'the inbox before a meeting'];
        const res = modRelationship(person, 7, state, { activityKey: 'rel_help_work' });
        person.interactionsThisYear = (person.interactionsThisYear || 0) + 1;
        interactNudge('knowledge', 2);
        interactNudge('ambition', 2);
        if (state.hadCareer) state.professionalism = clamp((state.professionalism || 0) + 3);
        if (state.career) state.career.contribution = clamp((state.career.contribution || 40) + 8);
        interactRecord(`Helped ${person.name} with ${interactPick(jobs)}.`, 'help_work', person);
        showToast(res.applied > 0 ? `Helped (+${res.applied}%)` : 'Helped');
    } else {
        const jobs = [
            { name: 'studying', stat: 'knowledge' },
            { name: 'exam prep', stat: 'knowledge' },
            { name: 'the annual function', stat: 'charm' },
            { name: 'sports practice', stat: 'fitness' }
        ];
        const job = interactPick(jobs);
        const res = modRelationship(person, 7, state, { activityKey: 'rel_help_school' });
        person.interactionsThisYear = (person.interactionsThisYear || 0) + 1;
        interactNudge(job.stat, 2);
        modStat('happy', 3, { activityKey: `rel_help_school_${person.id}` });
        interactRecord(`Helped ${person.name} with ${job.name}.`, 'help_school', person, { activity: job.name });
        showToast(res.applied > 0 ? `Helped (+${res.applied}%)` : 'Helped');
    }
    interactRefresh(person);
}

function interactGive(person) {
    const amount = Math.round(Number(person._giveAmount) || 0);
    const asLoan = !!person._giveLoan;
    if (amount < 1 || (state.cash || 0) < amount) {
        interactRecord(`Wanted to give ${person.name} money and did not have it.`, 'give_empty', person);
        showToast(amount < 1 ? 'Nothing to give.' : 'Not enough cash.');
        return;
    }
    state.cash -= amount;
    if (asLoan) {
        if (!Array.isArray(state.loansOut)) state.loansOut = [];
        const years = clamp(Math.round(Number(person._giveYears) || 1), 1, 6);
        const interest = clamp(Math.round(Number(person._giveInterest) || 0), 0, 25);
        state.loansOut.push({
            id: `out_${state.age}_${person.id}`,
            personId: person.id,
            name: person.name,
            amount,
            years,
            interest,
            collateral: !!person._giveCollateral,
            age: state.age
        });
        modRelationship(person, 4, state, { activityKey: 'rel_give_loan' });
        const collar = person._giveCollateral ? ' Collateral is named.' : '';
        interactRecord(`Lent ${person.name} ${fmtMoney(amount)} for ${years} year${years === 1 ? '' : 's'} at ${interest}%.${collar}`, 'loan_out', person);
        showToast('Loan made');
    } else {
        modRelationship(person, 8, state, { activityKey: 'rel_give' });
        interactNudge('generosity', 4);
        modStat('happy', 2, { activityKey: `rel_give_${person.id}` });
        interactRecord(`Gave ${person.name} ${fmtMoney(amount)}.`, 'give', person);
        showToast('Given');
    }
    person.interactView = null;
    interactRefresh(person);
}

function interactPaintLoan(box, person) {
    const maxCap = typeof getContactMaxLoanCapacity === 'function' ? getContactMaxLoanCapacity(person, state) : localCost(200);
    const amount = Math.max(100, Math.min(maxCap, Math.round(maxCap * 0.35)));
    person._loanAmount = person._loanAmount || amount;
    person._loanYears = person._loanYears || 2;
    const note = document.createElement('p');
    note.className = 'col-span-2 text-[11px] text-slate-400';
    note.textContent = 'Ask them for a loan. They can say no.';
    box.appendChild(note);
    const amt = document.createElement('input');
    amt.type = 'range';
    amt.min = '100';
    amt.max = String(Math.max(100, maxCap));
    amt.step = '10';
    amt.value = String(person._loanAmount);
    amt.className = 'col-span-2 w-full';
    const label = document.createElement('p');
    label.className = 'col-span-2 text-[11px] font-mono-num text-white';
    label.textContent = fmtMoney(person._loanAmount);
    amt.oninput = () => {
        person._loanAmount = Number(amt.value);
        label.textContent = fmtMoney(person._loanAmount);
    };
    const years = document.createElement('select');
    years.className = 'col-span-2 p-2 rounded-xl bg-surface border border-slate-700 text-xs text-white';
    const maxYears = typeof getRelationshipLayer === 'function' && getRelationshipLayer(person, state) === 4 ? 2 : 6;
    for (let y = 1; y <= maxYears; y++) {
        const opt = document.createElement('option');
        opt.value = String(y);
        opt.textContent = `${y} year${y === 1 ? '' : 's'}`;
        if (y === person._loanYears) opt.selected = true;
        years.appendChild(opt);
    }
    years.onchange = () => { person._loanYears = Number(years.value); };
    box.appendChild(amt);
    box.appendChild(label);
    box.appendChild(years);
    box.appendChild(interactButton('Request the loan', 'Their money, your debt.', () => {
        person.interactView = null;
        const before = state.logs && state.logs[0];
        if (typeof requestPersonalLoanCustom === 'function') requestPersonalLoanCustom(person, person._loanAmount, person._loanYears);
        const entry = state.logs && state.logs[0];
        if (entry && entry !== before && !entry.thought) {
            entry.thought = interactThought(/declined|turned/i.test(entry.text) ? 'loan_no' : 'loan_yes', person);
            if (typeof renderLifeFeed === 'function') renderLifeFeed();
        } else if (!entry || entry === before) {
            interactRecord(`Asked ${person.name} for money. There was no loan to give this year.`, 'loan_block', person);
        }
    }));
    box.appendChild(interactButton('Back', 'The usual options.', () => interactRefresh(person, null)));
}

function interactPaintGive(box, person) {
    const maxCash = Math.max(0, Math.round(state.cash || 0));
    person._giveAmount = Math.min(person._giveAmount || Math.min(maxCash, localCost(50)), maxCash);
    const note = document.createElement('p');
    note.className = 'col-span-2 text-[11px] text-slate-400';
    note.textContent = maxCash ? 'A gift, or a loan with terms.' : 'You have no cash to give.';
    box.appendChild(note);
    if (maxCash) {
        const amt = document.createElement('input');
        amt.type = 'range';
        amt.min = '0';
        amt.max = String(maxCash);
        amt.step = String(Math.max(1, Math.round(maxCash / 40)));
        amt.value = String(person._giveAmount);
        amt.className = 'col-span-2 w-full';
        const label = document.createElement('p');
        label.className = 'col-span-2 text-[11px] font-mono-num text-white';
        label.textContent = fmtMoney(person._giveAmount);
        amt.oninput = () => {
            person._giveAmount = Number(amt.value);
            label.textContent = fmtMoney(person._giveAmount);
        };
        box.appendChild(amt);
        box.appendChild(label);
        const loanRow = document.createElement('label');
        loanRow.className = 'col-span-2 flex items-center gap-2 text-[11px] text-slate-300';
        const check = document.createElement('input');
        check.type = 'checkbox';
        check.checked = !!person._giveLoan;
        check.onchange = () => { person._giveLoan = check.checked; interactRefresh(person, 'give'); };
        loanRow.append(check, document.createTextNode('Make it a loan'));
        box.appendChild(loanRow);
        if (person._giveLoan) {
            const years = document.createElement('select');
            years.className = 'col-span-2 p-2 rounded-xl bg-surface border border-slate-700 text-xs text-white';
            for (let y = 1; y <= 6; y++) {
                const opt = document.createElement('option');
                opt.value = String(y);
                opt.textContent = `${y} year${y === 1 ? '' : 's'}`;
                if (y === (person._giveYears || 2)) opt.selected = true;
                years.appendChild(opt);
            }
            years.onchange = () => { person._giveYears = Number(years.value); };
            const interest = document.createElement('select');
            interest.className = 'col-span-2 p-2 rounded-xl bg-surface border border-slate-700 text-xs text-white';
            [0, 5, 10, 15, 20].forEach(rate => {
                const opt = document.createElement('option');
                opt.value = String(rate);
                opt.textContent = `${rate}% interest`;
                if (rate === (person._giveInterest || 0)) opt.selected = true;
                interest.appendChild(opt);
            });
            interest.onchange = () => { person._giveInterest = Number(interest.value); };
            const collar = document.createElement('label');
            collar.className = 'col-span-2 flex items-center gap-2 text-[11px] text-slate-300';
            const collarCheck = document.createElement('input');
            collarCheck.type = 'checkbox';
            collarCheck.checked = !!person._giveCollateral;
            collarCheck.onchange = () => { person._giveCollateral = collarCheck.checked; };
            collar.append(collarCheck, document.createTextNode('Ask for collateral'));
            box.appendChild(years);
            box.appendChild(interest);
            box.appendChild(collar);
        }
        box.appendChild(interactButton(person._giveLoan ? 'Lend it' : 'Give it', 'Leaves your cash.', () => interactGive(person), 'border-neonemerald/40'));
    }
    box.appendChild(interactButton('Back', 'The usual options.', () => interactRefresh(person, null)));
}

function interactPaintConflict(box, person) {
    const adult = (state.age || 0) >= 16 && (person.age || 0) >= 16 && !person.isFaculty && !interactFamilyElder(person);
    box.appendChild(interactButton('Insult', 'Cold, and obvious.', () => interactInsult(person), 'border-rose-500/40'));
    box.appendChild(interactButton('Prank', 'Funny until it is not.', () => interactPrank(person), 'border-amber-500/40'));
    box.appendChild(interactButton('Rumor', 'Your name can stick to it.', () => interactRumor(person), 'border-amber-500/40'));
    if (adult && person.careerSeat !== 'boss' && person.careerSeat !== 'skip' && !person.isManager) {
        box.appendChild(interactButton('Assault', 'People see it. It follows you.', () => interactAssault(person), 'border-rose-500/40'));
        box.appendChild(interactButton('Blackmail', 'They might tell someone.', () => interactBlackmail(person), 'border-rose-500/40'));
        box.appendChild(interactButton('Frame them', 'It can slip back onto you.', () => interactFrame(person), 'border-rose-500/40'));
    }
    box.appendChild(interactButton('Back', 'The usual options.', () => interactRefresh(person, null)));
}

function interactPaintMoney(box, person) {
    const youngParent = (person.role === 'Mother' || person.role === 'Father') && (state.age || 0) < 19;
    box.appendChild(interactButton('Ask for money', youngParent ? 'Parents, not a bank.' : 'Opens a loan request.', () => {
        if (youngParent && typeof askParentsForMoney === 'function') {
            const status = typeof getAskParentsMoneyStatus === 'function' ? getAskParentsMoneyStatus(state) : { eligible: true };
            if (!status.eligible) {
                interactRecord(status.reason || 'They will not give money this year.', 'allowance_block', person);
                showToast(status.reason || 'Not now.');
                return;
            }
            const before = state.logs && state.logs[0];
            askParentsForMoney(person);
            const entry = state.logs && state.logs[0];
            if (entry && entry !== before && !entry.thought) {
                entry.thought = interactThought(/turned you down/i.test(entry.text) ? 'allowance_no' : 'allowance_yes', person);
            }
            interactRefresh(person, null);
            return;
        }
        interactRefresh(person, 'loan');
    }));
    box.appendChild(interactButton('Give money', 'A gift, or a loan you set.', () => interactRefresh(person, 'give')));
    box.appendChild(interactButton('Back', 'The usual options.', () => interactRefresh(person, null)));
}

function interactWorkButtons(box, person) {
    if (!person.careerSeat || person.careerSeat === 'team' || !state.career || !state.career.roster) return;
    const roster = state.career.roster;
    const head = document.createElement('p');
    head.className = 'col-span-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 pt-1';
    head.textContent = 'Work';
    box.appendChild(head);
    const run = (fn) => () => {
        const result = fn();
        interactAfterSnitch(result, person);
        if (result && result.ok === false && result.reason && !result.fired) showToast(result.reason);
        if (!state.isEmployed || (result && result.fired)) {
            if (typeof closePersonModal === 'function') closePersonModal();
            if (typeof closeCareerPage === 'function') closeCareerPage();
            if (typeof renderAll === 'function') renderAll();
            return;
        }
        interactRefresh(person, null);
    };
    if (person.careerSeat === 'colleague') {
        if (roster.boss) box.appendChild(interactButton(`Snitch to ${roster.boss.name}`, 'A miss makes you both colder.', run(() => careerSnitchColleague(person.careerKey || person.id, 'boss', state))));
        if (roster.skip) box.appendChild(interactButton(`Snitch to ${roster.skip.name}`, 'It travels further.', run(() => careerSnitchColleague(person.careerKey || person.id, 'skip', state))));
    } else if (person.careerSeat === 'boss') {
        if (roster.skip) box.appendChild(interactButton(`Snitch to ${roster.skip.name}`, 'If the boss stays, the job gets less safe.', run(() => careerSnitchBoss(state))));
        if ((roster.colleagues || []).length) box.appendChild(interactButton('Snitch to a colleague', 'They can keep it or walk it back.', () => interactRefresh(person, 'snitch-peer')));
    } else if (person.careerSeat === 'skip' && roster.boss) {
        box.appendChild(interactButton(`Tell ${roster.boss.name}`, 'They can use it, or hand it back.', run(() => careerSnitchSkip(state))));
    }
}

function renderInteractions(person) {
    const box = document.getElementById('pm-actions');
    if (!box || !person) return;
    box.innerHTML = '';
    if (person.ghosted) {
        const gone = document.createElement('p');
        gone.className = 'col-span-2 text-[11px] text-slate-400';
        gone.textContent = 'They stopped answering.';
        box.appendChild(gone);
        return;
    }
    if (state.hadCareer) {
        const prof = document.createElement('p');
        prof.className = 'col-span-2 text-[10px] text-slate-500';
        prof.textContent = `Professionalism ${Math.round(state.professionalism || 0)}. It stays after a job, and fades in years without one.`;
        box.appendChild(prof);
    }
    const view = person.interactView;
    if (view === 'conflict') { interactPaintConflict(box, person); return; }
    if (view === 'money') { interactPaintMoney(box, person); return; }
    if (view === 'loan') { interactPaintLoan(box, person); return; }
    if (view === 'give') { interactPaintGive(box, person); return; }
    if (view === 'snitch-peer' && state.career && state.career.roster) {
        (state.career.roster.colleagues || []).forEach(colleague => {
            box.appendChild(interactButton(`Tell ${colleague.name}`, 'Same level.', () => {
                const result = careerSnitchBossToPeer(colleague.careerKey || colleague.id, state);
                interactAfterSnitch(result, person);
                if (result && result.fired) {
                    if (typeof closePersonModal === 'function') closePersonModal();
                    if (typeof closeCareerPage === 'function') closeCareerPage();
                    return;
                }
                interactRefresh(person, null);
            }));
        });
        box.appendChild(interactButton('Back', 'The usual options.', () => interactRefresh(person, null)));
        return;
    }

    const partner = state.partner && state.partner.id === person.id;
    box.appendChild(interactButton('Chat', 'A talk. New bonds disagree more often.', () => interactChat(person)));
    box.appendChild(interactButton('Compliment', 'It can land, or do nothing. Never a wound.', () => interactCompliment(person), 'border-neoncyan/40'));
    box.appendChild(interactButton('Spend time', 'They might say no.', () => interactSpendTime(person), 'border-neonemerald/40'));
    if (!partner && !interactFamilyElder(person)) {
        box.appendChild(interactButton('Befriend', 'Ask. They can refuse.', () => interactBefriend(person), 'border-neonemerald/40'));
    }
    const oriented = typeof loveOrientationAllows !== 'function' || loveOrientationAllows(person, state);
    const canFlirt = oriented && !interactFamilyElder(person) && !interactSibling(person) && (state.age || 0) >= 13 && (person.age || 99) >= 13 && (typeof loveIsFamily !== 'function' || !loveIsFamily(person, state));
    if (canFlirt && !partner) box.appendChild(interactButton('Flirt', 'Opens the love pack if they stay.', () => interactFlirt(person), 'border-neonpink/40'));
    if (!interactFamilyElder(person)) box.appendChild(interactButton('Conflict', 'Insult, prank, rumor, and worse.', () => interactRefresh(person, 'conflict'), 'border-rose-500/40'));
    box.appendChild(interactButton('Money', 'Ask, or give. A gift can be a loan.', () => interactRefresh(person, 'money'), 'border-neonamber/40'));
    const helpKind = ((person.isCoworker || person.careerSeat || person.isManager) && state.isEmployed) || person.isFaculty || person.role === 'Classmate' || (typeof isInActiveSchool === 'function' && isInActiveSchool() && (person.isFaculty || person.role === 'Classmate' || person.careerSeat));
    if (helpKind) box.appendChild(interactButton('Help them', person.isCoworker || person.careerSeat ? 'Office work.' : 'School: study, exams, a function, sport.', () => interactHelp(person), 'border-neoncyan/40'));
    if (person.isFaculty) {
        box.appendChild(interactButton('Ask extra tutoring', 'Knowledge, GPA, and the bond.', () => interactTutor(person), 'border-neonemerald/40'));
    }
    if (person.isManager) {
        box.appendChild(interactButton('Career mentoring', 'Knowledge and the bond. No raise on this button.', () => interactMentor(person), 'border-neonemerald/40'));
    }
    interactWorkButtons(box, person);
    if (typeof renderLovePersonActions === 'function') renderLovePersonActions(person);
}

(function attachInteractions() {
    if (typeof openPersonModal !== 'function' || openPersonModal._interact) return;
    const previousOpen = openPersonModal;
    const wrapped = function (person) {
        previousOpen(person);
        renderInteractions(person);
    };
    wrapped._interact = true;
    openPersonModal = wrapped;
})();

if (typeof revealYearPrompt === 'function' && !revealYearPrompt._mokshaSexuality) {
    const previousReveal = revealYearPrompt;
    const sexualityReveal = function (s, openedSchool) {
        previousReveal(s, openedSchool);
        if (typeof queueSexualityOffer === 'function') queueSexualityOffer(s);
    };
    sexualityReveal._mokshaSexuality = true;
    if (previousReveal._mokshaGossip) sexualityReveal._mokshaGossip = true;
    revealYearPrompt = sexualityReveal;
}
