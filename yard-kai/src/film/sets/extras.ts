// Новые локации полной версии: улица перед домом героя (дерево под окном спальни), три комнаты звонков (Португалия, Огайо, Австралия).
import * as THREE from 'three';
import {defineLocation, paintedWall, signTex, decalPlane, tiledPlane, Batch, toon, canvas, tex, rng, grain, inkLine, shade} from '../../kit/location';

const PI = Math.PI;
export const STREET_WIN = [-1.6, 2.55, -0.7];    // окно спальни: x, пол комнаты y, z (герой стоит за окном)

export const useStreet = defineLocation('street', [1800, 0, 0], (k) => {
	const r = rng(5);
	k.ground('#7fb86a', 600);
	// дорога и тротуар
	k.mesh(tiledPlane(60, 6, 4), toon('#ffffff', {map: tex((() => { const [c, x] = canvas(256, 256); x.fillStyle = '#5c5a66'; x.fillRect(0, 0, 256, 256); const q = rng(2); for (let i = 0; i < 160; i++) { x.fillStyle = q() > 0.5 ? '#68666f' : '#504e5a'; x.fillRect(q() * 256, q() * 256, 3 + q() * 7, 2 + q() * 4); } grain(x, 256, 256, 6, 3, 1); return c; })())}), [0, 0.006, 13], [-PI / 2, 0, 0], false);
	const line = new Batch(); for (let i = -12; i < 12; i++) line.box('#f4e8a8', i * 2.4, 0.011, 13, 1.2, 0.01, 0.14); k.add(line.build({}, {cast: false}));
	k.mesh(new THREE.BoxGeometry(60, 0.08, 2.2), toon('#cfcac0', {rim: 0.2} as any), [0, 0.04, 8.0], [0, 0, 0], false);
	// дом: стены с оконным проёмом (спальня наверху), пол второго этажа, цоколь
	const W = 10, D = 6, H1 = 2.5, H2 = 2.5, z0 = -D; const wl = toon('#e8d8b4', {rim: 0.25} as any), wr = toon('#d8a86a', {rim: 0.25} as any);
	k.box(W, H1, D, wl, [0, 0, z0 / 2]);                                     // нижний этаж сплошной
	const wx = STREET_WIN[0], ww = 1.5, wy0 = H1 + 0.7, wh = 1.1;
	k.box(W, 0.7, 0.2, wr, [0, H1, -0.1]);                                    // низ второго этажа (под окном)
	k.box(W, H2 - 0.7 - wh, 0.2, wr, [0, H1 + 0.7 + wh, -0.1]);                // верх над окном
	k.box(wx + W / 2 - ww / 2, wh, 0.2, wr, [(-W / 2 + (wx - ww / 2)) / 2, wy0, -0.1]);
	k.box(W / 2 - (wx + ww / 2), wh, 0.2, wr, [((wx + ww / 2) + W / 2) / 2, wy0, -0.1]);
	k.box(W, H2, 0.2, wr, [0, H1, z0 + 0.1]); k.box(0.2, H2, D, wr, [-W / 2 + 0.1, H1, z0 / 2]); k.box(0.2, H2, D, wr, [W / 2 - 0.1, H1, z0 / 2]);
	k.box(W, 0.12, D, '#9a7a56', [0, H1 - 0.02, z0 / 2]);                       // пол второго этажа
	k.box(W, 0.1, D + 0.6, '#6a4a3a', [0, H1 + H2, z0 / 2 + 0.2]);              // потолок/крыша-плита
	const rf = k.box(W + 0.8, 0.18, D / 2 + 1.1, '#8a4a3a', [0, H1 + H2 + 0.9, -D / 4 + 0.3]); rf.rotation.x = 0.5; const rf2 = k.box(W + 0.8, 0.18, D / 2 + 1.1, '#8a4a3a', [0, H1 + H2 + 0.9, -D * 0.75 - 0.3]); rf2.rotation.x = -0.5;
	k.box(W, 1.3, 0.2, '#e8d8b4', [0, H1 + H2 + 0.1, -D + 0.1]);
	// обстановка за окном спальни (видна, когда камера смотрит в окно)
	k.box(2.6, 0.5, 1.8, '#6a8fd8', [-3.2, H1 + 0.1, -D + 1.1]); k.box(0.1, 0.6, 1.8, '#8a6a46', [-4.5, H1 + 0.1, -D + 1.1]);
	k.box(1.2, 0.05, 0.7, '#8a6a46', [1.6, H1 + 0.1 + 0.6, -D + 0.5]);
	// рамы, подоконник, цветочный ящик
	const fr = '#fbf6ea'; const fb = (w: number, h: number, x: number, y: number) => k.box(w, h, 0.12, fr, [x, y, 0.02]);
	fb(ww + 0.2, 0.1, wx, wy0 - 0.05); fb(ww + 0.2, 0.1, wx, wy0 + wh); fb(0.1, wh, wx - ww / 2 - 0.05, wy0); fb(0.1, wh, wx + ww / 2 + 0.05, wy0);
	k.box(ww + 0.4, 0.12, 0.3, '#d8483a', [wx, wy0 - 0.2, 0.15]);
	// второе окно и входная дверь
	for (const x of [3.0]) { k.box(1.3, 1.1, 0.02, '#3a5a7a', [x, wy0, 0.02]); fb(1.5, 0.1, x, wy0 - 0.05); fb(1.5, 0.1, x, wy0 + 1.1); }
	k.box(1.1, 2.0, 0.1, '#8a3a2a', [2.8, 0, 0.04]); k.box(1.5, 0.12, 0.8, '#9a9aa2', [2.8, 0, 0.5]); k.box(0.06, 0.06, 0.06, '#f2d070', [3.2, 1.0, 0.12]);
	k.box(1.0, 1.3, 0.02, '#3a5a7a', [-1.6, 0.8, 0.02]); fb(1.2, 0.1, -1.6, 0.75); fb(1.2, 0.1, -1.6, 2.05);
	// газон, дорожка, забор
	const path = k.mesh(new THREE.PlaneGeometry(1.4, 7), toon('#cfcac0', {rim: 0.2} as any), [2.8, 0.012, 3.6], [-PI / 2, 0, 0], false); path.receiveShadow = true;
	const fence = new Batch(); for (let i = -14; i <= 14; i++) { if (Math.abs(i * 0.5 - 2.8) < 0.9) continue; fence.box('#fbf6ea', i * 0.5, 0.45, 6.5, 0.07, 0.9, 0.04); } fence.box('#fbf6ea', -3.5, 0.7, 6.5, 14, 0.06, 0.04); fence.box('#fbf6ea', -3.5, 0.3, 6.5, 14, 0.06, 0.04);
	k.add(fence.build({}, {cast: true}));
	// кусты, цветы, ящик
	const bush = new Batch(); for (const x of [-4.2, -0.4, 4.6]) { bush.cyl('#3a8a4a', x, 0.35, 0.5, 0.0, 0.55, 0.7, 10); } k.add(bush.build({}));
	const fl = new Batch(); for (let i = 0; i < 30; i++) fl.cyl(['#f2c040', '#e86a8a', '#ffffff'][i % 3], -5 + r() * 10, 0.08, 1.0 + r() * 3, 0.0, 0.07, 0.14, 6); k.add(fl.build({}, {cast: false}));
	k.box(0.5, 0.9, 0.5, '#5a5f68', [5.0, 0, 7.5]);
	// соседние дома и деревья вдали
	const nb = new Batch(); const rr = rng(8); for (let i = 0; i < 14; i++) { const x = -60 + i * 9 + rr() * 2; if (Math.abs(x) < 7) continue; const h = 5 + rr() * 2; nb.box(['#e0cfa8', '#c8d8c0', '#d8b8a0', '#b8c8d8'][i % 4], x, h / 2, -14 - rr() * 4, 8, h, 6, 0); nb.box('#8a4a3a', x, h + 0.4, -14, 8.6, 0.8, 6.6, 0); } k.add(nb.build({}, {cast: true}));
	const tr = new Batch(); for (let i = 0; i < 16; i++) { const x = -40 + i * 5.5 + rr() * 2, z = 18 + rr() * 8; tr.cyl('#6a4a30', x, 2, z, 0.2, 0.3, 4, 8); tr.cyl('#4aa05a', x, 5.4, z, 0.0, 2.1 + rr(), 3.6, 8); } k.add(tr.build({}, {cast: true}));
	k.horizon({city: false, seed: 4});
});

// ---------- комнаты звонков ----------
type Theme = 'dentist' | 'ohio' | 'aus';
const THEME: Record<Theme, {wall: string; floor: string; plinth: string}> = {dentist: {wall: '#cfe4ea', floor: '#e8ecee', plinth: '#a8c4cc'}, ohio: {wall: '#d8b898', floor: '#8a6a4a', plinth: '#6a4a38'}, aus: {wall: '#f6d0dc', floor: '#d8b890', plinth: '#e8a0b8'}};
export const CALL_BOX = [-3.3, 3.3, -2.9, 3.6, 0.3, 2.5];
export function defineCallRoom(key: string, o: number, th: Theme) {
	return defineLocation(key, [o, 0, 0], (k) => {
		const c = THEME[th], r = rng(th.length * 7);
		k.ground('#a8a39a', 80);
		const floor = k.mesh(tiledPlane(7, 7, 1.2), toon('#ffffff', {map: tex((() => { const [cv, x] = canvas(256, 256); x.fillStyle = c.floor; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 6; i++) { x.fillStyle = shade(c.floor, i % 2 ? -0.06 : 0.05); x.fillRect(0, i * 43, 256, 42); inkLine(x, [[0, i * 43], [256, i * 43]], 3, r); } grain(x, 256, 256, 6, 3, 1); return cv; })())}), [0, 0.003, 0.3], [-PI / 2, 0, 0], false); floor.receiveShadow = true;
		const wm = (s: number, w: number) => toon('#ffffff', {map: paintedWall(s, w, 2.8, {base: c.wall, plinth: c.plinth, plinthH: 0.8, ppm: 90})});
		k.mesh(new THREE.BoxGeometry(7, 2.8, 0.2), wm(31, 7), [0, 1.4, -3.1]);
		k.mesh(new THREE.BoxGeometry(0.2, 2.8, 6.8), wm(32, 6.8), [-3.5, 1.4, 0.2]); k.mesh(new THREE.BoxGeometry(0.2, 2.8, 6.8), wm(33, 6.8), [3.5, 1.4, 0.2]);
		k.mesh(new THREE.BoxGeometry(7.2, 0.2, 7.2), toon('#f4efe4'), [0, 2.85, 0.3], [0, 0, 0], false);
		k.mesh(new THREE.BoxGeometry(7.2, 2.8, 0.2), wm(34, 7), [0, 1.4, 3.8], [0, 0, 0], false);
		// окно на задней стене: яркое
		const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({color: th === 'aus' ? '#ffe9a8' : '#cfe8ff'})); win.position.set(th === 'ohio' ? 2.0 : -2.0, 1.6, -2.99); k.add(win);
		k.box(1.8, 0.1, 0.1, '#fbf6ea', [th === 'ohio' ? 2.0 : -2.0, 2.15, -2.96]); k.box(1.8, 0.1, 0.1, '#fbf6ea', [th === 'ohio' ? 2.0 : -2.0, 0.95, -2.96]); k.box(0.1, 1.3, 0.1, '#fbf6ea', [(th === 'ohio' ? 2.0 : -2.0) - 0.85, 0.95, -2.96]); k.box(0.1, 1.3, 0.1, '#fbf6ea', [(th === 'ohio' ? 2.0 : -2.0) + 0.85, 0.95, -2.96]);
		// стол с ноутбуком
		const desk = (x: number, z: number) => { k.box(1.6, 0.06, 0.8, '#9a7a56', [x, 0.72, z]); for (const [dx, dz] of [[-0.74, -0.34], [0.74, -0.34], [-0.74, 0.34], [0.74, 0.34]]) k.box(0.06, 0.72, 0.06, '#7a5a3a', [x + dx, 0, z + dz]); k.box(0.42, 0.02, 0.3, '#b8bcc8', [x, 0.78, z + 0.05]); const sc = k.box(0.42, 0.28, 0.015, '#2a2230', [x, 0.8, z - 0.1]); sc.rotation.x = -0.25; const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.24), new THREE.MeshBasicMaterial({color: '#8ad8ff'})); sg.position.set(x, 0.93, z - 0.09); sg.rotation.x = -0.25; k.add(sg); };
		if (th === 'dentist') {
			desk(0.2, -1.2);
			k.box(0.7, 0.15, 1.1, '#3a6a8a', [-1.8, 0.45, 0.4]); k.box(0.7, 0.5, 0.15, '#3a6a8a', [-1.8, 0.6, -0.15]); k.box(0.1, 0.45, 0.1, '#a8acb8', [-1.8, 0, 0.4]); k.box(0.5, 0.05, 0.4, '#a8acb8', [-1.8, 0.0, 0.4]);   // кресло
			k.box(0.1, 1.4, 0.1, '#a8acb8', [-1.8, 0, 1.2]); k.box(0.6, 0.08, 0.08, '#a8acb8', [-1.6, 1.4, 1.2]); k.box(0.3, 0.3, 0.1, '#fbf6ea', [-1.3, 1.1, 1.2]);   // лампа
			k.box(0.9, 1.8, 0.45, '#f4f6f8', [2.6, 0, -2.5]); k.box(0.8, 0.02, 0.4, '#a8c4cc', [2.6, 1.0, -2.28]);       // шкаф
			const tooth = (x: number, y: number, s: number) => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), toon('#fbfbf4', {rim: 0.4} as any)); b.scale.set(1, 1.1, 0.8); g.add(b); for (const dx of [-0.25, 0.25]) { const rt = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.05, 0.6, 8), toon('#f2e8d0')); rt.position.set(dx, -0.65, 0); g.add(rt); } g.position.set(x, y, -2.9); g.scale.setScalar(s); k.add(g); g.traverse((m: any) => { if (m.isMesh) m.castShadow = true; }); };
			tooth(0.6, 1.9, 0.35); tooth(-0.5, 1.85, 0.28); tooth(1.1, 1.75, 0.2);
			const pst = decalPlane(signTex('SMILE', 0.9, 1.2, {bg: '#7ab0d8', fg: '#fbfbf4', seed: 4}), 0.9, 1.2); pst.position.set(-3.38, 1.6, -0.5); pst.rotation.y = PI / 2; k.add(pst);
		} else if (th === 'ohio') {
			desk(1.2, -1.3);
			k.box(2.0, 0.45, 0.9, '#7a8aa8', [-1.6, 0, -2.0]); k.box(2.0, 0.55, 0.2, '#6a7a98', [-1.6, 0.4, -2.35]); k.box(0.2, 0.7, 0.9, '#6a7a98', [-2.55, 0, -2.0]); k.box(0.2, 0.7, 0.9, '#6a7a98', [-0.65, 0, -2.0]);   // диван
			k.box(0.8, 2.1, 0.35, '#7a5a3a', [3.0, 0, -0.5]); for (let i = 0; i < 5; i++) k.box(0.72, 0.03, 0.3, '#5a3a22', [3.0, 0.3 + i * 0.38, -0.5]);
			// стена рисунков домиков
			const dr = rng(9); for (let i = 0; i < 8; i++) { const [cv, x] = canvas(256, 256); x.fillStyle = '#f8f2e0'; x.fillRect(0, 0, 256, 256); const w = 110 + dr() * 60, h = 70 + dr() * 40; x.fillStyle = '#a8a39a'; x.fillRect(128 - w / 2, 190 - h, w, h); x.fillStyle = '#6a6a74'; x.fillRect(128 - w / 2 - 10, 180 - h, w + 20, 22); inkLine(x, [[128 - w / 2, 190], [128 - w / 2, 190 - h], [128 + w / 2, 190 - h], [128 + w / 2, 190]], 4, dr); x.fillStyle = '#6a4a30'; x.fillRect(120, 150, 22, 40);
				const p = decalPlane(cv, 0.5, 0.5); p.position.set(-3.38, 1.15 + (i % 2) * 0.62, -2.0 + Math.floor(i / 2) * 0.62); p.rotation.y = PI / 2; k.add(p); k.box(0.02, 0.56, 0.56, '#5a3a22', [-3.42, 0.9 + (i % 2) * 0.62, -2.0 + Math.floor(i / 2) * 0.62 - 0.0]); }
			k.box(0.4, 0.4, 0.4, '#d8483a', [-1.6, 0.0, 0.8]); k.box(0.12, 0.12, 0.12, '#f4efe4', [-1.6, 0.4, 0.8]);
		} else {
			desk(-0.2, -1.4);
			k.box(1.1, 0.35, 2.0, '#f06a8a', [2.3, 0, -1.6]); k.box(1.1, 0.12, 2.0, '#fbf6ea', [2.3, 0.35, -1.6]); k.box(0.5, 0.12, 0.4, '#ffffff', [2.3, 0.47, -2.3]);   // кровать
			// картонный лифт на столе
			k.box(0.3, 0.4, 0.26, '#c8a070', [0.3, 0.78, -1.5]); k.box(0.2, 0.3, 0.02, '#8a6a46', [0.3, 0.83, -1.36]); k.box(0.04, 0.05, 0.02, '#f2c040', [0.4, 1.05, -1.35]);
			const sl = new Batch(); for (let i = 0; i < 16; i++) sl.cyl(['#f2c040', '#f06a8a', '#7ad8f0', '#a8f0a0'][i % 4], -3.2 + i * 0.42, 2.55 + Math.sin(i) * 0.05, -3.0, 0.0, 0.05, 0.1, 6); k.add(sl.build({}, {cast: false}));
			const pst = decalPlane(signTex('WOW!', 0.9, 1.2, {bg: '#7ab0d8', fg: '#fff6e0', seed: 6}), 0.9, 1.2); pst.position.set(3.38, 1.6, 0.4); pst.rotation.y = -PI / 2; k.add(pst);
			k.box(0.8, 0.01, 1.4, '#7ad8f0', [-2.0, 0.005, 0.6]);
		}
		k.box(1.0, 2.1, 0.08, '#8a6a46', [3.0, 0, 3.7]);
	});
}
export const useDentist = defineCallRoom('dentist', 2000, 'dentist');
export const useOhio = defineCallRoom('ohio', 2200, 'ohio');
export const useAus = defineCallRoom('aus', 2400, 'aus');
