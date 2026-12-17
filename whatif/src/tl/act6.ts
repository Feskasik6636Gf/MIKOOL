// Акт 6 (60.2–81.7): «Папа!» — погоня за своей спальней 40 секунд, грудь горит, ноги-пудинг, бордюр,
// брат машет из окна, ты ему показываешь палец (звёздочка-цензура), он ябедничает папе, грузовик сдаёт назад, решение.
import * as THREE from 'three';
import type {Shot} from './common';
import {put, pr, PI, P2, stext} from './common';
import {cam, driftWrap} from './drift';
import {qaWrap} from './qa';
import {V, eOut, eIO, clamp, lerp, back} from '../engine/core';
import {FACES} from '../engine/face';
import type {Stage} from '../engine/stage';
import type {Char} from '../engine/char';
import {keepHead} from '../kit/frame';
import {useStreet, streetParts, roadPath, SHOP_DOOR, HWY_Z, TRUCK_V} from '../film/sets/street';
import {sHead, dad} from './act5';
import {ct} from './act2';
import {blink, W, onRoad, flames, wobble, say, runCt, fwd, rgt} from './beans';

const sMy = (T: number) => sHead(T) - 48;
/** отставание героя от своего грузовика: растёт, пока он выдыхается */
const lagH = (T: number) => 9 + Math.max(0, T - 61.3) * 2.6 + Math.max(0, T - 64.5) * 2.2;
/** колонна: видны только первые три грузовика (остальные ушли вперёд, за кадр) */
function road(st: Stage, T: number, sOverride?: number, extra = 0) {
	const L = useStreet(st, T); const P = streetParts(L);
	P.convoy.forEach((c, i) => {
		const s = i === 2 && sOverride !== undefined ? sOverride : sHead(T) + extra - i * 24; const [x, z, yaw] = roadPath(Math.max(-400, s));
		c.t.g.position.set(x, 0, z); c.t.g.rotation.y = yaw; c.t.update(T, TRUCK_V); c.t.g.visible = i <= 2;
	});
	P.dogs.forEach((d) => (d.visible = false)); P.slush.visible = false;
	return {L, P};
}
/** брат в окне своей комнаты (f1R) дома на грузовике */
function bro(st: Stage, P: any, T: number, o: {wave?: number; shout?: number; spoon?: boolean} = {}) {
	const h = P.myHouse; h.g.updateMatrixWorld(true);
	const fy = 0.5 + 2.8 + 0.06;
	const bp = h.g.localToWorld(V(8.4 * 0.28, fy, 7.2 / 2 - 0.75)); const yaw = P.myTruck.g.rotation.y + PI / 2;
	const spoon = o.spoon === false ? 0 : Math.max(0, Math.sin(T * 4)) * 0.55; const wv = o.wave ?? 0, sh = o.shout ?? 0;
	return put(st, 'bro', W(bp), {clip: 'Idle_Loop', ct: T, yaw, s: 0.92, turn: [0, sh * 1.1, 0],
		face: sh > 0.3 ? {mouth: 'shout', eye: 'wide', brow: -0.4, talk: 0.5 * Math.abs(Math.sin(T * 11)), jaw: 0.6} : {mouth: wv > 0.3 ? 'grin' : spoon > 0.4 ? 'o' : 'smile', eye: 'happy', blink: blink(T, 2), talk: 0.2 * spoon},
		pre: (c) => { const q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw);
			c.arm('L', V(0.15, -0.4, 0.9).applyQuaternion(q).normalize(), V(-0.4, 0.2, 0.9).applyQuaternion(q).normalize()); c.hand('L', 'grip');
			if (wv > 0) { const sw = Math.sin(T * 11) * 0.35; c.arm('R', V(-0.6, 0.6, 0.4).applyQuaternion(q).normalize(), V(-0.2 + sw, 1, 0.2).applyQuaternion(q).normalize(), wv); c.hand('R', 'open'); }
			else if (sh > 0) { c.arm('R', V(-0.3, -0.1, 0.9).applyQuaternion(q).normalize(), V(0.6, 0.5, 0.5).applyQuaternion(q).normalize(), sh); c.hand('R', 'open'); }
			else { c.arm('R', V(-0.2, -0.2 + spoon * 0.4, 0.9).applyQuaternion(q).normalize(), V(0.3, 0.3 + spoon * 0.8, 0.5).applyQuaternion(q).normalize()); c.hand('R', 'grip'); } }});
}
/** герой бежит за грузовиком по пути колонны */
function chaser(st: Stage, L: any, T: number, face: any, v = 6) {
	const {p, yaw} = onRoad(sMy(T) - lagH(T), -0.9);
	const tired = clamp((T - 64.2) / 2.2);
	return put(st, 'you2', L.w(p.x, 0, p.z), {clip: tired > 0.5 ? 'Jog_Fwd_Loop' : 'Sprint_Loop', ct: runCt(T, v * (1 - tired * 0.4)), yaw, face});
}
/** сидит на отбойнике у шоссе (лицом к дороге) */
const RAIL = V(30, 0, HWY_Z - 8.6);
function sitter(st: Stage, L: any, T: number, face: any, pre?: (c: Char) => void, turn?: number[]) {
	return put(st, 'you2', L.w(RAIL.x, 0.42, RAIL.z - 0.05), {clip: 'Sitting_Idle_Loop', ct: T * 0.5, yaw: 0, face, pre, turn});
}

const S = {dad: ct(60.26), chase: ct(61.38), chest: ct(63.84), legs: ct(65.44), sit: ct(66.92), watch: ct(67.94), wave: ct(70.84), fin: ct(71.86), tell: ct(73.18), miss: ct(74.48), back: ct(76.42), dec: ct(77.94), tom: ct(79.28)};
const shots: Shot[] = [
	// 60.2 — «Папа!»: у заправки, руки рупором, кричит вслед колонне
	{a: S.dad, in: 'zoom', f: ({st, t, T}) => {
		st.lightShot('break_close', {focus: V(9000 + SHOP_DOOR.x, 1, SHOP_DOOR.z), az: -150});
		const {L} = road(st, T);
		const c = put(st, 'you2', L.w(SHOP_DOOR.x - 4.2, 0, SHOP_DOOR.z + 0.6), {clip: 'Idle_Rail_Call', ct: 0.3 + t * 0.8, yaw: -0.25, face: {mouth: 'shout', eye: 'wide', brow: 0.6, jaw: 1, talk: 0.3, sweat: 1}});
		const p = c.headPos();
		cam(st, [p.x - 0.7, p.y - 0.25, p.z + 2.5], [p.x + 0.1, p.y - 0.05, p.z], 40, 0, t < 0.4 ? 0.02 : 0, T);
		keepHead(st, c, 0.08);
		const q = P2(st, [p.x + 0.45, p.y + 0.15, p.z]); stext(st, 'DAD!', q[0] + 150, q[1], 130 * back(pr(t, 0.02, 0.2)), {color: '#ffe08a', rot: -0.08});
	}},
	// 61.4 — погоня: сбоку-сзади, ты бежишь за своим домом; часы мелом 0:00 → 0:40
	{a: S.chase, in: 'whipL', f: ({st, t, u, T}) => {
		st.lightShot('overcast_break', {focus: V(9000, 2, 180), az: -100});
		const {L, P} = road(st, T);
		const c = chaser(st, L, T, {...FACES.strain, eye: 'dot', mouth: 'gritted', blink: 0});
		const yaw = c.root.rotation.y; const p = c.root.position; const f = fwd(yaw), r = rgt(yaw);
		const h = P.myTruck.g.getWorldPosition(new THREE.Vector3());
		const mid = p.clone().lerp(h, 0.45);
		cam(st, [mid.x - r.x * 13 - f.x * 3, 1.9, mid.z - r.z * 13 - f.z * 3], [mid.x, 1.7, mid.z], 50, 0, 0.01, T);
		const secs = Math.floor(lerp(0, 40, eIO(u))); stext(st, `0:${String(secs).padStart(2, '0')}`, 1660, 170, 120, {color: '#fffdf5'});
		void h;
	}},
	// 63.8 — грудь горит: спереди, камера едет перед ним
	{a: S.chest, in: 'whipR', f: ({st, t, T}) => {
		st.lightShot('break_close', {focus: V(9000, 1, 190), az: -40});
		const {L} = road(st, T);
		const c = chaser(st, L, T, {...FACES.strain, eye: 'closed', mouth: 'gritted', sweat: 3, blink: 0, vein: 0.5});
		const yaw = c.root.rotation.y; const f = fwd(yaw), r = rgt(yaw); const hp = c.headPos();
		cam(st, [hp.x + f.x * 2.6 + r.x * 0.7, hp.y - 0.25, hp.z + f.z * 2.6 + r.z * 0.7], [hp.x, hp.y - 0.35, hp.z], 40, 0, 0.012, T);
		keepHead(st, c, 0.1);
		const chest = c.bones.spine_03 ? c.bones.spine_03.getWorldPosition(new THREE.Vector3()) : hp.clone().add(V(0, -0.45, 0));
		flames(st, chest.add(f.clone().multiplyScalar(0.18)).add(V(0, -0.12, 0)), eOut(pr(t, 0.1, 0.4)), T, 230);
	}},
	// 65.4 — ноги-пудинг: низкий план, бег переходит в шатание
	{a: S.legs, f: ({st, t, T}) => {
		st.lightShot('break_close', {focus: V(9000, 0.5, 196), az: -70});
		const {L} = road(st, T);
		const c = chaser(st, L, T, {mouth: 'wavy', eye: 'half', sweat: 3});
		const yaw = c.root.rotation.y; const f = fwd(yaw), r = rgt(yaw); const p = c.root.position;
		cam(st, [p.x + r.x * 2.4 + f.x * 1.2, 0.55, p.z + r.z * 2.4 + f.z * 1.2], [p.x + f.x * 0.2, 0.55, p.z + f.z * 0.2], 40, 0, 0, T);
		const knee = c.bones.calf_l ? c.bones.calf_l.getWorldPosition(new THREE.Vector3()) : p.clone().add(V(0, 0.5, 0));
		wobble(st, knee, eOut(pr(t, 0.2, 0.4)), T, 110);
	}},
	// 66.9 — садится на отбойник; грузовик с домом уезжает по шоссе
	{a: S.sit, in: 'whipL', f: ({st, t, T}) => {
		st.lightShot('overcast_break', {focus: V(9000 + RAIL.x + 20, 2, HWY_Z), az: -120});
		const {L, P} = road(st, T, undefined, 45);
		const c = sitter(st, L, T, {mouth: 'frown', eye: 'half', sweat: 2, blink: blink(T, 1), brow: 0.4});
		const p = c.headPos(); const h = P.myTruck.g.getWorldPosition(new THREE.Vector3());
		cam(st, [p.x - 4.2, 1.45, p.z - 3.2], [lerp(p.x, h.x, 0.55), 2.2, lerp(p.z, h.z, 0.5)], 44, 0, 0, T);
		void t;
	}},
	// 67.9 — брат в окне ест завтрак (крупно)
	{a: S.watch, f: ({st, t, T}) => {
		st.lightShot('break_close', {focus: V(9000 + 60, 6, HWY_Z), az: -30});
		const {P} = road(st, T, undefined, 45); const b = bro(st, P, T);
		const hp = b.headPos(); const fb = fwd(b.root.rotation.y), rb = rgt(b.root.rotation.y);
		cam(st, [hp.x + fb.x * 2.6 + rb.x * 0.8, hp.y + 0.05, hp.z + fb.z * 2.6 + rb.z * 0.8], [hp.x, hp.y - 0.15, hp.z], 40, 0, 0.004, T);
		keepHead(st, b, 0.08); void t;
	}},
	// 70.8 — он машет
	{a: S.wave, in: 'whipR', f: ({st, t, T}) => {
		st.lightShot('break_close', {focus: V(9000 + 60, 6, HWY_Z), az: -30});
		const {P} = road(st, T, undefined, 45); const b = bro(st, P, T, {wave: eOut(pr(t, 0.05, 0.25)), spoon: false});
		const hp = b.headPos(); const fb = fwd(b.root.rotation.y), rb = rgt(b.root.rotation.y);
		cam(st, [hp.x + fb.x * 2.9 - rb.x * 0.9, hp.y - 0.15, hp.z + fb.z * 2.9 - rb.z * 0.9], [hp.x, hp.y - 0.2, hp.z], 42, 0, 0.004, T);
		keepHead(st, b, 0.1);
	}},
	// 71.9 — ты показываешь ему палец (со спины; рука вверх, мел-звёздочка вместо жеста)
	{a: S.fin, f: ({st, t, T}) => {
		st.lightShot('overcast_break', {focus: V(9000 + RAIL.x + 20, 2, HWY_Z), az: -150});
		const {L, P} = road(st, T, undefined, 45); const k = back(pr(t, 0.1, 0.3));
		const c = sitter(st, L, T, {mouth: 'sneer', eye: 'half', brow: -0.6}, (ch) => { ch.arm('R', V(-0.45, 0.45, 0.75).normalize(), V(-0.15, 1, 0.2).normalize(), k); ch.hand('R', 'fist'); });
		const p = c.headPos(); const h = P.myHouse.g.getWorldPosition(new THREE.Vector3()); const d = h.clone().sub(p).setY(0).normalize();
		cam(st, [p.x - d.x * 2.2 - 0.6, p.y + 0.25, p.z - d.z * 2.2 - 0.9], [p.x + d.x * 8, p.y + 0.9, p.z + d.z * 8], 44, 0, 0, T);
		if (k > 0.5) { const hp = c.handPos('R'); const q = P2(st, [hp.x, hp.y + 0.1, hp.z]); st.ov.star(q[0], q[1], 46 * clamp(k), {fill: '#ffe08a', seed: 3}); }
	}},
	// 73.2 — он ябедничает папе: высовывается и орёт в сторону кабины
	{a: S.tell, in: 'whipL', f: ({st, t, T}) => {
		st.lightShot('break_close', {focus: V(9000 + 60, 6, HWY_Z), az: -30});
		const {P} = road(st, T, undefined, 45); const b = bro(st, P, T, {shout: eOut(pr(t, 0.05, 0.25)), spoon: false});
		const hp = b.headPos();
		const fb = fwd(b.root.rotation.y), rb = rgt(b.root.rotation.y);
		cam(st, [hp.x + fb.x * 3.0 + rb.x * 1.4, hp.y + 0.1, hp.z + fb.z * 3.0 + rb.z * 1.4], [hp.x - rb.x * 0.5, hp.y - 0.1, hp.z - rb.z * 0.5], 44, 0, 0.004, T);
		say(st, b, 'DAD!', back(pr(t, 0.25, 0.2)), 90, 120, 0, '#ffe08a');
	}},
	// 74.5 — так они узнают, что ты пропал: папа в кабине, глаза-блюдца, оглядывается
	{a: S.miss, in: 'zoom', f: ({st, t, T}) => {
		st.lightShot('break_close', {focus: V(9000 + 80, 2, HWY_Z), az: -50});
		const {L, P} = road(st, T, undefined, 45); const k = eOut(pr(t, 0.2, 0.3));
		const c = dad(st, L, 0, T, 0); void P;
		c.setFace(k > 0.5 ? {...FACES.shocked, blink: 0} : {mouth: 'smile', eye: 'happy', blink: blink(T, 2)}); c.headTurn.set(0, 0.7 * k, 0); c.sync(1);
		const p = c.headPos(); const yaw = P.convoy[0].t.g.rotation.y; const off = V(2.4, 0.1, 1.4).applyAxisAngle(V(0, 1, 0), yaw);
		cam(st, [p.x + off.x, p.y + off.y - 0.1, p.z + off.z], [p.x, p.y - 0.05, p.z], 36, 0, k > 0.4 && t < 1 ? 0.01 : 0, T);
		keepHead(st, c, 0.08);
		if (t > 0.5) stext(st, '?!', ...(P2(st, [p.x, p.y + 0.45, p.z]).map((v, i) => v + (i ? -30 : 60)) as [number, number]), 120 * back(pr(t, 0.5, 0.2)), {color: '#ffe08a'});
	}},
	// 76.4 — к тому времени, как грузовик вернётся: сдаёт назад к сидящему тебе (аварийка)
	{a: S.back, in: 'whipR', f: ({st, t, u, T}) => {
		st.lightShot('overcast_break', {focus: V(9000 + RAIL.x + 10, 2, HWY_Z), az: -160});
		const sb = lerp(roadS(RAIL.x + 40), roadS(RAIL.x + 9), eIO(u));
		const {L, P} = road(st, T, sb);
		P.convoy.forEach((c, i) => (c.t.g.visible = i === 2));
		const c = sitter(st, L, T, {mouth: 'flat', eye: 'half', blink: blink(T, 3), brow: -0.2});
		const p = c.headPos();
		cam(st, [p.x - 7, 2.0, p.z - 4.5], [p.x + 6, 1.6, p.z + 6], 44, 0, 0, T);
		void t;
	}},
	// 77.9 — ты принял решение: лицо, брови сходятся
	{a: S.dec, in: 'zoom', f: ({st, t, T}) => {
		st.lightShot('break_close', {focus: V(9000 + RAIL.x, 1, HWY_Z), az: -30});
		const {L, P} = road(st, T, roadS(RAIL.x + 9)); P.convoy.forEach((c, i) => (c.t.g.visible = i === 2));
		const k = eOut(pr(t, 0.2, 0.5));
		const c = sitter(st, L, T, k > 0.5 ? {...FACES.determined, blink: 0} : {mouth: 'flat', eye: 'half', blink: blink(T, 3)});
		const p = c.headPos();
		cam(st, [p.x + 0.4, p.y - 0.05, p.z + 1.6 - t * 0.12], [p.x, p.y - 0.08, p.z], 36, 0, 0, T);
		keepHead(st, c, 0.1);
	}},
	// 79.3 — завтра утром ты идёшь на пробежку: рассвет, пустой участок у дома, затягиваешь шнурки капюшона и трусцой — в солнце
	{a: S.tom, in: 'flash', f: ({st, t, u, T}) => {
		st.lightShot('sunset_low_back', {focus: V(9000 - 2, 1, -30), az: 160});
		const L = useStreet(st, T); const P = streetParts(L); P.convoy.forEach((c) => (c.t.g.visible = false)); P.dogs.forEach((d) => (d.visible = false)); P.slush.visible = false;
		const go = clamp((t - 0.9) / 1.6);
		const c = put(st, 'you2', L.w(-3.4, 0, -26 + go * go * 5.5), {clip: go > 0 ? 'Jog_Fwd_Loop' : 'Idle_Loop', ct: go > 0 ? T : 0.4 + t * 0.4, yaw: 0, face: {...FACES.determined, blink: blink(T, 1)},
			pre: go > 0 ? undefined : (ch) => { const k = Math.sin(clamp(t / 0.8) * PI); ch.arm('R', V(-0.1, 0.2, 0.9).normalize(), V(-0.3, 0.9, 0.3).normalize(), k); ch.arm('L', V(0.1, 0.2, 0.9).normalize(), V(0.3, 0.9, 0.3).normalize(), k); }});
		const p = c.headPos();
		cam(st, [p.x + 2.2 - u * 0.4, 1.25, p.z - 3.4 - go * 1.2], [p.x, 1.35, p.z + 2], 42, 0, 0, T);
		stext(st, '6:00 AM', 1560, 200, 100 * back(pr(t, 0.1, 0.2)), {color: '#fffdf5'});
	}},
];
/** путь s, на котором грузовик стоит у x на шоссе */
function roadS(x: number) { return 264 + (x - 11.4); }
void eIn; void W;
export const act6: Shot[] = shots.map(driftWrap({})).map(qaWrap);
function eIn(u: number) { return u * u; }
