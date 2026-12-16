// АКТ 3 (56–64,4 с): влёт в голову героя → город в голове: карты застывают над улицами, мост, маленький автобус №9. Обрыв.
import type {Shot} from './common';
import {pr, PI, ry, P2} from './common';
import {cam, driftWrap} from './drift';
import {qaWrap} from './qa';
import {V, clamp, lerp, eOut, eIn, eIO, back} from '../engine/core';
import {at, cut} from '../kit/words';
import {useStudio, studioState} from '../film/sets/studio';
import {useMind, mindState, mindRig, CANAL, BUS_Z} from '../film/sets/mind';
import {hero, champ, HERO_YAW} from '../film/rig';

const M = (x: number, y: number, z: number) => V(1400 + x, y, z);
const B0 = cut('inside'), B1 = cut('cards', 2), B2 = cut('city'), B3 = cut('bridges'), B4 = cut('tiny'), B5 = cut('nine');
const FREEZE = at('freeze');
/** автобус едет по улице: x(T) — к мосту и через него */
const busX = (T: number) => -26 + (T - B1) * 4.2;
const fr = (T: number) => eOut(clamp((T - (FREEZE - 0.5)) / 1.3), 2);

const shots: Shot[] = [
	// 0 · наезд в белую голову героя (глаза закрыты) — до белого, переход «зум»
	{a: B0, f: ({st, t, u, T}) => {
		st.lightShot('sunset_front_warm', {focus: V(997.5, 1.6, 0)}); st.gobo({on: false});
		const L = useStudio(st, T); studioState(st, T, {heroCount: '1000', hot: 1, tower: 1, screen: {mode: 'timer', v: 10}, fish: {t: T, mode: 'freeze'}});
		const c = hero(st, L, T, 'stand', {face: {eye: 'closed', mouth: 'smile', blink: 0, browY: 0.2}}); champ(st, L, T, 'jaw', {k: 1});
		const hp = c.headPos(); const k = eIn(u, 2.2); const off = ry(0.05, 0.05, lerp(1.6, 0.34, k), HERO_YAW);
		cam(st, [hp.x + off.x, hp.y + off.y, hp.z + off.z], [hp.x, hp.y + 0.02, hp.z], lerp(32, 24, k));
		if (u > 0.86) st.pipe.post.flash = Math.max(st.pipe.post.flash ?? 0, (u - 0.86) * 6);
		st.pipe.post.radial = 0.08 * k;
	}},
	// 1 · город в голове: карты вихрем — и застывают в воздухе; камера снизу с улицы
	{a: B1, in: 'zoom', f: ({st, t, u, T}) => {
		st.lightShot('overcast_break', {focus: M(0, 4, 0), expo: 1.05, haze: 0.35});
		const L = useMind(st, T); mindState(T, {freeze: fr(T), busX: busX(T)});
		cam(st, [1400 - 6 + 2 * u, 1.4, 3.2], [1400 + 2, lerp(5.5, 4.6, eIO(u)), -0.5], 52);
		st.pipe.post.hazeNear = 10; st.pipe.post.hazeFar = 140;
		if (T < FREEZE + 0.6) st.ov.wind(PI * 0.1, t, clamp(1 - fr(T)), {n: 10});
	}},
	// 2 · «над городом»: кран вверх над улицей, ряды карт до горизонта
	{a: B2, f: ({st, t, u, T}) => {
		st.lightShot('overcast_break', {focus: M(5, 4, 0), expo: 1.05});
		const L = useMind(st, T); mindState(T, {freeze: fr(T), busX: busX(T)});
		cam(st, [1400 - 24 + 6 * u, lerp(5, 11, eIO(u)), 0.6], [1400 + 8, lerp(4.5, 3, u), -0.4], 48);
		st.pipe.post.hazeNear = 12; st.pipe.post.hazeFar = 180;
	}},
	// 3 · «улицы, мосты»: мост над каналом, под картами вода; автобус въезжает в кадр
	{a: B3, f: ({st, t, u, T}) => {
		st.lightShot('overcast_break', {focus: M(13, 2, 0), expo: 1.05, gobo: 'leaves'});
		const L = useMind(st, T); mindState(T, {freeze: 1, busX: busX(T)});
		cam(st, [1400 + 13 + lerp(-1, 1, u), 2.2, 12], [1400 + 9, 2.6, 0], 44);
		st.pipe.post.hazeNear = 10; st.pipe.post.hazeFar = 160;
	}},
	// 4 · маленький автобус едет под гигантскими картами; камера низко, ведёт его
	{a: B4, f: ({st, t, u, T}) => {
		st.lightShot('overcast_break', {focus: M(busX(T), 1, BUS_Z), expo: 1.05});
		const L = useMind(st, T); const bx = busX(T); mindState(T, {freeze: 1, busX: bx});
		cam(st, [1400 + bx + 6.5, 0.9, BUS_Z + 4.4], [1400 + bx + 1.0, 2.2, BUS_Z - 0.5], 46);
	}},
	// 5 · крупно: табличка «9» на лбу автобуса; мел обводит цифру. Обрыв.
	{a: B5, f: ({st, t, u, T}) => {
		st.lightShot('break_close', {focus: M(busX(T) + 2, 2, BUS_Z), expo: 1.05});
		const L = useMind(st, T); const bx = busX(T); mindState(T, {freeze: 1, busX: bx});
		const R = (L as any); void R;
		const nine = mindRig()!.bus.userData.nine as any; mindRig()!.bus.updateWorldMatrix(true, true); const front = nine.getWorldPosition(V(0, 0, 0));
		cam(st, [front.x + lerp(6.2, 5.0, eOut(u)), front.y - 0.9, front.z + 1.8], [front.x - 1.6, front.y - 0.7, front.z], 38);
		st.pipe.post.dof = 5;
		const q = P2(st, [front.x, front.y, front.z]);
		st.ov.circle(clamp(q[0], 300, 1600), clamp(q[1], 250, 800), 170, 130, eOut(pr(T, at('nine') + 0.05, 0.3)), {w: 9, seed: 4});
		void back; void CANAL;
	}},
];
export const act3: Shot[] = shots.map(driftWrap({[B0]: 0.2})).map(qaWrap);
