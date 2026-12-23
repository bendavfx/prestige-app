import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Calculator,
  CheckCircle2,
  Coins,
  PieChart,
  TrendingUp,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  CASH_INVEST_PLANS,
  CRYPTO_INVEST_PLANS,
  FIAT_CURRENCIES,
  UNIQUE_CRYPTO_SYMBOLS,
  formatBalanceShort,
  formatMoney,
  generateInvestmentReturns,
  parseDurationDays,
} from '../data/constants';
import { InvestmentPlan, Transaction } from '../types';
import { LoadingSpinner } from '../components/LayoutChrome';
import { AtmosphericBackdrop, CoinIcon, FlagIcon, SapphireWavePattern } from '../components/BrandAssets';

export function InvestPage() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 pb-24 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-20 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center gap-3">
        <button
          onClick={() => navigate('/dashboard')}
          className="w-9 h-9 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="font-bold text-lg text-slate-900 dark:text-white">Institutional Investments</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">Select a managed cash or digital asset yield tier</p>
        </div>
      </div>

      <div className="relative z-10 max-w-2xl mx-auto p-4 sm:p-6 space-y-5">
        <div className="relative overflow-hidden rounded-3xl p-6 text-white shadow-2xl shadow-blue-950/25 border border-blue-400/20 bg-gradient-to-br from-[#1C3D8F] via-[#102359] to-[#09122E]">
          <SapphireWavePattern />
          <div className="relative z-10">
            <p className="text-xs uppercase tracking-widest text-blue-300 font-semibold">Structured Wealth Management</p>
            <h2 className="text-2xl font-bold mt-1">Structured Cash & Crypto Portfolios</h2>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              Automated daily yield distributions with institutional treasury custody and instant maturity liquidity.
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <button
            onClick={() => navigate('/invest/cash')}
            className="h-full flex flex-col bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] rounded-3xl p-5 text-left hover:border-blue-500/70 transition-all group"
          >
            <div className="flex items-center justify-between mb-3 w-full">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center shrink-0">
                <Banknote size={22} />
              </div>
              <ArrowRight size={18} className="text-slate-400 group-hover:text-blue-600 shrink-0" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Invest Cash (Fiat)</h3>
            <p className="text-xs text-slate-500 mt-1">Earn 1.5%–2.2% daily or 10% maturity yields on USD, EUR, GBP & CAD.</p>
          </button>

          <button
            onClick={() => navigate('/invest/crypto')}
            className="h-full flex flex-col bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] rounded-3xl p-5 text-left hover:border-blue-500/70 transition-all group"
          >
            <div className="flex items-center justify-between mb-3 w-full">
              <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 flex items-center justify-center shrink-0">
                <Coins size={22} />
              </div>
              <ArrowRight size={18} className="text-slate-400 group-hover:text-blue-600 shrink-0" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Invest Crypto</h3>
            <p className="text-xs text-slate-500 mt-1">Deploy BTC, ETH, USDT, SOL & BNB into algorithmic staking vaults.</p>
          </button>

          <button
            onClick={() => navigate('/invest/my')}
            className="h-full flex flex-col bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] rounded-3xl p-5 text-left hover:border-blue-500/70 transition-all group"
          >
            <div className="flex items-center justify-between mb-3 w-full">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 flex items-center justify-center shrink-0">
                <PieChart size={22} />
              </div>
              <ArrowRight size={18} className="text-slate-400 group-hover:text-blue-600 shrink-0" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">My Active Portfolios</h3>
            <p className="text-xs text-slate-500 mt-1">Monitor accrued daily payouts, maturity progress, and historical yield.</p>
          </button>

          <button
            onClick={() => navigate('/calculate-profit')}
            className="h-full flex flex-col bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] rounded-3xl p-5 text-left hover:border-blue-500/70 transition-all group"
          >
            <div className="flex items-center justify-between mb-3 w-full">
              <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 flex items-center justify-center shrink-0">
                <Calculator size={22} />
              </div>
              <ArrowRight size={18} className="text-slate-400 group-hover:text-blue-600 shrink-0" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Profit Calculator</h3>
            <p className="text-xs text-slate-500 mt-1">Model projected ROI across all Security Finance institutional plans.</p>
          </button>
        </div>
      </div>
    </div>
  );
}

function InvestSubscribeFlow({
  mode,
  plans,
  currencies,
}: {
  mode: 'cash' | 'crypto';
  plans: InvestmentPlan[];
  currencies: string[];
}) {
  const navigate = useNavigate();
  const { balances, refreshBalances } = useApp();
  const [selectedCurrency, setSelectedCurrency] = useState(currencies[0]);
  const [selectedPlan, setSelectedPlan] = useState<InvestmentPlan | null>(null);
  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successRef, setSuccessRef] = useState<string | null>(null);

  const walletBal =
    balances.find((b) => b.coin.toUpperCase() === selectedCurrency.toUpperCase())?.balance || 0;

  const parsedAmount = parseFloat(amount) || 0;
  const estTotalProfit = selectedPlan
    ? selectedPlan.type === 'daily'
      ? parsedAmount * (selectedPlan.rate / 100) * selectedPlan.durationDays
      : parsedAmount * (selectedPlan.rate / 100)
    : 0;

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;
    if (parsedAmount <= 0 || parsedAmount > walletBal) {
      setError(`Insufficient ${selectedCurrency} balance.`);
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await api.invest({
        amount: parsedAmount,
        currency: selectedCurrency,
        planName: selectedPlan.name,
        rate: String(selectedPlan.rate),
        period: selectedPlan.period,
        duration: selectedPlan.duration,
      });
      await refreshBalances();
      setSuccessRef(res.reference);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Subscription failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 pb-24 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-20 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/invest')}
            className="w-9 h-9 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="font-bold text-lg text-slate-900 dark:text-white">
              {mode === 'cash' ? 'Invest Cash Plans' : 'Invest Crypto Plans'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Select wallet currency & investment tier</p>
          </div>
        </div>
        <button
          onClick={() => navigate('/invest/my')}
          className="px-3 py-1.5 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
        >
          My Plans
        </button>
      </div>

      <div className="relative z-10 max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
        {/* Wallet Selector Bar */}
        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {mode === 'cash' ? (
              <FlagIcon currency={selectedCurrency} size={36} />
            ) : (
              <CoinIcon symbol={selectedCurrency} size={36} />
            )}
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Active Funding Wallet</p>
              <p className="font-mono tabular-nums font-bold text-lg text-slate-900 dark:text-white truncate">
                {mode === 'cash' ? formatMoney(walletBal) : formatBalanceShort(walletBal)} {selectedCurrency}
              </p>
            </div>
          </div>

          <select
            value={selectedCurrency}
            onChange={(e) => setSelectedCurrency(e.target.value)}
            className="w-full sm:w-auto min-w-0 max-w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold"
          >
            {currencies.map((c) => {
              const bal = balances.find((b) => b.coin.toUpperCase() === c.toUpperCase())?.balance || 0;
              return (
                <option key={c} value={c}>
                  {c} ({mode === 'cash' ? formatMoney(bal) : formatBalanceShort(bal)})
                </option>
              );
            })}
          </select>
        </div>

        {/* Plans Grid */}
        <div className="grid sm:grid-cols-2 gap-4">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl p-5 border flex flex-col justify-between transition-all shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] ${
                plan.featured
                  ? 'border-blue-500/80 ring-1 ring-blue-500/25 shadow-blue-950/15'
                  : 'border-slate-200/90 dark:border-slate-800/80'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">{plan.name}</h3>
                  {plan.featured && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      Recommended
                    </span>
                  )}
                </div>
                <div className="mb-4">
                  <span className="text-3xl font-extrabold font-mono text-slate-900 dark:text-white">
                    {plan.rate}%
                  </span>
                  <span className="text-xs text-slate-500 ml-1.5">{plan.period}</span>
                </div>

                <div className="space-y-2 text-xs border-t border-slate-100 dark:border-slate-800 pt-3 mb-5">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Duration</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 text-right">{plan.duration}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Minimum</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 text-right">
                      {mode === 'cash' ? `$${plan.min.toLocaleString()}` : `${plan.min} ${selectedCurrency}`}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Maximum</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 text-right">
                      {mode === 'cash' ? `$${plan.max.toLocaleString()}` : `${plan.max} ${selectedCurrency}`}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Liquidity</span>
                    <span className="text-emerald-600 font-semibold text-right">{plan.withdrawal}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedPlan(plan);
                  setAmount(String(Math.min(walletBal, plan.min) || plan.min));
                  setError('');
                  setSuccessRef(null);
                }}
                className="w-full py-3 rounded-xl bg-slate-900 dark:bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
              >
                Allocate to {plan.name}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Allocation Modal */}
      {selectedPlan && (
        <div
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-slate-950/65 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setSelectedPlan(null)}
        >
          <div
            className="w-full max-w-md bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-slate-200/90 dark:border-slate-800/80"
            onClick={(e) => e.stopPropagation()}
          >
            {successRef ? (
              <div className="text-center py-4 space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 size={36} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Portfolio Activated</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Allocated {amount} {selectedCurrency} into {selectedPlan.name} ({successRef})
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedPlan(null);
                      navigate('/invest/my');
                    }}
                    className="flex-1 py-3 bg-slate-900 dark:bg-blue-600 text-white rounded-xl text-xs font-semibold"
                  >
                    View My Portfolios
                  </button>
                  <button
                    onClick={() => setSelectedPlan(null)}
                    className="flex-1 py-3 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white">{selectedPlan.name}</h3>
                    <p className="text-xs text-slate-500">
                      {selectedPlan.rate}% {selectedPlan.period} • {selectedPlan.duration}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedPlan(null)}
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

                <form onSubmit={handleSubscribe} className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-semibold text-slate-600 dark:text-slate-400">
                        Amount ({selectedCurrency})
                      </span>
                      <span className="tabular-nums text-slate-500">
                        Available: {mode === 'cash' ? formatMoney(walletBal) : formatBalanceShort(walletBal)}
                      </span>
                    </div>
                    <input
                      type="number"
                      step="any"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full min-w-0 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold tabular-nums text-lg"
                      required
                    />
                    <div className="grid grid-cols-4 gap-2 mt-2">
                      {[
                        { label: 'Min', val: selectedPlan.min },
                        { label: '25%', val: walletBal * 0.25 },
                        { label: '50%', val: walletBal * 0.5 },
                        { label: 'Max', val: walletBal },
                      ].map((q) => (
                        <button
                          key={q.label}
                          type="button"
                          onClick={() => setAmount(String(Number(q.val.toFixed(6))))}
                          className="py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                        >
                          {q.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-950 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Estimated Yield</span>
                      <span className="font-mono font-bold text-emerald-600">
                        +{mode === 'cash' ? formatMoney(estTotalProfit) : formatBalanceShort(estTotalProfit)} {selectedCurrency}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
                      <span className="font-bold">Projected Maturity Value</span>
                      <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                        {mode === 'cash'
                          ? formatMoney(parsedAmount + estTotalProfit)
                          : formatBalanceShort(parsedAmount + estTotalProfit)}{' '}
                        {selectedCurrency}
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-xl text-sm"
                  >
                    {submitting ? 'Confirming Allocation...' : 'Confirm & Activate Plan'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function InvestCashPage() {
  return (
    <InvestSubscribeFlow
      mode="cash"
      plans={CASH_INVEST_PLANS}
      currencies={FIAT_CURRENCIES.map((f) => f.symbol)}
    />
  );
}

export function InvestCryptoPage() {
  return (
    <InvestSubscribeFlow
      mode="crypto"
      plans={CRYPTO_INVEST_PLANS}
      currencies={UNIQUE_CRYPTO_SYMBOLS}
    />
  );
}

export function MyInvestmentsPage() {
  const navigate = useNavigate();
  const [investments, setInvestments] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getTransactions()
      .then((txs) => {
        const list = Array.isArray(txs) ? txs : [];
        setInvestments(list.filter((t) => t.type === 'investment'));
      })
      .catch(() => setInvestments([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="relative min-h-screen bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 pb-24 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-20 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/invest')}
            className="w-9 h-9 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="font-bold text-lg text-slate-900 dark:text-white">My Active Portfolios</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Tracked institutional positions & accrued yield</p>
          </div>
        </div>
        <button
          onClick={() => navigate('/invest/cash')}
          className="px-3.5 py-2 bg-gradient-to-r from-[#16347D] to-[#1D4ED8] text-white rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 shadow-sm"
        >
          New Position
        </button>
      </div>

      <div className="relative z-10 max-w-2xl mx-auto p-4 sm:p-6 space-y-4">
        {investments.length === 0 ? (
          <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] p-8 text-center space-y-3">
            <TrendingUp size={32} className="mx-auto text-blue-500" />
            <h2 className="font-bold text-base text-slate-900 dark:text-white">No Active Investments</h2>
            <p className="text-xs text-slate-500">Start allocating fiat or digital assets to earn daily institutional returns.</p>
            <button
              onClick={() => navigate('/invest')}
              className="px-5 py-2.5 bg-gradient-to-r from-[#16347D] to-[#1D4ED8] text-white rounded-xl text-xs font-semibold shadow-sm"
            >
              Browse Plans
            </button>
          </div>
        ) : (
          investments.map((tx) => {
            let meta: { planName?: string; rate?: string; period?: string; duration?: string; principalReturned?: boolean } = {};
            try {
              if (tx.admin_note) meta = JSON.parse(tx.admin_note);
            } catch {
              // ignore
            }
            const returns = generateInvestmentReturns(tx);
            const totalYield = returns.reduce((acc, r) => acc + r.amount, 0);
            const durationDays = parseDurationDays(meta.duration) || 7;
            const elapsed = Math.min(
              durationDays,
              Math.max(0, Math.floor((Date.now() - new Date(tx.created_at).getTime()) / 86400000))
            );
            const pct = meta.principalReturned ? 100 : Math.min(100, Math.round((elapsed / durationDays) * 100));
            const completed = Boolean(meta.principalReturned) || elapsed >= durationDays;

            return (
              <div
                key={tx.id}
                className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-base text-slate-900 dark:text-white truncate">
                      {meta.planName || 'Structured Yield Plan'}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 break-words">
                      {meta.rate || '1.5'}% {meta.period || 'Daily'} • {meta.duration || '7 Days'} • Ref {tx.reference}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-bold uppercase shrink-0 ${
                      completed ? 'text-emerald-600' : 'text-blue-600 dark:text-blue-400'
                    }`}
                  >
                    {completed ? 'Matured' : 'Active'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 bg-slate-50 dark:bg-slate-950 rounded-xl p-3 text-xs border border-slate-100 dark:border-slate-800">
                  <div className="min-w-0">
                    <p className="text-slate-500">Principal</p>
                    <p className="font-mono font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                      {formatMoney(tx.amount)} {tx.coin}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-slate-500">Accrued Yield</p>
                    <p className="font-mono font-bold text-emerald-600 mt-0.5 truncate">
                      +{formatMoney(totalYield)} {tx.coin}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-slate-500">Cycle Day</p>
                    <p className="font-mono font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                      {elapsed} / {durationDays}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                    <span>Maturity Progress</span>
                    <span className="font-mono font-semibold">{pct}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                {returns.length > 0 && (
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-1.5 max-h-36 overflow-y-auto">
                    {returns.map((r) => (
                      <div key={r.id} className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">{r.admin_note}</span>
                        <span className="font-mono font-semibold text-emerald-600">
                          +{formatMoney(r.amount)} {r.coin}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
