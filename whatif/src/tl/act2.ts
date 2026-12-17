// Акт 2 (19.2–25.4): «999 дней назад» — пухлый герой проигрывает гонку дому на грузовике.
import * as THREE from 'three';
import type {Shot} from './common';
import {put, pr, PI, P2, bracket} from './common';
import {cam, driftWrap} from './drift';
import {qaWrap} from './qa';
import {V, eOut, eIO, clamp, lerp} from '../engine/core';
import {FACES} from '../engine/face';
import type {Stage} from '../engine/stage';
import {cut} from '../kit/words';
import {keepHead} from '../kit/frame';
import {useStreet, streetParts, roadPath} from '../film/sets/street';

export const ct = (sec: number) => Math.round((sec - 2 / 30) * 30) / 30;
const A0 = 19.2;
/** путь «гоночного» грузовика и героя по улице */
const tS = (T: number) => -154 + lerp(2.5, 7.5, eIO(clamp((T - A0) / 4))) * (T - A0);
const yS = (T: number) => tS(T) - 10 - Math.max(0, T - 21.2) * 3.6;        // герой отстаёт всё больше
const blink = (T: number, s = 0, per = 2.7) => { const p = (((T + s * 0.71) % per) + per) % per; return p < 0.13 ? Math.sin((p / 0.13) * PI) : 0; };

function race(st: Stage, T: number, o: {tired?: number} = {}) {
	const L = useStreet(st, T); const P = streetParts(L);
	P.convoy.forEach((c, i) => (c.t.g.visible = i === 5));
	const c5 = P.convoy[5]; const [x, z, yaw] = roadPath(tS(T)); c5.t.g.position.set(x, 0, z); c5.t.g.rotation.y = yaw; c5.t.update(T, 6);
	const [hx, hz] = roadPath(yS(T)) as number[];
	const tired = o.tired ?? 0;
	const kid = put(st, 'you2', L.w(hx + 1.6, Math.abs(Math.sin(T * 9)) * 0.03, hz), {clip: tired > 0.5 ? 'Walk_Loop' : 'Jog_Fwd_Loop', ct: T * (tired > 0.5 ? 1.1 : 1.6), yaw: 0,
		face: {...FACES.determined, mouth: 'open', talk: 0.35 + 0.35 * Math.sin(T * 14), sweat: 2 + tired * 2, blink: blink(T, 3), brow: -0.4 + tired * 0.8},
		pre: (c) => c.bend(/^spine_0[123]$/, 0.06 + tired * 0.1, 0, 0)});
	// соседи на газонах — живой фон
	put(st, 'town', L.w(-11.5, 0, hz + 10), {clip: 'Idle_Loop', ct: T, yaw: PI / 2 + 0.3, face: {mouth: 'smile', blink: blink(T, 1)}, turn: [0, 0.4]});
	put(st, 'townf', L.w(10.8, 0, hz + 24), {clip: 'Idle_Talking_Loop', ct: T * 0.9, yaw: -PI / 2 - 0.4, face: {mouth: 'grin', eye: 'happy', blink: blink(T, 2)}});
	return {L, P, kid, truck: c5.t, hx, hz, tz: z};
}

const S_RACE = cut('race'), S_FAIR = ct(22.80);
const shots: Shot[] = [
	// 19.2 — асфальт крупно: мел «999 DAYS AGO», камера поднимается — утро, дом на грузовике уезжает, пухлый герой вбегает в кадр
	{a: A0, in: 'flash', f: ({st, t, T}) => {
		st.lightShot('overcast_break', {focus: V(9000, 0, -170), az: -60});
		const {L, hz} = race(st, T);
		const k = eIO(pr(t, 0.35, 1.6));
		const ch = L.v(2.0, 0.02, -222);
		cam(st, L.w(3.8, lerp(0.6, 1.6, k), -229 + t * 1.2), [ch.x + lerp(0, -3.5, k), lerp(0.0, 1.6, k), lerp(ch.z, ch.z + 24, k)], 40, 0.02, 0, T);
		const q = P2(st, [ch.x, ch.y, ch.z]);
		st.ov.chalkText('999 DAYS AGO', clamp(q[0], 500, 1400), clamp(q[1], 300, 900), 150, eOut(pr(t, 0.05, 0.6)), {rot: -0.04});
		void hz;
	}},
	// 21.53 — проводка сбоку: пухлый герой в оранжевом худи пыхтит за домом
	{a: S_RACE, in: 'whipL', f: ({st, t, T}) => {
		st.lightShot('break_close', {focus: V(9000, 0, -160), az: -50});
		const {L, kid, hz} = race(st, T);
		const p = kid.headPos();
		cam(st, [p.x + 2.6 + t * 0.3, p.y - 0.1, p.z + 3.0], [p.x - 0.2, p.y - 0.3, p.z], 40, 0, 0.012, T);
		keepHead(st, kid, 0.08);
		void L;
	}},
	// 22.73 — общий сверху: дом далеко впереди, мерная скоба HEAD START; герой выдохся
	{a: S_FAIR, f: ({st, t, T}) => {
		st.lightShot('overcast_break', {focus: V(9000, 0, -150), az: -70});
		const {L, hz, tz} = race(st, T, {tired: 1});
		cam(st, L.w(2.5 + t * 0.3, 11.5, hz - 12), L.w(-1.5, 0.5, (hz + tz) / 2 - 3), 44, 0, 0, T);
		bracket(st, L.w(-1.0, 0.25, hz + 1.2), L.w(-1.0, 0.25, tz - 7.5), eOut(pr(t, 0.95, 0.7)), 'HEAD START', {dx: 0, dy: -70, size: 84, lp: 0.5});
	}},
];
void THREE;
export const act2: Shot[] = shots.map(driftWrap({})).map(qaWrap);
