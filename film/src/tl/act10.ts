// АКТ 10 (593,2–722 с): дни 550–990. Булочка в 90-й раз, парикмахер из Лиссабона, шахматист, приложение автобусов упало,
// очередь у двери, шапка от транспортной компании, носок на статуе, город в голове с гаванью и кварталом дедушки, девочка и Пикл,
// чемпион 14 часов в сутки, глаз дёргается, карточки на полу автобуса, золотой конверт.
import type {Shot} from './common';
import {driftWrap} from './drift';
import {qaWrap} from './qa';
import {tw, wAt, stand, walk, sit, orbit, dolly, close, day, chalk, V, clamp, lerp, eOut, eIn, eIO, back, PI, pr, ry, put, cam, FACES, blinkAt, talk} from './kit2';
import type {Char} from './kit2';
import {useStudio, studioState} from '../film/sets/studio';
import {champ} from '../film/rig';
import {useMind, mindState} from '../film/sets/mind';
import {useHome, homeState, ticketPos, H_WALL, H_TV, H_DOOR} from '../film/sets/home';
import {useTown, townState, T_HOME, T_STOP, T_BARBER, T_CHESS, T_STATUE, T_MACHINE} from '../film/sets/town';
import {useBus9, bus9State, BSEATS, DRIVER} from '../film/sets/bus9';
import {useInside, insideState, I_CAF} from '../film/sets/inside';
import {show, inHand} from '../film/props2';
import {KS, KH} from './common';

const F = (x: number, y: number, z: number) => [1000 + x, y, z];
const M = (x: number, y: number, z: number) => [1400 + x, y, z];
const Hm = (x: number, y: number, z: number) => [2200 + x, y, z];
const Tn = (x: number, y: number, z: number) => [2600 + x, y, z];
const Bu = (x: number, y: number, z: number) => [1800 + x, y, z];
const In = (x: number, y: number, z: number) => [3000 + x, y, z];
const vv = (p: number[]) => V(p[0], p[1], p[2]);
const KID = {s: KS, head: KH};
function wall(st: any, T: number, u: number, n: number, a: number) {
	st.lightShot('interior_day', {focus: vv(Hm(-1, 1.5, -2.5))}); useHome(st, T); homeState(T, {tickets: n}); const tp = ticketPos(n - 1);
	day(st, n, Hm(tp[0], 0.55, H_WALL.z + 0.05), 0, T, a, 0.5);
	const cx = Math.min(tp[0], 0.1);   // у правого края стены камера упиралась в угол шкафа
	dolly(st, Hm(cx + 0.5, tp[1], -1.2), Hm(cx - 0.1, tp[1] + 0.1, -0.6), Hm(cx, tp[1], H_WALL.z), Hm(cx - 0.3, tp[1], H_WALL.z), u, 44);
}
function town(st: any, T: number, o: any = {}, light: any = 'sunset_side_long', f = [0, 1, 0]) { st.lightShot(light, {focus: vv(Tn(f[0], f[1], f[2]))}); const L = useTown(st, T); townState(T, {busX: NaN, ...o}); return L; }
function bus(st: any, T: number, o: any = {}, light: any = 'sunset_low_back') { st.lightShot(light, {focus: vv(Bu(1, 1.2, 0))}); const L = useBus9(st, T); bus9State(T, {speed: 1, ...o}); return L; }
const gpaDrive = (st: any, T: number, face: any = {}, turn?: number[]) => sit(st, 'grandpa', Bu(DRIVER[0] - 0.05, 0, DRIVER[1]), PI / 2, T, {clip: 'Driving_Loop', seatH: 0.57, turn, face: {eye: 'dot', mouth: 'smile', blink: blinkAt(T, 3), ...face}});
const KSEAT = BSEATS[24], CSEAT = BSEATS[13];
const kidRide = (st: any, T: number, face: any = {}) => sit(st, 'you', Bu(KSEAT[0], 0, KSEAT[1]), PI / 2, T, {...KID, seatH: 0.51, face: {eye: 'dot', mouth: 'smile', blink: blinkAt(T, 1), ...face}});
const BARB_CHAIR = Tn(T_BARBER[0], 0, T_BARBER[1]);

const S: Shot[] = [
	// 0 · «День 550»
	{a: tw(593.2), f: ({st, u, T}) => wall(st, T, u, 550, wAt(593.2))},
	// 1 · «дедушка рассказывает про булочку»: кухня, у него в руках булочка (обугленная), рисует руками
	{a: tw(594.9), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(Hm(4.4, 1.2, -1.6))}); useHome(st, T); homeState(T, {tickets: 550});
		const g = stand(st, 'grandpa', Hm(4.2, 0, -1.6), PI / 2 + 0.4, T, 'talk', {face: {eye: 'happy', mouth: 'grin', talk: talk(T, 0.8)}}); const b = inHand(st, 'bun', g, 'L', {s: 1.3}); b.traverse((o: any) => { if (o.material?.color && !o.userData.dark) { o.material = o.material.clone(); o.material.color.multiplyScalar(0.35); o.userData.dark = 1; } });
		stand(st, 'you', Hm(5.4, 0, -1.2), -PI / 2 - 0.3, T, 'idle', {...KID, face: {eye: 'dot', mouth: 'smile'}}); orbit(st, Hm(4.8, 1.2, -1.4), 2.3, 0.3, -0.75, -1.1, u, 42, 0); }},   // камера в комнате (раньше уезжала в стену — пустой бледный кадр)
	// 2 · «в 90-й раз»: счётчик мелом 88-89-90
	{a: tw(597.1), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(Hm(4.2, 1.4, -1.6))}); useHome(st, T); homeState(T, {tickets: 550}); const g = stand(st, 'grandpa', Hm(4.2, 0, -1.6), PI / 2 + 0.4, T, 'talk', {face: {eye: 'happy', mouth: 'grin', talk: talk(T, 0.8)}});
		close(st, g, 1.3, u, {side: 0.5}); const n = Math.min(90, 87 + Math.floor((T - 597.1) * 2.2)); chalk(st, `× ${n}`, 1450, 220, 110, T, wAt(597.1), {color: '#ffd36a'}); }},
	// 3 · «ты смеёшься, как в первый раз»
	{a: tw(598.6), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(Hm(5.4, 1.2, -1.2))}); useHome(st, T); homeState(T, {tickets: 550}); const k = stand(st, 'you', Hm(5.4, 0, -1.2), -PI / 2 - 0.3, T, 'laugh', {...KID}); close(st, k, 1.2, u, {side: -0.4}); }},
	// 4 · «теперь вы оба это делаете»: оба хохочут, вид из-за чайника
	{a: tw(600.2), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(Hm(4.8, 1.2, -1.4))}); useHome(st, T); homeState(T, {tickets: 550}); stand(st, 'grandpa', Hm(4.2, 0, -1.6), PI / 2 + 0.4, T, 'laugh'); stand(st, 'you', Hm(5.4, 0, -1.2), -PI / 2 - 0.3, T, 'laugh', {...KID});
		show(st, 'kettle', Hm(4.75, 0.93, -2.25), [0, 0.4, 0], 1.2); cam(st, Hm(4.8, 1.35, 0.7), Hm(4.8, 1.15, -1.4), 44); }},
	// 5 · «День 600. Парикмахер из Лиссабона»
	{a: tw(601.7), f: ({st, u, T}) => wall(st, T, u, 600, wAt(601.7))},
	{a: tw(602.8), f: ({st, u, T}) => { town(st, T, {}, 'interior_day', [T_BARBER[0], 1.2, T_BARBER[1]]); sit(st, 'you', BARB_CHAIR, 0, T, {...KID, seatH: 0.6, face: {eye: 'dot', mouth: 'smile'}});
		const b = stand(st, 'barber', Tn(T_BARBER[0] + 0.5, 0, T_BARBER[1] - 0.6), -0.6, T, 'talk', {pre: (c) => { c.arm('R', ry(-0.1, 0.3, 0.6, -0.6), ry(0, 0.6 + 0.03 * Math.sin(T * 12), 0.6, -0.6)); }});
		cam(st, Tn(T_BARBER[0] - 0.6, 1.5, T_BARBER[1] + 2.2), Tn(T_BARBER[0], 1.2, T_BARBER[1]), 42); chalk(st, 'LISBON', 1450, 220, 90, T, wAt(604.3)); void b; }},
	// 6 · «учишь португальский в его кресле»: слова мелом вокруг головы
	{a: tw(604.7), f: ({st, u, T}) => { town(st, T, {}, 'interior_day', [T_BARBER[0], 1.2, T_BARBER[1]]); const k = sit(st, 'you', BARB_CHAIR, 0, T, {...KID, seatH: 0.6, face: {eye: 'dot', mouth: 'open', talk: talk(T, 0.5)}});
		stand(st, 'barber', Tn(T_BARBER[0] + 0.5, 0, T_BARBER[1] - 0.6), -0.6, T, 'talk'); close(st, k, 1.0, u, {side: 0.2});
		['OBRIGADO', 'BOM DIA', 'TESOURA', 'CABELO'].forEach((w, i) => chalk(st, w, [380, 1540, 420, 1500][i], [260, 300, 820, 780][i], 60, T, wAt(605.0) + i * 0.3)); }},
	// 7 · «скидка — только на португальском»: ценник 20% и «DESCONTO»
	{a: tw(606.6), f: ({st, u, T}) => { town(st, T, {}, 'interior_day', [T_BARBER[0], 1.2, T_BARBER[1]]); const b = stand(st, 'barber', Tn(T_BARBER[0] + 0.5, 0, T_BARBER[1] - 0.6), -0.6, T, 'point', {face: {eye: 'happy', mouth: 'grin'}});
		close(st, b, 1.3, u, {side: -0.4}); chalk(st, '"DESCONTO!"', 1400, 220, 80, T, wAt(608.9), {color: '#ffd36a'}); chalk(st, '−20%', 600, 260, 100, T, wAt(607.4)); }},
	// 8 · «День 700. Шахматный жулик в парке не проигрывал всё лето»
	{a: tw(609.4), f: ({st, u, T}) => wall(st, T, u, 700, wAt(609.4))},
	{a: tw(611.0), f: ({st, u, T}) => { town(st, T, {}, 'sunset_side_long', [T_CHESS[0], 1, T_CHESS[1]]); const c = sit(st, 'chessGuy', Tn(T_CHESS[0] + 0.7, 0, T_CHESS[1]), -PI / 2, T, {face: {...FACES.smug}});
		[['neighbor', -0.8], ['cashier', -0.4]].forEach(([id, dz], i) => stand(st, id as string, Tn(T_CHESS[0] + 1.6 + i * 0.7, 0.12, T_CHESS[1] + 0.6 + i * 0.5), -PI / 2 - 0.4, T, 'sad'));
		dolly(st, Tn(T_CHESS[0] - 2.5, 1.5, T_CHESS[1] + 3.5), Tn(T_CHESS[0] - 1.5, 1.4, T_CHESS[1] + 2.6), Tn(T_CHESS[0], 0.9, T_CHESS[1]), Tn(T_CHESS[0] + 0.3, 1.0, T_CHESS[1]), u, 44);
		chalk(st, 'UNBEATEN ALL SUMMER', 960, 170, 80, T, wAt(612.3)); void c; }},
	// 9 · «ты запарковал каждую его партию»: в голове — сотни досок на остановках
	{a: tw(614.2), f: ({st, u, T}) => { st.lightShot('overcast_break', {focus: vv(M(0, 1, 0)), expo: 1.05}); useMind(st, T); mindState(T, {freeze: 1, busX: -10 + (T - 614) * 3, growth: 3});
		for (let i = 0; i < 9; i++) { const x = 300 + (i % 3) * 120, y = 300 + Math.floor(i / 3) * 120; st.ov.chalk([[x, y], [x + 90, y], [x + 90, y + 90], [x, y + 90], [x, y]], eOut(pr(T, 614.4 + i * 0.12, 0.3)), {w: 4}); }
		dolly(st, M(-14, 6, 10), M(-8, 5, 9), M(0, 1, 0), M(4, 1, 0), u, 46); chalk(st, 'EVERY GAME', 1450, 200, 80, T, wAt(614.6)); }},
	// 10 · «он проигрывает за 19 ходов»: счётчик ходов, король падает
	{a: tw(616.4), f: ({st, u, T}) => { town(st, T, {}, 'sunset_side_long', [T_CHESS[0], 1, T_CHESS[1]]); sit(st, 'chessGuy', Tn(T_CHESS[0] + 0.7, 0, T_CHESS[1]), -PI / 2, T, {face: {...FACES.jawdrop, jaw: 0.4}}); sit(st, 'you', Tn(T_CHESS[0] - 0.7, 0, T_CHESS[1]), PI / 2, T, {...KID, face: {eye: 'dot', mouth: 'smirk'}});
		cam(st, Tn(T_CHESS[0], 1.6, T_CHESS[1] + 2.2), Tn(T_CHESS[0], 0.9, T_CHESS[1]), 42); const n = Math.min(19, 1 + Math.floor((T - 616.4) * 9)); chalk(st, `MOVE ${n}`, 960, 170, 90, T, wAt(616.4)); if (n === 19) chalk(st, 'MATE', 960, 900, 110, T, 618.4 - 0.4, {color: '#ff8a7a'}); }},
	// 11 · «отдаёт тебе свою счастливую шапку»
	{a: tw(618.5), f: ({st, u, T}) => { town(st, T, {}, 'sunset_side_long', [T_CHESS[0], 1, T_CHESS[1]]); const c = sit(st, 'chessGuy', Tn(T_CHESS[0] + 0.7, 0, T_CHESS[1]), -PI / 2, T, {face: {eye: 'sad', mouth: 'smile'}, pre: (ch) => { ch.arm('R', ry(-0.1, 0.5, 0.6, -PI / 2), ry(0, 0.8, 0.7, -PI / 2)); ch.hand('R', 'grip'); }});
		inHand(st, 'hat', c, 'R', {s: 1.2}); close(st, c, 1.3, u, {side: 0.4}); }},
	// 12 · «ты возвращаешь её. Ему нужнее»
	{a: tw(620.3), f: ({st, u, T}) => { town(st, T, {}, 'sunset_side_long', [T_CHESS[0], 1, T_CHESS[1]]); const k = sit(st, 'you', Tn(T_CHESS[0] - 0.7, 0, T_CHESS[1]), PI / 2, T, {...KID, face: {eye: 'happy', mouth: 'smile'}, pre: (ch) => { ch.arm('R', ry(0.1, 0.5, 0.6, PI / 2), ry(0, 0.75, 0.7, PI / 2)); ch.hand('R', 'grip'); }});
		inHand(st, 'hat', k, 'R', {s: 1.2}); sit(st, 'chessGuy', Tn(T_CHESS[0] + 0.7, 0, T_CHESS[1]), -PI / 2, T, {face: {eye: 'wide', mouth: 'smile'}}); cam(st, Tn(T_CHESS[0] - 0.2, 1.3, T_CHESS[1] - 1.8), Tn(T_CHESS[0], 0.9, T_CHESS[1]), 40);
		if (T > wAt(621.4)) chalk(st, 'HE NEEDS IT MORE', 960, 900, 70, T, wAt(621.4)); }},
	// 13 · «День 800. Приложение автобусов падает»
	{a: tw(623.1), f: ({st, u, T}) => wall(st, T, u, 800, wAt(623.1))},
	{a: tw(624.2), f: ({st, u, T}) => { town(st, T, {}, 'overcast_break', [T_STOP[0], 1.3, T_STOP[1]]); [['neighbor', 0], ['cashier', 1], ['fanA', 2], ['fanC', 3]].forEach(([id, i]) => { const c = stand(st, id as string, Tn(T_STOP[0] - 1.5 + (i as number) * 0.9, 0.12, T_STOP[1] + 0.2 * (i as number)), PI / 2 - 0.2, T, 'phone', {face: {eye: 'wide', mouth: 'frown'}}); void c; });
		dolly(st, Tn(T_STOP[0] + 2, 1.6, T_STOP[1] + 3), Tn(T_STOP[0] + 1, 1.6, T_STOP[1] + 2.4), Tn(T_STOP[0], 1.3, T_STOP[1]), Tn(T_STOP[0] - 0.5, 1.3, T_STOP[1]), u, 44); chalk(st, 'APP CRASHED ✗', 960, 170, 90, T, wAt(624.6), {color: '#ff8a7a'}); }},
	// 14 · «каждая линия. каждый автобус»: телефон крупно, ошибка, мигает
	{a: tw(626.2), f: ({st, u, T}) => { town(st, T, {}, 'overcast_break', [T_STOP[0], 1.3, T_STOP[1]]); const c = stand(st, 'neighbor', Tn(T_STOP[0] - 1.5, 0.12, T_STOP[1]), PI / 2 - 0.2, T, 'phone', {face: {eye: 'wide', mouth: 'o'}}); const p = c.handPos('R');
		cam(st, [p.x + 0.6, p.y + 0.15, p.z + 0.3], [p.x, p.y, p.z], 30); chalk(st, 'EVERY LINE', 1400, 200, 70, T, wAt(626.2)); if (T > wAt(627.2)) chalk(st, 'EVERY BUS', 1400, 320, 70, T, wAt(627.2)); }},
	// 15 · «к обеду очередь у твоей двери»
	{a: tw(628.4), f: ({st, u, T}) => { town(st, T, {}, 'sunset_side_long', [T_HOME[0] + 4, 1, -5]); ['neighbor', 'cashier', 'baker', 'barber', 'fanA', 'fanB', 'fanC', 'chessGuy', 'lunchLady'].forEach((id, i) => stand(st, id, Tn(T_HOME[0] + 0.8 + i * 0.8, 0.12, T_HOME[1] + 1.6 + (i % 2) * 0.2), -PI / 2 + 0.2, T, i % 3 ? 'phone' : 'fold', {s: id === 'fanB' ? 0.86 : 1}));
		const k = stand(st, 'you', Tn(T_HOME[0], 0.32, T_HOME[1] + 0.6), 0.4, T, 'talk', {...KID}); dolly(st, Tn(T_HOME[0] + 11, 2.4, T_HOME[1] + 6), Tn(T_HOME[0] + 8, 2.0, T_HOME[1] + 5), Tn(T_HOME[0] + 2, 1, T_HOME[1] + 1.6), Tn(T_HOME[0] + 1, 1, T_HOME[1] + 1), u, 44); void k;
		chalk(st, 'NOON', 600, 200, 80, T, wAt(629.2)); }},
	// 16 · «ты знаешь каждый автобус в городе. до минуты»: герой отвечает, над головой — расписание мелом
	{a: tw(630.8), f: ({st, u, T}) => { town(st, T, {}, 'sunset_side_long', [T_HOME[0], 1.2, T_HOME[1] + 0.6]); const k = stand(st, 'you', Tn(T_HOME[0], 0.32, T_HOME[1] + 0.6), 0.4, T, 'point', {...KID}); close(st, k, 1.4, u, {side: 0.5});
		['14 → 12:07', '3 → 12:11', '27 → 12:16', '9 → 12:20'].forEach((s, i) => chalk(st, s, 1450, 220 + i * 90, 56, T, wAt(631.0) + i * 0.25)); if (T > wAt(632.9)) chalk(st, 'TO THE MINUTE', 520, 900, 70, T, wAt(632.9), {color: '#ffd36a'}); }},
	// 17 · «транспортная компания присылает и тебе шапку»: курьер, коробка, кепка TRANSIT
	{a: tw(633.9), f: ({st, u, T}) => { town(st, T, {}, 'sunset_side_long', [T_HOME[0], 1.4, T_HOME[1] + 0.6]); const k = stand(st, 'you', Tn(T_HOME[0], 0.32, T_HOME[1] + 0.6), 0.4, T, 'idle', {...KID, face: {eye: 'happy', mouth: 'grin'}});
		const h = k.headPos(); show(st, 'capT', [h.x, h.y + 0.2 - 0.3 * (1 - eOut(pr(T, 634.4, 0.5))), h.z], [0, 0.4, 0], 1.25); close(st, k, 1.2, u, {side: -0.3}); chalk(st, 'TOO', 1450, 240, 100, T, wAt(635.4)); }},
	// 18 · «водитель 9-го перестаёт смотреть в приложение. Просто машет тебе»
	{a: tw(636.1), f: ({st, u, T}) => { town(st, T, {busX: lerp(T_STOP[0] - 14, T_STOP[0] + 2, eOut(u))}, 'sunset_side_long', [T_STOP[0], 1.3, T_STOP[1]]); stand(st, 'you', Tn(T_STOP[0], 0.12, T_STOP[1]), PI / 2 + 0.3, T, T > 638.7 ? 'wave' : 'idle', {...KID});
		cam(st, Tn(T_STOP[0] + 5.5, 1.7, T_STOP[1] + 1.4), Tn(T_STOP[0] - 3, 1.4, -0.5), 44); if (T > wAt(638.7)) chalk(st, 'WAVE', 1450, 260, 80, T, wAt(638.7)); }},
	// 19 · «День 850. Кто-то надевает носок на голову статуи у школы»
	{a: tw(640.0), f: ({st, u, T}) => wall(st, T, u, 850, wAt(640.0))},
	{a: tw(641.8), f: ({st, u, T}) => { town(st, T, {sock: true}, 'sunset_side_long', [T_STATUE[0], 3, T_STATUE[1]]); dolly(st, Tn(T_STATUE[0] + 1, 1.2, T_STATUE[1] + 4), Tn(T_STATUE[0] + 0.3, 1.6, T_STATUE[1] + 2.8), Tn(T_STATUE[0], 3.6, T_STATUE[1]), Tn(T_STATUE[0], 3.8, T_STATUE[1]), u, 40); }},
	// 20 · «вся школа в замешательстве»
	{a: tw(644.4), f: ({st, u, T}) => { town(st, T, {sock: true}, 'sunset_side_long', [T_STATUE[0], 1.5, T_STATUE[1] + 2]); ['kidNext', 'girl', 'brother', 'champKid', 'fanB'].forEach((id, i) => stand(st, id, Tn(T_STATUE[0] - 2 + i, 0.12, T_STATUE[1] + 2.8 + (i % 2) * 0.4), PI, T, i % 2 ? 'shrug' : 'think', {s: 0.82, look: Tn(T_STATUE[0], 3.8, T_STATUE[1])}));
		stand(st, 'quizMaster', Tn(T_STATUE[0] + 2.8, 0.12, T_STATUE[1] + 2.0), PI + 0.4, T, 'shrug'); dolly(st, Tn(T_STATUE[0] - 1, 1.2, T_STATUE[1] + 7), Tn(T_STATUE[0] + 1, 1.3, T_STATUE[1] + 6.5), Tn(T_STATUE[0], 1.5, T_STATUE[1] + 2.5), Tn(T_STATUE[0], 1.6, T_STATUE[1] + 2.5), u, 44);
		chalk(st, '???', 960, 170, 120, T, wAt(645.0)); }},
	// 21 · «только ты понимаешь»: герой ухмыляется — вставка: носок на статуе в голове (колбэк)
	{a: tw(646.5), f: ({st, u, T}) => { town(st, T, {sock: true}, 'sunset_side_long', [T_STATUE[0] + 3, 1.3, T_STATUE[1] + 3]); const k = stand(st, 'you', Tn(T_STATUE[0] + 3.2, 0.12, T_STATUE[1] + 3.2), PI + 0.6, T, 'idle', {...KID, face: {eye: 'half', mouth: 'smirk'}});
		close(st, k, 1.1, u, {side: 0.4}); st.ov.chalk([[1480, 220], [1640, 220], [1640, 320], [1580, 360], [1480, 340], [1480, 220]], eOut(pr(T, 646.9, 0.6)), {w: 7, color: '#ffd36a'}); chalk(st, '9 ✓', 1560, 420, 60, T, 647.2); }},
	// 22 · «День 900. В голове теперь город»
	{a: tw(648.0), f: ({st, u, T}) => wall(st, T, u, 900, wAt(648.0))},
	{a: tw(649.5), f: ({st, u, T}) => { st.lightShot('overcast_break', {focus: vv(M(20, 0, 5)), expo: 1.05}); useMind(st, T); mindState(T, {freeze: 1, busX: -20 + (T - 649) * 4, growth: 3, harbor: 1, routes: 1});
		dolly(st, M(-40, 40, 60), M(-20, 60, 80), M(20, 0, 5), M(25, 0, 5), u, 52); chalk(st, 'A CITY', 960, 170, 110, T, wAt(650.4)); }},
	// 23 · «200 линий, мосты, тоннели, гавань»
	{a: tw(651.6), f: ({st, u, T}) => { st.lightShot('overcast_break', {focus: vv(M(40, 0, 0)), expo: 1.05}); useMind(st, T); mindState(T, {freeze: 1, busX: 0, growth: 3, harbor: 1, routes: 1}); orbit(st, M(40, 0, 10), 80, 35, -1.2, -0.5, u, 46, 0);
		['200 LINES', 'BRIDGES', 'TUNNELS', 'A HARBOR'].forEach((w, i) => chalk(st, w, 360 + i * 400, 170 + (i % 2) * 60, 64, T, wAt(651.6) + i * 1.0)); }},
	// 24 · «а в центре — квартал, где свет всегда горит. Дедушкин»: сумерки, тёплые окна квартала
	{a: tw(656.5), f: ({st, u, T}) => { st.lightShot('night_blue', {focus: vv(M(-48, 2, -16))}); useMind(st, T); mindState(T, {freeze: 1, busX: -60, growth: 3, harbor: 1, routes: 1, night: 1, lit: 0.02}); st.skyMat.uniforms.tint.value.set(0.25, 0.28, 0.55);
		dolly(st, M(-34, 40, 18), M(-40, 24, 6), M(-48, 2, -16), M(-48, 2.4, -16), u, 44); if (T > wAt(659.7)) chalk(st, "GRANDPA'S", 960, 170, 100, T, wAt(659.7), {color: '#ffd36a'}); }},
	// 25 · «каждый вечер вы ездите по 9-му вместе. Он объявляет — ты рассказываешь, кто он»
	{a: tw(661.2), f: ({st, u, T}) => { bus(st, T, {speed: 0.9}); gpaDrive(st, T, {eye: 'happy', mouth: 'open', talk: talk(T, 0.7)}); kidRide(st, T, {mouth: 'smile'}); dolly(st, Bu(-0.5, 1.6, 0.2), Bu(0.5, 1.6, 0.1), Bu(4.5, 1.2, -0.3), Bu(4.5, 1.2, -0.3), u, 44); }},
	{a: tw(663.8), f: ({st, u, T}) => { bus(st, T, {speed: 0.9}); const g = gpaDrive(st, T, {eye: 'dot', mouth: 'open', talk: talk(T, 0.8)}); close(st, g, 1.2, u, {side: 0.7}); chalk(st, '"BAKERY!"', 960, 170, 90, T, wAt(663.8), {color: '#ffd36a'}); }},
	{a: tw(665.2), f: ({st, u, T}) => { bus(st, T, {speed: 0.9}); const k = kidRide(st, T, {mouth: 'open', talk: talk(T, 0.6)}); close(st, k, 1.0, u, {side: 0.4}); chalk(st, '"YOU MET GRANDMA HERE…"', 960, 900, 60, T, wAt(665.6)); }},
	// 26 · «ночью, пока ты спишь, маленький автобус проезжает всё — каждую улицу, каждую историю»
	{a: tw(666.9), f: ({st, u, T}) => { const bx = -40 + (T - 666.9) * 10; st.lightShot('night_blue', {focus: vv(M(bx, 1, 0))}); useMind(st, T); mindState(T, {freeze: 1, busX: bx, night: 1, lit: 1, growth: 3, harbor: 1, routes: 1}); st.skyMat.uniforms.tint.value.set(0.22, 0.25, 0.5);
		dolly(st, M(bx - 30, 30, 30), M(bx - 10, 20, 20), M(bx, 0, 1.6), M(bx + 4, 0, 1.6), u, 46); chalk(st, 'EVERY STREET · EVERY STORY', 960, 170, 64, T, wAt(670.0), {color: '#7ae8ff'}); }},
	// 27 · «День 920. Автовокзал»
	{a: tw(672.9), f: ({st, u, T}) => { town(st, T, {}, 'overcast_break', [T_MACHINE[0], 1.3, T_MACHINE[1]]); dolly(st, Tn(T_MACHINE[0] - 8, 2.2, T_MACHINE[1] + 8), Tn(T_MACHINE[0] - 5, 1.8, T_MACHINE[1] + 6), Tn(T_MACHINE[0], 1.2, T_MACHINE[1]), Tn(T_MACHINE[0], 1.2, T_MACHINE[1]), u, 44);
		chalk(st, 'DAY 920', 960, 170, 100, T, wAt(672.9)); }},
	// 28 · «девочка плачет у билетного автомата»
	{a: tw(675.6), f: ({st, u, T}) => { town(st, T, {}, 'overcast_break', [T_MACHINE[0], 1.0, T_MACHINE[1] + 0.8]); const g = stand(st, 'girl', Tn(T_MACHINE[0] + 0.7, 0.12, T_MACHINE[1] + 0.8), 0.3, T, 'sad', {s: 0.78, face: {eye: 'sad', mouth: 'frown', tear: 1}});
		close(st, g, 1.2, u, {side: 0.4}); }},
	// 29 · «потерялась. Не знает адреса»
	{a: tw(678.4), f: ({st, u, T}) => { town(st, T, {}, 'overcast_break', [T_MACHINE[0] + 0.4, 1.0, T_MACHINE[1] + 1]); stand(st, 'girl', Tn(T_MACHINE[0] + 0.7, 0.12, T_MACHINE[1] + 0.8), -1.2, T, 'sad', {s: 0.78, face: {eye: 'sad', mouth: 'frown', tear: 1}});
		const k = put(st, 'you', Tn(T_MACHINE[0] - 0.2, 0.12, T_MACHINE[1] + 1.1), {...KID, clip: 'Crouch_Idle_Loop', ct: T, yaw: PI / 2 - 0.4, face: {eye: 'dot', mouth: 'smile'}}); cam(st, Tn(T_MACHINE[0] + 0.3, 1.0, T_MACHINE[1] + 3), Tn(T_MACHINE[0] + 0.3, 0.7, T_MACHINE[1] + 0.9), 40);
		chalk(st, 'ADDRESS?', 1450, 220, 80, T, wAt(679.4)); if (T > 680.4) st.ov.chalk([[1290, 230], [1610, 210]], eOut(pr(T, 680.4, 0.3)), {w: 7, color: '#ff8a7a'}); void k; }},
	// 30 · «знает только имя собаки. Пикл»: детский рисунок собаки мелом
	{a: tw(681.1), f: ({st, u, T}) => { town(st, T, {}, 'overcast_break', [T_MACHINE[0] + 0.7, 0.9, T_MACHINE[1] + 0.8]); const g = stand(st, 'girl', Tn(T_MACHINE[0] + 0.7, 0.12, T_MACHINE[1] + 0.8), -1.2, T, 'talk', {s: 0.78, face: {eye: 'wide', mouth: 'open', talk: talk(T, 0.6)}});
		close(st, g, 0.9, u, {side: -0.3}); if (T > wAt(683.0)) chalk(st, '"PICKLE!"', 1450, 250, 110, T, wAt(683.0), {color: '#7ae87a'}); }},
	// 31 · «День 30»: вспышка — столовая, класс с питомцами
	{a: tw(684.0), in: 'flash', f: ({st, u, T}) => { st.lightShot('past_cold', {focus: vv(In(I_CAF, 1, 1))}); useInside(st, T); insideState(T, {});
		[['kidNext', -3, 0.5], ['brother', -2.2, 0.5], ['girl', 2, 0.5], ['champKid', 2.8, 2.7], ['fanB', -3, 2.7]].forEach(([id, x, z], i) => sit(st, id as string, In(x as number, 0, z as number), i % 2 ? 0 : PI, T, {s: 0.8, talk: i % 2 === 0}));
		show(st, 'dog', In(-1.6, 0, 0.9), [0, 0.6, 0], 1.0); chalk(st, 'DAY 30', 960, 170, 100, T, wAt(684.0)); dolly(st, In(-5, 1.8, 4.5), In(-3, 1.7, 4.5), In(-1, 0.8, 1), In(0, 0.8, 1), u, 44); }},
	// 32 · «каждый ребёнок в классе — и их питомцы»: подписи мелом
	{a: tw(685.2), f: ({st, u, T}) => { st.lightShot('past_cold', {focus: vv(In(-2.2, 0.8, 0.6))}); useInside(st, T); const b = sit(st, 'brother', In(-2.2, 0, 0.5), PI, T, {s: 0.8, face: {eye: 'happy', mouth: 'grin'}}); show(st, 'dog', In(-1.6, 0, 0.9), [0, 0.6 + Math.sin(T * 3) * 0.2, 0], 1.0);
		close(st, b, 1.6, u, {side: 0.5}); const q = st.ov.P(V(3000 - 1.6, 0.4, 0.9)); chalk(st, 'PICKLE', q[0], q[1] - 120, 70, T, wAt(686.0), {color: '#7ae87a'}); }},
	// 33 · «Пикл принадлежит мальчику, что сидел позади тебя в 7-м классе. Он — её брат»
	{a: tw(688.0), f: ({st, u, T}) => { town(st, T, {}, 'overcast_break', [T_MACHINE[0] + 0.3, 1.0, T_MACHINE[1] + 1]); const k = stand(st, 'you', Tn(T_MACHINE[0] - 0.2, 0.12, T_MACHINE[1] + 1.1), PI / 2 - 0.4, T, 'phone', {...KID, face: {eye: 'dot', mouth: 'open', talk: talk(T, 0.5)}});
		close(st, k, 1.2, u, {side: 0.4}); chalk(st, '7TH GRADE', 520, 220, 70, T, wAt(688.9)); if (T > wAt(691.2)) chalk(st, 'BROTHER', 1450, 220, 80, T, wAt(691.2), {color: '#ffd36a'}); }},
	// 34 · «20 минут спустя она дома. Пикл первым у двери»
	{a: tw(692.7), f: ({st, u, T}) => { town(st, T, {}, 'sunset_side_long', [T_HOME[0] + 8, 1, T_HOME[1] + 1]); const dx = T_HOME[0] + 8; stand(st, 'brother', Tn(dx, 0.12, T_HOME[1] + 1.2), 0.2, T, 'cheer', {s: 0.92}); walk(st, 'girl', Tn(dx - 3, 0.12, T_HOME[1] + 3.5), Tn(dx - 0.8, 0.12, T_HOME[1] + 2.0), u, T, {s: 0.78, face: {eye: 'happy', mouth: 'grin'}});
		const dogX = lerp(dx + 0.2, dx - 0.6, eOut(pr(T, 694.4, 0.8))); show(st, 'dog', Tn(dogX, 0.12 + Math.abs(Math.sin(T * 9)) * 0.08, T_HOME[1] + 1.8), [0, -2.4, 0], 1.0);
		dolly(st, Tn(dx - 1, 1.3, T_HOME[1] + 6), Tn(dx - 1.5, 1.2, T_HOME[1] + 5), Tn(dx - 0.5, 0.8, T_HOME[1] + 1.8), Tn(dx - 0.5, 0.7, T_HOME[1] + 1.8), u, 42); chalk(st, '+20 MIN', 600, 200, 80, T, wAt(692.7)); }},
	// 35 · «День 950. Чемпион по ТВ. 14 часов в день. 3 часа сна»
	{a: tw(696.7), f: ({st, u, T}) => wall(st, T, u, 950, wAt(696.7))},
	{a: tw(698.3), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(Hm(H_TV[0], 1.1, H_TV[1]))}); useHome(st, T); homeState(T, {tickets: 950, tv: 'champ', tvV: 14}); dolly(st, Hm(H_TV[0], 1.2, H_TV[1] + 2), Hm(H_TV[0], 1.12, H_TV[1] + 1.0), Hm(H_TV[0], 1.1, H_TV[1]), Hm(H_TV[0], 1.1, H_TV[1]), u, 38);
		chalk(st, '14 h / DAY', 960, 170, 90, T, wAt(700.1)); if (T > wAt(702.0)) chalk(st, '3 h SLEEP', 960, 900, 90, T, wAt(702.0), {color: '#ff8a7a'}); }},
	// 36 · «левый глаз дёргается в эфире»: крупно чемпион в студии, веко дёргается
	{a: tw(703.4), f: ({st, u, T}) => { st.lightShot('sunset_front_warm', {focus: vv(F(0, 1.4, 0))}); const L = useStudio(st, T); studioState(st, T, {champCount: 'IQ 162', heroCount: '—', onair: 1}); const tw2 = Math.sin(T * 40) > 0.6 ? 1 : 0;
		const c = champ(st, L, T, 'tired', {face: {eye: 'half', lidLow: 0.3 + 0.5 * tw2, mouth: 'flat', blink: 0}}); const h = c.headPos(); cam(st, [h.x - 0.35, h.y + 0.05, h.z + 0.6], [h.x, h.y + 0.04, h.z], 22); }},
	// 37 · «никто этого не упоминает»: ведущий и зал улыбаются
	{a: tw(705.6), f: ({st, u, T}) => { st.lightShot('sunset_front_warm', {focus: vv(F(0, 1.2, 2))}); const L = useStudio(st, T); studioState(st, T, {champCount: 'IQ 162', onair: 1}); champ(st, L, T, 'tired');
		dolly(st, F(-3, 2.2, 7), F(-1, 2.0, 6), F(1.5, 1.3, 0), F(1.5, 1.3, 0), u, 46); chalk(st, 'NOBODY MENTIONS IT', 960, 900, 64, T, wAt(705.6)); }},
	// 38 · «тем вечером он снова в 9-м, спит»
	{a: tw(707.0), f: ({st, u, T}) => { bus(st, T, {speed: 0.8, night: true}, 'night_blue'); gpaDrive(st, T); const c = sit(st, 'champ', Bu(CSEAT[0], 0, CSEAT[1]), PI / 2, T, {seatH: 0.51, act: 'sleep'}); close(st, c, 1.4, u, {side: 0.7}); chalk(st, 'z z z', 1300, 300, 70, T, wAt(708.2)); }},
	// 39 · «карточки соскальзывают с колен — по всему полу»
	{a: tw(710.1), f: ({st, u, T}) => { bus(st, T, {speed: 0.8, night: true}, 'night_blue'); sit(st, 'champ', Bu(CSEAT[0], 0, CSEAT[1]), PI / 2, T, {seatH: 0.51, act: 'sleep'}); const k = eIn(clamp((T - 710.4) / 0.9));
		for (let i = 0; i < 14; i++) { const a = i * 2.4; show(st, 'flashcards', Bu(CSEAT[0] + 0.2 + Math.cos(a) * 0.6 * k, lerp(0.6, 0.02, k), CSEAT[1] + 0.4 + Math.sin(a) * 0.5 * k), [-PI / 2 * k, a, 0], 0.5); }
		cam(st, Bu(CSEAT[0] + 1.6, 0.8, CSEAT[1] + 1.0), Bu(CSEAT[0] + 0.2, 0.3, CSEAT[1] + 0.3), 42); }},
	// 40 · «ты поднимаешь каждую, кладёшь по порядку»
	{a: tw(713.5), f: ({st, u, T}) => { bus(st, T, {speed: 0.8, night: true}, 'night_blue'); sit(st, 'champ', Bu(CSEAT[0], 0, CSEAT[1]), PI / 2, T, {seatH: 0.51, act: 'sleep'}); const left = Math.max(0, 14 - Math.floor((T - 713.5) * 6));
		for (let i = 0; i < left; i++) { const a = i * 2.4; show(st, 'flashcards', Bu(CSEAT[0] + 0.2 + Math.cos(a) * 0.6, 0.02, CSEAT[1] + 0.4 + Math.sin(a) * 0.5), [-PI / 2, a, 0], 0.5); }
		put(st, 'you', Bu(CSEAT[0] + 0.9, 0, CSEAT[1] + 0.7), {...KID, clip: 'PickUp_Table', ct: (T * 0.8) % 1.5, yaw: -PI / 2, face: {eye: 'dot', mouth: 'flat'}}); cam(st, Bu(CSEAT[0] - 1.6, 1.5, CSEAT[1] + 1.0), Bu(CSEAT[0] + 0.6, 0.5, CSEAT[1] + 0.5), 44);
		chalk(st, `${14 - left} / 14`, 1450, 200, 70, T, 713.6); }},
	// 41 · «он так и не проснулся»: колода у него на коленях, ровная, перевязана резинкой
	{a: tw(716.2), f: ({st, u, T}) => { bus(st, T, {speed: 0.8, night: true}, 'night_blue'); const c = sit(st, 'champ', Bu(CSEAT[0], 0, CSEAT[1]), PI / 2, T, {seatH: 0.51, act: 'sleep'}); show(st, 'flashcards', Bu(CSEAT[0] + 0.25, 0.62, CSEAT[1]), [0, PI / 2, 0], 1.3);
		close(st, c, 1.0, u, {side: 0.5}); }},
	// 42 · «День 990. Снова золотой конверт. Финал»
	{a: tw(717.7), f: ({st, u, T}) => wall(st, T, u, 990, wAt(717.7))},
	{a: tw(719.4), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(Hm(H_DOOR[0] - 0.6, 0.3, H_DOOR[1]))}); useHome(st, T); homeState(T, {tickets: 990}); show(st, 'envelope', Hm(H_DOOR[0] - 0.3 - eOut(pr(T, 719.6, 0.5)) * 0.5, 0.02, H_DOOR[1]), [0, 0.4, 0], 1.6);
		cam(st, Hm(H_DOOR[0] - 1.4, 0.5, H_DOOR[1] + 0.5), Hm(H_DOOR[0] - 0.6, 0.05, H_DOOR[1]), 34); if (T > wAt(720.8)) chalk(st, 'THE FINAL', 960, 170, 110, T, wAt(720.8), {color: '#ffd36a'}); }},
];
export const act10: Shot[] = S.map(driftWrap({})).map(qaWrap);
void back; void eIO; void ry; void walk;
