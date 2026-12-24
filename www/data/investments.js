const INVESTMENTS_FALLBACK = {
    index: {
        USA: { name: 'S&P 500 fund', exchange: 'NYSE / Nasdaq', mean: 0.072, vol: 0.15, startPrice: 100 },
        India: { name: 'Nifty 50 fund', exchange: 'NSE / BSE', mean: 0.085, vol: 0.18, startPrice: 100 },
        UK: { name: 'FTSE 100 fund', exchange: 'LSE', mean: 0.062, vol: 0.14, startPrice: 100 },
        Dubai: { name: 'DFM general fund', exchange: 'DFM', mean: 0.070, vol: 0.20, startPrice: 100 },
        Canada: { name: 'TSX Composite fund', exchange: 'TSX', mean: 0.065, vol: 0.15, startPrice: 100 },
        Germany: { name: 'DAX fund', exchange: 'Xetra', mean: 0.064, vol: 0.16, startPrice: 100 },
        Japan: { name: 'Nikkei 225 fund', exchange: 'TSE', mean: 0.055, vol: 0.16, startPrice: 100 },
        Australia: { name: 'ASX 200 fund', exchange: 'ASX', mean: 0.068, vol: 0.15, startPrice: 100 }
    },
    bondRate: { USA: 0.038, India: 0.068, UK: 0.036, Dubai: 0.040, Canada: 0.034, Germany: 0.026, Japan: 0.012, Australia: 0.038 },
    bondName: { USA: 'Treasury bond', India: 'G-Sec', UK: 'Gilt', Dubai: 'Government sukuk', Canada: 'Canada bond', Germany: 'Bund', Japan: 'JGB', Australia: 'Commonwealth bond' },
    bondStartPrice: 100,
    gold: { name: 'Gold', mean: 0.045, vol: 0.14, startPrice: 80 },
    crypto: { name: 'Crypto', mean: 0.10, vol: 0.55 },
    cryptos: [
        { id: 'btc', name: 'Bitcoin', ticker: 'BTC', startPrice: 42000, mean: 0.12, vol: 0.55 },
        { id: 'eth', name: 'Ether', ticker: 'ETH', startPrice: 2400, mean: 0.10, vol: 0.62 },
        { id: 'doge', name: 'Doge', ticker: 'DOGE', startPrice: 0.12, mean: 0.04, vol: 0.90 }
    ],
    penny: [
        { id: 'zinc', name: 'Zinc Ridge', ticker: 'ZNRG', startPrice: 1.40, mean: 0.02, vol: 0.70 },
        { id: 'nova', name: 'Nova Leaf', ticker: 'NOVA', startPrice: 0.85, mean: 0.00, vol: 0.80 },
        { id: 'kite', name: 'Kite Bio', ticker: 'KITE', startPrice: 2.10, mean: 0.04, vol: 0.75 }
    ],
    advisorMinUSD: 150000,
    advisorFee: 0.01,
    historyYears: 80,
    liquidityUSD: { fund: 8000000, bond: 8000000, gold: 4000000, stock: 1500000, penny: 25000, crypto: 120000 },
    pennyGraduatePrice: 8,
    pennyCollapseShare: 0.15,
    stocks: {
        USA: [{ id: 'aapl', name: 'Apple', ticker: 'AAPL', startPrice: 180 }, { id: 'msft', name: 'Microsoft', ticker: 'MSFT', startPrice: 380 }, { id: 'amzn', name: 'Amazon', ticker: 'AMZN', startPrice: 170 }, { id: 'jpm', name: 'JPMorgan', ticker: 'JPM', startPrice: 190 }],
        India: [{ id: 'reliance', name: 'Reliance', ticker: 'RELIANCE', startPrice: 28 }, { id: 'tcs', name: 'TCS', ticker: 'TCS', startPrice: 42 }, { id: 'hdfcbank', name: 'HDFC Bank', ticker: 'HDFCBANK', startPrice: 20 }, { id: 'infy', name: 'Infosys', ticker: 'INFY', startPrice: 18 }],
        UK: [{ id: 'hsba', name: 'HSBC', ticker: 'HSBA', startPrice: 8 }, { id: 'ulvr', name: 'Unilever', ticker: 'ULVR', startPrice: 48 }, { id: 'bp', name: 'BP', ticker: 'BP', startPrice: 6 }, { id: 'azn', name: 'AstraZeneca', ticker: 'AZN', startPrice: 130 }],
        Dubai: [{ id: 'emaar', name: 'Emaar', ticker: 'EMAAR', startPrice: 2.4 }, { id: 'emiratesnbd', name: 'Emirates NBD', ticker: 'EMIRATESNBD', startPrice: 5.1 }, { id: 'du', name: 'du', ticker: 'DU', startPrice: 1.8 }, { id: 'dewa', name: 'DEWA', ticker: 'DEWA', startPrice: 2.6 }],
        Canada: [{ id: 'ry', name: 'RBC', ticker: 'RY', startPrice: 95 }, { id: 'shop', name: 'Shopify', ticker: 'SHOP', startPrice: 110 }, { id: 'enb', name: 'Enbridge', ticker: 'ENB', startPrice: 38 }, { id: 'td', name: 'TD', ticker: 'TD', startPrice: 58 }],
        Germany: [{ id: 'sap', name: 'SAP', ticker: 'SAP', startPrice: 180 }, { id: 'sie', name: 'Siemens', ticker: 'SIE', startPrice: 170 }, { id: 'alv', name: 'Allianz', ticker: 'ALV', startPrice: 260 }, { id: 'dte', name: 'Deutsche Telekom', ticker: 'DTE', startPrice: 24 }],
        Japan: [{ id: '7203', name: 'Toyota', ticker: '7203', startPrice: 22 }, { id: '6758', name: 'Sony', ticker: '6758', startPrice: 18 }, { id: '9984', name: 'SoftBank', ticker: '9984', startPrice: 55 }, { id: '8306', name: 'Mitsubishi UFJ', ticker: '8306', startPrice: 10 }],
        Australia: [{ id: 'bhp', name: 'BHP', ticker: 'BHP', startPrice: 42 }, { id: 'csl', name: 'CSL', ticker: 'CSL', startPrice: 180 }, { id: 'cba', name: 'Commonwealth Bank', ticker: 'CBA', startPrice: 95 }, { id: 'wes', name: 'Wesfarmers', ticker: 'WES', startPrice: 48 }]
    }
};

let activeInvestments = INVESTMENTS_FALLBACK;

function getInvestments() {
    return activeInvestments;
}

async function loadInvestments() {
    if (typeof fetch !== 'function' || (location.protocol && !location.protocol.startsWith('http'))) return activeInvestments;
    try {
        const resp = await fetch('content/investments.json', { cache: 'no-store' });
        if (!resp.ok) return activeInvestments;
        const json = await resp.json();
        if (json && json.index && json.stocks) activeInvestments = json;
    } catch (_) {}
    return activeInvestments;
}
