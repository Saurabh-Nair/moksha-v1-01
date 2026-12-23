// Core choice card. The card does not open school, work, or the doctor.
// A picked option runs a callback, and that callback may open a pack screen.

function yearPromptBusy() {
    return ['choice-card-modal', 'butterfly-event-modal', 'school-modal', 'era-dilemma-modal'].some(id => {
        const el = document.getElementById(id);
        return el && !el.classList.contains('hidden');
    });
}

function closeChoiceCard() {
    const el = document.getElementById('choice-card-modal');
    if (el) el.classList.add('hidden');
}

function kpiStats(s = state) {
    const st = s.stats || {};
    return {
        smart: st.smart || 0,
        happy: st.happy || 0,
        looks: st.looks || 0,
        health: st.health || 0,
        energy: 100,
        stress: (s.character && s.character.stress) || st.stress || 0
    };
}

function pickWeightedChoice(choices, s = state) {
    const stats = kpiStats(s);
    const weighted = choices.map(choice => ({
        choice,
        weight: Math.max(1, Math.round(typeof choice.weight === 'function' ? choice.weight(stats) : (choice.weight || 1)))
    }));
    const total = weighted.reduce((sum, row) => sum + row.weight, 0);
    const luck = typeof karmaLuckSwing === 'function' ? karmaLuckSwing(s) : 0;
    let roll = Math.random() * total + luck * 0.15;
    for (const row of weighted) {
        roll -= row.weight;
        if (roll <= 0) return row.choice;
    }
    return weighted[weighted.length - 1].choice;
}

function openChoiceCard(card) {
    const modal = document.getElementById('choice-card-modal');
    if (!modal || !card) return;
    document.getElementById('cc-pill').textContent = card.pill || 'Choice';
    document.getElementById('cc-title').textContent = card.title || 'A moment';
    document.getElementById('cc-npc').textContent = card.npcLine || '';
    document.getElementById('cc-mono').textContent = card.monologue || '';

    const box = document.getElementById('cc-choices');
    box.innerHTML = '';
    const realChoices = (card.choices || []).filter(choice => choice && choice.id !== 'randomise');

    const addButton = (label, detail, onPick, tone) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = tone === 'random'
            ? 'w-full p-3 rounded-2xl bg-neonpurple/10 hover:bg-neonpurple/20 border border-neonpurple/40 text-left transition'
            : 'w-full p-3 rounded-2xl bg-appbg hover:bg-surface border border-slate-800 hover:border-neoncyan/50 text-left transition';
        btn.innerHTML = `<div class="font-bold text-xs ${tone === 'random' ? 'text-neonpurple' : 'text-white'}">${label}</div>${detail ? `<div class="text-[10px] text-slate-400 mt-0.5">${detail}</div>` : ''}`;
        btn.onclick = () => {
            closeChoiceCard();
            if (typeof card.settle === 'function') card.settle();
            if (typeof onPick === 'function') onPick();
            if (state.lifeStarted && typeof persistActiveLife === 'function') {
                try { persistActiveLife(state); } catch (e) {}
            }
        };
        box.appendChild(btn);
    };

    realChoices.forEach((choice, index) => {
        addButton(`${index + 1}. ${choice.label}`, choice.detail || '', choice.run, 'choice');
    });
    addButton('Randomise', 'Weighted by Savvy, Happy, Looks, Health, and luck', () => {
        const picked = pickWeightedChoice(realChoices, state);
        if (!picked) return;
        addLog(`Went with the gut read: ${picked.label}.`);
        showToast(picked.label);
        if (typeof picked.run === 'function') picked.run();
    }, 'random');

    modal.classList.remove('hidden');
}
