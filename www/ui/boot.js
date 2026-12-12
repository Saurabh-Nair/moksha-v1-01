window.addEventListener('DOMContentLoaded', () => {
    ButterflyContentLayer.loadContent();
    loadJobCatalog();
    const resumed = typeof resumeActiveLife === 'function' && resumeActiveLife();
    if (!resumed) {
        beginNewLifeSession(state);
        initSetupUI();
        renderAll();
    }
});
