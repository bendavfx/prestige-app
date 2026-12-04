import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  Crown,
  Gift,
  KeyRound,
  Lock,
  MessageCircle,
  Plus,
  Receipt,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  UserCheck,
  UserCog,
  Users,
  UserX,
  Wallet,
  XCircle,
} from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import {
  Balance,
  BeneficiaryItem,
  CardItem,
  CheckDepositItem,
  CryptoAddressItem,
  GiftCardItem,
  LoanItem,
  Transaction,
  User,
  VaultItem,
  WithdrawalRequestItem,
} from '../types';
import { FIAT_CURRENCIES, UNIQUE_CRYPTO_SYMBOLS, formatMoney } from '../data/constants';
import { LoadingSpinner } from '../components/LayoutChrome';
import { AgentAvatar, UserAvatar } from '../components/BrandAssets';

type AdminTab = 'users' | 'withdrawals' | 'chats' | 'transactions' | 'loans_deposits' | 'addresses';
type UserFilter = 'all' | 'needs_kyc' | 'verified' | 'suspended';
type UserDetailTab = 'balances' | 'profile' | 'security' | 'transactions' | 'requests';

function KycStatusText({ status }: { status?: User['kyc_status'] }) {
  if (status === 'approved') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 size={14} className="shrink-0" />
        KYC Verified
      </span>
    );
  }
  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
        <Clock size={14} className="shrink-0" />
        KYC Pending
      </span>
    );
  }
  if (status === 'declined') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
        <XCircle size={14} className="shrink-0" />
        KYC Declined
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
      <ShieldAlert size={14} className="shrink-0" />
      KYC Unverified
    </span>
  );
}

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    wsConnected,
    adminChats,
    adminWithdrawals,
    sendAdminRealtimeReply,
    refreshSupportData,
    typingUsers,
    sendTypingStatus,
  } = useApp();

  const initialTab = (searchParams.get('tab') as AdminTab) || 'users';
  const initialChatUser = searchParams.get('chatUser') || '';

  const [tab, setTab] = useState<AdminTab>(initialTab);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [users, setUsers] = useState<User[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [userFilter, setUserFilter] = useState<UserFilter>('all');
  const [userSort, setUserSort] = useState<'newest' | 'balance' | 'name'>('newest');

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [txStatusFilter, setTxStatusFilter] = useState('all');
  const [loans, setLoans] = useState<LoanItem[]>([]);
  const [checks, setChecks] = useState<CheckDepositItem[]>([]);
  const [giftCards, setGiftCards] = useState<GiftCardItem[]>([]);
  const [addresses, setAddresses] = useState<CryptoAddressItem[]>([]);
  const [addrEdits, setAddrEdits] = useState<Record<string, string>>({});
  const [savedAddrId, setSavedAddrId] = useState<string>('');

  const [activeChatUserId, setActiveChatUserId] = useState<string>(initialChatUser);
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const [busyUserId, setBusyUserId] = useState<string>('');

  const chatBottomRef = useRef<HTMLDivElement>(null);
  const adminTypingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastAdminTypingEmitRef = useRef<number>(0);

  const loadAll = useCallback(
    async (silent = false) => {
      if (silent) setRefreshing(true);
      try {
        const [u, t, l, c, g, a] = await Promise.all([
          api.getAdminUsers().catch(() => []),
          api.getAdminTransactions('all').catch(() => []),
          api.getAdminLoans().catch(() => []),
          api.getAdminChecks().catch(() => []),
          api.getAdminGiftCards().catch(() => []),
          api.getCryptoAddresses().catch(() => []),
          refreshSupportData(),
        ]);
        setUsers(u);
        setTransactions(t);
        setLoans(l);
        setChecks(c);
        setGiftCards(g);
        setAddresses(a);
        setAddrEdits(Object.fromEntries(a.map((item) => [item.coin_id, item.address])));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [refreshSupportData]
  );

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (tab === 'chats') {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [adminChats.length, tab, activeChatUserId, typingUsers]);

  const switchTab = (nextTab: AdminTab, chatUid?: string) => {
    setTab(nextTab);
    if (chatUid) setActiveChatUserId(chatUid);
    const nextParams = new URLSearchParams();
    if (nextTab !== 'users') nextParams.set('tab', nextTab);
    if (chatUid) nextParams.set('chatUser', chatUid);
    setSearchParams(nextParams, { replace: true });
  };

  const handleQuickKycApprove = async (e: React.MouseEvent, u: User) => {
    e.stopPropagation();
    setBusyUserId(u.id);
    setActionError('');
    try {
      const updated = await api.updateAdminUserKyc(u.id, 'approved');
      setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, ...updated } : x)));
      setActionMessage(`${u.name}'s KYC status is now verified.`);
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Unable to update KYC');
    } finally {
      setBusyUserId('');
    }
  };

  const handleToggleSuspend = async (e: React.MouseEvent, u: User) => {
    e.stopPropagation();
    setBusyUserId(u.id);
    setActionError('');
    try {
      const updated =
        u.status === 'suspended' ? await api.unsuspendUser(u.id) : await api.suspendUser(u.id);
      setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, ...updated } : x)));
      setActionMessage(`${u.name} is now ${updated.status}.`);
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Unable to change account status');
    } finally {
      setBusyUserId('');
    }
  };

  const handleTxStatus = async (txId: string, status: 'successful' | 'failed') => {
    setActionError('');
    try {
      const updated = await api.updateTransaction(txId, { status });
      setTransactions((prev) => prev.map((t) => (t.id === txId ? { ...t, ...updated } : t)));
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Unable to update transaction');
    }
  };

  const handleAddressSave = async (coinId: string) => {
    const val = addrEdits[coinId]?.trim();
    if (!val) return;
    const updated = await api.updateCryptoAddress(coinId, val);
    setAddresses((prev) => prev.map((a) => (a.coin_id === coinId ? updated : a)));
    setSavedAddrId(coinId);
    setTimeout(() => setSavedAddrId(''), 2000);
  };

  const handleAdminReplyChange = (userId: string, value: string) => {
    setReplyText((prev) => ({ ...prev, [userId]: value }));
    if (!value.trim()) {
      if (adminTypingTimerRef.current) clearTimeout(adminTypingTimerRef.current);
      sendTypingStatus(false, userId);
      lastAdminTypingEmitRef.current = 0;
      return;
    }
    const now = Date.now();
    if (now - lastAdminTypingEmitRef.current > 1400) {
      sendTypingStatus(true, userId);
      lastAdminTypingEmitRef.current = now;
    }
    if (adminTypingTimerRef.current) clearTimeout(adminTypingTimerRef.current);
    adminTypingTimerRef.current = setTimeout(() => {
      sendTypingStatus(false, userId);
      lastAdminTypingEmitRef.current = 0;
    }, 2400);
  };

  const handleReplySend = async (userId: string) => {
    const msg = replyText[userId]?.trim();
    if (!msg) return;
    if (adminTypingTimerRef.current) clearTimeout(adminTypingTimerRef.current);
    lastAdminTypingEmitRef.current = 0;
    sendTypingStatus(false, userId);
    await sendAdminRealtimeReply(userId, msg);
    setReplyText((prev) => ({ ...prev, [userId]: '' }));
  };

  const handleApproveWithdrawal = async (id: string, force = false) => {
    setActionError('');
    try {
      await api.approveWithdrawalRequest(id, { force });
      await Promise.all([refreshSupportData(), loadAll(true)]);
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Unable to approve withdrawal');
    }
  };

  const handleDeclineWithdrawal = async (id: string) => {
    setActionError('');
    try {
      await api.declineWithdrawalRequest(id, 'Verification or liquidity clearance required.');
      await refreshSupportData();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Unable to decline withdrawal');
    }
  };

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return [...users]
      .filter((u) => {
        if (userFilter === 'needs_kyc') return !u.isAdmin && u.kyc_status !== 'approved';
        if (userFilter === 'verified') return u.kyc_status === 'approved';
        if (userFilter === 'suspended') return u.status === 'suspended';
        return true;
      })
      .filter((u) => {
        if (!q) return true;
        return (
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          String(u.account_number || '').includes(q) ||
          String(u.uuid || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (userSort === 'balance') {
          return (b.usd_balance ?? 0) - (a.usd_balance ?? 0);
        }
        if (userSort === 'name') {
          return a.name.localeCompare(b.name);
        }
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  }, [users, userSearch, userFilter, userSort]);

  if (loading) return <LoadingSpinner fullScreen />;

  const visibleTxs =
    txStatusFilter === 'all' ? transactions : transactions.filter((t) => t.status === txStatusFilter);

  const chatThreadUsers = Array.from(new Set(adminChats.map((c) => c.userId)));
  const selectedThreadUserId = activeChatUserId || chatThreadUsers[0] || '';
  const pendingWithdrawalsCount = adminWithdrawals.filter((w) => w.status === 'pending').length;
  const needsKycCount = users.filter((u) => !u.isAdmin && u.kyc_status !== 'approved').length;
  const pendingLoansCount = loans.filter((l) => l.status === 'pending').length;
  const pendingDepositsCount =
    checks.filter((c) => c.status === 'pending').length +
    giftCards.filter((g) => g.status === 'pending').length;

  const navItems: Array<{
    id: AdminTab;
    label: string;
    count?: number;
    icon: React.ComponentType<{ size?: number; className?: string }>;
  }> = [
    { id: 'users', label: 'Clients & Accounts', count: users.length, icon: Users },
    { id: 'withdrawals', label: 'Withdrawals Desk', count: pendingWithdrawalsCount, icon: ArrowUpRight },
    { id: 'chats', label: 'Live Support Desk', count: chatThreadUsers.length, icon: MessageCircle },
    { id: 'transactions', label: 'All Transactions', count: transactions.length, icon: Receipt },
    {
      id: 'loans_deposits',
      label: 'Loans & Deposits',
      count: pendingLoansCount + pendingDepositsCount,
      icon: Banknote,
    },
    { id: 'addresses', label: 'Crypto Wallets', icon: Wallet },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070C18] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3.5">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => navigate('/dashboard')}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft size={16} />
              <span className="hidden sm:inline">App</span>
            </button>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-blue-600 text-amber-300 flex items-center justify-center shrink-0">
                <Crown size={18} />
              </div>
              <div className="min-w-0">
                <h1 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white truncate">
                  Admin Control Center
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  Security Finance Bank of New York · {wsConnected ? 'Live Sync' : 'HTTP Sync'}
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => loadAll(true)}
            disabled={refreshing}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
            <span>{refreshing ? 'Refreshing…' : 'Refresh'}</span>
          </button>
        </div>
      </header>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 grid lg:grid-cols-[260px_minmax(0,1fr)] gap-6 items-start">
        {/* Desktop Sidebar + Mobile Nav */}
        <aside className="lg:sticky lg:top-24 space-y-3">
          <div className="bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 p-2.5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => switchTab(item.id)}
                  className={`min-h-[46px] px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-between gap-2 transition-colors text-left ${
                    active
                      ? 'bg-slate-900 dark:bg-blue-600 text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon size={17} className="shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span
                      className={`text-xs font-mono tabular-nums shrink-0 ${
                        active ? 'text-blue-200' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="hidden lg:block bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Quick Tip
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Click any client row to open their full editor—approve KYC, set balances, edit profile details, reset PIN/password, and manage transactions in one view.
            </p>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="min-w-0 space-y-6">
          {/* Interactive KPI Summary Strip */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3.5">
            <button
              type="button"
              onClick={() => {
                switchTab('users');
                setUserFilter('all');
              }}
              className="text-left bg-white dark:bg-[#0D1528] hover:border-blue-500/50 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 transition-colors flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Total Clients
                </p>
                <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                  {users.length}
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Users size={20} />
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                switchTab('users');
                setUserFilter('needs_kyc');
              }}
              className="text-left bg-white dark:bg-[#0D1528] hover:border-amber-500/50 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 transition-colors flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Needs KYC Review
                </p>
                <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                  {needsKycCount}
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <ShieldCheck size={20} />
              </div>
            </button>

            <button
              type="button"
              onClick={() => switchTab('withdrawals')}
              className="text-left bg-white dark:bg-[#0D1528] hover:border-blue-500/50 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 transition-colors flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Pending Withdrawals
                </p>
                <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                  {pendingWithdrawalsCount}
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0">
                <ArrowUpRight size={20} />
              </div>
            </button>

            <button
              type="button"
              onClick={() => switchTab('loans_deposits')}
              className="text-left bg-white dark:bg-[#0D1528] hover:border-blue-500/50 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 transition-colors flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Pending Loans &amp; Checks
                </p>
                <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                  {pendingLoansCount + pendingDepositsCount}
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Banknote size={20} />
              </div>
            </button>
          </div>

          {actionMessage && (
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-sm font-medium flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} />
                {actionMessage}
              </span>
              <button
                onClick={() => setActionMessage('')}
                className="text-xs font-semibold underline shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {actionError && (
            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm font-medium flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                <AlertTriangle size={16} />
                {actionError}
              </span>
              <button
                onClick={() => setActionError('')}
                className="text-xs font-semibold underline shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* TAB 1: CLIENTS & ACCOUNTS (PRIMARY WORKSPACE) */}
          {tab === 'users' && (
            <section className="space-y-4">
              {/* Search, Segmented Filters & Sort */}
              <div className="bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <div className="flex flex-col md:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Search client name, email, or 10-digit account number..."
                      className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <select
                    value={userSort}
                    onChange={(e) => setUserSort(e.target.value as 'newest' | 'balance' | 'name')}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-semibold focus:outline-none focus:border-blue-600"
                  >
                    <option value="newest">Sort: Newest Registered</option>
                    <option value="balance">Sort: Highest USD Balance</option>
                    <option value="name">Sort: Alphabetical (A–Z)</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: 'all', label: `All Accounts (${users.length})` },
                      { id: 'needs_kyc', label: `Needs KYC (${needsKycCount})` },
                      {
                        id: 'verified',
                        label: `KYC Verified (${users.filter((u) => u.kyc_status === 'approved').length})`,
                      },
                      {
                        id: 'suspended',
                        label: `Suspended (${users.filter((u) => u.status === 'suspended').length})`,
                      },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setUserFilter(f.id)}
                      className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        userFilter === f.id
                          ? 'bg-slate-900 dark:bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Client List */}
              <div className="bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                {filteredUsers.length === 0 ? (
                  <div className="p-10 text-center space-y-3">
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      No accounts match the current search or filter.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setUserSearch('');
                        setUserFilter('all');
                      }}
                      className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-blue-600 text-white text-sm font-semibold"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  filteredUsers.map((u) => (
                    <div
                      key={u.id}
                      onClick={() => navigate(`/admin/user/${u.id}`)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          navigate(`/admin/user/${u.id}`);
                        }
                      }}
                      className="p-4 sm:p-5 hover:bg-slate-50/90 dark:hover:bg-slate-800/40 transition-colors cursor-pointer flex flex-col xl:flex-row xl:items-center justify-between gap-4"
                    >
                      <div className="flex items-start sm:items-center gap-4 min-w-0">
                        <UserAvatar gender={u.gender} name={u.name} size={48} />
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                            <p className="font-bold text-base text-slate-900 dark:text-white truncate">
                              {u.name}
                            </p>
                            {u.isAdmin && (
                              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                                · Administrator
                              </span>
                            )}
                            <span
                              className={`text-xs font-semibold ${
                                u.status === 'suspended'
                                  ? 'text-red-600 dark:text-red-400'
                                  : 'text-emerald-600 dark:text-emerald-400'
                              }`}
                            >
                              · {u.status === 'suspended' ? 'Suspended' : 'Active'}
                            </span>
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                              ·
                            </span>
                            <KycStatusText status={u.kyc_status} />
                          </div>

                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                            <span className="truncate">{u.email}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-300">
                              Acct {u.account_number}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                              USD Balance: ${formatMoney(u.usd_balance ?? 0)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>Joined {new Date(u.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>

                      <div
                        className="flex flex-wrap items-center gap-2.5 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => navigate(`/admin/user/${u.id}`)}
                          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
                        >
                          <UserCog size={16} />
                          <span>Edit Everything</span>
                          <ChevronRight size={15} />
                        </button>

                        {!u.isAdmin && u.kyc_status !== 'approved' && (
                          <button
                            type="button"
                            disabled={busyUserId === u.id}
                            onClick={(e) => handleQuickKycApprove(e, u)}
                            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap disabled:opacity-50"
                          >
                            <CheckCircle2 size={16} />
                            <span>Approve KYC</span>
                          </button>
                        )}

                        {!u.isAdmin && (
                          <>
                            <button
                              type="button"
                              onClick={() => switchTab('chats', u.id)}
                              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
                            >
                              <MessageCircle size={16} />
                              <span>Chat</span>
                            </button>

                            <button
                              type="button"
                              disabled={busyUserId === u.id}
                              onClick={(e) => handleToggleSuspend(e, u)}
                              className={`min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap disabled:opacity-50 ${
                                u.status === 'suspended'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                                  : 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900'
                              }`}
                            >
                              {u.status === 'suspended' ? <UserCheck size={16} /> : <UserX size={16} />}
                              <span>{u.status === 'suspended' ? 'Activate' : 'Suspend'}</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}

          {/* TAB 2: WITHDRAWALS DESK */}
          {tab === 'withdrawals' && (
            <section className="bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
              <div className="p-4 sm:p-5 flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-base text-slate-900 dark:text-white">
                    Withdrawal Requests
                  </h2>
                  <p className="text-xs text-slate-500">
                    Approve &amp; debit client balance or inspect client profile
                  </p>
                </div>
              </div>

              {adminWithdrawals.length === 0 ? (
                <p className="p-10 text-center text-sm text-slate-500">
                  No agent-assisted withdrawal requests submitted yet.
                </p>
              ) : (
                adminWithdrawals.map((w) => (
                  <div
                    key={w.id}
                    className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-bold text-slate-900 dark:text-white">{w.user_name}</span>
                        <span className="text-slate-400">·</span>
                        <span className="font-semibold text-blue-600 dark:text-blue-400">{w.method}</span>
                        <span className="text-slate-400">·</span>
                        <span
                          className={`font-semibold capitalize ${
                            w.status === 'approved'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : w.status === 'declined'
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {w.status}
                        </span>
                      </div>
                      <p className="text-sm font-mono tabular-nums font-bold text-slate-800 dark:text-slate-100">
                        {formatMoney(w.amount)} {w.currency} → {w.destination}
                      </p>
                      <p className="text-xs text-slate-500 font-mono">
                        {w.user_email} · Acct {w.account_number} · {new Date(w.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/user/${w.userId}`)}
                        className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold flex items-center gap-2"
                      >
                        <UserCog size={16} /> Open Client
                      </button>
                      <button
                        type="button"
                        onClick={() => switchTab('chats', w.userId)}
                        className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold flex items-center gap-2"
                      >
                        <MessageCircle size={16} /> Chat
                      </button>
                      {w.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleApproveWithdrawal(w.id)}
                            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center gap-2"
                          >
                            <CheckCircle2 size={16} /> Approve &amp; Debit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeclineWithdrawal(w.id)}
                            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold flex items-center gap-2"
                          >
                            <XCircle size={16} /> Decline
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </section>
          )}

          {/* TAB 3: TRANSACTIONS LEDGER */}
          {tab === 'transactions' && (
            <section className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {['all', 'pending', 'successful', 'failed'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setTxStatusFilter(st)}
                    className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-colors ${
                      txStatusFilter === st
                        ? 'bg-slate-900 dark:bg-blue-600 text-white'
                        : 'bg-white dark:bg-[#0D1528] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <div className="bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                {visibleTxs.length === 0 ? (
                  <p className="p-10 text-center text-sm text-slate-500">No transactions found.</p>
                ) : (
                  visibleTxs.map((tx) => (
                    <div
                      key={tx.id}
                      className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="font-bold text-sm text-slate-900 dark:text-white truncate capitalize">
                          {tx.user_name || 'Client'} · {tx.type.replace(/_/g, ' ')}
                        </p>
                        <p className="text-xs text-slate-500 font-mono tabular-nums truncate">
                          {tx.reference} · {formatMoney(tx.amount)} {tx.coin} ·{' '}
                          <span
                            className={`uppercase font-bold ${
                              tx.status === 'successful'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : tx.status === 'failed'
                                ? 'text-red-600 dark:text-red-400'
                                : 'text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            {tx.status}
                          </span>
                          {tx.narration ? ` · ${tx.narration}` : ''}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 shrink-0">
                        {tx.userId && (
                          <button
                            type="button"
                            onClick={() => navigate(`/admin/user/${tx.userId}`)}
                            className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                          >
                            View Client
                          </button>
                        )}
                        {tx.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleTxStatus(tx.id, 'successful')}
                              className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1.5"
                            >
                              <CheckCircle2 size={14} /> Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTxStatus(tx.id, 'failed')}
                              className="min-h-[42px] px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold flex items-center gap-1.5"
                            >
                              <XCircle size={14} /> Decline
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}

          {/* TAB 4: LOANS & DEPOSITS (UNIFIED) */}
          {tab === 'loans_deposits' && (
            <section className="space-y-6">
              {/* Loans */}
              <div className="bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                <div className="p-4 sm:p-5 flex items-center gap-2 font-bold text-base">
                  <Banknote size={18} className="text-blue-600" /> Loan Applications ({loans.length})
                </div>
                {loans.length === 0 ? (
                  <p className="p-8 text-center text-sm text-slate-500">No loan applications yet.</p>
                ) : (
                  loans.map((l) => (
                    <div
                      key={l.id}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <p className="font-bold text-sm">
                          {l.user_name || l.user_email} · ${formatMoney(l.amount)}
                        </p>
                        <p className="text-xs text-slate-500">
                          {l.type} · {l.duration} Days · Status:{' '}
                          <strong className="uppercase">{l.status}</strong>
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {l.userId && (
                          <button
                            type="button"
                            onClick={() => navigate(`/admin/user/${l.userId}`)}
                            className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                          >
                            Open Client
                          </button>
                        )}
                        {l.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              onClick={async () => {
                                const updated = await api.approveLoan(l.id);
                                setLoans((prev) => prev.map((x) => (x.id === l.id ? updated : x)));
                              }}
                              className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                            >
                              Approve &amp; Disburse
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                const updated = await api.declineLoan(l.id);
                                setLoans((prev) => prev.map((x) => (x.id === l.id ? updated : x)));
                              }}
                              className="min-h-[42px] px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold"
                            >
                              Decline
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Mobile Checks & Gift Cards */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                  <h3 className="font-bold text-base flex items-center gap-2">
                    <CreditCard size={18} className="text-blue-600" /> Mobile Check Deposits ({checks.length})
                  </h3>
                  {checks.length === 0 ? (
                    <p className="text-sm text-slate-500">No check deposits submitted yet.</p>
                  ) : (
                    checks.map((c) => (
                      <div
                        key={c.id}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs"
                      >
                        <div className="flex justify-between">
                          <span className="font-bold text-sm font-mono tabular-nums">
                            {formatMoney(c.amount)} {c.currency}
                          </span>
                          <span className="uppercase font-semibold">{c.status}</span>
                        </div>
                        <p className="text-slate-500">
                          {c.user_email} · Check #{c.check_number}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {c.status === 'pending' && (
                            <>
                              <button
                                onClick={async () => {
                                  const up = await api.approveAdminCheck(c.id);
                                  setChecks((prev) => prev.map((x) => (x.id === c.id ? up : x)));
                                }}
                                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold"
                              >
                                Approve
                              </button>
                              <button
                                onClick={async () => {
                                  const up = await api.declineAdminCheck(c.id);
                                  setChecks((prev) => prev.map((x) => (x.id === c.id ? up : x)));
                                }}
                                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-amber-600 text-white font-semibold"
                              >
                                Decline
                              </button>
                            </>
                          )}
                          <button
                            onClick={async () => {
                              await api.deleteAdminCheck(c.id);
                              setChecks((prev) => prev.filter((x) => x.id !== c.id));
                            }}
                            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 ml-auto"
                            aria-label="Delete check"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                  <h3 className="font-bold text-base flex items-center gap-2">
                    <Gift size={18} className="text-emerald-600" /> Gift Card Deposits ({giftCards.length})
                  </h3>
                  {giftCards.length === 0 ? (
                    <p className="text-sm text-slate-500">No gift card deposits submitted yet.</p>
                  ) : (
                    giftCards.map((g) => (
                      <div
                        key={g.id}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs"
                      >
                        <div className="flex justify-between">
                          <span className="font-bold text-sm">
                            {g.brand} · {formatMoney(g.amount)} {g.currency}
                          </span>
                          <span className="uppercase font-semibold">{g.status}</span>
                        </div>
                        <p className="text-slate-500 font-mono">
                          {g.user_email} · Code: {g.card_code}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {g.status === 'pending' && (
                            <>
                              <button
                                onClick={async () => {
                                  const up = await api.approveAdminGiftCard(g.id);
                                  setGiftCards((prev) => prev.map((x) => (x.id === g.id ? up : x)));
                                }}
                                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold"
                              >
                                Approve
                              </button>
                              <button
                                onClick={async () => {
                                  const up = await api.declineAdminGiftCard(g.id);
                                  setGiftCards((prev) => prev.map((x) => (x.id === g.id ? up : x)));
                                }}
                                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-amber-600 text-white font-semibold"
                              >
                                Decline
                              </button>
                            </>
                          )}
                          <button
                            onClick={async () => {
                              await api.deleteAdminGiftCard(g.id);
                              setGiftCards((prev) => prev.filter((x) => x.id !== g.id));
                            }}
                            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 ml-auto"
                            aria-label="Delete gift card"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>
          )}

          {/* TAB 5: CRYPTO DEPOSIT ADDRESSES */}
          {tab === 'addresses' && (
            <section className="bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
              <div className="p-4 sm:p-5">
                <h2 className="font-bold text-base">Deposit Wallet Addresses</h2>
                <p className="text-xs text-slate-500">
                  Update institutional receive wallet addresses shown on client deposit screens
                </p>
              </div>
              {addresses.map((a) => (
                <div key={a.coin_id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="w-40 shrink-0">
                    <p className="font-bold text-sm">{a.symbol}</p>
                    <p className="text-xs text-slate-500">{a.network}</p>
                  </div>
                  <input
                    type="text"
                    value={addrEdits[a.coin_id] || ''}
                    onChange={(e) => setAddrEdits((prev) => ({ ...prev, [a.coin_id]: e.target.value }))}
                    className="flex-1 min-w-0 w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-mono"
                  />
                  <button
                    onClick={() => handleAddressSave(a.coin_id)}
                    className={`min-h-[44px] px-5 py-2.5 rounded-xl text-white text-sm font-semibold shrink-0 transition-colors ${
                      savedAddrId === a.coin_id
                        ? 'bg-emerald-600'
                        : 'bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700'
                    }`}
                  >
                    {savedAddrId === a.coin_id ? 'Saved' : 'Save Address'}
                  </button>
                </div>
              ))}
            </section>
          )}

          {/* TAB 6: LIVE SUPPORT DESK */}
          {tab === 'chats' && (
            <section className="grid md:grid-cols-3 gap-4 items-start">
              <div className="min-w-0 bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <p className="font-bold text-xs uppercase tracking-wider text-slate-500">Client Threads</p>
                  <span
                    className={`text-xs font-semibold ${
                      wsConnected ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'
                    }`}
                  >
                    {wsConnected ? 'Live' : 'Syncing'}
                  </span>
                </div>
                {chatThreadUsers.length === 0 ? (
                  <p className="p-6 text-center text-xs text-slate-500">No support conversations yet.</p>
                ) : (
                  chatThreadUsers.map((uid) => {
                    const thread = adminChats.filter((c) => c.userId === uid);
                    const latest = thread[thread.length - 1];
                    const first = thread[0];
                    const clientObj = users.find((u) => u.id === uid);
                    const pendingCount = adminWithdrawals.filter(
                      (w) => w.userId === uid && w.status === 'pending'
                    ).length;
                    const active = selectedThreadUserId === uid;
                    const isUserTyping = Boolean(typingUsers[uid]?.isTyping);
                    const clientName = clientObj?.name || first?.user_name || uid;
                    return (
                      <button
                        key={uid}
                        onClick={() => setActiveChatUserId(uid)}
                        className={`w-full p-3.5 text-left transition-colors flex items-start gap-2.5 ${
                          active
                            ? 'bg-blue-50/90 dark:bg-blue-950/45'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <div className="shrink-0 mt-0.5">
                          <UserAvatar gender={clientObj?.gender} name={clientName} size={36} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-bold text-xs text-slate-900 dark:text-white truncate">
                              {clientName}
                            </p>
                            {pendingCount > 0 && (
                              <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 shrink-0">
                                {pendingCount} pending
                              </span>
                            )}
                          </div>
                          <p
                            className={`text-xs truncate mt-0.5 ${
                              isUserTyping ? 'text-blue-600 dark:text-blue-400 font-medium' : 'text-slate-500'
                            }`}
                          >
                            {isUserTyping ? 'User is typing...' : latest?.message}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="min-w-0 md:col-span-2 bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden min-h-[520px] max-h-[72vh]">
                {!selectedThreadUserId ? (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                    <AgentAvatar size={46} />
                    <p className="text-sm text-slate-500 mt-3">
                      Select a client thread to respond in real time.
                    </p>
                  </div>
                ) : (
                  (() => {
                    const thread = adminChats.filter((c) => c.userId === selectedThreadUserId);
                    const client = users.find((u) => u.id === selectedThreadUserId);
                    const clientWithdrawals = adminWithdrawals.filter(
                      (w) => w.userId === selectedThreadUserId && w.status === 'pending'
                    );
                    const first = thread[0];
                    const quickReplies = [
                      'We have received your request and our settlement desk is verifying it now.',
                      'Your withdrawal has been cleared and released for settlement.',
                      'Your KYC profile has been updated. You now have full transfer access.',
                    ];
                    return (
                      <>
                        <div className="px-4 py-3.5 bg-slate-900 text-white border-b border-slate-800 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <UserAvatar
                              gender={client?.gender}
                              name={client?.name || first?.user_name}
                              size={38}
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-sm text-white truncate">
                                {client?.name || first?.user_name || selectedThreadUserId}
                              </p>
                              <p className="text-xs text-slate-300 font-mono truncate">
                                {client?.email || first?.user_email || ''}
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => navigate(`/admin/user/${selectedThreadUserId}`)}
                            className="min-h-[40px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white shrink-0 whitespace-nowrap"
                          >
                            Edit Client
                          </button>
                        </div>

                        {clientWithdrawals.length > 0 && (
                          <div className="px-4 py-2.5 bg-amber-50 dark:bg-amber-950/35 border-b border-amber-200 dark:border-amber-900/60 space-y-2">
                            {clientWithdrawals.map((w) => (
                              <div key={w.id} className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span className="font-semibold">
                                  Pending {w.method}:{' '}
                                  <span className="font-mono">
                                    {formatMoney(w.amount)} {w.currency}
                                  </span>{' '}
                                  → {w.destination}
                                </span>
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleApproveWithdrawal(w.id)}
                                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold"
                                  >
                                    Approve &amp; Debit
                                  </button>
                                  <button
                                    onClick={() => handleDeclineWithdrawal(w.id)}
                                    className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-semibold"
                                  >
                                    Decline
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50 dark:bg-[#070C18]/75">
                          {thread.map((m) => (
                            <div
                              key={m.id}
                              className={`flex items-end gap-2 ${
                                m.sender === 'admin' ? 'justify-end' : 'justify-start'
                              }`}
                            >
                              {m.sender !== 'admin' && (
                                <UserAvatar
                                  gender={client?.gender}
                                  name={client?.name || first?.user_name}
                                  size={26}
                                />
                              )}
                              {m.sender === 'admin' && <AgentAvatar size={26} />}
                              <div
                                className={`px-3.5 py-2.5 rounded-2xl text-xs max-w-[80%] break-words ${
                                  m.sender === 'admin'
                                    ? 'bg-blue-600 text-white rounded-br-sm'
                                    : 'bg-white dark:bg-[#111A30] border border-slate-200 dark:border-slate-800 rounded-bl-sm'
                                }`}
                              >
                                <p>{m.message}</p>
                                <p
                                  className={`text-[10px] mt-1 font-mono ${
                                    m.sender === 'admin' ? 'text-blue-200' : 'text-slate-400'
                                  }`}
                                >
                                  {new Date(m.created_at).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </p>
                              </div>
                            </div>
                          ))}
                          {typingUsers[selectedThreadUserId]?.isTyping && (
                            <div className="text-xs font-medium text-blue-600 dark:text-blue-400">
                              {client?.name || first?.user_name || 'User'} is typing...
                            </div>
                          )}
                          <div ref={chatBottomRef} />
                        </div>

                        <div className="px-3.5 py-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex gap-2 overflow-x-auto no-scrollbar">
                          {quickReplies.map((qr, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleAdminReplyChange(selectedThreadUserId, qr)}
                              className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 hover:border-blue-500 whitespace-nowrap shrink-0"
                            >
                              {qr.slice(0, 42)}…
                            </button>
                          ))}
                        </div>

                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleReplySend(selectedThreadUserId);
                          }}
                          className="p-3 border-t border-slate-200 dark:border-slate-800 flex gap-2 bg-white dark:bg-[#0D1528]"
                        >
                          <input
                            type="text"
                            value={replyText[selectedThreadUserId] || ''}
                            onChange={(e) => handleAdminReplyChange(selectedThreadUserId, e.target.value)}
                            placeholder="Send live agent reply..."
                            className="flex-1 min-w-0 min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:border-blue-600"
                          />
                          <button
                            type="submit"
                            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold flex items-center gap-2 shrink-0"
                          >
                            <Send size={15} /> Reply
                          </button>
                        </form>
                      </>
                    );
                  })()
                )}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

export function AdminUserDetailPage() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();

  const [targetUser, setTargetUser] = useState<User | null>(null);
  const [balances, setBalances] = useState<Balance[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [cards, setCards] = useState<CardItem[]>([]);
  const [loans, setLoans] = useState<LoanItem[]>([]);
  const [vaults, setVaults] = useState<VaultItem[]>([]);
  const [beneficiaries, setBeneficiaries] = useState<BeneficiaryItem[]>([]);
  const [checkDeposits, setCheckDeposits] = useState<CheckDepositItem[]>([]);
  const [giftCards, setGiftCards] = useState<GiftCardItem[]>([]);
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequestItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [detailTab, setDetailTab] = useState<UserDetailTab>('balances');
  const [bannerMsg, setBannerMsg] = useState('');
  const [bannerErr, setBannerErr] = useState('');

  // Balance editor state
  const [selectedCoin, setSelectedCoin] = useState('USD');
  const [balanceMode, setBalanceMode] = useState<'set' | 'add' | 'subtract'>('set');
  const [balanceInput, setBalanceInput] = useState('0');
  const [markAsTransaction, setMarkAsTransaction] = useState(true);
  const [narration, setNarration] = useState('Direct Institutional Credit');
  const [savingBalance, setSavingBalance] = useState(false);

  // Full Profile form state
  const [profileForm, setProfileForm] = useState({
    firstname: '',
    lastname: '',
    name: '',
    email: '',
    account_number: '',
    uuid: '',
    phone: '',
    birth_date: '',
    gender: 'Prefer not to say',
    street: '',
    city: '',
    state: '',
    country: 'United States of America',
    zipcode: '',
    status: 'active' as 'active' | 'suspended',
    isAdmin: false,
    email_verified: true,
    two_factor_enabled: false,
    biometric_enabled: false,
    kyc_status: 'unverified' as User['kyc_status'],
    kyc_doc_type: 'Passport',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Credentials reset state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newPin, setNewPin] = useState('');
  const [savingCreds, setSavingCreds] = useState(false);

  // Add custom transaction state
  const [newTx, setNewTx] = useState({
    type: 'admin_credit',
    coin: 'USD',
    amount: '',
    status: 'successful' as 'successful' | 'pending' | 'failed',
    narration: 'Institutional Account Credit',
    sender_name: '',
    recipient_name: '',
    applyToBalance: true,
  });
  const [savingTx, setSavingTx] = useState(false);

  // Delete confirmation state
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deletingUser, setDeletingUser] = useState(false);

  const syncFormFromUser = (u: User) => {
    setProfileForm({
      firstname: u.firstname || '',
      lastname: u.lastname || '',
      name: u.name || '',
      email: u.email || '',
      account_number: u.account_number || '',
      uuid: u.uuid || '',
      phone: u.phone || '',
      birth_date: u.birth_date || '',
      gender: u.gender || 'Prefer not to say',
      street: u.street || '',
      city: u.city || '',
      state: u.state || '',
      country: u.country || 'United States of America',
      zipcode: u.zipcode || '',
      status: u.status || 'active',
      isAdmin: Boolean(u.isAdmin),
      email_verified: Boolean(u.email_verified),
      two_factor_enabled: Boolean(u.two_factor_enabled),
      biometric_enabled: Boolean(u.biometric_enabled),
      kyc_status: u.kyc_status || 'unverified',
      kyc_doc_type: u.kyc_doc_type || 'Passport',
    });
  };

  const load = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await api.getAdminUserFull(userId);
      setTargetUser(res.user);
      syncFormFromUser(res.user);
      setBalances(res.balances);
      setTransactions(res.transactions);
      setCards(res.cards);
      setLoans(res.loans);
      setVaults(res.vaults);
      setBeneficiaries(res.beneficiaries);
      setCheckDeposits(res.checkDeposits);
      setGiftCards(res.giftCards);
      setWithdrawalRequests(res.withdrawalRequests);

      const usd = res.balances.find((b) => b.coin === selectedCoin)?.balance ?? 0;
      if (balanceMode === 'set') {
        setBalanceInput(String(usd));
      }
    } catch (err: unknown) {
      setBannerErr(err instanceof Error ? err.message : 'Unable to load user profile');
    } finally {
      setLoading(false);
    }
  }, [userId, selectedCoin, balanceMode]);

  useEffect(() => {
    load();
  }, [load]);

  const showSuccess = (msg: string) => {
    setBannerErr('');
    setBannerMsg(msg);
  };

  const showError = (msg: string) => {
    setBannerMsg('');
    setBannerErr(msg);
  };

  const handleQuickKyc = async (status: User['kyc_status']) => {
    if (!userId) return;
    try {
      const updated = await api.updateAdminUserKyc(userId, status, profileForm.kyc_doc_type);
      setTargetUser(updated);
      syncFormFromUser(updated);
      showSuccess(`KYC status updated to ${status.toUpperCase()}.`);
    } catch (err: unknown) {
      showError(err instanceof Error ? err.message : 'Failed to update KYC status');
    }
  };

  const handleUpdateBalance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    const rawAmt = parseFloat(balanceInput);
    if (isNaN(rawAmt) || rawAmt < 0) {
      return showError('Please enter a valid non-negative amount.');
    }

    const currentBal = balances.find((b) => b.coin === selectedCoin)?.balance ?? 0;
    let finalTarget = rawAmt;
    if (balanceMode === 'add') finalTarget = currentBal + rawAmt;
    if (balanceMode === 'subtract') finalTarget = Math.max(0, currentBal - rawAmt);

    setSavingBalance(true);
    try {
      await api.updateUserBalance(userId, {
        coin: selectedCoin,
        balance: finalTarget,
        markAsTransaction,
        narration:
          narration.trim() ||
          (balanceMode === 'subtract' ? 'Institutional Debit Adjustment' : 'Direct Institutional Credit'),
      });
      showSuccess(`${selectedCoin} balance updated to ${finalTarget.toLocaleString()}.`);
      await load();
    } catch (err: unknown) {
      showError(err instanceof Error ? err.message : 'Failed to update balance');
    } finally {
      setSavingBalance(false);
    }
  };

  const handleQuickPresetAdd = async (amountToAdd: number) => {
    if (!userId) return;
    const currentBal = balances.find((b) => b.coin === selectedCoin)?.balance ?? 0;
    const nextTarget = currentBal + amountToAdd;
    setSavingBalance(true);
    try {
      await api.updateUserBalance(userId, {
        coin: selectedCoin,
        balance: nextTarget,
        markAsTransaction: true,
        narration: `Quick Institutional Credit (+${amountToAdd.toLocaleString()} ${selectedCoin})`,
      });
      showSuccess(`Credited +${amountToAdd.toLocaleString()} ${selectedCoin}.`);
      await load();
    } catch (err: unknown) {
      showError(err instanceof Error ? err.message : 'Quick credit failed');
    } finally {
      setSavingBalance(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    if (!/^\d{10}$/.test(profileForm.account_number.replace(/\D/g, ''))) {
      return showError('Account number must be strictly 10 numeric digits.');
    }
    setSavingProfile(true);
    try {
      const updated = await api.updateAdminUser(userId, {
        ...profileForm,
        account_number: profileForm.account_number.replace(/\D/g, ''),
      });
      setTargetUser(updated);
      syncFormFromUser(updated);
      showSuccess('All client profile details saved to database.');
    } catch (err: unknown) {
      showError(err instanceof Error ? err.message : 'Unable to save profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    if (!newPassword && !newPin) {
      return showError('Enter a new password or a new 6-digit PIN.');
    }
    if (newPassword && newPassword !== confirmPassword) {
      return showError('New password and confirmation do not match.');
    }
    if (newPassword && newPassword.length < 6) {
      return showError('Password must be at least 6 characters.');
    }
    if (newPin && !/^\d{6}$/.test(newPin)) {
      return showError('Security PIN must be strictly 6 numeric digits.');
    }

    setSavingCreds(true);
    try {
      const updated = await api.updateAdminUser(userId, {
        ...(newPassword ? { newPassword } : {}),
        ...(newPin ? { newPin } : {}),
      });
      setTargetUser(updated);
      setNewPassword('');
      setConfirmPassword('');
      setNewPin('');
      showSuccess('Security credentials updated.');
    } catch (err: unknown) {
      showError(err instanceof Error ? err.message : 'Failed to update credentials');
    } finally {
      setSavingCreds(false);
    }
  };

  const handleCreateCustomTx = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    const amt = parseFloat(newTx.amount);
    if (isNaN(amt) || amt <= 0) {
      return showError('Enter a valid positive transaction amount.');
    }
    setSavingTx(true);
    try {
      await api.createAdminUserTransaction(userId, {
        ...newTx,
        amount: amt,
      });
      setNewTx((p) => ({ ...p, amount: '' }));
      showSuccess('Transaction recorded on client ledger.');
      await load();
    } catch (err: unknown) {
      showError(err instanceof Error ? err.message : 'Failed to add transaction');
    } finally {
      setSavingTx(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!userId) return;
    setDeletingUser(true);
    try {
      await api.deleteAdminUser(userId);
      navigate('/admin');
    } catch (err: unknown) {
      showError(err instanceof Error ? err.message : 'Unable to delete user');
      setDeletingUser(false);
      setConfirmDelete(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  const allCoins = Array.from(new Set([...FIAT_CURRENCIES.map((f) => f.symbol), ...UNIQUE_CRYPTO_SYMBOLS]));
  const usdBalance = balances.find((b) => b.coin === 'USD')?.balance ?? 0;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070C18] text-slate-900 dark:text-slate-100 pb-20 transition-colors">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3.5">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => navigate('/admin')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 flex items-center gap-2 text-sm font-semibold whitespace-nowrap shrink-0"
            >
              <ArrowLeft size={16} />
              <span>All Clients</span>
            </button>
            <div className="min-w-0">
              <h1 className="font-bold text-base sm:text-lg truncate">
                {targetUser?.name || 'Client Account'}
              </h1>
              <p className="text-xs text-slate-500 font-mono truncate">
                {targetUser?.email} · Acct {targetUser?.account_number}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {targetUser && !targetUser.isAdmin && (
              <button
                type="button"
                onClick={() => navigate(`/admin?tab=chats&chatUser=${targetUser.id}`)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold flex items-center gap-2 whitespace-nowrap"
              >
                <MessageCircle size={16} />
                <span>Message Client</span>
              </button>
            )}
            {targetUser && !targetUser.isAdmin && (
              <button
                type="button"
                onClick={async () => {
                  const updated =
                    targetUser.status === 'suspended'
                      ? await api.unsuspendUser(targetUser.id)
                      : await api.suspendUser(targetUser.id);
                  setTargetUser(updated);
                  syncFormFromUser(updated);
                  showSuccess(`Account is now ${updated.status}.`);
                }}
                className={`min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 whitespace-nowrap ${
                  targetUser.status === 'suspended'
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-red-600 hover:bg-red-700 text-white'
                }`}
              >
                {targetUser.status === 'suspended' ? <UserCheck size={16} /> : <UserX size={16} />}
                <span>{targetUser.status === 'suspended' ? 'Activate Client' : 'Suspend Client'}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
        {/* Feedback Banners */}
        {bannerMsg && (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-sm font-semibold flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={18} />
              {bannerMsg}
            </span>
            <button onClick={() => setBannerMsg('')} className="text-xs underline">
              Dismiss
            </button>
          </div>
        )}
        {bannerErr && (
          <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm font-semibold flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <AlertTriangle size={18} />
              {bannerErr}
            </span>
            <button onClick={() => setBannerErr('')} className="text-xs underline">
              Dismiss
            </button>
          </div>
        )}

        {/* Unified Client Summary + Instant KYC Control Bar */}
        {targetUser && (
          <div className="bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <UserAvatar gender={targetUser.gender} name={targetUser.name} size={64} rounded="2xl" />
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white truncate">
                      {targetUser.name}
                    </h2>
                    <span
                      className={`text-xs font-semibold ${
                        targetUser.status === 'suspended' ? 'text-red-600' : 'text-emerald-600'
                      }`}
                    >
                      · {targetUser.status === 'suspended' ? 'Suspended' : 'Active Account'}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                      ·
                    </span>
                    <KycStatusText status={targetUser.kyc_status} />
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-mono truncate">
                    {targetUser.email} · Acct {targetUser.account_number} · UUID {targetUser.uuid}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {targetUser.country || 'United States'} · Joined{' '}
                    {new Date(targetUser.created_at).toLocaleDateString()} · {transactions.length} transactions ·{' '}
                    {cards.length} cards
                  </p>
                </div>
              </div>

              <div className="md:text-right shrink-0">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Primary USD Balance
                </p>
                <p className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                  ${formatMoney(usdBalance)}
                </p>
              </div>
            </div>

            {/* Instant KYC Status Control Buttons */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Instant KYC Verification Control (No Queue Needed)
                </p>
                <span className="text-xs text-slate-500">
                  Document: {targetUser.kyc_doc_type || 'Passport'}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleQuickKyc('approved')}
                  className={`min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 border transition-colors ${
                    targetUser.kyc_status === 'approved'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900 hover:bg-emerald-100 dark:hover:bg-emerald-950/60'
                  }`}
                >
                  <CheckCircle2 size={17} />
                  <span>Approve KYC</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickKyc('pending')}
                  className={`min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 border transition-colors ${
                    targetUser.kyc_status === 'pending'
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900 hover:bg-amber-100 dark:hover:bg-amber-950/60'
                  }`}
                >
                  <Clock size={17} />
                  <span>Mark Pending</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickKyc('unverified')}
                  className={`min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 border transition-colors ${
                    targetUser.kyc_status === 'unverified'
                      ? 'bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <ShieldAlert size={17} />
                  <span>Set Unverified</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickKyc('declined')}
                  className={`min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 border transition-colors ${
                    targetUser.kyc_status === 'declined'
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900 hover:bg-red-100 dark:hover:bg-red-950/60'
                  }`}
                >
                  <XCircle size={17} />
                  <span>Decline KYC</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Section Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {(
            [
              { id: 'balances', label: 'Balances & Assets', icon: Wallet },
              { id: 'profile', label: 'Edit Profile & Info', icon: SlidersHorizontal },
              { id: 'security', label: 'Password & PIN', icon: KeyRound },
              { id: 'transactions', label: `Transactions (${transactions.length})`, icon: Receipt },
              {
                id: 'requests',
                label: `Loans, Cards & Requests`,
                icon: CreditCard,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = detailTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setDetailTab(item.id)}
                className={`min-h-[48px] px-4 py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 dark:bg-blue-600 text-white'
                    : 'bg-white dark:bg-[#0D1528] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <Icon size={17} className="shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* DETAIL TAB 1: BALANCES & ASSETS */}
        {detailTab === 'balances' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleUpdateBalance}
              className="lg:col-span-5 bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base">Edit Asset Balance</h3>
                <span className="text-xs font-mono font-semibold text-slate-500">
                  Current: {(balances.find((b) => b.coin === selectedCoin)?.balance ?? 0).toLocaleString()} {selectedCoin}
                </span>
              </div>

              {/* Operation Mode */}
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'set', label: 'Set Exact' },
                    { id: 'add', label: '+ Credit' },
                    { id: 'subtract', label: '- Debit' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => {
                      setBalanceMode(mode.id);
                      if (mode.id === 'set') {
                        const cur = balances.find((b) => b.coin === selectedCoin)?.balance ?? 0;
                        setBalanceInput(String(cur));
                      } else {
                        setBalanceInput('');
                      }
                    }}
                    className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                      balanceMode === mode.id
                        ? 'bg-slate-900 dark:bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1.5">
                    Asset / Currency
                  </label>
                  <select
                    value={selectedCoin}
                    onChange={(e) => {
                      const coin = e.target.value;
                      setSelectedCoin(coin);
                      if (balanceMode === 'set') {
                        const cur = balances.find((b) => b.coin === coin)?.balance ?? 0;
                        setBalanceInput(String(cur));
                      }
                    }}
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-semibold"
                  >
                    {allCoins.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1.5">
                    {balanceMode === 'set'
                      ? 'New Target Balance'
                      : balanceMode === 'add'
                      ? 'Amount to Credit'
                      : 'Amount to Debit'}
                  </label>
                  <input
                    type="number"
                    step="any"
                    min={0}
                    value={balanceInput}
                    onChange={(e) => setBalanceInput(e.target.value)}
                    placeholder="0.00"
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-base font-mono tabular-nums font-bold"
                    required
                  />
                </div>
              </div>

              {/* 1-Click Quick Credit Presets */}
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-500">1-Click Instant Credit ({selectedCoin})</p>
                <div className="grid grid-cols-4 gap-2">
                  {[1000, 5000, 25000, 100000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      disabled={savingBalance}
                      onClick={() => handleQuickPresetAdd(preset)}
                      className="min-h-[40px] px-2 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900 text-xs font-mono font-bold transition-colors"
                    >
                      +{preset >= 1000 ? `${preset / 1000}k` : preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">
                  Statement Narration
                </label>
                <input
                  type="text"
                  value={narration}
                  onChange={(e) => setNarration(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={markAsTransaction}
                  onChange={(e) => setMarkAsTransaction(e.target.checked)}
                  className="rounded border-slate-300"
                />
                Record balance update on client transaction statement
              </label>

              <button
                type="submit"
                disabled={savingBalance}
                className="w-full min-h-[48px] py-3 px-5 bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                <Wallet size={17} />
                <span>{savingBalance ? 'Saving Balance…' : 'Apply Balance Update'}</span>
              </button>
            </form>

            {/* Interactive Asset Grid */}
            <div className="lg:col-span-7 bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-base">Client Asset Holdings</h3>
                  <p className="text-xs text-slate-500">
                    Click any asset card to load it directly into the balance editor
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {allCoins.map((coin) => {
                  const found = balances.find((b) => b.coin === coin);
                  const val = found?.balance ?? 0;
                  const active = selectedCoin === coin;
                  return (
                    <button
                      key={coin}
                      type="button"
                      onClick={() => {
                        setSelectedCoin(coin);
                        if (balanceMode === 'set') setBalanceInput(String(val));
                      }}
                      className={`p-3.5 rounded-xl border text-left transition-colors ${
                        active
                          ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-600'
                          : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-400'
                      }`}
                    >
                      <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{coin}</p>
                      <p className="font-mono tabular-nums font-bold text-base text-slate-900 dark:text-white mt-1 truncate">
                        {Number(val).toLocaleString(undefined, { maximumFractionDigits: 6 })}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* DETAIL TAB 2: EDIT ALL PROFILE & ACCOUNT INFO */}
        {detailTab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-bold text-lg">Full Client Profile &amp; Account Configuration</h3>
                <p className="text-xs text-slate-500">
                  Edit identity fields, 10-digit account number, residential address, KYC status, and account permissions
                </p>
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="min-h-[46px] px-6 py-2.5 rounded-xl bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white text-sm font-bold flex items-center gap-2"
              >
                <CheckCircle2 size={17} />
                <span>{savingProfile ? 'Saving Changes…' : 'Save All Profile Details'}</span>
              </button>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">First Name</label>
                <input
                  type="text"
                  value={profileForm.firstname}
                  onChange={(e) => {
                    const fn = e.target.value;
                    setProfileForm((p) => ({
                      ...p,
                      firstname: fn,
                      name: `${fn} ${p.lastname}`.trim(),
                    }));
                  }}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">Last Name</label>
                <input
                  type="text"
                  value={profileForm.lastname}
                  onChange={(e) => {
                    const ln = e.target.value;
                    setProfileForm((p) => ({
                      ...p,
                      lastname: ln,
                      name: `${p.firstname} ${ln}`.trim(),
                    }));
                  }}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">Full Display Name</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                  required
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">Email Address</label>
                <input
                  type="text"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                  required
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-mono"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">Phone Number</label>
                <input
                  type="text"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">Gender</label>
                <select
                  value={profileForm.gender}
                  onChange={(e) => setProfileForm((p) => ({ ...p, gender: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">
                  10-Digit Account Number
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={10}
                    value={profileForm.account_number}
                    onChange={(e) =>
                      setProfileForm((p) => ({
                        ...p,
                        account_number: e.target.value.replace(/\D/g, '').slice(0, 10),
                      }))
                    }
                    className="flex-1 min-w-0 min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-mono font-bold tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      let num = String(Math.floor(1 + Math.random() * 9));
                      for (let i = 0; i < 9; i++) num += String(Math.floor(Math.random() * 10));
                      setProfileForm((p) => ({ ...p, account_number: num }));
                    }}
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold whitespace-nowrap"
                  >
                    Generate
                  </button>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">Client UUID</label>
                <input
                  type="text"
                  value={profileForm.uuid}
                  onChange={(e) => setProfileForm((p) => ({ ...p, uuid: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-mono"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">Birth Date</label>
                <input
                  type="date"
                  value={profileForm.birth_date}
                  onChange={(e) => setProfileForm((p) => ({ ...p, birth_date: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>
            </div>

            {/* Address Fields */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">Street Address</label>
                <input
                  type="text"
                  value={profileForm.street}
                  onChange={(e) => setProfileForm((p) => ({ ...p, street: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">City</label>
                <input
                  type="text"
                  value={profileForm.city}
                  onChange={(e) => setProfileForm((p) => ({ ...p, city: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">State / Province</label>
                <input
                  type="text"
                  value={profileForm.state}
                  onChange={(e) => setProfileForm((p) => ({ ...p, state: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">Country</label>
                <input
                  type="text"
                  value={profileForm.country}
                  onChange={(e) => setProfileForm((p) => ({ ...p, country: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">Postal / Zip Code</label>
                <input
                  type="text"
                  value={profileForm.zipcode}
                  onChange={(e) => setProfileForm((p) => ({ ...p, zipcode: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>
            </div>

            {/* Account Permissions, KYC & Security Switches */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid md:grid-cols-4 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">KYC Status</label>
                <select
                  value={profileForm.kyc_status}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, kyc_status: e.target.value as User['kyc_status'] }))
                  }
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-semibold"
                >
                  <option value="unverified">Unverified</option>
                  <option value="pending">Pending Review</option>
                  <option value="approved">Approved (Verified)</option>
                  <option value="declined">Declined</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">KYC Document Type</label>
                <select
                  value={profileForm.kyc_doc_type}
                  onChange={(e) => setProfileForm((p) => ({ ...p, kyc_doc_type: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                >
                  <option value="Passport">Passport</option>
                  <option value="Driver's License">Driver&apos;s License</option>
                  <option value="National ID">National ID</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">Account Status</label>
                <select
                  value={profileForm.status}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, status: e.target.value as 'active' | 'suspended' }))
                  }
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-semibold"
                >
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">Account Role</label>
                <select
                  value={profileForm.isAdmin ? 'admin' : 'client'}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, isAdmin: e.target.value === 'admin' }))
                  }
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-semibold"
                >
                  <option value="client">Standard Client</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-2">
              <label className="flex items-center gap-2.5 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={profileForm.email_verified}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, email_verified: e.target.checked }))
                  }
                />
                Email Verified
              </label>
              <label className="flex items-center gap-2.5 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={profileForm.two_factor_enabled}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, two_factor_enabled: e.target.checked }))
                  }
                />
                2FA Enabled
              </label>
              <label className="flex items-center gap-2.5 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={profileForm.biometric_enabled}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, biometric_enabled: e.target.checked }))
                  }
                />
                Biometric Auth Enabled
              </label>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={savingProfile}
                className="w-full sm:w-auto min-h-[48px] px-8 py-3 rounded-xl bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white text-sm font-bold flex items-center justify-center gap-2"
              >
                <CheckCircle2 size={18} />
                <span>{savingProfile ? 'Saving Changes…' : 'Save All Profile Details'}</span>
              </button>
            </div>
          </form>
        )}

        {/* DETAIL TAB 3: PASSWORD & PIN RESET */}
        {detailTab === 'security' && (
          <form
            onSubmit={handleSaveCredentials}
            className="bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 max-w-2xl space-y-5"
          >
            <div>
              <h3 className="font-bold text-lg">Reset Login Password &amp; 6-Digit PIN</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Leave either field blank to keep its existing value. Passwords are securely hashed before saving.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">Confirm Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>
            </div>

            <div className="max-w-xs">
              <label className="text-xs font-semibold text-slate-500 block mb-1.5">
                New 6-Digit Security PIN
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="6 digits (e.g. 123456)"
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-base font-mono tabular-nums tracking-widest"
              />
            </div>

            <button
              type="submit"
              disabled={savingCreds}
              className="min-h-[48px] px-7 py-3 rounded-xl bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white text-sm font-bold flex items-center gap-2"
            >
              <Lock size={16} />
              <span>{savingCreds ? 'Updating Security…' : 'Save New Password / PIN'}</span>
            </button>
          </form>
        )}

        {/* DETAIL TAB 4: TRANSACTIONS & LEDGER */}
        {detailTab === 'transactions' && (
          <div className="space-y-6">
            {/* Add Custom Transaction */}
            <form
              onSubmit={handleCreateCustomTx}
              className="bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4"
            >
              <h3 className="font-bold text-base flex items-center gap-2">
                <Plus size={18} className="text-blue-600" /> Add Custom Transaction to Client Statement
              </h3>
              <div className="grid sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Type</label>
                  <select
                    value={newTx.type}
                    onChange={(e) => setNewTx((p) => ({ ...p, type: e.target.value }))}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                  >
                    <option value="admin_credit">Admin Credit (+)</option>
                    <option value="admin_debit">Admin Debit (-)</option>
                    <option value="deposit">Deposit (+)</option>
                    <option value="p2p_transfer_in">P2P Inbound (+)</option>
                    <option value="bank_transfer">Bank Wire (-)</option>
                    <option value="withdrawal">Withdrawal (-)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Currency / Coin</label>
                  <select
                    value={newTx.coin}
                    onChange={(e) => setNewTx((p) => ({ ...p, coin: e.target.value }))}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                  >
                    {allCoins.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Amount</label>
                  <input
                    type="number"
                    step="any"
                    min="0.0001"
                    required
                    value={newTx.amount}
                    onChange={(e) => setNewTx((p) => ({ ...p, amount: e.target.value }))}
                    placeholder="0.00"
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-mono tabular-nums font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Status</label>
                  <select
                    value={newTx.status}
                    onChange={(e) =>
                      setNewTx((p) => ({
                        ...p,
                        status: e.target.value as 'successful' | 'pending' | 'failed',
                      }))
                    }
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                  >
                    <option value="successful">Successful</option>
                    <option value="pending">Pending</option>
                    <option value="failed">Failed</option>
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={newTx.narration}
                  onChange={(e) => setNewTx((p) => ({ ...p, narration: e.target.value }))}
                  placeholder="Narration / Description"
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
                <input
                  type="text"
                  value={newTx.sender_name}
                  onChange={(e) => setNewTx((p) => ({ ...p, sender_name: e.target.value }))}
                  placeholder="Sender Name (optional)"
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
                <input
                  type="text"
                  value={newTx.recipient_name}
                  onChange={(e) => setNewTx((p) => ({ ...p, recipient_name: e.target.value }))}
                  placeholder="Recipient Name (optional)"
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newTx.applyToBalance}
                    onChange={(e) => setNewTx((p) => ({ ...p, applyToBalance: e.target.checked }))}
                  />
                  Automatically apply amount to client&apos;s live balance (when Successful)
                </label>
                <button
                  type="submit"
                  disabled={savingTx}
                  className="min-h-[46px] px-6 py-2.5 rounded-xl bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white text-sm font-bold flex items-center gap-2"
                >
                  <Plus size={16} />
                  <span>{savingTx ? 'Adding…' : 'Record Transaction'}</span>
                </button>
              </div>
            </form>

            {/* User Transactions History */}
            <div className="bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
              <div className="p-4 sm:p-5 font-bold text-base">
                Client Transaction History ({transactions.length})
              </div>
              {transactions.length === 0 ? (
                <p className="p-8 text-center text-sm text-slate-500">No transactions yet for this account.</p>
              ) : (
                transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-bold capitalize">{tx.type.replace(/_/g, ' ')}</span>
                        <span className="text-slate-400">·</span>
                        <span
                          className={`font-semibold uppercase text-xs ${
                            tx.status === 'successful'
                              ? 'text-emerald-600'
                              : tx.status === 'failed'
                              ? 'text-red-600'
                              : 'text-amber-600'
                          }`}
                        >
                          {tx.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-mono truncate">
                        {tx.reference} · {tx.narration || '—'} · {new Date(tx.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <span className="font-mono tabular-nums font-bold text-sm mr-2">
                        {formatMoney(tx.amount)} {tx.coin}
                      </span>
                      {tx.status !== 'successful' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await api.updateTransaction(tx.id, { status: 'successful' });
                            await load();
                          }}
                          className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                        >
                          Approve
                        </button>
                      )}
                      {tx.status === 'pending' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await api.updateTransaction(tx.id, { status: 'failed' });
                            await load();
                          }}
                          className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold"
                        >
                          Mark Failed
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          await api.deleteTransaction(tx.id);
                          await load();
                        }}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-xs font-semibold"
                        aria-label="Delete transaction"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* DETAIL TAB 5: LOANS, CARDS, WITHDRAWALS & ACCOUNT DELETION */}
        {detailTab === 'requests' && (
          <div className="space-y-6">
            {/* Withdrawals */}
            <div className="bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
              <div className="p-4 sm:p-5 font-bold text-base">
                Withdrawal Requests ({withdrawalRequests.length})
              </div>
              {withdrawalRequests.length === 0 ? (
                <p className="p-6 text-sm text-slate-500">No withdrawal requests from this user.</p>
              ) : (
                withdrawalRequests.map((w) => (
                  <div key={w.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-sm font-mono tabular-nums">
                        {formatMoney(w.amount)} {w.currency} via {w.method} → {w.destination}
                      </p>
                      <p className="text-xs text-slate-500 uppercase font-semibold">{w.status}</p>
                    </div>
                    {w.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={async () => {
                            try {
                              await api.approveWithdrawalRequest(w.id);
                              await load();
                            } catch (err: unknown) {
                              showError(err instanceof Error ? err.message : 'Unable to approve');
                            }
                          }}
                          className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                        >
                          Approve &amp; Debit
                        </button>
                        <button
                          onClick={async () => {
                            await api.declineWithdrawalRequest(w.id, 'Declined by administrator.');
                            await load();
                          }}
                          className="min-h-[40px] px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Cards & Loans Grid */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <CreditCard size={18} className="text-blue-600" /> Issued Cards ({cards.length})
                </h3>
                {cards.length === 0 ? (
                  <p className="text-sm text-slate-500">No cards issued yet.</p>
                ) : (
                  cards.map((c) => (
                    <div
                      key={c.id}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-bold text-sm font-mono">{c.masked_number}</p>
                        <p className="text-xs text-slate-500 capitalize">
                          {c.card_brand} {c.card_type} · {c.status}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const updated = await api.toggleAdminCardStatus(c.id);
                          setCards((prev) => prev.map((x) => (x.id === c.id ? { ...x, ...updated } : x)));
                        }}
                        className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold ${
                          c.status === 'active'
                            ? 'bg-amber-600 text-white'
                            : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {c.status === 'active' ? 'Freeze Card' : 'Activate Card'}
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Banknote size={18} className="text-emerald-600" /> Loans ({loans.length})
                </h3>
                {loans.length === 0 ? (
                  <p className="text-sm text-slate-500">No loan records for this client.</p>
                ) : (
                  loans.map((l) => (
                    <div
                      key={l.id}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-bold text-sm font-mono tabular-nums">
                          ${formatMoney(l.amount)} · {l.type}
                        </p>
                        <p className="text-xs text-slate-500 uppercase font-semibold">{l.status}</p>
                      </div>
                      {l.status === 'pending' && (
                        <div className="flex gap-2">
                          <button
                            onClick={async () => {
                              await api.approveLoan(l.id);
                              await load();
                            }}
                            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                          >
                            Approve &amp; Disburse
                          </button>
                          <button
                            onClick={async () => {
                              await api.declineLoan(l.id);
                              await load();
                            }}
                            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold"
                          >
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Checks, Gift Cards, Vaults & Beneficiaries Summary */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                <h3 className="font-bold text-base">
                  Check &amp; Gift Card Deposits ({checkDeposits.length + giftCards.length})
                </h3>
                {checkDeposits.length + giftCards.length === 0 ? (
                  <p className="text-sm text-slate-500">No check or gift card deposits submitted.</p>
                ) : (
                  <div className="space-y-2.5">
                    {checkDeposits.map((c) => (
                      <div
                        key={c.id}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs"
                      >
                        <span>
                          Check #{c.check_number} · <strong>{formatMoney(c.amount)} {c.currency}</strong> ({c.status})
                        </span>
                        {c.status === 'pending' && (
                          <div className="flex gap-2">
                            <button
                              onClick={async () => {
                                await api.approveAdminCheck(c.id);
                                await load();
                              }}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold"
                            >
                              Approve
                            </button>
                            <button
                              onClick={async () => {
                                await api.declineAdminCheck(c.id);
                                await load();
                              }}
                              className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-semibold"
                            >
                              Decline
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                    {giftCards.map((g) => (
                      <div
                        key={g.id}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs"
                      >
                        <span>
                          {g.brand} · <strong>{formatMoney(g.amount)} {g.currency}</strong> ({g.status})
                        </span>
                        {g.status === 'pending' && (
                          <div className="flex gap-2">
                            <button
                              onClick={async () => {
                                await api.approveAdminGiftCard(g.id);
                                await load();
                              }}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold"
                            >
                              Approve
                            </button>
                            <button
                              onClick={async () => {
                                await api.declineAdminGiftCard(g.id);
                                await load();
                              }}
                              className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-semibold"
                            >
                              Decline
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white dark:bg-[#0D1528] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                <h3 className="font-bold text-base">
                  Savings Vaults ({vaults.length}) &amp; Saved Beneficiaries ({beneficiaries.length})
                </h3>
                {vaults.length === 0 && beneficiaries.length === 0 ? (
                  <p className="text-sm text-slate-500">No savings vaults or beneficiaries saved.</p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {vaults.map((v) => (
                      <div key={v.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex justify-between">
                        <span className="font-semibold">{v.name} ({v.currency})</span>
                        <span className="font-mono tabular-nums font-bold">
                          {formatMoney(v.current_balance)} / {formatMoney(v.target_amount)}
                        </span>
                      </div>
                    ))}
                    {beneficiaries.map((b) => (
                      <div key={b.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex justify-between">
                        <span className="font-semibold">{b.name}</span>
                        <span className="font-mono text-slate-500">{b.bank_name} · {b.account_number}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Delete Account Section */}
            {targetUser && !targetUser.isAdmin && (
              <div className="bg-white dark:bg-[#0D1528] rounded-2xl border border-red-200 dark:border-red-900/60 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-base text-red-600 dark:text-red-400">
                    Delete Client Account
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Permanently remove this client and all associated balances, cards, and transaction history.
                  </p>
                </div>
                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold flex items-center gap-2 shrink-0"
                  >
                    <Trash2 size={16} /> Delete Account
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={deletingUser}
                      onClick={handleDeleteUser}
                      className="min-h-[44px] px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold flex items-center gap-2"
                    >
                      <Trash2 size={16} />
                      {deletingUser ? 'Deleting…' : 'Confirm Permanent Delete'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
