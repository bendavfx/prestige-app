import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  Info,
  Search,
  ShoppingCart,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  CRYPTO_COINS,
  FIAT_CURRENCIES,
  FIAT_USD_VALUES,
  UNIQUE_CRYPTO_SYMBOLS,
  formatBalanceShort,
  formatMoney,
} from '../data/constants';
import { AtmosphericBackdrop, CoinIcon, PaymentBrandMark, QrCodeSvg } from '../components/BrandAssets';
import { BottomNav } from '../components/LayoutChrome';
import { WithdrawalAgentPanel } from '../components/WithdrawalAgentCard';
import { KycRequiredNotice, isKycVerified } from '../components/KycGate';
import { CryptoAddressItem, CryptoCoinConfig } from '../types';

export function DepositCryptoListPage() {
  const navigate = useNavigate();
  const { user } = useApp();
  const [search, setSearch] = useState('');

  const filtered = CRYPTO_COINS.filter(
    (c) =>
      c.symbol.toLowerCase().includes(search.toLowerCase()) ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.network.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative min-h-screen pb-24 bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-30 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
        >
          <ArrowLeft size={18} />
        </button>
        <h1 className="font-bold text-lg">Select Coin to Receive</h1>
      </div>

      <div className="relative z-10 max-w-md mx-auto">
        {!isKycVerified(user) ? (
          <div className="p-4">
            <KycRequiredNotice user={user} action="deposit cryptocurrency" />
          </div>
        ) : (
          <>
        <div className="px-4 py-3">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Enter coin or network name"
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="px-4 space-y-1.5">
          {filtered.map((coin) => (
            <button
              key={coin.id}
              onClick={() => navigate(`/receive/${coin.id}`)}
              className="w-full bg-white dark:bg-slate-900 rounded-2xl px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors border border-slate-200 dark:border-slate-800 text-left"
            >
              <div className="flex items-center gap-3">
                <CoinIcon symbol={coin.symbol} size={38} />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{coin.symbol}</span>
                    <span className="text-[11px] text-slate-500 font-medium">{coin.network}</span>
                  </div>
                  <p className="text-xs text-slate-400">{coin.name}</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-slate-400" />
            </button>
          ))}
        </div>
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

export function ReceiveCoinPage() {
  const { coinId } = useParams();
  const navigate = useNavigate();
  const { user, balances, coinRates, addNotification } = useApp();
  const [copied, setCopied] = useState(false);
  const [remoteAddr, setRemoteAddr] = useState<CryptoAddressItem | null>(null);

  const coin = CRYPTO_COINS.find((c) => c.id === coinId) || CRYPTO_COINS[0];

  useEffect(() => {
    api
      .getCryptoAddresses()
      .then((list) => {
        const match = list.find((a) => a.coin_id === coin.id);
        if (match) setRemoteAddr(match);
      })
      .catch(() => {});
  }, [coin.id]);

  const address = remoteAddr?.address || coin.defaultAddress;
  const bal = balances.find((b) => b.coin.toUpperCase() === coin.symbol)?.balance || 0;
  const usdVal = bal * (coinRates[coin.symbol] || 0);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      addNotification({
        type: 'deposit',
        coin: coin.symbol,
        title: `Incoming deposit address copied (${coin.symbol})`,
        message: `Network: ${coin.network} · Status: Awaiting transfer`,
        status: 'pending',
      });
      await api.createDeposit(coin.id, coin.symbol).catch(() => {});
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative min-h-screen pb-24 bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-30 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="flex items-center gap-2">
          <CoinIcon symbol={coin.symbol} size={26} />
          <h1 className="font-bold text-base sm:text-lg">
            Receive {coin.name} ({coin.network})
          </h1>
        </div>
      </div>

      <div className="relative z-10 px-4 py-6 max-w-md mx-auto space-y-4">
        {!isKycVerified(user) ? (
          <KycRequiredNotice user={user} action="deposit cryptocurrency" />
        ) : (
          <>
        <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 p-4 rounded-xl text-sm flex gap-2.5">
          <Info size={18} className="shrink-0 mt-0.5" />
          <span>
            Only send {coin.symbol} ({coin.network}) assets to this address. Sending other network assets may result in permanent loss.
          </span>
        </div>

        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CoinIcon symbol={coin.symbol} size={40} />
            <div>
              <p className="font-semibold text-sm">{coin.symbol} · {coin.network}</p>
              <p className="text-xs text-slate-400">{coin.name}</p>
            </div>
          </div>
          <div className="text-right font-mono">
            <p className="font-semibold text-sm">{formatBalanceShort(bal)} {coin.symbol}</p>
            <p className="text-xs text-slate-400">${formatMoney(usdVal)}</p>
          </div>
        </div>

        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-6 flex flex-col items-center">
          <div className="p-2 bg-white rounded-2xl shadow-sm border border-slate-100 mb-4">
            <QrCodeSvg value={address} size={184} />
          </div>
          <div className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-center">
            <p className="font-mono text-xs break-all text-slate-700 dark:text-slate-300">{address}</p>
          </div>
        </div>

        <button
          onClick={handleCopy}
          className={`w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
            copied ? 'bg-emerald-600 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {copied ? <Check size={18} /> : <Copy size={18} />}
          <span>{copied ? 'Address Copied' : 'Copy Deposit Address'}</span>
        </button>

        <button
          onClick={() => navigate(`/buy/${coin.id}`)}
          className="w-full py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-white"
        >
          <ShoppingCart size={17} />
          <span>Buy {coin.symbol} Instantly</span>
        </button>
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

export function SendCryptoSelectPage() {
  const navigate = useNavigate();
  const { user, balances } = useApp();
  const [search, setSearch] = useState('');

  const filtered = CRYPTO_COINS.filter(
    (c) =>
      c.symbol.toLowerCase().includes(search.toLowerCase()) ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.network.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative min-h-screen pb-24 bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-30 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
        >
          <ArrowLeft size={18} />
        </button>
        <h1 className="font-bold text-lg">Withdraw Cryptocurrency</h1>
      </div>

      <div className="relative z-10 max-w-md mx-auto">
        {!isKycVerified(user) ? (
          <div className="p-4">
            <KycRequiredNotice user={user} action="withdraw cryptocurrency" />
          </div>
        ) : (
          <>
        <div className="px-4 py-3">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search coin or network..."
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="px-4 space-y-1.5">
          {filtered.map((coin) => {
            const bal = balances.find((b) => b.coin.toUpperCase() === coin.symbol)?.balance || 0;
            return (
              <button
                key={coin.id}
                onClick={() => navigate('/send-crypto-form', { state: { coin } })}
                className="w-full bg-white dark:bg-slate-900 rounded-2xl px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/70 border border-slate-200 dark:border-slate-800 text-left"
              >
                <div className="flex items-center gap-3">
                  <CoinIcon symbol={coin.symbol} size={38} />
                  <div>
                    <p className="font-semibold text-sm">{coin.symbol} · {coin.network}</p>
                    <p className="text-xs text-slate-400">{coin.name}</p>
                  </div>
                </div>
                <div className="text-right font-mono">
                  <p className="text-sm font-semibold">{formatBalanceShort(bal)}</p>
                  <p className="text-[10px] text-slate-400">Available</p>
                </div>
              </button>
            );
          })}
        </div>
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

export function SendCryptoFormPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, balances, coinRates } = useApp();
  const coin: CryptoCoinConfig = (location.state as { coin?: CryptoCoinConfig })?.coin || CRYPTO_COINS[0];

  const [address, setAddress] = useState('');
  const [amount, setAmount] = useState('');

  const bal = balances.find((b) => b.coin.toUpperCase() === coin.symbol)?.balance || 0;
  const price = coinRates[coin.symbol] || 0;
  const usdVal = (parseFloat(amount) || 0) * price;

  return (
    <div className="relative min-h-screen pb-24 bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-30 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
          <ArrowLeft size={18} />
        </button>
        <div className="flex items-center gap-2 min-w-0">
          <CoinIcon symbol={coin.symbol} size={26} />
          <h1 className="font-bold text-lg truncate">Withdraw {coin.symbol}</h1>
        </div>
      </div>

      <div className="relative z-10 max-w-md mx-auto p-4 space-y-5 mt-2">
        {!isKycVerified(user) ? (
          <KycRequiredNotice user={user} action="withdraw cryptocurrency" />
        ) : (
          <>
        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">Network</p>
            <p className="font-semibold text-sm">{coin.network}</p>
          </div>
          <div className="text-right font-mono">
            <p className="text-xs text-slate-400">Available</p>
            <p className="font-semibold text-sm">{formatBalanceShort(bal)} {coin.symbol}</p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Recipient Wallet Address</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={`Enter ${coin.network} address`}
            className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-mono text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-sm font-medium">Amount ({coin.symbol})</label>
            <button
              type="button"
              onClick={() => setAmount(String(bal))}
              className="text-xs font-semibold text-blue-600"
            >
              Max: {formatBalanceShort(bal)}
            </button>
          </div>
          <input
            type="number"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-lg font-bold tabular-nums focus:border-blue-500 focus:outline-none"
          />
          <p className="text-xs text-slate-400 tabular-nums mt-1.5">≈ ${formatMoney(usdVal)} USD</p>
        </div>

        <WithdrawalAgentPanel
          method={`Crypto Transfer (${coin.symbol} · ${coin.network})`}
          currency={coin.symbol}
          amount={amount}
          destination={address}
          buttonLabel={`Chat with Agent to Withdraw ${coin.symbol}`}
        />
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

export function SendCryptoConfirmPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { coinRates, refreshBalances } = useApp();
  const state = location.state as { coin?: CryptoCoinConfig; address?: string; amount?: number } | null;

  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!state?.coin || !state.address || !state.amount) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50">
        <p className="text-slate-500 mb-4">No transfer details found.</p>
        <button onClick={() => navigate('/send-crypto')} className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold">
          Select Asset
        </button>
      </div>
    );
  }

  const { coin, address, amount } = state;
  const usdVal = amount * (coinRates[coin.symbol] || 0);

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (pin.length !== 6) return setError('Enter your 6-digit security PIN');
    setLoading(true);
    try {
      const res = await api.sendCrypto({
        coin: coin.symbol,
        amount,
        recipientAddress: address,
        transferType: coin.network,
        pin,
      });
      await refreshBalances();
      navigate('/send-crypto-success', {
        state: {
          coin,
          address,
          amount,
          txId: res.transactionId || res.reference,
        },
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen pb-24 bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-30 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
          <ArrowLeft size={18} />
        </button>
        <h1 className="font-bold text-lg">Confirm Crypto Transfer</h1>
      </div>

      <form onSubmit={handleConfirm} className="relative z-10 max-w-md mx-auto p-4 space-y-5 mt-2">
        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-5 space-y-3 text-sm">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <CoinIcon symbol={coin.symbol} size={40} />
            <div>
              <p className="font-bold text-lg tabular-nums">{amount} {coin.symbol}</p>
              <p className="text-xs text-slate-400 tabular-nums">≈ ${formatMoney(usdVal)} USD</p>
            </div>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Network</span>
            <span className="font-semibold">{coin.network}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-500">Destination</span>
            <span className="font-mono text-xs break-all text-right">{address}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Network Fee</span>
            <span className="font-semibold text-emerald-600">0.00 (Covered)</span>
          </div>
        </div>

        {error && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs">{error}</div>}

        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-5 space-y-3">
          <label className="block text-sm font-semibold text-center">Enter 6-Digit PIN to Authorize</label>
          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-center text-2xl font-mono tracking-[0.5em]"
            placeholder="••••••"
            required
          />
          <p className="text-[11px] text-slate-400 text-center">Authorized via 6-digit account security PIN</p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-xl"
        >
          {loading ? 'Broadcasting…' : 'Confirm & Send'}
        </button>
      </form>

      <BottomNav />
    </div>
  );
}

export function SendCryptoSuccessPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { coin?: CryptoCoinConfig; address?: string; amount?: number; txId?: string } | null;
  const [copied, setCopied] = useState(false);

  if (!state?.coin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <button onClick={() => navigate('/dashboard')} className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold">
          Back to Dashboard
        </button>
      </div>
    );
  }

  const { coin, address = '', amount = 0, txId = '' } = state;

  return (
    <div className="min-h-screen pb-24 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-4 pt-12">
      <div className="max-w-md mx-auto space-y-6">
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={44} />
          </div>
          <h1 className="text-2xl font-bold">Transfer Broadcast</h1>
          <p className="text-sm text-slate-500 mt-1">Your digital asset transfer has been confirmed</p>
        </div>

        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-5 space-y-4">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <CoinIcon symbol={coin.symbol} size={40} />
            <div>
              <p className="font-semibold font-mono">{amount} {coin.symbol}</p>
              <p className="text-xs text-slate-500 font-mono">
                Sent to {address.slice(0, 8)}...{address.slice(-6)}
              </p>
            </div>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center gap-2">
              <span className="text-slate-400">Transaction ID</span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(txId);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
                className="font-mono text-xs text-blue-600 flex items-center gap-1.5"
              >
                <span className="truncate max-w-[160px]">{txId}</span>
                {copied ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Status</span>
              <span className="text-emerald-600 font-semibold">Successful</span>
            </div>
          </div>
        </div>

        <button
          onClick={() => navigate('/dashboard')}
          className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold"
        >
          Back to Dashboard
        </button>
      </div>
      <BottomNav />
    </div>
  );
}

export function BuyCryptoPage() {
  const { coinId } = useParams();
  const navigate = useNavigate();
  const { user, balances, coinRates, refreshBalances, addNotification } = useApp();

  const initialCoin = CRYPTO_COINS.find((c) => c.id === coinId || c.symbol.toLowerCase() === coinId?.toLowerCase()) || CRYPTO_COINS[0];
  const [selectedSymbol, setSelectedSymbol] = useState(initialCoin.symbol);
  const [fiatCurrency, setFiatCurrency] = useState('USD');
  const [fiatAmount, setFiatAmount] = useState('500');
  const [method, setMethod] = useState<'cash_wallet' | 'coinbase' | 'robinhood' | 'metamask' | 'binance'>('cash_wallet');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fiatBal = balances.find((b) => b.coin.toUpperCase() === fiatCurrency)?.balance || 0;
  const coinRateUsd = coinRates[selectedSymbol] || 1;
  const fiatUsd = FIAT_USD_VALUES[fiatCurrency] || 1;
  const usdSpend = (parseFloat(fiatAmount) || 0) * fiatUsd;
  const cryptoReceived = coinRateUsd > 0 ? usdSpend / coinRateUsd : 0;

  const handleBuy = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    const amt = parseFloat(fiatAmount);
    if (!amt || amt <= 0) return setError('Enter a valid amount');
    if (method === 'cash_wallet' && amt > fiatBal) {
      return setError(`Insufficient ${fiatCurrency} wallet balance (${formatMoney(fiatBal)} available)`);
    }
    setLoading(true);
    try {
      const res = await api.buyCrypto({
        coin: selectedSymbol,
        fiatCurrency,
        fiatAmount: amt,
        cryptoAmount: cryptoReceived,
        paymentMethod: method,
      });
      await refreshBalances();
      addNotification({
        type: 'buy',
        coin: selectedSymbol,
        title: `Purchased ${selectedSymbol}`,
        message: res.message,
      });
      setSuccess(res.message);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Purchase failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen pb-24 bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-30 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
          <ArrowLeft size={18} />
        </button>
        <h1 className="font-bold text-lg">Buy Cryptocurrency</h1>
      </div>

      {!isKycVerified(user) ? (
        <div className="relative z-10 max-w-md mx-auto p-4 mt-2">
          <KycRequiredNotice user={user} action="purchase or deposit cryptocurrency" />
        </div>
      ) : (
      <form onSubmit={handleBuy} className="relative z-10 max-w-md mx-auto p-4 space-y-5 mt-2">
        {error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs">
            {error}
          </div>
        )}
        {success && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
            {success}
          </div>
        )}

        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Asset to Buy</label>
            <div className="flex items-center gap-3 min-w-0">
              <CoinIcon symbol={selectedSymbol} size={36} />
              <select
                value={selectedSymbol}
                onChange={(e) => setSelectedSymbol(e.target.value)}
                className="flex-1 min-w-0 w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
              >
                {UNIQUE_CRYPTO_SYMBOLS.map((sym) => (
                  <option key={sym} value={sym}>
                    {sym} (${(coinRates[sym] || 1).toLocaleString()})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="min-w-0">
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Currency</label>
              <select
                value={fiatCurrency}
                onChange={(e) => setFiatCurrency(e.target.value)}
                className="w-full min-w-0 px-3 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold"
              >
                {FIAT_CURRENCIES.map((f) => (
                  <option key={f.symbol} value={f.symbol}>
                    {f.symbol}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-span-2 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className="text-xs font-semibold text-slate-500 shrink-0">Spend Amount</label>
                <span className="text-[11px] tabular-nums text-slate-400 truncate">Bal: {formatMoney(fiatBal)}</span>
              </div>
              <input
                type="number"
                step="any"
                value={fiatAmount}
                onChange={(e) => setFiatAmount(e.target.value)}
                className="w-full min-w-0 px-3.5 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold tabular-nums"
                required
              />
            </div>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <span className="text-xs text-slate-500 shrink-0">You Receive</span>
            <span className="font-bold text-base text-blue-600 dark:text-blue-400 tabular-nums truncate">
              {cryptoReceived.toFixed(6)} {selectedSymbol}
            </span>
          </div>
        </div>

        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-4 space-y-2.5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Payment Channel</p>
          {[
            { id: 'cash_wallet', label: `SFBNY ${fiatCurrency} Cash Balance`, badge: 'Instant' },
            { id: 'coinbase', label: 'Coinbase Pay', brand: 'coinbase' as const },
            { id: 'binance', label: 'Binance Pay', brand: 'binance' as const },
            { id: 'metamask', label: 'MetaMask Direct', brand: 'metamask' as const },
            { id: 'robinhood', label: 'Robinhood Connect', brand: 'robinhood' as const },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setMethod(opt.id as typeof method)}
              className={`w-full p-3 rounded-xl border flex items-center justify-between text-left transition-all ${
                method === opt.id
                  ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <span className="text-sm font-semibold">{opt.label}</span>
              {opt.brand ? (
                <PaymentBrandMark brand={opt.brand} />
              ) : (
                <span className="text-xs font-semibold text-emerald-600">{opt.badge}</span>
              )}
            </button>
          ))}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-xl"
        >
          {loading ? 'Executing Order…' : `Buy ${selectedSymbol} Now`}
        </button>
      </form>
      )}

      <BottomNav />
    </div>
  );
}

export function SwapCryptoPage() {
  const navigate = useNavigate();
  const { balances, coinRates, refreshBalances, addNotification } = useApp();
  const [fromCoin, setFromCoin] = useState('USDT');
  const [toCoin, setToCoin] = useState('BTC');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fromBal = balances.find((b) => b.coin.toUpperCase() === fromCoin)?.balance || 0;
  const fromRate = coinRates[fromCoin] || 1;
  const toRate = coinRates[toCoin] || 1;
  const numericAmt = parseFloat(amount) || 0;
  const receivedAmt = toRate > 0 ? (numericAmt * fromRate) / toRate : 0;

  const handleSwap = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (fromCoin === toCoin) return setError('Choose two different assets');
    if (numericAmt <= 0) return setError('Enter an amount to swap');
    if (numericAmt > fromBal) return setError(`Insufficient ${fromCoin} balance`);
    setLoading(true);
    try {
      const res = await api.swap({
        fromCoin,
        toCoin,
        fromAmount: numericAmt,
        toAmount: receivedAmt,
      });
      await refreshBalances();
      addNotification({ type: 'swap', coin: toCoin, title: 'Crypto Swap Executed', message: res.message });
      setSuccess(`Swapped ${numericAmt} ${fromCoin} → ${receivedAmt.toFixed(6)} ${toCoin}`);
      setAmount('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Swap failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen pb-24 bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 transition-colors">
      <AtmosphericBackdrop />
      <div className="sticky top-0 z-30 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
          <ArrowLeft size={18} />
        </button>
        <h1 className="font-bold text-lg">Swap Crypto</h1>
      </div>

      <form onSubmit={handleSwap} className="relative z-10 max-w-md mx-auto p-4 space-y-4 mt-2">
        {error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs">
            {error}
          </div>
        )}
        {success && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
            {success}
          </div>
        )}

        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-4 space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
            <span className="shrink-0">From</span>
            <button type="button" onClick={() => setAmount(String(fromBal))} className="text-blue-600 dark:text-blue-400 font-semibold tabular-nums truncate">
              Max: {formatBalanceShort(fromBal)} {fromCoin}
            </button>
          </div>
          <div className="flex items-center gap-2.5 min-w-0">
            <CoinIcon symbol={fromCoin} size={34} />
            <select
              value={fromCoin}
              onChange={(e) => setFromCoin(e.target.value)}
              className="w-24 sm:w-28 shrink-0 px-2.5 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-sm"
            >
              {UNIQUE_CRYPTO_SYMBOLS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <input
              type="number"
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="flex-1 min-w-0 w-full px-3 sm:px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-lg font-bold tabular-nums text-right focus:border-blue-500 focus:outline-none"
              required
            />
          </div>
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => {
              const prev = fromCoin;
              setFromCoin(toCoin);
              setToCoin(prev);
            }}
            className="w-10 h-10 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
            aria-label="Invert swap pair"
          >
            <ArrowLeftRight size={18} className="text-blue-600" />
          </button>
        </div>

        <div className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] p-4 space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
            <span className="shrink-0">To (Estimated)</span>
            <span className="font-mono truncate text-right">
              1 {fromCoin} = {toRate > 0 ? (fromRate / toRate).toFixed(6) : '0'} {toCoin}
            </span>
          </div>
          <div className="flex items-center gap-2.5 min-w-0">
            <CoinIcon symbol={toCoin} size={34} />
            <select
              value={toCoin}
              onChange={(e) => setToCoin(e.target.value)}
              className="w-24 sm:w-28 shrink-0 px-2.5 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-sm"
            >
              {UNIQUE_CRYPTO_SYMBOLS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <div className="flex-1 min-w-0 w-full truncate px-3 sm:px-4 py-3 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-lg font-bold tabular-nums text-right">
              {receivedAmt > 0 ? receivedAmt.toFixed(6) : '0.00'}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-xl"
        >
          {loading ? 'Swapping…' : 'Execute Instant Swap'}
        </button>
      </form>

      <BottomNav />
    </div>
  );
}
