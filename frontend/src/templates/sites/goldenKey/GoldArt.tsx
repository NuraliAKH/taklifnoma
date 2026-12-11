import React from 'react';

/*
 * Cast-gold medallion and key. Every gold layer is a flat gradient fill; the
 * `metal` filter turns its alpha into a height map and lights it (diffuse +
 * specular), so scrolls, beads and leaves read as relief instead of flat shapes.
 */

type Pt = [number, number];
const f = (n: number) => n.toFixed(1);
const line = (pts: Pt[]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('');

/** Spiral from radius r0 to r1 around (cx, cy), starting at angle a0 (deg), sweeping `sweep` deg. */
function spiral(cx: number, cy: number, r0: number, r1: number, a0: number, sweep: number, n = 36): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    const a = ((a0 + sweep * t) * Math.PI) / 180;
    const r = r0 + (r1 - r0) * Math.pow(t, 0.85);
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
}

/** A scroll: a curved stem from `from` (via control points) into a spiral ending in a ball. */
function scroll(from: Pt, c1: Pt, c2: Pt, cx: number, cy: number, r0: number, a0: number, sweep: number) {
  const sp = spiral(cx, cy, r0, r0 * 0.18, a0, sweep);
  const [sx, sy] = sp[0];
  const stem = `M${f(from[0])} ${f(from[1])}C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(sx)} ${f(sy)}`;
  return { stem, coil: line(sp), end: sp[sp.length - 1] };
}

/** Leaf pointing along +x, base at origin. */
const LEAF = 'M0 0C3 -3.6 8 -3.8 12 0C8 3.8 3 3.6 0 0Z';
/** Acanthus-like leaf, base at origin, pointing along -x. */
const ACANTHUS = 'M0 0C-6 -8 -14 -10 -22 -6C-17 -5 -14 -2 -13 1C-17 -1 -22 0 -25 4C-19 3 -15 5 -12 8C-15 8 -18 11 -19 15C-12 11 -5 8 0 6Z';

export const GoldDefs: React.FC<{ uid: string }> = ({ uid }) => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
    <defs>
      {/* antique champagne gold: muted, warm, brown in the shadows */}
      <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#7a5a2a" />
        <stop offset="0.2" stopColor="#a8834a" />
        <stop offset="0.38" stopColor="#d4b688" />
        <stop offset="0.48" stopColor="#efe0b8" />
        <stop offset="0.62" stopColor="#bd9a68" />
        <stop offset="0.82" stopColor="#8c6a35" />
        <stop offset="1" stopColor="#71542a" />
      </linearGradient>
      <linearGradient id={`${uid}-goldv`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e8d5a6" />
        <stop offset="0.3" stopColor="#bd9a68" />
        <stop offset="0.55" stopColor="#8c6a35" />
        <stop offset="0.78" stopColor="#b5935c" />
        <stop offset="1" stopColor="#7a5a2a" />
      </linearGradient>
      <radialGradient id={`${uid}-field`} cx="0.45" cy="0.4" r="0.7">
        <stop offset="0" stopColor="#fbf7ee" />
        <stop offset="0.7" stopColor="#f1e9d8" />
        <stop offset="1" stopColor="#ddd0b6" />
      </radialGradient>
      <radialGradient id={`${uid}-hole`} cx="0.5" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#1a1108" />
        <stop offset="0.7" stopColor="#2a1c0d" />
        <stop offset="1" stopColor="#4d3a1e" />
      </radialGradient>
      <radialGradient id={`${uid}-light`} cx="0.5" cy="0.25" r="0.9">
        <stop offset="0" stopColor="#fdf8ec" />
        <stop offset="0.45" stopColor="#f3e6c6" />
        <stop offset="1" stopColor="#d6bb85" />
      </radialGradient>
      <linearGradient id={`${uid}-sweep`} gradientUnits="userSpaceOnUse" x1="-120" y1="0" x2="-40" y2="60">
        <stop offset="0" stopColor="#f6ead0" stopOpacity="0" />
        <stop offset="0.5" stopColor="#f6ead0" stopOpacity="0.32" />
        <stop offset="1" stopColor="#f6ead0" stopOpacity="0" />
        <animateTransform attributeName="gradientTransform" type="translate" values="0 0; 360 0; 360 0" keyTimes="0; 0.4; 1" dur="4.5s" repeatCount="indefinite" />
      </linearGradient>
      <filter id={`${uid}-metal`} x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="1.2" result="h" />
        <feSpecularLighting in="h" surfaceScale="2.6" specularConstant="0.55" specularExponent="14" lightingColor="#f1e2bf" result="spec">
          <feDistantLight azimuth="235" elevation="45" />
        </feSpecularLighting>
        <feComposite in="spec" in2="SourceAlpha" operator="in" result="specIn" />
        <feDiffuseLighting in="h" surfaceScale="2.6" diffuseConstant="1.05" lightingColor="#f8eddf" result="diff">
          <feDistantLight azimuth="235" elevation="58" />
        </feDiffuseLighting>
        <feComposite in="SourceGraphic" in2="diff" operator="arithmetic" k1="1.12" k2="0" k3="0" k4="0" result="lit" />
        <feComposite in="lit" in2="specIn" operator="arithmetic" k1="0" k2="1" k3="0.42" k4="0" result="shine" />
        <feComposite in="shine" in2="SourceAlpha" operator="in" result="clip" />
        <feDropShadow in="clip" dx="0.3" dy="1.4" stdDeviation="1.5" floodColor="#5a4020" floodOpacity="0.3" />
      </filter>
      <filter id={`${uid}-inset`} x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="2.4" />
      </filter>
    </defs>
  </svg>
);

/* ---------- Medallion (viewBox 200 x 300, keyhole centre at 100,156) ---------- */

const CX = 100;
const CY = 162;

function ellipsePts(rx: number, ry: number, n: number, from = 0, to = 360): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < n; i += 1) {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    out.push([CX + rx * Math.cos(a), CY + ry * Math.sin(a)]);
  }
  return out;
}

const LEFT_SCROLLS = [
  // upper C-scroll
  scroll([40, 118], [30, 106], [16, 104], 20, 92, 9, 120, -300),
  // mid outward curl
  scroll([35, 150], [24, 146], [14, 150], 14, 160, 7, 260, 300),
  // lower S-scroll
  scroll([38, 204], [26, 214], [14, 222], 22, 234, 9, 200, 300),
  // bottom curl towards the shell
  scroll([58, 238], [52, 254], [48, 262], 58, 272, 7, 160, -300),
  // shoulder curl under the bow
  scroll([56, 84], [48, 76], [42, 70], 46, 64, 6, 120, 300),
  // small inner tendrils hugging the frame
  scroll([36, 134], [30, 128], [28, 122], 30, 116, 4, 90, 300),
  scroll([36, 188], [30, 194], [28, 200], 30, 206, 4, 270, -300),
];

/** Pierced band: a chain of open rings between two thin rails, background visible through every link. */
const LINKS = ellipsePts(62.2, 87.6, 44);
const LINK_DOTS = ellipsePts(62.2, 87.6, 44, 360 / 88, 360 + 360 / 88);
const BEADS = ellipsePts(51, 75, 54);

const KEYHOLE = 'M100 148.5a6.5 6.5 0 0 1 3.4 12L106 178H94l2.6 -17.5A6.5 6.5 0 0 1 100 148.5Z';
const RAILS = `M${CX - 66.5} ${CY}a66.5 92 0 1 0 133 0a66.5 92 0 1 0 -133 0Z M${CX - 58} ${CY}a58 83.2 0 1 0 116 0a58 83.2 0 1 0 -116 0Z`;

/** Keyhole geometry in medallion viewBox units (for the unlock timeline). */
export const MEDALLION_GEO = { w: 200, h: 300, cx: CX, cy: CY, fieldW: 110, holeY: 155, slotBottom: 178, bottom: 296 };

export const Medallion: React.FC<{ uid: string; className?: string; sweep?: boolean }> = ({ uid, className, sweep }) => {
  const gold = `url(#${uid}-gold)`;
  const metal = `url(#${uid}-metal)`;
  const half = (
    <>
      {LEFT_SCROLLS.map((s, i) => {
        const fine = i >= 3;
        return (
          <g key={i}>
            <path d={s.stem} fill="none" stroke={gold} strokeWidth={fine ? 2.2 : 3} strokeLinecap="round" />
            <path d={s.coil} fill="none" stroke={gold} strokeWidth={fine ? 1.8 : 2.4} strokeLinecap="round" />
            <circle cx={s.end[0]} cy={s.end[1]} r={fine ? 1.6 : 2.2} fill={gold} />
          </g>
        );
      })}
      <path d={ACANTHUS} transform="translate(36 160) scale(0.8)" fill={gold} />
      <path d={ACANTHUS} transform="translate(38 126) rotate(28) scale(0.52)" fill={gold} />
      <path d={ACANTHUS} transform="translate(38 196) rotate(-30) scale(0.56)" fill={gold} />
      <path d={LEAF} transform="translate(26 106) rotate(-150) scale(0.8)" fill={gold} />
      <path d={LEAF} transform="translate(24 218) rotate(150) scale(0.8)" fill={gold} />
      <circle cx="30" cy="140" r="1.8" fill={gold} />
      <circle cx="30" cy="182" r="1.8" fill={gold} />
    </>
  );
  const bowHalf = (
    <>
      {/* soft ribbon loop with a see-through eye */}
      <path
        fillRule="evenodd"
        fill={gold}
        d="M100 59C92 46 80 35 67 37C55 39 52 53 60 61C68 68 86 66 100 61Z M95 57C87 50 77 45 69 47C63 49 64 56 70 58C78 60 88 59 95 57Z"
      />
      <path d="M97 58C89 52 80 49 72 50" fill="none" stroke="#6a4e25" strokeOpacity="0.35" strokeWidth="0.8" />
      {/* long tail, gently waving, with a swallow-tail end */}
      <path
        fill={gold}
        d="M97 63C91 69 84 73 80 80C76 87 79 94 75 101C73 105 70 108 66 112L74 110L77 117C79 111 81 106 83 100C86 92 84 86 88 80C91 75 96 71 101 66Z"
      />
      <path d="M94 67C88 73 83 79 82 86" fill="none" stroke="#6a4e25" strokeOpacity="0.3" strokeWidth="0.7" />
    </>
  );
  const band = (
    <>
      <path fillRule="evenodd" d={RAILS} fill="none" stroke={gold} strokeWidth="1.5" />
      {LINKS.map(([x, y], i) => (
        <circle key={i} cx={f(x)} cy={f(y)} r="3.1" fill="none" stroke={gold} strokeWidth="1.3" />
      ))}
      {LINK_DOTS.map(([x, y], i) => (
        <circle key={`d${i}`} cx={f(x)} cy={f(y)} r="0.9" fill={gold} />
      ))}
    </>
  );
  return (
    <svg viewBox="0 0 200 300" className={className} aria-hidden="true" focusable="false">
      {/* openwork scrolls around the frame */}
      <g filter={metal}>
        {half}
        <g transform="matrix(-1 0 0 1 200 0)">{half}</g>
        {/* bottom shell + drop */}
        <path
          fillRule="evenodd"
          d="M100 246C86 250 76 262 80 272C88 270 94 268 100 276C106 268 112 270 120 272C124 262 114 250 100 246Z M100 253C92 256 87 262 88 267C93 266 97 266 100 270C103 266 107 266 112 267C113 262 108 256 100 253Z"
          fill={gold}
        />
        <path d="M100 276C95 282 94 288 100 296C106 288 105 282 100 276Z" fill={gold} />
        <circle cx="100" cy="280" r="2" fill={gold} />
      </g>

      {/* pierced frame band */}
      <g filter={metal}>{band}</g>

      {/* ivory field */}
      <ellipse cx={CX} cy={CY} rx="55" ry="80" fill={`url(#${uid}-field)`} />
      <ellipse cx={CX} cy={CY} rx="55" ry="80" fill="none" stroke="#6a4e2a" strokeOpacity="0.32" strokeWidth="4" filter={`url(#${uid}-inset)`} />
      <ellipse cx={CX} cy={CY} rx="55.6" ry="80.6" fill="none" stroke={gold} strokeWidth="1.6" filter={metal} />
      <ellipse cx={CX} cy={CY} rx="45" ry="68" fill="none" stroke="#a8834a" strokeOpacity="0.5" strokeWidth="0.5" />
      <ellipse cx={CX} cy={CY} rx="43" ry="66" fill="none" stroke="#a8834a" strokeOpacity="0.32" strokeWidth="0.35" strokeDasharray="0.6 2.2" />

      {/* beaded inner ring + escutcheon */}
      <g filter={metal}>
        {BEADS.map(([x, y], i) => (
          <circle key={i} cx={f(x)} cy={f(y)} r="1.5" fill={gold} />
        ))}
        <path
          fillRule="evenodd"
          fill={gold}
          d="M100 128C108 134 118 138 118 150C118 158 112 162 112 166C112 172 118 176 116 186C114 194 106 196 100 202C94 196 86 194 84 186C82 176 88 172 88 166C88 162 82 158 82 150C82 138 92 134 100 128Z M100 135C106 140 112 143 112 151C112 157 106 160 106 166C106 172 111 176 110 184C108 190 104 192 100 196C96 192 92 190 90 184C89 176 94 172 94 166C94 160 88 157 88 151C88 143 94 140 100 135Z"
        />
        <path
          fill={gold}
          d="M100 140C104 143 108 146 108 151C108 156 104 158 104 162V180C104 184 102 186 100 188C98 186 96 184 96 180V162C96 158 92 156 92 151C92 146 96 143 100 140Z"
        />
        <circle cx="100" cy="124" r="2.6" fill={gold} />
        <circle cx="100" cy="206" r="2.6" fill={gold} />
      </g>
      {/* keyhole */}
      <g>
        <path d={KEYHOLE} fill={`url(#${uid}-hole)`} />
        <path d={KEYHOLE} fill={`url(#${uid}-light)`} opacity="0" data-gk="keylight" />
        <path d="M95.2 151.4a6.5 6.5 0 0 1 9.6 0" fill="none" stroke="#2a1c0d" strokeOpacity="0.5" strokeWidth="1" />
      </g>

      {/* slow specular sweep + the click glint, both over the frame band */}
      <path d={RAILS} fillRule="evenodd" fill={`url(#${uid}-sweep)`} style={{ mixBlendMode: 'screen' }} opacity={sweep ? 1 : 0} />
      <path d={RAILS} fillRule="evenodd" fill="#efe0b8" opacity="0" data-gk="glint" style={{ mixBlendMode: 'screen' }} />

      {/* ribbon bow in front */}
      <g filter={metal}>
        {bowHalf}
        <g transform="matrix(-1 0 0 1 200 0)">{bowHalf}</g>
        <path d="M93 55C93 50 96 48 100 48C104 48 107 50 107 55C107 62 104 66 100 66C96 66 93 62 93 55Z" fill={gold} />
        <path d="M96 52C97 58 97 61 98 64M104 52C103 58 103 61 102 64" stroke="#6a4e25" strokeOpacity="0.4" strokeWidth="0.6" fill="none" />
      </g>
    </svg>
  );
};

/* ---------- Key (viewBox 300 x 90, tip at 294,45) — bow and shaft are separate layers ---------- */

/** Key landmarks in its own viewBox: tip, collar (where the bow meets the shaft) and the bit. */
export const KEY_GEO = { tipX: 294, collarX: 86 };

const PETALS = [0, 60, 120, 180, 240, 300];

export const KeyBow: React.FC<{ uid: string; className?: string }> = ({ uid, className }) => {
  const gold = `url(#${uid}-gold)`;
  return (
    <svg viewBox="0 0 300 90" className={className} aria-hidden="true" focusable="false">
      <g filter={`url(#${uid}-metal)`} transform="translate(42 45) scale(1.16) translate(-42 -45)">
        {/* outer ring */}
        <path fillRule="evenodd" fill={gold} d="M8 45a34 34 0 1 0 68 0a34 34 0 1 0 -68 0Z M12.6 45a29.4 29.4 0 1 0 58.8 0a29.4 29.4 0 1 0 -58.8 0Z" />
        {/* filigree rosette: six open petals */}
        {PETALS.map((a) => (
          <ellipse key={a} cx="42" cy="45" rx="12.5" ry="6.2" transform={`rotate(${a} 42 45) translate(13.5 0)`} fill="none" stroke={gold} strokeWidth="2.6" />
        ))}
        {PETALS.map((a) => (
          <circle key={`s${a}`} cx={f(42 + 25 * Math.cos(((a + 30) * Math.PI) / 180))} cy={f(45 + 25 * Math.sin(((a + 30) * Math.PI) / 180))} r="2.2" fill={gold} />
        ))}
        <circle cx="42" cy="45" r="5.6" fill={gold} />
        {Array.from({ length: 18 }, (_, i) => {
          const a = (i / 18) * Math.PI * 2;
          return <circle key={i} cx={f(42 + 37 * Math.cos(a))} cy={f(45 + 37 * Math.sin(a))} r="2.1" fill={gold} />;
        })}
        {/* finial */}
        <path d="M6 45C3 40 0 39 -3 40C-1 42 0 44 0 45C0 46 -1 48 -3 50C0 51 3 50 6 45Z" fill={gold} />
        {/* shoulder scrolls into the collar */}
        <path d="M72 32C78 26 86 28 86 34C86 38 82 39 80 36" fill="none" stroke={gold} strokeWidth="3" strokeLinecap="round" />
        <path d="M72 58C78 64 86 62 86 56C86 52 82 51 80 54" fill="none" stroke={gold} strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  );
};

export const KeyShaft: React.FC<{ uid: string; className?: string }> = ({ uid, className }) => {
  const gold = `url(#${uid}-goldv)`;
  return (
    <svg viewBox="0 0 300 90" className={className} aria-hidden="true" focusable="false">
      <g filter={`url(#${uid}-metal)`}>
        {/* collar + baluster */}
        <rect x="86" y="31" width="7" height="28" rx="2.8" fill={gold} />
        <rect x="95" y="35" width="5" height="20" rx="2" fill={gold} />
        <ellipse cx="111" cy="45" rx="10.5" ry="11" fill={gold} />
        <rect x="122" y="36" width="5" height="18" rx="2" fill={gold} />
        {/* shaft */}
        <path d="M126 38.2L287 39.2Q294 39.4 294 45Q294 50.6 287 50.8L126 51.8Z" fill={gold} />
        <ellipse cx="200" cy="45" rx="4" ry="8.2" fill={gold} />
        <rect x="226" y="37.5" width="4.5" height="15" rx="1.8" fill={gold} />
        {/* bit */}
        <path d="M236 49V80H247V69H255V84H266V71H274V80H286V49Z" fill={gold} />
        <path d="M242 57H280" stroke="#5a4020" strokeOpacity="0.35" strokeWidth="1" />
      </g>
    </svg>
  );
};
