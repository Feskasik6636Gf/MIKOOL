// 386.3–492.5 с: монтаж обучения (лёд, лифт с козами), день 560, табличка, домики, крыша, Джун, падение.
import type {Scene, ShotSpec} from './dsl';
import {PI} from './common';
import {place, hold, chestMark, mkPool, mkElevator, mkGoat, mkWetRock, mkHat} from './props';
import {V} from '../engine/core';

const H = (a: number, k: any, who: string, o: any = {}): ShotSpec => ({a, c: {k, who, ...o}});
const A = (a: number, p: number[], l: number[], fov = 36, o: any = {}): ShotSpec => ({a, c: {k: 'at', p, l, fov, ...o}});
const hat = (ch: any, T: number, who: 'you' | 'ren', on = true) => hold(ch[who], 'head', 'hat', mkHat(false), on, [0, 0.12, 0], [0, 0, 0], 1.0);

export const story4: Scene[] = [
	// ---------- 386.3 лёд, лифт ----------
	{a: 386.3, b: 395.8, loc: 'yard', light: 'overcast_soft_key', focus: [8, 1, 4],
		tr: {
			you: [[386.3, 8.0, 3.0, 'ren', 'idle', 'strain', {y: 0}], [390.2, 8.0, 3.0, 'ren', 'idle', 'strain'], [391.4, 14.0, -3.0, 'ren', 'idle', 'worried']],
			ren: [[386.3, 8.0, 5.0, 'you', 'idle', 'angry'], [390.2, 8.0, 5.0, 'you', 'idle', 'smug'], [391.4, 14.0, -5.0, 'you', 'idle', 'smug']],
		},
		extra: ({st, L, T, ch}) => { place(st, 'pool', mkPool, L.w(8, 0, 4), 0, 1);
			if (T >= 391.4) { const by = 1.2 * Math.sin((T - 391.4) * 2.2) + 1.2; place(st, 'elev', mkElevator, L.w(14, by, -4), 0, 1); [[-0.9, -0.9], [0.9, -0.3], [0.2, 0.8]].forEach((q, i) => place(st, 'goat' + i, mkGoat, L.w(14 + q[0], by + 0.05, -4 + q[1]), i * 1.7, 0.9));
				ch.you.root.position.y += by + 0.05; ch.ren.root.position.y += by + 0.05; ch.you.sync(1); ch.ren.sync(1); } },
		shots: [
			A(386.3, [3.4, 1.8, 8.4], [8, 0.8, 4], 38),
			H(387.6, 'cu', 'you', {side: 20, d: 2.0}),
			A(388.8, [11.5, 2.2, 8.0], [8, 0.9, 4.2], 36),
			H(390.2, 'mcu', 'ren', {side: -40, d: 3.0}),
			A(391.4, [14, 1.6, 4.4], [14, 1.3, -4], 40),
			H(393.2, 'mcu', 'you', {side: 30, d: 3.4}),
			A(394.4, [18, 2.4, -1.0], [14, 1.4, -4], 40)],
		txt: [{a: 387.6, b: 391.2, s: 'ICE WATER', x: 1450, y: 220, size: 140, rot: 0.04}, {a: 391.5, b: 395.7, s: 'ELEVATOR + GOATS', x: 960, y: 190, size: 120, rot: -0.03}]},
	// ---------- 395.8 падать, бросать, отдайте ногу ----------
	{a: 395.8, b: 406.4, loc: 'yard', light: 'sunset_front_warm', focus: [0, 1, 0],
		tr: {
			you: [[395.8, 0.0, 0.0, 'ren', 'Death01', 'worried', {once: true}], [397.3, 0.0, 0.0, 'ren', 'idle', 'calm', {cut: true}], [398.2, -0.2, 0.2, 'ren', 'idle', 'strain'], [400.0, 0.0, 0.0, 'ren', 'idle', 'worried', {pre: (c: any) => { c.leg('R', V(0, 0.15, 0.98), V(0, -0.15, 1)); }}], [402.4, 0.0, 0.0, 'ren', 'idle', 'grin', {pre: (c: any) => { c.leg('R', V(0, 0.15, 0.98), V(0, -0.15, 1)); }}]],
			ren: [[395.8, 1.6, 0.6, 'you', 'idle', 'calm'], [398.2, 0.8, 0.4, 'you', 'idle', 'grin'], [400.0, 0.7, 0.9, 'you', 'idle', 'smug', {pre: (c: any) => { c.arm('L', V(-0.2, -0.3, 0.9), V(-0.1, -0.1, 1)); }}]],
		},
		extra: ({ch, T}) => { if (T > 398.2 && T < 399.8) { const k = (T - 398.2) / 1.6; ch.ren.root.position.y += Math.sin(k * PI) * 1.4; ch.ren.sync(1); }
			if (T > 402.4) { ch.you.root.position.y += Math.abs(Math.sin((T - 402.4) * 6)) * 0.2; ch.you.root.position.z += (T - 402.4) * 0.5; ch.you.sync(1); } },
		shots: [
			A(395.8, [0.5, 2.8, 3.8], [0, 0.2, 0], 42),
			H(397.3, 'full', 'ren', {side: 40, d: 5.0}),
			H(398.2, 'full', 'you', {side: 80, d: 4.8}),
			A(399.4, [-2.0, 0.6, 3.0], [0.5, 1.6, 0.4], 44),
			H(400.0, 'full', 'ren', {side: -80, d: 4.4}),
			H(402.4, 'low', 'you', {side: 30, d: 3.4}),
			H(403.7, 'cu', 'you', {side: 25, d: 2.0}),
			H(405.0, 'full', 'ren', {side: 150, d: 5.0})],
		txt: [{a: 395.9, b: 398.0, s: 'FALL', x: 1450, y: 230, size: 150}, {a: 398.3, b: 400.0, s: 'THROW', x: 520, y: 230, size: 150, rot: -0.05}, {a: 402.5, b: 406.2, s: 'GIVE MY LEG BACK!', x: 960, y: 900, size: 100, rot: 0.03}]},
	// ---------- 406.4 день 560: убиваешь Рена ----------
	{a: 406.4, b: 421.2, loc: 'yard', light: 'overcast_soft_key', focus: [0, 1, 0],
		tr: {
			you: [[406.4, -0.5, 0.0, 'ren', 'idle', 'strain'], [411.0, -0.5, 0.0, 'ren', 'idle', 'strain'], [412.5, -0.5, 0.0, 'ren', 'idle', 'jawdrop'], [416.3, -0.5, 0.0, 0.0, 'idle', 'worried'], [418.0, -0.5, 0.2, 'ren', 'idle', 'worried'], [420.0, -0.5, 0.2, 'ren', 'idle', 'calm']],
			ren: [[406.4, 0.5, 0.0, 'you', 'idle', 'strain'], [411.7, 0.5, 0.0, 'you', 'Death01', 'shocked', {once: true}], [414.0, 0.5, 0.0, 'you', 'Death01', 'shocked', {once: true}], [414.2, 1.3, 2.2, 'you', 'idle', 'calm', {cut: true}], [416.3, 1.3, 2.2, 'you', 'idle', 'calm']],
		},
		extra: ({ch, st, L, T}) => { place(st, 'wetrock', mkWetRock, L.w(0.7, 0, 0.1), 0.4, 1.0);
			chestMark(st, ch.ren, T < 416.4 && T > 120, '1'); hat(ch, T, 'you', true);
			chestMark(st, ch.you, T > 420.0, '1');
			if (T >= 414.0 && T < 416.2) { ch.ren.root.visible = false; ch.ren.head.visible = false; } },
		shots: [
			H(406.4, 'two', 'you', {b: 'ren', d: 4.6, side: 1}),
			H(408.2, 'full', 'ren', {side: 90, d: 4.2}),
			H(410.4, 'low', 'ren', {side: 50, d: 2.6}),
			A(411.7, [1.2, 0.5, 2.2], [0.5, 0.2, 0.0], 36),
			H(412.5, 'cu', 'you', {side: 20, d: 2.0}),
			H(414.0, 'full', 'you', {side: 20, d: 6.0}),
			H(416.3, 'mcu', 'ren', {side: 30, d: 3.0}),
			A(417.4, [1.9, 1.5, 3.6], [1.3, 1.25, 2.2], 28),
			H(420.0, 'mcu', 'you', {side: -15, d: 2.6, fov: 28}),
			A(420.4, [-0.5, 1.4, 2.2], [-0.5, 1.25, 0.2], 24)],
		txt: [{a: 406.5, b: 408.6, s: 'DAY 560', x: 1500, y: 220, size: 170}, {a: 408.2, b: 410.4, s: 'ACCIDENT!', x: 480, y: 240, size: 130, rot: -0.05}, {a: 417.5, b: 420.0, s: '1', x: 1500, y: 300, size: 300}]},
	// ---------- 421.2 обратная сторона таблички ----------
	{a: 421.2, b: 434.4, loc: 'yard', light: 'sunset_low_back', focus: [0, 1.6, -9],
		tr: {you: [[421.2, 0.6, -11.0, 0.0, 'idle', 'shocked']], ren: [[433.0, 1.6, -11.4, 'you', 'idle', {eye: 'sad', brow: 0.7, mouth: 'wavy'}]]},
		extra: ({ch}) => { hat(ch, 0, 'you', true); },
		shots: [
			A(421.2, [1.4, 1.7, -13.0], [0, 1.6, -9], 38),
			A(423.3, [0.5, 1.7, -10.2], [0, 1.75, -9], 26),
			A(425.5, [0.2, 1.8, -9.6], [0, 1.78, -9], 20),
			A(428.2, [0.4, 1.0, -9.5], [0, 1.0, -9], 20),
			A(431.4, [0.1, 1.0, -9.35], [0, 0.95, -9], 14),
			H(433.0, 'cu', 'ren', {side: 20, d: 2.2})],
		txt: []},
	// ---------- 434.4 домики до горизонта ----------
	{a: 434.4, b: 450.0, loc: 'yard', light: 'sunset_front_warm', focus: [5, 1, -10],
		tr: {
			you: [[434.4, 2.5, -4.0, 'ren', 'idle', 'worried'], [445.1, 2.5, -4.0, 0.9, 'idle', {eye: 'dot', brow: 0.3}]],
			ren: [[434.4, 3.6, -4.0, 0.9, 'idle', {eye: 'sad', brow: 0.6}], [436.9, 3.6, -4.0, 1.2, 'idle', {eye: 'sad', brow: 0.6, mouth: 'flat'}, {pre: (c: any) => { c.arm('R', V(0.75, 0.2, 0.6), V(0.9, 0.2, 0.4)); }}], [442.0, 3.6, -4.0, 1.2, 'talk', 'calm'], [446.3, 3.6, -4.0, 'you', 'talk', 'calm']],
		},
		extra: ({ch}) => { hat(ch, 0, 'you', true); hold(ch.ren, 'head', 'hat', mkHat(false), false, [0, 0.12, 0], [0, 0, 0], 1.0); },
		shots: [
			H(434.4, 'cu', 'you', {side: -30, d: 2.1}),
			H(436.0, 'cu', 'ren', {side: 25, d: 2.1}),
			A(436.9, [-2.0, 1.6, 0.0], [24, 1.2, -33], 40),
			A(439.7, [0, 12, -2], [40, 0, -45], 56),
			H(442.0, 'mcu', 'ren', {side: 20, d: 2.6}),
			A(445.1, [3.5, 1.8, -2.4], [20, 1.4, -30], 36),
			H(446.3, 'cu', 'ren', {side: -20, d: 2.0}),
			A(447.2, [6.0, 8.0, -6.0], [30, 0.5, -34], 52)],
		txt: [{a: 442.5, b: 445.0, s: 'EVERY BIRTHDAY: 1 HOUSE', x: 960, y: 190, size: 100, rot: -0.03}, {a: 445.2, b: 449.5, s: '1 2 3 ... 40', x: 960, y: 880, size: 130, rot: 0.03}]},
	// ---------- 449.6 170 дней проиграть бой ----------
	{a: 449.6, b: 455.5, loc: 'yard', light: 'sunset_front_warm', focus: [0, 1, 0],
		tr: {
			you: [[449.6, 0.0, 0.0, 'ren', 'Punch_Jab', 'angry'], [452.8, 0.0, 0.0, 'ren', 'Punch_Cross', 'angry']],
			ren: [[449.6, 2.0, 0.6, 0.9, 'idle', 'calm'], [452.8, 2.6, 0.9, 0.9, 'Crouch_Idle_Loop', 'calm']],
		},
		extra: ({ch}) => { hat(ch, 0, 'you', true); hold(ch.ren, 'head', 'hat', mkHat(false), false, [0, 0.12, 0], [0, 0, 0], 1.0); },
		shots: [
			H(449.6, 'full', 'you', {side: 80, d: 5.0}),
			H(451.0, 'cu', 'you', {side: 20, d: 2.1}),
			H(452.8, 'mcu', 'ren', {side: -40, d: 3.2}),
			H(454.0, 'full', 'ren', {side: 60, d: 6.0})],
		txt: [{a: 449.7, b: 452.7, s: '170 DAYS', x: 1480, y: 220, size: 150, rot: 0.04}, {a: 452.9, b: 455.3, s: 'LOSE!', x: 480, y: 240, size: 170, rot: -0.06}]},
	// ---------- 455.5 крыша старого дома ----------
	{a: 455.5, b: 480.3, loc: 'yard', light: 'sunset_low_back', focus: [14, 3, -9],
		tr: {
			ren: [[455.5, 15.5, -9.0, PI / 2, 'Sitting_Idle_Loop', 'calm', {y: 2.6}], [460.4, 15.5, -9.0, PI / 2, 'Sitting_Idle_Loop', 'calm', {y: 2.6}], [462.2, 15.5, -9.0, PI / 2, 'Sitting_Idle_Loop', {eye: 'sad', brow: 0.5, mouth: 'flat', talk: 0.0}, {y: 2.6}], [470.2, 15.5, -9.0, PI / 2, 'Sitting_Idle_Loop', 'calm', {y: 2.6}], [471.5, 15.5, -9.0, PI / 2, 'Sitting_Idle_Loop', {eye: 'sad', brow: 0.5}, {y: 2.6}]],
			you: [[455.5, 0.0, -7.0, 'ren', 'idle', 'happy'], [458.0, 12.0, -7.0, 'ren', 'idle', 'happy'], [460.0, 15.5, -7.6, PI / 2, 'idle', 'happy', {y: 0}], [466.1, 15.5, -7.6, PI / 2, 'idle', 'worried', {y: 0}]],
		},
		extra: ({ch, st, L, T}) => { /* герой поднимается: на крыше сидит рядом */ if (T >= 466.1) { ch.you.root.position.set(L.o.x + 15.5, 2.6, -8.2); ch.you.play('Sitting_Idle_Loop', T); ch.you.sync(1); }
			hold(ch.ren, 'head', 'hat2', mkHat(true), T > 460.2, [0, 0.12, 0], [0, 0, 0], 1.0); hold(ch.you, 'head', 'hat', mkHat(false), true, [0, 0.12, 0], [0, 0, 0], 1.0); },
		shots: [
			A(455.5, [3.0, 1.6, -3.0], [14, 2.6, -9], 38),
			A(457.0, [9.0, 1.4, -4.0], [15.5, 3.2, -9], 34),
			H(460.4, 'cu', 'ren', {side: -20, d: 2.2}),
			H(462.2, 'mcu', 'ren', {side: 40, d: 2.8}),
			H(464.0, 'cu', 'ren', {side: 5, d: 2.0, fov: 26}),
			H(466.1, 'cu', 'ren', {side: -35, d: 2.1}),
			H(468.7, 'two', 'you', {b: 'ren', d: 5.5, side: 1}),
			H(470.2, 'cu', 'you', {side: 25, d: 2.0}),
			H(471.5, 'cu', 'ren', {side: -25, d: 2.0}),
			H(472.4, 'cu', 'you', {side: 25, d: 2.0}),
			H(475.1, 'cu', 'ren', {side: -30, d: 2.0}),
			H(476.1, 'mcu', 'you', {side: 30, d: 2.7}),
			H(477.5, 'cu', 'ren', {side: 25, d: 2.1}),
			A(479.0, [0, 2.0, -3.0], [-60, 12, -400], 55)],
		txt: [{a: 455.6, b: 459.9, s: 'DAY 729', x: 1500, y: 220, size: 170}, {a: 477.7, b: 480.2, s: '600 YEARS AGO', x: 960, y: 200, size: 120, rot: -0.03}]},
	// ---------- 480.3 закат, будильник, толчок ----------
	{a: 480.3, b: 492.5, loc: 'yard', light: 'sunset_low_back', focus: [14, 3, -9],
		tr: {
			ren: [[480.3, 15.5, -9.0, PI / 2, 'Sitting_Idle_Loop', 'calm', {y: 2.6}], [483.6, 15.5, -9.0, PI / 2, 'Sitting_Idle_Loop', 'happy', {y: 2.6}], [489.3, 15.5, -9.0, PI / 2, 'Sitting_Idle_Loop', 'grin', {y: 2.6}], [490.0, 15.0, -9.0, PI / 2, 'Punch_Jab', 'grin', {y: 2.6}]],
			you: [[480.3, 15.5, -8.2, PI / 2, 'Sitting_Idle_Loop', 'worried', {y: 2.6}], [490.0, 15.5, -8.2, PI / 2, 'Sitting_Idle_Loop', 'shocked', {y: 2.6}]],
		},
		extra: ({ch, T}) => { if (T > 490.0) { const k = Math.min(1, (T - 490.0) / 0.6); ch.you.play('Death01', T - 490.0); ch.you.root.position.set(ch.you.root.position.x + 0.8 * k, 2.6 - 4.2 * k * k, ch.you.root.position.z); ch.you.sync(1); }
			hold(ch.ren, 'head', 'hat2', mkHat(true), true, [0, 0.12, 0], [0, 0, 0], 1.0); hold(ch.you, 'head', 'hat', mkHat(false), true, [0, 0.12, 0], [0, 0, 0], 1.0); },
		shots: [
			A(480.3, [8.0, 3.4, -4.0], [15.5, 3.4, -8.6], 36),
			H(482.3, 'cu', 'you', {side: -20, d: 2.0}),
			H(483.6, 'two', 'you', {b: 'ren', d: 5.2, side: -1}),
			H(485.5, 'cu', 'ren', {side: -25, d: 2.1}),
			H(489.3, 'cu', 'ren', {side: 10, d: 1.9}),
			A(490.0, [11.0, 2.6, -6.0], [15.5, 2.8, -8.6], 40),
			A(490.8, [18.0, 4.0, -4.0], [15.8, 1.0, -8.2], 46)],
		txt: [{a: 482.3, b: 483.5, s: 'BEEP BEEP', x: 1450, y: 230, size: 150, rot: 0.06}]},
];
void hat; void V;
