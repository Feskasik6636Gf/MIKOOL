// Боулинг дяди «PIN PALACE»: 4 дорожки вдоль -z, стойка проката слева, автоматы, неон, табло, ряд кресел.
// Локальные координаты: пол y = 0, дорожки идут от z = +4 (линия) до z = -14 (кегли), x -6..+6, зал x -9..9.
import * as THREE from 'three';
import {defineLocation, paintedWall, signTex, decalPlane, tiledPlane, tiles, Batch, toon, canvas, tex, rng, shade, grain, inkLine, dryBrush} from '../../kit/location';
import {woodPlanks} from '../../engine/sets/paint';
import {poster} from '../../engine/sets/dress';

export const useBowling = defineLocation('bowling', [1200, 0, 0], (k) => {
	const PI = Math.PI;
	k.ground('#6a6470');
	// ковёр с рисунком (звёзды и шары) на всём зале
	const cc = canvas(512, 512); const cr = rng(3);
	cc[1].fillStyle = '#3a2a5a'; cc[1].fillRect(0, 0, 512, 512);
	for (let i = 0; i < 60; i++) { cc[1].fillStyle = ['#e0488a', '#3ac0c8', '#f2c040', '#7a5ad8'][i % 4]; cc[1].beginPath(); cc[1].arc(cr() * 512, cr() * 512, 6 + cr() * 14, 0, 7); cc[1].fill(); }
	for (let i = 0; i < 40; i++) inkLine(cc[1], [[cr() * 512, cr() * 512], [cr() * 512, cr() * 512]], 3, cr, {col: 'rgba(240,230,255,0.35)'});
	grain(cc[1], 512, 512, 10, 4, 1);
	k.mesh(tiledPlane(20, 24, 3.2), toon('#ffffff', {map: tex(cc[0])}), [0, 0, -4], [-PI / 2, 0, 0], false);
	// стены: кирпич-краска с неоновой подсветкой
	const wallM = toon('#ffffff', {map: paintedWall(21, 20, 4.5, {base: '#3a2e58', plinth: '#241c3c', plinthH: 1.0, ppm: 70})});
	k.mesh(new THREE.BoxGeometry(20, 4.5, 0.3), wallM, [0, 2.25, -15.2]);
	k.mesh(new THREE.BoxGeometry(0.3, 4.5, 24), toon('#ffffff', {map: paintedWall(22, 24, 4.5, {base: '#3a2e58', plinth: '#241c3c', ppm: 60})}), [-10, 2.25, -4]);
	k.mesh(new THREE.BoxGeometry(0.3, 4.5, 24), toon('#ffffff', {map: paintedWall(23, 24, 4.5, {base: '#3a2e58', plinth: '#241c3c', ppm: 60})}), [10, 2.25, -4]);
	// потолок-тёмный, с неоновыми полосами
	const ceil = k.mesh(new THREE.PlaneGeometry(20, 24), toon('#2a2040'), [0, 4.5, -4], [PI / 2, 0, 0], false); ceil.castShadow = false;
	const neon = new Batch();
	for (let i = 0; i < 5; i++) neon.box('#ff4aa8', -8 + i * 4, 4.38, -4, 0.14, 0.06, 22);
	for (let i = 0; i < 3; i++) neon.box('#3ac8f0', -6 + i * 6, 4.38, -4, 0.1, 0.05, 20);
	const neonM = toon('#ffffff', {emissive: new THREE.Color('#ff7ac8'), emissiveIntensity: 0.9}); neonM.userData.celPaint = 0;
	k.add(neon.build({'#ff4aa8': neonM, '#3ac8f0': toon('#8ae8ff', {emissive: new THREE.Color('#3ac8f0'), emissiveIntensity: 0.9})}));
	// 4 дорожки: рисованное дерево, стрелки, «яма», кегли
	const lane = woodPlanks(7, '#d8a86a');
	for (let i = 0; i < 4; i++) {
		const x = -4.8 + i * 3.2;
		k.mesh(tiledPlane(1.9, 20, 1.2), toon('#ffffff', {map: lane}), [x, 0.02, -6], [-PI / 2, 0, 0], false);
		k.box(0.45, 0.06, 20, '#1a1424', [x - 1.18, 0, -6]); k.box(0.45, 0.06, 20, '#1a1424', [x + 1.18, 0, -6]);   // желоба
		// кегли 10 штук, шар на возврате
		const pins = new Batch(); const rows = [[0], [-0.1, 0.1], [-0.2, 0, 0.2], [-0.3, -0.1, 0.1, 0.3]];
		rows.forEach((r, ri) => r.forEach((px) => { pins.cyl('#f8f4ea', x + px, 0.2, -14.1 + ri * 0.17, 0.055, 0.08, 0.4, 10); pins.cyl('#e0343a', x + px, 0.32, -14.1 + ri * 0.17, 0.056, 0.056, 0.03, 10); }));
		k.add(pins.build({}, {cast: true}));
		k.box(1.6, 1.0, 0.5, '#1a1424', [x, 0, -14.8]); k.box(1.6, 0.9, 0.05, '#2a2040', [x, 1.0, -15.0]);        // пинсеттер-кожух
		k.box(0.5, 0.35, 0.8, '#8a8aa0', [x + 1.6, 0, 3.0]);                                                          // возврат
		const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), toon(['#d8483a', '#3f8fd0', '#2fa896', '#8a5aa8'][i])); b.position.set(x + 1.6, 0.46, 3.0); b.castShadow = true; k.add(b);
		// табло над дорожкой
		const sc = decalPlane(signTex('LANE ' + (i + 1), 1.6, 0.5, {bg: '#10101c', fg: '#7dffb0', seed: i}), 1.6, 0.5); sc.position.set(x, 3.3, -14.7); k.add(sc);
	}
	// вывеска над залом
	const sign = decalPlane(signTex('PIN PALACE', 9, 1.5, {bg: '#20143c', fg: '#ffd94a', seed: 9}), 9, 1.5); sign.position.set(0, 3.3, -15.02); k.add(sign);
	const sign2 = decalPlane(signTex('OPEN LATE', 3.6, 0.8, {bg: '#10101c', fg: '#ff6aa8', seed: 2}), 3.6, 0.8); sign2.position.set(-6.5, 2.4, -15.02); k.add(sign2);
	// стойка проката слева-спереди: полка с ячейками обуви, кассовый аппарат
	k.box(4.2, 1.1, 0.9, '#8a4a3a', [-7, 0, 1.0]); k.box(4.4, 0.08, 1.0, '#e8d8b0', [-7, 1.1, 1.0]);
	k.box(4.2, 2.6, 0.4, '#4a2a2a', [-7, 0, -0.5]);
	const sh = new Batch();
	for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { sh.box('#2a1818', -8.8 + c * 0.5, 0.55 + r * 0.55, -0.28, 0.42, 0.44, 0.1); sh.box(['#d8483a', '#3f8fd0', '#f2c040', '#2fa896'][(r + c) % 4], -8.8 + c * 0.5, 0.45 + r * 0.55, -0.2, 0.3, 0.12, 0.22, 0.2); }
	k.add(sh.build({}, {cast: false}));
	k.box(0.5, 0.35, 0.4, '#d0c8b0', [-6.1, 1.18, 0.9]); k.box(0.4, 0.2, 0.04, '#303a40', [-6.1, 1.5, 0.78]);
	const price = decalPlane(signTex('SHOES $2', 2.2, 0.45, {bg: '#f4efe4', fg: '#2a1a1a'}), 2.2, 0.45); price.position.set(-7, 2.4, -0.28); k.add(price);
	// ряд кресел и столиков за линией; автоматы; бар
	for (let i = 0; i < 6; i++) { k.box(0.8, 0.45, 0.7, ['#d8483a', '#2fa896', '#f2c040'][i % 3], [-5 + i * 1.8, 0, 5.2]); k.box(0.8, 0.5, 0.12, ['#d8483a', '#2fa896', '#f2c040'][i % 3], [-5 + i * 1.8, 0.45, 5.52]); }
	for (let i = 0; i < 3; i++) { k.box(0.9, 1.9, 0.8, ['#4a3a8a', '#8a2a5a', '#2a6a8a'][i], [6.8 + i * 1.0, 0, -2 - i * 0.2], PI / 2 + 0.1); const sc = decalPlane(poster(40 + i, 'PLAY', 'INSERT COIN', '#10101c', '#7dffb0', 200, 160), 0.7, 0.55); sc.position.set(6.4 + i * 1.0 - 0.1, 1.35, -2 - i * 0.2); sc.rotation.y = -PI / 2 + 0.1; k.add(sc); }
	k.box(5, 1.1, 0.8, '#6a3a2a', [6.5, 0, 4.0]); k.box(5.2, 0.08, 0.9, '#e8d8b0', [6.5, 1.1, 4.0]);
	for (let i = 0; i < 5; i++) k.box(0.4, 0.55, 0.4, '#8a4a3a', [4.6 + i * 0.9, 0.0, 5.4]);
	for (let i = 0; i < 6; i++) { const g = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.24, 8), toon(['#d8483a', '#f2c040', '#3f8fd0'][i % 3])); g.position.set(4.6 + i * 0.7, 1.26, 4.0); k.add(g); }
	// трофеи на полке за стойкой
	for (let i = 0; i < 6; i++) { k.box(0.16, 0.3, 0.16, '#d8a820', [-8.7 + i * 0.7, 1.7, -0.3]); }
	k.prop('furn_bookcase', 2.0, -9.6, 3.0, PI / 2);
	k.prop('furn_plant1', 0.5, 9.0, 5.0); k.prop('furn_plant2', 0.5, -9.2, 5.5);
	k.mesh(new THREE.BoxGeometry(20, 4.5, 0.3), toon('#ffffff', {map: paintedWall(24, 20, 4.5, {base: '#3a2e58', plinth: '#241c3c', plinthH: 1.0, ppm: 70})}), [0, 2.25, 8], [0, 0, 0], false);
	k.horizon({city: false});
});
