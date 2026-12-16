// АКТ 11–12 (721,9–855,4 с): финал. Врач: никаких толп. Зарезервированное кресло, пустое. Чемпион идёт первым — пушка, карты, 412, зевок, провал.
// Твой ход — ты спишь, тычок ×2, «Banana?», город мигает → два гудка → №9 едет, свет возвращается (дедушкин квартал первым), пушка, все карты вперёд-назад,
// ведущий: 5 вещей, «и никакого банана», колокольчик, 3 млн смеются — вместе. Двери: дедушка в кепке, 47 остановок один, садится, компостер, билет 1000, «клик», имя.
// Закулисье: чемпион, «как?», «на один больше, чем вчера — и я сплю». Утром золотая рыбка «Девять». Рыбы в море приплывают на звук. Финальная фраза.
import type {Shot} from './common';
import {driftWrap} from './drift';
import {qaWrap} from './qa';
import {tw, wAt, stand, walk, sit, orbit, dolly, close, day, chalk, V, clamp, lerp, eOut, eIn, eIO, back, PI, pr, ry, put, cam, FACES, blinkAt, talk} from './kit2';
import type {Char} from './kit2';
import {useStudio, studioState, HERO_POD, CHAMP_POD, HOST_POS, CANNON, SEAT} from '../film/sets/studio';
import {host, hero, champ, frontRow, cameraman, guard, micAt} from '../film/rig';
import {useMind, mindState} from '../film/sets/mind';
import {useHome, homeState, ticketPos, H_WALL, H_BOWL} from '../film/sets/home';
import {useTown, townState, T_PET, T_STOP} from '../film/sets/town';
import {useBus9, bus9State, DRIVER} from '../film/sets/bus9';
import {useInside, insideState, I_HOSP, I_BACK, DOC_POS} from '../film/sets/inside';
import {useLab, labState, L_SEA} from '../film/sets/lab';
import {show, inHand, bagFish} from '../film/props2';
import {daySign} from './daysign';
import {KS, KH} from './common';

const F = (x: number, y: number, z: number) => [1000 + x, y, z];
const M = (x: number, y: number, z: number) => [1400 + x, y, z];
const Hm = (x: number, y: number, z: number) => [2200 + x, y, z];
const Tn = (x: number, y: number, z: number) => [2600 + x, y, z];
const Bu = (x: number, y: number, z: number) => [1800 + x, y, z];
const In = (x: number, y: number, z: number) => [3000 + x, y, z];
const Lb = (x: number, y: number, z: number) => [3400 + x, y, z];
const vv = (p: number[]) => V(p[0], p[1], p[2]);
const KID = {s: KS, head: KH};
function fin(st: any, T: number, light: any = 'sunset_front_warm', focus = [0, 1.2, 0], s: any = {}) {
	st.lightShot(light, {focus: vv(F(focus[0], focus[1], focus[2]))});
	const L = useStudio(st, T); studioState(st, T, {heroCount: '1000', champCount: 'IQ 162', screen: {mode: 'final'}, onair: 1, beams: 1, ...s}); return L;
}
const SEATP = F(SEAT[0], 0, SEAT[1]);
const RES = (st: any, T: number, prog = 1) => daySign(st, 'RESERVED · GRANDPA', vv(F(SEAT[0], 0.75, SEAT[1] - 0.05)), PI, 0.55, {prog, swing: 0.01});
const POKE1 = wAt(757.0), POKE2 = wAt(758.5);
function mindLights(st: any, T: number, lit: number, o: any = {}) { st.lightShot('night_blue', {focus: vv(M(0, 1, 0))}); useMind(st, T); mindState(T, {freeze: 1, night: 1, lit, growth: 3, harbor: 1, routes: 1, ...o}); st.skyMat.uniforms.tint.value.set(0.2, 0.22, 0.45); }
const FIRE2 = wAt(775.4);
const ITEMS = ['trumpet', 'umbrella', 'sock', 'key', 'duck'];

const S: Shot[] = [
	// 0 · «День 1000. Врач: никаких толп для дедушки»
	{a: tw(721.9), f: ({st, u, T}) => { st.lightShot('cool_hosp', {focus: vv(In(DOC_POS[0], 1.3, DOC_POS[1]))}); useInside(st, T); const d = stand(st, 'doctor', In(DOC_POS[0], 0, DOC_POS[1]), PI / 2, T, 'no');
		sit(st, 'grandpa', In(DOC_POS[0] + 1.6, 0, DOC_POS[1] - 0.4), -PI / 2, T, {face: {eye: 'dot', mouth: 'smile'}}); cam(st, In(DOC_POS[0] + 0.5, 1.5, DOC_POS[1] + 2.8), In(DOC_POS[0] + 0.8, 1.1, DOC_POS[1]), 42);
		chalk(st, 'DAY 1000', 960, 160, 100, T, wAt(721.9)); if (T > wAt(723.6)) chalk(st, 'NO CROWDS', 960, 900, 90, T, wAt(723.6), {color: '#ff8a7a'}); void d; }},
	// 1 · «он не может прийти»: дедушка держит кепку на коленях
	{a: tw(725.4), f: ({st, u, T}) => { st.lightShot('cool_hosp', {focus: vv(In(DOC_POS[0] + 1.6, 1, DOC_POS[1] - 0.4))}); useInside(st, T); const g = sit(st, 'grandpa', In(DOC_POS[0] + 1.6, 0, DOC_POS[1] - 0.4), -PI / 2, T, {face: {eye: 'dot', mouth: 'flat', look: [0, -0.3]}});
		show(st, 'capT', [g.root.position.x - 0.3, 0.62, g.root.position.z], [0, 0.4, 0], 1.25); close(st, g, 1.3, u, {side: 0.3}); }},
	// 2 · «ты всё равно резервируешь его место»: герой ставит табличку на кресло
	{a: tw(726.3), f: ({st, u, T}) => { fin(st, T, 'sunset_front_warm', [SEAT[0], 1, SEAT[1]], {onair: 0, beams: 0.5}); RES(st, T, eOut(pr(T, 726.8, 0.6)));
		stand(st, 'you', F(SEAT[0] + 0.7, 0, SEAT[1] - 0.6), PI + 0.5, T, 'idle', {pre: (c) => { c.arm('R', ry(-0.1, 0.4, 0.6, PI + 0.5), ry(-0.15, 0.6, 0.7, PI + 0.5)); }}); cam(st, F(SEAT[0] - 1.4, 1.7, SEAT[1] - 2.8), F(SEAT[0] + 0.3, 0.95, SEAT[1] - 0.2), 44); }},
	// 3 · «День 1000. Та же студия. Тот же свет. Тот же чемпион» — рифма с первым кадром фильма
	{a: tw(728.2), f: ({st, u, T}) => { const L = fin(st, T, 'sunset_front_warm', [0, 2, 0]); hero(st, L, T, 'stand'); champ(st, L, T, 'smug'); host(st, L, T, 'desk'); dolly(st, F(0, 6, 14), F(0, 4.5, 10), F(0, 1.2, 0), F(0, 1.2, 0), u, 50); chalk(st, 'DAY 1000', 960, 160, 100, T, wAt(728.2)); }},
	{a: tw(729.4), f: ({st, u, T}) => { const L = fin(st, T); cameraman(st, L, T); guard(st, L, T); orbit(st, F(0, 1, 2), 9, 3, -0.6, -0.3, u, 46, 1); chalk(st, 'SAME STUDIO', 960, 900, 80, T, wAt(729.4)); }},
	{a: tw(730.3), f: ({st, u, T}) => { fin(st, T, 'sunset_front_warm', [0, 5, 0], {beams: 1.6}); cam(st, F(0, 1.2, 6), F(0, 6, -2), 46); chalk(st, 'SAME LIGHTS', 960, 900, 80, T, wAt(730.3)); }},
	{a: tw(731.2), f: ({st, u, T}) => { const L = fin(st, T); const c = champ(st, L, T, 'polish'); close(st, c, 1.4, u, {side: -0.3}); chalk(st, 'SAME CHAMPION', 960, 900, 80, T, wAt(731.2)); }},
	// 4 · «смотришь на первый ряд. Одно пустое кресло»
	{a: tw(732.2), f: ({st, u, T}) => { const L = fin(st, T); const h = hero(st, L, T, 'look', {face: {eye: 'dot', mouth: 'flat', look: [0.3, -0.1]}}); close(st, h, 1.1, u, {side: 0.5}); }},
	{a: tw(733.7), f: ({st, u, T}) => { const L = fin(st, T, 'sunset_front_warm', [SEAT[0], 0.8, SEAT[1]]); frontRow(st, L, T); RES(st, T); dolly(st, F(SEAT[0], 1.0, SEAT[1] - 2.6), F(SEAT[0], 0.9, SEAT[1] - 1.6), F(SEAT[0], 0.7, SEAT[1]), F(SEAT[0], 0.7, SEAT[1]), u, 38); chalk(st, '1 EMPTY SEAT', 960, 160, 80, T, wAt(733.7)); }},
	// 5 · «смотришь на дверь. Ничего»
	{a: tw(734.9), f: ({st, u, T}) => { fin(st, T, 'sunset_front_warm', [0, 1.5, 12]); cam(st, F(0, 1.6, 4), F(0, 1.6, 13), 34); if (T > wAt(736.1)) chalk(st, '…', 960, 500, 140, T, wAt(736.1)); }},
	// 6 · «чемпион первым. Пушка. Карты»
	{a: tw(736.6), f: ({st, u, T}) => { const L = fin(st, T); champ(st, L, T, 'cuff'); host(st, L, T, 'present'); orbit(st, F(2.5, 1.2, 0.2), 5, 1.5, 0.4, 0.8, u, 44, 1.3); chalk(st, 'CHAMPION FIRST', 960, 900, 80, T, wAt(736.6)); }},
	{a: tw(738.3), f: ({st, u, T}) => { const s = T - wAt(738.5); st.lightShot('sunset_low_back', {focus: vv(F(0, 1, CANNON[1]))}); const L = useStudio(st, T); studioState(st, T, {cannon: s, cards: s, screen: {mode: 'final'}, beams: s > 0 ? 1.8 : 1, heroCount: '1000', champCount: 'IQ 162'});
		champ(st, L, T, 'smug'); cam(st, F(-3, 1.2, 5), F(0, 1.8, CANNON[1]), 40); }},
	// 7 · «карта 1… 50… 200… 412»: чемпион выкрикивает, счётчик над подиумом
	{a: tw(739.9), f: ({st, u, T}) => { const L = fin(st, T, 'sunset_front_warm', [2.5, 1.3, 0.2], {cards: 3, tower: 0.4}); const c = champ(st, L, T, 'grip', {face: {mouth: 'open', talk: talk(T, 0.8)}}); close(st, c, 1.6, u, {side: -0.4});
		const n = T < wAt(740.9) ? 1 : T < wAt(741.9) ? 50 : T < wAt(743.0) ? 200 : 412; chalk(st, `#${n}`, 1450, 220, 120, T, wAt(739.9), {color: n === 412 ? '#ffd36a' : '#ffffff'}); }},
	// 8 · «он зевает»
	{a: tw(744.8), f: ({st, u, T}) => { const L = fin(st, T, 'sunset_front_warm', [2.5, 1.3, 0.2]); const c = champ(st, L, T, 'tired', {face: {eye: 'closed', mouth: 'o', jaw: 0.7 * Math.sin(clamp(u * 1.2) * PI), blink: 0}}); const h = c.headPos(); cam(st, [h.x - 0.4, h.y, h.z + 0.7], [h.x, h.y, h.z], 28); }},
	// 9 · «и карты исчезают»: в голове чемпиона — карты сыплются, растворяются (мел)
	{a: tw(745.8), f: ({st, u, T}) => { const L = fin(st, T, 'sunset_front_warm', [2.5, 1.3, 0.2]); const c = champ(st, L, T, 'snap', {k: u}); close(st, c, 1.2, u, {side: -0.2});
		for (let i = 0; i < 10; i++) { const y = 200 + eIn(clamp(u * 1.4 - i * 0.05)) * 900; st.ov.chalk([[1300 + i * 40, y], [1360 + i * 40, y], [1360 + i * 40, y + 80], [1300 + i * 40, y + 80], [1300 + i * 40, y]], 1, {w: 4, color: `rgba(255,255,255,${1 - u})`}); } }},
	// 10 · «семь лет коротких ночей. Все разом»: ночные окна, 7 полос — гаснут
	{a: tw(747.2), f: ({st, u, T}) => { const L = fin(st, T, 'past_cold', [2.5, 1.3, 0.2]); const c = champ(st, L, T, 'sweat'); const h = c.headPos(); cam(st, [h.x - 0.8, h.y + 0.1, h.z + 1.2], [h.x, h.y, h.z], 30);
		for (let i = 0; i < 7; i++) chalk(st, '☾', 300 + i * 220, 200, 60, T, wAt(747.2) + i * 0.15, {color: '#9ac8f0'}); chalk(st, 'ALL AT ONCE', 960, 900, 80, T, wAt(749.1), {color: '#ff8a7a'}); }},
	// 11 · «Твой ход»
	{a: tw(750.0), f: ({st, u, T}) => { const L = fin(st, T, 'sunset_front_warm', [-2.5, 1.2, 0.2]); host(st, L, T, 'present'); hero(st, L, T, 'sleep'); dolly(st, F(-1, 2.2, 4), F(-1.6, 1.9, 3), F(-2.5, 1.1, 0.2), F(-2.5, 1.0, 0.2), u, 42); chalk(st, 'YOUR TURN', 960, 160, 90, T, wAt(750.0)); }},
	// 12 · «но ты закрыл глаза во время его попытки»: спит на подиуме, пузырь сна
	{a: tw(750.9), f: ({st, u, T}) => { const L = fin(st, T, 'sunset_front_warm', [-2.5, 1.1, 0.2]); const h = hero(st, L, T, 'sleep'); close(st, h, 1.0, u, {side: 0.6}); chalk(st, 'z z z', 1350, 300, 80, T, wAt(751.6)); }},
	// 13 · «9 часов сна прошлой ночью. Мог бы и 10»
	{a: tw(753.4), f: ({st, u, T}) => { st.lightShot('lamp_night', {focus: vv(Hm(-2, 0.8, 1.6))}); useHome(st, T); homeState(T, {tickets: 999, night: true}); put(st, 'you', Hm(-2.2, 0.5, 1.6), {clip: 'LayToIdle', ct: 0.02, yaw: -PI / 2, face: {eye: 'closed', mouth: 'smile', blink: 0}});
		cam(st, Hm(-0.8, 1.5, 0.6), Hm(-2.1, 0.7, 1.6), 42); chalk(st, '9 h', 1400, 240, 120, T, wAt(753.6)); if (T > wAt(755.7)) chalk(st, '10?', 1400, 420, 100, T, wAt(756.0), {color: '#ffd36a'}); }},
	// 14 · «ведущий тычет тебя. Дважды»
	{a: tw(757.0), f: ({st, u, T}) => { const L = fin(st, T, 'sunset_front_warm', [-1.5, 1.2, 0.5]); host(st, L, T, 'poke', {k: T - POKE1 + 0.3, t1: 0.3, t2: POKE2 - POKE1 + 0.3}); hero(st, L, T, T > POKE2 + 0.2 ? 'wake' : 'sleep', {k: T - POKE2 - 0.2});
		cam(st, F(-1.2, 1.7, 3.2), F(-1.8, 1.1, 0.3), 40); if (T > POKE1) chalk(st, 'POKE', 600, 300, 70, T, POKE1); if (T > POKE2) chalk(st, 'POKE', 700, 420, 70, T, POKE2); }},
	// 15 · «ты встаёшь»
	{a: tw(759.3), f: ({st, u, T}) => { const L = fin(st, T, 'sunset_front_warm', [-2.5, 1.4, 0.2]); const h = hero(st, L, T, 'stand', {face: {eye: 'dot', mouth: 'flat', blink: blinkAt(T, 1)}}); dolly(st, F(-2.2, 0.8, 2.2), F(-2.3, 1.2, 1.8), F(-2.5, 1.3, 0.2), F(-2.5, 1.5, 0.2), u, 40); void h; }},
	// 16 · «чемпион наклоняется к микрофону… Banana?»
	{a: tw(760.5), f: ({st, u, T}) => { const L = fin(st, T, 'sunset_front_warm', [2.5, 1.3, 0.2]); const c = champ(st, L, T, 'smug', {turn: [0.25 * eOut(u), 0, 0]}); close(st, c, lerp(1.5, 0.8, eIO(u)), u, {side: -0.3}); st.pipe.post.radial = 0.12 * u; }},
	{a: tw(762.8), f: ({st, u, T}) => { const L = fin(st, T, 'sunset_front_warm', [2.5, 1.3, 0.2]); const c = champ(st, L, T, 'smug', {turn: [0.25, 0, 0], face: {mouth: 'o', talk: talk(T, 0.8)}}); const h = c.headPos(); cam(st, [h.x + 0.4, h.y, h.z + 0.6], [h.x, h.y - 0.05, h.z], 26);
		chalk(st, '"BANANA?"', 960, 900, 110, T, wAt(762.8), {color: '#ffd36a'}); }},
	// 17 · «несколько человек хихикают»
	{a: tw(763.9), f: ({st, u, T}) => { const L = fin(st, T, 'sunset_front_warm', [SEAT[0], 1, SEAT[1]]); frontRow(st, L, T, 0.4); RES(st, T); dolly(st, F(SEAT[0] - 3, 1.1, SEAT[1] - 2.2), F(SEAT[0] + 1, 1.1, SEAT[1] - 2.2), F(SEAT[0] - 2, 1, SEAT[1]), F(SEAT[0] + 1, 1, SEAT[1]), u, 40); chalk(st, 'hehe', 1400, 300, 60, T, wAt(764.2)); }},
	// 18 · «в голове фонари мигают»
	{a: tw(765.5), f: ({st, u, T}) => { mindLights(st, T, 0.9, {busX: 4, flicker: 0.4 + 0.5 * u}); dolly(st, M(20, 4, 9), M(14, 3.4, 8), M(0, 1.5, 0), M(-4, 1.5, 0), u, 46); }},
	// 19 · «потом гудок. Два коротких»
	{a: tw(767.7), f: ({st, u, T}) => { mindLights(st, T, 0.3, {busX: -30, flicker: 0.8}); dolly(st, M(-24, 1.0, 5), M(-25, 1.0, 4.5), M(-30, 1.1, 1.6), M(-30, 1.1, 1.6), u, 40);
		if (T > wAt(768.7)) chalk(st, 'BEEP', 760, 300, 90, T, wAt(768.7), {color: '#ffd36a'}); if (T > wAt(768.7) + 0.5) chalk(st, 'BEEP', 1160, 300, 90, T, wAt(768.7) + 0.5, {color: '#ffd36a'}); }},
	// 20 · «Маршрут 9 едет»: фары зажигаются, автобус трогается
	{a: tw(770.2), f: ({st, u, T}) => { const bx = -30 + eIn(u) * 10; mindLights(st, T, 0.3, {busX: bx}); dolly(st, M(bx + 8, 1.2, 3.5), M(bx + 6, 1.4, 4), M(bx, 1.2, 1.6), M(bx + 2, 1.2, 1.6), u, 42); chalk(st, 'ROUTE 9 IS RUNNING', 960, 160, 80, T, wAt(770.2), {color: '#ffd36a'}); }},
	// 21 · «свет возвращается — квартал за кварталом, дедушкин первым»
	{a: tw(771.5), f: ({st, u, T}) => { const bx = -20 + (T - 771.5) * 14; mindLights(st, T, clamp((T - 771.5) / 3.5), {busX: bx}); orbit(st, M(0, 0, 0), 60, 34, -0.4, 0.2, u, 46, 0); if (T > wAt(774.2)) chalk(st, "GRANDPA'S FIRST", 960, 160, 80, T, wAt(774.2), {color: '#ffd36a'}); }},
	// 22 · «пушка стреляет. Каждая карта»
	{a: tw(775.4), f: ({st, u, T}) => { const s = T - FIRE2; st.lightShot('sunset_low_back', {focus: vv(F(0, 1, CANNON[1]))}); const L = useStudio(st, T); studioState(st, T, {cannon: s, cards: s, screen: {mode: 'final'}, beams: s > 0 ? 1.8 : 1, heroCount: '1000', champCount: 'IQ 162'});
		hero(st, L, T, 'look', {face: {eye: 'dot', mouth: 'flat', look: [0.4, 0.4], blink: 0}}); cam(st, F(-2, 1.0, 4.5), F(0, 2, CANNON[1]), 44); }},
	// 23 · «вперёд. назад»: герой декламирует, карты на экране летят сначала вправо, потом влево
	{a: tw(776.7), f: ({st, u, T}) => { const L = fin(st, T, 'sunset_front_warm', [-2.5, 1.3, 0.2], {screen: {mode: 'cards', v: u}, tower: u}); const h = hero(st, L, T, 'recite', {k: u}); close(st, h, 1.4, u, {side: 0.3});
		if (T > wAt(778.0)) chalk(st, 'FORWARDS →', 960, 160, 80, T, wAt(778.0)); if (T > wAt(779.0)) chalk(st, '← BACKWARDS', 960, 900, 80, T, wAt(779.0), {color: '#ffd36a'}); }},
	// 24 · «ведущий встаёт из-за стола»
	{a: tw(780.0), f: ({st, u, T}) => { const L = fin(st, T, 'sunset_front_warm', [0, 1.4, HOST_POS[1]], {items: true}); const h = host(st, L, T, 'present'); close(st, h, 1.6, u, {side: 0.3}); }},
	// 25 · «1000 дней назад. Пять вещей, помнишь?»
	{a: tw(782.0), f: ({st, u, T}) => { const L = fin(st, T, 'past_cold', [0, 1.2, HOST_POS[1]]); const h = host(st, L, T, 'mic'); micAt(st, h); close(st, h, 1.3, u, {side: -0.3}); chalk(st, '1000 DAYS AGO', 960, 160, 80, T, wAt(782.0)); if (T > wAt(783.4)) chalk(st, '5 THINGS?', 960, 900, 90, T, wAt(783.4), {color: '#ffd36a'}); }},
	// 26–30 · труба, зонт, носок, ключ, уточка — каждый предмет подпрыгивает
	...ITEMS.map((it, i) => ({a: tw([785.2, 786.0, 786.8, 787.6, 788.3][i]), f: ({st, u, T}: any) => { fin(st, T, 'sunset_front_warm', [0, 1.1, HOST_POS[1] + 0.35]); const t0 = [785.2, 786.0, 786.8, 787.6, 788.3][i];
		ITEMS.forEach((k, j) => { const up = j === i ? Math.sin(clamp((T - t0) / 0.4) * PI) * 0.12 : 0; const p = F(-0.6 + j * 0.3, 1.05 + up, HOST_POS[1] + 0.35); show(st, k, p, k === 'umbrella' ? [0, 0, PI / 2] : k === 'key' ? [-PI / 2, 0, 0.3 + j * 0.4] : [0, 0.3 + j * 0.4, 0], k === 'umbrella' ? 0.35 : 1); });
		const x = -0.6 + i * 0.3; cam(st, F(x + 0.2, 1.4, HOST_POS[1] + 1.4), F(x, 1.1, HOST_POS[1] + 0.35), 32); chalk(st, ['TRUMPET', 'UMBRELLA', 'SOCK', 'KEY', 'RUBBER DUCK'][i], 960, 160, 90, T, t0, {color: '#ffd36a'}); }})),
	// 31 · «и никакого банана»: перечёркнутый банан мелом, ведущий подмигивает
	{a: tw(789.1), f: ({st, u, T}) => { const L = fin(st, T, 'sunset_front_warm', [0, 1.3, HOST_POS[1]]); const h = host(st, L, T, 'present', {face: {eye: 'happy', mouth: 'grin'}}); close(st, h, 1.5, u, {side: 0.4});
		const p = eOut(pr(T, 789.6, 0.5)); st.ov.chalk(Array.from({length: 12}, (_, i) => [1350 + i * 30, 300 + Math.sin(i / 11 * PI) * 60] as any), p, {w: 18, color: '#ffd36a'}); st.ov.chalk([[1320, 200], [1700, 440]], eOut(pr(T, 790.0, 0.3)), {w: 10, color: '#ff5a4a'}); }},
	// 32 · «Банан звонит в колокольчик»: аквариум на столе героя — колокольчик дрожит
	{a: tw(790.6), f: ({st, u, T}) => { fin(st, T, 'sunset_front_warm', [-2.5, 1.2, 0.2], {fish: {t: T, mode: 'turn'}}); const L = useStudio(st, T); const b = L.v(HERO_POD[0] + 0.35, 1.25, HERO_POD[1] + 0.1); show(st, 'bell', [b.x, b.y + 0.15, b.z], [0, 0, Math.sin(T * 30) * 0.4 * Math.exp(-(T - 790.8) * 2)], 1.2);
		cam(st, [b.x + 0.6, b.y + 0.25, b.z + 0.8], [b.x, b.y, b.z], 30); chalk(st, 'DING!', 1400, 260, 100, T, 790.8, {color: '#ffd36a'}); }},
	// 33 · «3 миллиона смеются. На этот раз — вместе с тобой»
	{a: tw(792.4), f: ({st, u, T}) => { const L = fin(st, T, 'sunset_front_warm', [0, 1.5, 4], {beams: 1.6}); frontRow(st, L, T, 1); hero(st, L, T, 'stand', {face: {eye: 'happy', mouth: 'laugh', talk: 0.5 + 0.5 * Math.abs(Math.sin(T * 14))}}); host(st, L, T, 'present', {face: {eye: 'happy', mouth: 'laugh'}});
		dolly(st, F(0, 5, 12), F(0, 6.5, 15), F(0, 1.2, 2), F(0, 1.2, 2), u, 52); chalk(st, '3,000,000', 960, 160, 90, T, wAt(792.4)); if (T > wAt(793.9)) chalk(st, 'WITH YOU', 960, 900, 90, T, wAt(793.9), {color: '#ffd36a'}); }},
	// 34 · «двери студии открываются»: контровой свет из коридора
	{a: tw(795.7), f: ({st, u, T}) => { fin(st, T, 'sunset_front_warm', [0, 1.5, 12], {beams: 0.6}); walk(st, 'grandpa', F(-5.0, 0, 9.3), F(-3.6, 0, 9.3), clamp(u * 0.6), T, {face: {eye: 'dot', mouth: 'smile'}}); cam(st, F(-0.6, 1.5, 4.6), F(-4.2, 1.4, 9.3), 34);
		st.pipe.post.radial = 0.1; }},
	// 35 · «человек в кепке водителя автобуса»
	{a: tw(797.6), f: ({st, u, T}) => { fin(st, T, 'sunset_front_warm', [0, 1.5, 12.5]); const g = walk(st, 'grandpa', F(-3.6, 0, 9.3), F(-2.4, 0, 9.3), u, T, {face: {eye: 'dot', mouth: 'smile'}}); const h = g.headPos(); show(st, 'capT', [h.x, h.y + 0.2, h.z], [0, g.root.rotation.y, 0], 1.25);
		dolly(st, F(-1.3, 0.5, 8.7), F(-1.4, 1.0, 8.8), F(-3.0, 1.5, 9.3), F(-2.4, 1.7, 9.3), u, 38); }},
	// 36 · «Дедушка»: лицо героя
	{a: tw(799.5), f: ({st, u, T}) => { const L = fin(st, T); const h = hero(st, L, T, 'look', {face: {eye: 'wide', mouth: 'o', look: [0, 0.1], blink: 0}, yaw: Math.PI}); close(st, h, 0.9, u, {side: 0.3}); chalk(st, 'GRANDPA', 960, 160, 100, T, wAt(799.5), {color: '#ffd36a'}); }},
	// 37 · «он поехал на девятом. Один. 47 остановок. Не пропустил ни одной»: дедушка в автобусе один, 47 огоньков
	{a: tw(800.4), f: ({st, u, T}) => { st.lightShot('sunset_low_back', {focus: vv(Bu(3, 1.2, 0))}); useBus9(st, T); bus9State(T, {speed: 1.2}); sit(st, 'grandpa', Bu(2.0, 0, 0.85), PI / 2, T, {seatH: 0.51, face: {eye: 'dot', mouth: 'smile', blink: blinkAt(T, 2)}});
		dolly(st, Bu(-3.5, 1.6, 0), Bu(-2, 1.6, 0), Bu(2.5, 1.0, 0.6), Bu(2.5, 1.0, 0.6), u, 42); if (T > wAt(801.9)) chalk(st, 'ALONE', 960, 160, 90, T, wAt(801.9)); }},
	{a: tw(802.9), f: ({st, u, T}) => { st.lightShot('sunset_low_back', {focus: vv(Bu(3, 1.2, 0))}); useBus9(st, T); bus9State(T, {speed: 1.6}); const g = sit(st, 'grandpa', Bu(2.0, 0, 0.85), PI / 2, T, {seatH: 0.51, face: {eye: 'dot', mouth: 'smile', look: [-0.5, 0]}}); close(st, g, 1.2, u, {side: -0.6});
		const n = Math.min(47, Math.floor((T - 802.9) * 18)); for (let i = 0; i < 47; i++) st.ov.circle(160 + i * 34, 900, 9, 9, 1, {w: 4, color: i < n ? '#ffd36a' : 'rgba(255,255,255,0.3)'}); chalk(st, `${n} / 47`, 960, 160, 90, T, wAt(802.9));
		if (T > wAt(804.4)) chalk(st, 'NOT ONE MISSED', 960, 790, 60, T, wAt(804.4), {color: '#7ae87a'}); }},
	// 38 · «он идёт к пустому креслу. Читает табличку. Садится»
	{a: tw(805.8), f: ({st, u, T}) => { fin(st, T, 'sunset_front_warm', [SEAT[0], 1, SEAT[1] + 1]); RES(st, T); walk(st, 'grandpa', F(SEAT[0] - 1.5, 0, SEAT[1] + 2.2), F(SEAT[0] - 0.1, 0, SEAT[1] + 0.6), u, T, {face: {eye: 'dot', mouth: 'smile'}});
		dolly(st, F(SEAT[0] + 3, 1.6, SEAT[1] - 1), F(SEAT[0] + 2.4, 1.5, SEAT[1] - 0.6), F(SEAT[0] - 0.6, 1, SEAT[1] + 1.2), F(SEAT[0], 1, SEAT[1] + 0.4), u, 40); }},
	{a: tw(807.5), f: ({st, u, T}) => { fin(st, T, 'sunset_front_warm', [SEAT[0], 0.8, SEAT[1]]); RES(st, T); const g = stand(st, 'grandpa', F(SEAT[0], 0, SEAT[1] + 0.55), PI, T, 'idle', {face: {eye: 'dot', mouth: 'flat', look: [0, -0.6], blink: 0}});
		const h = g.headPos(); cam(st, [h.x + 0.2, h.y - 0.1, h.z - 0.6], [SEAT[0] + 1000, 0.8, SEAT[1]], 36); show(st, 'glasses', [h.x, h.y + 0.02, h.z - 0.13], [0, PI, 0], 1.1); }},
	{a: tw(808.9), f: ({st, u, T}) => { const L = fin(st, T, 'sunset_front_warm', [SEAT[0], 1, SEAT[1]]); frontRow(st, L, T, 0.3); const g = sit(st, 'grandpa', SEATP, PI, T, {face: {eye: 'happy', mouth: 'smile'}});
		dolly(st, F(SEAT[0] - 0.8, 1.2, SEAT[1] - 2.4), F(SEAT[0] - 0.4, 1.1, SEAT[1] - 1.8), F(SEAT[0], 0.9, SEAT[1]), F(SEAT[0], 0.9, SEAT[1]), u, 38); void g; }},
	// 39 · «достаёт компостер. Ticket, please»
	{a: tw(809.8), f: ({st, u, T}) => { fin(st, T, 'sunset_front_warm', [SEAT[0], 1, SEAT[1]]); const g = sit(st, 'grandpa', SEATP, PI, T, {face: {eye: 'dot', mouth: 'smile'}, pre: (c) => { c.arm('R', ry(-0.25, 0.6, 0.4, PI), ry(-0.1, 0.85, 0.45, PI)); c.hand('R', 'grip'); }});
		inHand(st, 'punch', g, 'R'); close(st, g, 1.2, u, {side: 0.4}); if (T > wAt(811.6)) chalk(st, '"TICKET, PLEASE."', 960, 900, 80, T, wAt(811.6)); }},
	// 40 · «ты протягиваешь билет 1000»
	{a: tw(812.5), f: ({st, u, T}) => { fin(st, T, 'sunset_front_warm', [SEAT[0], 1, SEAT[1] - 0.4]); sit(st, 'grandpa', SEATP, PI, T, {face: {eye: 'happy', mouth: 'smile'}});
		const k = stand(st, 'you', F(SEAT[0] + 0.1, 0, SEAT[1] - 0.7), 0, T, 'idle', {pre: (c) => { c.arm('R', ry(0.05, 0.5, 0.6, 0), ry(0, 0.95, 0.55, 0)); c.hand('R', 'grip'); }}); const t = inHand(st, 'ticket1000', k, 'R', {s: 1.4});
		cam(st, [t.position.x - 0.25, t.position.y + 0.2, t.position.z + 0.95], [t.position.x, t.position.y, t.position.z - 0.1], 34); chalk(st, '#1000', 1450, 220, 100, T, wAt(813.4), {color: '#ffd36a'}); }},
	// 41 · «Клик»
	{a: tw(814.6), f: ({st, u, T}) => { fin(st, T, 'sunset_front_warm', [SEAT[0], 1, SEAT[1]]); const g = sit(st, 'grandpa', SEATP, PI, T, {face: {eye: 'dot', mouth: 'smile'}, pre: (c) => { c.arm('R', ry(-0.25, 0.6, 0.4, PI), ry(-0.1, 0.85, 0.45, PI)); c.hand('R', 'grip'); }});
		const p = inHand(st, 'punch', g, 'R', {rot: [0, 0.3 * Math.max(0, Math.sin((T - 814.7) * 9)), 0]}); show(st, 'ticket1000', [p.position.x, p.position.y + 0.02, p.position.z - 0.05], [0, PI / 2, 0], 1.4);
		cam(st, [p.position.x - 0.35, p.position.y + 0.15, p.position.z - 0.3], [p.position.x, p.position.y, p.position.z], 24); chalk(st, 'CLICK', 1400, 300, 110, T, 814.7, {color: '#ffd36a'}); }},
	// 42 · «и тогда он называет тебя по имени. Впервые за год»
	{a: tw(815.2), f: ({st, u, T}) => { fin(st, T, 'sunset_front_warm', [SEAT[0], 1.2, SEAT[1]]); const g = sit(st, 'grandpa', SEATP, PI, T, {face: {eye: 'happy', mouth: 'open', talk: talk(T, 0.5), tear: 1}}); const h = g.headPos(); cam(st, [h.x - 0.25, h.y, h.z - 0.85], [h.x, h.y, h.z], 26); }},
	{a: tw(816.7), f: ({st, u, T}) => { fin(st, T, 'sunset_front_warm', [SEAT[0], 1.2, SEAT[1] - 0.5]); const k = stand(st, 'you', F(SEAT[0] + 0.1, 0, SEAT[1] - 0.7), 0, T, 'idle', {face: {eye: 'happy', mouth: 'smile', tear: 1}}); sit(st, 'grandpa', SEATP, PI, T, {face: {eye: 'happy', mouth: 'smile'}});
		orbit(st, F(SEAT[0], 1.0, SEAT[1] - 0.3), 2.6, 0.5, 2.6, 3.4, u, 40, 0); chalk(st, '1ST TIME IN A YEAR', 960, 900, 70, T, wAt(816.7)); void k; }},
	// 43 · «за кулисами чемпион находит тебя. Глаз всё ещё дёргается»
	{a: tw(818.9), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(In(I_BACK, 1.3, 0))}); useInside(st, T); walk(st, 'champ', In(I_BACK + 3, 0, 0.5), In(I_BACK + 1, 0, 0.3), u, T, {face: {eye: 'half', mouth: 'flat'}}); stand(st, 'you', In(I_BACK - 0.6, 0, 0.3), PI / 2, T, 'idle');
		cam(st, In(I_BACK, 1.5, 3.2), In(I_BACK + 0.4, 1.2, 0.3), 42); }},
	{a: tw(821.0), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(In(I_BACK + 1, 1.5, 0.3))}); useInside(st, T); const tw2 = Math.sin(T * 40) > 0.6 ? 1 : 0; const c = stand(st, 'champ', In(I_BACK + 1, 0, 0.3), -PI / 2, T, 'idle', {face: {eye: 'half', lidLow: 0.3 + 0.5 * tw2, mouth: 'flat', blink: 0}});
		const h = c.headPos(); cam(st, [h.x - 0.6, h.y + 0.02, h.z + 0.3], [h.x, h.y, h.z], 24); }},
	// 44 · «14 часов в день. Каждый день. Как?»
	{a: tw(822.8), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(In(I_BACK + 0.2, 1.4, 0.3))}); useInside(st, T); const c = stand(st, 'champ', In(I_BACK + 1, 0, 0.3), -PI / 2, T, 'hands', {face: {eye: 'half', mouth: 'open', talk: talk(T, 0.7)}}); stand(st, 'you', In(I_BACK - 0.6, 0, 0.3), PI / 2, T, 'idle');
		cam(st, In(I_BACK + 0.2, 1.5, 2.2), In(I_BACK + 0.2, 1.3, 0.3), 40); chalk(st, '14 h × EVERY DAY', 960, 160, 70, T, wAt(822.8)); if (T > wAt(825.1)) chalk(st, '"HOW?"', 960, 900, 110, T, wAt(825.1), {color: '#ffd36a'}); void c; }},
	// 45 · «на один больше, чем вчера. И я сплю»
	{a: tw(826.0), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(In(I_BACK - 0.6, 1.3, 0.3))}); useInside(st, T); const k = stand(st, 'you', In(I_BACK - 0.6, 0, 0.3), PI / 2, T, 'talk', {face: {eye: 'dot', mouth: 'smile', talk: talk(T, 0.6)}}); close(st, k, 1.1, u, {side: 0.4});
		chalk(st, '+1', 1450, 240, 130, T, wAt(826.0), {color: '#ffd36a'}); if (T > wAt(827.3)) chalk(st, '+ SLEEP', 1450, 420, 90, T, wAt(827.6)); }},
	// 46 · «на следующее утро он покупает золотую рыбку»
	{a: tw(828.4), f: ({st, u, T}) => { st.lightShot('sunset_side_long', {focus: vv(Tn(T_PET[0], 1.2, T_PET[1] + 1))}); useTown(st, T); townState(T, {busX: NaN}); const c = stand(st, 'champ', Tn(T_PET[0], 0.12, T_PET[1] + 1.4), 0.2, T, 'idle', {face: {eye: 'dot', mouth: 'smile', blink: blinkAt(T, 2)}, pre: (ch) => { ch.arm('R', ry(-0.1, 0.5, 0.5, 0.2), ry(0, 0.9, 0.5, 0.2)); ch.hand('R', 'grip'); }});
		const b = inHand(st, 'bag', c, 'R', {s: 1.2}); bagFish(b, T); close(st, c, 1.6, u, {side: 0.4}); chalk(st, 'NEXT MORNING', 960, 160, 70, T, wAt(828.4)); }},
	// 47 · «называет её Девять — в честь часов сна»
	{a: tw(830.7), f: ({st, u, T}) => { st.lightShot('sunset_side_long', {focus: vv(Tn(T_PET[0], 1.2, T_PET[1] + 1))}); useTown(st, T); townState(T, {busX: NaN}); const c = stand(st, 'champ', Tn(T_PET[0], 0.12, T_PET[1] + 1.4), 0.2, T, 'idle', {face: {eye: 'happy', mouth: 'smile'}, pre: (ch) => { ch.arm('R', ry(-0.1, 0.6, 0.45, 0.2), ry(0, 1.1, 0.35, 0.2)); ch.hand('R', 'grip'); }});
		const b = inHand(st, 'bag', c, 'R', {s: 1.2}); bagFish(b, T); const p = b.position; cam(st, [p.x + 0.3, p.y + 0.05, p.z + 0.6], [p.x, p.y - 0.05, p.z], 26); chalk(st, '"NINE"', 1450, 260, 120, T, wAt(830.7), {color: '#ffd36a'});
		if (T > wAt(832.3)) chalk(st, '= 9 h SLEEP', 1450, 420, 70, T, wAt(832.3)); }},
	// 48 · «оказывается, рыбка никогда не была проблемой»: Банан и колокольчик дома
	{a: tw(834.4), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(Hm(H_BOWL[0], 1, H_BOWL[2]))}); useHome(st, T); homeState(T, {tickets: 1000, bell: true, fish: {mode: 'turn'}}); orbit(st, Hm(H_BOWL[0], 0.95, H_BOWL[2]), 0.75, 0.15, 0.4, 1.2, u, 32, 0); }},
	// 49 · «учёные приучили рыб приплывать на звук»
	{a: tw(836.9), f: ({st, u, T}) => { st.lightShot('sea_blue', {focus: vv(Lb(L_SEA, 1, 0))}); useLab(st, T); labState(T, {fishCome: 0.3 + 0.3 * u, ring: (T * 0.8) % 1}); st.skyMat.uniforms.tint.value.set(0.2, 0.45, 0.6);
		dolly(st, Lb(L_SEA - 4, 1.4, 4), Lb(L_SEA - 2.5, 1.3, 3.2), Lb(L_SEA, 0.8, 0), Lb(L_SEA, 0.8, 0), u, 44); }},
	// 50 · «через 5 месяцев в открытом море — всё равно приплыли»
	{a: tw(839.8), f: ({st, u, T}) => { st.lightShot('sea_blue', {focus: vv(Lb(L_SEA, 1, 0))}); useLab(st, T); labState(T, {fishCome: 0.6 + 0.4 * eOut(u), ring: (T * 0.8) % 1}); st.skyMat.uniforms.tint.value.set(0.2, 0.45, 0.6);
		orbit(st, Lb(L_SEA, 0.8, 0), 4.5, 1.2, -0.5, 0.5, u, 44, 0.8); chalk(st, '5 MONTHS LATER', 960, 160, 80, T, wAt(839.8)); if (T > wAt(841.6)) chalk(st, 'THEY CAME', 960, 900, 90, T, wAt(841.6), {color: '#ffd36a'}); }},
	// 51 · «никто никогда не давал им шанса»: рыбка в аквариуме магазина смотрит в камеру
	{a: tw(843.4), f: ({st, u, T}) => { st.lightShot('sunset_side_long', {focus: vv(Tn(T_PET[0], 1, T_PET[1]))}); useTown(st, T); townState(T, {busX: NaN}); dolly(st, Tn(T_PET[0] + 0.6, 1.2, T_PET[1] + 2.4), Tn(T_PET[0] + 0.2, 1.1, T_PET[1] + 1.4), Tn(T_PET[0], 1.0, T_PET[1]), Tn(T_PET[0], 1.0, T_PET[1]), u, 36); }},
	// 52 · «1000 дней. 1000 билетов. Полмиллиона вещей»: стена — полная, отъезд через всю комнату
	{a: tw(845.7), f: ({st, u, T}) => { st.lightShot('interior_day', {focus: vv(Hm(-1, 1.5, -2.5))}); useHome(st, T); homeState(T, {tickets: 1000, bell: true}); dolly(st, Hm(-1, 1.5, -1.4), Hm(-0.6, 1.8, 2.6), Hm(-1, 1.5, H_WALL.z), Hm(-1, 1.4, H_WALL.z), u, 50);
		chalk(st, '1000 DAYS', 960, 160, 90, T, wAt(845.7)); if (T > wAt(847.2)) chalk(st, '1000 TICKETS', 960, 280, 80, T, wAt(847.2)); if (T > wAt(848.9)) chalk(st, '½ MILLION THINGS', 960, 900, 80, T, wAt(848.9), {color: '#ffd36a'}); }},
	// 53 · «никакой суперсилы. Просто на один больше, чем вчера»: герой и дедушка на остановке №9, подходит автобус
	{a: tw(850.5), f: ({st, u, T}) => { st.lightShot('sunset_low_back', {focus: vv(Tn(T_STOP[0], 1.2, T_STOP[1]))}); useTown(st, T); townState(T, {busX: lerp(T_STOP[0] - 16, T_STOP[0] + 1, eOut(clamp((T - 850.5) / 4)))});
		stand(st, 'you', Tn(T_STOP[0] - 0.4, 0.12, T_STOP[1]), PI / 2 + 0.4, T, 'idle', {face: {eye: 'happy', mouth: 'smile'}}); const g = stand(st, 'grandpa', Tn(T_STOP[0] + 0.4, 0.12, T_STOP[1] - 0.1), PI / 2 + 0.2, T, 'talk', {face: {eye: 'happy', mouth: 'grin'}}); const h = g.headPos(); show(st, 'capT', [h.x, h.y + 0.2, h.z], [0, PI / 2, 0], 1.25);
		dolly(st, Tn(T_STOP[0] + 4, 1.4, T_STOP[1] + 5), Tn(T_STOP[0] + 6, 2.2, T_STOP[1] + 8), Tn(T_STOP[0], 1.2, T_STOP[1]), Tn(T_STOP[0] - 2, 1.4, T_STOP[1]), u, 46);
		if (T > wAt(850.5)) chalk(st, 'NO SUPERPOWER', 960, 160, 80, T, wAt(850.5)); if (T > wAt(851.6)) chalk(st, '+1 A DAY', 960, 280, 90, T, wAt(852.4), {color: '#ffd36a'}); }},
	// 54 · «так что ты запаркуешь сегодня?»: город в голове — пустая остановка с табличкой «?»
	{a: tw(853.6), f: ({st, u, T}) => { st.lightShot('sunset_front_warm', {focus: vv(M(26, 1.5, -6)), expo: 1.05}); useMind(st, T); mindState(T, {freeze: 1, busX: lerp(-6, 12, eOut(u)), growth: 3, harbor: 1, routes: 1});
		dolly(st, M(30, 1.7, 5.5), M(28, 1.9, 4.5), M(25, 1.4, -5.5), M(25, 1.5, -5.8), u, 42); daySign(st, 'TODAY: ?', vv(M(23.6, 0.12, -5.0)), 0.3, 0.8, {prog: eOut(pr(T, 853.8, 0.5))}); chalk(st, 'WHAT WILL YOU PARK TODAY?', 960, 900, 70, T, wAt(853.9), {color: '#ffd36a'}); }},
];
export const act11: Shot[] = S.map(driftWrap({})).map(qaWrap);
void back; void ticketPos; void CHAMP_POD; void day; void I_HOSP; void DRIVER;
