// Город (реальный, не «в голове»). Локальные координаты от [2600,0,0]: дорога вдоль X (z −4..4), автобусная полоса z = +1.6 (едет в +X),
// северная сторона (фасады смотрят в +Z) — места действия; южная — фоновые дома.
// Зоны по X: дом героя и забор соседа (−44..−22) · зоомагазин (−18) · остановка №9 (−6) · магазин (6) · парикмахерская (17) ·
// парк с шахматами (28) · школа со статуей (44) · больница (60) · автовокзал (72) · депо (86).
import * as THREE from 'three';
import {defineLocation, tiledPlane, signTex, decalPlane, Batch, toon, canvas, tex, rng, inkLine, dryBrush, shade, paintedWall} from '../../kit/location';
import {asphalt, pavers} from '../../engine/sets/paint';
import {tenement, cityMats} from '../../engine/sets/city';
import {labelTex} from '../props2';
import {makeBus} from './mind';
import {makeBowl, makeFish, setFish, updateBowl, FishRig, glassMat} from '../props';

const PI = Math.PI;
export const T_BUS_Z = 1.6;
export const T_HOME: [number, number] = [-36, -7.4];      // крыльцо дома героя
export const T_FENCE = {x0: -30, x1: -22, z: -5.0};        // забор соседа (вдоль X)
export const T_PET: [number, number] = [-17, -7.5];
export const T_STOP: [number, number] = [-6, -4.8];       // остановка №9 (стоят на тротуаре)
export const T_SHOP: [number, number] = [6, -9.5];        // прилавок с кассой внутри магазина
export const T_BARBER: [number, number] = [17, -9.6];     // кресло парикмахера
export const T_CHESS: [number, number] = [28, -8.5];      // шахматный столик
export const T_STATUE: [number, number] = [44, -6.6];
export const T_POTHOLE: [number, number] = [44, 2.2];
export const T_HOSP: [number, number] = [60, -7.5];
export const T_MACHINE: [number, number] = [72, -7.6];    // билетный автомат
export const T_DEPOT: [number, number] = [88, -10];
type TownRig = {bus: THREE.Group; barberPole: THREE.Object3D; pet: {fish: FishRig[]; bowls: THREE.Group[]}; sock: THREE.Object3D; statueHead: THREE.Object3D; pothole: THREE.Object3D; patch: THREE.Object3D; lamps: THREE.MeshBasicMaterial[]; winGlow: THREE.MeshBasicMaterial; clockHands: THREE.Object3D[]; register: THREE.Object3D; machineScreen: THREE.MeshBasicMaterial};
let RIG: TownRig | null = null;

function picket(b: Batch, x0: number, x1: number, z: number, col = '#f4f0e6') {
	for (let x = x0; x <= x1; x += 0.16) { b.box(col, x, 0.5, z, 0.09, 1.0, 0.03); b.box(col, x, 1.02, z, 0.064, 0.064, 0.03, 0, 0, PI / 4); }
	for (const y of [0.3, 0.8]) b.box(shade(col, -0.1), (x0 + x1) / 2, y, z - 0.03, x1 - x0, 0.08, 0.03);
}
/** комната-витрина: 3 стены + крыша + фасад с большим проёмом; вывеска над проёмом */
export function shopRoom(k: any, b: Batch, cx: number, w: number, z0: number, depth: number, o: {wall: string; floor?: string; sign: string; signBg?: string; signFg?: string; awn?: string; h?: number}) {
	const h = o.h ?? 3.4; const zb = z0 - depth;
	const wm = toon('#ffffff', {map: paintedWall(cx | 0, w, h, {base: o.wall, plinth: shade(o.wall, -0.3), plinthH: 0.5})});
	const sh = (m: THREE.Mesh) => { m.castShadow = false; return m; };
	sh(k.mesh(new THREE.PlaneGeometry(w, h), wm, [cx, h / 2, zb], [0, 0, 0], false));
	for (const s of [-1, 1]) sh(k.mesh(new THREE.PlaneGeometry(depth, h), wm, [cx + s * w / 2, h / 2, z0 - depth / 2], [0, -s * PI / 2, 0], false));
	sh(k.mesh(new THREE.PlaneGeometry(w, depth), toon('#f4f0e6'), [cx, h, z0 - depth / 2], [PI / 2, 0, 0], false));
	sh(k.mesh(tiledPlane(w, depth, 0.6), toon(o.floor ?? '#d8d0c0'), [cx, 0.005, z0 - depth / 2], [-PI / 2, 0, 0], false));
	// фасад: столбы, перемычка, цоколь витрины, тёмная рама
	const fc = shade(o.wall, -0.15);
	b.box(fc, cx - w / 2 + 0.25, h / 2, z0, 0.5, h, 0.3); b.box(fc, cx + w / 2 - 0.25, h / 2, z0, 0.5, h, 0.3);
	b.box(fc, cx, h - 0.45, z0, w, 0.9, 0.3); b.box('#2a2230', cx, 2.5, z0 + 0.05, w - 1, 0.06, 0.12);
	const sg = decalPlane(signTex(o.sign, w - 1.4, 0.6, {bg: o.signBg ?? '#2c6f9a', fg: o.signFg ?? '#fff6e0', seed: cx | 0}), w - 1.4, 0.6); sg.position.set(cx, h - 0.45, z0 + 0.16); k.add(sg);
	if (o.awn) for (let i = 0; i < 8; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry((w - 1) / 8, 0.04, 1.1), toon(i % 2 ? o.awn : '#f4f0e6')); st.position.set(cx - (w - 1) / 2 + (i + 0.5) * (w - 1) / 8, 2.7, z0 + 0.6); st.rotation.x = 0.35; st.castShadow = true; k.add(st); }
	// мягкое внутреннее освещение
	const l = new THREE.Mesh(new THREE.BoxGeometry(w * 0.6, 0.04, 0.3), new THREE.MeshBasicMaterial({color: '#fff6dc'})); l.position.set(cx, h - 0.03, z0 - depth / 2); k.add(l);
}
/** статуя основателя школы: постамент, фигура с книгой, поднятая рука */
export function statue(k: any, x: number, z: number, s = 1) {
	const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); k.add(g);
	const st = toon('#b8b4a8'), st2 = toon('#a8a498');
	const add = (geo: THREE.BufferGeometry, m: THREE.Material, p: number[], r: number[] = [0, 0, 0]) => { const me = new THREE.Mesh(geo, m); me.position.set(p[0], p[1], p[2]); me.rotation.set(r[0], r[1], r[2]); me.castShadow = true; me.receiveShadow = true; g.add(me); return me; };
	add(new THREE.BoxGeometry(1.4, 0.3, 1.4), st2, [0, 0.15, 0]); add(new THREE.BoxGeometry(1.1, 1.3, 1.1), st, [0, 0.95, 0]); add(new THREE.BoxGeometry(1.25, 0.15, 1.25), st2, [0, 1.65, 0]);
	const pl = decalPlane(signTex('FOUNDER · 1904', 0.8, 0.22, {bg: '#8a6a3a', fg: '#f4e0a0'}), 0.8, 0.22); pl.position.set(0, 1.0, 0.56); g.add(pl);
	add(new THREE.CylinderGeometry(0.32, 0.42, 1.3, 14), st, [0, 2.4, 0]);           // сюртук
	add(new THREE.CylinderGeometry(0.2, 0.3, 0.5, 14), st, [0, 3.2, 0]);
	const head = add(new THREE.SphereGeometry(0.24, 18, 14), st, [0, 3.65, 0]);
	add(new THREE.CylinderGeometry(0.08, 0.07, 0.75, 8), st, [0.32, 3.55, 0.05], [0, 0, -0.5]);   // поднятая рука
	add(new THREE.SphereGeometry(0.08, 8, 6), st, [0.52, 3.92, 0.06]);
	add(new THREE.CylinderGeometry(0.08, 0.07, 0.6, 8), st, [-0.3, 2.85, 0.15], [0.5, 0, 0.3]);
	add(new THREE.BoxGeometry(0.3, 0.06, 0.22), st2, [-0.38, 2.6, 0.35], [0.6, 0, 0.2]);            // книга
	add(new THREE.BoxGeometry(0.2, 0.05, 0.36), st2, [0, 3.83, 0.04]);                             // шапочка выпускника
	add(new THREE.BoxGeometry(0.42, 0.03, 0.42), st2, [0, 3.88, 0.04], [0, PI / 4, 0]);
	// голубь на плече
	const p = add(new THREE.SphereGeometry(0.07, 10, 8), toon('#8a8aa0'), [-0.22, 3.42, 0]); p.scale.set(1.4, 1, 1);
	return {g, head};
}
/** фонтан: чаша, вторая чаша, струи */
export function fountain(k: any, x: number, z: number) {
	const g = new THREE.Group(); g.position.set(x, 0, z); k.add(g);
	const st = toon('#c8c0b0'); const wm = glassMat({tint: '#6ac0e8', base: 0.55, fres: 0.3, inkT: 0.95});
	const ring = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.22, 8, 40), st); ring.rotation.x = PI / 2; ring.position.y = 0.45; ring.castShadow = true; g.add(ring);
	const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.05, 0.45, 40, 1, true), st); basin.position.y = 0.22; g.add(basin);
	const water = new THREE.Mesh(new THREE.CircleGeometry(1.95, 40), wm); water.rotation.x = -PI / 2; water.position.y = 0.38; water.layers.set(1); g.add(water);
	const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.4, 14), st); col.position.y = 0.9; col.castShadow = true; g.add(col);
	const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.3, 0.3, 24), st); bowl.position.y = 1.65; bowl.castShadow = true; g.add(bowl);
	for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; const j = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.05, 0.9, 6), wm); j.position.set(Math.cos(a) * 0.95, 1.4, Math.sin(a) * 0.95); j.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); j.layers.set(1); g.add(j); }
	const top = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.8, 6), wm); top.position.y = 2.2; top.layers.set(1); g.add(top);
	return g;
}
/** башня с часами (больница): циферблат и стрелки */
export function clockFace(k: any, x: number, y: number, z: number, r = 0.8) {
	const [c, x2] = canvas(256, 256); x2.fillStyle = '#fbf6ea'; x2.beginPath(); x2.arc(128, 128, 124, 0, 7); x2.fill(); x2.strokeStyle = '#2a1f2e'; x2.lineWidth = 8; x2.stroke();
	for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; x2.lineWidth = i % 3 ? 4 : 9; x2.beginPath(); x2.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); x2.lineTo(128 + Math.sin(a) * 116, 128 - Math.cos(a) * 116); x2.stroke(); }
	const f = decalPlane(tex(c, {repeat: false}), r * 2, r * 2); f.position.set(x, y, z); k.add(f);
	const hands: THREE.Object3D[] = [];
	for (const [L, w] of [[0.55, 0.07], [0.8, 0.045]]) { const pv = new THREE.Group(); pv.position.set(x, y, z + 0.03); const hnd = new THREE.Mesh(new THREE.BoxGeometry(w * r, L * r, 0.02), toon('#2a1f2e')); hnd.position.y = L * r / 2; pv.add(hnd); k.add(pv); hands.push(pv); }
	return hands;
}
/** пекарня с вывеской-булкой (используется и в городе-в-голове) */
export function bakery(k: any, b: Batch, cx: number, z0: number) {
	shopRoom(k, b, cx, 8, z0, 4, {wall: '#f0c8a0', sign: 'BAKERY', signBg: '#c86a2a', awn: '#c86a2a'});
	for (let i = 0; i < 3; i++) b.box('#8a5a3a', cx - 2 + i * 2, 0.5, z0 - 1.2, 1.6, 1.0, 0.6);
	for (let i = 0; i < 24; i++) b.cyl(['#d8904a', '#c87a3a', '#e8b070'][i % 3], cx - 2.7 + (i % 8) * 0.24 + Math.floor(i / 8) * 1.9, 1.06, z0 - 1.2 + ((i * 7) % 3 - 1) * 0.15, 0.09, 0.1, 0.1, 10);
	const bun = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 10, 0, PI * 2, 0, PI / 1.8), toon('#e8a050')); bun.scale.set(1.3, 0.8, 0.5); bun.position.set(cx + 3.1, 3.7, z0 + 0.2); bun.castShadow = true; k.add(bun);
}

export const useTown = defineLocation('town', [2600, 0, 0], (k) => {
	k.ground('#8a9a6a');
	const b = new Batch(); const r = rng(21);
	const asph = asphalt(4, 1024, '#5e5a66'); const pav = pavers(6, 1024, '#c8bca8');
	k.mesh(tiledPlane(210, 8, 6), toon('#ffffff', {map: asph}), [20, 0, 0], [-PI / 2, 0, 0], false);
	for (const s of [-1, 1]) k.mesh(tiledPlane(210, 3.2, 3), toon('#ffffff', {map: pav}), [20, 0.12, s * 5.6], [-PI / 2, 0, 0], false);
	for (const s of [-1, 1]) b.box('#b8aa96', 20, 0.06, s * 4.05, 210, 0.12, 0.18);
	for (let x = -80; x < 120; x += 4) b.box('#efe6cc', x, 0.01, 0, 2, 0.02, 0.15);
	b.box('#efe6cc', 20, 0.01, 3.8, 210, 0.02, 0.1);
	// яма у школы (и заплатка, «заделанная 11 лет назад»)
	const pothole = new THREE.Mesh(new THREE.CircleGeometry(0.55, 14), toon('#2a2630')); pothole.rotation.x = -PI / 2; pothole.position.set(T_POTHOLE[0], 0.012, T_POTHOLE[1]); pothole.scale.set(1.3, 0.8, 1); k.add(pothole);
	const patch = new THREE.Mesh(new THREE.CircleGeometry(0.7, 14), toon('#4a4652')); patch.rotation.x = -PI / 2; patch.position.set(T_POTHOLE[0], 0.011, T_POTHOLE[1]); patch.scale.set(1.3, 0.8, 1); k.add(patch);
	// --- дом героя (трёхэтажный, подъезд №12), соседний дом с двором и забором ---
	tenement(b, r, -36, -11.5, 10, 8, 2, 3, {shop: false, detail: 2});
	b.box('#6a4a3a', T_HOME[0], 1.1, T_HOME[1] - 0.05, 1.2, 2.2, 0.1); b.box('#c8c0b0', T_HOME[0], 0.1, T_HOME[1] + 0.5, 2.0, 0.2, 1.0);
	{ const n = decalPlane(signTex('12', 0.4, 0.3, {bg: '#2c6f9a'}), 0.4, 0.3); n.position.set(T_HOME[0], 2.5, T_HOME[1] + 0.02); k.add(n); }
	b.box('#e8d8c0', -26, 1.8, -9.5, 7, 3.6, 5);   // соседский домик
	for (let i = 0; i < 6; i++) b.box('#c84a3a', -26, 3.75 + i * 0.25, -9.5 + (i - 2.5) * 0.0, 7.4 - i * 1.1, 0.25, 5.4 - i * 0.8);
	for (const dx of [-2, 2]) { b.box('#5a7ab0', -26 + dx, 1.8, -6.98, 1.0, 1.1, 0.05); b.box('#f4f0e6', -26 + dx, 1.8, -6.95, 1.1, 0.06, 0.06); }
	b.box('#5a8a4a', -26, 0.01, -6, 8, 0.02, 1.8);
	picket(b, T_FENCE.x0, T_FENCE.x1, T_FENCE.z);
	for (let i = 0; i < 5; i++) k.prop('furn_plant1', 0.5, -29 + i * 1.6, -6.2, i, {toon: {tint: '#80c060'}});
	// --- зоомагазин с аквариумами в витрине ---
	shopRoom(k, b, T_PET[0], 8, -7.5, 4.5, {wall: '#a8d8c8', sign: 'PET SHOP', signBg: '#2a8a7a', awn: '#2a8a7a'});
	const petFish: FishRig[] = [], petBowls: THREE.Group[] = [];
	for (let i = 0; i < 6; i++) { const bw = makeBowl(); bw.position.set(T_PET[0] - 2.5 + i, 0.92, -8.1); bw.scale.setScalar(1.4); k.add(bw); const f = makeFish(); bw.add(f.g); petFish.push(f); petBowls.push(bw); }
	b.box('#8a6a4a', T_PET[0], 0.45, -8.1, 6.5, 0.9, 0.7);
	for (let i = 0; i < 3; i++) { b.box('#2a3a5a', T_PET[0] - 2.4 + i * 2.4, 1.5, -11.6, 2.0, 1.4, 0.6); b.box('#5ab0d8', T_PET[0] - 2.4 + i * 2.4, 1.5, -11.28, 1.9, 1.3, 0.02); }
	{ const fs = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 10), toon('#ff8a2a')); fs.scale.set(1.5, 0.9, 0.3); fs.position.set(T_PET[0] + 3.2, 3.6, -7.2); k.add(fs); }
	// --- остановка №9: павильон, скамья, расписание, знак ---
	{ const [sx, sz] = T_STOP; b.box('#3a3a48', sx - 1.4, 1.2, sz - 0.6, 0.08, 2.4, 0.08); b.box('#3a3a48', sx + 1.4, 1.2, sz - 0.6, 0.08, 2.4, 0.08); b.box('#3a3a48', sx - 1.4, 1.2, sz - 1.4, 0.08, 2.4, 0.08); b.box('#3a3a48', sx + 1.4, 1.2, sz - 1.4, 0.08, 2.4, 0.08);
		b.box('#e2a52c', sx, 2.45, sz - 1.0, 3.2, 0.12, 1.3); b.box('#8a8a96', sx, 0.45, sz - 1.25, 2.4, 0.06, 0.4);
		const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.0), glassMat({tint: '#d8f0ff', base: 0.08, fres: 0.4})); glass.position.set(sx, 1.25, sz - 1.45); glass.layers.set(1); k.add(glass);
		const tt = decalPlane(labelTex(['ROUTE 9', '7:02  7:12  7:22', '7:32  7:42  7:52', '8:02  8:12  8:22'], {bg: '#fbf6ea', w: 384, h: 512, font: 46}), 0.6, 0.8); tt.position.set(sx + 1.2, 1.5, sz - 1.43); k.add(tt);
		b.box('#3a3a48', sx - 2.2, 1.4, sz, 0.06, 2.8, 0.06);
		const s9 = decalPlane(signTex('9', 0.5, 0.5, {bg: '#e2a52c', fg: '#2a1f2e'}), 0.5, 0.5); s9.position.set(sx - 2.2, 2.75, sz + 0.04); k.add(s9); }
	// --- магазинчик: прилавок, касса, полки с товаром, кассир ---
	shopRoom(k, b, 6, 9, -7.5, 5, {wall: '#f2d070', sign: 'CORNER SHOP', signBg: '#c8302a', awn: '#c8302a'});
	b.box('#8a5a3a', T_SHOP[0], 0.5, T_SHOP[1], 2.6, 1.0, 0.7); b.box('#5a5a66', T_SHOP[0], 1.02, T_SHOP[1], 2.65, 0.04, 0.75);
	for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) { const x = 3 + i * 2; b.box('#e8e0d0', x, 0.3 + row * 0.55, -11.8, 1.6, 0.04, 0.5);
		for (let j = 0; j < 8; j++) b.box(['#d8423a', '#2f6fd0', '#f2c040', '#6ab86a', '#f4f0e8', '#c070c0'][(i * 3 + j + row) % 6], x - 0.7 + j * 0.19, 0.42 + row * 0.55, -11.8, 0.14, 0.22, 0.14); }
	const register = new THREE.Group(); register.position.set(T_SHOP[0] + 0.6, 1.04, T_SHOP[1]); k.add(register);
	{ const rb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.36), toon('#3a3a48')); rb.position.y = 0.09; register.add(rb); const sc = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.03), toon('#2a2230')); sc.position.set(0, 0.3, -0.05); sc.rotation.x = -0.3; register.add(sc);
		const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.8, 4), toon('#1e1a22')); cord.rotation.z = PI / 2; cord.position.set(0.55, 0.02, -0.1); register.add(cord); register.userData.cord = cord; }
	for (let i = 0; i < 6; i++) b.box(['#d8423a', '#f2c040', '#6ab86a', '#f4f0e8', '#2f6fd0', '#e86a5a'][i], T_SHOP[0] - 0.9 + i * 0.13, 1.1, T_SHOP[1] + 0.1, 0.11, 0.12 + (i % 3) * 0.05, 0.1);
	// --- парикмахерская: кресло, зеркало, вращающийся столб ---
	shopRoom(k, b, 17, 7, -7.5, 4.5, {wall: '#e8e0f0', sign: 'BARBEARIA LISBOA', signBg: '#1e2a5a', signFg: '#f4d870'});
	b.box('#c8302a', T_BARBER[0], 0.3, T_BARBER[1], 0.6, 0.6, 0.6); b.box('#c8302a', T_BARBER[0], 0.85, T_BARBER[1] - 0.3, 0.6, 0.6, 0.1); b.cyl('#c8ccd6', T_BARBER[0], 0.15, T_BARBER[1], 0.25, 0.3, 0.3, 14);
	b.box('#d8b048', T_BARBER[0], 1.6, -11.9, 1.4, 1.1, 0.06); { const mm = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.0), new THREE.MeshBasicMaterial({color: '#b8d0e8'})); mm.position.set(T_BARBER[0], 1.6, -11.86); k.add(mm); }
	const pf = decalPlane(signTex('PORTUGAL', 0.9, 0.3, {bg: '#2a8a3a', fg: '#f8d030'}), 0.9, 0.3); pf.position.set(19.5, 2.2, -11.95); k.add(pf);
	const barberPole = new THREE.Group(); barberPole.position.set(20.9, 1.4, -7.2); k.add(barberPole);
	{ const [c, x] = canvas(128, 256); x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 256); for (let i = -4; i < 8; i++) { x.fillStyle = i % 2 ? '#d8302a' : '#2f4f8f'; x.beginPath(); x.moveTo(0, i * 48); x.lineTo(128, i * 48 + 60); x.lineTo(128, i * 48 + 84); x.lineTo(0, i * 48 + 24); x.fill(); }
		const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.9, 16), toon('#ffffff', {map: tex(c)})); barberPole.add(p); for (const s of [-1, 1]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), toon('#c8ccd6', {spec: 0.9})); cap.position.y = s * 0.48; barberPole.add(cap); } }
	// --- парк: деревья, скамьи, шахматный столик, урны ---
	b.box('#6a9a4a', 28, 0.02, -10, 14, 0.04, 9);
	for (let i = 0; i < 6; i++) k.prop('trees', 5 + (i % 3), 22 + i * 2.4, -12 + (i % 2) * 2.5, i, {node: 'NormalTree_' + ((i % 5) + 1), toon: {sat: 0.7, tint: '#c9e0a0'}, ink: false});
	{ const [cx, cz] = T_CHESS; b.cyl('#c8c0b0', cx, 0.4, cz, 0.12, 0.2, 0.8, 12); b.box('#c8c0b0', cx, 0.82, cz, 0.8, 0.06, 0.8);
		const [c, x] = canvas(256, 256); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#3a2a20' : '#f0e0c0'; x.fillRect(i * 32, j * 32, 32, 32); }
		const bd = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), toon('#ffffff', {map: tex(c, {repeat: false})})); bd.rotation.x = -PI / 2; bd.position.set(cx, 0.856, cz); k.add(bd);
		for (let i = 0; i < 20; i++) { const w = i < 10; const px = cx - 0.26 + ((i * 3) % 8) * 0.075, pz = cz + (w ? 0.2 : -0.2) + ((i % 2) * 0.075) * (w ? 1 : -1);
			b.cyl(w ? '#f4f0e6' : '#2a2230', px, 0.9, pz, 0.018, 0.026, 0.07 + (i % 5 === 0 ? 0.05 : 0), 8); }
		for (const s of [-1, 1]) { b.cyl('#c8c0b0', cx, 0.22, cz + s * 0.75, 0.2, 0.22, 0.44, 12); } }
	k.prop('bench', 0.85, 31, -6.6, PI); k.prop('bench', 0.85, 25, -6.6, PI); k.prop('trash', 0.9, 33, -6.4, 0);
	// --- школа: большое здание, ступени, вывеска, статуя ---
	tenement(b, r, 44, -13, 16, 8, 2, 1, {shop: false, detail: 1});
	b.box('#c8c0b0', 44, 0.15, -8.6, 6, 0.3, 1.2); b.box('#c8c0b0', 44, 0.4, -8.9, 6, 0.2, 0.8);
	b.box('#5a3a2a', 44, 1.3, -8.97, 2.4, 2.4, 0.06);
	{ const sg = decalPlane(signTex('MIND CITY SCHOOL', 6, 0.7, {bg: '#2f4f8f', fg: '#fff6e0'}), 6, 0.7); sg.position.set(44, 3.3, -8.95); k.add(sg); }
	const S = statue(k, T_STATUE[0], T_STATUE[1]);
	const sock = new THREE.Group(); { const [c, x] = canvas(128, 128); x.fillStyle = '#f2f0e8'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 6; i++) { x.fillStyle = ['#d8423a', '#2f6fd0', '#f2c040'][i % 3]; x.fillRect(0, i * 22, 128, 10); }
		const m = toon('#ffffff', {map: tex(c, {repeat: false})}); const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.35, 14), m); c1.position.y = 0.17; sock.add(c1); const c2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.25, 6, 10), m); c2.rotation.z = PI / 2.6; c2.position.set(0.2, 0.36, 0); sock.add(c2); }
	sock.position.set(T_STATUE[0], 3.86, T_STATUE[1] + 0.04); sock.visible = false; k.add(sock);
	// --- больница: фасад с крестом, часы (на 5 минут отстают) ---
	tenement(b, r, 60, -12.5, 12, 8, 3, 4, {shop: false, detail: 1});
	b.box('#f4f6f8', 60, 1.4, -8.4, 4, 2.8, 0.3); { const sg = decalPlane(signTex('HOSPITAL', 3.6, 0.6, {bg: '#f4f6f8', fg: '#d8302a'}), 3.6, 0.6); sg.position.set(60, 3.3, -8.4); k.add(sg); }
	b.box('#d8302a', 63, 3.3, -8.35, 0.6, 0.18, 0.05); b.box('#d8302a', 63, 3.3, -8.35, 0.18, 0.6, 0.05);
	const clockHands = clockFace(k, 60, 6.6, -8.35, 0.9);
	for (let i = 0; i < 3; i++) b.box('#5a8ab0', 58.6 + i * 1.4, 1.1, -8.2, 1.1, 2.2, 0.05);
	// --- автовокзал: навес, автомат, скамьи, табло ---
	b.box('#c8c0b0', 72, 0.1, -8, 12, 0.2, 4); for (let i = 0; i < 4; i++) b.box('#5a5a66', 67 + i * 3.3, 1.6, -6.6, 0.15, 3.2, 0.15); b.box('#e2a52c', 72, 3.25, -7.8, 12.4, 0.15, 4.2);
	tenement(b, r, 72, -13, 12, 6, 1, 6, {shop: false, detail: 1});
	{ const sg = decalPlane(signTex('BUS STATION', 5, 0.7, {bg: '#1e2a5a', fg: '#ffd36a'}), 5, 0.7); sg.position.set(72, 3.0, -9.9); k.add(sg); }
	const mscr = new THREE.MeshBasicMaterial({color: '#5ab0e8'});
	{ const [mx, mz] = T_MACHINE; b.box('#d8302a', mx, 0.85, mz, 0.8, 1.7, 0.5); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.35), mscr); s.position.set(mx, 1.3, mz + 0.26); k.add(s);
		const lb = decalPlane(signTex('TICKETS', 0.7, 0.18, {bg: '#d8302a'}), 0.7, 0.18); lb.position.set(mx, 1.6, mz + 0.26); k.add(lb); b.box('#2a2230', mx, 0.9, mz + 0.26, 0.3, 0.05, 0.02);
		for (const dx of [-3, 3]) k.prop('bench', 0.85, mx + dx, mz - 0.4, 0); }
	// --- депо: ангар с воротами ---
	b.box('#7a6a5a', T_DEPOT[0], 3, T_DEPOT[1] - 2, 14, 6, 10); b.box('#5a4a3a', T_DEPOT[0], 2.4, T_DEPOT[1] + 3.02, 6, 4.8, 0.1);
	{ const sg = decalPlane(signTex('DEPOT 3', 4, 0.7, {bg: '#3a3442', fg: '#e2a52c'}), 4, 0.7); sg.position.set(T_DEPOT[0], 5.3, T_DEPOT[1] + 3.06); k.add(sg); }
	// южная сторона: фоновые дома с витринами
	{ let x = -70; let i = 0; while (x < 110) { const w = 7 + r() * 5; tenement(b, r, x + w / 2, 11.5, w, 8, 2 + Math.floor(r() * 3), i++ + 5, {shop: true, detail: 2}); x += w + 0.4; } }
	// фонари с лампами (светятся ночью), деревья, гидранты, голуби, урны, машины
	const lamps: THREE.MeshBasicMaterial[] = [];
	for (let x = -70; x < 110; x += 12) for (const s of [-1, 1]) { k.prop('streetLight', 5, x + (s > 0 ? 6 : 0), s * 4.6, s > 0 ? PI : 0);
		const lm = new THREE.MeshBasicMaterial({color: '#fff2c0'}); lamps.push(lm); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), lm); bulb.position.set(x + (s > 0 ? 6 : 0), 4.75, s * 3.6); k.add(bulb); }
	for (let i = 0; i < 16; i++) k.prop('pigeon', 0.28, -60 + r() * 160, (r() < 0.5 ? -1 : 1) * (4.7 + r() * 1.5), r() * 6);
	for (const x of [-40, -12, 12, 38, 66]) k.prop('hydrant', 0.7, x, -4.5, 0);
	for (const x of [-30, 0, 30, 56]) k.prop('trash', 0.9, x, 4.6, PI);
	k.prop('car', 1.4, 20, -2.2, PI / 2); k.prop('car', 1.4, -20, 2.3, -PI / 2, {toon: {tint: '#d88a8a'}}); k.prop('car', 1.4, 52, -2.2, PI / 2, {toon: {tint: '#8ad8a8'}});
	k.horizon({keep: [[-90, -25, 120, 25]], seed: 12});
	k.add(b.build(cityMats().mats, {cast: true}));
	const bus = makeBus(); bus.position.set(-20, 0, T_BUS_Z); k.add(bus);
	RIG = {bus, barberPole, pet: {fish: petFish, bowls: petBowls}, sock, statueHead: S.head, pothole, patch, lamps, winGlow: new THREE.MeshBasicMaterial(), clockHands, register, machineScreen: mscr};
	k.loc.tick = (T) => townState(T, {});
});

/** busX — автобус (локально по X; NaN — спрятать), busYaw; sock — носок на статуе; pothole: 'hole' | 'patch'; night; clock — минуты; unplug 0..1 */
export function townState(T: number, o: {busX?: number; busYaw?: number; busZ?: number; sock?: boolean; pothole?: 'hole' | 'patch'; night?: boolean; clock?: number; unplug?: number; busDust?: boolean} = {}) {
	const R = RIG; if (!R) return;
	const bx = o.busX ?? NaN; R.bus.visible = !isNaN(bx); if (R.bus.visible) { R.bus.position.set(bx, 0, o.busZ ?? T_BUS_Z); R.bus.rotation.y = o.busYaw ?? 0; }
	R.barberPole.rotation.y = T * 2.5;
	R.pet.fish.forEach((f, i) => setFish(f, T + i * 1.3, 'swim', 1)); R.pet.bowls.forEach((b) => updateBowl(b, T));
	R.sock.visible = !!o.sock;
	const ph = o.pothole ?? 'patch'; R.pothole.visible = ph === 'hole'; R.patch.visible = ph === 'patch';
	R.lamps.forEach((m) => m.color.set(o.night ? '#ffe9a0' : '#d8d4c8'));
	for (const m of cityMats().emissive) m.emissiveIntensity = o.night ? 0.9 : 0;
	const min = o.clock ?? 595 + T * 0.02; R.clockHands[0].rotation.z = -(min / 720) * PI * 2; R.clockHands[1].rotation.z = -(min / 60) * PI * 2;
	const cord = R.register.userData.cord as THREE.Object3D; cord.position.x = 0.55 + (o.unplug ?? 0) * 0.6;
	R.machineScreen.color.set(Math.floor(T * 2) % 2 ? '#5ab0e8' : '#8ad0f8');
}
export const townRig = () => RIG;
void dryBrush; void inkLine;
