// АКТ 4 (64,4–111,9 с): город в голове изнутри — герой гуляет между картами; правило «+1 в день»; стена билетов растёт.
import type {Shot} from './common';
import {driftWrap} from './drift';
import {qaWrap} from './qa';
import {tw, wAt, stand, walk, sit, orbit, dolly, close, ots, day, chalk, chalkAt, lookAt, yawTo, V, clamp, lerp, eOut, eIn, eIO, back, PI, pr, ry, put, cam, FACES, blinkAt, talk} from './kit2';
import {useStudio, studioState, HERO_POD, CHAMP_POD, HOST_POS, CANNON, SEAT} from '../film/sets/studio';
import {hero, champ, host, frontRow, micAt, HERO_YAW, behind} from '../film/rig';
import {useMind, mindState, mindRig, BUS_Z} from '../film/sets/mind';
import {useHome, homeState, ticketPos, H_WALL, H_DESK, H_BOWL} from '../film/sets/home';
import {useLab, labState, L_BRAIN, L_WORDS} from '../film/sets/lab';
import {show, inHand} from '../film/props2';

const F = (x: number, y: number, z: number) => [1000 + x, y, z];
const M = (x: number, y: number, z: number) => [1400 + x, y, z];
const Hm = (x: number, y: number, z: number) => [2200 + x, y, z];
const Lb = (x: number, y: number, z: number) => [3400 + x, y, z];
const vv = (p: number[]) => V(p[0], p[1], p[2]);
const busAt = (T: number) => -40 + (T - 60) * 3.2;
/** герой гуляет по улице в голове; x(T) */
const strollX = (T: number) => -18 + (T - 64.4) * 0.9;

function mind(st: any, T: number, o: any = {}, light: any = 'overcast_break') {
	st.lightShot(light, {focus: vv(M(strollX(T), 2, 0)), expo: 1.05, haze: 0.3});
	const L = useMind(st, T); mindState(T, {freeze: 1, busX: busAt(T), ...o}); st.pipe.post.hazeNear = 12; st.pipe.post.hazeFar = 170; return L;
}
function studioNow(st: any, T: number, light: any = 'sunset_front_warm', focus = [0, 1.2, 0], s: any = {}) {
	st.lightShot(light, {focus: vv(F(focus[0], focus[1], focus[2]))});
	const L = useStudio(st, T); studioState(st, T, {heroCount: '1000', hot: 1, tower: 1, screen: {mode: 'count', v: 1000}, ...s}); return L;
}
function home(st: any, T: number, o: any = {}, light: any = 'interior_day') {
	st.lightShot(light, {focus: vv(Hm(-1.2, 1.2, -1.5))});
	const L = useHome(st, T); homeState(T, o); return L;
}
const heroWalk = (st: any, T: number, x: number, z = -2.2, face: any = {}) => walk(st, 'you', M(x - 1, 0, z), M(x, 0, z), 0.5, T, {face: {eye: 'happy', mouth: 'smile', ...face}});

const S: Shot[] = [
	// ===== прогулка в голове =====
	// 0 · низко с тротуара: герой идёт под рядами карт «как в воскресенье», руки за спиной
	{a: tw(64.9), f: ({st, u, T}) => { mind(st, T); const x = strollX(T);
		walk(st, 'you', M(x - 1, 0, -2.2), M(x, 0, -2.2), 0.5, T, {face: {eye: 'happy', mouth: 'smile', blink: blinkAt(T, 1)}, pre: (c) => { c.arm('R', ry(-0.2, -0.7, -0.5, PI / 2), ry(0.3, -0.3, -0.6, PI / 2)); c.arm('L', ry(0.2, -0.7, -0.5, PI / 2), ry(-0.3, -0.3, -0.6, PI / 2)); }});
		dolly(st, M(x + 3.5, 0.5, 1.5), M(x + 2.5, 0.7, 0.8), M(x, 1.4, -2.2), M(x - 1, 3.5, -1.8), u, 48); }},
	// 1 · голубь шарахается от героя; камера сверху сквозь карты
	{a: tw(66.6), f: ({st, u, T}) => { mind(st, T); const x = strollX(T); heroWalk(st, T, x);
		show(st, 'cookie', M(x + 1.2, 0.13, -2.6), [0, T, 0]);
		dolly(st, M(x + 1.5, 8.5, 2.5), M(x + 0.5, 7.5, 1.2), M(x + 0.3, 0, -2.2), M(x, 0, -2.2), u, 44); }},
	// 2 · «туз пик»: герой касается висящей карты, она покачивается; мел «A♠»
	{a: tw(67.2), f: ({st, u, t, T, d}) => { mind(st, T); const x = strollX(T);
		stand(st, 'you', M(x, 0, -1.6), PI * 0.1, T, 'point', {face: {eye: 'happy', mouth: 'grin'}, look: M(x + 0.3, 3.4, -1.2)});
		cam(st, M(x + 1.8, 1.4, 1.2), M(x + 0.1, 2.6, -1.3), 40); chalk(st, 'A♠', 1360, 300, 150, T, wAt(67.6)); }},
	// 3 · «семёрка червей»: автобус №9 проезжает за спиной героя, ветер от него поднимает карты
	{a: tw(68.4), f: ({st, u, T}) => { mind(st, T); const x = strollX(T); heroWalk(st, T, x, -2.6, {eye: 'happy'});
		mindState(T, {freeze: 1, busX: x - 8 + u * 12});
		cam(st, M(x + 2.2, 1.3, -5.5), M(x - 0.5, 1.6, 0.5), 42); chalk(st, '7♥', 560, 280, 150, T, wAt(68.6), {color: '#ff8a7a'}); }},
	// 4 · «двойка треф»: герой приподнимает воображаемую шляпу перед картой, кадр снизу
	{a: tw(69.6), f: ({st, u, T}) => { mind(st, T); const x = strollX(T);
		stand(st, 'you', M(x, 0, -1.9), PI * 0.5, T, 'wave', {look: M(x + 1, 4.2, -1.2)});
		dolly(st, M(x + 2.6, 0.4, 0.6), M(x + 2.2, 0.35, 0.2), M(x, 2.6, -1.5), M(x + 0.5, 3.8, -1.4), u, 46); chalk(st, '2♣', 1400, 260, 150, T, wAt(70.0)); }},
	// 5 · «ещё 997»: кран вверх вдоль рядов, карты до горизонта
	{a: tw(70.9), f: ({st, u, T}) => { mind(st, T); const x = strollX(T); heroWalk(st, T, x);
		dolly(st, M(x - 4, 1.6, 3), M(x - 10, 14, 6), M(x + 2, 4, -1), M(x + 25, 5, -1), u, 50); chalk(st, '+997', 1400, 220, 170, T, wAt(71.2)); }},
	// 6 · студия: герой называет карты, счётчик бежит, у чемпиона дёргается глаз
	{a: tw(72.5), f: ({st, u, T}) => { const L = studioNow(st, T, 'sunset_rim_closeup', [-2.5, 1.4, 0.2]);
		const c = hero(st, L, T, 'recite'); champ(st, L, T, 'sweat');
		close(st, c, 1.6, u, {side: 0.55, fov: 36}); }},
	// 7 · «задом наперёд»: герой идёт спиной вперёд, карты переворачиваются волной
	{a: tw(74.5), f: ({st, u, T}) => { mind(st, T); const x = strollX(74.5) - (T - 74.5) * 0.9;
		put(st, 'you', M(x, 0, -2.2), {clip: 'Walk_Loop', ct: -T, yaw: PI / 2, face: {eye: 'happy', mouth: 'grin', blink: 0}});
		orbit(st, M(x, 0, -2.2), 4.5, 1.4, 1.0, 1.9, u, 44, 1.6); chalk(st, '◀◀', 960, 200, 120, T, wAt(75.6)); }},
	// ===== студия: реакция =====
	// 8 · челюсть чемпиона падает; ведущий роняет карточку
	{a: tw(77.5), f: ({st, u, T}) => { const L = studioNow(st, T, 'sunset_rim_closeup', [2.5, 1.5, 0.2]);
		const c = champ(st, L, T, 'jaw', {k: T - wAt(78.6)}); hero(st, L, T, 'stand');
		close(st, c, 1.15, u, {side: -0.3, fov: 32}); }},
	// 9 · «1000 карт»: общий план с трибун, башня карт у героя
	{a: tw(79.7), f: ({st, u, T}) => { const L = studioNow(st, T, 'sunset_low_back', [0, 1, 0]);
		hero(st, L, T, 'stand', {face: {mouth: 'smile'}}); champ(st, L, T, 'jaw', {k: 1}); host(st, L, T, 'present');
		dolly(st, F(-1, 3.2, 10), F(1, 2.6, 8.5), F(-1.5, 1.2, 0), F(-0.5, 1.4, 0), u, 42); chalk(st, '1000', 960, 200, 170, T, wAt(79.8)); }},
	// 10 · «10 секунд»: часы студии крупно, стрелка застыла
	{a: tw(81.3), f: ({st, u, T}) => { const L = studioNow(st, T, 'sunset_front_warm', [0, 2, -4], {screen: {mode: 'timer', v: 10}, clock: 10.0});
		hero(st, L, T, 'stand'); dolly(st, F(0.3, 2.3, 3.5), F(0.1, 2.5, 2.2), F(0, 3.2, -6), F(0, 3.3, -6), u, 40); chalk(st, '10 s', 1450, 820, 130, T, wAt(81.5)); }},
	// 11 · «самый быстрый на Земле… одна колода?»: в лаборатории одна колода на постаменте, секундомер мелом
	{a: tw(82.5), f: ({st, u, T}) => { st.lightShot('lab_dark', {focus: vv(Lb(L_BRAIN, 1, 0))}); const L = useLab(st, T); labState(T, {spot: 0});
		st.skyMat.uniforms.tint.value.set(0.25, 0.28, 0.38);
		show(st, 'flashcards', Lb(L_BRAIN, 1.22, 1.3), [0, T * 0.5, 0], 3);
		stand(st, 'you', Lb(L_BRAIN - 1.4, 0, 1.6), 1.2, T, 'think');
		orbit(st, Lb(L_BRAIN, 1.0, 1.3), 3.2, 0.9, -0.6, 0.2, u, 42); chalk(st, 'WORLD RECORD?', 960, 190, 110, T, wAt(83.5)); }},
	// 12 · «около 13 секунд»: секундомер (мел-круг) тикает
	{a: tw(86.5), f: ({st, u, T}) => { st.lightShot('lab_dark', {focus: vv(Lb(L_BRAIN, 1, 0))}); useLab(st, T); labState(T, {}); st.skyMat.uniforms.tint.value.set(0.25, 0.28, 0.38);
		show(st, 'flashcards', Lb(L_BRAIN, 1.22, 1.3), [0, T * 0.5, 0], 3);
		cam(st, Lb(L_BRAIN + 0.8, 1.7, 2.8), Lb(L_BRAIN, 1.25, 1.3), 34);
		const p = 0.5 + 0.5 * eOut(pr(T, 86.5, 1.5)); st.ov.circle(960, 470, 230, 230, p, {w: 10, seed: 2}); st.ov.chalk([[960, 470], [960 + Math.sin(T * 6) * 180, 470 - Math.cos(T * 6) * 180]], 1, {w: 9});
		chalk(st, '≈ 13 s', 960, 850, 140, T, wAt(86.9)); }},
	// 13 · «это 52 карты»: колода веером, мел «52»
	{a: tw(88.4), f: ({st, u, T}) => { st.lightShot('lab_dark', {focus: vv(Lb(L_BRAIN, 1, 0))}); useLab(st, T); labState(T, {}); st.skyMat.uniforms.tint.value.set(0.25, 0.28, 0.38);
		for (let i = 0; i < 8; i++) show(st, 'flashcards', Lb(L_BRAIN - 1.2 + i * 0.35 * eOut(u * 2), 1.0 + i * 0.02, 1.3), [0.3, i * 0.2, 0], 2.4);
		dolly(st, Lb(L_BRAIN, 2.5, 3.6), Lb(L_BRAIN, 2.1, 3.0), Lb(L_BRAIN, 1.0, 1.3), Lb(L_BRAIN, 1.1, 1.3), u, 40); chalk(st, '52', 960, 220, 180, T, wAt(88.7)); }},
	// 14 · «а ты — 19 колод»: башня у подиума, камера вверх по башне
	{a: tw(90.3), f: ({st, u, T}) => { const L = studioNow(st, T, 'sunset_side_long', [-3.8, 1, 0.7]);
		hero(st, L, T, 'look', {face: {mouth: 'smile'}});
		dolly(st, F(-2.8, 0.3, 2.6), F(-3.0, 2.4, 2.4), F(-3.85, 0.4, 0.7), F(-3.85, 1.9, 0.7), u, 40); chalk(st, '× 19', 1350, 300, 170, T, wAt(91.3)); }},
	// 15 · «Быстрее.» — герой чуть улыбается, чемпион за ним в расфокусе потеет
	{a: tw(92.7), f: ({st, u, T}) => { const L = studioNow(st, T, 'sunset_rim_closeup', [-2.5, 1.5, 0.2]);
		const c = hero(st, L, T, 'stand', {face: {mouth: 'smirk', eye: 'half', browY: 0.2, look: [0.3, 0]}}); champ(st, L, T, 'sweat');
		close(st, c, 1.0, u, {side: 0.25, fov: 30}); st.pipe.post.dof = 4; }},
	// 16 · «и у тебя нет суперсилы»: герой примеряет «плащ» (мел), плащ стирается
	{a: tw(93.6), f: ({st, u, T}) => { const L = studioNow(st, T, 'sunset_front_warm', [-2.5, 1.3, 0.2]);
		const c = hero(st, L, T, 'shrug', {k: u}); const h = c.headPos();
		cam(st, F(-1.3, 1.6, 2.6), [h.x, h.y - 0.3, h.z], 38);
		const q = st.ov.P(h.clone().add(V(0, -0.35, 0))); st.ov.chalk([[q[0] - 60, q[1]], [q[0] - 170, q[1] + 380], [q[0] + 170, q[1] + 380], [q[0] + 60, q[1]]], clamp(u * 2.5), {w: 8, color: '#ff8a7a'});
		if (u > 0.55) st.ov.chalk([[q[0] - 200, q[1] + 60], [q[0] + 200, q[1] + 360]], clamp((u - 0.55) * 4), {w: 12}); chalk(st, 'SUPERPOWER', 1450, 200, 90, T, wAt(94.6), {color: '#ff8a7a'}); }},
	// 17 · «мозг того же размера, что у всех»: три одинаковых мозга, линейка мелом
	{a: tw(95.4), f: ({st, u, T}) => { st.lightShot('lab_dark', {focus: vv(Lb(L_BRAIN, 1.6, 0))}); useLab(st, T); labState(T, {brainSpin: T * 0.6}); st.skyMat.uniforms.tint.value.set(0.25, 0.28, 0.38);
		stand(st, 'you', Lb(L_BRAIN - 1.6, 0, 0.8), 0.9, T, 'point', {look: Lb(L_BRAIN, 1.6, 0)}); stand(st, 'fanC', Lb(L_BRAIN + 1.7, 0, 0.9), -0.8, T, 'think'); stand(st, 'fanA', Lb(L_BRAIN + 2.6, 0, 0.3), -1.0, T, 'idle');
		dolly(st, Lb(L_BRAIN - 0.5, 1.9, 5.2), Lb(L_BRAIN + 0.5, 1.8, 4.6), Lb(L_BRAIN, 1.4, 0), Lb(L_BRAIN, 1.5, 0), u, 44);
		chalk(st, '= SAME SIZE =', 960, 170, 100, T, wAt(96.6)); }},
	// 18 · «у тебя одно правило»: крупно, герой поднимает палец
	{a: tw(98.1), f: ({st, u, T}) => { const L = studioNow(st, T, 'sunset_rim_closeup', [-2.5, 1.5, 0.2]);
		const c = hero(st, L, T, 'recite', {face: {talk: 0, mouth: 'smile', eye: 'dot'}}); close(st, c, 1.25, u, {side: 0.2, fov: 34, push: 0.25});
		chalk(st, '1 RULE', 1420, 260, 130, T, wAt(98.8)); }},
	// ===== правило: стена билетов =====
	// 19 · «каждый день помни на одну вещь больше»: спальня, герой вешает билет на гвоздь
	{a: tw(99.6), f: ({st, u, T}) => { const L = home(st, T, {tickets: 4, empty: 1}); const tp = ticketPos(5);
		const c = stand(st, 'you', Hm(tp[0] + 0.1, 0, tp[2] + 0.55), PI, T, 'idle', {pre: (ch) => { ch.arm('R', ry(-0.1, 0.25, 0.95, PI), ry(-0.05, 0.4, 0.9, PI)); ch.hand('R', 'grip'); }, look: Hm(tp[0], tp[1], tp[2])});
		const hp = c.handPos('R'); show(st, 'ticket', [lerp(hp.x, 2200 + tp[0], eOut(u * 1.4)), lerp(hp.y, tp[1], eOut(u * 1.4)), lerp(hp.z, tp[2] + 0.01, eOut(u * 1.4))], [0, 0, 0]);
		dolly(st, Hm(tp[0] + 1.3, 1.5, tp[2] + 2.0), Hm(tp[0] + 0.9, 1.6, tp[2] + 1.6), Hm(tp[0], 1.6, tp[2]), Hm(tp[0], 1.8, tp[2]), u, 40);
		chalk(st, '+1', 1450, 260, 170, T, wAt(102.0)); }},
	// 20 · «День 1. Одна вещь.» — один билет на пустой стене, табличка дня
	{a: tw(102.7), f: ({st, u, T}) => { home(st, T, {tickets: 1, empty: 0}); const tp = ticketPos(1);
		day(st, 1, Hm(-2.4, 1.5, H_WALL.z + 0.03), 0, T, wAt(102.7), 0.55);
		dolly(st, Hm(tp[0] + 0.5, tp[1] - 0.1, tp[2] + 1.2), Hm(tp[0] + 0.3, tp[1] - 0.05, tp[2] + 0.7), Hm(tp[0] + 0.2, tp[1] - 0.2, tp[2]), Hm(tp[0], tp[1], tp[2]), u, 40); }},
	// 21 · «День 10. 10 вещей.»
	{a: tw(104.8), f: ({st, u, T}) => { home(st, T, {tickets: 10, empty: 0}); const tp = ticketPos(5);
		day(st, 10, Hm(-2.4, 1.5, H_WALL.z + 0.03), 0, T, wAt(104.8), 0.55);
		dolly(st, Hm(tp[0], tp[1] - 0.2, tp[2] + 1.6), Hm(tp[0] + 0.2, tp[1] - 0.1, tp[2] + 1.3), Hm(tp[0] - 0.2, tp[1] - 0.25, tp[2]), Hm(tp[0], tp[1] - 0.1, tp[2]), u, 40);
		stand(st, 'you', Hm(-1.0, 0, -1.3), PI + 0.4, T, 'nod', {s: 0.92}); }},
	// 22 · «День 1000»: отъезд — стена целиком в билетах, герой маленький перед ней
	{a: tw(106.6), f: ({st, u, T}) => { home(st, T, {tickets: 1000, empty: 0, night: true}, 'lamp_night');
		day(st, 1000, Hm(-1.1, 0.55, H_WALL.z + 0.05), 0, T, wAt(106.6), 0.5);
		stand(st, 'you', Hm(-1.2, 0, -1.1), PI, T, 'idle', {look: Hm(-1.2, 1.8, H_WALL.z)});
		dolly(st, Hm(-1.1, 1.6, -1.4), Hm(-1.0, 1.5, 2.2), Hm(-1.1, 1.6, H_WALL.z), Hm(-1.1, 1.5, H_WALL.z), u, 52, (x) => eOut(x, 2)); }},
	// 23 · «1000.» — билеты дрожат волной (сквозняк из окна), мел «1000»
	{a: tw(108.4), f: ({st, u, T}) => { home(st, T, {tickets: 1000, night: true}, 'lamp_night'); const tp = ticketPos(500);
		cam(st, Hm(tp[0] - 0.8, tp[1] + 0.1, tp[2] + 0.9), Hm(tp[0] + 0.6, tp[1] - 0.1, tp[2]), 36); chalk(st, '1000', 960, 540, 220, T, wAt(108.4), {color: '#ffd36a'}); }},
	// 24 · «полмиллиона вещей всего»: над городом в голове, город вырос, гавань; 1+2+…+1000
	{a: tw(109.7), f: ({st, u, T}) => { st.lightShot('overcast_break', {focus: vv(M(10, 0, 0)), expo: 1.05}); useMind(st, T); mindState(T, {freeze: 1, busX: busAt(T), growth: 3, harbor: 1});
		st.pipe.post.hazeNear = 30; st.pipe.post.hazeFar = 320;
		dolly(st, M(-30, 25, 40), M(-10, 40, 60), M(10, 0, 0), M(25, 0, -5), u, 50);
		chalk(st, '1 + 2 + 3 + … + 1000', 960, 190, 80, T, wAt(109.7)); chalk(st, '= 500,500', 960, 330, 130, T, wAt(111.0), {color: '#ffd36a'}); }},
];
export const act4: Shot[] = S.map(driftWrap({})).map(qaWrap);
void mindRig; void BUS_Z; void H_DESK; void H_BOWL; void L_WORDS; void CANNON; void SEAT; void HOST_POS; void CHAMP_POD; void HERO_POD; void frontRow; void micAt; void HERO_YAW; void behind; void ots; void lookAt; void yawTo; void inHand; void sit; void back; void eIn; void talk; void FACES; void chalkAt;
