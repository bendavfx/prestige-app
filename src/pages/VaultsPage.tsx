import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  PiggyBank,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { FIAT_CURRENCIES, FIAT_USD_VALUES, formatMoney } from '../data/constants';
import { VaultItem } from '../types';
import { LoadingSpinner } from '../components/LayoutChrome';
import { FlagIcon } from '../components/BrandAssets';
import { WithdrawalSupportNotice } from '../components/GlobalModals';

export function VaultsPage() {
  const navigate = useNavigate();
  const { balances, refreshBalances } = useApp();
  const [vaults, setVaults] = useState<VaultItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Create modal
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTarget, setNewTarget] = useState('');
  const [newCurrency, setNewCurrency] = useState('USD');
  const [creating, setCreating] = useState(false);

  // Deposit / Withdraw modal
  const [actionVault, setActionVault] = useState<VaultItem | null>(null);
  const [actionMode, setActionMode] = useState<'deposit' | 'withdraw'>('deposit');
  const [actionAmount, setActionAmount] = useState('');
  const [actionCurrency, setActionCurrency] = useState('USD');
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  const loadVaults = useCallback(async () => {
    try {
      const list = await api.getVaults();
      setVaults(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVaults();
  }, [loadVaults]);

  const totalUsdLocked = vaults.reduce((sum, v) => {
    const usdRate = FIAT_USD_VALUES[v.currency] || 1;
    return sum + v.current_balance * usdRate;
  }, 0);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !parseFloat(newTarget)) return;
    setCreating(true);
    try {
      const created = await api.createVault({
        name: newName.trim(),
        targetAmount: parseFloat(newTarget),
        currency: newCurrency,
      });
      setVaults((prev) => [...prev, created]);
      setNewName('');
      setNewTarget('');
      setShowCreate(false);
    } finally {
      setCreating(false);
    }
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionVault) return;
    if (actionMode === 'withdraw') {
      setError('Contact support for withdrawals.');
      return;
    }
    const amt = parseFloat(actionAmount);
    if (!amt || amt <= 0) {
      setError('Enter a valid amount.');
      return;
    }
    setActionLoading(true);
    setError('');
    try {
      const updated = await api.depositToVault(actionVault.id, { amount: amt, currency: actionCurrency });
      setVaults((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
      await refreshBalances();
      setActionVault(null);
      setActionAmount('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Vault operation failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (vaultId: string) => {
    await api.deleteVault(vaultId);
    setVaults((prev) => prev.filter((v) => v.id !== vaultId));
    await refreshBalances();
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-24">
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-4 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="font-bold text-lg text-slate-900 dark:text-white">Savings Vaults</h1>
            <p className="text-xs text-slate-500">Goal-oriented multi-currency treasury pockets</p>
          </div>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="px-3.5 py-2 bg-slate-900 dark:bg-blue-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <Plus size={14} /> New Vault
        </button>
      </div>

      <div className="max-w-2xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 rounded-3xl p-6 text-white shadow-xl flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-blue-300 font-semibold">Total Locked Reserves</p>
            <p className="text-3xl font-extrabold font-mono mt-1">${formatMoney(totalUsdLocked)}</p>
            <p className="text-xs text-slate-300 mt-1">{vaults.length} Active Goal Vaults</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-blue-300">
            <PiggyBank size={26} />
          </div>
        </div>

        {vaults.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-3">
            <PiggyBank size={32} className="mx-auto text-slate-400" />
            <h2 className="font-bold text-base text-slate-900 dark:text-white">No Savings Vaults Yet</h2>
            <p className="text-xs text-slate-500">Create dedicated pockets for reserve funds, real estate, or treasury goals.</p>
            <button
              onClick={() => setShowCreate(true)}
              className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-semibold"
            >
              Create First Vault
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {vaults.map((vault) => {
              const pct = Math.min(100, Math.round((vault.current_balance / (vault.target_amount || 1)) * 100));
              return (
                <div
                  key={vault.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <FlagIcon currency={vault.currency} size={38} />
                      <div>
                        <h3 className="font-bold text-base text-slate-900 dark:text-white">{vault.name}</h3>
                        <p className="text-xs text-slate-500 font-mono">
                          Goal: {formatMoney(vault.target_amount)} {vault.currency}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(vault.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                      title="Close Vault & Return Balance"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {formatMoney(vault.current_balance)} {vault.currency}
                      </span>
                      <span className="font-mono text-slate-500">{pct}%</span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full bg-blue-600 rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>

                  <div className="flex gap-2.5">
                    <button
                      onClick={() => {
                        setActionVault(vault);
                        setActionMode('deposit');
                        setActionCurrency(vault.currency);
                        setActionAmount('');
                        setError('');
                      }}
                      className="flex-1 py-2.5 rounded-xl bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      <ArrowDownLeft size={14} /> Add Funds
                    </button>
                    <button
                      onClick={() => {
                        setActionVault(vault);
                        setActionMode('withdraw');
                        setActionCurrency(vault.currency);
                        setActionAmount('');
                        setError('');
                      }}
                      className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      <ArrowUpRight size={14} /> Withdraw
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Vault Modal */}
      {showCreate && (
        <div
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4"
          onClick={() => setShowCreate(false)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Create Savings Vault</h3>
              <button
                onClick={() => setShowCreate(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1">Vault Name</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., Global Real Estate Fund"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1">Currency</label>
                  <select
                    value={newCurrency}
                    onChange={(e) => setNewCurrency(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    {FIAT_CURRENCIES.map((f) => (
                      <option key={f.symbol} value={f.symbol}>
                        {f.symbol}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1">Target Amount</label>
                  <input
                    type="number"
                    min={1}
                    step="any"
                    value={newTarget}
                    onChange={(e) => setNewTarget(e.target.value)}
                    placeholder="50000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono"
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={creating}
                className="w-full py-3.5 bg-blue-600 text-white font-semibold rounded-xl text-sm"
              >
                {creating ? 'Creating Vault...' : 'Create Vault'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Deposit / Withdraw Modal */}
      {actionVault && (
        <div
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4"
          onClick={() => setActionVault(null)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {actionMode === 'deposit' ? 'Add Funds to Vault' : 'Withdraw from Vault'}
                </h3>
                <p className="text-xs text-slate-500">{actionVault.name}</p>
              </div>
              <button
                onClick={() => setActionVault(null)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>

            {actionMode === 'withdraw' ? (
              <div className="space-y-4">
                <WithdrawalSupportNotice />
                <button
                  type="button"
                  onClick={() => setActionVault(null)}
                  className="w-full py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Close
                </button>
              </div>
            ) : (
              <>
                {error && (
                  <div className="mb-3 p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-600 dark:text-red-400">
                    {error}
                  </div>
                )}

                <form onSubmit={handleTransfer} className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1">
                      Wallet Currency
                    </label>
                    <select
                      value={actionCurrency}
                      onChange={(e) => setActionCurrency(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                    >
                      <option value={actionVault.currency}>{actionVault.currency} (Primary)</option>
                      {FIAT_CURRENCIES.filter((f) => f.symbol !== actionVault.currency).map((f) => {
                        const bal = balances.find((b) => b.coin === f.symbol)?.balance || 0;
                        return (
                          <option key={f.symbol} value={f.symbol}>
                            {f.symbol} (Avail: {formatMoney(bal)})
                          </option>
                        );
                      })}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1">
                      Amount ({actionCurrency})
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={actionAmount}
                      onChange={(e) => setActionAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono font-bold text-lg"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="w-full py-3.5 bg-slate-900 dark:bg-blue-600 text-white font-semibold rounded-xl text-sm disabled:opacity-50"
                  >
                    {actionLoading ? 'Processing...' : 'Transfer into Vault'}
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
