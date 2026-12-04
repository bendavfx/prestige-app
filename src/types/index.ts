export interface User {
  id: string;
  uuid: string;
  account_number: string;
  name: string;
  firstname?: string;
  lastname?: string;
  email: string;
  phone?: string;
  birth_date?: string;
  gender?: string;
  street?: string;
  city?: string;
  state?: string;
  country?: string;
  zipcode?: string;
  isAdmin: boolean;
  status: 'active' | 'suspended';
  email_verified: boolean;
  two_factor_enabled?: boolean;
  biometric_enabled?: boolean;
  biometric_type?: 'face_id' | 'fingerprint';
  kyc_status: 'unverified' | 'pending' | 'approved' | 'declined';
  kycVerified?: boolean;
  kyc_doc_type?: string;
  kyc_submitted_at?: string;
  referral_code?: string;
  usd_balance?: number;
  created_at: string;
}

export interface Balance {
  userId?: string;
  coin: string;
  balance: number;
}

export interface Transaction {
  id: string;
  userId?: string;
  user_name?: string;
  user_email?: string;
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

export interface CardItem {
  id: string;
  card_type: 'virtual' | 'physical';
  card_brand: 'mastercard' | 'visa';
  masked_number: string;
  holder_name: string;
  expiry: string;
  status: 'active' | 'frozen';
  daily_limit: number;
  online_payments: boolean;
  international_payments: boolean;
  atm_withdrawals: boolean;
  delivery_address?: string;
  created_at: string;
}

export interface VaultItem {
  id: string;
  name: string;
  currency: string;
  target_amount: number;
  current_balance: number;
  created_at: string;
}

export interface BeneficiaryItem {
  id: string;
  name: string;
  account_number: string;
  bank_name: string;
}

export interface LoanItem {
  id: string;
  userId?: string;
  user_name?: string;
  user_email?: string;
  amount: number;
  repaid_amount: number;
  type: string;
  duration: number;
  interest_rate: number;
  reason: string;
  status: 'pending' | 'approved' | 'declined' | 'repaid';
  created_at: string;
}

export interface NotificationItem {
  id: string;
  type: string;
  coin?: string;
  title: string;
  message: string;
  status?: string;
  read: boolean;
  timestamp: string;
}

export interface CryptoCoinConfig {
  id: string;
  symbol: string;
  name: string;
  network: string;
  color: string;
  cgId: string;
  defaultAddress: string;
}

export interface FiatCurrencyConfig {
  id: string;
  symbol: string;
  name: string;
  symbolChar: string;
  rateToUsd: number; // how many units per 1 USD
  usdValue: number;  // 1 unit in USD
}

export interface InvestmentPlan {
  id: string;
  name: string;
  rate: number;
  period: string;
  type: 'daily' | 'after';
  duration: string;
  durationDays: number;
  min: number;
  max: number;
  withdrawal: string;
  featured?: boolean;
}

export interface CryptoAddressItem {
  coin_id: string;
  symbol: string;
  network: string;
  address: string;
  qr_path?: string;
}

export interface ChatMessage {
  id: string;
  userId: string;
  user_name?: string;
  user_email?: string;
  sender: 'user' | 'admin';
  message: string;
  created_at: string;
}

export interface CheckDepositItem {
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

export interface GiftCardItem {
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

export interface WithdrawalRequestItem {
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
