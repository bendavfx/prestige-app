import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clock,
  CreditCard,
  Gem,
  Globe,
  Landmark,
  Lock,
  Mail,
  Menu,
  Percent,
  Phone,
  PiggyBank,
  ShieldCheck,
  Star,
  TrendingDown,
  TrendingUp,
  X,
  BarChart3,
  Bitcoin,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HERO_IMAGES, SERVICE_IMAGES, UNIQUE_CRYPTO_SYMBOLS, formatMoney } from '../data/constants';
import {
  BrandLogo,
  CoinIcon,
  ContactlessWaves,
  FlagIcon,
  PaymentBrandMark,
  RealisticEmvChip,
  SapphireWavePattern,
  UserAvatar,
} from '../components/BrandAssets';

function TypewriterBrandTitle() {
  const fullText = 'Security Finance Bank of New York';
  const [count, setCount] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return fullText.length;
    }
    return 0;
  });

  useEffect(() => {
    if (count >= fullText.length) return;
    const timer = setTimeout(() => {
      setCount((c) => c + 1);
    }, 55);
    return () => clearTimeout(timer);
  }, [count, fullText.length]);

  return (
    <div className="mb-3 inline-flex items-center justify-center min-h-[28px]">
      <span className="text-sm sm:text-base font-bold tracking-[0.2em] uppercase text-blue-300 drop-shadow-sm">
        {fullText.slice(0, count)}
      </span>
      <span
        aria-hidden="true"
        className="ml-1 inline-block w-[2px] h-4 sm:h-5 bg-blue-400 animate-caret-blink align-middle"
      />
    </div>
  );
}

function ScrollReveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return true;
    }
    return false;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out will-change-transform ${
        visible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-6 scale-[0.985]'
      } ${className}`}
    >
      {children}
    </div>
  );
}

function HeroLoanEstimator() {
  const [amount, setAmount] = useState('10000');
  const [days, setDays] = useState('90');
  const amt = Math.max(0, parseFloat(amount) || 0);
  const d = Math.max(1, parseInt(days, 10) || 30);
  const interest = amt * 0.05 * (d / 180);
  const total = amt + interest;

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20 text-left text-white max-w-md mx-auto">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-blue-300">Instant Credit Estimator</span>
        <span className="text-xs font-mono text-emerald-300">5.0% APR</span>
      </div>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="min-w-0">
          <label className="block text-[11px] text-slate-300 mb-1">Amount (USD)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min={500}
            max={500000}
            className="w-full min-w-0 px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-sm font-mono text-white focus:outline-none focus:border-blue-400"
          />
        </div>
        <div className="min-w-0">
          <label className="block text-[11px] text-slate-300 mb-1">Duration (Days)</label>
          <select
            value={days}
            onChange={(e) => setDays(e.target.value)}
            className="w-full min-w-0 px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-sm text-white focus:outline-none focus:border-blue-400"
          >
            <option value="30">30 Days</option>
            <option value="60">60 Days</option>
            <option value="90">90 Days</option>
            <option value="180">180 Days</option>
          </select>
        </div>
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-white/15 text-xs">
        <span className="text-slate-300">Total Repayment:</span>
        <span className="text-base font-bold font-mono text-emerald-400">${formatMoney(total)}</span>
      </div>
    </div>
  );
}

const HERO_SLIDES = [
  {
    image: HERO_IMAGES.investment,
    title: 'MORE THAN JUST',
    highlight: 'INVESTMENT',
    subtitle: 'Structured fixed-income and digital asset portfolios starting from $200',
  },
  {
    image: HERO_IMAGES.banking,
    title: 'SECURE DIGITAL',
    highlight: 'BANKING',
    subtitle: 'Manage your multi-currency & crypto assets with bank-grade security',
  },
  {
    image: HERO_IMAGES.trading,
    title: 'CRYPTO &',
    highlight: 'TRADING',
    subtitle: 'Real-time market liquidity and instant institutional execution',
  },
];

const HERO_TABS = [
  { label: 'Banking', icon: Landmark },
  { label: 'Crypto Trading', icon: BarChart3 },
  { label: 'Loans', icon: PiggyBank },
];

const SERVICE_CARDS = [
  {
    title: 'Crypto Trading',
    desc: 'Buy, sell, and swap major cryptocurrencies across Bitcoin, Ethereum, Solana, and Layer-2 networks with real-time pricing.',
    image: SERVICE_IMAGES.crypto,
    icon: Bitcoin,
    color: 'from-orange-500 to-amber-600',
  },
  {
    title: 'Personal Loans',
    desc: 'Access instant personal and collateralized credit lines up to $500,000 with 5% interest and flexible repayment up to 180 days.',
    image: SERVICE_IMAGES.loans,
    icon: CreditCard,
    color: 'from-emerald-500 to-teal-600',
  },
  {
    title: 'Wealth Management',
    desc: 'Algorithmic portfolio allocation and dedicated yield vaults engineered for capital preservation and steady returns.',
    image: SERVICE_IMAGES.wealth,
    icon: Gem,
    color: 'from-blue-600 to-indigo-700',
  },
];

const OFFER_PLANS = [
  { name: 'Basic Cash', rate: '1.5', period: 'Daily', min: '$200', max: '$9,999', duration: '5 Days', withdrawal: 'Desk-Verified Payout', featured: false },
  { name: 'Basic Crypto', rate: '1.5', period: 'Daily', min: '$10,000', max: '$29,999', duration: '10 Days', withdrawal: 'Desk-Verified Payout', featured: true },
  { name: 'Cash Pro', rate: '10', period: 'after 7 Days', min: '$30,000', max: '$49,999', duration: '7 Days', withdrawal: 'Desk-Verified Payout', featured: false },
  { name: 'Crypto Plan', rate: '1.4', period: 'Daily', min: '$50,000', max: '$90,999', duration: '14 Days', withdrawal: 'Desk-Verified Payout', featured: false },
];

const HOME_REVIEWS = [
  { name: 'Michael Lindqvist · Portfolio Advisor', country: 'SE · Sweden', rating: 5, text: 'Consistent reporting and clear settlement records across our multi-currency accounts. Desk support responds promptly.', date: '2026-07-28' },
  { name: 'Elena Dervishi · Managing Director', country: 'AL · Albania', rating: 5, text: 'Steady fixed-income allocations on my treasury reserve; planning to expand into the Cash Pro mandate.', date: '2026-07-27' },
  { name: 'David Whitmore · Fixed-Income Investor', country: 'UK · United Kingdom', rating: 5, text: 'International settlements cleared cleanly with transparent FX conversion rates and statements.', date: '2026-07-26' },
  { name: 'Carlos Mendes · Operations Principal', country: 'BR · Brazil', rating: 5, text: 'Gestão transparente de múltiplas moedas e extratos consolidados muito úteis para nossa contabilidade.', date: '2026-07-25' },
  { name: 'Sarah Okafor · Import/Export Director', country: 'KE · Kenya', rating: 4, text: 'Support desk answered our cross-border wire documentation questions clearly and without delay.', date: '2026-07-24' },
  { name: 'Robert Albright · Private Wealth Client', country: 'US · United States', rating: 5, text: 'Transparent ledger history, dependable statements, and streamlined internal P2P transfers.', date: '2026-07-23' },
];

const PLATFORM_STATS = [
  { label: 'Active Clients', value: '824K+' },
  { label: 'Jurisdictions', value: '42' },
  { label: 'Assets Under Custody', value: '$235M+' },
  { label: 'Client Payouts', value: '$95M+' },
  { label: 'Credit Disbursed', value: '$296M+' },
  { label: 'Settlement Uptime', value: '99.98%' },
];

const WHY_CHOOSE_ITEMS = [
  { icon: ShieldCheck, title: 'Trusted Partners', desc: 'We cooperate exclusively with vetted institutional liquidity providers and regulated custodians.', dark: true },
  { icon: Lock, title: 'Safety & Security', desc: '256-bit TLS encryption, segregated client custody, and 6-digit PIN authorization on account activity.', dark: false },
  { icon: Globe, title: 'Comprehensive Diversification', desc: 'Multi-currency fiat accounts alongside 18 blockchain networks structured for resilience.', dark: false },
  { icon: Clock, title: 'Responsive Support', desc: 'Dedicated private banking desk ready to assist with wires, custody, and portfolio inquiries.', dark: true },
];

const FAQ_ITEMS = [
  {
    q: 'What is Security Finance Bank of New York?',
    a: 'Multi-currency private banking and digital asset custody platform supporting fiat and blockchain settlements with zero internal P2P transfer fees.',
  },
  {
    q: 'How do I get started?',
    a: 'Create a free account in four guided steps, configure your 6-digit security PIN, and immediately manage multi-currency fiat and digital assets.',
  },
  {
    q: 'Is my money safe?',
    a: 'Client accounts are protected by 256-bit TLS/AES encryption, segregated custody records, and mandatory 6-digit transaction PIN verification.',
  },
  {
    q: 'What currencies are supported?',
    a: 'We support USD, CAD, GBP, EUR, KWD, IRR, JPY, CNY, PKR, AED, AUD, and CHF with instant FX swaps.',
  },
  {
    q: 'What cryptocurrencies are supported?',
    a: 'We support BTC, ETH, USDT, BNB, XRP, SOL, TRX, USDC, POL, TON, DOGE, and XLM across ERC20, TRC20, BEP20, Arbitrum, Base, and Solana.',
  },
  {
    q: 'How do the investment plans work?',
    a: 'Select a cash or crypto yield plan, allocate within plan minimums and maximums, and track daily or maturity returns in real time.',
  },
];

const FIAT_SHOWCASE = [
  { symbol: 'USD', name: 'US Dollar', rate: 1, trend: '+0.0%' },
  { symbol: 'GBP', name: 'British Pound', rate: 0.79, trend: '+0.1%' },
  { symbol: 'CAD', name: 'Canadian Dollar', rate: 1.37, trend: '-0.2%' },
  { symbol: 'EUR', name: 'Euro', rate: 0.92, trend: '+0.2%' },
  { symbol: 'CNY', name: 'Chinese Yuan', rate: 7.24, trend: '+0.3%' },
  { symbol: 'JPY', name: 'Japanese Yen', rate: 155.6, trend: '-0.1%' },
];

export default function LandingPage() {
  const { coinRates, coinChanges } = useApp();
  const [slideIdx, setSlideIdx] = useState(0);
  const [activeTab, setActiveTab] = useState(0);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showTopBtn, setShowTopBtn] = useState(false);
  const [readMore, setReadMore] = useState(false);
  const [openAccordions, setOpenAccordions] = useState<number[]>([0]);
  const [openFaq, setOpenFaq] = useState<number[]>([0]);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSaved, setNewsletterSaved] = useState(false);
  const [landingCardFlipped, setLandingCardFlipped] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setSlideIdx((p) => (p + 1) % HERO_SLIDES.length), 6000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 50);
      setShowTopBtn(window.scrollY > 400);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleAccordion = (idx: number) =>
    setOpenAccordions((prev) => (prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]));

  const toggleFaq = (idx: number) =>
    setOpenFaq((prev) => (prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]));

  const tickerCoins = UNIQUE_CRYPTO_SYMBOLS.slice(0, 8).map((sym) => ({
    symbol: sym,
    price: coinRates[sym] || (sym === 'BTC' ? 94250 : sym === 'ETH' ? 3420 : sym === 'SOL' ? 198 : 1),
    change: coinChanges[sym] ?? 1.5,
  }));

  return (
    <div className="bg-white text-slate-800 min-h-screen">
      {/* Live Market Ticker */}
      <div className="bg-slate-900 text-white py-2 overflow-hidden relative">
        <div className="flex gap-8 whitespace-nowrap ticker-track">
          {[...tickerCoins, ...tickerCoins, ...tickerCoins].map((item, idx) => (
            <div key={`${item.symbol}-${idx}`} className="flex items-center gap-2 text-xs sm:text-sm shrink-0">
              <CoinIcon symbol={item.symbol} size={20} />
              <span className="font-semibold uppercase">{item.symbol}</span>
              <span className="font-mono">${item.price.toLocaleString()}</span>
              <span className={`font-mono ${item.change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {item.change >= 0 ? '+' : ''}
                {item.change.toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 3-Zone Sticky Top Navigation Bar */}
      <nav className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-md' : 'bg-white border-b border-slate-100'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-8 h-16">
            <Link to="/" className="whitespace-nowrap shrink-0">
              <BrandLogo />
            </Link>

            <div className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
              <a href="#about" className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0">About</a>
              <a href="#services" className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0">Services</a>
              <a href="#plans" className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0">Plans</a>
              <a href="#reviews" className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0">Reviews</a>
              <a href="#faq" className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0">FAQ</a>
            </div>

            <div className="hidden md:flex items-center gap-3 shrink-0">
              <Link
                to="/login"
                className="text-sm font-semibold text-slate-700 hover:text-blue-600 transition-colors flex items-center gap-1 whitespace-nowrap px-3 py-2"
              >
                <span>Login</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/register"
                className="text-sm font-semibold bg-blue-600 text-white px-5 py-2 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/25 whitespace-nowrap"
              >
                Register
              </Link>
            </div>

            <button
              className="md:hidden p-2 text-slate-700"
              onClick={() => setMobileMenu((v) => !v)}
              aria-label="Toggle navigation menu"
            >
              {mobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div className="md:hidden bg-white border-t border-slate-100 px-4 py-4 space-y-3 shadow-lg">
            <a href="#about" onClick={() => setMobileMenu(false)} className="block text-sm font-medium text-slate-600">About</a>
            <a href="#services" onClick={() => setMobileMenu(false)} className="block text-sm font-medium text-slate-600">Services</a>
            <a href="#plans" onClick={() => setMobileMenu(false)} className="block text-sm font-medium text-slate-600">Plans</a>
            <a href="#reviews" onClick={() => setMobileMenu(false)} className="block text-sm font-medium text-slate-600">Reviews</a>
            <a href="#faq" onClick={() => setMobileMenu(false)} className="block text-sm font-medium text-slate-600">FAQ</a>
            <div className="flex gap-3 pt-2">
              <Link to="/login" className="flex-1 text-center text-sm font-semibold border border-slate-300 rounded-xl py-2">
                Login
              </Link>
              <Link to="/register" className="flex-1 text-center text-sm font-semibold bg-blue-600 text-white rounded-xl py-2">
                Register
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-[620px] md:min-h-[700px] flex flex-col items-center justify-center overflow-hidden bg-slate-900">
        <div className="absolute inset-0">
          {HERO_SLIDES.map((slide, idx) => (
            <div
              key={slide.title}
              className={`absolute inset-0 transition-opacity duration-1000 ${idx === slideIdx ? 'opacity-100' : 'opacity-0'}`}
            >
              <img
                src={slide.image}
                alt={slide.highlight}
                className={`w-full h-full object-cover ${idx === slideIdx ? 'animate-ken-burns' : ''}`}
              />
              <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-900/65 to-slate-950/85" />
            </div>
          ))}
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-16">
          <div className="min-h-[168px] flex flex-col items-center justify-center mb-8">
            <TypewriterBrandTitle />
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-tight text-white max-w-4xl mx-auto [text-wrap:balance]">
              {HERO_SLIDES[slideIdx].title}{' '}
              <span className="text-blue-400">{HERO_SLIDES[slideIdx].highlight}</span>
            </h1>
            <p className="text-slate-300 text-base sm:text-lg md:text-xl mt-4 max-w-2xl mx-auto">
              {HERO_SLIDES[slideIdx].subtitle}
            </p>
          </div>

          {/* Mode Tabs */}
          <div className="flex flex-wrap justify-center gap-3 mb-7">
            {HERO_TABS.map((tab, idx) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.label}
                  onClick={() => setActiveTab(idx)}
                  className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    activeTab === idx
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                      : 'bg-white/10 text-white hover:bg-white/20 border border-white/20'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Interactive Hero Preview Panel */}
          <div className="max-w-md mx-auto">
            {activeTab === 0 && (
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 space-y-2.5">
                {FIAT_SHOWCASE.map((f) => (
                  <div key={f.symbol} className="flex items-center justify-between text-white">
                    <div className="flex items-center gap-3">
                      <FlagIcon currency={f.symbol} size={26} />
                      <span className="font-medium text-sm">{f.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-sm font-mono">
                        {f.rate.toLocaleString()} {f.symbol}
                      </span>
                      <span
                        className={`text-xs font-mono flex items-center gap-1 w-14 justify-end ${
                          f.trend.startsWith('-') ? 'text-red-400' : 'text-emerald-400'
                        }`}
                      >
                        {f.trend.startsWith('-') ? <TrendingDown className="w-3 h-3" /> : <TrendingUp className="w-3 h-3" />}
                        {f.trend.replace('-', '').replace('+', '')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 1 && (
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 space-y-3">
                {tickerCoins.slice(0, 4).map((c) => (
                  <div key={c.symbol} className="flex items-center justify-between text-white">
                    <div className="flex items-center gap-3">
                      <CoinIcon symbol={c.symbol} size={30} />
                      <span className="font-medium text-sm">{c.symbol}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-sm font-mono">${c.price.toLocaleString()}</span>
                      <span className={`text-xs font-mono flex items-center gap-1 ${c.change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {c.change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {Math.abs(c.change).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 2 && <HeroLoanEstimator />}
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/register"
              className="inline-block px-9 py-3.5 bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-xl font-bold text-base hover:from-blue-700 hover:to-blue-900 transition-all shadow-xl shadow-blue-900/30"
            >
              Get Started
            </Link>
            <Link
              to="/login"
              className="inline-block px-7 py-3.5 bg-white/10 hover:bg-white/20 text-white border border-white/25 rounded-xl font-semibold text-base transition-all"
            >
              Client Portal
            </Link>
          </div>

          <div className="flex justify-center gap-2 mt-8">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.title}
                onClick={() => setSlideIdx(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all ${idx === slideIdx ? 'bg-white w-8' : 'bg-white/40 w-2.5 hover:bg-white/60'}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* About Company Section */}
      <section id="about" className="py-16 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <h2 className="text-3xl font-bold text-center text-slate-900 mb-8">
              About Security Finance Bank of New York
            </h2>
          </ScrollReveal>

          <ScrollReveal delay={80}>
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="bg-gradient-to-r from-slate-800 to-slate-900 px-6 py-4 flex items-center justify-between">
                <h3 className="text-white font-semibold text-base sm:text-lg">Institutional Overview</h3>
                <ChevronUp className="w-5 h-5 text-white" />
              </div>
              <div className="p-6 space-y-4 text-slate-600 text-sm md:text-base leading-relaxed">
                <p>
                  Security Finance Bank of New York is a premier, high-technology financial institution operating across New York, Canada, the United Kingdom, Australia, and Singapore. We are built at the intersection of digital innovation and institutional wealth expertise.
                </p>
                <p>
                  At the core of our platform is a mission to make high-yield investment portfolios, borderless multi-currency accounts, and encrypted digital asset custody accessible to clients worldwide.
                </p>

                {readMore && (
                  <div className="space-y-4 pt-2 border-t border-slate-100">
                    <p>
                      <strong className="text-slate-800">Personal Loans & Credit Facilities:</strong> Flexible personal and crypto-backed credit lines up to $500,000 with repayment periods up to 180 days at a flat 5% rate.
                    </p>
                    <p>
                      <strong className="text-slate-800">Payment Ecosystem:</strong> Seamless funding and payouts across Bank Wire, Security Finance P2P, PayPal, Cash App, Bitcoin, Ethereum, USDT, and Solana with military-grade AES-256 encryption.
                    </p>
                    <p>
                      <strong className="text-slate-800">Security & Compliance:</strong> Multi-factor authentication, 6-digit PIN authorization, KYC Tier 3 verification, and segregated institutional custody.
                    </p>
                  </div>
                )}

                <button
                  onClick={() => setReadMore((v) => !v)}
                  className="inline-flex items-center gap-1 text-blue-600 font-semibold hover:underline text-sm"
                >
                  {readMore ? 'Show Less' : 'Read More'}
                </button>
              </div>
            </div>
          </ScrollReveal>

          {/* Interactive Accordions including Animated Floating & Click-to-Flip 3D Card */}
          <div className="mt-5 space-y-3">
            {[
              {
                title: 'SECURITY FINANCE BANK OF NEW YORK CARD',
                content: (
                  <div className="p-6 bg-white border border-t-0 border-slate-200 rounded-b-xl">
                    <div className="flex flex-col items-center mb-5 py-2">
                      <div className="w-full max-w-[360px] animate-card-float">
                        <div
                          role="button"
                          tabIndex={0}
                          aria-label={landingCardFlipped ? 'Flip ATM card to front' : 'Flip ATM card to back'}
                          onClick={() => setLandingCardFlipped((f) => !f)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setLandingCardFlipped((f) => !f);
                            }
                          }}
                          className="w-full h-[212px] sm:h-[228px] cursor-pointer select-none focus:outline-none"
                          style={{ perspective: '1200px' }}
                        >
                          <div
                            className="relative w-full h-full"
                            style={{
                              transformStyle: 'preserve-3d',
                              transition: 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1)',
                              transform: landingCardFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                            }}
                          >
                            {/* Front Face */}
                            <div
                              className="absolute inset-0 rounded-[22px]"
                              style={{
                                backfaceVisibility: 'hidden',
                                WebkitBackfaceVisibility: 'hidden',
                                transform: 'rotateY(0deg) translateZ(1px)',
                                zIndex: landingCardFlipped ? 0 : 2,
                                pointerEvents: landingCardFlipped ? 'none' : 'auto',
                                opacity: landingCardFlipped ? 0 : 1,
                                transition: 'opacity 80ms ease 190ms',
                              }}
                            >
                              <div className="relative w-full h-full rounded-[22px] p-5 sm:p-6 text-white flex flex-col justify-between border border-white/15 bg-gradient-to-br from-[#1C3D8F] via-[#102359] to-[#070E24] shadow-[0_22px_46px_-14px_rgba(9,18,46,0.55)] overflow-hidden">
                                <SapphireWavePattern className="opacity-55" />
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.06] to-white/[0.12]"
                                />
                                <div className="relative z-10 flex justify-between items-start gap-2">
                                  <div>
                                    <p className="text-[10px] uppercase tracking-[0.2em] text-blue-200/90 font-semibold">
                                      Security Finance Bank of New York
                                    </p>
                                    <p className="text-[11px] text-white/80 font-medium">Private Institutional Debit</p>
                                  </div>
                                  <PaymentBrandMark brand="mastercard" className="h-7 sm:h-8 shrink-0" />
                                </div>
                                <div className="relative z-10 flex items-center justify-between">
                                  <div className="flex items-center gap-2.5">
                                    <RealisticEmvChip platinum />
                                    <ContactlessWaves className="text-white/75" />
                                  </div>
                                  <span className="text-[10px] font-mono tracking-widest text-blue-200/75 uppercase">
                                    WORLD ELITE
                                  </span>
                                </div>
                                <div className="relative z-10 space-y-2">
                                  <div className="text-base sm:text-xl tracking-[0.16em] sm:tracking-[0.2em] font-mono font-semibold">
                                    •••• •••• 4785 4578
                                  </div>
                                  <div className="flex justify-between items-end text-xs uppercase">
                                    <div>
                                      <div className="text-[9px] text-slate-300/80 tracking-widest">Card Holder</div>
                                      <div className="font-semibold text-xs sm:text-sm tracking-wider">Arthur Hawthorne</div>
                                    </div>
                                    <div className="text-right">
                                      <div className="text-[9px] text-slate-300/80 tracking-widest">Expires</div>
                                      <div className="font-semibold font-mono text-xs sm:text-sm">08/29</div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Back Face */}
                            <div
                              className="absolute inset-0 rounded-[22px]"
                              style={{
                                backfaceVisibility: 'hidden',
                                WebkitBackfaceVisibility: 'hidden',
                                transform: 'rotateY(180deg) translateZ(1px)',
                                zIndex: landingCardFlipped ? 2 : 0,
                                pointerEvents: landingCardFlipped ? 'auto' : 'none',
                                opacity: landingCardFlipped ? 1 : 0,
                                transition: 'opacity 80ms ease 190ms',
                              }}
                            >
                              <div className="relative w-full h-full rounded-[22px] bg-gradient-to-br from-[#17223B] via-[#0D1528] to-[#060B18] border border-white/15 text-white shadow-[0_22px_46px_-14px_rgba(9,18,46,0.55)] overflow-hidden flex flex-col justify-between py-5">
                                <div className="w-full h-10 bg-gradient-to-r from-[#04070E] via-[#1C2433] to-[#04070E] border-y border-white/10" />
                                <div className="px-5 space-y-2.5">
                                  <div className="flex items-center gap-2.5">
                                    <div className="flex-1 bg-gradient-to-r from-slate-100 via-slate-200 to-slate-100 text-slate-900 rounded-lg px-3 py-2 flex items-center justify-between shadow-inner">
                                      <span className="text-[9px] uppercase tracking-wider font-semibold text-slate-500 italic">
                                        Authorized Signature
                                      </span>
                                      <div className="flex items-center gap-1.5 pl-2.5 border-l border-slate-300">
                                        <span className="text-[9px] uppercase text-slate-500 font-semibold">CVV</span>
                                        <span className="font-mono font-bold text-sm text-slate-900">457</span>
                                      </div>
                                    </div>
                                    <div className="w-10 h-8 rounded-md bg-gradient-to-br from-cyan-300/40 via-indigo-400/40 to-emerald-300/40 border border-white/30 flex items-center justify-center shrink-0">
                                      <ShieldCheck size={15} className="text-white/90" />
                                    </div>
                                  </div>
                                  <p className="text-[10px] text-slate-300/80 leading-relaxed">
                                    Issued by Security Finance Bank of New York N.A. Multi-currency institutional settlement card.
                                  </p>
                                </div>
                                <div className="px-5 flex justify-between items-center text-[10px] font-mono text-blue-200/75">
                                  <span>CLICK TO FLIP FRONT</span>
                                  <PaymentBrandMark brand="mastercard" className="h-6" />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <p className="text-slate-600 text-sm leading-relaxed text-center max-w-xl mx-auto">
                      Spend directly from your Security Finance Bank of New York multi-currency or crypto credit balance anywhere Mastercard is accepted—click the card to flip and inspect security details.
                    </p>
                  </div>
                ),
              },
              {
                title: 'COMPANY LEGAL DOCUMENTS',
                content: (
                  <div className="p-6 bg-white border border-t-0 border-slate-200 rounded-b-xl">
                    <p className="text-slate-600 text-sm leading-relaxed">
                      Institutional incorporation certificates, compliance attestations, and audit records are available for verified Tier 3 clients via the Statement & Compliance desk.
                    </p>
                  </div>
                ),
              },
              {
                title: 'DIGITAL EXCHANGE',
                content: (
                  <div className="p-6 bg-white border border-t-0 border-slate-200 rounded-b-xl text-slate-600 text-sm leading-relaxed space-y-3">
                    <p>
                      Our institutional digital exchange enables instant conversion between major fiat currencies and leading digital assets with transparent spreads and deep order-book liquidity.
                    </p>
                    <p>
                      Zero internal fees apply on Security Finance P2P settlements and dedicated savings vault allocations.
                    </p>
                  </div>
                ),
              },
            ].map((item, idx) => {
              const isOpen = openAccordions.includes(idx);
              return (
                <div key={item.title}>
                  <button
                    onClick={() => toggleAccordion(idx)}
                    className={`w-full bg-gradient-to-r from-slate-700 to-slate-800 px-6 py-4 flex items-center justify-between gap-3 text-white text-left transition-all ${
                      isOpen ? 'rounded-t-xl' : 'rounded-xl'
                    }`}
                  >
                    <span className="font-bold tracking-wide text-sm sm:text-base">{item.title}</span>
                    <ChevronDown className={`w-5 h-5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && item.content}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Invest and Trade Services */}
      <section id="services" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <h2 className="text-3xl font-bold text-center text-slate-900 mb-10">
              Wealth &amp; Trading Services
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICE_CARDS.map((card, idx) => {
              const Icon = card.icon;
              return (
                <ScrollReveal key={card.title} delay={idx * 90} className="h-full">
                  <div
                    className="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden h-full flex flex-col"
                  >
                    <div className="relative h-52 overflow-hidden bg-slate-900 shrink-0">
                      <img
                        src={card.image}
                        alt={card.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <div className={`absolute bottom-4 right-4 w-11 h-11 bg-gradient-to-br ${card.color} rounded-xl flex items-center justify-center shadow-lg`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    <div className="p-5 flex-1">
                      <h3 className="font-bold text-lg text-slate-800 mb-2">{card.title}</h3>
                      <p className="text-slate-500 text-sm leading-relaxed">{card.desc}</p>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Investment Offers */}
      <section id="plans" className="py-16 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <p className="text-center text-slate-400 text-xs font-semibold tracking-widest uppercase mb-2">Portfolio Tiers</p>
            <h2 className="text-3xl font-bold text-center mb-10 text-slate-900">
              Structured Investment Plans
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {OFFER_PLANS.map((plan, idx) => (
              <ScrollReveal key={plan.name} delay={idx * 80} className="h-full">
                <div
                  className={`relative h-full bg-white rounded-2xl border-2 transition-all duration-300 hover:-translate-y-1 ${
                    plan.featured ? 'border-blue-600 shadow-xl shadow-blue-600/10' : 'border-slate-200 shadow-sm hover:shadow-lg'
                  } p-6 flex flex-col justify-between`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{plan.name}</span>
                      {plan.featured && (
                        <span className="text-[11px] font-bold text-blue-600">Popular</span>
                      )}
                    </div>
                    <div className="text-center pt-2">
                      <div className="text-5xl font-extrabold font-mono text-slate-900 mb-1">
                        {plan.rate}
                        <span className="text-lg align-top">%</span>
                      </div>
                      <p className="text-slate-500 text-sm font-medium mb-6">{plan.period}</p>
                      <div className="space-y-2.5 text-sm text-slate-600">
                        <div className="flex justify-between border-b border-slate-100 pb-2">
                          <span>Min:</span>
                          <span className="font-semibold font-mono">{plan.min}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-2">
                          <span>Max:</span>
                          <span className="font-semibold font-mono">{plan.max}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-2">
                          <span>Period:</span>
                          <span className="font-semibold">{plan.duration}</span>
                        </div>
                        <div className="flex justify-between items-center gap-2 pb-1">
                          <span>Withdrawal:</span>
                          <span className="font-semibold text-emerald-600 text-right">{plan.withdrawal}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <Link
                    to="/register"
                    className={`block w-full mt-6 py-3 rounded-xl font-bold text-sm text-center transition-all ${
                      plan.featured ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    Invest Now
                  </Link>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal delay={160}>
            <div className="text-center mt-10">
              <Link
                to="/calculate-profit"
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold transition-all shadow-sm"
              >
                <Percent className="w-5 h-5" />
                <span>Calculate Your Profit</span>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Institutional Standards */}
      <section className="py-16 bg-slate-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <h2 className="text-3xl font-bold text-center text-slate-900 mb-3">
              Institutional Standards
            </h2>
            <p className="text-center text-slate-600 max-w-2xl mx-auto mb-12 text-sm">
              At Security Finance Bank of New York, we engineer institutional-grade custody, cross-border liquidity, and transparent reporting.
            </p>
          </ScrollReveal>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {WHY_CHOOSE_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <ScrollReveal key={item.title} delay={idx * 80} className="h-full">
                  <div
                    className={`rounded-2xl p-6 border h-full flex flex-col transition-transform duration-300 hover:-translate-y-0.5 ${
                      item.dark ? 'bg-slate-900 text-white border-slate-800' : 'bg-white text-slate-800 border-slate-200'
                    }`}
                  >
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${item.dark ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-900'}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                    <p className={`text-sm leading-relaxed ${item.dark ? 'text-slate-300' : 'text-slate-600'}`}>{item.desc}</p>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Platform Stats */}
      <section className="py-14 bg-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 text-center">
          {PLATFORM_STATS.map((st, idx) => (
            <ScrollReveal key={st.label} delay={idx * 60}>
              <div className="p-3">
                <div className="text-2xl sm:text-3xl font-extrabold font-mono text-blue-400">{st.value}</div>
                <div className="text-xs text-slate-300 mt-1">{st.label}</div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Reviews Section */}
      <section id="reviews" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <h2 className="text-3xl font-bold text-center text-slate-900 mb-10">
              Client Perspectives
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOME_REVIEWS.map((rev, idx) => (
              <ScrollReveal key={rev.name} delay={idx * 70} className="h-full">
                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 flex flex-col justify-between h-full transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <UserAvatar name={rev.name} size={40} />
                        <div>
                          <p className="font-bold text-sm text-slate-900">{rev.name}</p>
                          <p className="text-xs text-slate-500">{rev.country}</p>
                        </div>
                      </div>
                      <div className="flex gap-0.5 shrink-0">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${i < rev.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'}`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{rev.text}</p>
                  </div>
                  <p className="text-[11px] font-mono text-slate-400 mt-4 text-right">{rev.date}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal delay={120}>
            <div className="text-center mt-10">
              <Link
                to="/reviews"
                className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-slate-900 text-white font-semibold text-sm hover:bg-slate-800 transition-colors"
              >
                <span>View All Client Reviews</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-16 bg-slate-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <h2 className="text-3xl font-bold text-center text-slate-900 mb-10">
              Frequently Asked Questions
            </h2>
          </ScrollReveal>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const open = openFaq.includes(idx);
              return (
                <ScrollReveal key={item.q} delay={idx * 55}>
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    <button
                      onClick={() => toggleFaq(idx)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      <span>{item.q}</span>
                      <ChevronDown className={`w-4 h-4 shrink-0 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} />
                    </button>
                    {open && <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed">{item.a}</div>}
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Ecosystem & Partners */}
      <section className="py-12 bg-white border-t border-slate-100">
        <ScrollReveal>
          <div className="max-w-5xl mx-auto px-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-6">
              Integrated Payment & Exchange Ecosystem
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <PaymentBrandMark brand="mastercard" className="h-7" />
              <PaymentBrandMark brand="paypal" />
              <PaymentBrandMark brand="cashapp" />
              <PaymentBrandMark brand="coinbase" />
              <PaymentBrandMark brand="binance" />
              <PaymentBrandMark brand="metamask" />
              <PaymentBrandMark brand="robinhood" />
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-300 py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2 space-y-4">
            <BrandLogo light />
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              100 Wall Street, Financial District, New York, NY 10005. Multi-jurisdictional private banking, treasury portfolios, and digital asset custody.
            </p>
            <div className="flex flex-wrap gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" /> support@securityfinancebankny.com
              </span>
              <span className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" /> +1 (800) 555-0194
              </span>
            </div>
          </div>

          <div className="space-y-2.5 text-sm">
            <h4 className="font-bold text-white mb-3">Platform</h4>
            <Link to="/login" className="block hover:text-white">Client Login</Link>
            <Link to="/pin-login" className="block hover:text-white">PIN Access</Link>
            <Link to="/register" className="block hover:text-white">Open Account</Link>
            <Link to="/calculate-profit" className="block hover:text-white">Profit Calculator</Link>
            <Link to="/reviews" className="block hover:text-white">Investor Reviews</Link>
            <Link to="/support" className="block hover:text-white">Customer Support</Link>
            <Link to="/admin" className="block hover:text-white">Admin</Link>
          </div>

          <div>
            <h4 className="font-bold text-white mb-3 text-sm">Market Briefings</h4>
            <p className="text-xs text-slate-400 mb-3">Receive weekly treasury & digital asset briefings.</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (newsletterEmail.trim()) {
                  setNewsletterSaved(true);
                  setNewsletterEmail('');
                }
              }}
              className="flex gap-2"
            >
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Email address"
                className="flex-1 min-w-0 w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-blue-500"
                required
              />
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shrink-0"
              >
                Join
              </button>
            </form>
            {newsletterSaved && <p className="text-xs text-emerald-400 mt-2">Subscribed to weekly briefings.</p>}
          </div>
        </div>

        <div className="max-w-6xl mx-auto mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Security Finance Bank of New York. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>ISO 20022 Compliant · Segregated Institutional Custody</span>
            <Link to="/admin" className="text-slate-400 hover:text-white transition-colors font-medium">
              Admin
            </Link>
          </div>
        </div>
      </footer>

      {showTopBtn && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className="fixed bottom-6 right-6 w-11 h-11 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-all z-50 flex items-center justify-center"
        >
          <ChevronUp className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
