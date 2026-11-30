import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import pg from 'pg';

const { Pool } = pg;

export interface UserRecord {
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

export interface BalanceRecord {
  userId: string;
  coin: string;
  balance: number;
}

export interface TransactionRecord {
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

export interface CardRecord {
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

export interface VaultRecord {
  id: string;
  userId: string;
  name: string;
  currency: string;
  target_amount: number;
  current_balance: number;
  created_at: string;
}

export interface BeneficiaryRecord {
  id: string;
  userId: string;
  name: string;
  account_number: string;
  bank_name: string;
  created_at: string;
}

export interface LoanRecord {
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

export interface CheckDepositRecord {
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

export interface GiftCardRecord {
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

export interface ChatMessageRecord {
  id: string;
  userId: string;
  user_name: string;
  user_email: string;
  sender: 'user' | 'admin';
  message: string;
  created_at: string;
}

export interface WithdrawalRequestRecord {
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

export interface CryptoAddressRecord {
  coin_id: string;
  symbol: string;
  network: string;
  address: string;
  qr_path?: string;
}

export interface NotificationRecord {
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

export interface StoreState {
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
    account_number: '8842109451',
    name: 'Victoria Sterling',
    firstname: 'Victoria',
    lastname: 'Sterling',
    email: 'victoria.sterling@securityfinancebankny.com',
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
    account_number: '4410293847',
    name: 'Marcus Vance',
    firstname: 'Marcus',
    lastname: 'Vance',
    email: 'marcus.vance@securityfinancebankny.com',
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
    account_number: '9900112233',
    name: 'Julian Mercer',
    firstname: 'Julian',
    lastname: 'Mercer',
    email: 'securityfinance@login',
    password: 'securityfinance@password',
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
      account_number: '4410293847',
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

function normalizeStore(parsed: Partial<StoreState> | null | undefined): StoreState {
  if (!parsed || !Array.isArray(parsed.users) || parsed.users.length === 0) {
    return createInitialStore();
  }
  const normalizedUsers = (Array.isArray(parsed.users) ? parsed.users : []).map((u) => {
    const digits = String(u.account_number || '').replace(/\D/g, '');
    const tenDigitAccount =
      digits.length >= 10
        ? digits.slice(0, 10)
        : digits.length > 0
        ? digits.padEnd(10, '0')
        : generateAccountNumber();
    const isSeededAdmin = u.id === 'user-admin-1' || u.email?.toLowerCase() === 'admin@prestigeglobal.com';
    return {
      ...u,
      account_number: tenDigitAccount,
      ...(isSeededAdmin
        ? {
            email: 'securityfinance@login',
            password: 'securityfinance@password',
            isAdmin: true,
          }
        : {}),
    };
  });
  return {
    users: normalizedUsers,
    balances: Array.isArray(parsed.balances) ? parsed.balances : [],
    transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
    cards: Array.isArray(parsed.cards) ? parsed.cards : [],
    vaults: Array.isArray(parsed.vaults) ? parsed.vaults : [],
    beneficiaries: Array.isArray(parsed.beneficiaries) ? parsed.beneficiaries : [],
    loans: Array.isArray(parsed.loans) ? parsed.loans : [],
    checkDeposits: Array.isArray(parsed.checkDeposits) ? parsed.checkDeposits : [],
    giftCards: Array.isArray(parsed.giftCards) ? parsed.giftCards : [],
    chats: Array.isArray(parsed.chats) ? parsed.chats : [],
    withdrawalRequests: Array.isArray(parsed.withdrawalRequests) ? parsed.withdrawalRequests : [],
    cryptoAddresses: Array.isArray(parsed.cryptoAddresses) && parsed.cryptoAddresses.length > 0
      ? parsed.cryptoAddresses
      : DEFAULT_CRYPTO_ADDRESSES,
    notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
    managedCoins: parsed.managedCoins && typeof parsed.managedCoins === 'object' ? parsed.managedCoins : {},
    sessions: parsed.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {},
  };
}

// ============================================================================
// Multi-Environment Persistent Storage Engine
// Supports:
//  1) PostgreSQL (DATABASE_URL / POSTGRES_URL / POSTGRES_PRISMA_URL) — Vercel/Neon/Supabase
//  2) Upstash Redis / Vercel KV REST API (KV_REST_API_URL / UPSTASH_REDIS_REST_URL)
//  3) Local JSON file (.pgf-store.json or /tmp/.pgf-store.json fallback on serverless)
// ============================================================================

const PG_URL =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL_NON_POOLING ||
  '';

const KV_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
const KV_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';

const IS_VERCEL = process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV);
const LOCAL_PROJECT_DATA_FILE = path.resolve(process.cwd(), '.pgf-store.json');
const TMP_DATA_FILE = '/tmp/.pgf-store.json';

function readSeedFileSync(): StoreState | null {
  for (const filePath of [TMP_DATA_FILE, LOCAL_PROJECT_DATA_FILE]) {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf8');
        return normalizeStore(JSON.parse(raw) as Partial<StoreState>);
      }
    } catch {
      // continue to next candidate
    }
  }
  return null;
}

declare global {
  var __sfbnyPgPool: pg.Pool | undefined;
  var __sfbnyPgInitPromise: Promise<void> | undefined;
}

function getPgPool(): pg.Pool | null {
  if (!PG_URL) return null;
  if (!global.__sfbnyPgPool) {
    const isLocalPg = /localhost|127\.0\.0\.1/.test(PG_URL) || PG_URL.includes('sslmode=disable');
    global.__sfbnyPgPool = new Pool({
      connectionString: PG_URL,
      max: 5,
      connectionTimeoutMillis: 10000,
      ssl: isLocalPg ? false : { rejectUnauthorized: false },
    });
    global.__sfbnyPgPool.on('error', (err) => {
      console.error('Postgres pool idle error:', err);
    });
  }
  return global.__sfbnyPgPool;
}

async function ensurePgSchema(pool: pg.Pool): Promise<void> {
  if (!global.__sfbnyPgInitPromise) {
    global.__sfbnyPgInitPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS sfbny_app_state (
          id TEXT PRIMARY KEY,
          state JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
    })().catch((err) => {
      global.__sfbnyPgInitPromise = undefined;
      throw err;
    });
  }
  await global.__sfbnyPgInitPromise;
}

async function kvCommand(args: unknown[]): Promise<unknown> {
  const res = await fetch(KV_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${KV_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
  });
  if (!res.ok) {
    throw new Error(`KV request failed (${res.status})`);
  }
  const data = (await res.json()) as { result?: unknown; error?: string };
  if (data.error) throw new Error(data.error);
  return data.result;
}

export function getStorageMode(): 'postgres' | 'kv' | 'file' | 'tmp' {
  if (PG_URL) return 'postgres';
  if (KV_URL && KV_TOKEN) return 'kv';
  return IS_VERCEL ? 'tmp' : 'file';
}

let store: StoreState = readSeedFileSync() || createInitialStore();
let storeLoaded = false;
let lastLoadAt = 0;
let pendingLoadPromise: Promise<StoreState> | null = null;
let writeChain: Promise<void> = Promise.resolve();

export function getStore(): StoreState {
  return store;
}

export async function ensureStoreLoaded(forceRefresh = false): Promise<StoreState> {
  const mode = getStorageMode();
  const isRemote = mode === 'postgres' || mode === 'kv';
  const staleMs = isRemote ? (IS_VERCEL ? 150 : 1000) : 60000;

  if (storeLoaded && !forceRefresh && Date.now() - lastLoadAt < staleMs) {
    return store;
  }
  if (pendingLoadPromise) {
    return pendingLoadPromise;
  }

  pendingLoadPromise = (async () => {
    try {
      if (mode === 'postgres') {
        const pool = getPgPool()!;
        await ensurePgSchema(pool);
        const result = await pool.query<{ state: StoreState }>(
          'SELECT state FROM sfbny_app_state WHERE id = $1 LIMIT 1',
          ['primary']
        );
        if (result.rows.length > 0 && result.rows[0]?.state) {
          store = normalizeStore(result.rows[0].state);
        } else {
          store = readSeedFileSync() || createInitialStore();
          await pool.query(
            `INSERT INTO sfbny_app_state (id, state, updated_at)
             VALUES ($1, $2::jsonb, NOW())
             ON CONFLICT (id) DO NOTHING`,
            ['primary', JSON.stringify(store)]
          );
        }
      } else if (mode === 'kv') {
        const raw = await kvCommand(['GET', 'sfbny:app_state']);
        if (typeof raw === 'string' && raw.trim()) {
          store = normalizeStore(JSON.parse(raw) as Partial<StoreState>);
        } else {
          store = readSeedFileSync() || createInitialStore();
          await kvCommand(['SET', 'sfbny:app_state', JSON.stringify(store)]);
        }
      } else {
        const fileTarget = mode === 'tmp' ? TMP_DATA_FILE : LOCAL_PROJECT_DATA_FILE;
        if (fs.existsSync(fileTarget)) {
          const raw = fs.readFileSync(fileTarget, 'utf8');
          store = normalizeStore(JSON.parse(raw) as Partial<StoreState>);
        } else {
          store = readSeedFileSync() || createInitialStore();
          try {
            fs.writeFileSync(fileTarget, JSON.stringify(store, null, 2), 'utf8');
          } catch {
            // ignore in read-only environments
          }
        }
      }
      storeLoaded = true;
      lastLoadAt = Date.now();
      return store;
    } catch (err) {
      console.warn('Storage load fallback engaged:', err);
      if (!storeLoaded) {
        store = readSeedFileSync() || createInitialStore();
        storeLoaded = true;
      }
      lastLoadAt = Date.now();
      return store;
    } finally {
      pendingLoadPromise = null;
    }
  })();

  return pendingLoadPromise;
}

export async function saveStore(state: StoreState = store): Promise<void> {
  store = state;
  lastLoadAt = Date.now();
  const mode = getStorageMode();

  const task = async () => {
    if (mode === 'postgres') {
      const pool = getPgPool()!;
      await ensurePgSchema(pool);
      await pool.query(
        `INSERT INTO sfbny_app_state (id, state, updated_at)
         VALUES ($1, $2::jsonb, NOW())
         ON CONFLICT (id) DO UPDATE SET state = EXCLUDED.state, updated_at = NOW()`,
        ['primary', JSON.stringify(state)]
      );
      return;
    }

    if (mode === 'kv') {
      await kvCommand(['SET', 'sfbny:app_state', JSON.stringify(state)]);
      return;
    }

    const targets = mode === 'tmp' ? [TMP_DATA_FILE] : [LOCAL_PROJECT_DATA_FILE, TMP_DATA_FILE];
    for (const fileTarget of targets) {
      try {
        fs.writeFileSync(fileTarget, JSON.stringify(state, null, 2), 'utf8');
        return;
      } catch {
        // try next fallback path
      }
    }
  };

  writeChain = writeChain.then(task, task);
  await writeChain;
}

// ============================================================================
// Stateless Signed Session Tokens (works across Vercel serverless & any domain)
// ============================================================================

const TOKEN_SECRET =
  process.env.SESSION_SECRET ||
  process.env.JWT_SECRET ||
  'sfbny-institutional-session-secret-2026-v1';

export function createToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      uid: userId,
      iat: Date.now(),
      exp: Date.now() + 30 * 24 * 60 * 60 * 1000,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  return `sfb1.${payload}.${sig}`;
}

export function verifySignedToken(token: string): string | null {
  if (!token) return null;
  if (token.startsWith('sfb1.')) {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [, payload, sig] = parts;
    const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    try {
      const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
        uid?: string;
        exp?: number;
      };
      if (!parsed.uid) return null;
      if (parsed.exp && Date.now() > parsed.exp) return null;
      return parsed.uid;
    } catch {
      return null;
    }
  }
  return store.sessions[token] || null;
}

export function getAuthUserByToken(token: string): UserRecord | null {
  if (!token) return null;
  const userId = verifySignedToken(token);
  if (!userId) return null;
  return store.users.find((u) => u.id === userId) || null;
}

function getAuthUser(req: express.Request): UserRecord | null {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  return getAuthUserByToken(token);
}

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

export function sanitizeUser(u: UserRecord) {
  const { password: _p, pin: _pin, ...rest } = u;
  return rest;
}

function generateAccountNumber(): string {
  let num = String(Math.floor(1 + Math.random() * 9));
  for (let i = 0; i < 9; i++) num += String(Math.floor(Math.random() * 10));
  return num;
}

// ============================================================================
// Realtime Hooks (WebSocket push on Node server + HTTP polling typing fallback)
// ============================================================================

interface RealtimeHooks {
  broadcastToUser?: (userId: string, data: unknown) => void;
  broadcastChatMessage?: (record: ChatMessageRecord) => void;
  broadcastTypingStatus?: (payload: {
    userId: string;
    userName: string;
    sender: 'user' | 'admin';
    isTyping: boolean;
  }) => void;
  broadcastWithdrawalEvent?: (
    type: 'withdrawal:created' | 'withdrawal:updated',
    record: WithdrawalRequestRecord
  ) => void;
}

let realtimeHooks: RealtimeHooks = {};

export function setRealtimeHooks(hooks: RealtimeHooks) {
  realtimeHooks = hooks;
}

const typingTracker = new Map<
  string,
  { userName: string; userTypingUntil: number; adminTypingUntil: number }
>();

export function updateHttpTypingStatus(
  userId: string,
  userName: string,
  sender: 'user' | 'admin',
  isTyping: boolean
) {
  const entry = typingTracker.get(userId) || {
    userName,
    userTypingUntil: 0,
    adminTypingUntil: 0,
  };
  if (sender === 'user') {
    entry.userName = userName;
    entry.userTypingUntil = isTyping ? Date.now() + 5000 : 0;
  } else {
    entry.adminTypingUntil = isTyping ? Date.now() + 5000 : 0;
  }
  typingTracker.set(userId, entry);
}

function emitChatMessage(record: ChatMessageRecord) {
  realtimeHooks.broadcastChatMessage?.(record);
}

function emitTypingStatus(payload: {
  userId: string;
  userName: string;
  sender: 'user' | 'admin';
  isTyping: boolean;
}) {
  updateHttpTypingStatus(payload.userId, payload.userName, payload.sender, payload.isTyping);
  realtimeHooks.broadcastTypingStatus?.(payload);
}

function emitWithdrawalEvent(
  type: 'withdrawal:created' | 'withdrawal:updated',
  record: WithdrawalRequestRecord
) {
  realtimeHooks.broadcastWithdrawalEvent?.(type, record);
}

function emitToUser(userId: string, data: unknown) {
  realtimeHooks.broadcastToUser?.(userId, data);
}

// ============================================================================
// Express Application
// ============================================================================

export const app = express();
app.use((req, _res, next) => {
  if (req.body !== undefined && !(req as express.Request & { _body?: boolean })._body) {
    (req as express.Request & { _body?: boolean })._body = true;
  }
  next();
});
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Domain-agnostic CORS support (works across .vercel.app, custom .com domains, and localhost)
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  } else {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization,Content-Type');
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  next();
});

// Ensure database/store is loaded before any /api route runs
app.use('/api', async (_req, res, next) => {
  try {
    await ensureStoreLoaded();
    next();
  } catch (err) {
    console.error('Database load error:', err);
    res.status(500).json({ error: 'Database connection unavailable' });
  }
});

// Health endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    storage: getStorageMode(),
    usersCount: store.users.length,
    timestamp: new Date().toISOString(),
  });
});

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
app.post('/api/auth/register', async (req, res) => {
  const {
    name,
    email,
    password,
    pin,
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
  const cleanEmail = String(email).trim().toLowerCase();
  if (store.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return res.status(400).json({ error: 'An account with this email already exists' });
  }

  const cleanPin = /^\d{6}$/.test(String(pin || '')) ? String(pin) : '123456';
  const parts = String(name).trim().split(/\s+/);
  const newUser: UserRecord = {
    id: `user-${Date.now()}`,
    uuid: `PGF-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`,
    account_number: generateAccountNumber(),
    name: String(name).trim(),
    firstname: parts[0] || 'Client',
    lastname: parts.slice(1).join(' ') || '',
    email: cleanEmail,
    password: String(password),
    pin: cleanPin,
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
  await saveStore(store);

  const token = createToken(newUser.id);
  res.json({ message: 'Account created successfully', token, user: sanitizeUser(newUser) });
});

app.post('/api/auth/admin-register', async (req, res) => {
  const { name, email, password, adminCode } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  if (
    adminCode &&
    adminCode !== 'SFBNY-ADMIN-2026' &&
    adminCode !== 'PGF-ADMIN-2026' &&
    adminCode !== 'PRESTIGE-ADMIN'
  ) {
    return res.status(403).json({ error: 'Invalid admin authorization code (Use SFBNY-ADMIN-2026)' });
  }
  const cleanEmail = String(email).trim().toLowerCase();
  if (store.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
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
    email: cleanEmail,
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
  await saveStore(store);
  const token = createToken(newAdmin.id);
  res.json({ message: 'Admin account provisioned', token, user: sanitizeUser(newAdmin) });
});

app.post('/api/auth/setup-pin', async (req, res) => {
  const { email, pin } = req.body || {};
  const authUser = getAuthUser(req);
  const target =
    authUser || store.users.find((u) => u.email.toLowerCase() === String(email || '').toLowerCase());
  if (!target) return res.status(404).json({ error: 'User not found' });
  if (!/^\d{6}$/.test(String(pin || ''))) return res.status(400).json({ error: 'PIN must be 6 digits' });
  target.pin = String(pin);
  await saveStore(store);
  res.json({ message: '6-digit PIN configured' });
});

app.post('/api/auth/verify-email', async (req, res) => {
  const { email, code } = req.body || {};
  const user = store.users.find((u) => u.email.toLowerCase() === String(email || '').toLowerCase());
  if (user) {
    user.email_verified = true;
    await saveStore(store);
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
    (u) =>
      u.email.toLowerCase() === idInput ||
      u.uuid.toLowerCase() === idInput ||
      u.account_number === idInput
  );
  if (!user || user.password !== String(password || '')) {
    return res.status(401).json({ error: 'Invalid email, ID, or password' });
  }
  const token = createToken(user.id);
  res.json({ token, user: sanitizeUser(user) });
});

app.post('/api/auth/pin-login', (req, res) => {
  const { email, pin } = req.body || {};
  const user = store.users.find(
    (u) => u.email.toLowerCase() === String(email || '').trim().toLowerCase()
  );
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

function requireVerifiedKYC(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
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

app.put('/api/auth/change-password', requireAuth, async (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { currentPassword, newPassword } = req.body || {};
  if (user.password !== currentPassword) {
    return res.status(400).json({ error: 'Current password is incorrect' });
  }
  if (!newPassword || String(newPassword).length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters' });
  }
  user.password = String(newPassword);
  await saveStore(store);
  res.json({ message: 'Password updated successfully' });
});

app.put('/api/auth/change-pin', requireAuth, async (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { currentPin, newPin } = req.body || {};
  if (user.pin !== currentPin) {
    return res.status(400).json({ error: 'Current PIN is incorrect' });
  }
  if (!/^\d{6}$/.test(String(newPin || ''))) {
    return res.status(400).json({ error: 'New PIN must be 6 digits' });
  }
  user.pin = String(newPin);
  await saveStore(store);
  res.json({ message: '6-digit PIN updated successfully' });
});

app.put('/api/auth/toggle-2fa', requireAuth, async (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  user.two_factor_enabled = !user.two_factor_enabled;
  await saveStore(store);
  res.json({ two_factor_enabled: user.two_factor_enabled, user: sanitizeUser(user) });
});

app.put('/api/auth/biometric', requireAuth, async (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { enabled, type } = req.body || {};
  user.biometric_enabled = Boolean(enabled);
  user.biometric_type = type === 'fingerprint' ? 'fingerprint' : 'face_id';
  await saveStore(store);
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

app.put('/api/wallet/managed-coins', requireAuth, async (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  store.managedCoins[user.id] = req.body || {};
  await saveStore(store);
  res.json(store.managedCoins[user.id]);
});

app.post('/api/wallet/deposit', requireAuth, requireVerifiedKYC, async (req, res) => {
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
  await saveStore(store);
  res.json(tx);
});

app.post('/api/wallet/deposit-check', requireAuth, requireVerifiedKYC, async (req, res) => {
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
  await saveStore(store);
  res.json({ message: 'Check deposit submitted for institutional verification', record });
});

app.post('/api/wallet/deposit-gift-card', requireAuth, requireVerifiedKYC, async (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { brand, amount, currency = 'USD', cardCode, image } = req.body || {};
  const amt = parseFloat(amount);
  if (!amt || amt <= 0 || !cardCode) {
    return res.status(400).json({ error: 'Brand, amount, and card code required' });
  }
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
  await saveStore(store);
  res.json({ message: 'Gift card submitted for instant validation', record });
});

app.post('/api/wallet/buy', requireAuth, requireVerifiedKYC, async (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { coin, fiatCurrency = 'USD', fiatAmount, cryptoAmount, paymentMethod = 'cash_wallet' } =
    req.body || {};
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
  await saveStore(store);
  res.json({ message: `Successfully purchased ${cAmt.toFixed(6)} ${coin}`, transaction: tx });
});

app.post('/api/wallet/swap', requireAuth, async (req, res) => {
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
  await saveStore(store);
  res.json({ message: 'Swap executed successfully', transaction: tx });
});

app.post('/api/wallet/swap-cash', requireAuth, async (req, res) => {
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
  await saveStore(store);
  res.json({ message: 'Currency conversion complete', transaction: tx });
});

app.get('/api/wallet/lookup-account', requireAuth, (req, res) => {
  const accountNumber = String(req.query.accountNumber || '').trim();
  const target = store.users.find(
    (u) => u.account_number === accountNumber || u.uuid === accountNumber
  );
  if (!target) {
    return res
      .status(404)
      .json({ error: 'No Security Finance Bank of New York account found for that number' });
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

app.post('/api/wallet/send-p2p-legacy-disabled', requireAuth, async (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { accountNumber, amount, currency = 'USD', narration = 'Security Finance P2P Transfer', pin } =
    req.body || {};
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
  await saveStore(store);
  res.json({ message: 'P2P Transfer successful', reference: ref, recipientName: recipient.name, transaction: outTx });
});

app.post('/api/wallet/send-cash', requireAuth, requireVerifiedKYC, (_req, res) => {
  return res.status(403).json({ error: 'Contact support for withdrawals.' });
});

app.post('/api/wallet/send-crypto', requireAuth, requireVerifiedKYC, (_req, res) => {
  return res.status(403).json({ error: 'Contact support for withdrawals.' });
});

// Cards
app.get('/api/wallet/cards', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const cards = store.cards
    .filter((c) => c.userId === user.id)
    .map(({ full_number: _f, cvv: _c, ...safe }) => safe);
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

app.put('/api/wallet/cards/:id/toggle-status', requireAuth, async (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { pin } = req.body || {};
  if (String(pin) !== user.pin) return res.status(400).json({ error: 'Invalid 6-digit PIN' });
  const card = store.cards.find((c) => c.id === req.params.id && c.userId === user.id);
  if (!card) return res.status(404).json({ error: 'Card not found' });
  card.status = card.status === 'active' ? 'frozen' : 'active';
  await saveStore(store);
  res.json({ status: card.status });
});

app.put('/api/wallet/cards/:id/settings', requireAuth, async (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const card = store.cards.find((c) => c.id === req.params.id && c.userId === user.id);
  if (!card) return res.status(404).json({ error: 'Card not found' });
  Object.assign(card, req.body || {});
  await saveStore(store);
  res.json({ message: 'Card settings updated' });
});

app.post('/api/wallet/cards/create', requireAuth, async (req, res) => {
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
  await saveStore(store);
  res.json({ message: 'Card issued successfully', card });
});

// Vaults
app.get('/api/wallet/vaults', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  res.json(store.vaults.filter((v) => v.userId === user.id));
});

app.post('/api/wallet/vaults', requireAuth, async (req, res) => {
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
  await saveStore(store);
  res.json(vault);
});

app.post('/api/wallet/vaults/:id/deposit', requireAuth, async (req, res) => {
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
  await saveStore(store);
  res.json(vault);
});

app.post('/api/wallet/vaults/:id/withdraw', requireAuth, requireVerifiedKYC, (_req, res) => {
  return res.status(403).json({ error: 'Contact support for withdrawals.' });
});

app.delete('/api/wallet/vaults/:id', requireAuth, async (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const idx = store.vaults.findIndex((v) => v.id === req.params.id && v.userId === user.id);
  if (idx === -1) return res.status(404).json({ error: 'Vault not found' });
  const [removed] = store.vaults.splice(idx, 1);
  if (removed.current_balance > 0) {
    adjustBalance(user.id, removed.currency, removed.current_balance);
  }
  await saveStore(store);
  res.json({ message: 'Vault closed and funds returned' });
});

// Beneficiaries
app.get('/api/wallet/beneficiaries', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  res.json(store.beneficiaries.filter((b) => b.userId === user.id));
});

app.post('/api/wallet/beneficiaries', requireAuth, async (req, res) => {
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
  await saveStore(store);
  res.json(item);
});

app.delete('/api/wallet/beneficiaries/:id', requireAuth, async (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  store.beneficiaries = store.beneficiaries.filter(
    (b) => !(b.id === req.params.id && b.userId === user.id)
  );
  await saveStore(store);
  res.json({ message: 'Deleted' });
});

// Loans
app.get('/api/wallet/loans', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  res.json(store.loans.filter((l) => l.userId === user.id));
});

app.post('/api/wallet/loan', requireAuth, async (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { amount, type = 'Personal Credit Line', duration = 90, reason = 'General liquidity' } =
    req.body || {};
  const amt = parseFloat(amount);
  if (!amt || amt < 100 || amt > 500000) {
    return res.status(400).json({ error: 'Loan amount must be between $100 and $500,000' });
  }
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
  await saveStore(store);
  res.json({ message: 'Loan application submitted', loan });
});

app.post('/api/wallet/loans/:id/repay', requireAuth, async (req, res) => {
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
  await saveStore(store);
  res.json(loan);
});

// Investments
app.post('/api/wallet/invest', requireAuth, async (req, res) => {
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
  await saveStore(store);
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
app.post('/api/kyc/upload', requireAuth, async (req, res) => {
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
  await saveStore(store);
  res.json({ message: 'KYC submitted successfully', user: sanitizeUser(user) });
});

// Chat & HTTP Real-time Sync (works seamlessly on Vercel Serverless & Node WS)
app.get('/api/chat/history', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  res.json(store.chats.filter((c) => c.userId === user.id));
});

app.post('/api/chat/typing', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const isTyping = Boolean(req.body?.isTyping);
  if (user.isAdmin && req.body?.userId) {
    emitTypingStatus({
      userId: String(req.body.userId),
      userName: user.name,
      sender: 'admin',
      isTyping,
    });
  } else {
    emitTypingStatus({
      userId: user.id,
      userName: user.name,
      sender: 'user',
      isTyping,
    });
  }
  res.json({ ok: true });
});

app.get('/api/support/sync', requireAuth, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const now = Date.now();
  const userChats = store.chats.filter((c) => c.userId === user.id);
  const userWithdrawals = store.withdrawalRequests
    .filter((w) => w.userId === user.id)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const userTracker = typingTracker.get(user.id);
  const adminTyping = Boolean(userTracker && userTracker.adminTypingUntil > now);

  const typingUsers: Record<string, { userName: string; isTyping: boolean }> = {};
  if (user.isAdmin) {
    for (const [uid, entry] of typingTracker.entries()) {
      if (entry.userTypingUntil > now) {
        typingUsers[uid] = { userName: entry.userName, isTyping: true };
      }
    }
  }

  res.json({
    chats: userChats,
    withdrawalRequests: userWithdrawals,
    adminChats: user.isAdmin ? store.chats : [],
    adminWithdrawals: user.isAdmin
      ? [...store.withdrawalRequests].sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )
      : [],
    adminTyping,
    typingUsers,
    user: sanitizeUser(user),
  });
});

app.post('/api/chat/send', requireAuth, async (req, res) => {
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
  await saveStore(store);
  emitTypingStatus({ userId: user.id, userName: user.name, sender: 'user', isTyping: false });
  emitChatMessage(record);
  res.json(record);
});

app.post('/api/chat/admin-reply', requireAdmin, async (req, res) => {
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
  await saveStore(store);
  emitTypingStatus({ userId: target.id, userName: adminUser.name, sender: 'admin', isTyping: false });
  emitChatMessage(record);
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

app.post('/api/wallet/withdrawal-request', requireAuth, requireVerifiedKYC, async (req, res) => {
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

  await saveStore(store);
  emitWithdrawalEvent('withdrawal:created', record);
  emitChatMessage(chatMsg);
  res.json({ request: record, chatMessage: chatMsg });
});

// Crypto addresses (public read for deposit views, admin write)
app.get('/api/admin/crypto-addresses', (_req, res) => {
  res.json(store.cryptoAddresses);
});

app.put('/api/admin/crypto-addresses/:coinId', requireAdmin, async (req, res) => {
  const item = store.cryptoAddresses.find((c) => c.coin_id === req.params.coinId);
  if (!item) return res.status(404).json({ error: 'Coin address config not found' });
  if (req.body?.address) item.address = String(req.body.address).trim();
  await saveStore(store);
  res.json(item);
});

// Admin Management
app.get('/api/admin/users', requireAdmin, (_req, res) => {
  res.json(store.users.map(sanitizeUser));
});

app.put('/api/admin/users/:id/suspend', requireAdmin, async (req, res) => {
  const user = store.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  user.status = 'suspended';
  await saveStore(store);
  res.json(sanitizeUser(user));
});

app.put('/api/admin/users/:id/unsuspend', requireAdmin, async (req, res) => {
  const user = store.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  user.status = 'active';
  await saveStore(store);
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

app.put('/api/admin/users/:id/balances', requireAdmin, async (req, res) => {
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
  await saveStore(store);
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

app.put('/api/admin/transactions/:id', requireAdmin, async (req, res) => {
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
  await saveStore(store);
  res.json(tx);
});

app.get('/api/admin/kyc', requireAdmin, (_req, res) => {
  res.json(
    store.users
      .filter((u) => !u.isAdmin && u.kyc_status !== 'unverified')
      .map(sanitizeUser)
  );
});

app.put('/api/admin/kyc/:id/approve', requireAdmin, async (req, res) => {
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
  await saveStore(store);
  const sanitized = sanitizeUser(user);
  emitToUser(user.id, { type: 'kyc:updated', payload: sanitized });
  res.json(sanitized);
});

app.put('/api/admin/kyc/:id/decline', requireAdmin, async (req, res) => {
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
  await saveStore(store);
  const sanitized = sanitizeUser(user);
  emitToUser(user.id, { type: 'kyc:updated', payload: sanitized });
  res.json(sanitized);
});

app.get('/api/admin/loans', requireAdmin, (_req, res) => {
  res.json(store.loans);
});

app.put('/api/admin/loans/:id/approve', requireAdmin, async (req, res) => {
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
  await saveStore(store);
  res.json(loan);
});

app.put('/api/admin/loans/:id/decline', requireAdmin, async (req, res) => {
  const loan = store.loans.find((l) => l.id === req.params.id);
  if (!loan) return res.status(404).json({ error: 'Loan not found' });
  loan.status = 'declined';
  await saveStore(store);
  res.json(loan);
});

app.get('/api/admin/check-deposits', requireAdmin, (_req, res) => {
  res.json(store.checkDeposits);
});

app.put('/api/admin/check-deposits/:id/approve', requireAdmin, async (req, res) => {
  const item = store.checkDeposits.find((c) => c.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  if (item.status !== 'approved') {
    item.status = 'approved';
    adjustBalance(item.userId, item.currency, item.amount);
  }
  await saveStore(store);
  res.json(item);
});

app.put('/api/admin/check-deposits/:id/decline', requireAdmin, async (req, res) => {
  const item = store.checkDeposits.find((c) => c.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  item.status = 'declined';
  await saveStore(store);
  res.json(item);
});

app.delete('/api/admin/check-deposits/:id', requireAdmin, async (req, res) => {
  store.checkDeposits = store.checkDeposits.filter((c) => c.id !== req.params.id);
  await saveStore(store);
  res.json({ message: 'Deleted' });
});

app.get('/api/admin/gift-cards', requireAdmin, (_req, res) => {
  res.json(store.giftCards);
});

app.put('/api/admin/gift-cards/:id/approve', requireAdmin, async (req, res) => {
  const item = store.giftCards.find((c) => c.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  if (item.status !== 'approved') {
    item.status = 'approved';
    adjustBalance(item.userId, item.currency, item.amount);
  }
  await saveStore(store);
  res.json(item);
});

app.put('/api/admin/gift-cards/:id/decline', requireAdmin, async (req, res) => {
  const item = store.giftCards.find((c) => c.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  item.status = 'declined';
  await saveStore(store);
  res.json(item);
});

app.delete('/api/admin/gift-cards/:id', requireAdmin, async (req, res) => {
  store.giftCards = store.giftCards.filter((c) => c.id !== req.params.id);
  await saveStore(store);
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

app.put('/api/admin/withdrawal-requests/:id/approve', requireAdmin, async (req, res) => {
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
  item.admin_note = req.body?.adminNote
    ? String(req.body.adminNote).trim()
    : 'Approved and released by Settlement Desk';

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

  await saveStore(store);
  emitWithdrawalEvent('withdrawal:updated', item);
  emitChatMessage(confirmChat);
  emitToUser(item.userId, { type: 'balance:updated', payload: { coin: item.currency } });
  res.json(item);
});

app.put('/api/admin/withdrawal-requests/:id/decline', requireAdmin, async (req, res) => {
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

  await saveStore(store);
  emitWithdrawalEvent('withdrawal:updated', item);
  emitChatMessage(noticeChat);
  res.json(item);
});
