// Озеро (лёд, прорубь, берег, под водой), фасад небоскрёба, перевёрнутый паром, кабина пикапа на дне, спальня, избушка.
import * as THREE from 'three';
import {defineLocation, toon, tex, canvas, rng, Batch, tiles, signTex, decalPlane} from '../../kit/location';

const PI = Math.PI;
// ---------------- озеро ----------------
export const useLake = defineLocation('lake', [4000, 0, 0], (k) => {
	const r = rng(4); const ice = toon('#cfe4f2', {rim: 0.2} as any);
	const H = 1.9;   // половина стороны проруби
	for (const [w, d, x, z] of [[400, 200, 0, -H - 100], [400, 200, 0, H + 100], [200, 2 * H, -H - 100, 0], [200, 2 * H, H + 100, 0]] as number[][]) k.mesh(new THREE.BoxGeometry(w, 0.5, d), ice, [x, -0.25, z], [0, 0, 0], false);
	k.mesh(new THREE.PlaneGeometry(2 * H, 2 * H), new THREE.MeshBasicMaterial({color: '#0b2740'}), [0, -0.3, 0], [-PI / 2, 0, 0], false);        // чёрная вода в проруби
	k.mesh(new THREE.PlaneGeometry(500, 500), new THREE.MeshBasicMaterial({color: '#103a5a'}), [0, -9.0, 0], [-PI / 2, 0, 0], false);          // дно
	k.mesh(new THREE.PlaneGeometry(500, 500), new THREE.MeshBasicMaterial({color: '#1a5a80', transparent: true, opacity: 0.0}), [0, -0.6, 0], [-PI / 2, 0, 0], false);
	{ const b = new Batch(); for (let i = 0; i < 18; i++) { const a = r() * 6.28, d = 3 + r() * 40; b.box('#a8c8de', Math.cos(a) * d, 0.012, Math.sin(a) * d, 0.04, 0.01, 2 + r() * 5, a); }
		for (let i = 0; i < 40; i++) b.box('#6a7a6a', (r() - 0.5) * 80, -8.9, (r() - 0.5) * 80, 0.6 + r(), 0.4 + r() * 0.5, 0.6 + r()); k.add(b.build({}, {cast: false})); }
	// берег с севера (z 44..): снежный вал, деревья, куртка и валенки
	k.box(400, 1.5, 40, '#eef3f8', [0, -0.5, 66]); k.box(400, 3.0, 30, '#e8eef6', [0, -0.5, 96]);
	for (let i = 0; i < 22; i++) k.prop('trees', 7 + r() * 5, -90 + i * 8.5 + r() * 4, 60 + r() * 30, r() * 6);
	// костровище на берегу
	const fire = new THREE.Group(); fire.position.set(-6, 0, 38); for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.8, 7), toon('#4a3020')); l.rotation.z = PI / 2; l.rotation.y = i * 0.8; l.position.y = 0.08; fire.add(l); }
	const fl = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.9, 7), new THREE.MeshBasicMaterial({color: '#ff9a2a'})); fl.position.y = 0.5; fire.add(fl); const fl2 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.6, 7), new THREE.MeshBasicMaterial({color: '#ffe070'})); fl2.position.y = 0.4; fire.add(fl2); k.add(fire);
	k.loc.tick = (T) => { const s = 0.0 + Math.max(0, Math.min(1, (T - 740) / 8)); fire.visible = T > 736 || T < 1; fl.scale.setScalar(0.3 + 0.7 * s + Math.sin(T * 17) * 0.06); fl2.scale.setScalar(0.3 + 0.7 * s + Math.cos(T * 23) * 0.06); void T; };
	k.horizon({city: false, seed: 14});
});
export const LAKE_BOX = [-40, 40, -30, 44, -8, 14];

// ---------------- небоскрёб ----------------
export const TOWER = {py: 60, ly: 30};     // высота подвесной люльки и уступа
export const useTower = defineLocation('tower', [5000, 0, 0], (k) => {
	const r = rng(8);
	k.mesh(new THREE.PlaneGeometry(1400, 1400), toon('#5a5f68'), [0, 0, 0], [-PI / 2, 0, 0], false);
	k.box(70, 30, 4, '#7a8aa0', [0, 0, 2]); k.box(70, 60, 0.6, '#6a7a92', [0, 30, -0.3]);              // нижний блок (z 0..4) и верхний фасад (z=0, полированный)
	const wb = new Batch(); for (let f = 8; f < 17; f++) for (let c = -16; c <= 16; c++) { const lit = r() > 0.82; wb.box(lit ? '#f2d890' : '#2a3e58', c * 2.0, 1.6 + f * 3.6, -0.02, 1.5, 2.2, 0.06); }
	k.add(wb.build({}, {cast: false}));
	const lb = new Batch(); for (let f = 0; f < 8; f++) for (let c = -16; c <= 16; c++) lb.box('#26384e', c * 2.0, 1.6 + f * 3.6, 4.02, 1.5, 2.2, 0.06); k.add(lb.build({}, {cast: false}));
	
	{ const b = new Batch(); for (let x = -16; x <= 16; x += 2) b.box('#d8d8de', x, 30.5, 3.9, 0.1, 1.0, 0.1); b.box('#d8d8de', 0, 30.95, 3.9, 34, 0.08, 0.08); b.box('#d8d8de', 0, 30.4, 3.9, 34, 0.08, 0.08); k.add(b.build({}, {cast: false})); }
	// терраса 8 м глубиной: z 0..8 (дополнительная плита)
	
	// крыша и тросы люльки
	k.box(70, 1.0, 5, '#8a8a92', [0, 90.0, 2.0]);
	{ const b = new Batch(); b.box('#2a2a30', 0, 61.0, 2.0, 4.4, 0.16, 1.2); b.box('#2a2a30', 0, 60.55, 2.6, 4.4, 0.06, 0.06); for (const x of [-2.2, 2.2]) { b.box('#d8d8de', x, 61.0, 2.0, 0.07, 1.1, 1.2); b.box('#2a2a30', x, 75.0, 1.0, 0.04, 30, 0.04, 0, 0.0, 0); }
		b.box('#d8d8de', 0, 61.55, 2.6, 4.4, 0.06, 0.06); k.add(b.build({}, {cast: true})); }
	k.loc.tick = () => {};
	k.horizon({city: true, seed: 31, keep: [[-40, -30, 40, 30]]});
});
export const TOWER_BOX = [-16, 16, 4.6, 26, 22, 80];

// ---------------- паром вверх дном ----------------
export const FERRY_Y = 5.0;
export const useFerry = defineLocation('ferry', [6000, 0, 0], (k) => {
	const r = rng(12);
	k.mesh(new THREE.BoxGeometry(32, 0.3, 18), toon('#d8c8a0'), [0, -0.15, 0], [0, 0, 0], false);                    // «пол» = бывший потолок
	const wm = toon('#ffffff', {map: tiles(5, '#6a4a3a', 8), rim: 0.1} as any); if ((wm as any).map) (wm as any).map.repeat.set(6, 1);
	for (const [w, d, x, z] of [[32, 0.4, 0, 9], [32, 0.4, 0, -9], [0.4, 18, 16, 0], [0.4, 18, -16, 0]] as number[][]) k.mesh(new THREE.BoxGeometry(w, 5.4, d), wm, [x, 2.7, z]);
	k.mesh(new THREE.BoxGeometry(32, 0.4, 18), toon('#7a2a30'), [0, FERRY_Y + 0.2, 0], [0, 0, 0], false);                  // «потолок» = бывший пол с ковром
	{ const b = new Batch(); for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) { const x = -11 + i * 4.4, z = sx * 3.2;
			b.box('#e8e0d0', x, FERRY_Y - 0.9, z, 1.6, 0.08, 1.6); for (const [a, c] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) b.box('#5a3e26', x + a, FERRY_Y - 0.45, z + c, 0.08, 0.9, 0.08);
			b.box('#f4f1ea', x, FERRY_Y - 1.3, z, 1.7, 0.7, 1.7);
			for (const [a, c] of [[-1.3, 0], [1.3, 0]]) { b.box('#6a3a30', x + a, FERRY_Y - 0.75, z + c, 0.6, 0.08, 0.6); b.box('#6a3a30', x + a, FERRY_Y - 0.4, z + c, 0.6, 0.6, 0.08); b.box('#4a2e24', x + a, FERRY_Y - 0.35, z + c + 0.3, 0.06, 0.7, 0.06); } }
		for (let i = 0; i < 40; i++) b.box(['#f2efe6', '#c8ccd8', '#d8483a', '#8a5a3a'][Math.floor(r() * 4)], (r() - 0.5) * 28, 0.03, (r() - 0.5) * 15, 0.2 + r() * 0.4, 0.05, 0.2 + r() * 0.3, r() * 6);        // упавшие тарелки и приборы на полу
		k.add(b.build({}, {cast: true})); }
	// люстры (потолочные светильники, теперь стоят на полу)
	{ const lm = new THREE.MeshBasicMaterial({color: '#ffd890'}); for (const [x, z] of [[-8, 0], [0, 0], [8, 0], [-12, 6], [12, -6]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.5, 0.5, 12), toon('#b8883a')); c.position.set(x, 0.25, z); k.add(c); const l = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), lm); l.position.set(x, 0.62, z); k.add(l); } }
	// аварийные красные лампы и иллюминаторы
	{ const rm = new THREE.MeshBasicMaterial({color: '#ff3a2a'}); for (const x of [-14, -6, 6, 14]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 12), rm); l.position.set(x, 3.2, 8.75); l.rotation.x = PI / 2; k.add(l); }
		const gm = new THREE.MeshBasicMaterial({color: '#2a7a8a'}); for (const x of [-12, -4, 4, 12]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 16), gm); p.position.set(x, 1.8, -8.75); p.rotation.x = PI / 2; k.add(p); } }
	// уровень воды (воздушный карман над головами)
	const water = new THREE.Mesh(new THREE.PlaneGeometry(32, 18), new THREE.MeshBasicMaterial({color: '#2a6a88', transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false})); water.rotation.x = -PI / 2; k.add(water);
	k.loc.tick = (T) => { water.position.y = FERRY_Y - 0.1 - Math.min(1.3, Math.max(0, (T - 372) * 0.022)); };
});
export const FERRY_BOX = [-14.8, 14.8, -7.6, 7.6, 0.4, 3.2];

// ---------------- кабина пикапа на дне реки ----------------
export const useCab = defineLocation('cab', [7000, 0, 0], (k) => {
	const r = rng(2);
	k.mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshBasicMaterial({color: '#0d2a40'}), [0, -2.2, 0], [-PI / 2, 0, 0], false);
	const Y = '#f2c230'; k.box(2.0, 0.12, 2.3, '#8a6a22', [0, 0.0, 0.1]); k.box(0.12, 0.2, 2.3, Y, [-1.0, 0.0, 0.1]); k.box(0.12, 0.2, 2.3, Y, [1.0, 0.0, 0.1]);
	k.box(2.0, 0.7, 0.9, Y, [0, 0.0, 1.7]); k.box(1.8, 0.28, 0.35, '#2a2a32', [0, 0.7, 1.35]);                          // капот и приборная панель
	for (const x of [-0.98, 0.98]) { k.box(0.08, 1.2, 0.08, Y, [x, 0.12, 1.15]); k.box(0.08, 1.2, 0.08, Y, [x, 0.12, -0.9]); }
	k.box(2.1, 0.1, 2.4, Y, [0, 1.35, 0.1]).castShadow = false;
	k.box(1.7, 0.7, 0.12, '#3a2a2e', [0, 0.12, -0.95]); k.box(0.6, 0.12, 0.7, '#3a2a2e', [-0.5, 0.1, -0.5]); k.box(0.6, 0.12, 0.7, '#3a2a2e', [0.5, 0.1, -0.5]);
	const wh = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 8, 16), toon('#1a1a1e')); wh.position.set(-0.5, 0.95, 1.05); wh.rotation.x = -0.9; k.add(wh);
	for (const [x, z] of [[-1.1, 1.8], [1.1, 1.8], [-1.1, -0.5], [1.1, -0.5]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 14), toon('#1a1a1e')); w.rotation.z = PI / 2; w.position.set(x, -0.5, z); k.add(w); }
	k.box(2.0, 0.5, 1.4, '#6a5a1a', [0, -0.55, 0.9]);
	{ const b = new Batch(); for (let i = 0; i < 24; i++) b.box('#d8e8f0', (r() - 0.5) * 1.8, 0.7 + r() * 0.6, 1.2 + (r() - 0.5) * 0.1, 0.1 + r() * 0.2, 0.02, 0.05, r() * 3, r() * 3, 0); k.add(b.build({}, {cast: false})); }   // осколки лобового
	for (let i = 0; i < 18; i++) k.mesh(new THREE.SphereGeometry(0.4 + r() * 0.6, 8, 6), toon('#2a4a5a'), [(r() - 0.5) * 20, -2.2, (r() - 0.5) * 20], [0, 0, 0], false);
});
export const CAB_BOX = [-6, 6, -6, 7, -1.5, 5];

// ---------------- спальня ----------------
export const useHome = defineLocation('home', [8000, 0, 0], (k) => {
	const r = rng(3);
	k.mesh(new THREE.PlaneGeometry(8, 7), toon('#8a6a4a'), [0, 0, 0], [-PI / 2, 0, 0], false);
	const wm = toon('#d8c8b0'); for (const [w, d, x, z] of [[8, 0.2, 0, 3.5], [8, 0.2, 0, -3.5], [0.2, 7, 4, 0], [0.2, 7, -4, 0]] as number[][]) k.mesh(new THREE.BoxGeometry(w, 2.8, d), wm, [x, 1.4, z]);
	k.mesh(new THREE.BoxGeometry(8, 0.2, 7), toon('#c8b8a0'), [0, 2.9, 0], [0, 0, 0], false);
	k.box(2.0, 0.5, 2.6, '#5a4a6a', [-2.8, 0, 0.5]); k.box(1.9, 0.22, 2.4, '#e8e0f0', [-2.8, 0.5, 0.5]); k.box(1.9, 0.5, 0.5, '#d8d0e8', [-2.8, 0.7, 1.6]);   // кровать
	k.box(0.6, 0.55, 0.5, '#6a4a2e', [-1.5, 0, -1.5]);                                                                   // тумбочка
	k.box(0.18, 0.1, 0.34, '#f2efe6', [-1.55, 0.55, -1.55]); k.box(0.18, 0.1, 0.34, '#f2efe6', [-1.35, 0.55, -1.55]);       // запасные кроссовки
	{ const wk = toon('#c8a070'); for (const [w, d, x, z] of [[0.9, 0.06, 0, 0.35], [0.9, 0.06, 0, -0.35], [0.06, 0.7, 0.42, 0], [0.06, 0.7, -0.42, 0]] as number[][]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.55, d), wk); m.position.set(2.5 + x, 0.28, -1.0 + z); k.add(m); }
		const bt = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.7), wk); bt.position.set(2.5, 0.03, -1.0); k.add(bt); }
	const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({color: '#1a2850'})); wn.position.set(0, 1.5, 3.38); wn.rotation.y = PI; k.add(wn);
	k.box(1.8, 0.08, 0.1, '#6a4a2e', [0, 0.9, 3.34]); k.box(1.8, 0.08, 0.1, '#6a4a2e', [0, 2.1, 3.34]);
	{ const lm = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({color: '#ffe0a0'})); lm.position.set(-1.5, 0.98, -1.5); k.add(lm); }
	void r;
});
export const HOME_BOX = [-3.6, 3.6, -3.1, 3.1, 0.4, 2.6];

// ---------------- избушка (жена Артура печёт хлеб) ----------------
export const useCottage = defineLocation('cottage', [8500, 0, 0], (k) => {
	k.mesh(new THREE.PlaneGeometry(8, 7), toon('#6a5440'), [0, 0, 0], [-PI / 2, 0, 0], false);
	const wm = toon('#ffffff', {map: tiles(17, '#8a8478', 6), rim: 0.1} as any); if ((wm as any).map) (wm as any).map.repeat.set(3, 1);
	for (const [w, d, x, z] of [[8, 0.3, 0, 3.5], [8, 0.3, 0, -3.5], [0.3, 7, 4, 0], [0.3, 7, -4, 0]] as number[][]) k.mesh(new THREE.BoxGeometry(w, 2.8, d), wm, [x, 1.4, z]);
	k.mesh(new THREE.BoxGeometry(8, 0.3, 7), toon('#4a3a2a'), [0, 2.95, 0], [0, 0, 0], false);
	k.box(1.8, 1.4, 1.4, '#8a7a6a', [-3.0, 0, 0]); k.mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.8, 12, 1, false, 0, PI), toon('#8a7a6a'), [-2.2, 0.8, 0], [0, 0, PI / 2]);    // печь
	const mouth = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.45), new THREE.MeshBasicMaterial({color: '#ff9a2a'})); mouth.position.set(-2.28, 0.7, 0); mouth.rotation.y = PI / 2; k.add(mouth);
	k.box(1.8, 0.9, 0.9, '#6a4a2e', [1.0, 0, -2.0]); k.box(0.9, 0.9, 0.5, '#6a4a2e', [1.5, 0, 1.6]);                       // стол и сундук
	for (let i = 0; i < 4; i++) k.box(0.4, 0.12, 0.2, '#d8a86a', [0.6 + i * 0.4, 0.9, -2.0]);
	const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.8), new THREE.MeshBasicMaterial({color: '#c8dce8'})); wn.position.set(0, 1.6, 3.34); wn.rotation.y = PI; k.add(wn);
});
export const COTTAGE_BOX = [-3.4, 3.4, -3.0, 3.0, 0.5, 2.5];

// ---------------- открытое море: перевёрнутый паром, подводный вид ----------------
export const useSea = defineLocation('sea', [9000, 0, 0], (k) => {
	const wt = toon('#ffffff', {map: tex((() => { const [c, x] = canvas(256, 256); x.fillStyle = '#2a5a7a'; x.fillRect(0, 0, 256, 256); const q = rng(15); for (let i = 0; i < 70; i++) { x.strokeStyle = q() > 0.5 ? '#4a8aaa' : '#1e4a68'; x.lineWidth = 2 + q() * 3; x.beginPath(); const y = q() * 256, xx = q() * 256; x.moveTo(xx, y); x.quadraticCurveTo(xx + 20, y - 6, xx + 40, y); x.stroke(); } return c; })(), {repeat: true})});
	const w = k.mesh(new THREE.PlaneGeometry(800, 800), wt, [0, 0, 0], [-PI / 2, 0, 0], false); (w.material as any).map.repeat.set(60, 60); (w.material as any).side = THREE.DoubleSide; (w.material as any).transparent = true; (w.material as any).opacity = 0.8;
	k.mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshBasicMaterial({color: '#0d3050'}), [0, -14, 0], [-PI / 2, 0, 0], false);
	k.loc.tick = (T) => { ((w.material as any).map as THREE.Texture).offset.set(T * 0.01, T * 0.02); };
	k.horizon({city: false, seed: 17});
});
export const SEA_BOX = [-60, 60, -60, 60, -12, 16];
