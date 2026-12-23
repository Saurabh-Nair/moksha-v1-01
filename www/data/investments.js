const INVESTMENTS_FALLBACK = {
    index: {
        USA: { name: 'S&P 500 fund', exchange: 'NYSE / Nasdaq', mean: 0.072, vol: 0.15 },
        India: { name: 'Nifty 50 fund', exchange: 'NSE / BSE', mean: 0.085, vol: 0.18 },
        UK: { name: 'FTSE 100 fund', exchange: 'LSE', mean: 0.062, vol: 0.14 },
        Dubai: { name: 'DFM general fund', exchange: 'DFM', mean: 0.070, vol: 0.20 },
        Canada: { name: 'TSX Composite fund', exchange: 'TSX', mean: 0.065, vol: 0.15 },
        Germany: { name: 'DAX fund', exchange: 'Xetra', mean: 0.064, vol: 0.16 },
        Japan: { name: 'Nikkei 225 fund', exchange: 'TSE', mean: 0.055, vol: 0.16 },
        Australia: { name: 'ASX 200 fund', exchange: 'ASX', mean: 0.068, vol: 0.15 }
    },
    bondRate: { USA: 0.038, India: 0.068, UK: 0.036, Dubai: 0.040, Canada: 0.034, Germany: 0.026, Japan: 0.012, Australia: 0.038 },
    bondName: { USA: 'Treasury bond', India: 'G-Sec', UK: 'Gilt', Dubai: 'Government sukuk', Canada: 'Canada bond', Germany: 'Bund', Japan: 'JGB', Australia: 'Commonwealth bond' },
    gold: { name: 'Gold', mean: 0.045, vol: 0.14 },
    crypto: { name: 'Crypto', mean: 0.10, vol: 0.55 },
    stocks: {
        USA: [{ id: 'aapl', name: 'Apple', ticker: 'AAPL' }, { id: 'msft', name: 'Microsoft', ticker: 'MSFT' }, { id: 'amzn', name: 'Amazon', ticker: 'AMZN' }, { id: 'jpm', name: 'JPMorgan', ticker: 'JPM' }],
        India: [{ id: 'reliance', name: 'Reliance', ticker: 'RELIANCE' }, { id: 'tcs', name: 'TCS', ticker: 'TCS' }, { id: 'hdfcbank', name: 'HDFC Bank', ticker: 'HDFCBANK' }, { id: 'infy', name: 'Infosys', ticker: 'INFY' }],
        UK: [{ id: 'hsba', name: 'HSBC', ticker: 'HSBA' }, { id: 'ulvr', name: 'Unilever', ticker: 'ULVR' }, { id: 'bp', name: 'BP', ticker: 'BP' }, { id: 'azn', name: 'AstraZeneca', ticker: 'AZN' }],
        Dubai: [{ id: 'emaar', name: 'Emaar', ticker: 'EMAAR' }, { id: 'emiratesnbd', name: 'Emirates NBD', ticker: 'EMIRATESNBD' }, { id: 'du', name: 'du', ticker: 'DU' }, { id: 'dewa', name: 'DEWA', ticker: 'DEWA' }],
        Canada: [{ id: 'ry', name: 'RBC', ticker: 'RY' }, { id: 'shop', name: 'Shopify', ticker: 'SHOP' }, { id: 'enb', name: 'Enbridge', ticker: 'ENB' }, { id: 'td', name: 'TD', ticker: 'TD' }],
        Germany: [{ id: 'sap', name: 'SAP', ticker: 'SAP' }, { id: 'sie', name: 'Siemens', ticker: 'SIE' }, { id: 'alv', name: 'Allianz', ticker: 'ALV' }, { id: 'dte', name: 'Deutsche Telekom', ticker: 'DTE' }],
        Japan: [{ id: '7203', name: 'Toyota', ticker: '7203' }, { id: '6758', name: 'Sony', ticker: '6758' }, { id: '9984', name: 'SoftBank', ticker: '9984' }, { id: '8306', name: 'Mitsubishi UFJ', ticker: '8306' }],
        Australia: [{ id: 'bhp', name: 'BHP', ticker: 'BHP' }, { id: 'csl', name: 'CSL', ticker: 'CSL' }, { id: 'cba', name: 'Commonwealth Bank', ticker: 'CBA' }, { id: 'wes', name: 'Wesfarmers', ticker: 'WES' }]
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
