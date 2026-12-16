// АКТ 9 (503,3–593 с): дедушка пропал, вся улица ищет, депо, пыльный №9, 47 остановок по порядку, яма у школы (заделана 11 лет назад),
// таксисты Лондона, «Ticket, please», два пустых билета, истории: булочка, фонтан, роддом; автобус трясётся от смеха; два билета на гвозди; Банан звонит дважды.
import type {Shot} from './common';
import {driftWrap} from './drift';
import {qaWrap} from './qa';
import {tw, wAt, stand, walk, sit, orbit, dolly, close, day, chalk, V, clamp, lerp, eOut, eIn, eIO, back, PI, pr, ry, put, cam, FACES, blinkAt, talk} from './kit2';
import type {Char} from './kit2';
import {useMind, mindState} from '../film/sets/mind';
import {useHome, homeState, ticketPos, H_WALL, H_BOWL} from '../film/sets/home';
import {useTown, townState, T_POTHOLE, T_DEPOT, T_HOME, T_STOP} from '../film/sets/town';
import {useBus9, bus9State, BSEATS, DRIVER, PUNCH} from '../film/sets/bus9';
import {useLab, labState, L_BRAIN} from '../film/sets/lab';
import {show, inHand} from '../film/props2';
import {KS, KH} from './common';

const M = (x: number, y: number, z: number) => [1400 + x, y, z];
const Hm = (x: number, y: number, z: number) => [2200 + x, y, z];
const Tn = (x: number, y: number, z: number) => [2600 + x, y, z];
const Bu = (x: number, y: number, z: number) => [1800 + x, y, z];
const Lb = (x: number, y: number, z: number) => [3400 + x, y, z];
const vv = (p: number[]) => V(p[0], p[1], p[2]);
const KID = {s: KS, head: KH};
function depot(st: any, T: number, o: any = {}, light: any = 'depot') { st.lightShot(light, {focus: vv(Bu(2, 1.2, 0))}); const L = useBus9(st, T); bus9State(T, {speed: 0, depot: true, ...o}); return L; }
function ride(st: any, T: number, o: any = {}, light: any = 'sunset_low_back') { st.lightShot(light, {focus: vv(Bu(2, 1.2, 0))}); const L = useBus9(st, T); bus9State(T, {speed: 1, ...o}); return L; }
/** дедушка за рулём; call — объявляет остановку */
function gpa(st: any, T: number, face: any = {}, turn?: number[], wheelK = 0) {
	return sit(st, 'grandpa', Bu(DRIVER[0] - 0.05, 0, DRIVER[1]), PI / 2, T, {clip: 'Driving_Loop', seatH: 0.57, turn, face: {eye: 'dot', mouth: 'smile', blink: blinkAt(T, 3), ...face}, pre: wheelK ? (c: Char) => { c.root.rotation.z += 0; } : undefined});
}
const KSEAT = BSEATS[24];   // ближнее к кабине место героя
const kidRide = (st: any, T: number, face: any = {}, o: any = {}) => sit(st, 'you', Bu(KSEAT[0], 0, KSEAT[1]), PI / 2, T, {...KID, seatH: 0.51, face: {eye: 'dot', mouth: 'smile', blink: blinkAt(T, 1), ...face}, ...o});
const call = (st: any, s: string, T: number, a: number) => chalk(st, s, 960, 170, 110, T, a, {color: '#ffd36a'});
const shake = (st: any, k: number, T: number) => { const c = st.camera; c.position.x += Math.sin(T * 41) * 0.012 * k; c.position.y += Math.sin(T * 53) * 0.015 * k; };
/** воспоминание в городе-голове: тёплый свет, виньетка */
function memory(st: any, T: number, f: number[], o: any = {}) { st.lightShot('sunset_front_warm', {focus: vv(M(f[0], f[1], f[2])), expo: 1.08}); useMind(st, T); mindState(T, {freeze: 1, busX: -60, cards: false, ...o}); st.pipe.post.radial = 0.08; }

const S: Shot[] = [
	// 0 · «на третью ночь дедушка пропал»: пустая кровать, открытая дверь, сквозняк качает записку
	{a: tw(503.3), f: ({st, u, T}) => { st.lightShot('night_blue', {focus: vv(Hm(5.5, 1.2, 0.5))}); useHome(st, T); homeState(T, {tickets: 500, empty: 2, night: true, door: 0.7});
		show(st, 'noteDoor', Hm(6.3, 1.5 + 0.02 * Math.sin(T * 3), 0.6), [0, -PI / 2 + 0.3 * Math.sin(T * 2), 0]); dolly(st, Hm(3.5, 1.5, 2.2), Hm(4.2, 1.4, 1.8), Hm(6.4, 1.2, 1.0), Hm(6.4, 1.1, 1.0), u, 44); }},
	// 1 · «вся улица ищет»: соседи с фонариками-телефонами, ночная улица
	{a: tw(505.5), f: ({st, u, T}) => { st.lightShot('night_blue', {focus: vv(Tn(T_HOME[0] + 6, 1, -3))}); useTown(st, T); townState(T, {night: true, busX: NaN});
		[['neighbor', 0], ['chessGuy', 1], ['cashier', 2], ['barber', 3], ['baker', 4], ['you', 5]].forEach(([id, i]) => { const n = i as number; const c = walk(st, id as string, Tn(T_HOME[0] + n * 1.6, 0.12, -3 + (n % 2) * 1.2), Tn(T_HOME[0] + 3 + n * 1.6, 0.12, -3.5 + (n % 2) * 1.2), u, T + n, id === 'you' ? {...KID} : {});
			if (id !== 'you') { inHand(st, 'phone', c, 'R', {rot: [0.4, 0, 0]}); } });
		dolly(st, Tn(T_HOME[0] + 14, 2.6, 5), Tn(T_HOME[0] + 12, 2.2, 4), Tn(T_HOME[0] + 4, 1, -3), Tn(T_HOME[0] + 6, 1, -3), u, 48); chalk(st, 'GRANDPA?', 600, 200, 80, T, wAt(506.2)); }},
	// 2 · «находишь его в автобусном депо»
	{a: tw(507.1), f: ({st, u, T}) => { st.lightShot('night_blue', {focus: vv(Tn(T_DEPOT[0], 2, T_DEPOT[1]))}); useTown(st, T); townState(T, {night: true, busX: NaN});
		walk(st, 'you', Tn(T_DEPOT[0] - 6, 0.12, T_DEPOT[1] + 6), Tn(T_DEPOT[0] - 3, 0.12, T_DEPOT[1] + 3), u, T, {...KID}); dolly(st, Tn(T_DEPOT[0] - 10, 1.6, T_DEPOT[1] + 10), Tn(T_DEPOT[0] - 8, 1.8, T_DEPOT[1] + 8), Tn(T_DEPOT[0], 2.5, T_DEPOT[1]), Tn(T_DEPOT[0], 2.6, T_DEPOT[1]), u, 46);
		chalk(st, 'BUS DEPOT', 1400, 200, 80, T, wAt(507.6)); }},
	// 3 · «внутри старого девятого»: фара светит сквозь пыль
	{a: tw(508.7), f: ({st, u, T}) => { depot(st, T); gpa(st, T, {eye: 'dot', mouth: 'open', talk: talk(T, 0.5)}); dolly(st, Bu(-4.8, 1.7, 0.2), Bu(-3.0, 1.65, 0.1), Bu(4.5, 1.3, -0.4), Bu(4.5, 1.3, -0.4), u, 40); }},
	// 4 · «списан. Весь в пыли»: палец по стеклу оставляет след, табличка RETIRED
	{a: tw(510.6), f: ({st, u, T}) => { depot(st, T); cam(st, Bu(1.2, 1.1, 0.4), Bu(1.6, 0.6, 0.8), 36); show(st, 'note', Bu(1.6, 0.55, 0.85), [-PI / 2, 0, 0.3], 1.4);
		chalk(st, 'RETIRED', 1400, 240, 90, T, wAt(510.6), {color: '#ff8a7a'}); if (T > wAt(511.3)) chalk(st, 'DUST ×41 YRS', 600, 900, 60, T, wAt(511.3)); }},
	// 5 · «он в кресле водителя, объявляет остановки»
	{a: tw(512.5), f: ({st, u, T}) => { depot(st, T); const g = gpa(st, T, {eye: 'dot', mouth: 'open', talk: talk(T, 0.9)}); close(st, g, 1.4, u, {side: 0.6}); }},
	// 6–8 · «Пекарня. Фонтан. Школа.» — каждое слово мгновенная вставка остановки в голове
	{a: tw(515.0), f: ({st, u, T}) => { memory(st, T, [26, 1.5, -7]); stand(st, 'baker', M(26, 0.12, -6.3), 0.3, T, 'wave'); dolly(st, M(22, 1.6, 0), M(23, 1.6, -1), M(26, 1.8, -7.4), M(26, 1.8, -7.4), u, 42); call(st, 'BAKERY', T, wAt(515.0)); }},
	{a: tw(515.8), f: ({st, u, T}) => { memory(st, T, [37, 1.5, -5.4]); cam(st, M(34, 1.5, -1), M(37, 1.3, -5.4), 40); call(st, 'FOUNTAIN', T, wAt(515.8)); }},
	{a: tw(516.2), f: ({st, u, T}) => { memory(st, T, [48, 1.5, -5.9]); cam(st, M(45, 1.6, -1), M(48, 2.2, -5.9), 40); call(st, 'SCHOOL', T, wAt(516.2)); }},
	// 9 · «все 47 — по порядку»: стрип-карта маршрута загорается огоньками
	{a: tw(517.1), f: ({st, u, T}) => { depot(st, T); cam(st, Bu(0, 1.7, 0.6), Bu(0.5, 2.0, -1.2), 44); const n = Math.min(47, Math.floor((T - 517.1) * 22));
		for (let i = 0; i < 47; i++) { const x = 160 + i * 34, on = i < n; st.ov.circle(x, 880, 9, 9, 1, {w: 4, color: on ? '#ffd36a' : 'rgba(255,255,255,0.3)'}); }
		chalk(st, `${n} / 47`, 960, 180, 100, T, wAt(517.1)); }},
	// 10 · «он даже притормаживает у ямы возле школы»: в голове автобус мягко объезжает яму
	{a: tw(519.2), f: ({st, u, T}) => { const bx = 30 + eOut(u) * 14; memory(st, T, [44, 1, 1.6], {busX: bx}); dolly(st, M(50, 3, 7), M(52, 2.5, 6), M(bx + 3, 1, 1.6), M(bx + 5, 1, 1.6), u, 44);
		chalk(st, 'SLOW…', 1400, 220, 80, T, wAt(520.4)); }},
	// 11 · «яму заделали 11 лет назад»: реальная улица — ровная заплатка, кот спит на ней
	{a: tw(521.9), f: ({st, u, T}) => { st.lightShot('sunset_side_long', {focus: vv(Tn(T_POTHOLE[0], 0.2, T_POTHOLE[1]))}); useTown(st, T); townState(T, {pothole: 'patch', busX: NaN});
		show(st, 'cat', Tn(T_POTHOLE[0] + 0.2, 0, T_POTHOLE[1]), [0, 0.6, 0], 1.6); cam(st, Tn(T_POTHOLE[0] - 1.8, 0.7, T_POTHOLE[1] + 1.8), Tn(T_POTHOLE[0], 0.1, T_POTHOLE[1]), 36);
		chalk(st, 'FIXED 11 YEARS AGO', 960, 180, 80, T, wAt(522.6)); }},
	// 12 · «он не помнит твоё имя, но помнит маршрут»: два мела — имя перечёркнуто, маршрут сияет
	{a: tw(524.3), f: ({st, u, T}) => { depot(st, T); const g = gpa(st, T, {eye: 'dot', mouth: 'smile'}); close(st, g, 1.0, u, {side: -0.5});
		chalk(st, 'YOUR NAME', 520, 220, 70, T, wAt(525.0)); if (T > wAt(525.8)) st.ov.chalk([[340, 225], [700, 215]], eOut(pr(T, wAt(525.8), 0.4)), {w: 8, color: '#ff8a7a'}); chalk(st, 'ROUTE 9 ✓', 1450, 220, 80, T, wAt(526.6), {color: '#7ae87a'}); }},
	// 13 · «учёные сканировали мозг лондонских таксистов»: такси с картой
	{a: tw(527.6), f: ({st, u, T}) => { st.lightShot('lab_dark', {focus: vv(Lb(L_BRAIN - 5, 1, 0))}); useLab(st, T); labState(T, {spot: 0}); st.skyMat.uniforms.tint.value.set(0.22, 0.25, 0.36);
		sit(st, 'cashier', Lb(L_BRAIN - 5.25, 0, -0.35), PI / 2, T, {clip: 'Driving_Loop', seatH: 0.5, face: {eye: 'dot', mouth: 'smirk'}}); orbit(st, Lb(L_BRAIN - 5, 0.9, 0), 4.2, 1.2, -0.6, 0.2, u, 42, 1);
		chalk(st, 'LONDON TAXI', 960, 170, 90, T, wAt(528.6)); }},
	// 14 · «часть мозга для карт была больше»
	{a: tw(530.8), f: ({st, u, T}) => { st.lightShot('lab_dark', {focus: vv(Lb(L_BRAIN, 1.2, 0))}); useLab(st, T); labState(T, {spot: 1, spotGrow: 0.5 * eOut(pr(T, 531.5, 1)), brainSpin: T * 0.2}); st.skyMat.uniforms.tint.value.set(0.22, 0.25, 0.36);
		dolly(st, Lb(L_BRAIN + 1.8, 1.6, 1.8), Lb(L_BRAIN + 1.2, 1.5, 1.4), Lb(L_BRAIN, 1.2, 0), Lb(L_BRAIN, 1.25, 0), u, 38); chalk(st, 'MAP AREA ↑', 1400, 220, 80, T, wAt(532.0), {color: '#5ad0ff'}); }},
	// 15 · «чем дольше водили — тем больше»: годы мелом, пятно растёт
	{a: tw(533.6), f: ({st, u, T}) => { st.lightShot('lab_dark', {focus: vv(Lb(L_BRAIN, 1.2, 0))}); useLab(st, T); labState(T, {spot: 1, spotGrow: 0.5 + 0.5 * eOut(pr(T, 534.0, 2.5)), brainSpin: T * 0.2}); st.skyMat.uniforms.tint.value.set(0.22, 0.25, 0.36);
		cam(st, Lb(L_BRAIN + 1.2, 1.5, 1.4), Lb(L_BRAIN, 1.25, 0), 36); const y = Math.floor(lerp(1, 30, clamp((T - 534) / 2.5))); chalk(st, `${y} YRS`, 1450, 220, 90, T, 534.0); }},
	// 16 · «41 год маршрута 9. Всё ещё там»: голова дедушки, внутри мелом — карта маршрута
	{a: tw(536.7), f: ({st, u, T}) => { depot(st, T); const g = gpa(st, T, {eye: 'dot', mouth: 'smile'}); const h = g.headPos(); cam(st, [h.x - 0.2, h.y + 0.05, h.z + 0.9], [h.x, h.y, h.z], 28);
		const q = st.ov.P(h); const pts = Array.from({length: 12}, (_, i) => [q[0] - 120 + i * 22, q[1] - 30 + Math.sin(i * 1.3) * 40]); st.ov.chalk(pts as any, eOut(pr(T, 537.0, 1.6)), {w: 6, color: '#ffd36a'});
		chalk(st, '41 YEARS', 1450, 200, 90, T, wAt(536.7)); if (T > wAt(538.9)) chalk(st, 'STILL IN THERE', 1450, 880, 70, T, wAt(538.9)); }},
	// 17 · «ты заходишь»: шаг на ступеньку, пыль поднимается
	{a: tw(540.2), f: ({st, u, T}) => { depot(st, T); gpa(st, T, {eye: 'dot', mouth: 'flat', look: [0.5, 0]}); walk(st, 'you', Bu(4.6, 0, 1.8), Bu(3.8, 0.2, 0.9), u, T, {...KID}); cam(st, Bu(1.5, 1.4, -0.6), Bu(4.0, 1.0, 1.0), 44); }},
	// 18 · «он не оборачивается»
	{a: tw(541.2), f: ({st, u, T}) => { depot(st, T); const g = gpa(st, T, {eye: 'dot', mouth: 'flat'}); stand(st, 'you', Bu(3.8, 0.2, 0.9), -PI / 2 + 0.6, T, 'idle', {...KID}); cam(st, Bu(5.6, 1.6, 0.7), Bu(4.4, 1.2, -0.3), 40); void g; }},
	// 19 · «Ticket, please»: рука с компостером
	{a: tw(542.4), f: ({st, u, T}) => { depot(st, T); const g = gpa(st, T, {eye: 'dot', mouth: 'open', talk: talk(T, 0.6)}, [0, 0, 0]); inHand(st, 'punch', g, 'R', {rot: [0, 0, 0]}); close(st, g, 1.0, u, {side: 0.8});
		chalk(st, '"TICKET, PLEASE."', 960, 900, 80, T, wAt(542.4)); }},
	// 20 · «у тебя его нет»: пустые карманы
	{a: tw(543.5), f: ({st, u, T}) => { depot(st, T); const k = stand(st, 'you', Bu(3.8, 0.2, 0.9), -PI / 2 + 0.6, T, 'shrug', {...KID}); close(st, k, 1.3, u, {side: -0.3}); }},
	// 21 · «он всё равно компостирует два пустых билета»: щёлк-щёлк, макро
	{a: tw(544.7), f: ({st, u, T}) => { depot(st, T); const g = gpa(st, T); const p = inHand(st, 'punch', g, 'R', {rot: [0, 0.3 * Math.max(0, Math.sin((T - 545.3) * 9)), 0]}); const pp = p.position;
		show(st, 'ticketBlank', [pp.x, pp.y + 0.02, pp.z + 0.05], [0, PI / 2, 0], 1.3); cam(st, [pp.x - 0.4, pp.y + 0.2, pp.z + 0.3], [pp.x, pp.y, pp.z], 26);
		chalk(st, 'CLICK', 1400, 300, 80, T, 545.3); if (T > 546.3) chalk(st, 'CLICK', 1500, 420, 80, T, 546.3); }},
	// 22 · «туда и обратно»: два билета в руке героя
	{a: tw(547.3), f: ({st, u, T}) => { depot(st, T, {lights: 0.6}); const k = stand(st, 'you', Bu(3.6, 0.2, 0.6), -PI / 2 + 0.6, T, 'idle', {...KID, face: {eye: 'happy', mouth: 'smile'}}); const t = inHand(st, 'ticketBlank', k, 'R', {s: 1.3});
		show(st, 'ticketBlank', [t.position.x + 0.03, t.position.y + 0.03, t.position.z], [0, 0.2, 0.1], 1.3); close(st, k, 1.0, u, {side: 0.4}); chalk(st, 'ROUND TRIP', 1400, 220, 80, T, wAt(547.3)); }},
	// 23 · «Пекарня, — объявляет он»: автобус «едет» (в голове улица за окном оживает)
	{a: tw(548.2), f: ({st, u, T}) => { ride(st, T, {speed: 0.8}); gpa(st, T, {eye: 'dot', mouth: 'open', talk: talk(T, 0.8)}); kidRide(st, T); cam(st, Bu(1.0, 1.6, 0.3), Bu(4.5, 1.3, -0.4), 44); call(st, '"BAKERY!"', T, wAt(548.2)); }},
	// 24 · «там ты встретил бабушку, — говоришь ты»
	{a: tw(549.6), f: ({st, u, T}) => { ride(st, T, {speed: 0.8}); gpa(st, T); const k = kidRide(st, T, {mouth: 'open', talk: talk(T, 0.6)}); close(st, k, 1.1, u, {side: 0.4}); }},
	// 25 · «она продала тебе подгоревшую булочку»: воспоминание — пекарня, юная бабушка протягивает чёрную булочку
	{a: tw(551.6), f: ({st, u, T}) => { memory(st, T, [26, 1.4, -6.8]); const gm = stand(st, 'lunchLady', M(26, 0.12, -6.6), 0.2, T, 'hands', {face: {eye: 'happy', mouth: 'smirk'}}); const b = inHand(st, 'bun', gm, 'R', {s: 1.4}); b.traverse((o: any) => { if (o.material?.color) o.material.color.multiplyScalar(0.35); });
		stand(st, 'grandpa', M(27.2, 0.12, -5.6), PI + 0.7, T, 'idle', {face: {eye: 'wide', mouth: 'o'}}); cam(st, M(28.8, 1.5, -3.5), M(26.6, 1.3, -6.2), 40); chalk(st, 'BURNT BUN', 600, 200, 80, T, wAt(551.9)); }},
	// 26 · «ты всё равно на ней женился»: кольцо из мела вокруг булочки → сердце
	{a: tw(553.1), f: ({st, u, T}) => { memory(st, T, [26.6, 1.4, -6.2]); stand(st, 'lunchLady', M(26, 0.12, -6.6), 0.2, T, 'laugh'); stand(st, 'grandpa', M(27.0, 0.12, -5.9), PI + 0.7, T, 'laugh');
		cam(st, M(28.2, 1.6, -3.8), M(26.5, 1.4, -6.2), 36); const p = eOut(pr(T, 553.4, 0.8)); const pts = Array.from({length: 30}, (_, i) => { const a = (i / 29) * PI * 2; return [960 + 160 * Math.pow(Math.sin(a), 3), 300 - 10 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; }); st.ov.chalk(pts as any, p, {w: 8, color: '#ff8a7a'}); }},
	// 27 · «он смеётся, будто слышит впервые»
	{a: tw(554.4), f: ({st, u, T}) => { ride(st, T, {speed: 0.8}); const g = gpa(st, T, {eye: 'happy', mouth: 'laugh', talk: 0.5 + 0.5 * Math.abs(Math.sin(T * 14))}, [-0.1, -0.4, 0]); const h = g.headPos(); cam(st, [h.x + 0.9, h.y + 0.05, h.z + 0.4], [h.x, h.y, h.z], 32); shake(st, 0.3, T); }},
	// 28 · «Фонтан»
	{a: tw(556.6), f: ({st, u, T}) => { ride(st, T, {speed: 0.8}); gpa(st, T, {eye: 'dot', mouth: 'open', talk: talk(T)}); kidRide(st, T); cam(st, Bu(0.5, 1.5, -0.6), Bu(4.5, 1.3, -0.3), 44); call(st, '"FOUNTAIN!"', T, wAt(556.6)); }},
	// 29 · «там ты прыгнул за детским шариком. В полной форме»: молодой водитель в форме в фонтане, шарик в руке
	{a: tw(557.3), f: ({st, u, T}) => { memory(st, T, [37, 1, -5.4]); const g = stand(st, 'grandpa', M(37.3, 0.12 - 0.35, -5.2), 0.4, T, 'cheer', {face: {eye: 'happy', mouth: 'grin'}}); const b = inHand(st, 'balloon', g, 'R', {s: 1.3});
		stand(st, 'girl', M(35.3, 0.12, -3.6), -0.9, T, 'cheer', {s: 0.8}); dolly(st, M(34.5, 1.3, -1.6), M(35.2, 1.4, -1.8), M(37, 1.3, -5.2), M(37, 1.5, -5.2), u, 42); void b; chalk(st, 'FULL UNIFORM', 1450, 880, 70, T, wAt(559.7)); }},
	// 30 · «он смеётся сильнее»
	{a: tw(561.1), f: ({st, u, T}) => { ride(st, T, {speed: 0.8}); const g = gpa(st, T, {eye: 'closed', mouth: 'laugh', talk: 0.6 + 0.4 * Math.abs(Math.sin(T * 16))}, [-0.2, -0.3, 0]); kidRide(st, T, {eye: 'happy', mouth: 'grin'}); close(st, g, 1.5, u, {side: 0.4}); shake(st, 0.6, T); }},
	// 31 · «Больница»
	{a: tw(562.9), f: ({st, u, T}) => { ride(st, T, {speed: 0.5}); gpa(st, T, {eye: 'dot', mouth: 'open', talk: talk(T)}); cam(st, Bu(2.0, 1.5, 0.4), Bu(4.5, 1.3, -0.5), 40); call(st, '"HOSPITAL!"', T, wAt(562.9)); }},
	// 32 · «там родилась твоя дочь»: город-голова, больничные часы, огонёк в окне
	{a: tw(563.6), f: ({st, u, T}) => { memory(st, T, [58, 4, -7.4]); dolly(st, M(52, 1.4, 2), M(54, 2.2, 0), M(58, 5, -7.4), M(58, 6, -7.4), u, 40); chalk(st, 'IT’S A GIRL', 1450, 220, 80, T, wAt(564.4), {color: '#ffd36a'}); }},
	// 33 · «ты поставил автобус поперёк двух полос»: вид сверху, автобус по диагонали, машины сигналят
	{a: tw(565.1), f: ({st, u, T}) => { memory(st, T, [58, 0, 1.6], {busX: 58, busYaw: 0.9}); cam(st, M(58, 22, 10), M(58, 0, 1), 40); chalk(st, '2 LANES', 600, 200, 80, T, wAt(566.4)); chalk(st, 'HONK!', 1500, 700, 70, T, 566.0, {color: '#ff8a7a'}); }},
	// 34 · «он замолкает»
	{a: tw(567.4), f: ({st, u, T}) => { ride(st, T, {speed: 0.3}); const g = gpa(st, T, {eye: 'dot', mouth: 'flat', blink: 0, look: [0, -0.2]}); const h = g.headPos(); cam(st, [h.x - 0.6, h.y, h.z + 0.7], [h.x, h.y, h.z], 30); }},
	// 35 · «потом кивает»
	{a: tw(568.7), f: ({st, u, T}) => { ride(st, T, {speed: 0.3}); const g = gpa(st, T, {eye: 'sad', mouth: 'smile'}, [0.2 * Math.max(0, Math.sin((T - 568.9) * 4)), 0, 0]); const h = g.headPos(); cam(st, [h.x - 0.5, h.y + 0.02, h.z + 0.6], [h.x, h.y, h.z], 28); }},
	// 36 · «500 дней ты парковал его истории»: стена билетов — каждый билет оказывается сценой (мел)
	{a: tw(570.1), f: ({st, u, T}) => { st.lightShot('lamp_night', {focus: vv(Hm(-1, 1.5, -2.5))}); useHome(st, T); homeState(T, {tickets: 500, empty: 2, night: true});
		dolly(st, Hm(-1, 1.5, 0.8), Hm(-1, 1.55, -0.6), Hm(-1, 1.5, H_WALL.z), Hm(-1, 1.5, H_WALL.z), u, 46); chalk(st, '500 DAYS = HIS STORIES', 960, 170, 80, T, wAt(570.6), {color: '#ffd36a'}); }},
	// 37 · «просто не знал зачем»
	{a: tw(573.2), f: ({st, u, T}) => { ride(st, T, {speed: 0.8}); const k = kidRide(st, T, {eye: 'sad', mouth: 'smile'}); close(st, k, 1.0, u, {side: 0.5}); }},
	// 38 · «остановка за остановкой ты их возвращаешь»: в голове автобус едет, фонари зажигаются следом
	{a: tw(574.9), f: ({st, u, T}) => { const bx = -40 + (T - 574.9) * 16; st.lightShot('night_blue', {focus: vv(M(bx, 1, 0))}); useMind(st, T); mindState(T, {freeze: 1, busX: bx, night: 1, lit: clamp((bx + 64) / 130), growth: 3}); st.skyMat.uniforms.tint.value.set(0.25, 0.28, 0.55);
		dolly(st, M(bx - 10, 4, 10), M(bx - 6, 4, 10), M(bx + 2, 1, 1.6), M(bx + 8, 1, 1.6), u, 50); }},
	// 39 · «к последней остановке он хохочет так, что трясётся весь автобус»: снаружи — автобус подпрыгивает на рессорах
	{a: tw(577.1), f: ({st, u, T}) => { ride(st, T, {speed: 1}); gpa(st, T, {eye: 'closed', mouth: 'laugh', talk: 0.6 + 0.4 * Math.abs(Math.sin(T * 18)), tear: 1}, [-0.25, -0.3, 0]); kidRide(st, T, {eye: 'closed', mouth: 'laugh', talk: 0.6 + 0.4 * Math.abs(Math.sin(T * 15))});
		dolly(st, Bu(-2.5, 1.7, 0.6), Bu(-1.5, 1.7, 0.4), Bu(4.5, 1.2, -0.3), Bu(4.5, 1.2, -0.3), u, 46); shake(st, 1.4, T); chalk(st, 'HA HA HA', 960, 170, 100, T, wAt(578.4), {color: '#ffd36a'}); }},
	{a: tw(579.4), f: ({st, u, T}) => { st.lightShot('night_blue', {focus: vv(Tn(T_DEPOT[0], 1.5, T_DEPOT[1]))}); useTown(st, T); townState(T, {night: true, busX: T_DEPOT[0], busZ: T_DEPOT[1] + 4, busYaw: 0});
		cam(st, Tn(T_DEPOT[0] - 8, 1.4, T_DEPOT[1] + 10), Tn(T_DEPOT[0], 1.3, T_DEPOT[1] + 4), 40); shake(st, 1.5, T); }},
	// 40 · «тем вечером два билета на два пустых гвоздя»
	{a: tw(581.2), f: ({st, u, T}) => { st.lightShot('lamp_night', {focus: vv(Hm(0.5, 1.5, -2.5))}); useHome(st, T); const n = T > 582.4 ? (T > 583.2 ? 502 : 501) : 500; homeState(T, {tickets: n, empty: 502 - n, night: true});
		const tp = ticketPos(501); stand(st, 'you', Hm(tp[0] + 0.2, 0, H_WALL.z + 0.6), PI, T, 'idle', {...KID, pre: (c) => { c.arm('R', ry(-0.1, 0.9, 0.5, PI), ry(-0.05, 1.3, 0.55, PI)); }});
		cam(st, Hm(tp[0] + 1.2, 1.4, H_WALL.z + 1.6), Hm(tp[0], tp[1], H_WALL.z), 36); }},
	// 41 · «День 503»
	{a: tw(584.5), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(Hm(0.5, 1.5, -2.5))}); useHome(st, T); homeState(T, {tickets: 503}); const tp = ticketPos(502);
		day(st, 503, Hm(tp[0], 0.55, H_WALL.z + 0.05), 0, T, wAt(584.5), 0.5); dolly(st, Hm(tp[0] + 0.2, tp[1], -1.4), Hm(tp[0] + 0.6, tp[1] + 0.2, -0.4), Hm(tp[0], tp[1], H_WALL.z), Hm(tp[0] - 0.4, tp[1], H_WALL.z), u, 40); }},
	// 42 · «503 вещи. И теперь часть из них — его»: на стене выделяются его билеты золотом
	{a: tw(586.7), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(Hm(-1, 1.5, -2.5))}); useHome(st, T); homeState(T, {tickets: 503}); dolly(st, Hm(-1, 1.6, 0.0), Hm(-1, 1.6, 1.6), Hm(-1, 1.5, H_WALL.z), Hm(-1, 1.5, H_WALL.z), u, 48);
		chalk(st, '503', 960, 170, 120, T, wAt(586.7)); if (T > wAt(588.0)) chalk(st, '+ HIS', 960, 900, 90, T, wAt(588.6), {color: '#ffd36a'}); }},
	// 43 · «Банан снова ест, потом звонит в колокольчик»
	{a: tw(590.4), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(Hm(H_BOWL[0], 1, H_BOWL[2]))}); useHome(st, T); const r1 = T > 591.4 ? Math.exp(-(T - 591.4) * 3) : 0, r2 = T > 593.0 ? Math.exp(-(T - 593.0) * 3) : 0;
		homeState(T, {tickets: 503, bell: true, bellRing: Math.max(r1, r2), fish: {mode: 'turn'}}); cam(st, Hm(H_BOWL[0] + 0.7, 1.15, H_BOWL[2] + 0.45), Hm(H_BOWL[0], 1.0, H_BOWL[2]), 32);
		if (r1 > 0.05) chalk(st, 'DING', 1400, 260, 90, T, 591.4, {color: '#ffd36a'}); if (r2 > 0.05) chalk(st, 'DING ×2', 1400, 400, 90, T, 593.0, {color: '#ffd36a'}); }},
];
export const act9: Shot[] = S.map(driftWrap({})).map(qaWrap);
void orbit; void back; void eIn; void eIO; void FACES; void put; void T_STOP; void PUNCH; void ticketPos; void lerp;
