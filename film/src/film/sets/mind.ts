// «Город в голове»: улица вдоль X, канал с мостом, тысячи гигантских карт, застывших в воздухе рядами, маленький автобус №9.
// Локальные координаты, начало [1400, 0, 0]. Пол улицы y = 0, вода канала ниже.
import * as THREE from 'three';
import {defineLocation, tiledPlane, signTex, decalPlane, Batch, toon, canvas, tex, rng, inkLine, dryBrush} from '../../kit/location';
import {asphalt, pavers} from '../../engine/sets/paint';
import {tenement, cityMats} from '../../engine/sets/city';
import {cardAtlas, cardUV, glassMat} from '../props';
import {fountain, statue, clockFace, bakery} from './town';
import {rnd, clamp, eOut} from '../../engine/core';

const PI = Math.PI;
export const CANAL = [10, 16];                  // канал по X (поперёк улицы)
export const BUS_Z = 1.6;                       // полоса автобуса
const NC = 1000;
type MindRig = {cards: THREE.InstancedMesh; base: Float32Array; bus: THREE.Group; water: THREE.Texture; lights: THREE.MeshBasicMaterial[]; lampX: number[]; pools: THREE.Mesh[]; grow: THREE.Group[]; gpa: THREE.MeshBasicMaterial[]; stops: THREE.Group; umbrella: THREE.Group; sock: THREE.Group; clock: THREE.Object3D[]; harbor: THREE.Group; routes: THREE.Group};
let RIG: MindRig | null = null;

function waterTex() {
	const S = 512; const [c, x] = canvas(S, S); const r = rng(8);
	const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#6aa8c0'); g.addColorStop(1, '#4a86a8'); x.fillStyle = g; x.fillRect(0, 0, S, S);
	dryBrush(x, 0, 0, S, S, ['#9ad0e0', '#3a7090'], 400, r, {len: 70, th: 6, alpha: 0.14});
	for (let i = 0; i < 30; i++) { const u = r() * S, v = r() * S, w = 20 + r() * 50; inkLine(x, [[u, v], [u + w, v + (r() - 0.5) * 4]], 2.5, r, {col: 'rgba(230,248,255,0.6)', wob: 2}); }
	return tex(c);
}

// ---------- автобус №9: рисованные борта ----------
function busSideTex(flip: boolean) {
	const W = 1320, H = 456; const [c, x] = canvas(W, H); const r = rng(flip ? 3 : 4);
	if (flip) { x.translate(W, 0); x.scale(-1, 1); }
	x.fillStyle = '#f2b630'; x.fillRect(0, 0, W, H);
	const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(120,60,0,0.25)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
	// окна: перед справа (x→W = +X борта для flip=false)
	const win = (x0: number, w: number) => { x.fillStyle = '#2c3a5a'; x.fillRect(x0, 60, w, 170); const gg = x.createLinearGradient(x0, 60, x0 + w, 230); gg.addColorStop(0, 'rgba(140,190,240,0.55)'); gg.addColorStop(0.5, 'rgba(60,90,140,0.2)'); gg.addColorStop(1, 'rgba(150,200,240,0.4)'); x.fillStyle = gg; x.fillRect(x0, 60, w, 170);
		x.strokeStyle = 'rgba(255,255,255,0.75)'; x.lineWidth = 6; x.beginPath(); x.moveTo(x0 + w * 0.2, 70); x.lineTo(x0 + w * 0.05, 140); x.stroke(); x.lineWidth = 3; x.beginPath(); x.moveTo(x0 + w * 0.35, 70); x.lineTo(x0 + w * 0.2, 130); x.stroke();
		x.strokeStyle = '#2a2230'; x.lineWidth = 8; x.strokeRect(x0, 60, w, 170); x.lineWidth = 4; x.beginPath(); x.moveTo(x0, 120); x.lineTo(x0 + w, 120); x.stroke(); };
	for (let i = 0; i < 6; i++) win(40 + i * 170, 150);
	// дверь-гармошка у переднего края
	x.fillStyle = '#2c3a5a'; x.fillRect(1080, 50, 180, 380); x.strokeStyle = '#2a2230'; x.lineWidth = 8; x.strokeRect(1080, 50, 180, 380); x.beginPath(); x.moveTo(1170, 50); x.lineTo(1170, 430); x.stroke();
	x.fillStyle = 'rgba(150,200,240,0.35)'; x.fillRect(1090, 60, 70, 360); x.fillRect(1180, 60, 70, 360);
	// полоса и реклама
	x.fillStyle = '#d8423a'; x.fillRect(0, 262, 1060, 24); x.fillStyle = '#2f4f8f'; x.fillRect(0, 290, 1060, 8);
	x.fillStyle = '#fbf6ea'; x.fillRect(260, 318, 520, 96); x.strokeStyle = '#2a2230'; x.lineWidth = 6; x.strokeRect(260, 318, 520, 96);
	x.fillStyle = '#2a1f2e'; x.font = '900 46px Montserrat'; x.textAlign = 'center'; x.fillText('MIND CITY TRANSIT', 520, 370); x.font = '700 24px Montserrat'; x.fillText('ROUTE 9 · EVERY 10 MIN', 520, 402);
	// грязь и царапины снизу
	for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(80,50,20,${0.05 + r() * 0.1})`; x.fillRect(r() * W, 400 + r() * 56, 4 + r() * 30, 2 + r() * 6); }
	x.strokeStyle = '#2a2230'; x.lineWidth = 6; x.strokeRect(3, 3, W - 6, H - 6);
	return tex(c, {repeat: false});
}
function busFrontTex() {
	const W = 480, H = 456; const [c, x] = canvas(W, H);
	x.fillStyle = '#f2b630'; x.fillRect(0, 0, W, H);
	x.fillStyle = '#2c3a5a'; x.fillRect(30, 40, 420, 210); const g = x.createLinearGradient(30, 40, 450, 250); g.addColorStop(0, 'rgba(160,210,250,0.6)'); g.addColorStop(1, 'rgba(60,90,140,0.15)'); x.fillStyle = g; x.fillRect(30, 40, 420, 210);
	x.strokeStyle = 'rgba(255,255,255,0.8)'; x.lineWidth = 9; x.beginPath(); x.moveTo(120, 50); x.lineTo(60, 170); x.stroke(); x.lineWidth = 4; x.beginPath(); x.moveTo(160, 50); x.lineTo(110, 150); x.stroke();
	x.strokeStyle = '#2a2230'; x.lineWidth = 9; x.strokeRect(30, 40, 420, 210); x.beginPath(); x.moveTo(240, 40); x.lineTo(240, 250); x.stroke();
	x.fillStyle = '#2a2230'; x.fillRect(140, 320, 200, 70); x.fillStyle = '#5a5a66'; for (let i = 0; i < 6; i++) x.fillRect(150, 328 + i * 10, 180, 4);
	x.fillStyle = '#d8423a'; x.fillRect(0, 282, W, 22);
	x.strokeStyle = '#2a2230'; x.lineWidth = 6; x.strokeRect(3, 3, W - 6, H - 6);
	return tex(c, {repeat: false});
}
function busBackTex() {
	const W = 480, H = 456; const [c, x] = canvas(W, H); x.fillStyle = '#f2b630'; x.fillRect(0, 0, W, H);
	x.fillStyle = '#2c3a5a'; x.fillRect(80, 50, 320, 150); x.strokeStyle = '#2a2230'; x.lineWidth = 8; x.strokeRect(80, 50, 320, 150);
	for (const cx of [60, 420]) { x.fillStyle = '#d8302a'; x.fillRect(cx - 25, 300, 50, 70); x.strokeRect(cx - 25, 300, 50, 70); }
	x.fillStyle = '#2a1f2e'; x.font = '900 70px Montserrat'; x.textAlign = 'center'; x.fillText('9', 240, 300); x.strokeStyle = '#2a2230'; x.lineWidth = 6; x.strokeRect(3, 3, W - 6, H - 6);
	return tex(c, {repeat: false});
}

/** автобус №9 снаружи (кузов вдоль X, перед в +X), низ на y=0 */
export function makeBus(o: {dust?: boolean} = {}): THREE.Group {
	const bus = new THREE.Group();
	{ // свой мультяшный автобус (кузов вдоль X, перед в +X): рисованные борта, скругления, зеркала, дворники
		const Lb = 6.6, Hb = 2.7, Wb = 2.4, y0 = 0.42, hb = Hb - y0;
		const side = toon('#ffffff', {map: busSideTex(false), rim: 0.45}), side2 = toon('#ffffff', {map: busSideTex(true), rim: 0.45});
		const frontM = toon('#ffffff', {map: busFrontTex(), rim: 0.45}), backM = toon('#ffffff', {map: busBackTex(), rim: 0.45}), roofM = toon('#efe6d6');
		const body = new THREE.Mesh(new THREE.BoxGeometry(Lb, hb, Wb), [frontM, backM, roofM, toon('#2a2230'), side, side2]); body.position.y = y0 + hb / 2; body.castShadow = true; bus.add(body);
		const yel = toon('#f2b630', {rim: 0.45}); const dark = toon('#1e1a22'); const chrome = toon('#d8dce4', {spec: 0.9});
		const ac = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.22, 1.2), toon('#d8d0c0')); ac.position.set(-0.8, Hb + 0.11, 0); bus.add(ac);
		for (let i = 0; i < 4; i++) { const gr = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.02, 0.05), dark); gr.position.set(-0.8, Hb + 0.225, -0.45 + i * 0.3); bus.add(gr); }
		// колёса с арками и колпаками
		for (const fx of [-1, 1]) for (const zs of [-1, 1]) {
			const wx = fx * (Lb / 2 - 1.25);
			const arch = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.06, 6, 20, PI), dark); arch.position.set(wx, 0.45, zs * (Wb / 2 + 0.005)); bus.add(arch);
			const w = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.32, 24), toon('#1e1a22')); w.rotation.x = PI / 2; w.position.set(wx, 0.44, zs * (Wb / 2 - 0.12)); bus.add(w);
			const hcap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.33, 16), chrome); hcap.rotation.x = PI / 2; hcap.position.copy(w.position); bus.add(hcap);
			for (let n = 0; n < 5; n++) { const a = n / 5 * PI * 2; const nut = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 4), dark); nut.position.set(wx + Math.cos(a) * 0.12, 0.44 + Math.sin(a) * 0.12, zs * (Wb / 2 + 0.05)); bus.add(nut); } }
		// фары, бампер, зеркала на кронштейнах, дворники
		for (const zs of [-1, 1]) {
			const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 18), new THREE.MeshBasicMaterial({color: '#fff6c8'})); hl.rotation.z = PI / 2; hl.position.set(Lb / 2 + 0.02, 0.85, zs * 0.82); bus.add(hl);
			const rim = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 6, 18), chrome); rim.rotation.y = PI / 2; rim.position.set(Lb / 2 + 0.04, 0.85, zs * 0.82); bus.add(rim);
			const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6), dark); arm.rotation.x = PI / 2; arm.position.set(Lb / 2 - 0.05, 2.15, zs * (Wb / 2 + 0.22)); bus.add(arm);
			const mir = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.2), dark); mir.position.set(Lb / 2 + 0.05, 1.95, zs * (Wb / 2 + 0.45)); bus.add(mir);
			const wip = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.7, 0.03), dark); wip.position.set(Lb / 2 + 0.03, 1.55, zs * 0.4); wip.rotation.x = zs * 0.5; bus.add(wip); }
		const bump = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, Wb + 0.08), dark); bump.position.set(Lb / 2 + 0.04, 0.55, 0); bus.add(bump);
		const bumpB = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, Wb + 0.08), dark); bumpB.position.set(-Lb / 2 - 0.04, 0.55, 0); bus.add(bumpB);
		void yel;
		bus.userData.len = Lb; bus.userData.alongX = true;
		const nine = decalPlane(signTex('9', 0.9, 0.5, {bg: '#1e1828', fg: '#ffd36a', seed: 5}), 0.9, 0.5);
		nine.position.set(Lb / 2 + 0.03, Hb - 0.3, 0); nine.rotation.y = PI / 2;
		bus.add(nine); bus.userData.nine = nine; }
	if (o.dust) bus.traverse((x: any) => { if (x.isMesh && x.material?.color) { x.material = x.material.clone(); x.material.color.lerp(new THREE.Color('#9a9080'), 0.45); } });
	return bus;
}

export const useMind = defineLocation('mind', [1400, 0, 0], (k) => {
	k.ground('#9a9a7a');
	const asph = asphalt(9, 1024, '#6a6672'); const pav = pavers(4, 1024, '#c8b8a0');
	// улица: две части по обе стороны канала + тротуары
	for (const [x0, x1] of [[-60, CANAL[0]], [CANAL[1], 70]]) {
		const w = x1 - x0, cx = (x0 + x1) / 2;
		k.mesh(tiledPlane(w, 8, 6), toon('#ffffff', {map: asph}), [cx, 0, 0], [-PI / 2, 0, 0], false);
		for (const s of [-1, 1]) k.mesh(tiledPlane(w, 3, 3), toon('#ffffff', {map: pav}), [cx, 0.12, s * 5.5], [-PI / 2, 0, 0], false);
	}
	// разметка
	const b = new Batch();
	for (let x = -58; x < 68; x += 4) if (x < CANAL[0] - 1 || x > CANAL[1] + 1) b.box('#efe6cc', x, 0.01, 0, 2, 0.02, 0.16);
	for (const s of [-1, 1]) b.box('#b8aa96', 0, 0.06, s * 4.05, 130, 0.12, 0.18);
	// канал: стенки, вода
	const water = waterTex(); const wm = toon('#ffffff', {map: water, emissive: new THREE.Color('#2a6f8a'), emissiveIntensity: 0.2, rim: 0}); wm.userData.celPaint = 0;
	k.mesh(tiledPlane(CANAL[1] - CANAL[0], 160, 8), wm, [(CANAL[0] + CANAL[1]) / 2, -1.6, 0], [-PI / 2, 0, 0], false);
	for (const x of CANAL) b.box('#a89a88', x, -0.8, 0, 0.4, 1.6, 160);
	// мост: настил, арка, перила, фонари
	const bx = (CANAL[0] + CANAL[1]) / 2, bw = CANAL[1] - CANAL[0] + 1.2;
	b.box('#b8a890', bx, -0.15, 0, bw, 0.3, 11);
	for (let i = 0; i <= 12; i++) { const a = (i / 12) * PI; b.box('#a8987e', bx - Math.cos(a) * bw * 0.42, -0.35 - Math.sin(a) * 0.9 * 0, 0, 0.5, 0.4 + Math.sin(a) * 0.1, 11.2); }
	for (const s of [-1, 1]) { b.box('#5a4a5e', bx, 0.95, s * 5.4, bw, 0.08, 0.08); for (let i = 0; i <= 8; i++) b.box('#5a4a5e', bx - bw / 2 + i * (bw / 8), 0.48, s * 5.4, 0.07, 0.95, 0.07); }
	// здания по обе стороны улицы
	const r = rng(14); const mats = cityMats();
	for (const s of [-1, 1]) { let x = -56; let i = 0;
		while (x < 66) { const w = 7 + r() * 5; if (x + w > CANAL[0] - 1 && x < CANAL[1] + 1) { x = CANAL[1] + 1.5; continue; }
			tenement(b, r, x + w / 2, s * (7.5 + 4), w, 8, 2 + Math.floor(r() * 3), i++, {shop: true, detail: 2}); x += w + 0.4; } }
	// фонари, деревья, остановка №9
	for (let x = -50; x < 66; x += 10) for (const s of [-1, 1]) if (Math.abs(x - 13) > 5) k.prop('streetLight', 5, x + (s > 0 ? 5 : 0), s * 4.6, s > 0 ? PI : 0);
	for (let i = 0; i < 9; i++) k.prop('trees', 5 + (i % 3), -48 + i * 13 + (i % 2) * 3, (i % 2 ? 1 : -1) * 6.4, i, {node: 'NormalTree_' + ((i % 5) + 1), toon: {sat: 0.6, tint: '#c9e0a0'}, ink: false});
	b.cyl('#3a3a48', -6, 1.3, 4.6, 0.05, 0.05, 2.6, 8);
	k.add(b.build(mats.mats, {cast: true}));
	{ const sg = decalPlane(signTex('9', 0.6, 0.6, {bg: '#e2a52c', fg: '#2a1f2e', seed: 3}), 0.6, 0.6); sg.position.set(-6, 2.55, 4.62); k.add(sg);
		const sb = decalPlane(signTex('9', 0.6, 0.6, {bg: '#e2a52c', fg: '#2a1f2e', seed: 4}), 0.6, 0.6); sb.position.set(-6, 2.55, 4.58); sb.rotation.y = PI; k.add(sb); }
	k.prop('bench', 0.85, -4.6, 5.2, PI); k.prop('trash', 0.9, -3.4, 5.4);
	// уличная жизнь: голуби, гидранты, урны, конусы, маркизы, кадки с цветами, светофор у моста
	{ const r2 = rng(31);
		for (let i = 0; i < 14; i++) { const x = -30 + r2() * 90; if (x > CANAL[0] - 1.5 && x < CANAL[1] + 1.5) continue; k.prop('pigeon', 0.28, x, (r2() < 0.5 ? -1 : 1) * (4.6 + r2() * 1.6), r2() * 6); }
		for (const x of [-22, 4, 28, 44]) k.prop('hydrant', 0.7, x, -4.5, 0);
		for (const x of [-14, 22, 52]) k.prop('trash', 0.9, x, 4.5, PI);
		for (let i = 0; i < 4; i++) k.prop('cone', 0.6, 20 + i * 0.9, -3.6, i);
		for (let x = -40; x < 60; x += 7.3) if (x < CANAL[0] - 3 || x > CANAL[1] + 3) for (const sd of [-1, 1]) { const aw = k.prop(((x * 3) | 0) % 2 ? 'awning' : 'awningWide', 0.8, x, sd * 7.4, sd > 0 ? PI : 0, {toon: {tint: ['#e86a5a', '#5aa0d8', '#f2c040', '#6ab86a'][((x + 40) / 7.3 | 0) % 4]}}); aw.position.y += 2.6; }
		for (let x = -36; x < 60; x += 9) if (x < CANAL[0] - 3 || x > CANAL[1] + 3) for (const sd of [-1, 1]) { b.box('#8a6a4a', x, 0.35, sd * 6.9, 0.8, 0.5, 0.45);
			for (let j = 0; j < 5; j++) b.box(['#e84a6a', '#f2c040', '#f4f0ff', '#c070c0'][j % 4], x - 0.3 + j * 0.15, 0.66, sd * 6.9 + (j % 2) * 0.1 - 0.05, 0.12, 0.12, 0.12); }
		k.prop('trafficLight', 3.2, CANAL[0] - 1.5, 4.4, PI); k.prop('trafficLight', 3.2, CANAL[1] + 1.5, -4.4, 0); }
	k.prop('car', 1.4, 28, -2.2, PI / 2); k.prop('car', 1.4, -30, 2.4, -PI / 2, {toon: {tint: '#8ab0d8'}});
	k.horizon({keep: [[-70, -25, 80, 25]], seed: 8});
	// автобус №9 (маленький: карты над ним огромные)
	const bus = makeBus(); k.add(bus);
	// карты: ряды над улицей «по порядку»
	const atlas = cardAtlas(); const cm = toon('#ffffff', {map: atlas, side: THREE.DoubleSide, rim: 0.2}); cm.userData.celPaint = 0;
	const cards = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.62, 0.88), cm, NC); cards.frustumCulled = false; cards.castShadow = true; k.add(cards);
	const uvs = new Float32Array(NC * 4); for (let i = 0; i < NC; i++) uvs.set(cardUV(i), i * 4);
	cards.geometry.setAttribute('cuv', new THREE.InstancedBufferAttribute(uvs, 4));
	cm.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv = cuv.xy + vMapUv * cuv.zw;\n#endif').replace('void main() {', 'attribute vec4 cuv;\nvoid main() {'); };
	cm.customProgramCacheKey = () => 'cardInstM';
	const base = new Float32Array(NC * 4);
	for (let i = 0; i < NC; i++) {   // 5 рядов по высоте × 200 по улице; ряды «как книжные полки»
		const row = i % 5, col = Math.floor(i / 5);
		base[i * 4] = -55 + col * 0.62 + (rnd(i) - 0.5) * 0.1; base[i * 4 + 1] = 3.2 + row * 1.15 + (rnd(i * 3) - 0.5) * 0.15; base[i * 4 + 2] = (row % 2 ? 1.2 : -1.2) + (rnd(i * 5) - 0.5) * 0.4; base[i * 4 + 3] = (rnd(i * 7) - 0.5) * 0.3;
	}
	// ---- остановки маршрута 9 в голове: пекарня, фонтан с зонтом, статуя с носком, больница с часами ----
	const stops = new THREE.Group(); k.add(stops);
	const sk = {...k, add: (o: THREE.Object3D) => { stops.add(o); return o; }, mesh: (...a: any[]) => { const m = (k as any).mesh(...a); stops.add(m); return m; }};
	const sb = new Batch();
	bakery(sk, sb, 26, -7.4);
	const fo = fountain(sk, 37, -5.4); fo.scale.setScalar(0.62);
	const umbrella = new THREE.Group(); { const cols = ['#d8423a', '#f4f0e8']; for (let i = 0; i < 8; i++) { const s2 = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.3, 3, 1, true, i * PI / 4, PI / 4), toon(cols[i % 2], {side: THREE.DoubleSide})); umbrella.add(s2); }
		const wat = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), glassMat({tint: '#5ab0e8', base: 0.6})); wat.rotation.x = -PI / 2; wat.position.y = 0.05; wat.layers.set(1); umbrella.add(wat);
		const h = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.0, 6), toon('#2a2230')); h.position.y = 0.5; umbrella.add(h); umbrella.rotation.x = PI; umbrella.position.set(37, 1.45, -5.4); stops.add(umbrella); }
	const stt = statue(sk, 48, -5.9, 0.62);
	const sock = new THREE.Group(); { const [c, x] = canvas(128, 128); x.fillStyle = '#f2f0e8'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 6; i++) { x.fillStyle = ['#d8423a', '#2f6fd0', '#f2c040'][i % 3]; x.fillRect(0, i * 22, 128, 10); }
		const m = toon('#ffffff', {map: tex(c, {repeat: false})}); const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.35, 14), m); c1.position.y = 0.17; sock.add(c1); const c2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.25, 6, 10), m); c2.rotation.z = PI / 2.6; c2.position.set(0.2, 0.36, 0); sock.add(c2);
		sock.scale.setScalar(0.62); sock.position.set(48, 3.86 * 0.62, -5.9); stops.add(sock); void stt; }
	const clock = clockFace(sk, 58, 6.2, -7.45, 0.9);
	stops.add(sb.build(cityMats().mats, {cast: true}));
	for (const [x, lab] of [[26, 'BAKERY'], [37, 'FOUNTAIN'], [48, 'SCHOOL'], [58, 'HOSPITAL']] as [number, string][]) { const pl = decalPlane(signTex('9 · ' + lab, 1.4, 0.3, {bg: '#e2a52c', fg: '#2a1f2e'}), 1.4, 0.3); pl.position.set(x - 2.6, 2.4, -4.55); stops.add(pl);
		const po = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 8), toon('#3a3a48')); po.position.set(x - 2.6, 1.2, -4.6); stops.add(po); }
	// ---- фонари: лампы и световые лужи (гаснут/зажигаются по улице) ----
	const lights: THREE.MeshBasicMaterial[] = [], lampX: number[] = [], pools: THREE.Mesh[] = [];
	for (let x = -50; x < 66; x += 10) for (const s of [-1, 1]) if (Math.abs(x - 13) > 5) { const lx = x + (s > 0 ? 5 : 0);
		const lm = new THREE.MeshBasicMaterial({color: '#fff2c0'}); lights.push(lm); lampX.push(lx); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), lm); bulb.position.set(lx, 4.75, s * 3.6); k.add(bulb);
		const pool = new THREE.Mesh(new THREE.CircleGeometry(2.4, 24), new THREE.MeshBasicMaterial({color: '#ffcf70', transparent: true, opacity: 0.0, depthWrite: false})); pool.rotation.x = -PI / 2; pool.position.set(lx, 0.03, s * 3.2); pool.layers.set(1); k.add(pool); pools.push(pool); }
	// ---- дедушкин квартал: домики с тёплыми окнами (свет «всегда горит») ----
	const gpa: THREE.MeshBasicMaterial[] = [];
	for (let i = 0; i < 5; i++) { const hx = -48 + i * 4.2, hz = -16 - (i % 2) * 2.5; const hb = new Batch(); hb.box(['#e8c890', '#d8a878', '#f0d8a8'][i % 3], hx, 1.6, hz, 3.4, 3.2, 3); for (let j = 0; j < 5; j++) hb.box('#c84a3a', hx, 3.3 + j * 0.22, hz, 3.8 - j * 0.7, 0.22, 3.3); k.add(hb.build({}, {cast: true}));
		const wm = new THREE.MeshBasicMaterial({color: '#ffc860'}); gpa.push(wm); for (const dx of [-0.8, 0.8]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.8), wm); w.position.set(hx + dx, 1.8, hz + 1.52); k.add(w); } }
	// ---- рост города: вторая линия, мост, новый квартал, гавань ----
	const grow: THREE.Group[] = [];
	for (let gi = 0; gi < 3; gi++) { const gb = new Batch(); const rr = rng(50 + gi); const zz = gi === 0 ? 30 : gi === 1 ? -34 : 48;
		for (let x = -60; x < 80; x += 9 + rr() * 4) tenement(gb, rr, x, zz + (rr() - 0.5) * 6, 7 + rr() * 3, 7, 2 + Math.floor(rr() * 4), Math.floor(rr() * 9), {shop: true, detail: 1});
		if (gi === 1) for (let i = 0; i <= 10; i++) gb.box('#b8a890', 13, 3 + Math.sin((i / 10) * PI) * 2, -20 + i * 2, 4, 0.4, 2.1);
		const gg = gb.build(cityMats().mats, {cast: true}); const wrap = new THREE.Group(); wrap.add(gg); k.add(wrap); grow.push(wrap); }
	const harbor = new THREE.Group(); harbor.position.set(95, 0, 0); k.add(harbor);
	{ const sea = new THREE.Mesh(new THREE.PlaneGeometry(60, 120), wm); sea.rotation.x = -PI / 2; sea.position.set(15, -0.4, 0); harbor.add(sea);
		for (let i = 0; i < 5; i++) { const boat = new THREE.Group(); const hull = new THREE.Mesh(new THREE.BoxGeometry(4, 1, 1.6), toon(['#d8423a', '#2f6fd0', '#f4f0e8'][i % 3])); hull.position.y = 0.1; boat.add(hull); const cab = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1, 1.2), toon('#f4f0e8')); cab.position.set(-0.8, 1, 0); boat.add(cab); boat.position.set(10 + (i % 2) * 8, 0, -20 + i * 9); harbor.add(boat); }
		for (let i = 0; i < 3; i++) { const cr = new THREE.Group(); const t = new THREE.Mesh(new THREE.BoxGeometry(0.5, 12, 0.5), toon('#e2a52c')); t.position.y = 6; cr.add(t); const j = new THREE.Mesh(new THREE.BoxGeometry(9, 0.5, 0.5), toon('#e2a52c')); j.position.set(3, 12, 0); cr.add(j); cr.position.set(4, 0, -15 + i * 14); harbor.add(cr); } }
	// ---- линии маршрутов (цветные полосы на земле для вида сверху) ----
	const routes = new THREE.Group(); k.add(routes);
	for (let i = 0; i < 14; i++) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(160, 0.5), new THREE.MeshBasicMaterial({color: ['#e2a52c', '#d8423a', '#2f6fd0', '#6ab86a', '#c070c0'][i % 5], transparent: true, opacity: 0.85})); ln.rotation.set(-PI / 2, 0, (i / 14) * PI); ln.position.set(10, 0.05 + i * 0.002, 0); ln.layers.set(1); routes.add(ln); }
	RIG = {cards, base, bus, water, lights, lampX, pools, grow, gpa, stops, umbrella, sock, clock, harbor, routes};
	k.loc.tick = (T) => mindState(T, {});
});

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
/** f — «застывание»: 0 карты ещё летят снизу вихрем, 1 — висят рядами; busX — положение автобуса по X (локально) */
export function mindState(T: number, o: {freeze?: number; busX?: number; busYaw?: number; night?: number; lit?: number; flicker?: number; growth?: number; harbor?: number; routes?: number; stops?: boolean; umbrella?: boolean; sock?: boolean; cards?: boolean} = {}) {
	const R = RIG; if (!R) return;
	const f = clamp(o.freeze ?? 1); const ef = eOut(f, 3);
	for (let i = 0; i < NC; i++) {
		const bx = R.base[i * 4], by = R.base[i * 4 + 1], bz = R.base[i * 4 + 2], rot = R.base[i * 4 + 3];
		const a = rnd(i * 9.1) * PI * 2, rad = 6 + rnd(i * 4.3) * 10;
		const sx = bx * 0.3 + Math.cos(a + T * 2) * rad, sy = by + 8 + rnd(i) * 10, sz = Math.sin(a + T * 2) * rad;
		const x = sx + (bx - sx) * ef, y = sy + (by - sy) * ef + Math.sin(T * 0.8 + i) * 0.04, z = sz + (bz - sz) * ef;
		const spin = (1 - ef) * (T * 6 + i);
		_e.set(rot * 0.2 + spin, rot + spin * 0.5, rot * 0.5 + Math.sin(T * 0.6 + i * 0.3) * 0.03);
		_q.setFromEuler(_e); _p.set(x, y, z); _m.compose(_p, _q, _s); R.cards.setMatrixAt(i, _m);
	}
	R.cards.instanceMatrix.needsUpdate = true;
	const len = R.bus.userData.len as number; void len;
	R.bus.position.set(o.busX ?? -20, 0, BUS_Z); R.bus.rotation.y = (R.bus.userData.alongX ? 0 : PI / 2) + (o.busYaw ?? 0);
	R.water.offset.set(T * 0.01, T * 0.03);
	const night = o.night ?? 0; const lit = o.lit ?? 1;   // lit: доля улицы со светом (гаснут с +X к −X «остановка за остановкой»); flicker 0..1
	const thr = 66 - lit * 130;
	R.lights.forEach((m, i) => { let on = R.lampX[i] >= thr ? 1 : 0; if (o.flicker) on *= Math.sin(T * 47 + i * 3) > (o.flicker - 0.5) * 2 ? 1 : 0.15;
		m.color.set(on ? '#fff2c0' : '#3a3a48'); (R.pools[i].material as THREE.MeshBasicMaterial).opacity = night * on * 0.45; });
	for (const m of cityMats().emissive) m.emissiveIntensity = night * lit * 0.9;
	R.gpa.forEach((m) => m.color.set(night > 0 ? '#ffc860' : '#e8d8a8'));
	const g = o.growth ?? 0; R.grow.forEach((gr, i) => { const k = eOut(clamp(g - i)); gr.visible = k > 0.01; gr.scale.set(1, Math.max(0.01, k), 1); });
	R.harbor.visible = (o.harbor ?? 0) > 0; R.routes.visible = (o.routes ?? 0) > 0;
	R.stops.visible = o.stops ?? true; R.umbrella.visible = o.umbrella ?? true; R.sock.visible = o.sock ?? true;
	const min = 600 + T * 0.05; R.clock[0].rotation.z = -(min / 720) * PI * 2; R.clock[1].rotation.z = -(min / 60) * PI * 2;
	R.cards.visible = o.cards ?? true;
}
export const mindRig = () => RIG;
