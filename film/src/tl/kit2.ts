// Набор для актов P2–P7: время по словам, локации «в одну строку», постановка (стоять/идти/сидеть/говорить), камеры с движением,
// мел-надписи дней. Всё детерминировано от T.
import * as THREE from 'three';
import type {Stage} from '../engine/stage';
import type {Char, Face} from '../engine/char';
import {FACES} from '../engine/char';
import {V, clamp, lerp, eOut, eIn, eIO, back, rnd} from '../engine/core';
import {put, ry, PI, pr, P2, PO} from './common';
import {cam} from './drift';
import {WORDS} from '../kit/words';
import {blinkAt, talk} from '../film/rig';
import {daySign} from './daysign';

/** начало ближайшего слова к t (сек), по сетке кадров, с опережением lead */
export function tw(t: number, lead = 3 / 40) {
	let best = WORDS[0][0], d = 1e9; for (const w of WORDS) { const e = Math.abs(w[0] - t); if (e < d) { d = e; best = w[0]; } }
	return Math.max(0, Math.round((best - lead) * 40) / 40);
}
/** точное время начала слова рядом с t (без опережения) */
export function wAt(t: number) { let best = WORDS[0][0], d = 1e9; for (const w of WORDS) { const e = Math.abs(w[0] - t); if (e < d) { d = e; best = w[0]; } } return best; }

export const yawTo = (from: number[], to: number[]) => Math.atan2(to[0] - from[0], to[2] - from[2]);
export type Act = 'idle' | 'talk' | 'laugh' | 'point' | 'wave' | 'shrug' | 'nod' | 'no' | 'think' | 'cheer' | 'sad' | 'phone' | 'fold' | 'hands';
/** стоящий персонаж с действием; look — точка, куда смотрит головой */
export function stand(st: Stage, id: string, p: number[], yaw: number, T: number, act: Act = 'idle', o: PO & {look?: number[]; k?: number} = {}) {
	const b = blinkAt(T, id.length);
	let clip = 'Idle_Loop', face: Partial<Face> = {eye: 'dot', mouth: 'smile', blink: b}, pre: ((c: Char) => void) | undefined, turn = o.turn;
	const sd = (s: 1 | -1, up: number[], lo: number[]) => (c: Char) => c.arm(s > 0 ? 'L' : 'R', ry(s * up[0], up[1], up[2], yaw), ry(s * lo[0], lo[1], lo[2], yaw));
	const down = (c: Char) => { sd(1, [0.3, -0.85, 0.12], [0.22, -0.55, 0.55])(c); sd(-1, [0.3, -0.85, 0.12], [0.22, -0.55, 0.55])(c); };
	switch (act) {
		case 'talk': clip = 'Idle_Talking_Loop'; face = {eye: 'dot', mouth: 'open', talk: talk(T, 0.8), blink: b, brow: 0.2}; break;
		case 'laugh': face = {eye: 'happy', mouth: 'laugh', talk: 0.5 + 0.5 * Math.abs(Math.sin(T * 14)), blink: 0, browY: 0.6, blush: 0.5};
			pre = (c) => { down(c); c.bend(/^spine_0[123]$/, 0.05 + 0.06 * Math.abs(Math.sin(T * 14)), 0, 0); }; turn = turn ?? [-0.15 + 0.08 * Math.sin(T * 14), 0, 0]; break;
		case 'point': pre = (c) => { c.arm('R', ry(-0.3, 0.1, 0.95, yaw), ry(-0.25, 0.15, 1, yaw)); c.hand('R', 'point'); }; face = {eye: 'dot', mouth: 'open', talk: talk(T, 0.6), blink: b}; break;
		case 'wave': pre = (c) => { c.arm('R', ry(-0.6, 0.6, 0.3, yaw), ry(-0.3 + 0.35 * Math.sin(T * 9), 1, 0.2, yaw)); c.hand('R', 'open'); }; face = {eye: 'happy', mouth: 'grin', blink: 0}; break;
		case 'shrug': { const s = 0.5 + 0.5 * Math.sin(T * 3); pre = (c) => { for (const q of [1, -1] as const) c.arm(q > 0 ? 'L' : 'R', ry(q * 0.45, -0.8 + 0.15 * s, 0.25, yaw), ry(q * 0.55, 0.45 * s + 0.15, 0.7, yaw)); c.hand('L', 'open'); c.hand('R', 'open'); }; face = {eye: 'dot', mouth: 'flat', browY: 0.6, blink: b}; break; }
		case 'nod': pre = down; turn = [0.15 * Math.max(0, Math.sin(T * 6)), 0, 0]; face = {eye: 'dot', mouth: 'smile', blink: b}; break;
		case 'no': clip = 'Idle_No_Loop'; break;
		case 'think': pre = (c) => { c.arm('R', ry(-0.2, -0.6, 0.6, yaw), ry(-0.4, 0.9, 0.3, yaw)); c.hand('R', 'relax'); sd(1, [0.3, -0.85, 0.12], [0.22, -0.55, 0.55])(c); }; face = {eye: 'dot', mouth: 'flat', look: [0.3, 0.4], blink: b, browAsym: 0.5}; turn = turn ?? [-0.1, 0.1, 0.08]; break;
		case 'cheer': clip = 'Dance_Loop'; face = {eye: 'happy', mouth: 'grin', blink: 0}; break;
		case 'sad': pre = (c) => { down(c); c.bend(/^spine_0[123]$/, 0.08, 0, 0); }; face = {eye: 'dot', mouth: 'frown', browY: 0.7, brow: 0.5, blink: b, look: [0, -0.4], gloom: 0.4}; turn = turn ?? [0.3, 0, 0]; break;
		case 'phone': clip = 'Idle_TalkingPhone_Loop'; face = {eye: 'dot', mouth: 'open', talk: talk(T, 0.7), blink: b}; break;
		case 'fold': clip = 'Idle_FoldArms_Loop'; break;
		case 'hands': pre = (c) => { c.arm('R', ry(-0.15, -0.6, 0.7, yaw), ry(0.25, 0.05, 1, yaw)); c.arm('L', ry(0.15, -0.6, 0.7, yaw), ry(-0.25, 0.05, 1, yaw)); c.hand('L', 'grip'); c.hand('R', 'grip'); }; break;
		default: pre = down;
	}
	if (o.pre) { const p0 = pre; pre = (c) => { p0?.(c); o.pre!(c); }; }
	const c = put(st, id, p, {...o, clip: o.clip ?? clip, ct: o.ct ?? T + id.length * 0.37, yaw, face: {...face, ...(o.face ?? {})}, pre, turn});
	if (o.look) lookAt(c, o.look);
	return c;
}
/** голова поворачивается к точке (мягко, в пределах) */
export function lookAt(c: Char, p: number[]) {
	const h = c.headPos(); const yaw = c.root.rotation.y; const dx = p[0] - h.x, dy = p[1] - h.y, dz = p[2] - h.z;
	const a = Math.atan2(dx, dz) - yaw; const aa = Math.atan2(Math.sin(a), Math.cos(a)); const pitch = -Math.atan2(dy, Math.hypot(dx, dz));
	c.headTurn.set(clamp(pitch, -0.5, 0.5), clamp(aa, -0.9, 0.9), c.headTurn.z); c.sync();
}
/** идёт от a к b, прогресс u (0..1); скорость клипа под длину пути */
export function walk(st: Stage, id: string, a: number[], b: number[], u: number, T: number, o: PO & {run?: boolean} = {}) {
	const p = [lerp(a[0], b[0], u), 0, lerp(a[2], b[2], u)]; const yaw = o.yaw ?? yawTo(a, b);
	return put(st, id, p, {...o, clip: o.run ? 'Jog_Fwd_Loop' : 'Walk_Loop', ct: T * (o.run ? 1.1 : 1.0), yaw, face: {eye: 'dot', mouth: 'smile', blink: blinkAt(T, id.length), ...(o.face ?? {})}});
}
/** сидит (Sitting_Idle_Loop; y — высота сиденья относительно стандартного стула 0.45) */
export function sit(st: Stage, id: string, p: number[], yaw: number, T: number, o: PO & {talk?: boolean; seatH?: number; act?: 'idle' | 'laugh' | 'sleep' | 'read'} = {}) {
	const dy = (o.seatH ?? 0.45) - 0.45; const b = blinkAt(T, id.length);
	let face: Partial<Face> = o.talk ? {eye: 'dot', mouth: 'open', talk: talk(T, 0.7), blink: b} : {eye: 'dot', mouth: 'smile', blink: b};
	let pre = o.pre; let turn = o.turn;
	if (o.act === 'laugh') { face = {eye: 'happy', mouth: 'laugh', talk: 0.5 + 0.5 * Math.abs(Math.sin(T * 14)), blink: 0, blush: 0.5}; turn = turn ?? [-0.2 + 0.1 * Math.sin(T * 14), 0, 0]; }
	if (o.act === 'sleep') { face = {eye: 'closed', mouth: 'o', talk: 0.2 + 0.1 * Math.sin(T * 2), blink: 0, blush: 0.2}; turn = turn ?? [0.35, 0, 0.35]; }
	return put(st, id, [p[0], (p[1] ?? 0) + dy, p[2]], {...o, clip: o.clip ?? (o.talk ? 'Sitting_Talking_Loop' : 'Sitting_Idle_Loop'), ct: o.ct ?? T + id.length, yaw, face: {...face, ...(o.face ?? {})}, pre, turn});
}

// ---------- камеры ----------
/** облёт вокруг точки c: радиус r, высота h, угол a0→a1 (рад, 0 = со стороны +Z) */
export function orbit(st: Stage, c: number[], r: number, h: number, a0: number, a1: number, u: number, fov = 40, lookY = 0) {
	const a = lerp(a0, a1, eIO(u)); cam(st, [c[0] + Math.sin(a) * r, c[1] + h, c[2] + Math.cos(a) * r], [c[0], c[1] + lookY, c[2]], fov);
}
/** проезд: позиция и цель линейно (eIO) */
export function dolly(st: Stage, p0: number[], p1: number[], l0: number[], l1: number[], u: number, fov = 40, ease: (x: number) => number = eIO) {
	const k = ease(u); cam(st, [lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k), lerp(p0[2], p1[2], k)], [lerp(l0[0], l1[0], k), lerp(l0[1], l1[1], k), lerp(l0[2], l1[2], k)], fov);
}
/** камера через плечо: от персонажа a к цели b */
export function ots(st: Stage, a: Char, b: number[], u: number, side = 1, fov = 38) {
	const h = a.headPos(); const yaw = yawTo([h.x, 0, h.z], b); const back0 = V(-Math.sin(yaw), 0, -Math.cos(yaw)), sideV = V(Math.cos(yaw), 0, -Math.sin(yaw));
	const p = h.clone().addScaledVector(back0, 0.9 - 0.15 * u).addScaledVector(sideV, side * 0.38).add(V(0, 0.12, 0));
	cam(st, [p.x, p.y, p.z], b, fov);
}
/** крупный план лица: камера спереди персонажа на расстоянии d */
export function close(st: Stage, c: Char, d = 1.1, u = 0, o: {side?: number; up?: number; fov?: number; push?: number} = {}) {
	const h = c.headPos(); const yaw = c.root.rotation.y + (o.side ?? 0.35); const dd = d * (1 - (o.push ?? 0.15) * eIO(u));
	cam(st, [h.x + Math.sin(yaw) * dd, h.y + (o.up ?? 0.04), h.z + Math.cos(yaw) * dd], [h.x, h.y - 0.03, h.z], o.fov ?? 34);
}

// ---------- надписи ----------
/** день: меловая табличка в мире (висит на стене/столбе) */
export function day(st: Stage, n: number | string, p: number[] | THREE.Vector3, yaw: number, T: number, a: number, w = 0.8) {
	daySign(st, typeof n === 'number' ? 'DAY ' + n : n, p, yaw, w, {prog: eOut(pr(T, a, 0.35)), swing: Math.exp(-(T - a) * 3) * 0.2});
}
/** большая меловая надпись на экране (появляется «поп») */
export function chalk(st: Stage, s: string, x: number, y: number, size: number, T: number, a: number, o: any = {}) {
	st.ov.chalkText(s, clamp(x, 200, 1720), clamp(y, size * 0.8, 1080 - size * 0.8), size, back(pr(T, a, 0.22)), {rot: -0.04, reveal: 'pop', ...o});
}
/** надпись, привязанная к точке мира */
export function chalkAt(st: Stage, s: string, p: number[], size: number, T: number, a: number, o: any = {}) { const q = P2(st, p); chalk(st, s, q[0] + (o.dx ?? 0), q[1] + (o.dy ?? 0), size, T, a, o); }

export {V, clamp, lerp, eOut, eIn, eIO, back, rnd, PI, pr, ry, put, cam, FACES, blinkAt, talk};
export type {Char, Face};
