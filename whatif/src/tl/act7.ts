// Акт 7 (81.7–101.9): День 1 — парк. Тебе 16, 190 фунтов; бабушка с таксой обгоняет; холм, ржавая дверь с бегущим человечком.
import * as THREE from 'three';
import type {Shot} from './common';
import {put, pr, PI, P2, stext, bracket} from './common';
import {cam, driftWrap} from './drift';
import {qaWrap} from './qa';
import {V, eOut, eIO, clamp, lerp, back} from '../engine/core';
import {FACES} from '../engine/face';
import type {Stage} from '../engine/stage';
import {keepHead} from '../kit/frame';
import {makeDog, Dog} from '../film/props';
import {useTown, townParts, PARK, PARK_R, parkPt, hillY, DOOR} from '../film/sets/town';
import {daySign} from './daysign';
import {ct} from './act2';
import {blink, W, tally, fwd, rgt} from './beans';

// ---------- такса: одна на сцену, живёт в группе локации ----------
export function dogOf(st: Stage, key: string, o: Parameters<typeof makeDog>[0]): Dog {
	const s = st as any; s.__dogs ??= {}; if (!s.__dogs[key]) { const d = makeDog(o); st.scene.add(d.g); s.__dogs[key] = d; const r0 = st.reset.bind(st); st.reset = () => { r0(); d.g.visible = false; }; }
	return s.__dogs[key];
}
export const kevin = (st: Stage) => dogOf(st, 'kevin', {col: '#9a5a2e', dark: '#5a3018', muzzle: '#c8b8a8', s: 1.15});
/** поставить собаку: мир, курс, фаза шага */
export function placeDog(d: Dog, p: THREE.Vector3 | number[], yaw: number, ph: number, o: Parameters<Dog['update']>[1] = {}) {
	d.g.visible = true; if (Array.isArray(p)) d.g.position.set(p[0], p[1], p[2]); else d.g.position.copy(p); d.g.rotation.set(0, yaw, 0); d.update(ph, o);
}
// ---------- парк: кольцо R, ход против часовой ----------
const GA0 = 1.3;                                  // угол бабушки в начале акта
const gA = (T: number) => GA0 + (T - 81.7) * 1.25 / PARK_R;          // бабушка 1.25 м/с
const yA = (T: number) => GA0 - 0.9 + (T - 81.7) * 1.55 / PARK_R - Math.max(0, T - 91.5) * 0.9 / PARK_R;   // ты 1.55 м/с, потом выдыхаешься
const tangent = (a: number) => Math.atan2(-Math.sin(a), Math.cos(a)) + 0;   // направление движения при росте угла
function walker(st: Stage, L: any, id: 'granny' | 'you2', a: number, lane: number, T: number, o: {clip?: string; face?: any; ctK?: number; turn?: number[]} = {}) {
	const p = parkPt(a); const o2 = V(Math.cos(a), 0, Math.sin(a)).multiplyScalar(lane);
	const yaw = Math.atan2(-Math.sin(a), Math.cos(a));
	return put(st, id, L.w(p.x + o2.x, 0, p.z + o2.z), {clip: o.clip ?? (id === 'granny' ? 'Walk_Loop' : 'Jog_Fwd_Loop'), ct: T * (o.ctK ?? 1), yaw, s: id === 'granny' ? 0.94 : 1, face: o.face, turn: o.turn});
}
function granny(st: Stage, L: any, T: number, a = gA(T), face: any = {mouth: 'smile', eye: 'happy', blink: blink(T, 4)}) {
	const g = walker(st, L, 'granny', a, -0.5, T, {face, ctK: 0.95});
	const yaw = g.root.rotation.y; const hp = g.handPos('L');
	const dp = g.root.position.clone().add(fwd(yaw).multiplyScalar(1.3)).add(rgt(yaw).multiplyScalar(0.35)); dp.y = 0;
	placeDog(kevin(st), dp, yaw, T * 2.2, {wag: 0.6});
	void hp; return g;
}
const puff = (T: number) => ({mouth: 'open' as const, eye: 'half' as const, sweat: 2, talk: 0.5 * Math.abs(Math.sin(T * 6)), brow: 0.5});

const S = {d1: ct(81.70), age: ct(82.80), lady: ct(85.56), nerves: ct(88.46), three: ct(90.36), four: ct(92.20), hill: ct(94.12), door: ct(95.32), paint: ct(98.60), behind: ct(100.92)};
const shots: Shot[] = [
	// 81.7 — ДЕНЬ 1: табличка на фонаре у кольцевой дорожки, ты трусишь мимо
	{a: S.d1, in: 'whipR', f: ({st, t, T}) => {
		st.lightShot('sunset_side_long', {expo: 1.15, focus: V(12000 + PARK.x, 1, PARK.z), az: 70});
		const L = useTown(st, T);
		const a0 = yA(T) - 0.25; const c = walker(st, L, 'you2', a0 + t * 0.05, 0.3, T, {face: puff(T)});
		const sp = parkPt(GA0 - 0.5); const ds = L.w(sp.x + Math.cos(GA0 - 0.5) * 2.2, 1.9, sp.z + Math.sin(GA0 - 0.5) * 2.2);
		const cp = L.w(sp.x + Math.cos(GA0 - 0.5) * 6.2, 1.8, sp.z + Math.sin(GA0 - 0.5) * 6.2 + 1.5);
		daySign(st, 'DAY 1', ds, Math.atan2(cp[0] - ds[0], cp[2] - ds[2]), 0.9, {prog: eOut(pr(t, 0.05, 0.4)), ground: 0});
		cam(st, cp, [ds[0], 1.6, ds[2]], 42, 0, 0, T); void c;
	}},
	// 82.8 — тебе 16, весишь 190 фунтов: проводка сбоку, мел у головы
	{a: S.age, f: ({st, t, T}) => {
		st.lightShot('sunset_side_long', {expo: 1.15, focus: V(12000 + PARK.x, 1, PARK.z), az: 60});
		const L = useTown(st, T);
		const c = walker(st, L, 'you2', yA(T), 0.3, T, {face: puff(T)});
		const yaw = c.root.rotation.y; const hp = c.headPos(); const r = rgt(yaw), f = fwd(yaw);
		cam(st, [hp.x - r.x * 3.6 + f.x * 0.9, hp.y - 0.35, hp.z - r.z * 3.6 + f.z * 0.9], [hp.x, hp.y - 0.45, hp.z], 40, 0, 0.004, T);
		keepHead(st, c, 0.1);
		const q = P2(st, [hp.x, hp.y + 0.1, hp.z]);
		stext(st, '16', q[0] + 230, q[1] - 40, 150 * back(pr(t, 0.05, 0.2)), {color: '#fffdf5', rot: -0.05});
		const k = back(pr(t, 1.3, 0.2)); if (k > 0) { stext(st, '190 LB', q[0] + 270, q[1] + 140, 110 * k, {color: '#ffe08a'}); st.ov.chalk([[q[0] + 160, q[1] + 210], [q[0] + 160, q[1] + 300]], clamp((t - 1.4) * 3), {w: 9}); st.ov.chalk([[q[0] + 135, q[1] + 270], [q[0] + 160, q[1] + 305], [q[0] + 185, q[1] + 270]], clamp((t - 1.6) * 3), {w: 9}); }
	}},
	// 85.6 — бабушка с таксой: низко, на уровне собаки
	{a: S.lady, in: 'whipL', f: ({st, t, T}) => {
		st.lightShot('sunset_side_long', {expo: 1.15, focus: V(12000 + PARK.x, 0.5, PARK.z), az: 40});
		const L = useTown(st, T);
		const g = granny(st, L, T);
		const yaw = g.root.rotation.y; const p = g.root.position; const f = fwd(yaw), r = rgt(yaw);
		const d = kevin(st).g.position;
		cam(st, [d.x + f.x * 2.6 - r.x * 1.2, 0.45, d.z + f.z * 2.6 - r.z * 1.2], [lerp(d.x, p.x, 0.45), lerp(0.3, 1.3, 0.35 + t * 0.06), lerp(d.z, p.z, 0.45)], 46, 0, 0, T);
		void t;
	}},
	// 88.5 — действует на нервы: она легко обгоняет тебя, ты злишься
	{a: S.nerves, f: ({st, t, T}) => {
		st.lightShot('sunset_side_long', {expo: 1.15, focus: V(12000 + PARK.x, 1, PARK.z), az: 50});
		const L = useTown(st, T);
		const a = yA(T) - 0.02; const c = walker(st, L, 'you2', a, 0.6, T, {face: {...puff(T), brow: -0.6, eye: 'angry', vein: 0.6}, turn: [0, -0.4]});
		const g = granny(st, L, T, a - 0.05 + t * 0.06);
		const hp = c.headPos(); const yaw = c.root.rotation.y; const f = fwd(yaw), r = rgt(yaw);
		cam(st, [hp.x + f.x * 3.2 - r.x * 1.6, hp.y - 0.2, hp.z + f.z * 3.2 - r.z * 1.6], [lerp(hp.x, g.headPos().x, 0.4), hp.y - 0.35, lerp(hp.z, g.headPos().z, 0.4)], 44, 0, 0, T);
		keepHead(st, c, 0.1);
		const q = P2(st, [hp.x, hp.y + 0.2, hp.z]); if (t > 0.6) st.ov.anger(q[0] + 70, q[1] - 70, 60);
	}},
	// 90.4 — ты обогнал её три раза: сверху над кольцом, счёт III у тебя
	{a: S.three, in: 'whipR', f: ({st, t, u, T}) => {
		st.lightShot('sunset_side_long', {expo: 1.15, focus: V(12000 + PARK.x, 1, PARK.z), az: 30});
		const L = useTown(st, T);
		const a = gA(T) + lerp(-0.12, 0.12, eIO(u));
		const c = walker(st, L, 'you2', a, 0.6, T, {face: puff(T)}); const g = granny(st, L, T);
		const m = c.root.position.clone().lerp(g.root.position, 0.5);
		cam(st, [m.x - 6, 9, m.z + 7], [m.x, 0.5, m.z], 42, 0, 0, T);
		const q = P2(st, W(c.headPos().add(V(0, 0.6, 0)))); tally(st, q[0] - 40, q[1] - 40, 3, eOut(pr(t, 0.2, 0.9)), 70);
	}},
	// 92.2 — она тебя — четыре: ты идёшь пешком, хрипишь; она проходит мимо, счёт IIII у неё
	{a: S.four, f: ({st, t, u, T}) => {
		st.lightShot('sunset_side_long', {expo: 1.15, focus: V(12000 + PARK.x, 1, PARK.z), az: -20});
		const L = useTown(st, T);
		const a = gA(T) + 0.1 - u * 0.02;
		const c = walker(st, L, 'you2', a, 0.6, T, {clip: 'Walk_Loop', ctK: 0.7, face: {...FACES.worried, mouth: 'open', sweat: 3, talk: 0.4 * Math.abs(Math.sin(T * 7))}});
		const g = granny(st, L, T, a + lerp(-0.1, 0.08, eIO(u)), {mouth: 'smile', eye: 'half', brow: -0.2, blink: blink(T, 2)});
		const m = c.root.position.clone().lerp(g.root.position, 0.5); const yaw = c.root.rotation.y; const r = rgt(yaw);
		cam(st, [m.x - r.x * 5.5, 1.5, m.z - r.z * 5.5], [m.x, 1.0, m.z], 44, 0, 0, T);
		const q = P2(st, W(g.headPos().add(V(0, 0.5, 0)))); tally(st, q[0] - 60, q[1] - 40, 4, eOut(pr(t, 0.3, 1.0)), 70, '#ffe08a');
	}},
	// 94.1 — подножие холма: общий, дорога уходит вверх, ты бредёшь вниз
	{a: S.hill, in: 'whipL', f: ({st, t, T}) => {
		st.lightShot('sunset_side_long', {expo: 1.15, focus: V(12000, 4, 80), az: 60});
		const L = useTown(st, T);
		const z = 30 - t * 0.8; const c = put(st, 'you2', L.w(-4.5, hillY(-4.5, z), z), {clip: 'Walk_Loop', ct: T * 0.8, yaw: PI, face: {mouth: 'open', eye: 'half', sweat: 2, blink: blink(T, 1)}});
		cam(st, L.w(-1, 1.6, 12), L.w(-3, 8, 70), 46, 0, 0, T); void c;
	}},
	// 95.3 — ржавая дверь торчит из травы
	{a: S.door, f: ({st, t, u, T}) => {
		st.lightShot('sunset_side_long', {expo: 1.15, focus: V(12000 + DOOR.x, 1, DOOR.z), az: 80});
		const L = useTown(st, T);
		const z = DOOR.z - 9 + eIO(u) * 5.5; const c = put(st, 'you2', L.w(DOOR.x + 0.5, 0, z), {clip: u < 0.92 ? 'Walk_Loop' : 'Idle_Loop', ct: T * 0.8, yaw: 0, face: {mouth: 'o', eye: 'wide', brow: 0.4, blink: blink(T, 2)}});
		const dy = hillY(DOOR.x, DOOR.z);
		cam(st, L.w(DOOR.x + 4.2, dy + 1.3, DOOR.z - 3.0), L.w(DOOR.x - 0.4, dy + 1.0, DOOR.z - 2.5), 44, 0, 0, T); void c; void t;
	}},
	// 98.6 — кто-то нарисовал на ней бегущего человечка (крупно, медленный наезд)
	{a: S.paint, in: 'zoom', f: ({st, t, u, T}) => {
		st.lightShot('sunset_front_warm', {focus: V(12000 + DOOR.x, 1, DOOR.z), az: -20});
		const L = useTown(st, T); const P = townParts(L); P.door.updateMatrixWorld(true);
		const c0 = P.door.localToWorld(V(0, 1.35, 0.4)); const cp = P.door.localToWorld(V(0.2, 1.4, lerp(3.4, 2.4, eIO(u))));
		cam(st, W(cp), W(c0), 40, 0, 0, T); void t;
	}},
	// 100.9 — за дверью: она со скрипом открывается внутрь темноты
	{a: S.behind, in: 'whipR', f: ({st, t, T}) => {
		st.lightShot('sunset_front_warm', {focus: V(12000 + DOOR.x, 1, DOOR.z), az: -40});
		const L = useTown(st, T); const P = townParts(L);
		P.doorLeaf.rotation.y = -1.6 * eOut(pr(t, 0.1, 0.7)); P.door.updateMatrixWorld(true);
		const hp0 = P.door.localToWorld(V(0.9, 0, 1.6));
		const c = put(st, 'you2', W(hp0), {clip: 'Idle_Loop', ct: 0.5, yaw: P.door.rotation.y + PI, face: {mouth: 'o', eye: 'wide', brow: 0.7, blink: 0},
			pre: (ch) => { const y = ch.root.rotation.y; const q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), y); ch.arm('L', V(0.3, -0.2, 0.9).applyQuaternion(q).normalize(), V(0.1, 0.1, 1).applyQuaternion(q).normalize()); ch.hand('L', 'grip'); }});
		const cp = P.door.localToWorld(V(2.0, 1.7, 3.6)); const lp = P.door.localToWorld(V(-0.2, 1.3, 0));
		cam(st, W(cp), W(lp), 44, 0, 0, T); void c;
	}},
];
void bracket; void tangent; void PARK_R;
export const act7: Shot[] = shots.map(driftWrap({})).map(qaWrap);
