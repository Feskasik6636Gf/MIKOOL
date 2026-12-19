// 99.6–230 с: крыша поезда, вокзал (Пип, табло, поезда, бюро находок), офис Смерти, день 12 (невеста), возвращение на вокзал
import type {Scene} from './dsl';
import {PI} from './common';
import {place, hold, mkShoe1, mkShears, mkChalkboard, mkSock, mkMetro, mkCup, mkHourglass} from './props';
import {H, A, cyc, clamp01, ease, STN} from './sh';
import {LOCS} from './dsl';
void LOCS;

// ---- крыша поезда: невеста бегает туда-сюда ----
const brideRun = (t0: number, t1: number, xa: number, xb: number, z = 0): any[] => {
	const k: any[] = []; let t = t0, x = xa; const SC = {eye: 'wide', brow: 1, mouth: 'o'};
	while (t < t1) { const nx = x === xa ? xb : xa; const yaw = nx > x ? PI / 2 : -PI / 2; k.push([t, x, z, yaw, 'talk', SC]); k.push([t + 0.8, x, z, yaw, 'Sprint_Loop', SC]); t += 0.8 + Math.abs(nx - x) / 3.8; x = nx; }
	k.push([t, x, z, PI / 2, 'talk', SC]); return k;
};
const metroX = (T: number, tin: number, tout: number) => { if (T < tin) return -75 + 75 * ease((T - (tin - 3.2)) / 3.2) * 1; return T < tout ? 0 : 0 + 80 * ease((T - tout) / 3.6); };

export const story2: Scene[] = [
	// ---------- 99.6 крыша поезда ----------
	{a: 99.6, b: 119.0, loc: 'train', light: 'break_close', focus: [0, 0, 0],
		tr: {
			you: [[99.6, -2, 0, PI / 2, 'Idle_Rail_Loop', 'scared'], [103.4, -2, 0, 'death', 'Idle_Rail_Loop', 'shocked'], [105.8, -2, 0, PI / 2, 'Idle_Rail_Loop', 'worried'], [111.5, -2, 0, PI / 2, 'Idle_Rail_Loop', 'shocked'], [113.2, -2, 0, 'death', 'Idle_Loop', 'worried'], [115.6, -2, 0, PI / 2, 'Idle_Loop', 'determined'], [118.0, -2, 0, PI / 2, 'Idle_Loop', 'shocked']],
			death: [[99.6, -6.2, 0, PI / 2, 'Idle_Loop', {eye: 'dot', brow: -0.2, mouth: 'smirk'}], [102.6, -6.2, 0, 'you', 'talk', {eye: 'dot', brow: 0.2}], [105.4, -6.2, 0, 'you', 'Idle_Loop', {eye: 'dot', brow: 0.3, mouth: 'smirk'}], [112.8, -5.0, 0, 'you', 'Interact', {eye: 'dot', brow: 0.2}], [115.4, -5.0, 0, PI / 2, 'talk', {eye: 'dot', brow: 0.2}]],
			bride: brideRun(99.6, 118.6, 29, 15),
		},
		scale: {death: 1.16},
		extra: ({ch, st, T}) => {
			hold(ch.death, 'R', 'shoeD', mkShoe1, true, [0.0, -0.05, 0.08], [1.4, 0, 0], 1.0);
			hold(ch.death, 'L', 'shearsD', mkShears, T < 114.8, [0, -0.1, 0.0], [1.5, 0, 0], 1.0);
			hold(ch.you, 'R', 'shearsY', mkShears, T >= 115.0, [0, -0.1, 0.0], [1.5, 0, 0], 1.0);
			hold(ch.bride, 'head', 'veil', mkVeil, true, [0, 0.12, -0.02], [0, 0, 0], 1.0);
			void st;
		},
		shots: [
			A(99.6, [-13, 3.6, 6.0], [0, 0.7, 0], 40),
			H(101.6, 'mcu', 'you', {side: -35, d: 3.0}),
			H(103.7, 'mcu', 'death', {side: 30, d: 3.2}),
			A(105.4, [-0.6, 0.35, 1.7], [-1.6, 0.15, 0], 34),
			A(107.0, [-7, 1.7, 1.0], [22, 1.1, 0], 38),
			H(109.4, 'cu', 'you', {side: 25, d: 2.2}),
			H(111.6, 'mcu', 'bride', {side: -30, d: 4.2}),
			H(113.0, 'two', 'you', {b: 'death', d: 4.2, side: 1}),
			H(115.2, 'cu', 'you', {side: -25, d: 2.1}),
			H(116.6, 'mcu', 'death', {side: 35, d: 3.2}),
			H(117.8, 'cu', 'you', {side: 20, d: 2.0}),
			A(118.35, [-5, 1.4, 0.5], [12, 0.8, 0], 40)],
		txt: [{a: 100.2, b: 102.2, s: 'IN YOUR SOCKS', x: 640, y: 220, size: 120, rot: -0.04}, {a: 117.9, b: 119.0, s: 'TUNNEL?', x: 1430, y: 250, size: 170, rot: 0.05}]},

	// ---------- 119 вокзал: корзина, Пип, табло, поезда, бюро находок ----------
	{a: 119.0, b: 157.0, loc: 'station', light: 'overcast_close', lightO: STN, focus: [-6, 1, 4],
		tr: {
			you: [[119.0, -14, 8.5, 'pip', 'Sitting_Idle_Loop', {eye: 'wide', brow: 0.7}, {y: -0.24}], [124.4, -14, 8.5, 'pip', 'Sitting_Talking_Loop', {eye: 'wide', brow: 0.8, mouth: 'o'}, {y: -0.24}], [129.0, -13.4, 6.6, 0, 'Idle_Loop', 'worried', {cut: true}], [129.8, -13.4, 6.6, 0, 'Walk_Loop', 'calm'], [133.2, -4.0, 3.0, 0, 'Idle_Loop', {eye: 'wide', brow: 0.6, mouth: 'o'}],
				[148.0, -26.8, 9.2, 'pip', 'Idle_Loop', 'worried', {cut: true}], [152.0, -26.8, 9.2, 'pip', 'talk', {eye: 'wide', brow: 0.6}], [154.8, -26.8, 9.2, 'pip', 'Idle_Loop', {eye: 'sad', brow: 0.6, mouth: 'flat'}]],
			pip: [[119.0, -12.6, 7.3, 'you', 'Idle_Loop', {eye: 'dot', brow: 0.2, mouth: 'smile_open'}], [124.0, -12.6, 7.3, 'you', 'talk', {eye: 'dot'}], [129.0, -12.9, 6.4, 0, 'Walk_Loop', {eye: 'dot'}, {cut: true}], [129.9, -12.0, 6.0, 0, 'Walk_Loop', {eye: 'dot'}], [133.4, -3.2, 3.3, 0, 'Idle_Loop', {eye: 'dot'}], [148.0, -28.4, 10.0, PI, 'talk', {eye: 'dot', brow: 0.2}, {cut: true}]],
			c2: [[139.0, -5.2, -6.0, PI, 'Idle_Loop', {eye: 'happy', brow: 0.3}], [142.1, -5.2, -6.0, 'c6', 'talk', 'happy']],
			c6: [[140.3, -3.4, -9.0, PI, 'Walk_Loop', 'calm'], [142.0, -4.7, -6.4, 'c2', 'Idle_Loop', 'happy'], [143.0, -4.7, -6.4, 'c2', 'talk', 'laugh']],
			c3: [[139.0, 6.0, -6.0, PI, 'Idle_Loop', {eye: 'wide', brow: 0.4}], [143.2, 6.0, -6.0, 'c7', 'Jump_Loop', 'laugh', {once: true}], [144.2, 6.0, -6.0, 'c7', 'talk', 'laugh']],
			c7: [[142.2, 3.6, -9.0, PI, 'Walk_Loop', 'calm'], [143.2, 5.0, -6.5, 'c3', 'idle', 'laugh'], [144.2, 5.0, -6.5, 'c3', 'talk', 'laugh']],
			sb1: [[144.2, 17.6, -9.0, PI, 'Walk_Loop', 'happy'], [146.2, 16.6, -5.4, PI, 'Dance_Loop', 'laugh']],
			sb2: [[144.4, 17.4, -9.0, PI, 'Walk_Loop', 'happy'], [146.4, 18.2, -5.0, PI, 'Dance_Loop', 'laugh']],
			sb3: [[144.6, 24.6, -9.0, PI, 'Walk_Loop', 'happy'], [146.4, 22.6, -5.6, PI, 'Dance_Loop', 'laugh']],
			sb4: [[144.8, 24.4, -9.0, PI, 'Walk_Loop', 'happy'], [146.4, 24.8, -5.0, PI, 'Dance_Loop', 'laugh']],
			c8: [[139.0, 20.5, -5.5, PI, 'Idle_Loop', 'happy'], [145.4, 20.5, -5.5, PI, 'Dance_Loop', 'laugh']],
		},
		scale: {pip: 0.5},
		extra: ({ch, st, T}) => {
			hold(ch.pip, 'L', 'board', mkChalkboard, T >= 121 && T < 131, [0, 0, 0.05], [0, 0, 0], 1.0);
			hold(ch.pip, 'R', 'sockR', mkSock, T >= 147.5, [0, -0.02, 0.0], [0, 0, 0], 1.0); hold(ch.pip, 'L', 'sockL', mkSock, T >= 147.5, [0, -0.02, 0.0], [0, 0, 0], 1.0);
			if (T >= 135.9 && T < 153) place(st, 'metro', mkMetro(4), [3000 + metroX(T, 139.2, 150.5), 0.0, -11.0], 0, 1.0);
		},
		shots: [
			A(119.0, [-14, 2.6, 5.4], [-14, 0.4, 8.5], 34),
			H(121.0, 'cu', 'you', {side: 25, d: 2.0}),
			H(122.6, 'cu', 'pip', {side: -20, d: 1.6}),
			H(124.5, 'two', 'you', {b: 'pip', d: 3.4, side: 1}),
			H(127.0, 'mcu', 'pip', {side: 20, d: 2.2}),
			H(128.3, 'cu', 'you', {side: -25, d: 2.1}),
			A(129.4, [-30, 6, -4], [-8, 1.5, 6], 46),
			A(133.0, [0, 2.2, -6.0], [0, 6.8, 14], 40),
			A(136.0, [-18, 3.2, -2], [-4, 1.5, -9], 42),
			A(139.4, [-12, 1.2, -5.4], [2, 1.4, -9.4], 36),
			H(141.0, 'two', 'c6', {b: 'c2', d: 4.2, side: 1}),
			H(143.0, 'two', 'c3', {b: 'c7', d: 4.2, side: -1}),
			A(144.5, [10, 1.6, -2.4], [19, 1.2, -7.5], 38),
			A(147.9, [-27, 1.8, 6.0], [-28.4, 1.0, 11.0], 36),
			H(148.2, 'cu', 'pip', {side: 15, d: 1.6}),
			A(150.4, [-23.5, 1.8, 6.5], [-29, 1.3, 12.5], 36),
			H(152.6, 'mcu', 'pip', {side: -25, d: 2.4}),
			H(155.4, 'two', 'you', {b: 'pip', d: 3.6, side: 1})],
		txt: [{a: 124.8, b: 127.2, s: '0', x: 1400, y: 380, size: 330, rot: 0.05}, {a: 127.3, b: 129.0, s: 'DAY 1', x: 1420, y: 250, size: 160, rot: -0.04}, {a: 152.6, b: 155.8, s: 'YOUR SOCKS', x: 1380, y: 240, size: 140, rot: 0.05}]},

	// ---------- 157 офис Смерти: сделка ----------
	{a: 157.0, b: 189.0, loc: 'station', light: 'overcast_close', lightO: {...STN, amb: '#a89a9a'}, focus: [30, 5.5, 9],
		tr: {
			death: [[157.0, 10.3, 11.5, PI / 2, 'Walk_Loop', 'calm', {y: 0.2, cut: true}], [163.0, 22.2, 11.5, PI / 2, 'Idle_Loop', 'calm', {y: 4.8}], [163.4, 36.0, 12.5, PI, 'Idle_Loop', {eye: 'dot', brow: 0.0, mouth: 'smirk'}, {y: 4.8, cut: true}], [165.0, 36.0, 12.5, 'you', 'talk', {eye: 'dot', brow: 0.2}, {y: 4.8}],
				[172.0, 36.0, 12.5, 'you', 'Idle_Loop', {eye: 'dot', brow: 0.3, mouth: 'smirk'}, {y: 4.8}], [180.6, 36.0, 12.5, PI, 'Interact', {eye: 'dot', brow: 0.2}, {y: 4.8, once: true}], [184.6, 36.0, 12.5, PI, 'Idle_Loop', {eye: 'dot', brow: 0.5, mouth: 'flat'}, {y: 4.8}], [187.0, 36.0, 12.5, 'you', 'talk', {eye: 'dot', brow: 0.2}, {y: 4.8}]],
			you: [[157.0, 8.9, 11.5, PI / 2, 'Walk_Loop', 'calm', {y: 0.2, cut: true}], [163.0, 20.7, 11.5, PI / 2, 'Idle_Loop', 'calm', {y: 4.8}], [163.4, 36.0, 9.6, 0, 'Idle_Loop', {eye: 'wide', brow: 0.5}, {y: 4.8, cut: true}], [165.0, 36.0, 9.6, 'death', 'talk', {eye: 'wide', brow: 0.6, mouth: 'o'}, {y: 4.8}],
				[171.4, 36.0, 9.6, 'death', 'Idle_Loop', {eye: 'wide', brow: 0.7}, {y: 4.8}], [175.0, 36.0, 9.6, 'death', 'Idle_Loop', 'worried', {y: 4.8}], [177.6, 36.0, 9.6, 'death', 'talk', 'calm', {y: 4.8}], [180.0, 36.0, 9.6, 'death', 'Idle_Loop', 'calm', {y: 4.8}], [185.0, 36.0, 9.6, 'death', 'Idle_Loop', 'shocked', {y: 4.8}]],
		},
		scale: {death: 1.16},
		extra: ({st, T, ch}) => {
			if (T >= 163.0) { place(st, 'deskGlass', mkHourglass, [3036.0, 5.55 + 0.17, 11.6], 0.2, 2.2, [0, 0, 0]); place(st, 'deskCup', mkCup, [3036.7, 5.55, 11.85], 0.0, 1.2); }
			if (T >= 159 && T < 189) place(st, 'metro', mkMetro(4), [3000 + (T < 185.0 ? 0 : -75 + 75 * ease((T - 185.0) / 3.0)), 0.0, -11.0], 0, 1.0);
			void ch;
		},
		shots: [
			A(157.0, [6, 1.5, 7.4], [14.5, 1.6, 11.5], 40),
			A(159.2, [30, 6.6, 9.5], [14, 1.2, -9], 44),
			A(161.0, [32.5, 6.2, 8.2], [36, 5.6, 11.6], 36),
			H(163.4, 'two', 'you', {b: 'death', d: 5.0, side: 1}),
			H(165.0, 'mcu', 'death', {side: -25, d: 3.0}),
			H(167.0, 'cu', 'you', {side: 25, d: 2.0}),
			H(168.6, 'mcu', 'death', {side: 35, d: 2.8}),
			A(171.0, [34.5, 6.2, 8.4], [36, 5.62, 11.7], 28),
			H(172.6, 'cu', 'you', {side: -25, d: 2.1}),
			H(175.2, 'mcu', 'you', {side: 30, d: 3.0}),
			H(177.4, 'cu', 'you', {side: 20, d: 2.0}),
			H(179.6, 'cu', 'death', {side: -30, d: 2.0}),
			A(180.8, [35.0, 6.0, 9.4], [36.6, 5.6, 11.9], 26),
			H(183.0, 'mcu', 'death', {side: 25, d: 2.8}),
			A(185.0, [34.5, 5.8, 9.6], [37.0, 5.6, 12.4], 30),
			H(186.6, 'cu', 'you', {side: 20, d: 2.0}),
			H(187.8, 'mcu', 'death', {side: -30, d: 3.0})],
		txt: [{a: 164.0, b: 167.2, s: '1000 DAYS', x: 1420, y: 230, size: 150, rot: 0.04}, {a: 167.4, b: 170.0, s: '1 RESCUE', x: 520, y: 230, size: 150, rot: -0.05}, {a: 171.0, b: 174.4, s: '1 SECOND', x: 1400, y: 240, size: 140, rot: 0.04}, {a: 175.6, b: 177.8, s: 'TOOTHBRUSH?', x: 480, y: 250, size: 130, rot: -0.04}]},

	// ---------- 189 день 12: крыша, невеста, платье в двери ----------
	{a: 189.0, b: 216.0, loc: 'train', light: 'break_close', focus: [-58, 0, 0], box: [-76, -44, -8, 8, 0.2, 6],
		tr: {
			you: [[189.0, -66.5, 0, PI / 2, 'Idle_Loop', {eye: 'dot', brow: 0.2, mouth: 'flat'}], [190.0, -66.5, 0, PI / 2, 'Sprint_Loop', 'angry'], [193.0, -58.6, 0, PI / 2, 'Hit_Head', 'shocked', {once: true}], [196.0, -66.5, 0, PI / 2, 'Walk_Carry_Loop', 'calm', {cut: true}], [198.0, -62.0, 0, PI / 2, 'talk', 'worried'], [199.6, -62.0, 0, PI, 'Idle_Loop', 'shocked'], [203.4, -62.0, 0, 'death', 'Idle_Loop', 'shocked'],
				[204.0, -62.0, 0, -PI / 2, 'Jog_Fwd_Loop', 'determined'], [206.2, -70.6, 0, -PI / 2, 'Interact', 'determined', {once: true}], [208.8, -70.6, 0, PI / 2, 'Idle_Loop', 'shocked'], [210.4, -66.8, 0, PI / 2, 'Idle_Loop', 'shocked'], [210.9, -66.8, 0, PI / 2, 'Death01', 'shocked', {once: true, y: 0.03, cut: true}]],
			bride: [[189.0, -57.0, 0, PI / 2, 'Sprint_Loop', 'scared'], [190.0, -56.8, 0, PI / 2, 'Sprint_Loop', 'scared'], [196.0, -57.0, 0, PI / 2, 'Sprint_Loop', 'scared', {cut: true}], [198.0, -56.4, 0, -PI / 2, 'Pistol_Aim_Neutral', 'scared', {pre: (c: any) => { c.hand('R', 'point'); }}], [204.0, -56.4, 0, PI / 2, 'Sprint_Loop', 'scared'], [206.8, -57.0, 0, PI / 2, 'Sprint_Loop', 'scared'], [207.6, -57.0, 0, PI / 2, 'Sprint_Loop', 'scared'], [208.4, -66.4, 0, -PI / 2, 'Sprint_Loop', 'happy'], [210.4, -66.4, 0, -PI / 2, 'Punch_Cross', 'angry', {once: true}]],
		},
		extra: ({st, T, ch}) => {
			const pull = T < 207.4 ? 0 : 1;   // платье цепляется за дверь последнего вагона (x = -72.6)
			const bp = ch.bride.root.position;
			if (T < 207.4 || T > 207.8) { const a = [2000 - 72.55, -0.8, 0.0], b = [bp.x - 0.45, bp.y + 0.95, bp.z]; link(st, 'dress', a, b, '#f6f1ea', 0.14); }
			place(st, 'rearDoor', mkRearDoor, [2000 - 72.75, -1.8, 0]);
			void pull;
			hold(ch.you, 'R', 'shearsY', mkShears, T >= 204.0 && T < 209.5, [0, -0.1, 0.0], [1.5, 0, 0], 1.0);
		},
		shots: [
			A(189.0, [-61, 2.2, 5.5], [-60, 0.8, 0], 40),
			H(190.6, 'mcu', 'you', {side: 40, d: 3.4}),
			A(192.4, [-60, 1.0, -3.2], [-58, 0.9, 0], 38),
			H(194.6, 'cu', 'you', {side: -30, d: 2.1}),
			A(196.0, [-65, 2.0, 4.4], [-60, 1.0, 0], 38),
			H(198.0, 'two', 'you', {b: 'bride', d: 4.6, side: 1}),
			H(199.2, 'cu', 'bride', {side: 25, d: 2.0}),
			H(200.0, 'cu', 'you', {side: -25, d: 2.1}),
			A(201.6, [-64, 1.2, 1.6], [-75, -0.2, 0], 40),
			H(203.5, 'mcu', 'you', {side: 30, d: 3.2}),
			A(205.0, [-66, 1.6, 4.8], [-71, 0.5, 0], 38),
			H(206.4, 'cu', 'you', {side: 20, d: 1.9}),
			A(207.5, [-67, 1.2, -3.0], [-71, 0.4, 0], 32),
			H(208.6, 'two', 'you', {b: 'bride', d: 5.0, side: -1}),
			A(210.3, [-63, 0.5, 3.0], [-67, 0.2, 0], 34),
			A(212.0, [-69, 0.9, 1.6], [-66, 0.2, 0], 28)],
		txt: [{a: 189.2, b: 191.8, s: 'DAY 12', x: 480, y: 230, size: 170, rot: -0.04}, {a: 191.9, b: 195.0, s: '40 TIMES', x: 1400, y: 240, size: 150, rot: 0.05}, {a: 211.8, b: 215.0, s: '2 INCHES', x: 1420, y: 240, size: 150, rot: 0.04}]},

	// ---------- 216 вокзал: оценка, невеста с 1896 года ----------
	{a: 216.0, b: 230.0, loc: 'station', light: 'overcast_close', lightO: STN, focus: [-8, 1, 3],
		tr: {
			pip: [[216.0, -12.0, 3.0, 'you', 'talk', {eye: 'dot', brow: 0.2}], [220.0, -12.0, 3.0, 'you', 'Idle_Loop', {eye: 'dot'}]],
			you: [[216.0, -10.2, 3.2, 'pip', 'Idle_Loop', 'happy'], [222.0, -10.2, 3.2, 'bride', 'talk', 'happy']],
			bride: [[221.5, -8.0, 4.4, 'pip', 'Idle_Loop', 'happy'], [224.0, -8.0, 4.4, 'you', 'talk', {eye: 'happy', mouth: 'smile_open'}], [226.5, -8.0, 4.4, 'you', 'Idle_Loop', {eye: 'happy', brow: 0.3}]],
		},
		scale: {pip: 0.5},
		extra: ({ch, T}) => { hold(ch.pip, 'L', 'board', mkChalkboard, true, [0, 0, 0.05], [0, 0, 0], 1.0); hold(ch.bride, 'head', 'veil', mkVeil, true, [0, 0.12, -0.02], [0, 0, 0], 1.0); void T; },
		shots: [
			H(216.0, 'two', 'pip', {b: 'you', d: 3.6, side: 1}),
			H(218.0, 'cu', 'pip', {side: 25, d: 1.5}),
			A(220.0, [-12, 1.0, 1.0], [-12, 0.9, 3.0], 30),
			H(221.6, 'mcu', 'bride', {side: -30, d: 3.0}),
			H(223.6, 'cu', 'bride', {side: 20, d: 2.0}),
			H(225.4, 'two', 'bride', {b: 'you', d: 4.0, side: 1}),
			H(227.2, 'cu', 'you', {side: -20, d: 2.0}),
			H(228.6, 'mcu', 'bride', {side: 30, d: 3.0})],
		txt: [{a: 216.6, b: 219.0, s: 'A+', x: 1400, y: 260, size: 240, rot: 0.06}, {a: 223.2, b: 226.0, s: '1896', x: 520, y: 240, size: 200, rot: -0.05}, {a: 228.0, b: 230.0, s: 'TUESDAYS', x: 1380, y: 250, size: 140, rot: 0.04}]},
];
import * as THREE from 'three';
import {link, mkVeil} from './props';
import {toon} from '../engine/core';
const mkRearDoor = () => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.6, 1.5), toon('#2a2a34', {rim: 0.3} as any)); g.add(m); return g; };
void cyc; void clamp01;
