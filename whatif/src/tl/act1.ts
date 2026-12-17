// Акт 1 (0.0–19.2): финал вперёд — погоня по песчаной косе. Dash на третьем мотоцикле, за героем — Beans.
import * as THREE from 'three';
import type {Shot} from './common';
import {put, pr, ry, PI, P2} from './common';
import {cam, driftWrap} from './drift';
import {qaWrap} from './qa';
import {V, eOut, eIO, eIn, clamp, lerp, back} from '../engine/core';
import {FACES} from '../engine/face';
import type {Stage} from '../engine/stage';
import type {Char} from '../engine/char';
import {cut, at} from '../kit/words';
import {keepHead} from '../kit/frame';
import {useBay, bayParts, heroZ, RUN_V} from '../film/sets/bay';
import {smear} from './smear';

const BX = 3000;                                   // начало локации bay (мир)
const blinkAt = (T: number, s = 0, per = 2.6) => { const p = (((T + s * 0.71) % per) + per) % per; return p < 0.13 ? Math.sin((p / 0.13) * PI) : 0; };
/** отставание Dash от героя, м: подбирается ближе, тянет руку, герой рвёт вперёд */
const FASTER = 11.6;
export function gap(T: number) {
	if (T < 9) return lerp(7.5, 2.2, eIO(T / 9));
	if (T < FASTER) return lerp(2.2, 0.75, eOut((T - 9) / 1.6));
	return 0.75 + 9 * eOut((T - FASTER) / 1.4) + (T - FASTER) * 1.2;
}
export const hz = (T: number) => heroZ(T) + (T > FASTER ? 4 * eOut((T - FASTER) / 1.2) : 0);
const DX = 1.15;                                    // Dash едет чуть правее (x>0 = слева от героя по ходу? +X — левая сторона при yaw 0)

/** герой бежит: спринт, корпус вперёд, сосредоточенное лицо */
export function runner(st: Stage, T: number, face: any = {...FACES.determined, blink: blinkAt(T, 1)}, speedK = 1) {
	const z = hz(T); const ph = T * 2.6 * speedK;
	const c = put(st, 'you', [BX, Math.abs(Math.sin(ph * PI * 2 / 0.667 * 0.5)) * 0.04, z], {clip: 'Sprint_Loop', ct: ph, yaw: 0, face,
		pre: (c) => c.bend(/^spine_0[123]$/, 0.06, 0, 0)});
	c.root.userData.impactLight = true; c.head.userData.impactLight = true;
	return c;
}
/** Dash на мотоцикле: таз на сиденье, руки на руле */
export function rider(st: Stage, L: any, T: number, face: any, o: {reach?: number; point?: number; turn?: number[]; gap?: number; x?: number} = {}) {
	const P = bayParts(L); const m = P.motos[0];
	const z = hz(T) - (o.gap ?? gap(T)); const x = o.x ?? DX;
	m.g.position.set(x, Math.sin(T * 23) * 0.01, z); m.g.rotation.set(0, 0, Math.sin(T * 3.1) * 0.05 - (o.reach ?? 0) * 0.12); m.g.visible = true;
	m.update(T, RUN_V);
	const seat = m.g.localToWorld(m.seat.clone());
	const bars = m.g.localToWorld(m.bars.clone());
	const c = put(st, 'dash', [seat.x, 0, seat.z - 0.05], {clip: 'Driving_Loop', ct: T, yaw: 0, face, turn: o.turn ?? [-0.12, 0],
		pre: (c: Char) => {
			c.bend(/^spine_0[123]$/, 0.05 + (o.reach ?? 0) * 0.08, 0, 0);
			const sh = (s: 'L' | 'R') => c.bones[s === 'L' ? 'upperarm_l' : 'upperarm_r'].getWorldPosition(new THREE.Vector3());
			for (const s of ['L', 'R'] as const) {
				const tgt = bars.clone().add(V(s === 'L' ? 0.34 : -0.34, 0, 0));
				let d = tgt.clone().sub(sh(s));
				if (s === 'L' && (o.reach ?? 0) > 0) d = d.lerp(V(-0.8, 0.15, 0.6).normalize().multiplyScalar(0.62), o.reach!);
				if (s === 'R' && (o.point ?? 0) > 0) d = d.lerp(V(0.2, 0.55, -1).normalize().multiplyScalar(0.62), o.point!);
				const up = d.clone().normalize(); c.arm(s, up.clone().add(V(0, -0.25, 0)).normalize(), up);
				c.hand(s, s === 'L' && (o.reach ?? 0) > 0.5 ? 'open' : s === 'R' && (o.point ?? 0) > 0.5 ? 'point' : 'grip');
			}
			c.leg('L', V(0.25, -0.2, 0.9).normalize(), V(0.1, -1, 0.15).normalize());
			c.leg('R', V(-0.25, -0.2, 0.9).normalize(), V(-0.1, -1, 0.15).normalize());
		}});
	// посадить таз на сиденье
	const pel = c.bones.pelvis.getWorldPosition(new THREE.Vector3());
	c.root.position.y += seat.y + 0.1 - pel.y; c.sync(1);
	return {c, m};
}
/** Beans и малыши позади героя */
export function herd(st: Stage, L: any, T: number, o: {beansZ?: number; headUp?: number; look?: [number, number]; babies?: boolean} = {}) {
	const P = bayParts(L);
	const bz = hz(T) - (o.beansZ ?? 520);
	P.babies.forEach((b) => (b.g.visible = !!o.babies)); P.beans.g.visible = !!o.babies;
	P.beans.g.position.set(0, -2, bz); P.beans.update(T, {gait: 0.55, headUp: o.headUp ?? 0.15, look: o.look ?? [0, 0.3], blink: blinkAt(T, 4, 3.1) * 0.9, stride: 70});
	P.babies.forEach((b, i) => {
		const sx = [-90, 110, -170, 190, 40][i], dz = [80, 120, 200, 260, 330][i];
		b.g.position.set(sx, -6 - i * 1.5, bz - dz); b.update(T + i * 0.37, {gait: 0.7, headUp: 0.2, look: [0, 0.2], blink: blinkAt(T, i, 2.9 + i * 0.3), stride: 50});
	});
}
export const dashFace = (T: number, k = 0) => ({brow: -0.6, eye: 'dot', mouth: k > 0.5 ? 'shout' : 'gritted', talk: k > 0.5 ? 0.6 + 0.4 * Math.sin(T * 20) : 0, sweat: 2 + Math.sin(T * 9), blink: blinkAt(T, 2), lines: 0.6});

const S_11 = cut('11'), S_THIRD = cut('third'), S_FOOT = cut('foot,'), S_PINK = cut('pink'), S_EVERY = cut('every'), S_FAST = Math.round(FASTER * 30) / 30;
const S_KID = cut('Kid,'), S_KNOW = cut('know'), S_REVEAL = Math.round((at('there.') + 0.42) * 30) / 30;

const shots: Shot[] = [
	// 0.0 — общий сверху: коса в огне заката, герой и мотоцикл крошечные, кран вниз вдоль косы
	{a: 0, f: ({st, u, T}) => {
		st.lightShot('sunset_low_back', {focus: V(BX, 0, hz(T) + 30), az: 160, el: 7, expo: 1.05});
		const L = useBay(st, T); runner(st, T); rider(st, L, T, dashFace(T)); herd(st, L, T);
		const z = hz(T);
		cam(st, [BX - 9 + 4 * eIO(u), lerp(11, 4.5, eIO(u)), z + lerp(20, 13, eIO(u))], [BX + 0.4, 0.8, z - 2], lerp(40, 34, u), 0.02, 0, T);
	}},
	// 2.7 — секундомер на руле: 11:02
	{a: S_11, f: ({st, u, T}) => {
		st.lightShot('sunset_rim_closeup', {focus: V(BX, 0, hz(T)), az: 150});
		const L = useBay(st, T); runner(st, T); const {m} = rider(st, L, T, dashFace(T)); herd(st, L, T);
		const w = m.g.localToWorld(V(-0.2, 1.0, 0.42));
		cam(st, [w.x - 0.05 - 0.03 * u, w.y + 0.42 - 0.05 * u, w.z - 0.42 + 0.06 * u], [w.x + 0.1, w.y, w.z + 0.05], 36, -0.08, 0.003, T);
	}},
	// 4.05 — низко: Dash на мотоцикле №3, за ним в воде два утонувших мотоцикла
	{a: S_THIRD, in: 'whipR', f: ({st, u, T}) => {
		st.lightShot('sunset_front_warm', {focus: V(BX, 0, hz(T)), az: -35});
		const L = useBay(st, T); runner(st, T); const {c} = rider(st, L, T, dashFace(T)); herd(st, L, T);
		const p = c.headPos();
		cam(st, [p.x + 3.4 - u * 0.6, 0.45, p.z + 5.2 - u * 0.8], [p.x - 0.2, 0.9, p.z - 3], 44, 0.08, 0.01, T);
		keepHead(st, c, 0.06);
	}},
	// 6.1 — ноги крупно: песок брызжет из-под кроссовок
	{a: S_FOOT, f: ({st, t, u, T}) => {
		st.lightShot('sunset_low_back', {focus: V(BX, 0, hz(T)), az: 165, el: 9});
		const L = useBay(st, T); const c = runner(st, T); rider(st, L, T, dashFace(T)); herd(st, L, T);
		const z = hz(T);
		cam(st, [BX + 1.3, 0.22, z + 1.6 - u * 0.3], [BX + 0.05, 0.35, z - 0.2], 36, 0.12, 0.006, T);
		for (const s of ['L', 'R'] as const) { const f = c.bones[s === 'L' ? 'foot_l' : 'foot_r'].getWorldPosition(new THREE.Vector3()); if (f.y < 0.12) st.ov.dust(V(f.x, 0, f.z), ((t * 3.9) % 1) * 0.6, {radius: 0.5, size: 0.07, life: 0.6, rise: 0.12, seed: s === 'L' ? 3 : 5, color: '#e0c0a0'}); }
		st.ov.streaks(PI / 2, 0.35, {n: 30});
	}},
	// 7.8 — проезд снизу вверх вдоль героя: розовые шорты, белая футболка, лицо
	{a: S_PINK, in: 'whipU', f: ({st, u, T}) => {
		st.lightShot('sunset_front_warm', {focus: V(BX, 0, hz(T)), az: -30, el: 14});
		const L = useBay(st, T); const c = runner(st, T); rider(st, L, T, dashFace(T)); herd(st, L, T);
		const z = hz(T); const y = lerp(0.75, 1.75, eIO(u));
		cam(st, [BX - 1.2, y - 0.15, z + 2.6], [BX, y, z], 34, -0.04, 0, T);
		keepHead(st, c, 0.06);
	}},
	// 9.0 — рука Dash в сантиметрах от футболки
	{a: S_EVERY, f: ({st, u, T}) => {
		st.lightShot('sunset_side_long', {focus: V(BX, 0, hz(T)), az: 70});
		const L = useBay(st, T); const hc = runner(st, T); const reach = eOut(pr(T, S_EVERY + 0.3, 1.2));
		const {c} = rider(st, L, T, dashFace(T), {reach}); herd(st, L, T);
		const a = hc.headPos(), b = c.headPos();
		cam(st, [BX - 5.2 + u * 0.6, 1.3, (a.z + b.z) / 2 + 0.8], [(a.x + b.x) / 2, 1.15, (a.z + b.z) / 2 + 0.2], 38, 0, 0.008, T);
		keepHead(st, hc, 0.06);
	}},
	// 11.6 — рывок: линии скорости, песок фонтаном, рука хватает воздух; «+1 MPH» мелом на песке
	{a: S_FAST, in: 'zoom', f: ({st, t, u, T}) => {
		st.lightShot('sunset_side_long', {focus: V(BX, 0, hz(T)), az: 60});
		const L = useBay(st, T); const hc = runner(st, T, {...FACES.determined, brow: -0.9, blink: 0}, 1.3);
		const {c} = rider(st, L, T, {...dashFace(T), eye: 'wide', mouth: 'o', jaw: 0.5}, {reach: 1 - eOut(pr(t, 0.3, 0.5))}); herd(st, L, T);
		const z = hz(T);
		cam(st, [BX - 6.5, 1.1, z - 3.5 + t * 2], [BX, 1.0, z - 1.5], 42, 0.05, 0.05 * Math.exp(-t * 6), T);
		if (t < 0.066) smear(st, hc, V(0, 0, 40), 1 - 0.4 * (t / 0.066), {dt: 0.05, seed: 7});
		st.ov.speed(1150, 520, 0.5 * Math.exp(-t * 1.5), {inner: 0.3});
		st.ov.dust(V(BX, 0, z - 1.5), t - 0.02, {radius: 2.2, size: 0.3, life: 1.1, rise: 0.25, seed: 9, color: '#e8c8a8'});
		st.ov.debris(V(BX, 0, z - 1.2), t - 0.02, {n: 16, speed: 3, up: 3, size: 0.05, life: 1.0, color: '#d8b898'});
		const g = V(BX + 0.2, 0.02, z - 1.0 - t * 1.0); const q = P2(st, [g.x, g.y, g.z]);
		st.ov.chalkText('+1 MPH', Math.min(1600, Math.max(300, q[0] - 60)), Math.min(880, Math.max(200, q[1] + 40)), 150, back(pr(t, 0.25, 0.22)), {rot: -0.06});
		void u; void c;
	}},
	// 13.3 — Dash кричит крупно и тычет назад
	{a: S_KID, in: 'whipL', f: ({st, t, u, T}) => {
		st.lightShot('sunset_front_warm', {focus: V(BX, 0, hz(T)), az: -40});
		st.gobo({on: false});
		const L = useBay(st, T); runner(st, T); const {c} = rider(st, L, T, dashFace(T, 1), {point: eOut(pr(t, 0.25, 0.3)), turn: [0, -0.65, 0]}); herd(st, L, T);
		const p = c.headPos();
		cam(st, [p.x - 0.6, p.y - 0.18, p.z + lerp(1.6, 1.25, u)], [p.x, p.y - 0.04, p.z], 32, 0.06, 0.006, T);
		keepHead(st, c, 0.07);
	}},
	// 15.25 — лицо героя: спокойная полуулыбка, не оглядывается
	{a: S_KNOW, f: ({st, u, T}) => {
		st.lightShot('sunset_rim_closeup', {focus: V(BX, 0, hz(T)), az: 140});
		st.gobo({on: false});
		const L = useBay(st, T); const hc = runner(st, T, {...FACES.smug, blink: blinkAt(T, 1), look: [0, 0]}, 1); rider(st, L, T, dashFace(T, 0)); herd(st, L, T);
		const p = hc.headPos();
		cam(st, [p.x + 0.35, p.y + 0.02, p.z + lerp(1.75, 1.3, eOut(u, 2))], [p.x, p.y - 0.02, p.z], 32, -0.03, 0, T);
		keepHead(st, hc, 0.06);
	}},
	// 17.95 — раскрытие: камера взлетает за спину — над косой встаёт Beans, за ней малыши
	{a: S_REVEAL, f: ({st, t, T}) => {
		const u = clamp(t / 1.25);
		st.lightShot('sunset_front_warm', {focus: V(BX, 0, hz(T) - 40), az: -20, el: 12});
		const L = useBay(st, T); runner(st, T); rider(st, L, T, dashFace(T));
		const k = eIO(u);
		herd(st, L, T, {beansZ: 172, headUp: -0.35, look: [0, -0.5], babies: true});
		const z = hz(T); const hp = bayParts(L).beans.headPos();
		cam(st, [BX + lerp(1.6, 9, k), lerp(1.2, 13, k), z + lerp(5.5, 34, k)], [lerp(BX, hp.x, k), lerp(1.5, hp.y - 4, k), lerp(z - 4, hp.z, k)], lerp(40, 54, k), 0, 0.03 * Math.exp(-t * 2), T);
	}},
];
void eIn; void ry; void clamp; void keepHead;
export const act1: Shot[] = shots.map(driftWrap({[S_11]: 0.3, [S_KNOW]: 0.4})).map(qaWrap);
export const ACT1_END = S_REVEAL;
