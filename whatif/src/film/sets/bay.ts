// Финал вперёд: узкая коса мокрого песка через залив в отлив. Море с двух сторон, пена, лужи, следы,
// два утонувших полицейских мотоцикла, горы на горизонте. За героем — Beans и малыши (зверь из film/beast.ts).
import * as THREE from 'three';
import {defineLocation, tiledPlane, canvas, tex, rng, shade, inkLine, dryBrush, stain, toon, Batch, decalPlane, signTex} from '../../kit/location';
import {makeBeast, Beast} from '../beast';
import {makeMoto, Moto} from '../props';

export const RUN_V = 16;                              // м/с, «экранная» скорость бега
export const heroZ = (T: number) => -600 + RUN_V * T;  // герой бежит в +Z по оси косы (x = 0)
export const SAND_W = 22;

function sandTex(seed: number) {
	const S = 1024; const [c, x] = canvas(S, S); const r = rng(seed);
	const g = x.createLinearGradient(0, 0, S, 0); g.addColorStop(0, '#b89880'); g.addColorStop(0.5, '#d4b494'); g.addColorStop(1, '#b89880');
	x.fillStyle = g; x.fillRect(0, 0, S, S);
	dryBrush(x, 0, 0, S, S, ['#c8a888', '#e2c4a0', '#a88a74'], 1400, r, {ang: Math.PI / 2, len: 120, th: 8, alpha: 0.14});
	// рябь отлива: волнистые линии поперёк
	for (let i = 0; i < 38; i++) { const y = (i / 38) * S + r() * 8; const pts: [number, number][] = []; for (let k = 0; k <= 16; k++) pts.push([(k / 16) * S, y + Math.sin(k * 1.1 + i) * 6]); inkLine(x, pts, 2.2, r, {col: 'rgba(120,90,80,0.28)', wob: 2}); }
	// лужи: отражают закатное небо
	for (let i = 0; i < 16; i++) {
		const u = S * (0.15 + r() * 0.7), v = r() * S, rx = 30 + r() * 90, ry = 12 + r() * 30;
		const pg = x.createLinearGradient(u, v - ry, u, v + ry); pg.addColorStop(0, '#f8c8a0'); pg.addColorStop(1, '#c890a8');
		x.fillStyle = pg; x.beginPath(); x.ellipse(u, v, rx, ry, 0, 0, Math.PI * 2); x.fill();
		x.fillStyle = 'rgba(255,240,220,0.6)'; x.fillRect(u - rx * 0.5, v - 2, rx * 0.7, 3);
		const pts: [number, number][] = []; for (let k = 0; k <= 20; k++) { const a = (k / 20) * Math.PI * 2; pts.push([u + Math.cos(a) * rx, v + Math.sin(a) * ry]); }
		inkLine(x, pts, 2, r, {col: 'rgba(90,60,70,0.45)', wob: 2});
	}
	for (let i = 0; i < 30; i++) stain(x, r() * S, r() * S, 10 + r() * 30, '#8a6a5a', 0.15, r);
	// ракушки, водоросли
	for (let i = 0; i < 60; i++) { x.fillStyle = r() < 0.5 ? '#f4ece0' : '#5a7a4a'; x.beginPath(); x.ellipse(r() * S, r() * S, 3 + r() * 4, 2 + r() * 2, r() * 3, 0, 7); x.fill(); }
	return tex(c);
}
function seaTex(seed: number) {
	const S = 1024; const [c, x] = canvas(S, S); const r = rng(seed);
	const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#5a7ab8'); g.addColorStop(1, '#4a6aa8');
	x.fillStyle = g; x.fillRect(0, 0, S, S);
	dryBrush(x, 0, 0, S, S, ['#7a8ac8', '#3a5a98', '#e8a890'], 900, r, {ang: 0, len: 140, th: 6, alpha: 0.16});
	// блики заката — короткие горизонтальные мазки
	for (let i = 0; i < 260; i++) { x.fillStyle = r() < 0.6 ? 'rgba(255,200,150,0.55)' : 'rgba(255,240,210,0.7)'; x.fillRect(r() * S, r() * S, 10 + r() * 40, 2 + r() * 2); }
	for (let i = 0; i < 50; i++) { const u = r() * S, v = r() * S, w = 40 + r() * 80; inkLine(x, [[u, v], [u + w * 0.5, v - 5], [u + w, v]], 2, r, {col: 'rgba(30,40,80,0.35)', wob: 2}); }
	return tex(c);
}
function shallowTex(seed: number) {
	const S = 512; const [c, x] = canvas(S, S); const r = rng(seed);
	x.fillStyle = '#7ab0b8'; x.fillRect(0, 0, S, S);
	dryBrush(x, 0, 0, S, S, ['#9ac8c0', '#5a90a8', '#f0c0a0'], 500, r, {ang: Math.PI / 2, len: 100, th: 6, alpha: 0.2});
	for (let i = 0; i < 60; i++) { x.fillStyle = 'rgba(255,230,200,0.45)'; x.fillRect(r() * S, r() * S, 3, 18 + r() * 30); }
	return tex(c);
}
function foamTex(seed: number) {
	const W = 1024, H = 128; const [c, x] = canvas(W, H); const r = rng(seed);
	x.clearRect(0, 0, W, H);
	for (let i = 0; i < 3; i++) {
		x.fillStyle = i ? 'rgba(255,250,240,0.75)' : 'rgba(255,252,246,0.95)';
		x.beginPath(); x.moveTo(0, H); for (let k = 0; k <= 64; k++) x.lineTo((k / 64) * W, H * (0.35 + i * 0.2) + Math.sin(k * 0.8 + i * 2) * 10 + r() * 8); x.lineTo(W, H); x.fill();
	}
	const pts: [number, number][] = []; for (let k = 0; k <= 64; k++) pts.push([(k / 64) * W, H * 0.35 + Math.sin(k * 0.8) * 10]);
	inkLine(x, pts, 3, r, {col: 'rgba(60,70,110,0.6)'});
	for (let i = 0; i < 80; i++) { x.fillStyle = 'rgba(255,255,255,0.9)'; x.beginPath(); x.arc(r() * W, H * (0.2 + r() * 0.3), 2 + r() * 4, 0, 7); x.fill(); }
	return tex(c);
}
export function mountainRing(radius: number, height: number, seed: number, col: string, snow = false) {
	const W = 8192, Hc = 512; const [c, x] = canvas(W, Hc); const r = rng(seed);
	x.clearRect(0, 0, W, Hc); x.fillStyle = col; x.beginPath(); x.moveTo(0, Hc);
	let y = Hc * 0.6; const pk: [number, number][] = [];
	for (let px = 0; px <= W; px += 24) { y += (r() - 0.5) * 60; y = Math.max(Hc * 0.08, Math.min(Hc * 0.85, y)); x.lineTo(px, y); pk.push([px, y]); }
	x.lineTo(W, Hc); x.fill();
	if (snow) { x.fillStyle = 'rgba(255,236,226,0.85)'; for (const [px, py] of pk) if (py < Hc * 0.3) { x.beginPath(); x.moveTo(px - 30, py + 40); x.lineTo(px, py); x.lineTo(px + 30, py + 40); x.fill(); } }
	dryBrush(x, 0, 0, W, Hc, [shade(col, 0.1), shade(col, -0.1)], 2000, r, {ang: Math.PI / 2, len: 60, th: 8, alpha: 0.18});
	const t = tex(c, {repeat: false}); t.wrapS = THREE.RepeatWrapping;
	const m = new THREE.MeshBasicMaterial({map: t, transparent: true, alphaTest: 0.5, side: THREE.BackSide, fog: true});
	const me = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 96, 1, true), m); me.position.y = height / 2 - 4; me.layers.set(1); return me;
}

export type BayParts = {beans: Beast; babies: Beast[]; motos: Moto[]; wrecks: THREE.Group[]};
export const useBay = defineLocation('bay', [3000, 0, 0], (k) => {
	const PI = Math.PI;
	// море и мелководье
	const sea = seaTex(3); const seaM = toon('#ffffff', {map: sea, rim: 0}); seaM.userData.celPaint = 0;
	k.mesh(tiledPlane(3600, 3600, 40), seaM, [0, -0.35, 0], [-PI / 2, 0, 0], false);
	const sh = shallowTex(5); const shM = toon('#ffffff', {map: sh, rim: 0, transparent: true, opacity: 0.92}); shM.userData.celPaint = 0;
	k.mesh(tiledPlane(SAND_W + 26, 3200, 16), shM, [0, -0.12, 0], [-PI / 2, 0, 0], false);
	// песок: полоса + неровный край (рваные бугры вдоль краёв)
	const sandM = toon('#ffffff', {map: sandTex(7), rim: 0});
	k.mesh(tiledPlane(SAND_W, 3200, 22), sandM, [0, 0, 0], [-PI / 2, 0, 0], false);
	const b = new Batch(); const r = rng(11);
	for (let z = -1600; z < 1600; z += 6) for (const s of [-1, 1]) {
		const w = 3 + r() * 5;
		b.add('sandEdge', new THREE.CylinderGeometry(w, w + 1.2, 0.3, 10), new THREE.Matrix4().makeTranslation(s * (SAND_W / 2 + (r() - 0.3) * 2.5), -0.13, z + r() * 3));
	}
	// камни и плавник, ракушечник на краях
	for (let z = -1600; z < 1600; z += 23) { const s = r() < 0.5 ? -1 : 1; b.add('rock', new THREE.DodecahedronGeometry(0.3 + r() * 0.6, 0), new THREE.Matrix4().compose(new THREE.Vector3(s * (SAND_W / 2 - 1 - r() * 2), 0.05, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(r(), r(), r())), new THREE.Vector3(1.3, 0.6, 1))); }
	for (let z = -1600; z < 1600; z += 37) { const s = r() < 0.5 ? -1 : 1; b.cyl('drift', s * (SAND_W / 2 - 2 - r() * 3), 0.12, z, 0.12, 0.16, 3 + r() * 3, 7, PI / 2, r() * 2 - 1); }
	// столбики-вешки старой дороги по одной стороне
	for (let z = -1600; z < 1600; z += 30) { b.cyl('pole', -SAND_W / 2 - 4, 0.6, z, 0.12, 0.14, 2.4, 8); b.box('pole', -SAND_W / 2 - 4, 1.6, z, 0.45, 0.12, 0.1); }
	k.add(b.build({sandEdge: toon('#c4a488', {rim: 0}), rock: toon('#6a5a68'), drift: toon('#8a6a5a'), pole: toon('#5a4a50')}, {cast: true}));
	// пена вдоль краёв (живёт от T)
	const foam = foamTex(9); const fm = toon('#ffffff', {map: foam, transparent: true, depthWrite: false, rim: 0}); fm.userData.celPaint = 0;
	for (const s of [-1, 1]) { const f = k.mesh(tiledPlane(4, 3200, 4), fm, [s * (SAND_W / 2 + 2.6), -0.08, 0], [-PI / 2, 0, s > 0 ? PI / 2 * 0 : 0], false); f.layers.set(1); f.renderOrder = 2; f.rotation.z = s > 0 ? PI : 0; k.loc.parts['foam' + s] = f; }
	// горы на горизонте и далёкий берег
	k.add(mountainRing(900, 120, 4, '#7a6a9a', true));
	k.add(mountainRing(700, 70, 9, '#8a6a8a'));
	// знак-вешка «30 MI» на краю косы (цифра в мире)
	const sg = decalPlane(signTex('LOW TIDE ROUTE  ·  30 MI', 3.6, 0.6, {bg: '#2a4a6a', fg: '#fff0d8', seed: 4}), 3.6, 0.6); sg.position.set(-SAND_W / 2 - 3.6, 2.6, -470); sg.rotation.y = PI / 2; k.add(sg);
	k.box(0.15, 3.0, 0.15, '#4a3a40', [-SAND_W / 2 - 3.6, 0, -471.6]); k.box(0.15, 3.0, 0.15, '#4a3a40', [-SAND_W / 2 - 3.6, 0, -468.4]);
	// Beans и малыши
	const beans = makeBeast({seed: 21, rx: 38, ry: 27, rz: 100, hip: 40, skin: '#e8a08a', belly: '#f8e2c4', stripe: '#c87a72', moss: 0.15, head: 0.8, eye: 0.32, baby: true});
	k.add(beans.g);
	const babies: Beast[] = [];
	const bcol = ['#d8a090', '#e8b098', '#c89088', '#e0a8a0', '#d89a80'];
	for (let i = 0; i < 5; i++) { const s = 0.45 + (i % 3) * 0.12; const bb = makeBeast({seed: 30 + i, rx: 38 * s, ry: 27 * s, rz: 100 * s, hip: 40 * s, skin: bcol[i], belly: '#f4dcc0', stripe: shade(bcol[i], -0.15), moss: 0.1, head: 0.8, eye: 0.3, baby: true}); k.add(bb.g); babies.push(bb); }
	// мотоциклы: третий (с Dash) — живой; первые два — утонули у края косы
	const motos = [makeMoto('3')]; k.add(motos[0].g);
	// секундомер на руле третьего мотоцикла: «11:02» (цифра в мире)
	const sw = new THREE.Group(); sw.position.set(-0.2, 1.0, 0.42); sw.rotation.set(-0.7, Math.PI, 0, 'YXZ'); motos[0].g.add(sw);
	const swb = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.04), toon('#2a2830')); swb.castShadow = true; sw.add(swb);
	const swd = decalPlane(signTex('11:02', 0.14, 0.08, {bg: '#c8e0b0', fg: '#1a2a1a', seed: 2, font: 'Montserrat', ppm: 3200}), 0.135, 0.075); swd.position.z = 0.021; sw.add(swd);
	const swr = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 12), toon('#c8ccd6')); swr.position.set(0, 0.07, 0); sw.add(swr);
	const wrecks: THREE.Group[] = [];
	for (const [lab, x, z, rz] of [['1', 15, -598, 1.2], ['2', -13.5, -572, -1.4]] as [string, number, number, number][]) { const m = makeMoto(lab); m.g.position.set(x, -0.55, z); m.g.rotation.set(0.3, 0.6, rz); k.add(m.g); wrecks.push(m.g); }
	k.loc.parts.beans = beans.g;
	(k.loc as any).bay = {beans, babies, motos, wrecks} as BayParts;
	k.loc.tick = (T) => { sea.offset.set(T * 0.004, T * 0.01); foam.offset.set(0, T * 0.05); };
});
export const bayParts = (L: any) => L.bay as BayParts;
