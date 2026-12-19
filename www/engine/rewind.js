// Age −1 steps back one year. Each copy is the life at the moment that age's age-up was pressed.
// The year door itself is unchanged. A life that starts at 0 can be walked back to age 0.
const REWIND_KEY = 'moksha_rewind_v1';
const REWIND_DB = 'moksha_rewind';
const REWIND_STORE = 'lives';

let rewindBooks = {};
let rewindReady = null;
let rewindDb = null;

function openRewindDb() {
    if (rewindDb) return Promise.resolve(rewindDb);
    return new Promise((resolve, reject) => {
        const req = indexedDB.open(REWIND_DB, 1);
        req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(REWIND_STORE)) db.createObjectStore(REWIND_STORE);
        };
        req.onsuccess = () => {
            rewindDb = req.result;
            resolve(rewindDb);
        };
        req.onerror = () => reject(req.error);
    });
}

function idbReadAll() {
    return openRewindDb().then(db => new Promise((resolve, reject) => {
        const tx = db.transaction(REWIND_STORE, 'readonly');
        const store = tx.objectStore(REWIND_STORE);
        const keysReq = store.getAllKeys();
        const valsReq = store.getAll();
        tx.oncomplete = () => {
            const book = {};
            (keysReq.result || []).forEach((key, i) => { book[key] = valsReq.result[i]; });
            resolve(book);
        };
        tx.onerror = () => reject(tx.error);
    }));
}

function idbPutLife(lifeId, book) {
    return openRewindDb().then(db => new Promise((resolve, reject) => {
        const tx = db.transaction(REWIND_STORE, 'readwrite');
        tx.objectStore(REWIND_STORE).put(book, lifeId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    }));
}

function bookFromSaved(raw) {
    const book = {};
    const list = Array.isArray(raw) ? raw : (raw && typeof raw === 'object' ? Object.values(raw) : []);
    list.forEach(snap => {
        if (snap && typeof snap.age === 'number') book[snap.age] = snap;
    });
    return book;
}

function ensureRewindReady() {
    if (!rewindReady) rewindReady = hydrateRewind();
    return rewindReady;
}

function hydrateRewind() {
    return idbReadAll().then(saved => {
        const loaded = {};
        Object.keys(saved || {}).forEach(id => { loaded[id] = bookFromSaved(saved[id]); });
        const legacy = typeof readJsonStore === 'function' ? readJsonStore(REWIND_KEY, {}) : {};
        Object.keys(legacy).forEach(id => {
            const fromLegacy = bookFromSaved(legacy[id]);
            loaded[id] = Object.assign(fromLegacy, loaded[id] || {});
        });
        Object.keys(rewindBooks).forEach(id => {
            loaded[id] = Object.assign(loaded[id] || {}, bookFromSaved(rewindBooks[id]));
        });
        rewindBooks = loaded;
        const writes = Object.keys(rewindBooks).map(id => idbPutLife(id, rewindBooks[id]));
        return Promise.all(writes).then(() => {
            try { localStorage.removeItem(REWIND_KEY); } catch (e) {}
        });
    }).catch(() => {
        const legacy = typeof readJsonStore === 'function' ? readJsonStore(REWIND_KEY, {}) : {};
        Object.keys(legacy).forEach(id => {
            rewindBooks[id] = Object.assign(bookFromSaved(legacy[id]), rewindBooks[id] || {});
        });
    });
}

function persistRewindLife(lifeId) {
    const book = rewindBooks[lifeId] || {};
    return idbPutLife(lifeId, book).catch(() => {
        try {
            const stored = readJsonStore(REWIND_KEY, {});
            stored[lifeId] = book;
            writeJsonStore(REWIND_KEY, stored);
        } catch (e) {}
    });
}

function pushAgeCheckpoint(s = state) {
    if (!s || !s.lifeStarted || !s.lifeId || s.isDead || s.archived) return false;
    if (typeof s.age !== 'number') return false;
    const copy = JSON.parse(JSON.stringify(s));
    if (!rewindBooks[s.lifeId] || typeof rewindBooks[s.lifeId] !== 'object' || Array.isArray(rewindBooks[s.lifeId])) {
        rewindBooks[s.lifeId] = bookFromSaved(rewindBooks[s.lifeId]);
    }
    const book = rewindBooks[s.lifeId];
    book[s.age] = copy;
    Object.keys(book).forEach(key => {
        if (Number(key) > s.age) delete book[key];
    });
    return persistRewindLife(s.lifeId);
}

function checkpointForAge(lifeId, age) {
    const book = rewindBooks[lifeId];
    if (!book || typeof book !== 'object') return null;
    return book[age] || book[String(age)] || null;
}

function dropCemeteryGrave(lifeId) {
    if (!lifeId) return;
    const cem = readJsonStore(CEMETERY_KEY, { graves: {} });
    if (!cem.graves || !cem.graves[lifeId]) return;
    delete cem.graves[lifeId];
    writeJsonStore(CEMETERY_KEY, cem);
}

const coreAgeUp = ageUpFullYear;
ageUpFullYear = function () {
    pushAgeCheckpoint(state);
    return coreAgeUp();
};

async function advanceLife() {
    await ensureRewindReady();
    primaryAdvanceAction();
}

async function advanceFullYear() {
    await ensureRewindReady();
    ageUpFullYear();
}

async function ageDown() {
    if (!state || !state.lifeStarted || !state.lifeId) {
        showToast('Start a life first');
        return;
    }
    await ensureRewindReady();
    if (state.age <= 0) {
        showToast('Back to age 0');
        return;
    }
    const snap = checkpointForAge(state.lifeId, state.age - 1);
    if (!snap) {
        showToast(`Age ${state.age - 1} was not saved`);
        return;
    }
    const died = state.isDead || state.archived;
    if (died) dropCemeteryGrave(state.lifeId);
    adoptSavedLife(snap);
    showToast(state.age === 0 ? 'Back to age 0' : `Back to age ${state.age}`);
}

ensureRewindReady();
