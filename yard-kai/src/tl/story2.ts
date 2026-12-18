// 163.3–291.5 с: дни во дворе (квадрат, суп, вязание, первый удар), дерево, труба, шапка, прощание, пробуждение, мама.
import type {Scene, ShotSpec} from './dsl';
import {PI} from './common';
import {hold, place, mkBowl, mkKnit, mkPipe, mkHat} from './props';
import {V} from '../engine/core';
import {clampN} from './util';

const H = (a: number, k: any, who: string, o: any = {}): ShotSpec => ({a, c: {k, who, ...o}});
const A = (a: number, p: number[], l: number[], fov = 36, o: any = {}): ShotSpec => ({a, c: {k: 'at', p, l, fov, ...o}});
const punchK = (T: number, a: number) => Math.max(0, Math.sin(((T - a) * 7) % PI));

export const story2: Scene[] = [
	// ---------- 163.3 день 2: квадрат ----------
	{a: 163.3, b: 172.4, loc: 'yard', light: 'sunset_front_warm', focus: [0, 1, 0],
		tr: {
			ren: [[163.3, -1.8, 2.4, 0, 'idle', 'calm'], [166.2, 1.9, 0.4, 'you', 'talk', 'smug'], [168.2, 0.0, 0.0, 'you', 'idle', 'grin'], [170.1, 1.9, 0.4, 'you', 'idle', 'smug']],
			you: [[163.3, 0.0, 1.9, PI, 'idle', 'determined'], [166.2, 0.0, 1.9, 0.4, 'idle', 'determined'], [168.6, 0.0, 0.6, 'ren', 'idle', 'angry'], [169.2, 0.0, 0.6, 'ren', 'Punch_Cross', 'angry'], [170.1, 0.3, 0.5, 'ren', 'Punch_Cross', 'angry'], [170.7, 0.0, 0.0, 'ren', 'Death01', 'shocked', {once: true}]],
		},
		shots: [
			H(163.3, 'full', 'ren', {side: 20, d: 6.0}),
			A(164.6, [1.0, 1.5, 4.8], [0, 0.0, 0.0], 38),
			H(166.2, 'two', 'you', {b: 'ren', d: 5.0, side: -1}),
			H(168.2, 'full', 'you', {side: 70, d: 5.0}),
			H(169.2, 'mcu', 'you', {side: -20, d: 3.0}),
			H(170.1, 'full', 'ren', {side: 60, d: 4.6}),
			A(170.7, [0.8, 1.9, 3.4], [0, 0.0, 0.0], 40)],
		txt: [{a: 163.4, b: 166.0, s: 'DAY 2', x: 1500, y: 220, size: 180, rot: 0.04}]},
	// ---------- 172.4 день 9: суп; день 20: вязание; день 31: удар ----------
	{a: 172.4, b: 189.6, loc: 'yard', light: 'sunset_front_warm', focus: [0, 1, 0],
		tr: {
			you: [[172.4, 0.0, 0.2, 0.0, 'idle', 'determined'], [175.6, 0.0, 0.2, 0.0, 'idle', 'strain'], [178.9, 0.0, 0.2, 'ren', 'Punch_Cross', 'angry'], [181.3, 0.1, 0.2, 'ren', 'idle', 'shocked'], [183.4, 0.1, 0.2, 'ren', 'idle', 'worried'], [184.8, 0.1, 0.2, 'ren', 'idle', 'happy']],
			ren: [[172.4, 0.2, 1.3, 'you', 'idle', 'calm'], [173.8, 1.0, 1.4, 'you', 'idle', 'calm'], [175.6, 1.9, 0.9, 'you', 'idle', 'calm'], [177.3, 1.6, 1.4, 'you', 'idle', 'calm'], [178.9, 0.0, 0.8, 'you', 'idle', 'calm'], [181.3, 0.0, 0.8, 'you', 'idle', {eye: 'dot', mouth: 'o', brow: 0.7, look: [0, -0.8]}], [184.8, 0.0, 0.8, 'you', 'idle', 'grin']],
		},
		extra: ({ch, T}) => { const soup = T > 172.4 && T < 177.0; hold(ch.ren, 'R', 'bowl', mkBowl, soup, [0, 0.0, 0.05], [0, 0, 0], 1.2); hold(ch.ren, 'L', 'knit', mkKnit, T >= 177.3 && T < 181.0, [0, 0.05, 0.05], [0.2, 0, 0], 1.2);
			if (T > 178.9 && T < 181.3) ch.ren.sync(1); },
		shots: [
			H(172.4, 'two', 'you', {b: 'ren', d: 5.2, side: 1}),
			H(173.4, 'mcu', 'ren', {side: -25, d: 3.0}),
			H(175.6, 'two', 'you', {b: 'ren', d: 5.0, side: -1}),
			H(177.3, 'mcu', 'ren', {side: 20, d: 2.8}),
			H(178.9, 'full', 'you', {side: 80, d: 4.4}),
			H(180.2, 'cu', 'ren', {side: 10, d: 2.0}),
			H(181.8, 'mcu', 'ren', {side: -60, d: 2.4}),
			H(183.4, 'cu', 'you', {side: 25, d: 2.0}),
			A(184.8, [0.6, 1.2, 1.4], [0.15, 0.95, 0.5], 24)],
		txt: [{a: 172.5, b: 175.4, s: 'DAY 9', x: 1520, y: 220, size: 160}, {a: 175.7, b: 178.6, s: 'DAY 20', x: 1500, y: 220, size: 160}, {a: 178.95, b: 184.6, s: 'DAY 31', x: 1500, y: 230, size: 170, rot: -0.05}]},
	// ---------- 187.2 потолок спальни (полсекунды) ----------
	{a: 187.2, b: 192.6, loc: 'house', light: 'room_lamp_warm', focus: [-2, 1.2, -1],
		tr: {you: [[187.2, -2.3, -1.0, PI, 'Sitting_Idle_Loop', 'shocked', {y: 0.32}]]},
		shots: [
			A(187.2, [-1.0, 1.4, 3.8], [-2.3, 1.0, -1.0], 40),
			A(189.6, [-2.1, 0.9, -0.6], [-2.2, 2.7, -0.4], 70)],
		txt: [{a: 189.8, b: 192.4, s: '...CEILING?', x: 960, y: 900, size: 140, rot: -0.03}]},
	// ---------- 192.6 Рен держит за плечи, дерево ----------
	{a: 192.6, b: 209.3, loc: 'yard', light: 'overcast_soft_key', focus: [0, 1, 0],
		tr: {
			you: [[192.6, 0.0, 0.6, 'ren', 'idle', 'shocked'], [196.2, 0.0, 0.6, 'ren', 'talk', 'worried'], [198.6, 0.0, 0.6, 'ren', 'talk', 'worried'], [200.7, 0.0, 0.6, 'ren', 'talk', {brow: 0.3, mouth: 'flat', eye: 'dot'}], [203.7, 0.0, 0.6, 0.6, 'idle', 'calm']],
			ren: [[192.6, 0.0, -0.45, 'you', 'idle', {eye: 'wide', brow: 0.7}, {pre: (c: any) => { c.arm('R', V(-0.5, 0.15, 0.85), V(-0.4, 0.1, 0.9)); c.arm('L', V(0.5, 0.15, 0.85), V(0.4, 0.1, 0.9)); }}], [196.2, 0.0, -0.45, 'you', 'talk', {eye: 'wide', brow: 0.7}, {pre: (c: any) => { c.arm('R', V(-0.5, 0.15, 0.85), V(-0.4, 0.1, 0.9)); c.arm('L', V(0.5, 0.15, 0.85), V(0.4, 0.1, 0.9)); }}],
				[200.7, 0.0, -0.45, 'you', 'talk', 'worried'], [203.7, 0.0, -0.45, 'you', 'idle', 'calm'], [205.0, 0.4, -8.0, PI, 'idle', 'calm'], [206.2, 0.4, -8.0, 'Crouch_Idle_Loop', 'determined']],
		},
		shots: [
			H(192.6, 'two', 'you', {b: 'ren', d: 4.6, side: 1}),
			H(196.2, 'cu', 'ren', {side: 25, d: 2.1}),
			H(197.5, 'cu', 'you', {side: -25, d: 2.1}),
			H(198.6, 'cu', 'ren', {side: -20, d: 2.0}),
			H(199.2, 'cu', 'you', {side: 25, d: 2.1}),
			H(200.7, 'mcu', 'ren', {side: 30, d: 2.6}),
			H(202.0, 'cu', 'you', {side: -30, d: 2.0}),
			H(203.7, 'full', 'ren', {side: 90, d: 5.0}),
			A(205.0, [4.0, 1.4, -3.5], [0.4, 0.9, -8], 36),
			A(207.0, [1.2, 1.6, -6.0], [0.4, 0.5, -8.2], 34)]},
	// ---------- 209.3 день 60: труба, 83 смерти ----------
	{a: 209.3, b: 240.8, loc: 'yard', light: 'sunset_side_long', focus: [0, 1, 0],
		tr: {
			you: [[209.3, 0.0, 0.2, 'ren', 'idle', 'determined'], [210.0, 0.0, 0.2, 'ren', 'Hit_Head', 'shocked'], [211.0, 0.0, 0.5, 'ren', 'Death01', 'jawdrop', {once: true}], [214.3, 0.0, 0.2, 'ren', 'idle', 'strain', {cut: true}], [217.0, 0.0, 0.2, 'ren', 'Death01', 'jawdrop', {once: true}], [218.0, 0.0, 0.2, 'ren', 'idle', 'calm', {cut: true}],
				[220.1, 0.0, 0.2, 'ren', 'idle', {eye: 'dot', look: [0.6, -0.1]}], [225.7, 0.0, 0.2, 'ren', 'idle', {eye: 'dot', look: [0, 0.3]}], [228.6, 0.0, 0.2, 'ren', 'idle', {eye: 'dot', look: [-0.4, -0.2]}], [230.9, 0.0, 0.2, 'ren', 'Crouch_Idle_Loop', 'determined'], [234.1, 0.0, 0.2, 'ren', 'Crouch_Idle_Loop', 'calm'], [235.9, 0.0, 0.2, 'ren', 'idle', 'happy'], [237.1, 0.0, 0.2, 'ren', 'Hit_Head', 'shocked'], [238.3, 0.0, 0.3, 'ren', 'Death01', 'jawdrop', {once: true}]],
			ren: [[209.3, 1.5, 0.2, 'you', 'idle', 'calm'], [213.0, 1.5, 0.2, 'you', 'talk', 'calm'], [220.1, 1.5, 0.2, 'you', 'idle', 'calm'], [230.0, 1.5, 0.2, 'you', 'idle', 'smug'], [235.9, 1.5, 0.2, 'you', 'idle', 'grin']],
		},
		extra: ({ch, T}) => { hold(ch.ren, 'R', 'pipe', mkPipe, T > 210.0 - 1 && T < 240.0, [0, 0.05, 0.1], [0, 0, 0], 0.8);
			const sw = T > 209.5 && T < 211 || T > 232.5 && T < 234.1 ? punchK(T, 209.5) : 0; ch.ren.arm('R', V(-0.5, 0.5 * sw + 0.1, 0.8), V(-0.6, 0.2 * sw, 0.9), 0.5 + 0.5 * sw); ch.ren.sync(1); },
		shots: [
			H(209.3, 'full', 'you', {side: 60, d: 5.5}),
			H(210.0, 'mcu', 'you', {side: -40, d: 2.8}),
			H(212.0, 'full', 'ren', {side: 30, d: 5.0}),
			H(214.3, 'cu', 'ren', {side: 30, d: 2.3}),
			H(216.0, 'mcu', 'you', {side: 20, d: 3.0}),
			H(218.0, 'cu', 'you', {side: -25, d: 2.1}),
			H(220.1, 'cu', 'you', {side: 25, d: 2.0}),
			A(222.1, [0.8, 1.3, 1.4], [1.5, 1.2, 0.2], 28),
			H(225.7, 'mcu', 'ren', {side: 20, d: 2.2, fov: 28}),
			H(228.6, 'cu', 'ren', {side: -30, d: 1.9}),
			H(230.9, 'full', 'you', {side: 75, d: 4.6}),
			H(234.1, 'low', 'you', {side: 25, d: 3.0}),
			H(235.9, 'cu', 'ren', {side: 15, d: 2.1}),
			H(237.1, 'full', 'you', {side: -60, d: 5.0})],
		txt: [{a: 209.4, b: 213.0, s: 'DAY 60', x: 1500, y: 210, size: 160}, {a: 209.8, b: 214.0, s: 'DIED: 83', x: 340, y: 910, size: 120, rot: -0.05, kind: 'text', color: '#ff7a7a'}, {a: 228.6, b: 231.0, s: 'WEIGHT!', x: 1500, y: 820, size: 110, rot: 0.05}]},
	// ---------- 240.8 день 100: шапка ----------
	{a: 240.8, b: 251.5, loc: 'yard', light: 'sunset_front_warm', focus: [0, 1, 0],
		tr: {
			ren: [[240.8, 0.8, 1.6, 'you', 'idle', 'happy'], [243.7, 0.8, 1.6, 'you', 'talk', 'happy'], [247.3, 0.8, 1.6, 'you', 'idle', 'happy']],
			you: [[240.8, -0.8, 1.6, 'ren', 'idle', 'calm'], [243.7, -0.8, 1.6, 'ren', 'idle', 'happy'], [244.7, -0.8, 1.6, 'ren', 'talk', 'happy'], [247.3, -0.8, 1.6, 'ren', 'idle', {eye: 'dot', mouth: 'smile', brow: 0.4}]],
		},
		extra: ({ch, T}) => { hold(ch.ren, 'R', 'hat', mkHat(false), T < 244.0, [0, 0.12, 0.08], [0.2, 0, 0], 1.0); hold(ch.you, 'head', 'hat', mkHat(false), T >= 244.0, [0, 0.12, 0], [0, 0, 0], 1.0);
			if (T >= 240.8 && T < 243.5) ch.ren.arm('R', V(-0.3, 0.1, 0.9), V(-0.2, 0.3, 0.9), 0.7); },
		shots: [
			H(240.8, 'two', 'you', {b: 'ren', d: 4.6, side: 1}),
			A(241.9, [0.9, 1.2, 2.4], [0.5, 1.1, 1.6], 26),
			H(243.7, 'mcu', 'you', {side: 25, d: 2.8}),
			H(244.7, 'cu', 'you', {side: -15, d: 2.0}),
			H(247.3, 'cu', 'ren', {side: 20, d: 2.2}),
			H(248.7, 'two', 'you', {b: 'ren', d: 5.2, side: -1})],
		txt: [{a: 240.9, b: 243.7, s: 'DAY 100', x: 1500, y: 220, size: 160}, {a: 248.7, b: 251.3, s: 'GONE WHEN YOU WAKE', x: 960, y: 190, size: 100, rot: -0.03}]},
	// ---------- 251.5 дни 200/300/365 ----------
	{a: 251.5, b: 267.6, loc: 'yard', light: 'sunset_side_long', focus: [0, 1, 0],
		tr: {
			you: [[251.5, 0.0, 0.2, 0.0, 'idle', 'calm'], [254.6, 0.0, 0.2, 'ren', 'idle', {eye: 'half', mouth: 'smirk', brow: -0.4}], [257.8, 0.0, 0.2, 'ren', 'idle', 'calm'], [263.7, 0.0, 0.2, 'ren', 'idle', {eye: 'dot', mouth: 'smile'}]],
			ren: [[251.5, 1.5, 0.3, 'you', 'idle', 'calm'], [253.0, 1.5, 0.3, 'you', 'idle', 'calm'], [254.6, 1.5, 0.3, 'Crouch_Idle_Loop', 'calm'], [255.6, 2.2, 0.8, 'you', 'idle', 'calm'], [257.8, 2.2, 0.8, 'you', 'idle', 'calm']],
		},
		extra: ({ch, st, L, T}) => { hold(ch.ren, 'R', 'bowl', mkBowl, T > 251.5 && T < 254.6, [0, 0, 0.05], [0, 0, 0], 1.2); if (T >= 255.4) place(st, 'bowlg', mkBowl, L.w(2.0, 0, 0.9), 0, 1.4);
			hold(ch.you, 'head', 'hat', mkHat(false), true, [0, 0.12, 0], [0, 0, 0], 1.0); },
		shots: [
			H(251.5, 'two', 'you', {b: 'ren', d: 5.0, side: 1}),
			H(252.6, 'mcu', 'you', {side: 25, d: 3.0}),
			H(254.6, 'mcu', 'ren', {side: -20, d: 3.0}),
			A(256.0, [3.0, 0.6, 3.6], [2.0, 0.3, 0.9], 34),
			A(257.8, [0.0, 1.2, 6.0], [0, 6, -60], 55),
			H(261.3, 'full', 'you', {side: 100, d: 6.0}),
			H(263.7, 'cu', 'you', {side: 20, d: 2.1})],
		txt: [{a: 251.6, b: 254.4, s: 'DAY 200', x: 1500, y: 220, size: 150}, {a: 254.7, b: 257.6, s: 'DAY 300', x: 1500, y: 220, size: 150}, {a: 257.9, b: 261.2, s: 'DAY 365', x: 1500, y: 220, size: 150}, {a: 263.8, b: 267.4, s: '♪ ♪ ♪', x: 960, y: 220, size: 170, rot: 0.06}]},
	// ---------- 267.6 прощание ----------
	{a: 267.6, b: 273.4, loc: 'yard', light: 'sunset_low_back', focus: [0, 1, 0],
		tr: {
			you: [[267.6, -1.0, 1.0, 'ren', 'talk', 'calm'], [270.3, -1.0, 1.0, 'ren', 'idle', {eye: 'dot', brow: 0.3, mouth: 'flat'}]],
			ren: [[267.6, 1.0, 1.0, 'you', 'idle', 'calm'], [269.1, 1.0, 1.0, 'you', 'talk', 'smug'], [271.2, 1.0, 1.0, 'you', 'talk', 'smug']],
		},
		extra: ({ch}) => { hold(ch.you, 'head', 'hat', mkHat(false), true, [0, 0.12, 0], [0, 0, 0], 1.0); },
		shots: [
			H(267.6, 'cu', 'you', {side: 30, d: 2.2}),
			H(269.1, 'cu', 'ren', {side: -25, d: 2.2}),
			H(270.3, 'cu', 'you', {side: 25, d: 2.0}),
			H(271.2, 'two', 'you', {b: 'ren', d: 6.0, side: 1})]},
	// ---------- 273.4 пробуждение, лампа ----------
	{a: 273.4, b: 282.3, loc: 'house', light: 'room_lamp_warm', focus: [-2.2, 1, -0.8],
		tr: {you: [[273.4, -2.3, -0.9, 'ren', 'Punch_Jab', {eye: 'wide', brow: 0.8, mouth: 'o'}, {y: 0.32}], [275.2, -2.3, -0.9, PI * 0.5, 'Sitting_Idle_Loop', {eye: 'dot', brow: 0.7, mouth: 'wavy'}, {y: 0.32}], [279.7, -2.3, -0.9, 0.0, 'Sitting_Idle_Loop', {eye: 'half', brow: 0.5, look: [0.5, 0], mouth: 'flat'}, {y: 0.32}]]},
		extra: ({st, L, T}) => { if (T > 273.5 && T < 274.2) { st.ov.sparks(L.v(-0.8, 0.9, -1.7), T - 273.5, {n: 14, speed: 600, len: 40, color: '#ffd37a'}); } },
		shots: [
			A(273.4, [-1.0, 1.4, 1.8], [-2.3, 1.0, -0.9], 38),
			A(274.3, [-0.8, 1.0, -0.8], [-0.8, 0.9, -1.72], 28),
			H(275.2, 'cu', 'you', {side: 35, d: 2.1}),
			A(277.1, [-1.2, 1.5, 3.4], [-2.4, 1.0, -0.9], 40),
			H(279.7, 'mcu', 'you', {side: -40, d: 2.8})],
		txt: [{a: 274.3, b: 277.0, s: 'POP!', x: 520, y: 360, size: 180, rot: -0.1}, {a: 277.2, b: 282.0, s: '?', x: 1560, y: 340, size: 260, rot: 0.1}]},
	// ---------- 282.3 мама ----------
	{a: 282.3, b: 291.5, loc: 'house', light: 'room_lamp_warm', focus: [3, 1, 0],
		tr: {
			mom: [[282.3, 3.1, -0.62, 0.0, 'Sitting_Idle_Loop', 'happy'], [284.9, 3.1, -0.62, 'you', 'Sitting_Idle_Loop', 'happy'], [286.2, 2.5, 0.3, 'you', 'idle', 'happy', {cut: false}], [287.2, 2.5, 0.3, 'you', 'idle', 'worried'], [289.7, 2.5, 0.3, 'you', 'idle', 'worried']],
			you: [[282.3, 0.9, 1.6, 0.3, 'idle', 'calm'], [284.9, 2.0, 1.5, 'mom', 'idle', {eye: 'wide', brow: 0.7}], [286.2, 2.0, 1.4, 'mom', 'idle', {eye: 'wide', brow: 0.7}], [287.2, 2.0, 0.4, 'mom', 'idle', 'happy', {pre: (c: any) => { c.arm('R', V(-0.3, 0.1, 0.9), V(-0.25, 0.2, 0.9)); c.arm('L', V(0.3, 0.1, 0.9), V(0.25, 0.2, 0.9)); }}], [289.7, 2.0, 0.4, 'mom', 'idle', 'happy', {pre: (c: any) => { c.arm('R', V(-0.3, 0.1, 0.9), V(-0.25, 0.2, 0.9)); c.arm('L', V(0.3, 0.1, 0.9), V(0.25, 0.2, 0.9)); }}]],
		},
		shots: [
			A(282.3, [1.2, 1.5, 4.2], [3.1, 1.0, -0.6], 40),
			H(284.9, 'cu', 'you', {side: 30, d: 2.2}),
			H(286.2, 'mcu', 'mom', {side: 25, d: 3.0}),
			A(287.2, [3.8, 1.5, 3.2], [2.2, 1.0, 0.4], 36),
			A(288.5, [1.0, 1.2, 1.6], [2.4, 1.0, 0.4], 30),
			A(289.7, [4.2, 1.3, 1.4], [2.3, 1.0, 0.3], 34)],
		txt: [{a: 287.4, b: 289.6, s: 'MOM!', x: 1450, y: 250, size: 170, rot: 0.05}]},
];
void clampN; void V;
