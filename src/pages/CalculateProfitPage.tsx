import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Calculator, Percent } from 'lucide-react';
import { INVESTMENT_PLANS, formatMoney } from '../data/constants';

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
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-blue-600 font-medium mb-8 hover:text-blue-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>

        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-blue-800 px-8 py-10 text-center text-white">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calculator className="w-8 h-8" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Profit Calculator</h1>
            <p className="text-blue-100">Estimate your potential returns instantly</p>
          </div>

          <div className="p-8">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Investment Amount (USD)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-semibold font-mono text-slate-800"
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
                <label className="block text-sm font-semibold text-slate-700 mb-2">Select Plan</label>
                <div className="grid grid-cols-2 gap-3">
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
                      className={`p-3 rounded-xl border text-left transition-all ${
                        selectedPlanId === item.id
                          ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="font-bold text-slate-800 text-sm">{item.name}</div>
                      <div className="text-xs text-slate-500 mt-1 font-mono">
                        {item.rate}% {item.type === 'daily' ? 'Daily' : 'Total'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 bg-slate-900 rounded-2xl p-6 text-white">
              <div className="flex items-center gap-2 text-slate-300 mb-4 text-sm font-medium uppercase tracking-wider">
                <Percent className="w-4 h-4" />
                <span>Estimated Returns</span>
              </div>
              <div className="space-y-4">
                {plan.type === 'daily' && (
                  <div className="flex justify-between items-end border-b border-slate-700 pb-4">
                    <span className="text-slate-400">Daily Profit</span>
                    <span className="text-2xl font-bold font-mono text-emerald-400">
                      ${isValid ? formatMoney(dailyProfit) : '0.00'}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-end border-b border-slate-700 pb-4">
                  <span className="text-slate-400">Total Profit ({plan.duration})</span>
                  <span className="text-2xl font-bold font-mono text-emerald-400">
                    ${isValid ? formatMoney(totalProfit) : '0.00'}
                  </span>
                </div>
                <div className="flex justify-between items-end pt-2">
                  <span className="text-slate-300 font-medium">Total Return</span>
                  <span className="text-3xl font-extrabold font-mono text-white">
                    ${isValid ? formatMoney(numericAmount + totalProfit) : '0.00'}
                  </span>
                </div>
              </div>
            </div>

            <Link
              to="/register"
              className="mt-6 block w-full text-center py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-lg transition-all shadow-lg shadow-blue-600/20"
            >
              Start Investing Now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
