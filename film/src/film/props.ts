// Реквизит фильма кодом: золотая рыбка Банан, круглый аквариум, атлас игральных карт.
import * as THREE from 'three';
import {toon, canvas, tex, rng, inkLine} from '../kit/location';

const PI = Math.PI;

// ---------- Банан ----------
export type FishRig = {g: THREE.Group; body: THREE.Group; tail: THREE.Object3D; finL: THREE.Object3D; finR: THREE.Object3D; eyeL: THREE.Mesh; eyeR: THREE.Mesh};
export function makeFish(): FishRig {
	const g = new THREE.Group(); const body = new THREE.Group(); g.add(body);
	const orange = toon('#ff7a10', {rim: 0.55, emissive: new THREE.Color('#5a2000'), emissiveIntensity: 0.5}); const light = toon('#ffc068', {rim: 0.4});
	const b = new THREE.Mesh(new THREE.SphereGeometry(0.04, 20, 14), orange); b.scale.set(1.25, 1.0, 0.72); b.castShadow = true; body.add(b);
	const belly = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 10), light); belly.scale.set(1.3, 0.6, 0.8); belly.position.set(0.004, -0.016, 0); body.add(belly);
	// вуалевый хвост: два лепестка
	const tail = new THREE.Group(); tail.position.set(-0.045, 0, 0); body.add(tail);
	const ts = new THREE.Shape(); ts.moveTo(0, 0); ts.quadraticCurveTo(-0.05, 0.06, -0.085, 0.045); ts.quadraticCurveTo(-0.06, 0.0, -0.088, -0.05); ts.quadraticCurveTo(-0.05, -0.055, 0, 0);
	const tm = new THREE.Mesh(new THREE.ShapeGeometry(ts), toon('#ff8a2a', {side: THREE.DoubleSide, rim: 0.3})); tail.add(tm);
	const dor = new THREE.Shape(); dor.moveTo(-0.03, 0); dor.quadraticCurveTo(-0.005, 0.045, 0.02, 0.0); dor.lineTo(-0.03, 0);
	const dm = new THREE.Mesh(new THREE.ShapeGeometry(dor), toon('#ff9a3a', {side: THREE.DoubleSide})); dm.position.y = 0.035; body.add(dm);
	const fin = (s: number) => { const p = new THREE.Group(); p.position.set(0.012, -0.012, s * 0.026); body.add(p);
		const fs = new THREE.Shape(); fs.moveTo(0, 0); fs.quadraticCurveTo(-0.02, -0.018, -0.032, -0.006); fs.lineTo(0, 0);
		const m = new THREE.Mesh(new THREE.ShapeGeometry(fs), toon('#ffb050', {side: THREE.DoubleSide})); m.rotation.x = s * 0.5; p.add(m); return p; };
	const finL = fin(1), finR = fin(-1);
	const eyeW = toon('#fbf8ee', {rim: 0}); const eyeB = new THREE.MeshBasicMaterial({color: '#17132a'});
	const eye = (s: number) => { const w = new THREE.Mesh(new THREE.SphereGeometry(0.0105, 12, 8), eyeW); w.position.set(0.03, 0.01, s * 0.019); body.add(w);
		const p = new THREE.Mesh(new THREE.SphereGeometry(0.0062, 10, 8), eyeB); p.position.set(0.035, 0.011, s * 0.0255); body.add(p);
		const hl = new THREE.Mesh(new THREE.SphereGeometry(0.0022, 6, 4), new THREE.MeshBasicMaterial({color: '#ffffff'})); hl.position.set(0.038, 0.014, s * 0.03); hl.layers.set(1); body.add(hl); return p; };
	const eyeL = eye(1), eyeR = eye(-1);
	const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.006, 0.0018, 6, 12), toon('#c2541a')); mouth.position.set(0.05, -0.004, 0); mouth.rotation.y = PI / 2; body.add(mouth);
	return {g, body, tail, finL, finR, eyeL, eyeR};
}
/** поза рыбки: swim — круг по аквариуму; turn — разворот к камере (+Z аквариума); freeze — замерла и смотрит; startle — дёрнулась */
export function setFish(f: FishRig, t: number, mode: 'swim' | 'turn' | 'freeze' | 'startle', k = 1) {
	const R = 0.055;
	let a = t * 1.3, x = Math.cos(a) * R, z = Math.sin(a) * R * 0.8, y = 0.12 + Math.sin(t * 2.1) * 0.012, yaw = -a - PI / 2, wag = Math.sin(t * 14) * 0.5;
	if (mode === 'turn') { const q = Math.min(1, k); x = x * (1 - q); z = z * (1 - q) + 0.03 * q; yaw = yaw * (1 - q) + (-PI / 2) * q; wag = Math.sin(t * 9) * 0.35; }
	if (mode === 'freeze') { x = 0; z = 0.035; y = 0.12; yaw = -PI / 2; wag = 0.02 * Math.sin(t * 3); }
	if (mode === 'startle') { const j = Math.exp(-k * 7); y += 0.04 * j; wag = Math.sin(t * 40) * 0.9 * j + Math.sin(t * 14) * 0.4; }
	f.g.position.set(x, y, z); f.g.rotation.set(0, yaw, 0);
	f.tail.rotation.y = wag; f.finL.rotation.y = 0.3 + 0.3 * Math.sin(t * 9); f.finR.rotation.y = -0.3 - 0.3 * Math.sin(t * 9 + 1);
	f.body.rotation.z = mode === 'freeze' ? 0 : Math.sin(t * 2.1) * 0.12;
}
export function makeBowl(): THREE.Group {
	const g = new THREE.Group(); const r = 0.15, cy = 0.14;
	const glass = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20, 0, PI * 2, 0.5, PI - 0.5), new THREE.MeshBasicMaterial({color: '#cfe8f4', transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide}));
	glass.position.y = cy; glass.layers.set(1); glass.renderOrder = 3; g.add(glass);
	const water = new THREE.Mesh(new THREE.SphereGeometry(r * 0.97, 32, 20, 0, PI * 2, 1.0, PI - 1.0), new THREE.MeshBasicMaterial({color: '#6ab4d8', transparent: true, opacity: 0.1, depthWrite: false}));
	water.position.y = cy; water.layers.set(1); water.renderOrder = 2; g.add(water);
	const surf = new THREE.Mesh(new THREE.CircleGeometry(r * 0.97 * Math.sin(1.0), 32), new THREE.MeshBasicMaterial({color: '#bfe6f6', transparent: true, opacity: 0.35, depthWrite: false}));
	surf.rotation.x = -PI / 2; surf.position.y = cy + r * 0.97 * Math.cos(1.0); surf.layers.set(1); g.add(surf);
	// обводки стекла (рисуются тушью): край горлышка, дно, блик-полоса
	const lip = new THREE.Mesh(new THREE.TorusGeometry(r * Math.sin(0.5), 0.006, 6, 32), toon('#e8f4fa', {rim: 0.6})); lip.rotation.x = PI / 2; lip.position.y = cy + r * Math.cos(0.5); g.add(lip);
	const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.012, 24), toon('#d8ecf4')); foot.position.y = 0.006; g.add(foot);
	const gravel = new THREE.Mesh(new THREE.SphereGeometry(r * 0.92, 24, 8, 0, PI * 2, PI - 0.75, 0.75), toon('#c87a5a')); gravel.position.y = cy; g.add(gravel);
	const hl = new THREE.Mesh(new THREE.PlaneGeometry(0.014, 0.1), new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.4, depthWrite: false}));
	hl.position.set(-0.07, cy + 0.03, 0.13); hl.rotation.z = 0.35; hl.layers.set(1); g.add(hl);
	return g;
}

// ---------- карты ----------
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const CW = 128, CH = 184;
function suit(x: CanvasRenderingContext2D, s: number, cx: number, cy: number, r: number) {
	x.beginPath();
	if (s === 0) { x.moveTo(cx, cy - r); x.bezierCurveTo(cx + r * 1.2, cy - r * 0.1, cx + r * 0.9, cy + r * 0.8, cx, cy + r * 0.3); x.bezierCurveTo(cx - r * 0.9, cy + r * 0.8, cx - r * 1.2, cy - r * 0.1, cx, cy - r); x.fill(); x.fillRect(cx - r * 0.12, cy + r * 0.2, r * 0.24, r * 0.7); }
	else if (s === 1) { x.moveTo(cx, cy + r); x.bezierCurveTo(cx - r * 1.3, cy, cx - r * 0.7, cy - r * 1.0, cx, cy - r * 0.35); x.bezierCurveTo(cx + r * 0.7, cy - r * 1.0, cx + r * 1.3, cy, cx, cy + r); x.fill(); }
	else if (s === 2) { for (const [dx, dy] of [[0, -0.45], [-0.45, 0.1], [0.45, 0.1]]) { x.beginPath(); x.arc(cx + dx * r, cy + dy * r, r * 0.42, 0, 7); x.fill(); } x.fillRect(cx - r * 0.12, cy, r * 0.24, r * 0.9); }
	else { x.moveTo(cx, cy - r); x.lineTo(cx + r * 0.7, cy); x.lineTo(cx, cy + r); x.lineTo(cx - r * 0.7, cy); x.closePath(); x.fill(); }
}
let ATLAS: THREE.Texture | null = null;
/** атлас 13×4 лиц карт (1664×736), рисованный: рамка тушью, ранг, масть */
export function cardAtlas() {
	if (ATLAS) return ATLAS;
	const [c, x] = canvas(CW * 13, CH * 4); const r = rng(3);
	for (let s = 0; s < 4; s++) for (let i = 0; i < 13; i++) {
		const ox = i * CW, oy = s * CH; const red = s === 1 || s === 3;
		x.fillStyle = '#fbf6ea'; x.fillRect(ox + 2, oy + 2, CW - 4, CH - 4);
		x.fillStyle = red ? '#d23a3a' : '#2a1f2e'; x.font = '900 40px Montserrat'; x.textAlign = 'left'; x.textBaseline = 'top'; x.fillText(RANKS[i], ox + 12, oy + 10);
		suit(x, s, ox + 30, oy + 72, 12); suit(x, s, ox + CW / 2, oy + CH / 2 + 18, 30);
		inkLine(x, [[ox + 4, oy + 4], [ox + CW - 4, oy + 4], [ox + CW - 4, oy + CH - 4], [ox + 4, oy + CH - 4], [ox + 4, oy + 4]], 5, r);
	}
	ATLAS = tex(c, {repeat: false}); ATLAS.flipY = true; return ATLAS;
}
/** [u0, v0, du, dv] лица карты i (по кругу 52) в атласе */
export function cardUV(i: number): [number, number, number, number] {
	const f = ((i * 17) % 52 + 52) % 52; const col = f % 13, row = Math.floor(f / 13);
	return [col / 13, 1 - (row + 1) / 4, 1 / 13, 1 / 4];
}
