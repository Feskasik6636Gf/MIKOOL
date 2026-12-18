// Улица героя на спине зверя (утро): асфальт по оси Z, дома по обе стороны, жёлтые домовозы,
// заправка и выезд на шоссе HWY 1 (поворот налево = в +X), западный край спины (-X) с обрывом в долину,
// дом без стены (кухня на виду), ряд лавок с вывесками на другом языке (дальний конец).
import * as THREE from 'three';
import {defineLocation, tiledPlane, canvas, tex, rng, shade, inkLine, dryBrush, stain, toon, Batch, decalPlane, signTex} from '../../kit/location';
import {makeHouse, makeTruck, makeHotdog, makeSlushie, House, Truck} from '../props';
import {mountainRing} from './bay';
import {V} from '../../engine/core';

const M = (c: string, o: any = {}) => toon(c, {rim: 0.22, ...o});
export const EDGE_X = -62;                  // западный край спины
export const GAS = V(24, 0, 150);           // центр заправки (навес)
export const SHOP_DOOR = V(36, 0, 150);     // дверь магазина заправки (выход в -X, к колонкам и улице)
export const HWY_Z = 196;                   // ось шоссе (идёт вдоль X)
export const TRUCK_V = 7;                   // м/с колонны

function asphaltTex(seed: number) {
	const S = 1024; const [c, x] = canvas(S, S); const r = rng(seed);
	x.fillStyle = '#6a6672'; x.fillRect(0, 0, S, S);
	dryBrush(x, 0, 0, S, S, ['#7a7682', '#5a5662', '#868290'], 1800, r, {ang: 0, len: 50, th: 5, alpha: 0.16});
	for (let i = 0; i < 25; i++) stain(x, r() * S, r() * S, 20 + r() * 60, '#3a3640', 0.14, r);
	for (let i = 0; i < 12; i++) { const u = r() * S, v = r() * S; inkLine(x, [[u, v], [u + 30 + r() * 80, v + (r() - 0.5) * 40]], 1.8, r, {col: 'rgba(30,26,36,0.4)', wob: 3}); }
	return tex(c);
}
function lawnTex(seed: number) {
	const S = 512; const [c, x] = canvas(S, S); const r = rng(seed);
	x.fillStyle = '#88b062'; x.fillRect(0, 0, S, S);
	dryBrush(x, 0, 0, S, S, ['#9cc070', '#76a058', '#a8c880'], 900, r, {ang: Math.PI / 2, len: 30, th: 5, alpha: 0.2});
	for (let i = 0; i < 80; i++) { x.fillStyle = ['#f4ec9a', '#ffffff'][i % 2]; x.beginPath(); x.arc(r() * S, r() * S, 1.5 + r(), 0, 7); x.fill(); }
	return tex(c);
}
/** табло цен: несколько строк */
function priceTex(lines: [string, string][]) {
	const W = 512, H = 120 + lines.length * 120; const [c, x] = canvas(W, H); const r = rng(4);
	x.fillStyle = '#1e2a3a'; x.fillRect(0, 0, W, H);
	x.fillStyle = '#e8483a'; x.fillRect(0, 0, W, 100); x.font = '900 72px Montserrat'; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('GAS', W / 2, 54);
	lines.forEach(([a, b], i) => { const y = 170 + i * 120; x.font = '800 50px Montserrat'; x.textAlign = 'left'; x.fillStyle = '#f4ecd8'; x.fillText(a, 30, y); x.textAlign = 'right'; x.fillStyle = '#ffd24a'; x.font = '900 70px Montserrat'; x.fillText(b, W - 30, y); });
	inkLine(x, [[4, 4], [W - 4, 4], [W - 4, H - 4], [4, H - 4], [4, 4]], 6, r);
	return tex(c, {repeat: false});
}
/** витрина с вывеской: бокс + декаль */
function shop(k: any, x: number, z: number, w: number, label: string, col: string, seed: number, yaw: number) {
	const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; k.add(g);
	const body = new THREE.Mesh(new THREE.BoxGeometry(w, 7, 9), M(col)); body.position.set(0, 3.5, -4.5); body.castShadow = true; body.receiveShadow = true; g.add(body);
	const sg = decalPlane(signTex(label, w * 0.8, 1.2, {bg: shade(col, -0.35), fg: '#fff4d8', seed, font: 'Montserrat', ppm: 200}), w * 0.8, 1.2); sg.position.set(0, 4.6, 0.02); g.add(sg);
	const glass = new THREE.Mesh(new THREE.BoxGeometry(w * 0.8, 2.6, 0.1), M('#7aa6c8', {spec: 0.4})); glass.position.set(0, 1.7, 0.02); g.add(glass);
	const aw = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.12, 1.6), M(['#d85a4a', '#3a8a6a', '#e8b030', '#4a6aa8'][seed % 4])); aw.position.set(0, 3.5, 0.75); aw.rotation.x = 0.25; aw.castShadow = true; g.add(aw);
	return g;
}

export type StreetParts = {
	myHouse: House; myTruck: Truck; convoy: {t: Truck; h: House}[]; kitchen: House; chalk: THREE.Vector3; dogs: THREE.Group[]; slush: THREE.Group;
};

export const useStreet = defineLocation('street', [9000, 0, 0], (k) => {
	const r = rng(41);
	// земля спины: газоны; асфальт улицы; тротуары и бордюры
	const lt = lawnTex(3); lt.repeat.set(40, 120);
	k.mesh(new THREE.PlaneGeometry(260, 900), M('#ffffff', {map: lt, rim: 0}), [EDGE_X + 130, -0.03, 0], [-Math.PI / 2, 0, 0], false);
	const at = asphaltTex(5); at.repeat.set(2, 60);
	k.mesh(tiledPlane(11, 520, 8), M('#ffffff', {map: at, rim: 0}), [0, 0.0, -70], [-Math.PI / 2, 0, 0], false);
	for (let z = -320; z < 190; z += 6) k.mesh(new THREE.BoxGeometry(0.25, 0.02, 3), M('#f2e2a8', {rim: 0}), [0, 0.02, z], [0, 0, 0], false);
	for (const s of [-1, 1]) { k.box(2.6, 0.16, 520, '#c8c0b8', [s * 6.8, 0, -70]); k.box(0.25, 0.2, 520, '#e0dad0', [s * 5.6, 0, -70]); }
	// шоссе вдоль X + съезд
	const at2 = asphaltTex(6); at2.repeat.set(80, 2);
	k.mesh(tiledPlane(900, 16, 8), M('#ffffff', {map: at2, rim: 0}), [200, 0.01, HWY_Z], [-Math.PI / 2, 0, 0], false);
	for (let x = -200; x < 600; x += 8) k.mesh(new THREE.BoxGeometry(4, 0.02, 0.25), M('#f4f0e8', {rim: 0}), [x, 0.03, HWY_Z], [0, 0, 0], false);
	for (const s of [-1, 1]) k.box(900, 0.9, 0.4, '#b8bcc8', [200, 0, HWY_Z + s * 8.6]);
	// знак HWY 1 со стрелкой налево
	const hp = new THREE.Group(); hp.position.set(-8, 0, HWY_Z - 12); k.add(hp);
	for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 6, 8), M('#8a8e9a')); p.position.set(s * 1.6, 3, 0); hp.add(p); }
	const hs = decalPlane(signTex('◀ HWY 1', 4.2, 1.4, {bg: '#2a7a4a', fg: '#ffffff', seed: 2, ppm: 160}), 4.2, 1.4); hs.position.set(0, 5.4, 0.08); hp.add(hs);
	const hb = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.6, 0.1), M('#2a7a4a')); hb.position.set(0, 5.4, 0); hp.add(hb);
	// дома по обе стороны улицы (фасад к улице)
	const cols = [['#f0dcb8', '#b8584a'], ['#c8dce8', '#5a6a8a'], ['#f2c8b8', '#8a5a6a'], ['#e0e8c8', '#6a8a5a'], ['#f4e0a0', '#a86a4a'], ['#dcd0e8', '#6a5a8a']];
	const houses: House[] = [];
	for (let i = 0; i < 16; i++) for (const s of [-1, 1]) {
		const z = -300 + i * 18 + (s > 0 ? 7 : 0); if (z > 110) continue;
		if (s < 0 && z > -40 && z < -10) continue;                 // пустой участок героя (дом уехал)
		const c = cols[(i * 2 + (s > 0 ? 1 : 0)) % cols.length];
		const h = makeHouse(100 + i * 3 + (s > 0 ? 1 : 0), {base: c[0], roof: c[1], door: ['#3a6a5a', '#8a3a3a', '#3a4a7a'][i % 3], curtain: ['#d86a5a', '#e8c060', '#7aa0d0'][i % 3], floors: 1 + (i % 3 === 0 ? 0 : 1)});
		h.g.position.set(s * 16, 0, z); h.g.rotation.y = -s * Math.PI / 2; k.add(h.g); houses.push(h);
		// заборчик, почтовый ящик, дерево
		k.box(0.1, 0.9, 12, '#f4f0e8', [s * 9.2, 0, z]);
		k.box(0.3, 0.3, 0.5, ['#3a6aa8', '#d85a4a', '#3a8a5a'][i % 3], [s * 8.6, 1.0, z + 3]);
		k.box(0.08, 1.0, 0.08, '#5a5a66', [s * 8.6, 0, z + 3]);
		if (i % 2 === 0) { const t = new THREE.Mesh(new THREE.IcosahedronGeometry(2.4 + r(), 1), M(['#6f9a4e', '#5f8a48', '#86a858'][i % 3])); t.position.set(s * 11, 4.6, z + 6.5); t.castShadow = true; k.add(t); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 3.4, 6), M('#6a4a3a')); tr.position.set(s * 11, 1.7, z + 6.5); tr.castShadow = true; k.add(tr); }
	}
	// пустой участок героя: фундамент, разметка, табличка
	k.box(9, 0.5, 8, '#9a948a', [-16, 0, -25]);
	for (let i = 0; i < 6; i++) k.box(0.4, 0.4, 0.4, '#6a5a4a', [-20 + i * 1.6, 0.5, -25 + (i % 2) * 2]);
	// столбы и фонари
	for (let z = -300; z < 120; z += 36) { k.prop('pole', 9, 8, z, -Math.PI / 2); k.prop('streetLight', 6, -7.5, z + 18, Math.PI / 2); }
	// дальние кварталы (Batch) — глубина справа
	const b = new Batch();
	for (let x = 40; x < 260; x += 16) for (let z = -360; z < 140; z += 16) {
		if (Math.hypot(x - GAS.x, z - GAS.z) < 40) continue;
		const w = 7 + r() * 4, d = 7 + r() * 4, h = 5 + Math.floor(r() * 3) * 3; const y = 0;
		b.add('w' + Math.floor(r() * 5), new THREE.BoxGeometry(w, h, d), new THREE.Matrix4().makeTranslation(x + (r() - 0.5) * 3, y + h / 2, z));
		const roof = new THREE.CylinderGeometry(0.01, w * 0.72, 2.4, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(1, 1, d / w);
		b.add('r' + Math.floor(r() * 4), roof, new THREE.Matrix4().makeTranslation(x, y + h + 1.2, z));
		if (r() < 0.4) b.add('leaf', new THREE.IcosahedronGeometry(2.5, 1), new THREE.Matrix4().makeTranslation(x + 7, 3.4, z + 6));
	}
	k.add(b.build({w0: M('#f0e2c8'), w1: M('#d8d8e0'), w2: M('#e8c8a8'), w3: M('#c8d8c8'), w4: M('#f4ead8'), r0: M('#b8584a'), r1: M('#5a6a8a'), r2: M('#8a5a6a'), r3: M('#6a8a6a'), leaf: M('#6f9a4e')}, {cast: true}));
	// западный край спины: кожа уходит вниз, под ним долина
	const skin = M('#c98e78');
	const edge = new THREE.Mesh(new THREE.CylinderGeometry(140, 140, 1200, 48, 1, false, Math.PI, Math.PI / 2), skin); edge.rotation.x = Math.PI / 2; edge.position.set(EDGE_X, -140.2, -100); edge.receiveShadow = true; k.add(edge);
	for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(2 + r() * 3, 10, 8), M('#7a9a52')); const ph = 0.05 + r() * 0.55; m.position.set(EDGE_X - 140 * Math.sin(ph), -140.2 + 140 * Math.cos(ph), -500 + r() * 800); m.scale.y = 0.5; k.add(m); }
	const vt = lawnTex(8); vt.repeat.set(300, 300);
	k.mesh(new THREE.PlaneGeometry(3000, 3000), M('#ffffff', {map: vt, rim: 0}), [0, -118, 0], [-Math.PI / 2, 0, 0], false);
	const vb = new Batch(); for (let i = 0; i < 300; i++) { const x = -150 - r() * 800, z = (r() - 0.5) * 1500; const s = 4 + r() * 6; vb.add('t' + (i % 2), new THREE.IcosahedronGeometry(s, 1), new THREE.Matrix4().makeTranslation(x, -118 + s, z)); }
	k.add(vb.build({t0: M('#5f8a4a'), t1: M('#7a9a52')}, {cast: false}));
	k.add(mountainRing(1000, 260, 3, '#7d8cb0', true));
	k.add(mountainRing(780, 150, 6, '#8aa0a0'));
	// дом без стены на западном краю: кухня на виду, табличка WEST SIDE
	const kitchen = makeHouse(77, {base: '#f2d8b8', roof: '#8a4a4a', floors: 2, holes: ['f0L', 'f0R', 'f1L', 'f1R'], curtain: '#e8c060'});
	kitchen.g.position.set(EDGE_X + 7, 0, -60); kitchen.g.rotation.y = -Math.PI / 2; k.add(kitchen.g);
	// интерьер кухни: шкафы, холодильник, стол
	const KX = EDGE_X + 7;
	k.box(0.7, 0.9, 5.5, '#e8e0d0', [KX + 2.9, 0.5, -60]); k.box(0.72, 0.06, 5.6, '#7a6a5a', [KX + 2.9, 1.4, -60]);
	k.box(0.4, 0.8, 5.5, '#e8e0d0', [KX + 3.1, 2.3, -60]);
	k.box(0.8, 2.0, 0.9, '#f4f4f0', [KX + 2.9, 0.5, -63.4]);
	k.box(1.4, 0.08, 2.2, '#b07a4a', [KX - 0.6, 1.25, -60]); for (const [dx, dz] of [[-0.6, -1], [0.6, -1], [-0.6, 1], [0.6, 1]]) k.box(0.08, 0.75, 0.08, '#8a5a3a', [KX - 0.6 + dx, 0.5, -60 + dz]);
	const wsg = new THREE.Group(); wsg.position.set(EDGE_X + 3, 0, -53); k.add(wsg);
	{ const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.4, 8), M('#6a6e7a')); p.position.y = 1.7; wsg.add(p); const s = decalPlane(signTex('WEST SIDE', 2.4, 0.6, {bg: '#2a7a4a', fg: '#fff', seed: 6, ppm: 200}), 2.4, 0.6); s.position.set(0, 3.1, 0.06); s.rotation.y = -Math.PI / 2; wsg.add(s); s.position.set(-0.06, 3.1, 0); }
	// стена кухни, лежащая внизу на склоне (видна с края)
	const wall = new THREE.Mesh(new THREE.BoxGeometry(8.4, 6, 0.2), M('#f2d8b8')); wall.position.set(EDGE_X - 30, -30, -58); wall.rotation.set(0.3, 0.8, 1.1); k.add(wall);
	// ряд лавок «другого конца»: вывески на чужом языке (кириллица)
	const signs: [string, string][] = [['ХЛЕБ', '#e0b070'], ['ПРИВЕТ', '#7aa0c8'], ['АПТЕКА', '#8ac0a0'], ['ЧАЙ', '#d88a7a'], ['КНИГИ', '#c0a0d0']];
	signs.forEach(([t, c], i) => shop(k, -13, -380 - i * 14, 12, t, c, i + 3, Math.PI / 2));
	signs.forEach(([t, c], i) => shop(k, 13, -386 - i * 14, 12, signs[(i + 2) % 5][0], signs[(i + 3) % 5][1], i + 9, -Math.PI / 2));
	k.mesh(tiledPlane(30, 120, 4), M('#b8aca0', {rim: 0}), [0, 0.02, -410], [-Math.PI / 2, 0, 0], false);
	// заправка: навес GAS, колонки, магазин, табло цен
	const gas = new THREE.Group(); gas.position.copy(GAS); k.add(gas);
	for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5.2, 0.5), M('#e8e4dc')); c.position.set(sx * 6, 2.6, sz * 3.5); c.castShadow = true; gas.add(c); }
	const can = new THREE.Mesh(new THREE.BoxGeometry(16, 0.9, 10), M('#f4f0e8')); can.position.set(0, 5.6, 0); can.castShadow = true; gas.add(can);
	for (const sz of [-1, 1]) { const st = new THREE.Mesh(new THREE.BoxGeometry(16.1, 0.35, 0.05), M('#e8483a')); st.position.set(0, 5.5, sz * 5.03); gas.add(st); const gs = decalPlane(signTex('GAS', 2.2, 0.7, {bg: '#e8483a', fg: '#ffffff', seed: 8, ppm: 200}), 2.2, 0.7); gs.position.set(0, 5.7, sz * 5.06); if (sz < 0) gs.rotation.y = Math.PI; gas.add(gs); }
	for (const sx of [-3, 3]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.6, 0.5), M('#d85a4a')); p.position.set(sx, 0.95, 0); p.castShadow = true; gas.add(p); const ps = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.15, 1.6), M('#c8c0b8')); ps.position.set(sx, 0.08, 0); gas.add(ps); const sc = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.05), M('#2a3a4a')); sc.position.set(sx, 1.4, 0.26); gas.add(sc); }
	k.mesh(tiledPlane(40, 34, 4), M('#a8a4a8', {rim: 0}), [GAS.x, 0.015, GAS.z], [-Math.PI / 2, 0, 0], false);
	// магазин: дверь смотрит в -Z (к колонкам)
	const sh = new THREE.Group(); sh.position.set(SHOP_DOOR.x, 0, SHOP_DOOR.z); sh.rotation.y = Math.PI / 2; k.add(sh);
	const sb = new THREE.Mesh(new THREE.BoxGeometry(14, 4.2, 8), M('#e8e0d0')); sb.position.set(0, 2.1, 4); sb.castShadow = true; sb.receiveShadow = true; sh.add(sb);
	const sgl = new THREE.Mesh(new THREE.BoxGeometry(4.5, 2.3, 0.1), M('#7aa6c8', {spec: 0.4})); sgl.position.set(4, 1.45, -0.02); sh.add(sgl);
	const door = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 0.08), M('#9ac0d8', {spec: 0.4})); door.position.set(0, 1.2, -0.04); sh.add(door);
	const df = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.6, 0.06), M('#e8483a')); df.position.set(0, 1.3, 0.0); sh.add(df);
	const ss = decalPlane(signTex('MINI MART', 6, 0.9, {bg: '#e8483a', fg: '#ffffff', seed: 12, ppm: 160}), 6, 0.9); ss.position.set(0, 3.4, -0.05); ss.rotation.y = Math.PI; sh.add(ss);
	const sl = decalPlane(signTex('SLUSHIES 99¢', 2.6, 0.8, {bg: '#3a7aff', fg: '#ffffff', seed: 13, ppm: 220}), 2.6, 0.8); sl.position.set(4.6, 1.9, -0.09); sl.rotation.y = Math.PI; sh.add(sl);
	const hd = decalPlane(signTex('HOT DOGS 2 FOR $3', 2.8, 0.7, {bg: '#f2c12e', fg: '#2a2230', seed: 14, ppm: 220}), 2.8, 0.7); hd.position.set(-3.6, 2.0, -0.09); hd.rotation.y = Math.PI; sh.add(hd);
	const pr = new THREE.Group(); pr.position.set(GAS.x - 12, 0, GAS.z - 10); k.add(pr);
	{ const p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 6, 8), M('#8a8e9a')); p.position.y = 3; pr.add(p); const s = decalPlane(priceTex([['REG', '3.49'], ['DIESEL', '4.19'], ['HOUSE', 'MOVING']]), 2.2, 2.2 * (360 + 120) / 512); s.position.set(0, 6.4, 0.1); s.rotation.y = -0.5; pr.add(s); }
	// колонна домовозов с домами
	const convoy: {t: Truck; h: House}[] = [];
	for (let i = 0; i < 7; i++) {
		const t = makeTruck(200 + i); const c = cols[(i + 2) % cols.length];
		const h = makeHouse(300 + i, {base: c[0], roof: c[1], floors: i === 2 ? 2 : 1 + (i % 2), curtain: '#e8c060', holes: i === 2 ? ['f1R', 'f1L'] : undefined});
		h.g.rotation.y = Math.PI / 2; h.g.position.set(0, t.deck - 0.35, -0.5); h.g.scale.setScalar(0.92); t.g.add(h.g);
		k.add(t.g); convoy.push({t, h});
	}
	const myTruck = convoy[2].t, myHouse = convoy[2].h;
	// комната брата (f1R) и комната героя (f1L) — мебель в доме героя
	{
		const hg = myHouse.h; void hg;
		const g = myHouse.g; const FH = 2.8; const fy = 0.5 + FH + 0.06;
		const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M('#f2f0ea')); bowl.position.set(8.4 * 0.28, fy + 1.0, 7.2 / 2 - 0.45); g.add(bowl);
		// r8: the bowl stood on nothing (floated by the window) — a small table under it
		{ const tb = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.86, 0.45), M('#b07a4a')); tb.position.set(8.4 * 0.28, fy + 0.43, 7.2 / 2 - 0.45); tb.castShadow = true; g.add(tb); }
		const bed = k.prop('furn_bed', 0.6, 0, 0); g.add(bed); bed.position.set(-8.4 * 0.28, fy, 7.2 / 2 - 1.6); bed.rotation.y = 0;
		for (const s of [-1, 1]) { const sn = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.28), M('#f08aa8')); sn.position.set(-8.4 * 0.28 + 0.7 + s * 0.1, fy + 0.05, 7.2 / 2 - 0.6); g.add(sn); }
		const pst = decalPlane(signTex('RUN', 0.6, 0.8, {bg: '#f2c12e', fg: '#2a2230', seed: 17, ppm: 200}), 0.6, 0.8); pst.position.set(-8.4 * 0.28 + 0.9, fy + 1.6, -7.2 / 2 + 0.32); g.add(pst);
	}
	// стулья на кухне
	for (const dz of [-1.25, 1.25]) { k.box(0.5, 0.45, 0.5, '#8a5a3a', [KX - 0.6, 0.5, -60 + dz]); k.box(0.5, 0.6, 0.08, '#8a5a3a', [KX - 0.6, 0.95, -60 + dz + (dz > 0 ? 0.22 : -0.22)]); }
	const mugs = [[-0.5, -0.5], [-0.75, 0.45]].map(([dx, dz]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.11, 12), M('#f2f0ea')); m.position.set(KX - 0.6 + dx * 0.4, 1.35, -60 + dz); k.add(m); return m; }); void mugs;
	const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.02, 16), M('#ffffff')); plate.position.set(KX - 0.6, 1.3, -60.4); k.add(plate);
	const dogs = [makeHotdog(), makeHotdog()]; const slush = makeSlushie(); for (const d of dogs) k.add(d); k.add(slush);
	(k.loc as any).street = {myHouse, myTruck, convoy, kitchen, chalk: V(-2.5, 0.03, -36), dogs, slush} as StreetParts;
});
export const streetParts = (L: any) => L.street as StreetParts;

/** путь колонны: по улице в +Z, затем поворот налево на шоссе (в +X). s — пройденный путь, м. Возвращает [x, z, yaw] */
export function roadPath(s: number): [number, number, number] {
	const z0 = -60, R = 14, zt = HWY_Z - R;                      // начало поворота
	const L1 = zt - z0;
	if (s < L1) return [-2.6, z0 + s, 0];
	const arc = (Math.PI / 2) * R;
	if (s < L1 + arc) { const a = (s - L1) / R; return [-2.6 + R - R * Math.cos(a), zt + R * Math.sin(a), a]; }
	return [-2.6 + R + (s - L1 - arc), HWY_Z, Math.PI / 2];
}
/** поставить грузовик i колонны в момент T (sAt — путь головы колонны) */
export function placeConvoy(L: any, sHead: number, T: number, gap = 24) {
	const P = streetParts(L);
	P.convoy.forEach((c, i) => {
		const s = sHead - i * gap; const [x, z, yaw] = roadPath(Math.max(-400, s));
		c.t.g.position.set(x, 0, z); c.t.g.rotation.y = yaw; c.t.update(T, TRUCK_V);
		c.t.g.visible = true;
	});
}
