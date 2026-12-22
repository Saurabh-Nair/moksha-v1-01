// Offline copy of content/assets.json. The year only subtracts the bill.
const ASSETS_FALLBACK = {
    resaleShare: 0.6,
    shortfallHappy: -2,
    items: [
        { id: 'phone', name: 'Phone', minAge: 13, priceUSD: 800, billUSD: 240 },
        { id: 'bike', name: 'Bicycle', minAge: 8, priceUSD: 350, billUSD: 40 },
        { id: 'used_car', name: 'Used Car', minAge: 18, priceUSD: 9000, billUSD: 1400 },
        { id: 'new_car', name: 'New Car', minAge: 18, priceUSD: 32000, billUSD: 2800 }
    ]
};

let activeAssets = ASSETS_FALLBACK;

function getAssetsCatalog() {
    return activeAssets;
}

function assetMoney(usd, s = state) {
    return Math.round((usd || 0) * ((s && s.costMult) || 1));
}

function assetPlace(s = state) {
    if (typeof placeFactors !== 'function') return 1;
    const where = placeFactors((s && s.country) || 'USA', s && s.city);
    return where && where.place ? where.place : 1;
}

function assetQuote(item, s = state) {
    const price = assetMoney(item.priceUSD, s);
    const bill = Math.max(0, Math.round(assetMoney(item.billUSD, s) * assetPlace(s)));
    return { price, bill };
}

function ownedAsset(id, s = state) {
    return (s.assets || []).find(entry => entry && entry.id === id) || null;
}

function buyAsset(id, s = state) {
    const item = (getAssetsCatalog().items || []).find(entry => entry.id === id);
    if (!item || ownedAsset(id, s)) return false;
    if ((s.age || 0) < (item.minAge || 0)) return false;
    const quote = assetQuote(item, s);
    if ((s.cash || 0) < quote.price) return false;
    s.cash -= quote.price;
    if (!Array.isArray(s.assets)) s.assets = [];
    s.assets.push({ id: item.id, name: item.name, value: quote.price, annualBill: quote.bill });
    if (typeof addLog === 'function') addLog(`Bought a ${item.name} for ${fmtMoney(quote.price)}. Upkeep ${fmtMoney(quote.bill)}/yr.`);
    return true;
}

function sellAsset(id, s = state) {
    const idx = (s.assets || []).findIndex(entry => entry && entry.id === id);
    if (idx < 0) return false;
    const owned = s.assets[idx];
    const share = getAssetsCatalog().resaleShare ?? 0.6;
    const payout = Math.max(0, Math.round((owned.value || 0) * share));
    s.cash = (s.cash || 0) + payout;
    s.assets.splice(idx, 1);
    if (typeof addLog === 'function') addLog(`Sold the ${owned.name} for ${fmtMoney(payout)}.`);
    return true;
}

function chargeOwnedAssets(s = state) {
    const catalog = getAssetsCatalog();
    const items = catalog.items || [];
    const names = [];
    let total = 0;
    (s.assets || []).forEach(entry => {
        if (!entry || !entry.id) return;
        const item = items.find(row => row.id === entry.id);
        const bill = item ? assetQuote(item, s).bill : (entry.annualBill || 0);
        entry.annualBill = bill;
        if (bill <= 0) return;
        total += bill;
        names.push(entry.name || item.name);
    });
    if (total <= 0) return;
    if ((s.cash || 0) >= total) {
        s.cash -= total;
        if (typeof addLog === 'function') addLog(`Asset upkeep came to ${fmtMoney(total)} (${names.join(', ')}).`);
        return;
    }
    s.cash = 0;
    s._missedBillYear = s.age;
    if (typeof addLog === 'function') addLog(`Couldn't cover ${fmtMoney(total)} in asset upkeep (${names.join(', ')}).`);
    const dip = typeof catalog.shortfallHappy === 'number' ? catalog.shortfallHappy : -2;
    if ((s.age || 0) >= 18 && dip !== 0 && typeof modStat === 'function') {
        modStat('happy', dip, { silentToast: true, bypassCap: true });
    }
}

function openAssetShop() {
    const pill = document.getElementById('hm-pill');
    if (pill) pill.textContent = 'Assets';
    document.getElementById('hm-title').textContent = 'Buy or sell';
    document.getElementById('hm-reason').textContent = 'The price is paid now. The yearly bill follows the city and comes off each birthday.';
    const cards = document.getElementById('hm-cards');
    cards.innerHTML = '';
    const catalog = getAssetsCatalog();
    (catalog.items || []).forEach(item => {
        const quote = assetQuote(item, state);
        const owned = ownedAsset(item.id, state);
        const tooYoung = (state.age || 0) < (item.minAge || 0);
        const canBuy = !owned && !tooYoung && state.cash >= quote.price;
        const card = document.createElement('div');
        card.className = 'p-3.5 rounded-2xl bg-appbg border border-neonamber/40 space-y-2';
        const payout = Math.round((owned && owned.value || quote.price) * (catalog.resaleShare ?? 0.6));
        const status = owned
            ? `Owned · Sell for ${fmtMoney(payout)}`
            : (tooYoung ? `From age ${item.minAge}` : (canBuy ? `Buy (${fmtMoney(quote.price)})` : `Need ${fmtMoney(quote.price)}`));
        card.innerHTML = `<div class="flex items-center justify-between gap-2"><span class="font-bold text-xs text-white">${item.name}</span><span class="px-2 py-0.5 rounded bg-neonamber/15 text-[10px] font-mono-num font-bold text-neonamber">${fmtMoney(quote.price)}</span></div><p class="text-[11px] text-slate-400">Yearly bill ${fmtMoney(quote.bill)} in ${state.city}</p><button type="button" class="w-full py-2 rounded-xl text-xs font-bold ${owned || canBuy ? 'bg-neonamber/20 hover:bg-neonamber/30 border border-neonamber/40 text-neonamber' : 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed'}" ${!owned && !canBuy ? 'disabled' : ''}>${status}</button>`;
        const button = card.querySelector('button');
        if (owned) {
            button.onclick = () => {
                sellAsset(item.id, state);
                if (typeof renderAll === 'function') renderAll();
                openAssetShop();
                if (typeof showToast === 'function') showToast(`Sold ${item.name}`);
            };
        } else if (canBuy) {
            button.onclick = () => {
                buyAsset(item.id, state);
                if (typeof renderAll === 'function') renderAll();
                openAssetShop();
                if (typeof showToast === 'function') showToast(`Bought ${item.name}`);
            };
        }
        cards.appendChild(card);
    });
    document.getElementById('housing-modal').classList.remove('hidden');
}

async function loadAssets() {
    if (typeof fetch !== 'function' || (location.protocol && !location.protocol.startsWith('http'))) return activeAssets;
    try {
        const resp = await fetch('content/assets.json', { cache: 'no-store' });
        if (!resp.ok) return activeAssets;
        const json = await resp.json();
        if (json && Array.isArray(json.items)) activeAssets = json;
    } catch (_) {}
    return activeAssets;
}
