// Интерьеры: школьная столовая, класс/актовый зал (викторина), больничный коридор с лифтом, кабинет врача, закулисье студии.
// Локальные координаты от [3000,0,0]; комнаты стоят рядом по X: столовая (0), викторина (16), больница (32), закулисье (48).
import * as THREE from 'three';
import {defineLocation, tiledPlane, signTex, decalPlane, Batch, toon, canvas, tex, rng, inkLine, shade, paintedWall, tiles} from '../../kit/location';
import {cityMats} from '../../engine/sets/city';
import {labelTex} from '../props2';

const PI = Math.PI;
export const I_CAF = 0, I_QUIZ = 16, I_HOSP = 32, I_BACK = 48;
export const CAF_COUNTER: [number, number] = [0, -2.6];   // раздача (повариха за ней, z −3.2)
export const QUIZ_DESK: [number, number] = [16, -2.8];    // стол ведущего викторины
export const QUIZ_TEAM: [number, number] = [16, 1.0];     // стол команды (герой)
export const ELEV: [number, number] = [36, -3.3];          // двери лифта
export const DOC_POS: [number, number] = [30, -1];
type InRig = {elev: THREE.Object3D[]; quizScreen: THREE.MeshBasicMaterial; buzz: THREE.MeshBasicMaterial};
let RIG: InRig | null = null;

function room(k: any, cx: number, w: number, d: number, h: number, o: {wall: string; floor: THREE.Material; plinth?: string; ceil?: string}) {
	const sh = (m: THREE.Mesh) => { m.castShadow = false; return m; };
	const wm = toon('#ffffff', {map: paintedWall((cx | 0) + 3, w, h, {base: o.wall, plinth: o.plinth ?? shade(o.wall, -0.3), plinthH: 1.0})});
	const wm2 = toon('#ffffff', {map: paintedWall((cx | 0) + 4, d, h, {base: o.wall, plinth: o.plinth ?? shade(o.wall, -0.3), plinthH: 1.0})});
	sh(k.mesh(new THREE.PlaneGeometry(w, h), wm, [cx, h / 2, -d / 2], [0, 0, 0], false));
	sh(k.mesh(new THREE.PlaneGeometry(w, h), wm, [cx, h / 2, d / 2], [0, PI, 0], false));
	for (const s of [-1, 1]) sh(k.mesh(new THREE.PlaneGeometry(d, h), wm2, [cx + s * w / 2, h / 2, 0], [0, -s * PI / 2, 0], false));
	sh(k.mesh(tiledPlane(w, d, 1), o.floor, [cx, 0, 0], [-PI / 2, 0, 0], false));
	sh(k.mesh(new THREE.PlaneGeometry(w, d), toon(o.ceil ?? '#f4f0e6'), [cx, h, 0], [PI / 2, 0, 0], false));
	for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.3), new THREE.MeshBasicMaterial({color: '#fbf8ec'})); l.position.set(cx - w / 3 + i * w / 3, h - 0.02, s * d / 4); k.add(l); }
}

export const useInside = defineLocation('inside', [3000, 0, 0], (k) => {
	const b = new Batch(); const r = rng(3);
	// ===== столовая =====
	room(k, I_CAF, 12, 8, 3.2, {wall: '#f2e0b0', floor: toon('#ffffff', {map: tiles(4, '#d8c8b0', 10)}), plinth: '#6ab0a0'});
	b.box('#c8ccd6', CAF_COUNTER[0], 0.5, CAF_COUNTER[1], 5, 1.0, 0.8); b.box('#a8acb6', CAF_COUNTER[0], 1.02, CAF_COUNTER[1] + 0.3, 5, 0.04, 0.4);
	for (let i = 0; i < 4; i++) { b.box('#8a8a96', -1.8 + i * 1.2, 1.03, CAF_COUNTER[1] - 0.1, 1.0, 0.06, 0.45); b.box(['#e8a040', '#6ab84a', '#e8d8a0', '#c84a3a'][i], -1.8 + i * 1.2, 1.06, CAF_COUNTER[1] - 0.1, 0.92, 0.03, 0.38); }
	b.box('#c8ccd6', 0, 2.0, -3.4, 5, 1.6, 0.4);   // вытяжка/стена кухни
	{ const menu = decalPlane(labelTex(['MENU · WEEK 23', 'MON  PASTA', 'TUE  TACOS', 'WED  FISH STICKS', 'THU  PIZZA', 'FRI  SURPRISE'], {bg: '#2a3a2a', fg: '#f4f0e0', w: 512, h: 512, font: 52, hand: true}), 1.8, 1.8); menu.position.set(4.2, 1.9, -3.98); k.add(menu); }
	for (let row = 0; row < 2; row++) for (let i = 0; i < 2; i++) { const tx = -3 + i * 5, tz = 0.5 + row * 2.2; b.box('#e8c890', tx, 0.74, tz, 3.2, 0.05, 1.0); for (const s of [-1, 1]) { b.box('#5a8ab0', tx, 0.44, tz + s * 0.75, 3.0, 0.05, 0.35); b.box('#4a4a52', tx, 0.22, tz + s * 0.75, 0.06, 0.44, 0.06); }
		b.box('#4a4a52', tx, 0.36, tz, 0.08, 0.72, 0.08);
		for (let j = 0; j < 3; j++) { b.box('#f4f0e6', tx - 1 + j, 0.78, tz + 0.3, 0.4, 0.02, 0.3); b.cyl(['#e86a5a', '#f2c040', '#6ab86a'][j], tx - 1 + j, 0.8, tz + 0.3, 0.08, 0.08, 0.03, 10); } }
	{ const p = decalPlane(signTex('EAT · LEARN · REPEAT', 3, 0.4, {bg: '#e86a5a'}), 3, 0.4); p.position.set(-3, 2.6, -3.98); k.add(p); }
	// ===== викторина: сцена, табло, столы команд, зрители-рисунки =====
	room(k, I_QUIZ, 12, 9, 4, {wall: '#5a4a8a', floor: toon('#ffffff', {map: tiles(5, '#a88a6a', 8)}), plinth: '#3a2a5a'});
	b.box('#7a5a3a', QUIZ_DESK[0], 0.5, QUIZ_DESK[1], 2.2, 1.0, 0.7); { const p = decalPlane(signTex('QUIZ MASTER', 2.0, 0.35, {bg: '#c8302a'}), 2.0, 0.35); p.position.set(QUIZ_DESK[0], 0.7, QUIZ_DESK[1] + 0.36); k.add(p); }
	const qs = new THREE.MeshBasicMaterial({color: '#ffffff'}); { const [c, x] = canvas(1024, 512); x.fillStyle = '#1c1440'; x.fillRect(0, 0, 1024, 512); x.textAlign = 'center'; x.font = '900 120px Montserrat'; x.fillStyle = '#ffd36a'; x.fillText('SCHOOL QUIZ', 512, 220); x.font = '900 80px Montserrat'; x.fillStyle = '#f4f0ff'; x.fillText('FINAL NIGHT', 512, 360);
		qs.map = tex(c, {repeat: false}); const s = new THREE.Mesh(new THREE.PlaneGeometry(4, 2), qs); s.position.set(QUIZ_DESK[0], 2.6, -4.45); k.add(s); b.box('#2a2230', QUIZ_DESK[0], 2.6, -4.48, 4.2, 2.2, 0.05); }
	const buzz = new THREE.MeshBasicMaterial({color: '#c8302a'});
	for (const s of [-1, 1]) { const tx = QUIZ_TEAM[0] + s * 2.2; b.box('#3a6aa8', tx, 0.45, QUIZ_TEAM[1], 1.8, 0.9, 0.6); const bz = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.08, 16), s < 0 ? buzz : new THREE.MeshBasicMaterial({color: '#2f6fd0'})); bz.position.set(tx, 0.95, QUIZ_TEAM[1]); k.add(bz);
		const tg = decalPlane(signTex(s < 0 ? 'TEAM 7B' : 'TEAM 7A', 1.4, 0.3, {bg: s < 0 ? '#e2a52c' : '#2f6fd0'}), 1.4, 0.3); tg.position.set(tx, 0.55, QUIZ_TEAM[1] + 0.31); k.add(tg); }
	for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) b.box(['#c8302a', '#2f4f8f'][row % 2], I_QUIZ - 4 + i, 0.45, 2.6 + row * 0.7, 0.8, 0.12, 0.5);
	for (let i = 0; i < 14; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), toon(['#e86a5a', '#f2c040', '#6ac0d8', '#6ab86a'][i % 4], {side: THREE.DoubleSide})); f.position.set(I_QUIZ - 5.5 + i * 0.85, 3.7, -4.3 + (i % 2) * 0.1); k.add(f); }
	// ===== больница: коридор, лифт, кресла, кабинет =====
	room(k, I_HOSP, 12, 7, 3, {wall: '#d8e8e0', floor: toon('#ffffff', {map: tiles(7, '#b8c8c8', 12)}), plinth: '#6a9a9a', ceil: '#eef4f4'});
	const elev: THREE.Object3D[] = [];
	b.box('#a8acb6', ELEV[0], 1.2, ELEV[1] - 0.15, 2.0, 2.4, 0.1);
	for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.1, 0.05), toon('#c8ccd6', {spec: 0.8})); d.position.set(ELEV[0] + s * 0.3, 1.05, ELEV[1] - 0.08); d.castShadow = true; k.add(d); elev.push(d); }
	{ const ind = decalPlane(signTex('▲ 3 ▼', 0.5, 0.15, {bg: '#1a1a22', fg: '#ff8a3a'}), 0.5, 0.15); ind.position.set(ELEV[0], 2.3, ELEV[1] - 0.09); k.add(ind); }
	for (let i = 0; i < 4; i++) { b.box('#5a8ab0', I_HOSP - 4 + i * 0.6, 0.45, 3.1, 0.5, 0.08, 0.45); b.box('#5a8ab0', I_HOSP - 4 + i * 0.6, 0.7, 3.32, 0.5, 0.5, 0.06); }
	{ const p = decalPlane(signTex('NEUROLOGY →', 1.6, 0.3, {bg: '#2a8a8a'}), 1.6, 0.3); p.position.set(I_HOSP - 2, 2.3, -3.48); k.add(p); const p2 = decalPlane(labelTex(['WASH', 'YOUR', 'HANDS'], {bg: '#a8e0ff', w: 256, h: 384, font: 70}), 0.5, 0.75); p2.position.set(I_HOSP + 1, 1.5, -3.48); k.add(p2); }
	b.box('#f4f6f8', DOC_POS[0] - 1.5, 0.4, -2.4, 1.4, 0.8, 0.7); k.prop('furn_pottedPlant', 1.0, I_HOSP + 5, -3, 0);
	{ const xr = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7), new THREE.MeshBasicMaterial({color: '#cfe8ff'})); xr.position.set(DOC_POS[0] - 1.5, 1.8, -3.48); k.add(xr);
		const [c, x] = canvas(256, 200); x.fillStyle = '#10141e'; x.fillRect(0, 0, 256, 200); x.strokeStyle = '#e8f4ff'; x.lineWidth = 5; x.beginPath(); x.ellipse(128, 100, 90, 75, 0, 0, 7); x.stroke(); for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(60 + i * 18, 40); x.bezierCurveTo(50 + i * 18, 90, 80 + i * 16, 120, 60 + i * 18, 160); x.stroke(); }
		const xs = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.62), new THREE.MeshBasicMaterial({map: tex(c, {repeat: false})})); xs.position.set(DOC_POS[0] - 1.5, 1.8, -3.47); k.add(xs); }
	// ===== закулисье: кофры, вешалки, зеркала с лампочками, кабели =====
	room(k, I_BACK, 10, 7, 3.4, {wall: '#3a3442', floor: toon('#ffffff', {map: tiles(9, '#4a4652', 6)}), plinth: '#2a2430', ceil: '#2a2430'});
	for (let i = 0; i < 3; i++) { const x = I_BACK - 3 + i * 2.5; b.box('#e8e0d0', x, 0.8, -3.2, 1.6, 0.05, 0.5); b.box('#f4f0e6', x, 1.7, -3.45, 1.2, 1.0, 0.04);
		for (let j = 0; j < 8; j++) { const a = (j / 8) * PI * 2; const bl = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshBasicMaterial({color: '#fff2c0'})); bl.position.set(x + Math.cos(a) * 0.68, 1.7 + Math.sin(a) * 0.58, -3.42); k.add(bl); } }
	for (let i = 0; i < 5; i++) b.box(['#2a2230', '#3a3a48', '#c8302a'][i % 3], I_BACK + 3.5, 0.4 + (i % 2) * 0.8, -2 + i * 0.9, 1.0, 0.8, 0.8);
	{ const p = decalPlane(signTex('MIND MASTERS · CREW ONLY', 3, 0.35, {bg: '#c8302a'}), 3, 0.35); p.position.set(I_BACK, 2.8, -3.48); k.add(p); }
	k.prop('furn_coatRack', 1.8, I_BACK - 4.2, 2.6, 0);
	k.add(b.build(cityMats().mats, {cast: true}));
	RIG = {elev, quizScreen: qs, buzz};
	void r; void inkLine;
});
/** elev 0..1 — двери лифта открыты; buzz — лампа кнопки команды */
export function insideState(T: number, o: {elev?: number; buzz?: number} = {}) {
	const R = RIG; if (!R) return;
	const e = o.elev ?? 0; R.elev.forEach((d, i) => (d.position.x = ELEV[0] + (i ? 1 : -1) * (0.3 + e * 0.55)));
	R.buzz.color.set((o.buzz ?? 0) > 0 ? '#ff6a5a' : '#8a2a22'); void T;
}
