import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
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
import {
  Balance,
  ChatMessage,
  CheckDepositItem,
  CryptoAddressItem,
  GiftCardItem,
  LoanItem,
  Transaction,
  User,
} from '../types';
import { FIAT_CURRENCIES, UNIQUE_CRYPTO_SYMBOLS, formatMoney } from '../data/constants';
import { LoadingSpinner } from '../components/LayoutChrome';

type AdminTab = 'users' | 'transactions' | 'kyc' | 'loans' | 'deposits' | 'addresses' | 'chats';

export function AdminDashboardPage() {
  const navigate = useNavigate();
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
  const [chats, setChats] = useState<ChatMessage[]>([]);
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  const loadAll = useCallback(async () => {
    try {
      const [u, t, k, l, c, g, a, ch] = await Promise.all([
        api.getAdminUsers().catch(() => []),
        api.getAdminTransactions('all').catch(() => []),
        api.getAdminKYC().catch(() => []),
        api.getAdminLoans().catch(() => []),
        api.getAdminChecks().catch(() => []),
        api.getAdminGiftCards().catch(() => []),
        api.getCryptoAddresses().catch(() => []),
        api.getAdminChats().catch(() => []),
      ]);
      setUsers(u);
      setTransactions(t);
      setKycUsers(k);
      setLoans(l);
      setChecks(c);
      setGiftCards(g);
      setAddresses(a);
      setChats(ch);
      setAddrEdits(Object.fromEntries(a.map((item) => [item.coin_id, item.address])));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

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

  const handleReplySend = async (userId: string) => {
    const msg = replyText[userId]?.trim();
    if (!msg) return;
    const saved = await api.sendAdminReply(userId, msg);
    setChats((prev) => [...prev, saved]);
    setReplyText((prev) => ({ ...prev, [userId]: '' }));
  };

  if (loading) return <LoadingSpinner fullScreen />;

  const visibleTxs =
    txStatusFilter === 'all' ? transactions : transactions.filter((t) => t.status === txStatusFilter);

  const chatThreadUsers = Array.from(new Set(chats.map((c) => c.userId)));

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-20">
      <div className="bg-slate-900 text-white px-4 py-4 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-slate-200"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="flex items-center gap-2">
            <Crown size={18} className="text-amber-400" />
            <div>
              <h1 className="font-bold text-base sm:text-lg">Institutional Admin Console</h1>
              <p className="text-[11px] text-slate-400">Compliance, Liquidity & Settlement Control</p>
            </div>
          </div>
        </div>
        <button
          onClick={loadAll}
          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold"
        >
          Refresh
        </button>
      </div>

      <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Clients', val: users.length, icon: Users },
            { label: 'Ledger Records', val: transactions.length, icon: Receipt },
            { label: 'Pending KYC', val: kycUsers.filter((k) => k.kyc_status === 'pending').length, icon: ShieldCheck },
            { label: 'Pending Loans', val: loans.filter((l) => l.status === 'pending').length, icon: Banknote },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between"
              >
                <div>
                  <p className="text-[11px] text-slate-500 uppercase font-semibold">{kpi.label}</p>
                  <p className="text-2xl font-extrabold font-mono text-slate-900 dark:text-white mt-0.5">{kpi.val}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 flex items-center justify-center">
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
            { id: 'transactions', label: 'Transactions', icon: Receipt },
            { id: 'kyc', label: 'KYC Queue', icon: ShieldCheck },
            { id: 'loans', label: 'Loans', icon: Banknote },
            { id: 'deposits', label: 'Checks & Gift Cards', icon: Gift },
            { id: 'addresses', label: 'Crypto Wallets', icon: Wallet },
            { id: 'chats', label: 'Support Desk', icon: MessageCircle },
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
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-sm text-slate-900 dark:text-white">{u.name}</p>
                    {u.isAdmin && <span className="text-[10px] font-bold text-blue-600 uppercase">Admin</span>}
                    <span
                      className={`text-[10px] font-bold uppercase ${
                        u.status === 'suspended' ? 'text-red-500' : 'text-emerald-600'
                      }`}
                    >
                      {u.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-mono">
                    {u.email} • Acct {u.account_number}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate(`/admin/user/${u.id}`)}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold"
                  >
                    Manage Balances
                  </button>
                  {!u.isAdmin && (
                    <button
                      onClick={async () => {
                        const updated = u.status === 'suspended' ? await api.unsuspendUser(u.id) : await api.suspendUser(u.id);
                        setUsers((prev) => prev.map((x) => (x.id === u.id ? updated : x)));
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 ${
                        u.status === 'suspended'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-red-600'
                      }`}
                    >
                      {u.status === 'suspended' ? <UserCheck size={13} /> : <UserX size={13} />}
                      {u.status === 'suspended' ? 'Activate' : 'Suspend'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Transactions Tab */}
        {tab === 'transactions' && (
          <div className="space-y-3">
            <div className="flex gap-2">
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
                  <div>
                    <p className="font-bold text-sm text-slate-900 dark:text-white">
                      {tx.user_name || 'Client'} • {tx.type.replace(/_/g, ' ')}
                    </p>
                    <p className="text-xs text-slate-500 font-mono">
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
                <div key={k.id} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-sm">{k.name}</p>
                    <p className="text-xs text-slate-500">
                      {k.email} • {k.kyc_doc_type || 'ID'} • Status: <strong className="uppercase">{k.kyc_status}</strong>
                    </p>
                  </div>
                  <div className="flex gap-2">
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
                        className="px-2 py-1 rounded-lg bg-red-50 text-red-600 ml-auto"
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
                        className="px-2 py-1 rounded-lg bg-red-50 text-red-600 ml-auto"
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
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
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

        {/* Support Chats */}
        {tab === 'chats' && (
          <div className="space-y-4">
            {chatThreadUsers.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-xs text-slate-500">
                No support conversations yet.
              </div>
            ) : (
              chatThreadUsers.map((uid) => {
                const thread = chats.filter((c) => c.userId === uid);
                const first = thread[0];
                return (
                  <div
                    key={uid}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3"
                  >
                    <p className="font-bold text-sm">
                      {first?.user_name || uid} <span className="text-xs font-normal text-slate-500">({first?.user_email})</span>
                    </p>
                    <div className="space-y-2 max-h-48 overflow-y-auto bg-slate-50 dark:bg-slate-950 rounded-xl p-3">
                      {thread.map((m) => (
                        <div key={m.id} className={`flex ${m.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                          <span
                            className={`px-3 py-1.5 rounded-xl text-xs max-w-[80%] ${
                              m.sender === 'admin'
                                ? 'bg-blue-600 text-white'
                                : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {m.message}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={replyText[uid] || ''}
                        onChange={(e) => setReplyText((prev) => ({ ...prev, [uid]: e.target.value }))}
                        placeholder="Send concierge reply..."
                        className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                      />
                      <button
                        onClick={() => handleReplySend(uid)}
                        className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold flex items-center gap-1"
                      >
                        <Send size={13} /> Reply
                      </button>
                    </div>
                  </div>
                );
              })
            )}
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
          {msg && <p className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs">{msg}</p>}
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
            <div key={tx.id} className="p-4 flex items-center justify-between text-xs">
              <div>
                <p className="font-semibold capitalize">{tx.type.replace(/_/g, ' ')}</p>
                <p className="text-slate-500 font-mono">
                  {tx.reference} • {tx.narration}
                </p>
              </div>
              <div className="text-right font-mono font-bold">
                {formatMoney(tx.amount)} {tx.coin}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
