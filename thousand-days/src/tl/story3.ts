// 230–356 с: озеро и серебряная нить, ночные тренировки на вокзале, небоскрёб и чёрные лозы
import * as THREE from 'three';
import type {Scene} from './dsl';
import {PI} from './common';
import {place, hold, link, mkShoe1, mkSuitcase, mkVending, mkRibCage, mkLantern, mkWrap, mkRedLine, mkScythe, mkShears, mkVeg, leafCloud} from './props';
import {H, A, clamp01, ease, STN, UNDER, SNOWY} from './sh';

const cp = (ch: any, id: string, dy = 0.7) => { const p = ch[id].root.position; return [p.x, p.y + dy, p.z]; };
const O = 4000;
const SILVER = '#e8f2ff';

export const story3: Scene[] = [
	// ---------- 230 день 40: озеро, мальчик в проруби ----------
	{a: 230.0, b: 244.0, loc: 'lake', light: 'overcast_back', lightO: SNOWY, focus: [0, 0, -2],
		tr: {
			death: [[230.0, -14, -13, PI / 2, 'Walk_Loop', 'calm', {cut: true}], [233.4, -3.9, -1.9, 'you', 'Idle_Loop', {eye: 'dot', brow: 0.2}], [241.2, -3.9, -1.9, 'you', 'talk', {eye: 'dot', brow: 0.2}]],
			you: [[230.0, -15.2, -14, PI / 2, 'Walk_Loop', 'calm', {cut: true}], [234.0, -2.9, -0.6, PI / 2, 'Idle_Loop', 'worried'], [236.0, -2.9, -0.6, PI / 2, 'Crouch_Idle_Loop', 'worried'], [238.4, -2.9, -0.6, PI / 2, 'Interact', 'shocked'], [241.0, -2.9, -0.6, PI / 2, 'Crouch_Idle_Loop', 'shocked']],
			boy: [[230.0, 0.5, 0.0, -PI / 2, 'Swim_Idle_Loop', 'scared', {y: -0.85}]],
			dad: [[230.0, 0.0, -17.0, 0.0, 'Crouch_Fwd_Loop', 'scared', {cut: true}], [258.0, 0.0, -4.6, 0.0, 'Crouch_Idle_Loop', 'scared']],
		},
		scale: {death: 1.16},
		shots: [
			A(230.0, [-20, 3.8, -20], [-4, 0.5, -2], 38),
			H(231.8, 'two', 'death', {b: 'you', d: 6.0, side: 1}),
			A(233.4, [8, 1.8, -8], [0, 0.4, -3], 38),
			H(235.2, 'mcu', 'dad', {side: 30, d: 3.4}),
			H(236.8, 'mcu', 'you', {side: 35, d: 3.0}),
			A(238.4, [-1.6, 0.8, -1.9], [0.4, 0.15, 0.0], 32),
			H(240.2, 'cu', 'you', {side: -30, d: 2.0}),
			H(241.5, 'mcu', 'death', {side: 25, d: 3.0}),
			H(243.0, 'cu', 'death', {side: -25, d: 2.0})],
		txt: [{a: 230.4, b: 232.6, s: 'DAY 40', x: 460, y: 230, size: 170, rot: -0.04}]},
	// ---------- 244 под льдом ----------
	{a: 244.0, b: 254.5, loc: 'lake', light: 'overcast_back', lightO: UNDER, focus: [2, -2, 1], rain: 'frozen', rainK: 0.5,
		tr: {
			boy: [[244.0, 0.5, 0.0, -PI / 2, 'Swim_Idle_Loop', 'scared', {y: -1.3}]],
			boy2: [[244.0, 3.4, 2.6, PI / 2, 'Swim_Idle_Loop', 'scared', {y: -2.6, cut: true}], [250.0, 5.4, 4.4, PI / 2, 'Swim_Idle_Loop', 'scared', {y: -2.9}], [254.4, 6.6, 5.6, PI / 2, 'Swim_Idle_Loop', 'scared', {y: -3.2}]],
		},
		extra: ({st, ch}) => { link(st, 'thread', cp(ch, 'boy', 0.9).map((v, i) => (i === 1 ? v - 1.3 : v)), cp(ch, 'boy2', 0.35), SILVER, 0.035, true); },
		shots: [
			A(244.0, [0.4, -1.9, -4.6], [0.5, -1.3, 0], 42),
			A(246.2, [-1.8, -2.2, 0.8], [3.6, -2.6, 2.6], 36),
			H(248.6, 'cu', 'boy2', {side: 15, d: 1.9}),
			A(251.4, [2.0, -2.4, -1.4], [3.2, -2.3, 1.8], 34)],
		txt: [{a: 248.8, b: 251.4, s: 'SAME JACKET', x: 1400, y: 250, size: 130, rot: 0.04}, {a: 251.8, b: 254.4, s: 'SILVER THREAD', x: 520, y: 250, size: 120, rot: -0.04}]},
	// ---------- 254.5 прыжок ----------
	{a: 254.5, b: 256.3, loc: 'lake', light: 'overcast_back', lightO: SNOWY, focus: [0, 0, 0],
		tr: {
			you: [[254.5, -6.5, -0.4, PI / 2, 'Sprint_Loop', 'determined', {cut: true}], [255.6, 0.0, -0.4, PI / 2, 'Jump_Loop', 'determined', {y: 0.0}]],
			death: [[254.5, -3.9, -1.9, 'you', 'Idle_Loop', {eye: 'dot', brow: 0.3}, {cut: true}]],
			boy: [[254.5, 0.5, 0.0, -PI / 2, 'Swim_Idle_Loop', 'scared', {y: -0.85}]],
		},
		scale: {death: 1.16},
		shots: [A(254.5, [-3.6, 0.8, -4.4], [-1.2, 0.9, -0.4], 38), A(255.4, [3, 1.6, 3.4], [0, 0.4, -0.4], 36)],
		txt: [{a: 254.6, b: 256.2, s: 'DIVE!', x: 480, y: 250, size: 200, rot: -0.05}]},
	// ---------- 256.3 под водой: ныряешь, нить, красная полоса ----------
	{a: 256.3, b: 275.0, loc: 'lake', light: 'overcast_back', lightO: UNDER, focus: [3, -2, 3], rain: 'frozen', rainK: 0.6,
		tr: {
			boy: [[256.3, 0.5, 0.0, -PI / 2, 'Swim_Idle_Loop', 'scared', {y: -1.3}]],
			boy2: [[256.3, 6.6, 5.6, -PI / 2, 'Swim_Idle_Loop', 'scared', {y: -3.2}], [263.4, 6.6, 5.6, -PI / 2, 'Swim_Idle_Loop', {eye: 'wide', brow: 1, mouth: 'o'}, {y: -3.2}], [267.0, 6.6, 5.6, -PI / 2, 'Swim_Idle_Loop', 'scared', {y: -3.2}], [273.4, 6.6, 5.6, 'death', 'Swim_Idle_Loop', 'worried', {y: -3.2}], [274.6, 6.6, 5.6, -PI / 2, 'Swim_Idle_Loop', 'worried', {y: -3.2}]],
			you: [[256.3, 0.2, -0.3, PI / 2, 'Swim_Fwd_Loop', 'strain', {y: -1.2}], [261.4, 5.4, 4.8, PI / 2, 'Swim_Idle_Loop', 'strain', {y: -3.0}], [262.0, 5.4, 4.8, PI / 2, 'Swim_Idle_Loop', 'strain', {y: -3.0}], [268.0, 5.4, 4.8, PI / 2, 'Swim_Idle_Loop', {eye: 'closed', mouth: 'gritted', brow: -0.9}, {y: -3.0}]],
			death: [[262.0, 0.0, -0.6, PI / 2, 'Swim_Fwd_Loop', {eye: 'dot'}, {y: -1.5, cut: true}], [266.6, 5.0, 6.6, PI / 2, 'Swim_Idle_Loop', {eye: 'dot'}, {y: -3.0}], [268.0, 5.0, 6.6, 'boy2', 'Swim_Idle_Loop', {eye: 'dot', brow: 0.3}, {y: -3.0}]],
		},
		scale: {death: 1.16},
		extra: ({st, ch, T}) => {
			const hand = new THREE.Vector3(); (ch.you as any).handR.getWorldPosition(hand);
			link(st, 'thread', cp(ch, 'boy', 0.9).map((v, i) => (i === 1 ? v - 1.3 : v)), cp(ch, 'boy2', 0.35), SILVER, 0.035, true);
			if (T >= 259.0) link(st, 'thread2', cp(ch, 'boy2', 0.35), [hand.x, hand.y, hand.z], SILVER, 0.04, true);
			hold(ch.you, 'R', 'redline', mkRedLine, T >= 264.4, [0, -0.04, 0.05], [0.0, 0, 0], 1.0);
		},
		shots: [
			A(256.3, [0.2, -0.6, -3.6], [0.2, -1.4, 0], 42),
			A(257.4, [0.2, -1.2, -2.2], [3.0, -2.4, 3.0], 40),
			H(260.0, 'mcu', 'you', {side: 40, d: 3.6}),
			A(261.4, [4.0, -2.6, 2.6], [5.8, -3.0, 5.4], 34),
			H(263.0, 'cu', 'boy2', {side: 25, d: 1.8}),
			A(264.2, [4.2, -2.5, 4.4], [5.4, -3.1, 4.9], 22),
			H(265.8, 'cu', 'you', {side: 30, d: 1.9}),
			H(267.0, 'two', 'death', {b: 'boy2', d: 4.0, side: 1}),
			H(269.0, 'cu', 'death', {side: -25, d: 1.7}),
			H(271.0, 'two', 'death', {b: 'boy2', d: 3.6, side: -1}),
			H(272.6, 'cu', 'death', {side: 25, d: 1.7}),
			H(274.0, 'cu', 'boy2', {side: -20, d: 1.6})],
		txt: [{a: 263.6, b: 265.8, s: 'PULL!', x: 1480, y: 260, size: 180, rot: 0.06}]},
	// ---------- 275 наверху зовёт отец ----------
	{a: 275.0, b: 278.0, loc: 'lake', light: 'overcast_back', lightO: SNOWY, focus: [0, 0, -3],
		tr: {dad: [[275.0, 0.0, -4.4, 0.0, 'Crouch_Idle_Loop', {eye: 'wide', brow: 1, mouth: 'o'}, {cut: true}]], boy: [[275.0, 0.5, 0.0, -PI / 2, 'Swim_Idle_Loop', 'scared', {y: -0.85}]]},
		shots: [A(275.0, [-4.6, 1.2, -6.4], [0.0, 0.8, -4.4], 36), H(276.6, 'cu', 'dad', {side: 20, d: 1.9})],
		txt: [{a: 275.4, b: 277.8, s: 'MAX!', x: 1420, y: 240, size: 220, rot: 0.05}]},
	// ---------- 278 мальчик плывёт обратно ----------
	{a: 278.0, b: 280.0, loc: 'lake', light: 'overcast_back', lightO: UNDER, focus: [3, -2, 3], rain: 'frozen', rainK: 0.5,
		tr: {boy2: [[278.0, 6.6, 5.6, -PI / 2, 'Swim_Idle_Loop', 'calm', {y: -3.2, cut: true}], [278.2, 6.6, 5.6, -PI / 2, 'Swim_Fwd_Loop', 'calm', {y: -3.2}], [280.0, 0.6, 0.6, -PI / 2, 'Swim_Idle_Loop', 'calm', {y: -1.2}]], you: [[278.0, 5.4, 4.8, PI / 2, 'Swim_Idle_Loop', 'calm', {y: -3.0, cut: true}]]},
		shots: [A(278.0, [4.0, -2.4, 1.0], [5.2, -3.0, 4.6], 38), A(279.0, [1.6, -1.2, -2.0], [2.0, -1.8, 2.0], 40)]},
	// ---------- 280 на берегу ----------
	{a: 280.0, b: 294.0, loc: 'lake', light: 'overcast_back', lightO: SNOWY, focus: [0, 0, 36],
		tr: {
			dad: [[280.0, -3.0, 35.0, PI / 2, 'Idle_Loop', {eye: 'happy', brow: 0.5}, {cut: true}]],
			boy: [[280.0, -2.0, 36.0, -PI / 2, 'Crouch_Idle_Loop', {eye: 'closed', mouth: 'gritted', brow: -0.8}, {cut: true}], [284.4, -2.0, 36.0, -PI / 2, 'Crouch_Idle_Loop', {eye: 'happy', mouth: 'smile_open'}]],
			you: [[280.0, 1.6, 36.4, PI, 'Idle_Loop', 'calm', {cut: true}], [286.0, 1.6, 36.4, 'death', 'Idle_Loop', 'calm'], [291.0, 1.6, 36.4, 'death', 'talk', 'calm']],
			death: [[280.0, 3.4, 35.8, 'you', 'Idle_Loop', {eye: 'dot', brow: 0.1}, {cut: true}], [287.0, 3.4, 35.8, 'you', 'Interact', {eye: 'dot', brow: 0.1}], [289.6, 3.4, 35.8, 'you', 'talk', {eye: 'dot', brow: 0.2}]],
		},
		scale: {death: 1.16},
		extra: ({ch, T}) => { hold(ch.you, 'R', 'wrap', mkWrap, T >= 288.2, [0, -0.04, 0.0], [0, 0, 0], 1.0); hold(ch.you, 'R', 'redline', mkRedLine, T < 288.2, [0, -0.04, 0.05], [0, 0, 0], 1.0); },
		shots: [
			A(280.0, [-0.5, 1.2, 31.6], [-2.4, 0.5, 36.0], 36),
			H(282.0, 'two', 'boy', {b: 'dad', d: 3.8, side: 1}),
			H(284.6, 'cu', 'dad', {side: -25, d: 2.0}),
			H(285.8, 'cu', 'you', {side: 25, d: 2.0}),
			A(287.2, [2.6, 1.0, 34.2], [2.2, 1.0, 36.2], 26),
			H(289.6, 'mcu', 'death', {side: 35, d: 3.2}),
			H(291.6, 'two', 'you', {b: 'death', d: 4.4, side: -1}),
			H(293.0, 'cu', 'you', {side: 20, d: 2.0})],
		txt: [{a: 281.0, b: 283.6, s: 'COUGH!', x: 520, y: 250, size: 170, rot: -0.05}]},

	// ---------- 294 вокзал: обучение ----------
	{a: 294.0, b: 312.0, loc: 'station', light: 'overcast_close', lightO: STN, focus: [-6, 1, 5],
		tr: {
			you: [[294.0, -22.0, 3.4, 0.0, 'Idle_Lantern_Loop', {eye: 'dot', brow: 0.2}], [297.2, -4.6, 9.4, 0.0, 'Idle_Lantern_Loop', {eye: 'dot', brow: 0.3}, {cut: true}], [300.0, 12.0, 3.2, PI / 2, 'Idle_Lantern_Loop', {eye: 'dot', brow: 0.3}, {cut: true}], [305.0, 1.6, 4.0, PI / 2, 'Crouch_Idle_Loop', 'calm', {cut: true}]],
			pip: [[294.0, -20.2, 5.5, PI, 'Crouch_Idle_Loop', {eye: 'dot', mouth: 'smile_open'}, {cut: true}], [297.2, -4.6, 12.2, PI, 'Idle_Loop', {eye: 'dot', mouth: 'smile_open'}, {cut: true}], [300.0, 14.0, 1.7, PI, 'Idle_Loop', {eye: 'dot', mouth: 'smile_open'}, {cut: true}], [305.0, 8.0, 2.0, PI, 'Idle_Loop', {eye: 'dot', mouth: 'smile_open'}, {cut: true}]],
		},
		scale: {pip: 0.5},
		extra: ({st, ch, T}) => {
			hold(ch.you, 'L', 'lantern', mkLantern, true, [0, 0.0, 0.0], [0, 0, 0], 1.0);
			if (T < 297.2) { place(st, 'bag1', mkSuitcase('#8a4a2a'), [3000 - 20.4, 0.25, 5.2], 0.3); place(st, 'bag2', mkSuitcase('#3a5a8a'), [3000 - 20.0, 0.72, 5.1], 0.5, 1, [0, 0, 0.0]); place(st, 'bag3', mkSuitcase('#6a6a72'), [3000 - 19.2, 0.25, 5.0], 1.0); }
			if (T >= 297.2 && T < 300) place(st, 'vend', mkVending, [3000 - 4.6, 0.0, 12.9], PI);
			if (T >= 300 && T < 305) place(st, 'ribs', mkRibCage, [3000 + 14.0, 0.0, 1.7], PI * 0.0, 1.0);
			if (T >= 305) { const cols = ['#ffd84a', '#6ae0ff', '#ff7ab0', '#9aff7a']; for (let i = 0; i < 4; i++) link(st, 'th' + i, [3000 + 1.0 + i * 2.2, 0.0, 6.0 - i * 0.6], [3000 + 1.0 + i * 2.2, 3.4 + Math.sin(T * 3 + i) * 0.3, 6.0 - i * 0.6], cols[i], 0.04, true); }
		},
		shots: [
			A(294.0, [-26, 1.6, 0.8], [-20, 0.9, 5.4], 38),
			H(295.6, 'mcu', 'pip', {side: -30, d: 2.6}),
			A(297.2, [-4.6, 1.2, 7.6], [-4.6, 1.0, 12.8], 34),
			H(298.6, 'cu', 'pip', {side: 12, d: 1.8}),
			A(300.0, [11.0, 1.4, -0.2], [14.0, 1.0, 1.8], 34),
			H(302.0, 'mcu', 'pip', {side: 20, d: 2.6}),
			A(303.6, [18.0, 1.5, 4.2], [14.0, 1.2, 1.8], 36),
			A(305.0, [4.0, 0.5, 6.6], [1.6, 0.3, 4.0], 34),
			A(307.4, [-1.0, 1.0, 9.0], [3.4, 2.0, 5.4], 44),
			H(309.4, 'cu', 'you', {side: 25, d: 1.9}),
			A(310.8, [4.0, 1.6, 10.6], [3.0, 2.2, 5.0], 44)],
		txt: [{a: 297.6, b: 299.8, s: 'HIDE & SEEK', x: 1380, y: 240, size: 130, rot: 0.04}, {a: 303.0, b: 305.0, s: 'NEVER SEEN HIM', x: 1300, y: 250, size: 110, rot: -0.04}, {a: 307.0, b: 309.6, s: 'HMMMM', x: 520, y: 240, size: 170, rot: -0.05}, {a: 310.4, b: 311.9, s: 'DAY 100', x: 1420, y: 250, size: 170, rot: 0.05}]},

	// ---------- 312 небоскрёб: окна, душа в лозах ----------
	{a: 312.0, b: 322.0, loc: 'tower', light: 'break_close', focus: [0, 58, 2],
		tr: {
			death: [[312.0, -1.4, 2.0, 'you', 'Idle_Loop', {eye: 'dot', brow: 0.2}, {y: 61.1}]],
			you: [[312.0, 0.9, 2.0, 'cleaner', 'Idle_Loop', 'worried', {y: 61.1}]],
			cleaner: [[312.0, 3.4, 2.0, PI, 'Idle_Loop', {eye: 'closed', mouth: 'flat'}, {y: 58.3}]],
		},
		scale: {death: 1.16},
		extra: ({st, ch}) => { link(st, 'rope', [5000 + 3.4, 60.9, 2.0], cp(ch, 'cleaner', 1.5), '#e8c02a', 0.04); },
		shots: [
			A(312.0, [10, 34, 24], [0, 60, 2], 46),
			A(315.2, [8.0, 62.0, 9.0], [2.0, 60.2, 2.0], 36),
			H(316.8, 'mcu', 'cleaner', {side: 40, d: 3.4}),
			A(319.2, [-4.0, 64, 8.0], [0.5, 60, 2.0], 38),
			A(320.8, [12, 30, 24], [0, 40, 3], 52)],
		txt: [{a: 316.6, b: 320.4, s: 'ROPE HELD. HEART DIDN\'T.', x: 960, y: 190, size: 100, rot: -0.02}]},
	{a: 322.0, b: 356.0, loc: 'tower', light: 'break_close', focus: [0, 31, 2], box: [-16, 16, 4.6, 26, 28, 60],
		tr: {
			cleaner2: [[322.0, 0.0, 2.4, PI, 'Idle_Loop', {eye: 'wide', brow: 0.9, mouth: 'o'}, {y: 30.2, cut: true}], [346.0, 0.0, 2.4, PI, 'Idle_Loop', {eye: 'happy', brow: 0.5, mouth: 'smile_open'}, {y: 30.2}]],
			death: [[322.0, -3.4, 3.0, 'cleaner2', 'Idle_Loop', {eye: 'dot', brow: 0.2}, {y: 30.2, cut: true}], [338.2, -2.4, 3.0, 'cleaner2', 'Sword_Attack', {eye: 'dot', brow: -0.2}, {y: 30.2, once: true}], [339.8, -2.4, 3.0, 'you', 'talk', {eye: 'dot', brow: 0.2}, {y: 30.2}], [348.8, -2.4, 3.0, 'you', 'Idle_Loop', {eye: 'dot', mouth: 'smirk', brow: 0.2}, {y: 30.2}]],
			you: [[322.0, -4.4, 3.2, 'cleaner2', 'Idle_Loop', 'worried', {y: 30.2, cut: true}], [346.8, -4.4, 3.2, 'death', 'talk', 'calm', {y: 30.2}], [349.4, -3.4, 2.4, 'cleaner2', 'Farm_Harvest', 'determined', {y: 30.2}], [353.4, -3.4, 2.4, 'cleaner2', 'Idle_Loop', 'shocked', {y: 30.2}]],
		},
		scale: {death: 1.16},
		extra: ({st, ch, T}) => {
			hold(ch.death, 'R', 'scythe', mkScythe, T < 346, [0, 0.0, 0.0], [0.2, 0, 0.1], 1.0);
			hold(ch.you, 'R', 'shears2', mkShears, T >= 347.6, [0, -0.1, 0.0], [1.5, 0, 0], 1.0);
			const g = clamp01((T - 322.0) / 12) * (T < 339.6 ? 1 : 0);                                        // лозы растут и опутывают душу
			const head = cp(ch, 'cleaner2', 1.6), chest = cp(ch, 'cleaner2', 1.2), hip = cp(ch, 'cleaner2', 0.7), foot = cp(ch, 'cleaner2', 0.1);
			if (g > 0) { const tg = [head, chest, hip, foot, [chest[0] - 0.4, chest[1] - 0.1, chest[2]], [chest[0] + 0.4, chest[1] - 0.1, chest[2]]];
				for (let i = 0; i < 12; i++) { const a = [5000 + (i - 6) * 0.7, 31.2 + (i % 4) * 1.6, 0.15]; const b = tg[i % tg.length]; const m = [a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g, a[2] + (b[2] - a[2]) * g]; link(st, 'vine' + i, a, m, '#101418', 0.11 - (i % 3) * 0.02); } }
			const n = T < 339.6 ? Math.round(clamp01((T - 322) / 10) * 520) : Math.round(520 * clamp01(1 - (T - 339.6) / 0.6));
			if (n > 0) leafCloud(st, 'tw', n, [5000, 33.0, 1.0], [8, 7, 1.8], 3, T);
			link(st, 'soulthread', cp(ch, 'cleaner2', 1.2), [5000 + 0.0, 58.8, 2.0], SILVER, 0.05, true);
			// огород после первой лозы
			const gr = clamp01((T - 353.0) / 3.0);
			if (gr > 0) { const spots = [[-2.2, 2.0], [-0.8, 1.2], [0.8, 1.6], [2.0, 2.2], [-1.4, 2.8], [1.4, 0.9]]; const cols = ['#d8302a', '#e8782a', '#3a8a3a', '#d8302a', '#e8c02a', '#e8782a']; spots.forEach((p, i) => place(st, 'veg' + i, mkVeg(cols[i]), [5000 + p[0], 30.2, p[1]], i, ease(gr) * 1.4, [0, 0, 0])); }
		},
		shots: [
			A(322.0, [8, 28, 14], [0, 31, 2], 46),
			H(324.2, 'mcu', 'cleaner2', {side: 30, d: 4.0}),
			H(326.8, 'cu', 'cleaner2', {side: -25, d: 2.2}),
			H(328.8, 'two', 'you', {b: 'death', d: 6.0, side: 1}),
			A(330.0, [-2, 31.8, 7.2], [0, 32.4, 1.0], 36),
			A(332.2, [3.0, 31.2, 5.8], [0.4, 33.0, 1.0], 30),
			H(334.2, 'mcu', 'death', {side: 25, d: 3.6}),
			A(336.2, [-1.8, 31.0, 6.0], [0.0, 33.0, 1.0], 34),
			H(338.0, 'mcu', 'death', {side: -35, d: 3.4}),
			A(339.4, [4.0, 31.4, 9.0], [0, 33, 1.5], 40),
			H(342.4, 'cu', 'cleaner2', {side: 25, d: 2.2}),
			H(345.4, 'cu', 'cleaner2', {side: -25, d: 2.0}),
			H(347.0, 'cu', 'you', {side: 25, d: 2.0}),
			H(348.8, 'two', 'you', {b: 'death', d: 5.4, side: -1}),
			A(350.8, [-3.2, 31.2, 5.6], [-3.4, 30.8, 2.4], 34),
			A(353.4, [2.0, 32.0, 9.0], [0.0, 30.8, 2.2], 42),
			H(354.6, 'cu', 'you', {side: 30, d: 2.2})],
		txt: [{a: 326.2, b: 328.8, s: 'HIS PICTURES', x: 1380, y: 240, size: 130, rot: 0.04}, {a: 337.0, b: 339.4, s: 'NEVER MISSED', x: 520, y: 240, size: 120, rot: -0.04}, {a: 354.0, b: 356.0, s: 'VEGETABLES', x: 1400, y: 250, size: 130, rot: 0.04}]},
];
