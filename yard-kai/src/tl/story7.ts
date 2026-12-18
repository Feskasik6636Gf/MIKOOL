// 760.3–817.6 с: Рен просыпается в спальне, холодильник, мама, тост, магазин, мотоцикл, дерево, «Я нарисовал неправильно».
import * as THREE from 'three';
import type {Scene, ShotSpec} from './dsl';
import {PI} from './common';
import {place, hold, mkBread, mkToast, mkBike, mkTree, mkShoes, mkHelmet, mkSlidingDoor} from './props';
import {V} from '../engine/core';

const H = (a: number, k: any, who: string, o: any = {}): ShotSpec => ({a, c: {k, who, ...o}});
const A = (a: number, p: number[], l: number[], fov = 36, o: any = {}): ShotSpec => ({a, c: {k: 'at', p, l, fov, ...o}});
const FRIDGE_PUSH = {pre: (c: any) => { c.bend(/^spine_0[123]$/, 0.5, 0, 0); }};

export const story7: Scene[] = [
	// ---------- 760.3 рука, три секунды до семи ----------
	{a: 760.3, b: 768.2, loc: 'house', light: 'room_lamp_warm', focus: [-2.3, 0.6, -0.2],
		tr: {
			you: [[760.3, -2.3, -1.15, 0.0, 'Death01', {eye: 'closed', mouth: 'smile'}, {y: 0.7, once: true}], [761.7, -2.3, -1.15, 0.0, 'Death01', {eye: 'dot', brow: 0.4}, {y: 0.7, once: true}], [766.0, -2.3, -0.2, PI, 'Sitting_Idle_Loop', {eye: 'wide', brow: 0.8, mouth: 'o'}, {y: 0.32, cut: true}]],
			ren: [[760.3, -2.3, -0.0, PI / 2, 'Death01', {eye: 'closed'}, {once: true, cut: true}], [763.7, -2.3, 0.15, 0.2, 'Death01', {eye: 'dot', brow: 0.9, mouth: 'o'}, {once: true}], [767.1, -2.3, 0.3, 0.2, 'Death01', {eye: 'dot', brow: 0.9, mouth: 'o'}, {once: true}]],
		},
		shots: [
			A(760.3, [-1.5, 0.9, 2.6], [-2.3, 0.7, -0.5], 36),
			A(761.7, [-2.3, 0.25, 1.9], [-2.3, 0.3, -1.0], 30),
			A(763.7, [-1.2, 1.0, 1.9], [-2.3, 0.2, 0.2], 32),
			A(765.2, [-2.8, 0.5, 1.8], [-2.3, 0.3, -0.1], 30),
			A(767.1, [-1.0, 1.1, 1.1], [-2.3, 0.3, 0.2], 26)],
		txt: [{a: 760.4, b: 763.6, s: '6:59:57', x: 1500, y: 220, size: 150, rot: 0.04}, {a: 766.9, b: 768.1, s: 'GRAB!', x: 520, y: 240, size: 170, rot: -0.06}]},
	// ---------- 768.2 холодильник, мама ----------
	{a: 768.2, b: 776.7, loc: 'house', light: 'room_lamp_warm', focus: [2.2, 1, -0.5],
		tr: {
			ren: [[768.2, 1.4, -0.85, PI, 'idle', {eye: 'tiny', mouth: 'o', brow: 0.8}, FRIDGE_PUSH_ANY()]],
			you: [[768.2, 1.4, -0.3, PI, 'idle', 'angry', {pre: (c: any) => { c.leg('R', V(0, 0.45, 0.85), V(0, -0.8, 0.3)); }}], [772.4, 1.8, 0.2, 'mom', 'idle', 'happy'], [774.3, 1.8, 0.2, 'mom', 'talk', 'happy']],
			mom: [[768.2, 3.1, -0.62, 'ren', 'Sitting_Idle_Loop', {eye: 'wide', brow: 0.9, mouth: 'o'}], [770.6, 3.1, -0.62, 'you', 'Sitting_Idle_Loop', 'worried'], [774.3, 3.1, -0.62, 'you', 'Sitting_Idle_Loop', {eye: 'wide', brow: 0.6, mouth: 'o'}]],
		},
		extra: ({ch, T}) => { if (T >= 772.4) { ch.ren.root.visible = true; } },
		shots: [
			A(768.2, [2.8, 1.4, 1.8], [1.4, 1.0, -0.6], 38),
			H(769.6, 'mcu', 'mom', {side: -30, d: 3.0}),
			H(770.6, 'cu', 'mom', {side: 20, d: 2.2}),
			A(772.4, [3.4, 1.4, 2.6], [1.6, 0.9, -0.3], 36),
			H(774.3, 'cu', 'you', {side: 25, d: 2.1}),
			A(775.6, [0.6, 1.2, 1.8], [1.5, 0.9, -0.6], 34)],
		txt: [{a: 770.6, b: 772.3, s: 'WHO IS THAT?', x: 960, y: 190, size: 120, rot: -0.03}, {a: 774.4, b: 776.6, s: 'BEST FRIEND', x: 960, y: 190, size: 130, rot: 0.03}]},
	// ---------- 776.7 тост, буханка ----------
	{a: 776.7, b: 782.1, loc: 'house', light: 'room_lamp_warm', focus: [3.2, 1, -0.8],
		tr: {
			ren: [[776.7, 3.2, -0.8, PI, 'idle', {eye: 'wide', brow: 0.8, mouth: 'o'}], [779.7, 3.2, -0.8, PI, 'talk', 'happy']],
			mom: [[776.7, 3.1, 0.6, 'ren', 'idle', 'happy']],
			you: [[776.7, 2.0, 0.6, 'ren', 'idle', 'happy']],
		},
		extra: ({st, L, ch, T}) => { const k = Math.min(1, Math.max(0, (T - 776.9) / 0.3)); place(st, 'toast', mkToast, L.w(3.2, 0.95 + 0.3 * Math.sin(Math.min(1, k) * PI * 0.5), -1.6), 0, 1.6); hold(ch.ren, 'R', 'bread', mkBread, T > 779.7, [0, 0.05, 0.05], [0, 0, 1.3], 1.3); },
		shots: [
			A(776.7, [4.4, 1.6, 1.4], [3.2, 1.0, -1.2], 36),
			A(777.6, [3.3, 1.3, -0.1], [3.2, 1.05, -1.6], 22),
			H(778.4, 'cu', 'ren', {side: 30, d: 1.9}),
			H(779.7, 'mcu', 'ren', {side: -30, d: 2.8}),
			A(781.0, [4.6, 1.2, 1.6], [3.2, 0.9, -0.8], 32)],
		txt: [{a: 776.8, b: 779.6, s: 'TOAST!!', x: 960, y: 190, size: 180, rot: -0.03}, {a: 779.8, b: 782.0, s: 'WHOLE LOAF', x: 1450, y: 220, size: 130, rot: 0.05}]},
	// ---------- 782.1 унитаз, двери магазина ----------
	{a: 782.1, b: 786.7, loc: 'shop', light: 'overcast_soft_key', focus: [0, 1, -2],
		tr: {ren: [[782.1, -0.2, 0.8, PI, 'idle', 'angry'], [783.5, -0.2, 0.8, PI, 'Punch_Cross', 'angry']]},
		extra: ({st, L, T}) => { const o = Math.max(0, Math.sin((T - 783.5) * 4)) * 0.55; place(st, 'sdoor', mkSlidingDoor, L.w(-0.2, 0, -0.2), 0, 1); const g: any = (st as any).__props.sdoor; g.getObjectByName('dl').position.x = -0.55 - o; g.getObjectByName('dr').position.x = 0.55 + o; },
		shots: [
			A(782.1, [2.6, 1.6, 4.6], [-0.2, 1.0, 0.0], 38),
			A(783.5, [-2.0, 1.4, 3.0], [-0.2, 1.1, 0.0], 36),
			A(785.0, [1.0, 1.2, 2.4], [-0.2, 1.1, 0.0], 30)],
		txt: [{a: 782.2, b: 783.4, s: 'FLUSH!', x: 520, y: 240, size: 170, rot: -0.06}, {a: 783.6, b: 786.6, s: 'GROCERY STORE DOORS: 1  REN: 0', x: 960, y: 190, size: 90, rot: -0.02}]},
	// ---------- 786.7 опаздываешь, шлем ----------
	{a: 786.7, b: 795.1, loc: 'street', light: 'sunset_front_warm', focus: [0, 1, 8],
		tr: {
			you: [[786.7, 2.0, 8.5, 'ren', 'idle', 'worried'], [788.9, 2.0, 8.5, 'ren', 'idle', 'happy'], [790.7, 2.0, 8.5, 'ren', 'talk', 'smug']],
			ren: [[786.7, 3.6, 8.5, 'you', 'idle', 'calm'], [788.9, 3.6, 8.5, 'you', 'idle', {eye: 'dot', mouth: 'o', brow: 0.4}], [790.7, 3.6, 8.5, 'you', 'talk', 'worried']],
		},
		extra: ({st, L, ch, T}) => { place(st, 'bike', mkBike, L.w(0.2, 0, 10.2), PI / 2, 1.2); place(st, 'tree', mkTree, L.w(-3.6, 0, 1.6), 0, 1.0); hold(ch.you, 'R', 'helmet', mkHelmet, T < 789.6, [0, 0.1, 0.05], [0.4, 0, 0], 1.0); hold(ch.ren, 'head', 'helmet2', mkHelmet, T > 789.8, [0, 0.12, 0], [0, 0, 0], 1.5); },
		shots: [
			A(786.7, [4.0, 1.6, 12.4], [2.4, 1.2, 8.5], 38),
			H(787.8, 'cu', 'you', {side: 25, d: 2.2}),
			A(788.9, [3.0, 1.4, 10.6], [3.2, 1.3, 8.5], 24),
			H(790.7, 'cu', 'ren', {side: -25, d: 2.1}),
			A(792.0, [-0.8, 1.2, 12.2], [0.2, 0.9, 10.2], 36)],
		txt: [{a: 786.8, b: 788.8, s: 'LATE FOR SCHOOL', x: 960, y: 190, size: 110, rot: -0.03}, {a: 792.1, b: 795.0, s: '$800 BUYS...', x: 960, y: 190, size: 140, rot: 0.03}]},
	// ---------- 795.1 мотоцикл, обувь ----------
	{a: 795.1, b: 806.0, loc: 'street', light: 'sunset_front_warm', focus: [0, 1, 8],
		tr: {
			you: [[795.1, 0.2, 10.2, PI / 2, 'Driving_Loop', 'happy', {y: 0.5}]],
			ren: [[795.1, -0.7, 10.2, PI / 2, 'Sitting_Idle_Loop', {eye: 'wide', brow: 0.7}, {y: 0.5}], [799.9, -0.7, 10.2, PI / 2, 'Sitting_Idle_Loop', 'calm', {y: 0.5}], [803.9, 0.6, 12.6, 'you', 'idle', 'calm']],
		},
		extra: ({st, L, ch, T}) => { place(st, 'bike', mkBike, L.w(0.2, 0, 10.2), PI / 2, 1.2); place(st, 'tree', mkTree, L.w(-3.6, 0, 1.6), 0, 1.0); hold(ch.ren, 'head', 'helmet2', mkHelmet, T < 800, [0, 0.12, 0], [0, 0, 0], 1.5); hold(ch.you, 'head', 'helmet', mkHelmet, true, [0, 0.12, 0], [0, 0, 0], 1.5); hold(ch.ren, 'R', 'shoes', mkShoes, T > 800.6, [0, 0.05, 0.05], [0, 0, 0], 1.2); if (T > 796.9 && T < 798.2) ch.you.root.position.x += Math.sin(T * 60) * 0.01; },
		shots: [
			A(795.1, [4.0, 1.4, 12.5], [0, 1.0, 10.2], 38),
			A(796.9, [-1.8, 1.2, 12.0], [0.2, 0.7, 10.2], 30),
			H(798.3, 'cu', 'ren', {side: 100, d: 2.0}),
			A(799.9, [1.8, 0.5, 11.8], [-0.7, 0.2, 10.2], 30),
			H(801.8, 'mcu', 'ren', {side: -30, d: 2.8}),
			A(803.9, [4.0, 1.5, 6.0], [0.6, 0.6, 12.0], 38)],
		txt: [{a: 798.3, b: 799.8, s: 'WAIT, WHAT?', x: 960, y: 200, size: 140, rot: -0.03}, {a: 801.8, b: 805.9, s: 'STRONG OPINIONS ABOUT GRASS', x: 960, y: 190, size: 90, rot: 0.03}]},
	// ---------- 806.0 двор, дерево, окно ----------
	{a: 806.0, b: 817.6, loc: 'street', light: 'sunset_front_warm', focus: [-3, 1.5, 3],
		tr: {
			ren: [[806.0, 0.6, 12.6, -2.8, 'idle', 'calm'], [806.2, 0.6, 12.6, 'idle', 'calm'], [808.5, -3.6, 2.1, PI, 'idle', {eye: 'dot', mouth: 'flat'}, {pre: (c: any) => { c.arm('R', V(-0.2, 0.1, 0.95), V(-0.15, 0.2, 0.95)); c.arm('L', V(0.2, 0.1, 0.95), V(0.15, 0.2, 0.95)); }}], [812.4, -3.6, 2.15, PI, 'idle', {eye: 'dot', mouth: 'flat', brow: 0.3}, {pre: (c: any) => { c.arm('R', V(-0.2, 0.1, 0.95), V(-0.15, 0.2, 0.95)); c.arm('L', V(0.2, 0.1, 0.95), V(0.15, 0.2, 0.95)); }}], [814.6, -3.6, 2.15, PI, 'idle', {eye: 'sad', mouth: 'smile', brow: 0.5}, {pre: (c: any) => { c.arm('R', V(-0.2, 0.1, 0.95), V(-0.15, 0.2, 0.95)); c.arm('L', V(0.2, 0.1, 0.95), V(0.15, 0.2, 0.95)); }}]],
			you: [[806.0, -1.6, -0.7, 0.0, 'idle', 'happy', {y: 2.58}]],
		},
		extra: ({st, L, T, ch}) => { place(st, 'bike', mkBike, L.w(0.2, 0, 10.2), PI / 2, 1.2); place(st, 'tree', mkTree, L.w(-3.6, 0, 1.6), 0, 1.0); if (T > 814.6) { ch.ren.headTurn.set(-0.5, 0, 0); } },
		shots: [
			A(806.0, [3.0, 1.4, 9.0], [0.6, 0.8, 12.0], 38),
			A(808.5, [-1.0, 1.0, 7.0], [-3.6, 1.0, 2.1], 40),
			H(809.6, 'mcu', 'ren', {side: 150, d: 3.0}),
			A(810.6, [-5.6, 1.2, 3.4], [-3.6, 1.1, 2.1], 30),
			A(812.4, [-2.0, 1.0, 5.4], [-3.6, 3.2, 1.6], 44),
			H(814.6, 'cu', 'ren', {side: 20, d: 2.0}),
			A(815.4, [-1.4, 2.7, 2.6], [-1.6, 2.7, -0.7], 22)],
		txt: [{a: 816.0, s: 'I DREW IT WRONG.', x: 960, y: 900, size: 130, rot: -0.03}]},
];
function FRIDGE_PUSH_ANY() { return FRIDGE_PUSH; }
void THREE;
