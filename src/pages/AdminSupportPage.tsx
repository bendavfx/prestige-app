import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  FileText,
  Landmark,
  Loader2,
  MessageCircle,
  MessageSquarePlus,
  PanelRightClose,
  PanelRightOpen,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Smile,
  UserCheck,
  UserCog,
  UserX,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { Balance, ChatMessage, User, WithdrawalRequestItem } from '../types';
import { formatMoney } from '../data/constants';
import { AgentAvatar, UserAvatar } from '../components/BrandAssets';
import { LoadingSpinner } from '../components/LayoutChrome';

type InboxFilter = 'all' | 'unread' | 'withdrawals' | 'verified';

interface QuickTemplate {
  category: string;
  label: string;
  text: string;
}

const QUICK_TEMPLATES: QuickTemplate[] = [
  {
    category: 'General',
    label: 'Greeting',
    text: 'Hello! Thank you for contacting Security Finance Bank Support. How may I assist you today?',
  },
  {
    category: 'Withdrawals',
    label: 'Under Review',
    text: 'We have received your withdrawal request and our settlement desk is reviewing it now. We will update you shortly.',
  },
  {
    category: 'Withdrawals',
    label: 'Cleared & Released',
    text: 'Great news! Your withdrawal has been approved, debited, and released for settlement to your destination account.',
  },
  {
    category: 'Withdrawals',
    label: 'Confirm Details',
    text: 'Before we finalize your withdrawal, could you please confirm the exact amount and destination account details?',
  },
  {
    category: 'Verification',
    label: 'KYC Approved',
    text: 'Your KYC identity verification has been approved. Your account now has full banking and withdrawal access.',
  },
  {
    category: 'Verification',
    label: 'KYC Needed',
    text: 'To proceed with your request, please complete your identity verification inside the KYC section of your profile.',
  },
  {
    category: 'Transfers',
    label: 'Deposit Credited',
    text: 'Your deposit has been confirmed and credited to your account balance. Please refresh your dashboard to view it.',
  },
  {
    category: 'General',
    label: 'Closing',
    text: 'Is there anything else I can help you with today? Thank you for banking with Security Finance Bank of New York.',
  },
];

const EMOJI_LIST = [
  '👋', '😊', '🙏', '👍', '✅', '✔️', '🎉', '🙌',
  '💼', '🏦', '💳', '💰', '💵', '📈', '🔒', '🛡️',
  '⏳', '⏱️', '📋', '📄', '📧', '🔔', '⚠️', 'ℹ️',
  '✨', '🤝', '💯', '👌', '😄', '❤️', '⭐', '🚀',
];

function formatInboxTime(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function formatDayLabel(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return 'Today';
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatMessageTime(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function AdminSupportPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    wsConnected,
    adminChats,
    adminWithdrawals,
    adminUsers,
    sendAdminRealtimeReply,
    refreshSupportData,
    typingUsers,
    sendTypingStatus,
  } = useApp();

  const initialChatUser = searchParams.get('chatUser') || '';

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const [activeUserId, setActiveUserId] = useState<string>(initialChatUser);
  const [mobileView, setMobileView] = useState<'inbox' | 'chat'>(initialChatUser ? 'chat' : 'inbox');
  const [showInfoPanel, setShowInfoPanel] = useState(false);

  const [inboxSearch, setInboxSearch] = useState('');
  const [inboxFilter, setInboxFilter] = useState<InboxFilter>('all');

  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showInsertMenu, setShowInsertMenu] = useState(false);
  const [templateCategory, setTemplateCategory] = useState<string>('All');

  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [newChatSearch, setNewChatSearch] = useState('');

  const [showThreadSearch, setShowThreadSearch] = useState(false);
  const [threadSearchQuery, setThreadSearchQuery] = useState('');
  const [activeMatchIdx, setActiveMatchIdx] = useState(0);

  const [copiedId, setCopiedId] = useState('');
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const [actionBanner, setActionBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busyWithdrawalId, setBusyWithdrawalId] = useState('');
  const [busyClientAction, setBusyClientAction] = useState('');

  const [clientBalances, setClientBalances] = useState<Balance[]>([]);
  const [loadingBalances, setLoadingBalances] = useState(false);

  const chatScrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const msgRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTypingEmitRef = useRef<number>(0);
  const prevThreadLenRef = useRef<number>(0);

  const showToast = useCallback((type: 'ok' | 'err', text: string) => {
    setActionBanner({ type, text });
    setTimeout(() => {
      setActionBanner((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }, []);

  const loadDirectoryAndSupport = useCallback(
    async (manual = false) => {
      if (manual) setSyncing(true);
      try {
        const [userList] = await Promise.all([
          api.getAdminUsers().catch(() => []),
          refreshSupportData(),
        ]);
        if (Array.isArray(userList)) {
          setUsers(userList);
        }
      } finally {
        setLoading(false);
        setSyncing(false);
      }
    },
    [refreshSupportData]
  );

  useEffect(() => {
    loadDirectoryAndSupport();
  }, [loadDirectoryAndSupport]);

  // Keep user directory synced with real-time updates from AppContext
  useEffect(() => {
    if (adminUsers.length > 0) {
      setUsers(adminUsers);
    }
  }, [adminUsers]);

  // Background poll every 10s so newly registered clients always show up in New Chat / Inbox
  useEffect(() => {
    const id = setInterval(() => {
      api
        .getAdminUsers()
        .then((list) => {
          if (Array.isArray(list)) setUsers(list);
        })
        .catch(() => {});
    }, 10000);
    return () => clearInterval(id);
  }, []);

  // Sync URL query parameter when opened from another admin view
  useEffect(() => {
    const urlUser = searchParams.get('chatUser') || '';
    if (urlUser) {
      setActiveUserId(urlUser);
      setMobileView('chat');
    }
  }, [searchParams]);

  // Cleanup typing timer on unmount
  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    };
  }, []);

  // Build sorted thread list
  const threadIds = useMemo(() => {
    const uniqueIds = Array.from(new Set(adminChats.map((c) => c.userId)));
    const latestMap = new Map<string, number>();
    for (const c of adminChats) {
      const ts = new Date(c.created_at).getTime() || 0;
      if ((latestMap.get(c.userId) ?? 0) < ts) {
        latestMap.set(c.userId, ts);
      }
    }
    return uniqueIds.sort((a, b) => (latestMap.get(b) ?? 0) - (latestMap.get(a) ?? 0));
  }, [adminChats]);

  // Group messages by userId once for snappy rendering
  const messagesByUser = useMemo(() => {
    const map = new Map<string, ChatMessage[]>();
    for (const msg of adminChats) {
      const arr = map.get(msg.userId);
      if (arr) arr.push(msg);
      else map.set(msg.userId, [msg]);
    }
    return map;
  }, [adminChats]);

  // Group withdrawals by userId
  const withdrawalsByUser = useMemo(() => {
    const map = new Map<string, WithdrawalRequestItem[]>();
    for (const w of adminWithdrawals) {
      const arr = map.get(w.userId);
      if (arr) arr.push(w);
      else map.set(w.userId, [w]);
    }
    return map;
  }, [adminWithdrawals]);

  const userMap = useMemo(() => {
    const map = new Map<string, User>();
    for (const u of users) map.set(u.id, u);
    return map;
  }, [users]);

  const inboxCounts = useMemo(() => {
    let unread = 0;
    let withdrawals = 0;
    let verified = 0;
    for (const uid of threadIds) {
      const thread = messagesByUser.get(uid) || [];
      const latest = thread[thread.length - 1];
      if (latest && latest.sender === 'user') unread += 1;
      const wList = withdrawalsByUser.get(uid) || [];
      if (wList.some((w) => w.status === 'pending')) withdrawals += 1;
      if (userMap.get(uid)?.kyc_status === 'approved') verified += 1;
    }
    return { all: threadIds.length, unread, withdrawals, verified };
  }, [threadIds, messagesByUser, withdrawalsByUser, userMap]);

  const filteredThreadIds = useMemo(() => {
    const q = inboxSearch.trim().toLowerCase();
    return threadIds.filter((uid) => {
      const thread = messagesByUser.get(uid) || [];
      const latest = thread[thread.length - 1];
      const client = userMap.get(uid);
      const wList = withdrawalsByUser.get(uid) || [];

      if (inboxFilter === 'unread' && (!latest || latest.sender !== 'user')) return false;
      if (inboxFilter === 'withdrawals' && !wList.some((w) => w.status === 'pending')) return false;
      if (inboxFilter === 'verified' && client?.kyc_status !== 'approved') return false;

      if (!q) return true;
      const firstMsg = thread[0];
      const metaHay = `${client?.name || firstMsg?.user_name || ''} ${client?.email || firstMsg?.user_email || ''} ${client?.account_number || ''}`.toLowerCase();
      if (metaHay.includes(q)) return true;
      return thread.some((m) => m.message.toLowerCase().includes(q));
    });
  }, [threadIds, messagesByUser, userMap, withdrawalsByUser, inboxFilter, inboxSearch]);

  const newChatSearchMatches = useMemo(() => {
    const q = newChatSearch.trim().toLowerCase();
    return users
      .filter((u) => !u.isAdmin)
      .filter((u) => {
        if (!q) return true;
        return `${u.name} ${u.email} ${u.account_number || ''}`.toLowerCase().includes(q);
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [users, newChatSearch]);

  const activeUid = activeUserId || threadIds[0] || '';
  const activeThread = useMemo(
    () => (activeUid ? messagesByUser.get(activeUid) || [] : []),
    [activeUid, messagesByUser]
  );
  const activeClient = activeUid ? userMap.get(activeUid) : undefined;
  const activeWithdrawals = useMemo(
    () => (activeUid ? withdrawalsByUser.get(activeUid) || [] : []),
    [activeUid, withdrawalsByUser]
  );
  const activePendingWithdrawals = useMemo(
    () => activeWithdrawals.filter((w) => w.status === 'pending'),
    [activeWithdrawals]
  );
  const activeFirstMsg = activeThread[0];
  const activeName = activeClient?.name || activeFirstMsg?.user_name || (activeUid ? 'Client' : '');
  const activeEmail = activeClient?.email || activeFirstMsg?.user_email || '';
  const activeIsTyping = Boolean(activeUid && typingUsers[activeUid]?.isTyping);
  const activeDraft = activeUid ? drafts[activeUid] || '' : '';

  // Load client balances whenever the active chat changes and info panel is open
  const loadClientBalances = useCallback(async (uid: string) => {
    if (!uid) return;
    setLoadingBalances(true);
    try {
      const res = await api.getUserBalances(uid);
      setClientBalances(res.balances || []);
    } catch {
      setClientBalances([]);
    } finally {
      setLoadingBalances(false);
    }
  }, []);

  useEffect(() => {
    if (showInfoPanel && activeUid) {
      loadClientBalances(activeUid);
    }
  }, [showInfoPanel, activeUid, loadClientBalances]);

  // Select conversation helper
  const openConversation = useCallback(
    (uid: string) => {
      setActiveUserId(uid);
      setMobileView('chat');
      setSendError('');
      setShowEmojiPicker(false);
      setShowInsertMenu(false);
      setShowThreadSearch(false);
      setThreadSearchQuery('');
      setSearchParams({ chatUser: uid }, { replace: true });
      prevThreadLenRef.current = 0;
      setTimeout(() => {
        if (chatScrollRef.current) {
          chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
        }
        textareaRef.current?.focus();
      }, 40);
    },
    [setSearchParams]
  );

  // Auto-scroll when switching threads or new messages arrive (only if near bottom or new thread)
  useEffect(() => {
    const el = chatScrollRef.current;
    if (!el) return;
    const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 140;
    const isNewMessage = activeThread.length > prevThreadLenRef.current;
    if (prevThreadLenRef.current === 0 || (isNewMessage && isNearBottom) || activeIsTyping) {
      el.scrollTop = el.scrollHeight;
      setShowScrollBottom(false);
    }
    prevThreadLenRef.current = activeThread.length;
  }, [activeUid, activeThread.length, activeIsTyping]);

  // Reset search match index when thread search query changes
  const matchedMessageIds = useMemo(() => {
    const q = threadSearchQuery.trim().toLowerCase();
    if (!q) return [];
    return activeThread.filter((m) => m.message.toLowerCase().includes(q)).map((m) => m.id);
  }, [activeThread, threadSearchQuery]);

  useEffect(() => {
    setActiveMatchIdx(0);
  }, [threadSearchQuery, activeUid]);

  useEffect(() => {
    if (matchedMessageIds.length === 0) return;
    const targetId = matchedMessageIds[activeMatchIdx];
    const node = targetId ? msgRefs.current[targetId] : null;
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeMatchIdx, matchedMessageIds]);

  const handleScroll = () => {
    const el = chatScrollRef.current;
    if (!el) return;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(distance > 180);
  };

  const scrollToBottom = () => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTo({
        top: chatScrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  };

  // Update draft & emit typing status
  const handleDraftChange = (uid: string, value: string) => {
    setDrafts((prev) => ({ ...prev, [uid]: value }));
    setSendError('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 132)}px`;
    }
    if (!value.trim()) {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      sendTypingStatus(false, uid);
      lastTypingEmitRef.current = 0;
      return;
    }
    const now = Date.now();
    if (now - lastTypingEmitRef.current > 1400) {
      sendTypingStatus(true, uid);
      lastTypingEmitRef.current = now;
    }
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      sendTypingStatus(false, uid);
      lastTypingEmitRef.current = 0;
    }, 2400);
  };

  const appendToDraft = (uid: string, snippet: string, replace = false) => {
    const current = drafts[uid] || '';
    const next = replace ? snippet : current ? `${current}${current.endsWith(' ') || current.endsWith('\n') ? '' : ' '}${snippet}` : snippet;
    handleDraftChange(uid, next);
    textareaRef.current?.focus();
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeUid || sending) return;
    const text = (drafts[activeUid] || '').trim();
    if (!text) return;

    setSending(true);
    setSendError('');
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    lastTypingEmitRef.current = 0;
    sendTypingStatus(false, activeUid);

    try {
      await sendAdminRealtimeReply(activeUid, text);
      setDrafts((prev) => ({ ...prev, [activeUid]: '' }));
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
      setShowEmojiPicker(false);
      setShowInsertMenu(false);
      setTimeout(() => {
        if (chatScrollRef.current) {
          chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
        }
      }, 30);
    } catch (err: unknown) {
      setSendError(err instanceof Error ? err.message : 'Unable to send reply. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleComposerKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? '' : prev)), 1800);
    } catch {
      showToast('err', 'Could not copy to clipboard.');
    }
  };

  const handleApproveWithdrawal = async (id: string, force = false) => {
    setBusyWithdrawalId(id);
    try {
      await api.approveWithdrawalRequest(id, { force });
      await Promise.all([refreshSupportData(), activeUid ? loadClientBalances(activeUid) : Promise.resolve()]);
      showToast('ok', force ? 'Withdrawal force-approved and updated.' : 'Withdrawal approved and debited.');
    } catch (err: unknown) {
      showToast('err', err instanceof Error ? err.message : 'Unable to approve withdrawal.');
    } finally {
      setBusyWithdrawalId('');
    }
  };

  const handleDeclineWithdrawal = async (id: string) => {
    setBusyWithdrawalId(id);
    try {
      await api.declineWithdrawalRequest(id, 'Verification or liquidity clearance required.');
      await refreshSupportData();
      showToast('ok', 'Withdrawal declined and client notified.');
    } catch (err: unknown) {
      showToast('err', err instanceof Error ? err.message : 'Unable to decline withdrawal.');
    } finally {
      setBusyWithdrawalId('');
    }
  };

  const handleKycUpdate = async (status: 'approved' | 'pending' | 'declined') => {
    if (!activeClient) return;
    setBusyClientAction('kyc');
    try {
      const updated = await api.updateAdminUserKyc(activeClient.id, status);
      setUsers((prev) => prev.map((u) => (u.id === activeClient.id ? { ...u, ...updated } : u)));
      showToast('ok', `${activeClient.name}'s KYC status updated to ${status}.`);
    } catch (err: unknown) {
      showToast('err', err instanceof Error ? err.message : 'Unable to update KYC status.');
    } finally {
      setBusyClientAction('');
    }
  };

  const handleToggleSuspend = async () => {
    if (!activeClient) return;
    setBusyClientAction('status');
    try {
      const updated =
        activeClient.status === 'suspended'
          ? await api.unsuspendUser(activeClient.id)
          : await api.suspendUser(activeClient.id);
      setUsers((prev) => prev.map((u) => (u.id === activeClient.id ? { ...u, ...updated } : u)));
      showToast('ok', `${activeClient.name} is now ${updated.status}.`);
    } catch (err: unknown) {
      showToast('err', err instanceof Error ? err.message : 'Unable to update account status.');
    } finally {
      setBusyClientAction('');
    }
  };

  const handleInsertClientDetail = (type: 'account' | 'balance' | 'withdrawal' | 'kyc') => {
    if (!activeUid) return;
    const acct = activeClient?.account_number || 'N/A';
    const usdBal =
      clientBalances.find((b) => b.coin === 'USD')?.balance ??
      activeClient?.usd_balance ??
      0;

    if (type === 'account') {
      appendToDraft(
        activeUid,
        `Account Name: ${activeName}\nAccount Number: ${acct}\nEmail: ${activeEmail}`
      );
    } else if (type === 'balance') {
      appendToDraft(
        activeUid,
        `Your current available USD balance on account ${acct} is $${formatMoney(usdBal)}.`
      );
    } else if (type === 'withdrawal') {
      const pending = activePendingWithdrawals[0];
      if (pending) {
        appendToDraft(
          activeUid,
          `Regarding your pending ${pending.method} withdrawal of ${formatMoney(pending.amount)} ${pending.currency} to ${pending.destination}: our team is processing it now.`
        );
      } else {
        appendToDraft(activeUid, 'There are currently no pending withdrawal requests on your account.');
      }
    } else if (type === 'kyc') {
      const status = activeClient?.kyc_status || 'unverified';
      appendToDraft(
        activeUid,
        `Your current KYC verification status is: ${status.toUpperCase()}. Please reach out if you need help updating your documents.`
      );
    }
    setShowInsertMenu(false);
  };

  const templateCategories = useMemo(
    () => ['All', ...Array.from(new Set(QUICK_TEMPLATES.map((t) => t.category)))],
    []
  );

  const visibleTemplates = useMemo(
    () =>
      templateCategory === 'All'
        ? QUICK_TEMPLATES
        : QUICK_TEMPLATES.filter((t) => t.category === templateCategory),
    [templateCategory]
  );

  const highlightSearch = (text: string) => {
    const q = threadSearchQuery.trim();
    if (!q) return text;
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, i) =>
      part.toLowerCase() === q.toLowerCase() ? (
        <mark key={i} className="bg-amber-300 text-slate-900 rounded px-0.5">
          {part}
        </mark>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      )
    );
  };

  if (loading) return <LoadingSpinner fullScreen />;

  const usdDisplayBalance =
    clientBalances.find((b) => b.coin === 'USD')?.balance ??
    activeClient?.usd_balance ??
    0;

  return (
    <div className="h-[100dvh] w-full overflow-hidden flex flex-col bg-[#F0F2F5] dark:bg-[#0B141A] text-slate-900 dark:text-slate-100">
      {/* Main Full-Viewport WhatsApp-Style Shell */}
      <div className="flex-1 flex min-h-0 w-full overflow-hidden relative">
        {/* LEFT PANE: INBOX & CONVERSATIONS */}
        <aside
          className={`${
            mobileView === 'chat' ? 'hidden md:flex' : 'flex'
          } w-full md:w-[340px] lg:w-[375px] shrink-0 flex-col min-h-0 bg-white dark:bg-[#111B21] border-r border-slate-200 dark:border-[#2A3942] z-10`}
        >
          {/* Inbox Top Header */}
          <header className="h-[64px] px-3.5 bg-[#0F172A] dark:bg-[#202C33] text-white flex items-center justify-between gap-2 shrink-0 border-b border-slate-800/60 dark:border-[#2A3942]">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => navigate('/admin')}
                title="Back to Admin Console"
                aria-label="Back to Admin Console"
                className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-white shrink-0 transition-colors"
              >
                <ArrowLeft size={19} />
              </button>
              <div className="min-w-0">
                <h1 className="font-bold text-[15px] leading-tight truncate">Customer Support</h1>
                <p className="text-[11px] text-slate-300 flex items-center gap-1.5 truncate">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      wsConnected ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                  />
                  <span>
                    {wsConnected ? 'Live Sync' : 'HTTP Sync'} · {threadIds.length} chat
                    {threadIds.length === 1 ? '' : 's'}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setNewChatSearch('');
                  setShowNewChatModal(true);
                }}
                title="Start New Chat"
                aria-label="Start New Chat"
                className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-emerald-300 transition-colors"
              >
                <MessageSquarePlus size={19} />
              </button>
              <button
                type="button"
                onClick={() => loadDirectoryAndSupport(true)}
                disabled={syncing}
                title="Sync Messages & Clients"
                aria-label="Sync Messages & Clients"
                className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-slate-200 disabled:opacity-50 transition-colors"
              >
                <RefreshCw size={18} className={syncing ? 'animate-spin' : ''} />
              </button>
            </div>
          </header>

          {/* Search & Filter Controls */}
          <div className="px-3 pt-2.5 pb-2 border-b border-slate-200/80 dark:border-[#222E35] bg-white dark:bg-[#111B21] space-y-2.5 shrink-0">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                type="text"
                value={inboxSearch}
                onChange={(e) => setInboxSearch(e.target.value)}
                placeholder="Search name, email, account #, or message..."
                className="w-full h-10 pl-10 pr-9 rounded-xl bg-[#F0F2F5] dark:bg-[#202C33] text-sm text-slate-900 dark:text-[#E9EDEF] placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
              {inboxSearch && (
                <button
                  type="button"
                  onClick={() => setInboxSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {(
                [
                  { id: 'all', label: 'All', count: inboxCounts.all },
                  { id: 'unread', label: 'Unread', count: inboxCounts.unread },
                  { id: 'withdrawals', label: 'Withdrawals', count: inboxCounts.withdrawals },
                  { id: 'verified', label: 'Verified', count: inboxCounts.verified },
                ] as const
              ).map((chip) => {
                const active = inboxFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setInboxFilter(chip.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors ${
                      active
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#F0F2F5] dark:bg-[#202C33] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#2A3942]'
                    }`}
                  >
                    <span>{chip.label}</span>
                    {chip.count > 0 && (
                      <span
                        className={`text-[10px] font-mono tabular-nums ${
                          active ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {chip.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable Thread List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-[#202C33]">
            {filteredThreadIds.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <MessageCircle size={32} className="mx-auto text-slate-300 dark:text-slate-600" />
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  {inboxSearch || inboxFilter !== 'all'
                    ? 'No conversations match this filter.'
                    : 'No support conversations yet.'}
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {(inboxSearch || inboxFilter !== 'all') && (
                    <button
                      type="button"
                      onClick={() => {
                        setInboxSearch('');
                        setInboxFilter('all');
                      }}
                      className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-[#202C33]"
                    >
                      Reset Filters
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setNewChatSearch('');
                      setShowNewChatModal(true);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <MessageSquarePlus size={14} />
                    Start New Chat
                  </button>
                </div>
              </div>
            ) : (
              filteredThreadIds.map((uid) => {
                const thread = messagesByUser.get(uid) || [];
                const latest = thread[thread.length - 1];
                const first = thread[0];
                const clientObj = userMap.get(uid);
                const pendingCount = (withdrawalsByUser.get(uid) || []).filter(
                  (w) => w.status === 'pending'
                ).length;
                const isActive = activeUid === uid;
                const isTyping = Boolean(typingUsers[uid]?.isTyping);
                const name = clientObj?.name || first?.user_name || uid;
                const fromAdmin = latest?.sender === 'admin';
                const awaitingReply = Boolean(latest && latest.sender === 'user');
                const hasDraft = Boolean((drafts[uid] || '').trim());

                return (
                  <button
                    key={uid}
                    type="button"
                    onClick={() => openConversation(uid)}
                    className={`w-full px-3.5 py-3 text-left flex items-center gap-3 transition-colors ${
                      isActive
                        ? 'bg-[#E7F8EE] dark:bg-[#2A3942]'
                        : 'hover:bg-[#F5F6F6] dark:hover:bg-[#202C33]/80'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <UserAvatar gender={clientObj?.gender} name={name} size={48} />
                      {isTyping ? (
                        <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-[#111B21]" />
                      ) : clientObj?.kyc_status === 'approved' ? (
                        <span
                          title="KYC Verified"
                          className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-blue-600 text-white border-2 border-white dark:border-[#111B21] flex items-center justify-center"
                        >
                          <Check size={9} strokeWidth={3} />
                        </span>
                      ) : null}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-[15px] text-slate-900 dark:text-[#E9EDEF] truncate">
                          {name}
                        </p>
                        <span
                          className={`text-[11px] font-mono shrink-0 ${
                            awaitingReply
                              ? 'text-emerald-600 dark:text-[#00A884] font-semibold'
                              : 'text-slate-400'
                          }`}
                        >
                          {formatInboxTime(latest?.created_at)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <p className="text-[13px] truncate flex items-center gap-1 text-slate-500 dark:text-[#8696A0]">
                          {isTyping ? (
                            <span className="text-emerald-600 dark:text-[#00A884] font-medium">
                              typing…
                            </span>
                          ) : hasDraft && !isActive ? (
                            <>
                              <span className="text-emerald-600 dark:text-[#00A884] font-semibold shrink-0">
                                Draft:
                              </span>
                              <span className="truncate">{drafts[uid]}</span>
                            </>
                          ) : (
                            <>
                              {fromAdmin && (
                                <CheckCheck size={14} className="text-sky-500 shrink-0" />
                              )}
                              <span
                                className={`truncate ${
                                  awaitingReply
                                    ? 'text-slate-800 dark:text-slate-200 font-medium'
                                    : ''
                                }`}
                              >
                                {latest?.message || 'No messages yet'}
                              </span>
                            </>
                          )}
                        </p>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {pendingCount > 0 && (
                            <span
                              title={`${pendingCount} pending withdrawal${pendingCount === 1 ? '' : 's'}`}
                              className="px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-bold leading-none"
                            >
                              {pendingCount}
                            </span>
                          )}
                          {awaitingReply && (
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* CENTER PANE: ACTIVE WHATSAPP CHAT WORKSPACE */}
        <main
          className={`${
            mobileView === 'inbox' ? 'hidden md:flex' : 'flex'
          } flex-1 flex-col min-w-0 min-h-0 bg-[#EFEAE2] dark:bg-[#0B141A] relative`}
        >
          {!activeUid ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-white/90 dark:bg-[#202C33] shadow-sm flex items-center justify-center mb-5">
                <AgentAvatar size={64} />
              </div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-[#E9EDEF]">
                Security Finance Support Desk
              </h2>
              <p className="text-sm text-slate-500 dark:text-[#8696A0] max-w-md mt-2 leading-relaxed">
                Select a client conversation from the inbox or start a new chat to reply in real time, verify KYC, and process pending withdrawals.
              </p>
              <button
                type="button"
                onClick={() => {
                  setNewChatSearch('');
                  setShowNewChatModal(true);
                }}
                className="mt-6 h-11 px-6 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center gap-2 shadow-sm transition-colors"
              >
                <MessageSquarePlus size={18} />
                Start New Conversation
              </button>
            </div>
          ) : (
            <>
              {/* Active Chat Header */}
              <header className="h-[64px] px-3 sm:px-4 bg-[#0F172A] dark:bg-[#202C33] text-white border-b border-slate-800/60 dark:border-[#2A3942] flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => setMobileView('inbox')}
                    aria-label="Back to inbox"
                    className="md:hidden w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center text-white shrink-0"
                  >
                    <ArrowLeft size={19} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowInfoPanel((prev) => !prev)}
                    className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-90 transition-opacity"
                  >
                    <div className="relative shrink-0">
                      <UserAvatar gender={activeClient?.gender} name={activeName} size={42} />
                      <span
                        className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#0F172A] dark:border-[#202C33] ${
                          wsConnected ? 'bg-emerald-400' : 'bg-amber-400'
                        }`}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-[15px] text-white leading-tight truncate">
                        {activeName}
                      </p>
                      <p className="text-xs text-slate-300 truncate">
                        {activeIsTyping ? (
                          <span className="text-emerald-400 font-medium">typing…</span>
                        ) : (
                          <>
                            {activeEmail}
                            {activeClient?.account_number
                              ? ` · ${activeClient.account_number}`
                              : ''}
                          </>
                        )}
                      </p>
                    </div>
                  </button>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setShowThreadSearch((prev) => !prev);
                      if (showThreadSearch) setThreadSearchQuery('');
                    }}
                    title="Search in conversation"
                    aria-label="Search in conversation"
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                      showThreadSearch
                        ? 'bg-emerald-600 text-white'
                        : 'hover:bg-white/10 text-slate-200'
                    }`}
                  >
                    <Search size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowInfoPanel((prev) => !prev)}
                    title={showInfoPanel ? 'Hide client info' : 'Show client info'}
                    aria-label={showInfoPanel ? 'Hide client info' : 'Show client info'}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                      showInfoPanel
                        ? 'bg-emerald-600 text-white'
                        : 'hover:bg-white/10 text-slate-200'
                    }`}
                  >
                    {showInfoPanel ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/admin/user/${activeUid}`)}
                    title="Open Full Client Editor"
                    className="h-9 px-3 sm:px-3.5 rounded-full bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <UserCog size={14} />
                    <span className="hidden sm:inline">Edit Client</span>
                  </button>
                </div>
              </header>

              {/* In-Thread Search Bar */}
              {showThreadSearch && (
                <div className="px-3 sm:px-4 py-2 bg-white dark:bg-[#111B21] border-b border-slate-200 dark:border-[#2A3942] flex items-center gap-2 shrink-0">
                  <Search size={15} className="text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={threadSearchQuery}
                    onChange={(e) => setThreadSearchQuery(e.target.value)}
                    placeholder="Find message in this chat…"
                    autoFocus
                    className="flex-1 min-w-0 h-9 bg-transparent text-sm text-slate-900 dark:text-white focus:outline-none"
                  />
                  {threadSearchQuery && (
                    <span className="text-xs font-mono text-slate-500 shrink-0">
                      {matchedMessageIds.length > 0
                        ? `${activeMatchIdx + 1}/${matchedMessageIds.length}`
                        : '0 found'}
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={matchedMessageIds.length === 0}
                    onClick={() =>
                      setActiveMatchIdx(
                        (prev) => (prev - 1 + matchedMessageIds.length) % matchedMessageIds.length
                      )
                    }
                    aria-label="Previous match"
                    className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-[#202C33] disabled:opacity-35 flex items-center justify-center"
                  >
                    <ChevronUp size={16} />
                  </button>
                  <button
                    type="button"
                    disabled={matchedMessageIds.length === 0}
                    onClick={() =>
                      setActiveMatchIdx((prev) => (prev + 1) % matchedMessageIds.length)
                    }
                    aria-label="Next match"
                    className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-[#202C33] disabled:opacity-35 flex items-center justify-center"
                  >
                    <ChevronDown size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowThreadSearch(false);
                      setThreadSearchQuery('');
                    }}
                    aria-label="Close message search"
                    className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-[#202C33] flex items-center justify-center"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

              {/* Toast Feedback Banner */}
              {actionBanner && (
                <div
                  className={`px-4 py-2 text-xs font-semibold flex items-center justify-between gap-2 shrink-0 border-b ${
                    actionBanner.type === 'ok'
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                      : 'bg-red-50 dark:bg-red-950/60 border-red-200 dark:border-red-800 text-red-700 dark:text-red-200'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {actionBanner.type === 'ok' ? (
                      <CheckCircle2 size={14} className="shrink-0" />
                    ) : (
                      <AlertTriangle size={14} className="shrink-0" />
                    )}
                    {actionBanner.text}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActionBanner(null)}
                    className="underline shrink-0"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* Inline Pending Withdrawal Strip */}
              {activePendingWithdrawals.length > 0 && (
                <div className="px-3.5 sm:px-5 py-2.5 bg-amber-50 dark:bg-amber-950/60 border-b border-amber-200 dark:border-amber-900/70 space-y-2 shrink-0">
                  {activePendingWithdrawals.map((w) => {
                    const isBusy = busyWithdrawalId === w.id;
                    return (
                      <div
                        key={w.id}
                        className="flex flex-wrap items-center justify-between gap-2.5 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Landmark size={15} className="text-amber-600 dark:text-amber-400 shrink-0" />
                          <span className="font-semibold text-amber-900 dark:text-amber-100 truncate">
                            Pending {w.method}:{' '}
                            <span className="font-mono">
                              {formatMoney(w.amount)} {w.currency}
                            </span>{' '}
                            → {w.destination}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleApproveWithdrawal(w.id)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold flex items-center gap-1"
                          >
                            {isBusy ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
                            Approve &amp; Debit
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleApproveWithdrawal(w.id, true)}
                            className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold"
                          >
                            Force
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDeclineWithdrawal(w.id)}
                            className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Scrollable Message Area */}
              <div
                ref={chatScrollRef}
                onScroll={handleScroll}
                className="flex-1 overflow-y-auto px-3 sm:px-6 lg:px-10 py-4 space-y-2 bg-[radial-gradient(rgba(15,23,42,0.06)_1px,transparent_1px)] dark:bg-[radial-gradient(rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:20px_20px]"
              >
                {activeThread.length === 0 && !activeIsTyping ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12">
                    <div className="px-5 py-3 rounded-2xl bg-white/95 dark:bg-[#182229] shadow-xs max-w-sm space-y-1">
                      <p className="text-sm font-semibold text-slate-800 dark:text-[#E9EDEF]">
                        Chat with {activeName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-[#8696A0]">
                        No messages yet. Type a reply below or pick a quick template to start this conversation.
                      </p>
                    </div>
                  </div>
                ) : (
                  activeThread.map((m, idx) => {
                    const isAdminMsg = m.sender === 'admin';
                    const prev = idx > 0 ? activeThread[idx - 1] : null;
                    const showDayDivider =
                      !prev ||
                      new Date(prev.created_at).toDateString() !==
                        new Date(m.created_at).toDateString();
                    const isCurrentMatch =
                      matchedMessageIds.length > 0 && matchedMessageIds[activeMatchIdx] === m.id;

                    return (
                      <React.Fragment key={m.id}>
                        {showDayDivider && (
                          <div className="flex justify-center my-3">
                            <span className="px-3.5 py-1 rounded-lg bg-white/95 dark:bg-[#182229] text-[11px] font-semibold text-slate-600 dark:text-[#8696A0] shadow-xs">
                              {formatDayLabel(m.created_at)}
                            </span>
                          </div>
                        )}
                        <div
                          ref={(el) => {
                            msgRefs.current[m.id] = el;
                          }}
                          className={`group flex ${isAdminMsg ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`relative max-w-[86%] sm:max-w-[72%] lg:max-w-[64%] px-3.5 py-2.5 rounded-2xl shadow-xs text-[14px] leading-relaxed break-words transition-all ${
                              isAdminMsg
                                ? 'bg-[#D9FDD3] dark:bg-[#005C4B] text-slate-900 dark:text-[#E9EDEF] rounded-tr-sm'
                                : 'bg-white dark:bg-[#202C33] text-slate-900 dark:text-[#E9EDEF] rounded-tl-sm'
                            } ${isCurrentMatch ? 'ring-2 ring-amber-400' : ''}`}
                          >
                            <button
                              type="button"
                              onClick={() => handleCopyText(m.id, m.message)}
                              title="Copy message"
                              aria-label="Copy message"
                              className={`opacity-0 group-hover:opacity-100 focus:opacity-100 absolute top-1.5 ${
                                isAdminMsg ? '-left-8' : '-right-8'
                              } w-7 h-7 rounded-full bg-white/90 dark:bg-[#202C33] shadow-xs border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-emerald-600 flex items-center justify-center transition-opacity`}
                            >
                              {copiedId === m.id ? (
                                <Check size={13} className="text-emerald-600" />
                              ) : (
                                <Copy size={13} />
                              )}
                            </button>

                            <p className="whitespace-pre-wrap">{highlightSearch(m.message)}</p>
                            <div
                              className={`flex items-center justify-end gap-1 mt-1 text-[10.5px] ${
                                isAdminMsg
                                  ? 'text-emerald-900/65 dark:text-[#99BEB7]'
                                  : 'text-slate-400'
                              }`}
                            >
                              <span>{formatMessageTime(m.created_at)}</span>
                              {isAdminMsg && (
                                <CheckCheck size={14} className="text-sky-600 dark:text-sky-300" />
                              )}
                            </div>
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })
                )}

                {activeIsTyping && (
                  <div className="flex justify-start">
                    <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-white dark:bg-[#202C33] shadow-xs inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" />
                    </div>
                  </div>
                )}
              </div>

              {/* Scroll To Bottom Button */}
              {showScrollBottom && (
                <button
                  type="button"
                  onClick={scrollToBottom}
                  aria-label="Scroll to latest message"
                  className="absolute bottom-[96px] right-5 w-10 h-10 rounded-full bg-white dark:bg-[#202C33] text-slate-600 dark:text-slate-200 shadow-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-[#2A3942] flex items-center justify-center transition-colors z-20"
                >
                  <ArrowDown size={18} />
                </button>
              )}

              {/* Quick Reply Templates Drawer */}
              {showTemplates && (
                <div className="px-3 sm:px-4 py-3 bg-[#F7F8FA] dark:bg-[#111B21] border-t border-slate-200 dark:border-[#2A3942] shrink-0 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 overflow-x-auto">
                      {templateCategories.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setTemplateCategory(cat)}
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                            templateCategory === cat
                              ? 'bg-emerald-600 text-white'
                              : 'bg-white dark:bg-[#202C33] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowTemplates(false)}
                      aria-label="Close templates"
                      className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-[#202C33] text-slate-500 shrink-0"
                    >
                      <X size={15} />
                    </button>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 max-h-[168px] overflow-y-auto">
                    {visibleTemplates.map((tpl) => (
                      <button
                        key={tpl.label}
                        type="button"
                        onClick={() => {
                          appendToDraft(activeUid, tpl.text, true);
                          setShowTemplates(false);
                        }}
                        className="text-left p-2.5 rounded-xl bg-white dark:bg-[#202C33] border border-slate-200 dark:border-slate-700 hover:border-emerald-500 transition-colors"
                      >
                        <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                          {tpl.label}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mt-0.5">
                          {tpl.text}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Emoji Picker Popover */}
              {showEmojiPicker && (
                <div className="absolute bottom-[74px] left-3 sm:left-4 z-30 w-[296px] p-3 rounded-2xl bg-white dark:bg-[#202C33] border border-slate-200 dark:border-slate-700 shadow-xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Insert Emoji
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowEmojiPicker(false)}
                      aria-label="Close emoji picker"
                      className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div className="grid grid-cols-8 gap-1">
                    {EMOJI_LIST.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => appendToDraft(activeUid, em)}
                        className="h-9 rounded-lg hover:bg-slate-100 dark:hover:bg-[#2A3942] text-lg flex items-center justify-center transition-colors"
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Insert Client Details Popover */}
              {showInsertMenu && (
                <div className="absolute bottom-[74px] left-14 sm:left-16 z-30 w-[260px] p-2 rounded-2xl bg-white dark:bg-[#202C33] border border-slate-200 dark:border-slate-700 shadow-xl space-y-1">
                  <div className="flex items-center justify-between px-2 py-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Insert Client Info
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowInsertMenu(false)}
                      aria-label="Close insert menu"
                      className="p-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400"
                    >
                      <X size={13} />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleInsertClientDetail('account')}
                    className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-[#2A3942] text-left text-xs font-medium flex items-center gap-2.5"
                  >
                    <UserCheck size={15} className="text-blue-600 shrink-0" />
                    <span>Account Name &amp; Number</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInsertClientDetail('balance')}
                    className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-[#2A3942] text-left text-xs font-medium flex items-center gap-2.5"
                  >
                    <Wallet size={15} className="text-emerald-600 shrink-0" />
                    <span>Current USD Balance</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInsertClientDetail('withdrawal')}
                    className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-[#2A3942] text-left text-xs font-medium flex items-center gap-2.5"
                  >
                    <Landmark size={15} className="text-amber-600 shrink-0" />
                    <span>Pending Withdrawal Summary</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInsertClientDetail('kyc')}
                    className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-[#2A3942] text-left text-xs font-medium flex items-center gap-2.5"
                  >
                    <ShieldCheck size={15} className="text-indigo-600 shrink-0" />
                    <span>Current KYC Status</span>
                  </button>
                </div>
              )}

              {/* Error Bar Above Composer */}
              {sendError && (
                <div className="px-4 py-1.5 bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-300 text-xs font-medium flex items-center justify-between gap-2 border-t border-red-200 dark:border-red-900 shrink-0">
                  <span>{sendError}</span>
                  <button
                    type="button"
                    onClick={() => setSendError('')}
                    className="underline shrink-0"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* WhatsApp-Style Composer */}
              <form
                onSubmit={handleSend}
                className="px-2.5 sm:px-4 py-2.5 bg-[#F0F2F5] dark:bg-[#202C33] border-t border-slate-200 dark:border-[#2A3942] flex items-end gap-1.5 sm:gap-2 shrink-0"
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowEmojiPicker((prev) => !prev);
                    setShowInsertMenu(false);
                    setShowTemplates(false);
                  }}
                  title="Emoji"
                  aria-label="Open emoji picker"
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    showEmojiPicker
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 dark:text-[#8696A0] hover:bg-slate-200/80 dark:hover:bg-[#2A3942]'
                  }`}
                >
                  <Smile size={21} />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowInsertMenu((prev) => !prev);
                    setShowEmojiPicker(false);
                    setShowTemplates(false);
                  }}
                  title="Insert client details"
                  aria-label="Insert client details"
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    showInsertMenu
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 dark:text-[#8696A0] hover:bg-slate-200/80 dark:hover:bg-[#2A3942]'
                  }`}
                >
                  <FileText size={20} />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowTemplates((prev) => !prev);
                    setShowEmojiPicker(false);
                    setShowInsertMenu(false);
                  }}
                  title="Quick reply templates"
                  aria-label="Toggle quick reply templates"
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    showTemplates
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 dark:text-[#8696A0] hover:bg-slate-200/80 dark:hover:bg-[#2A3942]'
                  }`}
                >
                  <Zap size={19} />
                </button>

                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={activeDraft}
                  onChange={(e) => handleDraftChange(activeUid, e.target.value)}
                  onKeyDown={handleComposerKeyDown}
                  placeholder={`Reply to ${activeName}…`}
                  className="flex-1 min-w-0 max-h-[132px] py-2.5 px-4 rounded-2xl bg-white dark:bg-[#2A3942] border border-slate-200/80 dark:border-slate-600/40 text-sm text-slate-900 dark:text-[#E9EDEF] placeholder:text-slate-500 dark:placeholder:text-[#8696A0] resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500/40 leading-snug"
                />

                <button
                  type="submit"
                  disabled={!activeDraft.trim() || sending}
                  aria-label="Send message"
                  className="w-11 h-11 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white flex items-center justify-center shrink-0 transition-colors shadow-sm"
                >
                  {sending ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Send size={18} className="translate-x-[1px]" />
                  )}
                </button>
              </form>
            </>
          )}
        </main>

        {/* RIGHT PANE: COLLAPSIBLE CLIENT INFO SIDEBAR */}
        {showInfoPanel && activeUid && (
          <aside className="absolute inset-y-0 right-0 lg:static w-full sm:w-[330px] lg:w-[340px] shrink-0 bg-white dark:bg-[#111B21] border-l border-slate-200 dark:border-[#2A3942] flex flex-col min-h-0 z-30 shadow-2xl lg:shadow-none">
            <header className="h-[64px] px-4 bg-[#0F172A] dark:bg-[#202C33] text-white flex items-center justify-between gap-2 shrink-0 border-b border-slate-800/60 dark:border-[#2A3942]">
              <h2 className="font-bold text-sm">Client Info</h2>
              <button
                type="button"
                onClick={() => setShowInfoPanel(false)}
                aria-label="Close client info"
                className="w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center"
              >
                <X size={18} />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Profile Card */}
              <div className="flex flex-col items-center text-center pb-4 border-b border-slate-100 dark:border-[#222E35]">
                <UserAvatar gender={activeClient?.gender} name={activeName} size={76} />
                <h3 className="font-bold text-base text-slate-900 dark:text-white mt-3">
                  {activeName}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 break-all">
                  {activeEmail}
                </p>

                {activeClient?.account_number && (
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText('acct-copy', String(activeClient.account_number))
                    }
                    className="mt-2.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#202C33] hover:bg-slate-200 dark:hover:bg-[#2A3942] text-xs font-mono font-semibold flex items-center gap-2 transition-colors"
                  >
                    <span>Acct: {activeClient.account_number}</span>
                    {copiedId === 'acct-copy' ? (
                      <Check size={13} className="text-emerald-600" />
                    ) : (
                      <Copy size={13} className="text-slate-400" />
                    )}
                  </button>
                )}

                {activeClient?.phone && (
                  <p className="text-xs text-slate-500 mt-1.5">{activeClient.phone}</p>
                )}
              </div>

              {/* Balances */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Balances
                  </p>
                  <button
                    type="button"
                    onClick={() => loadClientBalances(activeUid)}
                    disabled={loadingBalances}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:underline"
                  >
                    <RefreshCw size={12} className={loadingBalances ? 'animate-spin' : ''} />
                    Refresh
                  </button>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#202C33] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 dark:text-slate-400">USD Wallet</span>
                    <span className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                      ${formatMoney(usdDisplayBalance)}
                    </span>
                  </div>
                  {clientBalances
                    .filter((b) => b.coin !== 'USD' && b.balance > 0)
                    .slice(0, 5)
                    .map((b) => (
                      <div
                        key={b.coin}
                        className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/70 dark:border-slate-700/60"
                      >
                        <span className="text-slate-500 dark:text-slate-400">{b.coin}</span>
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {formatMoney(b.balance)}
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              {/* KYC Actions */}
              {activeClient && (
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    KYC Status
                  </p>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#202C33] space-y-3">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      {activeClient.kyc_status === 'approved' ? (
                        <>
                          <CheckCircle2 size={16} className="text-emerald-600" />
                          <span className="text-emerald-700 dark:text-emerald-400">Verified</span>
                        </>
                      ) : activeClient.kyc_status === 'pending' ? (
                        <>
                          <Clock size={16} className="text-amber-600" />
                          <span className="text-amber-700 dark:text-amber-400">Pending Review</span>
                        </>
                      ) : (
                        <>
                          <ShieldAlert size={16} className="text-slate-500" />
                          <span className="text-slate-700 dark:text-slate-300 capitalize">
                            {activeClient.kyc_status || 'Unverified'}
                          </span>
                        </>
                      )}
                    </div>
                    {!activeClient.isAdmin && (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={
                            busyClientAction === 'kyc' || activeClient.kyc_status === 'approved'
                          }
                          onClick={() => handleKycUpdate('approved')}
                          className="h-9 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-semibold"
                        >
                          Approve KYC
                        </button>
                        <button
                          type="button"
                          disabled={
                            busyClientAction === 'kyc' || activeClient.kyc_status === 'declined'
                          }
                          onClick={() => handleKycUpdate('declined')}
                          className="h-9 rounded-lg border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-40 text-xs font-semibold"
                        >
                          Decline KYC
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Withdrawal Requests */}
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Withdrawals ({activeWithdrawals.length})
                </p>
                {activeWithdrawals.length === 0 ? (
                  <p className="text-xs text-slate-500 p-3 rounded-xl bg-slate-50 dark:bg-[#202C33]">
                    No withdrawal requests from this client.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {activeWithdrawals.slice(0, 5).map((w) => {
                      const isBusy = busyWithdrawalId === w.id;
                      return (
                        <div
                          key={w.id}
                          className="p-3 rounded-xl bg-slate-50 dark:bg-[#202C33] space-y-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold font-mono">
                              {formatMoney(w.amount)} {w.currency}
                            </span>
                            <span
                              className={`capitalize font-semibold ${
                                w.status === 'approved'
                                  ? 'text-emerald-600'
                                  : w.status === 'pending'
                                  ? 'text-amber-600'
                                  : 'text-red-600'
                              }`}
                            >
                              {w.status}
                            </span>
                          </div>
                          <p className="text-slate-500 dark:text-slate-400 truncate">
                            {w.method} → {w.destination}
                          </p>
                          {w.status === 'pending' && (
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleApproveWithdrawal(w.id)}
                                className="flex-1 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDeclineWithdrawal(w.id)}
                                className="flex-1 h-8 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold"
                              >
                                Decline
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Account Status & Full Editor Actions */}
              {activeClient && !activeClient.isAdmin && (
                <div className="pt-2 space-y-2">
                  <button
                    type="button"
                    disabled={busyClientAction === 'status'}
                    onClick={handleToggleSuspend}
                    className={`w-full h-10 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 ${
                      activeClient.status === 'suspended'
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-950'
                    }`}
                  >
                    {activeClient.status === 'suspended' ? (
                      <>
                        <UserCheck size={15} />
                        Reactivate Account
                      </>
                    ) : (
                      <>
                        <UserX size={15} />
                        Suspend Account
                      </>
                    )}
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => navigate(`/admin/user/${activeUid}`)}
                className="w-full h-11 rounded-xl bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white text-sm font-semibold flex items-center justify-center gap-2"
              >
                <UserCog size={16} />
                Open Full Client Editor
              </button>
            </div>
          </aside>
        )}
      </div>

      {/* NEW CHAT MODAL */}
      {showNewChatModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowNewChatModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111B21] border border-slate-200 dark:border-[#2A3942] shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3.5 bg-[#0F172A] dark:bg-[#202C33] text-white flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <MessageSquarePlus size={18} className="text-emerald-400" />
                <h2 className="font-bold text-sm">Start New Client Chat</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowNewChatModal(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center"
              >
                <X size={17} />
              </button>
            </div>

            <div className="p-3 border-b border-slate-200 dark:border-[#222E35] shrink-0">
              <div className="relative">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={newChatSearch}
                  onChange={(e) => setNewChatSearch(e.target.value)}
                  placeholder="Search registered clients..."
                  autoFocus
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F0F2F5] dark:bg-[#202C33] text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-[#202C33]">
              {newChatSearchMatches.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  No registered clients match your search.
                </div>
              ) : (
                newChatSearchMatches.map((client) => {
                  const hasThread = threadIds.includes(client.id);
                  return (
                    <button
                      key={client.id}
                      type="button"
                      onClick={() => {
                        setShowNewChatModal(false);
                        openConversation(client.id);
                      }}
                      className="w-full px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-[#202C33] flex items-center gap-3 transition-colors"
                    >
                      <UserAvatar gender={client.gender} name={client.name} size={42} />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                          {client.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {client.email}
                          {client.account_number ? ` · ${client.account_number}` : ''}
                        </p>
                      </div>
                      <span
                        className={`text-[11px] font-semibold shrink-0 ${
                          hasThread ? 'text-emerald-600 dark:text-emerald-400' : 'text-blue-600 dark:text-blue-400'
                        }`}
                      >
                        {hasThread ? 'Open' : 'Start'}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
