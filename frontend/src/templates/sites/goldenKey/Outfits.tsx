import React from 'react';

/*
 * Flat-lay fashion illustrations. Base fills come from CSS variables
 * (--gk-o1 / --gk-o2 / --gk-o3 / --gk-metal) so each palette re-tints them;
 * white/black alpha gradients on top give silk folds and highlights.
 */

const Shade: React.FC<{ id: string }> = ({ id }) => (
  <defs>
    <linearGradient id={`${id}-silk`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#000" stopOpacity="0.28" />
      <stop offset="0.22" stopColor="#fff" stopOpacity="0.2" />
      <stop offset="0.4" stopColor="#000" stopOpacity="0.08" />
      <stop offset="0.58" stopColor="#fff" stopOpacity="0.26" />
      <stop offset="0.78" stopColor="#000" stopOpacity="0.12" />
      <stop offset="1" stopColor="#000" stopOpacity="0.3" />
    </linearGradient>
    <linearGradient id={`${id}-v`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
      <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
      <stop offset="1" stopColor="#000" stopOpacity="0.22" />
    </linearGradient>
    <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#fff" stopOpacity="0.85" />
      <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
      <stop offset="0.7" stopColor="#000" stopOpacity="0.35" />
      <stop offset="1" stopColor="#fff" stopOpacity="0.4" />
    </linearGradient>
    <radialGradient id={`${id}-pearl`} cx="0.35" cy="0.3" r="0.75">
      <stop offset="0" stopColor="#fff" />
      <stop offset="0.6" stopColor="#ece8e0" />
      <stop offset="1" stopColor="#a9a39a" />
    </radialGradient>
    <filter id={`${id}-sh`} x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="2" dy="4" stdDeviation="3.5" floodColor="#000" floodOpacity="0.18" />
    </filter>
  </defs>
);

/** Fill the shape with the base colour, then overlay one or more shading gradients. */
const Shaded: React.FC<{ d: string; base: string; overlays: string[]; stroke?: boolean }> = ({ d, base, overlays, stroke }) => (
  <>
    <path d={d} fill={base} />
    {overlays.map((o) => (
      <path key={o} d={d} fill={o} />
    ))}
    {stroke && <path d={d} fill="none" stroke="#000" strokeOpacity="0.18" strokeWidth="0.6" />}
  </>
);

const Fold: React.FC<{ d: string; light?: boolean; w?: number }> = ({ d, light, w = 1.4 }) => (
  <path d={d} fill="none" stroke={light ? '#fff' : '#000'} strokeOpacity={light ? 0.28 : 0.2} strokeWidth={w} strokeLinecap="round" />
);

/* ---- pieces ---- */

const Heels: React.FC<{ id: string; x: number; y: number; s?: number }> = ({ id, x, y, s = 1 }) => {
  const shoe =
    'M0 44C0 36 12 32 26 32C40 32 52 24 60 12C64 6 70 2 76 2C79 10 77 18 72 24L75 54H70L65 28C56 36 42 46 22 47C10 48 0 48 0 44Z';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter={`url(#${id}-sh)`}>
      <g transform="translate(14 10)" opacity="0.92">
        <Shaded d={shoe} base="var(--gk-o2)" overlays={[`url(#${id}-v)`]} />
      </g>
      <Shaded d={shoe} base="var(--gk-o2)" overlays={[`url(#${id}-silk)`, `url(#${id}-v)`]} />
      <path d="M8 40C24 40 44 34 58 20" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.2" />
      <path d="M2 45C20 47 44 44 64 30" fill="none" stroke="#000" strokeOpacity="0.35" strokeWidth="1.6" />
    </g>
  );
};

const Earrings: React.FC<{ id: string; x: number; y: number }> = ({ id, x, y }) => (
  <g transform={`translate(${x} ${y})`} filter={`url(#${id}-sh)`}>
    {[0, 26].map((dx) => (
      <g key={dx} transform={`translate(${dx} ${dx ? 8 : 0})`}>
        <circle cx="0" cy="0" r="3.4" fill="var(--gk-metal)" />
        <circle cx="0" cy="0" r="3.4" fill={`url(#${id}-metal)`} />
        <path d="M0 3V16" stroke="var(--gk-metal)" strokeWidth="1.2" />
        <path d="M0 16L-6 26L0 42L6 26Z" fill="var(--gk-metal)" />
        <path d="M0 16L-6 26L0 42L6 26Z" fill={`url(#${id}-metal)`} />
        <path d="M0 16V42M-6 26H6" stroke="#fff" strokeOpacity="0.5" strokeWidth="0.5" />
        <circle cx="0" cy="48" r="5" fill={`url(#${id}-pearl)`} />
      </g>
    ))}
  </g>
);

const Clutch: React.FC<{ id: string; x: number; y: number; base: string }> = ({ id, x, y, base }) => (
  <g transform={`translate(${x} ${y})`} filter={`url(#${id}-sh)`}>
    <path d="M14 8C20 -10 60 -10 66 8" fill="none" stroke="var(--gk-metal)" strokeWidth="1.4" strokeDasharray="2.5 1.5" />
    <Shaded d="M2 10H78Q82 10 82 14V50Q82 56 76 56H4Q-2 56 -2 50V14Q-2 10 2 10Z" base={base} overlays={[`url(#${id}-v)`]} />
    <Shaded d="M-2 14Q-2 10 2 10H78Q82 10 82 14V24L40 40L-2 24Z" base={base} overlays={[`url(#${id}-silk)`]} />
    <path d="M-2 24L40 40L82 24" fill="none" stroke="#000" strokeOpacity="0.28" strokeWidth="1" />
    <rect x="35" y="34" width="10" height="9" rx="2" fill="var(--gk-metal)" />
    <rect x="35" y="34" width="10" height="9" rx="2" fill={`url(#${id}-metal)`} />
  </g>
);

const Oxfords: React.FC<{ id: string; x: number; y: number; s?: number }> = ({ id, x, y, s = 1 }) => {
  const shoe = 'M0 30C0 18 14 14 30 12C40 11 46 4 58 2C70 0 82 2 86 10C90 18 88 30 86 34H2C0 34 0 32 0 30Z';
  const one = (key: string, op: number, tx: number, ty: number) => (
    <g key={key} transform={`translate(${tx} ${ty})`} opacity={op}>
      <Shaded d={shoe} base="var(--gk-o1)" overlays={[`url(#${id}-silk)`, `url(#${id}-v)`]} />
      <path d="M0 31H87" stroke="#000" strokeOpacity="0.55" strokeWidth="3" />
      <path d="M34 12C42 16 50 16 58 8" fill="none" stroke="#fff" strokeOpacity="0.32" strokeWidth="0.9" />
      <path d="M42 9L50 13M46 6L54 10M50 3L57 7" stroke="#fff" strokeOpacity="0.5" strokeWidth="0.8" />
      <path d="M8 22C20 18 30 17 40 17" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="1.2" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter={`url(#${id}-sh)`}>
      {one('b', 0.9, 12, 12)}
      {one('a', 1, 0, 0)}
    </g>
  );
};

const Watch: React.FC<{ id: string; x: number; y: number }> = ({ id, x, y }) => (
  <g transform={`translate(${x} ${y})`} filter={`url(#${id}-sh)`}>
    <path d="M-9 -40H9L7 -14H-7ZM-7 14H7L9 40H-9Z" fill="var(--gk-o1)" />
    <path d="M-9 -40H9L7 -14H-7ZM-7 14H7L9 40H-9Z" fill={`url(#${id}-silk)`} />
    <circle r="17" fill="var(--gk-metal)" />
    <circle r="17" fill={`url(#${id}-metal)`} />
    <circle r="13.5" fill="#f7f4ee" />
    <circle r="13.5" fill="none" stroke="#000" strokeOpacity="0.2" />
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d="M0 -12V-10" stroke="#333" strokeWidth={i % 3 ? 0.6 : 1.2} transform={`rotate(${i * 30})`} />
    ))}
    <path d="M0 0V-9M0 0L6 3" stroke="#222" strokeWidth="1" strokeLinecap="round" />
    <rect x="16" y="-2.5" width="4" height="5" rx="1" fill="var(--gk-metal)" />
  </g>
);

/* ---- slides ---- */

const WomenSlip: React.FC<{ id: string }> = ({ id }) => {
  const dress =
    'M76 62Q100 84 124 62L122 112Q120 128 126 142C136 196 152 244 166 282Q132 296 100 294Q66 296 32 284C46 244 64 196 74 142Q80 128 78 112Z';
  return (
    <>
      <path d="M78 64L88 20M122 64L112 20" stroke="var(--gk-o1)" strokeWidth="1.6" />
      <g filter={`url(#${id}-sh)`}>
        <Shaded d={dress} base="var(--gk-o1)" overlays={[`url(#${id}-silk)`, `url(#${id}-v)`]} />
      </g>
      <Fold d="M80 68Q100 90 120 68" light w={1.6} />
      <Fold d="M82 78Q100 96 118 78" w={1.2} />
      <Fold d="M96 140C92 190 80 240 70 288" light w={2.2} />
      <Fold d="M108 140C114 190 124 240 132 290" light w={1.6} />
      <Fold d="M88 150C80 200 60 246 48 284" w={1.8} />
      <Fold d="M116 150C126 200 140 244 150 284" w={1.4} />
      <Fold d="M102 160C102 210 100 250 100 292" w={1} />
      <path d="M78 130Q100 138 122 130" fill="none" stroke="#000" strokeOpacity="0.25" strokeWidth="1" />
      <Earrings id={id} x={210} y={34} />
      <Clutch id={id} x={196} y={130} base="var(--gk-o3)" />
      <Heels id={id} x={184} y={222} s={1.15} />
    </>
  );
};

const WomenBlouse: React.FC<{ id: string }> = ({ id }) => {
  const blouse =
    'M78 24L100 40L122 24L150 32Q176 46 186 94L170 104Q160 80 152 70L150 128H50L48 70Q40 80 30 104L14 94Q24 46 50 32Z';
  const skirt = 'M58 140H142L170 286Q100 300 30 286Z';
  return (
    <>
      <g filter={`url(#${id}-sh)`}>
        <Shaded d={skirt} base="var(--gk-o2)" overlays={[`url(#${id}-silk)`, `url(#${id}-v)`]} />
      </g>
      {[72, 86, 100, 114, 128].map((x, i) => (
        <Fold key={x} d={`M${x} 146L${100 + (x - 100) * 1.9} 288`} light={i % 2 === 0} w={1.2} />
      ))}
      <rect x="58" y="138" width="84" height="8" fill="var(--gk-o2)" />
      <rect x="58" y="138" width="84" height="8" fill="#000" opacity="0.16" />
      <g filter={`url(#${id}-sh)`}>
        <Shaded d={blouse} base="var(--gk-o3)" overlays={[`url(#${id}-silk)`, `url(#${id}-v)`]} />
      </g>
      <path d="M78 24L100 40L122 24L116 48L100 40L84 48Z" fill="#000" opacity="0.12" />
      <Fold d="M100 42V126" w={1} />
      {[56, 74, 92, 110].map((y) => (
        <circle key={y} cx="100" cy={y} r="1.8" fill="var(--gk-metal)" />
      ))}
      <Fold d="M150 34Q168 50 178 92" light w={1.6} />
      <Fold d="M50 34Q32 50 22 92" w={1.4} />
      <Fold d="M64 60Q70 96 66 126" light w={1.6} />
      <Fold d="M136 60Q130 96 134 126" w={1.2} />
      <Clutch id={id} x={200} y={44} base="var(--gk-o1)" />
      <Earrings id={id} x={222} y={130} />
      <Heels id={id} x={190} y={226} s={1.05} />
    </>
  );
};

const MenSuit: React.FC<{ id: string }> = ({ id }) => {
  const jacket =
    'M70 20L100 34L130 20L162 30Q174 36 176 52L184 176L166 180L160 84L158 196Q100 206 42 196L40 84L34 180L16 176L24 52Q26 36 38 30Z';
  const trousers = 'M206 26H262L270 250H246L234 70L226 250H200Z';
  return (
    <>
      <g filter={`url(#${id}-sh)`}>
        <Shaded d={trousers} base="var(--gk-o1)" overlays={[`url(#${id}-silk)`, `url(#${id}-v)`]} />
      </g>
      <Fold d="M220 32L213 248" light w={1.1} />
      <Fold d="M252 32L258 248" light w={1.1} />
      <path d="M206 34H262" stroke="#000" strokeOpacity="0.3" />
      <g filter={`url(#${id}-sh)`}>
        <Shaded d={jacket} base="var(--gk-o1)" overlays={[`url(#${id}-silk)`, `url(#${id}-v)`]} />
      </g>
      {/* shirt + tie */}
      <path d="M86 28L100 34L114 28L108 120H92Z" fill="#f4f1ea" />
      <path d="M86 28L100 34L114 28L108 120H92Z" fill={`url(#${id}-v)`} />
      <path d="M97 36H103L106 44L104 104L100 112L96 104L94 44Z" fill="var(--gk-o2)" />
      <path d="M97 36H103L106 44L104 104L100 112L96 104L94 44Z" fill={`url(#${id}-silk)`} />
      {/* lapels */}
      <path d="M86 28L70 20L60 46L72 52L66 60L92 128Z" fill="var(--gk-o1)" />
      <path d="M86 28L70 20L60 46L72 52L66 60L92 128Z" fill="#fff" opacity="0.14" />
      <path d="M114 28L130 20L140 46L128 52L134 60L108 128Z" fill="var(--gk-o1)" />
      <path d="M114 28L130 20L140 46L128 52L134 60L108 128Z" fill="#000" opacity="0.12" />
      <path d="M92 128L100 140L108 128" fill="none" stroke="#000" strokeOpacity="0.3" />
      <path d="M100 140V198" stroke="#000" strokeOpacity="0.3" />
      {[148, 170].map((y) => (
        <circle key={y} cx="94" cy={y} r="2.6" fill="var(--gk-metal)" />
      ))}
      <path d="M52 150H80M120 150H148" stroke="#000" strokeOpacity="0.35" strokeWidth="2" />
      <path d="M122 72L142 70" stroke="#000" strokeOpacity="0.3" strokeWidth="1.6" />
      <path d="M124 70L130 64L136 70" fill="#f4f1ea" opacity="0.9" />
      <Fold d="M30 60L24 170" light w={1.4} />
      <Fold d="M170 60L176 170" w={1.4} />
      <Oxfords id={id} x={40} y={232} s={1.05} />
      <Watch id={id} x={162} y={250} />
    </>
  );
};

const MenShirt: React.FC<{ id: string }> = ({ id }) => {
  const shirt = 'M60 36L88 26H112L140 36L160 60L150 200H50L40 60Z';
  return (
    <>
      <g filter={`url(#${id}-sh)`}>
        <Shaded d={shirt} base="var(--gk-o3)" overlays={[`url(#${id}-silk)`, `url(#${id}-v)`]} />
      </g>
      <path d="M88 26L100 46L112 26L118 44L100 54L82 44Z" fill="#fff" opacity="0.35" />
      <path d="M88 26L100 46L112 26" fill="none" stroke="#000" strokeOpacity="0.25" />
      <path d="M100 52V200" stroke="#000" strokeOpacity="0.2" />
      {[70, 96, 122, 148, 174].map((y) => (
        <circle key={y} cx="100" cy={y} r="1.8" fill="#000" opacity="0.3" />
      ))}
      <Fold d="M60 40L56 196" light w={1.6} />
      <Fold d="M140 40L144 196" w={1.4} />
      <Fold d="M60 120H90" w={0.9} />
      {/* bow tie */}
      <g transform="translate(100 46)" filter={`url(#${id}-sh)`}>
        <path d="M0 0L-18 -9Q-22 0 -18 9ZM0 0L18 -9Q22 0 18 9Z" fill="var(--gk-o1)" />
        <path d="M0 0L-18 -9Q-22 0 -18 9ZM0 0L18 -9Q22 0 18 9Z" fill={`url(#${id}-silk)`} />
        <rect x="-4" y="-5" width="8" height="10" rx="2" fill="var(--gk-o1)" />
      </g>
      {/* pocket square */}
      <g transform="translate(196 40)" filter={`url(#${id}-sh)`}>
        <path d="M0 0H56V56H0Z" fill="var(--gk-o2)" />
        <path d="M0 0H56V56H0Z" fill={`url(#${id}-silk)`} />
        <path d="M0 0L56 56" stroke="#fff" strokeOpacity="0.3" />
        <path d="M4 4H52V52H4Z" fill="none" stroke="#fff" strokeOpacity="0.35" strokeDasharray="1.5 1.5" />
      </g>
      <Watch id={id} x={226} y={150} />
      <Oxfords id={id} x={60} y={226} s={1.15} />
    </>
  );
};

export type OutfitKind = 'women-a' | 'women-b' | 'men-a' | 'men-b';

const SLIDES: Record<OutfitKind, React.FC<{ id: string }>> = {
  'women-a': WomenSlip,
  'women-b': WomenBlouse,
  'men-a': MenSuit,
  'men-b': MenShirt,
};

export const Outfit: React.FC<{ kind: OutfitKind; uid: string }> = ({ kind, uid }) => {
  const id = `${uid}-${kind}`;
  const Slide = SLIDES[kind];
  return (
    <svg viewBox="0 0 300 310" className="gk-outfit-svg" aria-hidden="true" focusable="false">
      <Shade id={id} />
      <Slide id={id} />
    </svg>
  );
};
