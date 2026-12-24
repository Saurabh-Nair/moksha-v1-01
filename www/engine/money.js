// Wallet, Bank, Invest, and Homes. Prices live in economics.json and investments.json.
// The year door calls stepMoneyYear. UI never wraps ageUpFullYear.
// Inflation stays off. Prices, wages, and tax brackets stay still.

function moneyRules() {
    return typeof getEconomics === 'function' ? getEconomics() : {};
}

function bankOpen(s = state) {
    return (s.age || 0) >= (moneyRules().bankMinAge || 16);
}

function investOpen(s = state) {
    return (s.age || 0) >= (moneyRules().investMinAge || 18);
}

function homesOpen(s = state) {
    return (s.age || 0) >= (moneyRules().homesMinAge || 18);
}

function starterPay(s = state) {
    return typeof localWage === 'function' ? localWage(26000, s) : 26000;
}

function ensureMoneyState(s = state) {
    if (!s) return s;
    if (typeof s.lifestyle !== 'string') s.lifestyle = s.housingLifestyle || 'modest';
    if (typeof s.savings !== 'number') s.savings = 0;
    if (typeof s.deposit !== 'number') s.deposit = 0;
    if (typeof s.depositYearsLeft !== 'number') s.depositYearsLeft = 0;
    if (typeof s.autoSaveShare !== 'number') s.autoSaveShare = 0;
    if (typeof s.autoSaveSet !== 'boolean') s.autoSaveSet = false;
    if (!s.investments || typeof s.investments !== 'object') s.investments = {};
    if (typeof s.teenJob !== 'boolean') s.teenJob = false;
    if (typeof s.retired !== 'boolean') s.retired = false;
    if (typeof s.yearsWorked !== 'number') {
        s.yearsWorked = s.isEmployed ? Math.max(0, (s.age || 0) - 18) : 0;
    }
    if (typeof s.lastPay !== 'number') s.lastPay = s.salary || 0;
    if (typeof s.missedRentYears !== 'number') s.missedRentYears = 0;
    if (typeof s.bankruptUsed !== 'boolean') s.bankruptUsed = false;
    if (typeof s.brokeYears !== 'number') s.brokeYears = 0;
    if (!s.studentLoan || typeof s.studentLoan !== 'object') s.studentLoan = null;
    if (!s.mortgage || typeof s.mortgage !== 'object') s.mortgage = null;
    if (typeof s.collegeFunded !== 'string') s.collegeFunded = null;
    if (typeof s.collegePaidAge !== 'number') s.collegePaidAge = null;
    if (s.housingType === 'rent' && !s.housingUnit) s.housingUnit = '1b1b';
    if (s.housingType === 'owned' && !s.housingUnit) s.housingUnit = 'sfh';
    if ((s.cash || 0) < 0) s.cash = 0;
    if ((s.deposit || 0) > 0) {
        s.savings = (s.savings || 0) + s.deposit;
        s.deposit = 0;
        s.depositYearsLeft = 0;
    }
    if (typeof ensureBankState === 'function') ensureBankState(s);
    if (typeof ensureInvestState === 'function') ensureInvestState(s);
    if (typeof ensureHomeState === 'function') ensureHomeState(s);
    return s;
}

function bankProduct(s = state) {
    const table = moneyRules().bankProducts || {};
    return table[s.country || 'USA'] || table.USA || { liquidName: 'Savings', liquidRate: 0.02, lockedName: 'Deposit', lockedRate: 0.03 };
}

function checkingName(s = state) {
    if (!bankOpen(s)) return 'Cash';
    return moneyRules().checkingName || 'Checking';
}

function spendableCash(s = state) {
    return (s.cash || 0) + (bankOpen(s) ? (s.savings || 0) : 0);
}

function collegeYearCost(s = state) {
    const courses = typeof SPECIALIZED_COURSES !== 'undefined' ? SPECIALIZED_COURSES : [];
    const course = courses.find(row => row.id === s.schoolTier || row.name === s.courseName);
    const usd = course ? (course.tuitionUSD || 7000) : 7000;
    return typeof localWage === 'function' ? localWage(usd, s) : usd;
}

function ownedAssetBills(s = state) {
    if (typeof getAssetsCatalog !== 'function' || typeof assetQuote !== 'function') return 0;
    const items = getAssetsCatalog().items || [];
    return (s.assets || []).reduce((sum, entry) => {
        if (!entry || !entry.id || entry.id === 'home') return sum;
        const item = items.find(row => row.id === entry.id);
        const bill = item ? assetQuote(item, s).bill : (entry.annualBill || 0);
        return sum + Math.max(0, bill);
    }, 0);
}

function payBill(s, amount, label) {
    const bill = Math.max(0, Math.round(amount || 0));
    if (bill <= 0) return 0;
    const purseName = typeof checkingName === 'function' ? checkingName(s) : 'Cash';
    if ((s.cash || 0) >= bill) {
        s.cash -= bill;
        if (typeof addLog === 'function') addLog(`${label} came to ${fmtMoney(bill)}.`);
        return 0;
    }
    let short = bill - (s.cash || 0);
    s.cash = 0;
    if (bankOpen(s) && (s.savings || 0) > 0) {
        const fromSave = Math.min(s.savings, short);
        s.savings -= fromSave;
        short -= fromSave;
        if (fromSave > 0 && typeof addLog === 'function') addLog(`${label} drew ${fmtMoney(fromSave)} from savings because ${purseName} was short.`);
        if (short <= 0) return 0;
    }
    if (s.housingType === 'shelter') {
        if (typeof addLog === 'function') addLog(`Shelter could not cover ${fmtMoney(bill)} for ${label}.`);
        if (typeof modStat === 'function') {
            modStat('happy', moneyRules().shortfallHappy ?? -6, { silentToast: true, bypassCap: true });
        }
        if (typeof writeStress === 'function') writeStress(5, s);
        return short;
    }
    s.debt = (s.debt || 0) + short;
    s._missedBillYear = s.age;
    if (typeof addLog === 'function') addLog(`Could not cover ${fmtMoney(bill)} for ${label}. ${fmtMoney(short)} became debt.`);
    return short;
}

function loanPayment(principal, rate, years) {
    if (!(principal > 0) || !(years > 0)) return 0;
    if (!rate) return Math.round(principal / years);
    return Math.round(principal * (rate * Math.pow(1 + rate, years)) / (Math.pow(1 + rate, years) - 1));
}

function stayHomeBoard(s = state) {
    return Math.round(livingYearCost(s, 'modest') * (moneyRules().stayHomeShare ?? 0.45));
}

function yearQuote(s = state, unit, lifestyle) {
    ensureMoneyState(s);
    const econ = moneyRules();
    const age = s.age || 0;
    const life = lifestyle || s.lifestyle || 'modest';
    const kind = unit || s.housingUnit || '1b1b';
    const salary = s.retired ? 0 : (s.salary || 0);
    const teen = (!s.isEmployed && s.teenJob && age >= (econ.teenJobMinAge || 16) && age < 18)
        ? Math.round(starterPay(s) * (econ.teenJobShare || 0.28))
        : 0;
    const pension = pensionPay(s);
    const income = salary + teen + pension;
    const tax = income > 0 && typeof incomeTaxBill === 'function' ? incomeTaxBill(s.country, s.city, income).total : 0;
    let rent = 0;
    let living = 0;
    let mort = 0;
    let upkeep = 0;
    let tuition = 0;
    let rentIn = 0;
    if (age >= (econ.adultAge || 18)) {
        if (s.schoolStage === 'higher_ed' && !s.movedOut) {
            living = 0;
        } else if (!s.movedOut || s.housingType === 'parents') {
            living = stayHomeBoard(s);
        } else if (s.housingType === 'shelter') {
            living = Math.round(livingYearCost(s, 'basic') * (econ.shelterLivingShare ?? 0.35));
        } else {
            living = livingYearCost(s, life);
            if (s.housingType === 'rent') rent = monthlyRent(s, kind) * 12;
        }
        if (typeof propertyYearBills === 'function') {
            const bills = propertyYearBills(s);
            upkeep = bills.upkeep;
            mort = bills.mort;
            rentIn = bills.rentIn;
        } else if (s.housingType === 'owned') {
            const price = s.homeValue || homePriceFor(s, kind);
            upkeep = Math.round(price * (econ.homeUpkeepShare || 0.01));
            if (s.mortgage && s.mortgage.remaining > 0) mort = s.mortgage.payment || 0;
        }
        if (s.schoolStage === 'higher_ed' && s.collegeFunded !== 'loan' && s.collegePaidAge != null && age > s.collegePaidAge) {
            tuition = collegeYearCost(s);
        }
    }
    const student = s.studentLoan && s.studentLoan.remaining > 0 && s.schoolStage !== 'higher_ed' ? (s.studentLoan.payment || 0) : 0;
    const things = ownedAssetBills(s);
    const bankLoan = typeof bankLoanPayment === 'function' ? bankLoanPayment(s) : 0;
    const advisor = typeof advisorYearFee === 'function' ? advisorYearFee(s) : 0;
    return {
        income, tax, rent, living, mort, upkeep, student, tuition, things, rentIn, bankLoan, advisor,
        leftover: income + rentIn - tax - rent - living - mort - upkeep - student - tuition - things - bankLoan - advisor
    };
}

function canSignRent(s, unit, lifestyle) {
    const deposit = rentDeposit(s, unit);
    const quote = yearQuote(Object.assign({}, s, { movedOut: true, housingType: 'rent', housingUnit: unit }), unit, lifestyle || s.lifestyle);
    return { ok: (s.cash || 0) >= deposit && quote.leftover > 0, deposit, leftover: quote.leftover, quote };
}

function canBuyHome(s, kind, lifestyle) {
    if (typeof ensureHomeState === 'function') ensureHomeState(s);
    const listing = (s.homeListings || []).find(row => row.kind === kind) || {
        id: `kind_${kind}`,
        kind,
        price: homePriceFor(s, kind),
        condition: 75,
        address: `${s.city} ${kind}`,
        haunted: 0
    };
    if (typeof canBuyListing === 'function') {
        const check = canBuyListing(s, listing, { cash: false, live: true });
        return { ok: check.ok, price: listing.price, down: check.mort ? check.mort.down : 0, payment: check.mort ? check.mort.payment : 0, leftover: check.leftover, quote: null, listing };
    }
    const price = homePriceFor(s, kind);
    const stand = typeof mortgageStanding === 'function' ? mortgageStanding(s) : { minDownShare: moneyRules().downPaymentShare || 0.2 };
    const down = Math.round(price * (stand.minDownShare != null ? stand.minDownShare : 0.2));
    const rate = stand.rate || (moneyRules().mortgageRate || {})[s.country || 'USA'] || 0.065;
    const years = moneyRules().mortgageYears || 25;
    const payment = loanPayment(price - down, rate, years);
    const fake = Object.assign({}, s, {
        movedOut: true,
        housingType: 'owned',
        housingUnit: kind,
        homeValue: price,
        mortgage: { remaining: price - down, payment, rate, yearsLeft: years }
    });
    const quote = yearQuote(fake, kind, lifestyle || s.lifestyle);
    const purse = (s.cash || 0) + (s.savings || 0);
    return { ok: purse >= down && quote.leftover > 0, price, down, payment, leftover: quote.leftover, quote };
}

function signRent(unit, s = state) {
    ensureMoneyState(s);
    if (!homesOpen(s)) return false;
    const check = canSignRent(s, unit, s.lifestyle);
    if (!check.ok) return false;
    s.cash -= check.deposit;
    s.movedOut = true;
    s.housingType = 'rent';
    s.housingUnit = unit;
    s.missedRentYears = 0;
    const label = (moneyRules().unitLabel || {})[unit] || unit;
    if (typeof addLog === 'function') addLog(`Signed a ${label} in ${s.city}. Deposit ${fmtMoney(check.deposit)}.`);
    return true;
}

function buyHome(kind, s = state) {
    ensureMoneyState(s);
    if (!homesOpen(s)) return false;
    if (typeof refreshHomeListings === 'function' && !(s.homeListings || []).some(row => row.kind === kind)) refreshHomeListings(s);
    const listing = (s.homeListings || []).find(row => row.kind === kind);
    if (listing && typeof buyListing === 'function') return buyListing(listing.id, { cash: false, live: true }, s);
    return false;
}

function stayShelter(s = state) {
    s.movedOut = true;
    s.housingType = 'shelter';
    s.housingUnit = null;
    s.livePropertyId = null;
    if (!(s.properties || []).length) s.mortgage = null;
    if (typeof addLog === 'function') addLog('Moved into a free community shelter.');
}

function moveBackHome(s = state) {
    if ((s.age || 0) >= 28 && s.movedOut) return false;
    s.movedOut = false;
    s.housingType = 'parents';
    s.housingUnit = null;
    s.livePropertyId = null;
    if (typeof addLog === 'function') addLog('Moved back in with your parents.');
    return true;
}

function setLifestyle(name, s = state) {
    const order = moneyRules().lifestyleOrder || [];
    if (order.indexOf(name) < 0) return false;
    s.lifestyle = name;
    s.housingLifestyle = name;
    if (typeof addLog === 'function') addLog(`Lifestyle set to ${((moneyRules().lifestyleLabel || {})[name] || name)}.`);
    return true;
}

function moveToSavings(amount, s = state) {
    if (!bankOpen(s)) return false;
    const n = Math.max(0, Math.min(s.cash || 0, Math.round(amount || 0)));
    if (!n) return false;
    s.cash -= n;
    s.savings = (s.savings || 0) + n;
    return true;
}

function moveFromSavings(amount, s = state) {
    const n = Math.max(0, Math.min(s.savings || 0, Math.round(amount || 0)));
    if (!n) return false;
    s.savings -= n;
    s.cash = (s.cash || 0) + n;
    return true;
}

function lockDeposit(amount, s = state) {
    if (!bankOpen(s)) return false;
    const n = Math.max(0, Math.min(s.cash || 0, Math.round(amount || 0)));
    if (!n) return false;
    s.cash -= n;
    s.deposit = (s.deposit || 0) + n;
    s.depositYearsLeft = 1;
    return true;
}

function payDownDebt(amount, s = state) {
    const n = Math.max(0, Math.min(s.cash || 0, s.debt || 0, Math.round(amount || 0)));
    if (!n) return false;
    s.cash -= n;
    s.debt -= n;
    if (typeof addLog === 'function') addLog(`Paid ${fmtMoney(n)} toward debt.`);
    return true;
}

function payExtraMortgage(amount, s = state) {
    if (typeof liveProperty === 'function') {
        const live = liveProperty(s);
        if (live && typeof payExtraOnProperty === 'function') return payExtraOnProperty(live.id, amount, s);
    }
    if (!s.mortgage || !(s.mortgage.remaining > 0)) return false;
    const n = Math.max(0, Math.min(s.cash || 0, s.mortgage.remaining, Math.round(amount || 0)));
    if (!n) return false;
    s.cash -= n;
    s.mortgage.remaining -= n;
    if (s.mortgage.remaining <= 0) {
        s.mortgage.remaining = 0;
        if (typeof addLog === 'function') addLog('The mortgage is paid off.');
    } else if (typeof addLog === 'function') {
        addLog(`Paid ${fmtMoney(n)} extra on the mortgage.`);
    }
    return true;
}

function setTeenJob(on, s = state) {
    const age = s.age || 0;
    if (age < (moneyRules().teenJobMinAge || 16) || age >= 18) return false;
    s.teenJob = !!on;
    if (typeof addLog === 'function') addLog(s.teenJob ? 'Took a teen job. Pay lands on the next birthday.' : 'Left the teen job.');
    return true;
}

function retireNow(s = state) {
    if ((s.age || 0) < (moneyRules().pensionAge || 65)) return false;
    s.retired = true;
    s.isEmployed = false;
    if (s.salary) s.lastPay = s.salary;
    s.salary = 0;
    s.jobTitle = 'Retired';
    if (typeof addLog === 'function') addLog('Retired. Pension starts if the work years are there.');
    return true;
}

function pensionPay(s = state) {
    const econ = moneyRules();
    if ((s.age || 0) < (econ.pensionAge || 65)) return 0;
    if (!s.retired && s.isEmployed) return 0;
    if ((s.yearsWorked || 0) < (econ.pensionYears || 20)) return 0;
    return Math.round((s.lastPay || 0) * (econ.pensionShare || 0.4));
}

function startStudentLoan(total, s = state) {
    const rate = moneyRules().studentRate || 0.05;
    const years = moneyRules().studentYears || 10;
    const amount = Math.round(total || 0);
    if (amount <= 0) {
        s.studentLoan = null;
        return;
    }
    const existing = s.studentLoan && s.studentLoan.remaining ? s.studentLoan.remaining : 0;
    const next = existing + amount;
    s.studentLoan = { remaining: next, payment: loanPayment(next, rate, years), rate, yearsLeft: years };
}

function marketShock(mean, vol, floor, cap) {
    const u = Math.random() || 0.0001;
    const v = Math.random() || 0.0001;
    const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    return Math.max(floor, Math.min(cap, mean + z * vol));
}

function buyInvestment(key, amount, s = state) {
    if (typeof maxBuyUnits === 'function' && typeof buyUnits === 'function') {
        const px = typeof marketPrice === 'function' ? marketPrice(s, key) : 0;
        if (!(px > 0)) return false;
        const units = Math.min(maxBuyUnits(key, s), (amount || 0) / px);
        return buyUnits(key, units, s);
    }
    return false;
}

function sellInvestment(key, s = state) {
    if (typeof holdingUnits === 'function' && typeof sellUnits === 'function') {
        return sellUnits(key, holdingUnits(s, key), s);
    }
    return false;
}

function amortize(loan) {
    if (!loan || !(loan.remaining > 0)) return;
    const interest = Math.round(loan.remaining * (loan.rate || 0));
    const prin = Math.max(0, (loan.payment || 0) - interest);
    loan.remaining = Math.max(0, loan.remaining - prin);
    loan.yearsLeft = Math.max(0, (loan.yearsLeft || 1) - 1);
    if (loan.remaining <= 0) loan.remaining = 0;
}

function capDebt(s = state) {
    const starter = starterPay(s);
    const cap = Math.max(starter, s.salary || 0, s.lastPay || 0) * (moneyRules().debtCapYears || 2);
    if ((s.debt || 0) > cap) s.debt = cap;
    if ((s.cash || 0) <= 0 && (s.age || 0) >= 18) s.brokeYears = (s.brokeYears || 0) + 1;
    else s.brokeYears = 0;
    if (!s.bankruptUsed && s.brokeYears >= 2 && (s.debt || 0) > starter) {
        s.debt = 0;
        s.bankruptUsed = true;
        if (typeof addLog === 'function') addLog('The bank wrote off the unpaid debt. You cannot do that again.');
        if (typeof nudgeCharacter === 'function') nudgeCharacter('notoriety', 4);
    }
}

function takeIncome(s, amount, label) {
    const pay = Math.max(0, Math.round(amount || 0));
    if (pay <= 0) return;
    s.cash = (s.cash || 0) + pay;
    if (typeof addLog === 'function') addLog(`${label} ${fmtMoney(pay)}.`);
    const tax = typeof incomeTaxBill === 'function' ? incomeTaxBill(s.country, s.city, pay) : { total: 0, country: 0, state: 0, city: 0, stateName: '' };
    if (tax.total > 0) {
        payBill(s, tax.total, 'Tax');
        const parts = [];
        if (tax.country > 0) parts.push(`country ${fmtMoney(tax.country)}`);
        if (tax.state > 0) parts.push(`${tax.stateName || 'state'} ${fmtMoney(tax.state)}`);
        if (tax.city > 0) parts.push(`${s.city} ${fmtMoney(tax.city)}`);
        if ((tax.state > 0 || tax.city > 0) && typeof addLog === 'function') addLog(`Tax split: ${parts.join(', ')}.`);
    }
}

function stepMoneyYear(s = state) {
    ensureMoneyState(s);
    const econ = moneyRules();
    const age = s.age || 0;

    if (s.teenJob && age >= (econ.teenJobMinAge || 16) && age < 18) {
        takeIncome(s, Math.round(starterPay(s) * (econ.teenJobShare || 0.28)), 'Teen job paid');
    }

    if (s.isEmployed && s.salary > 0 && !s.retired) {
        s.yearsWorked = (s.yearsWorked || 0) + 1;
        s.lastPay = s.salary;
        takeIncome(s, s.salary, `Earned annual salary as ${s.jobTitle || 'Employee'}:`);
    } else {
        const pension = pensionPay(s);
        if (pension > 0) takeIncome(s, pension, 'Pension paid');
    }

    if (age >= (econ.adultAge || 18)) {
        const quote = yearQuote(s);
        if (quote.tuition > 0) {
            if ((s.cash || 0) >= quote.tuition) {
                payBill(s, quote.tuition, 'College tuition');
            } else {
                const short = quote.tuition - (s.cash || 0);
                s.cash = 0;
                startStudentLoan(short, s);
                if (typeof addLog === 'function') addLog(`College tuition shortfall of ${fmtMoney(short)} went on the student loan.`);
            }
        }
        if (quote.living > 0) payBill(s, quote.living, s.housingType === 'shelter' ? 'Shelter living' : (!s.movedOut ? 'Board at home' : 'Living costs'));
        if (s.movedOut && s.housingType === 'rent' && quote.rent > 0) {
            const short = payBill(s, quote.rent, 'Rent');
            if (short > 0) {
                s.missedRentYears = (s.missedRentYears || 0) + 1;
                if (s.missedRentYears >= 3) {
                    stayShelter(s);
                    if (typeof modStat === 'function') modStat('happy', -4, { silentToast: true, bypassCap: true });
                }
            } else {
                s.missedRentYears = 0;
            }
        } else if (s.housingType === 'shelter') {
            if (typeof modStat === 'function') {
                modStat('happy', -8, { silentToast: true, bypassCap: true });
                modStat('health', -6, { silentToast: true, bypassCap: true });
            }
            if (typeof writeStress === 'function') writeStress(8, s);
            if (typeof writeProfile === 'function') writeProfile('reputation', -4, s);
            if (typeof addLog === 'function') addLog('Spent the year at a community shelter.');
        }
        if (quote.student > 0) {
            payBill(s, quote.student, 'Student loan');
            amortize(s.studentLoan);
        }
        if (typeof stepProperties === 'function') stepProperties(s);
        if (typeof stepBankLoan === 'function') stepBankLoan(s);
    }

    if (typeof chargeOwnedAssets === 'function') chargeOwnedAssets(s);

    if (bankOpen(s)) {
        const prod = bankProduct(s);
        if (s.savings > 0) {
            const gain = Math.round(s.savings * (prod.liquidRate || 0));
            s.savings += gain;
            if (gain > 0 && typeof addLog === 'function') addLog(`${prod.liquidName} paid ${fmtMoney(gain)}.`);
        }
        if (s.deposit > 0) {
            s.depositYearsLeft = Math.max(0, (s.depositYearsLeft || 1) - 1);
            if (s.depositYearsLeft <= 0) {
                const gain = Math.round(s.deposit * (prod.lockedRate || 0));
                s.cash += s.deposit + gain;
                if (typeof addLog === 'function') addLog(`${prod.lockedName} matured: ${fmtMoney(s.deposit + gain)}.`);
                s.deposit = 0;
            }
        }
        if (typeof stepAutoSave === 'function') stepAutoSave(s);
    }

    if (typeof stepInvestments === 'function') stepInvestments(s);
    capDebt(s);
    if ((s.cash || 0) < 0) s.cash = 0;
}

function totalDebt(s = state) {
    ensureMoneyState(s);
    const student = s.studentLoan && s.studentLoan.remaining ? s.studentLoan.remaining : 0;
    const bank = s.bankLoan && s.bankLoan.remaining ? s.bankLoan.remaining : 0;
    const mort = typeof propertyEquity === 'function'
        ? (s.properties || []).reduce((sum, p) => sum + (p.mortgage && p.mortgage.remaining ? p.mortgage.remaining : 0), 0)
        : (s.mortgage && s.mortgage.remaining ? s.mortgage.remaining : 0);
    const loanSum = (s.personalLoans || []).reduce((acc, loan) => {
        if (!loan || loan.status !== 'active') return acc;
        return acc + (loan.remaining || 0);
    }, 0);
    return (s.debt || 0) + student + bank + mort + loanSum;
}

function moneyNetWorth(s = state) {
    ensureMoneyState(s);
    const assetSum = (s.assets || []).reduce((acc, a) => acc + (a && a.id === 'home' ? 0 : (a.value || 0)), 0);
    const homes = typeof propertyEquity === 'function'
        ? (s.properties || []).reduce((sum, p) => sum + (p.value || 0), 0)
        : (s.housingType === 'owned' ? (s.homeValue || 0) : 0);
    const mort = typeof propertyEquity === 'function'
        ? (s.properties || []).reduce((sum, p) => sum + (p.mortgage && p.mortgage.remaining ? p.mortgage.remaining : 0), 0)
        : (s.mortgage && s.mortgage.remaining ? s.mortgage.remaining : 0);
    const student = s.studentLoan && s.studentLoan.remaining ? s.studentLoan.remaining : 0;
    const bank = s.bankLoan && s.bankLoan.remaining ? s.bankLoan.remaining : 0;
    const loanSum = (s.personalLoans || []).reduce((acc, loan) => {
        if (!loan || loan.status !== 'active') return acc;
        return acc + (loan.remaining || 0);
    }, 0);
    const held = typeof holdingValue === 'function' ? holdingValue(s) : 0;
    return (s.cash || 0) + (s.savings || 0) + (s.deposit || 0) + held + assetSum + homes - (s.debt || 0) - loanSum - mort - student - bank;
}
