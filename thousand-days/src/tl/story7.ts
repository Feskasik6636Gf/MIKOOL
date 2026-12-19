// 690–800 с: встреча поезда, экспресс, замёрзшая река, избушка, пробуждение на дороге, дом
import type {Scene} from './dsl';
import {PI} from './common';
import {place, hold, link, mkMetro, mkChalkboard, mkShears, mkCup, mkBrassGlass, mkAmbulance, mkBread as mkBread0, mkBag, mkSock, mkCoffeeSpill} from './props';
import {H, A, clamp01, ease, STN, NIGHT, DEAD, HOMEN} from './sh';

const STEP_Y = (x: number) => 0.4 * (x - 10.25) + 0.2;
const stair = (id: string, x: number, t0: number, face: any = 'happy') => [[t0, x, 11.5, PI, 'Idle_Loop', face, {y: STEP_Y(x), cut: true}]];
const PEOPLE: [string, number][] = [['c1', 12.0], ['c2', 13.2], ['c3', 14.4], ['c4', 15.6], ['c5', 16.8], ['sb1', 18.0], ['sb2', 19.0], ['c6', 20.0], ['c7', 21.0], ['c8', 11.0], ['cleaner', 17.4], ['boy', 15.0]];

export const story7: Scene[] = [
	// ---------- 690.5 следующий поезд ----------
	{a: 690.5, b: 737.8, loc: 'station', light: 'overcast_close', lightO: STN, focus: [0, 1.5, 0],
		tr: {
			death: [[690.5, -22.0, -2.0, PI / 2, 'Walk_Loop', {eye: 'dot', brow: 0.2, mouth: 'smile_open'}, {cut: true}], [698.0, -8.0, -2.0, PI / 2, 'Walk_Loop', {eye: 'dot', brow: 0.3}], [699.6, -6.2, -2.0, PI / 2, 'Idle_Loop', {eye: 'dot', brow: 0.3}], [714.0, -6.2, -2.0, 'you', 'talk', {eye: 'dot', brow: 0.3}], [720.0, -6.2, -2.0, 'pip', 'Idle_Loop', {eye: 'wide', brow: 0.6}], [722.0, -6.2, -2.0, 'you', 'talk', {eye: 'worried'}], [727.2, -6.2, -2.0, 'you', 'talk', {eye: 'dot', brow: 0.4}], [731.6, -6.2, -2.0, 'you', 'Idle_Loop', {eye: 'wide', brow: 0.9, mouth: 'o'}], [733.0, -6.2, -2.0, 'you', 'talk', {eye: 'happy', brow: 0.5, mouth: 'smile_open'}]],
			you: [[690.5, -23.0, -0.4, PI / 2, 'Walk_Loop', 'calm', {cut: true}], [698.0, -9.0, -0.4, PI / 2, 'Walk_Loop', 'calm'], [699.6, -7.6, -0.4, PI / 2, 'Idle_Loop', 'calm'], [716.0, -7.6, -0.4, 'death', 'talk', 'calm'], [723.0, -7.6, -0.4, 'death', 'talk', 'happy'], [731.6, -7.6, -0.4, 'death', 'Idle_Loop', 'shocked'], [735.0, -7.6, -0.4, 'death', 'Idle_Loop', 'happy']],
			you2: [[723.6, -9.4, 0.8, 'death', 'Idle_Loop', 'happy', {cut: true}]], youC: [[723.8, -9.6, -1.8, 'death', 'Idle_Loop', 'happy', {cut: true}]],
			bride: [[690.5, -1.6, -5.4, PI, 'Idle_Loop', {eye: 'happy', brow: 0.3, mouth: 'smile_open'}, {cut: true}]],
			grandpa: [[690.5, 0.2, -5.4, PI, 'Idle_Loop', {eye: 'happy', brow: 0.3}, {cut: true}]],
			pip: [[690.5, 2.0, -5.0, PI, 'Idle_Loop', {eye: 'dot', mouth: 'smile_open'}, {cut: true}]],
			...Object.fromEntries(PEOPLE.map(([id, x]) => [id, stair(id, x, 690.5)])),
		},
		scale: {death: 1.16, pip: 0.5},
		extra: ({st, ch, T}) => {
			hold(ch.pip, 'L', 'board', mkChalkboard, true, [0, 0, 0.05], [0, 0, 0], 1.0); hold(ch.pip, 'R', 'sockR', mkSock, true, [0, -0.02, 0.0], [0, 0, 0], 1.0);
			hold(ch.bride, 'R', 'shearsB', mkShears, true, [0, -0.1, 0.0], [1.5, 0, 0], 1.0);
			hold(ch.death, 'L', 'cupD', mkCup, T >= 718, [0, 0, 0.04], [0, 0, ease((T - 731.6) / 0.3) * 1.2], 1.3);
			hold(ch.you, 'L', 'hgY', mkBrassGlass(true), T < 737.0, [0.0, 0.0, 0.1], [0, 0, 0], 1.4);
			hold(ch.death, 'R', 'hgD', mkBrassGlass(true), T >= 737.0, [0.0, 0.0, 0.1], [0, 0, 0], 1.4);
			const mx = T < 693.6 ? -90 : T < 697.2 ? -90 + 90 * ease((T - 693.6) / 3.6) : 0;
			if (T >= 693.6 && T < 729.0) place(st, 'metro', mkMetro(4), [3000 + mx, 0.0, -11.0], 0, 1.0);
			if (T >= 729.0 && T < 733) place(st, 'express', mkMetro(4), [3000 - 100 + 200 * ((T - 729.0) / 2.8), 0.0, -14.8], 0, 1.0);
			if (T >= 731.6 && T < 733.4) for (let i = 0; i < 5; i++) { const u = T - 731.6; const hp = ch.death.root.position; place(st, 'spl' + i, mkCoffeeSpill, [hp.x + 0.3 + i * 0.07, hp.y + 1.5 - 4.0 * u * u + i * 0.03, hp.z - 0.2 + (i % 2) * 0.1], 0, 1.0); }
		},
		shots: [
			A(690.5, [-12, 1.5, -6.6], [-22, 1.3, -1.2], 40),
			A(692.4, [-8, 1.6, -3.0], [-14, 1.6, -9.6], 40),
			A(695.0, [-14, 1.2, -4.6], [-2, 1.6, -10.2], 40),
			H(698.0, 'mcu', 'bride', {side: 20, d: 3.6}),
			H(700.6, 'cu', 'bride', {side: -20, d: 1.9}),
			A(701.6, [-1.4, 0.8, -3.6], [-1.6, 1.0, -5.5], 26),
			H(703.0, 'mcu', 'grandpa', {side: 25, d: 3.4}),
			A(705.4, [8, 3.2, -3.0], [16, 3.0, 11.0], 46),
			A(707.8, [16, 1.4, 4.6], [16, 2.6, 11.5], 40),
			A(709.6, [-2, 1.8, -2.0], [16, 3.0, 11.5], 44),
			H(711.2, 'cu', 'pip', {side: 20, d: 1.5}),
			H(713.6, 'two', 'death', {b: 'you', d: 5.0, side: 1}),
			A(716.4, [1.4, 1.2, -3.6], [2.0, 1.0, -5.0], 24),
			H(718.0, 'cu', 'death', {side: 20, d: 2.0}),
			H(720.2, 'cu', 'death', {side: -25, d: 1.9}),
			H(721.8, 'cu', 'you', {side: 25, d: 1.9}),
			A(723.2, [-6, 1.6, 4.4], [-8.6, 1.2, -0.6], 40),
			H(725.4, 'mcu', 'you2', {side: 30, d: 3.4}),
			H(727.2, 'cu', 'death', {side: -20, d: 1.9}),
			A(729.0, [-14, 1.5, -2.8], [-4, 1.4, -13.5], 40),
			H(731.0, 'cu', 'death', {side: 20, d: 1.9}),
			A(731.6, [-4.6, 1.8, -3.4], [-6.0, 1.3, -2.0], 28),
			H(733.4, 'two', 'death', {b: 'you', d: 4.4, side: -1}),
			A(735.2, [-8.4, 1.4, -0.6], [-7.0, 1.3, -1.6], 28),
			H(736.4, 'two', 'you', {b: 'death', d: 3.6, side: 1})],
		txt: [{a: 698.4, b: 700.8, s: 'SHEARS IN HER BELT', x: 960, y: 190, size: 100, rot: -0.03}, {a: 711.2, b: 714.0, s: 'SCHEDULE', x: 1400, y: 240, size: 140, rot: 0.04}, {a: 716.2, b: 721.2, s: 'ARTHUR  -  OFF: 800 YEARS', x: 960, y: 190, size: 100, rot: -0.03}, {a: 723.6, b: 727.0, s: 'x 3', x: 1440, y: 280, size: 240, rot: 0.05}, {a: 733.0, b: 735.4, s: 'SPLASH!', x: 520, y: 250, size: 170, rot: -0.05}]},
	// ---------- 737.8 замёрзшая река: человек откашливается ----------
	{a: 737.8, b: 746.0, loc: 'lake', light: 'overcast_back', lightO: {key: '#9ab4d8', k: 2.2, amb: '#5a6a8a', ambG: '#3a4a64', expo: 1.4, hazeColor: '#6a7a96', haze: 0.4}, focus: [0, 0, 8],
		tr: {
			arthur: [[737.8, 1.9, 1.4, PI / 2, 'Death01', {eye: 'closed', mouth: 'o'}, {once: true, y: 0.03, cut: true}], [740.4, 1.9, 1.4, PI / 2, 'Hit_Chest', {eye: 'strain', mouth: 'gritted'}, {once: true, y: 0.03}]],
			c1: [[737.8, 1.0, 2.8, PI, 'Crouch_Idle_Loop', 'worried', {cut: true}]], c2: [[737.8, 3.0, 2.8, PI, 'Crouch_Idle_Loop', 'worried', {cut: true}]], c3: [[737.8, 0.8, 0.0, 0.0, 'Crouch_Idle_Loop', 'worried', {cut: true}]], c4: [[737.8, 3.0, 0.0, 0.0, 'Crouch_Idle_Loop', 'worried', {cut: true}]],
			c5: [[737.8, 4.4, 1.4, -PI / 2, 'Idle_Loop', 'happy', {cut: true}]], c6: [[737.8, -0.4, 1.4, PI / 2, 'Idle_Loop', 'happy', {cut: true}]],
			c7: [[737.8, -6.2, 36.6, 0.0, 'Idle_Torch_Loop', {eye: 'dot', brow: 0.4}, {cut: true}]],
		},
		shots: [A(737.8, [-3, 1.6, -3.0], [1.9, 0.2, 1.4], 38), H(739.6, 'cu', 'arthur', {side: 25, d: 1.9}), A(741.6, [8, 1.8, -2.0], [1.8, 0.8, 1.4], 40), A(743.6, [-12, 1.8, 30.0], [-6.2, 0.8, 38.0], 40), H(745.0, 'cu', 'c7', {side: 25, d: 2.0})],
		txt: [{a: 738.4, b: 741.2, s: 'COUGH!', x: 1440, y: 250, size: 180, rot: 0.05}, {a: 741.6, b: 743.8, s: '6 + 1', x: 520, y: 250, size: 170, rot: -0.05}]},
	// ---------- 746 избушка: хлеб ----------
	{a: 746.0, b: 750.0, loc: 'cottage', light: 'overcast_close', lightO: HOMEN, focus: [-1, 1, 0], box: [-3.4, 3.4, -3.0, 3.0, 0.5, 2.5],
		tr: {c3: [[746.0, -1.5, 0.2, -PI / 2, 'Idle_Loop', {eye: 'happy', brow: 0.3}, {cut: true}], [746.8, -1.5, 0.2, -PI / 2, 'Chest_Open', {eye: 'happy', brow: 0.3}, {once: true}], [748.4, -1.5, 0.2, -PI / 2, 'Idle_Loop', {eye: 'happy', brow: 0.4, mouth: 'smile_open'}]]},
		extra: ({ch, T}) => { hold(ch.c3, 'R', 'bread', mkBread0, T >= 748.0, [0, 0.0, 0.05], [0, 0, 0], 1.0); },
		shots: [A(746.0, [1.4, 1.3, -2.1], [-2.2, 0.9, 0.0], 38), H(747.8, 'cu', 'c3', {side: 25, d: 1.8}), A(749.0, [0.2, 1.0, 2.0], [-2.2, 0.8, 0.0], 36)]},
	// ---------- 750 дорога: проснулся, Джун, фельдшеры ----------
	{a: 750.0, b: 775.0, loc: 'crossing', light: 'overcast_close', lightO: {...DEAD, setSat: 1.0, hazeColor: '#4a5878'}, focus: [-6, 1, 0], rain: 'fall', rainK: 1,
		tr: {
			you: [[750.0, -6.4, -1.5, PI / 2, 'Death01', {eye: 'closed'}, {once: true, y: 0.03, cut: true}], [754.0, -6.4, -1.5, PI / 2, 'Hit_Chest', {eye: 'strain', mouth: 'gritted'}, {once: true, y: 0.03}], [756.4, -6.4, -1.5, PI / 2, 'Idle_Loop', {eye: 'strain', mouth: 'gritted'}, {y: 0.03}], [763.4, -6.0, -1.3, PI, 'Sitting_Idle_Loop', {eye: 'sad', brow: 0.7, mouth: 'flat'}, {y: -0.36, cut: true}], [766.6, -6.0, -1.3, 'june', 'Sitting_Talking_Loop', 'calm', {y: -0.36}], [772.6, -6.0, -1.3, 'june', 'Sitting_Idle_Loop', {eye: 'happy', brow: 0.4, mouth: 'smile_open'}, {y: -0.36}]],
			medic1: [[750.0, -6.4, 0.1, PI, 'Push_Loop', {eye: 'dot', brow: 0.6, mouth: 'gritted'}, {cut: true}], [760.6, -6.4, 0.1, PI, 'Hit_Knockback', 'shocked', {once: true}], [762.6, -6.4, 1.6, PI, 'Idle_Loop', 'shocked']],
			medic2: [[750.0, -5.0, -2.8, 0.0, 'Crouch_Idle_Loop', {eye: 'dot', brow: 0.4, mouth: 'flat'}, {cut: true}], [760.6, -5.0, -2.8, 0.0, 'Hit_Knockback', 'shocked', {once: true}], [762.6, -4.6, -3.2, 0.0, 'Idle_Loop', 'shocked']],
			june: [[750.0, -9.8, 4.6, PI, 'Sitting_Idle_Loop', {eye: 'worried', brow: 0.9, mouth: 'wavy'}, {y: -0.3, cut: true}], [758.8, -9.8, 4.6, PI, 'Sitting_Idle_Loop', {eye: 'worried', brow: 0.9, mouth: 'wavy'}, {y: -0.3}], [759.0, -9.4, 3.8, PI, 'Sprint_Loop', 'scared', {y: 0.0, cut: true}], [760.4, -7.2, 0.2, PI, 'Sprint_Loop', 'scared', {y: 0.0}], [762.4, -7.2, 0.2, 'you', 'talk', {eye: 'worried', brow: 0.9, mouth: 'wavy'}], [766.0, -6.8, -0.4, 'you', 'talk', {eye: 'worried', brow: 0.9, mouth: 'wavy'}], [770.0, -6.8, -0.4, 'you', 'Idle_Loop', {eye: 'happy', brow: 0.5, mouth: 'smile_open'}, {pre: (c: any) => { c.hand('R', 'point'); }}]],
		},
		scale: {june: 0.66},
		extra: ({st}) => { place(st, 'amb', mkAmbulance, [1000 - 12.0, 0.0, -1.8], PI / 2, 1.0); },
		shots: [
			A(750.0, [-2.6, 2.2, -4.6], [-6.4, 0.5, -1.0], 38),
			H(752.0, 'cu', 'you', {side: 30, d: 2.0, h: 0.3}),
			A(753.8, [-4.2, 0.8, -0.6], [-6.4, 0.2, -1.5], 30),
			H(755.4, 'cu', 'you', {side: -25, d: 1.9}),
			A(757.4, [-8.6, 1.5, 5.8], [-9.8, 0.5, 4.6], 38),
			A(759.0, [-12.0, 1.3, 5.6], [-7.8, 0.5, 1.4], 44),
			H(760.8, 'mcu', 'medic1', {side: 30, d: 3.4}),
			H(762.6, 'cu', 'june', {side: 20, d: 1.8}),
			H(764.8, 'two', 'june', {b: 'you', d: 3.8, side: 1}),
			H(766.8, 'cu', 'you', {side: 25, d: 1.9}),
			H(768.6, 'cu', 'june', {side: -20, d: 1.8}),
			H(770.4, 'cu', 'june', {side: 25, d: 1.6}),
			H(772.6, 'cu', 'you', {side: 20, d: 1.9}),
			H(773.8, 'cu', 'june', {side: -20, d: 1.7})],
		txt: [{a: 752.0, b: 754.0, s: 'BREATH 1', x: 480, y: 250, size: 140, rot: -0.04}, {a: 756.4, b: 758.4, s: '2', x: 1440, y: 280, size: 220, rot: 0.04}, {a: 758.8, b: 761.2, s: '3!', x: 520, y: 270, size: 240, rot: -0.04}, {a: 772.8, b: 775.0, s: '$1', x: 1440, y: 260, size: 240, rot: 0.05}]},
	// ---------- 775 годы спустя: запасная пара, поезд под домом, Пип с хлебом ----------
	{a: 775.0, b: 800.4, loc: 'home', light: 'overcast_close', lightO: HOMEN, focus: [0, 1, 0], box: [-3.6, 3.6, -3.1, 3.1, 0.4, 2.6],
		tr: {
			you: [[775.0, -0.2, -0.2, 'june', 'Idle_Loop', 'calm', {cut: true}], [780.0, -0.2, -0.2, 'june', 'talk', 'calm'], [783.6, -0.2, -0.2, 'june', 'Idle_Loop', {eye: 'dot', brow: 0.3, mouth: 'smirk'}], [786.6, -0.2, -0.2, PI, 'Idle_Loop', {eye: 'wide', brow: 0.5}], [789.6, 0.0, 0.0, 0.0, 'Idle_Loop', {eye: 'wide', brow: 0.6, mouth: 'o'}]],
			june: [[775.0, 1.2, 0.8, 'you', 'talk', {eye: 'dot', brow: 0.4, mouth: 'smile_open'}, {cut: true}], [780.0, 1.2, 0.8, 'you', 'Idle_Loop', {eye: 'wide', brow: 0.5}], [783.4, 1.2, 0.8, 'you', 'talk', {eye: 'wide', brow: 0.4, mouth: 'smile_open'}], [786.6, 1.2, 0.8, 'you', 'Idle_Loop', {eye: 'wide', brow: 0.6, mouth: 'o'}], [789.6, 1.2, 0.8, 0.0, 'Idle_Loop', {eye: 'wide', brow: 0.8, mouth: 'o'}]],
			pip: [[789.0, 2.5, -1.0, -PI / 2, 'Idle_Loop', {eye: 'dot'}, {y: 0.5, cut: true}], [790.2, 1.2, -0.2, 0.0, 'Walk_Loop', {eye: 'dot'}, {y: 0.0}], [791.4, 1.2, -0.2, 0.0, 'Idle_Loop', {eye: 'dot', mouth: 'smile_open'}, {y: 0.0}]],
		},
		scale: {june: 0.96, pip: 0.5},
		extra: ({ch, T}) => { hold(ch.pip, 'L', 'sockL', mkSock, T >= 789, [0, -0.02, 0.0], [0, 0, 0], 1.0); hold(ch.pip, 'R', 'bag', mkBag, T >= 789, [0, 0.0, 0.05], [0, 0, 0], 1.0); hold(ch.pip, 'L', 'breadP', mkBread0, T >= 794.0, [0, 0.05, 0.1], [0, 0, 0], 1.5); },
		shots: [
			A(775.0, [-1.0, 1.6, -2.6], [0.4, 1.0, 0.4], 42),
			H(776.8, 'mcu', 'june', {side: 25, d: 3.2}),
			A(778.6, [-1.8, 0.9, -1.0], [-1.5, 0.5, -1.55], 30),
			H(780.4, 'cu', 'you', {side: 20, d: 2.0}),
			H(783.2, 'cu', 'june', {side: -20, d: 2.0}),
			H(785.0, 'cu', 'you', {side: 20, d: 1.9}),
			A(786.8, [0, 0.5, 1.6], [0, 0.6, -0.6], 40),
			A(788.6, [-1.0, 1.2, 1.8], [2.5, 0.6, -1.0], 38),
			H(790.4, 'two', 'pip', {b: 'you', d: 3.0, side: 1}),
			H(792.4, 'cu', 'pip', {side: 20, d: 1.5}),
			A(794.4, [1.4, 0.9, 0.6], [1.2, 0.6, -0.2], 26),
			H(796.2, 'cu', 'june', {side: 20, d: 1.8})],
		txt: [{a: 777.4, b: 780.0, s: 'SPARE SHOES', x: 1380, y: 240, size: 130, rot: 0.04}, {a: 780.6, b: 783.2, s: 'VOLUNTEER WORK', x: 520, y: 250, size: 110, rot: -0.04}, {a: 798.0, b: 800.4, s: 'A THOUSAND DAYS WITH DEATH', x: 960, y: 520, size: 120, rot: 0.0}]},
];
void clamp01; void link; void NIGHT;
