// Акт 1 (0–23.3 с): утро. Спальня и кухня в разрезе. Герой просыпается, киллер под кроватью, стена, холодильник, мама, тосты.
// Склейки поставлены на слова озвучки (cut/at). Состояния персонажей — чистые функции от T: heroAt / manAt / momAt.
import type {Shot} from './common';
import {put, pr, ry, m3, PI} from './common';
import {cam, driftWrap} from './drift';
import {qaWrap} from './qa';
import {V, eOut, eIn, eIO, back, clamp, lerp} from '../engine/core';
import {FACES} from '../engine/face';
import {impactSeq} from '../engine/fx';
import type {Stage} from '../engine/stage';
import type {Char} from '../engine/char';
import {cut, at} from '../kit/words';
import {keepHead} from '../kit/frame';
import {useHouse, HOUSE_BREAK} from '../film/sets/house';
import {POSES} from '../engine/chalkfig';
import {HOUSE, at3, blinkAt, talk, lightHero, earbud, knife, tally, wchalk} from './yk';

type L = ReturnType<typeof useHouse>;
const house = (st: Stage, T: number, preset: string, f: number[], o: any = {}) => {
	st.lightShot(preset as any, {focus: at3(HOUSE, f[0], f[1], f[2]), ...o});
	return useHouse(st, T);
};
const lyingPre = (yaw = PI / 2, lean = -PI / 2) => (c: Char) => { c.root.rotation.order = 'YXZ'; c.root.rotation.y = yaw; c.root.rotation.x = lean; };
const BREAK = HOUSE_BREAK;

// ------------------------------------------------------------------ герой
function heroAt(st: Stage, L: L, T: number) {
	// 0–1.25 лежит на кровати (глаза открываются в 0.9), дальше садится, встаёт, хватает, раскручивает, пробивает, давит коленом
	if (T < 1.25) {
		const open = T > 0.9; const c = put(st, 'you', L.w(-1.15, 0.92, -1.12), {clip: 'Idle_Loop', ct: T * 0.2, yaw: PI / 2, pre: lyingPre(),
			face: open ? {...FACES.shocked, eye: 'wide', pupil: 0.9, jaw: 0, mouth: 'flat', blink: 0, sweat: 1, browY: 0.8} : {eye: 'closed', mouth: 'flat', blink: 1}});
		lightHero(c); return c;
	}
	if (T < 3.5) {
		const c = put(st, 'you', L.w(-1.55, 0.32, -0.88), {clip: 'Sitting_Idle_Loop', ct: T, yaw: 0.25, face: {...FACES.determined, eye: 'dot', look: [0.25, 0.05], blink: blinkAt(T, 2)}});
		lightHero(c); return c;
	}
	if (T < 4.6) {
		const c = put(st, 'you', L.w(-0.75, 0, -0.45), {clip: 'Idle_Loop', ct: T, yaw: -PI / 2 + 0.35, face: {...FACES.determined, look: [-0.2, 0.2], blink: 0}, turn: [0, -0.1, 0]});
		lightHero(c); return c;
	}
	if (T < 5.5) {   // нагнулся и схватил за лодыжку
		const k = eOut(pr(T, 4.6, 0.35));
		const c = put(st, 'you', L.w(-0.78, 0, -0.95), {clip: 'Idle_Loop', ct: T, yaw: -PI / 2, face: {...FACES.strain, look: [0, 0.3]},
			pre: (c) => { c.bend(/^spine_0[123]$/, 0.38 * k, 0, 0); c.arm('R', V(-0.55, -0.75, 0.1), V(-0.45, -1, 0.1), k); c.hand('R', 'grip', k); }});
		lightHero(c); return c;
	}
	if (T < BREAK + 0.3) {  // раскрутил и швырнул
		const c = put(st, 'you', L.w(-0.55, 0, -0.9), {clip: 'Sword_Attack', ct: (T - 5.5) * 0.9 + 0.2, yaw: -PI / 2, face: {...FACES.angry, mouth: 'shout', jaw: 0.4, look: [0.3, 0]}});
		c.hand('R', 'open', 0); lightHero(c); return c;
	}
	if (T < 7.16) {  // пыль оседает, герой идёт к дыре
		const k = eOut(pr(T, BREAK + 0.3, 0.9));
		const c = put(st, 'you', L.w(lerp(-0.45, 0.42, k), 0, -1.42), {clip: 'Walk_Loop', ct: T, yaw: PI / 2, face: {...FACES.determined, blink: 0}});
		lightHero(c); return c;
	}
	// колено на голове киллера (7.16 -> ... держится до 18.9)
	const sw = T > 9.0 ? 0.12 * Math.sin(T * 5) * Math.exp(-(T - 9.0) * 0.5) : 0;
	const c = put(st, 'you', L.w(0.46, 0, -1.45), {clip: 'Idle_Loop', ct: T, yaw: PI / 2, face: T < 14 ? {...FACES.smug, look: [0.2, 0.05], blink: blinkAt(T, 1)} : {eye: 'half', mouth: 'flat', blink: blinkAt(T, 1), brow: -0.1, look: [0.4, 0]},
		pre: (c) => { c.leg('R', V(0.82, 0.58 + sw, 0.0), V(0.1, -1, 0.0)); c.arm('L', V(0.1, -0.9, 0.2), V(0.1, -1, 0.1)); c.bend(/^spine_0[123]$/, 0.05, 0, 0); }});
	lightHero(c); return c;
}

// ------------------------------------------------------------------ киллер
function manAt(st: Stage, L: L, T: number): Char {
	const open = T > 2.9;
	const fc: any = open ? {eye: 'dot', mouth: 'flat', brow: -0.7, blink: blinkAt(T, 3)} : {eye: 'closed', mouth: 'flat', blink: 1};
	if (T < 4.6) {   // лежит под кроватью лицом вверх (голова под изголовьем, лодыжки торчат к краю)
		const c = put(st, 'hitman', L.w(-1.2, 0.2, -1.2), {clip: 'Idle_Loop', ct: T * 0.2, yaw: PI / 2, pre: lyingPre(), face: fc});
		knife(c, T > 3.3); return c;
	}
	if (T < 5.5) {   // выволакивают
		const k = eOut(pr(T, 4.6, 0.8));
		const c = put(st, 'hitman', L.w(lerp(-1.2, -0.7, k), lerp(0.2, 0.45, k), lerp(-1.2, -0.95, k)), {clip: 'Idle_Loop', ct: T, yaw: PI / 2, pre: lyingPre(), face: {...FACES.shocked, eye: 'wide', blink: 0}});
		knife(c, true); return c;
	}
	if (T < BREAK) {  // летит по дуге: горизонтально, ногами вперёд, вращение
		const k = eIn(pr(T, 5.5, BREAK - 5.5));
		const c = put(st, 'hitman', L.w(lerp(-0.6, 0.05, k), lerp(0.9, 1.3, k), lerp(-0.95, -1.5, k)), {clip: 'Idle_Loop', ct: T, yaw: PI / 2, pre: lyingPre(PI / 2, lerp(-1.4, -PI / 2, k)), face: {...FACES.scared, jaw: 0.5, eye: 'wide'}});
		knife(c, false); return c;
	}
	if (T < BREAK + 0.5) {   // сквозь дыру на кухню, лицом в бок холодильника
		const k = eOut(pr(T, BREAK, 0.4));
		const c = put(st, 'hitman', L.w(lerp(0.05, 0.9, k), lerp(1.3, 1.0, k), -1.46), {clip: 'Idle_Loop', ct: T, yaw: -PI / 2, pre: (c) => { c.root.rotation.x = lerp(-1.2, 0.05, k); }, face: {...FACES.jawdrop, jaw: 0.6, eye: 'x'}});
		knife(c, false); return c;
	}
	if (T < 18.9) {   // прижат к холодильнику: лицо вплотную, ноги над полом
		const squish = T < 17.4 ? 0.0 : 0.0;
		const c = put(st, 'hitman', L.w(0.86, 0.22, -1.46), {clip: 'Idle_Loop', ct: T * 0.4, yaw: -PI / 2, s: 0.96, turn: [-0.1, 0.0, 0.0],
			pre: (c) => { c.bend(/^spine_0[123]$/, -0.12, 0, 0); c.arm('L', V(0.25, -0.5, 0.8), V(0.0, -0.9, 0.5)); c.arm('R', V(0.25, -0.5, -0.8), V(0.0, -0.9, -0.5)); },
			face: T < 15.7 ? {...FACES.scared, eye: 'wide', pupil: 0.6, sweat: 2, brow: 0.5, blink: 0, mouth: 'wavy', look: [0.0, 0.0]} : {...FACES.angry, eye: 'angry', mouth: 'gritted', brow: -0.9, blink: blinkAt(T, 2), look: [0.15, 0]}});
		void squish; knife(c, false); return c;
	}
	// завтрак: сидит на левом стуле, смотрит на тостер (голова повёрнута к задней стене)
	const gaze = T < 20.0 ? 0.5 : 1;
	const wide = T > 20.9;
	const c = put(st, 'hitman', L.w(2.25, 0, 0.3), {clip: 'Sitting_Idle_Loop', ct: T, yaw: PI / 2, turn: [-0.05, -0.55 * gaze, 0.04],
		face: wide ? {...FACES.jawdrop, jaw: 0.5, eye: 'wide', pupil: 0.55, brow: 0.8, blink: 0, look: [-0.6, 0]} : {eye: 'dot', mouth: 'o', brow: 0.4, blink: blinkAt(T, 4), look: [-0.6, 0], pupil: 1.2}});
	knife(c, false); return c;
}

// ------------------------------------------------------------------ мама
function momAt(st: Stage, L: L, T: number) {
	const ear = pr(T, 10.45, 0.5) * (1 - pr(T, 11.7, 0.4));
	const pose = (c: Char) => {
		if (T > 10.4 && T < 12.1) { c.arm('R', ry(0.5, 0.55, 0.3, 0), ry(-0.25, 0.5, 0.2, 0), ear); }
		else { c.arm('R', V(0.0, -0.4, 0.6), V(-0.1, -0.5, 0.7), 0.6); c.arm('L', V(0.05, -0.6, 0.55), V(0.0, -0.6, 0.6), 0.5); }
	};
	const c = put(st, 'mom', L.w(3.1, 0, -0.62), {clip: 'Sitting_Idle_Loop', ct: T, yaw: 0, pre: pose, turn: [0.04, T > 12.3 && T < 13.6 ? 0.18 : 0, 0],
		face: T < 10.5 ? {eye: 'half', mouth: 'flat', blink: blinkAt(T, 5, 3), look: [0, 0.5], brow: 0}
			: T < 12.3 ? {eye: 'half', mouth: 'flat', blink: blinkAt(T, 5, 3), brow: 0.2, look: [0.5, 0], browY: 0.2}
			: {eye: 'half', mouth: T > 12.4 && T < 13.4 ? 'flat' : 'smirk', talk: T > 12.4 && T < 13.4 ? talk(T) * 0.5 : 0, blink: blinkAt(T, 5, 3), brow: 0.1, look: [0.5, 0]}});
	earbud(c, T < 10.9, 1); earbud(c, T < 11.3 || T > 14, -1);
	return c;
}

const shots: Shot[] = [
	// ---------- 0.0 будильник 06:59:57 крупно ----------
	{a: 0, f: ({st, u, T}) => {
		const L = house(st, T, 'sunset_front_warm', [-0.5, 0.8, -1.3]); st.gobo({on: false});
		heroAt(st, L, T); manAt(st, L, T);
		cam(st, m3(L.w(-0.05, 0.78, -0.55), L.w(-0.18, 0.74, -0.85), eOut(u)), L.w(-0.4, 0.66, -1.55), lerp(32, 26, u), 0, 0, T);
	}},
	// ---------- 0.6 лицо на подушке: глаза распахиваются на 0.9 ----------
	{a: 0.62, in: 'zoom', f: ({st, t, T}) => {
		const L = house(st, T, 'sunset_front_warm', [-2.9, 1.1, -1.1]); st.gobo({on: false});
		const hero = heroAt(st, L, T); manAt(st, L, T);
		cam(st, L.w(-2.35 + 0.1 * t, 2.1 - 0.15 * t, 0.45), L.w(-2.9, 1.12, -1.1), 30, 0.05, T > 0.9 && T < 1.1 ? 0.05 * Math.exp(-(T - 0.9) * 10) : 0, T);
		if (T > 0.9) st.ov.shockMarks(960, 330, 110, {ang: -PI / 2});
		void hero;
	}},
	// ---------- 1.25 общий: герой садится на кровать ----------
	{a: 1.25, in: 'whipR', f: ({st, u, T}) => {
		const L = house(st, T, 'sunset_side_long', [-1.6, 1.0, -0.5], {az: 50});
		heroAt(st, L, T); manAt(st, L, T);
		cam(st, m3(L.w(1.5, 1.7, 7.5), L.w(-0.4, 1.5, 6.2), eIO(u)), L.w(-1.8, 1.0, -0.6), 40, 0, 0, T);
	}},
	// ---------- 2.54 «So does the man under your bed» — под кроватью открываются глаза ----------
	{a: cut('So', 1, 0.05), in: 'whipU', f: ({st, u, T}) => {
		const L = house(st, T, 'sunset_front_warm', [-2.4, 0.3, -1.2]); st.gobo({on: false});
		manAt(st, L, T);
		cam(st, m3(L.w(-0.35, 0.18, -0.05), L.w(-0.7, 0.2, -0.2), u), L.w(-2.3, 0.2, -1.2), 38, 0.06, T > 2.9 && T < 3.1 ? 0.04 * Math.exp(-(T - 2.9) * 9) : 0, T);
		if (T > 2.9) st.ov.shockMarks(1480, 300, 90, {ang: PI / 2});
	}},
	// ---------- 3.55 «bed.»: общий — оба в кадре, будильник звонит ----------
	{a: cut('bed'), f: ({st, u, T}) => {
		const L = house(st, T, 'sunset_low_back', [-1.8, 0.8, -0.8], {az: 150});
		heroAt(st, L, T); manAt(st, L, T);
		cam(st, m3(L.w(-0.2, 0.9, 4.4), L.w(-0.9, 0.7, 3.4), eIO(u)), L.w(-2.0, 0.6, -0.9), 36, -0.05 * u, 0, T);
		st.ov.streaks(PI / 2, 0.25 + 0.15 * Math.sin(T * 30), {n: 20});
	}},
	// ---------- 4.6 «You grab his ankle» ----------
	{a: cut('grab', 1, 0.1), in: 'whipL', f: ({st, t, u, T}) => {
		const L = house(st, T, 'sunset_rim_closeup', [-1.0, 0.6, -0.95], {az: 130});
		const h = heroAt(st, L, T); manAt(st, L, T);
		cam(st, m3(L.w(0.2, 0.35, 1.2), L.w(-0.25, 0.5, 0.6), eOut(u)), L.w(-0.95, 0.45, -0.95), 42, 0.08, 0, T);
		keepHead(st, h, 0.06, 0.1); void t;
	}},
	// ---------- 5.5 раскрутил и швырнул ----------
	{a: 5.5, in: 'zoom', f: ({st, t, u, T}) => {
		const L = house(st, T, 'sunset_side_long', [-0.4, 1.0, -1.1], {az: 80});
		heroAt(st, L, T); manAt(st, L, T);
		cam(st, m3(L.w(-0.9, 1.3, 3.8), L.w(0.0, 1.2, 3.3), eIO(u)), L.w(-0.3, 1.0, -1.2), 40, 0.12 * u, 0, T);
		st.ov.streaks(0, 0.5 * u, {n: 30}); void t;
	}},
	// ---------- 6.15 удар в стену: кадр-удар, дыра, пыль ----------
	{a: BREAK - 0.03, f: ({st, t, T}) => {
		const L = house(st, T, 'sunset_side_long', [0.2, 1.0, -1.4], {az: 70});
		heroAt(st, L, T); const man = manAt(st, L, T);
		const f = Math.floor((T - BREAK) * 30 + 1e-3), card = f >= 0 && f < 3;
		cam(st, card ? L.w(-1.6 + f * 0.25, 1.0, 1.6 - f * 0.2) : L.w(-2.2 + 0.5 * (T - BREAK), 1.25, 3.2), card ? L.w(0.0, 1.1, -1.45) : L.w(0.5, 1.1, -1.4), card ? 50 - f * 4 : 44, card ? 0.12 - f * 0.1 : -0.03, !card ? 0.09 * Math.exp(-(T - BREAK) * 5) : 0, T);
		const hp = st.ov.P(V(HOUSE, 1.1, -1.45));
		const ph = impactSeq(st, T - BREAK, {x: hp[0], y: hp[1], cards: 3, seed: 5, rays: 1.2});
		if (ph !== 'card' && T >= BREAK) {
			const h = T - BREAK, G = L.v(0, 0, -1.5);
			st.ov.dust(G, h, {radius: 2.4, size: 0.4, life: 1.4, seed: 3, rise: 0.4});
			st.ov.debris(G, h, {n: 26, speed: 3.4, up: 4.2, size: 0.07, life: 1.3, seed: 8});
			st.ov.shock(L.v(0, 0.05, -1.45), h, {radius: 3.2, life: 0.5});
		}
		void t; void man;
	}},
	// ---------- 6.8 пыль оседает: герой отряхивает руки, шагает к дыре ----------
	{a: 6.75, in: 'whipR', f: ({st, u, T}) => {
		const L = house(st, T, 'sunset_front_warm', [0.3, 1.0, -1.4]);
		heroAt(st, L, T); manAt(st, L, T);
		cam(st, m3(L.w(-1.3, 1.1, 2.4), L.w(-0.3, 1.2, 2.2), eOut(u)), L.w(0.3, 1.1, -1.4), 36, 0, 0, T);
		const G = L.v(0.1, 0, -1.4); st.ov.dust(G, T - 6.75 + 0.6, {radius: 1.8, size: 0.3, life: 1.3, seed: 9, rise: 0.3});
	}},
	// ---------- 7.16 «and pin his head against the refrigerator with your knee» ----------
	{a: cut('pin', 1, 0.06), in: 'whipL', f: ({st, u, T}) => {
		const L = house(st, T, 'sunset_side_long', [0.9, 1.2, -1.45], {az: 60});
		const h = heroAt(st, L, T); manAt(st, L, T);
		cam(st, m3(L.w(0.2, 1.2, 3.0), L.w(0.35, 1.3, 2.2), eOut(u)), L.w(0.75, 1.2, -1.45), 38, 0, 0, T);
		keepHead(st, h, 0.06, 0.05);
		if (T > 7.9) st.ov.sweat(1050, 380, 30, T - 7.9);
	}},
	// ---------- 8.45 крупно: лицо киллера впечатано в холодильник, колено героя в кадре ----------
	{a: cut('refrigerator', 1, 0.1) + 0.12, f: ({st, u, T}) => {
		const L = house(st, T, 'sunset_front_warm', [0.9, 1.4, -1.45]); st.gobo({on: false});
		heroAt(st, L, T); const m = manAt(st, L, T);
		const hp = m.headPos();
		cam(st, [hp.x - 0.5 + 0.12 * u, hp.y + 0.04, hp.z + 0.95 - 0.12 * u], [hp.x + 0.05, hp.y - 0.02, hp.z], 30, 0.05, 0, T);
		keepHead(st, m, 0.07, 0.05);
		st.ov.shockMarks(1500, 250, 100, {ang: -PI / 2}); if (T > 9.1) st.ov.sweat(1150, 420, 26, T - 9.1);
	}},
	// ---------- 9.6 пауза: герой невозмутимо стоит, колено всё ещё там; выдох ----------
	{a: 9.62, in: 'whipU', f: ({st, u, T}) => {
		const L = house(st, T, 'sunset_rim_closeup', [0.5, 1.2, -1.45], {az: 120});
		const h = heroAt(st, L, T); manAt(st, L, T);
		const hp = h.headPos();
		cam(st, [hp.x - 0.85 + 0.15 * u, hp.y + 0.1, hp.z + 1.45 - 0.2 * u], [hp.x + 0.1, hp.y - 0.05, hp.z], 34, -0.04, 0, T);
		keepHead(st, h, 0.06, 0.1);
	}},
	// ---------- 10.16 «Your mom takes one earbud out» ----------
	{a: cut('mom', 1, 0.2), in: 'whipL', f: ({st, u, T}) => {
		const L = house(st, T, 'sunset_front_warm', [3.1, 1.2, -0.6]); st.gobo({on: false});
		const mom = momAt(st, L, T);
		const hp = mom.headPos();
		cam(st, m3([hp.x - 0.7, hp.y + 0.1, hp.z + 1.9], [hp.x - 0.45, hp.y + 0.1, hp.z + 1.4], eOut(u)), [hp.x, hp.y - 0.04, hp.z], 32, 0.02, 0, T);
		keepHead(st, mom, 0.07, 0.15);
	}},
	// ---------- 11.5 общий кухни: мама, и сквозь дыру на заднем плане герой всё ещё держит киллера ----------
	{a: 11.5, in: 'whipR', f: ({st, u, T}) => {
		const L = house(st, T, 'sunset_side_long', [2.0, 1.0, -0.8], {az: 55});
		heroAt(st, L, T); manAt(st, L, T); momAt(st, L, T);
		cam(st, m3(L.w(5.2, 1.5, 5.8), L.w(4.0, 1.4, 5.0), eIO(u)), L.w(1.9, 1.0, -1.0), 38, 0, 0, T);
	}},
	// ---------- 12.3 «Do you know this man?» ----------
	{a: cut('Do', 1, 0.05), in: 'whipU', f: ({st, u, T}) => {
		const L = house(st, T, 'sunset_front_warm', [3.1, 1.2, -0.6]); st.gobo({on: false});
		const mom = momAt(st, L, T);
		const hp = mom.headPos();
		cam(st, m3([hp.x + 0.4, hp.y + 0.05, hp.z + 1.15], [hp.x + 0.25, hp.y + 0.03, hp.z + 0.8], eOut(u)), [hp.x, hp.y, hp.z], 30, -0.03, 0, T);
		keepHead(st, mom, 0.07, 0.15);
	}},
	// ---------- 13.35 «Unfortunately, yes.» — герой вздыхает ----------
	{a: 13.3, f: ({st, t, u, T}) => {
		const L = house(st, T, 'sunset_front_warm', [0.5, 1.3, -1.45]); st.gobo({on: false});
		const h = heroAt(st, L, T); manAt(st, L, T);
		const hp = h.headPos();
		cam(st, [hp.x - 0.7 + 0.2 * u, hp.y + 0.05, hp.z + 1.25 - 0.2 * u], [hp.x + 0.08, hp.y - 0.03, hp.z], 30, 0.03, 0, T);
		keepHead(st, h, 0.06, 0.08); void t;
	}},
	// ---------- 15.4 киллер глядит со злобой (на фоне колено) ----------
	{a: 15.35, in: 'whipL', f: ({st, u, T}) => {
		const L = house(st, T, 'sunset_rim_closeup', [0.9, 1.3, -1.45], {az: 140});
		heroAt(st, L, T); const m = manAt(st, L, T);
		const hp = m.headPos();
		cam(st, [hp.x - 0.35 - 0.1 * u, hp.y + 0.12, hp.z + 1.0 - 0.18 * u], [hp.x + 0.05, hp.y, hp.z], 30, -0.05, 0, T);
		keepHead(st, m, 0.07, 0.05);
	}},
	// ---------- 16.4 «416 times»: меловой счётчик на кухонной стене ----------
	{a: 16.38, in: 'whipR', f: ({st, t, u, T}) => {
		const L = house(st, T, 'sunset_front_warm', [2.6, 1.3, -1.4]); st.gobo({on: false});
		heroAt(st, L, T); manAt(st, L, T);
		cam(st, m3(L.w(2.9, 1.35, 3.2), L.w(2.7, 1.3, 2.4), eOut(u)), L.w(2.7, 1.2, -1.2), 40, 0, 0, T);
		const n = Math.floor(clamp((T - 16.45) / 0.9) * 80);
		tally(st, 1140, 170, 7, n, 60, 80, 4);
		if (T > 17.62 - 0.05) wchalk(st, '416', [HOUSE + 3.0, 1.4, -1.9], 330, back(pr(T, 17.55, 0.2)), {dx: 0, dy: 40});
		void t;
	}},
	// ---------- 17.85 «times.» — мелом рисуются смерти героя (x_x) ----------
	{a: 17.85, in: 'flash', f: ({st, t, T}) => {
		const L = house(st, T, 'sunset_front_warm', [2.6, 1.3, -1.4]); st.gobo({on: false});
		heroAt(st, L, T); manAt(st, L, T);
		cam(st, L.w(3.0, 1.3, 3.8 - 0.4 * t), L.w(2.9, 1.2, -1.0), 42, 0, 0, T);
		const pose = [POSES.squat, POSES.strain, POSES.jump];
		for (let i = 0; i < 3; i++) {
			const s0 = 17.85 + i * 0.32, k = eOut(pr(T, s0, 0.16));
			if (k <= 0) continue;
			const px = 420 + i * 540, py = 930;
			st.ov.chalkFigure(pose[i], px, py, 520, k, {face: 'strain', lw: 12, bulk: 1.0, seed: 3 + i});
			st.ov.chalkText('X_X', px, py - 560, 120, back(pr(T, s0 + 0.1, 0.12)), {rot: 0.08 - i * 0.06});
		}
	}},
	// ---------- 18.92 «judging by the way he's looking at the toaster»: завтрак, киллер смотрит на тостер ----------
	{a: cut('judging', 1, 0.05), in: 'whipU', f: ({st, u, T}) => {
		const L = house(st, T, 'sunset_front_warm', [2.4, 1.1, 0.0]); st.gobo({on: false});
		const m = manAt(st, L, T); momAt(st, L, T); heroAt(st, L, T);
		const hp = m.headPos();
		cam(st, m3([hp.x + 1.1, hp.y + 0.1, hp.z + 1.55], [hp.x + 0.85, hp.y + 0.08, hp.z + 1.25], eOut(u)), [hp.x - 0.05, hp.y - 0.03, hp.z], 32, 0.02, 0, T);
		keepHead(st, m, 0.07, 0.05);
	}},
	// ---------- 20.0 тостер крупно: два ломтика ждут, на 20.9 выстреливают ----------
	{a: cut('toaster', 1, 0.2), in: 'whipR', f: ({st, u, T}) => {
		const L = house(st, T, 'sunset_rim_closeup', [3.2, 1.1, -1.6], {az: 130});
		manAt(st, L, T);
		cam(st, m3(L.w(3.65, 1.25, -0.6), L.w(3.45, 1.2, -0.85), eIO(u)), L.w(3.2, 1.05, -1.6), 30, -0.04, T > 20.9 && T < 21.1 ? 0.05 * Math.exp(-(T - 20.9) * 9) : 0, T);
		if (T > 20.9) { st.ov.sparks(L.v(3.2, 1.2, -1.6), T - 20.9, {n: 10, speed: 700, len: 40}); st.ov.star(1020, 500, 26, {}); }
	}},
	// ---------- 20.95 реакция киллера: первое утро на Земле ----------
	{a: 20.95, f: ({st, u, T}) => {
		const L = house(st, T, 'sunset_front_warm', [2.3, 1.1, 0.3]); st.gobo({on: false});
		const m = manAt(st, L, T);
		const hp = m.headPos();
		cam(st, [hp.x + 0.62 - 0.1 * u, hp.y + 0.05, hp.z + 0.95 - 0.12 * u], [hp.x, hp.y - 0.02, hp.z], 30, 0.04, 0, T);
		keepHead(st, m, 0.07, 0.05);
		st.ov.shockMarks(1380, 250, 120, {ang: -PI / 2});
	}},
	// ---------- 22.1 «on earth.»: общий завтрак, киллер в восторге, мама и герой невозмутимы ----------
	{a: cut('earth', 1, 0.15), in: 'whipL', f: ({st, u, T}) => {
		const L = house(st, T, 'sunset_side_long', [3.0, 1.0, 0.2], {az: 60});
		manAt(st, L, T); momAt(st, L, T); heroAt(st, L, T);
		cam(st, m3(L.w(5.6, 1.7, 5.2), L.w(4.6, 1.5, 4.4), eIO(u)), L.w(2.9, 1.0, 0.0), 40, 0, 0, T);
	}},
];
export const act1: Shot[] = shots.map(driftWrap({})).map(qaWrap);
void lerp; void at;
