// АКТ 8 (407–503,3 с): день 450 — записки дедушки (кот!), город в голове растёт, чемпион по ТВ и билборд, диван,
// золотой конверт, полуфинал, 200 чисел, «Banana?», город гаснет, проигрыш на 1, клип снова, «Which stop, son?», врач, лифт, пустые гвозди, Банан не ест.
import type {Shot} from './common';
import {driftWrap} from './drift';
import {qaWrap} from './qa';
import {tw, wAt, stand, walk, sit, orbit, dolly, close, day, chalk, V, clamp, lerp, eOut, eIn, eIO, back, PI, pr, ry, put, cam, FACES, blinkAt, talk} from './kit2';
import type {Char} from './kit2';
import {useStudio, studioState, HOST_POS, SEAT} from '../film/sets/studio';
import {host, micAt, hero, champ} from '../film/rig';
import {useMind, mindState} from '../film/sets/mind';
import {useHome, homeState, ticketPos, H_WALL, H_BOWL, H_COUCH, H_TV, H_FRIDGE, H_DOOR} from '../film/sets/home';
import {useTown, townState} from '../film/sets/town';
import {useInside, insideState, I_HOSP, ELEV, DOC_POS} from '../film/sets/inside';
import {show, inHand} from '../film/props2';
import {daySign} from './daysign';
import {KS, KH} from './common';

const F = (x: number, y: number, z: number) => [1000 + x, y, z];
const M = (x: number, y: number, z: number) => [1400 + x, y, z];
const Hm = (x: number, y: number, z: number) => [2200 + x, y, z];
const Tn = (x: number, y: number, z: number) => [2600 + x, y, z];
const In = (x: number, y: number, z: number) => [3000 + x, y, z];
const vv = (p: number[]) => V(p[0], p[1], p[2]);
const KID = {s: KS, head: KH};
function home(st: any, T: number, o: any = {}, light: any = 'interior_day', f = [4, 1.2, -1]) { st.lightShot(light, {focus: vv(Hm(f[0], f[1], f[2]))}); const L = useHome(st, T); homeState(T, {tickets: 450, ...o}); return L; }
function mind(st: any, T: number, o: any = {}, light: any = 'overcast_break', f = [0, 0, 0]) { st.lightShot(light, {focus: vv(M(f[0], f[1], f[2])), expo: 1.05}); const L = useMind(st, T); mindState(T, {freeze: 1, ...o}); return L; }
/** полуфинал: та же студия, счёт на экране */
function semi(st: any, T: number, light: any = 'sunset_front_warm', focus = [0, 1.2, 0], s: any = {}) {
	st.lightShot(light, {focus: vv(F(focus[0], focus[1], focus[2]))});
	const L = useStudio(st, T); studioState(st, T, {heroCount: '450', champCount: 'IQ 162', screen: {mode: 'logo'}, beams: 1, onair: 1, ...s}); return L;
}
const GPA_ROW = F(SEAT[0] - 1.0, 0, SEAT[1] + 0.1);
/** дедушка в первом ряду; grip — сжимает кепку обеими руками */
function gpaRow(st: any, T: number, grip = 0, face: any = {}) {
	const g = sit(st, 'grandpa', GPA_ROW, PI, T, {face: {eye: 'dot', mouth: 'smile', blink: blinkAt(T, 6), ...face}, pre: grip > 0 ? (c: Char) => {
		const sq = 0.03 * Math.sin(T * 20) * grip; c.arm('R', ry(-0.25, 0.75, 0.45, PI), ry(-0.06 + sq, 1.05, 0.25, PI)); c.arm('L', ry(0.25, 0.75, 0.45, PI), ry(0.06 - sq, 1.05, 0.25, PI)); c.hand('L', 'fist'); c.hand('R', 'fist'); } : undefined});
	if (grip > 0) { const hp = g.handPos('L').add(g.handPos('R')).multiplyScalar(0.5); show(st, 'capT', [hp.x, hp.y - 0.04, hp.z - 0.05], [1.2, PI, 0], 1.3 - 0.15 * grip); }
	return g;
}
function laughRow(st: any, T: number) {
	[['fanA', 0], ['fanB', 1], ['fanC', 2], ['guard', 3.1], ['cam1', 4.0]].forEach(([id, dx], i) => sit(st, id as string, F(SEAT[0] + (dx as number), 0, SEAT[1] + 0.1), PI, T, {act: 'laugh', s: id === 'fanB' ? 0.86 : 1, ct: T + i}));
}
const NOTE = (st: any, key: string, p: number[], rot: number[] = [0, 0, 0], s = 1) => show(st, key, p, rot, s);

const S: Shot[] = [
	// 0 · «День 450»
	{a: tw(407.1), f: ({st, u, T}) => { home(st, T, {}, 'interior_day', [-1, 1.5, -2.5]); const tp = ticketPos(449);
		day(st, 450, Hm(-0.2, 0.55, H_WALL.z + 0.05), 0, T, wAt(407.1), 0.5); dolly(st, Hm(tp[0] + 0.6, 1.5, 0.2), Hm(tp[0], 1.45, -0.6), Hm(tp[0], tp[1], H_WALL.z), Hm(tp[0] - 0.2, tp[1], H_WALL.z), u, 46); }},
	// 1 · «дедушка начинает оставлять записки»: он клеит стикер, язык прикушен от усердия
	{a: tw(408.7), f: ({st, u, T}) => { home(st, T, {}, 'interior_day', [H_FRIDGE[0], 1.4, H_FRIDGE[1]]); const g = stand(st, 'grandpa', Hm(H_FRIDGE[0] - 0.7, 0, H_FRIDGE[1] + 0.6), -0.9, T, 'idle', {face: {eye: 'dot', mouth: 'smirk', look: [0.3, 0]},
			pre: (c) => { c.arm('R', ry(0.1, 0.4, 0.6, -0.9), ry(0.15, 0.6 + 0.04 * Math.sin(T * 6), 0.65, -0.9)); }});
		NOTE(st, 'noteFridge', Hm(H_FRIDGE[0] - 0.36, 1.45, H_FRIDGE[1] + 0.31), [0, -PI / 2 + 0.3, 0.05]); close(st, g, 1.7, u, {side: -0.6}); chalk(st, 'NOTES', 1450, 200, 90, T, wAt(409.4)); }},
	// 2 · «на холодильнике»
	{a: tw(410.5), f: ({st, u, T}) => { home(st, T, {}, 'interior_day', [H_FRIDGE[0], 1.4, H_FRIDGE[1]]); NOTE(st, 'noteFridge', Hm(H_FRIDGE[0] - 0.36, 1.45, H_FRIDGE[1] + 0.31), [0, -PI / 2 + 0.3, 0.05]);
		cam(st, Hm(H_FRIDGE[0] - 1.6, 1.55, H_FRIDGE[1] + 1.4), Hm(H_FRIDGE[0] - 0.36, 1.45, H_FRIDGE[1] + 0.3), 34); }},
	// 3 · «на чайнике»
	{a: tw(411.5), f: ({st, u, T}) => { home(st, T, {}, 'interior_day', [4.6, 1.0, -2.3]); show(st, 'kettle', Hm(4.6, 0.93, -2.3), [0, 0.4, 0], 1.2); NOTE(st, 'noteKettle', Hm(4.6, 1.08, -2.18), [0, 0.4, 0], 0.8);
		cam(st, Hm(4.2, 1.25, -1.6), Hm(4.6, 1.02, -2.3), 30); }},
	// 4 · «на входной двери»
	{a: tw(412.4), f: ({st, u, T}) => { home(st, T, {}, 'interior_day', [H_DOOR[0], 1.4, H_DOOR[1]]); NOTE(st, 'noteDoor', Hm(H_DOOR[0] - 0.05, 1.5, H_DOOR[1] - 0.2), [0, -PI / 2, 0]);
		cam(st, Hm(H_DOOR[0] - 1.4, 1.5, H_DOOR[1] - 0.6), Hm(H_DOOR[0], 1.45, H_DOOR[1] - 0.2), 32); }},
	// 5 · «ключи» — ключи на крючке, к ним записка KEYS
	{a: tw(413.5), f: ({st, u, T}) => { home(st, T, {}, 'interior_day', [H_DOOR[0], 1.4, H_DOOR[1]]); show(st, 'key', Hm(H_DOOR[0] - 0.08, 1.3, H_DOOR[1] + 0.6), [0, -PI / 2, 0.2 * Math.sin(T * 3)], 2); show(st, 'hook', Hm(H_DOOR[0] - 0.02, 1.335, H_DOOR[1] + 0.6), [0, PI, 0], 1);   // ключ висит на крючке
		cam(st, Hm(H_DOOR[0] - 0.9, 1.35, H_DOOR[1] + 0.4), Hm(H_DOOR[0], 1.3, H_DOOR[1] + 0.6), 28); chalk(st, '"KEYS"', 1400, 260, 90, T, wAt(413.5)); }},
	// 6 · «на коте» — кот гордо проходит со стикером на боку
	{a: tw(414.3), f: ({st, u, T}) => { home(st, T, {}, 'interior_day', [3.6, 0.3, 0]); const x = lerp(5.0, 2.6, u); show(st, 'cat', Hm(x, 0, -0.6), [0, -PI / 2, 0], 1.6); NOTE(st, 'noteCat', Hm(x, 0.34, -0.49), [0, 0, 0.1], 0.9);
		cam(st, Hm(x + 0.3, 0.5, 0.7), Hm(x, 0.25, -0.6), 38); }},
	// 7 · «Кот.» — крупно записка CAT, кот моргает
	{a: tw(415.4), f: ({st, u, T}) => { home(st, T, {}, 'interior_day', [3.0, 0.3, 0]); show(st, 'cat', Hm(2.6, 0, -0.6), [0, -0.3, 0], 1.6); NOTE(st, 'noteCat', Hm(2.62, 0.34, -0.49), [0, 0, 0.1], 0.9);
		cam(st, Hm(2.7, 0.42, 0.2), Hm(2.62, 0.34, -0.55), 26); }},
	// 8 · «ты смеёшься»
	{a: tw(416.2), f: ({st, u, T}) => { home(st, T, {}, 'interior_day', [3.0, 1.0, 0.6]); const k = stand(st, 'you', Hm(3.3, 0, 1.0), -0.6, T, 'laugh', {...KID}); close(st, k, 1.3, u, {side: 0.5}); }},
	// 9 · «он — нет»: дедушка серьёзно, в очках, переклеивает записку
	{a: tw(417.2), f: ({st, u, T}) => { home(st, T, {}, 'interior_day', [4.2, 1.2, 0.2]); const g = stand(st, 'grandpa', Hm(4.3, 0, 0.3), PI / 2 + 0.6, T, 'idle', {face: {eye: 'dot', mouth: 'flat', brow: -0.2, blink: blinkAt(T, 2)}});
		close(st, g, 1.2, u, {side: -0.4}); }},
	// 10 · «в голове 47 остановок уже мало»: город — вид сверху, маршрут мигает
	{a: tw(418.4), f: ({st, u, T}) => { mind(st, T, {busX: -10 + (T - 418.4) * 3, growth: 0, routes: 1}); dolly(st, M(-30, 30, 30), M(-10, 34, 32), M(10, 0, 0), M(15, 0, 0), u, 50);
		chalk(st, '47', 960, 170, 140, T, wAt(419.8)); }},
	// 11 · «становятся 100»: кварталы вырастают из земли
	{a: tw(421.7), f: ({st, u, T}) => { mind(st, T, {busX: 0, growth: eOut(pr(T, 421.8, 1.2)), routes: 1}); orbit(st, M(5, 0, 25), 30, 18, 0.4, 0.7, u, 50, 0);
		chalk(st, '100', 960, 170, 140, T, wAt(421.7), {color: '#ffd36a'}); }},
	// 12 · «вторая линия»
	{a: tw(423.0), f: ({st, u, T}) => { mind(st, T, {busX: 0, growth: 1 + eOut(pr(T, 423.1, 1.0)), routes: 1}); dolly(st, M(20, 20, 0), M(25, 24, -10), M(0, 0, -30), M(0, 0, -34), u, 50); chalk(st, 'LINE 2', 960, 170, 90, T, wAt(423.4)); }},
	// 13 · «потом мост»
	{a: tw(424.2), f: ({st, u, T}) => { mind(st, T, {busX: 0, growth: 2, routes: 1}); dolly(st, M(-5, 3, -24), M(2, 3.5, -25), M(5, 1.5, -34), M(8, 1.5, -34), u, 46); }},
	// 14 · «целый район, которого никто не видит»: огромный облёт с гаванью
	{a: tw(425.2), f: ({st, u, T}) => { mind(st, T, {busX: -20 + (T - 425) * 4, growth: 2 + eOut(pr(T, 425.3, 1.2)), harbor: 1, routes: 1}); orbit(st, M(20, 0, 5), 70, 40, -0.6, -0.2, u, 46, 0);
		chalk(st, 'NOBODY ELSE CAN SEE', 960, 170, 80, T, wAt(426.6)); }},
	// 15 · «чемпион снова на ТВ»: телевизор в гостиной
	{a: tw(427.6), f: ({st, u, T}) => { home(st, T, {tv: 'champ', tvV: 5}, 'interior_day', [H_TV[0], 1.2, H_TV[1]]); dolly(st, Hm(H_TV[0], 1.3, H_TV[1] + 2.4), Hm(H_TV[0], 1.2, H_TV[1] + 1.4), Hm(H_TV[0], 1.1, H_TV[1]), Hm(H_TV[0], 1.1, H_TV[1]), u, 40); }},
	// 16 · «титул номер 5»
	{a: tw(429.7), f: ({st, u, T}) => { home(st, T, {tv: 'champ', tvV: 5}, 'interior_day', [H_TV[0], 1.2, H_TV[1]]); cam(st, Hm(H_TV[0] + 0.2, 1.15, H_TV[1] + 0.9), Hm(H_TV[0], 1.1, H_TV[1]), 34);
		chalk(st, 'TITLE #5', 960, 160, 100, T, wAt(429.9), {color: '#ffd36a'}); }},
	// 17 · «билборд над шоссе»: огромная вывеска над улицей, герой идёт мимо крошечный
	{a: tw(431.0), f: ({st, u, T}) => { st.lightShot('sunset_side_long', {focus: vv(Tn(30, 4, -3))}); useTown(st, T); townState(T, {busX: lerp(10, 40, u)});
		daySign(st, '11 HOURS A DAY · NO EXCUSES', vv(Tn(30, 6.5, -4)), 0, 7.5, {prog: 1, swing: 0.01}); walk(st, 'you', Tn(26, 0.12, -4.4), Tn(28, 0.12, -4.4), u, T, {...KID});
		dolly(st, Tn(22, 1.2, 4), Tn(24, 1.4, 3.5), Tn(29, 5.5, -4), Tn(30, 6, -4), u, 50); }},
	// 18 · «11 часов в день»: циферблат мелом
	{a: tw(432.8), f: ({st, u, T}) => { home(st, T, {tv: 'champ', tvV: 11}, 'interior_day', [H_TV[0], 1.2, H_TV[1]]); cam(st, Hm(H_TV[0] - 0.4, 1.2, H_TV[1] + 1.2), Hm(H_TV[0], 1.1, H_TV[1]), 36);
		st.ov.circle(1500, 360, 130, 130, 1, {w: 8}); st.ov.chalk([[1500, 360], [1500 + Math.sin(T * 9) * 100, 360 - Math.cos(T * 9) * 100]], 1, {w: 7, color: '#ff8a7a'}); chalk(st, '11 h', 1500, 560, 80, T, wAt(432.8)); }},
	// 19 · «никаких оправданий»
	{a: tw(434.1), f: ({st, u, T}) => { home(st, T, {tv: 'champ', tvV: 11}, 'interior_day', [H_TV[0], 1.2, H_TV[1]]); cam(st, Hm(H_TV[0] + 0.1, 1.12, H_TV[1] + 0.6), Hm(H_TV[0], 1.1, H_TV[1]), 30); chalk(st, 'NO EXCUSES', 960, 900, 80, T, wAt(434.1)); }},
	// 20 · «ты смотришь с дивана»
	{a: tw(435.2), f: ({st, u, T}) => { home(st, T, {tv: 'champ', tvV: 11}, 'interior_day', [H_COUCH[0], 1, H_COUCH[1]]); const k = sit(st, 'you', Hm(H_COUCH[0], 0, H_COUCH[1]), PI, T, {...KID, face: {eye: 'half', mouth: 'flat', lidLow: 0.3}});
		cam(st, Hm(H_COUCH[0] - 0.6, 1.0, H_COUCH[1] - 1.6), Hm(H_COUCH[0], 0.9, H_COUCH[1]), 40); void k; }},
	// 21 · «Банан смотрит из аквариума» — с тем же выражением
	{a: tw(437.0), f: ({st, u, T}) => { home(st, T, {tv: 'champ', fish: {mode: 'freeze'}}, 'interior_day', [H_BOWL[0], 1.0, H_BOWL[2]]); cam(st, Hm(H_BOWL[0] + 0.55, 1.0, H_BOWL[2] + 0.35), Hm(H_BOWL[0], 0.92, H_BOWL[2]), 30); }},
	// 22 · «День 500. Золотой конверт»: конверт под дверью
	{a: tw(438.8), f: ({st, u, T}) => { home(st, T, {tickets: 500}, 'interior_day', [H_DOOR[0], 0.4, H_DOOR[1]]); show(st, 'envelope', Hm(H_DOOR[0] - 0.3 - eOut(pr(T, 439.2, 0.5)) * 0.5, 0.02, H_DOOR[1]), [0, 0.4, 0], 1.6);
		cam(st, Hm(H_DOOR[0] - 1.6, 0.6, H_DOOR[1] + 0.4), Hm(H_DOOR[0] - 0.6, 0.05, H_DOOR[1]), 34); chalk(st, 'DAY 500', 600, 200, 90, T, wAt(438.8)); }},
	// 23 · «полуфинал»: конверт в руках, блестит
	{a: tw(441.2), f: ({st, u, T}) => { home(st, T, {tickets: 500}, 'interior_day', [5, 1.2, 1]); const k = stand(st, 'you', Hm(5.4, 0, 1.0), -PI / 2, T, 'idle', {...KID, face: {eye: 'wide', mouth: 'o'}, pre: (c) => { c.arm('R', ry(-0.2, 0.7, 0.4, -PI / 2), ry(-0.1, 0.9, 0.35, -PI / 2)); c.arm('L', ry(0.2, 0.7, 0.4, -PI / 2), ry(0.1, 0.9, 0.35, -PI / 2)); c.hand('L', 'grip'); c.hand('R', 'grip'); }});
		const hp = k.handPos('L').add(k.handPos('R')).multiplyScalar(0.5); show(st, 'envelope', [hp.x, hp.y + 0.05, hp.z], [0, -PI / 2, 0], 1.6); close(st, k, 1.1, u, {side: 0.3}); chalk(st, 'SEMI-FINAL', 960, 170, 100, T, wAt(441.2), {color: '#ffd36a'}); }},
	// 24 · «та же студия»
	{a: tw(442.3), f: ({st, u, T}) => { const L = semi(st, T, 'sunset_front_warm', [0, 1.5, 3]); laughRow(st, T); host(st, L, T, 'present'); dolly(st, F(0, 4, 12), F(0, 3, 10), F(0, 1.2, 0), F(0, 1.2, 0), u, 50); void L; }},
	// 25 · «ты против него»: два подиума, раздельный кадр
	{a: tw(443.5), f: ({st, u, T}) => { const L = semi(st, T); hero(st, L, T, 'stand', {face: {mouth: 'flat'}}); champ(st, L, T, 'smug'); orbit(st, F(0, 1.2, -1), 6, 1.5, -0.3, 0.3, u, 46, 1.3); chalk(st, 'VS', 960, 300, 140, T, wAt(444.1), {color: '#ff8a7a'}); }},
	// 26 · «дедушка в первом ряду»
	{a: tw(445.3), f: ({st, u, T}) => { semi(st, T, 'sunset_front_warm', [SEAT[0], 1, SEAT[1]]); const g = gpaRow(st, T, 0, {eye: 'happy', mouth: 'grin'}); close(st, g, 1.5, u, {side: 0.3}); }},
	// 27 · «кепка на голове»: он поправляет её за козырёк
	{a: tw(447.0), f: ({st, u, T}) => { semi(st, T, 'sunset_front_warm', [SEAT[0], 1, SEAT[1]]); const g = gpaRow(st, T, 0, {eye: 'dot', mouth: 'smirk'}); const h = g.headPos(); cam(st, [h.x - 0.3, h.y + 0.1, h.z - 0.7], [h.x, h.y + 0.05, h.z], 30); chalk(st, 'CAP ON', 1450, 220, 80, T, wAt(447.0)); }},
	// 28 · «раунд 1 — идеально»
	{a: tw(447.7), f: ({st, u, T}) => { const L = semi(st, T, 'sunset_front_warm', [0, 1.2, 0], {screen: {mode: 'count', v: 1}}); hero(st, L, T, 'recite', {k: u}); cam(st, F(-2.2, 1.6, 3.5), F(-1.5, 1.3, 0), 40); chalk(st, 'ROUND 1', 960, 160, 90, T, wAt(447.7)); if (T > wAt(448.8)) chalk(st, '✓ PERFECT', 960, 900, 80, T, wAt(448.8), {color: '#7ae87a'}); }},
	// 29 · «раунд 2 — идеально»
	{a: tw(449.7), f: ({st, u, T}) => { const L = semi(st, T, 'sunset_front_warm', [0, 1.2, 0], {screen: {mode: 'count', v: 2}}); champ(st, L, T, 'arms'); hero(st, L, T, 'recite', {k: u}); orbit(st, F(0, 1.2, -1), 7, 2, 0.4, 0.1, u, 44, 1.3); chalk(st, 'ROUND 2', 960, 160, 90, T, wAt(449.7)); if (T > wAt(450.6)) chalk(st, '✓ PERFECT', 960, 900, 80, T, wAt(450.6), {color: '#7ae87a'}); }},
	// 30 · «последний раунд. 200 чисел»
	{a: tw(451.6), f: ({st, u, T}) => { const L = semi(st, T, 'sunset_front_warm', [0, 2, -4], {screen: {mode: 'count', v: 200}}); host(st, L, T, 'present'); dolly(st, F(0, 2, 6), F(0, 2.8, 3), F(0, 3, -6), F(0, 3.4, -7), u, 48); chalk(st, 'FINAL ROUND · 200', 960, 160, 90, T, wAt(451.6), {color: '#ffd36a'}); }},
	// 31 · «мелькают как окна поезда»: числа летят с размытием, отражения бегут по лицу героя
	{a: tw(453.9), f: ({st, u, T}) => { const n = 1 + Math.floor((T - 453.9) * 14); const L = semi(st, T, 'sunset_front_warm', [0, 1.2, 0], {screen: {mode: 'count', v: 1000 + n * 37 % 9000}}); const h = hero(st, L, T, 'look', {face: {eye: 'dot', mouth: 'flat', blink: 0}});
		close(st, h, 0.9, u, {side: 0.2}); for (let i = 0; i < 5; i++) { const x = ((T * 2200 + i * 420) % 2300) - 200; st.ov.text(String((n * 13 + i * 71) % 1000), x, 140 + i * 30, 60, {color: 'rgba(255,211,106,0.55)'}); } }},
	// 32 · «ты их паркуешь»: в голове автобус несётся, числа садятся на остановки
	{a: tw(456.0), f: ({st, u, T}) => { mind(st, T, {busX: -30 + (T - 456) * 14, growth: 3, routes: 1}); const bx = -30 + (T - 456) * 14; dolly(st, M(bx - 6, 2.5, 6), M(bx - 4, 2.5, 6), M(bx + 4, 1.2, 1.6), M(bx + 6, 1.2, 1.6), u, 50);
		for (let i = 0; i < 6; i++) chalk(st, String(37 + i * 113), 300 + i * 250, 300 + (i % 2) * 80, 60, T, 456.2 + i * 0.15); }},
	// 33 · «номер 100»
	{a: tw(457.3), f: ({st, u, T}) => { const L = semi(st, T, 'sunset_front_warm', [0, 1.2, 0], {screen: {mode: 'count', v: 100}}); hero(st, L, T, 'recite', {k: u}); champ(st, L, T, 'sweat'); cam(st, F(1.5, 1.6, 4), F(0, 1.3, 0), 40); chalk(st, '#100', 960, 160, 110, T, wAt(457.3)); }},
	// 34 · «номер 150»: у чемпиона сжимается кулак
	{a: tw(458.7), f: ({st, u, T}) => { const L = semi(st, T, 'sunset_front_warm', [0, 1.2, 0], {screen: {mode: 'count', v: 150}}); const c = champ(st, L, T, 'grip'); close(st, c, 1.3, u, {side: -0.4}); chalk(st, '#150', 960, 160, 110, T, wAt(458.7), {color: '#ffd36a'}); }},
	// 35 · «дедушка сжимает кепку обеими руками»
	{a: tw(460.7), f: ({st, u, T}) => { semi(st, T, 'sunset_front_warm', [SEAT[0], 1, SEAT[1]]); const g = gpaRow(st, T, 1, {eye: 'wide', mouth: 'gritted', sweat: 1, blink: 0}); g.head.rotation.x += 0;
		const hp = g.handPos('L'); cam(st, [hp.x - 0.4, hp.y + 0.35, hp.z - 1.1], [hp.x + 0.1, hp.y + 0.15, hp.z], 36); }},
	// 36 · «тогда чемпион наклоняется к микрофону»: медленный наезд
	{a: tw(463.6), f: ({st, u, T}) => { const L = semi(st, T, 'sunset_front_warm', [0, 1.2, 0], {screen: {mode: 'count', v: 187}}); const c = champ(st, L, T, 'smug', {turn: [0.25 * eOut(u), 0, 0]}); close(st, c, lerp(1.6, 0.8, eIO(u)), u, {side: -0.3});
		st.pipe.post.radial = 0.12 * u; }},
	// 37 · «Banana?»
	{a: tw(466.6), f: ({st, u, T}) => { const L = semi(st, T, 'sunset_front_warm', [0, 1.2, 0], {screen: {mode: 'count', v: 187}}); const c = champ(st, L, T, 'smug', {turn: [0.25, 0, 0], face: {mouth: 'o', talk: talk(T, 0.8)}}); const h = c.headPos();
		cam(st, [h.x + 0.4, h.y, h.z + 0.6], [h.x, h.y - 0.05, h.z], 26); chalk(st, '"BANANA?"', 960, 900, 110, T, wAt(466.6), {color: '#ffd36a'}); }},
	// 38 · «студия смеётся»
	{a: tw(467.8), f: ({st, u, T}) => { semi(st, T, 'sunset_front_warm', [SEAT[0] + 2, 1, SEAT[1]]); laughRow(st, T); gpaRow(st, T, 1, {eye: 'dot', mouth: 'frown'}); dolly(st, F(SEAT[0] - 1, 1.2, SEAT[1] - 2.5), F(SEAT[0] + 5, 1.2, SEAT[1] - 2.5), F(SEAT[0], 1, SEAT[1]), F(SEAT[0] + 4, 1, SEAT[1]), u, 40); }},
	// 39 · «тот же самый смех»: кадр раскалывается — слева прошлое (холодное), справа сейчас
	{a: tw(469.4), f: ({st, u, T}) => { semi(st, T, 'past_cold', [SEAT[0] + 2, 1, SEAT[1]]); laughRow(st, T); cam(st, F(SEAT[0] + 2, 1.1, SEAT[1] - 2.2), F(SEAT[0] + 2, 1.0, SEAT[1]), 44); st.pipe.post.radial = 0.15;
		chalk(st, '1000 DAYS AGO = NOW', 960, 160, 80, T, wAt(469.6), {color: '#ff8a7a'}); }},
	// 40 · «в голове автобус глохнет»: дым из-под капота, автобус дёргается
	{a: tw(471.4), f: ({st, u, T}) => { const bx = 5 + eOut(clamp((T - 471.4) / 1.2)) * 3; mind(st, T, {busX: bx, busYaw: 0.04 * Math.sin(T * 30) * (1 - u), growth: 3, night: 0.6, lit: 1}, 'overcast_break', [bx, 1, 1.6]);
		dolly(st, M(bx - 5, 1.6, 5), M(bx - 4, 1.4, 4), M(bx + 2, 1.2, 1.6), M(bx + 2, 1.2, 1.6), u, 44); chalk(st, 'STALL', 1450, 220, 90, T, wAt(472.6), {color: '#ff8a7a'}); }},
	// 41 · «фонари гаснут — остановка за остановкой»
	{a: tw(473.8), f: ({st, u, T}) => { st.lightShot('night_blue', {focus: vv(M(0, 1, 0))}); useMind(st, T); mindState(T, {freeze: 1, busX: 8, night: 1, lit: 1 - eIn(clamp((T - 474.0) / 3)), growth: 3}); st.skyMat.uniforms.tint.value.set(0.18, 0.2, 0.4);
		dolly(st, M(40, 6, 8), M(36, 5, 8), M(0, 1, 0), M(-10, 1, 0), u, 50); }},
	// 42 · «ты проигрываешь на одно число»: экран 199 : 200
	{a: tw(476.9), f: ({st, u, T}) => { const L = semi(st, T, 'sunset_front_warm', [0, 1.2, 0], {screen: {mode: 'count', v: 199}, heroCount: '199', champCount: '200'}); const h = hero(st, L, T, 'look', {face: {eye: 'dot', mouth: 'flat', blink: 0}});
		champ(st, L, T, 'arms'); cam(st, F(0, 2.2, 6), F(0, 1.8, -2), 46); chalk(st, '199 : 200', 960, 900, 110, T, wAt(477.4), {color: '#ff8a7a'}); void h; }},
	// 43 · «Одно.» — палец-«единица» мелом, лицо героя
	{a: tw(478.9), f: ({st, u, T}) => { const L = semi(st, T, 'sunset_front_warm', [0, 1.2, 0], {heroCount: '199', champCount: '200'}); const h = hero(st, L, T, 'look', {face: {eye: 'dot', mouth: 'flat', blink: blinkAt(T, 3, 1.4)}}); close(st, h, 0.8, u, {side: 0.2});
		chalk(st, '1', 1500, 400, 220, T, wAt(478.9), {color: '#ff8a7a'}); }},
	// 44 · «клип снова расходится»: ТВ дома, клип с счётчиком
	{a: tw(479.7), f: ({st, u, T}) => { home(st, T, {tickets: 500, tv: 'clip', tvV: 11 + (T - 479.7) * 3}, 'interior_day', [H_TV[0], 1.2, H_TV[1]]); cam(st, Hm(H_TV[0] + 0.3, 1.15, H_TV[1] + 0.95), Hm(H_TV[0], 1.1, H_TV[1]), 34); }},
	// 45 · «Goldfish strikes again»: заголовок мелом, стикеры
	{a: tw(481.4), f: ({st, u, T}) => { home(st, T, {tickets: 500, tv: 'clip', tvV: 30}, 'interior_day', [H_TV[0], 1.2, H_TV[1]]); cam(st, Hm(H_TV[0] - 0.2, 1.12, H_TV[1] + 0.7), Hm(H_TV[0], 1.1, H_TV[1]), 30);
		chalk(st, '#GOLDFISH STRIKES AGAIN', 960, 900, 70, T, wAt(481.4), {color: '#ff8a7a'}); }},
	// 46 · «через три дня ты навещаешь дедушку»: больница, коридор
	{a: tw(483.3), f: ({st, u, T}) => { st.lightShot('cool_hosp', {focus: vv(In(I_HOSP, 1.3, 0))}); useInside(st, T); insideState(T, {}); walk(st, 'you', In(I_HOSP - 4, 0, 1), In(I_HOSP - 1.5, 0, 0.5), u, T, {...KID});
		sit(st, 'grandpa', In(I_HOSP + 1.2, 0, -1.6), -PI / 2, T, {face: {eye: 'dot', mouth: 'smile'}}); dolly(st, In(I_HOSP - 6, 1.6, 2.5), In(I_HOSP - 4, 1.5, 2.2), In(I_HOSP, 1, 0), In(I_HOSP + 1, 1, -1), u, 46); }},
	// 47 · «он улыбается. Вежливо.»
	{a: tw(485.2), f: ({st, u, T}) => { st.lightShot('cool_hosp', {focus: vv(In(I_HOSP + 1.2, 1, -1.6))}); useInside(st, T); const g = sit(st, 'grandpa', In(I_HOSP + 1.2, 0, -1.6), -PI / 2, T, {face: {eye: 'dot', mouth: 'smile', blink: blinkAt(T, 2)}});
		close(st, g, 1.1, u, {side: 0.3}); if (T > wAt(486.2)) chalk(st, 'POLITE', 1450, 220, 80, T, wAt(486.2)); }},
	// 48 · «Which stop, son?»
	{a: tw(487.5), f: ({st, u, T}) => { st.lightShot('cool_hosp', {focus: vv(In(I_HOSP + 1.2, 1, -1.6))}); useInside(st, T); const g = sit(st, 'grandpa', In(I_HOSP + 1.2, 0, -1.6), -PI / 2, T, {face: {eye: 'dot', mouth: 'smile', talk: talk(T, 0.6)}});
		const h = g.headPos(); cam(st, [h.x - 0.8, h.y, h.z + 0.4], [h.x, h.y, h.z], 30); chalk(st, '"WHICH STOP, SON?"', 960, 900, 80, T, wAt(487.5)); }},
	// 49 · «он не знает, кто ты»: герой — крупно, взгляд вниз
	{a: tw(488.5), f: ({st, u, T}) => { st.lightShot('cool_hosp', {focus: vv(In(I_HOSP - 0.4, 1, -1.2))}); useInside(st, T); const k = stand(st, 'you', In(I_HOSP - 0.4, 0, -1.2), PI / 2, T, 'idle', {...KID, face: {eye: 'sad', mouth: 'flat', look: [0, -0.4]}});
		close(st, k, lerp(1.3, 0.9, u), u, {side: -0.3}); }},
	// 50 · «врач говорит длинное слово»: слово мелом длиннее кадра
	{a: tw(490.2), f: ({st, u, T}) => { st.lightShot('cool_hosp', {focus: vv(In(DOC_POS[0], 1.3, DOC_POS[1]))}); useInside(st, T); const d = stand(st, 'doctor', In(DOC_POS[0], 0, DOC_POS[1]), PI / 2, T, 'talk');
		close(st, d, 1.4, u, {side: 0.4}); const s = 'NEURODEGENERATIVE…'; chalk(st, s, 1960 - u * 1800, 200, 90, T, wAt(490.6)); }},
	// 51 · «дедушка забывает его до лифта»: слово осыпается
	{a: tw(492.3), f: ({st, u, T}) => { st.lightShot('cool_hosp', {focus: vv(In(ELEV[0], 1.3, ELEV[1]))}); useInside(st, T); insideState(T, {elev: eOut(pr(T, 493.4, 1))});
		walk(st, 'grandpa', In(ELEV[0] - 2.5, 0, ELEV[1] + 1.6), In(ELEV[0], 0, ELEV[1] + 0.6), clamp(u * 1.3), T, {face: {eye: 'dot', mouth: 'smile'}}); cam(st, In(ELEV[0] - 3.5, 1.5, ELEV[1] + 4), In(ELEV[0] - 0.5, 1.2, ELEV[1]), 42);
		chalk(st, 'NEURO…', 960 + u * 200, 200 + eIn(u) * 400, 90 * (1 - eIn(u) * 0.7), T, wAt(492.3)); }},
	// 52 · «День 501. Нет билета»
	{a: tw(494.6), f: ({st, u, T}) => { home(st, T, {tickets: 500, empty: 1}, 'interior_day', [0.5, 1.5, -2.5]); const tp = ticketPos(500);
		day(st, 501, Hm(tp[0], 0.55, H_WALL.z + 0.05), 0, T, wAt(494.6), 0.5); dolly(st, Hm(tp[0] + 0.3, tp[1], -1.2), Hm(tp[0] + 0.1, tp[1], -1.8), Hm(tp[0], tp[1], H_WALL.z), Hm(tp[0], tp[1], H_WALL.z), u, 36); }},
	// 53 · «День 502. Нет билета»
	{a: tw(497.2), f: ({st, u, T}) => { home(st, T, {tickets: 500, empty: 2}, 'interior_day', [0.5, 1.5, -2.5]); const tp = ticketPos(501);
		day(st, 502, Hm(tp[0], 0.55, H_WALL.z + 0.05), 0, T, wAt(497.2), 0.5); cam(st, Hm(tp[0] - 0.2, tp[1] + 0.05, -1.6), Hm(tp[0], tp[1], H_WALL.z), 30); }},
	// 54 · «два пустых гвоздя»: макро, тень гвоздей
	{a: tw(499.8), f: ({st, u, T}) => { home(st, T, {tickets: 500, empty: 2}, 'lamp_night', [0.5, 1.5, -2.5]); const tp = ticketPos(500);
		dolly(st, Hm(tp[0] + 0.25, tp[1], H_WALL.z + 0.55), Hm(tp[0] + 0.15, tp[1], H_WALL.z + 0.4), Hm(tp[0] + 0.05, tp[1], H_WALL.z), Hm(tp[0] + 0.05, tp[1], H_WALL.z), u, 30); }},
	// 55 · «Банан перестаёт есть»: хлопья плавают сверху нетронутые
	{a: tw(501.7), f: ({st, u, T}) => { home(st, T, {tickets: 500, empty: 2, night: true, fish: {mode: 'freeze', k: 0.3}}, 'lamp_night', [H_BOWL[0], 1, H_BOWL[2]]);
		for (let i = 0; i < 7; i++) show(st, 'cookie', [2200 + H_BOWL[0] + Math.sin(i * 2.3) * 0.07, H_BOWL[1] + 0.31 + 0.004 * Math.sin(T * 2 + i), H_BOWL[2] + Math.cos(i * 1.7) * 0.07], [i, i, 0], 0.12);
		dolly(st, Hm(H_BOWL[0] + 0.7, 1.15, H_BOWL[2] + 0.45), Hm(H_BOWL[0] + 0.5, 1.05, H_BOWL[2] + 0.3), Hm(H_BOWL[0], 0.95, H_BOWL[2]), Hm(H_BOWL[0], 0.93, H_BOWL[2]), u, 32); }},
];
export const act8: Shot[] = S.map(driftWrap({})).map(qaWrap);
void micAt; void inHand; void back; void lerp; void FACES; void put; void H_COUCH;
