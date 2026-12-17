// Общие помощники актов 6+ (вся история после первой минуты).
import * as THREE from 'three';
import type {Stage} from '../engine/stage';
import type {Char} from '../engine/char';
import {V, clamp, lerp} from '../engine/core';
import {P2, stext, PI} from './common';
import {roadPath} from '../film/sets/street';

export const blink = (T: number, s = 0, per = 2.7) => { const p = (((T + s * 0.71) % per) + per) % per; return p < 0.13 ? Math.sin((p / 0.13) * PI) : 0; };
export const W = (p: THREE.Vector3) => [p.x, p.y, p.z];
export const fwd = (yaw: number) => V(Math.sin(yaw), 0, Math.cos(yaw));
export const rgt = (yaw: number) => V(Math.cos(yaw), 0, -Math.sin(yaw));
/** точка на пути колонны (улица → поворот → шоссе) с боковым смещением lat (вправо по ходу), в ЛОКАЛЬНЫХ координатах улицы */
export function onRoad(s: number, lat = 0): {p: THREE.Vector3; yaw: number} {
	const [x, z, yaw] = roadPath(s); const r = rgt(yaw);
	return {p: V(x + r.x * lat, 0, z + r.z * lat), yaw};
}
/** экранные языки пламени вокруг точки (грудь горит): k 0..1 */
export function flames(st: Stage, at: THREE.Vector3, k: number, T: number, size = 90) {
	if (k <= 0) return; const q = P2(st, W(at));
	for (let i = 0; i < 5; i++) {
		const a = -PI / 2 + (i - 2) * 0.42; const h = size * k * (0.7 + 0.3 * Math.sin(T * 17 + i * 2)) * (i === 2 ? 1.3 : 1);
		const bx = q[0] + Math.cos(a + PI / 2) * size * 0.35 * (i - 2) * 0.5, by = q[1];
		const pts: [number, number][] = [[bx - size * 0.12, by], [bx - size * 0.06 + Math.sin(T * 20 + i) * 6, by - h * 0.55], [bx + Math.sin(T * 13 + i) * 8, by - h], [bx + size * 0.08, by - h * 0.45], [bx + size * 0.12, by]];
		st.ov.chalk(pts, 1, {w: 7, color: i % 2 ? '#ffb43a' : '#ff6a3a', seed: i + 3});
	}
}
/** волнистые линии желе у точки (ноги-пудинг) */
export function wobble(st: Stage, at: THREE.Vector3, k: number, T: number, size = 60) {
	if (k <= 0) return; const q = P2(st, W(at));
	for (const s of [-1, 1]) for (let j = 0; j < 2; j++) {
		const pts: [number, number][] = []; for (let i = 0; i <= 8; i++) pts.push([q[0] + s * (size * 0.7 + j * 18) + Math.sin(i * 1.4 + T * 18 + j) * 8 * k, q[1] - size * 0.6 + i * size * 0.15]);
		st.ov.chalk(pts, 1, {w: 6, seed: 7 + j + (s > 0 ? 3 : 0)});
	}
}
/** штрихи-счёт мелом (IIII) у экранной точки */
export function tally(st: Stage, x: number, y: number, n: number, prog: number, size = 70, color?: string) {
	for (let i = 0; i < n; i++) { const p = clamp(prog * n - i); if (p <= 0) break; if (i === 4) st.ov.chalk([[x - 10, y + size * 0.3], [x + 4 * size * 0.32 + 10, y - size * 0.3]], p, {w: 8, color, seed: 40 + i}); else st.ov.chalk([[x + i * size * 0.32, y - size * 0.45], [x + i * size * 0.32 + 4, y + size * 0.45]], p, {w: 8, color, seed: 40 + i}); }
}
/** надпись-пузырь над головой персонажа */
export function say(st: Stage, c: Char, s: string, k: number, size = 70, dx = 0, dy = 0, color = '#fffdf5') {
	if (k <= 0) return; const hp = c.headPos(); const q = P2(st, [hp.x, hp.y + 0.42 * c.root.scale.y, hp.z]);
	stext(st, s, q[0] + dx, q[1] - 20 + dy, size * k, {color});
}
/** таймер мелом (крупно, экранный угол) */
export function chalkClock(st: Stage, s: string, x: number, y: number, size = 110, prog = 1) { stext(st, s, x, y, size, {prog, color: '#fffdf5'}); }
/** поза «бег»: клип + темп по скорости, м/с */
export const runCt = (T: number, v: number) => T * Math.max(0.6, v / 5.5);
/** след плавного перехода чисел: 0..n */
export const countUp = (u: number, n: number) => Math.floor(lerp(0, n, clamp(u)) + 1e-6);
/** реквизит-одиночка (создаётся один раз, прячется каждый кадр); в мировых координатах */
export function propOf<T extends THREE.Object3D>(st: Stage, key: string, make: () => T): T {
	const s = st as any; s.__props ??= {};
	if (!s.__props[key]) { const o = make(); st.scene.add(o); s.__props[key] = o; const r0 = st.reset.bind(st); st.reset = () => { r0(); o.visible = false; }; }
	const o = s.__props[key] as T; o.visible = true; return o;
}
/** посадить персонажа на пол: таз на высоту y над землёй (клип Sitting_*) */
export function sitFloor(c: Char, y = 0.1, ground = 0, legs = 1) {
	if (legs > 0) { const yw = c.root.rotation.y; const f = V(Math.sin(yw), 0, Math.cos(yw)), r = V(Math.cos(yw), 0, -Math.sin(yw));
		for (const [sd, s] of [['L', 1], ['R', -1]] as const) c.leg(sd, f.clone().add(r.clone().multiplyScalar(0.18 * s)).add(V(0, 0.05, 0)).normalize(), f.clone().add(r.clone().multiplyScalar(0.08 * s)).add(V(0, -0.28, 0)).normalize(), legs); }
	const pel = c.bones.pelvis.getWorldPosition(new THREE.Vector3()); c.root.position.y += ground + y - pel.y; c.sync(1); return c;
}
/** предмет в руку: позиция ладони + смещение */
export function inHand(o: THREE.Object3D, c: Char, side: 'L' | 'R', dy = -0.04) { const h = c.handPos(side); o.position.set(h.x, h.y + dy, h.z); return o; }
