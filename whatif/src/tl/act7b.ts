// Акт 7b (101.9–178.2): лестница через 30 футов розовой породы, беговая дорожка, Dash Mercer лицом в луже пота,
// слаш, «С какого года?», рывок ленты — «самая большая беговая дорожка в мире», люк и сухожилие, левое колено,
// три шага, потерянная кроссовка, рекорд 14 минут.
import * as THREE from 'three';
import type {Shot} from './common';
import {put, pr, PI, P2, stext, ry, bracket} from './common';
import {cam, driftWrap} from './drift';
import {qaWrap} from './qa';
import {V, eOut, eIO, eIn, clamp, lerp, back} from '../engine/core';
import {FACES} from '../engine/face';
import type {Stage} from '../engine/stage';
import type {Char} from '../engine/char';
import {keepHead} from '../kit/frame';
import {makeSlushie, makeCereal, makeBowl} from '../film/props';
import {useTunnel, tunParts, belt, tugS, TUN, STAIR, PANEL, TENDON_Y} from '../film/sets/tunnel';
import {useMeridian, mamaPose} from '../film/sets/meridian';
import {useStreet, streetParts, EDGE_X} from '../film/sets/street';
import {ct} from './act2';
import {blink, W, propOf, sitFloor, inHand, say, fwd, rgt} from './beans';

const TX = 15000;
const tw = (x: number, y: number, z: number) => [TX + x, y, z];
/** рывки ленты (время начала) — общая история ленты этого акта */
const TUGS = [140.3, 143.0, 155.7, 157.9, 162.34, 164.9, 165.7, 166.4];
export const beltAt = (T: number, tugs = TUGS) => tugs.reduce((s, t0) => s + (T > t0 ? tugS(T - t0, 0.7, 2.6) : 0), 0);
const lastTug = (T: number, tugs = TUGS) => tugs.reduce((b, t0) => (T > t0 ? T - t0 : b), 99);
function tunnel(st: Stage, T: number, o: {calm?: number; preset?: any; focus?: number[]; az?: number} = {}) {
	st.lightShot(o.preset ?? 'room_lamp_warm', {focus: V(...((o.focus ?? tw(1.5, 1, 0)) as [number, number, number])), az: o.az ?? 0});
	const L = useTunnel(st, T); const P = tunParts(L);
	belt(L, beltAt(T), o.calm ?? 0, T);
	P.panel.rotation.x = 0; P.sweat.visible = true; P.shoe.visible = false; P.tendon.scale.set(1, 1, 1);
	P.lamps.forEach((l) => (l.intensity = (l.userData.i0 ??= l.intensity)));
	st.pipe.post.haze = 0.12; st.pipe.post.hazeNear = 10; st.pipe.post.hazeFar = 140;
	return {L, P};
}
// ---------- Dash ----------
const DL = V(3.4, 0, -2.2);
/** Death01 кончается руками в стороны ≈ bind-поза: сгибаем локти, чтобы страховка не подменила позу на idle */
export const slump = (c: Char) => { c.bend(/^lowerarm_l$/, 0.2, 0.5, 0.6); c.bend(/^lowerarm_r$/, 0.2, -0.5, -0.6); c.bend(/^upperarm_[lr]$/, 0.25, 0, 0); };      // лежит (на обочине у люка)
function dashLie(st: Stage, T: number, face: any = {eye: 'closed', mouth: 'open', sweat: 3}) {
	const c = put(st, 'dash', tw(DL.x, 0, DL.z), {clip: 'Death01', ct: 2.3, yaw: PI * 0.92, face, pre: slump});
	return c;
}
/** сидит на полу обочины лицом к дорожке */
const DS = V(3.7, 0, -2.6);
function dashSit(st: Stage, T: number, face: any, pre?: (c: Char) => void, turn?: number[]) {
	const c = put(st, 'dash', tw(DS.x, 0, DS.z), {clip: 'Sitting_Idle_Loop', ct: T * 0.4, yaw: -PI / 2 + 0.25, face, pre, turn});
	return sitFloor(c, 0.12);
}
/** герой сидит на полу рядом (после падения) */
const YS = V(2.55, 0, -3.6);
function youSit(st: Stage, T: number, face: any, turn?: number[], pre?: (c: Char) => void) {
	const c = put(st, 'you2', tw(YS.x, 0, YS.z), {clip: 'Sitting_Idle_Loop', ct: T * 0.4 + 1, yaw: PI / 2 - 0.35, face, turn, pre});
	return sitFloor(c, 0.12);
}
const slush = (st: Stage) => propOf(st, 'slushT', makeSlushie);
const drinkPre = (k: number) => (c: Char) => { const y = c.root.rotation.y; c.arm('R', ry(-0.25, -0.1, 0.95, y).normalize(), ry(0.25, 0.85, 0.35, y).normalize(), k); c.hand('R', 'grip'); };

const S = {
	stairs: ct(101.86), bottom: ct(106.04), man: ct(108.28), box: ct(110.36), name: ct(112.90), nine: ct(117.12), lie: ct(121.94), water: ct(125.32), hand: ct(126.34),
	drink: ct(127.86), asks: ct(130.50), eight: ct(132.50), year: ct(133.84), morning: ct(134.86), looks: ct(135.66), vol: ct(137.42), train: ct(139.82), moves: ct(143.00),
	ass: ct(144.42), meet: ct(147.04), panel: ct(149.58), cord: ct(151.24), tight: ct(155.12), tendon: ct(159.08), knee: ct(160.16), tug: ct(162.34), ready: ct(163.42),
	steps: ct(164.90), trip: ct(166.56), rec: ct(169.70), fourteen: ct(170.38), who: ct(173.10), gave: ct(174.28), shoe: ct(176.08),
};
const stairPt = (u: number) => V(0.2, (1 - u) * STAIR.rise, TUN.z1 + (1 - u) * STAIR.run);   // u: 0 верх … 1 низ
const shots: Shot[] = [
	// 101.9 — лестница вниз через 30 футов розовой породы: сверху вниз по ступеням, скоба «30 FT»
	{a: S.stairs, in: 'whipD', f: ({st, t, u, T}) => {
		const {L} = tunnel(st, T, {focus: tw(0, 5, 48)});
		const k = eIO(clamp(u * 1.05)); const p = stairPt(lerp(0.12, 0.62, k));
		const c = put(st, 'you2', tw(p.x, p.y, p.z), {clip: 'Walk_Loop', ct: T * 0.75, yaw: PI, face: {mouth: 'o', eye: 'wide', blink: blink(T, 2), brow: 0.5}});
		cam(st, tw(-0.4, STAIR.rise + 1.9, TUN.z1 + STAIR.run + 0.2), [c.root.position.x, p.y + 0.4, p.z - 3.5], 50, 0, 0, T);
		st.ov.chalk([[1560, 250], [1560, 820]], eOut(pr(t, 0.5, 0.8)), {w: 10}); st.ov.chalk([[1520, 780], [1560, 830], [1600, 780]], eOut(pr(t, 1.2, 0.2)), {w: 10});
		stext(st, '30 FT', 1700, 520, 110 * back(pr(t, 0.7, 0.25)), {color: '#fffdf5'});
		void L;
	}},
	// 106.0 — внизу беговая дорожка: раскрытие тоннеля из-за спины
	{a: S.bottom, f: ({st, t, u, T}) => {
		const {L} = tunnel(st, T, {calm: 1});
		const c = put(st, 'you2', tw(0.3, 0, TUN.z1 - 4.5 - u * 1.4), {clip: u < 0.7 ? 'Walk_Loop' : 'Idle_Loop', ct: T * 0.7, yaw: PI, face: {mouth: 'o', eye: 'wide', blink: 0}});
		const hp = c.headPos();
		cam(st, [hp.x + 1.1, hp.y + 0.35, hp.z + 2.6 + t * 0.2], [hp.x - 0.3, 1.5, hp.z - 20], 50, 0, 0, T);
		dashLie(st, T); void L;
	}},
	// 108.3 — на дорожке лежит человек (дальний план, медленный наезд)
	{a: S.man, in: 'zoom', f: ({st, t, u, T}) => {
		tunnel(st, T, {calm: 1});
		const d = dashLie(st, T); const p = d.root.position;
		cam(st, [p.x - 2.2, 1.5 - u * 0.3, p.z + lerp(13, 9, eIO(u))], [p.x, 0.35, p.z], 40, 0, 0, T); void t;
	}},
	// 110.4 — его лицо на каждой коробке хлопьев, с шести лет: коробка DASH FLAKES на кухонном столе, миска, ложка
	{a: S.box, in: 'flash', f: ({st, t, u, T}) => {
		st.lightShot('break_close', {focus: V(9000 + EDGE_X + 7, 1.3, -60), az: -60});
		const L = useStreet(st, T); const P = streetParts(L); P.convoy.forEach((c) => (c.t.g.visible = false)); P.dogs.forEach((d) => (d.visible = false)); P.slush.visible = false;
		const KX = EDGE_X + 7; const tb = L.v(KX - 0.6, 1.29, -60.2);
		const bx = propOf(st, 'cereal1', makeCereal); bx.position.copy(tb).add(V(0.05, 0, 0.25)); bx.rotation.set(0, -PI / 2 + 0.25, 0); bx.scale.setScalar(1.4);
		const bw = propOf(st, 'bowl1', makeBowl); bw.position.copy(tb).add(V(-0.25, 0, -0.25)); bw.scale.setScalar(1.3);
		cam(st, [tb.x - 1.2, tb.y + 0.35, tb.z + 0.55 + u * 0.1], [tb.x + 0.05, tb.y + 0.22, tb.z + 0.2], 36 - u * 4, 0, 0, T);
		stext(st, 'AGE 6', 1500, 300, 110 * back(pr(t, 0.6, 0.2)), {color: '#ffe08a', rot: -0.06}); st.pipe.post.vig = 0.6;
	}},
	// 112.9 — Dash Mercer, олимпийский чемпион, рекордсмен мира: подписи мелом появляются у тела
	{a: S.name, f: ({st, t, T}) => {
		tunnel(st, T, {calm: 1, focus: tw(DL.x, 0.5, DL.z)});
		const d = dashLie(st, T); const p = d.root.position;
		cam(st, [p.x - 3.4, 2.4, p.z + 3.0 - t * 0.15], [p.x - 0.2, 0.3, p.z - 0.4], 44, 0, 0, T);
		const labels: [string, number, number][] = [['DASH MERCER', 0.05, 130], ['OLYMPIC CHAMPION', 1.25, 82], ['WORLD RECORD HOLDER', 2.4, 82]];
		labels.forEach(([s, t0, sz], i) => { const k = back(pr(t, t0, 0.22)); if (k > 0) stext(st, s, 1000, 240 + i * 120, sz * k, {color: i ? '#fffdf5' : '#ffe08a', rot: -0.03}); });
	}},
	// 117.1 — единственный, кто пробежал 100 м быстрее 9 секунд: мел по ленте — 100 M, 8.99 s
	{a: S.nine, in: 'whipR', f: ({st, t, u, T}) => {
		tunnel(st, T, {calm: 1});
		dashLie(st, T);
		cam(st, tw(-2.6, 4.2, 24 - u * 3), tw(0.4, 0, -14), 46, 0, 0, T);
		const pts = [tw(-1.3, 0.03, 10), tw(-1.3, 0.03, -40)];
		const q = [P2(st, pts[0]), P2(st, pts[1])]; st.ov.chalk(q, eOut(pr(t, 0.1, 1.2)), {w: 9, color: '#fffdf5'});
		const qa = P2(st, tw(-1.3, 0.03, -10)); stext(st, '100 M', qa[0] - 150, qa[1] - 30, 100 * back(pr(t, 0.9, 0.2)), {color: '#fffdf5'});
		stext(st, '8.99 s', 1450, 260, 150 * back(pr(t, 2.2, 0.25)), {color: '#ffe08a', rot: -0.05});
		if (t > 2.6) st.ov.chalk([[1270, 350], [1640, 330]], clamp((t - 2.6) * 3), {w: 10, color: '#ffe08a'});
	}},
	// 121.9 — лежит лицом вниз в луже собственного пота (крупно, капли)
	{a: S.lie, in: 'zoom', f: ({st, t, T}) => {
		tunnel(st, T, {calm: 1, focus: tw(DL.x, 0.3, DL.z)});
		const d = dashLie(st, T); const hp = d.headPos();
		cam(st, [hp.x - 1.4, hp.y + 0.35, hp.z + 1.0], [hp.x, hp.y - 0.05, hp.z], 38, 0, 0, T);
		const q = P2(st, W(hp)); st.ov.sweat(q[0] + 40, q[1] - 60, 70, t, {seed: 2}); st.ov.sweat(q[0] - 70, q[1] - 30, 55, t + 0.4, {seed: 5});
		void t;
	}},
	// 125.3 — «Воды»: дрожащая рука поднимается
	{a: S.water, f: ({st, t, T}) => {
		tunnel(st, T, {calm: 1, focus: tw(DL.x, 0.3, DL.z)});
		const k = eOut(pr(t, 0.05, 0.5));
		const d = put(st, 'dash', tw(DL.x, 0, DL.z), {clip: 'Death01', ct: 2.3, yaw: PI * 0.92, face: {eye: 'closed', mouth: 'open', sweat: 3, talk: 0.3},
			pre: (c) => { slump(c); const y = c.root.rotation.y; c.arm('R', ry(-0.3, 0.4 * k - 0.6, 0.5, y).normalize(), ry(-0.1, k, 0.3, y).normalize(), 1); c.hand('R', 'open'); }});
		const hp = d.headPos();
		cam(st, [hp.x - 2.2, hp.y + 0.7, hp.z + 1.3], [hp.x - 0.2, hp.y + 0.25, hp.z], 40, 0, 0, T);
		const q = P2(st, [hp.x, hp.y + 0.3, hp.z]); stext(st, 'water…', q[0] + 140, q[1] - 90, 76 * back(pr(t, 0.2, 0.2)), {color: '#fffdf5'});
	}},
	// 126.3 — ты протягиваешь ему свой слаш (присел)
	{a: S.hand, in: 'whipL', f: ({st, t, T}) => {
		tunnel(st, T, {calm: 1, focus: tw(DL.x, 0.5, DL.z)});
		const k = eOut(pr(t, 0.1, 0.6));
		dashLie(st, T, {eye: 'half', mouth: 'open', sweat: 3});
		const y = put(st, 'you2', tw(DL.x - 1.25, 0, DL.z + 0.6), {clip: 'Crouch_Idle_Loop', ct: T * 0.5, yaw: PI / 2 + 0.3, face: {mouth: 'small', eye: 'dot', brow: 0.4, blink: blink(T, 1)},
			pre: (c) => { const yy = c.root.rotation.y; c.arm('R', ry(-0.2, -0.3, 0.9, yy).normalize(), ry(-0.05, 0.05, 1, yy).normalize(), k); c.hand('R', 'grip'); }});
		inHand(slush(st), y, 'R', -0.06);
		const hp = y.headPos();
		cam(st, [hp.x - 0.8, hp.y + 0.4, hp.z + 2.6], [hp.x + 0.9, 0.5, hp.z - 0.4], 44, 0, 0, T);
	}},
	// 127.9 — выпивает всё до дна, мозг замерзает: сидит, пьёт, ледяные иглы у головы
	{a: S.drink, f: ({st, t, T}) => {
		tunnel(st, T, {calm: 1, focus: tw(DS.x, 0.8, DS.z)});
		const k = eOut(pr(t, 0.05, 0.35)); const fr = clamp((t - 1.6) / 0.4);
		const d = dashSit(st, T, fr > 0 ? {...FACES.strain, eye: 'x', mouth: 'gritted', blink: 0} : {eye: 'closed', mouth: 'pout', blink: 0}, drinkPre(k * (1 - fr * 0.6)));
		const s = slush(st); inHand(s, d, 'R', -0.1); s.rotation.set(0, 0, -1.1 * k * (1 - fr));
		const hp = d.headPos();
		cam(st, [hp.x - 1.9, hp.y + 0.05, hp.z + 0.9], [hp.x, hp.y - 0.15, hp.z], 38, 0, fr > 0 ? 0.01 : 0, T);
		keepHead(st, d, 0.1);
		if (fr > 0) { const q = P2(st, W(hp)); for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i - 3) * 0.36; st.ov.chalk([[q[0] + Math.cos(a) * 120, q[1] + Math.sin(a) * 120], [q[0] + Math.cos(a) * (150 + 60 * fr), q[1] + Math.sin(a) * (150 + 60 * fr)]], fr, {w: 9, color: '#a8e0ff', seed: i}); } }
	}},
	// 130.5 — спрашивает, давно ли ты бегаешь (через твоё плечо)
	{a: S.asks, in: 'whipR', f: ({st, t, T}) => {
		tunnel(st, T, {calm: 1, focus: tw(DS.x, 0.8, DS.z)});
		const d = dashSit(st, T, {mouth: 'smile', eye: 'half', brow: 0.3, talk: 0.55 * Math.abs(Math.sin(T * 9)), blink: blink(T, 2)});
		const y = put(st, 'you2', tw(DL.x - 1.25, 0, DL.z + 0.2), {clip: 'Crouch_Idle_Loop', ct: T * 0.5, yaw: PI / 2 + 0.1, face: {mouth: 'flat', eye: 'dot'}});
		const s = slush(st); inHand(s, d, 'R', -0.1);
		const hp = d.headPos(); const yp = y.headPos();
		cam(st, [yp.x - 1.0, yp.y + 0.25, yp.z + 0.9], [hp.x, hp.y - 0.1, hp.z], 40, 0, 0, T);
		keepHead(st, d, 0.12); void t;
	}},
	// 132.5 — «С восьми где-то» (ты)
	{a: S.eight, f: ({st, t, T}) => {
		tunnel(st, T, {calm: 1, focus: tw(DS.x, 0.8, DS.z)});
		dashSit(st, T, {mouth: 'flat', eye: 'dot', blink: blink(T, 2)});
		const y = put(st, 'you2', tw(DL.x - 1.25, 0, DL.z + 0.2), {clip: 'Crouch_Idle_Loop', ct: T * 0.5, yaw: PI / 2 + 0.1, face: {mouth: 'smile', eye: 'dot', talk: 0.5 * Math.abs(Math.sin(T * 10)), blink: blink(T, 1)}});
		const yp = y.headPos();
		cam(st, [yp.x + 1.8, yp.y + 0.05, yp.z - 0.5], [yp.x, yp.y - 0.1, yp.z], 38, 0, 0, T);
		keepHead(st, y, 0.1); stext(st, '8:00', 1560, 230, 110 * back(pr(t, 0.2, 0.2)), {color: '#fffdf5'});
	}},
	// 133.8 — «Какого года?» (Dash, бровь вверх)
	{a: S.year, in: 'zoom', f: ({st, t, T}) => {
		tunnel(st, T, {calm: 1, focus: tw(DS.x, 0.8, DS.z)});
		const d = dashSit(st, T, {mouth: 'o', eye: 'dot', browAsym: 0.9, brow: 0.3, talk: 0.4 * Math.abs(Math.sin(T * 9))});
		const hp = d.headPos();
		cam(st, [hp.x - 1.5, hp.y - 0.02, hp.z + 0.4], [hp.x, hp.y - 0.08, hp.z], 34, 0, 0, T);
		keepHead(st, d, 0.12); void t;
	}},
	// 134.9 — «Сегодняшнего утра» (ты, ровно)
	{a: S.morning, f: ({st, t, T}) => {
		tunnel(st, T, {calm: 1, focus: tw(DS.x, 0.8, DS.z)});
		dashSit(st, T, {mouth: 'flat', eye: 'dot'});
		const y = put(st, 'you2', tw(DL.x - 1.25, 0, DL.z + 0.2), {clip: 'Crouch_Idle_Loop', ct: T * 0.5, yaw: PI / 2 + 0.1, face: {mouth: 'flat', eye: 'half', talk: 0.4 * Math.abs(Math.sin(T * 9)), blink: 0}});
		const yp = y.headPos();
		cam(st, [yp.x + 1.6, yp.y + 0.02, yp.z - 0.2], [yp.x, yp.y - 0.08, yp.z], 34, 0, 0, T); keepHead(st, y, 0.1); void t;
	}},
	// 135.7 — он смотрит на лестницу: длинная лестница вверх, свет из двери
	{a: S.looks, in: 'whipR', f: ({st, t, u, T}) => {
		tunnel(st, T, {calm: 1, focus: tw(0, 5, 45)});
		const d = dashSit(st, T, {mouth: 'flat', eye: 'dot', brow: 0.6}, undefined, [0, -1.0 * eOut(pr(t, 0.05, 0.4)), 0]);
		const hp = d.headPos();
		if (t < 0.8) cam(st, [hp.x - 1.4, hp.y + 0.1, hp.z - 0.9], [hp.x, hp.y - 0.05, hp.z], 36, 0, 0, T);
		else cam(st, tw(0.2, 1.5, TUN.z1 - 3.5), tw(0, STAIR.rise * 0.8 + u, TUN.z1 + STAIR.run), 46, 0, 0, T);
	}},
	// 137.4 — «Ты спустился сюда добровольно?!»
	{a: S.vol, in: 'zoom', f: ({st, t, T}) => {
		tunnel(st, T, {calm: 1, focus: tw(DS.x, 0.8, DS.z)});
		const d = dashSit(st, T, {...FACES.shocked, sweat: 1, talk: 0.5 * Math.abs(Math.sin(T * 10)), blink: 0}, (c) => { const y = c.root.rotation.y; c.arm('L', ry(0.5, 0.0, 0.85, y).normalize(), ry(0.2, 0.6, 0.8, y).normalize()); c.hand('L', 'open'); });
		const hp = d.headPos();
		cam(st, [hp.x - 1.6, hp.y + 0.0, hp.z + 0.9], [hp.x, hp.y - 0.12, hp.z], 36, 0, 0, T);
		keepHead(st, d, 0.12);
		stext(st, '?!', 1500, 320, 140 * back(pr(t, 0.6, 0.2)), {color: '#ffe08a'}); void hp;
	}},
	// 139.8 — звук, будто товарный поезд в стиральной машине: всё трясётся, пыль со свода
	{a: S.train, in: 'flash', f: ({st, t, T}) => {
		const {P} = tunnel(st, T, {calm: 0});
		const sh = 0.012 * (0.5 + 0.5 * Math.sin(t * 3)) * clamp(t * 3);
		dashSit(st, T, {...FACES.scared, blink: 0}, undefined, [0.2, 0.4, 0]);
		const y = put(st, 'you2', tw(2.1, 0, -3.0), {clip: 'Idle_Loop', ct: T, yaw: PI / 2 + 0.6, face: {...FACES.scared, blink: 0}, turn: [0.3, -0.4, 0]});
		const m = y.headPos();
		cam(st, [m.x - 4.2, 2.2, m.z + 4.5], [m.x + 0.6, 1.2, m.z - 1], 50, 0, sh, T);
		for (let i = 0; i < 4; i++) st.ov.dust(V(TX + (i - 1.5) * 2, TUN.h - 0.5, -3 + (i % 2) * 3), (t * 0.9 + i * 0.3) % 1.4, {n: 10, size: 0.5, life: 1.4, color: '#e8c0b0', seed: i});
		const k = 0.5 + 0.5 * Math.sin(T * 60); P.lamps.forEach((l, i) => (l.intensity = l.userData.i0 * (0.6 + 0.4 * (i % 2 ? k : 1 - k))));
		for (let i = 0; i < 3; i++) { const q = [300 + i * 620, 760 + (i % 2) * 60]; st.ov.chalk([[q[0], q[1]], [q[0] + 40, q[1] - 30], [q[0] + 80, q[1]], [q[0] + 120, q[1] - 30]], 1, {w: 7, seed: i + 10}); }
	}},
	// 143.0 — лента уезжает из-под ног: крупно ноги, рывок
	{a: S.moves, f: ({st, t, T}) => {
		tunnel(st, T, {calm: 0});
		const lt = lastTug(T); const slide = Math.min(0.8, tugS(lt, 0.5, 0.9));
		const y = put(st, 'you2', tw(2.1, 0, -3.0 - slide), {clip: 'Idle_Loop', ct: T, yaw: PI / 2 + 0.6, rx: -0.35 * clamp(lt * 2.5), face: {...FACES.scared, blink: 0}});
		const p = y.root.position;
		cam(st, [p.x - 1.6, 0.35, p.z + 1.2], [p.x, 0.25, p.z - 0.6], 40, 0, lt < 0.5 ? 0.02 : 0, T); void t;
	}},
	// 144.4 — и ты шлёпаешься на пятую точку рядом с ним
	{a: S.ass, in: 'whipD', f: ({st, t, T}) => {
		tunnel(st, T, {calm: 0, focus: tw(3, 0.5, -3)});
		const land = eIn(clamp(t / 0.3));
		dashSit(st, T, {mouth: 'smirk', eye: 'half', brow: -0.2, blink: blink(T, 3)});
		const y = youSit(st, T, t < 0.35 ? {...FACES.scared, blink: 0} : {mouth: 'o', eye: 'x', sweat: 1, blink: 0});
		y.root.position.y += (1 - land) * 0.9; y.sync(1);
		const m = y.headPos();
		cam(st, [m.x - 1.0, 1.05, m.z + 3.0], [m.x + 0.5, 0.65, m.z - 0.3], 42, 0, t > 0.3 && t < 0.6 ? 0.03 : 0, T);
		if (t > 0.3 && t < 0.9) { const q = P2(st, [m.x, 0.15, m.z]); st.ov.impact(q[0], q[1], clamp((0.9 - t) * 2), {star: true, seed: 3}); }
	}},
	// 147.0 — «Знакомься: самая большая беговая дорожка в мире» — общий, табличка, Dash разводит рукой
	{a: S.meet, f: ({st, t, u, T}) => {
		tunnel(st, T, {calm: 0, focus: tw(1, 1, 20)});
		const d = dashSit(st, T, {mouth: 'grin', eye: 'half', talk: 0.4 * Math.abs(Math.sin(T * 9)), blink: blink(T, 2)}, (c) => { const y = c.root.rotation.y; c.arm('L', ry(0.7, 0.3, 0.6, y).normalize(), ry(0.8, 0.4, 0.4, y).normalize(), eOut(pr(t, 0.2, 0.4))); c.hand('L', 'open'); });
		youSit(st, T, {mouth: 'o', eye: 'wide', blink: 0}, [0, -0.6, 0]);
		cam(st, tw(3.6, 2.0 + u * 0.3, -9.5 - u * 1.2), tw(-2.5, 2.4, 6), 52, 0, 0, T); void d;
	}},
	// 149.6 — он поднимает панель в полу
	{a: S.panel, in: 'whipR', f: ({st, t, T}) => {
		const {P} = tunnel(st, T, {calm: 0, focus: tw(PANEL.x, 0.5, PANEL.z)});
		const k = eOut(pr(t, 0.3, 0.8)); P.panel.rotation.x = -1.7 * k;
		const d = put(st, 'dash', tw(PANEL.x - 0.1, 0, PANEL.z + 1.75), {clip: 'Fixing_Kneeling', ct: 0.4 + t * 0.6, yaw: PI, face: {...FACES.determined, blink: blink(T, 2)}});
		youSit(st, T, {mouth: 'o', eye: 'wide', blink: 0}, [0, -0.3, 0]);
		const hp = d.headPos();
		cam(st, [hp.x - 2.4, hp.y + 0.8, hp.z + 1.4], tw(PANEL.x - 0.1, 0.3, PANEL.z), 44, 0, 0, T);
	}},
	// 151.2 — белый жгут толщиной с тоннель метро уходит в темноту (взгляд вниз в шахту)
	{a: S.cord, in: 'whipD', f: ({st, t, u, T}) => {
		const {P} = tunnel(st, T, {calm: 0, focus: tw(PANEL.x, TENDON_Y, PANEL.z)}); P.panel.rotation.x = -1.7;
		cam(st, tw(PANEL.x + 0.3, -0.4 - u * 3.0, PANEL.z + 0.7), tw(PANEL.x - 0.1, TENDON_Y + 0.6, PANEL.z - 0.6), 62, 0, 0, T); void t;
	}},
	// 155.1 — каждые несколько секунд он натягивается, и лента едет назад (жгут дёргается + лента сверху)
	{a: S.tight, f: ({st, t, T}) => {
		const {P} = tunnel(st, T, {calm: 0, focus: tw(PANEL.x, -4, PANEL.z)}); P.panel.rotation.x = -1.7;
		const lt = lastTug(T); const tg = Math.exp(-lt * 3) * clamp(lt * 8);
		P.tendon.scale.set(1 - tg * 0.07, 1, 1 - tg * 0.07);
		cam(st, tw(PANEL.x + 0.3, -2.4, PANEL.z + 0.8), tw(PANEL.x - 0.1, TENDON_Y + 0.6, PANEL.z - 0.5), 60, 0, tg * 0.012, T);
		if (tg > 0.2) { const q = P2(st, tw(PANEL.x, TENDON_Y + 0.62, PANEL.z)); st.ov.chalk([[q[0] - 120, q[1]], [q[0] + 120, q[1]]], 1, {w: 8, seed: Math.floor(T)}); st.ov.chalk([[q[0] + 90, q[1] - 25], [q[0] + 125, q[1]], [q[0] + 90, q[1] + 25]], 1, {w: 8}); }
		void t;
	}},
	// 159.1 — «Это сухожилие»: подпись мелом со стрелкой
	{a: S.tendon, in: 'zoom', f: ({st, t, T}) => {
		const {P} = tunnel(st, T, {calm: 0, focus: tw(PANEL.x, -4, PANEL.z)}); P.panel.rotation.x = -1.7;
		cam(st, tw(PANEL.x + 0.3, -3.0, PANEL.z + 0.8), tw(PANEL.x - 0.1, TENDON_Y + 0.6, PANEL.z - 0.5), 60, 0, 0, T);
		const q = P2(st, tw(PANEL.x, TENDON_Y + 0.62, PANEL.z)); st.ov.chalk([[q[0] + 260, q[1] - 200], [q[0] + 30, q[1] - 20]], eOut(pr(t, 0.05, 0.3)), {w: 9}); st.ov.chalk([[q[0] + 60, q[1] - 70], [q[0] + 30, q[1] - 20], [q[0] + 95, q[1] - 25]], eOut(pr(t, 0.3, 0.2)), {w: 9});
		stext(st, 'TENDON', q[0] + 360, q[1] - 250, 120 * back(pr(t, 0.2, 0.25)), {color: '#fffdf5'});
	}},
	// 160.2 — «Мы сидим прямо над его левым коленом»: снаружи — мама-зверь шагает, стрелка «YOU ARE HERE» к левому переднему колену
	{a: S.knee, in: 'whipL', f: ({st, t, u, T}) => {
		const L0 = useMeridian(st, T); const kp = mamaPose(L0, T).kneePos(0, 1);
		st.lightShot('overcast_break', {focus: kp, az: -60});
		const L = useMeridian(st, T); mamaPose(L, T);
		st.pipe.post.haze = 0.2;
		cam(st, [kp.x + 260, 60 + u * 10, kp.z + 220], [kp.x + 10, kp.y + 30, kp.z - 40], 44, 0, 0, T);
		const q = P2(st, W(kp)); st.ov.chalk([[q[0] + 340, q[1] - 260], [q[0] + 40, q[1] - 30]], eOut(pr(t, 0.1, 0.4)), {w: 10, color: '#ffe08a'}); st.ov.chalk([[q[0] + 70, q[1] - 90], [q[0] + 40, q[1] - 30], [q[0] + 110, q[1] - 40]], eOut(pr(t, 0.45, 0.2)), {w: 10, color: '#ffe08a'});
		stext(st, 'YOU ARE HERE', q[0] + 420, q[1] - 300, 92 * back(pr(t, 0.3, 0.25)), {color: '#ffe08a'});
		st.ov.circle(q[0], q[1], 60, 60, eOut(pr(t, 0.5, 0.4)), {w: 8, color: '#ffe08a'});
	}},
	// 162.3 — ещё рывок: обоих дёргает
	{a: S.tug, in: 'flash', f: ({st, t, T}) => {
		tunnel(st, T, {calm: 0, focus: tw(3, 0.5, -3)});
		const lt = lastTug(T); const j = Math.exp(-lt * 6) * clamp(lt * 10);
		dashSit(st, T, {...FACES.grin, blink: 0}); const y = youSit(st, T, {mouth: 'o', eye: 'wide', blink: 0});
		y.root.position.z -= j * 0.25; y.sync(1);
		const m = y.headPos();
		cam(st, [m.x - 2.4, 1.3, m.z + 2.0], [m.x + 0.6, 0.7, m.z - 0.4], 44, 0, j * 0.04, T); void t;
	}},
	// 163.4 — на этот раз ты готов: стоишь на ленте, полуприсед
	{a: S.ready, f: ({st, t, T}) => {
		tunnel(st, T, {calm: 0.6, focus: tw(1, 1, -4)});
		const y = put(st, 'you2', tw(1.0, 0, -4.2), {clip: 'Crouch_Idle_Loop', ct: T * 0.6, yaw: PI, face: {...FACES.determined, blink: blink(T, 2)}});
		y.root.position.y += 0.18; y.sync(1);
		dashSit(st, T, {mouth: 'smirk', eye: 'half', blink: blink(T, 3)});
		const hp = y.headPos();
		cam(st, [hp.x + 0.6, hp.y + 0.05, hp.z - 2.4], [hp.x, hp.y - 0.25, hp.z], 40, 0, 0, T); keepHead(st, y, 0.1); void t;
	}},
	// 164.9 — три быстрых шага: бег на месте по ленте, мел 1-2-3
	{a: S.steps, in: 'whipR', f: ({st, t, T}) => {
		tunnel(st, T, {calm: 0, focus: tw(1, 1, -4)});
		const y = put(st, 'you2', tw(1.0, 0, -4.2), {clip: 'Sprint_Loop', ct: (T - 164.9) * 1.6, yaw: PI, face: {...FACES.strain, eye: 'dot', blink: 0}});
		const p = y.root.position;
		cam(st, [p.x - 3.6, 1.2, p.z + 0.6], [p.x, 0.9, p.z - 0.3], 42, 0, 0, T);
		['1', '2', '3'].forEach((s, i) => { const k = back(pr(t, 0.15 + i * 0.42, 0.15)); if (k > 0) stext(st, s, 560 + i * 170, 260, 130 * k, {color: '#fffdf5'}); });
	}},
	// 166.6 — спотыкаешься о свои же ноги и каким-то образом теряешь кроссовку
	{a: S.trip, f: ({st, t, T}) => {
		const {P} = tunnel(st, T, {calm: 0, focus: tw(1, 1, -5)});
		const f = clamp(t / 0.6);
		const y = put(st, 'you2', tw(1.0, 0, -4.4 - f * 1.4), {clip: f < 1 ? 'Hit_Knockback' : 'Death01', ct: f < 1 ? f * 0.8 : 2.3, yaw: PI, face: {...FACES.shocked, blink: 0}, pre: f < 1 ? undefined : slump});
		const sh = P.shoe; sh.visible = true; const st2 = clamp((t - 0.15) / 1.4); const sp = V(TX + 1.0 + st2 * 1.5, 0.3 + Math.sin(st2 * PI) * 4.2, -4.0 + st2 * 4.5);
		sh.position.set(sp.x - TX, sp.y, sp.z); sh.rotation.set(st2 * 9, st2 * 4, 0);
		const p = y.root.position;
		cam(st, [p.x - 3.4, 1.6, p.z + 1.6], [p.x + 0.5, 0.9 + st2 * 1.8, p.z + 0.8], 54, 0, t > 0.5 && t < 0.8 ? 0.03 : 0, T);
		if (t > 0.5 && t < 1.1) { const q = P2(st, [p.x, 0.2, p.z - 0.6]); st.ov.impact(q[0], q[1], clamp((1.1 - t) * 2), {star: true, seed: 7}); }
	}},
	// 169.7 — «А какой тут рекорд?» (лёжа, приподнявшись)
	{a: S.rec, in: 'whipL', f: ({st, t, T}) => {
		tunnel(st, T, {calm: 0.4, focus: tw(2.5, 0.5, -3.6)});
		const y = youSit(st, T, {mouth: 'o', eye: 'dot', brow: 0.5, talk: 0.5 * Math.abs(Math.sin(T * 9)), blink: 0}, [0, 0.4, 0]);
		const m = y.headPos();
		{ const f = fwd(y.root.rotation.y), r = rgt(y.root.rotation.y); cam(st, [m.x + f.x * 1.6 + r.x * 0.5, m.y + 0.1, m.z + f.z * 1.6 + r.z * 0.5], [m.x, m.y - 0.1, m.z], 36, 0, 0, T); } keepHead(st, y, 0.1); void t;
	}},
	// 170.4 — «На этой штуке — 14 минут»
	{a: S.fourteen, f: ({st, t, T}) => {
		tunnel(st, T, {calm: 0.4, focus: tw(DS.x, 0.8, DS.z)});
		const d = dashSit(st, T, {mouth: 'smile', eye: 'half', talk: 0.5 * Math.abs(Math.sin(T * 9)), blink: blink(T, 2)});
		const hp = d.headPos();
		cam(st, [hp.x - 1.8, hp.y + 0.1, hp.z + 1.2], [hp.x, hp.y - 0.15, hp.z], 38, 0, 0, T); keepHead(st, d, 0.12);
		stext(st, '14:00', 1500, 260, 160 * back(pr(t, 0.9, 0.25)), {color: '#ffe08a'});
	}},
	// 173.1 — «Чей?»
	{a: S.who, in: 'zoom', f: ({st, t, T}) => {
		tunnel(st, T, {calm: 0.4, focus: tw(2.5, 0.5, -3.6)});
		const y = youSit(st, T, {mouth: 'small', eye: 'dot', brow: 0.3, talk: 0.4 * Math.abs(Math.sin(T * 9)), blink: blink(T, 2)}, [0, 0.5, 0]);
		const m = y.headPos();
		{ const f = fwd(y.root.rotation.y), r = rgt(y.root.rotation.y); cam(st, [m.x + f.x * 1.3 - r.x * 0.4, m.y + 0.05, m.z + f.z * 1.3 - r.z * 0.4], [m.x, m.y - 0.08, m.z], 34, 0, 0, T); } keepHead(st, y, 0.1); void t;
	}},
	// 174.3 — «Ты только что отдал ему слаш»: Dash, ухмылка, пустой стакан
	{a: S.gave, f: ({st, t, T}) => {
		tunnel(st, T, {calm: 0.4, focus: tw(DS.x, 0.8, DS.z)});
		const k = eOut(pr(t, 0.2, 0.4));
		const d = dashSit(st, T, {...FACES.smug, talk: 0.3 * Math.abs(Math.sin(T * 8)), blink: blink(T, 2)}, (c) => { const y = c.root.rotation.y; c.arm('R', ry(-0.3, 0.2, 0.9, y).normalize(), ry(-0.1, 0.9, 0.4, y).normalize(), k); c.hand('R', 'grip'); });
		const s = slush(st); inHand(s, d, 'R', -0.08); s.rotation.set(0, T * 0.5, 0);
		const hp = d.headPos();
		cam(st, [hp.x - 1.9, hp.y + 0.05, hp.z + 0.9], [hp.x, hp.y - 0.1, hp.z], 38, 0, 0, T); keepHead(st, d, 0.12);
	}},
	// 176.1 — кроссовку находишь на полпути вверх по лестнице
	{a: S.shoe, in: 'whipU', f: ({st, t, u, T}) => {
		const {P} = tunnel(st, T, {calm: 1, focus: tw(0, 5, 48)});
		const sp = stairPt(0.5); const n = 26;
		P.shoe.visible = true; P.shoe.position.set(0.4, Math.ceil((sp.y / STAIR.rise) * n) * STAIR.rise / n - 0.12, sp.z + 0.05); P.shoe.rotation.set(0, 0.6, 0);
		const p = stairPt(lerp(0.78, 0.6, eIO(u)));
		const y = put(st, 'you2', tw(-0.3, p.y, p.z), {clip: 'Walk_Loop', ct: T * 0.55, yaw: 0, face: {mouth: 'wavy', eye: 'half', sweat: 2, blink: blink(T, 3)}});
		const cz = p.z - 2.8; cam(st, tw(0.5, ((cz - TUN.z1) / STAIR.run) * STAIR.rise + 1.5, cz), tw(0.2, sp.y + 0.3, sp.z), 48, 0, 0, T); void y; void t;
	}},
];
void fwd; void rgt; void say; void eIn; void TUN;
export const act7b: Shot[] = shots.map(driftWrap({})).map(qaWrap);
