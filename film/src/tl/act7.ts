// АКТ 7 (300,8–407 с): эксперимент с обычными людьми, день 100 (телефоны соседей), 2%/20% и бутерброды, сон и крысы,
// ночной автобус, магазин и касса, колокольчик Банана, чемпион засыпает в автобусе, «имя отца», 365 билетов, школьная викторина, подписка.
import type {Shot} from './common';
import {driftWrap} from './drift';
import {qaWrap} from './qa';
import {tw, wAt, stand, walk, sit, orbit, dolly, close, day, chalk, chalkAt, lookAt, V, clamp, lerp, eOut, eIn, eIO, back, PI, pr, ry, put, cam, FACES, blinkAt, talk} from './kit2';
import type {Char} from './kit2';
import {useMind, mindState} from '../film/sets/mind';
import {useHome, homeState, ticketPos, H_WALL, H_DESK, H_BOWL, H_BED, H_DOOR, H_FRIDGE} from '../film/sets/home';
import {useTown, townState, T_SHOP, T_STOP} from '../film/sets/town';
import {useBus9, bus9State, BSEATS, DRIVER} from '../film/sets/bus9';
import {useInside, insideState, I_QUIZ, QUIZ_DESK, QUIZ_TEAM} from '../film/sets/inside';
import {useLab, labState, labRig, L_BODY, L_MAZE} from '../film/sets/lab';
import {show, inHand} from '../film/props2';
import {KS, KH} from './common';

const M = (x: number, y: number, z: number) => [1400 + x, y, z];
const Hm = (x: number, y: number, z: number) => [2200 + x, y, z];
const Tn = (x: number, y: number, z: number) => [2600 + x, y, z];
const Bu = (x: number, y: number, z: number) => [1800 + x, y, z];
const In = (x: number, y: number, z: number) => [3000 + x, y, z];
const Lb = (x: number, y: number, z: number) => [3400 + x, y, z];
const vv = (p: number[]) => V(p[0], p[1], p[2]);
const KID = {s: KS, head: KH};
function lab(st: any, T: number, o: any = {}, f = [0, 1, 0]) { st.lightShot('lab_dark', {focus: vv(Lb(f[0], f[1], f[2]))}); const L = useLab(st, T); labState(T, o); st.skyMat.uniforms.tint.value.set(0.22, 0.25, 0.36); return L; }
function home(st: any, T: number, o: any = {}, light: any = 'interior_day', f = [2, 1.2, 0]) { st.lightShot(light, {focus: vv(Hm(f[0], f[1], f[2]))}); const L = useHome(st, T); homeState(T, o); return L; }
function wall(st: any, T: number, u: number, n: number, dayN: number, a: number) {
	home(st, T, {tickets: n}, 'interior_day', [-1, 1.5, -2.5]); const tp = ticketPos(n);
	day(st, dayN, Hm(lerp(-2.45, 0.5, clamp(n / 1000)), 0.55, H_WALL.z + 0.05), 0, T, a, 0.5);
	const cx = Math.min(tp[0], 0.1);   // у правого края стены камера упиралась в шкаф
	dolly(st, Hm(cx + 0.3, 1.5, -0.4), Hm(cx - 0.2, 1.5, 0.4), Hm(cx, tp[1], H_WALL.z), Hm(cx - 0.4, 1.4, H_WALL.z), u, 50);
}
const gpaGlasses = (st: any, g: Char) => { const h = g.headPos(); const y = g.root.rotation.y; show(st, 'glasses', [h.x + Math.sin(y) * 0.07, h.y + 0.13, h.z + Math.cos(y) * 0.07], [-0.45, y, 0], 1.1); };   // очки подняты на козырёк фуражки, не висят над ней
function bus(st: any, T: number, o: any = {}, light: any = 'interior_day') { st.lightShot(light, {focus: vv(Bu(0, 1.2, 0))}); const L = useBus9(st, T); bus9State(T, o); return L; }
const gpaDrive = (st: any, T: number, face: any = {}, turn?: number[]) => sit(st, 'grandpa', Bu(DRIVER[0] - 0.05, 0, DRIVER[1]), PI / 2, T, {clip: 'Driving_Loop', seatH: 0.57, turn, face: {eye: 'dot', mouth: 'smile', blink: blinkAt(T, 3), ...face}});
const CH_SEAT = BSEATS[13];   // место чемпиона в автобусе
function champBus(st: any, T: number, mode: 'awake' | 'sleep', o: any = {}) {
	return sit(st, 'champ', Bu(CH_SEAT[0], 0, CH_SEAT[1]), PI / 2, T, {seatH: 0.51, act: mode === 'sleep' ? 'sleep' : undefined, face: mode === 'awake' ? {eye: 'half', mouth: 'flat', talk: talk(T, 0.5), lidLow: 0.4} : {}, ...o});
}
const sleeper = (st: any, T: number) => put(st, 'you', Hm(H_BED[0] - 0.1, 0.5, H_BED[1]), {...KID, clip: 'LayToIdle', ct: 0.02, yaw: -PI / 2, face: {eye: 'closed', mouth: 'o', talk: 0.2 + 0.1 * Math.sin(T * 2), blink: 0}});
function rats(st: any, T: number, k: number, sleepy = false) {
	const R = labRig(); if (!R) return; const segs = R.path.length - 1;
	for (let r = 0; r < 3; r++) { const pos = clamp(k - r * 0.08) * segs; const i = Math.min(segs - 1, Math.floor(pos)), f = pos - i; const a = R.path[i], b = R.path[i + 1];
		const x = lerp(a[0], b[0], f), z = lerp(a[1], b[1], f); const yaw = -Math.atan2(b[1] - a[1], b[0] - a[0]);
		show(st, 'rat', [3400 + x - 3400 * 0, 0.42, z], [0, yaw, sleepy ? 0.3 : 0], 1.3); }
}

const S: Shot[] = [
	// 0 · «учёные научили этому обычных людей»: класс в лаборатории, все с карточками
	{a: tw(300.8), f: ({st, u, T}) => { lab(st, T, {}, [L_BODY - 6, 1, 1]); ['fanA', 'fanB', 'fanC', 'cashier', 'neighbor'].forEach((id, i) => sit(st, id, Lb(L_BODY - 9 + i * 1.2, 0, 1.5), PI, T, {talk: i % 2 === 0, s: id === 'fanB' ? 0.86 : 1}));
		stand(st, 'quizMaster', Lb(L_BODY - 6.6, 0, -0.6), 0, T, 'point'); dolly(st, Lb(L_BODY - 5, 1.6, 4.5), Lb(L_BODY - 6.5, 1.5, 4.0), Lb(L_BODY - 6.6, 1.0, 0.6), Lb(L_BODY - 6.6, 1.1, 0.6), u, 46);
		chalk(st, 'ORDINARY PEOPLE', 960, 160, 90, T, wAt(302.1)); }},
	// 1 · «30 минут в день, 40 дней»
	{a: tw(303.9), f: ({st, u, T}) => { lab(st, T, {}, [L_BODY - 6, 1, 1]); const c = sit(st, 'fanA', Lb(L_BODY - 9, 0, 1.5), PI, T, {face: {eye: 'closed', mouth: 'small', talk: talk(T, 0.4)}});
		close(st, c, 1.4, u, {side: 0.4}); chalk(st, '30 MIN × 40 DAYS', 960, 180, 100, T, wAt(304.0), {color: '#ffd36a'});
		st.ov.circle(1500, 600, 110, 110, 1, {w: 8}); st.ov.chalk([[1500, 600], [1500 + Math.sin(T * 3) * 90, 600 - Math.cos(T * 3) * 90]], 1, {w: 7}); }},
	// 2 · «память выросла больше чем вдвое»: столбик подрастает ×2
	{a: tw(306.2), f: ({st, u, T}) => { lab(st, T, {energy: 0.3 + 0.7 * eOut(pr(T, 306.6, 1.2))}, [L_BODY + 1.8, 1, 0]); cam(st, Lb(L_BODY + 1.8, 1.4, 4.2), Lb(L_BODY + 1.8, 1.1, 0), 40);
		const h1 = 160, h2 = 160 + 230 * eOut(pr(T, 306.6, 1.0)); st.ov.chalk([[300, 860], [300, 860 - h1], [420, 860 - h1], [420, 860]], 1, {w: 8}); st.ov.chalk([[480, 860], [480, 860 - h2], [600, 860 - h2], [600, 860]], 1, {w: 8, color: '#ffd36a'});
		chalk(st, '× 2+', 540, 860 - h2 - 70, 90, T, wAt(307.2), {color: '#ffd36a'}); }},
	// 3 · «через 4 месяца почти всё осталось»: календарь листается, столбик стоит
	{a: tw(308.3), f: ({st, u, T}) => { lab(st, T, {energy: 1}, [L_BODY + 1.8, 1, 0]); cam(st, Lb(L_BODY + 0.4, 1.5, 4.0), Lb(L_BODY + 1.8, 1.2, 0), 42);
		for (let i = 0; i < 4; i++) { const p = eOut(pr(T, 308.6 + i * 0.4, 0.3)); st.ov.chalk([[1250 + i * 110, 300], [1330 + i * 110, 300], [1330 + i * 110, 400], [1250 + i * 110, 400], [1250 + i * 110, 300]], p, {w: 6}); }
		chalk(st, '4 MONTHS LATER', 1420, 200, 70, T, wAt(308.5)); chalk(st, '✓', 1450, 540, 150, T, wAt(310.0), {color: '#7ae87a'}); }},
	// 4 · «День 100. Сто вещей в день»
	{a: tw(311.3), f: ({st, u, T}) => wall(st, T, u, 100, 100, wAt(311.3))},
	// 5 · «все номера телефонов в доме»: почтовые ящики на площадке, номера всплывают мелом
	{a: tw(314.7), f: ({st, u, T}) => { home(st, T, {}, 'interior_day', [8, 1.3, 1]); stand(st, 'you', Hm(8.8, 0, 1.4), PI / 2 - 0.3, T, 'think', {...KID});
		dolly(st, Hm(7.4, 1.4, 0.2), Hm(7.8, 1.5, 0.5), Hm(9.6, 1.3, 2.1), Hm(9.6, 1.35, 2.1), u, 42);
		['555-0142', '555-0198', '555-0107', '555-0163'].forEach((n, i) => chalk(st, n, 1180 + (i % 2) * 360, 260 + i * 110, 52, T, wAt(315.0) + i * 0.2)); }},
	// 6 · «соседи перестают пользоваться контактами»: сосед смотрит в телефон, пожимает плечами, прячет его
	{a: tw(316.6), f: ({st, u, T}) => { home(st, T, {}, 'interior_day', [8, 1.3, -2]); const n = stand(st, 'neighbor', Hm(8.2, 0, -1.6), PI / 2, T, 'shrug');
		inHand(st, 'phone', n, 'R', {rot: [0.3, 0, 0]}); close(st, n, 1.6, u, {side: 0.4}); chalk(st, 'CONTACTS ✗', 1450, 220, 80, T, wAt(317.2)); }},
	// 7 · «они просто стучат»: стук в дверь, дверь дрожит, герой открывает
	{a: tw(318.8), f: ({st, u, T}) => { home(st, T, {door: T > 319.6 ? eOut(pr(T, 319.6, 0.4)) * 0.6 : 0.02 * Math.abs(Math.sin(T * 30))}, 'interior_day', [6, 1.2, 1]);
		stand(st, 'you', Hm(5.7, 0, 1.0), PI / 2, T, 'idle', {...KID}); cam(st, Hm(4.2, 1.4, 2.2), Hm(6.4, 1.2, 0.9), 44);
		chalk(st, 'KNOCK KNOCK', 1420, 300, 90, T, wAt(318.8)); }},
	// 8 · «мужчина с четвёртого этажа забыл собственный номер»: чешет затылок, лестница
	{a: tw(320.0), f: ({st, u, T}) => { home(st, T, {}, 'interior_day', [8, 1.3, 0]); const m = stand(st, 'chessGuy', Hm(8.6, 0, 0.6), -PI / 2, T, 'think', {face: {eye: 'dot', mouth: 'frown', browY: 0.8, look: [0.4, 0.3]}});
		close(st, m, 1.5, u, {side: -0.3}); chalk(st, '4TH FLOOR', 520, 220, 80, T, wAt(320.6)); chalk(st, '???', 1450, 300, 120, T, wAt(321.5), {color: '#ff8a7a'}); }},
	// 9 · «тоже стучит»: двое у двери, герой диктует номер
	{a: tw(322.6), f: ({st, u, T}) => { home(st, T, {door: 0.6}, 'interior_day', [6.6, 1.2, 1]); stand(st, 'chessGuy', Hm(7.1, 0, 1.0), -PI / 2, T, 'nod'); stand(st, 'neighbor', Hm(7.4, 0, 0.3), -PI / 2 - 0.3, T, 'laugh');
		stand(st, 'you', Hm(5.9, 0, 1.0), PI / 2, T, 'talk', {...KID}); cam(st, Hm(5.0, 1.4, -0.6), Hm(6.6, 1.3, 0.9), 44); }},
	// 10 · «мозг — 2% тела»: стеклянное тело, мозг светится
	{a: tw(323.8), f: ({st, u, T}) => { lab(st, T, {energy: 0.001}, [L_BODY - 1.5, 1.6, 0]); orbit(st, Lb(L_BODY - 1.5, 0, 0), 4.2, 1.8, -0.3, 0.2, u, 40, 1.6);
		chalk(st, '2%', 1350, 380, 160, T, wAt(325.0), {color: '#5ad0ff'}); }},
	// 11 · «сжигает около 20% энергии»: жёлтый столбик взлетает
	{a: tw(326.2), f: ({st, u, T}) => { lab(st, T, {energy: eOut(pr(T, 326.6, 1.2))}, [L_BODY, 1.2, 0]); dolly(st, Lb(L_BODY - 0.5, 1.4, 5.0), Lb(L_BODY + 0.3, 1.8, 4.4), Lb(L_BODY + 0.5, 1.2, 0), Lb(L_BODY + 0.7, 1.5, 0), u, 44);
		chalk(st, '20%', 1450, 260, 160, T, wAt(327.2), {color: '#ffd36a'}); }},
	// 12 · «дедушка кладёт тебе два бутерброда»
	{a: tw(328.7), f: ({st, u, T}) => { home(st, T, {}, 'interior_day', [4.4, 1, -2.3]); const g = stand(st, 'grandpa', Hm(4.2, 0, -1.6), PI, T, 'hands'); gpaGlasses(st, g);
		show(st, 'sandwich', Hm(4.1, 0.96, -2.2), [0, 0.2, 0], 1.4); show(st, 'sandwich', Hm(4.35, 0.96, -2.25), [0, -0.3, 0], 1.4);
		cam(st, Hm(4.9, 1.6, -1.0), Hm(4.25, 1.0, -2.2), 38); chalk(st, '× 2', 1400, 300, 140, T, wAt(329.6)); }},
	// 13 · «потом три»: третий бутерброд, внук округлил глаза
	{a: tw(331.1), f: ({st, u, T}) => { home(st, T, {}, 'interior_day', [4.4, 1, -2.3]); for (let i = 0; i < 3; i++) show(st, 'sandwich', Hm(4.0 + i * 0.22, 0.96 + (i === 2 ? (1 - eOut(u * 2)) * 0.3 : 0), -2.2), [0, i * 0.3, 0], 1.4);
		stand(st, 'you', Hm(3.4, 0, -1.6), 2.2, T, 'idle', {...KID, face: {eye: 'wide', mouth: 'o'}}); cam(st, Hm(3.9, 1.5, -1.0), Hm(4.2, 1.0, -2.2), 40); chalk(st, '× 3', 1400, 300, 160, T, wAt(331.1), {color: '#ffd36a'}); }},
	// 14 · «спишь девять часов»: ночь, герой спит, на будильнике 9 часов мелом
	{a: tw(332.2), f: ({st, u, T}) => { home(st, T, {night: true}, 'lamp_night', [-2, 0.8, 1.6]); sleeper(st, T); dolly(st, Hm(-0.6, 1.6, 0.6), Hm(-0.8, 1.4, 0.9), Hm(H_BED[0], 0.7, H_BED[1]), Hm(H_BED[0], 0.7, H_BED[1]), u, 42);
		chalk(st, '9 h', 1450, 260, 140, T, wAt(332.6)); chalk(st, 'z z z', 760, 300, 70, T, 332.4); }},
	// 15 · «учёные записали крыс в лабиринте»
	{a: tw(334.2), f: ({st, u, T}) => { lab(st, T, {trail: u, maze: u}, [L_MAZE, 0.5, 0]); rats(st, T, u); orbit(st, Lb(L_MAZE, 0.4, 0), 4.0, 2.4, -0.5, 0.3, u, 44); chalk(st, 'RATS + MAZE', 960, 160, 90, T, wAt(334.9)); }},
	// 16 · «ночью, пока крысы спали, их мозг пробегал лабиринт заново»: темно, светящийся след сам повторяет путь
	{a: tw(337.3), f: ({st, u, T}) => { st.lightShot('night_blue', {focus: vv(Lb(L_MAZE, 0.4, 0))}); useLab(st, T); labState(T, {trail: eOut(u), mazeGlow: 1}); st.skyMat.uniforms.tint.value.set(0.1, 0.12, 0.25);
		rats(st, T, 0, true); dolly(st, Lb(L_MAZE + 2, 4.5, 3.5), Lb(L_MAZE + 1, 3.6, 2.6), Lb(L_MAZE, 0.4, 0), Lb(L_MAZE, 0.4, 0), u, 42); chalk(st, 'REPLAY', 960, 160, 100, T, wAt(339.0), {color: '#7ae8ff'}); }},
	// 17 · «твой — тоже»: герой спит, над ним мел-петля маршрута
	{a: tw(341.3), f: ({st, u, T}) => { home(st, T, {night: true}, 'lamp_night', [-2, 0.8, 1.6]); const s = sleeper(st, T); close(st, s, 1.2, u, {side: 0.6, up: 0.3});
		const q = st.ov.P(s.headPos()); st.ov.circle(q[0] + 40, q[1] - 220, 140, 70, eOut(u * 1.5), {w: 7, color: '#7ae8ff'}); }},
	// 18 · «каждую ночь маленький автобус проезжает весь маршрут, собирая день»: ночной город в голове, фары, огни
	{a: tw(342.6), f: ({st, u, T}) => { st.lightShot('night_blue', {focus: vv(M(0, 1, 0))}); useMind(st, T); const bx = -20 + (T - 342.6) * 5; mindState(T, {freeze: 1, busX: bx, night: 1, lit: 1}); st.skyMat.uniforms.tint.value.set(0.25, 0.28, 0.55);
		dolly(st, M(bx - 8, 2.0, 6), M(bx - 2, 2.4, 6.5), M(bx + 2, 1.5, 1.6), M(bx + 6, 1.6, 1.6), u, 44); chalk(st, 'NIGHT SHIFT', 960, 160, 90, T, wAt(343.6), {color: '#ffd36a'}); }},
	// 19 · «День 200. Магазин на углу»
	{a: tw(346.9), f: ({st, u, T}) => wall(st, T, u, 200, 200, wAt(346.9))},
	{a: tw(348.1), f: ({st, u, T}) => { st.lightShot('sunset_side_long', {focus: vv(Tn(6, 1.5, -8))}); useTown(st, T); townState(T, {});
		walk(st, 'you', Tn(1, 0.12, -4.5), Tn(4.5, 0.12, -6.8), u, T, {...KID}); dolly(st, Tn(-1, 1.6, 2), Tn(1, 1.7, 1.2), Tn(6, 2.4, -7.5), Tn(6, 2.2, -8), u, 46); }},
	// 20 · «складываешь корзину быстрее, чем кассир сканирует»
	{a: tw(349.4), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(Tn(T_SHOP[0], 1.2, T_SHOP[1]))}); useTown(st, T); townState(T, {});
		stand(st, 'cashier', Tn(T_SHOP[0] + 0.3, 0, T_SHOP[1] - 0.6), 0, T, 'hands', {face: {eye: 'dot', mouth: 'flat'}}); const k = stand(st, 'you', Tn(T_SHOP[0] - 0.3, 0, T_SHOP[1] + 0.7), PI, T, 'talk', {...KID});
		cam(st, Tn(T_SHOP[0] - 1.4, 1.5, T_SHOP[1] + 1.8), Tn(T_SHOP[0], 1.2, T_SHOP[1]), 42); chalk(st, '$23.47', 1450, 260, 110, T, wAt(350.4), {color: '#ffd36a'}); void k; }},
	// 21 · «каждый раз»: касса пищит позже — кассир смотрит на экран: 23.47
	{a: tw(352.1), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(Tn(T_SHOP[0], 1.3, T_SHOP[1]))}); useTown(st, T); townState(T, {});
		const c = stand(st, 'cashier', Tn(T_SHOP[0] + 0.3, 0, T_SHOP[1] - 0.6), 0, T, 'idle', {face: {eye: 'dot', mouth: 'flat', browY: 0.5, look: [0.4, -0.3]}});
		close(st, c, 1.3, u, {side: -0.5}); chalk(st, '$23.47 ✓', 600, 240, 90, T, wAt(352.6)); }},
	// 22 · «кассир тихо выдёргивает кассу из розетки»
	{a: tw(353.6), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(Tn(T_SHOP[0] + 0.6, 1.0, T_SHOP[1]))}); useTown(st, T); townState(T, {unplug: eOut(pr(T, 354.4, 0.8))});
		stand(st, 'cashier', Tn(T_SHOP[0] + 0.5, 0, T_SHOP[1] - 0.6), 0.6, T, 'idle', {face: {eye: 'half', mouth: 'flat'}, pre: (c) => { c.arm('R', ry(-0.2, -0.4, 0.8, 0.6), ry(0.3, -0.2, 0.9, 0.6)); c.hand('R', 'grip'); }});
		cam(st, Tn(T_SHOP[0] + 2.0, 1.4, T_SHOP[1] + 0.9), Tn(T_SHOP[0] + 0.8, 1.0, T_SHOP[1] - 0.1), 38); }},
	// 23 · «День 250. Колокольчик над аквариумом»
	{a: tw(356.2), f: ({st, u, T}) => wall(st, T, u, 250, 250, wAt(356.2))},
	{a: tw(357.9), f: ({st, u, T}) => { home(st, T, {bell: true, tickets: 250}, 'lamp_night', [-2.8, 1, -1.5]); const k = stand(st, 'you', Hm(H_BOWL[0] + 0.55, 0, H_BOWL[2] + 0.4), -PI / 2 - 0.4, T, 'idle', {...KID, pre: (c) => { c.arm('R', ry(-0.2, 0.6, 0.6, -PI / 2), ry(-0.1, 0.8, 0.4, -PI / 2)); c.hand('R', 'grip'); }});
		dolly(st, Hm(H_BOWL[0] + 1.2, 1.6, H_BOWL[2] + 1.0), Hm(H_BOWL[0] + 1.0, 1.5, H_BOWL[2] + 0.8), Hm(H_BOWL[0], 1.2, H_BOWL[2]), Hm(H_BOWL[0], 1.25, H_BOWL[2]), u, 40); void k; }},
	// 24 · «звонок — еда»: колокольчик звенит, хлопья корма падают, Банан всплывает
	{a: tw(360.4), f: ({st, u, T}) => { home(st, T, {bell: true, bellRing: Math.exp(-(T - 360.5) * 2), fish: {mode: 'turn'}}, 'lamp_night', [-2.8, 1, -1.5]);
		for (let i = 0; i < 6; i++) show(st, 'cookie', [2200 + H_BOWL[0] + Math.sin(i * 2) * 0.05, H_BOWL[1] + 0.4 - eIn(clamp((T - 361.2 - i * 0.05) * 1.5)) * 0.1, H_BOWL[2] + Math.cos(i) * 0.05], [i, i, 0], 0.15);
		cam(st, Hm(H_BOWL[0] + 0.7, 1.2, H_BOWL[2] + 0.5), Hm(H_BOWL[0], 1.05, H_BOWL[2]), 34); chalk(st, 'DING = FOOD', 1450, 220, 90, T, wAt(361.0)); }},
	// 25 · «через неделю Банан звонит сам — в три часа ночи»: тьма, «динь», герой подскакивает
	{a: tw(362.2), f: ({st, u, T}) => { home(st, T, {bell: true, bellRing: T > 364 ? Math.exp(-(T - 364) * 1.5) : 0, night: true, fish: {mode: T > 363.8 ? 'startle' : 'swim'}}, 'night_blue', [-2.8, 1, -1.5]);
		cam(st, Hm(H_BOWL[0] + 0.8, 1.25, H_BOWL[2] + 0.4), Hm(H_BOWL[0], 1.15, H_BOWL[2]), 34); chalk(st, '3:00 AM', 600, 220, 110, T, wAt(364.6), {color: '#ff8a7a'}); if (T > 364) chalk(st, 'DING!', 1350, 360, 110, T, 364.0, {color: '#ffd36a'}); }},
	// 26 · «День 300»
	{a: tw(366.2), f: ({st, u, T}) => wall(st, T, u, 300, 300, wAt(366.2))},
	// 27 · «чемпион садится в автобус №9»
	{a: tw(367.5), f: ({st, u, T}) => { bus(st, T, {speed: 0}); gpaDrive(st, T, {eye: 'dot', mouth: 'flat', look: [0.6, 0]}, [0, -0.6, 0]);
		walk(st, 'champ', Bu(3.9, 0, 1.0), Bu(1.8, 0, 0.0), u, T, {face: {eye: 'half', mouth: 'flat', lidLow: 0.4}}); cam(st, Bu(0.2, 1.6, -0.6), Bu(3.0, 1.4, 0.5), 44); }},
	// 28–30 · беруши, карточки, репетитор по громкой связи
	{a: tw(369.9), f: ({st, u, T}) => { bus(st, T, {speed: 1}); const c = champBus(st, T, 'awake'); const h = c.headPos(); show(st, 'earplug', [h.x - 0.12, h.y, h.z + 0.04], [0, 0, 0], 1.5); show(st, 'earplug', [h.x + 0.12, h.y, h.z + 0.04], [0, 0, 0], 1.5);
		close(st, c, 0.9, u, {side: 0.6}); chalk(st, 'EARPLUGS', 600, 900, 80, T, wAt(369.9)); }},
	{a: tw(370.9), f: ({st, u, T}) => { bus(st, T, {speed: 1}); const c = champBus(st, T, 'awake', {pre: (ch: Char) => { ch.arm('R', ry(-0.1, -0.3, 0.8, PI / 2), ry(0.2, 0.75, 0.6, PI / 2)); ch.hand('R', 'grip'); }});
		const f = inHand(st, 'flashcards', c, 'R', {rot: [-0.8, 0, 0], s: 1.4}); cam(st, [f.position.x + 0.45, f.position.y + 0.3, f.position.z + 0.3], [f.position.x, f.position.y, f.position.z], 34); chalk(st, 'FLASHCARDS', 600, 900, 80, T, wAt(370.9)); }},
	{a: tw(371.7), f: ({st, u, T}) => { bus(st, T, {speed: 1}); const c = champBus(st, T, 'awake'); show(st, 'phone', Bu(CH_SEAT[0] + 0.25, 0.62, CH_SEAT[1] + 0.2), [-PI / 2, 0, 0], 1.3);
		cam(st, Bu(CH_SEAT[0] + 1.3, 1.3, CH_SEAT[1] + 0.6), Bu(CH_SEAT[0] + 0.2, 0.9, CH_SEAT[1]), 40); chalk(st, '"7 × 8? 7 × 8?"', 1350, 240, 70, T, wAt(372.4)); void c; }},
	// 31 · «к четвёртой остановке он спит»
	{a: tw(373.4), f: ({st, u, T}) => { bus(st, T, {speed: 1}); const c = champBus(st, T, 'sleep'); show(st, 'flashcards', Bu(CH_SEAT[0] + 0.15, 0.6, CH_SEAT[1] + 0.1), [0.3, 0, 0.2], 1.3);
		close(st, c, 1.1, u, {side: 0.8}); chalk(st, 'STOP 4', 600, 220, 80, T, wAt(373.6)); chalk(st, 'z z z', 1300, 300, 70, T, wAt(374.4)); }},
	// 32 · «пропускает свою остановку»: за окном проезжает его остановка
	{a: tw(375.4), f: ({st, u, T}) => { bus(st, T, {speed: 2.2}); champBus(st, T, 'sleep'); dolly(st, Bu(CH_SEAT[0] - 1.6, 1.4, -0.3), Bu(CH_SEAT[0] - 1.2, 1.4, -0.2), Bu(CH_SEAT[0] + 0.5, 1.3, -1.25), Bu(CH_SEAT[0] + 1.5, 1.3, -1.25), u, 42);
		chalk(st, 'HIS STOP →', 1450, 300, 70, T, wAt(375.8)); }},
	// 33 · «дедушка видит это и смеётся»
	{a: tw(376.9), f: ({st, u, T}) => { bus(st, T, {speed: 1}); const g = gpaDrive(st, T, {eye: 'happy', mouth: 'laugh', talk: 0.5 + 0.5 * Math.abs(Math.sin(T * 14))}, [-0.1, -0.5, 0]);
		const h = g.headPos(); cam(st, [h.x + 0.9, h.y + 0.1, h.z + 0.4], [h.x, h.y, h.z], 34); }},
	// 34 · «потом зовёт тебя именем твоего отца»: дедушка оборачивается, улыбка гаснет у героя
	{a: tw(378.6), f: ({st, u, T}) => { bus(st, T, {speed: 1}); gpaDrive(st, T, {eye: 'happy', mouth: 'open', talk: talk(T, 0.6)}, [0, -0.9, 0]); const kp = BSEATS[25];
		const k = sit(st, 'you', Bu(kp[0], 0, kp[1]), PI / 2, T, {seatH: 0.51, s: 0.92, face: {eye: 'dot', mouth: 'flat', browY: 0.4}}); close(st, k, 1.2, u, {side: 0.3}); }},
	// 35 · «только раз»: тишина, оба смотрят вперёд
	{a: tw(380.4), f: ({st, u, T}) => { bus(st, T, {speed: 1}); gpaDrive(st, T, {eye: 'dot', mouth: 'flat'}); const kp = BSEATS[25]; sit(st, 'you', Bu(kp[0], 0, kp[1]), PI / 2, T, {seatH: 0.51, s: 0.92, face: {eye: 'dot', mouth: 'flat'}});
		dolly(st, Bu(-1.0, 1.7, 0.1), Bu(-0.4, 1.65, 0.1), Bu(5, 1.3, -0.4), Bu(5, 1.3, -0.4), u, 40); }},
	// 36 · «вы оба делаете вид, что ничего не было»: за окном — город, автобус едет дальше (снаружи)
	{a: tw(381.5), f: ({st, u, T}) => { st.lightShot('sunset_low_back', {focus: vv(Tn(20, 1.5, 1.6))}); useTown(st, T); townState(T, {busX: lerp(10, 26, u)});
		dolly(st, Tn(14, 3, 8), Tn(18, 2.5, 7), Tn(12, 1.4, 1.6), Tn(26, 1.4, 1.6), u, 44); }},
	// 37 · «День 365. 365 билетов»
	{a: tw(383.4), f: ({st, u, T}) => wall(st, T, u, 365, 365, wAt(383.4))},
	{a: tw(386.5), f: ({st, u, T}) => { home(st, T, {tickets: 365}, 'interior_day', [-1, 1.5, -2.5]); dolly(st, Hm(-1.0, 1.6, 1.8), Hm(-1.0, 1.7, 0.6), Hm(-1.0, 1.7, H_WALL.z), Hm(-1.0, 1.7, H_WALL.z), u, 48); chalk(st, '365', 960, 160, 140, T, wAt(386.5), {color: '#ffd36a'}); }},
	// 38 · «мама называет это обоями»
	{a: tw(388.3), f: ({st, u, T}) => { home(st, T, {tickets: 365}, 'interior_day', [-1, 1.5, -2]); const m = stand(st, 'fanA', Hm(0.4, 0, 0.6), PI + 0.6, T, 'talk', {look: Hm(-1, 1.7, H_WALL.z)});
		close(st, m, 1.5, u, {side: 0.5}); chalk(st, '"WALLPAPER"', 1400, 240, 90, T, wAt(388.9)); }},
	// 39 · «тем вечером — школьная викторина»
	{a: tw(389.9), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(In(I_QUIZ, 1.5, -2))}); useInside(st, T); insideState(T, {});
		stand(st, 'quizMaster', In(QUIZ_DESK[0], 0, QUIZ_DESK[1] - 0.6), 0, T, 'talk'); stand(st, 'you', In(QUIZ_TEAM[0] - 2.2, 0, QUIZ_TEAM[1] - 0.5), PI, T, 'idle', {s: 0.9});
		stand(st, 'kidNext', In(QUIZ_TEAM[0] + 2.2, 0, QUIZ_TEAM[1] - 0.5), PI, T, 'idle', {s: 0.86}); dolly(st, In(I_QUIZ, 2.6, 4.2), In(I_QUIZ, 2.2, 3.2), In(I_QUIZ, 1.6, -2.5), In(I_QUIZ, 1.6, -2.5), u, 48); }},
	// 40 · «ведущий начинает вопрос»
	{a: tw(392.0), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(In(I_QUIZ, 1.5, -2.8))}); useInside(st, T); const q = stand(st, 'quizMaster', In(QUIZ_DESK[0], 0, QUIZ_DESK[1] - 0.6), 0, T, 'talk');
		close(st, q, 1.6, u, {side: 0.3}); chalk(st, '"WHICH RIVER…"', 1400, 240, 70, T, wAt(392.6)); }},
	// 41 · «ты отвечаешь» — бьёт по кнопке
	{a: tw(393.9), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(In(QUIZ_TEAM[0] - 2.2, 1, QUIZ_TEAM[1]))}); useInside(st, T); insideState(T, {buzz: T > 394.1 ? 1 : 0});
		const k = stand(st, 'you', In(QUIZ_TEAM[0] - 2.2, 0, QUIZ_TEAM[1] - 0.5), PI, T, 'talk', {s: 0.9, pre: (c) => { c.arm('R', ry(-0.1, -0.2, 0.9, PI), ry(0.05, -0.6 * eOut(pr(T, 393.9, 0.15)), 0.9, PI)); c.hand('R', 'fist'); }});
		close(st, k, 1.3, u, {side: -0.5}); chalk(st, 'BZZT!', 600, 300, 100, T, 394.1, {color: '#ff8a7a'}); }},
	// 42 · «он ещё не дочитал»: ведущий застыл с открытым ртом, карточка в руке
	{a: tw(394.9), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(In(I_QUIZ, 1.5, -2.8))}); useInside(st, T); const q = stand(st, 'quizMaster', In(QUIZ_DESK[0], 0, QUIZ_DESK[1] - 0.6), 0, T, 'idle', {face: {...FACES.jawdrop, jaw: 0.4, blink: 0}});
		close(st, q, 1.1, u, {side: -0.2, push: 0.3}); }},
	// 43 · «12 вопросов. 12 ответов.»: табло 12:0
	{a: tw(396.7), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(In(I_QUIZ, 1.5, -2))}); useInside(st, T); insideState(T, {buzz: Math.sin(T * 10) > 0 ? 1 : 0});
		stand(st, 'you', In(QUIZ_TEAM[0] - 2.2, 0, QUIZ_TEAM[1] - 0.5), PI, T, 'talk', {s: 0.9}); orbit(st, In(QUIZ_TEAM[0] - 2.2, 0.9, QUIZ_TEAM[1]), 2.8, 0.8, -0.8, 0.2, u, 42);
		const n = Math.min(12, 1 + Math.floor((T - 396.7) * 4.5)); chalk(st, `${n} : 0`, 960, 180, 130, T, wAt(396.9), {color: '#ffd36a'}); }},
	// 44 · «соседский мальчишка перестаёт пускать пузыри»: пузырь лопается у его носа
	{a: tw(398.8), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(In(QUIZ_TEAM[0] + 2.2, 1.3, QUIZ_TEAM[1]))}); useInside(st, T);
		const k = stand(st, 'kidNext', In(QUIZ_TEAM[0] + 2.2, 0, QUIZ_TEAM[1] - 0.5), PI, T, 'idle', {s: 0.86, face: {eye: 'wide', mouth: 'o', pupil: 0.5}});
		const h = k.headPos(); if (T < 399.6) show(st, 'bubble', [h.x, h.y - 0.05, h.z - 0.25], [0, 0, 0], 0.1 + 0.05 * u); else st.ov.chalk([[860, 560], [800, 520]], 1, {w: 5});
		close(st, k, 1.0, u, {side: 0}); chalk(st, 'POP', 1350, 300, 100, T, 399.6); }},
	// 45 · «хочешь увидеть, куда приведёт день 1000 — подписка в одно касание»: на остановке №9 табличка с кнопкой
	{a: tw(401.1), f: ({st, u, T}) => { st.lightShot('sunset_side_long', {focus: vv(Tn(T_STOP[0], 1.5, T_STOP[1]))}); useTown(st, T); townState(T, {});
		const k = stand(st, 'you', Tn(T_STOP[0] - 1.6, 0.12, T_STOP[1] + 0.3), -PI / 2 + 0.3, T, 'point', {s: 0.92}); dolly(st, Tn(T_STOP[0] - 0.4, 1.7, T_STOP[1] + 2.4), Tn(T_STOP[0] - 0.8, 1.6, T_STOP[1] + 1.8), Tn(T_STOP[0] - 2.2, 1.8, T_STOP[1]), Tn(T_STOP[0] - 2.2, 1.9, T_STOP[1]), u, 40);
		const p = back(pr(T, 401.6, 0.3)); const q = st.ov.P(vv(Tn(T_STOP[0] - 2.2, 2.0, T_STOP[1]))); st.ov.ctx.save(); st.ov.ctx.fillStyle = '#e8302a'; st.ov.ctx.globalAlpha = Math.min(1, p);
		(st.ov.ctx as any).roundRect?.(q[0] - 170 * p, q[1] - 45 * p, 340 * p, 90 * p, 20); st.ov.ctx.fill(); st.ov.ctx.restore(); chalk(st, 'SUBSCRIBE', q[0], q[1] + 4, 54, T, 401.7, {color: '#ffffff'}); void k; }},
	// 46 · «запаркуй это рядом с трубой»: в голове у пекаря — кнопка рядом с трубой
	{a: tw(405.2), f: ({st, u, T}) => { st.lightShot('break_close', {focus: vv(M(26, 1.6, -6.3)), expo: 1.05}); useMind(st, T); mindState(T, {freeze: 1, busX: 0});
		const b = stand(st, 'baker', M(26, 0.12, -6.3), 0.3, T, 'laugh'); const h = b.headPos(); show(st, 'trumpet', [h.x + 0.3, h.y - 0.4, h.z + 0.2], [0, -1.2, 0], 1.6);
		close(st, b, 2.0, u, {side: 0.5}); chalk(st, 'PARK IT HERE ↓', 1400, 240, 80, T, wAt(405.6), {color: '#ffd36a'}); }},
];
export const act7: Shot[] = S.map(driftWrap({})).map(qaWrap);
void lookAt; void eIn; void H_DESK; void H_DOOR; void H_FRIDGE; void chalkAt; void orbit;
