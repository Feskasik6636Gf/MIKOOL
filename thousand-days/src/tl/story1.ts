// 0–66 с: мост и затонувший пикап (день 1000) → воспоминание: Джун, бассейн, красный свет → удар → бордюр, застывший дождь, Смерть достаёт ботинок.
import type {Scene, ShotSpec} from './dsl';
import {PI} from './common';
import {place, hold, mkPickup, mkScythe, mkHourglass, mkShoe1, mkHotdog, mkPigeon} from './props';
import {V} from '../engine/core';

const H = (a: number, k: any, who: string, o: any = {}): ShotSpec => ({a, c: {k, who, ...o}});
const A = (a: number, p: number[], l: number[], fov = 36, o: any = {}): ShotSpec => ({a, c: {k: 'at', p, l, fov, ...o}});
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const NIGHT = {key: '#9ab4d8', k: 2.3, amb: '#4a5a82', ambG: '#2a3050', expo: 1.3, hazeColor: '#2a3550', haze: 0.5};
const DEAD = {key: '#c8d4e4', k: 2.4, amb: '#7e8aa8', ambG: '#4a5070', expo: 1.35, hazeColor: '#5a6580', haze: 0.55, setSat: 0.7};
const SCYTHE_POSE = {pre: (c: any) => { c.hand('R', 'grip'); }};
const TRUCK_X = (T: number) => -7.4 + 14 * (T - 44.0);

export const story1: Scene[] = [
	// ---------- 0 мост, день 1000: Смерть даёт косу, пикап тонет ----------
	{a: 0, b: 21, loc: 'crossing', light: 'overcast_back', lightO: NIGHT, focus: [18, 1, -3.5], rain: 'fall',
		tr: {
			death: [[0, 16.9, -3.3, PI, 'idle', {eye: 'dot', brow: -0.2}], [4.2, 17.0, -3.3, 'you', 'talk', {eye: 'dot', brow: -0.1}], [7.0, 17.0, -3.3, PI, 'Pistol_Aim_Neutral', {eye: 'dot'}, {pre: (c: any) => { c.hand('R', 'point'); }}], [11.0, 17.0, -3.3, 'you', 'idle', {eye: 'dot'}]],
			you: [[0, 19.4, -3.3, PI, 'idle', {eye: 'dot', brow: 0.4, mouth: 'flat'}], [5.2, 19.4, -3.3, 'death', 'idle', {eye: 'wide', brow: 0.7}], [8.6, 19.4, -3.3, PI, 'idle', {eye: 'wide', brow: 0.9, mouth: 'o'}], [11.2, 19.4, -3.3, PI, 'idle', 'shocked'], [16.7, 19.4, -3.3, PI, 'idle', 'angry'], [18.6, 19.4, -3.3, PI, 'idle', 'determined']],
		},
		scale: {death: 1.16},
		extra: ({ch, st, T, L}) => {
			const sink = clamp01(T / 21);
			place(st, 'truckA', mkPickup, L.w(18.4, -2.9 - 1.5 * sink, -8.6), 0.55, 1.0, [0.32 + 0.1 * sink, 0, 0.06]);
			hold(ch.death, 'L', 'hourglass', mkHourglass, true, [0.0, -0.12, 0.02], [0, 0, 0], 1.0);
			hold(ch.you, 'R', 'scythe', mkScythe, T > 6.0, [0, 0.0, 0.0], [0.2, 0, 0.1], 1.0);
			hold(ch.death, 'R', 'scytheD', mkScythe, T <= 6.0, [0, 0.0, 0.0], [0.2, 0, 0.1], 1.0);
		},
		shots: [
			A(0.0, [6.0, 3.6, 5.0], [18.2, 0.6, -3.6], 42),
			H(2.4, 'cu', 'you', {side: 25, d: 2.3}),
			A(4.3, [19.6, 1.35, -1.4], [18.2, 1.1, -3.3], 30),
			A(7.0, [21.0, 1.5, -1.0], [17.0, 1.55, -3.3], 34),
			A(8.7, [19.2, 1.7, -2.6], [18.4, -2.0, -8.6], 38),
			H(10.9, 'cu', 'you', {side: -25, d: 2.2}),
			A(12.3, [16.0, 0.8, -5.2], [18.4, -2.6, -8.6], 30),
			H(16.6, 'mcu', 'you', {side: 30, d: 3.0}),
			A(18.5, [11.0, 3.4, 2.0], [18.2, -1.6, -6.0], 42)],
		txt: [{a: 0.5, b: 3.8, s: '1000 DAYS', x: 1480, y: 230, size: 150, rot: 0.04}, {a: 19.0, b: 20.8, s: '11', x: 960, y: 300, size: 300, rot: -0.03}]},
	// ---------- 21 воспоминание: из бассейна домой, красный свет, пикап ----------
	{a: 21, b: 44.7, loc: 'crossing', light: 'sunset_side_long', focus: [-10, 1, 3],
		tr: {
			you: [[21, -18.2, 5.0, PI / 2, 'Walk_Loop', 'happy'], [24.5, -13.2, 5.0, 'june', 'talk', 'happy'], [30.0, -13.2, 5.0, 'june', 'idle', {eye: 'dot', brow: 0.3, mouth: 'smirk'}], [32.2, -13.2, 5.0, 'june', 'talk', 'happy'],
				[32.3, -13.2, 5.0, PI / 2, 'Walk_Loop', 'happy'], [36.2, -7.0, 5.0, PI, 'Walk_Loop', 'happy'], [41.0, -7.0, -1.6, PI, 'Walk_Loop', 'happy'], [41.2, -7.0, -1.6, -PI / 2, 'idle', 'shocked'], [43.9, -7.0, -1.6, -PI / 2, 'idle', 'shocked'], [44.0, -7.0, -1.6, -PI / 2, 'Death01', {eye: 'wide', mouth: 'o'}, {once: true, cut: true}]],
			june: [[21, -18.9, 6.1, PI / 2, 'Walk_Loop', 'happy'], [24.6, -13.6, 6.0, 'you', 'talk', {eye: 'happy', mouth: 'laugh'}], [32.3, -13.6, 6.0, 'you', 'talk', 'happy'], [36.4, -7.9, 6.0, PI, 'Walk_Loop', {eye: 'happy', mouth: 'laugh'}], [40.9, -7.9, -0.15, PI, 'Walk_Loop', 'happy'],
				[41.2, -7.9, -0.15, -PI / 2, 'idle', 'scared'], [42.0, -7.9, -0.15, -PI / 2, 'idle', 'scared'], [42.5, -7.9, 2.9, PI, 'Sprint_Loop', 'scared'], [42.6, -7.9, 2.9, PI, 'Hit_Chest', 'scared', {once: true}], [43.4, -7.9, 2.9, PI, 'idle', 'scared']],
		},
		scale: {june: 0.66},
		extra: ({st, T, L}) => {
			if (T >= 38.2 && T < 45.5) place(st, 'truckB', mkPickup, L.w(TRUCK_X(T), 0.0, -1.0), PI / 2, 1.0);
			if (T >= 44.0 && T < 44.7) { const u = (T - 44.0) / 0.7; place(st, 'shoe', mkShoe1, L.w(-7.0 + 5.0 * u, 0.4 + 3.0 * 4 * u * (1 - u), -1.6 + 5.2 * u), T * 14, 1.0, [0.4, 0, 0.3]); }
		},
		shots: [
			A(21.0, [-22.0, 1.3, 2.4], [-18.0, 1.0, 5.6], 38),
			H(23.0, 'two', 'you', {b: 'june', d: 4.6, side: 1}),
			H(26.0, 'cu', 'june', {side: 20, d: 1.9}),
			H(28.8, 'cu', 'june', {side: -20, d: 1.7, fov: 28}),
			H(30.6, 'mcu', 'you', {side: -25, d: 3.0}),
			H(34.0, 'two', 'you', {b: 'june', d: 5.0, side: -1}),
			A(38.2, [-3.6, 3.0, 6.0], [-4.8, 3.6, 4.8], 30),
			A(39.4, [-2.0, 1.3, 2.4], [-12.0, 1.4, -1.0], 46),
			H(41.2, 'mcu', 'you', {side: 30, d: 3.3}),
			A(42.0, [-3.6, 0.5, 0.8], [-8.0, 1.0, -1.2], 38),
			A(43.2, [-4.5, 1.0, -4.2], [-9.0, 0.8, -1.4], 44),
			A(43.8, [-1.5, 0.55, -3.0], [-7.2, 0.8, -1.6], 34),
			A(44.2, [-5.0, 1.2, 3.5], [-2.6, 0.2, 2.0], 40)],
		txt: [{a: 27.2, b: 30.0, s: 'JUNE, 8', x: 440, y: 210, size: 130, rot: -0.05}, {a: 30.6, b: 34.0, s: '$1', x: 1500, y: 230, size: 200, rot: 0.05}, {a: 44.0, b: 45.6, s: 'WHAM!', x: 960, y: 330, size: 280, rot: -0.07}]},
	// ---------- 44.7 бордюр, застывший дождь; Смерть достал бот; ты видишь себя на дороге; песочные часы ----------
	{a: 44.7, b: 99.6, loc: 'crossing', light: 'overcast_close', lightO: DEAD, focus: [-3, 1, 3], rain: 'frozen', rainK: 1,
		tr: {
			you: [[46.0, -4.4, 4.27, PI, 'Sitting_Idle_Loop', {eye: 'wide', brow: 0.7}, {y: -0.3}], [60.0, -4.4, 4.27, 'death', 'Sitting_Idle_Loop', {eye: 'wide', brow: 0.6, mouth: 'o'}, {y: -0.3}], [62.4, -4.4, 4.27, 'death', 'Sitting_Talking_Loop', {eye: 'sad', brow: 0.8}, {y: -0.3}],
				[67.6, -4.4, 4.27, 'death', 'Sitting_Talking_Loop', {eye: 'sad', brow: 0.8}, {y: -0.3}], [69.2, -4.4, 4.27, 'june', 'Sitting_Idle_Loop', {eye: 'wide', brow: 0.7, mouth: 'o'}, {y: -0.3}], [73.8, -4.4, 4.27, 'june', 'Sitting_Talking_Loop', {eye: 'happy', mouth: 'laugh'}, {y: -0.3}],
				[75.0, -4.4, 4.27, 'you2', 'Sitting_Idle_Loop', {eye: 'wide', brow: 0.9, mouth: 'o'}, {y: -0.3}], [78.8, -4.4, 4.27, 'death', 'Sitting_Talking_Loop', {eye: 'sad', brow: 0.9}, {y: -0.3}], [86.0, -4.4, 4.27, 'death', 'Sitting_Idle_Loop', {eye: 'wide', brow: 0.7}, {y: -0.3}],
				[90.0, -4.4, 4.27, PI, 'Sitting_Idle_Loop', {eye: 'closed', brow: 0.5, mouth: 'flat'}, {y: -0.3}], [95.5, -4.4, 4.27, 'death', 'Sitting_Idle_Loop', {eye: 'wide', brow: 0.8}, {y: -0.3}], [98.0, -4.4, 4.27, 'death', 'Sitting_Talking_Loop', {eye: 'wide', brow: 0.9, mouth: 'o'}, {y: -0.3}]],
			you2: [[44.2, -6.4, -1.5, PI / 2, 'Death01', {eye: 'closed'}, {once: true, y: 0.03, cut: true}]],
			death: [[44.7, -2.0, 3.0, 0.0, 'Fixing_Kneeling', {eye: 'dot', brow: -0.3}, {once: true, cut: true}], [65.2, -2.9, 3.05, 'you', 'Idle_Loop', {eye: 'dot', brow: 0.2, mouth: 'flat'}, {cut: true}], [80.0, -2.9, 3.05, 'you', 'talk', {eye: 'dot', brow: 0.4}],
				[88.0, -2.9, 3.05, 'you', 'Idle_Loop', {eye: 'dot', brow: -0.2, mouth: 'smirk'}], [90.0, -3.6, 3.3, 'you', 'Interact', {eye: 'dot', brow: 0.2}, {cut: true}], [95.5, -3.6, 3.3, 'you', 'talk', {eye: 'dot', brow: 0.3}]],
			june: [[44.7, -8.6, 4.8, 0.0, 'Sitting_Idle_Loop@0', {eye: 'closed', brow: 0.7, mouth: 'wavy'}, {y: -0.3, cut: true}]],
		},
		scale: {death: 1.16, june: 0.66},
		extra: ({st, T, ch, L}) => {
			if (T >= 44.7 && T < 65.0) place(st, 'drainShoe', mkShoe1, L.w(-2.0, 0.05, 3.62), 0.3, 1.0, [0.2, 0, 0.9]);
			hold(ch.death, 'R', 'shoeD', mkShoe1, T >= 65.2, [0.0, -0.05, 0.08], [1.4, 0, 0], 1.0);
			hold(ch.death, 'L', 'hourglass', mkHourglass, T >= 81.0, [0.0, -0.12, 0.02], [0, 0, 0], 1.0);
			place(st, 'pigeon', mkPigeon, L.w(-2.0, 1.17, -5.5), PI * 0.2, 1.0, [0, 0, 0]);
			place(st, 'hotdog', mkHotdog, L.w(-1.9, 1.3, -5.37), 0.5, 1.0);
			place(st, 'bodyShoe', mkShoe1, L.w(-7.4, 0.05, 0.4), 1.2, 1.0, [0, 0, 1.2]);
		},
		shots: [
			A(44.7, [1.6, 1.1, -1.6], [-4.0, 0.9, 4.0], 38),
			H(47.2, 'cu', 'you', {side: 25, d: 2.2}),
			A(49.3, [-9.0, 2.2, 0.8], [-2.0, 1.6, 5.0], 46),
			A(53.0, [0.2, 1.3, -2.6], [-2.0, 1.15, -5.5], 30),
			A(56.2, [-3.2, 0.9, 0.8], [-2.0, 0.8, 3.2], 34),
			H(60.0, 'mcu', 'death', {side: 40, d: 3.2}),
			H(62.3, 'cu', 'you', {side: -25, d: 2.1}),
			H(63.9, 'mcu', 'death', {side: -35, d: 3.0}),
			H(65.5, 'cu', 'death', {side: 15, d: 2.3}),
			H(67.6, 'cu', 'you', {side: 30, d: 2.1}),
			A(68.9, [-5.6, 0.9, 2.2], [-8.6, 0.8, 4.8], 34),
			H(70.4, 'cu', 'june', {side: 20, d: 1.9}),
			H(72.4, 'mcu', 'june', {side: -25, d: 2.8}),
			H(73.8, 'cu', 'you', {side: -20, d: 2.0}),
			A(75.0, [-3.6, 0.6, -0.6], [-6.4, 0.1, -1.5], 36),
			H(77.0, 'cu', 'you', {side: 35, d: 2.2, fov: 28}),
			H(79.8, 'cu', 'you', {side: -30, d: 2.0}),
			H(81.9, 'mcu', 'death', {side: 35, d: 3.2}),
			H(85.0, 'cu', 'death', {side: -35, d: 1.9}),
			H(88.0, 'mcu', 'death', {side: 20, d: 3.0}),
			H(90.0, 'two', 'you', {b: 'death', d: 3.6, side: 1}),
			H(92.4, 'cu', 'you', {side: 20, d: 1.8, fov: 27}),
			H(95.0, 'cu', 'you', {side: -20, d: 1.7, fov: 26}),
			H(96.0, 'mcu', 'death', {side: 25, d: 3.0}),
			H(98.0, 'cu', 'you', {side: 15, d: 2.0})],
		txt: [{a: 62.4, b: 64.2, s: 'DEAD?', x: 1480, y: 260, size: 170, rot: 0.05}, {a: 69.2, b: 71.8, s: '3 STITCHES', x: 1400, y: 240, size: 140, rot: 0.04}, {a: 72.8, b: 74.6, s: 'SHARK!', x: 460, y: 240, size: 170, rot: -0.05},
			{a: 86.0, b: 88.4, s: '1 GRAIN', x: 1420, y: 250, size: 150, rot: 0.04}, {a: 98.2, b: 99.6, s: 'HEIGHTS?', x: 1440, y: 240, size: 150, rot: -0.04}]},
];
