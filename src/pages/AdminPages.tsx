import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Banknote,
  CheckCircle2,
  CreditCard,
  Crown,
  Gift,
  MessageCircle,
  Receipt,
  Send,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  Users,
  Wallet,
  XCircle,
} from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import {
  Balance,
  CheckDepositItem,
  CryptoAddressItem,
  GiftCardItem,
  LoanItem,
  Transaction,
  User,
} from '../types';
import { FIAT_CURRENCIES, UNIQUE_CRYPTO_SYMBOLS, formatMoney } from '../data/constants';
import { LoadingSpinner } from '../components/LayoutChrome';
import { AgentAvatar, AtmosphericBackdrop, SapphireWavePattern, UserAvatar } from '../components/BrandAssets';

type AdminTab = 'users' | 'withdrawals' | 'transactions' | 'kyc' | 'loans' | 'deposits' | 'addresses' | 'chats';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const {
    wsConnected,
    adminChats,
    adminWithdrawals,
    sendAdminRealtimeReply,
    refreshSupportData,
    typingUsers,
    sendTypingStatus,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('users');
  const [loading, setLoading] = useState(true);

  const [users, setUsers] = useState<User[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [txStatusFilter, setTxStatusFilter] = useState('all');
  const [kycUsers, setKycUsers] = useState<User[]>([]);
  const [loans, setLoans] = useState<LoanItem[]>([]);
  const [checks, setChecks] = useState<CheckDepositItem[]>([]);
  const [giftCards, setGiftCards] = useState<GiftCardItem[]>([]);
  const [addresses, setAddresses] = useState<CryptoAddressItem[]>([]);
  const [addrEdits, setAddrEdits] = useState<Record<string, string>>({});
  const [activeChatUserId, setActiveChatUserId] = useState<string>('');
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [actionError, setActionError] = useState('');
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const adminTypingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastAdminTypingEmitRef = useRef<number>(0);

  const loadAll = useCallback(async () => {
    try {
      const [u, t, k, l, c, g, a] = await Promise.all([
        api.getAdminUsers().catch(() => []),
        api.getAdminTransactions('all').catch(() => []),
        api.getAdminKYC().catch(() => []),
        api.getAdminLoans().catch(() => []),
        api.getAdminChecks().catch(() => []),
        api.getAdminGiftCards().catch(() => []),
        api.getCryptoAddresses().catch(() => []),
        refreshSupportData(),
      ]);
      setUsers(u);
      setTransactions(t);
      setKycUsers(k);
      setLoans(l);
      setChecks(c);
      setGiftCards(g);
      setAddresses(a);
      setAddrEdits(Object.fromEntries(a.map((item) => [item.coin_id, item.address])));
    } finally {
      setLoading(false);
    }
  }, [refreshSupportData]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (tab === 'chats') {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [adminChats.length, tab, activeChatUserId, typingUsers]);

  const handleTxStatus = async (txId: string, status: 'successful' | 'failed') => {
    const updated = await api.updateTransaction(txId, { status });
    setTransactions((prev) => prev.map((t) => (t.id === txId ? { ...t, ...updated } : t)));
  };

  const handleAddressSave = async (coinId: string) => {
    const val = addrEdits[coinId];
    if (!val) return;
    const updated = await api.updateCryptoAddress(coinId, val);
    setAddresses((prev) => prev.map((a) => (a.coin_id === coinId ? updated : a)));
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
      await Promise.all([refreshSupportData(), loadAll()]);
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

  if (loading) return <LoadingSpinner fullScreen />;

  const visibleTxs =
    txStatusFilter === 'all' ? transactions : transactions.filter((t) => t.status === txStatusFilter);

  const chatThreadUsers = Array.from(new Set(adminChats.map((c) => c.userId)));
  const selectedThreadUserId = activeChatUserId || chatThreadUsers[0] || '';
  const pendingWithdrawalsCount = adminWithdrawals.filter((w) => w.status === 'pending').length;

  return (
    <div className="relative min-h-screen bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 pb-20 transition-colors">
      <AtmosphericBackdrop />
      <div className="relative overflow-hidden bg-gradient-to-r from-[#132963] via-[#0D1C46] to-[#081028] text-white px-4 py-4 flex items-center justify-between sticky top-0 z-20 border-b border-blue-400/20">
        <SapphireWavePattern className="opacity-35" />
        <div className="relative z-10 flex items-center gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="flex items-center gap-2.5">
            <Crown size={18} className="text-amber-400" />
            <div>
              <h1 className="font-bold text-base sm:text-lg">Institutional Admin Console</h1>
              <p className="text-[11px] text-blue-100/80">
                Compliance, Liquidity &amp; Live Agent Desk · {wsConnected ? 'Live Stream Active' : 'Connecting...'}
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={loadAll}
          className="relative z-10 px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold transition-colors"
        >
          Refresh
        </button>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Clients', val: users.length, icon: Users },
            { label: 'Pending Withdrawals', val: pendingWithdrawalsCount, icon: ArrowUpRight },
            { label: 'Pending KYC', val: kycUsers.filter((k) => k.kyc_status === 'pending').length, icon: ShieldCheck },
            { label: 'Pending Loans', val: loans.filter((l) => l.status === 'pending').length, icon: Banknote },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="h-full bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-4 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-500 uppercase font-semibold leading-tight">{kpi.label}</p>
                  <p className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">{kpi.val}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Icon size={18} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {[
            { id: 'users', label: 'Clients', icon: Users },
            { id: 'withdrawals', label: `Withdrawals (${pendingWithdrawalsCount})`, icon: ArrowUpRight },
            { id: 'chats', label: `Support Desk (${chatThreadUsers.length})`, icon: MessageCircle },
            { id: 'transactions', label: 'Transactions', icon: Receipt },
            { id: 'kyc', label: 'KYC Queue', icon: ShieldCheck },
            { id: 'loans', label: 'Loans', icon: Banknote },
            { id: 'deposits', label: 'Checks & Gift Cards', icon: Gift },
            { id: 'addresses', label: 'Crypto Wallets', icon: Wallet },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id as AdminTab)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  tab === item.id
                    ? 'bg-slate-900 dark:bg-blue-600 text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon size={14} /> {item.label}
              </button>
            );
          })}
        </div>

        {/* Users Tab */}
        {tab === 'users' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
            {users.map((u) => (
              <div key={u.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <UserAvatar gender={u.gender} name={u.name} size={40} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{u.name}</p>
                    {u.isAdmin && <span className="text-[10px] font-bold text-blue-600 uppercase">Admin</span>}
                    <span
                      className={`text-[10px] font-bold uppercase ${
                        u.status === 'suspended' ? 'text-red-500' : 'text-emerald-600'
                      }`}
                    >
                      {u.status}
                    </span>
                  </div>
                    <p className="text-xs text-slate-500 font-mono truncate">
                      {u.email} • Acct {u.account_number}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={() => navigate(`/admin/user/${u.id}`)}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold"
                  >
                    Manage Balances
                  </button>
                    {!u.isAdmin && (
                      <>
                        <button
                          onClick={() => {
                            setActiveChatUserId(u.id);
                            setTab('chats');
                          }}
                          className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1"
                        >
                          <MessageCircle size={13} /> Chat
                        </button>
                        <button
                          onClick={async () => {
                            const updated = u.status === 'suspended' ? await api.unsuspendUser(u.id) : await api.suspendUser(u.id);
                            setUsers((prev) => prev.map((x) => (x.id === u.id ? updated : x)));
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 ${
                            u.status === 'suspended'
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                              : 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400'
                          }`}
                        >
                          {u.status === 'suspended' ? <UserCheck size={13} /> : <UserX size={13} />}
                          {u.status === 'suspended' ? 'Activate' : 'Suspend'}
                        </button>
                      </>
                    )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Withdrawals Desk Tab */}
        {tab === 'withdrawals' && (
          <div className="space-y-3">
            {actionError && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-600 dark:text-red-400">
                {actionError}
              </div>
            )}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
              {adminWithdrawals.length === 0 ? (
                <p className="p-8 text-center text-xs text-slate-500">
                  No agent-assisted withdrawal requests submitted yet.
                </p>
              ) : (
                adminWithdrawals.map((w) => (
                  <div key={w.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-sm text-slate-900 dark:text-white">{w.user_name}</p>
                        <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">· {w.method}</span>
                        <span
                          className={`text-[10px] font-bold uppercase ${
                            w.status === 'approved'
                              ? 'text-emerald-600'
                              : w.status === 'declined'
                              ? 'text-red-500'
                              : 'text-amber-600'
                          }`}
                        >
                          · {w.status}
                        </span>
                      </div>
                      <p className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200">
                        {formatMoney(w.amount)} {w.currency} → {w.destination}
                      </p>
                      <p className="text-[11px] text-slate-500 font-mono">
                        {w.user_email} · Acct {w.account_number} · {new Date(w.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        onClick={() => {
                          setActiveChatUserId(w.userId);
                          setTab('chats');
                        }}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1"
                      >
                        <MessageCircle size={13} /> Chat with Client
                      </button>
                      {w.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApproveWithdrawal(w.id)}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1"
                          >
                            <CheckCircle2 size={13} /> Approve &amp; Debit
                          </button>
                          <button
                            onClick={() => handleDeclineWithdrawal(w.id)}
                            className="px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-semibold flex items-center gap-1"
                          >
                            <XCircle size={13} /> Decline
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Transactions Tab */}
        {tab === 'transactions' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {['all', 'pending', 'successful', 'failed'].map((st) => (
                <button
                  key={st}
                  onClick={() => setTxStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize ${
                    txStatusFilter === st
                      ? 'bg-slate-900 dark:bg-blue-600 text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
              {visibleTxs.map((tx) => (
                <div key={tx.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-900 dark:text-white truncate">
                      {tx.user_name || 'Client'} • {tx.type.replace(/_/g, ' ')}
                    </p>
                    <p className="text-xs text-slate-500 font-mono truncate">
                      {tx.reference} • {formatMoney(tx.amount)} {tx.coin} •{' '}
                      <span className="uppercase font-bold">{tx.status}</span>
                    </p>
                  </div>
                  {tx.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleTxStatus(tx.id, 'successful')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1"
                      >
                        <CheckCircle2 size={13} /> Approve
                      </button>
                      <button
                        onClick={() => handleTxStatus(tx.id, 'failed')}
                        className="px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-semibold flex items-center gap-1"
                      >
                        <XCircle size={13} /> Decline
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* KYC Queue */}
        {tab === 'kyc' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
            {kycUsers.length === 0 ? (
              <p className="p-8 text-center text-xs text-slate-500">No KYC submissions awaiting review.</p>
            ) : (
              kycUsers.map((k) => (
                <div key={k.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">{k.name}</p>
                    <p className="text-xs text-slate-500 truncate">
                      {k.email} • {k.kyc_doc_type || 'ID'} • Status: <strong className="uppercase">{k.kyc_status}</strong>
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={async () => {
                        const updated = await api.approveKYC(k.id);
                        setKycUsers((prev) => prev.map((x) => (x.id === k.id ? updated : x)));
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                    >
                      Approve
                    </button>
                    <button
                      onClick={async () => {
                        const updated = await api.declineKYC(k.id);
                        setKycUsers((prev) => prev.map((x) => (x.id === k.id ? updated : x)));
                      }}
                      className="px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-semibold"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Loans Queue */}
        {tab === 'loans' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
            {loans.map((l) => (
              <div key={l.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-sm">
                    {l.user_name || l.user_email} • ${formatMoney(l.amount)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {l.type} • {l.duration} Days • Status: <strong className="uppercase">{l.status}</strong>
                  </p>
                </div>
                {l.status === 'pending' && (
                  <div className="flex gap-2">
                    <button
                      onClick={async () => {
                        const updated = await api.approveLoan(l.id);
                        setLoans((prev) => prev.map((x) => (x.id === l.id ? updated : x)));
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                    >
                      Approve & Disburse
                    </button>
                    <button
                      onClick={async () => {
                        const updated = await api.declineLoan(l.id);
                        setLoans((prev) => prev.map((x) => (x.id === l.id ? updated : x)));
                      }}
                      className="px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-semibold"
                    >
                      Decline
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Checks & Gift Cards */}
        {tab === 'deposits' && (
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <CreditCard size={16} className="text-blue-600" /> Mobile Check Deposits ({checks.length})
              </h3>
              {checks.length === 0 ? (
                <p className="text-xs text-slate-500">No check deposits submitted yet.</p>
              ) : (
                checks.map((c) => (
                  <div key={c.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="font-bold">
                        {formatMoney(c.amount)} {c.currency}
                      </span>
                      <span className="uppercase font-semibold">{c.status}</span>
                    </div>
                    <p className="text-slate-500">
                      {c.user_email} • Check #{c.check_number}
                    </p>
                    <div className="flex gap-2">
                      {c.status === 'pending' && (
                        <>
                          <button
                            onClick={async () => {
                              const up = await api.approveAdminCheck(c.id);
                              setChecks((prev) => prev.map((x) => (x.id === c.id ? up : x)));
                            }}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-semibold"
                          >
                            Approve
                          </button>
                          <button
                            onClick={async () => {
                              const up = await api.declineAdminCheck(c.id);
                              setChecks((prev) => prev.map((x) => (x.id === c.id ? up : x)));
                            }}
                            className="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-semibold"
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
                        className="px-2 py-1 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 ml-auto"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <Gift size={16} className="text-emerald-600" /> Gift Card Deposits ({giftCards.length})
              </h3>
              {giftCards.length === 0 ? (
                <p className="text-xs text-slate-500">No gift card deposits submitted yet.</p>
              ) : (
                giftCards.map((g) => (
                  <div key={g.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="font-bold">
                        {g.brand} • {formatMoney(g.amount)} {g.currency}
                      </span>
                      <span className="uppercase font-semibold">{g.status}</span>
                    </div>
                    <p className="text-slate-500 font-mono">
                      {g.user_email} • Code: {g.card_code}
                    </p>
                    <div className="flex gap-2">
                      {g.status === 'pending' && (
                        <>
                          <button
                            onClick={async () => {
                              const up = await api.approveAdminGiftCard(g.id);
                              setGiftCards((prev) => prev.map((x) => (x.id === g.id ? up : x)));
                            }}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-semibold"
                          >
                            Approve
                          </button>
                          <button
                            onClick={async () => {
                              const up = await api.declineAdminGiftCard(g.id);
                              setGiftCards((prev) => prev.map((x) => (x.id === g.id ? up : x)));
                            }}
                            className="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-semibold"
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
                        className="px-2 py-1 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 ml-auto"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Crypto Deposit Addresses */}
        {tab === 'addresses' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
            {addresses.map((a) => (
              <div key={a.coin_id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="w-36 shrink-0">
                  <p className="font-bold text-sm">{a.symbol}</p>
                  <p className="text-xs text-slate-500">{a.network}</p>
                </div>
                <input
                  type="text"
                  value={addrEdits[a.coin_id] || ''}
                  onChange={(e) => setAddrEdits((prev) => ({ ...prev, [a.coin_id]: e.target.value }))}
                  className="flex-1 min-w-0 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
                />
                <button
                  onClick={() => handleAddressSave(a.coin_id)}
                  className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold shrink-0"
                >
                  Save Address
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Support Chats (Real-Time WebSocket Inbox) */}
        {tab === 'chats' && (
          <div className="grid md:grid-cols-3 gap-4 items-start">
            {/* Thread List */}
            <div className="min-w-0 bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
              <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <p className="font-bold text-xs uppercase tracking-wider text-slate-500">Client Threads</p>
                <span className={`text-[11px] font-semibold ${wsConnected ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'}`}>
                  {wsConnected ? 'Live Desk' : 'Syncing'}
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
                  const pendingCount = adminWithdrawals.filter((w) => w.userId === uid && w.status === 'pending').length;
                  const active = selectedThreadUserId === uid;
                  const isUserTyping = Boolean(typingUsers[uid]?.isTyping);
                  const clientName = clientObj?.name || first?.user_name || uid;
                  return (
                    <button
                      key={uid}
                      onClick={() => setActiveChatUserId(uid)}
                      className={`w-full p-3.5 text-left transition-colors flex items-start gap-2.5 ${
                        active ? 'bg-blue-50/90 dark:bg-blue-950/45' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="shrink-0 mt-0.5">
                        <UserAvatar gender={clientObj?.gender} name={clientName} size={34} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-bold text-xs text-slate-900 dark:text-white truncate">
                            {clientName}
                          </p>
                          {pendingCount > 0 && (
                            <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 shrink-0">
                              {pendingCount} pending
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-[11px] truncate mt-0.5 ${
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

            {/* Active Real-Time Thread */}
            <div className="min-w-0 md:col-span-2 bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_12px_36px_-16px_rgba(15,23,42,0.18)] flex flex-col overflow-hidden min-h-[480px] max-h-[70vh]">
              {!selectedThreadUserId ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                  <AgentAvatar size={46} />
                  <p className="text-xs text-slate-500 mt-3">
                    Select a client thread to respond in real time.
                  </p>
                </div>
              ) : (
                <>
                  {(() => {
                    const thread = adminChats.filter((c) => c.userId === selectedThreadUserId);
                    const client = users.find((u) => u.id === selectedThreadUserId);
                    const clientWithdrawals = adminWithdrawals.filter(
                      (w) => w.userId === selectedThreadUserId && w.status === 'pending'
                    );
                    const first = thread[0];
                    const quickReplies = [
                      'We have received your request and our settlement desk is verifying it now.',
                      'Your withdrawal has been cleared and released for settlement.',
                      'Please ensure your KYC verification is up to date so we can proceed.',
                    ];
                    return (
                      <>
                        <div className="relative overflow-hidden px-4 py-3.5 bg-gradient-to-r from-[#17337A] via-[#0F204F] to-[#09122E] text-white border-b border-blue-400/20 flex items-center justify-between gap-2">
                          <SapphireWavePattern className="opacity-30" />
                          <div className="relative z-10 flex items-center gap-3 min-w-0">
                            <UserAvatar
                              gender={client?.gender}
                              name={client?.name || first?.user_name}
                              size={36}
                              className="ring-1 ring-white/25"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="font-bold text-sm text-white truncate">
                                  {client?.name || first?.user_name || selectedThreadUserId}
                                </p>
                                {client?.kyc_status && (
                                  <span className="text-[10px] font-semibold uppercase text-blue-200">
                                    · KYC: {client.kyc_status}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-blue-100/80 font-mono truncate">
                                {client?.email || first?.user_email || ''}
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => navigate(`/admin/user/${selectedThreadUserId}`)}
                            className="relative z-10 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white shrink-0"
                          >
                            Client Balances
                          </button>
                        </div>

                        {clientWithdrawals.length > 0 && (
                          <div className="px-4 py-2.5 bg-amber-50/85 dark:bg-amber-950/35 border-b border-amber-200 dark:border-amber-900/60 space-y-2">
                            {clientWithdrawals.map((w) => (
                              <div key={w.id} className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span className="font-semibold text-slate-900 dark:text-white">
                                  Pending {w.method}: <span className="font-mono">{formatMoney(w.amount)} {w.currency}</span> → {w.destination}
                                </span>
                                <div className="flex gap-1.5">
                                  <button
                                    onClick={() => handleApproveWithdrawal(w.id)}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold"
                                  >
                                    Approve &amp; Debit
                                  </button>
                                  <button
                                    onClick={() => handleDeclineWithdrawal(w.id)}
                                    className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-semibold"
                                  >
                                    Decline
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F7F9FD] dark:bg-[#070C18]/75">
                          {thread.map((m) => (
                            <div key={m.id} className={`flex items-end gap-2 ${m.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                              {m.sender !== 'admin' && (
                                <UserAvatar gender={client?.gender} name={client?.name || first?.user_name} size={26} />
                              )}
                              {m.sender === 'admin' && <AgentAvatar size={26} />}
                              <div
                                className={`px-3.5 py-2.5 rounded-2xl text-xs max-w-[80%] break-words shadow-xs ${
                                  m.sender === 'admin'
                                    ? 'bg-gradient-to-br from-[#1D4ED8] to-[#1E3A8A] text-white rounded-br-sm border border-blue-400/20'
                                    : 'bg-white dark:bg-[#111A30] border border-slate-200/90 dark:border-slate-800 rounded-bl-sm'
                                }`}
                              >
                                <p>{m.message}</p>
                                <p className={`text-[10px] mt-1 font-mono ${m.sender === 'admin' ? 'text-blue-200' : 'text-slate-400'}`}>
                                  {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                              </div>
                            </div>
                          ))}
                          {typingUsers[selectedThreadUserId]?.isTyping && (
                            <div className="flex flex-col items-start">
                              <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400 mb-1">
                                {client?.name || first?.user_name || 'User'} is typing...
                              </span>
                              <div className="px-3.5 py-2.5 rounded-xl rounded-bl-sm bg-white dark:bg-[#111A30] border border-slate-200/90 dark:border-slate-800 inline-flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.3s]" />
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.15s]" />
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce" />
                              </div>
                            </div>
                          )}
                          <div ref={chatBottomRef} />
                        </div>

                        <div className="px-3.5 py-2 border-t border-slate-200/70 dark:border-slate-800/80 bg-slate-50/80 dark:bg-[#091020]/80 flex gap-1.5 overflow-x-auto no-scrollbar">
                          {quickReplies.map((qr, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleAdminReplyChange(selectedThreadUserId, qr)}
                              className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300 hover:border-blue-500 whitespace-nowrap shrink-0"
                            >
                              {qr.slice(0, 38)}…
                            </button>
                          ))}
                        </div>

                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleReplySend(selectedThreadUserId);
                          }}
                          className="p-3 border-t border-slate-200/80 dark:border-slate-800/80 flex gap-2 bg-white dark:bg-[#0D1528]"
                        >
                          <input
                            type="text"
                            value={replyText[selectedThreadUserId] || ''}
                            onChange={(e) => handleAdminReplyChange(selectedThreadUserId, e.target.value)}
                            placeholder="Send live agent reply..."
                            className="flex-1 min-w-0 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900 text-xs focus:outline-none focus:border-blue-500"
                          />
                          <button
                            type="submit"
                            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] text-white text-xs font-semibold flex items-center gap-1.5 shrink-0"
                          >
                            <Send size={13} /> Reply
                          </button>
                        </form>
                      </>
                    );
                  })()}
                </>
              )}
            </div>
          </div>
        )}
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
  const [loading, setLoading] = useState(true);

  const [selectedCoin, setSelectedCoin] = useState('USD');
  const [newBalance, setNewBalance] = useState('');
  const [markAsTransaction, setMarkAsTransaction] = useState(true);
  const [narration, setNarration] = useState('Direct Institutional Credit');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await api.getUserBalances(userId);
      setTargetUser(res.user);
      setBalances(res.balances);
      setTransactions(res.transactions);
      const usd = res.balances.find((b) => b.coin === 'USD')?.balance ?? 0;
      setNewBalance(String(usd));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpdateBalance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setSaving(true);
    setMsg('');
    try {
      const res = await api.updateUserBalance(userId, {
        coin: selectedCoin,
        balance: parseFloat(newBalance),
        markAsTransaction,
        narration,
      });
      setBalances(res.balances);
      setMsg(`Updated ${selectedCoin} balance successfully.`);
      await load();
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  const allCoins = Array.from(new Set([...FIAT_CURRENCIES.map((f) => f.symbol), ...UNIQUE_CRYPTO_SYMBOLS]));

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-20">
      <div className="bg-slate-900 text-white px-4 py-4 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/admin')}
            className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-slate-200"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="font-bold text-base sm:text-lg">{targetUser?.name || 'Client Account'}</h1>
            <p className="text-xs text-slate-400 font-mono">
              {targetUser?.email} • Acct {targetUser?.account_number}
            </p>
          </div>
        </div>
        {targetUser && !targetUser.isAdmin && (
          <button
            onClick={async () => {
              const updated =
                targetUser.status === 'suspended'
                  ? await api.unsuspendUser(targetUser.id)
                  : await api.suspendUser(targetUser.id);
              setTargetUser(updated);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold ${
              targetUser.status === 'suspended' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
            }`}
          >
            {targetUser.status === 'suspended' ? 'Reactivate Client' : 'Suspend Client'}
          </button>
        )}
      </div>

      <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
        {/* Adjust Balance Form */}
        <form onSubmit={handleUpdateBalance} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <h2 className="font-bold text-base">Adjust Client Balance</h2>
          {msg && <p className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs">{msg}</p>}
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-500 block mb-1">Asset / Currency</label>
              <select
                value={selectedCoin}
                onChange={(e) => {
                  const coin = e.target.value;
                  setSelectedCoin(coin);
                  const cur = balances.find((b) => b.coin === coin)?.balance ?? 0;
                  setNewBalance(String(cur));
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                {allCoins.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 block mb-1">New Target Balance</label>
              <input
                type="number"
                step="any"
                min={0}
                value={newBalance}
                onChange={(e) => setNewBalance(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono font-bold"
                required
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 block mb-1">Ledger Narration</label>
            <input
              type="text"
              value={narration}
              onChange={(e) => setNarration(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={markAsTransaction}
              onChange={(e) => setMarkAsTransaction(e.target.checked)}
            />
            Record adjustment as an itemized transaction on client statement
          </label>
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 bg-slate-900 dark:bg-blue-600 text-white rounded-xl text-xs font-semibold"
          >
            {saving ? 'Updating Balance...' : 'Apply Balance Adjustment'}
          </button>
        </form>

        {/* Current Balances Grid */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <h3 className="font-bold text-sm mb-3">Active Asset Holdings</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {balances.map((b) => (
              <div key={b.coin} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <p className="text-[11px] font-semibold text-slate-500">{b.coin}</p>
                <p className="font-mono font-bold text-sm mt-0.5">
                  {Number(b.balance).toLocaleString(undefined, { maximumFractionDigits: 6 })}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* User Transactions */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
          <div className="p-4 font-bold text-sm">Client Transaction History</div>
          {transactions.map((tx) => (
            <div key={tx.id} className="p-4 flex items-center justify-between gap-3 text-xs">
              <div className="min-w-0">
                <p className="font-semibold capitalize truncate">{tx.type.replace(/_/g, ' ')}</p>
                <p className="text-slate-500 font-mono truncate">
                  {tx.reference} • {tx.narration}
                </p>
              </div>
              <div className="text-right font-mono font-bold shrink-0">
                {formatMoney(tx.amount)} {tx.coin}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
