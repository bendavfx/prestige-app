import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowDownToLine, ArrowLeft, ArrowLeftRight, ArrowUpFromLine, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { CRYPTO_COINS, formatBalanceShort, formatMoney } from '../data/constants';
import { CoinIcon } from '../components/BrandAssets';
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
    api.getTransactions(coin.symbol).then(setTxs).catch(() => {});
  }, [coin.symbol]);

  return (
    <div className="min-h-screen pb-24 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-4 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="flex items-center gap-2.5">
            <CoinIcon symbol={coin.symbol} size={32} />
            <div>
              <h1 className="font-bold text-base leading-tight">{coin.name}</h1>
              <p className="text-xs text-slate-400">
                {coin.symbol} · {coin.network}
              </p>
            </div>
          </div>
        </div>
        <div className="text-right font-mono">
          <p className="text-sm font-bold">${price.toLocaleString()}</p>
          <p className={`text-xs font-semibold ${change >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {change >= 0 ? '+' : ''}
            {change.toFixed(2)}%
          </p>
        </div>
      </div>

      <div className="max-w-md mx-auto p-4 space-y-5">
        {/* Balance Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Available Balance</p>
          <p className="text-3xl font-extrabold font-mono text-slate-900 dark:text-white">
            {formatBalanceShort(balance)} {coin.symbol}
          </p>
          <p className="text-sm font-mono text-slate-500 mt-1">≈ ${formatMoney(usdValue)} USD</p>

          {/* Mini SVG Price Sparkline */}
          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <svg viewBox="0 0 300 60" className="w-full h-14 overflow-visible" aria-hidden="true">
              <defs>
                <linearGradient id="coinSpark" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={change >= 0 ? '#10B981' : '#EF4444'} stopOpacity="0.25" />
                  <stop offset="100%" stopColor={change >= 0 ? '#10B981' : '#EF4444'} stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d={
                  change >= 0
                    ? 'M 0 46 Q 40 40 80 42 T 160 28 T 230 22 T 300 10'
                    : 'M 0 14 Q 40 20 80 18 T 160 32 T 230 38 T 300 48'
                }
                fill="none"
                stroke={change >= 0 ? '#10B981' : '#EF4444'}
                strokeWidth="2.5"
              />
            </svg>
          </div>
        </div>

        {/* Action Grid */}
        <div className="grid grid-cols-4 gap-2">
          <button
            onClick={() => navigate('/send-crypto-form', { state: { coin } })}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 flex flex-col items-center gap-1.5 hover:border-blue-500"
          >
            <ArrowUpFromLine size={18} className="text-blue-600" />
            <span className="text-xs font-semibold">Send</span>
          </button>
          <button
            onClick={() => navigate(`/receive/${coin.id}`)}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 flex flex-col items-center gap-1.5 hover:border-blue-500"
          >
            <ArrowDownToLine size={18} className="text-emerald-600" />
            <span className="text-xs font-semibold">Receive</span>
          </button>
          <button
            onClick={() => navigate(`/buy/${coin.id}`)}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 flex flex-col items-center gap-1.5 hover:border-blue-500"
          >
            <ShoppingBag size={18} className="text-amber-500" />
            <span className="text-xs font-semibold">Buy</span>
          </button>
          <button
            onClick={() => navigate('/swap')}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 flex flex-col items-center gap-1.5 hover:border-blue-500"
          >
            <ArrowLeftRight size={18} className="text-indigo-500" />
            <span className="text-xs font-semibold">Swap</span>
          </button>
        </div>

        {/* Asset Transactions */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
            <h2 className="font-semibold text-sm">{coin.symbol} History</h2>
          </div>
          {txs.length === 0 ? (
            <p className="text-center text-slate-400 text-xs py-8">No {coin.symbol} transactions yet</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {txs.map((tx) => (
                <button
                  key={tx.id}
                  onClick={() => viewTransactionDetails(tx)}
                  className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  <div>
                    <p className="font-semibold text-xs capitalize">{tx.type.replace(/_/g, ' ')}</p>
                    <p className="text-[11px] text-slate-400">{new Date(tx.created_at).toLocaleString()}</p>
                  </div>
                  <div className="text-right font-mono">
                    <p className="font-semibold text-xs">
                      {formatBalanceShort(tx.amount)} {tx.coin}
                    </p>
                    <p className="text-[10px] text-emerald-600 capitalize">{tx.status}</p>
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
