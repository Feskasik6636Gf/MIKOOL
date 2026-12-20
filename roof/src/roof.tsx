// Ролик «Полистиролбетон на крышу». Время T = время ролика, голос начинается с 0.3 c.
import React, {useMemo} from 'react';
import {Easing} from 'remotion';
import * as THREE from 'three';
import {clamp, ez, FONT, GREY, IN, INK, Kinetic, lerp, ORANGE, OUT, rnd, sp, Tag} from './lib';
import {Pill} from './scenes';
import {S4World, S6World, S8World} from './scenes3d';
import {boxGeo, camBlur, Mats, Model, Particles, PSB, Stage, useMats, V3, Win} from './three';

type P = {T: number};
const orbit = (r: number, ang: number, y: number, c: V3 = [0, 0, 0]): V3 => [c[0] + Math.sin(ang) * r, y, c[2] + Math.cos(ang) * r];
const IO = Easing.bezier(0.75, 0, 0.25, 1);

// ---------- кинокамера: ключи [t, r, az, el, lx, ly, lz] в сферических координатах вокруг точки взгляда ----------
type CK = [number, number, number, number, number, number, number];
const CEASE = Easing.bezier(0.6, 0, 0.3, 1);
const rigAt = (t: number, keys: CK[]) => {
  let a = keys[0], b = keys[0], k = 0;
  if (t >= keys[keys.length - 1][0]) a = b = keys[keys.length - 1];
  else
    for (let i = 1; i < keys.length; i++)
      if (t < keys[i][0]) {
        a = keys[i - 1]; b = keys[i];
        k = t <= a[0] ? 0 : CEASE(clamp((t - a[0]) / (b[0] - a[0])));
        break;
      }
  const v = a.map((x, i) => lerp(x, b[i], k));
  const [, r, az, el, lx, ly, lz] = v;
  const look: V3 = [lx, ly, lz];
  const cam: V3 = [lx + Math.sin(az) * Math.cos(el) * r, ly + Math.sin(el) * r, lz + Math.cos(az) * Math.cos(el) * r];
  return {cam, look, r};
};
/** удар: короткая затухающая тряска камеры */
const shake = (T: number, hits: [number, number][]): V3 => {
  let x = 0, y = 0;
  for (const [at, amp] of hits) {
    const t = T - at;
    if (t < 0 || t > 0.6) continue;
    const e = Math.exp(-t * 9) * amp;
    x += Math.sin(t * 70) * e; y += Math.cos(t * 55) * e;
  }
  return [x, y, 0];
};
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Stage, управляемый ключами камеры, с моушн-блюром движения */
const CamStage: React.FC<{T: number; keys: CK[]; fov?: number; hits?: [number, number][]; blurK?: number; children: React.ReactNode; [k: string]: any}> = ({T, keys, fov = 32, hits = [], blurK = 0.1, children, ...rest}) => {
  const {cam, look, r} = rigAt(T, keys);
  const camF = (t: number) => rigAt(t, keys).cam;
  return (
    <Stage cam={add(cam, shake(T, hits))} look={look} fov={fov} zoom={1} blur={camBlur(camF, T, r, fov, blurK)} {...rest}>
      {children}
    </Stage>
  );
};

// ---------- материалы крыши ----------
const useRoofMats = (mats: Mats) =>
  useMemo(() => {
    const plaster = mats.concrete.clone();
    plaster.color.set('#dcd8d1');
    plaster.map = null;
    plaster.roughness = 0.92;
    const slab = mats.concrete.clone();
    slab.map = null;
    slab.color.set('#8f9396');
    const wet = mats.psbBaked.clone();
    wet.color.set('#b4b8bb');
    wet.roughness = 0.45;
    const screed = mats.concrete.clone();
    screed.map = null;
    screed.color.set('#7d8186');
    const membrane = new THREE.MeshStandardMaterial({color: '#3b3d40', roughness: 0.75});
    const water = new THREE.MeshPhysicalMaterial({color: '#bfe2ff', emissive: '#4da3ff', emissiveIntensity: 0.6, roughness: 0.05, transparent: true, opacity: 0.85});
    const cold = new THREE.MeshStandardMaterial({color: '#8cc4ff', emissive: '#4da3ff', emissiveIntensity: 1.6});
    const heat = new THREE.MeshStandardMaterial({color: '#ff9a40', emissive: '#ff6a13', emissiveIntensity: 2.2});
    const hose = new THREE.MeshStandardMaterial({color: '#2a2c2e', roughness: 0.55});
    const eps = new THREE.MeshStandardMaterial({color: '#f3f1ec', roughness: 0.85, normalMap: mats.psbBaked.normalMap});
    const gapCold = new THREE.MeshStandardMaterial({color: '#5aa8ff', emissive: '#3d8bff', emissiveIntensity: 2.4});
    return {plaster, slab, wet, screed, membrane, water, cold, heat, hose, eps, gapCold};
  }, [mats]);
type RM = ReturnType<typeof useRoofMats>;

// ---------- дом с плоской крышей ----------
export const FL = {L: 3.2, D: 2.2, Hh: 2.5, par: 0.32, t: 0.2};
/** fill 0..1 — сколько крыши залито; layer — толщина слоя; showLayer — финальный слой со стяжкой */
const FlatHouse: React.FC<{mats: Mats; rm: RM; fill?: number; lit?: number; screed?: number; frost?: number}> = ({mats, rm, fill = 0, lit = 0, screed = 0, frost = 0}) => {
  const {L, D, Hh, par, t} = FL;
  const top = Hh;
  const inL = L - 2 * t, inD = D - 2 * t;
  const lw = inL * fill;
  const roofMat = useMemo(() => rm.slab.clone(), [rm]);
  roofMat.color.set('#8f9396').lerp(new THREE.Color('#eef4fb'), frost * 0.8);
  return (
    <group>
      {/* двор */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.003, 0.4]} material={mats.grass} receiveShadow><planeGeometry args={[6.4, 5.4]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0.2, 0.006, D / 2 + 1.25]} material={mats.gravel} receiveShadow><planeGeometry args={[0.8, 2.3]} /></mesh>
      <group position={[-L / 2 - 0.6, 0, D / 2 + 0.3]} scale={0.32}><Model name="shrub_02" /></group>
      <group position={[L / 2 + 0.55, 0, D / 2 + 0.1]} scale={0.27} rotation={[0, 1.2, 0]}><Model name="shrub_02" /></group>
      {/* цоколь и стены */}
      <mesh position={[0, 0.12, 0]} geometry={boxGeo(L + 0.08, 0.24, D + 0.08, 0.8, 3, 0.01)} material={mats.concrete} castShadow receiveShadow />
      <mesh position={[0, 0.24 + (top - 0.24) / 2, 0]} geometry={boxGeo(L, top - 0.24, D, 1, 5, 0.01)} material={rm.plaster} castShadow receiveShadow />
      {/* межэтажный пояс */}
      <mesh position={[0, 1.32, 0]} material={mats.pvc}><boxGeometry args={[L + 0.03, 0.05, D + 0.03]} /></mesh>
      {/* окна и дверь */}
      {[-0.95, 0.95].map((x) => <Win key={'a' + x} mats={mats} x={x} y={0.85} z={D / 2 + 0.012} w={0.7} h={0.8} lit={lit} />)}
      {[-0.95, 0, 0.95].map((x) => <Win key={'b' + x} mats={mats} x={x} y={1.85} z={D / 2 + 0.012} w={0.7} h={0.75} lit={lit} />)}
      <group rotation={[0, Math.PI / 2, 0]}>
        {[-0.45, 0.45].map((x) => <Win key={'c' + x} mats={mats} x={x} y={1.85} z={L / 2 + 0.012} w={0.6} h={0.75} lit={lit} />)}
        <Win mats={mats} x={0} y={0.85} z={L / 2 + 0.012} w={0.9} h={0.8} lit={lit} />
      </group>
      <group position={[0, 0.24 + 0.5, D / 2 + 0.03]}>
        <mesh material={mats.pvc} castShadow><boxGeometry args={[0.62, 1.0, 0.05]} /></mesh>
        <mesh position={[0, -0.02, 0.02]} material={mats.wood} castShadow><boxGeometry args={[0.52, 0.92, 0.04]} /></mesh>
        <mesh position={[0.18, 0, 0.05]} material={mats.metal}><boxGeometry args={[0.08, 0.015, 0.02]} /></mesh>
      </group>
      <mesh position={[0, 0.25, D / 2 + 0.2]} material={mats.concrete} castShadow receiveShadow><boxGeometry args={[1.0, 0.06, 0.4]} /></mesh>
      {/* козырёк */}
      <mesh position={[0, 1.3, D / 2 + 0.25]} material={rm.slab} castShadow><boxGeometry args={[0.9, 0.05, 0.5]} /></mesh>
      {/* плита покрытия */}
      <mesh position={[0, top + 0.06, 0]} material={roofMat} receiveShadow castShadow><boxGeometry args={[inL + 0.02, 0.12, inD + 0.02]} /></mesh>
      {/* парапет */}
      {[
        [0, D / 2 - t / 2, L, t],
        [0, -D / 2 + t / 2, L, t],
        [-L / 2 + t / 2, 0, t, inD],
        [L / 2 - t / 2, 0, t, inD],
      ].map(([x, z, w, d], i) => (
        <group key={i}>
          <mesh position={[x, top + par / 2, z]} geometry={boxGeo(w, par + 0.0, d, 1, 20 + i, 0.006)} material={rm.plaster} castShadow receiveShadow />
          <mesh position={[x, top + par + 0.012, z]} material={mats.metal} castShadow><boxGeometry args={[w + 0.04, 0.024, d + 0.06]} /></mesh>
        </group>
      ))}
      {/* залитый слой ПСБ */}
      {fill > 0.002 && (
        <group position={[-inL / 2, top + 0.12, 0]}>
          <mesh position={[lw / 2, 0.06, 0]} material={screed > 0.5 ? rm.screed : rm.wet} receiveShadow castShadow><boxGeometry args={[lw, 0.12, inD]} /></mesh>
          {fill < 0.999 && (
            <mesh position={[lw, 0.0, 0]} rotation={[Math.PI / 2, 0, 0]} material={rm.wet} castShadow>
              <cylinderGeometry args={[0.12, 0.12, inD, 24, 1, false, 0, Math.PI]} />
            </mesh>
          )}
        </group>
      )}
      {/* воронка */}
      <group position={[0.6, top + 0.12 + 0.12 * Math.min(1, fill * 3) + 0.003, -0.25]}>
        <mesh material={mats.darkMetal}><cylinderGeometry args={[0.09, 0.07, 0.02, 24]} /></mesh>
        {[0, 1, 2, 3].map((k) => <mesh key={k} position={[0, 0.012, 0]} rotation={[0, (k * Math.PI) / 4, 0]} material={mats.metal}><boxGeometry args={[0.16, 0.006, 0.01]} /></mesh>)}
      </group>
      {/* водосток */}
      <mesh position={[L / 2 + 0.06, top / 2 + 0.1, -D / 2 + 0.3]} material={mats.metal} castShadow><cylinderGeometry args={[0.045, 0.045, top - 0.1, 16]} /></mesh>
      <pointLight position={[0, 1.2, 0.3]} intensity={lit * 6} distance={4} color="#ffa040" />
    </group>
  );
};

// ===================== R1: Плоская крыша. Зимой холод, летом жара. А если залить её? =====================
const R1World: React.FC<P> = ({T}) => {
  const mats = useMats();
  const rm = useRoofMats(mats);
  const winter = 1 - ez(T, 3.7, 4.2);
  const summer = ez(T, 3.9, 4.4) * (1 - ez(T, 5.2, 5.8));
  const snow = Array.from({length: 260}, (_, i) => {
    const t = (T * (0.28 + rnd(i) * 0.1) + rnd(i + 1)) % 1;
    return {p: [(rnd(i + 2) - 0.5) * 5, 5.2 - t * 5.2, (rnd(i + 3) - 0.5) * 4] as V3, r: 0.014 * winter * ez(T, 1.6, 2.2)};
  });
  // холод «давит» сверху в крышу
  const coldP = Array.from({length: 40}, (_, i) => {
    const t = (T * 0.8 + rnd(i + 5)) % 1;
    return {p: [(rnd(i + 6) - 0.5) * 2.6, FL.Hh + 1.6 - t * 1.4, (rnd(i + 7) - 0.5) * 1.6] as V3, r: 0.03 * Math.sin(t * Math.PI) * winter * ez(T, 2.4, 2.9)};
  });
  const heatP = Array.from({length: 46}, (_, i) => {
    const t = (T * 0.7 + rnd(i + 9)) % 1;
    return {p: [(rnd(i + 10) - 0.5) * 2.6, FL.Hh + 1.6 - t * 1.4, (rnd(i + 11) - 0.5) * 1.6] as V3, r: 0.035 * Math.sin(t * Math.PI) * summer};
  });
  return (
    <>
      <FlatHouse mats={mats} rm={rm} frost={winter * ez(T, 1.8, 3.0)} lit={0.25} />
      <Particles items={snow} material={mats.bead} />
      <Particles items={coldP} material={rm.cold} />
      <Particles items={heatP} material={rm.heat} />
      <directionalLight position={[2, 6, 3]} intensity={summer * 2.5} color="#ffb060" />
    </>
  );
};
export const R1: React.FC<P> = ({T}) => {
  const keys: CK[] = [
    [0, 12.5, -0.75, 0.06, 0, 1.6, 0],
    [1.8, 14, 0.3, 0.35, 0, 1.35, 0],
    [3.6, 10.5, 0.9, 1.2, 0, 2.4, 0],
    [4.0, 13, 1.2, 0.1, 0, 1.9, 0],
    [5.3, 14, 1.5, 0.25, 0, 1.7, 0],
    [8.3, 7.5, 2.2, 0.85, 0, 2.5, 0],
  ];
  return (
    <>
      <CamStage T={T} keys={keys} fov={32} hits={[]} shadowBox={7} floorR={8} motes={0}>
        <R1World T={T} />
      </CamStage>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - ez(T, 5.0, 5.35)}}>
        <Kinetic T={T} at={0.35} words={[{w: 'Плоская'}, {w: 'крыша.', c: ORANGE}]} size={110} y={210} />
        <Tag T={T} at={1.95} text="зимой — холод сверху" x={120} y={350} size={56} color="#1F5FA8" />
        <Tag T={T} at={3.95} text="летом — жара" x={120} y={430} size={56} color="#C2410C" />
      </div>
      <Kinetic T={T} at={5.45} words={[{w: 'А'}, {w: 'если'}, {w: 'залить'}, {w: 'её…'}]} size={84} weight={650} color={GREY} y={230} out={8.15} />
      <Kinetic T={T} at={7.0} words={[{w: 'полистиролбетоном?', c: ORANGE}]} size={92} y={340} out={8.15} />
    </>
  );
};

// ===================== R2: насосом на кровлю, без мешков и швов =====================
const R2World: React.FC<P> = ({T}) => {
  const mats = useMats();
  const rm = useRoofMats(mats);
  const fill = ez(T, 8.5, 13.7, Easing.linear) * 0.92 + 0.04;
  const {L, D, Hh, t} = FL;
  const inL = L - 2 * t;
  const fx = -inL / 2 + inL * fill; // фронт заливки
  const nz = Math.sin(T * 2.2) * 0.45; // сопло водят туда-сюда
  const nozzle: V3 = [fx + 0.18, Hh + 0.55, nz];
  const curve = useMemo(() => new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]), []);
  const pts = [
    [-L / 2 - 1.6, 0.05, 1.6],
    [-L / 2 - 0.2, 0.6, 1.2],
    [-L / 2 + 0.05, Hh + 0.55, 0.5],
    [lerp(-L / 2 + 0.2, nozzle[0] - 0.4, 0.5), Hh + 0.7, nz * 0.5 + 0.3],
    [nozzle[0] - 0.12, nozzle[1] + 0.06, nozzle[2]],
  ];
  pts.forEach((p, i) => curve.points[i].set(p[0], p[1], p[2]));
  const tube = new THREE.TubeGeometry(curve, 80, 0.035, 12, false);
  const stream = Array.from({length: 70}, (_, i) => {
    const tt = (T * 2.4 + rnd(i)) % 1;
    return {p: [nozzle[0] + 0.05 + tt * 0.05 + (rnd(i + 1) - 0.5) * 0.04, nozzle[1] - tt * 0.38, nozzle[2] + (rnd(i + 2) - 0.5) * 0.05] as V3, r: 0.03 * (1 - tt * 0.4)};
  });
  const splash = Array.from({length: 40}, (_, i) => {
    const tt = (T * 1.6 + rnd(i + 4)) % 1;
    const a = rnd(i + 5) * Math.PI * 2;
    return {p: [nozzle[0] + Math.cos(a) * tt * 0.25, Hh + 0.24 + Math.sin(tt * Math.PI) * 0.06, nozzle[2] + Math.sin(a) * tt * 0.25] as V3, r: 0.012 * (1 - tt)};
  });
  return (
    <>
      <FlatHouse mats={mats} rm={rm} fill={fill} lit={0.25} />
      <mesh geometry={tube} material={rm.hose} castShadow />
      <mesh position={nozzle} rotation={[0, 0, -0.9]} material={mats.steel} castShadow><cylinderGeometry args={[0.03, 0.045, 0.2, 16]} /></mesh>
      <Particles items={stream} material={rm.wet} />
      <Particles items={splash} material={rm.wet} />
      {/* насос у дома */}
      <group position={[-L / 2 - 1.75, 0, 1.75]} rotation={[0, 0.5, 0]}>
        <mesh position={[0, 0.32, 0]} geometry={boxGeo(0.8, 0.5, 0.55, 1, 9, 0.02)} material={rm.heat} castShadow receiveShadow />
        <mesh position={[0, 0.75, 0]} material={mats.steel} castShadow><cylinderGeometry args={[0.3, 0.18, 0.4, 24, 1, true]} /></mesh>
        {[-0.3, 0.3].map((x) => <mesh key={x} position={[x, 0.08, 0.3]} rotation={[0, 0, Math.PI / 2]} material={mats.darkMetal} castShadow><cylinderGeometry args={[0.08, 0.08, 0.06, 20]} /></mesh>)}
      </group>
    </>
  );
};
export const R2: React.FC<P> = ({T}) => {
  const keys: CK[] = [
    [8.3, 8.0, 2.2, 0.85, 0, 2.45, 0],
    [10.0, 3.3, 1.3, 0.35, -0.45, 2.45, 0],
    [11.4, 3.6, 0.6, 0.5, 0, 2.45, 0],
    [13.8, 8.8, -0.3, 1.1, 0, 2.4, 0],
  ];
  return (
    <>
      <CamStage T={T} keys={keys} fov={32} hits={[]} shadowBox={6} floorR={8} motes={0}>
        <R2World T={T} />
      </CamStage>
      <Kinetic T={T} at={8.5} words={[{w: 'Насосом'}, {w: '—'}, {w: 'прямо'}, {w: 'на'}, {w: 'кровлю', c: ORANGE}]} size={86} y={200} />
      <Pill T={T} at={11.25} y={1380} label="Без мешков" icon={<NoIcon />} />
      <Pill T={T} at={12.65} y={1530} label="Без швов" icon={<NoIcon />} />
    </>
  );
};
const NoIcon: React.FC = () => (
  <svg width={44} height={44} viewBox="-22 -22 44 44">
    <circle r={17} fill="none" stroke={ORANGE} strokeWidth={5} />
    <line x1={-11} y1={11} x2={11} y2={-11} stroke={ORANGE} strokeWidth={5} strokeLinecap="round" />
  </svg>
);

// ===================== R3: разрез — утеплитель + уклон + стяжка =====================
const wedge = (len: number, h0: number, h1: number, depth: number) => {
  const s = new THREE.Shape();
  s.moveTo(-len / 2, 0);
  s.lineTo(len / 2, 0);
  s.lineTo(len / 2, h1);
  s.lineTo(-len / 2, h0);
  s.lineTo(-len / 2, 0);
  const g = new THREE.ExtrudeGeometry(s, {depth, bevelEnabled: false});
  g.translate(0, 0, -depth / 2);
  return g;
};
const R3World: React.FC<P> = ({T}) => {
  const mats = useMats();
  const rm = useRoofMats(mats);
  const Lc = 1.8, Dc = 0.8;
  const g1 = useMemo(() => wedge(Lc, 0.34, 0.12, Dc), []);
  const g2 = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-Lc / 2, 0.34); s.lineTo(Lc / 2, 0.12); s.lineTo(Lc / 2, 0.17); s.lineTo(-Lc / 2, 0.39); s.lineTo(-Lc / 2, 0.34);
    const g = new THREE.ExtrudeGeometry(s, {depth: Dc, bevelEnabled: false});
    g.translate(0, 0, -Dc / 2);
    return g;
  }, []);
  const a = Math.min(1, sp(T, 13.75, {damping: 15, stiffness: 160}));
  const b = ez(T, 14.2, 15.2, OUT);
  const c = ez(T, 16.3, 16.9, OUT);
  // вода стекает по уклону
  const drops = T < 15.9 ? [] : Array.from({length: 14}, (_, i) => {
    const tt = ((T - 15.9) * 0.6 + i / 14) % 1;
    const x = lerp(-Lc / 2 + 0.1, Lc / 2 - 0.05, tt);
    const y = lerp(0.39, 0.17, (x + Lc / 2) / Lc) + 0.02 + 0.2;
    return {p: [x, y, (rnd(i) - 0.5) * 0.5] as V3, r: 0.018 * Math.sin(tt * Math.PI) * ez(T, 15.9, 16.2)};
  });
  return (
    <group scale={0.85}>
      <group scale={[1, a, 1]}>
        <mesh position={[0, 0.1, 0]} geometry={boxGeo(Lc, 0.2, Dc, 1, 2, 0.006)} material={rm.slab} castShadow receiveShadow />
      </group>
      <group position={[0, 0.2, 0]} scale={[1, Math.max(0.001, b), 1]}>
        <mesh geometry={g1} material={mats.psbBaked} castShadow receiveShadow />
      </group>
      {c > 0.001 && (
        <group position={[0, 0.2 + (1 - c) * 0.6, 0]}>
          <mesh geometry={g2} material={rm.screed} castShadow receiveShadow />
        </group>
      )}
      <Particles items={drops} material={rm.water} />
    </group>
  );
};
export const R3: React.FC<P> = ({T}) => {
  const keys: CK[] = [
    [13.8, 2.2, -1.0, 0.15, -0.2, 0.15, 0],
    [15.0, 3.2, -0.45, 0.25, 0, 0.22, 0],
    [16.3, 3.5, 0.25, 0.3, 0, 0.25, 0],
    [17.4, 3.3, 0.55, 0.45, 0, 0.25, 0],
  ];
  const arrow = ez(T, 15.85, 16.3, OUT);
  return (
    <>
      <CamStage T={T} keys={keys} fov={30} hits={[[16.85, 0.025]]} shadowBox={3}>
        <R3World T={T} />
      </CamStage>
      <Kinetic T={T} at={14.0} words={[{w: 'Один'}, {w: 'слой', c: ORANGE}]} size={110} y={200} />
      <Kinetic T={T} at={14.6} words={[{w: '—'}, {w: 'две'}, {w: 'задачи'}]} size={66} weight={600} color={GREY} y={340} />
      <Tag T={T} at={15.05} text="утеплитель" x={110} y={1290} size={54} color={INK} />
      <div style={{position: 'absolute', left: 120, top: 1370, width: 420 * ez(T, 15.1, 15.5, OUT), height: 6, borderRadius: 3, background: ORANGE}} />
      <Tag T={T} at={15.85} text="уклон к воронке" x={560} y={1290} size={54} color={INK} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: arrow}}>
        <line x1={600} y1={1395} x2={600 + 330 * arrow} y2={1395 + 50 * arrow} stroke={ORANGE} strokeWidth={8} strokeLinecap="round" />
        <polygon points={`${612 + 330 * arrow},${1397 + 50 * arrow} ${580 + 330 * arrow},${1370 + 50 * arrow} ${574 + 330 * arrow},${1410 + 50 * arrow}`} fill={ORANGE} />
      </svg>
      <Tag T={T} at={16.4} text="+ под стяжку" x={110} y={1490} size={50} color={GREY} />
    </>
  );
};

// ===================== R4: монолит без стыков — нет мостиков холода =====================
const R4World: React.FC<P> = ({T}) => {
  const mats = useMats();
  const rm = useRoofMats(mats);
  const ap = (at: number) => Math.min(1, sp(T, at, {damping: 14, stiffness: 170}));
  const W0 = 0.9, Dd = 0.6, hh = 0.16, gap = 0.025;

  const boardW = (W0 - 2 * gap) / 3;
  const cx = [-0.56, 0.56];
  const coldOn = ez(T, 18.4, 18.9);
  const parts: {p: V3; r: number}[] = [];
  for (let side = 0; side < 2; side++)
    for (let k = 0; k < 30; k++) {
      const tt = ((T - 18.4) * 0.6 + k / 30) % 1;
      if (T < 18.4) continue;
      const gi = k % 2;
      let x = side === 0 ? cx[0] - W0 / 2 + boardW * (gi + 1) + gap * (gi + 0.5) : cx[1] + (rnd(k) - 0.5) * 0.8;
      if (side === 0 && k % 5 === 4) x = cx[0] + (rnd(k) - 0.5) * 0.8; // часть просто стучится в плиту
      let y = lerp(0.95, -0.05, tt);
      let r = 0.016 * Math.sin(tt * Math.PI) * coldOn;
      const top = 0.12 + hh;
      const blocked = side === 1 || k % 5 === 4;
      if (blocked && y < top + 0.01) r = 0;
      parts.push({p: [x, y, (rnd(k + 2) - 0.5) * 0.4], r});
    }
  return (
    <>
      {cx.map((x, s) => (
        <group key={s} position={[x, 0, 0]} scale={[1, ap(17.5 + s * 0.15), 1]}>
          <mesh position={[0, 0.06, 0]} geometry={boxGeo(W0 + 0.06, 0.12, Dd + 0.06, 1, 4 + s, 0.005)} material={rm.slab} castShadow receiveShadow />
          {s === 0 ? (
            [0, 1, 2].map((b) => (
              <group key={b}>
                <mesh position={[-W0 / 2 + boardW / 2 + b * (boardW + gap), 0.12 + hh / 2, 0]} geometry={boxGeo(boardW, hh, Dd, 1, 30 + b, 0.004)} material={rm.eps} castShadow receiveShadow />
                {b < 2 && <mesh position={[-W0 / 2 + boardW * (b + 1) + gap * (b + 0.5), 0.12 + hh / 2, 0]} material={rm.gapCold}><boxGeometry args={[gap * 0.6, hh * ez(T, 19.6, 20.1), Dd * 0.98]} /></mesh>}
              </group>
            ))
          ) : (
            <PSB mats={mats} w={W0} h={hh} d={Dd} pos={[0, 0.12 + hh / 2, 0]} hero seed={5} />
          )}
        </group>
      ))}
      <Particles items={parts} material={rm.cold} />
      <pointLight position={[0.56, 0.6, 0.4]} intensity={ez(T, 19.8, 20.4) * 2.5} distance={1.6} color="#ff9a40" />
    </>
  );
};
export const R4: React.FC<P> = ({T}) => {
  const keys: CK[] = [
    [17.4, 3.6, 0.0, 1.3, 0, 0.1, 0],
    [18.6, 3.0, -0.25, 0.4, 0, 0.15, 0],
    [19.8, 2.0, -0.55, 0.15, -0.37, 0.15, 0],
    [21.0, 2.0, 0.45, 0.2, 0.37, 0.15, 0],
  ];
  return (
    <>
      <CamStage T={T} keys={keys} fov={30} hits={[[17.55, 0.02]]} shadowBox={3}>
        <group scale={0.66}><R4World T={T} /></group>
      </CamStage>
      <Kinetic T={T} at={17.55} words={[{w: 'Монолит'}, {w: 'без'}, {w: 'стыков', c: ORANGE}]} size={92} y={200} />
      {[{x: 290, t: 'плиты со стыками', c: '#2F6FB5'}, {x: 800, t: 'монолит', c: ORANGE}].map((c, i) => (
        <div key={i} style={{position: 'absolute', left: c.x - 240, width: 480, top: 1150, textAlign: 'center', fontFamily: FONT, fontWeight: 650, fontSize: 40, color: c.c, opacity: ez(T, 18.0 + i * 0.15, 18.4 + i * 0.15) * (1 - ez(T, 19.3, 19.6))}}>{c.t}</div>
      ))}
      <Kinetic T={T} at={19.0} words={[{w: 'нет'}, {w: 'мостиков'}, {w: 'холода', c: ORANGE}]} size={84} y={1420} />
    </>
  );
};

// ===================== R5: внутри — миллионы гранул =====================
const R5World: React.FC<P> = ({T}) => {
  const mats = useMats();
  const s = Math.min(1, sp(T, 21.0, {damping: 14, stiffness: 150}));
  return <PSB mats={mats} hero w={0.6 * s + 0.001} h={0.3} d={0.25} pos={[0, 0.15, 0]} seed={9} />;
};
export const R5: React.FC<P> = ({T}) => {
  const keys: CK[] = [
    [21.0, 0.95, -0.5, 0.5, -0.15, 0.27, 0],
    [23.3, 0.8, 0.45, 0.4, 0.15, 0.27, 0],
  ];
  return (
    <>
      <CamStage T={T} keys={keys} fov={30} hits={[]} shadowBox={2}>
        <R5World T={T} />
      </CamStage>
      <Kinetic T={T} at={21.25} words={[{w: 'Внутри'}, {w: '—'}]} size={84} weight={650} color={GREY} y={220} />
      <Kinetic T={T} at={22.0} words={[{w: 'миллионы'}, {w: 'гранул', c: ORANGE}]} size={104} y={320} />
      <Tag T={T} at={23.1} text="пенополистирола" x={330} y={1560} size={52} color={INK} />
    </>
  );
};
// гранула = воздух (S4World со сдвигом времени)
const D6 = 11.15;
export const R6: React.FC<P> = ({T}) => {
  const keys: CK[] = [
    [23.3, 4.5, 0.2, 0.15, 0, 0.6, 0],
    [24.6, 2.6, 0.6, 0.22, 0, 0.62, 0],
    [26.95, 1.35, 0.1, 0.05, 0, 0.62, 0],
  ];
  return (
    <>
      <CamStage T={T} keys={keys} fov={32} hits={[]} keyInt={2.0}>
        <S4World T={T - D6} />
      </CamStage>
      <Kinetic T={T} at={24.3} words={[{w: 'По'}, {w: 'сути'}, {w: '—'}, {w: 'это'}, {w: 'воздух', c: ORANGE}]} size={92} y={240} />
      <Kinetic T={T} at={25.8} words={[{w: 'в'}, {w: 'бетонной'}, {w: 'оболочке'}]} size={70} weight={600} color={GREY} y={1400} />
    </>
  );
};

// ===================== R7: лёгкий — не нагружает перекрытие (весы, сдвиг) =====================
const D7 = 6.0;
export const R7: React.FC<P> = ({T}) => {
  const keys: CK[] = [
    [26.95, 5.0, -0.6, 0.05, 0, 0.72, 0],
    [27.6, 6.4, 0.12, 0.12, 0, 0.78, 0],
    [29.85, 5.8, 0.5, 0.3, 0, 0.78, 0],
  ];
  return (
    <>
      <CamStage T={T} keys={keys} fov={30} hits={[[27.55, 0.05]]} shadowBox={3}>
        <S6World T={T - D7} />
      </CamStage>
      <Kinetic T={T} at={27.15} words={[{w: 'Лёгкий', c: ORANGE}]} size={120} y={200} />
      <Kinetic T={T} at={28.1} words={[{w: 'почти'}, {w: 'не'}, {w: 'нагружает'}]} size={70} weight={650} y={1540} />
      <Kinetic T={T} at={28.6} words={[{w: 'перекрытие'}]} size={70} weight={650} color={GREY} y={1630} />
    </>
  );
};

// ===================== R8: не гниёт, не боится влаги и мороза (S8World, сдвиг) =====================
const D8 = 1.3;
export const R8: React.FC<P> = ({T}) => {
  const keys: CK[] = [
    [29.85, 2.3, -0.8, 0.45, 0, 0.2, 0],
    [31.2, 1.9, 0.2, 0.35, 0, 0.2, 0],
    [32.9, 2.5, 0.9, 0.25, 0, 0.1, 0],
  ];
  return (
    <>
      <CamStage T={T} keys={keys} fov={30} hits={[]} keyInt={2.2}>
        <S8World T={T - D8} />
      </CamStage>
      <Pill T={T} at={30.1} y={200} label="Не гниёт" icon={<svg width={46} height={50} viewBox="0 0 46 50"><path d="M23 3 L41 10 L41 24 C41 36 32 43 23 47 C14 43 5 36 5 24 L5 10 Z" fill="#7BC47F" /></svg>} />
      <Pill T={T} at={31.05} y={350} label="Не боится влаги" icon={<svg width={44} height={54} viewBox="0 0 44 54"><path d="M22 2 C30 16 40 26 40 36 A18 18 0 0 1 4 36 C4 26 14 16 22 2Z" fill="#4DA3FF" /></svg>} />
      <Pill T={T} at={32.2} y={500} label="И мороза" icon={<svg width={46} height={46} viewBox="-23 -23 46 46"><g stroke="#5AA8FF" strokeWidth={4} strokeLinecap="round">{[0, 60, 120].map((a) => <line key={a} x1={0} y1={-18} x2={0} y2={18} transform={`rotate(${a})`} />)}</g></svg>} />
    </>
  );
};

// ===================== R9: вода — к воронкам, тепло — в доме =====================
const R9World: React.FC<P> = ({T}) => {
  const mats = useMats();
  const rm = useRoofMats(mats);
  const {L, D, Hh, t} = FL;
  const inL = L - 2 * t, inD = D - 2 * t;
  const dr: V3 = [0.6, Hh + 0.25, -0.25];
  const water = Array.from({length: 90}, (_, i) => {
    const tt = ((T - 32.9) * 0.45 + rnd(i)) % 1;
    const sx = (rnd(i + 1) - 0.5) * inL * 0.95, sz = (rnd(i + 2) - 0.5) * inD * 0.9;
    const e = tt * tt;
    return {p: [lerp(sx, dr[0], e), dr[1] + 0.012, lerp(sz, dr[2], e)] as V3, r: 0.022 * Math.sin(Math.min(1, tt * 1.15) * Math.PI) * ez(T, 32.9, 33.3)};
  });
  const rain = Array.from({length: 120}, (_, i) => {
    const tt = (T * 1.4 + rnd(i + 30)) % 1;
    return {p: [(rnd(i + 31) - 0.5) * 4, 6 - tt * 3.6, (rnd(i + 32) - 0.5) * 3] as V3, r: 0.008 * (1 - ez(T, 34.6, 35.2))};
  });
  return (
    <>
      <FlatHouse mats={mats} rm={rm} fill={1} screed={1} lit={ez(T, 34.6, 35.6) * 1.2 + 0.2} />
      <Particles items={water} material={rm.water} />
      <Particles items={rain} material={rm.water} />
    </>
  );
};
export const R9: React.FC<P> = ({T}) => {
  const keys: CK[] = [
    [32.9, 7.5, 0.3, 1.4, 0.2, 2.45, -0.05],
    [34.5, 7.5, 1.0, 1.2, 0.2, 2.45, -0.05],
    [36.85, 15, 0.5, 0.2, 0, 1.3, 0],
  ];
  return (
    <>
      <CamStage T={T} keys={keys} fov={32} hits={[]} shadowBox={7} floorR={8} motes={0}>
        <R9World T={T} />
      </CamStage>
      <Kinetic T={T} at={33.2} words={[{w: 'Вода'}, {w: '—'}, {w: 'к'}, {w: 'воронкам'}]} size={86} y={200} />
      <Kinetic T={T} at={34.8} words={[{w: 'тепло'}, {w: '—'}, {w: 'в'}, {w: 'доме', c: ORANGE}]} size={100} y={1460} />
    </>
  );
};

// ===================== R10: финал =====================
const R10World: React.FC<P> = ({T}) => {
  const mats = useMats();
  const rm = useRoofMats(mats);
  const glow = ez(T, 37.0, 38.0);
  return (
    <>
      <FlatHouse mats={mats} rm={rm} fill={1} screed={0} lit={1.2} />
      {/* слой ПСБ подсвечен по контуру */}
      <mesh position={[0, FL.Hh + 0.185, 0]}>
        <boxGeometry args={[FL.L - 2 * FL.t + 0.01, 0.125, FL.D - 2 * FL.t + 0.01]} />
        <meshBasicMaterial color="#ff8a2a" transparent opacity={0.22 * glow} />
      </mesh>
      <pointLight position={[0, FL.Hh + 0.9, 0]} intensity={glow * 5} distance={3} color="#ff8a2a" />
    </>
  );
};
export const R10: React.FC<P> = ({T}) => {
  const keys: CK[] = [
    [36.85, 9.5, -0.9, 0.08, 0, 1.8, 0],
    [38.6, 13.5, -0.2, 0.3, 0, 1.3, 0],
    [43.5, 15.5, 0.65, 0.36, 0, 1.15, 0],
  ];
  return (
    <>
      <CamStage T={T} keys={keys} fov={32} hits={[]} shadowBox={7} floorR={8} motes={0}>
        <R10World T={T} />
      </CamStage>
      <Kinetic T={T} at={37.0} words={[{w: 'Полистиролбетон'}]} size={104} y={220} />
      <Kinetic T={T} at={38.4} words={[{w: 'на'}, {w: 'крышу', c: ORANGE}]} size={104} y={340} />
      <Kinetic T={T} at={39.25} words={[{w: 'Тёплый'}, {w: 'верх'}, {w: '—'}]} size={76} weight={650} color={GREY} y={1480} />
      <Kinetic T={T} at={40.4} words={[{w: 'тёплый'}, {w: 'дом.', c: ORANGE}]} size={96} y={1580} />
    </>
  );
};

export {clamp, IN};
