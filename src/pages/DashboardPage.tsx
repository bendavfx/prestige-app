import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  ArrowUpFromLine,
  Banknote,
  Bell,
  Coins,
  CreditCard,
  Eye,
  EyeOff,
  FileText,
  Menu,
  PiggyBank,
  RefreshCw,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../services/api';
import {
  CRYPTO_COINS,
  FIAT_CURRENCIES,
  FIAT_USD_VALUES,
  QUICK_ACTIONS,
  UNIQUE_CRYPTO_SYMBOLS,
  formatBalanceShort,
  formatMoney,
  generateInvestmentReturns,
  getLocalCurrency,
  parseDurationDays,
} from '../data/constants';
import { BrandLogo, CoinIcon, FlagIcon } from '../components/BrandAssets';
import { BottomNav, DashboardDrawer, MarketOverview } from '../components/LayoutChrome';
import { Transaction } from '../types';

const ACTION_ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  ArrowUp,
  ArrowDown,
  Coins,
  RefreshCw,
  Banknote,
  CreditCard,
  ArrowLeftRight,
  TrendingUp,
  UserCheck,
  PiggyBank,
  FileText,
};

export default function DashboardPage() {
  const {
    user,
    balances,
    coinRates,
    coinChanges,
    notifications,
    refreshBalances,
    setShowDepositChoice,
    setShowSendChoice,
    viewTransactionDetails,
  } = useApp();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'menu' | 'cash' | 'crypto' | 'investments'>('menu');
  const [hideBalances, setHideBalances] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const tabsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.getTransactions().then(setTransactions).catch(() => {});
  }, [balances]);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const localCurrency = getLocalCurrency(user?.country);

  const cashBalanceUsd = useMemo(
    () =>
      FIAT_CURRENCIES.reduce((sum, cur) => {
        const bal = balances.find((b) => b.coin.toUpperCase() === cur.symbol)?.balance || 0;
        return sum + bal * (FIAT_USD_VALUES[cur.symbol] || 1);
      }, 0),
    [balances]
  );

  const { cryptoBalanceUsd, crypto24hPnl } = useMemo(() => {
    let total = 0;
    let pnl = 0;
    UNIQUE_CRYPTO_SYMBOLS.forEach((sym) => {
      const bal = balances.find((b) => b.coin.toUpperCase() === sym)?.balance || 0;
      const rate = coinRates[sym] || 0;
      const chg = coinChanges[sym] || 0;
      const val = bal * rate;
      total += val;
      pnl += val * (chg / 100);
    });
    return { cryptoBalanceUsd: total, crypto24hPnl: pnl };
  }, [balances, coinRates, coinChanges]);

  const cryptoPnlPct = cryptoBalanceUsd > 0 ? (crypto24hPnl / cryptoBalanceUsd) * 100 : 0;

  const investments = useMemo(
    () => transactions.filter((t) => t.type === 'investment'),
    [transactions]
  );

  const { investTotalUsd, investReturnsUsd } = useMemo(() => {
    let principal = 0;
    let returns = 0;
    investments.forEach((inv) => {
      const isFiat = FIAT_CURRENCIES.some((f) => f.symbol === inv.coin.toUpperCase());
      const unitUsd = isFiat ? FIAT_USD_VALUES[inv.coin.toUpperCase()] || 1 : coinRates[inv.coin.toUpperCase()] || 1;
      principal += (inv.amount || 0) * unitUsd;
      const earned = generateInvestmentReturns(inv).reduce((s, r) => s + r.amount, 0);
      returns += earned * unitUsd;
    });
    return { investTotalUsd: principal, investReturnsUsd: returns };
  }, [investments, coinRates]);

  const investReturnPct = investTotalUsd > 0 ? (investReturnsUsd / investTotalUsd) * 100 : 0;

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshBalances();
    const txs = await api.getTransactions().catch(() => []);
    setTransactions(txs);
    setTimeout(() => setRefreshing(false), 400);
  };

  const selectTabAndScroll = (next: 'menu' | 'cash' | 'crypto' | 'investments') => {
    setTab(next);
    tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  return (
    <div className="min-h-screen pb-24 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between">
        <button
          onClick={() => setDrawerOpen(true)}
          className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <BrandLogo light={isDark} />

        <button
          onClick={() => navigate('/notifications')}
          className="relative w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
          aria-label="Notifications"
        >
          <Bell size={19} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center border-2 border-white dark:border-slate-900 font-bold">
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* Greeting & Balance Visibility Controls */}
      <div className="max-w-4xl mx-auto">
        <div className="px-4 pt-5 pb-3 flex items-center justify-between">
          <div>
            <p className="text-base font-medium text-slate-700 dark:text-slate-200">
              Hi, {user?.name?.split(' ')[0] || user?.firstname || 'Client'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tracking-wider mt-0.5">
              Acct No: {user?.account_number || user?.uuid || '—'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="w-9 h-9 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-white shadow-sm"
              title="Refresh balances"
            >
              <RefreshCw size={16} className={refreshing ? 'animate-spin text-blue-600' : ''} />
            </button>
            <button
              onClick={() => setHideBalances((v) => !v)}
              className="w-9 h-9 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-white shadow-sm"
              title={hideBalances ? 'Show balances' : 'Hide balances'}
            >
              {hideBalances ? <Eye size={17} /> : <EyeOff size={17} />}
            </button>
          </div>
        </div>

        {/* Three Portfolio Summary Cards */}
        <div className="px-4 pb-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Cash Balance */}
          <div
            onClick={() => selectTabAndScroll('cash')}
            className={`bg-white dark:bg-slate-900 rounded-2xl p-4 border transition-all cursor-pointer flex flex-col justify-between ${
              tab === 'cash' ? 'border-blue-500 shadow-sm' : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300">
                    <Banknote size={16} />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Cash Balance</span>
                </div>
                <span className="text-xs text-slate-400 flex items-center gap-0.5 font-medium">
                  View <ArrowRight size={12} />
                </span>
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white font-mono tracking-tight">
                {hideBalances ? '••••••' : `$${formatMoney(cashBalanceUsd)}`}
              </p>
              <p className="text-xs font-semibold text-slate-500 mt-0.5 font-mono">
                {hideBalances
                  ? `= ${localCurrency.code} ••••••`
                  : `= ${localCurrency.code} ${formatMoney(cashBalanceUsd * localCurrency.rate)}`}
              </p>
            </div>
            <div className="flex items-center gap-1.5 mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-[11px]">
              <span className="text-slate-400 font-medium">Status:</span>
              <span className="font-medium text-slate-600 dark:text-slate-300">Available fiat funds</span>
            </div>
          </div>

          {/* Crypto Balance */}
          <div
            onClick={() => selectTabAndScroll('crypto')}
            className={`bg-white dark:bg-slate-900 rounded-2xl p-4 border transition-all cursor-pointer flex flex-col justify-between ${
              tab === 'crypto' ? 'border-blue-500 shadow-sm' : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300">
                    <Coins size={16} />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Crypto Balance</span>
                </div>
                <span className="text-xs text-slate-400 flex items-center gap-0.5 font-medium">
                  View <ArrowRight size={12} />
                </span>
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white font-mono tracking-tight">
                {hideBalances ? '••••••' : `$${formatMoney(cryptoBalanceUsd)}`}
              </p>
              <p className="text-xs font-semibold text-slate-500 mt-0.5 font-mono">
                {hideBalances
                  ? `= ${localCurrency.code} ••••••`
                  : `= ${localCurrency.code} ${formatMoney(cryptoBalanceUsd * localCurrency.rate)}`}
              </p>
            </div>
            <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-[11px]">
              <span className="text-slate-400 font-medium">PnL (24h):</span>
              <span
                className={`font-semibold font-mono ${
                  crypto24hPnl >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                }`}
              >
                {hideBalances
                  ? '••••••'
                  : `${crypto24hPnl >= 0 ? '+' : '-'}$${formatMoney(Math.abs(crypto24hPnl))} (${cryptoPnlPct >= 0 ? '+' : ''}${cryptoPnlPct.toFixed(2)}%)`}
              </span>
            </div>
          </div>

          {/* Investments Balance */}
          <div
            onClick={() => selectTabAndScroll('investments')}
            className={`bg-white dark:bg-slate-900 rounded-2xl p-4 border transition-all cursor-pointer flex flex-col justify-between ${
              tab === 'investments' ? 'border-blue-500 shadow-sm' : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300">
                    <TrendingUp size={16} />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Investments</span>
                </div>
                <span className="text-xs text-slate-400 flex items-center gap-0.5 font-medium">
                  View <ArrowRight size={12} />
                </span>
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white font-mono tracking-tight">
                {hideBalances ? '••••••' : `$${formatMoney(investTotalUsd)}`}
              </p>
              <p className="text-xs font-semibold text-slate-500 mt-0.5 font-mono">
                {hideBalances
                  ? `= ${localCurrency.code} ••••••`
                  : `= ${localCurrency.code} ${formatMoney(investTotalUsd * localCurrency.rate)}`}
              </p>
            </div>
            <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-[11px]">
              <span className="text-slate-400 font-medium">PnL (Returns):</span>
              <span className="font-semibold font-mono text-emerald-600 dark:text-emerald-400">
                {hideBalances
                  ? '••••••'
                  : `+$${formatMoney(investReturnsUsd)} (+${investReturnPct.toFixed(2)}%)`}
              </span>
            </div>
          </div>
        </div>

        {/* Segmented Tab Switcher */}
        <div ref={tabsRef} className="px-4 mb-4 scroll-mt-20">
          <div className="bg-slate-200/70 dark:bg-slate-900 rounded-2xl p-1.5 flex gap-1 max-w-md mx-auto">
            {(['menu', 'cash', 'crypto', 'investments'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 py-2 px-3 rounded-xl font-medium text-xs sm:text-sm capitalize transition-all whitespace-nowrap ${
                  tab === t
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="px-4 space-y-4">
          {/* MENU TAB */}
          {tab === 'menu' && (
            <>
              <div className="grid grid-cols-4 gap-4 py-4">
                {QUICK_ACTIONS.map((action) => {
                  const Icon = ACTION_ICONS[action.icon];
                  const isPrimary = action.id === 'p2p';
                  return (
                    <button
                      key={action.id}
                      onClick={() => {
                        if (action.id === 'receive') setShowDepositChoice(true);
                        else if (action.id === 'send') setShowSendChoice(true);
                        else navigate(action.path);
                      }}
                      className="flex flex-col items-center gap-2 group"
                    >
                      <div
                        className={`w-13 h-13 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shadow-sm transition-colors ${
                          isPrimary
                            ? 'bg-slate-900 dark:bg-blue-600 text-white group-hover:bg-slate-800 dark:group-hover:bg-blue-500'
                            : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 group-hover:border-blue-500'
                        }`}
                      >
                        {Icon && <Icon size={20} />}
                      </div>
                      <span className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 font-medium text-center leading-tight">
                        {action.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <MarketOverview coinRates={coinRates} coinChanges={coinChanges} />

              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <h3 className="font-semibold text-slate-800 dark:text-white text-sm">Recent Activity</h3>
                  <button
                    onClick={() => navigate('/transactions')}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    View All
                  </button>
                </div>
                {transactions.length === 0 ? (
                  <p className="text-center text-slate-400 text-sm py-8">No transactions yet</p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {transactions.slice(0, 5).map((tx) => (
                      <button
                        key={tx.id}
                        onClick={() => viewTransactionDetails(tx)}
                        className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left"
                      >
                        <div>
                          <p className="font-semibold text-sm text-slate-800 dark:text-slate-100 capitalize">
                            {tx.type.replace(/_/g, ' ')} · {tx.coin}
                          </p>
                          <p className="text-xs text-slate-400">{new Date(tx.created_at).toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-sm font-mono text-slate-900 dark:text-white">
                            {formatBalanceShort(tx.amount)} {tx.coin}
                          </p>
                          <span
                            className={`text-[11px] font-semibold capitalize ${
                              tx.status === 'successful'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : tx.status === 'failed'
                                ? 'text-red-500'
                                : 'text-amber-500'
                            }`}
                          >
                            {tx.status}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* CASH TAB */}
          {tab === 'cash' && (
            <div className="space-y-3">
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-3 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-2">
                <button
                  onClick={() => navigate('/deposit-cash')}
                  className="flex-1 py-2.5 px-3 bg-slate-900 dark:bg-blue-600 text-white rounded-xl font-medium text-xs flex items-center justify-center gap-1.5"
                >
                  <ArrowDownToLine size={15} />
                  <span>Deposit Cash</span>
                </button>
                <button
                  onClick={() => navigate('/send-cash')}
                  className="flex-1 py-2.5 px-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl font-medium text-xs flex items-center justify-center gap-1.5"
                >
                  <ArrowUpFromLine size={15} />
                  <span>Send Cash</span>
                </button>
                <button
                  onClick={() => navigate('/swap-cash')}
                  className="py-2.5 px-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl font-medium text-xs flex items-center justify-center gap-1.5"
                >
                  <ArrowLeftRight size={15} />
                  <span className="hidden sm:inline">Swap</span>
                </button>
              </div>

              <div className="space-y-2">
                {FIAT_CURRENCIES.map((cur) => {
                  const bal = balances.find((b) => b.coin.toUpperCase() === cur.symbol)?.balance || 0;
                  const usdEq = bal * cur.usdValue;
                  return (
                    <div
                      key={cur.symbol}
                      className="w-full bg-white dark:bg-slate-900 rounded-2xl px-4 py-3.5 flex items-center justify-between border border-slate-200 dark:border-slate-800"
                    >
                      <div className="flex items-center gap-3">
                        <FlagIcon currency={cur.symbol} size={36} />
                        <div>
                          <p className="font-semibold text-sm text-slate-900 dark:text-white">{cur.symbol}</p>
                          <p className="text-xs text-slate-400">{cur.name}</p>
                        </div>
                      </div>
                      <div className="text-right font-mono">
                        <p className="font-semibold text-sm text-slate-900 dark:text-white">
                          {hideBalances ? '••••••' : formatMoney(bal)}
                        </p>
                        <p className="text-xs text-slate-400">
                          {hideBalances ? '••••' : `$${formatMoney(usdEq)}`}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* CRYPTO TAB */}
          {tab === 'crypto' && (
            <div className="space-y-3">
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-3 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-2">
                <button
                  onClick={() => navigate('/deposit')}
                  className="flex-1 py-2.5 px-3 bg-slate-900 dark:bg-blue-600 text-white rounded-xl font-medium text-xs flex items-center justify-center gap-1.5"
                >
                  <ArrowDownToLine size={15} />
                  <span>Deposit Crypto</span>
                </button>
                <button
                  onClick={() => navigate('/send-crypto')}
                  className="flex-1 py-2.5 px-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl font-medium text-xs flex items-center justify-center gap-1.5"
                >
                  <ArrowUpFromLine size={15} />
                  <span>Send Crypto</span>
                </button>
                <button
                  onClick={() => navigate('/swap')}
                  className="py-2.5 px-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl font-medium text-xs flex items-center justify-center gap-1.5"
                >
                  <ArrowLeftRight size={15} />
                  <span className="hidden sm:inline">Swap</span>
                </button>
              </div>

              <div className="space-y-2">
                {UNIQUE_CRYPTO_SYMBOLS.map((sym) => {
                  const coinMeta = CRYPTO_COINS.find((c) => c.symbol === sym);
                  const bal = balances.find((b) => b.coin.toUpperCase() === sym)?.balance || 0;
                  const rate = coinRates[sym] || 0;
                  const usdEq = bal * rate;
                  const chg = coinChanges[sym] || 0;
                  return (
                    <button
                      key={sym}
                      onClick={() => navigate(`/coin/${coinMeta?.id || sym.toLowerCase()}`)}
                      className="w-full bg-white dark:bg-slate-900 rounded-2xl px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors border border-slate-200 dark:border-slate-800 text-left"
                    >
                      <div className="flex items-center gap-3">
                        <CoinIcon symbol={sym} size={36} />
                        <div>
                          <p className="font-semibold text-sm text-slate-900 dark:text-white">{sym}</p>
                          <p className="text-xs text-slate-400">{coinMeta?.name}</p>
                          {rate > 0 && (
                            <p className="text-xs text-slate-500 font-mono">
                              ${rate.toLocaleString()}{' '}
                              <span className={chg >= 0 ? 'text-emerald-600' : 'text-red-500'}>
                                {chg >= 0 ? '+' : ''}
                                {chg.toFixed(2)}%
                              </span>
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="text-right font-mono">
                        <p className="font-semibold text-sm text-slate-900 dark:text-white">
                          {hideBalances ? '••••••' : formatBalanceShort(bal)}
                        </p>
                        <p className="text-xs text-slate-400">
                          {hideBalances ? '••••' : `$${formatMoney(usdEq)}`}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* INVESTMENTS TAB */}
          {tab === 'investments' && (
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between px-1">
                <h3 className="font-semibold text-slate-800 dark:text-white text-sm">Active & Past Plans</h3>
                <button
                  onClick={() => navigate('/invest')}
                  className="text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800"
                >
                  + New Investment
                </button>
              </div>

              {investments.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 border border-slate-200 dark:border-slate-800 text-center">
                  <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-3 text-slate-600">
                    <TrendingUp size={24} />
                  </div>
                  <h4 className="font-bold text-slate-800 dark:text-white text-base mb-1">No Investments Yet</h4>
                  <p className="text-slate-500 text-xs max-w-xs mx-auto mb-4">
                    Grow your assets with fixed-return cash and crypto plans.
                  </p>
                  <button
                    onClick={() => navigate('/invest')}
                    className="px-5 py-2.5 bg-slate-900 dark:bg-blue-600 text-white rounded-xl text-xs font-semibold"
                  >
                    Explore Plans
                  </button>
                </div>
              ) : (
                investments.map((inv) => {
                  let meta: { planName?: string; rate?: string; period?: string; duration?: string } = {};
                  try {
                    meta = JSON.parse(inv.admin_note || '{}');
                  } catch {}
                  const earned = generateInvestmentReturns(inv).reduce((s, r) => s + r.amount, 0);
                  const days = parseDurationDays(meta.duration);
                  const elapsed = Math.floor((Date.now() - new Date(inv.created_at).getTime()) / 86400000);
                  const active = elapsed < days && inv.status !== 'failed';
                  return (
                    <button
                      key={inv.id}
                      onClick={() => navigate('/invest/my')}
                      className="w-full bg-white dark:bg-slate-900 rounded-2xl p-4 flex items-center justify-between border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-left"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm text-slate-900 dark:text-white">{meta.planName || 'Plan'}</p>
                          <span
                            className={`text-[11px] font-semibold ${
                              active ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                            }`}
                          >
                            · {active ? 'Active' : 'Completed'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {meta.rate ? `${meta.rate}% ${meta.period || ''}` : `${inv.coin} Plan`}
                        </p>
                      </div>
                      <div className="text-right font-mono">
                        <p className="font-semibold text-sm text-slate-900 dark:text-white">
                          {formatBalanceShort(inv.amount)} {inv.coin}
                        </p>
                        <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                          +{formatBalanceShort(earned)} earned
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      <BottomNav />
      <DashboardDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
}
