// Акт 14 (543.2–616.8): день 600 — 100 миль/ч, тормозишь две мили (Beans — девять). Пустыня: шрам Dash — «попробовал
// остановиться за один шаг, остальной я поехал дальше», год учился ходить. «Как остановиться?» — «Верни обратно».
// Сто дней: короткие шаги, мягкие колени. День 800 — с трассы в полный стоп в проходе супермаркета; тебя оттуда выгнали.
// День 900 — за горами океан; Meridian празднует; Dash собирается: «На ту сторону». Фото из космоса: 20 спин-островов, малыши.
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
import {canvas, tex, rng} from '../kit/location';
import {useMeridian, mamaPose} from '../film/sets/meridian';
import {useDesert, useMarket, AISLE} from '../film/sets/extra';
import {useBay, bayParts} from '../film/sets/bay';
import {useTown, townParts} from '../film/sets/town';
import {ct} from './act2';
import {blink, W, propOf, fwd, rgt, runCt} from './beans';
import {beansOf, clearAir} from './act13';

const MT = 60 + 441.9 - 429;
function valley(st: Stage, T: number, focus: THREE.Vector3, az = -60) { st.lightShot('sunset_side_long', {expo: 1.1, focus, az}); const L = useMeridian(st, T); const m = mamaPose(L, MT, {still: true}); clearAir(st); return {L, m}; }
const DX = 18000;
const desert = (st: Stage, T: number, focus: number[], az = 70) => { st.lightShot('sunset_side_long', {expo: 1.1, focus: V(focus[0], focus[1], focus[2]), az}); useDesert(st, T); st.pipe.post.haze = 0.15; };
const MX = 21000;
const market = (st: Stage, T: number, focus: number[]) => { st.lightShot('room_lamp_warm', {focus: V(focus[0], focus[1], focus[2]), az: 0}); useMarket(st, T); };
const town = (st: Stage, T: number, focus: number[], az = 60) => { st.lightShot('sunset_side_long', {expo: 1.12, focus: V(focus[0], focus[1], focus[2]), az}); const L = useTown(st, T); townParts(L).splash.visible = false; return L; };
function speedo(st: Stage, mph: number, k: number, max = 120) { const cx = 1560, cy = 330, R = 120; const pts: [number, number][] = []; for (let i = 0; i <= 24; i++) { const a = PI + (i / 24) * PI; pts.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]); }
	st.ov.chalk(pts, 1, {w: 7}); const a = PI + clamp(mph * k / max) * PI; st.ov.chalk([[cx, cy], [cx + Math.cos(a) * R * 0.85, cy + Math.sin(a) * R * 0.85]], 1, {w: 9, color: '#ff6a5a'}); stext(st, `${Math.round(mph * k)} MPH`, cx, cy + 90, 84, {color: '#ffe08a'}); }
/** костыли */
const crutch = () => { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.3, 6), toon('#b8bcc8')); s.position.y = 0.65; g.add(s); const tp = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.06), toon('#5a5a66')); tp.position.y = 1.3; g.add(tp); return g; };
/** фото из космоса: океан, 20 спин-островов, между ними — тёмные точки */
function spaceTex() { const [c, x] = canvas(1024, 640); const r = rng(9); const g = x.createLinearGradient(0, 0, 1024, 640); g.addColorStop(0, '#1a4a7a'); g.addColorStop(1, '#2a6a9a'); x.fillStyle = g; x.fillRect(0, 0, 1024, 640);
	for (let i = 0; i < 60; i++) { x.fillStyle = 'rgba(255,255,255,0.08)'; x.beginPath(); x.ellipse(r() * 1024, r() * 640, 40 + r() * 80, 8 + r() * 14, r(), 0, 7); x.fill(); }
	for (let i = 0; i < 20; i++) { const px = 80 + (i % 5) * 200 + r() * 60, py = 90 + Math.floor(i / 5) * 140 + r() * 40; x.fillStyle = '#5a7a4a'; x.beginPath(); x.ellipse(px, py, 46, 18, -0.4, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,0.5)'; x.beginPath(); x.ellipse(px, py, 52, 22, -0.4, 0, 7); x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,0.6)'; x.stroke(); }
	for (let i = 0; i < 40; i++) { x.fillStyle = '#10202e'; x.beginPath(); x.ellipse(60 + r() * 900, 60 + r() * 520, 7, 3, -0.4, 0, 7); x.fill(); }
	x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, 1024, 14); x.fillRect(0, 626, 1024, 14); x.fillRect(0, 0, 14, 640); x.fillRect(1010, 0, 14, 640); return tex(c, {repeat: false}); }
const photo = (st: Stage) => propOf(st, 'photo14', () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.2), new THREE.MeshBasicMaterial({map: spaceTex()})); return m; });

const S = {
	d600: ct(543.20), slow: ct(548.04), nine: ct(550.46), desert: ct(552.56), scar: ct(555.04), first: ct(557.56), kept: ct(561.02), year: ct(562.82),
	how: ct(565.16), give: ct(566.76), hundred: ct(567.96), short: ct(571.82), land: ct(574.52), d800: ct(576.54), banned: ct(581.98), d900: ct(584.30),
	ocean: ct(589.08), party: ct(590.70), pack: ct(592.34), where: ct(593.80), other: ct(595.02), seen: ct(595.86), photo: ct(597.50), herd: ct(601.98),
	babies: ct(608.58), q: ct(611.52), nod: ct(612.40), next: ct(613.32), none: ct(615.34),
};
const shots: Shot[] = [
	// 543.2 — ДЕНЬ 600: впервые 100 миль/ч — ты и Beans по долине, ветер
	{a: S.d600, in: 'flash', f: ({st, t, T}) => {
		const {m} = valley(st, T, V(6000, 10, 0)); const mp = m.g.getWorldPosition(V(0, 0, 0));
		const z = mp.z + 200 + t * 44; const c = put(st, 'you3', [mp.x + 300, 0, z], {clip: 'Sprint_Loop', ct: runCt(T, 44), yaw: 0, rx: 0.25, face: {...FACES.strain, eye: 'dot', blink: 0}});
		const b = beansOf(st); b.g.position.set(mp.x + 420, 0, z - 90); b.g.rotation.y = 0; b.update(T, {gait: 0.3, bob: 1, headUp: 0.1});
		const hp = c.headPos(); cam(st, [hp.x - 3.5, 1.4, hp.z + 5], [hp.x, 1.3, hp.z - 2], 50, 0, 0.006, T);
		const q = P2(st, W(hp)); st.ov.speed(q[0], q[1], 0.9, {n: 30, inner: 200}); speedo(st, 100, eOut(clamp(t / 1.2)));
		stext(st, 'DAY 600', 420, 250, 100 * back(pr(t, 0.05, 0.2)), {color: '#fffdf5'});
	}},
	// 548.0 — тормозить тебе две мили…
	{a: S.slow, f: ({st, t, u, T}) => {
		const {m} = valley(st, T, V(6000, 10, 0)); const mp = m.g.getWorldPosition(V(0, 0, 0));
		const z0 = mp.z + 400, z = z0 + (1 - Math.pow(1 - u, 2)) * 120;
		const c = put(st, 'you3', [mp.x + 300, 0, z], {clip: u < 0.85 ? 'Jog_Fwd_Loop' : 'Walk_Loop', ct: T * (1.6 - u), yaw: 0, face: {mouth: 'open', eye: 'half', sweat: 2}});
		cam(st, [mp.x + 360, 30, z0 + 60], [mp.x + 300, 0, z0 + 70], 50, 0, 0, T); void c;
		const a = P2(st, [mp.x + 296, 0.1, z0]), b = P2(st, [mp.x + 296, 0.1, z0 + 120]); st.ov.chalk([a, b], eOut(pr(t, 0.1, 1.2)), {w: 9}); stext(st, '2 MILES', 1500, 280, 110 * back(pr(t, 0.4, 0.2)), {color: '#fffdf5'});
	}},
	// 550.5 — …а Beans — девять: огромная тень проскальзывает мимо, вдаль, «9 MILES»
	{a: S.nine, in: 'whipR', f: ({st, t, T}) => {
		const {m} = valley(st, T, V(6000, 30, 0)); const mp = m.g.getWorldPosition(V(0, 0, 0));
		const b = beansOf(st); const bz = mp.z + 600 + t * 60; b.g.position.set(mp.x + 380, 0, bz); b.g.rotation.y = 0; b.update(T, {gait: 0.22, bob: 1, headUp: 0.2, roll: -0.05});
		put(st, 'you3', [mp.x + 300, 0, mp.z + 520], {clip: 'Idle_Loop', ct: T, yaw: 0.3, face: {mouth: 'o', eye: 'dot'}});
		cam(st, [mp.x + 290, 2, mp.z + 505], [mp.x + 360, 40, bz], 50, 0, 0, T);
		stext(st, '9 MILES', 1500, 280, 110 * back(pr(t, 0.5, 0.2)), {color: '#ffe08a'});
	}},
	// 552.6 — Dash везёт тебя в длинную пустую пустыню
	{a: S.desert, in: 'flash', f: ({st, t, u, T}) => {
		desert(st, T, [DX, 1, 0]);
		put(st, 'you3', [DX + 1.2, 0, -2 + t * 1.1], {clip: 'Walk_Loop', ct: T * 0.8, yaw: 0, face: {mouth: 'flat', eye: 'dot'}});
		put(st, 'dash', [DX - 0.4, 0, -1.5 + t * 1.1], {clip: 'Walk_Loop', ct: T * 0.8, yaw: 0, face: {mouth: 'flat', eye: 'half'}});
		cam(st, [DX + 14, 6 + u * 2, 30], [DX, 1, -10], 44, 0, 0, T);
	}},
	// 555.0 — и показывает шрам на лодыжке
	{a: S.scar, f: ({st, t, T}) => {
		desert(st, T, [DX, 0.5, 2]);
		const d = put(st, 'dash', [DX - 0.4, 0, 2], {clip: 'Crouch_Idle_Loop', ct: T * 0.4, yaw: PI / 2, face: {mouth: 'flat', eye: 'half'}});
		const fl = d.bones['foot_l'].getWorldPosition(V(0, 0, 0)); const cl = d.bones['calf_l'].getWorldPosition(V(0, 0, 0));
		cam(st, [fl.x + 0.9, fl.y + 0.25, fl.z + 0.9], [fl.x, fl.y + 0.1, fl.z], 34, 0, 0, T);
		const a = P2(st, [lerp(fl.x, cl.x, 0.15), lerp(fl.y, cl.y, 0.15), lerp(fl.z, cl.z, 0.15)]);
		st.ov.chalk([[a[0] - 60, a[1] + 40], [a[0] - 20, a[1]], [a[0] + 20, a[1] + 30], [a[0] + 60, a[1] - 10]], eOut(pr(t, 0.2, 0.5)), {w: 12, color: '#ff6a5a'});
		stext(st, 'SCAR', a[0] + 200, a[1] - 140, 90 * back(pr(t, 0.6, 0.2)), {color: '#ff8a7a'});
	}},
	// 557.6 — «В первый раз на такой скорости я попробовал остановиться за один шаг…» — флешбэк, сепия
	{a: S.first, in: 'whipL', f: ({st, t, T}) => {
		desert(st, T, [DX, 1, -20]);
		const k = clamp(t / 1.0); const d = put(st, 'dash', [DX, 0, -60 + k * 40], {clip: k < 1 ? 'Sprint_Loop' : 'Idle_Loop', ct: runCt(T, 40), yaw: 0, rx: k < 1 ? 0.3 : -0.25, face: {...FACES.determined, blink: 0}});
		const p = d.root.position; cam(st, [p.x + 8, 1.6, p.z + 3], [p.x, 1.1, p.z], 46, 0, 0, T);
		st.pipe.post.setSat = 0.3; st.pipe.post.vig = 0.85;
		if (k >= 1) stext(st, '1 STEP', 1500, 280, 110 * back(pr(t, 1.0, 0.2)), {color: '#ffe08a'});
	}},
	// 561.0 — «…а всё остальное поехало дальше»: ноги стоят, тело — мелом — улетает вперёд
	{a: S.kept, f: ({st, t, T}) => {
		desert(st, T, [DX, 1, -20]);
		const d = put(st, 'dash', [DX, 0, -20], {clip: 'Idle_Loop', ct: T, yaw: 0, rx: -0.25, face: {...FACES.shocked, blink: 0}});
		const p = d.root.position; cam(st, [p.x + 7, 1.4, p.z + 2], [p.x, 1.1, p.z + 3], 46, 0, 0.02 * clamp(1 - t), T);
		st.pipe.post.setSat = 0.3; st.pipe.post.vig = 0.85;
		const hp = d.headPos(); const k = eOut(clamp(t / 0.8)); const a = P2(st, W(hp)), b = P2(st, [hp.x, hp.y + 0.4, hp.z + 6 * k]);
		st.ov.circle(b[0], b[1], 50, 50, 1, {w: 7, color: '#fffdf5'}); st.ov.chalk([[b[0], b[1] + 50], [b[0] - 40, b[1] + 200]], 1, {w: 7}); st.ov.chalk([a, b], k, {w: 4, color: '#ffe08a'});
		stext(st, 'WHOOSH', 1500, 300, 100 * back(pr(t, 0.3, 0.2)), {color: '#fffdf5'});
	}},
	// 562.8 — год учился ходить заново: на костылях, «365 DAYS»
	{a: S.year, in: 'whipR', f: ({st, t, T}) => {
		desert(st, T, [DX, 1, -10]);
		const d = put(st, 'dash', [DX + 1, 0, -10 + t * 0.4], {clip: 'Walk_Loop', ct: T * 0.3, yaw: 0, face: {...FACES.strain, eye: 'dot'},
			pre: (c) => { const y = c.root.rotation.y; c.arm('L', ry(0.35, -0.9, 0.15, y).normalize(), ry(0.2, -0.95, 0.1, y).normalize()); c.arm('R', ry(-0.35, -0.9, 0.15, y).normalize(), ry(-0.2, -0.95, 0.1, y).normalize()); c.hand('L', 'grip'); c.hand('R', 'grip'); }});
		(['L', 'R'] as const).forEach((s, i) => { const cr = propOf(st, 'crutch' + i, crutch); const h = d.handPos(s); cr.position.set(h.x, 0, h.z); cr.scale.set(1, h.y / 1.0, 1); });
		st.pipe.post.setSat = 0.3; st.pipe.post.vig = 0.85;
		const p = d.root.position; cam(st, [p.x + 4, 1.4, p.z + 3.5], [p.x, 1.0, p.z], 44, 0, 0, T);
		stext(st, `DAY ${Math.min(365, Math.floor(1 + t * 200))}`, 1500, 280, 110, {color: '#fffdf5'});
	}},
	// 565.2 — «Так как же остановиться?»
	{a: S.how, f: ({st, t, T}) => {
		desert(st, T, [DX, 1, 2]);
		const c = put(st, 'you3', [DX + 1.2, 0, 2.2], {clip: 'Idle_Loop', ct: T, yaw: -PI / 2 - 0.3, face: {mouth: 'o', eye: 'dot', brow: 0.5, talk: 0.45 * Math.abs(Math.sin(T * 9)), blink: blink(T, 1)}});
		const hp = c.headPos(); const f = fwd(c.root.rotation.y); cam(st, [hp.x + f.x * 1.7, hp.y - 0.05, hp.z + f.z * 1.7], [hp.x, hp.y - 0.12, hp.z], 36, 0, 0, T); keepHead(st, c, 0.1); void t;
	}},
	// 566.8 — «Верни обратно»
	{a: S.give, in: 'zoom', f: ({st, t, T}) => {
		desert(st, T, [DX, 1, 2]);
		const d = put(st, 'dash', [DX - 0.4, 0, 2], {clip: 'Idle_Loop', ct: T, yaw: PI / 2 + 0.3, face: {mouth: 'smile', eye: 'half', talk: 0.45 * Math.abs(Math.sin(T * 9)), blink: blink(T, 2)}});
		const hp = d.headPos(); const f = fwd(d.root.rotation.y); cam(st, [hp.x + f.x * 1.6, hp.y - 0.05, hp.z + f.z * 1.6], [hp.x, hp.y - 0.1, hp.z], 34, 0, 0, T); keepHead(st, d, 0.1);
		stext(st, 'GIVE IT BACK', 1460, 280, 90 * back(pr(t, 0.2, 0.2)), {color: '#ffe08a'});
	}},
	// 568.0 — следующие сто дней учишься класть скорость обратно в пятки: разгон — торможение, батарейка наполняется
	{a: S.hundred, f: ({st, t, T}) => {
		desert(st, T, [DX, 1, 0]);
		const ph = (t % 1.9) / 1.9; const v = ph < 0.5 ? 30 : 30 * (1 - (ph - 0.5) * 2);
		const z = -40 + (t % 1.9) * 18; const c = put(st, 'you3', [DX + 1, 0, z], {clip: v > 8 ? 'Sprint_Loop' : 'Jog_Fwd_Loop', ct: runCt(T, Math.max(4, v)), yaw: 0, face: {...FACES.determined}});
		const p = c.root.position; cam(st, [p.x + 9, 1.5, p.z + 1], [p.x, 1.0, p.z + 1], 44, 0, 0, T);
		stext(st, `DAY ${600 + Math.floor(t * 30)}`, 420, 250, 90, {color: '#fffdf5'});
		const bx = 1440, by = 250; st.ov.chalk([[bx, by], [bx + 260, by], [bx + 260, by + 110], [bx, by + 110], [bx, by]], 1, {w: 8}); for (let i = 0; i < Math.min(5, 1 + Math.floor(t * 1.4)); i++) st.ov.chalk([[bx + 22 + i * 48, by + 22], [bx + 22 + i * 48, by + 88]], 1, {w: 28, color: '#7ad87a', seed: i});
	}},
	// 571.8 — короткие шаги, мягкие колени
	{a: S.short, in: 'whipD', f: ({st, t, T}) => {
		desert(st, T, [DX, 0.4, 0]);
		const c = put(st, 'you3', [DX + 1, 0, -10 + t * 3], {clip: 'Jog_Fwd_Loop', ct: T * 2.2, yaw: 0, face: {...FACES.determined}});
		const fl = c.bones['calf_l'].getWorldPosition(V(0, 0, 0)); cam(st, [fl.x + 2.0, 0.45, fl.z + 0.6], [fl.x, 0.4, fl.z], 40, 0, 0.003, T);
		stext(st, 'SHORT STEPS', 1460, 260, 90 * back(pr(t, 0.1, 0.2)), {color: '#ffe08a'}); stext(st, 'SOFT KNEES', 1460, 380, 90 * back(pr(t, 1.1, 0.2)), {color: '#ffe08a'});
	}},
	// 574.5 — с каждым приземлением забираешь понемногу: стрелка вниз в пятку, +1
	{a: S.land, f: ({st, t, T}) => {
		desert(st, T, [DX, 0.4, 0]);
		const c = put(st, 'you3', [DX + 1, 0, -2 + t * 2.4], {clip: 'Jog_Fwd_Loop', ct: T * 2.0, yaw: 0, face: {...FACES.determined}});
		const fl = c.bones['foot_l'].getWorldPosition(V(0, 0, 0)); cam(st, [fl.x + 1.6, 0.35, fl.z + 0.4], [fl.x, 0.2, fl.z], 38, 0, 0.003, T);
		const q = P2(st, W(fl)); const land = fl.y < 0.12; if (land) { st.ov.chalk([[q[0], q[1] - 200], [q[0], q[1] - 40]], 1, {w: 10, color: '#7ad87a'}); stext(st, '+1', q[0] + 90, q[1] - 140, 80, {color: '#7ad87a'}); }
	}},
	// 576.5 — ДЕНЬ 800: с трассовой скорости до полного стопа в проходе супермаркета
	{a: S.d800, in: 'flash', f: ({st, t, u, T}) => {
		market(st, T, [MX, 1, 0]);
		const k = 1 - Math.pow(1 - clamp(t / 2.2), 3); const z = lerp(AISLE.len / 2 + 4, -AISLE.len / 2 + 9, k);
		const c = put(st, 'you3', [MX, 0, z], {clip: k < 0.97 ? 'Sprint_Loop' : 'Idle_Loop', ct: runCt(T, 30 * (1 - k)), yaw: PI, rx: k < 0.97 ? 0.2 * (1 - k) - 0.1 * k : 0, face: k < 0.97 ? {...FACES.strain, eye: 'dot'} : {mouth: 'smirk', eye: 'half', blink: blink(T, 1)}});
		cam(st, [MX + 1.0, 1.5, -AISLE.len / 2 + 5], [MX, 1.1, z], 46, 0, 0, T);
		stext(st, 'DAY 800', 420, 250, 90 * back(pr(t, 0.05, 0.2)), {color: '#fffdf5'}); speedo(st, 65 * (1 - k), 1, 80); void c; void u;
	}},
	// 582.0 — тебя в этот супермаркет больше не пускают: табличка BANNED с твоей рожицей
	{a: S.banned, f: ({st, t, T}) => {
		st.lightShot('sunset_front_warm', {focus: V(MX + 1, 1.5, AISLE.len / 2 + 8), az: 20, expo: 1.0}); useMarket(st, T);
		const c = put(st, 'you3', [MX + 0.6, 0, AISLE.len / 2 + 9.2], {clip: 'Idle_Loop', ct: T, yaw: PI - 0.4, face: {mouth: 'pout', eye: 'half', blink: blink(T, 1)}});
		cam(st, [MX + 3.6, 1.6, AISLE.len / 2 + 12.5], [MX + 1.6, 1.5, AISLE.len / 2 + 7], 42, 0, 0, T); void c; void t;
	}},
	// 584.3 — ДЕНЬ 900: впереди расходятся горы…
	{a: S.d900, in: 'flash', f: ({st, t, u, T}) => {
		st.lightShot('sunset_low_back', {expo: 1.05, focus: V(3000, 10, 600), az: 0}); const L = useBay(st, T); const B = bayParts(L);
		B.beans.g.visible = false; B.babies.forEach((b) => (b.g.visible = false)); B.motos.forEach((m) => (m.g.visible = false)); B.wrecks.forEach((w) => (w.visible = false));
		cam(st, [3000 - 10, 40 - u * 20, -200], [3000, 30, 900], 46, 0, 0, T);
		stext(st, 'DAY 900', 960, 250, 120 * back(pr(t, 0.05, 0.25)), {color: '#fffdf5'});
	}},
	// 589.1 — и ты впервые в жизни видишь океан
	{a: S.ocean, f: ({st, t, T}) => {
		st.lightShot('sunset_low_back', {expo: 1.05, focus: V(3000, 2, 0), az: 0}); const L = useBay(st, T); const B = bayParts(L);
		B.beans.g.visible = false; B.babies.forEach((b) => (b.g.visible = false)); B.motos.forEach((m) => (m.g.visible = false)); B.wrecks.forEach((w) => (w.visible = false));
		const c = put(st, 'you3', [3000, 0, -20], {clip: 'Idle_Loop', ct: T, yaw: 0, face: {mouth: 'o', eye: 'star', blink: 0}});
		const hp = c.headPos(); cam(st, [hp.x + 1.2, hp.y + 0.2, hp.z - 3], [hp.x + 6, hp.y, hp.z + 40], 50, 0, 0, T); void t;
	}},
	// 590.7 — Meridian закатывает вечеринку: город танцует, мел-конфетти
	{a: S.party, in: 'whipR', f: ({st, t, T}) => {
		const L = town(st, T, [12000 - 2, 1, -20]);
		const ppl: [string, number, number][] = [['town', -3, -18], ['townf', -1, -20], ['c1', 1.2, -17], ['c2', -4.6, -22], ['townf2', 2.4, -21], ['town2', 0.2, -24], ['bro', -2, -15.5], ['dad', 0.8, -14.8]];
		ppl.forEach(([id, x, z], i) => put(st, id, L.w(x, 0, z), {clip: 'Dance_Loop', ct: T + i * 0.37, yaw: Math.sin(i * 2) * 1.5, s: id === 'bro' ? 0.92 : 1, face: {...FACES.laugh, blink: blink(T, i)}}));
		cam(st, L.w(-0.5, 2.2, -8.5), L.w(-0.8, 1.2, -19), 52, 0, 0, T);
		for (let i = 0; i < 18; i++) { const x = 200 + ((i * 211) % 1500), y = 80 + ((t * 300 + i * 97) % 700); st.ov.star(x, y, 12, {seed: i, fill: ['#ff9ac8', '#ffe08a', '#bfe6ff', '#7ad87a'][i % 4]}); }
	}},
	// 592.3 — Dash собирает рюкзак
	{a: S.pack, f: ({st, t, T}) => {
		const L = town(st, T, [12000 + 4, 1, -28]);
		const d = put(st, 'dash', L.w(4, 0, -28), {clip: 'PickUp_Table', ct: 0.4 + (t % 1.2) * 0.8, yaw: PI / 2, face: {mouth: 'flat', eye: 'half', blink: blink(T, 2)}});
		const bag = propOf(st, 'bag14', () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.3), toon('#3a6a5a')); b.position.y = 0.3; g.add(b); const f = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.25, 0.08), toon('#2a5a4a')); f.position.set(0, 0.25, 0.18); g.add(f); return g; });
		bag.position.set(...(L.w(5.0, 0, -28) as [number, number, number])); bag.rotation.y = -PI / 2;
		cam(st, L.w(3.0, 1.4, -24.8), L.w(4.6, 0.8, -28), 44, 0, 0, T); void d;
	}},
	// 593.8 — «Куда ты?»
	{a: S.where, in: 'whipL', f: ({st, t, T}) => {
		const L = town(st, T, [12000 + 4, 1, -28]);
		const c = put(st, 'you3', L.w(2.2, 0, -27), {clip: 'Idle_Loop', ct: T, yaw: PI / 2 + 0.4, face: {mouth: 'o', eye: 'dot', brow: 0.5, talk: 0.45 * Math.abs(Math.sin(T * 9))}});
		const hp = c.headPos(); const f = fwd(c.root.rotation.y); cam(st, [hp.x + f.x * 1.6, hp.y - 0.05, hp.z + f.z * 1.6], [hp.x, hp.y - 0.1, hp.z], 36, 0, 0, T); keepHead(st, c, 0.1); void t;
	}},
	// 595.0 — «На ту сторону. Эту часть я уже видел»
	{a: S.other, f: ({st, t, T}) => dashSay(st, T, t, 'OTHER SIDE')},
	{a: S.seen, f: ({st, t, T}) => dashSay(st, T, t, '')},
	// 597.5 — фотография из космоса, сделанная в прошлый переход стада
	{a: S.photo, in: 'zoom', f: ({st, t, T}) => {
		const L = town(st, T, [12000 + 4, 1, -28]);
		const d = put(st, 'dash', L.w(4, 0, -28), {clip: 'Idle_Loop', ct: T, yaw: -PI / 2 - 0.4, face: {mouth: 'flat', eye: 'half'},
			pre: (c) => { const y = c.root.rotation.y; c.arm('R', ry(-0.2, -0.2, 0.95, y).normalize(), ry(-0.1, 0.3, 0.95, y).normalize()); c.hand('R', 'chalk'); }});
		const ph = photo(st); const h = d.gripPos('R'); const f = fwd(d.root.rotation.y); ph.position.set(h.x + f.x * 0.12, h.y + 0.06, h.z + f.z * 0.12); ph.rotation.set(0, d.root.rotation.y, 0);
		const k = eIO(clamp(t / 1.6)); const pp = ph.position; const cp = [lerp(pp.x + f.x * 1.6, pp.x + f.x * 0.28, k), lerp(pp.y + 0.2, pp.y, k), lerp(pp.z + f.z * 1.6, pp.z + f.z * 0.28, k)];
		cam(st, cp, W(pp), 40, 0, 0, T);
	}},
	// 602.0 — 20 огромных животных идут по дну океана, спины торчат из волн, как острова
	{a: S.herd, f: ({st, t, T}) => photoShot(st, t, T, 'herd')},
	// 608.6 — а между ними десятки маленьких тёмных фигурок
	{a: S.babies, in: 'zoom', f: ({st, t, T}) => photoShot(st, t, T, 'dots')},
	// 611.5 — «Малыши?»
	{a: S.q, f: ({st, t, T}) => {
		const L = town(st, T, [12000 + 4, 1, -28]);
		const c = put(st, 'you3', L.w(2.2, 0, -27), {clip: 'Idle_Loop', ct: T, yaw: PI / 2 + 0.4, face: {mouth: 'o', eye: 'wide', brow: 0.6, talk: 0.4 * Math.abs(Math.sin(T * 9)), blink: 0}});
		const hp = c.headPos(); const f = fwd(c.root.rotation.y); cam(st, [hp.x + f.x * 1.4, hp.y - 0.05, hp.z + f.z * 1.4], [hp.x, hp.y - 0.1, hp.z], 34, 0, 0, T); keepHead(st, c, 0.1); void t;
	}},
	// 612.4 — он кивает
	{a: S.nod, f: ({st, t, T}) => {
		const L = town(st, T, [12000 + 4, 1, -28]);
		const d = put(st, 'dash', L.w(4, 0, -28), {clip: 'Yes', ct: t, yaw: -PI / 2 - 0.4, face: {mouth: 'flat', eye: 'half', blink: 0}});
		const hp = d.headPos(); const f = fwd(d.root.rotation.y); cam(st, [hp.x + f.x * 1.5, hp.y - 0.05, hp.z + f.z * 1.5], [hp.x, hp.y - 0.1, hp.z], 34, 0, 0, T); keepHead(st, d, 0.12);
	}},
	// 613.3 — «А где они на следующем снимке?»
	{a: S.next, in: 'whipL', f: ({st, t, T}) => {
		const L = town(st, T, [12000 + 4, 1, -28]);
		const c = put(st, 'you3', L.w(2.2, 0, -27), {clip: 'Idle_Loop', ct: T, yaw: PI / 2 + 0.4, face: {...FACES.worried, talk: 0.4 * Math.abs(Math.sin(T * 9)), blink: blink(T, 1)}});
		const hp = c.headPos(); const f = fwd(c.root.rotation.y); cam(st, [hp.x + f.x * 1.5 + 0.4, hp.y - 0.05, hp.z + f.z * 1.5], [hp.x, hp.y - 0.1, hp.z], 36, 0, 0, T); keepHead(st, c, 0.1); void t;
	}},
	// 615.3 — он не отвечает: отворачивается, застёгивает рюкзак
	{a: S.none, f: ({st, t, T}) => {
		const L = town(st, T, [12000 + 4, 1, -28]);
		const d = put(st, 'dash', L.w(4, 0, -28), {clip: 'Idle_Loop', ct: T, yaw: -PI / 2 - 0.4 + eIO(clamp(t / 0.6)) * 2.4, face: {mouth: 'flat', eye: 'half', brow: 0.3, blink: blink(T, 3)}});
		const hp = d.headPos(); cam(st, [hp.x - 1.9, hp.y - 0.1, hp.z + 0.6], [hp.x, hp.y - 0.15, hp.z], 36, 0, 0, T); keepHead(st, d, 0.1);
	}},
];
function dashSay(st: Stage, T: number, t: number, txt: string) {
	const L = town(st, T, [12000 + 4, 1, -28]);
	const d = put(st, 'dash', L.w(4, 0, -28), {clip: 'Idle_Loop', ct: T, yaw: -PI / 2 - 0.4, face: {mouth: 'flat', eye: 'half', talk: 0.45 * Math.abs(Math.sin(T * 9)), blink: blink(T, 2)}});
	const hp = d.headPos(); const f = fwd(d.root.rotation.y); cam(st, [hp.x + f.x * 1.6 + 0.3, hp.y - 0.05, hp.z + f.z * 1.6], [hp.x, hp.y - 0.1, hp.z], 36, 0, 0, T); keepHead(st, d, 0.1);
	if (txt) stext(st, txt, 1500, 280, 100 * back(pr(t, 0.2, 0.2)), {color: '#ffe08a'});
}
/** фото на весь кадр: plane перед камерой в пустом месте (над городом), мел поверх */
function photoShot(st: Stage, t: number, T: number, mode: 'herd' | 'dots') {
	const L = town(st, T, [12000 + 4, 1, -28]); void L;
	const ph = photo(st); ph.position.set(12000 + 300, 200, 0); ph.rotation.set(0, 0, 0);
	const z = mode === 'herd' ? lerp(0.36, 0.3, t / 4) : lerp(0.2, 0.15, t / 2.5);
	cam(st, [12000 + 300 + (mode === 'dots' ? 0.04 : 0), 200 + (mode === 'dots' ? -0.02 : 0), z], [12000 + 300 + (mode === 'dots' ? 0.04 : 0), 200 + (mode === 'dots' ? -0.02 : 0), 0], 32, 0, 0, T);
	st.pipe.post.vig = 0.5;
	if (mode === 'herd') { stext(st, '20', 1500, 300, 130 * back(pr(t, 0.6, 0.2)), {color: '#ffe08a'}); for (let i = 0; i < 6; i++) { const q = [360 + i * 230, 420 + (i % 2) * 120]; st.ov.circle(q[0], q[1], 70, 36, eOut(pr(t, 1.2 + i * 0.2, 0.3)), {w: 6, color: '#ffe08a', seed: i}); } }
	else { for (let i = 0; i < 8; i++) { const q = [420 + ((i * 173) % 1100), 300 + ((i * 97) % 500)]; st.ov.circle(q[0], q[1], 30, 30, eOut(pr(t, 0.3 + i * 0.12, 0.2)), {w: 5, color: '#ff8a7a', seed: i}); } stext(st, '?', 1600, 280, 140 * back(pr(t, 1.4, 0.2)), {color: '#ff8a7a'}); }
}
void rgt; void eIn; void (null as unknown as Char);
export const act14: Shot[] = shots.map(driftWrap({})).map(qaWrap);
