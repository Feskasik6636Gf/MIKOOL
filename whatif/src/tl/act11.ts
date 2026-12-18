// Акт 11 (358.3–429.3): день 180 — полгода, 5 км за 24 минуты, энергии хватит на квартал. Один шаг: внизу крутого холма,
// под мышками по сырой курице («ужин, пакеты порвались»), меловая линия — «попади». 40 миль/ч, 90 ярдов на ногах, курицы
// без костей. День 250 — 50, день 300 — 60: секунда взгляда на кроссовки = 88 футов (урок от фургона-пингвина).
// День 365: четыре пары кроссовок, вмятина в пингвине, Kevin обыгран на холме — и сам забирается тебе на руки.
import * as THREE from 'three';
import type {Shot} from './common';
import {put, pr, PI, P2, stext, ry} from './common';
import {cam, driftWrap} from './drift';
import {qaWrap} from './qa';
import {V, eOut, eIO, eIn, clamp, lerp, back, toon} from '../engine/core';
import {FACES} from '../engine/face';
import type {Stage} from '../engine/stage';
import type {Char} from '../engine/char';
import {keepHead} from '../kit/frame';
import {makeChicken} from '../film/props';
import {useTown, townParts, hillY, CHALK_Z, PENGUIN, HILL} from '../film/sets/town';
import {daySign} from './daysign';
import {ct} from './act2';
import {blink, W, propOf, fwd, rgt, runCt} from './beans';
import {kevin, placeDog} from './act7';

const OX = 12000;
const town = (st: Stage, T: number, focus: number[], az = 60, preset: any = 'sunset_side_long') => {
	st.lightShot(preset, {expo: 1.12, focus: V(focus[0], focus[1], focus[2]), az});
	const L = useTown(st, T); const P = townParts(L); P.splash.visible = false; P.chalk.scale.x = 1; P.penguin.body.scale.set(1, 1, 1); P.penguin.body.rotation.z = 0; return {L, P};
};
const hp3 = (z: number, x = 0) => V(OX + x, hillY(x, z), z);
const yawUp = 0;   // вверх по холму = +Z
const chickens = (st: Stage, c: Char, flat = 0) => {
	(['L', 'R'] as const).forEach((s, i) => { const ch = propOf(st, 'chk' + i, makeChicken); const sh = c.bones[s === 'L' ? 'upperarm_l' : 'upperarm_r'].getWorldPosition(V(0, 0, 0));
		const r = rgt(c.root.rotation.y).multiplyScalar(s === 'L' ? 0.2 : -0.2); ch.position.set(sh.x + r.x, sh.y - 0.2, sh.z + r.z); ch.rotation.set(0, c.root.rotation.y, 0); ch.scale.set(1.3 + flat * 0.5, 1.3 * (1 - flat * 0.75), 1.3 + flat * 0.4); });
};
const holdPre = (k = 1) => (c: Char) => { const y = c.root.rotation.y; c.arm('L', ry(0.35, -0.75, 0.2, y).normalize(), ry(-0.3, 0.1, 0.9, y).normalize(), k); c.arm('R', ry(-0.35, -0.75, 0.2, y).normalize(), ry(0.3, 0.1, 0.9, y).normalize(), k); c.hand('L', 'fist'); c.hand('R', 'fist'); };
/** спидометр мелом */
function speedo(st: Stage, mph: number, k: number) { const cx = 1560, cy = 330, R = 120; const pts: [number, number][] = []; for (let i = 0; i <= 24; i++) { const a = PI + (i / 24) * PI; pts.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]); }
	st.ov.chalk(pts, 1, {w: 7}); const a = PI + clamp(mph / 70) * PI * k; st.ov.chalk([[cx, cy], [cx + Math.cos(a) * R * 0.85, cy + Math.sin(a) * R * 0.85]], 1, {w: 9, color: '#ff6a5a'});
	stext(st, `${Math.round(mph * k)} MPH`, cx, cy + 90, 84, {color: '#ffe08a'}); }
/** стоп-кадр бега по прямой улице (x = -3, бег в -Z) */
const streetRun = (st: Stage, T: number, v: number, face: any, z0: number, t: number) => put(st, 'you3', [OX - 3, 0, z0 - v * t], {clip: 'Sprint_Loop', ct: runCt(T, v), yaw: PI, face});
const LAUNCH = 470.0;
const S = {
	d180: ct(358.34), k5: ct(362.12), block: ct(364.62), one: ct(368.42), bottom: ct(371.22), chick: ct(373.76), what: ct(376.46), dinner: ct(377.84),
	draw: ct(379.26), hit: ct(381.56), push: ct(382.60), feel: ct(383.84), forty: ct(388.12), yards: ct(390.42), bone: ct(393.68), d250: ct(395.88),
	d300: ct(398.84), speed: ct(400.42), shoes: ct(402.02), truck: ct(407.08), d365: ct(409.74), dent: ct(413.66), kev: ct(416.04), top: ct(418.80),
	half: ct(420.72), down: ct(423.72), arms: ct(425.12), plan: ct(426.92),
};
const shots: Shot[] = [
	// 358.3 — ДЕНЬ 180: полгода каждый день — утренняя пробежка по городу
	{a: S.d180, in: 'flash', f: ({st, t, T}) => {
		const {L} = town(st, T, [OX - 3, 1, -10], 120, 'sunset_front_warm');
		const c = put(st, 'you3', [OX - 3, 0, -2 - t * 3.6], {clip: 'Jog_Fwd_Loop', ct: runCt(T, 3.6), yaw: PI, face: {mouth: 'smile', eye: 'dot', blink: blink(T, 1)}});
		const ds = L.w(-6.4, 1.9, -12); daySign(st, 'DAY 180', ds, PI / 2 + 0.6, 0.9, {prog: eOut(pr(t, 0.02, 0.3)), ground: 0});
		cam(st, [OX + 1.5, 1.6, -18], [OX - 3.5, 1.4, -8], 44, 0, 0, T); void c;
	}},
	// 362.1 — утренние 5 км за 24 минуты
	{a: S.k5, f: ({st, t, T}) => {
		town(st, T, [OX - 3, 1, -20], 120, 'sunset_front_warm');
		const c = put(st, 'you3', [OX - 3, 0, -14 - t * 3.6], {clip: 'Jog_Fwd_Loop', ct: runCt(T, 3.6), yaw: PI, face: {...FACES.determined, blink: blink(T, 1)}});
		const hp = c.headPos(); cam(st, [hp.x - 2.6, hp.y - 0.2, hp.z - 3.4], [hp.x, hp.y - 0.4, hp.z], 42, 0, 0.003, T); keepHead(st, c, 0.12);
		stext(st, '5 KM', 1500, 260, 110 * back(pr(t, 0.1, 0.2)), {color: '#fffdf5'}); stext(st, '24:00', 1500, 400, 130 * back(pr(t, 0.6, 0.2)), {color: '#ffe08a'});
	}},
	// 364.6 — и энергии в пятках хватит перемахнуть квартал: мел-дуга над крышами
	{a: S.block, in: 'whipR', f: ({st, t, T}) => {
		town(st, T, [OX - 3, 1, -30], 120, 'sunset_front_warm');
		const c = put(st, 'you3', [OX - 3, 0, -26 - t * 3.6], {clip: 'Jog_Fwd_Loop', ct: runCt(T, 3.6), yaw: PI, face: {mouth: 'smile', eye: 'dot'}});
		cam(st, [OX - 14, 17, 4], [OX - 21, 6, -33], 56, 0, 0, T);
		const arc = Array.from({length: 24}, (_, i) => { const u = i / 23; return P2(st, [OX - 3 - u * 40, Math.sin(u * PI) * 16, -28 - u * 10]); });
		st.ov.chalk(arc, eOut(pr(t, 0.3, 1.2)), {w: 8, color: '#ffe08a', dash: [18, 14]} as any); void c;
	}},
	// 368.4 — сегодня ты потратишь ровно один шаг
	{a: S.one, f: ({st, t, T}) => {
		town(st, T, [OX, 2, HILL.z0], 60);
		const c = put(st, 'you3', W(hp3(HILL.z0 - 6, -0.4)), {clip: 'Idle_Loop', ct: T, yaw: yawUp, face: {...FACES.determined, blink: blink(T, 1)}});
		const hp = c.headPos(); cam(st, [hp.x + 1.4, hp.y - 0.1, hp.z - 2.2], [hp.x, hp.y - 0.2, hp.z + 2], 40, 0, 0, T); keepHead(st, c, 0.1);
		stext(st, '1 STEP', 1540, 280, 120 * back(pr(t, 0.4, 0.25)), {color: '#ffe08a'});
	}},
	// 371.2 — Dash ставит тебя у подножия крутого холма
	{a: S.bottom, in: 'whipL', f: ({st, t, u, T}) => {
		town(st, T, [OX, 12, 90], 60);
		put(st, 'you3', W(hp3(HILL.z0 - 6, -0.4)), {clip: 'Idle_Loop', ct: T, yaw: yawUp, face: {mouth: 'flat', eye: 'dot'}});
		put(st, 'dash', W(hp3(HILL.z0 - 6.5, 1.4)), {clip: 'Idle_FoldArms_Loop', ct: T, yaw: -0.4, face: {mouth: 'smile', eye: 'half'}});
		cam(st, [OX - 2.5, 1.5, HILL.z0 - 14 - u], [OX, hillY(0, 110) * 0.6, 100], 46, 0, 0, T); void t;
	}},
	// 373.8 — с сырой курицей под каждой рукой
	{a: S.chick, f: ({st, t, T}) => {
		town(st, T, [OX, 2, HILL.z0], 60);
		const c = put(st, 'you3', W(hp3(HILL.z0 - 6, -0.4)), {clip: 'Idle_Loop', ct: T, yaw: yawUp, face: {mouth: 'wavy', eye: 'dot', blink: blink(T, 1)}, pre: holdPre()}); chickens(st, c);
		const hp = c.headPos(); cam(st, [hp.x + 0.4, hp.y - 0.45, hp.z + 2.3], [hp.x, hp.y - 0.55, hp.z], 42, 0, 0, T); keepHead(st, c, 0.1);
		stext(st, 'RAW', 1560, 300, 100 * back(pr(t, 0.6, 0.2)), {color: '#ff8a7a'});
	}},
	// 376.5 — «А курица зачем?»
	{a: S.what, in: 'zoom', f: ({st, t, T}) => {
		town(st, T, [OX, 2, HILL.z0], 60);
		const c = put(st, 'you3', W(hp3(HILL.z0 - 6, -0.4)), {clip: 'Idle_Loop', ct: T, yaw: yawUp + 0.7, face: {mouth: 'o', eye: 'dot', brow: 0.5, talk: 0.45 * Math.abs(Math.sin(T * 10)), blink: 0}, pre: holdPre()}); chickens(st, c);
		const hp = c.headPos(); const f = fwd(c.root.rotation.y); cam(st, [hp.x + f.x * 1.6, hp.y - 0.05, hp.z + f.z * 1.6], [hp.x, hp.y - 0.12, hp.z], 36, 0, 0, T); keepHead(st, c, 0.1); void t;
	}},
	// 377.8 — «На ужин. Пакеты порвались»
	{a: S.dinner, f: ({st, t, T}) => {
		town(st, T, [OX, 2, HILL.z0], 60);
		const d = put(st, 'dash', W(hp3(HILL.z0 - 6.5, 1.4)), {clip: 'Idle_Talking_Loop', ct: T, yaw: -PI / 2 - 0.3, face: {mouth: 'smile', eye: 'half', talk: 0.45 * Math.abs(Math.sin(T * 9)), blink: blink(T, 2)}});
		const hp = d.headPos(); const f = fwd(d.root.rotation.y); cam(st, [hp.x + f.x * 1.8 + 0.3, hp.y - 0.05, hp.z + f.z * 1.8], [hp.x, hp.y - 0.12, hp.z], 36, 0, 0, T); keepHead(st, d, 0.1); void t;
	}},
	// 379.3 — он проводит мелом черту поперёк дороги
	{a: S.draw, in: 'whipR', f: ({st, t, T}) => {
		const {P} = town(st, T, [OX, hillY(0, CHALK_Z), CHALK_Z], 60);
		const k = clamp(t / 1.6); P.chalk.scale.x = Math.max(0.01, k); P.chalk.position.x = -4 + 4 * k;
		const d = put(st, 'dash', W(hp3(CHALK_Z + 0.6, -4 + 8 * k)), {clip: 'Fixing_Kneeling', ct: 0.5 + T * 0.4, yaw: PI, face: {mouth: 'flat', eye: 'dot', brow: -0.3}});
		const y0 = hillY(0, CHALK_Z); cam(st, [OX + 3, y0 + 1.4, CHALK_Z - 5], [OX - 0.5, y0 + 0.3, CHALK_Z], 44, 0, 0, T); void d;
	}},
	// 381.6 — «Попади»: внизу ты, далеко наверху — белая черта
	{a: S.hit, f: ({st, t, T}) => {
		town(st, T, [OX, 12, 90], 60);
		const c = put(st, 'you3', W(hp3(HILL.z0 - 6, -0.4)), {clip: 'Crouch_Idle_Loop', ct: T * 0.5, yaw: yawUp, face: {...FACES.determined, blink: 0}, pre: holdPre()}); chickens(st, c);
		const hp = c.headPos(); cam(st, [hp.x - 0.6, hp.y + 0.5, hp.z - 2.6], [OX, hillY(0, CHALK_Z), CHALK_Z], 40, 0, 0, T);
		const q = P2(st, [OX, hillY(0, CHALK_Z), CHALK_Z]); st.ov.circle(q[0], q[1], 90, 34, eOut(pr(t, 0.1, 0.4)), {w: 8, color: '#ffe08a'}); stext(st, 'HIT THAT', q[0], q[1] - 110, 90 * back(pr(t, 0.2, 0.2)), {color: '#ffe08a'});
	}},
	// 382.6 — толчок: присел — выстрел, пыль
	{a: S.push, in: 'flash', f: ({st, t, T}) => {
		town(st, T, [OX, 2, HILL.z0], 60);
		const go = clamp((t - 0.25) / 0.6); const z = HILL.z0 - 6 + eIn(go) * 14;
		const c = put(st, 'you3', W(hp3(z, -0.4)), {clip: go > 0 ? 'Sprint_Loop' : 'Crouch_Idle_Loop', ct: T * 1.6, yaw: yawUp, rx: go > 0 ? 0.35 : 0, face: {...FACES.strain, eye: 'dot'}, pre: holdPre()}); chickens(st, c);
		cam(st, [OX + 2.6, 0.7, HILL.z0 - 8], [OX - 0.4, 0.8, HILL.z0 - 5 + go * 4], 48, 0, go > 0 && go < 0.4 ? 0.025 : 0, T);
		if (go > 0) st.ov.dust(V(OX - 0.4, 0.1, HILL.z0 - 6), (t - 0.25) * 1.5, {n: 12, size: 0.35, color: '#d8ccb8', seed: 4});
	}},
	// 383.8 — впервые чувствуешь разницу между «вверх» и «вперёд»: проводка сбоку, мел ↑ зачёркнута, → жирно
	{a: S.feel, f: ({st, t, T}) => {
		town(st, T, [OX, 10, 80], 60);
		const z = HILL.z0 + 4 + t * 17; const p = hp3(z, -0.4);
		const c = put(st, 'you3', W(p), {clip: 'Sprint_Loop', ct: runCt(T, 17), yaw: yawUp, rx: 0.3, face: {...FACES.determined, blink: 0}, pre: holdPre()}); chickens(st, c);
		cam(st, [p.x - 6, p.y + 1.4, p.z + 1.5], [p.x, p.y + 1.0, p.z + 1.5], 44, 0, 0.004, T);
		const q = P2(st, [p.x, p.y + 1.0, p.z]); st.ov.speed(q[0], q[1], 0.6, {n: 18, inner: 260});
		st.ov.chalk([[400, 420], [400, 220]], eOut(pr(t, 0.2, 0.3)), {w: 10}); st.ov.chalk([[360, 260], [400, 215], [440, 260]], eOut(pr(t, 0.4, 0.2)), {w: 10});
		if (t > 1.0) st.ov.chalk([[330, 400], [470, 230]], eOut(pr(t, 1.0, 0.2)), {w: 12, color: '#ff6a5a'});
		if (t > 1.6) { st.ov.chalk([[1340, 300], [1660, 300]], eOut(pr(t, 1.6, 0.3)), {w: 14, color: '#ffe08a'}); st.ov.chalk([[1610, 255], [1665, 300], [1610, 345]], eOut(pr(t, 1.9, 0.2)), {w: 14, color: '#ffe08a'}); }
	}},
	// 388.1 — черту ты пересекаешь на 40 милях в час
	{a: S.forty, in: 'whipR', f: ({st, t, T}) => {
		town(st, T, [OX, hillY(0, CHALK_Z), CHALK_Z], 60);
		const z = CHALK_Z - 18 + t * 18; const p = hp3(z, -0.4);
		const c = put(st, 'you3', W(p), {clip: 'Sprint_Loop', ct: runCt(T, 18), yaw: yawUp, rx: 0.3, face: {...FACES.strain, eye: 'dot'}, pre: holdPre()}); chickens(st, c);
		const y0 = hillY(0, CHALK_Z); cam(st, [OX + 4.5, y0 + 0.6, CHALK_Z + 1], [OX - 0.4, y0 + 0.8, CHALK_Z - 1], 50, 0, Math.abs(z - CHALK_Z) < 2 ? 0.02 : 0, T);
		speedo(st, 40, eOut(clamp(t / 1.0)));
	}},
	// 390.4 — потом 90 ярдов пытаешься устоять на ногах: кувырки, мел-скоба «90 YD»
	{a: S.yards, f: ({st, t, u, T}) => {
		town(st, T, [OX, 28, 140], 60);
		const z = CHALK_Z + 4 + eOut(u) * 80; const p = hp3(z, -0.4 + Math.sin(t * 5) * 0.8);
		const c = put(st, 'you3', W(p), {clip: Math.floor(t * 2.5) % 2 ? 'Hit_Knockback' : 'Sprint_Loop', ct: (t * 2.5) % 1, yaw: yawUp + Math.sin(t * 6) * 0.5, face: {...FACES.scared, blink: 0}, pre: holdPre(0.6)}); chickens(st, c, clamp(t / 2));
		cam(st, [p.x - 14, p.y + 4, p.z - 8], [p.x, p.y + 0.8, p.z + 6], 44, 0, 0, T);
		const a = P2(st, W(hp3(CHALK_Z + 4, -3))), b = P2(st, W(hp3(CHALK_Z + 84, -3))); st.ov.chalk([a, b], eOut(pr(t, 0.2, 1.4)), {w: 8}); stext(st, '90 YD', 1500, 280, 100 * back(pr(t, 0.6, 0.2)), {color: '#fffdf5'});
	}},
	// 393.7 — обе курицы теперь без костей
	{a: S.bone, in: 'zoom', f: ({st, t, T}) => {
		town(st, T, [OX, 30, 145], 60);
		const c = put(st, 'you3', W(hp3(HILL.z1 + 6, -0.4)), {clip: 'Idle_Loop', ct: T, yaw: PI, face: {mouth: 'wavy', eye: 'x', sweat: 3, blink: 0}, pre: holdPre()}); chickens(st, c, 1);
		const hp = c.headPos(); cam(st, [hp.x + 0.4, hp.y - 0.5, hp.z - 2.2], [hp.x, hp.y - 0.6, hp.z], 42, 0, 0, T); keepHead(st, c, 0.1);
		stext(st, 'BONELESS', 1500, 290, 110 * back(pr(t, 0.4, 0.25)), {color: '#ffe08a'});
	}},
	// 395.9 — ДЕНЬ 250: 50 миль/ч — табличка, ты проносишься размазанным пятном
	{a: S.d250, in: 'flash', f: ({st, t, T}) => {
		const {L} = town(st, T, [OX - 3, 1, -30], 120, 'sunset_front_warm');
		const c = streetRun(st, T, 22, {...FACES.determined, blink: 0}, 4, t);
		const ds = L.w(-6.2, 1.9, -24); daySign(st, 'DAY 250', ds, PI / 2 + 0.7, 0.9, {prog: eOut(pr(t, 0.02, 0.3)), ground: 0});
		cam(st, [OX + 1.6, 1.6, -36], [OX - 4.5, 1.5, -24], 46, 0, 0, T);
		const q = P2(st, W(c.headPos())); st.ov.speed(q[0], q[1] + 100, 0.7, {n: 20, inner: 160}); speedo(st, 50, eOut(clamp(t / 0.8)));
	}},
	// 398.8 — ДЕНЬ 300: 60
	{a: S.d300, f: ({st, t, T}) => {
		const {L} = town(st, T, [OX - 3, 1, -30], 120, 'sunset_front_warm');
		const c = streetRun(st, T, 27, {...FACES.determined, blink: 0}, 10, t);
		const ds = L.w(-6.2, 1.9, -22); daySign(st, 'DAY 300', ds, PI / 2 + 0.7, 0.9, {prog: eOut(pr(t, 0.02, 0.3)), ground: 0});
		cam(st, [OX + 1.2, 1.2, -34], [OX - 4.5, 1.4, -18], 46, 0, 0, T);
		const q = P2(st, W(c.headPos())); st.ov.speed(q[0], q[1] + 100, 0.85, {n: 24, inner: 150}); speedo(st, 60, eOut(clamp(t / 0.8)));
	}},
	// 400.4–406.5 — на такой скорости каждая секунда взгляда на кроссовки стоит 88 футов дороги
	{a: S.speed, in: 'whipD', f: ({st, t, T}) => {
		town(st, T, [OX - 3, 1, -20], 120, 'sunset_front_warm');
		const c = put(st, 'you3', [OX - 3, 0, 10 - t * 27], {clip: 'Sprint_Loop', ct: runCt(T, 27), yaw: PI, face: {mouth: 'o', eye: 'dot', look: [0, -0.9], blink: 0}, turn: [0.5, 0, 0]});
		const hp = c.headPos(); cam(st, [hp.x - 0.4, hp.y + 0.15, hp.z - 1.6], [hp.x, hp.y - 0.4, hp.z], 40, 0, 0.004, T); keepHead(st, c, 0.12);
	}},
	{a: S.shoes, f: ({st, t, T}) => {
		town(st, T, [OX - 3, 1, -40], 120, 'sunset_front_warm');
		const z = 2 - t * 27; const c = put(st, 'you3', [OX - 3, 0, z], {clip: 'Sprint_Loop', ct: runCt(T, 27), yaw: PI, face: {mouth: 'o', eye: 'dot', look: [0, -0.9]}, turn: [0.5, 0, 0]});
		cam(st, [OX + 9, 5, -30], [OX - 3, 0.5, -44], 50, 0, 0, T);
		const a = P2(st, [OX - 3.5, 0.05, -30]), b = P2(st, [OX - 3.5, 0.05, -30 - 26.8]); st.ov.chalk([a, b], eOut(pr(t, 0.2, 1.0)), {w: 10, color: '#ffe08a'});
		st.ov.chalk([[a[0] - 20, a[1] - 20], [a[0] + 20, a[1] + 20]], eOut(pr(t, 0.2, 0.2)), {w: 10, color: '#ffe08a'}); st.ov.chalk([[b[0] - 20, b[1] - 20], [b[0] + 20, b[1] + 20]], eOut(pr(t, 1.1, 0.2)), {w: 10, color: '#ffe08a'});
		stext(st, '1 SEC = 88 FT', 1400, 280, 100 * back(pr(t, 0.9, 0.25)), {color: '#ffe08a'}); void c;
	}},
	// 407.1 — это ты узнаёшь от припаркованного фургона с мороженым: в бок пингвину
	{a: S.truck, in: 'whipR', f: ({st, t, T}) => {
		const {P} = town(st, T, [OX + PENGUIN.x, 1.5, PENGUIN.z], 100, 'sunset_front_warm');
		const hit = 0.7; const k = clamp(t / hit); const z = lerp(PENGUIN.z + 22, PENGUIN.z + 1.8, k);
		const c = put(st, 'you3', [OX + PENGUIN.x - 0.4, 0, z], {clip: k < 1 ? 'Sprint_Loop' : 'Death01', ct: k < 1 ? runCt(T, 27) : 2.3, yaw: k < 1 ? PI : 0, face: k < 1 ? {mouth: 'o', eye: 'dot', look: [0, -0.9]} : {mouth: 'o', eye: 'x', blink: 0}, turn: k < 1 ? [0.5, 0, 0] : undefined});
		if (t > hit) { P.penguin.body.scale.set(1, 1, 0.92); P.penguin.body.rotation.z = 0.04; }
		cam(st, [OX + PENGUIN.x + 7, 1.8, PENGUIN.z + 8], [OX + PENGUIN.x - 0.4, 1.2, PENGUIN.z + 1.5], 46, 0, t > hit && t < hit + 0.3 ? 0.035 : 0, T);
		if (t > hit && t < hit + 0.9) { const q = P2(st, [OX + PENGUIN.x - 0.4, 1.2, PENGUIN.z + 1.6]); st.ov.impact(q[0], q[1], clamp(hit + 0.9 - t), {star: true, seed: 8}); }
		if (t > hit + 0.3) stext(st, 'CLANG', 1500, 280, 120 * back(pr(t, hit + 0.3, 0.2)), {color: '#ffe08a'}); void c;
	}},
	// 409.7 — ДЕНЬ 365: четыре пары протёртых кроссовок на крыльце
	{a: S.d365, in: 'flash', f: ({st, t, T}) => {
		const {L} = town(st, T, [OX - 8, 0.5, 30], 80);
		const base = L.w(-8, 0.02, 28);
		for (let i = 0; i < 4; i++) { const sh = propOf(st, 'oldshoe' + i, () => { const g = new THREE.Group(); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.18, 4, 10), toon('#c8c0b0')); m.rotation.x = PI / 2; m.scale.set(1.2, 1, 0.8); m.position.set(s * 0.09, 0.05, 0); g.add(m); const h = new THREE.Mesh(new THREE.CircleGeometry(0.035, 10), toon('#3a2a2a')); h.rotation.x = -PI / 2; h.position.set(s * 0.09, 0.105, 0.02); g.add(h); } return g; });
			sh.position.set(base[0] + i * 0.55, base[1], base[2]); sh.rotation.set(0, 0.2 * Math.sin(i * 2), 0); sh.scale.setScalar(1.6); }
		const ds = L.w(-7.0, 0.9, 27.3); daySign(st, 'DAY 365', ds, 0, 0.8, {prog: eOut(pr(t, 0.02, 0.3)), ground: 0, straps: false});
		cam(st, [base[0] + 0.8, 0.9, base[2] + 2.6], [base[0] + 0.9, 0.35, base[2]], 40, 0, 0, T);
		for (let i = 0; i < 4; i++) { const q = P2(st, [base[0] + i * 0.55, 0.5, base[2]]); if (t > 0.6 + i * 0.25) stext(st, String(i + 1), q[0], q[1] - 30, 80, {color: '#fffdf5'}); }
	}},
	// 413.7 — навсегда помятый фургон-пингвин
	{a: S.dent, f: ({st, t, T}) => {
		const {P} = town(st, T, [OX + PENGUIN.x, 1.5, PENGUIN.z], 100, 'sunset_front_warm');
		P.penguin.body.scale.set(1, 1, 0.92); P.penguin.body.rotation.z = 0.04;
		cam(st, [OX + PENGUIN.x + 3.5, 1.7, PENGUIN.z + 7], [OX + PENGUIN.x, 1.4, PENGUIN.z], 42, 0, 0, T);
		const q = P2(st, [OX + PENGUIN.x - 0.4, 1.2, PENGUIN.z + 1.6]); st.ov.circle(q[0], q[1], 110, 90, eOut(pr(t, 0.2, 0.4)), {w: 9, color: '#ff6a5a'}); stext(st, 'PERMANENT', q[0] + 20, q[1] - 160, 80 * back(pr(t, 0.5, 0.2)), {color: '#ff8a7a'});
	}},
	// 416.0 — и наконец-то обогнал Kevin на холме
	{a: S.kev, in: 'whipL', f: ({st, t, T}) => {
		town(st, T, [OX, 20, 100], 60);
		const yz = 92 + t * 4.5; put(st, 'you3', W(hp3(yz, -0.8)), {clip: 'Jog_Fwd_Loop', ct: runCt(T, 4.5), yaw: 0, face: {mouth: 'grin', eye: 'dot', blink: blink(T, 1)}});
		const kz = 86 + t * 1.8; placeDog(kevin(st), W(hp3(kz, 0.4)), 0, T * 2.2, {wag: 0.6}); kevin(st).g.rotation.x = -0.3;
		put(st, 'granny', W(hp3(kz - 2, 1.0)), {clip: 'Walk_Loop', ct: T * 0.7, yaw: 0, s: 0.94, face: {mouth: 'smile', eye: 'happy'}});
		const p = hp3(yz, -0.8); const mz = (yz + kz) / 2; const pm = hp3(mz, 0); cam(st, [pm.x - 11, pm.y + 2.4, mz + 1], [pm.x, pm.y + 0.6, mz], 50, 0, 0, T); void p;
	}},
	// 418.8 — наверху ты его ждёшь
	{a: S.top, f: ({st, t, T}) => {
		town(st, T, [OX, 28, 130], 60);
		const c = put(st, 'you3', W(hp3(132, -0.8)), {clip: 'Idle_Loop', ct: T, yaw: PI, face: {mouth: 'smile', eye: 'dot', blink: blink(T, 1)}});
		const hp = c.headPos(); cam(st, [hp.x + 0.8, hp.y + 0.1, hp.z - 2.4], [hp.x, hp.y - 0.25, hp.z], 40, 0, 0, T); keepHead(st, c, 0.1); void t;
	}},
	// 420.7 — он проходит полпути, садится и смотрит на тебя
	{a: S.half, in: 'whipD', f: ({st, t, T}) => {
		town(st, T, [OX, 20, 110], 60);
		const walk = clamp(t / 1.4); const kz = lerp(100, 112, walk);
		placeDog(kevin(st), W(hp3(kz, 0)), 0, T * 2 * (1 - walk * 0.9), {sit: eOut(clamp((t - 1.4) / 0.4)), wag: 0.3, look: 0.1});
		kevin(st).g.rotation.x = -0.32 * (1 - clamp((t - 1.4) / 0.4));
		const c = put(st, 'you3', W(hp3(132, -0.8)), {clip: 'Idle_Loop', ct: T, yaw: PI, face: {mouth: 'flat', eye: 'dot'}});
		const hp = c.headPos(); cam(st, [hp.x - 0.6, hp.y + 0.5, hp.z + 1.4], [OX, hillY(0, kz) + 0.4, kz], 44, 0, 0, T);
	}},
	// 423.7 — ты спускаешься обратно
	{a: S.down, f: ({st, t, T}) => {
		town(st, T, [OX, 20, 115], 60);
		const z = lerp(130, 116, eIO(clamp(t / 1.4)));
		put(st, 'you3', W(hp3(z, -0.4)), {clip: 'Walk_Loop', ct: T * 0.8, yaw: PI, face: {mouth: 'wavy', eye: 'half', blink: blink(T, 1)}});
		placeDog(kevin(st), W(hp3(112, 0)), PI, 0, {sit: 1, wag: 0.8, look: 0});
		cam(st, [OX + 5, hillY(5, 108) + 1.2, 108], [OX - 0.3, hillY(0, 116) + 0.8, 116], 44, 0, 0, T);
	}},
	// 425.1 — он забирается к тебе на руки
	{a: S.arms, in: 'zoom', f: ({st, t, T}) => {
		town(st, T, [OX, 20, 113], 60);
		const k = eOut(clamp(t / 0.9)); const p = hp3(113.2, -0.2);
		const c = put(st, 'you3', W(p), {clip: 'Idle_Loop', ct: T, yaw: PI, face: {mouth: 'smile', eye: 'happy', blink: blink(T, 1)}, pre: (cc) => { const y = cc.root.rotation.y; cc.arm('L', ry(0.3, -0.5, 0.8, y).normalize(), ry(-0.5, 0.1, 0.85, y).normalize(), k); cc.arm('R', ry(-0.3, -0.5, 0.8, y).normalize(), ry(0.5, 0.1, 0.85, y).normalize(), k); cc.hand('L', 'open'); cc.hand('R', 'open'); }});
		const hm = c.handPos('L').add(c.handPos('R')).multiplyScalar(0.5);
		const g0 = W(hp3(112, 0)); const dp = [lerp(g0[0], hm.x, k), lerp(g0[1], hm.y - 0.12, k), lerp(g0[2], hm.z, k)];
		placeDog(kevin(st), dp, PI / 2, 0, {carried: k, wag: 0.9});
		const hp = c.headPos(); const f = fwd(PI); cam(st, [hp.x + f.x * 2.6 + 0.8, hp.y - 0.4, hp.z + f.z * 2.6], [hp.x, hp.y - 0.6, hp.z], 40, 0, 0, T);
	}},
	// 426.9 — похоже, это и был его план с самого начала
	{a: S.plan, f: ({st, t, T}) => {
		town(st, T, [OX, 20, 113], 60);
		const p = hp3(113.2, -0.2 + t * 0.6);
		const c = put(st, 'you3', W(p), {clip: 'Walk_Carry_Loop', ct: T * 0.7, yaw: PI, face: {mouth: 'pout', eye: 'half', blink: blink(T, 1)}});
		const hm = c.handPos('L').add(c.handPos('R')).multiplyScalar(0.5);
		placeDog(kevin(st), [hm.x, hm.y - 0.1, hm.z], PI / 2, 0, {carried: 1, wag: 1, look: 0.4});
		const kp = kevin(st).head.getWorldPosition(V(0, 0, 0)); cam(st, [kp.x + 0.6, kp.y + 0.1, kp.z - 1.4], [kp.x, kp.y - 0.05, kp.z], 36, 0, 0, T);
		stext(st, 'PLAN', 1540, 280, 120 * back(pr(t, 0.6, 0.2)), {color: '#ffe08a'}); st.ov.chalk([[1420, 340], [1660, 340]], eOut(pr(t, 0.9, 0.2)), {w: 8, color: '#ffe08a'});
	}},
];
void LAUNCH; void (null as unknown as Char);
export const act11: Shot[] = shots.map(driftWrap({})).map(qaWrap);
