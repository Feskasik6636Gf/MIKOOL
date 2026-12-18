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
export function hold(c: Char, bone: 'L' | 'R' | 'head', key: string, make: () => THREE.Object3D, on: boolean, pos: number[] = [0, 0, 0], rot: number[] = [0, 0, 0], s = 1) {
	const b = bone === 'L' ? c.handL : bone === 'R' ? c.handR : c.head;
	let o = b.getObjectByName(key + '@' + c.tag) as THREE.Object3D | undefined;
	if (!o) { o = make(); o.name = key + '@' + c.tag; o.traverse((m: any) => { if (m.isMesh) { m.castShadow = true; } }); b.add(o); }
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
