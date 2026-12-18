// Дом героя в разрезе («кукольный домик»): слева спальня, справа кухня, между ними стена, которую в 5.9 с пробивает киллер.
// Передняя сторона открыта для камеры. Локальные координаты: пол y = 0, спальня x -4.4..0, кухня x 0..5.2, задняя стена z = -2, перед z = +2.
import * as THREE from 'three';
import {defineLocation, paintedWall, signTex, decalPlane, tiledPlane, tiles, Batch, toon, canvas, tex, rng, shade, grain, inkLine} from '../../kit/location';
import {woodPlanks} from '../../engine/sets/paint';
import {poster} from '../../engine/sets/dress';
import {windowView} from '../../engine/sets/painted';

export const HOUSE_BREAK = 6.15;      // с: стена пробита (кадр-удар)
export const FLASH_A = 22.9, FLASH_B = 28.7;   // с: воспоминание «три ночи назад» (стена цела, вилка в белье)

export const useHouse = defineLocation('house', [1000, 0, 0], (k) => {
	const PI = Math.PI;
	k.ground('#86a066');
	// ---------- полы ----------
	const wood = woodPlanks(4, '#b98a5c');
	k.mesh(tiledPlane(4.6, 4.6, 2.2), toon('#ffffff', {map: wood}), [-2.2, 0.003, 0], [-PI / 2, 0, 0], false);
	k.mesh(tiledPlane(5.4, 4.6, 0.8), toon('#ffffff', {map: tiles(8, '#e6dcc4', 6)}), [2.6, 0.003, 0], [-PI / 2, 0, 0], false);
	// фундамент и дорожка у входа (перед домом)
	k.box(10.4, 0.25, 9.6, '#b8b0a0', [0.2, -0.28, 2.2]);
	k.mesh(tiledPlane(10.4, 7, 1.6), toon('#ffffff', {map: tiles(9, '#cfc6b4', 4)}), [0.2, -0.01, 5.4], [-PI / 2, 0, 0], false);
	// ---------- стены ----------
	const wallBack = paintedWall(11, 10.4, 2.7, {base: '#8db0cf', plinth: '#efe6d4', plinthH: 0.9, ppm: 100});
	const back = k.mesh(new THREE.BoxGeometry(10.4, 2.7, 0.2), toon('#ffffff', {map: wallBack}), [0.2, 1.35, -2.1]);
	void back;
	const wallL = paintedWall(12, 4.2, 2.7, {base: '#8db0cf', plinth: '#efe6d4', plinthH: 0.9, ppm: 100});
	k.mesh(new THREE.BoxGeometry(0.2, 2.7, 4.4), toon('#ffffff', {map: wallL}), [-4.5, 1.35, 0]);
	const wallR = paintedWall(13, 4.2, 2.7, {base: '#f0d58a', plinth: '#8aa8a0', plinthH: 0.9, ppm: 100});
	k.mesh(new THREE.BoxGeometry(0.2, 2.7, 4.4), toon('#ffffff', {map: wallR}), [5.4, 1.35, 0]);
	// кухонная часть задней стены перекрашена декалью (жёлтая, с кафельным фартуком)
	const kitchenBack = decalPlane(paintedWall(14, 5.2, 2.7, {base: '#f0d58a', plinth: '#8aa8a0', plinthH: 0.9, ppm: 90}), 5.2, 2.7);
	kitchenBack.position.set(2.8, 1.35, -1.995); k.add(kitchenBack);
	// ---------- разделяющая стена: целая / пробитая ----------
	const wallMid = paintedWall(15, 4.4, 2.7, {base: '#e2d6bc', plinth: '#c9b898', plinthH: 0.9, ppm: 100});
	const midM = toon('#ffffff', {map: wallMid});
	const whole = new THREE.Group(); const broken = new THREE.Group();
	const wbox = (g: THREE.Group, w: number, h: number, d: number, p: number[]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), midM); m.position.set(p[0], p[1] + h / 2, p[2]); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
	wbox(whole, 0.2, 2.7, 4.2, [0, 0, 0]);
	// дыра: z -1.9..-1.1, y 0..1.95
	wbox(broken, 0.2, 2.7, 0.2, [0, 0, -1.9]); wbox(broken, 0.2, 2.7, 3.1, [0, 0, 0.45]); wbox(broken, 0.2, 0.75, 0.8, [0, 1.95, -1.5]);
	const chip = new Batch();
	const rr = rng(5);
	for (let i = 0; i < 16; i++) { const a = rr() * 6.28; chip.box('#e2d6bc', (rr() - 0.5) * 0.3, 0.1 + rr() * 1.8, -1.5 + Math.cos(a) * 0.45, 0.1 + rr() * 0.12, 0.08 + rr() * 0.12, 0.07 + rr() * 0.1, a, a * 0.5); }
	for (let i = 0; i < 22; i++) chip.box(i % 3 ? '#cdbfa2' : '#a8987c', 0.2 + rr() * 1.7, 0.05, -1.7 + rr() * 1.3, 0.16 + rr() * 0.14, 0.09 + rr() * 0.07, 0.12 + rr() * 0.12, rr() * 6, rr() * 0.4);
	for (let i = 0; i < 10; i++) chip.box('#d8cfc0', -0.45 - rr() * 0.8, 0.04, -1.8 + rr() * 1.0, 0.12 + rr() * 0.1, 0.07, 0.1 + rr() * 0.1, rr() * 6);
	broken.add(chip.build({}, {cast: true}));
	k.add(whole); k.add(broken);
	// ---------- СПАЛЬНЯ ----------
	// кровать: ножки 0.5 м (под ней лежит киллер), матрас, одеяло, подушка
	const bed = new THREE.Group(); bed.position.set(-2.3, 0, -1.2); k.add(bed);
	const bb = (w: number, h: number, d: number, col: string, p: number[], ry = 0, g: THREE.Object3D = bed) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(col)); m.position.set(p[0], p[1] + h / 2, p[2]); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
	for (const [x, z] of [[-1.0, -0.5], [1.0, -0.5], [-1.0, 0.5], [1.0, 0.5]]) bb(0.1, 0.5, 0.1, '#6a4a3a', [x, 0, z]);
	bb(2.1, 0.07, 1.1, '#7a5640', [0, 0.5, 0]);                       // каркас-основание
	bb(2.1, 0.8, 0.08, '#7a5640', [0, 0.3, -0.58]);                   // изголовье
	bb(2.0, 0.22, 1.0, '#f4efe4', [0, 0.57, 0]);                      // матрас
	bb(1.2, 0.08, 1.04, '#4f78c8', [0.45, 0.79, 0]);                  // одеяло
	bb(0.62, 0.09, 0.32, '#fff8ec', [-0.62, 0.79, 0.12]);             // подушка
	for (let i = 0; i < 6; i++) bb(0.04, 0.14, 1.06, i % 2 ? '#f2c040' : '#d8e8ff', [-0.1 + i * 0.2, 0.79, 0]);  // полосы на одеяле
	// тумбочка + будильник
	k.box(0.6, 0.55, 0.45, '#8a6246', [-0.55, 0, -1.7]);
	k.box(0.5, 0.03, 0.4, '#a07856', [-0.55, 0.55, -1.7]);
	k.prop('furn_lampTable', 0.5, -0.8, -1.72, 0);
	const clockC = canvas(256, 128); const clockT = tex(clockC[0], {repeat: false});
	k.box(0.34, 0.2, 0.14, '#c4402f', [-0.38, 0.58, -1.62]);
	const clockDecal = decalPlane(clockT, 0.28, 0.14); clockDecal.position.set(-0.38, 0.68, -1.54); k.add(clockDecal);
	const drawClock = (s: number, ring: boolean) => {
		const x = clockC[1]; x.fillStyle = '#10130f'; x.fillRect(0, 0, 256, 128);
		x.fillStyle = ring ? '#ff5a4a' : '#7dff8a'; x.font = '900 70px Montserrat'; x.textAlign = 'center'; x.textBaseline = 'middle';
		x.fillText(ring ? '07:00' : '06:59', 128, 50); x.font = '900 34px Montserrat'; x.fillText(ring ? 'BEEP' : ':' + String(s).padStart(2, '0'), 128, 100); clockT.needsUpdate = true;
	};
	// окно: рисованный вид + рама + шторы
	const win = decalPlane(windowView(6), 1.5, 1.3); win.position.set(-2.4, 1.55, -1.99); k.add(win);
	k.box(1.64, 0.08, 0.14, '#efe6d4', [-2.4, 2.18, -1.95]); k.box(1.64, 0.08, 0.14, '#efe6d4', [-2.4, 0.84, -1.95]);
	k.box(0.08, 1.4, 0.14, '#efe6d4', [-3.22, 0.84, -1.95]); k.box(0.08, 1.4, 0.14, '#efe6d4', [-1.58, 0.84, -1.95]); k.box(0.06, 1.3, 0.06, '#efe6d4', [-2.4, 0.9, -1.95]);
	k.box(0.5, 1.45, 0.12, '#d8574a', [-3.4, 0.83, -1.9]); k.box(0.5, 1.45, 0.12, '#d8574a', [-1.4, 0.83, -1.9]);
	// постеры
	const pc: [string, string, string, string, number, number][] = [['BOWLING', 'LEAGUE NIGHT', '#2fa896', '#f4efe4', -3.9, 1.7], ['RAMEN', 'WORLD TOUR', '#e8b040', '#2a2230', -0.9, 1.85]];
	pc.forEach(([t, s, bg, fg, x, y], i) => { const p = decalPlane(poster(20 + i, t, s, bg, fg), 0.6, 0.85); p.position.set(x, y, -1.99); k.add(p); });
	// стол-ноутбук-стул у левой стены
	k.box(0.7, 0.04, 1.3, '#9a7650', [-4.0, 0.74, 0.9]); for (const z of [0.3, 1.5]) k.box(0.06, 0.74, 0.06, '#6a4a3a', [-3.7, 0, z]), k.box(0.06, 0.74, 0.06, '#6a4a3a', [-4.3, 0, z]);
	k.prop('furn_laptop', 0.25, -4.0, 0.9, PI / 2, {y: 0.78});
	k.prop('furn_chairDesk', 0.9, -3.3, 0.9, -PI / 2);
	k.prop('furn_rug', 0.02, -1.6, 0.9, 0);
	k.prop('furn_bookcaseLow', 1.0, -4.1, -1.2, PI / 2);
	k.prop('furn_plant2', 0.45, -4.1, -1.2, 0, {y: 1.0});
	k.prop('furn_bear', 0.35, -4.0, -1.2, 0.3, {y: 1.0});
	k.prop('furn_trashcan', 0.4, -3.9, 1.8);
	k.prop('furn_boxClosed', 0.4, -3.2, -1.6, 0.4);
	// кроссовки и пара «лишних» чёрных ботинок под кроватью (подсказка зрителю)
	const shoe = (x: number, z: number, ry: number, col: string) => { bb(0.14, 0.09, 0.3, col, [x, 0, z], ry, k.g); };
	shoe(-3.5, 0.5, 0.4, '#f2efe6'); shoe(-3.35, 0.62, 0.9, '#e9483f');
	// белье и вилка
	const laundry = new THREE.Group(); laundry.position.set(-3.7, 0, 1.55); k.add(laundry);
	const lc = ['#d8483a', '#3f8fd0', '#f2c040', '#8a5aa8', '#f4efe4', '#2fa896', '#4a5a6a'];
	for (let i = 0; i < 12; i++) { const a = i * 2.4; const r = 0.12 + (i % 3) * 0.04; const m = new THREE.Mesh(new THREE.SphereGeometry(0.16 + (i % 4) * 0.025, 10, 8), toon(lc[i % 7])); m.scale.set(1.3, 0.62, 1); m.position.set(Math.cos(a) * r * 2, 0.07 + (i / 12) * 0.38, Math.sin(a) * r * 1.6); m.rotation.y = a; m.castShadow = true; laundry.add(m); }
	const fork = new THREE.Group(); fork.position.set(0.02, 0.5, 0); fork.rotation.z = -0.35; laundry.add(fork); (k.loc.parts as any).fork = fork;
	const fm = toon('#d8dce4', {rim: 0.6});
	const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.34, 0.012), fm); handle.position.y = 0.17; fork.add(handle);
	const head = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.012), fm); head.position.y = 0.355; fork.add(head);
	for (const x of [-0.04, -0.013, 0.013, 0.04]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.1, 0.012), fm); t.position.set(x, 0.42, 0); fork.add(t); }
	// ---------- КУХНЯ ----------
	// холодильник (x 1.0..1.85, z -1.82..-1.07), лицом к камере
	const fr = new THREE.Group(); fr.position.set(1.42, 0, -1.45); k.add(fr);
	const fb = (w: number, h: number, d: number, col: string, p: number[]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(col)); m.position.set(p[0], p[1] + h / 2, p[2]); m.castShadow = m.receiveShadow = true; fr.add(m); return m; };
	fb(0.85, 1.9, 0.75, '#d8e4ea', [0, 0, 0]); fb(0.83, 0.02, 0.02, '#2a2230', [0, 1.28, 0.38]);
	fb(0.04, 0.5, 0.05, '#8a98a8', [0.32, 1.35, 0.4]); fb(0.04, 0.7, 0.05, '#8a98a8', [0.32, 0.45, 0.4]);
	// магниты и детский рисунок на дверце
	const mag = ['#d8483a', '#f2c040', '#3f8fd0', '#2fa896', '#8a5aa8', '#f08a3a'];
	for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 10), toon(mag[i % 6])); m.rotation.x = PI / 2; m.position.set(-0.3 + (i % 3) * 0.22, 1.6 - Math.floor(i / 3) * 0.2, 0.385); fr.add(m); }
	const note = decalPlane(poster(31, 'MOM', 'MILK EGGS', '#fff6c0', '#2a2230', 200, 260), 0.22, 0.3); note.position.set(0.0, 1.0, 0.382); fr.add(note);
	// стойка вдоль задней стены x 2.3..5.2
	k.box(2.9, 0.86, 0.62, '#c9885a', [3.75, 0, -1.67]); k.box(3.0, 0.05, 0.68, '#efe8da', [3.75, 0.86, -1.67]);
	k.box(2.9, 0.5, 0.35, '#c9885a', [3.75, 1.7, -1.83]); k.box(2.9, 0.3, 0.35, '#b57648', [3.75, 2.2, -1.83]);
	for (let i = 0; i < 6; i++) k.box(0.02, 0.84, 0.02, '#8a5a38', [2.3 + i * 0.5, 0.01, -1.355]);
	// тостер: корпус, две щели, два ломтика (всплывают на 20.9 с), рычаг
	const toaster = new THREE.Group(); toaster.position.set(3.2, 0.91, -1.6); k.add(toaster); (k.loc.parts as any).toaster = toaster;
	const tb = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.22), toon('#d8483a', {rim: 0.5})); tb.position.y = 0.1; tb.castShadow = true; toaster.add(tb);
	const toast: THREE.Mesh[] = [];
	for (const x of [-0.08, 0.08]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.025), toon('#d9a45c')); t.position.set(x, 0.14, 0); t.castShadow = true; toaster.add(t); toast.push(t); }
	const lever = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.025, 0.05), toon('#2a2230')); lever.position.set(0.19, 0.12, 0.1); toaster.add(lever);
	// посуда, кружки, миска с фруктами, нож-блок
	k.prop('furn_lampTable', 0.35, 4.3, -1.65, 0, {y: 0.91});
	const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8, 0, PI * 2, PI / 2, PI / 2), toon('#e8e0d0')); bowl.rotation.x = PI; bowl.position.set(4.7, 1.05, -1.65); k.add(bowl);
	['#d8483a', '#f2c040', '#7ac35a'].forEach((c, i) => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), toon(c)); f.position.set(4.63 + i * 0.07, 1.0 + (i % 2) * 0.05, -1.65); f.castShadow = true; k.add(f); });
	// стол и три стула; на столе — кружки, коробка хлопьев, телефон мамы, газета
	k.box(1.5, 0.06, 0.95, '#a07a54', [3.1, 0.7, 0.3]); for (const [dx, dz] of [[-0.65, -0.4], [0.65, -0.4], [-0.65, 0.4], [0.65, 0.4]]) k.box(0.07, 0.7, 0.07, '#7a5a3c', [3.1 + dx, 0, 0.3 + dz]);
	const chair = (x: number, z: number, ry: number) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; k.add(g);
		const cb = (w: number, h: number, d: number, p: number[], c = '#b57a4a') => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(c)); m.position.set(p[0], p[1] + h / 2, p[2]); m.castShadow = m.receiveShadow = true; g.add(m); };
		cb(0.46, 0.06, 0.46, [0, 0.44]); cb(0.46, 0.5, 0.05, [0, 0.46, -0.22]); for (const [dx, dz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) cb(0.05, 0.44, 0.05, [dx, 0, dz]); };
	chair(3.1, 0.95, PI); chair(2.2, 0.3, PI / 2); chair(4.0, 0.3, -PI / 2); chair(3.1, -0.4, 0);
	const mug = (x: number, z: number, c: string) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.1, 12), toon(c)); m.position.set(x, 0.79, z); m.castShadow = true; k.add(m); };
	mug(2.7, 0.15, '#3f8fd0'); mug(3.5, 0.5, '#d8483a'); mug(3.0, 0.62, '#f2c040');
	k.box(0.16, 0.24, 0.07, '#f2c040', [3.35, 0.76, 0.05], 0.3);                                  // хлопья
	k.box(0.14, 0.01, 0.07, '#2a2230', [2.85, 0.76, 0.5], 0.4);                                   // телефон мамы
	k.box(0.4, 0.015, 0.3, '#e8e4dc', [3.15, 0.76, 0.32], -0.2);                                  // газета
	// настенные часы, подвесная лампа, полка
	const clk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 24), toon('#f4efe4')); clk.rotation.x = PI / 2; clk.position.set(2.8, 2.05, -1.95); k.add(clk);
	k.box(0.02, 0.18, 0.02, '#2a2230', [2.8, 2.05, -1.91]); k.box(0.12, 0.02, 0.02, '#2a2230', [2.86, 2.04, -1.91]);
	const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 14, 1, true), toon('#d8483a', {side: THREE.DoubleSide})); lamp.position.set(3.1, 2.3, 0.3); k.add(lamp);
	k.box(0.015, 0.4, 0.015, '#2a2230', [3.1, 2.3, 0.3]);
	// окно кухни над мойкой
	const kw = decalPlane(windowView(8), 1.0, 0.8); kw.position.set(4.5, 1.7, -1.99); k.add(kw);
	// ---------- фон: забор, деревья, горизонт ----------
	for (let i = 0; i < 6; i++) k.prop('trees', 7 + (i % 3), -9 + i * 4.4, -9 - (i % 2) * 2, i * 1.3, {node: 'NormalTree_' + ((i % 5) + 1), toon: {sat: 0.55, tint: '#b9d39a'}, ink: false});
	for (let i = 0; i < 8; i++) k.prop('fence', 1.2, -7 + i * 1.8, 11, 0);
	// ---------- замкнутая коробка: комнаты продолжены вперёд до z=6.6, есть потолок и передняя стена (камера внутри дома) ----------
	{
		const Z0 = 2.3, Z1 = 6.6, ZC = (Z0 + Z1) / 2, LZ = Z1 - Z0;
		k.mesh(tiledPlane(4.6, LZ, 2.2), toon('#ffffff', {map: wood}), [-2.2, 0.003, ZC], [-PI / 2, 0, 0], false);
		k.mesh(tiledPlane(5.4, LZ, 0.8), toon('#ffffff', {map: tiles(8, '#e6dcc4', 6)}), [2.6, 0.003, ZC], [-PI / 2, 0, 0], false);
		k.mesh(new THREE.BoxGeometry(0.2, 2.7, LZ), toon('#ffffff', {map: wallL}), [-4.5, 1.35, ZC]);
		k.mesh(new THREE.BoxGeometry(0.2, 2.7, LZ), toon('#ffffff', {map: wallR}), [5.4, 1.35, ZC]);
		k.mesh(new THREE.BoxGeometry(0.2, 2.7, LZ), midM, [0, 1.35, ZC]);
		const front = k.mesh(new THREE.BoxGeometry(10.4, 2.7, 0.2), toon('#ffffff', {map: wallBack}), [0.2, 1.35, Z1 + 0.1], [0, 0, 0], false);
		void front;
		const ceil = k.mesh(new THREE.PlaneGeometry(10.4, 9.0), toon('#f2ead8'), [0.2, 2.7, 2.4], [PI / 2, 0, 0], false); void ceil;
		// плинтус по новой части и карниз
		k.box(10.2, 0.08, 0.08, '#d8cdb4', [0.2, 2.62, -1.95]);
	}
	k.horizon({keep: [[-30, -30, 30, 30]], seed: 51});

	k.loc.tick = (T) => {
		const flash = T >= FLASH_A && T < FLASH_B;
		const isBroken = T >= HOUSE_BREAK && !flash && T < FLASH_A;
		whole.visible = !isBroken; broken.visible = isBroken;
		fork.visible = flash;
		drawClock(57 + Math.floor(Math.max(0, Math.min(2, T))), T >= 3.0 && T < 22);
		// тосты: сидят, потом выскакивают на 20.9 с
		const p = Math.max(0, Math.min(1, (T - 20.9) / 0.14)); const pop = p * (1 - 0.12 * Math.sin(Math.max(0, T - 20.9) * 18) * Math.exp(-(T - 20.9) * 6));
		toast.forEach((t, i) => { t.position.y = 0.14 + 0.13 * pop; t.rotation.z = (i ? -1 : 1) * 0.12 * pop; });
	};
	void shade; void grain; void inkLine; void signTex; void rng;
});
