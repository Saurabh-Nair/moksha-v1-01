// Birthday fallback card, feed voice, person memory, phone pings, and one cross-person line.
// Wraps revealYearPrompt. Does not open or wrap the year door.

function yearCardBusy() {
    return typeof yearPromptBusy === 'function' ? yearPromptBusy() : false;
}

function rememberPerson(person, summary, sentiment) {
    if (!person || !summary) return;
    if (!Array.isArray(person.memories)) person.memories = [];
    person.memories.unshift({
        age: state.age || 0,
        summary: String(summary),
        sentiment: sentiment || 'mixed'
    });
    person.memories = person.memories.slice(0, 8);
}

function yearCardPerson(who) {
    if (who === 'parent') {
        const tree = state.familyTree || {};
        return tree.mom || tree.dad || null;
    }
    if (who === 'friend') return (state.friends && state.friends[0]) || null;
    if (who === 'rival') return (state.rivals && state.rivals[0]) || null;
    return null;
}

function yearCardApplyHits(hits) {
    const named = [];
    Object.entries(hits || {}).forEach(([key, delta]) => {
        if (!delta) return;
        if (typeof nudgeCharacter === 'function') nudgeCharacter(key, delta);
        const label = typeof metricLabel === 'function' ? metricLabel(key) : key;
        named.push(`${label} ${delta > 0 ? '+' : ''}${delta}`);
    });
    return named;
}

function yearFeedDress(text, thought) {
    const line = String(text || '');
    if (thought) return { text: line, thought };
    if (/^Turned \d+/.test(line)) {
        return { text: line, thought: 'Another year on the books. The city did not send a card.' };
    }
    if (/studying|Read at the library|Studied harder/i.test(line)) {
        return { text: line, thought: 'Knowledge moved. The evening did not come back.' };
    }
    if (/Side hustle paid/i.test(line)) {
        return { text: line, thought: 'Street smarts +4. The block learned a little more of your name.' };
    }
    if (/Side hustle went wrong/i.test(line)) {
        return { text: line, thought: 'The lesson landed. Health filed the complaint.' };
    }
    if (/night out/i.test(line)) {
        return { text: line, thought: 'Happy spent money to remember itself.' };
    }
    if (/gift to/i.test(line)) {
        return { text: line, thought: 'Generosity +4. Cash left. The bond stayed.' };
    }
    return { text: line, thought: thought || '' };
}

function ensurePhoneInbox(s = state) {
    if (!Array.isArray(s.phoneInbox)) s.phoneInbox = [];
    return s.phoneInbox;
}

function phonePeople(s = state) {
    const list = [];
    const push = (person, label) => {
        if (!person || !person.id || list.some(row => row.person.id === person.id)) return;
        list.push({ person, label: label || person.role || 'Someone' });
    };
    if (s.familyTree) {
        push(s.familyTree.mom, 'Mother');
        push(s.familyTree.dad, 'Father');
    }
    if (s.partner) push(s.partner, 'Partner');
    (s.friends || []).forEach(person => push(person, person.tier || 'Friend'));
    (s.rivals || []).forEach(person => push(person, 'Rival'));
    if (typeof loveMessagePeople === 'function') {
        loveMessagePeople(s).forEach(row => push(row.person, row.label));
    }
    return list;
}

function phoneSeedThread(person, label, s = state) {
    const inbox = ensurePhoneInbox(s);
    if (inbox.some(row => row.personId === person.id && row.age === s.age && !row.replied)) return;
    const mom = /mother/i.test(label || person.role || '');
    const rival = /rival/i.test(label || person.role || '') || person.tier === 'Rival';
    let text = `${person.name}: You alive, or just ignoring the living?`;
    if (mom) text = (s.stats && s.stats.happy < 45)
        ? 'Are you eating, or just surviving on vibes?'
        : 'Call me when you remember I exist. Vegetables optional.';
    else if (rival) text = 'Saw your year. Cute. Still behind.';
    else if (/partner|dating|committed|married/i.test(label || '')) text = 'You free later, or is the year eating you again?';
    inbox.unshift({
        id: `msg_${person.id}_${s.age}_${inbox.length}`,
        personId: person.id,
        name: person.name,
        label: label || person.role || 'Someone',
        text,
        age: s.age || 0,
        replied: false
    });
    s.phoneInbox = inbox.slice(0, 24);
}

function phoneMaybePing(s = state) {
    if (!s || s.isDead) return;
    if (s.phonePingAge === s.age) return;
    const people = phonePeople(s);
    if (!people.length) return;
    const pick = people[(s.age || 0) % people.length];
    phoneSeedThread(pick.person, pick.label, s);
    s.phonePingAge = s.age;
}

function maybeCrossFeed(s = state) {
    if (!s || s.isDead || s.crossFeedAge === s.age) return;
    const mom = s.familyTree && s.familyTree.mom;
    const rival = (s.rivals && s.rivals[0]) || null;
    const friend = (s.friends && s.friends[0]) || null;
    if (mom && rival && ((s.age || 0) % 2 === 0)) {
        addLog(
            `${mom.name} commented "So proud of you" on ${rival.name}'s good news.`,
            'Of course she did. Happy takes the hit. I do not.'
        );
        rememberPerson(rival, `${mom.name} praised them in public.`, 'grudge');
        if (typeof modStat === 'function') modStat('happy', -2);
        s.crossFeedAge = s.age;
        return;
    }
    if (friend && (s.age || 0) >= 12) {
        addLog(
            `${friend.name} texted at 2am: "You up? I made a decision. Do not ask."`,
            'Friendship is a night shift with no overtime.'
        );
        rememberPerson(friend, 'Texted at 2am with a decision and no details.', 'chaos');
        s.crossFeedAge = s.age;
    }
}

function openYearFallbackCard(s = state) {
    if (!s || s.isDead || typeof openChoiceCard !== 'function' || typeof yearCardPick !== 'function') return false;
    if (s.yearCardAge === s.age) return false;
    const built = yearCardPick(s);
    if (!built) return false;
    s.yearCardAge = s.age;
    openChoiceCard({
        pill: built.pill || 'Year',
        title: built.title,
        npcLine: built.npcLine,
        monologue: built.monologue,
        choices: built.choices.map(choice => ({
            id: choice.id,
            label: choice.label,
            detail: choice.detail,
            run: () => resolveYearCard(choice, s)
        }))
    });
    return true;
}

function resolveYearCard(choice, s = state) {
    if (!choice) return;
    if (choice.energy) {
        const cost = typeof getScaledEnergyCost === 'function' ? getScaledEnergyCost(choice.energy, s) : choice.energy;
        if ((s.stats.energy || 0) < cost) {
            addLog('You meant to do the harder thing. Energy said no.', 'The year still happened. The better version did not.');
            return;
        }
        modStat('energy', -cost);
    }
    if (choice.cash) {
        const amount = typeof localCost === 'function' ? localCost(40) : 40;
        if (choice.cash < 0) {
            if ((s.cash || 0) < amount) {
                addLog('Family asked. The account answered first.', 'No cash. The no was automatic.');
            } else {
                s.cash -= amount;
            }
        } else if (choice.heat) {
            const paid = Math.random() < 0.55;
            if (paid) s.cash = (s.cash || 0) + (typeof localCost === 'function' ? localCost(80) : 80);
            else {
                modStat('health', -6);
                modStat('happy', -4);
            }
        }
    }
    yearCardApplyHits(choice.hits);
    if (choice.tag && s.character) s.character.notorietyTag = choice.tag;
    if (choice.rel) {
        const person = yearCardPerson(choice.rel.who);
        if (person && typeof modRelationship === 'function') {
            modRelationship(person, choice.rel.delta);
            rememberPerson(person, choice.log, choice.rel.delta < 0 ? 'grudge' : 'positive');
        }
    }
    addLog(choice.log, choice.thought || '');
    if (choice.openHospital && typeof openHospitalModal === 'function') openHospitalModal();
    if (typeof renderAll === 'function') renderAll();
    if (typeof showToast === 'function') showToast(choice.label);
}

function renderPersonMemory(person) {
    const box = document.getElementById('pm-actions');
    if (!box || !person) return;
    const old = document.getElementById('pm-memory');
    if (old) old.remove();
    const wrap = document.createElement('div');
    wrap.id = 'pm-memory';
    wrap.className = 'space-y-1.5 pt-1';
    const head = document.createElement('p');
    head.className = 'text-[10px] font-bold uppercase tracking-wider text-slate-500';
    head.textContent = 'Memory';
    wrap.appendChild(head);
    const rows = Array.isArray(person.memories) ? person.memories.slice(0, 3) : [];
    if (!rows.length) {
        const empty = document.createElement('p');
        empty.className = 'text-[11px] text-slate-500';
        empty.textContent = 'Nothing stored yet. The next real moment will stick.';
        wrap.appendChild(empty);
    } else {
        rows.forEach(row => {
            const line = document.createElement('p');
            line.className = 'text-[11px] text-slate-300 leading-snug';
            const tone = row.sentiment === 'grudge' ? 'Grudge' : row.sentiment === 'chaos' ? 'Chaos' : 'Kept';
            line.textContent = `Age ${row.age}: ${row.summary} · ${tone}`;
            wrap.appendChild(line);
        });
    }
    box.parentNode.insertBefore(wrap, box);
}

if (typeof openPersonModal === 'function' && !openPersonModal._yearMemory) {
    const previousPerson = openPersonModal;
    const wrappedPerson = function (person) {
        previousPerson(person);
        renderPersonMemory(person);
    };
    wrappedPerson._yearMemory = true;
    if (previousPerson._interact) wrappedPerson._interact = true;
    openPersonModal = wrappedPerson;
}

if (typeof revealYearPrompt === 'function' && !revealYearPrompt._mokshaYearCard) {
    const previousReveal = revealYearPrompt;
    const yearReveal = function (s, openedSchool) {
        previousReveal(s, openedSchool);
        if (!s || s.isDead) return;
        phoneMaybePing(s);
        maybeCrossFeed(s);
        if (typeof storyMaybePayoff === 'function') storyMaybePayoff(s);
        if (openedSchool) return;
        if (yearCardBusy()) return;
        openYearFallbackCard(s);
    };
    yearReveal._mokshaYearCard = true;
    revealYearPrompt = yearReveal;
}
