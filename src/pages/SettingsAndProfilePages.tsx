import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  Check,
  CheckCircle2,
  ChevronRight,
  Coins,
  Copy,
  Fingerprint,
  Headphones,
  KeyRound,
  Lock,
  LogOut,
  Moon,
  ScanFace,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Trash2,
  Upload,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../services/api';
import { CRYPTO_COINS } from '../data/constants';
import { CryptoAddressItem } from '../types';
import { AtmosphericBackdrop, CoinIcon, SapphireWavePattern, UserAvatar } from '../components/BrandAssets';
import { BottomNav, LoadingSpinner } from '../components/LayoutChrome';

export function SettingsPage() {
  const navigate = useNavigate();
  const { user, logout, notifications } = useApp();
  const { isDark, toggleTheme } = useTheme();
  const unread = notifications.filter((n) => !n.read).length;

  const links = [
    { icon: User, label: 'Personal Profile & Limits', desc: 'View account tier, ID & registered address', path: '/profile' },
    { icon: Lock, label: 'Security & Authentication', desc: 'Password, PIN, 2FA & Biometric Auth', path: '/settings/security' },
    { icon: Coins, label: 'Manage Crypto Assets', desc: 'Choose which digital currencies display on dashboard', path: '/settings/manage-crypto' },
    { icon: Wallet, label: 'Deposit Wallet Addresses', desc: 'Inspect multi-network receiving addresses', path: '/settings/addresses' },
    { icon: ShieldCheck, label: 'Identity Verification (KYC)', desc: `Status: ${user?.kyc_status?.toUpperCase() || 'UNVERIFIED'}`, path: '/kyc' },
    { icon: Bell, label: 'Notifications Center', desc: unread > 0 ? `${unread} unread alert(s)` : 'All notifications caught up', path: '/notifications' },
    { icon: Headphones, label: 'Customer Support', desc: 'Message our banking & settlement verification desk', path: '/support' },
  ];

  return (
    <div className="relative min-h-screen bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 pb-24 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-20 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center gap-3">
        <button
          onClick={() => navigate('/dashboard')}
          className="w-9 h-9 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="font-bold text-lg text-slate-900 dark:text-white">Account Settings</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
        </div>
      </div>

      <div className="relative z-10 max-w-xl mx-auto p-4 sm:p-6 space-y-5">
        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="w-full relative overflow-hidden rounded-3xl p-4 text-white shadow-lg shadow-blue-950/20 border border-blue-400/20 bg-gradient-to-br from-[#1C3D8F] via-[#102359] to-[#09122E] flex items-center justify-between gap-3 text-left"
        >
          <SapphireWavePattern className="opacity-40" />
          <div className="relative z-10 flex items-center gap-3.5 min-w-0">
            <UserAvatar
              gender={user?.gender}
              name={user?.name}
              size={48}
              rounded="2xl"
              className="ring-2 ring-white/20"
            />
            <div className="min-w-0">
              <p className="font-bold text-sm text-white truncate">{user?.name || 'Client Account'}</p>
              <p className="text-xs text-blue-200 truncate">{user?.email}</p>
            </div>
          </div>
          <ChevronRight size={18} className="relative z-10 text-blue-200 shrink-0" />
        </button>

        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] divide-y divide-slate-100/90 dark:divide-slate-800/80 overflow-hidden">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className="w-full p-4 flex items-center justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors text-left"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0">
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">{item.label}</p>
                    <p className="text-xs text-slate-500 truncate">{item.desc}</p>
                  </div>
                </div>
                <ChevronRight size={16} className="text-slate-400 shrink-0" />
              </button>
            );
          })}
        </div>

        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 flex items-center justify-center">
              {isDark ? <Sun size={18} className="text-amber-500" /> : <Moon size={18} className="text-slate-600" />}
            </div>
            <div>
              <p className="font-semibold text-sm text-slate-900 dark:text-white">Appearance Theme</p>
              <p className="text-xs text-slate-500">{isDark ? 'Dark Mode' : 'Light Mode'}</p>
            </div>
          </div>
          <button
            onClick={toggleTheme}
            className={`w-12 h-6 rounded-full p-0.5 transition-colors ${isDark ? 'bg-blue-600' : 'bg-slate-300'}`}
          >
            <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${isDark ? 'translate-x-6' : ''}`} />
          </button>
        </div>

        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="w-full py-3.5 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 font-semibold text-sm flex items-center justify-center gap-2"
        >
          <LogOut size={16} /> Log Out of Account
        </button>
      </div>
      <BottomNav />
    </div>
  );
}

export function SecuritySettingsPage() {
  const navigate = useNavigate();
  const { user, setUser } = useApp();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [pinMsg, setPinMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [toggling2FA, setToggling2FA] = useState(false);

  // Biometric Authentication (FaceID / Fingerprint simulation)
  const [biometricMode, setBiometricMode] = useState<'face_id' | 'fingerprint'>(
    user?.biometric_type === 'fingerprint' ? 'fingerprint' : 'face_id'
  );
  const [biometricModal, setBiometricModal] = useState<{
    open: boolean;
    intent: 'enable' | 'verify';
    phase: 'scanning' | 'matching' | 'verified';
  }>({ open: false, intent: 'enable', phase: 'scanning' });
  const [biometricBusy, setBiometricBusy] = useState(false);
  const [biometricMsg, setBiometricMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user?.biometric_type) {
      setBiometricMode(user.biometric_type);
    }
  }, [user?.biometric_type]);

  const startBiometricSimulation = (intent: 'enable' | 'verify', selectedType: 'face_id' | 'fingerprint' = biometricMode) => {
    setBiometricMsg(null);
    setBiometricModal({ open: true, intent, phase: 'scanning' });

    setTimeout(() => {
      setBiometricModal((prev) => (prev.open ? { ...prev, phase: 'matching' } : prev));
    }, 650);

    setTimeout(async () => {
      setBiometricModal((prev) => (prev.open ? { ...prev, phase: 'verified' } : prev));
      try {
        if (intent === 'enable') {
          const res = await api.updateBiometric(true, selectedType);
          setUser(res.user);
          setBiometricMsg(`${selectedType === 'face_id' ? 'Face ID' : 'Fingerprint'} hardware passkey activated.`);
        } else {
          setBiometricMsg(`${selectedType === 'face_id' ? 'Face ID' : 'Fingerprint'} check verified cleanly.`);
        }
      } catch {
        // ignore
      }
      setTimeout(() => {
        setBiometricModal((prev) => ({ ...prev, open: false }));
      }, 850);
    }, 1500);
  };

  const handleToggleBiometric = async () => {
    if (biometricBusy) return;
    if (user?.biometric_enabled) {
      setBiometricBusy(true);
      setBiometricMsg(null);
      try {
        const res = await api.updateBiometric(false, biometricMode);
        setUser(res.user);
        setBiometricMsg('Biometric authentication disabled.');
      } finally {
        setBiometricBusy(false);
      }
    } else {
      startBiometricSimulation('enable', biometricMode);
    }
  };

  const handleSelectBiometricMode = async (mode: 'face_id' | 'fingerprint') => {
    setBiometricMode(mode);
    if (user?.biometric_enabled) {
      try {
        const res = await api.updateBiometric(true, mode);
        setUser(res.user);
        setBiometricMsg(`Switched primary biometric sensor to ${mode === 'face_id' ? 'Face ID' : 'Fingerprint'}.`);
      } catch {
        // ignore
      }
    }
  };

  const handlePassSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    try {
      const res = await api.changePassword(currentPassword, newPassword);
      setPassMsg({ ok: true, text: res.message });
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPassMsg({ ok: false, text: err instanceof Error ? err.message : 'Failed to update password' });
    }
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinMsg(null);
    try {
      const res = await api.changePin(currentPin, newPin);
      setPinMsg({ ok: true, text: res.message });
      setCurrentPin('');
      setNewPin('');
    } catch (err) {
      setPinMsg({ ok: false, text: err instanceof Error ? err.message : 'Failed to update PIN' });
    }
  };

  const handleToggle2FA = async () => {
    setToggling2FA(true);
    try {
      const res = await api.toggle2FA();
      setUser(res.user);
    } finally {
      setToggling2FA(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 pb-24 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-20 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center gap-3">
        <button
          onClick={() => navigate('/settings')}
          className="w-9 h-9 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="font-bold text-lg text-slate-900 dark:text-white">Security & Authentication</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">Password, PIN, biometrics, and two-factor controls</p>
        </div>
      </div>

      <div className="relative z-10 max-w-xl mx-auto p-4 sm:p-6 space-y-6">
        {/* 2FA Card */}
        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center">
              <Shield size={20} />
            </div>
            <div>
              <p className="font-bold text-sm text-slate-900 dark:text-white">Two-Factor Authentication (2FA)</p>
              <p className="text-xs text-slate-500">Require secondary verification on sensitive actions</p>
            </div>
          </div>
          <button
            onClick={handleToggle2FA}
            disabled={toggling2FA}
            className={`w-12 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
              user?.two_factor_enabled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                user?.two_factor_enabled ? 'translate-x-6' : ''
              }`}
            />
          </button>
        </div>

        {/* Biometric Authentication Card */}
        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] p-5 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1C3D8F] to-[#102359] text-white flex items-center justify-center shrink-0 shadow-sm">
                {biometricMode === 'face_id' ? <ScanFace size={20} /> : <Fingerprint size={20} />}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm text-slate-900 dark:text-white">
                  Biometric Authentication
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Optional Face ID or Fingerprint hardware security layer
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleToggleBiometric}
              disabled={biometricBusy}
              aria-label="Toggle Biometric Authentication"
              className={`w-12 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                user?.biometric_enabled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  user?.biometric_enabled ? 'translate-x-6' : ''
                }`}
              />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleSelectBiometricMode('face_id')}
              className={`p-3 rounded-2xl border text-left flex items-center gap-2.5 transition-all ${
                biometricMode === 'face_id'
                  ? 'border-blue-600 bg-blue-50/75 dark:bg-blue-950/40'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60'
              }`}
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                biometricMode === 'face_id' ? 'bg-blue-600 text-white' : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}>
                <ScanFace size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 dark:text-white">Face ID</p>
                <p className="text-[11px] text-slate-500 truncate">3D Facial Enclave</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleSelectBiometricMode('fingerprint')}
              className={`p-3 rounded-2xl border text-left flex items-center gap-2.5 transition-all ${
                biometricMode === 'fingerprint'
                  ? 'border-blue-600 bg-blue-50/75 dark:bg-blue-950/40'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60'
              }`}
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                biometricMode === 'fingerprint' ? 'bg-blue-600 text-white' : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}>
                <Fingerprint size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 dark:text-white">Fingerprint</p>
                <p className="text-[11px] text-slate-500 truncate">Touch Sensor Key</p>
              </div>
            </button>
          </div>

          {biometricMsg && (
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 size={14} className="shrink-0" />
              <span>{biometricMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800/80 text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              {user?.biometric_enabled
                ? `${biometricMode === 'face_id' ? 'Face ID' : 'Fingerprint'} active on this device`
                : 'Enable to add hardware biometric verification'}
            </span>
            <button
              type="button"
              onClick={() => startBiometricSimulation(user?.biometric_enabled ? 'verify' : 'enable', biometricMode)}
              className="font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              {user?.biometric_enabled ? 'Test Sensor Scan' : 'Enroll Now'}
            </button>
          </div>
        </div>

        {/* Change Password */}
        <form onSubmit={handlePassSubmit} className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <KeyRound size={18} className="text-blue-600" />
            <h2 className="font-bold text-base text-slate-900 dark:text-white">Update Password</h2>
          </div>
          {passMsg && (
            <p className={`text-xs p-2.5 rounded-xl ${passMsg.ok ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300' : 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400'}`}>
              {passMsg.text}
            </p>
          )}
          <input
            type="password"
            placeholder="Current Password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            required
          />
          <input
            type="password"
            placeholder="New Password (min 8 characters)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            required
          />
          <button type="submit" className="w-full py-3 bg-gradient-to-r from-[#16347D] to-[#1D4ED8] text-white rounded-xl text-xs font-semibold shadow-sm">
            Update Password
          </button>
        </form>

        {/* Change 6-digit PIN */}
        <form onSubmit={handlePinSubmit} className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <Lock size={18} className="text-blue-600" />
            <h2 className="font-bold text-base text-slate-900 dark:text-white">Update 6-Digit Security PIN</h2>
          </div>
          {pinMsg && (
            <p className={`text-xs p-2.5 rounded-xl ${pinMsg.ok ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300' : 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400'}`}>
              {pinMsg.text}
            </p>
          )}
          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            placeholder="Current 6-Digit PIN"
            value={currentPin}
            onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono"
            required
          />
          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            placeholder="New 6-Digit PIN"
            value={newPin}
            onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono"
            required
          />
          <button type="submit" className="w-full py-3 bg-slate-900 dark:bg-blue-600 text-white rounded-xl text-xs font-semibold">
            Save New Security PIN
          </button>
        </form>
      </div>

      {/* Biometric Simulation Modal */}
      {biometricModal.open && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
          onClick={() => setBiometricModal((prev) => ({ ...prev, open: false }))}
        >
          <div
            className="relative w-full max-w-sm rounded-3xl bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-800/80 shadow-2xl p-6 text-center space-y-5 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Security Finance Secure Enclave
              </span>
              <button
                type="button"
                onClick={() => setBiometricModal((prev) => ({ ...prev, open: false }))}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center"
                aria-label="Close biometric verification"
              >
                <X size={15} />
              </button>
            </div>

            <div className="relative mx-auto w-28 h-28 flex items-center justify-center">
              <div
                className={`absolute inset-0 rounded-3xl border-2 transition-colors duration-300 ${
                  biometricModal.phase === 'verified'
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : 'border-blue-500/50 bg-blue-500/10'
                }`}
              />
              {biometricModal.phase !== 'verified' && (
                <div className="absolute inset-x-3 h-0.5 bg-gradient-to-r from-transparent via-blue-500 to-transparent animate-scan-beam" />
              )}
              <div className="relative z-10">
                {biometricModal.phase === 'verified' ? (
                  <CheckCircle2 size={46} className="text-emerald-500" />
                ) : biometricMode === 'face_id' ? (
                  <ScanFace size={46} className="text-blue-600 dark:text-blue-400" />
                ) : (
                  <Fingerprint size={46} className="text-blue-600 dark:text-blue-400" />
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {biometricModal.phase === 'verified'
                  ? `${biometricMode === 'face_id' ? 'Face ID' : 'Fingerprint'} Verified`
                  : biometricMode === 'face_id'
                  ? 'Scanning Face ID...'
                  : 'Reading Fingerprint Sensor...'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {biometricModal.phase === 'scanning'
                  ? biometricMode === 'face_id'
                    ? 'Position your face within the secure frame'
                    : 'Place your finger gently on the biometric sensor'
                  : biometricModal.phase === 'matching'
                  ? 'Validating cryptographic device enclave key...'
                  : biometricModal.intent === 'enable'
                  ? 'Biometric layer bound to your Security Finance account'
                  : 'Hardware biometric check completed'}
              </p>
            </div>

            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 rounded-full ${
                  biometricModal.phase === 'verified'
                    ? 'w-full bg-emerald-500'
                    : biometricModal.phase === 'matching'
                    ? 'w-3/4 bg-blue-600'
                    : 'w-1/3 bg-blue-500'
                }`}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ManageCryptoPage() {
  const navigate = useNavigate();
  const [managed, setManaged] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getManagedCoins()
      .then((res) => {
        const defaults: Record<string, boolean> = {};
        CRYPTO_COINS.forEach((c) => {
          defaults[c.id] = res[c.id] !== undefined ? res[c.id] : true;
        });
        setManaged(defaults);
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleCoin = async (coinId: string) => {
    const next = { ...managed, [coinId]: !managed[coinId] };
    setManaged(next);
    await api.saveManagedCoins(next).catch(() => {});
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="relative min-h-screen bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 pb-24 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-20 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center gap-3">
        <button
          onClick={() => navigate('/settings')}
          className="w-9 h-9 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="font-bold text-lg text-slate-900 dark:text-white">Manage Crypto Assets</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">Toggle visible networks on your portfolio view</p>
        </div>
      </div>

      <div className="relative z-10 max-w-xl mx-auto p-4 sm:p-6">
        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] divide-y divide-slate-100/90 dark:divide-slate-800/80 overflow-hidden">
          {CRYPTO_COINS.map((c) => {
            const enabled = managed[c.id] !== false;
            return (
              <div key={c.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CoinIcon symbol={c.symbol} size={34} />
                  <div>
                    <p className="font-semibold text-sm text-slate-900 dark:text-white">
                      {c.name} ({c.symbol})
                    </p>
                    <p className="text-xs text-slate-500">Network: {c.network}</p>
                  </div>
                </div>
                <button
                  onClick={() => toggleCoin(c.id)}
                  className={`w-12 h-6 rounded-full p-0.5 transition-colors ${enabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'}`}
                >
                  <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${enabled ? 'translate-x-6' : ''}`} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function WalletAddressesPage() {
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState<CryptoAddressItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [network, setNetwork] = useState('All Networks');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    api
      .getCryptoAddresses()
      .then(setAddresses)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return addresses.filter((a) => {
      if (network !== 'All Networks' && a.network !== network) return false;
      if (!q) return true;
      return a.symbol.toLowerCase().includes(q) || a.network.toLowerCase().includes(q) || a.address.toLowerCase().includes(q);
    });
  }, [addresses, search, network]);

  const copyAddr = async (id: string, addr: string) => {
    await navigator.clipboard.writeText(addr).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="relative min-h-screen bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 pb-24 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-20 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center gap-3">
        <button
          onClick={() => navigate('/settings')}
          className="w-9 h-9 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="font-bold text-lg text-slate-900 dark:text-white">Custodial Wallet Addresses</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">Multi-chain deposit endpoints</p>
        </div>
      </div>

      <div className="relative z-10 max-w-2xl mx-auto p-4 sm:p-6 space-y-4">
        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-4 space-y-3">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search coin, network, or address..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {['All Networks', 'TRC20', 'ERC20', 'BEP20'].map((net) => (
              <button
                key={net}
                onClick={() => setNetwork(net)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 ${
                  network === net
                    ? 'bg-gradient-to-r from-[#16347D] to-[#1D4ED8] text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {net}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item.coin_id}
              className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_6px_20px_-12px_rgba(15,23,42,0.12)] p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <CoinIcon symbol={item.symbol} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-sm text-slate-900 dark:text-white">
                    {item.symbol} <span className="text-xs font-normal text-slate-500">({item.network})</span>
                  </p>
                  <p className="font-mono text-xs text-slate-500 truncate">{item.address}</p>
                </div>
              </div>
              <button
                onClick={() => copyAddr(item.coin_id, item.address)}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold flex items-center gap-1.5 shrink-0"
              >
                {copiedId === item.coin_id ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                {copiedId === item.coin_id ? 'Copied' : 'Copy'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ProfilePage() {
  const navigate = useNavigate();
  const { user } = useApp();
  const isVerified = user?.kyc_status === 'approved';

  const rows = [
    { label: 'Full Legal Name', value: user?.name || '—' },
    { label: 'SFBNY Account Number', value: user?.account_number || '—', mono: true },
    { label: 'Client UUID', value: user?.uuid || '—', mono: true },
    { label: 'Email Address', value: user?.email || '—' },
    { label: 'Phone Number', value: user?.phone || 'Not provided' },
    { label: 'Date of Birth', value: user?.birth_date || 'Not provided' },
    { label: 'Gender', value: user?.gender || 'Prefer not to say' },
    {
      label: 'Registered Address',
      value: [user?.street, user?.city, user?.state, user?.country, user?.zipcode].filter(Boolean).join(', ') || 'Not provided',
    },
  ];

  return (
    <div className="relative min-h-screen bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 pb-24 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-20 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center gap-3">
        <button
          onClick={() => navigate('/settings')}
          className="w-9 h-9 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="font-bold text-lg text-slate-900 dark:text-white">Client Profile</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">Institutional identity & tier limits</p>
        </div>
      </div>

      <div className="relative z-10 max-w-xl mx-auto p-4 sm:p-6 space-y-5">
        <div className="relative overflow-hidden rounded-3xl p-6 text-white shadow-2xl shadow-blue-950/25 border border-blue-400/20 bg-gradient-to-br from-[#1C3D8F] via-[#102359] to-[#09122E] flex items-center justify-between gap-4">
          <SapphireWavePattern />
          <div className="relative z-10 flex items-center gap-4 min-w-0">
            <UserAvatar
              gender={user?.gender}
              name={user?.name}
              size={56}
              rounded="2xl"
              className="ring-2 ring-white/25"
            />
            <div className="min-w-0">
              <h2 className="font-bold text-lg text-white truncate">{user?.name}</h2>
              <p className="text-xs font-semibold text-blue-200 mt-0.5 truncate">
                {isVerified ? 'Tier 3 Verified Institutional Client' : 'Tier 1 Standard Account'}
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/kyc')}
            className="relative z-10 px-3.5 py-2 rounded-xl bg-white/[0.14] hover:bg-white/[0.22] border border-white/20 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            {isVerified ? 'KYC Verified' : 'Upgrade Tier'}
          </button>
        </div>

        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] divide-y divide-slate-100/90 dark:divide-slate-800/80 overflow-hidden">
          {rows.map((r) => (
            <div key={r.label} className="p-4 flex items-center justify-between gap-4 text-xs">
              <span className="text-slate-500 shrink-0">{r.label}</span>
              <span className={`font-semibold text-slate-900 dark:text-white text-right min-w-0 ${r.mono ? 'font-mono break-all' : 'break-words'}`}>
                {r.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function KycPage() {
  const navigate = useNavigate();
  const { user, setUser } = useApp();
  const [docType, setDocType] = useState('Passport');
  const [docNumber, setDocNumber] = useState('');
  const [frontFile, setFrontFile] = useState('');
  const [backFile, setBackFile] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg('');
    try {
      const res = await api.uploadKYC({ docType, docNumber });
      setUser(res.user);
      setMsg('Verification documents submitted for institutional compliance review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 pb-24 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-20 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center gap-3">
        <button
          onClick={() => navigate('/dashboard')}
          className="w-9 h-9 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="font-bold text-lg text-slate-900 dark:text-white">Identity Verification (KYC)</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">Tier 3 Compliance & Unlimited Settlement Limits</p>
        </div>
      </div>

      <div className="relative z-10 max-w-xl mx-auto p-4 sm:p-6 space-y-5">
        <div
          className={`rounded-3xl p-5 border flex items-center gap-3.5 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] ${
            user?.kyc_status === 'approved'
              ? 'bg-emerald-50/95 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : user?.kyc_status === 'pending'
                ? 'bg-amber-50/95 dark:bg-amber-950/35 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200'
                : 'bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm border-slate-200/90 dark:border-slate-800/80'
          }`}
        >
          {user?.kyc_status === 'approved' ? (
            <CheckCircle2 size={24} className="text-emerald-600 shrink-0" />
          ) : (
            <ShieldAlert size={24} className="text-amber-600 shrink-0" />
          )}
          <div>
            <p className="font-bold text-sm uppercase">Verification Status: {user?.kyc_status || 'unverified'}</p>
            <p className="text-xs opacity-80 mt-0.5">
              {user?.kyc_status === 'approved'
                ? 'Your account is fully verified at Tier 3 institutional status.'
                : user?.kyc_status === 'pending'
                  ? 'Compliance desk is reviewing your submitted government credentials.'
                  : 'Upload a valid government-issued ID to unlock unlimited wire & crypto settlements.'}
            </p>
          </div>
        </div>

        {msg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300">
            {msg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] p-6 space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1.5">Document Type</label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="Passport">International Passport</option>
              <option value="Driver License">Driver's License</option>
              <option value="National ID">Government National ID</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1.5">Document Number</label>
            <input
              type="text"
              value={docNumber}
              onChange={(e) => setDocNumber(e.target.value)}
              placeholder="Enter ID / Passport serial number"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono"
              required
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <label className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-center cursor-pointer hover:border-blue-500 flex flex-col items-center justify-center min-h-[104px] min-w-0">
              <Upload size={20} className="mx-auto text-slate-400 mb-1.5 shrink-0" />
              <p className="text-xs font-semibold truncate w-full">{frontFile || 'Front Document Scan'}</p>
              <input
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) => setFrontFile(e.target.files?.[0]?.name || 'front-id.jpg')}
              />
            </label>
            <label className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-center cursor-pointer hover:border-blue-500 flex flex-col items-center justify-center min-h-[104px] min-w-0">
              <Upload size={20} className="mx-auto text-slate-400 mb-1.5 shrink-0" />
              <p className="text-xs font-semibold truncate w-full">{backFile || 'Back / Selfie Verification'}</p>
              <input
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) => setBackFile(e.target.files?.[0]?.name || 'back-id.jpg')}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm disabled:opacity-50"
          >
            {submitting ? 'Uploading Documents...' : 'Submit Verification Package'}
          </button>
        </form>
      </div>
    </div>
  );
}

export function NotificationsPage() {
  const navigate = useNavigate();
  const { notifications, markNotificationRead, markAllNotificationsRead, clearNotifications } = useApp();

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
            <h1 className="font-bold text-lg text-slate-900 dark:text-white">Notifications</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Security, wire & yield activity alerts</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={markAllNotificationsRead}
            className="px-3 py-1.5 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 text-xs font-semibold whitespace-nowrap shrink-0"
          >
            Mark All Read
          </button>
          <button
            onClick={clearNotifications}
            className="p-2 rounded-xl bg-red-50 dark:bg-red-950/30 text-red-600"
            title="Clear all"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className="relative z-10 max-w-xl mx-auto p-4 sm:p-6 space-y-3">
        {notifications.length === 0 ? (
          <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] p-10 text-center space-y-2">
            <Bell size={28} className="mx-auto text-blue-500" />
            <p className="font-semibold text-sm text-slate-700 dark:text-slate-300">No Notifications</p>
            <p className="text-xs text-slate-500">Account activity and compliance updates will appear here.</p>
          </div>
        ) : (
          notifications.map((n) => (
            <button
              key={n.id}
              onClick={() => markNotificationRead(n.id)}
              className={`w-full text-left p-4 rounded-2xl border transition-all shadow-[0_6px_20px_-12px_rgba(15,23,42,0.12)] ${
                n.read
                  ? 'bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm border-slate-200/90 dark:border-slate-800/80 opacity-85'
                  : 'bg-blue-50/90 dark:bg-[#111F42]/95 border-blue-300/80 dark:border-blue-700/70'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-bold text-sm text-slate-900 dark:text-white">{n.title}</p>
                {!n.read && <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 shrink-0">Unread</span>}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{n.message}</p>
              <p className="text-[10px] font-mono text-slate-400 mt-2">{new Date(n.timestamp).toLocaleString()}</p>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
