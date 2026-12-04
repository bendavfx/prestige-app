import { CryptoCoinConfig, FiatCurrencyConfig, InvestmentPlan } from '../types';

export const HERO_IMAGES = {
  investment: '/src/assets/images/hero_investment_vault_1795912346279.jpg',
  banking: '/src/assets/images/hero_digital_banking_1795912346692.jpg',
  trading: '/src/assets/images/hero_crypto_trading_1795912346526.jpg',
};

export const SERVICE_IMAGES = {
  crypto: '/src/assets/images/service_crypto_trading_1795912348072.jpg',
  loans: '/src/assets/images/service_personal_loans_1795912347147.jpg',
  wealth: '/src/assets/images/service_wealth_management_1795912348584.jpg',
};

export const CRYPTO_COINS: CryptoCoinConfig[] = [
  { id: 'btc', symbol: 'BTC', name: 'Bitcoin', network: 'Bitcoin', color: 'bg-orange-500', cgId: 'bitcoin', defaultAddress: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh' },
  { id: 'eth_erc20', symbol: 'ETH', name: 'Ethereum', network: 'ERC20', color: 'bg-indigo-500', cgId: 'ethereum', defaultAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
  { id: 'eth_arbitrum', symbol: 'ETH', name: 'Ethereum', network: 'Arbitrum One', color: 'bg-indigo-600', cgId: 'ethereum', defaultAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
  { id: 'eth_base', symbol: 'ETH', name: 'Ethereum', network: 'Base', color: 'bg-blue-600', cgId: 'ethereum', defaultAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
  { id: 'usdt_erc20', symbol: 'USDT', name: 'Tether', network: 'ERC20', color: 'bg-emerald-500', cgId: 'tether', defaultAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
  { id: 'usdt_trc20', symbol: 'USDT', name: 'Tether', network: 'TRC20', color: 'bg-emerald-600', cgId: 'tether', defaultAddress: 'TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE' },
  { id: 'bnb', symbol: 'BNB', name: 'Binance Coin', network: 'BEP20', color: 'bg-amber-500', cgId: 'binancecoin', defaultAddress: '0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc' },
  { id: 'xrp_bep20', symbol: 'XRP', name: 'Ripple', network: 'BEP20', color: 'bg-sky-500', cgId: 'ripple', defaultAddress: '0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc' },
  { id: 'xrp_ripple', symbol: 'XRP', name: 'Ripple', network: 'Ripple', color: 'bg-sky-600', cgId: 'ripple', defaultAddress: 'rEb8TK3gBgk5auZkwc6sHnwrGVJH8DuaLh' },
  { id: 'sol', symbol: 'SOL', name: 'Solana', network: 'Solana', color: 'bg-violet-500', cgId: 'solana', defaultAddress: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU' },
  { id: 'trx', symbol: 'TRX', name: 'Tron', network: 'TRC20', color: 'bg-rose-500', cgId: 'tron', defaultAddress: 'TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE' },
  { id: 'usdc_erc20', symbol: 'USDC', name: 'USD Coin', network: 'ERC20', color: 'bg-blue-500', cgId: 'usd-coin', defaultAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
  { id: 'usdc_arbitrum', symbol: 'USDC', name: 'USD Coin', network: 'Arbitrum One', color: 'bg-blue-500', cgId: 'usd-coin', defaultAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
  { id: 'usdc_base', symbol: 'USDC', name: 'USD Coin', network: 'Base', color: 'bg-blue-600', cgId: 'usd-coin', defaultAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
  { id: 'pol', symbol: 'POL', name: 'Polygon', network: 'Polygon', color: 'bg-purple-600', cgId: 'polygon', defaultAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
  { id: 'ton', symbol: 'TON', name: 'Toncoin', network: 'TON', color: 'bg-sky-500', cgId: 'toncoin', defaultAddress: 'UQDrY5iulWs_MyWTP9JSBYX3i8J2xW3L9nN4b4T8qJ8x9L2k' },
  { id: 'doge', symbol: 'DOGE', name: 'Dogecoin', network: 'Dogecoin', color: 'bg-yellow-500', cgId: 'dogecoin', defaultAddress: 'DH5yaieqoZN36fDVciNyRueRGvGLR3mr7L' },
  { id: 'xlm', symbol: 'XLM', name: 'Stellar', network: 'Stellar', color: 'bg-slate-600', cgId: 'stellar', defaultAddress: 'GBBM6BKZPEHWYO3E3YKREDPQXMS4VK35YLNU7NFBRI26RAN7GI5POFBB' },
];

export const UNIQUE_CRYPTO_SYMBOLS = ['BTC', 'ETH', 'USDT', 'BNB', 'XRP', 'SOL', 'TRX', 'USDC', 'POL', 'TON', 'DOGE', 'XLM'];

export const FIAT_CURRENCIES: FiatCurrencyConfig[] = [
  { id: 'usd', symbol: 'USD', name: 'US Dollar', symbolChar: '$', rateToUsd: 1, usdValue: 1 },
  { id: 'cad', symbol: 'CAD', name: 'Canadian Dollar', symbolChar: 'CA$', rateToUsd: 1.37, usdValue: 0.73 },
  { id: 'gbp', symbol: 'GBP', name: 'British Pound', symbolChar: '£', rateToUsd: 0.77, usdValue: 1.30 },
  { id: 'eur', symbol: 'EUR', name: 'Euro', symbolChar: '€', rateToUsd: 0.92, usdValue: 1.09 },
  { id: 'kwd', symbol: 'KWD', name: 'Kuwaiti Dinar', symbolChar: 'KD', rateToUsd: 0.307, usdValue: 3.26 },
  { id: 'irr', symbol: 'IRR', name: 'Iranian Rial', symbolChar: 'IRR ', rateToUsd: 42000, usdValue: 0.0000238 },
  { id: 'jpy', symbol: 'JPY', name: 'Japanese Yen', symbolChar: '¥', rateToUsd: 153.8, usdValue: 0.0065 },
  { id: 'cny', symbol: 'CNY', name: 'Chinese Yuan', symbolChar: '¥', rateToUsd: 7.24, usdValue: 0.138 },
  { id: 'pkr', symbol: 'PKR', name: 'Pakistani Rupee', symbolChar: '₨', rateToUsd: 278.5, usdValue: 0.00359 },
  { id: 'aed', symbol: 'AED', name: 'UAE Dirham', symbolChar: 'AED ', rateToUsd: 3.6725, usdValue: 0.2723 },
  { id: 'aud', symbol: 'AUD', name: 'Australian Dollar', symbolChar: 'A$', rateToUsd: 1.53, usdValue: 0.655 },
  { id: 'chf', symbol: 'CHF', name: 'Swiss Franc', symbolChar: 'CHF ', rateToUsd: 0.87, usdValue: 1.145 },
];

export const FIAT_USD_VALUES: Record<string, number> = Object.fromEntries(
  FIAT_CURRENCIES.map((c) => [c.symbol, c.usdValue])
);

export const QUICK_ACTIONS = [
  { id: 'p2p', icon: 'UserCheck', label: 'P2P Transfer', color: 'bg-slate-900 dark:bg-blue-600', path: '/transfer-p2p' },
  { id: 'send', icon: 'ArrowUp', label: 'Send / Wire', color: 'bg-slate-700', path: '/send' },
  { id: 'receive', icon: 'ArrowDown', label: 'Deposit', color: 'bg-slate-700', path: '/deposit' },
  { id: 'cards', icon: 'CreditCard', label: 'Cards', color: 'bg-slate-700', path: '/card' },
  { id: 'vaults', icon: 'PiggyBank', label: 'Vaults', color: 'bg-slate-700', path: '/vaults' },
  { id: 'statement', icon: 'FileText', label: 'Statement', color: 'bg-slate-700', path: '/statements' },
  { id: 'loan', icon: 'Banknote', label: 'Loans', color: 'bg-slate-700', path: '/loan' },
  { id: 'invest', icon: 'TrendingUp', label: 'Invest', color: 'bg-slate-700', path: '/invest' },
  { id: 'swap_cash', icon: 'ArrowLeftRight', label: 'Swap Cash', color: 'bg-slate-700', path: '/swap-cash' },
  { id: 'buy', icon: 'Coins', label: 'Buy Crypto', color: 'bg-slate-700', path: '/buy/btc' },
  { id: 'sell', icon: 'ArrowLeftRight', label: 'Swap Crypto', color: 'bg-slate-700', path: '/swap' },
  { id: 'support', icon: 'Headphones', label: 'Support', color: 'bg-slate-700', path: '/support' },
];

export const INVESTMENT_PLANS: InvestmentPlan[] = [
  { id: 'basic_cash', name: 'Basic Cash', rate: 1.5, period: 'Daily', type: 'daily', duration: '5 Days', durationDays: 5, min: 200, max: 9999, withdrawal: 'Desk-Verified Payout', featured: false },
  { id: 'basic_crypto', name: 'Basic Crypto', rate: 1.5, period: 'Daily', type: 'daily', duration: '10 Days', durationDays: 10, min: 10000, max: 29999, withdrawal: 'Desk-Verified Payout', featured: true },
  { id: 'cash_pro', name: 'Cash Pro', rate: 10, period: 'after 7 Days', type: 'after', duration: '7 Days', durationDays: 7, min: 30000, max: 49999, withdrawal: 'Desk-Verified Payout', featured: false },
  { id: 'crypto_plan', name: 'Crypto Plan', rate: 1.4, period: 'Daily', type: 'daily', duration: '14 Days', durationDays: 14, min: 50000, max: 90999, withdrawal: 'Desk-Verified Payout', featured: false },
];

export const CASH_INVEST_PLANS: InvestmentPlan[] = [
  { id: 'cash_starter', name: 'Basic Cash', rate: 1.5, period: 'Daily', type: 'daily', duration: '5 Days', durationDays: 5, min: 200, max: 9999, withdrawal: 'Desk-Verified Payout', featured: false },
  { id: 'cash_premier', name: 'Cash Premier', rate: 2.2, period: 'Daily', type: 'daily', duration: '10 Days', durationDays: 10, min: 10000, max: 29999, withdrawal: 'Desk-Verified Payout', featured: true },
  { id: 'cash_pro', name: 'Cash Pro', rate: 10, period: 'after 7 Days', type: 'after', duration: '7 Days', durationDays: 7, min: 30000, max: 49999, withdrawal: 'Desk-Verified Payout', featured: false },
  { id: 'cash_institutional', name: 'Private Treasury Mandate', rate: 1.8, period: 'Daily', type: 'daily', duration: '30 Days', durationDays: 30, min: 50000, max: 250000, withdrawal: 'Desk-Verified Payout', featured: false },
];

export const CRYPTO_INVEST_PLANS: InvestmentPlan[] = [
  { id: 'crypto_yield', name: 'Digital Asset Yield I', rate: 1.2, period: 'Daily', type: 'daily', duration: '7 Days', durationDays: 7, min: 0.01, max: 5, withdrawal: 'Desk-Verified Payout', featured: false },
  { id: 'basic_crypto', name: 'Digital Asset Yield II', rate: 1.5, period: 'Daily', type: 'daily', duration: '10 Days', durationDays: 10, min: 0.1, max: 25, withdrawal: 'Desk-Verified Payout', featured: true },
  { id: 'crypto_pro', name: 'Institutional Staking Mandate', rate: 12, period: 'after 14 Days', type: 'after', duration: '14 Days', durationDays: 14, min: 1, max: 100, withdrawal: 'Desk-Verified Payout', featured: false },
];

export const GIFT_CARD_BRANDS = ['Apple / iTunes', 'Amazon', 'Walmart', 'eBay'];

const COUNTRY_CURRENCY_MAP: Record<string, { code: string; rate: number; symbol: string }> = {
  'united states': { code: 'USD', rate: 1, symbol: '$' },
  'united states of america': { code: 'USD', rate: 1, symbol: '$' },
  usa: { code: 'USD', rate: 1, symbol: '$' },
  us: { code: 'USD', rate: 1, symbol: '$' },
  'united kingdom': { code: 'GBP', rate: 0.77, symbol: '£' },
  uk: { code: 'GBP', rate: 0.77, symbol: '£' },
  canada: { code: 'CAD', rate: 1.37, symbol: 'CA$' },
  australia: { code: 'AUD', rate: 1.53, symbol: 'A$' },
  germany: { code: 'EUR', rate: 0.92, symbol: '€' },
  france: { code: 'EUR', rate: 0.92, symbol: '€' },
  italy: { code: 'EUR', rate: 0.92, symbol: '€' },
  spain: { code: 'EUR', rate: 0.92, symbol: '€' },
  switzerland: { code: 'CHF', rate: 0.87, symbol: 'CHF ' },
  'united arab emirates': { code: 'AED', rate: 3.6725, symbol: 'AED ' },
  uae: { code: 'AED', rate: 3.6725, symbol: 'AED ' },
  japan: { code: 'JPY', rate: 153.8, symbol: '¥' },
  china: { code: 'CNY', rate: 7.24, symbol: '¥' },
  pakistan: { code: 'PKR', rate: 278.5, symbol: '₨' },
};

export function getLocalCurrency(country?: string) {
  if (!country) return { code: 'USD', rate: 1, symbol: '$' };
  return COUNTRY_CURRENCY_MAP[country.trim().toLowerCase()] || { code: 'USD', rate: 1, symbol: '$' };
}

export function formatMoney(val: number | undefined | null): string {
  if (val === undefined || val === null || isNaN(val) || val === 0) return '0.00';
  if (val > 0 && val < 0.01) {
    return Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 });
  }
  return Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatBalanceShort(val: number): string {
  if (!val || val === 0) return '0';
  if (val < 0.0001) return parseFloat(val.toFixed(6)).toString();
  return parseFloat(val.toFixed(4)).toString();
}

export function parseDurationDays(duration?: string): number {
  if (!duration) return 0;
  const m = duration.match(/(\d+)/);
  return m ? parseInt(m[1], 10) : 0;
}

function getNyDatePartsClient(utcMs: number) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(utcMs));
  const map: Record<string, number> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = Number(p.value);
  }
  return {
    year: map.year,
    month: map.month,
    day: map.day,
    hour: map.hour === 24 ? 0 : map.hour,
    minute: map.minute,
    second: map.second,
  };
}

function getUsEastern1AmUtcClient(year: number, month: number, day: number): number {
  let candidate = Date.UTC(year, month - 1, day, 6, 0, 0);
  for (let i = 0; i < 3; i++) {
    const ny = getNyDatePartsClient(candidate);
    const targetAsUtc = Date.UTC(year, month - 1, day, 1, 0, 0);
    const nyAsUtc = Date.UTC(ny.year, ny.month - 1, ny.day, ny.hour, ny.minute, ny.second);
    const diffMs = targetAsUtc - nyAsUtc;
    if (diffMs === 0) break;
    candidate += diffMs;
  }
  return candidate;
}

export function generateInvestmentReturns(tx: { id: string; coin: string; amount: number; created_at: string; admin_note?: string }) {
  if (!tx.admin_note) return [];
  let meta: { planName?: string; rate?: string; period?: string; duration?: string } = {};
  try {
    meta = JSON.parse(tx.admin_note);
  } catch {
    return [];
  }
  const startMs = new Date(tx.created_at).getTime();
  const nowMs = Date.now();
  const durationDays = parseDurationDays(meta.duration);
  const rate = parseFloat(meta.rate || '0') || 0;
  const principal = parseFloat(String(tx.amount)) || 0;
  if (!Number.isFinite(startMs) || durationDays <= 0 || rate <= 0 || principal <= 0) return [];

  const nyStart = getNyDatePartsClient(startMs);
  const sameDay1Am = getUsEastern1AmUtcClient(nyStart.year, nyStart.month, nyStart.day);
  const firstDayOffset = startMs < sameDay1Am ? 0 : 1;

  const isAfterPlan = Boolean(meta.period?.toLowerCase().includes('after'));
  const totalAfterReturn = principal * (rate / 100);
  const dailyAfterBase = Number((totalAfterReturn / durationDays).toFixed(8));

  const rows: Array<{ id: string; type: string; coin: string; amount: number; created_at: string; status: string; admin_note: string }> = [];
  for (let i = 1; i <= durationDays; i++) {
    const d = new Date(Date.UTC(nyStart.year, nyStart.month - 1, nyStart.day + firstDayOffset + (i - 1), 12, 0, 0));
    const payoutMs = getUsEastern1AmUtcClient(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
    if (nowMs < payoutMs) break;
    const payoutAmount = isAfterPlan
      ? i === durationDays
        ? Number(Math.max(0, totalAfterReturn - dailyAfterBase * (durationDays - 1)).toFixed(8))
        : dailyAfterBase
      : Number((principal * (rate / 100)).toFixed(8));
    rows.push({
      id: `${tx.id}-day-${i}`,
      type: 'investment_return',
      coin: tx.coin,
      amount: payoutAmount,
      created_at: new Date(payoutMs).toISOString(),
      status: 'successful',
      admin_note: `Day ${i} Return (${meta.planName || 'Plan'})`,
    });
  }
  return rows;
}

export function generateGlobalReviews() {
  const profiles = [
    { name: 'James Holloway', role: 'Managing Partner, Holloway Capital' },
    { name: 'Margaret Chen', role: 'Treasury Director' },
    { name: 'Robert Albright', role: 'Private Wealth Client' },
    { name: 'Jennifer Alvarez', role: 'Cross-Border Operations Lead' },
    { name: 'Michael Lindqvist', role: 'Portfolio Advisor' },
    { name: 'Linda Novak', role: 'Corporate Controller' },
    { name: 'William Thornton', role: 'Real Estate Principal' },
    { name: 'Elizabeth Vance', role: 'Family Office Trustee' },
    { name: 'David Whitmore', role: 'Fixed-Income Investor' },
    { name: 'Sarah Okafor', role: 'Import/Export Director' },
    { name: 'Miguel Santoro', role: 'Commercial Consultant' },
    { name: 'Sofia Lindholm', role: 'Private Equity Associate' },
    { name: 'Mateo Herrera', role: 'Operations VP' },
    { name: 'Valentina Conti', role: 'Wealth Management Client' },
    { name: 'Hiroshi Tanaka', role: 'FX & Treasury Analyst' },
    { name: 'Yuki Watanabe', role: 'Technology Executive' },
    { name: 'Wei Zhang', role: 'Institutional Investor' },
    { name: 'Giuseppe Moretti', role: 'Advisory Partner' },
    { name: 'Chiara Bellini', role: 'Private Client' },
    { name: 'Lukas Weber', role: 'Asset Manager' },
    { name: 'Emma Becker', role: 'Finance Director' },
    { name: 'Hans Richter', role: 'Industrial Holding CFO' },
    { name: 'Greta Hoffman', role: 'Legal Counsel' },
    { name: 'Ahmed Al-Mansoor', role: 'Venture Partner' },
    { name: 'Fatima Darwish', role: 'Private Client' },
    { name: 'Arthur Hawthorne', role: 'Senior Equity Partner' },
  ];
  const countries = [
    { name: 'United States', flag: 'US', lang: 'en' },
    { name: 'United Kingdom', flag: 'UK', lang: 'en' },
    { name: 'Canada', flag: 'CA', lang: 'en' },
    { name: 'Australia', flag: 'AU', lang: 'en' },
    { name: 'Germany', flag: 'DE', lang: 'de' },
    { name: 'France', flag: 'FR', lang: 'fr' },
    { name: 'Spain', flag: 'ES', lang: 'es' },
    { name: 'Brazil', flag: 'BR', lang: 'pt' },
    { name: 'Japan', flag: 'JP', lang: 'ja' },
    { name: 'Switzerland', flag: 'CH', lang: 'de' },
  ];
  const quotes: Record<string, string[]> = {
    en: [
      'Consistent reporting and dependable fixed-income allocations since moving our corporate reserve to Security Finance Bank of New York.',
      'Settlement support verified our international wire promptly and kept full documentation in our statement ledger.',
      'The private desk responds clearly on complex multi-currency treasury questions without unnecessary delays.',
      'Having USD, EUR, GBP, and BTC custody under one audited statement format simplifies quarterly accounting.',
      'Clear fee schedules, responsive compliance verification, and reliable P2P internal settlements.',
    ],
    es: [
      'Reportes claros y rendimiento constante desde que trasladamos parte de nuestra tesorería corporativa.',
      'El equipo de soporte atendió nuestra verificación documental con rapidez y total profesionalismo.',
    ],
    fr: [
      'Suivi rigoureux et relevés mensuels détaillés pour la gestion de notre trésorerie multidevises.',
      'Le service client privé répond avec précision aux demandes de virement international.',
    ],
    de: [
      'Zuverlässige Kontoführung und transparente Quartalsabrechnungen über alle Währungen hinweg.',
      'Die Verifizierung und Abstimmung durch den Kundenservice verlief professionell und reibungslos.',
    ],
    pt: [
      'Gestão transparente de múltiplas moedas e extratos consolidados muito úteis para nossa contabilidade.',
    ],
    ja: [
      '複数通貨とデジタル資産を一元管理でき、月次明細の精度も高く安心して利用しています。',
    ],
  };

  return Array.from({ length: 30 }).map((_, idx) => {
    const profile = profiles[idx % profiles.length];
    const country = countries[idx % countries.length];
    const pool = quotes[country.lang] || quotes.en;
    const text = pool[idx % pool.length];
    const d = new Date(Date.now() - idx * 86400000 * 1.4);
    return {
      name: `${profile.name} · ${profile.role}`,
      country: country.name,
      flag: country.flag,
      rating: idx % 7 === 0 ? 4 : 5,
      text,
      date: d.toISOString().slice(0, 10),
    };
  });
}
