// Стадион академии: поле, беговая дорожка, трибуны с толпой, кирпичный корпус с табло-перекидкой, LED-табло, турник, лужи.
// Локальные координаты: поле в центре, главная прямая дорожки z 6..15.8 (вдоль X), трибуна за ней (z > 17), корпус на z = -52.
import * as THREE from 'three';
import {defineLocation, tiledPlane, decalPlane, canvas, tex, rng, inkLine, dryBrush, stain, toon, Batch} from '../../kit/location';
import {shade, grain} from '../../engine/sets/paint';
import {grandstand, grassPool, mansion, sandstoneTex, clouds, mountains, houses} from './detail';

const PI = Math.PI;
export const TRACK = {z0: 6, lanes: 8, lw: 1.22};
export const laneZ = (i: number) => TRACK.z0 + (i + 0.5) * TRACK.lw;     // центр дорожки i (0 = ближняя к полю)
export const BLDZ = -52;                                                // фасад корпуса

function grassTex(seed: number) {
	const S = 1024; const [c, x] = canvas(S, S); const r = rng(seed);
	for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#5fae3e' : '#6cbb46'; x.fillRect(0, (i * S) / 8, S, S / 8); }
	dryBrush(x, 0, 0, S, S, ['#7ccc52', '#4e9a34', '#86d45e'], 2600, r, {ang: PI / 2, len: 26, th: 3, alpha: 0.35});
	for (let k = 0; k < 10; k++) stain(x, r() * S, r() * S, 40 + r() * 90, '#3e7a2a', 0.1, r);
	grain(x, S, S, 8, seed, 1);
	return tex(c);
}
function trackTex(seed: number) {
	const S = 1024; const [c, x] = canvas(S, S); const r = rng(seed);
	x.fillStyle = '#a23028'; x.fillRect(0, 0, S, S);
	dryBrush(x, 0, 0, S, S, ['#b23a30', '#8e2a24', '#ba4436'], 2200, r, {len: 30, th: 4, alpha: 0.25});
	for (let k = 0; k < 14; k++) stain(x, r() * S, r() * S, 30 + r() * 80, '#7a2a24', 0.1, r);
	grain(x, S, S, 12, seed, 1);
	return tex(c);
}
/** толпа на трибуне: ряды голов и плеч разных цветов (рисунок, без туши движка) */
export function crowdTex(seed: number, rows = 14, perRow = 90, umbrellas = 0) {
	const W = 2048, H = 640; const [c, x] = canvas(W, H); const r = rng(seed);
	x.fillStyle = '#3a4a7a'; x.fillRect(0, 0, W, H);
	const cols = ['#d84a3a', '#2e5aa8', '#e8c430', '#3a8a5a', '#ece6d8', '#e07a3a', '#7a4a9a', '#5fc0a8', '#1e2238', '#c8262e', '#f2efe8'];
	const skins = ['#f0cdb0', '#e9c2a0', '#c98d62', '#8a5a3a', '#f3d0b0', '#a86f4a'];
	for (let j = 0; j < rows; j++) {
		const y = (j + 0.8) * (H / rows); const s = H / rows;
		x.fillStyle = shade('#3a4a7a', -0.15 + j * 0.01); x.fillRect(0, y + s * 0.15, W, s * 0.2);
		for (let i = 0; i < perRow; i++) {
			const px = (i + 0.5 + (r() - 0.5) * 0.5) * (W / perRow) + (j % 2) * 8; const sw = (W / perRow) * 0.42;
			x.fillStyle = cols[Math.floor(r() * cols.length)]; x.beginPath(); x.ellipse(px, y, sw, s * 0.42, 0, PI, 0); x.fill();
			x.fillStyle = skins[Math.floor(r() * skins.length)]; x.beginPath(); x.arc(px, y - s * 0.42, sw * 0.55, 0, PI * 2); x.fill();
			if (r() < 0.35) { x.fillStyle = r() < 0.5 ? '#2a1a12' : '#c89a4a'; x.beginPath(); x.arc(px, y - s * 0.5, sw * 0.55, PI, 0); x.fill(); }
			if (umbrellas && r() < umbrellas) { x.fillStyle = ['#e8c430', '#e8c430', '#d84a3a', '#3a8a5a'][Math.floor(r() * 4)]; x.beginPath(); x.ellipse(px, y - s * 0.9, sw * 1.5, s * 0.35, 0, PI, 0); x.fill(); x.strokeStyle = '#2a1f2e'; x.lineWidth = 2; x.stroke(); }
		}
	}
	grain(x, W, H, 6, seed, 1);
	return tex(c, {repeat: true});
}
function brickFacade(seed: number, wM: number, hM: number, floors = 4) {
	const ppm = 40; const W = Math.round(wM * ppm), H = Math.round(hM * ppm); const [c, x] = canvas(W, H); const r = rng(seed);
	x.fillStyle = '#a8483c'; x.fillRect(0, 0, W, H);
	for (let y = 0; y < H; y += 6) { x.fillStyle = 'rgba(70,20,20,0.18)'; x.fillRect(0, y, W, 1); }
	dryBrush(x, 0, 0, W, H, ['#b85448', '#963c32', '#c0604e'], W * 2, r, {len: 40, th: 5, alpha: 0.2});
	const bay = 3.2 * ppm, fh = (hM - 2) / floors * ppm;
	for (let f = 0; f < floors; f++) for (let b = 0; b < Math.floor(W / bay); b++) {
		const wx = b * bay + bay * 0.25, wy = H - (f + 1) * fh - ppm * 0.6, ww = bay * 0.5, wh = fh * 0.62;
		if (f === 0 && Math.abs(b * bay + bay / 2 - W / 2) < bay * 1.2) continue;   // портал
		x.fillStyle = '#f2ece0'; x.fillRect(wx - 5, wy - 5, ww + 10, wh + 10);
		x.fillStyle = '#5a7a9a'; x.fillRect(wx, wy, ww, wh);
		x.fillStyle = 'rgba(200,225,240,0.6)'; x.fillRect(wx + 3, wy + 3, ww * 0.4, wh * 0.4);
		x.fillStyle = '#f2ece0'; x.fillRect(wx + ww / 2 - 2, wy, 4, wh); for (let k = 1; k < 3; k++) x.fillRect(wx, wy + (wh * k) / 3 - 2, ww, 4);
		inkLine(x, [[wx - 5, wy - 5], [wx + ww + 5, wy - 5], [wx + ww + 5, wy + wh + 5], [wx - 5, wy + wh + 5], [wx - 5, wy - 5]], 2, r, {col: 'rgba(42,31,46,0.7)'});
		x.fillStyle = '#efe6d4'; x.fillRect(wx - 10, wy + wh + 5, ww + 20, 8);
	}
	x.fillStyle = '#efe6d4'; x.fillRect(0, 0, W, ppm * 0.6); x.fillRect(0, H - ppm * 0.5, W, ppm * 0.5);
	inkLine(x, [[0, ppm * 0.6], [W, ppm * 0.6]], 2.5, r);
	grain(x, W, H, 8, seed, 1);
	return tex(c, {repeat: false});
}
function concreteWall(seed: number, wM: number, hM: number) {
	const ppm = 30; const W = Math.round(wM * ppm), H = Math.round(hM * ppm); const [c, x] = canvas(W, H); const r = rng(seed);
	x.fillStyle = '#e2d4b8'; x.fillRect(0, 0, W, H);
	for (let i = 0; i < W; i += ppm * 2) for (let j = 0; j < H; j += ppm * 1.3) { x.fillStyle = shade('#e2d4b8', (r() - 0.5) * 0.1); x.fillRect(i + 2, j + 2, ppm * 2 - 4, ppm * 1.3 - 4); }
	dryBrush(x, 0, 0, W, H, ['#cfc0a2', '#efe4cc'], W, r, {ang: PI / 2, len: 50, th: 6, alpha: 0.15});
	grain(x, W, H, 8, seed, 1);
	return tex(c, {repeat: false});
}
/** панель-табло с текстом (LED или перекидное); перерисовывается из шотов через drawBoard */
export type Board = {c: HTMLCanvasElement; x: CanvasRenderingContext2D; t: THREE.CanvasTexture; key: string};
function makeBoard(w: number, h: number): Board {
	const [c, x] = canvas(w, h); const t = tex(c, {repeat: false}); return {c, x, t, key: ''};
}
/** перекидное табло корпуса: строки (по ячейкам), золото/чёрный */
export function drawFlip(b: Board, lines: string[], seed = 1) {
	const key = 'F' + lines.join('|'); if (b.key === key) return; b.key = key;
	const {c, x} = b; const W = c.width, H = c.height; const r = rng(seed);
	x.fillStyle = '#d8a82a'; x.fillRect(0, 0, W, H);
	const cols = 20, rows = 6; const cw = W / cols, ch = H / rows;
	for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { x.fillStyle = shade('#e8b830', (r() - 0.5) * 0.08); x.fillRect(i * cw + 2, j * ch + 2, cw - 4, ch - 4); x.fillStyle = 'rgba(120,80,10,0.35)'; x.fillRect(i * cw + 2, j * ch + ch / 2, cw - 4, 2); }
	x.fillStyle = '#2a1f1a'; x.font = `900 ${Math.round(ch * 0.72)}px Montserrat`; x.textBaseline = 'middle'; x.textAlign = 'center';
	lines.forEach((ln, j) => { for (let i = 0; i < Math.min(cols, ln.length); i++) if (ln[i] !== ' ') x.fillText(ln[i], i * cw + cw / 2, j * ch + ch / 2 + 2); });
	x.strokeStyle = '#2a1f2e'; x.lineWidth = 10; x.strokeRect(5, 5, W - 10, H - 10);
	b.t.needsUpdate = true;
}
/** LED-табло: тёмно-синяя панель, точечная матрица (жёлтые светодиоды) */
export function drawLed(b: Board, title: string, big: string) {
	const key = 'L' + title + '|' + big; if (b.key === key) return; b.key = key;
	const {c, x} = b; const W = c.width, H = c.height;
	x.fillStyle = '#16204a'; x.fillRect(0, 0, W, H);
	const d = 12; const cols = Math.floor(W / d), rows = Math.floor(H / d);
	const [mc, mx] = canvas(cols, rows); mx.fillStyle = '#000'; mx.fillRect(0, 0, cols, rows);
	mx.textAlign = 'center'; mx.textBaseline = 'middle'; mx.fillStyle = '#fff';
	if (title) { mx.font = `800 ${Math.round(rows * 0.2)}px Montserrat`; mx.fillText(title, cols / 2, rows * 0.24); }
	mx.font = `800 ${Math.round(rows * (title ? 0.5 : 0.66))}px Montserrat`; mx.fillText(big, cols / 2, rows * (title ? 0.66 : 0.55));
	const px = mx.getImageData(0, 0, cols, rows).data;
	for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
		const v = px[(j * cols + i) * 4] / 255;
		x.fillStyle = v > 0.35 ? '#ffd860' : '#26306a'; x.beginPath(); x.arc(i * d + d / 2, j * d + d / 2, d * (v > 0.35 ? 0.42 : 0.3), 0, PI * 2); x.fill();
		if (v > 0.35) { x.fillStyle = 'rgba(255,255,230,0.8)'; x.beginPath(); x.arc(i * d + d / 2 - 1, j * d + d / 2 - 1, d * 0.15, 0, PI * 2); x.fill(); }
	}
	x.strokeStyle = '#2e5ab8'; x.lineWidth = 16; x.strokeRect(8, 8, W - 16, H - 16);
	b.t.needsUpdate = true;
}
function signTex2(text: string, w: number, h: number, bg: string, fg: string) {
	const [c, x] = canvas(w, h); x.fillStyle = bg; x.fillRect(0, 0, w, h);
	x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
	const lines = text.split('\n'); const fs = Math.min(h / lines.length * 0.7, w * 0.16);
	x.font = `800 ${fs}px Montserrat`; lines.forEach((l, i) => x.fillText(l, w / 2, h * (i + 0.5) / lines.length));
	x.strokeStyle = '#f2efe8'; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12);
	return tex(c, {repeat: false});
}
function puddleTex(seed: number) {
	const S = 512; const [c, x] = canvas(S, S); const r = rng(seed);
	const pts: [number, number][] = []; for (let k = 0; k < 14; k++) { const a = (k / 14) * PI * 2; const rr = S * (0.32 + r() * 0.15); pts.push([S / 2 + Math.cos(a) * rr, S / 2 + Math.sin(a) * rr * 0.8]); }
	x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath();
	const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, 'rgba(190,205,225,0.92)'); g.addColorStop(1, 'rgba(120,140,170,0.92)'); x.fillStyle = g; x.fill();
	x.strokeStyle = 'rgba(60,40,50,0.5)'; x.lineWidth = 4; x.stroke();
	for (let k = 0; k < 5; k++) inkLine(x, [[S * 0.3 + r() * S * 0.3, S * 0.4 + r() * 80], [S * 0.5 + r() * S * 0.2, S * 0.42 + r() * 80]], 3, r, {col: 'rgba(255,255,255,0.7)'});
	return tex(c, {repeat: false});
}

export const useStadium = defineLocation('stadium', [1000, 0, 0], (k) => {
	const P = k.loc.parts as any;
	k.ground('#5fa83c');
	// поле (трава полосами), внутренняя часть
	const gm = toon('#ffffff', {map: grassTex(3)});
	k.mesh(tiledPlane(130, 34, 12), gm, [0, 0, -11], [-PI / 2, 0, 0], false);
	k.mesh(tiledPlane(130, 30, 12), gm, [0, 0.0, 30], [-PI / 2, 0, 0], false);
	// дорожки: главная прямая (у трибуны) и дальняя прямая
	const tm = toon('#ffffff', {map: trackTex(5)});
	const trackW = TRACK.lanes * TRACK.lw;
	k.mesh(tiledPlane(140, trackW, 5), tm, [0, 0.005, TRACK.z0 + trackW / 2], [-PI / 2, 0, 0], false);
	k.mesh(tiledPlane(140, trackW, 5), tm, [0, 0.005, -28 - trackW / 2], [-PI / 2, 0, 0], false);
	// белые линии дорожек
	const lb = new Batch();
	for (let i = 0; i <= TRACK.lanes; i++) { lb.box('#f4f1ea', 0, 0.012, TRACK.z0 + i * TRACK.lw, 140, 0.01, 0.06); lb.box('#f4f1ea', 0, 0.012, -28 - i * TRACK.lw, 140, 0.01, 0.06); }
	lb.box('#f4f1ea', -30, 0.012, TRACK.z0 + trackW / 2, 0.12, 0.01, trackW);            // стартовая линия
	lb.box('#f4f1ea', 30, 0.012, TRACK.z0 + trackW / 2, 0.12, 0.01, trackW);
	for (let i = -6; i <= 6; i++) lb.box('#f4f1ea', i * 9, 0.011, -11, 0.1, 0.01, 30);       // разметка поля (поперечные)
	lb.box('#f4f1ea', 0, 0.011, -11, 120, 0.01, 0.1);
	const lines = lb.build({}, {cast: false}); lines.traverse((o: any) => { if (o.material) o.material.userData.celPaint = 0; }); k.add(lines);
	// бортик трибуны с рекламными щитами (без брендов: цвета академии)
	const bb = new Batch();
	for (let i = -30; i < 30; i++) bb.box(i % 2 ? '#2a4a9a' : '#f2efe8', i * 2.2 + 1.1, 0.55, 17.2, 2.2, 1.1, 0.2);
	// главная трибуна с крышей и колоннами
	bb.box('#2a4a9a', 0, 16.5, 25, 134, 0.5, 16, 0, -0.08);
	for (let i = -6; i <= 6; i++) { bb.box('#e8e6e0', i * 11, 8.3, 32.2, 0.8, 16.6, 0.8); }
	k.add(bb.build({}, {cast: true}));
	k.add(grandstand(7, 0, 18, 0, 132, 14, 1.1));
	for (const s of [-1, 1]) k.add(grandstand(8 + s, s * 66, -11, s * PI / 2, 88, 10, 0.9, {seat: s > 0 ? '#2e5aa8' : '#c8262e'}));
	// синий мягкий борт перед трибуной и баннеры на столбах вдоль дорожки
	const ban = new Batch();
	for (let i = 0; i < 16; i++) { const x = -60 + i * 8; ban.cyl('#3a3a44', x, 2.0, 16.6, 0.05, 0.05, 4, 6); ban.box(['#2f6a46', '#e8c430', '#26304f', '#2f6a46'][i % 4], x + 0.02, 2.6, 16.6, 0.04, 2.2, 0.75, PI / 2); }
	k.add(ban.build({}, {cast: true}));
	P.crowdMain = null;
	// особняк академии (георгианский), фасад в +Z
	const fh = 15;
	k.add(mansion(BLDZ));
	// перекидное табло на фасаде
	const flip = makeBoard(1600, 560); drawFlip(flip, ['', '  ACADEMY RANKING', '', '', '', '']);
	const flipM = toon('#ffffff', {map: flip.t}); flipM.userData.celPaint = 0;
	k.box(11.6, 4.3, 0.3, '#2a1f1a', [0, 8.4, BLDZ + 0.2]);
	k.mesh(new THREE.PlaneGeometry(11.2, 3.9), flipM, [0, 10.55, BLDZ + 0.37], [0, 0, 0], false);
	P.flip = flip;
	// LED-табло на стойках (слева за полем)
	const led = makeBoard(1024, 512); drawLed(led, '', '');
	const ledM = toon('#ffffff', {map: led.t, emissive: new THREE.Color('#ffffff'), emissiveMap: led.t, emissiveIntensity: 0.5}); ledM.userData.celPaint = 0;
	k.box(13, 6.8, 0.6, '#1e2a5a', [-34, 4, -44]);
	k.mesh(new THREE.PlaneGeometry(12.2, 6.1), ledM, [-34, 7.4, -43.68], [0, 0, 0], false);
	k.box(0.5, 4, 0.5, '#5a5f70', [-39, 0, -44]); k.box(0.5, 4, 0.5, '#5a5f70', [-29, 0, -44]);
	for (const s of [-1, 1]) { k.box(1.2, 2.6, 1.0, '#2a2a33', [-34 + s * 7.3, 6.2, -44]); k.box(0.9, 0.9, 0.05, '#4a4a55', [-34 + s * 7.3, 7.6, -43.48]); }
	P.led = led;
	// бетонная стена за полем
	for (const s of [-1, 1]) k.mesh(new THREE.PlaneGeometry(36, 4.2), toon('#ffffff', {map: sandstoneTex(20 + s, 36, 4.2)}), [s * 44, 2.1, -40.08], [0, 0, 0], false);
	k.box(36, 4.4, 0.6, '#d8cab0', [-44, 0, -40.4]); k.box(36, 4.4, 0.6, '#d8cab0', [44, 0, -40.4]);
	// флаги по стене и трибуне
	const fb = new Batch(); const fcols = ['#2a4a9a', '#e8c430', '#3a8a5a', '#2a4a9a'];
	for (let i = 0; i < 12; i++) { const x = -60 + i * 10.9; fb.cyl('#d8d6d0', x, 7, -39.5, 0.06, 0.06, 6, 6); fb.box(fcols[i % 4], x + 0.55, 9.4, -39.5, 1.1, 0.8, 0.04); }
	for (let i = 0; i < 12; i++) { const x = -60 + i * 10.9; fb.cyl('#d8d6d0', x, 13.5, 32.5, 0.06, 0.06, 4, 6); fb.box(fcols[(i + 1) % 4], x + 0.55, 14.8, 32.5, 1.1, 0.8, 0.04); }
	k.add(fb.build({}, {cast: false}));
	// турник (рама, перекладина), маты под ним
	const tb = new Batch();
	tb.box('#2a4a9a', -14.2, 1.6, -8, 0.14, 3.2, 0.14, 0, 0, 0.12); tb.box('#2a4a9a', -9.8, 1.6, -8, 0.14, 3.2, 0.14, 0, 0, -0.12);
	tb.box('#e8e6e0', -14.1, 3.05, -8, 0.3, 0.3, 0.3); tb.box('#e8e6e0', -9.9, 3.05, -8, 0.3, 0.3, 0.3);
	tb.box('#2a6a5a', -12.8, 0.15, -8, 1.5, 0.3, 2.2); tb.box('#2a5aa8', -11.3, 0.15, -8, 1.5, 0.3, 2.2);
	k.add(tb.build({}, {cast: true}));
	const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 4.4, 10), toon('#c8ccd8', {spec: 0.4})); bar.rotation.z = PI / 2; bar.position.set(-12, 3.0, -8); bar.castShadow = true; k.add(bar);
	P.bar = bar;
	// табличка FINALS у дорожки
	const fin = decalPlane(signTex2('FINALS:\n21 DAYS', 512, 256, '#1e2a5a', '#f2efe8'), 1.6, 0.8); fin.position.set(-6, 1.6, 4.6); fin.rotation.y = 0; k.add(fin);
	k.box(0.06, 1.3, 0.06, '#2a2a33', [-6.7, 0, 4.55]); k.box(0.06, 1.3, 0.06, '#2a2a33', [-5.3, 0, 4.55]);
	P.finals = fin;
	// скамейки и бутылки у дорожки
	const sb = new Batch();
	for (let i = 0; i < 3; i++) { sb.box('#b5543a', 4 + i * 3.2, 0.5, 3.6, 2.8, 0.08, 0.4); sb.box('#3a3a44', 4 + i * 3.2 - 1.2, 0.25, 3.6, 0.08, 0.5, 0.35); sb.box('#3a3a44', 4 + i * 3.2 + 1.2, 0.25, 3.6, 0.08, 0.5, 0.35); }
	for (let i = 0; i < 5; i++) sb.box(['#2a6a5a', '#2a5aa8', '#3a8a5a'][i % 3], 4.5 + i * 1.7, 0.25, 3.0, 0.5, 0.5, 0.5);
	// стартовые колодки на старте (x = -30)
	for (let i = 0; i < TRACK.lanes; i++) { sb.box('#c8ccd8', -29.4, 0.06, laneZ(i), 0.7, 0.06, 0.18); sb.box('#2a2a33', -29.2, 0.12, laneZ(i) - 0.12, 0.12, 0.16, 0.12, 0, 0, -0.5); sb.box('#2a2a33', -29.6, 0.12, laneZ(i) + 0.12, 0.12, 0.16, 0.12, 0, 0, -0.5); }
	k.add(sb.build({}, {cast: true}));
	// табло реакции (на стойках, у старта, на траве)
	const rb = makeBoard(1024, 512); drawLed(rb, 'REACTION', '0.110');
	const rbM = toon('#ffffff', {map: rb.t, emissive: new THREE.Color('#ffffff'), emissiveMap: rb.t, emissiveIntensity: 0.4}); rbM.userData.celPaint = 0;
	k.box(2.3, 1.25, 0.14, '#2a4a9a', [-27, 1.35, 4.2]);
	k.mesh(new THREE.PlaneGeometry(2.1, 1.05), rbM, [-27, 1.975, 4.28], [0, 0, 0], false);
	k.box(0.08, 1.4, 0.08, '#2a2a33', [-27.9, 0, 4.2]); k.box(0.08, 1.4, 0.08, '#2a2a33', [-26.1, 0, 4.2]);
	P.reaction = rb;
	// табло секундомера (40 / 41)
	const sw = makeBoard(1024, 384); drawLed(sw, '', '40');
	const swM = toon('#ffffff', {map: sw.t, emissive: new THREE.Color('#ffffff'), emissiveMap: sw.t, emissiveIntensity: 0.4}); swM.userData.celPaint = 0;
	k.box(2.4, 0.95, 0.14, '#2a4a9a', [8, 1.25, 16.6]);
	k.mesh(new THREE.PlaneGeometry(2.2, 0.82), swM, [8, 1.72, 16.52], [0, PI, 0], false);
	P.watch = sw;
	// лужи (видны в «прошлом» и в финале: tick по T)
	const pud: THREE.Object3D[] = [];
	const pt = [puddleTex(1), puddleTex(2), puddleTex(3)];
	const rp = rng(17);
	for (let i = 0; i < 26; i++) {
		const p = decalPlane(pt[i % 3], 2 + rp() * 4, 1.2 + rp() * 2.2); p.rotation.x = -PI / 2; p.position.set(-40 + rp() * 80, 0.02, TRACK.z0 + 0.6 + rp() * 8.6); p.rotation.z = rp() * PI; k.add(p); pud.push(p);
	}
	P.puddles = pud;
	// деревья за стеной и горизонт
	for (let i = 0; i < 8; i++) k.prop('trees', 8 + (i % 3) * 2, (i < 4 ? -48 - i * 7 : 48 + (i - 4) * 7), -50 - (i % 2) * 6, i * 1.3, {node: 'NormalTree_' + ((i % 5) + 1), toon: {sat: 0.6, tint: '#a9d38c'}, ink: false});
	for (const x of [-55, -40, 40, 55]) k.prop('lamp', 14, x, 34, PI);
		for (let i = 0; i < 26; i++) { const a = (i / 26) * PI * 2; k.prop('trees', 9 + (i % 4) * 2, Math.cos(a) * 95, Math.sin(a) * 85 - 10, i * 0.7, {node: 'NormalTree_' + ((i % 5) + 1), toon: {sat: 0.6, tint: '#9cc87e'}, ink: false}); }
	k.add(hills());
	const mt = mountains(5); mt.position.set(30, 40, -260); k.add(mt);
	k.add(clouds(12, 14, 230, 0, -10));
	const hp: [number, number][] = []; for (let i = 0; i < 22; i++) hp.push([-110 + i * 10 + ((i * 37) % 7), -72 - ((i * 13) % 3) * 9]);
	for (let i = 0; i < 10; i++) { hp.push([-95 - (i % 2) * 10, -60 + i * 11]); hp.push([95 + (i % 2) * 10, -60 + i * 11]); }
	k.add(houses(9, hp));
	for (let i = 0; i < 18; i++) if (Math.abs(-100 + i * 12) > 44) k.prop('trees', 7 + (i % 3) * 2, -100 + i * 12, -64 - (i % 2) * 5, i * 0.9, {node: 'NormalTree_' + ((i % 5) + 1), toon: {sat: 0.6, tint: '#a9d38c'}, ink: false});
	// стойки с блинами, стойка с шестами у стены
	const eq = new Batch();
	for (const [x, z] of [[-8, -30.5], [6, -31], [22, -30.5]] as [number, number][]) { eq.box('#2a2a33', x, 0.6, z, 1.6, 0.08, 0.5); for (let i = 0; i < 4; i++) { eq.cyl('#2a2a33', x - 0.6 + i * 0.4, 0.55 + (i % 2) * 0.05, z, 0.42 - i * 0.04, 0.42 - i * 0.04, 0.12, 20, PI / 2); } eq.box('#2e5aa8', x + 2, 0.2, z + 0.4, 1.4, 0.4, 0.8); }
	for (let i = 0; i < 6; i++) eq.cyl('#3a3a44', 30 + i * 0.25, 1.5, -39.2, 0.025, 0.025, 3.2, 5, -0.3, 0);
	eq.box('#3a3a44', 30.6, 2.2, -38.8, 1.8, 0.06, 0.06);
	k.add(eq.build({}, {cast: true}));
	// воронка с камнями в центре поля (17.9–19.5) и обломки у стены под табло (19.4–20.2)
	const rockM = toon('#e8e4dc'), rockD = toon('#b8b0a4');
	const crater = new THREE.Group(); const rc = rng(44);
	for (let i = 0; i < 46; i++) { const a = rc() * PI * 2, d = 2.2 + rc() * 3.2, sz = 0.35 + rc() * 1.1; const m = new THREE.Mesh(new THREE.DodecahedronGeometry(sz, 0), i % 3 ? rockM : rockD); m.position.set(Math.cos(a) * d, sz * 0.4, Math.sin(a) * d * 0.8); m.rotation.set(rc() * 3, rc() * 3, rc() * 3); m.scale.y = 0.6 + rc() * 0.4; m.castShadow = true; m.receiveShadow = true; crater.add(m); }
	const pit = new THREE.Mesh(new THREE.CircleGeometry(2.6, 24), toon('#7a6a50')); pit.rotation.x = -PI / 2; pit.position.y = 0.03; pit.scale.y = 0.8; crater.add(pit);
	const ring = new THREE.Mesh(new THREE.RingGeometry(4.8, 6.2, 32), toon('#8a7a5a')); ring.rotation.x = -PI / 2; ring.position.y = 0.025; crater.add(ring);
	crater.position.set(0, 0, -8); k.add(crater);
	const rubble = new THREE.Group();
	for (let i = 0; i < 30; i++) { const sz = 0.18 + rc() * 0.5; const m = new THREE.Mesh(new THREE.DodecahedronGeometry(sz, 0), i % 2 ? rockM : toon('#e2d4b8')); m.position.set(-36 + rc() * 8, sz * 0.4, -39.4 + rc() * 1.6); m.rotation.set(rc() * 3, rc() * 3, rc() * 3); m.castShadow = true; rubble.add(m); }
	const hole = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.3), toon('#6a5a48')); hole.position.set(-32, 0.65, -40.06); rubble.add(hole);
	k.add(rubble);
	// трава травинками (пул; шот ставит вокруг камеры)
	const gp = grassPool(16000); k.add(gp.mesh); P.grass = gp;
	k.loc.tick = (T) => { for (const p of pud) p.visible = T > 26.3; gp.hide(); crater.visible = T > 17.8 && T < 19.5; rubble.visible = T > 19.4 && T < 20.2; };
});

function uvTile(g: THREE.PlaneGeometry, su: number, sv: number) {
	const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); uv.needsUpdate = true; return g;
}

/** дальние холмы: рисованное кольцо (слой 1, без туши) */
function hills() {
	const W = 2048, H = 256; const [c, x] = canvas(W, H); const r = rng(4);
	x.clearRect(0, 0, W, H);
	for (const [col, amp, base] of [['#8fae9a', 70, 150], ['#6f9a6a', 50, 200]] as [string, number, number][]) {
		x.fillStyle = col; x.beginPath(); x.moveTo(0, H);
		for (let i = 0; i <= 64; i++) { const u = i / 64; x.lineTo(u * W, base - amp * (0.5 + 0.5 * Math.sin(u * 13 + r() * 0.6)) * (0.6 + 0.4 * Math.sin(u * 5.3))); }
		x.lineTo(W, H); x.closePath(); x.fill();
	}
	const m = new THREE.MeshBasicMaterial({map: tex(c, {repeat: true}), transparent: true, depthWrite: false, fog: false, side: THREE.BackSide});
	const me = new THREE.Mesh(new THREE.CylinderGeometry(300, 300, 60, 64, 1, true), m); me.position.y = 22; me.layers.set(1); return me;
}
