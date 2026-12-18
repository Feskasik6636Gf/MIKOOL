// 492.5–611.6 с: пробуждение, поиски в сети, три звонка, правда про Рена, под кроватью, дни 731 и 750.
import type {Scene, ShotSpec} from './dsl';
import {PI} from './common';
import {place, hold, chestMark, mkFork, mkHorse, mkPhone, mkHat, mkTree} from './props';
import {V, toon} from '../engine/core';
import * as THREE from 'three';

const H = (a: number, k: any, who: string, o: any = {}): ShotSpec => ({a, c: {k, who, ...o}});
const A = (a: number, p: number[], l: number[], fov = 36, o: any = {}): ShotSpec => ({a, c: {k: 'at', p, l, fov, ...o}});
const hat = (ch: any, who: string, on = true) => hold(ch[who], 'head', 'hat', mkHat(false), on, [0, 0.12, 0], [0, 0, 0], 1.0);
const DESK = [-3.3, 0.9];   // стул героя у ноутбука

export const story5: Scene[] = [
	// ---------- 492.5 проснулся на полу ----------
	{a: 492.5, b: 512.3, loc: 'house', light: 'room_lamp_warm', focus: [-2.5, 1, 0.5],
		tr: {you: [[492.5, -2.6, 1.2, PI, 'Death01', {eye: 'closed'}, {once: true}], [493.6, -2.6, 1.2, PI, 'Death01', {eye: 'dot', brow: 0.4}, {once: true}], [494.0, -2.6, 1.2, PI, 'idle', {eye: 'wide', brow: 0.6}, {cut: true}], [496.2, -2.6, 1.2, PI * 0.5, 'idle', {eye: 'dot', brow: 0.3, mouth: 'flat'}], [498.6, -2.6, 1.2, PI * 0.5, 'idle', 'worried'], [500.1, -2.6, 1.2, 0.0, 'idle', {eye: 'dot', brow: 0.3, mouth: 'flat'}], [503.0, -3.3, 0.9, -PI / 2, 'Sitting_Idle_Loop', {eye: 'dot', brow: -0.2}], [506.3, -3.3, 0.9, -PI / 2, 'Sitting_Idle_Loop', {eye: 'wide', brow: 0.4}], [510.1, -3.3, 0.9, -PI / 2, 'Sitting_Idle_Loop', 'worried']]},
		extra: ({st, L, ch, T}) => { place(st, 'fork', mkFork, L.w(-2.0, 0.79, -0.65), 0.5, 2.0, [0, 0, 0.3]); if (T > 496 && T < 498.4) ch.you.sync(1); void ch; },
		shots: [
			A(492.5, [-1.2, 0.8, 3.0], [-2.6, 0.2, 1.2], 42),
			H(494.0, 'cu', 'you', {side: 30, d: 2.2}),
			A(494.6, [-1.8, 3.0, 1.3], [-2.0, 0.5, 1.2], 50),
			A(496.2, [-3.2, 1.4, 2.8], [-2.8, 1.3, 1.2], 24),
			A(498.6, [-1.0, 1.5, 3.2], [-2.6, 1.3, 1.2], 34),
			A(500.1, [-1.4, 1.0, -0.2], [-2.0, 0.8, -0.65], 24),
			A(503.0, [-2.2, 1.5, 3.0], [-3.8, 1.0, 0.9], 40),
			H(506.3, 'cu', 'you', {side: -20, d: 2.0}),
			A(508.0, [-1.8, 2.0, 2.2], [-3.9, 1.0, 0.9], 30),
			H(510.1, 'cu', 'you', {side: 30, d: 1.8, fov: 26})],
		txt: [{a: 494.1, b: 496.1, s: 'SUNDAY 7:00', x: 1450, y: 220, size: 130, rot: 0.04}, {a: 496.3, b: 498.5, s: 'OUCH', x: 500, y: 250, size: 150, rot: -0.06}, {a: 498.7, b: 500.0, s: 'MISSED CALLS: 8', x: 960, y: 190, size: 110}, {a: 500.2, b: 502.8, s: 'FORK!', x: 1450, y: 230, size: 150, rot: 0.05}, {a: 503.1, b: 509.0, s: 'WORLD MAP', x: 960, y: 170, size: 110, rot: -0.03}]},
	// ---------- 512.3 лошадь ----------
	{a: 512.3, b: 514.1, loc: 'street', light: 'sunset_front_warm', focus: [0, 1, 5],
		tr: {},
		extra: ({st, L}) => { place(st, 'horse', mkHorse, L.w(2.2, 0, 4.0), -0.6, 1.0); place(st, 'tree', mkTree, L.w(-3.6, 0, 1.6), 0, 1); },
		shots: [A(512.3, [-3, 1.5, 11], [2.2, 1.4, 4.0], 38), A(513.2, [4.0, 1.8, 9.0], [2.2, 1.7, 4.4], 30)],
		txt: [{a: 512.4, b: 514.0, s: 'HORSE.', x: 1450, y: 250, size: 170, rot: 0.04}]},
	// ---------- 514.1 девять часов в сети ----------
	{a: 514.1, b: 523.0, loc: 'house', light: 'room_lamp_warm', focus: [-3, 1, 0.9],
		tr: {you: [[514.1, -3.3, 0.9, -PI / 2, 'Sitting_Idle_Loop', {eye: 'dot', brow: -0.2}], [517.4, -3.3, 0.9, -PI / 2, 'Sitting_Idle_Loop', {eye: 'dot', brow: 0.2, mouth: 'flat'}], [519.7, -3.3, 0.9, -PI / 2, 'Sitting_Idle_Loop', {eye: 'half', brow: 0.3}]]},
		extra: ({ch, T}) => { ch.you.bend(/^spine_0[123]$/, 0.1 + 0.05 * Math.sin(T * 1.1), 0, 0); ch.you.sync(1); },
		shots: [
			A(514.1, [-1.8, 1.6, 2.8], [-3.7, 1.0, 0.9], 38),
			A(515.8, [-2.8, 1.3, 1.4], [-4.0, 1.0, 0.9], 26),
			H(517.4, 'cu', 'you', {side: -30, d: 2.0}),
			A(518.7, [-2.4, 2.4, 3.0], [-3.6, 0.9, 0.9], 40),
			H(519.7, 'cu', 'you', {side: 30, d: 1.9}),
			A(521.4, [-1.6, 1.0, 2.0], [-4.0, 1.0, 0.9], 30)],
		txt: [{a: 514.2, b: 517.3, s: '9 HOURS', x: 1450, y: 210, size: 150, rot: 0.04}, {a: 517.5, b: 522.8, s: '2 SUNS + WHITE GRASS?', x: 960, y: 900, size: 100, rot: -0.03}]},
	// ---------- 523.0 дантист ----------
	{a: 523.0, b: 525.2, loc: 'dentist', light: 'room_lamp_warm', focus: [0, 1.2, 0],
		tr: {dentist: [[523.0, -0.4, 0.2, 0.0, 'talk', 'calm']]},
		shots: [A(523.0, [1.4, 1.6, 3.1], [-0.4, 1.3, 0.2], 34), A(524.2, [-1.8, 1.4, 2.2], [-0.4, 1.4, 0.2], 28)],
		txt: [{a: 523.1, b: 525.1, s: 'PORTUGAL', x: 1450, y: 230, size: 140, rot: 0.04}]},
	{a: 525.2, b: 528.3, loc: 'ohio', light: 'room_lamp_warm', focus: [0, 1.2, 0],
		tr: {woman: [[525.2, -0.2, 0.3, 0.0, 'talk', 'happy']]},
		shots: [A(525.2, [1.2, 1.6, 3.2], [-0.2, 1.3, 0.3], 34), A(526.8, [-1.6, 1.3, 2.0], [-3.4, 1.4, -1.0], 40)],
		txt: [{a: 525.3, b: 528.2, s: 'OHIO', x: 1450, y: 230, size: 170, rot: 0.04}]},
	{a: 528.3, b: 533.9, loc: 'aus', light: 'room_lamp_warm', focus: [0, 1.0, 0],
		tr: {girl: [[528.3, 0.0, 0.3, 0.0, 'talk', 'happy']]},
		scale: {girl: 0.82},
		shots: [A(528.3, [1.2, 1.4, 3.2], [0, 1.1, 0.3], 36), A(530.1, [-0.8, 1.1, 1.9], [0, 1.1, 0.3], 28), A(531.8, [2.0, 1.2, 1.4], [0.3, 0.9, -1.4], 36)],
		txt: [{a: 528.4, b: 530.0, s: 'AUSTRALIA', x: 1450, y: 230, size: 130, rot: 0.04}, {a: 530.1, b: 533.8, s: 'THE ELEVATOR!', x: 960, y: 190, size: 120, rot: -0.03}]},
	// ---------- 533.9 все помнят ----------
	{a: 533.9, b: 541.0, loc: 'house', light: 'room_lamp_warm', focus: [-3, 1, 0.9],
		tr: {you: [[533.9, -3.3, 0.9, -PI / 2, 'Sitting_Idle_Loop', {eye: 'dot', brow: 0.2}], [535.6, -3.3, 0.9, -PI / 2, 'Sitting_Idle_Loop', {eye: 'dot', brow: -0.3, mouth: 'smirk'}], [538.2, -3.3, 0.9, -PI / 2, 'Sitting_Idle_Loop', {eye: 'wide', brow: 0.9, mouth: 'o'}], [539.3, -3.3, 0.9, -PI / 2, 'Sitting_Idle_Loop', 'jawdrop']]},
		shots: [H(533.9, 'cu', 'you', {side: -30, d: 2.0}), A(535.6, [-2.2, 1.6, 2.6], [-3.7, 1.0, 0.9], 36), H(538.2, 'cu', 'you', {side: -15, d: 1.7, fov: 24}), A(539.3, [-2.6, 1.0, 1.6], [-3.4, 1.3, 0.9], 22), H(540.2, 'cu', 'you', {side: 20, d: 1.6, fov: 22})],
		txt: [{a: 534.0, b: 535.5, s: 'EVERYONE REMEMBERS REN', x: 960, y: 180, size: 100, rot: -0.03}, {a: 535.7, b: 538.0, s: 'WINNING', x: 1450, y: 230, size: 140, rot: 0.04}, {a: 539.4, b: 541.0, s: 'YOU LOST.', x: 960, y: 230, size: 200, rot: -0.05}]},
	// ---------- 541.0 перезвон дантисту ----------
	{a: 541.0, b: 550.2, loc: 'dentist', light: 'room_lamp_warm', focus: [0, 1.2, 0],
		tr: {dentist: [[541.0, -0.4, 0.2, 0.0, 'idle', 'calm'], [544.5, -0.4, 0.2, 0.0, 'talk', {eye: 'sad', brow: 0.4, mouth: 'flat'}], [547.2, -0.4, 0.2, 0.0, 'idle', 'calm'], [548.3, -0.4, 0.2, 0.0, 'talk', {eye: 'closed', mouth: 'wavy', brow: 0.7, jaw: 0.6}]]},
		shots: [A(541.0, [1.3, 1.6, 3.2], [-0.4, 1.3, 0.2], 34), A(544.5, [-1.4, 1.5, 2.4], [-0.4, 1.4, 0.2], 28), A(546.0, [1.0, 1.4, 2.0], [-0.4, 1.45, 0.2], 24), A(548.3, [0.2, 1.5, 2.0], [-0.4, 1.45, 0.2], 22)],
		txt: [{a: 542.0, b: 544.4, s: 'DID HE REALLY DIE?', x: 960, y: 180, size: 100, rot: -0.03}, {a: 548.4, b: 550.1, s: 'AAAAH-OOOH', x: 960, y: 880, size: 120, rot: 0.04}]},
	// ---------- 550.2 400 раз; сукин сын ----------
	{a: 550.2, b: 562.5, loc: 'yard', light: 'sunset_front_warm', focus: [0, 1, 0],
		tr: {
			you: [[550.2, -0.6, 0.0, 'ren', 'Punch_Cross', 'angry'], [553.4, -0.6, 0.0, 'ren', 'Punch_Cross', 'happy']],
			ren: [[550.2, 0.7, 0.0, 'you', 'idle', 'grin'], [551.0, 0.7, 0.0, 'you', 'Death01', 'laugh', {once: true}], [553.4, 0.7, 0.0, 'you', 'idle', 'smug'], [554.0, 0.7, 0.0, 'you', 'Death01', 'laugh', {once: true}], [556.1, 0.7, 0.0, 'you', 'idle', 'grin'], [557.9, 0.7, 0.0, 'you', 'idle', 'grin'], [559.6, 0.7, 0.0, 'you', 'idle', 'smug']],
		},
		extra: ({ch}) => { hat(ch, 'you'); hold(ch.ren, 'head', 'hat2', mkHat(true), true, [0, 0.12, 0], [0, 0, 0], 1.0); },
		shots: [
			H(550.2, 'two', 'you', {b: 'ren', d: 5.0, side: 1}),
			H(551.0, 'full', 'ren', {side: 70, d: 4.6}),
			H(553.4, 'cu', 'you', {side: 20, d: 2.1}),
			H(554.0, 'low', 'ren', {side: 40, d: 3.2}),
			H(556.1, 'cu', 'you', {side: -25, d: 2.0}),
			H(557.9, 'cu', 'ren', {side: 20, d: 2.1}),
			H(559.6, 'two', 'you', {b: 'ren', d: 6.0, side: -1})],
		txt: [{a: 550.3, b: 553.3, s: '400 TIMES', x: 1480, y: 220, size: 150, rot: 0.04}, {a: 556.2, b: 557.8, s: 'SNEAKY!', x: 480, y: 240, size: 150, rot: -0.06}]},
	// ---------- 562.5 зубы ----------
	{a: 562.5, b: 580.4, loc: 'dentist', light: 'room_lamp_warm', focus: [0, 1.2, 0],
		tr: {dentist: [[562.5, -0.4, 0.2, 0.0, 'idle', 'calm'], [567.0, -0.4, 0.2, 0.0, 'talk', 'calm'], [568.9, -0.4, 0.2, 0.0, 'talk', {eye: 'sad', brow: 0.4, mouth: 'flat'}], [571.0, -0.4, 0.2, 0.0, 'talk', 'happy'], [573.6, -0.4, 0.2, 0.0, 'talk', {eye: 'happy', mouth: 'grin', brow: 0.2}], [578.9, -0.4, 0.2, 0.0, 'talk', 'smug']]},
		shots: [A(562.5, [1.3, 1.6, 3.2], [-0.4, 1.3, 0.2], 34), A(564.7, [-1.4, 1.5, 2.4], [-0.4, 1.4, 0.2], 28), A(567.0, [0.8, 1.5, 2.0], [-0.4, 1.45, 0.2], 24), A(569.0, [-1.0, 1.0, 2.8], [-0.4, 1.3, 0.2], 30), A(571.0, [1.2, 1.5, 2.2], [-0.4, 1.45, 0.2], 24), A(573.6, [-0.4, 1.5, 1.8], [-0.4, 1.5, 0.2], 18), A(575.6, [1.4, 1.6, 3.0], [-0.4, 1.3, 0.2], 34), A(578.9, [-0.2, 1.5, 2.2], [-0.4, 1.45, 0.2], 24)],
		txt: [{a: 567.1, b: 569.0, s: 'MY TEETH.', x: 1450, y: 230, size: 140, rot: 0.04}, {a: 571.1, b: 573.5, s: '32!', x: 480, y: 250, size: 240, rot: -0.06}]},
	// ---------- 580.4 пустое место под кроватью ----------
	{a: 580.4, b: 592.2, loc: 'house', light: 'room_lamp_warm', focus: [-2.3, 0.6, -0.5],
		tr: {you: [[580.4, -2.3, 1.2, PI, 'idle', 'calm'], [582.7, -2.3, 1.2, PI, 'idle', {eye: 'dot', brow: 0.4}], [585.0, -2.5, -0.4, PI * 0.5, 'Sitting_Idle_Loop', {eye: 'dot', brow: -0.4, mouth: 'flat'}, {y: 0.32}], [588.9, -2.5, -0.4, PI * 0.5, 'Sitting_Idle_Loop', 'determined', {y: 0.32}]]},
		shots: [
			H(580.4, 'mcu', 'you', {side: 30, d: 3.0}),
			A(581.8, [-2.3, 0.28, 2.4], [-2.3, 0.28, -0.9], 34),
			A(583.5, [-2.3, 0.18, 0.6], [-2.3, 0.2, -1.0], 28),
			A(585.0, [-0.8, 0.9, -0.5], [-0.55, 0.6, -1.7], 24),
			H(586.5, 'cu', 'you', {side: 40, d: 2.0}),
			A(588.9, [-1.4, 1.6, 2.4], [-2.4, 1.0, -0.4], 38),
			H(590.5, 'cu', 'you', {side: -20, d: 1.9})],
		txt: [{a: 582.8, b: 584.8, s: 'MISSING PARTS', x: 960, y: 190, size: 120, rot: -0.03}, {a: 585.1, b: 588.8, s: '5:55 = 270 DAYS', x: 1450, y: 220, size: 130, rot: 0.04}]},
	// ---------- 592.2 день 731: удар в рот ----------
	{a: 592.2, b: 602.0, loc: 'yard', light: 'sunset_front_warm', focus: [0, 1, 0],
		tr: {
			you: [[592.2, -1.0, 0.0, 'ren', 'idle', 'determined'], [595.0, -1.0, 0.0, 'ren', 'Punch_Cross', 'angry'], [598.0, -0.8, 0.0, 'ren', 'idle', 'smug']],
			ren: [[592.2, 0.0, 0.0, 'you', 'idle', 'calm'], [595.7, 0.0, 0.0, 'you', 'Hit_Head', {eye: 'tiny', mouth: 'o', brow: 0.8}], [597.0, 0.0, 0.0, 'you', 'idle', {eye: 'dot', mouth: 'flat'}], [600.2, 0.0, 0.0, 'you', 'talk', 'grin']],
		},
		extra: ({ch}) => { hat(ch, 'you'); hold(ch.ren, 'head', 'hat2', mkHat(true), true, [0, 0.12, 0], [0, 0, 0], 1.0); },
		shots: [H(592.2, 'two', 'you', {b: 'ren', d: 5.0, side: 1}), H(594.6, 'full', 'you', {side: 80, d: 4.6}), H(595.7, 'cu', 'ren', {side: 20, d: 2.0}), H(597.5, 'cu', 'you', {side: -25, d: 2.0}), H(599.3, 'cu', 'ren', {side: -20, d: 2.0}), H(600.4, 'mcu', 'you', {side: 30, d: 3.0})],
		txt: [{a: 592.3, b: 595.0, s: 'DAY 731', x: 1500, y: 220, size: 160}, {a: 598.0, b: 599.4, s: 'THAT\'S FOR THE ROOF', x: 960, y: 200, size: 100, rot: -0.03}]},
	// ---------- 602.1 день 750: одновременный нокаут ----------
	{a: 602.0, b: 611.6, loc: 'yard', light: 'sunset_front_warm', focus: [0, 1, 0],
		tr: {
			you: [[602.0, -1.0, 0.0, 'ren', 'idle', 'determined'], [603.6, -1.0, 0.0, 'ren', 'Punch_Cross', 'angry'], [605.4, -0.9, 0.0, 'ren', 'Death01', 'shocked', {once: true}], [606.7, -0.9, 0.0, PI * 0.5, 'idle', {eye: 'wide', brow: 0.8, mouth: 'o'}, {cut: true}], [609.0, -0.9, 0.0, PI * 0.5, 'idle', 'worried']],
			ren: [[602.0, 0.5, 0.0, 'you', 'idle', 'calm'], [603.6, 0.5, 0.0, 'you', 'Punch_Cross', 'angry'], [605.4, 0.5, 0.0, 'you', 'Death01', 'shocked', {once: true}], [606.7, 1.2, 0.5, 'you', 'idle', 'grin', {cut: true}], [610.1, 1.2, 0.5, 'you', 'idle', 'smug']],
		},
		extra: ({ch, st, T}) => { hat(ch, 'you'); hold(ch.ren, 'head', 'hat2', mkHat(true), true, [0, 0.12, 0], [0, 0, 0], 1.0); chestMark(st, ch.you, true, '1'); hold(ch.you, 'head', 'tooth', () => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.03), toon('#fbfbf4')); g.add(m); return g; }, T > 606.7 && T < 611, [0, 0.04, 0.13], [0, 0, 0.3], 1.0); },
		shots: [H(602.0, 'two', 'you', {b: 'ren', d: 5.0, side: -1}), H(603.6, 'full', 'ren', {side: 80, d: 4.4}), A(604.9, [0.3, 1.6, 2.4], [-0.2, 1.5, 0.0], 24), H(605.4, 'full', 'you', {side: 60, d: 6.0}), H(606.7, 'cu', 'you', {side: 25, d: 2.0}), H(608.5, 'mcu', 'ren', {side: 40, d: 3.0}), H(610.1, 'cu', 'ren', {side: -20, d: 2.0})],
		txt: [{a: 602.1, b: 605.0, s: 'DAY 750', x: 1500, y: 220, size: 160}, {a: 606.8, b: 609.6, s: 'TOOTH IN FOREHEAD', x: 960, y: 190, size: 100, rot: -0.03}]},
];
void V; void mkPhone;
