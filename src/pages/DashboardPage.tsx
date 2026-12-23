import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  BarChart3,
  Bell,
  ChevronRight,
  Eye,
  EyeOff,
  Landmark,
  Menu,
  PlusCircle,
  RefreshCw,
  Send,
  TrendingDown,
  TrendingUp,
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
import { BrandLogo, CoinIcon, FlagIcon, RealisticActionIcon, RealisticIconName, UserAvatar } from '../components/BrandAssets';
import { BottomNav, DashboardDrawer, MarketOverview } from '../components/LayoutChrome';
import { isKycVerified } from '../components/KycGate';
import SpendingAnalysisChart from '../components/SpendingAnalysisChart';
import { Transaction } from '../types';

const ACTION_ICON_NAMES: Record<string, RealisticIconName> = {
  p2p: 'p2p',
  send: 'send',
  receive: 'receive',
  cards: 'card',
  vaults: 'vault',
  statement: 'statement',
  loan: 'loan',
  invest: 'invest',
  swap_cash: 'swap_cash',
  buy: 'buy_crypto',
  sell: 'swap_crypto',
  support: 'support',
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
    let mounted = true;
    api
      .getTransactions()
      .then((txs) => {
        if (mounted) setTransactions(Array.isArray(txs) ? txs : []);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [balances]);

  const safeBalances = useMemo(() => (Array.isArray(balances) ? balances : []), [balances]);
  const safeTransactions = useMemo(
    () => (Array.isArray(transactions) ? transactions : []),
    [transactions]
  );
  const safeNotifications = useMemo(
    () => (Array.isArray(notifications) ? notifications : []),
    [notifications]
  );

  const unreadCount = safeNotifications.filter((n) => !n.read).length;
  const localCurrency = getLocalCurrency(user?.country);

  const cashBalanceUsd = useMemo(
    () =>
      FIAT_CURRENCIES.reduce((sum, cur) => {
        const bal = safeBalances.find((b) => b.coin.toUpperCase() === cur.symbol)?.balance || 0;
        return sum + bal * (FIAT_USD_VALUES[cur.symbol] || 1);
      }, 0),
    [safeBalances]
  );

  const { cryptoBalanceUsd, crypto24hPnl } = useMemo(() => {
    let total = 0;
    let pnl = 0;
    UNIQUE_CRYPTO_SYMBOLS.forEach((sym) => {
      const bal = safeBalances.find((b) => b.coin.toUpperCase() === sym)?.balance || 0;
      const rate = coinRates[sym] || 0;
      const chg = coinChanges[sym] || 0;
      const val = bal * rate;
      total += val;
      pnl += val * (chg / 100);
    });
    return { cryptoBalanceUsd: total, crypto24hPnl: pnl };
  }, [safeBalances, coinRates, coinChanges]);

  const investments = useMemo(
    () => safeTransactions.filter((t) => t.type === 'investment'),
    [safeTransactions]
  );

  const { investTotalUsd, investReturnsUsd } = useMemo(() => {
    let principal = 0;
    let returns = 0;
    investments.forEach((inv) => {
      let meta: { principalReturned?: boolean } = {};
      try {
        meta = JSON.parse(inv.admin_note || '{}');
      } catch {}
      const isFiat = FIAT_CURRENCIES.some((f) => f.symbol === inv.coin.toUpperCase());
      const unitUsd = isFiat ? FIAT_USD_VALUES[inv.coin.toUpperCase()] || 1 : coinRates[inv.coin.toUpperCase()] || 1;
      // Only count locked (unmatured) principal so returned funds are never double-counted
      if (!meta.principalReturned) {
        principal += (inv.amount || 0) * unitUsd;
      }
      const earned = generateInvestmentReturns(inv).reduce((s, r) => s + r.amount, 0);
      returns += earned * unitUsd;
    });
    return { investTotalUsd: principal, investReturnsUsd: returns };
  }, [investments, coinRates]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshBalances();
    const txs = await api.getTransactions().catch(() => []);
    setTransactions(Array.isArray(txs) ? txs : []);
    setTimeout(() => setRefreshing(false), 400);
  };

  const selectTabAndScroll = (next: 'menu' | 'cash' | 'crypto' | 'investments') => {
    setTab(next);
    tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const totalBalanceUsd = cashBalanceUsd + cryptoBalanceUsd + investTotalUsd;
  const totalChangeUsd = crypto24hPnl + investReturnsUsd;
  const totalChangePct = totalBalanceUsd > 0 ? (totalChangeUsd / totalBalanceUsd) * 100 : 0;

  return (
    <div className="relative min-h-screen pb-24 bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Atmospheric Layered Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <div className="absolute -top-36 left-1/2 -translate-x-1/2 w-[900px] h-[440px] rounded-full bg-blue-500/10 dark:bg-blue-600/20 blur-3xl" />
        <div className="absolute top-1/3 -right-32 w-[420px] h-[420px] rounded-full bg-indigo-400/10 dark:bg-indigo-600/12 blur-3xl" />
        <div className="absolute bottom-0 -left-24 w-[380px] h-[380px] rounded-full bg-sky-400/10 dark:bg-blue-900/15 blur-3xl" />
      </div>

      {/* Header */}
      <div className="sticky top-0 z-40 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-3 flex items-center justify-between">
        <button
          onClick={() => setDrawerOpen(true)}
          className="w-10 h-10 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <BrandLogo light={isDark} />

        <button
          onClick={() => navigate('/notifications')}
          className="relative w-10 h-10 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          aria-label="Notifications"
        >
          <Bell size={19} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center border-2 border-white dark:border-[#0B1224] font-bold">
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* Greeting & Refresh Control */}
      <div className="relative z-10 max-w-4xl mx-auto">
        <div className="px-4 pt-5 pb-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className="flex items-center gap-3 min-w-0 text-left group"
            aria-label="Open profile"
          >
            <UserAvatar
              gender={user?.gender}
              name={user?.name}
              size={44}
              rounded="2xl"
              className="ring-2 ring-white dark:ring-slate-800 group-hover:ring-blue-500/60 transition-all"
            />
            <div className="min-w-0">
              <p className="text-base font-semibold text-slate-800 dark:text-white truncate">
                Hi, {user?.name?.split(' ')[0] || user?.firstname || 'Client'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tracking-wider mt-0.5 truncate">
                Acct No: {user?.account_number || user?.uuid || '—'}
              </p>
            </div>
          </button>

          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="w-9 h-9 rounded-full bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-white shadow-sm shrink-0"
            title="Refresh balances"
            aria-label="Refresh balances"
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin text-blue-600' : ''} />
          </button>
        </div>

        {!isKycVerified(user) && (
          <div className="px-4 pb-3">
            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/80 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs">
                <p className="font-semibold text-amber-900 dark:text-amber-200">
                  {user?.kyc_status === 'pending'
                    ? 'Identity Verification (KYC) Under Review'
                    : 'Verify Identity (KYC) to Unlock Deposits & Withdrawals'}
                </p>
                <p className="text-amber-800/90 dark:text-amber-300/90 mt-0.5">
                  {user?.kyc_status === 'pending'
                    ? 'Deposits and withdrawals remain restricted until our compliance team approves your KYC submission.'
                    : 'Complete KYC verification before funding your account or requesting a withdrawal.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/kyc')}
                className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold whitespace-nowrap shrink-0"
              >
                {user?.kyc_status === 'pending' ? 'View KYC Status' : 'Verify KYC Now'}
              </button>
            </div>
          </div>
        )}

        {/* Unified Portfolio Balance Card */}
        <div className="px-4 pb-4 space-y-3.5">
          <div className="relative overflow-hidden rounded-3xl p-5 sm:p-6 text-white shadow-2xl shadow-blue-950/25 border border-blue-400/20 bg-gradient-to-br from-[#1C3D8F] via-[#102359] to-[#09122E]">
            {/* Layered Organic Wave Backdrop */}
            <svg
              aria-hidden="true"
              viewBox="0 0 640 320"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
            >
              <defs>
                <radialGradient id="bal-glow-tl" cx="15%" cy="15%" r="60%">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="bal-wave-a" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#0F172A" stopOpacity="0.05" />
                </linearGradient>
                <linearGradient id="bal-wave-b" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#1E3A8A" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <rect width="640" height="320" fill="url(#bal-glow-tl)" />
              <path
                d="M 280 320 C 330 220 430 165 640 140 L 640 320 Z"
                fill="url(#bal-wave-a)"
              />
              <path
                d="M 350 320 C 420 245 510 210 640 195 L 640 320 Z"
                fill="url(#bal-wave-b)"
              />
              <path
                d="M 0 190 C 120 155 210 220 340 175 C 455 135 535 65 640 45 L 640 0 L 0 0 Z"
                fill="url(#bal-wave-b)"
                opacity="0.45"
              />
            </svg>

            <div className="relative z-10">
              {/* Top Section: Wallet Icon + Total Balance + Eye Toggle */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                  {/* Blue Wallet Icon */}
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0 shadow-inner">
                    <svg width="42" height="42" viewBox="0 0 44 44" fill="none" aria-hidden="true">
                      <defs>
                        <linearGradient id="dash-wlt-top" x1="10" y1="6" x2="36" y2="16" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#38BDF8" />
                          <stop offset="100%" stopColor="#2563EB" />
                        </linearGradient>
                        <linearGradient id="dash-wlt-body" x1="6" y1="12" x2="38" y2="36" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#60A5FA" />
                          <stop offset="55%" stopColor="#3B82F6" />
                          <stop offset="100%" stopColor="#1D4ED8" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M10 13.5L29.5 7.5C31.3 6.95 33.2 8.05 33.6 9.9L34.5 14H10V13.5Z"
                        fill="url(#dash-wlt-top)"
                      />
                      <rect x="6" y="13" width="30" height="23" rx="6" fill="url(#dash-wlt-body)" />
                      <rect x="25" y="20" width="13" height="9" rx="4.5" fill="#1E40AF" stroke="#93C5FD" strokeOpacity="0.4" />
                      <circle cx="29.5" cy="24.5" r="2" fill="#E0F2FE" />
                    </svg>
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-xs sm:text-sm font-medium text-slate-300">Total Balance</span>
                      {localCurrency.code !== 'USD' && (
                        <span className="text-[11px] font-mono text-blue-200/80">
                          · {hideBalances ? `${localCurrency.code} ••••` : `${localCurrency.code} ${formatMoney(totalBalanceUsd * localCurrency.rate)}`}
                        </span>
                      )}
                    </div>
                    <p className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums tracking-tight text-white mt-0.5 truncate">
                      {hideBalances ? '••••••••' : `$${formatMoney(totalBalanceUsd)}`}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-xs sm:text-sm font-mono tabular-nums">
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          totalChangeUsd >= 0 ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {totalChangeUsd >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                        {hideBalances
                          ? '•••%'
                          : `${totalChangePct >= 0 ? '+' : ''}${totalChangePct.toFixed(2)}%`}
                      </span>
                      <span className="text-white/25" aria-hidden="true">|</span>
                      <span className="text-slate-300 font-medium truncate">
                        {hideBalances
                          ? '••••'
                          : `${totalChangeUsd >= 0 ? '+' : '-'}$${formatMoney(Math.abs(totalChangeUsd))}`}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setHideBalances((v) => !v)}
                  className="w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/10 flex items-center justify-center text-slate-200 transition-colors shrink-0"
                  title={hideBalances ? 'Show balances' : 'Hide balances'}
                  aria-label={hideBalances ? 'Show balances' : 'Hide balances'}
                >
                  {hideBalances ? <Eye size={17} /> : <EyeOff size={17} />}
                </button>
              </div>

              {/* Sub-Balance Columns Inside Unified Card */}
              <div className="grid grid-cols-3 divide-x divide-white/10 mt-6 pt-1">
                <button
                  type="button"
                  onClick={() => selectTabAndScroll('cash')}
                  className={`min-w-0 text-left rounded-l-xl px-2 sm:px-3 py-1.5 transition-colors hover:bg-white/[0.07] first:pl-1 ${
                    tab === 'cash' ? 'bg-white/[0.08]' : ''
                  }`}
                >
                  <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 mb-1.5">
                    <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#1666F2] text-white flex items-center justify-center shrink-0 shadow-sm">
                      <Landmark size={15} />
                    </span>
                    <span className="text-[11px] sm:text-xs font-medium text-slate-300 truncate">
                      Mobile Bank
                    </span>
                  </div>
                  <p className="text-sm sm:text-xl font-bold font-mono tabular-nums text-white truncate">
                    {hideBalances ? '••••••' : `$${formatMoney(cashBalanceUsd)}`}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => selectTabAndScroll('crypto')}
                  className={`min-w-0 text-left px-2 sm:px-3 py-1.5 transition-colors hover:bg-white/[0.07] ${
                    tab === 'crypto' ? 'bg-white/[0.08]' : ''
                  }`}
                >
                  <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 mb-1.5">
                    <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0 overflow-hidden">
                      <CoinIcon symbol="BTC" size={30} />
                    </span>
                    <span className="text-[11px] sm:text-xs font-medium text-slate-300 truncate">
                      Crypto
                    </span>
                  </div>
                  <p className="text-sm sm:text-xl font-bold font-mono tabular-nums text-white truncate">
                    {hideBalances ? '••••••' : `$${formatMoney(cryptoBalanceUsd)}`}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => selectTabAndScroll('investments')}
                  className={`min-w-0 text-left rounded-r-xl px-2 sm:px-3 py-1.5 transition-colors hover:bg-white/[0.07] last:pr-1 ${
                    tab === 'investments' ? 'bg-white/[0.08]' : ''
                  }`}
                >
                  <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 mb-1.5">
                    <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#6D4AFF] text-white flex items-center justify-center shrink-0 shadow-sm">
                      <TrendingUp size={15} />
                    </span>
                    <span className="text-[11px] sm:text-xs font-medium text-slate-300 truncate">
                      Investment
                    </span>
                  </div>
                  <p className="text-sm sm:text-xl font-bold font-mono tabular-nums text-white truncate">
                    {hideBalances ? '••••••' : `$${formatMoney(investTotalUsd)}`}
                  </p>
                </button>
              </div>

              {/* View Details Footer Bar */}
              <button
                type="button"
                onClick={() => selectTabAndScroll(tab === 'menu' ? 'cash' : tab)}
                className="w-full mt-5 px-4 py-3 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.09] transition-colors flex items-center justify-between text-xs sm:text-sm font-medium text-slate-200"
              >
                <span>View Details</span>
                <ChevronRight size={16} className="text-slate-300 shrink-0" />
              </button>
            </div>
          </div>

          {/* 4-Tile Primary Action Dock */}
          <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setShowSendChoice(true)}
              className="h-full min-h-[76px] rounded-2xl bg-[#0F172A] dark:bg-[#111936] hover:bg-[#172342] dark:hover:bg-[#19254D] border border-slate-800/70 dark:border-blue-900/40 text-white px-2 py-3 flex flex-col items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <Send size={20} className="text-slate-100 shrink-0" />
              <span className="text-xs font-medium whitespace-nowrap">Withdraw</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/swap')}
              className="h-full min-h-[76px] rounded-2xl bg-[#0F172A] dark:bg-[#111936] hover:bg-[#172342] dark:hover:bg-[#19254D] border border-slate-800/70 dark:border-blue-900/40 text-white px-2 py-3 flex flex-col items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <ArrowLeftRight size={20} className="text-slate-100 shrink-0" />
              <span className="text-xs font-medium whitespace-nowrap">Swap</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/invest')}
              className="h-full min-h-[76px] rounded-2xl bg-[#0F172A] dark:bg-[#111936] hover:bg-[#172342] dark:hover:bg-[#19254D] border border-slate-800/70 dark:border-blue-900/40 text-white px-2 py-3 flex flex-col items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <BarChart3 size={20} className="text-slate-100 shrink-0" />
              <span className="text-xs font-medium whitespace-nowrap">Invest</span>
            </button>
            <button
              type="button"
              onClick={() => setShowDepositChoice(true)}
              className="h-full min-h-[76px] rounded-2xl bg-[#0F172A] dark:bg-[#111936] hover:bg-[#172342] dark:hover:bg-[#19254D] border border-slate-800/70 dark:border-blue-900/40 text-white px-2 py-3 flex flex-col items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <PlusCircle size={20} className="text-slate-100 shrink-0" />
              <span className="text-xs font-medium whitespace-nowrap">Top Up</span>
            </button>
          </div>
        </div>

        {/* Segmented Tab Switcher */}
        <div ref={tabsRef} className="px-4 mb-4 scroll-mt-20">
          <div className="bg-slate-200/80 dark:bg-[#0D1528]/90 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-1.5 flex gap-1 max-w-md mx-auto shadow-sm">
            {(['menu', 'cash', 'crypto', 'investments'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 py-2 px-3 rounded-xl font-semibold text-xs sm:text-sm capitalize transition-all whitespace-nowrap ${
                  tab === t
                    ? 'bg-white dark:bg-[#162342] text-slate-900 dark:text-white shadow-sm'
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
              <div className="grid grid-cols-4 gap-3 sm:gap-4 py-4">
                {QUICK_ACTIONS.map((action) => {
                  const iconName = ACTION_ICON_NAMES[action.id] || 'bank';
                  const isPrimary = action.id === 'p2p';
                  return (
                    <button
                      key={action.id}
                      onClick={() => {
                        if (action.id === 'receive') setShowDepositChoice(true);
                        else if (action.id === 'send') setShowSendChoice(true);
                        else navigate(action.path);
                      }}
                      className="flex flex-col items-center justify-start h-full gap-2 group"
                    >
                      <div
                        className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center transition-all shrink-0 group-hover:-translate-y-0.5 ${
                          isPrimary
                            ? 'bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-[#162B5C] dark:to-[#0F1B3D] border-2 border-blue-500/45 shadow-[0_8px_18px_-8px_rgba(37,99,235,0.45)] group-hover:border-blue-400'
                            : 'bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm border border-slate-200/90 dark:border-slate-800/80 shadow-[0_6px_18px_-8px_rgba(15,23,42,0.14)] group-hover:border-blue-500/60'
                        }`}
                      >
                        <RealisticActionIcon name={iconName} size={30} />
                      </div>
                      <span className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 font-medium text-center leading-tight">
                        {action.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <SpendingAnalysisChart
                transactions={safeTransactions}
                coinRates={coinRates}
                hideBalances={hideBalances}
              />

              <MarketOverview coinRates={coinRates} coinChanges={coinChanges} />

              <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between">
                  <h3 className="font-semibold text-slate-800 dark:text-white text-sm">Recent Activity</h3>
                  <button
                    onClick={() => navigate('/transactions')}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    View All
                  </button>
                </div>
                {safeTransactions.length === 0 ? (
                  <p className="text-center text-slate-400 text-sm py-8">No transactions yet</p>
                ) : (
                  <div className="divide-y divide-slate-100/90 dark:divide-slate-800/80">
                    {safeTransactions.slice(0, 5).map((tx) => (
                      <button
                        key={tx.id}
                        onClick={() => viewTransactionDetails(tx)}
                        className="w-full px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors text-left"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-slate-800 dark:text-slate-100 capitalize truncate">
                            {tx.type.replace(/_/g, ' ')} · {tx.coin}
                          </p>
                          <p className="text-xs text-slate-400 truncate">{new Date(tx.created_at).toLocaleString()}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-semibold text-sm font-mono tabular-nums text-slate-900 dark:text-white">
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
              <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-2xl p-3 border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] flex items-center gap-2">
                <button
                  onClick={() => navigate('/deposit-cash')}
                  className="flex-1 min-h-[42px] py-2.5 px-3 bg-gradient-to-r from-[#16347D] to-[#1D4ED8] hover:brightness-110 text-white rounded-xl font-medium text-xs flex items-center justify-center gap-1.5 whitespace-nowrap shadow-sm"
                >
                  <ArrowDownToLine size={15} />
                  <span>Deposit Cash</span>
                </button>
                <button
                  onClick={() => navigate('/send-cash')}
                  className="flex-1 min-h-[42px] py-2.5 px-3 bg-slate-100 dark:bg-slate-800/90 hover:bg-slate-200/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl font-medium text-xs flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <ArrowUpFromLine size={15} />
                  <span>Withdraw Cash</span>
                </button>
                <button
                  onClick={() => navigate('/swap-cash')}
                  className="min-h-[42px] py-2.5 px-3 bg-slate-100 dark:bg-slate-800/90 hover:bg-slate-200/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl font-medium text-xs flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <ArrowLeftRight size={15} />
                  <span className="hidden sm:inline">Swap</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {FIAT_CURRENCIES.map((cur) => {
                  const bal = balances.find((b) => b.coin.toUpperCase() === cur.symbol)?.balance || 0;
                  const usdEq = bal * cur.usdValue;
                  return (
                    <div
                      key={cur.symbol}
                      className="w-full bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-2xl px-4 py-3.5 flex items-center justify-between border border-slate-200/90 dark:border-slate-800/80 shadow-[0_6px_20px_-12px_rgba(15,23,42,0.12)]"
                    >
                      <div className="flex items-center gap-3">
                        <FlagIcon currency={cur.symbol} size={36} />
                        <div>
                          <p className="font-semibold text-sm text-slate-900 dark:text-white">{cur.symbol}</p>
                          <p className="text-xs text-slate-400">{cur.name}</p>
                        </div>
                      </div>
                      <div className="text-right font-mono tabular-nums">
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
              <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-2xl p-3 border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] flex items-center gap-2">
                <button
                  onClick={() => navigate('/deposit')}
                  className="flex-1 min-h-[42px] py-2.5 px-3 bg-gradient-to-r from-[#16347D] to-[#1D4ED8] hover:brightness-110 text-white rounded-xl font-medium text-xs flex items-center justify-center gap-1.5 whitespace-nowrap shadow-sm"
                >
                  <ArrowDownToLine size={15} />
                  <span>Deposit Crypto</span>
                </button>
                <button
                  onClick={() => navigate('/send-crypto')}
                  className="flex-1 min-h-[42px] py-2.5 px-3 bg-slate-100 dark:bg-slate-800/90 hover:bg-slate-200/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl font-medium text-xs flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <ArrowUpFromLine size={15} />
                  <span>Withdraw Crypto</span>
                </button>
                <button
                  onClick={() => navigate('/swap')}
                  className="min-h-[42px] py-2.5 px-3 bg-slate-100 dark:bg-slate-800/90 hover:bg-slate-200/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl font-medium text-xs flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <ArrowLeftRight size={15} />
                  <span className="hidden sm:inline">Swap</span>
                </button>
              </div>

              <div className="space-y-2.5">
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
                      className="w-full bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-2xl px-4 py-3.5 flex items-center justify-between hover:border-blue-500/60 transition-all border border-slate-200/90 dark:border-slate-800/80 shadow-[0_6px_20px_-12px_rgba(15,23,42,0.12)] text-left"
                    >
                      <div className="flex items-center gap-3">
                        <CoinIcon symbol={sym} size={36} />
                        <div>
                          <p className="font-semibold text-sm text-slate-900 dark:text-white">{sym}</p>
                          <p className="text-xs text-slate-400">{coinMeta?.name}</p>
                          {rate > 0 && (
                            <p className="text-xs text-slate-500 font-mono tabular-nums">
                              ${rate.toLocaleString()}{' '}
                              <span className={chg >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}>
                                {chg >= 0 ? '+' : ''}
                                {chg.toFixed(2)}%
                              </span>
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="text-right font-mono tabular-nums">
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
                  className="text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white/95 dark:bg-[#0D1528]/95 px-3 py-1.5 rounded-xl border border-slate-200/90 dark:border-slate-800/80 shadow-sm hover:border-blue-500/60 transition-colors"
                >
                  + New Investment
                </button>
              </div>

              {investments.length === 0 ? (
                <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl p-8 border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] text-center">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center mx-auto mb-3 text-blue-600 dark:text-blue-400">
                    <TrendingUp size={24} />
                  </div>
                  <h4 className="font-bold text-slate-800 dark:text-white text-base mb-1">No Investments Yet</h4>
                  <p className="text-slate-500 text-xs max-w-xs mx-auto mb-4">
                    Grow your assets with fixed-return cash and crypto plans.
                  </p>
                  <button
                    onClick={() => navigate('/invest')}
                    className="px-5 py-2.5 bg-gradient-to-r from-[#16347D] to-[#1D4ED8] text-white rounded-xl text-xs font-semibold shadow-sm"
                  >
                    Explore Plans
                  </button>
                </div>
              ) : (
                investments.map((inv) => {
                  let meta: { planName?: string; rate?: string; period?: string; duration?: string; principalReturned?: boolean } = {};
                  try {
                    meta = JSON.parse(inv.admin_note || '{}');
                  } catch {}
                  const earned = generateInvestmentReturns(inv).reduce((s, r) => s + r.amount, 0);
                  const days = parseDurationDays(meta.duration);
                  const elapsed = Math.floor((Date.now() - new Date(inv.created_at).getTime()) / 86400000);
                  const active = !meta.principalReturned && elapsed < days && inv.status !== 'failed';
                  return (
                    <button
                      key={inv.id}
                      onClick={() => navigate('/invest/my')}
                      className="w-full bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-2xl p-4 flex items-center justify-between border border-slate-200/90 dark:border-slate-800/80 shadow-[0_6px_20px_-12px_rgba(15,23,42,0.12)] hover:border-blue-500/60 transition-all text-left"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm text-slate-900 dark:text-white">{meta.planName || 'Plan'}</p>
                          <span
                            className={`text-[11px] font-semibold ${
                              active ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                            }`}
                          >
                            · {active ? 'Active' : meta.principalReturned ? 'Matured' : 'Completed'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {meta.rate ? `${meta.rate}% ${meta.period || ''}` : `${inv.coin} Plan`}
                        </p>
                      </div>
                      <div className="text-right font-mono tabular-nums">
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
