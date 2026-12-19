const CAREER_ACCENT = {
    amber: { pill: 'bg-neonamber/15 border-neonamber/40 text-neonamber', border: 'border-neonamber/40', bar: 'bg-neonamber', soft: 'bg-neonamber/10' },
    cyan: { pill: 'bg-neoncyan/15 border-neoncyan/40 text-neoncyan', border: 'border-neoncyan/40', bar: 'bg-neoncyan', soft: 'bg-neoncyan/10' },
    emerald: { pill: 'bg-neonemerald/15 border-neonemerald/40 text-neonemerald', border: 'border-neonemerald/40', bar: 'bg-neonemerald', soft: 'bg-neonemerald/10' }
};

let jobBoardDomain = null;
let careerTab = 'actions';
let careerFocus = null;

function careerSetTab(tab) {
    careerTab = tab === 'people' ? 'people' : 'actions';
    careerFocus = null;
    renderCareerPage();
}

function careerStressWord(value) {
    if (value >= 71) return 'Breaking';
    if (value >= 46) return 'Heavy';
    if (value >= 26) return 'Tight';
    return 'Steady';
}

function careerAccent(domain) {
    return CAREER_ACCENT[(domain && domain.accent) || 'cyan'] || CAREER_ACCENT.cyan;
}

function openCareerPage() {
    const modal = document.getElementById('career-modal');
    if (!modal) return;
    if (typeof careerWatch === 'function' && state.isEmployed) {
        const watched = careerWatch(state);
        if (watched && watched.fired) {
            if (typeof renderAll === 'function') renderAll();
            return;
        }
    }
    careerTab = 'actions';
    careerFocus = null;
    renderCareerPage();
    modal.classList.remove('hidden');
}

function closeCareerPage() {
    const modal = document.getElementById('career-modal');
    if (modal) modal.classList.add('hidden');
}

function careerAction(run) {
    const result = run();
    if (result && result.ok === false && result.reason && !result.fired) showToast(result.reason);
    if (typeof renderAll === 'function') renderAll();
    if (!state.isEmployed || (result && result.fired)) {
        closeCareerPage();
        return;
    }
    renderCareerPage();
    const modal = document.getElementById('career-modal');
    if (modal) modal.classList.remove('hidden');
}

function careerButton(label, detail, enabled, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = enabled
        ? 'w-full p-3 rounded-2xl bg-appbg hover:bg-surface border border-slate-700 text-left'
        : 'w-full p-3 rounded-2xl bg-appbg border border-slate-800 text-left opacity-70';
    const title = document.createElement('div');
    title.className = 'text-xs font-bold text-white';
    title.textContent = label;
    const sub = document.createElement('p');
    sub.className = 'text-[11px] text-slate-400 mt-0.5';
    sub.textContent = detail;
    btn.append(title, sub);
    if (enabled) btn.onclick = onClick;
    return btn;
}

function careerMeter(label, value, barClass) {
    const row = document.createElement('div');
    row.className = 'space-y-1';
    const top = document.createElement('div');
    top.className = 'flex items-center justify-between text-[10px] font-bold text-slate-300';
    const name = document.createElement('span');
    name.textContent = label;
    const num = document.createElement('span');
    num.className = 'font-mono-num text-white';
    num.textContent = String(value);
    top.append(name, num);
    const track = document.createElement('div');
    track.className = 'h-1.5 rounded-full bg-slate-800 overflow-hidden';
    const fill = document.createElement('div');
    fill.className = `h-full rounded-full ${barClass}`;
    fill.style.width = `${clamp(value)}%`;
    track.append(fill);
    row.append(top, track);
    return row;
}

function careerPersonRow(person, rivalNote) {
    const row = document.createElement('div');
    row.className = 'flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-appbg border border-slate-800';
    const left = document.createElement('div');
    const name = document.createElement('div');
    name.className = 'text-xs font-bold text-white';
    name.textContent = person.name;
    const meta = document.createElement('p');
    meta.className = 'text-[10px] text-slate-500';
    meta.textContent = person.rivalTarget && person.rivalTarget !== 'you'
        ? `${person.title} · at odds with ${person.rivalTarget}`
        : person.title;
    left.append(name, meta);
    const right = document.createElement('div');
    right.className = 'text-right shrink-0';
    const rel = document.createElement('div');
    rel.className = 'text-[10px] font-mono-num font-bold text-slate-300';
    rel.textContent = `${person.rel}%`;
    right.append(rel);
    const mood = person.rivalTarget === 'you'
        ? 'Rival'
        : person.odd && person.rivalHeat
            ? 'Odd · sore'
            : person.odd
                ? 'Odd'
                : person.rivalHeat
                    ? 'Sore'
                    : '';
    if (mood) {
        const heat = document.createElement('div');
        heat.className = person.rivalTarget === 'you' ? 'text-[10px] font-bold text-rose-300' : 'text-[10px] font-bold text-slate-400';
        heat.textContent = mood;
        right.append(heat);
    } else if (rivalNote) {
        const note = document.createElement('div');
        note.className = 'text-[10px] text-slate-500';
        note.textContent = rivalNote;
        right.append(note);
    }
    row.append(left, right);
    return row;
}

function careerPeopleBlock(label, people) {
    const wrap = document.createElement('div');
    wrap.className = 'space-y-1.5';
    const head = document.createElement('p');
    head.className = 'text-[10px] font-extrabold uppercase tracking-wider text-slate-500';
    head.textContent = label;
    wrap.append(head);
    if (!people || !people.length) {
        const empty = document.createElement('p');
        empty.className = 'text-[11px] text-slate-500 px-1';
        empty.textContent = 'No one in this seat.';
        wrap.append(empty);
        return wrap;
    }
    people.forEach(person => wrap.append(careerPersonRow(person)));
    return wrap;
}

function careerPaintTabs() {
    const actions = document.getElementById('career-tab-actions');
    const people = document.getElementById('career-tab-people');
    if (!actions || !people) return;
    const on = 'flex-1 py-2 rounded-xl text-[11px] font-extrabold border border-slate-700 bg-slate-800 text-white';
    const off = 'flex-1 py-2 rounded-xl text-[11px] font-extrabold border border-slate-800 bg-appbg text-slate-400';
    actions.className = careerTab === 'actions' ? on : off;
    people.className = careerTab === 'people' ? on : off;
}

function careerPipNote(post, score) {
    if (!post || !post.pip) return '';
    const years = (state.age || 0) - post.pip.startAge;
    const gain = score - post.pip.startScore;
    const gainText = `${gain >= 0 ? '+' : ''}${gain} since it started`;
    if (years < 1) return `Performance plan. Review ${score} (${gainText}). +10 this year clears it. If not, +20 by the end of next year or the job ends.`;
    return `Performance plan, year ${years + 1}. Review ${score} (${gainText}). It clears at +20. Two years without that ends the job.`;
}

function renderCareerEmployed(box) {
    const post = state.career;
    const domain = post && getCareerDomain(post.domainId);
    const company = post && getCareerCompany(post.companyId);
    if (!domain || !company) {
        box.append(careerButton('Quit', state.jobTitle ? `${state.jobTitle}. ${fmtMoney(state.salary || 0)}/yr. This job sits outside a company ladder.` : 'Leave the job.', true, () => careerAction(() => careerQuit(state))));
        const note = document.createElement('p');
        note.className = 'text-[11px] text-slate-400';
        note.textContent = 'A domain job is on the Jobs app in the phone.';
        box.append(note);
        return;
    }
    const accent = careerAccent(domain);
    const gate = careerYearGate(post, state);
    const scored = careerScoreParts(state, post);
    const nextRung = post.rung + 1;
    const bar = post.rung < 0 && domain.pit ? domain.pit.bar : (CAREER_RANKS[post.rung] ? CAREER_RANKS[post.rung].bar : 100);

    const hero = document.createElement('div');
    hero.className = `p-3 rounded-2xl border ${accent.border} ${accent.soft}`;
    const kicker = document.createElement('p');
    kicker.className = 'text-[10px] font-extrabold uppercase tracking-wider text-slate-400';
    kicker.textContent = `${company.name} · ${domain.name}`;
    const title = document.createElement('h3');
    title.className = 'text-base font-extrabold text-white mt-1';
    title.textContent = state.jobTitle || careerTitle(domain, post.rung);
    const pay = document.createElement('p');
    pay.className = 'text-[12px] text-slate-300 mt-1';
    pay.textContent = `${fmtMoney(state.salary || 0)}/yr · ${gate.years} year${gate.years === 1 ? '' : 's'} in this rung`;
    const voice = document.createElement('p');
    voice.className = 'text-[11px] text-slate-400 mt-2';
    voice.textContent = post.rung < 0
        ? `${domain.pit.title} is the long start. A strong year can reach ${domain.titles[0]} at year ${domain.pit.low}. The far end is year ${domain.pit.high}.`
        : domain.voice;
    hero.append(kicker, title, pay, voice);
    box.append(hero);

    const meters = document.createElement('div');
    meters.className = 'space-y-3';
    meters.append(careerMeter('Review', scored.score, accent.bar));
    meters.append(careerMeter(`Stress · ${careerStressWord(post.stress || 0)}`, post.stress || 0, 'bg-rose-400'));
    box.append(meters);
    const pip = careerPipNote(post, scored.score);
    if (pip) {
        const banner = document.createElement('p');
        banner.className = 'text-[11px] text-rose-200 bg-rose-950/40 border border-rose-900/60 rounded-xl px-3 py-2';
        banner.textContent = pip;
        box.append(banner);
    }
    if ((post.politics || 0) > 0 || (post.jobRisk || 0) > 0) {
        const heat = document.createElement('p');
        heat.className = 'text-[11px] text-slate-400';
        heat.textContent = `The building is sour. Review drag ${post.politics || 0}. Chance the job ends this year ${Math.min(48, post.jobRisk || 0)}%.`;
        box.append(heat);
    }

    if (careerTab === 'people') {
        renderCareerPeople(box, post);
        return;
    }

    const stepDetail = post.rung >= 14
        ? 'Top seat.'
        : !gate.open
            ? `Earliest step is year ${gate.low}. You have ${gate.years}. Review ${scored.score}, wants ${bar}.`
            : post.rung >= 11
                ? `${careerTitle(domain, nextRung)}. Review ${scored.score}, wants ${bar}, then a capped roll.`
                : `${careerTitle(domain, nextRung)}. Review ${scored.score}. Wants ${bar}. Time fills from year ${gate.low} to ${gate.high}.`;
    if (post.rung < 14) {
        box.append(careerButton('Step up', stepDetail, true, () => careerAction(() => careerStepUp(state))));
    }

    const raiseReady = post.lastRaiseAge !== state.age && gate.years >= 1 && scored.score >= 45;
    box.append(careerButton('Ask for a raise', post.lastRaiseAge === state.age ? 'Already asked this year.' : `Once this year. Review ${scored.score}. Wants 45, and a year in the rung.`, raiseReady, () => careerAction(() => careerAskRaise(state))));
    box.append(careerButton('Extra work', post.extraWorkAge === state.age ? 'Already on this year.' : 'Once this year. It lifts contribution, habit, and the streak. Stress rises.', post.extraWorkAge !== state.age, () => careerAction(() => careerExtraWork(state))));

    const elsewhere = document.createElement('p');
    elsewhere.className = 'text-[11px] text-slate-500';
    elsewhere.textContent = 'Other companies are on the Jobs app.';
    box.append(elsewhere);
    box.append(careerButton('Quit', 'You leave the company. Pay stops.', true, () => careerAction(() => careerQuit(state))));
}

function careerFocusButton(label, detail, run) {
    return careerButton(label, detail, true, () => {
        careerAction(run);
        careerTab = 'people';
    });
}

function openCareerPerson(person, seat) {
    if (typeof careerHydratePerson === 'function') careerHydratePerson(person, seat, state);
    if (typeof openPersonModal === 'function') openPersonModal(person);
}

function careerBack(focus) {
    return careerButton('Back', 'The rest of the floor.', true, () => { careerFocus = focus || null; renderCareerPage(); });
}

function renderCareerPeople(box, post) {
    const roster = post.roster;
    if (typeof careerStampRoster === 'function') careerStampRoster(roster);
    if (!roster) {
        const empty = document.createElement('p');
        empty.className = 'text-[11px] text-slate-400';
        empty.textContent = 'No one is on this roster yet.';
        box.append(empty);
        return;
    }

    if (careerFocus === 'snitch-lead') {
        const note = document.createElement('p');
        note.className = 'text-[11px] text-slate-400';
        note.textContent = 'Skip-level, or your boss. A story about the boss told to a colleague can walk straight back. A story about the skip-level told to your boss can do the same.';
        box.append(note);
        if (roster.skip) box.append(careerButton(`Skip-level · ${roster.skip.name}`, 'Snitch about them to your boss.', true, () => { careerFocus = 'snitch-skip'; renderCareerPage(); }));
        if (roster.boss) box.append(careerButton(`Boss · ${roster.boss.name}`, 'Snitch about them to the skip-level, or to a colleague.', true, () => { careerFocus = 'snitch-boss'; renderCareerPage(); }));
        box.append(careerBack(null));
        return;
    }
    if (careerFocus === 'snitch-skip' && roster.skip && roster.boss) {
        box.append(careerPersonRow(roster.skip));
        box.append(careerFocusButton(`Tell ${roster.boss.name}`, 'Your boss can use it, or hand it back to the skip-level. A backfire sits on your review and can end the job.', () => careerSnitchSkip(state)));
        box.append(careerBack('snitch-lead'));
        return;
    }
    if (careerFocus === 'snitch-boss' && roster.boss) {
        box.append(careerPersonRow(roster.boss));
        if (roster.skip) box.append(careerFocusButton(`Tell ${roster.skip.name}`, 'If the boss stays, the review drops and the job gets less safe.', () => careerSnitchBoss(state)));
        box.append(careerButton('Tell a colleague', 'Same level. They can sit on it, or take it to the boss.', true, () => { careerFocus = 'snitch-boss-peer'; renderCareerPage(); }));
        box.append(careerBack('snitch-lead'));
        return;
    }
    if (careerFocus === 'snitch-boss-peer' && roster.boss) {
        const note = document.createElement('p');
        note.className = 'text-[11px] text-slate-400';
        note.textContent = `Who hears it about ${roster.boss.name}. A cold colleague is the one most likely to walk it back.`;
        box.append(note);
        (roster.colleagues || []).forEach(person => {
            box.append(careerFocusButton(`${person.name} · ${person.rel}%`, person.rivalTarget === 'you' ? 'Already at odds with you.' : 'A same-level colleague.', () => careerSnitchBossToPeer(person.id, state)));
        });
        box.append(careerBack('snitch-boss'));
        return;
    }
    if (careerFocus === 'snitch-colleagues') {
        const note = document.createElement('p');
        note.className = 'text-[11px] text-slate-400';
        note.textContent = 'Pick a colleague. Then choose the boss or the skip-level.';
        box.append(note);
        (roster.colleagues || []).forEach(person => {
            const tag = person.rivalTarget === 'you' ? 'Rival' : `${person.rel}%`;
            box.append(careerButton(`${person.name} · ${tag}`, person.title, true, () => { careerFocus = `snitch-c:${person.id}`; renderCareerPage(); }));
        });
        box.append(careerBack(null));
        return;
    }
    if (careerFocus && careerFocus.indexOf('snitch-c:') === 0) {
        const colleague = careerFindPerson(roster, careerFocus.slice('snitch-c:'.length));
        if (colleague) {
            box.append(careerPersonRow(colleague));
            if (roster.boss) box.append(careerFocusButton(`Tell ${roster.boss.name}`, `About ${colleague.name}. A miss makes both of them colder.`, () => careerSnitchColleague(colleague.id, 'boss', state)));
            if (roster.skip) box.append(careerFocusButton(`Tell ${roster.skip.name}`, `About ${colleague.name}. It travels further than the boss.`, () => careerSnitchColleague(colleague.id, 'skip', state)));
            box.append(careerBack('snitch-colleagues'));
            return;
        }
    }
    const openRow = (label, person, seat) => {
        const wrap = document.createElement('button');
        wrap.type = 'button';
        wrap.className = 'w-full text-left';
        wrap.append(careerPersonRow(person));
        wrap.onclick = () => openCareerPerson(person, seat);
        const block = document.createElement('div');
        block.className = 'space-y-1.5';
        const head = document.createElement('p');
        head.className = 'text-[10px] font-extrabold uppercase tracking-wider text-slate-500';
        head.textContent = label;
        block.append(head, wrap);
        box.append(block);
    };
    if (roster.skip) openRow('Skip-level', roster.skip, 'skip');
    if (roster.boss) openRow('Boss', roster.boss, 'boss');
    if ((roster.colleagues || []).length) {
        const block = document.createElement('div');
        block.className = 'space-y-1.5';
        const head = document.createElement('p');
        head.className = 'text-[10px] font-extrabold uppercase tracking-wider text-slate-500';
        head.textContent = 'Colleagues';
        block.append(head);
        roster.colleagues.forEach(person => {
            const wrap = document.createElement('button');
            wrap.type = 'button';
            wrap.className = 'w-full text-left';
            wrap.append(careerPersonRow(person));
            wrap.onclick = () => openCareerPerson(person, 'colleague');
            block.append(wrap);
        });
        box.append(block);
    }
    if ((post.rung || 0) >= 8 && (roster.team || []).length) {
        box.append(careerPeopleBlock('Your team', roster.team));
        const later = document.createElement('p');
        later.className = 'text-[10px] text-slate-500';
        later.textContent = 'Their reviews, raises, tasks, and training come later.';
        box.append(later);
    }
    box.append(careerButton('Snitch about the boss', 'Opens the skip-level and your boss.', !!(roster.boss || roster.skip), () => { careerFocus = 'snitch-lead'; renderCareerPage(); }));
    box.append(careerButton('Snitch about a colleague', 'Opens everyone on your level.', (roster.colleagues || []).length > 0, () => { careerFocus = 'snitch-colleagues'; renderCareerPage(); }));
}

function renderCareerPage() {
    const box = document.getElementById('career-body');
    const title = document.getElementById('career-title');
    if (!box) return;
    box.innerHTML = '';
    careerPaintTabs();
    const domain = state.career && getCareerDomain(state.career.domainId);
    if (title) title.textContent = domain ? domain.name : (state.jobTitle || 'Work');
    if (!state.isEmployed) {
        const note = document.createElement('p');
        note.className = 'text-[11px] text-slate-400';
        note.textContent = 'You are not working. Listings are the Jobs app on your phone.';
        box.append(note);
        return;
    }
    renderCareerEmployed(box);
}

function openJobsApp() {
    if (state.isDead) { showToast('This life has ended.'); return; }
    if (typeof openPhone === 'function') openPhone();
    jobBoardDomain = null;
    if (typeof phoneShow === 'function') phoneShow('jobs');
    renderJobBoard();
}

function renderJobBoard() {
    const box = document.getElementById('phone-jobs-body');
    if (!box) return;
    box.innerHTML = '';
    if (state.jobInterview) {
        renderJobInterview(box);
        return;
    }
    if (jobBoardDomain) {
        renderJobDomain(box, jobBoardDomain);
        return;
    }
    renderJobHome(box);
}

function renderJobHome(box) {
    const note = document.createElement('p');
    note.className = 'text-[11px] text-slate-400';
    note.textContent = (state.age || 0) < 16
        ? 'Listings open at 16. A domain shows the openings each company has this year.'
        : 'Pick a domain. Each company posts the seats it has open this year. A call-in leads to an interview.';
    box.append(note);
    if (state.isEmployed) {
        const company = state.career && getCareerCompany(state.career.companyId);
        const now = document.createElement('p');
        now.className = 'text-[11px] text-slate-300';
        now.textContent = company
            ? `You work at ${company.name} as ${state.jobTitle}. Applying elsewhere is a switch.`
            : `You work as ${state.jobTitle || 'your current job'}. Taking a seat here replaces it.`;
        box.append(now);
    }
    const fee = careerRecruiterFee(state);
    box.append(careerButton('Paid recruiter', `Pay ${fmtMoney(fee)} now. They get you into a room more often. The seat is rarely the best one, and they take 10% of the salary if you are hired.`, (state.age || 0) >= 16 && (state.cash || 0) >= fee, () => {
        const result = careerHireRecruiter(state);
        if (result && result.ok === false && result.reason) showToast(result.reason);
        if (typeof renderAll === 'function') renderAll();
        renderJobBoard();
    }));
    getCareerDomains().forEach(domain => {
        const accent = careerAccent(domain);
        const locked = (state.age || 0) < domain.minAge;
        const pit = domain.degree && domain.pit && !careerHasDegree(state);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `w-full p-3 rounded-2xl bg-appbg border ${accent.border} text-left`;
        const head = document.createElement('div');
        head.className = 'flex items-center justify-between gap-2';
        const name = document.createElement('div');
        name.className = 'text-xs font-extrabold text-white flex items-center gap-1.5';
        const icon = document.createElement('i');
        icon.className = `fa-solid ${domain.mark || 'fa-briefcase'} text-[11px]`;
        const label = document.createElement('span');
        label.textContent = domain.name;
        name.append(icon, label);
        const pill = document.createElement('span');
        pill.className = `px-2 py-0.5 rounded-lg border text-[10px] font-bold ${accent.pill}`;
        pill.textContent = locked ? `Age ${domain.minAge}` : (pit ? 'Degree or the long start' : domain.collar === 'white' ? 'White collar' : 'Blue collar');
        head.append(name, pill);
        const sector = document.createElement('p');
        sector.className = 'text-[11px] text-slate-400 mt-1';
        sector.textContent = domain.sector;
        btn.append(head, sector);
        if (!locked) btn.onclick = () => { jobBoardDomain = domain.id; renderJobBoard(); };
        box.append(btn);
    });
}

function renderJobDomain(box, domainId) {
    const domain = getCareerDomain(domainId);
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'text-[11px] font-bold text-slate-300';
    back.textContent = '← Domains';
    back.onclick = () => { jobBoardDomain = null; renderJobBoard(); };
    box.append(back);
    const head = document.createElement('p');
    head.className = 'text-[11px] text-slate-400';
    head.textContent = domain.degree && !careerHasDegree(state)
        ? `No degree yet. ${domain.pit.title} is the seat these companies will interview you for. Reaching ${domain.titles[0]} takes ${domain.pit.low} to ${domain.pit.high} years.`
        : `${domain.name} this year. One right answer out of three clears a blue-collar interview. White collar asks two, and both have to be right.`;
    box.append(head);
    const openings = careerOpenings(domainId, state);
    if (!openings.length) {
        const empty = document.createElement('p');
        empty.className = 'text-[11px] text-slate-500';
        empty.textContent = 'No seats this year.';
        box.append(empty);
        return;
    }
    openings.forEach(opening => {
        const company = getCareerCompany(opening.companyId);
        const tried = careerTried(state, opening.id);
        const chance = careerSelectChance(state, opening, false);
        const pay = careerPay(domain, company, opening.rung);
        const title = careerTitle(domain, opening.rung);
        box.append(careerButton(
            `${title} · ${company.name}`,
            tried ? 'Already tried this year.' : `${fmtMoney(pay)}/yr · about ${chance}% they call you in`,
            !tried,
            () => {
                const result = careerApply(opening.id, domainId, state);
                if (result && result.ok === false && result.reason) showToast(result.reason);
                if (typeof renderAll === 'function') renderAll();
                renderJobBoard();
            }
        ));
    });
}

function renderJobInterview(box) {
    const interview = state.jobInterview;
    const question = interview.questions[interview.index];
    const domain = getCareerDomain(interview.opening.domainId);
    const company = getCareerCompany(interview.opening.companyId);
    const head = document.createElement('p');
    head.className = 'text-[11px] text-slate-400';
    head.textContent = `${company.name} · ${careerTitle(domain, interview.opening.rung)} · question ${interview.index + 1} of ${interview.questions.length}`;
    box.append(head);
    const prompt = document.createElement('p');
    prompt.className = 'text-sm font-bold text-white';
    prompt.textContent = question.prompt;
    box.append(prompt);
    question.options.forEach((option, index) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'w-full p-3 rounded-2xl bg-appbg hover:bg-surface border border-slate-700 text-left text-xs font-bold text-white';
        btn.textContent = option;
        btn.onclick = () => {
            const result = careerAnswer(index, state);
            if (result && result.hired) {
                if (typeof closePhone === 'function') closePhone();
                if (typeof renderAll === 'function') renderAll();
                return;
            }
            if (result && result.hired === false) showToast('The interview ended');
            if (typeof renderAll === 'function') renderAll();
            if (!state.jobInterview && typeof closePhone === 'function') {
                renderJobBoard();
            } else renderJobBoard();
        };
        box.append(btn);
    });
}

function careerGossipYearBusy() {
    return ['choice-card-modal', 'butterfly-event-modal', 'school-modal', 'era-dilemma-modal'].some(id => {
        const el = document.getElementById(id);
        return el && !el.classList.contains('hidden');
    });
}

function openJobYearCard(s = state) {
    const dad = s.familyTree && s.familyTree.dad;
    const speaker = dad && dad.name ? dad.name : 'Work';
    const due = !!(s.jobSearch && (s.age || 0) >= s.jobSearch.dueAge);
    openChoiceCard({
        pill: 'Time off',
        title: speaker,
        npcLine: due
            ? `${speaker} says this is the last quiet year. Take it off and open the job board, or a blue-collar seat gets picked for you.`
            : `${speaker} asks if you want to take this year off and open the job board before a job is picked for you.`,
        monologue: 'If I let the years run out, the job will not be one I chose.',
        settle: () => { s.jobYearAsk = false; },
        choices: [
            {
                id: 'time_off',
                label: 'Take the year off',
                detail: 'Opens the job board',
                weight: (st) => st.happy * 1.4 + st.energy * 0.8,
                run: () => {
                    s.tookYearOff = true;
                    if (due && s.jobSearch) s.jobSearch.dueAge = (s.age || 0) + 1;
                    addLog('Took the year off and opened the job board.');
                    if (typeof openJobsApp === 'function') openJobsApp();
                }
            },
            {
                id: 'leave',
                label: due ? 'Leave it' : 'Not this year',
                detail: due ? 'Assigns a blue-collar seat you qualify for' : 'The search keeps going',
                weight: (st) => st.energy * 1.2 + (100 - st.happy) * 0.4 + 15,
                run: () => {
                    if (due && typeof careerAssignQualifiedBlue === 'function') careerAssignQualifiedBlue(s);
                    else addLog('Left the job board closed for the year.');
                }
            }
        ]
    });
}

if (typeof processJobSearch === 'function' && !processJobSearch._careerPack) {
    processJobSearch = function (s = state) {
        s.wantJobPrompt = false;
        s.jobYearAsk = false;
        if (!s || s.isDead) return;
        if (s.isEmployed) {
            s.jobSearch = null;
            return;
        }
        if ((s.age || 0) < 18 || (typeof isInActiveSchool === 'function' && isInActiveSchool())) return;
        if (!s.jobSearch) {
            const startAge = s.age;
            const pushYears = randInt(3, 5);
            s.jobSearch = {
                startAge,
                pushYears,
                dueAge: startAge <= 21 ? 21 : startAge + pushYears
            };
        }
        s.jobYearAsk = true;
    };
    processJobSearch._careerPack = true;
}

if (typeof openLocationModal === 'function' && !openLocationModal._careerBoard) {
    const coreOpenLocationModal = openLocationModal;
    const boardOpenLocationModal = function (locKey, requestedTab) {
        if (locKey === 'work' && typeof openJobsApp === 'function') {
            openJobsApp();
            return;
        }
        return coreOpenLocationModal(locKey, requestedTab);
    };
    boardOpenLocationModal._careerBoard = true;
    openLocationModal = boardOpenLocationModal;
}

if (typeof revealYearPrompt === 'function' && !revealYearPrompt._mokshaGossip) {
    const coreRevealYearPrompt = revealYearPrompt;
    const gossipRevealYearPrompt = function (s, openedSchool) {
        coreRevealYearPrompt(s, openedSchool);
        if (!s || s.isDead || openedSchool) return;
        if (typeof careerOddBirthday === 'function') careerOddBirthday(s);
        if (s.jobYearAsk && !s.isEmployed && typeof openJobYearCard === 'function' && !careerGossipYearBusy()) {
            openJobYearCard(s);
            return;
        }
        if (typeof openCareerGossip !== 'function') return;
        if (careerGossipYearBusy()) return;
        openCareerGossip(s);
    };
    gossipRevealYearPrompt._mokshaGossip = true;
    revealYearPrompt = gossipRevealYearPrompt;
}
