import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { KEY_GEO as K, KeyBow, KeyShaft, MEDALLION_GEO as M, Medallion } from './GoldArt';

/*
 * Unlock cover. All geometry is derived from the measured hero oval, so the
 * medallion's inner field sits exactly where the hero photo is and the final
 * match-cut has no jump. One WAAPI timeline (every layer shares DURATION), so
 * document.getAnimations() can pause/seek the whole sequence.
 */

const DURATION = 3200;
/** Hero oval width / medallion inner-field width: how far the camera pushes in at the end. */
const PUSH = 1.7;
/** Key length in medallion viewBox units. */
const KEY_UNITS = 218;
/** Tip of the key inside the key viewBox (300 x 90). */
const TIP = { x: K.tipX / 300, y: 0.5 };
/** Shaft length from collar to tip, key viewBox units. */
const SHAFT = K.tipX - K.collarX;
/** Final pose: tilt, how deep the shaft goes in (key units) and how much the visible shaft is foreshortened. */
const TILT = -50;
const DEPTH = 62;
const FORESHORTEN = 0.56;

interface Geo {
  unit: number;
  medLeft: number;
  medTop: number;
  ox: number;
  oy: number;
  ow: number;
  oh: number;
  keyW: number;
  keyLeft: number;
  keyTop: number;
  hintTop: number;
  /** Vertical offset that centres the resting composition; animated back to 0 before the match-cut. */
  shift: number;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);
const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const easeSine = (p: number) => -(Math.cos(Math.PI * p) - 1) / 2;
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));

export interface CoverProps {
  uid: string;
  label: string;
  hint: string;
  skipLabel: string;
  unlockLabel: string;
  date?: string;
  photo: string;
  ovalRef: React.RefObject<HTMLElement | null>;
  framed: boolean;
  interactive: boolean;
  calm: boolean;
  reduced: boolean;
  /** Fired synchronously on tap (inside the user gesture, so music may start). */
  onStart: () => void;
  /** Fired when the cover should unmount. `animated` = the full sequence played. */
  onDone: (animated: boolean) => void;
}

export const Cover: React.FC<CoverProps> = ({
  uid,
  label,
  hint,
  skipLabel,
  unlockLabel,
  date,
  photo,
  ovalRef,
  framed,
  interactive,
  calm,
  reduced,
  onStart,
  onDone,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const uiRef = useRef<HTMLDivElement>(null);
  const medRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const keyRef = useRef<HTMLDivElement>(null);
  const shaftClipRef = useRef<HTMLDivElement>(null);
  const shaftRef = useRef<HTMLDivElement>(null);
  const bowRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bloomRef = useRef<HTMLDivElement>(null);
  const raysRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const anims = useRef<Animation[]>([]);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [busy, setBusy] = useState(false);

  const measure = useCallback(() => {
    const root = rootRef.current;
    const oval = ovalRef.current;
    if (!root || !oval) return;
    const r = root.getBoundingClientRect();
    const o = oval.getBoundingClientRect();
    if (!o.width || !r.width) return;
    const ow = o.width;
    const oh = o.height;
    const ox = o.left - r.left + ow / 2;
    const oy = o.top - r.top + oh / 2;
    const unit = ow / PUSH / M.fieldW;
    const medLeft = ox - M.cx * unit;
    const medTop = oy - M.cy * unit;
    const keyW = Math.min(KEY_UNITS * unit, r.width * 0.9);
    const keyLeft = ox - keyW * (144 / 300);
    const keyTop = medTop + (M.h + 2) * unit;
    const hintTop = keyTop + keyW * 0.3 + 14;
    // centre label..hint slightly above the optical centre of the visible screen
    const vh = Math.min(r.height, window.innerHeight || r.height);
    const top = medTop + 30 * unit - 34;
    const bottom = hintTop + 52;
    let shift = vh * 0.47 - (top + bottom) / 2;
    shift = Math.min(shift, vh - 64 - bottom);
    shift = Math.max(shift, 12 - top);
    setGeo({ unit, medLeft, medTop, ox, oy, ow, oh, keyW, keyLeft, keyTop, hintTop, shift });
  }, [ovalRef]);

  useLayoutEffect(() => {
    measure();
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (!busy) measure();
    });
    ro.observe(root);
    if (ovalRef.current) ro.observe(ovalRef.current);
    return () => ro.disconnect();
  }, [measure, busy, ovalRef]);

  useEffect(
    () => () => {
      anims.current.forEach((a) => a.cancel());
    },
    [],
  );

  const run = useCallback(
    (el: Element | null | undefined, frames: Keyframe[], easing = 'linear') => {
      if (!el) return null;
      const a = el.animate(frames, { duration: DURATION, fill: 'forwards', easing });
      anims.current.push(a);
      return a;
    },
    [],
  );

  const play = useCallback(() => {
    const g = geo;
    if (!g) return;
    const o = (ms: number) => ms / DURATION;
    const Y = (v: number) => g.medTop + v * g.unit;
    const ku = g.keyW / 300;
    // key tip at rest and in the lock (relative to the stage)
    const rest = { x: g.keyLeft + g.keyW * TIP.x, y: g.keyTop + g.keyW * 0.3 * TIP.y };
    const fin = { x: g.ox - rest.x, y: Y(M.holeY + 3) - rest.y };
    const ctrl = { x: fin.x * 0.15, y: fin.y * 0.75 };

    const pose = (t: number) => {
      let x = 0;
      let y = 0;
      let r = 0;
      let s = 1;
      let a = 0;
      let op = 1;
      let d = 0; // shaft depth in the lock
      let k = 1; // shaft foreshortening (the bow is never scaled)
      if (t <= 350) {
        const p = easeOut(t / 350);
        y = -8 * p;
        s = 1 + 0.03 * p;
      } else if (t <= 800) {
        // curved approach: the tip rises and swings into the keyhole, the key tilts into depth
        const p = easeInOut(seg(t, 350, 800));
        const q = 1 - p;
        x = 2 * q * p * ctrl.x + p * p * fin.x;
        y = q * q * -8 + 2 * q * p * ctrl.y + p * p * fin.y;
        r = TILT * p;
        s = 1.03 - 0.03 * p;
        k = 1 - 0.2 * p * p;
      } else {
        x = fin.x;
        y = fin.y;
        r = TILT;
        const ins = easeSine(seg(t, 800, 1150));
        d = DEPTH * ins;
        k = 0.8 - (0.8 - FORESHORTEN) * ins;
        s = 1 - 0.03 * ins;
        if (t > 1150 && t <= 1300) y -= 1.5 * Math.sin(Math.PI * seg(t, 1150, 1300)); // seat in the lock
        a = 46 * easeInOut(seg(t, 1300, 1800)); // the turn, around the shaft axis
        if (t > 1780 && t < 1880) x += Math.sin(seg(t, 1780, 1880) * Math.PI * 4); // the click
        const f = easeInOut(seg(t, 1850, 2100));
        op = 1 - f;
        s -= 0.06 * f;
      }
      const offset = t / DURATION;
      return {
        key: {
          offset,
          transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)}) perspective(600px) rotateX(${a.toFixed(2)}deg)`,
          opacity: op,
        },
        clip: { offset, transform: `scaleX(${k.toFixed(4)})` },
        shaft: { offset, transform: `translateX(${(d * ku).toFixed(2)}px)` },
        bow: { offset, transform: `translateX(${((SHAFT - k * (SHAFT - d)) * ku).toFixed(2)}px)` },
      };
    };
    const tracks: Record<'key' | 'clip' | 'shaft' | 'bow', Keyframe[]> = { key: [], clip: [], shaft: [], bow: [] };
    const push = (t: number, last = false) => {
      const p = pose(t);
      (Object.keys(tracks) as (keyof typeof tracks)[]).forEach((n) => tracks[n].push(last ? { ...p[n], offset: 1 } : p[n]));
    };
    for (let t = 0; t <= 2120; t += 1000 / 60) push(t);
    push(2120, true);

    anims.current.forEach((a) => a.cancel());
    anims.current = [];
    const ease = 'cubic-bezier(.4,0,.2,1)';
    const done = run(keyRef.current, tracks.key);
    run(shaftClipRef.current, tracks.clip);
    run(shaftRef.current, tracks.shaft);
    run(bowRef.current, tracks.bow);
    // the centred rest layout glides onto the hero-aligned one while the bloom covers it
    run(stageRef.current, [
      { transform: `translateY(${g.shift.toFixed(2)}px)` },
      { transform: `translateY(${g.shift.toFixed(2)}px)`, offset: o(1950), easing: 'cubic-bezier(.45,0,.25,1)' },
      { transform: 'translateY(0px)', offset: o(2400) },
      { transform: 'translateY(0px)' },
    ]);
    run(uiRef.current, [{ opacity: 1 }, { opacity: 0, offset: o(350) }, { opacity: 0 }]);
    run(haloRef.current, [
      { opacity: 0.65, transform: 'scale(1)' },
      { opacity: 1, transform: 'scale(1.08)', offset: o(350), easing: ease },
      { opacity: 0, transform: 'scale(.8)', offset: o(800) },
      { opacity: 0, transform: 'scale(.8)' },
    ]);
    const med = medRef.current;
    run(med, [
      { opacity: 1, transform: 'scale(1)', filter: 'blur(0px)' },
      { opacity: 1, transform: 'scale(1)', filter: 'blur(0px)', offset: o(2400), easing: 'cubic-bezier(.55,0,.25,1)' },
      { opacity: 0, transform: `scale(${PUSH})`, filter: 'blur(2px)', offset: o(3150) },
      { opacity: 0, transform: `scale(${PUSH})`, filter: 'blur(2px)' },
    ]);
    run(med?.querySelector('[data-gk="glint"]'), [
      { opacity: 0 },
      { opacity: 0, offset: o(1760) },
      { opacity: 0.4, offset: o(1840) },
      { opacity: 0, offset: o(2150) },
      { opacity: 0 },
    ]);
    run(med?.querySelector('[data-gk="keylight"]'), [
      { opacity: 0 },
      { opacity: 0, offset: o(1820) },
      { opacity: 1, offset: o(2150) },
      { opacity: 1 },
    ]);
    run(bloomRef.current, [
      { opacity: 0, transform: 'translate(-50%, -50%) scale(.15)' },
      { opacity: 0, transform: 'translate(-50%, -50%) scale(.15)', offset: o(1850), easing: 'cubic-bezier(.2,.7,.3,1)' },
      { opacity: 0.95, transform: 'translate(-50%, -50%) scale(2.2)', offset: o(2250) },
      { opacity: 0.7, transform: 'translate(-50%, -50%) scale(4.2)', offset: o(2650) },
      { opacity: 0, transform: 'translate(-50%, -50%) scale(5)', offset: o(3100) },
      { opacity: 0, transform: 'translate(-50%, -50%) scale(5)' },
    ]);
    run(raysRef.current, [
      { opacity: 0, transform: 'translate(-50%, -50%) rotate(0deg) scale(.6)' },
      { opacity: 0, transform: 'translate(-50%, -50%) rotate(0deg) scale(.6)', offset: o(1900) },
      { opacity: 0.22, transform: 'translate(-50%, -50%) rotate(6deg) scale(1)', offset: o(2350) },
      { opacity: 0, transform: 'translate(-50%, -50%) rotate(12deg) scale(1.3)', offset: o(2900) },
      { opacity: 0, transform: 'translate(-50%, -50%) rotate(12deg) scale(1.3)' },
    ]);
    run(veilRef.current, [
      { opacity: 0 },
      { opacity: 0, offset: o(2000) },
      { opacity: 0.9, offset: o(2600), easing: ease },
      { opacity: 0, offset: o(3200) },
    ]);
    run(photoRef.current, [
      { opacity: 0, transform: `scale(${(1 / PUSH).toFixed(4)})` },
      { opacity: 0, transform: `scale(${(1 / PUSH).toFixed(4)})`, offset: o(2400), easing: 'cubic-bezier(.55,0,.25,1)' },
      { opacity: 1, transform: 'scale(1)', offset: o(3150) },
      { opacity: 1, transform: 'scale(1)' },
    ]);
    run(bgRef.current, [{ opacity: 1 }, { opacity: 1, offset: o(2700) }, { opacity: 0, offset: o(3200) }]);
    done?.finished.then(() => onDone(true)).catch(() => {});
  }, [geo, run, onDone]);

  const unlock = () => {
    if (busy || !interactive || !geo) return;
    setBusy(true);
    onStart();
    if (reduced) {
      const a = rootRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards', easing: 'ease' });
      if (a) {
        anims.current.push(a);
        a.finished.then(() => onDone(false)).catch(() => {});
      } else onDone(false);
      return;
    }
    play();
  };

  const skip = (e: React.MouseEvent) => {
    e.stopPropagation();
    anims.current.forEach((a) => a.cancel());
    anims.current = [];
    if (!busy) onStart();
    setBusy(true);
    onDone(false);
  };

  const px = (n: number) => `${n.toFixed(2)}px`;

  return (
    <div
      ref={rootRef}
      className={`gk-cover ${framed ? 'is-abs' : ''} ${calm ? 'is-calm' : ''} ${busy ? 'is-busy' : ''}`}
      role="button"
      tabIndex={interactive ? 0 : -1}
      aria-label={unlockLabel}
      onClick={unlock}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          unlock();
        }
      }}
    >
      <div ref={bgRef} className="gk-cover-bg">
        <div className="gk-grain" />
      </div>
      <div ref={uiRef} className="gk-cover-ui">
        {interactive && (
          <button type="button" className="gk-skip" onClick={skip}>
            {skipLabel}
          </button>
        )}
      </div>
      {geo && (
        <div ref={stageRef} className="gk-stage" style={{ transform: `translateY(${px(geo.shift)})` }}>
          <p className="gk-micro gk-cover-label" style={{ top: px(Math.max(14, g0(geo) - 34)) }}>
            {label}
          </p>
          <div
            ref={haloRef}
            className="gk-key-halo"
            style={{ left: px(geo.keyLeft - geo.keyW * 0.1), top: px(geo.keyTop - geo.keyW * 0.2), width: px(geo.keyW * 1.2), height: px(geo.keyW * 0.7) }}
          />
          <div
            ref={medRef}
            className="gk-med"
            style={{ left: px(geo.medLeft), top: px(geo.medTop), width: px(M.w * geo.unit), height: px(M.h * geo.unit), transformOrigin: `50% ${((M.cy / M.h) * 100).toFixed(3)}%` }}
          >
            <Medallion uid={uid} className="gk-medallion" sweep={!calm} />
          </div>
          <div className="gk-key-clip">
            <div
              ref={keyRef}
              className="gk-key"
              style={{ left: px(geo.keyLeft), top: px(geo.keyTop), width: px(geo.keyW), height: px(geo.keyW * 0.3), transformOrigin: `${TIP.x * 100}% 50%` }}
            >
              <div ref={shaftClipRef} className="gk-key-shaft" style={{ width: `${(TIP.x * 100).toFixed(3)}%`, transformOrigin: '100% 50%' }}>
                <div ref={shaftRef} className="gk-key-part" style={{ width: px(geo.keyW) }}>
                  <KeyShaft uid={uid} className="gk-key-layer" />
                </div>
              </div>
              <div ref={bowRef} className="gk-key-part">
                <KeyBow uid={uid} className="gk-key-layer" />
              </div>
            </div>
          </div>
          <div ref={raysRef} className="gk-rays" style={{ left: px(geo.ox), top: px(geo.medTop + M.holeY * geo.unit), width: px(geo.ow * 2.4), height: px(geo.ow * 2.4) }} />
          <div ref={bloomRef} className="gk-bloom" style={{ left: px(geo.ox), top: px(geo.medTop + M.holeY * geo.unit), width: px(geo.ow * 0.6), height: px(geo.ow * 0.6) }} />
          <div ref={veilRef} className="gk-veil" style={{ left: px(geo.ox), top: px(geo.oy), width: px(geo.ow * 2.6), height: px(geo.oh * 2.2) }} />
          <div ref={photoRef} className="gk-cover-photo" style={{ left: px(geo.ox - geo.ow / 2), top: px(geo.oy - geo.oh / 2), width: px(geo.ow), height: px(geo.oh) }}>
            <img src={photo} alt="" decoding="async" />
          </div>
          <div className="gk-cover-foot" style={{ top: px(geo.hintTop) }}>
            <p className="gk-hint">{hint}</p>
            {date && <p className="gk-micro gk-cover-date">{date}</p>}
          </div>
        </div>
      )}
    </div>
  );
};

/** Top of the medallion's bow crown (viewBox y ≈ 30). */
function g0(g: Geo) {
  return g.medTop + 30 * g.unit;
}
