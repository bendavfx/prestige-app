import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Calculator, Percent } from 'lucide-react';
import { INVESTMENT_PLANS, formatMoney } from '../data/constants';
import { AtmosphericBackdrop, SapphireWavePattern } from '../components/BrandAssets';

export default function CalculateProfitPage() {
  const [amount, setAmount] = useState('1000');
  const [selectedPlanId, setSelectedPlanId] = useState('basic_cash');

  const plan = INVESTMENT_PLANS.find((p) => p.id === selectedPlanId) || INVESTMENT_PLANS[0];
  const numericAmount = parseFloat(amount) || 0;
  const isValid = numericAmount >= plan.min && numericAmount <= plan.max;

  let dailyProfit = 0;
  let totalProfit = 0;
  if (isValid) {
    if (plan.type === 'daily') {
      dailyProfit = numericAmount * (plan.rate / 100);
      totalProfit = dailyProfit * plan.durationDays;
    } else {
      totalProfit = numericAmount * (plan.rate / 100);
    }
  }

  return (
    <div className="relative min-h-screen bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 py-10 px-4 sm:px-6 lg:px-8 transition-colors">
      <AtmosphericBackdrop />
      <div className="relative z-10 max-w-xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 font-semibold text-sm mb-6 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>

        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl shadow-[0_16px_40px_-16px_rgba(15,23,42,0.2)] border border-slate-200/90 dark:border-slate-800/80 overflow-hidden">
          <div className="relative overflow-hidden bg-gradient-to-br from-[#1C3D8F] via-[#102359] to-[#09122E] px-8 py-10 text-center text-white border-b border-blue-400/20">
            <SapphireWavePattern />
            <div className="relative z-10">
              <div className="w-16 h-16 bg-white/[0.1] border border-white/15 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-inner">
                <Calculator className="w-8 h-8 text-blue-200" />
              </div>
              <h1 className="text-3xl font-bold mb-2">Profit Calculator</h1>
              <p className="text-blue-200/90 text-sm">Model institutional portfolio returns instantly</p>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Investment Amount (USD)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full pl-8 pr-4 py-3 bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-semibold font-mono tabular-nums text-slate-800 dark:text-white"
                    placeholder="Enter amount..."
                  />
                </div>
                {!isValid && amount && (
                  <p className="text-red-500 text-xs mt-2 font-medium">
                    Amount must be between ${plan.min.toLocaleString()} and ${plan.max.toLocaleString()} for this plan.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Select Plan</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {INVESTMENT_PLANS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedPlanId(item.id);
                        if (numericAmount < item.min || numericAmount > item.max) {
                          setAmount(String(item.min));
                        }
                      }}
                      className={`h-full flex flex-col justify-between p-3.5 rounded-2xl border text-left transition-all ${
                        selectedPlanId === item.id
                          ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/40 ring-1 ring-blue-500/40'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="font-bold text-slate-800 dark:text-white text-sm">{item.name}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">
                        {item.rate}% {item.type === 'daily' ? 'Daily' : 'Total'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="relative overflow-hidden mt-8 rounded-3xl p-6 text-white shadow-2xl shadow-blue-950/25 border border-blue-400/20 bg-gradient-to-br from-[#1C3D8F] via-[#102359] to-[#09122E]">
              <SapphireWavePattern />
              <div className="relative z-10">
                <div className="flex items-center gap-2 text-blue-200 mb-4 text-xs font-semibold uppercase tracking-widest">
                  <Percent className="w-4 h-4" />
                  <span>Estimated Returns</span>
                </div>
                <div className="space-y-4">
                  {plan.type === 'daily' && (
                    <div className="flex justify-between items-end gap-2 border-b border-white/10 pb-4">
                      <span className="text-slate-300 text-sm">Daily Profit</span>
                      <span className="text-2xl font-bold font-mono tabular-nums text-emerald-400">
                        ${isValid ? formatMoney(dailyProfit) : '0.00'}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-end gap-2 border-b border-white/10 pb-4">
                    <span className="text-slate-300 text-sm">Total Profit ({plan.duration})</span>
                    <span className="text-2xl font-bold font-mono tabular-nums text-emerald-400">
                      ${isValid ? formatMoney(totalProfit) : '0.00'}
                    </span>
                  </div>
                  <div className="flex justify-between items-end gap-2 pt-2">
                    <span className="text-slate-200 font-medium text-sm">Total Return</span>
                    <span className="text-3xl font-extrabold font-mono tabular-nums text-white">
                      ${isValid ? formatMoney(numericAmount + totalProfit) : '0.00'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <Link
              to="/register"
              className="mt-6 block w-full text-center py-4 bg-gradient-to-r from-[#16347D] to-[#1D4ED8] hover:brightness-110 text-white rounded-2xl font-bold text-base transition-all shadow-lg shadow-blue-600/20"
            >
              Start Investing Now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
