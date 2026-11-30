import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCheck,
  Clock,
  FileText,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ChatMessage } from '../types';
import { BottomNav } from '../components/LayoutChrome';
import {
  AgentAvatar,
  AtmosphericBackdrop,
  SapphireWavePattern,
  UserAvatar,
} from '../components/BrandAssets';
import { formatMoney } from '../data/constants';

const QUICK_TOPICS = [
  {
    label: 'Withdrawal Verification',
    prompt: 'Hello, I would like to verify my account and process a withdrawal request.',
  },
  {
    label: 'International Wire',
    prompt: 'I need assistance with an international wire transfer or SWIFT documentation.',
  },
  {
    label: 'Crypto Deposit & Network',
    prompt: 'I have a question about a blockchain deposit network or confirmation status.',
  },
  {
    label: 'Account Security & KYC',
    prompt: 'I need assistance with identity verification (KYC) or account security.',
  },
];

function formatDayLabel(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Recent';
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const msgDay = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((today - msgDay) / 86400000);
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function SupportPage() {
  const navigate = useNavigate();
  const {
    user,
    wsConnected,
    chatMessages,
    withdrawalRequests,
    sendRealtimeChat,
    refreshSupportData,
    clearUnreadSupport,
    adminTyping,
    sendTypingStatus,
  } = useApp();

  const [guestMessages, setGuestMessages] = useState<ChatMessage[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTypingEmitRef = useRef<number>(0);

  const messages = user ? chatMessages : guestMessages;

  useEffect(() => {
    clearUnreadSupport();
    if (user) {
      refreshSupportData();
    }
  }, [user, clearUnreadSupport, refreshSupportData]);

  useEffect(() => {
    clearUnreadSupport();
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, adminTyping, clearUnreadSupport]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (user) sendTypingStatus(false);
    };
  }, [user, sendTypingStatus]);

  const handleInputChange = (value: string) => {
    setInput(value);
    if (!user) return;
    if (!value.trim()) {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      sendTypingStatus(false);
      lastTypingEmitRef.current = 0;
      return;
    }
    const now = Date.now();
    if (now - lastTypingEmitRef.current > 1400) {
      sendTypingStatus(true);
      lastTypingEmitRef.current = now;
    }
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      sendTypingStatus(false);
      lastTypingEmitRef.current = 0;
    }, 2400);
  };

  const prefillComposer = (prompt: string) => {
    handleInputChange(prompt);
    inputRef.current?.focus();
  };

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await refreshSupportData();
    setTimeout(() => setRefreshing(false), 350);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    setError('');
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    lastTypingEmitRef.current = 0;

    if (!user) {
      setInput('');
      setGuestMessages((prev) => [
        ...prev,
        {
          id: `guest-${Date.now()}`,
          userId: 'guest',
          sender: 'user',
          message: text,
          created_at: new Date().toISOString(),
        },
        {
          id: `desk-${Date.now() + 1}`,
          userId: 'guest',
          sender: 'admin',
          message:
            'Please sign in to your Security Finance Bank of New York account to connect to live agent chat, or reach us at support@securityfinancebankny.com and +1 (800) 555-0194.',
          created_at: new Date().toISOString(),
        },
      ]);
      return;
    }

    try {
      setSending(true);
      sendTypingStatus(false);
      await sendRealtimeChat(text);
      setInput('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="relative min-h-screen pb-24 bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 transition-colors">
      <AtmosphericBackdrop />

      {/* Frosted Header */}
      <div className="sticky top-0 z-30 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-6 py-3.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate(user ? (user.status === 'suspended' ? '/suspended' : '/dashboard') : '/')}
              className="w-9 h-9 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shrink-0"
              aria-label="Go back"
            >
              <ArrowLeft size={18} />
            </button>
            <div className="min-w-0">
              <h1 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white leading-tight truncate">
                Customer Support
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Private Banking &amp; Settlement Verification Desk
              </p>
            </div>
          </div>

          {user && (
            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={refreshing}
              className="px-3.5 py-2 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white/90 dark:bg-slate-800/90 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-xs whitespace-nowrap shrink-0"
            >
              <RefreshCw size={13} className={refreshing ? 'animate-spin text-blue-600' : ''} />
              <span>Sync Chat</span>
            </button>
          )}
        </div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Main Real-Time Conversation Workspace */}
        <div className="min-w-0 lg:col-span-2 bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_12px_36px_-16px_rgba(15,23,42,0.18)] dark:shadow-[0_18px_44px_-16px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden min-h-[560px] max-h-[78vh]">
          {/* Deep Sapphire Concierge Header */}
          <div className="relative overflow-hidden px-5 py-4 bg-gradient-to-r from-[#17337A] via-[#0F204F] to-[#09122E] text-white border-b border-blue-400/20 flex items-center justify-between gap-3">
            <SapphireWavePattern className="opacity-35" />
            <div className="relative z-10 flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <AgentAvatar size={42} />
                <span
                  className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#0F204F] ${
                    !user || wsConnected ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-sm text-white truncate">
                  Security Finance Settlement Agent
                </p>
                <p className="text-xs text-blue-100/80 truncate">
                  {adminTyping
                    ? 'Agent is typing a reply...'
                    : user
                    ? `Encrypted channel · Acct ${user.account_number || user.email}`
                    : 'Direct Private Banking Desk · 24/7'}
                </p>
              </div>
            </div>

            <div className="relative z-10 flex items-center gap-1.5 text-xs font-medium shrink-0">
              <span
                className={`w-2 h-2 rounded-full ${
                  !user || wsConnected ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              <span className={!user || wsConnected ? 'text-emerald-300' : 'text-amber-300'}>
                {!user ? 'Available' : wsConnected ? 'Live' : 'Reconnecting'}
              </span>
            </div>
          </div>

          {/* Topic Starters */}
          <div className="px-5 py-3 border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/80 dark:bg-[#091020]/70">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-2">
              Select a topic to start or continue with an agent:
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_TOPICS.map((t) => (
                <button
                  key={t.label}
                  type="button"
                  onClick={() => prefillComposer(t.prompt)}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-700/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 dark:hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-300 transition-colors shadow-xs whitespace-nowrap shrink-0"
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F7F9FD] dark:bg-[#070C18]/75">
            {messages.length === 0 && !adminTyping ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                <div className="mb-3">
                  <AgentAvatar size={56} />
                </div>
                <h2 className="font-semibold text-base text-slate-900 dark:text-white">
                  Connect with a Settlement Specialist
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mt-1.5 leading-relaxed">
                  Messages are delivered directly to our live agent desk for withdrawal clearances, international wires, and identity verification.
                </p>
              </div>
            ) : (
              messages.map((m, idx) => {
                const isUser = m.sender === 'user';
                const prev = idx > 0 ? messages[idx - 1] : null;
                const currentDay = formatDayLabel(m.created_at);
                const prevDay = prev ? formatDayLabel(prev.created_at) : null;
                const showDayDivider = idx === 0 || currentDay !== prevDay;

                return (
                  <React.Fragment key={m.id}>
                    {showDayDivider && (
                      <div className="flex items-center gap-3 my-2">
                        <div className="flex-1 h-px bg-slate-200/80 dark:bg-slate-800/80" />
                        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 whitespace-nowrap">
                          {currentDay}
                        </span>
                        <div className="flex-1 h-px bg-slate-200/80 dark:bg-slate-800/80" />
                      </div>
                    )}

                    <div className={`flex items-end gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}>
                      {!isUser && <AgentAvatar size={30} />}

                      <div className={`flex flex-col max-w-[82%] sm:max-w-[74%] ${isUser ? 'items-end' : 'items-start'}`}>
                        <div className="flex items-center gap-2 mb-1 text-[11px] text-slate-400">
                          <span className="font-medium text-slate-600 dark:text-slate-300">
                            {isUser ? user?.name || 'You' : 'Settlement Agent'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {new Date(m.created_at).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>

                        <div
                          className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed break-words shadow-xs ${
                            isUser
                              ? 'bg-gradient-to-br from-[#1D4ED8] to-[#1E3A8A] text-white rounded-br-sm border border-blue-400/20'
                              : 'bg-white dark:bg-[#111A30] text-slate-800 dark:text-slate-100 border border-slate-200/90 dark:border-slate-800 rounded-bl-sm'
                          }`}
                        >
                          <p>{m.message}</p>
                          {isUser && (
                            <div className="flex justify-end mt-1">
                              <CheckCheck size={13} className="text-blue-200/85" />
                            </div>
                          )}
                        </div>
                      </div>

                      {isUser && (
                        <UserAvatar gender={user?.gender} name={user?.name} size={30} />
                      )}
                    </div>
                  </React.Fragment>
                );
              })
            )}

            {adminTyping && (
              <div className="flex items-end gap-2.5 justify-start">
                <AgentAvatar size={30} />
                <div className="flex flex-col items-start">
                  <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400 mb-1">
                    Settlement Agent is typing...
                  </span>
                  <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-white dark:bg-[#111A30] border border-slate-200/90 dark:border-slate-800 inline-flex items-center gap-1.5 shadow-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce" />
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {error && (
            <div className="px-5 py-2.5 bg-red-50 dark:bg-red-950/40 border-t border-red-200 dark:border-red-900 text-xs text-red-600 dark:text-red-400">
              {error}
            </div>
          )}

          {/* Composer */}
          <form
            onSubmit={handleSend}
            className="p-3.5 sm:p-4 bg-white dark:bg-[#0D1528] border-t border-slate-200/80 dark:border-slate-800/80 flex items-center gap-2.5"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder="Write a message to Settlement Support..."
              className="flex-1 min-w-0 w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="px-5 py-3 bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] hover:opacity-95 disabled:opacity-40 text-white font-semibold text-sm rounded-xl flex items-center gap-2 transition-opacity shadow-sm whitespace-nowrap shrink-0"
            >
              <Send size={15} />
              <span>{sending ? 'Sending...' : 'Send'}</span>
            </button>
          </form>
        </div>

        {/* Right Column: Realistic Sapphire Account Card & Withdrawal Context */}
        <div className="space-y-4 min-w-0">
          {user ? (
            <div className="relative overflow-hidden rounded-3xl p-5 text-white shadow-xl shadow-blue-950/20 border border-blue-400/20 bg-gradient-to-br from-[#1C3D8F] via-[#102359] to-[#09122E]">
              <SapphireWavePattern className="opacity-45" />
              <div className="relative z-10 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-blue-200/90">Verified Client Context</span>
                  <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
                </div>
                <div>
                  <p className="font-bold text-base text-white truncate">{user.name}</p>
                  <p className="text-xs font-mono text-blue-100/80 truncate mt-0.5">
                    Acct {user.account_number || '—'}
                  </p>
                </div>
                <div className="pt-3 border-t border-white/15 flex items-center justify-between text-xs">
                  <span className="text-blue-100/75">KYC Status</span>
                  <span
                    className={`font-semibold capitalize ${
                      user.kyc_status === 'approved'
                        ? 'text-emerald-300'
                        : user.kyc_status === 'pending'
                        ? 'text-amber-300'
                        : 'text-slate-200'
                    }`}
                  >
                    {user.kyc_status || 'unverified'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative overflow-hidden rounded-3xl p-5 text-white shadow-xl shadow-blue-950/20 border border-blue-400/20 bg-gradient-to-br from-[#1C3D8F] via-[#102359] to-[#09122E]">
              <SapphireWavePattern className="opacity-45" />
              <div className="relative z-10 space-y-3">
                <h2 className="font-bold text-base text-white">Sign In for Live History</h2>
                <p className="text-xs text-blue-100/80 leading-relaxed">
                  Signing in links your live chat directly to your Security Finance Bank of New York account so an agent can clear withdrawals and KYC records.
                </p>
                <Link
                  to="/login"
                  className="block w-full py-2.5 text-center rounded-xl bg-white text-slate-900 text-xs font-semibold hover:bg-blue-50 transition-colors"
                >
                  Sign In to Account
                </Link>
              </div>
            </div>
          )}

          {user && withdrawalRequests.length > 0 && (
            <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold text-sm text-slate-900 dark:text-white">
                  Withdrawal Requests
                </h2>
                <span className="text-xs font-mono text-slate-400">{withdrawalRequests.length}</span>
              </div>
              <div className="space-y-2.5">
                {withdrawalRequests.slice(0, 5).map((w) => (
                  <div
                    key={w.id}
                    className="p-3.5 rounded-2xl bg-slate-50/90 dark:bg-[#091020] border border-slate-200/80 dark:border-slate-800 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white truncate">{w.method}</span>
                      <span
                        className={`font-semibold capitalize text-[11px] shrink-0 ${
                          w.status === 'approved'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : w.status === 'declined'
                            ? 'text-red-500'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {w.status}
                      </span>
                    </div>
                    <p className="font-mono tabular-nums font-bold text-sm text-slate-900 dark:text-white">
                      {formatMoney(w.amount)} {w.currency}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 truncate font-mono">{w.destination}</p>
                    <button
                      type="button"
                      onClick={() =>
                        prefillComposer(
                          `Hello, I am checking on my ${w.method} withdrawal of ${formatMoney(w.amount)} ${w.currency} (Ref: ${w.id.slice(0, 8)}).`
                        )
                      }
                      className="w-full py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:border-blue-500 transition-colors"
                    >
                      Discuss in Chat
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-5 space-y-3.5">
            <h2 className="font-semibold text-sm text-slate-900 dark:text-white">
              Direct Support Channels
            </h2>
            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Mail size={15} />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 dark:text-white">Email Desk</p>
                  <a
                    href="mailto:support@securityfinancebankny.com"
                    className="text-slate-500 dark:text-slate-400 hover:text-blue-600 truncate block"
                  >
                    support@securityfinancebankny.com
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Phone size={15} />
                </div>
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">Telephone Desk</p>
                  <p className="text-slate-500 dark:text-slate-400 font-mono">+1 (800) 555-0194</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Clock size={15} />
                </div>
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">Settlement Hours</p>
                  <p className="text-slate-500 dark:text-slate-400">24/7 Live Agent &amp; Verification Desk</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-5 space-y-3">
            <div className="flex items-center gap-2">
              <MessageSquare size={16} className="text-blue-600 dark:text-blue-400" />
              <h2 className="font-semibold text-sm text-slate-900 dark:text-white">
                Withdrawal Policy
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Outgoing bank wires, Cash App, PayPal, crypto transfers, and vault withdrawals are cleared directly with an agent in this live support thread.
            </p>
            {user && (
              <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-4 text-xs font-medium">
                <Link to="/kyc" className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                  <ShieldCheck size={13} /> KYC Verification
                </Link>
                <Link to="/statements" className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                  <FileText size={13} /> Statements
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {user && user.status !== 'suspended' && <BottomNav />}
    </div>
  );
}
