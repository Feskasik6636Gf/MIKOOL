// Акт 8 (178.2–250.4): тренировки. Дни 2–10 на ленте: счёт шагов, матрас у задней стены, лужи гладнеют перед рывком,
// минута на ногах, секундомер Dash; лестница утром. Месяц: дважды в неделю — лента, остальное — парк, Kevin (11 лет, артрит,
// на холмах всё равно быстрее). День 40 — миля, день 60 — две. Внутри ног: сосуды, кислород; сердце.
import * as THREE from 'three';
import type {Shot} from './common';
import {put, pr, PI, P2, stext, ry} from './common';
import {cam, driftWrap} from './drift';
import {qaWrap} from './qa';
import {V, eOut, eIO, clamp, lerp, back, toon} from '../engine/core';
import {FACES} from '../engine/face';
import type {Stage} from '../engine/stage';
import type {Char} from '../engine/char';
import {keepHead} from '../kit/frame';
import {useTunnel, tunParts, belt, TUN, STAIR} from '../film/sets/tunnel';
import {useTown, PARK, parkPt, hillY} from '../film/sets/town';
import {daySign} from './daysign';
import {ct} from './act2';
import {blink, W, propOf, sitFloor, inHand, fwd, rgt, tally} from './beans';
import {kevin, placeDog} from './act7';
import {slump} from './act7b';

const TX = 15000;
const tw = (x: number, y: number, z: number) => [TX + x, y, z];
const RUN = V(0.9, 0, -6);                     // место бега на ленте
function tunnel(st: Stage, T: number, s: number, calm: number, focus = tw(1, 1, -4)) {
	st.lightShot('room_lamp_warm', {focus: V(focus[0], focus[1], focus[2]), az: 0});
	const L = useTunnel(st, T); const P = tunParts(L);
	belt(L, s, calm, T); P.sweat.visible = false; P.shoe.visible = false; P.panel.rotation.x = 0;
	P.lamps.forEach((l) => (l.intensity = (l.userData.i0 ??= l.intensity)));
	P.mattress.position.y = 0;
	st.pipe.post.haze = 0.12; st.pipe.post.hazeNear = 10; st.pipe.post.hazeFar = 140;
	return {L, P};
}
const runner = (st: Stage, T: number, z = RUN.z, face: any = {...FACES.determined, sweat: 1, blink: blink(T, 1)}, clip = 'Jog_Fwd_Loop', k = 1.3) =>
	put(st, 'you2', tw(RUN.x, 0, z), {clip, ct: T * k, yaw: PI, face});
const dashAt = (st: Stage, T: number, p: number[], yaw: number, face: any, o: {clip?: string; pre?: (c: Char) => void; turn?: number[]} = {}) =>
	put(st, 'dash', tw(p[0], 0, p[2]), {clip: o.clip ?? 'Idle_FoldArms_Loop', ct: T, yaw, face, pre: o.pre, turn: o.turn});
function makeWatch() {
	const g = new THREE.Group();
	const b = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.022, 20), toon('#26262e')); b.rotation.x = PI / 2; g.add(b);
	const f = new THREE.Mesh(new THREE.CircleGeometry(0.034, 20), toon('#d8f0c8')); f.position.z = 0.012; g.add(f);
	const k = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.02, 8), toon('#c03a2a')); k.position.y = 0.055; g.add(k);
	g.scale.setScalar(1.4); return g;
}
const watch = (st: Stage) => propOf(st, 'watch8', makeWatch);
/** сердце мелом (точки) */
function heartPts(cx: number, cy: number, r: number): [number, number][] { const p: [number, number][] = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * PI * 2; p.push([cx + r * 16 * Math.pow(Math.sin(a), 3) / 16, cy - r * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]); } return p; }
/** парк: ход по кольцу */
function parkRun(st: Stage, L: any, id: string, a: number, lane: number, T: number, o: {clip?: string; face?: any; k?: number; s?: number} = {}) {
	const p = parkPt(a); const off = V(Math.cos(a), 0, Math.sin(a)).multiplyScalar(lane);
	const yaw = Math.atan2(-Math.sin(a), Math.cos(a));
	return put(st, id, L.w(p.x + off.x, 0, p.z + off.z), {clip: o.clip ?? 'Jog_Fwd_Loop', ct: T * (o.k ?? 1), yaw, s: o.s, face: o.face});
}
const parkLight = (st: Stage, az = 60, focus = V(12000 + PARK.x, 1, PARK.z)) => st.lightShot('overcast_break', {expo: 1.1, focus, az});

const S = {
	d2: ct(178.24), beat: ct(179.08), eleven: ct(181.12), d3: ct(182.48), d4: ct(184.70), d5: ct(188.14), d10: ct(190.60), warn: ct(192.30), smooth: ct(195.40),
	watchW: ct(198.34), minute: ct(199.62), stop: ct(202.44), wipe: ct(204.04), again: ct(206.80), tmr: ct(208.18), smart: ct(209.22), stairs: ct(211.34),
	month: ct(215.44), twice: ct(216.74), outside: ct(218.88), lap: ct(221.20), corner: ct(223.62), walk: ct(225.70), kev: ct(228.34), eleven2: ct(229.08),
	arth: ct(230.38), hills: ct(231.64), d40: ct(234.74), d60: ct(238.22), legs: ct(240.36), vess: ct(241.44), heart: ct(246.80), find: ct(249.06),
};
const shots: Shot[] = [
	// 178.2 — ДЕНЬ 2: табличка на стене тоннеля у подножия лестницы
	{a: S.d2, in: 'flash', f: ({st, t, T}) => {
		tunnel(st, T, 0, 0.3, tw(-3, 1.6, 34));
		const ds = tw(-4.35, 1.9, 34); daySign(st, 'DAY 2', ds, PI / 2, 0.95, {prog: eOut(pr(t, 0.05, 0.3)), straps: false});
		const c = put(st, 'you2', tw(0.2, 0, 37 - t * 1.2), {clip: 'Walk_Loop', ct: T * 0.8, yaw: PI, face: {...FACES.determined, blink: blink(T, 2)}});
		cam(st, tw(-0.6, 1.7, 28.5), [ds[0] + 0.5, 1.7, ds[2] + 0.6], 50, 0, 0, T); void c;
	}},
	// 179.1 — вернулся побить «три шага»: бежишь, счёт шагов мелом
	{a: S.beat, f: ({st, t, T}) => {
		tunnel(st, T, t * 3.2, 0.2);
		const c = runner(st, T); const hp = c.headPos();
		cam(st, [hp.x - 3.0, 1.3, hp.z - 2.2], [hp.x, 1.0, hp.z], 44, 0, 0, T);
		stext(st, 'BEAT: 3', 330, 250, 96 * back(pr(t, 0.1, 0.2)), {color: '#fffdf5', align: 'left'});
		const n = Math.min(9, Math.floor(t * 5.5)); if (n > 0) stext(st, String(n), 1560, 300, 150, {color: '#ffe08a'});
	}},
	// 181.1 — делаешь 11: шлёп на ленту и уезжаешь к стене, «11»
	{a: S.eleven, in: 'whipR', f: ({st, t, T}) => {
		const ride = eOut(clamp((t - 0.25) / 0.6)) * 3;
		tunnel(st, T, 3 + ride, 0);
		const c = put(st, 'you2', tw(RUN.x, 0, RUN.z - ride), {clip: t < 0.25 ? 'Jog_Fwd_Loop' : 'Sitting_Idle_Loop', ct: T, yaw: PI, face: t < 0.25 ? {...FACES.determined} : {mouth: 'o', eye: 'x', sweat: 2, blink: 0}});
		if (t >= 0.25) sitFloor(c, 0.12);
		const p = c.root.position;
		cam(st, [p.x - 3.2, 1.4, p.z + 2.4], [p.x, 0.6, p.z - 0.4], 44, 0, t > 0.25 && t < 0.5 ? 0.025 : 0, T);
		stext(st, '11', 1560, 300, 170 * back(pr(t, 0.3, 0.2)), {color: '#ffe08a'});
	}},
	// 182.5 — ДЕНЬ 3: 26 — табличка висит на перилах, ты бежишь мимо в кадре
	{a: S.d3, f: ({st, t, T}) => {
		tunnel(st, T, t * 3.4, 0.2);
		const c = runner(st, T); const p = c.root.position;
		const ds = tw(-2.75, 1.35, RUN.z + 3); daySign(st, 'DAY 3', ds, Math.atan2(-5.5 + RUN.x - (-2.75), 6.0 - 3), 0.8, {prog: eOut(pr(t, 0.02, 0.25))});
		cam(st, [p.x - 5.5, 1.7, p.z + 6.0], [p.x - 0.8, 1.1, p.z], 46, 0, 0, T);
		stext(st, '26', 1560, 300, 170 * back(pr(t, 0.5, 0.2)), {color: '#ffe08a'});
	}},
	// 184.7 — ДЕНЬ 4: Dash подтаскивает матрас к задней стене
	{a: S.d4, in: 'whipL', f: ({st, t, u, T}) => {
		const {P} = tunnel(st, T, 0, 0.4, tw(0, 1.2, TUN.z0 + 3));
		const mz = TUN.z0 + 0.35; P.mattress.position.z = lerp(mz + 2.4, mz, eIO(clamp(u * 1.3)));
		const d = dashAt(st, T, [0.2, 0, P.mattress.position.z + 1.05], PI, {mouth: 'gritted', eye: 'dot', brow: -0.5, sweat: 1, blink: blink(T, 2)}, {clip: u < 0.77 ? 'Push_Loop' : 'Idle_Loop'});
		const ds = tw(3.2, 1.6, TUN.z0 + 3.5); daySign(st, 'DAY 4', ds, -PI / 2 + 0.6, 0.75, {prog: eOut(pr(t, 0.02, 0.3))});
		cam(st, tw(-2.6, 1.9, TUN.z0 + 8.5), tw(0.4, 1.1, TUN.z0 + 1.5), 48, 0, 0, T); void d;
	}},
	// 188.1 — ДЕНЬ 5: матрас чуть выше; ты влетаешь в него
	{a: S.d5, f: ({st, t, T}) => {
		const {P} = tunnel(st, T, t * 6, 0, tw(0, 1.4, TUN.z0 + 3));
		P.mattress.position.z = TUN.z0 + 0.35; P.mattress.position.y = 0.7;
		const hit = clamp((t - 0.6) / 0.25);
		const z = lerp(TUN.z0 + 7, TUN.z0 + 1.0, clamp(t / 0.85));
		const c = put(st, 'you2', tw(0.1, 0.25 + Math.sin(clamp(t / 0.85) * PI) * 0.5 + hit * 0.4, z), {clip: hit > 0 ? 'Hit_Knockback' : 'Roll', ct: hit > 0 ? hit * 0.4 : t, yaw: hit > 0 ? 0 : PI, face: {...FACES.scared, blink: 0}});
		const ds = tw(-3.6, 1.6, TUN.z0 + 3.5); daySign(st, 'DAY 5', ds, PI / 2 - 0.4, 0.75, {prog: eOut(pr(t, 0.02, 0.3))});
		cam(st, tw(2.6, 1.6, TUN.z0 + 9), tw(-0.2, 1.4, TUN.z0 + 1.2), 46, 0, hit > 0 && hit < 1 ? 0.03 : 0, T);
		if (hit > 0 && t < 1.4) { const q = P2(st, W(c.headPos())); st.ov.impact(q[0], q[1] + 40, clamp(1.4 - t), {star: true, seed: 4}); }
	}},
	// 190.6 — к 10-му дню понимаешь: ДЕНЬ 10, ты стоишь в стойке, глядишь вниз
	{a: S.d10, in: 'flash', f: ({st, t, T}) => {
		tunnel(st, T, 0, 0.1);
		const c = put(st, 'you2', tw(RUN.x, 0, RUN.z), {clip: 'Crouch_Idle_Loop', ct: T * 0.5, yaw: PI, face: {...FACES.determined, look: [0, -0.6], blink: blink(T, 1)}});
		c.root.position.y += 0.18; c.sync(1);
		const ds = tw(-2.9, 1.5, RUN.z + 2); daySign(st, 'DAY 10', ds, PI / 2 - 0.6, 0.8, {prog: eOut(pr(t, 0.02, 0.3))});
		const p = c.root.position;
		cam(st, [p.x - 2.6, 1.9, p.z + 4.4], [p.x - 0.6, 1.0, p.z], 46, 0, 0, T);
	}},
	// 192.3 — пол тебя предупреждает: крупно лужа на резине, рябь
	{a: S.warn, f: ({st, t, u, T}) => {
		const {P} = tunnel(st, T, 0, 0, tw(RUN.x, 0, RUN.z - 1.5));
		const pd = P.puddles.reduce((b, p) => (Math.abs(p.position.z - (RUN.z - 1.5)) < Math.abs(b.position.z - (RUN.z - 1.5)) ? p : b), P.puddles[0]);
		const pw = pd.getWorldPosition(V(0, 0, 0));
		cam(st, [pw.x - 0.9, 0.55 + u * 0.05, pw.z + 1.2], [pw.x, 0, pw.z], 40, 0, 0, T);
		st.ov.chalk([[1380, 360], [1600, 300]], eOut(pr(t, 0.2, 0.3)), {w: 9}); stext(st, '!', 1660, 300, 150 * back(pr(t, 0.4, 0.2)), {color: '#ffe08a'});
	}},
	// 195.4 — лужицы становятся идеально гладкими — и пол уезжает
	{a: S.smooth, f: ({st, t, T}) => {
		const calm = clamp(t / 1.0); const go = Math.max(0, t - 1.6);
		const {P} = tunnel(st, T, go > 0 ? Math.min(2.6, go * 4) : 0, calm, tw(RUN.x, 0, RUN.z - 1.5));
		const pd = P.puddles.reduce((b, p) => (Math.abs(p.position.z - (RUN.z - 1.5)) < Math.abs(b.position.z - (RUN.z - 1.5)) ? p : b), P.puddles[0]);
		const pw = pd.getWorldPosition(V(0, 0, 0));
		const c = runner(st, T, RUN.z, {...FACES.determined, look: [0, -0.7]}, go > 0 ? 'Jog_Fwd_Loop' : 'Idle_Loop');
		cam(st, [pw.x - 1.4, 0.8, pw.z + 2.4], [lerp(pw.x, c.root.position.x, 0.3), 0.4, pw.z - 0.4], 42, 0, 0, T);
		if (calm >= 1 && go === 0) stext(st, 'NOW', 1560, 280, 120 * back(pr(t, 1.1, 0.2)), {color: '#ffe08a'});
	}},
	// 198.3 — ты следишь за водой: глаза вниз, бег
	{a: S.watchW, in: 'zoom', f: ({st, t, T}) => {
		tunnel(st, T, 2.6 + t * 3.5, 0.5);
		const c = runner(st, T, RUN.z, {...FACES.determined, look: [0, -0.8], sweat: 1, blink: 0});
		const hp = c.headPos();
		cam(st, [hp.x - 0.9, hp.y - 0.05, hp.z - 1.6], [hp.x, hp.y - 0.1, hp.z], 36, 0, 0.004, T); keepHead(st, c, 0.1); void t;
	}},
	// 199.6 — минуту спустя ты всё ещё на ногах: мел-часы 1:00
	{a: S.minute, f: ({st, t, T}) => {
		tunnel(st, T, 9 + t * 3.6, 0.3);
		const c = runner(st, T, RUN.z, {...FACES.determined, sweat: 2, blink: blink(T, 1)});
		const p = c.root.position;
		cam(st, [p.x + 3.6, 1.4, p.z - 3.5], [p.x, 1.0, p.z], 44, 0, 0, T);
		const sec = Math.min(60, Math.floor(lerp(52, 61, clamp(t / 1.6))));
		stext(st, `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`, 1540, 280, 140, {color: sec >= 60 ? '#ffe08a' : '#fffdf5'});
	}},
	// 202.4 — Dash выключает секундомер
	{a: S.stop, in: 'whipL', f: ({st, t, T}) => {
		tunnel(st, T, 16 + t * 3.6, 0.3, tw(3.4, 1, -4));
		const k = eOut(pr(t, 0.05, 0.4));
		const d = dashAt(st, T, [3.3, 0, -4], -PI / 2 - 0.3, {mouth: 'flat', eye: 'dot', brow: 0.2, blink: blink(T, 2)}, {clip: 'Idle_Loop', pre: (c) => { const y = c.root.rotation.y; c.arm('R', ry(-0.35, -0.3, 0.9, y).normalize(), ry(0.4, 0.5, 0.75, y).normalize(), k); c.hand('R', 'grip'); }});
		const w = watch(st); inHand(w, d, 'R', 0.02); w.rotation.set(0, d.root.rotation.y + PI, 0);
		const hp = d.headPos();
		cam(st, [hp.x - 1.9, hp.y - 0.1, hp.z - 1.2], [hp.x, hp.y - 0.35, hp.z], 40, 0, 0, T); keepHead(st, d, 0.1);
		if (t > 0.5 && t < 0.8) { const q = P2(st, W(d.handPos('R'))); st.ov.star(q[0] + 30, q[1] - 30, 34, {seed: 2}); }
	}},
	// 204.0 — протирает экран о футболку и смотрит снова
	{a: S.wipe, f: ({st, t, T}) => {
		tunnel(st, T, 22, 0.3, tw(3.4, 1, -4));
		const rub = t > 0.3 && t < 1.3; const k = rub ? 0.5 + 0.5 * Math.sin(t * 18) : eOut(pr(t, 1.3, 0.3));
		const d = dashAt(st, T, [3.3, 0, -4], -PI / 2 - 0.3, t < 1.4 ? {mouth: 'pout', eye: 'half', blink: 0} : {...FACES.shocked, blink: 0}, {clip: 'Idle_Loop', pre: (c) => { const y = c.root.rotation.y;
			if (rub) c.arm('R', ry(-0.1, -0.7, 0.6, y).normalize(), ry(0.6 - 0.4 * k, 0.1, 0.4, y).normalize()); else c.arm('R', ry(-0.35, -0.3, 0.9, y).normalize(), ry(0.4, 0.5, 0.75, y).normalize(), k); c.hand('R', 'grip'); }});
		const w = watch(st); inHand(w, d, 'R', 0.02); w.rotation.set(0, d.root.rotation.y + PI, 0);
		const hp = d.headPos();
		cam(st, [hp.x - 1.3, hp.y - 0.15, hp.z - 0.8], [hp.x, hp.y - 0.3, hp.z], 36, 0, 0, T); keepHead(st, d, 0.1);
		if (t > 1.5) stext(st, '1:02', 1520, 300, 130 * back(pr(t, 1.5, 0.2)), {color: '#ffe08a'});
	}},
	// 206.8 — «Сделай так ещё раз»
	{a: S.again, in: 'zoom', f: ({st, t, T}) => {
		tunnel(st, T, 22, 0.4, tw(3.4, 1, -4));
		const d = dashAt(st, T, [3.3, 0, -4], -PI / 2 - 0.3, {mouth: 'smile', eye: 'dot', brow: 0.4, talk: 0.5 * Math.abs(Math.sin(T * 9)), blink: blink(T, 2)}, {clip: 'Idle_Loop', turn: [0, 0.3, 0]});
		const hp = d.headPos();
		cam(st, [hp.x - 1.6, hp.y, hp.z - 0.2], [hp.x, hp.y - 0.12, hp.z], 34, 0, 0, T); keepHead(st, d, 0.1); void t;
	}},
	// 208.2 — «Завтра.» — ты валяешься на спине
	{a: S.tmr, f: ({st, t, T}) => {
		tunnel(st, T, 22, 0.4, tw(1.5, 0.3, -4.5));
		const c = put(st, 'you2', tw(1.6, 0, -4.6), {clip: 'Death01', ct: 2.3, yaw: -PI / 2, pre: slump, face: {mouth: 'open', eye: 'half', sweat: 3, talk: 0.4 * Math.abs(Math.sin(T * 8)), blink: blink(T, 1)}});
		const hp = c.headPos();
		cam(st, [hp.x + 0.4, hp.y + 1.5, hp.z + 0.3], [hp.x, hp.y, hp.z], 40, 0.2, 0, T);
		const q = P2(st, W(hp)); st.ov.sweat(q[0] + 80, q[1] - 70, 60, t, {seed: 3}); void t;
	}},
	// 209.2 — «Самое умное, что ты сказал за неделю»
	{a: S.smart, in: 'whipR', f: ({st, t, T}) => {
		tunnel(st, T, 22, 0.4, tw(3.4, 1, -4));
		const d = dashAt(st, T, [3.3, 0, -4], -PI / 2 - 0.3, {...FACES.smug, talk: 0.45 * Math.abs(Math.sin(T * 9)), blink: blink(T, 2)}, {clip: 'Idle_FoldArms_Loop', turn: [0, 0.25, 0]});
		const hp = d.headPos();
		cam(st, [hp.x - 1.8, hp.y - 0.1, hp.z - 0.6], [hp.x, hp.y - 0.25, hp.z], 38, 0, 0, T); keepHead(st, d, 0.1); void t;
	}},
	// 211.3 — назавтра спуск по лестнице длится дольше тренировки: боком, по ступеньке, держась за перила
	{a: S.stairs, f: ({st, t, u, T}) => {
		tunnel(st, T, 0, 0.6, tw(0, 5, 48));
		const up = lerp(0.18, 0.26, u); const y = (1 - up) * STAIR.rise; const z = TUN.z1 + (1 - up) * STAIR.run;
		const n = 26; const stepY = Math.floor((y / STAIR.rise) * n) * STAIR.rise / n;
		const c = put(st, 'you2', tw(0.5, stepY, z), {clip: 'Walk_Loop', ct: T * 0.25, yaw: PI - 0.9, face: {...FACES.strain, eye: 'tiny', mouth: 'wavy', blink: 0}, pre: (cc) => { const yy = cc.root.rotation.y; cc.arm('L', ry(0.6, 0.1, 0.4, yy).normalize(), ry(0.7, 0.2, 0.2, yy).normalize()); cc.hand('L', 'grip'); }});
		const hp = c.headPos();
		{ const cz = z - 3.2; cam(st, tw(-0.5, ((cz - TUN.z1) / STAIR.run) * STAIR.rise + 1.6, cz), [hp.x, hp.y - 0.3, hp.z], 50, 0, 0, T); }
		const m = Math.floor(lerp(0, 38, u)); stext(st, `${m} MIN`, 420, 280, 120, {color: '#fffdf5'});
		if (t > 1.5) stext(st, 'WORKOUT: 12 MIN', 420, 410, 70 * back(pr(t, 1.5, 0.2)), {color: '#ffe08a'});
	}},
	// 215.4 — следующий месяц: календарь мелом на стене тоннеля, ты бежишь
	{a: S.month, in: 'flash', f: ({st, t, T}) => {
		tunnel(st, T, 30 + t * 3.8, 0.3);
		const c = runner(st, T, RUN.z, {...FACES.determined, sweat: 1, blink: blink(T, 1)}, 'Jog_Fwd_Loop', 1.4);
		const p = c.root.position;
		cam(st, [p.x - 4.5, 2.2, p.z + 5], [p.x, 1.0, p.z], 46, 0, 0, T);
		for (let i = 0; i < 28; i++) { const x = 330 + (i % 7) * 70, y = 220 + Math.floor(i / 7) * 70; const k = clamp(t * 18 - i); if (k > 0) st.ov.chalk([[x, y], [x + 50, y], [x + 50, y + 50], [x, y + 50], [x, y]], k, {w: 5, seed: i}); }
	}},
	// 216.7 — Dash пускает тебя на ленту два раза в неделю: календарь, кружки на 2 днях из 7
	{a: S.twice, f: ({st, t, T}) => {
		tunnel(st, T, 36 + t * 3.8, 0.3);
		const c = runner(st, T); const p = c.root.position;
		dashAt(st, T, [3.4, 0, -3.5], -PI / 2 - 0.4, {mouth: 'flat', eye: 'dot', blink: blink(T, 2)});
		cam(st, [p.x - 4.5, 2.2, p.z + 5], [p.x + 0.8, 1.0, p.z], 46, 0, 0, T);
		for (let i = 0; i < 28; i++) { const x = 330 + (i % 7) * 70, y = 220 + Math.floor(i / 7) * 70; st.ov.chalk([[x, y], [x + 50, y], [x + 50, y + 50], [x, y + 50], [x, y]], 1, {w: 5, seed: i}); if (i % 7 === 1 || i % 7 === 4) st.ov.circle(x + 25, y + 25, 30, 30, clamp(t * 6 - Math.floor(i / 7)), {w: 6, color: '#ffe08a'}); }
		stext(st, '2× / WEEK', 1550, 300, 100 * back(pr(t, 0.5, 0.2)), {color: '#ffe08a'});
	}},
	// 218.9 — остальное время ты бегаешь снаружи: из тёмной двери на свет, парк
	{a: S.outside, in: 'whipR', f: ({st, t, u, T}) => {
		parkLight(st, 70); const L = useTown(st, T);
		const a = 2.2 + (T - 218.9) * 2.2 / 28;
		const c = parkRun(st, L, 'you2', a, 0.3, T, {face: {mouth: 'open', eye: 'dot', sweat: 1, blink: blink(T, 1)}});
		const hp = c.headPos(); const f = fwd(c.root.rotation.y), r = rgt(c.root.rotation.y);
		cam(st, [hp.x + f.x * 5 + r.x * 2, 1.2, hp.z + f.z * 5 + r.z * 2], [hp.x, 1.1, hp.z], 44, 0, 0, T); void t; void u;
	}},
	// 221.2 — иногда — лёгкий круг по парку: вид сверху на кольцо
	{a: S.lap, f: ({st, t, u, T}) => {
		parkLight(st, 70); const L = useTown(st, T);
		const a = 2.6 + (T - 221.2) * 2.4 / 28;
		parkRun(st, L, 'you2', a, 0.3, T, {face: {mouth: 'smile', eye: 'dot'}});
		const c0 = L.w(PARK.x, 0, PARK.z);
		cam(st, [c0[0] + 10, 46 + u * 4, c0[2] + 34], [c0[0], 0, c0[2] + 2], 50, 0, 0, T);
		const q = P2(st, L.w(parkPt(a).x, 0.5, parkPt(a).z)); st.ov.circle(q[0], q[1], 46, 46, eOut(pr(t, 0.2, 0.4)), {w: 7, color: '#ffe08a'});
	}},
	// 223.6 — иногда — 30 секунд до угла…
	{a: S.corner, in: 'whipL', f: ({st, t, T}) => {
		parkLight(st, 40, V(12000 - 10, 1, -30)); const L = useTown(st, T);
		const z = -10 - t * 5.5; const c = put(st, 'you2', L.w(-3.4, 0, z), {clip: t < 1.5 ? 'Sprint_Loop' : 'Walk_Loop', ct: T * (t < 1.5 ? 1.5 : 0.6), yaw: PI, face: t < 1.5 ? {...FACES.strain, eye: 'dot'} : {mouth: 'open', eye: 'half', sweat: 3, blink: 0}});
		const p = c.root.position;
		cam(st, L.w(-1.2, 1.3, -21), [p.x, 1.1, p.z], 46, 0, 0, T);
		const s = Math.min(30, Math.floor(t * 15)); stext(st, `0:${String(s).padStart(2, '0')}`, 1560, 280, 130, {color: '#fffdf5'});
	}},
	// 225.7 — …и долгая дорога домой с таксой: ты, бабушка и Kevin медленно идут на закат
	{a: S.walk, f: ({st, t, u, T}) => {
		st.lightShot('sunset_low_back', {expo: 1.05, focus: V(12000 - 4, 1, -30), az: 0}); const L = useTown(st, T);
		const z = -24 + t * 0.9;
		put(st, 'you2', L.w(-4.2, 0, z), {clip: 'Walk_Loop', ct: T * 0.55, yaw: 0, face: {mouth: 'wavy', eye: 'half', sweat: 2, blink: blink(T, 1)}});
		put(st, 'granny', L.w(-2.9, 0, z + 0.2), {clip: 'Walk_Loop', ct: T * 0.6, yaw: 0, s: 0.94, face: {mouth: 'smile', eye: 'happy'}});
		placeDog(kevin(st), L.w(-2.4, 0, z + 1.3), 0, T * 1.6, {wag: 0.5});
		cam(st, L.w(-3.3, 1.2, z + 9 + u), L.w(-3.3, 0.9, z), 46, 0, 0, T);
	}},
	// 228.3 — Его зовут Kevin: низко, Kevin смотрит в камеру
	{a: S.kev, in: 'zoom', f: ({st, t, T}) => {
		parkLight(st, 40, V(12000 - 2.4, 0.4, -20)); const L = useTown(st, T);
		const dp = L.w(-2.4, 0, -21); placeDog(kevin(st), dp, 0.3, 0, {sit: 1, wag: 1, look: 0.3});
		cam(st, [dp[0] + 0.6, 0.45, dp[2] + 1.8], [dp[0], 0.35, dp[2]], 36, 0, 0, T);
		stext(st, 'KEVIN', 1500, 280, 130 * back(pr(t, 0.15, 0.2)), {color: '#ffe08a'});
	}},
	// 229.1 — ему 11
	{a: S.eleven2, f: ({st, t, T}) => {
		parkLight(st, 40, V(12000 - 2.4, 0.4, -20)); const L = useTown(st, T);
		const dp = L.w(-2.4, 0, -21); placeDog(kevin(st), dp, 0.3, 0, {sit: 1, wag: 0.3, look: -0.2});
		cam(st, [dp[0] - 0.9, 0.4, dp[2] + 1.5], [dp[0], 0.32, dp[2]], 34, 0, 0, T);
		stext(st, 'KEVIN', 1500, 280, 130, {color: '#ffe08a'}); stext(st, 'AGE 11', 1500, 420, 100 * back(pr(t, 0.1, 0.2)), {color: '#fffdf5'});
	}},
	// 230.4 — у него артрит: идёт, прихрамывая, мел-отметины на суставах
	{a: S.arth, in: 'whipR', f: ({st, t, T}) => {
		parkLight(st, 40, V(12000 - 2.4, 0.4, -20)); const L = useTown(st, T);
		const dp = L.w(-2.4, 0, -21 + t * 0.5); const hob = Math.abs(Math.sin(T * 4)) * 0.03;
		placeDog(kevin(st), [dp[0], hob, dp[2]], 0, T * 1.4 + Math.sin(T * 4) * 0.3, {wag: 0.3});
		cam(st, [dp[0] + 1.9, 0.5, dp[2] + 0.6], [dp[0], 0.25, dp[2]], 38, 0, 0, T);
		const d = kevin(st); d.legs.forEach((l, i) => { const p = l.getWorldPosition(V(0, 0, 0)); p.y = 0.12; const q = P2(st, W(p)); st.ov.circle(q[0], q[1], 26, 26, eOut(pr(t, 0.2 + i * 0.12, 0.25)), {w: 5, color: '#ff8a7a', seed: i}); });
	}},
	// 231.6 — и на холмах он всё равно тебя делает: Kevin бодро наверх, ты пыхтишь сзади
	{a: S.hills, f: ({st, t, u, T}) => {
		st.lightShot('overcast_break', {expo: 1.1, focus: V(12000, 8, 75), az: 60}); const L = useTown(st, T);
		const kz = 62 + t * 2.2; placeDog(kevin(st), L.w(-1.2, hillY(-1.2, kz), kz), 0, T * 2.4, {wag: 0.9});
		kevin(st).g.rotation.x = -0.3;
		const yz = 57 + t * 0.9; put(st, 'you2', L.w(-2.6, hillY(-2.6, yz), yz), {clip: 'Walk_Loop', ct: T * 0.6, yaw: 0, face: {mouth: 'open', eye: 'half', sweat: 3, blink: blink(T, 1)}});
		put(st, 'granny', L.w(-0.4, hillY(-0.4, kz + 0.9), kz + 0.9), {clip: 'Walk_Loop', ct: T * 0.75, yaw: 0, s: 0.94, face: {mouth: 'smile', eye: 'happy'}});
		cam(st, L.w(-5.4, hillY(-5, 52) + 1.4, 52), L.w(-1.6, hillY(-1.6, 64) + 1, 66), 46, 0, 0, T); void u;
	}},
	// 234.7 — ДЕНЬ 40: первая миля без остановки — табличка на фонаре, ты бежишь
	{a: S.d40, in: 'flash', f: ({st, t, T}) => {
		parkLight(st, 70); const L = useTown(st, T);
		const a = 1.4 + (T - 234.7) * 2.8 / 28;
		const c = parkRun(st, L, 'you2', a, 0.3, T, {face: {...FACES.determined, sweat: 1, blink: blink(T, 1)}, k: 1.1});
		const sp = parkPt(1.9); const ds = L.w(sp.x + Math.cos(1.9) * 2.2, 1.9, sp.z + Math.sin(1.9) * 2.2);
		const cp = L.w(sp.x + Math.cos(1.75) * 7, 1.8, sp.z + Math.sin(1.75) * 7 - 2.5);
		daySign(st, 'DAY 40', ds, Math.atan2(cp[0] - ds[0], cp[2] - ds[2]), 0.9, {prog: eOut(pr(t, 0.02, 0.3)), ground: 0});
		cam(st, cp, [lerp(ds[0], c.root.position.x, 0.4), 1.5, lerp(ds[2], c.root.position.z, 0.4)], 46, 0, 0, T);
		stext(st, '1 MILE', 1540, 300, 120 * back(pr(t, 1.2, 0.2)), {color: '#ffe08a'});
	}},
	// 238.2 — ДЕНЬ 60: две
	{a: S.d60, f: ({st, t, T}) => {
		parkLight(st, 70); const L = useTown(st, T);
		const a = 3.6 + (T - 238.2) * 3.0 / 28;
		const c = parkRun(st, L, 'you2', a, 0.3, T, {face: {mouth: 'smile', eye: 'dot', sweat: 1, blink: blink(T, 1)}, k: 1.15});
		const hp = c.headPos(); const f = fwd(c.root.rotation.y), r = rgt(c.root.rotation.y);
		cam(st, [hp.x + f.x * 3.6 - r.x * 2.2, 1.6, hp.z + f.z * 3.6 - r.z * 2.2], [hp.x, 1.25, hp.z], 44, 0, 0, T);
		const ds = [hp.x + f.x * 1.2 - r.x * 1.1, 1.95, hp.z + f.z * 1.2 - r.z * 1.1];
		daySign(st, 'DAY 60', ds, Math.atan2(f.x * 3.0 - 0.0, f.z * 3.0), 0.75, {prog: eOut(pr(t, 0.02, 0.3)), ground: 0});
		stext(st, '2 MILES', 1540, 300, 120 * back(pr(t, 0.8, 0.2)), {color: '#ffe08a'});
	}},
	// 240.4–246.5 — внутри ног: крупно бегущая икра, мелом растёт сеть сосудов, по ним бегут точки кислорода
	{a: S.legs, in: 'zoom', f: ({st, t, T}) => {
		parkLight(st, 70); const L = useTown(st, T);
		const a = 4.6 + (T - 240.4) * 3.0 / 28;
		const c = parkRun(st, L, 'you2', a, 0.3, T, {face: {mouth: 'smile', eye: 'dot'}, k: 1.15});
		const kn = c.bones['calf_l'].getWorldPosition(V(0, 0, 0)); const f = fwd(c.root.rotation.y), r = rgt(c.root.rotation.y);
		const cp = [kn.x - r.x * 1.9 + f.x * 0.3, 0.55, kn.z - r.z * 1.9 + f.z * 0.3];
		cam(st, cp, [c.root.position.x, 0.5, c.root.position.z], 40, 0, 0, T);
		const q = P2(st, [c.root.position.x, 0.5, c.root.position.z]);
		st.pipe.post.vig = 0.7; st.ov.chalk([[q[0] - 260, 860], [q[0] - 260, 160]], 0); // no-op keeps API warm
		// ветвящееся дерево сосудов
		const g = clamp((t - 0.4) / 4); const rnd = (i: number) => { const s = Math.sin(i * 91.7) * 4375.5; return s - Math.floor(s); };
		const tree = (x: number, y: number, ang: number, len: number, d: number, id: number) => {
			if (d > 4) return; const k = clamp(g * 5 - d); if (k <= 0) return;
			const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len; st.ov.chalk([[x, y], [x2, y2]], k, {w: 9 - d * 1.6, color: '#ff6a5a', seed: id});
			tree(x2, y2, ang - 0.45 - rnd(id) * 0.3, len * 0.72, d + 1, id * 2 + 1); tree(x2, y2, ang + 0.45 + rnd(id + 7) * 0.3, len * 0.72, d + 1, id * 2 + 2);
		};
		tree(q[0] - 30, 900, -PI / 2 - 0.15, 170, 0, 1); tree(q[0] + 60, 900, -PI / 2 + 0.2, 150, 0, 2);
		const o2 = clamp((t - 2.5) / 0.5); if (o2 > 0) for (let i = 0; i < 14; i++) { const ph = ((t * 0.5 + i / 14) % 1); const x = q[0] - 30 + Math.sin(i * 2.1) * 200 * ph, y = 900 - ph * 520; st.ov.circle(x, y, 9, 9, o2, {w: 6, color: '#bfe6ff', seed: i}); }
		if (t > 2.6) stext(st, 'O₂', 1560, 300, 120 * back(pr(t, 2.6, 0.2)), {color: '#bfe6ff'});
		void T;
	}},
	{a: S.vess, f: ({st, t, T}) => {
		parkLight(st, 70); const L = useTown(st, T);
		const a = 4.6 + (T - 240.4) * 3.0 / 28;
		const c = parkRun(st, L, 'you2', a, 0.3, T, {face: {mouth: 'smile', eye: 'dot'}, k: 1.15});
		const f = fwd(c.root.rotation.y), r = rgt(c.root.rotation.y); const p = c.root.position;
		cam(st, [p.x + r.x * 2.4 + f.x * 1.0, 0.7, p.z + r.z * 2.4 + f.z * 1.0], [p.x, 0.6, p.z], 40, 0, 0, T);
		const q = P2(st, [p.x, 0.55, p.z]); st.pipe.post.vig = 0.7;
		const rnd = (i: number) => { const s = Math.sin(i * 91.7) * 4375.5; return s - Math.floor(s); };
		const tree = (x: number, y: number, ang: number, len: number, d: number, id: number) => {
			if (d > 5) return; const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len; const k = clamp((t + 2) * 1.6 - d);
			if (k <= 0) return; st.ov.chalk([[x, y], [x2, y2]], k, {w: Math.max(2, 9 - d * 1.5), color: '#ff6a5a', seed: id});
			tree(x2, y2, ang - 0.4 - rnd(id) * 0.35, len * 0.74, d + 1, id * 2 + 1); tree(x2, y2, ang + 0.4 + rnd(id + 7) * 0.35, len * 0.74, d + 1, id * 2 + 2);
		};
		tree(q[0] - 20, 940, -PI / 2 - 0.1, 160, 0, 3); tree(q[0] + 70, 940, -PI / 2 + 0.25, 140, 0, 4);
		for (let i = 0; i < 22; i++) { const ph = ((t * 0.6 + i / 22) % 1); const x = q[0] + 20 + Math.sin(i * 2.1) * 240 * ph, y = 940 - ph * 580; st.ov.circle(x, y, 9, 9, 1, {w: 6, color: '#bfe6ff', seed: i}); }
		stext(st, 'O₂', 1560, 300, 120, {color: '#bfe6ff'});
	}},
	// 246.8 — сердце тоже качает лучше: мел-сердце бьётся на груди
	{a: S.heart, in: 'whipU', f: ({st, t, T}) => {
		parkLight(st, 70); const L = useTown(st, T);
		const a = 5.4 + (T - 246.8) * 3.0 / 28;
		const c = parkRun(st, L, 'you2', a, 0.3, T, {face: {...FACES.determined, blink: blink(T, 1)}, k: 1.15});
		const hp = c.headPos(); const f = fwd(c.root.rotation.y), r = rgt(c.root.rotation.y);
		cam(st, [hp.x + f.x * 2.6 - r.x * 0.8, hp.y - 0.3, hp.z + f.z * 2.6 - r.z * 0.8], [hp.x, hp.y - 0.45, hp.z], 40, 0, 0, T); keepHead(st, c, 0.08);
		const ch = c.bones['spine_03'].getWorldPosition(V(0, 0, 0)); const q = P2(st, [ch.x + f.x * 0.15, ch.y, ch.z + f.z * 0.15]);
		const beat = 1 + 0.15 * Math.pow(Math.abs(Math.sin(T * PI * 1.4)), 6);
		st.ov.chalk(heartPts(q[0] - 30, q[1] + 10, 70 * beat), eOut(pr(t, 0.1, 0.5)), {w: 9, color: '#ff6a5a'});
		for (let i = 0; i < 3; i++) { const k = ((t * 1.4 + i / 3) % 1); st.ov.chalk([[q[0] + 60 + k * 300, q[1] - 20 - i * 40], [q[0] + 120 + k * 300, q[1] - 20 - i * 40]], 1 - k, {w: 7, color: '#ff6a5a', seed: i}); }
	}},
	// 249.1 — и ты узнаёшь насколько лучше… — тормозишь у дома: вдали дом опять уезжает
	{a: S.find, f: ({st, t, T}) => {
		parkLight(st, 70); const L = useTown(st, T);
		const c = put(st, 'you2', L.w(-3, 0, -8 + t * 0.6), {clip: t < 0.6 ? 'Jog_Fwd_Loop' : 'Idle_Loop', ct: T, yaw: 0, face: {...FACES.shocked, blink: 0}});
		const hp = c.headPos();
		cam(st, [hp.x + 0.9, hp.y + 0.05, hp.z + 2.2], [hp.x, hp.y - 0.1, hp.z], 38, 0, 0, T); keepHead(st, c, 0.1);
		stext(st, '!', 1560, 300, 150 * back(pr(t, 0.4, 0.2)), {color: '#ffe08a'});
	}},
];
void tally; void FACES; void TUN;
export const act8: Shot[] = shots.map(driftWrap({})).map(qaWrap);
