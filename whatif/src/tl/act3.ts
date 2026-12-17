// Акт 3 (25.4–42.1): Meridian — город на спине зверя. Учёные у хвоста, «другой конец» с чужими вывесками,
// голова и смотровая вышка, глаз и табло AWAKE, чесание о гору.
import * as THREE from 'three';
import type {Shot} from './common';
import {put, pr, PI, P2, stext} from './common';
import {cam, driftWrap} from './drift';
import {qaWrap} from './qa';
import {V, eOut, eIO, clamp, lerp, back} from '../engine/core';
import {FACES} from '../engine/face';
import type {Stage} from '../engine/stage';
import {keepHead} from '../kit/frame';
import {useMeridian, merParts, mamaPose, onMama, mamaZ, MAMA, MTN, TOWER, TOWER_H} from '../film/sets/meridian';
import {useStreet, streetParts} from '../film/sets/street';
import {ct} from './act2';

const blink = (T: number, s = 0, per = 2.7) => { const p = (((T + s * 0.71) % per) + per) % per; return p < 0.13 ? Math.sin((p / 0.13) * PI) : 0; };
const MX = 6000;
const SCR = 40.0;
/** воздух долины: дальняя дымка, а не молоко */
function air(st: Stage, near = 260, far = 2200) { st.pipe.post.haze = 0.28; st.pipe.post.hazeNear = near; st.pipe.post.hazeFar = far; const f = st.scene.fog as THREE.Fog | null; if (f) { f.near = near; f.far = far; } }   // удар о гору (пауза после «scratches itself»)

/** мама + люди на смотровой вышке (ставятся всегда, когда вышка может попасть в кадр) */
function tower(st: Stage, L: any, T: number, o: {sleepy?: number} = {}) {
	const B = V(MX + TOWER.x, TOWER_H + 0.2, TOWER.z);
	const fy = -PI;   // лицом к зверю (в -Z)
	put(st, 'town', [B.x - 3.4, B.y, B.z - 3.6], {clip: 'Idle_Loop', ct: T, yaw: fy + 0.2, face: {eye: 'wide', mouth: 'o', blink: blink(T, 1)}, turn: [-0.35, 0]});
	put(st, 'townf', [B.x - 1.2, B.y, B.z - 3.8], {clip: 'Idle_Talking_Loop', ct: T * 0.8, yaw: fy - 0.25, face: {mouth: 'grin', eye: 'happy', blink: blink(T, 2)},
		pre: (c) => { c.arm('R', V(0.3, 0.9, -0.4).normalize(), V(0.2, 0.9, -0.5).normalize()); c.hand('R', 'open'); }});
	// дозорный на табурете — клюёт носом
	const s = o.sleepy ?? 0;
	put(st, 'town2', [B.x + 2.4, B.y, B.z - 2.6], {clip: 'Idle_Loop', ct: T * 0.5, yaw: fy + 0.6, face: {eye: s > 0.5 ? 'closed' : 'sleepy', mouth: s > 0.5 ? 'o' : 'flat', blink: 0}, turn: [0.5 * s + 0.1 * Math.sin(T * 1.3), 0.2, 0.15 * s]});
	void L;
}
/** горожане на главной улице спины */
function backFolk(st: Stage, L: any, T: number) {
	const P = merParts(L); const az = P.arch.z;
	const at = (x: number, dz: number) => { const p = onMama(L, V(x, P.mama.backY(x, az + dz) + 0.05, az + dz)); return [p.x, p.y, p.z]; };
	put(st, 'town', at(-1.6, 12 - ((T * 1.2) % 6)), {clip: 'Walk_Loop', ct: T, yaw: PI, face: {mouth: 'smile', blink: blink(T)}});
	put(st, 'townf', at(1.4, -4), {clip: 'Idle_Talking_Loop', ct: T, yaw: -PI / 2 - 0.3, face: {mouth: 'grin', eye: 'happy', blink: blink(T, 2)}});
	put(st, 'townf2', at(0.4, -3.4), {clip: 'Idle_Loop', ct: T, yaw: PI / 2 + 0.4, face: {mouth: 'smile', blink: blink(T, 3)}});
	put(st, 'town2', at(2.0, 4 + ((T * 1.4) % 8)), {clip: 'Walk_Loop', ct: T * 1.1, yaw: 0, face: {mouth: 'flat', blink: blink(T, 4)}});
}

const S_LIVE = ct(25.44), S_BACK = ct(27.64), S_SCI = ct(29.82), S_PEOPLE = ct(32.28), S_EATS = ct(35.66), S_SLEEP = ct(37.14), S_EVERY = ct(38.90), S_SCRATCH = ct(40.04);
const shots: Shot[] = [
	// 25.37 — огромный общий: зверь с городом на спине идёт по долине, птицы, дымка
	{a: S_LIVE, in: 'whipU', f: ({st, t, T}) => {
		st.lightShot('overcast_break', {focus: V(MX, 60, mamaZ(T)), az: -60});
		const L = useMeridian(st, T); const m = mamaPose(L, T); void m;
		const z = mamaZ(T);
		cam(st, [MX + 330 - t * 6, 28 + t * 3, z + 540], [MX - 20, 78, z + 60], 42, 0, 0, T); air(st); st.pipe.post.haze = 0.2;
		tower(st, L, T);
	}},
	// 27.57 — на спине: арка MERIDIAN, горожане идут по улице-хребту, дома качаются в такт шагам
	{a: S_BACK, f: ({st, t, T}) => {
		st.lightShot('break_close', {focus: V(MX, 100, mamaZ(T) + 180), az: -50});
		const L = useMeridian(st, T); mamaPose(L, T); backFolk(st, L, T);
		const P = merParts(L); const a = onMama(L, V(0, P.mama.backY(0, P.arch.z), P.arch.z));
		const cz = P.arch.z + 22 - t * 1.6; const c0 = onMama(L, V(0.6, P.mama.backY(0.6, cz) + 2.3 + t * 0.3, cz));
		cam(st, [c0.x, c0.y, c0.z], [a.x, a.y + 5, a.z], 46, 0.02, 0.01, T); air(st, 120, 1600);
	}},
	// 29.75 — учёные у хвоста: настил, подзорная труба, хвост уходит в дымку; табличка TAIL END
	{a: S_SCI, in: 'whipR', f: ({st, t, T}) => {
		st.lightShot('break_close', {focus: V(MX, 100, mamaZ(T) - 160), az: 40});
		const L = useMeridian(st, T); mamaPose(L, T, {still: true});
		const P = merParts(L); const d = onMama(L, P.deck);
		const look = eOut(pr(t, 1.0, 0.4));
		const sc = put(st, 'sci', [d.x - 1.2, d.y, d.z - 1.9], {clip: 'Idle_Loop', ct: T, yaw: PI, face: {...FACES.focused, eye: look > 0.5 ? 'wide' : 'half', brow: 0.6 * look, blink: 0},
			pre: (c) => { c.bend(/^spine_0[123]$/, 0.18, 0, 0); c.arm('R', V(-0.2, -0.1, -1).normalize(), V(0.1, 0.4, -1).normalize()); c.arm('L', V(0.25, -0.1, -1).normalize(), V(-0.1, 0.5, -1).normalize()); c.hand('R', 'grip'); c.hand('L', 'grip'); }});
		const sf = put(st, 'scif', [d.x + 1.4, d.y, d.z - 1.0], {clip: 'Idle_Loop', ct: T, yaw: PI + 0.9, face: {mouth: look > 0.5 ? 'o' : 'flat', eye: 'dot', blink: blink(T, 1), brow: 0.4},
			pre: (c) => { c.arm('L', V(0.5, -0.5, 0.6).normalize(), V(-0.2, 0.3, 1).normalize()); c.hand('L', 'grip'); }, turn: [0, -0.5 * look]});
		cam(st, [d.x + 3.4, d.y + 1.8, d.z + 2.2 - t * 0.3], [d.x - 0.6, d.y + 0.6, d.z - 4.5], 40, 0, 0, T); air(st, 150, 1800);
		keepHead(st, sc, 0.08); void sf;
	}},
	// 32.21 — «другой конец»: улица с чужими вывесками; горожане здороваются на своём языке, учёные растеряны
	{a: S_PEOPLE, in: 'whipL', f: ({st, t, T}) => {
		st.lightShot('break_close', {focus: V(9000, 0, -410), az: -40});
		const L = useStreet(st, T); streetParts(L).convoy.forEach((c) => (c.t.g.visible = false));
		const Z = -405;
		const a = put(st, 'town', L.w(-2.0, 0, Z + 2), {clip: 'Idle_Talking_Loop', ct: T, yaw: PI / 2 - 0.5, face: {mouth: 'grin', eye: 'happy', talk: 0.6 + 0.4 * Math.sin(T * 13), blink: blink(T, 1)},
			pre: (c) => { c.arm('R', V(-0.2, 1, 0.1).normalize(), V(-0.1, 1, 0.2).normalize()); c.hand('R', 'open'); }});
		put(st, 'townf', L.w(-3.2, 0, Z + 0.4), {clip: 'Idle_Talking_Loop', ct: T * 0.9, yaw: PI / 2 - 0.3, face: {mouth: 'smile', eye: 'happy', blink: blink(T, 2)}});
		const s1 = put(st, 'sci', L.w(1.6, 0, Z + 2.6), {clip: 'Idle_Loop', ct: T, yaw: -PI / 2 + 0.55, face: {eye: 'wide', mouth: 'o', brow: 0.8, sweat: 2, blink: 0}, turn: [0, 0.2]});
		put(st, 'scif', L.w(2.6, 0, Z + 0.8), {clip: 'Idle_Loop', ct: T, yaw: -PI / 2 + 0.3, face: {eye: 'dot', mouth: 'frown', brow: 0.6, blink: blink(T, 3)},
			pre: (c) => { const q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -PI / 2 + 0.3); c.arm('R', V(-0.55, -0.2, 0.8).applyQuaternion(q).normalize(), V(-0.3, 0.25, 1).applyQuaternion(q).normalize()); c.hand('R', 'point'); }});
		put(st, 'townf2', L.w(-6, 0, Z - 8 + ((T * 1.3) % 10)), {clip: 'Walk_Loop', ct: T, yaw: 0, face: {mouth: 'smile', blink: blink(T, 4)}});
		put(st, 'town2', L.w(5.2, 0, Z - 12), {clip: 'Idle_Talking_Loop', ct: T * 1.2, yaw: -PI / 2, face: {mouth: 'grin', blink: blink(T, 5)}});
		cam(st, L.w(0.2 - t * 0.2, 1.5, Z + 8.0 - t * 0.4), L.w(0, 1.5, Z - 1), 44, 0, 0, T);
		// пузырь речи на чужом языке
		const hp = a.headPos(); const q = P2(st, [hp.x, hp.y + 0.45, hp.z]);
		const pp = back(pr(t, 0.25, 0.25));
		if (pp > 0) { st.ov.text('ЗДРАВСТВУЙТЕ!', q[0] - 40, q[1] - 30, 72 * pp, {color: '#fffdf5', stroke: '#17132a', sw: 9}); }
		const q2 = P2(st, [s1.headPos().x, s1.headPos().y + 0.5, s1.headPos().z]);
		if (t > 1.2) stext(st, '?!', q2[0] + 20, q2[1] - 20, 110 * back(pr(t, 1.2, 0.2)), {color: '#ffe08a'});
	}},
	// 35.59 — морда анфас; смотровая вышка, люди протягивают бутерброд; мел «?»
	{a: S_EATS, f: ({st, t, T}) => {
		st.lightShot('overcast_break', {focus: V(MX, 70, mamaZ(T) + 300), az: -30});
		const L = useMeridian(st, T); const m = mamaPose(L, T, {headUp: -0.05, look: [0.25, -0.2], blink: blink(T, 3, 3.3)}); tower(st, L, T);
		const h = m.headPos();
		const B = V(MX + TOWER.x, TOWER_H, TOWER.z);
		cam(st, [B.x + 18 - t * 1.2, B.y + 5, B.z + 30 - t * 2], [lerp(B.x, h.x, 0.6), lerp(B.y, h.y, 0.6), lerp(B.z, h.z, 0.6)], 42, 0, 0, T); air(st);
		const q = P2(st, [h.x + 10, h.y - 30, h.z + 30]);
		st.ov.chalkText('?', clamp(q[0], 300, 1600), clamp(q[1], 200, 800), 260, eOut(pr(t, 0.4, 0.4)), {rot: 0.1});
	}},
	// 37.07 — глаз крупно, широко открыт; на перилах табло AWAKE: 4,312 DAYS; дозорный уснул
	{a: S_SLEEP, in: 'zoom', f: ({st, t, T}) => {
		st.lightShot('break_close', {focus: V(MX, 80, mamaZ(T) + 320), az: -40});
		const L = useMeridian(st, T); const m = mamaPose(L, T, {headUp: -0.05, look: [0.2, -0.15]}); tower(st, L, T, {sleepy: eOut(pr(t, 0.6, 0.5))});
		const B = V(MX + TOWER.x - 2.6, TOWER_H + 1.75, TOWER.z - 5.06);
		const e = m.eyePos(1);
		const B2 = V(B.x, B.y, TOWER.z - 4.9); cam(st, [B2.x + 1.2 + t * 0.1, B2.y + 0.6, B2.z + 5.6 - t * 0.3], [lerp(B2.x + 1.6, e.x, 0.45), lerp(B2.y, e.y, 0.45), lerp(B2.z, e.z, 0.45)], 46, 0, 0, T); air(st);
	}},
	// 38.83 — бок зверя приближается к горе: город на западной стороне ещё цел
	{a: S_EVERY, in: 'whipR', f: ({st, t, T}) => {
		st.lightShot('overcast_break', {focus: V(MX + MTN.x, 80, MTN.z), az: -110});
		const L = useMeridian(st, T); const sc = eIO(clamp((T - S_EVERY) / (SCR - S_EVERY)));
		mamaPose(L, T, {scratch: sc});
		const z = mamaZ(T);
		cam(st, [MX + 260 - t * 6, 10 + t * 2, z + 520], [MX - 70, 90, z + 60], 40, 0, 0, T); air(st);
	}},
	// 39.97 — удар: камера на западном краю города — скала скребёт по боку, дома трясутся, стены летят вниз, пыль
	{a: S_SCRATCH, f: ({st, t, T}) => {
		st.lightShot('overcast_break', {focus: V(MX + MTN.x, 80, MTN.z), az: -110});
		const L = useMeridian(st, T); const s = T - SCR;
		const sc = s < 0 ? eIO(clamp((T - S_EVERY) / (SCR - S_EVERY))) : 1 - 0.12 * Math.abs(Math.sin(s * 6)) * Math.exp(-s * 0.8);
		const m = mamaPose(L, T, {scratch: sc, look: [-0.4, 0], blink: s > 0 && s < 0.5 ? 0.7 : 0});
		const z0 = 20; const c0 = onMama(L, V(-24, m.backY(-24, z0 - 40) + 34, z0 - 40));
		const C = onMama(L, V(-70, 72, z0 + 30));
		const sh = s > 0 ? 0.35 * Math.exp(-s * 2) : 0;
		cam(st, [c0.x, c0.y, c0.z], [C.x - 10, C.y + 6, C.z + 20], 50, -0.05, sh, T); air(st, 200, 1800);
		if (s > 0) {
			for (let i = 0; i < 3; i++) {
				const P = onMama(L, V(-72, 60 + i * 12, z0 + 10 + i * 25)); const si = s - i * 0.18;
				st.ov.dust(P, si, {radius: 18, size: 6, life: 1.6, seed: 3 + i, rise: 8, color: '#c8b8a8'});
				st.ov.debris(P, si, {n: 18, speed: 14, up: 8, size: 1.4, life: 1.6, color: '#7a6a6a', groundY: 0});
			}
			st.pipe.post.impact = Math.max(0, 1 - s * 3);
		}
	}},
];
void THREE; void MAMA;
export const act3: Shot[] = shots.map(driftWrap({})).map(qaWrap);
