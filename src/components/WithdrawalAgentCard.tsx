import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCheck, ExternalLink, MessageCircle, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { AgentAvatar, SapphireWavePattern } from './BrandAssets';
import { KycRequiredNotice, isKycVerified } from './KycGate';

export function WithdrawalAgentPanel({
  method,
  currency,
  amount,
  destination,
  narration,
  buttonLabel = 'Chat with Agent to Withdraw',
  disabled = false,
  availableBalance,
  onSubmitted,
}: {
  method: string;
  currency: string;
  amount: string;
  destination: string;
  narration?: string;
  buttonLabel?: string;
  disabled?: boolean;
  availableBalance?: number;
  onSubmitted?: () => void;
}) {
  const navigate = useNavigate();
  const {
    user,
    balances,
    wsConnected,
    chatMessages,
    sendRealtimeChat,
    upsertWithdrawalRequest,
    withdrawalRequests,
    adminTyping,
    sendTypingStatus,
  } = useApp();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [chatOpen, setChatOpen] = useState(true);
  const [replyInput, setReplyInput] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [submittedRequestId, setSubmittedRequestId] = useState<string | null>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTypingEmitRef = useRef<number>(0);

  useEffect(() => {
    if (chatOpen && chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages.length, chatOpen, adminTyping]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      if (user) sendTypingStatus(false);
    };
  }, [user, sendTypingStatus]);

  if (!isKycVerified(user)) {
    return <KycRequiredNotice user={user} action="withdraw funds" compact />;
  }

  const activeRequest = submittedRequestId
    ? withdrawalRequests.find((w) => w.id === submittedRequestId)
    : undefined;

  const handleRequestWithdrawal = async () => {
    setError('');
    const num = parseFloat(amount);
    if (!destination.trim()) {
      setError('Please enter the recipient destination details first.');
      return;
    }
    if (isNaN(num) || num <= 0) {
      setError('Please enter a valid withdrawal amount.');
      return;
    }
    const upperCur = currency.toUpperCase();
    const avail =
      availableBalance !== undefined
        ? availableBalance
        : balances.find((b) => b.coin.toUpperCase() === upperCur)?.balance ?? 0;
    if (avail <= 0 || num > avail) {
      setError(
        `Insufficient funds. Available ${upperCur} balance: ${avail.toLocaleString(undefined, {
          maximumFractionDigits: 6,
        })}.`
      );
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.createWithdrawalRequest({
        method,
        currency,
        amount: num,
        destination: destination.trim(),
        narration: narration?.trim(),
      });
      upsertWithdrawalRequest(res.request, res.chatMessage);
      setSubmittedRequestId(res.request.id);
      setChatOpen(true);
      onSubmitted?.();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to reach agent desk.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReplyChange = (value: string) => {
    setReplyInput(value);
    if (!value.trim()) {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      sendTypingStatus(false);
      lastTypingEmitRef.current = 0;
      return;
    }
    const now = Date.now();
    if (now - lastTypingEmitRef.current > 1400) {
      sendTypingStatus(true);
      lastTypingEmitRef.current = now;
    }
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      sendTypingStatus(false);
      lastTypingEmitRef.current = 0;
    }, 2400);
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = replyInput.trim();
    if (!text) return;
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    lastTypingEmitRef.current = 0;
    setSendingMsg(true);
    try {
      sendTypingStatus(false);
      await sendRealtimeChat(text);
      setReplyInput('');
    } finally {
      setSendingMsg(false);
    }
  };

  const recentMessages = chatMessages.slice(-8);

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs">
          {error}
        </div>
      )}

      {activeRequest && (
        <div className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-br from-[#1C3D8F] via-[#102359] to-[#09122E] border border-blue-400/20 text-white shadow-lg flex items-center justify-between gap-3 text-xs">
          <SapphireWavePattern className="opacity-35" />
          <div className="relative z-10 min-w-0 flex-1">
            <p className="font-semibold text-white truncate">
              {activeRequest.method} · {activeRequest.amount} {activeRequest.currency}
            </p>
            <p className="text-blue-100/80 font-mono truncate mt-0.5">
              To: {activeRequest.destination}
            </p>
          </div>
          <span
            className={`relative z-10 font-bold uppercase tracking-wider text-[11px] shrink-0 ${
              activeRequest.status === 'approved'
                ? 'text-emerald-300'
                : activeRequest.status === 'declined'
                ? 'text-red-300'
                : 'text-amber-300'
            }`}
          >
            {activeRequest.status}
          </span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-2.5">
        <button
          type="button"
          onClick={handleRequestWithdrawal}
          disabled={disabled || submitting}
          className="flex-1 min-h-[44px] py-3 px-4 bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] hover:opacity-95 disabled:opacity-50 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-opacity shadow-sm"
        >
          <MessageCircle size={16} className="shrink-0" />
          <span>{submitting ? 'Connecting to Agent...' : buttonLabel}</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/support')}
          className="min-h-[44px] py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 shadow-xs"
        >
          <span>Full Support Desk</span>
          <ExternalLink size={13} />
        </button>
      </div>

      {/* Live WebSocket Agent Chat Drawer */}
      <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-2xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.14)] overflow-hidden">
        <div
          onClick={() => setChatOpen((v) => !v)}
          className="relative overflow-hidden px-4 py-3 bg-gradient-to-r from-[#17337A] via-[#0F204F] to-[#09122E] text-white border-b border-blue-400/20 flex items-center justify-between cursor-pointer select-none"
        >
          <SapphireWavePattern className="opacity-30" />
          <div className="relative z-10 flex items-center gap-2.5 min-w-0">
            <div className="relative shrink-0">
              <AgentAvatar size={32} />
              <span
                className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#0F204F] ${
                  wsConnected ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                Chat with Settlement Agent
              </p>
              <p className="text-[11px] text-blue-100/80 truncate">
                {adminTyping
                  ? 'Agent is typing...'
                  : wsConnected
                  ? 'Live agent channel connected'
                  : 'Connecting to live desk...'}
              </p>
            </div>
          </div>
          <span className="relative z-10 text-[11px] font-semibold text-blue-200 shrink-0">
            {chatOpen ? 'Hide' : 'Open'}
          </span>
        </div>

        {chatOpen && (
          <>
            <div ref={chatScrollRef} className="max-h-60 overflow-y-auto p-3.5 space-y-2.5 bg-[#F7F9FD] dark:bg-[#070C18]/75">
              {recentMessages.length === 0 && !adminTyping ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-5">
                  Submit your withdrawal details above or send a message below to chat directly with an agent.
                </p>
              ) : (
                recentMessages.map((m) => {
                  const isUser = m.sender === 'user';
                  return (
                    <div key={m.id} className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
                      {!isUser && <AgentAvatar size={24} />}
                      <div className={`flex flex-col max-w-[82%] ${isUser ? 'items-end' : 'items-start'}`}>
                        <span className="text-[10px] text-slate-400 mb-0.5">
                          {isUser ? user?.name || 'You' : 'Settlement Agent'} ·{' '}
                          {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <div
                          className={`px-3.5 py-2 rounded-2xl text-xs leading-relaxed break-words shadow-xs ${
                            isUser
                              ? 'bg-gradient-to-br from-[#1D4ED8] to-[#1E3A8A] text-white rounded-br-sm border border-blue-400/20'
                              : 'bg-white dark:bg-[#111A30] border border-slate-200/90 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-sm'
                          }`}
                        >
                          <p>{m.message}</p>
                          {isUser && (
                            <div className="flex justify-end mt-0.5">
                              <CheckCheck size={12} className="text-blue-200/85" />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              {adminTyping && (
                <div className="flex items-end gap-2 justify-start">
                  <AgentAvatar size={24} />
                  <div className="flex flex-col items-start">
                    <span className="text-[10px] text-blue-600 dark:text-blue-400 mb-0.5">
                      Settlement Agent is typing...
                    </span>
                    <div className="px-3 py-2 rounded-xl rounded-bl-sm bg-white dark:bg-[#111A30] border border-slate-200/90 dark:border-slate-800 inline-flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <form
              onSubmit={handleSendChat}
              className="p-2.5 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center gap-2 bg-white dark:bg-[#0D1528]"
            >
              <input
                type="text"
                value={replyInput}
                onChange={(e) => handleReplyChange(e.target.value)}
                placeholder="Message agent regarding this withdrawal..."
                className="flex-1 min-w-0 w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                disabled={sendingMsg || !replyInput.trim()}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] hover:opacity-95 disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1 shrink-0"
              >
                <Send size={13} />
                <span>Send</span>
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
