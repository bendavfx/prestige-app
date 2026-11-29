import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  CheckCircle2,
  Coins,
  Copy,
  MessageCircle,
  PiggyBank,
  Printer,
  Send,
  ShieldCheck,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { ChatMessage } from '../types';
import { formatMoney } from '../data/constants';

export function WithdrawalSupportNotice({ className = '' }: { className?: string }) {
  return (
    <div className={`rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/40 p-4 space-y-2.5 ${className}`}>
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
          <AlertTriangle size={18} />
        </div>
        <div className="min-w-0">
          <h4 className="font-bold text-sm text-amber-900 dark:text-amber-200">
            Contact support for withdrawals
          </h4>
          <p className="text-xs text-amber-800/90 dark:text-amber-300/90 mt-0.5 leading-relaxed">
            For security verification and settlement clearance, please contact Prestige Global Finance support to process withdrawals.
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('openChatWidget'))}
          className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <MessageCircle size={13} /> Contact Support
        </button>
        <a
          href="mailto:support@prestigeglobal.com"
          className="px-3.5 py-2 rounded-xl border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-xs font-semibold"
        >
          support@prestigeglobal.com
        </a>
      </div>
    </div>
  );
}

export function DepositChoiceModal() {
  const { showDepositChoice, setShowDepositChoice } = useApp();
  const navigate = useNavigate();

  if (!showDepositChoice) return null;

  const choose = (path: string) => {
    setShowDepositChoice(false);
    navigate(path);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4"
      onClick={() => setShowDepositChoice(false)}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-5">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Deposit Funds</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Choose your preferred funding channel</p>
          </div>
          <button
            onClick={() => setShowDepositChoice(false)}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex flex-col gap-3">
          <button
            onClick={() => choose('/deposit-cash')}
            className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-all text-left group"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Banknote size={22} />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-white text-sm">Deposit Cash / Check / Gift Card</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">Wire transfer, mobile check, or gift card</p>
              </div>
            </div>
            <ArrowRight size={16} className="text-slate-400 group-hover:text-blue-600" />
          </button>

          <button
            onClick={() => choose('/deposit')}
            className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-all text-left group"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Coins size={22} />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-white text-sm">Deposit Cryptocurrency</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">Receive BTC, ETH, USDT, SOL & more on-chain</p>
              </div>
            </div>
            <ArrowRight size={16} className="text-slate-400 group-hover:text-blue-600" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function SendChoiceModal() {
  const { showSendChoice, setShowSendChoice } = useApp();
  const navigate = useNavigate();

  if (!showSendChoice) return null;

  const choose = (path: string) => {
    setShowSendChoice(false);
    navigate(path);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4"
      onClick={() => setShowSendChoice(false)}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-5">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Send & Transfer</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Select a payment or transfer method</p>
          </div>
          <button
            onClick={() => setShowSendChoice(false)}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex flex-col gap-3">
          <WithdrawalSupportNotice />

          <button
            onClick={() => choose('/transfer-p2p')}
            className="flex items-center justify-between p-4 rounded-2xl border-2 border-slate-900 dark:border-blue-500 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-left group"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-slate-900 dark:bg-blue-600 flex items-center justify-center text-white">
                <UserCheck size={22} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">Prestige P2P Transfer</h4>
                  <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400">Instant</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Transfer by Prestige Account Number (Zero Fee)</p>
              </div>
            </div>
            <ArrowRight size={16} className="text-slate-900 dark:text-white" />
          </button>

          <button
            onClick={() => choose('/send-cash')}
            className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all text-left"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300">
                <Banknote size={22} />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-white text-sm">External Bank & Wire</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">Bank Transfer, Cash App, PayPal</p>
              </div>
            </div>
            <ArrowRight size={16} className="text-slate-400" />
          </button>

          <button
            onClick={() => choose('/send-crypto')}
            className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all text-left"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300">
                <Wallet size={22} />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-white text-sm">Send Crypto</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">Transfer coins to external wallet address</p>
              </div>
            </div>
            <ArrowRight size={16} className="text-slate-400" />
          </button>

          <button
            onClick={() => choose('/vaults')}
            className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all text-left"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300">
                <PiggyBank size={22} />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-white text-sm">Savings Vaults</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">Deposit or withdraw from goal pockets</p>
              </div>
            </div>
            <ArrowRight size={16} className="text-slate-400" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function TransferSuccessModal() {
  const { showTransferSuccess, setShowTransferSuccess, transferDetails } = useApp();
  const navigate = useNavigate();

  if (!showTransferSuccess || !transferDetails) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4"
      onClick={() => setShowTransferSuccess(false)}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-end">
          <button
            onClick={() => setShowTransferSuccess(false)}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center"
          >
            <X size={18} />
          </button>
        </div>
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 size={36} />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Transfer Successful</h3>
          <p className="text-2xl font-extrabold font-mono text-slate-900 dark:text-white mt-2">
            {formatMoney(Number(transferDetails.amount))} {transferDetails.currency}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Sent to {transferDetails.recipientName}
          </p>
        </div>

        <div className="bg-slate-50 dark:bg-slate-950 rounded-2xl p-4 space-y-2.5 text-xs border border-slate-200 dark:border-slate-800 mb-6">
          <div className="flex justify-between">
            <span className="text-slate-500">Reference</span>
            <span className="font-mono font-semibold text-slate-900 dark:text-white">{transferDetails.reference || 'PGF-REF-9021'}</span>
          </div>
          {transferDetails.bankName && (
            <div className="flex justify-between">
              <span className="text-slate-500">Channel</span>
              <span className="font-semibold text-slate-900 dark:text-white">{transferDetails.bankName}</span>
            </div>
          )}
          {transferDetails.accountNumber && (
            <div className="flex justify-between">
              <span className="text-slate-500">Account</span>
              <span className="font-mono text-slate-900 dark:text-white">{transferDetails.accountNumber}</span>
            </div>
          )}
          {transferDetails.narration && (
            <div className="flex justify-between">
              <span className="text-slate-500">Narration</span>
              <span className="text-slate-800 dark:text-slate-200 text-right max-w-[60%]">{transferDetails.narration}</span>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => window.print()}
            className="flex-1 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5"
          >
            <Printer size={14} /> Print Receipt
          </button>
          <button
            onClick={() => {
              setShowTransferSuccess(false);
              navigate('/dashboard');
            }}
            className="flex-1 py-3 rounded-xl bg-slate-900 dark:bg-blue-600 text-white font-semibold text-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export function CardSuccessModal() {
  const { showCardSuccess, setShowCardSuccess } = useApp();
  if (!showCardSuccess) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4"
      onClick={() => setShowCardSuccess(false)}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl p-8 shadow-2xl border border-slate-200 dark:border-slate-800 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="text-emerald-600 dark:text-emerald-400" size={44} />
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Prestige Card Issued</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          Your new institutional debit card is active and ready for global settlements.
        </p>
        <button
          onClick={() => setShowCardSuccess(false)}
          className="w-full py-3.5 bg-slate-900 dark:bg-blue-600 text-white font-semibold rounded-xl"
        >
          View My Card
        </button>
      </div>
    </div>
  );
}

export function TransactionDetailModal({
  transaction,
  isOpen,
  onClose,
}: {
  transaction: ReturnType<typeof useApp>['selectedTransaction'];
  isOpen: boolean;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  if (!isOpen || !transaction) return null;

  const copyRef = async () => {
    try {
      await navigator.clipboard.writeText(transaction.reference || transaction.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4" onClick={onClose}>
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Electronic Receipt</h3>
            <p className="text-xs text-slate-500">{new Date(transaction.created_at).toLocaleString()}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>

        <div className="text-center py-3 border-y border-slate-100 dark:border-slate-800">
          <p className="text-2xl font-extrabold font-mono text-slate-900 dark:text-white">
            {transaction.amount ? Number(transaction.amount).toLocaleString(undefined, { maximumFractionDigits: 6 }) : '0.00'} {transaction.coin}
          </p>
          <p className="text-xs font-semibold uppercase tracking-wider mt-1 text-emerald-600 dark:text-emerald-400">
            {transaction.status}
          </p>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="flex justify-between items-center">
            <span className="text-slate-500">Reference</span>
            <button onClick={copyRef} className="font-mono font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <span>{transaction.reference}</span>
              <Copy size={12} className={copied ? 'text-emerald-500' : 'text-slate-400'} />
            </button>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Type</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">{transaction.type.replace(/_/g, ' ')}</span>
          </div>
          {transaction.sender_name && (
            <div className="flex justify-between">
              <span className="text-slate-500">Sender</span>
              <span className="font-medium text-slate-800 dark:text-slate-200">{transaction.sender_name}</span>
            </div>
          )}
          {transaction.recipient_name && (
            <div className="flex justify-between">
              <span className="text-slate-500">Recipient</span>
              <span className="font-medium text-slate-800 dark:text-slate-200">{transaction.recipient_name}</span>
            </div>
          )}
          {transaction.bank_name && (
            <div className="flex justify-between">
              <span className="text-slate-500">Institution</span>
              <span className="font-medium text-slate-800 dark:text-slate-200">{transaction.bank_name}</span>
            </div>
          )}
          {transaction.narration && (
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Narration</span>
              <span className="font-medium text-slate-800 dark:text-slate-200 text-right max-w-[65%] break-words">{transaction.narration}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 p-2.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 text-[11px]">
          <ShieldCheck size={14} className="shrink-0" />
          <p>Prestige Global Finance verified electronic record. Stored in institutional ledger.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="flex-1 py-2.5 px-3 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold rounded-xl flex items-center justify-center gap-1.5 text-xs"
          >
            <Printer size={13} /> Print / PDF
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2.5 px-3 bg-slate-900 dark:bg-slate-800 text-white font-semibold rounded-xl text-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export function LiveChatWidget() {
  const { user } = useApp();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener('openChatWidget', handler);
    return () => window.removeEventListener('openChatWidget', handler);
  }, []);

  useEffect(() => {
    if (open && user) {
      api.getChatHistory().then(setMessages).catch(() => {});
    }
  }, [open, user]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const text = input.trim();
    setInput('');
    if (!user) {
      setMessages((prev) => [
        ...prev,
        { id: String(Date.now()), userId: 'guest', sender: 'user', message: text, created_at: new Date().toISOString() },
        {
          id: String(Date.now() + 1),
          userId: 'guest',
          sender: 'admin',
          message: 'Thank you for contacting Prestige Global Finance Desk. Please sign in or call +1 (800) 555-0194 for live account assistance.',
          created_at: new Date().toISOString(),
        },
      ]);
      return;
    }
    try {
      setSending(true);
      const saved = await api.sendMessage(text);
      setMessages((prev) => [...prev, saved]);
    } finally {
      setSending(false);
    }
  };

  if (!user && !open) return null;

  return (
    <>
      {!open && user && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-20 right-4 z-40 w-12 h-12 rounded-full bg-slate-900 dark:bg-blue-600 text-white shadow-xl flex items-center justify-center hover:scale-105 transition-transform"
          aria-label="Open Prestige Support Chat"
        >
          <MessageCircle size={22} />
        </button>
      )}

      {open && (
        <div className="fixed bottom-20 right-4 z-50 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden max-h-[70vh]">
          <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
            <div>
              <p className="font-bold text-sm">Client Support Desk</p>
              <p className="text-[11px] text-slate-300">Private Banking &amp; Settlements</p>
            </div>
            <button onClick={() => setOpen(false)} className="p-1 rounded-full hover:bg-slate-800">
              <X size={16} />
            </button>
          </div>
          <div className="flex-1 p-3 space-y-2.5 overflow-y-auto bg-slate-50 dark:bg-slate-950 min-h-[200px]">
            {messages.length === 0 && (
              <div className="text-xs text-slate-500 text-center py-6">
                Ask our private banking desk about wires, cards, or crypto custody.
              </div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] px-3 py-2 rounded-2xl text-xs ${
                    m.sender === 'user'
                      ? 'bg-blue-600 text-white rounded-br-sm'
                      : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-bl-sm'
                  }`}
                >
                  {m.message}
                </div>
              </div>
            ))}
          </div>
          <form onSubmit={handleSend} className="p-2.5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Write a message..."
              className="flex-1 px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending}
              className="px-3 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 flex items-center justify-center"
              aria-label="Send message"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
