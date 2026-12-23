function renderPhoneHome() {
    const bankBtn = document.getElementById('phone-app-bank');
    const investBtn = document.getElementById('phone-app-invest');
    const homesBtn = document.getElementById('phone-app-homes');
    const bankNote = document.getElementById('phone-app-bank-note');
    const investNote = document.getElementById('phone-app-invest-note');
    const homesNote = document.getElementById('phone-app-homes-note');
    const bankOk = typeof bankOpen === 'function' && bankOpen(state);
    const investOk = typeof investOpen === 'function' && investOpen(state);
    const homesOk = typeof homesOpen === 'function' && homesOpen(state);
    if (bankBtn) bankBtn.classList.toggle('opacity-60', !bankOk);
    if (investBtn) investBtn.classList.toggle('opacity-60', !investOk);
    if (homesBtn) homesBtn.classList.toggle('opacity-60', !homesOk);
    if (bankNote) bankNote.textContent = bankOk ? 'Cash, savings, debts, bills, and lifestyle.' : 'Opens at 16. Until then, pocket money stays in the wallet.';
    if (investNote) investNote.textContent = investOk ? 'Index, local stocks, bonds, gold, and crypto.' : 'Opens at 18.';
    if (homesNote) homesNote.textContent = homesOk ? 'Every listing. Sign or buy only if you can carry it.' : 'Opens at 18.';
}

function moneyAppOpen(kind) {
    if (kind === 'bank') return typeof bankOpen === 'function' && bankOpen(state);
    if (kind === 'invest') return typeof investOpen === 'function' && investOpen(state);
    if (kind === 'homes') return typeof homesOpen === 'function' && homesOpen(state);
    return false;
}

function moneyLockedToast(kind) {
    const rules = typeof getEconomics === 'function' ? getEconomics() : {};
    if (kind === 'bank') showToast(`Bank opens at age ${rules.bankMinAge || 16}`);
    if (kind === 'invest') showToast(`Invest opens at age ${rules.investMinAge || 18}`);
    if (kind === 'homes') showToast(`Homes opens at age ${rules.homesMinAge || 18}`);
}

function openBankApp() {
    if (!moneyAppOpen('bank')) { moneyLockedToast('bank'); return; }
    if (typeof openPhone === 'function') openPhone();
    if (typeof phoneShow === 'function') phoneShow('bank');
    renderBankApp();
}

function openInvestApp() {
    if (!moneyAppOpen('invest')) { moneyLockedToast('invest'); return; }
    if (typeof openPhone === 'function') openPhone();
    if (typeof phoneShow === 'function') phoneShow('invest');
    renderInvestApp();
}

function openHomesApp() {
    if (!moneyAppOpen('homes')) { moneyLockedToast('homes'); return; }
    if (typeof openPhone === 'function') openPhone();
    if (typeof phoneShow === 'function') phoneShow('homes');
    renderHomesApp();
}

function moneyRow(label, value, tone) {
    return `<div class="flex items-center justify-between gap-2"><span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">${label}</span><span class="text-[11px] font-mono-num font-bold ${tone || 'text-slate-200'}">${value}</span></div>`;
}

function moneyBtn(label, cls, run, disabled) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `w-full py-2 rounded-xl text-xs font-bold ${disabled ? 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed' : cls}`;
    btn.textContent = label;
    btn.disabled = !!disabled;
    if (!disabled && run) btn.onclick = () => { run(); if (typeof renderAll === 'function') renderAll(); };
    return btn;
}

function renderBankApp() {
    const box = document.getElementById('phone-bank-body');
    if (!box) return;
    if (typeof ensureMoneyState === 'function') ensureMoneyState(state);
    const prod = typeof bankProduct === 'function' ? bankProduct(state) : { liquidName: 'Savings', liquidRate: 0, lockedName: 'Deposit', lockedRate: 0 };
    const worth = typeof getNetWorth === 'function' ? getNetWorth() : (state.cash || 0);
    const quote = typeof yearQuote === 'function' ? yearQuote(state) : null;
    const rules = typeof getEconomics === 'function' ? getEconomics() : {};
    box.innerHTML = '';

    const summary = document.createElement('div');
    summary.className = 'p-3 rounded-2xl bg-appbg border border-slate-800 space-y-1.5';
    summary.innerHTML = [
        moneyRow('Cash', fmtMoney(state.cash || 0), 'text-neonemerald'),
        moneyRow(prod.liquidName, fmtMoney(state.savings || 0), 'text-neoncyan'),
        moneyRow(prod.lockedName, state.deposit > 0 ? `${fmtMoney(state.deposit)} · ${state.depositYearsLeft || 0}y` : fmtMoney(0), 'text-neonamber'),
        moneyRow('Debt', fmtMoney(state.debt || 0), (state.debt || 0) > 0 ? 'text-neonpink' : 'text-slate-400'),
        state.studentLoan && state.studentLoan.remaining ? moneyRow('Student loan', fmtMoney(state.studentLoan.remaining), 'text-neonpink') : '',
        state.mortgage && state.mortgage.remaining ? moneyRow('Mortgage', fmtMoney(state.mortgage.remaining), 'text-neonpink') : '',
        moneyRow('Net worth', fmtMoney(worth), 'text-neonpurple'),
        quote ? moneyRow('This year leftover', fmtMoney(quote.leftover), quote.leftover >= 0 ? 'text-neonemerald' : 'text-neonpink') : ''
    ].join('');
    box.appendChild(summary);

    const life = document.createElement('div');
    life.className = 'p-3 rounded-2xl bg-appbg border border-slate-800 space-y-2';
    life.innerHTML = `<div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Lifestyle</div><p class="text-[11px] text-slate-400">This sets living spend. Homes only picks the place.</p>`;
    const chips = document.createElement('div');
    chips.className = 'grid grid-cols-5 gap-1';
    (rules.lifestyleOrder || []).forEach(name => {
        const on = (state.lifestyle || 'modest') === name;
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `py-1.5 rounded-lg text-[9px] font-bold ${on ? 'bg-neoncyan/20 border border-neoncyan/40 text-neoncyan' : 'bg-surface border border-slate-700 text-slate-300'}`;
        chip.textContent = (rules.lifestyleLabel || {})[name] || name;
        chip.onclick = () => { setLifestyle(name, state); renderAll(); renderBankApp(); };
        chips.appendChild(chip);
    });
    life.appendChild(chips);
    if (typeof livingYearCost === 'function' && (state.age || 0) >= 18) {
        const live = document.createElement('p');
        live.className = 'text-[10px] text-slate-500';
        live.textContent = `Living this year ${fmtMoney(livingYearCost(state, state.lifestyle || 'modest'))}`;
        life.appendChild(live);
    }
    box.appendChild(life);

    const halfCash = Math.round((state.cash || 0) / 2);
    const halfSave = Math.round((state.savings || 0) / 2);
    box.appendChild(moneyBtn(`Move half cash to ${prod.liquidName}`, 'bg-neoncyan/20 border border-neoncyan/40 text-neoncyan', () => { moveToSavings(halfCash, state); renderBankApp(); }, halfCash <= 0));
    box.appendChild(moneyBtn(`Move half ${prod.liquidName} to cash`, 'bg-surface border border-slate-700 text-slate-200', () => { moveFromSavings(halfSave, state); renderBankApp(); }, halfSave <= 0));
    box.appendChild(moneyBtn(`Lock half cash in a ${prod.lockedName} (${Math.round((prod.lockedRate || 0) * 1000) / 10}%)`, 'bg-neonamber/15 border border-neonamber/40 text-neonamber', () => { lockDeposit(halfCash, state); renderBankApp(); }, halfCash <= 0 || (state.deposit || 0) > 0));

    if ((state.debt || 0) > 0) {
        const pay = Math.min(state.cash || 0, state.debt || 0);
        box.appendChild(moneyBtn(`Pay down debt (${fmtMoney(pay)})`, 'bg-neonpink/15 border border-neonpink/40 text-neonpink', () => { payDownDebt(pay, state); renderBankApp(); }, pay <= 0));
    }
    if (state.mortgage && state.mortgage.remaining > 0) {
        const extra = Math.min(state.cash || 0, state.mortgage.remaining);
        box.appendChild(moneyBtn(`Pay extra on mortgage (${fmtMoney(extra)})`, 'bg-neonpurple/15 border border-neonpurple/40 text-neonpurple', () => { payExtraMortgage(extra, state); renderBankApp(); }, extra <= 0));
    }
    if ((state.age || 0) >= 16 && (state.age || 0) < 18) {
        box.appendChild(moneyBtn(state.teenJob ? 'Leave teen job' : 'Take a teen job', 'bg-neonemerald/15 border border-neonemerald/40 text-neonemerald', () => { setTeenJob(!state.teenJob, state); renderBankApp(); }));
    }
    if ((state.age || 0) >= (rules.pensionAge || 65) && !state.retired) {
        box.appendChild(moneyBtn('Retire', 'bg-neonamber/15 border border-neonamber/40 text-neonamber', () => { retireNow(state); renderBankApp(); }));
    }
    box.appendChild(moneyBtn('Buy or sell things', 'bg-surface border border-slate-700 text-slate-200', () => { if (typeof closePhone === 'function') closePhone(); if (typeof openAssetShop === 'function') openAssetShop(); }));
}

function investBuyAmount() {
    return Math.max(0, Math.round(state.cash || 0));
}

function renderInvestApp() {
    const box = document.getElementById('phone-invest-body');
    if (!box) return;
    if (typeof ensureMoneyState === 'function') ensureMoneyState(state);
    const book = typeof getInvestments === 'function' ? getInvestments() : {};
    const country = state.country || 'USA';
    const idx = (book.index && book.index[country]) || { name: 'Index fund', exchange: '' };
    const bondName = (book.bondName && book.bondName[country]) || 'Bond';
    const stocks = (book.stocks && book.stocks[country]) || [];
    box.innerHTML = '';

    const head = document.createElement('div');
    head.className = 'p-3 rounded-2xl bg-appbg border border-slate-800 space-y-1.5';
    head.innerHTML = [
        moneyRow('Cash', fmtMoney(state.cash || 0), 'text-neonemerald'),
        moneyRow('Holdings', fmtMoney(typeof holdingValue === 'function' ? holdingValue(state) : 0), 'text-neoncyan'),
        `<p class="text-[11px] text-slate-400">${idx.exchange || country} · cash in, then the year moves the pile.</p>`
    ].join('');
    box.appendChild(head);

    const addProduct = (key, title, held) => {
        const card = document.createElement('div');
        card.className = 'p-3 rounded-2xl bg-appbg border border-slate-800 space-y-2';
        card.innerHTML = `<div class="flex items-center justify-between gap-2"><span class="font-bold text-xs text-white">${title}</span><span class="text-[11px] font-mono-num text-neoncyan">${fmtMoney(held || 0)}</span></div>`;
        const row = document.createElement('div');
        row.className = 'grid grid-cols-2 gap-2';
        const cash = investBuyAmount();
        row.appendChild(moneyBtn(cash > 0 ? `Buy ${fmtMoney(cash)}` : 'Need cash', 'bg-neoncyan/20 border border-neoncyan/40 text-neoncyan', () => { buyInvestment(key, cash, state); renderInvestApp(); }, cash <= 0));
        row.appendChild(moneyBtn(held > 0 ? 'Sell all' : 'Nothing held', 'bg-surface border border-slate-700 text-slate-200', () => { sellInvestment(key, state); renderInvestApp(); }, !(held > 0)));
        card.appendChild(row);
        box.appendChild(card);
    };

    addProduct('index', idx.name, state.investments.index);
    addProduct('bond', bondName, state.investments.bond);
    addProduct('gold', (book.gold && book.gold.name) || 'Gold', state.investments.gold);
    addProduct('crypto', (book.crypto && book.crypto.name) || 'Crypto', state.investments.crypto);
    stocks.forEach(st => addProduct(`stock:${st.id}`, `${st.name} (${st.ticker})`, state.investments[`stock:${st.id}`]));
}

function listingLockReason(check, kind) {
    if (check.ok) return '';
    if (kind === 'rent' && (state.cash || 0) < check.deposit) return `Need ${fmtMoney(check.deposit)} deposit`;
    if (kind === 'buy' && ((state.cash || 0) + (state.savings || 0)) < check.down) return `Need ${fmtMoney(check.down)} down`;
    if (check.leftover <= 0) return 'The year cannot carry this';
    return 'Locked';
}

function renderHomesListings(target, opts) {
    const box = typeof target === 'string' ? document.getElementById(target) : target;
    if (!box) return;
    if (typeof ensureMoneyState === 'function') ensureMoneyState(state);
    const rules = typeof getEconomics === 'function' ? getEconomics() : {};
    const closeAfter = opts && opts.closeAfter;
    box.innerHTML = '';

    const now = document.createElement('div');
    now.className = 'p-3 rounded-2xl bg-appbg border border-slate-800 space-y-1.5';
    const unitLabel = state.housingUnit ? ((rules.unitLabel || {})[state.housingUnit] || (rules.buyLabel || {})[state.housingUnit] || state.housingUnit) : '';
    now.innerHTML = [
        moneyRow('Now', !state.movedOut ? 'With parents' : (state.housingType === 'shelter' ? 'Shelter' : (state.housingType === 'owned' ? `Owned · ${unitLabel}` : `Renting · ${unitLabel}`))),
        moneyRow('Lifestyle', (rules.lifestyleLabel || {})[state.lifestyle || 'modest'] || 'Modest'),
        moneyRow('Cash', fmtMoney(state.cash || 0), 'text-neonemerald')
    ].join('');
    box.appendChild(now);

    if (!state.movedOut) {
        box.appendChild(moneyBtn('Stay with parents', 'bg-surface border border-slate-700 text-slate-200', () => {
            showToast('Still at home');
        }));
    } else if ((state.age || 0) < 28) {
        box.appendChild(moneyBtn('Move back home', 'bg-surface border border-slate-700 text-slate-200', () => {
            moveBackHome(state);
            if (closeAfter && typeof closeHousingModal === 'function') closeHousingModal();
            if (typeof renderHomesApp === 'function') renderHomesApp();
        }));
    }

    const sh = document.createElement('div');
    sh.className = 'p-3.5 rounded-2xl bg-appbg border border-slate-700 space-y-2';
    sh.innerHTML = `<div class="flex items-center justify-between"><span class="font-bold text-xs text-white">Shelter</span><span class="px-2 py-0.5 rounded bg-neonemerald/15 text-[10px] font-bold text-neonemerald">FREE</span></div><p class="text-[11px] text-slate-400">No rent. Happy and Health take a hit each year.</p>`;
    sh.appendChild(moneyBtn('Stay at shelter', 'bg-surface border border-slate-600 text-white', () => {
        stayShelter(state);
        if (closeAfter && typeof closeHousingModal === 'function') closeHousingModal();
        showToast('Housing: Shelter');
    }));
    box.appendChild(sh);

    Object.keys(rules.unitFactor || { room_2b2b: 1, studio: 1, '1b1b': 1, '2b2b': 1 }).forEach(unit => {
        const monthly = monthlyRent(state, unit);
        const check = canSignRent(state, unit, state.lifestyle);
        const label = (rules.unitLabel || {})[unit] || unit;
        const card = document.createElement('div');
        card.className = 'p-3.5 rounded-2xl bg-appbg border border-neoncyan/40 space-y-2';
        card.innerHTML = `<div class="flex items-center justify-between gap-2"><span class="font-bold text-xs text-white">${label}</span><span class="px-2 py-0.5 rounded bg-neoncyan/15 text-[10px] font-mono-num font-bold text-neoncyan">${fmtMoney(monthly)}/mo</span></div><p class="text-[11px] text-slate-400">Deposit ${fmtMoney(check.deposit)} · Year leftover ${fmtMoney(check.leftover)}</p>`;
        const locked = !check.ok;
        card.appendChild(moneyBtn(locked ? listingLockReason(check, 'rent') : `Sign (${fmtMoney(check.deposit)})`, 'bg-neoncyan/20 border border-neoncyan/40 text-neoncyan', () => {
            if (signRent(unit, state)) {
                if (closeAfter && typeof closeHousingModal === 'function') closeHousingModal();
                showToast(`Signed ${label}`);
            }
        }, locked));
        box.appendChild(card);
    });

    Object.keys(rules.buyFactor || { condo: 1, townhome: 1, sfh: 1 }).forEach(kind => {
        const check = canBuyHome(state, kind, state.lifestyle);
        const label = (rules.buyLabel || {})[kind] || kind;
        const card = document.createElement('div');
        card.className = 'p-3.5 rounded-2xl bg-appbg border border-neonpurple/40 space-y-2';
        card.innerHTML = `<div class="flex items-center justify-between gap-2"><span class="font-bold text-xs text-white">${label}</span><span class="px-2 py-0.5 rounded bg-neonpurple/15 text-[10px] font-mono-num font-bold text-neonpurple">${fmtMoney(check.price)}</span></div><p class="text-[11px] text-slate-400">Down ${fmtMoney(check.down)} · Mortgage ${fmtMoney(check.payment)}/yr · Year leftover ${fmtMoney(check.leftover)}</p>`;
        const locked = !check.ok;
        card.appendChild(moneyBtn(locked ? listingLockReason(check, 'buy') : `Buy (${fmtMoney(check.down)} down)`, 'bg-neonpurple/20 border border-neonpurple/40 text-neonpurple', () => {
            if (buyHome(kind, state)) {
                if (closeAfter && typeof closeHousingModal === 'function') closeHousingModal();
                showToast('Home purchased');
            }
        }, locked));
        box.appendChild(card);
    });
}

function renderHomesApp() {
    renderHomesListings('phone-homes-body');
}

function openHousingModal(title, reasonText) {
    const pill = document.getElementById('hm-pill');
    if (pill) pill.textContent = 'Homes';
    document.getElementById('hm-title').textContent = title;
    document.getElementById('hm-reason').textContent = reasonText;
    renderHomesListings('hm-cards', { closeAfter: true });
    document.getElementById('housing-modal').classList.remove('hidden');
}

function closeHousingModal() {
    document.getElementById('housing-modal').classList.add('hidden');
}
