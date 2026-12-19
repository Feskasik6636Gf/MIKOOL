// 356–425 с: ужин, перевёрнутый паром, дед в белом фартуке
import * as THREE from 'three';
import type {Scene} from './dsl';
import {PI} from './common';
import {place, hold, link, mkTable, mkChair, mkFork, mkClock, mkHull, mkWing} from './props';
import {H, A, clamp01, ease, STN, STN_RED, UNDER} from './sh';
import {mkMetro} from './props';

const cp = (ch: any, id: string, dy = 0.7) => { const p = ch[id].root.position; return [p.x, p.y + dy, p.z]; };
const SIT = 4.91;
const crowd = (ids: string[], pts: number[][], t0: number, sing: number[]): Record<string, any[]> => {
	const o: Record<string, any[]> = {};
	ids.forEach((id, i) => { const [x, z] = pts[i]; const yaw = Math.atan2(2.0 - x, 1.0 - z) + (i % 3 - 1) * 0.5; o[id] = [[t0, x, z, yaw, 'Idle_Loop', {eye: 'wide', brow: 0.8, mouth: 'gritted'}, {cut: true}], [sing[i], x, z, yaw, 'talk', {eye: 'happy', brow: 0.4, mouth: 'smile_open'}]]; });
	return o;
};

const PASS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'sb1', 'sb2', 'sb3', 'sb4'];
const PTS = [[-9, -4], [-7, 3], [-11, 1], [-5, -5], [3, -4], [5, 4], [8, -2], [10, 3], [-1, 5], [1, -5.5], [-4, 5.8], [7, -5.6]];
const SING = [399.0, 399.2, 399.4, 400.0, 400.1, 400.3, 400.5, 400.6, 400.8, 400.9, 401.0, 401.1];

export const story4: Scene[] = [
	// ---------- 356 ужин, часы встали ----------
	{a: 356.0, b: 363.0, loc: 'station', light: 'overcast_close', lightO: {...STN, amb: '#a89a9a'}, focus: [35, 5.5, 8], box: [24, 43, 4.4, 13.0, 5.0, 8],
		tr: {
			you: [[356.0, 34.6, 8.0, PI / 2, 'Sitting_Idle_Loop', {eye: 'happy', brow: 0.2, mouth: 'smile_open'}, {y: SIT, cut: true}], [358.2, 34.6, 8.0, PI / 2, 'Sitting_Talking_Loop', 'happy', {y: SIT}], [361.0, 34.6, 8.0, PI / 2, 'Sitting_Idle_Loop', 'worried', {y: SIT}]],
			death: [[356.0, 37.4, 8.0, -PI / 2, 'Sitting_Idle_Loop', {eye: 'dot', brow: 0.2, mouth: 'smirk'}, {y: SIT, cut: true}], [359.0, 37.4, 8.0, -PI / 2, 'Sitting_Talking_Loop', {eye: 'dot', brow: 0.2}, {y: SIT}], [360.9, 37.4, 8.0, -PI / 2, 'Sitting_Idle_Loop', {eye: 'wide', brow: 0.9, mouth: 'o'}, {y: SIT}]],
		},
		scale: {death: 1.16},
		extra: ({st, T, ch}) => {
			place(st, 'dTable', mkTable, [3036, 4.8, 8.0], PI / 2, 1.0); place(st, 'chA', mkChair, [3034.2, 4.8, 8.0], PI / 2); place(st, 'chB', mkChair, [3037.8, 4.8, 8.0], -PI / 2);
			const c = place(st, 'wallClock', mkClock, [3036, 7.2, 13.7], PI, 1.4); const hd = c.getObjectByName('hand'); if (hd) hd.rotation.z = -Math.min(T, 360.7) * 2.4;
			hold(ch.death, 'R', 'fork', mkFork, T < 360.9, [0, 0, 0.0], [1.4, 0, 0], 1.0);
			if (T >= 360.9) { const u = Math.min(1, (T - 360.9) / 0.4); place(st, 'forkDrop', mkFork, [3037.0, 5.55 - 0.75 * u * u, 7.7], T * 6, 1.0, [0.2, 0, 0.3]); }
		},
		shots: [
			A(356.0, [31.5, 6.1, 5.4], [36, 5.4, 8], 38),
			H(357.4, 'mcu', 'you', {side: -30, d: 3.2}),
			H(358.8, 'mcu', 'death', {side: 30, d: 3.2}),
			A(359.8, [34, 6.0, 11.6], [36, 7.2, 13.7], 34),
			H(360.6, 'cu', 'death', {side: -20, d: 1.8}),
			A(361.4, [35.2, 5.4, 6.0], [37.0, 4.9, 7.8], 30),
			H(362.2, 'cu', 'you', {side: 25, d: 1.9})],
		txt: [{a: 358.8, b: 360.4, s: 'DAY 206', x: 460, y: 240, size: 160, rot: -0.04}, {a: 360.9, b: 362.9, s: 'STOP.', x: 1440, y: 250, size: 190, rot: 0.05}]},
	// ---------- 363 море: паром перевернулся, нити ----------
	{a: 363.0, b: 367.4, loc: 'sea', light: 'overcast_back', lightO: {key: '#9ab4d8', k: 2.0, amb: '#5a6a8a', ambG: '#2a3050', expo: 1.3, hazeColor: '#3a4a64', haze: 0.55}, focus: [0, 0, 0], rain: 'fall', rainK: 1,
		tr: {},
		extra: ({st, T}) => { place(st, 'hull', mkHull, [9000, 0.5 + Math.sin(T * 1.1) * 0.12, 0], 0.3, 1.0, [Math.sin(T * 0.9) * 0.04, 0, 0.12]); },
		shots: [A(363.0, [-26, 7, -30], [0, 1, 0], 46), A(365.2, [14, 3, 20], [0, 0.5, 0], 40)],
		txt: [{a: 363.4, b: 366.8, s: 'UPSIDE DOWN', x: 960, y: 200, size: 150, rot: -0.03}]},
	{a: 367.4, b: 373.0, loc: 'sea', light: 'overcast_back', lightO: UNDER, focus: [0, -5, 0], rain: 'frozen', rainK: 0.6,
		tr: {
			you: [[367.4, -16, -2, PI / 2, 'Swim_Fwd_Loop', 'determined', {y: -5.0, cut: true}], [370.0, -8.4, -1.2, PI / 2, 'Swim_Fwd_Loop', 'determined', {y: -5.0}], [373.0, -6.4, -1.2, PI / 2, 'Swim_Idle_Loop', 'determined', {y: -5.0}]],
			death: [[367.4, -17.4, -1.6, PI / 2, 'Swim_Fwd_Loop', {eye: 'dot'}, {y: -4.6, cut: true}], [370.6, -9.2, -1.4, PI / 2, 'Swim_Fwd_Loop', {eye: 'dot'}, {y: -4.6}], [372.2, -2.4, -1.2, PI / 2, 'Swim_Fwd_Loop', {eye: 'dot'}, {y: -4.6}]],
		},
		scale: {death: 1.16},
		extra: ({st, T}) => {
			place(st, 'hull', mkHull, [9000, 0.5, 0], 0.3, 1.0, [0, 0, 0.12]);
			for (let i = 0; i < 16; i++) { const a = i * 0.9 + T * 0.4, r = 1.6 + (i % 4) * 0.7; const b = [9000 + Math.cos(a) * r - 4 + (i % 5) * 2, -2.0, Math.sin(a) * r * 0.6]; link(st, 'sth' + i, [b[0] + Math.sin(T + i) * 0.6, -12, b[2] * 1.6], b, '#e8f2ff', 0.03, true); }
		},
		shots: [A(367.4, [-22, -4, -9], [-12, -4.6, -1.5], 40), A(369.6, [-10, -7, 6], [-2, -3, 0], 46), H(371.4, 'mcu', 'death', {side: -20, d: 4.2})],
		txt: [{a: 368.0, b: 370.6, s: 'SILVER THREADS', x: 1360, y: 240, size: 120, rot: 0.04}]},
	// ---------- 373 вверх дном: столовая ----------
	{a: 373.0, b: 401.0, loc: 'ferry', light: 'overcast_close', lightO: STN_RED, focus: [0, 1, 0],
		tr: {
			...crowd(PASS, PTS, 373.0, SING),
			girl: [[373.0, -3.0, 0.6, 'you', 'talk', {eye: 'wide', brow: 0.9, mouth: 'o'}, {cut: true}], [388.4, -3.0, 0.6, 'you', 'talk', {eye: 'wide', brow: 0.6, mouth: 'smile_open'}], [390.2, -3.0, 0.6, 'you', 'talk', {eye: 'happy', brow: 0.5, mouth: 'smile_open'}]],
			you: [[373.0, 0.4, 2.8, PI, 'Idle_Loop', 'shocked', {cut: true}], [377.0, 0.4, 2.8, PI, 'Idle_Loop', {eye: 'wide', brow: 0.7}], [384.0, 0.4, 2.8, 'girl', 'Idle_Loop', {eye: 'wide', brow: 0.6, mouth: 'o'}], [388.0, 0.4, 2.8, 'girl', 'talk', {eye: 'happy', brow: 0.5, mouth: 'smile_open'}], [391.2, 0.4, 2.8, 'girl', 'talk', {eye: 'wide', brow: 0.9, mouth: 'smile_open'}], [394.0, 0.4, 2.8, 'girl', 'talk', {eye: 'happy', mouth: 'smile_open'}]],
			death: [[373.0, 1.8, 2.8, PI, 'Idle_Loop', {eye: 'dot', brow: 0.3}, {cut: true}], [390.0, 1.8, 2.8, 'girl', 'Idle_Loop', {eye: 'dot', brow: 0.2}]],
		},
		scale: {girl: 0.62, death: 1.16},
		extra: ({ch}) => { hold(ch.girl, 'L', 'wingL', mkWing, true, [0, 0.0, 0.0], [0, 0, 1.57], 1.5); hold(ch.girl, 'R', 'wingR', mkWing, true, [0, 0.0, 0.0], [0, 0, 1.57], 1.5); },
		shots: [
			A(373.0, [-12, 2.3, -5.0], [1, 1.4, 1.5], 48),
			A(375.2, [0.5, 0.6, -2.0], [1, 4.3, 3.0], 62),
			H(377.0, 'mcu', 'girl', {side: 30, d: 3.2}),
			A(379.2, [-4, 1.0, 5.0], [-6, 3.6, -2], 52),
			H(380.4, 'cu', 'girl', {side: -25, d: 1.7}),
			H(382.4, 'two', 'girl', {b: 'you', d: 4.4, side: 1}),
			H(384.4, 'cu', 'you', {side: 25, d: 2.0}),
			H(386.0, 'mcu', 'girl', {side: 20, d: 3.0}),
			H(388.2, 'two', 'you', {b: 'girl', d: 4.4, side: -1}),
			H(389.8, 'cu', 'girl', {side: 15, d: 1.6}),
			H(391.6, 'cu', 'you', {side: -25, d: 1.9}),
			A(393.0, [-3.0, 1.1, 5.0], [-1.0, 1.0, 0.8], 32),
			H(394.6, 'cu', 'girl', {side: 25, d: 1.6}),
			H(396.6, 'cu', 'you', {side: 20, d: 1.9}),
			A(398.4, [-8, 1.6, -4.5], [2, 1.3, 0], 42),
			A(399.8, [11, 2.2, 5.5], [-2, 1.4, 0], 44)],
		txt: [{a: 380.0, b: 382.6, s: '17, 18, 19...', x: 460, y: 240, size: 120, rot: -0.04}, {a: 384.0, b: 387.8, s: 'LA LA LA', x: 1400, y: 240, size: 140, rot: 0.04}, {a: 396.8, b: 399.0, s: 'LOUDER!', x: 1420, y: 250, size: 170, rot: 0.05}, {a: 400.0, b: 401.0, s: '10', x: 960, y: 300, size: 260, rot: -0.04}]},
	// ---------- 401 снаружи: водолаз прижимает ухо к корпусу ----------
	{a: 401.0, b: 406.0, loc: 'sea', light: 'overcast_back', lightO: UNDER, focus: [0, -6, 4], rain: 'frozen', rainK: 0.4,
		tr: {diver: [[401.0, -6, 2.8, PI / 2, 'Swim_Fwd_Loop', 'worried', {y: -5.6, cut: true}], [403.0, -1.4, 5.4, 0.0, 'Swim_Idle_Loop', 'calm', {y: -5.6}], [405.0, -1.4, 5.4, 0.0, 'Swim_Idle_Loop', {eye: 'wide', brow: 0.8, mouth: 'o'}, {y: -5.6}]]},
		extra: ({st}) => { place(st, 'hull', mkHull, [9000, 0.5, 0], 0.0, 1.0, [0, 0, 0]); },
		shots: [A(401.0, [-9, -3.6, 0], [-4, -5.6, 3.4], 44), H(403.0, 'cu', 'diver', {side: 25, d: 1.9}), A(404.6, [-3.6, -5.0, 1.2], [-1.4, -5.8, 5.8], 30)]},
	// ---------- 406 вокзал: дед в фартуке ----------
	{a: 406.0, b: 425.0, loc: 'station', light: 'overcast_close', lightO: STN, focus: [12, 1, 0],
		tr: {
			you: [[406.0, 13.4, 1.5, PI, 'Sitting_Talking_Loop', 'calm', {y: 0.18, cut: true}], [410.6, 13.4, 1.5, PI, 'Sitting_Idle_Loop', 'calm', {y: 0.18}], [415.2, 13.4, 1.5, PI, 'Sitting_Talking_Loop', 'happy', {y: 0.18}], [418.0, 13.4, 1.5, PI, 'Sitting_Idle_Loop', 'calm', {y: 0.18}], [421.8, 13.4, 1.5, PI, 'Idle_Loop', 'sad', {y: 0.0, cut: true}], [424.0, 13.4, 1.5, 'grandpa', 'Idle_Loop', 'calm']],
			grandpa: [[406.0, 14.7, 1.5, PI, 'Sitting_Idle_Loop', {eye: 'worried', brow: 0.6}, {y: 0.18, cut: true}], [410.4, 14.7, 1.5, PI, 'Sitting_Talking_Loop', {eye: 'worried', brow: 0.6}, {y: 0.18}], [412.2, 14.7, 1.5, PI, 'Sitting_Idle_Loop', 'calm', {y: 0.18}], [417.8, 14.7, 1.5, PI, 'Sitting_Talking_Loop', 'happy', {y: 0.18}], [421.0, 14.7, 1.5, PI, 'Idle_Loop', 'calm', {y: 0.0, cut: true}], [421.6, 14.0, 1.5, PI, 'Walk_Loop', 'calm'], [424.0, 14.0, -9.0, PI, 'Idle_Loop', 'happy'], [424.6, 14.0, -9.0, PI, 'Idle_Loop', 'happy', {y: -60, cut: true}]],
		},
		extra: ({st, T}) => {
			const x = T < 418.0 ? -80 : T < 421.0 ? -80 + 83.5 * ease((T - 417.2) / 3.8) : T < 424.2 ? 3.5 : 3.5 + 90 * ease((T - 424.2) / 4);
			if (T >= 417.2 && T < 428) place(st, 'metro', mkMetro(4), [3000 + x, 0.0, -11.0], 0, 1.0);
		},
		shots: [
			A(406.0, [4, 2.4, -4.6], [14, 0.8, 1.4], 44),
			H(407.6, 'two', 'you', {b: 'grandpa', d: 4.2, side: 1}),
			H(409.8, 'cu', 'grandpa', {side: 25, d: 2.0}),
			H(412.4, 'cu', 'you', {side: -25, d: 2.0}),
			H(414.2, 'mcu', 'grandpa', {side: 20, d: 3.0}),
			H(416.0, 'cu', 'grandpa', {side: -20, d: 1.9}),
			A(417.6, [2, 1.3, -4.2], [-14, 1.6, -10.4], 42),
			H(419.2, 'two', 'you', {b: 'grandpa', d: 4.4, side: -1}),
			A(421.4, [12.8, 1.2, -4.6], [14.0, 1.2, -9.0], 36),
			H(422.8, 'cu', 'you', {side: 25, d: 2.0}),
			A(423.8, [6, 1.6, -2.4], [20, 1.4, -10], 40)],
		txt: [{a: 406.2, b: 408.6, s: '32 HOME', x: 1400, y: 240, size: 170, rot: 0.05}, {a: 417.2, b: 419.0, s: 'SOMEONE\'S TRAIN', x: 520, y: 240, size: 110, rot: -0.04}]},
];
void THREE; void clamp01;
