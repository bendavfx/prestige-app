import React from 'react';

export function BrandLogo({
  light = false,
  className = '',
  showWordmark = true,
}: {
  light?: boolean;
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <div className={`inline-flex items-center gap-2.5 shrink-0 whitespace-nowrap ${className}`}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect
          width="36"
          height="36"
          rx="9"
          fill={light ? '#FFFFFF' : '#0F172A'}
        />
        <path
          d="M11 25V11H19.5C22.5376 11 25 13.4624 25 16.5C25 19.5376 22.5376 22 19.5 22H14.5V25H11Z"
          fill={light ? '#0F172A' : '#FFFFFF'}
        />
        <circle cx="19.2" cy="16.5" r="2.2" fill="#2563EB" />
      </svg>
      {showWordmark && (
        <span
          className={`font-display font-bold tracking-tight text-base sm:text-lg whitespace-nowrap ${
            light ? 'text-white' : 'text-slate-900 dark:text-white'
          }`}
        >
          Prestige Global Finance
        </span>
      )}
    </div>
  );
}

export function CoinIcon({ symbol, size = 36 }: { symbol: string; size?: number }) {
  const upper = (symbol || 'BTC').toUpperCase();
  const gradId = `sol-grad-${upper}`;

  switch (upper) {
    case 'BTC':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className="shrink-0 rounded-full shadow-sm" role="img" aria-label="Bitcoin">
          <circle cx="16" cy="16" r="16" fill="#F7931A" />
          <path
            fill="#FFFFFF"
            d="M22.5 13.8c.3-2.1-1.3-3.2-3.5-4l.7-2.8-1.7-.4-.7 2.7c-.4-.1-.9-.2-1.4-.3l.7-2.8-1.7-.4-.7 2.8c-.4-.1-.7-.2-1.1-.3l-2.4-.6-.5 1.8s1.3.3 1.2.3c.7.2.8.6.8 1l-.8 3.2c0 0 .1 0 .2.1h-.2l-1.1 4.5c-.1.2-.3.5-.8.4 0 0-1.2-.3-1.2-.3l-.9 2 2.2.6c.4.1.8.2 1.2.3l-.7 2.9 1.7.4.7-2.8c.5.1.9.2 1.4.3l-.7 2.8 1.7.4.7-2.9c2.9.5 5.1.3 6-2.3.7-2.1 0-3.3-1.5-4.1 1.1-.3 1.9-1 2.1-2.5zm-3.8 5.3c-.5 2.1-4.1 1-5.2.7l.9-3.7c1.1.3 4.8.8 4.3 3zm.5-5.3c-.5 1.9-3.4.9-4.4.7l.8-3.4c1 .2 4.1.7 3.6 2.7z"
          />
        </svg>
      );

    case 'ETH':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className="shrink-0 rounded-full shadow-sm" role="img" aria-label="Ethereum">
          <circle cx="16" cy="16" r="16" fill="#627EEA" />
          <polygon fill="#FFFFFF" fillOpacity="0.6" points="16.5,4 16.5,12.87 24,16.22" />
          <polygon fill="#FFFFFF" points="16.5,4 9,16.22 16.5,12.87" />
          <polygon fill="#FFFFFF" fillOpacity="0.6" points="16.5,21.97 16.5,28 24,17.62" />
          <polygon fill="#FFFFFF" points="16.5,28 16.5,21.97 9,17.62" />
          <polygon fill="#FFFFFF" fillOpacity="0.2" points="16.5,20.57 24,16.22 16.5,12.87" />
          <polygon fill="#FFFFFF" fillOpacity="0.6" points="9,16.22 16.5,20.57 16.5,12.87" />
        </svg>
      );

    case 'USDT':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className="shrink-0 rounded-full shadow-sm" role="img" aria-label="Tether">
          <circle cx="16" cy="16" r="16" fill="#26A17B" />
          <path
            fill="#FFFFFF"
            d="M17.9 17.1v-.002c-.11.008-.677.042-1.94.042-1.01 0-1.72-.03-1.97-.042v.003c-3.88-.17-6.78-.846-6.78-1.65 0-.806 2.9-1.48 6.78-1.655v2.64c.254.018.983.06 1.988.06 1.208 0 1.81-.05 1.92-.06v-2.64c3.87.173 6.76.849 6.76 1.653 0 .805-2.89 1.48-6.76 1.652zm0-3.57V11.17h5.41V7.6H8.69v3.57h5.41v2.36C9.7 13.73 6.4 14.6 6.4 15.65c0 1.05 3.3 1.92 7.7 2.12v7.6h3.8v-7.6c4.39-.2 7.68-1.07 7.68-2.12 0-1.05-3.29-1.92-7.68-2.12z"
          />
        </svg>
      );

    case 'BNB':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className="shrink-0 rounded-full shadow-sm" role="img" aria-label="BNB">
          <circle cx="16" cy="16" r="16" fill="#F3BA2F" />
          <path
            fill="#FFFFFF"
            d="M12.116 14.404L16 10.52l3.886 3.886 2.26-2.26L16 6l-6.144 6.144 2.26 2.26zM6 16l2.26-2.26L10.52 16l-2.26 2.26L6 16zm6.116 1.596L16 21.48l3.886-3.886 2.26 2.259L16 26l-6.144-6.144-.003-.003 2.263-2.257zM21.48 16l2.26-2.26L26 16l-2.26 2.26L21.48 16zm-3.188-.002h.002L16 13.706 14.294 15.4l-.196.197-.404.403-.002.002.002.002L16 18.294l2.294-2.292.002-.002-.004-.002z"
          />
        </svg>
      );

    case 'XRP':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className="shrink-0 rounded-full shadow-sm" role="img" aria-label="XRP">
          <circle cx="16" cy="16" r="16" fill="#23292F" />
          <path
            fill="#FFFFFF"
            d="M23.07 8h2.66l-5.58 5.53a5.88 5.88 0 0 1-8.3 0L6.27 8h2.66l4.24 4.2a4.02 4.02 0 0 0 5.66 0L23.07 8zM8.93 24H6.27l5.58-5.53a5.88 5.88 0 0 1 8.3 0L25.73 24h-2.66l-4.24-4.2a4.02 4.02 0 0 0-5.66 0L8.93 24z"
          />
        </svg>
      );

    case 'SOL':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className="shrink-0 rounded-full shadow-sm" role="img" aria-label="Solana">
          <defs>
            <linearGradient id={gradId} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#00FFA3" />
              <stop offset="50%" stopColor="#03E1FF" />
              <stop offset="100%" stopColor="#DC1FFF" />
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="16" fill="#0F172A" />
          <path
            fill={`url(#${gradId})`}
            d="M9.9 20.55a.67.67 0 0 1 .47-.2h13.86c.3 0 .45.36.24.57l-2.74 2.74a.67.67 0 0 1-.47.2H7.4a.33.33 0 0 1-.24-.57l2.74-2.74zm0-12.1a.67.67 0 0 1 .47-.2h13.86c.3 0 .45.36.24.57l-2.74 2.74a.67.67 0 0 1-.47.2H7.4a.33.33 0 0 1-.24-.57l2.74-2.74zm12.23 6.02a.67.67 0 0 0-.47-.2H7.8a.33.33 0 0 0-.24.57l2.74 2.74c.13.13.3.2.47.2h13.86c.3 0 .45-.36.24-.57l-2.74-2.74z"
          />
        </svg>
      );

    case 'TRX':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className="shrink-0 rounded-full shadow-sm" role="img" aria-label="TRON">
          <circle cx="16" cy="16" r="16" fill="#EB0029" />
          <path
            fill="#FFFFFF"
            d="M23.54 11.44L8.68 7.52a.4.4 0 0 0-.48.54l6.3 16.58a.4.4 0 0 0 .71.08l9.3-11.2a.4.4 0 0 0-.08-.6l-.89-1.48zm-1.92.76l-3.9 2.34-6.33-5.2 10.23 2.86zm-5.17 3.1l-1.58 6.53-4.61-12.13 6.19 5.6zm.83 1.07l4.66-2.8-5.43 6.55.77-3.75z"
          />
        </svg>
      );

    case 'USDC':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className="shrink-0 rounded-full shadow-sm" role="img" aria-label="USD Coin">
          <circle cx="16" cy="16" r="16" fill="#2775CA" />
          <path
            fill="#FFFFFF"
            d="M16 5.5A10.5 10.5 0 1 0 26.5 16 10.51 10.51 0 0 0 16 5.5zm0 19.38A8.88 8.88 0 1 1 24.88 16 8.89 8.89 0 0 1 16 24.88z"
            fillOpacity="0.25"
          />
          <path
            fill="#FFFFFF"
            d="M12.7 7.65a.6.6 0 0 0-.77-.36 9.3 9.3 0 0 0 0 17.42.6.6 0 0 0 .77-.36l.28-.85a.6.6 0 0 0-.37-.76 7.5 7.5 0 0 1 0-13.48.6.6 0 0 0 .37-.76l-.28-.85zm6.6 0l-.28.85a.6.6 0 0 0 .37.76 7.5 7.5 0 0 1 0 13.48.6.6 0 0 0-.37.76l.28.85a.6.6 0 0 0 .77.36 9.3 9.3 0 0 0 0-17.42.6.6 0 0 0-.77.36zM16.72 19.72V21h-1.44v-1.26c-1.36-.22-2.27-.96-2.36-2.16h1.54c.08.6.56 1.01 1.46 1.01.9 0 1.38-.36 1.38-.92 0-.52-.38-.82-1.56-1.08-1.6-.34-2.58-.92-2.58-2.26 0-1.12.86-1.92 2.12-2.14V11h1.44v1.2c1.22.22 2.04.96 2.12 2.04h-1.5c-.08-.54-.52-.88-1.26-.88-.82 0-1.28.34-1.28.84 0 .5.4.78 1.5 1.02 1.7.38 2.64.96 2.64 2.32 0 1.2-.88 1.98-2.24 2.18z"
          />
        </svg>
      );

    case 'POL':
    case 'MATIC':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className="shrink-0 rounded-full shadow-sm" role="img" aria-label="Polygon">
          <circle cx="16" cy="16" r="16" fill="#8247E5" />
          <path
            fill="#FFFFFF"
            d="M21.09 12.64a.82.82 0 0 0-.82 0l-1.91 1.11-1.29.74-1.91 1.11a.82.82 0 0 1-.82 0l-1.5-.87a.82.82 0 0 1-.41-.71v-1.73a.82.82 0 0 1 .41-.71l1.5-.86a.82.82 0 0 1 .82 0l1.5.86a.82.82 0 0 1 .41.71v1.11l1.29-.75v-1.11a.82.82 0 0 0-.41-.71l-2.79-1.62a.82.82 0 0 0-.82 0L9.97 10.6a.82.82 0 0 0-.41.71v3.23a.82.82 0 0 0 .41.71l2.79 1.62a.82.82 0 0 0 .82 0l1.91-1.1 1.29-.75 1.91-1.1a.82.82 0 0 1 .82 0l1.5.86a.82.82 0 0 1 .41.71v1.73a.82.82 0 0 1-.41.71l-1.5.87a.82.82 0 0 1-.82 0l-1.5-.87a.82.82 0 0 1-.41-.71v-1.1l-1.29.74v1.11a.82.82 0 0 0 .41.71l2.79 1.62a.82.82 0 0 0 .82 0l2.79-1.62a.82.82 0 0 0 .41-.71v-3.23a.82.82 0 0 0-.41-.71l-2.79-1.62z"
          />
        </svg>
      );

    case 'TON':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className="shrink-0 rounded-full shadow-sm" role="img" aria-label="Toncoin">
          <circle cx="16" cy="16" r="16" fill="#0098EA" />
          <path
            fill="#FFFFFF"
            d="M21.95 9.6H10.05c-2.18 0-3.57 2.36-2.46 4.26l7.32 12.57a1.26 1.26 0 0 0 2.18 0l7.32-12.57c1.11-1.9-.28-4.26-2.46-4.26zm-6.85 12.63l-1.54-2.97-4.08-7.3c-.33-.59.09-1.31.77-1.31h4.85v11.58zm7.42-10.27l-4.08 7.3-1.54 2.97V10.65h4.85c.68 0 1.1.72.77 1.31z"
          />
        </svg>
      );

    case 'DOGE':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className="shrink-0 rounded-full shadow-sm" role="img" aria-label="Dogecoin">
          <circle cx="16" cy="16" r="16" fill="#C2A633" />
          <path
            fill="#FFFFFF"
            d="M11 8.5h5.2c4.4 0 7.5 3.1 7.5 7.5s-3.1 7.5-7.5 7.5H11v-6.2H9v-2.6h2V8.5zm2.9 2.6v3.6h2.8v2.6h-2.8v3.6h2.2c2.7 0 4.5-1.9 4.5-4.9s-1.8-4.9-4.5-4.9h-2.2z"
          />
        </svg>
      );

    case 'XLM':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className="shrink-0 rounded-full shadow-sm" role="img" aria-label="Stellar">
          <circle cx="16" cy="16" r="16" fill="#0F172A" />
          <path
            fill="#FFFFFF"
            d="M24.2 9.4l-2.4 1.22-11.9 6.06a5.4 5.4 0 0 1 7.26-5.76l1.82-.93a7.2 7.2 0 0 0-11 6.72l-1.48.75v1.88l1.94-.99a7.2 7.2 0 0 0 .56 1.24l-2.5 1.27v1.88l3.56-1.81 12.14-6.18 2.4-1.22V9.4zm0 4.12l-12.56 6.4a5.4 5.4 0 0 0 9.48-3.04l1.64-.84a7.2 7.2 0 0 1-12.3 5.26l-1.66.85a9 9 0 0 0 15.4-6.64v-2z"
          />
        </svg>
      );

    default:
      return (
        <span
          style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}
          className="rounded-full bg-slate-700 text-white inline-flex items-center justify-center font-bold shrink-0 shadow-sm select-none"
          aria-label={upper}
        >
          {upper.slice(0, 3)}
        </span>
      );
  }
}

export function FlagIcon({ currency, size = 36 }: { currency: string; size?: number }) {
  const upper = (currency || 'USD').toUpperCase();
  const clipId = `flag-clip-${upper}-${size}`;

  const renderFlagGraphic = () => {
    switch (upper) {
      case 'USD':
        return (
          <>
            <rect width="32" height="32" fill="#FFFFFF" />
            <rect y="0" width="32" height="2.46" fill="#B22234" />
            <rect y="4.92" width="32" height="2.46" fill="#B22234" />
            <rect y="9.84" width="32" height="2.46" fill="#B22234" />
            <rect y="14.76" width="32" height="2.46" fill="#B22234" />
            <rect y="19.68" width="32" height="2.46" fill="#B22234" />
            <rect y="24.6" width="32" height="2.46" fill="#B22234" />
            <rect y="29.52" width="32" height="2.48" fill="#B22234" />
            <rect width="16" height="17.22" fill="#3C3B6E" />
            <g fill="#FFFFFF">
              <circle cx="3.5" cy="3.5" r="0.9" />
              <circle cx="8" cy="3.5" r="0.9" />
              <circle cx="12.5" cy="3.5" r="0.9" />
              <circle cx="5.75" cy="6.8" r="0.9" />
              <circle cx="10.25" cy="6.8" r="0.9" />
              <circle cx="3.5" cy="10.2" r="0.9" />
              <circle cx="8" cy="10.2" r="0.9" />
              <circle cx="12.5" cy="10.2" r="0.9" />
              <circle cx="5.75" cy="13.5" r="0.9" />
              <circle cx="10.25" cy="13.5" r="0.9" />
            </g>
          </>
        );
      case 'GBP':
        return (
          <>
            <rect width="32" height="32" fill="#012169" />
            <path d="M0 0L32 32M32 0L0 32" stroke="#FFFFFF" strokeWidth="5.5" />
            <path d="M0 0L32 32M32 0L0 32" stroke="#C8102E" strokeWidth="3" />
            <path d="M16 0V32M0 16H32" stroke="#FFFFFF" strokeWidth="8.5" />
            <path d="M16 0V32M0 16H32" stroke="#C8102E" strokeWidth="5" />
          </>
        );
      case 'EUR':
        return (
          <>
            <rect width="32" height="32" fill="#003399" />
            <g fill="#FFCC00">
              <circle cx="16" cy="6" r="1.3" />
              <circle cx="21" cy="7.3" r="1.3" />
              <circle cx="24.7" cy="11" r="1.3" />
              <circle cx="26" cy="16" r="1.3" />
              <circle cx="24.7" cy="21" r="1.3" />
              <circle cx="21" cy="24.7" r="1.3" />
              <circle cx="16" cy="26" r="1.3" />
              <circle cx="11" cy="24.7" r="1.3" />
              <circle cx="7.3" cy="21" r="1.3" />
              <circle cx="6" cy="16" r="1.3" />
              <circle cx="7.3" cy="11" r="1.3" />
              <circle cx="11" cy="7.3" r="1.3" />
            </g>
          </>
        );
      case 'CAD':
        return (
          <>
            <rect width="32" height="32" fill="#FFFFFF" />
            <rect x="0" width="8" height="32" fill="#D80621" />
            <rect x="24" width="8" height="32" fill="#D80621" />
            <path
              fill="#D80621"
              d="M16 7l1.5 3.6 2.8-.9-.8 3.2 2.7-.4-1 2.2 2 .8-3.8 2.2.5 1.8-2.9-.4v3.4h-2v-3.4l-2.9.4.5-1.8-3.8-2.2 2-.8-1-2.2 2.7.4-.8-3.2 2.8.9z"
            />
          </>
        );
      case 'CHF':
        return (
          <>
            <rect width="32" height="32" fill="#D52B1E" />
            <rect x="13" y="6.5" width="6" height="19" fill="#FFFFFF" />
            <rect x="6.5" y="13" width="19" height="6" fill="#FFFFFF" />
          </>
        );
      case 'JPY':
        return (
          <>
            <rect width="32" height="32" fill="#FFFFFF" />
            <circle cx="16" cy="16" r="7.5" fill="#BC002D" />
          </>
        );
      case 'CNY':
        return (
          <>
            <rect width="32" height="32" fill="#DE2910" />
            <polygon fill="#FFDE00" points="8.5,5.5 9.6,9 13.2,9 10.3,11.1 11.4,14.5 8.5,12.4 5.6,14.5 6.7,11.1 3.8,9 7.4,9" />
            <circle cx="15.5" cy="5.5" r="1.1" fill="#FFDE00" />
            <circle cx="17.5" cy="8.5" r="1.1" fill="#FFDE00" />
            <circle cx="17.5" cy="12" r="1.1" fill="#FFDE00" />
            <circle cx="15.5" cy="14.5" r="1.1" fill="#FFDE00" />
          </>
        );
      case 'AED':
        return (
          <>
            <rect width="32" height="10.7" fill="#00732F" />
            <rect y="10.7" width="32" height="10.6" fill="#FFFFFF" />
            <rect y="21.3" width="32" height="10.7" fill="#000000" />
            <rect width="9.5" height="32" fill="#FF0000" />
          </>
        );
      case 'KWD':
        return (
          <>
            <rect width="32" height="10.7" fill="#007A3D" />
            <rect y="10.7" width="32" height="10.6" fill="#FFFFFF" />
            <rect y="21.3" width="32" height="10.7" fill="#CE1126" />
            <polygon points="0,0 10.5,10.7 10.5,21.3 0,32" fill="#000000" />
          </>
        );
      case 'IRR':
        return (
          <>
            <rect width="32" height="10.7" fill="#239F40" />
            <rect y="10.7" width="32" height="10.6" fill="#FFFFFF" />
            <rect y="21.3" width="32" height="10.7" fill="#DA0000" />
            <circle cx="16" cy="16" r="2.6" fill="none" stroke="#DA0000" strokeWidth="1.4" />
          </>
        );
      case 'PKR':
        return (
          <>
            <rect width="32" height="32" fill="#01411C" />
            <rect width="8.5" height="32" fill="#FFFFFF" />
            <circle cx="20.5" cy="16" r="6" fill="#FFFFFF" />
            <circle cx="22.2" cy="14.6" r="5.1" fill="#01411C" />
            <polygon fill="#FFFFFF" points="23.5,11 24.3,13.2 26.5,13.2 24.7,14.5 25.4,16.7 23.5,15.3 21.6,16.7 22.3,14.5 20.5,13.2 22.7,13.2" />
          </>
        );
      case 'AUD':
        return (
          <>
            <rect width="32" height="32" fill="#00008B" />
            <rect width="16" height="16" fill="#012169" />
            <path d="M0 0L16 16M16 0L0 16" stroke="#FFFFFF" strokeWidth="2.5" />
            <path d="M8 0V16M0 8H16" stroke="#FFFFFF" strokeWidth="4.2" />
            <path d="M8 0V16M0 8H16" stroke="#C8102E" strokeWidth="2.4" />
            <circle cx="8" cy="23.5" r="2.2" fill="#FFFFFF" />
            <circle cx="24" cy="9" r="1.4" fill="#FFFFFF" />
            <circle cx="26.5" cy="15.5" r="1.4" fill="#FFFFFF" />
            <circle cx="21" cy="18" r="1.4" fill="#FFFFFF" />
            <circle cx="24" cy="24.5" r="1.4" fill="#FFFFFF" />
          </>
        );
      default:
        return (
          <>
            <rect width="32" height="32" fill="#334155" />
            <text x="16" y="20" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="sans-serif">
              {upper.slice(0, 2)}
            </text>
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className="shrink-0 rounded-full border border-slate-200 dark:border-slate-700 shadow-xs"
      role="img"
      aria-label={upper}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="16" cy="16" r="16" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>{renderFlagGraphic()}</g>
    </svg>
  );
}

export function PaymentBrandMark({
  brand,
  className = '',
}: {
  brand: 'mastercard' | 'visa' | 'paypal' | 'cashapp' | 'coinbase' | 'robinhood' | 'metamask' | 'binance';
  className?: string;
}) {
  if (brand === 'mastercard') {
    return (
      <svg viewBox="0 0 48 30" className={className || 'h-8 w-auto'} aria-label="Mastercard">
        <circle cx="18" cy="15" r="12" fill="#EB001B" />
        <circle cx="30" cy="15" r="12" fill="#F79E1B" fillOpacity="0.9" />
      </svg>
    );
  }
  if (brand === 'visa') {
    return (
      <span className={`font-display font-extrabold italic tracking-wider text-white ${className}`}>
        VISA
      </span>
    );
  }
  if (brand === 'paypal') {
    return (
      <span className={`inline-flex items-center gap-1.5 font-display font-bold text-[#003087] dark:text-blue-400 ${className}`}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M7.5 19H4.8a.6.6 0 0 1-.6-.7L6.3 5.2a.8.8 0 0 1 .8-.7h5.7c2.7 0 4.4 1.3 4 3.8-.4 2.8-2.4 4.3-5.2 4.3H9.3L8.2 18.4a.7.7 0 0 1-.7.6z" fill="#003087" />
          <path d="M10.2 21H7.7a.5.5 0 0 1-.5-.6l1.7-10.7a.7.7 0 0 1 .7-.6h4.9c2.3 0 3.7 1.1 3.4 3.3-.4 2.4-2 3.7-4.5 3.7h-2l-.9 4.3a.6.6 0 0 1-.6.6z" fill="#0079C1" fillOpacity="0.9" />
        </svg>
        <span className="text-sm tracking-tight">PayPal</span>
      </span>
    );
  }
  if (brand === 'cashapp') {
    return (
      <span className={`inline-flex items-center gap-1.5 font-display font-bold text-slate-900 dark:text-white ${className}`}>
        <span className="w-5 h-5 rounded-md bg-[#00D632] text-white inline-flex items-center justify-center text-xs font-extrabold">
          $
        </span>
        <span className="text-sm tracking-tight">Cash App</span>
      </span>
    );
  }
  if (brand === 'coinbase') {
    return (
      <span className={`inline-flex items-center gap-1.5 font-display font-bold text-[#0052FF] dark:text-blue-400 ${className}`}>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#0052FF" />
          <path d="M12 16.2a4.2 4.2 0 1 1 3.7-6.1h3.4a7.5 7.5 0 1 0 0 3.8h-3.4a4.2 4.2 0 0 1-3.7 2.3z" fill="#FFFFFF" />
        </svg>
        <span className="text-sm tracking-tight">Coinbase</span>
      </span>
    );
  }
  if (brand === 'binance') {
    return (
      <span className={`inline-flex items-center gap-1.5 font-display font-bold text-slate-900 dark:text-white ${className}`}>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#F3BA2F" d="M12 3l2.6 2.6-4.6 4.6-2.6-2.6L12 3zm5.2 5.2L19.8 10.8 12 18.6l-7.8-7.8 2.6-2.6 5.2 5.2 5.2-5.2zM4.2 12l2 2-2 2-2-2 2-2zm15.6 0l2 2-2 2-2-2 2-2zM12 18.4l2.6-2.6 2.6 2.6-5.2 5.2-5.2-5.2 2.6-2.6 2.6 2.6z" />
        </svg>
        <span className="text-sm tracking-tight">Binance</span>
      </span>
    );
  }
  if (brand === 'metamask') {
    return (
      <span className={`inline-flex items-center gap-1.5 font-display font-bold text-slate-900 dark:text-white ${className}`}>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <polygon points="20,4 13.5,8.8 14.8,6" fill="#E17726" />
          <polygon points="4,4 10.4,8.9 9.2,6" fill="#E27625" />
          <polygon points="17.6,16.4 15.8,19.2 19.6,20.2 20.7,16.5" fill="#E27625" />
          <polygon points="3.3,16.5 4.4,20.2 8.2,19.2 6.4,16.4" fill="#E27625" />
          <polygon points="8,11 6.9,12.6 10.7,12.8 10.6,8.7" fill="#E27625" />
          <polygon points="16,11 13.3,8.6 13.2,12.8 17,12.6" fill="#E27625" />
          <polygon points="8.2,19.2 10.5,18.1 8.5,16.5" fill="#D5BFB2" />
          <polygon points="15.8,19.2 15.5,16.5 13.5,18.1" fill="#D5BFB2" />
        </svg>
        <span className="text-sm tracking-tight">MetaMask</span>
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center gap-1.5 font-display font-bold text-slate-900 dark:text-white ${className}`}>
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#00C805" d="M18.5 3C13.8 3.6 9.6 7.4 6.2 14.5l3.1 1.4c1.3-2.6 2.8-4.5 4.5-5.7L10 21h2.4l2.1-6.2c2.8-1.9 4.5-6.2 4-11.8z" />
      </svg>
      <span className="text-sm tracking-tight">Robinhood</span>
    </span>
  );
}

export function QrCodeSvg({ value, size = 192 }: { value: string; size?: number }) {
  const grid = 21;
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const isFinder = (r: number, c: number) => {
    const inCorner = (rr: number, cc: number) => rr < 7 && cc < 7;
    if (inCorner(r, c) || inCorner(r, grid - 1 - c) || inCorner(grid - 1 - r, c)) {
      const lr = r < 7 ? r : grid - 1 - r;
      const lc = c < 7 ? c : grid - 1 - c;
      if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
      if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
      return false;
    }
    return null;
  };

  const cells: Array<{ r: number; c: number }> = [];
  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      const f = isFinder(r, c);
      if (f === true) {
        cells.push({ r, c });
      } else if (f === null) {
        const seed = (hash ^ (r * 31 + c * 17)) >>> 0;
        if ((seed % 7) < 3) cells.push({ r, c });
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${grid} ${grid}`}
      className="bg-white p-2 rounded-xl"
      role="img"
      aria-label="Deposit QR Code"
    >
      <rect width={grid} height={grid} fill="#FFFFFF" />
      {cells.map((cell) => (
        <rect
          key={`${cell.r}-${cell.c}`}
          x={cell.c}
          y={cell.r}
          width="0.92"
          height="0.92"
          fill="#0F172A"
        />
      ))}
    </svg>
  );
}
