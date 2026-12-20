import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {BG, THEME, FPS, H, IN, ORANGE, OUT, W, ez, fontFace, lerp, warp} from './lib';
import {S10} from './scenes';
import {S1, S2, S3, S4, S5, S6, S7, S8, S9, S11} from './scenes3d';

export const DURATION = 45 * FPS;

type Tr = 'up' | 'zoom' | 'left' | 'none';
const SHOTS: {a: number; b: number; C: React.FC<{T: number}>; tin: Tr; tout: Tr}[] = [
  {a: 0, b: 4.85, C: S1, tin: 'none', tout: 'zoom'},
  {a: 4.85, b: 7.45, C: S2, tin: 'zoom', tout: 'zoom'},
  {a: 7.45, b: 12.05, C: S3, tin: 'zoom', tout: 'zoom'},
  {a: 12.05, b: 17.05, C: S4, tin: 'zoom', tout: 'up'},
  {a: 17.05, b: 20.85, C: S5, tin: 'up', tout: 'left'},
  {a: 20.85, b: 24.4, C: S6, tin: 'left', tout: 'up'},
  {a: 24.4, b: 28.6, C: S7, tin: 'up', tout: 'left'},
  {a: 28.6, b: 33.25, C: S8, tin: 'left', tout: 'up'},
  {a: 33.25, b: 35.45, C: S9, tin: 'up', tout: 'none'},
  {a: 38.05, b: 45.01, C: S11, tin: 'none', tout: 'none'},
  {a: 35.45, b: 38.45, C: S10, tin: 'none', tout: 'none'}, // поверх финала: оранжевая клякса сжимается и открывает его
];

const TIN = 0.38; // длительность входа
const TOUT = 0.3; // длительность выхода

/** перебивка: вход/выход с моушн-блюром */
const Shot: React.FC<{T: number; a: number; b: number; tin: Tr; tout: Tr; children: React.ReactNode}> = ({T, a, b, tin, tout, children}) => {
  const s0 = a - (tin === 'none' ? 0 : 0.12);
  if (T < s0 || T >= b) return null;
  let tx = 0, ty = 0, sc = 1, op = 1, bx = 0, by = 0, bb = 0;
  const pIn = ez(T, s0, s0 + TIN, OUT);
  const vIn = pIn - ez(T - 1 / FPS, s0, s0 + TIN, OUT);
  if (tin !== 'none' && pIn < 1) {
    if (tin === 'up') { ty = (1 - pIn) * H * 0.7; by = Math.min(60, vIn * H * 0.25); }
    if (tin === 'left') { tx = (1 - pIn) * W * 0.9; bx = Math.min(60, vIn * W * 0.3); }
    if (tin === 'zoom') { sc = lerp(0.55, 1, pIn); op = Math.min(1, pIn * 2.5); bb = (1 - pIn) * 24; }
  }
  const pOut = ez(T, b - TOUT, b, IN);
  const vOut = pOut - ez(T - 1 / FPS, b - TOUT, b, IN);
  if (tout !== 'none' && pOut > 0) {
    if (tout === 'up') { ty -= pOut * H * 0.8; by += Math.min(60, vOut * H * 0.25); }
    if (tout === 'left') { tx -= pOut * W * 1.0; bx += Math.min(60, vOut * W * 0.3); }
    if (tout === 'zoom') { sc *= lerp(1, 2.6, pOut); op *= 1 - pOut; bb += pOut * 28; }
  }
  const id = `shot${a}`;
  const dir = bx > 0.3 || by > 0.3;
  return (
    <AbsoluteFill style={{transform: `translate(${tx}px,${ty}px) scale(${sc})`, opacity: op, filter: [dir ? `url(#${id.replace('.', '_')})` : '', bb > 0.3 ? `blur(${bb}px)` : ''].join(' ').trim() || undefined}}>
      {dir && (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={id.replace('.', '_')} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} />
          </filter>
        </svg>
      )}
      {children}
    </AbsoluteFill>
  );
};

/** фон: тёплый светло-серый + оранжевое свечение снизу + зерно */
const Backdrop: React.FC<{T: number}> = ({T}) => {
  // усиление тепла в «тёплых» местах
  const warm = 0.55 + 0.25 * ez(T, 12.5, 14.5) - 0.25 * ez(T, 16.5, 17.3) + 0.35 * ez(T, 38.5, 41) + 0.08 * Math.sin(T * 1.3);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${THEME.top} 0%, ${BG} 45%, ${THEME.bot} 100%)`}}>
      <div style={{position: 'absolute', left: -200, right: -200, bottom: -520, height: 1100, borderRadius: '50%', background: `radial-gradient(ellipse at 50% 50%, rgba(255,120,30,${0.55 * warm}) 0%, rgba(255,140,60,${0.25 * warm}) 35%, rgba(255,160,90,0) 70%)`, filter: 'blur(30px)'}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.08, mixBlendMode: 'multiply'}}>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={Math.floor(T * FPS) % 7} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width={W} height={H} filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  const T = warp(f / FPS);
  return (
    <AbsoluteFill style={{background: BG, overflow: 'hidden'}}>
      <style>{fontFace}</style>
      <Backdrop T={T} />
      {SHOTS.map((s, i) => (
        <Shot key={i} T={T} a={s.a} b={s.b} tin={s.tin} tout={s.tout}>
          <s.C T={T} />
        </Shot>
      ))}
      <Audio src={staticFile('mix.m4a')} />
    </AbsoluteFill>
  );
};

export {ORANGE};
