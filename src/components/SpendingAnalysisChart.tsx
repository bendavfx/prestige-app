import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, TrendingUp } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { FIAT_CURRENCIES, FIAT_USD_VALUES, formatMoney } from '../data/constants';
import { Transaction } from '../types';

interface SpendingAnalysisChartProps {
  transactions: Transaction[];
  coinRates: Record<string, number>;
  hideBalances?: boolean;
}

interface MonthlyPoint {
  monthKey: string;
  label: string;
  cash: number;
  crypto: number;
  total: number;
  txCount: number;
}

const FIAT_SET = new Set(FIAT_CURRENCIES.map((f) => f.symbol.toUpperCase()));

const OUTFLOW_TYPES = new Set([
  'send',
  'bank_transfer',
  'cash_transfer',
  'crypto_transfer',
  'p2p_transfer_out',
  'p2p',
  'loan_payment',
  'investment',
  'vault_deposit',
  'swap',
  'admin_debit',
  'withdrawal',
  'card_purchase',
]);

function formatAxisUsd(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}k`;
  return `$${Math.round(value)}`;
}

export default function SpendingAnalysisChart({
  transactions,
  coinRates,
  hideBalances = false,
}: SpendingAnalysisChartProps) {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [rangeMonths, setRangeMonths] = useState<6 | 12>(6);
  const [scope, setScope] = useState<'spending' | 'all'>('spending');
  const [chartType, setChartType] = useState<'bar' | 'area'>('bar');

  const { data, cashTotal, cryptoTotal, monthlyAvg, hasActivity } = useMemo(() => {
    const now = new Date();
    const buckets: MonthlyPoint[] = [];
    const indexByKey = new Map<string, number>();

    for (let i = rangeMonths - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', {
        month: 'short',
        ...(rangeMonths === 12 || d.getMonth() === 0 ? { year: '2-digit' } : {}),
      });
      indexByKey.set(key, buckets.length);
      buckets.push({
        monthKey: key,
        label,
        cash: 0,
        crypto: 0,
        total: 0,
        txCount: 0,
      });
    }

    const safeTransactions = Array.isArray(transactions) ? transactions : [];
    safeTransactions.forEach((tx) => {
      if (tx.status === 'failed') return;
      if (scope === 'spending' && !OUTFLOW_TYPES.has(tx.type)) return;

      const created = new Date(tx.created_at);
      if (Number.isNaN(created.getTime())) return;
      const key = `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, '0')}`;
      const idx = indexByKey.get(key);
      if (idx === undefined) return;

      const sym = (tx.coin || 'USD').toUpperCase();
      const isFiat = FIAT_SET.has(sym);
      const unitUsd = isFiat ? FIAT_USD_VALUES[sym] || 1 : coinRates[sym] || 0;
      const usdAmount = Math.abs(Number(tx.amount) || 0) * unitUsd;
      if (usdAmount <= 0) return;

      if (isFiat) {
        buckets[idx].cash += usdAmount;
      } else {
        buckets[idx].crypto += usdAmount;
      }
      buckets[idx].total += usdAmount;
      buckets[idx].txCount += 1;
    });

    const normalized = buckets.map((b) => ({
      ...b,
      cash: Number(b.cash.toFixed(2)),
      crypto: Number(b.crypto.toFixed(2)),
      total: Number(b.total.toFixed(2)),
    }));

    const cTotal = normalized.reduce((acc, b) => acc + b.cash, 0);
    const kTotal = normalized.reduce((acc, b) => acc + b.crypto, 0);
    const combined = cTotal + kTotal;

    return {
      data: normalized,
      cashTotal: cTotal,
      cryptoTotal: kTotal,
      monthlyAvg: combined / rangeMonths,
      hasActivity: combined > 0,
    };
  }, [transactions, coinRates, rangeMonths, scope]);

  const combinedTotal = cashTotal + cryptoTotal;
  const cashShare = combinedTotal > 0 ? Math.round((cashTotal / combinedTotal) * 100) : 0;
  const cryptoShare = combinedTotal > 0 ? 100 - cashShare : 0;

  const gridStroke = isDark ? '#1e293b' : '#e2e8f0';
  const tickColor = isDark ? '#94a3b8' : '#64748b';
  const cashColor = isDark ? '#3b82f6' : '#2563eb';
  const cryptoColor = isDark ? '#10b981' : '#0d9488';

  return (
    <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] dark:shadow-[0_14px_34px_-16px_rgba(0,0,0,0.65)] overflow-hidden">
      {/* Header & Controls */}
      <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="font-semibold text-slate-900 dark:text-white text-sm">
            Monthly Spending Analysis
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Cash vs. crypto breakdown over the last {rangeMonths} months
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setScope('spending')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                scope === 'spending'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              Spending
            </button>
            <button
              type="button"
              onClick={() => setScope('all')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                scope === 'all'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              All Activity
            </button>
          </div>

          <div className="inline-flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {([6, 12] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setRangeMonths(m)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  rangeMonths === m
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                {m}M
              </button>
            ))}
          </div>

          <div className="inline-flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setChartType('bar')}
              aria-label="Bar chart view"
              className={`p-1.5 rounded-md transition-colors ${
                chartType === 'bar'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              <BarChart3 size={14} />
            </button>
            <button
              type="button"
              onClick={() => setChartType('area')}
              aria-label="Area chart view"
              className={`p-1.5 rounded-md transition-colors ${
                chartType === 'area'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              <TrendingUp size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-3 divide-x divide-slate-100 dark:divide-slate-800 border-b border-slate-100 dark:border-slate-800">
        <div className="px-4 py-3">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span className="w-2 h-2 rounded-xs bg-blue-600 shrink-0" aria-hidden="true" />
            <span>Cash ({cashShare}%)</span>
          </div>
          <p className="text-sm sm:text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
            {hideBalances ? '••••••' : `$${formatMoney(cashTotal)}`}
          </p>
        </div>

        <div className="px-4 py-3">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span className="w-2 h-2 rounded-xs bg-teal-600 dark:bg-emerald-500 shrink-0" aria-hidden="true" />
            <span>Crypto ({cryptoShare}%)</span>
          </div>
          <p className="text-sm sm:text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
            {hideBalances ? '••••••' : `$${formatMoney(cryptoTotal)}`}
          </p>
        </div>

        <div className="px-4 py-3">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Monthly Avg
          </p>
          <p className="text-sm sm:text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
            {hideBalances ? '••••••' : `$${formatMoney(monthlyAvg)}`}
          </p>
        </div>
      </div>

      {/* Chart Viewport */}
      <div className="p-4 min-w-0">
        <div className="relative h-60 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'bar' ? (
              <BarChart data={data} margin={{ top: 8, right: 8, left: -10, bottom: 0 }} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: tickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={hideBalances ? () => '•••' : formatAxisUsd}
                  tick={{ fill: tickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={54}
                />
                <Tooltip
                  cursor={{ fill: isDark ? 'rgba(30,41,59,0.5)' : 'rgba(241,245,249,0.8)' }}
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    const cashVal = Number(payload.find((p) => p.dataKey === 'cash')?.value || 0);
                    const cryptoVal = Number(payload.find((p) => p.dataKey === 'crypto')?.value || 0);
                    return (
                      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 shadow-lg text-xs space-y-1.5">
                        <p className="font-semibold text-slate-900 dark:text-white">{label}</p>
                        <div className="flex items-center justify-between gap-5">
                          <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-xs bg-blue-600" />
                            Cash
                          </span>
                          <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                            {hideBalances ? '••••••' : `$${formatMoney(cashVal)}`}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-5">
                          <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-xs bg-teal-600 dark:bg-emerald-500" />
                            Crypto
                          </span>
                          <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                            {hideBalances ? '••••••' : `$${formatMoney(cryptoVal)}`}
                          </span>
                        </div>
                        <div className="pt-1 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-5">
                          <span className="text-slate-500 dark:text-slate-400 font-medium">Total</span>
                          <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                            {hideBalances ? '••••••' : `$${formatMoney(cashVal + cryptoVal)}`}
                          </span>
                        </div>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="cash" name="Cash" fill={cashColor} radius={[4, 4, 0, 0]} maxBarSize={24} />
                <Bar dataKey="crypto" name="Crypto" fill={cryptoColor} radius={[4, 4, 0, 0]} maxBarSize={24} />
              </BarChart>
            ) : (
              <AreaChart data={data} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="cashAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={cashColor} stopOpacity={0.28} />
                    <stop offset="95%" stopColor={cashColor} stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="cryptoAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={cryptoColor} stopOpacity={0.28} />
                    <stop offset="95%" stopColor={cryptoColor} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: tickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={hideBalances ? () => '•••' : formatAxisUsd}
                  tick={{ fill: tickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={54}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    const cashVal = Number(payload.find((p) => p.dataKey === 'cash')?.value || 0);
                    const cryptoVal = Number(payload.find((p) => p.dataKey === 'crypto')?.value || 0);
                    return (
                      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 shadow-lg text-xs space-y-1.5">
                        <p className="font-semibold text-slate-900 dark:text-white">{label}</p>
                        <div className="flex items-center justify-between gap-5">
                          <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-xs bg-blue-600" />
                            Cash
                          </span>
                          <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                            {hideBalances ? '••••••' : `$${formatMoney(cashVal)}`}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-5">
                          <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-xs bg-teal-600 dark:bg-emerald-500" />
                            Crypto
                          </span>
                          <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                            {hideBalances ? '••••••' : `$${formatMoney(cryptoVal)}`}
                          </span>
                        </div>
                        <div className="pt-1 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-5">
                          <span className="text-slate-500 dark:text-slate-400 font-medium">Total</span>
                          <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                            {hideBalances ? '••••••' : `$${formatMoney(cashVal + cryptoVal)}`}
                          </span>
                        </div>
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="cash"
                  name="Cash"
                  stroke={cashColor}
                  strokeWidth={2}
                  fill="url(#cashAreaGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="crypto"
                  name="Crypto"
                  stroke={cryptoColor}
                  strokeWidth={2}
                  fill="url(#cryptoAreaGrad)"
                />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>

        {!hasActivity && (
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>
              No {scope === 'spending' ? 'outgoing cash or crypto transactions' : 'account activity'} recorded in this {rangeMonths}-month window yet.
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigate('/deposit-cash')}
                className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-blue-600 text-white font-medium hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors whitespace-nowrap"
              >
                Deposit Cash
              </button>
              <button
                type="button"
                onClick={() => navigate('/buy/btc')}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                Buy Crypto
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
