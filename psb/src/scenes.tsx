import React from 'react';
import {Easing} from 'remotion';
import {Card, Cuboid, ez, Face, FONT, GREY, H, IN, INK, Kinetic, lerp, MB, ORANGE, OUT, rnd, Roller, Shadow, sp, Tag, velBlur, W} from './lib';

type P = {T: number};
const chars = (s: string, accentFrom = 99) => s.split('').map((c, i) => ({w: c, c: i >= accentFrom ? ORANGE : undefined}));

// ===================== S1: Тёплый дом. Лёгкие стены. Быстрая стройка. =====================
const House: React.FC<{T: number; at: number}> = ({T, at}) => {
  const p = sp(T, at, {damping: 11, stiffness: 150});
  const lit = ez(T, at + 0.35, at + 0.8);
  const smoke = (T - at) * 0.8;
  return (
    <div style={{position: 'absolute', left: 400, top: 400, transform: `translate(-50%,-50%) scale(${p})`}}>
      <div style={{position: 'absolute', left: -260, top: -260, width: 520, height: 520, borderRadius: '50%', background: `radial-gradient(circle, rgba(255,140,40,${0.55 * lit}) 0%, rgba(255,140,40,0) 65%)`}} />
      <svg width={460} height={420} viewBox="0 0 460 420" style={{position: 'absolute', left: -230, top: -230, overflow: 'visible'}}>
        <defs>
          <linearGradient id="hw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#E2DCD4" /></linearGradient>
          <linearGradient id="hr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FF8A3D" /><stop offset="1" stopColor="#E2520A" /></linearGradient>
          <radialGradient id="hl"><stop offset="0" stopColor="#FFF3C4" /><stop offset="1" stopColor="#FFB84D" /></radialGradient>
        </defs>
        {[0, 1, 2].map((k) => {
          const ph = (smoke + k * 0.33) % 1;
          return <circle key={k} cx={330 + ph * 30} cy={70 - ph * 90} r={14 + ph * 16} fill="#fff" opacity={(1 - ph) * 0.7 * lit} />;
        })}
        <rect x={300} y={70} width={44} height={90} rx={8} fill="#D9D2C8" />
        <rect x={70} y={190} width={320} height={210} rx={22} fill="url(#hw)" />
        <path d="M40 205 L230 50 L420 205" fill="none" stroke="url(#hr)" strokeWidth={46} strokeLinejoin="round" strokeLinecap="round" />
        <rect x={110} y={250} width={84} height={84} rx={14} fill={lit > 0 ? 'url(#hl)' : '#CFC8BE'} opacity={0.35 + 0.65 * lit} />
        <rect x={250} y={260} width={90} height={140} rx={14} fill="#B9B1A6" />
        <circle cx={322} cy={335} r={6} fill="#fff" />
      </svg>
    </div>
  );
};

const Stopwatch: React.FC<{T: number; at: number}> = ({T, at}) => {
  const p = sp(T, at, {damping: 11, stiffness: 150});
  const t = Math.max(0, T - at);
  const ang = t * 900; // быстро
  const arc = ez(T, at + 0.1, at + 1.0, OUT);
  const R = 170, C = 2 * Math.PI * R;
  return (
    <div style={{position: 'absolute', left: 400, top: 420, transform: `translate(-50%,-50%) scale(${p})`}}>
      <svg width={500} height={540} viewBox="-250 -290 500 540" style={{position: 'absolute', left: -250, top: -290}}>
        <defs><radialGradient id="sw" cx="0.35" cy="0.3"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#E3DDD5" /></radialGradient></defs>
        <rect x={-30} y={-268} width={60} height={50} rx={12} fill="#D2CBC1" />
        <circle r={215} fill="url(#sw)" />
        <circle r={R} fill="none" stroke="#E9E4DD" strokeWidth={26} />
        <circle r={R} fill="none" stroke={ORANGE} strokeWidth={26} strokeLinecap="round" strokeDasharray={`${C * arc * 0.8} ${C}`} transform="rotate(-90)" />
        <g transform={`rotate(${ang})`} style={{filter: 'blur(0.6px)'}}>
          <rect x={-7} y={-150} width={14} height={160} rx={7} fill={INK} />
        </g>
        <g transform={`rotate(${ang - 12})`} opacity={0.25}><rect x={-7} y={-150} width={14} height={160} rx={7} fill={INK} /></g>
        <circle r={20} fill={INK} />
      </svg>
    </div>
  );
};

export const S1: React.FC<P> = ({T}) => {
  const items = [
    {at: 0.8, next: 2.0, words: [{w: 'Тёплый', c: ORANGE}, {w: 'дом.'}], tag: 'Тепло'},
    {at: 2.08, next: 3.6, words: [{w: 'Лёгкие', c: ORANGE}, {w: 'стены.'}], tag: 'Вес'},
    {at: 3.67, next: 99, words: [{w: 'Быстрая', c: ORANGE}, {w: 'стройка.'}], tag: 'Скорость'},
  ];
  return (
    <>
      {items.map((it, i) => {
        if (T < it.at - 0.2 || T > it.next + 0.35) return null;
        const xOf = (t: number): [number, number] => [(1 - sp(t, it.at - 0.15, {damping: 20, stiffness: 120})) * 1150 - ez(t, it.next - 0.05, it.next + 0.3, IN) * 1250, 0];
        const [x] = xOf(T);
        const [bx] = velBlur(xOf, T, 0.5);
        return (
          <React.Fragment key={i}>
            <MB bx={bx} style={{transform: `translateX(${x}px)`}}>
              <Card x={140} y={380} w={800} h={820} r={64} bg="linear-gradient(160deg,#F6F4F1,#E4E0DA)">
                <Tag T={T} at={it.at} text={it.tag} x={56} y={46} />
                {i === 0 && <House T={T} at={it.at} />}
                {i === 1 && (() => {
                  const fl = Math.sin((T - it.at) * 3) * 22;
                  const rise = (1 - sp(T, it.at, {damping: 12, stiffness: 90})) * 300;
                  return (
                    <>
                      <Shadow x={400} y={660} w={380 - fl * 2} o={0.25} />
                      <Cuboid w={400} h={170} d={200} ry={30 + (T - it.at) * 22} rx={-20} style={{left: 400, top: 400 - fl + rise}} />
                      {[0, 1, 2].map((k) => {
                        const ph = ((T - it.at) * 0.9 + k / 3) % 1;
                        return <div key={k} style={{position: 'absolute', left: 170 + k * 210, top: 640 - ph * 420, width: 8, height: 60, borderRadius: 4, background: 'rgba(255,255,255,0.9)', opacity: Math.sin(ph * Math.PI) * ez(T, it.at + 0.3, it.at + 0.6)}} />;
                      })}
                    </>
                  );
                })()}
                {i === 2 && <Stopwatch T={T} at={it.at} />}
              </Card>
            </MB>
            <Kinetic T={T} at={it.at} words={it.words} size={112} y={1300} out={it.next < 50 ? it.next - 0.1 : undefined} />
          </React.Fragment>
        );
      })}
    </>
  );
};

// ===================== S2: Всё это — полистиролбетон. =====================
export const S2: React.FC<P> = ({T}) => {
  const p = sp(T, 4.95, {damping: 9, stiffness: 170});
  const over = Math.max(0, p - 1);
  const yOf = (t: number): [number, number] => [0, lerp(-700, 880, Math.min(1, sp(t, 4.95, {damping: 9, stiffness: 170})))];
  const [, y] = yOf(T);
  const [, by] = velBlur(yOf, T, 0.35);
  const sy = 1 - Math.min(0.28, over * 2.4);
  const sx = 1 + Math.min(0.2, over * 1.7);
  const line = ez(T, 4.9, 5.4, OUT);
  return (
    <>
      <div style={{position: 'absolute', left: 540 - 420 * line, width: 840 * line, top: 1000, height: 3, borderRadius: 2, background: 'rgba(30,29,27,0.25)'}} />
      <Shadow x={540} y={1000} w={600 * (0.5 + 0.5 * Math.min(1, (y + 700) / 1580))} o={0.3} />
      <MB by={by} style={{transformOrigin: '540px 1000px', transform: `scale(${sx},${sy})`}}>
        <Cuboid w={560} h={230} d={280} ry={28 + (T - 4.9) * 18} rx={-16} style={{left: 540, top: y}} />
      </MB>
      <Kinetic T={T} at={4.92} words={[{w: 'Всё'}, {w: 'это'}, {w: '—'}]} size={60} weight={560} color={GREY} y={1130} />
      <Kinetic T={T} at={5.85} words={chars('Полистиролбетон.', 10)} size={98} gap={0} stagger={0.028} y={1230} weight={820} />
    </>
  );
};

// ===================== S3: Внутри — цемент, вода и гранулы =====================
export const Pill: React.FC<{T: number; at: number; y: number; label: string; icon: React.ReactNode}> = ({T, at, y, label, icon}) => {
  const p = sp(T, at, {damping: 15, stiffness: 160});
  const chk = ez(T, at + 0.25, at + 0.55, OUT);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, transform: `translateY(${(1 - p) * 120}px) scale(${0.85 + 0.15 * p})`, opacity: Math.min(1, p * 1.5), transformOrigin: '540px ' + (y + 60) + 'px'}}>
      <Card x={110} y={y} w={860} h={124} r={62} bg="#FBFAF8">
        <div style={{position: 'absolute', left: 26, top: 22, width: 80, height: 80, borderRadius: 40, background: '#EFEBE6', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{icon}</div>
        <div style={{position: 'absolute', left: 130, top: 0, height: 124, display: 'flex', alignItems: 'center', fontFamily: FONT, fontWeight: 650, fontSize: 46, color: INK, letterSpacing: '-0.02em'}}>{label}</div>
        <div style={{position: 'absolute', right: 34, top: 37, width: 50, height: 50, borderRadius: 25, border: `5px solid ${chk > 0.01 ? ORANGE : '#D8D2CA'}`, background: chk > 0.5 ? ORANGE : 'transparent', boxSizing: 'border-box'}}>
          <svg width={40} height={40} viewBox="0 0 40 40" style={{position: 'absolute', left: 0, top: 0}}>
            <path d="M10 21 L17 28 L30 13" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={40} strokeDashoffset={40 * (1 - chk)} />
          </svg>
        </div>
      </Card>
    </div>
  );
};

export const S3: React.FC<P> = ({T}) => {
  const fill = ez(T, 10.0, 11.7, Easing.bezier(0.3, 0, 0.3, 1));
  const moldTop = 1180, moldBot = 1640, mL = 230, mR = 850;
  const level = lerp(moldBot, moldTop + 40, fill);
  const balls = Array.from({length: 70}, (_, i) => i);
  return (
    <>
      <Kinetic T={T} at={7.6} words={[{w: 'Внутри'}, {w: '—', c: ORANGE}]} size={110} y={200} />
      <Pill T={T} at={8.45} y={420} label="Цемент" icon={<div style={{width: 44, height: 44, borderRadius: 22, background: 'radial-gradient(circle at 35% 30%,#BDB7AE,#8F887E)'}} />} />
      <Pill T={T} at={9.2} y={570} label="Вода" icon={<svg width={44} height={54} viewBox="0 0 44 54"><path d="M22 2 C30 16 40 26 40 36 A18 18 0 0 1 4 36 C4 26 14 16 22 2Z" fill="#4DA3FF" /><ellipse cx={15} cy={34} rx={4} ry={7} fill="#fff" opacity={0.6} /></svg>} />
      <Pill T={T} at={9.85} y={720} label="Гранулы пенополистирола" icon={<svg width={56} height={56} viewBox="0 0 56 56"><defs><radialGradient id="gb" cx="0.35" cy="0.3"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#D7D1C8" /></radialGradient></defs>{[[18, 20, 12], [38, 22, 10], [28, 38, 13]].map(([x, y, r], k) => <circle key={k} cx={x} cy={y} r={r} fill="url(#gb)" />)}</svg>} />
      {/* форма */}
      <div style={{position: 'absolute', left: mL, top: level, width: mR - mL, height: moldBot - level, background: 'linear-gradient(180deg,#C7C1B8,#ADA79D)', borderRadius: '0 0 18px 18px', opacity: ez(T, 10.0, 10.2)}} />
      {balls.map((i) => {
        const t0 = 9.95 + i * 0.024;
        const t = T - t0;
        if (t < 0) return null;
        const x = mL + 30 + rnd(i) * (mR - mL - 60);
        const y = 880 + 0.5 * 2600 * t * t;
        const stopY = lerp(moldBot, moldTop + 40, ez(t0 + 0.55, 10.0, 11.7, Easing.bezier(0.3, 0, 0.3, 1)));
        const r = 12 + rnd(i + 9) * 12;
        const landed = y > stopY - r;
        const yy = landed ? stopY - r * 0.4 : y;
        return <div key={i} style={{position: 'absolute', left: x - r, top: yy - r, width: r * 2, height: r * 2 * (landed ? 1 : 1.25), borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%,#fff,#ECE8E2 55%,#CBC5BC)', boxShadow: '0 4px 8px rgba(0,0,0,0.12)', filter: landed ? undefined : 'blur(1.5px)'}} />;
      })}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: ez(T, 9.9, 10.2)}}>
        <path d={`M${mL - 14} ${moldTop} L${mL - 14} ${moldBot + 14} L${mR + 14} ${moldBot + 14} L${mR + 14} ${moldTop}`} fill="none" stroke="rgba(255,255,255,0.95)" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Tag T={T} at={10.3} text="миллионы гранул" x={mL} y={moldBot + 50} />
    </>
  );
};

// ===================== S4: гранула = воздух → утеплитель =====================
export const S4: React.FC<P> = ({T}) => {
  const p = sp(T, 12.15, {damping: 12, stiffness: 110});
  const reveal = ez(T, 13.3, 13.9);
  const warm = ez(T, 14.9, 16.0);
  const R = 300, cx = 540, cy = 760;
  const cells = Array.from({length: 46}, (_, i) => i);
  return (
    <>
      <Tag T={T} at={12.6} text="Одна гранула" x={60} y={250} size={40} />
      <Shadow x={cx} y={cy + R + 40} w={460 * p} o={0.25} />
      <div style={{position: 'absolute', left: cx - R, top: cy - R, width: R * 2, height: R * 2, transform: `scale(${p})`}}>
        <div style={{position: 'absolute', inset: -120, borderRadius: '50%', background: `radial-gradient(circle, rgba(255,120,30,${0.6 * warm}) 0%, rgba(255,120,30,0) 62%)`}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', background: 'radial-gradient(circle at 35% 30%,#FFFFFF,#F3EFE9 45%,#D9D2C8 85%,#C6BEB3)', boxShadow: 'inset -30px -40px 80px rgba(120,100,80,0.25)'}}>
          {cells.map((i) => {
            const a = rnd(i) * Math.PI * 2, d = Math.sqrt(rnd(i + 50)) * (R - 40);
            const x = R + Math.cos(a) * d + Math.sin(T * 2 + i) * 5;
            const y = R + Math.sin(a) * d + Math.cos(T * 1.7 + i) * 5;
            const r = 18 + rnd(i + 3) * 26;
            return <div key={i} style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', border: '3px solid rgba(170,190,215,0.8)', background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.95), rgba(200,220,240,${0.35 + 0.3 * (1 - warm)}) 70%, rgba(255,170,90,${0.35 * warm}))`, opacity: reveal, transform: `scale(${0.4 + 0.6 * reveal})`}} />;
          })}
          <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle at 32% 26%, rgba(255,255,255,0.9), rgba(255,255,255,0) 30%)'}} />
        </div>
        {/* холодные стрелки отскакивают */}
        {[0, 1, 2, 3].map((k) => {
          const side = k % 2 ? 1 : -1;
          const t = ((T - 15.0) * 0.8 + k * 0.25) % 1;
          if (T < 15.0) return null;
          const dist = t < 0.55 ? lerp(R + 260, R + 18, t / 0.55) : lerp(R + 18, R + 200, (t - 0.55) / 0.45);
          const yy = R + (k < 2 ? -110 : 120);
          return <div key={k} style={{position: 'absolute', left: R + side * dist - 30, top: yy - 7, width: 60, height: 14, borderRadius: 7, background: '#7DB7F0', opacity: Math.sin(t * Math.PI) * 0.9}} />;
        })}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1170, display: 'flex', justifyContent: 'center', alignItems: 'baseline', opacity: 1 - ez(T, 14.7, 14.95), gap: 30}}>
        <Roller T={T} at={13.8} to={98} size={220} suffix="%" />
      </div>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - ez(T, 14.7, 14.95)}}>
        <Tag T={T} at={14.1} text="это воздух" x={390} y={1420} size={52} color={INK} />
      </div>
      <Kinetic T={T} at={14.85} words={[{w: 'А'}, {w: 'воздух'}, {w: '—'}]} size={64} weight={560} color={GREY} y={1230} />
      <Kinetic T={T} at={15.75} words={[{w: 'лучший'}, {w: 'утеплитель.', c: ORANGE}]} size={108} y={1320} />
    </>
  );
};

// ===================== S5: тепло в 4 раза лучше кирпича =====================
export const S5: React.FC<P> = ({T}) => {
  const cols = [
    {x: 285, mat: 'brick' as const, label: 'Кирпич', pass: true},
    {x: 795, mat: 'psb' as const, label: 'Полистиролбетон', pass: false},
  ];
  const wallY = 820;
  return (
    <>
      <Kinetic T={T} at={17.2} words={[{w: 'Держит'}, {w: 'тепло', c: ORANGE}]} size={104} y={200} />
      {cols.map((c, ci) => {
        const p = sp(T, 17.5 + ci * 0.12, {damping: 15, stiffness: 140});
        return (
          <div key={ci} style={{position: 'absolute', inset: 0, opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 80}px)`}}>
            <div style={{position: 'absolute', left: c.x - 230, width: 460, top: 420, textAlign: 'center', fontFamily: FONT, fontWeight: 650, fontSize: 40, color: INK}}>{c.label}</div>
            <div style={{position: 'absolute', left: c.x - 220, top: 500, width: 440, height: 300, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,110,20,0.55), rgba(255,110,20,0) 70%)'}} />
            <Face x={c.x - 220} y={wallY} w={440} h={130} mat={c.mat} r={16} />
            {c.mat === 'brick' && (
              <svg width={440} height={130} style={{position: 'absolute', left: c.x - 220, top: wallY}}>
                {[43, 86].map((yy) => <line key={yy} x1={0} x2={440} y1={yy} y2={yy} stroke="rgba(255,235,220,0.55)" strokeWidth={5} />)}
                {[0, 1, 2].map((r) => [0, 1, 2, 3].map((k) => <line key={r + '-' + k} x1={(k * 120 + (r % 2) * 60) % 440 + 40} x2={(k * 120 + (r % 2) * 60) % 440 + 40} y1={r * 43} y2={r * 43 + 43} stroke="rgba(255,235,220,0.55)" strokeWidth={5} />))}
              </svg>
            )}
            {Array.from({length: 10}, (_, k) => {
              if (T < 17.7) return null;
              const ph = ((T - 17.7) * 0.75 + k / 10) % 1;
              const y = 560 + ph * 760;
              const xx = c.x - 150 + (k % 5) * 75 + Math.sin(ph * 12 + k) * 10;
              let o = Math.sin(Math.min(1, ph * 1.3) * Math.PI);
              if (!c.pass && y > wallY - 20) o *= k === 3 ? 0.35 : 0;
              if (c.pass && y > wallY + 130) o *= 0.95;
              return <div key={k} style={{position: 'absolute', left: xx - 9, top: y, width: 18, height: 70, borderRadius: 9, background: `linear-gradient(180deg, rgba(255,106,19,0), ${ORANGE})`, opacity: o}} />;
            })}
            <div style={{position: 'absolute', left: c.x - 200, width: 400, top: 1010, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 36, color: c.pass ? '#C2410C' : '#3E8E5A', opacity: ez(T, 18.4 + ci * 0.2, 18.8 + ci * 0.2)}}>{c.pass ? 'тепло уходит' : 'тепло остаётся'}</div>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1300, display: 'flex', justifyContent: 'center'}}>
        <Roller T={T} at={19.0} to={4} size={300} prefix="×" />
      </div>
      <Kinetic T={T} at={19.65} words={[{w: 'лучше'}, {w: 'кирпича'}]} size={70} weight={600} color={GREY} y={1640} />
    </>
  );
};

// ===================== S6: в 3 раза легче =====================
export const S6: React.FC<P> = ({T}) => {
  const th = sp(T, 21.5, {damping: 7, stiffness: 55}) * 11; // градусы
  const piv = {x: 540, y: 980};
  const L = 380;
  const rad = (th * Math.PI) / 180;
  const ends = [-1, 1].map((s) => ({x: piv.x + s * L * Math.cos(rad), y: piv.y + s * L * Math.sin(rad)}));
  const appear = sp(T, 21.0, {damping: 15, stiffness: 140});
  const found = ez(T, 22.55, 23.0, OUT);
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: 160, display: 'flex', justifyContent: 'center'}}>
        <Roller T={T} at={21.15} to={3} size={280} prefix="×" />
      </div>
      <Kinetic T={T} at={21.55} words={[{w: 'легче', c: ORANGE}, {w: 'кирпича'}]} size={92} y={470} />
      <div style={{position: 'absolute', inset: 0, opacity: appear, transform: `translateY(${(1 - appear) * 100}px)`}}>
        {/* стойка */}
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <path d={`M${piv.x} ${piv.y} L${piv.x - 90} ${piv.y + 440} L${piv.x + 90} ${piv.y + 440} Z`} fill="#D8D2C9" />
          <rect x={piv.x - 200} y={piv.y + 430} width={400} height={30} rx={15} fill="#CFC8BE" />
          {ends.map((e, i) => (
            <g key={i}>
              <line x1={e.x} y1={e.y} x2={e.x - 120} y2={e.y + 200} stroke="#A9A298" strokeWidth={4} />
              <line x1={e.x} y1={e.y} x2={e.x + 120} y2={e.y + 200} stroke="#A9A298" strokeWidth={4} />
              <rect x={e.x - 150} y={e.y + 196} width={300} height={22} rx={11} fill="#BEB6AB" />
            </g>
          ))}
          <g transform={`rotate(${th} ${piv.x} ${piv.y})`}>
            <rect x={piv.x - L - 30} y={piv.y - 12} width={2 * L + 60} height={24} rx={12} fill={INK} />
          </g>
          <circle cx={piv.x} cy={piv.y} r={22} fill={ORANGE} />
        </svg>
        {ends.map((e, i) => (
          <React.Fragment key={i}>
            <Face x={e.x - 110} y={e.y - 24} w={220} h={220} mat={i === 0 ? 'psb' : 'brick'} r={14} tile={150} />
            <div style={{position: 'absolute', left: e.x - 160, width: 320, top: e.y + 240, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 40, color: INK}}>{i === 0 ? '≈500 кг/м³' : '≈1800 кг/м³'}</div>
          </React.Fragment>
        ))}
      </div>
      <div style={{position: 'absolute', left: 90, top: 1640, width: 900, height: 70, borderRadius: 18, background: 'linear-gradient(180deg,#BDB6AC,#A69F95)', transform: `scaleX(${found})`, opacity: found}} />
      {[0, 1, 2, 3, 4].map((k) => (
        <svg key={k} width={40} height={70} style={{position: 'absolute', left: 170 + k * 180, top: 1560 + Math.sin(T * 6 + k) * 4, opacity: found * 0.9}}>
          <path d="M20 2 L20 54 M6 40 L20 56 L34 40" fill="none" stroke={ORANGE} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ))}
      <Kinetic T={T} at={22.6} words={[{w: 'меньше'}, {w: 'нагрузка'}, {w: 'на'}, {w: 'фундамент'}]} size={50} weight={600} color={GREY} y={1740} />
    </>
  );
};

// ===================== S7: 1 блок = 23 кирпича; стены растут быстрее =====================
export const S7: React.FC<P> = ({T}) => {
  const outA = ez(T, 26.75, 27.05, IN);
  const pB = sp(T, 24.55, {damping: 13, stiffness: 150});
  const n = 23;
  return (
    <>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${-outA * 1200}px)`, filter: outA > 0.02 ? `blur(${outA * 20}px)` : undefined}}>
        <Tag T={T} at={24.55} text="1 блок" x={180} y={240} size={44} color={INK} />
        <div style={{position: 'absolute', inset: 0, transform: `scale(${pB})`, transformOrigin: '540px 460px'}}>
          <Face x={180} y={310} w={720} h={300} r={18} tile={220} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 120, color: ORANGE, opacity: ez(T, 25.0, 25.3), transform: `scale(${0.6 + 0.4 * sp(T, 25.0)})`}}>=</div>
        {Array.from({length: n}, (_, i) => {
          const col = i % 4, row = Math.floor(i / 4);
          const p = sp(T, 25.4 + i * 0.04, {damping: 12, stiffness: 220});
          return <Face key={i} x={116 + col * 216} y={820 + row * 78} w={200} h={62} mat="brick" r={8} tile={100} style={{transform: `translateY(${(1 - p) * -60}px) scale(${p})`, opacity: Math.min(1, p * 2)}} />;
        })}
        <div style={{position: 'absolute', left: 0, right: 0, top: 1340, display: 'flex', justifyContent: 'center'}}>
          <Roller T={T} at={25.65} to={23} size={240} />
        </div>
        <Tag T={T} at={26.0} text="кирпича" x={410} y={1600} size={60} color={INK} />
      </div>
      {/* стена растёт */}
      {T > 26.8 && (
        <>
          <Kinetic T={T} at={27.0} words={[{w: 'Стены'}, {w: 'растут'}, {w: 'быстрее.', c: ORANGE}]} size={100} y={230} stagger={0.1} />
          <div style={{position: 'absolute', left: 82, top: 600, width: 916, height: 1000, overflow: 'hidden'}}>
            {Array.from({length: 7}, (_, r) =>
              [0, 1, 2, 3].map((k) => {
                const at = 27.05 + r * 0.17 + k * 0.035;
                const p = sp(T, at, {damping: 13, stiffness: 260});
                const x = k * 308 - (r % 2 ? 154 : 0);
                const y = 1000 - (r + 1) * 133;
                return <Face key={r + '-' + k} x={x} y={y - (1 - p) * 500} w={300} h={125} r={10} tile={180} style={{opacity: T > at ? 1 : 0}} />;
              }),
            )}
          </div>
          <Shadow x={540} y={1610} w={980} o={0.25} />
        </>
      )}
    </>
  );
};

// ===================== S8: вода, гниение, мороз =====================
const FeatureCard: React.FC<{T: number; at: number; y: number; tag: string; children: React.ReactNode; vis: React.ReactNode}> = ({T, at, y, tag, children, vis}) => {
  const xOf = (t: number): [number, number] => [(1 - sp(t, at - 0.1, {damping: 18, stiffness: 140})) * 1100, 0];
  const [x] = xOf(T);
  const [bx] = velBlur(xOf, T, 0.5);
  return (
    <MB bx={bx} style={{transform: `translateX(${x}px)`}}>
      <Card x={90} y={y} w={900} h={420} r={56}>
        <Tag T={T} at={at} text={tag} x={50} y={40} />
        <div style={{position: 'absolute', left: 50, top: 110, width: 470}}>{children}</div>
        <div style={{position: 'absolute', left: 520, top: 0, width: 380, height: 420}}>{vis}</div>
      </Card>
    </MB>
  );
};
const big = (s: string, c = INK) => <div style={{fontFamily: FONT, fontWeight: 780, fontSize: 64, lineHeight: 1.05, letterSpacing: '-0.03em', color: c}}>{s}</div>;

export const S8: React.FC<P> = ({T}) => {
  // капля
  const dt = (T - 29.3) % 1.3;
  const dropY = T < 29.3 ? -100 : dt < 0.55 ? lerp(40, 225, (dt / 0.55) ** 2) : 225 - Math.sin(((dt - 0.55) / 0.75) * Math.PI) * 70 * (1 - (dt - 0.55) / 0.75);
  const squash = dt > 0.5 && dt < 0.65 ? 0.7 : 1;
  const chk = ez(T, 30.5, 31.0, OUT);
  return (
    <>
      <FeatureCard T={T} at={29.1} y={240} tag="Влага" vis={
        <>
          <Face x={40} y={270} w={300} h={110} r={14} tile={160} />
          <svg width={60} height={80} viewBox="0 0 44 54" style={{position: 'absolute', left: 160, top: dropY, transform: `scale(${1 / squash},${squash})`, transformOrigin: '50% 100%'}}>
            <path d="M22 2 C30 16 40 26 40 36 A18 18 0 0 1 4 36 C4 26 14 16 22 2Z" fill="#4DA3FF" />
            <ellipse cx={15} cy={34} rx={4} ry={7} fill="#fff" opacity={0.6} />
          </svg>
        </>
      }>
        {big('Почти не')}
        {big('впитывает', ORANGE)}
        {big('воду')}
      </FeatureCard>
      <FeatureCard T={T} at={30.15} y={720} tag="Биостойкость" vis={
        <svg width={380} height={420} viewBox="0 0 380 420">
          <path d="M190 70 L290 110 L290 210 C290 280 240 320 190 345 C140 320 90 280 90 210 L90 110 Z" fill="#EFEAE3" stroke="#D9D1C6" strokeWidth={6} />
          <path d="M140 205 L180 245 L250 165" fill="none" stroke={ORANGE} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={200} strokeDashoffset={200 * (1 - chk)} />
        </svg>
      }>
        {big('Не')}
        {big('гниёт', ORANGE)}
      </FeatureCard>
      <FeatureCard T={T} at={30.8} y={1200} tag="Морозостойкость" vis={
        <svg width={380} height={420} viewBox="-190 -210 380 420">
          <g transform={`rotate(${(T - 30.8) * 40})`} stroke="#7DB7F0" strokeWidth={14} strokeLinecap="round" fill="none">
            {[0, 60, 120].map((a) => (
              <g key={a} transform={`rotate(${a})`}>
                <line x1={0} y1={-120} x2={0} y2={120} />
                <path d="M-30 -95 L0 -70 L30 -95 M-30 95 L0 70 L30 95" />
              </g>
            ))}
          </g>
        </svg>
      }>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 16}}>
          <span style={{fontFamily: FONT, fontWeight: 700, fontSize: 54, color: INK}}>до</span>
          <Roller T={T} at={31.45} to={100} size={130} />
        </div>
        <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 40, color: GREY, marginTop: 6}}>циклов заморозки</div>
      </FeatureCard>
    </>
  );
};

// ===================== S9: пилится ножовкой =====================
export const S9: React.FC<P> = ({T}) => {
  const cut = ez(T, 33.55, 34.85, Easing.linear);
  const split = sp(T, 34.9, {damping: 11, stiffness: 120});
  const saw = Math.sin((T - 33.4) * Math.PI * 2 * 2.6) * 90;
  const sawOut = ez(T, 34.85, 35.2, IN);
  const cx = 540, cy = 900;
  const dust = Array.from({length: 26}, (_, i) => i);
  return (
    <>
      <Shadow x={cx} y={cy + 190} w={760} o={0.3} />
      {split <= 0.001 ? (
        <Cuboid w={640} h={250} d={300} ry={24} rx={-22} style={{left: cx, top: cy}} />
      ) : (
        <>
          <Cuboid w={318} h={250} d={300} ry={24 - split * 6} rx={-22} rz={-split * 3} style={{left: cx - 160 * 0.92 - split * 70, top: cy + 10 * split}} />
          <Cuboid w={318} h={250} d={300} ry={24 + split * 6} rx={-22} rz={split * 3} style={{left: cx + 160 * 0.92 + split * 70, top: cy + 10 * split}} />
        </>
      )}
      {/* пропил */}
      {split <= 0.001 && <div style={{position: 'absolute', left: cx - 4, top: cy - 175, width: 8, height: 120 * cut + 10, background: 'rgba(60,50,40,0.45)', borderRadius: 4, opacity: cut > 0 ? 1 : 0}} />}
      {/* пыль */}
      {dust.map((i) => {
        const t0 = 33.6 + i * 0.045;
        const t = T - t0;
        if (t < 0 || t > 0.9) return null;
        const vx = (rnd(i) - 0.5) * 500, vy = -200 - rnd(i + 4) * 300;
        return <div key={i} style={{position: 'absolute', left: cx + vx * t, top: cy - 150 + vy * t + 900 * t * t, width: 10, height: 10, borderRadius: 5, background: '#fff', opacity: 1 - t / 0.9}} />;
      })}
      {/* ножовка */}
      <div style={{position: 'absolute', left: cx + saw * 0.9 - 40, top: cy - 250 + cut * 130 - sawOut * 600, transform: 'rotate(-12deg)', opacity: 1 - sawOut, filter: 'blur(0.8px)'}}>
        <svg width={760} height={200} viewBox="0 0 760 200" style={{position: 'absolute', left: -380, top: -60}}>
          <path d="M40 70 L520 40 L520 120 L40 120 Z" fill="#D7DDE3" stroke="#AEB7C0" strokeWidth={4} />
          <path d={Array.from({length: 24}, (_, k) => `M${44 + k * 20} 120 l10 14 l10 -14`).join(' ')} fill="#AEB7C0" />
          <path d="M510 30 C560 20 640 20 690 50 L700 140 C650 150 560 150 515 130 Z" fill={ORANGE} />
          <rect x={570} y={60} width={90} height={46} rx={23} fill="#F6F3EF" />
        </svg>
      </div>
      <Kinetic T={T} at={33.4} words={[{w: 'А'}, {w: 'пилится'}, {w: 'обычной'}, {w: 'ножовкой.', c: ORANGE}]} size={96} y={1300} stagger={0.12} />
    </>
  );
};

// ===================== S10: Тёплый. Лёгкий. Быстрый. =====================
export const S10: React.FC<P> = ({T}) => {
  const grow = sp(T, 35.4, {damping: 16, stiffness: 90});
  const shrink = ez(T, 37.95, 38.4, Easing.bezier(0.7, 0, 0.3, 1));
  const r = grow * 1250 * (1 - shrink);
  const wob = (k: number) => 1 + Math.sin(T * 5 + k) * 0.03;
  const words = [
    {w: 'Тёплый.', at: 35.5},
    {w: 'Лёгкий.', at: 36.25},
    {w: 'Быстрый.', at: 37.2},
  ];
  const nVis = words.reduce((s, w) => s + sp(T, w.at, {damping: 16, stiffness: 150}), 0);
  return (
    <>
      <div style={{position: 'absolute', left: 540 - r, top: 900 - r * 1.05, width: 2 * r * wob(1), height: 2 * r * 1.05 * wob(2), borderRadius: '47% 53% 50% 50%', background: 'radial-gradient(circle at 40% 35%, #FF9A4D, #FF6A13 55%, #F0520A)'}} />
      <div style={{position: 'absolute', inset: 0, opacity: 1 - ez(T, 37.85, 38.1)}}>
        {words.map((w, i) => {
          const p = sp(T, w.at, {damping: 13, stiffness: 190});
          if (p <= 0) return null;
          const raw = ez(T, w.at, w.at + 0.25, OUT);
          const y = 900 + (i - (nVis - 1) / 2) * 230 - 115;
          return (
            <div key={i} style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: FONT, fontWeight: 850, fontSize: 190, letterSpacing: '-0.045em', lineHeight: 1.1, color: '#FFF8F2', transform: `scale(${lerp(1.5, 1, p)})`, opacity: Math.min(1, raw * 1.5), filter: raw < 1 ? `blur(${(1 - raw) * 16}px)` : undefined}}>
              {w.w}
            </div>
          );
        })}
      </div>
    </>
  );
};

// ===================== S11: финал =====================
export const S11: React.FC<P> = ({T}) => {
  const p = sp(T, 38.1, {damping: 12, stiffness: 110});
  const push = lerp(1, 1.06, ez(T, 38.1, 45, Easing.linear));
  const draw = ez(T, 39.2, 40.6, Easing.bezier(0.6, 0, 0.2, 1));
  const glow = ez(T, 40.4, 41.4);
  const housePath = 'M190 700 L190 380 L540 120 L890 380 L890 700';
  return (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '540px 800px'}}>
      <div style={{position: 'absolute', left: 140, top: 300, width: 800, height: 700, borderRadius: '50%', background: `radial-gradient(ellipse, rgba(255,140,50,${0.45 * glow}), rgba(255,140,50,0) 70%)`}} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={housePath} fill="none" stroke={ORANGE} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        <line x1={140} x2={940} y1={706} y2={706} stroke="rgba(30,29,27,0.25)" strokeWidth={4} strokeDasharray={1} pathLength={1} strokeDashoffset={1 - ez(T, 38.6, 39.4, OUT)} />
      </svg>
      <Shadow x={540} y={700} w={560 * p} o={0.3} />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${p})`, transformOrigin: '540px 600px'}}>
        <Cuboid w={500} h={210} d={250} ry={18 + (T - 38) * 9} rx={-18} style={{left: 540, top: 570}} />
      </div>
      <Kinetic T={T} at={38.15} words={chars('Полистиролбетон', 10)} size={100} gap={0} stagger={0.03} y={860} weight={830} />
      <Kinetic T={T} at={39.25} words={[{w: 'стены,'}, {w: 'в'}, {w: 'которых'}, {w: 'уютно.', c: ORANGE}]} size={74} weight={620} color={GREY} y={1010} stagger={0.12} />
    </div>
  );
};
