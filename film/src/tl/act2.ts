// АКТ 2 (31–56 с): финальный раунд. Пушка, 1000 карт, на каждой сотне ломается кто-то из второго плана. Банан замирает.
import type {Shot} from './common';
import {pr, PI, ry, P2} from './common';
import {cam, driftWrap} from './drift';
import {qaWrap} from './qa';
import {V, clamp, lerp, eOut, eIn, eIO, back} from '../engine/core';
import {impactSeq} from '../engine/fx';
import {at, cut} from '../kit/words';
import {keepHead} from '../kit/frame';
import {useStudio, studioState, pencilAt, HERO_POD, CHAMP_POD, CANNON, DOOR, CAMRIG, HOST_POS} from '../film/sets/studio';
import {hero, champ, host, cameraman, guard, micAt, frontRow, HERO_YAW, CHAMP_YAW} from '../film/rig';

const F = (x: number, y: number, z: number) => V(1000 + x, y, z);
const FIRE = at('fires') + 0.06;                 // кадр выстрела пушки
const SNAP = at('snaps') + 0.05;                 // кадр поломки карандаша
const A0 = cut('final'), A1 = cut('1000', 1), A2 = cut('one', 3), A3 = cut('lock'), A4 = cut('cannon'), A5 = cut('card', 1), A6 = cut('cameraman'),
	A7 = cut('card', 2), A8 = Math.round((at('security') - 0.4) * 40) / 40, A9 = cut('card', 3), A10 = cut('champions'), A11 = cut('card', 4),
	A12 = Math.round((at('host', 2) - 0.3) * 40) / 40, A13 = cut('card', 5), A14 = cut('banana', 2), A15 = cut('10');
const chalkNum = (st: any, s: string, x: number, y: number, size: number, T: number, a: number, o: any = {}) =>
	st.ov.chalkText(s, clamp(x, 260, 1660), clamp(y, size * 0.9, 1080 - size * 0.9), size, back(pr(T, a, 0.2)), {rot: -0.05, reveal: 'pop', ...o});
/** сколько карт назвал герой к моменту T (растёт от 0 после выстрела до 1000 на слове «1,000» #2) */
const count = (T: number) => { const k = [[FIRE, 0], [at('100'), 100], [at('300'), 300], [at('600'), 600], [at('800'), 800], [at('1000', 2), 1000]];
	if (T < FIRE) return 0; for (let i = 1; i < k.length; i++) if (T < k[i][0]) { const a = Math.max(k[i - 1][0], k[i][0] - 0.45); return T < a ? k[i - 1][1] : Math.round(lerp(k[i - 1][1], k[i][1], (T - a) / (k[i][0] - a))); } return 1000; };
const live = (T: number) => ({heroCount: String(count(T)), hot: T > at('1000', 2) ? 1 : 0, cards: T - FIRE, tower: count(T) / 1000, screen: {mode: T > FIRE ? 'count' : 'final', v: count(T)},
	fish: {t: T, mode: (T > at('banana', 2) ? 'freeze' : 'swim') as any}});

const shots: Shot[] = [
	// 0 · экран вспыхивает FINAL ROUND, ведущий у стола, общий план через силуэты трибун
	{a: A0, f: ({st, t, u, T}) => {
		st.lightShot('sunset_low_back', {focus: F(0, 1, -2)});
		const L = useStudio(st, T); studioState(st, T, {screen: {mode: 'final'}, beams: 1.4});
		const h = host(st, L, T, 'present'); hero(st, L, T, 'stand'); champ(st, L, T, 'smug');
		cam(st, [1000 + lerp(-1.2, 1.2, eIO(u)), 2.4, 9.2], [1000, 2.6, -3], 42); micAt(st, h);
	}},
	// 1 · колонна-колода на постаменте, взгляд снизу вверх; «1000»
	{a: A1, f: ({st, t, u, T}) => {
		st.lightShot('sunset_rim_closeup', {focus: F(0, 1.3, 0.2)});
		const L = useStudio(st, T); studioState(st, T, {screen: {mode: 'final'}});
		champ(st, L, T, 'smug'); hero(st, L, T, 'stand');
		cam(st, [1000 + 0.9, 0.55, 2.1], [1000, lerp(1.0, 1.9, eIO(u)), 0.2], 44);
		chalkNum(st, '1000', 1400, 330, 250, T, at('1000', 1));
		chalkNum(st, 'cards', 1400, 560, 120, T, at('cards', 1));
	}},
	// 2 · «Один взгляд»: крупно глаза героя, по экрану за ним проносятся карты
	{a: A2, f: ({st, t, u, T}) => {
		st.lightShot('sunset_front_warm', {focus: F(-2.5, 1.6, 0)}); st.gobo({on: false});
		const L = useStudio(st, T); studioState(st, T, {screen: {mode: 'cards', v: t}});
		const c = hero(st, L, T, 'look', {turn: [-0.05, 0.2, 0], face: {eye: 'wide', mouth: 'flat', pupil: 0.7, shine: 1, look: [0.6 * Math.sin(t * 9), -0.15], blink: 0, browY: 0.4}});
		const hp = c.headPos(); const off = ry(0.35, 0.02, 1.15 * lerp(1, 0.8, eOut(u)), HERO_YAW + 0.5);
		cam(st, [hp.x + off.x, hp.y + off.y, hp.z + off.z], [hp.x, hp.y - 0.02, hp.z], 32); keepHead(st, c, 0.08);
		st.ov.streaks(0, 0.35, {n: 30});
	}},
	// 3 · «Запоминаем?» ведущий с микрофоном к герою, герой кивает
	{a: A3, f: ({st, t, d, u, T}) => {
		st.lightShot('sunset_side_long', {focus: F(-1.2, 1.3, -1)});
		const L = useStudio(st, T); studioState(st, T, {screen: {mode: 'final'}});
		const h = host(st, L, T, 'mic'); const c = hero(st, L, T, 'nod', {k: pr(t, 0.35, 0.6)});
		const hp = h.headPos(), yp = c.headPos();
		cam(st, [lerp(hp.x, yp.x, 0.5) + 0.6, 1.65, lerp(hp.z, yp.z, 0.5) + 3.4], [lerp(hp.x, yp.x, 0.45), 1.45, lerp(hp.z, yp.z, 0.5)], 40); micAt(st, h);
	}},
	// 4 · пушка: сжатие → кадр-удар → фонтан карт; чемпион отшатывается на фоне
	{a: A4, f: ({st, t, d, T}) => {
		const s = T - FIRE; const f = Math.floor(s * 40 + 1e-3); const card = s >= 0 && f < 4;
		st.lightShot('sunset_low_back', {focus: F(0, 1, CANNON[1])});
		const L = useStudio(st, T); studioState(st, T, {cannon: s, cards: s, screen: {mode: 'final'}, beams: s > 0 ? 1.8 : 1});
		champ(st, L, T, s > 0 ? 'flinch' : 'smug', {k: Math.max(0, s)}); hero(st, L, T, s > 0 ? 'look' : 'stand', {face: s > 0 ? {eye: 'wide', mouth: 'small', look: [0.4, -0.6], blink: 0} : undefined});
		host(st, L, T, 'desk');
		const pre = clamp((s + 0.15) / 0.15);
		if (card) cam(st, [1000 + 1.6, 0.35, CANNON[1] + 2.0], [1000, 1.6 + f * 0.3, CANNON[1]], 58 - f * 3, 0.12 - f * 0.08);
		else cam(st, [1000 + 2.3 - 0.4 * pre, 0.6, CANNON[1] + 3.1], [1000, lerp(1.2, 2.6, eOut(clamp(s / 0.8))), CANNON[1] - 0.5], 46, -0.03, s > 0 ? 0.08 * Math.exp(-s * 5) : 0.01 * pre, T);
		if (s < 0) { st.ov.speed(960, 420, 0.15 + 0.6 * pre, {inner: 0.3}); st.pipe.post.radial = 0.02 + 0.05 * pre; }
		const hp = st.ov.P(V(1000 + CANNON[0], 1.65, CANNON[1]));
		const ph = impactSeq(st, s, {x: hp[0], y: hp[1], cards: 3, seed: 6, rays: 1.2, burst: false});
		if (ph !== 'card' && s >= 0) {
			const G = V(1000 + CANNON[0], 0, CANNON[1]);
			st.ov.shock(G, s, {radius: 4.5, life: 0.55});
			st.ov.dust(G, s, {radius: 2.2, size: 0.25, life: 1.1, seed: 5});
			st.ov.sparks(V(1000 + CANNON[0], 1.65, CANNON[1]), s, {n: 26, speed: 1500, dir: -PI / 2, cone: 1.3});
			st.ov.cloud(hp[0], hp[1] - 40, 120, clamp(s / 0.9, 0.01, 0.99), {seed: 3, color: '#f4e8d8'});
		}
	}},
	// 5 · «Карта 100»: герой говорит без остановки, табло 100, карты сыплются вокруг
	{a: A5, f: ({st, t, u, T}) => {
		st.lightShot('sunset_front_warm', {focus: F(-2.5, 1.3, 0)});
		const L = useStudio(st, T); studioState(st, T, live(T));
		const c = hero(st, L, T, 'recite');
		const p = L.v(HERO_POD[0], 0, HERO_POD[1]); const off = ry(0.6, 0, 2.4 * lerp(1, 0.88, u), HERO_YAW);
		cam(st, [p.x + off.x, 1.45, p.z + off.z], [p.x - 0.1, 1.45, p.z - 0.4], 38); keepHead(st, c);
		chalkNum(st, '100', 1440, 300, 220, T, at('100'));
	}},
	// 6 · оператор забыл снимать: челюсть отвисла, телекамера сползает объективом в пол
	{a: A6, f: ({st, t, u, T}) => {
		st.lightShot('sunset_side_long', {focus: F(CAMRIG[0], 1.4, CAMRIG[1])});
		const L = useStudio(st, T); const r = eOut(pr(T, at('forgets', 1), 0.4));
		studioState(st, T, {...live(T), camDroop: eIn(pr(T, at('film', 1) - 0.1, 0.7))});
		const c = cameraman(st, L, T, r); hero(st, L, T, 'recite');
		const hp = c.headPos();
		cam(st, [hp.x + 1.6, 1.55, hp.z + 1.2], [hp.x + 0.5, 1.45, hp.z - 0.1], 36); keepHead(st, c, 0.1, 0.1);
	}},
	// 7 · «Карта 300»: крупный, линии скорости, табло
	{a: A7, f: ({st, t, u, T}) => {
		st.lightShot('sunset_rim_closeup', {focus: F(-2.5, 1.5, 0)}); st.gobo({on: false});
		const L = useStudio(st, T); studioState(st, T, live(T));
		const c = hero(st, L, T, 'recite');
		const hp = c.headPos(); const off = ry(-0.5, -0.1, 1.5 * lerp(1, 0.85, u), HERO_YAW);
		cam(st, [hp.x + off.x, hp.y + off.y, hp.z + off.z], [hp.x, hp.y - 0.2, hp.z], 34); keepHead(st, c, 0.08);
		st.ov.speed(960, 470, 0.35, {inner: 0.45});
		chalkNum(st, '300', 480, 300, 220, T, at('300'));
	}},
	// 8 · охранник у двери: жвачка выпадает изо рта, меловая дуга падения
	{a: A8, f: ({st, t, u, T}) => {
		st.lightShot('sunset_front_warm', {focus: F(DOOR[0] + 0.6, 1.5, DOOR[1])});
		const L = useStudio(st, T); studioState(st, T, live(T));
		const g = guard(st, L, T, eOut(pr(T, at('gum') - 0.2, 0.3)), T < at('gum') ? 1 : 0);
		const hp = g.headPos(); const fw = ry(0, 0, 1, PI / 2 - 0.35);
		cam(st, [hp.x + fw.x * 2.0 + 0.6, 1.55, hp.z + fw.z * 2.0 + 0.9], [hp.x, 1.35, hp.z], 38); keepHead(st, g, 0.08, 0.12);
		const fs = T - at('falls');
		const mouth = V(hp.x + fw.x * 0.11, hp.y - 0.09, hp.z + fw.z * 0.11);
		const gp = fs < 0 ? mouth : V(mouth.x + fw.x * 0.25 * fs, Math.max(0.03, mouth.y - 4.9 * fs * fs * 0.55), mouth.z + fw.z * 0.25 * fs);
		const q = P2(st, [gp.x, gp.y, gp.z]); const sc = st.ov.scaleAt(gp);
		const x = st.ov.ctx; x.save(); x.fillStyle = '#f28ab0'; x.strokeStyle = '#17132a'; x.lineWidth = 3; x.beginPath(); x.ellipse(q[0], q[1], Math.max(6, sc * 0.03), Math.max(5, sc * 0.022), fs * 6, 0, 7); x.fill(); x.stroke(); x.restore();
		if (fs > 0) { const pts: [number, number][] = []; for (let i = 0; i <= 10; i++) { const tt = (i / 10) * Math.min(fs, 0.75); const pp = V(mouth.x + fw.x * 0.25 * tt, Math.max(0.03, mouth.y - 4.9 * tt * tt * 0.55), mouth.z + fw.z * 0.25 * tt); pts.push(P2(st, [pp.x, pp.y, pp.z])); }
			st.ov.chalk(pts, 1, {w: 6, seed: 12, alpha: 0.7}); }
	}},
	// 9 · «Карта 600»: общий — два подиума, башня карт у героя растёт, у чемпиона пот
	{a: A9, f: ({st, t, u, T}) => {
		st.lightShot('sunset_side_long', {focus: F(0, 1, 0)});
		const L = useStudio(st, T); studioState(st, T, live(T));
		hero(st, L, T, 'recite'); champ(st, L, T, 'sweat'); host(st, L, T, 'desk', {face: {eye: 'wide', mouth: 'o', blink: 0}});
		cam(st, [1000 + lerp(-0.6, 0.6, u), 2.1, 6.6], [1000, 1.4, 0], 42);
		chalkNum(st, '600', 1480, 560, 200, T, at('600'));
	}},
	// 10 · кулак чемпиона: карандаш хрустит пополам (кадр-удар), половинки летят
	{a: A10, f: ({st, t, d, T}) => {
		const s = T - SNAP; const f = Math.floor(s * 40 + 1e-3); const card = s >= 0 && f < 3;
		st.lightShot('sunset_rim_closeup', {focus: F(2.5, 1.3, 0)}); st.gobo({on: false});
		const L = useStudio(st, T); studioState(st, T, live(T));
		const c = champ(st, L, T, s >= 0 ? 'snap' : 'grip', {k: Math.max(0, s)});
		const hd = c.handPos('R'); const hp = c.headPos();
		pencilAt(st, hd.clone().add(V(0, 0.03, 0)), CHAMP_YAW + PI / 2, s);
		const mid = V(lerp(hd.x, hp.x, 0.5), lerp(hd.y, hp.y, 0.5), lerp(hd.z, hp.z, 0.5)); const off = ry(-0.7, 0.05, 1.05, CHAMP_YAW);
		const pre = clamp((s + 0.15) / 0.15);
		if (card) cam(st, [mid.x + off.x * 0.8, mid.y + 0.1, mid.z + off.z * 0.8], [hd.x, hd.y + 0.05 * f, hd.z], 40 - f * 3, 0.15 - f * 0.1);
		else cam(st, [mid.x + off.x * (1 - 0.06 * pre), mid.y + off.y, mid.z + off.z * (1 - 0.06 * pre)], [mid.x, mid.y, mid.z], 36, 0, s > 0 ? 0.04 * Math.exp(-s * 6) : 0.004 * pre, T);
		keepHead(st, c, 0.07);
		const q = st.ov.P(hd);
		const ph = impactSeq(st, s, {x: q[0], y: q[1], cards: 3, seed: 9, rays: 0.9, burst: false, star: true});
		if (ph !== 'card' && s >= 0) { st.ov.sparks([q[0], q[1]], s, {n: 16, speed: 1100, color: '#f0c030'}); st.ov.debris(hd, s, {n: 10, speed: 2, up: 2, size: 0.012, color: '#f0c030', life: 0.8}); }
	}},
	// 11 · «Карта 800»: башня почти до плеча, герой не сбавляет
	{a: A11, f: ({st, t, u, T}) => {
		st.lightShot('sunset_front_warm', {focus: F(-3.6, 1, 0.6)});
		const L = useStudio(st, T); studioState(st, T, live(T));
		const c = hero(st, L, T, 'recite');
		cam(st, [1000 + HERO_POD[0] - 2.6, lerp(0.5, 1.3, eIO(u)), HERO_POD[1] + 3.2], [1000 + HERO_POD[0] - 0.9, lerp(0.8, 1.5, eIO(u)), HERO_POD[1]], 40); keepHead(st, c);
		chalkNum(st, '800', 1450, 300, 220, T, at('800'));
	}},
	// 12 · ведущий забыл свой слоган: рот открыт, карточка-подсказка падает, «???»
	{a: A12, f: ({st, t, u, T}) => {
		st.lightShot('sunset_front_warm', {focus: F(0, 1.6, -3.2)});
		const L = useStudio(st, T); studioState(st, T, live(T));
		const k = T - at('forgets', 2); const h = host(st, L, T, k > 0 ? 'forget' : 'mic', {k: Math.max(0, k)});
		const hp = h.headPos();
		cam(st, [hp.x + 0.5, hp.y - 0.05, hp.z + 1.9 * lerp(1, 0.85, u)], [hp.x, hp.y - 0.25, hp.z], 36); keepHead(st, h, 0.08, 0.06); micAt(st, h);
		chalkNum(st, '???', 1450, 330, 200, T, at('catchphrase'));
		const cs = k - 0.3; const lh = h.handPos('L');
		if (cs > -0.3) { const y = cs < 0 ? lh.y : Math.max(0.02, lh.y - 4.9 * cs * cs * 0.6); const q = P2(st, [lh.x + 0.1 * Math.max(0, cs), y, lh.z + 0.15 * Math.max(0, cs)]); const sc = st.ov.scaleAt(lh);
			const x = st.ov.ctx; x.save(); x.translate(q[0], q[1]); x.rotate(Math.max(0, cs) * 5); x.fillStyle = '#fbf3df'; x.strokeStyle = '#17132a'; x.lineWidth = 3; x.fillRect(-sc * 0.08, -sc * 0.05, sc * 0.16, sc * 0.1); x.strokeRect(-sc * 0.08, -sc * 0.05, sc * 0.16, sc * 0.1);
			x.fillStyle = '#c23a3a'; x.font = `700 ${Math.round(sc * 0.03)}px Montserrat`; x.textAlign = 'center'; x.fillText('LOCK IT IN?', 0, sc * 0.01); x.restore(); }
	}},
	// 13 · «Карта 1000»: последняя карта ложится на верх башни, табло 1000 вспыхивает
	{a: A13, f: ({st, t, u, T}) => {
		st.lightShot('sunset_low_back', {focus: F(-2.5, 1.2, 0), shafts: 0.9});
		const L = useStudio(st, T); studioState(st, T, live(T));
		const done = T > at('1000', 2);
		const c = hero(st, L, T, done ? 'stand' : 'recite', {face: done ? {eye: 'dot', mouth: 'small', blink: 0, look: [0, 0]} : undefined});
		const p = L.v(HERO_POD[0], 0, HERO_POD[1]); const off = ry(-0.2, 0, 3.4 * lerp(1, 0.9, u), HERO_YAW);
		cam(st, [p.x + off.x, 1.0, p.z + off.z], [p.x - 0.5, 1.35, p.z], 40); keepHead(st, c);
		chalkNum(st, '1000', 1420, 300, 240, T, at('1000', 2));
		if (done) st.ov.star(P2(st, [1000 + HERO_POD[0], 0.62, HERO_POD[1] + 0.4])[0], P2(st, [1000 + HERO_POD[0], 0.62, HERO_POD[1] + 0.4])[1], 60 * Math.exp(-(T - at('1000', 2)) * 4), {points: 8});
	}},
	// 14 · Банан перестаёт плавать: замер, смотрит, один пузырь поднимается (сыгранная пауза)
	{a: A14, f: ({st, t, u, T}) => {
		st.lightShot('sunset_front_warm', {focus: F(-2.5, 1.2, 0)}); st.gobo({on: false});
		const L = useStudio(st, T); studioState(st, T, {...live(T), fish: {t: T, mode: t < 0.35 ? 'swim' : 'freeze'}});
		hero(st, L, T, 'stand', {face: {eye: 'dot', mouth: 'small', blink: 0}});
		const pod = L.parts.heroPod; pod.updateWorldMatrix(true, false); const bp = V(-0.45, 1.25, -0.05).applyMatrix4(pod.matrixWorld);
		const fw = ry(0, 0, 1, HERO_YAW);
		cam(st, [bp.x + fw.x * 0.48, bp.y + 0.03, bp.z + fw.z * 0.48 - 0.04 * u], [bp.x, bp.y, bp.z], 26);
		const q = P2(st, [bp.x + fw.x * 0.05, bp.y + 0.02, bp.z + fw.z * 0.05]); const bt = t - 0.6;
		if (bt > 0) { const x = st.ov.ctx; x.save(); x.fillStyle = 'rgba(220,240,255,0.5)'; x.strokeStyle = '#17132a'; x.lineWidth = 4; x.beginPath(); x.arc(q[0] + 6 * Math.sin(bt * 5), q[1] - bt * 260, 13, 0, 7); x.fill(); x.stroke(); x.restore(); }
	}},
	// 15 · таймер 00:10 на экране; весь зал замер
	{a: A15, f: ({st, t, u, T}) => {
		st.lightShot('sunset_low_back', {focus: F(0, 2, -4)});
		const L = useStudio(st, T); studioState(st, T, {...live(T), screen: {mode: 'timer', v: 10}});
		hero(st, L, T, 'stand', {face: {eye: 'closed', mouth: 'flat', blink: 0}}); champ(st, L, T, 'jaw', {k: 1}); host(st, L, T, 'desk', {face: {eye: 'wide', mouth: 'o', jaw: 0.3, blink: 0}});
		cam(st, [1000 + 0.3, 1.0, 5.6 - 0.5 * u], [1000, 3.4, -6], 46);
		chalkNum(st, '10 s', 1500, 820, 200, T, at('seconds'));
		void HOST_POS; void CHAMP_POD; void frontRow; void eIO;
	}},
];
export const act2: Shot[] = shots.map(driftWrap({[A14]: 0.2})).map(qaWrap);
