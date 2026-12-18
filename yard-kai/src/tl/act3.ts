// Акт 3 (42.58–61.9 с): зал Дюка Доусона, рекорд, деньги, $0, герой смотрит видео с неудачником.
import type {Shot} from './common';
import {put, pr, m3, PI, P2} from './common';
import {cam, driftWrap} from './drift';
import {qaWrap} from './qa';
import {V, eOut, eIO, back} from '../engine/core';
import {FACES} from '../engine/face';
import {impactSeq} from '../engine/fx';
import type {Stage} from '../engine/stage';
import type {Char} from '../engine/char';
import {cut, at} from '../kit/words';
import {keepHead} from '../kit/frame';
import {useHouse} from '../film/sets/house';
import {useGym, GYM_RECORD_AT} from '../film/sets/gym';
import {POSES} from '../engine/chalkfig';
import {HOUSE, GYM, at3, blinkAt, lightHero, gloves, tally, wchalk} from './yk';

const gy = (st: Stage, T: number, preset: string, f: number[], o: any = {}) => { st.lightShot(preset as any, {focus: at3(GYM, f[0], f[1], f[2]), ...o}); return useGym(st, T); };
type G = ReturnType<typeof useGym>;
const BAG = [-7.5, 0, -9];
const duke = (st: Stage, L: G, T: number, p: number[], yaw: number, o: any = {}) => {
	const c = put(st, 'duke', L.w(p[0], p[1], p[2]), {clip: o.clip ?? 'Idle_Loop', ct: o.ct ?? T, yaw, s: 1.18, wide: 1.25, face: {...FACES.smug, blink: blinkAt(T, 2), ...(o.face ?? {})}, pre: o.pre, turn: o.turn});
	gloves(c, true, '#d8283a'); return c;
};
const punch = (T: number, a: number) => (c: Char) => { const k = Math.max(0, Math.sin(((T - a) * 7) % PI)); c.arm('R', V(0.2, 0.2 * k, 0.9 * k + 0.2), V(0.1, 0, 0.95 * k + 0.1), k); };
const cashRain = (st: Stage, T: number, a: number, n: number, seed = 1) => {
	for (let i = 0; i < n; i++) {
		const h = T - (a + i * 0.045); if (h < 0 || h > 1.6) continue;
		st.ov.text('$', 160 + ((i * 197 + seed * 53) % 1600) + Math.sin(h * 6 + i) * 46, -80 + h * 760 + (i % 3) * 30, 120 + (i % 3) * 20, {stroke: '#17132a', sw: 14, color: '#6fe08a', rot: Math.sin(h * 5 + i) * 0.5});
	}
};
const phoneFrame = (st: Stage, T: number) => {   // рамка телефона/«REC»
	const c = '#f4efe4';
	for (const [x, y, dx, dy] of [[90, 90, 1, 1], [1830, 90, -1, 1], [90, 990, 1, -1], [1830, 990, -1, -1]]) st.ov.chalk([[x, y + 110 * dy], [x, y], [x + 110 * dx, y]], 1, {w: 8, color: c, seed: 3});
	if (Math.floor(T * 2) % 2 === 0) st.ov.circle(150, 150, 14, 14, 1, {w: 14, color: '#ff3a3a', seed: 2});
	st.ov.text('REC', 215, 168, 54, {stroke: '#17132a', sw: 7, color: '#ff6a6a'});
};

const shots: Shot[] = [
	// ---------- 42.58 «Across town»: зал снаружи/общий, мел-стрелка ----------
	{a: 42.58, in: 'whipR', f: ({st, u, T}) => {
		const L = gy(st, T, 'sunset_side_long', [0, 1.5, -6], {az: 60});
		duke(st, L, T, [-3, 0, -2], PI * 0.8);
		cam(st, m3(L.w(8.5, 3.4, 8.0), L.w(5.5, 2.8, 6.5), eOut(u)), L.w(0, 1.6, -6), 46, 0, 0, T);
		const k = eOut(pr(T, 42.7, 0.4)); if (k > 0) st.ov.chalkText('ACROSS TOWN', 960, 190, 125, k, {rot: -0.03});
	}},
	// ---------- 43.64 «heavyweight»: Дюк снизу бьёт грушу ----------
	{a: cut('heavyweight', 1, 0.05), in: 'whipL', f: ({st, u, T}) => {
		const L = gy(st, T, 'sunset_low_back', [-7, 1.4, -8.5]);
		const d = duke(st, L, T, [BAG[0] + 1.3, 0, BAG[2] + 0.6], -PI / 2 - 0.3, {clip: 'Punch_Cross', ct: T * 1.1, face: {...FACES.angry}});
		cam(st, m3(L.w(-5.6, 0.45, -5.6), L.w(-5.9, 0.6, -6.2), eIO(u)), L.w(-7.0, 1.7, -8.8), 40, 0.05, 0, T); keepHead(st, d, 0.06, 0.15);
	}},
	// ---------- 44.16 «named Duke Dawson»: крупно лицо, мел DUKE / DAWSON ----------
	{a: cut('named', 1, 0.05), in: 'zoom', f: ({st, u, T}) => {
		const L = gy(st, T, 'sunset_rim_closeup', [-5, 1.9, -6], {az: 100});
		const d = duke(st, L, T, [-5, 0, -6], 0.1, {face: {...FACES.smug, brow: -0.8}});
		const hp = d.headPos();
		cam(st, [hp.x + 0.5 - 0.1 * u, hp.y - 0.1, hp.z + 1.3 - 0.2 * u], [hp.x, hp.y - 0.02, hp.z], 32, -0.04, 0, T); keepHead(st, d, 0.07, 0.1);
		st.ov.chalkText('DUKE', 500, 240, 150, eOut(pr(T, at('Duke'), 0.25)), {rot: -0.05});
		st.ov.chalkText('DAWSON', 1440, 880, 150, eOut(pr(T, at('Dawson'), 0.25)), {rot: 0.04});
	}},
	// ---------- 45.2 «getting ready»: разминка, бинтует руки, шея хрустит ----------
	{a: cut('is', 5, 0.05) > 0 ? 45.2 : 45.2, in: 'whipU', f: ({st, u, T}) => {
		const L = gy(st, T, 'sunset_front_warm', [-2, 1.3, 0.5]); st.gobo({on: false});
		const d = duke(st, L, T, [-2, 0, 0.5], PI * 0.95, {clip: 'Idle_Loop', turn: [0.0, Math.sin(T * 6) * 0.15, 0]});
		cam(st, m3(L.w(-0.8, 1.5, 4.8), L.w(-1.3, 1.5, 4.0), eOut(u)), L.w(-2, 1.4, 0.5), 38, 0, 0, T); keepHead(st, d, 0.07, 0.1);
	}},
	// ---------- 46.0 «break the world record»: табло (рекорд загорается на 46.8) ----------
	{a: cut('break', 1, 0.05), in: 'whipR', f: ({st, u, T}) => {
		const L = gy(st, T, 'sunset_front_warm', [7, 2.8, -14]); st.gobo({on: false});
		cam(st, m3(L.w(3.5, 2.4, -5.0), L.w(5.2, 2.7, -8.5), eIO(u)), L.w(7.2, 2.9, -14.7), 36, 0.03, 0, T);
		if (T > GYM_RECORD_AT) st.ov.sparks(L.v(7.2, 2.9, -14.5), T - GYM_RECORD_AT, {n: 14, speed: 600, len: 40});
	}},
	// ---------- 47.14 «consecutive first round knockouts»: мел-тальки KO ----------
	{a: cut('for', 6, 0.05) > 0 ? 47.14 : 47.14, f: ({st, u, T}) => {
		const L = gy(st, T, 'sunset_front_warm', [0, 1.5, -10]); st.gobo({on: false});
		duke(st, L, T, [-1, 0, -6.5], PI * 0.7, {face: {...FACES.grin}});
		cam(st, m3(L.w(-1.8, 1.4, -2.0), L.w(-0.2, 1.5, -2.8), eIO(u)), L.w(0, 1.4, -9), 42, 0, 0, T);
		const n = Math.floor(Math.min(1, (T - 47.2) / 2.1) * 20); if (n > 0) tally(st, 240, 180, 4, n, 70, 100, 5);
		st.ov.chalkText('KO', 1560, 300, 220, eOut(pr(T, at('knockouts'), 0.3)), {rot: -0.08});
	}},
	// ---------- 49.1 «exhibition fights»: соперник на полу, судья считает ----------
	{a: cut('exhibition', 1, 0.05), in: 'whipL', f: ({st, u, T}) => {
		const L = gy(st, T, 'sunset_side_long', [0, 1.0, -5], {az: 70});
		duke(st, L, T, [-1.2, 0.9, -5], PI / 2, {face: {...FACES.smug}});
		const v = put(st, 'victim', L.w(1.1, 0.95, -5.0), {clip: 'Idle_Loop', ct: T * 0.2, yaw: -PI / 2, face: {eye: 'x', mouth: 'wavy', blink: 0}, pre: (c) => { c.root.rotation.order = 'YXZ'; c.root.rotation.x = -PI / 2; c.root.rotation.y = -PI / 2; }});
		void v;
		cam(st, m3(L.w(-2.2, 2.2, 3.4), L.w(1.0, 2.0, 3.4), eIO(u)), L.w(0, 1.4, -5), 40, 0, 0, T);
		const k = eOut(pr(T, 49.6, 0.3)); if (k > 0) st.ov.chalkText('1… 2… 3…', 960, 190, 120, k, {rot: 0.03});
	}},
	// ---------- 50.72 «Every guy who lasts three minutes»: часы 3:00 ----------
	{a: cut('Every', 1, 0.05), in: 'whipU', f: ({st, u, T}) => {
		const L = gy(st, T, 'sunset_front_warm', [0, 1.5, -5]); st.gobo({on: false});
		put(st, 'victim', L.w(0.4, 0.95, -5), {clip: 'Idle_Loop', ct: T, yaw: PI, face: {...FACES.scared}});
		cam(st, m3(L.w(0.3, 2.0, 3.2), L.w(0.0, 1.7, 2.4), eOut(u)), L.w(0.4, 1.5, -5), 38, 0, 0, T);
		st.ov.chalkText('3:00', 960, 250, 230, eOut(pr(T, at('three'), 0.3)), {rot: -0.04});
	}},
	// ---------- 52.4 «gets 800 bucks»: дождь денег ----------
	{a: cut('gets', 1, 0.05), in: 'zoom', f: ({st, u, T}) => {
		const L = gy(st, T, 'sunset_front_warm', [0, 1.5, 1]); st.gobo({on: false});
		put(st, 'victim', L.w(0, 0, 0.8), {clip: 'Idle_Loop', ct: T, yaw: PI, face: {...FACES.shocked, eye: 'star', blink: 0}});
		cam(st, m3(L.w(0.3, 1.5, 4.2), L.w(0.1, 1.5, 3.2), eOut(u)), L.w(0, 1.4, 0.8), 36, 0.04, 0, T);
		cashRain(st, T, at('800', 2) - 0.3, 24, 7);
		st.ov.chalkText('$800', 960, 870, 240, eOut(pr(T, at('800', 2), 0.25)), {rot: -0.05});
	}},
	// ---------- 54.36 «So far»: Дюк позирует, надувает грудь ----------
	{a: cut('So', 3, 0.05) > 0 ? 54.3 : 54.3, in: 'whipR', f: ({st, u, T}) => {
		const L = gy(st, T, 'sunset_rim_closeup', [-6, 1.6, 0], {az: 110});
		const d = duke(st, L, T, [-6, 0, 0], PI * 0.5, {face: {...FACES.smug}, pre: (c) => { c.arm('R', V(0.8, 0.5, 0.2), V(0.1, 0.9, 0.3), 1); c.arm('L', V(-0.8, 0.5, 0.2), V(-0.1, 0.9, 0.3), 1); }});
		cam(st, m3(L.w(-2.4, 1.5, 3.4), L.w(-3.2, 1.6, 2.6), eIO(u)), L.w(-6, 1.5, 0), 40, 0, 0, T); keepHead(st, d, 0.07, 0.1);
	}},
	// ---------- 55.18 «Duke has spent $0»: касса выплат, мел $0, паутина ----------
	{a: cut('Duke', 2, 0.05), in: 'whipL', f: ({st, u, T}) => {
		const L = gy(st, T, 'sunset_front_warm', [-4, 1.0, 3.8]); st.gobo({on: false});
		cam(st, m3(L.w(-2.8, 1.5, 6.6), L.w(-3.6, 1.3, 5.6), eIO(u)), L.w(-4, 0.9, 3.8), 34, 0, 0, T);
		st.ov.chalkText('$0', 960, 760, 300, eOut(pr(T, at('0'), 0.25)), {rot: -0.05});
	}},
	// ---------- 56.2 «You watch a video»: герой на кровати с телефоном ----------
	{a: cut('You', 3, 0.05), in: 'flash', f: ({st, u, T}) => {
		st.lightShot('room_lamp_warm' as any, {focus: at3(HOUSE, -2.2, 0.9, -0.8)});
		const L = useHouse(st, T);
		const c = put(st, 'you', L.w(-1.9, 0.32, -0.9), {clip: 'Sitting_Idle_Loop', ct: T, yaw: 0.35, face: {...FACES.determined, look: [0.1, -0.2], blink: blinkAt(T, 2)}, pre: (c) => { c.arm('R', V(0.1, -0.2, 0.9), V(0.1, 0.4, 0.8), 1); }});
		lightHero(c);
		cam(st, m3(L.w(-0.6, 1.5, 2.8), L.w(-1.0, 1.4, 2.4), eOut(u)), L.w(-1.9, 0.9, -0.9), 36, 0.02, 0, T); keepHead(st, c, 0.07, 0.1);
	}},
	// ---------- 57.62 «video»: видео в рамке — неудачник в зале, перчатки на руках ----------
	{a: cut('video', 1, 0.05), in: 'whipR', f: ({st, u, T}) => {
		const L = gy(st, T, 'overcast_soft_key', [3, 1.0, 1]);
		const v = put(st, 'victim', L.w(3, 0, 1.0), {clip: 'Idle_Loop', ct: T, yaw: PI * 1.1, face: {...FACES.worried, blink: blinkAt(T, 3)}});
		gloves(v, T > 58.0, '#3f8fd0');
		cam(st, m3(L.w(4.4, 1.5, 4.6), L.w(3.6, 1.4, 4.0), eOut(u)), L.w(3, 1.0, 1.0), 38, 0.03, 0, T); phoneFrame(st, T); void back;
	}},
	// ---------- 58.52 «last opponent trying»: он тянется к полу ----------
	{a: cut('opponent', 1, 0.05), f: ({st, u, T}) => {
		const L = gy(st, T, 'overcast_soft_key', [3, 0.4, 1]);
		const v = put(st, 'victim', L.w(3, 0, 1.0), {clip: 'Idle_Loop', ct: T, yaw: PI * 1.1, face: {...FACES.strain, blink: 0}, pre: (c) => { c.bend(/^spine_0[123]$/, 0.7 * eOut(u), 0, 0); c.arm('R', V(0.1, -1, 0.8), V(0.1, -1, 0.4), 1); }});
		gloves(v, true, '#3f8fd0');
		cam(st, m3(L.w(4.6, 1.2, 3.8), L.w(3.8, 0.9, 3.4), eIO(u)), L.w(3, 0.5, 1.2), 34, -0.03, 0, T); phoneFrame(st, T);
	}},
	// ---------- 59.3 «pick up his mouth guard»: капа на полу, перчатка не берёт, мел-стрелки ----------
	{a: cut('pick', 1, 0.05), in: 'zoom', f: ({st, u, T}) => {
		const L = gy(st, T, 'overcast_close', [3, 0.1, 1.4]);
		const v = put(st, 'victim', L.w(3, 0, 0.9), {clip: 'Idle_Loop', ct: T, yaw: PI * 1.1, face: {...FACES.strain, blink: 0}, pre: (c) => { c.bend(/^spine_0[123]$/, 0.8, 0, 0); c.arm('R', V(0.1 + 0.08 * Math.sin(T * 14), -1, 0.9), V(0.1, -1, 0.5), 1); }});
		gloves(v, true, '#3f8fd0');
		cam(st, m3(L.w(4.0, 0.9, 3.4), L.w(3.5, 0.5, 2.6), eOut(u)), L.w(3.2, 0.1, 1.5), 28, 0.04, 0, T); phoneFrame(st, T);
		const k = eOut(pr(T, at('mouth'), 0.25)); if (k > 0) st.ov.chalkText('MOUTH GUARD', 960, 940, 90, k, {rot: -0.03});
	}},
	// ---------- 60.4 «with boxing gloves on»: общий, он гонится за капой, она скользит ----------
	{a: cut('with', 4, 0.05) > 0 ? 60.2 : 60.2, f: ({st, u, T}) => {
		const L = gy(st, T, 'overcast_soft_key', [3, 1.0, 1]);
		const v = put(st, 'victim', L.w(3 + Math.sin(T * 5) * 0.3, 0, 1.0), {clip: 'Idle_Loop', ct: T, yaw: PI * 1.1, face: {...FACES.scared, blink: 0}, pre: (c) => { c.bend(/^spine_0[123]$/, 0.6, 0, 0); }});
		gloves(v, true, '#3f8fd0');
		cam(st, m3(L.w(5.0, 1.8, 5.0), L.w(4.4, 1.6, 4.4), eIO(u)), L.w(3, 0.8, 1), 40, 0, 0, T); phoneFrame(st, T);
		st.ov.chalkText('GLOVES ON', 960, 190, 120, eOut(pr(T, at('gloves'), 0.25)), {rot: 0.03});
	}},
];
void POSES; void wchalk; void P2; void V; void impactSeq; void gloves;
export const act3: Shot[] = shots.map(driftWrap({})).map(qaWrap);
