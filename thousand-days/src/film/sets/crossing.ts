// Перекрёсток у реки: главная дорога вдоль X (z -4..4), поперечная вдоль Z (x -4..4), мост через реку справа (x 8..30), пешеходный переход слева.
// Здесь герой погиб (день 0) и сюда же возвращается в день 1000. Локальные координаты: центр перекрёстка = (0,0,0), тротуар y=0.14.
import * as THREE from 'three';
import {defineLocation, toon, tex, canvas, rng, Batch, signTex, decalPlane} from '../../kit/location';

const PI = Math.PI;
export const BRIDGE = {x0: 8, x1: 30, gap: [16.6, 20.2] as [number, number]};   // река x 8..30, пролом ограждения на южной стороне (z = -4.2)

export const useCrossing = defineLocation('crossing', [1000, 0, 0], (k) => {
	const r = rng(11);
	const asph = toon('#ffffff', {map: tex((() => { const [c, x] = canvas(256, 256); x.fillStyle = '#4a4c58'; x.fillRect(0, 0, 256, 256); const q = rng(3); for (let i = 0; i < 260; i++) { x.fillStyle = q() > 0.5 ? '#555764' : '#3e404c'; x.fillRect(q() * 256, q() * 256, 2 + q() * 5, 2 + q() * 5); } return c; })(), {repeat: true})});
	const flat = (w: number, d: number, col: THREE.Material | string, x: number, y: number, z: number) => k.mesh(new THREE.PlaneGeometry(w, d), typeof col === 'string' ? toon(col) : col, [x, y, z], [-PI / 2, 0, 0], false);
	// земля по обе стороны реки (река не закрыта)
	flat(1400, 1400, '#6f7a6a', -700 + 8, -0.04, 0); flat(1400, 1400, '#6f7a6a', 30 + 700, -0.04, 0);
	// дороги
	flat(1400, 8, asph, -700 + 8, 0.0, 0); flat(8, 1400, asph, 0, 0.001, 0); flat(24, 8, asph, 19, 0.0, 0);
	// тротуары (четыре угла) — бордюр 0.14
	const sw = toon('#bdb8b0', {rim: 0.2} as any);
	for (const [x0, x1, z0, z1] of [[-60, -4, 4, 60], [-60, -4, -60, -4], [4, BRIDGE.x0, 4, 60], [4, BRIDGE.x0, -60, -4], [BRIDGE.x1, 90, 4, 60], [BRIDGE.x1, 90, -60, -4]])
		k.mesh(new THREE.BoxGeometry(x1 - x0, 0.14, z1 - z0), sw, [(x0 + x1) / 2, 0.07, (z0 + z1) / 2], [0, 0, 0], false);
	// разметка: осевая, зебра слева (x -8..-6), стоп-линии
	const mk = new Batch();
	for (let i = -30; i < 30; i++) { if (i * 2.4 > -9 && i * 2.4 < 9) continue; mk.box('#e8d98a', i * 2.4, 0.012, 0, 1.2, 0.01, 0.14); }
	for (let i = -30; i < 30; i++) { if (i * 2.4 > -9 && i * 2.4 < 9) continue; mk.box('#e8d98a', 0, 0.013, i * 2.4, 0.14, 0.01, 1.2); }
	for (let i = -3; i <= 3; i++) mk.box('#f2efe6', -7, 0.014, i * 1.0, 2.2, 0.01, 0.5);               // зебра по главной
	for (let i = -3; i <= 3; i++) mk.box('#f2efe6', i * 1.0, 0.014, 7.4, 0.5, 0.01, 2.2);               // зебра по поперечной (север)
	mk.box('#f2efe6', -4.6, 0.014, 2.0, 0.35, 0.01, 4.0); mk.box('#f2efe6', 4.6, 0.014, -2.0, 0.35, 0.01, 4.0);
	k.add(mk.build({}, {cast: false}));
	// светофор на северо-западном углу: красный горит
	const pole = (x: number, z: number, yaw: number) => { const g = new THREE.Group(); g.position.set(x, 0.14, z); g.rotation.y = yaw;
		const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.6, 10), toon('#4a4f58')); p.position.y = 1.8; g.add(p);
		const h = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.1, 0.3), toon('#2a2c34')); h.position.set(0, 3.7, 0.16); g.add(h);
		[['#e0302a', 4.05, 1], ['#e8c02a', 3.7, 0.12], ['#2ac060', 3.35, 0.12]].forEach(([c, y, on]) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), new THREE.MeshBasicMaterial({color: new THREE.Color(c as string).multiplyScalar(on as number)})); l.position.set(0, y as number, 0.34); g.add(l); });
		g.traverse((m: any) => { if (m.isMesh) { m.castShadow = true; } }); k.add(g); return g; };
	pole(-4.8, 4.8, -PI / 2 - 0.3); pole(4.8, -4.8, PI / 2 - 0.3);
	// фонари (не на пути героев)
	for (const [x, z, yaw] of [[-27, 4.6, 0], [-27, -4.6, PI], [11, 4.6, 0]]) k.prop('streetLight', 5.5, x as number, z as number, yaw as number);
	// люк ливнёвки (решётка) в канаве у северного бордюра, рядом с углом
	{ const g = new THREE.Group(); g.position.set(-2.0, 0.012, 3.62); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.02, 0.5), toon('#101014')));
		for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.46), toon('#5a5e68')); b.position.set(-0.36 + i * 0.145, 0.015, 0); g.add(b); } k.add(g); }
	// тележка с хот-догами на южной стороне (через дорогу от места, где сидит герой)
	{ const g = new THREE.Group(); g.position.set(-2.4, 0.14, -5.6);
		const c = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 0.8), toon('#c4402f')); c.position.y = 0.55; g.add(c);
		const top = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.9), toon('#d8d8de')); top.position.y = 1.03; g.add(top);
		for (const x of [-0.6, 0.6]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 14), toon('#2a2c34')); w.rotation.z = PI / 2; w.position.set(x, 0.22, 0.42); g.add(w); }
		const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.6, 6), toon('#8a8a92')); pl.position.set(-0.6, 1.8, 0); g.add(pl);
		const um = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.45, 12), toon('#f2c040')); um.position.set(-0.6, 2.4, 0); g.add(um);
		g.traverse((m: any) => { if (m.isMesh) m.castShadow = true; }); k.add(g); }
	// здания: бассейн (низкий, с окнами и вывеской) и кварталы моделей за ним
	k.box(14, 5, 10, '#b8c8d8', [-24, 0.14, 14]); k.box(14.4, 0.4, 10.4, '#7a8ea4', [-24, 5.14, 14]);
	{ const wb = new Batch(); for (let i = 0; i < 6; i++) wb.box('#5a7a9a', -29 + i * 2.0, 2.4, 8.97, 1.4, 1.3, 0.06); wb.box('#3a4a5a', -24, 1.2, 8.96, 1.6, 2.1, 0.06); k.add(wb.build({}, {cast: false})); }
	const sn = decalPlane(signTex('CITY POOL', 6, 1.2, {bg: '#2c6f9a', seed: 4}), 6, 1.2); sn.position.set(-24, 4.2, 8.98); k.add(sn);
	for (const [n, x, z, h, yaw] of [['bld_a', -6, 22, 20, 0], ['bld_b', 12, 22, 24, 0], ['bld_c', -44, 22, 22, 0], ['bld_d', -8, -22, 22, PI], ['bld_e', 10, -22, 20, PI], ['bld_k', -28, -22, 24, PI], ['bld_q', -46, -22, 20, PI], ['bld_a', 44, 22, 22, 0], ['bld_d', 44, -22, 20, PI]] as [string, number, number, number, number][]) k.prop(n, h, x, z, yaw);
	for (let i = 0; i < 5; i++) k.prop('trees', 6, -40 + i * 9 + r() * 3, -12 - r() * 3, r() * 6, {});
	// ---- река, мост ----
	const water = toon('#ffffff', {map: tex((() => { const [c, x] = canvas(256, 256); x.fillStyle = '#2e5470'; x.fillRect(0, 0, 256, 256); const q = rng(9); for (let i = 0; i < 60; i++) { x.strokeStyle = q() > 0.5 ? '#4a7a9a' : '#244a64'; x.lineWidth = 2 + q() * 3; x.beginPath(); const y = q() * 256, xx = q() * 256; x.moveTo(xx, y); x.quadraticCurveTo(xx + 30, y - 6, xx + 70, y); x.stroke(); } return c; })(), {repeat: true})});
	const wm = k.mesh(new THREE.PlaneGeometry(BRIDGE.x1 - BRIDGE.x0, 600, 1, 1), water, [19, -3.0, 0], [-PI / 2, 0, 0], false); (wm.material as any).map.repeat.set(4, 60);
	k.loc.tick = (T) => { ((wm.material as any).map as THREE.Texture).offset.set(T * 0.02, T * 0.05); };
	k.mesh(new THREE.BoxGeometry(0.6, 3.3, 600), toon('#6a6a72'), [BRIDGE.x0 - 0.3, -1.5, 0], [0, 0, 0], false); k.mesh(new THREE.BoxGeometry(0.6, 3.3, 600), toon('#6a6a72'), [BRIDGE.x1 + 0.3, -1.5, 0], [0, 0, 0], false);
	k.mesh(new THREE.BoxGeometry(BRIDGE.x1 - BRIDGE.x0, 0.6, 8.4), toon('#5a5c68'), [19, -0.3, 0], [0, 0, 0], false);          // настил
	for (const x of [12.5, 19, 25.5]) for (const z of [-3.2, 3.2]) k.mesh(new THREE.CylinderGeometry(0.5, 0.6, 3.0, 10), toon('#7a7a82'), [x, -1.8, z]);
	// перила: стойки каждые 1.5 м, два прута; на южной стороне (z = -4.2) пролом
	const rl = new Batch(); const g0 = BRIDGE.gap;
	for (const z of [-4.2, 4.2]) for (let x = BRIDGE.x0; x <= BRIDGE.x1; x += 1.5) { if (z < 0 && x > g0[0] + 0.1 && x < g0[1] - 0.1) continue; rl.box('#d8d8de', x, 0.55, z, 0.12, 1.1, 0.12); }
	for (const z of [-4.2, 4.2]) for (const y of [0.55, 1.05]) { if (z > 0) rl.box('#d8d8de', 19, y, z, BRIDGE.x1 - BRIDGE.x0, 0.07, 0.08); else { rl.box('#d8d8de', (BRIDGE.x0 + g0[0]) / 2, y, z, g0[0] - BRIDGE.x0, 0.07, 0.08); rl.box('#d8d8de', (g0[1] + BRIDGE.x1) / 2, y, z, BRIDGE.x1 - g0[1], 0.07, 0.08); } }
	rl.box('#d8d8de', g0[0] + 0.5, 0.9, -4.5, 1.4, 0.07, 0.08, 0.6, 0, 0.5); rl.box('#d8d8de', g0[1] - 0.5, 0.3, -4.7, 1.2, 0.07, 0.08, -0.5, 0, -0.7);          // погнутые прутья
	k.add(rl.build({}, {cast: true}));
	// дальний план
	k.horizon({city: true, seed: 21, keep: [[-60, -30, 60, 30]]});
});

export const CROSSING_BOX = [-30, 44, -26, 26, 0.3, 14];   // камера: x0,x1,z0,z1,y0,y1
