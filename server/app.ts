import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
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
  systemSigningKey?: string;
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
    const isLegacySeededAdmin = u.email?.toLowerCase() === 'admin@prestigeglobal.com';
    return {
      ...u,
      account_number: tenDigitAccount,
      ...(isLegacySeededAdmin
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
    systemSigningKey: typeof parsed.systemSigningKey === 'string' && parsed.systemSigningKey ? parsed.systemSigningKey : undefined,
  };
}

// ============================================================================
// Multi-Environment Persistent Storage Engine
// Supports:
//  1) PostgreSQL (DATABASE_URL / POSTGRES_URL / NEON_DATABASE_URL / etc.)
//  2) Upstash Redis / Vercel KV REST API (KV_REST_API_URL / UPSTASH_REDIS_REST_URL)
//  3) Local JSON file (.pgf-store.json or /tmp/.pgf-store.json fallback on serverless)
// ============================================================================

function getPgUrl(): string {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.NEON_DATABASE_URL ||
    process.env.DATABASE_URL_UNPOOLED ||
    process.env.DIRECT_URL ||
    process.env.POSTGRES_URL_POOLING ||
    process.env.POSTGRES_URL_NO_SSL ||
    process.env.SUPABASE_DB_URL ||
    process.env.SUPABASE_DATABASE_URL ||
    process.env.STORAGE_URL ||
    process.env.PG_URL ||
    ''
  ).trim();
}

function getKvCredentials(): { url: string; token: string } {
  return {
    url: (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim(),
    token: (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim(),
  };
}

const IS_VERCEL = process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV);
const SERVER_APP_DIR = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_PROJECT_DATA_FILE = path.resolve(process.cwd(), '.pgf-store.json');
const MODULE_RELATIVE_DATA_FILE = path.resolve(SERVER_APP_DIR, '../.pgf-store.json');
const TMP_DATA_FILE = '/tmp/.pgf-store.json';

function getSeedFileCandidates(): string[] {
  const unique = new Set<string>(
    IS_VERCEL
      ? [TMP_DATA_FILE, LOCAL_PROJECT_DATA_FILE, MODULE_RELATIVE_DATA_FILE]
      : [LOCAL_PROJECT_DATA_FILE, MODULE_RELATIVE_DATA_FILE, TMP_DATA_FILE]
  );
  return Array.from(unique);
}

function readSeedFileSync(): StoreState | null {
  for (const filePath of getSeedFileCandidates()) {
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

function writeFileAtomically(fileTarget: string, content: string): void {
  const dir = path.dirname(fileTarget);
  const tmpTarget = path.join(dir, `.${path.basename(fileTarget)}.${process.pid}.${Date.now()}.tmp`);
  fs.writeFileSync(tmpTarget, content, 'utf8');
  fs.renameSync(tmpTarget, fileTarget);
}

declare global {
  var __sfbnyPgPool: pg.Pool | undefined;
  var __sfbnyPgPoolUrl: string | undefined;
  var __sfbnyPgInitPromise: Promise<void> | undefined;
}

function normalizePgPoolConfig(rawUrl: string): pg.PoolConfig {
  const isLocalHost = /localhost|127\.0\.0\.1/.test(rawUrl);
  let connectionString = rawUrl;
  let ssl: pg.PoolConfig['ssl'] = isLocalHost ? false : { rejectUnauthorized: false };

  try {
    const parsed = new URL(rawUrl);
    const sslMode = (parsed.searchParams.get('sslmode') || '').toLowerCase();
    if (sslMode === 'disable') {
      ssl = false;
    } else if (sslMode === 'verify-full' || sslMode === 'verify-ca') {
      ssl = { rejectUnauthorized: true };
    } else if (sslMode) {
      // Strip sslmode so pg-connection-string does not override rejectUnauthorized: false
      // (pg treats sslmode=require as verify-full which breaks pooled serverless certs)
      parsed.searchParams.delete('sslmode');
      connectionString = parsed.toString();
      ssl = isLocalHost ? false : { rejectUnauthorized: false };
    }
  } catch {
    if (rawUrl.includes('sslmode=disable')) {
      ssl = false;
    }
  }

  return {
    connectionString,
    max: 5,
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 30000,
    ssl,
  };
}

function getPgPool(): pg.Pool | null {
  const pgUrl = getPgUrl();
  if (!pgUrl) return null;
  if (!global.__sfbnyPgPool || global.__sfbnyPgPoolUrl !== pgUrl) {
    if (global.__sfbnyPgPool) {
      global.__sfbnyPgPool.end().catch(() => {});
    }
    global.__sfbnyPgInitPromise = undefined;
    global.__sfbnyPgPoolUrl = pgUrl;
    global.__sfbnyPgPool = new Pool(normalizePgPoolConfig(pgUrl));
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
      await pool.query(`
        CREATE TABLE IF NOT EXISTS sfbny_users (
          id TEXT PRIMARY KEY,
          uuid TEXT,
          account_number TEXT NOT NULL,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'active',
          kyc_status TEXT NOT NULL DEFAULT 'unverified',
          is_admin BOOLEAN NOT NULL DEFAULT FALSE,
          country TEXT,
          phone TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS sfbny_balances (
          user_id TEXT NOT NULL,
          coin TEXT NOT NULL,
          balance DOUBLE PRECISION NOT NULL DEFAULT 0,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (user_id, coin)
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS sfbny_transactions (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          reference TEXT NOT NULL,
          type TEXT NOT NULL,
          coin TEXT NOT NULL,
          amount DOUBLE PRECISION NOT NULL DEFAULT 0,
          status TEXT NOT NULL DEFAULT 'pending',
          narration TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
    })().catch((err) => {
      global.__sfbnyPgInitPromise = undefined;
      throw err;
    });
  }
  await global.__sfbnyPgInitPromise;
}

async function syncPostgresTables(pool: pg.Pool, state: StoreState): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(
      `INSERT INTO sfbny_app_state (id, state, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (id) DO UPDATE SET state = EXCLUDED.state, updated_at = NOW()`,
      ['primary', JSON.stringify(state)]
    );

    const activeUserIds = state.users.map((u) => u.id);
    if (activeUserIds.length > 0) {
      await client.query('DELETE FROM sfbny_users WHERE NOT (id = ANY($1::text[]))', [activeUserIds]);
      await client.query('DELETE FROM sfbny_balances WHERE NOT (user_id = ANY($1::text[]))', [activeUserIds]);
    } else {
      await client.query('DELETE FROM sfbny_users');
      await client.query('DELETE FROM sfbny_balances');
    }

    for (const u of state.users) {
      await client.query(
        `INSERT INTO sfbny_users (id, uuid, account_number, name, email, status, kyc_status, is_admin, country, phone, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::timestamptz, NOW())
         ON CONFLICT (id) DO UPDATE SET
           uuid = EXCLUDED.uuid,
           account_number = EXCLUDED.account_number,
           name = EXCLUDED.name,
           email = EXCLUDED.email,
           status = EXCLUDED.status,
           kyc_status = EXCLUDED.kyc_status,
           is_admin = EXCLUDED.is_admin,
           country = EXCLUDED.country,
           phone = EXCLUDED.phone,
           updated_at = NOW()`,
        [
          u.id,
          u.uuid || '',
          u.account_number || '',
          u.name || '',
          u.email || '',
          u.status || 'active',
          u.kyc_status || 'unverified',
          Boolean(u.isAdmin),
          u.country || '',
          u.phone || '',
          u.created_at || new Date().toISOString(),
        ]
      );
    }

    for (const b of state.balances) {
      await client.query(
        `INSERT INTO sfbny_balances (user_id, coin, balance, updated_at)
         VALUES ($1, $2, $3, NOW())
         ON CONFLICT (user_id, coin) DO UPDATE SET balance = EXCLUDED.balance, updated_at = NOW()`,
        [b.userId, String(b.coin).toUpperCase(), Number(b.balance) || 0]
      );
    }

    const activeTxIds = state.transactions.map((t) => t.id);
    if (activeTxIds.length > 0) {
      await client.query('DELETE FROM sfbny_transactions WHERE NOT (id = ANY($1::text[]))', [activeTxIds]);
    } else {
      await client.query('DELETE FROM sfbny_transactions');
    }

    for (const t of state.transactions.slice(0, 500)) {
      await client.query(
        `INSERT INTO sfbny_transactions (id, user_id, reference, type, coin, amount, status, narration, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::timestamptz)
         ON CONFLICT (id) DO UPDATE SET
           status = EXCLUDED.status,
           amount = EXCLUDED.amount,
           narration = EXCLUDED.narration`,
        [
          t.id,
          t.userId,
          t.reference || '',
          t.type || 'transaction',
          String(t.coin || 'USD').toUpperCase(),
          Number(t.amount) || 0,
          t.status || 'pending',
          t.narration || '',
          t.created_at || new Date().toISOString(),
        ]
      );
    }

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

async function kvCommand(args: unknown[]): Promise<unknown> {
  const { url, token } = getKvCredentials();
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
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
  if (getPgUrl()) return 'postgres';
  const kv = getKvCredentials();
  if (kv.url && kv.token) return 'kv';
  return IS_VERCEL ? 'tmp' : 'file';
}

let store: StoreState = readSeedFileSync() || createInitialStore();
let storeLoaded = false;
let lastRemoteLoadOk = false;
let lastLoadAt = 0;
let lastFileSig = '';
let pendingLoadPromise: Promise<StoreState> | null = null;
let writeChain: Promise<void> = Promise.resolve();
let pendingWrites = 0;
let storeRevision = 0;

function getFileSignature(fileTarget: string): string {
  try {
    if (!fs.existsSync(fileTarget)) return '';
    const st = fs.statSync(fileTarget);
    return `${st.mtimeMs}:${st.size}:${st.ino}`;
  } catch {
    return '';
  }
}

interface PgUserRow {
  id: string;
  uuid: string | null;
  account_number: string | null;
  name: string | null;
  email: string | null;
  status: string | null;
  kyc_status: string | null;
  is_admin: boolean | null;
  country: string | null;
  phone: string | null;
  created_at: Date | string | null;
  updated_at: Date | string | null;
}

interface PgBalanceRow {
  user_id: string;
  coin: string;
  balance: number;
  updated_at: Date | string | null;
}

async function reconcilePostgresRowsIntoState(
  pool: pg.Pool,
  state: StoreState,
  stateUpdatedAtMs: number
): Promise<boolean> {
  let merged = false;
  const userRes = await pool.query<PgUserRow>(
    `SELECT id, uuid, account_number, name, email, status, kyc_status, is_admin, country, phone, created_at, updated_at
     FROM sfbny_users`
  );
  const mergedUserIds = new Set<string>();
  const existingUsersById = new Map<string, UserRecord>(state.users.map((u) => [u.id, u]));

  for (const row of userRes.rows) {
    if (!row.id || !row.email) continue;
    const rowUpdatedMs = row.updated_at ? new Date(row.updated_at).getTime() : 0;
    const existing = existingUsersById.get(row.id);

    if (!existing) {
      const digits = String(row.account_number || '').replace(/\D/g, '');
      const tenDigitAccount =
        digits.length >= 10
          ? digits.slice(0, 10)
          : digits.length > 0
          ? digits.padEnd(10, '0')
          : generateAccountNumber();
      const fullName = String(row.name || row.email.split('@')[0] || 'Client').trim();
      const parts = fullName.split(/\s+/);
      const createdAtIso = row.created_at
        ? new Date(row.created_at).toISOString()
        : new Date().toISOString();
      const newUser: UserRecord = {
        id: row.id,
        uuid: row.uuid || `PGF-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`,
        account_number: tenDigitAccount,
        name: fullName,
        firstname: parts[0] || 'Client',
        lastname: parts.slice(1).join(' ') || '',
        email: String(row.email).trim().toLowerCase(),
        password: hashPassword(crypto.randomBytes(16).toString('hex')),
        pin: '123456',
        phone: row.phone || '',
        birth_date: '',
        gender: 'Prefer not to say',
        street: '',
        city: '',
        state: '',
        country: row.country || 'United States of America',
        zipcode: '',
        isAdmin: Boolean(row.is_admin),
        status: row.status === 'suspended' ? 'suspended' : 'active',
        email_verified: true,
        two_factor_enabled: false,
        kyc_status:
          row.kyc_status === 'approved' || row.kyc_status === 'pending' || row.kyc_status === 'declined'
            ? row.kyc_status
            : 'unverified',
        created_at: createdAtIso,
      };
      state.users.push(newUser);
      existingUsersById.set(newUser.id, newUser);
      mergedUserIds.add(newUser.id);
      merged = true;
    } else if (rowUpdatedMs > stateUpdatedAtMs + 50) {
      if (row.name) {
        existing.name = String(row.name).trim();
        const parts = existing.name.split(/\s+/);
        existing.firstname = parts[0] || existing.firstname;
        existing.lastname = parts.slice(1).join(' ');
      }
      if (row.email) existing.email = String(row.email).trim().toLowerCase();
      if (row.account_number) {
        const digits = String(row.account_number).replace(/\D/g, '');
        if (digits.length === 10) existing.account_number = digits;
      }
      if (row.uuid) existing.uuid = row.uuid;
      if (row.status === 'active' || row.status === 'suspended') existing.status = row.status;
      if (
        row.kyc_status === 'unverified' ||
        row.kyc_status === 'pending' ||
        row.kyc_status === 'approved' ||
        row.kyc_status === 'declined'
      ) {
        existing.kyc_status = row.kyc_status;
      }
      if (typeof row.is_admin === 'boolean') existing.isAdmin = row.is_admin;
      if (row.country !== null && row.country !== undefined) existing.country = row.country;
      if (row.phone !== null && row.phone !== undefined) existing.phone = row.phone;
      mergedUserIds.add(existing.id);
      merged = true;
    }
  }

  const balRes = await pool.query<PgBalanceRow>(
    `SELECT user_id, coin, balance, updated_at FROM sfbny_balances`
  );
  for (const row of balRes.rows) {
    if (!row.user_id || !row.coin) continue;
    const coinUpper = String(row.coin).toUpperCase();
    const rowUpdatedMs = row.updated_at ? new Date(row.updated_at).getTime() : 0;
    const existing = state.balances.find(
      (b) => b.userId === row.user_id && b.coin.toUpperCase() === coinUpper
    );
    const nextBal = Math.max(0, Number(Number(row.balance || 0).toFixed(8)));
    if (!existing) {
      if (existingUsersById.has(row.user_id)) {
        state.balances.push({ userId: row.user_id, coin: coinUpper, balance: nextBal });
        merged = true;
      }
    } else if (mergedUserIds.has(row.user_id) || rowUpdatedMs > stateUpdatedAtMs + 50) {
      if (Math.abs(existing.balance - nextBal) > 1e-9) {
        existing.balance = nextBal;
        merged = true;
      }
    }
  }

  return merged;
}

export function getStore(): StoreState {
  return store;
}

export async function ensureStoreLoaded(forceRefresh = false): Promise<StoreState> {
  // Always flush any queued/in-flight writes before reading from remote/disk
  if (pendingWrites > 0) {
    await writeChain.catch(() => {});
  }

  const mode = getStorageMode();
  const isRemote = mode === 'postgres' || mode === 'kv';
  const staleMs = isRemote ? (IS_VERCEL ? 0 : 800) : 0;

  if (!isRemote && storeLoaded && !forceRefresh) {
    const fileTarget = mode === 'tmp' ? TMP_DATA_FILE : LOCAL_PROJECT_DATA_FILE;
    const sig = getFileSignature(fileTarget);
    if (sig && sig === lastFileSig) {
      return store;
    }
  } else if (storeLoaded && !forceRefresh && Date.now() - lastLoadAt < staleMs) {
    return store;
  }

  if (pendingLoadPromise) {
    return pendingLoadPromise;
  }

  const revAtStart = storeRevision;
  let settled = false;
  let p: Promise<StoreState> | null = null;
  p = (async () => {
    try {
      let loadedState: StoreState | null = null;
      let mergedExternalDbRows = false;
      if (mode === 'postgres') {
        const pool = getPgPool()!;
        await ensurePgSchema(pool);
        const result = await pool.query<{ state: StoreState; updated_at: Date | string }>(
          'SELECT state, updated_at FROM sfbny_app_state WHERE id = $1 LIMIT 1',
          ['primary']
        );
        if (result.rows.length > 0 && result.rows[0]?.state) {
          loadedState = normalizeStore(result.rows[0].state);
          const stateUpdatedAtMs = result.rows[0].updated_at
            ? new Date(result.rows[0].updated_at).getTime()
            : 0;
          mergedExternalDbRows = await reconcilePostgresRowsIntoState(
            pool,
            loadedState,
            stateUpdatedAtMs
          );
        } else {
          loadedState = readSeedFileSync() || createInitialStore();
          if (!loadedState.systemSigningKey) {
            loadedState.systemSigningKey = crypto.randomBytes(32).toString('hex');
          }
          await syncPostgresTables(pool, loadedState);
        }
      } else if (mode === 'kv') {
        const raw = await kvCommand(['GET', 'sfbny:app_state']);
        if (typeof raw === 'string' && raw.trim()) {
          loadedState = normalizeStore(JSON.parse(raw) as Partial<StoreState>);
        } else {
          loadedState = readSeedFileSync() || createInitialStore();
          if (!loadedState.systemSigningKey) {
            loadedState.systemSigningKey = crypto.randomBytes(32).toString('hex');
          }
          await kvCommand(['SET', 'sfbny:app_state', JSON.stringify(loadedState)]);
        }
      } else {
        const fileTarget = mode === 'tmp' ? TMP_DATA_FILE : LOCAL_PROJECT_DATA_FILE;
        if (fs.existsSync(fileTarget)) {
          const raw = fs.readFileSync(fileTarget, 'utf8');
          loadedState = normalizeStore(JSON.parse(raw) as Partial<StoreState>);
          lastFileSig = getFileSignature(fileTarget);
        } else {
          loadedState = readSeedFileSync() || createInitialStore();
          try {
            writeFileAtomically(fileTarget, JSON.stringify(loadedState, null, 2));
            lastFileSig = getFileSignature(fileTarget);
          } catch {
            // ignore in read-only environments
          }
        }
      }
      // Never overwrite newer in-memory mutations that occurred while loading
      if (loadedState && storeRevision === revAtStart && pendingWrites === 0) {
        store = loadedState;
        lastLoadAt = Date.now();
        if (mergedExternalDbRows && mode === 'postgres') {
          const pool = getPgPool()!;
          await pool.query(
            `UPDATE sfbny_app_state SET state = $1::jsonb, updated_at = NOW() WHERE id = $2`,
            [JSON.stringify(loadedState), 'primary']
          );
        }
      }
      if (isRemote) {
        lastRemoteLoadOk = true;
      }
      storeLoaded = true;
      return store;
    } catch (err) {
      console.warn('Storage load fallback engaged:', err);
      if (isRemote) {
        lastRemoteLoadOk = false;
      }
      if (!storeLoaded && storeRevision === revAtStart) {
        store = readSeedFileSync() || createInitialStore();
        // Keep storeLoaded false for remote DB modes so subsequent requests retry connecting
        if (!isRemote) {
          storeLoaded = true;
        }
      }
      lastLoadAt = Date.now();
      return store;
    } finally {
      settled = true;
      if (p && pendingLoadPromise === p) {
        pendingLoadPromise = null;
      }
    }
  })();

  if (!settled) {
    pendingLoadPromise = p;
  }

  return p;
}

export async function saveStore(state: StoreState = store): Promise<void> {
  if (!state.systemSigningKey) {
    state.systemSigningKey = getRuntimeSigningKey();
  }
  store = state;
  storeRevision += 1;
  pendingWrites += 1;

  // Capture a snapshot synchronously so queued writes persist the exact committed state
  const snapshotJson = JSON.stringify(state);
  const prettySnapshotJson = IS_VERCEL ? snapshotJson : JSON.stringify(state, null, 2);
  const mode = getStorageMode();

  const task = async () => {
    try {
      if (mode === 'postgres') {
        const snapshot = JSON.parse(snapshotJson) as StoreState;
        const pool = getPgPool()!;
        await ensurePgSchema(pool);
        await syncPostgresTables(pool, snapshot);
        lastLoadAt = Date.now();
        return;
      }

      if (mode === 'kv') {
        await kvCommand(['SET', 'sfbny:app_state', snapshotJson]);
        lastLoadAt = Date.now();
        return;
      }

      const targets = mode === 'tmp' ? [TMP_DATA_FILE] : [LOCAL_PROJECT_DATA_FILE, TMP_DATA_FILE];
      let lastErr: unknown;
      for (const fileTarget of targets) {
        try {
          writeFileAtomically(fileTarget, prettySnapshotJson);
          if (fileTarget === LOCAL_PROJECT_DATA_FILE || mode === 'tmp') {
            lastFileSig = getFileSignature(fileTarget);
          }
          lastLoadAt = Date.now();
          return;
        } catch (err) {
          lastErr = err;
        }
      }
      throw lastErr || new Error('Failed to persist store state');
    } finally {
      pendingWrites = Math.max(0, pendingWrites - 1);
    }
  };

  const run = writeChain.then(task, task);
  writeChain = run.catch(() => {});
  await run;
}

// ============================================================================
// Password Hashing & Stateless Signed Session Tokens
// ============================================================================

let ephemeralSigningKey: string | null = null;

function getRuntimeSigningKey(): string {
  const envKey = process.env.SESSION_SECRET || process.env.JWT_SECRET;
  if (envKey) return envKey;
  if (store.systemSigningKey) return store.systemSigningKey;
  if (!ephemeralSigningKey) {
    ephemeralSigningKey = crypto.randomBytes(32).toString('hex');
  }
  store.systemSigningKey = ephemeralSigningKey;
  return ephemeralSigningKey;
}

export function hashPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(plain: string, stored: string): boolean {
  if (!stored || !plain) return false;
  if (stored.startsWith('scrypt:')) {
    const [, salt, expectedHex] = stored.split(':');
    if (!salt || !expectedHex) return false;
    const derived = crypto.scryptSync(plain, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }
  const a = Buffer.from(plain);
  const b = Buffer.from(stored);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      uid: userId,
      iat: Date.now(),
      exp: Date.now() + 30 * 24 * 60 * 60 * 1000,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', getRuntimeSigningKey()).update(payload).digest('base64url');
  return `sfb1.${payload}.${sig}`;
}

export function verifySignedToken(token: string): string | null {
  if (!token) return null;
  if (token.startsWith('sfb1.')) {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [, payload, sig] = parts;
    const expected = crypto.createHmac('sha256', getRuntimeSigningKey()).update(payload).digest('base64url');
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
  for (let attempt = 0; attempt < 50; attempt++) {
    let num = String(Math.floor(1 + Math.random() * 9));
    for (let i = 0; i < 9; i++) num += String(Math.floor(Math.random() * 10));
    if (!store.users.some((u) => u.account_number === num)) {
      return num;
    }
  }
  return String(Date.now()).slice(-10).padStart(10, '9');
}

// ============================================================================
// Daily Investment Accrual Engine (Credits at 01:00 AM America/New_York)
// ============================================================================

const NY_TIME_ZONE = 'America/New_York';

function getNyDateParts(utcMs: number) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: NY_TIME_ZONE,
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

function getUsEastern1AmUtc(year: number, month: number, day: number): number {
  let candidate = Date.UTC(year, month - 1, day, 6, 0, 0);
  for (let i = 0; i < 3; i++) {
    const ny = getNyDateParts(candidate);
    const targetAsUtc = Date.UTC(year, month - 1, day, 1, 0, 0);
    const nyAsUtc = Date.UTC(ny.year, ny.month - 1, ny.day, ny.hour, ny.minute, ny.second);
    const diffMs = targetAsUtc - nyAsUtc;
    if (diffMs === 0) break;
    candidate += diffMs;
  }
  return candidate;
}

function addCalendarDays(year: number, month: number, day: number, addDays: number) {
  const d = new Date(Date.UTC(year, month - 1, day + addDays, 12, 0, 0));
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
  };
}

function getInvestmentPayoutScheduleMs(createdAtIso: string, durationDays: number): number[] {
  const startMs = new Date(createdAtIso).getTime();
  if (!Number.isFinite(startMs) || durationDays <= 0) return [];
  const nyStart = getNyDateParts(startMs);
  const sameDay1Am = getUsEastern1AmUtc(nyStart.year, nyStart.month, nyStart.day);
  const firstDayOffset = startMs < sameDay1Am ? 0 : 1;
  const schedule: number[] = [];
  for (let i = 0; i < durationDays; i++) {
    const cal = addCalendarDays(nyStart.year, nyStart.month, nyStart.day, firstDayOffset + i);
    schedule.push(getUsEastern1AmUtc(cal.year, cal.month, cal.day));
  }
  return schedule;
}

function parseDurationDaysServer(duration?: string): number {
  if (!duration) return 0;
  const m = String(duration).match(/(\d+)/);
  return m ? parseInt(m[1], 10) : 0;
}

let pendingAccrualPromise: Promise<boolean> | null = null;

export async function processInvestmentAccruals(nowMs = Date.now()): Promise<boolean> {
  if (pendingAccrualPromise) {
    return pendingAccrualPromise;
  }
  pendingAccrualPromise = (async () => {
    let changed = false;
    const updatedUserIds = new Set<string>();
    const existingIds = new Set(store.transactions.map((t) => t.id));

    for (const tx of store.transactions) {
      if (tx.type !== 'investment' || tx.status !== 'successful' || !tx.admin_note) continue;
      let meta: {
        planName?: string;
        rate?: string;
        period?: string;
        duration?: string;
        creditedDays?: number[];
        principalReturned?: boolean;
        maturedAt?: string;
      } = {};
      try {
        meta = JSON.parse(tx.admin_note);
      } catch {
        continue;
      }

      const durationDays = parseDurationDaysServer(meta.duration);
      const rate = parseFloat(String(meta.rate || '0')) || 0;
      const principal = Number(tx.amount) || 0;
      if (durationDays <= 0 || rate <= 0 || principal <= 0) continue;

      const schedule = getInvestmentPayoutScheduleMs(tx.created_at, durationDays);
      if (schedule.length === 0) continue;

      const isAfterPlan = String(meta.period || '').toLowerCase().includes('after');
      const totalAfterReturn = principal * (rate / 100);
      const dailyAfterBase = Number((totalAfterReturn / durationDays).toFixed(8));
      const creditedSet = new Set<number>(
        Array.isArray(meta.creditedDays) ? meta.creditedDays.map((d) => Number(d)) : []
      );
      let txChanged = false;

      for (let i = 0; i < schedule.length; i++) {
        const dayNum = i + 1;
        if (nowMs < schedule[i]) break;

        const payoutId = `invret-${tx.id}-day-${dayNum}`;
        if (creditedSet.has(dayNum) || existingIds.has(payoutId)) {
          if (!creditedSet.has(dayNum)) {
            creditedSet.add(dayNum);
            txChanged = true;
            changed = true;
          }
          continue;
        }

        const payoutAmount = isAfterPlan
          ? dayNum === durationDays
            ? Number(Math.max(0, totalAfterReturn - dailyAfterBase * (durationDays - 1)).toFixed(8))
            : dailyAfterBase
          : Number((principal * (rate / 100)).toFixed(8));

        if (payoutAmount <= 0) {
          creditedSet.add(dayNum);
          txChanged = true;
          changed = true;
          continue;
        }

        adjustBalance(tx.userId, tx.coin, payoutAmount);
        const payoutTx: TransactionRecord = {
          id: payoutId,
          userId: tx.userId,
          reference: `${tx.reference}-D${dayNum}`,
          type: 'investment_return',
          category: 'Portfolio Yield',
          coin: String(tx.coin || 'USD').toUpperCase(),
          amount: payoutAmount,
          status: 'successful',
          narration: `Day ${dayNum}/${durationDays} return (${meta.planName || 'Investment Plan'})`,
          admin_note: `Day ${dayNum} Return (${meta.planName || 'Plan'})`,
          created_at: new Date(schedule[i]).toISOString(),
        };
        store.transactions.unshift(payoutTx);
        existingIds.add(payoutId);
        creditedSet.add(dayNum);
        updatedUserIds.add(tx.userId);
        txChanged = true;
        changed = true;
      }

      // Return principal back to the client's available wallet ONCE when the full term matures
      const maturityMs = schedule[schedule.length - 1];
      const maturityTxId = `invprin-${tx.id}`;
      if (nowMs >= maturityMs && creditedSet.size >= durationDays) {
        if (!meta.principalReturned && !existingIds.has(maturityTxId)) {
          adjustBalance(tx.userId, tx.coin, principal);
          const maturityTx: TransactionRecord = {
            id: maturityTxId,
            userId: tx.userId,
            reference: `${tx.reference}-MAT`,
            type: 'investment_maturity',
            category: 'Principal Returned',
            coin: String(tx.coin || 'USD').toUpperCase(),
            amount: principal,
            status: 'successful',
            narration: `Matured principal returned (${meta.planName || 'Investment Plan'})`,
            admin_note: `Maturity Return (${meta.planName || 'Plan'})`,
            created_at: new Date(maturityMs).toISOString(),
          };
          store.transactions.unshift(maturityTx);
          store.notifications.unshift({
            id: `notif-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
            userId: tx.userId,
            type: 'investment',
            coin: String(tx.coin || 'USD').toUpperCase(),
            title: 'Investment Matured',
            message: `Your principal of ${principal.toLocaleString()} ${String(tx.coin || 'USD').toUpperCase()} from ${meta.planName || 'your plan'} has been returned to your wallet balance.`,
            status: 'successful',
            read: false,
            timestamp: new Date(maturityMs).toISOString(),
          });
          existingIds.add(maturityTxId);
          meta.principalReturned = true;
          meta.maturedAt = new Date(maturityMs).toISOString();
          updatedUserIds.add(tx.userId);
          txChanged = true;
          changed = true;
        } else if (!meta.principalReturned && existingIds.has(maturityTxId)) {
          meta.principalReturned = true;
          meta.maturedAt = meta.maturedAt || new Date(maturityMs).toISOString();
          txChanged = true;
          changed = true;
        }
      }

      if (txChanged) {
        meta.creditedDays = Array.from(creditedSet).sort((a, b) => a - b);
        tx.admin_note = JSON.stringify(meta);
      }
    }

    if (changed) {
      await saveStore(store);
      for (const uid of updatedUserIds) {
        emitToUser(uid, { type: 'balance:updated' });
      }
    }

    return changed;
  })().finally(() => {
    pendingAccrualPromise = null;
  });

  return pendingAccrualPromise;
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
  broadcastUserEvent?: (
    type: 'user:registered' | 'user:updated' | 'user:deleted',
    payload: unknown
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

function emitUserEvent(
  type: 'user:registered' | 'user:updated' | 'user:deleted',
  payload: unknown
) {
  realtimeHooks.broadcastUserEvent?.(type, payload);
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

// Ensure database/store is loaded, disable stale HTTP caching, and apply due investment accruals before any /api route runs
app.use('/api', async (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  try {
    await ensureStoreLoaded();
    await processInvestmentAccruals();
    next();
  } catch (err) {
    console.error('Database load error:', err);
    res.status(500).json({ error: 'Database connection unavailable' });
  }
});

// Health endpoint
app.get('/api/health', (_req, res) => {
  const storage = getStorageMode();
  const persistent = storage === 'postgres' || storage === 'kv';
  res.json({
    ok: true,
    storage,
    persistent,
    dbConnected: persistent ? lastRemoteLoadOk : false,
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
  if (String(password).length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }
  const cleanEmail = String(email).trim().toLowerCase();
  if (store.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return res.status(400).json({ error: 'An account with this email already exists' });
  }

  const rawPin = String(pin ?? '').trim();
  if (rawPin && !/^\d{6}$/.test(rawPin)) {
    return res.status(400).json({ error: 'Security PIN must be 6 digits' });
  }
  const cleanPin = rawPin || '123456';
  const parts = String(name).trim().split(/\s+/);
  const newUser: UserRecord = {
    id: `user-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    uuid: `PGF-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`,
    account_number: generateAccountNumber(),
    name: String(name).trim(),
    firstname: parts[0] || 'Client',
    lastname: parts.slice(1).join(' ') || '',
    email: cleanEmail,
    password: hashPassword(String(password)),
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

  const sanitizedNew = { ...sanitizeUser(newUser), usd_balance: 0 };
  emitUserEvent('user:registered', sanitizedNew);

  const token = createToken(newUser.id);
  res.json({ message: 'Account created successfully', token, user: sanitizeUser(newUser) });
});

app.post('/api/auth/admin-register', async (req, res) => {
  const { name, email, password, adminCode } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  if (String(password).length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }
  const cleanCode = String(adminCode || '').trim();
  const configuredCode = (process.env.ADMIN_REGISTER_CODE || '').trim();
  const validCodes = [
    ...(configuredCode ? [configuredCode] : []),
    'SFBNY-ADMIN-2026',
    'PGF-ADMIN-2026',
    'PRESTIGE-ADMIN',
  ];
  if (!cleanCode || !validCodes.includes(cleanCode)) {
    return res.status(403).json({ error: 'Invalid admin authorization code.' });
  }
  const cleanEmail = String(email).trim().toLowerCase();
  if (store.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return res.status(400).json({ error: 'Email already registered' });
  }
  const parts = String(name).trim().split(/\s+/);
  const newAdmin: UserRecord = {
    id: `admin-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    uuid: `PGF-ADM-${Math.floor(1000 + Math.random() * 9000)}`,
    account_number: generateAccountNumber(),
    name: String(name).trim(),
    firstname: parts[0] || 'Admin',
    lastname: parts.slice(1).join(' ') || '',
    email: cleanEmail,
    password: hashPassword(String(password)),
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
  emitUserEvent('user:registered', { ...sanitizeUser(newAdmin), usd_balance: 0 });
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
  if (!code || String(code).trim().length < 4) {
    return res.status(400).json({ error: 'Please enter a valid verification code' });
  }
  const user = store.users.find((u) => u.email.toLowerCase() === String(email || '').toLowerCase());
  if (user) {
    user.email_verified = true;
    await saveStore(store);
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
  if (!user || !verifyPassword(String(password || ''), user.password)) {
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
  if (!verifyPassword(String(currentPassword || ''), user.password)) {
    return res.status(400).json({ error: 'Current password is incorrect' });
  }
  if (!newPassword || String(newPassword).length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters' });
  }
  user.password = hashPassword(String(newPassword));
  await saveStore(store);
  res.json({ message: 'Password updated successfully' });
});

app.put('/api/auth/change-pin', requireAuth, async (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { currentPin, newPin } = req.body || {};
  if (user.pin !== String(currentPin || '')) {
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
  const sanitized = { ...sanitizeUser(user), usd_balance: getBalance(user.id, 'USD') };
  emitUserEvent('user:updated', sanitized);
  res.json({ two_factor_enabled: user.two_factor_enabled, user: sanitizeUser(user) });
});

app.put('/api/auth/biometric', requireAuth, async (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const { enabled, type } = req.body || {};
  user.biometric_enabled = Boolean(enabled);
  user.biometric_type = type === 'fingerprint' ? 'fingerprint' : 'face_id';
  await saveStore(store);
  const sanitized = { ...sanitizeUser(user), usd_balance: getBalance(user.id, 'USD') };
  emitUserEvent('user:updated', sanitized);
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
    const tx: TransactionRecord = {
      id: `tx-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      userId: user.id,
      reference: `PGF-BUY-${Math.floor(100000 + Math.random() * 900000)}`,
      type: 'receive',
      category: 'Crypto Purchase',
      coin: String(coin).toUpperCase(),
      amount: cAmt,
      status: 'successful',
      narration: `Purchased ${cAmt.toFixed(6)} ${coin} via ${fiatCurrency} cash balance`,
      created_at: new Date().toISOString(),
    };
    store.transactions.unshift(tx);
    await saveStore(store);
    return res.json({ message: `Successfully purchased ${cAmt.toFixed(6)} ${coin}`, transaction: tx });
  }

  const tx: TransactionRecord = {
    id: `tx-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    userId: user.id,
    reference: `PGF-BUY-${Math.floor(100000 + Math.random() * 900000)}`,
    type: 'deposit',
    category: 'Crypto Purchase (Pending Settlement)',
    coin: String(coin).toUpperCase(),
    amount: cAmt,
    status: 'pending',
    narration: `Order to buy ${cAmt.toFixed(6)} ${coin} via ${String(paymentMethod)} — awaiting settlement confirmation`,
    created_at: new Date().toISOString(),
  };
  store.transactions.unshift(tx);
  await saveStore(store);
  res.json({
    message: `Order submitted for ${cAmt.toFixed(6)} ${coin} via ${String(paymentMethod)}. Funds will credit after settlement confirmation.`,
    transaction: tx,
  });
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

app.post('/api/wallet/send-p2p', requireAuth, requireVerifiedKYC, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const cur = String(req.body?.currency || 'USD').trim().toUpperCase();
  const amt = parseFloat(req.body?.amount);
  const avail = getBalance(user.id, cur);
  if (!isNaN(amt) && amt > 0 && (avail <= 0 || amt > avail)) {
    return res.status(400).json({
      error: `Insufficient funds. Available ${cur} balance: ${avail.toLocaleString(undefined, { maximumFractionDigits: 6 })}.`,
    });
  }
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

app.post('/api/wallet/send-cash', requireAuth, requireVerifiedKYC, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const cur = String(req.body?.currency || 'USD').trim().toUpperCase();
  const amt = parseFloat(req.body?.amount);
  const avail = getBalance(user.id, cur);
  if (!isNaN(amt) && amt > 0 && (avail <= 0 || amt > avail)) {
    return res.status(400).json({
      error: `Insufficient funds. Available ${cur} balance: ${avail.toLocaleString(undefined, { maximumFractionDigits: 6 })}.`,
    });
  }
  return res.status(403).json({ error: 'Contact support for withdrawals.' });
});

app.post('/api/wallet/send-crypto', requireAuth, requireVerifiedKYC, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const cur = String(req.body?.coin || 'BTC').trim().toUpperCase();
  const amt = parseFloat(req.body?.amount);
  const avail = getBalance(user.id, cur);
  if (!isNaN(amt) && amt > 0 && (avail <= 0 || amt > avail)) {
    return res.status(400).json({
      error: `Insufficient funds. Available ${cur} balance: ${avail.toLocaleString(undefined, { maximumFractionDigits: 6 })}.`,
    });
  }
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
  const body = req.body || {};
  if (body.daily_limit !== undefined) {
    const parsedLimit = Number(body.daily_limit);
    if (!Number.isFinite(parsedLimit) || parsedLimit < 100) {
      return res.status(400).json({ error: 'Daily limit must be a valid amount of at least $100.' });
    }
    card.daily_limit = Math.min(100000, Math.round(parsedLimit));
  }
  if (typeof body.online_payments === 'boolean') card.online_payments = body.online_payments;
  if (typeof body.international_payments === 'boolean') {
    card.international_payments = body.international_payments;
  }
  if (typeof body.atm_withdrawals === 'boolean') card.atm_withdrawals = body.atm_withdrawals;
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

app.post('/api/wallet/vaults/:id/withdraw', requireAuth, requireVerifiedKYC, (req, res) => {
  const user = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const vault = store.vaults.find((v) => v.id === req.params.id && v.userId === user.id);
  if (!vault) return res.status(404).json({ error: 'Vault not found' });
  const amt = parseFloat(req.body?.amount);
  if (!isNaN(amt) && amt > 0 && (vault.current_balance <= 0 || amt > vault.current_balance)) {
    return res.status(400).json({
      error: `Insufficient funds. Available vault balance: ${vault.current_balance.toLocaleString(undefined, { maximumFractionDigits: 6 })} ${vault.currency}.`,
    });
  }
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
  const cur = String(currency).trim().toUpperCase();
  const amt = parseFloat(amount);
  if (!amt || isNaN(amt) || amt <= 0) return res.status(400).json({ error: 'Invalid investment amount' });
  const avail = getBalance(user.id, cur);
  if (avail <= 0 || avail < amt) {
    return res.status(400).json({
      error: `Insufficient funds. Available ${cur} balance: ${avail.toLocaleString(undefined, { maximumFractionDigits: 6 })}.`,
    });
  }

  adjustBalance(user.id, cur, -amt);
  const ref = `PGF-INV-${Math.floor(100000 + Math.random() * 900000)}`;
  const tx: TransactionRecord = {
    id: `tx-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    userId: user.id,
    reference: ref,
    type: 'investment',
    category: 'Institutional Portfolio',
    coin: cur,
    amount: amt,
    status: 'successful',
    narration: `Invested ${amt} ${cur} in ${planName}`,
    admin_note: JSON.stringify({ planName, rate, period, duration, creditedDays: [], principalReturned: false }),
    created_at: new Date().toISOString(),
  };
  store.transactions.unshift(tx);
  await saveStore(store);
  emitToUser(user.id, { type: 'balance:updated', payload: { coin: cur } });
  res.json({
    message: 'Investment activated',
    reference: ref,
    transaction: tx,
    balances: store.balances.filter((b) => b.userId === user.id),
  });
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
  emitUserEvent('user:updated', { ...sanitizeUser(user), usd_balance: getBalance(user.id, 'USD') });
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
    balances: store.balances.filter((b) => b.userId === user.id),
    adminChats: user.isAdmin ? store.chats : [],
    adminWithdrawals: user.isAdmin
      ? [...store.withdrawalRequests].sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )
      : [],
    adminUsers: user.isAdmin
      ? [...store.users]
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
          .map((u) => ({ ...sanitizeUser(u), usd_balance: getBalance(u.id, 'USD') }))
      : [],
    adminTyping,
    typingUsers,
    user: { ...sanitizeUser(user), usd_balance: getBalance(user.id, 'USD') },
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

  // Enforce real-time available balance check before allowing any withdrawal request
  const isVaultWithdrawal = cleanMethod.toLowerCase().startsWith('savings vault');
  if (!isVaultWithdrawal) {
    const avail = getBalance(user.id, cur);
    if (avail <= 0 || amt > avail) {
      return res.status(400).json({
        error: `Insufficient funds. Available ${cur} balance: ${avail.toLocaleString(undefined, { maximumFractionDigits: 6 })}.`,
      });
    }
    const reserved = store.withdrawalRequests
      .filter((w) => w.userId === user.id && w.status === 'pending' && w.currency.toUpperCase() === cur)
      .reduce((sum, w) => sum + (Number(w.amount) || 0), 0);
    const effectiveAvail = Math.max(0, avail - reserved);
    if (amt > effectiveAvail) {
      return res.status(400).json({
        error: `Insufficient funds. Available ${cur} balance after pending withdrawals: ${effectiveAvail.toLocaleString(undefined, { maximumFractionDigits: 6 })}.`,
      });
    }
  } else {
    const matchVault = store.vaults.find(
      (v) => v.userId === user.id && cleanMethod.toLowerCase().includes(v.name.toLowerCase())
    );
    if (matchVault && (matchVault.current_balance <= 0 || amt > matchVault.current_balance)) {
      return res.status(400).json({
        error: `Insufficient funds. Available vault balance: ${matchVault.current_balance.toLocaleString(undefined, { maximumFractionDigits: 6 })} ${matchVault.currency}.`,
      });
    }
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
  const enriched = [...store.users]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .map((u) => {
      const usdBalance = getBalance(u.id, 'USD');
      return {
        ...sanitizeUser(u),
        usd_balance: usdBalance,
      };
    });
  res.json(enriched);
});

app.get('/api/admin/users/:id/full', requireAdmin, (req, res) => {
  const user = store.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const transactions = [...store.transactions]
    .filter((t) => t.userId === user.id)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const withdrawalRequests = [...store.withdrawalRequests]
    .filter((w) => w.userId === user.id)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const cards = store.cards
    .filter((c) => c.userId === user.id)
    .map(({ full_number: _fn, cvv: _cvv, ...rest }) => rest);
  res.json({
    user: sanitizeUser(user),
    balances: store.balances.filter((b) => b.userId === user.id),
    transactions,
    cards,
    loans: store.loans.filter((l) => l.userId === user.id),
    vaults: store.vaults.filter((v) => v.userId === user.id),
    beneficiaries: store.beneficiaries.filter((b) => b.userId === user.id),
    checkDeposits: store.checkDeposits.filter((c) => c.userId === user.id),
    giftCards: store.giftCards.filter((g) => g.userId === user.id),
    withdrawalRequests,
  });
});

app.put('/api/admin/users/:id', requireAdmin, async (req, res) => {
  const actingAdmin = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const user = store.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const body = req.body || {};
  const prevKycStatus = user.kyc_status;

  if (body.email !== undefined) {
    const cleanEmail = String(body.email).trim().toLowerCase();
    if (!cleanEmail) return res.status(400).json({ error: 'Email cannot be empty' });
    if (store.users.some((u) => u.id !== user.id && u.email.toLowerCase() === cleanEmail)) {
      return res.status(400).json({ error: 'Another account already uses this email' });
    }
    user.email = cleanEmail;
  }

  if (body.account_number !== undefined) {
    const cleanAcct = String(body.account_number).replace(/\D/g, '');
    if (!/^\d{10}$/.test(cleanAcct)) {
      return res.status(400).json({ error: 'Account number must be strictly 10 numeric digits' });
    }
    if (store.users.some((u) => u.id !== user.id && u.account_number === cleanAcct)) {
      return res.status(400).json({ error: 'Another account already uses this 10-digit account number' });
    }
    user.account_number = cleanAcct;
  }

  if (body.uuid !== undefined && String(body.uuid).trim()) {
    user.uuid = String(body.uuid).trim();
  }

  if (body.firstname !== undefined) user.firstname = String(body.firstname).trim();
  if (body.lastname !== undefined) user.lastname = String(body.lastname).trim();
  if (body.name !== undefined && String(body.name).trim()) {
    user.name = String(body.name).trim();
  } else if (body.firstname !== undefined || body.lastname !== undefined) {
    const combined = `${user.firstname} ${user.lastname}`.trim();
    if (combined) user.name = combined;
  }

  if (body.phone !== undefined) user.phone = String(body.phone).trim();
  if (body.birth_date !== undefined) user.birth_date = String(body.birth_date).trim();
  if (body.gender !== undefined) user.gender = String(body.gender).trim();
  if (body.street !== undefined) user.street = String(body.street).trim();
  if (body.city !== undefined) user.city = String(body.city).trim();
  if (body.state !== undefined) user.state = String(body.state).trim();
  if (body.country !== undefined) user.country = String(body.country).trim();
  if (body.zipcode !== undefined) user.zipcode = String(body.zipcode).trim();

  if (body.status === 'active' || body.status === 'suspended') {
    if (user.id === actingAdmin.id && body.status === 'suspended') {
      return res.status(400).json({ error: 'You cannot suspend your own active admin session.' });
    }
    user.status = body.status;
  }

  if (typeof body.isAdmin === 'boolean') {
    if ((user.id === 'user-admin-1' || user.id === actingAdmin.id) && !body.isAdmin) {
      return res.status(400).json({ error: 'Cannot remove administrator privileges from the primary or active admin.' });
    }
    user.isAdmin = body.isAdmin;
  }

  if (typeof body.email_verified === 'boolean') user.email_verified = body.email_verified;
  if (typeof body.two_factor_enabled === 'boolean') user.two_factor_enabled = body.two_factor_enabled;
  if (typeof body.biometric_enabled === 'boolean') user.biometric_enabled = body.biometric_enabled;
  if (body.biometric_type === 'face_id' || body.biometric_type === 'fingerprint') {
    user.biometric_type = body.biometric_type;
  }

  if (body.kyc_doc_type !== undefined) user.kyc_doc_type = String(body.kyc_doc_type).trim();
  if (
    body.kyc_status === 'unverified' ||
    body.kyc_status === 'pending' ||
    body.kyc_status === 'approved' ||
    body.kyc_status === 'declined'
  ) {
    user.kyc_status = body.kyc_status;
    if (body.kyc_status !== 'unverified' && !user.kyc_submitted_at) {
      user.kyc_submitted_at = new Date().toISOString();
    }
  }

  if (body.newPassword !== undefined && String(body.newPassword).trim() !== '') {
    const pw = String(body.newPassword);
    if (pw.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }
    user.password = hashPassword(pw);
  }

  if (body.newPin !== undefined && String(body.newPin).trim() !== '') {
    const pin = String(body.newPin).trim();
    if (!/^\d{6}$/.test(pin)) {
      return res.status(400).json({ error: 'Security PIN must be strictly 6 digits' });
    }
    user.pin = pin;
  }

  // Keep user's cards & chats metadata aligned if name/email changed
  for (const card of store.cards) {
    if (card.userId === user.id) card.holder_name = user.name;
  }
  for (const ch of store.chats) {
    if (ch.userId === user.id) {
      ch.user_name = user.name;
      ch.user_email = user.email;
    }
  }
  for (const wr of store.withdrawalRequests) {
    if (wr.userId === user.id) {
      wr.user_name = user.name;
      wr.user_email = user.email;
      wr.account_number = user.account_number;
    }
  }

  if (user.kyc_status !== prevKycStatus) {
    const kycMessages: Record<UserRecord['kyc_status'], { title: string; message: string }> = {
      approved: {
        title: 'Identity Verification Approved',
        message: 'Your KYC verification is approved. Deposits and withdrawals are now unlocked.',
      },
      declined: {
        title: 'Identity Verification Declined',
        message: 'Please review and resubmit your identity verification documents.',
      },
      pending: {
        title: 'Identity Verification Under Review',
        message: 'Your KYC profile status has been set to pending compliance review.',
      },
      unverified: {
        title: 'Identity Verification Reset',
        message: 'Your KYC verification status requires re-verification.',
      },
    };
    const info = kycMessages[user.kyc_status];
    store.notifications.unshift({
      id: `notif-${Date.now()}`,
      userId: user.id,
      type: 'kyc',
      title: info.title,
      message: info.message,
      status: user.kyc_status,
      read: false,
      timestamp: new Date().toISOString(),
    });
  }

  await saveStore(store);
  const sanitized = { ...sanitizeUser(user), usd_balance: getBalance(user.id, 'USD') };
  if (user.kyc_status !== prevKycStatus) {
    emitToUser(user.id, { type: 'kyc:updated', payload: sanitized });
  }
  emitUserEvent('user:updated', sanitized);
  res.json(sanitized);
});

app.put('/api/admin/users/:id/kyc', requireAdmin, async (req, res) => {
  const user = store.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const status = req.body?.kyc_status;
  if (status !== 'unverified' && status !== 'pending' && status !== 'approved' && status !== 'declined') {
    return res.status(400).json({ error: 'Invalid KYC status' });
  }
  user.kyc_status = status;
  if (req.body?.kyc_doc_type !== undefined) {
    user.kyc_doc_type = String(req.body.kyc_doc_type).trim();
  }
  if (status !== 'unverified' && !user.kyc_submitted_at) {
    user.kyc_submitted_at = new Date().toISOString();
  }
  store.notifications.unshift({
    id: `notif-${Date.now()}`,
    userId: user.id,
    type: 'kyc',
    title:
      status === 'approved'
        ? 'Identity Verification Approved'
        : status === 'declined'
        ? 'Identity Verification Declined'
        : 'KYC Status Updated',
    message:
      status === 'approved'
        ? 'Your KYC verification is approved. Deposits and withdrawals are now unlocked.'
        : status === 'declined'
        ? 'Please review and resubmit your identity verification documents.'
        : `Your KYC verification status is now ${status}.`,
    status,
    read: false,
    timestamp: new Date().toISOString(),
  });
  await saveStore(store);
  const sanitized = { ...sanitizeUser(user), usd_balance: getBalance(user.id, 'USD') };
  emitToUser(user.id, { type: 'kyc:updated', payload: sanitized });
  emitUserEvent('user:updated', sanitized);
  res.json(sanitized);
});

app.delete('/api/admin/users/:id', requireAdmin, async (req, res) => {
  const actingAdmin = (req as express.Request & { currentUser: UserRecord }).currentUser;
  const targetId = req.params.id;
  if (targetId === 'user-admin-1' || targetId === actingAdmin.id) {
    return res.status(400).json({ error: 'Cannot delete the primary or currently signed-in admin account.' });
  }
  const idx = store.users.findIndex((u) => u.id === targetId);
  if (idx === -1) return res.status(404).json({ error: 'User not found' });

  store.users.splice(idx, 1);
  store.balances = store.balances.filter((b) => b.userId !== targetId);
  store.transactions = store.transactions.filter((t) => t.userId !== targetId);
  store.cards = store.cards.filter((c) => c.userId !== targetId);
  store.vaults = store.vaults.filter((v) => v.userId !== targetId);
  store.beneficiaries = store.beneficiaries.filter((b) => b.userId !== targetId);
  store.loans = store.loans.filter((l) => l.userId !== targetId);
  store.checkDeposits = store.checkDeposits.filter((c) => c.userId !== targetId);
  store.giftCards = store.giftCards.filter((g) => g.userId !== targetId);
  store.chats = store.chats.filter((c) => c.userId !== targetId);
  store.withdrawalRequests = store.withdrawalRequests.filter((w) => w.userId !== targetId);
  store.notifications = store.notifications.filter((n) => n.userId !== targetId);
  delete store.managedCoins[targetId];

  await saveStore(store);
  emitUserEvent('user:deleted', { id: targetId });
  res.json({ message: 'User account and associated ledger records deleted.' });
});

app.post('/api/admin/users/:id/transactions', requireAdmin, async (req, res) => {
  const user = store.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const {
    type = 'admin_credit',
    coin = 'USD',
    amount,
    status = 'successful',
    narration = 'Institutional Ledger Entry',
    sender_name,
    recipient_name,
    applyToBalance = true,
    created_at,
  } = req.body || {};

  const amt = parseFloat(amount);
  if (isNaN(amt) || amt <= 0) return res.status(400).json({ error: 'Valid positive amount is required' });

  const cleanCoin = String(coin).toUpperCase();
  const cleanType = String(type).trim() || 'admin_credit';
  const cleanStatus: TransactionRecord['status'] =
    status === 'pending' || status === 'failed' ? status : 'successful';

  const tx: TransactionRecord = {
    id: `tx-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    userId: user.id,
    reference: `PGF-ADM-${Math.floor(100000 + Math.random() * 900000)}`,
    type: cleanType,
    category: 'Admin Ledger Entry',
    coin: cleanCoin,
    amount: amt,
    status: cleanStatus,
    sender_name: sender_name ? String(sender_name).trim() : undefined,
    recipient_name: recipient_name ? String(recipient_name).trim() : undefined,
    narration: String(narration || 'Institutional Ledger Entry').trim(),
    created_at: created_at && !isNaN(Date.parse(String(created_at)))
      ? new Date(String(created_at)).toISOString()
      : new Date().toISOString(),
  };

  store.transactions.unshift(tx);

  if (applyToBalance && cleanStatus === 'successful') {
    const isDebit =
      cleanType === 'admin_debit' ||
      cleanType === 'withdrawal' ||
      cleanType === 'bank_transfer' ||
      cleanType === 'p2p_transfer_out' ||
      cleanType === 'send';
    adjustBalance(user.id, cleanCoin, isDebit ? -amt : amt);
  }

  await saveStore(store);
  emitToUser(user.id, { type: 'balance:updated', payload: { coin: cleanCoin } });
  emitUserEvent('user:updated', { ...sanitizeUser(user), usd_balance: getBalance(user.id, 'USD') });
  res.json({
    transaction: tx,
    balances: store.balances.filter((b) => b.userId === user.id),
  });
});

app.put('/api/admin/users/:id/suspend', requireAdmin, async (req, res) => {
  const user = store.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  user.status = 'suspended';
  await saveStore(store);
  const sanitized = { ...sanitizeUser(user), usd_balance: getBalance(user.id, 'USD') };
  emitUserEvent('user:updated', sanitized);
  res.json(sanitized);
});

app.put('/api/admin/users/:id/unsuspend', requireAdmin, async (req, res) => {
  const user = store.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  user.status = 'active';
  await saveStore(store);
  const sanitized = { ...sanitizeUser(user), usd_balance: getBalance(user.id, 'USD') };
  emitUserEvent('user:updated', sanitized);
  res.json(sanitized);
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
  emitToUser(user.id, { type: 'balance:updated', payload: { coin: String(coin).toUpperCase() } });
  emitUserEvent('user:updated', { ...sanitizeUser(user), usd_balance: getBalance(user.id, 'USD') });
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
  const { amount, status, adminNote, narration } = req.body || {};
  const prevStatus = tx.status;
  if (amount !== undefined && !isNaN(parseFloat(amount))) tx.amount = parseFloat(amount);
  if (status) tx.status = status;
  if (adminNote !== undefined) tx.admin_note = adminNote;
  if (narration !== undefined) tx.narration = String(narration);
  if (prevStatus === 'pending' && status === 'successful' && tx.type === 'deposit' && tx.amount > 0) {
    adjustBalance(tx.userId, tx.coin, tx.amount);
  }
  await saveStore(store);
  emitToUser(tx.userId, { type: 'balance:updated', payload: { coin: tx.coin } });
  const txUser = store.users.find((u) => u.id === tx.userId);
  if (txUser) {
    emitUserEvent('user:updated', { ...sanitizeUser(txUser), usd_balance: getBalance(txUser.id, 'USD') });
  }
  res.json(tx);
});

app.delete('/api/admin/transactions/:id', requireAdmin, async (req, res) => {
  const before = store.transactions.length;
  store.transactions = store.transactions.filter((t) => t.id !== req.params.id);
  if (store.transactions.length === before) {
    return res.status(404).json({ error: 'Transaction not found' });
  }
  await saveStore(store);
  res.json({ message: 'Transaction deleted' });
});

app.put('/api/admin/cards/:id/toggle-status', requireAdmin, async (req, res) => {
  const card = store.cards.find((c) => c.id === req.params.id);
  if (!card) return res.status(404).json({ error: 'Card not found' });
  card.status = card.status === 'active' ? 'frozen' : 'active';
  await saveStore(store);
  const { full_number: _fn, cvv: _cvv, ...safeCard } = card;
  res.json(safeCard);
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
  const sanitized = { ...sanitizeUser(user), usd_balance: getBalance(user.id, 'USD') };
  emitToUser(user.id, { type: 'kyc:updated', payload: sanitized });
  emitUserEvent('user:updated', sanitized);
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
  const sanitized = { ...sanitizeUser(user), usd_balance: getBalance(user.id, 'USD') };
  emitToUser(user.id, { type: 'kyc:updated', payload: sanitized });
  emitUserEvent('user:updated', sanitized);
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
  emitToUser(loan.userId, { type: 'balance:updated', payload: { coin: 'USD' } });
  const loanUser = store.users.find((u) => u.id === loan.userId);
  if (loanUser) {
    emitUserEvent('user:updated', { ...sanitizeUser(loanUser), usd_balance: getBalance(loanUser.id, 'USD') });
  }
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
  emitToUser(item.userId, { type: 'balance:updated', payload: { coin: item.currency } });
  const checkUser = store.users.find((u) => u.id === item.userId);
  if (checkUser) {
    emitUserEvent('user:updated', { ...sanitizeUser(checkUser), usd_balance: getBalance(checkUser.id, 'USD') });
  }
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
  emitToUser(item.userId, { type: 'balance:updated', payload: { coin: item.currency } });
  const gcUser = store.users.find((u) => u.id === item.userId);
  if (gcUser) {
    emitUserEvent('user:updated', { ...sanitizeUser(gcUser), usd_balance: getBalance(gcUser.id, 'USD') });
  }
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
  const wUser = store.users.find((u) => u.id === item.userId);
  if (wUser) {
    emitUserEvent('user:updated', { ...sanitizeUser(wUser), usd_balance: getBalance(wUser.id, 'USD') });
  }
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

// Ensure unmatched /api/* routes always return JSON 404 instead of falling through to SPA HTML
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

// Ensure /api/* errors always return JSON
app.use('/api', (err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('API error:', err);
  const message = err instanceof Error ? err.message : 'Internal server error';
  if (!res.headersSent) {
    res.status(500).json({ error: message });
  }
});
