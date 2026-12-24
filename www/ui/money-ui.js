let investTab = 'market';
let homesTab = 'live';
let homesPick = null;
let homesBuyMode = null;
let homesDownShare = null;
let investAskKey = null;
let investCategory = null;
let investProduct = null;
let investChartYears = 0;
let bankSaveShare = 0.25;
let bankLockShare = 0.50;
let investBuyShare = 0.25;
let investSellShare = 0.50;

function phoneApps() {
    return [
        { id: 'messages', name: 'Messages', icon: 'fa-comment', bg: '#3b82f6', open: () => openPhoneMessages(), badge: () => typeof phoneUnreadCount === 'function' ? phoneUnreadCount() : 0 },
        { id: 'rinder', name: 'Rinder', icon: 'fa-fire', bg: '#ec4899', open: () => openRinder(), locked: () => typeof loveIsOpen === 'function' && !loveIsOpen(), lockToast: () => showToast(`Rinder opens at ${getLoveRules().dateMinAge}.`) },
        { id: 'jobs', name: 'Jobs', icon: 'fa-briefcase', bg: '#f59e0b', open: () => openJobsApp() },
        { id: 'bank', name: 'Bank', icon: 'fa-building-columns', bg: '#2563eb', open: () => openBankApp(), locked: () => !moneyAppOpen('bank'), lockToast: () => moneyLockedToast('bank') },
        { id: 'invest', name: 'Invest', icon: 'fa-chart-line', bg: '#0ea5e9', open: () => openInvestApp(), locked: () => !moneyAppOpen('invest'), lockToast: () => moneyLockedToast('invest') },
        { id: 'homes', name: 'Homes', icon: 'fa-house', bg: '#f97316', open: () => openHomesApp(), locked: () => !moneyAppOpen('homes'), lockToast: () => moneyLockedToast('homes') }
    ];
}

function paintPhoneIcons(box, apps) {
    if (!box) return;
    box.innerHTML = '';
    apps.forEach(app => {
        const locked = typeof app.locked === 'function' && app.locked();
        const badge = typeof app.badge === 'function' ? app.badge() : 0;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `phone-app-btn${locked ? ' locked' : ''}`;
        btn.innerHTML = `<span class="phone-app-glyph" style="background:${app.bg}"><i class="fa-solid ${locked ? 'fa-lock' : app.icon}"></i>${badge > 0 ? `<span class="phone-app-badge">${badge > 9 ? '9+' : badge}</span>` : ''}</span><span class="phone-app-label">${app.name}</span>`;
        btn.onclick = () => {
            if (locked) {
                if (typeof app.lockToast === 'function') app.lockToast();
                return;
            }
            app.open();
        };
        box.appendChild(btn);
    });
}

function renderPhoneHome() {
    const apps = phoneApps();
    const byId = {};
    apps.forEach(app => { byId[app.id] = app; });
    const clock = document.getElementById('phone-clock');
    if (clock && typeof phoneClockText === 'function') clock.textContent = phoneClockText();
    const carrier = document.getElementById('phone-carrier');
    if (carrier) carrier.textContent = state.city || state.country || 'MOKSHA';
    const name = document.getElementById('phone-life-name');
    const meta = document.getElementById('phone-life-meta');
    const cash = document.getElementById('phone-life-cash');
    if (name) name.textContent = state.name || 'You';
    if (meta) meta.textContent = `Age ${state.age || 0}${state.city ? ` · ${state.city}` : ''}`;
    if (cash) cash.textContent = typeof fmtMoney === 'function' ? fmtMoney(state.cash || 0) : String(state.cash || 0);
    const face = document.getElementById('phone-life-face');
    if (face && typeof buildCharacterSVG === 'function') {
        face.innerHTML = buildCharacterSVG(state.appearance, state.age, state.stats && state.stats.looks, state.stats && state.stats.health, state.gender, state.race);
    }
    paintPhoneIcons(document.getElementById('phone-home-apps'), apps);
    paintPhoneIcons(document.getElementById('phone-dock'), ['messages', 'bank', 'invest', 'homes'].map(id => byId[id]));
    const query = typeof phoneQuery === 'string' ? phoneQuery : '';
    const drawerApps = apps.filter(app => !query || app.name.toLowerCase().includes(query));
    paintPhoneIcons(document.getElementById('phone-drawer-apps'), drawerApps);
    const search = document.getElementById('phone-drawer-search');
    if (search && search.value !== query) search.value = query;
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
    maybeBankPrompt();
}

function maybeBankPrompt() {
    if (typeof yearPromptBusy === 'function' && yearPromptBusy()) return;
    if (typeof openChoiceCard !== 'function') return;
    if (!state.autoSaveSet) {
        openChoiceCard({
            pill: 'Bank',
            title: 'Pay lands in Checking',
            npcLine: 'The teller taps the new account card.',
            monologue: 'I can leave it all in checking, or send some to savings each year.',
            choices: [
                { id: 'ten', label: 'Auto-save 10% each year', detail: 'A small slice leaves checking after the bills.', weight: (st) => 40 + st.smart * 0.3, run: () => { setAutoSave(0.10, state); renderBankApp(); } },
                { id: 'quarter', label: 'Auto-save 25% each year', detail: 'A steadier pile for later.', weight: (st) => 35 + st.smart * 0.4, run: () => { setAutoSave(0.25, state); renderBankApp(); } },
                { id: 'off', label: 'Leave it in Checking', detail: 'I can move money myself.', weight: (st) => 30 + st.happy * 0.2, run: () => { setAutoSave(0, state); renderBankApp(); } }
            ]
        });
        return;
    }
    const short = typeof checkingShortfall === 'function' ? checkingShortfall(state) : 0;
    if (short > 0 && (state.savings || 0) > 0 && state._bankShortPromptAge !== state.age) {
        state._bankShortPromptAge = state.age;
        const move = Math.min(state.savings || 0, short);
        openChoiceCard({
            pill: 'Bank',
            title: 'Checking is short',
            npcLine: 'The yearly bills will not fit in checking.',
            monologue: 'Savings can cover this if I move some back.',
            choices: [
                { id: 'move', label: `Move ${fmtMoney(move)} from savings`, detail: 'Checking can pay the year.', weight: (st) => 50 + st.smart * 0.3, run: () => { moveFromSavings(move, state); renderBankApp(); } },
                { id: 'leave', label: 'Leave savings alone', detail: 'The year can draw savings if it has to.', weight: (st) => 25 + (100 - st.smart) * 0.2, run: () => {} }
            ]
        });
    }
}

function openInvestApp() {
    if (!moneyAppOpen('invest')) { moneyLockedToast('invest'); return; }
    investTab = 'market';
    investCategory = null;
    investProduct = null;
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

function refreshOpenMoney() {
    const bank = document.getElementById('phone-bank');
    const invest = document.getElementById('phone-invest');
    const homes = document.getElementById('phone-homes');
    if (bank && !bank.classList.contains('hidden')) renderBankApp();
    if (invest && !invest.classList.contains('hidden')) renderInvestApp();
    if (homes && !homes.classList.contains('hidden')) renderHomesApp();
}

function moneyBtn(label, cls, run, disabled) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `w-full py-2 rounded-xl text-xs font-bold ${disabled ? 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed' : cls}`;
    btn.textContent = label;
    btn.disabled = !!disabled;
    if (!disabled && run) btn.onclick = () => {
        run();
        if (typeof renderAll === 'function') renderAll();
        refreshOpenMoney();
    };
    return btn;
}

function tabRow(names, current, onPick) {
    const row = document.createElement('div');
    const cols = names.length >= 4 ? 'grid-cols-3' : (names.length === 3 ? 'grid-cols-3' : 'grid-cols-2');
    row.className = `grid gap-1 ${cols}`;
    names.forEach(name => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const on = current === name.id;
        btn.className = `py-1.5 rounded-lg text-[10px] font-bold ${on ? 'bg-neoncyan/20 border border-neoncyan/40 text-neoncyan' : 'bg-surface border border-slate-700 text-slate-300'}`;
        btn.textContent = name.label;
        btn.onclick = () => onPick(name.id);
        row.appendChild(btn);
    });
    return row;
}

function fmtShare(price) {
    const n = Number(price) || 0;
    const sym = state.currency || '$';
    if (n > 0 && n < 10) return `${sym}${n.toFixed(2)}`;
    return fmtMoney(n);
}

function healthBar(label, value) {
    const n = Math.max(0, Math.min(100, Math.round(value || 0)));
    const tone = n >= 60 ? 'bg-neonemerald' : (n >= 40 ? 'bg-neonamber' : 'bg-neonpink');
    return `<div><div class="flex justify-between text-[10px] text-slate-400"><span>${label}</span><span>${n}</span></div><div class="h-1.5 rounded bg-slate-800 overflow-hidden"><div class="h-full ${tone}" style="width:${n}%"></div></div></div>`;
}

function bankSlider(label, max, share, onShare) {
    const wrap = document.createElement('div');
    wrap.className = 'space-y-1';
    const amount = Math.round((max || 0) * share);
    wrap.innerHTML = `<div class="flex justify-between text-[10px] text-slate-400"><span>${label}</span><span class="bank-slide-amt font-mono-num text-slate-200">${fmtMoney(amount)}</span></div>`;
    const amt = wrap.querySelector('.bank-slide-amt');
    const input = document.createElement('input');
    input.type = 'range';
    input.min = '0';
    input.max = '100';
    input.value = String(Math.round(share * 100));
    input.className = 'w-full';
    input.oninput = () => {
        if (amt) amt.textContent = fmtMoney(Math.round((max || 0) * (Number(input.value) / 100)));
    };
    input.onchange = () => onShare(Number(input.value) / 100);
    wrap.appendChild(input);
    const chips = document.createElement('div');
    chips.className = 'grid grid-cols-4 gap-1';
    [0.10, 0.25, 0.50, 1].forEach(n => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'py-1 rounded-lg text-[9px] font-bold bg-surface border border-slate-700 text-slate-300';
        chip.textContent = `${Math.round(n * 100)}%`;
        chip.onclick = () => onShare(n);
        chips.appendChild(chip);
    });
    wrap.appendChild(chips);
    return wrap;
}

function renderBankApp() {
    const box = document.getElementById('phone-bank-body');
    if (!box) return;
    if (typeof ensureMoneyState === 'function') ensureMoneyState(state);
    const prod = typeof bankProduct === 'function' ? bankProduct(state) : { liquidName: 'Savings', liquidRate: 0, lockedName: 'Deposit', lockedRate: 0 };
    const purse = typeof checkingName === 'function' ? checkingName(state) : 'Checking';
    const worth = typeof getNetWorth === 'function' ? getNetWorth() : (state.cash || 0);
    const quote = typeof yearQuote === 'function' ? yearQuote(state) : null;
    const rules = typeof getEconomics === 'function' ? getEconomics() : {};
    box.innerHTML = '';

    const debtTotal = typeof totalDebt === 'function' ? totalDebt(state) : (state.debt || 0);
    const summary = document.createElement('div');
    summary.className = 'p-3 rounded-2xl bg-appbg border border-slate-800 space-y-1.5';
    summary.innerHTML = [
        moneyRow('Net worth', fmtMoney(worth), 'text-neonpurple'),
        moneyRow(purse, fmtMoney(state.cash || 0), 'text-neonemerald'),
        moneyRow('Debt', fmtMoney(debtTotal), debtTotal > 0 ? 'text-neonpink' : 'text-slate-400'),
        moneyRow(prod.liquidName, `${fmtMoney(state.savings || 0)} · ${Math.round((prod.liquidRate || 0) * 1000) / 10}%`, 'text-neoncyan'),
        state.studentLoan && state.studentLoan.remaining ? moneyRow('Student loan', fmtMoney(state.studentLoan.remaining), 'text-neonpink') : '',
        state.bankLoan && state.bankLoan.remaining ? moneyRow('Bank loan', `${fmtMoney(state.bankLoan.remaining)} · ${fmtMoney(state.bankLoan.payment)}/yr`, 'text-neonpink') : '',
        state.mortgage && state.mortgage.remaining ? moneyRow('Mortgage', fmtMoney(state.mortgage.remaining), 'text-neonpink') : '',
        (state.debt || 0) > 0 ? moneyRow('Missed bills', fmtMoney(state.debt || 0), 'text-neonpink') : '',
        moneyRow('Credit', `${state.creditScore || 500} · ${typeof creditLabel === 'function' ? creditLabel(state.creditScore) : ''}`, 'text-neoncyan'),
        moneyRow('Auto-save', state.autoSaveSet ? `${Math.round((state.autoSaveShare || 0) * 100)}%` : 'Not set', 'text-neoncyan')
    ].join('');
    box.appendChild(summary);

    const saveBox = document.createElement('div');
    saveBox.className = 'p-3 rounded-2xl bg-appbg border border-slate-800 space-y-2';
    saveBox.innerHTML = `<div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Save money</div><p class="text-[11px] text-slate-400">Pay lands in ${purse}. Move some to ${prod.liquidName} for a fixed modest return. Invest is optional.</p>`;
    const auto = document.createElement('div');
    auto.className = 'grid grid-cols-4 gap-1';
    (rules.autoSaveShares || [0, 0.10, 0.25, 0.50]).forEach(share => {
        const on = state.autoSaveSet && Math.abs((state.autoSaveShare || 0) - share) < 0.001;
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `py-1.5 rounded-lg text-[9px] font-bold ${on ? 'bg-neoncyan/20 border border-neoncyan/40 text-neoncyan' : 'bg-surface border border-slate-700 text-slate-300'}`;
        chip.textContent = share <= 0 ? 'Off' : `${Math.round(share * 100)}%`;
        chip.onclick = () => { setAutoSave(share, state); renderAll(); renderBankApp(); };
        auto.appendChild(chip);
    });
    saveBox.appendChild(auto);
    saveBox.appendChild(bankSlider(`Move ${purse} to ${prod.liquidName}`, state.cash || 0, bankSaveShare, share => { bankSaveShare = share; renderBankApp(); }));
    const toSave = Math.round((state.cash || 0) * bankSaveShare);
    saveBox.appendChild(moneyBtn(toSave > 0 ? `Move ${fmtMoney(toSave)} to ${prod.liquidName}` : `Need ${purse}`, 'bg-neoncyan/20 border border-neoncyan/40 text-neoncyan', () => { moveToSavings(toSave, state); renderBankApp(); }, toSave <= 0));
    const fromSave = Math.round((state.savings || 0) * bankSaveShare);
    saveBox.appendChild(moneyBtn(fromSave > 0 ? `Move ${fmtMoney(fromSave)} back to ${purse}` : `No ${prod.liquidName} to move`, 'bg-surface border border-slate-700 text-slate-200', () => { moveFromSavings(fromSave, state); renderBankApp(); }, fromSave <= 0));
    box.appendChild(saveBox);

    if (quote && (state.age || 0) >= 16) {
        const bills = document.createElement('div');
        bills.className = 'p-3 rounded-2xl bg-appbg border border-slate-800 space-y-1.5';
        const livingLabel = state.housingType === 'shelter' ? 'Shelter living' : (!state.movedOut ? 'Board at home' : 'Lifestyle');
        bills.innerHTML = [
            `<div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Bills and expenses</div>`,
            `<p class="text-[11px] text-slate-400">Lifestyle is dining, grocery, and day-to-day costs. It follows the place you live.</p>`,
            quote.rent ? moneyRow('Rent', fmtMoney(quote.rent), 'text-slate-200') : '',
            (state.age || 0) >= 18 ? moneyRow(livingLabel, fmtMoney(quote.living || 0), 'text-slate-200') : '',
            quote.tax ? moneyRow('Tax', fmtMoney(quote.tax), 'text-slate-200') : '',
            quote.mort ? moneyRow('Mortgage payment', fmtMoney(quote.mort), 'text-slate-200') : '',
            quote.upkeep ? moneyRow('Home upkeep', fmtMoney(quote.upkeep), 'text-slate-200') : '',
            quote.student ? moneyRow('Student loan payment', fmtMoney(quote.student), 'text-slate-200') : '',
            quote.bankLoan ? moneyRow('Bank loan payment', fmtMoney(quote.bankLoan), 'text-slate-200') : '',
            quote.tuition ? moneyRow('College', fmtMoney(quote.tuition), 'text-slate-200') : '',
            quote.things ? moneyRow('Owned things', fmtMoney(quote.things), 'text-slate-200') : '',
            quote.advisor ? moneyRow('Advisor', fmtMoney(quote.advisor), 'text-slate-200') : '',
            moneyRow('This year leftover', fmtMoney(quote.leftover), quote.leftover >= 0 ? 'text-neonemerald' : 'text-neonpink')
        ].join('');
        box.appendChild(bills);
    }

    if ((state.age || 0) >= (rules.loanMinAge || 18)) {
        const loanBox = document.createElement('div');
        loanBox.className = 'p-3 rounded-2xl bg-appbg border border-slate-800 space-y-2';
        loanBox.innerHTML = `<div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Loan and credit</div><p class="text-[11px] text-slate-400">One bank loan at a time. The birthday takes the payment.</p>`;
        if (state.bankLoan && state.bankLoan.remaining > 0) {
            const extra = Math.min(state.cash || 0, state.bankLoan.remaining);
            loanBox.appendChild(moneyBtn(`Pay extra on loan (${fmtMoney(extra)})`, 'bg-neonpurple/15 border border-neonpurple/40 text-neonpurple', () => { payBankLoan(extra, state); renderBankApp(); }, extra <= 0));
            loanBox.appendChild(moneyBtn(`Pay off loan (${fmtMoney(Math.min(state.cash || 0, state.bankLoan.remaining))})`, 'bg-neonemerald/15 border border-neonemerald/40 text-neonemerald', () => { payBankLoan(state.bankLoan.remaining, state); renderBankApp(); }, (state.cash || 0) < state.bankLoan.remaining));
        } else {
            (state.loanOffers || []).forEach(offer => {
                const check = typeof canTakeBankLoan === 'function' ? canTakeBankLoan(state, offer) : { ok: false, reason: 'Locked' };
                loanBox.appendChild(moneyBtn(
                    check.ok ? `Borrow ${fmtMoney(offer.amount)} · ${Math.round(offer.rate * 100)}% · ${fmtMoney(offer.payment)}/yr` : check.reason,
                    'bg-neonamber/15 border border-neonamber/40 text-neonamber',
                    () => { takeBankLoan(offer.id, state); renderBankApp(); },
                    !check.ok
                ));
            });
        }
        box.appendChild(loanBox);
    }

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

function priceChart(key, years) {
    const rows = typeof priceHistory === 'function' ? priceHistory(key, state, years) : [];
    if (!rows.length) return '<p class="text-[11px] text-slate-500">No price history yet.</p>';
    const prices = rows.map(row => row.price);
    const min = Math.min.apply(null, prices);
    const max = Math.max.apply(null, prices);
    const span = Math.max(0.0001, max - min);
    const pts = prices.map((px, i) => {
        const x = prices.length === 1 ? 0 : (i / (prices.length - 1)) * 100;
        const y = 36 - ((px - min) / span) * 32;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    const line = prices.length === 1 ? `0,${(36 - ((prices[0] - min) / span) * 32).toFixed(1)} 100,${(36 - ((prices[0] - min) / span) * 32).toFixed(1)}` : pts;
    return `<svg viewBox="0 0 100 40" width="100%" height="64" style="display:block;width:100%;height:64px"><polyline fill="none" stroke="#00f0ff" stroke-width="1.6" points="${line}"></polyline></svg><div class="flex justify-between text-[10px] text-slate-500"><span>Age ${rows[0].age}</span><span>${fmtShare(min)} – ${fmtShare(max)}</span><span>Age ${rows[rows.length - 1].age}</span></div>`;
}

function unitSlider(label, maxUnits, share, onShare) {
    const wrap = document.createElement('div');
    wrap.className = 'space-y-1';
    const units = Math.max(0, (maxUnits || 0) * share);
    const shown = units >= 10 ? units.toFixed(0) : units.toFixed(2);
    wrap.innerHTML = `<div class="flex justify-between text-[10px] text-slate-400"><span>${label}</span><span class="unit-slide-amt font-mono-num text-slate-200">${shown}</span></div>`;
    const amt = wrap.querySelector('.unit-slide-amt');
    const input = document.createElement('input');
    input.type = 'range';
    input.min = '0';
    input.max = '100';
    input.value = String(Math.round(share * 100));
    input.className = 'w-full';
    input.oninput = () => {
        const next = Math.max(0, (maxUnits || 0) * (Number(input.value) / 100));
        if (amt) amt.textContent = next >= 10 ? next.toFixed(0) : next.toFixed(2);
    };
    input.onchange = () => onShare(Number(input.value) / 100);
    wrap.appendChild(input);
    const chips = document.createElement('div');
    chips.className = 'grid grid-cols-4 gap-1';
    [0.10, 0.25, 0.50, 1].forEach(n => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'py-1 rounded-lg text-[9px] font-bold bg-surface border border-slate-700 text-slate-300';
        chip.textContent = `${Math.round(n * 100)}%`;
        chip.onclick = () => onShare(n);
        chips.appendChild(chip);
    });
    wrap.appendChild(chips);
    return wrap;
}

function openInvestTip(key) {
    const tip = typeof marketTip === 'function' ? marketTip(key, state) : null;
    if (!tip || !tip.trusted) {
        showToast(tip ? tip.text : 'Nobody has a view.');
        return;
    }
    if (typeof openChoiceCard !== 'function') {
        showToast(tip.text);
        return;
    }
    openChoiceCard({
        pill: 'Invest',
        title: 'A market tip',
        npcLine: tip.text,
        monologue: 'Tips can be right, or they can just be loud.',
        choices: [
            { id: 'trust', label: `Trust it and buy some ${tip.name}`, detail: tip.up ? 'They think it will rise.' : 'They think it will fall. Buying still spends checking.', weight: (st) => 30 + st.happy * 0.2, run: () => { buyUnits(key, Math.max(1, Math.min(5, maxBuyUnits(key, state))), state); renderInvestApp(); } },
            { id: 'ignore', label: 'Ignore the tip', detail: 'Keep the cash.', weight: (st) => 40 + st.smart * 0.3, run: () => {} },
            { id: 'again', label: 'Ask someone else', detail: 'A second opinion.', weight: (st) => 25 + st.smart * 0.2, run: () => openInvestTip(key) }
        ]
    });
}

function renderInvestApp() {
    const box = document.getElementById('phone-invest-body');
    if (!box) return;
    if (typeof ensureMoneyState === 'function') ensureMoneyState(state);
    box.innerHTML = '';
    box.appendChild(tabRow([
        { id: 'market', label: 'Market' },
        { id: 'portfolio', label: 'Portfolio' },
        { id: 'tools', label: 'Tools' }
    ], investTab, id => { investTab = id; investCategory = null; investProduct = null; renderInvestApp(); }));

    const stats = typeof portfolioStats === 'function' ? portfolioStats(state) : { worth: 0, invested: 0, roi: 0, years: 0 };
    const purse = typeof checkingName === 'function' ? checkingName(state) : 'Checking';
    const head = document.createElement('div');
    head.className = 'p-3 rounded-2xl bg-appbg border border-slate-800 space-y-1.5';
    head.innerHTML = [
        moneyRow(purse, fmtMoney(state.cash || 0), 'text-neonemerald'),
        moneyRow('Portfolio', fmtMoney(stats.worth || 0), 'text-neoncyan'),
        healthBar('Stock health', state.market && state.market.health ? state.market.health.stocks : 60),
        healthBar('Bond health', state.market && state.market.health ? state.market.health.bonds : 70)
    ].join('');
    box.appendChild(head);

    if (investProduct) {
        renderInvestProduct(box, investProduct);
        return;
    }

    if (investTab === 'portfolio') {
        const card = document.createElement('div');
        card.className = 'p-3 rounded-2xl bg-appbg border border-slate-800 space-y-1.5';
        const report = stats.report;
        card.innerHTML = [
            moneyRow('Invested', fmtMoney(stats.invested || 0)),
            moneyRow('Taken out', fmtMoney(stats.withdrawn || 0)),
            moneyRow('Return', `${Math.round((stats.roi || 0) * 1000) / 10}%`, (stats.roi || 0) >= 0 ? 'text-neonemerald' : 'text-neonpink'),
            moneyRow('Years in', `${stats.years || 0}${stats.startedAge != null ? ` · started at ${stats.startedAge}` : ''}`),
            report && report.best ? moneyRow('Best last year', `${report.best.name} · ${Math.round(report.best.change * 1000) / 10}%`, 'text-neonemerald') : '',
            report && report.worst ? moneyRow('Worst last year', `${report.worst.name} · ${Math.round(report.worst.change * 1000) / 10}%`, 'text-neonpink') : ''
        ].join('');
        box.appendChild(card);
        const keys = Object.keys(state.holdings || {});
        if (!keys.length) {
            const empty = document.createElement('p');
            empty.className = 'text-[11px] text-slate-400';
            empty.textContent = 'Nothing held yet.';
            box.appendChild(empty);
        }
        keys.forEach(key => addInvestCard(box, key, true));
        return;
    }

    if (investTab === 'tools') {
        const news = document.createElement('div');
        news.className = 'p-3 rounded-2xl bg-appbg border border-slate-800 space-y-1.5';
        news.innerHTML = `<div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Financial news</div>` +
            ((state.market && state.market.news) || []).map(row => `<p class="text-[11px] text-slate-300">${row.text}</p>`).join('');
        box.appendChild(news);

        const ask = document.createElement('div');
        ask.className = 'p-3 rounded-2xl bg-appbg border border-slate-800 space-y-2';
        ask.innerHTML = `<div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Ask someone</div>`;
        (typeof productCatalog === 'function' ? productCatalog(state) : []).slice(0, 8).forEach(row => {
            ask.appendChild(moneyBtn(`Ask about ${row.ticker}`, 'bg-surface border border-slate-700 text-slate-200', () => {
                openInvestTip(row.key);
            }));
        });
        box.appendChild(ask);

        const adv = document.createElement('div');
        adv.className = 'p-3 rounded-2xl bg-appbg border border-slate-800 space-y-2';
        if (state.advisor) {
            adv.innerHTML = `<div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Advisor</div><p class="text-[11px] text-slate-300">${state.advisor.name} · skill ${state.advisor.skill}</p>`;
            adv.appendChild(moneyBtn("You're fired", 'bg-neonpink/15 border border-neonpink/40 text-neonpink', () => { fireAdvisor(state); renderInvestApp(); }));
        } else {
            const need = typeof advisorMin === 'function' ? advisorMin(state) : 150000;
            adv.innerHTML = `<div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Advisor</div><p class="text-[11px] text-slate-400">Needs a portfolio of ${fmtMoney(need)}. Takes 1% a year and trades for you.</p>`;
            adv.appendChild(moneyBtn('Hire advisor', 'bg-neoncyan/20 border border-neoncyan/40 text-neoncyan', () => { hireAdvisor(state); renderInvestApp(); }, (typeof holdingValue === 'function' ? holdingValue(state) : 0) < need));
        }
        box.appendChild(adv);
        return;
    }

    if (!investCategory) {
        const cats = typeof INVEST_CATEGORIES !== 'undefined' ? INVEST_CATEGORIES : [];
        cats.forEach(cat => {
            const rows = typeof productsInCategory === 'function' ? productsInCategory(cat.id, state) : [];
            const held = rows.reduce((sum, row) => sum + (typeof holdingWorth === 'function' ? holdingWorth(state, row.key) : 0), 0);
            box.appendChild(moneyBtn(`${cat.label} · ${rows.length} · ${fmtMoney(held)}`, 'bg-surface border border-slate-700 text-slate-200', () => {
                investCategory = cat.id;
                renderInvestApp();
            }));
        });
        return;
    }

    box.appendChild(moneyBtn('Back to categories', 'bg-surface border border-slate-700 text-slate-200', () => {
        investCategory = null;
        renderInvestApp();
    }));

    if (investCategory === 'crypto' && typeof cryptoBoard === 'function') {
        const board = cryptoBoard(state);
        const card = document.createElement('div');
        card.className = 'p-3 rounded-2xl bg-appbg border border-slate-800 space-y-1.5';
        card.innerHTML = [
            moneyRow('Mood', board.mood, board.mood === 'Bull' ? 'text-neonemerald' : 'text-neonpink'),
            moneyRow('Rising / falling', `${board.rising} / ${board.falling}`),
            board.best ? moneyRow('Top mover', `${board.best.ticker} · ${Math.round(board.best.change * 1000) / 10}%`, 'text-neonemerald') : '',
            board.worst ? moneyRow('Lowest', `${board.worst.ticker} · ${Math.round(board.worst.change * 1000) / 10}%`, 'text-neonpink') : ''
        ].join('');
        box.appendChild(card);
    }

    (typeof productsInCategory === 'function' ? productsInCategory(investCategory, state) : []).forEach(row => addInvestCard(box, row.key, false));
}

function renderInvestProduct(box, key) {
    const row = typeof productByKey === 'function' ? productByKey(key, state) : { name: key, ticker: key, kind: 'stock' };
    const px = typeof marketPrice === 'function' ? marketPrice(state, key) : 0;
    const units = typeof holdingUnits === 'function' ? holdingUnits(state, key) : 0;
    const change = typeof lastYearChange === 'function' ? lastYearChange(key, state) : 0;
    box.appendChild(moneyBtn('Back', 'bg-surface border border-slate-700 text-slate-200', () => {
        investProduct = null;
        renderInvestApp();
    }));
    const card = document.createElement('div');
    card.className = 'p-3 rounded-2xl bg-appbg border border-slate-800 space-y-2';
    card.innerHTML = [
        `<div class="flex items-center justify-between gap-2"><span class="font-bold text-xs text-white">${row.name} <span class="text-slate-500">${row.ticker || ''}</span></span><span class="text-[11px] font-mono-num text-neoncyan">${fmtShare(px)}</span></div>`,
        moneyRow('Last year', `${Math.round(change * 1000) / 10}%`, change >= 0 ? 'text-neonemerald' : 'text-neonpink'),
        moneyRow('Risk', typeof riskLabel === 'function' ? riskLabel(row) : ''),
        moneyRow('Held', units > 0 ? `${units.toFixed(units >= 10 ? 0 : 2)} · ${fmtMoney(units * px)}` : 'None'),
        row.graduated ? '<p class="text-[11px] text-neonamber">Graduated from the penny board.</p>' : '',
        priceChart(key, investChartYears)
    ].join('');
    const ranges = document.createElement('div');
    ranges.className = 'grid grid-cols-4 gap-1';
    [{ n: 5, label: '5y' }, { n: 10, label: '10y' }, { n: 20, label: '20y' }, { n: 0, label: 'All' }].forEach(item => {
        const on = investChartYears === item.n;
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `py-1 rounded-lg text-[9px] font-bold ${on ? 'bg-neoncyan/20 border border-neoncyan/40 text-neoncyan' : 'bg-surface border border-slate-700 text-slate-300'}`;
        chip.textContent = item.label;
        chip.onclick = () => { investChartYears = item.n; renderInvestApp(); };
        ranges.appendChild(chip);
    });
    card.appendChild(ranges);
    box.appendChild(card);
    addInvestTradeButtons(box, key);
}

function addInvestCard(box, key, heldOnly) {
    const row = typeof productByKey === 'function' ? productByKey(key, state) : { name: key, ticker: key, kind: 'stock' };
    const px = typeof marketPrice === 'function' ? marketPrice(state, key) : 0;
    const units = typeof holdingUnits === 'function' ? holdingUnits(state, key) : 0;
    const worth = units * px;
    const change = typeof lastYearChange === 'function' ? lastYearChange(key, state) : 0;
    if (heldOnly && !(units > 0)) return;
    const card = document.createElement('div');
    card.className = 'p-3 rounded-2xl bg-appbg border border-slate-800 space-y-2';
    card.innerHTML = `<div class="flex items-center justify-between gap-2"><span class="font-bold text-xs text-white">${row.name} <span class="text-slate-500">${row.ticker || ''}</span></span><span class="text-[11px] font-mono-num text-neoncyan">${fmtShare(px)}</span></div><p class="text-[11px] text-slate-400">${units > 0 ? `${units.toFixed(units >= 10 ? 0 : 2)} held · ${fmtMoney(worth)}` : 'None held'} · ${Math.round(change * 1000) / 10}% last year${row.kind === 'penny' ? ' · penny' : ''}</p>`;
    card.appendChild(moneyBtn('Open history', 'bg-surface border border-slate-700 text-slate-200', () => {
        investProduct = key;
        renderInvestApp();
    }));
    addInvestTradeButtons(card, key);
    box.appendChild(card);
}

function addInvestTradeButtons(box, key) {
    const units = typeof holdingUnits === 'function' ? holdingUnits(state, key) : 0;
    const canBuy = typeof maxBuyUnits === 'function' ? maxBuyUnits(key, state) : 0;
    const px = typeof marketPrice === 'function' ? marketPrice(state, key) : 0;
    const buyUnitsN = Math.floor(canBuy * investBuyShare * 1000) / 1000;
    const sellUnitsN = Math.floor(units * investSellShare * 1000) / 1000;
    const trade = document.createElement('div');
    trade.className = 'space-y-2';
    trade.appendChild(unitSlider('Buy amount', canBuy, investBuyShare, share => { investBuyShare = share; renderInvestApp(); }));
    trade.appendChild(moneyBtn(
        buyUnitsN > 0 ? `Buy ${buyUnitsN >= 10 ? buyUnitsN.toFixed(0) : buyUnitsN.toFixed(2)} · ${fmtMoney(buyUnitsN * px)}` : 'Need checking',
        'bg-neoncyan/20 border border-neoncyan/40 text-neoncyan',
        () => { buyUnits(key, buyUnitsN, state); renderInvestApp(); },
        !(buyUnitsN > 0)
    ));
    trade.appendChild(unitSlider('Sell amount', units, investSellShare, share => { investSellShare = share; renderInvestApp(); }));
    trade.appendChild(moneyBtn(
        sellUnitsN > 0 ? `Sell ${sellUnitsN >= 10 ? sellUnitsN.toFixed(0) : sellUnitsN.toFixed(2)} · ${fmtMoney(sellUnitsN * px)}` : 'Nothing held',
        'bg-surface border border-slate-700 text-slate-200',
        () => { sellUnits(key, sellUnitsN, state); renderInvestApp(); },
        !(sellUnitsN > 0)
    ));
    box.appendChild(trade);
}

function listingLockReason(check, kind) {
    if (check.ok) return '';
    if (kind === 'rent' && (state.cash || 0) < check.deposit) return `Need ${fmtMoney(check.deposit)} deposit`;
    if (kind === 'buy' && check.reason) return check.reason;
    if (check.leftover <= 0) return 'The year cannot carry this';
    return check.reason || 'Locked';
}

function renderHomesListings(target, opts) {
    const box = typeof target === 'string' ? document.getElementById(target) : target;
    if (!box) return;
    if (typeof ensureMoneyState === 'function') ensureMoneyState(state);
    const rules = typeof getEconomics === 'function' ? getEconomics() : {};
    const closeAfter = opts && opts.closeAfter;
    const inPhone = box.id === 'phone-homes-body';
    box.innerHTML = '';

    if (inPhone) {
        box.appendChild(tabRow([
            { id: 'live', label: 'Live' },
            { id: 'brokers', label: 'Buy' },
            { id: 'mine', label: 'Mine' }
        ], homesTab, id => { homesTab = id; homesPick = null; homesBuyMode = null; renderHomesApp(); }));
    }

    const now = document.createElement('div');
    now.className = 'p-3 rounded-2xl bg-appbg border border-slate-800 space-y-1.5';
    const live = typeof liveProperty === 'function' ? liveProperty(state) : null;
    const unitLabel = state.housingUnit ? ((rules.unitLabel || {})[state.housingUnit] || (rules.buyLabel || {})[state.housingUnit] || state.housingUnit) : '';
    now.innerHTML = [
        moneyRow('Now', !state.movedOut ? 'With parents' : (state.housingType === 'shelter' ? 'Shelter' : (state.housingType === 'owned' ? `Owned · ${live ? live.address : unitLabel}` : `Renting · ${unitLabel}`))),
        moneyRow('Owned', `${(state.properties || []).length}`),
        moneyRow('Cash', fmtMoney(state.cash || 0), 'text-neonemerald')
    ].join('');
    box.appendChild(now);

    const showLive = !homesPick && (!inPhone || homesTab === 'live');
    const showBrokers = homesPick || !inPhone || homesTab === 'brokers';
    const showMine = !homesPick && inPhone && homesTab === 'mine';

    if (showLive) {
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
    }

    if (showBrokers) {
        const picked = homesPick ? (state.homeListings || []).find(row => row.id === homesPick) : null;
        if (picked) {
            renderHomeBuySheet(box, picked, { closeAfter, inPhone });
        } else {
            const head = document.createElement('p');
            head.className = 'text-[11px] text-slate-400';
            const n = (state.homeListings || []).length;
            head.textContent = `${n} homes this year. Most match your money. A few are a stretch.`;
            box.appendChild(head);
            (state.homeListings || []).forEach(listing => {
                const label = (rules.buyLabel || {})[listing.kind] || listing.kind;
                const card = document.createElement('button');
                card.type = 'button';
                card.className = `home-listing home-rank-${listing.rank || 4} w-full text-left`;
                const art = typeof houseArtHtml === 'function' ? houseArtHtml(listing.kind, listing.condition, listing.artSeed, listing.haunted, 'md') : '';
                card.innerHTML = [
                    art,
                    `<div class="home-listing-meta">`,
                    `<div class="flex items-center justify-between gap-2"><span class="font-bold text-xs text-white">${label}</span><span class="px-2 py-0.5 rounded bg-neonpurple/15 text-[10px] font-mono-num font-bold text-neonpurple">${fmtMoney(listing.price)}</span></div>`,
                    `<p class="text-[11px] text-slate-400">${listing.address}</p>`,
                    listing.band === 'aspire' ? `<p class="text-[10px] font-bold uppercase tracking-wider text-neonamber">Aspirational</p>` : `<p class="text-[10px] font-bold uppercase tracking-wider text-neonemerald">In reach</p>`,
                    `</div>`
                ].join('');
                card.onclick = () => {
                    homesPick = listing.id;
                    homesBuyMode = null;
                    homesDownShare = null;
                    if (inPhone) renderHomesApp();
                    else renderHomesListings(box, { closeAfter });
                };
                box.appendChild(card);
            });
        }
    }

    if (showMine) {
        if (!(state.properties || []).length) {
            const empty = document.createElement('p');
            empty.className = 'text-[11px] text-slate-400';
            empty.textContent = 'No property yet. Brokers list this year\'s houses.';
            box.appendChild(empty);
        }
        (state.properties || []).forEach(prop => {
            const card = document.createElement('div');
            card.className = 'p-3.5 rounded-2xl bg-appbg border border-slate-700 space-y-2';
            const livingHere = state.livePropertyId === prop.id && state.housingType === 'owned';
            const ownedArt = typeof houseArtHtml === 'function' ? houseArtHtml(prop.kind, prop.condition, prop.boughtFor, prop.haunted, 'md') : '';
            card.innerHTML = [
                ownedArt,
                `<div class="flex items-center justify-between gap-2"><span class="font-bold text-xs text-white">${prop.address}</span><span class="text-[11px] font-mono-num text-neonpurple">${fmtMoney(prop.value)}</span></div>`,
                `<p class="text-[11px] text-slate-400">${propertyLabel(prop)} · ${prop.ageYears} years · bought ${fmtMoney(prop.boughtFor)}</p>`,
                healthBar('Condition', prop.condition),
                prop.haunted ? `<p class="text-[11px] text-neonpink">Haunted · ${prop.haunted}</p>` : '',
                prop.mortgage && prop.mortgage.remaining ? moneyRow('Mortgage', fmtMoney(prop.mortgage.remaining), 'text-neonpink') : moneyRow('Mortgage', 'Paid'),
                prop.rented && prop.tenant ? `<p class="text-[11px] text-slate-400">${prop.tenant.name} · ${fmtMoney(prop.rentMonthly)}/mo · happy ${Math.round(prop.tenant.satisfaction)}</p>` : '',
                livingHere ? `<p class="text-[11px] text-neonemerald">You live here</p>` : ''
            ].join('');
            if (!livingHere) {
                card.appendChild(moneyBtn('Move in', 'bg-neoncyan/20 border border-neoncyan/40 text-neoncyan', () => { liveInProperty(prop.id, state); renderHomesApp(); }));
            }
            const reno = typeof renovateCost === 'function' ? renovateCost(prop, state) : 0;
            card.appendChild(moneyBtn(`Renovate (${fmtMoney(reno)})`, 'bg-neonamber/15 border border-neonamber/40 text-neonamber', () => { renovateProperty(prop.id, state); renderHomesApp(); }, ((state.cash || 0) + (state.savings || 0)) < reno || prop.condition >= 100));
            card.appendChild(moneyBtn('Maintain', 'bg-surface border border-slate-700 text-slate-200', () => { maintainProperty(prop.id, state); renderHomesApp(); }));
            if (!prop.rented) {
                (rules.amenities || []).forEach(am => {
                    if ((prop.amenities || []).indexOf(am.id) >= 0) return;
                    const cost = typeof localWage === 'function' ? localWage(am.costUSD, state) : am.costUSD;
                    card.appendChild(moneyBtn(`Add ${am.name} (${fmtMoney(cost)})`, 'bg-surface border border-slate-700 text-slate-200', () => { addAmenity(prop.id, am.id, state); renderHomesApp(); }, ((state.cash || 0) + (state.savings || 0)) < cost));
                });
            }
            if (!livingHere) {
                card.appendChild(moneyBtn(prop.rented ? 'Stop renting out' : 'Rent out', 'bg-neonemerald/15 border border-neonemerald/40 text-neonemerald', () => {
                    if (prop.rented) stopRentOut(prop.id, state);
                    else rentOutProperty(prop.id, state);
                    renderHomesApp();
                }));
            }
            if (livingHere) {
                card.appendChild(moneyBtn(prop.partyAge === state.age ? 'Party already held' : 'Host a house party', 'bg-neonpink/15 border border-neonpink/40 text-neonpink', () => { hostHouseParty(prop.id, state); renderHomesApp(); }, prop.partyAge === state.age));
            }
            if (prop.mortgage && prop.mortgage.remaining > 0) {
                const extra = Math.min(state.cash || 0, prop.mortgage.remaining);
                card.appendChild(moneyBtn(`Pay mortgage (${fmtMoney(extra)})`, 'bg-neonpurple/15 border border-neonpurple/40 text-neonpurple', () => { payExtraOnProperty(prop.id, extra, state); renderHomesApp(); }, extra <= 0));
            }
            card.appendChild(moneyBtn(`Sell at ${fmtMoney(prop.value)}`, 'bg-surface border border-slate-700 text-slate-200', () => {
                const result = sellProperty(prop.id, prop.value, state);
                showToast(result.text);
                renderHomesApp();
            }));
            card.appendChild(moneyBtn(`Sell at ${fmtMoney(Math.round(prop.value * 0.9))}`, 'bg-surface border border-slate-700 text-slate-200', () => {
                const result = sellProperty(prop.id, Math.round(prop.value * 0.9), state);
                showToast(result.text);
                renderHomesApp();
            }));
            box.appendChild(card);
        });
    }
}

function renderHomeBuySheet(box, listing, opts) {
    const rules = typeof getEconomics === 'function' ? getEconomics() : {};
    const label = (rules.buyLabel || {})[listing.kind] || listing.kind;
    const closeAfter = opts && opts.closeAfter;
    const inPhone = opts && opts.inPhone;
    const stand = typeof mortgageStanding === 'function' ? mortgageStanding(state) : { ok: false, score: state.creditScore || 500, standing: 'Fair', minDownShare: 0.2, reason: 'No bank' };
    if (homesDownShare == null) homesDownShare = stand.minDownShare || 0;
    const mort = typeof listingMortgage === 'function' ? listingMortgage(state, listing, homesDownShare) : { down: 0, payment: 0, minDownShare: 0.2 };
    const cashCheck = typeof canBuyListing === 'function' ? canBuyListing(state, listing, { cash: true, live: true }) : { ok: false, reason: 'Locked' };
    const mortCheck = typeof canBuyListing === 'function' ? canBuyListing(state, listing, { cash: false, live: true, downShare: homesDownShare }) : { ok: false, reason: 'Locked' };
    const sheet = document.createElement('div');
    sheet.className = 'space-y-2';
    const art = typeof houseArtHtml === 'function' ? houseArtHtml(listing.kind, listing.condition, listing.artSeed, listing.haunted, 'lg') : '';
    sheet.innerHTML = [
        art,
        `<div class="flex items-center justify-between gap-2"><span class="font-bold text-sm text-white">${label}</span><span class="px-2 py-0.5 rounded bg-neonpurple/15 text-[11px] font-mono-num font-bold text-neonpurple">${fmtMoney(listing.price)}</span></div>`,
        `<p class="text-[11px] text-slate-400">${listing.address} · ${listing.broker} · ${listing.ageYears} years</p>`,
        healthBar('Condition', listing.condition),
        listing.haunted ? `<p class="text-[11px] text-neonpink">Haunted · ${listing.haunted}</p>` : '',
        listing.band === 'aspire' ? `<p class="text-[10px] font-bold uppercase tracking-wider text-neonamber">Aspirational listing</p>` : ''
    ].join('');
    sheet.appendChild(moneyBtn('Back to listings', 'bg-surface border border-slate-700 text-slate-200', () => {
        homesPick = null;
        homesBuyMode = null;
        homesDownShare = null;
        if (inPhone) renderHomesApp();
        else renderHomesListings(box, { closeAfter });
    }));
    if (!homesBuyMode) {
        sheet.appendChild(moneyBtn('Buy with all cash', 'bg-neonemerald/15 border border-neonemerald/40 text-neonemerald', () => {
            homesBuyMode = 'cash';
            if (inPhone) renderHomesApp();
            else renderHomesListings(box, { closeAfter });
        }));
        sheet.appendChild(moneyBtn('Buy with a loan', 'bg-neonpurple/20 border border-neonpurple/40 text-neonpurple', () => {
            homesBuyMode = 'loan';
            homesDownShare = stand.minDownShare || 0;
            if (inPhone) renderHomesApp();
            else renderHomesListings(box, { closeAfter });
        }));
    } else if (homesBuyMode === 'cash') {
        const note = document.createElement('p');
        note.className = 'text-[11px] text-slate-400';
        note.textContent = cashCheck.ok ? `Pay ${fmtMoney(listing.price)} from checking and savings.` : listingLockReason(cashCheck, 'buy');
        sheet.appendChild(note);
        sheet.appendChild(moneyBtn(cashCheck.ok ? `Confirm cash ${fmtMoney(listing.price)}` : listingLockReason(cashCheck, 'buy'), 'bg-neonemerald/15 border border-neonemerald/40 text-neonemerald', () => {
            if (listing.haunted && !confirm(`This house is haunted (${listing.haunted}). Buy it anyway?`)) return;
            if (buyListing(listing.id, { cash: true, live: true }, state)) {
                homesPick = null;
                homesBuyMode = null;
                if (closeAfter && typeof closeHousingModal === 'function') closeHousingModal();
                else if (inPhone) renderHomesApp();
                else renderHomesListings(box, { closeAfter });
                showToast('Home purchased');
            }
        }, !cashCheck.ok));
        sheet.appendChild(moneyBtn('Choose again', 'bg-surface border border-slate-700 text-slate-200', () => {
            homesBuyMode = null;
            if (inPhone) renderHomesApp();
            else renderHomesListings(box, { closeAfter });
        }));
    } else {
        const run = document.createElement('div');
        run.className = 'p-3 rounded-2xl bg-appbg border border-slate-800 space-y-1';
        run.innerHTML = [
            moneyRow('Credit run', `${stand.score} · ${stand.standing}`, 'text-neoncyan'),
            moneyRow('Bank standing', stand.ok ? 'Approved' : stand.reason, stand.ok ? 'text-neonemerald' : 'text-neonpink'),
            moneyRow('Minimum down', `${Math.round((stand.minDownShare || 0) * 100)}% · ${fmtMoney(Math.round(listing.price * (stand.minDownShare || 0)))}`),
            moneyRow('Your down', `${Math.round((homesDownShare || 0) * 100)}% · ${fmtMoney(mort.down)}`),
            moneyRow('EMI / year', fmtMoney(mort.payment), 'text-neonamber'),
            moneyRow('Rate', `${Math.round((mort.rate || 0) * 1000) / 10}%`)
        ].join('');
        sheet.appendChild(run);
        if (stand.ok) {
            const maxShare = Math.max(stand.minDownShare || 0, Math.min(0.95, ((state.cash || 0) + (state.savings || 0)) / Math.max(1, listing.price)));
            sheet.appendChild(downPaymentSlider(stand.minDownShare || 0, maxShare, homesDownShare || stand.minDownShare || 0, share => {
                homesDownShare = share;
                if (inPhone) renderHomesApp();
                else renderHomesListings(box, { closeAfter });
            }));
        }
        sheet.appendChild(moneyBtn(mortCheck.ok ? `Confirm loan · ${fmtMoney(mort.down)} down` : listingLockReason(mortCheck, 'buy'), 'bg-neonpurple/20 border border-neonpurple/40 text-neonpurple', () => {
            if (listing.haunted && !confirm(`This house is haunted (${listing.haunted}). Buy it anyway?`)) return;
            if (buyListing(listing.id, { cash: false, live: true, downShare: homesDownShare }, state)) {
                homesPick = null;
                homesBuyMode = null;
                homesDownShare = null;
                if (closeAfter && typeof closeHousingModal === 'function') closeHousingModal();
                else if (inPhone) renderHomesApp();
                else renderHomesListings(box, { closeAfter });
                showToast('Home purchased');
            }
        }, !mortCheck.ok));
        sheet.appendChild(moneyBtn('Choose again', 'bg-surface border border-slate-700 text-slate-200', () => {
            homesBuyMode = null;
            if (inPhone) renderHomesApp();
            else renderHomesListings(box, { closeAfter });
        }));
    }
    box.appendChild(sheet);
}

function downPaymentSlider(minShare, maxShare, share, onShare) {
    const wrap = document.createElement('div');
    wrap.className = 'space-y-1';
    const lo = Math.round((minShare || 0) * 100);
    const hi = Math.max(lo, Math.round((maxShare || minShare || 0) * 100));
    const now = Math.max(lo, Math.min(hi, Math.round((share || minShare || 0) * 100)));
    wrap.innerHTML = `<div class="flex justify-between text-[10px] text-slate-400"><span>Down payment</span><span class="font-mono-num text-slate-200">${now}%</span></div>`;
    const input = document.createElement('input');
    input.type = 'range';
    input.min = String(lo);
    input.max = String(hi);
    input.value = String(now);
    input.className = 'w-full';
    input.onchange = () => onShare(Number(input.value) / 100);
    wrap.appendChild(input);
    return wrap;
}

function renderHomesApp() {
    renderHomesListings('phone-homes-body');
}

function openHousingModal(title, reasonText) {
    const pill = document.getElementById('hm-pill');
    if (pill) pill.textContent = 'Homes';
    document.getElementById('hm-title').textContent = title;
    document.getElementById('hm-reason').textContent = reasonText;
    homesPick = null;
    homesBuyMode = null;
    homesDownShare = null;
    renderHomesListings('hm-cards', { closeAfter: true });
    document.getElementById('housing-modal').classList.remove('hidden');
}

function closeHousingModal() {
    document.getElementById('housing-modal').classList.add('hidden');
}
