import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowDownToLine, ArrowLeft, ArrowLeftRight, ArrowUpFromLine, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { CRYPTO_COINS, formatBalanceShort, formatMoney } from '../data/constants';
import { AtmosphericBackdrop, CoinIcon, SapphireWavePattern } from '../components/BrandAssets';
import { BottomNav } from '../components/LayoutChrome';
import { Transaction } from '../types';

export default function CoinDetailPage() {
  const { coinId } = useParams();
  const navigate = useNavigate();
  const { balances, coinRates, coinChanges, viewTransactionDetails } = useApp();
  const [txs, setTxs] = useState<Transaction[]>([]);

  const coin =
    CRYPTO_COINS.find((c) => c.id === coinId || c.symbol.toLowerCase() === coinId?.toLowerCase()) ||
    CRYPTO_COINS[0];

  const balance = balances.find((b) => b.coin.toUpperCase() === coin.symbol)?.balance || 0;
  const price = coinRates[coin.symbol] || 0;
  const change = coinChanges[coin.symbol] || 0;
  const usdValue = balance * price;

  useEffect(() => {
    api
      .getTransactions(coin.symbol)
      .then((list) => setTxs(Array.isArray(list) ? list : []))
      .catch(() => setTxs([]));
  }, [coin.symbol]);

  return (
    <div className="relative min-h-screen pb-24 bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-30 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="flex items-center gap-2.5">
            <CoinIcon symbol={coin.symbol} size={32} />
            <div>
              <h1 className="font-bold text-base leading-tight text-slate-900 dark:text-white">{coin.name}</h1>
              <p className="text-xs text-slate-400">
                {coin.symbol} · {coin.network}
              </p>
            </div>
          </div>
        </div>
        <div className="text-right font-mono tabular-nums">
          <p className="text-sm font-bold text-slate-900 dark:text-white">${price.toLocaleString()}</p>
          <p className={`text-xs font-semibold ${change >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
            {change >= 0 ? '+' : ''}
            {change.toFixed(2)}%
          </p>
        </div>
      </div>

      <div className="relative z-10 max-w-md mx-auto p-4 space-y-5">
        {/* Sapphire Balance Hero Card */}
        <div className="relative overflow-hidden rounded-3xl p-6 text-white text-center shadow-2xl shadow-blue-950/25 border border-blue-400/20 bg-gradient-to-br from-[#1C3D8F] via-[#102359] to-[#09122E]">
          <SapphireWavePattern />
          <div className="relative z-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-200/90 mb-2">Available Balance</p>
            <p className="text-3xl font-extrabold font-mono tabular-nums text-white">
              {formatBalanceShort(balance)} {coin.symbol}
            </p>
            <p className="text-sm font-mono tabular-nums text-blue-100/80 mt-1">≈ ${formatMoney(usdValue)} USD</p>

            {/* Mini SVG Price Sparkline */}
            <div className="mt-5 pt-4 border-t border-white/10">
              <svg viewBox="0 0 300 60" className="w-full h-14 overflow-visible" aria-hidden="true">
                <defs>
                  <linearGradient id="coinSpark" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={change >= 0 ? '#34D399' : '#F87171'} stopOpacity="0.35" />
                    <stop offset="100%" stopColor={change >= 0 ? '#34D399' : '#F87171'} stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d={
                    change >= 0
                      ? 'M 0 46 Q 40 40 80 42 T 160 28 T 230 22 T 300 10 L 300 60 L 0 60 Z'
                      : 'M 0 14 Q 40 20 80 18 T 160 32 T 230 38 T 300 48 L 300 60 L 0 60 Z'
                  }
                  fill="url(#coinSpark)"
                />
                <path
                  d={
                    change >= 0
                      ? 'M 0 46 Q 40 40 80 42 T 160 28 T 230 22 T 300 10'
                      : 'M 0 14 Q 40 20 80 18 T 160 32 T 230 38 T 300 48'
                  }
                  fill="none"
                  stroke={change >= 0 ? '#34D399' : '#F87171'}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Action Grid */}
        <div className="grid grid-cols-4 gap-2.5">
          <button
            onClick={() => navigate('/send-crypto-form', { state: { coin } })}
            className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm border border-slate-200/90 dark:border-slate-800/80 shadow-[0_6px_18px_-8px_rgba(15,23,42,0.14)] rounded-2xl px-1 py-3 min-h-[68px] flex flex-col items-center justify-center gap-1.5 hover:border-blue-500/70 transition-all"
          >
            <ArrowUpFromLine size={18} className="text-blue-600 dark:text-blue-400 shrink-0" />
            <span className="text-xs font-semibold">Send</span>
          </button>
          <button
            onClick={() => navigate(`/receive/${coin.id}`)}
            className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm border border-slate-200/90 dark:border-slate-800/80 shadow-[0_6px_18px_-8px_rgba(15,23,42,0.14)] rounded-2xl px-1 py-3 min-h-[68px] flex flex-col items-center justify-center gap-1.5 hover:border-blue-500/70 transition-all"
          >
            <ArrowDownToLine size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="text-xs font-semibold">Receive</span>
          </button>
          <button
            onClick={() => navigate(`/buy/${coin.id}`)}
            className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm border border-slate-200/90 dark:border-slate-800/80 shadow-[0_6px_18px_-8px_rgba(15,23,42,0.14)] rounded-2xl px-1 py-3 min-h-[68px] flex flex-col items-center justify-center gap-1.5 hover:border-blue-500/70 transition-all"
          >
            <ShoppingBag size={18} className="text-amber-500 shrink-0" />
            <span className="text-xs font-semibold">Buy</span>
          </button>
          <button
            onClick={() => navigate('/swap')}
            className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm border border-slate-200/90 dark:border-slate-800/80 shadow-[0_6px_18px_-8px_rgba(15,23,42,0.14)] rounded-2xl px-1 py-3 min-h-[68px] flex flex-col items-center justify-center gap-1.5 hover:border-blue-500/70 transition-all"
          >
            <ArrowLeftRight size={18} className="text-indigo-500 shrink-0" />
            <span className="text-xs font-semibold">Swap</span>
          </button>
        </div>

        {/* Asset Transactions */}
        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100/90 dark:border-slate-800/80">
            <h2 className="font-semibold text-sm text-slate-900 dark:text-white">{coin.symbol} History</h2>
          </div>
          {txs.length === 0 ? (
            <p className="text-center text-slate-400 text-xs py-8">No {coin.symbol} transactions yet</p>
          ) : (
            <div className="divide-y divide-slate-100/90 dark:divide-slate-800/80">
              {txs.map((tx) => (
                <button
                  key={tx.id}
                  onClick={() => viewTransactionDetails(tx)}
                  className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-xs capitalize truncate text-slate-900 dark:text-white">{tx.type.replace(/_/g, ' ')}</p>
                    <p className="text-[11px] text-slate-400 truncate">{new Date(tx.created_at).toLocaleString()}</p>
                  </div>
                  <div className="text-right font-mono tabular-nums shrink-0">
                    <p className="font-semibold text-xs text-slate-900 dark:text-white">
                      {formatBalanceShort(tx.amount)} {tx.coin}
                    </p>
                    <p className="text-[10px] text-emerald-600 dark:text-emerald-400 capitalize">{tx.status}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
