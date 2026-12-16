// Студия телевикторины «MIND MASTERS» (финал, день 1000). Локальные координаты: центр сцены (0,0,0), зал — в +Z, экран — в −Z.
// Живые части (экран, табло, рыбка, пушка, словарь, карандаш, телекамера, жвачка, карты) управляются из шотов через studioState().
import * as THREE from 'three';
import {defineLocation, tiles, paintedWall, signTex, decalPlane, tiledPlane, Batch, toon, canvas, tex, rng, inkLine, dryBrush, shade, noOutline} from '../../kit/location';
import {makeFish, setFish, makeBowl, updateBowl, cardAtlas, cardUV, FishRig, glassMat} from '../props';
import {rnd, clamp, eOut} from '../../engine/core';

const PI = Math.PI;
export const HERO_POD: [number, number] = [-2.5, 0.2];    // подиум героя (x, z)
export const CHAMP_POD: [number, number] = [2.5, 0.2];    // подиум чемпиона
export const HOST_POS: [number, number] = [0, -2.6];      // стол ведущего
export const CANNON: [number, number] = [0, 2.4];         // пушка для карт
export const SEAT: [number, number] = [1.2, 7.4];         // пустое кресло RESERVED (первый ряд)
export const DOOR: [number, number] = [-11.2, 5.2];       // дверь, у неё охранник
export const CAMRIG: [number, number] = [-5.6, 4.6];      // телекамера
export const POD_YAW = 0.32;                              // подиумы развёрнуты к центру зала

// ---------- рисованные текстуры ----------
function screenCanvas() { const [c, x] = canvas(1536, 640); return {c, x}; }
function drawScreen(x: CanvasRenderingContext2D, mode: string, v: number, T: number) {
	const W = 1536, H = 640;
	const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1c1440'); g.addColorStop(1, '#3a1a52'); x.fillStyle = g; x.fillRect(0, 0, W, H);
	// бегущие огоньки по рамке
	for (let i = 0; i < 64; i++) { const on = (Math.floor(T * 8) + i) % 4 === 0; x.fillStyle = on ? '#ffe7a0' : '#7a5a30';
		const p = i / 64; const px = p < 0.5 ? p * 2 * W : (1 - (p - 0.5) * 2) * W; x.beginPath(); x.arc(px, p < 0.5 ? 18 : H - 18, 9, 0, 7); x.fill(); }
	x.textAlign = 'center'; x.textBaseline = 'middle';
	if (mode === 'logo') {
		x.font = '900 150px Montserrat'; x.fillStyle = '#ffd36a'; x.fillText('MIND', W / 2, H * 0.36); x.fillStyle = '#f4f0ff'; x.fillText('MASTERS', W / 2, H * 0.66);
		x.strokeStyle = '#ffd36a'; x.lineWidth = 8; x.beginPath(); x.arc(W / 2, H / 2, 300 + 6 * Math.sin(T * 3), 0, 7); x.stroke();
	} else if (mode === 'final') {
		x.font = '900 190px Montserrat'; x.fillStyle = Math.floor(T * 6) % 2 ? '#ffd36a' : '#fff2c4'; x.fillText('FINAL', W / 2, H * 0.34); x.fillText('ROUND', W / 2, H * 0.68);
	} else if (mode === 'cards') {   // карты веером летят по экрану (v = 0..1 прогресс)
		for (let i = 0; i < 26; i++) { const px = ((i * 137 + v * 5200) % (W + 300)) - 150, py = 130 + (i % 4) * 120; x.save(); x.translate(px, py); x.rotate((i % 5 - 2) * 0.1);
			x.fillStyle = '#fbf6ea'; x.fillRect(-55, -78, 110, 156); x.strokeStyle = '#2a1f2e'; x.lineWidth = 5; x.strokeRect(-55, -78, 110, 156);
			x.fillStyle = i % 2 ? '#d23a3a' : '#2a1f2e'; x.font = '900 70px Montserrat'; x.fillText('A23456789JQK'[i % 12], 0, 4); x.restore(); }
	} else if (mode === 'timer') {
		x.font = '900 330px Montserrat'; x.fillStyle = '#ff6a5a'; x.fillText('00:' + String(Math.max(0, Math.round(v))).padStart(2, '0'), W / 2, H / 2 + 10);
	} else if (mode === 'count') {
		x.font = '900 300px Montserrat'; x.fillStyle = '#ffd36a'; x.fillText(String(Math.round(v)), W / 2, H / 2 + 10);
	}
	// растр экрана
	x.fillStyle = 'rgba(0,0,0,0.13)'; for (let y = 0; y < H; y += 6) x.fillRect(0, y, W, 2);
}
function counterCanvas() { const [c, x] = canvas(512, 160); return {c, x}; }
function drawCounter(x: CanvasRenderingContext2D, label: string, v: string, hot: number) {
	x.fillStyle = '#120c20'; x.fillRect(0, 0, 512, 160);
	x.textAlign = 'center'; x.textBaseline = 'middle';
	x.font = '700 34px Montserrat'; x.fillStyle = '#9a8ac8'; x.fillText(label, 256, 30);
	x.font = '900 104px Montserrat'; x.fillStyle = hot > 0 ? '#ffe9a0' : '#ffb84a'; x.fillText(v, 256, 100);
	x.strokeStyle = '#ffb84a'; x.lineWidth = 6; x.strokeRect(4, 4, 504, 152);
}
function podiumFront(seed: number, name: string, col: string) {
	const [c, x] = canvas(640, 560); const r = rng(seed);
	x.fillStyle = col; x.fillRect(0, 0, 640, 560);
	dryBrush(x, 0, 0, 640, 560, [shade(col, -0.12), shade(col, 0.1)], 600, r, {ang: PI / 2, len: 80, th: 8, alpha: 0.18});
	x.fillStyle = '#d8b048'; x.fillRect(0, 30, 640, 18); x.fillRect(0, 512, 640, 18);
	for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(255,230,160,0.45)'; x.beginPath(); x.moveTo(40 + i * 70, 520); x.lineTo(70 + i * 70, 470); x.lineTo(100 + i * 70, 520); x.fill(); }
	x.font = '900 70px Montserrat'; x.textAlign = 'center'; x.fillStyle = '#fff3d0'; x.fillText(name, 320, 440);
	inkLine(x, [[4, 4], [636, 4], [636, 556], [4, 556], [4, 4]], 6, r);
	return tex(c, {repeat: false});
}
function crowdCard(seed: number, w = 2048, h = 512) {   // рисованная массовка на трибунах: головы, плечи, руки, плакаты
	const [c, x] = canvas(w, h); const r = rng(seed);
	const cols = ['#c24a4a', '#3d6fb6', '#e2a52c', '#5a8a5a', '#8a4a8a', '#d87a3a', '#4a4a6a', '#e8e0cc'];
	const skins = ['#f2cdb0', '#d8a07a', '#a8704e', '#7a4e36', '#eabf9e'];
	for (let row = 0; row < 2; row++) for (let i = 0; i < 26; i++) {
		const cx = i * (w / 25) + (row ? w / 50 : 0) + (r() - 0.5) * 20, by = h - row * 200, s = 0.85 + r() * 0.3;
		x.fillStyle = cols[Math.floor(r() * cols.length)]; x.strokeStyle = '#2a1f2e'; x.lineWidth = 5;
		x.beginPath(); x.ellipse(cx, by - 40 * s, 52 * s, 80 * s, 0, PI, 0); x.lineTo(cx + 52 * s, by); x.lineTo(cx - 52 * s, by); x.closePath(); x.fill(); x.stroke();
		x.fillStyle = skins[Math.floor(r() * skins.length)]; x.beginPath(); x.arc(cx, by - 150 * s, 36 * s, 0, 7); x.fill(); x.stroke();
		x.fillStyle = ['#2a1a14', '#6a3a22', '#d8d8e0', '#c98a3a'][Math.floor(r() * 4)]; x.beginPath(); x.arc(cx, by - 160 * s, 37 * s, PI * 1.05, PI * 1.95); x.fill();
		x.fillStyle = '#2a1f2e'; x.beginPath(); x.arc(cx - 11 * s, by - 150 * s, 4, 0, 7); x.arc(cx + 11 * s, by - 150 * s, 4, 0, 7); x.fill();
		if (r() < 0.18) { x.fillStyle = '#fff6dc'; x.fillRect(cx - 60, by - 290 * s, 120, 70); x.strokeRect(cx - 60, by - 290 * s, 120, 70); x.fillStyle = '#c23a3a'; x.font = '900 40px Montserrat'; x.textAlign = 'center'; x.fillText(r() < 0.5 ? '162' : 'GO!', cx, by - 240 * s); }
	}
	return tex(c, {repeat: false});
}
function clockCanvas() { const [c, x] = canvas(256, 256); return {c, x}; }
function drawClock(x: CanvasRenderingContext2D, hours: number) {
	x.clearRect(0, 0, 256, 256); x.fillStyle = '#fbf3df'; x.strokeStyle = '#2a1f2e'; x.lineWidth = 10; x.beginPath(); x.arc(128, 128, 118, 0, 7); x.fill(); x.stroke();
	for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; x.lineWidth = 6; x.beginPath(); x.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); x.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); x.stroke(); }
	const ah = (hours / 12) * PI * 2, am = hours * PI * 2;
	x.lineWidth = 12; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.sin(ah) * 60, 128 - Math.cos(ah) * 60); x.stroke();
	x.lineWidth = 7; x.strokeStyle = '#c23a3a'; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.sin(am) * 95, 128 - Math.cos(am) * 95); x.stroke();
}

// ---------- детали студии: текстуры и мебель ----------
/** «металл» для lathe: вертикальные полосы отражений (u — вокруг) и светлый пояс */
function metalTex(base: string, hi: string, lo: string) { const [c, x] = canvas(512, 128); const r = rng(base.length * 7);
	x.fillStyle = base; x.fillRect(0, 0, 512, 128);
	const band = (u: number, w: number, col: string) => { const g = x.createLinearGradient(u - w, 0, u + w, 0); g.addColorStop(0, base); g.addColorStop(0.5, col); g.addColorStop(1, base); x.fillStyle = g; x.fillRect(u - w, 0, w * 2, 128); };
	for (let i = 0; i < 4; i++) { band(i * 128 + 30, 26, lo); band(i * 128 + 78, 9, hi); band(i * 128 + 100, 4, hi); }
	x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(0, 54, 512, 6); void r;
	return tex(c, {repeat: false}); }
function notepadTex(seed: number) { const [c, x] = canvas(256, 352); const r = rng(seed + 60); x.fillStyle = '#fbf6e6'; x.fillRect(0, 0, 256, 352);
	x.strokeStyle = 'rgba(80,120,200,0.45)'; x.lineWidth = 2; for (let y = 50; y < 352; y += 22) { x.beginPath(); x.moveTo(0, y); x.lineTo(256, y); x.stroke(); }
	x.strokeStyle = 'rgba(200,60,60,0.5)'; x.beginPath(); x.moveTo(34, 0); x.lineTo(34, 352); x.stroke();
	x.strokeStyle = '#2a2a6a'; x.lineWidth = 3; for (let l = 0; l < 7; l++) { x.beginPath(); let px = 44; const y = 66 + l * 22; x.moveTo(px, y); while (px < 200 - r() * 60) { px += 6; x.lineTo(px, y - 4 + r() * 6); } x.stroke(); }
	return tex(c, {repeat: false}); }
function hostDeskTex() { const [c, x] = canvas(1024, 256); const r = rng(19);
	const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#3a1a4a'); g.addColorStop(1, '#1e1028'); x.fillStyle = g; x.fillRect(0, 0, 1024, 256);
	x.fillStyle = '#d8b048'; x.fillRect(0, 10, 1024, 10); x.fillRect(0, 236, 1024, 10);
	for (let i = 0; i < 40; i++) { x.fillStyle = i % 2 ? '#ffe7a0' : '#ffb84a'; x.beginPath(); x.arc(14 + i * 25.6, 40, 5, 0, 7); x.fill(); x.beginPath(); x.arc(14 + i * 25.6, 216, 5, 0, 7); x.fill(); }
	x.strokeStyle = '#ffd36a'; x.lineWidth = 6; x.beginPath(); x.arc(512, 128, 70, 0, 7); x.stroke();
	x.fillStyle = '#ffd36a'; x.font = '900 44px Montserrat'; x.textAlign = 'center'; x.fillText('MIND', 512, 120); x.fillStyle = '#f4f0ff'; x.font = '900 30px Montserrat'; x.fillText('MASTERS', 512, 156);
	for (const sx of [200, 824]) { for (let i = 0; i < 5; i++) { x.strokeStyle = `rgba(255,211,106,${0.6 - i * 0.1})`; x.lineWidth = 4; x.beginPath(); x.moveTo(sx - 120 + i * 60, 70); x.lineTo(sx - 150 + i * 60, 190); x.stroke(); } }
	dryBrush(x, 0, 0, 1024, 256, ['rgba(255,255,255,0.3)', 'rgba(0,0,0,0.4)'], 200, r, {len: 60, th: 6, alpha: 0.06});
	const t = tex(c, {repeat: false}); return t; }
function cueTex() { const [c, x] = canvas(256, 168); x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, 256, 168); x.fillStyle = '#c23a3a'; x.fillRect(0, 0, 256, 26);
	x.fillStyle = '#fff'; x.font = '800 18px Montserrat'; x.fillText('MIND MASTERS · FINAL', 14, 19); x.fillStyle = '#2a1f2e'; x.font = '800 26px Montserrat'; x.fillText('"Lock it in?"', 18, 70);
	x.fillStyle = 'rgba(42,31,46,0.5)'; for (let i = 0; i < 4; i++) x.fillRect(18, 92 + i * 18, 180 - i * 25, 7); return tex(c, {repeat: false}); }
function gaugeTex() { const [c, x] = canvas(128, 128); x.fillStyle = '#fbf6ea'; x.beginPath(); x.arc(64, 64, 63, 0, 7); x.fill();
	x.strokeStyle = '#d23a3a'; x.lineWidth = 10; x.beginPath(); x.arc(64, 64, 48, -0.3, 0.9); x.stroke(); x.strokeStyle = '#2a1f2e'; x.lineWidth = 3;
	for (let i = 0; i <= 10; i++) { const a = PI * 0.75 + (i / 10) * PI * 1.5; x.beginPath(); x.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); x.lineTo(64 + Math.cos(a) * 56, 64 + Math.sin(a) * 56); x.stroke(); }
	x.lineWidth = 5; x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + Math.cos(0.5) * 46, 64 + Math.sin(0.5) * 46); x.stroke(); x.fillStyle = '#2a1f2e'; x.beginPath(); x.arc(64, 64, 7, 0, 7); x.fill();
	return tex(c, {repeat: false}); }
function hazardTex() { const [c, x] = canvas(512, 32); x.fillStyle = '#ffcf3f'; x.fillRect(0, 0, 512, 32); x.fillStyle = '#1e1a22';
	for (let i = -1; i < 20; i++) { x.beginPath(); x.moveTo(i * 32, 32); x.lineTo(i * 32 + 16, 32); x.lineTo(i * 32 + 32, 0); x.lineTo(i * 32 + 16, 0); x.fill(); } return tex(c, {repeat: false}); }
let _cb: THREE.Texture | null = null;
function cardBackTex() { if (_cb) return _cb; const [c, x] = canvas(256, 384); x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, 256, 384); x.fillStyle = '#b8283a'; x.fillRect(14, 14, 228, 356);
	x.strokeStyle = '#fbe0a0'; x.lineWidth = 3; for (let i = -20; i < 40; i++) { x.beginPath(); x.moveTo(14 + i * 14, 14); x.lineTo(14 + i * 14 + 356, 370); x.stroke(); x.beginPath(); x.moveTo(14 + i * 14, 370); x.lineTo(14 + i * 14 + 356, 14); x.stroke(); }
	x.fillStyle = '#b8283a'; x.fillRect(0, 0, 14, 384); x.fillRect(242, 0, 14, 384); x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, 14, 384); x.fillRect(242, 0, 14, 384); x.fillRect(0, 0, 256, 14); x.fillRect(0, 370, 256, 14);
	x.fillStyle = '#fbf6ea'; x.beginPath(); x.arc(128, 192, 46, 0, 7); x.fill(); x.fillStyle = '#b8283a'; x.font = '900 40px Montserrat'; x.textAlign = 'center'; x.fillText('MM', 128, 206);
	_cb = tex(c, {repeat: false}); return _cb; }
function velvetTex() { const [c, x] = canvas(256, 256); const r = rng(23); x.fillStyle = '#9a2638'; x.fillRect(0, 0, 256, 256);
	for (let i = 0; i < 1800; i++) { x.fillStyle = r() < 0.5 ? 'rgba(60,8,18,0.16)' : 'rgba(220,90,110,0.12)'; x.fillRect(r() * 256, r() * 256, 1 + r() * 3, 4 + r() * 10); }
	for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(40,6,14,0.35)'; x.fillRect(0, 60 + i * 50, 256, 3); } return tex(c, {repeat: false}); }
/** театральное кресло: бархатное сиденье и спинка, подлокотники, латунный номер */
function theaterSeat(vel: THREE.Material, frm: THREE.Material, brass: THREE.Material, n: number) {
	const g = new THREE.Group();
	const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.5, 2, 1, 2), vel); seat.position.set(0, 0.44, 0.02); seat.castShadow = true; g.add(seat);
	const back = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 0.12), vel); back.position.set(0, 0.82, -0.25); back.rotation.x = -0.12; back.castShadow = true; g.add(back);
	const shell = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.66, 0.05), frm); shell.position.set(0, 0.82, -0.32); shell.rotation.x = -0.12; g.add(shell);
	for (const sx of [-0.31, 0.31]) { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.48), frm); arm.position.set(sx, 0.66, 0); g.add(arm);
		const side = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 0.5), frm); side.position.set(sx, 0.32, 0); g.add(side);
		const cap = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.015, 0.1), brass); cap.position.set(sx, 0.695, 0.2); g.add(cap); }
	const num = decalPlane(signTex(String(n), 0.08, 0.05, {bg: '#d8b048', fg: '#2a1f2e', seed: 70 + n}), 0.08, 0.05); num.position.set(0, 1.1, -0.36); num.rotation.y = PI; num.rotation.x = 0.12; g.add(num);
	return g;
}

// ---------- словарь: текстуры и изгиб страниц ----------
const WORDS = ['abacus', 'abandon', 'abate', 'abbey', 'abdomen', 'abide', 'ability', 'ablaze', 'aboard', 'abolish', 'abound', 'abridge', 'abrupt', 'absorb', 'abstract', 'absurd', 'abundant', 'abyss',
	'banana', 'bandit', 'banjo', 'banquet', 'barrel', 'basin', 'beacon', 'bicycle', 'blizzard', 'bonfire', 'boulder', 'bramble', 'bridge', 'bubble', 'bucket', 'butter', 'cactus', 'candle', 'canyon', 'castle'];
const POS = ['n.', 'v.', 'adj.', 'adv.'];
const _pt: Record<number, THREE.Texture> = {};
function dictPageTex(v: number) {
	if (_pt[v]) return _pt[v];
	const W = 512, H = 736; const [c, x] = canvas(W, H); const r = rng(40 + v * 7);
	const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#efe2c2'); g.addColorStop(0.12, '#fbf4e2'); g.addColorStop(0.88, '#fbf4e2'); g.addColorStop(1, '#efe2c2'); x.fillStyle = g; x.fillRect(0, 0, W, H);
	x.fillStyle = '#2a1f2e'; x.textBaseline = 'top';
	x.font = '700 20px Montserrat'; const w0 = WORDS[(v * 5) % WORDS.length], w1 = WORDS[(v * 5 + 6) % WORDS.length];
	x.textAlign = 'left'; x.fillText(w0.toUpperCase(), 40, 26); x.textAlign = 'right'; x.fillText(w1.toUpperCase() + '   ' + (100 + v * 37), W - 40, 26); x.textAlign = 'left';
	x.fillRect(40, 54, W - 80, 2);
	if (v % 3 === 0) { x.font = '900 120px Montserrat'; x.fillStyle = '#7a2a1a'; x.fillText('ABCB'[v % 4], 44, 70); x.fillStyle = '#2a1f2e'; }
	for (let col = 0; col < 2; col++) { let y = v % 3 === 0 && col === 0 ? 210 : 72; let k = (v * 11 + col * 7) % WORDS.length; const x0 = 40 + col * 222;
		while (y < H - 40) { x.font = '800 19px Montserrat'; x.fillStyle = '#2a1f2e'; const hw = WORDS[k % WORDS.length]; x.fillText(hw, x0, y); const ww = x.measureText(hw).width;
			x.font = 'italic 600 15px Montserrat'; x.fillStyle = '#7a2a1a'; x.fillText(POS[k % 4], x0 + ww + 6, y + 3);
			y += 24; const lines = 2 + Math.floor(r() * 3);
			for (let l = 0; l < lines && y < H - 40; l++) { x.fillStyle = 'rgba(42,31,46,0.62)'; let px = x0 + (l === 0 ? 0 : 0); const end = x0 + 200 - (l === lines - 1 ? r() * 90 : r() * 10);
				while (px < end) { const wl = 10 + r() * 34; x.fillRect(px, y + 5, Math.min(wl, end - px), 6); px += wl + 6; } y += 17; }
			y += 10; k++; }
	}
	x.strokeStyle = 'rgba(42,31,46,0.25)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(W / 2, 70); x.lineTo(W / 2, H - 40); x.stroke();
	x.fillStyle = 'rgba(120,90,40,0.08)'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(r() * W, r() * H, 2 + r() * 10, 0, 7); x.fill(); }
	const t = tex(c, {repeat: false}); _pt[v] = t; return t;
}
let _lt: THREE.Texture | null = null;
function leatherTex() {
	if (_lt) return _lt; const [c, x] = canvas(512, 512); const r = rng(77);
	x.fillStyle = '#5a2a1a'; x.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 2500; i++) { x.fillStyle = r() < 0.5 ? 'rgba(30,10,4,0.18)' : 'rgba(140,70,40,0.14)'; x.fillRect(r() * 512, r() * 512, 2 + r() * 4, 1 + r() * 3); }
	x.strokeStyle = '#e8c050'; x.lineWidth = 6; x.strokeRect(24, 24, 464, 464); x.lineWidth = 2; x.strokeRect(38, 38, 436, 436);
	for (const [cx, cy] of [[38, 38], [474, 38], [38, 474], [474, 474]]) { x.fillStyle = '#e8c050'; x.beginPath(); x.arc(cx, cy, 10, 0, 7); x.fill(); }
	x.fillStyle = '#e8c050'; x.font = '900 54px Montserrat'; x.textAlign = 'center'; x.fillText('DICTIONARY', 256, 236); x.font = '700 28px Montserrat'; x.fillText('COMPLETE · A–Z', 256, 292);
	_lt = tex(c, {repeat: false}); return _lt;
}
let _et: THREE.Texture | null = null;
function pageEdgeTex() {
	if (_et) return _et; const [c, x] = canvas(256, 64); const r = rng(9);
	x.fillStyle = '#f2e6c8'; x.fillRect(0, 0, 256, 64);
	for (let y = 0; y < 64; y += 1.5) { x.fillStyle = `rgba(120,90,50,${0.12 + r() * 0.18})`; x.fillRect(0, y, 256, 0.7); }
	x.fillStyle = 'rgba(194,40,58,0.55)'; x.fillRect(0, 0, 256, 3); x.fillRect(0, 61, 256, 3);
	_et = tex(c, {repeat: false}); return _et;
}
/** раскрытая страница: плоскость, у корешка опускается дугой */
function curvedPage(sx: number) {
	const geo = new THREE.PlaneGeometry(0.228, 0.34, 16, 1); geo.rotateX(-PI / 2); const pos = geo.attributes.position;
	for (let i = 0; i < pos.count; i++) { const u = (pos.getX(i) + 0.114) / 0.228; const d = sx > 0 ? u : 1 - u; pos.setY(i, -0.022 * Math.pow(1 - d, 3) + 0.004 * Math.sin(d * PI)); }
	geo.computeVertexNormals(); return geo;
}
/** лист: ph 0 лежит справа, 1 — слева; посередине гнётся «волной» */
function bendPage(pv: THREE.Object3D, ph: number) {
	const geo = pv.userData.geo as THREE.BufferGeometry; const base = pv.userData.base as Float32Array; const pos = geo.attributes.position;
	const th = PI * ph, curl = -1.1 * Math.sin(PI * ph);
	const n = 18, L = 0.228, ds = L / n; const xs: number[] = [0], ys: number[] = [0];
	for (let i = 1; i <= n; i++) { const a = th + curl * (i / n) * (i / n); xs.push(xs[i - 1] + Math.cos(a) * ds); ys.push(ys[i - 1] + Math.sin(a) * ds); }
	for (let k = 0; k < pos.count; k++) { const bx = base[k * 3]; const i = Math.round((bx / L) * n); pos.setXYZ(k, xs[i], ys[i], base[k * 3 + 2]); }
	pos.needsUpdate = true; geo.computeVertexNormals();
	const gb = pv.userData.geoB as THREE.BufferGeometry; gb.attributes.position.array.set(pos.array as Float32Array); gb.attributes.position.needsUpdate = true; gb.computeVertexNormals();
}

// ---------- состояние живых частей на кадр ----------
export type StudioState = {
	screen?: {mode: string; v?: number}; heroCount?: string; champCount?: string; hot?: number;
	fish?: {t: number; mode: 'swim' | 'turn' | 'freeze' | 'startle'; k?: number};
	bowlShake?: number; cannon?: number; dict?: number; pencil?: number; camDroop?: number; clock?: number;
	cards?: number; tower?: number; onair?: number; beams?: number; past?: boolean; items?: boolean;
};
type Rig = {
	screenC: ReturnType<typeof screenCanvas>; screenT: THREE.Texture; heroC: ReturnType<typeof counterCanvas>; heroT: THREE.Texture; champC: ReturnType<typeof counterCanvas>; champT: THREE.Texture;
	fish: FishRig; bowl: THREE.Group; cannon: THREE.Group; barrel: THREE.Object3D; pages: THREE.Object3D[]; pencilA: THREE.Object3D; pencilB: THREE.Object3D; camHead: THREE.Object3D;
	clockC: ReturnType<typeof clockCanvas>; clockT: THREE.Texture; cards: THREE.InstancedMesh; tower: THREE.InstancedMesh; onair: THREE.MeshBasicMaterial; beams: THREE.MeshBasicMaterial[];
	last: Record<string, string>;
};
let RIG: Rig | null = null;

export const useStudio = defineLocation('studio', [1000, 0, 0], (k) => {
	const b = new Batch();
	// пол: тёмная плитка, на сцене — круг с золотым кольцом и лучами
	k.mesh(tiledPlane(30, 34, 4), toon('#ffffff', {map: tiles(12, '#3a3050', 8)}), [0, 0, 2], [-PI / 2, 0, 0], false);
	{ const [c, x] = canvas(2048, 2048); const r = rng(4); const C = 1024;
		x.fillStyle = '#2a2244'; x.beginPath(); x.arc(C, C, 1000, 0, 7); x.fill();
		for (let i = 0; i < 24; i++) { const a = (i / 24) * PI * 2; x.fillStyle = i % 2 ? '#3a2e5c' : '#33285a'; x.beginPath(); x.moveTo(C, C); x.arc(C, C, 900, a, a + PI / 12); x.fill(); }
		x.strokeStyle = '#d8b048'; x.lineWidth = 40; x.beginPath(); x.arc(C, C, 960, 0, 7); x.stroke(); x.lineWidth = 12; x.beginPath(); x.arc(C, C, 880, 0, 7); x.stroke();
		x.lineWidth = 16; x.beginPath(); x.arc(C, C, 300, 0, 7); x.stroke();
		dryBrush(x, 0, 0, 2048, 2048, ['rgba(255,255,255,0.4)', 'rgba(0,0,0,0.5)'], 900, r, {len: 120, th: 10, alpha: 0.06});
		for (let i = 0; i < 30; i++) inkLine(x, [[C + (r() - 0.5) * 1800, C + (r() - 0.5) * 1800], [C + (r() - 0.5) * 1800, C + (r() - 0.5) * 1800]], 2, r, {col: 'rgba(20,14,30,0.25)'});
		const m = toon('#ffffff', {map: tex(c, {repeat: false}), transparent: true}); m.userData.celPaint = 0;
		const d = k.mesh(new THREE.PlaneGeometry(13.6, 13.6), m, [0, 0.004, 0], [-PI / 2, 0, 0], false); d.layers.set(1); }
	// стены и потолок (тени не отбрасывают: ключ — «прожектор» сверху)
	const wallM = (seed: number, w: number, h: number, base: string) => toon('#ffffff', {map: paintedWall(seed, w, h, {base, plinth: shade(base, -0.25), plinthH: 0.6, ppm: 60})});
	k.mesh(new THREE.PlaneGeometry(26, 10), wallM(31, 26, 10, '#4a3a6a'), [0, 5, -8], [0, 0, 0], false);
	k.mesh(new THREE.PlaneGeometry(34, 10), wallM(32, 34, 10, '#463862'), [-12.5, 5, 6], [0, PI / 2, 0], false);
	k.mesh(new THREE.PlaneGeometry(34, 10), wallM(33, 34, 10, '#463862'), [12.5, 5, 6], [0, -PI / 2, 0], false);
	k.mesh(new THREE.PlaneGeometry(26, 10), wallM(34, 26, 10, '#3a2e52'), [0, 5, 22], [0, PI, 0], false);
	k.mesh(new THREE.PlaneGeometry(26, 34), toon('#2a2238'), [0, 9.6, 6], [PI / 2, 0, 0], false);
	// акустические панели и колонны на стенах
	for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { b.box('#5a4a80', s * 12.35, 3.2, -4 + i * 4.2, 0.2, 4.5, 2.6); b.box('#d8b048', s * 12.3, 0.9, -4 + i * 4.2, 0.24, 0.08, 2.7); }
	for (let i = 0; i < 6; i++) b.box('#5a4a80', -10 + i * 4, 3.2, -7.85, 2.6, 4.5, 0.2);
	// гигантский экран в раме
	const screenC = screenCanvas(); const screenT = tex(screenC.c, {repeat: false});
	const scr = new THREE.Mesh(new THREE.PlaneGeometry(10.8, 4.5), new THREE.MeshBasicMaterial({map: screenT, toneMapped: false})); scr.position.set(0, 4.6, -7.6); scr.layers.set(1); k.add(scr);
	b.box('#2a2036', 0, 4.6, -7.75, 11.4, 5.1, 0.25); b.box('#d8b048', 0, 2.0, -7.6, 11.6, 0.18, 0.3); b.box('#d8b048', 0, 7.2, -7.6, 11.6, 0.18, 0.3);
	// ON AIR
	const onair = new THREE.MeshBasicMaterial({map: signTex('ON AIR', 1.8, 0.6, {bg: '#c22a2a', fg: '#fff2e0', seed: 2}), toneMapped: false});
	const oa = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.6), onair); oa.position.set(-8.2, 6.6, -7.7); oa.layers.set(1); k.add(oa); b.box('#1e1828', -8.2, 6.6, -7.8, 2.0, 0.8, 0.12);
	// ферма с прожекторами под потолком + лучи
	for (const z of [-4, 1, 6]) { b.box('#5a5a66', 0, 7.6, z, 22, 0.12, 0.12); b.box('#5a5a66', 0, 7.2, z, 22, 0.12, 0.12); for (let i = -10; i <= 10; i += 1) b.box('#5a5a66', i, 7.4, z, 0.06, 0.45, 0.06, 0, 0, 0.6); }
	const beams: THREE.MeshBasicMaterial[] = [];
	for (let i = 0; i < 8; i++) {
		const x0 = -8 + i * 2.3, z0 = i % 2 ? -4 : 1; b.cyl('#2a2a30', x0, 7.0, z0, 0.18, 0.24, 0.45, 10); b.cyl('#ffe7b0', x0, 6.77, z0, 0.17, 0.17, 0.02, 10);
		const bm = new THREE.MeshBasicMaterial({color: i % 3 === 0 ? '#ffd9a0' : i % 3 === 1 ? '#c8a8ff' : '#ffe9c8', transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending, fog: false});
		const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 1.6, 6.6, 20, 1, true), bm); cone.position.set(x0 * 0.85, 3.6, z0 + 0.5); cone.rotation.z = (x0 > 0 ? 1 : -1) * 0.12; cone.layers.set(1); k.add(cone); beams.push(bm);
	}
	// подиумы
	const pod = (x: number, z: number, yaw: number, name: string, col: string, seed: number) => {
		const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; k.add(g);
		const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.05, 0.75), toon(col)); body.position.y = 0.525; body.castShadow = body.receiveShadow = true; g.add(body);
		const top = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.07, 0.92), toon('#d8b048')); top.position.y = 1.085; top.castShadow = top.receiveShadow = true; g.add(top);
		const fr = decalPlane(podiumFront(seed, name, col), 1.5, 1.05); fr.position.set(0, 0.525, 0.38); g.add(fr);
		const cc = counterCanvas(); const ct = tex(cc.c, {repeat: false});
		const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.28), new THREE.MeshBasicMaterial({map: ct, toneMapped: false})); disp.position.set(0, 0.62, 0.386); disp.layers.set(1); g.add(disp);
		// баззер, микрофон на гусиной шее, стакан воды, блокнот
		const btn = new THREE.Group(); btn.position.set(0.55, 1.12, 0.2); g.add(btn);
		{ const r0 = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.03, 20), toon('#d8b048', {spec: 0.6})); r0.position.y = 0.015; btn.add(r0);
			const dome = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 10, 0, PI * 2, 0, PI / 2), toon('#e8302a', {spec: 0.9, rim: 0.6})); dome.position.y = 0.03; btn.add(dome); }
		const mic = new THREE.Group(); mic.position.set(-0.05, 1.12, 0.33); g.add(mic);
		{ const mb = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.02, 14), toon('#1e1a22')); mb.position.y = 0.01; mic.add(mb);
			const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.02, 0), new THREE.Vector3(0, 0.12, -0.01), new THREE.Vector3(0, 0.2, -0.06), new THREE.Vector3(0, 0.24, -0.13)]);
			mic.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.006, 6), toon('#2a2a30', {spec: 0.5})));
			const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.035, 4, 10), toon('#1e1a22')); head.position.set(0, 0.25, -0.15); head.rotation.x = 1.2; mic.add(head);
			const ring = new THREE.Mesh(new THREE.TorusGeometry(0.015, 0.003, 4, 12), new THREE.MeshBasicMaterial({color: '#ff4a3a'})); ring.position.set(0, 0.24, -0.13); ring.rotation.x = 1.2 + PI / 2; ring.layers.set(1); mic.add(ring); }
		{ const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.12, 16, 1, true), glassMat({tint: '#e0f4ff', base: 0.08, fres: 0.5, inkT: 0.9})); gl.position.set(0.72, 1.18, -0.1); gl.layers.set(1); g.add(gl);
			const wt = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.08, 16), glassMat({tint: '#9ad0f0', base: 0.25, fres: 0.2, inkT: 2, hi: 0})); wt.position.set(0.72, 1.16, -0.1); wt.layers.set(1); g.add(wt); }
		{ const pad = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.012, 0.22), [toon('#f8f0dc'), toon('#f8f0dc'), toon('#ffffff', {map: notepadTex(seed)}), toon('#f8f0dc'), toon('#f8f0dc'), toon('#f8f0dc')]); pad.position.set(0.2, 1.126, 0.05); pad.rotation.y = 0.2; g.add(pad); }
		// светодиодная кромка под столешницей
		const led = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.02, 0.02), new THREE.MeshBasicMaterial({color: col === '#2f4f8f' ? '#7ab8ff' : '#ff8a9a', toneMapped: false})); led.position.set(0, 1.04, 0.47); led.layers.set(1); g.add(led);
		return {g, cc, ct};
	};
	const hp = pod(HERO_POD[0], HERO_POD[1], POD_YAW, 'CHALLENGER', '#2f4f8f', 7);
	const cp = pod(CHAMP_POD[0], CHAMP_POD[1], -POD_YAW, 'CHAMPION', '#7a2a3a', 8);
	// стол ведущего (полукруг) + карточки-подсказки + кружка
	{ const hd = new THREE.Group(); hd.position.set(HOST_POS[0], 0, HOST_POS[1]); k.add(hd);
		const front = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 1.0, 40, 1, true, -0.62, 1.24), toon('#ffffff', {map: hostDeskTex(), side: THREE.DoubleSide})); front.position.set(0, 0.5, -1.8); front.castShadow = front.receiveShadow = true; hd.add(front);
		const topG = new THREE.RingGeometry(1.35, 2.32, 40, 1, PI / 2 - 0.66, 1.32); topG.rotateX(-PI / 2);
		const top = new THREE.Mesh(topG, toon('#d8b048', {spec: 0.5, side: THREE.DoubleSide})); top.position.set(0, 1.03, -1.8); top.scale.y = 1; top.receiveShadow = true; hd.add(top);
		const top2 = new THREE.Mesh(topG, toon('#2a2036', {side: THREE.DoubleSide})); top2.position.set(0, 1.0, -1.8); hd.add(top2);
		const led = new THREE.Mesh(new THREE.TorusGeometry(2.22, 0.012, 4, 40, 1.24), new THREE.MeshBasicMaterial({color: '#7ae8ff', toneMapped: false})); led.rotation.set(PI / 2, 0, PI / 2 - 0.62); led.position.set(0, 0.08, -1.8); led.layers.set(1); hd.add(led);
		// реквизит: стопка карточек, ноутбук, кружка, звонок, ручка
		for (let i = 0; i < 6; i++) { const cdx = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.004, 0.13), toon(i === 5 ? '#ffffff' : '#f4ecd8', i === 5 ? {map: cueTex()} : {})); cdx.position.set(-0.75, 1.04 + i * 0.004, 0.2); cdx.rotation.y = 0.25 + i * 0.04; hd.add(cdx); }
		const lap = new THREE.Group(); lap.position.set(0.55, 1.035, 0.05); lap.rotation.y = 0.3; hd.add(lap);
		{ const base = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.015, 0.24), toon('#c8ccd4', {spec: 0.6})); lap.add(base);
			const lid = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.012, 0.23), toon('#c8ccd4', {spec: 0.6})); lid.position.set(0, 0.11, -0.13); lid.rotation.x = -1.35; lap.add(lid);
			const logo = new THREE.Mesh(new THREE.CircleGeometry(0.025, 16), new THREE.MeshBasicMaterial({color: '#ffffff'})); logo.position.set(0, 0.112, -0.13); logo.rotation.x = -1.35 + PI / 2; logo.translateZ(0.0065); lap.add(logo); }
		const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 16), toon('#ffffff', {map: signTex('MM', 0.28, 0.1, {bg: '#3d6fb6', fg: '#ffd36a', seed: 13})})); mug.position.set(0.95, 1.085, 0.25); hd.add(mug);
		const hnd = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 6, 10), toon('#3d6fb6')); hnd.position.set(0.995, 1.085, 0.25); hnd.rotation.y = PI / 2; hd.add(hnd);
		const bell = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 8, 0, PI * 2, 0, PI / 2), toon('#e8c050', {spec: 0.9})); bell.position.set(-0.3, 1.03, 0.3); hd.add(bell);
		const bk = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), toon('#2a2030')); bk.position.set(-0.3, 1.085, 0.3); hd.add(bk);
		const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.14, 6), toon('#c23a3a')); pen.rotation.set(PI / 2, 0, 0.6); pen.position.set(-0.55, 1.04, 0.35); hd.add(pen); }
	{ const t = decalPlane(signTex('HOST', 1.2, 0.3, {bg: '#7a2a3a', fg: '#ffd36a', seed: 9}), 1.2, 0.3); t.position.set(HOST_POS[0], 0.8, HOST_POS[1] + 0.42); k.add(t); }
	// полка трофеев чемпиона (7 кубков) на сцене за его подиумом
	b.box('#2a2036', 5.6, 0.6, -2.6, 3.6, 1.2, 0.7, -0.5); b.box('#d8b048', 5.6, 1.22, -2.6, 3.8, 0.05, 0.8, -0.5);
	const gold = toon('#ffffff', {map: metalTex('#f0b830', '#fff2b0', '#8a5a10'), rim: 0.7, spec: 0.9, emissive: new THREE.Color('#4a3008'), emissiveIntensity: 0.3});
	const silver = toon('#ffffff', {map: metalTex('#c8ccd8', '#ffffff', '#5a6070'), rim: 0.7, spec: 0.9, emissive: new THREE.Color('#303440'), emissiveIntensity: 0.3});
	const cupGs = [
		[[0.0, 0], [0.03, 0], [0.03, 0.08], [0.02, 0.12], [0.02, 0.2], [0.13, 0.26], [0.16, 0.42], [0.17, 0.5], [0.155, 0.5]],
		[[0.0, 0], [0.03, 0], [0.03, 0.05], [0.015, 0.1], [0.015, 0.22], [0.06, 0.26], [0.15, 0.3], [0.17, 0.4], [0.12, 0.48], [0.13, 0.52]],
		[[0.0, 0], [0.025, 0], [0.025, 0.14], [0.1, 0.22], [0.11, 0.36], [0.09, 0.46], [0.1, 0.5], [0.0, 0.62]]].map((pp) => new THREE.LatheGeometry(pp.map((p) => new THREE.Vector2(p[0], p[1])), 24));
	const plinthM = toon('#1a1420', {spec: 0.5});
	for (let i = 0; i < 7; i++) {
		const a = -0.5, d = -1.5 + i * 0.5; const g = new THREE.Group(); g.position.set(5.6 + Math.cos(a) * d, 1.245, -2.6 - Math.sin(a) * d); g.rotation.y = a; k.add(g);
		const sc = 0.85 + (i % 3) * 0.13; const m = i % 4 === 3 ? silver : gold;
		const pl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.24), plinthM); pl.position.y = 0.05; pl.castShadow = true; g.add(pl);
		const plate = decalPlane(signTex(String(2019 + i - (i > 3 ? 1 : 0)), 0.14, 0.05, {bg: '#d8b048', fg: '#2a1f2e', seed: 50 + i}), 0.14, 0.05); plate.position.set(0, 0.05, 0.121); g.add(plate);
		const cup = new THREE.Mesh(cupGs[i % 3], m); cup.position.y = 0.1; cup.scale.setScalar(sc); cup.castShadow = true; g.add(cup);
		if (i % 3 !== 2) for (const sd of [1, -1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 6, 14, PI * 1.1), m); h.position.set(sd * 0.16 * sc, 0.1 + 0.36 * sc, 0); h.rotation.z = sd > 0 ? -PI / 2 + 0.1 : PI / 2 - 0.1; h.scale.setScalar(sc); g.add(h); }
		if (i % 3 === 2) { const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), m); st.position.y = 0.1 + 0.66 * sc; g.add(st); }
	}
	// задник полки: «HALL OF FAME» + светодиодная кромка
	{ const hf = decalPlane(signTex('HALL OF FAME', 2.4, 0.32, {bg: '#2a2036', fg: '#ffd36a', seed: 12}), 2.4, 0.32); hf.position.set(5.6, 0.72, -2.6); hf.rotation.y = -0.5; hf.translateZ(0.362); k.add(hf);
		const led = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.025, 0.03), new THREE.MeshBasicMaterial({color: '#ffe7a0', toneMapped: false})); led.position.set(5.6, 1.19, -2.6); led.rotation.y = -0.5; led.translateZ(0.4); led.layers.set(1); k.add(led); }
	// пушка для карт: тумба + ствол (ствол качается при выстреле)
	const cannon = new THREE.Group(); cannon.position.set(CANNON[0], 0, CANNON[1]); k.add(cannon);
	{ const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 0.5, 18), toon('#2a2036')); base.position.y = 0.25; base.castShadow = true; cannon.add(base);
		const ring = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.05, 8, 24), toon('#d8b048')); ring.rotation.x = PI / 2; ring.position.y = 0.5; cannon.add(ring); }
	const barrel = new THREE.Group(); barrel.position.y = 0.5; cannon.add(barrel);
	{ const br = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 1.1, 18, 1, true), toon('#c23a3a', {side: THREE.DoubleSide})); br.position.y = 0.55; br.castShadow = true; barrel.add(br);
		const lip = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 20), toon('#d8b048')); lip.rotation.x = PI / 2; lip.position.y = 1.1; barrel.add(lip);
		for (let i = 0; i < 4; i++) { const st = new THREE.Mesh(new THREE.TorusGeometry(0.27 - i * 0.012, 0.02, 6, 20), toon('#f4ecd8')); st.rotation.x = PI / 2; st.position.y = 0.2 + i * 0.25; barrel.add(st);
			for (let j = 0; j < 12; j++) { const a = (j / 12) * PI * 2; const rv = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 4), toon('#d8b048', {spec: 0.8})); rv.position.set(Math.cos(a) * (0.29 - i * 0.012), 0.2 + i * 0.25, Math.sin(a) * (0.29 - i * 0.012)); barrel.add(rv); } }
		const star = decalPlane(signTex('★ 1000 ★', 0.36, 0.12, {bg: '#c23a3a', fg: '#ffe7a0', seed: 15}), 0.36, 0.12); star.position.set(0, 0.62, 0.27); star.rotation.x = -0.08; barrel.add(star); }
	{ // манометр, шланг, полосатая «опасная» лента на тумбе, колёсики
		const gauge = new THREE.Group(); gauge.position.set(0.42, 0.42, 0.25); gauge.rotation.y = 0.9; cannon.add(gauge);
		gauge.add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 20), toon('#d8b048', {spec: 0.7})).rotateX(PI / 2));
		const face = new THREE.Mesh(new THREE.CircleGeometry(0.068, 20), toon('#ffffff', {map: gaugeTex()})); face.position.z = 0.021; gauge.add(face);
		const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.45, 0.3, 0.1), new THREE.Vector3(0.9, 0.05, 0.3), new THREE.Vector3(1.4, 0.03, -0.2), new THREE.Vector3(1.9, 0.03, -0.9)]), 24, 0.03, 8), toon('#1e1a22'));
		cannon.add(hose);
		const hz = new THREE.Mesh(new THREE.CylinderGeometry(0.505, 0.56, 0.08, 24, 1, true), toon('#ffffff', {map: hazardTex()})); hz.position.y = 0.12; cannon.add(hz);
		for (let i = 0; i < 4; i++) { const a = (i / 4) * PI * 2 + 0.4; const w = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 12), toon('#2a2a30')); w.rotation.z = PI / 2; w.position.set(Math.cos(a) * 0.55, 0.06, Math.sin(a) * 0.55); cannon.add(w); } }
	// постамент с колодой «1000 карт» (колонна-стопка)
	b.cyl('#2a2036', 0, 0.35, 0.2, 0.42, 0.5, 0.7, 16); b.cyl('#d8b048', 0, 0.72, 0.2, 0.46, 0.46, 0.05, 16);
	{ const [c, x] = canvas(256, 512); const r = rng(5); x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, 256, 512); for (let i = 0; i < 512; i += 4) { x.fillStyle = `rgba(42,31,46,${0.1 + r() * 0.15})`; x.fillRect(0, i, 256, 1.5); }
		const deck = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.2, 0.72), [toon('#ffffff', {map: tex(c)}), toon('#ffffff', {map: tex(c)}), toon('#c23a3a'), toon('#fbf6ea'), toon('#ffffff', {map: tex(c)}), toon('#ffffff', {map: tex(c)})]);
		deck.position.set(0, 1.35, 0.2); deck.castShadow = true; deck.receiveShadow = true; k.add(deck); k.loc.parts.deck = deck;
		(deck.material as THREE.Material[])[2] = toon('#ffffff', {map: cardBackTex()});
		const band = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.74), toon('#ffffff', {map: signTex('1000 CARDS', 0.74, 0.16, {bg: '#d8b048', fg: '#2a1f2e', seed: 16})})); band.position.set(0, 1.35, 0.2); k.add(band);
		for (let i = 0; i < 5; i++) { const cd = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.004, 0.72), [toon('#fbf6ea'), toon('#fbf6ea'), toon('#ffffff', {map: cardBackTex()}), toon('#fbf6ea'), toon('#fbf6ea'), toon('#fbf6ea')]); cd.position.set(0.02 * i, 1.952 + i * 0.005, 0.2 + 0.015 * i); cd.rotation.y = (i - 2) * 0.09; k.add(cd); } }
	// словарь на подиуме чемпиона: раскрытая книга — переплёт, два блока страниц, 6 листающихся гнущихся листов, закладка
	const dict = new THREE.Group(); dict.position.set(0.2, 1.12, -0.12); cp.g.add(dict);
	const pages: THREE.Object3D[] = [];
	{ const leather = toon('#ffffff', {map: leatherTex(), rim: 0.35});
		const board = (sx: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.012, 0.37), leather); m.position.set(sx * 0.126, 0.006, 0); m.castShadow = m.receiveShadow = true; dict.add(m); };
		board(-1); board(1);
		const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.37, 16, 1, false, PI / 2, PI), leather); spine.rotation.x = PI / 2; spine.rotation.y = PI; spine.position.set(0, 0.012, 0); spine.scale.set(1, 1, 0.5); dict.add(spine);
		// корешок: золотые бинты
		for (const z of [-0.14, -0.07, 0.07, 0.14]) { const band = new THREE.Mesh(new THREE.TorusGeometry(0.0305, 0.0025, 4, 16, PI), toon('#e8c050', {spec: 0.6})); band.position.set(0, 0.012, z); band.rotation.z = PI; band.scale.set(1, 0.5, 1); dict.add(band); }
		const edgeM = toon('#ffffff', {map: pageEdgeTex()}); const paperM = toon('#f8f0dc');
		const blk = (sx: number) => { const g = new THREE.Group(); g.position.set(sx * 0.118, 0.012, 0); dict.add(g);
			const bx = new THREE.Mesh(new THREE.BoxGeometry(0.228, 0.04, 0.34), [edgeM, edgeM, paperM, paperM, edgeM, edgeM]); bx.position.y = 0.02; bx.castShadow = bx.receiveShadow = true; g.add(bx);
			// раскрытая страница сверху: изогнута к корешку
			const top = new THREE.Mesh(curvedPage(sx), toon('#ffffff', {map: dictPageTex(sx > 0 ? 1 : 0)})); top.position.y = 0.0405; top.receiveShadow = true; g.add(top);
			return g; };
		const R = blk(1); blk(-1);
		// буквенные вырубки на обрезе правого блока
		const lets = 'ABCDEFGH';
		for (let i = 0; i < 8; i++) { const tab = decalPlane(signTex(lets[i], 0.012, 0.012, {bg: '#3a2418', fg: '#f2d070', seed: 30 + i}), 0.012, 0.014);
			tab.position.set(0.1145, 0.0205 + (i % 2 ? 0.006 : -0.006), -0.15 + i * 0.04); tab.rotation.y = PI / 2; R.add(tab); }
		// закладка-ленточка через страницу и вниз через край
		const rib = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.24, 1, 8), toon('#c2283a', {side: THREE.DoubleSide}));
		{ const pos = rib.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { const v = (pos.getY(i) + 0.12) / 0.24; const z = -0.17 + v * 0.36; const y = v > 0.75 ? 0.054 - (v - 0.75) * 0.25 : 0.054; pos.setXYZ(i, pos.getX(i) - 0.03, y, z); } rib.geometry.computeVertexNormals(); }
		dict.add(rib);
		// листающиеся листы: сетка 18×1, гнётся в updatePage
		for (let i = 0; i < 6; i++) { const pv = new THREE.Group(); pv.position.set(0, 0.054 + i * 0.0008, 0); dict.add(pv);
			const geo = new THREE.PlaneGeometry(0.228, 0.33, 18, 1); geo.translate(0.114, 0, 0); geo.rotateX(-PI / 2);
			const fm = toon('#ffffff', {map: dictPageTex(2 + i % 3), side: THREE.FrontSide}); const bm = toon('#ffffff', {map: dictPageTex(5 + i % 2), side: THREE.BackSide});
			const geoB = geo.clone(); { const uv = geoB.attributes.uv; for (let q = 0; q < uv.count; q++) uv.setX(q, 1 - uv.getX(q)); } pv.userData.geoB = geoB;
			const f = new THREE.Mesh(geo, fm), bk = new THREE.Mesh(geoB, bm); f.castShadow = true; pv.add(f, bk); pv.userData.geo = geo; pv.userData.base = Float32Array.from(geo.attributes.position.array as Float32Array); pages.push(pv); }
	}
	// карандаш чемпиона (две половинки, ломается)
	const pencilA = new THREE.Group(), pencilB = new THREE.Group();
	for (const [g, s] of [[pencilA, -1], [pencilB, 1]] as [THREE.Group, number][]) {
		const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 6), toon('#f0c030')); m.rotation.z = PI / 2; m.position.x = s * 0.045; g.add(m);
		if (s > 0) { const tip = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.03, 6), toon('#e8c8a0')); tip.rotation.z = -PI / 2; tip.position.x = 0.105; g.add(tip); }
		else { const er = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.02, 6), toon('#e88aa0')); er.rotation.z = PI / 2; er.position.x = -0.1; g.add(er); }
		g.visible = false; k.st.scene.add(g); }
	// аквариум с Бананом на подиуме героя
	const bowl = makeBowl(); bowl.position.set(-0.45, 1.12, -0.05); hp.g.add(bowl);
	const fish = makeFish(); bowl.add(fish.g);
	{ const t = decalPlane(signTex('BANANA', 0.22, 0.06, {bg: '#f4ecd8', fg: '#c25a1a', seed: 2}), 0.22, 0.06); t.position.set(0, 0.045, 0.142); t.rotation.x = -0.35; bowl.add(t); }
	// телекамера на штативе (голова наклоняется), оператор встаёт позади
	const camRig = new THREE.Group(); camRig.position.set(CAMRIG[0], 0, CAMRIG[1]); camRig.rotation.y = Math.atan2(0 - CAMRIG[0], 0 - CAMRIG[1]); k.add(camRig);
	{ const tb = new Batch(); for (let i = 0; i < 3; i++) { const a = (i / 3) * PI * 2; tb.cyl('#2a2a30', Math.sin(a) * 0.35, 0.7, Math.cos(a) * 0.35, 0.025, 0.025, 1.45, 6, Math.cos(a) * 0.25, -Math.sin(a) * 0.25); }
		tb.cyl('#3a3a44', 0, 1.42, 0, 0.06, 0.06, 0.12, 8); camRig.add(tb.build({}, {cast: true})); }
	const camHead = new THREE.Group(); camHead.position.y = 1.5; camRig.add(camHead);
	{ const bd = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.6), toon('#2e2e36')); bd.position.set(0, 0.1, 0.05); bd.castShadow = true; camHead.add(bd);
		const ln = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.32, 14), toon('#1a1a20')); ln.rotation.x = PI / 2; ln.position.set(0, 0.1, 0.5); camHead.add(ln);
		const gl = new THREE.Mesh(new THREE.CircleGeometry(0.085, 14), toon('#5a7ab8', {rim: 0.8})); gl.position.set(0, 0.1, 0.665); camHead.add(gl);
		const tally = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.04), new THREE.MeshBasicMaterial({color: '#ff3a2a'})); tally.position.set(0.1, 0.29, 0.3); camHead.add(tally);
		const lab = decalPlane(signTex('CAM 2', 0.22, 0.08, {bg: '#2e2e36', fg: '#ffd36a', seed: 4}), 0.22, 0.08); lab.position.set(0.142, 0.12, 0.05); lab.rotation.y = PI / 2; camHead.add(lab);
		const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.6, 6), toon('#2a2a30')); bar.rotation.x = PI / 2 - 0.4; bar.position.set(0.18, -0.05, -0.35); camHead.add(bar); }
	// вторая камера-кран у правой стены (фон)
	b.cyl('#2a2a30', 9.5, 0.5, 3, 0.4, 0.5, 1.0, 12); b.box('#3a3a44', 8.6, 2.4, 3, 3.2, 0.14, 0.14, 0, 0, 0.5); b.box('#2e2e36', 7.3, 3.1, 3, 0.5, 0.4, 0.4);
	// дверь с табличкой EXIT
	b.box('#2a2232', DOOR[0] - 1.0, 1.15, DOOR[1], 0.15, 2.3, 1.4); b.box('#d8b048', DOOR[0] - 0.95, 2.35, DOOR[1], 0.16, 0.1, 1.6);
	b.box('#3a3448', DOOR[0] - 0.92, 1.1, DOOR[1], 0.04, 2.1, 1.2); b.box('#1a2a3a', DOOR[0] - 0.9, 1.6, DOOR[1] + 0.3, 0.02, 0.4, 0.25); b.box('#c8ccd4', DOOR[0] - 0.86, 1.0, DOOR[1], 0.06, 0.06, 1.0);
	b.cyl('#d8302a', DOOR[0] - 0.85, 0.35, DOOR[1] + 1.1, 0.09, 0.09, 0.5, 12); b.cyl('#1e1a22', DOOR[0] - 0.85, 0.65, DOOR[1] + 1.1, 0.03, 0.04, 0.1, 8);
	{ const ps = decalPlane(signTex('QUIET! ON AIR', 0.7, 0.5, {bg: '#ffcf3f', fg: '#2a1f2e', seed: 17}), 0.7, 0.5); ps.position.set(DOOR[0] - 0.9, 1.5, DOOR[1] - 1.3); ps.rotation.y = PI / 2; k.add(ps); }
	{ const ex = decalPlane(signTex('EXIT', 0.6, 0.24, {bg: '#2a8a4a', fg: '#f4fff0', seed: 5}), 0.6, 0.24); ex.position.set(DOOR[0] - 0.9, 2.65, DOOR[1]); ex.rotation.y = PI / 2; k.add(ex); }
	// настенные часы за кулисами (крутятся на «11 hours»)
	const clockC = clockCanvas(); const clockT = tex(clockC.c, {repeat: false});
	{ const m = new THREE.Mesh(new THREE.CircleGeometry(0.85, 32), toon('#ffffff', {map: clockT, transparent: true})); (m.material as any).userData.celPaint = 0; m.position.set(7.2, 3.2, -7.84); k.add(m);
		b.cyl('#d8b048', 7.2, 3.2, -7.88, 0.92, 0.92, 0.06, 24, PI / 2); }
	// первый ряд кресел (z = SEAT) и трибуны позади
	{ const vel = toon('#ffffff', {map: velvetTex()}); const frm = toon('#2a2036'); const brass = toon('#d8b048', {spec: 0.7});
		for (let i = -6; i <= 6; i++) { const x = i * 1.0 + 0.2; const g = theaterSeat(vel, frm, brass, i + 7); g.position.set(x, 0, SEAT[1] + 0.38); g.rotation.y = PI; k.add(g); } }
	{ const sign = decalPlane(signTex('RESERVED', 0.42, 0.18, {bg: '#fbf6ea', fg: '#2a1f2e', seed: 6}), 0.42, 0.18); sign.position.set(SEAT[0], 0.6, SEAT[1] + 0.14); sign.rotation.set(0, PI, 0); sign.rotateX(-0.35); k.add(sign); k.loc.parts.sign = sign;
		// пробитый автобусный билет, приколотый к табличке (предвосхищение дедушки)
		const [c, x] = canvas(256, 128); x.fillStyle = '#f2d88a'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#2a1f2e'; x.font = '900 40px Montserrat'; x.textAlign = 'center'; x.fillText('ROUTE 9', 128, 52); x.font = '700 26px Montserrat'; x.fillText('No. 1000', 128, 92);
		x.fillStyle = '#7a6a50'; x.beginPath(); x.arc(220, 30, 12, 0, 7); x.fill(); x.strokeStyle = '#2a1f2e'; x.lineWidth = 5; x.strokeRect(3, 3, 250, 122);
		const tk = decalPlane(c, 0.16, 0.08); tk.position.set(SEAT[0] + 0.16, 0.66, SEAT[1] + 0.12); tk.rotation.set(0, PI, 0); tk.rotateX(-0.35); tk.rotateZ(0.2); k.add(tk); }
	for (let r = 0; r < 4; r++) { for (let i = 0; i < 4; i++) k.prop('stands', 2.2, -7.5 + i * 5, 10.5 + r * 2.6, PI);
		const cc = decalPlane(crowdCard(20 + r, 2048, 512), 20, 1.6); cc.position.set(0, 1.25 + r * 0.95, 10.4 + r * 2.6); cc.rotation.y = PI; k.add(cc); }
	// кабели на полу, ящики, мониторы-суфлёры у края сцены
	for (let i = 0; i < 5; i++) b.cyl('#1a1a20', -7 + i * 0.12, 0.02, 3 + i * 1.6, 0.025, 0.025, 4 + i, 6, PI / 2, 0.6 + i * 0.3);
	for (const [x, z, y] of [[-9.5, -6, 0], [-8.8, -6.3, 0.6], [9.8, -6.2, 0], [10.4, 8, 0]]) b.box('#4a4a52', x, 0.3 + y, z, 0.9, 0.6, 0.6, 0.3);
	for (const s of [-1, 1]) { b.box('#1e1828', s * 1.5, 0.25, 5.4, 0.9, 0.5, 0.4, s * 0.2, -0.4); }
	k.add(b.build({}, {cast: true}));
	k.prop('furn_lampFloor', 1.7, -10.6, -6.5); k.prop('furn_plant1', 1.0, 10.5, -6.6); k.prop('furn_boxClosed', 0.5, -9.8, -5.0, 0.4); k.prop('furn_speaker', 0.9, -6.5, -6.8, 0.2); k.prop('furn_speaker', 0.9, 6.5, -6.8, -0.2);
	// карты в воздухе (фонтан из пушки) и башня карт у подиума героя: инстансы с атласом
	const atlas = cardAtlas();
	const cardM = toon('#ffffff', {map: atlas, side: THREE.DoubleSide}); cardM.userData.celPaint = 0;
	const cards = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.23), cardM, 420); cards.count = 0; cards.frustumCulled = false; cards.castShadow = true; k.st.scene.add(cards);
	const tower = new THREE.InstancedMesh(new THREE.BoxGeometry(0.17, 0.003, 0.24), toon('#fbf6ea'), 300); tower.count = 0; tower.frustumCulled = false; tower.castShadow = true; tower.receiveShadow = true; k.add(tower);
	{ const uvs = new Float32Array(420 * 4); for (let i = 0; i < 420; i++) { const u = cardUV(i); uvs.set(u, i * 4); }
		cards.geometry.setAttribute('cuv', new THREE.InstancedBufferAttribute(uvs, 4));
		cardM.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv = cuv.xy + vMapUv * cuv.zw;\n#endif').replace('void main() {', 'attribute vec4 cuv;\nvoid main() {'); };
		cardM.customProgramCacheKey = () => 'cardInst'; }
	RIG = {screenC, screenT, heroC: hp.cc, heroT: hp.ct, champC: cp.cc, champT: cp.ct, fish, bowl, cannon, barrel, pages, pencilA, pencilB, camHead, clockC, clockT, cards, tower, onair, beams, last: {}};
	const reset0 = k.st.reset.bind(k.st);
	k.st.reset = () => { reset0(); if (RIG) { RIG.cards.count = 0; RIG.pencilA.visible = false; RIG.pencilB.visible = false; } };
	k.loc.tick = (T) => studioState(k.st, T, {});
	k.loc.parts.heroPod = hp.g; k.loc.parts.champPod = cp.g; k.loc.parts.dict = dict;
});

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
const O = new THREE.Vector3(1000, 0, 0);

/** всё живое в студии на кадр T. Звать после useStudio(st, T). */
export function studioState(st: any, T: number, s: StudioState = {}) {
	const R = RIG; if (!R) return;
	const sm = s.screen ?? {mode: 'logo'}; const key = sm.mode + ':' + Math.round((sm.v ?? 0) * 100) + ':' + Math.floor(T * 8);
	if (R.last.screen !== key) { drawScreen(R.screenC.x, sm.mode, sm.v ?? 0, T); R.screenT.needsUpdate = true; R.last.screen = key; }
	const hk = (s.heroCount ?? '0') + (s.hot ?? 0);
	if (R.last.hero !== hk) { drawCounter(R.heroC.x, 'CARDS', s.heroCount ?? '0', s.hot ?? 0); R.heroT.needsUpdate = true; R.last.hero = hk; }
	if (R.last.champ !== (s.champCount ?? 'IQ 162')) { drawCounter(R.champC.x, 'RECORD 49-0', s.champCount ?? 'IQ 162', 0); R.champT.needsUpdate = true; R.last.champ = s.champCount ?? 'IQ 162'; }
	const ck = (s.clock ?? 10.1).toFixed(3);
	if (R.last.clock !== ck) { drawClock(R.clockC.x, s.clock ?? 10.1); R.clockT.needsUpdate = true; R.last.clock = ck; }
	R.onair.color.setScalar(s.onair ?? 1);
	for (let i = 0; i < R.beams.length; i++) R.beams[i].opacity = (s.beams ?? 1) * (0.055 + 0.02 * Math.sin(T * 1.3 + i * 1.7));
	R.bowl.visible = !s.past;
	const f = s.fish ?? {t: T, mode: 'swim'}; setFish(R.fish, f.t, f.mode, f.k ?? 1); updateBowl(R.bowl, T);
	const sh = s.bowlShake ?? 0; R.bowl.rotation.set(Math.sin(T * 40) * 0.08 * sh, 0, Math.cos(T * 33) * 0.1 * sh);
	// пушка: c = секунды после выстрела (<0 — до): сжатие, отдача
	const c = s.cannon ?? -9; const pre = clamp((c + 0.15) / 0.15); const rec = c >= 0 ? Math.exp(-c * 6) * Math.sin(c * 30) : 0;
	R.barrel.scale.set(1 + 0.12 * pre * (c < 0 ? 1 : 0), 1 - 0.18 * pre * (c < 0 ? 1 : 0) + 0.15 * rec, 1 + 0.12 * pre * (c < 0 ? 1 : 0));
	// словарь: d — «страниц перелистано» (дробное), знак = направление
	const dv = s.dict ?? 0; for (let i = 0; i < R.pages.length; i++) { const ph = ((dv + i / R.pages.length) % 1 + 1) % 1; bendPage(R.pages[i], dv === 0 ? (i < 3 ? 0.002 : 0.998) : ph); }
	R.camHead.rotation.x = (s.camDroop ?? 0) * 1.1; R.camHead.rotation.y = (s.camDroop ?? 0) * 0.5;
	// фонтан карт: cards = секунды после выстрела
	const cs = s.cards ?? -1; R.cards.count = 0;
	if (cs >= 0) {
		const n = 420; let k = 0;
		for (let i = 0; i < n; i++) {
			const t0 = rnd(i * 3.1) * 1.6; const tt = cs - t0 * 0.4; if (tt < 0) continue;
			const a = rnd(i * 7.7) * PI * 2, sp = 1.2 + rnd(i * 2.3) * 2.6, up = 6 + rnd(i * 5.1) * 4;
			const drag = 1 - Math.exp(-tt * 1.4);
			let x = CANNON[0] + Math.cos(a) * sp * drag * 1.6, z = CANNON[1] + Math.sin(a) * sp * drag * 1.6;
			let y = 1.6 + up * drag * 0.7 - 1.6 * Math.max(0, tt - 0.5) - 0.5 * tt * tt * 0.3;
			y += Math.sin(tt * 3 + i) * 0.15; if (y < 0.01) { y = 0.01; }
			const flut = tt * (3 + rnd(i) * 5);
			_e.set(y < 0.02 ? -PI / 2 : flut + i, y < 0.02 ? 0 : flut * 0.7, y < 0.02 ? rnd(i) * 6 : i);
			_q.setFromEuler(_e); _p.set(O.x + x, y, O.z + z); _m.compose(_p, _q, _s); R.cards.setMatrixAt(k++, _m);
		}
		R.cards.count = k; R.cards.instanceMatrix.needsUpdate = true;
	}
	// башня карт у подиума героя: tower = 0..1
	const tw = s.tower ?? 0; const nt = Math.round(300 * clamp(tw)); R.tower.count = nt;
	for (let i = 0; i < nt; i++) { _e.set(0, (rnd(i * 4.4) - 0.5) * 0.5, 0); _q.setFromEuler(_e); _p.set(HERO_POD[0] - 1.35 + (rnd(i) - 0.5) * 0.03, 0.002 + i * 0.006, HERO_POD[1] + 0.5 + (rnd(i * 2) - 0.5) * 0.03); _m.compose(_p, _q, _s); R.tower.setMatrixAt(i, _m); }
	R.tower.instanceMatrix.needsUpdate = true;
	// карандаш: p = секунды после щелчка (<0 — целый в руке, ставится шотом через pencilAt)
}
/** карандаш в мировой точке p (кулак чемпиона); s — секунды после поломки (<0 — целый) */
export function pencilAt(st: any, p: THREE.Vector3, yaw: number, s: number) {
	const R = RIG; if (!R) return;
	R.pencilA.visible = R.pencilB.visible = true;
	if (s < 0) { for (const g of [R.pencilA, R.pencilB]) { g.position.copy(p); g.rotation.set(0, yaw, 0.2); } return; }
	const fly = (g: THREE.Object3D, sd: number) => { g.position.set(p.x + sd * s * 1.4 * Math.cos(yaw), p.y + 2.2 * s - 4.9 * s * s, p.z - sd * s * 1.4 * Math.sin(yaw)); g.rotation.set(s * 9 * sd, yaw, 0.2 + sd * s * 14); };
	fly(R.pencilA, -1); fly(R.pencilB, 1);
}
export const studioRig = () => RIG;
void eOut; void noOutline;
