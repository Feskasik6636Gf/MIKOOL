// Повтор первой минуты (тест): 40 планов, склейки по оригиналу (секунды), свет: 0–26 солнце, 26–55 пасмурно, 55–60 закат.
import * as THREE from 'three';
import type {Shot} from './common';
import {put, pr, ry, m3, upPre, P2, reach} from './common';
import {cam, driftWrap} from './drift';
import {qaWrap} from './qa';
import {V, eOut, eIO, eIn, clamp, lerp} from '../engine/core';
import {FACES} from '../engine/face';
import type {Stage} from '../engine/stage';
import type {Char} from '../engine/char';
import {useStadium, laneZ, drawFlip, drawLed, BLDZ} from '../film/sets/stadium';
import {POSES, poseAt} from '../engine/chalkfig';
import {props, hideProps, heroCuffs, heroSash, placeBarbell, barInHands, bentBars, prop1, batGrip, wrapBar, holdBar, chestFrame} from './props';

const PI = Math.PI;
const O = V(1000, 0, 0);
type Mood = 'sun' | 'rain' | 'dusk';
/** свет -> локация -> реквизит спрятан. Солнце (настоящее), пасмурно с лужами (три недели назад), закат (старт) */
function B(st: Stage, T: number, mood: Mood, o: any = {}) {
	if (mood === 'sun') st.lightShot('overcast_break', {focus: O, world: false, az: 40, el: 48, gobo: 'none', haze: 0.15, shafts: 0.5, expo: 1.05, ...o});
	else if (mood === 'rain') st.lightShot('overcast_soft_key', {focus: O, gobo: 'none', haze: 0.35, expo: 1.02, ...o});
	else st.lightShot('sunset_side_long', {focus: O, gobo: 'none', ...o});
	const L = useStadium(st, T);
	(st as any).__T = T;
	hideProps(st);
	st.pipe.post.setSat = mood === 'sun' ? 1.25 : mood === 'rain' ? 0.95 : 1.05;
	return L;
}
const blink = (T: number, s = 0, per = 2.7) => { const p = (((T + s * 0.71) % per) + per) % per; return p < 0.13 ? Math.sin((p / 0.13) * PI) : 0; };
const talk = (T: number) => 0.45 + 0.45 * Math.sin(T * 17);
const HERO_DET = {brow: -0.85, eye: 'dot', mouth: 'flat'} as any;
const yawTo = (a: number[], b: number[]) => Math.atan2(b[0] - a[0], b[2] - a[2]);
type L = ReturnType<typeof useStadium>;

const H0: [number, number] = [0, -6];          // герой на поле (настоящее)
const S0: [number, number] = [-2.3, -6.6];      // силач
function hero(st: Stage, L: L, x: number, z: number, o: any = {}) {
	const T = (st as any).__T ?? 0;
	const c = put(st, 'you', L.w(x, o.y ?? 0, z), {clip: o.clip ?? 'Idle_Loop', ct: o.ct ?? (0.6 + T * 0.45), yaw: o.yaw ?? 0, face: {...HERO_DET, blink: o.blink ?? 0, ...(o.face ?? {})}, pre: o.pre, turn: o.turn});
	c.root.userData.impactLight = true; c.head.userData.impactLight = true;
	if (o.cuffs !== false) heroCuffs(st, c, o.cuffOpts ?? {});
	if (o.sash !== false) heroSash(st, c, T);
	return c;
}
/** травинки вокруг точки (вне дорожек) */
function grass(L: L, x: number, z: number, rad = 7, n = 16000, s = 1, seed = 3, hole?: [number, number, number]) {
	(L.parts as any).grass.place(x, z, rad, (gx: number, gz: number) => !((gz > 5.8 && gz < 16) || (gz > -38 && gz < -27.8)) && Math.abs(gx) < 62 && gz > -39.6 && gz < 16.9 && !(hole && Math.hypot(gx - hole[0], gz - hole[1]) < hole[2]), {n, seed, s});
}
/** солнечные лучи сверху справа (рисунок поверх кадра) */
function rays(st: Stage, k = 1, ox = 1650, oy = -120) {
	const g = st.ov.ctx; g.save(); g.globalCompositeOperation = 'lighter';
	for (let i = 0; i < 6; i++) {
		const a0 = 1.95 + i * 0.13, a1 = a0 + 0.05 + (i % 2) * 0.03, R = 2600;
		const gr = g.createLinearGradient(ox, oy, ox + Math.cos(a0) * 1400, oy + Math.sin(a0) * 1400);
		gr.addColorStop(0, `rgba(255,250,225,${0.2 * k})`); gr.addColorStop(1, 'rgba(255,250,225,0)');
		g.fillStyle = gr; g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + Math.cos(a0) * R, oy + Math.sin(a0) * R); g.lineTo(ox + Math.cos(a1) * R, oy + Math.sin(a1) * R); g.closePath(); g.fill();
	}
	g.restore();
}
/** руки вместе перед грудью (хват «битой»); lift поднимает кулаки, twist уводит их в сторону */
const batPose = (yaw: number, lift = 0, twist = 0) => (c: Char) => {
	c.arm('R', ry(-0.12 + twist * 0.3, -0.45 + lift * 0.5, 0.85, yaw), ry(0.35 + twist, 0.3 + lift, 0.85, yaw)); c.hand('R', 'grip');
	c.arm('L', ry(0.22 + twist * 0.3, -0.55 + lift * 0.5, 0.78, yaw), ry(-0.28 + twist, 0.32 + lift, 0.88, yaw)); c.hand('L', 'grip');
};
/** базис камеры: вперёд, вправо, вверх */
function basis(c0: number[], look: number[]) {
	const f = V(look[0] - c0[0], look[1] - c0[1], look[2] - c0[2]).normalize();
	const r = f.clone().cross(V(0, 1, 0)).normalize(); const u = r.clone().cross(f); return {f, r, u};
}
function strong(st: Stage, L: L, x: number, z: number, yaw: number, T: number, o: any = {}) {
	return put(st, 'strong', L.w(x, 0, z), {clip: o.clip ?? 'Idle_Loop', ct: o.ct ?? T, yaw, s: 1.12, wide: 1.1, face: {...FACES.grin, eye: 'dot', mouth: 'grin', brow: -0.5, blink: blink(T, 2), ...(o.face ?? {})}, pre: o.pre, turn: o.turn});
}
const holdFwd = (yaw: number, spread = 0.3, dy = -0.2) => (c: Char) => { c.arm('R', ry(-spread, dy, 0.9, yaw), ry(-0.05, 0.05, 1, yaw)); c.arm('L', ry(spread, dy, 0.9, yaw), ry(0.05, 0.05, 1, yaw)); c.hand('R', 'grip'); c.hand('L', 'grip'); };
function walker(st: Stage, id: string, L: L, a: number[], b: number[], u: number, T: number, o: any = {}) {
	const p = m3(a, b, clamp(u)); const yaw = yawTo(a, b);
	return put(st, id, L.w(p[0], 0, p[2]), {clip: o.clip ?? 'Walk_Loop', ct: T * (o.rate ?? 1) + (o.ph ?? 0), yaw: o.yaw ?? yaw, s: o.s, wide: o.wide, face: o.face ?? {blink: blink(T, o.ph ?? 0), mouth: 'flat'}, turn: o.turn, pre: o.pre});
}

const shots: Shot[] = [
	// 1. 0.00 штанга летит рядом с камерой: блины во весь кадр справа, гриф уходит влево вниз, за ней трибуна и небо смазаны
	{a: 0, f: ({st, u, T}) => {
		const L = B(st, T, 'sun', {az: -30, el: 50});
		const c0 = L.w(6 - 7 * u, 2.3 + 0.2 * u, 3), look = L.w(5 - 7 * u, 3.2, 9);
		cam(st, c0, look, 46, -0.22, 0.006, T);
		const {f, r, u: up} = basis(c0, look);
		const pp = V(c0[0], c0[1], c0[2]).addScaledVector(f, 1.35).addScaledVector(r, 0.42).addScaledVector(up, 0.02);
		const d = r.clone().multiplyScalar(0.72).addScaledVector(up, 0.2).addScaledVector(f, -0.66).normalize();
		const b = props(st).barbell; b.position.copy(pp).addScaledVector(d, -0.9); b.quaternion.setFromUnitVectors(V(1, 0, 0), d);
		b.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), T * 6)); b.scale.setScalar(1); b.visible = true;
		st.pipe.post.dof = 12; st.pipe.post.focus = 1.4;
		st.pipe.post.blur.x -= 70;
		st.ov.streaks(-0.35, 0.95, {n: 80, len: 640});
		st.ov.speed(1300, 500, 0.6, {inner: 0.32, n: 90});
		st.ov.debris(pp.clone().addScaledVector(r, -0.4), (T % 0.9), {n: 12, speed: 1.4, up: 0.4, size: 0.012, life: 0.9, color: '#ffffff', gravity: 0});
	}},
	// 2. 2.07 силач крупно снизу: оскал, обе руки сжимают гриф над нижними блинами, гриф вверх-влево
	{a: 2.07, f: ({st, t, T}) => {
		const L = B(st, T, 'sun', {az: -35, el: 40});
		const yaw = PI * 0.82;
		let hr = V();
		const s = strong(st, L, S0[0], S0[1], yaw, T, {face: {mouth: 'grin', eye: 'half', brow: -0.3, look: [0.25, 0]}, pre: (c: Char) => {
			const {C, f, left, up} = chestFrame(c);
			const d = left.clone().multiplyScalar(0.5).addScaledVector(up, 0.85).addScaledVector(f, -0.1 + 0.03 * Math.sin(t * 7)).normalize();
			const G = C.clone().addScaledVector(f, 0.5).addScaledVector(up, -0.12).addScaledVector(left, -0.12);
			holdBar(st, c, G.clone().addScaledVector(d, 0.6), d, G.clone().addScaledVector(d, 0.1), G.clone().addScaledVector(d, -0.07));
			hr = G.clone();
		}});
		const hp = s.headPos();
		const camP = hp.clone().add(ry(-0.45, -0.6, 1.9 - 0.15 * t, yaw));
		cam(st, camP.toArray(), hp.clone().add(ry(-0.3, -0.3, 0, yaw)).toArray(), 42, 0.1, 0, T);
		const q = P2(st, hr.toArray());
		st.ov.star(q[0] - 20, q[1] + 30, 34 + 18 * Math.sin(t * 30), {points: 4});
		st.ov.star(q[0] + 40, q[1] - 10, 18, {points: 4});
		st.ov.debris(hr.clone().add(V(0.1, 0.1, 0)), t % 0.5, {n: 5, speed: 0.7, up: 0.8, size: 0.012, life: 0.5, color: '#dff0ff'});
		rays(st, 0.8);
	}},
	// 3. 3.07 общий снизу из травы: силач раскручивает штангу перед грудью (обе руки на грифе), в конце выбрасывает вбок; справа ноги героя
	{a: 3.07, f: ({st, t, T}) => {
		const L = B(st, T, 'sun', {az: -60, el: 45, shafts: 0.9});
		const out = eIO(pr(t, 1.75, 0.45));
		const yaw = -2.1 + 0.3 * Math.sin(t * 4.2) * (1 - out) - 0.5 * out;
		let end = V(), dd = V(1, 0, 0);
		strong(st, L, -1.9, -8.0, yaw, T, {face: {mouth: 'grin', brow: -0.5}, pre: (c: Char) => {
			const {C, f, left, up} = chestFrame(c);
			const phi = 1.3 + t * 4.2;
			const dWind = f.clone().multiplyScalar(0.5).addScaledVector(left, -Math.cos(phi) * 0.55).addScaledVector(up, 0.5 + Math.sin(phi) * 0.45).normalize();
			const dOut = f.clone().multiplyScalar(0.9).addScaledVector(left, -0.35).addScaledVector(up, 0.1).normalize();
			const d = dWind.lerp(dOut, out).normalize();
			const G = C.clone().addScaledVector(f, 0.42 + 0.12 * out).addScaledVector(up, -0.05 + 0.08 * Math.sin(phi)).addScaledVector(left, -0.05);
			const near = G.clone().addScaledVector(d, 0.32);                   // ближние блины сразу за кулаками
			holdBar(st, c, near.clone().addScaledVector(d, -0.89), d, G.clone().addScaledVector(d, -0.06), G.clone().addScaledVector(d, 0.1));
			end = near; dd = d;
		}});
		hero(st, L, -1.5, -10.75, {yaw: -0.3, face: {}});
		grass(L, -1.2, -9.5, 6, 16000, 0.55, 3, [0, -12, 0.9]);
		cam(st, L.w(0, 0.3, -12), L.w(-1.75, 1.55, -8.0), 46, 0, 0, T);
		const rg = props(st).rags;
		for (let i = 0; i < 5; i++) {
			const t0 = 0.8 + i * 0.22; if (t < t0) continue; const tt = t - t0;
			const dir = dd.clone().multiplyScalar(1.2).add(V(-0.5 - i * 0.15, 0.55 + (i % 3) * 0.2, -0.3 + i * 0.1));
			prop1(rg[i], end.clone().addScaledVector(dir, tt * 2.6).add(V(0, -1.2 * tt * tt, 0)), [tt * 5 + i, tt * 3, tt * 4 + i], 1);
		}
		rays(st, 1);
	}},
	// 4. 5.33 герой на фоне особняка, трава, наезд к лицу
	{a: 5.33, f: ({st, u, T}) => {
		const L = B(st, T, 'sun', {az: 30, el: 40});
		const c = hero(st, L, H0[0], H0[1], {face: {look: [0.1, 0]}});
		grass(L, H0[0], H0[1] + 3, 9, 16000, 1);
		const hp = c.headPos();
		const k = lerp(1, 0.45, eIO(u));
		cam(st, hp.clone().add(V(0.1, -0.35 * k, 4.6 * k)).toArray(), hp.clone().add(V(0, -0.35 * k, 0)).toArray(), 36, 0, 0, T);
		rays(st, 0.9, 400, -150);
	}},
	// 5. 6.47 удар: силач в профиль, гриф двумя руками у груди — гриф обвивается подковой вокруг шеи героя, дальние блины летят, потом ближние
	{a: 6.47, f: ({st, t, T}) => {
		const L = B(st, T, 'sun', {az: -50, el: 42, shafts: 0.8});
		const hit = 0.2;
		const h = hero(st, L, -0.62, -6.05, {yaw: 2.6, face: {look: [0.35, 0], blink: 0, brow: -0.9}});
		const neck = h.headPos().add(V(0, -0.33, 0));
		const yaw = -PI / 2 + 1.1 * (1 - eIn(clamp(t / hit))) + (t > hit ? -0.06 * Math.exp(-(t - hit) * 5) : 0);
		let near = V(), G = V(), dd = V();
		strong(st, L, 1.05, -6.05, yaw, T, {face: {mouth: 'teeth', brow: -0.7, eye: 'half'}, pre: (c: Char) => {
			const {C, f, up} = chestFrame(c);
			G = C.clone().addScaledVector(f, 0.38).addScaledVector(up, -0.06);
			const d = t <= hit ? f.clone() : neck.clone().sub(G).normalize();
			near = G.clone().addScaledVector(d, -0.55); dd = d;
			holdBar(st, c, near.clone().addScaledVector(d, 0.89), d, G.clone().addScaledVector(d, -0.22), G.clone().addScaledVector(d, 0.24));
		}});
		const bb = props(st).barbell;
		const pl = props(st).plates;
		if (t > hit) {
			const tt = t - hit;
			bb.children.forEach((o, i) => { o.visible = i >= 1 && i <= 5 && t <= 1.0; });   // остаются только ближние блины (до срыва)
			wrapBar(st, near.clone().addScaledVector(dd, -0.2), neck, eOut(clamp(tt / 0.14)));
			const nearGo = Math.max(0, t - 1.0);
			if (nearGo > 0) for (let i = 0; i < 4; i++) { const v = V(0.3 + i * 0.35, 2.2 + i * 0.4, -1.6 - i * 0.3); prop1(pl[4 + i], near.clone().addScaledVector(dd, -0.075 * i).addScaledVector(v, nearGo).add(V(0, -3 * nearGo * nearGo, 0)), [nearGo * (5 + i), i, nearGo * 4], 1); }
			for (let i = 0; i < 4; i++) {
				const v = V(-0.5 - i * 0.3, 0.9 + (i % 2) * 0.7, -0.9 - i * 0.35);
				prop1(pl[i], neck.clone().addScaledVector(dd, 0.35 + i * 0.07).addScaledVector(v, tt * 1.1).add(V(0, -2.2 * tt * tt, 0)), [tt * (4 + i), 1 + i, tt * 6], 1);
			}
			const q = P2(st, neck.toArray());
			if (tt < 0.2) { st.ov.star(q[0], q[1], 130 * (1 - tt * 3), {points: 8}); st.pipe.post.flash = Math.max(st.pipe.post.flash ?? 0, (0.2 - tt) * 2); }
			st.ov.shockMarks(q[0] - 60, q[1] + 30, 90, {n: 5});
			st.ov.debris(neck.clone(), tt, {n: 26, speed: 4, up: 2.5, size: 0.05, life: 1.6, color: '#3a3c48'});
			st.ov.debris(G.clone(), tt % 0.8, {n: 8, speed: 1, up: 0.6, size: 0.014, life: 0.8, color: '#ffffff', seed: 12});
			if (nearGo > 0) st.ov.debris(near.clone(), nearGo, {n: 14, speed: 3, up: 2, size: 0.04, life: 1.2, color: '#3a3c48', seed: 5});
			if (tt < 0.5) st.ov.streaks(0.1, 0.7 * (1 - tt / 0.5), {n: 40});
		}
		grass(L, 0, -4.5, 6, 12000, 0.9, 3, [0, -9.4, 1.2]);
		const shake = t > hit && t < hit + 0.35 ? 0.05 * Math.exp(-(t - hit) * 7) : 0;
		cam(st, L.w(0.2, 1.45, -9.4), L.w(0.2, 1.35, -6.05), 40, 0, shake, T);
		rays(st, 1, 1700, -150);
	}},
	// 6. 8.73 силач гнёт два грифа, пот летит
	{a: 8.73, f: ({st, t, T}) => {
		const L = B(st, T, 'sun', {az: -25, el: 40});
		const yaw = PI * 0.92;
		const s = strong(st, L, -2.0, -8, yaw, T, {face: {mouth: 'grin', brow: -0.6}, pre: (c: Char) => { c.arm('R', ry(-0.55, -0.45, 0.6, yaw), ry(-0.1, 0.4, 0.9, yaw)); c.arm('L', ry(0.55, -0.45, 0.6, yaw), ry(0.1, 0.4, 0.9, yaw)); c.hand('R', 'fist'); c.hand('L', 'fist'); }});
		bentBars(st, s, eOut(pr(t, 0.1, 0.5)));
		const hp = s.headPos();
		cam(st, hp.clone().add(ry(0.1, -0.5, 2.4, yaw)).toArray(), hp.clone().add(V(0, -0.45, 0)).toArray(), 38, 0, 0, T);
		const rg = props(st).rags; prop1(rg[1], hp.clone().add(V(1.6 - t * 0.6, 0.9 + t * 0.4, -1.5)), [t * 3, 1, t * 2]); prop1(rg[2], hp.clone().add(V(-1.8 + t * 0.4, 0.7 + t * 0.3, -2)), [t * 2, 2, t * 3]);
		for (const side of ['L', 'R'] as const) { const q = P2(st, s.handPos(side).toArray()); st.ov.debris(s.handPos(side), t % 0.7, {n: 6, speed: 0.8, up: 0.6, size: 0.012, life: 0.7, color: '#dff0ff', seed: side === 'L' ? 3 : 4}); void q; }
	}},
	// 7. 9.43 крупно герой, гнутый гриф на переднем плане
	{a: 9.43, f: ({st, T}) => {
		const L = B(st, T, 'sun', {az: 35, el: 40});
		const c = hero(st, L, H0[0], H0[1], {face: {look: [0, 0], brow: -0.95}});
		const hp = c.headPos();
		cam(st, hp.clone().add(V(0.05, -0.05, 1.35)).toArray(), hp.toArray(), 34, 0, 0, T);
		const b = props(st).bentL; b.position.copy(hp.clone().add(V(-0.38, 0.5, 0.65))); b.rotation.set(0, 0, 0.12); b.scale.set(1, 1, 1); b.visible = true;
		st.pipe.post.dof = 6;
	}},
	// 8. 10.27 запястье с утяжелителем «1000 LB» сверху над травой и дорожкой, другая рука отщёлкивает замок
	{a: 10.27, f: ({st, t, T}) => {
		const L = B(st, T, 'sun', {az: 20, el: 60});
		const yaw = 0;
		const open = t > 2.2;
		const c = hero(st, L, 0, 4.4, {yaw, cuffOpts: {skipL: open, ankles: false}, pre: (c: Char) => {
			c.arm('L', ry(0.15, -0.55, 0.8, yaw), ry(-0.35, -0.2, 0.9, yaw)); c.hand('L', 'relax');
			const k = eIO(pr(t, 0.4, 1.0)) - 0.15 * eIO(pr(t, 1.6, 0.4));
			c.arm('R', ry(-0.1, -0.55, 0.8, yaw), ry(lerp(0.2, 0.55, k), -0.15, 0.85, yaw)); c.hand('R', t > 1.5 ? 'point' : 'grip');
		}});
		grass(L, 0, 4.4, 2.5, 8000, 0.8);
		const w = c.handPos('L');
		cam(st, w.clone().add(V(-0.06, 0.42, 0.12)).toArray(), w.clone().add(V(0, 0, -0.02)).toArray(), 36, 0.35, 0, T);
		if (open) { const r = c.handPos('R'); prop1(props(st).cuffOpen, r.clone().add(V(0.02, 0.02 + (t - 2.2) * 0.2, 0.06)), [PI / 2, 0.4, 0], 0.075); }
		if (t > 1.65 && t < 2.1) { const q = P2(st, w.toArray()); st.ov.star(q[0] + 40, q[1] - 30, 46, {points: 4}); st.ov.debris(w.clone(), t - 1.65, {n: 12, speed: 1, up: 1, size: 0.012, life: 0.6, color: '#8a6a4a'}); }
	}},
	// 9. 12.90 открытый утяжелитель в руке слева, на стене меловой силач поднимает рекордную штангу
	{a: 12.9, f: ({st, t, T}) => {
		const L = B(st, T, 'sun', {az: 50, el: 45});
		const yaw = yawTo([31.6, 0, -35.4], [35, 0, -40]);
		const c = hero(st, L, 31.6, -35.4, {yaw, cuffs: false, pre: (c: Char) => { c.arm('L', ry(0.45, -0.1, 0.9, yaw), ry(0.25, 0.0, 1, yaw)); c.hand('L', 'grip'); }});
		const hd = c.headPos();
		const cp = hd.clone().add(ry(0.05, -0.12, 0.32, yaw));
		cam(st, cp.toArray(), L.w(34.2, 1.7, -40), 46, 0, 0, T);
		const hl = c.handPos('L'); prop1(props(st).cuffOpen, hl.clone().add(V(0, -0.12, 0)), [0.3, 0.6, 0.2], 0.075);
		const F = P2(st, L.w(35.4, 0.3, -40.05)); const top = P2(st, L.w(35.4, 3.6, -40.05)); const hpx = F[1] - top[1];
		const burst = eIn(pr(t, 4.35, 0.45));
		const pose = poseAt([[0.9, POSES.stand], [1.6, POSES.squat], [2.6, POSES.strain], [3.4, POSES.lift]], t);
		const prog = eOut(pr(t, 0.3, 0.6));
		st.ov.chalkFigure(pose, F[0], F[1], hpx, prog, {lw: 30, bulk: 1.45, seed: 4, color: '#1e2230', alpha: 0.55, barbell: t > 1.4, burst});
		st.ov.chalkFigure(pose, F[0], F[1], hpx, prog, {face: t > 2.2 ? 'strain' : 'calm', lw: 11, bulk: 1.45, seed: 4, barbell: t > 1.4, belt: true, burst});
		if (t > 3.0 && t < 4.4) { const a = P2(st, hl.toArray()); const b = [F[0] - hpx * 0.35, F[1] - hpx * 0.45];
			for (let i = 0; i < 9; i++) { const u0 = i / 9, u1 = u0 + 0.05; const k = eOut(pr(t, 3.0, 0.5)); if (u0 > k) break;
				st.ov.chalk([[lerp(a[0], b[0], u0), lerp(a[1], b[1], u0)], [lerp(a[0], b[0], u1), lerp(a[1], b[1], u1)]], 1, {w: 6, seed: i}); } }
	}},
	// 10. 17.87 стадион сверху: трибуны, воронка на поле
	{a: 17.87, f: ({st, u, T}) => {
		const L = B(st, T, 'sun', {az: 20, el: 50});
		cam(st, m3(L.w(-58, 15, 29.5), L.w(-53, 14.6, 28.5), u), L.w(-6, 0, -10), 48, 0.04, 0, T);
		st.ov.crack(L.v(0, 0, -8), 1, {radius: 7, n: 16, seed: 7, w: 0.14});
		st.ov.dust(L.v(0, 0, -8), 0.5 + u * 0.4, {radius: 5, size: 1.2, life: 1.6, seed: 3});
	}},
	// 11. 19.47 LED-табло и вмятина в стене
	{a: 19.47, f: ({st, u, T}) => {
		const L = B(st, T, 'sun', {az: 30, el: 45});
		drawLed((L.parts as any).led, '', '1000');
		cam(st, L.w(-25, 2.4, -26 + u), L.w(-32, 4.6, -44), 42, 0, 0, T);
		st.ov.crack(L.v(-28, 0, -39.8), 1, {radius: 1.6, n: 8, seed: 3});
		st.ov.dust(L.v(-28, 0, -39.8), 0.4 + u * 0.5, {radius: 1.4, size: 0.4, life: 1.4, seed: 5});
	}},
	// 12. 20.10 рука с утяжелителем тянется вверх (снизу), небо
	{a: 20.1, f: ({st, T}) => {
		const L = B(st, T, 'sun', {az: -20, el: 55});
		const yaw = PI;
		const c = hero(st, L, 0, -6, {yaw, cuffOpts: {ankles: false}, pre: (c: Char) => { c.arm('R', ry(-0.9, 0.45, 0.25, yaw), ry(-0.75, 0.55, 0.3, yaw)); c.hand('R', 'open'); }});
		const hp = c.handPos('R');
		cam(st, hp.clone().add(V(0.75, -0.95, 0.35)).toArray(), hp.clone().add(V(0.05, 0.35, -0.25)).toArray(), 42, -0.1, 0, T);
		st.pipe.post.dof = 8;
	}},
	// 13. 20.80 щиколотки с утяжелителями в траве
	{a: 20.8, f: ({st, u, T}) => {
		const L = B(st, T, 'sun', {az: 30, el: 45});
		const c = hero(st, L, 0, -6, {yaw: 0});
		const f = c.bones['foot_l'].getWorldPosition(V());
		grass(L, f.x - 1000, f.z, 2.6, 16000, 0.36, 3, [f.x - 1000 + 0.25, f.z + 1.0, 0.85]);
		cam(st, [f.x + 0.25, 0.32, f.z + 1.1 - 0.15 * u], [f.x + 0.15, 0.2, f.z], 34, 0, 0, T);
		st.pipe.post.dof = 6;
	}},
	// 14. 21.50 рука тянется вперёд на фоне размытого табло
	{a: 21.5, f: ({st, u, T}) => {
		const L = B(st, T, 'sun', {az: 40, el: 40});
		const yaw = yawTo([0, 0, -6], [-34, 0, -44]);
		const c = hero(st, L, 0, -6, {yaw, cuffOpts: {ankles: false}, pre: (c: Char) => { c.arm('R', ry(-0.25, 0.1, 1, yaw), ry(-0.05, 0.12, 1, yaw)); c.hand('R', 'open'); }});
		const hp = c.handPos('R');
		cam(st, hp.clone().add(ry(-0.42, 0.05, -0.5 - 0.1 * u, yaw)).toArray(), hp.clone().add(ry(0.1, 0.05, 0.6, yaw)).toArray(), 38, 0, 0, T);
		st.pipe.post.dof = 10; st.pipe.post.focus = 0.7;
	}},
	// 15. 22.60 общий: поле, корпус, герой маленький
	{a: 22.6, f: ({st, u, T}) => {
		const L = B(st, T, 'sun', {az: 10, el: 45});
		hero(st, L, 0, -18, {yaw: PI});
		grass(L, 0, 0, 14, 16000, 1);
		cam(st, L.w(0, 1.5, 8 - 0.6 * u), L.w(0, 5, -52), 40, 0, 0, T);
	}},
	// 16. 23.10 сверхкрупно: глаз, кисть у щеки
	{a: 23.1, f: ({st, t, T}) => {
		const L = B(st, T, 'sun', {az: 25, el: 40, haze: 0});
		const c = hero(st, L, H0[0], H0[1], {face: {brow: -0.9, look: [0.05, 0], eyeStyle: 'anime', shine: 0.6}, cuffs: false});
		const hp = c.headPos();
		cam(st, hp.clone().add(V(0.1, 0.06, 0.62)).toArray(), hp.clone().add(V(0.08, 0.05, 0)).toArray(), 30, 0, 0, T);
		prop1(props(st).brush, hp.clone().add(V(-0.02 + 0.03 * Math.sin(t * 3), 0.02, 0.3)), [0.2, -0.9, 0]);
	}},
	// 17. 24.60 крупно лицо, кисть у подбородка: «This is for my master»
	{a: 24.6, f: ({st, T}) => {
		const L = B(st, T, 'sun', {az: 25, el: 40});
		const sp = T > 24.3 && T < 26.0;
		const c = hero(st, L, H0[0], H0[1], {face: {brow: -0.7, mouth: sp ? 'open' : 'flat', talk: sp ? talk(T) : 0, look: [0, 0]}, cuffs: false});
		const hp = c.headPos();
		cam(st, hp.clone().add(V(-0.05, -0.08, 1.05)).toArray(), hp.clone().add(V(0, -0.06, 0)).toArray(), 32, 0, 0, T);
		prop1(props(st).brush, hp.clone().add(V(0.12, -0.28, 0.25)), [0.4, -0.5, 0]);
		if (T > 25.3) { const tt = T - 25.3; prop1(props(st).rags[5], hp.clone().add(V(-0.75 + tt * 0.5, -0.3 + tt * 0.15, 0.4)), [0.3, 1.2 + tt, 0.6 + tt * 2], 1.1); }
		st.pipe.post.dof = 6;
	}},
	// 18. 26.17 сверхкрупно глаза закрываются -> вспышка в прошлое
	{a: 26.17, f: ({st, t, T}) => {
		const L = B(st, T, 'sun', {az: 25, el: 40});
		const c = hero(st, L, H0[0], H0[1], {face: {brow: -0.6, blink: eIO(pr(t, 0.1, 0.4)), look: [0, 0]}, cuffs: false});
		const hp = c.headPos();
		cam(st, hp.clone().add(V(0, 0.07, 0.72)).toArray(), hp.clone().add(V(0, 0.06, 0)).toArray(), 30, 0, 0, T);
		if (t > 0.55) st.pipe.post.flash = Math.max(st.pipe.post.flash ?? 0, eIn(pr(t, 0.55, 0.18)) * 0.9);
	}},
	// 19. 26.90 (три недели назад) крупно: пот, румянец, стиснутые зубы
	{a: 26.9, in: 'flash', f: ({st, t, T}) => {
		const L = B(st, T, 'rain', {az: 60});
		const c = hero(st, L, -8, laneZ(2), {yaw: PI / 2, face: {brow: -0.4, eye: 'half', mouth: 'gritted', sweat: 2 + t * 2, blush: 0.9, browAsym: 0.4, look: [0.3, 0]}});
		const hp = c.headPos();
		cam(st, hp.clone().add(ry(0.15, 0, 1.15, PI / 2)).toArray(), hp.toArray(), 32, 0.05, 0, T);
		st.pipe.post.dof = 6;
	}},
	// 20. 27.40 герой идёт по мокрой дорожке, на переднем плане руки болельщиков с телефонами, табличка FINALS
	{a: 27.4, f: ({st, u, T}) => {
		const L = B(st, T, 'rain', {az: 50});
		const a = [-11, 0, laneZ(2)], b = [-7.2, 0, laneZ(2)];
		const h = walker(st, 'you', L, a, b, u, T, {rate: 0.75, face: {brow: -0.5, eye: 'half', mouth: 'gritted', sweat: 2, blush: 0.5, blink: blink(T)}});
		heroCuffs(st, h);
		const yaw = 0;
		['fan1', 'fan2', 'fan3', 'fan6', 'fan4'].forEach((id, i) => {
			const x = -12 + i * 1.3, z = 1.1 + (i % 2) * 0.5;
			const up = 0.6 + 0.25 * Math.sin(T * 2 + i);
			const c = put(st, id, L.w(x, 0, z), {clip: 'Idle_Loop', ct: T + i, yaw, face: {mouth: 'laugh', eye: 'happy', talk: talk(T + i)}, pre: (c: Char) => { c.arm('R', ry(-0.1, up, 0.6, yaw), ry(0, 0.6, 0.4, yaw)); c.hand('R', 'grip'); }});
			prop1(props(st).phones[i], c.handPos('R').add(V(0, 0.08, -0.05)), [0, 0, 0], 1.6);
		});
		cam(st, L.w(-9.6, 2.3, 0.35), L.w(-9.0, 1.0, laneZ(2)), 42, 0, 0, T);
		if (u > 0.55) st.ov.splash(L.v(h.root.position.x - 1000 + 0.2, 0.02, laneZ(2)), (u - 0.55) * 2.7, {size: 0.4, n: 8});
	}},
	// 21. 30.10 герой идёт к камере по мокрой дорожке, сзади подходит тренер
	{a: 30.1, f: ({st, t, u, T}) => {
		const L = B(st, T, 'rain', {az: 45});
		const h = walker(st, 'you', L, [-4, 0, laneZ(4)], [-6.2, 0, laneZ(4)], u, T, {rate: 0.7, face: {brow: 0.3, eye: 'dot', mouth: 'o', sweat: 1, blink: blink(T)}});
		heroCuffs(st, h);
		walker(st, 'coach', L, [-1.5, 0, laneZ(6)], [-4.6, 0, laneZ(5)], pr(t, 1.2, 2.8), T, {rate: 0.9, ph: 0.3, face: {mouth: 'flat', eye: 'dot', blink: blink(T, 3)}});
		cam(st, L.w(-10.5, 0.9, laneZ(4) - 0.4), L.w(-4, 1.1, laneZ(4.6)), 36, 0, 0, T);
	}},
	// 22. 34.10 табло секундомера 40 -> 41, тренер справа
	{a: 34.1, f: ({st, t, T}) => {
		const L = B(st, T, 'rain', {az: 60});
		drawLed((L.parts as any).watch, '', t > 0.75 ? '41' : '40');
		const yaw = PI + 0.4;
		put(st, 'coach', L.w(9.8, 0, 15.6), {clip: 'Idle_Loop', ct: T, yaw, face: {mouth: 'flat', eye: 'half', blink: blink(T, 3), brow: -0.2}, pre: (c: Char) => { c.arm('R', ry(-0.25, -0.35, 0.8, yaw), ry(0.4, 0.4, 0.6, yaw)); c.hand('R', 'grip'); }});
		cam(st, L.w(8.6, 1.75, 12.6), L.w(8.9, 1.6, 16.6), 38, 0, 0, T);
		if (t > 0.75 && t < 1.2) st.ov.shockMarks(860, 330, 90, {n: 3});
	}},
	// 23. 35.40 герой идёт вдоль трибуны, мелом вокруг рисуется машина, шаг с брызгами
	{a: 35.4, f: ({st, t, u, T}) => {
		const L = B(st, T, 'rain', {az: 70});
		const z = laneZ(7);
		const h = walker(st, 'you', L, [2, 0, z], [5.2, 0, z], u, T, {rate: 0.6, face: {brow: -0.5, eye: 'half', mouth: 'gritted', sweat: 1, blink: blink(T)}});
		heroCuffs(st, h);
		cam(st, L.w(3.6, 1.3, z - 7.5), L.w(3.6, 1.3, z), 36, 0, 0, T);
		const hp = h.root.position.clone();
		const A = P2(st, [hp.x - 2.4, 1.6, hp.z]), Bq = P2(st, [hp.x + 2.4, 0.0, hp.z]);
		const k = eOut(pr(t, 0.6, 1.4));
		st.ov.chalkShape('car', A[0], A[1], Bq[0] - A[0], Bq[1] - A[1], k, {w: 9, seed: 3});
		const stomp = 3.5; if (t > stomp) st.ov.splash(L.v(hp.x - 1000, 0.02, z), t - stomp, {size: 0.7, n: 12});
	}},
	// 24. 39.90 взгляд через телефон болельщика под зонтом
	{a: 39.9, f: ({st, T}) => {
		const L = B(st, T, 'rain', {az: 40});
		hero(st, L, 3.5, laneZ(4), {yaw: -PI / 2 + 0.3, clip: 'Idle_Loop', ct: T, face: {eye: 'half', mouth: 'gritted', sweat: 2, blush: 0.5}});
		const camP = L.w(-1.2, 1.55, 2.0), look = L.w(3.5, 1.1, laneZ(4));
		cam(st, camP, look, 38, 0, 0, T);
		prop1(props(st).umbrellas[0], V(camP[0], camP[1] - 0.62, camP[2] + 0.1), [0.1, 0, 0], 1.3);
		{ const x = st.ov.ctx; x.save(); x.fillStyle = '#1e1e26'; x.beginPath(); x.rect(0, 0, 1920, 1080); x.roundRect(560, 170, 860, 640, 46); x.fill('evenodd');
		  x.strokeStyle = '#2a1f2e'; x.lineWidth = 10; x.beginPath(); x.roundRect(560, 170, 860, 640, 46); x.stroke();
		  x.fillStyle = '#e03a32'; x.beginPath(); x.arc(620, 225, 14, 0, PI * 2); x.fill();
		  x.strokeStyle = 'rgba(255,255,255,0.8)'; x.lineWidth = 4; for (const [a, b, sx, sy] of [[600, 210, 1, 1], [1380, 210, -1, 1], [600, 770, 1, -1], [1380, 770, -1, -1]]) { x.beginPath(); x.moveTo(a, b + sy * 40); x.lineTo(a, b); x.lineTo(a + sx * 40, b); x.stroke(); }
		  x.fillStyle = '#e8c890'; x.beginPath(); x.ellipse(1460, 900, 120, 200, -0.3, 0, PI * 2); x.fill(); x.stroke(); x.restore(); }
		const c = P2(st, L.w(3.5, 1.2, laneZ(4)));
		st.ov.circle(c[0], c[1], 90, 90, 1, {w: 6, color: '#d83a32'}); st.ov.circle(c[0], c[1], 50, 50, 1, {w: 6, color: '#d83a32'});
		for (let i = 0; i < 3; i++) st.ov.text(':)', 1180 + i * 60, 760 - ((T * 120 + i * 50) % 160), 56, {font: 'Montserrat', weight: 900, color: '#f2c030', chalk: false, stroke: '#2a1f2e', sw: 6});
	}},
	// 25. 40.80 турник общим планом, герой висит
	{a: 40.8, f: ({st, u, T}) => {
		const L = B(st, T, 'rain', {az: 55});
		const c = hero(st, L, -12, -8, {yaw: 0, clip: 'Idle_Loop', ct: 0.3, pre: upPre(0, 0.18), face: {eye: 'half', mouth: 'gritted', sweat: 2}});
		c.hand('L', 'bar'); c.hand('R', 'bar'); reach(c, 3.0, 'both'); heroCuffs(st, c);
		cam(st, L.w(-12, 2.3, -2.2 - 0.4 * u), L.w(-12, 2.6, -8), 40, 0, 0, T);
	}},
	// 26. 41.53 планшет тренера: палочки, у героя «0»
	{a: 41.53, f: ({st, t, T}) => {
		const L = B(st, T, 'rain', {az: 55});
		const c = hero(st, L, -12, -8, {yaw: 0.25, clip: 'Idle_Loop', ct: 0.3, pre: upPre(0.25, 0.18), face: {eye: 'angry', mouth: 'gritted', sweat: 2, vein: 1}});
		c.hand('L', 'bar'); c.hand('R', 'bar'); reach(c, 3.0, 'both'); heroCuffs(st, c);
		cam(st, L.w(-9.6, 1.6, -4.4), L.w(-12, 2.2, -8), 42, 0, 0, T);
		st.pipe.post.dof = 8; st.pipe.post.focus = 1.0;
		const x = st.ov.ctx; const X0 = 1080, Y0 = 300;
		x.save(); x.translate(X0, Y0); x.rotate(-0.06);
		x.fillStyle = '#8a5a3a'; x.fillRect(0, 0, 700, 860); x.strokeStyle = '#2a1f2e'; x.lineWidth = 8; x.strokeRect(0, 0, 700, 860);
		x.fillStyle = '#f4f1ea'; x.fillRect(40, 70, 620, 760); x.fillStyle = '#c8ccd8'; x.fillRect(250, -30, 200, 80); x.strokeRect(250, -30, 200, 80);
		x.strokeStyle = '#2a1f2e'; x.lineWidth = 7;
		for (let r = 0; r < 3; r++) { x.beginPath(); x.moveTo(70, 160 + r * 130); for (let i = 0; i < 6; i++) x.lineTo(80 + i * 22, 150 + r * 130 + (i % 2) * 20); x.stroke();
			for (let i = 0; i < 9 + r * 3; i++) { x.beginPath(); x.moveTo(260 + i * 28 + Math.floor(i / 5) * 18, 130 + r * 130); x.lineTo(268 + i * 28 + Math.floor(i / 5) * 18, 200 + r * 130); x.stroke(); } }
		x.fillStyle = '#2a1f2e'; x.fillRect(90, 560, 20, 140); x.fillRect(70, 560, 80, 16); x.beginPath(); x.arc(150, 600, 26, 0, PI * 2); x.fill();
		const k = eOut(pr(t, 0.15, 0.4)); x.lineWidth = 12; x.beginPath(); x.ellipse(420, 630, 70, 90, 0, -PI / 2, -PI / 2 + PI * 2 * k); x.stroke();
		x.restore();
	}},
	// 27. 42.20 крупно: висит, напрягается, перекладина прогибается
	{a: 42.2, f: ({st, t, T}) => {
		const L = B(st, T, 'rain', {az: 50});
		const c = hero(st, L, -12, -8, {yaw: 0, clip: 'Idle_Loop', ct: 0.3, pre: upPre(0, 0.18), face: {eye: t > 0.4 ? 'closed' : 'wide', brow: -0.9, mouth: 'gritted', sweat: 2 + t * 3, vein: 1, blush: 0.6}});
		c.hand('L', 'bar'); c.hand('R', 'bar'); reach(c, 3.0, 'both'); heroCuffs(st, c);
		const hp = c.headPos();
		cam(st, hp.clone().add(V(0.05, -0.25, 1.9)).toArray(), hp.clone().add(V(0, 0.15, 0)).toArray(), 34, 0, 0, T);
		const q = P2(st, hp.clone().add(V(0.25, 0.3, 0)).toArray()); if (t > 0.4) st.ov.anger(q[0], q[1], 70);
	}},
	// 28. 43.07 общий у турника: тренер и болельщицы
	{a: 43.07, f: ({st, T}) => {
		const L = B(st, T, 'rain', {az: 55});
		const c = hero(st, L, -12, -8, {yaw: 0, clip: 'Idle_Loop', ct: 0.3, pre: upPre(0, 0.18), face: {eye: 'closed', mouth: 'gritted', sweat: 3}});
		c.hand('L', 'bar'); c.hand('R', 'bar'); reach(c, 2.96, 'both'); heroCuffs(st, c);
		put(st, 'coach', L.w(-16, 0, -6.4), {ct: T, yaw: 1.2, face: {eye: 'half', mouth: 'flat'}});
		put(st, 'fan3', L.w(-8.6, 0, -6.8), {ct: T + 1, yaw: -1.2, face: {mouth: 'laugh', eye: 'happy', talk: talk(T)}});
		put(st, 'fan5', L.w(-8.0, 0, -7.6), {ct: T + 2, yaw: -1.4, face: {mouth: 'smile', eye: 'happy'}});
		prop1(props(st).umbrellas[1], L.v(-8.2, 1.1, -7.2), [0, 0, 0.1], 1.1);
		cam(st, L.w(-12, 1.7, 1.5), L.w(-12, 1.6, -8), 42, 0, 0, T);
	}},
	// 29. 43.67 высокий легко достаёт до перекладины, герой рядом
	{a: 43.67, f: ({st, T}) => {
		const L = B(st, T, 'rain', {az: 55});
		put(st, 'tall', L.w(-11.6, 0, -7.6), {ct: T, yaw: PI, s: 1.12, pre: upPre(PI, 0.12), face: {mouth: 'smirk', eye: 'half'}});
		hero(st, L, -13.4, -7.0, {yaw: PI + 0.3, face: {eye: 'dot', mouth: 'flat', sweat: 1}});
		cam(st, L.w(-11.8, 1.2, -12.4), L.w(-12, 2.3, -7.8), 44, 0, 0, T);
	}},
	// 30. 44.23 корпус с перекидным табло, спины болельщиков с зонтами
	{a: 44.23, f: ({st, t, T}) => {
		const L = B(st, T, 'rain', {az: 40});
		const f = (L.parts as any).flip; const R = 'ABCDEFGHIKLMNOPRSTUY'; const k = Math.floor(t * 12);
		drawFlip(f, [0, 1, 2, 3, 4, 5].map((j) => (j === 0 || j === 5 ? '' : '  ' + Array.from({length: 14}, (_, i) => R[(i * 7 + j * 3 + k) % R.length]).join(''))));
		['fan1', 'fan2', 'fan4', 'fan6', 'fan5'].forEach((id, i) => { put(st, id, L.w(-3.5 + i * 1.7, 0, BLDZ + 13 + (i % 2) * 1.2), {ct: 0.37 + T * 0.9 + i * 0.71, yaw: PI}); });
		[0, 2, 3].forEach((n, i) => prop1(props(st).umbrellas[n], L.v(-3.3 + i * 3.4, 1.15, BLDZ + 13.2), [0, 0, 0.15], 1.2));
		cam(st, L.w(0.6, 1.6, BLDZ + 19), L.w(0, 7.5, BLDZ), 44, 0, 0, T);
	}},
	// 31. 45.80 табло крупно: перекидываются строки
	{a: 45.8, f: ({st, t, T}) => {
		const L = B(st, T, 'rain', {az: 30});
		const f = (L.parts as any).flip; const words = ['  SPRINTER', '  THROWER', '  TALL ONE', '  GIANT'];
		const R = 'ABCDEFGHIKLMNOPRSTUY'; const k = Math.floor(t * 14);
		drawFlip(f, ['', ...words.map((w, j) => (t > 0.25 + j * 0.25 ? w : '  ' + Array.from({length: 8}, (_, i) => R[(i * 5 + j + k) % R.length]).join(''))), '']);
		cam(st, L.w(-0.4, 7.2, BLDZ + 9), L.w(0, 10.4, BLDZ), 38, 0.04, 0, T);
	}},
	// 32. 47.40 «412 OF 412 YOU», затылок героя внизу слева
	{a: 47.4, f: ({st, t, T}) => {
		const L = B(st, T, 'rain', {az: 30});
		drawFlip((L.parts as any).flip, ['', '  SPRINTER', '  THROWER', '  TALL ONE', '  GIANT', t > 0.5 ? ' 412 OF 412   YOU' : ' 412']);
		hero(st, L, -2.75, BLDZ + 9.6, {yaw: PI, face: {}});
		cam(st, L.w(-2.4, 2.5, BLDZ + 11.2), L.w(-0.4, 9.6, BLDZ), 40, 0, 0, T);
	}},
	// 33. 49.03 табло в наклоне, наезд
	{a: 49.03, f: ({st, u, T}) => {
		const L = B(st, T, 'rain', {az: 30});
		drawFlip((L.parts as any).flip, ['', '  SPRINTER', '  THROWER', '  TALL ONE', '  GIANT', ' 412 OF 412   YOU']);
		cam(st, L.w(-3.5 + u * 0.4, 8.2, BLDZ + 7 - u * 0.6), L.w(0.6, 9.6, BLDZ), 36, -0.12, 0, T);
	}},
	// 34. 49.77 болельщики на переднем плане, вдали идут четверо
	{a: 49.77, f: ({st, u, T}) => {
		const L = B(st, T, 'rain', {az: 120});
		['fan1', 'fan3', 'fan2', 'fan4', 'fan6'].forEach((id, i) => put(st, id, L.w(-3 + i * 1.5 + (i === 2 ? 0.3 : 0), 0, -1.5 - (i % 2) * 0.8), {ct: 0.37 + T * 0.9 + i * 0.71, yaw: (i - 2) * 0.15, face: {eye: 'dot', mouth: i % 2 ? 'o' : 'flat', blink: blink(T, i)}}));
		prop1(props(st).umbrellas[0], L.v(-3, 1.2, -1.5), [0, 0, -0.1], 1.1); prop1(props(st).umbrellas[2], L.v(3, 1.2, -1.5), [0, 0, 0.1], 1.1);
		['tall', 'strong', 'thrower', 'sprinter'].forEach((id, i) => walker(st, id, L, [-3 + i * 2, 0, -26], [-3 + i * 2, 0, -22], u, T, {ph: i * 0.3, s: id === 'strong' ? 1.12 : id === 'tall' ? 1.1 : 1, wide: id === 'strong' ? 1.1 : 1}));
		cam(st, L.w(0, 1.9, 5), L.w(0, 1.2, -22), 36, 0, 0, T);
	}},
	// 35. 51.67 четверо идут на камеру
	{a: 51.67, f: ({st, u, T}) => {
		const L = B(st, T, 'rain', {az: 140, el: 22});
		['tall', 'strong', 'thrower', 'sprinter'].forEach((id, i) => walker(st, id, L, [-3.3 + i * 2.2, 0, -19], [-3.3 + i * 2.2, 0, -16.6], u, T, {ph: i * 0.35, s: id === 'strong' ? 1.12 : id === 'tall' ? 1.1 : 1, wide: id === 'strong' ? 1.1 : 1,
			face: {eye: id === 'sprinter' ? 'dot' : 'half', mouth: id === 'strong' ? 'smirk' : 'flat', blink: blink(T, i)}}));
		['fan1', 'fan3', 'fan2', 'fan5'].forEach((id, i) => put(st, id, L.w(i < 2 ? -7.5 - i : 7 + i, 0, -14 - i), {ct: 0.37 + T * 0.9 + i * 0.71, yaw: i < 2 ? 0.6 : -0.6}));
		prop1(props(st).umbrellas[0], L.v(-8, 1.2, -14.4), [0, 0, 0.1], 1.1);
		cam(st, L.w(0.3, 1.3, -6.5), L.w(0.3, 1.5, -17.5), 40, 0, 0, T);
	}},
	// 36. 53.60 спринтер крупно, уверенная улыбка
	{a: 53.6, f: ({st, u, T}) => {
		const L = B(st, T, 'rain', {az: 120, el: 25});
		const s = walker(st, 'sprinter', L, [2, 0, -15], [2, 0, -13.8], u, T, {face: {eye: 'dot', mouth: 'smile', brow: 0.15, blink: blink(T, 2), look: [0.2, 0]}});
		const hp = s.headPos();
		cam(st, hp.clone().add(V(-0.3, -0.2, 2.4)).toArray(), hp.clone().add(V(0, -0.25, 0)).toArray(), 34, 0, 0, T);
		st.pipe.post.dof = 6;
	}},
	// 37. 54.97 (закат) старт: бегуны в колодках, табло реакции
	{a: 54.97, f: ({st, u, T}) => {
		const L = B(st, T, 'dusk', {az: 40});
		['sprinter', 'tall', 'thrower', 'coach'].forEach((id, i) => {
			const z = laneZ(1 + i * 2), yaw = -PI / 2;
			put(st, id, L.w(-29.6, 0, z), {clip: 'Crouch_Idle_Loop', ct: 0.4 + i * 0.2, yaw, face: {eye: 'dot', mouth: 'flat', brow: -0.5}, pre: (c: Char) => { c.bend(/^spine_0[123]$/, 0.25, 0, 0); c.arm('R', ry(-0.15, -1, -0.15, yaw)); c.arm('L', ry(0.15, -1, -0.15, yaw)); }});
		});
		drawLed((L.parts as any).reaction, 'REACTION', '0.110');
		cam(st, L.w(-34.5, 0.9, laneZ(0) - 1.6 + u * 0.3), L.w(-28, 0.8, laneZ(4)), 40, 0, 0, T);
	}},
	// 38. 56.43 стартёр стреляет: облачко дыма
	{a: 56.43, f: ({st, t, T}) => {
		const L = B(st, T, 'dusk', {az: -40});
		const yaw = PI / 2 + 0.2;
		const c = put(st, 'starter', L.w(-31.5, 0, 3.3), {ct: T, yaw, face: {eye: 'half', mouth: 'flat', blink: blink(T)}, pre: (c: Char) => { c.arm('R', ry(-0.2, 1, 0.05, yaw)); c.hand('R', 'grip'); }});
		const hp = c.handPos('R'); prop1(props(st).gun, hp.clone().add(V(0, 0.06, 0)), [-PI / 2, 0, 0]);
		cam(st, L.w(-26, 1.3, -1.2), L.w(-31, 2.0, 3.8), 38, 0, 0, T);
		const q = P2(st, hp.clone().add(V(0, 0.35, 0)).toArray());
		if (t > 0.08) st.ov.cloud(q[0], q[1] - 40 * (t - 0.08), 70 + 60 * (t - 0.08), clamp((t - 0.08) / 0.7, 0.01, 0.99), {seed: 3});
	}},
	// 39. 57.13 стартёр с красным флажком (фальстарт), табло REACTION 0.110
	{a: 57.13, f: ({st, t, T}) => {
		const L = B(st, T, 'dusk', {az: -30});
		drawLed((L.parts as any).reaction, 'REACTION', '0.110');
		const yaw = -PI / 2 - 0.35;
		const raise = eOut(pr(t, 1.6, 0.35));
		const c = put(st, 'starter', L.w(-24.8, 0, 4.4), {ct: T, yaw, face: {eye: 'half', mouth: 'frown', brow: -0.3, blink: blink(T), talk: t > 0.3 && t < 1.2 ? talk(T) : 0}, pre: (c: Char) => { c.arm('L', ry(lerp(0.9, 0.5, raise), lerp(0.05, 0.8, raise), 0.3, yaw)); c.hand('L', 'grip'); }});
		const hp = c.handPos('L'); const fl = prop1(props(st).flag, hp.clone().add(V(0, -0.05, 0)), [0, yaw + PI / 2, lerp(-0.2, 0.15, raise)]);
		(fl.userData.cloth as THREE.Mesh).rotation.y = 0.25 * Math.sin(T * 6);
		cam(st, L.w(-25.9, 1.5, 9.6), L.w(-26, 1.6, 4.2), 40, 0, 0, T);
	}},
	// 40. 59.63 дорожка общим планом
	{a: 59.63, f: ({st, u, T}) => {
		const L = B(st, T, 'dusk', {az: 60});
		['thrower', 'sprinter', 'tall'].forEach((id, i) => put(st, id, L.w(-27 + i * 1.6, 0, laneZ(2 + i * 2)), {ct: T + i, yaw: -0.4 + i * 0.4, face: {eye: 'half', mouth: 'flat'}}));
		cam(st, L.w(-34 + u * 0.3, 1.6, laneZ(0) - 3), L.w(-24, 1.4, laneZ(5)), 40, 0, 0, T);
	}},
];

export const act1: Shot[] = shots.map(driftWrap({0: 0.3, 23.1: 0.2, 26.17: 0.1, 10.27: 0.3, 41.53: 0.3})).map(qaWrap);
