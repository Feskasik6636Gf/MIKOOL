// Крыша поезда на ходу, подземный вокзал, комната часов. Локальные координаты: пол = y 0.
import * as THREE from 'three';
import {defineLocation, toon, tex, canvas, rng, Batch, tiles, tiledPlane, signTex, decalPlane} from '../../kit/location';

const PI = Math.PI;
// ---------------- крыша поезда ----------------
export const TRAIN_V = 22;                       // м/с
export const TUNNELS: {t: number; h: number}[] = [{t: 118.7, h: 1.45}, {t: 192.8, h: 1.45}, {t: 200.3, h: 1.45}, {t: 210.7, h: 0.36}];   // момент, когда портал проходит x=0; h — высота нижней кромки над крышей
export const useTrain = defineLocation('train', [2000, 0, 0], (k) => {
	const r = rng(5);
	const rf = toon('#9aa3b0', {rim: 0.2} as any);
	for (let i = -3; i <= 3; i++) {   // вагоны по 20 м, зазор 0.9
		const x = i * 20.9, col = ['#c8402f', '#d8d0c0', '#3a6a9a'][((i % 3) + 3) % 3];
		k.mesh(new THREE.BoxGeometry(20, 0.18, 3.0), rf, [x, -0.09, 0]);                                    // крыша (верх y=0)
		k.box(20, 3.2, 3.0, col, [x, -3.38, 0]);
		const wb = new Batch(); for (let j = 0; j < 8; j++) for (const z of [-1.51, 1.51]) wb.box('#27334a', x - 8.4 + j * 2.4, -1.5, z, 1.5, 1.0, 0.04);
		k.add(wb.build({}, {cast: false}));
		const rb = new Batch(); for (let j = 0; j < 4; j++) { rb.box('#6a707c', x - 7.5 + j * 5, 0.12, 0.0, 1.0, 0.24, 1.4); rb.box('#6a707c', x - 7.5 + j * 5, 0.06, 0.95, 0.5, 0.1, 0.5); }
		rb.box('#5a5f6a', x, 0.03, 1.38, 20, 0.06, 0.14); rb.box('#5a5f6a', x, 0.03, -1.38, 20, 0.06, 0.14);          // бортики крыши
		k.add(rb.build({}, {cast: true}));
		k.box(1.0, 0.5, 0.5, '#1a1a1e', [x + 10.45, -2.9, 0]);                                                   // сцепка
	}
	for (const z of [-1.0, 1.0]) k.mesh(new THREE.CylinderGeometry(0.0, 0.0, 0.01), toon('#000'), [0, -9, z]);
	// мир под поездом (движется)
	k.mesh(new THREE.PlaneGeometry(900, 900), toon('#6a7a58'), [0, -4.3, 0], [-PI / 2, 0, 0], false);
	const mov = new THREE.Group(); k.add(mov); const mv30 = new THREE.Group(); k.add(mv30); const mv1 = new THREE.Group(); k.add(mv1);
	{ const b = new Batch(); for (let i = 0; i < 160; i++) b.box('#5a4a3a', i * 1.2 - 100, -4.2, 0, 0.3, 0.12, 3.4); const o = b.build({}, {cast: false}); mv1.add(o); }
	k.box(900, 0.1, 0.12, '#8a8a92', [0, -4.15, -0.7]); k.box(900, 0.1, 0.12, '#8a8a92', [0, -4.15, 0.7]);
	const per = 120; const rr = rng(9);
	for (let c = -2; c <= 2; c++) for (let i = 0; i < 9; i++) {
		const x = c * per + i * per / 9 + rr() * 6, side = rr() > 0.5 ? 1 : -1;
		const p = k.prop(rr() > 0.3 ? 'trees' : 'bld_e', rr() > 0.3 ? 6 + rr() * 4 : 12, x, side * (9 + rr() * 22), rr() * 6); mov.add(p);
	}
	{ const b = new Batch(); for (let c = -6; c <= 6; c++) { const x = c * 30; b.box('#6a4a32', x, 1.5, 6.5, 0.2, 7.5, 0.2); b.box('#6a4a32', x, 4.5, 6.5, 0.1, 0.1, 2.0); b.box('#3a3a42', x, 0.5, 8.2, 0.1, 1.0, 0.1); } const o = b.build({}, {cast: false}); o.position.y = -4.3; mv30.add(o); }
	// тоннели
	const tun = TUNNELS.map((e) => { const g = new THREE.Group(); const st = toon('#6a665e', {rim: 0.2} as any);
		const m1 = new THREE.Mesh(new THREE.BoxGeometry(60, 12, 3), st); m1.position.set(0, 6 + e.h, -3.5); g.add(m1);
		const m2 = new THREE.Mesh(new THREE.BoxGeometry(60, 12, 3), st); m2.position.set(0, 6 + e.h, 3.5); g.add(m2);
		const m3 = new THREE.Mesh(new THREE.BoxGeometry(60, 12, 8), st); m3.position.set(0, 6 + e.h + 0.0, 0); m3.position.y = e.h + 6; g.add(m3);
		const m4 = new THREE.Mesh(new THREE.BoxGeometry(60, 20, 20), st); m4.position.set(0, -10, 0); void m4;
		for (const m of [m1, m2, m3]) { m.castShadow = true; }
		g.position.set(1e4, 0, 0); k.add(g); return {g, e}; });
	// внутренность тоннеля (тёмное нутро: нижняя поверхность потолка тёмная)
	k.loc.tick = (T) => {
		mov.position.x = -((TRAIN_V * T) % per); mv30.position.x = -((TRAIN_V * T) % 30); mv1.position.x = -((TRAIN_V * T) % 1.2);
		for (const {g, e} of tun) { const x = (e.t - T) * TRAIN_V + 30; g.position.x = Math.abs(x) < 120 ? x : 1e4; }
	};
	k.horizon({city: false, seed: 5});
	void r;
});
export const TRAIN_BOX = [-18, 30, -9, 9, 0.2, 7];

// ---------------- вокзал ----------------
export const useStation = defineLocation('station', [3000, 0, 0], (k) => {
	const r = rng(21); const W = {x0: -46, x1: 46, z0: -20, z1: 14};
	const floorM = toon('#ffffff', {map: tiles(3, '#8a8a92', 16), rim: 0.1} as any); const fm = (floorM as any).map; if (fm) fm.repeat.set(10, 6);
	k.mesh(new THREE.PlaneGeometry(92, 23), floorM, [0, 0, 2.5], [-PI / 2, 0, 0], false);                           // платформа
	k.box(92, 0.6, 12, '#3a3a44', [0, -1.1, -14]);                                                                    // путевое ложе
	{ const b = new Batch(); for (let i = -46; i < 46; i += 0.7) b.box('#5a4a3a', i, -0.47, -11, 0.2, 0.06, 2.4), b.box('#5a4a3a', i, -0.47, -15, 0.2, 0.06, 2.4);
		for (const z of [-10.4, -11.6, -14.4, -15.6]) b.box('#9a9aa2', 0, -0.4, z, 92, 0.08, 0.08); k.add(b.build({}, {cast: false})); }
	k.box(92, 0.04, 0.3, '#e8c02a', [0, 0.0, -8.3]);                                                                  // жёлтая линия
	const wallM = toon('#ffffff', {map: tiles(8, '#b8a888', 10), rim: 0.1} as any); if ((wallM as any).map) (wallM as any).map.repeat.set(12, 2);
	k.mesh(new THREE.BoxGeometry(92, 12, 0.5), wallM, [0, 6, W.z1 + 0.25]);                                           // задняя стена
	k.mesh(new THREE.BoxGeometry(92, 12, 0.5), wallM, [0, 6, W.z0 - 0.25]);
	k.mesh(new THREE.BoxGeometry(0.5, 12, 34), wallM, [W.x0 - 0.25, 6, -3]); k.mesh(new THREE.BoxGeometry(0.5, 12, 34), wallM, [W.x1 + 0.25, 6, -3]);
	k.mesh(new THREE.BoxGeometry(92, 0.6, 34), toon('#3a3340'), [0, 12.3, -3], [0, 0, 0], false);                    // потолок (тень не бросает)
	{ const b = new Batch(); for (let i = -4; i <= 4; i++) { b.box('#c8b898', i * 10, 5.5, -1, 1.2, 11, 1.2); b.box('#8a7a5a', i * 10, 0.3, -1, 1.7, 0.6, 1.7); b.box('#8a7a5a', i * 10, 11.4, -1, 1.7, 0.6, 1.7);
			b.box('#6a5a44', i * 10 + 5, 10.4, -1, 8.8, 0.9, 1.0); b.box('#2a2a30', i * 10, 9.6, 2.2, 0.06, 1.8, 0.06); }
		for (let i = -4; i <= 4; i++) b.box('#6a5a44', i * 10 + 5, 11.2, 5.5, 0.6, 0.6, 21);
		k.add(b.build({}, {cast: false})); }
	// лампы: светящиеся плафоны на тросах
	{ const lm = new THREE.MeshBasicMaterial({color: '#ffe2a0'}); for (let i = -9; i <= 9; i++) for (const z of [-4, 6]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), lm); l.position.set(i * 5, 9.4, z); k.add(l); } }
	// скамьи, урны, чемоданы
	{ const b = new Batch(); for (const x of [-34, -14, 14, 34]) { b.box('#6a4a2e', x, 0.5, 1.5, 2.4, 0.08, 0.6); b.box('#6a4a2e', x, 0.85, 1.8, 2.4, 0.5, 0.08); b.box('#2a2a30', x - 1.0, 0.25, 1.5, 0.08, 0.5, 0.5); b.box('#2a2a30', x + 1.0, 0.25, 1.5, 0.08, 0.5, 0.5); }
		b.box('#4a6a5a', -3, 0.5, 11.5, 0.7, 1.0, 0.7); b.box('#4a6a5a', 7, 0.5, 11.5, 0.7, 1.0, 0.7); k.add(b.build({}, {cast: true})); }
	// табло отправлений (холст перерисовывается ~8 раз в секунду, детерминировано от T)
	const [bc, bx] = canvas(1536, 480); const bt = tex(bc, {repeat: false}); const bm = new THREE.MeshBasicMaterial({map: bt}); const bp = new THREE.Mesh(new THREE.PlaneGeometry(14, 4.4), bm); bp.position.set(0, 7.2, W.z1 - 0.02); bp.rotation.y = PI; k.add(bp);
	k.box(14.6, 4.9, 0.3, '#17171d', [0, 4.75, W.z1 - 0.3]);
	let lastB = -1; const cities = ['PARIS', 'OSLO', 'CAIRO', 'LIMA', 'ROME', 'DELHI', 'KYIV', 'TOKYO', 'RIGA', 'LAGOS', 'QUITO', 'MINSK'];
	const drawBoard = (T: number) => { const f = Math.floor(T * 8); if (f === lastB) return; lastB = f; const q = rng(f * 7 + 1); bx.fillStyle = '#0c0c10'; bx.fillRect(0, 0, 1536, 480); bx.font = '700 44px Montserrat'; bx.textBaseline = 'middle';
		for (let i = 0; i < 8; i++) { const y = 30 + i * 56; bx.fillStyle = q() > 0.92 ? '#ff5a3a' : '#ffc84a'; bx.fillText(String(Math.floor(q() * 24)).padStart(2, '0') + ':' + String(Math.floor(q() * 60)).padStart(2, '0'), 30, y);
			bx.fillText(cities[Math.floor(q() * cities.length)] + ' ' + cities[Math.floor(q() * cities.length)], 260, y); bx.fillText('PL ' + (1 + Math.floor(q() * 9)), 1300, y); } bt.needsUpdate = true; };
	// Бюро находок: стойка и полки с ключами, очками, носками
	{ const x0 = -30, z = 12.6; k.box(6, 1.1, 1.0, '#6a4a2e', [x0, 0, z - 0.8]); k.box(6.2, 0.1, 1.2, '#8a6a46', [x0, 1.1, z - 0.8]);
		const b = new Batch(); for (let i = 0; i < 4; i++) { b.box('#5a3e26', x0, 1.0 + i * 0.7, z + 0.2, 6.4, 0.06, 0.6); for (let j = 0; j < 12; j++) { const c = ['#c8ccd8', '#d8483a', '#3a6a9a', '#e8c02a', '#f2efe6'][Math.floor(r() * 5)]; b.box(c, x0 - 3 + j * 0.52 + r() * 0.1, 1.15 + i * 0.7, z + 0.2, 0.12 + r() * 0.2, 0.1 + r() * 0.2, 0.1); } }
		k.add(b.build({}, {cast: false})); const sn = decalPlane(signTex('LOST & FOUND', 4.4, 0.8, {bg: '#3a2e40', seed: 6}), 4.4, 0.8); sn.position.set(x0, 4.6, z + 1.0 - 0.9); sn.rotation.y = PI; k.add(sn); }
	// почтовая щель в стене
	k.box(0.9, 0.35, 0.3, '#8a2a2a', [-36.5, 0.4, W.z1 - 0.5]); k.box(0.7, 0.05, 0.05, '#101014', [-36.5, 0.55, W.z1 - 0.66]);
	// корзина для белья (в ней просыпается герой)
	{ const g = new THREE.Group(); g.position.set(-14, 0, 8.5); const wk = toon('#c8a070', {rim: 0.2} as any);
		g.add(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 1.1), wk)); (g.children[0] as THREE.Mesh).position.y = 0.06;
		for (const [w, d, x, z] of [[1.5, 0.1, 0, 0.5], [1.5, 0.1, 0, -0.5], [0.1, 1.1, 0.7, 0], [0.1, 1.1, -0.7, 0]] as number[][]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.7, d), wk); m.position.set(x, 0.4, z); g.add(m); }
		k.add(g); }
	// лестница в офис (вдоль задней стены) и антресоль-офис
	{ const b = new Batch(); for (let i = 0; i < 24; i++) b.box('#6a5a44', 10.25 + i * 0.5, 0.1 * (i + 1), 11.5, 0.5, 0.2 * (i + 1), 3.0); k.add(b.build({}, {cast: true})); }
	k.box(22, 0.3, 11, '#4a3a30', [33, 4.5, 8.5]); k.box(1.0, 4.5, 1.0, '#6a5a44', [25, 0, 4.0]); k.box(1.0, 4.5, 1.0, '#6a5a44', [34, 0, 4.0]); k.box(1.0, 4.5, 1.0, '#6a5a44', [43, 0, 4.0]);
	{ const gl = new THREE.MeshBasicMaterial({color: '#8ab8d0', transparent: true, opacity: 0.22, depthWrite: false}); const gp = new THREE.Mesh(new THREE.PlaneGeometry(20, 3.2), gl); gp.position.set(34, 6.4, 3.2); k.add(gp);
		const b = new Batch(); for (let i = 0; i <= 10; i++) b.box('#2a2a30', 24 + i * 2, 6.4, 3.2, 0.1, 3.2, 0.1); b.box('#2a2a30', 34, 4.9, 3.2, 20, 0.1, 0.1); b.box('#2a2a30', 34, 8.0, 3.2, 20, 0.1, 0.1); k.add(b.build({}, {cast: false})); }
	k.box(20, 3.6, 0.3, '#5a4a40', [34, 4.8, 14.3]);                                                               // задняя стена офиса
	k.box(2.6, 0.12, 1.3, '#6a4a2e', [36, 5.43, 11.6]); k.box(2.6, 0.75, 0.1, '#6a4a2e', [36, 4.8, 11.1]); k.box(0.1, 0.75, 1.1, '#6a4a2e', [34.8, 4.8, 11.6]); k.box(0.1, 0.75, 1.1, '#6a4a2e', [37.2, 4.8, 11.6]);   // стол
	
	{ const b = new Batch(); for (let i = 0; i < 3; i++) { b.box('#5a3e26', 41, 5.2 + i * 0.7, 13.9, 4, 0.06, 0.5); for (let j = 0; j < 8; j++) b.box(['#c8402f', '#3a6a9a', '#d8c070'][Math.floor(r() * 3)], 39.2 + j * 0.5, 5.4 + i * 0.7, 13.9, 0.14, 0.34, 0.3); } k.add(b.build({}, {cast: false})); }
	{ const lm = new THREE.MeshBasicMaterial({color: '#ffd890'}); const l = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), lm); l.position.set(36, 7.6, 10.5); k.add(l); }
	k.loc.tick = (T) => { drawBoard(T); };
});
export const STATION_BOX = [-44, 44, -12, 13.4, 0.35, 10];
export const OFFICE_BOX = [25, 43, 5.0, 12.8, 5.0, 8];   // камера в офисе (отдельный box для сцены)

// ---------------- комната часов (за табло) ----------------
export const useGlassroom = defineLocation('glassroom', [3600, 0, 0], (k) => {
	const r = rng(33);
	k.mesh(new THREE.PlaneGeometry(40, 40), toon('#3a2e26'), [0, 0, 0], [-PI / 2, 0, 0], false);
	k.mesh(new THREE.BoxGeometry(24, 8, 0.4), toon('#4a3a30'), [0, 4, 8]); k.mesh(new THREE.BoxGeometry(24, 8, 0.4), toon('#4a3a30'), [0, 4, -8]); k.mesh(new THREE.BoxGeometry(0.4, 8, 16), toon('#4a3a30'), [-12, 4, 0]); k.mesh(new THREE.BoxGeometry(0.4, 8, 16), toon('#4a3a30'), [12, 4, 0]);
	k.mesh(new THREE.BoxGeometry(24, 0.3, 16), toon('#2a2220'), [0, 8, 0], [0, 0, 0], false);
	const b = new Batch(); const gm = new THREE.MeshBasicMaterial({color: '#4aa8ff'});
	for (const z of [7.5, -7.5]) for (let row = 0; row < 7; row++) { b.box('#5a3e26', 0, 0.5 + row * 1.05, z, 23, 0.07, 0.9);
		for (let j = 0; j < 38; j++) b.box('#b8883a', -11.2 + j * 0.6, 0.72 + row * 1.05, z - Math.sign(z) * 0.0, 0.16, 0.34, 0.16); }
	for (const x of [-4, 4]) for (let row = 0; row < 4; row++) { b.box('#5a3e26', x, 0.5 + row * 1.05, 0, 0.9, 0.07, 12); for (let j = 0; j < 20; j++) b.box('#b8883a', x, 0.72 + row * 1.05, -5.7 + j * 0.6, 0.16, 0.34, 0.16); }
	k.add(b.build({}, {cast: false}));
	const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 6, 4), gm, 600); const m = new THREE.Matrix4(); let n = 0;
	for (const z of [7.4, -7.4]) for (let row = 0; row < 7; row++) for (let j = 0; j < 38 && n < 600; j += 1) if (r() > 0.55) { m.setPosition(-11.2 + j * 0.6, 0.72 + row * 1.05, z - Math.sign(z) * 0.1); dots.setMatrixAt(n++, m); }
	dots.count = n; k.add(dots);
	for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({color: '#ffd890'})); l.position.set(-9 + i * 3.6, 7.4, 0); k.add(l); }
	k.box(0.5, 0.9, 0.5, '#6a4a2e', [0, 0, 4.4]);
});
export const GLASSROOM_BOX = [-10.5, 10.5, -6.0, 6.0, 0.4, 6.5];
