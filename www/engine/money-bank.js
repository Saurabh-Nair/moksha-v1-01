// Bank loan and credit. One bank loan at a time. The year takes the payment.

function ensureBankState(s = state) {
    if (!s) return s;
    const start = (typeof moneyRules === 'function' ? moneyRules().creditStart : 500) || 500;
    if (typeof s.creditScore !== 'number') s.creditScore = start;
    s.creditScore = Math.max(300, Math.min(850, Math.round(s.creditScore)));
    if (!s.bankLoan || typeof s.bankLoan !== 'object') s.bankLoan = null;
    if (typeof s.missedLoanYears !== 'number') s.missedLoanYears = 0;
    if (typeof s.autoSaveShare !== 'number') s.autoSaveShare = 0;
    if (typeof s.autoSaveSet !== 'boolean') s.autoSaveSet = false;
    if (!Array.isArray(s.loanOffers) || s.loanOfferAge !== s.age) refreshLoanOffers(s);
    return s;
}

function setAutoSave(share, s = state) {
    ensureBankState(s);
    const allowed = (typeof moneyRules === 'function' ? moneyRules().autoSaveShares : null) || [0, 0.10, 0.25, 0.50];
    const n = Number(share) || 0;
    const pick = allowed.reduce((best, row) => Math.abs(row - n) < Math.abs(best - n) ? row : best, allowed[0]);
    s.autoSaveShare = pick;
    s.autoSaveSet = true;
    if (typeof addLog === 'function') {
        addLog(pick > 0
            ? `Auto-save set to ${Math.round(pick * 100)}% of leftover checking each year.`
            : 'Auto-save is off. Pay stays in checking.');
    }
    return true;
}

function stepAutoSave(s = state) {
    ensureBankState(s);
    if (!(s.autoSaveShare > 0) || !(s.cash > 0)) return 0;
    const reserveShare = (typeof moneyRules === 'function' ? moneyRules().autoSaveReserveShare : 0.20) || 0.20;
    const reserve = Math.round((s.cash || 0) * reserveShare);
    const movable = Math.max(0, (s.cash || 0) - reserve);
    const n = Math.round(movable * s.autoSaveShare);
    if (!(n > 0)) return 0;
    if (typeof moveToSavings === 'function') moveToSavings(n, s);
    const prod = typeof bankProduct === 'function' ? bankProduct(s) : { liquidName: 'Savings' };
    if (typeof addLog === 'function') addLog(`Auto-save moved ${fmtMoney(n)} to ${prod.liquidName}.`);
    return n;
}

function checkingShortfall(s = state) {
    if (typeof yearQuote !== 'function') return 0;
    const quote = yearQuote(s);
    const need = Math.max(0, -(quote.leftover || 0));
    const short = Math.max(0, need - (s.cash || 0));
    return short;
}

function creditLabel(score) {
    const n = score || 0;
    if (n >= 800) return 'Excellent';
    if (n >= 740) return 'Very good';
    if (n >= 670) return 'Good';
    if (n >= 580) return 'Fair';
    return 'Poor';
}

function loanRateFor(s = state) {
    const rules = typeof moneyRules === 'function' ? moneyRules() : {};
    const base = rules.loanRateBase || 0.20;
    const floor = rules.loanRateFloor || 0.12;
    const score = (s && s.creditScore) || rules.creditStart || 500;
    const t = Math.max(0, Math.min(1, (score - 300) / 550));
    return Math.round((base - (base - floor) * t) * 1000) / 1000;
}

function loanCap(s = state) {
    const usd = (typeof moneyRules === 'function' ? moneyRules().loanCapUSD : 100000) || 100000;
    return typeof localWage === 'function' ? localWage(usd, s) : usd;
}

function refreshLoanOffers(s = state) {
    if (!s) return [];
    const cap = loanCap(s);
    const rate = loanRateFor(s);
    const years = (typeof moneyRules === 'function' ? moneyRules().loanYears : 5) || 5;
    const steps = [0.10, 0.25, 0.50, 1.00];
    s.loanOffers = steps.map((share, i) => {
        const amount = Math.max(1, Math.round(cap * share));
        const payment = typeof loanPayment === 'function' ? loanPayment(amount, rate, years) : Math.round(amount / years);
        return { id: `loan_${i}`, amount, rate, years, payment };
    });
    s.loanOfferAge = s.age;
    return s.loanOffers;
}

function canTakeBankLoan(s, offer) {
    if (!s || !offer) return { ok: false, reason: 'No offer' };
    const rules = typeof moneyRules === 'function' ? moneyRules() : {};
    if ((s.age || 0) < (rules.loanMinAge || 18)) return { ok: false, reason: `Loans open at ${rules.loanMinAge || 18}` };
    if (s.bankLoan && s.bankLoan.remaining > 0) return { ok: false, reason: 'One bank loan at a time' };
    if (s.bankruptUsed && (s.brokeYears || 0) > 0) return { ok: false, reason: 'The bank will not lend right now' };
    if ((s.creditScore || 0) < 400) return { ok: false, reason: 'Credit is too low' };
    const income = (s.salary || 0) + (s.lastPay || 0);
    const purse = (s.cash || 0) + (s.savings || 0);
    if (!s.isEmployed && purse < offer.amount * 0.25 && income <= 0) {
        return { ok: false, reason: 'Need a job or savings' };
    }
    return { ok: true, reason: '' };
}

function takeBankLoan(offerId, s = state) {
    if (typeof ensureMoneyState === 'function') ensureMoneyState(s);
    ensureBankState(s);
    const offer = (s.loanOffers || []).find(row => row.id === offerId);
    const check = canTakeBankLoan(s, offer);
    if (!check.ok) return false;
    s.cash = (s.cash || 0) + offer.amount;
    s.bankLoan = {
        remaining: offer.amount,
        principal: offer.amount,
        payment: offer.payment,
        rate: offer.rate,
        yearsLeft: offer.years
    };
    s.missedLoanYears = 0;
    s.creditScore = Math.min(850, (s.creditScore || 500) + 5);
    if (typeof addLog === 'function') addLog(`Took a bank loan of ${fmtMoney(offer.amount)} at ${Math.round(offer.rate * 100)}% for ${offer.years} years.`);
    return true;
}

function payBankLoan(amount, s = state) {
    ensureBankState(s);
    if (!s.bankLoan || !(s.bankLoan.remaining > 0)) return false;
    const n = Math.max(0, Math.min(s.cash || 0, s.bankLoan.remaining, Math.round(amount || 0)));
    if (!n) return false;
    s.cash -= n;
    s.bankLoan.remaining -= n;
    if (s.bankLoan.remaining <= 0) {
        s.bankLoan = null;
        s.missedLoanYears = 0;
        s.creditScore = Math.min(850, (s.creditScore || 500) + 15);
        if (typeof addLog === 'function') addLog('The bank loan is paid off.');
    } else if (typeof addLog === 'function') {
        addLog(`Paid ${fmtMoney(n)} on the bank loan.`);
    }
    return true;
}

function bankLoanPayment(s = state) {
    return s && s.bankLoan && s.bankLoan.remaining > 0 ? (s.bankLoan.payment || 0) : 0;
}

function seizeForLoan(s) {
    if (typeof ensureHomeState === 'function') ensureHomeState(s);
    const props = (s.properties || []).slice().sort((a, b) => (a.value || 0) - (b.value || 0));
    if (props.length) {
        const taken = props[0];
        if (typeof removeProperty === 'function') removeProperty(taken.id, s, 'The bank took');
        s.creditScore = Math.max(300, (s.creditScore || 500) - 40);
        if (typeof addLog === 'function') addLog(`The bank seized ${taken.address || 'a property'} after missed loan payments.`);
        return;
    }
    const leftover = s.bankLoan ? s.bankLoan.remaining : 0;
    s.debt = (s.debt || 0) + leftover;
    s.bankLoan = null;
    s.creditScore = 300;
    if (typeof addLog === 'function') addLog(`Missed loan payments went to court. ${fmtMoney(leftover)} became debt.`);
}

function stepBankLoan(s = state) {
    ensureBankState(s);
    if (!s.bankLoan || !(s.bankLoan.remaining > 0)) return;
    const due = Math.min(s.bankLoan.remaining + Math.round(s.bankLoan.remaining * (s.bankLoan.rate || 0)), s.bankLoan.payment || 0);
    const short = typeof payBill === 'function' ? payBill(s, due, 'Bank loan') : 0;
    if (short > 0) {
        s.missedLoanYears = (s.missedLoanYears || 0) + 1;
        s.creditScore = Math.max(300, (s.creditScore || 500) - 25);
        if (typeof writeStress === 'function') writeStress(6, s);
        if (s.missedLoanYears >= 2) seizeForLoan(s);
        return;
    }
    s.missedLoanYears = 0;
    s.creditScore = Math.min(850, (s.creditScore || 500) + 8);
    if (typeof amortize === 'function') amortize(s.bankLoan);
    if (!s.bankLoan || s.bankLoan.remaining <= 0 || (s.bankLoan.yearsLeft || 0) <= 0) {
        if (s.bankLoan && s.bankLoan.remaining > 0 && typeof payBill === 'function') {
            payBill(s, s.bankLoan.remaining, 'Bank loan balance');
        }
        s.bankLoan = null;
        s.creditScore = Math.min(850, (s.creditScore || 500) + 15);
        if (typeof addLog === 'function') addLog('The bank loan is paid off.');
    }
}
