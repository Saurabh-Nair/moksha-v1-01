window.addEventListener('DOMContentLoaded', () => {
    beginNewLifeSession(state);
    ButterflyContentLayer.loadContent();
    loadJobCatalog();
    initSetupUI();
    renderAll();
});
