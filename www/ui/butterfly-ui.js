function ensureButterflyModalUI() {
  if (document.getElementById('butterfly-event-modal')) return;
  const modal = document.createElement('div');
  modal.id = 'butterfly-event-modal';
  modal.className = 'fixed inset-0 bg-black/80 backdrop-blur-sm z-[74] hidden flex items-center justify-center p-4';
  modal.innerHTML = `
    <div class="bg-cardbg border-2 border-neoncyan/60 w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden">
      <div class="px-4 py-3.5 bg-gradient-to-r from-cyan-950/90 via-surface to-purple-950/70 border-b border-slate-800 flex items-center justify-between">
<div>
  <span id="be-pill" class="px-2 py-0.5 rounded-full bg-neoncyan/20 border border-neoncyan/40 text-[9px] font-extrabold uppercase tracking-wider text-neoncyan">BUTTERFLY EVENT</span>
  <h2 id="be-title" class="text-base font-extrabold text-white mt-0.5">Life Crossroads</h2>
</div>
<button type="button" onclick="closeButterflyEventModal()" class="w-7 h-7 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center">
  <i class="fa-solid fa-xmark text-xs"></i>
</button>
      </div>
      <div id="be-prompt" class="px-4 py-3 bg-appbg border-b border-slate-800 text-xs text-slate-200 leading-relaxed"></div>
      <div id="be-choices" class="p-4 space-y-2.5"></div>
    </div>
  `;
  document.body.appendChild(modal);
}

function closeButterflyEventModal() {
  const el = document.getElementById('butterfly-event-modal');
  if (el) el.classList.add('hidden');
}

function openButterflyEventModal(ev, afterChooseCb = null) {
  if (!ev) return false;
  ensureButterflyModalUI();
  document.getElementById('be-pill').textContent = `${(ev.category || 'EVENT').toUpperCase()} • AGE ${state.age}`;
  document.getElementById('be-title').textContent = ev.title;
  document.getElementById('be-prompt').textContent = interpolateEventTemplate(ev.promptTemplate, state);

  const box = document.getElementById('be-choices');
  box.innerHTML = '';
  (ev.choices || []).forEach((ch) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'w-full p-3 rounded-2xl bg-appbg hover:bg-surface border border-slate-800 hover:border-neoncyan/60 text-left transition flex items-center justify-between gap-2';
    btn.innerHTML = `<div><div class="font-bold text-xs text-white">${ch.label}</div><div class="text-[10px] text-slate-400 mt-0.5">${interpolateEventTemplate(ch.outcomeTemplate, state)}</div></div><i class="fa-solid fa-chevron-right text-xs text-neoncyan"></i>`;
    btn.onclick = () => {
      const res = applyEventChoice(ev, ch.id, state);
      closeButterflyEventModal();
      if (typeof renderAll === 'function') renderAll();
      if (typeof showToast === 'function' && res) showToast(res.outcomeText);
      if (typeof afterChooseCb === 'function') afterChooseCb(res);
    };
    box.appendChild(btn);
  });

  document.getElementById('butterfly-event-modal').classList.remove('hidden');
  return true;
}

function runButterflyCoreLoop(s = state, options = {}) {
  const { rngFn = Math.random, advanceYear = false, advanceSem = false, uiModal = true } = options;
  ensureButterflyState(s);
  if (advanceSem) tickNpcsOnSemUp(s);
  if (advanceYear && typeof ageUpFullYear === 'function') ageUpFullYear();

  const longevityMods = getLongevityHabitModifiers(s);
  const selectedEvent = selectDeterministicEvent(s, rngFn);
  if (selectedEvent && uiModal && typeof document !== 'undefined') openButterflyEventModal(selectedEvent);
  else if (selectedEvent) applyEventChoice(selectedEvent, selectedEvent.choices[0]?.id, s);

  return {
    age: s.age,
    longevityMods,
    selectedEvent,
    habits: s.habits,
    rivals: s.rivals,
    dynastyGrudges: s.dynastyGrudges,
    npcRegistry: s.npcRegistry,
    consequenceLedger: s.consequenceLedger,
    storyArcs: s.storyArcs,
    karma: s.karma,
    skills: s.skills
  };
}

(function attachButterflyHooks() {
  if (typeof getActionsForLocation === 'function' && !getActionsForLocation._butterflyWrapped) {
    const origGetActions = getActionsForLocation;
    getActionsForLocation = function (locKey) {
      let acts = origGetActions(locKey);
      // Wire Career Tracks from JSON into Work menu
      if (locKey === 'work') {
ensureButterflyState(state);
const tracks = ButterflyContentLayer.getCareers() || [];
tracks.forEach((tr) => {
  const stageIdx = state.careerTrackProgress[tr.id] ?? 0;
  const stageTitle = tr.stages?.[Math.min(stageIdx, (tr.stages?.length || 1) - 1)] || tr.title;
  const meetsSmart = (state.stats?.smart || 0) >= (tr.minSmart || 0);
  const reqHabits = tr.requiredHabits || {};
  const meetsHabits = Object.entries(reqHabits).every(([hk, minY]) => (state.habits[hk]?.totalYears || 0) >= minY);
  const sal = localCost(Math.round((tr.baseSalaryUSD || 60000) * (1 + stageIdx * 0.25)));
  const onThisTrack = state.jobTitle === stageTitle;
  const nextStage = tr.stages?.[stageIdx + 1];
  const reqStr = [`Smart ${tr.minSmart}+`, ...Object.entries(reqHabits).map(([hk, y]) => `${hk} ${y}yr`)].join(' • ');

  acts.push({
    title: onThisTrack && nextStage ? `Promote: ${nextStage} (${tr.title})` : `Track: ${stageTitle} (${tr.title})`,
    desc: `${tr.sector} • ${fmtMoney(sal)}/yr • Req: ${reqStr}`,
    cost: 0,
    energy: 12,
    minAge: 18,
    badge: onThisTrack && nextStage ? 'Promote' : `${fmtShortMoney(sal)}/yr`,
    run: () => {
      if (!meetsSmart || !meetsHabits) {
        showToast(`Requires ${reqStr}`);
        return;
      }
      if (onThisTrack && nextStage) {
        const nextIdx = stageIdx + 1;
        state.careerTrackProgress[tr.id] = nextIdx;
        state.jobTitle = nextStage;
        state.salary = localCost(Math.round((tr.baseSalaryUSD || 60000) * (1 + nextIdx * 0.25)));
        addLog(`Promoted to ${nextStage} in ${tr.title}!`);
        showToast(`Promoted: ${nextStage}!`);
      } else {
        state.isEmployed = true;
        state.jobTitle = stageTitle;
        state.salary = sal;
        if (!['higher_ed', 'elementary', 'middle', 'high_school'].includes(state.schoolStage)) state.schoolStage = 'working';
        addLog(`Joined career track ${tr.title} as ${stageTitle} (${fmtMoney(sal)}/yr).`);
        showToast(`Hired: ${stageTitle}`);
      }
      if (tr.rivalProne && !getPrimaryRival(state) && Math.random() < 0.35) {
        const ev = ButterflyContentLayer.getEvents().find(e => e.id === 'evt_career_backstab_deal');
        if (ev) openButterflyEventModal(ev);
      }
    }
  });
});
      }

      acts = acts.map((act) => {
const titleLower = String(act.title || '').toLowerCase();
const isGymOrJog = locKey === 'gym' || titleLower.includes('jog') || titleLower.includes('park');
const isStudy = titleLower.includes('study') || titleLower.includes('tutor') || titleLower.includes('school') || titleLower.includes('college');
const isFinance = locKey === 'bank';
if (!isGymOrJog && !isStudy && !isFinance) return act;
const origRun = act.run;
return {
  ...act,
  run: function () {
    if (isGymOrJog) recordHabitActivity('gym', { activeThisYear: true, consistencyDelta: 0.04 }, state);
    if (isStudy) recordHabitActivity('study', { activeThisYear: true, consistencyDelta: 0.04 }, state);
    if (isFinance) recordHabitActivity('finance', { activeThisYear: true, consistencyDelta: 0.04 }, state);
    if (typeof origRun === 'function') return origRun.apply(this, arguments);
  }
};
      });
      return acts;
    };
    getActionsForLocation._butterflyWrapped = true;
  }

  if (typeof getAllLivingRelationshipGroups === 'function' && !getAllLivingRelationshipGroups._butterflyWrapped) {
    const origGetGroups = getAllLivingRelationshipGroups;
    getAllLivingRelationshipGroups = function (s = state) {
      ensureButterflyState(s);
      const groups = origGetGroups(s);
      const rivalsGrp = groups.find(g => g.key === 'rivals');
      if (rivalsGrp) {
const existingIds = new Set(rivalsGrp.items.map(i => i.id));
(s.rivals || []).forEach(rv => {
  if (!existingIds.has(rv.id)) {
    rivalsGrp.items.push(rv);
    existingIds.add(rv.id);
  }
});
      }
      return groups;
    };
    getAllLivingRelationshipGroups._butterflyWrapped = true;
  }
})();
