// 611.6–760.3 с: деревянный соперник, коза, день 900, корень, траншея, шапка с ушами, поле складывается, чёрная линия.
import type {Scene, ShotSpec} from './dsl';
import {PI} from './common';
import {place, hold, mkWoodMan, mkBarn, mkDebris, mkGoat, mkRoot, mkPoo, mkGrassBit, mkHat} from './props';
import {V} from '../engine/core';

const H = (a: number, k: any, who: string, o: any = {}): ShotSpec => ({a, c: {k, who, ...o}});
const A = (a: number, p: number[], l: number[], fov = 36, o: any = {}): ShotSpec => ({a, c: {k: 'at', p, l, fov, ...o}});
const L0 = 'overcast_soft_key';
const hatY = (ch: any, ears = false, on = true) => hold(ch.you, 'head', 'hat' + (ears ? 'E' : ''), mkHat(ears), on, [0, 0.12, 0], [0, 0, 0], 1.0);
const hatR = (ch: any) => hold(ch.ren, 'head', 'hat2', mkHat(true), true, [0, 0.12, 0], [0, 0, 0], 1.0);

export const story6: Scene[] = [
	// ---------- 611.6 день 800: деревянный соперник ----------
	{a: 611.6, b: 624.8, loc: 'yard', light: L0, focus: [3, 1, 0],
		tr: {
			you: [[611.6, -3.0, 2.0, 'ren', 'idle', 'determined'], [612.9, -3.0, 2.0, 0.6, 'idle', 'determined'], [615.5, 1.0, 1.0, 'ren', 'idle', 'grin'], [618.8, 1.0, 1.0, 'ren', 'idle', 'happy']],
			ren: [[611.6, 2.0, 1.0, 'you', 'idle', 'calm'], [615.5, 3.0, 0.2, PI / 2, 'idle', {eye: 'wide', brow: 0.7}], [616.6, 5.5, 0.2, PI / 2, 'Death01', 'shocked', {once: true}], [620.9, 5.5, 0.2, PI / 2, 'Death01', 'shocked', {once: true}]],
		},
		extra: ({st, L, T, ch}) => { hatY(ch); place(st, 'wood', mkWoodMan, L.w(3.6, 0, 0.2), -PI / 2, 1.0, [0, 0, 0]);
			const wob = T > 615.4 && T < 617 ? Math.sin((T - 615.4) * 30) * 0.08 : 0; (st as any).__props.wood.rotation.z = wob;
			if (T < 616.4) place(st, 'barn', mkBarn, L.w(9.0, 0, -0.6), 0, 1); else place(st, 'debris', mkDebris, L.w(9.0, 0, -0.6), 0, 1);
			if (T >= 615.5 && T < 616.6) { const k = (T - 615.5) / 1.1; ch.ren.root.position.set(L.o.x + 3.0 + 3 * k, 0.6 + 1.2 * Math.sin(k * PI), 0.2); ch.ren.sync(1); } hatR(ch); },
		shots: [
			H(611.6, 'two', 'you', {b: 'ren', d: 5.0, side: 1}),
			A(612.9, [-1.0, 1.5, 4.5], [3.6, 1.0, 0.2], 36),
			A(614.0, [1.5, 1.2, 4.0], [3.6, 1.2, 0.2], 32),
			A(615.5, [4.5, 1.6, 4.5], [5.0, 1.2, 0.0], 40),
			A(616.6, [11.0, 1.4, 5.0], [8.5, 1.3, -0.6], 38),
			H(618.8, 'cu', 'you', {side: 25, d: 2.1}),
			H(620.9, 'mcu', 'you', {side: -30, d: 2.8}),
			A(622.4, [8.0, 1.0, 4.0], [9.0, 0.6, -0.6], 38)],
		txt: [{a: 611.7, b: 615.4, s: 'DAY 800', x: 1500, y: 220, size: 170}, {a: 618.9, b: 624.6, s: 'TO BE CHAMPION: BE ALIVE', x: 960, y: 190, size: 100, rot: -0.03}]},
	// ---------- 624.8 день 850: коза ----------
	{a: 624.8, b: 635.6, loc: 'yard', light: L0, focus: [1, 1, 0],
		tr: {
			you: [[624.8, -1.0, 1.0, 'ren', 'idle', 'determined'], [626.7, -1.0, 1.0, 1.2, 'Punch_Jab', 'angry'], [629.8, -1.5, 2.0, 1.2, 'idle', 'happy']],
			ref: [[631.0, 2.6, -0.4, -1.4, 'idle', {eye: 'dot', brow: 0.3}], [633.0, 2.6, -0.4, -1.4, 'idle', 'shocked']],
			ren: [[624.8, 3.5, 2.5, 'you', 'idle', 'calm']],
		},
		extra: ({st, L, T, ch}) => { hatY(ch); hatR(ch); const gx = T < 630.5 ? 1.0 : 2.0 + Math.min(1, (T - 630.5) / 1.5) * 0.2; const gy = T > 631.5 ? Math.abs(Math.sin((T - 631.5) * 9)) * 0.06 : 0;
			place(st, 'goat', mkGoat, L.w(gx, gy, 0.4), T < 630.5 ? 1.3 : PI / 2 + 0.3, 1.0, [T > 626 && T < 630 ? -0.25 : 0, 0, 0]); },
		shots: [
			H(624.8, 'two', 'you', {b: 'ren', d: 6.0, side: 1}),
			A(626.0, [0.4, 1.2, 4.0], [1.0, 0.8, 0.4], 36),
			A(627.6, [3.5, 1.0, 3.2], [1.0, 0.9, 0.4], 32),
			H(629.8, 'mcu', 'you', {side: 40, d: 3.2}),
			A(631.0, [5.0, 1.3, 3.0], [2.2, 1.0, -0.2], 36),
			A(633.0, [3.4, 1.2, 2.0], [2.3, 1.2, -0.3], 26)],
		txt: [{a: 624.9, b: 629.7, s: 'DAY 850', x: 1500, y: 220, size: 170}, {a: 629.9, b: 633.0, s: 'THE MATCH!', x: 520, y: 240, size: 140, rot: -0.05}, {a: 633.1, b: 635.5, s: 'NOM NOM NOM', x: 960, y: 880, size: 130, rot: 0.04}]},
	// ---------- 635.6 день 900 ----------
	{a: 635.6, b: 649.8, loc: 'yard', light: L0, focus: [0, 1, -6],
		tr: {
			you: [[635.6, 0.0, 1.0, 'ren', 'Punch_Cross', 'angry'], [638.7, 0.0, 1.0, 0.0, 'Sword_Attack', 'angry'], [640.7, 0.0, 1.0, 0.0, 'Roll', 'strain'], [643.2, 0.0, 1.0, 0.0, 'Death01', 'jawdrop', {once: true}], [646.4, 0.0, -7.8, PI, 'idle', 'worried', {cut: true}], [647.3, 0.0, -7.8, PI, 'Punch_Cross', 'angry']],
			ren: [[635.6, 2.0, 1.0, 'you', 'idle', 'smug'], [643.2, 2.0, 1.0, 'you', 'idle', 'calm'], [646.4, 2.5, -7.0, 'you', 'idle', 'calm']],
		},
		extra: ({ch}) => { hatY(ch); hatR(ch); },
		shots: [
			H(635.6, 'full', 'you', {side: 70, d: 5.0}),
			H(637.0, 'cu', 'you', {side: 25, d: 2.2}),
			H(638.7, 'full', 'you', {side: -70, d: 4.6}),
			H(640.7, 'low', 'you', {side: 40, d: 3.4}),
			H(643.2, 'full', 'ren', {side: 60, d: 6.0}),
			A(646.4, [3.0, 1.6, -4.0], [0, 1.4, -9], 34),
			H(647.3, 'mcu', 'you', {side: 140, d: 3.0}),
			A(648.6, [0.8, 1.9, -5.5], [0, 1.75, -9], 26)],
		txt: [{a: 635.7, b: 638.6, s: 'DAY 900', x: 1500, y: 220, size: 170}, {a: 638.7, b: 643.1, s: '6 MARTIAL ARTS', x: 960, y: 190, size: 110, rot: -0.03}, {a: 643.2, b: 646.3, s: 'DIED: 416', x: 480, y: 240, size: 150, rot: -0.05}]},
	// ---------- 649.8 удар по табличке, корень ----------
	{a: 649.8, b: 666.1, loc: 'yard', light: L0, focus: [0, 1, -8],
		tr: {
			you: [[649.8, 0.0, -7.8, PI, 'Punch_Cross', 'angry'], [650.9, 0.0, -7.8, PI, 'idle', 'shocked'], [656.8, 1.0, -6.6, PI, 'idle', 'jawdrop'], [660.0, 1.0, -6.6, PI, 'idle', {eye: 'wide', brow: 0.8, mouth: 'o'}]],
			ren: [[649.8, 2.0, -7.0, 'you', 'idle', 'calm'], [656.8, -1.4, -6.2, PI, 'idle', {eye: 'wide', brow: 0.8, mouth: 'o'}]],
		},
		extra: ({st, L, T, ch}) => { hatY(ch); hatR(ch); const sg = L.parts.sign as any; if (T > 650.9 && T < 663) { sg.position.y = Math.min(0.18, (T - 650.9) * 0.5) * (T < 661.2 ? 1 : Math.max(0, 1 - (T - 661.2) / 1.5)); sg.rotation.z = 0.05 * Math.sin(T * 9) * (T < 654.7 ? 1 : 0); } else { sg.position.y = 0; sg.rotation.z = 0; }
			if (T > 656.8 && T < 664.6) { const k = Math.min(1, (T - 656.8) / 2.4); const bend = T < 661.2 ? 0 : Math.min(1, (T - 661.2) / 1.5); place(st, 'root', mkRoot, L.w(0.0, -1.2 + 1.5 * k * (1 - bend * 0.7), -8.8), 0, 1, [0.3 * Math.sin(T * 3) * (1 - bend), 0, 0.2 * bend]); } if (T < 656.8) { (st as any).__props?.root && ((st as any).__props.root.visible = false); } },
		shots: [
			H(649.8, 'low', 'you', {side: 160, d: 3.2}),
			A(650.9, [2.0, 1.0, -5.5], [0, 1.0, -9], 30),
			A(652.5, [1.2, 2.2, -6.2], [0, 0.8, -9], 24),
			A(654.7, [-0.5, 1.8, -5.0], [0, 1.5, -9], 24),
			H(656.8, 'full', 'you', {side: 30, d: 5.0}),
			A(657.8, [1.4, 0.6, -6.8], [0, 0.3, -8.9], 30),
			A(660.0, [0.6, 0.5, -7.0], [0, 0.5, -8.9], 24),
			A(661.2, [-0.6, 0.6, -7.2], [0, 0.35, -9], 24),
			H(663.0, 'cu', 'you', {side: 20, d: 2.1})],
		txt: [{a: 654.7, b: 656.7, s: 'AAAAHH!', x: 960, y: 240, size: 190, rot: -0.04}]},
	// ---------- 666.1 как много здесь живого ----------
	{a: 666.1, b: 677.0, loc: 'yard', light: L0, focus: [0, 1, -3],
		tr: {
			you: [[666.1, -1.0, -4.0, 'ren', 'talk', 'worried'], [668.5, -1.0, -4.0, 'ren', 'idle', 'worried']],
			ren: [[666.1, 1.0, -4.0, 'you', 'idle', 'calm'], [668.5, 1.0, -4.0, 'you', 'Crouch_Idle_Loop', 'calm'], [669.5, 1.0, -4.0, 'you', 'idle', 'smug'], [674.3, 1.0, -4.0, 'you', 'idle', 'smug']],
		},
		extra: ({ch, T}) => { hatY(ch); hatR(ch); hold(ch.ren, 'R', 'grass', mkGrassBit, T > 669.2 && T < 675, [0, 0.05, 0.05], [0, 0, 0], 1.6); },
		shots: [
			H(666.1, 'two', 'you', {b: 'ren', d: 4.8, side: 1}),
			H(667.5, 'cu', 'you', {side: 25, d: 2.1}),
			A(668.6, [2.0, 0.5, -2.2], [1.0, 0.2, -4.0], 30),
			H(669.6, 'mcu', 'ren', {side: 25, d: 2.8}),
			A(670.6, [0, 14, 4], [0, 0, -45], 60),
			H(672.4, 'cu', 'ren', {side: -20, d: 2.0}),
			H(674.3, 'cu', 'you', {side: 20, d: 2.0})],
		txt: [{a: 670.6, b: 674.0, s: 'EVERY BLADE TURNS', x: 960, y: 190, size: 120, rot: -0.03}]},
	// ---------- 677.0 день 930: траншея, комок ----------
	{a: 677.0, b: 690.8, loc: 'yard', light: L0, focus: [0, 0, 0],
		tr: {
			you: [[677.0, 3.6, 1.0, PI / 2, 'Interact', 'strain'], [683.0, 3.6, -1.0, PI / 2, 'Interact', 'determined']],
			ren: [[677.0, -3.6, -1.0, -PI / 2, 'Interact', 'calm']],
		},
		extra: ({ch}) => { hatY(ch); hatR(ch); },
		shots: [
			A(677.0, [6.5, 2.0, 5.5], [0, 0, 0], 40),
			H(678.4, 'mcu', 'you', {side: -50, d: 3.4}),
			A(679.9, [0.2, 1.8, 3.4], [0, -1.0, 0], 38),
			A(682.0, [0.5, 3.2, 2.4], [0, -1.8, -0.2], 40),
			A(684.5, [3.8, 1.2, 2.6], [0.2, -1.2, 0], 36),
			A(685.6, [0.2, 0.8, 3.4], [0.2, -1.4, 0], 26),
			H(687.3, 'cu', 'you', {side: 20, d: 2.1}),
			A(688.8, [0, 8.0, 5.0], [0, -1.0, 0], 44)],
		txt: [{a: 677.1, b: 679.8, s: 'DAY 930', x: 1500, y: 220, size: 170}, {a: 685.6, b: 687.2, s: 'YOUR 3RD OPPONENT', x: 960, y: 190, size: 110, rot: -0.03}, {a: 688.8, b: 690.7, s: 'PISS IT OFF', x: 960, y: 900, size: 130, rot: 0.03}]},
	// ---------- 690.8 день 999: уши на шапке ----------
	{a: 690.8, b: 702.3, loc: 'yard', light: L0, focus: [0, 1, 0],
		tr: {
			ren: [[690.8, 1.0, 0.8, 'you', 'Crouch_Idle_Loop', 'happy'], [696.4, 1.0, 0.8, 'you', 'talk', 'worried'], [700.8, 1.0, 0.8, 'you', 'idle', 'smug']],
			you: [[690.8, -1.0, 0.8, 'ren', 'idle', 'happy'], [696.4, -1.0, 0.8, 'ren', 'idle', 'calm'], [699.1, -1.0, 0.8, 'ren', 'talk', 'grin'], [700.8, -1.0, 0.8, 'ren', 'idle', 'grin']],
		},
		extra: ({ch, T}) => { hatY(ch, T > 695.1); hold(ch.ren, 'R', 'hatw', mkHat(true), T < 695.1, [0, 0.1, 0.05], [0, 0, 0], 1.0); hatR(ch); },
		shots: [
			H(690.8, 'two', 'you', {b: 'ren', d: 4.8, side: 1}),
			A(692.7, [1.2, 1.1, 2.4], [1.0, 0.7, 0.8], 26),
			H(695.1, 'mcu', 'you', {side: 25, d: 2.8}),
			H(696.4, 'cu', 'ren', {side: -25, d: 2.1}),
			H(697.8, 'cu', 'you', {side: 25, d: 2.0}),
			H(699.1, 'cu', 'you', {side: -25, d: 2.0}),
			H(700.8, 'cu', 'ren', {side: 20, d: 2.0})],
		txt: [{a: 690.9, b: 693.0, s: 'DAY 999', x: 1500, y: 220, size: 170}, {a: 697.9, b: 699.0, s: 'WHERE DO I LIVE?', x: 960, y: 190, size: 110}, {a: 699.2, b: 700.7, s: 'UNDER MY BED', x: 960, y: 880, size: 110, rot: 0.03}]},
	// ---------- 702.3 день 1000: вытащить табличку ----------
	{a: 702.3, b: 714.8, loc: 'yard', light: L0, focus: [0, 1, -7],
		tr: {
			you: [[702.3, 0.0, -7.6, PI, 'idle', 'determined'], [705.4, 0.0, -7.6, PI, 'Interact', 'strain'], [709.6, 0.0, -7.6, PI, 'idle', {eye: 'dot', mouth: 'flat', brow: 0.3}], [710.9, 0.0, -7.6, PI, 'idle', {eye: 'dot', brow: 0.3, mouth: 'flat'}]],
			ren: [[702.3, 1.6, -7.2, 'you', 'idle', 'calm'], [706.8, 1.6, -7.2, 'you', 'Interact', 'determined'], [709.6, 1.6, -7.2, 'you', 'talk', 'worried']],
		},
		extra: ({L, T, ch}) => { hatY(ch, true); hatR(ch); const sg = L.parts.sign as any; sg.position.y = T > 705.4 && T < 706.8 ? (T - 705.4) / 1.4 * 1.8 : T >= 706.8 && T < 708.0 ? 1.8 * (1 - (T - 706.8) / 1.2) : 0; },
		shots: [
			H(702.3, 'two', 'you', {b: 'ren', d: 5.0, side: 1}),
			A(703.5, [1.4, 1.2, -5.0], [0, 1.4, -9], 36),
			A(705.4, [-1.5, 1.6, -5.6], [0, 1.9, -9], 38),
			A(706.8, [2.8, 1.6, -5.2], [1.4, 1.2, -9], 36),
			A(708.7, [0.8, 1.6, -5.2], [0, 1.2, -9], 34),
			H(709.6, 'cu', 'ren', {side: 20, d: 2.1}),
			A(710.9, [0.6, 1.8, -6.6], [0, 1.78, -9], 20),
			A(712.8, [0.2, 1.78, -8.2], [0, 1.78, -9], 14)],
		txt: [{a: 702.4, b: 705.3, s: 'DAY 1,000', x: 1500, y: 220, size: 160}, {a: 703.5, b: 705.3, s: '0:30', x: 480, y: 240, size: 170, rot: -0.05}, {a: 708.8, b: 710.8, s: 'NOTHING.', x: 960, y: 200, size: 170}]},
	// ---------- 714.8 шаг на землю, навоз ----------
	{a: 714.8, b: 726.1, loc: 'yard', light: L0, focus: [0, 1, 0],
		tr: {
			you: [[714.8, 0.0, -2.2, PI, 'idle', 'determined'], [716.7, 0.0, -1.5, 'ren', 'idle', 'determined'], [716.9, 0.0, 0.0, 'ren', 'idle', 'determined'], [726.1, 0.0, 0.0, 'ren', 'idle', 'worried']],
			ren: [[714.8, 0.0, 1.5, 'you', 'idle', 'calm'], [716.9, 1.0, 1.4, 'you', 'idle', 'calm'], [718.4, 1.0, 1.4, 'you', 'idle', 'calm'], [720.6, 1.0, 1.4, 'you', 'idle', 'smug', {pre: (c: any) => { c.leg('R', V(0.0, -0.4, 0.9), V(0.0, -0.9, 0.2)); }}], [723.2, 1.0, 1.4, 'you', 'idle', 'smug']],
		},
		extra: ({st, L, T, ch}) => { hatY(ch, true); hatR(ch); if (T > 723.2) place(st, 'poo', mkPoo, L.w(1.9, 0.04, 2.2), 0, 1.6); },
		shots: [
			A(714.8, [1.2, 1.4, 3.0], [0, 1.0, -1.6], 34),
			H(716.7, 'full', 'you', {side: 40, d: 5.0}),
			H(718.4, 'cu', 'ren', {side: 20, d: 2.1}),
			H(720.6, 'full', 'ren', {side: 60, d: 4.4}),
			A(722.0, [2.4, 0.5, 3.2], [1.4, 0.3, 1.6], 32),
			A(723.2, [3.0, 0.5, 3.5], [1.9, 0.1, 2.2], 22),
			H(724.6, 'cu', 'you', {side: 25, d: 2.0})],
		txt: [{a: 716.8, b: 718.3, s: 'STEP.', x: 1500, y: 230, size: 150}, {a: 723.3, b: 726.0, s: 'OOPS.', x: 960, y: 200, size: 170, rot: 0.04}]},
	// ---------- 726.1 поле складывается, Рен отдаётся ----------
	{a: 726.1, b: 743.2, loc: 'yard', light: L0, focus: [0, 1, 0],
		tr: {
			you: [[726.1, 0.0, 0.0, 'ren', 'idle', 'shocked'], [735.0, 0.0, 0.0, 'ren', 'idle', 'shocked'], [740.7, 0.0, 0.0, 0.5, 'idle', 'scared']],
			ren: [[726.1, 1.0, 1.4, 'you', 'idle', 'shocked'], [728.7, 1.0, 1.0, 'you', 'idle', 'calm'], [733.1, 1.0, 1.0, 'you', 'idle', 'smug'], [735.0, 1.0, 1.0, 'you', 'idle', 'shocked']],
		},
		extra: ({ch, T}) => { hatY(ch, true); hatR(ch); if (T > 735.0 && T < 739.3) { const k = (T - 735.0) / 1.0; ch.ren.root.position.y = Math.min(1, k) * 1.0 + (T > 736.4 ? -Math.min(1, (T - 736.4) / 0.35) * 1.0 : 0); ch.ren.sync(1); }
			if (T >= 737.3) { ch.ren.play('Death01', T - 737.3); ch.ren.sync(1); } if (T >= 739.3) { ch.ren.root.visible = false; ch.ren.head.visible = false; } },
		shots: [
			A(726.1, [4.0, 1.6, 6.0], [0, 1.0, 0], 42),
			A(727.4, [6.0, 3.0, 2.0], [0, 0.5, -4], 54),
			H(728.7, 'mcu', 'ren', {side: 30, d: 3.0}),
			H(731.5, 'cu', 'ren', {side: -25, d: 2.1}),
			H(733.1, 'full', 'ren', {side: 50, d: 5.0}),
			A(735.0, [4.0, 1.0, 4.0], [0.8, 0.8, 0.8], 40),
			A(737.3, [-2.0, 0.8, 3.2], [0.5, 0.2, 0.5], 40),
			A(739.3, [0, 3.2, 3.2], [0, 0.2, 0], 44),
			H(740.7, 'cu', 'you', {side: 20, d: 2.0}),
			A(742.1, [-1.0, 0.5, 2.2], [0.2, 0.0, 0.2], 36)],
		txt: [{a: 728.7, b: 733.0, s: '600 YEARS UNBEATEN', x: 960, y: 190, size: 110, rot: -0.03}, {a: 733.2, b: 735.0, s: 'TODAY: HE LETS IT WIN', x: 960, y: 190, size: 100, rot: 0.03}, {a: 735.1, b: 739.0, s: '100 ROOTS', x: 1450, y: 240, size: 150, rot: 0.05}]},
	// ---------- 743.2 чёрная линия ----------
	{a: 743.2, b: 753.9, loc: 'yard', light: L0, focus: [0, 1, 0],
		tr: {you: [[743.2, 0.0, 0.0, 0.5, 'idle', {eye: 'wide', brow: 0.7}], [751.2, 0.0, 0.0, 0.5, 'idle', {eye: 'wide', brow: 0.7}]]},
		extra: ({ch}) => { hatY(ch, true); },
		shots: [
			A(743.2, [1.0, 0.8, 3.0], [0, 0.0, 0.5], 34),
			A(744.8, [-4.0, 1.0, 1.0], [20, 0.5, -3], 40),
			A(746.4, [8.0, 3.0, 6.0], [60, 1.0, -8], 44),
			A(748.9, [30.0, 12.0, 12.0], [120, 2.0, -3], 50),
			A(751.2, [0.0, 160.0, 30.0], [70, 0.0, -3], 46)],
		txt: [{a: 751.3, b: 753.8, s: '1', x: 960, y: 520, size: 520}]},
	// ---------- 753.9 Рен открывает глаза, солнца гаснут ----------
	{a: 753.9, b: 760.3, loc: 'yard', light: 'overcast_close', focus: [0, 1, 0],
		tr: {
			you: [[753.9, -0.4, 0.4, 'ren', 'Crouch_Idle_Loop', {eye: 'wide', brow: 0.6}], [760.3, -0.4, 0.4, 'ren', 'Crouch_Idle_Loop', 'determined']],
			ren: [[753.9, 0.8, 0.5, 'you', 'Death01', {eye: 'closed'}, {once: true}], [755.0, 0.8, 0.5, 'you', 'Death01', {eye: 'dot', brow: 0.3}, {once: true}], [755.9, 0.8, 0.5, 'you', 'Death01', 'worried', {once: true}]],
		},
		extra: ({ch}) => { hatY(ch, true); hatR(ch); },
		shots: [
			A(753.9, [0.4, 1.4, 2.2], [0.8, 0.3, 0.5], 34),
			H(755.9, 'cu', 'ren', {side: 20, d: 2.0}),
			A(756.8, [0.0, 1.0, 6.0], [-60, 20, -400], 56),
			H(758.0, 'cu', 'you', {side: 20, d: 2.0}),
			A(759.4, [0.5, 1.0, 2.0], [0.2, 0.4, 0.4], 28)],
		txt: [{a: 755.9, b: 756.8, s: 'DID WE DO IT?', x: 960, y: 200, size: 120, rot: -0.03}]},
];
void V;
