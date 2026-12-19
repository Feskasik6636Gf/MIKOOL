// Движок сцен полной версии: треки персонажей (ключи -> ходьба/стойка без скольжения), авто-камера по шаблонам, мел-надписи.
// Всё — чистая функция от T (никакого состояния между кадрами).
import * as THREE from 'three';
import type {Shot} from './common';
import {put, PI, m3, pr} from './common';
import {cam, driftWrap} from './drift';
import {qaWrap} from './qa';
import {V, clamp, lerp, eOut} from '../engine/core';
import {FACES} from '../engine/face';
import type {Stage} from '../engine/stage';
import type {Char} from '../engine/char';
import {keepHead} from '../kit/frame';
import {putChain, blinkAt, talk, type Piece, type Desc} from './yk';
import {hideHeld, rain} from './props';

export type LocKey = string;
type LocDef = {use: (st: Stage, T?: number) => any; o: number; box: number[]};
export const LOCS: Record<string, LocDef> = {};
/** регистрация локации: use-функция, смещение по x и «коробка» камеры [x0,x1,z0,z1,y0,y1] */
export const regLoc = (key: string, use: LocDef['use'], o: number, box: number[]) => { LOCS[key] = {use, o, box}; };

// ---------- ключи трека ----------
// [t, x, z, yaw, act, face?]; yaw: число | 'id' (смотреть на персонажа) | 'cam'; act: 'idle'|'talk'|имя клипа|'name@rate'
export type Key = [number, number, number, (number | string)?, string?, (string | Record<string, any>)?, Record<string, any>?];
export type Look = {k: 'cu' | 'mcu' | 'full' | 'two' | 'ots' | 'at' | 'low' | 'top'; who?: string; b?: string; side?: number; d?: number; fov?: number; h?: number; az?: number;
	p?: number[]; l?: number[]; roll?: number; follow?: boolean};
export type ShotSpec = {a: number; c: Look; in?: Shot['in']; amp?: number};
export type Txt = {a: number; b?: number; s: string; x?: number; y?: number; size?: number; rot?: number; over?: string; dy?: number; color?: string; kind?: 'chalk' | 'text'; speed?: number};
export type Ctx = {st: Stage; L: any; T: number; ch: Record<string, Char>; pos: (id: string) => number[] | null; u: number};
export type Scene = {
	a: number; b: number; loc: LocKey; light: string; focus?: number[]; lightO?: Record<string, any>;
	tr: Record<string, Key[]>; shots: ShotSpec[]; txt?: Txt[]; box?: number[];
	/** реквизит и эффекты сцены (вызывается после персонажей, до камеры не нужен) */
	extra?: (c: Ctx) => void; scale?: Record<string, number>; rain?: 'fall' | 'frozen'; rainK?: number;
};

const norm = (a: number) => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
const WALK = 1.45, JOG = 3.0;
const CLIPS_LOOP = new Set(['Idle_Loop', 'Idle_Talking_Loop', 'Walk_Loop', 'Jog_Fwd_Loop', 'Sprint_Loop', 'Sitting_Idle_Loop', 'Sitting_Talking_Loop', 'Crouch_Idle_Loop', 'Push_Loop', 'Dance_Loop', 'Idle_FoldArms_Loop', 'Idle_TalkingPhone_Loop', 'Driving_Loop', 'Walk_Carry_Loop', 'Walk_Formal_Loop', 'Idle_No_Loop', 'TreeChopping_Loop']);

type Seg = {a: number; b: number; k0: Key; k1: Key | null; i: number};
function segs(keys: Key[]): Seg[] { return keys.map((k0, i) => ({a: k0[0], b: i + 1 < keys.length ? keys[i + 1][0] : k0[0] + 9999, k0, k1: keys[i + 1] ?? null, i})); }

/** позиция персонажа в момент T (локальные координаты сцены) */
export function posAt(keys: Key[] | undefined, T: number): number[] | null {
	if (!keys || !keys.length || T < keys[0][0]) return null;
	const S = segs(keys); const s = S.find((q) => T >= q.a && T < q.b) ?? S[S.length - 1];
	if (!s.k1) return [s.k0[1], s.k0[2]];
	const k = clamp((T - s.a) / (s.b - s.a)); return [lerp(s.k0[1], s.k1[1], k), lerp(s.k0[2], s.k1[2], k)];
}

function faceOf(f: any, T: number, talking: boolean, id: string): any {
	const base = typeof f === 'string' ? (FACES[f] ?? {}) : (f ?? {});
	const o: any = {...base, blink: blinkAt(T, id.length * 1.7, 3.1)};
	if (talking && !base.mouth) { o.mouth = 'flat'; }
	if (talking) o.talk = (o.talk ?? 0) + talk(T + id.length) * 0.55;
	return o;
}

/** описание персонажа в момент T внутри сегмента s */
function descOf(st: Stage, id: string, S: Seg[], s: Seg, T: number, all: Record<string, Key[]>, sc: Scene, o: number): Desc {
	const k0 = s.k0, k1 = s.k1; const lib = st.chars[id].lib;
	const dx = k1 ? k1[1] - k0[1] : 0, dz = k1 ? k1[2] - k0[2] : 0, dist = Math.hypot(dx, dz), dur = k1 ? s.b - s.a : 1;
	const sz = sc.scale?.[id] ?? 1;
	const moving = dist > 0.08 && k1; const u = clamp((T - s.a) / dur);
	const x = moving ? k0[1] + dx * u : k0[1], z = moving ? k0[2] + dz * u : k0[2];
	const actFull = k0[4] ?? 'idle'; const [act, rateS] = actFull.split('@'); const rate = rateS ? parseFloat(rateS) : 1;
	const fx = (k0[6] ?? {}) as any;
	// поворот
	let yaw = 0; const yv = k0[3];
	const target = (tid: string, p: number[]) => { const q = posAt(all[tid], T) ?? [0, 0]; return Math.atan2(q[0] - p[0], q[1] - p[1]); };
	if (moving) yaw = Math.atan2(dx, dz);
	else if (typeof yv === 'number') yaw = yv;
	else if (typeof yv === 'string' && all[yv]) yaw = target(yv, [x, z]);
	else yaw = 0;
	let y = fx.y ?? 0;
	if (moving && k1 && typeof (k1[6] as any)?.y === 'number') y = lerp(y, (k1[6] as any).y, clamp((T - s.a) / dur));   // лестница/подъём: y плавно к следующему ключу
	if (moving) {
		const v = dist / dur; const jog = v > 2.4; const clip = /^(Swim_Fwd|Crouch_Fwd|Zombie_Walk|Walk_Carry|Walk_Formal)/.test(act) ? act : v > 4.5 ? 'Sprint_Loop' : jog ? 'Jog_Fwd_Loop' : act === 'carry' ? 'Walk_Carry_Loop' : act === 'formal' ? 'Walk_Formal_Loop' : 'Walk_Loop';
		const sp = jog ? JOG : WALK; const traveled = dist * u;
		return {p: [o + x, y, z], o: {clip: lib === 'ual2' && clip === 'Walk_Loop' ? 'Walk_Loop' : clip, ct: traveled / sp + (k0[0] * 0.37), yaw, s: sz, face: faceOf(k0[5] ?? fx.face, T, false, id), ...(fx.pre ? {pre: fx.pre} : {})}};
	}
	let clip: string, ct = T * rate;
	if (act === 'idle') clip = lib === 'ual2' ? 'Idle_FoldArms_Loop' : 'Idle_Loop';
	else if (act === 'talk') clip = lib === 'ual2' ? 'Idle_FoldArms_Loop' : 'Idle_Talking_Loop';
	else clip = act;
	const dd = st.chars[id].dur(clip);
	if (clip === 'Sitting_Idle_Loop' || clip === 'Idle_Loop') ct = T * rate + id.length;
	if (!CLIPS_LOOP.has(clip) && !fx.once) ct = (((T - s.a) * rate) % dd + dd) % dd;   // однократные клипы крутим по кругу (нет ловушки T-позы)
	else if (fx.once) ct = clamp((T - s.a) * rate, 0, dd - 0.02);
	if (typeof fx.freeze === 'number') ct = fx.freeze;   // застывшая поза: клип остановлен на этой секунде
	return {p: [o + x, y, z], o: {clip, ct, yaw, s: sz, face: faceOf(k0[5] ?? fx.face, T, act === 'talk', id), ...(fx.pre ? {pre: fx.pre} : {})}};
}

export function placeChars(st: Stage, sc: Scene, T: number, o: number) {
	for (const id of Object.keys(sc.tr)) {
		const keys = sc.tr[id]; if (!keys.length || T < keys[0][0] - 1e-6 || !st.chars[id]) continue;
		const S = segs(keys); let i = S.findIndex((q) => T >= q.a && T < q.b); if (i < 0) i = S.length - 1;
		const list: Piece[] = [];
		if (i > 0 && !(S[i].k0[6] as any)?.cut) list.push({until: S[i].a, f: (t) => descOf(st, id, S, S[i - 1], t, sc.tr, sc, o)});
		list.push({until: 1e9, f: (t) => descOf(st, id, S, S[i], t, sc.tr, sc, o)});
		putChain(st, id, T, list, 0.3);
	}
}

// ---------- камера ----------
function wpos(st: Stage, id: string) { const c = st.chars[id]; return c.root.position.clone(); }
const clampBox = (p: number[], box: number[], o: number) => [clamp(p[0], o + box[0], o + box[1]), clamp(p[1], box[4], box[5]), clamp(p[2], box[2], box[3])];

function lookAt(st: Stage, sc: Scene, T: number, c: Look, o: number, t: number, d: number, amp = 1) {
	const L = LOCS[sc.loc]; const box = sc.box ?? L.box;
	const who = c.who ? st.chars[c.who] : null;
	const hp = who ? who.headPos() : V(0, 1.5, 0);
	const base = (id: string) => { const q = st.chars[id].root; return q.rotation.y; };
	let p: number[], l: number[], fov = c.fov ?? 34;
	if (c.k === 'at') { p = [o + c.p![0], c.p![1], c.p![2]]; l = [o + c.l![0], c.l![1], c.l![2]]; }
	else if (c.k === 'two' && c.b && c.who) {
		const A = st.chars[c.who].root.position, B = st.chars[c.b].root.position; const mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2, sep = Math.hypot(A.x - B.x, A.z - B.z);
		const ang = Math.atan2(B.x - A.x, B.z - A.z) + PI / 2 * (c.side ?? 1) + (c.az ?? 0); const dist = Math.max(c.d ?? 4.2, sep * 1.9);
		p = [mx + Math.sin(ang) * dist, c.h ?? 1.5, mz + Math.cos(ang) * dist]; l = [mx, 1.1, mz]; fov = c.fov ?? 38;
	} else if (c.k === 'ots' && c.b && c.who) {
		const A = st.chars[c.who].headPos(), B = st.chars[c.b].headPos(); const dx = B.x - A.x, dz = B.z - A.z, n = Math.hypot(dx, dz) || 1; const sx = -dz / n, sz = dx / n;
		p = [A.x - dx / n * 0.9 + sx * 0.35 * (c.side ?? 1), A.y + 0.12, A.z - dz / n * 0.9 + sz * 0.35 * (c.side ?? 1)]; l = [B.x, B.y - 0.05, B.z]; fov = c.fov ?? 34;
	} else if (c.k === 'top' && who) { p = [hp.x + (c.d ?? 2), hp.y + (c.h ?? 6), hp.z + (c.d ?? 2)]; l = [hp.x, 0.4, hp.z]; fov = c.fov ?? 38; }
	else {
		const dist = c.d ?? (c.k === 'cu' ? 2.3 : c.k === 'mcu' ? 3.3 : c.k === 'low' ? 3.4 : 5.6);
		const dfov = c.fov ?? (c.k === 'cu' ? 30 : c.k === 'mcu' ? 33 : c.k === 'low' ? 42 : 36);
		const yawW = c.az !== undefined && c.k !== 'cu' ? 0 : base(c.who!);
		const ang = (c.az !== undefined ? c.az : yawW) + (c.side ?? 0) * PI / 180 + (c.az !== undefined ? 0 : 0);
		const hh = c.k === 'cu' ? hp.y : c.k === 'mcu' ? hp.y - 0.15 : c.k === 'low' ? 0.35 : 1.5;
		const lookY = c.k === 'cu' ? hp.y - 0.02 : c.k === 'mcu' ? hp.y - 0.35 : c.k === 'low' ? hp.y - 0.25 : 1.0;
		p = [hp.x + Math.sin(ang) * dist, (c.h ?? 0) + hh, hp.z + Math.cos(ang) * dist]; l = [hp.x, lookY, hp.z]; fov = dfov;
	}
	p = clampBox(p, box, o);
	// не ближе 1.1 м к любому персонажу
	for (const id of Object.keys(sc.tr)) { const r = st.chars[id]?.root; if (!r || !r.visible) continue; const q = r.position; const dx = p[0] - q.x, dz = p[2] - q.z; const hd = Math.hypot(dx, dz); const minD = c.k === 'cu' && id === c.who ? 1.5 : id === c.who ? 1.5 : 0.7;
		if (hd < minD && hd > 1e-4 && p[1] < 2.0) { p[0] = q.x + dx / hd * minD; p[2] = q.z + dz / hd * minD; } }
	p = clampBox(p, box, o);
	cam(st, p, l, fov, c.roll ?? 0, 0, T);
	if (c.k === 'cu' && who) keepHead(st, who, 0.07, 0.12);
	return {p, l, fov};
}

// ---------- текст ----------
function drawTxt(st: Stage, T: number, list: Txt[] = []) {
	for (const x of list) {
		const dur = x.b ? x.b - x.a : 3; if (T < x.a || T > x.a + dur + 0.2) continue;
		const prog = eOut(clamp((T - x.a) / (x.speed ?? 0.45)));
		const fade = x.b ? clamp((x.a + dur - T) / 0.25) : 1; if (fade <= 0) continue;
		let px = x.x ?? 960, py = x.y ?? 200;
		if (x.over && st.chars[x.over]?.root.visible) { const hp = st.chars[x.over].headPos(); const q = st.ov.P(V(hp.x, hp.y + 0.35 + (x.dy ?? 0) / 100, hp.z)); px = q[0]; py = q[1]; }
		const size = x.size ?? 120; const half = size * 0.3 * (x.s.length * 0.55 + 0.4);
		px = clamp(px, 120 + half, 1800 - half); py = clamp(py, size * 0.9, 1010 - size * 0.4);
		if (x.kind === 'text') st.ov.text(x.s, px, py, size, {stroke: '#17132a', sw: size * 0.13, color: x.color ?? '#f4efe4', prog});
		else st.ov.chalkText(x.s, px, py, size, prog, {rot: x.rot ?? -0.04, color: x.color});
	}
}

/** собрать шоты из списка сцен */
export function buildShots(scenes: Scene[]): Shot[] {
	const out: Shot[] = [];
	for (const sc of scenes) {
		sc.shots.forEach((sp, i) => {
			const end = i + 1 < sc.shots.length ? sc.shots[i + 1].a : sc.b;
			out.push({a: sp.a, in: sp.in, f: ({st, t, d, u, T}) => {
				const L = LOCS[sc.loc]; const loc = L.use(st, T);
				st.lightShot(sc.light as any, {focus: sc.focus ? V(L.o + sc.focus[0], sc.focus[1], sc.focus[2]) : V(L.o, 1, 0), ...(sc.lightO ?? {})});
				hideHeld(); placeChars(st, sc, T, L.o);
				if (sc.extra) sc.extra({st, L: loc, T, ch: st.chars as any, pos: (id) => { const q = posAt(sc.tr[id], T); return q ? [L.o + q[0], q[1]] : null; }, u});
				lookAt(st, sc, T, sp.c, L.o, t, d);
				if (sc.rain) rain(st, T, sc.rain, [st.cam.position.x, st.cam.position.y, st.cam.position.z], sc.rainK ?? 1);
				drawTxt(st, T, sc.txt);
			}});
			void end;
		});
	}
	return out;
}
export const amps = (scenes: Scene[]) => { const r: Record<number, number> = {}; for (const sc of scenes) for (const s of sc.shots) if (s.amp !== undefined) r[s.a] = s.amp; return r; };
export {driftWrap, qaWrap};
export type {THREE as _T};
