// Акт 10 (308.9–358.3): день 90 — первый отскок: поднос из окна столовой, прыжок через столовую и полполя прямо в оркестр,
// новая туба, тубу — на холм. Энергия «в банке», снятие бьёт по лодыжкам. Белые кольца под кожей пятки; у Dash сотни колец,
// как спилы дерева, на левой — шрам. День 100: брат даёт $10 за данк — кольцо опущено до 6 футов.
import * as THREE from 'three';
import type {Shot} from './common';
import {put, pr, PI, P2, stext, ry, ball} from './common';
import {cam, driftWrap} from './drift';
import {qaWrap} from './qa';
import {V, eOut, eIO, eIn, clamp, lerp, back} from '../engine/core';
import {FACES} from '../engine/face';
import type {Stage} from '../engine/stage';
import type {Char} from '../engine/char';
import {keepHead} from '../kit/frame';
import {makeTuba, makeTray} from '../film/props';
import {useTown, townParts, SCHOOL, LOT, FIELD, HOOP, hillY} from '../film/sets/town';
import {daySign} from './daysign';
import {ct} from './act2';
import {blink, W, propOf, inHand, fwd, rgt, runCt, sitFloor} from './beans';

const OX = 12000;
const tl = (st: Stage, focus: number[], az = 50) => st.lightShot('sunset_side_long', {expo: 1.12, focus: V(focus[0], focus[1], focus[2]), az});
const town = (st: Stage, T: number, focus: number[], az = 50) => { tl(st, focus, az); const L = useTown(st, T); const P = townParts(L); P.splash.visible = false; return {L, P}; };
// школа: стена с окнами смотрит в +X (x = SCHOOL.x + 9); бег по стоянке вдоль стены в -Z
const WALL_X = SCHOOL.x + 9;
const runX = WALL_X + 4.5;
const zRun = (T: number) => -70 - (T - 309) * 5.2;      // ты бежишь в -Z вдоль школы (по стоянке)
const CAFZ = SCHOOL.z - 15;
const tray = (st: Stage) => propOf(st, 'tray10', makeTray);
const tuba = (st: Stage) => propOf(st, 'tuba10', makeTuba);
// прыжок: с точки старта A над корпусом школы и полполя до B (оркестр)
const JA = V(OX + runX, 0, CAFZ + 3.5), JB = V(OX + FIELD.x + 10, 0, FIELD.z - 6);
const jump = (u: number) => { const p = JA.clone().lerp(JB, u); p.y = Math.sin(u * PI) * 34; return p; };
const JT0 = 316.2, JT1 = 320.3;
const ju = (T: number) => clamp((T - JT0) / (JT1 - JT0));
/** оркестр на поле: 8 музыкантов полукругом */
const BAND = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'kidA', 'kidB'];
function band(st: Stage, T: number, scared: number) {
	BAND.forEach((id, i) => {
		const a = (i / BAND.length) * PI * 2; const r = 3.2 + scared * 2.2 * (0.6 + 0.4 * Math.sin(i * 3));
		const p = [JB.x + Math.cos(a) * r, 0, JB.z + Math.sin(a) * r];
		put(st, id, p, {clip: scared > 0.2 ? 'Hit_Knockback' : 'Idle_Loop', ct: scared > 0.2 ? scared * 0.6 : T + i, yaw: Math.atan2(JB.x - p[0], JB.z - p[2]) + (scared > 0.2 ? PI : 0), face: scared > 0.2 ? {...FACES.shocked, blink: 0} : {mouth: 'o', eye: 'dot', blink: blink(T, i)}});
	});
}
/** холм за городом: дорога по x = 0 вверх в +Z */
const hillPt = (z: number, x = -1.6) => V(OX + x, hillY(x, z), z);

const S = {
	d90: ct(308.92), lot: ct(311.16), tray: ct(313.00), over: ct(315.50), field: ct(317.36), bandL: ct(319.50), buy: ct(322.04), carry: ct(324.18),
	bank: ct(326.06), use: ct(328.88), left: ct(332.06), know: ct(333.40), shoes: ct(334.46), line: ct(336.10), much: ct(339.42), his: ct(340.96),
	rings: ct(342.36), scar: ct(346.52), d100: ct(350.14), dunk: ct(354.42), save: ct(357.02),
};
const shots: Shot[] = [
	// 308.9 — ДЕНЬ 90: первый отскок — шаг, и тебя подкидывает выше, чем ждал
	{a: S.d90, in: 'flash', f: ({st, t, T}) => {
		const {L} = town(st, T, [OX + runX, 1, -70]);
		const z = zRun(T); const hop = Math.max(0, Math.sin(clamp((t - 0.8) / 0.7) * PI)) * 1.1;
		const c = put(st, 'you3', [OX + runX, hop, z], {clip: hop > 0.05 ? 'Jump_Loop' : 'Jog_Fwd_Loop', ct: T * 1.1, yaw: PI, face: hop > 0.05 ? {...FACES.shocked, blink: 0} : {mouth: 'smile', eye: 'dot', blink: blink(T, 1)}});
		const ds = L.w(runX - 3.4, 1.9, -78); daySign(st, 'DAY 90', ds, PI / 2 + 0.5, 0.9, {prog: eOut(pr(t, 0.02, 0.3)), ground: 0});
		cam(st, [OX + runX + 5, 1.6, -84], [OX + runX - 1, 1.5, z - 1.5], 46, 0, 0, T); void c;
	}},
	// 311.2 — бежишь через школьную стоянку
	{a: S.lot, f: ({st, t, T}) => {
		town(st, T, [OX + runX, 1, zRun(T)]);
		const c = put(st, 'you3', [OX + runX, 0, zRun(T)], {clip: 'Jog_Fwd_Loop', ct: runCt(T, 5.2), yaw: PI, face: {mouth: 'smile', eye: 'dot', blink: blink(T, 1)}});
		const hp = c.headPos(); cam(st, [hp.x + 3.4, 1.7, hp.z - 4.2], [hp.x - 0.5, 1.5, hp.z + 0.5], 44, 0, 0.003, T); void t;
	}},
	// 313.0 — из открытого окна столовой выезжает поднос
	{a: S.tray, in: 'whipL', f: ({st, t, T}) => {
		town(st, T, [OX + WALL_X, 2, CAFZ]);
		const k = clamp(t / 1.2); const tr = tray(st); const fall = clamp((t - 1.2) / 0.5);
		tr.position.set(OX + WALL_X + 0.2 + k * 0.6 + fall * 1.2, 2.0 - eIn(fall) * 1.98, CAFZ); tr.rotation.set(0, 0, -fall * 0.3);
		const c = put(st, 'you3', [OX + runX, 0, zRun(T)], {clip: 'Jog_Fwd_Loop', ct: runCt(T, 5.2), yaw: PI, face: {mouth: 'o', eye: 'wide', blink: 0}});
		cam(st, [OX + WALL_X + 6.5, 1.4, CAFZ - 6], [OX + WALL_X + 0.8, 1.6, CAFZ + 0.5], 42, 0, 0, T); void c;
	}},
	// 315.5 — прыгаешь через него — и через столовую: свечка вверх над крышей школы
	{a: S.over, f: ({st, t, T}) => {
		town(st, T, [OX + SCHOOL.x, 10, CAFZ], 30);
		const tr = tray(st); tr.position.set(OX + WALL_X + 2.0, 0.02, CAFZ); tr.rotation.set(0, 0, 0);
		const p = jump(ju(T));
		const c = put(st, 'you3', W(p), {clip: ju(T) > 0 ? 'Jump_Loop' : 'Jog_Fwd_Loop', ct: T, yaw: -PI / 2 - 0.2, face: {...FACES.jawdrop, blink: 0}});
		cam(st, [OX + WALL_X + 22, 3, CAFZ + 18], [lerp(OX + WALL_X, p.x, 0.6), Math.max(4, p.y * 0.8), p.z], 52, 0, 0, T);
		if (ju(T) < 0.2 && ju(T) > 0) st.ov.dust(V(JA.x, 0.1, JA.z), ju(T) * 5, {n: 14, size: 0.7, seed: 2});
		void c; void t;
	}},
	// 317.4 — …и полполя: сверху, мел-дуга траектории над полем
	{a: S.field, in: 'whipR', f: ({st, t, T}) => {
		town(st, T, [OX + FIELD.x, 10, FIELD.z], 40);
		const p = jump(ju(T)); band(st, T, 0);
		const c = put(st, 'you3', W(p), {clip: 'Jump_Loop', ct: T, yaw: -PI / 2 - 0.2, face: {...FACES.shocked, blink: 0}});
		cam(st, [p.x + 14, p.y + 8, p.z + 26], [p.x - 8, p.y - 10, p.z - 3], 56, 0, 0, T);
		const arc = Array.from({length: 24}, (_, i) => P2(st, W(jump(i / 23))));
		st.ov.chalk(arc, eOut(pr(t, 0.05, 1.2)), {w: 7, color: '#fffdf5'}); void c;
	}},
	// 319.5 — приземляешься посреди репетиции оркестра: туба сплющена, музыканты врассыпную
	{a: S.bandL, f: ({st, t, T}) => {
		town(st, T, [JB.x, 1, JB.z], 40);
		const land = clamp((T - JT1) / 0.2); const p = jump(Math.min(1, ju(T)));
		const c = put(st, 'you3', W(p), {clip: land > 0 ? 'Crouch_Idle_Loop' : 'Jump_Loop', ct: T, yaw: -PI / 2, face: land > 0 ? {mouth: 'gritted', eye: 'x', blink: 0} : {...FACES.scared, blink: 0}});
		band(st, T, land * eOut(clamp((T - JT1) / 0.8)));
		const tb = tuba(st); tb.position.set(JB.x + 1.1, 0, JB.z + 0.6); tb.scale.set(1.4, land > 0 ? 0.45 : 1.4, 1.4); tb.rotation.set(0, 0.4, land > 0 ? 0.3 : 0);
		cam(st, [JB.x + 9, 2.4, JB.z + 8], [JB.x, 1.0, JB.z], 46, 0, land > 0 && T - JT1 < 0.4 ? 0.03 : 0, T);
		if (land > 0 && T - JT1 < 0.9) { const q = P2(st, [JB.x, 0.2, JB.z]); st.ov.impact(q[0], q[1], clamp(0.9 - (T - JT1)), {star: true, seed: 5}); st.ov.dust(V(JB.x, 0.1, JB.z), (T - JT1), {n: 18, size: 0.7, seed: 3}); }
		void c; void t;
	}},
	// 322.0 — школа заставляет купить новую тубу: держишь сплющенную, мел-ценник
	{a: S.buy, in: 'zoom', f: ({st, t, T}) => {
		town(st, T, [JB.x, 1, JB.z], 40); band(st, T, 0);
		const c = put(st, 'you3', W(JB), {clip: 'Idle_Loop', ct: T, yaw: -PI / 2, face: {mouth: 'wavy', eye: 'half', sweat: 2, blink: blink(T, 1)}, pre: (cc) => { const y = cc.root.rotation.y; cc.arm('L', ry(0.3, -0.2, 0.9, y).normalize(), ry(-0.3, 0.3, 0.9, y).normalize()); cc.arm('R', ry(-0.3, -0.2, 0.9, y).normalize(), ry(0.3, 0.3, 0.9, y).normalize()); cc.hand('L', 'grip'); cc.hand('R', 'grip'); }});
		const tb = tuba(st); const hm = c.handPos('L').add(c.handPos('R')).multiplyScalar(0.5); tb.position.set(hm.x, hm.y - 0.3, hm.z); tb.scale.set(1.2, 0.45, 1.2); tb.rotation.set(0, c.root.rotation.y, 0.3);
		const hp = c.headPos(); const f = fwd(c.root.rotation.y); cam(st, [hp.x + f.x * 2.6 + 0.8, hp.y - 0.3, hp.z + f.z * 2.6], [hp.x, hp.y - 0.55, hp.z], 40, 0, 0, T); keepHead(st, c, 0.1);
		stext(st, 'NEW TUBA: $4,500', 1360, 280, 96 * back(pr(t, 0.4, 0.25)), {color: '#ffe08a'});
	}},
	// 324.2 — Dash заставляет тащить её на холм
	{a: S.carry, f: ({st, t, T}) => {
		town(st, T, [OX, 10, 80], 60);
		const z = 66 + (T - 324.2) * 0.9; const yp = hillPt(z);
		const c = put(st, 'you3', W(yp), {clip: 'Walk_Carry_Loop', ct: T * 0.7, yaw: 0, face: {...FACES.strain, eye: 'dot'}});
		const tb = tuba(st); const hm = c.handPos('L').add(c.handPos('R')).multiplyScalar(0.5); tb.position.set(hm.x, hm.y - 0.2, hm.z + 0.15); tb.scale.setScalar(1.5); tb.rotation.set(0, PI / 2, 0);
		put(st, 'dash', W(hillPt(z + 1.2, 0.6)), {clip: 'Walk_Loop', ct: T * 0.7, yaw: 0, face: {mouth: 'smile', eye: 'half', blink: blink(T, 2)}});
		cam(st, [OX - 6, yp.y + 2.2, z - 7], [OX - 0.4, yp.y + 1.4, z + 2], 46, 0, 0, T); void t;
	}},
	// 326.1 — каждый шаг кладёт немного энергии «в банк»: крупно пятка, мел-батарейка +1 на шаг
	{a: S.bank, in: 'whipR', f: ({st, t, T}) => heel(st, t, T, 'bank')},
	// 328.9 — а каждое снятие — удар по лодыжкам: батарейка пустеет, лодыжка вспыхивает
	{a: S.use, f: ({st, t, T}) => heel(st, t, T, 'use')},
	// 332.1 — «Сколько у тебя осталось?» — Dash на вершине
	{a: S.left, in: 'whipL', f: ({st, t, T}) => {
		town(st, T, [OX, 22, 100], 60);
		const z = 98; const d = put(st, 'dash', W(hillPt(z + 1.4, 0.9)), {clip: 'Idle_FoldArms_Loop', ct: T, yaw: PI - 0.5, face: {mouth: 'flat', eye: 'dot', brow: 0.3, talk: 0.45 * Math.abs(Math.sin(T * 9)), blink: blink(T, 2)}});
		put(st, 'you3', W(hillPt(z, -1.0)), {clip: 'Idle_Loop', ct: T, yaw: 0.5, face: {mouth: 'open', eye: 'half', sweat: 2}});
		const hp = d.headPos(); const f = fwd(d.root.rotation.y); cam(st, [hp.x + f.x * 2.2 - 0.6, hp.y - 0.05, hp.z + f.z * 2.2], [hp.x, hp.y - 0.12, hp.z], 38, 0, 0, T); keepHead(st, d, 0.1); void t;
	}},
	// 333.4 — «Откуда мне знать?» — ты разводишь руками
	{a: S.know, f: ({st, t, T}) => {
		town(st, T, [OX, 22, 100], 60);
		const k = eOut(pr(t, 0.05, 0.3));
		const c = put(st, 'you3', W(hillPt(98, -1.0)), {clip: 'Idle_Loop', ct: T, yaw: 0.5, face: {mouth: 'pout', eye: 'dot', brow: 0.6, talk: 0.4 * Math.abs(Math.sin(T * 9)), blink: blink(T, 1)},
			pre: (cc) => { const y = cc.root.rotation.y; cc.arm('L', ry(0.8, -0.3, 0.4, y).normalize(), ry(0.6, 0.3, 0.6, y).normalize(), k); cc.arm('R', ry(-0.8, -0.3, 0.4, y).normalize(), ry(-0.6, 0.3, 0.6, y).normalize(), k); cc.hand('L', 'open'); cc.hand('R', 'open'); }});
		const hp = c.headPos(); const f = fwd(c.root.rotation.y); cam(st, [hp.x + f.x * 2.6, hp.y - 0.2, hp.z + f.z * 2.6], [hp.x, hp.y - 0.35, hp.z], 40, 0, 0, T); keepHead(st, c, 0.1);
	}},
	// 334.5 — «Снимай кроссовки»
	{a: S.shoes, in: 'zoom', f: ({st, t, T}) => {
		town(st, T, [OX, 22, 100], 60);
		const d = put(st, 'dash', W(hillPt(99.4, 0.9)), {clip: 'Idle_Loop', ct: T, yaw: PI - 0.5, face: {mouth: 'smile', eye: 'half', talk: 0.45 * Math.abs(Math.sin(T * 9)), blink: blink(T, 2)},
			pre: (c) => { const y = c.root.rotation.y; c.arm('R', ry(-0.4, -0.6, 0.6, y).normalize(), ry(-0.2, -0.8, 0.5, y).normalize()); c.hand('R', 'point'); }});
		const hp = d.headPos(); const f = fwd(d.root.rotation.y); cam(st, [hp.x + f.x * 1.6, hp.y - 0.05, hp.z + f.z * 1.6], [hp.x, hp.y - 0.1, hp.z], 34, 0, 0, T); keepHead(st, d, 0.1); void t;
	}},
	// 336.1 — под кожей каждой пятки — тонкая белая линия
	{a: S.line, f: ({st, t, T}) => rings(st, t, T, 'you')},
	// 339.4 — «Вот столько»
	{a: S.much, f: ({st, t, T}) => rings(st, t, T, 'you2')},
	// 341.0 — его собственные пятки все в них
	{a: S.his, in: 'whipR', f: ({st, t, T}) => rings(st, t, T, 'dash')},
	// 342.4 — сотни крошечных белых колец, как спил дерева
	{a: S.rings, f: ({st, t, T}) => rings(st, t, T, 'tree')},
	// 346.5 — кроме левой ноги: там половина колец обрывается шрамом
	{a: S.scar, in: 'zoom', f: ({st, t, T}) => rings(st, t, T, 'scar')},
	// 350.1 — ДЕНЬ 100: брат предлагает $10 за данк
	{a: S.d100, in: 'flash', f: ({st, t, T}) => {
		const {P} = town(st, T, [OX + HOOP.x + 3, 1.5, HOOP.z], 40);
		const arm = P.hoop.getObjectByName('arm')!; arm.position.y = 3.05;
		const b = put(st, 'bro', [OX + HOOP.x + 1.5, 0, HOOP.z + 1.8], {clip: 'Idle_Loop', ct: T, yaw: PI * 0.75, s: 0.92, face: {...FACES.smug, talk: 0.4 * Math.abs(Math.sin(T * 9)), blink: blink(T, 2)},
			pre: (c) => { const y = c.root.rotation.y; c.arm('R', ry(-0.3, 0.1, 0.9, y).normalize(), ry(-0.1, 0.5, 0.85, y).normalize()); c.hand('R', 'pinky'); }});
		const y = put(st, 'you3', [OX + HOOP.x, 0, HOOP.z - 0.4], {clip: 'Idle_Loop', ct: T, yaw: PI * 0.25, face: {mouth: 'flat', eye: 'half', brow: 0.3, blink: blink(T, 1)}});
		ball(st, [OX + HOOP.x - 0.4, 0.13, HOOP.z + 0.3]);
		const ds = [OX + HOOP.x + 6.2, 1.5, HOOP.z + 2.2]; daySign(st, 'DAY 100', ds, -PI / 2 - 0.4, 0.8, {prog: eOut(pr(t, 0.02, 0.3)), ground: 0});
		cam(st, [OX + HOOP.x - 4.5, 1.7, HOOP.z + 5.5], [OX + HOOP.x + 1.6, 1.6, HOOP.z + 0.6], 46, 0, 0, T);
		const q = P2(st, W(b.handPos('R'))); stext(st, '$10', q[0] + 30, q[1] - 110, 110 * back(pr(t, 0.6, 0.2)), {color: '#7ad87a'}); void y;
	}},
	// 354.4 — опускаешь кольцо до шести футов — данк — и забираешь деньги
	{a: S.dunk, f: ({st, t, T}) => {
		const {P} = town(st, T, [OX + HOOP.x + 3, 1.5, HOOP.z], 40);
		const arm = P.hoop.getObjectByName('arm')!; const low = eIO(clamp(t / 0.8)); arm.position.y = lerp(3.05, 1.83, low);
		const rimW = new THREE.Vector3(); arm.updateMatrixWorld(true); arm.localToWorld(rimW.set(0, 0, 0.7));
		const jk = clamp((t - 1.0) / 0.5); const hop = Math.sin(jk * PI) * 0.5;
		const c = put(st, 'you3', [rimW.x + 0.7, hop, rimW.z], {clip: jk > 0 && jk < 1 ? 'Jump_Loop' : 'Idle_Loop', ct: T, yaw: -PI / 2, face: jk > 0 ? {...FACES.grin, blink: 0} : {mouth: 'smirk', eye: 'half'},
			pre: (cc) => { if (jk > 0) { const y = cc.root.rotation.y; cc.arm('R', ry(-0.4, 0.8, 0.55, y).normalize(), ry(-0.15, 0.55, 0.85, y).normalize(), 1); cc.hand('R', 'grip'); } }});
		const bp = jk > 0.6 ? V(rimW.x, rimW.y - (jk - 0.6) * 2.5, rimW.z) : c.gripPos('R'); if (jk === 0) bp.set(c.root.position.x - 0.3, 1.0, c.root.position.z + 0.3); ball(st, W(bp));
		cam(st, [OX + HOOP.x - 3.0, 1.4, HOOP.z + 4.0], [rimW.x, 1.4, rimW.z], 44, 0, 0, T);
		if (t > 0.4) { const a = P2(st, [rimW.x - 0.2, rimW.y, rimW.z + 0.5]), b = P2(st, [rimW.x - 0.2, 0.02, rimW.z + 0.5]); st.ov.chalk([a, b], eOut(pr(t, 0.4, 0.4)), {w: 8}); stext(st, '6 FT', a[0] - 110, (a[1] + b[1]) / 2, 90 * back(pr(t, 0.6, 0.2)), {color: '#fffdf5'}); }
	}},
	// 357.0 — ты копишь: купюра в банку с надписью
	{a: S.save, in: 'whipR', f: ({st, t, T}) => {
		town(st, T, [OX + HOOP.x + 3, 1.5, HOOP.z], 40);
		const c = put(st, 'you3', [OX + HOOP.x + 1, 0, HOOP.z], {clip: 'Idle_Loop', ct: T, yaw: PI / 2, face: {mouth: 'smirk', eye: 'half', blink: blink(T, 1)},
			pre: (cc) => { const y = cc.root.rotation.y; cc.arm('R', ry(-0.2, 0.0, 0.95, y).normalize(), ry(-0.1, 0.7, 0.6, y).normalize()); cc.hand('R', 'pinky'); }});
		const hp = c.headPos(); const f = fwd(c.root.rotation.y); cam(st, [hp.x + f.x * 2.0 + 0.5, hp.y - 0.2, hp.z + f.z * 2.0 + 0.6], [hp.x, hp.y - 0.3, hp.z], 38, 0, 0, T); keepHead(st, c, 0.1);
		stext(st, '$10', 1500, 300, 110, {color: '#7ad87a'}); stext(st, 'SAVING UP', 1500, 430, 80 * back(pr(t, 0.3, 0.2)), {color: '#fffdf5'});
	}},
];
/** пятка на холме: батарейка */
function heel(st: Stage, t: number, T: number, mode: 'bank' | 'use') {
	town(st, T, [OX, 10, 80], 60);
	const z = 70 + (T - 326) * (mode === 'use' ? 2.5 : 0.9); const yp = hillPt(z);
	const c = put(st, 'you3', W(yp), {clip: mode === 'use' ? 'Jog_Fwd_Loop' : 'Walk_Carry_Loop', ct: T * (mode === 'use' ? 1.2 : 0.7), yaw: 0, face: {...FACES.strain, eye: 'dot'}});
	const fl = c.bones['foot_l'].getWorldPosition(V(0, 0, 0));
	cam(st, [fl.x - 1.8, fl.y + 0.35, fl.z + 0.2], [fl.x, fl.y + 0.15, fl.z], 38, 0, 0.003, T);
	const bx = 1440, by = 250; st.ov.chalk([[bx, by], [bx + 260, by], [bx + 260, by + 110], [bx, by + 110], [bx, by]], 1, {w: 8}); st.ov.chalk([[bx + 260, by + 38], [bx + 282, by + 38], [bx + 282, by + 72], [bx + 260, by + 72]], 1, {w: 8});
	const steps = Math.floor(t * 1.6); const lvl = mode === 'bank' ? Math.min(5, 1 + steps) : Math.max(0, 5 - Math.floor(t * 2));
	for (let i = 0; i < lvl; i++) st.ov.chalk([[bx + 22 + i * 48, by + 22], [bx + 22 + i * 48, by + 88]], 1, {w: 28, color: mode === 'bank' ? '#7ad87a' : '#ffb04a', seed: i});
	if (mode === 'bank' && (t * 1.6) % 1 < 0.35) stext(st, '+1', bx + 130, by + 190, 80, {color: '#7ad87a'});
	if (mode === 'use') { const q = P2(st, [fl.x, fl.y + 0.08, fl.z]); const fl2 = Math.abs(Math.sin(t * 6)); st.ov.circle(q[0], q[1], 70, 60, 1, {w: 8 + fl2 * 4, color: '#ff6a5a'}); }
	void ry; void tuba;
}
/** кольца на пятке: you — одна линия, you2 — «вот столько» (указка), dash — много, tree — спил, scar — шрам */
function rings(st: Stage, t: number, T: number, mode: 'you' | 'you2' | 'dash' | 'tree' | 'scar') {
	town(st, T, [OX, 22, 100], 60);
	const who = mode === 'you' || mode === 'you2' ? 'you3' : 'dash';
	const c = put(st, who, W(hillPt(98.4, who === 'dash' ? 1.6 : -1.0)), {clip: 'Sitting_Idle_Loop', ct: T * 0.3, yaw: who === 'dash' ? PI - 0.5 : 0.5, face: {mouth: 'o', eye: 'dot'}});
	sitFloor(c, 0.12, c.root.position.y); c.root.updateMatrixWorld(true);
	const fl = c.bones['foot_l'].getWorldPosition(V(0, 0, 0)); const yaw = c.root.rotation.y; const f = fwd(yaw);
	const heelP = fl.clone().sub(f.clone().multiplyScalar(0.06)); heelP.y += 0.03;
	const back2 = f.clone().multiplyScalar(-1); const r = rgt(yaw);
	if (who === 'you3') cam(st, [heelP.x + r.x * 0.9 + f.x * 0.25, heelP.y + 0.18, heelP.z + r.z * 0.9 + f.z * 0.25], [heelP.x, heelP.y, heelP.z], 32, 0, 0, T);
	else cam(st, [heelP.x + back2.x * 0.7 + r.x * 0.25, heelP.y + 0.12, heelP.z + back2.z * 0.7 + r.z * 0.25], [heelP.x, heelP.y, heelP.z], 30, 0, 0, T);
	const q = P2(st, W(heelP));
	const n = mode === 'you' || mode === 'you2' ? 1 : mode === 'dash' ? Math.floor(lerp(4, 14, clamp(t))) : 18;
	const scar = mode === 'scar';
	for (let i = 0; i < n; i++) { const rr = 40 + i * 9; const k = mode === 'you' ? eOut(pr(t, 0.3, 0.8)) : 1;
		const a0 = PI * 1.05, a1 = scar && i % 2 === 0 ? PI * 1.5 : PI * 1.95; const pts: [number, number][] = [];
		for (let j = 0; j <= 20; j++) { const a = lerp(a0, a1, j / 20); pts.push([q[0] + Math.cos(a) * rr, q[1] + 30 + Math.sin(a) * rr * 0.8]); }
		st.ov.chalk(pts, k, {w: mode === 'tree' ? 4 : 5, color: '#ffffff', seed: i}); }
	if (scar) st.ov.chalk([[q[0] - 10, q[1] - 160], [q[0] + 20, q[1] - 100], [q[0] - 15, q[1] - 40], [q[0] + 15, q[1] + 20]], eOut(pr(t, 0.2, 0.5)), {w: 12, color: '#ff6a5a'});
	if (mode === 'you2') { st.ov.chalk([[q[0] + 300, q[1] - 200], [q[0] + 60, q[1] - 20]], eOut(pr(t, 0.1, 0.3)), {w: 9, color: '#ffe08a'}); stext(st, "THAT'S HOW MUCH", 1350, 260, 84 * back(pr(t, 0.2, 0.2)), {color: '#ffe08a'}); }
	if (mode === 'tree') stext(st, 'x100s', 1560, 280, 100 * back(pr(t, 0.4, 0.2)), {color: '#fffdf5'});
	if (mode === 'scar') stext(st, 'LEFT FOOT', 1520, 280, 90 * back(pr(t, 0.3, 0.2)), {color: '#ff8a7a'});
}
void inHand; void LOT; void eIn; void (null as unknown as Char);
export const act10: Shot[] = shots.map(driftWrap({})).map(qaWrap);
