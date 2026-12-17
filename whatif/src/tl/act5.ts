// Акт 5 (44.6–60.2): папа ведёт жёлтый домовоз, колонна, твой дом на грузовике (брат в окне, твоя комната пуста),
// а ты выходишь из заправки с хот-догами и слашем — и вся улица сворачивает налево на шоссе.
import * as THREE from 'three';
import type {Shot} from './common';
import {put, pr, PI, P2} from './common';
import {cam, driftWrap} from './drift';
import {qaWrap} from './qa';
import {V, eOut, eIO, eIn, clamp, lerp, back} from '../engine/core';
import {FACES} from '../engine/face';
import type {Stage} from '../engine/stage';
import type {Char} from '../engine/char';
import {keepHead} from '../kit/frame';
import {useStreet, streetParts, placeConvoy, roadPath, SHOP_DOOR, TRUCK_V, HWY_Z} from '../film/sets/street';
import {ct} from './act2';

const blink = (T: number, s = 0, per = 2.7) => { const p = (((T + s * 0.71) % per) + per) % per; return p < 0.13 ? Math.sin((p / 0.13) * PI) : 0; };
const SX = 9000;
/** путь головы колонны: к 57.5 с голова входит в поворот на шоссе */
export const sHead = (T: number) => 262 + TRUCK_V * (T - 57.5);
const W = (p: THREE.Vector3) => [p.x, p.y, p.z];

export function street(st: Stage, T: number) {
	const L = useStreet(st, T); const P = streetParts(L);
	placeConvoy(L, sHead(T), T);
	P.dogs.forEach((d) => (d.visible = false)); P.slush.visible = false;
	return {L, P};
}
/** папа в кабине грузовика i: сидит, левая рука машет из окна */
export function dad(st: Stage, L: any, i: number, T: number, wave: number) {
	const P = streetParts(L); const t = P.convoy[i].t; t.g.updateMatrixWorld(true);
	const seat = t.g.localToWorld(t.cab.clone()); const yaw = t.g.rotation.y;
	const wh = t.g.localToWorld(t.wheel.clone());
	const c = put(st, 'dad', [seat.x, seat.y - 0.55, seat.z], {clip: 'Driving_Loop', ct: T, yaw, face: {mouth: 'grin', eye: 'happy', blink: blink(T, 2), brow: 0.3, talk: wave > 0.5 ? 0.4 * Math.abs(Math.sin(T * 9)) : 0}, turn: [0, 0.5 * wave],
		pre: (ch: Char) => {
			const q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw);
			const sh = ch.bones.upperarm_r.getWorldPosition(new THREE.Vector3()); const d = wh.clone().sub(sh).normalize();
			ch.arm('R', d.clone().add(V(0, -0.3, 0)).normalize(), d); ch.hand('R', 'grip');
			if (wave > 0) { const sw = Math.sin(T * 10) * 0.35; ch.arm('L', V(1, 0.5, 0.2).applyQuaternion(q).normalize(), V(0.4 + sw, 1, 0.1).applyQuaternion(q).normalize(), wave); ch.hand('L', 'open'); }
		}});
	const pel = c.bones.pelvis.getWorldPosition(new THREE.Vector3()); c.root.position.y += seat.y + 0.12 - pel.y; c.sync(1);
	return c;
}
/** герой выходит из магазина: идёт, в правой руке два хот-дога, в левой слаш */
export function hero(st: Stage, L: any, T: number, o: {walk?: number; face?: any; turn?: number[]; drop?: number; sip?: number} = {}) {
	const P = streetParts(L);
	const w = o.walk ?? 0; const x = SHOP_DOOR.x - 0.4 - w * 3.6;
	const c = put(st, 'you2', L.w(x, 0, SHOP_DOOR.z + 0.3), {clip: w > 0 && w < 1 ? 'Walk_Loop' : 'Idle_Loop', ct: T * (w > 0 && w < 1 ? 1 : 0.6), yaw: -PI / 2 + (o.turn ? 0.0 : 0), face: o.face ?? {mouth: 'smile', eye: 'happy', blink: blink(T, 1)}, turn: o.turn,
		pre: (ch: Char) => {
			const q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -PI / 2);
			ch.arm('R', V(-0.25, -0.55, 0.8).applyQuaternion(q).normalize(), V(-0.15, 0.25, 1).applyQuaternion(q).normalize()); ch.hand('R', 'grip');
			const sp = o.sip ?? 0;
			ch.arm('L', V(0.25, lerp(-0.55, 0.1, sp), 0.8).applyQuaternion(q).normalize(), V(lerp(0.15, -0.5, sp), lerp(0.25, 1.0, sp), lerp(1, 0.4, sp)).applyQuaternion(q).normalize()); ch.hand('L', 'grip');
		}});
	const hr = c.handPos('R'), hl = c.handPos('L');
	const dr = o.drop ?? 0;
	P.dogs.forEach((d, i) => {
		d.visible = true; d.rotation.set(0, -PI / 2 + 0.2, 0.15);
		const fall = i === 0 ? dr : 0;
		const ft = fall * 0.75; d.position.set(hr.x - ft * 0.6, Math.max(0.03, hr.y + 0.03 + i * 0.07 - 4.9 * ft * ft), hr.z + 0.02); d.rotation.z += fall * 6;
		d.scale.setScalar(1.15); d.position.sub(L.g.position);
	});
	P.slush.visible = true; P.slush.position.set(hl.x, hl.y - 0.05, hl.z).sub(L.g.position); P.slush.scale.setScalar(1.15);
	return c;
}

const S_DAD = ct(44.68), S_MOVE = ct(46.66), S_YOURS = ct(48.62), S_SUP = ct(50.70), S_INSTEAD = ct(52.42), S_SLUSH = ct(55.40), S_WHEN = ct(57.08), S_LEFT = ct(58.74);
const shots: Shot[] = [
	// 44.61 — папа за рулём жёлтого домовоза, машет из окна
	{a: S_DAD, in: 'whipL', f: ({st, t, u, T}) => {
		st.lightShot('break_close', {focus: V(SX, 2, 60), az: -50});
		const {L, P} = street(st, T); const c = dad(st, L, 0, T, eOut(pr(t, 0.3, 0.3)));
		const p = c.headPos(); const yaw = P.convoy[0].t.g.rotation.y;
		const off = V(2.6, 0.1, 1.6).applyAxisAngle(V(0, 1, 0), yaw);
		cam(st, [p.x + off.x, p.y + off.y - 0.1, p.z + off.z - u * 0.6], [p.x, p.y - 0.1, p.z], 38, 0, 0.006, T);
		keepHead(st, c, 0.07);
	}},
	// 46.59 — колонна домовозов катит по улице (общий с тротуара)
	{a: S_MOVE, f: ({st, t, T}) => {
		st.lightShot('overcast_break', {focus: V(SX, 2, 80), az: -60});
		const {L, P} = street(st, T); dad(st, L, 0, T, 0);
		const h = P.convoy[3].t.g.position;
		cam(st, L.w(10.5, 1.7, h.z + 30 - t * 2), L.w(-2, 3.5, h.z - 6), 44, 0, 0, T);
		put(st, 'townf', L.w(8.4, 0, h.z + 22), {clip: 'Idle_Loop', ct: T, yaw: -PI / 2 - 0.3, face: {mouth: 'smile', blink: blink(T, 2)},
			pre: (c) => { c.arm('L', V(0.2, 1, 0.1).normalize(), V(0.1, 1, 0.3).normalize()); c.hand('L', 'open'); }});
	}},
	// 48.55 — твой дом на грузовике: брат в окне второго этажа ест хлопья
	{a: S_YOURS, in: 'whipR', f: ({st, t, T}) => {
		st.lightShot('break_close', {focus: V(SX, 6, 70), az: -40});
		const {L, P} = street(st, T); const h = P.myHouse; h.g.updateMatrixWorld(true);
		const fy = 0.5 + 2.8 + 0.06;
		const bp = h.g.localToWorld(V(8.4 * 0.28, fy, 7.2 / 2 - 0.75)); const yaw = P.myTruck.g.rotation.y + PI / 2;
		const spoon = Math.max(0, Math.sin(T * 4)) * 0.55;
		const b = put(st, 'bro', W(bp), {clip: 'Idle_Loop', ct: T, yaw, s: 0.92, face: {mouth: spoon > 0.6 ? 'o' : 'smile', eye: 'happy', blink: blink(T, 2), talk: 0.2 * spoon},
			pre: (c) => { const q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw); c.arm('L', V(0.15, -0.4, 0.9).applyQuaternion(q).normalize(), V(-0.4, 0.2, 0.9).applyQuaternion(q).normalize()); c.hand('L', 'grip');
				c.arm('R', V(-0.2, -0.2 + spoon * 0.4, 0.9).applyQuaternion(q).normalize(), V(0.3, 0.3 + spoon * 0.8, 0.5).applyQuaternion(q).normalize()); c.hand('R', 'grip'); }});
		const hp = b.headPos(); const o = V(3.4, 0.1, 0.6).applyAxisAngle(V(0, 1, 0), yaw - PI / 2 + PI / 2);
		const dir = V(1, 0, 0).applyAxisAngle(V(0, 1, 0), yaw - PI / 2);
		cam(st, [hp.x + dir.x * 3.6 + o.z * 0 - t * 0.1, hp.y + 0.05, hp.z + dir.z * 3.6 + 0.9], [hp.x, hp.y - 0.15, hp.z], 40, 0, 0.004, T);
		keepHead(st, b, 0.08);
	}},
	// 50.63 — наезд в соседнее окно: твоя комната пуста — кровать, розовые кроссовки, плакат RUN
	{a: S_SUP, f: ({st, t, u, T}) => {
		st.lightShot('break_close', {focus: V(SX, 6, 70), az: -40});
		const {P} = street(st, T); const h = P.myHouse; h.g.updateMatrixWorld(true);
		const fy = 0.5 + 2.8 + 0.06;
		const w = h.g.localToWorld(V(-8.4 * 0.28, fy + 1.4, 7.2 / 2));
		const inn = h.g.localToWorld(V(-8.4 * 0.28, fy + 0.7, -1.2));
		const out = h.g.localToWorld(V(-8.4 * 0.28, fy + 1.6, 7.2 / 2 + 4.5));
		const k = eIO(u);
		cam(st, [lerp(out.x, w.x, k * 0.95), lerp(out.y, w.y, k), lerp(out.z, w.z, k * 0.95)], W(inn), lerp(42, 50, k), 0, 0.004, T);
		void t;
	}},
	// 52.35 — дверь мини-маркета: герой выходит с двумя хот-догами и слашем, довольный
	{a: S_INSTEAD, in: 'whipL', f: ({st, t, T}) => {
		st.lightShot('overcast_break', {focus: V(SX + SHOP_DOOR.x, 1, SHOP_DOOR.z), az: -120});
		const {L} = street(st, T);
		const walk = clamp(t / 2.6);
		const c = hero(st, L, T, {walk, face: {mouth: 'smile', eye: 'happy', blink: blink(T, 1)}});
		const p = c.headPos();
		cam(st, [p.x - 3.8, 1.5, p.z - 1.4 + t * 0.15], [p.x + 0.2, 1.25, p.z], 40, 0, 0, T);
		keepHead(st, c, 0.08);
	}},
	// 55.33 — крупно: синий слаш, хлюп трубочкой
	{a: S_SLUSH, f: ({st, t, T}) => {
		st.lightShot('break_close', {focus: V(SX + SHOP_DOOR.x, 1, SHOP_DOOR.z), az: -120});
		const {L, P} = street(st, T);
		const sip = eOut(pr(t, 0.15, 0.4));
		const c = hero(st, L, T, {walk: 1, sip, face: {mouth: sip > 0.8 ? 'pout' : 'smile', eye: sip > 0.8 ? 'happy' : 'dot', blink: 0, blush: 0.3 * sip}});
		const s = P.slush.position.clone().add(L.g.position); const hp = c.headPos();
		const m = s.clone().lerp(hp, 0.5);
		cam(st, [m.x - 1.2, m.y + 0.05, m.z - 0.35], [m.x, m.y, m.z], 34, 0, 0, T);
	}},
	// 57.01 — общий из-за плеча: вся улица на грузовиках сворачивает налево на шоссе
	{a: S_WHEN, in: 'whipR', f: ({st, t, T}) => {
		st.lightShot('overcast_break', {focus: V(SX + 10, 2, 180), az: -120});
		const {L} = street(st, T);
		const c = hero(st, L, T, {walk: 1, face: {mouth: 'flat', eye: 'dot', blink: blink(T, 3)}, turn: [0, 0.4 * eOut(pr(t, 0.6, 0.5))]});
		const p = c.headPos();
		cam(st, [p.x + 2.4, p.y + 0.15, p.z - 1.5], L.w(2, 2.5, HWY_Z - 10), 46, 0, 0, T);
		void P2;
	}},
	// 58.67 — лицо героя: челюсть отвисает, хот-дог падает
	{a: S_LEFT, in: 'zoom', f: ({st, t, T}) => {
		st.lightShot('break_close', {focus: V(SX + SHOP_DOOR.x - 4, 1, SHOP_DOOR.z), az: -100});
		const {L} = street(st, T);
		const k = eOut(pr(t, 0.15, 0.25));
		const c = hero(st, L, T, {walk: 1, drop: clamp((t - 0.35) / 0.9), turn: [0, 0.5],
			face: k > 0.5 ? {...FACES.jawdrop, blink: 0, wobT: T} : {mouth: 'flat', eye: 'dot', blink: 0}});
		const p = c.headPos();
		cam(st, [p.x - 1.4, p.y - 0.1, p.z + 1.0], [p.x, p.y - 0.25, p.z], 38, 0, t > 0.15 ? 0.02 * Math.exp(-(t - 0.15) * 6) : 0, T);
		keepHead(st, c, 0.07);
	}},
];
void eIn; void back; void roadPath;
export const act5: Shot[] = shots.map(driftWrap({})).map(qaWrap);
