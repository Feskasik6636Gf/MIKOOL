// Реквизит полной версии: всё из примитивов в стиле мультяшного cel-shading. Каждая функция создаёт объект один раз и дальше только
// показывает/прячет/двигает (чистая функция от T), чтобы кадры не мигали.
import * as THREE from 'three';
import type {Stage} from '../engine/stage';
import type {Char} from '../engine/char';
import {toon, V} from '../engine/core';

const cache = (st: Stage) => { const s = st as any; s.__props ??= {}; return s.__props as Record<string, THREE.Object3D>; };
function once(st: Stage, key: string, make: () => THREE.Object3D, parent?: THREE.Object3D): THREE.Object3D {
	const c = cache(st); let o = c[key];
	if (!o) { o = make(); o.name = key; o.traverse((m: any) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); (parent ?? st.scene).add(o); c[key] = o;
		if (!(st as any).__propWrap) { const r0 = st.reset.bind(st); st.reset = () => { r0(); for (const q of Object.values(cache(st))) q.visible = false; }; (st as any).__propWrap = true; } }
	return o;
}
const box = (w: number, h: number, d: number, col: string, p: number[] = [0, 0, 0], rim = 0.3) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(col, {rim} as any)); m.position.set(p[0], p[1], p[2]); return m; };
const cyl = (r0: number, r1: number, h: number, col: string, p: number[] = [0, 0, 0], seg = 14) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, seg), toon(col, {rim: 0.3} as any)); m.position.set(p[0], p[1], p[2]); return m; };
const sph = (r: number, col: string, p: number[] = [0, 0, 0], sc: number[] = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), toon(col, {rim: 0.4} as any)); m.position.set(p[0], p[1], p[2]); m.scale.set(sc[0], sc[1], sc[2]); return m; };

/** показать объект в мире */
export function place(st: Stage, key: string, make: () => THREE.Object3D, p: number[], yaw = 0, s = 1, rot: number[] = [0, 0, 0]) {
	const o = once(st, key, make); o.visible = true; o.position.set(p[0], p[1], p[2]); o.rotation.set(rot[0], yaw, rot[2], 'YXZ'); o.rotation.x = rot[0]; o.scale.setScalar(s); return o;
}
/** прикрепить к кисти/голове: on=false прячет */
const HELD: THREE.Object3D[] = [];
/** каждый кадр перед расстановкой: всё, что держат/носят, прячется (дальше сцена включает нужное) */
export const hideHeld = () => { for (const o of HELD) o.visible = false; };
export function hold(c: Char, bone: 'L' | 'R' | 'head', key: string, make: () => THREE.Object3D, on: boolean, pos: number[] = [0, 0, 0], rot: number[] = [0, 0, 0], s = 1) {
	const b = bone === 'L' ? c.handL : bone === 'R' ? c.handR : c.head;
	let o = b.getObjectByName(key + '@' + c.tag) as THREE.Object3D | undefined;
	if (!o) { o = make(); o.name = key + '@' + c.tag; o.traverse((m: any) => { if (m.isMesh) { m.castShadow = true; } }); b.add(o); HELD.push(o); }
	o.visible = on; o.position.set(pos[0], pos[1], pos[2]); o.rotation.set(rot[0], rot[1], rot[2]); o.scale.setScalar(s); return o;
}

// ---- мелочи в руках ----
export const mkHelmet = () => { const g = new THREE.Group(); g.add(sph(0.14, '#d8483a', [0, 0.1, 0], [1, 0.95, 1.1])); g.add(box(0.2, 0.07, 0.04, '#17132a', [0, 0.1, 0.13])); g.add(box(0.06, 0.03, 0.25, '#f4efe4', [0, 0.23, 0])); return g; };
export const mkBowl = () => { const g = new THREE.Group(); g.add(cyl(0.05, 0.1, 0.09, '#f4efe4', [0, 0.04, 0], 16)); g.add(cyl(0.085, 0.085, 0.01, '#d8883a', [0, 0.085, 0], 16)); g.add(box(0.015, 0.14, 0.015, '#8a6a46', [0.03, 0.14, 0])); return g; };
export const mkHat = (ears = false) => () => { const g = new THREE.Group(); g.add(sph(0.155, '#c85a4a', [0, 0.0, 0], [1, 0.9, 1.05])); g.add(cyl(0.15, 0.15, 0.05, '#f2d0a0', [0, -0.08, 0], 18)); g.add(sph(0.04, '#f2d0a0', [0, 0.14, 0]));
	if (ears) { g.add(sph(0.05, '#c85a4a', [-0.11, 0.13, 0], [0.7, 1.4, 0.7])); g.add(sph(0.05, '#c85a4a', [0.11, 0.13, 0], [0.7, 1.4, 0.7])); } return g; };
export const mkRock = () => { const g = new THREE.Group(); g.add(sph(0.12, '#8a8a92', [0, 0.1, 0], [1.1, 0.85, 1])); g.add(sph(0.07, '#9a9aa2', [0.06, 0.16, 0.02])); return g; };
export const mkPipe = () => { const g = new THREE.Group(); const p = cyl(0.025, 0.025, 1.4, '#7a7f88', [0, 0, 0], 10); p.rotation.x = Math.PI / 2; g.add(p); const r = cyl(0.03, 0.03, 0.03, '#5a5f68', [0, 0, 0.7], 10); r.rotation.x = Math.PI / 2; g.add(r); return g; };
export const mkKnit = () => { const g = new THREE.Group(); g.add(sph(0.07, '#d8483a', [0, 0.05, 0.02])); const n1 = cyl(0.008, 0.008, 0.3, '#d8c8a0', [0.03, 0.12, 0]); n1.rotation.z = 0.5; const n2 = cyl(0.008, 0.008, 0.3, '#d8c8a0', [-0.03, 0.12, 0]); n2.rotation.z = -0.5; g.add(n1, n2); g.add(box(0.12, 0.1, 0.02, '#c85a4a', [0, 0.17, 0])); return g; };
export const mkPhone = () => { const g = new THREE.Group(); g.add(box(0.07, 0.015, 0.14, '#17132a')); g.add(box(0.06, 0.005, 0.12, '#7fd8ff', [0, 0.01, 0])); return g; };

// ---- мир ----
export const mkTree = () => { const g = new THREE.Group(); g.add(cyl(0.3, 0.45, 5.0, '#6a4a30', [0, 2.5, 0], 10)); for (const [x, y, z, r] of [[0, 6.2, 0, 2.3], [1.4, 5.3, 0.4, 1.7], [-1.5, 5.6, -0.3, 1.8], [0.3, 7.4, 0.2, 1.5], [-0.4, 5.0, 1.2, 1.5]] as number[][]) g.add(sph(r, '#4aa05a', [x, y, z], [1, 0.85, 1]));
	g.add(cyl(0.12, 0.2, 1.6, '#6a4a30', [0.9, 3.6, 0], 8)); (g.children[g.children.length - 1] as THREE.Mesh).rotation.z = -0.9; return g; };
export const mkBike = () => { const g = new THREE.Group(); const wheel = (z: number) => { const w = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.09, 10, 20), toon('#17132a', {rim: 0.2} as any)); w.rotation.y = Math.PI / 2; w.position.set(0, 0.43, z); const hub = cyl(0.1, 0.1, 0.14, '#b8bcc8', [0, 0.43, z]); hub.rotation.z = Math.PI / 2; g.add(w, hub); };
	wheel(-0.75); wheel(0.75); g.add(box(0.2, 0.28, 0.9, '#b8283a', [0, 0.78, 0.0])); g.add(box(0.26, 0.2, 0.42, '#d8483a', [0, 1.02, 0.18])); g.add(box(0.2, 0.08, 0.5, '#2a2230', [0, 0.95, -0.38]));
	g.add(box(0.14, 0.45, 0.14, '#a8acb8', [0, 0.7, 0.62])); const bar = cyl(0.025, 0.025, 0.72, '#a8acb8', [0, 1.02, 0.66], 8); bar.rotation.z = Math.PI / 2; g.add(bar); g.add(sph(0.1, '#f8e8a8', [0, 0.88, 0.88], [1, 1, 0.6])); g.add(cyl(0.05, 0.05, 0.5, '#a8acb8', [0.17, 0.35, -0.2], 10)); (g.children[g.children.length - 1] as THREE.Mesh).rotation.x = Math.PI / 2; return g; };
export const mkGoat = () => { const g = new THREE.Group(); g.add(box(0.5, 0.42, 0.95, '#efe9dc', [0, 0.72, 0])); for (const [x, z] of [[-0.18, -0.38], [0.18, -0.38], [-0.18, 0.38], [0.18, 0.38]]) g.add(cyl(0.04, 0.05, 0.5, '#d8d0c0', [x, 0.25, z], 8));
	g.add(box(0.26, 0.28, 0.34, '#efe9dc', [0, 1.08, 0.58])); g.add(box(0.14, 0.14, 0.2, '#e0d8c6', [0, 0.98, 0.78])); g.add(box(0.05, 0.14, 0.05, '#efe9dc', [0, 0.82, 0.8])); g.add(sph(0.02, '#17132a', [-0.07, 1.12, 0.74])); g.add(sph(0.02, '#17132a', [0.07, 1.12, 0.74]));
	for (const sx of [-1, 1]) { const h = cyl(0.01, 0.03, 0.2, '#8a7a66', [0.07 * sx, 1.28, 0.55], 6); h.rotation.x = -0.4; h.rotation.z = -0.3 * sx; g.add(h); const e = box(0.12, 0.04, 0.07, '#d8d0c0', [0.17 * sx, 1.14, 0.56]); e.rotation.z = 0.4 * sx; g.add(e); }
	g.add(cyl(0.02, 0.03, 0.2, '#efe9dc', [0, 0.95, -0.52], 6)); (g.children[g.children.length - 1] as THREE.Mesh).rotation.x = -0.9; return g; };
export const mkWoodMan = () => { const g = new THREE.Group(); g.add(cyl(0.12, 0.15, 1.7, '#8a6a46', [0, 0.85, 0], 10)); g.add(sph(0.16, '#a07848', [0, 1.8, 0])); for (const sx of [-1, 1]) { const s = cyl(0.03, 0.03, 0.4, '#a8acb8', [0.3 * sx, 1.35, 0.1], 8); s.rotation.z = Math.PI / 2; g.add(s); const fist = sph(0.1, '#c0463a', [0.52 * sx, 1.35, 0.1]); g.add(fist); }
	g.add(box(0.7, 0.1, 0.5, '#6a4a30', [0, 0.05, 0])); return g; };
export const mkFork = () => { const g = new THREE.Group(); g.add(box(0.012, 0.18, 0.006, '#c8ccd8', [0, 0.09, 0])); for (const x of [-0.012, 0, 0.012]) g.add(box(0.004, 0.06, 0.006, '#c8ccd8', [x, 0.21, 0])); return g; };
export const mkBread = () => { const g = new THREE.Group(); g.add(box(0.4, 0.14, 0.14, '#d8a86a', [0, 0.08, 0])); g.add(sph(0.07, '#d8a86a', [0.0, 0.16, 0], [2.6, 0.7, 1])); return g; };
export const mkToast = () => { const g = new THREE.Group(); g.add(box(0.12, 0.13, 0.025, '#e8c07a', [0, 0.065, 0])); return g; };
export const mkHorse = () => { const g = new THREE.Group(); g.add(box(0.5, 0.55, 1.5, '#8a5a38', [0, 1.2, 0])); for (const [x, z] of [[-0.18, -0.6], [0.18, -0.6], [-0.18, 0.6], [0.18, 0.6]]) g.add(cyl(0.05, 0.07, 0.95, '#7a4a2a', [x, 0.47, z], 8)); const n = box(0.2, 0.7, 0.3, '#8a5a38', [0, 1.7, 0.85]); n.rotation.x = 0.4; g.add(n); g.add(box(0.2, 0.22, 0.45, '#7a4a2a', [0, 2.0, 1.1])); g.add(box(0.04, 0.4, 0.2, '#2a1a10', [0, 1.8, 0.65])); return g; };
export const mkLumpy = () => sph(1, '#c86a7a');
void V;

// ---- метка на груди (число 1): плоскость в мире у кости груди, повёрнута по корню (без догадок о локальных осях кости) ----
export function chestMark(st: Stage, c: Char, on: boolean, txt = '1', col = '#111018') {
	const key = 'chest_' + c.tag + txt; const o = once(st, key, () => {
		const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d')!; x.clearRect(0, 0, 256, 256); x.fillStyle = col; x.font = '900 230px Montserrat, Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 128, 140);
		const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}));
		m.renderOrder = 3; m.castShadow = false; const g = new THREE.Group(); g.add(m); return g; });
	o.visible = on && c.root.visible; if (!o.visible) return;
	const b = c.bones['spine_03'] ?? c.bones['spine_02']; const p = new THREE.Vector3(); b.getWorldPosition(p);
	const yaw = c.root.rotation.y, s = c.root.scale.y;
	o.position.set(p.x + Math.sin(yaw) * 0.135 * s, p.y - 0.02 * s, p.z + Math.cos(yaw) * 0.135 * s); o.rotation.set(0, yaw, 0); o.scale.setScalar(s);
}
export const mkPool = () => { const g = new THREE.Group(); const w = 5.2, d = 5.2, h = 1.0;
	for (const [x, z, sx, sz] of [[0, -d / 2, w, 0.2], [0, d / 2, w, 0.2], [-w / 2, 0, 0.2, d], [w / 2, 0, 0.2, d]]) g.add(box(sx, h, sz, '#cfe6f2', [x, h / 2, z]));
	const wm = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({color: '#8fd0f0', transparent: true, opacity: 0.55, depthWrite: false})); wm.rotation.x = -Math.PI / 2; wm.position.y = 0.8; g.add(wm);
	g.add(box(w, 0.04, d, '#dff4ff', [0, 0.02, 0]));
	for (let i = 0; i < 9; i++) g.add(box(0.5 + (i % 3) * 0.2, 0.12, 0.5 + (i % 2) * 0.2, '#f2fbff', [-2 + (i % 3) * 1.9 + Math.sin(i) * 0.3, 0.84, -2 + Math.floor(i / 3) * 1.9 + Math.cos(i) * 0.3]));
	return g; };
export const mkElevator = () => { const g = new THREE.Group(); const w = 3.6, d = 3.6, h = 2.5;
	g.add(box(w, 0.1, d, '#8a8a96', [0, 0.0, 0])); g.add(box(w, 0.1, d, '#6a6a76', [0, h, 0])); g.add(box(0.1, h, d, '#b8b4a8', [-w / 2, h / 2, 0])); g.add(box(0.1, h, d, '#b8b4a8', [w / 2, h / 2, 0])); g.add(box(w, h, 0.1, '#a8a498', [0, h / 2, -d / 2]));
	g.add(box(0.25, 0.9, 0.04, '#2a2a30', [w / 2 - 0.1, 1.2, 0.4])); g.add(sph(0.05, '#f2c040', [w / 2 - 0.13, 1.5, 0.4])); g.add(sph(0.05, '#f2c040', [w / 2 - 0.13, 1.35, 0.4]));
	return g; };
export const mkWetRock = () => { const g = new THREE.Group(); g.add(sph(0.22, '#4a6a8a', [0, 0.12, 0], [1.2, 0.6, 1])); return g; };
export const mkRoot = () => { const g = new THREE.Group(); const c = cyl(0.05, 0.09, 1.4, '#f4f1e6', [0, 0.7, 0], 8); g.add(c); g.add(sph(0.07, '#f4f1e6', [0, 1.42, 0])); return g; };
export const mkBarn = () => { const g = new THREE.Group(); g.add(box(3.4, 2.4, 3.0, '#a8382e', [0, 1.2, 0])); const r = box(3.8, 0.2, 3.4, '#6a3a30', [0, 2.5, 0]); g.add(r); g.add(box(1.2, 1.6, 0.06, '#f4efe4', [0, 0.8, 1.52])); return g; };
export const mkDebris = () => { const g = new THREE.Group(); for (let i = 0; i < 9; i++) { const b = box(0.4 + (i % 3) * 0.2, 0.2, 0.3, i % 2 ? '#a8382e' : '#6a3a30', [Math.sin(i * 2.1) * 1.6, 0.1 + (i % 2) * 0.1, Math.cos(i * 1.7) * 1.4]); b.rotation.y = i; g.add(b); } return g; };
export const mkPoo = () => sph(0.07, '#5a3a22', [0, 0.04, 0], [1, 0.6, 1]);
export const mkShoes = () => { const g = new THREE.Group(); g.add(box(0.1, 0.07, 0.24, '#8a5a38', [-0.07, 0, 0])); g.add(box(0.1, 0.07, 0.24, '#8a5a38', [0.07, 0, 0])); return g; };
export const mkGrassBit = () => { const g = new THREE.Group(); for (let i = 0; i < 5; i++) g.add(cyl(0.0, 0.03, 0.18, '#f4f6ee', [(i - 2) * 0.03, 0.09, 0], 5)); return g; };
export const mkSlidingDoor = () => { const g = new THREE.Group(); g.add(box(2.4, 0.1, 0.2, '#4a4a54', [0, 2.2, 0])); const a = box(1.0, 2.1, 0.04, '#bfe4f0', [-0.55, 1.05, 0]); a.name = 'dl'; const b = box(1.0, 2.1, 0.04, '#bfe4f0', [0.55, 1.05, 0]); b.name = 'dr'; g.add(a, b); return g; };

// ================= «A Thousand Days with Death» =================
export const mkPickup = () => { const g = new THREE.Group(); const Y = '#f2c230', D = '#2a2c36';
	g.add(box(1.9, 0.75, 4.9, Y, [0, 0.75, 0])); g.add(box(1.8, 0.7, 1.9, Y, [0, 1.42, 0.55])); g.add(box(1.82, 0.5, 0.06, '#3a4a5a', [0, 1.46, 1.5])); g.add(box(1.82, 0.45, 0.06, '#3a4a5a', [0, 1.46, -0.38]));
	g.add(box(1.7, 0.45, 1.7, '#d8a820', [0, 0.95, -1.6])); g.add(box(1.9, 0.18, 0.1, D, [0, 0.5, 2.5])); g.add(box(0.5, 0.16, 0.06, '#fff2b0', [-0.65, 0.95, 2.47])); g.add(box(0.5, 0.16, 0.06, '#fff2b0', [0.65, 0.95, 2.47]));
	for (const [x, z] of [[-0.95, 1.5], [0.95, 1.5], [-0.95, -1.5], [0.95, -1.5]]) { const w = cyl(0.38, 0.38, 0.28, D, [x, 0.38, z], 14); w.rotation.z = Math.PI / 2; g.add(w); const h = cyl(0.2, 0.2, 0.3, '#c8ccd8', [x, 0.38, z], 10); h.rotation.z = Math.PI / 2; g.add(h); }
	return g; };
export const mkScythe = () => { const g = new THREE.Group(); const s = cyl(0.018, 0.018, 1.9, '#6a4a30', [0, 0.95, 0], 8); g.add(s); const b = box(0.55, 0.035, 0.06, '#c8ccd8', [0.27, 1.88, 0]); b.rotation.z = -0.25; g.add(b); g.add(box(0.22, 0.03, 0.05, '#c8ccd8', [0.62, 1.8, 0])); return g; };
export const mkHourglass = () => { const g = new THREE.Group(); g.add(cyl(0.05, 0.05, 0.012, '#b8883a', [0, 0.1, 0], 12)); g.add(cyl(0.05, 0.05, 0.012, '#b8883a', [0, -0.1, 0], 12));
	g.add(new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.09, 12), toon('#cfe8f4', {rim: 0.4} as any))); (g.children[2] as THREE.Mesh).position.y = 0.05; const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.09, 12), toon('#cfe8f4', {rim: 0.4} as any)); c2.rotation.x = Math.PI; c2.position.y = -0.05; g.add(c2);
	g.add(sph(0.012, '#4aa8ff', [0, 0.0, 0])); return g; };
export const mkShoe1 = () => { const g = new THREE.Group(); g.add(box(0.1, 0.07, 0.26, '#f2efe6', [0, 0.035, 0])); g.add(box(0.1, 0.04, 0.12, '#d8483a', [0, 0.085, -0.05])); g.add(box(0.105, 0.02, 0.27, '#9a9aa2', [0, 0.01, 0])); return g; };
export const mkHotdog = () => { const g = new THREE.Group(); g.add(box(0.05, 0.04, 0.2, '#e8c07a', [0, 0, 0])); g.add(box(0.035, 0.03, 0.22, '#c4402f', [0, 0.025, 0])); return g; };
export const mkPigeon = () => { const g = new THREE.Group(); g.add(sph(0.11, '#8a8f9c', [0, 0.18, 0], [0.9, 0.9, 1.3])); g.add(sph(0.06, '#6a6f7c', [0, 0.3, 0.14])); g.add(box(0.02, 0.02, 0.05, '#e8a83a', [0, 0.29, 0.21])); g.add(box(0.06, 0.02, 0.15, '#6a6f7c', [0, 0.16, -0.18]));
	for (const x of [-0.03, 0.03]) g.add(box(0.012, 0.1, 0.012, '#c4604a', [x, 0.05, 0.0])); g.add(sph(0.022, '#fff', [0.035, 0.31, 0.17]), sph(0.022, '#fff', [-0.035, 0.31, 0.17])); return g; };
/** дождь вокруг камеры: капли-штрихи падают (fall) или висят стеклянными бусинами (frozen); чистая функция от T */
export function rain(st: Stage, T: number, mode: 'fall' | 'frozen', cam: number[], density = 1) {
	const N = 900;
	const o = once(st, 'rain_' + mode, () => { const g = new THREE.Group(); const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 6, 4), new THREE.MeshBasicMaterial({color: mode === 'fall' ? '#b8d0e8' : '#dff0ff', transparent: true, opacity: mode === 'fall' ? 0.55 : 0.85, depthWrite: false}), N); im.frustumCulled = false; im.name = 'im'; im.layers.set(1); g.add(im); return g; }) as THREE.Group;
	o.visible = true; const im = o.getObjectByName('im') as THREE.InstancedMesh; const m = new THREE.Matrix4(); const q = new THREE.Quaternion(); const sc = new THREE.Vector3(); const p = new THREE.Vector3();
	const R = 9, H = 7;
	for (let i = 0; i < N; i++) {
		const h1 = Math.sin(i * 12.9898) * 43758.5453, h2 = Math.sin(i * 78.233) * 12345.6789, h3 = Math.sin(i * 39.346) * 98765.4321;
		const fx = h1 - Math.floor(h1), fy = h2 - Math.floor(h2), fz = h3 - Math.floor(h3);
		const vis = i < N * density;
		let y = fy * H, x = (fx - 0.5) * 2 * R, z = (fz - 0.5) * 2 * R;
		if (mode === 'fall') { y = ((fy * H - T * (9 + fx * 3)) % H + H) % H; sc.set(0.012, 0.55, 0.012); }
		else { y = fy * H + Math.sin(T * 0.4 + i) * 0.02; sc.set(0.03, 0.03, 0.03); }
		p.set(cam[0] + x, cam[1] - 2.2 + y, cam[2] + z);
		if (!vis) sc.set(0, 0, 0);
		m.compose(p, q, sc); im.setMatrixAt(i, m);
	}
	im.instanceMatrix.needsUpdate = true; return o;
}

// ================= реквизит второй части =================
/** тонкая лента/нить/верёвка между двумя мировыми точками (чистая функция от аргументов) */
export function link(st: Stage, key: string, a: number[], b: number[], color = '#dfe8f4', w = 0.02, glow = false) {
	const o = once(st, 'lnk_' + key, () => { const m = glow ? new THREE.MeshBasicMaterial({color}) : toon(color); const me = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), m); me.castShadow = false; return me; }) as THREE.Mesh;
	o.visible = true; const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; const L = Math.hypot(dx, dy, dz) || 1e-3;
	o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.scale.set(w, w, L); o.lookAt(b[0], b[1], b[2]); o.scale.set(w, w, L); return o;
}
export const mkShears = () => { const g = new THREE.Group(); for (const s of [-1, 1]) { const b = box(0.012, 0.012, 0.3, '#c8ccd8', [0.012 * s, 0, 0.14]); b.rotation.y = -0.05 * s; g.add(b); const h = box(0.03, 0.012, 0.14, '#d8483a', [0.03 * s, 0, -0.07]); g.add(h); } return g; };
export const mkVeil = () => { const g = new THREE.Group(); g.add(box(0.3, 0.012, 0.3, '#f6f1ea', [0, 0.1, -0.02])); g.add(box(0.26, 0.5, 0.01, '#f6f1ea', [0, -0.1, -0.2])); return g; };
export const mkHardhat = () => { const g = new THREE.Group(); g.add(sph(0.17, '#e8c02a', [0, 0.1, 0], [1, 0.8, 1.1])); g.add(box(0.3, 0.015, 0.34, '#e8c02a', [0, 0.04, 0.03])); return g; };
export const mkWing = () => { const g = new THREE.Group(); g.add(cyl(0.07, 0.07, 0.1, '#ff7a1a', [0, 0, 0], 14)); return g; };
export const mkCup = () => { const g = new THREE.Group(); g.add(cyl(0.04, 0.032, 0.08, '#f4efe4', [0, 0.04, 0], 14)); g.add(cyl(0.034, 0.034, 0.004, '#4a2a1a', [0, 0.078, 0], 14)); g.add(box(0.02, 0.04, 0.008, '#f4efe4', [0.05, 0.04, 0])); return g; };
export const mkChalkboard = () => { const g = new THREE.Group(); g.add(box(0.32, 0.24, 0.02, '#2a3a2e', [0, 0, 0])); g.add(box(0.34, 0.26, 0.012, '#8a6a46', [0, 0, -0.01])); g.add(box(0.2, 0.012, 0.004, '#f4efe4', [0, 0.02, 0.012])); return g; };
export const mkBag = () => { const g = new THREE.Group(); g.add(box(0.2, 0.26, 0.12, '#b8905a', [0, 0.13, 0])); g.add(box(0.2, 0.04, 0.12, '#a07a48', [0, 0.28, 0])); return g; };
export const mkScrewdriver = () => { const g = new THREE.Group(); g.add(cyl(0.012, 0.012, 0.18, '#c8ccd8', [0, 0.1, 0], 8)); g.add(cyl(0.02, 0.02, 0.1, '#d8483a', [0, -0.02, 0], 10)); return g; };
export const mkBrassGlass = (blue = true) => () => { const g = new THREE.Group(); g.add(cyl(0.07, 0.07, 0.014, '#b8883a', [0, 0.16, 0], 14)); g.add(cyl(0.07, 0.07, 0.014, '#b8883a', [0, -0.16, 0], 14));
	const cm = toon('#cfe8f4', {rim: 0.4} as any); const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.15, 12), cm); c1.position.y = 0.085; g.add(c1); const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.15, 12), cm); c2.rotation.x = Math.PI; c2.position.y = -0.085; g.add(c2);
	for (const x of [-0.065, 0.065]) g.add(cyl(0.006, 0.006, 0.33, '#b8883a', [x, 0, 0], 6)); if (blue) g.add(sph(0.014, '#4aa8ff', [0, 0, 0])); return g; };
export const mkSuitcase = (c = '#8a4a2a') => () => { const g = new THREE.Group(); g.add(box(0.7, 0.45, 0.25, c, [0, 0.0, 0])); g.add(box(0.2, 0.05, 0.06, '#d8c080', [0, 0.26, 0])); return g; };
export const mkBoat = () => { const g = new THREE.Group(); g.add(box(1.6, 0.4, 4.0, '#7a4a2a', [0, 0.2, 0])); g.add(box(1.2, 0.1, 3.6, '#5a3a22', [0, 0.45, 0])); return g; };
export const mkIceHole = () => { const g = new THREE.Group(); g.add(cyl(1.3, 1.3, 0.03, '#10283e', [0, 0.02, 0], 20)); return g; };
export const mkLeaf = (c: string) => () => { const g = new THREE.Group(); g.add(box(0.5, 0.36, 0.01, '#14181c', [0, 0, 0])); g.add(box(0.42, 0.28, 0.012, c, [0, 0, 0.004])); return g; };
export const mkCoffeeTray = () => { const g = new THREE.Group(); g.add(box(0.5, 0.03, 0.4, '#6a6a72', [0, 0, 0])); return g; };

// ================= реквизит третьей части =================
export const mkSock = () => { const g = new THREE.Group(); g.add(cyl(0.05, 0.045, 0.18, '#f4f1ea', [0, -0.04, 0], 10)); g.add(cyl(0.052, 0.052, 0.03, '#d8483a', [0, 0.04, 0], 10)); return g; };
export const mkSleeve = () => { const g = new THREE.Group(); g.add(cyl(0.07, 0.06, 0.6, '#17171d', [0, 0, 0], 10)); g.add(cyl(0.075, 0.075, 0.04, '#5a5a66', [0, 0.3, 0], 10)); return g; };
export const mkWrap = () => { const g = new THREE.Group(); g.add(cyl(0.045, 0.045, 0.09, '#17171d', [0, 0, 0], 10)); return g; };
export const mkRedLine = () => { const g = new THREE.Group(); g.add(box(0.075, 0.006, 0.01, '#d8302a', [0, 0.0, 0.0])); return g; };
export const mkRing = () => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 6, 28), new THREE.MeshBasicMaterial({color: '#dff0ff', transparent: true, opacity: 0.8})); m.rotation.x = Math.PI / 2; g.add(m); return g; };
export const mkMetro = (cars = 4) => () => { const g = new THREE.Group(); const L = 14;
	for (let i = 0; i < cars; i++) { const x = (i - (cars - 1) / 2) * (L + 0.5);
		g.add(box(L, 3.0, 3.0, '#c8ccd8', [x, 1.7, 0])); g.add(box(L, 0.5, 3.04, '#7a2a30', [x, 0.8, 0])); g.add(box(L + 0.02, 0.2, 3.06, '#2a2a34', [x, 3.25, 0])); g.add(box(L - 1, 0.18, 2.6, '#9a9aa2', [x, 3.4, 0]));
		for (const dx of [-3.5, 3.5]) g.add(box(1.5, 2.3, 0.06, '#3a4a5a', [x + dx, 1.5, 1.5]));
		for (let j = 0; j < 4; j++) for (const dx of [-5.2 + j * 2.6 + (j > 1 ? 1.6 : 0)]) g.add(box(1.4, 0.8, 0.06, '#7ab0d0', [x + dx, 2.2, 1.52]));
		for (const dx of [-5, -4, 4, 5]) { const w = cyl(0.4, 0.4, 0.3, '#1a1a1e', [x + dx, 0.0, 0.9], 12); w.rotation.x = Math.PI / 2; g.add(w); }
		g.add(box(0.5, 0.6, 0.6, '#1a1a1e', [x + (L + 0.5) / 2, 1.0, 0])); }
	return g; };
export const mkVending = () => { const g = new THREE.Group(); const R = '#d8483a'; g.add(box(1.6, 0.1, 1.0, R, [0, 0.05, 0])); g.add(box(1.6, 0.1, 1.0, R, [0, 2.05, 0])); g.add(box(0.1, 2.0, 1.0, R, [-0.75, 1.0, 0])); g.add(box(0.1, 2.0, 1.0, R, [0.75, 1.0, 0])); g.add(box(1.6, 2.0, 0.08, '#8a2a22', [0, 1.0, -0.46]));
	const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.9), new THREE.MeshBasicMaterial({color: '#bfe2f0', transparent: true, opacity: 0.18, depthWrite: false})); gl.position.set(0, 1.0, 0.48); g.add(gl);
	for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) g.add(box(0.2, 0.14, 0.3, ['#f2c040', '#4a8ad8', '#4ac070'][(i + (sx > 0 ? 1 : 0)) % 3], [sx * 0.55, 0.35 + i * 0.3, 0.2])); return g; };
export const mkRibCage = () => { const g = new THREE.Group(); const B = '#e6dfcb'; for (let i = 0; i < 6; i++) { const y = 0.25 + i * 0.22, r = 0.62 - Math.abs(i - 2.5) * 0.04; for (let a = 0; a < 10; a++) { if (a === 0) continue; const th = (a / 10) * Math.PI * 2; const rb = box(0.06, 0.05, 0.3, B, [Math.sin(th) * r, y, Math.cos(th) * r]); rb.rotation.y = th; g.add(rb); } }
	g.add(box(0.1, 1.5, 0.1, B, [0, 0.8, -0.6])); g.add(sph(0.4, B, [0, 1.95, -0.1], [1, 1.1, 1.1])); g.add(box(0.12, 0.12, 0.06, '#17171d', [-0.14, 1.97, 0.28])); g.add(box(0.12, 0.12, 0.06, '#17171d', [0.14, 1.97, 0.28])); return g; };
export const mkLantern = () => { const g = new THREE.Group(); g.add(box(0.12, 0.16, 0.12, '#3a3a42', [0, 0, 0])); g.add(sph(0.06, '#ffd890', [0, 0.0, 0])); return g; };
export const mkBigSkel = () => { const g = new THREE.Group(); const B = '#e6dfcb'; g.add(sph(0.3, B, [0, 2.55, 0], [1, 1.15, 1])); g.add(box(0.2, 0.1, 0.1, '#17171d', [0.0, 2.5, 0.28])); g.add(box(0.12, 1.1, 0.12, B, [0, 1.7, -0.05]));
	for (let i = 0; i < 5; i++) { const y = 2.1 - i * 0.2; for (const s of [-1, 1]) { const rb = box(0.04, 0.04, 0.6, B, [s * 0.32, y, 0.2]); rb.rotation.y = s * 0.55; g.add(rb); } }
	g.add(box(0.8, 0.2, 0.4, B, [0, 0.95, 0])); for (const s of [-1, 1]) { g.add(box(0.14, 0.95, 0.14, B, [s * 0.22, 0.5, 0.1])); g.add(box(0.14, 0.14, 0.5, B, [s * 0.22, 0.05, 0.3])); } return g; };
export const mkTable = () => { const g = new THREE.Group(); g.add(box(1.8, 0.08, 1.0, '#6a4a2e', [0, 0.72, 0])); for (const [x, z] of [[-0.8, -0.4], [0.8, -0.4], [-0.8, 0.4], [0.8, 0.4]]) g.add(box(0.08, 0.72, 0.08, '#5a3e26', [x, 0.36, z])); return g; };
export const mkChair = () => { const g = new THREE.Group(); g.add(box(0.5, 0.06, 0.5, '#5a3e26', [0, 0.44, 0])); g.add(box(0.5, 0.5, 0.05, '#5a3e26', [0, 0.72, -0.22])); for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) g.add(box(0.05, 0.44, 0.05, '#4a2e1e', [x, 0.22, z])); return g; };
export const mkAmbulance = () => { const g = new THREE.Group(); g.add(box(2.1, 1.5, 4.6, '#f4f1ea', [0, 1.1, -0.3])); g.add(box(2.0, 1.0, 1.4, '#f4f1ea', [0, 0.9, 2.5])); g.add(box(1.9, 0.5, 0.06, '#3a4a5a', [0, 1.3, 3.18])); g.add(box(2.12, 0.28, 4.62, '#d8302a', [0, 0.9, -0.3]));
	g.add(box(0.3, 0.2, 0.5, '#e82a2a', [-0.5, 1.95, 0.0])); g.add(box(0.3, 0.2, 0.5, '#2a5ae8', [0.5, 1.95, 0.0]));
	for (const [x, z] of [[-0.95, 2.4], [0.95, 2.4], [-0.95, -1.8], [0.95, -1.8]]) { const w = cyl(0.38, 0.38, 0.3, '#1a1a1e', [x, 0.38, z], 14); w.rotation.z = Math.PI / 2; g.add(w); } return g; };
export const mkDog = () => { const g = new THREE.Group(); g.add(box(0.28, 0.28, 0.7, '#a8723a', [0, 0.45, 0])); g.add(box(0.22, 0.22, 0.26, '#a8723a', [0, 0.62, 0.42])); g.add(box(0.12, 0.1, 0.12, '#3a2a1e', [0, 0.58, 0.56])); for (const [x, z] of [[-0.09, 0.25], [0.09, 0.25], [-0.09, -0.25], [0.09, -0.25]]) g.add(box(0.07, 0.34, 0.07, '#8a5a2a', [x, 0.17, z])); g.add(box(0.06, 0.06, 0.3, '#a8723a', [0, 0.62, -0.42])); return g; };
export const mkVeg = (c: string) => () => { const g = new THREE.Group(); g.add(sph(0.14, c, [0, 0.14, 0])); g.add(box(0.03, 0.08, 0.03, '#3a7a3a', [0, 0.3, 0])); return g; };
export const mkMug = mkCup;
export const mkCoffeeSpill = () => { const g = new THREE.Group(); g.add(sph(0.04, '#4a2a1a', [0, 0, 0])); return g; };
/** облако листьев-картинок на InstancedMesh (n видимых из N), каждый лист — бледное «лицо героя» на тёмном листе */
export function leafCloud(st: Stage, key: string, n: number, centre: number[], spread: number[], seed = 1, t = 0) {
	const N = 800;
	const o = once(st, 'leafs_' + key, () => { const g = new THREE.Group(); const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.22, 0.02), new THREE.MeshBasicMaterial({color: '#ffffff'}), N); im.name = 'im'; im.frustumCulled = false; im.layers.set(1);
		const cl = new THREE.Color(); for (let i = 0; i < N; i++) { cl.set(['#cfe0f0', '#e8d8c0', '#bcd8c8', '#d8c0d8'][i % 4]); im.setColorAt(i, cl); } g.add(im); return g; }) as THREE.Group;
	o.visible = true; const im = o.getObjectByName('im') as THREE.InstancedMesh; const m = new THREE.Matrix4(); const q = new THREE.Quaternion(); const sc = new THREE.Vector3(1, 1, 1); const p = new THREE.Vector3();
	for (let i = 0; i < N; i++) { const h = (k: number) => { const v = Math.sin(i * k + seed * 7.1) * 43758.5453; return v - Math.floor(v); };
		const vis = i < n; p.set(centre[0] + (h(12.9) - 0.5) * spread[0], centre[1] + (h(78.2) - 0.5) * spread[1] + Math.sin(t * 1.3 + i) * 0.03, centre[2] + (h(39.3) - 0.5) * spread[2]);
		q.setFromEuler(new THREE.Euler((h(5.1) - 0.5) * 1.2, h(9.7) * 6.28, (h(3.3) - 0.5) * 1.5)); const s = vis ? 0.6 + h(7.7) * 0.7 : 0; sc.set(s, s, s); m.compose(p, q, sc); im.setMatrixAt(i, m); }
	im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; return o;
}
export const mkClock = () => { const g = new THREE.Group(); g.add(cyl(0.5, 0.5, 0.06, '#f4efe4', [0, 0, 0], 20)); (g.children[0] as THREE.Mesh).rotation.x = Math.PI / 2; g.add(box(0.05, 0.34, 0.04, '#17171d', [0, 0.17, 0.04])); const h = new THREE.Group(); h.name = 'hand'; h.add(box(0.03, 0.4, 0.04, '#d8302a', [0, 0.2, 0.06])); g.add(h); return g; };
export const mkHull = () => { const g = new THREE.Group(); g.add(box(34, 6, 12, '#7a2a2a', [0, -3.0, 0])); g.add(box(36, 0.8, 13, '#e8e2d4', [0, -0.4, 0])); g.add(box(0.8, 3, 11, '#4a1a1a', [0, -7.5, 0])); for (let i = 0; i < 14; i++) g.add(box(0.5, 0.5, 0.2, '#c8c2b4', [-15 + i * 2.3, -2.4, 6.05])); return g; };
