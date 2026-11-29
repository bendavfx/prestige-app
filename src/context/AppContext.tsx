import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import { Balance, NotificationItem, Transaction, User } from '../types';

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
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [coinRates, setCoinRates] = useState<Record<string, number>>({});
  const [coinChanges, setCoinChanges] = useState<Record<string, number>>({});
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('pgf_notifications') || '[]');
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
            setBalances(bals);
            if (notifs.length > 0) {
              setNotifications(notifs);
              localStorage.setItem('pgf_notifications', JSON.stringify(notifs));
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

  const login = async (email: string, password: string) => {
    const res = await api.login(email, password);
    if (res.token) {
      localStorage.setItem('token', res.token);
      setUser(res.user);
      const [bals, notifs] = await Promise.all([
        api.getBalances().catch(() => []),
        api.getNotifications().catch(() => []),
      ]);
      setBalances(bals);
      setNotifications(notifs);
      localStorage.setItem('pgf_notifications', JSON.stringify(notifs));
    }
    return res;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setBalances([]);
    setNotifications([]);
  };

  const refreshBalances = useCallback(async () => {
    try {
      const bals = await api.getBalances();
      setBalances(bals);
      return bals;
    } catch {
      return [];
    }
  }, []);

  const refreshData = useCallback(async () => {
    try {
      const [bals, profile] = await Promise.all([
        api.getBalances().catch(() => []),
        api.getProfile().catch(() => null),
      ]);
      setBalances(bals);
      if (profile) setUser(profile);
    } catch (err) {
      console.warn('Refresh data failed:', err);
    }
  }, []);

  const fetchTransactions = useCallback(async (coin?: string | null) => {
    try {
      return await api.getTransactions(coin);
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
      const list = [next, ...prev];
      localStorage.setItem('pgf_notifications', JSON.stringify(list));
      return list;
    });
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => {
      const list = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      localStorage.setItem('pgf_notifications', JSON.stringify(list));
      return list;
    });
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => {
      const list = prev.map((n) => ({ ...n, read: true }));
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
