// Студия телевикторины «MIND MASTERS» (финал, день 1000). Локальные координаты: центр сцены (0,0,0), зал — в +Z, экран — в −Z.
// Живые части (экран, табло, рыбка, пушка, словарь, карандаш, телекамера, жвачка, карты) управляются из шотов через studioState().
import * as THREE from 'three';
import {defineLocation, tiles, paintedWall, signTex, decalPlane, tiledPlane, Batch, toon, canvas, tex, rng, inkLine, dryBrush, shade, noOutline} from '../../kit/location';
import {makeFish, setFish, makeBowl, cardAtlas, cardUV, FishRig} from '../props';
import {rnd, clamp, eOut} from '../../engine/core';

const PI = Math.PI;
export const HERO_POD: [number, number] = [-2.5, 0.2];    // подиум героя (x, z)
export const CHAMP_POD: [number, number] = [2.5, 0.2];    // подиум чемпиона
export const HOST_POS: [number, number] = [0, -2.6];      // стол ведущего
export const CANNON: [number, number] = [0, 2.4];         // пушка для карт
export const SEAT: [number, number] = [1.2, 7.4];         // пустое кресло RESERVED (первый ряд)
export const DOOR: [number, number] = [-11.2, 5.2];       // дверь, у неё охранник
export const CAMRIG: [number, number] = [-5.6, 4.6];      // телекамера
export const POD_YAW = 0.32;                              // подиумы развёрнуты к центру зала

// ---------- рисованные текстуры ----------
function screenCanvas() { const [c, x] = canvas(1536, 640); return {c, x}; }
function drawScreen(x: CanvasRenderingContext2D, mode: string, v: number, T: number) {
	const W = 1536, H = 640;
	const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1c1440'); g.addColorStop(1, '#3a1a52'); x.fillStyle = g; x.fillRect(0, 0, W, H);
	// бегущие огоньки по рамке
	for (let i = 0; i < 64; i++) { const on = (Math.floor(T * 8) + i) % 4 === 0; x.fillStyle = on ? '#ffe7a0' : '#7a5a30';
		const p = i / 64; const px = p < 0.5 ? p * 2 * W : (1 - (p - 0.5) * 2) * W; x.beginPath(); x.arc(px, p < 0.5 ? 18 : H - 18, 9, 0, 7); x.fill(); }
	x.textAlign = 'center'; x.textBaseline = 'middle';
	if (mode === 'logo') {
		x.font = '900 150px Montserrat'; x.fillStyle = '#ffd36a'; x.fillText('MIND', W / 2, H * 0.36); x.fillStyle = '#f4f0ff'; x.fillText('MASTERS', W / 2, H * 0.66);
		x.strokeStyle = '#ffd36a'; x.lineWidth = 8; x.beginPath(); x.arc(W / 2, H / 2, 300 + 6 * Math.sin(T * 3), 0, 7); x.stroke();
	} else if (mode === 'final') {
		x.font = '900 190px Montserrat'; x.fillStyle = Math.floor(T * 6) % 2 ? '#ffd36a' : '#fff2c4'; x.fillText('FINAL', W / 2, H * 0.34); x.fillText('ROUND', W / 2, H * 0.68);
	} else if (mode === 'cards') {   // карты веером летят по экрану (v = 0..1 прогресс)
		for (let i = 0; i < 26; i++) { const px = ((i * 137 + v * 5200) % (W + 300)) - 150, py = 130 + (i % 4) * 120; x.save(); x.translate(px, py); x.rotate((i % 5 - 2) * 0.1);
			x.fillStyle = '#fbf6ea'; x.fillRect(-55, -78, 110, 156); x.strokeStyle = '#2a1f2e'; x.lineWidth = 5; x.strokeRect(-55, -78, 110, 156);
			x.fillStyle = i % 2 ? '#d23a3a' : '#2a1f2e'; x.font = '900 70px Montserrat'; x.fillText('A23456789JQK'[i % 12], 0, 4); x.restore(); }
	} else if (mode === 'timer') {
		x.font = '900 330px Montserrat'; x.fillStyle = '#ff6a5a'; x.fillText('00:' + String(Math.max(0, Math.round(v))).padStart(2, '0'), W / 2, H / 2 + 10);
	} else if (mode === 'count') {
		x.font = '900 300px Montserrat'; x.fillStyle = '#ffd36a'; x.fillText(String(Math.round(v)), W / 2, H / 2 + 10);
	}
	// растр экрана
	x.fillStyle = 'rgba(0,0,0,0.13)'; for (let y = 0; y < H; y += 6) x.fillRect(0, y, W, 2);
}
function counterCanvas() { const [c, x] = canvas(512, 160); return {c, x}; }
function drawCounter(x: CanvasRenderingContext2D, label: string, v: string, hot: number) {
	x.fillStyle = '#120c20'; x.fillRect(0, 0, 512, 160);
	x.textAlign = 'center'; x.textBaseline = 'middle';
	x.font = '700 34px Montserrat'; x.fillStyle = '#9a8ac8'; x.fillText(label, 256, 30);
	x.font = '900 104px Montserrat'; x.fillStyle = hot > 0 ? '#ffe9a0' : '#ffb84a'; x.fillText(v, 256, 100);
	x.strokeStyle = '#ffb84a'; x.lineWidth = 6; x.strokeRect(4, 4, 504, 152);
}
function podiumFront(seed: number, name: string, col: string) {
	const [c, x] = canvas(640, 560); const r = rng(seed);
	x.fillStyle = col; x.fillRect(0, 0, 640, 560);
	dryBrush(x, 0, 0, 640, 560, [shade(col, -0.12), shade(col, 0.1)], 600, r, {ang: PI / 2, len: 80, th: 8, alpha: 0.18});
	x.fillStyle = '#d8b048'; x.fillRect(0, 30, 640, 18); x.fillRect(0, 512, 640, 18);
	for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(255,230,160,0.45)'; x.beginPath(); x.moveTo(40 + i * 70, 520); x.lineTo(70 + i * 70, 470); x.lineTo(100 + i * 70, 520); x.fill(); }
	x.font = '900 70px Montserrat'; x.textAlign = 'center'; x.fillStyle = '#fff3d0'; x.fillText(name, 320, 440);
	inkLine(x, [[4, 4], [636, 4], [636, 556], [4, 556], [4, 4]], 6, r);
	return tex(c, {repeat: false});
}
function crowdCard(seed: number, w = 2048, h = 512) {   // рисованная массовка на трибунах: головы, плечи, руки, плакаты
	const [c, x] = canvas(w, h); const r = rng(seed);
	const cols = ['#c24a4a', '#3d6fb6', '#e2a52c', '#5a8a5a', '#8a4a8a', '#d87a3a', '#4a4a6a', '#e8e0cc'];
	const skins = ['#f2cdb0', '#d8a07a', '#a8704e', '#7a4e36', '#eabf9e'];
	for (let row = 0; row < 2; row++) for (let i = 0; i < 26; i++) {
		const cx = i * (w / 25) + (row ? w / 50 : 0) + (r() - 0.5) * 20, by = h - row * 200, s = 0.85 + r() * 0.3;
		x.fillStyle = cols[Math.floor(r() * cols.length)]; x.strokeStyle = '#2a1f2e'; x.lineWidth = 5;
		x.beginPath(); x.ellipse(cx, by - 40 * s, 52 * s, 80 * s, 0, PI, 0); x.lineTo(cx + 52 * s, by); x.lineTo(cx - 52 * s, by); x.closePath(); x.fill(); x.stroke();
		x.fillStyle = skins[Math.floor(r() * skins.length)]; x.beginPath(); x.arc(cx, by - 150 * s, 36 * s, 0, 7); x.fill(); x.stroke();
		x.fillStyle = ['#2a1a14', '#6a3a22', '#d8d8e0', '#c98a3a'][Math.floor(r() * 4)]; x.beginPath(); x.arc(cx, by - 160 * s, 37 * s, PI * 1.05, PI * 1.95); x.fill();
		x.fillStyle = '#2a1f2e'; x.beginPath(); x.arc(cx - 11 * s, by - 150 * s, 4, 0, 7); x.arc(cx + 11 * s, by - 150 * s, 4, 0, 7); x.fill();
		if (r() < 0.18) { x.fillStyle = '#fff6dc'; x.fillRect(cx - 60, by - 290 * s, 120, 70); x.strokeRect(cx - 60, by - 290 * s, 120, 70); x.fillStyle = '#c23a3a'; x.font = '900 40px Montserrat'; x.textAlign = 'center'; x.fillText(r() < 0.5 ? '162' : 'GO!', cx, by - 240 * s); }
	}
	return tex(c, {repeat: false});
}
function clockCanvas() { const [c, x] = canvas(256, 256); return {c, x}; }
function drawClock(x: CanvasRenderingContext2D, hours: number) {
	x.clearRect(0, 0, 256, 256); x.fillStyle = '#fbf3df'; x.strokeStyle = '#2a1f2e'; x.lineWidth = 10; x.beginPath(); x.arc(128, 128, 118, 0, 7); x.fill(); x.stroke();
	for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; x.lineWidth = 6; x.beginPath(); x.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); x.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); x.stroke(); }
	const ah = (hours / 12) * PI * 2, am = hours * PI * 2;
	x.lineWidth = 12; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.sin(ah) * 60, 128 - Math.cos(ah) * 60); x.stroke();
	x.lineWidth = 7; x.strokeStyle = '#c23a3a'; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.sin(am) * 95, 128 - Math.cos(am) * 95); x.stroke();
}

// ---------- состояние живых частей на кадр ----------
export type StudioState = {
	screen?: {mode: string; v?: number}; heroCount?: string; champCount?: string; hot?: number;
	fish?: {t: number; mode: 'swim' | 'turn' | 'freeze' | 'startle'; k?: number};
	bowlShake?: number; cannon?: number; dict?: number; pencil?: number; camDroop?: number; clock?: number;
	cards?: number; tower?: number; onair?: number; beams?: number;
};
type Rig = {
	screenC: ReturnType<typeof screenCanvas>; screenT: THREE.Texture; heroC: ReturnType<typeof counterCanvas>; heroT: THREE.Texture; champC: ReturnType<typeof counterCanvas>; champT: THREE.Texture;
	fish: FishRig; bowl: THREE.Group; cannon: THREE.Group; barrel: THREE.Object3D; pages: THREE.Object3D[]; pencilA: THREE.Object3D; pencilB: THREE.Object3D; camHead: THREE.Object3D;
	clockC: ReturnType<typeof clockCanvas>; clockT: THREE.Texture; cards: THREE.InstancedMesh; tower: THREE.InstancedMesh; onair: THREE.MeshBasicMaterial; beams: THREE.MeshBasicMaterial[];
	last: Record<string, string>;
};
let RIG: Rig | null = null;

export const useStudio = defineLocation('studio', [1000, 0, 0], (k) => {
	const b = new Batch();
	// пол: тёмная плитка, на сцене — круг с золотым кольцом и лучами
	k.mesh(tiledPlane(30, 34, 4), toon('#ffffff', {map: tiles(12, '#3a3050', 8)}), [0, 0, 2], [-PI / 2, 0, 0], false);
	{ const [c, x] = canvas(2048, 2048); const r = rng(4); const C = 1024;
		x.fillStyle = '#2a2244'; x.beginPath(); x.arc(C, C, 1000, 0, 7); x.fill();
		for (let i = 0; i < 24; i++) { const a = (i / 24) * PI * 2; x.fillStyle = i % 2 ? '#3a2e5c' : '#33285a'; x.beginPath(); x.moveTo(C, C); x.arc(C, C, 900, a, a + PI / 12); x.fill(); }
		x.strokeStyle = '#d8b048'; x.lineWidth = 40; x.beginPath(); x.arc(C, C, 960, 0, 7); x.stroke(); x.lineWidth = 12; x.beginPath(); x.arc(C, C, 880, 0, 7); x.stroke();
		x.lineWidth = 16; x.beginPath(); x.arc(C, C, 300, 0, 7); x.stroke();
		dryBrush(x, 0, 0, 2048, 2048, ['rgba(255,255,255,0.4)', 'rgba(0,0,0,0.5)'], 900, r, {len: 120, th: 10, alpha: 0.06});
		for (let i = 0; i < 30; i++) inkLine(x, [[C + (r() - 0.5) * 1800, C + (r() - 0.5) * 1800], [C + (r() - 0.5) * 1800, C + (r() - 0.5) * 1800]], 2, r, {col: 'rgba(20,14,30,0.25)'});
		const m = toon('#ffffff', {map: tex(c, {repeat: false}), transparent: true}); m.userData.celPaint = 0;
		const d = k.mesh(new THREE.PlaneGeometry(13.6, 13.6), m, [0, 0.004, 0], [-PI / 2, 0, 0], false); d.layers.set(1); }
	// стены и потолок (тени не отбрасывают: ключ — «прожектор» сверху)
	const wallM = (seed: number, w: number, h: number, base: string) => toon('#ffffff', {map: paintedWall(seed, w, h, {base, plinth: shade(base, -0.25), plinthH: 0.6, ppm: 60})});
	k.mesh(new THREE.PlaneGeometry(26, 10), wallM(31, 26, 10, '#4a3a6a'), [0, 5, -8], [0, 0, 0], false);
	k.mesh(new THREE.PlaneGeometry(34, 10), wallM(32, 34, 10, '#463862'), [-12.5, 5, 6], [0, PI / 2, 0], false);
	k.mesh(new THREE.PlaneGeometry(34, 10), wallM(33, 34, 10, '#463862'), [12.5, 5, 6], [0, -PI / 2, 0], false);
	k.mesh(new THREE.PlaneGeometry(26, 10), wallM(34, 26, 10, '#3a2e52'), [0, 5, 22], [0, PI, 0], false);
	k.mesh(new THREE.PlaneGeometry(26, 34), toon('#2a2238'), [0, 9.6, 6], [PI / 2, 0, 0], false);
	// акустические панели и колонны на стенах
	for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { b.box('#5a4a80', s * 12.35, 3.2, -4 + i * 4.2, 0.2, 4.5, 2.6); b.box('#d8b048', s * 12.3, 0.9, -4 + i * 4.2, 0.24, 0.08, 2.7); }
	for (let i = 0; i < 6; i++) b.box('#5a4a80', -10 + i * 4, 3.2, -7.85, 2.6, 4.5, 0.2);
	// гигантский экран в раме
	const screenC = screenCanvas(); const screenT = tex(screenC.c, {repeat: false});
	const scr = new THREE.Mesh(new THREE.PlaneGeometry(10.8, 4.5), new THREE.MeshBasicMaterial({map: screenT, toneMapped: false})); scr.position.set(0, 4.6, -7.6); scr.layers.set(1); k.add(scr);
	b.box('#2a2036', 0, 4.6, -7.75, 11.4, 5.1, 0.25); b.box('#d8b048', 0, 2.0, -7.6, 11.6, 0.18, 0.3); b.box('#d8b048', 0, 7.2, -7.6, 11.6, 0.18, 0.3);
	// ON AIR
	const onair = new THREE.MeshBasicMaterial({map: signTex('ON AIR', 1.8, 0.6, {bg: '#c22a2a', fg: '#fff2e0', seed: 2}), toneMapped: false});
	const oa = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.6), onair); oa.position.set(-8.2, 6.6, -7.7); oa.layers.set(1); k.add(oa); b.box('#1e1828', -8.2, 6.6, -7.8, 2.0, 0.8, 0.12);
	// ферма с прожекторами под потолком + лучи
	for (const z of [-4, 1, 6]) { b.box('#5a5a66', 0, 7.6, z, 22, 0.12, 0.12); b.box('#5a5a66', 0, 7.2, z, 22, 0.12, 0.12); for (let i = -10; i <= 10; i += 1) b.box('#5a5a66', i, 7.4, z, 0.06, 0.45, 0.06, 0, 0, 0.6); }
	const beams: THREE.MeshBasicMaterial[] = [];
	for (let i = 0; i < 8; i++) {
		const x0 = -8 + i * 2.3, z0 = i % 2 ? -4 : 1; b.cyl('#2a2a30', x0, 7.0, z0, 0.18, 0.24, 0.45, 10); b.cyl('#ffe7b0', x0, 6.77, z0, 0.17, 0.17, 0.02, 10);
		const bm = new THREE.MeshBasicMaterial({color: i % 3 === 0 ? '#ffd9a0' : i % 3 === 1 ? '#c8a8ff' : '#ffe9c8', transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending, fog: false});
		const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 1.6, 6.6, 20, 1, true), bm); cone.position.set(x0 * 0.85, 3.6, z0 + 0.5); cone.rotation.z = (x0 > 0 ? 1 : -1) * 0.12; cone.layers.set(1); k.add(cone); beams.push(bm);
	}
	// подиумы
	const pod = (x: number, z: number, yaw: number, name: string, col: string, seed: number) => {
		const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; k.add(g);
		const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.05, 0.75), toon(col)); body.position.y = 0.525; body.castShadow = body.receiveShadow = true; g.add(body);
		const top = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.07, 0.92), toon('#d8b048')); top.position.y = 1.085; top.castShadow = top.receiveShadow = true; g.add(top);
		const fr = decalPlane(podiumFront(seed, name, col), 1.5, 1.05); fr.position.set(0, 0.525, 0.38); g.add(fr);
		const cc = counterCanvas(); const ct = tex(cc.c, {repeat: false});
		const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.28), new THREE.MeshBasicMaterial({map: ct, toneMapped: false})); disp.position.set(0, 0.62, 0.386); disp.layers.set(1); g.add(disp);
		return {g, cc, ct};
	};
	const hp = pod(HERO_POD[0], HERO_POD[1], POD_YAW, 'CHALLENGER', '#2f4f8f', 7);
	const cp = pod(CHAMP_POD[0], CHAMP_POD[1], -POD_YAW, 'CHAMPION', '#7a2a3a', 8);
	// стол ведущего (полукруг) + карточки-подсказки + кружка
	b.box('#7a2a3a', HOST_POS[0], 0.5, HOST_POS[1], 2.6, 1.0, 0.8); b.box('#d8b048', HOST_POS[0], 1.03, HOST_POS[1], 2.8, 0.06, 0.95);
	b.box('#f4ecd8', HOST_POS[0] - 0.8, 1.07, HOST_POS[1] + 0.1, 0.3, 0.02, 0.2, 0.3); b.cyl('#3d6fb6', HOST_POS[0] + 0.9, 1.12, HOST_POS[1], 0.06, 0.06, 0.14, 12);
	{ const t = decalPlane(signTex('HOST', 1.2, 0.3, {bg: '#7a2a3a', fg: '#ffd36a', seed: 9}), 1.2, 0.3); t.position.set(HOST_POS[0], 0.75, HOST_POS[1] + 0.41); k.add(t); }
	// полка трофеев чемпиона (7 кубков) на сцене за его подиумом
	b.box('#2a2036', 5.6, 0.6, -2.6, 3.6, 1.2, 0.7, -0.5); b.box('#d8b048', 5.6, 1.22, -2.6, 3.8, 0.05, 0.8, -0.5);
	const cupG = new THREE.LatheGeometry([[0.0, 0], [0.12, 0], [0.12, 0.04], [0.03, 0.08], [0.03, 0.2], [0.13, 0.26], [0.16, 0.42], [0.17, 0.5]].map((p) => new THREE.Vector2(p[0], p[1])), 18);
	const gold = toon('#ffd04a', {rim: 0.6, spec: 0.8, emissive: new THREE.Color('#6a4a10'), emissiveIntensity: 0.6});
	for (let i = 0; i < 7; i++) { const a = -0.5, d = -1.5 + i * 0.5; const m = k.mesh(cupG, gold, [5.6 + Math.cos(a) * d, 1.25, -2.6 - Math.sin(a) * d]); m.scale.setScalar(0.9 + (i % 3) * 0.15); }
	// пушка для карт: тумба + ствол (ствол качается при выстреле)
	const cannon = new THREE.Group(); cannon.position.set(CANNON[0], 0, CANNON[1]); k.add(cannon);
	{ const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 0.5, 18), toon('#2a2036')); base.position.y = 0.25; base.castShadow = true; cannon.add(base);
		const ring = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.05, 8, 24), toon('#d8b048')); ring.rotation.x = PI / 2; ring.position.y = 0.5; cannon.add(ring); }
	const barrel = new THREE.Group(); barrel.position.y = 0.5; cannon.add(barrel);
	{ const br = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 1.1, 18, 1, true), toon('#c23a3a', {side: THREE.DoubleSide})); br.position.y = 0.55; br.castShadow = true; barrel.add(br);
		const lip = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 20), toon('#d8b048')); lip.rotation.x = PI / 2; lip.position.y = 1.1; barrel.add(lip);
		for (let i = 0; i < 4; i++) { const st = new THREE.Mesh(new THREE.TorusGeometry(0.27 - i * 0.012, 0.02, 6, 20), toon('#f4ecd8')); st.rotation.x = PI / 2; st.position.y = 0.2 + i * 0.25; barrel.add(st); } }
	// постамент с колодой «1000 карт» (колонна-стопка)
	b.cyl('#2a2036', 0, 0.35, 0.2, 0.42, 0.5, 0.7, 16); b.cyl('#d8b048', 0, 0.72, 0.2, 0.46, 0.46, 0.05, 16);
	{ const [c, x] = canvas(256, 512); const r = rng(5); x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, 256, 512); for (let i = 0; i < 512; i += 4) { x.fillStyle = `rgba(42,31,46,${0.1 + r() * 0.15})`; x.fillRect(0, i, 256, 1.5); }
		const deck = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.2, 0.72), [toon('#ffffff', {map: tex(c)}), toon('#ffffff', {map: tex(c)}), toon('#c23a3a'), toon('#fbf6ea'), toon('#ffffff', {map: tex(c)}), toon('#ffffff', {map: tex(c)})]);
		deck.position.set(0, 1.35, 0.2); deck.castShadow = true; deck.receiveShadow = true; k.add(deck); k.loc.parts.deck = deck; }
	// словарь на подиуме чемпиона: обложка + 6 страниц на корешке
	const dict = new THREE.Group(); dict.position.set(0.2, 1.12, -0.12); cp.g.add(dict);
	{ const cov = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.36), toon('#4a2a1a')); cov.position.y = 0.015; dict.add(cov);
		const blk = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.34), toon('#f4ecd8')); blk.position.y = 0.075; dict.add(blk);
		const t = decalPlane(signTex('DICTIONARY', 0.4, 0.08, {bg: '#4a2a1a', fg: '#e8c860', seed: 3}), 0.4, 0.08); t.rotation.x = -PI / 2; t.position.set(0, 0.123, 0); dict.add(t); }
	const pages: THREE.Object3D[] = [];
	for (let i = 0; i < 6; i++) { const pv = new THREE.Group(); pv.position.set(0, 0.125, 0); dict.add(pv);
		const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.23, 0.33), toon('#fbf3df', {side: THREE.DoubleSide})); pg.rotation.x = -PI / 2; pg.position.x = 0.115; pv.add(pg); pages.push(pv); }
	// карандаш чемпиона (две половинки, ломается)
	const pencilA = new THREE.Group(), pencilB = new THREE.Group();
	for (const [g, s] of [[pencilA, -1], [pencilB, 1]] as [THREE.Group, number][]) {
		const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 6), toon('#f0c030')); m.rotation.z = PI / 2; m.position.x = s * 0.045; g.add(m);
		if (s > 0) { const tip = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.03, 6), toon('#e8c8a0')); tip.rotation.z = -PI / 2; tip.position.x = 0.105; g.add(tip); }
		else { const er = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.02, 6), toon('#e88aa0')); er.rotation.z = PI / 2; er.position.x = -0.1; g.add(er); }
		g.visible = false; k.st.scene.add(g); }
	// аквариум с Бананом на подиуме героя
	const bowl = makeBowl(); bowl.position.set(-0.45, 1.12, -0.05); hp.g.add(bowl);
	const fish = makeFish(); bowl.add(fish.g);
	{ const t = decalPlane(signTex('BANANA', 0.22, 0.06, {bg: '#f4ecd8', fg: '#c25a1a', seed: 2}), 0.22, 0.06); t.position.set(0, 0.035, 0.155); t.rotation.x = -0.25; bowl.add(t); }
	// телекамера на штативе (голова наклоняется), оператор встаёт позади
	const camRig = new THREE.Group(); camRig.position.set(CAMRIG[0], 0, CAMRIG[1]); camRig.rotation.y = Math.atan2(0 - CAMRIG[0], 0 - CAMRIG[1]); k.add(camRig);
	{ const tb = new Batch(); for (let i = 0; i < 3; i++) { const a = (i / 3) * PI * 2; tb.cyl('#2a2a30', Math.sin(a) * 0.35, 0.7, Math.cos(a) * 0.35, 0.025, 0.025, 1.45, 6, Math.cos(a) * 0.25, -Math.sin(a) * 0.25); }
		tb.cyl('#3a3a44', 0, 1.42, 0, 0.06, 0.06, 0.12, 8); camRig.add(tb.build({}, {cast: true})); }
	const camHead = new THREE.Group(); camHead.position.y = 1.5; camRig.add(camHead);
	{ const bd = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.6), toon('#2e2e36')); bd.position.set(0, 0.1, 0.05); bd.castShadow = true; camHead.add(bd);
		const ln = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.32, 14), toon('#1a1a20')); ln.rotation.x = PI / 2; ln.position.set(0, 0.1, 0.5); camHead.add(ln);
		const gl = new THREE.Mesh(new THREE.CircleGeometry(0.085, 14), toon('#5a7ab8', {rim: 0.8})); gl.position.set(0, 0.1, 0.665); camHead.add(gl);
		const tally = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.04), new THREE.MeshBasicMaterial({color: '#ff3a2a'})); tally.position.set(0.1, 0.29, 0.3); camHead.add(tally);
		const lab = decalPlane(signTex('CAM 2', 0.22, 0.08, {bg: '#2e2e36', fg: '#ffd36a', seed: 4}), 0.22, 0.08); lab.position.set(0.142, 0.12, 0.05); lab.rotation.y = PI / 2; camHead.add(lab);
		const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.6, 6), toon('#2a2a30')); bar.rotation.x = PI / 2 - 0.4; bar.position.set(0.18, -0.05, -0.35); camHead.add(bar); }
	// вторая камера-кран у правой стены (фон)
	b.cyl('#2a2a30', 9.5, 0.5, 3, 0.4, 0.5, 1.0, 12); b.box('#3a3a44', 8.6, 2.4, 3, 3.2, 0.14, 0.14, 0, 0, 0.5); b.box('#2e2e36', 7.3, 3.1, 3, 0.5, 0.4, 0.4);
	// дверь с табличкой EXIT
	b.box('#2a2232', DOOR[0] - 1.0, 1.15, DOOR[1], 0.15, 2.3, 1.4); b.box('#d8b048', DOOR[0] - 0.95, 2.35, DOOR[1], 0.16, 0.1, 1.6);
	{ const ex = decalPlane(signTex('EXIT', 0.6, 0.24, {bg: '#2a8a4a', fg: '#f4fff0', seed: 5}), 0.6, 0.24); ex.position.set(DOOR[0] - 0.9, 2.65, DOOR[1]); ex.rotation.y = PI / 2; k.add(ex); }
	// настенные часы за кулисами (крутятся на «11 hours»)
	const clockC = clockCanvas(); const clockT = tex(clockC.c, {repeat: false});
	{ const m = new THREE.Mesh(new THREE.CircleGeometry(0.85, 32), toon('#ffffff', {map: clockT, transparent: true})); (m.material as any).userData.celPaint = 0; m.position.set(7.2, 3.2, -7.84); k.add(m);
		b.cyl('#d8b048', 7.2, 3.2, -7.88, 0.92, 0.92, 0.06, 24, PI / 2); }
	// первый ряд кресел (z = SEAT) и трибуны позади
	for (let i = -6; i <= 6; i++) { const x = i * 1.0 + 0.2; k.prop('chair', 0.95, x, SEAT[1], PI, {toon: {recolor: {}, tint: '#b04a5a', sat: 0.8}}); }
	{ const sign = decalPlane(signTex('RESERVED', 0.42, 0.18, {bg: '#fbf6ea', fg: '#2a1f2e', seed: 6}), 0.42, 0.18); sign.position.set(SEAT[0], 0.62, SEAT[1] - 0.24); sign.rotation.x = -0.35; k.add(sign); k.loc.parts.sign = sign;
		// пробитый автобусный билет, приколотый к табличке (предвосхищение дедушки)
		const [c, x] = canvas(256, 128); x.fillStyle = '#f2d88a'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#2a1f2e'; x.font = '900 40px Montserrat'; x.textAlign = 'center'; x.fillText('ROUTE 9', 128, 52); x.font = '700 26px Montserrat'; x.fillText('No. 1000', 128, 92);
		x.fillStyle = '#7a6a50'; x.beginPath(); x.arc(220, 30, 12, 0, 7); x.fill(); x.strokeStyle = '#2a1f2e'; x.lineWidth = 5; x.strokeRect(3, 3, 250, 122);
		const tk = decalPlane(c, 0.16, 0.08); tk.position.set(SEAT[0] + 0.16, 0.7, SEAT[1] - 0.2); tk.rotation.set(-0.35, 0, 0.2); k.add(tk); }
	for (let r = 0; r < 4; r++) { for (let i = 0; i < 4; i++) k.prop('stands', 2.2, -7.5 + i * 5, 10.5 + r * 2.6, PI);
		const cc = decalPlane(crowdCard(20 + r, 2048, 512), 20, 1.6); cc.position.set(0, 1.25 + r * 0.95, 10.4 + r * 2.6); cc.rotation.y = PI; k.add(cc); }
	// кабели на полу, ящики, мониторы-суфлёры у края сцены
	for (let i = 0; i < 5; i++) b.cyl('#1a1a20', -7 + i * 0.12, 0.02, 3 + i * 1.6, 0.025, 0.025, 4 + i, 6, PI / 2, 0.6 + i * 0.3);
	for (const [x, z, y] of [[-9.5, -6, 0], [-8.8, -6.3, 0.6], [9.8, -6.2, 0], [10.4, 8, 0]]) b.box('#4a4a52', x, 0.3 + y, z, 0.9, 0.6, 0.6, 0.3);
	for (const s of [-1, 1]) { b.box('#1e1828', s * 1.5, 0.25, 5.4, 0.9, 0.5, 0.4, s * 0.2, -0.4); }
	k.add(b.build({}, {cast: true}));
	k.prop('furn_lampFloor', 1.7, -10.6, -6.5); k.prop('furn_plant1', 1.0, 10.5, -6.6); k.prop('furn_boxClosed', 0.5, -9.8, -5.0, 0.4); k.prop('furn_speaker', 0.9, -6.5, -6.8, 0.2); k.prop('furn_speaker', 0.9, 6.5, -6.8, -0.2);
	// карты в воздухе (фонтан из пушки) и башня карт у подиума героя: инстансы с атласом
	const atlas = cardAtlas();
	const cardM = toon('#ffffff', {map: atlas, side: THREE.DoubleSide}); cardM.userData.celPaint = 0;
	const cards = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.23), cardM, 420); cards.count = 0; cards.frustumCulled = false; cards.castShadow = true; k.st.scene.add(cards);
	const tower = new THREE.InstancedMesh(new THREE.BoxGeometry(0.17, 0.003, 0.24), toon('#fbf6ea'), 300); tower.count = 0; tower.frustumCulled = false; tower.castShadow = true; tower.receiveShadow = true; k.add(tower);
	{ const uvs = new Float32Array(420 * 4); for (let i = 0; i < 420; i++) { const u = cardUV(i); uvs.set(u, i * 4); }
		cards.geometry.setAttribute('cuv', new THREE.InstancedBufferAttribute(uvs, 4));
		cardM.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv = cuv.xy + vMapUv * cuv.zw;\n#endif').replace('void main() {', 'attribute vec4 cuv;\nvoid main() {'); };
		cardM.customProgramCacheKey = () => 'cardInst'; }
	RIG = {screenC, screenT, heroC: hp.cc, heroT: hp.ct, champC: cp.cc, champT: cp.ct, fish, bowl, cannon, barrel, pages, pencilA, pencilB, camHead, clockC, clockT, cards, tower, onair, beams, last: {}};
	const reset0 = k.st.reset.bind(k.st);
	k.st.reset = () => { reset0(); if (RIG) { RIG.cards.count = 0; RIG.pencilA.visible = false; RIG.pencilB.visible = false; } };
	k.loc.tick = (T) => studioState(k.st, T, {});
	k.loc.parts.heroPod = hp.g; k.loc.parts.champPod = cp.g; k.loc.parts.dict = dict;
});

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
const O = new THREE.Vector3(1000, 0, 0);

/** всё живое в студии на кадр T. Звать после useStudio(st, T). */
export function studioState(st: any, T: number, s: StudioState = {}) {
	const R = RIG; if (!R) return;
	const sm = s.screen ?? {mode: 'logo'}; const key = sm.mode + ':' + Math.round((sm.v ?? 0) * 100) + ':' + Math.floor(T * 8);
	if (R.last.screen !== key) { drawScreen(R.screenC.x, sm.mode, sm.v ?? 0, T); R.screenT.needsUpdate = true; R.last.screen = key; }
	const hk = (s.heroCount ?? '0') + (s.hot ?? 0);
	if (R.last.hero !== hk) { drawCounter(R.heroC.x, 'CARDS', s.heroCount ?? '0', s.hot ?? 0); R.heroT.needsUpdate = true; R.last.hero = hk; }
	if (R.last.champ !== (s.champCount ?? 'IQ 162')) { drawCounter(R.champC.x, 'RECORD 49-0', s.champCount ?? 'IQ 162', 0); R.champT.needsUpdate = true; R.last.champ = s.champCount ?? 'IQ 162'; }
	const ck = (s.clock ?? 10.1).toFixed(3);
	if (R.last.clock !== ck) { drawClock(R.clockC.x, s.clock ?? 10.1); R.clockT.needsUpdate = true; R.last.clock = ck; }
	R.onair.color.setScalar(s.onair ?? 1);
	for (let i = 0; i < R.beams.length; i++) R.beams[i].opacity = (s.beams ?? 1) * (0.055 + 0.02 * Math.sin(T * 1.3 + i * 1.7));
	const f = s.fish ?? {t: T, mode: 'swim'}; setFish(R.fish, f.t, f.mode, f.k ?? 1);
	const sh = s.bowlShake ?? 0; R.bowl.rotation.set(Math.sin(T * 40) * 0.08 * sh, 0, Math.cos(T * 33) * 0.1 * sh);
	// пушка: c = секунды после выстрела (<0 — до): сжатие, отдача
	const c = s.cannon ?? -9; const pre = clamp((c + 0.15) / 0.15); const rec = c >= 0 ? Math.exp(-c * 6) * Math.sin(c * 30) : 0;
	R.barrel.scale.set(1 + 0.12 * pre * (c < 0 ? 1 : 0), 1 - 0.18 * pre * (c < 0 ? 1 : 0) + 0.15 * rec, 1 + 0.12 * pre * (c < 0 ? 1 : 0));
	// словарь: d — «страниц перелистано» (дробное), знак = направление
	const dv = s.dict ?? 0; for (let i = 0; i < R.pages.length; i++) { const ph = ((dv + i / R.pages.length) % 1 + 1) % 1; R.pages[i].rotation.z = dv === 0 ? (i < 3 ? 0 : PI) : PI * ph; }
	R.camHead.rotation.x = (s.camDroop ?? 0) * 1.1; R.camHead.rotation.y = (s.camDroop ?? 0) * 0.5;
	// фонтан карт: cards = секунды после выстрела
	const cs = s.cards ?? -1; R.cards.count = 0;
	if (cs >= 0) {
		const n = 420; let k = 0;
		for (let i = 0; i < n; i++) {
			const t0 = rnd(i * 3.1) * 1.6; const tt = cs - t0 * 0.4; if (tt < 0) continue;
			const a = rnd(i * 7.7) * PI * 2, sp = 1.2 + rnd(i * 2.3) * 2.6, up = 6 + rnd(i * 5.1) * 4;
			const drag = 1 - Math.exp(-tt * 1.4);
			let x = CANNON[0] + Math.cos(a) * sp * drag * 1.6, z = CANNON[1] + Math.sin(a) * sp * drag * 1.6;
			let y = 1.6 + up * drag * 0.7 - 1.6 * Math.max(0, tt - 0.5) - 0.5 * tt * tt * 0.3;
			y += Math.sin(tt * 3 + i) * 0.15; if (y < 0.01) { y = 0.01; }
			const flut = tt * (3 + rnd(i) * 5);
			_e.set(y < 0.02 ? -PI / 2 : flut + i, y < 0.02 ? 0 : flut * 0.7, y < 0.02 ? rnd(i) * 6 : i);
			_q.setFromEuler(_e); _p.set(O.x + x, y, O.z + z); _m.compose(_p, _q, _s); R.cards.setMatrixAt(k++, _m);
		}
		R.cards.count = k; R.cards.instanceMatrix.needsUpdate = true;
	}
	// башня карт у подиума героя: tower = 0..1
	const tw = s.tower ?? 0; const nt = Math.round(300 * clamp(tw)); R.tower.count = nt;
	for (let i = 0; i < nt; i++) { _e.set(0, (rnd(i * 4.4) - 0.5) * 0.5, 0); _q.setFromEuler(_e); _p.set(HERO_POD[0] - 1.35 + (rnd(i) - 0.5) * 0.03, 0.002 + i * 0.006, HERO_POD[1] + 0.5 + (rnd(i * 2) - 0.5) * 0.03); _m.compose(_p, _q, _s); R.tower.setMatrixAt(i, _m); }
	R.tower.instanceMatrix.needsUpdate = true;
	// карандаш: p = секунды после щелчка (<0 — целый в руке, ставится шотом через pencilAt)
}
/** карандаш в мировой точке p (кулак чемпиона); s — секунды после поломки (<0 — целый) */
export function pencilAt(st: any, p: THREE.Vector3, yaw: number, s: number) {
	const R = RIG; if (!R) return;
	R.pencilA.visible = R.pencilB.visible = true;
	if (s < 0) { for (const g of [R.pencilA, R.pencilB]) { g.position.copy(p); g.rotation.set(0, yaw, 0.2); } return; }
	const fly = (g: THREE.Object3D, sd: number) => { g.position.set(p.x + sd * s * 1.4 * Math.cos(yaw), p.y + 2.2 * s - 4.9 * s * s, p.z - sd * s * 1.4 * Math.sin(yaw)); g.rotation.set(s * 9 * sd, yaw, 0.2 + sd * s * 14); };
	fly(R.pencilA, -1); fly(R.pencilB, 1);
}
export const studioRig = () => RIG;
void eOut; void noOutline;
