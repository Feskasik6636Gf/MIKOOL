// АКТ 6 (190,5–300,8 с): проблема мозга (Эббингауз), дедушка учит «парковать», маршрут 9 в голове (пекарь с трубой, зонт в фонтане,
// носок на статуе, часы больницы), сканы мозга чемпионов памяти, билет на стену, лестница дней 1..50, повариха, город «открыт».
import type {Shot} from './common';
import {driftWrap} from './drift';
import {qaWrap} from './qa';
import {tw, wAt, stand, walk, sit, orbit, dolly, close, day, chalk, chalkAt, lookAt, yawTo, V, clamp, lerp, eOut, eIn, eIO, back, PI, pr, ry, put, cam, FACES, blinkAt, talk} from './kit2';
import type {Char} from './kit2';
import {useMind, mindState} from '../film/sets/mind';
import {useHome, homeState, ticketPos, H_WALL, H_DESK, H_BOWL, H_BED} from '../film/sets/home';
import {useTown, townState, T_STOP} from '../film/sets/town';
import {useInside, insideState, I_CAF, CAF_COUNTER} from '../film/sets/inside';
import {useLab, labState, L_WORDS, L_BRAIN} from '../film/sets/lab';
import {show, inHand} from '../film/props2';
import {KS, KH} from './common';

const M = (x: number, y: number, z: number) => [1400 + x, y, z];
const Hm = (x: number, y: number, z: number) => [2200 + x, y, z];
const Tn = (x: number, y: number, z: number) => [2600 + x, y, z];
const In = (x: number, y: number, z: number) => [3000 + x, y, z];
const Lb = (x: number, y: number, z: number) => [3400 + x, y, z];
const vv = (p: number[]) => V(p[0], p[1], p[2]);
const KID = {s: KS, head: KH};
function lab(st: any, T: number, o: any = {}, f = [0, 1, 0]) { st.lightShot('lab_dark', {focus: vv(Lb(f[0], f[1], f[2]))}); const L = useLab(st, T); labState(T, o); st.skyMat.uniforms.tint.value.set(0.22, 0.25, 0.36); return L; }
function home(st: any, T: number, o: any = {}, light: any = 'lamp_night') { st.lightShot(light, {focus: vv(Hm(-2, 1.0, -1.2))}); const L = useHome(st, T); homeState(T, o); return L; }
/** маршрут 9 в голове: автобус едет, x(T) */
const R9 = 214.6; const rbus = (T: number) => -10 + (T - R9) * 2.4;
function mind(st: any, T: number, o: any = {}, light: any = 'overcast_break', f = [20, 1, 0]) {
	st.lightShot(light, {focus: vv(M(f[0], f[1], f[2])), expo: 1.05}); const L = useMind(st, T); mindState(T, {freeze: 1, busX: rbus(T), ...o}); st.pipe.post.hazeNear = 12; st.pipe.post.hazeFar = 170; return L; }
const BAKER = M(26, 0.12, -6.3), FOUNT = M(37, 0, -5.4), STAT = M(48, 0, -5.9), CLOCK = M(58, 6.2, -7.45);
function baker(st: any, T: number, play = true) {
	const c = stand(st, 'baker', BAKER, 0.3, T, 'idle', {face: {eye: play ? 'closed' : 'happy', mouth: play ? 'o' : 'grin', blush: 0.6, talk: 0}, pre: (ch) => { ch.arm('R', ry(-0.25, 0.1, 0.9, 0.3), ry(-0.1, 0.45, 0.9, 0.3)); ch.arm('L', ry(0.25, 0.1, 0.9, 0.3), ry(0.15, 0.4, 0.9, 0.3)); ch.hand('R', 'grip'); ch.hand('L', 'grip'); }, turn: [-0.25 + 0.05 * Math.sin(T * 6), 0, 0]});
	const h = c.headPos(); show(st, 'trumpet', [h.x + 0.05, h.y - 0.05, h.z + 0.12], [0, 0.3 - PI / 2, -0.35], 1.6);
	if (play) for (let i = 0; i < 4; i++) { const ph = (T * 1.2 + i / 4) % 1; const q = st.ov.P(V(h.x + 0.1 + ph * 0.6, h.y + 0.3 + ph * 0.5, h.z + 0.6 + ph * 0.6)); if (q[2] > 0) st.ov.text('♪', q[0], q[1], 50 + 20 * (i % 2), {color: '#ffd36a', stroke: '#17132a', sw: 6, prog: 1 - Math.max(0, ph - 0.7) * 3}); }
	return c;
}
const gpaGlasses = (st: any, g: Char) => { const h = g.headPos(); const y = g.root.rotation.y; show(st, 'glasses', [h.x + Math.sin(y) * 0.07, h.y + 0.13, h.z + Math.cos(y) * 0.07], [-0.45, y, 0], 1.1); };   // очки подняты на козырёк фуражки, не висят над ней
/** дедушка за столом героя (вечер) */
function gpaDesk(st: any, T: number, face: any = {}, pre?: (c: Char) => void) {
	const g = sit(st, 'grandpa', Hm(H_DESK[0] + 0.4, 0, H_DESK[1] - 0.15), -PI / 2, T, {face: {eye: 'dot', mouth: 'smile', blink: blinkAt(T, 3), ...face}, pre}); gpaGlasses(st, g); return g; }
const kidBed = (st: any, T: number, face: any = {}) => sit(st, 'you', Hm(H_BED[0] + 0.5, 0, H_BED[1] - 0.45), PI + 0.6, T, {...KID, seatH: 0.5, face: {eye: 'dot', mouth: 'small', ...face}});
/** стена билетов: n дней, камера-«лестница» */
function wall(st: any, T: number, u: number, n: number, dayN: number | string, a: number, o: any = {}) {
	home(st, T, {tickets: n, empty: 0, ...o}, o.light ?? 'interior_day'); const tp = ticketPos(Math.max(1, n));
	day(st, dayN, Hm(-2.45, 1.45, H_WALL.z + 0.03), 0, T, a, 0.5);
	dolly(st, Hm(Math.min(tp[0] + 0.6, 0.45), tp[1] - 0.25, tp[2] + 1.4), Hm(Math.min(tp[0] + 0.4, 0.35), tp[1] - 0.2, tp[2] + 1.0),   // камера не выходит за край стены (угол шкафа закрывал кадр)
		 Hm(tp[0] - 0.3, tp[1] - 0.3, tp[2]), Hm(tp[0], tp[1] - 0.15, tp[2]), u, 42);
}

const S: Shot[] = [
	// 0 · «вот проблема с мозгом»: мозг вращается, сверху капает мел-вопрос
	{a: tw(190.5), f: ({st, u, T}) => { lab(st, T, {brainSpin: T * 0.8}, [L_BRAIN, 1.6, 0]); orbit(st, Lb(L_BRAIN, 1.6, 0), 3.0, 0.4, -0.4, 0.4, u, 40); chalk(st, 'THE PROBLEM', 960, 170, 100, T, wAt(191.2), {color: '#ff8a7a'}); }},
	// 1 · «в 1880-х немецкий учёный…»: стол со словами, учёный в очках зубрит
	{a: tw(192.0), f: ({st, u, T}) => { lab(st, T, {forget: 0}, [L_WORDS, 1, 0]); const s = stand(st, 'quizMaster', Lb(L_WORDS, 0, -1.6), 0, T, 'talk', {look: Lb(L_WORDS, 0.5, 0)});
		show(st, 'glasses', s.headPos().add(V(0, 0.03, 0.11)).toArray(), [0, 0, 0], 1.2);
		dolly(st, Lb(L_WORDS - 3, 2.6, 3.5), Lb(L_WORDS - 1, 2.2, 3.2), Lb(L_WORDS, 0.6, 0), Lb(L_WORDS, 0.8, -0.5), u, 44); chalk(st, '1880s', 1500, 200, 120, T, wAt(192.6)); }},
	// 2 · «длинные списки бессмыслицы»: слова крупно, камера скользит по карточкам
	{a: tw(195.0), f: ({st, u, T}) => { lab(st, T, {forget: 0}, [L_WORDS, 0.5, 0]); dolly(st, Lb(L_WORDS - 2.4, 1.0, 0.9), Lb(L_WORDS + 2.4, 1.0, 0.9), Lb(L_WORDS - 2.2, 0.5, -0.2), Lb(L_WORDS + 2.2, 0.5, -0.2), u, 36); chalk(st, 'NONSENSE WORDS', 960, 180, 90, T, wAt(195.6)); }},
	// 3 · «потом проверил себя»: учёный закрыл глаза, считает на пальцах
	{a: tw(197.6), f: ({st, u, T}) => { lab(st, T, {forget: 0}, [L_WORDS, 1, -1.6]); const s = stand(st, 'quizMaster', Lb(L_WORDS, 0, -1.6), 0, T, 'think', {face: {eye: 'closed', mouth: 'small', talk: talk(T, 0.3)}});
		show(st, 'glasses', s.headPos().add(V(0, 0.03, 0.11)).toArray(), [0, 0, 0], 1.2); close(st, s, 1.4, u, {side: -0.4}); }},
	// 4 · «через день — около двух третей исчезли»: карточки падают со стола, кривая забывания мелом
	{a: tw(199.4), f: ({st, u, T}) => { lab(st, T, {forget: eOut(pr(T, 200.3, 1.6))}, [L_WORDS, 0.6, 0]); stand(st, 'quizMaster', Lb(L_WORDS, 0, -1.6), 0, T, 'idle', {face: {eye: 'wide', mouth: 'o', pupil: 0.5}});
		cam(st, Lb(L_WORDS + 0.5, 2.6, 4.0), Lb(L_WORDS, 0.4, 0.3), 44);
		const p = eOut(pr(T, 200.6, 1.5)); const pts: [number, number][] = []; for (let i = 0; i <= 20; i++) { const x = i / 20; pts.push([1250 + x * 520, 220 + (1 - (0.33 + 0.67 * Math.exp(-x * 7))) * 360]); }
		st.ov.chalk([[1250, 200], [1250, 600], [1790, 600]], 1, {w: 5}); st.ov.chalk(pts, p, {w: 9, color: '#ffd36a'}); chalk(st, '−⅔', 1500, 700, 130, T, wAt(201.6), {color: '#ff8a7a'}); }},
	// 5 · «мозг выбрасывает почти весь день, как мусор по вечерам»: улица ночью, герой-подросток выносит мусор, из пакета сыплются карточки дня
	{a: tw(202.6), f: ({st, u, T}) => { st.lightShot('night_blue', {focus: vv(Tn(-34, 1, -5))}); useTown(st, T); townState(T, {night: true}); st.skyMat.uniforms.tint.value.set(0.3, 0.34, 0.6);
		const k = walk(st, 'you', Tn(-36, 0.12, -6.6), Tn(-32, 0.12, -4.9), u, T, {...KID, face: {eye: 'half', mouth: 'flat'}, pre: (c) => { c.arm('R', ry(-0.3, -0.85, 0.2, 1.2), ry(-0.25, -0.4, 0.4, 1.2)); c.hand('R', 'grip'); }});
		const hp = k.handPos('R'); for (let i = 0; i < 7; i++) { const ph = ((T * 0.9 + i / 7) % 1); show(st, 'ticketBlank', [hp.x - ph * 0.8 + Math.sin(i * 2) * 0.1, hp.y - 0.25 - ph * 0.7, hp.z + Math.cos(i) * 0.2], [ph * 4 + i, i, ph * 3], 1.4); }
		show(st, 'sock', [hp.x, hp.y - 0.25, hp.z], [0, 0, 0], 2.0);
		cam(st, Tn(-29.5, 1.0, -2.2), Tn(-33.5, 0.8, -5.6), 42); chalk(st, 'TRASH NIGHT', 960, 160, 100, T, wAt(205.4)); }},
	// 6 · «тем вечером дедушка садится за твой стол»
	{a: tw(206.5), f: ({st, u, T}) => { home(st, T, {tickets: 0, fish: {mode: 'swim'}}); gpaDesk(st, T); kidBed(st, T, {look: [-0.5, 0]});
		dolly(st, Hm(0.4, 1.8, 1.8), Hm(0.0, 1.6, 1.2), Hm(-2.3, 0.9, -1.3), Hm(-2.4, 0.9, -1.3), u, 44); }},
	// 7 · «кладёт старый компостер»: компостер стукается о стол
	{a: tw(208.9), f: ({st, u, T}) => { home(st, T, {fish: {mode: 'startle'}}); const g = gpaDesk(st, T, {eye: 'happy'}, (c) => { c.arm('R', ry(0.2, -0.3, 0.8, -PI / 2), ry(0.1, -0.15, 1, -PI / 2)); c.hand('R', 'grip'); });
		const hp = g.handPos('R'); const y = Math.max(0.785, hp.y - 0.04 - (1 - eOut(clamp(u * 2))) * 0.1); show(st, 'punch', [hp.x - 0.05, y, hp.z], [0, -0.4, 0], 1.6);
		cam(st, [hp.x - 0.15, 1.05, hp.z + 0.55], [hp.x - 0.1, 0.8, hp.z], 32); st.pipe.post.dof = 4; }},
	// 8 · «не пытайся запоминать»
	{a: tw(210.8), f: ({st, u, T}) => { home(st, T, {}); const g = gpaDesk(st, T, {mouth: 'open', talk: talk(T, 0.7), brow: 0.3}, (c) => { c.arm('L', ry(0.1, -0.3, 0.85, -PI / 2 + 0.6), ry(0.4, 0.35, 0.8, -PI / 2 + 0.6)); c.hand('L', 'point'); });
		close(st, g, 1.2, u, {side: -0.5, fov: 34}); chalk(st, "DON'T REMEMBER", 1420, 900, 80, T, wAt(211.2), {color: '#ff8a7a'}); }},
	// 9 · «паркуй»: синий знак «P» мелом, внук моргает
	{a: tw(212.6), f: ({st, u, T}) => { home(st, T, {}); const k = kidBed(st, T, {eye: 'wide', mouth: 'o'}); close(st, k, 1.1, u, {side: 0.3});
		const p = back(pr(T, 212.7, 0.3)); st.ov.circle(1420, 380, 130 * p, 130 * p, 1, {w: 10, color: '#7ab8ff'}); chalk(st, 'P', 1420, 390, 170, T, 212.7, {color: '#7ab8ff'}); chalk(st, 'PARK THEM', 1420, 600, 80, T, 212.9); }},
	// 10 · «закрывает глаза»
	{a: tw(213.5), f: ({st, u, T}) => { home(st, T, {}); const g = gpaDesk(st, T, {eye: 'closed', mouth: 'smile', blink: 0}); const h = g.headPos();
		cam(st, [h.x - 0.9 + 0.2 * u, h.y + 0.02, h.z + 0.25], [h.x, h.y, h.z], 28); }},
	// 11 · «Маршрут 9. Первая остановка — пекарня»: из глаз дедушки — в город, автобус отходит
	{a: tw(214.6), in: 'zoom', f: ({st, u, T}) => { mind(st, T, {}, 'overcast_break', [rbus(T), 1, 1.6]); const bx = rbus(T);
		dolly(st, M(bx - 6, 1.0, 5.5), M(bx - 2, 1.6, 4.8), M(bx + 2, 1.6, 1.6), M(bx + 6, 1.6, 1.6), u, 44); chalk(st, 'ROUTE 9', 960, 170, 110, T, wAt(214.6), {color: '#ffd36a'}); }},
	// 12 · «и он ведёт тебя по нему»: в кабине маленького автобуса дедушка за рулём, ребёнок рядом
	{a: tw(217.2), f: ({st, u, T}) => { mind(st, T, {}, 'break_close', [rbus(T), 1.6, 1.6]); const bx = rbus(T);
		cam(st, M(bx + 7, 2.2, 3.5), M(bx + 1, 1.5, 1.6), 38); chalk(st, 'STOP 1', 400, 200, 90, T, wAt(216.2)); }},
	// 13 · «пекарня» — фасад, вывеска-булка
	{a: tw(218.9), f: ({st, u, T}) => { mind(st, T, {}, 'overcast_break', [26, 2, -7]); baker(st, T, false); dolly(st, M(22, 1.5, 1.5), M(23.5, 1.6, 0.5), M(26, 2.4, -7.4), M(26, 2.3, -7.4), u, 44); }},
	// 14 · «фонтан»
	{a: tw(219.7), f: ({st, u, T}) => { mind(st, T, {umbrella: false}, 'overcast_break', [37, 1, -5.4]); orbit(st, FOUNT, 4.0, 1.6, -0.2, 0.4, u, 42, 0.8); }},
	// 15 · «школа со статуей»
	{a: tw(220.6), f: ({st, u, T}) => { mind(st, T, {sock: false}, 'overcast_break', [48, 2, -5.9]); dolly(st, M(46, 0.6, -2.0), M(47, 0.5, -2.6), M(48, 2.4, -5.9), M(48, 2.3, -5.9), u, 44); }},
	// 16 · «больница с часами, которые всегда отстают на 5 минут»
	{a: tw(222.0), f: ({st, u, T}) => { mind(st, T, {}, 'overcast_break', [58, 5, -7.4]); dolly(st, M(57, 3.4, -1.5), M(57.6, 4.6, -3.0), CLOCK, CLOCK, u, 38);
		chalk(st, '−5 MIN', 1450, 260, 110, T, wAt(224.2), {color: '#ff8a7a'}); }},
	// 17 · «положи трубу у пекарни — пекарь на ней играет»
	{a: tw(225.2), f: ({st, u, T}) => { mind(st, T, {}, 'break_close', [26, 1.6, -6.3]); const b = baker(st, T, T > 227.2);
		if (T < 227.0) show(st, 'trumpet', M(26.4, 1.6 - 0.6 * eOut(u * 2), -5.6), [0, -1.2, 0], 1.6);
		close(st, b, 2.2, u, {side: 0.5, fov: 38}); chalk(st, 'TRUMPET → BAKERY', 960, 180, 80, T, wAt(225.9)); }},
	// 18 · «зонт — в фонтан, вверх ногами, полный воды»
	{a: tw(228.2), f: ({st, u, T}) => { mind(st, T, {umbrella: T > 229.4}, 'break_close', [37, 1.2, -5.4]);
		if (T <= 229.4) show(st, 'umbrella', [FOUNT[0], 4.3 - 1.75 * eIn(pr(T, 228.2, 1.2)), FOUNT[2]], [PI, T * 2, 0], 1.1);
		dolly(st, M(39.5, 2.6, -2.6), M(39.0, 2.2, -3.2), M(37, 1.5, -5.4), M(37, 1.4, -5.4), u, 40); chalk(st, 'UMBRELLA → FOUNTAIN', 960, 180, 80, T, wAt(228.7)); }},
	// 19 · «носок — на голове статуи»
	{a: tw(231.7), f: ({st, u, T}) => { mind(st, T, {sock: T > 232.7}, 'break_close', [48, 2.3, -5.9]);
		if (T <= 232.7) show(st, 'sock', [STAT[0], 4.2 - 1.9 * eIn(pr(T, 231.7, 1.0)), STAT[2]], [0, T * 3, 0], 2.8);
		dolly(st, M(49.6, 2.0, -3.6), M(49.2, 2.2, -4.0), M(48, 2.3, -5.9), M(48, 2.35, -5.9), u, 36); chalk(st, 'SOCK → STATUE', 960, 900, 80, T, wAt(232.1)); }},
	// 20 · «чем страннее картинка, тем лучше держится»: пекарь дудит, пролетает автобус, голуби взлетают
	{a: tw(233.9), f: ({st, u, T}) => { mind(st, T, {}, 'overcast_break', [32, 1, -5]); baker(st, T, true);
		dolly(st, M(20, 5.5, 6), M(30, 7.0, 7), M(28, 1, -6), M(40, 1.5, -6), u, 46); chalk(st, 'WEIRDER = STICKIER', 960, 170, 90, T, wAt(234.6), {color: '#ffd36a'}); }},
	// 21 · «а вот чего ты пока не знаешь»: герой-подросток на кровати, дедушка уходит, гасит лампу
	{a: tw(236.6), f: ({st, u, T}) => { home(st, T, {fish: {mode: 'swim'}}); kidBed(st, T, {eye: 'dot', mouth: 'smile', look: [0.3, 0.2]});
		walk(st, 'grandpa', Hm(-1.6, 0, -0.8), Hm(0.4, 0, 0.9), u, T, {face: {eye: 'happy', mouth: 'smile'}}); cam(st, Hm(-2.8, 1.2, 2.2), Hm(-1.2, 1.0, 0.2), 46); }},
	// 22 · «учёные просканировали мозг лучших мнемонистов мира»: человек едет в сканер
	{a: tw(238.5), f: ({st, u, T}) => { lab(st, T, {}, [L_BRAIN + 6, 1.2, 0.8]); const p = lerp(2.6, 1.2, eIO(u));
		put(st, 'fanC', Lb(L_BRAIN + 6, 1.05, p + 0.4), {clip: 'LayToIdle', ct: 0, yaw: PI, face: {eye: 'closed', mouth: 'smile'}});
		dolly(st, Lb(L_BRAIN + 8.5, 2.2, 3.2), Lb(L_BRAIN + 8.0, 2.0, 2.4), Lb(L_BRAIN + 6, 1.3, 1.0), Lb(L_BRAIN + 6, 1.3, 0.6), u, 44); chalk(st, 'MEMORY CHAMPIONS', 960, 170, 90, T, wAt(241.4)); }},
	// 23 · «искали что-то особенное»: мозг под лупой (мел), подсветка мигает
	{a: tw(242.8), f: ({st, u, T}) => { lab(st, T, {spot: 0, brainSpin: T * 0.5}, [L_BRAIN, 1.6, 0]); orbit(st, Lb(L_BRAIN, 1.6, 0), 2.3, 0.6, 0.3, -0.3, u, 38);
		const q = st.ov.P(vv(Lb(L_BRAIN + 0.3, 1.8, 0.5))); st.ov.circle(q[0], q[1], 140, 140, eOut(pr(T, 243.0, 0.3)), {w: 10}); st.ov.chalk([[q[0] + 100, q[1] + 100], [q[0] + 240, q[1] + 240]], eOut(pr(T, 243.2, 0.3)), {w: 14}); }},
	// 24 · «нашли обычные мозги, обычный IQ»: монитор «IQ: NORMAL»
	{a: tw(245.0), f: ({st, u, T}) => { lab(st, T, {}, [L_BRAIN + 8, 1.6, 0.4]); dolly(st, Lb(L_BRAIN + 7.0, 1.7, 2.4), Lb(L_BRAIN + 7.3, 1.65, 2.0), Lb(L_BRAIN + 8.2, 1.6, 0.4), Lb(L_BRAIN + 8.2, 1.6, 0.4), u, 36);
		chalk(st, 'NORMAL', 600, 260, 120, T, wAt(245.5)); }},
	// 25 · «и 9 из 10 использовали именно этот трюк»: 10 фигурок мелом, 9 загораются автобусиками
	{a: tw(247.6), f: ({st, u, T}) => { lab(st, T, {spot: 1}, [L_BRAIN, 1.6, 0]); orbit(st, Lb(L_BRAIN, 1.6, 0), 3.4, 0.8, 0.6, 1.0, u, 40);
		for (let i = 0; i < 10; i++) { const x = 380 + i * 128, y = 860; const p = eOut(pr(T, 248.0 + i * 0.12, 0.25)); const on = i < 9;
			st.ov.circle(x, y - 70, 22, 22, p, {w: 6, color: on ? '#ffd36a' : '#f4f0e8'}); st.ov.chalk([[x, y - 48], [x, y], [x - 25, y + 40]], p, {w: 6, color: on ? '#ffd36a' : '#f4f0e8'}); st.ov.chalk([[x, y], [x + 25, y + 40]], p, {w: 6, color: on ? '#ffd36a' : '#f4f0e8'}); }
		chalk(st, '9 / 10', 960, 180, 140, T, wAt(247.6), {color: '#ffd36a'}); }},
	// 26 · «он компостирует билет и прикалывает на стену»
	{a: tw(251.6), f: ({st, u, T}) => { home(st, T, {tickets: 0, empty: 1}); const tp = ticketPos(1);
		const g = stand(st, 'grandpa', Hm(tp[0] + 0.15, 0, tp[2] + 0.55), PI, T, 'idle', {pre: (c) => { c.arm('R', ry(-0.1, 0.3, 0.95, PI), ry(-0.05, 0.45, 0.9, PI)); c.hand('R', 'grip'); }}); gpaGlasses(st, g);
		const hp = g.handPos('R'); const k = eOut(pr(T, 252.6, 0.8)); show(st, 'ticket', [lerp(hp.x, 2200 + tp[0], k), lerp(hp.y, tp[1], k), lerp(hp.z, tp[2] + 0.012, k)], [0, 0, 0]);
		if (T < 252.6) show(st, 'punch', [hp.x + 0.1, hp.y, hp.z + 0.05], [0, PI / 2, 0], 1.4);
		dolly(st, Hm(tp[0] + 1.6, 1.6, tp[2] + 1.8), Hm(tp[0] + 1.1, 1.7, tp[2] + 1.3), Hm(tp[0] + 0.2, 1.7, tp[2]), Hm(tp[0], 1.9, tp[2]), u, 40); }},
	// 27 · «завтра — ещё один. Вот и всё правило»
	{a: tw(254.9), f: ({st, u, T}) => { home(st, T, {tickets: 1, empty: 1}); const tp = ticketPos(2); const g = stand(st, 'grandpa', Hm(-1.4, 0, -1.4), PI + 0.6, T, 'talk'); gpaGlasses(st, g);
		kidBed(st, T, {eye: 'happy', mouth: 'smile'}); dolly(st, Hm(-0.4, 1.4, 0.4), Hm(-0.6, 1.4, 0.2), Hm(tp[0], tp[1], tp[2]), Hm(tp[0], tp[1] - 0.2, tp[2]), u, 44);
		chalk(st, '+1 TOMORROW', 1400, 220, 90, T, wAt(255.3)); }},
	// 28 · «на одну вещь больше, чем вчера»: дедушка поднимает палец; внук повторяет жест
	{a: tw(257.8), f: ({st, u, T}) => { home(st, T, {tickets: 1}); const k = kidBed(st, T, {eye: 'happy', mouth: 'grin'}); close(st, k, 1.1, u, {side: 0.1});
		chalk(st, 'ONE MORE', 1420, 260, 120, T, wAt(258.6), {color: '#ffd36a'}); }},
	// 29 · «один билет на каждый день»
	{a: tw(259.7), f: ({st, u, T}) => { home(st, T, {tickets: 3, empty: 0}); const tp = ticketPos(2); dolly(st, Hm(tp[0] + 0.15, tp[1] + 0.05, tp[2] + 0.4), Hm(tp[0] + 0.05, tp[1], tp[2] + 0.3), Hm(tp[0], tp[1], tp[2]), Hm(tp[0], tp[1], tp[2]), u, 34); }},
	// ===== лестница дней =====
	// 30 · «День 1. Одна вещь. Имя твоей рыбки»
	{a: tw(261.6), f: ({st, u, T}) => { wall(st, T, u, 1, 1, wAt(261.6)); chalk(st, 'BANANA', 1450, 300, 110, T, wAt(263.4), {color: '#ffd36a'}); }},
	{a: tw(263.4), f: ({st, u, T}) => { home(st, T, {fish: {mode: 'turn'}}); dolly(st, Hm(H_BOWL[0] + 0.7, 1.1, H_BOWL[2] + 0.55), Hm(H_BOWL[0] + 0.5, 1.0, H_BOWL[2] + 0.4), Hm(H_BOWL[0], 0.98, H_BOWL[2]), Hm(H_BOWL[0], 0.96, H_BOWL[2]), u, 32); }},
	// 31 · «День 5»: труба, зонт, носок, ключ, уточка — вещи по очереди падают на кровать
	{a: tw(265.0), f: ({st, u, T}) => { wall(st, T, u, 5, 5, wAt(265.0)); }},
	...([[266.1, 'trumpet', 'TRUMPET'], [266.8, 'umbrella', 'UMBRELLA'], [267.6, 'sock', 'SOCK'], [268.3, 'key', 'KEY'], [268.9, 'duck', 'DUCK']] as [number, string, string][]).map(([t0, it, nm], i): Shot => ({a: tw(t0), f: ({st, u, T}) => {
		home(st, T, {tickets: 5}); const p = Hm(H_BED[0] - 0.3 + i * 0.25, 0.62, H_BED[1] + 0.1); const k = clamp(u * 5);
		ITEMS2(st, i, p, k); cam(st, [p[0] + 0.5 * (i % 2 ? 1 : -1), 1.25, p[2] - 1.0], [p[0], 0.65, p[2]], 36); chalk(st, nm, 960, 880, 90, T, wAt(t0), {color: '#ffd36a'}); void it; }})),
	// 32 · «Банан пускает один пузырь»
	{a: tw(269.9), f: ({st, u, T}) => { home(st, T, {fish: {mode: 'swim'}}); const bp = [2200 + H_BOWL[0], H_BOWL[1] + 0.2 + eOut(u) * 0.25, H_BOWL[2]];
		show(st, 'bubble', bp, [0, 0, 0], 0.03 + 0.02 * eOut(u)); cam(st, Hm(H_BOWL[0] + 0.55, 1.05, H_BOWL[2] + 0.4), Hm(H_BOWL[0], 1.0, H_BOWL[2]), 30); }},
	// 33 · «День 10, 10 вещей: расписание твоей остановки»
	{a: tw(271.8), f: ({st, u, T}) => { wall(st, T, u, 10, 10, wAt(271.8)); }},
	{a: tw(273.9), f: ({st, u, T}) => { st.lightShot('sunset_side_long', {focus: vv(Tn(T_STOP[0], 1.5, T_STOP[1]))}); useTown(st, T); townState(T, {});
		stand(st, 'you', Tn(T_STOP[0] + 0.6, 0.12, T_STOP[1] - 0.6), PI * 0.9, T, 'nod', {...KID, look: Tn(T_STOP[0] + 1.2, 1.5, T_STOP[1] - 1.43)});
		dolly(st, Tn(T_STOP[0] + 2.4, 1.6, T_STOP[1] + 1.2), Tn(T_STOP[0] + 1.9, 1.55, T_STOP[1] + 0.6), Tn(T_STOP[0] + 1.2, 1.5, T_STOP[1] - 1.43), Tn(T_STOP[0] + 1.2, 1.5, T_STOP[1] - 1.43), u, 38);
		chalk(st, '7:02 · 7:12 · 7:22 …', 960, 180, 80, T, wAt(274.2)); }},
	// 34 · «День 30: каждый в классе и их питомцы»
	{a: tw(276.0), f: ({st, u, T}) => { wall(st, T, u, 30, 30, wAt(276.0)); }},
	{a: tw(277.2), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(In(I_CAF, 1, 0))}); useInside(st, T); insideState(T, {});
		const kids = [['kidNext', 'DOG'], ['brother', 'PICKLE?'], ['fanB', 'HAMSTER'], ['girl', 'CAT']]; kids.forEach(([id, pet], i) => { const p = In(I_CAF - 3.8 + i * 1.0, 0, 1.25); sit(st, id, p, PI, T, {s: 0.84, face: {eye: 'happy', mouth: 'smile'}}); chalkAt(st, pet, [p[0], 1.6, p[2]], 50, T, 277.6 + i * 0.3); });
		dolly(st, In(I_CAF - 2.5, 1.5, -1.6), In(I_CAF - 1.5, 1.4, -1.4), In(I_CAF - 2.5, 1.0, 1.3), In(I_CAF - 1.5, 1.0, 1.3), u, 44); }},
	// 35 · «День 50: меню столовой на весь год»
	{a: tw(279.9), f: ({st, u, T}) => { wall(st, T, u, 50, 50, wAt(279.9)); }},
	{a: tw(280.8), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(In(4.2, 1.9, -3.9))}); useInside(st, T); dolly(st, In(2.8, 1.8, -1.2), In(3.4, 1.85, -2.0), In(4.2, 1.9, -3.95), In(4.2, 1.9, -3.95), u, 40);
		chalk(st, '365 MENUS', 600, 240, 100, T, wAt(281.6)); }},
	// 36 · «повариха спрашивает у тебя, что на обед»
	{a: tw(283.3), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(In(0, 1.4, -2.6))}); useInside(st, T);
		const l = stand(st, 'lunchLady', In(CAF_COUNTER[0], 0, CAF_COUNTER[1] - 0.6), 0, T, 'talk', {face: {eye: 'dot', mouth: 'open', browY: 0.6}});
		const k = stand(st, 'you', In(CAF_COUNTER[0] + 0.2, 0, CAF_COUNTER[1] + 0.8), PI, T, 'talk', {...KID}); show(st, 'sandwich', In(CAF_COUNTER[0] + 0.1, 1.06, CAF_COUNTER[1] + 0.25), [0, 0.4, 0], 1.3);
		cam(st, In(CAF_COUNTER[0] + 1.4, 1.5, CAF_COUNTER[1] + 1.8), In(CAF_COUNTER[0], 1.3, CAF_COUNTER[1] - 0.2), 40); chalk(st, '"WHAT\'S FOR LUNCH?"', 960, 170, 80, T, wAt(284.4)); void l; void k; }},
	// 37 · «в голове маршрут 9 открыт»: город оживает — вывески зажигаются, жители на улице
	{a: tw(286.1), f: ({st, u, T}) => { mind(st, T, {}, 'overcast_break', [30, 1, -4]); baker(st, T, true);
		stand(st, 'fanA', M(31, 0.12, -5.2), 0.6, T, 'wave'); stand(st, 'fanC', M(34, 0.12, -5.0), -0.4, T, 'talk'); walk(st, 'host', M(20, 0.12, -5.3), M(24, 0.12, -5.3), u, T);
		dolly(st, M(16, 3.5, 6), M(22, 4.5, 7), M(26, 1.4, -5), M(34, 1.4, -5), u, 46); chalk(st, 'OPEN FOR BUSINESS', 960, 170, 90, T, wAt(287.8), {color: '#ffd36a'}); }},
	// 38 · «у пекарни пекарь играет на трубе»
	{a: tw(289.7), f: ({st, u, T}) => { mind(st, T, {}, 'break_close', [26, 1.6, -6]); const b = baker(st, T, true); close(st, b, 1.6, u, {side: -0.4, fov: 34}); }},
	// 39 · «у фонтана зонт наполняется водой»
	{a: tw(292.4), f: ({st, u, T}) => { mind(st, T, {}, 'break_close', [37, 1.4, -5.4]); dolly(st, M(38.4, 2.2, -4.0), M(38.0, 1.9, -4.4), M(37, 1.45, -5.4), M(37, 1.4, -5.4), u, 34);
		for (let i = 0; i < 12; i++) { const ph = (T * 1.4 + i / 12) % 1; const a = i * 0.52; const q = st.ov.P(V(FOUNT[0] + Math.cos(a) * 0.5 * ph, 1.5 + 0.6 * ph - ph * ph, FOUNT[2] + Math.sin(a) * 0.5 * ph)); if (q[2] > 0) st.ov.circle(q[0], q[1], 7, 7, 1, {w: 4, color: '#bfe8ff'}); } }},
	// 40 · «на каждой остановке что-то ждёт. Что-то странное. Что-то, что не забыть»: автобус мимо остановок
	{a: tw(295.1), f: ({st, u, T}) => { mind(st, T, {busX: lerp(18, 55, u)}, 'overcast_break', [36, 1, 0]); baker(st, T, true);
		dolly(st, M(18, 1.2, 5.5), M(50, 1.4, 5.5), M(24, 1.8, -3), M(56, 1.8, -3), u, 48); }},
	{a: tw(297.8), f: ({st, u, T}) => { mind(st, T, {}, 'break_close', [48, 2.3, -5.9]); dolly(st, M(49, 2.6, -3.8), M(48.6, 2.4, -4.3), M(48, 2.3, -5.9), M(48, 2.3, -5.9), u, 34); chalk(st, 'WEIRD', 1450, 260, 110, T, wAt(297.8)); }},
	{a: tw(299.0), f: ({st, u, T}) => { mind(st, T, {}, 'overcast_break', [37, 1, -5]); orbit(st, FOUNT, 3.4, 1.4, 1.2, 0.6, u, 40, 1.0); chalk(st, "CAN'T FORGET", 960, 180, 100, T, wAt(299.8), {color: '#ffd36a'}); }},
];
function ITEMS2(st: any, i: number, p: number[], k: number) {
	const it = ['trumpet', 'umbrella', 'sock', 'key', 'duck'][i]; const y = p[1] + (1 - k * k) * 0.45;   // быстрое падение с ускорением, а не зависание
	show(st, it, [p[0], y, p[2]], it === 'umbrella' ? [0, 0, PI / 2] : it === 'key' ? [-PI / 2, 0, i] : [0, i, 0], it === 'umbrella' ? 0.5 : 1.2);
	for (let j = 0; j < i; j++) { const jt = ['trumpet', 'umbrella', 'sock', 'key', 'duck'][j]; show(st, jt, [p[0] - (i - j) * 0.25, p[1], p[2]], jt === 'umbrella' ? [0, 0, PI / 2] : jt === 'key' ? [-PI / 2, 0, j] : [0, j, 0], jt === 'umbrella' ? 0.5 : 1.2); }
}
export const act6: Shot[] = S.map(driftWrap({})).map(qaWrap);
void lookAt; void yawTo; void eIn; void inHand; void FACES; void put;
