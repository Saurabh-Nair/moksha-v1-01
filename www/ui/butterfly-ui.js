function closeButterflyEventModal() {
  const leftover = document.getElementById('butterfly-event-modal');
  if (leftover) leftover.classList.add('hidden');
}

function openButterflyEventModal(ev, afterChooseCb = null) {
  if (!ev) return false;
  if (typeof openChoiceCard !== 'function') return false;
  const origin = (state.triggeredEventHistory || []).find(row => row.eventId && ev.payoffOf && row.eventId === ev.payoffOf);
  const cite = origin
    ? `Age ${origin.age}: ${origin.choiceId || origin.title}. Now it is back.`
    : (ev.payoffLine || '');
  openChoiceCard({
    pill: ev.category || 'Event',
    title: ev.title,
    npcLine: interpolateEventTemplate(ev.promptTemplate, state),
    monologue: cite || 'The year wants a pick. Standing still is also a pick, and it is not on the card.',
    choices: (ev.choices || []).map(ch => ({
      id: ch.id,
      label: ch.label,
      detail: interpolateEventTemplate(ch.outcomeTemplate, state),
      run: () => {
        const res = applyEventChoice(ev, ch.id, state);
        if (typeof renderAll === 'function') renderAll();
        if (typeof showToast === 'function' && res) showToast(res.outcomeText);
        if (typeof afterChooseCb === 'function') afterChooseCb(res);
      }
    }))
  });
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
