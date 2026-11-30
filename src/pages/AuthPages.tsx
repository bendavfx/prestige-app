import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Crown,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Landmark,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../services/api';
import { HERO_IMAGES, getLocalCurrency } from '../data/constants';
import {
  AtmosphericBackdrop,
  BrandLogo,
  ContactlessWaves,
  FlagIcon,
  PaymentBrandMark,
  RealisticEmvChip,
  SapphireWavePattern,
  UserAvatar,
} from '../components/BrandAssets';

function PinSlotPreview({ length }: { length: number }) {
  return (
    <div className="grid grid-cols-6 gap-2 mt-2.5" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, idx) => {
        const filled = idx < length;
        return (
          <div
            key={idx}
            className={`h-2 rounded-full transition-all duration-200 ${
              filled
                ? 'bg-blue-600 dark:bg-blue-500 scale-y-110'
                : 'bg-slate-200 dark:bg-slate-800'
            }`}
          />
        );
      })}
    </div>
  );
}

function AuthShell({
  children,
  showcase,
  backdropImage = HERO_IMAGES.banking,
  maxWidth = 'max-w-md',
  darkBackdrop = false,
}: {
  children: React.ReactNode;
  showcase: React.ReactNode;
  backdropImage?: string;
  maxWidth?: string;
  darkBackdrop?: boolean;
}) {
  const { isDark } = useTheme();

  return (
    <div
      className={`min-h-screen grid lg:grid-cols-12 transition-colors ${
        darkBackdrop
          ? 'bg-slate-950 text-slate-100'
          : 'bg-[#F4F7FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100'
      }`}
    >
      {/* Left Institutional Showcase Panel */}
      <aside className="hidden lg:flex lg:col-span-5 xl:col-span-6 relative overflow-hidden bg-[#08112B] text-white flex-col justify-between p-10 xl:p-14 border-r border-blue-950/60">
        <img
          src={backdropImage}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-20 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#060D21]/95 via-[#0E2052]/90 to-[#163682]/85" />
        <SapphireWavePattern className="opacity-55" />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <Link to="/" className="whitespace-nowrap shrink-0">
            <BrandLogo light />
          </Link>
          <Link
            to="/"
            className="text-xs font-medium text-blue-200/85 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Back to Home
          </Link>
        </div>

        <div className="relative z-10 my-auto py-8 animate-auth-enter">
          {showcase}
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-white/10 text-xs text-blue-200/75">
          <span>Security Finance Bank of New York N.A.</span>
          <span>256-Bit TLS · Segregated Client Custody</span>
        </div>
      </aside>

      {/* Right Interactive Form Workspace */}
      <main className="lg:col-span-7 xl:col-span-6 relative flex flex-col justify-between px-4 sm:px-8 lg:px-12 xl:px-16 py-6 sm:py-10">
        <AtmosphericBackdrop />

        {/* Mobile Brand Header */}
        <div className="relative z-10 lg:hidden flex items-center justify-between gap-4 mb-6">
          <Link to="/" className="whitespace-nowrap shrink-0">
            <BrandLogo light={darkBackdrop || isDark} />
          </Link>
          <Link
            to="/"
            className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
              darkBackdrop
                ? 'text-slate-300 hover:text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-blue-600'
            }`}
          >
            Back to Home
          </Link>
        </div>

        <div className={`relative z-10 w-full ${maxWidth} mx-auto my-auto animate-auth-enter`}>
          {children}
        </div>

        <div className="relative z-10 text-center text-[11px] text-slate-400 dark:text-slate-500 mt-8">
          Protected by institutional multi-layer encryption and 6-digit custody verification.
        </div>
      </main>
    </div>
  );
}

function LoginShowcase() {
  return (
    <div className="max-w-lg space-y-8">
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">
          Private Banking Portal
        </p>
        <h2 className="text-3xl xl:text-4xl font-bold tracking-tight leading-tight text-white [text-wrap:balance]">
          Multi-currency treasury &amp; digital custody in one ledger.
        </h2>
        <p className="text-sm text-blue-100/80 leading-relaxed">
          Sign in to manage sovereign currency accounts, digital assets, instant P2P transfers, and global settlement cards.
        </p>
      </div>

      {/* Floating Institutional Custody Card */}
      <div className="animate-float-slow">
        <div className="relative overflow-hidden rounded-3xl p-6 border border-blue-400/25 bg-gradient-to-br from-[#1B3C8D]/95 via-[#102359]/95 to-[#09122E]/95 shadow-2xl shadow-blue-950/50">
          <SapphireWavePattern className="opacity-45" />
          <div className="relative z-10 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-blue-200/90 font-semibold">
                  Institutional Settlement Card
                </p>
                <p className="text-xs text-white/80 font-medium mt-0.5">
                  Segregated Multi-Currency Access
                </p>
              </div>
              <PaymentBrandMark brand="mastercard" className="h-7 shrink-0" />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <RealisticEmvChip platinum />
                <ContactlessWaves className="text-white/75" />
              </div>
              <span className="text-[11px] font-semibold text-emerald-300 flex items-center gap-1.5">
                <ShieldCheck size={14} /> 256-Bit Protected
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 pt-3 border-t border-white/10">
              {(['USD', 'EUR', 'GBP', 'CHF'] as const).map((cur) => (
                <div
                  key={cur}
                  className="rounded-xl bg-white/[0.06] border border-white/10 px-2.5 py-2 flex items-center gap-1.5"
                >
                  <FlagIcon currency={cur} size={18} />
                  <span className="text-xs font-semibold text-white">{cur}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 pt-2 text-left">
        <div>
          <p className="text-lg font-bold text-white tabular-nums">42</p>
          <p className="text-xs text-blue-200/75">Jurisdictions</p>
        </div>
        <div>
          <p className="text-lg font-bold text-white tabular-nums">99.98%</p>
          <p className="text-xs text-blue-200/75">Settlement Uptime</p>
        </div>
        <div>
          <p className="text-lg font-bold text-white tabular-nums">$0</p>
          <p className="text-xs text-blue-200/75">Internal P2P Fee</p>
        </div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const [email, setEmail] = useState(() => localStorage.getItem('prestige_saved_email') || '');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(() => !!localStorage.getItem('prestige_saved_email'));
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { login } = useApp();
  const navigate = useNavigate();

  const submitCredentials = async (targetEmail: string, targetPass: string) => {
    setSubmitting(true);
    setError('');
    try {
      if (remember) localStorage.setItem('prestige_saved_email', targetEmail);
      else localStorage.removeItem('prestige_saved_email');
      const res = await login(targetEmail, targetPass);
      if (res.token) {
        if (res.user?.status === 'suspended') navigate('/suspended');
        else navigate(res.user?.isAdmin ? '/admin' : '/dashboard');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell showcase={<LoginShowcase />} backdropImage={HERO_IMAGES.banking}>
      <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-md rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_20px_50px_-24px_rgba(15,23,42,0.22)] p-6 sm:p-8">
        <div className="mb-7">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#1C3D8F] to-[#0B173B] text-white flex items-center justify-center shadow-md shadow-blue-950/20">
              <Landmark size={22} />
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <ShieldCheck size={14} /> Encrypted Portal
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Sign in to your account
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Enter your email, client UUID, or 16-digit account number
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-2xl text-red-600 dark:text-red-400 text-xs sm:text-sm font-medium flex items-center gap-2.5 animate-auth-shake">
            <AlertTriangle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitCredentials(email, password);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Email or Account ID
            </label>
            <div className="relative group">
              <Mail
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors"
              />
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900/80 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all"
                placeholder="name@domain.com or SFB-..."
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Password
            </label>
            <div className="relative group">
              <Lock
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors"
              />
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-11 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 focus:outline-none text-slate-900 dark:text-white transition-all"
                placeholder="Enter your password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                aria-label="Toggle password visibility"
              >
                {showPass ? <Eye size={17} /> : <EyeOff size={17} />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1 text-xs sm:text-sm">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-slate-600 dark:text-slate-400">Remember email</span>
            </label>
            <Link
              to="/pin-login"
              className="text-blue-600 dark:text-blue-400 hover:text-blue-700 font-semibold inline-flex items-center gap-1 whitespace-nowrap"
            >
              <KeyRound size={14} />
              <span>6-Digit PIN Login</span>
            </Link>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-4 bg-gradient-to-r from-[#163682] to-[#1D4ED8] hover:from-[#122D6E] hover:to-[#1E40AF] active:scale-[0.99] disabled:opacity-50 text-white rounded-xl font-semibold text-sm shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2 transition-all"
          >
            {submitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                <span>Verifying Credentials…</span>
              </>
            ) : (
              <>
                <span>Sign In to Dashboard</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>New to Security Finance Bank of New York?</span>
          <Link
            to="/register"
            className="text-blue-600 dark:text-blue-400 font-semibold hover:underline whitespace-nowrap"
          >
            Open Private Account →
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}

export function PinLoginPage() {
  const [email, setEmail] = useState(() => localStorage.getItem('prestige_saved_email') || '');
  const [pin, setPin] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { setUser, refreshBalances } = useApp();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      if (pin.length !== 6) {
        setError('PIN must be 6 digits');
        setSubmitting(false);
        return;
      }
      const res = await api.loginWithPin(email, pin);
      if (res.token) {
        localStorage.setItem('token', res.token);
        setUser(res.user);
        await refreshBalances();
        if (res.user?.status === 'suspended') navigate('/suspended');
        else navigate(res.user?.isAdmin ? '/admin' : '/dashboard');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'PIN login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell showcase={<LoginShowcase />} backdropImage={HERO_IMAGES.banking}>
      <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-md rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_20px_50px_-24px_rgba(15,23,42,0.22)] p-6 sm:p-8">
        <button
          onClick={() => navigate('/login')}
          className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:text-blue-700 text-xs font-semibold mb-5"
        >
          <ArrowLeft size={15} />
          <span>Back to Password Login</span>
        </button>

        <div className="mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#1C3D8F] to-[#0B173B] text-white flex items-center justify-center mb-4 shadow-md shadow-blue-950/20">
            <KeyRound size={22} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            6-Digit PIN Access
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Authenticate quickly using your account email and security PIN
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-2xl text-red-600 dark:text-red-400 text-xs sm:text-sm font-medium flex items-center gap-2.5 animate-auth-shake">
            <AlertTriangle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Registered Email
            </label>
            <div className="relative group">
              <Mail
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900/80 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all"
                placeholder="name@domain.com"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              6-Digit Security PIN
            </label>
            <input
              type="password"
              inputMode="numeric"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              maxLength={6}
              className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 focus:outline-none text-slate-900 dark:text-white tracking-[0.55em] text-center text-2xl tabular-nums transition-all"
              placeholder="••••••"
              required
            />
            <PinSlotPreview length={pin.length} />
          </div>

          <button
            type="submit"
            disabled={submitting || pin.length !== 6}
            className="w-full py-3.5 bg-gradient-to-r from-[#163682] to-[#1D4ED8] hover:from-[#122D6E] hover:to-[#1E40AF] active:scale-[0.99] disabled:opacity-45 text-white rounded-xl font-semibold text-sm shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2 transition-all"
          >
            {submitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                <span>Verifying PIN…</span>
              </>
            ) : (
              <>
                <span>Authorize &amp; Sign In</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <p className="text-center mt-6 text-slate-500 dark:text-slate-400 text-xs">
          Prefer password access?{' '}
          <Link to="/login" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">
            Sign in with password
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}

const REG_STEPS = [
  { label: 'Credentials', icon: Lock },
  { label: 'Personal', icon: User },
  { label: 'Address', icon: MapPin },
  { label: 'Security PIN', icon: ShieldCheck },
];

function getPasswordStrength(pw: string) {
  if (!pw) return { score: 0, label: '', color: 'bg-slate-200 dark:bg-slate-800' };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) score++;
  if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-red-500' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'bg-amber-500' };
  if (score === 3) return { score: 3, label: 'Strong', color: 'bg-blue-600' };
  return { score: 4, label: 'Institutional', color: 'bg-emerald-500' };
}

function RegisterShowcase({
  step,
  firstName,
  lastName,
  email,
  gender,
  country,
}: {
  step: number;
  firstName: string;
  lastName: string;
  email: string;
  gender: string;
  country: string;
}) {
  const fullName = `${firstName} ${lastName}`.trim() || 'Prospective Client';
  const localCur = getLocalCurrency(country);

  return (
    <div className="max-w-lg space-y-7">
      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">
          Client Onboarding
        </p>
        <h2 className="text-3xl xl:text-4xl font-bold tracking-tight leading-tight text-white [text-wrap:balance]">
          Provision your multi-currency account in 4 guided steps.
        </h2>
        <p className="text-sm text-blue-100/80 leading-relaxed">
          Your profile, primary currency corridor, and 6-digit custody PIN are configured instantly upon completion.
        </p>
      </div>

      {/* Live Client Profile Preview */}
      <div className="animate-float-slow">
        <div className="relative overflow-hidden rounded-3xl p-6 border border-blue-400/25 bg-gradient-to-br from-[#1B3C8D]/95 via-[#102359]/95 to-[#09122E]/95 shadow-2xl shadow-blue-950/50">
          <SapphireWavePattern className="opacity-45" />
          <div className="relative z-10 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <UserAvatar
                  gender={gender}
                  name={fullName}
                  size={54}
                  rounded="2xl"
                  className="ring-2 ring-white/25 transition-all duration-300"
                />
                <div className="min-w-0">
                  <p className="text-base font-bold text-white truncate">{fullName}</p>
                  <p className="text-xs text-blue-200/85 truncate">
                    {email || 'client@domain.com'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/[0.08] border border-white/15 shrink-0">
                <FlagIcon currency={localCur.code} size={18} />
                <span className="text-xs font-semibold text-white">{localCur.code}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-white/10">
              {REG_STEPS.map((s, idx) => {
                const done = step > idx + 1;
                const active = step === idx + 1;
                return (
                  <div
                    key={s.label}
                    className={`rounded-xl px-3 py-2 border flex items-center gap-2 text-xs transition-all duration-300 ${
                      done
                        ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                        : active
                        ? 'bg-white/12 border-blue-300/45 text-white'
                        : 'bg-white/[0.03] border-white/10 text-blue-200/60'
                    }`}
                  >
                    {done ? <CheckCircle2 size={14} className="text-emerald-400 shrink-0" /> : <s.icon size={14} className="shrink-0" />}
                    <span className="font-medium truncate">{s.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 text-xs text-blue-200/80">
        <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
        <span>Zero opening fees · Instant account number issuance · 24/7 private settlement desk</span>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    email: '',
    password: '',
    confirm: '',
    referral: '',
    firstName: '',
    lastName: '',
    phone: '',
    birthDate: '',
    gender: 'Male',
    street: '',
    state: '',
    city: '',
    country: 'United States of America',
    zipcode: '',
    pin: '',
    confirmPin: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { setUser, refreshBalances } = useApp();
  const navigate = useNavigate();

  const update = (k: keyof typeof form, v: string) => setForm((p) => ({ ...p, [k]: v }));
  const pwStrength = getPasswordStrength(form.password);

  const handleNext = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (step === 1) {
      if (!form.email || !form.password) return setError('Please fill all required fields');
      if (form.password !== form.confirm) return setError('Passwords do not match');
      if (form.password.length < 8) return setError('Password must be at least 8 characters');
      setStep(2);
    } else if (step === 2) {
      if (!form.firstName || !form.lastName) return setError('Please provide your first and last name');
      setStep(3);
    } else if (step === 3) {
      if (!form.street || !form.city) return setError('Please provide at least street and city');
      setStep(4);
    } else if (step === 4) {
      if (form.pin.length !== 6) return setError('PIN must be 6 digits');
      if (form.pin !== form.confirmPin) return setError('PINs do not match');
      setSubmitting(true);
      try {
        const res = await api.register({
          name: `${form.firstName} ${form.lastName}`.trim(),
          email: form.email,
          password: form.password,
          referralCode: form.referral,
          phone: form.phone,
          birthDate: form.birthDate,
          gender: form.gender,
          street: form.street,
          state: form.state,
          city: form.city,
          country: form.country,
          zipcode: form.zipcode,
        });
        if (res.token) {
          localStorage.setItem('token', res.token);
          await api.setupPin(form.email, form.pin);
          setUser(res.user);
          await refreshBalances();
        }
        setStep(5);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Registration failed');
      } finally {
        setSubmitting(false);
      }
    }
  };

  return (
    <AuthShell
      maxWidth="max-w-xl"
      backdropImage={HERO_IMAGES.investment}
      showcase={
        <RegisterShowcase
          step={step}
          firstName={form.firstName}
          lastName={form.lastName}
          email={form.email}
          gender={form.gender}
          country={form.country}
        />
      }
    >
      <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-md rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_20px_50px_-24px_rgba(15,23,42,0.22)] p-6 sm:p-8">
        {step < 5 && (
          <div className="mb-7">
            <div className="flex items-center justify-between gap-2 mb-5">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                  Create Account
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Step {step} of 4 · {REG_STEPS[step - 1].label}
                </p>
              </div>
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                {Math.round((step / 4) * 100)}%
              </span>
            </div>

            {/* Smooth Animated Progress Bar */}
            <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mb-4">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#163682] to-[#2563EB] transition-all duration-500 ease-out"
                style={{ width: `${(step / 4) * 100}%` }}
              />
            </div>

            <div className="grid grid-cols-4 gap-2">
              {REG_STEPS.map((item, idx) => {
                const Icon = item.icon;
                const completed = step > idx + 1;
                const active = step === idx + 1;
                return (
                  <div
                    key={item.label}
                    className={`flex items-center gap-1.5 text-[11px] font-semibold transition-colors ${
                      completed
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : active
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all ${
                        completed
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                          : active
                          ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                      }`}
                    >
                      {completed ? <Check size={12} /> : <Icon size={11} />}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {error && (
          <div className="mb-5 p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-2xl text-red-600 dark:text-red-400 text-xs sm:text-sm font-medium flex items-center gap-2.5 animate-auth-shake">
            <AlertTriangle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {step < 5 ? (
          <form onSubmit={handleNext} className="space-y-4">
            <div key={step} className="animate-auth-step">
              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      Email Address *
                    </label>
                    <div className="relative group">
                      <Mail
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors"
                      />
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => update('email', e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all"
                        placeholder="your@email.com"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      Password *
                    </label>
                    <div className="relative group">
                      <Lock
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors"
                      />
                      <input
                        type={showPass ? 'text' : 'password'}
                        value={form.password}
                        onChange={(e) => update('password', e.target.value)}
                        className="w-full pl-10 pr-11 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all"
                        placeholder="Minimum 8 characters"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                        aria-label="Toggle password visibility"
                      >
                        {showPass ? <Eye size={17} /> : <EyeOff size={17} />}
                      </button>
                    </div>
                    {form.password && (
                      <div className="mt-2 space-y-1">
                        <div className="grid grid-cols-4 gap-1.5">
                          {[1, 2, 3, 4].map((level) => (
                            <div
                              key={level}
                              className={`h-1 rounded-full transition-all duration-300 ${
                                pwStrength.score >= level ? pwStrength.color : 'bg-slate-200 dark:bg-slate-800'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Strength: <span className="font-semibold">{pwStrength.label}</span>
                        </p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      Confirm Password *
                    </label>
                    <div className="relative group">
                      <Lock
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors"
                      />
                      <input
                        type={showPass ? 'text' : 'password'}
                        value={form.confirm}
                        onChange={(e) => update('confirm', e.target.value)}
                        className="w-full pl-10 pr-10 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all"
                        placeholder="Re-enter password"
                        required
                      />
                      {form.confirm && form.confirm === form.password && (
                        <CheckCircle2 size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-500" />
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      Referral Code (Optional)
                    </label>
                    <input
                      type="text"
                      value={form.referral}
                      onChange={(e) => update('referral', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all"
                      placeholder="Partner or advisor referral code"
                    />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                        First Name *
                      </label>
                      <input
                        type="text"
                        value={form.firstName}
                        onChange={(e) => update('firstName', e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all"
                        placeholder="Legal first name"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                        Last Name *
                      </label>
                      <input
                        type="text"
                        value={form.lastName}
                        onChange={(e) => update('lastName', e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all"
                        placeholder="Legal surname"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                        Phone Number
                      </label>
                      <div className="relative group">
                        <Phone
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors"
                        />
                        <input
                          type="text"
                          value={form.phone}
                          onChange={(e) => update('phone', e.target.value)}
                          className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all"
                          placeholder="+1 xxx xxx xxxx"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                        Birth Date
                      </label>
                      <input
                        type="date"
                        value={form.birthDate}
                        onChange={(e) => update('birthDate', e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                      Gender &amp; Contact Profile
                    </label>
                    <div className="grid grid-cols-3 gap-2.5">
                      {(['Male', 'Female', 'Other'] as const).map((g) => {
                        const selected = form.gender === g;
                        return (
                          <button
                            key={g}
                            type="button"
                            onClick={() => update('gender', g)}
                            className={`p-2.5 rounded-2xl border flex items-center gap-2.5 text-left transition-all ${
                              selected
                                ? 'border-blue-600 bg-blue-50/80 dark:bg-blue-950/40 ring-2 ring-blue-500/20'
                                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 hover:border-slate-300 dark:hover:border-slate-600'
                            }`}
                          >
                            <UserAvatar gender={g} size={30} />
                            <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                              {g}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      Street Address *
                    </label>
                    <div className="relative group">
                      <Building2
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors"
                      />
                      <input
                        type="text"
                        value={form.street}
                        onChange={(e) => update('street', e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all"
                        placeholder="Street number and name"
                        required
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                        City *
                      </label>
                      <input
                        type="text"
                        value={form.city}
                        onChange={(e) => update('city', e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all"
                        placeholder="City"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                        State / Province
                      </label>
                      <input
                        type="text"
                        value={form.state}
                        onChange={(e) => update('state', e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all"
                        placeholder="State or region"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                        Jurisdiction / Country
                      </label>
                      <div className="relative group">
                        <Globe
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                        />
                        <select
                          value={form.country}
                          onChange={(e) => update('country', e.target.value)}
                          className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all"
                        >
                          <option>United States of America</option>
                          <option>United Kingdom</option>
                          <option>Canada</option>
                          <option>Australia</option>
                          <option>Germany</option>
                          <option>France</option>
                          <option>United Arab Emirates</option>
                          <option>Switzerland</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                        Zip / Postal Code
                      </label>
                      <input
                        type="text"
                        value={form.zipcode}
                        onChange={(e) => update('zipcode', e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all"
                        placeholder="Postal code"
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-2xl bg-blue-50/80 dark:bg-blue-950/35 border border-blue-200/80 dark:border-blue-900/60 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2.5">
                    <ShieldCheck size={16} className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                    <span>
                      Your 6-digit PIN authorizes all transfers, card controls, and quick PIN sign-in.
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      6-Digit Security PIN
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={form.pin}
                      onChange={(e) => update('pin', e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-center text-2xl tracking-[0.55em] tabular-nums focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all"
                      placeholder="••••••"
                      required
                    />
                    <PinSlotPreview length={form.pin.length} />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      Confirm 6-Digit PIN
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={form.confirmPin}
                      onChange={(e) => update('confirmPin', e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-center text-2xl tracking-[0.55em] tabular-nums focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all"
                      placeholder="••••••"
                      required
                    />
                    <PinSlotPreview length={form.confirmPin.length} />
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setStep((s) => s - 1);
                  }}
                  className="px-5 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  Back
                </button>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-3.5 px-4 bg-gradient-to-r from-[#163682] to-[#1D4ED8] hover:from-[#122D6E] hover:to-[#1E40AF] active:scale-[0.99] disabled:opacity-45 text-white rounded-xl font-semibold text-sm shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2 transition-all whitespace-nowrap"
              >
                {submitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    <span>Provisioning Account…</span>
                  </>
                ) : (
                  <>
                    <span>{step < 4 ? 'Continue' : 'Complete Registration'}</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          <div key="complete" className="text-center py-4 space-y-5 animate-auth-step">
            <div className="relative w-20 h-20 mx-auto">
              <UserAvatar
                gender={form.gender}
                name={`${form.firstName} ${form.lastName}`.trim()}
                size={80}
                rounded="2xl"
                className="ring-4 ring-emerald-500/20"
              />
              <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center border-2 border-white dark:border-[#0D1528]">
                <Check size={14} />
              </span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Account Provisioned</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-sm mx-auto leading-relaxed">
                Welcome, <span className="font-semibold text-slate-900 dark:text-white">{form.firstName} {form.lastName}</span>. Your Security Finance Bank of New York account is active with a <span className="font-semibold tabular-nums">$0.00</span> starting balance.
              </p>
            </div>
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full py-3.5 bg-gradient-to-r from-[#163682] to-[#1D4ED8] hover:from-[#122D6E] hover:to-[#1E40AF] text-white rounded-xl font-semibold text-sm shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2 transition-all"
            >
              <span>Enter Dashboard</span>
              <ArrowRight size={16} />
            </button>
          </div>
        )}

        {step < 5 && (
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Already have an account?</span>
            <Link to="/login" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">
              Sign in →
            </Link>
          </div>
        )}
      </div>
    </AuthShell>
  );
}

function AdminShowcase() {
  return (
    <div className="max-w-lg space-y-6">
      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
          Institutional Oversight
        </p>
        <h2 className="text-3xl xl:text-4xl font-bold tracking-tight leading-tight text-white [text-wrap:balance]">
          Compliance, treasury clearance &amp; live client settlement desk.
        </h2>
        <p className="text-sm text-blue-100/80 leading-relaxed">
          Restricted console for authorized officers managing KYC approvals, withdrawal clearances, and multi-currency ledger operations.
        </p>
      </div>
      <div className="rounded-3xl p-6 border border-white/15 bg-white/[0.06] backdrop-blur-md space-y-3 animate-float-slow">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400/15 text-amber-300 flex items-center justify-center">
            <Crown size={20} />
          </div>
          <div>
            <p className="text-sm font-bold text-white">Officer Authorization Required</p>
            <p className="text-xs text-blue-200/80">All administrative actions are logged to the audit ledger</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminRegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', adminCode: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setUser, refreshBalances } = useApp();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.adminRegister(form);
      if (res.token) {
        localStorage.setItem('token', res.token);
        setUser(res.user);
        await refreshBalances();
        navigate('/admin');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Admin provisioning failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell showcase={<AdminShowcase />} backdropImage={HERO_IMAGES.trading}>
      <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-md rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_20px_50px_-24px_rgba(15,23,42,0.22)] p-6 sm:p-8">
        <div className="mb-6">
          <div className="w-12 h-12 bg-slate-900 dark:bg-blue-600 rounded-2xl flex items-center justify-center mb-4">
            <Crown size={22} className="text-amber-400" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin Console Registration</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Provision an institutional administrator account
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-xs sm:text-sm animate-auth-shake">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:border-blue-600 focus:outline-none"
              placeholder="Admin Officer Name"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Institutional Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:border-blue-600 focus:outline-none"
              placeholder="officer@securityfinancebankny.com"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Password</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:border-blue-600 focus:outline-none"
              placeholder="Min 8 characters"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Admin Authorization Code</label>
            <input
              type="text"
              required
              value={form.adminCode}
              onChange={(e) => setForm((p) => ({ ...p, adminCode: e.target.value }))}
              placeholder="Enter authorization code"
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-mono focus:border-blue-600 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white rounded-xl font-semibold text-sm transition-colors"
          >
            {loading ? 'Provisioning…' : 'Create Admin Account'}
          </button>
        </form>

        <p className="text-center mt-5 text-xs text-slate-500 dark:text-slate-400">
          <Link to="/login" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">
            Return to Sign In
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [code, setCode] = useState(searchParams.get('code') || '');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.verifyEmail(email, code);
      setDone(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Verification failed');
    }
  };

  return (
    <AuthShell showcase={<LoginShowcase />} backdropImage={HERO_IMAGES.banking}>
      <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-md rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_20px_50px_-24px_rgba(15,23,42,0.22)] p-6 sm:p-8 text-center">
        <div className="w-14 h-14 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Mail size={26} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Verify Your Email</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          Confirm your Security Finance Bank of New York inbox address
        </p>

        {done ? (
          <div className="space-y-4 animate-auth-step">
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-emerald-700 dark:text-emerald-300 text-sm font-medium">
              Email address verified.
            </div>
            <Link
              to="/login"
              className="block w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-sm transition-colors"
            >
              Proceed to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4 text-left">
            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-xs animate-auth-shake">
                {error}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:border-blue-600 focus:outline-none"
                placeholder="you@domain.com"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Verification Code
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="6-digit code"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 rounded-xl text-center text-xl tabular-nums tracking-widest focus:border-blue-600 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-sm transition-colors"
            >
              Verify Email
            </button>
          </form>
        )}
      </div>
    </AuthShell>
  );
}

export function PinSetupPage() {
  const { user } = useApp();
  const navigate = useNavigate();
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (pin.length !== 6) return setError('PIN must be 6 digits');
    if (pin !== confirm) return setError('PINs do not match');
    setLoading(true);
    try {
      await api.setupPin(email || user?.email || '', pin);
      navigate(user ? '/dashboard' : '/login');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to set PIN');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell showcase={<LoginShowcase />} backdropImage={HERO_IMAGES.banking}>
      <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-md rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_20px_50px_-24px_rgba(15,23,42,0.22)] p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-gradient-to-br from-[#1C3D8F] to-[#0B173B] rounded-2xl flex items-center justify-center mx-auto mb-4 text-white">
            <ShieldCheck size={26} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Setup Security PIN</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Protect transfers, card actions, and vault withdrawals
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm animate-auth-shake">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          {!user && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Account Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm"
                placeholder="your@email.com"
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">New 6-Digit PIN</label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              required
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 rounded-xl text-center text-2xl tabular-nums tracking-[0.55em]"
              placeholder="••••••"
            />
            <PinSlotPreview length={pin.length} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Confirm 6-Digit PIN</label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 rounded-xl text-center text-2xl tabular-nums tracking-[0.55em]"
              placeholder="••••••"
            />
            <PinSlotPreview length={confirm.length} />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-[#163682] to-[#1D4ED8] hover:from-[#122D6E] hover:to-[#1E40AF] text-white rounded-xl font-semibold text-sm shadow-lg shadow-blue-900/20"
          >
            {loading ? 'Setting up your PIN…' : 'Save 6-Digit PIN'}
          </button>
        </form>
      </div>
    </AuthShell>
  );
}

export function SuspendedPage() {
  const { user, logout } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && user.status !== 'suspended') {
      navigate(user.isAdmin ? '/admin' : '/dashboard');
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen bg-[#F4F7FC] dark:bg-[#070C18] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white dark:bg-[#0D1528] rounded-3xl border border-slate-200 dark:border-slate-800 p-8 text-center shadow-xl animate-auth-enter">
        <div className="w-20 h-20 bg-amber-100 dark:bg-amber-950/60 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertTriangle size={40} className="text-amber-500" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Account Suspended</h1>
        <p className="text-slate-600 dark:text-slate-300 mb-4 leading-relaxed text-sm">
          Your account has been suspended for compliance review.
        </p>
        <p className="text-slate-600 dark:text-slate-400 mb-8 leading-relaxed text-sm">
          If you think this was a mistake, please contact support.
        </p>
        <button
          onClick={() => navigate('/support')}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors mb-3 text-sm"
        >
          Contact Support
        </button>
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="w-full py-2.5 text-sm text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
        >
          Sign out
        </button>
        {user && (
          <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
            <p className="text-xs text-slate-400">Account: {user.email}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminPortalLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { user, login, logout } = useApp();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await login(email, password);
      if (!res.user?.isAdmin) {
        logout();
        setError('Access restricted to institutional administrators.');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Admin authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell showcase={<AdminShowcase />} backdropImage={HERO_IMAGES.trading} darkBackdrop>
      <div className="bg-slate-900/95 backdrop-blur-md rounded-3xl border border-slate-800 shadow-2xl p-6 sm:p-8 text-white">
        <div className="mb-7">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-blue-950/40">
            <Crown size={22} className="text-amber-300" />
          </div>
          <h1 className="text-2xl font-bold text-white">Admin Console</h1>
          <p className="text-slate-400 text-sm mt-1">
            Sign in with administrator credentials
          </p>
        </div>

        {user && !user.isAdmin && (
          <div className="mb-4 p-3 bg-amber-950/40 border border-amber-800 rounded-xl text-amber-200 text-xs">
            Signed in as <strong>{user.email}</strong>. Authenticate with an administrator account to access the admin panel.
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-950/40 border border-red-800 rounded-xl text-red-400 text-sm animate-auth-shake">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Admin Email or ID</label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800/90 text-white border border-slate-700 rounded-xl text-sm focus:border-blue-500 focus:outline-none"
              placeholder="admin@securityfinancebankny.com"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-800/90 border border-slate-700 rounded-xl text-sm focus:border-blue-500 focus:outline-none pr-10 text-white"
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                aria-label="Toggle password visibility"
              >
                {showPass ? <Eye size={18} /> : <EyeOff size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-xl font-semibold text-sm transition-colors"
          >
            {submitting ? 'Authenticating…' : 'Sign in to Admin Panel'}
          </button>
        </form>

        <div className="flex items-center justify-between mt-6 text-xs text-slate-400">
          <Link to="/" className="hover:text-white">← Back to Home</Link>
          <Link to="/admin-register" className="text-blue-400 font-semibold hover:text-blue-300">
            Admin Registration
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
