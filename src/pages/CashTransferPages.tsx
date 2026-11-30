import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  Copy,
  Upload,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { FIAT_CURRENCIES, FIAT_USD_VALUES, GIFT_CARD_BRANDS, formatMoney } from '../data/constants';
import { AtmosphericBackdrop, FlagIcon, PaymentBrandMark, RealisticActionIcon } from '../components/BrandAssets';
import { BottomNav } from '../components/LayoutChrome';
import { WithdrawalAgentPanel } from '../components/WithdrawalAgentCard';
import { KycRequiredNotice, isKycVerified } from '../components/KycGate';
import { BeneficiaryItem } from '../types';

export function DepositCashPage() {
  const navigate = useNavigate();
  const { user, addNotification } = useApp();
  const [tab, setTab] = useState<'wire' | 'check' | 'gift'>('wire');
  const [copiedField, setCopiedField] = useState('');

  // Check state
  const [checkAmount, setCheckAmount] = useState('');
  const [checkCurrency, setCheckCurrency] = useState('USD');
  const [checkNumber, setCheckNumber] = useState('');
  const [checkFront, setCheckFront] = useState('');
  const [checkBack, setCheckBack] = useState('');
  const [checkSubmitting, setCheckSubmitting] = useState(false);
  const [checkMessage, setCheckMessage] = useState('');

  // Gift card state
  const [giftBrand, setGiftBrand] = useState(GIFT_CARD_BRANDS[0]);
  const [giftAmount, setGiftAmount] = useState('');
  const [giftCode, setGiftCode] = useState('');
  const [giftSubmitting, setGiftSubmitting] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');

  const copyVal = (label: string, val: string) => {
    navigator.clipboard.writeText(val).catch(() => {});
    setCopiedField(label);
    setTimeout(() => setCopiedField(''), 1800);
  };

  const handleCheckSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckSubmitting(true);
    setCheckMessage('');
    try {
      const res = await api.depositCheck({
        amount: parseFloat(checkAmount),
        currency: checkCurrency,
        checkNumber,
        frontImage: checkFront || 'uploaded-front',
        backImage: checkBack || 'uploaded-back',
      });
      addNotification({ type: 'deposit', coin: checkCurrency, title: 'Mobile Check Submitted', message: res.message });
      setCheckMessage(res.message);
      setCheckAmount('');
      setCheckNumber('');
    } catch (err: unknown) {
      setCheckMessage(err instanceof Error ? err.message : 'Check submission failed');
    } finally {
      setCheckSubmitting(false);
    }
  };

  const handleGiftSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGiftSubmitting(true);
    setGiftMessage('');
    try {
      const res = await api.depositGiftCard({
        brand: giftBrand,
        amount: parseFloat(giftAmount),
        currency: 'USD',
        cardCode: giftCode,
      });
      addNotification({ type: 'deposit', coin: 'USD', title: 'Gift Card Submitted', message: res.message });
      setGiftMessage(res.message);
      setGiftAmount('');
      setGiftCode('');
    } catch (err: unknown) {
      setGiftMessage(err instanceof Error ? err.message : 'Gift card submission failed');
    } finally {
      setGiftSubmitting(false);
    }
  };

  const wireDetails = [
    { label: 'Beneficiary Name', value: user?.name || 'Account Holder' },
    { label: 'SFBNY Account No', value: user?.account_number || '8842109451234567' },
    { label: 'ACH / Wire Routing', value: '021000021' },
    { label: 'SWIFT / BIC Code', value: 'SFBNUS33XXX' },
    { label: 'Correspondent Bank', value: 'Security Finance Bank of New York, 100 Wall St, NY' },
  ];

  return (
    <div className="relative min-h-screen pb-24 bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-30 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
          <ArrowLeft size={18} />
        </button>
        <h1 className="font-bold text-lg">Deposit Cash</h1>
      </div>

      <div className="relative z-10 max-w-md mx-auto p-4 space-y-5">
        {!isKycVerified(user) ? (
          <KycRequiredNotice user={user} action="deposit cash, checks, or gift cards" />
        ) : (
          <>
        <div className="bg-slate-200/70 dark:bg-slate-900 rounded-2xl p-1 grid grid-cols-3 gap-1">
          {[
            { id: 'wire', label: 'Bank Wire', iconName: 'bank' as const },
            { id: 'check', label: 'Check', iconName: 'check_deposit' as const },
            { id: 'gift', label: 'Gift Card', iconName: 'gift_card' as const },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id as typeof tab)}
              className={`min-h-[42px] py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition-all ${
                tab === item.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              <RealisticActionIcon name={item.iconName} size={18} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {tab === 'wire' && (
          <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-5 space-y-4">
            <div>
              <h2 className="font-bold text-base">Direct Wire &amp; ACH Instructions</h2>
              <p className="text-xs text-slate-500 mt-1">
                Transfer funds from any domestic or international bank into your dedicated Security Finance Bank of New York vault.
              </p>
            </div>
            <div className="space-y-3">
              {wireDetails.map((d) => (
                <div key={d.label} className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] text-slate-400">{d.label}</p>
                    <p className="text-xs sm:text-sm font-mono font-semibold truncate">{d.value}</p>
                  </div>
                  <button
                    onClick={() => copyVal(d.label, d.value)}
                    className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-blue-600 shrink-0"
                  >
                    {copiedField === d.label ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'check' && (
          <form onSubmit={handleCheckSubmit} className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-5 space-y-4">
            <h2 className="font-bold text-base">Mobile Check Deposit</h2>
            {checkMessage && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                {checkMessage}
              </div>
            )}
            <div className="grid grid-cols-3 gap-2">
              <div className="min-w-0">
                <label className="block text-xs text-slate-500 mb-1">Currency</label>
                <select
                  value={checkCurrency}
                  onChange={(e) => setCheckCurrency(e.target.value)}
                  className="w-full min-w-0 px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm"
                >
                  {FIAT_CURRENCIES.slice(0, 4).map((f) => (
                    <option key={f.symbol} value={f.symbol}>{f.symbol}</option>
                  ))}
                </select>
              </div>
              <div className="col-span-2 min-w-0">
                <label className="block text-xs text-slate-500 mb-1">Check Amount</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={checkAmount}
                  onChange={(e) => setCheckAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full min-w-0 px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold tabular-nums"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Check Number</label>
              <input
                type="text"
                required
                value={checkNumber}
                onChange={(e) => setCheckNumber(e.target.value)}
                placeholder="e.g. 104829"
                className="w-full min-w-0 px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-mono"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="min-h-[96px] flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-4 text-center cursor-pointer hover:border-blue-500">
                <Upload size={18} className="mx-auto text-slate-400 mb-1" />
                <span className="text-xs font-medium text-slate-500 block">
                  {checkFront ? 'Front Attached' : 'Front of Check'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setCheckFront(e.target.files?.[0]?.name || 'front.jpg')}
                />
              </label>
              <label className="min-h-[96px] flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-4 text-center cursor-pointer hover:border-blue-500">
                <Upload size={18} className="mx-auto text-slate-400 mb-1" />
                <span className="text-xs font-medium text-slate-500 block">
                  {checkBack ? 'Back Attached' : 'Back of Check'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setCheckBack(e.target.files?.[0]?.name || 'back.jpg')}
                />
              </label>
            </div>
            <button
              type="submit"
              disabled={checkSubmitting}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-sm"
            >
              {checkSubmitting ? 'Submitting…' : 'Submit Check Deposit'}
            </button>
          </form>
        )}

        {tab === 'gift' && (
          <form onSubmit={handleGiftSubmit} className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-5 space-y-4">
            <h2 className="font-bold text-base">Redeem Gift Card</h2>
            {giftMessage && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                {giftMessage}
              </div>
            )}
            <div>
              <label className="block text-xs text-slate-500 mb-1">Card Brand</label>
              <select
                value={giftBrand}
                onChange={(e) => setGiftBrand(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm"
              >
                {GIFT_CARD_BRANDS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Face Value (USD)</label>
              <input
                type="number"
                required
                value={giftAmount}
                onChange={(e) => setGiftAmount(e.target.value)}
                placeholder="100.00"
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Redemption Code</label>
              <input
                type="text"
                required
                value={giftCode}
                onChange={(e) => setGiftCode(e.target.value)}
                placeholder="XXXX-XXXX-XXXX"
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-mono"
              />
            </div>
            <button
              type="submit"
              disabled={giftSubmitting}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-sm"
            >
              {giftSubmitting ? 'Validating…' : 'Submit Gift Card'}
            </button>
          </form>
        )}
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

export function SendCashPage() {
  const navigate = useNavigate();
  const { user } = useApp();

  return (
    <div className="relative min-h-screen pb-24 bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-30 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
          <ArrowLeft size={18} />
        </button>
        <h1 className="font-bold text-lg">Send Cash</h1>
      </div>

      <div className="relative z-10 max-w-md mx-auto p-4 space-y-3 mt-2">
        {!isKycVerified(user) ? (
          <KycRequiredNotice user={user} action="withdraw funds" />
        ) : (
          <>
        <button
          onClick={() => navigate('/send-bank-transfer')}
          className="w-full flex items-center gap-4 p-4 bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] hover:border-blue-500 text-left"
        >
          <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
            <RealisticActionIcon name="bank" size={32} />
          </div>
          <div>
            <h2 className="font-bold text-sm">Bank Transfer / Wire</h2>
            <p className="text-xs text-slate-500">ACH, SEPA, Faster Payments & SWIFT wires</p>
          </div>
        </button>

        <button
          onClick={() => navigate('/send-cashapp')}
          className="w-full flex items-center gap-4 p-4 bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] hover:border-emerald-500 text-left"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center shrink-0">
            <PaymentBrandMark brand="cashapp" />
          </div>
          <div className="min-w-0">
            <h2 className="font-bold text-sm">Cash App</h2>
            <p className="text-xs text-slate-500">Send instantly via $Cashtag</p>
          </div>
        </button>

        <button
          onClick={() => navigate('/send-paypal')}
          className="w-full flex items-center gap-4 p-4 bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] hover:border-blue-500 text-left"
        >
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center shrink-0">
            <PaymentBrandMark brand="paypal" />
          </div>
          <div className="min-w-0">
            <h2 className="font-bold text-sm">PayPal</h2>
            <p className="text-xs text-slate-500">Send funds using PayPal email or handle</p>
          </div>
        </button>
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

export function SendBankTransferPage() {
  const navigate = useNavigate();
  const { user, balances } = useApp();
  const [beneficiaries, setBeneficiaries] = useState<BeneficiaryItem[]>([]);
  const [form, setForm] = useState({
    currency: 'USD',
    bankName: '',
    accountNumber: '',
    recipientName: '',
    amount: '',
    narration: '',
    saveBeneficiary: false,
  });

  useEffect(() => {
    api.getBeneficiaries().then(setBeneficiaries).catch(() => {});
  }, []);

  const avail = balances.find((b) => b.coin.toUpperCase() === form.currency)?.balance || 0;

  return (
    <div className="relative min-h-screen pb-24 bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-30 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
          <ArrowLeft size={18} />
        </button>
        <h1 className="font-bold text-lg">Bank Transfer</h1>
      </div>

      <div className="relative z-10 max-w-md mx-auto p-4 space-y-5">
        {!isKycVerified(user) ? (
          <KycRequiredNotice user={user} action="withdraw via bank transfer" />
        ) : (
          <>
        {beneficiaries.length > 0 && (
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
              Saved Beneficiaries
            </span>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {beneficiaries.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      recipientName: b.name,
                      accountNumber: b.account_number,
                      bankName: b.bank_name,
                    }))
                  }
                  className="shrink-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 rounded-xl px-3 py-2 flex items-center gap-2 text-left"
                >
                  <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-xs">
                    {b.name[0]}
                  </div>
                  <div>
                    <p className="text-xs font-semibold">{b.name}</p>
                    <p className="text-[10px] text-slate-400 font-mono">•••{b.account_number.slice(-4)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">

          <div>
            <label className="block text-sm font-medium mb-1">Currency</label>
            <select
              value={form.currency}
              onChange={(e) => setForm((p) => ({ ...p, currency: e.target.value }))}
              className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
            >
              {FIAT_CURRENCIES.map((f) => {
                const b = balances.find((x) => x.coin.toUpperCase() === f.symbol)?.balance || 0;
                return (
                  <option key={f.symbol} value={f.symbol}>
                    {f.symbol} - {f.name} (Bal: {formatMoney(b)})
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Destination Bank Name</label>
            <input
              type="text"
              required
              value={form.bankName}
              onChange={(e) => setForm((p) => ({ ...p, bankName: e.target.value }))}
              placeholder="e.g. JPMorgan Chase"
              className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Account / IBAN Number</label>
            <input
              type="text"
              required
              value={form.accountNumber}
              onChange={(e) => setForm((p) => ({ ...p, accountNumber: e.target.value }))}
              placeholder="Account or IBAN"
              className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-mono"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Recipient Full Name</label>
            <input
              type="text"
              required
              value={form.recipientName}
              onChange={(e) => setForm((p) => ({ ...p, recipientName: e.target.value }))}
              placeholder="Beneficiary name"
              className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <label className="text-sm font-medium">Amount</label>
              <span className="text-xs text-slate-400 tabular-nums">Available: {formatMoney(avail)} {form.currency}</span>
            </div>
            <input
              type="number"
              step="any"
              required
              value={form.amount}
              onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
              placeholder="0.00"
              className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-lg font-bold tabular-nums"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Narration (Optional)</label>
            <input
              type="text"
              value={form.narration}
              onChange={(e) => setForm((p) => ({ ...p, narration: e.target.value }))}
              placeholder="Invoice / Reference"
              className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
            <input
              type="checkbox"
              checked={form.saveBeneficiary}
              onChange={(e) => setForm((p) => ({ ...p, saveBeneficiary: e.target.checked }))}
              className="rounded border-slate-300"
            />
            <span>Save recipient to beneficiaries list</span>
          </label>

          <WithdrawalAgentPanel
            method="Bank Transfer / Wire"
            currency={form.currency}
            amount={form.amount}
            destination={[form.bankName, form.accountNumber, form.recipientName].filter(Boolean).join(' · ')}
            narration={form.narration}
            buttonLabel="Chat with Agent to Withdraw via Bank"
          />
        </div>
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

export function SendPayPalPage() {
  const navigate = useNavigate();
  const { user, balances } = useApp();
  const [tag, setTag] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [amount, setAmount] = useState('');

  const avail = balances.find((b) => b.coin.toUpperCase() === currency)?.balance || 0;

  return (
    <div className="relative min-h-screen pb-24 bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-30 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
          <ArrowLeft size={18} />
        </button>
        <div className="flex items-center gap-3">
          <PaymentBrandMark brand="paypal" />
          <h1 className="font-bold text-lg">Send via PayPal</h1>
        </div>
      </div>

      <div className="relative z-10 max-w-md mx-auto p-4 space-y-5 mt-2">
        {!isKycVerified(user) ? (
          <KycRequiredNotice user={user} action="withdraw via PayPal" />
        ) : (
          <>
        <div>
          <label className="block text-sm font-medium mb-1.5">Recipient&apos;s PayPal Email or Username</label>
          <input
            type="text"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder="e.g. john@email.com or @johndoe"
            className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Currency</label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
          >
            {FIAT_CURRENCIES.map((f) => {
              const b = balances.find((x) => x.coin.toUpperCase() === f.symbol)?.balance || 0;
              return (
                <option key={f.symbol} value={f.symbol}>
                  {f.symbol} - {f.name} (Balance: {formatMoney(b)})
                </option>
              );
            })}
          </select>
        </div>
        <div>
          <div className="flex justify-between mb-1.5">
            <label className="text-sm font-medium">Amount</label>
            <span className="text-xs text-slate-400 tabular-nums">Available: {formatMoney(avail)} {currency}</span>
          </div>
          <input
            type="number"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-lg font-bold tabular-nums"
          />
        </div>
        <WithdrawalAgentPanel
          method="PayPal"
          currency={currency}
          amount={amount}
          destination={tag}
          buttonLabel="Chat with Agent to Withdraw via PayPal"
        />
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

export function SendCashAppPage() {
  const navigate = useNavigate();
  const { user, balances } = useApp();
  const [tag, setTag] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [amount, setAmount] = useState('');

  const avail = balances.find((b) => b.coin.toUpperCase() === currency)?.balance || 0;

  return (
    <div className="relative min-h-screen pb-24 bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-30 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
          <ArrowLeft size={18} />
        </button>
        <div className="flex items-center gap-3">
          <PaymentBrandMark brand="cashapp" />
          <h1 className="font-bold text-lg">Send via Cash App</h1>
        </div>
      </div>

      <div className="relative z-10 max-w-md mx-auto p-4 space-y-5 mt-2">
        {!isKycVerified(user) ? (
          <KycRequiredNotice user={user} action="withdraw via Cash App" />
        ) : (
          <>
        <div>
          <label className="block text-sm font-medium mb-1.5">Recipient&apos;s $Cashtag</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
            <input
              type="text"
              value={tag}
              onChange={(e) => setTag(e.target.value.replace(/^\$/, ''))}
              placeholder="cashtag"
              className="w-full pl-8 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Currency</label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
          >
            {FIAT_CURRENCIES.map((f) => {
              const b = balances.find((x) => x.coin.toUpperCase() === f.symbol)?.balance || 0;
              return (
                <option key={f.symbol} value={f.symbol}>
                  {f.symbol} - {f.name} (Balance: {formatMoney(b)})
                </option>
              );
            })}
          </select>
        </div>
        <div>
          <div className="flex justify-between mb-1.5">
            <label className="text-sm font-medium">Amount</label>
            <span className="text-xs text-slate-400 tabular-nums">Available: {formatMoney(avail)} {currency}</span>
          </div>
          <input
            type="number"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-lg font-bold tabular-nums"
          />
        </div>
        <WithdrawalAgentPanel
          method="Cash App"
          currency={currency}
          amount={amount}
          destination={tag ? `$${tag}` : ''}
          buttonLabel="Chat with Agent to Withdraw via Cash App"
        />
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

export function SwapCashPage() {
  const navigate = useNavigate();
  const { balances, refreshBalances, addNotification } = useApp();
  const [fromCur, setFromCur] = useState('USD');
  const [toCur, setToCur] = useState('EUR');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fromBal = balances.find((b) => b.coin.toUpperCase() === fromCur)?.balance || 0;
  const fromUsd = FIAT_USD_VALUES[fromCur] || 1;
  const toUsd = FIAT_USD_VALUES[toCur] || 1;
  const numAmt = parseFloat(amount) || 0;
  const toAmt = toUsd > 0 ? (numAmt * fromUsd) / toUsd : 0;

  const handleSwap = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (fromCur === toCur) return setError('Select two different currencies');
    if (numAmt <= 0) return setError('Enter an amount');
    if (numAmt > fromBal) return setError(`Insufficient ${fromCur} balance`);
    setLoading(true);
    try {
      const res = await api.swapCash({
        fromCurrency: fromCur,
        toCurrency: toCur,
        fromAmount: numAmt,
        toAmount: toAmt,
      });
      await refreshBalances();
      addNotification({ type: 'swap', coin: toCur, title: 'FX Conversion Complete', message: res.message });
      setSuccess(`Converted ${formatMoney(numAmt)} ${fromCur} → ${formatMoney(toAmt)} ${toCur}`);
      setAmount('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Conversion failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen pb-24 bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-30 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
          <ArrowLeft size={18} />
        </button>
        <h1 className="font-bold text-lg">Swap Cash (FX)</h1>
      </div>

      <form onSubmit={handleSwap} className="relative z-10 max-w-md mx-auto p-4 space-y-4 mt-2">
        {error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs">
            {error}
          </div>
        )}
        {success && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
            {success}
          </div>
        )}

        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-4 space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
            <span className="shrink-0">From Currency</span>
            <button type="button" onClick={() => setAmount(String(fromBal))} className="text-blue-600 dark:text-blue-400 font-semibold tabular-nums truncate">
              Max: {formatMoney(fromBal)} {fromCur}
            </button>
          </div>
          <div className="flex gap-2.5 items-center min-w-0">
            <FlagIcon currency={fromCur} size={32} />
            <select
              value={fromCur}
              onChange={(e) => setFromCur(e.target.value)}
              className="w-24 sm:w-28 shrink-0 px-2.5 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-sm"
            >
              {FIAT_CURRENCIES.map((f) => (
                <option key={f.symbol} value={f.symbol}>{f.symbol}</option>
              ))}
            </select>
            <input
              type="number"
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="flex-1 min-w-0 w-full px-3 sm:px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-lg font-bold tabular-nums text-right focus:border-blue-500 focus:outline-none"
              required
            />
          </div>
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => {
              const p = fromCur;
              setFromCur(toCur);
              setToCur(p);
            }}
            className="w-10 h-10 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
            aria-label="Invert FX currency pair"
          >
            <ArrowLeftRight size={18} className="text-blue-600" />
          </button>
        </div>

        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-4 space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
            <span className="shrink-0">To Currency</span>
            <span className="font-mono truncate text-right">
              1 {fromCur} = {(fromUsd / toUsd).toFixed(4)} {toCur}
            </span>
          </div>
          <div className="flex gap-2.5 items-center min-w-0">
            <FlagIcon currency={toCur} size={32} />
            <select
              value={toCur}
              onChange={(e) => setToCur(e.target.value)}
              className="w-24 sm:w-28 shrink-0 px-2.5 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-sm"
            >
              {FIAT_CURRENCIES.map((f) => (
                <option key={f.symbol} value={f.symbol}>{f.symbol}</option>
              ))}
            </select>
            <div className="flex-1 min-w-0 w-full truncate px-3 sm:px-4 py-3 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-lg font-bold tabular-nums text-right">
              {toAmt > 0 ? formatMoney(toAmt) : '0.00'}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-xl"
        >
          {loading ? 'Converting…' : 'Convert Currency'}
        </button>
      </form>

      <BottomNav />
    </div>
  );
}

export function TransferP2PPage() {
  const navigate = useNavigate();
  const { user, balances } = useApp();
  const [accountNumber, setAccountNumber] = useState('');
  const [lookup, setLookup] = useState<{ name: string; account_number: string; country?: string } | null>(null);
  const [lookupErr, setLookupErr] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [amount, setAmount] = useState('');
  const [narration, setNarration] = useState('');

  const avail = balances.find((b) => b.coin.toUpperCase() === currency)?.balance || 0;

  useEffect(() => {
    if (accountNumber.trim().length >= 10) {
      api
        .lookupAccount(accountNumber.trim())
        .then((res) => {
          setLookup(res);
          setLookupErr('');
        })
        .catch(() => {
          setLookup(null);
          setLookupErr('Account number not found');
        });
    } else {
      setLookup(null);
      setLookupErr('');
    }
  }, [accountNumber]);

  return (
    <div className="relative min-h-screen pb-24 bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-30 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="font-bold text-lg leading-tight">Security Finance P2P Transfer</h1>
          <p className="text-xs text-slate-500">Zero-fee instant account-to-account transfer</p>
        </div>
      </div>

      <div className="relative z-10 max-w-md mx-auto p-4 space-y-5 mt-2">
        {!isKycVerified(user) ? (
          <KycRequiredNotice user={user} action="transfer or withdraw funds" />
        ) : (
          <>

        <div>
          <label className="block text-sm font-medium mb-1.5">Recipient SFBNY Account No</label>
          <input
            type="text"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            placeholder="10-digit account number"
            className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-mono text-sm"
          />
          {lookup && (
            <div className="mt-2 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center gap-2 text-emerald-700 dark:text-emerald-400 text-xs font-semibold">
              <UserCheck size={16} />
              <span>Verified: {lookup.name} ({lookup.country || 'Verified Client'})</span>
            </div>
          )}
          {lookupErr && accountNumber.length >= 10 && (
            <p className="text-xs text-red-500 mt-1.5">{lookupErr}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Currency</label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
          >
            {FIAT_CURRENCIES.map((f) => {
              const b = balances.find((x) => x.coin.toUpperCase() === f.symbol)?.balance || 0;
              return (
                <option key={f.symbol} value={f.symbol}>
                  {f.symbol} - {f.name} (Bal: {formatMoney(b)})
                </option>
              );
            })}
          </select>
        </div>

        <div>
          <div className="flex justify-between mb-1.5">
            <label className="text-sm font-medium">Amount</label>
            <span className="text-xs text-slate-400 tabular-nums">Available: {formatMoney(avail)} {currency}</span>
          </div>
          <input
            type="number"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-lg font-bold tabular-nums"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Narration</label>
          <input
            type="text"
            value={narration}
            onChange={(e) => setNarration(e.target.value)}
            placeholder="Payment note"
            className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
          />
        </div>

        <WithdrawalAgentPanel
          method="Security Finance P2P Transfer"
          currency={currency}
          amount={amount}
          destination={lookup ? `${lookup.name} (${accountNumber})` : accountNumber}
          narration={narration}
          buttonLabel="Chat with Agent for P2P Transfer"
        />
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
