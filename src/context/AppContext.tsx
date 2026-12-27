import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from '../services/api';
import {
  Balance,
  ChatMessage,
  NotificationItem,
  Transaction,
  User,
  WithdrawalRequestItem,
} from '../types';

export interface TransferDetails {
  type: string;
  amount: string | number;
  currency: string;
  recipientName: string;
  accountNumber?: string;
  bankName?: string;
  narration?: string;
  reference?: string;
  date?: string;
}

interface AppContextValue {
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  login: (email: string, password: string) => Promise<{ token: string; user: User }>;
  establishSession: (token: string, nextUser: User) => Promise<void>;
  logout: () => void;
  coinRates: Record<string, number>;
  coinChanges: Record<string, number>;
  balances: Balance[];
  setBalances: React.Dispatch<React.SetStateAction<Balance[]>>;
  refreshBalances: () => Promise<Balance[]>;
  refreshData: () => Promise<void>;
  fetchTransactions: (coin?: string | null) => Promise<Transaction[]>;
  notifications: NotificationItem[];
  addNotification: (item: Partial<NotificationItem>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  showDepositChoice: boolean;
  setShowDepositChoice: React.Dispatch<React.SetStateAction<boolean>>;
  showSendChoice: boolean;
  setShowSendChoice: React.Dispatch<React.SetStateAction<boolean>>;
  showTransferSuccess: boolean;
  setShowTransferSuccess: React.Dispatch<React.SetStateAction<boolean>>;
  showTransferReceipt: boolean;
  setShowTransferReceipt: React.Dispatch<React.SetStateAction<boolean>>;
  transferDetails: TransferDetails | null;
  setTransferDetails: React.Dispatch<React.SetStateAction<TransferDetails | null>>;
  showCardSuccess: boolean;
  setShowCardSuccess: React.Dispatch<React.SetStateAction<boolean>>;
  selectedTransaction: Transaction | null;
  setSelectedTransaction: React.Dispatch<React.SetStateAction<Transaction | null>>;
  showTransactionModal: boolean;
  setShowTransactionModal: React.Dispatch<React.SetStateAction<boolean>>;
  viewTransactionDetails: (tx: Transaction) => void;
  loading: boolean;
  // Real-time WebSocket Support & Withdrawal Desk
  wsConnected: boolean;
  chatMessages: ChatMessage[];
  adminChats: ChatMessage[];
  withdrawalRequests: WithdrawalRequestItem[];
  adminWithdrawals: WithdrawalRequestItem[];
  adminUsers: User[];
  unreadSupportCount: number;
  clearUnreadSupport: () => void;
  refreshSupportData: () => Promise<void>;
  sendRealtimeChat: (message: string) => Promise<ChatMessage>;
  sendAdminRealtimeReply: (userId: string, message: string) => Promise<ChatMessage>;
  upsertWithdrawalRequest: (reqItem: WithdrawalRequestItem, chatMsg?: ChatMessage) => void;
  adminTyping: boolean;
  typingUsers: Record<string, { userName: string; isTyping: boolean }>;
  sendTypingStatus: (isTyping: boolean, targetUserId?: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function dedupeAppendChat(list: ChatMessage[], msg: ChatMessage): ChatMessage[] {
  if (list.some((m) => m.id === msg.id)) return list;
  return [...list, msg];
}

function dedupeUpsertWithdrawal(
  list: WithdrawalRequestItem[],
  item: WithdrawalRequestItem
): WithdrawalRequestItem[] {
  const exists = list.some((w) => w.id === item.id);
  if (exists) {
    return list.map((w) => (w.id === item.id ? item : w));
  }
  return [item, ...list];
}

function stableBalancesKey(list: Balance[]): string {
  return [...list]
    .map((b) => `${String(b.coin).toUpperCase()}:${Number(b.balance || 0).toFixed(8)}`)
    .sort()
    .join('|');
}

function hasUserFieldsChanged(prev: User | null, next: User): boolean {
  if (!prev) return true;
  const keys = Object.keys(next) as Array<keyof User>;
  for (const key of keys) {
    if (prev[key] !== next[key]) return true;
  }
  return false;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [coinRates, setCoinRates] = useState<Record<string, number>>({});
  const [coinChanges, setCoinChanges] = useState<Record<string, number>>({});
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('pgf_notifications') || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [loading, setLoading] = useState(true);
  const [balances, setBalances] = useState<Balance[]>([]);
  const [showDepositChoice, setShowDepositChoice] = useState(false);
  const [showSendChoice, setShowSendChoice] = useState(false);
  const [showTransferSuccess, setShowTransferSuccess] = useState(false);
  const [showTransferReceipt, setShowTransferReceipt] = useState(false);
  const [transferDetails, setTransferDetails] = useState<TransferDetails | null>(null);
  const [showCardSuccess, setShowCardSuccess] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [showTransactionModal, setShowTransactionModal] = useState(false);

  // Real-time WebSocket state
  const [wsConnected, setWsConnected] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [adminChats, setAdminChats] = useState<ChatMessage[]>([]);
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequestItem[]>([]);
  const [adminWithdrawals, setAdminWithdrawals] = useState<WithdrawalRequestItem[]>([]);
  const [adminUsers, setAdminUsers] = useState<User[]>([]);
  const [unreadSupportCount, setUnreadSupportCount] = useState(0);
  const [adminTyping, setAdminTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Record<string, { userName: string; isTyping: boolean }>>({});
  const wsRef = useRef<WebSocket | null>(null);
  const userRef = useRef<User | null>(null);
  const adminTypingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userTypingTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const viewTransactionDetails = useCallback((tx: Transaction) => {
    setSelectedTransaction(tx);
    setShowTransactionModal(true);
  }, []);

  const fetchRates = useCallback(async () => {
    try {
      const res = await api.getCoinRates();
      setCoinRates(res.rates || {});
      setCoinChanges(res.changes || {});
    } catch (err) {
      console.warn('Rates fetch failed:', err);
    }
  }, []);

  const refreshBalances = useCallback(async () => {
    try {
      const bals = await api.getBalances();
      const safeBals = Array.isArray(bals) ? bals : [];
      setBalances(safeBals);
      return safeBals;
    } catch {
      return [];
    }
  }, []);

  const addNotification = useCallback((item: Partial<NotificationItem>) => {
    const next: NotificationItem = {
      id: `notif-${Date.now()}`,
      type: item.type || 'info',
      title: item.title || 'Update',
      message: item.message || '',
      coin: item.coin,
      status: item.status,
      read: false,
      timestamp: new Date().toISOString(),
    };
    setNotifications((prev) => {
      const safePrev = Array.isArray(prev) ? prev : [];
      const list = [next, ...safePrev];
      localStorage.setItem('pgf_notifications', JSON.stringify(list));
      return list;
    });
  }, []);

  const refreshSupportData = useCallback(async () => {
    const current = userRef.current;
    if (!current) return;
    try {
      const [chats, withdrawals] = await Promise.all([
        api.getChatHistory().catch(() => []),
        api.getWithdrawalRequests().catch(() => []),
      ]);
      setChatMessages(Array.isArray(chats) ? chats : []);
      setWithdrawalRequests(Array.isArray(withdrawals) ? withdrawals : []);
      if (current.isAdmin) {
        const [aChats, aWithdrawals, aUsers] = await Promise.all([
          api.getAdminChats().catch(() => []),
          api.getAdminWithdrawalRequests().catch(() => []),
          api.getAdminUsers().catch(() => []),
        ]);
        setAdminChats(Array.isArray(aChats) ? aChats : []);
        setAdminWithdrawals(Array.isArray(aWithdrawals) ? aWithdrawals : []);
        setAdminUsers(Array.isArray(aUsers) ? aUsers : []);
      }
    } catch {
      // ignore transient errors
    }
  }, []);

  const authUserId = user?.id || '';
  const authIsAdmin = Boolean(user?.isAdmin);

  // Real-time WebSocket subscription with automatic HTTP sync fallback (for Vercel serverless)
  useEffect(() => {
    if (!authUserId) {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      setWsConnected(false);
      setChatMessages([]);
      setAdminChats([]);
      setWithdrawalRequests([]);
      setAdminWithdrawals([]);
      setAdminUsers([]);
      setUnreadSupportCount(0);
      setAdminTyping(false);
      setTypingUsers({});
      return;
    }

    let disposed = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let pollTimer: ReturnType<typeof setInterval> | null = null;
    let safetyTimer: ReturnType<typeof setInterval> | null = null;
    let attempt = 0;
    let wsOpen = false;
    let lastKnownChatIds = new Set<string>();

    const syncViaHttp = async (forceEvenIfWsOpen = false) => {
      if (disposed || (!forceEvenIfWsOpen && wsOpen)) return;
      try {
        const res = await api.syncSupport();
        if (disposed) return;
        if (!wsOpen) setWsConnected(true);
        if (Array.isArray(res.chats)) {
          setChatMessages((prev) => {
            if (prev.length > 0 && window.location.pathname !== '/support') {
              const prevIds = new Set(prev.map((m) => m.id));
              const newAdminMsgs = res.chats.filter(
                (m) => m.sender === 'admin' && !prevIds.has(m.id) && !lastKnownChatIds.has(m.id)
              );
              if (newAdminMsgs.length > 0) {
                setUnreadSupportCount((c) => c + newAdminMsgs.length);
              }
            }
            res.chats.forEach((m) => lastKnownChatIds.add(m.id));
            return res.chats;
          });
        }
        if (Array.isArray(res.withdrawalRequests)) {
          setWithdrawalRequests(res.withdrawalRequests);
        }
        if (Array.isArray(res.balances)) {
          const incomingBals = res.balances;
          setBalances((prev) =>
            stableBalancesKey(prev) === stableBalancesKey(incomingBals) ? prev : incomingBals
          );
        }
        setAdminTyping(Boolean(res.adminTyping));
        if (userRef.current?.isAdmin) {
          if (Array.isArray(res.adminChats)) setAdminChats(res.adminChats);
          if (Array.isArray(res.adminWithdrawals)) setAdminWithdrawals(res.adminWithdrawals);
          if (Array.isArray(res.adminUsers)) setAdminUsers(res.adminUsers);
          setTypingUsers(res.typingUsers || {});
        }
        if (res.user && hasUserFieldsChanged(userRef.current, res.user)) {
          setUser((prev) => (prev ? { ...prev, ...res.user } : res.user));
        }
      } catch {
        // ignore transient sync error
      }
    };

    const startHttpFallbackPolling = () => {
      if (pollTimer || disposed) return;
      syncViaHttp(true);
      pollTimer = setInterval(() => syncViaHttp(false), 3000);
    };

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        syncViaHttp(true);
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    // Lightweight safety poll even when WebSocket is open so changes across tabs/serverless never drift
    safetyTimer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        syncViaHttp(true);
      }
    }, 8000);

    const connect = () => {
      if (disposed) return;
      const token = localStorage.getItem('token');
      if (!token) return;

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const url = `${protocol}//${window.location.host}/ws?token=${encodeURIComponent(token)}`;
      let ws: WebSocket;
      try {
        ws = new WebSocket(url);
      } catch {
        startHttpFallbackPolling();
        return;
      }
      wsRef.current = ws;

      ws.onopen = () => {
        if (disposed) {
          ws.close();
          return;
        }
        wsOpen = true;
        attempt = 0;
        if (pollTimer) {
          clearInterval(pollTimer);
          pollTimer = null;
        }
        setWsConnected(true);
        refreshSupportData();
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data || '{}'));
          if (msg.type === 'chat:message' && msg.payload) {
            const incoming = msg.payload as ChatMessage;
            const current = userRef.current;
            if (current && incoming.userId === current.id) {
              setChatMessages((prev) => dedupeAppendChat(prev, incoming));
              if (incoming.sender === 'admin') {
                setAdminTyping(false);
                if (window.location.pathname !== '/support') {
                  setUnreadSupportCount((c) => c + 1);
                }
              }
            }
            if (current?.isAdmin) {
              setAdminChats((prev) => dedupeAppendChat(prev, incoming));
              if (incoming.sender === 'user') {
                setTypingUsers((prev) => {
                  const next = { ...prev };
                  delete next[incoming.userId];
                  return next;
                });
              }
            }
          } else if (msg.type === 'chat:typing' && msg.payload) {
            const payload = msg.payload as {
              userId: string;
              userName: string;
              sender: 'user' | 'admin';
              isTyping: boolean;
            };
            const current = userRef.current;
            if (payload.sender === 'admin' && current && payload.userId === current.id) {
              setAdminTyping(Boolean(payload.isTyping));
              if (adminTypingTimerRef.current) clearTimeout(adminTypingTimerRef.current);
              if (payload.isTyping) {
                adminTypingTimerRef.current = setTimeout(() => {
                  setAdminTyping(false);
                }, 4500);
              }
            } else if (payload.sender === 'user' && current?.isAdmin) {
              const uid = payload.userId;
              if (userTypingTimersRef.current[uid]) {
                clearTimeout(userTypingTimersRef.current[uid]);
                delete userTypingTimersRef.current[uid];
              }
              if (payload.isTyping) {
                setTypingUsers((prev) => ({
                  ...prev,
                  [uid]: { userName: payload.userName || 'User', isTyping: true },
                }));
                userTypingTimersRef.current[uid] = setTimeout(() => {
                  setTypingUsers((prev) => {
                    const next = { ...prev };
                    delete next[uid];
                    return next;
                  });
                }, 4500);
              } else {
                setTypingUsers((prev) => {
                  const next = { ...prev };
                  delete next[uid];
                  return next;
                });
              }
            }
          } else if (msg.type === 'kyc:updated' && msg.payload) {
            const updatedUser = msg.payload as User;
            setUser(updatedUser);
            addNotification({
              type: 'kyc',
              title:
                updatedUser.kyc_status === 'approved'
                  ? 'KYC Verification Approved'
                  : 'KYC Verification Update',
              message:
                updatedUser.kyc_status === 'approved'
                  ? 'Your identity is verified. Deposits and withdrawals are now unlocked.'
                  : 'Please review your KYC status and resubmit if needed.',
              status: updatedUser.kyc_status,
            });
          } else if (
            (msg.type === 'withdrawal:created' || msg.type === 'withdrawal:updated') &&
            msg.payload
          ) {
            const item = msg.payload as WithdrawalRequestItem;
            const current = userRef.current;
            if (current && item.userId === current.id) {
              setWithdrawalRequests((prev) => dedupeUpsertWithdrawal(prev, item));
              if (msg.type === 'withdrawal:updated') {
                refreshBalances();
                addNotification({
                  type: 'withdrawal',
                  coin: item.currency,
                  title:
                    item.status === 'approved'
                      ? 'Withdrawal Approved'
                      : 'Withdrawal Requires Review',
                  message: `${item.amount} ${item.currency} (${item.method}) · ${item.status}`,
                  status: item.status === 'approved' ? 'successful' : 'failed',
                });
              }
            }
            if (current?.isAdmin) {
              setAdminWithdrawals((prev) => dedupeUpsertWithdrawal(prev, item));
            }
          } else if (msg.type === 'balance:updated') {
            refreshBalances();
          } else if (msg.type === 'user:registered' && msg.payload) {
            const newU = msg.payload as User;
            if (userRef.current?.isAdmin) {
              setAdminUsers((prev) =>
                prev.some((u) => u.id === newU.id)
                  ? prev.map((u) => (u.id === newU.id ? { ...u, ...newU } : u))
                  : [newU, ...prev]
              );
            }
          } else if (msg.type === 'user:updated' && msg.payload) {
            const updatedU = msg.payload as User;
            if (userRef.current && updatedU.id === userRef.current.id) {
              setUser((prev) => (prev ? { ...prev, ...updatedU } : updatedU));
              refreshBalances();
            }
            if (userRef.current?.isAdmin) {
              setAdminUsers((prev) =>
                prev.some((u) => u.id === updatedU.id)
                  ? prev.map((u) => (u.id === updatedU.id ? { ...u, ...updatedU } : u))
                  : [updatedU, ...prev]
              );
            }
          } else if (msg.type === 'user:deleted' && msg.payload) {
            const deletedId = (msg.payload as { id?: string }).id;
            if (deletedId && userRef.current?.isAdmin) {
              setAdminUsers((prev) => prev.filter((u) => u.id !== deletedId));
            }
          }
        } catch {
          // ignore invalid frame
        }
      };

      ws.onclose = () => {
        if (disposed) return;
        wsOpen = false;
        if (attempt < 2) {
          setWsConnected(false);
          const delay = 1500 * Math.pow(2, attempt);
          attempt += 1;
          reconnectTimer = setTimeout(connect, delay);
        } else {
          // Serverless environment (e.g. Vercel): gracefully switch to HTTP sync polling
          startHttpFallbackPolling();
        }
      };

      ws.onerror = () => {
        ws.close();
      };
    };

    refreshSupportData();
    syncViaHttp(true);
    connect();

    return () => {
      disposed = true;
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (pollTimer) clearInterval(pollTimer);
      if (safetyTimer) clearInterval(safetyTimer);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      setWsConnected(false);
    };
  }, [authUserId, authIsAdmin, refreshSupportData, refreshBalances, addNotification]);

  useEffect(() => {
    let active = true;
    (async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const profile = await api.getProfile();
          if (active) setUser(profile);
          const [bals, notifs] = await Promise.all([
            api.getBalances().catch(() => []),
            api.getNotifications().catch(() => []),
          ]);
          if (active) {
            const safeBals = Array.isArray(bals) ? bals : [];
            const safeNotifs = Array.isArray(notifs) ? notifs : [];
            setBalances(safeBals);
            if (safeNotifs.length > 0) {
              setNotifications(safeNotifs);
              localStorage.setItem('pgf_notifications', JSON.stringify(safeNotifs));
            }
          }
        } catch {
          localStorage.removeItem('token');
          if (active) setUser(null);
        }
      }
      await fetchRates();
      if (active) setLoading(false);
    })();
    const interval = setInterval(fetchRates, 30000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [fetchRates]);

  const establishSession = useCallback(async (token: string, nextUser: User) => {
    localStorage.setItem('token', token);
    setUser(nextUser);
    const [bals, notifs] = await Promise.all([
      api.getBalances().catch(() => []),
      api.getNotifications().catch(() => []),
    ]);
    const safeBals = Array.isArray(bals) ? bals : [];
    const safeNotifs = Array.isArray(notifs) ? notifs : [];
    setBalances(safeBals);
    setNotifications(safeNotifs);
    localStorage.setItem('pgf_notifications', JSON.stringify(safeNotifs));
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.login(email, password);
    if (res.token) {
      await establishSession(res.token, res.user);
    }
    return res;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('pgf_notifications');
    setUser(null);
    setBalances([]);
    setNotifications([]);
    setChatMessages([]);
    setAdminChats([]);
    setWithdrawalRequests([]);
    setAdminWithdrawals([]);
    setAdminUsers([]);
    setUnreadSupportCount(0);
  };

  const refreshData = useCallback(async () => {
    try {
      const [bals, profile] = await Promise.all([
        api.getBalances().catch(() => []),
        api.getProfile().catch(() => null),
      ]);
      setBalances(Array.isArray(bals) ? bals : []);
      if (profile) setUser(profile);
    } catch (err) {
      console.warn('Refresh data failed:', err);
    }
  }, []);

  const fetchTransactions = useCallback(async (coin?: string | null) => {
    try {
      const res = await api.getTransactions(coin);
      return Array.isArray(res) ? res : [];
    } catch {
      return [];
    }
  }, []);

  const clearUnreadSupport = useCallback(() => {
    setUnreadSupportCount(0);
  }, []);

  const sendRealtimeChat = useCallback(async (message: string) => {
    const saved = await api.sendMessage(message);
    setChatMessages((prev) => dedupeAppendChat(prev, saved));
    return saved;
  }, []);

  const sendAdminRealtimeReply = useCallback(async (userId: string, message: string) => {
    const saved = await api.sendAdminReply(userId, message);
    setAdminChats((prev) => dedupeAppendChat(prev, saved));
    return saved;
  }, []);

  const sendTypingStatus = useCallback((isTyping: boolean, targetUserId?: string) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          type: 'chat:typing',
          isTyping,
          ...(targetUserId ? { userId: targetUserId } : {}),
        })
      );
      return;
    }
    api.sendTypingHttp(isTyping, targetUserId).catch(() => {});
  }, []);

  const upsertWithdrawalRequest = useCallback(
    (reqItem: WithdrawalRequestItem, chatMsg?: ChatMessage) => {
      setWithdrawalRequests((prev) => dedupeUpsertWithdrawal(prev, reqItem));
      if (userRef.current?.isAdmin) {
        setAdminWithdrawals((prev) => dedupeUpsertWithdrawal(prev, reqItem));
      }
      if (chatMsg) {
        setChatMessages((prev) => dedupeAppendChat(prev, chatMsg));
        if (userRef.current?.isAdmin) {
          setAdminChats((prev) => dedupeAppendChat(prev, chatMsg));
        }
      }
    },
    []
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => {
      const safePrev = Array.isArray(prev) ? prev : [];
      const list = safePrev.map((n) => (n.id === id ? { ...n, read: true } : n));
      localStorage.setItem('pgf_notifications', JSON.stringify(list));
      return list;
    });
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => {
      const safePrev = Array.isArray(prev) ? prev : [];
      const list = safePrev.map((n) => ({ ...n, read: true }));
      localStorage.setItem('pgf_notifications', JSON.stringify(list));
      return list;
    });
  }, []);

  const clearNotifications = useCallback(() => {
    localStorage.setItem('pgf_notifications', '[]');
    setNotifications([]);
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        login,
        establishSession,
        logout,
        coinRates,
        coinChanges,
        balances,
        setBalances,
        refreshBalances,
        refreshData,
        fetchTransactions,
        notifications,
        addNotification,
        markNotificationRead,
        markAllNotificationsRead,
        clearNotifications,
        showDepositChoice,
        setShowDepositChoice,
        showSendChoice,
        setShowSendChoice,
        showTransferSuccess,
        setShowTransferSuccess,
        showTransferReceipt,
        setShowTransferReceipt,
        transferDetails,
        setTransferDetails,
        showCardSuccess,
        setShowCardSuccess,
        selectedTransaction,
        setSelectedTransaction,
        showTransactionModal,
        setShowTransactionModal,
        viewTransactionDetails,
        loading,
        wsConnected,
        chatMessages,
        adminChats,
        withdrawalRequests,
        adminWithdrawals,
        adminUsers,
        unreadSupportCount,
        clearUnreadSupport,
        refreshSupportData,
        sendRealtimeChat,
        sendAdminRealtimeReply,
        upsertWithdrawalRequest,
        adminTyping,
        typingUsers,
        sendTypingStatus,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
