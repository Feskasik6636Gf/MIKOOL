// Акт 12 (429.3–480.7): рекорд 14:01 — и лента обвисает: зверь под Meridian впервые останавливается. Маятники качнулись
// на восток, вода в гавани лезет на набережную, шесть миллионов просыпаются на полу. Тук-тук-тук из-под парка; брат стучит
// в ответ; ответ. К рассвету — трещина по ленте, в ней глаз размером с бассейн. «Поздравляем, девочка». Длинное красивое имя —
// брат зовёт её Beans, к обеду — все.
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
import {useTunnel, tunParts, belt, TUN} from '../film/sets/tunnel';
import {useMeridian, mamaPose, merParts, MAMA} from '../film/sets/meridian';
import {useStreet, streetParts, EDGE_X} from '../film/sets/street';
import {useBay, bayParts, SAND_W} from '../film/sets/bay';
import {useTown, townParts, PARK, parkPt} from '../film/sets/town';
import {ct} from './act2';
import {blink, W, propOf, sitFloor, fwd, rgt, runCt} from './beans';
import {slump} from './act7b';

const TX = 15000;
const tw = (x: number, y: number, z: number) => [TX + x, y, z];
const RUN = V(0.9, 0, -6);
function tunnel(st: Stage, T: number, s: number, calm: number, focus = tw(1, 1, -6), o: {crack?: number; eye?: number} = {}) {
	st.lightShot('room_lamp_warm', {focus: V(focus[0], focus[1], focus[2]), az: 0});
	const L = useTunnel(st, T); const P = tunParts(L);
	belt(L, s, calm, T); P.sweat.visible = false; P.shoe.visible = false; P.panel.rotation.x = 0; P.mattress.position.y = 0.7; P.mattress.position.z = TUN.z0 + 0.35;
	P.lamps.forEach((l) => (l.intensity = (l.userData.i0 ??= l.intensity)));
	P.crack.visible = (o.crack ?? 0) > 0; P.crack.scale.set(1, 1, Math.max(0.01, o.crack ?? 0));
	P.eye.visible = (o.eye ?? 0) > 0;
	st.pipe.post.haze = 0.12; st.pipe.post.hazeNear = 10; st.pipe.post.hazeFar = 140;
	return {L, P};
}
/** мама-зверь: идёт до TS, потом стоит (время «замораживается») */
const TS = 441.9;
const mT = (T: number) => 60 + Math.min(T, TS) - 429;
function meridian(st: Stage, T: number, still: boolean, preset: any = 'overcast_break') {
	const L0 = useMeridian(st, T); const m0 = mamaPose(L0, mT(T), {still});
	st.lightShot(preset, {focus: m0.g.getWorldPosition(V(0, 0, 0)).add(V(0, 60, 0)), az: -60});
	const L = useMeridian(st, T); const m = mamaPose(L, mT(T), {still}); st.pipe.post.haze = 0.2;
	return {L, m};
}
/** настенные часы с маятником (реквизит кухни) */
function makeClock() {
	const g = new THREE.Group();
	const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.4, 0.18), toon('#7a4a2a')); box.position.y = 0; g.add(box);
	const face = new THREE.Mesh(new THREE.CircleGeometry(0.19, 24), toon('#f4ecd8')); face.position.set(0, 0.42, 0.095); g.add(face);
	const win = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.78), toon('#3a2a24')); win.position.set(0, -0.2, 0.092); g.add(win);
	const pend = new THREE.Group(); pend.name = 'pend'; pend.position.set(0, 0.16, 0.1); g.add(pend);
	const rod = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.6, 0.01), toon('#c8a040')); rod.position.y = -0.3; pend.add(rod);
	const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 20), toon('#e8c040', {spec: 0.6} as any)); bob.rotation.x = PI / 2; bob.position.y = -0.6; pend.add(bob);
	return g;
}
const KX = EDGE_X + 7, KZ = -60;
function kitchen(st: Stage, T: number, preset: any = 'room_lamp_warm') {
	st.lightShot(preset, {focus: V(9000 + KX, 1.3, KZ), az: -90});
	const L = useStreet(st, T); const P = streetParts(L); P.convoy.forEach((c) => (c.t.g.visible = false)); P.dogs.forEach((d) => (d.visible = false)); P.slush.visible = false;
	return {L};
}
const nightPark = (st: Stage, T: number, focus: number[]) => { st.lightShot('overcast_break', {expo: 0.55, focus: V(focus[0], focus[1], focus[2]), az: 200}); const L = useTown(st, T); townParts(L).splash.visible = false; st.pipe.post.vig = 0.9; st.pipe.post.setSat = 0.6; return L; };
const KNOCK = [455.0, 455.8, 456.6];
const ANS = [460.2, 460.55, 460.9];
const knockAmt = (T: number, ts: number[]) => ts.reduce((a, t0) => Math.max(a, T >= t0 ? Math.exp(-(T - t0) * 7) : 0), 0);

const S = {
	rec: ct(429.30), clock: ct(432.38), wait: ct(434.52), slack: ct(436.74), first: ct(439.48), stops: ct(441.86), pend: ct(445.00), harbor: ct(447.60),
	wake: ct(450.24), knock: ct(452.60), back_: ct(457.48), ans: ct(460.12), crack: ct(461.42), through: ct(464.32), eye: ct(465.90), girl: ct(469.28),
	name: ct(471.42), beans: ct(476.18), all: ct(478.08),
};
const shots: Shot[] = [
	// 429.3 — тем же вечером ты бьёшь рекорд Dash на ленте
	{a: S.rec, in: 'flash', f: ({st, t, T}) => {
		tunnel(st, T, 400 + t * 4.5, 0.6);
		const c = put(st, 'you3', tw(RUN.x, 0, RUN.z), {clip: 'Jog_Fwd_Loop', ct: runCt(T, 4.5), yaw: PI, face: {...FACES.determined, sweat: 2, blink: blink(T, 1)}});
		put(st, 'dash', tw(3.4, 0, -3.8), {clip: 'Idle_FoldArms_Loop', ct: T, yaw: -PI / 2 - 0.4, face: {mouth: 'flat', eye: 'dot', brow: 0.3, blink: blink(T, 2)}});
		const p = c.root.position; cam(st, [p.x - 4.2, 1.6, p.z + 4.6], [p.x + 0.8, 1.1, p.z + 0.6], 46, 0, 0, T);
		const sec = Math.floor(lerp(13 * 60 + 52, 14 * 60, clamp(t / 2.6))); stext(st, `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`, 1540, 280, 130, {color: '#fffdf5'});
	}},
	// 432.4 — 14 минут 1 секунда
	{a: S.clock, in: 'zoom', f: ({st, t, T}) => {
		tunnel(st, T, 412 + t * 4.5, 0.6, tw(3.4, 1, -4));
		const d = put(st, 'dash', tw(3.4, 0, -3.8), {clip: 'Idle_Loop', ct: T, yaw: -PI / 2 - 0.4, face: t > 0.6 ? {...FACES.jawdrop, blink: 0} : {mouth: 'flat', eye: 'dot'},
			pre: (c) => { const y = c.root.rotation.y; c.arm('R', ry(-0.35, -0.3, 0.9, y).normalize(), ry(0.4, 0.5, 0.75, y).normalize()); c.hand('R', 'grip'); }});
		const hp = d.headPos(); cam(st, [hp.x - 1.9, hp.y - 0.1, hp.z - 1.1], [hp.x, hp.y - 0.3, hp.z], 38, 0, 0, T); keepHead(st, d, 0.1);
		stext(st, t < 0.6 ? '14:00' : '14:01', 1540, 290, 150 * (t > 0.6 ? back(pr(t, 0.6, 0.2)) : 1), {color: t > 0.6 ? '#ffe08a' : '#fffdf5'});
	}},
	// 434.5 — ждёшь, что пол швырнёт тебя в матрас…
	{a: S.wait, f: ({st, t, T}) => {
		tunnel(st, T, 420 + t * 4.5, 0.8);
		const c = put(st, 'you3', tw(RUN.x, 0, RUN.z), {clip: 'Jog_Fwd_Loop', ct: runCt(T, 4.5), yaw: PI, face: {...FACES.determined, look: [0, -0.6], sweat: 2, blink: 0}});
		const p = c.root.position; cam(st, [p.x + 0.6, 1.4, p.z + 3.4], [p.x, 1.1, TUN.z0 + 1], 44, 0, 0, T); void t;
	}},
	// 436.7 — …а вся дорожка провисает: лента обмякла, ты бежишь на месте, растерянно
	{a: S.slack, in: 'whipD', f: ({st, t, T}) => {
		const {P} = tunnel(st, T, 430, 1);
		P.lamps.forEach((l) => (l.intensity = l.userData.i0 * 0.75));
		const stop = eOut(clamp(t / 1.0));
		const c = put(st, 'you3', tw(RUN.x, 0, RUN.z), {clip: stop < 1 ? 'Jog_Fwd_Loop' : 'Idle_Loop', ct: runCt(T, 4.5 * (1 - stop)), yaw: PI, face: {...FACES.worried, blink: 0}, turn: [0, 0.3 * stop, 0]});
		const p = c.root.position; cam(st, [p.x - 3.6, 1.6, p.z + 3.2], [p.x, 0.8, p.z - 1], 46, 0, 0, T);
		stext(st, '?', 1560, 300, 150 * back(pr(t, 1.2, 0.2)), {color: '#ffe08a'});
	}},
	// 439.5 — впервые за всю историю наблюдений…
	{a: S.first, f: ({st, t, T}) => {
		const {m} = meridian(st, T, false);
		const p = m.g.getWorldPosition(V(0, 0, 0)); st.pipe.post.haze = 0.12; cam(st, [p.x + 300, 30 + t * 2, p.z + 280], [p.x, 60, p.z + 20], 44, 0, 0, T);
		stext(st, 'RECORDED HISTORY', 960, 250, 90 * back(pr(t, 0.4, 0.25)), {color: '#fffdf5'});
	}},
	// 441.9 — …зверь под Meridian останавливается: нога зависла и опустилась, пыль
	{a: S.stops, in: 'whipR', f: ({st, t, T}) => {
		const {m} = meridian(st, T, T > TS);
		const k = m.kneePos(0, 1); cam(st, [k.x + 160, 18, k.z + 140], [k.x, 25, k.z - 20], 44, 0, t < 0.6 ? 0.012 : 0, T);
		if (t > 0.1) st.ov.dust(V(k.x, 0.5, k.z), (t - 0.1) * 0.8, {n: 14, size: 20, radius: 40, seed: 7, life: 2.2});
		stext(st, 'STOP', 1540, 280, 130 * back(pr(t, 0.5, 0.2)), {color: '#ffe08a'});
	}},
	// 445.0 — все маятники города качнулись на восток (и застыли)
	{a: S.pend, in: 'flash', f: ({st, t, T}) => {
		kitchen(st, T);
		const ck = propOf(st, 'clock12', makeClock); const L0 = useStreet(st, T); const wp = L0.v(KX + 3.35, 2.2, KZ + 1.6); ck.position.copy(wp); ck.rotation.set(0, -PI / 2, 0);
		const pend = ck.getObjectByName('pend')!; const sw = t < 0.5 ? Math.sin(T * 4) * 0.25 : lerp(Math.sin(445.5 * 4) * 0.25, 0.42, eOut(clamp((t - 0.5) / 0.6)));
		pend.rotation.z = sw;
		cam(st, [wp.x - 2.2, wp.y - 0.1, wp.z + 0.4], [wp.x, wp.y - 0.1, wp.z], 36, 0, 0, T);
		if (t > 0.9) { st.ov.chalk([[1380, 300], [1680, 300]], eOut(pr(t, 0.9, 0.3)), {w: 12, color: '#ffe08a'}); st.ov.chalk([[1630, 260], [1685, 300], [1630, 340]], eOut(pr(t, 1.2, 0.2)), {w: 12, color: '#ffe08a'}); stext(st, 'EAST', 1530, 400, 90, {color: '#ffe08a'}); }
	}},
	// 447.6 — вода в гавани лезет на набережную
	{a: S.harbor, f: ({st, t, T}) => {
		st.lightShot('overcast_break', {focus: V(3000, 0, 0), az: -40}); const L = useBay(st, T); const B = bayParts(L);
		B.beans.g.visible = false; B.babies.forEach((b) => (b.g.visible = false)); B.motos.forEach((m) => (m.g.visible = false)); B.wrecks.forEach((w) => (w.visible = false));
		const fl = propOf(st, 'flood12', () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(40, 300), toon('#5aa8d0', {transparent: true, opacity: 0.9, rim: 0} as any)); m.rotation.x = -PI / 2; return m; });
		const y = lerp(-0.3, 0.35, eIO(clamp(t / 2.2))); fl.position.set(3000 + SAND_W / 2 + 14 - eIO(clamp(t / 2.2)) * 16, y, 0);
		cam(st, [3000 - 4, 1.3, -14], [3000 + SAND_W / 2 + 3, 0.2, 4], 46, 0, 0, T);
		st.ov.splash(V(3000 + SAND_W / 2 - eIO(clamp(t / 2.2)) * 16, 0.3, 2), (t * 0.9) % 1, {size: 1.2, n: 14, seed: 3});
		st.ov.chalk([[1560, 780], [1560, 480]], eOut(pr(t, 0.4, 0.4)), {w: 12}); st.ov.chalk([[1520, 520], [1560, 470], [1600, 520]], eOut(pr(t, 0.8, 0.2)), {w: 12});
	}},
	// 450.2 — шесть миллионов человек просыпаются на полу: ты и брат слетели с кроватей
	{a: S.wake, in: 'whipD', f: ({st, t, T}) => {
		kitchen(st, T, 'room_blinds'); const L0 = useStreet(st, T);
		const p1 = L0.w(KX + 1.0, 0.5, KZ - 0.8), p2 = L0.w(KX + 0.2, 0.5, KZ + 1.2);
		put(st, 'you3', p1, {clip: 'Death01', ct: 2.3, yaw: 1.2, pre: slump, face: {mouth: 'o', eye: t > 0.6 ? 'wide' : 'closed', blink: 0}});
		put(st, 'bro', p2, {clip: 'Death01', ct: 2.3, yaw: -2.2, s: 0.92, pre: slump, face: {mouth: 'o', eye: t > 0.9 ? 'wide' : 'closed', blink: 0}});
		cam(st, [p1[0] + 1.6, 2.0, p1[2] + 1.4], [(p1[0] + p2[0]) / 2, 0.2, (p1[2] + p2[2]) / 2], 50, 0.1, 0, T);
		stext(st, '6,000,000', 1500, 280, 120 * back(pr(t, 0.3, 0.25)), {color: '#fffdf5'});
	}},
	// 452.6 — и откуда-то из-под парка что-то стучит три раза: ночь, фонарь, земля вздрагивает
	{a: S.knock, f: ({st, t, T}) => {
		const L = nightPark(st, T, [12000 + PARK.x, 0.5, PARK.z]);
		const gp = L.w(PARK.x, 0, PARK.z + 6);
		const kk = knockAmt(T, KNOCK);
		cam(st, [gp[0] + 6, 1.4, gp[2] + 9], [gp[0], 0.2, gp[2]], 44, 0, kk * 0.025, T);
		KNOCK.forEach((t0, i) => { if (T >= t0) { const k = clamp((T - t0) / 0.25); stext(st, 'KNOCK', 560 + i * 400, 300 + (i % 2) * 60, 110 * back(k), {color: '#ffe08a', rot: (i - 1) * 0.08}); } });
		if (kk > 0.05) st.ov.dust(V(gp[0], 0.05, gp[2]), (1 - kk) * 0.8, {n: 10, size: 0.7, seed: Math.floor(T * 3)});
		void t;
	}},
	// 457.5 — брат стучит в ответ: на коленях, кулаком по земле
	{a: S.back_, in: 'whipL', f: ({st, t, T}) => {
		const L = nightPark(st, T, [12000 + PARK.x, 0.5, PARK.z]);
		const gp = L.w(PARK.x, 0, PARK.z + 6);
		const hit = Math.abs(Math.sin(t * 7)) ;
		const b = put(st, 'bro', [gp[0] + 0.6, 0, gp[2] + 0.4], {clip: 'Fixing_Kneeling', ct: 0.5 + hit * 0.3, yaw: PI + 0.5, s: 0.92, face: {mouth: 'smile', eye: 'dot', brow: 0.4, blink: blink(T, 2)}});
		put(st, 'you3', [gp[0] - 0.9, 0, gp[2] + 1.2], {clip: 'Idle_Loop', ct: T, yaw: PI - 0.6, face: {...FACES.worried, blink: 0}});
		const hp = b.headPos(); cam(st, [hp.x + 1.4, 0.9, hp.z + 2.6], [hp.x - 0.3, 0.5, hp.z - 0.2], 42, 0, 0, T);
		[0.25, 0.7, 1.15].forEach((t0, i) => { if (t > t0) stext(st, 'knock', 640 + i * 300, 760 - i * 40, 70 * back(pr(t, t0, 0.15)), {color: '#fffdf5'}); });
	}},
	// 460.1 — что-то отвечает: земля подпрыгивает, оба отшатываются
	{a: S.ans, in: 'flash', f: ({st, t, T}) => {
		const L = nightPark(st, T, [12000 + PARK.x, 0.5, PARK.z]);
		const gp = L.w(PARK.x, 0, PARK.z + 6); const kk = knockAmt(T, ANS);
		put(st, 'bro', [gp[0] + 0.8, 0, gp[2] + 1.0], {clip: 'Hit_Knockback', ct: clamp(t / 1.2) * 0.8, yaw: PI + 0.5, s: 0.92, face: {...FACES.shocked, blink: 0}});
		put(st, 'you3', [gp[0] + 1.9, 0, gp[2] + 1.8], {clip: 'Hit_Knockback', ct: clamp(t / 1.2) * 0.8, yaw: PI + 0.9, face: {...FACES.shocked, blink: 0}});
		cam(st, [gp[0] + 6, 1.6, gp[2] + 7], [gp[0] + 1, 0.6, gp[2] + 1], 44, 0, kk * 0.03, T);
		ANS.forEach((t0, i) => { if (T >= t0) stext(st, 'KNOCK', 640 + i * 340, 280 + (i % 2) * 50, 120 * back(clamp((T - t0) / 0.2)), {color: '#ff8a7a', rot: (i - 1) * 0.1}); });
		if (kk > 0.05) st.ov.dust(V(gp[0], 0.05, gp[2]), (1 - kk) * 0.8, {n: 10, size: 0.35, radius: 1.2, seed: 9});
	}},
	// 461.4 — к рассвету по середине дорожки — трещина
	{a: S.crack, f: ({st, t, u, T}) => {
		tunnel(st, T, 430, 1, tw(0, 0, -14), {crack: eOut(clamp(t / 1.6))});
		cam(st, tw(0.4, 3.4 + u, 4), tw(0, 0, -16), 50, 0, t < 1.4 ? 0.006 : 0, T);
	}},
	// 464.3 — и сквозь трещину…
	{a: S.through, in: 'whipD', f: ({st, t, T}) => {
		const {P} = tunnel(st, T, 430, 1, tw(0, -2, -14), {crack: 1, eye: 1});
		const lid = P.eye.getObjectByName('lid')!; lid.scale.set(1, 0.4, 1);
		put(st, 'you3', tw(-1.3, 0, -12.5), {clip: 'Crouch_Idle_Loop', ct: T * 0.4, yaw: PI * 0.75, face: {mouth: 'o', eye: 'wide', blink: 0}});
		put(st, 'dash', tw(1.4, 0, -12.2), {clip: 'Crouch_Idle_Loop', ct: T * 0.4 + 1, yaw: -PI * 0.75, face: {mouth: 'o', eye: 'wide', blink: 0}});
		cam(st, tw(0, 3.8, -8.5), tw(0, 0, -14.2), 48, 0, 0, T); void t;
	}},
	// 465.9 — …виден глаз размером с бассейн (моргает)
	{a: S.eye, in: 'zoom', f: ({st, t, T}) => {
		const {P} = tunnel(st, T, 430, 1, tw(0, -3, -14), {crack: 1, eye: 1});
		const lid = P.eye.getObjectByName('lid')!; const bl = t > 1.6 && t < 2.0 ? Math.sin(((t - 1.6) / 0.4) * PI) : 0; lid.scale.set(1, 0.4 + bl * 0.9, 1);
		cam(st, tw(1.6, -0.15, -10.8 - t * 0.3), tw(0, -1.4, -14.2), 56 - t * 3, 0, 0, T);
		stext(st, '= POOL', 1540, 280, 100 * back(pr(t, 0.7, 0.2)), {color: '#bfe6ff'});
	}},
	// 469.3 — «Поздравляю, это девочка»: Dash, конфетти мелом
	{a: S.girl, in: 'whipR', f: ({st, t, T}) => {
		tunnel(st, T, 430, 1, tw(1.4, 1, -12), {crack: 1, eye: 1});
		const d = put(st, 'dash', tw(1.4, 0, -11.8), {clip: 'Idle_Talking_Loop', ct: T, yaw: -PI * 0.85, face: {...FACES.happy, talk: 0.5 * Math.abs(Math.sin(T * 9)), blink: blink(T, 2)}});
		const hp = d.headPos(); const f = fwd(d.root.rotation.y); cam(st, [hp.x + f.x * 2.0, hp.y - 0.1, hp.z + f.z * 2.0], [hp.x, hp.y - 0.2, hp.z], 38, 0, 0, T); keepHead(st, d, 0.1);
		stext(st, "IT'S A GIRL!", 1450, 280, 110 * back(pr(t, 0.4, 0.25)), {color: '#ff9ac8'});
		for (let i = 0; i < 14; i++) { const k = clamp(t - 0.5 - i * 0.03); if (k > 0) { const x = 300 + ((i * 137) % 1300), y = 120 + k * 500 + (i % 3) * 40; st.ov.star(x, y, 14, {seed: i, fill: ['#ff9ac8', '#ffe08a', '#bfe6ff'][i % 3]}); } }
	}},
	// 471.4 — город даёт ей красивое имя в честь первооткрывательницы вида: учёная снимает покрывало с таблички
	{a: S.name, f: ({st, t, T}) => {
		tunnel(st, T, 430, 1, tw(-2.5, 1.5, -10), {crack: 1});
		const s = put(st, 'scif', tw(-2.8, 0, -9.4), {clip: 'Idle_Talking_Loop', ct: T, yaw: PI / 2 + 0.4, face: {mouth: 'smile', eye: 'happy', talk: 0.4 * Math.abs(Math.sin(T * 8)), blink: blink(T, 2)}});
		const hp = s.headPos(); cam(st, [hp.x + 2.6, hp.y - 0.2, hp.z + 1.6], [hp.x + 0.2, hp.y - 0.4, hp.z - 0.6], 42, 0, 0, T); keepHead(st, s, 0.12);
		const names = ['Augustina', 'Philippa Marigold', 'Vanderhoeven-Okafor', 'the Magnificent'];
		names.forEach((n, i) => stext(st, n, 1400, 250 + i * 95, 72, {color: '#fffdf5', prog: eOut(pr(t, 0.3 + i * 0.7, 0.6))}));
	}},
	// 476.2 — брат зовёт её Beans: зачёркивает имя
	{a: S.beans, in: 'zoom', f: ({st, t, T}) => {
		tunnel(st, T, 430, 1, tw(-1, 1, -10), {crack: 1});
		const b = put(st, 'bro', tw(-1.2, 0, -9.6), {clip: 'Idle_Loop', ct: T, yaw: PI / 2 + 0.2, s: 0.92, face: {...FACES.grin, talk: 0.4 * Math.abs(Math.sin(T * 9)), blink: blink(T, 2)}});
		const hp = b.headPos(); const f = fwd(b.root.rotation.y); cam(st, [hp.x + f.x * 1.8 - 0.4, hp.y - 0.05, hp.z + f.z * 1.8], [hp.x, hp.y - 0.12, hp.z], 36, 0, 0, T); keepHead(st, b, 0.1);
		['Augustina', 'Philippa Marigold', 'Vanderhoeven-Okafor', 'the Magnificent'].forEach((n, i) => { stext(st, n, 1400, 250 + i * 95, 72, {color: '#fffdf5', alpha: 0.5}); st.ov.chalk([[1190, 250 + i * 95], [1610, 250 + i * 95]], eOut(pr(t, 0.1 + i * 0.08, 0.15)), {w: 8, color: '#ff6a5a'}); });
		stext(st, 'BEANS', 1400, 700, 150 * back(pr(t, 0.6, 0.25)), {color: '#ffe08a', rot: -0.08});
	}},
	// 478.1 — к обеду так её зовут все: люди на улице, мел-облачка «BEANS!»
	{a: S.all, f: ({st, t, T}) => {
		st.lightShot('sunset_side_long', {expo: 1.1, focus: V(12000 - 2, 1, -20), az: 60}); const L = useTown(st, T); townParts(L).splash.visible = false;
		const ppl: [string, number, number, number][] = [['town', -3, -18, 0.4], ['townf', -1, -20, -0.3], ['c1', 1.2, -17, 2.6], ['c2', -4.6, -22, 0.9], ['townf2', 2.4, -21, -2.4], ['town2', 0.2, -24, 3.0]];
		ppl.forEach(([id, x, z, y], i) => { const c = put(st, id, L.w(x, 0, z), {clip: 'Idle_Talking_Loop', ct: T + i, yaw: y, face: {mouth: 'smile_open', eye: 'happy', talk: 0.4 * Math.abs(Math.sin(T * 8 + i)), blink: blink(T, i)}});
			const k = back(pr(t, 0.2 + i * 0.22, 0.2)); if (k > 0) { const q = P2(st, W(c.headPos())); stext(st, 'BEANS!', q[0] + 20, q[1] - 110, 60 * k, {color: '#ffe08a'}); } });
		cam(st, L.w(-0.5, 1.8, -10.5), L.w(-0.8, 1.4, -20), 50, 0, 0, T);
	}},
];
void merParts; void MAMA; void parkPt; void sitFloor; void rgt; void eIn; void (null as unknown as Char);
export const act12: Shot[] = shots.map(driftWrap({})).map(qaWrap);
