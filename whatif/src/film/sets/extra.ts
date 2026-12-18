// Две небольшие локации второй половины: пустыня (длинная пустая прямая, столовые горы, кактусы, телеграфные столбы)
// и супермаркет (длинный проход: стеллажи с яркими коробками, плитка, лампы, табличка BANNED у входа).
import * as THREE from 'three';
import {defineLocation, tiledPlane, canvas, tex, rng, shade, inkLine, toon, Batch, decalPlane, signTex} from '../../kit/location';
import {V} from '../../engine/core';

const M = (c: string, o: any = {}) => toon(c, {rim: 0.25, ...o});
function sandTex(seed: number) { const [c, x] = canvas(512, 512); const r = rng(seed); x.fillStyle = '#e2b884'; x.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 900; i++) { x.fillStyle = r() < 0.5 ? 'rgba(170,110,70,0.10)' : 'rgba(255,240,210,0.12)'; x.fillRect(r() * 512, r() * 512, 2 + r() * 10, 1 + r() * 2); }
	for (let i = 0; i < 18; i++) { x.strokeStyle = 'rgba(160,100,60,0.18)'; x.lineWidth = 2; x.beginPath(); const y0 = r() * 512; x.moveTo(0, y0); for (let k = 0; k <= 16; k++) x.lineTo(k * 32, y0 + Math.sin(k * 0.8 + i) * 8); x.stroke(); }
	return tex(c, {repeat: true}); }
export const DESERT_ROAD_X = 0;
export const useDesert = defineLocation('desert', [18000, 0, 0], (k) => {
	const PI = Math.PI; const st = sandTex(3); st.repeat.set(60, 60);
	k.mesh(tiledPlane(1600, 1600, 20), M('#ffffff', {map: st, rim: 0}), [0, 0, 0], [-PI / 2, 0, 0], false);
	// прямая пустая дорога по оси Z
	const rd = (() => { const [c, x] = canvas(64, 512); x.fillStyle = '#5a5258'; x.fillRect(0, 0, 64, 512); x.fillStyle = '#f2d06a'; for (let y = 0; y < 512; y += 64) x.fillRect(30, y, 4, 34); return tex(c, {repeat: true}); })(); rd.repeat.set(1, 60);
	k.mesh(tiledPlane(7, 1600, 8), M('#ffffff', {map: rd, rim: 0}), [DESERT_ROAD_X, 0.02, 0], [-PI / 2, 0, 0], false);
	const b = new Batch(); const r = rng(7);
	// столовые горы
	for (let i = 0; i < 14; i++) { const a = (i / 14) * PI * 2 + r() * 0.3; const R = 380 + r() * 200; const w = 60 + r() * 90, h = 40 + r() * 60;
		b.add('mesa', new THREE.CylinderGeometry(w * 0.8, w, h, 9), new THREE.Matrix4().makeTranslation(Math.cos(a) * R, h / 2, Math.sin(a) * R)); }
	// кактусы и камни
	for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 300, z = (r() - 0.5) * 900; if (Math.abs(x) < 8) continue; const h = 2 + r() * 3;
		b.add('cactus', new THREE.CapsuleGeometry(0.3, h, 4, 8), new THREE.Matrix4().makeTranslation(x, h / 2 + 0.3, z));
		if (r() < 0.7) b.add('cactus', new THREE.CapsuleGeometry(0.2, h * 0.35, 4, 8), new THREE.Matrix4().makeTranslation(x + 0.55, h * 0.6, z));
		b.add('rock', new THREE.DodecahedronGeometry(0.4 + r() * 0.9, 0), new THREE.Matrix4().makeTranslation(x + 3 + r() * 4, 0.2, z + r() * 5)); }
	// телеграфные столбы вдоль дороги
	for (let z = -800; z < 800; z += 40) { b.cyl('pole', 9, 4, z, 0.14, 0.18, 8, 6); b.box('pole', 9, 7.6, z, 1.8, 0.14, 0.14); }
	k.add(b.build({mesa: M('#c06a48'), cactus: M('#5a8a4a'), rock: M('#a0786a'), pole: M('#6a5040')}, {cast: true}));
	const wires = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 1600), M('#2a2228')); wires.position.set(9.6, 7.5, 0); k.add(wires);
	const w2 = wires.clone(); w2.position.x = 8.4; k.add(w2);
});
// ---------- супермаркет ----------
export const AISLE = {len: 60, w: 3.2};
export const useMarket = defineLocation('market', [21000, 0, 0], (k) => {
	const PI = Math.PI; const r = rng(4);
	const fl = (() => { const [c, x] = canvas(256, 256); x.fillStyle = '#ece8e0'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#d8d2c8'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) x.fillRect(i * 64, j * 64, 64, 64); return tex(c, {repeat: true}); })(); fl.repeat.set(6, 40);
	k.mesh(tiledPlane(30, AISLE.len + 20, 6), M('#ffffff', {map: fl, rim: 0}), [0, 0, 0], [-PI / 2, 0, 0], false);
	k.box(30, 0.3, AISLE.len + 20, '#e8e4dc', [0, 5.2, 0]);
	const cols = ['#e85a4a', '#f2c12e', '#4a8ad8', '#5ab86a', '#e88a3a', '#b05ad8', '#f4f0e8'];
	const b = new Batch();
	for (const s of [-1, 1]) for (const xo of [1, 3.2]) { const x = s * (AISLE.w / 2 + 0.5 + (xo - 1) * 1.6);
		b.box('shelf', x, 1.0, 0, 0.9, 2.0 * 0 + 0.05, AISLE.len);
		for (let lv = 0; lv < 4; lv++) { b.box('shelf', x, 0.15 + lv * 0.5, 0, 0.9, 0.04, AISLE.len); for (let z = -AISLE.len / 2; z < AISLE.len / 2; z += 0.36) { const c = Math.floor(r() * cols.length); b.box('p' + c, x, 0.15 + lv * 0.5 + 0.17, z, 0.5, 0.3 + r() * 0.08, 0.3); } }
		b.box('shelf', x + s * 0.45, 1.0, 0, 0.05, 2.1, AISLE.len); }
	const mats: Record<string, THREE.Material> = {shelf: M('#9aa0ae')}; cols.forEach((c, i) => (mats['p' + i] = M(c)));
	k.add(b.build(mats, {cast: true}));
	for (let z = -AISLE.len / 2; z < AISLE.len / 2; z += 6) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.08, 3), new THREE.MeshBasicMaterial({color: '#fffbe8'})); l.position.set(0, 5.1, z); k.add(l); }
	for (let i = 0; i < 4; i++) { const pl = new THREE.PointLight('#fff4e0', 40, 22, 1.4); pl.position.set(0, 4.6, -AISLE.len / 2 + 8 + i * 15); k.add(pl); }
	const sg = decalPlane(signTex('AISLE 7 · CEREAL', 2.6, 0.5, {bg: '#2a4a7a', fg: '#ffe6a8', seed: 3, ppm: 200}), 2.6, 0.5); sg.position.set(0, 3.6, AISLE.len / 2 - 6); sg.rotation.y = PI; k.add(sg);
	// вход с табличкой BANNED (фото героя — мел-рожица)
	const ban = (() => { const [c, x] = canvas(256, 320); x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, 256, 320); x.font = '900 46px Montserrat'; x.fillStyle = '#c83a3a'; x.textAlign = 'center'; x.fillText('BANNED', 128, 56);
		x.strokeStyle = '#2a2a3a'; x.lineWidth = 6; x.beginPath(); x.arc(128, 170, 70, 0, 7); x.stroke(); x.fillStyle = '#2a2a3a'; x.beginPath(); x.arc(104, 160, 8, 0, 7); x.arc(152, 160, 8, 0, 7); x.fill(); x.beginPath(); x.moveTo(100, 205); x.lineTo(156, 205); x.stroke();
		x.font = '800 22px Montserrat'; x.fillText('DO NOT SERVE', 128, 290); inkLine(x, [[3, 3], [253, 3], [253, 317], [3, 317], [3, 3]], 4, rng(2)); return tex(c, {repeat: false}); })();
	const bp = decalPlane(ban, 0.8, 1.0); bp.position.set(2.2, 1.6, AISLE.len / 2 + 7.27); bp.rotation.y = 0; k.add(bp);
	k.box(10, 4, 0.3, '#d8d2c8', [-1, 0, AISLE.len / 2 + 7.1]);
	const door = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.6, 0.08), M('#a8c8e0', {transparent: true, opacity: 0.6})); door.position.set(-1, 1.3, AISLE.len / 2 + 7.3); k.add(door);
	void shade; void V;
});

// ---------------- комната героя (origin 24000): пол, две стены, окно, шкаф с открытыми дверцами, кровать, стиралка ----------------
// стена «задняя» в z = -3 (смотрит в +Z), левая — x = -3 (смотрит в +X); камера стоит в +Z/+X стороне
export const ROOM = {wardrobe: V(-1.2, 0, -2.6), bed: V(1.6, 0, -1.6), washer: V(-2.4, 0, 1.2), win: V(0.9, 1.6, -2.98)};
export type RoomParts = {doorL: THREE.Object3D; doorR: THREE.Object3D; shorts: THREE.Mesh; sun: THREE.Mesh};
export const useRoom = defineLocation('room', [24000, 0, 0], (k) => {
	const PI = Math.PI;
	const wood = (() => { const [c, x] = canvas(256, 256); const r = rng(5); x.fillStyle = '#b88a5a'; x.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 32) { x.fillStyle = r() < 0.5 ? '#a87a4a' : '#c4966a'; x.fillRect(0, y, 256, 30); x.fillStyle = '#7a5a3a'; x.fillRect(0, y + 30, 256, 2); } return tex(c, {repeat: true}); })(); wood.repeat.set(4, 4);
	k.mesh(tiledPlane(10, 10, 4), M('#ffffff', {map: wood, rim: 0}), [0, 0, 0], [-PI / 2, 0, 0], false);
	const wall = (() => { const [c, x] = canvas(256, 256); x.fillStyle = '#9ab8d8'; x.fillRect(0, 0, 256, 256); x.fillStyle = 'rgba(255,255,255,0.25)'; for (let i = 0; i < 256; i += 24) x.fillRect(i, 0, 8, 256); return tex(c, {repeat: true}); })(); wall.repeat.set(3, 1);
	k.box(10, 3.2, 0.2, '#9ab8d8', [0, 0, -3.1]); k.box(0.2, 3.2, 10, '#a8c4e0', [-3.1, 0, 0]);
	// правая и передняя стены (не отбрасывают тень, чтобы не гасить свет из окна); на передней — дверь
	k.mesh(new THREE.BoxGeometry(0.2, 3.2, 10), M('#a8c4e0'), [4.6, 1.6, 0], [0, 0, 0], false);
	k.mesh(new THREE.BoxGeometry(10, 3.2, 0.2), M('#9ab8d8'), [0, 1.6, 4.6], [0, 0, 0], false);
	k.mesh(new THREE.BoxGeometry(0.95, 2.1, 0.06), M('#c89a6a'), [2.2, 1.05, 4.48], [0, 0, 0], false);
	k.mesh(new THREE.BoxGeometry(0.2, 0.12, 9.6), M('#f4f0e8'), [4.47, 0.06, 0], [0, 0, 0], false); k.mesh(new THREE.BoxGeometry(9.6, 0.12, 0.2), M('#f4f0e8'), [0, 0.06, 4.47], [0, 0, 0], false);
	// окно (светлое стекло) и рама
	const sun = k.mesh(new THREE.PlaneGeometry(1.4, 1.1), new THREE.MeshBasicMaterial({color: '#fff4d8'}), [ROOM.win.x, ROOM.win.y, ROOM.win.z], [0, 0, 0], false) as THREE.Mesh;
	k.box(1.6, 0.08, 0.12, '#f4f0e8', [ROOM.win.x, ROOM.win.y - 0.6, -2.96]); k.box(1.6, 0.08, 0.12, '#f4f0e8', [ROOM.win.x, ROOM.win.y + 0.52, -2.96]); k.box(0.06, 1.1, 0.12, '#f4f0e8', [ROOM.win.x, ROOM.win.y - 0.55, -2.96]);
	// постер и полка
	const pst = decalPlane(signTex('RUN', 0.6, 0.8, {bg: '#e8483a', fg: '#fff0d8', seed: 3}), 0.6, 0.8); pst.position.set(-2.98, 1.8, -0.6); pst.rotation.y = PI / 2; k.add(pst);
	k.box(1.2, 0.05, 0.3, '#7a5a3a', [-2.85, 1.3, 0.9]);
	// шкаф: корпус, полка, открытые дверцы, на крючке — розовые шорты
	const W = ROOM.wardrobe; k.box(1.4, 2.1, 0.6, '#d8c4a4', [W.x, 0, W.z]);
	k.box(1.3, 1.9, 0.02, '#5a4a40', [W.x, 0.1, W.z + 0.31]);
	const mkDoor = (s: number) => { const g = new THREE.Group(); g.position.set(W.x + s * 0.7, 1.05, W.z + 0.31); const d = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.0, 0.04), toon('#e4d0b0')); d.position.x = -s * 0.34; d.castShadow = true; g.add(d); k.add(g); return g; };
	const doorL = mkDoor(-1), doorR = mkDoor(1);
	const shM = toon('#f28ab0'); const shorts = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.12, 0.06), shM); shorts.position.set(W.x + 0.25, 1.42, W.z + 0.42); shorts.castShadow = true; k.add(shorts);
	for (const sd of [-1, 1]) { const lg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.055), shM); lg.position.set(sd * 0.115, -0.17, 0); lg.rotation.z = sd * 0.12; lg.castShadow = true; shorts.add(lg); }
	{ const hg = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 6, 12, Math.PI), toon('#c8ccd6')); hg.position.set(0, 0.1, 0); shorts.add(hg); const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.46, 6), toon('#c8ccd6')); bar.rotation.z = Math.PI / 2; bar.position.y = 0.06; shorts.add(bar); }
	{ const str = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.1, 0.01), toon('#ffffff')); str.position.set(0.04, -0.08, 0.035); shorts.add(str); }
	// штанга между открытыми дверцами — на ней висят шорты
	k.mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.42, 8), M('#c8ccd6'), [W.x, 1.585, W.z + 0.42], [0, 0, Math.PI / 2]);
	for (let i = 0; i < 4; i++) k.box(0.3, 0.7, 0.04, ['#4a6a9a', '#8a8a90', '#c8584a', '#5a8a5a'][i], [W.x - 0.45 + i * 0.12, 0.9, W.z + 0.05]);
	// кровать
	const B = ROOM.bed; k.box(1.2, 0.45, 2.1, '#7a5a3a', [B.x, 0, B.z]); k.box(1.1, 0.18, 2.0, '#f4f0e8', [B.x, 0.45, B.z]); k.box(1.1, 0.06, 1.3, '#5a8ac8', [B.x, 0.63, B.z + 0.3]); k.box(0.7, 0.14, 0.4, '#ffffff', [B.x, 0.63, B.z - 0.75]); k.box(1.2, 0.9, 0.08, '#7a5a3a', [B.x, 0, B.z - 1.05]);
	// стиральная машина с иллюминатором
	const Wm = ROOM.washer; k.box(0.7, 0.9, 0.65, '#f4f4f0', [Wm.x, 0, Wm.z]);
	const port = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), toon('#7ab8e8')); port.position.set(Wm.x + 0.36, 0.45, Wm.z); port.rotation.y = PI / 2; k.add(port);
	const lamp = new THREE.PointLight('#ffe0b0', 6, 9, 1.4); lamp.position.set(0.5, 2.8, 0); k.add(lamp);
	(k.loc as any).room = {doorL, doorR, shorts, sun} as RoomParts;
});
export const roomParts = (L: any) => L.room as RoomParts;
