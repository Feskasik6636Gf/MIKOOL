// АКТ 5 (111,9–190,5 с): 1000 дней назад. Студия смеётся над 13-летним героем (ряд 12, дедушка). Автобус №9, 5 вещей, «Banana?»,
// чемпион-ребёнок и мама с табличкой IQ, «Even a goldfish…», клип, стикеры, сосед с пузырями, зоомагазин, рыбка Банан.
import type {Shot} from './common';
import {driftWrap} from './drift';
import {qaWrap} from './qa';
import {tw, wAt, stand, walk, sit, orbit, dolly, close, day, chalk, chalkAt, lookAt, yawTo, V, clamp, lerp, eOut, eIn, eIO, back, PI, pr, ry, put, cam, FACES, blinkAt, talk} from './kit2';
import type {Char} from './kit2';
import {useStudio, studioState, HERO_POD, CHAMP_POD, HOST_POS, SEAT, CAMRIG} from '../film/sets/studio';
import {host, micAt, HERO_YAW, CHAMP_YAW, behind} from '../film/rig';
import {useHome, homeState, H_COUCH, H_TV, H_BOWL, H_DESK, H_FRIDGE} from '../film/sets/home';
import {useTown, townState, T_FENCE, T_PET, T_STOP, T_BUS_Z} from '../film/sets/town';
import {useBus9, bus9State, BSEATS, DRIVER} from '../film/sets/bus9';
import {useInside, insideState, I_CAF, I_HOSP} from '../film/sets/inside';
import {show, inHand, bagFish} from '../film/props2';
import {KS, KH} from './common';

const F = (x: number, y: number, z: number) => [1000 + x, y, z];
const Hm = (x: number, y: number, z: number) => [2200 + x, y, z];
const Tn = (x: number, y: number, z: number) => [2600 + x, y, z];
const Bu = (x: number, y: number, z: number) => [1800 + x, y, z];
const In = (x: number, y: number, z: number) => [3000 + x, y, z];
const vv = (p: number[]) => V(p[0], p[1], p[2]);
const KID = {s: KS, head: KH};
// места в зале (прошлое): ряд 12 — третий ярус трибун
const ROW12 = {z: 13.1, y: 1.05};
const kidSeat = F(-1.6, ROW12.y, ROW12.z), gpaSeat = F(-0.8, ROW12.y, ROW12.z);

function past(st: any, T: number, light: any = 'past_cold', focus = [0, 1.2, 0], s: any = {}) {
	st.lightShot(light, {focus: vv(F(focus[0], focus[1], focus[2]))});
	const L = useStudio(st, T); studioState(st, T, {past: true, heroCount: '0', champCount: 'IQ 162', screen: {mode: 'logo'}, beams: 0.8, ...s}); return L;
}
/** 13-летний герой на трибуне, рядом дедушка */
function audience(st: any, T: number, kidFace: any = {}, gpaFace: any = {}, o: {gpaLaugh?: boolean; kidAct?: any; gpaAct?: any} = {}) {
	const k = sit(st, 'you', kidSeat, PI, T, {...KID, seatH: 0.45, act: o.kidAct, face: {eye: 'dot', mouth: 'smile', ...kidFace}});
	const g = sit(st, 'grandpa', gpaSeat, PI, T, {act: o.gpaAct, face: {eye: 'happy', mouth: 'smile', ...gpaFace}});
	return {k, g};
}
const gpaGlasses = (st: any, g: Char) => { const h = g.headPos(); const y = g.root.rotation.y; show(st, 'glasses', [h.x + Math.sin(y) * 0.07, h.y + 0.13, h.z + Math.cos(y) * 0.07], [-0.45, y, 0], 1.1); };   // очки подняты на козырёк фуражки, не висят над ней
/** 13-летний герой у подиума добровольца */
function kidPodium(st: any, L: any, T: number, face: any = {}, pre?: (c: Char) => void) {
	const p = behind(L, HERO_POD, HERO_YAW, 0.55); return put(st, 'you', [p.x, 0, p.z], {...KID, clip: 'Idle_Loop', ct: T, yaw: HERO_YAW, face: {eye: 'dot', mouth: 'flat', blink: blinkAt(T, 1), ...face}, pre});
}
function champKid(st: any, L: any, T: number, face: any = {}, pre?: (c: Char) => void, turn?: number[]) {
	const p = behind(L, CHAMP_POD, CHAMP_YAW, 0.55); return put(st, 'champKid', [p.x, 0, p.z], {...KID, clip: 'Idle_Loop', ct: T + 0.4, yaw: CHAMP_YAW, face: {...FACES.smug, blink: blinkAt(T, 4), ...face}, pre, turn});
}
const MOM = F(SEAT[0] + 1.0, 0, SEAT[1] + 0.1);
function mom(st: any, T: number, k = 1) {
	const c = sit(st, 'champMom', MOM, PI, T, {face: {eye: 'happy', mouth: 'grin', blink: blinkAt(T, 9)}, pre: (ch) => { ch.arm('R', ry(-0.3, 0.6, 0.5, PI), ry(-0.1, 1, 0.2, PI)); ch.arm('L', ry(0.3, 0.6, 0.5, PI), ry(0.1, 1, 0.2, PI)); ch.hand('L', 'grip'); ch.hand('R', 'grip'); }});
	const hp = c.handPos('L').add(c.handPos('R')).multiplyScalar(0.5);
	return {c, sign: [hp.x, hp.y + 0.18, hp.z - 0.05]};
}
/** пять вещей на столе ведущего (n — сколько видно) */
const ITEMS = ['trumpet', 'umbrella', 'sock', 'key', 'duck'];
function items(st: any, n = 5, lift = -1, k = 0) {
	ITEMS.slice(0, n).forEach((it, i) => { const up = 0;   // вещи лежат на столе (подъём без руки выглядел как левитация)
		const p = F(-0.6 + i * 0.3, 1.05 + up, HOST_POS[1] + 0.35); show(st, it, p, it === 'umbrella' ? [0, 0, PI / 2] : it === 'key' ? [-PI / 2, 0, 0.3 + i * 0.4] : [0, 0.3 + i * 0.4, 0], it === 'umbrella' ? 0.35 : 1); });
}
function bus(st: any, T: number, o: any = {}, light: any = 'interior_day') { st.lightShot(light, {focus: vv(Bu(0, 1.2, 0))}); const L = useBus9(st, T); bus9State(T, o); return L; }
function gpaDrive(st: any, T: number, face: any = {}) { return sit(st, 'grandpa', Bu(DRIVER[0] - 0.05, 0, DRIVER[1]), PI / 2, T, {clip: 'Driving_Loop', seatH: 0.57, face: {eye: 'dot', mouth: 'smile', blink: blinkAt(T, 3), ...face}}); }
function town(st: any, T: number, o: any = {}, light: any = 'sunset_side_long', f = [0, 1, 0]) { st.lightShot(light, {focus: vv(Tn(f[0], f[1], f[2]))}); const L = useTown(st, T); townState(T, o); return L; }
function home(st: any, T: number, o: any = {}, light: any = 'interior_day') { st.lightShot(light, {focus: vv(Hm(2, 1.2, 0))}); const L = useHome(st, T); homeState(T, o); return L; }
function laughCrowd(st: any, T: number) {   // первый ряд хохочет (прошлое)
	[['fanA', -2], ['fanB', -1], ['fanC', 1], ['guard', 2.1], ['cam1', 3.0]].forEach(([id, dx], i) => { const p = F(SEAT[0] + (dx as number), 0, SEAT[1] + 0.1);
		sit(st, id as string, p, PI, T, {act: 'laugh', s: id === 'fanB' ? 0.86 : 1, ct: T + i}); });
}

const S: Shot[] = [
	// 0 · «1000 дней назад»: перемотка — студия выцветает в холодный свет, зал хохочет, камера с ведущего к трибунам
	{a: tw(111.9), in: 'flash', f: ({st, u, T}) => { const L = past(st, T, 'past_cold', [0, 1.5, 8]); laughCrowd(st, T); audience(st, T, {mouth: 'flat', eye: 'dot'}, {mouth: 'smile'});
		host(st, L, T, 'present'); dolly(st, F(0, 3.2, 2.5), F(0.5, 2.6, 4.5), F(0, 1.4, 10), F(-1, 1.6, 12), u, 46); st.pipe.post.radial = 0.1 * (1 - u);
		chalk(st, '1000 DAYS AGO', 960, 160, 100, T, wAt(111.9)); }},
	// 1 · «эта же студия смеялась над тобой»: веер смеющихся лиц первого ряда
	{a: tw(114.0), f: ({st, u, T}) => { past(st, T, 'past_cold', [1.2, 1, 7.4]); laughCrowd(st, T);
		dolly(st, F(-1.5, 1.2, 5.6), F(4.5, 1.2, 5.6), F(-0.5, 1.0, 7.5), F(4.0, 1.0, 7.5), u, 40); }},
	// 2 · «тебе 13»: ребёнок на трибуне, кроссовки не достают до пола
	{a: tw(116.0), f: ({st, u, T}) => { past(st, T, 'past_cold', [-1.6, 1.4, 13]); const {k} = audience(st, T, {eye: 'wide', mouth: 'small', look: [0, -0.1]});
		close(st, k, 1.3, u, {side: 0.1, fov: 36}); chalk(st, '13', 1480, 300, 200, T, wAt(116.2)); }},
	// 3 · «ряд 12»: общий план трибун, стрелка мелом на ребёнка
	{a: tw(117.2), f: ({st, u, T}) => { past(st, T, 'past_cold', [-1, 1.4, 12]); audience(st, T); laughCrowd(st, T);
		dolly(st, F(-4, 2.0, 4.0), F(-3.5, 2.2, 4.6), F(-1.2, 1.6, 12), F(-1.2, 1.6, 12.4), u, 36);
		const q = st.ov.P(vv(kidSeat).add(V(0, 0.9, 0))); st.ov.chalk([[q[0] + 260, q[1] - 160], [q[0] + 40, q[1] - 20]], eOut(pr(T, wAt(117.4), 0.3)), {w: 9});
		chalk(st, 'ROW 12', q[0] + 330, q[1] - 200, 90, T, wAt(117.4)); }},
	// 4 · «дедушка привёл тебя»: дедушка в фуражке, очки на лбу, жуёт попкорн, гордо показывает на внука соседям
	{a: tw(118.3), f: ({st, u, T}) => { past(st, T, 'past_cold', [-0.8, 1.6, 13]); const {g} = audience(st, T, {eye: 'happy'}, {eye: 'happy', mouth: 'grin', talk: talk(T, 0.6)});
		gpaGlasses(st, g); close(st, g, 1.4, u, {side: -0.45, fov: 36}); }},
	// 5 · «автобус номер 9»: днём, автобус подкатывает к остановке, за рулём дедушка
	{a: tw(119.5), f: ({st, u, T}) => { town(st, T, {busX: lerp(-30, -9, eOut(u, 2))}, 'sunset_side_long', [-10, 1, 2]);
		stand(st, 'fanA', Tn(T_STOP[0] + 1, 0.12, T_STOP[1]), PI * 0.5, T, 'idle');
		dolly(st, Tn(-4, 1.2, 6.5), Tn(-5, 1.0, 5.5), Tn(-14, 1.6, 1.6), Tn(-9, 1.6, 1.6), u, 42); chalk(st, '9', 1500, 300, 220, T, wAt(119.9), {color: '#ffd36a'}); }},
	// 6 · «последняя остановка — телестудия»: салон, ребёнок у окна, за окном вывеска MIND MASTERS
	{a: tw(120.6), f: ({st, u, T}) => { bus(st, T, {speed: 1 - u}); const kp = BSEATS[22];
		const k = sit(st, 'you', Bu(kp[0], 0, kp[1]), PI / 2 + 0.5, T, {...KID, seatH: 0.51, face: {eye: 'wide', mouth: 'o', look: [0.5, 0.1]}}); gpaDrive(st, T);
		cam(st, Bu(kp[0] + 1.3, 1.3, kp[1] - 0.6), Bu(kp[0], 1.0, kp[1] + 0.4), 44); chalk(st, 'LAST STOP: TV STUDIO', 960, 170, 80, T, wAt(121.2)); }},
	// 7 · «водил этот автобус 41 год»: дедушка за рулём, руль крутится, за окном бежит город
	{a: tw(122.9), f: ({st, u, T}) => { bus(st, T, {speed: 1.4, wheel: Math.sin(T * 1.3) * 0.5}); const g = gpaDrive(st, T, {mouth: 'grin'});
		dolly(st, Bu(DRIVER[0] - 1.3, 1.5, DRIVER[1] + 1.1), Bu(DRIVER[0] - 0.9, 1.45, DRIVER[1] + 0.9), [g.headPos().x, 1.3, g.headPos().z], [g.headPos().x + 0.3, 1.3, g.headPos().z], u, 40);
		chalk(st, '41 YEARS', 1450, 220, 110, T, wAt(124.2)); }},
	// 8 · «47 остановок»: схема маршрута над окнами, камера едет вдоль точек
	{a: tw(125.6), f: ({st, u, T}) => { bus(st, T, {speed: 1}); gpaDrive(st, T);
		dolly(st, Bu(-3.2, 1.9, 0.2), Bu(1.0, 1.9, 0.2), Bu(-3.0, 2.1, -1.2), Bu(1.2, 2.1, -1.2), u, 40); chalk(st, '47', 960, 860, 170, T, wAt(125.8)); }},
	// 9 · «знает всех наизусть»: пассажиры входят, он машет каждому, они машут в ответ
	{a: tw(127.1), f: ({st, u, T}) => { bus(st, T, {speed: 0}); const g = gpaDrive(st, T, {eye: 'happy', mouth: 'grin', talk: talk(T, 0.6)});
		walk(st, 'fanA', Bu(4.0, 0, 1.0), Bu(2.6, 0, 0.0), u, T, {face: {eye: 'happy', mouth: 'grin'}}); stand(st, 'fanC', Bu(3.7, 0, 0.6), -PI / 2 - 0.4, T, 'wave');
		cam(st, Bu(1.5, 1.6, -0.2), Bu(4.2, 1.3, 0.0), 46); void g; }},
	// 10 · «до сих пор носит фуражку»: фуражка крупно, начищенная кокарда
	{a: tw(128.9), f: ({st, u, T}) => { home(st, T, {}, 'interior_day'); const g = stand(st, 'grandpa', Hm(4.6, 0, -1.2), 0.2, T, 'idle', {face: {eye: 'happy', mouth: 'smile'}});
		const h = g.headPos(); dolly(st, [h.x + 0.2, h.y + 0.5, h.z + 0.9], [h.x + 0.1, h.y + 0.3, h.z + 0.7], [h.x, h.y + 0.15, h.z], [h.x, h.y + 0.1, h.z], u, 32); }},
	// 11 · «на ужин»: за столом в фуражке, суп
	{a: tw(130.8), f: ({st, u, T}) => { home(st, T, {}, 'lamp_night'); const g = sit(st, 'grandpa', Hm(4.4, 0, -1.3), PI, T, {face: {eye: 'happy', mouth: 'open', talk: talk(T, 0.5)}});
		const k = sit(st, 'you', Hm(4.4, 0, -2.4), 0, T, {...KID}); show(st, 'mug', Hm(4.4, 0.95, -1.85), [0, 0, 0], 1.3);
		cam(st, Hm(5.8, 1.4, -1.8), Hm(4.4, 1.1, -1.8), 40); void g; void k; }},
	// 12 · «к стоматологу»: в кресле врача, рот открыт, фуражка на месте
	{a: tw(131.6), f: ({st, u, T}) => { st.lightShot('cool_hosp', {focus: vv(In(I_HOSP - 1.5, 1, -2))}); useInside(st, T); insideState(T, {});
		sit(st, 'grandpa', In(I_HOSP - 1.5, 0, -1.8), 0, T, {face: {eye: 'wide', mouth: 'open', jaw: 0.6, talk: 0}}); stand(st, 'doctor', In(I_HOSP - 0.8, 0, -1.2), -2.2, T, 'idle', {face: {eye: 'half', mouth: 'flat'}});
		cam(st, In(I_HOSP - 0.3, 1.5, 0.2), In(I_HOSP - 1.5, 1.2, -1.8), 40); }},
	// 13 · «никогда не может найти очки»: ищет под подушками дивана
	{a: tw(132.6), f: ({st, u, T}) => { home(st, T, {}); const g = put(st, 'grandpa', Hm(H_COUCH[0] + 0.4, 0, H_COUCH[1] - 0.7), {clip: 'Crouch_Idle_Loop', ct: T, yaw: PI, face: {eye: 'dot', mouth: 'frown', browY: 0.7, look: [0.4 * Math.sin(T * 4), -0.3]}});
		gpaGlasses(st, g); show(st, 'cookie', Hm(H_COUCH[0], 0.02, H_COUCH[1] - 1.2), [0, 0, 0]);
		dolly(st, Hm(H_COUCH[0] + 1.5, 1.0, H_COUCH[1] - 2.6), Hm(H_COUCH[0] + 1.2, 0.9, H_COUCH[1] - 2.2), Hm(H_COUCH[0] + 0.4, 0.8, H_COUCH[1] - 0.7), Hm(H_COUCH[0] + 0.4, 0.8, H_COUCH[1] - 0.7), u, 40); }},
	// 14 · «они у него на голове»: внук молча показывает пальцем на лоб
	{a: tw(134.3), f: ({st, u, T}) => { home(st, T, {}); const g = stand(st, 'grandpa', Hm(H_COUCH[0] + 0.4, 0, H_COUCH[1] - 0.7), -2.6, T, 'shrug'); gpaGlasses(st, g);
		const k = stand(st, 'you', Hm(H_COUCH[0] - 0.6, 0, H_COUCH[1] - 1.6), 0.7, T, 'point', {...KID, face: {eye: 'half', mouth: 'smirk'}});
		const h = g.headPos(); cam(st, [h.x - 0.9, h.y + 0.05, h.z - 1.0], [h.x, h.y + 0.1, h.z], 36); st.ov.circle(...(st.ov.P(V(h.x, h.y + 0.2, h.z)).slice(0, 2) as [number, number]), 110, 70, eOut(pr(T, wAt(134.5), 0.3)), {w: 8}); void k; }},
	// ===== студия, прошлое: волонтёр =====
	// 15 · «ведущий показывает в зал»
	{a: tw(135.3), f: ({st, u, T}) => { const L = past(st, T, 'past_cold', [0, 1.4, -2.6]); const h = host(st, L, T, 'present'); audience(st, T);
		cam(st, F(1.5, 1.7, 0.2), F(0, 1.5, -3.0), 38); micAt(st, h); }},
	// 16 · «на тебя»: луч прожектора падает на ребёнка, соседи оборачиваются
	{a: tw(137.0), in: 'zoom', f: ({st, u, T}) => { past(st, T, 'past_cold', [-1.6, 1.4, 13]); const {k} = audience(st, T, {eye: 'wide', mouth: 'o', pupil: 0.5}, {eye: 'wide', mouth: 'grin'});
		close(st, k, lerp(3, 1.4, eOut(u * 1.5)), u, {side: 0, fov: 36});
		const q = st.ov.P(k.headPos()); st.ov.circle(q[0], q[1], 260, 300, 1, {w: 4, color: '#fff6c8'}); }},
	// 17 · «доброволец»: ребёнок спускается по ступеням к сцене, дедушка подталкивает
	{a: tw(138.2), f: ({st, u, T}) => { past(st, T, 'past_cold', [-2, 1, 6]); walk(st, 'you', F(-2.4, 0, 9.5), F(-2.4, 0, 4.2), u, T, {...KID, face: {eye: 'dot', mouth: 'flat', sweat: 1}});
		sit(st, 'grandpa', gpaSeat, PI, T, {face: {eye: 'happy', mouth: 'grin'}}); cam(st, F(-0.5, 1.6, 2.0), F(-2.4, 1.0, 6.5), 44); chalk(st, 'VOLUNTEER', 1450, 200, 90, T, wAt(138.2)); }},
	// 18 · «пять вещей, десять секунд»: ведущий снимает ткань с подноса, таймер на экране
	{a: tw(138.9), f: ({st, u, T}) => { const L = past(st, T, 'past_cold', [0, 1.2, -2.4], {screen: {mode: 'timer', v: 10}}); host(st, L, T, 'present'); items(st, 5);
		kidPodium(st, L, T, {eye: 'wide', mouth: 'o'}); dolly(st, F(-0.2, 1.8, -0.6), F(0, 1.6, -1.0), F(0, 1.1, -2.3), F(0, 1.1, -2.3), u, 42);
		chalk(st, '5 THINGS · 10 s', 960, 170, 90, T, wAt(138.9)); }},
	// 19–23 · труба, зонт, носок, ключ, уточка — каждая вещь поднимается крупно
	...([[140.8, 0, 'TRUMPET'], [141.8, 1, 'UMBRELLA'], [142.8, 2, 'SOCK'], [143.7, 3, 'KEY'], [144.5, 4, 'RUBBER DUCK']] as [number, number, string][]).map(([t0, i, name]): Shot => ({a: tw(t0), f: ({st, u, T}) => {
		const L = past(st, T, 'sunset_rim_closeup', [-0.6 + i * 0.3, 1.1, -2.2], {screen: {mode: 'timer', v: 10 - (T - 138.9)}}); host(st, L, T, 'present'); items(st, 5, i, u);
		const p = F(-0.6 + i * 0.3, 1.15, HOST_POS[1] + 0.35); const sd = i % 2 ? 1 : -1;
		dolly(st, [p[0] + sd * 0.5, 1.35, p[2] + 0.7], [p[0] + sd * 0.35, 1.3, p[2] + 0.55], p, p, u, 34); chalk(st, name, 960, 900, 100, T, wAt(t0), {color: '#ffd36a'}); }})),
	// 24 · «запомни»: ткань накрывает поднос, ребёнок зажмурился, губы шевелятся
	{a: tw(145.6), f: ({st, u, T}) => { const L = past(st, T, 'past_cold', [-2.5, 1.2, 0.2], {screen: {mode: 'timer', v: 0}}); const k = kidPodium(st, L, T, {eye: 'closed', mouth: 'small', talk: talk(T, 0.4), sweat: 2});
		close(st, k, 1.0, u, {side: 0.3, fov: 32}); chalk(st, 'LOCK IT IN', 960, 170, 90, T, wAt(145.6)); }},
	// 25 · «три миллиона смотрят»: красная лампа камеры, телевизоры по городу
	{a: tw(146.7), f: ({st, u, T}) => { past(st, T, 'past_cold', [CAMRIG[0], 1.6, CAMRIG[1]], {onair: 1}); put(st, 'cam1', F(CAMRIG[0] - 0.2, 0, CAMRIG[1] + 0.9), {yaw: PI * 0.8, ct: T});
		dolly(st, F(CAMRIG[0] + 0.8, 1.9, CAMRIG[1] + 1.2), F(CAMRIG[0] + 0.4, 1.8, CAMRIG[1] + 0.6), F(CAMRIG[0], 1.7, CAMRIG[1]), F(CAMRIG[0], 1.7, CAMRIG[1]), u, 36);
		chalk(st, '3,000,000', 960, 200, 140, T, wAt(146.9), {color: '#ff8a7a'}); }},
	// 26 · «ты открываешь рот»: ребёнок крупно, зал затих
	{a: tw(148.8), f: ({st, u, T}) => { const L = past(st, T, 'sunset_rim_closeup', [-2.5, 1.2, 0.2]); const k = kidPodium(st, L, T, {eye: 'wide', mouth: 'o', jaw: 0.3 * u, pupil: 0.6, sweat: 2});
		close(st, k, 0.9, u, {side: 0.15, fov: 30, push: 0.3}); }},
	// 27 · «Банан?»
	{a: tw(150.1), f: ({st, u, T}) => { const L = past(st, T, 'sunset_rim_closeup', [-2.5, 1.2, 0.2]); const k = kidPodium(st, L, T, {eye: 'dot', mouth: 'open', talk: talk(T, 0.7), browY: 0.7});
		close(st, k, 1.2, u, {side: 0.35, fov: 32}); chalk(st, 'BANANA?', 1420, 300, 130, T, wAt(150.1), {color: '#ffe060'}); }},
	// 28 · «банана не было»: стол — пять вещей, мел перечёркивает нарисованный банан
	{a: tw(150.9), f: ({st, u, T}) => { past(st, T, 'past_cold', [0, 1.1, -2.2]); items(st, 5);
		cam(st, F(0, 2.0, -1.2), F(0, 1.05, -2.25), 40); const p = 0.2 + eOut(pr(T, 151.2, 0.4));
		st.ov.chalk([[860, 760], [920, 820], [1010, 830], [1080, 780]], p, {w: 14, color: '#ffe060'}); if (T > 151.6) st.ov.chalk([[820, 700], [1120, 880]], eOut(pr(T, 151.6, 0.25)), {w: 12}); }},
	// 29 · «чемпиону тоже 13»
	{a: tw(152.4), f: ({st, u, T}) => { const L = past(st, T, 'past_cold', [2.5, 1.2, 0.2]); const c = champKid(st, L, T);
		close(st, c, 1.6, u, {side: -0.35, fov: 36}); chalk(st, '13', 600, 300, 180, T, wAt(152.6)); }},
	// 30 · «уже четыре титула»: четыре кубка у подиума, он протирает один
	{a: tw(154.3), f: ({st, u, T}) => { const L = past(st, T, 'sunset_low_back', [4.0, 1, -1]); champKid(st, L, T, {}, (c) => { c.arm('R', ry(0.2 + 0.05 * Math.sin(T * 9), -0.5, 0.8, CHAMP_YAW - 0.9), ry(0.1, 0.3, 0.9, CHAMP_YAW - 0.9)); c.hand('R', 'grip'); });
		dolly(st, F(5.5, 1.3, 2.0), F(5.0, 1.5, 1.4), F(3.5, 1.2, -0.5), F(3.3, 1.3, -0.5), u, 40); chalk(st, '× 4', 600, 260, 150, T, wAt(155.0)); }},
	// 31 · «мама в первом ряду»
	{a: tw(156.2), f: ({st, u, T}) => { past(st, T, 'past_cold', [SEAT[0] + 1, 1, SEAT[1]]); const {c} = mom(st, T); laughCrowd(st, T * 0.2);
		close(st, c, 1.6, u, {side: 0, fov: 38}); }},
	// 32 · «табличка с его IQ»: табличка «IQ 162» трясётся над головой
	{a: tw(157.8), f: ({st, u, T}) => { past(st, T, 'past_cold', [SEAT[0] + 1, 1.5, SEAT[1]]); const {c, sign} = mom(st, T);
		day(st, 'IQ 162', [sign[0] + Math.sin(T * 12) * 0.03, sign[1] + 0.25, sign[2]], PI, T, 157.6, 0.6);
		dolly(st, F(SEAT[0] + 1.6, 1.3, SEAT[1] - 1.8), F(SEAT[0] + 1.3, 1.6, SEAT[1] - 1.4), [sign[0], sign[1], sign[2]], [sign[0], sign[1] + 0.2, sign[2]], u, 38); void c; }},
	// 33 · «он наклоняется к микрофону»
	{a: tw(160.1), f: ({st, u, T}) => { const L = past(st, T, 'sunset_rim_closeup', [2.5, 1.2, 0.2]); const c = champKid(st, L, T, {eye: 'half', mouth: 'smirk'}, (ch) => ch.bend(/^spine_0[123]$/, 0.06 * eOut(u), 0, 0));
		const h = c.headPos(); cam(st, [h.x - 0.7, h.y - 0.1, h.z + 0.6], [h.x, h.y - 0.1, h.z], 32); }},
	// 34 · «Даже золотая рыбка смогла бы»
	{a: tw(162.0), f: ({st, u, T}) => { const L = past(st, T, 'sunset_rim_closeup', [2.5, 1.2, 0.2]); const c = champKid(st, L, T, {eye: 'half', mouth: 'open', talk: talk(T, 0.8), brow: -0.5});
		close(st, c, 1.0, u, {side: -0.2, fov: 30, push: 0.25}); chalk(st, '"EVEN A GOLDFISH…"', 960, 920, 80, T, wAt(162.2)); }},
	// 35 · «студия взрывается»: хохот, дрожит камера, ребёнок сжимается, дедушка встаёт
	{a: tw(164.1), f: ({st, u, T}) => { const L = past(st, T, 'past_cold', [0, 1.4, 6]); laughCrowd(st, T); champKid(st, L, T, {...FACES.grin});
		kidPodium(st, L, T, {eye: 'dot', mouth: 'frown', browY: 0.8, sweat: 3});
		stand(st, 'grandpa', F(-0.8, ROW12.y, ROW12.z), PI, T, 'sad'); cam(st, F(Math.sin(T * 40) * 0.03 - 3.2, 1.9, 5.6), F(0, 1.2, 0.6), 50); st.pipe.post.impact = 0.3 * Math.exp(-u * 3); }},
	// 36 · «к утру клип набрал 11 миллионов»: дома, ТВ показывает клип, счётчик растёт, ребёнок под пледом
	{a: tw(166.4), f: ({st, u, T}) => { home(st, T, {tv: 'clip', tvV: lerp(0.2e6, 11e6, eIO(u))}, 'lamp_night');
		sit(st, 'you', Hm(H_COUCH[0], 0, H_COUCH[1]), PI, T, {...KID, face: {eye: 'dot', mouth: 'frown', look: [0, 0.1]}});
		dolly(st, Hm(H_COUCH[0] + 0.3, 1.0, H_COUCH[1] + 1.3), Hm(H_COUCH[0] + 0.2, 1.1, H_COUCH[1] + 0.9), Hm(H_TV[0], 1.0, H_TV[1]), Hm(H_TV[0], 1.05, H_TV[1]), u, 42);
		chalk(st, '11,000,000 VIEWS', 960, 160, 90, T, wAt(167.8), {color: '#ff8a7a'}); }},
	// 37 · «мальчик-рыбка»: столовая, все с телефонами, хохочут
	{a: tw(169.9), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(In(I_CAF, 1, 0))}); useInside(st, T);
		sit(st, 'kidNext', In(I_CAF - 3.5, 0, 1.25), PI, T, {act: 'laugh'}); sit(st, 'fanB', In(I_CAF - 2.5, 0, 1.25), PI, T, {act: 'laugh', s: 0.86}); sit(st, 'girl', In(I_CAF - 1.6, 0, -0.25), 0, T, {act: 'laugh', s: 0.86});
		walk(st, 'you', In(I_CAF + 2, 0, 3.0), In(I_CAF - 1, 0, 3.0), u, T, {...KID, face: {eye: 'dot', mouth: 'frown'}});
		cam(st, In(I_CAF - 0.5, 1.3, -1.8), In(I_CAF - 2.5, 0.9, 1.5), 44); chalk(st, '#GOLDFISHKID', 960, 170, 100, T, wAt(169.9)); }},
	// 38 · «твоё лицо — наклейка»: наклейки на шкафчиках/окне автобуса (мел-рисунок лица с хвостом)
	{a: tw(171.0), f: ({st, u, T}) => { town(st, T, {busX: -6}, 'sunset_side_long', [-6, 1.5, 1]); cam(st, Tn(-4.5, 1.6, 4.0), Tn(-5.6, 1.6, 2.8), 38);
		const draw = (x: number, y: number, s: number, p: number, rot: number) => { st.ov.circle(x, y, s, s, p, {w: 7}); st.ov.chalk([[x - s * 0.4, y - s * 0.2], [x - s * 0.15, y - s * 0.2]], p, {w: 7}); st.ov.chalk([[x + s * 0.15, y - s * 0.2], [x + s * 0.4, y - s * 0.2]], p, {w: 7}); st.ov.chalk([[x + s, y], [x + s * 1.6, y - s * 0.6], [x + s * 1.6, y + s * 0.6], [x + s, y]], p, {w: 7, color: '#ff9a3a'}); void rot; };
		draw(700, 520, 90, eOut(pr(T, 171.1, 0.3)), 0); draw(1150, 420, 70, eOut(pr(T, 171.5, 0.3)), 0); chalk(st, 'STICKER', 960, 860, 90, T, wAt(171.3)); }},
	// 39 · «твоё лицо — эмодзи»: экран телефона крупно, эмодзи рыбки с лицом
	{a: tw(172.7), f: ({st, u, T}) => { home(st, T, {tv: 'clip', tvV: 11e6}, 'lamp_night'); const k = sit(st, 'you', Hm(H_COUCH[0], 0, H_COUCH[1]), PI, T, {...KID, face: {eye: 'dot', mouth: 'frown'}, pre: (c) => { c.arm('R', ry(-0.1, -0.3, 0.8, PI), ry(0.2, 0.75, 0.6, PI)); c.hand('R', 'grip'); }});
		inHand(st, 'phone', k, 'R', {rot: [-0.3, PI, 0]}); close(st, k, 0.9, u, {side: 0.5, fov: 34});
		for (let i = 0; i < 5; i++) { const p = eOut(pr(T, 172.8 + i * 0.18, 0.2)); const x = 400 + i * 280, y = 300 + (i % 2) * 120; st.ov.circle(x, y, 60, 60, p, {w: 7, color: '#ffd36a'}); st.ov.chalk([[x + 60, y], [x + 100, y - 30], [x + 100, y + 30], [x + 60, y]], p, {w: 6, color: '#ff9a3a'}); } }},
	// 40 · «соседский мальчишка пускает пузыри через забор»
	{a: tw(174.4), f: ({st, u, T}) => { town(st, T, {}, 'sunset_fence', [-26, 1, -5]); const kx = -25.5;
		const kn = stand(st, 'kidNext', Tn(kx, 0, T_FENCE.z - 0.5), 0.2, T, 'idle', {s: 0.82, head: 1.1, face: {eye: 'half', mouth: 'o', blush: 0.4}, pre: (c) => { c.arm('R', ry(-0.1, 0.1, 0.9, 0.2), ry(-0.3, 0.8, 0.5, 0.2)); c.hand('R', 'grip'); }});
		walk(st, 'you', Tn(-30, 0.12, -4.2), Tn(-22, 0.12, -4.2), u, T, {...KID, face: {eye: 'dot', mouth: 'frown'}});
		const mp = kn.headPos().add(V(0, -0.08, 0.15)); for (let i = 0; i < 9; i++) { const ph = ((T * 0.6 + i / 9) % 1); show(st, 'bubble', [mp.x + ph * 1.5 + Math.sin(i * 3 + T) * 0.1, mp.y - 0.5 + ph * 0.5, mp.z + ph * 1.2], [0, 0, 0], 0.15 + 0.1 * (i % 3)); }
		cam(st, Tn(-23, 1.1, -1.8), Tn(-25.5, 1.1, -4.8), 42); }},
	// 41 · «в автобусе домой дедушка молчит»: вечер, салон пуст, дедушка смотрит в дорогу, внук на заднем сиденье
	{a: tw(177.3), f: ({st, u, T}) => { bus(st, T, {speed: 0.8, night: true, lights: 0.8}, 'lamp_night'); gpaDrive(st, T, {eye: 'dot', mouth: 'flat', blink: blinkAt(T, 3)});
		const kp = BSEATS[2]; sit(st, 'you', Bu(kp[0], 0, kp[1]), PI / 2, T, {...KID, seatH: 0.51, face: {eye: 'dot', mouth: 'frown', look: [0, -0.3]}});
		dolly(st, Bu(-5.2, 1.7, 0), Bu(-4.6, 1.6, 0), Bu(4.6, 1.2, -0.5), Bu(4.6, 1.2, -0.5), u, 44); }},
	// 42 · «на остановке у зоомагазина он выходит»
	{a: tw(180.2), f: ({st, u, T}) => { town(st, T, {busX: T_PET[0] + 2.5}, 'sunset_side_long', [T_PET[0], 1, -2]);
		walk(st, 'grandpa', Tn(T_PET[0] + 3.4, 0, 0.4), Tn(T_PET[0] + 1.5, 0, -6.4), u, T, {face: {eye: 'dot', mouth: 'flat'}});
		cam(st, Tn(T_PET[0] - 4, 1.5, 4.5), Tn(T_PET[0] + 1.5, 1.2, -3), 44); }},
	// 43 · «возвращается с пакетом»
	{a: tw(182.4), f: ({st, u, T}) => { town(st, T, {busX: T_PET[0] + 2.5}, 'sunset_side_long', [T_PET[0], 1, -2]);
		const g = walk(st, 'grandpa', Tn(T_PET[0] + 1.5, 0, -6.4), Tn(T_PET[0] + 3.3, 0, 0.0), u, T, {face: {eye: 'happy', mouth: 'smile'}, pre: (c) => { c.arm('R', ry(-0.3, -0.85, 0.2, 0.3), ry(-0.25, -0.3, 0.6, 0.3)); c.hand('R', 'grip'); }});
		const b = inHand(st, 'bag', g, 'R', {off: [0, -0.33, 0.05]}); bagFish(b, T);
		cam(st, Tn(T_PET[0] + 4.5, 1.2, 2.6), Tn(T_PET[0] + 2.2, 1.0, -2.5), 40); }},
	// 44 · «внутри — золотая рыбка»: пакет крупно, рыбка смотрит в камеру
	{a: tw(184.5), f: ({st, u, T}) => { bus(st, T, {speed: 0.6, night: true}, 'lamp_night'); const b = show(st, 'bag', Bu(-3.4, 0.95, -0.5), [0, T * 0.3, 0], 1.6); bagFish(b, T);
		cam(st, Bu(-2.6, 1.3, 0.1), Bu(-3.4, 1.18, -0.5), 30); st.pipe.post.dof = 5; }},
	// 45 · «раз тебя так зовут — познакомься»: дедушка протягивает пакет внуку
	{a: tw(186.4), f: ({st, u, T}) => { bus(st, T, {speed: 0, night: true}, 'lamp_night');
		const g = stand(st, 'grandpa', Bu(-3.0, 0, 0.1), -PI / 2 - 0.3, T, 'talk', {pre: (c) => { c.arm('R', ry(0.1, -0.3, 0.9, -PI / 2), ry(0.15, 0.1, 1, -PI / 2)); c.hand('R', 'grip'); }});
		const b = inHand(st, 'bag', g, 'R', {off: [0, -0.3, 0.05]}); bagFish(b, T); const kp = BSEATS[2];
		sit(st, 'you', Bu(kp[0], 0, kp[1]), PI / 2, T, {...KID, seatH: 0.51, face: {eye: 'wide', mouth: 'small', look: [0.3, 0.2]}});
		cam(st, Bu(-5.0, 1.4, 0.9), Bu(-3.4, 1.2, -0.3), 42); }},
	// 46 · «ты называешь его Банан»: аквариум на столе, ребёнок пишет «BANANA» на бумажке
	{a: tw(189.0), f: ({st, u, T}) => { home(st, T, {fish: {mode: 'turn'}}, 'lamp_night'); const k = sit(st, 'you', Hm(H_DESK[0] + 0.45, 0, H_DESK[1]), -PI / 2, T, {...KID, face: {eye: 'happy', mouth: 'smile'}});
		dolly(st, Hm(H_BOWL[0] + 0.9, 1.05, H_BOWL[2] + 0.5), Hm(H_BOWL[0] + 0.6, 1.0, H_BOWL[2] + 0.35), Hm(H_BOWL[0], 0.95, H_BOWL[2]), Hm(H_BOWL[0], 0.95, H_BOWL[2]), u, 34);
		chalk(st, 'BANANA', 1400, 260, 130, T, wAt(189.4), {color: '#ffd36a'}); void k; }},
];
export const act5: Shot[] = S.map(driftWrap({})).map(qaWrap);
void lookAt; void yawTo; void orbit; void eIn; void back; void H_FRIDGE; void T_BUS_Z; void chalkAt; void DRIVER;
