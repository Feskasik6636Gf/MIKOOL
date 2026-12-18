// Акт 16 (701.06–817): «Садись! Они потеряют звук!» Прилив с двух сторон; малышка плывёт, Beans подхватывает её.
// Левая пятка гаснет, ты спотыкаешься; Beans опускает голову; память о Кевине. Перестаёшь тратить — отдаёшь обратно.
// Разворот, прыжок на нос, бег по спине — 3–пауза–3; последние три мили тебя несут. Рассвет: 17 островков спят на пляже.
// Слаши для Dash; жёлтый грузовик с заправкой, папа машет. День 1001: ноги как бетон; праздник; статуя; бабушка со щенком; холм.
import * as THREE from 'three';
import type {Shot} from './common';
import {put, pr, PI, P2, stext} from './common';
import {cam, driftWrap} from './drift';
import {qaWrap} from './qa';
import {V, eOut, eIO, clamp, lerp, back} from '../engine/core';
import {FACES} from '../engine/face';
import type {Stage} from '../engine/stage';
import type {Char} from '../engine/char';
import {keepHead} from '../kit/frame';
import {heroZ, SAND_W} from '../film/sets/bay';
import {useTown, townParts, hillY, PARK, DOOR} from '../film/sets/town';
import {useRoom, ROOM} from '../film/sets/extra';
import {makeSlushie, makeTruck, makeCereal, makeCooler} from '../film/props';
import {ct} from './act2';
import {runner, rider, dashFace} from './act1';
import {slump} from './act7b';
import {dogOf, kevin, placeDog} from './act7';
import {blink, W, propOf, fwd, inHand} from './beans';
import {bay, herdF, BX, TL} from './act15';

const OX = 12000;
const town = (st: Stage, T: number, focus: number[], az = 60, preset = 'sunset_side_long') => { st.lightShot(preset as any, {expo: 1.12, focus: V(focus[0], focus[1], focus[2]), az}); const L = useTown(st, T); const P = townParts(L); P.splash.visible = false; return {L, P}; };
const hillPt = (z: number, x = -1.6) => V(OX + x, hillY(x, z), z);
const pup = (st: Stage) => dogOf(st, 'pup16', {col: '#8a4a26', dark: '#4a2414', muzzle: '#c8a888', s: 0.55, pup: true});
const sepia = (st: Stage) => { st.pipe.post.setSat = 0.2; st.pipe.post.vig = 0.95; };
/** герой на спине Beans: локальная точка (x, z) → мир; ориентация по движению */
const _rc = new THREE.Raycaster();
/** точка на спине Beans (x,z — локаль Beans) → мир; высота — лучом сверху по реальной геометрии */
function onBack(P: any, x: number, z: number) {
	const g = P.beans.g; g.updateMatrixWorld(true); const w = g.localToWorld(V(x, P.beans.backY(x, z), z));
	_rc.set(V(w.x, w.y + 200, w.z), V(0, -1, 0)); _rc.far = 400;
	const hits = _rc.intersectObject(g, true).filter((h) => (h.object as any).visible !== false && !((h.object as any).material?.side === THREE.BackSide));
	if (hits.length) w.y = hits[0].point.y + 0.05; return w;
}
/** кольца на пятке */
function heel(st: Stage, c: Char, n: number, alpha = 1, color = '#ffffff') {
	const fl = c.bones['foot_l'].getWorldPosition(V(0, 0, 0)); const q = P2(st, W(fl));
	for (let i = 0; i < n; i++) { const rr = 26 + i * 8; const pts: [number, number][] = []; for (let j = 0; j <= 16; j++) { const a = PI * 1.05 + (j / 16) * PI * 0.9; pts.push([q[0] + Math.cos(a) * rr, q[1] + 20 + Math.sin(a) * rr * 0.8]); }
		st.ov.chalk(pts, alpha, {w: 4, color, seed: i}); }
	return q;
}
const say = (st: Stage, c: Char, f: number, T: number) => { const hp = c.headPos(); const d = fwd(c.root.rotation.y); cam(st, [hp.x + d.x * f, hp.y - 0.05, hp.z + d.z * f], [hp.x, hp.y - 0.1, hp.z], 36, 0, 0, T); keepHead(st, c, 0.1); };
/** жёлтый грузовик с заправкой на платформе */
const gasTruck = (st: Stage) => propOf(st, 'gasTruck16', () => { const t = makeTruck(5, 'MERIDIAN MOVERS'); const g = t.g;
	const top = t.deck + 0.02; const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.3, 6), new THREE.MeshToonMaterial({color: '#e8483a'})); canopy.position.set(0, top + 3.2, -1); canopy.castShadow = true; g.add(canopy);
	for (const x of [-1.6, 1.6]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.2, 8), new THREE.MeshToonMaterial({color: '#f4f0e8'})); p.position.set(x, top + 1.6, -1); g.add(p); }
	for (const x of [-0.7, 0.7]) { const pm = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.3, 0.4), new THREE.MeshToonMaterial({color: '#2a6ad8'})); pm.position.set(x, top + 0.65, -1); pm.castShadow = true; g.add(pm); }
	(g as any).__t = t; return g; });

const S = {
	get: ct(701.06), lose: ct(701.92), out: ct(703.30), right: ct(704.62), tide: ct(705.74), small: ct(708.58), feet: ct(710.80), hook: ct(713.02),
	dark: ct(716.08), stumble: ct(719.20), lower: ct(720.46), dog: ct(722.14), wait: ct(724.82), stop: ct(727.38), soft: ct(728.90), give: ct(731.28),
	line: ct(732.52), turn: ct(735.26), horrible: ct(736.50), mouth: ct(738.30), jump: ct(740.84), nose: ct(741.52), back_: ct(743.80), three: ct(746.80),
	hear: ct(749.60), last: ct(751.50), carries: ct(755.20), sunrise: ct(757.18), face: ct(761.62), water: ct(764.20), slush: ct(765.20), where: ct(767.68),
	truck: ct(769.68), dad: ct(773.68), d1001: ct(774.68), noon: ct(776.66), cement: ct(777.90), city: ct(781.18), statue: ct(783.72), cereal: ct(785.60),
	lady: ct(787.14), died: ct(789.96), carry: ct(791.64), sausage: ct(794.48), grandson: ct(797.38), like: ct(798.06), feetL: ct(800.38), thousand: ct(802.26),
	moto: ct(805.30), shoes: ct(807.56), bottom: ct(809.10), dont: ct(811.96), half: ct(813.80), surrender: ct(815.84),
};
/** r8: Dash sat on thin air on the beach — a cooler under his pelvis */
function seatDash(st: Stage, d: Char) {
	const p = new THREE.Vector3(); ((d as any).pelvis as THREE.Object3D).getWorldPosition(p); const yaw = d.root.rotation.y; const b = fwd(yaw);
	const c = propOf(st, 'cooler16', makeCooler); const h = Math.max(0.2, p.y - 0.1);
	c.position.set(p.x - b.x * 0.05, 0, p.z - b.z * 0.05); c.rotation.set(0, yaw, 0); c.scale.set(1, h, 1);
}

const shots: Shot[] = [
	// 701.1 — «Садись!»: Dash кричит, тянет руку
	{a: S.get, in: 'whipR', f: ({st, t, T}) => {
		const {L, tl} = bay(st, T); runner(st, tl); const {c} = rider(st, L, tl, dashFace(tl, 1), {gap: 1.2, reach: eOut(clamp(t / 0.4))});
		const hp = c.headPos(); cam(st, [hp.x - 0.4, hp.y + 0.1, hp.z + 2.0], [hp.x, hp.y - 0.05, hp.z], 36, 0, 0.012, T); keepHead(st, c, 0.1);
		stext(st, 'GET ON!', 1480, 280, 100 * back(pr(t, 0.05, 0.2)), {color: '#ffe08a'});
	}},
	// 701.9 — «Они потеряют звук!»: мел — волны звука от пяток, затухают
	{a: S.lose, f: ({st, t, T}) => {
		const {L, tl} = bay(st, T); const hc = runner(st, tl); rider(st, L, tl, dashFace(tl, 1), {gap: 1.2, point: 1});
		const z = hc.root.position.z; cam(st, [BX - 4.5, 1.1, z - 3], [BX, 0.9, z], 44, 0, 0.01, T);
		const fl = hc.bones['foot_l'].getWorldPosition(V(0, 0, 0)); const q = P2(st, W(fl)); for (let i = 0; i < 4; i++) st.ov.circle(q[0], q[1], 40 + i * 50 + (t * 120) % 50, 20 + i * 22, 1, {w: 5, color: `rgba(255,255,255,${0.7 - i * 0.16})`, seed: i});
	}},
	// 703.3 — «У тебя кончится!»
	{a: S.out, in: 'whipL', f: ({st, t, T}) => {
		const {L, tl} = bay(st, T); runner(st, tl); const {c} = rider(st, L, tl, dashFace(tl, 1), {gap: 1.2});
		const hp = c.headPos(); cam(st, [hp.x + 1.6, hp.y, hp.z + 1.2], [hp.x, hp.y - 0.05, hp.z], 34, 0, 0.012, T); keepHead(st, c, 0.1); void t;
	}},
	// 704.6 — он прав: лицо героя, пот
	{a: S.right, f: ({st, T}) => {
		const {tl} = bay(st, T); const c = runner(st, tl, {...FACES.worried, sweat: 3, blink: blink(T, 1)});
		const hp = c.headPos(); cam(st, [hp.x + 0.3, hp.y, hp.z + 1.5], [hp.x, hp.y - 0.05, hp.z], 34, 0, 0.006, T); keepHead(st, c, 0.1);
	}},
	// 705.7 — впереди прилив с обеих сторон: сверху, мел-стрелки сходятся над косой
	{a: S.tide, in: 'whipU', f: ({st, t, T}) => {
		const {P, tl} = bay(st, T, {az: 40}); const z = heroZ(tl); runner(st, tl); herdF(st, P, T, z - 240, {gait: 0.6, n: 17});
		cam(st, [BX - 10, 160, z - 40], [BX, 0, z + 220], 50, 0, 0, T);
		const a = P2(st, [BX - 120, 0, z + 260]), b = P2(st, [BX + 120, 0, z + 260]), m = P2(st, [BX, 0, z + 260]); const k = eOut(pr(t, 0.2, 1.4));
		st.ov.chalk([a, [lerp(a[0], m[0], k), lerp(a[1], m[1], k)]], 1, {w: 10, color: '#bfe6ff'}); st.ov.chalk([b, [lerp(b[0], m[0], k), lerp(b[1], m[1], k)]], 1, {w: 10, color: '#bfe6ff'});
		stext(st, 'TIDE', 960, 260, 100 * back(pr(t, 0.4, 0.2)), {color: '#bfe6ff'});
	}},
	// 708.6 — позади самая маленькая уже плывёт…
	{a: S.small, f: ({st, t, T}) => {
		const {P, tl} = bay(st, T, {az: 40}); const z = heroZ(tl) - 300; herdF(st, P, T, z, {gait: 0.6, n: 5});
		const b = P.babies[0]; b.g.position.set(-75, -10, z - 120); b.update(T, {gait: 0.9, headUp: 0.5, look: [0, 0.6], blink: blink(T, 1), stride: 40});
		const hp = b.headPos(); cam(st, [hp.x - 38, 3, hp.z + 42], [hp.x, hp.y - 2, hp.z], 44, 0, 0.004, T);
		st.ov.splash(V(hp.x, 0, hp.z + 6), (t * 0.8) % 1, {size: 1.4, n: 14, seed: Math.floor(t * 0.8)});
	}},
	// 710.8 — …передние лапы тянутся к песку
	{a: S.feet, in: 'whipR', f: ({st, t, T}) => {
		const {P, tl} = bay(st, T, {az: 40}); const z = heroZ(tl) - 300; herdF(st, P, T, z, {gait: 0.6, n: 5});
		const b = P.babies[0]; b.g.position.set(-62, -9, z - 110); b.update(T, {gait: 0.9, headUp: 0.6, look: [0, 0.6], blink: blink(T, 1), stride: 40});
		const kp = b.kneePos(0, 1); cam(st, [kp.x - 34, 9, kp.z + 34], [kp.x + 10, 1, kp.z], 46, 0, 0.004, T);
		const q = P2(st, [-SAND_W / 2 + BX, 0, kp.z]); const r = P2(st, W(kp)); st.ov.chalk([r, q], eOut(pr(t, 0.3, 0.8)), {w: 7, color: '#ffe08a'});
	}},
	// 713.0 — Beans подсовывает ногу ей под живот и поднимает
	{a: S.hook, f: ({st, t, T}) => {
		const {P, tl} = bay(st, T, {az: 40}); const z = heroZ(tl) - 300; herdF(st, P, T, z, {gait: 0.6, n: 5});
		const kp = P.beans.kneePos(2, 1); const k = eOut(clamp((t - 0.4) / 1.4)); const b = P.babies[0];
		b.g.position.set(kp.x - BX + 4, lerp(-9, -1, k), kp.z + 6); b.update(T, {gait: lerp(0.9, 0.4, k), headUp: 0.4, look: [0, 0.3], blink: blink(T, 1), stride: 40});
		cam(st, [kp.x + 90, 14, kp.z + 70], [kp.x, 10, kp.z], 46, 0, 0.004, T);
		if (k > 0.6) stext(st, 'UP!', 1520, 300, 110 * back(pr(t, 1.2, 0.2)), {color: '#ffe08a'});
	}},
	// 716.1 — в трёх милях от берега левая пятка гаснет
	{a: S.dark, in: 'zoom', f: ({st, t, T}) => {
		const {tl} = bay(st, T); const c = runner(st, tl, {...FACES.strain, sweat: 3}); const fl = c.bones['foot_l'].getWorldPosition(V(0, 0, 0));
		cam(st, [fl.x - 1.2, 0.3, fl.z - 0.6], [fl.x, 0.2, fl.z], 32, 0, 0.004, T);
		if (t < 1.2) heel(st, c, 1, clamp(1 - t / 1.2) * 0.8);
		stext(st, '3 MI', 1500, 290, 100 * back(pr(t, 0.2, 0.2)), {color: '#fffdf5'}); if (t > 1.2) stext(st, '0', 960, 820, 110 * back(pr(t, 1.25, 0.2)), {color: '#ff6a5a'});
	}},
	// 719.2 — ты спотыкаешься
	{a: S.stumble, f: ({st, t, T}) => {
		const {tl} = bay(st, T); const k = Math.sin(clamp(t / 1.2) * PI); const z = heroZ(TL(S.stumble)) + t * 10;
		const c = put(st, 'you', [BX, 0, z], {clip: 'Sprint_Loop', ct: tl * 2.6, yaw: 0.15 * k, rx: 0.35 * k, face: {...FACES.scared, sweat: 3}});
		cam(st, [BX - 4, 1.0, z - 1], [BX, 0.9, z + 0.5], 44, 0.08 * k, 0.02 * k, T); st.ov.dust(V(BX, 0.05, z + 0.4), t, {size: 0.16, radius: 0.7, n: 8, seed: 4}); void c;
	}},
	// 720.5 — Beans опускает голову: огромная морда за спиной
	{a: S.lower, in: 'whipD', f: ({st, t, T}) => {
		const {P} = bay(st, T, {az: 40}); const z = heroZ(TL(S.stumble)) + 13 + t * 3;
		const c = put(st, 'you', [BX, 0, z], {clip: 'Jog_Fwd_Loop', ct: T * 1.2, yaw: 0, face: {...FACES.worried, sweat: 3}});
		herdF(st, P, T, z - 150, {gait: 0.3, headUp: lerp(0.1, -0.45, eIO(clamp(t / 1.2))), look: [0, 0.2], n: 5});
		cam(st, [BX + 14, 2.5, z + 10], [BX, 6, z - 30], 50, 0, 0, T); void c;
	}},
	// 722.1 — и вспоминаешь старого пса, сидящего на полпути вверх по холму (сепия)
	{a: S.dog, f: ({st, t, T}) => {
		town(st, T, [OX, 15, 112]); sepia(st);
		const p = V(OX, hillY(0, 112), 112); placeDog(kevin(st), W(p), PI, 0, {sit: 1, wag: 0.2, look: 0.5});
		cam(st, [OX + 4.5 - t * 0.2, hillY(4.5, 112) + 0.9, 112.4], [p.x, p.y + 0.45, p.z], 40, 0, 0, T);
	}},
	// 724.8 — ждёт, когда за ним вернутся
	{a: S.wait, in: 'zoom', f: ({st, t, T}) => {
		town(st, T, [OX, 15, 112]); sepia(st);
		const p = V(OX, hillY(0, 112), 112); placeDog(kevin(st), W(p), PI, 0, {sit: 1, wag: 0.1, look: 0.8});
		const hp = kevin(st).head.getWorldPosition(V(0, 0, 0)); cam(st, [hp.x + 1.3, hp.y + 0.05, hp.z + 0.2], [hp.x, hp.y, hp.z], 34, 0, 0, T); void t;
	}},
	// 727.4 — ты перестаёшь тратить энергию
	{a: S.stop, f: ({st, t, T}) => {
		const {tl} = bay(st, T); const z = heroZ(tl) - 30; const c = put(st, 'you', [BX, 0, z], {clip: 'Jog_Fwd_Loop', ct: T * 2.0, yaw: 0, face: {...FACES.calm, eye: 'half', blink: blink(T, 1)}});
		const hp = c.headPos(); cam(st, [hp.x + 0.4, hp.y, hp.z + 1.6], [hp.x, hp.y - 0.05, hp.z], 34, 0, 0.004, T); keepHead(st, c, 0.1); void t;
	}},
	// 728.9 — короткие шаги, мягкие колени
	{a: S.soft, in: 'whipR', f: ({st, t, T}) => {
		const {tl} = bay(st, T); const z = heroZ(tl) - 30; const c = put(st, 'you', [BX, 0, z], {clip: 'Jog_Fwd_Loop', ct: T * 2.2, yaw: 0, face: {...FACES.calm}});
		const kp = c.bones['calf_l'].getWorldPosition(V(0, 0, 0)); cam(st, [kp.x - 2, 0.5, kp.z + 0.4], [kp.x, 0.45, kp.z], 40, 0, 0.003, T);
		stext(st, 'SHORT STEPS', 1460, 260, 84 * back(pr(t, 0.1, 0.2)), {color: '#ffe08a'}); stext(st, 'SOFT KNEES', 1460, 370, 84 * back(pr(t, 0.7, 0.2)), {color: '#ffe08a'});
	}},
	// 731.3 — ты отдаёшь её обратно
	{a: S.give, f: ({st, t, T}) => {
		const {tl} = bay(st, T); const z = heroZ(tl) - 30; const c = put(st, 'you', [BX, 0, z], {clip: 'Jog_Fwd_Loop', ct: T * 2.0, yaw: 0, face: {...FACES.determined}});
		const fl = c.bones['foot_l'].getWorldPosition(V(0, 0, 0)); cam(st, [fl.x - 1.4, 0.35, fl.z + 0.3], [fl.x, 0.2, fl.z], 36, 0, 0.003, T);
		const q = P2(st, W(fl)); if (fl.y < 0.12) { st.ov.chalk([[q[0], q[1] - 200], [q[0], q[1] - 40]], 1, {w: 10, color: '#7ad87a'}); stext(st, '+1', q[0] + 90, q[1] - 140, 80, {color: '#7ad87a'}); } void t;
	}},
	// 732.5 — одна белая линия обвивает лодыжку
	{a: S.line, in: 'zoom', f: ({st, t, T}) => {
		const {tl} = bay(st, T); const z = heroZ(tl) - 30; const c = put(st, 'you', [BX, 0, z], {clip: 'Jog_Fwd_Loop', ct: T * 2.0, yaw: 0, face: {...FACES.determined}});
		const fl = c.bones['foot_l'].getWorldPosition(V(0, 0, 0)); cam(st, [fl.x - 1.0, 0.3, fl.z - 0.5], [fl.x, 0.2, fl.z], 30, 0, 0.003, T);
		heel(st, c, 1, eOut(pr(t, 0.2, 1.2)), '#ffffff'); st.ov.star(...(P2(st, [fl.x, fl.y + 0.1, fl.z]) as [number, number]), 22 * back(pr(t, 1.3, 0.2)), {fill: '#ffffff'});
	}},
	// 735.3 — ты разворачиваешься
	{a: S.turn, f: ({st, t, T}) => {
		const {P} = bay(st, T, {az: 40}); const z = heroZ(TL(S.turn)) - 30; const yw = lerp(0, PI, eIO(clamp(t / 0.8)));
		const c = put(st, 'you', [BX, 0, z], {clip: t < 0.8 ? 'Jog_Fwd_Loop' : 'Sprint_Loop', ct: T * 2.0, yaw: yw, face: {...FACES.determined, brow: -0.8}});
		herdF(st, P, T, z - 170, {gait: 0.5, headUp: -0.3, n: 5});
		cam(st, [BX + 3.5, 1.2, z + 3], [BX, 1.2, z - 2], 44, 0, 0.004, T); void c;
	}},
	// 736.5 — одну ужасную секунду…
	{a: S.horrible, in: 'whipL', f: ({st, t, T}) => {
		const {L, tl} = bay(st, T); const z = heroZ(TL(S.turn)) - 30; void tl;
		const {c} = rider(st, L, TL(S.horrible), {...FACES.shocked, eye: 'wide', blink: 0}, {gap: -3, x: 2.5});
		const hp = c.headPos(); cam(st, [hp.x + 0.3, hp.y + 0.05, hp.z + 1.6], [hp.x, hp.y - 0.05, hp.z], 34, 0, 0.006, T); keepHead(st, c, 0.1); void z; void t;
	}},
	// 738.3 — Dash думает, что ты сейчас вбежишь ей прямо в пасть
	{a: S.mouth, f: ({st, t, T}) => {
		const {P} = bay(st, T, {az: 40}); const z0 = heroZ(TL(S.turn)) - 30;
		herdF(st, P, T, z0 - 170 + t * 30, {gait: 0.5, headUp: -0.35, mouth: 0.7, n: 5});
		const z = z0 - t * 8; put(st, 'you', [BX, 0, z], {clip: 'Sprint_Loop', ct: T * 2.6, yaw: PI, face: {...FACES.determined}});
		cam(st, [BX - 3, 1.2, z + 7], [BX, 6, z - 40], 50, 0, 0.006, T);
		stext(st, '?!', 1560, 300, 120 * back(pr(t, 0.5, 0.2)), {color: '#ff8a7a'});
	}},
	// 740.8 — и тут ты прыгаешь
	{a: S.jump, in: 'flash', f: ({st, t, T}) => {
		const {P} = bay(st, T, {az: 40}); const z0 = heroZ(TL(S.turn)) - 30 - 2.3 * 8;
		herdF(st, P, T, z0 - 90, {gait: 0.5, headUp: -0.2, mouth: 0.2, n: 5}); const hp = P.beans.headPos();
		const k = eOut(clamp(t / 0.7)); const y = lerp(0, hp.y + 1, k), z = lerp(z0, hp.z + 2, k);
		const c = put(st, 'you', [BX, y, z], {clip: k < 0.15 ? 'Jump_Start' : 'Jump_Loop', ct: k < 0.15 ? t : T, yaw: PI, face: {...FACES.determined, brow: -0.9}});
		cam(st, [BX + 95, 14, z0 + 35], [BX, y + 1, lerp(z0, z, 0.6)], 42, 0, 0, T); void c;
	}},
	// 741.5 — приземляешься на переносицу
	{a: S.nose, f: ({st, t, T}) => {
		const {P} = bay(st, T, {az: 40}); const z0 = heroZ(TL(S.turn)) - 30 - 2.3 * 8;
		herdF(st, P, T, z0 - 90, {gait: 0.5, headUp: -0.1, n: 5}); const hp = P.beans.headPos();
		const c = put(st, 'you', [hp.x, hp.y + 1.2, hp.z + 2], {clip: t < 0.4 ? 'Jump_Land' : 'Sprint_Loop', ct: t < 0.4 ? t : T * 2.6, yaw: PI, face: {...FACES.determined}});
		cam(st, [hp.x + 6, hp.y + 3, hp.z + 8], [hp.x, hp.y + 1, hp.z], 46, 0, 0.02 * Math.exp(-t * 6), T);
		if (t < 0.3) st.ov.dust(V(hp.x, hp.y + 1.2, hp.z + 2), t, {size: 0.5, radius: 1.5, n: 10, seed: 3}); void c;
	}},
	// 743.8 — бежишь между её глаз и дальше по спине
	{a: S.back_, in: 'whipR', f: ({st, t, T}) => {
		const {P} = bay(st, T, {az: 40}); const bz = heroZ(TL(S.turn)) - 140 + t * 20;
		herdF(st, P, T, bz, {gait: 0.5, headUp: 0, n: 5}); const lz = lerp(80, 30, clamp(t / 3)); const p = onBack(P, 0, lz);
		put(st, 'you', W(p), {clip: 'Sprint_Loop', ct: T * 2.6, yaw: PI, face: {...FACES.determined}});
		cam(st, [p.x + 9, p.y + 4, p.z - 12], [p.x, p.y + 1, p.z], 46, 0, 0.004, T);
	}},
	// 746.8 — три шага, пауза, ещё три
	{a: S.three, f: ({st, t, T}) => {
		const {P} = bay(st, T, {az: 40}); const bz = heroZ(TL(S.turn)) - 80 + t * 20; herdF(st, P, T, bz, {gait: 0.5, n: 5});
		const ph = t % 1.6; const mv = ph < 0.9; const lz = 20 - Math.floor(t / 1.6) * 3 - Math.min(ph, 0.9) / 0.9 * 3; const p = onBack(P, 0, lz);
		const c = put(st, 'you', W(p), {clip: mv ? 'Jog_Fwd_Loop' : 'Idle_Loop', ct: mv ? T * 1.6 : T, yaw: PI, face: {...FACES.calm, mouth: 'smile'}});
		cam(st, [p.x + 3.5, p.y + 1.2, p.z - 2], [p.x, p.y + 0.8, p.z], 44, 0, 0, T); void c;
		const n = Math.min(6, Math.floor(ph / 0.3) + 1 + Math.floor(t / 1.6) * 3); for (let i = 0; i < n; i++) { const gx = 1380 + i * 60 + (i >= 3 ? 70 : 0); st.ov.chalk([[gx, 250], [gx, 340]], 1, {w: 10, color: '#ffe08a', seed: i}); }
	}},
	// 749.6 — здесь, наверху, она тебя прекрасно слышит: глаз мягко прикрыт, ухо
	{a: S.hear, in: 'zoom', f: ({st, t, T}) => {
		const {P} = bay(st, T, {az: 40}); const bz = heroZ(TL(S.turn)) - 60 + t * 20; herdF(st, P, T, bz, {gait: 0.5, n: 5});
		P.beans.update(T, {gait: 0.5, headUp: 0.1, look: [0, 0.3], blink: 0.45, stride: 70});
		const p = onBack(P, 0, 14); put(st, 'you', W(p), {clip: 'Jog_Fwd_Loop', ct: T * 1.6, yaw: PI, face: {...FACES.calm, mouth: 'smile'}});
		const ey = P.beans.eyePos(1); cam(st, [p.x + 4, p.y + 2, p.z - 5], [p.x, p.y + 1, p.z], 44, 0, 0, T); void ey;
		const q = P2(st, [p.x, p.y + 0.2, p.z]); for (let i = 0; i < 3; i++) st.ov.circle(q[0], q[1], 30 + i * 26 + (t * 60) % 26, 14 + i * 10, 1, {w: 4, color: 'rgba(255,255,255,0.7)', seed: i});
	}},
	// 751.5 — и последние три мили самого длинного забега в жизни…
	{a: S.last, f: ({st, t, u, T}) => {
		const {P, L} = bay(st, T, {preset: 'sunset_low_back', az: 20}); const bz = heroZ(TL(S.last)) + t * 30; herdF(st, P, T, bz, {gait: 0.5, n: 17});
		const p = onBack(P, 0, 10); put(st, 'you', W(p), {clip: 'Sitting_Idle_Loop', ct: T * 0.4, yaw: 0, face: {...FACES.happy, eye: 'closed'}});
		rider(st, L, TL(S.last) + t, {...dashFace(T), mouth: 'smile'}, {gap: 0, x: 40}); P.motos[0].g.position.z = bz + 80;
		cam(st, [BX + 120 - u * 40, 70, bz + 260], [BX, 20, bz - 60], 50, 0, 0, T);
		stext(st, '3 MI', 1500, 280, 90 * back(pr(t, 0.3, 0.2)), {color: '#fffdf5'});
	}},
	// 755.2 — тебя несёт кто-то другой: ты сидишь на спине, глаза закрыты
	{a: S.carries, in: 'whipU', f: ({st, t, T}) => {
		const {P} = bay(st, T, {preset: 'sunset_low_back', az: 20}); const bz = heroZ(TL(S.last)) + 120 + t * 30; herdF(st, P, T, bz, {gait: 0.5, n: 17});
		const p = onBack(P, 0, 10); const c = put(st, 'you', W(p), {clip: 'Sitting_Idle_Loop', ct: T * 0.4, yaw: 0, face: {...FACES.happy, eye: 'closed'}});
		const hp = c.headPos(); cam(st, [hp.x + 1.8, hp.y + 0.3, hp.z + 2.2], [hp.x, hp.y - 0.3, hp.z], 40, 0, 0.003, T);
	}},
	// 757.2 — на рассвете 17 маленьких островков спят на пляже
	{a: S.sunrise, in: 'flash', f: ({st, u, T}) => {
		const {P} = bay(st, T, {preset: 'sunset_low_back', az: 160, focusZ: 1300}); herdF(st, P, T, 1260, {gait: 0, n: 17, sleep: 1, y: -6});
		cam(st, [BX + 60 - u * 20, 90, 1500], [BX, 0, 1150], 50, 0, 0, T);
		stext(st, '17', 1560, 290, 130, {color: '#ffe08a'});
	}},
	// 761.6 — Dash лежит лицом в песок
	{a: S.face, f: ({st, t, T}) => {
		bay(st, T, {preset: 'sunset_low_back', az: 160, focusZ: 1300});
		const d = put(st, 'dash', [BX + 2, 0.05, 1300], {clip: 'Death01', ct: 2.3, yaw: 0.6, pre: slump, face: {mouth: 'wavy', eye: 'x', blink: 0}});
		const hp = d.headPos(); cam(st, [hp.x + 1.6, 0.8, hp.z + 1.4], [hp.x, 0.2, hp.z], 40, 0, 0, T); void t;
	}},
	// 764.2 — «Воды.»: рука поднимается
	{a: S.water, in: 'whipD', f: ({st, t, T}) => {
		bay(st, T, {preset: 'sunset_low_back', az: 160, focusZ: 1300});
		const d = put(st, 'dash', [BX + 2, 0.05, 1300], {clip: 'Death01', ct: 2.3, yaw: 0.6, face: {mouth: 'wavy', eye: 'half', talk: 0.3, blink: 0},
			pre: (c) => { slump(c); c.arm('R', V(0.1, 0.9, 0.2).normalize(), V(0.1, 0.95, 0.1).normalize(), eOut(clamp(t / 0.5))); c.hand('R', 'open'); }});
		const hp = d.headPos(); cam(st, [hp.x + 1.2, 0.6, hp.z + 1.8], [hp.x, 0.4, hp.z], 40, 0, 0, T);
		stext(st, 'WATER…', 1500, 290, 90 * back(pr(t, 0.1, 0.2)), {color: '#bfe6ff'});
	}},
	// 765.2 — ты протягиваешь ему синий слаши
	{a: S.slush, f: ({st, t, T}) => {
		bay(st, T, {preset: 'sunset_low_back', az: 160, focusZ: 1300});
		const d = put(st, 'dash', [BX + 2, 0.05, 1300], {clip: 'Sitting_Idle_Loop', ct: T * 0.3, yaw: 0.6, face: {mouth: 'o', eye: 'wide', blink: 0}}); d.root.position.y = 0.05; d.sync(1); seatDash(st, d);
		const c = put(st, 'you', [BX + 2.9, 0, 1301.3], {clip: 'Idle_Loop', ct: T, yaw: -2.3, face: {...FACES.smug, blink: blink(T, 1)},
			pre: (c) => { const y = c.root.rotation.y; c.arm('R', fwd(y).add(V(0, -0.4, 0)).normalize(), fwd(y).add(V(0, 0.05, 0)).normalize()); c.hand('R', 'grip'); }});
		inHand(propOf(st, 'slush16', makeSlushie), c, 'R', -0.06);
		cam(st, [BX + 4.2, 1.2, 1298.4], [BX + 2.4, 0.7, 1300.6], 44, 0, 0, T); void t;
	}},
	// 767.7 — «Да откуда ты его взял?»
	{a: S.where, in: 'whipL', f: ({st, t, T}) => {
		bay(st, T, {preset: 'sunset_low_back', az: 160, focusZ: 1300});
		const d = put(st, 'dash', [BX + 2, 0.05, 1300], {clip: 'Sitting_Idle_Loop', ct: T * 0.3, yaw: 0.6, face: {mouth: 'open', eye: 'wide', brow: 0.6, talk: 0.45 * Math.abs(Math.sin(T * 9)), blink: blink(T, 2)},
			pre: (c) => { const y = c.root.rotation.y; c.arm('R', fwd(y).add(V(0, -0.3, 0)).normalize(), fwd(y).add(V(0, 0.4, 0)).normalize()); c.hand('R', 'grip'); }});
		inHand(propOf(st, 'slush16', makeSlushie), d, 'R', -0.06); seatDash(st, d); say(st, d, 1.6, T); void t;
	}},
	// 769.7 — мимо катится знакомый жёлтый грузовик, везёт заправку
	{a: S.truck, f: ({st, t, T}) => {
		bay(st, T, {preset: 'sunset_low_back', az: 160, focusZ: 1300});
		const g = gasTruck(st); g.position.set(BX - 6, 0, 1270 + t * 7); g.rotation.set(0, 0, 0); (g as any).__t.update(T, 7);
		put(st, 'dash', [BX + 2, 0.05, 1300], {clip: 'Sitting_Idle_Loop', ct: T * 0.3, yaw: -0.6, face: {mouth: 'o', eye: 'dot', blink: 0}});
		put(st, 'you', [BX + 2.9, 0, 1301.3], {clip: 'Idle_Loop', ct: T, yaw: -1.4, face: {mouth: 'smile', eye: 'half', blink: blink(T, 1)}});
		cam(st, [BX + 6, 1.4, 1306], [BX - 4, 2.5, 1290 + t * 5], 48, 0, 0, T);
	}},
	// 773.7 — папа машет из кабины
	{a: S.dad, in: 'zoom', f: ({st, t, T}) => {
		bay(st, T, {preset: 'sunset_low_back', az: 160, focusZ: 1300});
		const g = gasTruck(st); const tr = (g as any).__t; g.position.set(BX - 6, 0, 1300 + t * 7); g.rotation.set(0, 0, 0); tr.update(T, 7);
		const cp = g.localToWorld(tr.cab.clone()); const d = put(st, 'dad', [cp.x, cp.y - 0.4, cp.z], {clip: 'Driving_Loop', ct: T, yaw: 0, face: {...FACES.happy, blink: blink(T, 3)},
			pre: (c) => { c.arm('L', V(0.9, 0.4, 0).normalize(), V(0.3, 0.95, 0).normalize()); c.hand('L', 'open'); c.bend(/^lowerarm_l$/, 0, 0, Math.sin(T * 9) * 0.35); }});
		const hp = d.headPos(); cam(st, [hp.x + 2.6, hp.y + 0.1, hp.z + 1.4], [hp.x, hp.y, hp.z], 38, 0, 0, T);
	}},
	// 774.7 — ДЕНЬ 1001
	{a: S.d1001, in: 'flash', f: ({st, t, T}) => {
		st.lightShot('room_blinds', {focus: V(24000 + ROOM.bed.x, 0.8, ROOM.bed.z), az: 30}); useRoom(st, T);
		const c = put(st, 'you', [24000 + ROOM.bed.x, 0.66, ROOM.bed.z + 0.55], {clip: 'Death01', ct: 2.3, yaw: 0, pre: slump, face: {mouth: 'wavy', eye: 'closed', blink: 0}}); void c;
		cam(st, [24000 + ROOM.bed.x + 2.2, 1.8, ROOM.bed.z + 2.4], [24000 + ROOM.bed.x, 0.7, ROOM.bed.z], 46, 0, 0, T);
		stext(st, 'DAY 1001', 960, 250, 120 * back(pr(t, 0.05, 0.25)), {color: '#fffdf5'});
	}},
	// 776.7 — просыпаешься в полдень
	{a: S.noon, f: ({st, t, T}) => {
		st.lightShot('room_blinds', {focus: V(24000 + ROOM.bed.x, 0.8, ROOM.bed.z), az: 30}); useRoom(st, T);
		const c = put(st, 'you', [24000 + ROOM.bed.x, 0.66, ROOM.bed.z + 0.55], {clip: 'Death01', ct: 2.3, yaw: 0, pre: slump, face: {mouth: 'flat', eye: t > 0.4 ? 'half' : 'closed', blink: 0}});
		const hp = c.headPos(); cam(st, [hp.x + 0.35, hp.y + 1.5, hp.z + 0.3], [hp.x, hp.y, hp.z], 40, 0, 0, T);
		const cx = 1540, cy = 330; st.ov.circle(cx, cy, 100, 100, 1, {w: 7}); st.ov.chalk([[cx, cy], [cx, cy - 80]], 1, {w: 9, color: '#ffe08a'}); stext(st, 'NOON', cx, cy + 160, 80, {color: '#ffe08a'});
	}},
	// 777.9 — ноги будто залили мокрым бетоном
	{a: S.cement, in: 'whipR', f: ({st, t, T}) => {
		st.lightShot('room_blinds', {focus: V(24000, 0.8, 0), az: 30}); useRoom(st, T);
		const c = put(st, 'you', [24000 + 0.2, 0, -0.4 + t * 0.25], {clip: 'Walk_Loop', ct: T * 0.35, yaw: 0.2, face: {...FACES.strain, sweat: 2}});
		const kp = c.bones['calf_l'].getWorldPosition(V(0, 0, 0)); cam(st, [kp.x + 1.8, 0.7, kp.z + 1.4], [kp.x, 0.5, kp.z], 42, 0, 0, T);
		for (const s of ['calf_l', 'calf_r']) { const q = P2(st, W(c.bones[s].getWorldPosition(V(0, 0, 0)))); st.ov.circle(q[0], q[1], 60, 90, 1, {w: 6, color: '#a8a8a8', seed: s.length}); }
		stext(st, 'CEMENT', 1500, 290, 100 * back(pr(t, 0.3, 0.2)), {color: '#c8c8c8'});
	}},
	// 781.2 — снаружи весь город празднует
	{a: S.city, f: ({st, t, T}) => {
		const {L} = town(st, T, [OX - 2, 1, -20], 60, 'sunset_front_warm');
		const ppl: [string, number, number][] = [['town', -3, -18], ['townf', -1, -20], ['c1', 1.2, -17], ['c2', -4.6, -22], ['townf2', 2.4, -21], ['town2', 0.2, -24], ['c3', -2, -15.5], ['c4', 3.4, -16.4]];
		ppl.forEach(([id, x, z], i) => put(st, id, L.w(x, 0, z), {clip: 'Dance_Loop', ct: T + i * 0.37, yaw: Math.sin(i * 2) * 1.5, face: {...FACES.laugh, blink: blink(T, i)}}));
		cam(st, L.w(-0.5, 2.6, -8), L.w(-0.8, 1.2, -19), 54, 0, 0, T);
		for (let i = 0; i < 18; i++) { const x = 200 + ((i * 211) % 1500), y = 80 + ((t * 300 + i * 97) % 700); st.ov.star(x, y, 12, {seed: i, fill: ['#ff9ac8', '#ffe08a', '#bfe6ff', '#7ad87a'][i % 4]}); }
	}},
	// 783.7 — в парке ставят статую (под брезентом, табличка 1000 DAYS)
	{a: S.statue, in: 'whipL', f: ({st, t, u, T}) => {
		const {L, P} = town(st, T, [OX + PARK.x, 3, PARK.z], 60, 'sunset_front_warm'); P.statue.visible = true;
		put(st, 'town', L.w(PARK.x + 3, 0, PARK.z + 3.4), {clip: 'Idle_FoldArms_Loop', ct: T, yaw: -2.4, face: {...FACES.happy}});
		cam(st, L.w(PARK.x - 6 + u * 1.2, 1.7, PARK.z + 8), L.w(PARK.x, 2.0, PARK.z), 38, 0, 0, T); void t;
	}},
	// 785.6 — звонят из компании хлопьев: коробка с бегущим героем, телефон звенит
	{a: S.cereal, f: ({st, t, T}) => {
		st.lightShot('room_lamp_warm', {focus: V(24000, 1, 0), az: 30}); useRoom(st, T);
		const b = propOf(st, 'cereal16', makeCereal); b.position.set(24000 - 2.4, 0.9, 1.2); b.rotation.set(0, PI / 2 - 0.3, 0); b.scale.setScalar(1.4);
		const bp = b.getWorldPosition(V(0, 0, 0)); cam(st, [bp.x + 1.1, bp.y + 0.3, bp.z + 0.3], [bp.x, bp.y + 0.2, bp.z], 36, 0, 0, T);
		const sh = Math.sin(T * 40) * 6; stext(st, 'RING RING', 1460 + sh, 280, 90, {color: '#ffe08a'});
		stext(st, 'YOUR FACE HERE', 760, 860, 64 * back(pr(t, 0.4, 0.2)), {color: '#fffdf5'}); void t;
	}},
	// 787.1 — и маленькая старушка у двери с поводком
	{a: S.lady, in: 'whipR', f: ({st, t, T}) => {
		const {L} = town(st, T, [OX + DOOR.x, 1, DOOR.z - 2], 60, 'sunset_front_warm');
		const g = put(st, 'granny', L.w(DOOR.x, 0, DOOR.z - 1.6), {clip: 'Idle_Loop', ct: T, yaw: PI, s: 0.94, face: {mouth: 'smile', eye: 'happy', blink: blink(T, 4)},
			pre: (c) => { const y = c.root.rotation.y; c.arm('R', fwd(y).add(V(0.2, -0.6, 0)).normalize(), fwd(y).add(V(0, 0.1, 0)).normalize()); c.hand('R', 'grip'); }});
		const h = g.gripPos('R'); const lp = h.clone().add(V(0.1, -0.9, -0.3)); st.ov.chalk([P2(st, W(h)), P2(st, W(lp))], 1, {w: 4, color: '#c84a4a'});
		cam(st, L.w(DOOR.x + 1.2, 1.4, DOOR.z - 4.2), L.w(DOOR.x, 1.1, DOOR.z - 1.6), 42, 0, 0, T); void t;
	}},
	// 790.0 — Кевин умер прошлой зимой: холм в снегу, пустое место на полпути (сепия)
	{a: S.died, f: ({st, t, u, T}) => {
		town(st, T, [OX, 15, 112], 60, 'overcast_break'); sepia(st); st.pipe.post.setSat = 0.1;
		const p = V(OX, hillY(0, 112), 112); cam(st, [OX + 4.8 - u * 0.4, hillY(4.8, 112) + 1.0, 112.4], [p.x, p.y + 0.4, p.z], 40, 0, 0, T);
		for (let i = 0; i < 40; i++) st.ov.circle((i * 137 + t * 30) % 1920, (i * 89 + t * 140) % 1080, 4, 4, 1, {w: 3, color: '#ffffff', seed: i});
	}},
	// 791.6 — ты каждое утро носил его на этот холм (сепия)
	{a: S.carry, in: 'whipU', f: ({st, t, T}) => {
		town(st, T, [OX, 20, 113]); sepia(st);
		const p = hillPt(110 + t * 0.6, -0.2); const c = put(st, 'you3', W(p), {clip: 'Walk_Carry_Loop', ct: T * 0.7, yaw: 0, face: {mouth: 'smile', eye: 'half', blink: blink(T, 1)}});
		const hm = c.handPos('L').add(c.handPos('R')).multiplyScalar(0.5); placeDog(kevin(st), [hm.x, hm.y - 0.1, hm.z], PI / 2, 0, {carried: 1, wag: 1, look: 0.4});
		cam(st, [p.x + 3.2, p.y + 1.2, p.z + 2.4], [p.x, p.y + 1.0, p.z], 42, 0, 0, T);
	}},
	// 794.5 — она протягивает крошечную коричневую сосиску с ушами
	{a: S.sausage, f: ({st, t, T}) => {
		const {L} = town(st, T, [OX + DOOR.x, 1, DOOR.z - 2], 60, 'sunset_front_warm');
		const g = put(st, 'granny', L.w(DOOR.x, 0, DOOR.z - 1.6), {clip: 'Idle_Loop', ct: T, yaw: PI, s: 0.94, face: {mouth: 'smile', eye: 'happy', blink: blink(T, 4)},
			pre: (c) => { const y = c.root.rotation.y; for (const s of ['L', 'R'] as const) { c.arm(s, fwd(y).add(V(0, -0.25, 0)).normalize(), fwd(y).add(V(0, 0.15, 0)).normalize()); c.hand(s, 'open'); } }});
		const hm = g.handPos('L').add(g.handPos('R')).multiplyScalar(0.5); const d = pup(st); placeDog(d, [hm.x, hm.y - 0.05, hm.z], 0, 0, {carried: 1, wag: 1, look: 0.3});
		const hp = d.head.getWorldPosition(V(0, 0, 0)); cam(st, [hp.x + 0.25, hp.y + 0.05, hp.z - 0.9], [hp.x, hp.y - 0.05, hp.z], 34, 0, 0, T);
		stext(st, 'SAUSAGE?', 1500, 290, 90 * back(pr(t, 0.6, 0.2)), {color: '#ffe08a'});
	}},
	// 797.4 — «Его внук»
	{a: S.grandson, in: 'whipL', f: ({st, t, T}) => {
		const {L} = town(st, T, [OX + DOOR.x, 1, DOOR.z - 2], 60, 'sunset_front_warm');
		const g = put(st, 'granny', L.w(DOOR.x, 0, DOOR.z - 1.6), {clip: 'Idle_Loop', ct: T, yaw: PI, s: 0.94, face: {mouth: 'smile', eye: 'happy', talk: 0.4 * Math.abs(Math.sin(T * 8)), blink: blink(T, 4)}});
		say(st, g, 1.6, T); void t;
	}},
	// 798.1 — «Подумала, может, выведешь его погулять»: щенок на поводке у твоих ног
	{a: S.like, f: ({st, t, T}) => {
		const {L} = town(st, T, [OX + DOOR.x, 1, DOOR.z - 2], 60, 'sunset_front_warm');
		put(st, 'granny', L.w(DOOR.x, 0, DOOR.z - 1.6), {clip: 'Idle_Loop', ct: T, yaw: PI, s: 0.94, face: {mouth: 'smile', eye: 'happy', talk: 0.4 * Math.abs(Math.sin(T * 8)), blink: blink(T, 4)}});
		put(st, 'you', L.w(DOOR.x + 0.2, 0, DOOR.z - 2.9), {clip: 'Idle_Loop', ct: T, yaw: 0.1, face: {mouth: 'small', eye: 'dot', blink: blink(T, 1)}});
		placeDog(pup(st), L.w(DOOR.x + 0.6, 0, DOOR.z - 2.4), -2.2, T * 0.5, {wag: 1, look: 0.6});
		cam(st, L.w(DOOR.x + 2.6, 1.1, DOOR.z - 4.4), L.w(DOOR.x + 0.2, 0.8, DOOR.z - 2.2), 44, 0, 0, T); void t;
	}},
	// 800.4 — ты смотришь на свои ноги
	{a: S.feetL, in: 'whipD', f: ({st, t, T}) => {
		const {L} = town(st, T, [OX + DOOR.x, 0.3, DOOR.z - 3], 60, 'sunset_front_warm');
		const c = put(st, 'you', L.w(DOOR.x + 0.2, 0, DOOR.z - 2.9), {clip: 'Idle_Loop', ct: T, yaw: 0.1, face: {mouth: 'small', eye: 'dot'}});
		const hp = c.headPos(); cam(st, [hp.x + 0.7, hp.y + 0.2, hp.z + 0.6], [hp.x, 0.15, hp.z + 0.15], 46, 0, 0, T); void t;
	}},
	// 802.3 — 1000 дней, тысячи миль
	{a: S.thousand, f: ({st, t, T}) => {
		const {L} = town(st, T, [OX + DOOR.x, 0.3, DOOR.z - 3], 60, 'sunset_front_warm');
		const c = put(st, 'you', L.w(DOOR.x + 0.2, 0, DOOR.z - 2.9), {clip: 'Idle_Loop', ct: T, yaw: 0.1, face: {mouth: 'small', eye: 'dot'}});
		const fl = c.bones['foot_l'].getWorldPosition(V(0, 0, 0)); cam(st, [fl.x + 0.6, 0.35, fl.z + 0.9], [fl.x, 0.1, fl.z], 36, 0, 0, T);
		stext(st, `${Math.floor(lerp(1, 1000, eOut(clamp(t / 1.4))))} DAYS`, 1480, 260, 90, {color: '#fffdf5'}); stext(st, '1000s MI', 1480, 380, 80 * back(pr(t, 1.2, 0.2)), {color: '#ffe08a'});
	}},
	// 805.3 — столько скорости, что обгонишь мотоцикл
	{a: S.moto, in: 'whipR', f: ({st, t, T}) => {
		const {L} = town(st, T, [OX + DOOR.x, 0.3, DOOR.z - 3], 60, 'sunset_front_warm');
		const c = put(st, 'you', L.w(DOOR.x + 0.2, 0, DOOR.z - 2.9), {clip: 'Idle_Loop', ct: T, yaw: 0.1, face: {mouth: 'small', eye: 'dot'}});
		const fl = c.bones['foot_l'].getWorldPosition(V(0, 0, 0)); cam(st, [fl.x + 0.6, 0.35, fl.z + 0.9], [fl.x, 0.1, fl.z], 36, 0, 0, T);
		heel(st, c, 6, 0.9); stext(st, 'FASTER THAN A BIKE', 1380, 300, 90 * back(pr(t, 0.2, 0.2)), {color: '#ffe08a'});
	}},
	// 807.6 — ты надеваешь кроссовки
	{a: S.shoes, f: ({st, t, T}) => {
		const {L} = town(st, T, [OX + DOOR.x, 0.3, DOOR.z - 3], 60, 'sunset_front_warm');
		const c = put(st, 'you', L.w(DOOR.x + 0.2, 0, DOOR.z - 2.9), {clip: 'Crouch_Idle_Loop', ct: T * 0.5, yaw: 0.1, face: {...FACES.calm, mouth: 'smile'}});
		placeDog(pup(st), L.w(DOOR.x + 0.9, 0, DOOR.z - 2.5), -2.0, T * 0.5, {sit: 1, wag: 1, look: 0.5});
		const hp = c.headPos(); cam(st, [hp.x + 1.6, hp.y + 0.2, hp.z + 1.0], [hp.x, hp.y - 0.4, hp.z], 40, 0, 0, T); void t;
	}},
	// 809.1 — у подножия холма щенок смотрит на тебя снизу вверх
	{a: S.bottom, in: 'flash', f: ({st, t, T}) => {
		town(st, T, [OX, 1, 50]);
		const c = put(st, 'you', W(hillPt(48, -1.6)), {clip: 'Idle_Loop', ct: T, yaw: 0, face: {mouth: 'flat', eye: 'dot', blink: blink(T, 1)}});
		const pp = hillPt(48.7, -1.1); placeDog(pup(st), W(pp), PI - 0.3, 0, {sit: 1, wag: 0.6, look: 1});
		const hp = pup(st).head.getWorldPosition(V(0, 0, 0)); cam(st, [hp.x + 0.3, hp.y + 0.05, hp.z + 0.9], [hp.x - 0.2, hp.y + 0.6, hp.z - 0.4], 44, 0, 0, T); void c; void t;
	}},
	// 812.0 — «Даже не думай»: ты грозишь пальцем
	{a: S.dont, f: ({st, t, T}) => {
		town(st, T, [OX, 1, 50]);
		const c = put(st, 'you', W(hillPt(48, -1.6)), {clip: 'Idle_Loop', ct: T, yaw: 0.6, face: {mouth: 'flat', eye: 'half', brow: -0.6, talk: 0.4 * Math.abs(Math.sin(T * 9)), blink: blink(T, 1)},
			pre: (c) => { const y = c.root.rotation.y; c.arm('R', fwd(y).add(V(0, -0.5, 0)).normalize(), fwd(y).add(V(0, 0.1, 0)).normalize()); c.hand('R', 'point'); }});
		placeDog(pup(st), W(hillPt(48.7, -1.1)), PI - 0.3, 0, {sit: 1, wag: 0.6, look: 1});
		const hp = c.headPos(); cam(st, [hp.x + 1.4, hp.y - 0.2, hp.z + 1.7], [hp.x, hp.y - 0.3, hp.z], 40, 0, 0, T); keepHead(st, c, 0.12); void t;
	}},
	// 813.8 — на полпути он садится
	{a: S.half, in: 'whipU', f: ({st, t, u, T}) => {
		town(st, T, [OX, 15, 94]);
		const pp = hillPt(94, -1.2); placeDog(pup(st), W(pp), PI, 0, {sit: 1, wag: 0.4, look: 0.4});
		put(st, 'you', W(hillPt(97, -1.6)), {clip: 'Idle_Loop', ct: T, yaw: PI - 0.3, face: {mouth: 'flat', eye: 'half', blink: blink(T, 1)}});
		cam(st, [OX + 3.6, pp.y + 1.4, 90 - u * 0.5], [OX - 1.4, pp.y + 0.6, 95], 44, 0, 0, T); void t;
	}},
	// 815.8 — ты сдаёшься: несёшь его наверх, закат
	{a: S.surrender, f: ({st, t, T}) => {
		town(st, T, [OX, 20, 100], 60, 'sunset_low_back');
		const p = hillPt(95 + t * 0.6, -1.4); const c = put(st, 'you', W(p), {clip: 'Walk_Carry_Loop', ct: T * 0.7, yaw: 0, face: {mouth: 'smile', eye: 'happy', blink: blink(T, 1)}});
		const hm = c.handPos('L').add(c.handPos('R')).multiplyScalar(0.5); placeDog(pup(st), [hm.x, hm.y - 0.05, hm.z], PI / 2, 0, {carried: 1, wag: 1, look: 0.4});
		const k = eIO(clamp(t / 2.5)); cam(st, [p.x + lerp(2.6, 6, k), p.y + lerp(1.0, 4, k), p.z - lerp(2.6, 9, k)], [p.x, p.y + 1.0, p.z], 44, 0, 0, T);
	}},
];
export const act16: Shot[] = shots.map(driftWrap({})).map(qaWrap);
