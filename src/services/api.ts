import {
  Balance,
  BeneficiaryItem,
  CardItem,
  ChatMessage,
  CheckDepositItem,
  CryptoAddressItem,
  GiftCardItem,
  LoanItem,
  NotificationItem,
  Transaction,
  User,
  VaultItem,
  WithdrawalRequestItem,
} from '../types';

class ApiClient {
  private async request<T = unknown>(
    endpoint: string,
    options: { method?: string; body?: unknown; headers?: Record<string, string> } = {}
  ): Promise<T> {
    const token = localStorage.getItem('token');
    const headers: Record<string, string> = { ...(options.headers || {}) };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    let bodyPayload: BodyInit | undefined;
    if (options.body instanceof FormData) {
      bodyPayload = options.body;
    } else if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json';
      bodyPayload = JSON.stringify(options.body);
    }

    const res = await fetch(endpoint, {
      method: options.method || 'GET',
      headers,
      body: bodyPayload,
      credentials: 'include',
      cache: 'no-store',
    });

    if (res.status === 204) {
      return undefined as T;
    }

    const rawText = await res.text();
    let data: unknown = undefined;
    let parseFailed = false;
    if (rawText) {
      try {
        data = JSON.parse(rawText);
      } catch {
        parseFailed = true;
      }
    }

    if (!res.ok) {
      const errMsg =
        data && typeof data === 'object' && 'error' in data && typeof (data as { error?: unknown }).error === 'string'
          ? (data as { error: string }).error
          : `Request failed (${res.status})`;
      throw new Error(errMsg);
    }

    if (parseFailed || data === undefined) {
      throw new Error('Invalid JSON response from server');
    }

    return data as T;
  }

  private async requestArray<T>(
    endpoint: string,
    options: { method?: string; body?: unknown; headers?: Record<string, string> } = {}
  ): Promise<T[]> {
    const data = await this.request<unknown>(endpoint, options);
    return Array.isArray(data) ? (data as T[]) : [];
  }

  getCoinRates() {
    return this.request<{ rates: Record<string, number>; changes: Record<string, number>; fiat: Record<string, number> }>('/api/rates');
  }

  login(email: string, password: string) {
    return this.request<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
  }

  loginWithPin(email: string, pin: string) {
    return this.request<{ token: string; user: User }>('/api/auth/pin-login', {
      method: 'POST',
      body: { email, pin },
    });
  }

  register(payload: Record<string, unknown>) {
    return this.request<{ token: string; user: User; message: string }>('/api/auth/register', {
      method: 'POST',
      body: payload,
    });
  }

  adminRegister(payload: Record<string, unknown>) {
    return this.request<{ token: string; user: User; message: string }>('/api/auth/admin-register', {
      method: 'POST',
      body: payload,
    });
  }

  verifyEmail(email: string, code: string) {
    return this.request<{ verified: boolean; message: string }>('/api/auth/verify-email', {
      method: 'POST',
      body: { email, code },
    });
  }

  setupPin(email: string, pin: string) {
    return this.request<{ message: string }>('/api/auth/setup-pin', {
      method: 'POST',
      body: { email, pin },
    });
  }

  getProfile() {
    return this.request<User>('/api/auth/profile');
  }

  changePassword(currentPassword: string, newPassword: string) {
    return this.request<{ message: string }>('/api/auth/change-password', {
      method: 'PUT',
      body: { currentPassword, newPassword },
    });
  }

  changePin(currentPin: string, newPin: string) {
    return this.request<{ message: string }>('/api/auth/change-pin', {
      method: 'PUT',
      body: { currentPin, newPin },
    });
  }

  toggle2FA() {
    return this.request<{ two_factor_enabled: boolean; user: User }>('/api/auth/toggle-2fa', {
      method: 'PUT',
    });
  }

  updateBiometric(enabled: boolean, type: 'face_id' | 'fingerprint') {
    return this.request<{ biometric_enabled: boolean; biometric_type: 'face_id' | 'fingerprint'; user: User }>('/api/auth/biometric', {
      method: 'PUT',
      body: { enabled, type },
    });
  }

  getBalances() {
    return this.requestArray<Balance>('/api/wallet/balances');
  }

  getTransactions(coin?: string | null) {
    const q = coin ? `?coin=${encodeURIComponent(coin)}` : '';
    return this.requestArray<Transaction>(`/api/wallet/transactions${q}`);
  }

  getNotifications() {
    return this.requestArray<NotificationItem>('/api/wallet/notifications');
  }

  getManagedCoins() {
    return this.request<Record<string, boolean>>('/api/wallet/managed-coins');
  }

  saveManagedCoins(data: Record<string, boolean>) {
    return this.request<Record<string, boolean>>('/api/wallet/managed-coins', {
      method: 'PUT',
      body: data,
    });
  }

  createDeposit(coinId: string, coin: string) {
    return this.request<Transaction>('/api/wallet/deposit', {
      method: 'POST',
      body: { coinId, coin },
    });
  }

  depositCheck(payload: { amount: number; currency: string; checkNumber: string; frontImage?: string; backImage?: string }) {
    return this.request<{ message: string; record: CheckDepositItem }>('/api/wallet/deposit-check', {
      method: 'POST',
      body: payload,
    });
  }

  depositGiftCard(payload: { brand: string; amount: number; currency: string; cardCode: string; image?: string }) {
    return this.request<{ message: string; record: GiftCardItem }>('/api/wallet/deposit-gift-card', {
      method: 'POST',
      body: payload,
    });
  }

  buyCrypto(payload: { coin: string; fiatCurrency: string; fiatAmount: number; cryptoAmount: number; paymentMethod: string }) {
    return this.request<{ message: string; transaction: Transaction }>('/api/wallet/buy', {
      method: 'POST',
      body: payload,
    });
  }

  swap(payload: { fromCoin: string; toCoin: string; fromAmount: number; toAmount: number }) {
    return this.request<{ message: string; transaction: Transaction }>('/api/wallet/swap', {
      method: 'POST',
      body: payload,
    });
  }

  swapCash(payload: { fromCurrency: string; toCurrency: string; fromAmount: number; toAmount: number }) {
    return this.request<{ message: string; transaction: Transaction }>('/api/wallet/swap-cash', {
      method: 'POST',
      body: payload,
    });
  }

  lookupAccount(accountNumber: string) {
    return this.request<{ id: string; name: string; account_number: string; country?: string }>(
      `/api/wallet/lookup-account?accountNumber=${encodeURIComponent(accountNumber)}`
    );
  }

  sendP2P(payload: { accountNumber: string; amount: number; currency: string; narration: string; pin: string }) {
    return this.request<{ message: string; reference: string; recipientName: string; transaction: Transaction }>('/api/wallet/send-p2p', {
      method: 'POST',
      body: payload,
    });
  }

  sendCash(payload: {
    currency: string;
    amount: number;
    recipientName: string;
    accountNumber: string;
    bankName: string;
    narration: string;
    transferType: string;
    pin: string;
  }) {
    return this.request<{ message: string; reference: string; transaction: Transaction }>('/api/wallet/send-cash', {
      method: 'POST',
      body: payload,
    });
  }

  sendCrypto(payload: { coin: string; amount: number; recipientAddress: string; transferType?: string; pin: string }) {
    return this.request<{ message: string; reference: string; transactionId: string; transaction: Transaction }>('/api/wallet/send-crypto', {
      method: 'POST',
      body: payload,
    });
  }

  getCards() {
    return this.requestArray<CardItem>('/api/wallet/cards');
  }

  revealCard(payload: { cardId: string; pin: string }) {
    return this.request<{ full_number: string; cvv: string; expiry: string }>('/api/wallet/cards/reveal', {
      method: 'POST',
      body: payload,
    });
  }

  toggleCardStatus(cardId: string, pin: string) {
    return this.request<{ status: 'active' | 'frozen' }>(`/api/wallet/cards/${cardId}/toggle-status`, {
      method: 'PUT',
      body: { pin },
    });
  }

  updateCardSettings(cardId: string, settings: Partial<CardItem>) {
    return this.request<{ message: string }>(`/api/wallet/cards/${cardId}/settings`, {
      method: 'PUT',
      body: settings,
    });
  }

  createCard(payload: {
    cardType: 'virtual' | 'physical';
    cardBrand: 'mastercard' | 'visa';
    paymentMethod?: string;
    paymentCoin?: string;
    deliveryStreet?: string;
    deliveryState?: string;
  }) {
    return this.request<{ message: string; card: CardItem }>('/api/wallet/cards/create', {
      method: 'POST',
      body: payload,
    });
  }

  getVaults() {
    return this.requestArray<VaultItem>('/api/wallet/vaults');
  }

  createVault(payload: { name: string; targetAmount: number; currency: string }) {
    return this.request<VaultItem>('/api/wallet/vaults', {
      method: 'POST',
      body: payload,
    });
  }

  depositToVault(vaultId: string, payload: { amount: number; currency?: string }) {
    return this.request<VaultItem>(`/api/wallet/vaults/${vaultId}/deposit`, {
      method: 'POST',
      body: payload,
    });
  }

  withdrawFromVault(vaultId: string, payload: { amount: number; currency?: string }) {
    return this.request<VaultItem>(`/api/wallet/vaults/${vaultId}/withdraw`, {
      method: 'POST',
      body: payload,
    });
  }

  deleteVault(vaultId: string) {
    return this.request<{ message: string }>(`/api/wallet/vaults/${vaultId}`, {
      method: 'DELETE',
    });
  }

  getBeneficiaries() {
    return this.requestArray<BeneficiaryItem>('/api/wallet/beneficiaries');
  }

  addBeneficiary(payload: { name: string; accountNumber: string; bankName: string }) {
    return this.request<BeneficiaryItem>('/api/wallet/beneficiaries', {
      method: 'POST',
      body: payload,
    });
  }

  deleteBeneficiary(id: string) {
    return this.request<{ message: string }>(`/api/wallet/beneficiaries/${id}`, {
      method: 'DELETE',
    });
  }

  getLoans() {
    return this.requestArray<LoanItem>('/api/wallet/loans');
  }

  applyForLoan(payload: { amount: number; type: string; duration: number; reason: string }) {
    return this.request<{ message: string; loan: LoanItem }>('/api/wallet/loan', {
      method: 'POST',
      body: payload,
    });
  }

  repayLoan(loanId: string, amount: number) {
    return this.request<LoanItem>(`/api/wallet/loans/${loanId}/repay`, {
      method: 'POST',
      body: { amount },
    });
  }

  async getStatement() {
    const res = await this.request<{
      bankName: string;
      bankAddress: string;
      bankPhone: string;
      accountHolder: string;
      accountNumber: string;
      accountType: string;
      statementPeriod: string;
      generatedAt: string;
      userStreet?: string;
      userCity?: string;
      userState?: string;
      userCountry?: string;
      userZipcode?: string;
      userPhone?: string;
      openingBalance: number;
      closingBalance: number;
      transactions: Transaction[];
    }>('/api/wallet/statement');
    return {
      ...res,
      transactions: Array.isArray(res?.transactions) ? res.transactions : [],
    };
  }

  invest(payload: { amount: number; currency: string; planName: string; rate: string; period: string; duration: string }) {
    return this.request<{ message: string; reference: string; transaction: Transaction }>('/api/wallet/invest', {
      method: 'POST',
      body: payload,
    });
  }

  uploadKYC(payload: { docType: string; docNumber?: string }) {
    return this.request<{ message: string; user: User }>('/api/kyc/upload', {
      method: 'POST',
      body: payload,
    });
  }

  getChatHistory() {
    return this.requestArray<ChatMessage>('/api/chat/history');
  }

  sendMessage(message: string) {
    return this.request<ChatMessage>('/api/chat/send', {
      method: 'POST',
      body: { message },
    });
  }

  sendAdminReply(userId: string, message: string) {
    return this.request<ChatMessage>('/api/chat/admin-reply', {
      method: 'POST',
      body: { userId, message },
    });
  }

  getCryptoAddresses() {
    return this.requestArray<CryptoAddressItem>('/api/admin/crypto-addresses');
  }

  updateCryptoAddress(coinId: string, address: string) {
    return this.request<CryptoAddressItem>(`/api/admin/crypto-addresses/${coinId}`, {
      method: 'PUT',
      body: { address },
    });
  }

  getAdminUsers() {
    return this.requestArray<User>('/api/admin/users');
  }

  async getAdminUserFull(userId: string) {
    const res = await this.request<{
      user: User;
      balances: Balance[];
      transactions: Transaction[];
      cards: CardItem[];
      loans: LoanItem[];
      vaults: VaultItem[];
      beneficiaries: BeneficiaryItem[];
      checkDeposits: CheckDepositItem[];
      giftCards: GiftCardItem[];
      withdrawalRequests: WithdrawalRequestItem[];
    }>(`/api/admin/users/${userId}/full`);
    return {
      ...res,
      balances: Array.isArray(res?.balances) ? res.balances : [],
      transactions: Array.isArray(res?.transactions) ? res.transactions : [],
      cards: Array.isArray(res?.cards) ? res.cards : [],
      loans: Array.isArray(res?.loans) ? res.loans : [],
      vaults: Array.isArray(res?.vaults) ? res.vaults : [],
      beneficiaries: Array.isArray(res?.beneficiaries) ? res.beneficiaries : [],
      checkDeposits: Array.isArray(res?.checkDeposits) ? res.checkDeposits : [],
      giftCards: Array.isArray(res?.giftCards) ? res.giftCards : [],
      withdrawalRequests: Array.isArray(res?.withdrawalRequests) ? res.withdrawalRequests : [],
    };
  }

  updateAdminUser(
    userId: string,
    payload: Partial<User> & { newPassword?: string; newPin?: string }
  ) {
    return this.request<User>(`/api/admin/users/${userId}`, {
      method: 'PUT',
      body: payload,
    });
  }

  updateAdminUserKyc(
    userId: string,
    kyc_status: 'unverified' | 'pending' | 'approved' | 'declined',
    kyc_doc_type?: string
  ) {
    return this.request<User>(`/api/admin/users/${userId}/kyc`, {
      method: 'PUT',
      body: { kyc_status, ...(kyc_doc_type !== undefined ? { kyc_doc_type } : {}) },
    });
  }

  deleteAdminUser(userId: string) {
    return this.request<{ message: string }>(`/api/admin/users/${userId}`, {
      method: 'DELETE',
    });
  }

  createAdminUserTransaction(
    userId: string,
    payload: {
      type: string;
      coin: string;
      amount: number;
      status: 'successful' | 'pending' | 'failed';
      narration: string;
      sender_name?: string;
      recipient_name?: string;
      applyToBalance?: boolean;
    }
  ) {
    return this.request<{ transaction: Transaction; balances: Balance[] }>(
      `/api/admin/users/${userId}/transactions`,
      {
        method: 'POST',
        body: payload,
      }
    );
  }

  suspendUser(userId: string) {
    return this.request<User>(`/api/admin/users/${userId}/suspend`, { method: 'PUT' });
  }

  unsuspendUser(userId: string) {
    return this.request<User>(`/api/admin/users/${userId}/unsuspend`, { method: 'PUT' });
  }

  async getUserBalances(userId: string) {
    const res = await this.request<{ user: User; balances: Balance[]; transactions: Transaction[] }>(`/api/admin/users/${userId}/balances`);
    return {
      ...res,
      balances: Array.isArray(res?.balances) ? res.balances : [],
      transactions: Array.isArray(res?.transactions) ? res.transactions : [],
    };
  }

  updateUserBalance(userId: string, payload: { coin: string; balance: number; markAsTransaction: boolean; narration?: string }) {
    return this.request<{ balances: Balance[] }>(`/api/admin/users/${userId}/balances`, {
      method: 'PUT',
      body: payload,
    });
  }

  getAdminTransactions(status = 'all') {
    const q = status === 'all' ? '' : `?status=${status}`;
    return this.requestArray<Transaction>(`/api/admin/transactions${q}`);
  }

  updateTransaction(id: string, payload: { amount?: number; status?: string; adminNote?: string; narration?: string }) {
    return this.request<Transaction>(`/api/admin/transactions/${id}`, {
      method: 'PUT',
      body: payload,
    });
  }

  deleteTransaction(id: string) {
    return this.request<{ message: string }>(`/api/admin/transactions/${id}`, {
      method: 'DELETE',
    });
  }

  toggleAdminCardStatus(cardId: string) {
    return this.request<CardItem>(`/api/admin/cards/${cardId}/toggle-status`, {
      method: 'PUT',
    });
  }

  getAdminKYC() {
    return this.requestArray<User>('/api/admin/kyc');
  }

  approveKYC(userId: string) {
    return this.request<User>(`/api/admin/kyc/${userId}/approve`, { method: 'PUT' });
  }

  declineKYC(userId: string) {
    return this.request<User>(`/api/admin/kyc/${userId}/decline`, { method: 'PUT' });
  }

  getAdminLoans() {
    return this.requestArray<LoanItem>('/api/admin/loans');
  }

  approveLoan(id: string) {
    return this.request<LoanItem>(`/api/admin/loans/${id}/approve`, { method: 'PUT' });
  }

  declineLoan(id: string) {
    return this.request<LoanItem>(`/api/admin/loans/${id}/decline`, { method: 'PUT' });
  }

  getAdminChecks() {
    return this.requestArray<CheckDepositItem>('/api/admin/check-deposits');
  }

  approveAdminCheck(id: string) {
    return this.request<CheckDepositItem>(`/api/admin/check-deposits/${id}/approve`, { method: 'PUT' });
  }

  declineAdminCheck(id: string) {
    return this.request<CheckDepositItem>(`/api/admin/check-deposits/${id}/decline`, { method: 'PUT' });
  }

  deleteAdminCheck(id: string) {
    return this.request<{ message: string }>(`/api/admin/check-deposits/${id}`, { method: 'DELETE' });
  }

  getAdminGiftCards() {
    return this.requestArray<GiftCardItem>('/api/admin/gift-cards');
  }

  approveAdminGiftCard(id: string) {
    return this.request<GiftCardItem>(`/api/admin/gift-cards/${id}/approve`, { method: 'PUT' });
  }

  declineAdminGiftCard(id: string) {
    return this.request<GiftCardItem>(`/api/admin/gift-cards/${id}/decline`, { method: 'PUT' });
  }

  deleteAdminGiftCard(id: string) {
    return this.request<{ message: string }>(`/api/admin/gift-cards/${id}`, { method: 'DELETE' });
  }

  getAdminChats() {
    return this.requestArray<ChatMessage>('/api/admin/chats');
  }

  createWithdrawalRequest(payload: {
    method: string;
    currency: string;
    amount: number;
    destination: string;
    narration?: string;
  }) {
    return this.request<{ request: WithdrawalRequestItem; chatMessage: ChatMessage }>('/api/wallet/withdrawal-request', {
      method: 'POST',
      body: payload,
    });
  }

  getWithdrawalRequests() {
    return this.requestArray<WithdrawalRequestItem>('/api/wallet/withdrawal-requests');
  }

  getAdminWithdrawalRequests() {
    return this.requestArray<WithdrawalRequestItem>('/api/admin/withdrawal-requests');
  }

  approveWithdrawalRequest(id: string, payload?: { adminNote?: string; force?: boolean }) {
    return this.request<WithdrawalRequestItem>(`/api/admin/withdrawal-requests/${id}/approve`, {
      method: 'PUT',
      body: payload || {},
    });
  }

  declineWithdrawalRequest(id: string, reason?: string) {
    return this.request<WithdrawalRequestItem>(`/api/admin/withdrawal-requests/${id}/decline`, {
      method: 'PUT',
      body: { reason },
    });
  }

  async syncSupport() {
    const res = await this.request<{
      chats: ChatMessage[];
      withdrawalRequests: WithdrawalRequestItem[];
      balances?: Balance[];
      adminChats: ChatMessage[];
      adminWithdrawals: WithdrawalRequestItem[];
      adminUsers?: User[];
      adminTyping: boolean;
      typingUsers: Record<string, { userName: string; isTyping: boolean }>;
      user: User;
    }>('/api/support/sync');
    return {
      ...res,
      chats: Array.isArray(res?.chats) ? res.chats : [],
      withdrawalRequests: Array.isArray(res?.withdrawalRequests) ? res.withdrawalRequests : [],
      balances: Array.isArray(res?.balances) ? res.balances : undefined,
      adminChats: Array.isArray(res?.adminChats) ? res.adminChats : [],
      adminWithdrawals: Array.isArray(res?.adminWithdrawals) ? res.adminWithdrawals : [],
      adminUsers: Array.isArray(res?.adminUsers) ? res.adminUsers : undefined,
    };
  }

  sendTypingHttp(isTyping: boolean, userId?: string) {
    return this.request<{ ok: boolean }>('/api/chat/typing', {
      method: 'POST',
      body: { isTyping, ...(userId ? { userId } : {}) },
    });
  }
}

export const api = new ApiClient();
