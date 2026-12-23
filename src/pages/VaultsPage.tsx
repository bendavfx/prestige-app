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
import {
  AtmosphericBackdrop,
  FlagIcon,
  RealisticActionIcon,
  SapphireWavePattern,
} from '../components/BrandAssets';
import { WithdrawalAgentPanel } from '../components/WithdrawalAgentCard';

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
            <h1 className="font-bold text-lg text-slate-900 dark:text-white">Savings Vaults</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Goal-oriented multi-currency treasury pockets</p>
          </div>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="px-3.5 py-2 bg-gradient-to-r from-[#16347D] to-[#1D4ED8] hover:brightness-110 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm"
        >
          <Plus size={14} /> New Vault
        </button>
      </div>

      <div className="relative z-10 max-w-2xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="relative overflow-hidden rounded-3xl p-6 text-white shadow-2xl shadow-blue-950/25 border border-blue-400/20 bg-gradient-to-br from-[#1C3D8F] via-[#102359] to-[#09122E] flex items-center justify-between">
          <SapphireWavePattern />
          <div className="relative z-10">
            <p className="text-xs uppercase tracking-widest text-blue-300 font-semibold">Total Locked Reserves</p>
            <p className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums mt-1">${formatMoney(totalUsdLocked)}</p>
            <p className="text-xs text-slate-300 mt-1">{vaults.length} Active Goal Vaults</p>
          </div>
          <div className="relative z-10 w-14 h-14 rounded-2xl bg-white/[0.08] border border-white/15 flex items-center justify-center shadow-inner shrink-0">
            <RealisticActionIcon name="vault" size={34} />
          </div>
        </div>

        {vaults.length === 0 ? (
          <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] p-8 text-center space-y-3">
            <PiggyBank size={32} className="mx-auto text-blue-500" />
            <h2 className="font-bold text-base text-slate-900 dark:text-white">No Savings Vaults Yet</h2>
            <p className="text-xs text-slate-500">Create dedicated pockets for reserve funds, real estate, or treasury goals.</p>
            <button
              onClick={() => setShowCreate(true)}
              className="px-5 py-2.5 bg-gradient-to-r from-[#16347D] to-[#1D4ED8] text-white rounded-xl text-xs font-semibold shadow-sm"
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
                  className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <FlagIcon currency={vault.currency} size={38} />
                      <div className="min-w-0">
                        <h3 className="font-bold text-base text-slate-900 dark:text-white truncate">{vault.name}</h3>
                        <p className="text-xs text-slate-500 font-mono truncate">
                          Goal: {formatMoney(vault.target_amount)} {vault.currency}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(vault.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors shrink-0"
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
                      className="flex-1 min-h-[40px] py-2.5 rounded-xl bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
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
                      className="flex-1 min-h-[40px] py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5"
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
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-slate-950/65 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setShowCreate(false)}
        >
          <div
            className="w-full max-w-md bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-slate-200/90 dark:border-slate-800/80"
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
                <div className="min-w-0">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1">Currency</label>
                  <select
                    value={newCurrency}
                    onChange={(e) => setNewCurrency(e.target.value)}
                    className="w-full min-w-0 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    {FIAT_CURRENCIES.map((f) => (
                      <option key={f.symbol} value={f.symbol}>
                        {f.symbol}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="min-w-0">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1">Target Amount</label>
                  <input
                    type="number"
                    min={1}
                    step="any"
                    value={newTarget}
                    onChange={(e) => setNewTarget(e.target.value)}
                    placeholder="50000"
                    className="w-full min-w-0 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold tabular-nums"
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
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-slate-950/65 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setActionVault(null)}
        >
          <div
            className="w-full max-w-md bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-slate-200/90 dark:border-slate-800/80"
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
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1">
                    Withdrawal Amount ({actionVault.currency})
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={actionAmount}
                    onChange={(e) => setActionAmount(e.target.value)}
                    placeholder={String(actionVault.current_balance || '0.00')}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold tabular-nums text-lg"
                  />
                  <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                    Locked Vault Balance: {formatMoney(actionVault.current_balance)} {actionVault.currency}
                  </p>
                </div>
                <WithdrawalAgentPanel
                  method={`Savings Vault (${actionVault.name})`}
                  currency={actionVault.currency}
                  amount={actionAmount}
                  destination={`Primary ${actionVault.currency} Account`}
                  buttonLabel="Chat with Agent to Withdraw Vault"
                  availableBalance={actionVault.current_balance}
                />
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
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold tabular-nums text-lg"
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
