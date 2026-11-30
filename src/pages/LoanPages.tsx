import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  DollarSign,
  FilePlus2,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { LoanItem } from '../types';
import { formatMoney } from '../data/constants';
import { LoadingSpinner } from '../components/LayoutChrome';
import { AtmosphericBackdrop, SapphireWavePattern } from '../components/BrandAssets';

export function LoanPage() {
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
          <h1 className="font-bold text-lg text-slate-900 dark:text-white">Credit & Institutional Loans</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">Flexible liquidity backed by your multi-currency vault</p>
        </div>
      </div>

      <div className="relative z-10 max-w-2xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="relative overflow-hidden rounded-3xl p-6 text-white shadow-2xl shadow-blue-950/25 border border-blue-400/20 bg-gradient-to-br from-[#1C3D8F] via-[#102359] to-[#09122E]">
          <SapphireWavePattern />
          <div className="relative z-10">
            <p className="text-xs uppercase tracking-widest text-blue-300 font-semibold">Security Finance Credit Desk</p>
            <h2 className="text-2xl font-bold mt-1">Instant Credit Up to $500,000</h2>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              Access low-interest personal lines, crypto-collateralized liquidity, or corporate bridge financing at a flat 5% institutional rate with instant settlement upon approval.
            </p>
            <div className="grid grid-cols-3 divide-x divide-white/10 mt-5 pt-4 border-t border-white/10 text-center">
              <div className="px-2">
                <p className="text-[10px] text-slate-300 uppercase tracking-wider">Fixed APR</p>
                <p className="font-mono tabular-nums font-bold text-base text-emerald-400 mt-0.5">5.0%</p>
              </div>
              <div className="px-2">
                <p className="text-[10px] text-slate-300 uppercase tracking-wider">Min / Max</p>
                <p className="font-mono tabular-nums font-bold text-base mt-0.5">$100 – $500k</p>
              </div>
              <div className="px-2">
                <p className="text-[10px] text-slate-300 uppercase tracking-wider">Terms</p>
                <p className="font-mono tabular-nums font-bold text-base mt-0.5">30–180 Days</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <button
            onClick={() => navigate('/loan/take')}
            className="h-full flex flex-col bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] rounded-3xl p-5 text-left hover:border-blue-500/70 transition-all group"
          >
            <div className="flex items-center justify-between mb-3 w-full">
              <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <FilePlus2 size={22} />
              </div>
              <ArrowRight size={18} className="text-slate-400 group-hover:text-blue-600 transition-colors shrink-0" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Apply For a Loan</h3>
            <p className="text-xs text-slate-500 mt-1">
              Configure amount, repayment term, and credit category in under 60 seconds.
            </p>
          </button>

          <button
            onClick={() => navigate('/loan/status')}
            className="h-full flex flex-col bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] rounded-3xl p-5 text-left hover:border-blue-500/70 transition-all group"
          >
            <div className="flex items-center justify-between mb-3 w-full">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <ClipboardCheck size={22} />
              </div>
              <ArrowRight size={18} className="text-slate-400 group-hover:text-blue-600 transition-colors shrink-0" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Loan Applications & Repay</h3>
            <p className="text-xs text-slate-500 mt-1">
              Track underwriter status, remaining balance, and make direct repayments.
            </p>
          </button>
        </div>

        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_6px_20px_-12px_rgba(15,23,42,0.12)] p-4 flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
          <ShieldCheck size={18} className="text-blue-600 shrink-0" />
          <span>No early repayment penalties. Repayments settle immediately from your USD cash balance.</span>
        </div>
      </div>
    </div>
  );
}

export function TakeLoanPage() {
  const navigate = useNavigate();
  const [amount, setAmount] = useState('5000');
  const [type, setType] = useState('Personal Credit Line');
  const [duration, setDuration] = useState(90);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const parsedAmount = parseFloat(amount) || 0;
  const interest = parsedAmount * 0.05;
  const totalRepayment = parsedAmount + interest;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedAmount < 100 || parsedAmount > 500000) {
      setError('Loan amount must be between $100 and $500,000 USD.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api.applyForLoan({
        amount: parsedAmount,
        type,
        duration,
        reason: reason.trim() || `${type} Liquidity`,
      });
      navigate('/loan/status');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit loan application');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 pb-24 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-20 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center gap-3">
        <button
          onClick={() => navigate('/loan')}
          className="w-9 h-9 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="font-bold text-lg text-slate-900 dark:text-white">Apply For Loan</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">Institutional Underwriting Request</p>
        </div>
      </div>

      <div className="relative z-10 max-w-xl mx-auto p-4 sm:p-6">
        <form onSubmit={handleSubmit} className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_12px_32px_-14px_rgba(15,23,42,0.16)] p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-600 dark:text-red-400">
              {error}
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1.5">
              Loan Amount (USD)
            </label>
            <div className="relative">
              <DollarSign size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="number"
                min={100}
                max={500000}
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full min-w-0 pl-9 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-lg font-bold tabular-nums text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                required
              />
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {[1000, 5000, 15000, 50000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(String(preset))}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] tabular-nums font-semibold text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-950/50"
                >
                  ${preset.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1.5">Credit Facility</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full min-w-0 px-3.5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
            >
              <option value="Personal Credit Line">Personal Credit Line</option>
              <option value="Collateralized Credit Line">Crypto-Backed Liquidity Line</option>
              <option value="Business Bridge Facility">Business Bridge Facility</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1.5">Repayment Term</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[30, 60, 90, 180].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDuration(d)}
                  className={`py-2.5 rounded-xl border text-xs font-mono font-semibold transition-colors ${
                    duration === d
                      ? 'bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {d} Days
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1.5">
              Purpose / Remarks
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Working capital, portfolio bridge, or personal expenditure..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="bg-slate-50 dark:bg-slate-950 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Principal Amount</span>
              <span className="font-mono font-semibold">${formatMoney(parsedAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Flat Institutional Interest (5%)</span>
              <span className="font-mono font-semibold">${formatMoney(interest)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-800 text-sm">
              <span className="font-bold text-slate-900 dark:text-white">Total Maturity Obligation</span>
              <span className="font-mono font-bold text-blue-600 dark:text-blue-400">${formatMoney(totalRepayment)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-xl text-sm transition-colors"
          >
            {submitting ? 'Submitting Request...' : 'Submit Loan Application'}
          </button>
        </form>
      </div>
    </div>
  );
}

export function LoanStatusPage() {
  const navigate = useNavigate();
  const { refreshBalances } = useApp();
  const [loans, setLoans] = useState<LoanItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [repayAmounts, setRepayAmounts] = useState<Record<string, string>>({});
  const [repayingId, setRepayingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ id: string; ok: boolean; msg: string } | null>(null);

  const loadLoans = useCallback(async () => {
    try {
      const list = await api.getLoans();
      setLoans(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLoans();
  }, [loadLoans]);

  const handleRepay = async (loan: LoanItem) => {
    const raw = repayAmounts[loan.id];
    const amt = parseFloat(raw || '0');
    if (!amt || amt <= 0) return;
    setRepayingId(loan.id);
    setFeedback(null);
    try {
      const updated = await api.repayLoan(loan.id, amt);
      setLoans((prev) => prev.map((l) => (l.id === loan.id ? updated : l)));
      setRepayAmounts((prev) => ({ ...prev, [loan.id]: '' }));
      await refreshBalances();
      setFeedback({ id: loan.id, ok: true, msg: `Repaid $${formatMoney(amt)} USD successfully.` });
    } catch (err) {
      setFeedback({ id: loan.id, ok: false, msg: err instanceof Error ? err.message : 'Repayment failed' });
    } finally {
      setRepayingId(null);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="relative min-h-screen bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 pb-24 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-20 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/loan')}
            className="w-9 h-9 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="font-bold text-lg text-slate-900 dark:text-white">Loan Applications Status</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Manage active credit & repayments</p>
          </div>
        </div>
        <button
          onClick={() => navigate('/loan/take')}
          className="px-3.5 py-2 bg-gradient-to-r from-[#16347D] to-[#1D4ED8] text-white rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 shadow-sm"
        >
          New Loan
        </button>
      </div>

      <div className="relative z-10 max-w-2xl mx-auto p-4 sm:p-6 space-y-4">
        {loans.length === 0 ? (
          <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] p-8 text-center space-y-3">
            <Banknote size={32} className="mx-auto text-blue-500" />
            <h2 className="font-bold text-base text-slate-900 dark:text-white">No Loan Applications Found</h2>
            <p className="text-xs text-slate-500">Submit a credit application to access instant institutional liquidity.</p>
            <button
              onClick={() => navigate('/loan/take')}
              className="px-5 py-2.5 bg-gradient-to-r from-[#16347D] to-[#1D4ED8] text-white rounded-xl text-xs font-semibold shadow-sm"
            >
              Apply Now
            </button>
          </div>
        ) : (
          loans.map((loan) => {
            const totalDue = loan.amount * (1 + loan.interest_rate / 100);
            const remaining = Math.max(0, totalDue - loan.repaid_amount);
            const pct = Math.min(100, Math.round((loan.repaid_amount / totalDue) * 100));

            return (
              <div
                key={loan.id}
                className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-base text-slate-900 dark:text-white">{loan.type}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {loan.duration} Days • {loan.interest_rate}% Flat • {new Date(loan.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-bold uppercase ${
                      loan.status === 'approved'
                        ? 'text-blue-600 dark:text-blue-400'
                        : loan.status === 'repaid'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : loan.status === 'declined'
                            ? 'text-red-500'
                            : 'text-amber-600'
                    }`}
                  >
                    {loan.status === 'approved' && <CheckCircle2 size={14} />}
                    {loan.status === 'repaid' && <CheckCircle2 size={14} />}
                    {loan.status === 'pending' && <Clock size={14} />}
                    {loan.status === 'declined' && <XCircle size={14} />}
                    {loan.status}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 bg-slate-50 dark:bg-slate-950 rounded-xl p-3 text-xs border border-slate-100 dark:border-slate-800">
                  <div className="min-w-0">
                    <p className="text-slate-500">Principal</p>
                    <p className="font-mono font-bold text-slate-900 dark:text-white mt-0.5 truncate">${formatMoney(loan.amount)}</p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-slate-500">Repaid</p>
                    <p className="font-mono font-bold text-emerald-600 mt-0.5 truncate">${formatMoney(loan.repaid_amount)}</p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-slate-500">Remaining</p>
                    <p className="font-mono font-bold text-slate-900 dark:text-white mt-0.5 truncate">${formatMoney(remaining)}</p>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                    <span>Repayment Progress</span>
                    <span className="font-mono font-semibold">{pct}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                {feedback?.id === loan.id && (
                  <div
                    className={`p-2.5 rounded-xl text-xs border ${
                      feedback.ok
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                        : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400'
                    }`}
                  >
                    {feedback.msg}
                  </div>
                )}

                {loan.status === 'approved' && remaining > 0 && (
                  <div className="flex gap-2 pt-1">
                    <input
                      type="number"
                      min={1}
                      max={remaining}
                      step="any"
                      value={repayAmounts[loan.id] || ''}
                      onChange={(e) => setRepayAmounts((prev) => ({ ...prev, [loan.id]: e.target.value }))}
                      placeholder={`Repay USD (max ${formatMoney(remaining)})`}
                      className="flex-1 min-w-0 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
                    />
                    <button
                      onClick={() => handleRepay(loan)}
                      disabled={repayingId === loan.id}
                      className="px-4 py-2.5 bg-slate-900 dark:bg-blue-600 text-white rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-50"
                    >
                      {repayingId === loan.id ? 'Processing...' : 'Repay Loan'}
                    </button>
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
