import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  Banknote,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Crown,
  Download,
  FileText,
  Headphones,
  Home,
  Lock,
  LogOut,
  Moon,
  PiggyBank,
  Receipt,
  Settings,
  ShieldCheck,
  Sun,
  TrendingDown,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { CRYPTO_COINS, FIAT_CURRENCIES, FIAT_USD_VALUES, formatMoney } from '../data/constants';
import { BrandLogo, CoinIcon, FlagIcon, UserAvatar } from './BrandAssets';

export function LoadingSpinner({ fullScreen = false }: { fullScreen?: boolean }) {
  return (
    <div className={fullScreen ? 'min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950' : 'flex items-center justify-center p-4'}>
      <div className="relative">
        <div className="w-12 h-12 border-4 border-blue-600/30 rounded-full" />
        <div className="w-12 h-12 border-4 border-blue-600 rounded-full border-t-transparent animate-spin absolute top-0 left-0" />
      </div>
    </div>
  );
}

const NAV_ITEMS = [
  { icon: Home, label: 'Home', path: '/dashboard' },
  { icon: Download, label: 'Deposit', path: '/deposit' },
  { icon: ArrowLeftRight, label: 'Swap', path: '/swap' },
  { icon: User, label: 'Me', path: '/settings' },
];

export function BottomNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { setShowDepositChoice } = useApp();

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-[#0B1224]/90 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800/80 px-6 py-2 z-30 transition-colors">
      <div className="flex justify-between items-center max-w-md mx-auto">
        {NAV_ITEMS.map(({ icon: Icon, label, path }) => {
          const isActive = pathname === path || (path !== '/dashboard' && pathname.startsWith(path));
          return (
            <button
              key={path}
              onClick={() => (path === '/deposit' ? setShowDepositChoice(true) : navigate(path))}
              className={`flex flex-col items-center gap-1 px-3 py-1 transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300'
              }`}
            >
              <Icon size={22} />
              <span className="text-xs font-medium">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const FIAT_PER_USD: Record<string, number> = {
  CAD: 1.37,
  GBP: 0.77,
  EUR: 0.92,
  KWD: 0.31,
  IRR: 42000,
  JPY: 153.8,
  CNY: 7.24,
  PKR: 278.5,
  AED: 3.67,
  AUD: 1.53,
  CHF: 0.87,
};

export function MarketOverview({
  coinRates,
  coinChanges,
}: {
  coinRates: Record<string, number>;
  coinChanges: Record<string, number>;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const items = [
    ...CRYPTO_COINS.map((c) => ({
      type: 'crypto' as const,
      symbol: c.symbol,
      name: c.name,
      network: c.network,
      rate: coinRates[c.symbol] || 0,
      change: coinChanges[c.symbol] || 0,
    })),
    ...FIAT_CURRENCIES.map((f) => ({
      type: 'fiat' as const,
      symbol: f.symbol,
      name: f.name,
      network: null,
      rate: FIAT_USD_VALUES[f.symbol] || 1,
      change: 0,
    })),
  ];

  useEffect(() => {
    let rafId: number;
    let pos = 0;
    const step = () => {
      if (scrollRef.current) {
        const max = scrollRef.current.scrollWidth - scrollRef.current.clientWidth;
        if (max > 0) {
          pos += 0.7;
          if (pos >= max) pos = 0;
          scrollRef.current.scrollLeft = pos;
        }
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="space-y-4">
      <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between">
          <h3 className="font-semibold text-sm text-slate-800 dark:text-white">Market Overview</h3>
          <span className="text-[11px] font-medium text-slate-400">Live Spot Feed</span>
        </div>
        <div ref={scrollRef} className="flex gap-3 overflow-x-auto px-4 py-4 scrollbar-hide">
          {items.map((item, idx) => (
            <div
              key={`${item.type}-${item.symbol}-${item.network || idx}`}
              className="relative overflow-hidden flex-shrink-0 w-48 rounded-2xl p-3.5 bg-gradient-to-br from-white via-slate-50/90 to-blue-50/40 dark:from-[#131F3A] dark:via-[#0F1930] dark:to-[#0A1124] border border-slate-200/90 dark:border-slate-700/60 shadow-[0_4px_14px_-6px_rgba(15,23,42,0.12)] hover:border-blue-400/60 transition-all"
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/30 to-transparent" />
              <div className="flex items-center gap-2.5 mb-2.5">
                {item.type === 'crypto' ? <CoinIcon symbol={item.symbol} size={32} /> : <FlagIcon currency={item.symbol} size={32} />}
                <div className="min-w-0">
                  <p className="font-semibold text-xs text-slate-800 dark:text-slate-100">{item.symbol}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {item.network ? `${item.name} (${item.network})` : item.name}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                    ${item.rate > 0 ? (item.rate < 0.01 ? item.rate.toFixed(4) : formatMoney(item.rate)) : '0.00'}
                  </p>
                  {item.type === 'crypto' && (
                    <div
                      className={`flex items-center gap-1 text-[10px] font-semibold font-mono tabular-nums ${
                        item.change >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'
                      }`}
                    >
                      {item.change >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                      <span>
                        {item.change >= 0 ? '+' : ''}
                        {item.change.toFixed(2)}%
                      </span>
                    </div>
                  )}
                </div>
                {item.type === 'fiat' && (
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">vs USD</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between">
          <h3 className="font-semibold text-sm text-slate-800 dark:text-white">Our Rates</h3>
          <span className="text-[11px] font-medium text-slate-400">FX Reference</span>
        </div>
        <div className="divide-y divide-slate-100/90 dark:divide-slate-800/80">
          {FIAT_CURRENCIES.filter((f) => f.symbol !== 'USD').map((f) => {
            const perUsd = FIAT_PER_USD[f.symbol] || 1;
            return (
              <div
                key={f.symbol}
                className="px-5 py-3 flex items-center justify-between hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FlagIcon currency={f.symbol} size={32} />
                  <div>
                    <p className="font-medium text-sm text-slate-800 dark:text-slate-200">{f.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{f.symbol}</p>
                  </div>
                </div>
                <p className="font-semibold text-sm text-slate-900 dark:text-white font-mono tabular-nums">
                  $1 USD = {perUsd.toLocaleString()} {f.symbol}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function DashboardDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { user, logout, setShowDepositChoice, setShowSendChoice } = useApp();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [expanded, setExpanded] = useState<string | null>(null);

  if (!isOpen) return null;

  const go = (path: string) => {
    onClose();
    navigate(path);
  };

  const toggleGroup = (key: string) => setExpanded((prev) => (prev === key ? null : key));

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div className="relative w-72 sm:w-80 max-w-[85vw] bg-white dark:bg-[#0D1528] h-full flex flex-col shadow-2xl z-10 text-slate-900 dark:text-slate-100 border-r border-slate-200/80 dark:border-slate-800/80">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <button onClick={() => go('/dashboard')} className="text-left">
            <BrandLogo light={isDark} />
          </button>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white flex items-center justify-center"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <UserAvatar gender={user?.gender} name={user?.name} size={42} rounded="xl" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user?.name || 'Account'}</p>
                {user?.isAdmin && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-900 dark:bg-blue-600 text-white uppercase">
                    Admin
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate">
                Acct: {user?.account_number || user?.uuid || '—'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1 no-scrollbar">
          <button
            onClick={() => go('/dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-colors ${
              pathname === '/dashboard' ? 'bg-slate-900 text-white dark:bg-blue-600' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Home size={18} />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => {
              onClose();
              setShowDepositChoice(true);
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Download size={18} />
            <span>Deposit Funds</span>
          </button>

          <button
            onClick={() => {
              onClose();
              setShowSendChoice(true);
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeftRight size={18} />
            <span>Withdraw &amp; Transfer</span>
          </button>

          <div>
            <button
              onClick={() => toggleGroup('invest')}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <span className="flex items-center gap-3">
                <TrendingUp size={18} />
                <span>Investments</span>
              </span>
              {expanded === 'invest' ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>
            {expanded === 'invest' && (
              <div className="ml-8 mt-1 space-y-1 border-l border-slate-200 dark:border-slate-700 pl-3">
                <button onClick={() => go('/invest')} className="w-full text-left py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium">
                  Investment Hub
                </button>
                <button onClick={() => go('/invest/cash')} className="w-full text-left py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium">
                  Invest Cash
                </button>
                <button onClick={() => go('/invest/crypto')} className="w-full text-left py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium">
                  Invest Crypto
                </button>
                <button onClick={() => go('/invest/my')} className="w-full text-left py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium">
                  My Investments
                </button>
              </div>
            )}
          </div>

          <div>
            <button
              onClick={() => toggleGroup('loan')}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <span className="flex items-center gap-3">
                <Banknote size={18} />
                <span>Credit & Loans</span>
              </span>
              {expanded === 'loan' ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>
            {expanded === 'loan' && (
              <div className="ml-8 mt-1 space-y-1 border-l border-slate-200 dark:border-slate-700 pl-3">
                <button onClick={() => go('/loan/take')} className="w-full text-left py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium">
                  Apply For Loan
                </button>
                <button onClick={() => go('/loan/status')} className="w-full text-left py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium">
                  Loan Applications Status
                </button>
              </div>
            )}
          </div>

          <button
            onClick={() => go('/card')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-colors ${
              pathname === '/card' ? 'bg-slate-900 text-white dark:bg-blue-600' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <CreditCard size={18} />
            <span>Cards</span>
          </button>

          <button
            onClick={() => go('/transactions')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-colors ${
              pathname === '/transactions' ? 'bg-slate-900 text-white dark:bg-blue-600' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Receipt size={18} />
            <span>Transactions</span>
          </button>

          <button
            onClick={() => go('/vaults')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-colors ${
              pathname === '/vaults' ? 'bg-slate-900 text-white dark:bg-blue-600' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <PiggyBank size={18} />
            <span>Savings Vaults</span>
          </button>

          <button
            onClick={() => go('/statements')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-colors ${
              pathname === '/statements' ? 'bg-slate-900 text-white dark:bg-blue-600' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <FileText size={18} />
            <span>Account Statement</span>
          </button>

          <div className="pt-3 pb-1 border-t border-slate-100 dark:border-slate-800 my-2">
            <span className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Account & Security
            </span>
          </div>

          <button
            onClick={() => go('/settings')}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Settings size={17} />
            <span>Settings</span>
          </button>

          <button
            onClick={() => go('/kyc')}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ShieldCheck size={17} />
            <span>Verification (KYC)</span>
          </button>

          <button
            onClick={() => go('/support')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
              pathname === '/support'
                ? 'bg-slate-900 text-white dark:bg-blue-600'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Headphones size={17} />
            <span>Customer Support</span>
          </button>

          {user?.isAdmin && (
            <button
              onClick={() => go('/admin')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                pathname.startsWith('/admin')
                  ? 'bg-slate-900 text-white dark:bg-blue-600'
                  : 'text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <span className="flex items-center gap-3">
                <Crown size={17} />
                <span>Admin Console</span>
              </span>
              <ChevronRight size={15} />
            </button>
          )}
        </div>

        <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-1">
          <button
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
          >
            <span className="flex items-center gap-2.5">
              {isDark ? <Sun size={16} className="text-amber-500" /> : <Moon size={16} className="text-slate-600" />}
              <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
            </span>
            <span className="text-xs text-slate-400 font-mono uppercase">{isDark ? 'Dark' : 'Light'}</span>
          </button>
          <button
            onClick={() => {
              logout();
              onClose();
              navigate('/login');
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-colors"
          >
            <LogOut size={16} />
            <span>Log Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function PinModal({
  isOpen,
  title = 'Authorize Transaction',
  subtitle = 'Enter your 6-digit security PIN to confirm',
  loading = false,
  error = '',
  onConfirm,
  onClose,
}: {
  isOpen: boolean;
  title?: string;
  subtitle?: string;
  loading?: boolean;
  error?: string;
  onConfirm: (pin: string) => void;
  onClose: () => void;
}) {
  const [pin, setPin] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center bg-slate-950/65 backdrop-blur-sm p-0 sm:p-4" onClick={onClose}>
      <div
        className="w-full max-w-sm bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-slate-200/90 dark:border-slate-800/80"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Lock size={18} />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">{title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>

        {error && (
          <div className="mb-3 p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onConfirm(pin);
          }}
          className="space-y-4"
        >
          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="••••••"
            autoFocus
            className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-center text-2xl tracking-[0.5em] font-mono text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
            required
          />
          <p className="text-[11px] text-center text-slate-400">Authorized via 6-digit account security PIN</p>
          <button
            type="submit"
            disabled={loading || pin.length !== 6}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-semibold rounded-xl transition-colors"
          >
            {loading ? 'Authorizing...' : 'Confirm & Authorize'}
          </button>
        </form>
      </div>
    </div>
  );
}
