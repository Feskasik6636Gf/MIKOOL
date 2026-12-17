// Meridian: долина, по которой идёт исполинский шестиногий зверь с городом на спине.
// Мама-зверь идёт в +Z. На спине: город (backCity), арка MERIDIAN, смотровой настил у хвоста с подзорной трубой.
// В долине: следы лап, рощи, грунтовка, гора для чесания (запад = -X), смотровая вышка перед головой с табло AWAKE.
import * as THREE from 'three';
import {defineLocation, tiledPlane, canvas, tex, rng, shade, inkLine, dryBrush, stain, toon, Batch, decalPlane, signTex} from '../../kit/location';
import {makeBeast, backCity, Beast} from '../beast';
import {mountainRing} from './bay';
import {V} from '../../engine/core';

export const MAMA = {seed: 5, rx: 70, ry: 45, rz: 260, hip: 60, skin: '#c98e78', belly: '#f0dcbc', stripe: '#a86a60', moss: 0.6, head: 0.62, eye: 0.24, crest: false};
export const MAMA_GAIT = 0.08;
export const MAMA_V = 2 * MAMA.rz * 0.32 * MAMA_GAIT;          // ≈ 13 м/с: шаг треногой без проскальзывания в среднем
export const mamaZ = (T: number) => -120 + MAMA_V * (T - 25.4);
/** гора для чесания: центр */
export const MTN = V(-218, 0, 105);
export const TOWER = V(46, 0, 455);                            // смотровая вышка перед мордой
export const TOWER_H = 74;

function grassTex(seed: number) {
	const S = 1024; const [c, x] = canvas(S, S); const r = rng(seed);
	x.fillStyle = '#8fae6a'; x.fillRect(0, 0, S, S);
	dryBrush(x, 0, 0, S, S, ['#a2bf78', '#7c9c5c', '#b8c888', '#6e8e58'], 2200, r, {ang: Math.PI / 2, len: 60, th: 7, alpha: 0.18});
	for (let i = 0; i < 40; i++) stain(x, r() * S, r() * S, 20 + r() * 60, '#5a7a48', 0.14, r);
	for (let i = 0; i < 240; i++) { x.fillStyle = ['#f4e88a', '#f8f4ec', '#e8a0b0'][i % 3]; x.beginPath(); x.arc(r() * S, r() * S, 1.6 + r() * 1.8, 0, 7); x.fill(); }
	return tex(c);
}
function printTex(seed: number) {
	const S = 256; const [c, x] = canvas(S, S); const r = rng(seed); x.clearRect(0, 0, S, S);
	x.fillStyle = 'rgba(90,110,60,0.55)'; x.beginPath(); x.ellipse(S / 2, S * 0.56, S * 0.36, S * 0.4, 0, 0, 7); x.fill();
	for (const k of [-1, 0, 1]) { x.beginPath(); x.ellipse(S / 2 + k * S * 0.24, S * 0.12, S * 0.08, S * 0.1, 0, 0, 7); x.fill(); }
	const pts: [number, number][] = []; for (let k = 0; k <= 24; k++) { const a = (k / 24) * 6.283; pts.push([S / 2 + Math.cos(a) * S * 0.36, S * 0.56 + Math.sin(a) * S * 0.4]); }
	inkLine(x, pts, 3, r, {col: 'rgba(40,50,30,0.5)', wob: 2});
	return tex(c, {repeat: false});
}
function rockTex(seed: number) {
	const S = 1024; const [c, x] = canvas(S, S); const r = rng(seed);
	x.fillStyle = '#8a7a8a'; x.fillRect(0, 0, S, S);
	dryBrush(x, 0, 0, S, S, ['#a294a2', '#6e6278', '#b8a49a'], 1600, r, {ang: 0.3, len: 140, th: 10, alpha: 0.2});
	for (let i = 0; i < 70; i++) { const u = r() * S, v = r() * S; inkLine(x, [[u, v], [u + 40 + r() * 60, v + (r() - 0.5) * 30], [u + 90 + r() * 60, v + (r() - 0.5) * 40]], 2.2, r, {col: 'rgba(42,31,46,0.45)', wob: 3}); }
	for (let i = 0; i < 30; i++) stain(x, r() * S, r() * S, 30 + r() * 70, '#5a7a4a', 0.2, r);
	return tex(c);
}
const M = (c: string, o: any = {}) => toon(c, {rim: 0.25, ...o});

export type MerParts = {mama: Beast; deck: THREE.Vector3; scope: THREE.Group; arch: THREE.Vector3; mtn: THREE.Mesh; board: THREE.Mesh};

export const useMeridian = defineLocation('meridian', [6000, 0, 0], (k) => {
	const gt = grassTex(11); gt.repeat.set(220, 220);
	k.mesh(new THREE.PlaneGeometry(3000, 3000), M('#ffffff', {map: gt, rim: 0}), [0, -0.03, 0], [-Math.PI / 2, 0, 0], false);
	k.add(mountainRing(1100, 200, 3, '#7d8cb0', true));
	k.add(mountainRing(850, 110, 6, '#8aa0a0'));
	const r = rng(77); const b = new Batch();
	// рощи и одиночные деревья
	for (let i = 0; i < 260; i++) {
		const a = r() * 6.283, d = 140 + r() * 600; const x = Math.cos(a) * d, z = Math.sin(a) * d + 200;
		if (Math.abs(x) < 120 && z > -500 && z < 900) continue;           // коридор, по которому идёт зверь
		if (Math.hypot(x - MTN.x, z - MTN.z) < 120) continue;
		const s = 3 + r() * 5; b.add('trunk', new THREE.CylinderGeometry(s * 0.12, s * 0.16, s * 1.2, 6), new THREE.Matrix4().makeTranslation(x, s * 0.6, z));
		b.add('leaf' + (i % 3), new THREE.IcosahedronGeometry(s, 1), new THREE.Matrix4().compose(V(x, s * 1.7, z), new THREE.Quaternion(), V(1, 0.85, 1)));
	}
	// грунтовка поперёк долины, ограды-столбики
	for (let z = -1200; z < 1200; z += 6) b.add('road', new THREE.BoxGeometry(9, 0.06, 6.2), new THREE.Matrix4().makeTranslation(260 + Math.sin(z * 0.004) * 40, 0.02, z));
	// камни
	for (let i = 0; i < 120; i++) { const x = (r() - 0.5) * 1400, z = (r() - 0.5) * 1400 + 200; if (Math.abs(x) < 110) continue; b.add('rock', new THREE.DodecahedronGeometry(1 + r() * 3, 0), new THREE.Matrix4().compose(V(x, 0.3, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(r(), r(), r())), V(1.2, 0.6, 1))); }
	k.add(b.build({trunk: M('#6a4a3a'), leaf0: M('#5f8a4a'), leaf1: M('#7a9a52'), leaf2: M('#4f7a48'), road: M('#c8a878', {rim: 0}), rock: M('#8a8090')}, {cast: true}));
	// следы лап позади зверя (вмятины)
	const pt = printTex(3);
	for (let i = 0; i < 18; i++) for (const s of [-1, 1]) { const p = decalPlane(pt, 46, 52); p.rotation.x = -Math.PI / 2; p.position.set(s * 74 + (i % 2) * 6, 0.05, -330 - i * 70 + (s > 0 ? 35 : 0)); k.add(p); }
	// гора для чесания: скала-утёс с рисованной фактурой
	const rt = rockTex(9); rt.repeat.set(4, 2);
	// скалистый массив из глыб: восточная грань ~ x = MTN.x + 125
	const mtn = new THREE.Mesh(); const rm = M('#ffffff', {map: rt});
	const rr = rng(19);
	for (const [dx, y, dz, R, sy] of [[0, 60, 0, 120, 0.9], [-30, 170, -20, 100, 0.8], [10, 120, 90, 95, 0.9], [-10, 110, -100, 105, 0.85], [-60, 250, 20, 75, 0.9], [20, 40, 170, 80, 0.6], [15, 30, -170, 85, 0.6]] as number[][]) {
		const g0 = new THREE.DodecahedronGeometry(R, 1); const pa = g0.attributes.position as THREE.BufferAttribute;
		for (let q = 0; q < pa.count; q++) { const n = 1 + (rr() - 0.5) * 0.08; pa.setXYZ(q, pa.getX(q) * n * 0.95, pa.getY(q) * n * sy, pa.getZ(q) * n); }
		g0.computeVertexNormals();
		const m = k.mesh(g0, rm, [MTN.x + dx, y, MTN.z + dz], [rr(), rr() * 3, rr() * 0.3]);
		if (dx === 0 && dz === 0) mtn.copy(m as any);
	}
	// смотровая вышка: решётчатая башня, площадка, перила, табло
	const st = M('#d8dce6'), red = M('#d85a4a');
	const TW = new THREE.Group(); TW.position.copy(TOWER); k.add(TW);
	for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, TOWER_H, 8), st); l.position.set(sx * 3.5, TOWER_H / 2, sz * 3.5); l.castShadow = true; TW.add(l); }
	for (let y = 6; y < TOWER_H; y += 8) for (const [a, w] of [[0, 7], [Math.PI / 2, 7]] as [number, number][]) for (const s of [-1, 1]) { const bm = new THREE.Mesh(new THREE.BoxGeometry(w, 0.25, 0.25), y % 16 ? st : red); bm.position.set(a ? s * 3.5 : 0, y, a ? 0 : s * 3.5); bm.rotation.y = a; TW.add(bm); }
	const plat = new THREE.Mesh(new THREE.BoxGeometry(12, 0.4, 10), M('#8a7a6a')); plat.position.set(0, TOWER_H, 0); plat.castShadow = true; plat.receiveShadow = true; TW.add(plat);
	for (const [x, z, w, d] of [[0, -5, 12, 0.08], [-6, 0, 0.08, 10], [6, 0, 0.08, 10]] as number[][]) { const rail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), red); rail.position.set(x, TOWER_H + 1.1, z); TW.add(rail); }
	for (let i = 0; i <= 12; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.1, 0.06), st); p.position.set(-6 + i, TOWER_H + 0.55, -5); TW.add(p); }
	const board = decalPlane(signTex('AWAKE: 4,312 DAYS', 4.2, 0.8, {bg: '#1e2a3a', fg: '#ffd26a', seed: 3, ppm: 400}), 4.2, 0.8);
	board.position.set(-2.6, TOWER_H + 1.75, -4.93); TW.add(board);
	const bb = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.0, 0.12), M('#2a2830')); bb.position.set(-2.6, TOWER_H + 1.75, -5.0); TW.add(bb);
	const bin = new THREE.Group(); bin.position.set(2.5, TOWER_H + 0.2, -4.4); TW.add(bin);
	{ const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 8), st); p.position.y = 0.55; bin.add(p); const h = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.3, 4, 10), M('#3a6a8a')); h.rotation.z = Math.PI / 2; h.position.set(0, 1.2, 0); bin.add(h); }
	// мама-зверь
	const mama = makeBeast(MAMA as any); k.add(mama.g);
	const city = backCity(MAMA as any, 12, {}, {zFrom: -0.5, zTo: 0.66, density: 0.86}); mama.mount(city);
	// арка MERIDIAN на въезде (у шеи), настил у хвоста
	const ab = new THREE.Group(); const az = MAMA.rz * 0.7; const ay = mama.backY(0, az);
	for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.2, 9, 1.2), M('#e8d8b8')); p.position.set(s * 5, ay + 4.5, az); p.castShadow = true; ab.add(p); }
	const top = new THREE.Mesh(new THREE.BoxGeometry(12, 2.2, 0.8), M('#2a5a7a')); top.position.set(0, ay + 9.6, az); top.castShadow = true; ab.add(top);
	const at = decalPlane(signTex('MERIDIAN', 11, 1.8, {bg: '#2a5a7a', fg: '#ffe6a8', seed: 5, ppm: 120}), 11, 1.8); at.position.set(0, ay + 9.6, az + 0.42); ab.add(at);
	const at2 = at.clone(); at2.rotation.y = Math.PI; at2.position.z = az - 0.42; ab.add(at2);
	mama.mount(ab);
	const dz = -MAMA.rz * 0.6, dy = mama.backY(0, dz);
	const deckG = new THREE.Group();
	const deck = new THREE.Mesh(new THREE.BoxGeometry(10, 0.5, 8), M('#a87a5a')); deck.position.set(0, dy + 0.6, dz - 2); deck.castShadow = true; deck.receiveShadow = true; deckG.add(deck);
	for (let i = 0; i <= 10; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.1, 0.1), M('#6a4a3a')); p.position.set(-5 + i, dy + 1.4, dz - 6); deckG.add(p); }
	const rail = new THREE.Mesh(new THREE.BoxGeometry(10, 0.12, 0.14), M('#6a4a3a')); rail.position.set(0, dy + 1.95, dz - 6); deckG.add(rail);
	const sgn = decalPlane(signTex('TAIL END  ·  NO EXIT', 3.2, 0.7, {bg: '#3a6a3a', fg: '#fff6e0', seed: 9, ppm: 300}), 3.2, 0.7); sgn.position.set(3.2, dy + 3.1, dz - 5.9); deckG.add(sgn);
	const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.8, 6), M('#5a5a66')); sp.position.set(3.2, dy + 1.9, dz - 6.0); deckG.add(sp);
	// подзорная труба на треноге
	const scope = new THREE.Group(); scope.position.set(-1.2, dy + 0.85, dz - 4.6);
	for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 6), M('#3a3a44')); const a = i * 2.09; l.position.set(Math.sin(a) * 0.25, 0.7, Math.cos(a) * 0.25); l.rotation.set(Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35); scope.add(l); }
	const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 1.0, 14), M('#c8a050', {spec: 0.5})); tube.rotation.x = Math.PI / 2 - 0.12; tube.position.set(0, 1.5, -0.2); tube.castShadow = true; scope.add(tube);
	deckG.add(scope);
	mama.mount(deckG);
	(k.loc as any).mer = {mama, deck: V(0, dy + 0.85, dz - 2), scope, arch: V(0, ay, az), mtn, board} as MerParts;
});
export const merParts = (L: any) => L.mer as MerParts;
/** точка на теле мамы (координаты «над землёй» тела) -> мир, после update() */
export function onMama(L: any, p: THREE.Vector3) { const P = merParts(L); P.mama.g.updateMatrixWorld(true); return P.mama.body.localToWorld(p.clone().add(V(0, -MAMA.hip, 0))); }
/** поза мамы в момент T (идёт по долине); scratch — 0..1 трение о гору */
export function mamaPose(L: any, T: number, o: {scratch?: number; headUp?: number; look?: [number, number]; blink?: number; still?: boolean} = {}) {
	const P = merParts(L); const sc = o.scratch ?? 0;
	P.mama.g.position.set(-30 * sc, 0, mamaZ(T));
	P.mama.update(T, {gait: o.still ? 0 : MAMA_GAIT, bob: 0.25, roll: -0.09 * sc + Math.sin(T * 9) * 0.012 * sc, headUp: o.headUp ?? 0.05, look: o.look ?? [0, 0], blink: o.blink ?? 0});
	return P.mama;
}
