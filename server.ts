import express from 'express';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { WebSocketServer, WebSocket } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const DATA_FILE = path.join(__dirname, '.pgf-store.json');

interface UserRecord {
  id: string;
  uuid: string;
  account_number: string;
  name: string;
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  pin: string;
  phone: string;
  birth_date: string;
  gender: string;
  street: string;
  city: string;
  state: string;
  country: string;
  zipcode: string;
  isAdmin: boolean;
  status: 'active' | 'suspended';
  email_verified: boolean;
  two_factor_enabled: boolean;
  biometric_enabled?: boolean;
  biometric_type?: 'face_id' | 'fingerprint';
  kyc_status: 'unverified' | 'pending' | 'approved' | 'declined';
  kyc_doc_type?: string;
  kyc_submitted_at?: string;
  referral_code?: string;
  created_at: string;
}

interface BalanceRecord {
  userId: string;
  coin: string;
  balance: number;
}

interface TransactionRecord {
  id: string;
  userId: string;
  reference: string;
  type: string;
  category?: string;
  coin: string;
  amount: number;
  status: 'successful' | 'pending' | 'failed';
  sender_name?: string;
  recipient_name?: string;
  account_number?: string;
  bank_name?: string;
  to_address?: string;
  narration?: string;
  admin_note?: string;
  created_at: string;
}

interface CardRecord {
  id: string;
  userId: string;
  card_type: 'virtual' | 'physical';
  card_brand: 'mastercard' | 'visa';
  masked_number: string;
  full_number: string;
  cvv: string;
  expiry: string;
  holder_name: string;
  status: 'active' | 'frozen';
  daily_limit: number;
  online_payments: boolean;
  international_payments: boolean;
  atm_withdrawals: boolean;
  delivery_address?: string;
  created_at: string;
}

interface VaultRecord {
  id: string;
  userId: string;
  name: string;
  currency: string;
  target_amount: number;
  current_balance: number;
  created_at: string;
}

interface BeneficiaryRecord {
  id: string;
  userId: string;
  name: string;
  account_number: string;
  bank_name: string;
  created_at: string;
}

interface LoanRecord {
  id: string;
  userId: string;
  user_name: string;
  user_email: string;
  amount: number;
  repaid_amount: number;
  type: string;
  duration: number;
  interest_rate: number;
  reason: string;
  status: 'pending' | 'approved' | 'declined' | 'repaid';
  created_at: string;
}

interface CheckDepositRecord {
  id: string;
  userId: string;
  user_email: string;
  amount: number;
  currency: string;
  check_number: string;
  front_image?: string;
  back_image?: string;
  status: 'pending' | 'approved' | 'declined';
  created_at: string;
}

interface GiftCardRecord {
  id: string;
  userId: string;
  user_email: string;
  brand: string;
  amount: number;
  currency: string;
  card_code: string;
  image?: string;
  status: 'pending' | 'approved' | 'declined';
  created_at: string;
}

interface ChatMessageRecord {
  id: string;
  userId: string;
  user_name: string;
  user_email: string;
  sender: 'user' | 'admin';
  message: string;
  created_at: string;
}

interface WithdrawalRequestRecord {
  id: string;
  userId: string;
  user_name: string;
  user_email: string;
  account_number: string;
  method: string;
  currency: string;
  amount: number;
  destination: string;
  narration?: string;
  status: 'pending' | 'approved' | 'declined';
  admin_note?: string;
  created_at: string;
}

interface CryptoAddressRecord {
  coin_id: string;
  symbol: string;
  network: string;
  address: string;
  qr_path?: string;
}

interface NotificationRecord {
  id: string;
  userId: string;
  type: string;
  coin?: string;
  title: string;
  message: string;
  status?: string;
  read: boolean;
  timestamp: string;
}

interface StoreState {
  users: UserRecord[];
  balances: BalanceRecord[];
  transactions: TransactionRecord[];
  cards: CardRecord[];
  vaults: VaultRecord[];
  beneficiaries: BeneficiaryRecord[];
  loans: LoanRecord[];
  checkDeposits: CheckDepositRecord[];
  giftCards: GiftCardRecord[];
  chats: ChatMessageRecord[];
  withdrawalRequests: WithdrawalRequestRecord[];
  cryptoAddresses: CryptoAddressRecord[];
  notifications: NotificationRecord[];
  managedCoins: Record<string, Record<string, boolean>>;
  sessions: Record<string, string>;
}

const DEFAULT_CRYPTO_ADDRESSES: CryptoAddressRecord[] = [
  { coin_id: 'btc', symbol: 'BTC', network: 'Bitcoin', address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh' },
  { coin_id: 'eth_erc20', symbol: 'ETH', network: 'ERC20', address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
  { coin_id: 'eth_arbitrum', symbol: 'ETH', network: 'Arbitrum One', address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
  { coin_id: 'eth_base', symbol: 'ETH', network: 'Base', address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
  { coin_id: 'usdt_erc20', symbol: 'USDT', network: 'ERC20', address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
  { coin_id: 'usdt_trc20', symbol: 'USDT', network: 'TRC20', address: 'TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE' },
  { coin_id: 'bnb', symbol: 'BNB', network: 'BEP20', address: '0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc' },
  { coin_id: 'xrp_bep20', symbol: 'XRP', network: 'BEP20', address: '0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc' },
  { coin_id: 'xrp_ripple', symbol: 'XRP', network: 'Ripple', address: 'rEb8TK3gBgk5auZkwc6sHnwrGVJH8DuaLh' },
  { coin_id: 'sol', symbol: 'SOL', network: 'Solana', address: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU' },
  { coin_id: 'trx', symbol: 'TRX', network: 'TRC20', address: 'TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE' },
  { coin_id: 'usdc_erc20', symbol: 'USDC', network: 'ERC20', address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
  { coin_id: 'usdc_arbitrum', symbol: 'USDC', network: 'Arbitrum One', address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
  { coin_id: 'usdc_base', symbol: 'USDC', network: 'Base', address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
  { coin_id: 'pol', symbol: 'POL', network: 'Polygon', address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
  { coin_id: 'ton', symbol: 'TON', network: 'TON', address: 'UQDrY5iulWs_MyWTP9JSBYX3i8J2xW3L9nN4b4T8qJ8x9L2k' },
  { coin_id: 'doge', symbol: 'DOGE', network: 'Dogecoin', address: 'DH5yaieqoZN36fDVciNyRueRGvGLR3mr7L' },
  { coin_id: 'xlm', symbol: 'XLM', network: 'Stellar', address: 'GBBM6BKZPEHWYO3E3YKREDPQXMS4VK35YLNU7NFBRI26RAN7GI5POFBB' },
];

const BASE_COIN_RATES: Record<string, { price: number; change: number }> = {
  BTC: { price: 94250.0, change: 2.84 },
  ETH: { price: 3420.5, change: 1.92 },
  USDT: { price: 1.0, change: 0.01 },
  BNB: { price: 645.2, change: 1.45 },
  XRP: { price: 2.18, change: 4.12 },
  SOL: { price: 198.4, change: 3.65 },
  TRX: { price: 0.245, change: -0.78 },
  USDC: { price: 1.0, change: 0.0 },
  POL: { price: 0.54, change: 2.15 },
  TON: { price: 5.82, change: -1.14 },
  DOGE: { price: 0.36, change: 5.42 },
  XLM: { price: 0.41, change: 1.88 },
};

function createInitialStore(): StoreState {
  const now = Date.now();
  const iso = (daysAgo: number) => new Date(now - daysAgo * 86400000).toISOString();

  const demoUser: UserRecord = {
    id: 'user-demo-1',
    uuid: 'PGF-8842-9014',
    account_number: '8842109451234567',
    name: 'Victoria Sterling',
    firstname: 'Victoria',
    lastname: 'Sterling',
    email: 'demo@prestigeglobal.com',
    password: 'Password123!',
    pin: '123456',
    phone: '+1 (212) 555-0194',
    birth_date: '1991-06-14',
    gender: 'Female',
    street: '450 Lexington Avenue',
    city: 'New York',
    state: 'NY',
    country: 'United States of America',
    zipcode: '10017',
    isAdmin: false,
    status: 'active',
    email_verified: true,
    two_factor_enabled: true,
    kyc_status: 'approved',
    kyc_doc_type: 'Passport',
    kyc_submitted_at: iso(14),
    created_at: iso(45),
  };

  const p2pPeer: UserRecord = {
    id: 'user-peer-2',
    uuid: 'PGF-4410-2938',
    account_number: '4410293847561209',
    name: 'Marcus Vance',
    firstname: 'Marcus',
    lastname: 'Vance',
    email: 'marcus.vance@prestigeglobal.com',
    password: 'Password123!',
    pin: '654321',
    phone: '+44 20 7946 0821',
    birth_date: '1988-11-03',
    gender: 'Male',
    street: '25 Cabot Square',
    city: 'London',
    state: 'Greater London',
    country: 'United Kingdom',
    zipcode: 'E14 4QZ',
    isAdmin: false,
    status: 'active',
    email_verified: true,
    two_factor_enabled: false,
    kyc_status: 'approved',
    created_at: iso(60),
  };

  const adminUser: UserRecord = {
    id: 'user-admin-1',
    uuid: 'PGF-ADMIN-0001',
    account_number: '9900112233445566',
    name: 'Julian Mercer',
    firstname: 'Julian',
    lastname: 'Mercer',
    email: 'admin@prestigeglobal.com',
    password: 'AdminPassword123!',
    pin: '000000',
    phone: '+1 (212) 555-0100',
    birth_date: '1985-03-22',
    gender: 'Male',
    street: '100 Wall Street',
    city: 'New York',
    state: 'NY',
    country: 'United States of America',
    zipcode: '10005',
    isAdmin: true,
    status: 'active',
    email_verified: true,
    two_factor_enabled: true,
    kyc_status: 'approved',
    created_at: iso(120),
  };

  const demoBalances: BalanceRecord[] = [
    { userId: demoUser.id, coin: 'USD', balance: 48250.0 },
    { userId: demoUser.id, coin: 'EUR', balance: 12400.0 },
    { userId: demoUser.id, coin: 'GBP', balance: 6850.0 },
    { userId: demoUser.id, coin: 'CAD', balance: 4500.0 },
    { userId: demoUser.id, coin: 'CHF', balance: 3200.0 },
    { userId: demoUser.id, coin: 'AED', balance: 14000.0 },
    { userId: demoUser.id, coin: 'BTC', balance: 0.485 },
    { userId: demoUser.id, coin: 'ETH', balance: 4.25 },
    { userId: demoUser.id, coin: 'USDT', balance: 15600.0 },
    { userId: demoUser.id, coin: 'SOL', balance: 38.5 },
    { userId: demoUser.id, coin: 'BNB', balance: 6.4 },
    { userId: demoUser.id, coin: 'XRP', balance: 2450.0 },
    { userId: demoUser.id, coin: 'USDC', balance: 5000.0 },
    { userId: p2pPeer.id, coin: 'USD', balance: 25000.0 },
    { userId: p2pPeer.id, coin: 'GBP', balance: 18500.0 },
    { userId: p2pPeer.id, coin: 'BTC', balance: 0.25 },
    { userId: adminUser.id, coin: 'USD', balance: 250000.0 },
    { userId: adminUser.id, coin: 'BTC', balance: 2.5 },
  ];

  const demoTransactions: TransactionRecord[] = [
    {
      id: 'tx-1001',
      userId: demoUser.id,
      reference: 'PGF-INV-948210',
      type: 'investment',
      category: 'Institutional Portfolio',
      coin: 'USD',
      amount: 12000,
      status: 'successful',
      narration: 'Subscription to Basic Crypto Plan (1.5% Daily)',
      admin_note: JSON.stringify({
        planName: 'Basic Crypto',
        rate: '1.5',
        period: 'Daily',
        duration: '10 Days',
      }),
      created_at: iso(4),
    },
    {
      id: 'tx-1002',
      userId: demoUser.id,
      reference: 'PGF-P2P-773120',
      type: 'p2p_transfer_in',
      category: 'Internal Transfer',
      coin: 'USD',
      amount: 4500,
      status: 'successful',
      sender_name: 'Marcus Vance',
      recipient_name: 'Victoria Sterling',
      account_number: '4410293847561209',
      narration: 'Q4 Advisory Settlement',
      created_at: iso(2),
    },
    {
      id: 'tx-1003',
      userId: demoUser.id,
      reference: 'PGF-WIR-661945',
      type: 'bank_transfer',
      category: 'Bank Wire',
      coin: 'USD',
      amount: 2850,
      status: 'successful',
      sender_name: 'Victoria Sterling',
      recipient_name: 'Meridian Properties LLC',
      account_number: '0049182736',
      bank_name: 'JPMorgan Chase',
      narration: 'Monthly Retainer Wire',
      created_at: iso(5),
    },
    {
      id: 'tx-1004',
      userId: demoUser.id,
      reference: 'PGF-BTC-519034',
      type: 'deposit',
      category: 'Blockchain Transfer',
      coin: 'BTC',
      amount: 0.25,
      status: 'successful',
      to_address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
      narration: 'Cold Vault Inbound Transfer',
      created_at: iso(8),
    },
    {
      id: 'tx-1005',
      userId: demoUser.id,
      reference: 'PGF-SWP-441029',
      type: 'swap',
      category: 'Instant Exchange',
      coin: 'ETH',
      amount: 1.5,
      status: 'successful',
      narration: 'Swapped 5,130 USDT to 1.50 ETH',
      created_at: iso(11),
    },
  ];

  const demoCards: CardRecord[] = [
    {
      id: 'card-1',
      userId: demoUser.id,
      card_type: 'virtual',
      card_brand: 'mastercard',
      masked_number: '5412 **** **** 4578',
      full_number: '5412 7589 4785 4578',
      cvv: '457',
      expiry: '08/29',
      holder_name: 'VICTORIA STERLING',
      status: 'active',
      daily_limit: 25000,
      online_payments: true,
      international_payments: true,
      atm_withdrawals: true,
      created_at: iso(30),
    },
  ];

  const demoVaults: VaultRecord[] = [
    {
      id: 'vault-1',
      userId: demoUser.id,
      name: 'Zurich Reserve Fund',
      currency: 'USD',
      target_amount: 50000,
      current_balance: 18500,
      created_at: iso(25),
    },
    {
      id: 'vault-2',
      userId: demoUser.id,
      name: 'European Property Escrow',
      currency: 'EUR',
      target_amount: 25000,
      current_balance: 9200,
      created_at: iso(15),
    },
  ];

  const demoBeneficiaries: BeneficiaryRecord[] = [
    {
      id: 'ben-1',
      userId: demoUser.id,
      name: 'Meridian Properties LLC',
      account_number: '0049182736',
      bank_name: 'JPMorgan Chase',
      created_at: iso(20),
    },
    {
      id: 'ben-2',
      userId: demoUser.id,
      name: 'Aurelia Capital Partners',
      account_number: '9920184722',
      bank_name: 'Citibank NA',
      created_at: iso(12),
    },
  ];

  const demoLoans: LoanRecord[] = [
    {
      id: 'loan-1',
      userId: demoUser.id,
      user_name: demoUser.name,
      user_email: demoUser.email,
      amount: 15000,
      repaid_amount: 5000,
      type: 'Collateralized Credit Line',
      duration: 90,
      interest_rate: 5,
      reason: 'Short-term liquidity bridge',
      status: 'approved',
      created_at: iso(18),
    },
  ];

  const demoNotifications: NotificationRecord[] = [
    {
      id: 'notif-1',
      userId: demoUser.id,
      type: 'p2p',
      coin: 'USD',
      title: 'P2P Transfer Received',
      message: 'You received $4,500.00 USD from Marcus Vance.',
      status: 'successful',
      read: false,
      timestamp: iso(2),
    },
    {
      id: 'notif-2',
      userId: demoUser.id,
      type: 'kyc',
      title: 'Tier 3 Verification Approved',
      message: 'Your institutional identity verification is complete. All limits unlocked.',
      status: 'approved',
      read: true,
      timestamp: iso(14),
    },
  ];

  const demoChats: ChatMessageRecord[] = [
    {
      id: 'chat-1',
      userId: demoUser.id,
      user_name: demoUser.name,
      user_email: demoUser.email,
      sender: 'admin',
      message: 'Welcome to Security Finance Bank of New York Private Desk. How can our concierge team assist you today?',
      created_at: iso(1),
    },
  ];

  return {
    users: [demoUser, p2pPeer, adminUser],
    balances: demoBalances,
    transactions: demoTransactions,
    cards: demoCards,
    vaults: demoVaults,
    beneficiaries: demoBeneficiaries,
    loans: demoLoans,
    checkDeposits: [],
    giftCards: [],
    chats: demoChats,
    withdrawalRequests: [],
    cryptoAddresses: DEFAULT_CRYPTO_ADDRESSES,
    notifications: demoNotifications,
    managedCoins: {},
    sessions: {},
  };
}

function loadStore(): StoreState {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw) as StoreState;
      if (!Array.isArray(parsed.withdrawalRequests)) parsed.withdrawalRequests = [];
      return parsed;
    }
  } catch (err) {
    console.warn('Failed to load store file, using fresh seed:', err);
  }
  const initial = createInitialStore();
  saveStore(initial);
  return initial;
}

function saveStore(state: StoreState) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch (err) {
    // Ignore write failure in read-only filesystem environments
  }
}

const store = loadStore();

function getBalance(userId: string, coin: string): number {
  const upper = coin.toUpperCase();
  const row = store.balances.find((b) => b.userId === userId && b.coin.toUpperCase() === upper);
  return row ? row.balance : 0;
}

function setBalance(userId: string, coin: string, nextAmount: number) {
  const upper = coin.toUpperCase();
  const existing = store.balances.find((b) => b.userId === userId && b.coin.toUpperCase() === upper);
  if (existing) {
    existing.balance = Math.max(0, Number(nextAmount.toFixed(8)));
  } else {
    store.balances.push({ userId, coin: upper, balance: Math.max(0, Number(nextAmount.toFixed(8))) });
  }
}

function adjustBalance(userId: string, coin: string, delta: number) {
  setBalance(userId, coin, getBalance(userId, coin) + delta);
}

function sanitizeUser(u: UserRecord) {
  const { password: _p, pin: _pin, ...rest } = u;
  return rest;
}

function generateAccountNumber(): string {
  let num = String(Math.floor(1 + Math.random() * 9));
  for (let i = 0; i < 15; i++) num += String(Math.floor(Math.random() * 10));
  return num;
}

function createToken(userId: string): string {
  const token = `pgf_${crypto.randomBytes(24).toString('hex')}`;
  store.sessions[token] = userId;
  saveStore(store);
  return token;
}

function getAuthUser(req: express.Request): UserRecord | null {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) return null;
  const userId = store.sessions[token];
  if (!userId) return null;
  return store.users.find((u) => u.id === userId) || null;
}

const app = express();
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

const userSockets = new Map<string, Set<WebSocket>>();
const adminSockets = new Set<WebSocket>();

function sendWsPayload(ws: WebSocket, data: unknown) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(data));
  }
}

function broadcastToUser(userId: string, data: unknown) {
  const set = userSockets.get(userId);
  if (!set) return;
  for (const ws of set) {
    sendWsPayload(ws, data);
  }
}

function broadcastToAdmins(data: unknown) {
  for (const ws of adminSockets) {
    sendWsPayload(ws, data);
  }
}

function broadcastChatMessage(record: ChatMessageRecord) {
  const event = { type: 'chat:message', payload: record };
  broadcastToUser(record.userId, event);
  broadcastToAdmins(event);
}

function broadcastTypingStatus(payload: {
  userId: string;
  userName: string;
  sender: 'user' | 'admin';
  isTyping: boolean;
}) {
  const event = { type: 'chat:typing', payload };
  if (payload.sender === 'user') {
    broadcastToAdmins(event);
  } else {
    broadcastToUser(payload.userId, event);
  }
}

function broadcastWithdrawalEvent(type: 'withdrawal:created' | 'withdrawal:updated', record: WithdrawalRequestRecord) {
  const event = { type, payload: record };
  broadcastToUser(record.userId, event);
  broadcastToAdmins(event);
}

// Live rates
app.get('/api/rates', (_req, res) => {
  const rates: Record<string, number> = {};
  const changes: Record<string, number> = {};
  for (const [sym, data] of Object.entries(BASE_COIN_RATES)) {
    const jitter = sym === 'USDT' || sym === 'USDC' ? 0 : (Math.random() - 0.5) * 0.004;
    rates[sym] = Number((data.price * (1 + jitter)).toFixed(data.price < 1 ? 4 : 2));
    changes[sym] = Number((data.change + jitter * 100).toFixed(2));
  }
  res.json({
    rates,
    changes,
    fiat: {
      USD: 1,
      CAD: 1.37,
      GBP: 0.77,
      EUR: 0.92,
      KWD: 0.307,
      IRR: 42000,
      JPY: 153.8,
      CNY: 7.24,
      PKR: 278.5,
      AED: 3.6725,
      AUD: 1.53,
      CHF: 0.87,
    },
  });
});

// Auth routes
app.post('/api/auth/register', (req, res) => {
  const {
    name,
    email,
    password,
    referralCode,
    phone = '',
    birthDate = '',
    gender = 'Prefer not to say',
    street = '',
    state = '',
    city = '',
    country = 'United States of America',
    zipcode = '',
  } = req.body || {};

  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }
  if (store.users.some((u) => u.email.toLowerCase() === String(email).toLowerCase())) {
    return res.status(400).json({ error: 'An account with this email already exists' });
  }

  const parts = String(name).trim().split(/\s+/);
  const newUser: UserRecord = {
    id: `user-${Date.now()}`,
    uuid: `PGF-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`,
    account_number: generateAccountNumber(),
    name: String(name).trim(),
    firstname: parts[0] || 'Client',
    lastname: parts.slice(1).join(' ') || '',
    email: String(email).trim().toLowerCase(),
    password: String(password),
    pin: '123456',
    phone,
    birth_date: birthDate,
    gender,
    street,
    city,
    state,
    country,
    zipcode,
    isAdmin: false,
    status: 'active',
    email_verified: true,
    two_factor_enabled: false,
    kyc_status: 'unverified',
    referral_code: referralCode,
    created_at: new Date().toISOString(),
  };

  store.users.push(newUser);
  // New accounts start with 0 balance
  setBalance(newUser.id, 'USD', 0);
  store.notifications.push({
    id: `notif-${Date.now()}`,
    userId: newUser.id,
    type: 'welcome',
    title: 'Welcome to Security Finance Bank of New York',
    message: 'Your Security Finance Bank of New York account is active with a $0.00 starting balance.',
    read: false,
    timestamp: new Date().toISOString(),
  });
  saveStore(store);

  const token = createToken(newUser.id);
  res.json({ message: 'Account created successfully', token, user: sanitizeUser(newUser) });
});

app.post('/api/auth/admin-register', (req, res) => {
  const { name, email, password, adminCode } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  if (adminCode && adminCode !== 'SFBNY-ADMIN-2026' && adminCode !== 'PGF-ADMIN-2026' && adminCode !== 'PRESTIGE-ADMIN') {
    return res.status(403).json({ error: 'Invalid admin authorization code (Use SFBNY-ADMIN-2026)' });
  }
  if (store.users.some((u) => u.email.toLowerCase() === String(email).toLowerCase())) {
    return res.status(400).json({ error: 'Email already registered' });
  }
  const parts = String(name).trim().split(/\s+/);
  const newAdmin: UserRecord = {
    id: `admin-${Date.now()}`,
    uuid: `PGF-ADM-${Math.floor(1000 + Math.random() * 9000)}`,
    account_number: generateAccountNumber(),
    name: String(name).trim(),
    firstname: parts[0] || 'Admin',
    lastname: parts.slice(1).join(' ') || '',
    email: String(email).trim().toLowerCase(),
    password: String(password),
    pin: '000000',
    phone: '',
    birth_date: '',
    gender: 'Prefer not to say',
    street: '100 Wall Street',
    city: 'New York',
    state: 'NY',
    country: 'United States of America',
    zipcode: '10005',
    isAdmin: true,
    status: 'active',
    email_verified: true,
    two_factor_enabled: true,
    kyc_status: 'approved',
    created_at: new Date().toISOString(),
  };
  store.users.push(newAdmin);
  setBalance(newAdmin.id, 'USD', 0);
  saveStore(store);
  const token = createToken(newAdmin.id);
  res.json({ message: 'Admin account provisioned', token, user: sanitizeUser(newAdmin) });
});

app.post('/api/auth/setup-pin', (req, res) => {
  const { email, pin } = req.body || {};
  const authUser = getAuthUser(req);
  const target = authUser || store.users.find((u) => u.email.toLowerCase() === String(email || '').toLowerCase());
  if (!target) return res.status(404).json({ error: 'User not found' });
  if (!/^\d{6}$/.test(String(pin || ''))) return res.status(400).json({ error: 'PIN must be 6 digits' });
  target.pin = String(pin);
  saveStore(store);
  res.json({ message: '6-digit PIN configured' });
});

app.post('/api/auth/verify-email', (req, res) => {
  const { email, code } = req.body || {};
  const user = store.users.find((u) => u.email.toLowerCase() === String(email || '').toLowerCase());
  if (user) {
    user.email_verified = true;
    saveStore(store);
  }
  if (!code || String(code).length < 4) {
    return res.status(400).json({ error: 'Please enter a valid verification code' });
  }
  res.json({ message: 'Email verified successfully', verified: true });
});

app.post('/api/auth/login', (req, res) => {
  const { email, identifier, password } = req.body || {};
  const idInput = String(email || identifier || '').trim().toLowerCase();
  const user = store.users.find(
    (u) => u.email.toLowerCase() === idInput || u.uuid.toLowerCase() === idInput || u.account_number === idInput
  );
  if (!user || user.password !== String(password || '')) {
    return res.status(401).json({ error: 'Invalid email, ID, or password' });
  }
  const token = createToken(user.id);
  res.json({ token, user: sanitizeUser(user) });
});

app.post('/api/auth/pin-login', (req, res) => {
  const { email, pin } = req.body || {};
  const user = store.users.find((u) => u.email.toLowerCase() === String(email || '').trim().toLowerCase());
  if (!user || user.pin !== String(pin || '')) {
    return res.status(401).json({ error: 'Invalid email or 6-digit PIN' });
  }
  const token = createToken(user.id);
  res.json({ token, user: sanitizeUser(user) });
});

// Middleware for authenticated routes
function requireAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized: Please sign in' });
  (req as express.Request & { currentUser: UserRecord }).currentUser = user;
  next();
}

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  if (!user.isAdmin) return res.status(403).json({ error: 'Admin privileges required' });
  (req as express.Request & { currentUser: UserRecord }).currentUser = user;
  next();
}

function requireVerifiedKYC(req: express.Request, res: express.Response, next: express.NextFunction) {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  if (!user.isAdmin && user.kyc_status !== 'approved') {
    return res.status(403).json({
      error: 'Identity verification (KYC) must be approved before making deposits or withdrawals.',
      code: 'KYC_REQUIRED',
      kyc_status: user.kyc_status,
    });
  }
  next();
}

app.get('/api/auth/profile', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  res.json(sanitizeUser(user));
});

app.put('/api/auth/change-password', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { currentPassword, newPassword } = req.body || {};
  if (user.password !== currentPassword) {
    return res.status(400).json({ error: 'Current password is incorrect' });
  }
  if (!newPassword || String(newPassword).length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters' });
  }
  user.password = String(newPassword);
  saveStore(store);
  res.json({ message: 'Password updated successfully' });
});

app.put('/api/auth/change-pin', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { currentPin, newPin } = req.body || {};
  if (user.pin !== currentPin) {
    return res.status(400).json({ error: 'Current PIN is incorrect' });
  }
  if (!/^\d{6}$/.test(String(newPin || ''))) {
    return res.status(400).json({ error: 'New PIN must be 6 digits' });
  }
  user.pin = String(newPin);
  saveStore(store);
  res.json({ message: '6-digit PIN updated successfully' });
});

app.put('/api/auth/toggle-2fa', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  user.two_factor_enabled = !user.two_factor_enabled;
  saveStore(store);
  res.json({ two_factor_enabled: user.two_factor_enabled, user: sanitizeUser(user) });
});

app.put('/api/auth/biometric', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { enabled, type } = req.body || {};
  user.biometric_enabled = Boolean(enabled);
  user.biometric_type = type === 'fingerprint' ? 'fingerprint' : 'face_id';
  saveStore(store);
  res.json({
    biometric_enabled: user.biometric_enabled,
    biometric_type: user.biometric_type,
    user: sanitizeUser(user),
  });
});

// Wallet endpoints
app.get('/api/wallet/balances', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const list = store.balances.filter((b) => b.userId === user.id);
  res.json(list);
});

app.get('/api/wallet/transactions', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const coin = req.query.coin ? String(req.query.coin).toUpperCase() : null;
  let txs = store.transactions
    .filter((t) => t.userId === user.id)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  if (coin) {
    txs = txs.filter((t) => t.coin.toUpperCase() === coin);
  }
  res.json(txs);
});

app.get('/api/wallet/notifications', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const items = store.notifications
    .filter((n) => n.userId === user.id)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  res.json(items);
});

app.get('/api/wallet/managed-coins', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  res.json(store.managedCoins[user.id] || {});
});

app.put('/api/wallet/managed-coins', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  store.managedCoins[user.id] = req.body || {};
  saveStore(store);
  res.json(store.managedCoins[user.id]);
});

app.post('/api/wallet/deposit', requireAuth, requireVerifiedKYC, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { coinId, coin } = req.body || {};
  const tx: TransactionRecord = {
    id: `tx-${Date.now()}`,
    userId: user.id,
    reference: `PGF-DEP-${Math.floor(100000 + Math.random() * 900000)}`,
    type: 'deposit',
    category: 'Blockchain Transfer',
    coin: String(coin || 'BTC').toUpperCase(),
    amount: 0,
    status: 'pending',
    narration: `Awaiting deposit on ${coinId || coin}`,
    created_at: new Date().toISOString(),
  };
  store.transactions.unshift(tx);
  saveStore(store);
  res.json(tx);
});

app.post('/api/wallet/deposit-check', requireAuth, requireVerifiedKYC, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { amount, currency = 'USD', checkNumber, frontImage, backImage } = req.body || {};
  const amt = parseFloat(amount);
  if (!amt || amt <= 0) return res.status(400).json({ error: 'Valid check amount required' });
  const record: CheckDepositRecord = {
    id: `chk-${Date.now()}`,
    userId: user.id,
    user_email: user.email,
    amount: amt,
    currency: String(currency).toUpperCase(),
    check_number: String(checkNumber || `CHK-${Math.floor(10000 + Math.random() * 89999)}`),
    front_image: frontImage,
    back_image: backImage,
    status: 'pending',
    created_at: new Date().toISOString(),
  };
  store.checkDeposits.unshift(record);
  store.transactions.unshift({
    id: `tx-${Date.now()}`,
    userId: user.id,
    reference: `PGF-CHK-${Math.floor(100000 + Math.random() * 900000)}`,
    type: 'deposit',
    category: 'Mobile Check Deposit',
    coin: record.currency,
    amount: amt,
    status: 'pending',
    narration: `Check #${record.check_number} submitted for verification`,
    created_at: new Date().toISOString(),
  });
  saveStore(store);
  res.json({ message: 'Check deposit submitted for institutional verification', record });
});

app.post('/api/wallet/deposit-gift-card', requireAuth, requireVerifiedKYC, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { brand, amount, currency = 'USD', cardCode, image } = req.body || {};
  const amt = parseFloat(amount);
  if (!amt || amt <= 0 || !cardCode) return res.status(400).json({ error: 'Brand, amount, and card code required' });
  const record: GiftCardRecord = {
    id: `gc-${Date.now()}`,
    userId: user.id,
    user_email: user.email,
    brand: String(brand || 'Apple / iTunes'),
    amount: amt,
    currency: String(currency).toUpperCase(),
    card_code: String(cardCode),
    image,
    status: 'pending',
    created_at: new Date().toISOString(),
  };
  store.giftCards.unshift(record);
  store.transactions.unshift({
    id: `tx-${Date.now()}`,
    userId: user.id,
    reference: `PGF-GC-${Math.floor(100000 + Math.random() * 900000)}`,
    type: 'deposit',
    category: 'Gift Card Redemption',
    coin: record.currency,
    amount: amt,
    status: 'pending',
    narration: `${record.brand} Gift Card redemption`,
    created_at: new Date().toISOString(),
  });
  saveStore(store);
  res.json({ message: 'Gift card submitted for instant validation', record });
});

app.post('/api/wallet/buy', requireAuth, requireVerifiedKYC, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { coin, fiatCurrency = 'USD', fiatAmount, cryptoAmount, paymentMethod = 'cash_wallet' } = req.body || {};
  const fAmt = parseFloat(fiatAmount);
  const cAmt = parseFloat(cryptoAmount);
  if (!coin || !fAmt || fAmt <= 0 || !cAmt || cAmt <= 0) {
    return res.status(400).json({ error: 'Invalid purchase amounts' });
  }
  if (paymentMethod === 'cash_wallet') {
    const avail = getBalance(user.id, fiatCurrency);
    if (avail < fAmt) {
      return res.status(400).json({ error: `Insufficient ${fiatCurrency} balance` });
    }
    adjustBalance(user.id, fiatCurrency, -fAmt);
    adjustBalance(user.id, coin, cAmt);
  } else {
    adjustBalance(user.id, coin, cAmt);
  }
  const tx: TransactionRecord = {
    id: `tx-${Date.now()}`,
    userId: user.id,
    reference: `PGF-BUY-${Math.floor(100000 + Math.random() * 900000)}`,
    type: 'receive',
    category: 'Crypto Purchase',
    coin: String(coin).toUpperCase(),
    amount: cAmt,
    status: 'successful',
    narration: `Purchased ${cAmt.toFixed(6)} ${coin} via ${paymentMethod}`,
    created_at: new Date().toISOString(),
  };
  store.transactions.unshift(tx);
  saveStore(store);
  res.json({ message: `Successfully purchased ${cAmt.toFixed(6)} ${coin}`, transaction: tx });
});

app.post('/api/wallet/swap', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { fromCoin, toCoin, fromAmount, toAmount } = req.body || {};
  const fAmt = parseFloat(fromAmount);
  const tAmt = parseFloat(toAmount);
  if (!fromCoin || !toCoin || !fAmt || fAmt <= 0 || !tAmt || tAmt <= 0) {
    return res.status(400).json({ error: 'Invalid swap parameters' });
  }
  const avail = getBalance(user.id, fromCoin);
  if (avail < fAmt) {
    return res.status(400).json({ error: `Insufficient ${fromCoin} balance` });
  }
  adjustBalance(user.id, fromCoin, -fAmt);
  adjustBalance(user.id, toCoin, tAmt);
  const tx: TransactionRecord = {
    id: `tx-${Date.now()}`,
    userId: user.id,
    reference: `PGF-SWP-${Math.floor(100000 + Math.random() * 900000)}`,
    type: 'swap',
    category: 'Instant Exchange',
    coin: String(toCoin).toUpperCase(),
    amount: tAmt,
    status: 'successful',
    narration: `Swapped ${fAmt} ${fromCoin} → ${tAmt.toFixed(6)} ${toCoin}`,
    created_at: new Date().toISOString(),
  };
  store.transactions.unshift(tx);
  saveStore(store);
  res.json({ message: 'Swap executed successfully', transaction: tx });
});

app.post('/api/wallet/swap-cash', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { fromCurrency, toCurrency, fromAmount, toAmount } = req.body || {};
  const fAmt = parseFloat(fromAmount);
  const tAmt = parseFloat(toAmount);
  if (!fromCurrency || !toCurrency || !fAmt || fAmt <= 0 || !tAmt || tAmt <= 0) {
    return res.status(400).json({ error: 'Invalid FX swap parameters' });
  }
  const avail = getBalance(user.id, fromCurrency);
  if (avail < fAmt) {
    return res.status(400).json({ error: `Insufficient ${fromCurrency} balance` });
  }
  adjustBalance(user.id, fromCurrency, -fAmt);
  adjustBalance(user.id, toCurrency, tAmt);
  const tx: TransactionRecord = {
    id: `tx-${Date.now()}`,
    userId: user.id,
    reference: `PGF-FX-${Math.floor(100000 + Math.random() * 900000)}`,
    type: 'swap',
    category: 'Foreign Exchange',
    coin: String(toCurrency).toUpperCase(),
    amount: tAmt,
    status: 'successful',
    narration: `Converted ${fAmt.toLocaleString()} ${fromCurrency} → ${tAmt.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${toCurrency}`,
    created_at: new Date().toISOString(),
  };
  store.transactions.unshift(tx);
  saveStore(store);
  res.json({ message: 'Currency conversion complete', transaction: tx });
});

app.get('/api/wallet/lookup-account', requireAuth, (req, res) => {
  const accountNumber = String(req.query.accountNumber || '').trim();
  const target = store.users.find((u) => u.account_number === accountNumber || u.uuid === accountNumber);
  if (!target) {
    return res.status(404).json({ error: 'No Security Finance Bank of New York account found for that number' });
  }
  res.json({
    id: target.id,
    name: target.name,
    account_number: target.account_number,
    country: target.country,
  });
});

app.post('/api/wallet/send-p2p', requireAuth, requireVerifiedKYC, (_req, res) => {
  return res.status(403).json({ error: 'Contact support for withdrawals.' });
});

app.post('/api/wallet/send-p2p-legacy-disabled', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { accountNumber, amount, currency = 'USD', narration = 'Security Finance P2P Transfer', pin } = req.body || {};
  if (String(pin) !== user.pin) return res.status(400).json({ error: 'Incorrect 6-digit security PIN' });
  const amt = parseFloat(amount);
  if (!amt || amt <= 0) return res.status(400).json({ error: 'Invalid transfer amount' });
  const recipient = store.users.find((u) => u.account_number === String(accountNumber).trim());
  if (!recipient) return res.status(404).json({ error: 'Recipient account not found' });
  if (recipient.id === user.id) return res.status(400).json({ error: 'Cannot transfer to your own account' });
  if (getBalance(user.id, currency) < amt) return res.status(400).json({ error: `Insufficient ${currency} balance` });

  adjustBalance(user.id, currency, -amt);
  adjustBalance(recipient.id, currency, amt);

  const ref = `PGF-P2P-${Math.floor(100000 + Math.random() * 900000)}`;
  const nowIso = new Date().toISOString();
  const outTx: TransactionRecord = {
    id: `tx-${Date.now()}`,
    userId: user.id,
    reference: ref,
    type: 'p2p_transfer_out',
    category: 'Internal Transfer',
    coin: String(currency).toUpperCase(),
    amount: amt,
    status: 'successful',
    sender_name: user.name,
    recipient_name: recipient.name,
    account_number: recipient.account_number,
    narration,
    created_at: nowIso,
  };
  const inTx: TransactionRecord = {
    id: `tx-${Date.now() + 1}`,
    userId: recipient.id,
    reference: ref,
    type: 'p2p_transfer_in',
    category: 'Internal Transfer',
    coin: String(currency).toUpperCase(),
    amount: amt,
    status: 'successful',
    sender_name: user.name,
    recipient_name: recipient.name,
    account_number: user.account_number,
    narration,
    created_at: nowIso,
  };
  store.transactions.unshift(outTx, inTx);
  store.notifications.unshift({
    id: `notif-${Date.now()}`,
    userId: recipient.id,
    type: 'p2p',
    coin: currency,
    title: 'Instant P2P Credit',
    message: `Received ${amt.toLocaleString()} ${currency} from ${user.name}.`,
    read: false,
    timestamp: nowIso,
  });
  saveStore(store);
  res.json({ message: 'P2P Transfer successful', reference: ref, recipientName: recipient.name, transaction: outTx });
});

app.post('/api/wallet/send-cash', requireAuth, requireVerifiedKYC, (_req, res) => {
  return res.status(403).json({ error: 'Contact support for withdrawals.' });
});

app.post('/api/wallet/send-cash-legacy-disabled', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { currency = 'USD', amount, recipientName, accountNumber, bankName, narration, transferType = 'bank_transfer', pin } = req.body || {};
  if (String(pin) !== user.pin) return res.status(400).json({ error: 'Incorrect 6-digit security PIN' });
  const amt = parseFloat(amount);
  if (!amt || amt <= 0) return res.status(400).json({ error: 'Invalid transfer amount' });
  if (getBalance(user.id, currency) < amt) return res.status(400).json({ error: `Insufficient ${currency} balance` });

  adjustBalance(user.id, currency, -amt);
  const ref = `PGF-WIR-${Math.floor(100000 + Math.random() * 900000)}`;
  const tx: TransactionRecord = {
    id: `tx-${Date.now()}`,
    userId: user.id,
    reference: ref,
    type: transferType === 'bank_transfer' ? 'bank_transfer' : 'cash_transfer',
    category: 'External Settlement',
    coin: String(currency).toUpperCase(),
    amount: amt,
    status: 'successful',
    sender_name: user.name,
    recipient_name: recipientName,
    account_number: accountNumber,
    bank_name: bankName,
    narration: narration || `${bankName || 'External'} Transfer`,
    created_at: new Date().toISOString(),
  };
  store.transactions.unshift(tx);
  saveStore(store);
  res.json({ message: 'Transfer dispatched successfully', reference: ref, transaction: tx });
});

app.post('/api/wallet/send-crypto', requireAuth, requireVerifiedKYC, (_req, res) => {
  return res.status(403).json({ error: 'Contact support for withdrawals.' });
});

app.post('/api/wallet/send-crypto-legacy-disabled', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { coin, amount, recipientAddress, pin } = req.body || {};
  if (String(pin) !== user.pin) return res.status(400).json({ error: 'Incorrect 6-digit security PIN' });
  const amt = parseFloat(amount);
  if (!amt || amt <= 0 || !recipientAddress) return res.status(400).json({ error: 'Valid amount and recipient address required' });
  if (getBalance(user.id, coin) < amt) return res.status(400).json({ error: `Insufficient ${coin} balance` });

  adjustBalance(user.id, coin, -amt);
  const ref = `0x${crypto.randomBytes(12).toString('hex')}`;
  const tx: TransactionRecord = {
    id: `tx-${Date.now()}`,
    userId: user.id,
    reference: ref,
    type: 'crypto_transfer',
    category: 'Blockchain Transfer',
    coin: String(coin).toUpperCase(),
    amount: amt,
    status: 'successful',
    sender_name: user.name,
    to_address: recipientAddress,
    narration: `On-chain transfer to ${recipientAddress.slice(0, 10)}...`,
    created_at: new Date().toISOString(),
  };
  store.transactions.unshift(tx);
  saveStore(store);
  res.json({ message: 'Crypto transfer broadcast successfully', reference: ref, transactionId: ref, transaction: tx });
});

// Cards
app.get('/api/wallet/cards', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const cards = store.cards.filter((c) => c.userId === user.id).map(({ full_number: _f, cvv: _c, ...safe }) => safe);
  res.json(cards);
});

app.post('/api/wallet/cards/reveal', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { cardId, pin } = req.body || {};
  if (String(pin) !== user.pin) return res.status(400).json({ error: 'Invalid 6-digit PIN' });
  const card = store.cards.find((c) => c.id === cardId && c.userId === user.id);
  if (!card) return res.status(404).json({ error: 'Card not found' });
  res.json({ full_number: card.full_number, cvv: card.cvv, expiry: card.expiry });
});

app.put('/api/wallet/cards/:id/toggle-status', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { pin } = req.body || {};
  if (String(pin) !== user.pin) return res.status(400).json({ error: 'Invalid 6-digit PIN' });
  const card = store.cards.find((c) => c.id === req.params.id && c.userId === user.id);
  if (!card) return res.status(404).json({ error: 'Card not found' });
  card.status = card.status === 'active' ? 'frozen' : 'active';
  saveStore(store);
  res.json({ status: card.status });
});

app.put('/api/wallet/cards/:id/settings', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const card = store.cards.find((c) => c.id === req.params.id && c.userId === user.id);
  if (!card) return res.status(404).json({ error: 'Card not found' });
  Object.assign(card, req.body || {});
  saveStore(store);
  res.json({ message: 'Card settings updated' });
});

app.post('/api/wallet/cards/create', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { cardType = 'virtual', cardBrand = 'mastercard', deliveryStreet, deliveryState } = req.body || {};
  const last4 = String(Math.floor(1000 + Math.random() * 9000));
  const prefix = cardBrand === 'visa' ? '4532' : '5412';
  const full = `${prefix} ${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(1000 + Math.random() * 9000)} ${last4}`;
  const card: CardRecord = {
    id: `card-${Date.now()}`,
    userId: user.id,
    card_type: cardType,
    card_brand: cardBrand,
    masked_number: `${prefix} **** **** ${last4}`,
    full_number: full,
    cvv: String(Math.floor(100 + Math.random() * 900)),
    expiry: '11/29',
    holder_name: user.name.toUpperCase(),
    status: 'active',
    daily_limit: cardType === 'physical' ? 50000 : 25000,
    online_payments: true,
    international_payments: true,
    atm_withdrawals: true,
    delivery_address: deliveryStreet ? `${deliveryStreet}, ${deliveryState || ''}` : undefined,
    created_at: new Date().toISOString(),
  };
  store.cards.push(card);
  saveStore(store);
  res.json({ message: 'Card issued successfully', card });
});

// Vaults
app.get('/api/wallet/vaults', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  res.json(store.vaults.filter((v) => v.userId === user.id));
});

app.post('/api/wallet/vaults', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { name, targetAmount, currency = 'USD' } = req.body || {};
  if (!name || !targetAmount) return res.status(400).json({ error: 'Vault name and target amount required' });
  const vault: VaultRecord = {
    id: `vault-${Date.now()}`,
    userId: user.id,
    name: String(name),
    currency: String(currency).toUpperCase(),
    target_amount: parseFloat(targetAmount),
    current_balance: 0,
    created_at: new Date().toISOString(),
  };
  store.vaults.push(vault);
  saveStore(store);
  res.json(vault);
});

app.post('/api/wallet/vaults/:id/deposit', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const vault = store.vaults.find((v) => v.id === req.params.id && v.userId === user.id);
  if (!vault) return res.status(404).json({ error: 'Vault not found' });
  const amt = parseFloat(req.body?.amount);
  const currency = String(req.body?.currency || vault.currency).toUpperCase();
  if (!amt || amt <= 0) return res.status(400).json({ error: 'Valid amount required' });
  if (getBalance(user.id, currency) < amt) return res.status(400).json({ error: `Insufficient ${currency} balance` });

  adjustBalance(user.id, currency, -amt);
  vault.current_balance += amt;
  store.transactions.unshift({
    id: `tx-${Date.now()}`,
    userId: user.id,
    reference: `PGF-VLT-${Math.floor(100000 + Math.random() * 900000)}`,
    type: 'vault_deposit',
    category: 'Savings Vault',
    coin: currency,
    amount: amt,
    status: 'successful',
    recipient_name: vault.name,
    narration: `Allocated to ${vault.name}`,
    created_at: new Date().toISOString(),
  });
  saveStore(store);
  res.json(vault);
});

app.post('/api/wallet/vaults/:id/withdraw', requireAuth, requireVerifiedKYC, (_req, res) => {
  return res.status(403).json({ error: 'Contact support for withdrawals.' });
});

app.post('/api/wallet/vaults/:id/withdraw-legacy-disabled', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const vault = store.vaults.find((v) => v.id === req.params.id && v.userId === user.id);
  if (!vault) return res.status(404).json({ error: 'Vault not found' });
  const amt = parseFloat(req.body?.amount);
  const currency = String(req.body?.currency || vault.currency).toUpperCase();
  if (!amt || amt <= 0 || amt > vault.current_balance) return res.status(400).json({ error: 'Insufficient vault balance' });

  vault.current_balance -= amt;
  adjustBalance(user.id, currency, amt);
  store.transactions.unshift({
    id: `tx-${Date.now()}`,
    userId: user.id,
    reference: `PGF-VLT-${Math.floor(100000 + Math.random() * 900000)}`,
    type: 'vault_withdrawal',
    category: 'Savings Vault',
    coin: currency,
    amount: amt,
    status: 'successful',
    sender_name: vault.name,
    narration: `Withdrawn from ${vault.name}`,
    created_at: new Date().toISOString(),
  });
  saveStore(store);
  res.json(vault);
});

app.delete('/api/wallet/vaults/:id', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const idx = store.vaults.findIndex((v) => v.id === req.params.id && v.userId === user.id);
  if (idx === -1) return res.status(404).json({ error: 'Vault not found' });
  const [removed] = store.vaults.splice(idx, 1);
  if (removed.current_balance > 0) {
    adjustBalance(user.id, removed.currency, removed.current_balance);
  }
  saveStore(store);
  res.json({ message: 'Vault closed and funds returned' });
});

// Beneficiaries
app.get('/api/wallet/beneficiaries', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  res.json(store.beneficiaries.filter((b) => b.userId === user.id));
});

app.post('/api/wallet/beneficiaries', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { name, accountNumber, bankName } = req.body || {};
  if (!name || !accountNumber || !bankName) return res.status(400).json({ error: 'Missing beneficiary details' });
  const item: BeneficiaryRecord = {
    id: `ben-${Date.now()}`,
    userId: user.id,
    name: String(name),
    account_number: String(accountNumber),
    bank_name: String(bankName),
    created_at: new Date().toISOString(),
  };
  store.beneficiaries.push(item);
  saveStore(store);
  res.json(item);
});

app.delete('/api/wallet/beneficiaries/:id', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  store.beneficiaries = store.beneficiaries.filter((b) => !(b.id === req.params.id && b.userId === user.id));
  saveStore(store);
  res.json({ message: 'Deleted' });
});

// Loans
app.get('/api/wallet/loans', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  res.json(store.loans.filter((l) => l.userId === user.id));
});

app.post('/api/wallet/loan', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { amount, type = 'Personal Credit Line', duration = 90, reason = 'General liquidity' } = req.body || {};
  const amt = parseFloat(amount);
  if (!amt || amt < 100 || amt > 500000) return res.status(400).json({ error: 'Loan amount must be between $100 and $500,000' });
  const loan: LoanRecord = {
    id: `loan-${Date.now()}`,
    userId: user.id,
    user_name: user.name,
    user_email: user.email,
    amount: amt,
    repaid_amount: 0,
    type: String(type),
    duration: Number(duration),
    interest_rate: 5,
    reason: String(reason),
    status: 'pending',
    created_at: new Date().toISOString(),
  };
  store.loans.unshift(loan);
  saveStore(store);
  res.json({ message: 'Loan application submitted', loan });
});

app.post('/api/wallet/loans/:id/repay', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const loan = store.loans.find((l) => l.id === req.params.id && l.userId === user.id);
  if (!loan) return res.status(404).json({ error: 'Loan not found' });
  const amt = parseFloat(req.body?.amount);
  if (!amt || amt <= 0) return res.status(400).json({ error: 'Invalid repayment amount' });
  if (getBalance(user.id, 'USD') < amt) return res.status(400).json({ error: 'Insufficient USD balance' });

  adjustBalance(user.id, 'USD', -amt);
  loan.repaid_amount += amt;
  const totalDue = loan.amount * (1 + loan.interest_rate / 100);
  if (loan.repaid_amount >= totalDue) loan.status = 'repaid';
  store.transactions.unshift({
    id: `tx-${Date.now()}`,
    userId: user.id,
    reference: `PGF-LNR-${Math.floor(100000 + Math.random() * 900000)}`,
    type: 'loan_payment',
    category: 'Credit Repayment',
    coin: 'USD',
    amount: amt,
    status: 'successful',
    narration: `Loan repayment (${loan.type})`,
    created_at: new Date().toISOString(),
  });
  saveStore(store);
  res.json(loan);
});

// Investments
app.post('/api/wallet/invest', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { amount, currency = 'USD', planName, rate, period, duration } = req.body || {};
  const amt = parseFloat(amount);
  if (!amt || amt <= 0) return res.status(400).json({ error: 'Invalid investment amount' });
  if (getBalance(user.id, currency) < amt) return res.status(400).json({ error: `Insufficient ${currency} balance` });

  adjustBalance(user.id, currency, -amt);
  const ref = `PGF-INV-${Math.floor(100000 + Math.random() * 900000)}`;
  const tx: TransactionRecord = {
    id: `tx-${Date.now()}`,
    userId: user.id,
    reference: ref,
    type: 'investment',
    category: 'Institutional Portfolio',
    coin: String(currency).toUpperCase(),
    amount: amt,
    status: 'successful',
    narration: `Invested ${amt} ${currency} in ${planName}`,
    admin_note: JSON.stringify({ planName, rate, period, duration }),
    created_at: new Date().toISOString(),
  };
  store.transactions.unshift(tx);
  saveStore(store);
  res.json({ message: 'Investment activated', reference: ref, transaction: tx });
});

// Account Statement
app.get('/api/wallet/statement', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const userTxs = store.transactions
    .filter((t) => t.userId === user.id)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const usdBal = getBalance(user.id, 'USD');
  res.json({
    bankName: 'SECURITY FINANCE BANK OF NEW YORK',
    bankAddress: '100 Wall Street, Financial District, New York, NY 10005',
    bankPhone: '1-800-555-0194',
    accountHolder: user.name,
    accountNumber: user.account_number,
    accountType: 'Quantum Institutional Checking & Multi-Currency Vault',
    statementPeriod: 'Current Billing Cycle',
    generatedAt: new Date().toISOString(),
    userStreet: user.street,
    userCity: user.city,
    userState: user.state,
    userCountry: user.country,
    userZipcode: user.zipcode,
    userPhone: user.phone,
    openingBalance: Math.max(0, usdBal - 4500),
    closingBalance: usdBal,
    transactions: userTxs,
  });
});

// KYC
app.post('/api/kyc/upload', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  user.kyc_status = 'pending';
  user.kyc_doc_type = req.body?.docType || 'Passport';
  user.kyc_submitted_at = new Date().toISOString();
  store.notifications.unshift({
    id: `notif-${Date.now()}`,
    userId: user.id,
    type: 'kyc',
    title: 'KYC Documents Received',
    message: 'Your identity verification documents are under institutional compliance review.',
    read: false,
    timestamp: new Date().toISOString(),
  });
  saveStore(store);
  res.json({ message: 'KYC submitted successfully', user: sanitizeUser(user) });
});

// Chat
app.get('/api/chat/history', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  res.json(store.chats.filter((c) => c.userId === user.id));
});

app.post('/api/chat/send', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const msg = String(req.body?.message || '').trim();
  if (!msg) return res.status(400).json({ error: 'Empty message' });
  const record: ChatMessageRecord = {
    id: `chat-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    userId: user.id,
    user_name: user.name,
    user_email: user.email,
    sender: 'user',
    message: msg,
    created_at: new Date().toISOString(),
  };
  store.chats.push(record);
  saveStore(store);
  broadcastTypingStatus({ userId: user.id, userName: user.name, sender: 'user', isTyping: false });
  broadcastChatMessage(record);
  res.json(record);
});

app.post('/api/chat/admin-reply', requireAdmin, (req, res) => {
  const adminUser = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { userId, message } = req.body || {};
  const target = store.users.find((u) => u.id === userId);
  if (!target || !message) return res.status(400).json({ error: 'Invalid reply' });
  const record: ChatMessageRecord = {
    id: `chat-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    userId: target.id,
    user_name: target.name,
    user_email: target.email,
    sender: 'admin',
    message: String(message).trim(),
    created_at: new Date().toISOString(),
  };
  store.chats.push(record);
  saveStore(store);
  broadcastTypingStatus({ userId: target.id, userName: adminUser.name, sender: 'admin', isTyping: false });
  broadcastChatMessage(record);
  res.json(record);
});

// Client Withdrawal Requests (processed with live agent assistance)
app.get('/api/wallet/withdrawal-requests', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  res.json(
    store.withdrawalRequests
      .filter((w) => w.userId === user.id)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  );
});

app.post('/api/wallet/withdrawal-request', requireAuth, requireVerifiedKYC, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { method, currency, amount, destination, narration } = req.body || {};
  const amt = parseFloat(amount);
  const cur = String(currency || 'USD').trim().toUpperCase();
  const dest = String(destination || '').trim();
  const cleanMethod = String(method || 'Bank Transfer').trim();
  if (!cleanMethod || !dest || isNaN(amt) || amt <= 0) {
    return res.status(400).json({ error: 'Please specify a valid amount and destination.' });
  }

  const record: WithdrawalRequestRecord = {
    id: `wdr-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    userId: user.id,
    user_name: user.name,
    user_email: user.email,
    account_number: user.account_number,
    method: cleanMethod,
    currency: cur,
    amount: amt,
    destination: dest,
    narration: narration ? String(narration).trim() : undefined,
    status: 'pending',
    created_at: new Date().toISOString(),
  };
  store.withdrawalRequests.unshift(record);

  const summaryMsg = `Withdrawal Request [${cleanMethod}]: ${amt} ${cur} to ${dest}${
    record.narration ? ` — Note: ${record.narration}` : ''
  }`;
  const chatMsg: ChatMessageRecord = {
    id: `chat-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    userId: user.id,
    user_name: user.name,
    user_email: user.email,
    sender: 'user',
    message: summaryMsg,
    created_at: new Date().toISOString(),
  };
  store.chats.push(chatMsg);

  store.notifications.unshift({
    id: `notif-${Date.now()}`,
    userId: user.id,
    type: 'withdrawal',
    coin: cur,
    title: 'Withdrawal Request Submitted',
    message: `Your ${cleanMethod} withdrawal of ${amt} ${cur} has been routed to an agent for clearance.`,
    status: 'pending',
    read: false,
    timestamp: new Date().toISOString(),
  });

  saveStore(store);
  broadcastWithdrawalEvent('withdrawal:created', record);
  broadcastChatMessage(chatMsg);
  res.json({ request: record, chatMessage: chatMsg });
});

// Crypto addresses (public read for deposit views, admin write)
app.get('/api/admin/crypto-addresses', (_req, res) => {
  res.json(store.cryptoAddresses);
});

app.put('/api/admin/crypto-addresses/:coinId', requireAdmin, (req, res) => {
  const item = store.cryptoAddresses.find((c) => c.coin_id === req.params.coinId);
  if (!item) return res.status(404).json({ error: 'Coin address config not found' });
  if (req.body?.address) item.address = String(req.body.address).trim();
  saveStore(store);
  res.json(item);
});

// Admin Management
app.get('/api/admin/users', requireAdmin, (_req, res) => {
  res.json(store.users.map(sanitizeUser));
});

app.put('/api/admin/users/:id/suspend', requireAdmin, (req, res) => {
  const user = store.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  user.status = 'suspended';
  saveStore(store);
  res.json(sanitizeUser(user));
});

app.put('/api/admin/users/:id/unsuspend', requireAdmin, (req, res) => {
  const user = store.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  user.status = 'active';
  saveStore(store);
  res.json(sanitizeUser(user));
});

app.get('/api/admin/users/:id/balances', requireAdmin, (req, res) => {
  const user = store.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({
    user: sanitizeUser(user),
    balances: store.balances.filter((b) => b.userId === user.id),
    transactions: store.transactions.filter((t) => t.userId === user.id),
  });
});

app.put('/api/admin/users/:id/balances', requireAdmin, (req, res) => {
  const user = store.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { coin, balance, markAsTransaction, narration } = req.body || {};
  const nextVal = parseFloat(balance);
  if (!coin || isNaN(nextVal) || nextVal < 0) return res.status(400).json({ error: 'Invalid balance' });

  const prev = getBalance(user.id, coin);
  setBalance(user.id, coin, nextVal);

  if (markAsTransaction) {
    const diff = nextVal - prev;
    store.transactions.unshift({
      id: `tx-${Date.now()}`,
      userId: user.id,
      reference: `PGF-ADM-${Math.floor(100000 + Math.random() * 900000)}`,
      type: diff >= 0 ? 'admin_credit' : 'admin_debit',
      category: 'Institutional Adjustment',
      coin: String(coin).toUpperCase(),
      amount: Math.abs(diff),
      status: 'successful',
      narration: narration || (diff >= 0 ? 'Direct Institutional Credit' : 'Balance Adjustment'),
      created_at: new Date().toISOString(),
    });
  }
  saveStore(store);
  res.json({ balances: store.balances.filter((b) => b.userId === user.id) });
});

app.get('/api/admin/transactions', requireAdmin, (req, res) => {
  const status = req.query.status ? String(req.query.status) : 'all';
  let list = [...store.transactions].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
  if (status !== 'all') list = list.filter((t) => t.status === status);
  const enriched = list.map((t) => {
    const u = store.users.find((x) => x.id === t.userId);
    return { ...t, user_name: u?.name || 'User', user_email: u?.email || '' };
  });
  res.json(enriched);
});

app.put('/api/admin/transactions/:id', requireAdmin, (req, res) => {
  const tx = store.transactions.find((t) => t.id === req.params.id);
  if (!tx) return res.status(404).json({ error: 'Transaction not found' });
  const { amount, status, adminNote } = req.body || {};
  const prevStatus = tx.status;
  if (amount !== undefined && !isNaN(parseFloat(amount))) tx.amount = parseFloat(amount);
  if (status) tx.status = status;
  if (adminNote !== undefined) tx.admin_note = adminNote;
  if (prevStatus === 'pending' && status === 'successful' && tx.type === 'deposit' && tx.amount > 0) {
    adjustBalance(tx.userId, tx.coin, tx.amount);
  }
  saveStore(store);
  res.json(tx);
});

app.get('/api/admin/kyc', requireAdmin, (_req, res) => {
  res.json(
    store.users
      .filter((u) => !u.isAdmin && u.kyc_status !== 'unverified')
      .map(sanitizeUser)
  );
});

app.put('/api/admin/kyc/:id/approve', requireAdmin, (req, res) => {
  const user = store.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  user.kyc_status = 'approved';
  store.notifications.unshift({
    id: `notif-${Date.now()}`,
    userId: user.id,
    type: 'kyc',
    title: 'Identity Verification Approved',
    message: 'Your KYC verification is approved. Deposits and withdrawals are now unlocked.',
    status: 'approved',
    read: false,
    timestamp: new Date().toISOString(),
  });
  saveStore(store);
  const sanitized = sanitizeUser(user);
  broadcastToUser(user.id, { type: 'kyc:updated', payload: sanitized });
  res.json(sanitized);
});

app.put('/api/admin/kyc/:id/decline', requireAdmin, (req, res) => {
  const user = store.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  user.kyc_status = 'declined';
  store.notifications.unshift({
    id: `notif-${Date.now()}`,
    userId: user.id,
    type: 'kyc',
    title: 'Identity Verification Declined',
    message: 'Please review and resubmit your identity verification documents.',
    status: 'declined',
    read: false,
    timestamp: new Date().toISOString(),
  });
  saveStore(store);
  const sanitized = sanitizeUser(user);
  broadcastToUser(user.id, { type: 'kyc:updated', payload: sanitized });
  res.json(sanitized);
});

app.get('/api/admin/loans', requireAdmin, (_req, res) => {
  res.json(store.loans);
});

app.put('/api/admin/loans/:id/approve', requireAdmin, (req, res) => {
  const loan = store.loans.find((l) => l.id === req.params.id);
  if (!loan) return res.status(404).json({ error: 'Loan not found' });
  if (loan.status !== 'approved') {
    loan.status = 'approved';
    adjustBalance(loan.userId, 'USD', loan.amount);
    store.transactions.unshift({
      id: `tx-${Date.now()}`,
      userId: loan.userId,
      reference: `PGF-LN-${Math.floor(100000 + Math.random() * 900000)}`,
      type: 'loan',
      category: 'Credit Disbursement',
      coin: 'USD',
      amount: loan.amount,
      status: 'successful',
      narration: `Loan Disbursed: ${loan.type}`,
      created_at: new Date().toISOString(),
    });
  }
  saveStore(store);
  res.json(loan);
});

app.put('/api/admin/loans/:id/decline', requireAdmin, (req, res) => {
  const loan = store.loans.find((l) => l.id === req.params.id);
  if (!loan) return res.status(404).json({ error: 'Loan not found' });
  loan.status = 'declined';
  saveStore(store);
  res.json(loan);
});

app.get('/api/admin/check-deposits', requireAdmin, (_req, res) => {
  res.json(store.checkDeposits);
});

app.put('/api/admin/check-deposits/:id/approve', requireAdmin, (req, res) => {
  const item = store.checkDeposits.find((c) => c.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  if (item.status !== 'approved') {
    item.status = 'approved';
    adjustBalance(item.userId, item.currency, item.amount);
  }
  saveStore(store);
  res.json(item);
});

app.put('/api/admin/check-deposits/:id/decline', requireAdmin, (req, res) => {
  const item = store.checkDeposits.find((c) => c.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  item.status = 'declined';
  saveStore(store);
  res.json(item);
});

app.delete('/api/admin/check-deposits/:id', requireAdmin, (req, res) => {
  store.checkDeposits = store.checkDeposits.filter((c) => c.id !== req.params.id);
  saveStore(store);
  res.json({ message: 'Deleted' });
});

app.get('/api/admin/gift-cards', requireAdmin, (_req, res) => {
  res.json(store.giftCards);
});

app.put('/api/admin/gift-cards/:id/approve', requireAdmin, (req, res) => {
  const item = store.giftCards.find((c) => c.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  if (item.status !== 'approved') {
    item.status = 'approved';
    adjustBalance(item.userId, item.currency, item.amount);
  }
  saveStore(store);
  res.json(item);
});

app.put('/api/admin/gift-cards/:id/decline', requireAdmin, (req, res) => {
  const item = store.giftCards.find((c) => c.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  item.status = 'declined';
  saveStore(store);
  res.json(item);
});

app.delete('/api/admin/gift-cards/:id', requireAdmin, (req, res) => {
  store.giftCards = store.giftCards.filter((c) => c.id !== req.params.id);
  saveStore(store);
  res.json({ message: 'Deleted' });
});

app.get('/api/admin/chats', requireAdmin, (_req, res) => {
  res.json(store.chats);
});

app.get('/api/admin/withdrawal-requests', requireAdmin, (_req, res) => {
  res.json(
    [...store.withdrawalRequests].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
  );
});

app.put('/api/admin/withdrawal-requests/:id/approve', requireAdmin, (req, res) => {
  const item = store.withdrawalRequests.find((w) => w.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Withdrawal request not found' });
  if (item.status === 'approved') return res.json(item);

  const avail = getBalance(item.userId, item.currency);
  const force = Boolean(req.body?.force);
  if (!force && avail < item.amount) {
    return res.status(400).json({
      error: `Insufficient ${item.currency} balance (${avail.toLocaleString()} available vs ${item.amount.toLocaleString()} requested).`,
    });
  }

  if (avail >= item.amount) {
    adjustBalance(item.userId, item.currency, -item.amount);
  } else {
    setBalance(item.userId, item.currency, 0);
  }

  item.status = 'approved';
  item.admin_note = req.body?.adminNote ? String(req.body.adminNote).trim() : 'Approved and released by Settlement Desk';

  store.transactions.unshift({
    id: `tx-${Date.now()}`,
    userId: item.userId,
    reference: `PGF-WDR-${Math.floor(100000 + Math.random() * 900000)}`,
    type: 'withdrawal',
    category: item.method,
    coin: item.currency,
    amount: item.amount,
    status: 'successful',
    recipient_name: item.destination,
    bank_name: item.method,
    narration: item.narration || `${item.method} withdrawal released`,
    admin_note: item.admin_note,
    created_at: new Date().toISOString(),
  });

  const confirmChat: ChatMessageRecord = {
    id: `chat-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    userId: item.userId,
    user_name: item.user_name,
    user_email: item.user_email,
    sender: 'admin',
    message: `Your ${item.method} withdrawal of ${item.amount} ${item.currency} to ${item.destination} has been approved and released.`,
    created_at: new Date().toISOString(),
  };
  store.chats.push(confirmChat);

  store.notifications.unshift({
    id: `notif-${Date.now()}`,
    userId: item.userId,
    type: 'withdrawal',
    coin: item.currency,
    title: 'Withdrawal Approved',
    message: `${item.amount} ${item.currency} via ${item.method} has been approved and processed.`,
    status: 'successful',
    read: false,
    timestamp: new Date().toISOString(),
  });

  saveStore(store);
  broadcastWithdrawalEvent('withdrawal:updated', item);
  broadcastChatMessage(confirmChat);
  broadcastToUser(item.userId, { type: 'balance:updated', payload: { coin: item.currency } });
  res.json(item);
});

app.put('/api/admin/withdrawal-requests/:id/decline', requireAdmin, (req, res) => {
  const item = store.withdrawalRequests.find((w) => w.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Withdrawal request not found' });
  const reason = String(req.body?.reason || '').trim();
  item.status = 'declined';
  item.admin_note = reason || 'Verification required before release.';

  const noticeChat: ChatMessageRecord = {
    id: `chat-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    userId: item.userId,
    user_name: item.user_name,
    user_email: item.user_email,
    sender: 'admin',
    message: `Update on your ${item.method} withdrawal (${item.amount} ${item.currency}): ${item.admin_note}`,
    created_at: new Date().toISOString(),
  };
  store.chats.push(noticeChat);

  store.notifications.unshift({
    id: `notif-${Date.now()}`,
    userId: item.userId,
    type: 'withdrawal',
    coin: item.currency,
    title: 'Withdrawal Requires Review',
    message: `${item.method} withdrawal (${item.amount} ${item.currency}) declined: ${item.admin_note}`,
    status: 'failed',
    read: false,
    timestamp: new Date().toISOString(),
  });

  saveStore(store);
  broadcastWithdrawalEvent('withdrawal:updated', item);
  broadcastChatMessage(noticeChat);
  res.json(item);
});

function attachWebSocketServer(httpServer: http.Server) {
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws, req) => {
    try {
      const reqUrl = new URL(req.url || '/ws', `http://${req.headers.host || 'localhost'}`);
      const token = reqUrl.searchParams.get('token') || '';
      const userId = token ? store.sessions[token] : undefined;
      const user = userId ? store.users.find((u) => u.id === userId) : undefined;

      if (!user) {
        ws.close(4001, 'Unauthorized');
        return;
      }

      if (!userSockets.has(user.id)) userSockets.set(user.id, new Set());
      userSockets.get(user.id)!.add(ws);
      if (user.isAdmin) {
        adminSockets.add(ws);
      }

      sendWsPayload(ws, {
        type: 'ws:ready',
        payload: { userId: user.id, isAdmin: user.isAdmin },
      });

      ws.on('message', (raw) => {
        try {
          const parsed = JSON.parse(String(raw || '{}'));
          if (parsed?.type === 'ping') {
            sendWsPayload(ws, { type: 'pong' });
            return;
          }
          if (parsed?.type === 'chat:send') {
            const text = String(parsed.message || '').trim();
            if (!text) return;
            const record: ChatMessageRecord = {
              id: `chat-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
              userId: user.id,
              user_name: user.name,
              user_email: user.email,
              sender: 'user',
              message: text,
              created_at: new Date().toISOString(),
            };
            store.chats.push(record);
            saveStore(store);
            broadcastTypingStatus({ userId: user.id, userName: user.name, sender: 'user', isTyping: false });
            broadcastChatMessage(record);
          } else if (parsed?.type === 'chat:admin_reply' && user.isAdmin) {
            const targetId = String(parsed.userId || '');
            const text = String(parsed.message || '').trim();
            const target = store.users.find((u) => u.id === targetId);
            if (!target || !text) return;
            const record: ChatMessageRecord = {
              id: `chat-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
              userId: target.id,
              user_name: target.name,
              user_email: target.email,
              sender: 'admin',
              message: text,
              created_at: new Date().toISOString(),
            };
            store.chats.push(record);
            saveStore(store);
            broadcastTypingStatus({ userId: target.id, userName: user.name, sender: 'admin', isTyping: false });
            broadcastChatMessage(record);
          } else if (parsed?.type === 'chat:typing') {
            const isTyping = Boolean(parsed.isTyping);
            if (user.isAdmin && parsed.userId) {
              const targetId = String(parsed.userId);
              broadcastTypingStatus({
                userId: targetId,
                userName: user.name,
                sender: 'admin',
                isTyping,
              });
            } else {
              broadcastTypingStatus({
                userId: user.id,
                userName: user.name,
                sender: 'user',
                isTyping,
              });
            }
          }
        } catch {
          // ignore malformed WS frames
        }
      });

      ws.on('close', () => {
        const set = userSockets.get(user.id);
        if (set) {
          set.delete(ws);
          if (set.size === 0) {
            userSockets.delete(user.id);
            if (!user.isAdmin) {
              broadcastTypingStatus({
                userId: user.id,
                userName: user.name,
                sender: 'user',
                isTyping: false,
              });
            }
          }
        }
        adminSockets.delete(ws);
      });
    } catch {
      ws.close();
    }
  });
}

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const httpServer = http.createServer(app);
  attachWebSocketServer(httpServer);

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Security Finance Bank of New York running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
