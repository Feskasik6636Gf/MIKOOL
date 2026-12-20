import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useLoader, useThree} from '@react-three/fiber';
import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {ContactShadows} from '@react-three/drei';
import {ThreeCanvas} from '@remotion/three';
import {staticFile} from 'remotion';
import {FPS, H, MB, W, clamp, rnd, sp} from './lib';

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

export const Stage: React.FC<{
  cam: V3; look: V3; fov?: number; roll?: number; blur?: [number, number]; children: React.ReactNode; shadowOpacity?: number; keyPos?: V3; keyInt?: number; env?: number; contact?: number; shadowBox?: number;
}> = ({cam, look, fov = 38, roll, blur = [0, 0], children, shadowOpacity = 0.28, keyPos = [-2.4, 4.2, 1.2], keyInt = 2.4, env = 0.95, contact = 0.5, shadowBox = 3}) => (
  <MB bx={blur[0]} by={blur[1]}>
    <ThreeCanvas width={W} height={H} style={{position: 'absolute', inset: 0}} gl={{antialias: true, alpha: true, preserveDrawingBuffer: true}} shadows camera={{fov, near: 0.02, far: 80, position: cam}}>
      <Rig cam={cam} look={look} fov={fov} roll={roll} />
      <Env intensity={env} />
      <hemisphereLight args={['#fff6ec', '#b9ab9b', 0.55]} />
      <directionalLight position={[3, 1.5, 4]} intensity={0.6} color="#f4f6ff" />
      <Clip />
      <directionalLight
        castShadow
        position={keyPos}
        intensity={keyInt}
        color="#fff3e6"
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.01}
        shadow-radius={8}
        shadow-camera-left={-shadowBox}
        shadow-camera-right={shadowBox}
        shadow-camera-top={shadowBox}
        shadow-camera-bottom={-shadowBox}
        shadow-camera-near={0.5}
        shadow-camera-far={20}
      />
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <shadowMaterial opacity={shadowOpacity} color="#3a2a1c" />
      </mesh>
      {contact > 0 && <ContactShadows position={[0, 0.0015, 0]} scale={8} blur={2.2} opacity={contact} far={0.8} resolution={1024} color="#2b1e12" frames={Infinity} />}
      {children}
    </ThreeCanvas>
  </MB>
);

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
    return {psbBaked, psbPlain, bead, brick, brickVar, brickWall, metal, steel, darkMetal, roof, glow};
  }, [c, b, w]);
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
  const L = 2.4, Dp = 1.8, rows = 5, bh = 0.3, bl = 0.6, t = 0.25, gap = 0.006;
  const blocks: {p: V3; ry: number; w: number; row: number}[] = [];
  const rowY = (r: number) => bh / 2 + r * (bh + gap);
  for (let r = 0; r < rows; r++) {
    const y = rowY(r);
    // фасад и задняя стена (вдоль X), перевязка швов
    const segs = r % 2 ? [0.3, 0.6, 0.6, 0.6, 0.3] : [0.6, 0.6, 0.6, 0.6];
    for (const [side, z] of [['front', Dp / 2 - t / 2], ['back', -Dp / 2 + t / 2]] as [string, number][]) {
      let x = -L / 2;
      for (const sg of segs) {
        const cx = x + sg / 2;
        x += sg;
        if (side === 'front' && r === 3 && Math.abs(Math.abs(cx) - 0.6) < 0.01) continue; // окна
        blocks.push({p: [cx, y, z], ry: 0, w: sg - gap, row: r});
      }
    }
    // торцы (вдоль Z) между фасадом и задней стеной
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
  return {blocks, L, Dp, top: rows * (bh + gap), winY: rowY(3), t};
})();

export const House: React.FC<{mats: Mats; build: number; glowK: number; roofK: number}> = ({mats, build, glowK, roofK}) => {
  const {blocks, L, Dp, top} = houseLayout;
  void Dp;
  const n = blocks.length;
  const roofH = 0.9;
  const slope = Math.hypot(L / 2 + 0.25, roofH);
  const ang = Math.atan2(roofH, L / 2 + 0.25);
  return (
    <group>
      {blocks.map((b, i) => {
        const k = clamp(build * n * 1.25 - i * 1.0, 0, 1); // по очереди
        if (k <= 0) return null;
        const e = 1 - Math.pow(1 - k, 3);
        return (
          <group key={i} position={[b.p[0], b.p[1] + (1 - e) * 1.2, b.p[2]]} rotation={[0, b.ry, 0]}>
            <mesh geometry={boxGeo(b.w, 0.3, 0.25, 0.5, i)} material={mats.psbBaked} castShadow receiveShadow />
          </group>
        );
      })}
      {/* окна: тёплый свет изнутри */}
      {build > 0.75 && [-0.6, 0.6].map((x, i) => (
        <mesh key={i} position={[x, houseLayout.winY, Dp / 2 - houseLayout.t + 0.02]} material={mats.glow}>
          <planeGeometry args={[0.6, 0.3]} />
        </mesh>
      ))}
      <pointLight position={[0, 0.8, 0]} intensity={glowK * 6} distance={4} color="#ffa040" />
      {/* крыша */}
      {roofK > 0 &&
        [-1, 1].map((s) => (
          <mesh key={s} position={[s * (L / 4 + 0.06), top + roofH / 2 + (1 - roofK) * 1.5, 0]} rotation={[0, 0, -s * ang]} material={mats.roof} castShadow receiveShadow>
            <boxGeometry args={[slope + 0.05, 0.04, Dp + 0.5]} />
          </mesh>
        ))}
      {roofK > 0 &&
        [-1, 1].map((s) => {
          const shape = new THREE.Shape();
          shape.moveTo(-L / 2, 0);
          shape.lineTo(L / 2, 0);
          shape.lineTo(0, roofH - 0.05);
          shape.lineTo(-L / 2, 0);
          return (
            <mesh key={'g' + s} position={[0, top + (1 - roofK) * 1.5, s > 0 ? Dp / 2 - 0.25 : -Dp / 2]} material={mats.psbBaked} castShadow receiveShadow>
              <extrudeGeometry args={[shape, {depth: 0.25, bevelEnabled: false}]} />
            </mesh>
          );
        })}
    </group>
  );
};

/** пружина для 3D (0..1+) */
export const spr = sp;
