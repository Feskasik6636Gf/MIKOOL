// Акт 13 (480.7–543.2): день 400 — Beans слезает со спины мамы и делает первые шаги по долине (две мили, шесть ног) и тут же
// идёт за тобой в школу: налево — исчез лес, направо — ещё один; стоп — она садится. Учёные тратят $8 млн, брат решает даром:
// кроссовки на швабре отстукивают твой ритм — подбородок Beans в окне: твои шаги были первыми, что она слышала.
// День 500: город нанимает тебя выгуливать малышку. Грузовой лифт, секвойя вместо палки, «повернись», «сидеть», «не трогай поезда». «Стоять» — никогда.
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
import {makeBeast, Beast} from '../film/beast';
import {useMeridian, mamaPose, onMama, MAMA} from '../film/sets/meridian';
import {useStreet, streetParts, EDGE_X} from '../film/sets/street';
import {useTown, townParts, SCHOOL, HILL} from '../film/sets/town';
import {daySign} from './daysign';
import {ct} from './act2';
import {blink, W, propOf, fwd, rgt, runCt} from './beans';

// ---------- Beans: одна на сцену ----------
export function beansOf(st: Stage): Beast {
	const s = st as any; if (!s.__beans) { const b = makeBeast({seed: 21, rx: 38, ry: 27, rz: 100, hip: 40, skin: '#e8a08a', belly: '#f8e2c4', stripe: '#c87a72', moss: 0.15, head: 0.8, eye: 0.32, baby: true} as any);
		st.scene.add(b.g); s.__beans = b; const r0 = st.reset.bind(st); st.reset = () => { r0(); b.g.visible = false; }; }
	const b = s.__beans as Beast; b.g.visible = true; b.g.scale.setScalar(1); b.g.rotation.set(0, 0, 0); return b;
}
/** прозрачный воздух долины: дымка только вдали (иначе Beans/мама выцветают) */
export function clearAir(st: Stage, near = 500, far = 5000) { st.pipe.post.haze = 0.12; st.pipe.post.hazeNear = near; st.pipe.post.hazeFar = far; const f = st.scene.fog as THREE.Fog | null; if (f) { f.near = near; f.far = far; } }
/** мама стоит (время заморожено, как после остановки) */
const MT = 60 + 441.9 - 429;
function valley(st: Stage, T: number, focus: THREE.Vector3, preset: any = 'sunset_side_long', az = -60) {
	st.lightShot(preset, {expo: 1.1, focus, az}); const L = useMeridian(st, T); const m = mamaPose(L, MT, {still: true}); clearAir(st); return {L, m};
}
const town = (st: Stage, T: number, focus: number[], az = 60) => { st.lightShot('sunset_side_long', {expo: 1.12, focus: V(focus[0], focus[1], focus[2]), az}); const L = useTown(st, T); townParts(L).splash.visible = false; return L; };
const OX = 12000;
/** Beans в городе: стоит за холмами, голова над крышами, смотрит на точку */
function beansTown(st: Stage, T: number, at: number[], yaw: number, o: {gait?: number; crouch?: number; headUp?: number; sit?: number} = {}) {
	const b = beansOf(st); b.g.position.set(at[0], at[1], at[2]); b.g.rotation.y = yaw; b.update(T, {gait: o.gait ?? 0, bob: 0.4, crouch: (o.crouch ?? 0) + (o.sit ?? 0) * 0.8, headUp: o.headUp ?? 0.1, blink: (T % 3.1) < 0.12 ? 1 : 0}); return b;
}
// ---------- кухня ----------
const KX = EDGE_X + 7, KZ = -60;
function kitchen(st: Stage, T: number) {
	st.lightShot('sunset_front_warm', {focus: V(9000 + KX, 1.3, KZ), az: -90, expo: 1.0});
	const L = useStreet(st, T); const P = streetParts(L); P.convoy.forEach((c) => (c.t.g.visible = false)); P.dogs.forEach((d) => (d.visible = false)); P.slush.visible = false; return {L};
}
function makeBroom() {
	const g = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.3, 8), toon('#c8a060')); st.position.y = 0.65; g.add(st);
	for (const s of [-1, 1]) { const sh = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.18, 4, 10), toon('#e8e2d6')); sh.rotation.x = PI / 2; sh.scale.set(1.2, 1, 0.8); sh.position.set(s * 0.09, 0.05, 0.05); g.add(sh); const so = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.03, 0.3), toon('#d85a30')); so.position.set(s * 0.09, 0.015, 0.05); g.add(so); }
	return g;
}
function makeRedwood() {
	const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.6, 80, 14), toon('#8a4a32')); tr.position.y = 40; g.add(tr);
	for (let i = 0; i < 7; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(9 - i * 0.9, 16, 12), toon(i % 2 ? '#3a6a3a' : '#4a7a42')); c.position.y = 34 + i * 7; g.add(c); }
	for (let i = 0; i < 8; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 1.0, 7, 6), toon('#6a3a28')); const a = (i / 8) * PI * 2; r.position.set(Math.cos(a) * 3, -1.5, Math.sin(a) * 3); r.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); g.add(r); }
	return g;
}
function makeTrain() {
	const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const car = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.6, 14), toon(i === 0 ? '#d85a4a' : '#e8e4dc')); car.position.set(0, 2.2, -i * 15); g.add(car); const st = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.5, 14.2), toon('#3a3a44')); st.position.set(0, 3.7, -i * 15); g.add(st); }
	const rail = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 400), toon('#5a5560')); rail.position.set(0, 0.1, -60); g.add(rail); return g;
}

const S = {
	d400: ct(480.74), steps: ct(484.10), long: ct(486.26), follow: ct(489.56), left: ct(492.76), forest: ct(493.78), right: ct(496.68), another: ct(497.88),
	stop: ct(499.24), sits: ct(500.52), sci: ct(502.02), bro: ct(507.10), shoes: ct(509.08), tap: ct(510.60), chin: ct(514.36), months: ct(516.04),
	first: ct(518.78), d500: ct(521.96), best: ct(525.72), lift: ct(527.50), stick: ct(531.70), teach: ct(535.26), trains: ct(537.32), refuse: ct(538.92), stay: ct(542.78),
};
const shots: Shot[] = [
	// 480.7 — ДЕНЬ 400: Beans сползает со спины матери (по боку, как с горки)
	{a: S.d400, in: 'flash', f: ({st, t, u, T}) => {
		const {L, m} = valley(st, T, V(6000, 60, 0));
		const mp = m.g.getWorldPosition(V(0, 0, 0)); const k = eIO(clamp(u * 1.1));
		const b = beansOf(st); const from = onMama(L, V(MAMA.rx * 0.4, MAMA.ry * 0.95, 30)); const to = V(mp.x + MAMA.rx + 60, 0, mp.z + 40);
		b.g.position.lerpVectors(from, to, k); b.g.position.y = lerp(from.y - 40, 0, k); b.g.rotation.set(0, PI / 2 - 0.3, -0.5 * (1 - k)); b.update(T, {gait: 0.12, crouch: 0.4 * (1 - k), headUp: -0.2});
		cam(st, [mp.x + 520, 60, mp.z + 380], [mp.x + 120, 80, mp.z + 20], 44, 0, 0, T);
		const ds = [mp.x + 470, 30, mp.z + 330]; void ds;
		stext(st, 'DAY 400', 960, 240, 130 * back(pr(t, 0.1, 0.25)), {color: '#fffdf5'});
	}},
	// 484.1 — первые шаги по дну долины
	{a: S.steps, f: ({st, t, T}) => {
		const {m} = valley(st, T, V(6000, 40, 0));
		const mp = m.g.getWorldPosition(V(0, 0, 0)); const b = beansOf(st); b.g.position.set(mp.x + MAMA.rx + 60 + t * 9, 0, mp.z + 40 + t * 4); b.g.rotation.y = PI / 2 - 0.3; b.update(T, {gait: 0.18, bob: 1, headUp: 0.2, look: [0.3, 0]});
		const hp = b.g.position; cam(st, [hp.x + 90, 8, hp.z + 170], [hp.x + 10, 40, hp.z], 40, 0, 0, T);
		if (Math.sin(T * 0.18 * PI * 2) > 0.95) st.ov.dust(V(hp.x, 0.3, hp.z + 60), 0.3, {n: 10, size: 6, radius: 18, seed: 5});
	}},
	// 486.3 — две мили длиной, шесть ног: подписи мелом
	{a: S.long, in: 'whipR', f: ({st, t, T}) => {
		const {m} = valley(st, T, V(6000, 40, 0));
		const mp = m.g.getWorldPosition(V(0, 0, 0)); const b = beansOf(st); const bp = V(mp.x + MAMA.rx + 78 + t * 9, 0, mp.z + 48 + t * 4); b.g.position.copy(bp); b.g.rotation.y = PI / 2 - 0.3; b.update(T, {gait: 0.18, bob: 1, headUp: 0.2});
		cam(st, [bp.x - 20, 30, bp.z + 330], [bp.x, 40, bp.z], 46, 0, 0, T);
		const f = fwd(b.g.rotation.y); const a = P2(st, [bp.x - f.x * 110, 4, bp.z - f.z * 110]), c = P2(st, [bp.x + f.x * 140, 4, bp.z + f.z * 140]);
		st.ov.chalk([a, c], eOut(pr(t, 0.1, 0.6)), {w: 9}); stext(st, '2 MILES', (a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + 80, 100 * back(pr(t, 0.4, 0.2)), {color: '#fffdf5'});
		stext(st, '6 LEGS', 1540, 260, 100 * back(pr(t, 1.4, 0.2)), {color: '#ffe08a'});
	}},
	// 489.6 — и первым делом она идёт за тобой в школу: ты с рюкзаком, над крышами — её голова
	{a: S.follow, f: ({st, t, T}) => {
		const L = town(st, T, [OX - 3, 1, -30], 60);
		const c = put(st, 'you3', L.w(-3, 0, -20 - t * 1.4), {clip: 'Walk_Loop', ct: T * 0.8, yaw: PI, face: {mouth: 'smile', eye: 'dot', blink: blink(T, 1)}});
		beansTown(st, T, L.w(-10, 0, 250), PI, {gait: 0.05, headUp: 0.3});
		const hp = c.headPos(); cam(st, [hp.x + 1.6, 1.3, hp.z - 3.4], [hp.x, 3.5, hp.z + 20], 50, 0, 0, T);
		stext(st, 'SCHOOL →', 1500, 900, 80 * back(pr(t, 0.3, 0.2)), {color: '#fffdf5'});
	}},
	// 492.8 — ты сворачиваешь налево…
	{a: S.left, in: 'whipL', f: ({st, t, T}) => {
		const L = town(st, T, [OX, 1, -40], 60);
		const c = put(st, 'you3', L.w(-3 + eIO(clamp(t / 0.7)) * -2.5, 0, -40), {clip: 'Walk_Loop', ct: T * 0.8, yaw: PI - eIO(clamp(t / 0.7)) * PI / 2, face: {mouth: 'flat', eye: 'dot'}});
		const hp = c.headPos(); cam(st, [hp.x + 6, 6, hp.z - 6], [hp.x, 0.5, hp.z], 44, 0, 0, T);
		st.ov.chalk([[1400, 320], [1260, 320]], eOut(pr(t, 0.1, 0.3)), {w: 12, color: '#ffe08a'}); st.ov.chalk([[1300, 280], [1255, 320], [1300, 360]], eOut(pr(t, 0.3, 0.2)), {w: 12, color: '#ffe08a'});
	}},
	// 493.8 — где-то под тобой исчезает лес: у подножия зверя деревья проваливаются в пыль
	{a: S.forest, f: ({st, t, T}) => {
		const {m} = valley(st, T, V(6000, 30, 0));
		const mp = m.g.getWorldPosition(V(0, 0, 0)); const b = beansOf(st); const bp = V(mp.x + MAMA.rx + 140, 0, mp.z + 120); b.g.position.copy(bp); b.g.rotation.y = -0.2 - eIO(clamp(t / 1.2)) * 0.8; b.update(T, {gait: 0.18, bob: 1, headUp: 0.1});
		cam(st, [bp.x + 260, 50, bp.z + 260], [bp.x - 10, 30, bp.z], 42, 0, 0, T);
		st.ov.dust(V(bp.x - 60, 2, bp.z + 50), t * 0.7, {n: 22, size: 14, radius: 70, seed: 6, life: 2.4});
		stext(st, 'POOF', 1500, 300, 120 * back(pr(t, 0.8, 0.2)), {color: '#fffdf5'});
	}},
	// 496.7 — направо…
	{a: S.right, in: 'whipR', f: ({st, t, T}) => {
		const L = town(st, T, [OX, 1, -40], 60);
		const c = put(st, 'you3', L.w(-5.5 + eIO(clamp(t / 0.7)) * 1.5, 0, -40 + eIO(clamp(t / 0.7)) * 0), {clip: 'Walk_Loop', ct: T * 0.8, yaw: -PI / 2 - eIO(clamp(t / 0.7)) * PI / 2, face: {mouth: 'flat', eye: 'dot'}});
		const hp = c.headPos(); cam(st, [hp.x + 6, 6, hp.z - 6], [hp.x, 0.5, hp.z], 44, 0, 0, T);
		st.ov.chalk([[1260, 320], [1400, 320]], eOut(pr(t, 0.1, 0.3)), {w: 12, color: '#ffe08a'}); st.ov.chalk([[1360, 280], [1405, 320], [1360, 360]], eOut(pr(t, 0.3, 0.2)), {w: 12, color: '#ffe08a'});
	}},
	// 497.9 — минус ещё один
	{a: S.another, f: ({st, t, T}) => {
		const {m} = valley(st, T, V(6000, 30, 0));
		const mp = m.g.getWorldPosition(V(0, 0, 0)); const b = beansOf(st); const bp = V(mp.x + MAMA.rx + 100, 0, mp.z + 200); b.g.position.copy(bp); b.g.rotation.y = -1.0 + eIO(clamp(t / 0.9)) * 1.4; b.update(T, {gait: 0.18, bob: 1, headUp: 0.1});
		cam(st, [bp.x + 280, 60, bp.z + 200], [bp.x, 30, bp.z], 42, 0, 0, T);
		st.ov.dust(V(bp.x + 40, 2, bp.z + 60), t * 0.8, {n: 22, size: 14, radius: 70, seed: 9, life: 2.0});
		stext(st, '−2', 1540, 300, 130 * back(pr(t, 0.5, 0.2)), {color: '#ff8a7a'});
	}},
	// 499.2 — ты останавливаешься
	{a: S.stop, in: 'zoom', f: ({st, t, T}) => {
		const L = town(st, T, [OX, 1, -40], 60);
		const c = put(st, 'you3', L.w(-4, 0, -44), {clip: 'Idle_Loop', ct: T, yaw: PI, face: {mouth: 'flat', eye: 'dot', brow: 0.3, blink: blink(T, 1)}, turn: [0, 0.6 * eOut(clamp(t / 0.4)), 0]});
		const hp = c.headPos(); cam(st, [hp.x + 0.5, hp.y, hp.z - 2.0], [hp.x, hp.y - 0.1, hp.z], 36, 0, 0, T); keepHead(st, c, 0.1);
	}},
	// 500.5 — Beans садится (земля вздрагивает)
	{a: S.sits, f: ({st, t, T}) => {
		const L = town(st, T, [OX, 1, -40], 60);
		put(st, 'you3', L.w(-4, 0, -44), {clip: 'Idle_Loop', ct: T, yaw: 0, face: {mouth: 'o', eye: 'wide'}});
		beansTown(st, T, L.w(-6, 0, 210), PI, {sit: eOut(clamp(t / 0.8)), headUp: 0.2});
		cam(st, L.w(-3.4, 1.2, -50), L.w(-5, 30, 100), 46, 0, t > 0.6 && t < 1.0 ? 0.02 : 0, T);
	}},
	// 502.0 — команда учёных тратит 8 миллионов долларов, выясняя, как она тебя находит
	{a: S.sci, in: 'whipR', f: ({st, t, T}) => {
		const L = town(st, T, [OX + 4, 1, -30], 60);
		const s1 = put(st, 'sci', L.w(3, 0, -30), {clip: 'Idle_Talking_Loop', ct: T, yaw: -0.6, face: {mouth: 'o', eye: 'dot', brow: 0.4, talk: 0.4 * Math.abs(Math.sin(T * 9)), blink: blink(T, 2)}});
		put(st, 'scif', L.w(4.4, 0, -29.2), {clip: 'Idle_Loop', ct: T, yaw: -1.4, face: {mouth: 'flat', eye: 'dot', brow: 0.5, blink: blink(T, 3)}});
		cam(st, L.w(1.0, 1.7, -26.5), L.w(3.6, 1.4, -30), 44, 0, 0, T); void s1;
		const n = Math.floor(lerp(0, 8000000, eIn(clamp(t / 2.4)))); stext(st, '$' + n.toLocaleString('en-US'), 1460, 280, 110, {color: '#7ad87a'});
	}},
	// 507.1 — брат выясняет даром
	{a: S.bro, f: ({st, t, T}) => {
		kitchen(st, T); const L0 = useStreet(st, T);
		const b = put(st, 'bro', L0.w(KX + 0.6, 0.5, KZ + 0.4), {clip: 'Idle_Loop', ct: T, yaw: -PI / 2, s: 0.92, face: {...FACES.smug, blink: blink(T, 2)}});
		const hp = b.headPos(); const f = fwd(b.root.rotation.y); cam(st, [hp.x + f.x * 1.8, hp.y - 0.05, hp.z + f.z * 1.8 + 0.3], [hp.x, hp.y - 0.12, hp.z], 36, 0, 0, T); keepHead(st, b, 0.1);
		stext(st, '$0', 1540, 290, 140 * back(pr(t, 0.4, 0.2)), {color: '#7ad87a'});
	}},
	// 509.1 — крадёт твои кроссовки…
	{a: S.shoes, in: 'whipL', f: ({st, t, T}) => {
		kitchen(st, T); const L0 = useStreet(st, T);
		const k = eOut(clamp(t / 0.8));
		const b = put(st, 'bro', L0.w(KX + 0.6 - k * 0.5, 0.5, KZ + 0.4), {clip: 'Walk_Loop', ct: T * 0.7, yaw: PI / 2, s: 0.92, face: {...FACES.grin, eye: 'half', blink: blink(T, 2)},
			pre: (c) => { const y = c.root.rotation.y; c.arm('R', ry(-0.3, -0.4, 0.8, y).normalize(), ry(-0.1, 0.4, 0.9, y).normalize()); c.hand('R', 'grip'); }});
		const br = propOf(st, 'broom13', makeBroom); const h = b.gripPos('R'); br.position.set(h.x, h.y - 0.1, h.z); br.rotation.set(0, 0, PI); br.scale.set(0.001, 0.001, 0.001);
		const sh = propOf(st, 'shoes13', () => { const g = new THREE.Group(); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.18, 4, 10), toon('#e8e2d6')); m.rotation.x = PI / 2; m.position.set(s * 0.09, 0, 0); g.add(m); } return g; }); sh.position.set(h.x, h.y - 0.08, h.z);
		cam(st, [h.x + 1.4, 1.2, h.z + 1.6], [h.x, 1.0, h.z], 40, 0, 0, T);
	}},
	// 510.6 — привязывает к швабре и отстукивает твой ритм по полу кухни: 3 — пауза — 3
	{a: S.tap, f: ({st, t, T}) => {
		kitchen(st, T); const L0 = useStreet(st, T);
		const beat = (x: number) => { const p = x % 2.0; return p < 1.2 ? Math.abs(Math.sin((p / 0.4) * PI)) : 0; };
		const tp = beat(t);
		const b = put(st, 'bro', L0.w(KX + 1.3, 0.5, KZ + 0.6), {clip: 'Idle_Loop', ct: T, yaw: -PI / 2 + 0.3, s: 0.92, face: {mouth: 'grin', eye: 'dot', blink: blink(T, 2)},
			pre: (c) => { const y = c.root.rotation.y; c.arm('R', ry(-0.2, -0.3 + tp * 0.4, 0.9, y).normalize(), ry(0, -0.6 + tp * 0.5, 0.8, y).normalize()); c.arm('L', ry(0.2, -0.3 + tp * 0.4, 0.9, y).normalize(), ry(0, -0.6 + tp * 0.5, 0.8, y).normalize()); c.hand('R', 'grip'); c.hand('L', 'grip'); }});
		const br = propOf(st, 'broom13', makeBroom); const h = b.gripPos('R'); const f = fwd(b.root.rotation.y);
		br.position.set(h.x + f.x * 0.06, 0.52 + tp * 0.12, h.z + f.z * 0.06); br.rotation.set(0, b.root.rotation.y, 0); br.scale.setScalar(1); // r8: the stick runs up through his fist (was 0.9 m in front of it)
		const fp = br.position; const rr = rgt(b.root.rotation.y); cam(st, [fp.x + f.x * 1.1 + rr.x * 1.9, 1.4, fp.z + f.z * 1.1 + rr.z * 1.9], [fp.x - rr.x * 0.2, 1.0, fp.z - rr.z * 0.2], 46, 0, 0, T); // r8: in front of him (a chair hid the stick)
		if (tp > 0.9) { const q = P2(st, W(fp)); stext(st, 'TAP', q[0] + 120, q[1] - 140, 80, {color: '#fffdf5'}); }
		const n = Math.floor((t % 2.0) / 0.4); stext(st, ['1', '1 2', '1 2 3', '1 2 3', '1 2 3 …'][Math.min(4, n)], 1500, 280, 90, {color: '#ffe08a'});
	}},
	// 514.4 — Beans просовывает подбородок в окно
	{a: S.chin, in: 'flash', f: ({st, t, T}) => {
		kitchen(st, T); const L0 = useStreet(st, T);
		put(st, 'bro', L0.w(KX + 0.4, 0.5, KZ + 0.6), {clip: 'Hit_Knockback', ct: clamp(t / 1.2) * 0.4, yaw: -PI / 2 + 0.3, s: 0.92, face: {...FACES.jawdrop, blink: 0}});
		const b = beansOf(st); b.g.scale.setScalar(0.12); b.g.rotation.y = PI / 2; b.update(T, {gait: 0, headUp: -0.5, crouch: 1, blink: 0});
		const hp0 = b.headPos(); const target = V(...(L0.w(KX - 3.0 - (1 - eOut(clamp(t / 1.0))) * 3, 1.6, KZ + 0.5) as [number, number, number]));
		b.g.position.add(target.clone().sub(hp0)); b.g.updateMatrixWorld(true);
		cam(st, L0.w(KX + 2.6, 1.5, KZ + 2.2), [target.x, 1.4, target.z], 50, 0, t < 0.4 ? 0.02 : 0, T);
	}},
	// 516.0 — все эти месяцы ты бегал прямо у неё над головой: разрез — лента, под ней спящая Beans
	{a: S.months, f: ({st, t, u, T}) => {
		st.lightShot('room_lamp_warm', {focus: V(15000, -20, 0), az: 0});
		const b = beansOf(st); b.g.scale.setScalar(0.25); b.g.position.set(15000, -36, 0); b.g.rotation.y = 0; b.update(T, {gait: 0, headUp: 0.1, blink: 1});
		const c = put(st, 'you2', [15000 + 0.9, 0, -6], {clip: 'Jog_Fwd_Loop', ct: runCt(T, 4.5), yaw: PI, face: {...FACES.determined}});
		cam(st, [15000 + 46, -10 + u * 4, 20], [15000, -14, -4], 44, 0, 0, T);
		const q = P2(st, W(c.root.position)); st.ov.chalk([[q[0], q[1] + 30], [q[0], q[1] + 260]], eOut(pr(t, 0.3, 0.5)), {w: 8}); stext(st, 'YOU', q[0] + 100, q[1] - 40, 70, {color: '#ffe08a'});
	}},
	// 518.8 — твои шаги — первые, что она вообще слышала: глаз изнутри, мел-ритм
	{a: S.first, in: 'zoom', f: ({st, t, T}) => {
		st.lightShot('room_lamp_warm', {focus: V(15000, -20, 0), az: 0});
		const b = beansOf(st); b.g.scale.setScalar(0.25); b.g.position.set(15000, -36, 0); b.update(T, {gait: 0, headUp: 0.1, blink: t < 0.8 ? 1 : 0, look: [0, 0.6]});
		const e = b.eyePos(1); cam(st, [e.x + 6, e.y + 1.5, e.z + 8], [e.x, e.y, e.z], 34, 0, 0, T);
		const beats = [0, 0.25, 0.5, 1.25, 1.5, 1.75]; beats.forEach((b0, i) => { const k = clamp((t % 2.2 - b0) * 4); if (k > 0 && k < 1) st.ov.circle(1450 + i * 60, 300, 20 + k * 30, 20 + k * 30, 1, {w: 6, color: '#ffe08a', seed: i}); });
		stext(st, 'FIRST SOUND', 1500, 420, 80 * back(pr(t, 0.6, 0.2)), {color: '#fffdf5'});
	}},
	// 522.0 — ДЕНЬ 500: город нанимает тебя выгуливать малышку — бейдж
	{a: S.d500, in: 'flash', f: ({st, t, T}) => {
		const L = town(st, T, [OX - 2, 1, -20], 60);
		const c = put(st, 'you3', L.w(-2, 0, -20), {clip: 'Idle_Loop', ct: T, yaw: 0.4, face: {...FACES.happy, blink: blink(T, 1)}});
		const hp = c.headPos(); const f = fwd(c.root.rotation.y); cam(st, [hp.x + f.x * 2.4, hp.y - 0.3, hp.z + f.z * 2.4], [hp.x, hp.y - 0.45, hp.z], 40, 0, 0, T); keepHead(st, c, 0.1);
		stext(st, 'DAY 500', 600, 260, 110 * back(pr(t, 0.05, 0.25)), {color: '#fffdf5'}); stext(st, 'OFFICIAL BABY WALKER', 1360, 300, 70 * back(pr(t, 0.6, 0.25)), {color: '#ffe08a'});
	}},
	// 525.7 — лучшая работа на свете
	{a: S.best, f: ({st, t, T}) => {
		const {m} = valley(st, T, V(6000, 20, 0)); const mp = m.g.getWorldPosition(V(0, 0, 0));
		const b = beansOf(st); const bp = V(mp.x + 300, 0, mp.z + 200); b.g.position.copy(bp); b.g.rotation.y = -PI / 2; b.update(T, {gait: 0.05, headUp: -0.3, look: [0.4, -0.3], blink: 0});
		const hp = b.headPos(); const y = put(st, 'you3', [hp.x - 30, 0, hp.z + 6], {clip: 'Idle_Loop', ct: T, yaw: PI / 2, face: {...FACES.happy}});
		cam(st, [hp.x - 44, 3, hp.z + 18], [hp.x - 14, 12, hp.z], 46, 0, 0, T); void y;
		stext(st, '★ BEST JOB ★', 1460, 280, 90 * back(pr(t, 0.2, 0.25)), {color: '#ffe08a'});
	}},
	// 527.5 — каждое утро — грузовой лифт вниз, в долину: клеть ползёт по боку мамы
	{a: S.lift, in: 'whipD', f: ({st, t, u, T}) => {
		const {L, m} = valley(st, T, V(6000, 50, 0)); const mp = m.g.getWorldPosition(V(0, 0, 0));
		const top = onMama(L, V(MAMA.rx * 0.98, MAMA.ry * 0.15, 0)); const y = lerp(top.y, 2, eIO(u));
		const cage = propOf(st, 'lift13', () => { const g = new THREE.Group(); const fl = new THREE.Mesh(new THREE.BoxGeometry(4, 0.3, 4), toon('#5a5a66')); g.add(fl); for (const [x, z] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.15, 3, 0.15), toon('#f2c12e')); p.position.set(x, 1.5, z); g.add(p); } const rf = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.2, 4.2), toon('#f2c12e')); rf.position.y = 3; g.add(rf); return g; });
		cage.position.set(top.x + 6, y, top.z); cage.rotation.set(0, 0, 0);
		const cable = propOf(st, 'cable13', () => new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1, 6), toon('#2a2a30'))); cable.position.set(top.x + 6, (top.y + y) / 2 + 2, top.z); cable.scale.set(1, Math.max(0.1, top.y - y), 1);
		put(st, 'you3', [top.x + 6, y + 0.15, top.z], {clip: 'Idle_Loop', ct: T, yaw: PI / 2, face: {mouth: 'smile', eye: 'dot'}});
		cam(st, [top.x + 40, y + 4, top.z + 22], [top.x + 6, y + 1.2, top.z], 42, 0, 0, T); void mp; void t;
	}},
	// 529.2–531.7 — пробежка с животным… — ты бежишь, Beans трусит рядом (ноги-колонны)
	{a: ct(529.22), f: ({st, t, T}) => {
		const {m} = valley(st, T, V(6000, 20, 0)); const mp = m.g.getWorldPosition(V(0, 0, 0));
		const z = mp.z + 260 + t * 10; const y = put(st, 'you3', [mp.x + 260, 0, z], {clip: 'Sprint_Loop', ct: runCt(T, 10), yaw: 0, face: {...FACES.happy}});
		const b = beansOf(st); b.g.position.set(mp.x + 360, 0, z - 40); b.g.rotation.y = 0; b.update(T, {gait: 0.12, bob: 1, headUp: -0.1, headYaw: -0.3, look: [-0.5, -0.4]});
		cam(st, [mp.x + 245, 2.5, z + 22], [mp.x + 300, 25, z - 10], 52, 0, 0.003, T); void y;
	}},
	// 531.7 — чья идея «принести палку» — выдрать секвойю
	{a: S.stick, in: 'whipR', f: ({st, t, T}) => {
		const {m} = valley(st, T, V(6000, 30, 0)); const mp = m.g.getWorldPosition(V(0, 0, 0));
		const yp = V(mp.x + 260, 0, mp.z + 300);
		put(st, 'you3', W(yp), {clip: 'Idle_Loop', ct: T, yaw: PI / 2, face: t > 0.8 ? {...FACES.jawdrop, blink: 0} : {mouth: 'smile', eye: 'dot'}});
		const b = beansOf(st); b.g.position.set(yp.x + 150, 0, yp.z + 10); b.g.rotation.y = -PI / 2; b.update(T, {gait: 0, headUp: -0.4, look: [0, -0.5]});
		const rw = propOf(st, 'redwood13', makeRedwood); const hp = b.headPos(); const k = eOut(clamp(t / 1.2));
		rw.position.set(lerp(yp.x + 30, hp.x - 20, k), lerp(0, hp.y - 20, k), yp.z + 4); rw.rotation.set(0, 0, lerp(0, PI / 2, k));
		cam(st, [yp.x - 30, 4, yp.z + 60], [yp.x + 50, 30, yp.z], 46, 0, 0, T);
		stext(st, 'STICK?', 1500, 280, 110 * back(pr(t, 1.0, 0.2)), {color: '#ffe08a'});
	}},
	// 535.3 — учишь её поворачивать и сидеть
	{a: S.teach, f: ({st, t, T}) => {
		const {m} = valley(st, T, V(6000, 30, 0)); const mp = m.g.getWorldPosition(V(0, 0, 0));
		const yp = V(mp.x + 260, 0, mp.z + 300);
		const c = put(st, 'you3', W(yp), {clip: 'Idle_Loop', ct: T, yaw: PI / 2, face: {mouth: 'open', eye: 'dot', talk: 0.4 * Math.abs(Math.sin(T * 9))},
			pre: (cc) => { const y = cc.root.rotation.y; cc.arm('R', ry(-0.3, 0.4, 0.9, y).normalize(), ry(-0.2, 0.9, 0.4, y).normalize()); cc.hand('R', 'point'); }});
		const b = beansOf(st); b.g.position.set(yp.x + 160, 0, yp.z + 10); const sit = eOut(clamp((t - 0.9) / 0.6));
		b.g.rotation.y = -PI / 2 + Math.sin(clamp(t / 0.9) * PI) * 0.6; b.update(T, {gait: 0, headUp: 0.1, crouch: sit * 0.8});
		cam(st, [yp.x - 30, 4, yp.z + 60], [yp.x + 60, 30, yp.z], 46, 0, 0, T); void c;
		stext(st, t < 0.9 ? 'TURN' : 'SIT', 1500, 280, 110 * back(pr(t % 0.9, 0.05, 0.2)), {color: '#ffe08a'});
	}},
	// 537.3 — не трогать поезда: Beans тянется носом к составу, ты машешь «нет»
	{a: S.trains, in: 'whipL', f: ({st, t, T}) => {
		const {m} = valley(st, T, V(6000, 30, 0)); const mp = m.g.getWorldPosition(V(0, 0, 0));
		const yp = V(mp.x + 260, 0, mp.z + 300);
		put(st, 'you3', W(yp), {clip: 'Idle_No_Loop', ct: T, yaw: PI / 2, face: {mouth: 'frown', eye: 'dot', brow: -0.5}});
		const tr = propOf(st, 'train13', makeTrain); tr.position.set(yp.x + 60, 0, yp.z + 120 - t * 20); tr.rotation.y = 0;
		const b = beansOf(st); b.g.position.set(yp.x + 160, 0, yp.z + 10); b.g.rotation.y = -PI / 2 + 0.4; b.update(T, {gait: 0, headUp: -0.3, headYaw: 0.4 * (1 - clamp(t / 1.0)), look: [0.4, -0.4]});
		cam(st, [yp.x - 40, 6, yp.z + 70], [yp.x + 60, 20, yp.z + 30], 46, 0, 0, T);
		stext(st, 'NO TRAINS', 1500, 280, 90 * back(pr(t, 0.2, 0.2)), {color: '#ff8a7a'});
	}},
	// 538.9 — один трюк она наотрез отказывается учить…
	{a: S.refuse, f: ({st, t, T}) => {
		const {m} = valley(st, T, V(6000, 30, 0)); const mp = m.g.getWorldPosition(V(0, 0, 0));
		const yp = V(mp.x + 260, 0, mp.z + 300);
		const c = put(st, 'you3', W(yp), {clip: 'Idle_Loop', ct: T, yaw: PI / 2 + 0.4, face: {mouth: 'flat', eye: 'half', brow: 0.2, blink: blink(T, 2)},
			pre: (cc) => { const y = cc.root.rotation.y; cc.arm('R', ry(-0.3, 0.3, 0.9, y).normalize(), ry(0, 0.4, 0.9, y).normalize()); cc.hand('R', 'open'); }});
		const b = beansOf(st); b.g.position.set(yp.x + 120, 0, yp.z + 40); b.g.rotation.y = -PI / 2 - 0.6; b.update(T, {gait: 0, headUp: 0, headYaw: Math.sin(T * 2) * 0.2, look: [-0.6, -0.3]});
		const hp = c.headPos(); cam(st, [hp.x - 7, hp.y + 1.2, hp.z + 2], [hp.x + 40, 14, hp.z + 18], 48, 0, 0, T);
	}},
	// 542.8 — «Стоять.» — ты поднимаешь ладонь; она — тут же шаг вперёд
	{a: S.stay, in: 'zoom', f: ({st, t, T}) => {
		const {m} = valley(st, T, V(6000, 30, 0)); const mp = m.g.getWorldPosition(V(0, 0, 0));
		const yp = V(mp.x + 260, 0, mp.z + 300);
		const c = put(st, 'you3', W(yp), {clip: 'Idle_Loop', ct: T, yaw: PI / 2, face: {mouth: 'flat', eye: 'dot', brow: -0.4, talk: t < 0.5 ? 0.4 : 0},
			pre: (cc) => { const y = cc.root.rotation.y; cc.arm('R', ry(-0.1, 0.2, 0.95, y).normalize(), ry(0, 0.6, 0.8, y).normalize()); cc.hand('R', 'open'); }});
		const b = beansOf(st); b.g.position.set(yp.x + 140 - t * 10, 0, yp.z + 10); b.g.rotation.y = -PI / 2; b.update(T, {gait: 0.1, headUp: -0.2, look: [0, -0.3]});
		const hp = c.headPos(); cam(st, [hp.x - 2.2, hp.y + 0.2, hp.z - 1.5], [hp.x + 30, 12, hp.z], 46, 0, 0, T);
		stext(st, 'STAY.', 1500, 280, 130 * back(pr(t, 0.1, 0.2)), {color: '#fffdf5'});
	}},
];
void SCHOOL; void HILL; void daySign; void rgt; void lerp; void (null as unknown as Char);
export const act13: Shot[] = shots.map(driftWrap({})).map(qaWrap);
