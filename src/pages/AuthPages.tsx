import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Crown,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  User,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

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
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Wallet size={28} className="text-white" />
          </div>
          <h1 className="text-2xl text-slate-900 font-bold">Secured Login</h1>
          <p className="text-slate-500 text-sm mt-1">Access your PGF dashboard</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">{error}</div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitCredentials(email, password);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm text-slate-600 mb-1.5">Email or Account ID</label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 text-slate-800 border border-slate-200 rounded-xl text-sm focus:border-blue-500 focus:outline-none"
              placeholder="Enter your UUID or email"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-slate-600 mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:border-blue-500 focus:outline-none pr-10 text-slate-800"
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

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span className="text-slate-500">Remember me</span>
            </label>
            <Link to="/pin-login" className="text-blue-600 hover:text-blue-500 text-sm font-medium">
              Login with 6-Digit PIN
            </Link>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-xl font-semibold transition-colors"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="flex items-center justify-between mt-6 text-xs text-slate-400">
          <Link to="/" className="hover:text-slate-700">← Back to Home</Link>
          <span>
            Don&apos;t have an account?{' '}
            <Link to="/register" className="text-blue-600 font-semibold hover:text-blue-500">
              Create account
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
}

export function PinLoginPage() {
  const [email, setEmail] = useState('');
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
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 w-full max-w-md">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-500 text-sm font-medium mb-6"
        >
          <ArrowLeft size={18} />
          <span>Back</span>
        </button>

        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <KeyRound size={28} className="text-white" />
          </div>
          <h1 className="text-2xl text-slate-900 font-bold">Login with PIN</h1>
          <p className="text-slate-500 text-sm mt-1">Use your 6-digit PIN to regain access</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-slate-600 mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 text-slate-800 border border-slate-200 rounded-xl text-sm focus:border-blue-500 focus:outline-none"
              placeholder="Enter your email"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-slate-600 mb-1.5">6-Digit PIN</label>
            <input
              type="password"
              inputMode="numeric"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              maxLength={6}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none text-slate-800 tracking-[0.5em] text-center text-2xl font-mono"
              placeholder="••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-xl font-semibold transition-colors"
          >
            {submitting ? 'Verifying…' : 'Login with PIN'}
          </button>
        </form>

        <p className="text-center mt-6 text-slate-400 text-sm">
          Remember your password?{' '}
          <Link to="/login" className="text-blue-600 font-medium hover:text-blue-500">
            Sign in with password
          </Link>
        </p>
      </div>
    </div>
  );
}

const REG_STEPS = ['Authentication', 'Personal', 'Address', 'Pin Setup'];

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
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-8">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 w-full max-w-lg">
        {step < 5 && (
          <div className="text-center mb-8">
            <h1 className="text-2xl text-slate-900 font-bold mb-6">Create Account</h1>
            <div className="flex items-center gap-2">
              {REG_STEPS.map((label, idx) => (
                <div key={label} className="flex-1 flex flex-col items-center gap-2">
                  <div className={`h-1.5 w-full rounded-full ${step > idx ? 'bg-blue-600' : 'bg-slate-200'}`} />
                  <span className={`text-[10px] font-medium ${step > idx ? 'text-blue-600' : 'text-slate-400'}`}>
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">{error}</div>
        )}

        {step < 5 ? (
          <form onSubmit={handleNext} className="space-y-4">
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Lock size={18} className="text-blue-600" /> Authentication
                </h2>
                <div>
                  <label className="block text-sm text-slate-600 mb-1.5">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => update('email', e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-sm focus:border-blue-500 focus:outline-none"
                    placeholder="your@email.com"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1.5">Password</label>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={form.password}
                      onChange={(e) => update('password', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-sm focus:border-blue-500 focus:outline-none pr-10"
                      placeholder="Min 8 characters"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                    >
                      {showPass ? <Eye size={18} /> : <EyeOff size={18} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1.5">Confirm Password</label>
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.confirm}
                    onChange={(e) => update('confirm', e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-sm focus:border-blue-500 focus:outline-none"
                    placeholder="Confirm password"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1.5">Referral Code (Optional)</label>
                  <input
                    type="text"
                    value={form.referral}
                    onChange={(e) => update('referral', e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-sm focus:border-blue-500 focus:outline-none"
                    placeholder="Enter referral code"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <User size={18} className="text-blue-600" /> Personal Info
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-600 mb-1.5">First Name *</label>
                    <input
                      type="text"
                      value={form.firstName}
                      onChange={(e) => update('firstName', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-sm focus:border-blue-500 focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-slate-600 mb-1.5">Last Name *</label>
                    <input
                      type="text"
                      value={form.lastName}
                      onChange={(e) => update('lastName', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-sm focus:border-blue-500 focus:outline-none"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1.5">Phone</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => update('phone', e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-sm focus:border-blue-500 focus:outline-none"
                    placeholder="+1 xxx xxx xxxx"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-600 mb-1.5">Birth Date</label>
                    <input
                      type="date"
                      value={form.birthDate}
                      onChange={(e) => update('birthDate', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-sm focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-slate-600 mb-1.5">Gender</label>
                    <select
                      value={form.gender}
                      onChange={(e) => update('gender', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-sm focus:border-blue-500 focus:outline-none"
                    >
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <MapPin size={18} className="text-blue-600" /> Residential Address
                </h2>
                <div>
                  <label className="block text-sm text-slate-600 mb-1.5">Street Address *</label>
                  <input
                    type="text"
                    value={form.street}
                    onChange={(e) => update('street', e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-sm focus:border-blue-500 focus:outline-none"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-600 mb-1.5">City *</label>
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) => update('city', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-sm focus:border-blue-500 focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-slate-600 mb-1.5">State / Province</label>
                    <input
                      type="text"
                      value={form.state}
                      onChange={(e) => update('state', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-sm focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-600 mb-1.5">Country</label>
                    <select
                      value={form.country}
                      onChange={(e) => update('country', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-sm focus:border-blue-500 focus:outline-none"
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
                  <div>
                    <label className="block text-sm text-slate-600 mb-1.5">Zip / Postal Code</label>
                    <input
                      type="text"
                      value={form.zipcode}
                      onChange={(e) => update('zipcode', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-sm focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <ShieldCheck size={18} className="text-blue-600" /> Set 6-Digit Transaction PIN
                </h2>
                <div>
                  <label className="block text-sm text-slate-600 mb-1.5">6-Digit PIN</label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={form.pin}
                    onChange={(e) => update('pin', e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-center text-2xl tracking-[0.5em] font-mono focus:border-blue-500 focus:outline-none"
                    placeholder="••••••"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1.5">Confirm 6-Digit PIN</label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={form.confirmPin}
                    onChange={(e) => update('confirmPin', e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-center text-2xl tracking-[0.5em] font-mono focus:border-blue-500 focus:outline-none"
                    placeholder="••••••"
                    required
                  />
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => setStep((s) => s - 1)}
                  className="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:bg-slate-50"
                >
                  Back
                </button>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-xl font-semibold text-sm transition-colors"
              >
                {step < 4 ? 'Continue' : submitting ? 'Creating Account…' : 'Complete Registration'}
              </button>
            </div>
          </form>
        ) : (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 size={36} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Account Provisioned</h2>
            <p className="text-sm text-slate-600">
              Your Prestige Global Finance account is active and ready for funding.
            </p>
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold"
            >
              Go to Dashboard
            </button>
          </div>
        )}

        <p className="text-center mt-6 text-slate-400 text-sm">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 font-medium hover:text-blue-500">
            Sign in
          </Link>
        </p>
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
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Crown size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Console Registration</h1>
          <p className="text-xs text-slate-500 mt-1">Provision an institutional administrator account</p>
        </div>

        {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-slate-600 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              placeholder="Admin Officer Name"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">Institutional Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              placeholder="officer@prestigeglobal.com"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">Password</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              placeholder="Min 8 characters"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">Admin Authorization Code</label>
            <input
              type="text"
              required
              value={form.adminCode}
              onChange={(e) => setForm((p) => ({ ...p, adminCode: e.target.value }))}
              placeholder="Enter authorization code"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold text-sm"
          >
            {loading ? 'Provisioning…' : 'Create Admin Account'}
          </button>
        </form>

        <p className="text-center mt-5 text-xs text-slate-500">
          <Link to="/login" className="text-blue-600 font-semibold">Return to Sign In</Link>
        </p>
      </div>
    </div>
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
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 w-full max-w-md text-center">
        <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Mail size={28} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Verify Your Email</h1>
        <p className="text-sm text-slate-500 mb-6">Confirm your Prestige Global Finance inbox address</p>

        {done ? (
          <div className="space-y-4">
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-sm font-medium">
              Email address verified.
            </div>
            <Link to="/login" className="block w-full py-3 bg-blue-600 text-white rounded-xl font-semibold text-sm">
              Proceed to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4 text-left">
            {error && <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs">{error}</div>}
            <div>
              <label className="block text-sm text-slate-600 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                placeholder="you@domain.com"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">Verification Code</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="6-digit code"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-center text-xl font-mono tracking-widest"
              />
            </div>
            <button type="submit" className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-sm">
              Verify Email
            </button>
          </form>
        )}
      </div>
    </div>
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
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <ShieldCheck size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Setup Security PIN</h1>
          <p className="text-sm text-slate-500 mt-1">Protect transfers, card actions, and vault withdrawals</p>
        </div>

        {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">{error}</div>}

        <form onSubmit={handleSave} className="space-y-4">
          {!user && (
            <div>
              <label className="block text-sm text-slate-600 mb-1">Account Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                placeholder="your@email.com"
              />
            </div>
          )}
          <div>
            <label className="block text-sm text-slate-600 mb-1">New 6-Digit PIN</label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              required
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-center text-2xl font-mono tracking-[0.5em]"
              placeholder="••••••"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">Confirm 6-Digit PIN</label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-center text-2xl font-mono tracking-[0.5em]"
              placeholder="••••••"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-sm"
          >
            {loading ? 'Setting up your PIN…' : 'Save 6-Digit PIN'}
          </button>
        </form>
      </div>
    </div>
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
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 text-center">
        <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertTriangle size={40} className="text-amber-500" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-4">Account Suspended</h1>
        <p className="text-slate-600 mb-4 leading-relaxed">
          Your account has been suspended for compliance review.
        </p>
        <p className="text-slate-600 mb-8 leading-relaxed">
          If you think this was a mistake, please contact support.
        </p>
        <button
          onClick={() => window.dispatchEvent(new CustomEvent('openChatWidget'))}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors mb-3"
        >
          Contact Support
        </button>
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="w-full py-2.5 text-sm text-slate-500 hover:text-slate-800"
        >
          Sign out
        </button>
        {user && (
          <div className="mt-6 pt-6 border-t border-slate-100">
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
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-10">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-7">
          <div className="w-16 h-16 bg-slate-900 dark:bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Crown size={28} className="text-amber-400" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin Console</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Sign in with administrator credentials
          </p>
        </div>

        {user && !user.isAdmin && (
          <div className="mb-4 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl text-amber-800 dark:text-amber-200 text-xs">
            Signed in as <strong>{user.email}</strong>. Authenticate with an administrator account to access the admin panel.
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5">Admin Email or ID</label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:border-blue-500 focus:outline-none"
              placeholder="admin@prestigeglobal.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-slate-600 dark:text-slate-300 mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:border-blue-500 focus:outline-none pr-10 text-slate-800 dark:text-white"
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
            className="w-full py-3 bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 disabled:opacity-40 text-white rounded-xl font-semibold transition-colors"
          >
            {submitting ? 'Authenticating…' : 'Sign in to Admin Panel'}
          </button>
        </form>

        <div className="flex items-center justify-between mt-6 text-xs text-slate-400">
          <Link to="/" className="hover:text-slate-700 dark:hover:text-slate-200">← Back to Home</Link>
          <Link to="/admin-register" className="text-blue-600 font-semibold hover:text-blue-500">
            Admin Registration
          </Link>
        </div>
      </div>
    </div>
  );
}

