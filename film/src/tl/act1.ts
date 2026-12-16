// АКТ 1 (0–31 с): легенда чемпиона, спящий герой, Банан, пустое кресло RESERVED.
import type {Shot} from './common';
import {pr, PI, ry, P2} from './common';
import {cam, driftWrap} from './drift';
import {qaWrap} from './qa';
import {V, clamp, lerp, eOut, eIO, back} from '../engine/core';
import {at, cut} from '../kit/words';
import {keepHead} from '../kit/frame';
import {useStudio, studioState, HERO_POD, CHAMP_POD, SEAT, CAMRIG, POD_YAW} from '../film/sets/studio';
import {hero, champ, host, cameraman, frontRow, fanProps, guard, behind, HERO_YAW, CHAMP_YAW} from '../film/rig';

const F = (x: number, y: number, z: number) => V(1000 + x, y, z);
const S0 = 0, S1 = cut('seven', 2), S2 = cut('not'), S3 = cut('iq'), S4 = cut('knows'), S5 = cut('forwards'), S6 = cut('studies'), S7 = cut('sleeps'),
	S8 = cut('champion', 1), S9 = cut('and', 2), S10 = cut('asleep'), S11 = cut('host', 1), S12 = cut('on', 2), S13 = cut('his', 1), S14 = cut('long'),
	S15 = cut('front', 2), S16 = cut('empty'), S17 = Math.round((at('paper') - 0.42) * 40) / 40, S18 = cut('reserved');
const chalkNum = (st: any, s: string, x: number, y: number, size: number, T: number, a: number, o: any = {}) =>
	st.ov.chalkText(s, clamp(x, 260, 1660), clamp(y, size * 0.9, 1080 - size * 0.9), size, back(pr(T, a, 0.2)), {rot: -0.05, reveal: 'pop', ...o});
const P1 = cut('poke'), P2t = cut('twice');

const shots: Shot[] = [
	// 0 · кран в тёмной студии: ON AIR вспыхивает, проезд мимо телекамеры к чемпиону в луче
	{a: S0, f: ({st, t, u, T}) => {
		st.lightShot('sunset_low_back', {focus: F(2, 0, 0), expo: 0.85});
		const L = useStudio(st, T);
		studioState(st, T, {onair: t < 0.35 ? 0.15 : 1, beams: 0.6 + 0.6 * eOut(pr(t, 0.3, 1)), screen: {mode: 'logo'}});
		champ(st, L, T, 'smug'); cameraman(st, L, T); hero(st, L, T, 'sleep'); guard(st, L, T);
		cam(st, [lerp(-7.6, -4.2, eIO(u)) + 1000, lerp(5.6, 2.6, eIO(u)), lerp(9.5, 6.4, eIO(u))], [1000 + lerp(0, 2.2, u), lerp(1.4, 1.5, u), lerp(0, 0.2, u)], lerp(44, 36, u));
		st.pipe.post.hazeNear = 4; st.pipe.post.hazeFar = 40;
	}},
	// 1 · полка: 7 кубков, проезд, «7» мелом
	{a: S1, f: ({st, u, T}) => {
		st.lightShot('sunset_rim_closeup', {focus: F(5.6, 1, -2.6)});
		const L = useStudio(st, T); studioState(st, T, {});
		champ(st, L, T, 'polish');
		const a = -0.5, d0 = lerp(-1.9, 1.2, eIO(u)); const cx = 5.6 + Math.cos(a) * d0, cz = -2.6 - Math.sin(a) * d0;
		cam(st, [1000 + cx + 0.9, 1.75, cz + 1.4], [1000 + cx, 1.5, cz], 30);
		st.pipe.post.dof = 6;
		chalkNum(st, '7', 1380, 300, 260, T, at('seven', 2));
		chalkNum(st, 'TITLES', 1380, 520, 110, T, at('titles'));
	}},
	// 2 · подиум: табло «0 LOST», чемпион поправляет манжету
	{a: S2, f: ({st, u, T}) => {
		st.lightShot('sunset_front_warm', {focus: F(2.5, 1, 0)});
		const L = useStudio(st, T); studioState(st, T, {champCount: '0 LOST'});
		const c = champ(st, L, T, 'cuff');
		const p = L.v(CHAMP_POD[0], 0, CHAMP_POD[1]); const off = ry(-0.9, 0, 2.6, CHAMP_YAW);
		cam(st, [p.x + off.x, lerp(1.25, 1.45, u), p.z + off.z], [p.x, 1.35, p.z], 34); keepHead(st, c);
		chalkNum(st, '0', 520, 330, 230, T, at('lost'));
		st.ov.chalk([[400, 470], [640, 200]], eOut(pr(T, at('round', 1), 0.2)), {w: 10, seed: 3});
	}},
	// 3 · снизу: IQ 162 на табло, контровой; бит Б — фанат вскидывает руку «162»
	{a: S3, f: ({st, t, d, u, T}) => {
		const B = t > d - 0.75;
		st.lightShot(B ? 'sunset_front_warm' : 'sunset_low_back', {focus: B ? F(SEAT[0] + 1, 1, SEAT[1]) : F(2.5, 1, 0)});
		const L = useStudio(st, T); studioState(st, T, {champCount: 'IQ 162'});
		const c = champ(st, L, T, 'smug', {turn: [-0.06, 0.15, 0]}); hero(st, L, T, 'sleep');
		if (!B) {
			const p = L.v(CHAMP_POD[0], 0, CHAMP_POD[1]); const off = ry(0.5, 0, 2.2, CHAMP_YAW);
			cam(st, [p.x + off.x, 0.55, p.z + off.z], [p.x - 0.1, 1.75, p.z - 0.3], 46, 0.06); keepHead(st, c);
			chalkNum(st, 'IQ 162', 1420, 360, 220, T, at('162'));
		} else {
			const r = frontRow(st, L, T); const fc = r.c.headPos();
			cam(st, [fc.x - 0.9, 1.3, fc.z - 2.4], [fc.x, 1.25, fc.z], 34); fanProps(st, r);
		}
	}},
	// 4 · словарь листается сам; чемпион даже не смотрит
	{a: S4, f: ({st, t, u, T}) => {
		st.lightShot('sunset_rim_closeup', {focus: F(2.5, 1.1, 0)});
		const L = useStudio(st, T); studioState(st, T, {dict: t * 4.5});
		champ(st, L, T, 'smug', {turn: [0.1, 0.5, 0], face: {look: [0.6, 0], eye: 'half'}});
		const pod = L.parts.champPod; pod.updateWorldMatrix(true, false); const dp = V(0.2, 1.2, -0.12).applyMatrix4(pod.matrixWorld);
		cam(st, [dp.x - 0.75 + 0.2 * u, dp.y + 0.45, dp.z + 0.75], [dp.x, dp.y, dp.z], 30);
		st.pipe.post.dof = 7;
	}},
	// 5 · и назад: страницы летят обратно, меловые стрелки
	{a: S5, f: ({st, t, u, T}) => {
		st.lightShot('sunset_rim_closeup', {focus: F(2.5, 1.1, 0)});
		const L = useStudio(st, T); studioState(st, T, {dict: t < 0.6 ? t * 6 : 3.6 - (t - 0.6) * 9});
		champ(st, L, T, 'smug', {turn: [0.1, 0.5, 0]});
		const pod = L.parts.champPod; pod.updateWorldMatrix(true, false); const dp = V(0.2, 1.2, -0.12).applyMatrix4(pod.matrixWorld);
		cam(st, [dp.x + 0.7, dp.y + 0.55, dp.z + 0.6], [dp.x, dp.y + 0.02, dp.z], 32, 0, 0.004, T);
		const q = P2(st, [dp.x, dp.y + 0.15, dp.z]);
		st.ov.chalk([[q[0] - 300, q[1] - 260], [q[0] - 60, q[1] - 300], [q[0] + 120, q[1] - 220]], eOut(pr(T, at('forwards'), 0.25)), {w: 9, seed: 4});
		st.ov.chalk([[q[0] + 120, q[1] - 220], [q[0] + 70, q[1] - 280]], eOut(pr(T, at('forwards') + 0.22, 0.1)), {w: 9, seed: 5});
		st.ov.chalk([[q[0] + 300, q[1] + 160], [q[0] + 60, q[1] + 210], [q[0] - 140, q[1] + 140]], eOut(pr(T, at('backwards'), 0.25)), {w: 9, seed: 6});
		st.ov.chalk([[q[0] - 140, q[1] + 140], [q[0] - 80, q[1] + 205]], eOut(pr(T, at('backwards') + 0.22, 0.1)), {w: 9, seed: 7});
	}},
	// 6 · часы за кулисами крутятся, профиль чемпиона на переднем плане; «11 h»
	{a: S6, f: ({st, t, u, T}) => {
		st.lightShot('sunset_side_long', {focus: F(6, 2, -6)});
		const L = useStudio(st, T); studioState(st, T, {clock: 9 + t * 5});
		const c = champ(st, L, T, 'tired', {turn: [-0.15, -0.6, 0]});
		const hp = c.headPos();
		cam(st, [hp.x - 0.55, hp.y + 0.1, hp.z + 0.9], [1007.2, 2.9 + 0.2 * u, -7.8], 30);
		st.pipe.post.dof = 4;
		chalkNum(st, '11 h', 1450, 640, 220, T, at('11'));
		chalkNum(st, 'a day', 1450, 840, 110, T, at('day', 1));
	}},
	// 7 · крупно: круги под глазами, тик левого глаза; «4 h»
	{a: S7, f: ({st, t, u, T}) => {
		st.lightShot('sunset_rim_closeup', {focus: F(2.5, 1.6, 0)}); st.gobo({on: false});
		const L = useStudio(st, T); studioState(st, T, {});
		const c = champ(st, L, T, 'tired', {turn: [0.04, 0.12, 0]});
		const hp = c.headPos(); const off = ry(-0.25, 0.02, 1.0 * lerp(1, 0.78, eOut(u, 2)), CHAMP_YAW);
		cam(st, [hp.x + off.x, hp.y + off.y, hp.z + off.z], [hp.x, hp.y - 0.05, hp.z], 32); keepHead(st, c, 0.08);
		chalkNum(st, '4 h', 470, 380, 230, T, at('four'));
		chalkNum(st, 'sleep', 470, 590, 110, T, at('four') + 0.1);
	}},
	// 8 · «Чемпион»: раскинул руки в лучах, снизу, зал встаёт
	{a: S8, f: ({st, t, u, T}) => {
		st.lightShot('sunset_low_back', {focus: F(2.5, 1, 0), shafts: 1});
		const L = useStudio(st, T); studioState(st, T, {beams: 1.6, screen: {mode: 'logo'}});
		const c = champ(st, L, T, 'arms', {k: t});
		const p = L.v(CHAMP_POD[0], 0, CHAMP_POD[1]); const off = ry(0.2, 0, 2.3, CHAMP_YAW);
		cam(st, [p.x + off.x, 0.55, p.z + off.z], [p.x - 0.25, 1.75, p.z - 0.5], 44, 0.04); keepHead(st, c, 0.08);
		st.ov.speed(960, 300, 0.25 + 0.25 * eOut(u), {inner: 0.42});
	}},
	// 9 · переброс: подиум CHALLENGER, герой спит щекой на столе
	{a: S9, in: 'whipL', f: ({st, t, u, T}) => {
		st.lightShot('sunset_side_long', {focus: F(-2.5, 1, 0)});
		const L = useStudio(st, T); studioState(st, T, {heroCount: '0', fish: {t: T, mode: 'swim'}});
		const c = hero(st, L, T, 'sleep'); champ(st, L, T, 'smug'); host(st, L, T, 'desk');
		const p = L.v(HERO_POD[0], 0, HERO_POD[1]); const off = ry(-1.4, 0, 3.2, HERO_YAW);
		cam(st, [p.x + off.x, 1.25, p.z + off.z], [p.x - 0.1, 1.15, p.z - 0.2], lerp(40, 37, u)); void c;
	}},
	// 10 · крупно: спит, пузырь из носа надувается; Банан смотрит
	{a: S10, f: ({st, t, u, T}) => {
		st.lightShot('sunset_front_warm', {focus: F(-2.5, 1.2, 0)}); st.gobo({on: false});
		const L = useStudio(st, T); studioState(st, T, {fish: {t: T, mode: 'turn', k: 0.6}});
		const c = hero(st, L, T, 'sleep');
		const hp = c.headPos(); const off = ry(0.75, 0.15, 1.25, HERO_YAW);
		cam(st, [hp.x + off.x, hp.y + off.y, hp.z + off.z], [hp.x + 0.15, hp.y - 0.05, hp.z], 34);
		const nb = P2(st, [hp.x + 0.12, hp.y - 0.08, hp.z + 0.28]); const r = 18 + 30 * (0.5 + 0.5 * Math.sin(T * 2.4));
		const x = st.ov.ctx; x.save(); x.fillStyle = 'rgba(200,230,255,0.45)'; x.strokeStyle = '#17132a'; x.lineWidth = 4; x.beginPath(); x.arc(nb[0] + r * 0.8, nb[1] + r * 0.3, r, 0, 7); x.fill(); x.stroke();
		x.fillStyle = '#ffffff'; x.beginPath(); x.arc(nb[0] + r * 0.5, nb[1], r * 0.22, 0, 7); x.fill(); x.restore();
		chalkNum(st, 'zZ', 1440, 300, 170, T, at('asleep') + 0.05, {rot: -0.15 + 0.05 * Math.sin(T * 3)});
	}},
	// 11 · ведущий тычет пальцем: раз (пузырь лопается), два — герой подскакивает; аквариум качается
	{a: S11, f: ({st, t, u, T}) => {
		st.lightShot('sunset_side_long', {focus: F(-2.5, 1.2, 0)});
		const L = useStudio(st, T); const w = T - (P2t + 0.08);
		studioState(st, T, {fish: w > 0 ? {t: T, mode: 'startle', k: w} : {t: T, mode: 'swim'}, bowlShake: w > 0 ? Math.exp(-w * 4) : 0});
		const c = w > 0 ? hero(st, L, T, 'wake', {k: w}) : hero(st, L, T, 'sleep');
		host(st, L, T, 'poke', {k: T - S11, t1: at('poke') - S11, t2: at('twice') - S11});
		const p = L.v(HERO_POD[0], 0, HERO_POD[1]); const off = ry(-1.9, 0, 2.6, HERO_YAW);
		cam(st, [p.x + off.x, 1.55, p.z + off.z], [p.x + 0.25, 1.35, p.z - 0.4], 38, 0, w > 0 ? 0.03 * Math.exp(-w * 6) : 0, T);
		keepHead(st, c);
		const hp = c.headPos();
		if (w > 0 && w < 0.5) st.ov.shockMarks(P2(st, [hp.x, hp.y + 0.35, hp.z])[0], P2(st, [hp.x, hp.y + 0.35, hp.z])[1], 120, {n: 4});
		const pk = T - at('poke');
		if (pk > 0 && pk < 0.35) st.ov.star(P2(st, [hp.x + 0.1, hp.y - 0.05, hp.z + 0.3])[0], P2(st, [hp.x + 0.1, hp.y - 0.05, hp.z + 0.3])[1], 40 * (1 - pk / 0.35), {points: 6});
	}},
	// 12 · макро через стекло: Банан плывёт, за ним сонное лицо героя
	{a: S12, f: ({st, t, u, T}) => {
		st.lightShot('sunset_front_warm', {focus: F(-2.5, 1.2, 0)}); st.gobo({on: false});
		const L = useStudio(st, T); studioState(st, T, {fish: {t: T, mode: 'swim'}});
		hero(st, L, T, 'look', {face: {eye: 'half', mouth: 'flat', look: [0.3, 0.35], blink: 0.3}, turn: [0.25, 0.3, 0]});
		const pod = L.parts.heroPod; pod.updateWorldMatrix(true, false); const bp = V(-0.45, 1.26, -0.05).applyMatrix4(pod.matrixWorld);
		const off = ry(0.15, 0.02, 0.62 - 0.1 * u, HERO_YAW);
		cam(st, [bp.x + off.x, bp.y + off.y, bp.z + off.z], [bp.x, bp.y, bp.z], 28);
		st.pipe.post.dof = 8; st.pipe.post.focus = 0.55;
	}},
	// 13 · Банан разворачивается к камере, пузырь; табличка BANANA
	{a: S13, f: ({st, t, u, T}) => {
		st.lightShot('sunset_front_warm', {focus: F(-2.5, 1.2, 0)}); st.gobo({on: false});
		const L = useStudio(st, T); studioState(st, T, {fish: {t: T, mode: 'turn', k: eOut(pr(t, 0.1, 0.5))}});
		hero(st, L, T, 'look', {face: {eye: 'dot', mouth: 'flat', look: [0.3, 0.35]}});
		const pod = L.parts.heroPod; pod.updateWorldMatrix(true, false); const bp = V(-0.45, 1.24, -0.05).applyMatrix4(pod.matrixWorld);
		const fwd = ry(0, 0, 1, HERO_YAW);
		cam(st, [bp.x + fwd.x * 0.5, bp.y + 0.02, bp.z + fwd.z * 0.5], [bp.x, bp.y - 0.01, bp.z], lerp(30, 26, eOut(u)));
		const q = P2(st, [bp.x + fwd.x * 0.06, bp.y + 0.03, bp.z + fwd.z * 0.06]); const bt = t - 1.0;
		if (bt > 0) { const x = st.ov.ctx; const r = 14 + bt * 10; x.save(); x.fillStyle = 'rgba(220,240,255,0.5)'; x.strokeStyle = '#17132a'; x.lineWidth = 4; x.beginPath(); x.arc(q[0] + 10, q[1] - bt * 380, r, 0, 7); x.fill(); x.stroke(); x.restore(); }
	}},
	// 14 · «Долгая история»: герой смущённо пожимает плечами прямо в камеру; ведущий за плечом поднимает бровь
	{a: S14, f: ({st, t, d, u, T}) => {
		st.lightShot('sunset_front_warm', {focus: F(-2.5, 1.4, 0)});
		const L = useStudio(st, T); studioState(st, T, {fish: {t: T, mode: 'swim'}});
		const c = hero(st, L, T, 'shrug', {k: pr(t, 0.05, d - 0.1)});
		host(st, L, T, 'poke', {k: 9, face: {eye: 'half', mouth: 'smirk', browAsym: 0.9, look: [-0.3, 0.1]}});
		const hp = c.headPos(); const off = ry(0.1, -0.15, 2.3 * lerp(1, 0.85, u), HERO_YAW);
		cam(st, [hp.x + off.x, hp.y + off.y, hp.z + off.z], [hp.x, hp.y - 0.35, hp.z], 34); keepHead(st, c);
	}},
	// 15 · проезд вдоль первого ряда: попкорн, телефон, поролоновая рука
	{a: S15, f: ({st, t, u, T}) => {
		st.lightShot('sunset_front_warm', {focus: F(SEAT[0], 1, SEAT[1])});
		const L = useStudio(st, T); studioState(st, T, {});
		const r = frontRow(st, L, T);
		const x0 = SEAT[0] - 2.8, x1 = SEAT[0] - 0.6;
		cam(st, [1000 + lerp(x0, x1, eIO(u)), 1.15, SEAT[1] - 2.0], [1000 + lerp(x0, x1, eIO(u)) + 0.4, 0.95, SEAT[1] + 0.2], 36);
		fanProps(st, r);
	}},
	// 16 · пустое кресло между людьми: наезд
	{a: S16, f: ({st, t, u, T}) => {
		st.lightShot('sunset_front_warm', {focus: F(SEAT[0], 0.6, SEAT[1]), expo: 1.15});
		const L = useStudio(st, T); studioState(st, T, {});
		const r = frontRow(st, L, T); fanProps(st, r);
		const d = lerp(3.4, 2.3, eOut(u, 2));
		cam(st, [1000 + SEAT[0] - 0.2, 1.1, SEAT[1] - d], [1000 + SEAT[0], 0.65, SEAT[1]], 38);
	}},
	// 17 · табличка RESERVED и приколотый билет маршрута 9; меловой кружок вокруг билета
	{a: S17, f: ({st, t, u, T}) => {
		st.lightShot('sunset_rim_closeup', {focus: F(SEAT[0], 0.65, SEAT[1])}); st.gobo({on: false});
		const L = useStudio(st, T); studioState(st, T, {});
		frontRow(st, L, T);
		const sp = V(1000 + SEAT[0] + 0.05, 0.66, SEAT[1] + 0.12);
		cam(st, [sp.x - 0.12 + 0.08 * u, sp.y + 0.24, sp.z - 0.7 + 0.1 * u], [sp.x, sp.y, sp.z], 30);
		st.pipe.post.dof = 7;
		const q = P2(st, [1000 + SEAT[0] + 0.16, 0.66, SEAT[1] + 0.12]);
		st.ov.circle(q[0], q[1], 150, 95, eOut(pr(t, 0.75, 0.35)), {w: 8, seed: 9});
	}},
	// 18 · герой смотрит на кресло со сцены: надежда гаснет
	{a: S18, f: ({st, t, d, u, T}) => {
		st.lightShot('sunset_rim_closeup', {focus: F(-2.5, 1.6, 0)}); st.gobo({on: false});
		const L = useStudio(st, T); studioState(st, T, {fish: {t: T, mode: 'swim'}});
		const k = eIO(pr(t, 0.2, 0.6));
		const c = hero(st, L, T, 'look', {turn: [0.08, 0.35, 0], face: {eye: k > 0.5 ? 'sad' : 'dot', brow: 0.7 * k, mouth: k > 0.5 ? 'frown' : 'small', look: [0.45, 0.25], shimmer: 0.6 * k, wobT: T, blink: t > 0.75 && t < 0.85 ? 1 : 0}});
		const hp = c.headPos(); const off = ry(0.85, 0.0, 1.35 * lerp(1, 0.85, u), HERO_YAW + 0.35);
		cam(st, [hp.x + off.x, hp.y + off.y, hp.z + off.z], [hp.x, hp.y - 0.04, hp.z], 32); keepHead(st, c, 0.08);
		void d; void POD_YAW; void CAMRIG; void behind; void CHAMP_YAW;
	}},
];
export const act1: Shot[] = shots.map(driftWrap({[S12]: 0.3, [S13]: 0.3, [S17]: 0.3, [S18]: 0.4})).map(qaWrap);
