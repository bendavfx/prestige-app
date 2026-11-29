import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, ShieldAlert, ShieldCheck } from 'lucide-react';
import { User } from '../types';

export function isKycVerified(user: User | null | undefined): boolean {
  if (!user) return false;
  return Boolean(user.isAdmin || user.kyc_status === 'approved');
}

export function KycRequiredNotice({
  user,
  action = 'deposit or withdraw funds',
  onActionNavigate,
  compact = false,
}: {
  user: User | null | undefined;
  action?: string;
  onActionNavigate?: () => void;
  compact?: boolean;
}) {
  const navigate = useNavigate();
  const status = user?.kyc_status || 'unverified';
  const isPending = status === 'pending';
  const isDeclined = status === 'declined';

  const go = (path: string) => {
    onActionNavigate?.();
    navigate(path);
  };

  return (
    <div
      className={`bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] ${
        compact ? 'p-5 space-y-4' : 'p-6 sm:p-8 space-y-5'
      }`}
    >
      <div className="flex items-start gap-3.5">
        <div
          className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${
            isPending
              ? 'bg-amber-50/90 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border-amber-200/70 dark:border-amber-800/60'
              : 'bg-red-50/90 dark:bg-red-950/40 text-red-600 dark:text-red-400 border-red-200/70 dark:border-red-800/60'
          }`}
        >
          <ShieldAlert size={22} />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            KYC Status: <span className="text-slate-900 dark:text-white">{status}</span>
          </p>
          <h3 className="font-bold text-base text-slate-900 dark:text-white mt-0.5">
            {isPending
              ? 'Identity Verification Under Review'
              : isDeclined
              ? 'Identity Verification Declined'
              : 'Identity Verification Required'}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
            {isPending
              ? `Your verification documents are currently being reviewed by our compliance team. You will be able to ${action} as soon as your KYC is approved.`
              : isDeclined
              ? `Your previous KYC submission was declined. Please upload valid government-issued documents before attempting to ${action}.`
              : `To protect client funds and satisfy regulatory compliance, you must verify your identity (KYC) before you can ${action}.`}
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
        <button
          type="button"
          onClick={() => go('/kyc')}
          className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-[#1C3D8F] to-[#102359] hover:opacity-95 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-sm transition-opacity"
        >
          <ShieldCheck size={15} />
          <span>{isPending ? 'View KYC Status' : 'Verify Identity (KYC)'}</span>
        </button>
        <button
          type="button"
          onClick={() => go('/support')}
          className="py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          <MessageCircle size={14} />
          <span>Contact Support</span>
        </button>
      </div>
    </div>
  );
}
