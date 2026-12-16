// Салон автобуса №9 (дедушкин маршрут). Локальные координаты от [1800,0,0]: салон вдоль X, кабина водителя в +X, дверь справа спереди (+Z).
// Окна показывают бегущую улицу (offset от T), режим depot — пыль, паутина, ночь в депо за окнами.
import * as THREE from 'three';
import {defineLocation, signTex, decalPlane, Batch, toon, canvas, tex, rng, inkLine, dryBrush, shade} from '../../kit/location';
import {cityMats} from '../../engine/sets/city';
import {ticketTex} from '../props2';

const PI = Math.PI;
export const BUS_L = 11, BUS_W = 2.5, BUS_H = 2.35;
/** места: [x, z] сиденья (сидящий смотрит в +X) */
export const BSEATS: [number, number][] = [];
for (let i = 0; i < 7; i++) for (const z of [-0.85, -0.42, 0.42, 0.85]) BSEATS.push([-4.4 + i * 0.95, z]);
export const DRIVER: [number, number] = [4.55, -0.55];   // кресло водителя
export const PUNCH: [number, number] = [3.7, 0.95];      // компостер у двери
type BusRig = {street: THREE.Texture[]; dust: THREE.Object3D[]; clean: THREE.Object3D[]; streetM: THREE.MeshBasicMaterial[]; depotWall: THREE.Object3D[]; lights: THREE.MeshBasicMaterial[]; wheel: THREE.Object3D; ticketsWall?: THREE.Object3D};
let RIG: BusRig | null = null;

function moquette() {   // ткань сидений: синяя с жёлто-красным узором
	const [c, x] = canvas(256, 256); const r = rng(5);
	x.fillStyle = '#2f4f8f'; x.fillRect(0, 0, 256, 256);
	for (let i = 0; i < 40; i++) { x.fillStyle = ['#f2c040', '#d8423a', '#6ac0d8'][i % 3]; const u = r() * 256, v = r() * 256; x.save(); x.translate(u, v); x.rotate(r() * PI); x.fillRect(-10, -3, 20, 6); x.restore(); }
	dryBrush(x, 0, 0, 256, 256, ['#3a5aa0', '#243e74'], 300, r, {len: 10, th: 2, alpha: 0.4});
	return tex(c);
}
function streetStrip(seed: number, night = false) {   // бегущая улица за окном
	const W = 2048, H = 512; const [c, x] = canvas(W, H); const r = rng(seed);
	const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, night ? '#1a1e40' : '#9ac8f0'); g.addColorStop(1, night ? '#3a3060' : '#f8e0c0'); x.fillStyle = g; x.fillRect(0, 0, W, H);
	let u = 0;
	while (u < W) { const w = 120 + r() * 180, h = 220 + r() * 250; const col = ['#d88a6a', '#e8c890', '#a8b8d0', '#c89ab8', '#9ac0a0', '#e8a868'][Math.floor(r() * 6)];
		x.fillStyle = night ? shade(col, -0.6) : col; x.fillRect(u, H - h, w, h);
		for (let wy = H - h + 20; wy < H - 70; wy += 40) for (let wx = u + 14; wx < u + w - 24; wx += 34) { x.fillStyle = night ? (r() < 0.5 ? '#ffd880' : '#2a2a40') : (r() < 0.3 ? '#fff6d8' : '#4a5a7a'); x.fillRect(wx, wy, 18, 24); }
		if (r() < 0.4) { x.fillStyle = night ? '#ff7a5a' : ['#e86a5a', '#5aa0d8', '#f2c040'][Math.floor(r() * 3)]; x.fillRect(u + 6, H - 110, w - 12, 26); }
		inkLine(x, [[u, H], [u, H - h], [u + w, H - h], [u + w, H]], 4, r);
		u += w + 4; if (r() < 0.25) { x.fillStyle = night ? '#1a3020' : '#5a9a4a'; x.beginPath(); x.arc(u + 40, H - 140, 60, 0, 7); x.fill(); x.fillStyle = '#5a3a2a'; x.fillRect(u + 34, H - 90, 12, 90); u += 90; } }
	x.fillStyle = night ? '#2a2a3a' : '#7a7480'; x.fillRect(0, H - 40, W, 40);
	if (night) for (let i = 0; i < 10; i++) { x.fillStyle = 'rgba(255,220,120,0.25)'; x.beginPath(); x.arc(r() * W, H - 160, 40, 0, 7); x.fill(); }
	const t = tex(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(0.5, 1); return t;
}
function routeMapTex() {   // схема маршрута над окнами: 47 остановок
	const W = 2048, H = 128; const [c, x] = canvas(W, H); const r = rng(9);
	x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, W, H);
	x.fillStyle = '#e2a52c'; x.fillRect(40, 58, W - 80, 12);
	const names = ['BAKERY', 'FOUNTAIN', 'SCHOOL', 'HOSPITAL', 'PET SHOP', 'PARK', 'MARKET', 'LIBRARY', 'TV STUDIO'];
	for (let i = 0; i < 47; i++) { const u = 40 + i * ((W - 80) / 46); x.fillStyle = '#fff'; x.beginPath(); x.arc(u, 64, 10, 0, 7); x.fill(); x.strokeStyle = '#2a1f2e'; x.lineWidth = 4; x.stroke();
		if (i % 6 === 0) { x.fillStyle = '#2a1f2e'; x.font = '800 18px Montserrat'; x.textAlign = 'center'; x.fillText(names[(i / 6) | 0] ?? '', u, 108); } }
	x.fillStyle = '#2a1f2e'; x.font = '900 30px Montserrat'; x.textAlign = 'left'; x.fillText('ROUTE 9 · 47 STOPS', 40, 36);
	inkLine(x, [[2, 2], [W - 2, 2], [W - 2, H - 2], [2, H - 2], [2, 2]], 4, r);
	return tex(c, {repeat: false});
}
function adTex(i: number) { const ads = [['FRESH BUNS', 'BAKERY · STOP 1'], ['LOST? ASK', 'A DRIVER'], ['MIND MASTERS', 'TONIGHT 8PM'], ['PET SHOP', 'GOLDFISH SALE']];
	const cols = ['#f2c040', '#6ac0d8', '#c070c0', '#e86a5a']; const [c, x] = canvas(512, 160); x.fillStyle = cols[i % 4]; x.fillRect(0, 0, 512, 160);
	x.fillStyle = '#2a1f2e'; x.textAlign = 'center'; x.font = '900 52px Montserrat'; x.fillText(ads[i % 4][0], 256, 70); x.font = '700 30px Montserrat'; x.fillText(ads[i % 4][1], 256, 120);
	inkLine(x, [[3, 3], [509, 3], [509, 157], [3, 157], [3, 3]], 5, rng(i)); return tex(c, {repeat: false}); }

export const useBus9 = defineLocation('bus9', [1800, 0, 0], (k) => {
	const b = new Batch(); const r = rng(77);
	const shell = (m: THREE.Mesh) => { m.castShadow = false; return m; };
	const L = BUS_L, W = BUS_W, H = BUS_H;
	// пол: резина с рифлением
	{ const [c, x] = canvas(512, 512); x.fillStyle = '#4a4650'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 64; i++) for (let j = 0; j < 64; j++) { x.fillStyle = (i + j) % 2 ? '#56525c' : '#423e48'; x.fillRect(i * 8 + 2, j * 8 + 2, 4, 4); }
		const t = tex(c); t.repeat.set(L / 1.5, W / 1.5); shell(k.mesh(new THREE.PlaneGeometry(L, W), toon('#ffffff', {map: t}), [0, 0, 0], [-PI / 2, 0, 0], false));
		b.box('#e2a52c', 0, 0.005, 0, L, 0.01, 0.06); }
	// корпус: стены ниже окон, простенки, над окнами, крыша (без теней — внутри светло)
	const wallM = toon('#e8e0d0'), panelM = toon('#d8423a'), ceilM = toon('#f4f0e6');
	for (const s of [-1, 1]) {
		shell(k.mesh(new THREE.BoxGeometry(L, 0.95, 0.08), wallM, [0, 0.475, s * W / 2]));
		shell(k.mesh(new THREE.BoxGeometry(L, 0.1, 0.1), panelM, [0, 0.9, s * (W / 2 - 0.02)]));
		shell(k.mesh(new THREE.BoxGeometry(L, 0.45, 0.08), wallM, [0, H - 0.225, s * W / 2]));
		for (let i = 0; i <= 8; i++) shell(k.mesh(new THREE.BoxGeometry(0.09, 1.0, 0.1), toon('#d8d0c0'), [-L / 2 + 0.3 + i * ((L - 1.6) / 8), 1.42, s * W / 2]));
		// стекло окон
		const gl = new THREE.Mesh(new THREE.PlaneGeometry(L, 1.0), new THREE.MeshBasicMaterial({color: '#cfe8ff', transparent: true, opacity: 0.12, depthWrite: false})); gl.position.set(0, 1.42, s * (W / 2 - 0.01)); gl.rotation.y = s > 0 ? PI : 0; gl.layers.set(1); k.add(gl);
		// схема маршрута и реклама над окнами
		const rm = decalPlane(routeMapTex(), 4.4, 0.28); rm.position.set(-1.2, H - 0.25, s * (W / 2 - 0.05)); rm.rotation.y = s > 0 ? PI : 0; k.add(rm);
		for (let i = 0; i < 2; i++) { const ad = decalPlane(adTex(i + (s > 0 ? 2 : 0)), 1.1, 0.34); ad.position.set(2.0 + i * 1.3, H - 0.25, s * (W / 2 - 0.05)); ad.rotation.y = s > 0 ? PI : 0; k.add(ad); } }
	shell(k.mesh(new THREE.BoxGeometry(L, 0.06, W + 0.1), ceilM, [0, H + 0.03, 0]));
	shell(k.mesh(new THREE.BoxGeometry(0.08, H, W), wallM, [-L / 2, H / 2, 0]));
	// заднее окно
	{ const bw = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.8), new THREE.MeshBasicMaterial({color: '#9ac8f0'})); bw.position.set(-L / 2 + 0.05, 1.45, 0); bw.rotation.y = PI / 2; k.add(bw); }
	// светильники вдоль потолка
	const lights: THREE.MeshBasicMaterial[] = [];
	for (const s of [-1, 1]) { const lm = new THREE.MeshBasicMaterial({color: '#fff8e0'}); lights.push(lm); const l = new THREE.Mesh(new THREE.BoxGeometry(L - 1.4, 0.03, 0.18), lm); l.position.set(-0.4, H - 0.02, s * 0.55); k.add(l); }
	// поручни: вертикальные жёлтые, горизонтальные под потолком, ремешки
	const yel = toon('#f2c040', {spec: 0.8}); const pole = new THREE.CylinderGeometry(0.022, 0.022, H, 10);
	for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const x = -4.0 + i * 0.95; k.mesh(pole, yel, [x, H / 2, s * 0.26]);
		const btn = k.mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 12), toon('#d8302a'), [x, 1.2, s * 0.26 + s * 0.03], [0, 0, PI / 2]); void btn; }
	for (const s of [-1, 1]) { k.mesh(new THREE.CylinderGeometry(0.02, 0.02, L - 1.5, 10), yel, [-0.5, H - 0.3, s * 0.42], [0, 0, PI / 2]);
		for (let i = 0; i < 14; i++) { const x = -5 + i * 0.66; const strap = new THREE.Group(); strap.position.set(x, H - 0.3, s * 0.42); k.add(strap);
			const st = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.012), toon('#2a2a3a')); st.position.y = -0.11; strap.add(st);
			const ring = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 14), toon('#f4f0e8')); ring.position.y = -0.27; strap.add(ring); strap.rotation.x = (r() - 0.5) * 0.15; } }
	// сиденья
	const fab = toon('#ffffff', {map: moquette()}); const frame = toon('#8a8a96', {spec: 0.6});
	for (const [x, z] of BSEATS) {
		k.mesh(new THREE.BoxGeometry(0.44, 0.1, 0.4), fab, [x, 0.46, z]);
		const bk = k.mesh(new THREE.BoxGeometry(0.08, 0.55, 0.4), fab, [x - 0.22, 0.78, z]); bk.rotation.z = -0.08;
		k.mesh(new THREE.BoxGeometry(0.06, 0.06, 0.4), frame, [x - 0.24, 1.07, z]);
		k.mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 6), frame, [x, 0.2, z]);
		k.mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.12, 8), toon('#c8ccd6'), [x - 0.24, 1.12, z + (z > 0 ? -0.15 : 0.15)]); }
	// кабина: перегородка, приборная панель, руль, кресло, компостер, касса
	b.box('#c8c0b0', 3.95, 0.625, -0.55, 0.06, 1.25, 1.3);
	const dash = k.mesh(new THREE.BoxGeometry(0.5, 0.35, W - 0.2), toon('#2a2a34'), [5.2, 0.95, 0]); dash.rotation.z = 0.35;
	{ const [c, x] = canvas(512, 128); x.fillStyle = '#1a1a22'; x.fillRect(0, 0, 512, 128); for (let i = 0; i < 4; i++) { x.strokeStyle = '#e8e4da'; x.lineWidth = 4; x.beginPath(); x.arc(60 + i * 110, 70, 40, 0, 7); x.stroke(); x.strokeStyle = '#ff6a3a'; x.beginPath(); x.moveTo(60 + i * 110, 70); x.lineTo(60 + i * 110 + 30 * Math.cos(-0.5 - i), 70 + 30 * Math.sin(-0.5 - i)); x.stroke(); }
		const g = decalPlane(tex(c, {repeat: false}), 0.9, 0.22); g.position.set(5.0, 1.13, -0.55); g.rotation.set(0, -PI / 2, 0); g.rotateX(-0.6); k.add(g); }
	const wheel = new THREE.Group(); wheel.position.set(4.95, 1.05, DRIVER[1]); wheel.rotation.z = 0.6; k.add(wheel);
	{ const w = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 8, 28), toon('#1e1a22')); w.rotation.y = PI / 2; wheel.add(w);
		for (let i = 0; i < 3; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.2, 0.02), toon('#3a3a44')); sp.rotation.x = (i * 2 * PI) / 3; sp.position.set(0, 0, 0); sp.translateY(0.1); wheel.add(sp); }
		const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 14), toon('#e2a52c')); hub.rotation.z = PI / 2; wheel.add(hub); }
	k.mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 8), toon('#3a3a44'), [5.12, 0.72, DRIVER[1]], [0, 0, 0.6]);
	k.box(0.5, 0.45, 0.5, '#2a2a34', [DRIVER[0], 0, DRIVER[1]]);
	k.box(0.5, 0.12, 0.5, toon('#3a3a48'), [DRIVER[0], 0.45, DRIVER[1]]);
	{ const bk = k.box(0.1, 0.7, 0.5, toon('#3a3a48'), [DRIVER[0] - 0.24, 0.5, DRIVER[1]]); bk.rotation.z = -0.12; }
	// лобовое стекло и улица впереди
	{ const ws = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.1, 1.1), new THREE.MeshBasicMaterial({color: '#bfe0ff'})); ws.position.set(L / 2 + 0.3, 1.5, 0); ws.rotation.y = -PI / 2; k.add(ws); }
	// компостер: оранжевая коробка на стойке
	k.mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 8), yel, [PUNCH[0], 0.55, PUNCH[1]]);
	k.box(0.2, 0.26, 0.14, toon('#e86a2a', {spec: 0.5}), [PUNCH[0], 1.05, PUNCH[1]]);
	{ const [c, x] = canvas(128, 160); x.fillStyle = '#e86a2a'; x.fillRect(0, 0, 128, 160); x.fillStyle = '#1a1a22'; x.fillRect(20, 30, 88, 14); x.fillStyle = '#fff'; x.font = '900 22px Montserrat'; x.textAlign = 'center'; x.fillText('PUNCH', 64, 90); x.fillText('HERE', 64, 116);
		const d = decalPlane(tex(c, {repeat: false}), 0.18, 0.23); d.position.set(PUNCH[0] - 0.105, 1.18, PUNCH[1]); d.rotation.y = -PI / 2; k.add(d); }
	// дверь-гармошка (+Z, перед)
	for (let i = 0; i < 4; i++) { const d = k.box(0.22, 2.0, 0.05, toon(i % 2 ? '#c8c0b0' : '#b8b0a0'), [3.55 + i * 0.22, 0.02, W / 2 - 0.02]); d.rotation.y = (i % 2 ? 1 : -1) * 0.25; }
	// табло «9» и маршрута над лобовым
	{ const s9 = decalPlane(signTex('9 · BAKERY → TV STUDIO', 1.8, 0.2, {bg: '#1a1a22', fg: '#ffb84a', seed: 2}), 1.8, 0.2); s9.position.set(L / 2 - 0.15, H - 0.15, 0); s9.rotation.y = -PI / 2; k.add(s9); }
	// мелочи: билетики на полу, газета, табличка «НЕ ОТВЛЕКАТЬ ВОДИТЕЛЯ», огнетушитель
	for (let i = 0; i < 9; i++) { const t = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.05), toon('#ffffff', {map: ticketTex(i * 37 + 3)})); t.rotation.set(-PI / 2, 0, r() * 6); t.position.set(-4 + r() * 7, 0.006, (r() - 0.5) * 0.4); t.receiveShadow = true; k.add(t); }
	{ const nd = decalPlane(signTex('PLEASE DO NOT DISTRACT THE DRIVER', 1.0, 0.12, {bg: '#fbf6ea', fg: '#d8302a'}), 1.0, 0.12); nd.position.set(3.92, 1.15, -0.55); nd.rotation.y = -PI / 2; k.add(nd); }
	k.mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.4, 12), toon('#d8302a', {spec: 0.6}), [3.85, 0.3, -1.05]);
	// улица за окнами (бегущие полосы) и стена депо
	const streetM: THREE.MeshBasicMaterial[] = [], street: THREE.Texture[] = [];
	for (const s of [-1, 1]) { const t = streetStrip(s > 0 ? 3 : 4); street.push(t); const m = new THREE.MeshBasicMaterial({map: t}); streetM.push(m);
		const p = new THREE.Mesh(new THREE.PlaneGeometry(40, 10), m); p.position.set(0, 2.2, s * 4.5); p.rotation.y = s > 0 ? PI : 0; k.add(p); }
	const depotWall: THREE.Object3D[] = [];
	{ const [c, x] = canvas(1024, 512); x.fillStyle = '#2a2632'; x.fillRect(0, 0, 1024, 512); const rr = rng(4); for (let i = 0; i < 30; i++) for (let j = 0; j < 12; j++) { x.fillStyle = shade('#3a3442', (rr() - 0.5) * 0.2); x.fillRect(i * 36 + (j % 2) * 18, j * 44, 34, 40); }
		x.fillStyle = 'rgba(120,180,255,0.18)'; x.beginPath(); x.moveTo(600, 0); x.lineTo(760, 0); x.lineTo(900, 512); x.lineTo(500, 512); x.fill();
		x.fillStyle = '#e2a52c'; x.font = '900 70px Montserrat'; x.fillText('DEPOT 3', 80, 120);
		for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(30, 10), new THREE.MeshBasicMaterial({map: tex(c, {repeat: false})})); p.position.set(0, 2.2, s * 4.4); p.rotation.y = s > 0 ? PI : 0; k.add(p); depotWall.push(p); } }
	// пыль и паутина (режим depot)
	const dust: THREE.Object3D[] = [];
	{ const dm = new THREE.MeshBasicMaterial({color: '#c8b8a0', transparent: true, opacity: 0.35, depthWrite: false});
		for (const [x, z] of BSEATS) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.38), dm); d.rotation.x = -PI / 2; d.position.set(x, 0.515, z); d.layers.set(1); k.add(d); dust.push(d); }
		const [c, x] = canvas(256, 256); x.strokeStyle = 'rgba(240,240,250,0.7)'; x.lineWidth = 1.5; for (let i = 0; i < 10; i++) { x.beginPath(); x.moveTo(0, 0); x.lineTo(256 * Math.cos(i * 0.16), 256 * Math.sin(i * 0.16)); x.stroke(); } for (let rr = 30; rr < 256; rr += 30) { x.beginPath(); x.arc(0, 0, rr, 0, PI / 2); x.stroke(); }
		const cw = new THREE.MeshBasicMaterial({map: tex(c, {repeat: false}), transparent: true, depthWrite: false, side: THREE.DoubleSide});
		for (const [px, pz, ry] of [[-5.4, -1.2, 0], [3.9, 1.2, PI], [0.5, -1.2, 0], [-2.5, 1.2, PI]]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), cw); w.position.set(px, H - 0.36, pz); w.rotation.y = ry; w.layers.set(1); k.add(w); dust.push(w); } }
	k.add(b.build(cityMats().mats, {cast: true}));
	RIG = {street, streetM, dust, clean: [], depotWall, lights, wheel};
	k.loc.tick = (T) => bus9State(T, {});
});

/** state: speed — скорость улицы за окном (0 стоит), night — ночь, depot — пыль/депо, lights 0..1, shake — тряска (смех), wheel — поворот руля */
export function bus9State(T: number, o: {speed?: number; night?: boolean; depot?: boolean; lights?: number; wheel?: number; x0?: number} = {}) {
	const R = RIG; if (!R) return;
	const sp = o.speed ?? 1;
	R.street.forEach((t, i) => { t.offset.x = (o.x0 ?? 0) + T * 0.06 * sp * (i ? 1 : -1); });
	R.streetM.forEach((m) => { m.color.set(o.night ? '#46507a' : '#ffffff'); m.visible = !o.depot; });
	R.depotWall.forEach((p) => (p.visible = !!o.depot));
	R.dust.forEach((d) => (d.visible = !!o.depot));
	R.lights.forEach((m) => m.color.set(o.depot ? '#3a3a40' : new THREE.Color('#fff8e0').multiplyScalar(o.lights ?? 1)));
	R.wheel.rotation.x = o.wheel ?? Math.sin(T * 0.7) * 0.15;
}
export const bus9Rig = () => RIG;
