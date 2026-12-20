import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useLoader, useThree} from '@react-three/fiber';
import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {ContactShadows} from '@react-three/drei';
import {ThreeCanvas} from '@remotion/three';
import {staticFile, useCurrentFrame} from 'remotion';
import {EffectComposer, DepthOfField, Vignette, ToneMapping} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';
import {FPS, THEME, H, MB, W, clamp, rnd, sp} from './lib';

export type V3 = [number, number, number];

// ---------------- сцена: студийный HDRI + ключевой свет + ловец теней ----------------
const Env: React.FC<{intensity?: number}> = ({intensity = 0.95}) => {
  const hdr = useLoader(RGBELoader, staticFile('tex/studio_small_09_1k.hdr'));
  const {gl, scene} = useThree();
  useLayoutEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const rt = pm.fromEquirectangular(hdr);
    scene.environment = rt.texture;
    scene.environmentIntensity = intensity;
    return () => {
      scene.environment = null;
      rt.dispose();
      pm.dispose();
    };
  }, [hdr, gl, scene, intensity]);
  return null;
};

const Rig: React.FC<{cam: V3; look: V3; fov: number; roll?: number}> = ({cam, look, fov, roll = 0}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.position.set(cam[0], cam[1], cam[2]);
    c.fov = fov;
    c.updateProjectionMatrix();
    c.up.set(Math.sin(roll), Math.cos(roll), 0);
    c.lookAt(look[0], look[1], look[2]);
  });
  return null;
};

const Clip: React.FC = () => {
  const {gl} = useThree();
  gl.localClippingEnabled = true;
  return null;
};

/** размытие кадра от движения камеры (px) */
export const camBlur = (camAt: (t: number) => V3, T: number, dist: number, fov: number, k = 0.55): [number, number] => {
  const a = camAt(T), b = camAt(T - 1 / FPS);
  const pxPerM = H / (2 * dist * Math.tan(((fov / 2) * Math.PI) / 180));
  return [Math.min(45, Math.abs(a[0] - b[0]) * pxPerM * k + Math.abs(a[2] - b[2]) * pxPerM * 0.15 * k), Math.min(45, Math.abs(a[1] - b[1]) * pxPerM * k)];
};

/** фон студии внутри 3D: тёплый светло-серый + оранжевое свечение снизу */
const Backdrop3D: React.FC = () => {
  const {scene} = useThree();
  const tex = useMemo(() => {
    const cv = document.createElement('canvas');
    cv.width = 540;
    cv.height = 960;
    const g = cv.getContext('2d')!;
    const lg = g.createLinearGradient(0, 0, 0, 960);
    lg.addColorStop(0, THEME.top);
    lg.addColorStop(0.45, THEME.mid);
    lg.addColorStop(1, THEME.bot);
    g.fillStyle = lg;
    g.fillRect(0, 0, 540, 960);
    const rg = g.createRadialGradient(270, 1080, 40, 270, 1080, 560);
    rg.addColorStop(0, 'rgba(255,120,30,0.42)');
    rg.addColorStop(0.45, 'rgba(255,140,60,0.18)');
    rg.addColorStop(1, 'rgba(255,160,90,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 540, 960);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useLayoutEffect(() => {
    scene.background = tex;
    return () => {
      scene.background = null;
    };
  }, [scene, tex]);
  return null;
};

/** пол: шлифованный бетон, растворяется в фоне по краям */
const Floor: React.FC<{center: V3; radius?: number}> = ({center, radius = 5}) => {
  const ts = useLoader(THREE.TextureLoader, loadSet('concrete_floor_02')) as THREE.Texture[];
  const {mat} = useMemo(() => {
    const [, n, r] = ts.map((t) => {
      const c = t.clone();
      c.wrapS = c.wrapT = THREE.RepeatWrapping;
      c.repeat.set(radius * 1.2, radius * 1.2);
      c.anisotropy = 8;
      c.needsUpdate = true;
      return c;
    });
    // светлый тёплый бетон: обесцвеченная и осветлённая фототекстура
    const dc = document.createElement('canvas');
    dc.width = dc.height = 1024;
    const dg = dc.getContext('2d')!;
    dg.drawImage(ts[0].image as HTMLImageElement, 0, 0, 1024, 1024);
    dg.globalCompositeOperation = 'saturation';
    dg.fillStyle = '#808080';
    dg.fillRect(0, 0, 1024, 1024);
    dg.globalCompositeOperation = 'screen';
    dg.fillStyle = '#b4b4b4';
    dg.fillRect(0, 0, 1024, 1024);
    dg.globalCompositeOperation = 'multiply';
    dg.fillStyle = THEME.floor;
    dg.fillRect(0, 0, 1024, 1024);
    const d = new THREE.CanvasTexture(dc);
    d.wrapS = d.wrapT = THREE.RepeatWrapping;
    d.repeat.set(radius * 1.2, radius * 1.2);
    d.colorSpace = THREE.SRGBColorSpace;
    d.anisotropy = 8;
    const cv = document.createElement('canvas');
    cv.width = cv.height = 256;
    const g = cv.getContext('2d')!;
    const rg = g.createRadialGradient(128, 128, 10, 128, 128, 128);
    rg.addColorStop(0, '#fff');
    rg.addColorStop(0.35, '#bbb');
    rg.addColorStop(0.8, '#000');
    g.fillStyle = rg;
    g.fillRect(0, 0, 256, 256);
    const alpha = new THREE.CanvasTexture(cv);
    const mat = new THREE.MeshStandardMaterial({map: d, normalMap: n, normalScale: new THREE.Vector2(0.5, 0.5), roughnessMap: r, roughness: 0.8, color: '#ffffff', alphaMap: alpha, transparent: true, depthWrite: false, envMapIntensity: 0.7});
    return {mat};
  }, [ts, radius]);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[center[0], 0, center[2]]} material={mat} receiveShadow renderOrder={-1}>
      <planeGeometry args={[radius * 2.4, radius * 2.4]} />
    </mesh>
  );
};

/** пылинки в воздухе, медленно дрейфуют, ловят свет */
const Motes: React.FC<{center: V3; size?: number}> = ({center, size = 2}) => {
  const f = useCurrentFrame();
  const mat = useMemo(() => new THREE.MeshBasicMaterial({color: '#fff6ea', transparent: true, opacity: 0.55}), []);
  const items = Array.from({length: 110}, (_, i) => {
    const t = f / FPS;
    const x = center[0] + (rnd(i) - 0.5) * size * 2 + Math.sin(t * 0.3 + i) * 0.05;
    const y = 0.05 + ((rnd(i + 1) * size * 1.2 + t * (0.01 + rnd(i + 2) * 0.03)) % (size * 1.2));
    const z = center[2] + (rnd(i + 3) - 0.5) * size * 2 + Math.cos(t * 0.25 + i) * 0.05;
    return {p: [x, y, z] as V3, r: 0.0012 + rnd(i + 4) * 0.002};
  });
  return <Particles items={items} material={mat} />;
};

export const Stage: React.FC<{
  cam: V3; look: V3; fov?: number; roll?: number; blur?: [number, number]; children: React.ReactNode; keyPos?: V3; keyInt?: number; env?: number; contact?: number; shadowBox?: number; focus?: number; bokeh?: number; floorR?: number; motes?: number; zoom?: number;
}> = ({cam: cam0, look, fov = 38, roll, blur = [0, 0], children, keyPos = [-2.4, 4.2, 1.2], keyInt = 2.4, env = 0.95, contact = 0, shadowBox = 3, focus, bokeh = 0.6, floorR = 5, motes = 2, zoom = 1.25}) => {
  // отодвигаем камеру, чтобы всё помещалось в вертикальный кадр
  const cam: V3 = [look[0] + (cam0[0] - look[0]) * zoom, look[1] + (cam0[1] - look[1]) * zoom, look[2] + (cam0[2] - look[2]) * zoom];
  // привязка источника тени к сетке текселей — тени не дрожат
  const texel = (shadowBox * 2) / 4096;
  const sx = Math.round(look[0] / texel) * texel, sz = Math.round(look[2] / texel) * texel;
  const dist = focus ?? Math.hypot(cam[0] - look[0], cam[1] - look[1], cam[2] - look[2]);
  return (
    <MB bx={blur[0]} by={blur[1]}>
      <ThreeCanvas width={W} height={H} style={{position: 'absolute', inset: 0}} gl={{antialias: false, alpha: false, preserveDrawingBuffer: true}} shadows camera={{fov, near: 0.02, far: 80, position: cam}}>
        <Rig cam={cam} look={look} fov={fov} roll={roll} />
        <Backdrop3D />
        <Env intensity={env} />
        <hemisphereLight args={['#fff6ec', THEME.ground, 0.55]} />
        <directionalLight position={[3, 1.5, 4]} intensity={0.6} color="#f4f6ff" />
        <directionalLight position={[look[0] + 0.5, 2.2, look[2] - 4]} intensity={1.3} color="#ff9a50" />
        <Clip />
        <directionalLight
          castShadow
          position={[sx + keyPos[0], keyPos[1], sz + keyPos[2]]}
          target-position={[sx, 0, sz]}
          intensity={keyInt}
          color="#fff3e6"
          shadow-mapSize={[4096, 4096]}
          shadow-bias={-0.0003}
          shadow-normalBias={0.01}
          shadow-radius={4}
          shadow-camera-left={-shadowBox}
          shadow-camera-right={shadowBox}
          shadow-camera-top={shadowBox}
          shadow-camera-bottom={-shadowBox}
          shadow-camera-near={0.5}
          shadow-camera-far={20}
        />
        <Floor center={look} radius={floorR} />
        {contact > 0 && <ContactShadows position={[look[0], 0.002, look[2]]} scale={8} blur={2.2} opacity={contact} far={0.8} resolution={1024} color="#2b1e12" frames={Infinity} />}
        {motes > 0 && <Motes center={look} size={motes} />}
        {children}
        <EffectComposer multisampling={4} enableNormalPass={false}>
          <DepthOfField worldFocusDistance={dist} worldFocusRange={dist * 0.7} bokehScale={bokeh} resolutionScale={1} />
          <Vignette offset={0.32} darkness={0.35} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      </ThreeCanvas>
    </MB>
  );
};

// ---------------- текстуры ----------------
const loadSet = (name: string) => [`tex/${name}_diff.jpg`, `tex/${name}_nor.jpg`, `tex/${name}_rough.jpg`].map((p) => staticFile(p));
const prep = (ts0: any) => {
  const ts = ts0 as THREE.Texture[];
  ts.forEach((t, i) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    if (i === 0) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
  });
  return ts;
};

/** UV в метрах по доминирующей оси нормали (текстура не тянется, работает и на фасках) */
const worldUV = (g: THREE.BufferGeometry, S: number, seed: number) => {
  const pos = g.attributes.position as THREE.BufferAttribute;
  const nor = g.attributes.normal as THREE.BufferAttribute;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i)), nz = Math.abs(nor.getZ(i));
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    let u: number, v: number, f: number;
    if (nx >= ny && nx >= nz) { u = z; v = y; f = nor.getX(i) > 0 ? 0 : 1; }
    else if (ny >= nz) { u = x; v = z; f = nor.getY(i) > 0 ? 2 : 3; }
    else { u = x; v = y; f = nor.getZ(i) > 0 ? 4 : 5; }
    uv[i * 2] = u / S + rnd(seed * 7 + f);
    uv[i * 2 + 1] = v / S + rnd(seed * 13 + f + 3);
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
};
const geoCache = new Map<string, THREE.BufferGeometry>();
export const boxGeo = (w: number, h: number, d: number, S = 0.5, seed = 0, r = 0.004) => {
  const key = [w, h, d, S, seed, r].join('|');
  if (geoCache.has(key)) return geoCache.get(key)!;
  const g = worldUV(r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, h / 3, w / 3, d / 3)) : new THREE.BoxGeometry(w, h, d), S, seed);
  geoCache.set(key, g);
  return g;
};

/** материалы: полистиролбетон (с гранулами в текстуре / без), кирпич, кладка */
export const useMats = () => {
  const c = prep(useLoader(THREE.TextureLoader, loadSet('concrete_wall_008')));
  const b = prep(useLoader(THREE.TextureLoader, loadSet('brushed_concrete_2')));
  const w = prep(useLoader(THREE.TextureLoader, loadSet('brick_wall_02')));
  const rt = prep(useLoader(THREE.TextureLoader, loadSet('clay_roof_tiles')));
  const gr = prep(useLoader(THREE.TextureLoader, loadSet('leafy_grass')));
  const gv = prep(useLoader(THREE.TextureLoader, loadSet('gravel')));
  return useMemo(() => {
    const N = 1024;
    const mk = () => {
      const cv = document.createElement('canvas');
      cv.width = cv.height = N;
      return [cv, cv.getContext('2d')!] as const;
    };
    // --- цементная матрица: нейтрально-серая, песок, поры ---
    const [mcv, m] = mk();
    m.drawImage(c[0].image as HTMLImageElement, 0, 0, N, N);
    m.globalCompositeOperation = 'saturation';
    m.fillStyle = '#808080';
    m.fillRect(0, 0, N, N);
    m.globalCompositeOperation = 'multiply';
    m.fillStyle = '#c9cacb';
    m.fillRect(0, 0, N, N);
    m.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 60000; i++) {
      const v = rnd(i * 0.37 + 9);
      m.fillStyle = v < 0.5 ? `rgba(60,60,58,${0.12 + v * 0.3})` : `rgba(235,235,230,${0.08 + (v - 0.5) * 0.3})`;
      const sz = 1 + rnd(i * 0.71) * 1.6;
      m.fillRect(rnd(i * 1.13) * N, rnd(i * 2.17 + 1) * N, sz, sz);
    }
    const pore = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => {
      const gr = g.createRadialGradient(x + r * 0.2, y + r * 0.2, 0, x, y, r);
      gr.addColorStop(0, 'rgba(25,25,24,0.95)');
      gr.addColorStop(0.7, 'rgba(50,50,48,0.7)');
      gr.addColorStop(1, 'rgba(90,90,88,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    };
    for (let i = 0; i < 900; i++) pore(m, rnd(i * 3.3 + 2) * N, rnd(i * 5.1 + 7) * N, 1.2 + rnd(i * 2.2) ** 2 * 4.5);
    const matrix = new THREE.CanvasTexture(mcv);
    // --- запечённые плотные гранулы (для дальних блоков) ---
    const [bcv, g] = mk();
    g.drawImage(mcv, 0, 0);
    const drawBead = (x: number, y: number, r: number, cutFlat: boolean, k: number) => {
      for (const [dx, dy] of [[0, 0], [N, 0], [-N, 0], [0, N], [0, -N], [N, N], [-N, -N], [N, -N], [-N, N]]) {
        const X = x + dx, Y = y + dy;
        if (X < -20 || X > N + 20 || Y < -20 || Y > N + 20) continue;
        // тень-ободок
        g.fillStyle = 'rgba(40,40,38,0.45)';
        g.beginPath();
        g.arc(X + r * 0.12, Y + r * 0.14, r * 1.06, 0, Math.PI * 2);
        g.fill();
        if (cutFlat) {
          g.fillStyle = `rgb(${236 + (k % 12)},${234 + (k % 12)},${228 + (k % 10)})`;
          g.beginPath();
          g.arc(X, Y, r, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = 'rgba(200,198,192,0.5)';
          for (let j = 0; j < 4; j++) g.fillRect(X + (rnd(k + j) - 0.5) * r, Y + (rnd(k + j + 9) - 0.5) * r, 1.3, 1.3);
        } else {
          const gr = g.createRadialGradient(X - r * 0.35, Y - r * 0.4, r * 0.05, X, Y, r);
          gr.addColorStop(0, '#ffffff');
          gr.addColorStop(0.55, '#f3f1ec');
          gr.addColorStop(0.9, '#cfcac2');
          gr.addColorStop(1, '#b0aba3');
          g.fillStyle = gr;
          g.beginPath();
          g.arc(X, Y, r, 0, Math.PI * 2);
          g.fill();
        }
      }
    };
    for (let i = 0; i < 7600; i++) {
      const r = 4 + rnd(i * 4.1 + 1) ** 1.5 * 7.5;
      drawBead(rnd(i * 1.7) * N, rnd(i * 2.9 + 5) * N, r, rnd(i * 6.3) < 0.3, i);
    }
    const baked = new THREE.CanvasTexture(bcv);
    // --- керамический кирпич: обожжённая глина, зерно, пятна, раковины ---
    const [kcv, k] = mk();
    const base = k.createLinearGradient(0, 0, N, N);
    base.addColorStop(0, '#b4502f');
    base.addColorStop(0.5, '#a84529');
    base.addColorStop(1, '#b85a36');
    k.fillStyle = base;
    k.fillRect(0, 0, N, N);
    k.globalAlpha = 0.35;
    k.globalCompositeOperation = 'multiply';
    k.drawImage(b[0].image as HTMLImageElement, 0, 0, N, N);
    k.globalCompositeOperation = 'source-over';
    k.globalAlpha = 1;
    for (let i = 0; i < 40; i++) {
      const x = rnd(i * 9.1) * N, y = rnd(i * 4.4) * N, r = 60 + rnd(i * 2.2) * 160;
      const gr = k.createRadialGradient(x, y, 0, x, y, r);
      const dark = rnd(i * 7.7) < 0.5;
      gr.addColorStop(0, dark ? 'rgba(90,30,15,0.22)' : 'rgba(215,120,80,0.18)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      k.fillStyle = gr;
      k.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 34000; i++) {
      const v = rnd(i * 0.53 + 3);
      k.fillStyle = v < 0.45 ? `rgba(70,22,10,${0.15 + v * 0.4})` : v < 0.9 ? `rgba(230,150,110,${0.1 + (v - 0.45) * 0.3})` : 'rgba(30,20,15,0.6)';
      const sz = 1.5 + rnd(i * 0.91) * 3.5;
      k.fillRect(rnd(i * 1.31) * N, rnd(i * 2.71 + 4) * N, sz, sz);
    }
    for (let i = 0; i < 520; i++) pore(k, rnd(i * 3.9 + 1) * N, rnd(i * 6.1 + 2) * N, 1 + rnd(i * 1.9) ** 2 * 4);
    const brickTex = new THREE.CanvasTexture(kcv);
    for (const t of [matrix, baked, brickTex]) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
    }
    const psbBaked = new THREE.MeshStandardMaterial({map: baked, normalMap: c[1], roughnessMap: c[2], roughness: 1, color: '#ffffff', normalScale: new THREE.Vector2(0.9, 0.9)});
    const psbPlain = new THREE.MeshStandardMaterial({map: matrix, normalMap: c[1], roughnessMap: c[2], roughness: 1, color: '#ffffff', normalScale: new THREE.Vector2(1.3, 1.3)});
    const bead = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.68});
    const brickVar = ['#ffffff', '#f3ddd3', '#ffe9df', '#e6c6b8', '#f7d2c0'].map(
      (col) => new THREE.MeshStandardMaterial({map: brickTex, normalMap: b[1], roughnessMap: b[2], roughness: 1, color: col, normalScale: new THREE.Vector2(2.6, 2.6)}),
    );
    const brick = brickVar[0];
    const brickWall = new THREE.MeshStandardMaterial({map: w[0], normalMap: w[1], roughnessMap: w[2], roughness: 1});
    const metal = new THREE.MeshStandardMaterial({color: '#d4d7dc', metalness: 1, roughness: 0.28});
    const steel = new THREE.MeshStandardMaterial({color: '#b8bdc3', metalness: 0.55, roughness: 0.42});
    const darkMetal = new THREE.MeshStandardMaterial({color: '#3a3d42', metalness: 0.9, roughness: 0.35});
    const roof = new THREE.MeshStandardMaterial({color: '#c94a1c', metalness: 0.35, roughness: 0.45});
    const glow = new THREE.MeshStandardMaterial({color: '#ffcf8a', emissive: '#ffae4a', emissiveIntensity: 2.2, side: THREE.DoubleSide});
    const concrete = new THREE.MeshStandardMaterial({map: c[0], normalMap: c[1], roughnessMap: c[2], roughness: 1, color: '#b9bcbf'});
    const glue = new THREE.MeshStandardMaterial({color: '#9fa2a4', roughness: 0.95});
    const pvc = new THREE.MeshStandardMaterial({color: '#f6f6f4', roughness: 0.35});
    const glass = new THREE.MeshPhysicalMaterial({color: '#a9c2d4', roughness: 0.04, metalness: 0.15, transparent: true, opacity: 0.42, clearcoat: 1});
    const wood = new THREE.MeshStandardMaterial({color: '#7a5236', roughness: 0.55, normalMap: b[1], normalScale: new THREE.Vector2(0.3, 0.3)});
    const roofTiles = new THREE.MeshStandardMaterial({map: rt[0], normalMap: rt[1], roughnessMap: rt[2], roughness: 1, color: '#ffffff', normalScale: new THREE.Vector2(1.4, 1.4)});
    const grass = new THREE.MeshStandardMaterial({map: gr[0], normalMap: gr[1], roughnessMap: gr[2], roughness: 1});
    const gravel = new THREE.MeshStandardMaterial({map: gv[0], normalMap: gv[1], roughnessMap: gv[2], roughness: 1});
    return {psbBaked, psbPlain, bead, brick, brickVar, brickWall, metal, steel, darkMetal, roof, glow, concrete, glue, pvc, glass, wood, roofTiles, grass, gravel};
  }, [c, b, w, rt, gr, gv]);
};
export type Mats = ReturnType<typeof useMats>;

// ---------------- блок полистиролбетона ----------------
const beadGeo = new THREE.SphereGeometry(1, 9, 7);
/** 3D-гранулы на гранях блока (для крупных планов) */
const Beads: React.FC<{w: number; h: number; d: number; mats: Mats; seed?: number; density?: number; faces?: string}> = ({w, h, d, mats, seed = 1, density = 12500, faces = 'xXyYzZ'}) => {
  const mesh = useMemo(() => {
    const list: {p: THREE.Vector3; r: number; s: number}[] = [];
    const add = (n: number, f: (u: number, v: number, r: number, s: number) => THREE.Vector3, du: number, dv: number) => {
      for (let i = 0; i < n; i++) {
        const k = list.length * 3.7 + seed * 101;
        const r = 0.0024 + rnd(k) ** 1.4 * 0.0042;
        const s = 0.25 + rnd(k + 5) * 0.6; // доля, утопленная в матрицу (0.85 — почти срез)
        const mu = (r + 0.004) / du, mv = (r + 0.004) / dv;
        const u = (rnd(k + 1) - 0.5) * (1 - 2 * mu), v = (rnd(k + 2) - 0.5) * (1 - 2 * mv);
        list.push({p: f(u, v, r, s), r, s});
      }
    };
    if (faces.includes('z')) add(Math.round(w * h * density), (u, v, r, s) => new THREE.Vector3(u * w, v * h, d / 2 - r * s), w, h);
    if (faces.includes('Z')) add(Math.round(w * h * density), (u, v, r, s) => new THREE.Vector3(u * w, v * h, -d / 2 + r * s), w, h);
    if (faces.includes('x')) add(Math.round(d * h * density), (u, v, r, s) => new THREE.Vector3(w / 2 - r * s, v * h, u * d), d, h);
    if (faces.includes('X')) add(Math.round(d * h * density), (u, v, r, s) => new THREE.Vector3(-w / 2 + r * s, v * h, u * d), d, h);
    if (faces.includes('y')) add(Math.round(w * d * density), (u, v, r, s) => new THREE.Vector3(u * w, h / 2 - r * s, v * d), w, d);
    if (faces.includes('Y')) add(Math.round(w * d * density), (u, v, r, s) => new THREE.Vector3(u * w, -h / 2 + r * s, v * d), w, d);
    const m = new THREE.InstancedMesh(beadGeo, mats.bead, list.length);
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    list.forEach((b, i) => {
      o.position.copy(b.p);
      o.scale.setScalar(b.r);
      o.rotation.set(rnd(i) * 3, rnd(i + 1) * 3, 0);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      const t = rnd(i * 1.9 + seed);
      col.setRGB(0.93 + t * 0.07, 0.925 + t * 0.07, 0.9 + t * 0.08);
      m.setColorAt(i, col);
    });
    m.receiveShadow = true;
    return m;
  }, [w, h, d, mats, seed, density, faces]);
  return <primitive object={mesh} />;
};

export const PSB: React.FC<{
  mats: Mats; w?: number; h?: number; d?: number; pos?: V3; rot?: V3; scale?: number | V3; hero?: boolean; seed?: number; faces?: string; material?: THREE.Material;
}> = ({mats, w = 0.6, h = 0.3, d = 0.25, pos = [0, 0, 0], rot = [0, 0, 0], scale = 1, hero = false, seed = 1, faces, material}) => (
  <group position={pos} rotation={rot} scale={scale as any}>
    <mesh geometry={boxGeo(w, h, d, 0.8, seed)} material={material ?? (hero ? mats.psbPlain : mats.psbBaked)} castShadow receiveShadow />
    {hero && <Beads w={w} h={h} d={d} mats={mats} seed={seed} faces={faces} />}
  </group>
);

export const Brick: React.FC<{mats: Mats; pos?: V3; rot?: V3; scale?: number; seed?: number}> = ({mats, pos = [0, 0, 0], rot = [0, 0, 0], scale = 1, seed = 0}) => (
  <mesh geometry={boxGeo(0.25, 0.065, 0.12, 0.45, seed, 0.005)} material={mats.brickVar[Math.floor(rnd(seed * 3.3 + 1) * mats.brickVar.length)]} position={pos} rotation={rot} scale={scale} castShadow receiveShadow />
);

// ---------------- модели Poly Haven ----------------
export const Model: React.FC<{name: string; pos?: V3; rot?: V3; scale?: number}> = ({name, pos = [0, 0, 0], rot = [0, 0, 0], scale = 1}) => {
  const g = useLoader(GLTFLoader, staticFile(`m/${name}/${name}.gltf`));
  const obj = useMemo(() => {
    const o = g.scene.clone(true);
    o.traverse((m: any) => {
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    return o;
  }, [g]);
  return <primitive object={obj} position={pos} rotation={rot} scale={scale} />;
};

// ---------------- частицы ----------------
const pGeo = new THREE.SphereGeometry(1, 8, 6);
export const Particles: React.FC<{items: {p: V3; r: number; o?: number}[]; material: THREE.Material}> = ({items, material}) => {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(pGeo, material, 600);
    m.castShadow = true;
    return m;
  }, [material]);
  const o = new THREE.Object3D();
  const n = Math.min(600, items.length);
  for (let i = 0; i < n; i++) {
    const it = items[i];
    o.position.set(it.p[0], it.p[1], it.p[2]);
    o.scale.setScalar(Math.max(0.00001, it.r));
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  }
  mesh.count = n;
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};

// ---------------- дом из блоков ----------------
/** список блоков дома: каждый с временем появления; окна — проёмы с тёплым светом */
export const houseLayout = (() => {
  const L = 2.4, Dp = 1.8, rows = 5, bh = 0.3, t = 0.25, gap = 0.006;
  const blocks: {p: V3; ry: number; w: number; row: number}[] = [];
  const rowY = (r: number) => bh / 2 + r * (bh + gap);
  const A = [0.3, 0.6, 0.6, 0.6, 0.3], B = [0.6, 0.6, 0.6, 0.6];
  for (let r = 0; r < rows; r++) {
    const y = rowY(r);
    for (const side of ['front', 'back']) {
      const z = side === 'front' ? Dp / 2 - t / 2 : -Dp / 2 + t / 2;
      const segs = side === 'front' ? (r < 4 ? A : B) : r % 2 ? A : B;
      let x = -L / 2;
      for (const sg of segs) {
        const cx = x + sg / 2;
        x += sg;
        if (side === 'front' && r <= 2 && Math.abs(cx) < 0.01) continue; // дверь
        if (side === 'front' && (r === 2 || r === 3) && Math.abs(Math.abs(cx) - 0.6) < 0.01) continue; // окна
        blocks.push({p: [cx, y, z], ry: 0, w: sg - gap, row: r});
      }
    }
    const inner = Dp - 2 * t;
    const es = r % 2 ? [0.35, 0.6, inner - 0.95] : [inner - 0.95, 0.6, 0.35];
    for (const xs of [-1, 1]) {
      let z = -inner / 2;
      for (const sg of es) {
        blocks.push({p: [xs * (L / 2 - t / 2), y, z + sg / 2], ry: Math.PI / 2, w: sg - gap, row: r});
        z += sg;
      }
    }
  }
  blocks.sort((a, b) => a.row - b.row || a.p[0] - b.p[0]);
  return {blocks, L, Dp, top: rows * (bh + gap), winY: (rowY(2) + rowY(3)) / 2, doorH: 3 * (bh + gap), t, rows};
})();

export const Win: React.FC<{mats: Mats; x: number; y: number; z: number; w: number; h: number; lit: number}> = ({mats, x, y, z, w, h, lit}) => {
  const f = 0.05, dz = 0.07;
  return (
    <group position={[x, y, z]}>
      {/* рама ПВХ */}
      <mesh position={[0, h / 2 - f / 2, 0]} material={mats.pvc} castShadow><boxGeometry args={[w, f, dz]} /></mesh>
      <mesh position={[0, -h / 2 + f / 2, 0]} material={mats.pvc} castShadow><boxGeometry args={[w, f, dz]} /></mesh>
      <mesh position={[-w / 2 + f / 2, 0, 0]} material={mats.pvc} castShadow><boxGeometry args={[f, h, dz]} /></mesh>
      <mesh position={[w / 2 - f / 2, 0, 0]} material={mats.pvc} castShadow><boxGeometry args={[f, h, dz]} /></mesh>
      <mesh position={[0, 0, 0]} material={mats.pvc}><boxGeometry args={[0.035, h, dz * 0.8]} /></mesh>
      {/* стекло и тёплый свет внутри */}
      <mesh position={[0, 0, 0.005]} material={mats.glass}><planeGeometry args={[w - f, h - f]} /></mesh>
      <mesh position={[0, 0, -0.06]}>
        <planeGeometry args={[w - f, h - f]} />
        <meshStandardMaterial color="#3a2a1e" emissive="#ffa040" emissiveIntensity={0.15 + lit * 2.2} />
      </mesh>
      {/* отлив */}
      <mesh position={[0, -h / 2 - 0.012, 0.11]} material={mats.metal} castShadow><boxGeometry args={[w + 0.06, 0.015, 0.12]} /></mesh>
    </group>
  );
};

export const House: React.FC<{mats: Mats; build: number; glowK: number; roofK: number; yard?: boolean}> = ({mats, build, glowK, roofK, yard = true}) => {
  const {blocks, L, Dp, top, t, winY, doorH} = houseLayout;
  const n = blocks.length;
  const roofH = 0.95, over = 0.3;
  const run = L / 2 + over;
  const slope = Math.hypot(run, roofH * (run / (L / 2)));
  const ang = Math.atan2(roofH, L / 2);
  const F = 0.25; // фундамент
  const fin = build > 0.92 ? 1 : 0;
  return (
    <group>
      {yard && (
        <>
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.003, 0.3]} material={mats.grass} receiveShadow><planeGeometry args={[5.2, 4.6]} /></mesh>
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.006, Dp / 2 + 1.0]} material={mats.gravel} receiveShadow><planeGeometry args={[0.7, 1.9]} /></mesh>
          <group position={[-L / 2 - 0.55, 0, Dp / 2 + 0.25]} scale={0.28}><Model name="shrub_02" /></group>
          <group position={[L / 2 + 0.5, 0, Dp / 2 + 0.1]} scale={0.24} rotation={[0, 1.2, 0]}><Model name="shrub_02" /></group>
        </>
      )}
      {/* фундамент */}
      <mesh position={[0, F / 2, 0]} geometry={boxGeo(L + 0.1, F, Dp + 0.1, 0.8, 7, 0.01)} material={mats.concrete} castShadow receiveShadow />
      <group position={[0, F, 0]}>
        {blocks.map((b, i) => {
          const k = clamp(build * n * 1.25 - i * 1.0, 0, 1);
          if (k <= 0) return null;
          const e = 1 - Math.pow(1 - k, 3);
          return (
            <group key={i} position={[b.p[0], b.p[1] + (1 - e) * 1.2, b.p[2]]} rotation={[0, b.ry, 0]}>
              <mesh geometry={boxGeo(b.w, 0.3, 0.25, 0.5, i, 0.006)} material={mats.psbBaked} castShadow receiveShadow />
              {k > 0.98 && <mesh position={[0, -0.003, 0]} material={mats.glue}><boxGeometry args={[b.w + 0.008, 0.306, 0.2]} /></mesh>}
            </group>
          );
        })}
        {fin > 0 && (
          <>
            {/* окна, дверь */}
            {[-0.6, 0.6].map((x) => <Win key={x} mats={mats} x={x} y={winY} z={Dp / 2 - t / 2 + 0.02} w={0.6} h={0.6} lit={glowK} />)}
            <group position={[0, doorH / 2, Dp / 2 - t / 2 + 0.03]}>
              <mesh material={mats.pvc} castShadow><boxGeometry args={[0.6, doorH, 0.06]} /></mesh>
              <mesh position={[0, -0.015, 0.02]} material={mats.wood} castShadow><boxGeometry args={[0.5, doorH - 0.08, 0.05]} /></mesh>
              {[0.25, -0.15].map((yy) => <mesh key={yy} position={[0, yy, 0.047]} material={mats.wood}><boxGeometry args={[0.36, 0.22, 0.01]} /></mesh>)}
              <mesh position={[0.18, -0.02, 0.06]} material={mats.metal}><boxGeometry args={[0.08, 0.015, 0.02]} /></mesh>
            </group>
            <mesh position={[0, 0.015, Dp / 2 + 0.12]} material={mats.concrete} castShadow receiveShadow><boxGeometry args={[0.9, 0.03, 0.35]} /></mesh>
          </>
        )}
        <pointLight position={[0, 0.9, 0.2]} intensity={glowK * 8} distance={4} color="#ffa040" />
        {/* крыша: черепица, свесы, фронтоны, труба */}
        {roofK > 0 && (
          <group position={[0, (1 - roofK) * 1.5, 0]}>
            {[-1, 1].map((s) => (
              <group key={s}>
                <mesh position={[s * (run / 2 - over / 2 + 0.02), top + roofH / 2 - (over / (L / 2)) * roofH / 2 + 0.03, 0]} rotation={[0, 0, -s * ang]} geometry={boxGeo(slope, 0.05, Dp + 0.5, 0.6, 30 + s, 0.005)} material={mats.roofTiles} castShadow receiveShadow />
              </group>
            ))}
            {[-1, 1].map((s) => {
              const shape = new THREE.Shape();
              shape.moveTo(-L / 2, 0);
              shape.lineTo(L / 2, 0);
              shape.lineTo(0, roofH - 0.04);
              shape.lineTo(-L / 2, 0);
              return (
                <mesh key={'g' + s} position={[0, top, s > 0 ? Dp / 2 - t : -Dp / 2]} material={mats.psbBaked} castShadow receiveShadow>
                  <extrudeGeometry args={[shape, {depth: t, bevelEnabled: false}]} />
                </mesh>
              );
            })}
            <mesh position={[0.55, top + roofH * 0.75, -0.3]} material={mats.brickWall} castShadow><boxGeometry args={[0.28, 0.7, 0.28]} /></mesh>
            <mesh position={[0.55, top + roofH * 0.75 + 0.36, -0.3]} material={mats.concrete} castShadow><boxGeometry args={[0.34, 0.04, 0.34]} /></mesh>
          </group>
        )}
      </group>
    </group>
  );
};

/** пружина для 3D (0..1+) */
export const spr = sp;
