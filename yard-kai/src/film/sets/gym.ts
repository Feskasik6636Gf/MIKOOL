// Зал Дюка Доусона «DAWSON BOXING»: ринг по центру, груши, зеркальная стена, табло рекорда, доска с котировками гонораров.
// Локальные координаты: пол y = 0, ринг 6×6 м в центре (платформа 0.9 м), зал x -12..12, z -14..+8, передняя стена открыта.
import * as THREE from 'three';
import {defineLocation, paintedWall, signTex, decalPlane, tiledPlane, tiles, Batch, toon, canvas, tex, rng, grain, inkLine, dryBrush} from '../../kit/location';
import {woodPlanks} from '../../engine/sets/paint';
import {poster} from '../../engine/sets/dress';

export const GYM_RECORD_AT = 46.8;     // с: на табло загорается рекорд

export const useGym = defineLocation('gym', [1400, 0, 0], (k) => {
	const PI = Math.PI;
	k.ground('#58525e');
	// пол: затёртый бетон с жёлтой разметкой + досчатый
	k.mesh(tiledPlane(26, 24, 2.4), toon('#ffffff', {map: tiles(61, '#8a8690', 6)}), [0, 0, -3], [-PI / 2, 0, 0], false);
	// стены
	k.mesh(new THREE.BoxGeometry(26, 6, 0.4), toon('#ffffff', {map: paintedWall(62, 26, 6, {base: '#8a4a3a', plinth: '#3a3038', plinthH: 1.3, ppm: 60})}), [0, 3, -15]);
	k.mesh(new THREE.BoxGeometry(0.4, 6, 24), toon('#ffffff', {map: paintedWall(63, 24, 6, {base: '#8a4a3a', plinth: '#3a3038', plinthH: 1.3, ppm: 60})}), [-13, 3, -3]);
	k.mesh(new THREE.BoxGeometry(0.4, 6, 24), toon('#ffffff', {map: paintedWall(64, 24, 6, {base: '#8a4a3a', plinth: '#3a3038', plinthH: 1.3, ppm: 60})}), [13, 3, -3]);
	// зеркала вдоль левой стены (светлые панели с бликами)
	const mc = canvas(512, 256); const mr = rng(8); const g = mc[1].createLinearGradient(0, 0, 512, 256); g.addColorStop(0, '#bcd8e8'); g.addColorStop(1, '#8aa8c0'); mc[1].fillStyle = g; mc[1].fillRect(0, 0, 512, 256);
	for (let i = 0; i < 5; i++) inkLine(mc[1], [[mr() * 512, 0], [mr() * 512 - 90, 256]], 14, mr, {col: 'rgba(255,255,255,0.28)', wob: 2});
	inkLine(mc[1], [[3, 3], [509, 3], [509, 253], [3, 253], [3, 3]], 6, mr);
	for (let i = 0; i < 4; i++) { const m = decalPlane(tex(mc[0], {repeat: false}), 4.4, 2.2); m.position.set(-12.78, 1.9, -9 + i * 4.8); m.rotation.y = PI / 2; k.add(m); }
	// большой баннер за рингом и табло рекорда (текст выводит tick)
	const ban = decalPlane(signTex('DAWSON BOXING', 11, 1.6, {bg: '#1a1420', fg: '#ffcf3a', seed: 3}), 11, 1.6); ban.position.set(0, 4.6, -14.78); k.add(ban);
	const board = canvas(640, 360); const boardT = tex(board[0], {repeat: false});
	const bd = decalPlane(boardT, 5.4, 3.0); bd.position.set(7.2, 2.9, -14.78); k.add(bd);
	const drawBoard = (T: number) => {
		const x = board[1]; x.fillStyle = '#0c0e18'; x.fillRect(0, 0, 640, 360);
		x.strokeStyle = '#ffcf3a'; x.lineWidth = 8; x.strokeRect(10, 10, 620, 340);
		x.fillStyle = '#ffcf3a'; x.font = '900 40px Montserrat'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CONSECUTIVE 1st-ROUND KOs', 320, 52);
		x.fillStyle = T < GYM_RECORD_AT ? '#3a3a4a' : '#ff4a3a'; x.font = '900 190px Montserrat'; x.fillText(T < GYM_RECORD_AT ? '--' : '49', 320, 190);
		x.fillStyle = '#7dffb0'; x.font = '900 36px Montserrat'; x.fillText('WORLD RECORD: 50', 320, 305); boardT.needsUpdate = true;
	};
	// ринг: платформа, канаты 3 штуки, угловые стойки, ступеньки
	const ring = new THREE.Group(); ring.position.set(0, 0, -5); k.add(ring);
	const rb = (w: number, h: number, d: number, col: string, p: number[]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(col)); m.position.set(p[0], p[1] + h / 2, p[2]); m.castShadow = m.receiveShadow = true; ring.add(m); return m; };
	rb(6.6, 0.9, 6.6, '#2a2a3c', [0, 0, 0]);
	const matT = signTex('DAWSON', 5.4, 5.4, {bg: '#b8283a', fg: '#f4efe4', seed: 11}); const mat = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 5.4), toon('#ffffff', {map: matT instanceof HTMLCanvasElement ? tex(matT, {repeat: false}) : matT})); mat.rotation.x = -PI / 2; mat.position.set(0, 0.903, 0); mat.receiveShadow = true; ring.add(mat);
	{ const [lc, lx] = canvas(512, 512); lx.fillStyle = '#2f7fe0'; lx.fillRect(0, 0, 512, 512); lx.strokeStyle = '#f4efe4'; lx.lineWidth = 18; lx.strokeRect(16, 16, 480, 480); lx.fillStyle = '#f4efe4'; lx.font = '900 112px Montserrat'; lx.textAlign = 'center'; lx.fillText('BLUE', 256, 250); lx.fillStyle = '#ff5a6a'; lx.fillText('FIZZ', 256, 380);
		const lt = tex(lc, {repeat: false}); const plain = toon('#2f7fe0'); const lm = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.012, 1.7), [plain, plain, toon('#ffffff', {map: lt}), plain, plain, plain]); lm.position.set(0, 0.909, 0.2); lm.receiveShadow = true; ring.add(lm); k.loc.parts.logo = lm; }
	for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) rb(0.18, 1.7, 0.18, '#d8d4c8', [x, 0.9, z]);
	const ropeCol = ['#e0343a', '#f4efe4', '#3f8fd0'];
	for (let r = 0; r < 3; r++) for (const [x, z, w, d] of [[0, -3, 6, 0.06], [0, 3, 6, 0.06], [-3, 0, 0.06, 6], [3, 0, 0.06, 6]]) rb(w, 0.06, d, ropeCol[r], [x, 1.2 + r * 0.38, z]);
	rb(1.4, 0.3, 0.7, '#3a3a4c', [0, 0, 3.8]); rb(1.2, 0.6, 0.5, '#4a4a5c', [0, 0, 3.4]);
	// груши (3), скоростная груша, скамья, гантели, шины
	const hang = new Batch();
	for (let i = 0; i < 3; i++) { hang.cyl('#c4402f', -9 + i * 1.5, 1.55, -9, 0.22, 0.22, 1.2, 14); hang.cyl('#8a8a98', -9 + i * 1.5, 3.98, -9, 0.015, 0.015, 3.66, 6); hang.cyl('#2a2a30', -9 + i * 1.5, 0.97, -9, 0.22, 0.22, 0.05, 14); }
	for (let i = 0; i < 4; i++) { hang.cyl('#555', -10 + i * 0.5, 0.02 + i * 0.035, -2.5, 0.2, 0.2, 0.03, 12); }
	for (let i = 0; i < 5; i++) hang.cyl(['#2a2a30', '#d8483a'][i % 2], 10.5, 0.2 + i * 0.3, 2, 0.5, 0.5, 0.26, 16);
	k.add(hang.build({}, {cast: true}));
	k.box(1.8, 0.45, 0.5, '#4a3a5a', [-9, 0, 2]); k.box(1.8, 0.1, 0.5, '#2a2a30', [-9, 0.45, 2]);
	// плакаты с Дюком (рисованные), список рекордов, кубки
	for (let i = 0; i < 4; i++) { const p = decalPlane(poster(70 + i, 'DUKE', 'HEAVYWEIGHT', ['#3a2a5a', '#2a5a6a', '#6a2a3a', '#4a4a2a'][i], '#ffcf3a', 360, 512), 1.0, 1.4); p.position.set(-5.5 + i * 1.7, 2.3, -14.76); k.add(p); }
	const trophy = new Batch(); for (let i = 0; i < 8; i++) { trophy.box('#d8a820', 2.6 + i * 0.4, 1.12, -14.4, 0.18, 0.25, 0.18); trophy.box('#8a5a20', 2.6 + i * 0.4, 0.98, -14.4, 0.24, 0.06, 0.24); }
	k.box(4.2, 0.9, 0.5, '#4a3a38', [4.5, 0, -14.4]); k.add(trophy.build({}));
	// касса с пустым ящиком для денег (шутка про $0): стойка у входа
	k.box(1.8, 1.0, 0.7, '#4a3a38', [-4.0, 0, 3.5]); k.box(0.6, 0.3, 0.4, '#d0c8b0', [-4.0, 1.0, 3.5]);
	const sg = decalPlane(signTex('PAYOUTS: $0', 1.7, 0.4, {bg: '#f4efe4', fg: '#c4402f'}), 1.7, 0.4); sg.position.set(-4.0, 0.55, 3.86); k.add(sg);
	k.prop('furn_boxClosed', 0.45, 11, -9); k.prop('furn_trashcan', 0.5, -11.5, 4);
	for (let i = 0; i < 4; i++) k.prop('trees', 7, -20 + i * 14, -26, i, {node: 'NormalTree_' + ((i % 5) + 1), toon: {sat: 0.55}, ink: false});
	// ---------- потолок с балками и передняя стена: зал закрыт ----------
	k.mesh(new THREE.PlaneGeometry(26, 24), toon('#3a3038'), [0, 6, -3], [PI / 2, 0, 0], false);
	const beams = new Batch(); for (let i = 0; i < 9; i++) beams.box('#2a2430', 0, 5.8, -14 + i * 2.8, 26, 0.25, 0.25);
	k.add(beams.build({}));
	k.mesh(new THREE.BoxGeometry(26, 6, 0.4), toon('#ffffff', {map: paintedWall(65, 26, 6, {base: '#8a4a3a', plinth: '#3a3038', plinthH: 1.3, ppm: 60})}), [0, 3, 9], [0, 0, 0], false);
	k.horizon({city: false});
	k.loc.tick = (T) => { drawBoard(T); };
});
