// Подземный тоннель под парком: лестница через 30 футов тёплой розовой породы, «самая большая беговая дорожка в мире»
// (резиновая лента по оси Z, едет назад = в -Z рывками), лампы-клетки, матрас у задней стены, люк в полу над
// сухожилием (белый жгут толщиной с тоннель метро), трещина в ленте и глаз Beans под ней (поздняя история).
import * as THREE from 'three';
import {defineLocation, tiledPlane, canvas, tex, rng, shade, inkLine, dryBrush, stain, toon, Batch, decalPlane, signTex} from '../../kit/location';
import {V} from '../../engine/core';

const M = (c: string, o: any = {}) => toon(c, {rim: 0.25, ...o});
export const TUN = {w: 9, h: 6.2, z0: -48, z1: 40, trackW: 5.2};   // тоннель: ширина, высота свода, задняя стена z0, низ лестницы z1
export const STAIR = {z: 40, rise: 9.2, run: 16};                  // лестница идёт вверх в +Z от z1
export const PANEL = V(3.6, 0, -6);                                 // люк в полу (дорожка-обочина справа, x>0)
export const TENDON_Y = -9;

function fleshRock(seed: number) {
	const S = 1024; const [c, x] = canvas(S, S); const r = rng(seed);
	x.fillStyle = '#d99a8e'; x.fillRect(0, 0, S, S);
	dryBrush(x, 0, 0, S, S, ['#e8b0a2', '#c4807a', '#f0c2b0', '#b87070'], 2000, r, {ang: 0.2, len: 120, th: 10, alpha: 0.18});
	for (let i = 0; i < 46; i++) stain(x, r() * S, r() * S, 30 + r() * 90, '#a8606a', 0.16, r);
	// прожилки
	for (let i = 0; i < 40; i++) { let u = r() * S, v = r() * S; const pts: [number, number][] = [[u, v]]; for (let k = 0; k < 7; k++) { u += 20 + r() * 40; v += (r() - 0.5) * 50; pts.push([u, v]); } inkLine(x, pts, 2 + r() * 2, r, {col: 'rgba(150,60,80,0.45)', wob: 3}); }
	for (let i = 0; i < 120; i++) { x.fillStyle = 'rgba(255,230,220,0.35)'; x.beginPath(); x.arc(r() * S, r() * S, 2 + r() * 5, 0, 7); x.fill(); }
	return tex(c);
}
function trackTex(seed: number) {
	const S = 1024; const [c, x] = canvas(S, S); const r = rng(seed);
	x.fillStyle = '#b8503e'; x.fillRect(0, 0, S, S);
	dryBrush(x, 0, 0, S, S, ['#c45a44', '#a44634', '#cc6a50'], 2200, r, {ang: Math.PI / 2, len: 40, th: 4, alpha: 0.2});
	for (let i = 0; i < 2000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(60,20,20,0.25)' : 'rgba(255,200,180,0.18)'; x.fillRect(r() * S, r() * S, 2, 2); }
	// дорожки: белые линии вдоль (текстура по X = ширина ленты)
	for (const u of [0.04, 0.5, 0.96]) { x.fillStyle = '#f4efe6'; x.fillRect(u * S - 7, 0, 14, S); }
	// поперечные швы ленты (видно, что она едет)
	for (let i = 0; i < 4; i++) { const y = (i / 4) * S; inkLine(x, [[0, y], [S, y + 2]], 3, r, {col: 'rgba(50,20,20,0.6)', wob: 1}); }
	// номер дорожки
	x.font = '900 120px Montserrat'; x.fillStyle = 'rgba(244,239,230,0.9)'; x.textAlign = 'center'; x.fillText('1', S * 0.27, S * 0.62); x.fillText('2', S * 0.73, S * 0.62);
	return tex(c);
}
function puddleTex(seed: number) {
	const S = 256; const [c, x] = canvas(S, S); const r = rng(seed); x.clearRect(0, 0, S, S);
	const g = x.createRadialGradient(S / 2, S / 2, 4, S / 2, S / 2, S / 2); g.addColorStop(0, 'rgba(200,225,255,0.85)'); g.addColorStop(0.8, 'rgba(140,170,220,0.7)'); g.addColorStop(1, 'rgba(140,170,220,0)');
	x.fillStyle = g; x.beginPath(); x.ellipse(S / 2, S / 2, S * 0.46, S * 0.34, 0, 0, 7); x.fill();
	x.fillStyle = 'rgba(255,255,255,0.85)'; x.fillRect(S * 0.3, S * 0.42, S * 0.3, 4);
	const pts: [number, number][] = []; for (let k = 0; k <= 24; k++) { const a = (k / 24) * 6.283; pts.push([S / 2 + Math.cos(a) * S * 0.44, S / 2 + Math.sin(a) * S * 0.32]); }
	inkLine(x, pts, 2.5, r, {col: 'rgba(40,40,80,0.5)', wob: 2});
	return tex(c, {repeat: false});
}
function rippleTex(seed: number) {
	const S = 256; const [c, x] = canvas(S, S); const r = rng(seed); x.clearRect(0, 0, S, S);
	for (let i = 0; i < 4; i++) { const pts: [number, number][] = []; for (let k = 0; k <= 30; k++) { const a = (k / 30) * 6.283; const R = 20 + i * 22; pts.push([S / 2 + Math.cos(a) * R, S / 2 + Math.sin(a) * R * 0.72]); } inkLine(x, pts, 2.4, r, {col: 'rgba(255,255,255,0.85)', wob: 1}); }
	return tex(c, {repeat: false});
}
function tendonTex(seed: number) {
	const S = 1024; const [c, x] = canvas(S, S); const r = rng(seed);
	x.fillStyle = '#f2ece4'; x.fillRect(0, 0, S, S);
	for (let i = 0; i < 140; i++) { const v = r() * S; const pts: [number, number][] = []; for (let k = 0; k <= 10; k++) pts.push([(k / 10) * S, v + Math.sin(k * 0.9 + i) * 6]); inkLine(x, pts, 1.5 + r() * 2, r, {col: `rgba(${180 + r() * 40},${160 + r() * 30},${170 + r() * 30},0.55)`, wob: 2}); }
	for (let i = 0; i < 30; i++) stain(x, r() * S, r() * S, 40 + r() * 80, '#e0c8c4', 0.2, r);
	return tex(c);
}
function irisTex(col: string) {
	const S = 512; const [c, x] = canvas(S, S); const r = rng(2);
	x.fillStyle = '#fbf6ee'; x.fillRect(0, 0, S, S);
	const g = x.createRadialGradient(S / 2, S / 2, S * 0.08, S / 2, S / 2, S * 0.3); g.addColorStop(0, shade(col, 0.25)); g.addColorStop(1, shade(col, -0.3));
	x.fillStyle = g; x.beginPath(); x.arc(S / 2, S / 2, S * 0.3, 0, 7); x.fill();
	for (let i = 0; i < 60; i++) { const a = r() * 6.283; inkLine(x, [[S / 2 + Math.cos(a) * S * 0.12, S / 2 + Math.sin(a) * S * 0.12], [S / 2 + Math.cos(a) * S * 0.29, S / 2 + Math.sin(a) * S * 0.29]], 2, r, {col: 'rgba(60,40,20,0.35)', wob: 1}); }
	x.fillStyle = '#161018'; x.beginPath(); x.arc(S / 2, S / 2, S * 0.13, 0, 7); x.fill();
	x.fillStyle = '#ffffff'; x.beginPath(); x.arc(S * 0.44, S * 0.42, S * 0.045, 0, 7); x.fill();
	inkLine(x, Array.from({length: 33}, (_, k) => [S / 2 + Math.cos(k / 32 * 6.283) * S * 0.3, S / 2 + Math.sin(k / 32 * 6.283) * S * 0.3] as [number, number]), 4, r, {col: 'rgba(30,20,30,0.8)'});
	return tex(c, {repeat: false});
}

export type TunParts = {belt: THREE.Group; trackTex: THREE.Texture; puddles: THREE.Mesh[]; ripples: THREE.Mesh[]; mattress: THREE.Group; panel: THREE.Group; tendon: THREE.Mesh;
	crack: THREE.Group; eye: THREE.Group; lamps: THREE.PointLight[]; door: THREE.Group; shoe: THREE.Group; sweat: THREE.Mesh};

export const useTunnel = defineLocation('tunnel', [15000, 0, 0], (k) => {
	const PI = Math.PI; const {w, h, z0, z1} = TUN; const L = z1 - z0;
	const rock = fleshRock(5); rock.repeat.set(6, 3); const rockM = M('#ffffff', {map: rock, rim: 0.15, side: THREE.DoubleSide});
	// пол-обочины (бетон) по краям ленты
	k.box(w + 1.6, 0.3, L, '#9a8a90', [0, -0.3, (z0 + z1) / 2]);
	// свод: полуцилиндр (не отбрасывает тень — солнце-«ключ» светит сквозь него как тёплый верхний свет)
	const vault = new THREE.Mesh(new THREE.CylinderGeometry(w / 2 + 0.6, w / 2 + 0.6, L + 2, 28, 1, true, -PI / 2, PI), rockM);
	vault.rotation.x = -PI / 2; vault.position.set(0, h - w / 2 - 0.6, (z0 + z1) / 2);
	vault.castShadow = false; vault.receiveShadow = true; k.add(vault);
	// стены вертикальные до пят свода
	for (const s of [-1, 1]) { const wall = k.mesh(tiledPlane(L + 2, h - w / 2 + 0.2, 6), rockM, [s * (w / 2 + 0.6), (h - w / 2) / 2 - 0.4, (z0 + z1) / 2], [0, -s * PI / 2, 0], false); wall.castShadow = false; }
	// задняя стена
	const back = k.mesh(new THREE.PlaneGeometry(w + 2, h + 2), rockM, [0, h / 2 - 0.5, z0 - 0.5], [0, 0, 0], false); back.castShadow = false;
	// лента: группа, едет по Z (сдвиг текстуры + лужи-дети)
	const tt = trackTex(7); tt.wrapS = tt.wrapT = THREE.RepeatWrapping; tt.repeat.set(1, L / 6);
	const tm = M('#ffffff', {map: tt, rim: 0}); tm.userData.celPaint = 0;
	k.mesh(new THREE.PlaneGeometry(TUN.trackW, L), tm, [0, 0.01, (z0 + z1) / 2], [-PI / 2, 0, 0], false);
	// валы на концах ленты, рёбра бортов
	for (const z of [z0 + 0.6, z1 - 0.4]) k.mesh(new THREE.CylinderGeometry(0.4, 0.4, TUN.trackW + 0.3, 18), M('#5a5660'), [0, -0.38, z], [0, 0, PI / 2]);
	for (const s of [-1, 1]) k.box(0.18, 0.14, L, '#e8c040', [s * (TUN.trackW / 2 + 0.09), -0.06, (z0 + z1) / 2]);
	const belt = new THREE.Group(); k.add(belt);
	const pt = puddleTex(3), rp = rippleTex(4); const puddles: THREE.Mesh[] = [], ripples: THREE.Mesh[] = [];
	const r = rng(13);
	for (let i = 0; i < 14; i++) {
		const pm = new THREE.MeshBasicMaterial({map: pt, transparent: true, depthWrite: false});
		const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9 + r() * 0.6, 0.7 + r() * 0.4), pm); p.rotation.x = -PI / 2; p.position.set((r() - 0.5) * (TUN.trackW - 1.2), 0.025, z0 + 3 + i * (L - 6) / 14 + r() * 2); p.renderOrder = 3; belt.add(p); puddles.push(p);
		const rm = new THREE.MeshBasicMaterial({map: rp, transparent: true, depthWrite: false});
		const q = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.6), rm); q.rotation.x = -PI / 2; q.position.copy(p.position).add(V(0, 0.004, 0)); q.renderOrder = 4; belt.add(q); ripples.push(q);
	}
	// лампы-клетки по своду + тёплые точечные огни
	const lamps: THREE.PointLight[] = [];
	const cage = M('#2a2830'), bulb = toon('#fff2c8', {emissive: new THREE.Color('#ffd890'), emissiveIntensity: 1.3});
	for (let z = z0 + 6; z < z1; z += 11) {
		k.mesh(new THREE.SphereGeometry(0.22, 12, 8), bulb, [0, h - 0.9, z], [0, 0, 0], false);
		k.mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.7, 6), cage, [0, h - 0.45, z], [0, 0, 0], false);
		for (let i = 0; i < 4; i++) k.mesh(new THREE.TorusGeometry(0.26, 0.012, 4, 12, PI), cage, [0, h - 0.9, z], [0, (i / 4) * PI, 0], false);
		if (lamps.length < 6) { const pl = new THREE.PointLight('#ffc888', 60, 22, 1.6); pl.position.set(0, h - 1.2, z); k.add(pl); lamps.push(pl); }
	}
	// трубы и кабели по стенам
	const pb = new Batch();
	for (const s of [-1, 1]) for (const y of [1.6, 2.1]) pb.cyl('pipe', s * (w / 2 + 0.3), y, (z0 + z1) / 2, 0.08, 0.08, L, 8, PI / 2, 0);
	for (let z = z0 + 2; z < z1; z += 4) for (const s of [-1, 1]) pb.box('clamp', s * (w / 2 + 0.3), 1.85, z, 0.12, 0.8, 0.1);
	k.add(pb.build({pipe: M('#6a6e7a', {spec: 0.3}), clamp: M('#3a3840')}, {cast: true}));
	// табличка: WORLD'S BIGGEST TREADMILL · EST. ? (цифра в мире)
	const sg = decalPlane(signTex("WORLD'S BIGGEST TREADMILL", 4.6, 0.7, {bg: '#2a3a5a', fg: '#ffe0a0', seed: 6, ppm: 300}), 4.6, 0.7);
	sg.position.set(-(w / 2 + 0.55), 3.3, 6); sg.rotation.y = PI / 2; k.add(sg);
	// матрас у задней стены (высота задаётся шотом: group.position.y)
	const mattress = new THREE.Group(); mattress.position.set(0, 0, z0 + 0.35); k.add(mattress);
	{ const mt = (() => { const [c, x] = canvas(256, 512); const rr = rng(5); x.fillStyle = '#e8eef8'; x.fillRect(0, 0, 256, 512); for (let i = 0; i < 9; i++) { x.fillStyle = '#6a8ac8'; x.fillRect(i * 30 + 8, 0, 10, 512); } for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) { x.fillStyle = 'rgba(60,70,120,0.4)'; x.beginPath(); x.arc(20 + j * 44, 20 + i * 42, 4, 0, 7); x.fill(); } inkLine(x, [[2, 2], [254, 2], [254, 510], [2, 510], [2, 2]], 4, rr); return tex(c, {repeat: false}); })();
		const mm = M('#ffffff', {map: mt}); mm.userData.celPaint = 0;
		const m = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.4, 0.4), mm); m.position.set(0, 1.2, 0); m.rotation.x = -0.04; m.castShadow = true; m.receiveShadow = true; mattress.add(m); }
	// люк в полу обочины: крышка (поднимается шотом), шахта, сухожилие внизу
	const panel = new THREE.Group(); panel.position.set(PANEL.x - 0.8, 0.0, PANEL.z - 1.2); k.add(panel);
	{ const lid = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 2.4), M('#7a7a86', {spec: 0.3})); lid.position.set(0.8, 0.04, 1.2); lid.castShadow = true; panel.add(lid);
		for (let i = 0; i < 6; i++) { const ri = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.02, 0.05), M('#5a5a66')); ri.position.set(0.8, 0.09, 0.2 + i * 0.4); panel.add(ri); }
		const hd = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 6, 12, PI), M('#c8a040')); hd.position.set(1.5, 0.1, 1.2); hd.rotation.set(-PI / 2, 0, PI / 2); panel.add(hd); }
	// шахта под люком: тёмный колодец до сухожилия
	const shT = (() => { const [c, x] = canvas(128, 512); x.fillStyle = '#9a6458'; x.fillRect(0, 0, 128, 512); for (let y = 0; y < 512; y += 32) { x.fillStyle = '#6a3a38'; x.fillRect(0, y, 128, 4); x.fillStyle = 'rgba(255,220,200,0.18)'; x.fillRect(0, y + 4, 128, 3); } x.fillStyle = '#c8a040'; for (let y = 16; y < 512; y += 32) x.fillRect(54, y, 20, 5); return tex(c, {repeat: true}); })();
	const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.55, -TENDON_Y, 2.35), M('#ffffff', {map: shT, side: THREE.BackSide, rim: 0})); shaft.position.set(PANEL.x, TENDON_Y / 2 - 0.3, PANEL.z); shaft.castShadow = false; k.add(shaft);
	const shL = new THREE.PointLight('#ffd8b8', 8, 7, 1.2); shL.position.set(PANEL.x + 0.4, -1.2, PANEL.z + 0.6); k.add(shL); lamps.push(shL);
	const tdT = tendonTex(9); tdT.repeat.set(1, 6);
	const tendon = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 400, 32, 1, true), M('#ffffff', {map: tdT, rim: 0.4})); tendon.rotation.x = PI / 2; tendon.position.set(PANEL.x, TENDON_Y - 2.6, 0); tendon.receiveShadow = true; k.add(tendon);
	const tl = new THREE.PointLight('#ffd0c0', 14, 12, 1.4); tl.position.set(PANEL.x + 0.5, TENDON_Y + 3.5, PANEL.z + 0.8); k.add(tl); lamps.push(tl);
	// трещина в ленте (поздняя история) и глаз Beans под ней — по умолчанию скрыты
	const crack = new THREE.Group(); crack.visible = false; crack.position.set(0, 0.03, -14); k.add(crack);
	{ const pts: number[][] = []; const rr = rng(21); for (let i = 0; i <= 30; i++) pts.push([(rr() - 0.5) * 0.9 + Math.sin(i * 0.6) * 0.3, -12 + i * 0.8]);
		const shape = new THREE.Shape(); shape.moveTo(pts[0][0] - 0.05, pts[0][1]); for (const p of pts) shape.lineTo(p[0] - 0.4 - rr() * 0.6, p[1]); for (const p of [...pts].reverse()) shape.lineTo(p[0] + 0.4 + rr() * 0.6, p[1]);
		const cm = new THREE.MeshBasicMaterial({color: '#120a10'}); const cr = new THREE.Mesh(new THREE.ShapeGeometry(shape), cm); cr.rotation.x = -PI / 2; crack.add(cr); }
	const eye = new THREE.Group(); eye.visible = false; eye.position.set(0, -4.6, -14); k.add(eye);
	{ const ball = new THREE.Mesh(new THREE.SphereGeometry(4.4, 40, 28), M('#ffffff', {map: irisTex('#7a5a2a'), rim: 0.1})); ball.rotation.x = -PI / 2; eye.add(ball);
		const lid = new THREE.Mesh(new THREE.SphereGeometry(4.8, 40, 20, 0, PI * 2, 0, PI / 2), M('#d89080')); lid.rotation.x = 0; lid.position.y = 0.3; lid.scale.set(1, 0.4, 1); lid.name = 'lid'; eye.add(lid);
		const gl = new THREE.PointLight('#ffe0c0', 30, 12, 1.5); gl.position.set(0, 3.6, 0); eye.add(gl); }
	// лестница вверх (в +Z) через породу: ступени, перила, ржавая дверь наверху
	const sb = new Batch(); const n = 26;
	for (let i = 0; i < n; i++) { const y = (i / n) * STAIR.rise, z = z1 + (i / n) * STAIR.run; sb.box('step', 0, y + STAIR.rise / n / 2 - 0.15, z + STAIR.run / n / 2, 2.6, STAIR.rise / n, STAIR.run / n); }
	k.add(sb.build({step: M('#a89090')}, {cast: true}));
	for (const s of [-1, 1]) k.mesh(new THREE.CylinderGeometry(0.04, 0.04, Math.hypot(STAIR.run, STAIR.rise), 8), M('#c8a040', {spec: 0.3}), [s * 1.2, 1.0 + STAIR.rise / 2, z1 + STAIR.run / 2], [PI / 2 - Math.atan2(STAIR.rise, STAIR.run), 0, 0]);
	{ const sl = new THREE.PointLight('#ffd8a8', 22, 14, 1.4); sl.position.set(0, 3.2, z1 - 1.5); k.add(sl); lamps.push(sl); }
	// торцевая стена у лестницы с проёмом 3 м
	for (const s of [-1, 1]) { const fw = k.mesh(new THREE.PlaneGeometry(w / 2 - 0.9, h + 2), rockM, [s * (w / 4 + 0.75), (h + 2) / 2 - 0.5, z1 + 0.05], [0, PI, 0], false); fw.castShadow = false; }
	{ const ln = k.mesh(new THREE.PlaneGeometry(3.2, 4), rockM, [0, 4.6 + 2, z1 + 0.05], [0, PI, 0], false); ln.castShadow = false; }
	// стены шахты лестницы
	for (const s of [-1, 1]) { const sw = k.mesh(new THREE.PlaneGeometry(STAIR.run + 4, STAIR.rise + 8), rockM, [s * 1.5, STAIR.rise / 2 + 1.5, z1 + STAIR.run / 2], [0, -s * PI / 2, 0], false); sw.castShadow = false; }
	const roof = k.mesh(new THREE.PlaneGeometry(3.2, STAIR.run + 6), rockM, [0, STAIR.rise + 3.4, z1 + STAIR.run / 2], [PI / 2 - Math.atan2(STAIR.rise, STAIR.run), 0, 0], false); roof.castShadow = false;
	const door = new THREE.Group(); door.position.set(0, STAIR.rise, z1 + STAIR.run + 0.6); k.add(door);
	{ const dt = (() => { const [c, x] = canvas(256, 512); const rr = rng(8); x.fillStyle = '#8a5a3a'; x.fillRect(0, 0, 256, 512); dryBrush(x, 0, 0, 256, 512, ['#a8683a', '#6a3a2a', '#c87a3a'], 500, rr, {ang: Math.PI / 2, len: 60, th: 8, alpha: 0.3}); for (let i = 0; i < 20; i++) stain(x, rr() * 256, rr() * 512, 10 + rr() * 30, '#c8702a', 0.35, rr); return tex(c, {repeat: false}); })();
		const d = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.4, 0.12), M('#ffffff', {map: dt})); d.position.y = 1.2; d.castShadow = true; door.add(d);
		const lt = new THREE.PointLight('#fff4e0', 30, 10, 1.4); lt.position.set(0, 2.2, -1.4); door.add(lt); lamps.push(lt); }
	// потерянная кроссовка (на лестнице на полпути)
	const shoe = new THREE.Group(); shoe.visible = false; k.add(shoe);
	{ const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.18, 4, 10), M('#e8e2d6')); s.rotation.x = PI / 2; s.scale.set(1.2, 1, 0.8); s.position.y = 0.05; s.castShadow = true; shoe.add(s); const sole = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.03, 0.3), M('#d85a30')); sole.position.y = 0.015; shoe.add(sole); }
	const sweat = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1), new THREE.MeshBasicMaterial({map: pt, transparent: true, depthWrite: false})); sweat.rotation.x = -PI / 2; sweat.position.set(3.4, 0.02, -2); sweat.renderOrder = 3; k.add(sweat);
	(k.loc as any).tun = {belt, trackTex: tt, puddles, ripples, mattress, panel, tendon, crack, eye, lamps, door, shoe, sweat} as TunParts;
	k.loc.tick = (T) => { void T; };
	void stain; void shade;
});
export const tunParts = (L: any) => L.tun as TunParts;
/** лента: положение (м, растёт = лента уехала назад в -Z), гладкость луж 0..1 (1 = зеркало, 0 = рябь) */
export function belt(L: any, s: number, calm = 0, T = 0) {
	const P = tunParts(L);
	P.trackTex.offset.y = -s / 6;            // repeat L/6: одна плитка = 6 м
	const span = TUN.z1 - TUN.z0 - 6;
	P.puddles.forEach((p, i) => { const z0 = TUN.z0 + 3 + i * span / 14; const z = TUN.z0 + 3 + ((((z0 - TUN.z0 - 3 - s) % span) + span) % span); p.position.z = z; P.ripples[i].position.z = z;
		const rr = P.ripples[i]; (rr.material as THREE.MeshBasicMaterial).opacity = 1 - calm; rr.scale.setScalar(0.8 + 0.3 * Math.sin(T * 7 + i)); rr.rotation.z = T * 0.5 + i; });
}
/** рывок ленты: 0 → 1 за время рывка; e — сглаженный профиль (резкий старт, плавная остановка) */
export const tugS = (t: number, dur = 0.7, len = 2.6) => { const u = Math.min(1, Math.max(0, t / dur)); return len * (1 - Math.pow(1 - u, 3)); };
void Batch; void signTex; void inkLine; void dryBrush;
