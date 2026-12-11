import React from 'react';

/** Soft painterly landscape: layered hills, cypresses and mist, coloured by --gk-land-* vars. */
export const Landscape: React.FC<{ uid: string }> = ({ uid }) => (
  <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="gk-landscape" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="var(--gk-land-sky)" />
        <stop offset="1" stopColor="var(--gk-land-haze)" />
      </linearGradient>
      <linearGradient id={`${uid}-mist`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="var(--gk-land-haze)" stopOpacity="0" />
        <stop offset="0.6" stopColor="var(--gk-land-haze)" stopOpacity="0.85" />
        <stop offset="1" stopColor="var(--gk-land-haze)" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${uid}-fade`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="var(--gk-bg)" stopOpacity="1" />
        <stop offset="0.22" stopColor="var(--gk-bg)" stopOpacity="0" />
        <stop offset="0.8" stopColor="var(--gk-bg)" stopOpacity="0" />
        <stop offset="1" stopColor="var(--gk-bg)" stopOpacity="1" />
      </linearGradient>
      <filter id={`${uid}-paint`} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.018 0.05" numOctaves="3" seed="7" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" result="d" />
        <feGaussianBlur in="d" stdDeviation="1.2" />
      </filter>
      <filter id={`${uid}-soft`}>
        <feGaussianBlur stdDeviation="6" />
      </filter>
    </defs>
    <rect width="400" height="300" fill={`url(#${uid}-sky)`} />
    <ellipse cx="290" cy="90" rx="70" ry="40" fill="#fff" opacity="0.35" filter={`url(#${uid}-soft)`} />
    <g filter={`url(#${uid}-paint)`}>
      <path d="M-20 170C40 130 90 120 150 140C210 160 250 110 320 118C360 122 390 140 420 150V300H-20Z" fill="var(--gk-land-1)" />
      <rect x="-20" y="150" width="440" height="40" fill={`url(#${uid}-mist)`} />
      <path d="M-20 200C50 176 110 168 170 186C230 204 290 170 420 186V300H-20Z" fill="var(--gk-land-2)" />
      {[
        [56, 196, 1],
        [70, 192, 1.3],
        [84, 198, 0.9],
        [300, 186, 1.2],
        [314, 190, 0.85],
      ].map(([x, y, s], i) => (
        <path key={i} d={`M${x} ${y}C${x - 6 * s} ${y - 20 * s} ${x - 3 * s} ${y - 50 * s} ${x} ${y - 64 * s}C${x + 3 * s} ${y - 50 * s} ${x + 6 * s} ${y - 20 * s} ${x} ${y}Z`} fill="var(--gk-land-3)" />
      ))}
      <rect x="-20" y="196" width="440" height="34" fill={`url(#${uid}-mist)`} opacity="0.8" />
      <path d="M-20 240C60 222 140 226 210 238C280 250 340 230 420 236V300H-20Z" fill="var(--gk-land-3)" />
      <path d="M-20 268C80 256 180 262 260 270C320 276 380 266 420 268V300H-20Z" fill="var(--gk-land-4)" />
    </g>
    <rect width="400" height="300" fill={`url(#${uid}-fade)`} />
  </svg>
);

/** Wax seal with the couple's initials. */
export const WaxSeal: React.FC<{ uid: string; initials: string }> = ({ uid, initials }) => (
  <svg viewBox="0 0 100 100" className="gk-seal" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id={`${uid}-wax`} cx="0.38" cy="0.32" r="0.8">
        <stop offset="0" stopColor="var(--gk-wax-hi)" />
        <stop offset="0.55" stopColor="var(--gk-wax)" />
        <stop offset="1" stopColor="var(--gk-wax-lo)" />
      </radialGradient>
      <filter id={`${uid}-wsh`} x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="1" dy="2.5" stdDeviation="2.2" floodColor="#000" floodOpacity="0.35" />
      </filter>
    </defs>
    <path
      filter={`url(#${uid}-wsh)`}
      fill={`url(#${uid}-wax)`}
      d="M50 4C60 3 66 9 74 10C84 12 90 20 92 30C95 38 97 44 96 52C95 62 92 70 86 78C80 86 72 92 62 95C54 97 46 97 38 95C28 92 18 87 12 78C6 70 3 61 4 50C4 40 7 30 14 22C20 14 30 6 40 5C44 4 47 4 50 4Z"
    />
    <circle cx="50" cy="50" r="31" fill="none" stroke="#000" strokeOpacity="0.28" strokeWidth="3" />
    <circle cx="50" cy="50" r="31" fill="none" stroke="#fff" strokeOpacity="0.18" strokeWidth="1" transform="translate(-0.8 -0.8)" />
    <circle cx="50" cy="50" r="26" fill="none" stroke="#000" strokeOpacity="0.16" strokeWidth="0.8" strokeDasharray="1 2.4" />
    <text x="50" y="58" textAnchor="middle" className="gk-seal-text">
      {initials}
    </text>
  </svg>
);
