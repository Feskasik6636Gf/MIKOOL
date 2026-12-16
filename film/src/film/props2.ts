// Реквизит P2–P7 кодом: всё мультяшно-детальное (тушь по силуэту даёт движок, сюда — формы, текстуры, мелочи).
// Ручной реквизит живёт в общей группе сцены: каждый кадр всё спрятано, шот показывает нужное через show()/inHand().
import * as THREE from 'three';
import {toon, canvas, tex, rng, inkLine, dryBrush, shade} from '../kit/location';
import type {Stage} from '../engine/stage';
import type {Char} from '../engine/char';
import {V} from '../engine/core';
import {noLift, glassMat, makeFish, setFish, FishRig} from './props';

const PI = Math.PI;
const M = (c: string, o: any = {}) => toon(c, o);
const mesh = (g: THREE.Group, geo: THREE.BufferGeometry, m: THREE.Material, p: number[] = [0, 0, 0], r: number[] = [0, 0, 0], s?: number[]) => {
	const x = new THREE.Mesh(geo, m); x.position.set(p[0], p[1], p[2]); x.rotation.set(r[0], r[1], r[2]); if (s) x.scale.set(s[0], s[1], s[2]); x.castShadow = true; x.receiveShadow = true; g.add(x); return x;
};
const lathe = (pts: number[][], seg = 28) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const GOLD = () => M('#e8b838', {spec: 0.9, rim: 0.8}), BRASS = () => M('#d8a838', {spec: 0.8}), STEEL = () => M('#c8ccd6', {spec: 0.9}), DARK = () => M('#2a2230');

// ---------- текстуры ----------
export function ticketTex(n: number | string, o: {blank?: boolean; punched?: boolean; seed?: number} = {}) {
	const [c, x] = canvas(256, 128); const r = rng(o.seed ?? 3);
	x.fillStyle = '#f4e8c8'; x.fillRect(0, 0, 256, 128);
	dryBrush(x, 0, 0, 256, 128, ['#e8d8b0', '#fff6e0'], 80, r, {len: 30, th: 3, alpha: 0.2});
	x.fillStyle = '#d8423a'; x.fillRect(0, 0, 256, 22); x.fillRect(0, 106, 256, 22);
	x.fillStyle = '#fff6e0'; x.font = '800 15px Montserrat'; x.textAlign = 'center'; x.fillText('ROUTE 9 · MIND CITY TRANSIT', 128, 16);
	if (!o.blank) { x.fillStyle = '#2a1f2e'; x.font = '900 52px Montserrat'; x.fillText(String(n), 128, 82); x.font = '700 13px Montserrat'; x.fillText('DAY', 128, 38); }
	for (let i = 0; i < 12; i++) { x.fillStyle = '#2a1f2e'; x.beginPath(); x.arc(14 + i * 21, 117, 1.8, 0, 7); x.fill(); }
	if (o.punched !== false) { x.fillStyle = '#5a4a3a'; x.beginPath(); x.arc(222, 64, 8, 0, 7); x.fill(); }
	inkLine(x, [[2, 2], [254, 2], [254, 126], [2, 126], [2, 2]], 3, r);
	return tex(c, {repeat: false});
}
function labelTex(lines: string[], o: {bg?: string; fg?: string; w?: number; h?: number; font?: number; hand?: boolean} = {}) {
	const W = o.w ?? 256, H = o.h ?? 256; const [c, x] = canvas(W, H); const r = rng(lines.join('').length);
	x.fillStyle = o.bg ?? '#fff2a8'; x.fillRect(0, 0, W, H);
	x.fillStyle = o.fg ?? '#2a1f2e'; x.textAlign = 'center'; x.textBaseline = 'middle';
	const fs = o.font ?? Math.round(H / (lines.length + 1.2)); x.font = `${o.hand ? '400' : '900'} ${fs}px ${o.hand ? 'CaveatBrush' : 'Montserrat'}`;
	lines.forEach((l, i) => x.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * fs * 1.05));
	inkLine(x, [[2, 2], [W - 2, 2], [W - 2, H - 2], [2, H - 2], [2, 2]], 3, r);
	return tex(c, {repeat: false});
}
export {labelTex};

// ---------- предметы ----------
const B: Record<string, () => THREE.Group> = {
	trumpet: () => { const g = new THREE.Group(); const m = BRASS();
		mesh(g, lathe([[0.012, 0], [0.012, 0.32], [0.02, 0.38], [0.045, 0.43], [0.075, 0.46], [0.078, 0.465]]), m, [0, 0, 0], [0, 0, -PI / 2]);
		mesh(g, new THREE.TorusGeometry(0.06, 0.01, 8, 24, PI), m, [-0.02, 0.06, 0], [0, 0, PI / 2]);
		mesh(g, new THREE.CylinderGeometry(0.01, 0.01, 0.26, 10), m, [0.1, 0.12, 0], [0, 0, PI / 2]);
		for (let i = 0; i < 3; i++) { mesh(g, new THREE.CylinderGeometry(0.014, 0.014, 0.09, 10), m, [0.06 + i * 0.035, 0.06, 0]); mesh(g, new THREE.CylinderGeometry(0.018, 0.018, 0.012, 12), M('#f4f0e8'), [0.06 + i * 0.035, 0.11, 0]); }
		mesh(g, new THREE.CylinderGeometry(0.014, 0.008, 0.05, 10), STEEL(), [-0.03, 0, 0], [0, 0, PI / 2]);
		return g; },
	umbrella: () => { const g = new THREE.Group(); const cols = ['#d8423a', '#f4f0e8'];
		for (let i = 0; i < 8; i++) { const s = mesh(g, new THREE.ConeGeometry(0.5, 0.26, 3, 1, true, i * PI / 4, PI / 4), M(cols[i % 2], {side: THREE.DoubleSide}), [0, 0.87, 0]); s.castShadow = true; }
		mesh(g, new THREE.CylinderGeometry(0.008, 0.008, 0.95, 8), DARK(), [0, 0.5, 0]);
		mesh(g, new THREE.TorusGeometry(0.05, 0.01, 8, 16, PI), M('#8a5a3a'), [0.05, 0.03, 0], [0, 0, PI]);
		mesh(g, new THREE.SphereGeometry(0.015, 8, 6), DARK(), [0, 1.01, 0]);
		return g; },
	sock: () => { const g = new THREE.Group(); const [c, x] = canvas(128, 128); x.fillStyle = '#f2f0e8'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 6; i++) { x.fillStyle = ['#d8423a', '#2f6fd0', '#f2c040'][i % 3]; x.fillRect(0, i * 22, 128, 10); }
		const m = M('#ffffff', {map: tex(c, {repeat: false})});
		mesh(g, new THREE.CylinderGeometry(0.05, 0.055, 0.22, 14), m, [0, 0.11, 0]);
		mesh(g, new THREE.CapsuleGeometry(0.05, 0.12, 6, 12), m, [0.07, 0.0, 0], [0, 0, PI / 2]);
		mesh(g, new THREE.TorusGeometry(0.05, 0.012, 6, 16), M('#d8423a'), [0, 0.22, 0], [PI / 2, 0, 0]);
		return g; },
	key: () => { const g = new THREE.Group(); const m = BRASS();
		mesh(g, new THREE.TorusGeometry(0.025, 0.009, 8, 20), m, [0, 0, 0]);
		mesh(g, new THREE.BoxGeometry(0.09, 0.012, 0.006), m, [0.07, 0, 0]);
		for (let i = 0; i < 3; i++) mesh(g, new THREE.BoxGeometry(0.01, 0.018, 0.006), m, [0.08 + i * 0.012, -0.012 - (i % 2) * 0.005, 0]);
		return g; },
	duck: () => { const g = new THREE.Group(); const y = M('#f8d030', {rim: 0.6});
		mesh(g, new THREE.SphereGeometry(0.07, 18, 12), y, [0, 0.055, 0], [0, 0, 0], [1.25, 0.8, 1]);
		mesh(g, new THREE.SphereGeometry(0.045, 16, 12), y, [0.06, 0.12, 0]);
		mesh(g, new THREE.ConeGeometry(0.02, 0.05, 10), M('#f08020'), [0.11, 0.115, 0], [0, 0, -PI / 2], [1, 1, 0.6]);
		for (const z of [-1, 1]) mesh(g, new THREE.SphereGeometry(0.008, 8, 6), DARK(), [0.093, 0.135, z * 0.022]);
		mesh(g, new THREE.ConeGeometry(0.025, 0.05, 8), y, [-0.09, 0.09, 0], [0, 0, 0.9]);
		return g; },
	hook: () => { const g = new THREE.Group(); const m = BRASS();   // крючок на стене: пластина + штырь вдоль +X
		mesh(g, new THREE.CylinderGeometry(0.018, 0.018, 0.006, 14), m, [0, 0, 0], [0, 0, PI / 2]);
		mesh(g, new THREE.CylinderGeometry(0.005, 0.005, 0.06, 8), m, [0.03, 0, 0], [0, 0, PI / 2]);
		mesh(g, new THREE.SphereGeometry(0.008, 8, 6), m, [0.06, 0.004, 0]);
		return g; },
	punch: () => { const g = new THREE.Group(); const m = STEEL();   // компостер-щипцы
		for (const s of [-1, 1]) { const h = mesh(g, new THREE.BoxGeometry(0.2, 0.02, 0.03), m, [-0.06, s * 0.02, 0], [0, 0, s * 0.12]); void h; mesh(g, new THREE.BoxGeometry(0.1, 0.03, 0.036), M('#2a2a3a'), [-0.13, s * 0.032, 0], [0, 0, s * 0.12]); }
		mesh(g, new THREE.CylinderGeometry(0.03, 0.03, 0.05, 16), m, [0.05, 0, 0], [PI / 2, 0, 0]);
		mesh(g, new THREE.CylinderGeometry(0.008, 0.008, 0.06, 8), BRASS(), [0.05, 0, 0], [PI / 2, 0, 0]);
		mesh(g, new THREE.SphereGeometry(0.012, 8, 6), BRASS(), [0.08, 0.0, 0.02]);
		return g; },
	ticket: () => { const g = new THREE.Group(); mesh(g, new THREE.PlaneGeometry(0.1, 0.05), M('#ffffff', {map: ticketTex(1), side: THREE.DoubleSide})); return g; },
	ticketBlank: () => { const g = new THREE.Group(); mesh(g, new THREE.PlaneGeometry(0.1, 0.05), M('#ffffff', {map: ticketTex(0, {blank: true}), side: THREE.DoubleSide})); return g; },
	ticket1000: () => { const g = new THREE.Group(); mesh(g, new THREE.PlaneGeometry(0.14, 0.07), M('#ffffff', {map: ticketTex(1000, {punched: false}), side: THREE.DoubleSide, emissive: new THREE.Color('#3a2a10'), emissiveIntensity: 0.2})); return g; },
	bag: () => { const g = new THREE.Group();   // пакет с водой и рыбкой
		mesh(g, lathe([[0.001, 0], [0.09, 0.02], [0.12, 0.09], [0.11, 0.17], [0.05, 0.24], [0.02, 0.29], [0.03, 0.34]], 24), glassMat({tint: '#cfe8f8', base: 0.08, fres: 0.5}), [0, 0, 0]);
		const w = mesh(g, lathe([[0.001, 0.005], [0.085, 0.025], [0.11, 0.09], [0.1, 0.15], [0.001, 0.15]], 24), glassMat({tint: '#5aaee0', base: 0.18, fres: 0.2}), [0, 0, 0]); void w;
		mesh(g, new THREE.TorusGeometry(0.02, 0.006, 6, 12), M('#d8423a'), [0, 0.29, 0], [PI / 2, 0, 0]);
		const f = makeFish(); f.g.scale.setScalar(0.55); f.g.position.set(0, 0.085, 0); g.add(f.g); g.userData.fish = f;
		return g; },
	bell: () => { const g = new THREE.Group(); const m = GOLD();
		mesh(g, lathe([[0.001, 0.06], [0.015, 0.058], [0.025, 0.04], [0.03, 0.015], [0.04, 0.0], [0.038, -0.005]]), m);
		mesh(g, new THREE.SphereGeometry(0.008, 8, 6), DARK(), [0, -0.004, 0]);
		mesh(g, new THREE.TorusGeometry(0.008, 0.003, 6, 12), m, [0, 0.066, 0]);
		mesh(g, new THREE.CylinderGeometry(0.0015, 0.0015, 0.2, 4), M('#d8423a'), [0, 0.17, 0]);
		return g; },
	sandwich: () => { const g = new THREE.Group();
		mesh(g, new THREE.BoxGeometry(0.11, 0.015, 0.11), M('#f0d8a0'), [0, 0, 0]); mesh(g, new THREE.BoxGeometry(0.115, 0.008, 0.115), M('#6ab84a'), [0, 0.012, 0]);
		mesh(g, new THREE.BoxGeometry(0.105, 0.01, 0.105), M('#e86a5a'), [0, 0.02, 0]); mesh(g, new THREE.BoxGeometry(0.11, 0.015, 0.11), M('#f0d8a0'), [0, 0.032, 0]);
		mesh(g, new THREE.BoxGeometry(0.12, 0.05, 0.12), glassMat({tint: '#eef6ff', base: 0.08}), [0, 0.016, 0]);
		return g; },
	flashcards: () => { const g = new THREE.Group(); for (let i = 0; i < 8; i++) mesh(g, new THREE.BoxGeometry(0.12, 0.003, 0.08), M(i % 2 ? '#fff6e0' : '#f4ecd0'), [0, i * 0.004, 0], [0, (i - 4) * 0.03, 0]);
		mesh(g, new THREE.PlaneGeometry(0.11, 0.07), M('#ffffff', {map: labelTex(['7 × 8 = ?'], {bg: '#fff6e0', w: 256, h: 160})}), [0, 0.034, 0], [-PI / 2, 0, 0]); return g; },
	envelope: () => { const g = new THREE.Group(); const m = GOLD();
		mesh(g, new THREE.BoxGeometry(0.24, 0.006, 0.16), m); mesh(g, new THREE.PlaneGeometry(0.17, 0.11), M('#ffffff', {map: labelTex(['MIND', 'MASTERS'], {bg: '#e8b838', fg: '#5a2a1a', w: 256, h: 168})}), [0, 0.004, 0], [-PI / 2, 0, 0]);
		mesh(g, new THREE.CylinderGeometry(0.02, 0.02, 0.006, 16), M('#c8302a'), [0, 0.006, 0.05]); return g; },
	glasses: () => { const g = new THREE.Group(); const m = DARK();
		for (const s of [-1, 1]) { mesh(g, new THREE.TorusGeometry(0.028, 0.004, 6, 18), m, [s * 0.035, 0, 0]); mesh(g, new THREE.CircleGeometry(0.027, 16), glassMat({tint: '#e8f4ff', base: 0.1}), [s * 0.035, 0, 0]); }
		mesh(g, new THREE.TorusGeometry(0.01, 0.003, 6, 10, PI), m, [0, 0.006, 0]);
		for (const s of [-1, 1]) mesh(g, new THREE.BoxGeometry(0.004, 0.004, 0.11), m, [s * 0.062, 0, -0.055]);
		return g; },
	note: () => { const g = new THREE.Group(); mesh(g, new THREE.PlaneGeometry(0.09, 0.09), M('#ffffff', {map: labelTex(['KEYS'], {hand: true, font: 80})})); return g; },
	noteCat: () => { const g = new THREE.Group(); mesh(g, new THREE.PlaneGeometry(0.09, 0.09), M('#ffffff', {map: labelTex(['CAT'], {hand: true, font: 90})})); return g; },
	noteFridge: () => { const g = new THREE.Group(); mesh(g, new THREE.PlaneGeometry(0.09, 0.09), M('#ffffff', {map: labelTex(['FRIDGE'], {hand: true, font: 64, bg: '#a8e0ff'})})); return g; },
	noteKettle: () => { const g = new THREE.Group(); mesh(g, new THREE.PlaneGeometry(0.09, 0.09), M('#ffffff', {map: labelTex(['KETTLE'], {hand: true, font: 64, bg: '#ffc8d8'})})); return g; },
	noteDoor: () => { const g = new THREE.Group(); mesh(g, new THREE.PlaneGeometry(0.09, 0.09), M('#ffffff', {map: labelTex(['FRONT', 'DOOR'], {hand: true, font: 54, bg: '#c8f0a8'})})); return g; },
	earplug: () => { const g = new THREE.Group(); mesh(g, new THREE.CapsuleGeometry(0.008, 0.012, 4, 8), M('#f2a030')); return g; },
	phone: () => { const g = new THREE.Group(); mesh(g, new THREE.BoxGeometry(0.075, 0.15, 0.01), DARK()); const [c, x] = canvas(128, 256); x.fillStyle = '#2a6aa8'; x.fillRect(0, 0, 128, 256); x.fillStyle = '#fff'; x.font = '900 28px Montserrat'; x.textAlign = 'center'; x.fillText('TUTOR', 64, 90); x.fillStyle = '#e84a4a'; x.beginPath(); x.arc(64, 190, 24, 0, 7); x.fill();
		mesh(g, new THREE.PlaneGeometry(0.068, 0.138), M('#ffffff', {map: tex(c, {repeat: false}), emissive: new THREE.Color('#203a5a'), emissiveIntensity: 0.6}), [0, 0, 0.0055]); return g; },
	hat: () => { const g = new THREE.Group(); mesh(g, new THREE.CylinderGeometry(0.1, 0.11, 0.08, 20), M('#c23a3a'), [0, 0.04, 0]); mesh(g, new THREE.SphereGeometry(0.1, 18, 10, 0, PI * 2, 0, PI / 2), M('#c23a3a'), [0, 0.08, 0]); mesh(g, new THREE.SphereGeometry(0.03, 8, 6), M('#f0e0c0'), [0, 0.18, 0]); return g; },
	capT: () => { const g = new THREE.Group(); mesh(g, new THREE.CylinderGeometry(0.1, 0.1, 0.07, 22), M('#2a5aa8'), [0, 0.035, 0]); mesh(g, new THREE.CylinderGeometry(0.11, 0.11, 0.008, 22, 1, false, -PI / 2, PI), M('#1e2a4a'), [0, 0.005, 0.03]); mesh(g, new THREE.PlaneGeometry(0.1, 0.035), M('#ffffff', {map: labelTex(['TRANSIT'], {bg: '#f2c040', w: 256, h: 90})}), [0, 0.04, 0.101]); return g; },
	balloon: () => { const g = new THREE.Group(); mesh(g, new THREE.SphereGeometry(0.15, 18, 14), M('#e84a6a', {spec: 0.7}), [0, 0.5, 0], [0, 0, 0], [1, 1.15, 1]); mesh(g, new THREE.CylinderGeometry(0.002, 0.002, 0.45, 4), DARK(), [0, 0.2, 0]); return g; },
	bun: () => { const g = new THREE.Group(); mesh(g, new THREE.SphereGeometry(0.06, 16, 10, 0, PI * 2, 0, PI / 1.8), M('#3a2014'), [0, 0, 0], [0, 0, 0], [1.2, 0.7, 1]); for (let i = 0; i < 4; i++) mesh(g, new THREE.SphereGeometry(0.008, 6, 4), M('#1a100a'), [(i - 1.5) * 0.025, 0.04, 0.01]); return g; },
	mug: () => { const g = new THREE.Group(); mesh(g, new THREE.CylinderGeometry(0.04, 0.036, 0.09, 18), M('#f4f0e8'), [0, 0.045, 0]); mesh(g, new THREE.TorusGeometry(0.025, 0.007, 6, 12), M('#f4f0e8'), [0.045, 0.045, 0]); mesh(g, new THREE.CircleGeometry(0.036, 16), M('#6a3a1a'), [0, 0.085, 0], [-PI / 2, 0, 0]); return g; },
	kettle: () => { const g = new THREE.Group(); mesh(g, lathe([[0.001, 0], [0.09, 0], [0.1, 0.05], [0.09, 0.14], [0.05, 0.18], [0.02, 0.19], [0.001, 0.19]]), M('#d8423a', {spec: 0.8})); mesh(g, new THREE.CylinderGeometry(0.012, 0.025, 0.12, 8), M('#d8423a'), [0.1, 0.11, 0], [0, 0, -0.9]); mesh(g, new THREE.TorusGeometry(0.06, 0.012, 6, 14, PI), DARK(), [0, 0.18, 0]); return g; },
	bubble: () => { const g = new THREE.Group(); const m = mesh(g, new THREE.SphereGeometry(0.5, 20, 14), glassMat({tint: '#e8f4ff', base: 0.04, fres: 0.9, inkT: 0.97})); m.layers.set(1); m.castShadow = false; const h = mesh(g, new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({color: '#ffffff'}), [-0.2, 0.25, 0.35]); h.castShadow = false; return g; },
	cookie: () => { const g = new THREE.Group(); mesh(g, new THREE.CylinderGeometry(0.03, 0.03, 0.01, 14), M('#c88a4a')); return g; },
	foodTin: () => { const g = new THREE.Group(); mesh(g, new THREE.CylinderGeometry(0.035, 0.035, 0.07, 16), M('#f2c040'), [0, 0.035, 0]); mesh(g, new THREE.PlaneGeometry(0.06, 0.04), M('#ffffff', {map: labelTex(['FISH', 'FOOD'], {bg: '#f2c040', w: 128, h: 96})}), [0, 0.035, 0.0352]); return g; },
};
// животные
B.cat = () => { const g = new THREE.Group(); const f = M('#e89a48', {rim: 0.6}), w = M('#fff6e8');
	mesh(g, new THREE.CapsuleGeometry(0.11, 0.22, 6, 14), f, [0, 0.17, 0], [0, 0, PI / 2]);
	mesh(g, new THREE.SphereGeometry(0.1, 18, 14), f, [0.22, 0.27, 0]);
	mesh(g, new THREE.SphereGeometry(0.05, 12, 8), w, [0.29, 0.24, 0], [0, 0, 0], [1, 0.8, 1.2]);
	for (const s of [-1, 1]) { mesh(g, new THREE.ConeGeometry(0.035, 0.07, 4), f, [0.2, 0.37, s * 0.055], [s * 0.2, 0, -0.1]);
		mesh(g, new THREE.SphereGeometry(0.016, 8, 6), M('#3a2a14'), [0.305, 0.29, s * 0.04]); mesh(g, new THREE.SphereGeometry(0.006, 6, 4), M('#ffffff'), [0.315, 0.296, s * 0.035]);
		for (const fx of [-1, 1]) mesh(g, new THREE.CylinderGeometry(0.03, 0.025, 0.12, 8), f, [fx * 0.12, 0.06, s * 0.06]);
		for (let i = 0; i < 2; i++) mesh(g, new THREE.CylinderGeometry(0.001, 0.001, 0.14, 3), M('#2a2230'), [0.32, 0.245 + i * 0.012, s * 0.06], [PI / 2 * s * 0.9, 0, 0]); }
	mesh(g, new THREE.SphereGeometry(0.012, 8, 6), M('#e86a7a'), [0.335, 0.26, 0]);
	const tail = mesh(g, new THREE.CapsuleGeometry(0.022, 0.24, 4, 8), f, [-0.27, 0.27, 0], [0, 0, 0.6]); g.userData.tail = tail;
	for (let i = 0; i < 4; i++) mesh(g, new THREE.TorusGeometry(0.1, 0.012, 4, 16, PI), M('#c8742a'), [-0.08 + i * 0.07, 0.17, 0], [0, PI / 2, 0]);
	return g; };
B.dog = () => { const g = new THREE.Group(); const f = M('#f2f0e0', {rim: 0.6}), sp = M('#6a4a3a');   // Пикл: белый с бурыми пятнами
	mesh(g, new THREE.CapsuleGeometry(0.12, 0.26, 6, 14), f, [0, 0.25, 0], [0, 0, PI / 2]);
	mesh(g, new THREE.SphereGeometry(0.06, 10, 8), sp, [-0.06, 0.33, 0.06]);
	mesh(g, new THREE.SphereGeometry(0.11, 18, 14), f, [0.25, 0.37, 0]);
	mesh(g, new THREE.CapsuleGeometry(0.05, 0.06, 6, 10), f, [0.34, 0.34, 0], [0, 0, PI / 2]);
	mesh(g, new THREE.SphereGeometry(0.025, 8, 6), M('#2a2230'), [0.4, 0.35, 0]);
	mesh(g, new THREE.SphereGeometry(0.05, 10, 8), sp, [0.24, 0.42, 0.06]);
	for (const s of [-1, 1]) { mesh(g, new THREE.CapsuleGeometry(0.035, 0.09, 4, 8), sp, [0.2, 0.36, s * 0.1], [s * 0.3, 0, 0]);
		mesh(g, new THREE.SphereGeometry(0.018, 8, 6), M('#2a2230'), [0.33, 0.41, s * 0.045]); mesh(g, new THREE.SphereGeometry(0.006, 6, 4), M('#ffffff'), [0.343, 0.418, s * 0.04]);
		for (const fx of [-1, 1]) mesh(g, new THREE.CylinderGeometry(0.035, 0.03, 0.17, 8), f, [fx * 0.14, 0.085, s * 0.07]); }
	mesh(g, new THREE.TorusGeometry(0.075, 0.015, 6, 16), M('#d8423a'), [0.2, 0.32, 0], [0, PI / 2, 0.4]);
	mesh(g, new THREE.CapsuleGeometry(0.015, 0.012, 4, 6), M('#e86a7a'), [0.39, 0.29, 0]);
	const tail = mesh(g, new THREE.CapsuleGeometry(0.02, 0.14, 4, 8), f, [-0.27, 0.36, 0], [0, 0, 0.9]); g.userData.tail = tail;
	return g; };
B.rat = () => { const g = new THREE.Group(); const f = M('#b8b0c0', {rim: 0.6});
	mesh(g, new THREE.SphereGeometry(0.05, 14, 10), f, [0, 0.04, 0], [0, 0, 0], [1.6, 0.8, 0.9]);
	mesh(g, new THREE.ConeGeometry(0.03, 0.07, 10), f, [0.09, 0.045, 0], [0, 0, -PI / 2]);
	for (const s of [-1, 1]) { mesh(g, new THREE.CircleGeometry(0.018, 10), M('#f0a8b8', {side: THREE.DoubleSide}), [0.06, 0.08, s * 0.025], [0, s * 0.4, 0]); mesh(g, new THREE.SphereGeometry(0.007, 6, 4), M('#2a2230'), [0.09, 0.06, s * 0.017]); }
	mesh(g, new THREE.CylinderGeometry(0.004, 0.002, 0.14, 4), M('#f0a8b8'), [-0.13, 0.03, 0], [0, 0, PI / 2 - 0.2]);
	return g; };

// ---------- реестр в сцене ----------
type Reg = {g: THREE.Group; items: Record<string, THREE.Group[]>; used: Record<string, number>};
function reg(st: Stage): Reg {
	const s = st as any; if (s.__props2) return s.__props2;
	const g = new THREE.Group(); g.name = 'props2'; st.scene.add(g);
	const R: Reg = {g, items: {}, used: {}}; s.__props2 = R;
	const reset0 = st.reset.bind(st);
	st.reset = () => { reset0(); for (const k in R.items) for (const o of R.items[k]) o.visible = false; R.used = {}; };
	return R;
}
/** экземпляр предмета на этот кадр (повторный вызов с тем же ключом — следующий экземпляр) */
export function show(st: Stage, key: string, p: number[] | THREE.Vector3, rot: number[] = [0, 0, 0], s = 1): THREE.Group {
	const R = reg(st); const n = R.used[key] ?? 0; R.used[key] = n + 1;
	R.items[key] ??= [];
	if (!R.items[key][n]) { const o = B[key](); noLift(o); R.g.add(o); R.items[key][n] = o; }
	const o = R.items[key][n]; o.visible = true;
	if (Array.isArray(p)) o.position.set(p[0], p[1], p[2]); else o.position.copy(p);
	o.rotation.set(rot[0], rot[1], rot[2]); o.scale.setScalar(s);
	return o;
}
/** предмет в руке персонажа: точка кисти + смещение вдоль взгляда персонажа */
export function inHand(st: Stage, key: string, c: Char, side: 'L' | 'R' = 'R', o: {off?: number[]; rot?: number[]; s?: number} = {}) {
	const p = c.handPos(side); const yaw = c.root.rotation.y; const off = o.off ?? [0, 0, 0.04];
	const d = V(off[0], off[1], off[2]).applyAxisAngle(V(0, 1, 0), yaw);
	const r = o.rot ?? [0, 0, 0];
	return show(st, key, p.add(d), [r[0], r[1] + yaw, r[2]], o.s ?? 1);
}
/** живой хвост кошки/собаки */
export function wag(o: THREE.Group, T: number, k = 1) { const t = o.userData.tail as THREE.Object3D | undefined; if (t) t.rotation.y = Math.sin(T * 9) * 0.5 * k; }
export function bagFish(o: THREE.Group, T: number) { const f = o.userData.fish as FishRig | undefined; if (f) setFish(f, T, 'swim', 0.6); }
export const PROP_KEYS = () => Object.keys(B);
void shade;
