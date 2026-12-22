function resolveEarlyEraChoice(age, choice) {
    if (!choice) return;
    Object.entries(choice.stats || {}).forEach(([k, delta]) => modStat(k, delta));
    state.pendingEarlyDilemmaAge = null;
    addLog(choice.log);
    const eraModal = document.getElementById('era-dilemma-modal');
    if (eraModal) eraModal.classList.add('hidden');
    if (typeof renderAll === 'function') renderAll();
    if (typeof showToast === 'function') showToast(`Age ${age} choice recorded`);
}

function openEarlyEraDilemmaModal(age) {
    const d = EARLY_ERA_DILEMMAS[age];
    if (!d) return false;
    state.pendingEarlyDilemmaAge = age;
    if (typeof openChoiceCard === 'function') {
        openChoiceCard({
            pill: `Age ${age}`,
            title: d.title,
            npcLine: d.prompt,
            monologue: 'They are watching what I do. The pick is mine, even if I am small.',
            choices: (d.choices || []).map((ch, index) => ({
                id: `era_${age}_${index}`,
                label: ch.label,
                detail: ch.sub,
                weight: (st) => {
                    const stats = ch.stats || {};
                    return 8
                        + Math.max(0, stats.happy || 0) * ((st.happy || 0) / 20)
                        + Math.max(0, stats.smart || 0) * ((st.smart || 0) / 20)
                        + Math.max(0, -(stats.smart || 0)) * ((100 - (st.smart || 0)) / 25)
                        + Math.max(0, -(stats.happy || 0)) * ((100 - (st.happy || 0)) / 25);
                },
                run: () => resolveEarlyEraChoice(age, ch)
            }))
        });
        return true;
    }

    document.getElementById('ed-pill').textContent = `EARLY ERA • AGE ${age}`;
    document.getElementById('ed-title').textContent = d.title;
    document.getElementById('ed-prompt').textContent = d.prompt;

    const box = document.getElementById('ed-choices');
    box.innerHTML = '';
    d.choices.forEach(ch => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'w-full p-3 rounded-2xl bg-appbg hover:bg-surface border border-slate-800 hover:border-neonpurple/60 text-left transition flex items-center justify-between gap-2';
        btn.innerHTML = `<div><div class="font-bold text-xs text-white">${ch.label}</div><div class="text-[10px] text-slate-400 mt-0.5">${ch.sub}</div></div><i class="fa-solid fa-chevron-right text-xs text-neonpurple"></i>`;
        btn.onclick = () => resolveEarlyEraChoice(age, ch);
        box.appendChild(btn);
    });

    document.getElementById('era-dilemma-modal').classList.remove('hidden');
    return true;
}

function openLifeLogModal() {
    const body = document.getElementById('log-modal-body');
    body.innerHTML = '';
    state.logs.forEach(entry => {
        const div = document.createElement('div');
        div.className = 'p-2.5 rounded-xl bg-appbg border border-slate-800/90 text-xs flex items-start gap-2.5';
        const age = document.createElement('span');
        age.className = 'px-1.5 py-0.5 rounded bg-slate-800 text-neoncyan font-mono-num text-[10px] font-bold shrink-0';
        age.textContent = `Age ${entry.age}`;
        const copy = document.createElement('div');
        copy.className = 'min-w-0';
        const line = document.createElement('p');
        line.className = 'text-slate-200 leading-snug';
        line.textContent = entry.text || '';
        copy.appendChild(line);
        const view = Object.assign({}, state, { age: entry.age ?? state.age });
        const spoken = typeof storyDress === 'function'
            ? storyDress(entry.text, entry.thought || '', view).thought
            : (entry.thought || '');
        if (spoken) {
            const thought = document.createElement('p');
            thought.className = 'text-[11px] leading-snug italic text-slate-400 mt-1';
            thought.textContent = spoken;
            copy.appendChild(thought);
        }
        div.append(age, copy);
        body.appendChild(div);
    });
    document.getElementById('log-modal').classList.remove('hidden');
}
function closeLogModal() { document.getElementById('log-modal').classList.add('hidden'); }

function openLoanReminderModal(reminders) {
    const body = document.getElementById('lrm-body');
    if (!body) return;
    body.innerHTML = '';
    reminders.forEach(r => {
const div = document.createElement('div');
div.className = r.tone === 'angry'
    ? "p-3 rounded-2xl bg-rose-950/40 border border-rose-500/45 space-y-1"
    : "p-3 rounded-2xl bg-appbg border border-neoncyan/35 space-y-1";
div.innerHTML = `<div class="flex items-center justify-between gap-2"><span class="font-bold text-xs ${r.tone === 'angry' ? 'text-rose-300' : 'text-neoncyan'}">${r.heading}</span><span class="text-[10px] font-mono-num text-slate-400">${r.sub}</span></div><p class="text-[11px] text-slate-200 italic">"${r.msg.replace(/^"|"$/g, '')}"</p>`;
body.appendChild(div);
    });
    document.getElementById('loan-reminder-modal').classList.remove('hidden');
}

function closeLoanReminderModal() {
    const el = document.getElementById('loan-reminder-modal');
    if (el) el.classList.add('hidden');
}
