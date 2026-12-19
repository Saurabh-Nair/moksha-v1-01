function openEarlyEraDilemmaModal(age) {
    const d = EARLY_ERA_DILEMMAS[age];
    if (!d) return false;
    state.pendingEarlyDilemmaAge = age;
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
        btn.onclick = () => {
            Object.entries(ch.stats || {}).forEach(([k, delta]) => modStat(k, delta));
            state.pendingEarlyDilemmaAge = null;
            addLog(ch.log);
            document.getElementById('era-dilemma-modal').classList.add('hidden');
            renderAll();
            showToast(`Age ${age} choice recorded`);
        };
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
        if (entry.thought) {
            const thought = document.createElement('p');
            thought.className = 'text-[11px] leading-snug italic text-slate-400 mt-1';
            thought.textContent = entry.thought;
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
