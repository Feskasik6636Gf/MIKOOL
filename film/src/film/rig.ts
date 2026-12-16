// Постановка персонажей в студии: одна функция на персонажа = непрерывность между планами.
import * as THREE from 'three';
import type {Stage} from '../engine/stage';
import type {Char, Face} from '../engine/char';
import {FACES} from '../engine/char';
import {put, ry, pr, PI} from '../tl/common';
import {V, clamp, lerp, eOut, eIO} from '../engine/core';
import {HERO_POD, CHAMP_POD, HOST_POS, POD_YAW, DOOR, CAMRIG, SEAT} from './sets/studio';
import type {Loc} from '../kit/location';

export const blinkAt = (T: number, s = 0, per = 2.6) => { const p = (((T + s * 0.71) % per) + per) % per; return p < 0.12 ? Math.sin((p / 0.12) * PI) : 0; };
export const talk = (T: number, k = 1) => clamp(0.5 + 0.5 * Math.sin(T * 17) * Math.sin(T * 5.3 + 1), 0, 1) * k;
const fwd = (yaw: number) => V(Math.sin(yaw), 0, Math.cos(yaw));

/** место за подиумом */
export function behind(L: Loc, pod: [number, number], yaw: number, d = 0.62) { const f = fwd(yaw); return L.v(pod[0] - f.x * d, 0, pod[1] - f.z * d); }
export const HERO_YAW = POD_YAW, CHAMP_YAW = -POD_YAW;

export type HeroMode = 'stand' | 'sleep' | 'wake' | 'recite' | 'look' | 'shrug' | 'nod';
/** герой за подиумом. k — фаза режима (0..1 или секунды, по режиму) */
export function hero(st: Stage, L: Loc, T: number, mode: HeroMode, o: {k?: number; face?: Partial<Face>; turn?: number[]; yaw?: number} = {}): Char {
	const p = behind(L, HERO_POD, HERO_YAW); const yaw = o.yaw ?? HERO_YAW; const k = o.k ?? 0;
	const b = blinkAt(T, 1);
	let face: Partial<Face> = {eye: 'dot', mouth: 'flat', blink: b, look: [0, 0]};
	let pre: ((c: Char) => void) | undefined; let turn = o.turn ?? [0, 0, 0]; let clip = 'Idle_Loop';
	if (mode === 'sleep' || mode === 'wake') {
		// спит: корпус лёг на подиум, руки сложены, щека на руках; wake: k = секунды после второго тычка — подскок
		const up = mode === 'wake' ? eOut(clamp(k / 0.25)) : 0;
		const lean = lerp(0.95, -0.08, up);
		pre = (c) => {
			c.bend(/^spine_0[123]$/, lean / 3, 0, (1 - up) * 0.06);
			const yA = yaw; const arm = (s: 1 | -1) => c.arm(s > 0 ? 'L' : 'R', ry(s * 0.78, lerp(-0.3, -0.85, up), lerp(0.7, 0.3, up), yA), ry(-s * 0.55, lerp(-0.05, 0.3, up), lerp(0.85, 0.7, up), yA), 1);
			arm(1); arm(-1);
		};
		turn = [lerp(0.25, -0.05, up), 0, lerp(0.45, 0, up)];
		face = up > 0 ? {...FACES.shocked, eye: 'wide', pupil: 0.55, jaw: 0.35 * up, sweat: 1 + up * 2, browY: 0.9, blink: 0}
			: {eye: 'closed', mouth: 'o', talk: 0.25 + 0.15 * Math.sin(T * 2.2), blush: 0.2, blink: 0};
	} else if (mode === 'recite') {
		face = {eye: 'wide', mouth: 'open', talk: talk(T, 0.9), pupil: 0.8, brow: 0.2, browY: 0.2, look: [0.15 * Math.sin(T * 3), -0.1], blink: 0, shine: 0.6};
		pre = (c) => { c.arm('R', ry(-0.5, -0.55, 0.65, yaw), ry(-0.3, 0.2, 0.95, yaw)); c.hand('R', 'point'); c.bend(/^spine_0[123]$/, 0.06, 0, 0); };
		turn = [0.05 * Math.sin(T * 4), 0.08 * Math.sin(T * 2.6), 0];
	} else if (mode === 'look') {
		face = {eye: 'dot', mouth: 'flat', look: [0.3, -0.25], blink: b, browY: 0.3, ...(o.face ?? {})};
	} else if (mode === 'shrug') {
		const s = Math.sin(clamp(k) * PI);
		pre = (c) => { for (const sd of [1, -1] as const) c.arm(sd > 0 ? 'L' : 'R', ry(sd * 0.45, -0.8 + 0.15 * s, 0.25, yaw), ry(sd * 0.55, 0.45 * s + 0.15, 0.7, yaw)); c.hand('L', 'open'); c.hand('R', 'open'); };
		turn = [0.05, 0, 0.18 * s]; face = {eye: 'happy', mouth: 'grin', blush: 0.6, sweat: 1 + s, blink: 0, browY: 0.5, brow: 0.4};
	} else if (mode === 'nod') {
		turn = [0.18 * Math.max(0, Math.sin(clamp(k) * PI * 2)), 0, 0]; face = {...FACES.determined, look: [0.2, 0], blink: b};
	} else if (mode === 'stand') {
		face = {eye: 'dot', mouth: 'flat', blink: b, look: [0, 0]};
	}
	if (o.face && mode !== 'look') face = {...face, ...o.face};
	if (mode === 'look' || mode === 'stand') pre = (c) => { for (const sd of [1, -1] as const) c.arm(sd > 0 ? 'L' : 'R', ry(sd * 0.3, -0.85, 0.12, yaw), ry(sd * 0.22, -0.55, 0.55, yaw)); };
	const c = put(st, 'you', [p.x, 0, p.z], {clip, ct: T, yaw, face, turn, pre, s: 0.97});
	c.root.userData.impactLight = true; c.head.userData.impactLight = true;
	return c;
}

export type ChampMode = 'smug' | 'polish' | 'cuff' | 'arms' | 'tired' | 'flinch' | 'sweat' | 'grip' | 'snap' | 'jaw';
export function champ(st: Stage, L: Loc, T: number, mode: ChampMode, o: {k?: number; face?: Partial<Face>; turn?: number[]} = {}): Char {
	const p = behind(L, CHAMP_POD, CHAMP_YAW); const yaw = CHAMP_YAW; const k = o.k ?? 0; const b = blinkAt(T, 4, 3.1);
	let face: Partial<Face> = {...FACES.smug, blink: b, look: [-0.15, 0], lidLow: 0.3}; let pre: ((c: Char) => void) | undefined; let turn = o.turn ?? [0.03, 0, 0];
	let clip = 'Idle_Loop';
	if (mode === 'polish') {   // протирает кубок: рука назад-вбок, мелкие круги
		pre = (c) => { c.arm('R', ry(0.2 + 0.05 * Math.sin(T * 9), -0.5, 0.8, yaw - 0.9), ry(0.1, 0.3 + 0.08 * Math.cos(T * 9), 0.9, yaw - 0.9)); c.hand('R', 'grip'); };
		turn = [0.1, -0.25, 0];
	} else if (mode === 'cuff') {   // поправляет манжету
		pre = (c) => { c.arm('L', ry(0.25, -0.65, 0.55, yaw), ry(-0.85, 0.25, 0.45, yaw)); c.arm('R', ry(-0.25, -0.65, 0.55, yaw), ry(0.7, 0.2 + 0.05 * Math.sin(T * 8), 0.6, yaw)); c.hand('R', 'chalk'); };
		turn = [0.12, 0.1, 0.05];
	} else if (mode === 'arms') {   // раскинул руки в лучах (не T-поза: руки вверх под углом)
		const s = eOut(clamp(k / 0.4));
		pre = (c) => { c.arm('L', ry(0.7, lerp(-0.8, 0.55, s), 0.25, yaw), ry(0.6, lerp(-0.6, 0.8, s), 0.1, yaw)); c.arm('R', ry(-0.7, lerp(-0.8, 0.55, s), 0.25, yaw), ry(-0.6, lerp(-0.6, 0.8, s), 0.1, yaw)); c.hand('L', 'open'); c.hand('R', 'open'); c.bend(/^spine_0[123]$/, -0.04 * s, 0, 0); };
		turn = [-0.12 * s, 0, 0]; face = {...FACES.grin, blink: 0, eye: 'happy'};
	} else if (mode === 'tired') {
		face = {eye: 'half', mouth: 'flat', blink: 0.45 + 0.1 * Math.sin(T * 1.3), lidLow: 0.45, look: [-0.1, 0.05], gloom: 0.5, browAsym: Math.sin(T * 31) > 0.85 ? 0.6 : 0};
	} else if (mode === 'flinch') {
		const s = Math.exp(-k * 5);
		pre = (c) => { c.bend(/^spine_0[123]$/, -0.12 * s, 0, 0); c.arm('L', ry(0.3, -0.3 + 0.5 * s, 0.6, yaw), ry(-0.2, 0.6 * s, 0.7, yaw)); };
		face = {...FACES.shocked, pupil: 0.5, blink: 0, sweat: 1};
		turn = [-0.1 * s, 0, 0];
	} else if (mode === 'sweat') {
		face = {eye: 'wide', mouth: 'gritted', pupil: 0.6, brow: 0.6, sweat: 1 + (T * 1.7) % 3, blink: b, look: [-0.35, 0], lines: 0.7};
		pre = (c) => c.bend(/^spine_0[123]$/, 0.05, 0, 0);
	} else if (mode === 'grip' || mode === 'snap') {
		const s = mode === 'snap' ? eOut(clamp(k / 0.1)) : 0;
		pre = (c) => { c.arm('R', ry(-0.15, -0.7, 0.62, yaw), ry(0.25, 0.25 + 0.1 * s, 0.95, yaw)); c.hand('R', 'fist'); c.arm('L', ry(0.25, -0.75, 0.5, yaw), ry(-0.1, -0.2, 0.9, yaw)); };
		face = mode === 'snap' ? {...FACES.jawdrop, jaw: 0.5, pupil: 0.5, blink: 0, sweat: 3} : {eye: 'angry', mouth: 'gritted', brow: -0.8, vein: 0.8, sweat: 2, blink: 0, look: [-0.3, 0.1]};
	} else if (mode === 'jaw') {
		face = {...FACES.jawdrop, jaw: 0.6 * eOut(clamp(k / 0.3)), pupil: 0.5, blink: 0, sweat: 2};
	}
	if (o.face) face = {...face, ...o.face};
	return put(st, 'champ', [p.x, 0, p.z], {clip, ct: T + 0.7, yaw, face, turn, pre});
}

/** ведущий: у стола (desk) или у подиума героя (poke: k = секунды от начала, тычки в t1, t2) */
export function host(st: Stage, L: Loc, T: number, mode: 'desk' | 'poke' | 'mic' | 'forget' | 'present', o: {k?: number; t1?: number; t2?: number; face?: Partial<Face>} = {}): Char {
	const b = blinkAt(T, 7, 2.9); const k = o.k ?? 0;
	if (mode === 'poke') {
		const hp = behind(L, HERO_POD, HERO_YAW); const pos = hp.clone().add(ry(0.95, 0, 0.35, HERO_YAW)); const yaw = Math.atan2(hp.x - pos.x, hp.z - pos.z);
		const t1 = o.t1 ?? 0.4, t2 = o.t2 ?? 1.2; const jab = (t: number) => Math.exp(-Math.pow((k - t) / 0.09, 2));
		const j = Math.max(jab(t1), jab(t2));
		return put(st, 'host', [pos.x, 0, pos.z], {clip: 'Idle_Loop', ct: T, yaw, turn: [0.15, 0.1, 0], pre: (c) => {
			c.arm('R', ry(-0.1, -0.1 + 0.2 * j, 0.9, yaw), ry(0.05, 0.05 + 0.15 * j, 1, yaw)); c.hand('R', 'point'); c.bend(/^spine_0[123]$/, 0.06 + 0.1 * j, 0, 0); },
		face: {eye: 'half', mouth: 'smirk', brow: -0.2, browAsym: 0.6, blink: b, look: [0.2, 0.3], ...(o.face ?? {})}});
	}
	const pos = L.v(HOST_POS[0], 0, HOST_POS[1] - 0.6); let yaw = 0; let turn = [0, 0, 0]; let pre: ((c: Char) => void) | undefined;
	let face: Partial<Face> = {eye: 'dot', mouth: 'grin', blink: b, talk: 0, ...(o.face ?? {})};
	if (mode === 'mic' || mode === 'present') {
		const toHero = mode === 'mic'; yaw = toHero ? -0.55 : 0;
		pre = (c) => { c.arm('R', ry(-0.25, -0.35, 0.75, yaw), ry(-0.45, 0.75, 0.45, yaw)); c.hand('R', 'grip'); if (!toHero) { c.arm('L', ry(0.6, 0.25, 0.5, yaw), ry(0.5, 0.45, 0.6, yaw)); c.hand('L', 'open'); } };
		face = {eye: toHero ? 'half' : 'happy', mouth: 'open', talk: talk(T, 0.8), brow: toHero ? -0.3 : 0.4, browAsym: toHero ? 0.5 : 0, blink: b, ...(o.face ?? {})};
		turn = toHero ? [0.08, -0.15, 0.08] : [-0.08, 0, 0];
	} else if (mode === 'forget') {   // поднял микрофон — и забыл слоган, карточка падает
		pre = (c) => { c.arm('R', ry(-0.25, -0.2, 0.8, 0), ry(-0.4, 0.8, 0.4, 0)); c.hand('R', 'grip'); c.arm('L', ry(0.5, -0.5 - 0.3 * eOut(clamp(k / 0.5)), 0.6, 0), ry(0.3, -0.3, 0.8, 0)); c.hand('L', k > 0.3 ? 'open' : 'grip'); };
		face = {eye: 'dot', mouth: 'o', jaw: 0.3, talk: 0, blink: k > 0.6 ? b : 0, pupil: 0.6, browY: 0.8, sweat: k > 0.5 ? 2 : 0, look: [0.4 * Math.sin(k * 7), -0.2]};
	}
	return put(st, 'host', [pos.x, 0, pos.z], {clip: 'Idle_Talking_Loop', ct: T, yaw, face, turn, pre});
}
/** микрофон в руке (мировая точка кисти) — шарик с решёткой рисуется оверлеем: просто и читается */
export function micAt(st: Stage, c: Char, side: 'L' | 'R' = 'R') {
	const h = c.handPos(side); const top = h.clone().add(V(0, 0.16, 0.02)); const q = st.ov.P(top), q0 = st.ov.P(h);
	if (q[2] < 0) return; const s = st.ov.scaleAt(top);
	const x = st.ov.ctx; x.save(); x.lineCap = 'round'; x.strokeStyle = '#17132a'; x.lineWidth = Math.max(3, s * 0.05); x.beginPath(); x.moveTo(q0[0], q0[1]); x.lineTo(q[0], q[1]); x.stroke();
	x.strokeStyle = '#2a2430'; x.lineWidth = Math.max(2, s * 0.035); x.beginPath(); x.moveTo(q0[0], q0[1]); x.lineTo(q[0], q[1]); x.stroke();
	x.fillStyle = '#c8c8d4'; x.strokeStyle = '#17132a'; x.lineWidth = Math.max(2, s * 0.012); x.beginPath(); x.arc(q[0], q[1], Math.max(4, s * 0.045), 0, 7); x.fill(); x.stroke(); x.restore();
}

export function cameraman(st: Stage, L: Loc, T: number, react = 0): Char {
	const p = L.v(CAMRIG[0], 0, CAMRIG[1]); const yaw = Math.atan2(0 - CAMRIG[0], 0 - CAMRIG[1]); const back = ry(0.05, 0, -0.95, yaw); const b = blinkAt(T, 2, 2.4);
	return put(st, 'cam1', [p.x + back.x, 0, p.z + back.z], {clip: 'Idle_Loop', ct: T + 1.3, yaw: yaw + 0.15 * react, turn: [-0.05 * react, 0.4 * react, 0], pre: (c) => {
		const r = 1 - react; c.arm('R', ry(-0.25, -0.5 * react - 0.15 * r, 0.75 * r + 0.3, yaw), ry(-0.1, 0.1 * r - 0.4 * react, 0.9, yaw)); c.hand('R', react > 0.5 ? 'relax' : 'grip'); },
	face: react > 0 ? {...FACES.jawdrop, jaw: 0.5 * react, pupil: 0.5, blink: 0, look: [0.5, -0.1]} : {eye: 'half', mouth: 'flat', blink: b, look: [0.1, 0.1]}});
}
export function guard(st: Stage, L: Loc, T: number, react = 0, chew = 1): Char {
	const p = L.v(DOOR[0] + 0.6, 0, DOOR[1]); const yaw = PI / 2 - 0.35; const b = blinkAt(T, 5, 2.7);
	return put(st, 'guard', [p.x, 0, p.z], {clip: 'Idle_Loop', ct: T + 2.1, yaw, s: 1.04, wide: 1.1, turn: [0, -0.15 * react, 0], pre: (c) => {
		c.arm('L', ry(0.3, -0.75, 0.35, yaw), ry(-0.7, -0.1, 0.5, yaw)); c.arm('R', ry(-0.3, -0.75, 0.35, yaw), ry(0.7, -0.1, 0.5, yaw)); },
	face: react > 0 ? {...FACES.jawdrop, jaw: 0.55 * eOut(clamp(react)), pupil: 0.5, blink: 0, look: [-0.3, 0]} : {eye: 'half', mouth: 'flat', talk: chew * (0.3 + 0.3 * Math.sin(T * 9)), blink: b, look: [-0.2, 0]}});
}
/** первый ряд: женщина с попкорном, мальчик с телефоном, пожилой фанат с поролоновой рукой «162» (с ними рядом пустое кресло) */
export function frontRow(st: Stage, L: Loc, T: number, react = 0) {
	const seat = (dx: number) => L.v(SEAT[0] + dx, 0, SEAT[1] + 0.1);
	const sit = (id: string, dx: number, face: Partial<Face>, pre?: (c: Char) => void, s = 1) => {
		const p = seat(dx); const c = put(st, id, [p.x, 0, p.z], {clip: 'Sitting_Idle_Loop', ct: T + dx, yaw: PI, s, face, pre}); return c;
	};
	const a = sit('fanA', -2, react > 0 ? {...FACES.shocked, pupil: 0.6, blink: 0} : {eye: 'happy', mouth: 'smile', talk: 0.3 * Math.max(0, Math.sin(T * 5)), blink: blinkAt(T, 8)},
		(c) => { c.arm('R', ry(0.1, -0.2, 0.9, PI), ry(0.4, 0.75, 0.3, PI)); c.hand('R', 'chalk'); });
	const bb = sit('fanB', -1, {eye: 'dot', mouth: 'small', blink: blinkAt(T, 3), look: [0, 0.2]}, (c) => { c.arm('R', ry(-0.1, -0.3, 0.8, PI), ry(0.2, 0.75, 0.6, PI)); c.arm('L', ry(0.1, -0.3, 0.8, PI), ry(-0.2, 0.75, 0.6, PI)); c.hand('R', 'grip'); c.hand('L', 'grip'); }, 0.86);
	const cc = sit('fanC', 1, {eye: 'happy', mouth: 'grin', blink: blinkAt(T, 6), browY: 0.4}, (c) => { c.arm('R', ry(-0.2, 0.9, 0.2, PI), ry(-0.1, 1, 0.1, PI)); c.hand('R', 'point'); });
	return {a, b: bb, c: cc};
}
/** поролоновая «рука» 162 у пожилого фаната и телефон мальчика — оверлеем у кистей */
export function fanProps(st: Stage, r: {b: Char; c: Char}) {
	const x = st.ov.ctx;
	const h = r.c.handPos('R').add(V(0, 0.18, 0)); const q = st.ov.P(h); const s = st.ov.scaleAt(h);
	if (q[2] > 0 && s > 8) { x.save(); x.translate(q[0], q[1]); x.rotate(-0.1); x.fillStyle = '#e2a52c'; x.strokeStyle = '#17132a'; x.lineWidth = Math.max(2, s * 0.012);
		x.beginPath(); (x as any).roundRect(-s * 0.13, -s * 0.2, s * 0.26, s * 0.34, s * 0.06); x.fill(); x.stroke();
		x.fillStyle = '#2a1f2e'; x.font = `900 ${Math.round(s * 0.1)}px Montserrat`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('162', 0, 0); x.restore(); }
	const hp = r.b.handPos('R').add(r.b.handPos('L')).multiplyScalar(0.5).add(V(0, 0.05, 0)); const q2 = st.ov.P(hp); const s2 = st.ov.scaleAt(hp);
	if (q2[2] > 0 && s2 > 8) { x.save(); x.translate(q2[0], q2[1]); x.fillStyle = '#1e1828'; x.strokeStyle = '#17132a'; x.lineWidth = 2; x.beginPath(); (x as any).roundRect(-s2 * 0.04, -s2 * 0.075, s2 * 0.08, s2 * 0.15, s2 * 0.012); x.fill(); x.stroke();
		x.fillStyle = '#ff4a3a'; x.beginPath(); x.arc(s2 * 0.022, -s2 * 0.05, Math.max(2, s2 * 0.008), 0, 7); x.fill(); x.restore(); }
}
export const lerpV = (a: THREE.Vector3, b: THREE.Vector3, k: number) => a.clone().lerp(b, k);
void eIO; void pr;
