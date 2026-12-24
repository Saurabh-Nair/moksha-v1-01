function closeLoveModal() {
    const modal = document.getElementById('love-modal');
    if (modal) modal.classList.add('hidden');
}

function loveEsc(value) {
    return String(value ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
}

function loveRefresh(person) {
    if (typeof renderAll === 'function') renderAll();
    const drawer = document.getElementById('relationships-drawer');
    if (drawer && !drawer.classList.contains('hidden') && typeof renderRelationshipsDrawer === 'function') {
        renderRelationshipsDrawer();
    }
    if (person && state.partner && state.partner.id === person.id && typeof openPersonModal === 'function') {
        openPersonModal(person);
    }
}

function loveSetModal(title, line, showMore) {
    const heading = document.getElementById('love-title');
    const blurb = document.getElementById('love-blurb');
    const more = document.getElementById('love-more');
    if (heading) heading.textContent = title;
    if (blurb) blurb.textContent = line;
    if (more) more.classList.toggle('hidden', !showMore);
}

function lovePersonRow(person, buttonLabel, onPress) {
    const card = document.createElement('div');
    card.className = 'p-3 rounded-2xl bg-appbg border border-neonpink/30 flex items-center gap-3';
    const face = document.createElement('div');
    face.className = 'w-12 h-12 rounded-xl bg-surface border border-slate-700 overflow-hidden shrink-0';
    face.innerHTML = buildCharacterSVG(person.appearance, person.age, person.looks || 70, 90, person.gender, person.race || state.race);
    const copy = document.createElement('div');
    copy.className = 'min-w-0 flex-1';
    copy.innerHTML = `<div class="font-bold text-xs text-white truncate">${loveEsc(person.name)}</div><p class="text-[10px] text-slate-400 truncate">Age ${person.age} • ${loveEsc(person.vibe || person.meta || '')}</p>`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'px-3 py-2 rounded-xl bg-neonpink/20 border border-neonpink/40 text-[10px] font-bold text-neonpink shrink-0';
    btn.textContent = buttonLabel;
    btn.onclick = onPress;
    card.appendChild(face);
    card.appendChild(copy);
    card.appendChild(btn);
    return card;
}

function openLoveSearch() {
    if (state.isDead) { showToast('This life has ended.'); return; }
    if (!loveIsOpen()) { showToast(`Love starts at ${getLoveRules().dateMinAge}.`); return; }
    const list = (state.loveProspects && state.loveProspects.length) ? state.loveProspects : loveMakeProspects(state);
    loveSetModal('Dating app', 'Three profiles. Ask one out. They can say no.', true);
    const cards = document.getElementById('love-cards');
    cards.innerHTML = '';
    list.forEach(person => {
        cards.appendChild(lovePersonRow(person, 'Ask out', () => {
            const yes = loveAskOut(person, state);
            if (yes) {
                closeLoveModal();
                loveRefresh(state.partner);
            } else if (!state.loveProspects || !state.loveProspects.some(p => p.id === person.id)) {
                openLoveSearch();
            }
        }));
    });
    document.getElementById('love-modal').classList.remove('hidden');
}

function openParentMatch() {
    if (state.isDead) { showToast('This life has ended.'); return; }
    if (!loveParentCanPush(state)) {
        showToast(state.partner ? 'You already have someone.' : 'Your parents are not asking right now.');
        return;
    }
    const rule = loveParentRule(state);
    const person = loveEnsureParentMatch(state);
    loveSetModal(rule.title, rule.line, false);
    const cards = document.getElementById('love-cards');
    cards.innerHTML = '';
    const card = lovePersonRow(person, 'Agree', () => {
        person.familyMatch = true;
        person.metAt = 'parents';
        if (state.loveParentMatch && state.loveParentMatch.id === person.id) state.loveParentMatch = null;
        loveTrack(person, 'interest');
        closeLoveModal();
        if (typeof closePersonModal === 'function') closePersonModal();
        loveFollowOuting(person, loveInviteDinner(person, { hosted: true }));
    });
    const no = document.createElement('button');
    no.type = 'button';
    no.className = 'w-full py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200';
    no.textContent = 'Refuse';
    no.onclick = () => {
        loveDeclineMatch(state);
        closeLoveModal();
        if (typeof renderAll === 'function') renderAll();
        if (typeof closePersonModal === 'function') closePersonModal();
    };
    cards.appendChild(card);
    cards.appendChild(no);
    document.getElementById('love-modal').classList.remove('hidden');
}

function loveFreshSearch() {
    state.loveProspects = [];
    loveMakeProspects(state);
    openLoveSearch();
}

function loveActionButton(label, sub, tone, run) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `p-2 rounded-xl text-left text-[10px] font-bold border ${tone}`;
    btn.innerHTML = `${loveEsc(label)}<span class="block font-normal text-slate-400">${loveEsc(sub)}</span>`;
    btn.onclick = () => {
        const result = run();
        if (!state.partner) {
            if (typeof closePersonModal === 'function') closePersonModal();
            if (typeof renderAll === 'function') renderAll();
            return;
        }
        if (result === 'ended') return;
        loveRefresh(state.partner);
    };
    return btn;
}

function renderLovePersonActions(person) {
    const box = document.getElementById('pm-actions');
    if (!box || !person) return;
    const mine = state.partner && state.partner.id === person.id ? state.partner : null;
    if (mine) {
        const badge = document.getElementById('pm-tier-badge');
        if (badge) {
            const baseBadge = mine.divorcePending ? 'COURT' : (mine.loveStatus === 'married' ? 'MARRIED' : (mine.loveStatus === 'engaged' ? 'ENGAGED' : (mine.loveStatus === 'committed' ? 'COMMITTED' : (mine.familyMatch ? 'FAMILY MATCH' : 'DATING'))));
            badge.textContent = mine.loveKnows && !mine.divorcePending ? `${baseBadge} · KNOWS` : baseBadge;
            badge.className = 'px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase bg-neonpink/20 border border-neonpink/40 text-neonpink';
            badge.classList.remove('hidden');
        }
        const rules = getLoveRules();
        const nightAge = rules.nightMinAge || 18;
        const block = document.createElement('div');
        block.className = 'col-span-2 grid grid-cols-2 gap-1.5 pt-1';
        block.appendChild(loveActionButton('Spend time', 'Closer', 'bg-appbg border-neonpink/30 text-neonpink', () => loveSpendTime(mine)));
        block.appendChild(loveActionButton(`Dinner (${fmtMoney(localCost(rules.dinnerUSD))})`, 'A date', 'bg-appbg border-slate-700 text-white', () => loveDinner(mine)));
        block.appendChild(loveActionButton(`Movie (${fmtMoney(localCost(rules.movieUSD))})`, 'A date', 'bg-appbg border-slate-700 text-white', () => loveMovie(mine)));
        block.appendChild(loveActionButton('Spend the night', state.age < nightAge ? `From ${nightAge}` : 'Closer', 'bg-appbg border-neonpink/40 text-neonpink', () => loveNight(mine)));
        block.appendChild(loveActionButton('Insult', 'This can end it', 'bg-appbg border-rose-500/40 text-rose-300', () => loveInsult(mine)));
        if (mine.divorcePending) {
            block.appendChild(loveActionButton('Courthouse', 'The ruling is waiting', 'col-span-2 bg-rose-500/10 border-rose-500/40 text-rose-300', () => { loveOpenCourt(mine, null); return 'ended'; }));
        } else if (mine.loveStatus === 'married') {
            block.appendChild(loveActionButton('Divorce', 'The court names a number', 'col-span-2 bg-rose-500/10 border-rose-500/40 text-rose-300', () => loveBreakUp(mine)));
        } else {
            block.appendChild(loveActionButton('Break up', 'End it. This costs nothing.', 'col-span-2 bg-rose-500/10 border-rose-500/40 text-rose-300', () => loveBreakUp(mine)));
        }
        if (mine.loveStatus === 'dating') {
            block.appendChild(loveActionButton('Talk about us', 'Dating can become committed', 'col-span-2 bg-neonpink/15 border-neonpink/40 text-neonpink', () => loveOpenCommit(mine)));
        }
        box.appendChild(block);
        return;
    }
    if (person.ghosted) {
        const gone = document.createElement('p');
        gone.className = 'col-span-2 text-[11px] text-slate-400';
        gone.textContent = 'They stopped answering.';
        box.appendChild(gone);
        return;
    }
    if ((person.role === 'Mother' || person.role === 'Father') && typeof loveParentCanPush === 'function' && loveParentCanPush(state)) {
        const rule = loveParentRule(state);
        const push = document.createElement('button');
        push.type = 'button';
        push.className = 'col-span-2 p-2.5 rounded-xl bg-neonpink/15 hover:bg-neonpink/25 border border-neonpink/40 text-xs font-bold text-neonpink text-left';
        push.innerHTML = `${loveEsc(rule.title)}<span class="block text-[10px] font-normal text-neonpink/80">They have someone for you. You can refuse.</span>`;
        push.onclick = () => openParentMatch();
        box.appendChild(push);
    }
    const secretThread = person.loveThread === 'sneak' || person.loveThread === 'mistress' || person.loveThread === 'hookup' || person.loveThread === 'scorned' || person.loveStatus === 'mistress' || person.loveStatus === 'sneak' || person.loveStatus === 'scorned' || person.scorn;
    if (!mine && typeof loveHeatCheck === 'function') {
        const heat = loveHeatCheck(person, state);
        if (heat && heat.caught) setTimeout(() => loveOpenReaction(heat.scene), 0);
    }
    if (!loveCanAsk(person, state) && person.loveThread !== 'interest' && !secretThread && person.metAt !== 'rinder' && person.metAt !== 'parents') return;
    const rules = getLoveRules();
    if (state.partner && secretThread) {
        const side = document.createElement('div');
        const one = person.scorn || person.loveStatus === 'scorned' || person.loveStatus === 'mistress' || person.loveThread === 'mistress';
        side.className = one ? 'col-span-2 grid grid-cols-1 gap-1.5' : 'col-span-2 grid grid-cols-2 gap-1.5';
        if (person.scorn || person.loveStatus === 'scorned') {
            const cold = document.createElement('p');
            cold.className = 'col-span-2 text-[11px] text-slate-400';
            cold.textContent = 'They will barely look at you. Another lean is very hard.';
            side.appendChild(cold);
        } else if (person.loveStatus === 'mistress' || person.loveThread === 'mistress') {
            side.appendChild(loveCourtButton('End it and date them', state.partner.loveStatus === 'married' ? 'Divorce first. The court names a number.' : 'End the current relationship first. That is free.', () => loveOpenLeaveFor(person)));
        } else {
            side.appendChild(loveCourtButton('Ask for a real date', state.partner.loveStatus === 'married' ? 'Divorce first.' : 'End it with your partner first.', () => loveOpenLeaveFor(person)));
            side.appendChild(loveCourtButton('Ask them to be a mistress', 'You tell them you already have someone.', () => loveAskMistressFlow(person)));
        }
        box.appendChild(side);
    }
    const block = document.createElement('div');
    block.className = 'col-span-2 grid grid-cols-2 gap-1.5';
    const dinnerCost = fmtMoney(localCost(rules.dinnerUSD || 70));
    const movieCost = fmtMoney(localCost(rules.movieUSD || 30));
    block.appendChild(loveCourtButton(`Dinner (${dinnerCost})`, 'Away from where you met', () => loveFollowOuting(person, loveInviteDinner(person))));
    block.appendChild(loveCourtButton(`Movie (${movieCost})`, 'Builds interest', () => loveFollowOuting(person, loveInviteMovie(person))));
    if (loveIsRomantic(person, state)) {
        block.appendChild(loveCourtButton('Sleepover', 'A scene, from 18', () => loveFollowOuting(person, loveBeginSleepover(person))));
    } else {
        block.appendChild(loveCourtButton('Sleepover', 'After you have gone out', null));
    }
    box.appendChild(block);
}

function loveCourtButton(label, sub, run) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = run
        ? 'p-2 rounded-xl text-left text-[10px] font-bold border bg-appbg border-neonpink/30 text-neonpink'
        : 'p-2 rounded-xl text-left text-[10px] font-bold border bg-slate-900 border-slate-800 text-slate-500';
    btn.innerHTML = `${loveEsc(label)}<span class="block font-normal text-slate-400">${loveEsc(sub)}</span>`;
    if (run) btn.onclick = run;
    return btn;
}

function loveFollowOuting(person, code) {
    if (code === 'doorstep') loveOpenDoorstep(person);
    else if (code === 'scene') loveOpenSleepover(person);
    else if (code === 'commit') loveOpenCommit(person);
    else if (state.partner && state.partner.id === person.id) loveRefresh(person);
    else if (typeof renderAll === 'function') renderAll();
}

function loveOpenDoorstep(person) {
    const w = loveWords(person);
    if (typeof closePhone === 'function') closePhone();
    const doorVoice = typeof voicePick === 'function' ? voicePick('love-door', { name: person.name, obj: w.obj, Sub: w.Sub, sub: w.sub }) : null;
    openChoiceCard({
        pill: 'Love',
        title: 'At the door',
        npcLine: doorVoice ? doorVoice.npc : `${person.name}: I had a really lovely night.`,
        monologue: doorVoice ? doorVoice.mono : `You walk ${w.obj} home. ${w.Sub} stops, thanks you, and looks at you.`,
        choices: [
            { id: 'lean', label: 'Lean in for a kiss', detail: `Chance ${loveLeanChance(person, state)}%. A no makes the next one harder.`, run: () => loveGuardLean(person, 'lean') },
            { id: 'bye', label: 'Kiss goodbye', detail: 'Softer. A miss does not count as a no.', run: () => loveGuardLean(person, 'goodbye') },
            { id: 'walk', label: 'Say goodbye and walk away', detail: 'The bond still grows a little.', run: () => loveAfterScene(person, 'walk') }
        ]
    });
}

function loveOpenSleepover(person) {
    const w = loveWords(person);
    if (typeof closePhone === 'function') closePhone();
    const nightVoice = typeof voicePick === 'function' ? voicePick('love-night', { name: person.name, sub: w.sub, obj: w.obj }) : null;
    openChoiceCard({
        pill: 'Love',
        title: 'Lights out',
        npcLine: nightVoice ? nightVoice.npc : `${person.name}: That one got me.`,
        monologue: nightVoice ? nightVoice.mono : `You are under a blanket with a horror movie on. A jumpscare hits and ${w.sub} leans closer.`,
        choices: [
            { id: 'lean', label: 'Lean in for a kiss', detail: `Chance ${loveLeanChance(person, state)}%. A no makes the next one harder.`, run: () => loveGuardLean(person, 'lean') },
            { id: 'comfort', label: 'Comfort them and keep a little distance', detail: 'No kiss. The bond grows.', run: () => loveAfterScene(person, 'comfort') }
        ]
    });
}

function loveOpenCommit(person) {
    person.loveCommitAsked = true;
    if (typeof closePhone === 'function') closePhone();
    const commitVoice = typeof voicePick === 'function' ? voicePick('love-commit', { name: person.name }) : null;
    openChoiceCard({
        pill: 'Love',
        title: 'What this is',
        npcLine: commitVoice ? commitVoice.npc : `${person.name}: I don't want to wonder what we are.`,
        monologue: commitVoice ? commitVoice.mono : 'You have been dating long enough that this can become something firmer. It is not a wedding.',
        choices: [
            { id: 'yes', label: "I'm in this", detail: 'A committed relationship.', run: () => { person.loveStatus = 'committed'; person.meta = `${person.role} • Committed`; loveTrack(person, 'dating'); addLog(`You and ${person.name} are committed.`); showToast('Committed'); loveRefresh(person); } },
            { id: 'keep', label: 'Keep it as dating', detail: 'Stay where you are.', run: () => { addLog(`You and ${person.name} stayed dating.`); showToast('Still dating'); loveRefresh(person); } },
            { id: 'back', label: 'Step back', detail: 'This becomes casual. You can still see other people.', run: () => { if (state.partner && state.partner.id === person.id) loveClearPartner(state, `You stepped back with ${person.name}.`, -4); person.loveStatus = 'casual'; loveTrack(person, 'hookup'); addLog(`${person.name} is casual now.`); showToast('Casual'); if (typeof renderAll === 'function') renderAll(); } }
        ]
    });
}

function loveGuardLean(person, mode) {
    if (!loveIsTaken(person, state) || (mode !== 'lean' && mode !== 'goodbye')) {
        loveAfterScene(person, mode);
        return;
    }
    const name = state.partner.name;
    const chance = loveCatchChance(person, state);
    const riskVoice = typeof voicePick === 'function' ? voicePick('love-risk', { name: person.name, partner: name }) : null;
    openChoiceCard({
        pill: 'Love',
        title: 'This can cost you',
        npcLine: riskVoice ? riskVoice.npc : `${person.name} is right there.`,
        monologue: riskVoice ? riskVoice.mono : `Are you sure you want this moment? It can ruin ${name}, and what the two of you have, for good.`,
        choices: [
            { id: 'lean', label: 'Lean in anyway', detail: `If it lands, about a ${chance}% chance ${name} finds out. A miss is half that, and it still feels wrong.`, run: () => loveAfterScene(person, mode) },
            { id: 'stop', label: 'Stop', detail: `${name} stays yours. Nothing happens.`, run: () => { if (typeof nudgeCharacter === 'function') nudgeCharacter('lust', -4); addLog(`You pulled back. ${name} never knew.`); showToast('You stopped'); if (typeof renderAll === 'function') renderAll(); } }
        ]
    });
}

function loveOpenSneakChoice(person) {
    person.affairOffered = true;
    const name = state.partner ? state.partner.name : 'your partner';
    const married = state.partner && state.partner.loveStatus === 'married';
    openChoiceCard({
        pill: 'Love',
        title: 'You got away with it',
        npcLine: `${person.name} is still a secret.`,
        monologue: `${name} did not see it. You can end things and date ${person.name} properly, or tell ${person.name} the truth and ask them to stay on the side.`,
        choices: [
            { id: 'date', label: 'Ask for a real date', detail: married ? `Divorce ${name} first. The court names a number.` : `End it with ${name} first. That costs nothing.`, run: () => loveOpenLeaveFor(person) },
            { id: 'mistress', label: 'Ask them to be a mistress', detail: `You tell them about ${name}. They can refuse, and they might tell.`, run: () => loveAskMistressFlow(person) },
            { id: 'keep', label: 'Keep sneaking', detail: 'Nothing is official. The risk stays.', run: () => { if (typeof nudgeCharacter === 'function') nudgeCharacter('lust', 4); loveTrack(person, person.loveThread === 'hookup' ? 'hookup' : 'sneak'); addLog(`You kept ${person.name} a secret from ${name}.`); if (typeof renderAll === 'function') renderAll(); } }
        ]
    });
}

function loveOpenLeaveFor(person) {
    const old = state.partner;
    if (!old) {
        loveBeginDating(person, state);
        if (typeof renderAll === 'function') renderAll();
        return;
    }
    const married = old.loveStatus === 'married';
    openChoiceCard({
        pill: married ? 'Law' : 'Love',
        title: married ? 'End the marriage first' : 'End it first',
        npcLine: `${old.name} is still yours.`,
        monologue: married
            ? `A real date with ${person.name} means divorcing ${old.name}. The court will name a number.`
            : `You end it with ${old.name} so you can date ${person.name}. A breakup costs nothing.`,
        choices: [
            { id: 'yes', label: married ? 'File, then date them' : 'End it and date them', run: () => {
                if (married) loveOpenCourt(old, person);
                else {
                    loveLeaveFree(old, person, state);
                    if (typeof renderAll === 'function') renderAll();
                }
            } },
            { id: 'no', label: 'Keep sneaking', detail: `${old.name} stays yours.`, run: () => { if (typeof nudgeCharacter === 'function') nudgeCharacter('lust', 4); addLog(`You kept ${person.name} a secret from ${old.name}.`); if (typeof renderAll === 'function') renderAll(); } }
        ]
    });
}

function loveAskMistressFlow(person) {
    if (!state.partner) { showToast('You are already single.'); return; }
    if (state.mistress && state.mistress.id !== person.id) { showToast('You already keep someone on the side.'); return; }
    const result = loveOfferMistress(person, state);
    if (result.outcome === 'no') loveOpenRefusal(person, result);
    else if (typeof renderAll === 'function') renderAll();
}

function loveOpenRefusal(person, result) {
    const partnerName = state.partner ? state.partner.name : 'your partner';
    openChoiceCard({
        pill: 'Love',
        title: 'They refuse',
        npcLine: `${person.name}: You already have someone.`,
        monologue: result.told
            ? `The bond falls by ${result.hurt}. They are hurt enough to tell ${partnerName}.`
            : `The bond falls by ${result.hurt}. They do not tell ${partnerName}. Getting close again will be very hard.`,
        choices: [{
            id: 'ok',
            label: result.told ? `They tell ${partnerName}` : 'They cut you off',
            run: () => {
                if (!result.told) {
                    if (typeof renderAll === 'function') renderAll();
                    return;
                }
                const scene = loveConfront(person, state);
                loveOpenReaction(scene);
            }
        }]
    });
}

function loveOpenReaction(scene) {
    if (!scene || scene.id === 'none') return;
    if (typeof closePhone === 'function') closePhone();
    const title = scene.id === 'stay' ? 'They know' : (scene.id === 'hit' ? 'It gets physical' : (scene.id === 'verbal' ? 'They let you have it' : 'They break'));
    const npc = scene.id === 'stay' ? `${scene.partnerName}: I know.` : `${scene.partnerName}: How could you.`;
    const mono = scene.id === 'stay'
        ? `${scene.partnerName} knows about ${scene.otherName}. They stay. The bond crashes, and from here the chance they catch you is doubled.`
        : `${scene.line} ${scene.married ? 'A marriage does not end for free. The court is next.' : 'A breakup costs nothing.'}`;
    openChoiceCard({
        pill: 'Love',
        title,
        npcLine: npc,
        monologue: mono,
        choices: [{
            id: 'next',
            label: scene.needsCourt ? 'Go to the courthouse' : (scene.id === 'stay' ? 'Live with it' : 'They leave'),
            run: () => {
                if (scene.needsCourt) loveOpenCourt(scene.partner, null);
                else if (typeof renderAll === 'function') renderAll();
            }
        }]
    });
}

function loveOpenCourt(partner, next) {
    const ruling = typeof lawRuling === 'function' ? lawRuling('divorce', state) : null;
    if (!ruling || !partner) { showToast('The court is not ready.'); return; }
    const share = Math.round(ruling.share * 100);
    if (typeof closePhone === 'function') closePhone();
    if (typeof closePersonModal === 'function') closePersonModal();
    openChoiceCard({
        pill: 'Law',
        title: 'Courthouse',
        npcLine: 'The ruling is read out.',
        monologue: `${ruling.country} divorce. The court orders ${fmtMoney(ruling.amount)}. That is ${share}% of a year of pay, plus a cut of what you hold, and at least ${fmtMoney(ruling.floor)}. What you cannot pay becomes debt.`,
        choices: [{
            id: 'accept',
            label: 'Accept the ruling',
            detail: next ? `Then you date ${next.name}.` : `${partner.name} is gone.`,
            run: () => {
                loveApplyDivorce(partner, state, next);
                if (typeof renderAll === 'function') renderAll();
            }
        }]
    });
}

function loveAfterScene(person, mode) {
    const result = loveApplyLean(person, mode, state);
    if (result && result.affair === 'caught') {
        if (typeof renderAll === 'function') renderAll();
        loveOpenReaction(result.scene);
        return;
    }
    if (result && result.affair === 'offer') {
        if (typeof renderAll === 'function') renderAll();
        loveOpenSneakChoice(person);
        return;
    }
    if (state.partner && state.partner.id === person.id) loveRefresh(person);
    else if (typeof renderAll === 'function') renderAll();
}

let phoneDrawerOpen = false;
let phoneQuery = '';
let phoneSwipeY = null;

function closePhone() {
    closePhoneDrawer();
    const modal = document.getElementById('phone-modal');
    if (modal) modal.classList.add('hidden');
}

function phoneUnlocked(s = state) {
    return Boolean(s && (s.age || 0) >= 10);
}

function phoneClockText() {
    const now = new Date();
    let hour = now.getHours();
    const minute = String(now.getMinutes()).padStart(2, '0');
    const suffix = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12 || 12;
    return `${hour}:${minute} ${suffix}`;
}

function openPhoneDrawer(focusSearch) {
    phoneDrawerOpen = true;
    const drawer = document.getElementById('phone-drawer');
    if (drawer) {
        drawer.classList.add('open');
        drawer.setAttribute('aria-hidden', 'false');
    }
    if (typeof renderPhoneHome === 'function') renderPhoneHome();
    if (focusSearch) {
        const search = document.getElementById('phone-drawer-search');
        if (search) search.focus();
    }
}

function closePhoneDrawer() {
    phoneDrawerOpen = false;
    const drawer = document.getElementById('phone-drawer');
    if (drawer) {
        drawer.classList.remove('open');
        drawer.setAttribute('aria-hidden', 'true');
    }
}

function filterPhoneApps(value) {
    phoneQuery = String(value || '').trim().toLowerCase();
    if (typeof renderPhoneHome === 'function') renderPhoneHome();
}

function phoneHomeAction() {
    const home = document.getElementById('phone-home');
    const onHome = home && !home.classList.contains('hidden');
    if (phoneDrawerOpen) {
        closePhoneDrawer();
        return;
    }
    if (onHome) {
        openPhoneDrawer();
        return;
    }
    phoneShow('home');
}

function bindPhoneDrawerSwipe() {
    const handle = document.getElementById('phone-drawer-handle');
    const grab = document.querySelector('.phone-drawer-grab');
    const onStart = event => {
        const point = event.touches ? event.touches[0] : event;
        phoneSwipeY = point.clientY;
    };
    const onEnd = event => {
        if (phoneSwipeY == null) return;
        const point = event.changedTouches ? event.changedTouches[0] : event;
        const dy = point.clientY - phoneSwipeY;
        phoneSwipeY = null;
        if (dy < -28) openPhoneDrawer();
        if (dy > 28) closePhoneDrawer();
    };
    [handle, grab].forEach(el => {
        if (!el || el.dataset.swipeBound) return;
        el.dataset.swipeBound = '1';
        el.addEventListener('touchstart', onStart, { passive: true });
        el.addEventListener('touchend', onEnd);
        el.addEventListener('mousedown', onStart);
        el.addEventListener('mouseup', onEnd);
    });
}

function openPhone() {
    if (state.isDead) { showToast('This life has ended.'); return; }
    if (!phoneUnlocked(state)) {
        showToast('Phone unlocks at age 10');
        return;
    }
    bindPhoneDrawerSwipe();
    phoneQuery = '';
    const search = document.getElementById('phone-drawer-search');
    if (search) search.value = '';
    phoneShow('home');
    document.getElementById('phone-modal').classList.remove('hidden');
}

function openPhoneApp(app) {
    openPhone();
    if (!phoneUnlocked(state) || state.isDead) return;
    if (app === 'rinder') openRinder();
    if (app === 'messages') openPhoneMessages();
    if (app === 'jobs' && typeof openJobsApp === 'function') openJobsApp();
    if (app === 'bank' && typeof openBankApp === 'function') openBankApp();
    if (app === 'invest' && typeof openInvestApp === 'function') openInvestApp();
    if (app === 'homes' && typeof openHomesApp === 'function') openHomesApp();
}

function phoneShow(which) {
    closePhoneDrawer();
    ['home', 'rinder', 'messages', 'jobs', 'bank', 'invest', 'homes'].forEach(name => {
        const el = document.getElementById(`phone-${name}`);
        if (el) el.classList.toggle('hidden', name !== which);
    });
    const screen = document.getElementById('phone-screen');
    if (screen) screen.classList.toggle('phone-in-app', which !== 'home');
    const titleBar = document.getElementById('phone-title-bar');
    if (titleBar) titleBar.classList.toggle('hidden', which === 'home');
    const title = document.getElementById('phone-title');
    if (title) {
        const names = { rinder: 'Rinder', messages: 'Messages', jobs: 'Jobs', bank: 'Bank', invest: 'Invest', homes: 'Homes' };
        title.textContent = names[which] || 'Phone';
    }
    const clock = document.getElementById('phone-clock');
    if (clock) clock.textContent = phoneClockText();
    const carrier = document.getElementById('phone-carrier');
    if (carrier) carrier.textContent = state.city || state.country || 'MOKSHA';
    if (which === 'jobs' && typeof renderJobBoard === 'function') renderJobBoard();
    if (which === 'bank' && typeof renderBankApp === 'function') renderBankApp();
    if (which === 'invest' && typeof renderInvestApp === 'function') renderInvestApp();
    if (which === 'homes' && typeof renderHomesApp === 'function') renderHomesApp();
    if (which === 'home' && typeof renderPhoneHome === 'function') renderPhoneHome();
}

function openRinder() {
    if (!loveIsOpen()) { showToast(`Rinder opens at ${getLoveRules().dateMinAge}.`); return; }
    phoneShow('rinder');
    if (!state.rinderProfile || state.rinderProfile.rinderDone) state.rinderProfile = loveMakeRinderProfile(state);
    renderRinder(state.rinderProfile, 'profile');
}

function phoneUnreadCount(s = state) {
    const inbox = typeof ensurePhoneInbox === 'function' ? ensurePhoneInbox(s) : [];
    return inbox.filter(thread => thread && !thread.read && !thread.replied).length;
}

function renderRinder(person, mode) {
    const card = document.getElementById('rinder-card');
    const actions = document.getElementById('rinder-actions');
    if (!card || !actions) return;
    const chance = rinderMatchChance(person, state);
    const hook = rinderHookupChance(person, state);
    card.className = 'rinder-hero';
    card.innerHTML = '';
    const face = document.createElement('div');
    face.className = 'rinder-hero-face';
    face.innerHTML = buildCharacterSVG(person.appearance, person.age, person.looks || 70, 90, person.gender, person.race || state.race);
    const copy = document.createElement('div');
    copy.className = 'min-w-0';
    copy.innerHTML = `<div class="font-bold text-base text-white truncate">${loveEsc(person.name)} <span class="text-slate-400 font-semibold">${person.age}</span></div><p class="text-[11px] text-slate-400">${loveEsc(person.vibe || '')}${person.jobTitle ? ` · ${loveEsc(person.jobTitle)}` : ''}</p><p class="text-[11px] text-neonpink mt-1">Date match ${chance}%</p>${mode === 'match' ? `<p class="text-[11px] text-slate-300 mt-0.5">Hookup ${hook}%</p>` : ''}`;
    card.appendChild(face);
    card.appendChild(copy);
    actions.innerHTML = '';
    if (mode === 'match') {
        actions.appendChild(lovePhoneButton('Ask for a date', 'Dinner. Dating comes later, if the night goes there.', () => {
            person.rinderDone = true;
            state.rinderProfile = null;
            closePhone();
            loveFollowOuting(person, loveInviteDinner(person));
        }));
        actions.appendChild(lovePhoneButton('Ask for a hookup', 'Casual. You can still see other people.', () => {
            const roll = rinderHookupChance(person, state);
            person.rinderDone = true;
            state.rinderProfile = null;
            if ((typeof karmaSucceeds === 'function' ? karmaSucceeds(roll) : Math.random() * 100 < roll)) {
                const result = loveStartHookup(person, state);
                closePhone();
                if (result && result.affair === 'offer') loveOpenSneakChoice(person);
                else if (result && result.affair === 'caught') loveOpenReaction(result.scene);
                else if (typeof renderAll === 'function') renderAll();
                return;
            } else {
                person.leanNos = (person.leanNos || 0) + 1;
                loveTrack(person, 'interest');
                addLog(`${person.name} matched, then turned down a hookup. Another try is harder.`);
                showToast('They wanted the date, not that');
            }
            closePhone();
            if (typeof renderAll === 'function') renderAll();
        }));
        return;
    }
    const swipe = document.createElement('div');
    swipe.className = 'rinder-swipe';
    const reject = document.createElement('button');
    reject.type = 'button';
    reject.className = 'text-neonpink';
    reject.title = 'Reject';
    reject.innerHTML = '<i class="fa-solid fa-xmark"></i>';
    reject.onclick = () => {
        state.rinderProfile = loveMakeRinderProfile(state);
        renderRinder(state.rinderProfile, 'profile');
    };
    const select = document.createElement('button');
    select.type = 'button';
    select.className = 'text-neonemerald';
    select.title = 'Select';
    select.innerHTML = '<i class="fa-solid fa-heart"></i>';
    select.onclick = () => {
        if ((typeof karmaSucceeds === 'function' ? karmaSucceeds(chance) : Math.random() * 100 < chance)) renderRinder(person, 'match');
        else {
            addLog(`${person.name} passed on Rinder.`);
            showToast('No match');
            state.rinderProfile = loveMakeRinderProfile(state);
            renderRinder(state.rinderProfile, 'profile');
        }
    };
    swipe.append(reject, select);
    actions.appendChild(swipe);
    actions.appendChild(lovePhoneButton('Select', `${chance}% they match, from your looks and money.`, select.onclick));
    actions.appendChild(lovePhoneButton('Reject', 'Next profile. No penalty.', reject.onclick));
}

function lovePhoneButton(label, sub, run) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'w-full p-3 rounded-2xl bg-appbg border border-neonpink/30 text-left';
    btn.innerHTML = `<div class="font-bold text-xs text-neonpink">${loveEsc(label)}</div><div class="text-[10px] text-slate-400 mt-0.5">${loveEsc(sub)}</div>`;
    btn.onclick = run;
    return btn;
}

function phoneFindPerson(personId) {
    const rows = typeof phonePeople === 'function' ? phonePeople(state) : [];
    const hit = rows.find(row => row.person.id === personId);
    return hit ? hit.person : null;
}

function phoneReplyOptions(thread) {
    const name = thread.name || 'Them';
    return [
        { id: 'warm', label: 'Answer straight', detail: 'Bond up. A normal reply.', rel: 3, hits: { cheer: 2 }, log: `You answered ${name} straight.`, thought: 'No performance. Just a reply.', reply: 'Okay. That is enough for today.' },
        { id: 'lie', label: 'Say you are thriving', detail: 'Charm. The lie sits there.', rel: 1, hits: { charm: 2, cheer: -2 }, log: `You told ${name} you were thriving.`, thought: 'The sentence was clean. The year was not.' },
        { id: 'read', label: 'Leave it on read', detail: 'Quiet. Bond dips.', rel: -3, hits: { willpower: 2, cheer: -2 }, log: `You left ${name} on read.`, thought: 'Silence is a reply with better lighting.' },
        { id: 'clap', label: 'Clap back', detail: 'Street. Bond takes the hit.', rel: -4, hits: { street: 2, charm: -2 }, log: `You clapped back at ${name}.`, thought: 'They wanted a reaction. They got one.' }
    ];
}

function openPhoneThread(threadId) {
    const inbox = typeof ensurePhoneInbox === 'function' ? ensurePhoneInbox(state) : [];
    const thread = inbox.find(row => row.id === threadId);
    const box = document.getElementById('phone-threads');
    if (!box || !thread) return;
    thread.read = true;
    box.innerHTML = '';
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'text-[10px] font-bold text-neoncyan';
    back.textContent = 'All threads';
    back.onclick = () => openPhoneMessages();
    const head = document.createElement('p');
    head.className = 'text-xs font-bold text-white';
    head.textContent = `${thread.name} · ${thread.label}`;
    const bubble = document.createElement('p');
    bubble.className = 'p-3 rounded-2xl bg-appbg border border-slate-800 text-[12px] text-slate-200 leading-snug';
    bubble.textContent = thread.text;
    box.append(back, head, bubble);
    if (thread.replied) {
        const done = document.createElement('p');
        done.className = 'text-[11px] text-slate-400';
        done.textContent = thread.replyLabel ? `You: ${thread.replyLabel}` : 'You already answered.';
        if (thread.followUp) {
            const follow = document.createElement('p');
            follow.className = 'p-3 rounded-2xl bg-surface border border-slate-800 text-[12px] text-slate-300';
            follow.textContent = thread.followUp;
            box.append(done, follow);
        } else box.appendChild(done);
        return;
    }
    phoneReplyOptions(thread).forEach(choice => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'w-full p-3 rounded-2xl bg-appbg border border-slate-800 text-left';
        btn.innerHTML = `<div class="font-bold text-xs text-white">${loveEsc(choice.label)}</div><div class="text-[10px] text-slate-400 mt-0.5">${loveEsc(choice.detail)}</div>`;
        btn.onclick = () => {
            const person = phoneFindPerson(thread.personId);
            if (person && typeof modRelationship === 'function') modRelationship(person, choice.rel);
            if (person && typeof rememberPerson === 'function') rememberPerson(person, choice.log, choice.rel < 0 ? 'grudge' : 'positive');
            if (typeof yearCardApplyHits === 'function') yearCardApplyHits(choice.hits);
            thread.replied = true;
            thread.replyLabel = choice.label;
            thread.followUp = choice.reply;
            addLog(choice.log, choice.thought);
            if (typeof renderAll === 'function') renderAll();
            openPhoneThread(thread.id);
        };
        box.appendChild(btn);
    });
}

function openPhoneMessages() {
    phoneShow('messages');
    const box = document.getElementById('phone-threads');
    box.innerHTML = '';
    const people = typeof phonePeople === 'function' ? phonePeople(state) : loveMessagePeople(state);
    if (typeof phoneSeedThread === 'function') {
        people.slice(0, 6).forEach(row => phoneSeedThread(row.person, row.label, state));
    }
    const inbox = typeof ensurePhoneInbox === 'function' ? ensurePhoneInbox(state) : [];
    if (!inbox.length) {
        box.innerHTML = '<p class="text-[11px] text-slate-400 p-3">No thread yet. Family, friends, rivals, and anyone you are dating can land here.</p>';
        return;
    }
    inbox.forEach(thread => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'phone-thread';
        const unread = !thread.read && !thread.replied ? 'text-neoncyan' : 'text-slate-400';
        const person = phoneFindPerson(thread.personId);
        const face = person && typeof buildCharacterSVG === 'function'
            ? buildCharacterSVG(person.appearance, person.age, person.looks || 70, 90, person.gender, person.race || state.race)
            : '';
        btn.innerHTML = `<span class="phone-thread-face">${face}</span><span class="min-w-0 flex-1"><span class="font-bold text-xs text-white truncate block">${loveEsc(thread.name)}</span><span class="text-[10px] ${unread} truncate block">${loveEsc(thread.text)}</span></span><span class="text-[10px] font-bold text-neonpink shrink-0">${loveEsc(thread.label)}</span>`;
        btn.onclick = () => openPhoneThread(thread.id);
        box.appendChild(btn);
    });
}

(function attachLovePersonActions() {
    if (typeof openPersonModal !== 'function') return;
    const previous = openPersonModal;
    openPersonModal = function (person) {
        previous(person);
        renderLovePersonActions(person);
    };
})();
