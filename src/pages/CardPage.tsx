import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Snowflake,
  Unlock,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { CardItem } from '../types';
import { LoadingSpinner, PinModal } from '../components/LayoutChrome';
import {
  AtmosphericBackdrop,
  ContactlessWaves,
  PaymentBrandMark,
  RealisticEmvChip,
  SapphireWavePattern,
} from '../components/BrandAssets';
import { CRYPTO_COINS, formatMoney } from '../data/constants';

export function CardPage() {
  const navigate = useNavigate();
  const { user, setShowCardSuccess } = useApp();
  const [cards, setCards] = useState<CardItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [flipped, setFlipped] = useState(false);

  // Reveal details state
  const [revealed, setRevealed] = useState<{ full_number: string; cvv: string; expiry: string } | null>(null);
  const [copiedNum, setCopiedNum] = useState(false);

  // PIN authorization state
  const [pinAction, setPinAction] = useState<'reveal' | 'freeze' | null>(null);
  const [pinLoading, setPinLoading] = useState(false);
  const [pinError, setPinError] = useState('');

  // Issue New Card Modal
  const [showCreate, setShowCreate] = useState(false);
  const [cardType, setCardType] = useState<'virtual' | 'physical'>('virtual');
  const [cardBrand, setCardBrand] = useState<'mastercard' | 'visa'>('mastercard');
  const [paymentMethod, setPaymentMethod] = useState<'fiat' | 'crypto'>('fiat');
  const [paymentCoin, setPaymentCoin] = useState('USDT');
  const [deliveryStreet, setDeliveryStreet] = useState('');
  const [deliveryState, setDeliveryState] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  // Settings feedback
  const [savingSetting, setSavingSetting] = useState('');
  const limitSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (limitSaveTimerRef.current) clearTimeout(limitSaveTimerRef.current);
    };
  }, []);

  const loadCards = useCallback(async () => {
    try {
      const list = await api.getCards();
      setCards(list);
      setSelectedIndex((prev) => (prev >= list.length ? 0 : prev));
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCards();
  }, [loadCards]);

  const activeCard = cards[selectedIndex] || null;

  const handlePinConfirm = async (pin: string) => {
    if (!activeCard || !pinAction) return;
    setPinLoading(true);
    setPinError('');
    try {
      if (pinAction === 'reveal') {
        const res = await api.revealCard({ cardId: activeCard.id, pin });
        setRevealed(res);
      } else if (pinAction === 'freeze') {
        const res = await api.toggleCardStatus(activeCard.id, pin);
        setCards((prev) =>
          prev.map((c) => (c.id === activeCard.id ? { ...c, status: res.status } : c))
        );
      }
      setPinAction(null);
    } catch (err) {
      setPinError(err instanceof Error ? err.message : 'Authorization failed');
    } finally {
      setPinLoading(false);
    }
  };

  const handleToggleSetting = async (field: 'online_payments' | 'international_payments' | 'atm_withdrawals') => {
    if (!activeCard) return;
    const nextVal = !activeCard[field];
    setSavingSetting(field);
    try {
      await api.updateCardSettings(activeCard.id, { [field]: nextVal });
      setCards((prev) =>
        prev.map((c) => (c.id === activeCard.id ? { ...c, [field]: nextVal } : c))
      );
    } finally {
      setSavingSetting('');
    }
  };

  const handleLimitChange = (daily_limit: number) => {
    if (!activeCard) return;
    const cardId = activeCard.id;
    setCards((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, daily_limit } : c))
    );
    if (limitSaveTimerRef.current) clearTimeout(limitSaveTimerRef.current);
    limitSaveTimerRef.current = setTimeout(() => {
      api.updateCardSettings(cardId, { daily_limit }).catch(() => {});
    }, 350);
  };

  const handleIssueCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cardType === 'physical' && (!deliveryStreet.trim() || !deliveryState.trim())) {
      setCreateError('Please enter your delivery street address and state/province.');
      return;
    }
    setCreating(true);
    setCreateError('');
    try {
      const res = await api.createCard({
        cardType,
        cardBrand,
        paymentMethod,
        paymentCoin,
        deliveryStreet: cardType === 'physical' ? deliveryStreet : undefined,
        deliveryState: cardType === 'physical' ? deliveryState : undefined,
      });
      const nextIndex = cards.length;
      setCards((prev) => [...prev, res.card]);
      setSelectedIndex(nextIndex);
      setRevealed(null);
      setShowCreate(false);
      setShowCardSuccess(true);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Failed to issue card');
    } finally {
      setCreating(false);
    }
  };

  const copyCardNumber = async () => {
    if (!revealed) return;
    await navigator.clipboard.writeText(revealed.full_number.replace(/\s+/g, '')).catch(() => {});
    setCopiedNum(true);
    setTimeout(() => setCopiedNum(false), 1800);
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="relative min-h-screen bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 pb-24 transition-colors">
      <AtmosphericBackdrop />

      <div className="sticky top-0 z-20 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="w-9 h-9 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="font-bold text-lg text-slate-900 dark:text-white">Security Finance Cards</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Virtual &amp; Physical Institutional Debit</p>
          </div>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="px-3.5 py-2 bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm hover:opacity-95 transition-opacity"
        >
          <Plus size={14} /> Issue Card
        </button>
      </div>

      <div className="relative z-10 max-w-2xl mx-auto p-4 sm:p-6 space-y-6">
        {cards.length > 1 && (
          <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
            {cards.map((c, idx) => (
              <button
                key={c.id}
                onClick={() => {
                  setSelectedIndex(idx);
                  setRevealed(null);
                  setFlipped(false);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border whitespace-nowrap shrink-0 transition-all flex items-center gap-2 ${
                  idx === selectedIndex
                    ? 'bg-gradient-to-r from-[#1C3D8F] to-[#09122E] text-white border-blue-400/30 shadow-md'
                    : 'bg-white/95 dark:bg-[#0D1528]/95 text-slate-600 dark:text-slate-300 border-slate-200/90 dark:border-slate-800/80'
                }`}
              >
                <span
                  className={`w-5 h-3.5 rounded-[3px] shrink-0 border border-white/20 ${
                    c.card_brand === 'visa'
                      ? 'bg-gradient-to-br from-[#1C3D8F] to-[#09122E]'
                      : 'bg-gradient-to-br from-slate-800 to-slate-950'
                  }`}
                />
                <span>
                  {c.card_brand.toUpperCase()} •••• {c.masked_number.slice(-4)} ({c.card_type})
                </span>
              </button>
            ))}
          </div>
        )}

        {!activeCard ? (
          <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl p-8 border border-slate-200/90 dark:border-slate-800/80 shadow-[0_12px_36px_-16px_rgba(15,23,42,0.18)] text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#1C3D8F] to-[#09122E] text-white flex items-center justify-center mx-auto shadow-lg">
              <CreditCard size={28} />
            </div>
            <div>
              <h2 className="font-bold text-lg text-slate-900 dark:text-white">No Card Issued Yet</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
                Issue an instant virtual card for global online settlements or order an embossed metal physical card.
              </p>
            </div>
            <button
              onClick={() => setShowCreate(true)}
              className="px-6 py-3 bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] text-white font-semibold rounded-xl text-sm shadow-md"
            >
              Issue Your First Card
            </button>
          </div>
        ) : (
          <>
            {/* 3D Realistic Metallic Card Stage */}
            <div className="max-w-md mx-auto">
              <div
                role="button"
                tabIndex={0}
                aria-label={flipped ? 'Show card front' : 'Flip card to view back'}
                onClick={() => setFlipped((f) => !f)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setFlipped((f) => !f);
                  }
                }}
                className="relative h-56 sm:h-64 cursor-pointer select-none focus:outline-none"
                style={{ perspective: '1200px' }}
              >
                <div
                  className="w-full h-full relative"
                  style={{
                    transformStyle: 'preserve-3d',
                    transition: 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1)',
                    transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                  }}
                >
                  {/* Realistic Card Front */}
                  <div
                    className="absolute inset-0 rounded-[24px]"
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      transform: 'rotateY(0deg) translateZ(1px)',
                      zIndex: flipped ? 0 : 2,
                      pointerEvents: flipped ? 'none' : 'auto',
                      opacity: flipped ? 0 : 1,
                      transition: 'opacity 80ms ease 190ms',
                    }}
                  >
                    <div
                      className={`relative w-full h-full rounded-[24px] p-6 text-white shadow-[0_24px_50px_-14px_rgba(9,18,46,0.65)] border border-white/15 flex flex-col justify-between overflow-hidden ${
                        activeCard.card_brand === 'visa'
                          ? 'bg-gradient-to-br from-[#1C3D8F] via-[#102359] to-[#070E24]'
                          : 'bg-gradient-to-br from-[#1E293B] via-[#0F172A] to-[#050A14]'
                      }`}
                    >
                      <SapphireWavePattern className={activeCard.card_brand === 'visa' ? 'opacity-60' : 'opacity-35'} />
                      {/* Specular Brushed Sheen */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.06] to-white/[0.12]"
                      />

                      <div className="flex items-start justify-between relative z-10">
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.22em] text-blue-200/90 font-semibold">
                            Security Finance Bank of New York
                          </p>
                          <p className="text-xs font-medium text-white/85 mt-0.5 capitalize">
                            {activeCard.card_type} Private Debit
                          </p>
                        </div>
                        <PaymentBrandMark brand={activeCard.card_brand} className="h-8 text-xl drop-shadow" />
                      </div>

                      <div className="flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-3">
                          <RealisticEmvChip platinum={activeCard.card_brand === 'mastercard'} />
                          <ContactlessWaves className="text-white/75" />
                        </div>
                        <span className="text-[10px] font-mono tracking-widest text-blue-200/75 uppercase">
                          {activeCard.status === 'frozen' ? 'FROZEN' : 'WORLD ELITE'}
                        </span>
                      </div>

                      <div className="space-y-3 relative z-10">
                        <p className="font-mono text-lg sm:text-[22px] tracking-[0.17em] font-semibold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                          {revealed ? revealed.full_number : activeCard.masked_number}
                        </p>
                        <div className="flex items-end justify-between text-xs">
                          <div className="min-w-0">
                            <p className="text-[9px] text-slate-300/80 uppercase tracking-widest">Cardholder</p>
                            <p className="font-semibold tracking-[0.12em] uppercase text-white/95 truncate mt-0.5">
                              {activeCard.holder_name || user?.name || 'CARDHOLDER'}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-[9px] text-slate-300/80 uppercase tracking-widest">Valid Thru</p>
                            <p className="font-mono font-semibold text-white/95 mt-0.5">
                              {revealed?.expiry || activeCard.expiry}
                            </p>
                          </div>
                        </div>
                      </div>

                      {activeCard.status === 'frozen' && (
                        <div className="absolute inset-0 bg-slate-950/75 flex items-center justify-center z-20">
                          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-500/20 border border-sky-400/50 text-sky-200 font-bold text-xs uppercase tracking-wider">
                            <Snowflake size={15} /> Card Temporarily Frozen
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Realistic Card Back */}
                  <div
                    className="absolute inset-0 rounded-[24px]"
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg) translateZ(1px)',
                      zIndex: flipped ? 2 : 0,
                      pointerEvents: flipped ? 'auto' : 'none',
                      opacity: flipped ? 1 : 0,
                      transition: 'opacity 80ms ease 190ms',
                    }}
                  >
                    <div className="relative w-full h-full rounded-[24px] bg-gradient-to-br from-[#17223B] via-[#0D1528] to-[#060B18] border border-white/15 text-white shadow-[0_24px_50px_-14px_rgba(9,18,46,0.65)] flex flex-col justify-between py-5 overflow-hidden">
                      {/* Magnetic Stripe */}
                      <div className="h-11 bg-gradient-to-r from-[#04070E] via-[#1C2433] to-[#04070E] w-full border-y border-white/10" />

                      <div className="px-6 space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="flex-1 bg-gradient-to-r from-slate-100 via-slate-200 to-slate-100 text-slate-900 rounded-lg px-3.5 py-2 flex items-center justify-between shadow-inner">
                            <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 italic">
                              Authorized Signature
                            </span>
                            <div className="flex items-center gap-2 pl-3 border-l border-slate-300">
                              <span className="text-[9px] uppercase text-slate-500 font-semibold">CVV</span>
                              <span className="font-mono font-bold text-sm text-slate-900">
                                {revealed ? revealed.cvv : '•••'}
                              </span>
                            </div>
                          </div>

                          {/* Holographic Security Seal */}
                          <div className="w-11 h-8 rounded-md bg-gradient-to-br from-cyan-300/40 via-indigo-400/40 to-emerald-300/40 border border-white/30 flex items-center justify-center shrink-0">
                            <ShieldCheck size={16} className="text-white/90" />
                          </div>
                        </div>

                        <p className="text-[10px] text-slate-300/80 leading-relaxed">
                          Issued by Security Finance Bank of New York N.A. Subject to Institutional Cardholder Agreement. 24/7 Private Desk: +1 (800) 555-0194.
                        </p>
                      </div>

                      <div className="px-6 flex justify-between items-center text-[10px] text-blue-200/75 font-mono">
                        <span>TAP TO FLIP FRONT</span>
                        <span>EMV · NFC SECURE</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-center text-[11px] text-slate-500 dark:text-slate-400 mt-3">
                Tap card surface to flip between front &amp; back
              </p>
            </div>

            {/* Quick Card Controls */}
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => {
                  if (revealed) {
                    setRevealed(null);
                  } else {
                    setPinError('');
                    setPinAction('reveal');
                  }
                }}
                className="h-full min-w-0 bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] rounded-2xl p-3.5 flex flex-col items-center justify-center text-center gap-2 hover:border-blue-500 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  {revealed ? <EyeOff size={18} /> : <Eye size={18} />}
                </div>
                <span className="text-xs font-semibold leading-tight text-slate-800 dark:text-slate-200">
                  {revealed ? 'Hide Details' : 'Reveal Details'}
                </span>
              </button>

              <button
                onClick={() => {
                  setPinError('');
                  setPinAction('freeze');
                }}
                className="h-full min-w-0 bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] rounded-2xl p-3.5 flex flex-col items-center justify-center text-center gap-2 hover:border-blue-500 transition-colors"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    activeCard.status === 'frozen'
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600'
                      : 'bg-sky-50 dark:bg-sky-950/60 text-sky-600'
                  }`}
                >
                  {activeCard.status === 'frozen' ? <Unlock size={18} /> : <Snowflake size={18} />}
                </div>
                <span className="text-xs font-semibold leading-tight text-slate-800 dark:text-slate-200">
                  {activeCard.status === 'frozen' ? 'Unfreeze Card' : 'Freeze Card'}
                </span>
              </button>

              <button
                onClick={() => setFlipped((f) => !f)}
                className="h-full min-w-0 bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] rounded-2xl p-3.5 flex flex-col items-center justify-center text-center gap-2 hover:border-blue-500 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0">
                  <Lock size={18} />
                </div>
                <span className="text-xs font-semibold leading-tight text-slate-800 dark:text-slate-200">
                  {flipped ? 'Show Front' : 'View CVV'}
                </span>
              </button>
            </div>

            {revealed && (
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#17337A] via-[#0F204F] to-[#09122E] text-white border border-blue-400/25 shadow-lg p-4 flex flex-wrap items-center justify-between gap-3">
                <SapphireWavePattern className="opacity-35" />
                <div className="relative z-10 min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-blue-200/85 font-semibold">
                    Unmasked Card Credentials
                  </p>
                  <p className="font-mono text-sm font-bold text-white mt-0.5 break-words">
                    {revealed.full_number} · EXP {revealed.expiry} · CVV {revealed.cvv}
                  </p>
                </div>
                <button
                  onClick={copyCardNumber}
                  className="relative z-10 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/15 text-xs font-semibold flex items-center gap-1.5 text-white shrink-0"
                >
                  {copiedNum ? <Check size={14} className="text-emerald-300" /> : <Copy size={14} />}
                  {copiedNum ? 'Copied' : 'Copy'}
                </button>
              </div>
            )}

            {/* Spending Limit & Security Controls */}
            <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-5 space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">Daily Spending Limit</span>
                  <span className="font-mono font-bold text-sm text-blue-600 dark:text-blue-400">
                    ${formatMoney(activeCard.daily_limit)}
                  </span>
                </div>
                <input
                  type="range"
                  min={1000}
                  max={100000}
                  step={1000}
                  value={activeCard.daily_limit}
                  onChange={(e) => handleLimitChange(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-400 font-mono mt-1">
                  <span>$1,000</span>
                  <span>$50,000</span>
                  <span>$100,000</span>
                </div>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-slate-100 dark:border-slate-800 pt-2">
                {[
                  {
                    field: 'online_payments' as const,
                    label: 'Online & E-Commerce Payments',
                    desc: 'Enable global web & digital wallet checkouts',
                    icon: ShoppingCart,
                    enabled: activeCard.online_payments,
                  },
                  {
                    field: 'international_payments' as const,
                    label: 'International Multi-Currency',
                    desc: 'Zero FX markup across 150+ currencies',
                    icon: Globe,
                    enabled: activeCard.international_payments,
                  },
                  {
                    field: 'atm_withdrawals' as const,
                    label: 'Global ATM Cash Withdrawals',
                    desc: 'Withdraw cash at partner terminals worldwide',
                    icon: Wallet,
                    enabled: activeCard.atm_withdrawals,
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.field} className="py-3.5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                          <Icon size={17} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.label}</p>
                          <p className="text-xs text-slate-500">{item.desc}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={savingSetting === item.field}
                        onClick={() => handleToggleSetting(item.field)}
                        className={`w-12 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
                          item.enabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                        }`}
                        aria-label={item.label}
                      >
                        <div
                          className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                            item.enabled ? 'translate-x-6' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {activeCard.delivery_address && (
              <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-4 flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
                <ShieldCheck size={18} className="text-emerald-600 shrink-0" />
                <span>Physical card dispatch address: {activeCard.delivery_address}</span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Issue New Card Modal */}
      {showCreate && (
        <div
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4"
          onClick={() => setShowCreate(false)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Issue Security Finance Card</h3>
                <p className="text-xs text-slate-500">Select tier, network brand, and settlement method</p>
              </div>
              <button
                onClick={() => setShowCreate(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>

            {createError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-600 dark:text-red-400">
                {createError}
              </div>
            )}

            <form onSubmit={handleIssueCard} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-2">Card Format</label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setCardType('virtual')}
                    className={`h-full p-3 rounded-xl border text-left transition-all ${
                      cardType === 'virtual'
                        ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-900 dark:text-white">Virtual Card</p>
                    <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Instant • Free</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCardType('physical')}
                    className={`h-full p-3 rounded-xl border text-left transition-all ${
                      cardType === 'physical'
                        ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-900 dark:text-white">Physical Metal</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">Express Courier</p>
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-2">Card Network</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['mastercard', 'visa'] as const).map((brand) => (
                    <button
                      key={brand}
                      type="button"
                      onClick={() => setCardBrand(brand)}
                      className={`h-full p-3 rounded-xl border text-center text-xs font-bold uppercase ${
                        cardBrand === brand
                          ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {brand}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-2">Funding Source</label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('fiat')}
                    className={`h-full p-2.5 rounded-xl border text-xs font-semibold ${
                      paymentMethod === 'fiat'
                        ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-blue-600'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    USD Fiat Wallet
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('crypto')}
                    className={`h-full p-2.5 rounded-xl border text-xs font-semibold ${
                      paymentMethod === 'crypto'
                        ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-blue-600'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    Crypto Settlement
                  </button>
                </div>
              </div>

              {paymentMethod === 'crypto' && (
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1.5">Settlement Asset</label>
                  <select
                    value={paymentCoin}
                    onChange={(e) => setPaymentCoin(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    {Array.from(new Set(CRYPTO_COINS.map((c) => c.symbol))).map((sym) => (
                      <option key={sym} value={sym}>
                        {sym}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {cardType === 'physical' && (
                <div className="space-y-3 pt-1">
                  <div>
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1">
                      Delivery Street Address
                    </label>
                    <input
                      type="text"
                      value={deliveryStreet}
                      onChange={(e) => setDeliveryStreet(e.target.value)}
                      placeholder="450 Lexington Avenue, Suite 1800"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1">
                      City / State / Country
                    </label>
                    <input
                      type="text"
                      value={deliveryState}
                      onChange={(e) => setDeliveryState(e.target.value)}
                      placeholder="New York, NY, USA"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                      required
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={creating}
                className="w-full py-3.5 bg-slate-900 dark:bg-blue-600 text-white font-semibold rounded-xl text-sm disabled:opacity-50"
              >
                {creating ? 'Issuing Card...' : 'Confirm & Issue Card'}
              </button>
            </form>
          </div>
        </div>
      )}

      <PinModal
        isOpen={pinAction !== null}
        title={pinAction === 'reveal' ? 'Reveal Card Credentials' : activeCard?.status === 'frozen' ? 'Unfreeze Card' : 'Freeze Card'}
        loading={pinLoading}
        error={pinError}
        onConfirm={handlePinConfirm}
        onClose={() => setPinAction(null)}
      />
    </div>
  );
}
