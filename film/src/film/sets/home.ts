// Квартира героя и дедушки. Локальные координаты от [2200,0,0].
//   спальня: x −3.2..1, z −2.6..2.6; стена билетов — задняя (z = −2.6); стол с аквариумом у окна (стена x = −3.2)
//   гостиная/кухня: x 1..6.4; диван смотрит на ТВ (ТВ у стены z = −2.6); холодильник, чайник; входная дверь в торце x = 6.4
//   площадка подъезда: x 6.4..10 (двери соседей, лестница)
import * as THREE from 'three';
import {defineLocation, paintedWall, signTex, decalPlane, tiledPlane, Batch, toon, canvas, tex, rng, inkLine, dryBrush, shade} from '../../kit/location';
import {makeBowl, makeFish, setFish, updateBowl, FishRig, glassMat} from '../props';
import {ticketTex, labelTex} from '../props2';
import {rnd} from '../../engine/core';

const PI = Math.PI;
export const H_DESK: [number, number] = [-2.55, -1.2];   // стол (центр), герой сидит лицом к −X (к окну)
export const H_BOWL: [number, number, number] = [-2.85, 0.78, -1.55];
export const H_BED: [number, number] = [-2.1, 1.6];
export const H_WALL = {x0: -2.9, x1: 0.8, y0: 0.75, y1: 2.3, z: -2.58};   // стена билетов
export const H_COUCH: [number, number] = [3.6, 1.2];     // диван (сидят лицом к −Z)
export const H_TV: [number, number] = [3.6, -2.5];
export const H_FRIDGE: [number, number] = [5.7, -2.1];
export const H_DOOR: [number, number] = [6.4, 1.0];
const NT = 1100; const COLS = 34;
type HomeRig = {tickets: THREE.InstancedMesh; nails: THREE.InstancedMesh; fish: FishRig; bowl: THREE.Group; bell: THREE.Group; tvC: HTMLCanvasElement; tvT: THREE.Texture; win: THREE.MeshBasicMaterial; lamp: THREE.MeshBasicMaterial; cat: THREE.Group; door: THREE.Group; last: string};
let RIG: HomeRig | null = null;
/** позиция билета №i (1..) на стене: ряды слева направо, сверху вниз */
export function ticketPos(i: number): [number, number, number] {
	const j = i - 1; const c = j % COLS, rr = Math.floor(j / COLS);
	return [H_WALL.x0 + 0.05 + c * 0.108, H_WALL.y1 - 0.04 - rr * 0.048, H_WALL.z + 0.012];
}

function planks(seed: number, base: string) {
	const [c, x] = canvas(1024, 1024); const r = rng(seed);
	for (let i = 0; i < 8; i++) { x.fillStyle = shade(base, (r() - 0.5) * 0.16); x.fillRect(0, i * 128, 1024, 128);
		dryBrush(x, 0, i * 128, 1024, 128, [shade(base, -0.12), shade(base, 0.1)], 120, r, {len: 140, th: 3, alpha: 0.25});
		inkLine(x, [[0, i * 128], [1024, i * 128]], 2.5, r, {col: 'rgba(42,31,46,0.55)'}); const sx = r() * 1024; inkLine(x, [[sx, i * 128], [sx, i * 128 + 128]], 2, r, {col: 'rgba(42,31,46,0.45)'}); }
	return tex(c);
}
function wallpaper(seed: number, base: string, dot: string) {
	const [c, x] = canvas(512, 512); const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = dot; x.globalAlpha = 0.5; x.beginPath(); x.arc(32 + i * 64 + (j % 2) * 32, 32 + j * 64, 7, 0, 7); x.fill(); x.globalAlpha = 1; }
	dryBrush(x, 0, 0, 512, 512, [shade(base, -0.06), shade(base, 0.06)], 300, r, {ang: PI / 2, len: 60, th: 6, alpha: 0.12});
	return tex(c);
}
function posterTex(lines: string[], bg: string, fg = '#2a1f2e') { return labelTex(lines, {bg, fg, w: 384, h: 512, font: 70}); }

export function drawTV(x: CanvasRenderingContext2D, mode: string, T: number, v = 0) {
	const W = 768, H = 432;
	const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1c1440'); g.addColorStop(1, '#3a1a52'); x.fillStyle = g; x.fillRect(0, 0, W, H);
	x.textAlign = 'center'; x.textBaseline = 'middle';
	if (mode === 'champ') {   // чемпион на ТВ: силуэт с кубком, «TITLE #5»
		x.fillStyle = '#ffd36a'; for (let i = 0; i < 12; i++) { x.globalAlpha = 0.25; x.beginPath(); x.moveTo(W / 2, H * 0.4); x.lineTo(W / 2 + Math.cos(i / 2 + T) * 600, H * 0.4 + Math.sin(i / 2 + T) * 600); x.lineTo(W / 2 + Math.cos(i / 2 + 0.12 + T) * 600, H * 0.4 + Math.sin(i / 2 + 0.12 + T) * 600); x.fill(); } x.globalAlpha = 1;
		x.fillStyle = '#23305a'; x.beginPath(); x.ellipse(W / 2, H * 0.78, 110, 90, 0, PI, 0); x.fill(); x.fillStyle = '#f2c9a8'; x.beginPath(); x.arc(W / 2, H * 0.42, 62, 0, 7); x.fill();
		x.fillStyle = '#2a1e24'; x.beginPath(); x.arc(W / 2, H * 0.37, 64, PI, 0); x.fill(); x.fillStyle = '#2a1f2e'; x.fillRect(W / 2 - 30, H * 0.42, 12, 12); x.fillRect(W / 2 + 18, H * 0.42, 12, 12);
		x.strokeStyle = '#2a1f2e'; x.lineWidth = 5; x.beginPath(); x.arc(W / 2, H * 0.47, 22, 0.2, PI - 0.2); x.stroke();
		x.fillStyle = '#e8b838'; x.fillRect(W / 2 + 120, H * 0.45, 50, 70); x.beginPath(); x.arc(W / 2 + 145, H * 0.45, 40, PI, 0); x.fill();
		x.fillStyle = '#d8302a'; x.fillRect(0, H - 70, W, 70); x.fillStyle = '#fff'; x.font = '900 40px Montserrat'; x.fillText(v ? `14 HOURS A DAY · ${v} HRS SLEEP` : 'TITLE #5 · "NO EXCUSES"', W / 2, H - 35);
	} else if (mode === 'quiz') {
		x.font = '900 90px Montserrat'; x.fillStyle = '#ffd36a'; x.fillText('MIND', W / 2, H * 0.36); x.fillStyle = '#f4f0ff'; x.fillText('MASTERS', W / 2, H * 0.62);
		x.fillStyle = '#d8302a'; x.fillRect(0, H - 60, W, 60); x.fillStyle = '#fff'; x.font = '900 34px Montserrat'; x.fillText('SEMI-FINAL · LIVE', W / 2, H - 30);
	} else if (mode === 'clip') {   // вирусный клип «Goldfish kid»
		x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.fillStyle = '#ff9a2a'; x.beginPath(); x.ellipse(W / 2, H / 2, 140, 80, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(W / 2 - 130, H / 2); x.lineTo(W / 2 - 230, H / 2 - 70); x.lineTo(W / 2 - 230, H / 2 + 70); x.fill();
		x.fillStyle = '#fff'; x.beginPath(); x.arc(W / 2 + 70, H / 2 - 15, 26, 0, 7); x.fill(); x.fillStyle = '#000'; x.beginPath(); x.arc(W / 2 + 76, H / 2 - 15, 12, 0, 7); x.fill();
		x.fillStyle = '#fff'; x.font = '900 46px Montserrat'; x.fillText('GOLDFISH KID', W / 2, 60); x.fillText(`${(v / 1e6).toFixed(1)}M VIEWS`, W / 2, H - 50);
	} else if (mode === 'static') { for (let i = 0; i < 3000; i++) { const c = Math.floor(rnd(i + Math.floor(T * 30) * 7) * 255); x.fillStyle = `rgb(${c},${c},${c})`; x.fillRect(rnd(i * 3) * W, rnd(i * 5 + T) * H, 6, 4); } }
	x.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = 0; y < H; y += 5) x.fillRect(0, y, W, 2);
}

export const useHome = defineLocation('home', [2200, 0, 0], (k) => {
	const b = new Batch(); const r = rng(5);
	const shell = (m: THREE.Mesh) => { m.castShadow = false; return m; };
	// полы
	shell(k.mesh(tiledPlane(4.2, 5.2, 1.6), toon('#ffffff', {map: planks(3, '#b07a4a')}), [-1.1, 0, 0], [-PI / 2, 0, 0], false));
	shell(k.mesh(tiledPlane(5.4, 5.2, 1.6), toon('#ffffff', {map: planks(4, '#c89a62')}), [3.7, 0, 0], [-PI / 2, 0, 0], false));
	shell(k.mesh(tiledPlane(3.6, 5.2, 1.2), toon('#ffffff', {map: planks(6, '#8a8a90')}), [8.2, 0, 0], [-PI / 2, 0, 0], false));
	// стены
	const wpBed = toon('#ffffff', {map: wallpaper(2, '#a8c8e0', '#f4f0e0')}); const wpLiv = toon('#ffffff', {map: wallpaper(3, '#f0d8a8', '#d8a868')});
	const wall = (w: number, h: number, m: THREE.Material, p: number[], ry: number) => { const g = tiledPlane(w, h, 1.2); const me = shell(k.mesh(g, m, [p[0], h / 2, p[1]], [0, ry, 0], false)); return me; };
	wall(4.2, 2.7, wpBed, [-1.1, -2.6], 0); wall(5.2, 2.7, wpBed, [-3.2, 0], PI / 2); wall(4.2, 2.7, wpBed, [-1.1, 2.6], PI);
	wall(5.4, 2.7, wpLiv, [3.7, -2.6], 0); wall(5.4, 2.7, wpLiv, [3.7, 2.6], PI);
	wall(3.6, 2.7, toon('#ffffff', {map: paintedWall(9, 3.6, 2.7, {base: '#c8d0c0', plinth: '#6a7a6a', plinthH: 0.9})}), [8.2, -2.6], 0);
	for (const [cx, w] of [[-1.1, 4.3], [3.7, 5.5], [8.2, 3.7]]) { shell(k.mesh(new THREE.PlaneGeometry(w, 5.3), toon('#f4f0e6'), [cx, 2.7, 0], [PI / 2, 0, 0], false)); const lm = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.08, 20), new THREE.MeshBasicMaterial({color: '#fff6dc'})); lm.position.set(cx, 2.64, 0); k.add(lm); }
	// перегородка спальня|гостиная с проёмом (z 0.4..1.4), торцевая стена с входной дверью (проём z 0.55..1.45)
	for (const [z0, z1] of [[-2.6, 0.4], [1.4, 2.6]]) { const w = z1 - z0; shell(k.box(0.12, 2.7, w, wpLiv, [1.0, 0, (z0 + z1) / 2])); }
	shell(k.box(0.12, 0.6, 1.0, wpLiv, [1.0, 2.1, 0.9]));
	for (const [z0, z1] of [[-2.6, 0.55], [1.45, 2.6]]) { const w = z1 - z0; shell(k.box(0.12, 2.7, w, wpLiv, [6.4, 0, (z0 + z1) / 2])); }
	shell(k.box(0.12, 0.6, 0.9, wpLiv, [6.4, 2.1, 1.0]));
	// плинтусы
	for (const [x, z, w, ry] of [[-1.1, -2.57, 4.2, 0], [3.7, -2.57, 5.4, 0], [-3.17, 0, 5.2, PI / 2]] as number[][]) b.box('#f4f0e6', x, 0.05, z, w, 0.1, 0.03, ry);
	// окно спальни (x = −3.2): рама, подоконник, небо (день/ночь), шторы
	const win = new THREE.MeshBasicMaterial({color: '#9ac8f0'});
	{ const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), win); sky.position.set(-3.18, 1.65, -1.25); sky.rotation.y = PI / 2; k.add(sky);
		const [c, x] = canvas(512, 420); x.clearRect(0, 0, 512, 420); const rr = rng(3); for (let i = 0; i < 8; i++) { const w = 50 + rr() * 60, h = 80 + rr() * 200; x.fillStyle = 'rgba(60,70,110,0.55)'; x.fillRect(i * 64, 420 - h, w, h); for (let j = 0; j < 6; j++) { x.fillStyle = rr() < 0.5 ? 'rgba(255,220,130,0.9)' : 'rgba(30,30,50,0.5)'; x.fillRect(i * 64 + 10, 420 - h + 14 + j * 26, 12, 14); } }
		const city = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), new THREE.MeshBasicMaterial({map: tex(c, {repeat: false}), transparent: true})); city.position.set(-3.17, 1.65, -1.25); city.rotation.y = PI / 2; k.add(city);
		for (const dz of [-0.67, 0, 0.67]) b.box('#f4f0e6', -3.15, 1.65, -1.25 + dz, 0.06, 1.2, dz ? 0.08 : 0.04);
		for (const dy of [-0.57, 0, 0.57]) b.box('#f4f0e6', -3.15, 1.65 + dy, -1.25, 0.06, dy ? 0.08 : 0.04, 1.42);
		b.box('#f4f0e6', -3.05, 1.06, -1.25, 0.22, 0.05, 1.5);
		for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) b.box(s > 0 ? '#d8423a' : '#c8382f', -3.07, 1.6, -1.25 + s * (0.78 + i * 0.05), 0.05, 1.7, 0.06, 0, 0, 0); }
		b.box('#2a2230', -3.08, 2.48, -1.25, 0.03, 0.03, 2.0); }
	// стол: столешница, ящики, лампа, книги, компостер, банка корма; аквариум с колокольчиком
	{ const [dx, dz] = H_DESK; b.box('#8a5a3a', dx - 0.3, 0.74, dz, 0.6, 0.05, 1.3); for (const s of [-1, 1]) b.box('#7a4a2a', dx - 0.3, 0.36, dz + s * 0.6, 0.55, 0.72, 0.05);
		b.box('#9a6a4a', dx - 0.3, 0.5, dz + 0.38, 0.5, 0.4, 0.45); b.box('#f2c040', dx - 0.04, 0.6, dz + 0.38, 0.02, 0.04, 0.12);
		k.prop('furn_lampTable', 0.45, dx - 0.45, dz + 0.42, 0.4); k.prop('furn_books', 0.2, dx - 0.4, dz - 0.15, 0.3, {y: 0.765});
		k.prop('furn_chairDesk', 0.95, dx + 0.32, dz, -PI / 2); }
	const bowl = makeBowl(); bowl.position.set(H_BOWL[0], H_BOWL[1] - 0.015, H_BOWL[2]); bowl.scale.setScalar(1.25); k.add(bowl);
	const fish = makeFish(); bowl.add(fish.g);
	const bell = new THREE.Group(); bell.position.set(H_BOWL[0], H_BOWL[1] + 0.55, H_BOWL[2]); k.add(bell);
	{ const m = toon('#e8b838', {spec: 0.9}); const lp = [[0.001, 0.06], [0.015, 0.058], [0.025, 0.04], [0.03, 0.015], [0.04, 0], [0.038, -0.005]].map(([a, c]) => new THREE.Vector2(a, c)); const bm = new THREE.Mesh(new THREE.LatheGeometry(lp, 20), m); bm.castShadow = true; bell.add(bm);
		const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.5, 4), toon('#d8423a')); cord.position.y = 0.3; bell.add(cord); bell.visible = false;
		const arm = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.4), toon('#8a5a3a')); arm.position.set(0, 0.55, 0.15); bell.add(arm);
		const string = new THREE.Mesh(new THREE.CylinderGeometry(0.0015, 0.0015, 0.5, 4), toon('#f4f0e8')); string.position.set(0.03, -0.25, 0); bell.add(string); }
	{ const t = decalPlane(signTex('BANANA', 0.22, 0.06, {bg: '#f4ecd8', fg: '#c25a1a', seed: 2}), 0.22, 0.06); t.position.set(H_BOWL[0] + 0.19, H_BOWL[1] + 0.06, H_BOWL[2]); t.rotation.y = PI / 2; t.rotation.x = 0; k.add(t); }
	// кровать, плед, подушка, тумбочка, будильник, мишка, рюкзак, мяч
	k.prop('furn_bed', 0.6, H_BED[0], H_BED[1], -PI / 2, {toon: {tint: '#d8423a'}});
	k.prop('furn_sideTable', 0.5, -0.9, 2.3, PI); k.prop('furn_bear', 0.3, -2.7, 2.2, 0.6, {y: 0.5});
	k.prop('ball', 0.24, 0.4, 2.1, 0); k.prop('furn_rug', 0.02, -1.2, 0.6, 0.2, {toon: {tint: '#6ac0d8'}});
	// постеры спальни: автобус №9, карта мира, «ONE MORE»
	for (const [p, ln, bg] of [[[-3.18, 1.7, 1.2], ['BUS', 'Nº 9'], '#f2c040'], [[0.2, 1.75, 2.58], ['ONE', 'MORE'], '#6ab86a']] as [number[], string[], string][]) {
		const d = decalPlane(posterTex(ln, bg), 0.6, 0.8); d.position.set(p[0], p[1], p[2]); d.rotation.y = p[0] < -3 ? PI / 2 : PI; k.add(d); }
	// стена билетов: гвозди + билеты (instanced), заголовок мелом
	const nails = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.004, 0.004, 0.02, 5), toon('#8a8a96', {spec: 0.8}), NT); nails.count = 0; nails.frustumCulled = false; k.add(nails);
	const tm = toon('#ffffff', {map: ticketTex('', {blank: true}), side: THREE.DoubleSide}); tm.userData.celPaint = 0;
	const tickets = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.098, 0.046), tm, NT); tickets.count = 0; tickets.frustumCulled = false; tickets.castShadow = false; tickets.receiveShadow = true; k.add(tickets);
	{ const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s1 = new THREE.Vector3(1, 1, 1);
		for (let i = 1; i <= NT; i++) { const [x, y, z] = ticketPos(i); e.set(0, 0, (rnd(i) - 0.5) * 0.12); q.setFromEuler(e); m4.compose(new THREE.Vector3(x, y, z), q, s1); tickets.setMatrixAt(i - 1, m4);
			e.set(PI / 2, 0, 0); q.setFromEuler(e); m4.compose(new THREE.Vector3(x, y + 0.019, z - 0.002), q, s1); nails.setMatrixAt(i - 1, m4); } }
	// гостиная: диван, ТВ на тумбе, торшер, ковёр, кофейный столик, полка с кубками-«шутками», кухня
	{ const [cx, cz] = H_COUCH; const sofa = toon('#6a8ad8'); b.box('#4a6ab8', cx, 0.2, cz + 0.05, 2.2, 0.4, 0.9); k.box(2.0, 0.16, 0.75, sofa, [cx, 0.4, cz]);
		k.box(2.2, 0.55, 0.2, sofa, [cx, 0.4, cz + 0.42]); for (const s of [-1, 1]) k.box(0.2, 0.35, 0.9, sofa, [cx + s * 1.05, 0.4, cz + 0.05]);
		for (let i = 0; i < 3; i++) k.box(0.62, 0.1, 0.6, toon(['#7a9ae8', '#6a8ad8', '#8aa8f0'][i]), [cx - 0.66 + i * 0.66, 0.56, cz - 0.04]);
		k.prop('furn_pillow', 0.18, cx - 0.85, cz + 0.25, 0.3, {y: 0.66, toon: {tint: '#f2c040'}});
		b.box('#8a5a3a', cx, 0.22, cz - 1.25, 1.0, 0.05, 0.55); for (const s of [-1, 1]) for (const t of [-1, 1]) b.box('#6a3a2a', cx + s * 0.45, 0.1, cz - 1.25 + t * 0.22, 0.04, 0.2, 0.04);
		k.prop('furn_rug', 0.02, cx, cz - 1.0, 0, {toon: {tint: '#d8a868'}}); k.prop('furn_lampFloor', 1.6, cx + 1.5, cz + 0.6, 0); k.prop('furn_pottedPlant', 0.9, 1.4, -2.2, 0); }
	const tvC = document.createElement('canvas'); tvC.width = 768; tvC.height = 432; const tvT = new THREE.CanvasTexture(tvC); tvT.colorSpace = THREE.SRGBColorSpace;
	{ const [tx, tz] = H_TV; b.box('#5a3a2a', tx, 0.25, tz + 0.12, 1.6, 0.5, 0.4); b.box('#1e1a22', tx, 1.05, tz + 0.06, 1.42, 0.82, 0.07);
		const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.74), new THREE.MeshBasicMaterial({map: tvT, toneMapped: false})); scr.position.set(tx, 1.05, tz + 0.1); k.add(scr);
		k.prop('furn_speaker', 0.35, tx - 1.0, tz + 0.15, 0); k.prop('furn_speaker', 0.35, tx + 1.0, tz + 0.15, 0); k.prop('furn_radio', 0.2, tx + 0.5, tz + 0.12, 0, {y: 0.5}); }
	// кухня: холодильник с магнитами, столешница, чайник, тостер, раковина, полка с кружками
	{ const [fx, fz] = H_FRIDGE; k.box(0.75, 1.85, 0.7, toon('#f4f6f8', {spec: 0.5}), [fx, 0, fz]); b.box('#c8ccd6', fx - 0.3, 1.25, fz + 0.36, 0.04, 0.5, 0.04); b.box('#c8ccd6', fx - 0.3, 0.55, fz + 0.36, 0.04, 0.35, 0.04); b.box('#2a2230', fx, 1.0, fz + 0.352, 0.74, 0.012, 0.01);
		for (let i = 0; i < 6; i++) { const d = decalPlane(labelTex([['BUS 9', '7:42', '★', 'MILK', 'PIZZA', 'DOCTOR'][i]], {bg: ['#f2c040', '#6ab86a', '#e86a5a', '#6ac0d8', '#f4f0e8', '#c070c0'][i], w: 128, h: 96, hand: true}), 0.12, 0.09); d.position.set(fx - 0.2 + (i % 3) * 0.18, 1.45 - Math.floor(i / 3) * 0.2, fz + 0.355); d.rotation.z = (r() - 0.5) * 0.3; k.add(d); }
		b.box('#e8e0d0', 4.4, 0.45, -2.3, 1.6, 0.9, 0.6); b.box('#5a5a66', 4.4, 0.92, -2.3, 1.62, 0.04, 0.62); b.box('#c8ccd6', 4.9, 0.94, -2.3, 0.5, 0.02, 0.4);
		for (let i = 0; i < 4; i++) b.box('#8a5a3a', 4.4, 0.45, -1.999, 0.02, 0.86, 0.01 + i * 0, 0, 0, 0);
		b.box('#f4f0e6', 4.4, 1.75, -2.45, 1.4, 0.04, 0.3); for (let i = 0; i < 5; i++) b.cyl(['#d8423a', '#f2c040', '#6ac0d8', '#f4f0e8', '#6ab86a'][i], 3.85 + i * 0.27, 1.82, -2.45, 0.045, 0.04, 0.1, 10); }
	// входная дверь (группа: открывается), глазок, коврик, вешалка с фуражкой, ключница
	const door = new THREE.Group(); door.position.set(H_DOOR[0], 0, H_DOOR[1] - 0.45); k.add(door);
	{ const d = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.05, 0.9), toon('#8a3a2a')); d.position.set(0, 1.025, 0.45); d.castShadow = true; door.add(d);
		for (const y of [0.55, 1.45]) { const pnl = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.6, 0.6), toon('#7a3022')); pnl.position.set(0, y, 0.45); door.add(pnl); }
		const kn = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), toon('#e8b838', {spec: 0.9})); kn.position.set(-0.06, 1.0, 0.8); door.add(kn);
		const ph = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.08, 8), toon('#c8ccd6')); ph.rotation.z = PI / 2; ph.position.set(0, 1.55, 0.45); door.add(ph);
		const num = decalPlane(signTex('12', 0.16, 0.1, {bg: '#e8b838', fg: '#2a1f2e'}), 0.16, 0.1); num.position.set(0.04, 1.75, 0.45); num.rotation.y = PI / 2; door.add(num); }
	k.prop('furn_coatRack', 1.8, 5.9, 2.2, 0); b.box('#6a4a3a', 6.0, 0.01, 1.0, 0.7, 0.02, 1.0);
	// площадка: двери соседей с номерами, лестница вниз, почтовые ящики
	for (let i = 0; i < 2; i++) { const z = -1.4 + i * 2.8; const x = 8.2; b.box('#5a6a8a', x, 1.02, i ? 2.55 : -2.55, 0.9, 2.05, 0.06);
		const n = decalPlane(signTex(String(13 + i), 0.16, 0.1, {bg: '#e8b838', fg: '#2a1f2e'}), 0.16, 0.1); n.position.set(x, 1.75, i ? 2.51 : -2.51); n.rotation.y = i ? PI : 0; k.add(n); void z; }
	for (let i = 0; i < 6; i++) b.box('#9a9aa0', 9.4 - i * 0.0, 0.08 + i * 0.16 - 0.9, -0.6 + i * 0.0, 1.2, 0.16, 1.0);
	for (let i = 0; i < 8; i++) b.box('#c8b048', 9.6, 1.1 + (i % 4) * 0.2, 1.8 + Math.floor(i / 4) * 0.36, 0.25, 0.18, 0.3);
	k.add(b.build({}, {cast: true}));
	const cat = new THREE.Group(); k.add(cat);
	RIG = {tickets, nails, fish, bowl, bell, tvC, tvT, win, lamp: new THREE.MeshBasicMaterial(), cat, door, last: ''};
	k.loc.tick = (T) => homeState(T, {});
});

/** tickets — сколько билетов на стене; empty — сколько пустых гвоздей сверх; night; tv — режим ТВ; bell — колокольчик висит; fish; door 0..1 */
export function homeState(T: number, o: {tickets?: number; empty?: number; night?: boolean; tv?: string; tvV?: number; bell?: boolean; bellRing?: number; fish?: {mode: 'swim' | 'turn' | 'freeze' | 'startle'; k?: number}; door?: number} = {}) {
	const R = RIG; if (!R) return;
	const n = Math.min(NT, o.tickets ?? 0); R.tickets.count = n; R.nails.count = Math.min(NT, n + (o.empty ?? 0));
	R.win.color.set(o.night ? '#2a3260' : '#9ac8f0');
	const key = (o.tv ?? 'off') + Math.round(T * 12) + (o.tvV ?? 0);
	if (key !== R.last) { R.last = key; const x = R.tvC.getContext('2d')!; if (o.tv) drawTV(x, o.tv, T, o.tvV ?? 0); else { x.fillStyle = '#141218'; x.fillRect(0, 0, 768, 432); x.fillStyle = 'rgba(255,255,255,0.06)'; x.fillRect(60, 40, 200, 300); } R.tvT.needsUpdate = true; }
	R.bell.visible = !!o.bell; const ring = o.bellRing ?? 0; R.bell.rotation.z = Math.sin(T * 30) * 0.4 * ring;
	setFish(R.fish, T, o.fish?.mode ?? 'swim', o.fish?.k ?? 1); updateBowl(R.bowl, T);
	R.door.rotation.y = -(o.door ?? 0) * 1.4;
}
export const homeRig = () => RIG;
void glassMat;
