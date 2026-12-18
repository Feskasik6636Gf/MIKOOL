// Акт 2 (22.9–42.58 с): «три ночи назад» (воспоминание в спальне) и боулинг, деньги, удар, Эдди, «останься на ногах».
import type {Shot} from './common';
import {put, pr, m3, PI, P2} from './common';
import {cam, driftWrap} from './drift';
import {qaWrap} from './qa';
import {V, eOut, eIO, back, lerp} from '../engine/core';
import {FACES} from '../engine/face';
import {impactSeq} from '../engine/fx';
import type {Stage} from '../engine/stage';
import type {Char} from '../engine/char';
import {cut, at} from '../kit/words';
import {keepHead} from '../kit/frame';
import {useHouse, FLASH_A} from '../film/sets/house';
import {useBowling} from '../film/sets/bowling';
import {HOUSE, BOWL, at3, blinkAt, lightHero, gloves, wchalk} from './yk';

const hs = (st: Stage, T: number, preset: string, f: number[], o: any = {}) => { st.lightShot(preset as any, {focus: at3(HOUSE, f[0], f[1], f[2]), ...o}); return useHouse(st, T); };
const bw = (st: Stage, T: number, preset: string, f: number[], o: any = {}) => { st.lightShot(preset as any, {focus: at3(BOWL, f[0], f[1], f[2]), ...o}); return useBowling(st, T); };
const lying = (c: Char) => { c.root.rotation.order = 'YXZ'; c.root.rotation.y = PI / 2; c.root.rotation.x = -PI / 2; };
const asleep = (st: Stage, L: ReturnType<typeof useHouse>, T: number) => {
	const c = put(st, 'you', L.w(-1.15, 0.92, -1.12), {clip: 'Idle_Loop', ct: T * 0.2, yaw: PI / 2, pre: lying, face: {eye: 'closed', mouth: 'flat', blink: 1}});
	lightHero(c); return c;
};
const circle = (st: Stage, cx: number, cy: number, r: number, k: number, seed = 1) => {
	const pts: [number, number][] = []; for (let i = 0; i <= 28; i++) { const a = -PI / 2 + (i / 28) * PI * 2.12; pts.push([cx + Math.cos(a) * r * (1 + 0.04 * Math.sin(i)), cy + Math.sin(a) * r * 0.8]); }
	st.ov.chalk(pts, k, {w: 9, seed});
};
// персонажи боулинга
const worker = (st: Stage, L: ReturnType<typeof useBowling>, T: number, p: number[], yaw: number, face: any = {}, clip = 'Idle_Loop') => {
	const c = put(st, 'youWork', L.w(p[0], p[1], p[2]), {clip, ct: T, yaw, face: {blink: blinkAt(T, 1), ...face}}); lightHero(c); return c;
};
const uncleAt = (st: Stage, L: ReturnType<typeof useBowling>, T: number, face: any = {}) => put(st, 'uncle', L.w(-7.6, 0, 0.0), {clip: 'Idle_Loop', ct: T, yaw: PI * 0.85, face: {...FACES.calm, blink: blinkAt(T, 4), ...face}});
const eddieAt = (st: Stage, L: ReturnType<typeof useBowling>, T: number, p: number[], yaw: number, face: any = {}) => put(st, 'eddie', L.w(p[0], p[1], p[2]), {clip: 'Idle_Loop', ct: T, yaw, face: {...FACES.happy, blink: blinkAt(T, 5), ...face}});
const cashRain = (st: Stage, T: number, a: number, n: number, seed = 1) => {
	for (let i = 0; i < n; i++) {
		const s0 = a + i * 0.05, h = T - s0; if (h < 0 || h > 1.6) continue;
		const x = 160 + ((i * 197 + seed * 53) % 1600), y = -80 + h * 760 + (i % 3) * 30;
		st.ov.text('$', x + Math.sin(h * 6 + i) * 46, y, 120 + (i % 3) * 20, {stroke: '#17132a', sw: 14, color: '#6fe08a', rot: Math.sin(h * 5 + i) * 0.5});
	}
};

const shots: Shot[] = [
	// ---------- 22.9 флэшбек: спальня, герой спит, мел «3 NIGHTS AGO» ----------
	{a: FLASH_A, in: 'flash', f: ({st, u, T}) => {
		const L = hs(st, T, 'overcast_soft_key', [-2.2, 1.0, -0.5]); st.gobo({on: false});
		asleep(st, L, T);
		cam(st, m3(L.w(-0.4, 1.9, 3.8), L.w(-1.0, 1.7, 3.2), eIO(u)), L.w(-2.3, 0.9, -0.6), 40, 0, 0, T);
		const k = eOut(pr(T, 23.34, 0.4)); if (k > 0) st.ov.chalkText('3 NIGHTS AGO', 960, 190, 120, k, {rot: -0.03});
	}},
	// ---------- 24.34 «самая опасная вещь в спальне»: куча белья ----------
	{a: cut('most', 1, 0.05), in: 'whipR', f: ({st, u, T}) => {
		const L = hs(st, T, 'overcast_close', [-3.7, 0.5, 1.55], {az: 100});
		asleep(st, L, T);
		cam(st, m3(L.w(-2.4, 0.5, 3.3), L.w(-2.9, 0.55, 3.0), eIO(u)), L.w(-3.7, 0.4, 1.55), 34, 0.05, 0, T);
		const k = eOut(pr(T, at('dangerous'), 0.25)); if (k > 0) wchalk(st, 'DANGER!', L.w(-3.7, 1.1, 1.55), 120, k, {dy: -120, rot: -0.08});
	}},
	// ---------- 26.7 «pile of laundry» — медленный наезд, носок шевелится ----------
	{a: cut('pile', 1, 0.05), f: ({st, u, T}) => {
		const L = hs(st, T, 'overcast_close', [-3.7, 0.4, 1.55], {az: 60});
		cam(st, m3(L.w(-2.9, 0.9, 2.9), L.w(-3.3, 0.55, 2.3), eIO(u)), L.w(-3.7, 0.35, 1.55), 30, -0.04, 0, T);
	}},
	// ---------- 27.48 «fork»: вилка торчит из кучи, мел-круг ----------
	{a: cut('fork', 1, 0.5), in: 'zoom', f: ({st, u, T}) => {
		const L = hs(st, T, 'overcast_close', [-3.7, 0.6, 1.55], {az: 80});
		cam(st, m3(L.w(-3.2, 0.9, 2.4), L.w(-3.55, 0.75, 1.95), eOut(u)), L.w(-3.7, 0.62, 1.55), 26, 0.06, T > at('fork') ? 0.04 * Math.exp(-(T - at('fork')) * 8) : 0, T);
		const k = eOut(pr(T, at('fork') - 0.05, 0.3)); if (k > 0) { const q = P2(st, L.w(-3.7, 0.65, 1.55)); circle(st, q[0], q[1], 150, k, 4); }
	}},
	// ---------- 28.56 «You're 17»: боулинг, герой в форме, мел 17 ----------
	{a: cut("You're", 1, 0.04), in: 'whipL', f: ({st, u, T}) => {
		const L = bw(st, T, 'overcast_soft_key', [-1.6, 1.2, 1.5]);
		const c = worker(st, L, T, [-1.6, 0, 1.6], PI, {...FACES.calm});
		cam(st, m3(L.w(-0.4, 1.3, 5.6), L.w(-1.0, 1.35, 4.6), eOut(u)), L.w(-1.6, 1.15, 1.6), 36, 0, 0, T);
		keepHead(st, c, 0.07, 0.1);
		const k = eOut(pr(T, at('17'), 0.3)); if (k > 0) st.ov.chalkText('17', 1520, 300, 220, k, {rot: 0.05});
	}},
	// ---------- 30.1 «You work weekends»: прокат обуви, герой выдаёт ботинки, дядя за спиной ----------
	{a: cut('You', 2, 0.04), in: 'whipU', f: ({st, u, T}) => {
		const L = bw(st, T, 'overcast_soft_key', [-7, 1.2, 0.5]);
		worker(st, L, T, [-6.1, 0, 2.1], PI * 0.9, {...FACES.calm}, 'Idle_Loop');
		uncleAt(st, L, T);
		cam(st, m3(L.w(-3.6, 1.6, 5.2), L.w(-4.6, 1.5, 4.6), eIO(u)), L.w(-6.8, 1.1, 0.8), 40, 0, 0, T);
	}},
	// ---------- 31.1 «uncle's»: дядя крупно, усы ----------
	{a: cut("uncle's", 1, 0.05), in: 'whipR', f: ({st, u, T}) => {
		const L = bw(st, T, 'break_close', [-7.6, 1.5, 0.0]);
		const c = uncleAt(st, L, T, {...FACES.smug});
		const hp = c.headPos();
		cam(st, [hp.x + 0.5 - 0.1 * u, hp.y + 0.05, hp.z + 1.25 - 0.15 * u], [hp.x, hp.y - 0.02, hp.z], 30, -0.04, 0, T);
		keepHead(st, c, 0.07, 0.1);
		const k = eOut(pr(T, 31.2, 0.3)); if (k > 0) st.ov.chalkText('UNCLE', 1500, 880, 100, k, {rot: -0.05});
	}},
	// ---------- 31.46 «bowling alley»: широкий зал, фоновые мини-истории ----------
	{a: cut('bowling', 1, 0.04), in: 'whipL', f: ({st, u, T}) => {
		const L = bw(st, T, 'overcast_soft_key', [0, 1.2, -4]);
		worker(st, L, T, [-4.0, 0, 3.0], PI * 0.95, {...FACES.calm});
		cam(st, m3(L.w(-2.0, 2.2, 6.4), L.w(1.8, 2.0, 6.4), eIO(u)), L.w(0, 1.2, -6), 50, 0, 0, T);
		st.ov.sparks(L.v(-1.6, 1.0, -13.5), (T - 31.46) % 1.2, {n: 6, speed: 300, len: 24});
	}},
	// ---------- 32.46 «tomorrow»: герой смотрит на календарь/объявление, мел-стрелка ----------
	{a: cut('And', 4, 0.04) > 0 ? 32.42 : 32.42, in: 'whipU', f: ({st, u, T}) => {
		const L = bw(st, T, 'break_close', [-1.6, 1.3, 1.6]);
		const c = worker(st, L, T, [-1.6, 0, 1.6], PI * 0.85, {...FACES.determined, look: [0.3, 0]});
		const hp = c.headPos();
		cam(st, [hp.x + 0.9 - 0.15 * u, hp.y + 0.12, hp.z + 1.5 - 0.2 * u], [hp.x, hp.y - 0.04, hp.z], 32, 0.04, 0, T);
		keepHead(st, c, 0.07, 0.1);
		st.ov.chalkText('TOMORROW', 1400, 190, 105, eOut(pr(T, 32.5, 0.35)), {rot: 0.04});
	}},
	// ---------- 34.1 «pay you $800»: веер купюр, мел $800 ----------
	{a: cut('pay', 1, 0.1), in: 'zoom', f: ({st, u, T}) => {
		const L = bw(st, T, 'sunset_front_warm', [-1.6, 1.3, 1.6]); st.gobo({on: false});
		const c = worker(st, L, T, [-1.6, 0, 1.6], PI * 0.9, {...FACES.shocked, eye: 'star', blink: 0});
		const hp = c.headPos();
		cam(st, [hp.x + 0.5, hp.y + 0.05, hp.z + 1.4 - 0.25 * eOut(u)], [hp.x, hp.y - 0.02, hp.z], 30, 0.03, 0, T);
		keepHead(st, c, 0.07, 0.1);
		cashRain(st, T, at('$800', 1) - 0.1, 22, 2);
		const k = eOut(pr(T, at('$800', 1), 0.25)); if (k > 0) st.ov.chalkText('$800', 960, 880, 220, k, {rot: -0.05});
	}},
	// ---------- 35.32 «to get punched in the face»: перчатка бьёт в лицо, кадр-удар на «face» ----------
	{a: cut('to', 5, 0.04) > 0 ? 35.3 : 35.3, f: ({st, t, T}) => {
		const L = bw(st, T, 'break_close', [-1.6, 1.3, 1.6]);
		const hit = at('face'), h = T - hit;
		const c = worker(st, L, T, [-1.6, 0, 1.6], PI * 0.9, h < 0 ? {...FACES.determined} : {...FACES.shocked, eye: 'x', blink: 0});
		gloves(c, false);
		const hp = c.headPos();
		const f = Math.floor(h * 30 + 1e-3), card = f >= 0 && f < 3;
		cam(st, [hp.x + 0.7, hp.y + 0.05, hp.z + 1.4 - 0.1 * t], [hp.x, hp.y - 0.02, hp.z], card ? 26 : 32, 0.04, h > 0 ? 0.09 * Math.exp(-h * 6) : 0, T);
		keepHead(st, c, 0.07, 0.1);
		// огромная красная перчатка летит в камеру-лицо
		const k = eOut(pr(T, hit - 0.6, 0.6));
		if (k > 0 && h < 0.1) for (let r = 1; r <= 9; r++) st.ov.circle(300 + k * 660, 540, (30 + k * 190) * r / 9, (26 + k * 160) * r / 9, 1, {w: 26, color: r % 2 ? '#d8283a' : '#ff5a68', seed: r});
		const ph = impactSeq(st, h, {x: 960, y: 520, cards: 3, seed: 7, rays: 1.0});
		if (ph !== 'card' && h > 0) { st.ov.shock(V(hp.x, hp.y, hp.z), h, {radius: 1.2, life: 0.4}); st.ov.sweat(1150, 400, 30, h); }
	}},
	// ---------- 37.34 Эдди: «лучший друг» ----------
	{a: cut('Your', 1, 0.05), in: 'whipR', f: ({st, u, T}) => {
		const L = bw(st, T, 'sunset_front_warm', [-3.2, 1.3, 2.0]); st.gobo({on: false});
		const e = eddieAt(st, L, T, [-3.2, 0, 2.4], PI * 0.9);
		const hp = e.headPos();
		cam(st, [hp.x + 0.6 - 0.1 * u, hp.y + 0.05, hp.z + 1.4 - 0.2 * u], [hp.x, hp.y - 0.02, hp.z], 30, -0.03, 0, T);
		keepHead(st, e, 0.07, 0.1);
		const k = eOut(pr(T, at('Eddie'), 0.25)); if (k > 0) st.ov.chalkText('EDDIE', 1480, 880, 130, k, {rot: -0.05});
	}},
	// ---------- 38.58 «got you the job»: Эдди и герой, большой палец вверх ----------
	{a: cut('got', 1, 0.05), in: 'whipU', f: ({st, u, T}) => {
		const L = bw(st, T, 'overcast_soft_key', [-2.4, 1.2, 2.0]);
		worker(st, L, T, [-1.8, 0, 2.2], PI * 1.1, {...FACES.calm});
		eddieAt(st, L, T, [-3.0, 0, 2.2], PI * 0.9);
		cam(st, m3(L.w(-1.0, 1.3, 5.2), L.w(-1.6, 1.3, 4.6), eOut(u)), L.w(-2.4, 1.2, 2.2), 36, 0, 0, T);
	}},
	// ---------- 39.38 «It's one round»: один палец, мел «1 ROUND» ----------
	{a: cut('one', 1, 0.2), in: 'zoom', f: ({st, u, T}) => {
		const L = bw(st, T, 'break_close', [-3.0, 1.3, 2.2]);
		const e = eddieAt(st, L, T, [-3.0, 0, 2.4], PI * 0.9, {...FACES.smug});
		const hp = e.headPos();
		cam(st, [hp.x + 0.7, hp.y + 0.02, hp.z + 1.2 - 0.2 * eOut(u)], [hp.x, hp.y - 0.02, hp.z], 28, 0.03, 0, T);
		keepHead(st, e, 0.07, 0.1);
		st.ov.chalkText('1 ROUND', 960, 860, 190, eOut(pr(T, at('one'), 0.3)), {rot: -0.04});
	}},
	// ---------- 40.48 «stay on your feet»: низкий кадр, кроссовки героя ----------
	{a: cut('All', 1, 0.05), in: 'whipD', f: ({st, u, T}) => {
		const L = bw(st, T, 'overcast_soft_key', [-1.6, 0.3, 1.6]);
		worker(st, L, T, [-1.6, 0, 1.6], PI * 0.9, {...FACES.determined});
		cam(st, m3(L.w(-0.7, 0.25, 4.0), L.w(-1.0, 0.45, 3.0), eIO(u)), L.w(-1.6, 0.4, 1.6), 38, 0.04, 0, T);
		const k = eOut(pr(T, at('stay'), 0.3)); if (k > 0) st.ov.chalkText('STAY UP', 960, 190, 140, k, {rot: 0.03});
	}},
	// ---------- 41.7 «feet.»: герой подпрыгивает на носках, ноги, стрелки ----------
	{a: cut('feet', 1, 0.1), f: ({st, u, T}) => {
		const L = bw(st, T, 'break_close', [-1.6, 1.0, 1.6]);
		const c = worker(st, L, T, [-1.6, Math.abs(Math.sin(T * 9)) * 0.06, 1.6], PI * 0.95, {...FACES.grin});
		cam(st, [L.w(-1.2, 1.1, 3.6)[0], 1.1, L.w(0, 0, 3.6)[2] - 0.2 * u], L.w(-1.6, 0.9, 1.6), 38, 0, 0, T);
		keepHead(st, c, 0.07, 0.1); void back; void lerp;
	}},
];
export const act2: Shot[] = shots.map(driftWrap({})).map(qaWrap);
