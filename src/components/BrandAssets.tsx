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
          d="M18 7.5L26.5 11.2V17.4C26.5 22.8 22.9 27.1 18 28.8C13.1 27.1 9.5 22.8 9.5 17.4V11.2L18 7.5Z"
          stroke={light ? '#0F172A' : '#FFFFFF'}
          strokeWidth="2.1"
          fill="none"
        />
        <path
          d="M14.2 15.2C14.2 13.7 15.6 12.8 18 12.8C20.2 12.8 21.6 13.6 21.8 14.9H19.4C19.2 14.4 18.7 14.2 18 14.2C17 14.2 16.5 14.5 16.5 15.1C16.5 15.7 17.1 16 18.6 16.3C20.9 16.8 22.1 17.6 22.1 19.3C22.1 21 20.6 22 18 22C15.5 22 14 21 13.8 19.5H16.2C16.4 20.2 17.1 20.5 18 20.5C19.1 20.5 19.7 20.1 19.7 19.5C19.7 18.8 19.1 18.5 17.6 18.2C15.4 17.7 14.2 16.9 14.2 15.2Z"
          fill="#2563EB"
        />
      </svg>
      {showWordmark && (
        <span
          className={`font-display font-bold tracking-tight text-sm sm:text-base whitespace-nowrap truncate max-w-[200px] sm:max-w-none ${
            light ? 'text-white' : 'text-slate-900 dark:text-white'
          }`}
        >
          Security Finance Bank of New York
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

export type RealisticIconName =
  | 'p2p'
  | 'send'
  | 'receive'
  | 'bank'
  | 'crypto_wallet'
  | 'buy_crypto'
  | 'swap_crypto'
  | 'swap_cash'
  | 'card'
  | 'vault'
  | 'loan'
  | 'invest'
  | 'statement'
  | 'support'
  | 'check_deposit'
  | 'gift_card';

export function RealisticActionIcon({
  name,
  size = 32,
  className = '',
}: {
  name: RealisticIconName;
  size?: number;
  className?: string;
}) {
  const uid = React.useId().replace(/:/g, '');

  switch (name) {
    case 'p2p':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id={`p2p-a-${uid}`} x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1E3A8A" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
            <linearGradient id={`p2p-b-${uid}`} x1="12" y1="6" x2="32" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="32" height="32" rx="9" fill={`url(#p2p-a-${uid})`} />
          <circle cx="13" cy="14" r="4" fill="#E2E8F0" />
          <path d="M6.8 25.5c0-3.2 2.8-5.3 6.2-5.3s6.2 2.1 6.2 5.3" fill="#CBD5E1" />
          <circle cx="24" cy="12.5" r="3.4" fill={`url(#p2p-b-${uid})`} />
          <path d="M19.2 22.8c.5-2.4 2.5-3.8 4.8-3.8 2.6 0 4.6 1.6 4.8 4.2" fill="#60A5FA" />
          <path d="M18 28l4.5-2.8-1.1 2h6.8v1.8h-6.8l1.1 1.8L18 28z" fill="#34D399" />
        </svg>
      );

    case 'send':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id={`snd-bg-${uid}`} x1="4" y1="2" x2="32" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
            <linearGradient id={`snd-ar-${uid}`} x1="10" y1="24" x2="27" y2="9" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="100%" stopColor="#FFFFFF" />
            </linearGradient>
          </defs>
          <rect x="3" y="4" width="30" height="28" rx="8" fill={`url(#snd-bg-${uid})`} />
          <rect x="3" y="4" width="30" height="7" rx="4" fill="#3B82F6" fillOpacity="0.35" />
          <path d="M11 25L24.5 11.5M24.5 11.5H15.5M24.5 11.5V20.5" stroke={`url(#snd-ar-${uid})`} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="11" cy="25" r="2.2" fill="#34D399" />
        </svg>
      );

    case 'receive':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id={`rcv-bg-${uid}`} x1="3" y1="3" x2="33" y2="33" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="100%" stopColor="#064E3B" />
            </linearGradient>
          </defs>
          <rect x="3" y="4" width="30" height="28" rx="8" fill={`url(#rcv-bg-${uid})`} />
          <path d="M7 22h22v6a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4v-6z" fill="#047857" />
          <path d="M18 9v13M18 22l-5-5M18 22l5-5" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="11" y="25.5" width="14" height="2.4" rx="1.2" fill="#A7F3D0" />
        </svg>
      );

    case 'bank':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id={`bnk-roof-${uid}`} x1="4" y1="5" x2="32" y2="15" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
            <linearGradient id={`bnk-col-${uid}`} x1="0" y1="14" x2="0" y2="27" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F1F5F9" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
          </defs>
          <path d="M18 4L32 12.5H4L18 4Z" fill={`url(#bnk-roof-${uid})`} />
          <circle cx="18" cy="9.2" r="1.8" fill="#FBBF24" />
          <rect x="5" y="12.5" width="26" height="2.5" rx="1" fill="#475569" />
          <rect x="7.5" y="15" width="3.5" height="11.5" fill={`url(#bnk-col-${uid})`} />
          <rect x="13.5" y="15" width="3.5" height="11.5" fill={`url(#bnk-col-${uid})`} />
          <rect x="19" y="15" width="3.5" height="11.5" fill={`url(#bnk-col-${uid})`} />
          <rect x="25" y="15" width="3.5" height="11.5" fill={`url(#bnk-col-${uid})`} />
          <rect x="4" y="26.5" width="28" height="3" rx="1" fill="#1E293B" />
          <rect x="2.5" y="29.5" width="31" height="2.5" rx="1" fill="#0F172A" />
        </svg>
      );

    case 'crypto_wallet':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id={`wlt-body-${uid}`} x1="3" y1="9" x2="31" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
            <linearGradient id={`wlt-coin-${uid}`} x1="16" y1="4" x2="26" y2="14" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <circle cx="22" cy="10" r="6" fill={`url(#wlt-coin-${uid})`} />
          <rect x="4" y="10" width="26" height="20" rx="4.5" fill={`url(#wlt-body-${uid})`} />
          <rect x="4" y="10" width="26" height="4.5" rx="2.5" fill="#334155" />
          <rect x="21" y="17" width="11" height="7" rx="2.5" fill="#2563EB" />
          <circle cx="25" cy="20.5" r="1.6" fill="#FFFFFF" />
        </svg>
      );

    case 'buy_crypto':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id={`buy-c-${uid}`} x1="5" y1="5" x2="27" y2="27" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <circle cx="16.5" cy="18" r="12" fill={`url(#buy-c-${uid})`} />
          <circle cx="16.5" cy="18" r="9.2" fill="#FBBF24" fillOpacity="0.35" stroke="#FEF3C7" strokeWidth="1" />
          <path d="M16.5 12v12M13.5 14.8c0-1.1 1.2-1.8 3-1.8s3 .7 3 1.9c0 1.3-1.5 1.7-3 2-1.6.4-3 .9-3 2.2 0 1.2 1.3 1.9 3 1.9s3-.7 3-1.9" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
          <circle cx="27" cy="25.5" r="6.2" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.5" />
          <path d="M27 22.8v5.4M24.3 25.5h5.4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'swap_crypto':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
          <circle cx="13" cy="13" r="8.5" fill="#F7931A" />
          <text x="13" y="16.5" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800">₿</text>
          <circle cx="23" cy="23" r="8.5" fill="#627EEA" stroke="#FFFFFF" strokeWidth="1.5" />
          <polygon points="23,17.2 26.8,23 23,25.2 19.2,23" fill="#FFFFFF" />
          <path d="M23.5 8.5h5v5" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12.5 27.5h-5v-5" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'swap_cash':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
          <circle cx="13" cy="14" r="8.5" fill="#059669" />
          <text x="13" y="17.5" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800">$</text>
          <circle cx="23" cy="22" r="8.5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x="23" y="25.5" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="800">€</text>
          <path d="M22 7.5h6v5.5" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14 28.5H8V23" stroke="#1D4ED8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'card':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id={`crd-bg-${uid}`} x1="3" y1="7" x2="33" y2="29" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="60%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>
          <rect x="3" y="7.5" width="30" height="21" rx="4" fill={`url(#crd-bg-${uid})`} />
          <rect x="6.5" y="13" width="6.5" height="5" rx="1.2" fill="#FBBF24" />
          <rect x="6.5" y="21.5" width="10" height="2" rx="1" fill="#94A3B8" />
          <circle cx="25" cy="22.5" r="2.6" fill="#EF4444" />
          <circle cx="28" cy="22.5" r="2.6" fill="#F59E0B" fillOpacity="0.9" />
        </svg>
      );

    case 'vault':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id={`vlt-bg-${uid}`} x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect x="4" y="5" width="28" height="26" rx="5" fill={`url(#vlt-bg-${uid})`} />
          <rect x="7" y="8" width="22" height="20" rx="3" fill="#1E293B" stroke="#64748B" strokeWidth="1" />
          <circle cx="18" cy="18" r="6" fill="#CBD5E1" />
          <circle cx="18" cy="18" r="2.5" fill="#0F172A" />
          <path d="M18 12v3M18 21v3M12 18h3M21 18h3" stroke="#0F172A" strokeWidth="1.4" strokeLinecap="round" />
          <rect x="27" y="13.5" width="2.2" height="9" rx="1" fill="#FBBF24" />
        </svg>
      );

    case 'loan':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
          <rect x="3" y="8.5" width="26" height="16" rx="3.5" fill="#065F46" />
          <rect x="5.5" y="11" width="21" height="11" rx="2" stroke="#6EE7B7" strokeWidth="1" fill="#047857" />
          <circle cx="16" cy="16.5" r="3.4" fill="#A7F3D0" />
          <text x="16" y="19" textAnchor="middle" fill="#064E3B" fontSize="8" fontWeight="800">$</text>
          <circle cx="27" cy="24" r="6" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.4" />
          <path d="M24.8 24l1.5 1.5 3-3" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'invest':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id={`inv-bg-${uid}`} x1="3" y1="4" x2="33" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
          </defs>
          <rect x="3" y="4" width="30" height="28" rx="7" fill={`url(#inv-bg-${uid})`} />
          <rect x="8.5" y="21" width="3.8" height="6" rx="1" fill="#38BDF8" />
          <rect x="14.5" y="17" width="3.8" height="10" rx="1" fill="#60A5FA" />
          <rect x="20.5" y="13" width="3.8" height="14" rx="1" fill="#34D399" />
          <path d="M8.5 17.5L15 13l5 2.5 7.5-7M27.5 8.5h-4.5M27.5 8.5V13" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'statement':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
          <rect x="6" y="4" width="22" height="28" rx="3.5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
          <rect x="6" y="4" width="22" height="7" rx="3" fill="#1E293B" />
          <rect x="9.5" y="14.5" width="15" height="2" rx="1" fill="#64748B" />
          <rect x="9.5" y="19" width="11" height="2" rx="1" fill="#94A3B8" />
          <rect x="9.5" y="23.5" width="13" height="2" rx="1" fill="#94A3B8" />
          <circle cx="27" cy="26" r="5.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.4" />
          <path d="M25 26l1.4 1.4 2.8-2.8" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'support':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id={`sup-bg-${uid}`} x1="3" y1="3" x2="33" y2="33" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <circle cx="18" cy="18" r="15.5" fill={`url(#sup-bg-${uid})`} />
          <path d="M10.5 18.5v-1a7.5 7.5 0 0 1 15 0v1" stroke="#E2E8F0" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="8" y="17.5" width="4.2" height="7" rx="2" fill="#38BDF8" />
          <rect x="23.8" y="17.5" width="4.2" height="7" rx="2" fill="#38BDF8" />
          <path d="M25 24.5c0 2.2-1.8 3.5-5 3.5h-2" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="14.5" y="26.5" width="4.5" height="2.6" rx="1.3" fill="#34D399" />
          <circle cx="26.5" cy="9.5" r="3.2" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.2" />
        </svg>
      );

    case 'check_deposit':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
          <rect x="3" y="8" width="30" height="20" rx="3.5" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="1.4" />
          <rect x="3" y="8" width="30" height="5" rx="2.5" fill="#0F172A" />
          <rect x="6.5" y="16" width="14" height="2" rx="1" fill="#475569" />
          <rect x="6.5" y="20" width="9" height="2" rx="1" fill="#94A3B8" />
          <rect x="23" y="16" width="7" height="5" rx="1" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1" />
          <rect x="6.5" y="24" width="22" height="1.5" rx="0.7" fill="#64748B" />
        </svg>
      );

    case 'gift_card':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id={`gft-bg-${uid}`} x1="3" y1="8" x2="33" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="100%" stopColor="#0F766E" />
            </linearGradient>
          </defs>
          <rect x="3" y="8" width="30" height="20" rx="4" fill={`url(#gft-bg-${uid})`} />
          <rect x="15.5" y="8" width="5" height="20" fill="#FBBF24" />
          <rect x="3" y="15.5" width="30" height="4.5" fill="#FBBF24" />
          <circle cx="18" cy="17.8" r="2.8" fill="#FEF3C7" />
        </svg>
      );
  }
}

export function AtmosphericBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      <div className="absolute -top-36 left-1/2 -translate-x-1/2 w-[900px] h-[440px] rounded-full bg-blue-500/10 dark:bg-blue-600/20 blur-3xl" />
      <div className="absolute top-1/3 -right-32 w-[420px] h-[420px] rounded-full bg-indigo-400/10 dark:bg-indigo-600/12 blur-3xl" />
      <div className="absolute bottom-0 -left-24 w-[380px] h-[380px] rounded-full bg-sky-400/10 dark:bg-blue-900/15 blur-3xl" />
    </div>
  );
}

export function SapphireWavePattern({ className = 'opacity-55' }: { className?: string }) {
  const uid = React.useId().replace(/:/g, '');
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 640 320"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
    >
      <defs>
        <radialGradient id={`sap-glow-${uid}`} cx="15%" cy="15%" r="60%">
          <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`sap-w1-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2563EB" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0.05" />
        </linearGradient>
        <linearGradient id={`sap-w2-${uid}`} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#1E3A8A" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <rect width="640" height="320" fill={`url(#sap-glow-${uid})`} />
      <path d="M 280 320 C 330 220 430 165 640 140 L 640 320 Z" fill={`url(#sap-w1-${uid})`} />
      <path d="M 350 320 C 420 245 510 210 640 195 L 640 320 Z" fill={`url(#sap-w2-${uid})`} />
      <path
        d="M 0 190 C 120 155 210 220 340 175 C 455 135 535 65 640 45 L 640 0 L 0 0 Z"
        fill={`url(#sap-w2-${uid})`}
        opacity="0.45"
      />
    </svg>
  );
}

export function RealisticEmvChip({ platinum = false }: { platinum?: boolean }) {
  const uid = React.useId().replace(/:/g, '');
  return (
    <svg width="46" height="34" viewBox="0 0 46 34" fill="none" className="shrink-0 drop-shadow-sm" aria-hidden="true">
      <defs>
        <linearGradient id={`chip-${uid}`} x1="0" y1="0" x2="46" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={platinum ? '#F8FAFC' : '#FDE68A'} />
          <stop offset="45%" stopColor={platinum ? '#CBD5E1' : '#F59E0B'} />
          <stop offset="100%" stopColor={platinum ? '#94A3B8' : '#B45309'} />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="45" height="33" rx="6" fill={`url(#chip-${uid})`} stroke={platinum ? '#E2E8F0' : '#FEF3C7'} strokeOpacity="0.65" />
      <path
        d="M15 0.5V11M15 23V33.5M31 0.5V11M31 23V33.5M0.5 11.5H15M31 11.5H45.5M0.5 22.5H15M31 22.5H45.5M15 11.5H31V22.5H15V11.5Z"
        stroke={platinum ? '#475569' : '#78350F'}
        strokeOpacity="0.48"
        strokeWidth="1.2"
      />
      <rect x="19" y="14" width="8" height="6" rx="1.5" stroke={platinum ? '#475569' : '#78350F'} strokeOpacity="0.48" strokeWidth="1" />
    </svg>
  );
}

export function ContactlessWaves({ className = 'text-white/75' }: { className?: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M8.5 15.5a5 5 0 0 0 0-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 18a8.5 8.5 0 0 0 0-12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M15.5 20.5a12 12 0 0 0 0-17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function AgentAvatar({ size = 38 }: { size?: number }) {
  const uid = React.useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" className="shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={`ag-${uid}`} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1C3D8F" />
          <stop offset="100%" stopColor="#09122E" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="19.5" fill={`url(#ag-${uid})`} stroke="#60A5FA" strokeOpacity="0.35" />
      <circle cx="20" cy="15.5" r="5.5" fill="#E2E8F0" />
      <path d="M10.5 31c1.2-5 5-7.5 9.5-7.5s8.3 2.5 9.5 7.5" fill="#93C5FD" />
      <path d="M11 16.5v-1.2a9 9 0 0 1 18 0v1.2" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
      <rect x="8.8" y="15.2" width="3.2" height="5.5" rx="1.6" fill="#38BDF8" />
      <rect x="28" y="15.2" width="3.2" height="5.5" rx="1.6" fill="#38BDF8" />
    </svg>
  );
}

const FEMALE_FIRST_NAMES = new Set([
  'margaret', 'jennifer', 'linda', 'elizabeth', 'sarah', 'sofia', 'valentina',
  'yuki', 'chiara', 'emma', 'greta', 'fatima', 'elena', 'maria', 'anna',
  'sophia', 'olivia', 'emily', 'chloe', 'claire', 'victoria', 'rachel',
  'hannah', 'laura', 'grace', 'amara', 'nadia', 'aisha', 'zainab', 'meera',
]);

const MALE_FIRST_NAMES = new Set([
  'james', 'robert', 'michael', 'william', 'david', 'miguel', 'mateo',
  'hiroshi', 'wei', 'giuseppe', 'lukas', 'hans', 'ahmed', 'arthur', 'carlos',
  'john', 'daniel', 'alexander', 'benjamin', 'charles', 'edward', 'thomas',
  'christopher', 'matthew', 'anthony', 'joshua', 'samuel', 'oliver', 'liam',
  'noah', 'ethan', 'omar', 'ibrahim', 'ali', 'yusuf', 'marcus', 'richard',
]);

export function inferGenderFromName(name?: string): 'male' | 'female' | 'neutral' {
  if (!name) return 'neutral';
  const first = name.trim().split(/[\s·]+/)[0]?.toLowerCase() || '';
  if (FEMALE_FIRST_NAMES.has(first)) return 'female';
  if (MALE_FIRST_NAMES.has(first)) return 'male';
  return 'neutral';
}

export function resolveAvatarGender(gender?: string, name?: string): 'male' | 'female' | 'neutral' {
  const g = (gender || '').trim().toLowerCase();
  if (g === 'male' || g === 'm') return 'male';
  if (g === 'female' || g === 'f') return 'female';
  if (g === 'other' || g === 'prefer not to say') {
    const inferred = inferGenderFromName(name);
    return inferred !== 'neutral' ? inferred : 'neutral';
  }
  return inferGenderFromName(name);
}

export function UserAvatar({
  gender,
  name,
  size = 40,
  rounded = 'full',
  className = '',
}: {
  gender?: string;
  name?: string;
  size?: number;
  rounded?: 'full' | 'xl' | '2xl';
  className?: string;
}) {
  const uid = React.useId().replace(/:/g, '');
  const resolved = resolveAvatarGender(gender, name);
  const radiusClass =
    rounded === '2xl' ? 'rounded-2xl' : rounded === 'xl' ? 'rounded-xl' : 'rounded-full';
  const label =
    resolved === 'male'
      ? `${name || 'Account'} male contact profile`
      : resolved === 'female'
      ? `${name || 'Account'} female contact profile`
      : `${name || 'Account'} contact profile`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={`shrink-0 ${radiusClass} shadow-sm ${className}`}
      role="img"
      aria-label={label}
    >
      <defs>
        <radialGradient id={`ua-bg-${uid}`} cx="30%" cy="22%" r="78%">
          <stop offset="0%" stopColor="#2A55BA" />
          <stop offset="55%" stopColor="#122863" />
          <stop offset="100%" stopColor="#08112B" />
        </radialGradient>
        <linearGradient id={`ua-skin-${uid}`} x1="16" y1="10" x2="32" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F3F7FF" />
          <stop offset="100%" stopColor="#CBD8EE" />
        </linearGradient>
        <linearGradient id={`ua-suit-${uid}`} x1="10" y1="30" x2="38" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B6CD8" />
          <stop offset="100%" stopColor="#162E6E" />
        </linearGradient>
        <clipPath id={`ua-clip-${uid}`}>
          <rect
            x="0"
            y="0"
            width="48"
            height="48"
            rx={rounded === '2xl' ? '12' : rounded === 'xl' ? '10' : '24'}
          />
        </clipPath>
      </defs>

      <g clipPath={`url(#ua-clip-${uid})`}>
        <rect width="48" height="48" fill={`url(#ua-bg-${uid})`} />
        <circle cx="24" cy="24" r="22" stroke="#93C5FD" strokeOpacity="0.22" strokeWidth="1" />

        {resolved === 'male' && (
          <>
            {/* Tailored Male Suit Shoulders & Collar */}
            <path
              d="M7 48C8.2 38.6 15.2 33.4 24 33.4C32.8 33.4 39.8 38.6 41 48H7Z"
              fill={`url(#ua-suit-${uid})`}
            />
            {/* Shirt Collar V */}
            <path d="M19.2 33.6L24 41.2L28.8 33.6L24 32.8L19.2 33.6Z" fill="#EFF6FF" />
            {/* Suit Lapels */}
            <path d="M16.5 34.8L22.6 44.5L19.4 48H15.2L16.5 34.8Z" fill="#0F204F" fillOpacity="0.55" />
            <path d="M31.5 34.8L25.4 44.5L28.6 48H32.8L31.5 34.8Z" fill="#0F204F" fillOpacity="0.55" />
            {/* Tie */}
            <path d="M23 36.2H25L25.6 43.2L24 45.4L22.4 43.2L23 36.2Z" fill="#60A5FA" />
            {/* Neck */}
            <path d="M20.8 28.5H27.2V34.2C27.2 35.6 25.8 36.6 24 36.6C22.2 36.6 20.8 35.6 20.8 34.2V28.5Z" fill="#DCE6F7" />
            {/* Male Face & Jawline */}
            <path
              d="M16.6 18.2C16.6 13.4 19.9 10.4 24 10.4C28.1 10.4 31.4 13.4 31.4 18.2V21.5C31.4 26.2 28 29.8 24 29.8C20 29.8 16.6 26.2 16.6 21.5V18.2Z"
              fill={`url(#ua-skin-${uid})`}
            />
            {/* Ears */}
            <ellipse cx="16.2" cy="20.6" rx="1.2" ry="2.2" fill="#DCE6F7" />
            <ellipse cx="31.8" cy="20.6" rx="1.2" ry="2.2" fill="#DCE6F7" />
            {/* Male Cropped Hair */}
            <path
              d="M16.2 18.4C15.9 13.8 18.9 9.2 24.3 9.2C29.4 9.2 32.1 13.1 31.8 18.4C31.1 15.6 29.4 14.3 26.8 14.1C24.4 13.9 21.4 14.7 19.5 14.5C17.8 14.3 16.7 16.1 16.2 18.4Z"
              fill="#0E1C42"
            />
            {/* Subtle Brow & Feature Shading */}
            <path d="M19.8 19.8H22M26 19.8H28.2" stroke="#1E3A8A" strokeOpacity="0.45" strokeWidth="1.15" strokeLinecap="round" />
            <path d="M21.8 25.2C22.6 26 25.4 26 26.2 25.2" stroke="#1E3A8A" strokeOpacity="0.35" strokeWidth="1.1" strokeLinecap="round" />
          </>
        )}

        {resolved === 'female' && (
          <>
            {/* Back Layer Hair */}
            <path
              d="M14.5 22C14.5 13.8 18.5 9.2 24 9.2C29.5 9.2 33.5 13.8 33.5 22V31.5C33.5 32.8 31.8 34 30.2 33.5H17.8C16.2 34 14.5 32.8 14.5 31.5V22Z"
              fill="#0D1A3E"
            />
            {/* Tailored Blazer Shoulders */}
            <path
              d="M8 48C9.2 39 15.6 33.8 24 33.8C32.4 33.8 38.8 39 40 48H8Z"
              fill={`url(#ua-suit-${uid})`}
            />
            {/* Blouse Scoop Neckline */}
            <path d="M19 34C20.5 38.5 22.2 40.4 24 40.4C25.8 40.4 27.5 38.5 29 34L24 33.2L19 34Z" fill="#EFF6FF" />
            {/* Neck */}
            <path d="M21.2 28.4H26.8V34C26.8 35.3 25.5 36.2 24 36.2C22.5 36.2 21.2 35.3 21.2 34V28.4Z" fill="#DCE6F7" />
            {/* Female Face Contour */}
            <path
              d="M17.2 18.5C17.2 13.8 20.1 11 24 11C27.9 11 30.8 13.8 30.8 18.5V21.2C30.8 25.8 27.7 29.4 24 29.4C20.3 29.4 17.2 25.8 17.2 21.2V18.5Z"
              fill={`url(#ua-skin-${uid})`}
            />
            {/* Parted Front Hair */}
            <path
              d="M16.5 19.2C16.8 13.5 20 10.2 24.4 10.2C28.8 10.2 31.4 13.8 31.5 19.2C30.2 15.8 27.8 14 25.2 13.5C22.4 14.5 19.4 15.8 16.5 19.2Z"
              fill="#112250"
            />
            <path d="M20 20H22M26 20H28" stroke="#1E3A8A" strokeOpacity="0.45" strokeWidth="1.1" strokeLinecap="round" />
            <path d="M22.2 25.1C23 25.8 25 25.8 25.8 25.1" stroke="#1E3A8A" strokeOpacity="0.35" strokeWidth="1.1" strokeLinecap="round" />
          </>
        )}

        {resolved === 'neutral' && (
          <>
            <path
              d="M8 48C9.2 38.8 15.8 33.6 24 33.6C32.2 33.6 38.8 38.8 40 48H8Z"
              fill={`url(#ua-suit-${uid})`}
            />
            <path d="M19.5 33.8L24 40.5L28.5 33.8H19.5Z" fill="#EFF6FF" />
            <circle cx="24" cy="20" r="7.8" fill={`url(#ua-skin-${uid})`} />
          </>
        )}
      </g>
    </svg>
  );
}


