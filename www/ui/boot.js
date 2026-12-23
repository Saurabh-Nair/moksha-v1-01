window.addEventListener('DOMContentLoaded', () => {
    ButterflyContentLayer.loadContent();
    loadJobCatalog();
    if (typeof loadCareerSkins === 'function') loadCareerSkins();
    if (typeof loadEconomics === 'function') loadEconomics();
    if (typeof loadInvestments === 'function') loadInvestments();
    if (typeof loadAssets === 'function') loadAssets();
    if (typeof loadLaw === 'function') loadLaw();
    if (typeof loadLove === 'function') loadLove();
    const resumed = typeof resumeActiveLife === 'function' && resumeActiveLife();
    if (!resumed) {
        beginNewLifeSession(state);
        initSetupUI();
        renderAll();
    }
});
