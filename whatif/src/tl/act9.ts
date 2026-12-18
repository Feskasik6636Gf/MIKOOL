// Акт 9 (250.4–308.9): папа снова увозит дом — в этот раз ты догоняешь, лезешь в окно кухни, хлопья, брат напротив.
// «Почему этот парень у нас на подъездной дорожке?» — Dash бежит рядом с домом с пачкой медсчетов. «Они мои».
// 11 лет назад: лента учит сухожилия копить энергию (пружина мелом). «Видите водонапорную башню?» — один шаг, он машет
// с её вершины; брат в восторге, папа: «Жди». Крошечный визг и очень дорогой всплеск.
import * as THREE from 'three';
import type {Shot} from './common';
import {put, pr, PI, P2, stext, ry} from './common';
import {cam, driftWrap} from './drift';
import {qaWrap} from './qa';
import {V, eOut, eIO, eIn, clamp, lerp, back} from '../engine/core';
import {FACES} from '../engine/face';
import type {Stage} from '../engine/stage';
import type {Char} from '../engine/char';
import {keepHead} from '../kit/frame';
import {makeCereal, makeBowl, makeBills} from '../film/props';
import {useStreet, streetParts, roadPath, HWY_Z, TRUCK_V, EDGE_X} from '../film/sets/street';
import {useTown, townParts, WTOWER, WT_H} from '../film/sets/town';
import {useTunnel, tunParts, belt} from '../film/sets/tunnel';
import {dad} from './act5';
import {ct} from './act2';
import {blink, W, propOf, inHand, fwd, rgt, runCt} from './beans';

// ---------- шоссе ----------
const sHead9 = (T: number) => 330 + TRUCK_V * (T - 250.4);
function road(st: Stage, T: number) {
	const L = useStreet(st, T); const P = streetParts(L);
	P.convoy.forEach((c, i) => { const [x, z, yaw] = roadPath(sHead9(T) - i * 24); c.t.g.position.set(x, 0, z); c.t.g.rotation.y = yaw; c.t.update(T, TRUCK_V); c.t.g.visible = i <= 2; });
	P.dogs.forEach((d) => (d.visible = false)); P.slush.visible = false;
	return {L, P};
}
const hwyLight = (st: Stage, x: number, az = -50) => st.lightShot('break_close', {focus: V(9000 + x, 2, HWY_Z), az});
/** точка рядом с нашим грузовиком: along — вдоль (+ вперёд), side — вбок (+ к обочине, -Z) */
function bySide(P: any, along: number, side: number) {
	const g = P.myTruck.g as THREE.Group; const p = g.getWorldPosition(V(0, 0, 0)); const yaw = g.rotation.y;
	return p.add(fwd(yaw).multiplyScalar(along)).add(rgt(yaw).multiplyScalar(side));
}
/** Dash бежит рядом с домом (со стороны -Z), в руке пачка счетов */
function dashJog(st: Stage, P: any, T: number, along: number, face: any, pre?: (c: Char) => void, bills = true) {
	const p = bySide(P, along, 3.8); const yaw = P.myTruck.g.rotation.y;
	const d = put(st, 'dash', [p.x, 0, p.z], {clip: 'Jog_Fwd_Loop', ct: runCt(T, TRUCK_V), yaw, face, pre: pre ?? ((c) => { const y = c.root.rotation.y; c.arm('L', ry(0.25, -0.35, 0.9, y).normalize(), ry(-0.15, 0.55, 0.8, y).normalize()); c.hand('L', 'grip'); })});
	if (bills) { const b = propOf(st, 'bills9', makeBills); inHand(b, d, 'L', 0.03); b.rotation.set(0.2, yaw, 0); }
	return d;
}
// ---------- кухня (интерьер дома, крупные планы) ----------
const KX = EDGE_X + 7, KZ = -60;
const kLight = (st: Stage) => st.lightShot('sunset_front_warm', {focus: V(9000 + KX - 0.6, 1.3, KZ), az: -90, expo: 1.0});
function kitchen(st: Stage, T: number) {
	kLight(st); const L = useStreet(st, T); const P = streetParts(L);
	P.convoy.forEach((c) => (c.t.g.visible = false)); P.dogs.forEach((d) => (d.visible = false)); P.slush.visible = false;
	const tb = L.v(KX - 0.6, 1.29, KZ);
	const bx = propOf(st, 'cereal9', makeCereal); bx.position.copy(tb).add(V(0.15, 0, 0.1)); bx.rotation.set(0, PI / 2 + 0.3, 0);
	const bw = propOf(st, 'bowl9', makeBowl); bw.position.copy(tb).add(V(-0.05, 0, 0.55));
	return {L, P, tb, bx, bw};
}
/** сидят за столом: брат (лицом к +Z), ты (лицом к -Z) */
const seat = (L: any, dz: number) => L.v(KX - 0.6, 0.66, KZ + dz);
function broSit(st: Stage, L: any, T: number, face: any, turn?: number[], pre?: (c: Char) => void) { const p = seat(L, -1.25); return put(st, 'bro', W(p), {clip: 'Sitting_Idle_Loop', ct: T * 0.4, yaw: 0, s: 0.92, face, turn, pre}); }
function youSit(st: Stage, L: any, T: number, face: any, turn?: number[], pre?: (c: Char) => void) { const p = seat(L, 1.25); return put(st, 'you2', W(p), {clip: 'Sitting_Idle_Loop', ct: T * 0.4 + 1, yaw: PI, face, turn, pre}); }
const spoonPre = (T: number) => (c: Char) => { const y = c.root.rotation.y; const k = Math.max(0, Math.sin(T * 4)); c.arm('R', ry(-0.2, -0.3 + k * 0.4, 0.9, y).normalize(), ry(0.3, 0.2 + k * 0.8, 0.5, y).normalize()); c.hand('R', 'grip'); };
// ---------- город: башня ----------
const TWX = 12000 + WTOWER.x, TWZ = WTOWER.z;
const townLight = (st: Stage, az = 40) => st.lightShot('overcast_break', {expo: 1.1, focus: V(TWX + 8, 12, TWZ), az});
const POOL = V(12000 + WTOWER.x + 16, 0, WTOWER.z + 4);

const S = {
	moves: ct(250.42), catch_: ct(252.26), climb: ct(253.94), pour: ct(255.70), sit: ct(256.92), looks: ct(259.18), box: ct(260.24), why: ct(261.82),
	jog: ct(264.10), explain: ct(267.68), mine: ct(269.16), ago: ct(271.58), spend: ct(275.24), white: ct(276.54), spring: ct(279.68), stretch: ct(282.66),
	save: ct(287.22), roll: ct(289.46), tower: ct(291.78), step: ct(293.18), top: ct(295.46), cool: ct(297.80), wait: ct(300.84), scream: ct(302.58),
	splash: ct(303.76), land: ct(306.66),
};
const shots: Shot[] = [
	// 250.4 — когда папа снова переезжает: колонна с домами по шоссе, ты сбоку срываешься с места
	{a: S.moves, in: 'whipR', f: ({st, t, u, T}) => {
		const {L, P} = road(st, T); const h = P.myTruck.g.getWorldPosition(V(0, 0, 0)); hwyLight(st, h.x - 9000);
		const yp = bySide(P, -22 + u * 4, 5.2); put(st, 'you2', [yp.x, 0, yp.z], {clip: 'Sprint_Loop', ct: runCt(T, 8), yaw: P.myTruck.g.rotation.y, face: {...FACES.determined, blink: blink(T, 1)}});
		cam(st, [h.x - 20 + t * 4, 4.5, HWY_Z - 22], [h.x - 4, 2.5, HWY_Z], 46, 0, 0, T); void L;
	}},
	// 252.3 — в этот раз ты его догоняешь: проводка сбоку, ровняешься с домом
	{a: S.catch_, f: ({st, t, T}) => {
		const {P} = road(st, T); const h = P.myTruck.g.getWorldPosition(V(0, 0, 0)); hwyLight(st, h.x - 9000);
		const along = lerp(-9, -1, eOut(clamp(t / 1.4)));
		const c = put(st, 'you2', W(bySide(P, along, 3.8)), {clip: 'Sprint_Loop', ct: runCt(T, 8), yaw: P.myTruck.g.rotation.y, face: {...FACES.determined, sweat: 1, blink: blink(T, 1)}});
		const hp = c.headPos(); const yaw = P.myTruck.g.rotation.y; const r = rgt(yaw), f = fwd(yaw);
		cam(st, [hp.x + r.x * 4.2 + f.x * 1.5, 1.5, hp.z + r.z * 4.2 + f.z * 1.5], [hp.x - f.x * 0.5, 1.4, hp.z - f.z * 0.5], 46, 0, 0.003, T);
		keepHead(st, c, 0.12);
	}},
	// 253.9 — лезешь в окно кухни: прыжок, руки за подоконник
	{a: S.climb, in: 'whipU', f: ({st, t, T}) => {
		const {P} = road(st, T); const h = P.myTruck.g.getWorldPosition(V(0, 0, 0)); hwyLight(st, h.x - 9000);
		const yaw = P.myTruck.g.rotation.y; const k = eOut(clamp(t / 0.9));
		const base = bySide(P, -0.5, lerp(3.95, 3.6, k)); // house half-depth on the deck = 3.3: closer put him inside the wall
		const c = put(st, 'you2', [base.x, lerp(0, 1.7, k), base.z], {clip: k < 1 ? 'Jump_Loop' : 'Push_Loop', ct: T, yaw: yaw - PI / 2 * k, face: {...FACES.strain, eye: 'dot'},
			pre: (cc) => { if (k > 0.5) { const y = cc.root.rotation.y; cc.arm('L', ry(0.2, 0.9, 0.4, y).normalize(), ry(0, 1, 0.2, y).normalize()); cc.arm('R', ry(-0.2, 0.9, 0.4, y).normalize(), ry(0, 1, 0.2, y).normalize()); cc.hand('L', 'grip'); cc.hand('R', 'grip'); } }});
		const hp = c.headPos(); const r = rgt(yaw), f = fwd(yaw);
		cam(st, [hp.x + r.x * 4.0 - f.x * 2.2, 1.6, hp.z + r.z * 4.0 - f.z * 2.2], [hp.x, hp.y, hp.z], 48, 0, 0.004, T);
	}},
	// 255.7 — насыпаешь себе миску хлопьев
	{a: S.pour, f: ({st, t, T}) => {
		const {L, tb, bx, bw} = kitchen(st, T);
		const k = eOut(pr(t, 0.1, 0.4));
		const c = put(st, 'you2', L.w(KX - 0.6, 0, KZ + 1.95), {clip: 'Idle_Loop', ct: T, yaw: PI, face: {mouth: 'smile', eye: 'half', blink: blink(T, 2)},
			pre: (cc) => { const y = cc.root.rotation.y; cc.arm('R', ry(-0.1, 0.1, 0.95, y).normalize(), ry(0.3, 0.2, 0.9, y).normalize(), k); cc.hand('R', 'grip'); }});
		inHand(bx, c, 'R', 0.05); bx.rotation.set(0, PI / 2, -1.6 * k);
		const bp = bw.position; cam(st, [bp.x + 1.0, bp.y + 0.45, bp.z + 0.6], [bp.x + 0.05, bp.y + 0.2, bp.z], 38, 0, 0, T);
		if (k > 0.8) for (let i = 0; i < 10; i++) { const ph = ((t * 2.4 + i / 10) % 1); const q = P2(st, [bp.x + 0.02 * Math.sin(i * 3), bp.y + 0.38 - ph * 0.3, bp.z + 0.02 * Math.cos(i * 2)]); st.ov.circle(q[0], q[1], 7, 7, 1, {w: 6, color: '#e8b860', seed: i}); }
		void tb;
	}},
	// 256.9 — и садишься напротив брата
	{a: S.sit, in: 'whipR', f: ({st, t, T}) => {
		const {L, tb} = kitchen(st, T);
		broSit(st, L, T, {mouth: 'o', eye: 'dot', blink: blink(T, 2)}, undefined, spoonPre(T));
		youSit(st, L, T, {mouth: 'smile', eye: 'happy', blink: blink(T, 1)});
		cam(st, [tb.x + 3.2, 1.9, tb.z + 0.4], [tb.x, 1.2, tb.z], 44, 0, 0, T); void t;
	}},
	// 259.2 — он смотрит на тебя…
	{a: S.looks, f: ({st, t, T}) => {
		const {L} = kitchen(st, T);
		const b = broSit(st, L, T, {mouth: 'flat', eye: 'dot', blink: 0}, [0, 0, 0], spoonPre(0));
		const hp = b.headPos(); cam(st, [hp.x + 0.5, hp.y + 0.02, hp.z + 1.4], [hp.x, hp.y - 0.08, hp.z], 34, 0, 0, T); keepHead(st, b, 0.1); void t;
	}},
	// 260.2 — …смотрит на коробку: портрет Dash на хлопьях
	{a: S.box, in: 'zoom', f: ({st, t, T}) => {
		const {bx} = kitchen(st, T);
		const p = bx.position; const f = fwd(bx.rotation.y);
		cam(st, [p.x + f.x * 0.9, p.y + 0.3, p.z + f.z * 0.9], [p.x, p.y + 0.25, p.z], 34 - t * 2, 0, 0, T);
	}},
	// 261.8 — «Почему этот парень у нас на подъездной дорожке?» — брат тычет ложкой в окно
	{a: S.why, f: ({st, t, T}) => {
		const {L} = kitchen(st, T);
		const b = broSit(st, L, T, {mouth: 'o', eye: 'wide', brow: 0.4, talk: 0.45 * Math.abs(Math.sin(T * 10)), blink: 0}, [0, 0.6, 0],
			(c) => { const y = c.root.rotation.y; c.arm('R', ry(-0.7, 0.2, 0.6, y).normalize(), ry(-0.9, 0.2, 0.3, y).normalize()); c.hand('R', 'point'); });
		const hp = b.headPos(); cam(st, [hp.x + 1.1, hp.y + 0.05, hp.z + 1.6], [hp.x - 0.2, hp.y - 0.12, hp.z], 38, 0, 0, T); keepHead(st, b, 0.1);
		stext(st, '?', 1560, 300, 150 * back(pr(t, 0.5, 0.2)), {color: '#ffe08a'});
	}},
	// 264.1 — Dash трусцой бежит рядом с домом, со стопкой медицинских счетов
	{a: S.jog, in: 'whipL', f: ({st, t, T}) => {
		const {P} = road(st, T); const h = P.myTruck.g.getWorldPosition(V(0, 0, 0)); hwyLight(st, h.x - 9000, -40);
		const d = dashJog(st, P, T, 0.5, {mouth: 'smile', eye: 'half', blink: blink(T, 2)});
		const hp = d.headPos(); const yaw = P.myTruck.g.rotation.y; const r = rgt(yaw), f = fwd(yaw);
		cam(st, [hp.x + r.x * 3.2 + f.x * 4.2, 1.7, hp.z + r.z * 3.2 + f.z * 4.2], [hp.x - f.x * 1.5 - r.x * 1.5, 2.0, hp.z - f.z * 1.5 - r.z * 1.5], 48, 0, 0.003, T);
		const bp = P2(st, W(d.handPos('L'))); stext(st, '$ 48,210', bp[0] + 220, bp[1] - 120, 90 * back(pr(t, 1.2, 0.2)), {color: '#ff8a7a'}); void t;
	}},
	// 267.7 — «Пап, я всё объясню» — ты в окне кухни, руки вперёд
	{a: S.explain, f: ({st, t, T}) => {
		const {L} = kitchen(st, T);
		const c = put(st, 'you2', L.w(KX - 0.6, 0, KZ + 1.95), {clip: 'Idle_Talking_Loop', ct: T, yaw: PI + 0.5, face: {...FACES.worried, talk: 0.5 * Math.abs(Math.sin(T * 10)), blink: blink(T, 1)},
			pre: (cc) => { const y = cc.root.rotation.y; cc.arm('L', ry(0.3, 0, 0.9, y).normalize(), ry(0.1, 0.3, 0.9, y).normalize()); cc.arm('R', ry(-0.3, 0, 0.9, y).normalize(), ry(-0.1, 0.3, 0.9, y).normalize()); cc.hand('L', 'open'); cc.hand('R', 'open'); }});
		const hp = c.headPos(); const f = fwd(c.root.rotation.y);
		cam(st, [hp.x + f.x * 1.7, hp.y + 0.05, hp.z + f.z * 1.7], [hp.x, hp.y - 0.12, hp.z], 36, 0, 0, T); keepHead(st, c, 0.1); void t;
	}},
	// 269.2 — «Они мои», — говорит Dash, поднимая счета
	{a: S.mine, in: 'whipR', f: ({st, t, T}) => {
		const {P} = road(st, T); const h = P.myTruck.g.getWorldPosition(V(0, 0, 0)); hwyLight(st, h.x - 9000, -40);
		const k = eOut(pr(t, 0.1, 0.4));
		const d = dashJog(st, P, T, 0.5, {...FACES.smug, talk: 0.45 * Math.abs(Math.sin(T * 9)), blink: blink(T, 2)}, (c) => { const y = c.root.rotation.y; c.arm('L', ry(0.35, 0.2, 0.9, y).normalize(), ry(0.05, 0.95, 0.3, y).normalize(), k); c.hand('L', 'grip'); });
		const hp = d.headPos(); const yaw = P.myTruck.g.rotation.y; const r = rgt(yaw), f = fwd(yaw);
		cam(st, [hp.x + r.x * 1.6 + f.x * 2.2, hp.y - 0.15, hp.z + r.z * 1.6 + f.z * 2.2], [hp.x, hp.y - 0.05, hp.z], 40, 0, 0.003, T); keepHead(st, d, 0.16);
	}},
	// 271.6 — 11 лет назад он кое-что понял про эту подземную дорожку: тоннель, молодой Dash бежит, сепия
	{a: S.ago, in: 'flash', f: ({st, t, T}) => {
		st.lightShot('room_lamp_warm', {focus: V(15000 + 1, 1, -4), az: 0});
		const L = useTunnel(st, T); const P = tunParts(L); belt(L, t * 4.2, 0.3, T); P.sweat.visible = false; P.shoe.visible = false; P.panel.rotation.x = 0;
		const d = put(st, 'dash', [15000 + 0.9, 0, -6], {clip: 'Sprint_Loop', ct: T * 1.6, yaw: PI, face: {...FACES.determined, blink: blink(T, 2)}});
		cam(st, [15000 - 3, 1.4, -3.4], [15000 + 0.9, 1.1, -6], 44, 0, 0, T); void d;
		st.pipe.post.gradeSat = 0.35; st.pipe.post.vig = 0.8;
		stext(st, '11 YEARS AGO', 960, 260, 110 * back(pr(t, 0.2, 0.25)), {color: '#fffdf5'});
	}},
	// 275.2 — проводи на ней достаточно времени… — мел-календарь листается
	{a: S.spend, f: ({st, t, T}) => {
		st.lightShot('room_lamp_warm', {focus: V(15000 + 1, 1, -4), az: 0});
		const L = useTunnel(st, T); const P = tunParts(L); belt(L, t * 5, 0.3, T); P.sweat.visible = false; P.shoe.visible = false; P.panel.rotation.x = 0;
		const d = put(st, 'dash', [15000 + 0.9, 0, -6], {clip: 'Sprint_Loop', ct: T * 1.7, yaw: PI, face: {...FACES.strain, eye: 'dot'}});
		const p = d.root.position; cam(st, [p.x + 3.4, 1.3, p.z - 3.0], [p.x, 1.0, p.z], 44, 0, 0, T);
		st.pipe.post.gradeSat = 0.35; st.pipe.post.vig = 0.8;
		stext(st, `DAY ${Math.floor(1 + Math.pow(clamp(t / 1.2), 2) * 900)}`, 1560, 280, 110, {color: '#fffdf5'});
	}},
	// 276.5 — …и сухожилия начинают делать то же, что большое белое: сухожилие в шахте ↔ мел-линия по ахиллу Dash
	{a: S.white, in: 'zoom', f: ({st, t, T}) => {
		st.lightShot('room_lamp_warm', {focus: V(15000 + 1, 0.5, -6), az: 0});
		const L = useTunnel(st, T); const P = tunParts(L); belt(L, t * 5, 0.3, T); P.sweat.visible = false; P.panel.rotation.x = 0;
		const d = put(st, 'dash', [15000 + 0.9, 0, -6], {clip: 'Sprint_Loop', ct: T * 1.7, yaw: PI, face: {...FACES.strain, eye: 'dot'}});
		const fl = d.bones['foot_l'].getWorldPosition(V(0, 0, 0)); const cl = d.bones['calf_l'].getWorldPosition(V(0, 0, 0));
		cam(st, [fl.x - 1.7, 0.45, fl.z + 0.9], [fl.x, 0.4, fl.z], 38, 0, 0, T);
		st.pipe.post.gradeSat = 0.35; st.pipe.post.vig = 0.8;
		const a = P2(st, [cl.x, cl.y, cl.z]), b = P2(st, [fl.x, fl.y, fl.z + 0.06]); st.ov.chalk([a, b], eOut(pr(t, 0.2, 0.4)), {w: 14, color: '#ffffff'});
		stext(st, 'TENDON', 1560, 280, 100 * back(pr(t, 0.5, 0.2)), {color: '#fffdf5'});
	}},
	// 279.7–287 — обычное ахиллово сухожилие работает как пружина: Dash на шоссе, крупно пятка, мел-пружина сжимается и отдаёт
	{a: S.spring, in: 'whipR', f: ({st, t, T}) => spring(st, t, T, 0)},
	{a: S.stretch, f: ({st, t, T}) => spring(st, t, T, 1)},
	// 287.2 — Dash умеет приберечь эту энергию на потом: мел-батарейка у пятки заряжается
	{a: S.save, in: 'zoom', f: ({st, t, T}) => spring(st, t, T, 2)},
	// 289.5 — он просит папу опустить окно: стучит в стекло кабины
	{a: S.roll, in: 'whipL', f: ({st, t, T}) => {
		const {L, P} = road(st, T); const h = P.myTruck.g.getWorldPosition(V(0, 0, 0)); hwyLight(st, h.x - 9000, -40);
		const yaw = P.myTruck.g.rotation.y; const dd = dad(st, L, 2, T, 0); dd.setFace({mouth: 'flat', eye: 'dot', blink: blink(T, 2)}); dd.headTurn.set(0, -0.8 * eOut(pr(t, 0.6, 0.4)), 0); dd.sync(1);
		const knock = t > 0.3 && t < 1.2 ? Math.abs(Math.sin(t * 16)) : 0;
		const d = dashJog(st, P, T, 8.2, {mouth: 'smile', eye: 'dot', blink: blink(T, 2)}, (c) => { const y = c.root.rotation.y; c.arm('R', ry(0.9, 0.3, 0.3, y).normalize(), ry(0.95, 0.2 + knock * 0.2, -0.1, y).normalize()); c.hand('R', 'fist'); }, false);
		const hp = d.headPos(); const r = rgt(yaw), f = fwd(yaw);
		cam(st, [hp.x + r.x * 3.4 + f.x * 3.0, 2.0, hp.z + r.z * 3.4 + f.z * 3.0], [hp.x - r.x * 1.6, 1.9, hp.z - r.z * 1.6], 44, 0, 0.003, T);
		if (knock > 0.8) { const q = P2(st, W(d.handPos('R'))); st.ov.impact(q[0], q[1], 0.5, {seed: Math.floor(t * 8)}); }
	}},
	// 291.8 — «Видите водонапорную башню?» — Dash показывает; башня вдали над крышами
	{a: S.tower, f: ({st, t, T}) => {
		townLight(st, 30); useTown(st, T);
		cam(st, [TWX - 90, 24, TWZ + 120], [TWX, WT_H * 0.75, TWZ], 30 - t * 2, 0, 0, T);
		const q = P2(st, [TWX, WT_H + 3.5, TWZ]); st.ov.circle(q[0], q[1], 120, 110, eOut(pr(t, 0.3, 0.5)), {w: 9, color: '#ffe08a'});
	}},
	// 293.2 — «Ага», — Dash делает один шаг: присел — и стрелой из кадра, пыль, ветер
	{a: S.step, in: 'whipR', f: ({st, t, T}) => {
		const {P} = road(st, T); const h = P.myTruck.g.getWorldPosition(V(0, 0, 0)); hwyLight(st, h.x - 9000, -40);
		const yaw = P.myTruck.g.rotation.y; const go = clamp((t - 0.7) / 0.25);
		const p = bySide(P, 6, 3.8);
		const d = put(st, 'dash', [p.x, go * 12, p.z - go * 18], {clip: go > 0 ? 'NinjaJump_Start' : 'Crouch_Idle_Loop', ct: go > 0 ? 0.3 : T * 0.5, yaw: go > 0 ? yaw - PI / 2 : yaw, face: {...FACES.determined, blink: 0}});
		cam(st, [p.x + 3.5, 1.4, p.z + 6.5], [p.x, 1.2 + go * 4, p.z - go * 4], 48, 0, go > 0 && go < 1 ? 0.02 : 0, T);
		if (go > 0) { st.ov.dust(V(p.x, 0.1, p.z), clamp((t - 0.7) * 1.2), {n: 16, size: 0.7, color: '#d8ccb8', seed: 3}); const q = P2(st, [p.x, 0.3, p.z]); st.ov.speed(q[0], q[1] - 200, clamp(1.4 - t + 0.7), {n: 26, inner: 180}); }
		void d;
	}},
	// 295.5 — с вершины башни он машет
	{a: S.top, f: ({st, t, T}) => {
		townLight(st, 30); useTown(st, T);
		const d = put(st, 'dash', [TWX + 0.5, WT_H + 7, TWZ + 1.5], {clip: 'Idle_Loop', ct: T, yaw: 0.3, face: {...FACES.happy, blink: blink(T, 2)},
			pre: (c) => { const y = c.root.rotation.y; const sw = Math.sin(T * 9) * 0.35; c.arm('R', ry(-0.6, 0.6, 0.3, y).normalize(), ry(-0.2 + sw, 1, 0.1, y).normalize()); c.hand('R', 'open'); }});
		const hp = d.headPos(); cam(st, [hp.x + 6, hp.y - 1.6, hp.z + 22], [hp.x, hp.y - 0.8, hp.z], 24, 0, 0, T); keepHead(st, d, 0.2); void t;
	}},
	// 297.8 — «Круче я ничего не видел», — говорит брат (в окне дома, звёзды в глазах)
	{a: S.cool, in: 'whipL', f: ({st, t, T}) => {
		const {P} = road(st, T); const h = P.myTruck.g.getWorldPosition(V(0, 0, 0)); hwyLight(st, h.x - 9000, -40);
		const hs = P.myHouse; hs.g.updateMatrixWorld(true); const bp = hs.g.localToWorld(V(8.4 * 0.28, 0.5 + 2.8 + 0.06, 7.2 / 2 - 0.75)); const yaw = P.myTruck.g.rotation.y + PI / 2;
		const b = put(st, 'bro', W(bp), {clip: 'Idle_Loop', ct: T, yaw, s: 0.92, face: {mouth: 'smile_open', eye: 'star', brow: 0.6, talk: 0.45 * Math.abs(Math.sin(T * 10)), blink: 0}});
		const hp = b.headPos(); const f = fwd(yaw);
		cam(st, [hp.x + f.x * 2.2, hp.y - 0.1, hp.z + f.z * 2.2], [hp.x, hp.y - 0.12, hp.z], 36, 0, 0.003, T); keepHead(st, b, 0.12); void t;
	}},
	// 300.8 — «Жди», — говорит папа (за рулём, не моргнув)
	{a: S.wait, f: ({st, t, T}) => {
		const {L, P} = road(st, T); const h = P.myTruck.g.getWorldPosition(V(0, 0, 0)); hwyLight(st, h.x - 9000, -40);
		const c = dad(st, L, 2, T, 0); c.setFace({mouth: 'flat', eye: 'half', brow: -0.2, talk: t < 0.8 ? 0.4 * Math.abs(Math.sin(T * 9)) : 0, blink: blink(T, 3)}); c.sync(1);
		const p = c.headPos(); const yaw = P.myTruck.g.rotation.y; const off = V(2.4, 0.1, 1.4).applyAxisAngle(V(0, 1, 0), yaw);
		cam(st, [p.x + off.x, p.y + off.y - 0.1, p.z + off.z], [p.x, p.y - 0.05, p.z], 36, 0, 0.003, T); keepHead(st, c, 0.08);
	}},
	// 302.6 — крошечный визг: Dash летит вниз с башни, руки мельницей
	{a: S.scream, in: 'whipD', f: ({st, t, T}) => {
		townLight(st, 30); useTown(st, T);
		const k = eIn(clamp(t / 1.2)); const p = V(lerp(TWX + 1, POOL.x, k), lerp(WT_H + 7, 1, k), lerp(TWZ + 2, POOL.z, k));
		const d = put(st, 'dash', W(p), {clip: 'Jump_Loop', ct: T, yaw: 0.5, face: {...FACES.scared, mouth: 'o', blink: 0},
			pre: (c) => { const y = c.root.rotation.y; const w = T * 14; c.arm('L', ry(0.8, Math.sin(w) * 0.8, Math.cos(w) * 0.8, y).normalize()); c.arm('R', ry(-0.8, Math.cos(w) * 0.8, Math.sin(w) * 0.8, y).normalize()); c.hand('L', 'open'); c.hand('R', 'open'); }});
		cam(st, [(TWX + POOL.x) / 2, 14, TWZ + 46], [p.x, p.y, p.z], 40, 0, 0, T);
		const q = P2(st, W(d.headPos())); stext(st, 'eeee!', q[0] + 150, q[1] - 40, 64, {color: '#fffdf5', rot: -0.1});
	}},
	// 303.8 — и очень дорогой всплеск
	{a: S.splash, f: ({st, t, T}) => {
		townLight(st, 30); const L = useTown(st, T); const TP = townParts(L);
		const k = eOut(clamp(t / 0.6)); TP.splash.visible = true; TP.splash.scale.set(1 + k * 0.6, k * 1.6 * (1 - clamp((t - 1.3) / 1)), 1 + k * 0.6);
		cam(st, [POOL.x + 9, 3.2, POOL.z + 14], [POOL.x, 2.2, POOL.z], 42, 0, t < 0.4 ? 0.03 : 0, T);
		st.ov.splash(V(POOL.x, 0.4, POOL.z), t, {size: 1.6, n: 24, seed: 4});
		stext(st, '$$$', 1540, 300, 150 * back(pr(t, 0.6, 0.2)), {color: '#7ad87a'});
	}},
	// 306.7 — оказывается, приземляться надо учиться: Dash вылезает из бассейна мокрый, бортик треснул
	{a: S.land, in: 'whipL', f: ({st, t, T}) => {
		townLight(st, 30); const L = useTown(st, T); const TP = townParts(L); TP.splash.visible = false;
		const d = put(st, 'dash', [POOL.x - 3.2, 0.2, POOL.z + 2.4], {clip: 'Sitting_Idle_Loop', ct: T * 0.4, yaw: 0.2, face: {mouth: 'wavy', eye: 'half', sweat: 3, blink: blink(T, 2)}});
		const hp = d.headPos(); cam(st, [hp.x + 1.8, hp.y + 0.4, hp.z + 2.6], [hp.x, hp.y - 0.4, hp.z], 40, 0, 0, T); keepHead(st, d, 0.1);
		const q = P2(st, W(hp)); st.ov.sweat(q[0] + 80, q[1] - 70, 60, t, {seed: 6}); st.ov.sweat(q[0] - 90, q[1] - 40, 50, t + 0.5, {seed: 2});
	}},
];
/** пружина ахилла на бегущем Dash (крупно пятка). mode: 0 пружина, 1 стрелки «копит/отдаёт», 2 батарейка */
function spring(st: Stage, t: number, T: number, mode: number) {
	const {P} = road(st, T); const h = P.myTruck.g.getWorldPosition(V(0, 0, 0)); hwyLight(st, h.x - 9000, -40);
	const d = dashJog(st, P, T, 2.5, {mouth: 'smile', eye: 'dot'}, undefined, false);
	const fl = d.bones['foot_l'].getWorldPosition(V(0, 0, 0)); const cl = d.bones['calf_l'].getWorldPosition(V(0, 0, 0));
	const yaw = P.myTruck.g.rotation.y; const r = rgt(yaw);
	cam(st, [fl.x + r.x * 2.0, 0.5, fl.z + r.z * 2.0], [fl.x, 0.45, fl.z], 40, 0, 0.003, T);
	const a = P2(st, W(cl)), b = P2(st, W(fl)); const load = clamp(1 - (fl.y - 0.06) / 0.25);   // нога на земле → сжата
	const n = 9; const pts: [number, number][] = []; const ax = a[0] + 40, ay = a[1] + (b[1] - a[1]) * 0.25 * load;
	for (let i = 0; i <= n; i++) { const u = i / n; pts.push([lerp(ax, b[0] + 30, u) + (i % 2 ? 26 : -26) * (i > 0 && i < n ? 1 : 0), lerp(ay, b[1], u)]); }
	st.ov.chalk(pts, eOut(pr(t, 0.1, 0.4)), {w: 8, color: '#fffdf5'});
	if (mode === 1) { stext(st, load > 0.5 ? 'STRETCH' : 'PUSH', 1520, 280, 100, {color: load > 0.5 ? '#bfe6ff' : '#ffe08a'}); const x = 1360, y0 = 420; st.ov.chalk(load > 0.5 ? [[x, y0], [x, y0 + 120]] : [[x, y0 + 120], [x, y0]], 1, {w: 10}); }
	if (mode === 2) { const bx = 1460, by = 260, k = clamp(t / 1.6); st.ov.chalk([[bx, by], [bx + 220, by], [bx + 220, by + 100], [bx, by + 100], [bx, by]], 1, {w: 8}); st.ov.chalk([[bx + 220, by + 35], [bx + 240, by + 35], [bx + 240, by + 65], [bx + 220, by + 65]], 1, {w: 8});
		for (let i = 0; i < 4; i++) if (k * 4 > i) st.ov.chalk([[bx + 20 + i * 50, by + 20], [bx + 20 + i * 50, by + 80]], clamp(k * 4 - i), {w: 26, color: '#7ad87a', seed: i}); }
	void t;
}

export const act9: Shot[] = shots.map(driftWrap({})).map(qaWrap);
