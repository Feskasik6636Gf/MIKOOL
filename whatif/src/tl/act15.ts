// Акт 15 (616.78–701.06): день 999 — в полночь отлив открывает косу на 15 минут; мама уходит в воду, Beans не отходит.
// Шорты: были белыми, брат постирал с красными носками. День 1000: старт, ритм 3–пауза–3 (как в первый день под землёй).
// Шесть ног разворачиваются; полицейские мотоциклы; 120 / 130 миль/ч; «Малыш, оглянись!»; 17 малышей; мотоциклы теряются; 11 минут; кольца почти погасли.
import * as THREE from 'three';
import type {Shot} from './common';
import {put, pr, PI, P2, stext, ry} from './common';
import {cam, driftWrap} from './drift';
import {qaWrap} from './qa';
import {V, eOut, eIO, clamp, lerp, back} from '../engine/core';
import {FACES} from '../engine/face';
import type {Stage} from '../engine/stage';
import type {Char} from '../engine/char';
import {keepHead} from '../kit/frame';
import {useBay, bayParts, heroZ, SAND_W} from '../film/sets/bay';
import type {BayParts} from '../film/sets/bay';
import {useMeridian, mamaPose} from '../film/sets/meridian';
import {useRoom, roomParts, ROOM} from '../film/sets/extra';
import {useTunnel} from '../film/sets/tunnel';
import {makeBeast, Beast} from '../film/beast';
import {ct} from './act2';
import {runner, rider, dashFace} from './act1';
import {blink, W, propOf, fwd, rgt, runCt} from './beans';
import {beansOf, clearAir} from './act13';

export const BX = 3000;
/** финал на косе: локальное время act1 (герой: z = heroZ(tl)); 650 с → tl 0 */
export const TL = (T: number) => T - 650;
const WRECK0: [number, number, number, number][] = [[15, -598, 1.2, 0], [-13.5, -572, -1.4, 0]];
export function bay(st: Stage, T: number, o: {az?: number; preset?: string; expo?: number; night?: boolean; focusZ?: number} = {}) {
	const tl = TL(T); const fz = o.focusZ ?? heroZ(tl);
	st.lightShot((o.night ? 'overcast_break' : o.preset ?? 'sunset_side_long') as any, {expo: o.night ? 0.55 : o.expo ?? 1.05, focus: V(BX, 0, fz), az: o.az ?? 70});
	const L = useBay(st, T); const P = bayParts(L);
	P.wrecks.forEach((w, i) => { const [x, z, rz] = WRECK0[i]; w.position.set(x, -0.55, z); w.rotation.set(0.3, 0.6, rz); w.scale.set(1, 1, 1); w.visible = true; });
	P.motos[0].g.visible = false; P.beans.g.visible = false; P.babies.forEach((b) => (b.g.visible = false));
	clearAir(st, o.night ? 250 : 700, o.night ? 2600 : 6000);
	if (o.night) { st.pipe.post.vig = 0.9; st.pipe.post.setSat = 0.45; }
	return {L, P, tl};
}
/** ещё 12 малышей (в сете — 5): всего 17 */
export function extraBabies(st: Stage): Beast[] {
	const s = st as any; if (!s.__xb) { s.__xb = []; const cols = ['#d8a090', '#e8b098', '#c89088', '#e0a8a0', '#d89a80', '#e4a890'];
		for (let i = 0; i < 12; i++) { const k = 0.3 + (i % 4) * 0.07; const b = makeBeast({seed: 50 + i, rx: 38 * k, ry: 27 * k, rz: 100 * k, hip: 40 * k, skin: cols[i % 6], belly: '#f4dcc0', stripe: '#b87a70', moss: 0.1, head: 0.82, eye: 0.31, baby: true} as any);
			st.scene.add(b.g); s.__xb.push(b); }
		const r0 = st.reset.bind(st); st.reset = () => { r0(); s.__xb.forEach((b: Beast) => (b.g.visible = false)); }; }
	return s.__xb;
}
/** стадо в финале: Beans в z = bz, малыши клином позади; n — сколько малышей показать (0..17) */
export function herdF(st: Stage, P: BayParts, T: number, bz: number, o: {n?: number; gait?: number; headUp?: number; mouth?: number; look?: [number, number]; x?: number; y?: number; sleep?: number} = {}) {
	const g = o.gait ?? 0.55; const sl = o.sleep ?? 0;
	P.beans.g.visible = true; P.beans.g.position.set(o.x ?? 0, o.y ?? -2, bz); P.beans.g.rotation.set(0, 0, 0);
	P.beans.update(T, {gait: g, headUp: o.headUp ?? 0.15, look: o.look ?? [0, 0.3], blink: sl > 0.5 ? 1 : blink(T, 4, 3.1) * 0.9, stride: 70, mouth: o.mouth ?? 0, crouch: sl});
	const all = [...P.babies, ...(o.n && o.n > 5 ? extraBabies(st) : [])];
	all.forEach((b, i) => { b.g.visible = i < (o.n ?? 0); if (!b.g.visible) return;
		const row = Math.floor(i / 3), side = (i % 3) - 1; const sx = side * (70 + row * 12) + (row % 2) * 25, dz = 110 + row * 70;
		b.g.position.set(sx + (i >= 5 ? BX : 0), (o.y ?? -2) - 4 - (i % 3), bz - dz); b.g.rotation.set(0, 0, 0); b.update(T + i * 0.37, {gait: g * 1.2, headUp: 0.2, look: [0, 0.2], blink: sl > 0.5 ? 1 : blink(T, i, 2.9 + (i % 5) * 0.3), stride: 50, crouch: sl}); });
}
/** мотоцикл-«обломок»: поставить ровно на песок (p — мир; группа живёт в локали bay) → мировая позиция */
/** r8: Dash on a wreck bike — pelvis on the seat, legs bent to the pegs, hands on the bars (Driving_Loop alone stood him through the bike) */
function mountDash(st: Stage, g: THREE.Group, T: number, face: any) {
	g.updateMatrixWorld(true);
	const seat = g.localToWorld(V(0, 0.86, -0.3)), bars = g.localToWorld(V(0, 0.98, 0.5)); const yaw = g.rotation.y;
	const c = put(st, 'dash', [seat.x, 0, seat.z - 0.05], {clip: 'Driving_Loop', ct: T, yaw, face, pre: (c: Char) => {
		for (const s of ['L', 'R'] as const) {
			const sh = c.bones[s === 'L' ? 'upperarm_l' : 'upperarm_r'].getWorldPosition(V(0, 0, 0));
			const up = bars.clone().add(ry(s === 'L' ? 0.34 : -0.34, 0, 0, yaw)).sub(sh).normalize();
			c.arm(s, up.clone().add(V(0, -0.25, 0)).normalize(), up); c.hand(s, 'grip');
		}
		c.leg('L', ry(0.25, -0.2, 0.9, yaw).normalize(), ry(0.1, -1, 0.15, yaw).normalize());
		c.leg('R', ry(-0.25, -0.2, 0.9, yaw).normalize(), ry(-0.1, -1, 0.15, yaw).normalize());
	}});
	const pel = c.bones.pelvis.getWorldPosition(V(0, 0, 0)); c.root.position.y += seat.y + 0.1 - pel.y; c.sync(1);
	return c;
}
function bike(P: BayParts, i: number, p: number[], yaw = 0, roll = 0) { const w = P.wrecks[i]; w.position.set(p[0] - BX, p[1], p[2]); w.rotation.set(0, yaw, roll); w.visible = true; return {position: V(p[0], p[1], p[2]), rotation: w.rotation, scale: w.scale}; }
/** кольца на пятке героя (бег): n колец, яркость */
function heelRings(st: Stage, c: Char, n: number, alpha = 1, color = '#ffffff') {
	const fl = c.bones['foot_l'].getWorldPosition(V(0, 0, 0)); const q = P2(st, W(fl));
	for (let i = 0; i < n; i++) { const rr = 26 + i * 8; const pts: [number, number][] = []; for (let j = 0; j <= 16; j++) { const a = PI * 1.05 + (j / 16) * PI * 0.9; pts.push([q[0] + Math.cos(a) * rr, q[1] + 20 + Math.sin(a) * rr * 0.8]); }
		st.ov.chalk(pts, alpha, {w: 4, color, seed: i}); }
	return q;
}
function speedo(st: Stage, mph: number, label?: string) { const cx = 1560, cy = 330, R = 120; const pts: [number, number][] = []; for (let i = 0; i <= 24; i++) { const a = PI + (i / 24) * PI; pts.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]); }
	st.ov.chalk(pts, 1, {w: 7}); const a = PI + clamp(mph / 140) * PI; st.ov.chalk([[cx, cy], [cx + Math.cos(a) * R * 0.85, cy + Math.sin(a) * R * 0.85]], 1, {w: 9, color: '#ff6a5a'}); stext(st, label ?? `${Math.round(mph)} MPH`, cx, cy + 90, 84, {color: '#ffe08a'}); }
const room = (st: Stage, T: number, focus: number[]) => { st.lightShot('room_lamp_warm', {focus: V(24000 + focus[0], focus[1], focus[2]), az: 30}); const L = useRoom(st, T); return {L, R: roomParts(L)}; };
const RX = 24000;

const S = {
	d999: ct(616.78), mid: ct(618.96), strip: ct(620.82), min15: ct(623.38), mi30: ct(626.04), flat: ct(628.24), mama: ct(630.88), stay: ct(632.70),
	closet: ct(635.82), white: ct(639.74), socks: ct(641.12), d1000: ct(643.72), start: ct(645.28), three: ct(646.52), same: ct(649.46), under: ct(651.00),
	turn: ct(655.40), comes: ct(659.42), bikes: ct(660.42), borrow: ct(663.22), s120: ct(665.30), s130: ct(668.34), newT: ct(671.00), along: ct(672.38),
	kid: ct(674.66), know: ct(676.32), put_: ct(677.82), friends: ct(679.10), b17: ct(682.22), every: ct(683.26), foot: ct(687.82), jump: ct(690.74),
	wave: ct(692.70), third: ct(694.42), min11: ct(696.26), rings: ct(697.82),
};
const shots: Shot[] = [
	// 616.8 — ДЕНЬ 999: коса под водой, вечер; на краю — вешка «LOW TIDE ROUTE · 30 MI»
	{a: S.d999, in: 'flash', f: ({st, t, u, T}) => {
		const {L} = bay(st, T, {preset: 'sunset_low_back', focusZ: -470, az: 20}); void L;
		cam(st, [BX - SAND_W / 2 - 1, 2.2 + u * 0.6, -478], [BX - SAND_W / 2 - 3.6, 2.4, -470], 40, 0, 0, T);
		stext(st, 'DAY 999', 960, 260, 120 * back(pr(t, 0.05, 0.25)), {color: '#fffdf5'});
	}},
	// 619.0 — в полночь отлив откроет полосу земли
	{a: S.mid, in: 'whipU', f: ({st, t, u, T}) => {
		bay(st, T, {night: true, focusZ: -300, az: 200});
		cam(st, [BX - 40, 60 + u * 10, -520], [BX, 0, 0], 50, 0, 0, T);
		const cx = 1540, cy = 330; st.ov.circle(cx, cy, 110, 110, eOut(pr(t, 0.1, 0.4)), {w: 7}); st.ov.chalk([[cx, cy], [cx, cy - 85]], 1, {w: 8}); st.ov.chalk([[cx, cy], [cx + 4, cy - 70]], 1, {w: 10, color: '#ffe08a'});
		stext(st, '12:00', cx, cy + 170, 80 * back(pr(t, 0.4, 0.2)), {color: '#ffe08a'});
	}},
	// 620.8 — узкая полоска через залив: камера высоко, мел вдоль косы
	{a: S.strip, f: ({st, t, u, T}) => {
		bay(st, T, {night: true, focusZ: 0, az: 200});
		cam(st, [BX + 120, 260 - u * 30, -700], [BX, 0, 200], 50, 0, 0, T);
		const a = P2(st, [BX, 0.2, -600]), b = P2(st, [BX, 0.2, 1400]); st.ov.chalk([a, b], eOut(pr(t, 0.1, 1.4)), {w: 8, color: '#ffe08a'});
	}},
	// 623.4 — ровно на 15 минут: песочные часы мелом
	{a: S.min15, f: ({st, t, T}) => {
		bay(st, T, {night: true, focusZ: -560, az: 200});
		cam(st, [BX + 6, 1.2, -560], [BX - 2, 0.4, -540], 46, 0, 0, T);
		const cx = 1520, cy = 400; st.ov.chalk([[cx - 70, cy - 120], [cx + 70, cy - 120], [cx - 70, cy + 120], [cx + 70, cy + 120], [cx - 70, cy - 120]], eOut(pr(t, 0, 0.5)), {w: 8});
		const k = clamp(t / 2); st.ov.chalk([[cx - 40 * (1 - k), cy - 90 + 70 * k], [cx + 40 * (1 - k), cy - 90 + 70 * k]], 1, {w: 14, color: '#ffe08a'}); st.ov.chalk([[cx - 50 * k, cy + 100], [cx + 50 * k, cy + 100]], 1, {w: 14, color: '#ffe08a'});
		stext(st, '15 MIN', cx, cy + 230, 90 * back(pr(t, 0.3, 0.2)), {color: '#fffdf5'});
	}},
	// 626.0 — 30 миль мокрого песка: длинный телевик вдоль косы
	{a: S.mi30, in: 'whipR', f: ({st, t, u, T}) => {
		bay(st, T, {night: true, focusZ: -200, az: 200});
		cam(st, [BX - 8, 9, -610 + u * 6], [BX, 0.5, -300], 30, 0, 0, T);
		stext(st, '30 MI', 1500, 290, 120 * back(pr(t, 0.3, 0.2)), {color: '#ffe08a'});
	}},
	// 628.2 — Beans успеет, если побежит изо всех сил: она в воде у берега, мел «FLAT OUT»
	{a: S.flat, f: ({st, t, T}) => {
		const {P} = bay(st, T, {night: true, focusZ: -200, az: 200}); herdF(st, P, T, -200, {gait: 0.6, x: 160, y: -8});
		cam(st, [BX + 20, 6, -520], [BX + 160, 25, -200], 44, 0, 0, T);
		stext(st, 'FLAT OUT', 1480, 290, 100 * back(pr(t, 0.4, 0.2)), {color: '#ffe08a'});
	}},
	// 630.9 — её мама уже уходит в воду (долина, дымка: огромный силуэт уходит)
	{a: S.mama, in: 'whipL', f: ({st, u, T}) => {
		st.lightShot('overcast_break', {expo: 0.6, focus: V(6000, 40, 0), az: 200}); const L = useMeridian(st, T); const m = mamaPose(L, 60 + 441.9 - 429 + u * 3, {still: false}); const mp = m.g.getWorldPosition(V(0, 0, 0));
		st.pipe.post.haze = 0.45; st.pipe.post.vig = 0.9; st.pipe.post.setSat = 0.45;
		const b = beansOf(st); b.g.position.set(mp.x + 40, 0, mp.z - 420); b.g.rotation.y = 0; b.update(T, {gait: 0, headUp: 0.35, look: [0, 0.6], blink: blink(T, 4)});
		cam(st, [mp.x + 70, 18, mp.z - 600], [mp.x, 60, mp.z], 46, 0, 0, T);
	}},
	// 632.7 — и Beans ни на шаг от неё не отходит: морда крупно, смотрит вслед
	{a: S.stay, f: ({st, t, T}) => {
		st.lightShot('overcast_break', {expo: 0.6, focus: V(6000, 40, 0), az: 200}); const L = useMeridian(st, T); const m = mamaPose(L, 60 + 441.9 - 429 + 3, {still: false}); const mp = m.g.getWorldPosition(V(0, 0, 0));
		st.pipe.post.haze = 0.4; st.pipe.post.vig = 0.9; st.pipe.post.setSat = 0.45;
		const b = beansOf(st); b.g.position.set(mp.x + 40, 0, mp.z - 420); b.g.rotation.y = 0; b.update(T, {gait: 0, headUp: 0.35, headYaw: Math.sin(t * 2) * 0.05, look: [0, 0.6], blink: blink(T, 4)});
		const hp = b.headPos(); cam(st, [hp.x + 60, hp.y - 6, hp.z + 70], [hp.x, hp.y - 2, hp.z], 40, 0, 0, T);
	}},
	// 635.8 — поднимаешься к себе, открываешь шкаф
	{a: S.closet, in: 'flash', f: ({st, t, T}) => {
		const {R} = room(st, T, [ROOM.wardrobe.x, 1.2, ROOM.wardrobe.z]);
		const k = eOut(clamp(t / 0.9)); R.doorL.rotation.y = -k * 1.9; R.doorR.rotation.y = k * 1.9;
		const c = put(st, 'you3', [RX + ROOM.wardrobe.x + 0.1, 0, ROOM.wardrobe.z + 1.25], {clip: 'Idle_Loop', ct: T, yaw: PI, face: {mouth: 'flat', eye: 'dot', blink: blink(T, 1)},
			pre: (c) => { if (t > 1.6) { const y = c.root.rotation.y; c.arm('R', fwd(y).add(V(0, 0.3, 0)).normalize(), fwd(y).add(V(0, 0.6, 0)).normalize(), eOut(clamp((t - 1.6) / 0.5))); c.hand('R', 'grip'); } }});
		cam(st, [RX + ROOM.wardrobe.x + 1.9, 1.6, ROOM.wardrobe.z + 3.6], [RX + ROOM.wardrobe.x, 1.2, ROOM.wardrobe.z + 0.4], 42, 0, 0, T); void c;
	}},
	// 637.5 — счастливые шорты: крупно, розовые
	{a: ct(637.54), f: ({st, t, T}) => {
		const {R} = room(st, T, [ROOM.wardrobe.x, 1.2, ROOM.wardrobe.z]); R.doorL.rotation.y = -1.9; R.doorR.rotation.y = 1.9;
		const sp = R.shorts.getWorldPosition(V(0, -0.12, 0)); cam(st, [sp.x + 0.35, sp.y + 0.1, sp.z + 1.5 - t * 0.15], [sp.x, sp.y, sp.z], 34, 0, 0, T);
		stext(st, 'LUCKY', 1500, 300, 100 * back(pr(t, 0.3, 0.2)), {color: '#ffe08a'});
	}},
	// 639.7 — когда-то белые (флешбэк, без цвета)
	{a: S.white, in: 'whipD', f: ({st, t, T}) => {
		const {R} = room(st, T, [ROOM.wardrobe.x, 1.2, ROOM.wardrobe.z]); R.doorL.rotation.y = -1.9; R.doorR.rotation.y = 1.9;
		(R.shorts.material as any).color.set('#f8f6f0'); st.pipe.post.setSat = 0.15; st.pipe.post.vig = 0.9;
		const sp = R.shorts.getWorldPosition(V(0, -0.12, 0)); cam(st, [sp.x + 0.35, sp.y + 0.1, sp.z + 1.4], [sp.x, sp.y, sp.z], 34, 0, 0, T);
		stext(st, 'WHITE', 1500, 300, 100 * back(pr(t, 0.2, 0.2)), {color: '#fffdf5'});
	}},
	// 641.1 — брат постирал их со своими красными носками: брат у стиралки, в окошке крутится красное
	{a: S.socks, f: ({st, t, T}) => {
		const {R} = room(st, T, [ROOM.washer.x, 0.6, ROOM.washer.z]); (R.shorts.material as any).color.set('#f28ab0');
		const b = put(st, 'bro', [RX + ROOM.washer.x + 1.1, 0, ROOM.washer.z + 0.2], {clip: 'Idle_Loop', ct: T, yaw: -PI / 2, s: 0.92, face: {mouth: 'smirk', eye: 'half', blink: blink(T, 3)},
			pre: (c) => { const y = c.root.rotation.y; c.arm('R', fwd(y).add(V(0, -0.6, 0)).normalize(), fwd(y).add(V(0, 0.2, 0)).normalize()); c.hand('R', 'pinky'); }});
		const sock = propOf(st, 'sock15', () => { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.06), new THREE.MeshToonMaterial({color: '#d8283a'})); a.position.y = -0.12; g.add(a); const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.14), new THREE.MeshToonMaterial({color: '#d8283a'})); f.position.set(0, -0.22, 0.06); g.add(f); return g; });
		const h = b.gripPos('R'); sock.position.set(h.x, h.y - 0.02, h.z); sock.rotation.set(0, b.root.rotation.y, Math.sin(T * 6) * 0.25);
		cam(st, [RX + ROOM.washer.x + 2.6, 1.3, ROOM.washer.z + 2.2], [RX + ROOM.washer.x + 0.7, 0.9, ROOM.washer.z + 0.1], 44, 0, 0, T);
		const q = P2(st, [RX + ROOM.washer.x + 0.36, 0.45, ROOM.washer.z]); for (let i = 0; i < 3; i++) { const a0 = T * 6 + i * 2.1; st.ov.circle(q[0] + Math.cos(a0) * 14, q[1] + Math.sin(a0) * 14, 8, 8, 1, {w: 6, color: '#ff4a5a', seed: i}); }
		stext(st, 'WHITE + RED = PINK', 960, 240, 80 * back(pr(t, 0.5, 0.2)), {color: '#ff9ac8'});
	}},
	// 643.7 — ДЕНЬ 1000: на старте косы, белая футболка, розовые шорты; вода отступила
	{a: S.d1000, in: 'flash', f: ({st, t, u, T}) => {
		const {P} = bay(st, T, {preset: 'sunset_side_long', focusZ: -598}); void P;
		const c = put(st, 'you', [BX, 0, -598], {clip: 'Idle_Loop', ct: T, yaw: 0, face: {...FACES.determined, blink: blink(T, 1)}});
		cam(st, [BX + 0.6, 0.5, -604 + u * 0.8], [BX, 1.0, -597], 40, 0, 0, T); void c;
		stext(st, 'DAY 1000', 460, 260, 120 * back(pr(t, 0.05, 0.25)), {color: '#fffdf5'});
	}},
	// 645.3 — ты начинаешь бежать: первые шаги по мокрому песку, брызги
	{a: S.start, f: ({st, t, T}) => {
		bay(st, T, {focusZ: -596});
		const z = -598 + t * t * 2.2; const c = put(st, 'you', [BX, 0, z], {clip: 'Jog_Fwd_Loop', ct: T * 1.3, yaw: 0, face: {...FACES.determined}});
		const fl = c.bones['foot_l'].getWorldPosition(V(0, 0, 0)); cam(st, [BX + 1.6, 0.3, z - 0.6], [BX, 0.25, z + 0.3], 38, 0, 0, T);
		st.ov.splash(V(fl.x, 0.05, fl.z), (t * 1.6) % 0.6, {size: 0.3, n: 8, seed: Math.floor(t * 1.6)});
	}},
	// 646.5 — три шага. пауза. ещё три: мел считает
	{a: S.three, in: 'whipR', f: ({st, t, T}) => {
		bay(st, T, {focusZ: -590});
		const ph = (t % 1.9); const moving = ph < 1.0; const z = -592 + Math.floor(t / 1.9) * 3 + Math.min(ph, 1) * 3;
		const c = put(st, 'you', [BX, 0, z], {clip: moving ? 'Jog_Fwd_Loop' : 'Idle_Loop', ct: moving ? T * 1.6 : T, yaw: 0, face: {...FACES.determined}});
		const hp = c.headPos(); cam(st, [hp.x + 3.2, 1.2, z + 0.4], [hp.x, 0.9, z + 0.4], 44, 0, 0, T);
		const n = Math.min(6, Math.floor((t % 1.9) / 0.33) + 1 + Math.floor(t / 1.9) * 3); for (let i = 0; i < n; i++) { const gx = 1380 + i * 60 + (i >= 3 ? 70 : 0); st.ov.chalk([[gx, 250], [gx, 340]], 1, {w: 10, color: '#ffe08a', seed: i}); }
		if (ph >= 1.0 && n === 3) stext(st, '…', 1640, 290, 90, {color: '#fffdf5'});
	}},
	// 649.5 — тот же дурацкий ритм, что в первый день под землёй (сепия: тоннель, ты-толстяк)
	{a: S.same, in: 'zoom', f: ({st, t, T}) => {
		st.lightShot('room_lamp_warm', {focus: V(15000, 1, 10), az: 0}); useTunnel(st, T); st.pipe.post.setSat = 0.2; st.pipe.post.vig = 0.95;
		const ph = (t % 1.9); const moving = ph < 1.0; const z = 6 + Math.floor(t / 1.9) * 2 + Math.min(ph, 1) * 2;
		const c = put(st, 'you2', [15000 - 1, 0, z], {clip: moving ? 'Jog_Fwd_Loop' : 'Idle_Loop', ct: moving ? T * 1.3 : T, yaw: 0, face: {...FACES.strain, sweat: 3}});
		cam(st, [15000 + 2.4, 1.3, z + 3.2], [15000 - 1, 1.0, z], 44, 0, 0, T); void c;
	}},
	// 651.0 — когда три шага — всё, на что тебя хватало: ты-толстяк на коленях, ладони в бетон
	{a: S.under, f: ({st, t, T}) => {
		st.lightShot('room_lamp_warm', {focus: V(15000, 1, 10), az: 0}); useTunnel(st, T); st.pipe.post.setSat = 0.2; st.pipe.post.vig = 0.95;
		const c = put(st, 'you2', [15000 - 1, 0, 12], {clip: 'Crouch_Idle_Loop', ct: T * 0.4, yaw: 0.3, face: {...FACES.strain, eye: 'closed', sweat: 4, mouth: 'open'}});
		const hp = c.headPos(); cam(st, [hp.x + 1.6, hp.y + 0.1, hp.z + 1.6], [hp.x, hp.y - 0.2, hp.z], 38, 0, 0, T); keepHead(st, c, 0.12);
		stext(st, '3', 1560, 300, 160 * back(pr(t, 0.4, 0.2)), {color: '#ffe08a'});
	}},
	// 655.4 — в миле от берега шесть огромных ног меняют направление
	{a: S.turn, in: 'whipL', f: ({st, t, T}) => {
		const {P} = bay(st, T, {focusZ: -300, az: 40}); const yaw = lerp(PI / 2, 0.15, eIO(clamp(t / 3)));
		P.beans.g.visible = true; P.beans.g.position.set(-650, -8, -300); P.beans.g.rotation.set(0, yaw, 0); P.beans.update(T, {gait: 0.35, headUp: 0.2, look: [0, 0.4], blink: blink(T, 4), stride: 70});
		cam(st, [BX + 6, 2, -560], [BX - 650, 25, -300], 34, 0, 0, T);
		stext(st, '1 MI', 1500, 280, 90 * back(pr(t, 0.3, 0.2)), {color: '#fffdf5'});
		[[0, 1], [1, 1], [2, 1], [0, -1], [1, -1], [2, -1]].slice(0, Math.floor(clamp(t / 2) * 6)).forEach(([i, s], j) => { const kp = P.beans.kneePos(i, s); const q = P2(st, [kp.x, 0, kp.z]); st.ov.circle(q[0], q[1], 26, 16, 1, {w: 5, color: '#ffe08a', seed: j}); });
	}},
	// 659.4 — «вот и она»: низко с песка, Beans идёт к косе, из-под ног вода
	{a: S.comes, f: ({st, t, T}) => {
		const {P} = bay(st, T, {focusZ: -560, az: 40}); herdF(st, P, T, -900 + t * 70, {gait: 0.55, x: -60, y: -5, headUp: 0.25});
		cam(st, [BX + 3, 3.0, -575], [BX - 40, 26, -820], 46, 0, 0.004, T);
	}},
	// 660.4 — у края песка ждут три полицейских мотоцикла
	{a: S.bikes, in: 'whipR', f: ({st, t, T}) => {
		const {P} = bay(st, T, {focusZ: -560}); bike(P, 0, [BX + 6, 0, -560], -0.4); bike(P, 1, [BX + 8, 0, -556], -0.4);
		const m = P.motos[0]; m.g.visible = true; m.g.position.set(10, 0, -552); m.g.rotation.set(0, -0.4, 0); m.update(0, 0);
		cam(st, [BX + 2, 1.4, -566], [BX + 8, 0.8, -556], 40, 0, 0, T);
		stext(st, '3', 1560, 290, 140 * back(pr(t, 0.4, 0.2)), {color: '#ffe08a'});
	}},
	// 663.2 — Dash берёт первый, не спрашивая: сидит на нём, коп машет вслед
	{a: S.borrow, f: ({st, t, T}) => {
		const {P} = bay(st, T, {focusZ: -560}); bike(P, 1, [BX + 8, 0, -556], -0.4);
		const m0 = P.motos[0]; m0.g.visible = true; m0.g.position.set(10, 0, -552); m0.g.rotation.set(0, -0.4, 0);
		const w = bike(P, 0, [BX + 6 - t * 1.5, 0, -560 + t * 4], -0.25 + t * 0.1);
		void w; mountDash(st, P.wrecks[0], T, {mouth: 'grin', eye: 'dot', blink: blink(T, 2)});
		put(st, 'town', [BX + 9, 0, -561], {clip: 'Idle_Rail_Call', ct: T, yaw: -0.8, face: {...FACES.shocked}});
		cam(st, [BX + 1.5, 1.5, -566], [BX + 6, 1.0, -558], 42, 0, 0, T);
	}},
	// 665.3 — ты вылетаешь на песок на 120 милях
	{a: S.s120, in: 'zoom', f: ({st, t, T}) => {
		const {tl} = bay(st, T); const c = runner(st, tl, {...FACES.determined, blink: blink(T, 1)}, 1.3);
		const z = c.root.position.z; cam(st, [BX - 4.5, 1.0, z - 4 + t], [BX, 1.0, z + 1], 46, 0, 0.01, T);
		const q = P2(st, W(c.headPos())); st.ov.speed(q[0], q[1], 0.9, {n: 34, inner: 220}); speedo(st, lerp(60, 120, eOut(clamp(t / 1))));
	}},
	// 668.3 — за тобой Beans может и 130: стрелка дальше
	{a: S.s130, f: ({st, t, T}) => {
		const {P, tl} = bay(st, T, {az: 40}); const c = runner(st, tl); herdF(st, P, T, c.root.position.z - 260, {gait: 0.6});
		const z = c.root.position.z; cam(st, [BX + 10, 6, z - 30], [BX, 25, z - 220], 44, 0, 0.006, T);
		speedo(st, lerp(120, 130, eOut(clamp(t / 1.2))));
	}},
	// 671.0 — «О, это что-то новое»: лицо героя, бровь вверх
	{a: S.newT, in: 'whipL', f: ({st, T}) => {
		const {tl} = bay(st, T); const c = runner(st, tl, {mouth: 'o', eye: 'wide', brow: 0.6, browAsym: 0.4, blink: 0});
		const hp = c.headPos(); cam(st, [hp.x - 1.0, hp.y, hp.z + 1.4], [hp.x, hp.y - 0.05, hp.z], 34, 0, 0.004, T); keepHead(st, c, 0.1);
	}},
	// 672.4 — Dash подъезжает сбоку на мотоцикле
	{a: S.along, f: ({st, t, T}) => {
		const {L, tl} = bay(st, T); const hc = runner(st, tl); const {c} = rider(st, L, tl, dashFace(tl), {gap: lerp(6, 1.6, eOut(clamp(t / 1.4)))});
		const a = hc.headPos(), b = c.headPos(); cam(st, [BX - 5.4, 1.3, (a.z + b.z) / 2 + 1], [(a.x + b.x) / 2, 1.15, (a.z + b.z) / 2], 40, 0, 0.008, T);
	}},
	// 674.7 — «Малыш, оглянись!»: Dash кричит и тычет назад
	{a: S.kid, in: 'whipR', f: ({st, t, T}) => {
		const {L, tl} = bay(st, T); runner(st, tl); const {c} = rider(st, L, tl, dashFace(tl, 1), {gap: 1.6, point: eOut(clamp(t / 0.4))});
		const hp = c.headPos(); cam(st, [hp.x + 0.4, hp.y + 0.1, hp.z + 1.9], [hp.x, hp.y - 0.05, hp.z], 36, 0, 0.01, T); keepHead(st, c, 0.1);
	}},
	// 676.3 — ты знаешь, что сзади: спокойная полуулыбка
	{a: S.know, f: ({st, T}) => {
		const {tl} = bay(st, T); const c = runner(st, tl, {mouth: 'smirk', eye: 'half', brow: -0.2, blink: blink(T, 1)});
		const hp = c.headPos(); cam(st, [hp.x + 0.3, hp.y, hp.z + 1.6], [hp.x, hp.y - 0.05, hp.z], 34, 0, 0.004, T); keepHead(st, c, 0.1);
	}},
	// 677.8 — ты сам её туда поставил: камера взлетает — за героем Beans
	{a: S.put_, in: 'whipU', f: ({st, t, T}) => {
		const {P, tl} = bay(st, T, {az: 40}); const c = runner(st, tl); const z = c.root.position.z; herdF(st, P, T, z - 240, {gait: 0.6, headUp: 0.25});
		const k = eIO(clamp(t / 1.0)); cam(st, [BX + 2, lerp(1.4, 12, k), z + lerp(3, 14, k)], [BX, lerp(1.2, 30, k), z - lerp(2, 200, k)], 50, 0, 0.004, T);
	}},
	// 679.1 — чего ты не знаешь: она привела друзей — из волн поднимаются спины малышей
	{a: S.friends, f: ({st, t, T}) => {
		const {P, tl} = bay(st, T, {az: 40}); const c = runner(st, tl); const z = c.root.position.z; herdF(st, P, T, z - 240, {gait: 0.6, n: Math.floor(lerp(3, 17, eOut(clamp(t / 2))))});
		cam(st, [BX + 30, 60, z + 40], [BX, 0, z - 420], 46, 0, 0, T);
	}},
	// 682.2 — 17 малышей: сверху, мел считает
	{a: S.b17, in: 'flash', f: ({st, t, T}) => {
		const {P, tl} = bay(st, T, {az: 40}); const c = runner(st, tl); const z = c.root.position.z; herdF(st, P, T, z - 240, {gait: 0.6, n: 17});
		cam(st, [BX + 10, 520, z - 420], [BX, 0, z - 470], 50, 0, 0, T);
		stext(st, `${Math.min(17, Math.floor(1 + t * 16))}`, 1560, 300, 150, {color: '#ffe08a'});
	}},
	// 683.3 — каждый детёныш стада идёт за единственным ребёнком, который знает дорогу: стрелка-мел от стада к крошечному герою
	{a: S.every, f: ({st, t, T}) => {
		const {P, tl} = bay(st, T, {az: 40}); const c = runner(st, tl); const z = c.root.position.z; herdF(st, P, T, z - 240, {gait: 0.6, n: 17});
		cam(st, [BX - 40, 180, z - 560], [BX, 0, z - 100], 50, 0, 0, T);
		const a = P2(st, [BX, 0, z - 380]), b = P2(st, [BX, 0, z]); st.ov.chalk([a, b], eOut(pr(t, 0.2, 1.2)), {w: 9, color: '#ffe08a'}); st.ov.circle(b[0], b[1], 30, 30, eOut(pr(t, 1.2, 0.3)), {w: 6, color: '#ffe08a'});
		stext(st, '1 KID', b[0] + 150, b[1] - 80, 70 * back(pr(t, 1.4, 0.2)), {color: '#fffdf5'});
	}},
	// 687.8 — первый мотоцикл исчезает под ногой: колено, удар, брызги
	{a: S.foot, in: 'whipD', f: ({st, t, T}) => {
		const {P, tl} = bay(st, T, {az: 40}); const z = heroZ(tl) - 120;
		herdF(st, P, T, z - 40, {gait: 0.6, x: 20}); const kp = P.beans.kneePos(0, -1);
		const k = clamp(t / 0.9); const w = bike(P, 0, [kp.x + 8, k < 1 ? 0 : -0.5, kp.z + 10], 0, k < 1 ? 0 : 1.2); w.scale.set(1, k < 1 ? 1 : 0.35, 1);
		cam(st, [kp.x + 30, 3, kp.z + 40], [kp.x + 6, 6, kp.z + 8], 50, 0, k >= 1 ? 0.04 * Math.exp(-(t - 0.9) * 6) : 0, T);
		if (k >= 1) { st.ov.splash(V(kp.x + 8, 0.4, kp.z + 10), t - 0.9, {size: 1.6, n: 20, seed: 3}); stext(st, 'CRUNCH', 1500, 300, 100 * back(pr(t, 0.95, 0.15)), {color: '#fffdf5'}); }
		const d = put(st, 'dash', [kp.x + 12 + t * 2, 0, kp.z + 18 + t * 10], {clip: k < 1 ? 'Driving_Loop' : 'Jump_Loop', ct: T, yaw: 0, face: {...FACES.scared}}); void d;
	}},
	// 690.7 — Dash прыгает на заднее сиденье второго
	{a: S.jump, f: ({st, t, T}) => {
		const {P, tl} = bay(st, T); const z = heroZ(tl) - 20; const w = bike(P, 1, [BX + 3, 0, z + t * 16], 0);
		const k = clamp(t / 0.8); const jz = lerp(z - 4, w.position.z - 0.4, k), jy = Math.sin(k * PI) * 1.4;
		if (k < 1) put(st, 'dash', [BX + lerp(6, 3, k), jy, jz + t * 16], {clip: 'Jump_Loop', ct: T, yaw: 0, face: {...FACES.determined, sweat: 3}});
		else mountDash(st, P.wrecks[1], T, {...FACES.determined, sweat: 3});
		cam(st, [BX - 5, 1.4, w.position.z - 1], [BX + 3, 1.0, w.position.z - 1], 44, 0, 0.008, T);
	}},
	// 691.9 — его забирает волна: моцик уносит, брызги
	{a: S.wave, in: 'whipL', f: ({st, t, T}) => {
		const {P, tl} = bay(st, T); const z = heroZ(tl) - 30; const k = eIn(clamp(t / 1.0));
		const w = bike(P, 1, [BX + SAND_W / 2 + k * 8, -k * 0.8, z], 0, k * 1.3);
		// r8: he stood inside the bike at the cut — he hops off to the camera side, clear of it
		const hop = Math.sin(clamp(t / 0.55) * PI) * 0.4, off = eOut(clamp(t / 0.55));
		put(st, 'dash', [BX + 1.5 - t * 0.8, hop, z - 0.4 - off * 1.0], {clip: t < 0.55 ? 'Jump_Loop' : 'Idle_Loop', ct: T, yaw: -0.4, face: {...FACES.scared, mouth: 'shout'}});
		cam(st, [BX - 4, 1.6, z - 6], [BX + 6, 0.5, z], 46, 0, 0.01, T);
		st.ov.splash(V(w.position.x, 0.2, z), t, {size: 1.8, n: 26, seed: 6}); stext(st, 'SPLOOSH', 1500, 300, 100 * back(pr(t, 0.2, 0.2)), {color: '#bfe6ff'});
	}},
	// 694.4 — к тому времени, как он догоняет тебя на третьем…
	{a: S.third, f: ({st, t, T}) => {
		const {L, tl} = bay(st, T); const hc = runner(st, tl); const {c} = rider(st, L, tl, dashFace(tl), {gap: lerp(8, 1.6, eOut(clamp(t / 1.6)))});
		const z = hc.root.position.z; cam(st, [BX + 4, 1.2, z - 9], [BX, 1.0, z - 2], 44, 0, 0.008, T); void c;
	}},
	// 696.3 — ты бежишь уже 11 минут: секундомер на руле
	{a: S.min11, in: 'zoom', f: ({st, T}) => {
		const {L, tl} = bay(st, T); runner(st, tl); const {m} = rider(st, L, tl, dashFace(tl), {gap: 1.6});
		const sw = m.g.children[m.g.children.length - 1]; const p = V(-0.2, 1.0, 0.42); m.g.localToWorld(p); void sw;
		cam(st, [p.x - 0.05, p.y + 0.18, p.z - 0.32], W(p), 30, 0, 0.004, T);
	}},
	// 697.8 — и белые кольца в пятках почти погасли
	{a: S.rings, f: ({st, t, T}) => {
		const {tl} = bay(st, T); const c = runner(st, tl); const fl = c.bones['foot_l'].getWorldPosition(V(0, 0, 0));
		cam(st, [fl.x - 1.3, 0.35, fl.z - 0.5], [fl.x, 0.2, fl.z], 34, 0, 0.004, T);
		heelRings(st, c, 2, clamp(1 - t / 3) * 0.7 + 0.2);
		stext(st, 'LOW', 1500, 300, 100 * back(pr(t, 0.6, 0.2)), {color: '#ff8a7a'});
	}},
];
function eIn(x: number) { return x * x * x; }
void rgt; void runCt; void eIO;
export const act15: Shot[] = shots.map(driftWrap({})).map(qaWrap);
