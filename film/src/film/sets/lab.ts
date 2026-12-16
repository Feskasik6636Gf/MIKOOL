// «Лаборатория науки»: тёмная меловая сцена для 3D-объяснений. Локальные координаты от [3400,0,0].
// Секции по X: слова Эббингауза (0) · мозг и сканер (14) · лабиринт с крысами (28) · тело и энергия (42) · море с рыбами (60).
import * as THREE from 'three';
import {defineLocation, tiledPlane, signTex, decalPlane, Batch, toon, canvas, tex, rng, inkLine, shade} from '../../kit/location';
import {cityMats} from '../../engine/sets/city';
import {makeFish, setFish, FishRig, glassMat} from '../props';
import {rnd, clamp, eOut} from '../../engine/core';

const PI = Math.PI;
export const L_WORDS = 0, L_BRAIN = 14, L_MAZE = 28, L_BODY = 42, L_SEA = 60;
const WORDS = ['DAX', 'BOK', 'YAT', 'ZEF', 'KUP', 'MIB', 'LOR', 'TAV', 'GEX', 'NUP', 'VOB', 'RIK', 'SOF', 'JAM', 'PEL', 'WUX', 'HOD', 'FIZ', 'CAB', 'TUM', 'DEK', 'LUP', 'ZOR', 'KIV'];
type LabRig = {words: THREE.Mesh[]; brain: THREE.Group; brainMat: THREE.MeshToonMaterial; spot: THREE.Mesh; spotMat: THREE.MeshBasicMaterial; scanner: THREE.Group; rats: THREE.Group[]; trail: THREE.Mesh[]; path: number[][]; bars: THREE.Mesh[]; fish: FishRig[]; rings: THREE.Mesh[]; speaker: THREE.Object3D; seaFloor: THREE.Object3D; taxi: THREE.Group; taxiMap: THREE.Mesh};
let RIG: LabRig | null = null;

function chalkFloor() {
	const [c, x] = canvas(1024, 1024); const r = rng(4); x.fillStyle = '#23283a'; x.fillRect(0, 0, 1024, 1024);
	for (let i = 0; i <= 16; i++) { inkLine(x, [[i * 64, 0], [i * 64, 1024]], 2, r, {col: 'rgba(200,220,255,0.12)', wob: 1}); inkLine(x, [[0, i * 64], [1024, i * 64]], 2, r, {col: 'rgba(200,220,255,0.12)', wob: 1}); }
	for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(220,230,255,0.05)'; x.beginPath(); x.arc(r() * 1024, r() * 1024, 20 + r() * 60, 0, 7); x.fill(); }
	return tex(c);
}
function wordTex(w: string) { const [c, x] = canvas(256, 128); x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#2a1f2e'; x.font = '900 74px Montserrat'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(w, 128, 68); inkLine(x, [[3, 3], [253, 3], [253, 125], [3, 125], [3, 3]], 5, rng(w.length)); return tex(c, {repeat: false}); }
/** мозг: две полусферы, извилины — смещение шумом */
export function makeBrain(col = '#f0a0b0') {
	const g = new THREE.Group(); const m = toon(col, {rim: 0.9});
	for (const s of [-1, 1]) {
		const geo = new THREE.SphereGeometry(0.5, 64, 48); const p = geo.attributes.position as THREE.BufferAttribute; const v = new THREE.Vector3();
		for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = Math.sin(v.x * 23 + Math.sin(v.y * 17) * 2) * Math.sin(v.z * 21 + Math.sin(v.x * 13) * 2) + 0.5 * Math.sin(v.y * 31 + v.z * 9);
			const d = 1 + 0.045 * Math.sign(n) * Math.pow(Math.abs(n), 0.4); v.multiplyScalar(d); v.x *= 0.62; v.z *= 1.18; v.y *= 0.9; if (v.y < -0.2) v.y = -0.2 + (v.y + 0.2) * 0.5; p.setXYZ(i, v.x, v.y, v.z); }
		geo.computeVertexNormals(); const h = new THREE.Mesh(geo, m); h.position.x = s * 0.33; h.castShadow = true; g.add(h); }
	const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.4, 12), toon(shade(col, -0.15))); stem.position.set(0, -0.35, -0.15); stem.rotation.x = 0.3; g.add(stem);
	const cb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), toon(shade(col, -0.1))); cb.scale.set(1.6, 0.7, 1); cb.position.set(0, -0.22, -0.42); g.add(cb);
	g.userData.mat = m; return g;
}

export const useLab = defineLocation('lab', [3400, 0, 0], (k) => {
	const b = new Batch(); const r = rng(9);
	k.mesh(tiledPlane(120, 40, 8), toon('#ffffff', {map: chalkFloor()}), [25, 0, 0], [-PI / 2, 0, 0], false);
	// задник: огромная доска
	{ const [c, x] = canvas(2048, 512); x.fillStyle = '#1e2a2a'; x.fillRect(0, 0, 2048, 512); for (let i = 0; i < 200; i++) { x.fillStyle = 'rgba(255,255,255,0.03)'; x.fillRect(r() * 2048, r() * 512, 40 + r() * 200, 3 + r() * 10); }
		const bd = new THREE.Mesh(new THREE.PlaneGeometry(110, 14), toon('#ffffff', {map: tex(c, {repeat: false})})); bd.position.set(25, 7, -12); bd.receiveShadow = true; k.add(bd); }
	// ===== слова Эббингауза: стол, ряды карточек =====
	b.box('#6a4a3a', L_WORDS, 0.45, 0, 6, 0.08, 2.2); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box('#4a3a2a', L_WORDS + sx * 2.8, 0.22, sz * 0.9, 0.08, 0.44, 0.08);
	const words: THREE.Mesh[] = [];
	for (let i = 0; i < 24; i++) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.02, 0.3), [toon('#fbf6ea'), toon('#fbf6ea'), toon('#ffffff', {map: wordTex(WORDS[i])}), toon('#fbf6ea'), toon('#fbf6ea'), toon('#fbf6ea')]);
		w.position.set(L_WORDS - 2.5 + (i % 6) * 1.0, 0.5, -0.75 + Math.floor(i / 6) * 0.5); w.castShadow = true; w.userData.base = w.position.clone(); k.add(w); words.push(w); }
	{ const sg = decalPlane(signTex('1880s · HERMANN EBBINGHAUS', 4, 0.4, {bg: '#3a3442', fg: '#f4e0a0'}), 4, 0.4); sg.position.set(L_WORDS, 0.45, 1.13); sg.rotation.x = -0.2; k.add(sg); }
	// ===== мозг и сканер =====
	const brain = makeBrain(); brain.position.set(L_BRAIN, 1.6, 0); brain.scale.setScalar(1.6); k.add(brain);
	const spotMat = new THREE.MeshBasicMaterial({color: '#ffd36a', transparent: true, opacity: 0.85}); const spot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), spotMat); spot.position.set(0.28, -0.08, -0.05); brain.add(spot);
	b.cyl('#3a3442', L_BRAIN, 0.4, 0, 0.5, 0.7, 0.8, 24);
	const scanner = new THREE.Group(); scanner.position.set(L_BRAIN + 6, 0, 0); k.add(scanner);
	{ const ring = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.45, 16, 40), toon('#f4f6f8', {spec: 0.6})); ring.position.y = 1.4; ring.castShadow = true; scanner.add(ring);
		const inner = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.04, 8, 40), new THREE.MeshBasicMaterial({color: '#5ad0ff'})); inner.position.set(0, 1.4, 0.3); scanner.add(inner);
		const bed = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 3.2), toon('#c8ccd6')); bed.position.set(0, 0.95, 1.4); scanner.add(bed);
		const leg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.9, 1.6), toon('#a8acb6')); leg.position.set(0, 0.45, 1.8); scanner.add(leg);
		const mon = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 0.08), toon('#2a2230')); mon.position.set(2.2, 1.6, 0.4); mon.rotation.y = -0.5; scanner.add(mon);
		const [c, x] = canvas(512, 320); x.fillStyle = '#0a1420'; x.fillRect(0, 0, 512, 320); x.strokeStyle = '#5ad0ff'; x.lineWidth = 4; for (let i = 0; i < 2; i++) { x.beginPath(); x.ellipse(170 + i * 170, 160, 110, 130, 0, 0, 7); x.stroke(); } x.fillStyle = '#ffd36a'; x.beginPath(); x.arc(200, 190, 22, 0, 7); x.fill(); x.fillStyle = '#5ad0ff'; x.font = '900 30px Montserrat'; x.fillText('IQ: NORMAL', 30, 300);
		const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.8), new THREE.MeshBasicMaterial({map: tex(c, {repeat: false})})); scr.position.set(2.2, 1.6, 0.445); scr.rotation.y = -0.5; scr.translateZ(0.045); scanner.add(scr); }
	// такси Лондона + карта (для «таксисты»)
	const taxi = new THREE.Group(); taxi.position.set(L_BRAIN - 5, 0, 1.5); k.add(taxi);
	{ const bk = toon('#1e1a22', {spec: 0.8}); const body = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.8, 1.4), bk); body.position.y = 0.65; body.castShadow = true; taxi.add(body);
		const cab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.7, 1.3), bk); cab.position.set(-0.2, 1.4, 0); cab.castShadow = true; taxi.add(cab);
		for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.45), new THREE.MeshBasicMaterial({color: '#8ab8e0'})); w.position.set(-0.2, 1.45, s * 0.66); w.rotation.y = s > 0 ? 0 : PI; taxi.add(w);
			for (const fx of [-0.85, 0.85]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 18), toon('#141018')); wh.rotation.x = PI / 2; wh.position.set(fx, 0.32, s * 0.65); taxi.add(wh); } }
		const sign = decalPlane(signTex('TAXI', 0.5, 0.18, {bg: '#f8c030', fg: '#1e1a22'}), 0.5, 0.18); sign.position.set(-0.2, 1.85, 0.0); sign.rotation.y = 0; taxi.add(sign);
		const sb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.2), new THREE.MeshBasicMaterial({color: '#f8c030'})); sb.position.set(-0.2, 1.84, 0); taxi.add(sb); }
	const [mc, mx] = canvas(512, 512); mx.fillStyle = '#f4ecd8'; mx.fillRect(0, 0, 512, 512); const rr = rng(2); for (let i = 0; i < 40; i++) inkLine(mx, [[rr() * 512, rr() * 512], [rr() * 512, rr() * 512]], 3 + rr() * 4, rr, {col: i % 5 ? '#c8a878' : '#5ab0d8'});
	mx.fillStyle = '#2a1f2e'; mx.font = '900 40px Montserrat'; mx.fillText('LONDON', 30, 60);
	const taxiMap = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), toon('#ffffff', {map: tex(mc, {repeat: false})})); taxiMap.rotation.x = -PI / 2; taxiMap.position.set(L_BRAIN - 5, 0.01, -2.2); k.add(taxiMap);
	// ===== лабиринт =====
	const MZ = 9, cell = 0.6; const ox = L_MAZE - (MZ * cell) / 2, oz = -(MZ * cell) / 2;
	b.box('#3a3442', L_MAZE, 0.2, 0, MZ * cell + 0.4, 0.4, MZ * cell + 0.4);
	const wallsH = [[0, 1, 1, 0, 1, 0, 1, 1, 0], [1, 0, 1, 1, 0, 1, 0, 1, 1], [0, 1, 0, 1, 1, 0, 1, 0, 1], [1, 1, 0, 0, 1, 1, 0, 1, 0], [0, 1, 1, 0, 0, 1, 1, 0, 1], [1, 0, 1, 1, 0, 1, 0, 1, 1], [0, 1, 0, 1, 1, 0, 1, 1, 0], [1, 0, 1, 0, 1, 1, 0, 1, 1]];
	for (let i = 0; i < 8; i++) for (let j = 0; j < 9; j++) { if (wallsH[i][j]) b.box('#c8c0d8', ox + j * cell + cell / 2, 0.55, oz + (i + 1) * cell, cell, 0.3, 0.06); if (wallsH[(i + 3) % 8][(j + 4) % 9] && j < 8) b.box('#b8b0c8', ox + (j + 1) * cell, 0.55, oz + i * cell + cell / 2, 0.06, 0.3, cell); }
	for (const s of [0, MZ]) { b.box('#c8c0d8', L_MAZE, 0.55, oz + s * cell, MZ * cell, 0.3, 0.06); b.box('#c8c0d8', ox + s * cell, 0.55, 0, 0.06, 0.3, MZ * cell); }
	const path: number[][] = [[0, 0], [0, 2], [2, 2], [2, 4], [4, 4], [4, 6], [6, 6], [6, 8], [8, 8]].map(([i, j]) => [ox + (j + 0.5) * cell, oz + (i + 0.5) * cell]);
	const trail: THREE.Mesh[] = []; for (let i = 0; i < path.length - 1; i++) { const a = path[i], c2 = path[i + 1]; const L = Math.hypot(c2[0] - a[0], c2[1] - a[1]); const t = new THREE.Mesh(new THREE.BoxGeometry(L, 0.02, 0.08), new THREE.MeshBasicMaterial({color: '#ffd36a'})); t.position.set((a[0] + c2[0]) / 2, 0.42, (a[1] + c2[1]) / 2); t.rotation.y = -Math.atan2(c2[1] - a[1], c2[0] - a[0]); k.add(t); trail.push(t); }
	const cheese = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.12, 3), toon('#f8d030')); cheese.position.set(path[8][0], 0.47, path[8][1]); k.add(cheese);
	// ===== тело и энергия =====
	const body = new THREE.Group(); body.position.set(L_BODY - 1.5, 0, 0); k.add(body);
	{ const gm = glassMat({tint: '#a8d8ff', base: 0.12, fres: 0.6}); for (const [geo, p] of [[new THREE.CapsuleGeometry(0.45, 1.0, 8, 16), [0, 1.6, 0]], [new THREE.SphereGeometry(0.35, 20, 14), [0, 2.75, 0]], [new THREE.CapsuleGeometry(0.15, 0.9, 6, 10), [-0.3, 0.55, 0]], [new THREE.CapsuleGeometry(0.15, 0.9, 6, 10), [0.3, 0.55, 0]]] as [THREE.BufferGeometry, number[]][]) { const m = new THREE.Mesh(geo, gm); m.position.set(p[0], p[1], p[2]); m.layers.set(1); body.add(m); }
		const br = makeBrain(); br.scale.setScalar(0.42); br.position.y = 2.8; body.add(br); }
	const bars: THREE.Mesh[] = [];
	for (const [i, col] of [[0, '#5ad0ff'], [1, '#ffd36a']] as [number, string][]) { const bar = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1, 0.7), toon(col, {emissive: new THREE.Color(col), emissiveIntensity: 0.3})); bar.position.set(L_BODY + 1.2 + i * 1.3, 0.5, 0); bar.castShadow = true; k.add(bar); bars.push(bar);
		const lb = decalPlane(signTex(i ? 'ENERGY' : 'WEIGHT', 1.0, 0.25, {bg: '#3a3442', fg: col}), 1.0, 0.25); lb.position.set(L_BODY + 1.2 + i * 1.3, 0.15, 0.37); k.add(lb); }
	// ===== море: песок, водоросли, косяк рыб, динамик =====
	const seaFloor = new THREE.Group(); seaFloor.position.set(L_SEA, 0, 0); k.add(seaFloor);
	{ const sand = new THREE.Mesh(new THREE.CircleGeometry(20, 40), toon('#d8c89a')); sand.rotation.x = -PI / 2; sand.position.y = 0.02; seaFloor.add(sand);
		for (let i = 0; i < 40; i++) { const h = 0.8 + r() * 1.8; const wd = new THREE.Mesh(new THREE.ConeGeometry(0.08, h, 5), toon(['#3a8a5a', '#5aa86a', '#2a6a4a'][i % 3])); const a = r() * PI * 2, d = 2 + r() * 12; wd.position.set(Math.cos(a) * d, h / 2, Math.sin(a) * d - 3); seaFloor.add(wd); }
		for (let i = 0; i < 25; i++) { const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2 + r() * 0.5, 0), toon('#8a8090')); const a = r() * PI * 2, d = 1 + r() * 14; rk.position.set(Math.cos(a) * d, 0.1, Math.sin(a) * d - 2); rk.castShadow = true; seaFloor.add(rk); } }
	const speaker = new THREE.Group(); speaker.position.set(L_SEA - 2, 0, 0); k.add(speaker);
	{ const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.4), toon('#f2c040')); box.position.y = 0.35; speaker.add(box); const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.05, 20), toon('#2a2230')); cone.rotation.x = PI / 2; cone.position.set(0, 0.4, 0.21); speaker.add(cone); }
	const rings: THREE.Mesh[] = []; for (let i = 0; i < 4; i++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 6, 40), new THREE.MeshBasicMaterial({color: '#e8f8ff', transparent: true})); ring.position.set(L_SEA - 2, 0.4, 0.3); k.add(ring); rings.push(ring); }
	const fish: FishRig[] = []; for (let i = 0; i < 24; i++) { const f = makeFish(); f.g.scale.setScalar(2.2); k.add(f.g); fish.push(f); }
	k.add(b.build(cityMats().mats, {cast: true}));
	const rats: THREE.Group[] = [];
	RIG = {words, brain, brainMat: brain.userData.mat, spot, spotMat, scanner, rats, trail, path, bars, fish, rings, speaker, seaFloor, taxi, taxiMap};
	k.loc.tick = (T) => labState(T, {});
});

/** forget 0..1 — доля «забытых» слов (падают со стола); spot — подсветка зоны мозга (0..1) и её рост; maze 0..1 прогресс бега, trail — след; energy 0..1 рост столбиков; fish 0..1 — рыбы плывут к динамику; ring — волны звука */
export function labState(T: number, o: {forget?: number; spot?: number; spotGrow?: number; maze?: number; trail?: number; mazeGlow?: number; energy?: number; fishCome?: number; ring?: number; brainSpin?: number} = {}) {
	const R = RIG; if (!R) return;
	const fg = clamp(o.forget ?? 0);
	R.words.forEach((w, i) => { const gone = rnd(i * 3.3) < 0.67; const k = gone ? clamp(fg * 1.6 - rnd(i) * 0.6) : 0; const b = w.userData.base as THREE.Vector3;
		w.position.set(b.x + k * (rnd(i) - 0.5) * 0.6, b.y + Math.sin(k * PI) * 0.3 - eOut(clamp(k * 1.2 - 0.3)) * 1.2, b.z + k * 1.2); w.rotation.set(k * 2.5 * (rnd(i * 2) - 0.5), 0, k * 3 * (rnd(i * 5) - 0.5)); w.visible = k < 0.98; });
	R.brain.rotation.y = o.brainSpin ?? Math.sin(T * 0.4) * 0.5 + 0.4;
	R.spot.visible = (o.spot ?? 0) > 0; R.spotMat.opacity = 0.55 + 0.4 * Math.sin(T * 6); R.spot.scale.setScalar(1 + (o.spotGrow ?? 0) * 1.6);
	const mz = clamp(o.maze ?? 0); const segs = R.path.length - 1; const pos = mz * segs; const si = Math.min(segs - 1, Math.floor(pos)); const f = pos - si;
	R.trail.forEach((t, i) => { t.visible = i < (o.trail ?? 0) * segs; (t.material as THREE.MeshBasicMaterial).color.set((o.mazeGlow ?? 0) > 0 ? '#7ae8ff' : '#ffd36a'); });
	R.rats.forEach((r) => (r.visible = false)); void si; void f;
	const e = clamp(o.energy ?? 1); R.bars[0].scale.y = 0.02 * 10 * e * 0.2 + 0.001; R.bars[0].position.y = R.bars[0].scale.y / 2; R.bars[1].scale.y = 2.0 * e + 0.001; R.bars[1].position.y = R.bars[1].scale.y / 2;
	const fc = clamp(o.fishCome ?? 0);
	R.fish.forEach((fi, i) => { const a = rnd(i * 7) * PI * 2, d = 4 + rnd(i * 3) * 8; const sx = 60 + Math.cos(a + T * 0.2) * d, sz = Math.sin(a + T * 0.2) * d - 2, sy = 0.8 + rnd(i * 11) * 2.4;
		const tx = 58.6 + Math.cos(i) * (0.6 + (i % 4) * 0.35), tz = 1.2 + Math.sin(i * 1.7) * 0.9, ty = 0.5 + (i % 5) * 0.25; const k = eOut(clamp(fc * 1.3 - rnd(i) * 0.3));
		fi.g.position.set(sx + (tx - sx) * k, sy + (ty - sy) * k, sz + (tz - sz) * k); fi.g.rotation.y = k > 0.5 ? Math.atan2(-(58 - fi.g.position.x), 0) * 0 + PI : -(a + T * 0.2) - PI / 2; setFish(fi, T + i, 'swim', 1); });
	R.rings.forEach((rg, i) => { const ph = ((T * 0.8 + i / 4) % 1); rg.scale.setScalar(0.2 + ph * 3); (rg.material as THREE.MeshBasicMaterial).opacity = (o.ring ?? 0) * (1 - ph); rg.visible = (o.ring ?? 0) > 0; });
}
export const labRig = () => RIG;
