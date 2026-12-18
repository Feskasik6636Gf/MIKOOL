// Помощники ролика «Yard Kai»: перчатки, наушник, мел-счётчики, общие позы, свет героя на картах удара.
import * as THREE from 'three';
import type {Stage} from '../engine/stage';
import type {Char} from '../engine/char';
import {toon, V, clamp, eOut, lerp} from '../engine/core';
import {P2, pr, PI} from './common';

export const HOUSE = 1000, BOWL = 1200, GYM = 1400;
/** точка света/камеры в мире от начала локации */
export const at3 = (o: number, x: number, y: number, z: number) => V(o + x, y, z);

export const blinkAt = (T: number, s = 0, per = 2.6) => { const p = (((T + s * 0.71) % per) + per) % per; return p < 0.12 ? Math.sin((p / 0.12) * Math.PI) : 0; };
export const talk = (T: number) => 0.5 + 0.5 * Math.sin(T * 17);

/** на картах удара герой остаётся светлым */
export const lightHero = (c: Char) => { c.root.userData.impactLight = true; c.head.userData.impactLight = true; };

/** боксёрские перчатки на кистях (создаются один раз, дальше только видимость) */
export function gloves(c: Char, on: boolean, col = '#d8283a') {
	for (const side of ['L', 'R'] as const) {
		const bone = side === 'L' ? c.handL : c.handR;
		let g = bone.getObjectByName('glv' + side) as THREE.Group | undefined;
		if (!g) {
			g = new THREE.Group(); g.name = 'glv' + side;
			const m = toon(col, {rim: 0.45});
			const fist = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), m); fist.scale.set(0.105, 0.12, 0.13); fist.position.set(0, 0.09, 0.0);
			const thumb = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), m); thumb.scale.set(0.045, 0.07, 0.05); thumb.position.set(side === 'L' ? 0.075 : -0.075, 0.07, 0.05);
			const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.07, 12), toon('#f4efe4', {rim: 0.3})); cuff.position.set(0, -0.01, 0);
			for (const o of [fist, thumb, cuff]) { o.castShadow = true; g.add(o); }
			bone.add(g);
		}
		g.visible = on;
	}
}

/** белый наушник в ухе (мама) */
export function earbud(c: Char, on: boolean, side: 1 | -1 = 1) {
	let e = c.head.getObjectByName('earbud' + side) as THREE.Mesh | undefined;
	if (!e) {
		e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), toon('#fbfbff', {rim: 0.6})); e.name = 'earbud' + side;
		e.position.set(0.094 * side, 0.088, -0.012); c.head.add(e);
	}
	e.visible = on;
}

/** тальки мелом на кирпичной/плоской стене: n чёрточек, блоками по 5 (4 палки + зачёркивание) в сетке экрана */
export function tally(st: Stage, x0: number, y0: number, cols: number, n: number, w = 70, h = 90, seed = 3) {
	for (let i = 0; i < n; i++) {
		const g = Math.floor(i / 5), k = i % 5; const gx = x0 + (g % cols) * (w + 40), gy = y0 + Math.floor(g / cols) * (h + 34);
		if (k < 4) st.ov.chalk([[gx + k * 15, gy], [gx + k * 15 + 2, gy + h]], 1, {w: 6, seed: seed + i});
		else st.ov.chalk([[gx - 8, gy + h * 0.8], [gx + 62, gy + h * 0.15]], 1, {w: 6, seed: seed + i});
	}
}

/** глубоко зажатый в кадр мел-текст: якорь на мировой точке, зажим по безопасной зоне */
export function wchalk(st: Stage, s: string, p: number[], size: number, prog: number, o: {dx?: number; dy?: number; rot?: number; reveal?: 'wipe' | 'pop'} = {}) {
	const q = P2(st, p);
	const half = size * 0.45 * (s.length * 0.55 + 0.4);
	st.ov.chalkText(s, clamp(q[0] + (o.dx ?? 0), 80 + half * 0.4, 1840 - half * 0.4), clamp(q[1] + (o.dy ?? 0), size * 0.9, 1080 - size * 0.9), size, prog, {rot: o.rot ?? -0.04, reveal: o.reveal ?? 'pop'});
}

export const pop = (T: number, a: number, d = 0.18) => pr(T, a, d);
export const easeOut = eOut;
export {V, clamp, lerp, PI};

/** нож в руке киллера */
export function knife(c: Char, on: boolean) {
	let g = c.handR.getObjectByName('knife') as THREE.Group | undefined;
	if (!g) {
		g = new THREE.Group(); g.name = 'knife';
		const bl = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.26, 0.012), toon('#dfe4ee', {rim: 0.7})); bl.position.set(0, 0.22, 0);
		const hd = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.11, 0.03), toon('#2a2230')); hd.position.set(0, 0.04, 0);
		bl.castShadow = hd.castShadow = true; g.add(bl, hd); c.handR.add(g);
	}
	g.visible = on;
}
