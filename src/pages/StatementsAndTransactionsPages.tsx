import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  FileText,
  Printer,
  Receipt,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { formatMoney, UNIQUE_CRYPTO_SYMBOLS } from '../data/constants';
import { Transaction } from '../types';
import { LoadingSpinner } from '../components/LayoutChrome';
import { BrandLogo, AtmosphericBackdrop } from '../components/BrandAssets';

function isDebitTx(type: string): boolean {
  return [
    'send',
    'withdrawal',
    'p2p_send',
    'p2p_transfer_out',
    'bank_transfer',
    'cash_transfer',
    'crypto_transfer',
    'vault_deposit',
    'loan_payment',
    'investment',
    'card_purchase',
    'admin_debit',
  ].includes(type);
}

export function StatementsPage() {
  const navigate = useNavigate();
  const { viewTransactionDetails } = useApp();
  const [data, setData] = useState<Awaited<ReturnType<typeof api.getStatement>> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getStatement()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="relative min-h-screen bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 pb-24 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-20 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="w-9 h-9 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="font-bold text-lg text-slate-900 dark:text-white">Official Account Statement</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Institutional Audit Ledger</p>
          </div>
        </div>
        <button
          onClick={() => window.print()}
          className="px-4 py-2 bg-gradient-to-r from-[#16347D] to-[#1D4ED8] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm"
        >
          <Printer size={14} /> Print / Save PDF
        </button>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto p-4 sm:p-6">
        {data && (
          <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_12px_32px_-14px_rgba(15,23,42,0.16)] p-6 sm:p-10 space-y-8 print:shadow-none print:border-0">
            {/* Institutional Letterhead */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
              <div className="space-y-1.5">
                <BrandLogo />
                <p className="text-xs text-slate-500">{data.bankAddress}</p>
                <p className="text-xs text-slate-500 font-mono">{data.bankPhone}</p>
              </div>
              <div className="sm:text-right">
                <p className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
                  Official Account Statement
                </p>
                <p className="text-xs text-slate-500 mt-1">Period: {data.statementPeriod}</p>
                <p className="text-xs text-slate-500 font-mono">
                  Generated: {new Date(data.generatedAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Client & Summary Grid */}
            <div className="grid sm:grid-cols-2 gap-6 bg-slate-50 dark:bg-slate-950 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
              <div className="space-y-1 text-xs">
                <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Account Holder</p>
                <p className="text-base font-bold text-slate-900 dark:text-white">{data.accountHolder}</p>
                <p className="font-mono text-slate-600 dark:text-slate-300">Account No: {data.accountNumber}</p>
                <p className="text-slate-500">{data.accountType}</p>
                {(data.userStreet || data.userCity || data.userCountry) && (
                  <p className="text-slate-500 pt-1">
                    {[data.userStreet, data.userCity, data.userState, data.userCountry, data.userZipcode]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 sm:text-right items-center">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Opening Balance</p>
                  <p className="text-lg font-bold font-mono text-slate-700 dark:text-slate-200 mt-0.5">
                    ${formatMoney(data.openingBalance)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Closing Balance</p>
                  <p className="text-xl font-extrabold font-mono text-slate-900 dark:text-white mt-0.5">
                    ${formatMoney(data.closingBalance)}
                  </p>
                </div>
              </div>
            </div>

            {/* Ledger Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="py-3 pr-3 font-semibold">Date</th>
                    <th className="py-3 pr-3 font-semibold">Reference</th>
                    <th className="py-3 pr-3 font-semibold">Description</th>
                    <th className="py-3 pr-3 font-semibold">Status</th>
                    <th className="py-3 text-right font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.transactions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500">
                        No transactions recorded in this billing cycle.
                      </td>
                    </tr>
                  ) : (
                    data.transactions.map((tx) => {
                      const debit = isDebitTx(tx.type);
                      return (
                        <tr
                          key={tx.id}
                          onClick={() => viewTransactionDetails(tx)}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                        >
                          <td className="py-3 pr-3 font-mono text-slate-500 whitespace-nowrap">
                            {new Date(tx.created_at).toLocaleDateString()}
                          </td>
                          <td className="py-3 pr-3 font-mono text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            {tx.reference}
                          </td>
                          <td className="py-3 pr-3">
                            <p className="font-semibold text-slate-900 dark:text-white capitalize">
                              {tx.type.replace(/_/g, ' ')}
                            </p>
                            {tx.narration && <p className="text-slate-500 truncate max-w-xs">{tx.narration}</p>}
                          </td>
                          <td className="py-3 pr-3 uppercase font-semibold text-[11px] text-emerald-600">
                            {tx.status}
                          </td>
                          <td
                            className={`py-3 text-right font-mono font-bold whitespace-nowrap ${
                              debit ? 'text-slate-900 dark:text-white' : 'text-emerald-600'
                            }`}
                          >
                            {debit ? '-' : '+'}
                            {formatMoney(tx.amount)} {tx.coin}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 text-[11px] text-slate-500">
              <ShieldCheck size={15} className="text-blue-600 shrink-0" />
              <span>
                Certified electronic statement issued by Security Finance Bank of New York N.A. Any discrepancy must be reported within 30 days.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function TransactionsPage() {
  const navigate = useNavigate();
  const { viewTransactionDetails } = useApp();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'credits' | 'debits' | 'p2p' | 'crypto'>('all');

  useEffect(() => {
    api
      .getTransactions()
      .then((txs) => setTransactions(Array.isArray(txs) ? txs : []))
      .catch(() => setTransactions([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const safeTxs = Array.isArray(transactions) ? transactions : [];
    return safeTxs.filter((tx) => {
      if (filter === 'credits' && isDebitTx(tx.type)) return false;
      if (filter === 'debits' && !isDebitTx(tx.type)) return false;
      if (filter === 'p2p' && !tx.type.includes('p2p')) return false;
      if (
        filter === 'crypto' &&
        !UNIQUE_CRYPTO_SYMBOLS.includes(tx.coin.toUpperCase()) &&
        !tx.type.includes('crypto')
      ) {
        return false;
      }
      if (!q) return true;
      return (
        tx.reference?.toLowerCase().includes(q) ||
        tx.coin?.toLowerCase().includes(q) ||
        tx.type?.toLowerCase().includes(q) ||
        tx.narration?.toLowerCase().includes(q) ||
        tx.recipient_name?.toLowerCase().includes(q) ||
        tx.sender_name?.toLowerCase().includes(q)
      );
    });
  }, [transactions, search, filter]);

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="relative min-h-screen bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 pb-24 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-20 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="w-9 h-9 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="font-bold text-lg text-slate-900 dark:text-white">Transaction Ledger</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">All cash, wire, P2P, and blockchain movements</p>
          </div>
        </div>
        <button
          onClick={() => navigate('/statements')}
          className="px-3.5 py-2 bg-slate-100/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <FileText size={14} /> Statement
        </button>
      </div>

      <div className="relative z-10 max-w-3xl mx-auto p-4 sm:p-6 space-y-4">
        {/* Search & Segmented Filter Tabs */}
        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] p-4 space-y-3">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reference, asset, recipient, or narration..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {[
              { id: 'all', label: 'All Activity' },
              { id: 'credits', label: 'Credits' },
              { id: 'debits', label: 'Debits' },
              { id: 'p2p', label: 'P2P Transfers' },
              { id: 'crypto', label: 'Crypto' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id as typeof filter)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  filter === tab.id
                    ? 'bg-gradient-to-r from-[#16347D] to-[#1D4ED8] text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Transaction List */}
        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] divide-y divide-slate-100/90 dark:divide-slate-800/80 overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Receipt size={28} className="mx-auto text-slate-400" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No Matching Transactions</p>
              <p className="text-xs text-slate-500">Adjust your search keyword or filter criteria.</p>
            </div>
          ) : (
            filtered.map((tx) => {
              const debit = isDebitTx(tx.type);
              return (
                <button
                  key={tx.id}
                  onClick={() => viewTransactionDetails(tx)}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        debit
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {debit ? <ArrowUpRight size={18} /> : <ArrowDownLeft size={18} />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white capitalize truncate">
                        {tx.type.replace(/_/g, ' ')} {tx.recipient_name ? `→ ${tx.recipient_name}` : ''}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {tx.narration || tx.reference} • {new Date(tx.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`font-mono font-bold text-sm ${
                        debit ? 'text-slate-900 dark:text-white' : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {debit ? '-' : '+'}
                      {Number(tx.amount).toLocaleString(undefined, { maximumFractionDigits: 6 })} {tx.coin}
                    </p>
                    <p className="text-[10px] uppercase font-semibold text-slate-400">{tx.status}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
