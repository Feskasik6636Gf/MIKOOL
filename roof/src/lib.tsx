import React from 'react';
import {Easing, interpolate, spring, staticFile} from 'remotion';

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const ORANGE = '#FF6A13';
export const INK = '#1E1D1B';
export const GREY = '#56606B';
import themeData from './theme.json';
export const THEME = themeData;
export const BG = THEME.mid;
export const FONT = 'InterV';

export const fontFace = `@font-face{font-family:${FONT};src:url(${staticFile('Inter.ttf')}) format('truetype');font-weight:100 900;}`;

// ---------- время ----------
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** пружина, стартующая в момент `at` (сек) */
export const sp = (T: number, at: number, cfg: {damping?: number; stiffness?: number; mass?: number} = {}) =>
  T < at ? 0 : spring({frame: (T - at) * FPS, fps: FPS, config: {damping: 14, stiffness: 140, mass: 1, ...cfg}});
/** 0..1 на отрезке [a,b] с плавностью */
export const ez = (T: number, a: number, b: number, e: (x: number) => number = Easing.bezier(0.65, 0, 0.35, 1)) =>
  interpolate(T, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const OUT = Easing.bezier(0.16, 1, 0.3, 1); // expo out
export const IN = Easing.bezier(0.7, 0, 0.84, 0); // expo in
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** детерминированный рандом */
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- моушн-блюр ----------
let blurId = 0;
/** размытие по скорости: pos(T) -> [x,y]; возвращает [bx,by] */
export const velBlur = (pos: (t: number) => [number, number], T: number, k = 0.45, max = 40): [number, number] => {
  const [x1, y1] = pos(T);
  const [x0, y0] = pos(T - 1 / FPS);
  return [Math.min(max, Math.abs(x1 - x0) * k), Math.min(max, Math.abs(y1 - y0) * k)];
};

/** обёртка с направленным размытием (SVG-фильтр) */
export const MB: React.FC<{bx?: number; by?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({bx = 0, by = 0, style, children}) => {
  const id = React.useMemo(() => `mb${blurId++}`, []);
  const on = bx > 0.3 || by > 0.3;
  return (
    <div style={{position: 'absolute', inset: 0, ...style, filter: on ? `url(#${id})` : undefined}}>
      {on && (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={id} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} />
          </filter>
        </svg>
      )}
      {children}
    </div>
  );
};

// ---------- текст ----------
type Word = {w: string; c?: string};
/** кинетический заголовок: слова выезжают снизу с блюром по очереди */
export const Kinetic: React.FC<{
  T: number; at: number; words: Word[]; size?: number; y: number; stagger?: number; weight?: number; color?: string; out?: number; align?: 'center' | 'left'; x?: number; gap?: number;
}> = ({T, at, words, size = 96, y, stagger = 0.07, weight = 780, color = INK, out, align = 'center', x = 0, gap}) => {
  const o = out !== undefined ? ez(T, out, out + 0.3, IN) : 0;
  return (
    <div style={{position: 'absolute', left: align === 'center' ? 0 : x, right: align === 'center' ? 0 : undefined, top: y, display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', gap: `0 ${gap ?? size * 0.26}px`, padding: '0 60px', fontFamily: FONT, fontWeight: weight, fontSize: size, letterSpacing: '-0.035em', lineHeight: 1.08, color}}>
      {words.map((wd, i) => {
        const p = sp(T, at + i * stagger, {damping: 16, stiffness: 170});
        const raw = ez(T, at + i * stagger, at + i * stagger + 0.35, OUT);
        const dy = (1 - p) * size * 0.9 - o * size * 0.8;
        const blur = (1 - raw) * 14 + o * 14;
        return (
          <span key={i} style={{display: 'inline-block', transform: `translateY(${dy}px)`, opacity: Math.min(raw * 1.6, 1) * (1 - o), filter: blur > 0.3 ? `blur(${blur}px)` : undefined, color: wd.c ?? color}}>
            {wd.w}
          </span>
        );
      })}
    </div>
  );
};

/** маленькая серая подпись как в референсе (Kinetic type / Springs) */
export const Tag: React.FC<{T: number; at: number; text: string; x: number; y: number; color?: string; size?: number}> = ({T, at, text, x, y, color = GREY, size = 34}) => {
  const p = ez(T, at, at + 0.4, OUT);
  return (
    <div style={{position: 'absolute', left: x, top: y, fontFamily: FONT, fontWeight: 560, fontSize: size, color, opacity: p, transform: `translateY(${(1 - p) * 20}px)`, letterSpacing: '-0.01em', whiteSpace: 'nowrap'}}>
      {text}
    </div>
  );
};

/** крутящиеся цифры-счётчик (как «900 frames»): каждая цифра едет вниз с блюром */
export const Roller: React.FC<{T: number; at: number; dur?: number; to: number; size?: number; color?: string; accentLast?: boolean; prefix?: string; suffix?: string}> = ({
  T, at, dur = 0.9, to, size = 260, color = INK, accentLast = true, prefix = '', suffix = '',
}) => {
  const digits = String(to).split('');
  return (
    <div style={{display: 'flex', alignItems: 'center', fontFamily: FONT, fontWeight: 820, fontSize: size, letterSpacing: '-0.05em', lineHeight: 1, color}}>
      {prefix && <span style={{opacity: ez(T, at, at + 0.3), fontWeight: 600, marginRight: size * 0.04}}>{prefix}</span>}
      {digits.map((d, i) => {
        const target = Number(d);
        const st = at + i * 0.12;
        const p = ez(T, st, st + dur, Easing.bezier(0.2, 0.0, 0.0, 1));
        const spins = 2 + digits.length - i; // старшие крутятся меньше
        const v = p * (spins * 10 + target);
        const prev = ez(T - 1 / FPS, st, st + dur, Easing.bezier(0.2, 0.0, 0.0, 1)) * (spins * 10 + target);
        const blur = Math.min(18, Math.abs(v - prev) * size * 0.04);
        const cur = Math.floor(v) % 10;
        const frac = v - Math.floor(v);
        const isAcc = accentLast && i === digits.length - 1;
        return (
          <span key={i} style={{position: 'relative', display: 'inline-block', width: '0.62em', height: '1em', overflow: 'hidden', opacity: ez(T, st - 0.05, st + 0.2)}}>
            {[0, 1].map((k) => (
              <span key={k} style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', top: `${(k - frac) * 1}em`, filter: blur > 0.5 ? `blur(0px ${blur}px)` : undefined, color: isAcc ? ORANGE : color}}>
                <span style={{filter: blur > 0.5 ? `blur(${blur * 0.35}px)` : undefined, display: 'inline-block'}}>{(cur + k) % 10}</span>
              </span>
            ))}
          </span>
        );
      })}
      {suffix && <span style={{opacity: ez(T, at + 0.4, at + 0.8), marginLeft: size * 0.03}}>{suffix}</span>}
    </div>
  );
};

// ---------- карточки ----------
export const Card: React.FC<{x: number; y: number; w: number; h: number; r?: number; bg?: string; style?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, r = 48, bg = '#F8F6F3', style, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, background: bg, boxShadow: '0 40px 80px -30px rgba(60,45,30,0.35), 0 8px 20px -8px rgba(60,45,30,0.18), inset 0 1px 0 rgba(255,255,255,0.9)', overflow: 'hidden', ...style}}>
    {children}
  </div>
);

// ---------- 3D-брусок (CSS 3D) ----------
/** текстура полистиролбетона: серый с белыми гранулами */
const granuleTile = (() => {
  let s = '';
  for (let i = 0; i < 70; i++) {
    const x = rnd(i * 3.1) * 240;
    const y = rnd(i * 7.7 + 1) * 240;
    const r = 3 + rnd(i * 1.3 + 2) * 7;
    s += `<circle cx='${x.toFixed(1)}' cy='${y.toFixed(1)}' r='${r.toFixed(1)}' fill='url(%23g)'/>`;
  }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><defs><radialGradient id='g' cx='0.35' cy='0.35' r='0.7'><stop offset='0' stop-color='%23ffffff'/><stop offset='0.7' stop-color='%23F1EFEB'/><stop offset='1' stop-color='%23CFCAC2'/></radialGradient></defs>${s}</svg>`;
  return `url("data:image/svg+xml;utf8,${svg}")`;
})();

export type Mat = 'psb' | 'brick';
const faceBg = (m: Mat, shade: number) => {
  const ov = shade >= 1 ? `rgba(255,255,255,${(shade - 1) * 1.2})` : `rgba(40,30,20,${(1 - shade) * 1.1})`;
  if (m === 'brick')
    return `linear-gradient(${ov},${ov}), linear-gradient(160deg,#D9784F,#B85634)`;
  return `linear-gradient(${ov},${ov}), ${granuleTile}, linear-gradient(160deg,#C9C4BC,#B3ADA4)`;
};

export const Cuboid: React.FC<{w: number; h: number; d: number; rx?: number; ry?: number; rz?: number; mat?: Mat; style?: React.CSSProperties; persp?: number; tile?: number}> = ({
  w, h, d, rx = -18, ry = 32, rz = 0, mat = 'psb', style, persp = 2600, tile = 240,
}) => {
  const face = (fw: number, fh: number, tr: string, shade: number) => (
    <div style={{position: 'absolute', left: -fw / 2, top: -fh / 2, width: fw, height: fh, transform: tr, background: faceBg(mat, shade), backgroundSize: `auto, ${tile}px ${tile}px, auto`, borderRadius: 6, boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.18)', backfaceVisibility: 'hidden'}} />
  );
  return (
    <div style={{position: 'absolute', width: 0, height: 0, perspective: persp, ...style}}>
      <div style={{position: 'absolute', transformStyle: 'preserve-3d', transform: `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`}}>
        {face(w, h, `translateZ(${d / 2}px)`, 1.0)}
        {face(w, h, `rotateY(180deg) translateZ(${d / 2}px)`, 0.8)}
        {face(d, h, `rotateY(90deg) translateZ(${w / 2}px)`, 0.82)}
        {face(d, h, `rotateY(-90deg) translateZ(${w / 2}px)`, 0.86)}
        {face(w, d, `rotateX(90deg) translateZ(${h / 2}px)`, 1.12)}
        {face(w, d, `rotateX(-90deg) translateZ(${h / 2}px)`, 0.7)}
      </div>
    </div>
  );
};

/** мягкая тень на «полу» */
export const Shadow: React.FC<{x: number; y: number; w: number; o?: number}> = ({x, y, w, o = 0.35}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - w * 0.07, width: w, height: w * 0.14, borderRadius: '50%', background: `rgba(70,50,30,${o})`, filter: `blur(${w * 0.06}px)`}} />
);

/** плоский фасад (2D) из материала */
export const Face: React.FC<{x: number; y: number; w: number; h: number; mat?: Mat; r?: number; style?: React.CSSProperties; tile?: number}> = ({x, y, w, h, mat = 'psb', r = 10, style, tile = 200}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, background: faceBg(mat, 1), backgroundSize: `auto, ${tile}px ${tile}px, auto`, boxShadow: '0 24px 40px -20px rgba(60,40,20,0.45), inset 0 2px 0 rgba(255,255,255,0.35), inset 0 -6px 0 rgba(0,0,0,0.08)', ...style}} />
);

// ---------- тайм-варп: время ролика (под озвучку) -> время сцен ----------
import warpData from './warp.json';
const A = warpData.anchors as [number, number][];
/** T нового ролика (сек) -> T, в котором написаны сцены */
export const warp = (t: number) => {
  for (let i = 1; i < A.length; i++) {
    const [o0, n0] = A[i - 1], [o1, n1] = A[i];
    if (t <= n1 || i === A.length - 1) return o0 + ((t - n0) / (n1 - n0)) * (o1 - o0);
  }
  return t;
};
