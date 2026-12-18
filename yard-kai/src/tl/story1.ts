// 61.6–163.3 с: боулинг (Эдди), мастерская, будильник, двор, Рен.
import type {Scene, ShotSpec} from './dsl';
import {PI} from './common';
import {hold, place, mkHelmet, mkBike, mkRock, mkBowl} from './props';
import {V} from '../engine/core';

const H = (a: number, k: any, who: string, o: any = {}): ShotSpec => ({a, c: {k, who, ...o}});
const A = (a: number, p: number[], l: number[], fov = 36, o: any = {}): ShotSpec => ({a, c: {k: 'at', p, l, fov, ...o}});

export const story1: Scene[] = [
	// ---------- 61.6 боулинг: Эдди и герой ----------
	{a: 61.6, b: 71.2, loc: 'bowling', light: 'overcast_soft_key', focus: [-1, 1.2, 2],
		tr: {
			you: [[61.6, -1.7, 2.0, 'eddie', 'talk', 'worried'], [64.4, -1.7, 2.0, 'eddie', 'idle', 'calm'], [66.3, -1.7, 2.0, 'eddie', 'talk', {eye: 'half', mouth: 'flat', brow: 0.2}], [68.2, -1.7, 2.0, 'eddie', 'idle', 'calm']],
			eddie: [[61.6, -0.2, 2.0, 'you', 'idle', 'happy'], [64.4, -0.2, 2.0, 'you', 'talk', 'grin'], [66.3, -0.2, 2.0, 'you', 'idle', 'happy'], [68.2, -0.2, 2.0, 'you', 'talk', 'grin']],
		},
		shots: [
			H(61.6, 'two', 'you', {b: 'eddie', d: 4.6, side: 1, h: 1.45, az: 0}),
			H(62.4, 'cu', 'you', {side: 35}),
			H(64.4, 'mcu', 'eddie', {side: -30}),
			H(66.3, 'cu', 'you', {side: -25, d: 2.1}),
			H(68.2, 'ots', 'you', {b: 'eddie', side: 1}),
			H(69.6, 'mcu', 'eddie', {side: 45, d: 3.0}),
		],
		txt: [{a: 68.4, b: 71.0, s: '$800', x: 1480, y: 250, size: 190, rot: 0.05}]},
	// ---------- 71.2 мастерская дяди ----------
	{a: 71.2, b: 75.6, loc: 'shop', light: 'sunset_front_warm', focus: [-4, 1, -3],
		tr: {uncle: [[71.2, -2.6, -2.6, 'you', 'idle', 'smug']], you: [[72.6, -0.2, 3.5, 0.5, 'idle', 'determined']]},
		extra: ({st, L}) => { place(st, 'bike', mkBike, L.w(-4.2, 0, -3.4), 0.55, 1.2); },
		shots: [
			A(71.2, [-0.8, 1.3, 4.5], [-4.0, 0.8, -3.4], 38),
			A(72.8, [-3.6, 1.0, -1.2], [-2.6, 1.2, -2.6], 30),
			A(74.2, [-6.5, 0.8, -0.8], [-4.2, 0.6, -3.4], 36)],
		txt: [{a: 72.9, b: 75.4, s: 'KEYS = $$$', x: 960, y: 190, size: 130, rot: -0.03}]},
	// ---------- 75.6 $11, шлем, 9 часов ----------
	{a: 75.6, b: 80.3, loc: 'bowling', light: 'overcast_soft_key', focus: [-1.6, 1.2, 2],
		tr: {you: [[75.6, -1.7, 2.0, 0.6, 'idle', 'determined']], eddie: [[75.6, -0.2, 2.0, 'you', 'idle', 'happy']]},
		extra: ({ch, T}) => { hold(ch.you, 'R', 'helmet', mkHelmet, true, [0, 0.1, 0.05], [0.4, 0, 0], 1.0); void T; },
		shots: [
			H(75.6, 'cu', 'you', {side: 30, d: 2.0, fov: 28}),
			H(77.2, 'mcu', 'you', {side: -40, d: 2.6}),
			H(78.8, 'cu', 'you', {side: 10, d: 1.9, fov: 26}),
		],
		txt: [{a: 75.7, b: 77.6, s: '$11', x: 400, y: 260, size: 200, rot: -0.07}, {a: 77.1, b: 80.0, s: '9 HOURS', x: 1450, y: 800, size: 150, rot: 0.04}]},
	// ---------- 80.3 дом: будильник и видео ----------
	{a: 80.3, b: 88.2, loc: 'house', light: 'room_lamp_warm', focus: [-3, 1.1, 0.5],
		tr: {you: [[80.3, -3.3, 0.9, -PI / 2, 'Sitting_Idle_Loop', {eye: 'dot', brow: -0.2}], [85.4, -3.3, 0.9, -PI / 2, 'Sitting_Idle_Loop', {eye: 'half', brow: 0.2}], [86.6, -3.3, 0.9, -PI / 2, 'Sitting_Idle_Loop', {eye: 'closed', mouth: 'flat'}]]},
		extra: ({ch, T}) => { const s = Math.max(0, Math.min(1, (T - 85.4) / 1.4)); const sl = ch.you; sl.bend(/^spine_0[123]$/, 0.08 + 0.22 * s, 0, 0); sl.sync(1); },
		shots: [
			A(80.3, [-1.0, 1.6, 3.4], [-3.4, 1.0, 0.9], 40),
			A(82.0, [-2.2, 1.4, 2.6], [-3.9, 1.0, 0.9], 34),
			A(84.1, [-2.2, 1.2, 0.0], [-3.7, 1.0, 0.9], 30),
			A(85.4, [-1.9, 1.2, 1.8], [-3.5, 1.1, 0.9], 26),
			A(86.7, [-1.4, 2.0, 3.3], [-3.4, 0.6, 0.9], 40)],
		txt: [{a: 80.5, b: 82.0, s: '7:00', x: 1500, y: 250, size: 170}, {a: 82.0, b: 85.4, s: 'BOXING FUNDAMENTALS', x: 960, y: 170, size: 100, rot: -0.02}, {a: 85.4, b: 88.0, s: 'AD: 0:30', x: 1500, y: 800, size: 100, rot: 0.05}]},
	// ---------- 88.2 двор: белая трава, две солнца, табличка ----------
	{a: 88.2, b: 101.0, loc: 'yard', light: 'overcast_soft_key', focus: [0, 1.2, -2],
		tr: {you: [[88.2, 0, 2.0, PI, 'idle', {eye: 'wide', brow: 0.6}], [92.6, 0, 2.0, PI - 0.5, 'idle', {eye: 'wide', brow: 0.6, look: [0.5, 0.3]}], [95.0, 0, 2.0, PI, 'idle', {eye: 'dot', brow: 0.2, mouth: 'flat'}]]},
		shots: [
			H(88.2, 'full', 'you', {az: 0, d: 6.5, fov: 40, h: 0}),
			H(89.5, 'cu', 'you', {side: 25, d: 2.2}),
			A(92.5, [0, 0.5, 4.5], [1, 5.4, -20], 50, {}),
			A(95.0, [1.0, 1.6, -2.0], [0, 1.8, -9], 28),
			A(97.2, [0.4, 1.7, -6.2], [0, 1.75, -9], 22),
			H(99.0, 'mcu', 'you', {side: 140, d: 3.0})],
		txt: [{a: 92.4, b: 95.0, s: '2 SUNS  3 MOONS', x: 960, y: 170, size: 120}]},
	// ---------- 101.0 удар ----------
	{a: 101.0, b: 116.8, loc: 'yard', light: 'overcast_soft_key', focus: [0, 1, 1],
		tr: {you: [[101.0, 0, 2.0, PI, 'Hit_Chest', 'shocked', {once: true}], [101.5, 0, 2.6, PI, 'Death01', 'jawdrop', {once: true}], [106.3, 0, 2.0, PI, 'idle', {eye: 'wide', brow: 0.8}, {cut: true}], [111.5, 0, 2.0, PI, 'idle', {eye: 'wide', brow: 0.8, look: [0, -0.4]}]]},
		shots: [
			H(101.0, 'cu', 'you', {side: 0, d: 2.3}),
			A(102.4, [0.5, 0.5, 4.6], [0, 0.3, 2.6], 36),
			H(104.0, 'cu', 'you', {side: 10, d: 1.8, fov: 26, h: 0}),
			H(106.3, 'full', 'you', {az: 0, d: 6, fov: 40}),
			H(107.8, 'cu', 'you', {side: -20, d: 2.2}),
			A(109.4, [0, 0.4, 5.0], [0, 1.2, 1.0], 40),
			H(111.5, 'cu', 'you', {side: 15, d: 2.0, fov: 28}),
			A(113.7, [0, 0.6, 4.4], [0, 0.4, 2.4], 34),
			H(115.1, 'cu', 'you', {side: 0, d: 1.8, fov: 26})]},
	// ---------- 116.8 ботинок и Рен ----------
	{a: 116.8, b: 134.9, loc: 'yard', light: 'sunset_front_warm', focus: [0, 1, 1],
		tr: {
			you: [[116.8, 0, 2.6, PI, 'Death01', {eye: 'wide', brow: 0.8}, {once: true, cut: true}], [127.0, 0, 2.6, PI, 'Death01', {eye: 'wide', brow: 0.8}, {once: true}], [128.4, 0.4, 2.5, 'ren', 'idle', 'worried', {cut: false}]],
			ren: [[116.8, 0, 1.55, PI * 0.0, 'idle', 'calm', {pre: (c: any) => { c.leg('R', V(0.0, -0.3, 0.95), V(0.0, -0.1, 1.0)); }}], [119.2, 0, 1.6, 0, 'idle', 'calm'], [126.9, 1.2, 1.8, 'you', 'talk', 'happy'], [128.8, 1.2, 1.8, 'you', 'talk', 'grin']],
		},
		shots: [
			A(116.8, [0.6, 0.3, 3.6], [0, 0.35, 2.1], 30),
			H(119.2, 'full', 'ren', {side: 20, d: 5.0}),
			H(121.4, 'mcu', 'ren', {side: 25, d: 2.8}),
			H(122.4, 'cu', 'ren', {side: 20, d: 1.8, fov: 24}),
			H(123.7, 'mcu', 'ren', {side: -20, d: 2.4, fov: 30}),
			H(126.9, 'two', 'you', {b: 'ren', d: 5.0, side: 1}),
			H(128.8, 'cu', 'ren', {side: -20, d: 2.2}),
			H(131.8, 'mcu', 'ren', {side: 0, d: 3.0})],
		txt: [{a: 131.9, b: 134.0, s: 'REN', x: 1420, y: 220, size: 190, rot: 0.04}]},
	// ---------- 133.0 двор объяснён ----------
	{a: 134.9, b: 155.1, loc: 'yard', light: 'sunset_side_long', focus: [0, 1, 0],
		tr: {
			you: [[134.9, -1.2, 1.4, 'ren', 'idle', 'calm'], [147.0, -1.2, 1.4, 'ren', 'idle', {brow: 0.6, eye: 'wide'}], [153.5, -1.2, 1.4, 'ren', 'idle', 'jawdrop']],
			ren: [[134.9, 1.2, 1.4, 'you', 'talk', 'calm'], [147.0, 1.2, 1.4, 'you', 'idle', 'smug'], [150.4, 1.8, 0.4, 0.5, 'idle', {eye: 'tiny', mouth: 'o', brow: 0.9}, {cut: true}], [151.6, 1.4, 0.4, 3.0, 'idle', 'angry'], [153.4, 1.9, 0.9, 1.2, 'idle', 'angry'], [155.1, 1.2, 1.4, 'you', 'talk', 'grin']],
		},
		extra: ({ch, st, L, T}) => { const on = T > 147.0 && T < 149.4; hold(ch.ren, 'R', 'rock', mkRock, on, [0, 0.1, 0.05], [0, 0, 0], 1); if (T >= 149.4 && T < 155.1) { const ft = Math.min(1, (T - 149.4) / 0.35); place(st, 'rockg', mkRock, L.w(1.8, 0.7 * (1 - ft * ft) + 0.02, 0.45), 0, 1.0); } },
		shots: [
			H(134.9, 'two', 'you', {b: 'ren', d: 5.2, side: 1}),
			H(135.8, 'mcu', 'ren', {side: 30, d: 3.0}),
			A(137.0, [2.0, 1.4, 6.0], [0, 1.2, -2], 42),
			H(139.5, 'mcu', 'ren', {side: -35, d: 3.0}),
			H(142.7, 'cu', 'you', {side: 20, d: 2.2}),
			H(144.6, 'cu', 'you', {side: -25, d: 2.1}),
			H(147.0, 'full', 'ren', {side: 60, d: 4.6}),
			H(149.2, 'low', 'ren', {side: 40, d: 3.2}),
			H(150.4, 'full', 'ren', {side: -40, d: 5.0}),
			H(152.4, 'mcu', 'ren', {side: 70, d: 3.4}),
			H(153.5, 'cu', 'ren', {side: 10, d: 2.0})],
		txt: [{a: 139.5, b: 142.6, s: '8h = 1 YEAR', x: 960, y: 190, size: 130}, {a: 142.7, b: 144.5, s: 'LEARN = KEEP', x: 960, y: 190, size: 120}, {a: 144.6, b: 147.0, s: 'BODY = NOT', x: 960, y: 190, size: 130}]},
	// ---------- 155.1 боксировать ----------
	{a: 155.1, b: 163.3, loc: 'yard', light: 'sunset_front_warm', focus: [0, 1, 0],
		tr: {
			you: [[155.1, -0.6, 0.5, 'ren', 'idle', 'determined'], [158.4, -0.6, 0.5, 0.0, 'Punch_Cross', 'determined'], [160.1, -0.6, 0.5, 0.0, 'Punch_Cross', 'determined']],
			ren: [[155.1, 1.4, 0.5, 'you', 'talk', 'worried'], [158.4, 1.4, 0.5, 'you', 'talk', 'smug'], [160.9, 0.6, -1.4, -0.6, 'idle', 'calm'], [162.4, -1.4, -1.6, 0.4, 'idle', 'calm']],
		},
		shots: [
			H(155.1, 'two', 'you', {b: 'ren', d: 5.0, side: 1}),
			H(156.2, 'mcu', 'ren', {side: 30, d: 3.0}),
			H(158.4, 'mcu', 'you', {side: -35, d: 2.8}),
			H(160.1, 'full', 'you', {side: 90, d: 5.0}),
			H(160.9, 'full', 'ren', {side: 150, d: 5.0}),
			H(162.4, 'mcu', 'ren', {side: 30, d: 3.2})]},
];
void mkBowl;
