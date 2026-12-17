// Акт 4 (42.1–44.6): западная сторона — дом без стены, семья завтракает как ни в чём не бывало.
import type {Shot} from './common';
import {put, pr, PI, P2} from './common';
import {cam, driftWrap} from './drift';
import {qaWrap} from './qa';
import {V, eOut, lerp} from '../engine/core';
import {useStreet, streetParts, EDGE_X} from '../film/sets/street';
import {ct} from './act2';

const blink = (T: number, s = 0, per = 2.7) => { const p = (((T + s * 0.71) % per) + per) % per; return p < 0.13 ? Math.sin((p / 0.13) * PI) : 0; };
const KX = EDGE_X + 7;
const shots: Shot[] = [
	{a: ct(42.16), in: 'whipR', f: ({st, t, u, T}) => {
		st.lightShot('break_close', {focus: V(9000 + KX, 1, -60), az: -100});
		const L = useStreet(st, T); streetParts(L).convoy.forEach((c) => (c.t.g.visible = false));
		const sit = (id: string, dz: number, yaw: number, face: any, pre?: any) => put(st, id, L.w(KX - 0.6, 0.5, -60 + dz), {clip: 'Sitting_Idle_Loop', ct: T * 0.6, yaw, face, pre});
		sit('town', -1.35, 0, {mouth: 'smile', eye: 'half', blink: blink(T, 1), talk: 0.3 * Math.max(0, Math.sin(T * 7))}, (c: any) => { c.arm('R', V(0.1, -0.2, 1).normalize(), V(0.2, 0.6, 0.6).normalize()); c.hand('R', 'grip'); });
		sit('townf', 1.35, PI, {mouth: 'grin', eye: 'happy', blink: blink(T, 2)});
		// сын стоит у стола и машет в пустоту, где была стена
		put(st, 'town2', L.w(KX - 2.2, 0.5, -61.6), {clip: 'Idle_Loop', ct: T, yaw: -PI / 2 + 0.3, face: {mouth: 'grin', eye: 'happy', blink: blink(T, 3)},
			pre: (c) => { c.arm('R', V(-0.2, 1, 0.1).normalize(), V(-0.1, 1, 0.3).normalize()); c.hand('R', 'open'); }});
		cam(st, L.w(lerp(EDGE_X - 4.2, EDGE_X - 2.6, u), 1.2 - u * 0.2, -57.6 + t * 0.2), L.w(KX - 0.6, 1.35, -60.3), 40, 0.02, 0.01, T);
		// салфетку сдувает в пропасть
		const n = pr(t, 0.6, 1.6); if (n > 0 && n < 1) { const q = P2(st, L.w(KX - 1.2 - n * 6, 1.4 + Math.sin(n * 9) * 0.4 - n * 2.2, -60.2 + n * 1.5)); st.ov.text('▭', q[0], q[1], 46, {color: '#fffdf5', stroke: '#17132a', sw: 5, rot: n * 9}); }
		void eOut;
	}},
];
export const act4: Shot[] = shots.map(driftWrap({})).map(qaWrap);
