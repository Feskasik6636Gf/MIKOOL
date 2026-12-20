import React, {useMemo} from 'react';
import {Easing} from 'remotion';
import * as THREE from 'three';
import {clamp, ez, FONT, GREY, IN, INK, Kinetic, lerp, ORANGE, OUT, rnd, Roller, sp, Tag} from './lib';
import {Pill} from './scenes';
import {Brick, camBlur, House, Model, Particles, PSB, Stage, useMats, V3} from './three';

type P = {T: number};
const chars = (s: string, accentFrom = 99) => s.split('').map((c, i) => ({w: c, c: i >= accentFrom ? ORANGE : undefined}));
const orbit = (r: number, ang: number, y: number, c: V3 = [0, 0, 0]): V3 => [c[0] + Math.sin(ang) * r, y, c[2] + Math.cos(ang) * r];
const IO = Easing.bezier(0.75, 0, 0.25, 1);
const dropIn = (T: number, at: number, h = 1.2) => (1 - Math.min(1, sp(T, at, {damping: 14, stiffness: 260}))) * h;

// ===================== S1: Тёплый дом. Лёгкие стены. Быстрая стройка. =====================
const S1World: React.FC<P> = ({T}) => {
  const mats = useMats();
  const fl = Math.sin(T * 2.4) * 0.03;
  const lift = (1 - sp(T, 2.0, {damping: 12, stiffness: 90})) * -0.25;
  return (
    <>
      {/* дом */}
      <group position={[0, 0, 0]} scale={0.3} rotation={[0, 0.2, 0]}>
        <House mats={mats} build={ez(T, 0.05, 1.0, Easing.linear)} glowK={ez(T, 1.0, 1.6)} roofK={sp(T, 0.85, {damping: 13, stiffness: 160})} />
      </group>
      {/* лёгкий блок парит */}
      <PSB mats={mats} hero pos={[4, 0.42 + fl + lift, 0]} rot={[0.12, -0.5 + (T - 2) * 0.5, 0.06]} />
      {/* быстрая стройка */}
      <group position={[8, 0, 0]} rotation={[0, -0.3, 0]} scale={0.5}>
        {Array.from({length: 4}, (_, r) =>
          [0, 1, 2].map((k) => {
            const at = 3.68 + r * 0.2 + k * 0.05;
            if (T < at) return null;
            const x = (k - 1) * 0.606 + (r % 2 ? 0.3 : 0);
            return <PSB key={r + '-' + k} mats={mats} seed={r * 3 + k} pos={[x, 0.15 + r * 0.306 + dropIn(T, at), 0]} w={0.6} />;
          }),
        )}
      </group>
    </>
  );
};
export const S1: React.FC<P> = ({T}) => {
  const camAt = (t: number): V3 => {
    const x = 4 * ez(t, 1.85, 2.25, IO) + 4 * ez(t, 3.42, 3.82, IO);
    const o = orbit(4.3, 0.45 + t * 0.03, 1.35);
    return [x + o[0], o[1] + Math.sin(t * 0.8) * 0.03, o[2]];
  };
  const look = (t: number): V3 => {
    const x = 4 * ez(t, 1.85, 2.25, IO) + 4 * ez(t, 3.42, 3.82, IO);
    return [x, 0.0, 0];
  };
  const items = [
    {at: 0.8, next: 2.0, words: [{w: 'Тёплый', c: ORANGE}, {w: 'дом.'}], tag: 'Тепло'},
    {at: 2.08, next: 3.6, words: [{w: 'Лёгкие', c: ORANGE}, {w: 'стены.'}], tag: 'Вес'},
    {at: 3.67, next: 99, words: [{w: 'Быстрая', c: ORANGE}, {w: 'стройка.'}], tag: 'Скорость'},
  ];
  return (
    <>
      <Stage cam={camAt(T)} look={look(T)} fov={30} blur={camBlur(camAt, T, 4.3, 30, 0.35)} shadowBox={12}>
        <S1World T={T} />
      </Stage>
      {items.map((it, i) => (T < it.at - 0.1 || T > it.next + 0.4 ? null : (
        <React.Fragment key={i}>
          <Tag T={T} at={it.at} text={it.tag} x={70} y={200} size={40} />
          <Kinetic T={T} at={it.at} words={it.words} size={112} y={1300} out={it.next < 50 ? it.next - 0.1 : undefined} />
        </React.Fragment>
      )))}
    </>
  );
};

// ===================== S2: Всё это — полистиролбетон =====================
const S2World: React.FC<P> = ({T}) => {
  const mats = useMats();
  const p = sp(T, 4.95, {damping: 11, stiffness: 190});
  const y = lerp(2.2, 0.15, Math.min(1, p));
  const land = 5.13;
  const dust = Array.from({length: 140}, (_, i) => {
    const t = T - land - rnd(i) * 0.05;
    if (t < 0 || t > 1.4) return {p: [0, -1, 0] as V3, r: 0};
    const a = rnd(i + 3) * Math.PI * 2, v = 0.4 + rnd(i + 7) * 0.9;
    const dd = v * 0.35 * (1 - Math.exp(-t * 3));
    return {p: [Math.cos(a) * (0.3 + dd), 0.01 + rnd(i + 9) * 0.08 * Math.exp(-t * 2) + t * 0.02, Math.sin(a) * (0.15 + dd)] as V3, r: 0.005 * (1 - t / 1.4)};
  });
  return (
    <>
      <PSB mats={mats} hero pos={[0, y, 0]} rot={[0, -0.45 + (T - 4.9) * 0.12, 0]} />
      <Particles items={dust} material={mats.bead} />
    </>
  );
};
export const S2: React.FC<P> = ({T}) => {
  const camAt = (t: number): V3 => orbit(3.1 - ez(t, 4.9, 7.5) * 0.35, 0.55 + (t - 4.9) * 0.08, 1.05);
  const shake = Math.max(0, 1 - (T - 5.13) * 6) * (T > 5.13 ? 1 : 0) * 0.012;
  const c = camAt(T);
  return (
    <>
      <Stage cam={[c[0], c[1] + Math.sin(T * 90) * shake, c[2]]} look={[0, -0.12, 0]} fov={30}>
        <S2World T={T} />
      </Stage>
      <Kinetic T={T} at={4.92} words={[{w: 'Всё'}, {w: 'это'}, {w: '—'}]} size={60} weight={560} color={GREY} y={1180} />
      <Kinetic T={T} at={5.85} words={chars('Полистиролбетон.', 10)} size={98} gap={0} stagger={0.028} y={1270} weight={820} />
    </>
  );
};

// ===================== S3: состав и заливка =====================
const S3World: React.FC<P> = ({T}) => {
  const mats = useMats();
  const water = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#7fb9e6', roughness: 0.04, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.88}), []);
  const pop = (at: number) => Math.max(0.0001, sp(T, at, {damping: 11, stiffness: 170}));
  const pile = useMemo(
    () =>
      Array.from({length: 520}, (_, i) => {
        const a = rnd(i) * Math.PI * 2, rr = Math.sqrt(rnd(i + 1)) * 0.2;
        const h = 0.13 * (1 - rr / 0.2);
        return {p: [Math.cos(a) * rr, 0.006 + rnd(i + 2) * h, Math.sin(a) * rr] as V3, r: 0.006 + rnd(i + 3) * 0.004};
      }),
    [],
  );
  // форма и заливка
  const fill = ez(T, 10.05, 11.6, Easing.bezier(0.3, 0, 0.3, 1));
  const open = ez(T, 11.55, 11.95, IN);
  const rain = Array.from({length: 260}, (_, i) => {
    const t0 = 9.95 + (i / 260) * 1.6;
    const t = T - t0;
    const lvl = 0.3 * ez(t0 + 0.4, 10.05, 11.6, Easing.bezier(0.3, 0, 0.3, 1));
    const y = 1.3 - 4.9 * t * t;
    if (t < 0 || y < lvl) return {p: [0, -1, 0] as V3, r: 0};
    return {p: [1.5 + (rnd(i) - 0.5) * 0.52, y, (rnd(i + 5) - 0.5) * 0.2] as V3, r: 0.007 + rnd(i + 9) * 0.004};
  });
  return (
    <>
      <group position={[-0.55, 0, 0]} scale={pop(8.45)}>
        <Model name="cement_bag" rot={[0, 0.5, 0]} scale={0.85} />
      </group>
      <group position={[0, 0, 0.05]} scale={pop(9.2)}>
        <Model name="wooden_bucket_01" scale={0.8} />
        <mesh position={[0, 0.22, 0]} rotation-x={-Math.PI / 2} material={water}>
          <circleGeometry args={[0.13, 48]} />
        </mesh>
      </group>
      <group position={[0.55, 0, 0]} scale={pop(9.85)}>
        <Particles items={pile} material={mats.bead} />
      </group>
      {/* форма */}
      <group position={[1.5, 0, 0]}>
        {[
          [0, 0.17, 0.14, 0.64, 0.34, 0.02, 1],
          [0, 0.17, -0.14, 0.64, 0.34, 0.02, -1],
          [0.31, 0.17, 0, 0.02, 0.34, 0.26, 1],
          [-0.31, 0.17, 0, 0.02, 0.34, 0.26, -1],
        ].map(([x, y, z, w, h, d, s], i) => (
          <mesh key={i} position={[x + (i > 1 ? s * open * 0.3 : 0), y - open * 0.05, z + (i < 2 ? s * open * 0.3 : 0)]} rotation={[i < 2 ? s * open * 1.2 : 0, 0, i > 1 ? -s * open * 1.2 : 0]} material={mats.steel} castShadow receiveShadow>
            <boxGeometry args={[w, h, d]} />
          </mesh>
        ))}
        {fill > 0.001 && <PSB mats={mats} hero w={0.6} h={0.3 * fill} d={0.25} pos={[0, 0.15 * fill, 0]} faces="xXyzZ" />}
      </group>
      <Particles items={rain} material={mats.bead} />
    </>
  );
};
export const S3: React.FC<P> = ({T}) => {
  const camAt = (t: number): V3 => {
    const x = lerp(-0.55, 0, ez(t, 9.0, 9.4, IO));
    const x2 = lerp(x, 0.55, ez(t, 9.65, 10.05, IO));
    const x3 = lerp(x2, 1.5, ez(t, 10.05, 10.55, IO));
    return [x3 + 0.7, 1.55 - ez(t, 10.05, 10.6) * 0.1, 2.9];
  };
  const lookAt = (t: number): V3 => {
    const c = camAt(t);
    return [c[0] - 0.7, 0.5, 0];
  };
  return (
    <>
      <Stage cam={camAt(T)} look={lookAt(T)} fov={32} blur={camBlur(camAt, T, 3, 32, 0.35)} shadowBox={4}>
        <S3World T={T} />
      </Stage>
      <Kinetic T={T} at={7.6} words={[{w: 'Внутри'}, {w: '—', c: ORANGE}]} size={110} y={190} />
      <Pill T={T} at={8.45} y={400} label="Цемент" icon={<div style={{width: 44, height: 44, borderRadius: 22, background: 'radial-gradient(circle at 35% 30%,#BDB7AE,#8F887E)'}} />} />
      <Pill T={T} at={9.2} y={550} label="Вода" icon={<svg width={44} height={54} viewBox="0 0 44 54"><path d="M22 2 C30 16 40 26 40 36 A18 18 0 0 1 4 36 C4 26 14 16 22 2Z" fill="#4DA3FF" /></svg>} />
      <Pill T={T} at={9.85} y={700} label="Гранулы пенополистирола" icon={<svg width={56} height={56} viewBox="0 0 56 56">{[[18, 20, 12], [38, 22, 10], [28, 38, 13]].map(([x, y, r], k) => <circle key={k} cx={x} cy={y} r={r} fill="#F4F1EC" stroke="#D7D1C8" strokeWidth={2} />)}</svg>} />
      <Tag T={T} at={10.3} text="миллионы гранул" x={70} y={1700} size={44} />
    </>
  );
};

// ===================== S4: одна гранула = воздух =====================
export const S4World: React.FC<P> = ({T}) => {
  const mats = useMats();
  const cut = ez(T, 13.25, 13.95, OUT);
  const warm = ez(T, 14.9, 16.0);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.6), []);
  plane.constant = lerp(0.6, 0.0, cut);
  const shell = useMemo(() => new THREE.MeshStandardMaterial({color: '#f7f6f2', roughness: 0.72, side: THREE.DoubleSide, clippingPlanes: [plane]}), [plane]);
  const cellMat = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#eef5ff', roughness: 0.12, transparent: true, opacity: 0.5, clearcoat: 1}), []);
  const cold = useMemo(() => new THREE.MeshStandardMaterial({color: '#8cc4ff', emissive: '#5aa8ff', emissiveIntensity: 1.2}), []);
  const R = 0.5;
  const cells = useMemo(
    () =>
      Array.from({length: 90}, (_, i) => {
        const v = new THREE.Vector3(rnd(i) - 0.5, rnd(i + 1) - 0.5, rnd(i + 2) - 0.5).normalize().multiplyScalar(Math.cbrt(rnd(i + 3)) * (R - 0.07));
        return {p: v, r: 0.035 + rnd(i + 4) * 0.05};
      }),
    [],
  );
  const items = cells
    .filter((c) => c.p.z < plane.constant + 0.02)
    .map((c, i) => ({p: [c.p.x + Math.sin(T * 1.7 + i) * 0.006, 0.62 + c.p.y + Math.cos(T * 1.3 + i) * 0.006, c.p.z] as V3, r: c.r * cut}));
  const coldP = T < 15.0 ? [] : Array.from({length: 10}, (_, k) => {
    const t = ((T - 15.0) * 0.7 + k * 0.1) % 1;
    const ang = (k / 10) * Math.PI * 2;
    const dist = t < 0.55 ? lerp(1.4, R + 0.03, t / 0.55) : lerp(R + 0.03, 1.2, (t - 0.55) / 0.45);
    return {p: [Math.cos(ang) * dist, 0.62 + Math.sin(ang) * dist * 0.8, 0.1] as V3, r: 0.02 * Math.sin(t * Math.PI)};
  });
  const s = Math.min(1, sp(T, 12.15, {damping: 12, stiffness: 110}));
  return (
    <>
      <group scale={s}>
        <mesh position={[0, 0.62, 0]} material={shell} castShadow>
          <sphereGeometry args={[R, 96, 64]} />
        </mesh>
        <Particles items={items} material={cellMat} />
        <pointLight position={[0, 0.62, 0.05]} intensity={warm * 4} distance={2} color="#ff8a2a" />
        <mesh position={[0, 0.62, 0]}>
          <sphereGeometry args={[0.12 * warm + 0.0001, 24, 16]} />
          <meshBasicMaterial color="#ffb060" transparent opacity={0.6 * warm} />
        </mesh>
      </group>
      <Particles items={coldP} material={cold} />
    </>
  );
};
export const S4: React.FC<P> = ({T}) => {
  const camAt = (t: number): V3 => orbit(4.8 - ez(t, 12.1, 17) * 0.4, 0.35 + (t - 12) * 0.05, 1.1);
  return (
    <>
      <Stage cam={camAt(T)} look={[0, 0.3, 0]} fov={32} keyInt={2.0}>
        <S4World T={T} />
      </Stage>
      <Tag T={T} at={12.6} text="Одна гранула" x={70} y={200} size={44} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1170, display: 'flex', justifyContent: 'center', opacity: 1 - ez(T, 14.7, 14.95)}}>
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

// ===================== S5: тепло: кирпич vs ПСБ =====================
const S5World: React.FC<P> = ({T}) => {
  const mats = useMats();
  const heat = useMemo(() => new THREE.MeshStandardMaterial({color: '#ff8a2a', emissive: '#ff6a13', emissiveIntensity: 2.5}), []);
  const appear = (at: number) => Math.min(1, sp(T, at, {damping: 14, stiffness: 150}));
  const parts: {p: V3; r: number}[] = [];
  if (T > 17.6)
    for (const [cx, pass] of [[-0.36, true], [0.36, false]] as [number, boolean][])
      for (let k = 0; k < 26; k++) {
        const ph = ((T - 17.6) * 0.55 + k / 26) % 1;
        let z = lerp(-0.9, 1.0, ph);
        let r = 0.016 * Math.sin(Math.min(1, ph * 1.2) * Math.PI);
        if (!pass && z > -0.14) r *= k % 7 === 0 ? 0.35 : 0;
        if (!pass && z > -0.14 && k % 7 === 0) z = Math.min(z, 0.4);
        parts.push({p: [cx + (rnd(k) - 0.5) * 0.4, 0.08 + rnd(k + 3) * 0.55, z], r});
      }
  return (
    <>
      <group position={[-0.36, 0, 0]} scale={[1, appear(17.5), 1]}>
        <mesh position={[0, 0.34, 0]} castShadow receiveShadow material={mats.brickWall}>
          <boxGeometry args={[0.6, 0.68, 0.25]} />
        </mesh>
      </group>
      <group position={[0.36, 0, 0]} scale={[1, appear(17.62), 1]}>
        <PSB mats={mats} w={0.6} h={0.68} d={0.25} pos={[0, 0.34, 0]} />
      </group>
      <pointLight position={[0, 0.4, -0.7]} intensity={ez(T, 17.5, 18.2) * 5} distance={2.5} color="#ff7a20" />
      <Particles items={parts} material={heat} />
    </>
  );
};
export const S5: React.FC<P> = ({T}) => {
  const camAt = (t: number): V3 => [0.15 + (t - 17) * 0.05, 1.55, 4.3];
  return (
    <>
      <Stage cam={camAt(T)} look={[0.0, 0.2, 0]} fov={30}>
        <S5World T={T} />
      </Stage>
      <Kinetic T={T} at={17.2} words={[{w: 'Держит'}, {w: 'тепло', c: ORANGE}]} size={104} y={200} />
      {[{x: 300, t: 'Кирпич', s: 'тепло уходит', c: '#C2410C'}, {x: 790, t: 'Полистиролбетон', s: 'тепло остаётся', c: '#3E8E5A'}].map((c, i) => (
        <React.Fragment key={i}>
          <div style={{position: 'absolute', left: c.x - 230, width: 460, top: 400, textAlign: 'center', fontFamily: FONT, fontWeight: 650, fontSize: 40, color: INK, opacity: ez(T, 17.5 + i * 0.12, 17.9 + i * 0.12)}}>{c.t}</div>
          <div style={{position: 'absolute', left: c.x - 230, width: 460, top: 1185, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 36, color: c.c, opacity: ez(T, 18.4 + i * 0.2, 18.8 + i * 0.2)}}>{c.s}</div>
        </React.Fragment>
      ))}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1300, display: 'flex', justifyContent: 'center'}}>
        <Roller T={T} at={19.0} to={4} size={300} prefix="×" />
      </div>
      <Kinetic T={T} at={19.65} words={[{w: 'лучше'}, {w: 'кирпича'}]} size={70} weight={600} color={GREY} y={1640} />
    </>
  );
};

// ===================== S6: весы =====================
export const S6World: React.FC<P> = ({T}) => {
  const mats = useMats();
  const th = sp(T, 21.5, {damping: 7, stiffness: 55}) * 0.17;
  const L = 0.62, py = 1.0;
  const ends = [-1, 1].map((s) => [s * L * Math.cos(th), py - s * L * Math.sin(th)] as [number, number]);
  return (
    <group>
      <mesh position={[0, 0.02, 0]} material={mats.darkMetal} castShadow receiveShadow><cylinderGeometry args={[0.28, 0.3, 0.04, 48]} /></mesh>
      <mesh position={[0, 0.51, 0]} material={mats.metal} castShadow><cylinderGeometry args={[0.022, 0.03, 0.98, 24]} /></mesh>
      <mesh position={[0, py, 0]} material={mats.metal}><sphereGeometry args={[0.04, 24, 16]} /></mesh>
      <mesh position={[0, py, 0]} rotation={[0, 0, -th]} material={mats.metal} castShadow><boxGeometry args={[2 * L + 0.06, 0.03, 0.04]} /></mesh>
      {ends.map(([x, y], i) => (
        <group key={i} position={[x, y, 0]}>
          {[0, 1, 2].map((k) => {
            const a = (k / 3) * Math.PI * 2;
            const bx = Math.cos(a) * 0.17, bz = Math.sin(a) * 0.17, len = Math.hypot(bx, 0.42, bz);
            const dir = new THREE.Vector3(bx, -0.42, bz).normalize();
            const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
            return (
              <mesh key={k} position={[bx / 2, -0.21, bz / 2]} quaternion={q} material={mats.metal}>
                <cylinderGeometry args={[0.003, 0.003, len, 6]} />
              </mesh>
            );
          })}
          <mesh position={[0, -0.43, 0]} material={mats.metal} castShadow receiveShadow><cylinderGeometry args={[0.2, 0.19, 0.02, 48]} /></mesh>
          {i === 0 ? (
            <PSB mats={mats} w={0.24} h={0.24} d={0.24} pos={[0, -0.42 + 0.12, 0]} rot={[0, 0.3, 0]} hero />
          ) : (
            <group position={[0, -0.42, 0]} rotation={[0, -0.25, 0]}>
              {Array.from({length: 8}, (_, j) => {
                const lay = Math.floor(j / 2), side = j % 2;
                return <Brick key={j} mats={mats} seed={40 + j} pos={lay % 2 ? [(side - 0.5) * 0.125, 0.033 + lay * 0.066, 0] : [0, 0.033 + lay * 0.066, (side - 0.5) * 0.125]} rot={[0, lay % 2 ? Math.PI / 2 : 0, 0]} />;
              })}
            </group>
          )}
        </group>
      ))}
    </group>
  );
};
export const S6: React.FC<P> = ({T}) => {
  const camAt = (t: number): V3 => orbit(6.6, 0.18 - (t - 20.8) * 0.04, 1.5);
  return (
    <>
      <Stage cam={camAt(T)} look={[0, 0.78, 0]} fov={30} shadowBox={3} zoom={1.02}>
        <S6World T={T} />
      </Stage>
      <div style={{position: 'absolute', left: 0, right: 0, top: 160, display: 'flex', justifyContent: 'center'}}>
        <Roller T={T} at={21.15} to={3} size={260} prefix="×" />
      </div>
      <Kinetic T={T} at={21.55} words={[{w: 'легче', c: ORANGE}, {w: 'кирпича'}]} size={92} y={450} />
      <Tag T={T} at={21.8} text="≈500 кг/м³" x={130} y={1040} size={44} color={INK} />
      <Tag T={T} at={21.9} text="≈1800 кг/м³" x={740} y={1180} size={44} color={INK} />
      <Kinetic T={T} at={22.6} words={[{w: 'меньше', c: ORANGE}, {w: 'нагрузка'}, {w: 'на'}, {w: 'фундамент'}]} size={58} weight={650} y={1720} />
    </>
  );
};

// ===================== S7: 1 блок = 23 кирпича; стена растёт =====================
const S7World: React.FC<P> = ({T}) => {
  const mats = useMats();
  const bricks: React.ReactNode[] = [];
  for (let i = 0; i < 23; i++) {
    const layer = Math.floor(i / 3), k = i % 3;
    const at = 25.4 + i * 0.04;
    if (T < at) continue;
    const rotY = 0;
    const pos: V3 = [0.42 + (layer % 2 ? 0.012 : -0.012), 0.033 + layer * 0.067, (k - 1) * 0.126];
    bricks.push(<Brick key={i} mats={mats} seed={i} pos={[pos[0], pos[1] + dropIn(T, at, 0.8), pos[2]]} rot={[0, rotY + (rnd(i) - 0.5) * 0.04, 0]} />);
  }
  const wall: React.ReactNode[] = [];
  if (T > 26.6)
    for (let r = 0; r < 7; r++)
      for (let k = 0; k < 5; k++) {
        const at = 27.05 + r * 0.17 + k * 0.03;
        if (T < at) continue;
        const off = r % 2 ? 0.3 : 0;
        const x = -1.2 + k * 0.606 + off;
        if (x > 1.25) continue;
        wall.push(<PSB key={r + '-' + k} mats={mats} seed={r * 5 + k} pos={[4 + x, 0.15 + r * 0.306 + dropIn(T, at, 1.5), 0]} />);
      }
  return (
    <>
      <PSB mats={mats} hero pos={[-0.38, 0.15 + dropIn(T, 24.55, 0.6), 0]} rot={[0, 0.25, 0]} />
      {bricks}
      {wall}
    </>
  );
};
export const S7: React.FC<P> = ({T}) => {
  const camAt = (t: number): V3 => {
    const k = ez(t, 26.75, 27.2, IO);
    const a: V3 = [0.15, 1.45, 4.6];
    const b: V3 = [5.6 + (t - 27) * 0.1, 1.2 + ez(t, 27.0, 28.6) * 1.4, 8.6];
    return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  };
  const lookAt = (t: number): V3 => {
    const k = ez(t, 26.75, 27.2, IO);
    return [lerp(0.02, 4, k), lerp(0.12, 0.2 + ez(t, 27.0, 28.6) * 0.9, k), 0];
  };
  const outA = ez(T, 26.7, 26.95, IN);
  return (
    <>
      <Stage cam={camAt(T)} look={lookAt(T)} fov={30} blur={camBlur(camAt, T, 6, 30, 0.12)} shadowBox={6}>
        <S7World T={T} />
      </Stage>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - outA}}>
        <Tag T={T} at={24.55} text="1 блок" x={210} y={1150} size={48} color={INK} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 1280, display: 'flex', justifyContent: 'center'}}>
          <Roller T={T} at={25.65} to={23} size={240} />
        </div>
        <Tag T={T} at={26.0} text="кирпича" x={420} y={1540} size={60} color={INK} />
      </div>
      {T > 26.8 && <Kinetic T={T} at={27.0} words={[{w: 'Стены'}, {w: 'растут'}, {w: 'быстрее.', c: ORANGE}]} size={100} y={1380} stagger={0.1} />}
    </>
  );
};

// ===================== S8: вода, гниение, мороз =====================
export const S8World: React.FC<P> = ({T}) => {
  const mats = useMats();
  const drop = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#e8f4ff', roughness: 0.03, transmission: 1, thickness: 0.02, ior: 1.33, clearcoat: 1}), []);
  const frost = ez(T, 30.85, 32.6);
  mats.psbPlain.color.set('#c9d1d9').lerp(new THREE.Color('#e9f2fa'), frost * 0.7);
  // капли: падают и остаются бусинами на поверхности (не впитываются)
  const beads: React.ReactNode[] = [];
  for (let k = 0; k < 6; k++) {
    const t0 = 29.15 + k * 0.33;
    const t = T - t0;
    if (t < 0) continue;
    const x = (rnd(k) - 0.5) * 0.45, z = (rnd(k + 3) - 0.5) * 0.15;
    const yFall = 1.2 - 4.9 * t * t;
    const top = 0.3;
    if (yFall > top + 0.02) {
      beads.push(<mesh key={k} position={[x, yFall, z]} scale={[1, 1.5, 1]} material={drop}><sphereGeometry args={[0.018, 24, 16]} /></mesh>);
    } else {
      const tl = t - Math.sqrt((1.2 - top - 0.02) / 4.9);
      const wob = 1 + Math.exp(-tl * 8) * Math.sin(tl * 40) * 0.25;
      beads.push(<mesh key={k} position={[x, top + 0.008, z]} scale={[wob, 0.55 / wob, wob]} material={drop}><sphereGeometry args={[0.02, 24, 16]} /></mesh>);
    }
  }
  const snow = T < 30.8 ? [] : Array.from({length: 160}, (_, i) => {
    const t = ((T - 30.8) * 0.35 + rnd(i)) % 1;
    return {p: [(rnd(i + 1) - 0.5) * 1.6, 1.6 - t * 1.6, (rnd(i + 2) - 0.5) * 1.2] as V3, r: 0.006 * frost + 0.002};
  });
  const crystals = Array.from({length: 220}, (_, i) => ({p: [(rnd(i + 11) - 0.5) * 0.58, 0.3 + 0.002, (rnd(i + 12) - 0.5) * 0.23] as V3, r: (0.002 + rnd(i + 13) * 0.003) * (rnd(i + 14) < frost ? 1 : 0)}));
  return (
    <>
      <PSB mats={mats} hero pos={[0, 0.15, 0]} rot={[0, 0, 0]} />
      {beads}
      <Particles items={snow} material={mats.bead} />
      <Particles items={crystals} material={mats.bead} />
    </>
  );
};
export const S8: React.FC<P> = ({T}) => {
  const camAt = (t: number): V3 => orbit(2.3, 0.6 + (t - 28.6) * 0.06, 1.2);
  return (
    <>
      <Stage cam={camAt(T)} look={[0, 0.02, 0]} fov={30} keyInt={2.2}>
        <S8World T={T} />
      </Stage>
      <Pill T={T} at={29.1} y={200} label="Почти не впитывает воду" icon={<svg width={44} height={54} viewBox="0 0 44 54"><path d="M22 2 C30 16 40 26 40 36 A18 18 0 0 1 4 36 C4 26 14 16 22 2Z" fill="#4DA3FF" /></svg>} />
      <Pill T={T} at={30.2} y={350} label="Не гниёт" icon={<svg width={46} height={50} viewBox="0 0 46 50"><path d="M23 3 L41 10 L41 24 C41 36 32 43 23 47 C14 43 5 36 5 24 L5 10 Z" fill="#7BC47F" /></svg>} />
      <Pill T={T} at={30.8} y={500} label="Морозостойкость" icon={<svg width={46} height={46} viewBox="-23 -23 46 46"><g stroke="#5AA8FF" strokeWidth={4} strokeLinecap="round">{[0, 60, 120].map((a) => <line key={a} x1={0} y1={-18} x2={0} y2={18} transform={`rotate(${a})`} />)}</g></svg>} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1300, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 20}}>
        <span style={{fontFamily: FONT, fontWeight: 700, fontSize: 70, color: INK, opacity: ez(T, 31.3, 31.6)}}>до</span>
        <Roller T={T} at={31.45} to={100} size={230} />
      </div>
      <Tag T={T} at={31.9} text="циклов заморозки" x={330} y={1560} size={52} color={GREY} />
    </>
  );
};

// ===================== S9: пилится ножовкой =====================
const S9World: React.FC<P> = ({T}) => {
  const mats = useMats();
  const cut = ez(T, 33.55, 34.85, Easing.linear);
  const split = sp(T, 34.9, {damping: 11, stiffness: 120});
  const stroke = Math.sin((T - 33.4) * Math.PI * 2 * 2.6) * 0.09;
  const sawOut = ez(T, 34.85, 35.25, IN);
  const kerf = useMemo(() => new THREE.MeshStandardMaterial({color: '#4a4640', roughness: 1}), []);
  const dust = Array.from({length: 160}, (_, i) => {
    const t0 = 33.6 + (i / 160) * 1.3;
    const t = T - t0;
    if (t < 0 || t > 0.8) return {p: [0, -1, 0] as V3, r: 0};
    const vx = (rnd(i) - 0.5) * 0.5, vz = (rnd(i + 1) - 0.5) * 0.8, vy = 0.3 + rnd(i + 2) * 0.5;
    return {p: [vx * t, 0.3 - cut * 0.2 + vy * t - 2.5 * t * t, vz * t] as V3, r: 0.0035 * (1 - t / 0.8)};
  });
  const pile = Array.from({length: 260}, (_, i) => {
    const k = clamp((cut * 1.15 - i / 260) * 6, 0, 1);
    const a = rnd(i + 7) * Math.PI * 2, rr = Math.pow(rnd(i + 9), 0.7) * 0.2;
    return {p: [Math.cos(a) * rr * 0.6, 0.002, Math.sin(a) * rr + 0.18] as V3, r: 0.003 * k};
  });
  const halves = split > 0.001;
  return (
    <>
      {!halves ? (
        <>
          <PSB mats={mats} hero pos={[0, 0.15, 0]} />
          {cut > 0 && (
            <mesh position={[0, 0.3 - cut * 0.13 + 0.001, 0]} material={kerf}>
              <boxGeometry args={[0.006, cut * 0.26, 0.252]} />
            </mesh>
          )}
        </>
      ) : (
        <>
          <PSB mats={mats} hero w={0.3} pos={[-0.15 - split * 0.12, 0.15, 0]} rot={[0, -split * 0.12, 0]} seed={2} />
          <PSB mats={mats} hero w={0.3} pos={[0.15 + split * 0.12, 0.15, 0]} rot={[0, split * 0.12, 0]} seed={3} />
        </>
      )}
      <group position={[0.0, 0.385 - cut * 0.26 + sawOut * 1.2, stroke + 0.24]} rotation={[0, Math.PI, 0]}>
        <Model name="handsaw_wood" scale={1.05} />
      </group>
      <Particles items={dust} material={mats.bead} />
      <Particles items={pile} material={mats.bead} />
      {/* реквизит */}
      <group position={[-0.62, 0, 0.32]} rotation={[0, 0.7, 0]}><Model name="trowel_01" /></group>
      <group position={[0.75, 0, -0.45]} rotation={[0, -0.5, 0]}><Model name="garden_gloves_01" /></group>
      <group position={[-0.5, 0, -0.42]} rotation={[0, 0.3, 0]}><Model name="measuring_tape_01" /></group>
    </>
  );
};
export const S9: React.FC<P> = ({T}) => {
  const camAt = (t: number): V3 => orbit(2.5 - ez(t, 33.2, 35.4) * 0.25, 0.75 + (t - 33.2) * 0.06, 1.05);
  return (
    <>
      <Stage cam={camAt(T)} look={[0, 0.05, 0]} fov={32}>
        <S9World T={T} />
      </Stage>
      <Kinetic T={T} at={33.4} words={[{w: 'А'}, {w: 'пилится'}, {w: 'обычной'}, {w: 'ножовкой.', c: ORANGE}]} size={96} y={1300} stagger={0.12} />
    </>
  );
};

// ===================== S11: финал — дом из блоков =====================
const S11World: React.FC<P> = ({T}) => {
  const mats = useMats();
  return <House mats={mats} build={ez(T, 38.1, 39.4, Easing.linear)} glowK={ez(T, 40.2, 41.2)} roofK={sp(T, 39.3, {damping: 14, stiffness: 150})} />;
};
export const S11: React.FC<P> = ({T}) => {
  const camAt = (t: number): V3 => orbit(14 - ez(t, 38, 45) * 1.3, 0.55 + (t - 38) * 0.05, 3.8);
  return (
    <>
      <Stage cam={camAt(T)} look={[0, -0.3, 0]} fov={30} shadowBox={5} keyInt={2.1}>
        <S11World T={T} />
      </Stage>
      <Kinetic T={T} at={38.15} words={chars('Полистиролбетон', 10)} size={100} gap={0} stagger={0.03} y={1240} weight={830} />
      <Kinetic T={T} at={39.25} words={[{w: 'стены,'}, {w: 'в'}, {w: 'которых'}, {w: 'уютно.', c: ORANGE}]} size={74} weight={620} color={GREY} y={1390} stagger={0.12} />
    </>
  );
};

void lerp;
