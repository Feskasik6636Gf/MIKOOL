// 291.5–379.6 с: бой с Дюком в зале, мотоцикл домой, сон, Рен с двумя мисками.
import type {Scene, ShotSpec, Key} from './dsl';
import {PI} from './common';
import {place, mkBike, mkTree, mkBowl} from './props';
import {V} from '../engine/core';

const H = (a: number, k: any, who: string, o: any = {}): ShotSpec => ({a, c: {k, who, ...o}});
const A = (a: number, p: number[], l: number[], fov = 36, o: any = {}): ShotSpec => ({a, c: {k: 'at', p, l, fov, ...o}});
const R = 0.92;   // пол ринга
const CROWD: [string, number, number][] = [['c1', -5.2, -7.5], ['c2', -5.6, -5], ['c3', -5.2, -2.5], ['c4', 5.2, -7.5], ['c5', 5.6, -5], ['c6', 5.2, -2.5], ['c7', -1.8, -0.6], ['c8', 2.2, -0.8]];
const crowd = (t0: number, cheerFrom: number, cheerTo: number): Record<string, Key[]> => { const o: Record<string, Key[]> = {};
	CROWD.forEach(([id, x, z], i) => { const yaw = Math.atan2(0 - x, -5 - z); const lib1 = i % 2 === 0; const act = lib1 ? 'Dance_Loop@1.2' : 'Yes@1.2';
		o[id] = [[t0, x, z, yaw, 'idle', {mouth: 'smile', eye: 'dot'}], [cheerFrom, x, z, yaw, act, {mouth: 'laugh', eye: 'happy', brow: 0.3}], [cheerTo, x, z, yaw, 'idle', {mouth: 'smile', eye: 'dot'}]]; });
	return o; };
const gymCrowd = crowd(291.5, 318.6, 326.0);
const ARMS_DOWN = {pre: (c: any) => { c.arm('R', V(-0.1, -1, 0.1), V(-0.05, -1, 0.15)); c.arm('L', V(0.1, -1, 0.1), V(0.05, -1, 0.15)); }};

export const story3: Scene[] = [
	// ---------- 291.5 Дюк входит ----------
	{a: 291.5, b: 299.9, loc: 'gym', light: 'sunset_side_long', focus: [0, 1.4, -5],
		tr: {...gymCrowd,
			duke: [[291.5, -2.3, -7.2, 0.9, 'idle', 'smug', {y: R}], [292.4, -1.5, -6.2, 'you', 'idle', 'smug', {y: R}]],
			you: [[291.5, 1.8, -3.3, PI * 0.8, 'idle', {eye: 'dot', brow: 0.2}, {y: R}]],
			ref: [[291.5, 0.2, -5.0, 0.0, 'idle', 'calm', {y: R}]]},
		shots: [
			A(291.5, [7.5, 2.6, 4.0], [0, 1.2, -5.5], 46),
			H(292.6, 'cu', 'duke', {side: 30, d: 3.0}),
			A(294.3, [-3.4, 1.6, -9.8], [-1.5, 1.6, -6.2], 42),
			H(295.6, 'mcu', 'duke', {side: -60, d: 4.2}),
			H(297.1, 'cu', 'you', {side: 30, d: 2.2}),
			H(298.5, 'full', 'you', {side: 40, d: 5.2})],
		txt: [{a: 294.3, b: 297.0, s: '260 LB', x: 1450, y: 230, size: 210, rot: 0.04}, {a: 297.2, b: 299.8, s: '140 LB', x: 480, y: 240, size: 170, rot: -0.05}]},
	// ---------- 299.9 Эдди через канаты ----------
	{a: 299.9, b: 305.5, loc: 'gym', light: 'sunset_side_long', focus: [0.8, 1.4, -2.5],
		tr: {...gymCrowd,
			eddie: [[299.9, 0.8, -1.5, PI, 'talk', 'grin']],
			you: [[299.9, 0.8, -2.8, 0.0, 'idle', 'worried', {y: R}], [303.0, 0.8, -2.8, 0.0, 'idle', {eye: 'dot', mouth: 'flat', brow: 0.3}, {y: R}]],
			duke: [[299.9, -1.5, -5.6, 'you', 'idle', 'smug', {y: R}]]},
		extra: ({ch}) => { ch.eddie.bend(/^spine_0[123]$/, 0.35, 0, 0); ch.eddie.sync(1); },
		shots: [
			A(299.9, [3.6, 1.7, -1.6], [0.8, 1.3, -2.1], 34),
			H(301.6, 'cu', 'you', {side: 140, d: 2.0}),
			H(302.4, 'cu', 'eddie', {side: 150, d: 1.9}),
			H(303.0, 'cu', 'you', {side: 120, d: 2.1}),
			A(304.3, [-2.2, 1.5, 0.4], [0.8, 1.3, -2.2], 38)],
		txt: [{a: 303.0, b: 305.4, s: 'EDDIE ...WHO?', x: 960, y: 190, size: 120, rot: -0.03}]},
	// ---------- 305.5 звонок, медленный удар, обход ----------
	{a: 305.5, b: 318.6, loc: 'gym', light: 'sunset_side_long', focus: [0, 1.4, -5],
		tr: {...gymCrowd,
			you: [[305.5, 0.9, -3.6, PI, 'idle', {eye: 'dot', brow: 0.3}, {y: R}], [310.0, 0.9, -3.6, PI, 'idle', {eye: 'wide', brow: 0.7}, {y: R}], [311.0, 0.9, -3.6, PI, 'Crouch_Idle_Loop', {eye: 'dot', brow: -0.2}, {y: R}], [312.0, 0.9, -3.6, PI, 'idle', 'calm', {y: R}], [313.1, 0.7, -3.6, -2.0, 'idle', 'calm', {y: R}], [313.6, 0.8, -6.4, 0.0, 'idle', {eye: 'half', mouth: 'smirk'}, {y: R}], [316.0, 0.8, -6.4, 0.0, 'idle', {eye: 'half', mouth: 'smirk'}, {y: R, pre: (c: any) => { c.arm('R', V(0.1, 0.8, 0.5), V(0.1, 0.5, 0.85)); }}], [317.4, 0.8, -6.4, 0.0, 'idle', 'grin', {y: R}]],
			duke: [[305.5, 0.9, -5.7, 'you', 'idle', 'smug', {y: R}], [306.7, 0.9, -5.7, 0.0, 'Punch_Cross@0.35', 'angry', {y: R}], [312.0, 0.9, -5.7, 0.0, 'idle', {eye: 'tiny', mouth: 'o', brow: 0.8}, {y: R}], [313.6, 0.9, -5.7, 0.0, 'idle', {eye: 'tiny', mouth: 'o', brow: 0.8}, {y: R}], [316.0, 0.9, -5.7, 0.0, 'idle', {eye: 'tiny', mouth: 'o', brow: 0.8, look: [0, 0]}, {y: R}], [316.8, 0.9, -5.7, 0.0, 'Hit_Head', 'shocked', {y: R}], [318.6, 0.9, -5.7, 0.0, 'idle', 'angry', {y: R}]],
			ref: [[305.5, -0.5, -6.8, 0.3, 'idle', 'calm', {y: R}]]},
		shots: [
			A(305.5, [0, 1.5, 0.5], [0, 1.4, -5], 44),
			H(306.7, 'cu', 'duke', {side: -30, d: 3.2}),
			A(308.0, [3.6, 1.6, -3.5], [0.9, 1.6, -5.6], 36),
			H(309.0, 'mcu', 'duke', {side: 70, d: 3.6}),
			H(311.0, 'cu', 'you', {side: 20, d: 2.4}),
			H(312.0, 'low', 'you', {side: 95, d: 3.4}),
			A(313.1, [-1.8, 1.9, -2.6], [0.6, 1.4, -5.8], 36),
			H(314.5, 'full', 'you', {side: 150, d: 4.5}),
			H(316.0, 'mcu', 'you', {side: 140, d: 3.0}),
			H(316.8, 'cu', 'duke', {side: 160, d: 2.6})],
		txt: [{a: 306.8, b: 311.2, s: 'SLOW...', x: 1450, y: 230, size: 170, rot: 0.05}, {a: 316.3, b: 318.5, s: 'tap', x: 960, y: 250, size: 130, rot: -0.05}]},
	// ---------- 318.6 40 секунд промахов ----------
	{a: 318.6, b: 326.8, loc: 'gym', light: 'sunset_front_warm', focus: [0, 1.4, -5],
		tr: {...gymCrowd,
			you: [[318.6, 0.0, -4.4, 'duke', 'idle', 'grin', {y: R}]],
			duke: [[318.6, 0.0, -5.6, 'you', 'Punch_Cross@1.0', 'angry', {y: R}]]},
		extra: ({ch, T}) => { const s = Math.sin(T * 2.4); ch.you.root.position.x += s * 0.3; ch.you.bend(/^spine_0[123]$/, 0.15, s * 0.25, 0); ch.you.sync(1); },
		shots: [
			A(318.6, [-3.4, 1.6, -2.0], [0, 1.3, -5], 40),
			H(320.0, 'mcu', 'duke', {side: 160, d: 3.6}),
			H(321.0, 'cu', 'you', {side: 15, d: 2.2}),
			A(322.4, [3.8, 2.4, -2.4], [0, 1.2, -5], 40),
			H(323.8, 'cu', 'you', {side: -30, d: 2.1}),
			A(325.0, [0.6, 3.6, -3.6], [0, 0.9, -5], 46)],
		txt: [{a: 321.0, b: 326.5, s: '40 SEC.', x: 1500, y: 220, size: 150, rot: 0.04}, {a: 323.8, b: 326.6, s: 'ORANGE? BLACK?', x: 940, y: 900, size: 100, rot: -0.03}]},
	// ---------- 326.8 руки тяжелеют ----------
	{a: 326.8, b: 346.1, loc: 'gym', light: 'sunset_front_warm', focus: [0, 1.4, -5],
		tr: {...crowd(326.8, 326.8, 326.8),
			you: [[326.8, 0.0, -4.4, 'duke', 'idle', 'worried', {y: R}], [329.7, 0.0, -4.4, 'duke', 'idle', 'scared', {y: R, ...ARMS_DOWN}], [334.5, 0.0, -4.4, 'duke', 'idle', {eye: 'tiny', mouth: 'o', brow: 0.6, sweat: 2, lines: 0.6}, {y: R, ...ARMS_DOWN}], [338.9, 0.0, -4.4, 'duke', 'idle', {eye: 'half', mouth: 'o', talk: 0.5, sweat: 2}, {y: R, ...ARMS_DOWN}], [343.6, 0.0, -4.4, 'duke', 'idle', 'jawdrop', {y: R, ...ARMS_DOWN}]],
			duke: [[326.8, 0.0, -5.7, 'you', 'idle', 'smug', {y: R}], [343.6, 0.0, -5.7, 'you', 'idle', 'grin', {y: R}]]},
		extra: ({ch, T}) => { const br = Math.sin(T * 5.5) * 0.08; ch.you.bend(/^spine_0[123]$/, 0.35 + br, 0, 0); ch.you.sync(1); },
		shots: [
			H(326.8, 'cu', 'you', {side: 20, d: 2.1}),
			A(328.5, [0, 1.7, -2.4], [0, 1.2, -5.2], 40),
			H(329.7, 'mcu', 'you', {side: -35, d: 3.0}),
			A(331.6, [-3.6, 1.6, -3.0], [0, 1.0, -5], 40),
			H(334.5, 'cu', 'you', {side: 30, d: 2.0}),
			H(337.6, 'mcu', 'you', {side: 40, d: 2.6}),
			H(338.9, 'cu', 'you', {side: -20, d: 1.9}),
			H(340.5, 'full', 'you', {side: 60, d: 4.5}),
			H(341.7, 'cu', 'you', {side: 25, d: 2.0}),
			H(343.6, 'cu', 'duke', {side: 150, d: 2.9})],
		txt: [{a: 337.6, b: 340.4, s: '2:00', x: 1500, y: 230, size: 150}, {a: 340.5, b: 343.5, s: '1:30', x: 1500, y: 230, size: 150}]},
	// ---------- 346.1 синий квадрат ----------
	{a: 346.1, b: 365.6, loc: 'gym', light: 'sunset_front_warm', focus: [0, 1.2, -4.8],
		tr: {...crowd(346.1, 346.1, 346.1),
			you: [[346.1, 0.0, -3.3, PI, 'idle', 'worried', {y: R}], [350.7, 0.0, -3.3, PI, 'idle', {eye: 'dot', brow: -0.5, mouth: 'flat'}, {y: R}], [351.7, 0.0, -4.8, 'duke', 'idle', 'determined', {y: R}], [359.8, 0.0, -4.8, 'duke', 'idle', 'determined', {y: R}]],
			duke: [[346.1, 0.0, -6.2, 'you', 'idle', 'smug', {y: R}], [352.3, 0.0, -6.2, 'you', 'Punch_Cross@1.1', 'angry', {y: R}], [362.1, 0.0, -6.2, 'you', 'idle', {eye: 'tiny', mouth: 'o', brow: 0.7}, {y: R}]]},
		extra: ({ch, T}) => { if (T > 352.3) { const s = Math.sin(T * 3.1); ch.you.root.position.x += s * 0.15; ch.you.root.position.z += Math.cos(T * 2.1) * 0.08; ch.you.bend(/^spine_0[123]$/, 0.1, s * 0.15, 0); ch.you.sync(1); } },
		shots: [
			A(346.1, [0, 1.7, -2.6], [0, 0.1, -4.8], 40),
			A(347.3, [0.6, 3.4, -3.8], [0, 0.9, -4.8], 40),
			H(350.7, 'full', 'you', {side: 30, d: 4.6}),
			A(351.8, [1.4, 0.7, -2.6], [0, 0.9, -4.8], 34),
			H(352.3, 'mcu', 'you', {side: 25, d: 2.9}),
			H(354.8, 'low', 'you', {side: 45, d: 3.2}),
			A(356.5, [0.2, 2.0, -2.2], [0, 1.3, -4.8], 36),
			H(359.8, 'cu', 'you', {side: 20, d: 2.0}),
			A(362.1, [0, 5.5, -3.0], [0, 0.9, -4.8], 40),
			H(363.1, 'cu', 'you', {side: -25, d: 2.1})],
		txt: [{a: 346.2, b: 350.5, s: 'BLUE FIZZ?', x: 960, y: 190, size: 150, rot: -0.04}, {a: 352.3, b: 356.4, s: '364 DAYS', x: 1480, y: 220, size: 140, rot: 0.04}, {a: 356.5, b: 359.7, s: '6 INCHES', x: 460, y: 230, size: 140, rot: -0.05}, {a: 359.9, b: 362.1, s: '90 SEC.', x: 1500, y: 230, size: 150}]},
	// ---------- 365.6 Эдди прыгает на руки ----------
	{a: 365.6, b: 368.8, loc: 'gym', light: 'sunset_front_warm', focus: [0, 1.2, -3.8],
		tr: {...crowd(365.6, 365.6, 368.8),
			eddie: [[365.6, 0.2, -1.0, 0.0, 'Jog_Fwd_Loop', 'happy'], [366.4, 0.2, -3.7, 0.0, 'idle', 'happy', {y: R}], [367.3, 0.2, -3.8, 0.0, 'Death01', 'laugh', {y: R, once: true}]],
			you: [[365.6, 0.0, -4.4, 'eddie', 'idle', {eye: 'dot', brow: 0.2}, {y: R}], [366.4, 0.0, -4.4, 'eddie', 'idle', 'shocked', {y: R}], [367.3, 0.0, -4.4, 'eddie', 'Death01', 'laugh', {y: R, once: true}]],
			duke: [[365.6, 1.0, -6.2, 0.0, 'idle', 'angry', {y: R}]]},
		shots: [A(365.6, [4.0, 1.8, -2.0], [0.2, 1.3, -3.6], 38), A(366.5, [-2.2, 1.6, -1.6], [0.1, 1.3, -4.0], 34), A(367.4, [3.0, 3.4, -1.2], [0.1, 0.9, -4.0], 42)]},
	// ---------- 368.8 мотоцикл домой ----------
	{a: 368.8, b: 372.9, loc: 'street', light: 'sunset_side_long', focus: [-2, 1, 8],
		tr: {you: [[368.8, 16.0, 12.0, -PI / 2, 'idle', 'happy'], [371.0, -3.6, 5.6, -PI, 'idle', 'happy']]},
		extra: ({ch, st, L, T}) => { const u = Math.min(1, Math.max(0, (T - 368.8) / 3.2)); const x = 16 - 19.6 * Math.min(1, u * 1.25), z = u < 0.7 ? 12.0 : 12.0 - (u - 0.7) / 0.3 * 6.4; const yaw = u < 0.7 ? -PI / 2 : -PI / 2 - Math.min(1, (u - 0.7) / 0.3) * PI / 2 * 0.9;
			place(st, 'bike', mkBike, L.w(x, 0, z), yaw, 1.15); place(st, 'tree', mkTree, L.w(-3.6, 0, 1.6), 0, 1.0);
			const hp = V(x, 0.45, z); ch.you.place(L.o.x + x, 0.5, z, yaw, 1, 1); ch.you.play('Driving_Loop', T); ch.you.sync(1); void hp; },
		shots: [
			A(368.8, [10.0, 1.2, 15.5], [4.0, 1.0, 12.0], 38),
			A(370.0, [-2.0, 1.2, 9.0], [-1.0, 0.8, 8.0], 38),
			A(371.2, [2.0, 1.4, 9.5], [-3.6, 1.0, 3.6], 40),
			A(372.0, [-6.5, 1.6, 7.0], [-3.6, 1.8, 2.0], 34)],
		txt: [{a: 370.8, b: 372.8, s: 'PARKED', x: 1500, y: 220, size: 120, rot: 0.04}]},
	// ---------- 372.9 спать в шесть ----------
	{a: 372.9, b: 379.6, loc: 'house', light: 'room_lamp_warm', focus: [-2.2, 1, -1],
		tr: {you: [[372.9, -2.3, 0.8, PI, 'idle', 'happy'], [374.6, -2.3, -0.9, PI * 0.5, 'Sitting_Idle_Loop', 'calm', {y: 0.32}], [376.0, -2.5, -1.15, 0.0, 'Death01', {eye: 'closed', mouth: 'smile'}, {y: 0.7, once: true}]]},
		shots: [
			A(372.9, [-1.8, 1.4, 3.6], [-2.3, 1.0, 0.8], 40),
			A(374.6, [-1.0, 1.1, 0.9], [-2.4, 0.8, -1.0], 36),
			A(376.0, [-0.9, 1.6, 1.2], [-2.4, 0.7, -1.2], 34),
			A(377.6, [-1.2, 2.3, 2.0], [-2.4, 0.5, -1.2], 40)],
		txt: [{a: 373.4, b: 375.8, s: '6:00 PM', x: 1500, y: 220, size: 160}, {a: 376.1, b: 379.4, s: 'DAY 366', x: 960, y: 200, size: 180, rot: -0.03}]},
	// ---------- 379.6 Рен и два супа ----------
	{a: 379.6, b: 386.3, loc: 'yard', light: 'sunset_front_warm', focus: [0, 1, 0],
		tr: {
			ren: [[379.6, 0.9, 0.4, 'you', 'Crouch_Idle_Loop', 'happy'], [381.9, 0.9, 0.4, 'you', 'Crouch_Idle_Loop', 'calm'], [385.1, 0.9, 0.4, 'you', 'Crouch_Idle_Loop', 'grin']],
			you: [[379.6, -1.8, 2.4, 'ren', 'idle', 'happy'], [381.0, -0.5, 0.9, 'ren', 'idle', 'happy'], [383.0, -0.5, 0.9, 'ren', 'idle', 'grin']],
		},
		extra: ({st, L}) => { place(st, 'bowlA', mkBowl, L.w(1.3, 0, 0.45), 0.5, 1.5); place(st, 'bowlB', mkBowl, L.w(0.5, 0, 0.9), 2.0, 1.5); },
		shots: [
			A(379.6, [-3.4, 1.4, 4.8], [0.5, 0.6, 0.4], 38),
			H(381.0, 'cu', 'ren', {side: 30, d: 2.2}),
			H(381.9, 'cu', 'you', {side: -30, d: 2.1}),
			A(383.0, [1.0, 1.2, 3.6], [0, 1.2, 0.6], 36),
			H(385.1, 'cu', 'ren', {side: -20, d: 2.1})],
		txt: [{a: 381.9, b: 383.0, s: 'WIN?', x: 560, y: 260, size: 160, rot: -0.05}, {a: 383.1, b: 385.9, s: 'KEYS!', x: 1400, y: 240, size: 160, rot: 0.05}]},
];
