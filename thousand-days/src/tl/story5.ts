// 425–550 с: день 300 (почтовая щель, комната часов, Артур — это Смерть), день 500–999
import type {Scene} from './dsl';
import {PI} from './common';
import * as THREE from 'three';
import {place, hold, link, mkScrewdriver, mkBrassGlass, mkSleeve, mkBoat, mkShears, mkCup, mkShoe1 as mkShoeAlias} from './props';
import {toon} from '../engine/core';
const placeG = () => class extends THREE.Group { constructor() { super(); const m = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.95, 0.7), toon('#6a4a2e', {rim: 0.3} as any)); m.position.y = 0.475; this.add(m); } };
import {H, A, clamp01, ease, STN, NIGHT} from './sh';

const cp = (ch: any, id: string, dy = 0.7) => { const p = ch[id].root.position; return [p.x, p.y + dy, p.z]; };
const STN_DARK = {...STN, k: 1.6, amb: '#6a5a78', expo: 1.25};

export const story5: Scene[] = [
	// ---------- 425 день 300: почтовая щель ----------
	{a: 425.0, b: 434.0, loc: 'station', light: 'overcast_close', lightO: STN, focus: [-34, 1, 11],
		tr: {
			you: [[425.0, -34.2, 10.6, 0.0, 'Idle_Loop', 'calm', {cut: true}], [427.2, -34.2, 10.6, 0.0, 'Walk_Loop', 'determined'], [428.4, -36.5, 12.3, 0.0, 'Crouch_Idle_Loop', {eye: 'dot', brow: 0.4}], [429.6, -36.5, 12.3, 0.0, 'Interact', {eye: 'strain', brow: -0.5}], [431.4, -36.5, 12.3, 0.0, 'Crouch_Idle_Loop', 'worried']],
			pip: [[430.0, -28.0, 9.4, -PI / 2, 'Walk_Loop', {eye: 'dot'}, {cut: true}], [433.4, -35.2, 11.4, 'you', 'Idle_Loop', {eye: 'dot', mouth: 'smile_open'}]],
		},
		scale: {pip: 0.5},
		extra: ({ch, T}) => { hold(ch.pip, 'R', 'screwdriver', mkScrewdriver, T >= 430, [0, 0.0, 0.0], [1.4, 0, 0], 1.0); },
		shots: [
			A(425.0, [-18, 4.0, -1.0], [-34, 1.0, 11], 44),
			H(427.4, 'mcu', 'you', {side: 25, d: 3.6}),
			A(429.0, [-34.4, 1.0, 8.6], [-36.5, 0.9, 13.0], 34),
			H(430.6, 'cu', 'you', {side: -20, d: 2.0}),
			A(431.8, [-30, 1.2, 7.6], [-34, 0.7, 11.5], 36),
			H(432.8, 'cu', 'pip', {side: 20, d: 1.4})],
		txt: [{a: 425.2, b: 427.4, s: 'DAY 300', x: 480, y: 240, size: 170, rot: -0.04}, {a: 427.7, b: 430.0, s: 'DAY OFF', x: 1420, y: 250, size: 150, rot: 0.05}]},
	// ---------- 434 комната часов ----------
	{a: 434.0, b: 451.0, loc: 'glassroom', light: 'overcast_close', lightO: STN_DARK, focus: [0, 1, 0],
		tr: {
			you: [[434.0, 0.0, -3.6, 0.0, 'Walk_Loop', 'calm', {cut: true}], [436.0, 0.0, -1.8, 0.0, 'Idle_Loop', {eye: 'wide', brow: 0.6, mouth: 'o'}], [442.0, 0.0, 1.6, 0.0, 'Walk_Loop', 'worried'], [443.6, 0.0, 2.8, 0.0, 'Idle_Loop', 'worried'], [447.0, 0.0, 2.8, 0.0, 'Idle_Loop', {eye: 'wide', brow: 0.8}]],
			pip: [[434.0, 1.2, -4.2, 0.0, 'Walk_Loop', {eye: 'dot'}, {cut: true}], [436.4, 1.2, -2.2, 0.0, 'Idle_Loop', {eye: 'dot', mouth: 'smile_open'}], [443.6, 1.2, -2.2, 0.0, 'Idle_Loop', {eye: 'dot', mouth: 'smile_open'}]],
		},
		scale: {pip: 0.5},
		extra: ({st}) => { place(st, 'pedestal', () => { const g = new (placeG())(); return g; }, [3600, 0.0, 4.4]); place(st, 'hgA', mkBrassGlass(true), [3600 - 0.45, 0.95 + 0.33, 4.4], 0.0, 2.0); place(st, 'hgB', mkBrassGlass(true), [3600 + 0.45, 0.95 + 0.33, 4.4], 0.0, 2.0); },
		shots: [
			A(434.0, [0, 2.2, -5.4], [0, 1.6, 4], 50),
			H(436.4, 'mcu', 'you', {side: 25, d: 3.2}),
			A(438.4, [-4, 1.6, -2], [-9, 2.6, 6.6], 54),
			A(440.8, [2.6, 1.2, 2.0], [0.0, 2.2, 7.4], 30),
			A(442.4, [0.0, 1.5, 1.2], [-0.4, 1.35, 4.4], 26),
			A(444.4, [0.0, 1.5, 1.2], [0.5, 1.35, 4.4], 26),
			H(446.0, 'cu', 'you', {side: 25, d: 2.0}),
			A(448.4, [3, 1.5, 0.4], [0, 1.4, 4.4], 38),
			H(449.8, 'cu', 'pip', {side: -20, d: 1.6})],
		txt: [{a: 441.4, b: 442.8, s: 'ONE BLUE GRAIN', x: 960, y: 200, size: 110, rot: -0.03}, {a: 443.0, b: 444.6, s: 'YOU', x: 560, y: 260, size: 170, rot: -0.05}, {a: 444.7, b: 447.4, s: 'ARTHUR BELL', x: 1380, y: 260, size: 130, rot: 0.04}, {a: 447.6, b: 450.6, s: '812 YEARS', x: 960, y: 220, size: 150, rot: -0.03}]},
	// ---------- 451 Смерть с твоим ботинком ----------
	{a: 451.0, b: 458.0, loc: 'glassroom', light: 'overcast_close', lightO: STN_DARK, focus: [0, 1, 1],
		tr: {
			you: [[451.0, 0.0, 2.8, 0.0, 'Idle_Loop', {eye: 'wide', brow: 0.7}, {cut: true}], [452.6, 0.0, 2.8, PI, 'Idle_Loop', 'shocked'], [455.6, 0.0, 2.8, PI, 'Idle_Loop', 'worried']],
			death: [[451.0, 0.6, -4.2, 0.0, 'Interact', {eye: 'dot', brow: 0.2}, {cut: true}], [453.0, 0.6, -2.6, 'you', 'Idle_Loop', {eye: 'dot', brow: 0.3}], [456.4, 0.6, -2.6, 'you', 'talk', {eye: 'dot', brow: 0.4, mouth: 'smirk'}]],
		},
		scale: {death: 1.16},
		extra: ({ch}) => { hold(ch.death, 'R', 'shoeD', mkShoeAlias, true, [0.0, -0.05, 0.08], [1.4, 0, 0], 1.0); },
		shots: [A(451.0, [1.4, 1.5, 1.0], [0.0, 1.4, 4.0], 36), A(452.6, [-2.6, 1.7, 5.4], [0.4, 1.4, -3.0], 36), H(454.0, 'cu', 'death', {side: 20, d: 2.2}), H(455.6, 'cu', 'you', {side: 20, d: 2.0}), H(456.8, 'cu', 'death', {side: -25, d: 2.0})],
		txt: [{a: 455.2, b: 458.0, s: 'ARTHUR?', x: 1420, y: 250, size: 200, rot: 0.05}]},
	// ---------- 458 восемь веков назад: паромщик ----------
	{a: 458.0, b: 466.4, loc: 'sea', light: 'overcast_back', lightO: NIGHT, focus: [0, 0, 0], rain: 'frozen', rainK: 1,
		tr: {
			arthur: [[458.0, -0.4, 0.0, PI / 2, 'Push_Loop', {eye: 'dot', brow: 0.2}, {y: 0.52, cut: true}], [460.3, -0.4, 0.0, PI / 2, 'Push_Loop', {eye: 'wide', brow: 0.8, mouth: 'o'}, {y: 0.52}], [460.6, 3.2, 1.0, PI / 2, 'Swim_Idle_Loop', 'scared', {y: -0.9, cut: true}], [462.4, 3.2, 1.0, PI / 2, 'Swim_Fwd_Loop', 'strain', {y: -0.9}], [464.4, 12.0, 1.0, PI / 2, 'Swim_Idle_Loop', 'strain', {y: -0.9}], [465.0, 3.0, 1.0, -PI / 2, 'Swim_Fwd_Loop', 'determined', {y: -0.9}], [466.4, -4.0, 1.0, -PI / 2, 'Swim_Idle_Loop', 'determined', {y: -0.9}]],
			c1: [[458.0, 0.8, 0.6, PI / 2, 'Idle_Loop', 'scared', {y: 0.52, cut: true}], [460.4, 3.0, 2.4, PI / 2, 'Swim_Idle_Loop', 'scared', {y: -0.9, cut: true}], [462.0, 10.0, 2.4, PI / 2, 'Swim_Fwd_Loop', 'scared', {y: -0.9}]],
			c2: [[458.0, -1.4, -0.6, PI / 2, 'Idle_Loop', 'scared', {y: 0.52, cut: true}], [460.4, 2.0, -0.2, PI / 2, 'Swim_Idle_Loop', 'scared', {y: -0.9, cut: true}], [462.4, 12.0, -0.4, PI / 2, 'Swim_Fwd_Loop', 'scared', {y: -0.9}]],
		},
		extra: ({st, T}) => { const cap = ease((T - 460.0) / 1.6); place(st, 'boat', mkBoat, [9000, 0.15 - cap * 0.2, 0], 0.0, 1.0, [0, 0, cap * PI * 0.97]); void st; },
		shots: [A(458.0, [-7, 2.6, -8], [0, 0.8, 0], 40), A(460.0, [4.5, 1.2, -5.5], [1, 0.4, 0], 36), A(462.0, [4.5, 1.4, -4.5], [9, -0.4, 1.5], 40), A(464.4, [2, 3.0, -6], [8, -0.6, 1.0], 42), H(465.4, 'cu', 'arthur', {side: 25, d: 2.0})],
		txt: [{a: 458.4, b: 461.2, s: 'WINTER NIGHT', x: 520, y: 220, size: 120, rot: -0.04}, {a: 462.4, b: 464.4, s: '6', x: 1400, y: 300, size: 260, rot: 0.05}, {a: 464.5, b: 466.3, s: 'ONE MORE', x: 960, y: 220, size: 140, rot: -0.03}]},
	// ---------- 466 разговор в комнате часов ----------
	{a: 466.4, b: 496.0, loc: 'glassroom', light: 'overcast_close', lightO: STN_DARK, focus: [0, 1, 1],
		tr: {
			you: [[466.4, 0.0, 2.8, PI, 'Idle_Loop', {eye: 'wide', brow: 0.5}, {cut: true}], [469.0, 0.0, 2.8, PI, 'talk', 'worried'], [472.0, 0.0, 2.8, PI, 'talk', {eye: 'wide', brow: 0.6}], [478.0, 0.0, 2.8, PI, 'Idle_Loop', {eye: 'wide', brow: 0.6, mouth: 'o'}], [480.6, 0.0, 2.8, PI, 'talk', 'worried'], [484.2, 0.0, 2.8, PI, 'talk', {eye: 'wide', brow: 0.5}], [488.4, 0.0, 2.8, PI, 'Idle_Loop', 'shocked'], [494.6, 0.0, 2.8, PI, 'Idle_Loop', 'shocked']],
			death: [[466.4, 0.6, -2.6, 'you', 'talk', {eye: 'dot', brow: 0.3}, {cut: true}], [471.0, 0.6, -2.6, 'you', 'talk', {eye: 'dot', brow: 0.4}], [474.0, 0.6, -2.6, PI / 2, 'Idle_Loop', {eye: 'dot', brow: 0.6, mouth: 'flat'}], [477.0, 0.6, -2.6, 'you', 'talk', {eye: 'dot', brow: 0.5}], [482.0, 0.6, -2.6, 'you', 'talk', {eye: 'dot', brow: 0.4}], [485.6, 0.6, -2.6, 'you', 'Interact', {eye: 'dot', brow: 0.5}], [492.0, 0.6, -2.6, 'you', 'Interact', {eye: 'dot', brow: 0.5}], [495.0, 0.6, -2.6, 'you', 'talk', {eye: 'dot', brow: 0.5}]],
		},
		scale: {death: 1.16},
		extra: ({st, ch, T}) => {
			const flip = ease((T - 486.0) / 1.0) * PI + ease((T - 492.2) / 1.0) * PI;
			hold(ch.death, 'L', 'hgD', mkBrassGlass(true), T >= 485.4, [0.0, 0.0, 0.1], [0, 0, flip], 1.4);
			place(st, 'pedestal', () => { const g = new (placeG())(); return g; }, [3600, 0.0, 4.4]);
		},
		shots: [
			H(466.4, 'mcu', 'death', {side: 25, d: 3.2}),
			H(468.6, 'cu', 'you', {side: 20, d: 2.0}),
			H(470.4, 'cu', 'death', {side: -25, d: 2.0}),
			H(472.2, 'cu', 'you', {side: -25, d: 2.0}),
			A(474.2, [-4.5, 1.7, -0.6], [0.6, 1.4, -2.6], 38),
			H(476.6, 'mcu', 'death', {side: 30, d: 3.2}),
			A(478.2, [0.0, 2.6, 3.8], [0, 3.2, 8.0], 56),
			H(480.6, 'cu', 'you', {side: 25, d: 2.0}),
			H(482.0, 'cu', 'death', {side: -20, d: 2.0}),
			H(484.4, 'cu', 'you', {side: 20, d: 2.0}),
			A(486.0, [-1.2, 1.9, -0.6], [0.4, 1.5, -2.6], 26),
			A(488.4, [1.0, 1.9, -1.6], [0.6, 1.5, -2.6], 24),
			H(490.4, 'cu', 'you', {side: -25, d: 1.8}),
			A(492.0, [-1.0, 1.9, -1.0], [0.6, 1.5, -2.6], 24),
			H(494.2, 'cu', 'death', {side: 25, d: 2.0}),
			H(495.0, 'cu', 'you', {side: 20, d: 1.8})],
		txt: [{a: 468.8, b: 471.0, s: 'LAST RESCUE?', x: 1380, y: 240, size: 120, rot: 0.04}, {a: 476.4, b: 478.6, s: 'WHO MEETS THE TRAIN?', x: 960, y: 200, size: 100, rot: -0.03}, {a: 482.4, b: 484.6, s: 'EVERYBODY', x: 520, y: 250, size: 130, rot: -0.04},
			{a: 488.6, b: 495.6, s: 'Mara   Tom   Ada', x: 480, y: 200, size: 80, rot: -0.05}, {a: 489.6, b: 495.6, s: 'Joss   Nell   Ivo', x: 1400, y: 300, size: 80, rot: 0.05}, {a: 491.0, b: 495.8, s: 'Pim   Rue   Odo', x: 520, y: 400, size: 80, rot: -0.03}, {a: 494.8, b: 496.0, s: 'ALL OF THEM', x: 960, y: 700, size: 130, rot: 0.03}]},

	// ---------- 496 день 500: рукав ----------
	{a: 496.0, b: 508.0, loc: 'station', light: 'overcast_close', lightO: {...STN, amb: '#a89a9a'}, focus: [35, 5.5, 10], box: [25, 43, 5.0, 12.8, 5.0, 8],
		tr: {
			death: [[496.0, 36.0, 12.4, 'you', 'Idle_FoldArms_Loop', {eye: 'dot', brow: 0.4, mouth: 'flat'}, {y: 4.8, cut: true}], [501.0, 36.0, 12.4, 'you', 'Idle_FoldArms_Loop', {eye: 'dot', brow: 0.5, mouth: 'flat'}, {y: 4.8}], [505.2, 36.0, 12.4, 'pip', 'Idle_FoldArms_Loop', {eye: 'dot', brow: 0.7, mouth: 'wavy'}, {y: 4.8}]],
			you: [[496.0, 36.0, 9.6, 'death', 'talk', 'calm', {y: 4.8, cut: true}], [501.0, 36.0, 9.6, 'death', 'Idle_Loop', {eye: 'wide', brow: 0.4, mouth: 'smirk'}, {y: 4.8}], [505.4, 36.0, 9.6, 'pip', 'Idle_Loop', 'laugh', {y: 4.8}]],
			pip: [[504.4, 31.2, 8.8, PI / 2, 'Walk_Loop', {eye: 'dot', mouth: 'smile_open'}, {y: 4.8, cut: true}], [507.0, 34.4, 9.6, 'death', 'Idle_Loop', {eye: 'dot', mouth: 'smile_open'}, {y: 4.8}]],
		},
		scale: {death: 1.16, pip: 0.5},
		extra: ({ch, T}) => { hold(ch.pip, 'R', 'sleeve', mkSleeve, T >= 504.4, [0, 0.1, 0.0], [0.3, 0, 0], 1.3); },
		shots: [
			A(496.0, [31.5, 6.1, 5.2], [36, 5.4, 10.5], 38),
			H(498.8, 'mcu', 'death', {side: 30, d: 3.4}),
			H(500.6, 'cu', 'you', {side: -20, d: 2.0}),
			A(502.2, [33.4, 5.7, 9.2], [35.6, 5.4, 12.4], 30),
			H(504.0, 'cu', 'death', {side: -25, d: 2.0}),
			A(505.2, [30.2, 5.7, 6.4], [32.6, 5.2, 8.8], 40),
			H(506.6, 'two', 'pip', {b: 'death', d: 4.4, side: 1})],
		txt: [{a: 496.2, b: 498.6, s: 'DAY 500', x: 480, y: 240, size: 170, rot: -0.04}, {a: 500.4, b: 503.6, s: 'ARM? WHAT ARM?', x: 1340, y: 250, size: 110, rot: 0.04}, {a: 505.6, b: 508.0, s: 'SLEEPING BAG', x: 520, y: 250, size: 120, rot: -0.04}]},
	// ---------- 508 ночные смены: срезаешь кошмар, бельё ----------
	{a: 508.0, b: 523.4, loc: 'station', light: 'overcast_close', lightO: STN_DARK, focus: [0, 1, 4],
		tr: {
			you: [[508.0, -13.0, 4.0, PI / 2, 'Walk_Loop', 'determined', {cut: true}], [514.4, 13.0, 4.0, PI / 2, 'Idle_Loop', 'determined', {cut: true}], [516.0, 13.0, 4.0, PI, 'Interact', 'calm'], [520.0, 13.0, 4.0, PI, 'Interact', 'calm']],
			you2: [[516.0, -15.4, 7.0, PI / 2, 'PickUp_Table', 'calm', {cut: true}]],
			youC: [[516.0, -3.0, -3.0, 0.0, 'Interact', 'calm', {cut: true}]],
		},
		extra: ({st, ch, T}) => {
			const hx = ch.you.root.position.x - 3000;
			if (T < 514.4) for (let i = 0; i < 14; i++) { const x = -10 + i * 1.8; if (hx < x - 0.5) { const s = Math.sin(T * 1.5 + i) * 0.3; link(st, 'nm' + i, [3000 + x, 0.0, 4.0 + (i % 3 - 1) * 0.6], [3000 + x + s, 3.4, 4.0 + (i % 3 - 1) * 0.3 + s], '#101418', 0.12); link(st, 'nmb' + i, [3000 + x + s, 3.4, 4.0 + (i % 3 - 1) * 0.3 + s], [3000 + x + s * 2 + 0.3, 6.2, 4.6], '#101418', 0.07); } }
			hold(ch.you, 'R', 'shearsR', mkShears, T < 514.4, [0, -0.1, 0.0], [1.5, 0, 0], 1.0);
		},
		shots: [
			A(508.0, [-18, 2.2, -4.0], [-6, 1.8, 4.0], 44),
			H(510.0, 'mcu', 'you', {side: 40, d: 3.8}),
			A(512.0, [2, 1.6, -3.4], [4, 2.0, 4.0], 44),
			A(514.2, [6, 2.6, -2.4], [13, 1.0, 4.0], 38),
			A(516.0, [-8, 3.8, -8.4], [-6, 1.2, 4.0], 52),
			H(518.0, 'mcu', 'you2', {side: 30, d: 3.4}),
			H(519.6, 'mcu', 'youC', {side: -30, d: 3.6}),
			H(521.0, 'two', 'you', {b: 'you2', d: 7.0, side: 1})],
		txt: [{a: 508.4, b: 511.0, s: 'DAY 700', x: 520, y: 240, size: 150, rot: -0.04}, {a: 516.2, b: 519.0, s: 'DAY 800: x3', x: 1400, y: 240, size: 130, rot: 0.04}, {a: 520.8, b: 523.2, s: 'LAUNDRY', x: 520, y: 250, size: 150, rot: -0.04}]},
	// ---------- 523.4 день 999: кофе ----------
	{a: 523.4, b: 550.0, loc: 'station', light: 'overcast_close', lightO: {...STN, amb: '#a89a9a'}, focus: [35, 5.5, 10], box: [25, 43, 5.0, 12.8, 5.0, 8],
		tr: {
			death: [[523.4, 36.0, 12.4, 'you', 'talk', {eye: 'dot', brow: 0.2}, {y: 4.8, cut: true}], [531.0, 36.0, 12.4, 'you', 'Idle_Loop', {eye: 'dot', brow: 0.2}, {y: 4.8}], [535.0, 36.0, 12.4, 'you', 'Consume', {eye: 'dot', brow: 0.3}, {y: 4.8, once: true}], [538.0, 36.0, 12.4, 'you', 'Idle_Loop', {eye: 'dot', brow: 0.3, mouth: 'smirk'}, {y: 4.8}], [541.4, 36.0, 12.4, PI / 2, 'talk', {eye: 'dot', brow: 0.5}, {y: 4.8}], [544.0, 36.0, 12.4, PI / 2, 'Idle_Loop', {eye: 'dot', brow: 0.5, mouth: 'smile_open'}, {y: 4.8}], [547.6, 36.0, 12.4, 'you', 'talk', {eye: 'dot', brow: 0.4}, {y: 4.8}]],
			you: [[523.4, 36.0, 9.6, 'death', 'Interact', 'calm', {y: 4.8, cut: true}], [531.0, 36.0, 9.8, 'death', 'Idle_Loop', 'calm', {y: 4.8}], [537.0, 36.0, 9.8, 'death', 'Idle_Loop', {eye: 'sad', brow: 0.5, mouth: 'flat'}, {y: 4.8}], [541.0, 36.0, 9.8, 'death', 'talk', 'calm', {y: 4.8}], [546.0, 36.0, 9.8, 'death', 'Idle_Loop', {eye: 'wide', brow: 0.4}, {y: 4.8}]],
		},
		scale: {death: 1.16},
		extra: ({st, ch, T}) => {
			place(st, 'deskCup', mkCup, [3036.7, 5.55, 11.85], 0.0, 1.2, [0, 0, 0]);
			hold(ch.you, 'L', 'cupY', mkCup, T >= 531.4 && T < 539, [0, 0, 0.04], [0, 0, 0], 1.3);
			void ch;
		},
		shots: [
			A(523.4, [31.5, 6.1, 5.4], [36, 5.4, 10.5], 38),
			H(525.6, 'mcu', 'death', {side: 30, d: 3.4}),
			A(527.8, [34.6, 5.9, 8.6], [36.7, 5.6, 11.9], 30),
			H(529.6, 'cu', 'you', {side: 25, d: 2.0}),
			A(531.2, [35.0, 5.9, 8.8], [36.4, 5.5, 11.6], 26),
			H(533.8, 'mcu', 'death', {side: -30, d: 3.0}),
			A(535.6, [36.8, 5.9, 9.6], [36.0, 5.6, 11.6], 26),
			H(537.4, 'two', 'you', {b: 'death', d: 5.0, side: 1}),
			H(539.8, 'cu', 'you', {side: 20, d: 2.0}),
			H(541.6, 'cu', 'death', {side: -25, d: 2.0}),
			H(544.2, 'cu', 'you', {side: 25, d: 2.0}),
			H(546.0, 'mcu', 'death', {side: 25, d: 3.0}),
			H(548.4, 'cu', 'death', {side: -20, d: 2.0})],
		txt: [{a: 523.8, b: 526.2, s: 'DAY 999', x: 480, y: 240, size: 170, rot: -0.04}, {a: 528.2, b: 530.4, s: '2 SUGARS', x: 1400, y: 250, size: 130, rot: 0.04}, {a: 530.6, b: 533.6, s: 'LEAVE ROOM', x: 520, y: 250, size: 120, rot: -0.04}, {a: 544.6, b: 547.4, s: 'BREAD.', x: 1400, y: 250, size: 180, rot: 0.04}]},
];
void clamp01;
