// Город на спине (утро/день): парк с кольцевой дорожкой, крутой холм с дорогой (меловая линия, куры, Kevin наверх),
// ржавая дверь с бегущим человечком у подножия холма, водонапорная башня, школа (стоянка, столовая, футбольное поле),
// пингвин-мороженщик на обочине, двор с баскетбольным кольцом, постамент памятника в парке.
import * as THREE from 'three';
import {defineLocation, tiledPlane, canvas, tex, rng, shade, inkLine, dryBrush, stain, toon, Batch, decalPlane, signTex} from '../../kit/location';
import {makePenguinTruck} from '../props';
import {mountainRing} from './bay';
import {V} from '../../engine/core';

const M = (c: string, o: any = {}) => toon(c, {rim: 0.22, ...o});
const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** холм: дорога по оси x=0 поднимается в +Z от z=40 до z=150 на 22 м */
export const HILL = {z0: 48, z1: 140, h: 30};
export const hillY = (x: number, z: number) => HILL.h * ss(HILL.z0, HILL.z1, z) * (1 - ss(40, 90, Math.abs(x)));
export const DOOR = V(-9, 0, 36);              // ржавая дверь у подножия (смотрит в -Z)
export const PARK = V(-55, 0, -20);            // центр парка, кольцевая дорожка R=28
export const PARK_R = 28;
export const WTOWER = V(48, 0, -30); export const WT_H = 30;
export const SCHOOL = V(-120, 0, -90);         // корпус школы; стоянка восточнее, поле западнее
export const LOT = V(-92, 0, -90);
export const FIELD = V(-175, 0, -90);
export const PENGUIN = V(5.2, 0, -40);
export const HOOP = V(30, 0, 10);              // двор с кольцом
export const CHALK_Z = 118;                     // меловая линия поперёк дороги
export const parkPt = (a: number) => V(PARK.x + Math.cos(a) * PARK_R, 0, PARK.z + Math.sin(a) * PARK_R);

function grass(seed: number) {
	const S = 1024; const [c, x] = canvas(S, S); const r = rng(seed);
	x.fillStyle = '#8cb466'; x.fillRect(0, 0, S, S);
	dryBrush(x, 0, 0, S, S, ['#9ec474', '#78a258', '#aacc80', '#6a9250'], 2400, r, {ang: Math.PI / 2, len: 40, th: 6, alpha: 0.18});
	for (let i = 0; i < 30; i++) stain(x, r() * S, r() * S, 30 + r() * 60, '#5a8a48', 0.12, r);
	for (let i = 0; i < 200; i++) { x.fillStyle = ['#f4ec9a', '#ffffff', '#f0a8c0'][i % 3]; x.beginPath(); x.arc(r() * S, r() * S, 1.5 + r() * 1.5, 0, 7); x.fill(); }
	return tex(c);
}
function asph(seed: number) {
	const S = 512; const [c, x] = canvas(S, S); const r = rng(seed);
	x.fillStyle = '#6e6a76'; x.fillRect(0, 0, S, S);
	dryBrush(x, 0, 0, S, S, ['#7c7884', '#5e5a66'], 900, r, {ang: 0, len: 40, th: 4, alpha: 0.16});
	for (let i = 0; i < 8; i++) { const u = r() * S, v = r() * S; inkLine(x, [[u, v], [u + 40 + r() * 60, v + (r() - 0.5) * 30]], 1.6, r, {col: 'rgba(30,26,36,0.4)', wob: 3}); }
	return tex(c);
}
function dirt(seed: number) {
	const S = 512; const [c, x] = canvas(S, S); const r = rng(seed);
	x.fillStyle = '#d8c09a'; x.fillRect(0, 0, S, S);
	dryBrush(x, 0, 0, S, S, ['#e4cca8', '#c8ae88'], 800, r, {ang: 0.3, len: 30, th: 4, alpha: 0.2});
	for (let i = 0; i < 200; i++) { x.fillStyle = 'rgba(120,100,80,0.3)'; x.fillRect(r() * S, r() * S, 2, 2); }
	return tex(c);
}
function doorPaint(seed: number) {
	const W = 256, H = 400; const [c, x] = canvas(W, H); const r = rng(seed);
	x.fillStyle = '#8a5a3a'; x.fillRect(0, 0, W, H);
	dryBrush(x, 0, 0, W, H, ['#a8683a', '#6a3a2a', '#c87a3a', '#5a3a30'], 700, r, {ang: Math.PI / 2, len: 60, th: 8, alpha: 0.3});
	for (let i = 0; i < 26; i++) stain(x, r() * W, r() * H, 10 + r() * 30, '#c8702a', 0.4, r);
	// бегущий человечек белой краской
	x.strokeStyle = '#f4f0e4'; x.lineWidth = 16; x.lineCap = 'round'; x.lineJoin = 'round';
	x.fillStyle = '#f4f0e4'; x.beginPath(); x.arc(150, 110, 22, 0, 7); x.fill();
	x.beginPath(); x.moveTo(140, 140); x.lineTo(118, 220); x.stroke();
	x.beginPath(); x.moveTo(118, 220); x.lineTo(150, 262); x.lineTo(132, 318); x.stroke();
	x.beginPath(); x.moveTo(118, 220); x.lineTo(84, 258); x.lineTo(58, 248); x.stroke();
	x.beginPath(); x.moveTo(136, 160); x.lineTo(176, 190); x.lineTo(196, 164); x.stroke();
	x.beginPath(); x.moveTo(136, 160); x.lineTo(98, 176); x.lineTo(84, 206); x.stroke();
	for (let i = 0; i < 5; i++) { x.globalAlpha = 0.5; x.fillRect(30 + r() * 30, 130 + i * 30, 30 + r() * 20, 6); } x.globalAlpha = 1;
	x.fillStyle = '#2a2420'; x.beginPath(); x.arc(220, 210, 10, 0, 7); x.fill();
	inkLine(x, [[3, 3], [W - 3, 3], [W - 3, H - 3], [3, H - 3], [3, 3]], 6, r);
	return tex(c, {repeat: false});
}

export type TownParts = {door: THREE.Group; doorLeaf: THREE.Group; penguin: {g: THREE.Group; body: THREE.Mesh}; chalk: THREE.Mesh; hoop: THREE.Group; statue: THREE.Group; tray: THREE.Group; tank: THREE.Mesh; caf: THREE.Vector3; splash: THREE.Group};

export const useTown = defineLocation('town', [12000, 0, 0], (k) => {
	const PI = Math.PI; const r = rng(91);
	// рельеф: плоскость с холмом
	const gt = grass(4); gt.repeat.set(60, 60);
	// r8: 2 m grid = the road's grid (both linear between the same samples), so the road strip never floats above
	// or dips under the ground on the hill's curves; under the road the ground sinks a little more
	const tg = new THREE.PlaneGeometry(700, 700, 350, 350); tg.rotateX(-PI / 2);
	const pa = tg.attributes.position as THREE.BufferAttribute;
	for (let i = 0; i < pa.count; i++) { const x = pa.getX(i); pa.setY(i, hillY(x, pa.getZ(i)) - (Math.abs(x) < 3.9 ? 0.08 : 0.03)); }
	tg.computeVertexNormals();
	k.mesh(tg, M('#ffffff', {map: gt, rim: 0}), [0, 0, 0], [0, 0, 0], false);
	// дорога по холму: полоса по рельефу
	const at = asph(5); at.repeat.set(1, 50);
	const rg = new THREE.PlaneGeometry(8, 600, 4, 300); rg.rotateX(-PI / 2);
	const ra = rg.attributes.position as THREE.BufferAttribute;
	for (let i = 0; i < ra.count; i++) ra.setY(i, hillY(ra.getX(i), ra.getZ(i)) + 0.02);
	rg.computeVertexNormals(); k.mesh(rg, M('#ffffff', {map: at, rim: 0}), [0, 0, 0], [0, 0, 0], false);
	for (let z = -290; z < 300; z += 7) k.mesh(new THREE.BoxGeometry(0.2, 0.02, 3), M('#f2e2a8', {rim: 0}), [0, hillY(0, z) + 0.04, z], [-Math.atan2(hillY(0, z + 1) - hillY(0, z - 1), 2), 0, 0], false);
	// меловая линия поперёк дороги
	const chalk = k.mesh(new THREE.PlaneGeometry(8, 0.25), new THREE.MeshBasicMaterial({color: '#fbfaf2'}), [0, hillY(0, CHALK_Z) + 0.06, CHALK_Z], [-PI / 2 - Math.atan2(hillY(0, CHALK_Z + 1) - hillY(0, CHALK_Z - 1), 2), 0, 0], false);
	// парк: кольцевая дорожка (тор-полоса), скамейки, фонари, деревья
	const dt = dirt(6); dt.repeat.set(30, 1);
	const ring = new THREE.Mesh(new THREE.RingGeometry(PARK_R - 1.3, PARK_R + 1.3, 96, 1), M('#ffffff', {map: dt, rim: 0})); ring.rotation.x = -PI / 2; ring.position.set(PARK.x, 0.02, PARK.z); ring.receiveShadow = true; k.add(ring);
	const b = new Batch();
	for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2 + 0.2; const p = parkPt(a); const o = V(Math.cos(a), 0, Math.sin(a));
		if (i % 3 === 0) k.prop('bench', 0.9, p.x + o.x * 2.6, p.z + o.z * 2.6, -a + PI / 2);
		if (i % 2 === 0) k.prop('lamp', 4.2, p.x - o.x * 2.4, p.z - o.z * 2.4, 0); }
	for (let i = 0; i < 70; i++) { const a = r() * PI * 2, d = PARK_R + 6 + r() * 26; const x = PARK.x + Math.cos(a) * d, z = PARK.z + Math.sin(a) * d; if (Math.abs(x) < 9) continue; const s = 2.4 + r() * 2.4;
		b.cyl('trunk', x, s * 0.6, z, s * 0.1, s * 0.14, s * 1.2, 6); b.add('leaf' + (i % 3), new THREE.IcosahedronGeometry(s, 1), new THREE.Matrix4().compose(V(x, s * 1.6, z), new THREE.Quaternion(), V(1, 0.85, 1))); }
	for (let i = 0; i < 14; i++) { const a = r() * PI * 2, d = r() * (PARK_R - 8); const x = PARK.x + Math.cos(a) * d, z = PARK.z + Math.sin(a) * d; const s = 2 + r() * 2; b.cyl('trunk', x, s * 0.6, z, s * 0.1, s * 0.14, s * 1.2, 6); b.add('leaf1', new THREE.IcosahedronGeometry(s, 1), new THREE.Matrix4().makeTranslation(x, s * 1.6, z)); }
	// деревья по склону холма
	for (let i = 0; i < 60; i++) { const s0 = r() < 0.5 ? -1 : 1; const x = s0 * (8 + r() * 40), z = 30 + r() * 140; const s = 2.2 + r() * 2.2; const y = hillY(x, z); b.cyl('trunk', x, y + s * 0.6, z, s * 0.1, s * 0.14, s * 1.2, 6); b.add('leaf' + (i % 3), new THREE.IcosahedronGeometry(s, 1), new THREE.Matrix4().makeTranslation(x, y + s * 1.6, z)); }
	k.add(b.build({trunk: M('#6a4a3a'), leaf0: M('#5f8a4a'), leaf1: M('#7a9a52'), leaf2: M('#4f7a48')}, {cast: true}));
	// ржавая дверь, торчащая из травы у подножия холма (бетонная рамка, наклон в склон)
	const door = new THREE.Group(); door.position.set(DOOR.x, hillY(DOOR.x, DOOR.z) - 0.25, DOOR.z); door.rotation.y = PI; k.add(door);
	const conc = M('#a8a4a0');
	const fr = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.0, 1.8), conc); fr.position.set(0, 1.4, -0.6); fr.castShadow = true; fr.receiveShadow = true; door.add(fr);
	const cap = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.3, 2.2), conc); cap.position.set(0, 2.95, -0.6); cap.castShadow = true; door.add(cap);
	const doorLeaf = new THREE.Group(); doorLeaf.position.set(-0.75, 0.15, 0.32); door.add(doorLeaf);
	{ const dm = M('#ffffff', {map: doorPaint(3)}); dm.userData.celPaint = 0; const d = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.4, 0.08), [M('#6a3a2a'), M('#6a3a2a'), M('#6a3a2a'), M('#6a3a2a'), dm, M('#6a3a2a')]); d.position.set(0.75, 1.2, 0); d.castShadow = true; doorLeaf.add(d); }
	const dark = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.4), new THREE.MeshBasicMaterial({color: '#2a1418'})); dark.position.set(0, 1.35, 0.27); door.add(dark);
	for (let i = 0; i < 18; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.5 + r() * 0.4, 4), M('#6f9a4e')); t.position.set(-1.5 + r() * 3, 0.2, 0.4 + r() * 0.5); t.rotation.z = (r() - 0.5) * 0.6; door.add(t); }
	// водонапорная башня
	const wt = new THREE.Group(); wt.position.copy(WTOWER); k.add(wt);
	for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, WT_H, 8), M('#c8ccd6')); l.position.set(sx * 3.4, WT_H / 2, sz * 3.4); l.rotation.set(sz * 0.06, 0, -sx * 0.06); l.castShadow = true; wt.add(l); }
	for (let y = 6; y < WT_H; y += 8) { const ri = new THREE.Mesh(new THREE.TorusGeometry(4.6 - y * 0.03, 0.12, 4, 4), M('#a8acb8')); ri.rotation.set(PI / 2, 0, PI / 4); ri.position.y = y; wt.add(ri); }
	const tank = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 7, 28), M('#a8c8e0')); tank.position.y = WT_H + 3.5; tank.castShadow = true; wt.add(tank);
	const tr = new THREE.Mesh(new THREE.ConeGeometry(6.4, 2.6, 28), M('#c86a5a')); tr.position.y = WT_H + 8.3; tr.castShadow = true; wt.add(tr);
	const twt = decalPlane(signTex('MERIDIAN', 7, 1.6, {bg: '#a8c8e0', fg: '#2a4a7a', seed: 3, ppm: 120}), 7, 1.6); twt.position.set(0, WT_H + 3.6, 6.02); wt.add(twt);
	const cat = new THREE.Mesh(new THREE.TorusGeometry(6.3, 0.08, 4, 40), M('#5a5a66')); cat.rotation.x = PI / 2; cat.position.y = WT_H + 1.2; wt.add(cat);
	// брызги у подножия башни (бассейн во дворе за башней: дорогой всплеск)
	const pool = new THREE.Mesh(new THREE.BoxGeometry(10, 0.3, 5), M('#5ab0d8')); pool.position.set(WTOWER.x + 16, 0.05, WTOWER.z + 4); k.add(pool);
	k.box(10.8, 0.4, 5.8, '#e8e4dc', [WTOWER.x + 16, -0.2, WTOWER.z + 4]);
	const splash = new THREE.Group(); splash.visible = false; splash.position.set(WTOWER.x + 16, 0.2, WTOWER.z + 4); k.add(splash);
	for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2; const d = new THREE.Mesh(new THREE.SphereGeometry(0.3 + (i % 2) * 0.12, 8, 6), M('#a8dcf8', {rim: 0.5})); d.position.set(Math.cos(a) * (1.6 + (i % 3) * 0.5), 0.8 + (i % 4) * 0.9, Math.sin(a) * (1.6 + (i % 3) * 0.5)); splash.add(d); }
	{ const col = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.4, 4, 12, 1, true), M('#b8e4fc', {transparent: true, opacity: 0.6, side: THREE.DoubleSide})); col.position.y = 2; splash.add(col); }
	// школа: корпус, окна, вывеска, стоянка, футбольное поле
	const sch = new THREE.Group(); sch.position.copy(SCHOOL); k.add(sch);
	const brick = M('#c87a5a');
	const blk = new THREE.Mesh(new THREE.BoxGeometry(18, 9, 46), brick); blk.position.y = 4.5; blk.castShadow = true; blk.receiveShadow = true; sch.add(blk);
	const rf = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.5, 46.6), M('#6a6470')); rf.position.y = 9.25; sch.add(rf);
	const wtex = (() => { const [c, x] = canvas(128, 128); const rr = rng(5); x.fillStyle = '#e8e0d0'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#7ab0d8'; x.fillRect(10, 10, 108, 108); x.fillStyle = 'rgba(255,255,255,0.4)'; x.fillRect(16, 16, 30, 90); inkLine(x, [[10, 10], [118, 10], [118, 118], [10, 118], [10, 10]], 4, rr); x.fillStyle = '#e8e0d0'; x.fillRect(60, 10, 8, 108); return tex(c, {repeat: false}); })();
	for (let i = 0; i < 9; i++) for (const y of [2.6, 6.4]) { const wn = decalPlane(wtex, 2.2, 2.0); wn.position.set(9.02, y, -20 + i * 5); wn.rotation.y = PI / 2; sch.add(wn); }
	const ss2 = decalPlane(signTex('MERIDIAN HIGH', 10, 1.4, {bg: '#2a4a7a', fg: '#ffe6a8', seed: 7, ppm: 140}), 10, 1.4); ss2.position.set(9.03, 8.0, 4); ss2.rotation.y = PI / 2; sch.add(ss2);
	const cafS = decalPlane(signTex('CAFETERIA', 4, 0.7, {bg: '#e8b030', fg: '#2a2230', seed: 8, ppm: 160}), 4, 0.7); cafS.position.set(9.03, 4.2, -15); cafS.rotation.y = PI / 2; sch.add(cafS);
	// открытое окно столовой (тёмный проём): отсюда выезжает поднос
	const caf = V(SCHOOL.x + 9.05, 2.2, SCHOOL.z - 15);
	const cw = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.6), new THREE.MeshBasicMaterial({color: '#3a2a2a'})); cw.position.set(9.04, 2.2, -15); cw.rotation.y = PI / 2; sch.add(cw);
	const lt = asph(9); lt.repeat.set(4, 6);
	k.mesh(new THREE.PlaneGeometry(36, 60), M('#ffffff', {map: lt, rim: 0}), [LOT.x, 0.015, LOT.z], [-PI / 2, 0, 0], false);
	for (let i = 0; i < 10; i++) k.mesh(new THREE.PlaneGeometry(0.15, 5), new THREE.MeshBasicMaterial({color: '#f4f0e4'}), [LOT.x + 6, 0.03, LOT.z - 25 + i * 3], [-PI / 2, 0, PI / 2], false);
	for (let i = 0; i < 5; i++) k.prop('car', 1.5, LOT.x + 9, LOT.z - 20 + i * 6, PI / 2, {toon: {recolor: {_defaultMat: ['#d85a4a', '#4a7ac8', '#e8c040', '#5a9a6a', '#e8e4dc'][i]}}});
	// поле: трава с полосами, разметка, ворота-«рогатки», трибуна
	const ft = (() => { const [c, x] = canvas(512, 256); const rr = rng(2); for (let i = 0; i < 10; i++) { x.fillStyle = i % 2 ? '#6aa850' : '#78b85a'; x.fillRect(i * 51.2, 0, 51.2, 256); } x.strokeStyle = '#f8f6ee'; x.lineWidth = 3; x.strokeRect(6, 6, 500, 244); for (let i = 1; i < 10; i++) { x.beginPath(); x.moveTo(i * 51.2, 6); x.lineTo(i * 51.2, 250); x.stroke(); } x.font = '900 26px Montserrat'; x.fillStyle = '#f8f6ee'; for (let i = 1; i < 10; i++) x.fillText(String((i <= 5 ? i : 10 - i) * 10), i * 51.2 - 14, 40); void rr; return tex(c, {repeat: false}); })();
	k.mesh(new THREE.PlaneGeometry(100, 50), M('#ffffff', {map: ft, rim: 0}), [FIELD.x, 0.02, FIELD.z], [-PI / 2, 0, PI / 2], false);
	for (const s of [-1, 1]) { const gp = new THREE.Group(); gp.position.set(FIELD.x, 0, FIELD.z + s * 51); k.add(gp); const y = M('#f2c33a'); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3, 8), y); p.position.y = 1.5; gp.add(p); const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 5.6, 8), y); cb.rotation.z = PI / 2; cb.position.y = 3; gp.add(cb); for (const q of [-1, 1]) { const u = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 6, 8), y); u.position.set(q * 2.8, 6, 0); gp.add(u); } }
	k.prop('stands', 6, FIELD.x - 32, FIELD.z, PI / 2);
	// пингвин-мороженщик на обочине у дороги
	const penguin = makePenguinTruck(); penguin.g.position.copy(PENGUIN); penguin.g.rotation.y = PI; k.add(penguin.g);
	// двор с баскетбольным кольцом (опускаемым) у дома
	k.box(14, 0.1, 10, '#a8a4a0', [HOOP.x, 0, HOOP.z]);
	const hoop = new THREE.Group(); hoop.position.set(HOOP.x + 5.5, 0, HOOP.z); hoop.rotation.y = -PI / 2; k.add(hoop);
	{ const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4, 8), M('#4a4a56')); pole.position.y = 2; hoop.add(pole); const arm = new THREE.Group(); arm.name = 'arm'; arm.position.y = 3.05; hoop.add(arm);
		const bb = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.05, 0.06), M('#f4f2ee')); bb.position.set(0, 0.35, 0.4); arm.add(bb); const sq = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 0.07), M('#d85a4a')); sq.position.set(0, 0.2, 0.41); arm.add(sq);
		const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.02, 6, 20), M('#e8602a')); rim.rotation.x = PI / 2; rim.position.set(0, 0, 0.7); arm.add(rim);
		const net = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.15, 0.4, 12, 1, true), M('#ffffff', {transparent: true, opacity: 0.7, wireframe: true})); net.position.set(0, -0.2, 0.7); arm.add(net); }
	const hh = k.add(new THREE.Group()); hh.position.set(HOOP.x - 2, 0, HOOP.z - 12);
	// дома вокруг (город на спине) — Batch
	const hb = new Batch();
	for (let x = -260; x < 260; x += 15) for (let z = -260; z < 280; z += 15) {
		if (Math.abs(x) < 50 && z > -150 && z < 200) continue;                          // дорога и холм
		if (Math.hypot(x - PARK.x, z - PARK.z) < PARK_R + 36) continue;
		if (x < -60 && x > -240 && z > -160 && z < -20) continue;                        // школа и поле
		if (Math.hypot(x - WTOWER.x, z - WTOWER.z) < 30) continue;
		if (r() < 0.25) continue;
		const w = 7 + r() * 4, d = 7 + r() * 4, h = 5 + Math.floor(r() * 3) * 3, y = hillY(x, z);
		hb.add('w' + Math.floor(r() * 5), new THREE.BoxGeometry(w, h, d), new THREE.Matrix4().makeTranslation(x, y + h / 2, z));
		const roof = new THREE.CylinderGeometry(0.01, w * 0.72, 2.4, 4, 1); roof.rotateY(PI / 4); roof.scale(1, 1, d / w);
		hb.add('r' + Math.floor(r() * 4), roof, new THREE.Matrix4().makeTranslation(x, y + h + 1.2, z));
		if (r() < 0.4) hb.add('leaf', new THREE.IcosahedronGeometry(2.5, 1), new THREE.Matrix4().makeTranslation(x + 7, y + 3.4, z + 6));
	}
	// дома вдоль дороги на холме (по обе стороны), чтобы холм читался как улица
	for (let z = 40; z < 200; z += 14) for (const s of [-1, 1]) { const x = s * (14 + r() * 3); const y = hillY(x, z); const h = 6 + r() * 3; hb.add('w' + Math.floor(r() * 5), new THREE.BoxGeometry(8, h, 8), new THREE.Matrix4().makeTranslation(x + s * 4, y + h / 2 - 1, z)); const roof = new THREE.CylinderGeometry(0.01, 6, 2.4, 4, 1); roof.rotateY(PI / 4); hb.add('r' + Math.floor(r() * 4), roof, new THREE.Matrix4().makeTranslation(x + s * 4, y + h + 0.2, z)); }
	k.add(hb.build({w0: M('#f0e2c8'), w1: M('#d8d8e0'), w2: M('#e8c8a8'), w3: M('#c8d8c8'), w4: M('#f4ead8'), r0: M('#b8584a'), r1: M('#5a6a8a'), r2: M('#8a5a6a'), r3: M('#6a8a6a'), leaf: M('#6f9a4e')}, {cast: true}));
	for (let z = -200; z < 260; z += 30) for (const s of [-1, 1]) k.prop('streetLight', 6, s * 5.5, z, s > 0 ? -PI / 2 : PI / 2, {y: hillY(s * 5.5, z)});
	k.add(mountainRing(1000, 240, 3, '#7d8cb0', true));
	k.add(mountainRing(760, 140, 6, '#8aa0a0'));
	// постамент памятника в парке (финал): леса, кран, статуя под брезентом
	const statue = new THREE.Group(); statue.visible = false; statue.position.set(PARK.x, 0, PARK.z); k.add(statue);
	{ const pd = new THREE.Mesh(new THREE.BoxGeometry(4, 2.2, 4), M('#d8d0c4')); pd.position.y = 1.1; pd.castShadow = true; statue.add(pd);
		const tarp = new THREE.Mesh(new THREE.ConeGeometry(1.4, 5, 10), M('#4a7ab8')); tarp.position.y = 4.7; tarp.castShadow = true; statue.add(tarp);
		const pl = decalPlane(signTex('1000 DAYS', 2.6, 0.5, {bg: '#3a3a44', fg: '#f2c33a', seed: 4}), 2.6, 0.5); pl.position.set(0, 1.4, 2.02); statue.add(pl);
		const cr = new THREE.Mesh(new THREE.BoxGeometry(0.5, 14, 0.5), M('#f2c33a')); cr.position.set(7, 7, -2); cr.castShadow = true; statue.add(cr);
		const jib = new THREE.Mesh(new THREE.BoxGeometry(10, 0.4, 0.4), M('#f2c33a')); jib.position.set(3, 14, -2); statue.add(jib);
		const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 6.5, 4), M('#2a2830')); cab.position.set(-1, 10.6, -2); statue.add(cab);
		for (let i = 0; i < 8; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 6), M(['#e85a4a', '#4a8ad8', '#f2c33a'][i % 3])); f.position.set(-3 + i * 0.9, 6 - Math.abs(i - 3.5) * 0.3, 3); f.rotation.x = 0.3; statue.add(f); } }
	(k.loc as any).town = {door, doorLeaf, penguin, chalk, hoop, statue, tray: new THREE.Group(), tank, caf, splash} as TownParts;
	void shade; void tiledPlane; void hh;
});
export const townParts = (L: any) => L.town as TownParts;
