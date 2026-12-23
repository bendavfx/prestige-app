import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AppProvider, useApp } from './context/AppContext';
import { LoadingSpinner } from './components/LayoutChrome';
import {
  CardSuccessModal,
  DepositChoiceModal,
  SendChoiceModal,
  TransactionDetailModal,
  TransferSuccessModal,
} from './components/GlobalModals';
import LandingPage from './pages/LandingPage';
import ReviewsPage from './pages/ReviewsPage';
import CalculateProfitPage from './pages/CalculateProfitPage';
import {
  AdminPortalLogin,
  AdminRegisterPage,
  LoginPage,
  PinLoginPage,
  PinSetupPage,
  RegisterPage,
  SuspendedPage,
  VerifyEmailPage,
} from './pages/AuthPages';
import DashboardPage from './pages/DashboardPage';
import CoinDetailPage from './pages/CoinDetailPage';
import {
  BuyCryptoPage,
  DepositCryptoListPage,
  ReceiveCoinPage,
  SendCryptoConfirmPage,
  SendCryptoFormPage,
  SendCryptoSelectPage,
  SendCryptoSuccessPage,
  SwapCryptoPage,
} from './pages/CryptoFlowPages';
import {
  DepositCashPage,
  SendBankTransferPage,
  SendCashAppPage,
  SendCashPage,
  SendPayPalPage,
  SwapCashPage,
  TransferP2PPage,
} from './pages/CashTransferPages';
import { CardPage } from './pages/CardPage';
import { LoanPage, LoanStatusPage, TakeLoanPage } from './pages/LoanPages';
import {
  InvestCashPage,
  InvestCryptoPage,
  InvestPage,
  MyInvestmentsPage,
} from './pages/InvestPages';
import { VaultsPage } from './pages/VaultsPage';
import { StatementsPage, TransactionsPage } from './pages/StatementsAndTransactionsPages';
import {
  KycPage,
  ManageCryptoPage,
  NotificationsPage,
  ProfilePage,
  SecuritySettingsPage,
  SettingsPage,
  WalletAddressesPage,
} from './pages/SettingsAndProfilePages';
import { AdminDashboardPage, AdminUserDetailPage } from './pages/AdminPages';
import AdminSupportPage from './pages/AdminSupportPage';
import SupportPage from './pages/SupportPage';
import MovableLiveChatButton from './components/MovableLiveChatButton';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useApp();
  if (loading) return <LoadingSpinner fullScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.status === 'suspended') return <Navigate to="/suspended" replace />;
  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useApp();
  if (loading) return <LoadingSpinner fullScreen />;
  if (!user || !user.isAdmin) return <AdminPortalLogin />;
  return <>{children}</>;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function AppShell() {
  const { selectedTransaction, showTransactionModal, setShowTransactionModal } = useApp();

  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Public & Auth */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/reviews" element={<ReviewsPage />} />
        <Route path="/calculate-profit" element={<CalculateProfitPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/pin-login" element={<PinLoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/admin-register" element={<AdminRegisterPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/pin-setup" element={<ProtectedRoute><PinSetupPage /></ProtectedRoute>} />
        <Route path="/suspended" element={<SuspendedPage />} />

        {/* Core Dashboard & Assets */}
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/coin/:coinId" element={<ProtectedRoute><CoinDetailPage /></ProtectedRoute>} />

        {/* Crypto Flows */}
        <Route path="/send-crypto" element={<ProtectedRoute><SendCryptoSelectPage /></ProtectedRoute>} />
        <Route path="/send-crypto-form" element={<ProtectedRoute><SendCryptoFormPage /></ProtectedRoute>} />
        <Route path="/send-crypto-confirm" element={<ProtectedRoute><SendCryptoConfirmPage /></ProtectedRoute>} />
        <Route path="/send-crypto-success" element={<ProtectedRoute><SendCryptoSuccessPage /></ProtectedRoute>} />
        <Route path="/deposit" element={<ProtectedRoute><DepositCryptoListPage /></ProtectedRoute>} />
        <Route path="/receive/:coinId" element={<ProtectedRoute><ReceiveCoinPage /></ProtectedRoute>} />
        <Route path="/buy" element={<ProtectedRoute><BuyCryptoPage /></ProtectedRoute>} />
        <Route path="/buy/:coinId" element={<ProtectedRoute><BuyCryptoPage /></ProtectedRoute>} />
        <Route path="/swap" element={<ProtectedRoute><SwapCryptoPage /></ProtectedRoute>} />

        {/* Cash & P2P Transfers */}
        <Route path="/deposit-cash" element={<ProtectedRoute><DepositCashPage /></ProtectedRoute>} />
        <Route path="/send-cash" element={<ProtectedRoute><SendCashPage /></ProtectedRoute>} />
        <Route path="/send-bank-transfer" element={<ProtectedRoute><SendBankTransferPage /></ProtectedRoute>} />
        <Route path="/send-paypal" element={<ProtectedRoute><SendPayPalPage /></ProtectedRoute>} />
        <Route path="/send-cashapp" element={<ProtectedRoute><SendCashAppPage /></ProtectedRoute>} />
        <Route path="/swap-cash" element={<ProtectedRoute><SwapCashPage /></ProtectedRoute>} />
        <Route path="/transfer-p2p" element={<ProtectedRoute><TransferP2PPage /></ProtectedRoute>} />

        {/* Cards, Loans, Invest, Vaults, Statements, Ledger */}
        <Route path="/card" element={<ProtectedRoute><CardPage /></ProtectedRoute>} />
        <Route path="/loan" element={<ProtectedRoute><LoanPage /></ProtectedRoute>} />
        <Route path="/loan/take" element={<ProtectedRoute><TakeLoanPage /></ProtectedRoute>} />
        <Route path="/loan/status" element={<ProtectedRoute><LoanStatusPage /></ProtectedRoute>} />
        <Route path="/invest" element={<ProtectedRoute><InvestPage /></ProtectedRoute>} />
        <Route path="/invest/cash" element={<ProtectedRoute><InvestCashPage /></ProtectedRoute>} />
        <Route path="/invest/crypto" element={<ProtectedRoute><InvestCryptoPage /></ProtectedRoute>} />
        <Route path="/invest/my" element={<ProtectedRoute><MyInvestmentsPage /></ProtectedRoute>} />
        <Route path="/vaults" element={<ProtectedRoute><VaultsPage /></ProtectedRoute>} />
        <Route path="/statements" element={<ProtectedRoute><StatementsPage /></ProtectedRoute>} />
        <Route path="/transactions" element={<ProtectedRoute><TransactionsPage /></ProtectedRoute>} />

        {/* Settings & Profile */}
        <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
        <Route path="/settings/security" element={<ProtectedRoute><SecuritySettingsPage /></ProtectedRoute>} />
        <Route path="/settings/manage-crypto" element={<ProtectedRoute><ManageCryptoPage /></ProtectedRoute>} />
        <Route path="/settings/addresses" element={<ProtectedRoute><WalletAddressesPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/kyc" element={<ProtectedRoute><KycPage /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
        <Route path="/support" element={<SupportPage />} />

        {/* Admin Console */}
        <Route path="/admin" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
        <Route path="/admin/support" element={<AdminRoute><AdminSupportPage /></AdminRoute>} />
        <Route path="/admin/user/:userId" element={<AdminRoute><AdminUserDetailPage /></AdminRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <MovableLiveChatButton />
      <DepositChoiceModal />
      <SendChoiceModal />
      <TransferSuccessModal />
      <CardSuccessModal />
      <TransactionDetailModal
        transaction={selectedTransaction}
        isOpen={showTransactionModal}
        onClose={() => setShowTransactionModal(false)}
      />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AppProvider>
          <AppShell />
        </AppProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
