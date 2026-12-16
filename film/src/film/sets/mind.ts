// «Город в голове»: улица вдоль X, канал с мостом, тысячи гигантских карт, застывших в воздухе рядами, маленький автобус №9.
// Локальные координаты, начало [1400, 0, 0]. Пол улицы y = 0, вода канала ниже.
import * as THREE from 'three';
import {defineLocation, tiledPlane, signTex, decalPlane, Batch, toon, canvas, tex, rng, inkLine, dryBrush} from '../../kit/location';
import {asphalt, pavers} from '../../engine/sets/paint';
import {tenement, cityMats} from '../../engine/sets/city';
import {cardAtlas, cardUV} from '../props';
import {rnd, clamp, eOut} from '../../engine/core';

const PI = Math.PI;
export const CANAL = [10, 16];                  // канал по X (поперёк улицы)
export const BUS_Z = 1.6;                       // полоса автобуса
const NC = 1000;
type MindRig = {cards: THREE.InstancedMesh; base: Float32Array; bus: THREE.Group; water: THREE.Texture; lights: THREE.MeshBasicMaterial[]};
let RIG: MindRig | null = null;

function waterTex() {
	const S = 512; const [c, x] = canvas(S, S); const r = rng(8);
	const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#6aa8c0'); g.addColorStop(1, '#4a86a8'); x.fillStyle = g; x.fillRect(0, 0, S, S);
	dryBrush(x, 0, 0, S, S, ['#9ad0e0', '#3a7090'], 400, r, {len: 70, th: 6, alpha: 0.14});
	for (let i = 0; i < 30; i++) { const u = r() * S, v = r() * S, w = 20 + r() * 50; inkLine(x, [[u, v], [u + w, v + (r() - 0.5) * 4]], 2.5, r, {col: 'rgba(230,248,255,0.6)', wob: 2}); }
	return tex(c);
}

export const useMind = defineLocation('mind', [1400, 0, 0], (k) => {
	k.ground('#9a9a7a');
	const asph = asphalt(9, 1024, '#6a6672'); const pav = pavers(4, 1024, '#c8b8a0');
	// улица: две части по обе стороны канала + тротуары
	for (const [x0, x1] of [[-60, CANAL[0]], [CANAL[1], 70]]) {
		const w = x1 - x0, cx = (x0 + x1) / 2;
		k.mesh(tiledPlane(w, 8, 6), toon('#ffffff', {map: asph}), [cx, 0, 0], [-PI / 2, 0, 0], false);
		for (const s of [-1, 1]) k.mesh(tiledPlane(w, 3, 3), toon('#ffffff', {map: pav}), [cx, 0.12, s * 5.5], [-PI / 2, 0, 0], false);
	}
	// разметка
	const b = new Batch();
	for (let x = -58; x < 68; x += 4) if (x < CANAL[0] - 1 || x > CANAL[1] + 1) b.box('#efe6cc', x, 0.01, 0, 2, 0.02, 0.16);
	for (const s of [-1, 1]) b.box('#b8aa96', 0, 0.06, s * 4.05, 130, 0.12, 0.18);
	// канал: стенки, вода
	const water = waterTex(); const wm = toon('#ffffff', {map: water, emissive: new THREE.Color('#2a6f8a'), emissiveIntensity: 0.2, rim: 0}); wm.userData.celPaint = 0;
	k.mesh(tiledPlane(CANAL[1] - CANAL[0], 160, 8), wm, [(CANAL[0] + CANAL[1]) / 2, -1.6, 0], [-PI / 2, 0, 0], false);
	for (const x of CANAL) b.box('#a89a88', x, -0.8, 0, 0.4, 1.6, 160);
	// мост: настил, арка, перила, фонари
	const bx = (CANAL[0] + CANAL[1]) / 2, bw = CANAL[1] - CANAL[0] + 1.2;
	b.box('#b8a890', bx, -0.15, 0, bw, 0.3, 11);
	for (let i = 0; i <= 12; i++) { const a = (i / 12) * PI; b.box('#a8987e', bx - Math.cos(a) * bw * 0.42, -0.35 - Math.sin(a) * 0.9 * 0, 0, 0.5, 0.4 + Math.sin(a) * 0.1, 11.2); }
	for (const s of [-1, 1]) { b.box('#5a4a5e', bx, 0.95, s * 5.4, bw, 0.08, 0.08); for (let i = 0; i <= 8; i++) b.box('#5a4a5e', bx - bw / 2 + i * (bw / 8), 0.48, s * 5.4, 0.07, 0.95, 0.07); }
	// здания по обе стороны улицы
	const r = rng(14); const mats = cityMats();
	for (const s of [-1, 1]) { let x = -56; let i = 0;
		while (x < 66) { const w = 7 + r() * 5; if (x + w > CANAL[0] - 1 && x < CANAL[1] + 1) { x = CANAL[1] + 1.5; continue; }
			tenement(b, r, x + w / 2, s * (7.5 + 4), w, 8, 2 + Math.floor(r() * 3), i++, {shop: true, detail: 2}); x += w + 0.4; } }
	// фонари, деревья, остановка №9
	for (let x = -50; x < 66; x += 10) for (const s of [-1, 1]) if (Math.abs(x - 13) > 5) k.prop('streetLight', 5, x + (s > 0 ? 5 : 0), s * 4.6, s > 0 ? PI : 0);
	for (let i = 0; i < 9; i++) k.prop('trees', 5 + (i % 3), -48 + i * 13 + (i % 2) * 3, (i % 2 ? 1 : -1) * 6.4, i, {node: 'NormalTree_' + ((i % 5) + 1), toon: {sat: 0.6, tint: '#c9e0a0'}, ink: false});
	b.cyl('#3a3a48', -6, 1.3, 4.6, 0.05, 0.05, 2.6, 8);
	k.add(b.build(mats.mats, {cast: true}));
	{ const sg = decalPlane(signTex('9', 0.6, 0.6, {bg: '#e2a52c', fg: '#2a1f2e', seed: 3}), 0.6, 0.6); sg.position.set(-6, 2.55, 4.62); k.add(sg);
		const sb = decalPlane(signTex('9', 0.6, 0.6, {bg: '#e2a52c', fg: '#2a1f2e', seed: 4}), 0.6, 0.6); sb.position.set(-6, 2.55, 4.58); sb.rotation.y = PI; k.add(sb); }
	k.prop('bench', 0.85, -4.6, 5.2, PI); k.prop('trash', 0.9, -3.4, 5.4);
	k.prop('car', 1.4, 28, -2.2, PI / 2); k.prop('car', 1.4, -30, 2.4, -PI / 2, {toon: {tint: '#8ab0d8'}});
	k.horizon({keep: [[-70, -25, 80, 25]], seed: 8});
	// автобус №9 (маленький: карты над ним огромные)
	const bus = new THREE.Group(); k.add(bus);
	{ // свой мультяшный автобус (кузов вдоль X, перед в +X)
		const Lb = 6.6, Hb = 2.7, Wb = 2.4;
		const box = (w: number, h: number, d: number, c: string, x: number, y: number, z: number, o: any = {}) => {
			const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(c, {rim: 0.4, ...o})); m.position.set(x, y, z); m.castShadow = true; bus.add(m); return m; };
		box(Lb, Hb - 0.45, Wb, '#f2b630', 0, 0.45 + (Hb - 0.45) / 2, 0);                       // кузов
		box(Lb - 0.3, 0.18, Wb + 0.02, '#d8423a', 0, 1.05, 0);                                 // красная полоса
		box(Lb - 0.9, 0.85, Wb + 0.04, '#2c3a5a', -0.25, 1.85, 0, {spec: 0.6});                // окна по бокам
		for (let i = -2; i <= 2; i++) box(0.08, 0.86, Wb + 0.06, '#f2b630', -0.25 + i * 1.1, 1.85, 0); // стойки
		box(0.06, 1.0, Wb - 0.3, '#3a5078', Lb / 2 + 0.01, 1.75, 0, {spec: 0.8});              // лобовое
		box(0.08, 0.3, Wb - 0.2, '#2a2030', Lb / 2 + 0.02, 0.7, 0);                            // бампер
		box(Lb + 0.04, 0.12, Wb - 0.4, '#e8e0d0', 0, Hb + 0.02, 0);                            // крыша
		for (const fx of [-1, 1]) for (const zs of [-1, 1]) {
			const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 20), toon('#1e1a22')); w.rotation.x = PI / 2;
			w.position.set(fx * (Lb / 2 - 1.2), 0.42, zs * (Wb / 2 - 0.05)); bus.add(w);
			const h = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.32, 14), toon('#c8c0b8')); h.rotation.x = PI / 2; h.position.copy(w.position); bus.add(h); }
		for (const zs of [-1, 1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), new THREE.MeshBasicMaterial({color: '#fff6c8'})); l.position.set(Lb / 2 + 0.02, 0.85, zs * 0.85); bus.add(l); }
		bus.userData.len = Lb; bus.userData.alongX = true;
		const nine = decalPlane(signTex('9', 0.9, 0.5, {bg: '#1e1828', fg: '#ffd36a', seed: 5}), 0.9, 0.5);
		nine.position.set(Lb / 2 + 0.05, Hb - 0.28, 0); nine.rotation.y = PI / 2;
		bus.add(nine); bus.userData.nine = nine; }
	// карты: ряды над улицей «по порядку»
	const atlas = cardAtlas(); const cm = toon('#ffffff', {map: atlas, side: THREE.DoubleSide, rim: 0.2}); cm.userData.celPaint = 0;
	const cards = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.62, 0.88), cm, NC); cards.frustumCulled = false; cards.castShadow = true; k.add(cards);
	const uvs = new Float32Array(NC * 4); for (let i = 0; i < NC; i++) uvs.set(cardUV(i), i * 4);
	cards.geometry.setAttribute('cuv', new THREE.InstancedBufferAttribute(uvs, 4));
	cm.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv = cuv.xy + vMapUv * cuv.zw;\n#endif').replace('void main() {', 'attribute vec4 cuv;\nvoid main() {'); };
	cm.customProgramCacheKey = () => 'cardInstM';
	const base = new Float32Array(NC * 4);
	for (let i = 0; i < NC; i++) {   // 5 рядов по высоте × 200 по улице; ряды «как книжные полки»
		const row = i % 5, col = Math.floor(i / 5);
		base[i * 4] = -55 + col * 0.62 + (rnd(i) - 0.5) * 0.1; base[i * 4 + 1] = 3.2 + row * 1.15 + (rnd(i * 3) - 0.5) * 0.15; base[i * 4 + 2] = (row % 2 ? 1.2 : -1.2) + (rnd(i * 5) - 0.5) * 0.4; base[i * 4 + 3] = (rnd(i * 7) - 0.5) * 0.3;
	}
	const lights: THREE.MeshBasicMaterial[] = [];
	RIG = {cards, base, bus, water, lights};
	k.loc.tick = (T) => mindState(T, {});
});

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
/** f — «застывание»: 0 карты ещё летят снизу вихрем, 1 — висят рядами; busX — положение автобуса по X (локально) */
export function mindState(T: number, o: {freeze?: number; busX?: number; busYaw?: number} = {}) {
	const R = RIG; if (!R) return;
	const f = clamp(o.freeze ?? 1); const ef = eOut(f, 3);
	for (let i = 0; i < NC; i++) {
		const bx = R.base[i * 4], by = R.base[i * 4 + 1], bz = R.base[i * 4 + 2], rot = R.base[i * 4 + 3];
		const a = rnd(i * 9.1) * PI * 2, rad = 6 + rnd(i * 4.3) * 10;
		const sx = bx * 0.3 + Math.cos(a + T * 2) * rad, sy = by + 8 + rnd(i) * 10, sz = Math.sin(a + T * 2) * rad;
		const x = sx + (bx - sx) * ef, y = sy + (by - sy) * ef + Math.sin(T * 0.8 + i) * 0.04, z = sz + (bz - sz) * ef;
		const spin = (1 - ef) * (T * 6 + i);
		_e.set(rot * 0.2 + spin, rot + spin * 0.5, rot * 0.5 + Math.sin(T * 0.6 + i * 0.3) * 0.03);
		_q.setFromEuler(_e); _p.set(x, y, z); _m.compose(_p, _q, _s); R.cards.setMatrixAt(i, _m);
	}
	R.cards.instanceMatrix.needsUpdate = true;
	const len = R.bus.userData.len as number; void len;
	R.bus.position.set(o.busX ?? -20, 0, BUS_Z); R.bus.rotation.y = (R.bus.userData.alongX ? 0 : PI / 2) + (o.busYaw ?? 0);
	R.water.offset.set(T * 0.01, T * 0.03);
}
export const mindRig = () => RIG;
