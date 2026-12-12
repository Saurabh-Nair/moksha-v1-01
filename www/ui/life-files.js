let lifeFilesFolder = 'living';

function escapeLifeText(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[ch]));
}

function formatLifeWhen(ts) {
    if (!ts) return '';
    try {
        return new Date(ts).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    } catch (e) {
        return '';
    }
}

function openLifeFiles(folder) {
    lifeFilesFolder = folder === 'cemetery' ? 'cemetery' : 'living';
    const modal = document.getElementById('life-files-modal');
    if (!modal) return;
    modal.classList.remove('hidden');
    renderLifeFiles();
}

function closeLifeFiles() {
    const modal = document.getElementById('life-files-modal');
    if (modal) modal.classList.add('hidden');
}

function setLifeFilesFolder(folder) {
    lifeFilesFolder = folder === 'cemetery' ? 'cemetery' : 'living';
    renderLifeFiles();
}

function renderLifeFiles() {
    const livingBtn = document.getElementById('life-folder-living');
    const cemBtn = document.getElementById('life-folder-cemetery');
    const list = document.getElementById('life-files-list');
    if (!list) return;
    const livingOn = lifeFilesFolder === 'living';
    if (livingBtn) {
        livingBtn.className = livingOn
            ? 'flex-1 py-2 rounded-xl text-[11px] font-extrabold border bg-neoncyan/15 border-neoncyan text-neoncyan'
            : 'flex-1 py-2 rounded-xl text-[11px] font-bold border bg-appbg border-slate-800 text-slate-400';
    }
    if (cemBtn) {
        cemBtn.className = !livingOn
            ? 'flex-1 py-2 rounded-xl text-[11px] font-extrabold border bg-rose-500/15 border-rose-400 text-rose-300'
            : 'flex-1 py-2 rounded-xl text-[11px] font-bold border bg-appbg border-slate-800 text-slate-400';
    }
    list.innerHTML = livingOn ? renderLivingLifeCards() : renderCemeteryCards();
}

function lifeRoleLine(file) {
    if (file.jobTitle) return file.jobTitle;
    if (file.courseName) return file.courseName;
    if (file.schoolName) return file.schoolName;
    if ((file.age || 0) < 5) return 'Early childhood';
    return file.education || 'No job yet';
}

function renderLivingLifeCards() {
    const files = typeof listLivingLives === 'function' ? listLivingLives() : [];
    if (!files.length) {
        return '<p class="text-xs text-slate-400 leading-relaxed p-3 rounded-2xl bg-appbg border border-slate-800">No living saves yet. Finish creating a character and this folder keeps the full life.</p>';
    }
    return files.map(file => {
        const playing = state && state.lifeId === file.lifeId && state.lifeStarted && !state.isDead;
        const when = formatLifeWhen(file.updatedAt || file.startedAt);
        return `
            <button type="button" onclick="chooseLivingLife('${escapeLifeText(file.lifeId)}')" class="w-full text-left p-3 rounded-2xl bg-appbg border ${playing ? 'border-neoncyan/60' : 'border-slate-800'} hover:border-neoncyan/40 transition">
                <div class="flex items-center justify-between gap-2">
                    <span class="text-sm font-extrabold text-white truncate">${escapeLifeText(file.name || 'Unnamed')}</span>
                    ${playing ? '<span class="shrink-0 px-1.5 py-0.5 rounded bg-neoncyan/15 border border-neoncyan/40 text-[9px] font-bold text-neoncyan">Playing</span>' : ''}
                </div>
                <p class="text-[11px] text-slate-300 mt-1">Age ${file.age || 0} · ${escapeLifeText(file.city || '')}</p>
                <p class="text-[11px] text-slate-400 truncate">${escapeLifeText(lifeRoleLine(file))}</p>
                <p class="text-[10px] text-slate-500 mt-1">${when ? 'Saved ' + escapeLifeText(when) : 'Full life file'}</p>
            </button>`;
    }).join('');
}

function renderCemeteryCards() {
    const graves = typeof listCemetery === 'function' ? listCemetery() : [];
    if (!graves.length) {
        return '<p class="text-xs text-slate-400 leading-relaxed p-3 rounded-2xl bg-appbg border border-slate-800">The cemetery is empty. When a life ends, a short archive is filed here. It cannot be played again.</p>';
    }
    return graves.map(grave => {
        const money = typeof fmtMoney === 'function' ? fmtMoney(grave.netWorth || 0) : String(grave.netWorth || 0);
        const highlights = (grave.highlights || []).slice(0, 4).map(line =>
            `<li class="text-[10px] text-slate-400 leading-snug">${escapeLifeText(line)}</li>`
        ).join('');
        const kids = grave.children ? `${grave.children} ${grave.children === 1 ? 'child' : 'children'}` : 'No children';
        return `
            <article class="p-3 rounded-2xl bg-appbg border border-rose-500/30">
                <div class="flex items-center justify-between gap-2">
                    <span class="text-sm font-extrabold text-white truncate">${escapeLifeText(grave.name || 'Unnamed')}</span>
                    <span class="shrink-0 px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-400/40 text-[9px] font-bold text-rose-300">Archive</span>
                </div>
                <p class="text-[11px] text-rose-200 mt-1">Died at ${grave.age || 0} · ${escapeLifeText(grave.cause || 'Unknown')}</p>
                <p class="text-[11px] text-slate-300">${escapeLifeText(grave.city || '')} · ${escapeLifeText(grave.jobTitle || grave.education || 'No recorded role')}</p>
                <p class="text-[11px] text-slate-400 mt-1">${escapeLifeText(money)} · ${escapeLifeText(grave.partner ? 'Partner ' + grave.partner : 'No partner')} · ${escapeLifeText(kids)}</p>
                ${highlights ? `<ul class="mt-2 space-y-1">${highlights}</ul>` : ''}
                <p class="text-[10px] text-slate-500 mt-2">Read only. This life stays in the cemetery.</p>
            </article>`;
    }).join('');
}

function chooseLivingLife(lifeId) {
    if (state && state.lifeId === lifeId && state.lifeStarted && !state.isDead) {
        closeLifeFiles();
        if (typeof showToast === 'function') showToast('Already in this life');
        return;
    }
    const opened = typeof loadLifeFromLibrary === 'function' && loadLifeFromLibrary(lifeId);
    if (!opened) {
        if (typeof showToast === 'function') showToast('That life file could not be opened');
        renderLifeFiles();
        return;
    }
    closeLifeFiles();
    if (typeof showToast === 'function') showToast('Opened ' + (state.name || 'life'));
}
