// Реквизит повтора: штанга, гнутые грифы, утяжелители «1000 LB», зонты, телефоны, флажок, стартовый пистолет, кисть.
// Всё создаётся один раз в сцене (верхний уровень), каждый шот сначала прячет всё через hideProps(), потом ставит нужное.
import * as THREE from 'three';
import {toon, V} from '../engine/core';
import {canvas, tex} from '../engine/sets/paint';
import type {Stage} from '../engine/stage';
import type {Char} from '../engine/char';

const PI = Math.PI;
type Props = {
	barbell: THREE.Group; bentL: THREE.Mesh; bentR: THREE.Mesh; cuffs: THREE.Group[]; cuffOpen: THREE.Group;
	umbrellas: THREE.Group[]; phones: THREE.Group[]; flag: THREE.Group; gun: THREE.Group; brush: THREE.Group; sash: THREE.Group; rags: THREE.Mesh[]; plates: THREE.Mesh[]; wrap: THREE.Mesh; all: THREE.Object3D[];
};
let PR: Props | null = null;

function cuffTex() {
	const W = 1024, H = 200; const [c, x] = canvas(W, H); let sd = 7; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
	x.fillStyle = '#3c3d45'; x.fillRect(0, 0, W, H);
	for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(${20 + r() * 40},${20 + r() * 40},${28 + r() * 40},0.35)`; x.fillRect(r() * W, r() * H, 4 + r() * 24, 1 + r() * 4); }
	for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(200,200,215,${0.25 + r() * 0.35})`; x.lineWidth = 1 + r() * 1.5; const sx = r() * W, sy = r() * H; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + (r() - 0.5) * 60, sy + (r() - 0.5) * 20); x.stroke(); }
	for (let i = 0; i < 18; i++) { x.fillStyle = `rgba(${150 + r() * 40},${70 + r() * 20},40,${0.35 + r() * 0.3})`; x.beginPath(); x.arc(r() * W, r() * H, 2 + r() * 7, 0, Math.PI * 2); x.fill(); }
	x.font = '900 110px Montserrat'; x.textAlign = 'center'; x.textBaseline = 'middle';
	for (const cx of [256, 768]) {
		x.fillStyle = '#1a1a20'; x.fillText('1000 LB', cx + 5, 106);   // тень (выдавлено)
		x.fillStyle = '#a8a8b4'; x.fillText('1000 LB', cx, 100);
		x.fillStyle = 'rgba(240,240,250,0.6)'; x.fillText('1000 LB', cx - 2, 97);
	}
	x.fillStyle = '#26262c'; x.fillRect(0, 0, W, 14); x.fillRect(0, H - 14, W, 14);
	x.fillStyle = 'rgba(220,220,235,0.35)'; x.fillRect(0, 14, W, 3); x.fillRect(0, H - 17, W, 3);
	const t = tex(c, {repeat: true}); t.repeat.set(1, -1); return t;
}
function cuff(open = false) {
	const g = new THREE.Group(); const m = toon('#ffffff', {map: cuffTex(), spec: 0.3}); m.side = THREE.DoubleSide;
	const arc = open ? PI * 0.85 : PI * 2;
	const mk = (start: number) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 32, 1, true, start, arc), m); o.castShadow = true; return o; };
	g.add(mk(0)); const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.98, 24, 1, true, 0, arc), toon('#2a2a30')); inner.material.side = THREE.BackSide; g.add(inner);
	if (open) { const h2 = mk(PI * 1.1); g.add(h2); }
	// замок
	const lk = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.8, 0.45), toon('#5a5c66', {spec: 0.5})); lk.position.set(1.08, 0, 0); g.add(lk);
	const lk2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.5, 0.25), toon('#c8ccd8', {spec: 0.6})); lk2.position.set(1.26, 0, 0); g.add(lk2);
	const hg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.9, 10), toon('#2a2a30')); hg.position.set(-1.02, 0, 0); g.add(hg);
	return g;
}
let _pf: THREE.Texture | null = null;
function plateFace() {
	if (_pf) return _pf;
	const S = 512; const [c, x] = canvas(S, S); let sd = 3; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
	x.fillStyle = '#4a4e60'; x.fillRect(0, 0, S, S);
	for (let i = 0; i < 6; i++) { x.strokeStyle = `rgba(30,30,45,${0.25 + i * 0.03})`; x.lineWidth = 3; x.beginPath(); x.arc(S / 2, S / 2, 60 + i * 34, 0, Math.PI * 2); x.stroke(); }
	for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(${90 + r() * 60},${90 + r() * 60},${110 + r() * 60},0.18)`; x.fillRect(r() * S, r() * S, 2 + r() * 10, 2 + r() * 4); }
	for (let i = 0; i < 24; i++) { x.fillStyle = `rgba(${150 + r() * 40},${60 + r() * 20},40,0.4)`; x.beginPath(); x.arc(r() * S, r() * S, 2 + r() * 6, 0, Math.PI * 2); x.fill(); }
	for (let i = 0; i < 16; i++) { const a = r() * Math.PI * 2; x.fillStyle = 'rgba(200,205,220,0.55)'; x.beginPath(); x.arc(S / 2 + Math.cos(a) * 236, S / 2 + Math.sin(a) * 236, 8 + r() * 14, 0, Math.PI * 2); x.fill(); }   // сколы
	x.fillStyle = '#b8bcc8'; x.beginPath(); x.arc(S / 2, S / 2, 46, 0, Math.PI * 2); x.fill(); x.fillStyle = '#6a6e7a'; x.beginPath(); x.arc(S / 2, S / 2, 26, 0, Math.PI * 2); x.fill();
	x.strokeStyle = '#2a1f2e'; x.lineWidth = 8; x.beginPath(); x.arc(S / 2, S / 2, 250, 0, Math.PI * 2); x.stroke();
	_pf = tex(c, {repeat: false}); return _pf;
}
function plate(r: number, w: number) {
	const side = toon('#46495a', {spec: 0.2}), face = toon('#ffffff', {map: plateFace(), spec: 0.15});
	const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 40), [side, face, face]); p.rotation.z = PI / 2; p.castShadow = true;
	const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.985, w * 0.12, 6, 40), toon('#d8d0a8')); rim.rotation.x = PI / 2; p.add(rim);   // светлый кант
	return p;
}
function barbell() {
	const g = new THREE.Group();
	const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.4, 10), toon('#d8dce6', {spec: 0.6})); bar.rotation.z = PI / 2; g.add(bar);
	for (const s of [-1, 1]) {
		for (let i = 0; i < 4; i++) { const p = plate(0.45, 0.07); p.position.x = s * (0.78 + i * 0.075); g.add(p); }
		const col = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 12), toon('#c8ccd8')); col.rotation.z = PI / 2; col.position.x = s * 0.72; g.add(col);
	}
	g.traverse((o: any) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
	return g;
}
function bent() {
	const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(0, 0, 0), V(0.25, -0.6, 0), V(0, -1.3, 0)), 16, 0.03, 8), toon('#c8ccd8', {spec: 0.6})); m.castShadow = true; return m;
}
function umbrella(col: string) {
	const g = new THREE.Group();
	const c = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.32, 10, 1, true), toon(col)); (c.material as any).side = THREE.DoubleSide; c.position.y = 0.85; g.add(c);
	const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.95, 6), toon('#2a2a33')); st.position.y = 0.42; g.add(st);
	g.traverse((o: any) => { if (o.isMesh) o.castShadow = true; }); return g;
}
function phone() {
	const g = new THREE.Group();
	const b = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.01), toon('#1e1e26')); g.add(b);
	const [c, x] = canvas(128, 256); x.fillStyle = '#5aa84a'; x.fillRect(0, 0, 128, 256); x.fillStyle = '#a8322a'; x.fillRect(0, 150, 128, 106); x.fillStyle = '#f1edfb'; x.beginPath(); x.arc(64, 110, 18, 0, PI * 2); x.fill(); x.fillStyle = '#e2b23a'; x.fillRect(54, 128, 20, 30);
	const s = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.135), new THREE.MeshBasicMaterial({map: tex(c, {repeat: false})})); s.position.z = 0.0055; g.add(s);
	return g;
}
function flag() {
	const g = new THREE.Group();
	const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.75, 6), toon('#e8e6e0')); st.position.y = 0.37; g.add(st);
	const f = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.32, 6, 1), toon('#d83a32')); (f.material as any).side = THREE.DoubleSide; f.position.set(0.21, 0.58, 0); g.add(f);
	g.userData.cloth = f; return g;
}
/** бордовый пояс-кушак героя: обмотка на поясе + свисающий хвост с бахромой */
function sash() {
	const g = new THREE.Group();
	const [c, x] = canvas(256, 64); x.fillStyle = '#8a3446'; x.fillRect(0, 0, 256, 64);
	for (let i = 0; i < 256; i += 32) { x.fillStyle = '#a84a5a'; x.fillRect(i, 0, 10, 64); } x.fillStyle = '#5e2030'; x.fillRect(0, 0, 256, 6); x.fillRect(0, 58, 256, 6);
	const m = toon('#ffffff', {map: tex(c, {repeat: true}), side: THREE.DoubleSide});
	const band = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 24, 1, true), m); g.add(band); g.userData.band = band;
	const pts = [V(0, 0, 0), V(0.02, -0.12, 0.03), V(-0.01, -0.3, 0.05), V(0.02, -0.48, 0.06)];
	const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.035, 4), m); tail.scale.set(1.6, 1, 0.5); g.add(tail); g.userData.tail = tail;
	g.traverse((o: any) => { if (o.isMesh) o.castShadow = true; }); return g;
}
/** лоскуты ткани (жёлтые/синие), разлетаются от штанги */
function rag(col: string, col2: string) {
	const [c, x] = canvas(128, 256); x.fillStyle = col; x.fillRect(0, 0, 128, 256); x.fillStyle = col2; x.fillRect(0, 70, 128, 26); x.fillRect(0, 170, 128, 18);
	x.strokeStyle = '#2a1f2e'; x.lineWidth = 6; x.strokeRect(3, 3, 122, 250);
	const geo = new THREE.PlaneGeometry(0.28, 0.6, 4, 8); const pos = geo.attributes.position as THREE.BufferAttribute;
	for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); pos.setZ(i, Math.sin(y * 9) * 0.05 + Math.sin(pos.getX(i) * 12) * 0.02); } geo.computeVertexNormals();
	const me = new THREE.Mesh(geo, toon('#ffffff', {map: tex(c, {repeat: false}), side: THREE.DoubleSide})); me.castShadow = true; return me;
}
function gun() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.16), toon('#2a2a30')); b.position.z = 0.06; g.add(b); const h = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.09, 0.04), toon('#5a3a2a')); h.position.y = -0.05; g.add(h); return g; }
function brush() { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.2, 8), toon('#e8dcc0')); h.rotation.x = PI / 2; g.add(h); const t = new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.04, 8), toon('#2a2a33')); t.rotation.x = PI / 2; t.position.z = 0.12; g.add(t); return g; }

export function props(st: Stage): Props {
	if (PR) return PR;
	const s = st.scene;
	const p: Props = {barbell: barbell(), bentL: bent(), bentR: bent(), cuffs: [cuff(), cuff(), cuff(), cuff()], cuffOpen: cuff(true),
		umbrellas: ['#e8c430', '#e8c430', '#d84a3a', '#3a8a5a', '#e8c430', '#2e5aa8'].map(umbrella), phones: [0, 1, 2, 3, 4].map(phone), flag: flag(), gun: gun(), brush: brush(), sash: sash(), rags: [rag('#e8b830', '#f4efe2'), rag('#2e5aa8', '#f4efe2'), rag('#e8b830', '#2e5aa8'), rag('#2e5aa8', '#e8b830'), rag('#e8b830', '#f4efe2'), rag('#8a3446', '#a84a5a')], plates: [0, 1, 2, 3, 4, 5, 6, 7].map(() => plate(0.45, 0.07)), wrap: new THREE.Mesh(new THREE.BufferGeometry(), toon('#d8dce6', {spec: 0.6})), all: []};
	p.all = [p.barbell, p.bentL, p.bentR, ...p.cuffs, p.cuffOpen, ...p.umbrellas, ...p.phones, p.flag, p.gun, p.brush, p.sash, ...p.rags, ...p.plates, p.wrap];
	for (const o of p.all) { s.add(o); o.visible = false; }
	PR = p; return p;
}
export function hideProps(st: Stage) { for (const o of props(st).all) o.visible = false; }

const axisY = V(0, 1, 0);
/** поставить цилиндр-утяжелитель на сегмент a->b (ось цилиндра по сегменту), радиус r, высота h, сдвиг k от a к b */
function onSeg(o: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, k: number, r: number, h: number, spin = 0) {
	const d = b.clone().sub(a).normalize();
	o.position.copy(a.clone().lerp(b, k)); o.quaternion.setFromUnitVectors(axisY, d); o.rotateY(spin); o.scale.set(r, h, r); o.visible = true;
}
const wp = (c: Char, bone: string) => { const v = V(); c.bones[bone].getWorldPosition(v); return v; };
/** утяжелители героя: запястья и щиколотки (s — масштаб героя) */
export function heroCuffs(st: Stage, c: Char, o: {wrists?: boolean; ankles?: boolean; skipL?: boolean} = {}) {
	const p = props(st); const k = c.root.scale.y;
	c.root.updateMatrixWorld(true);
	if (o.wrists !== false) {
		if (!o.skipL) onSeg(p.cuffs[0], wp(c, 'lowerarm_l'), wp(c, 'hand_l'), 0.84, 0.066 * k, 0.11 * k, 0.4);
		onSeg(p.cuffs[1], wp(c, 'lowerarm_r'), wp(c, 'hand_r'), 0.84, 0.066 * k, 0.11 * k, 2.1);
	}
	if (o.ankles !== false) {
		onSeg(p.cuffs[2], wp(c, 'calf_l'), wp(c, 'foot_l'), 0.8, 0.085 * k, 0.12 * k, 1.0);
		onSeg(p.cuffs[3], wp(c, 'calf_r'), wp(c, 'foot_r'), 0.8, 0.085 * k, 0.12 * k, 2.7);
	}
}
/** штанга: центр, поворот (Euler) */
export function placeBarbell(st: Stage, pos: THREE.Vector3, rot: [number, number, number], s = 1) {
	const b = props(st).barbell; b.position.copy(pos); b.rotation.set(rot[0], rot[1], rot[2]); b.scale.setScalar(s); b.visible = true; return b;
}
/** штанга в обеих руках персонажа (гриф проходит через кисти) */
export function barInHands(st: Stage, c: Char, off = 0) {
	const L = c.handPos('L'), R = c.handPos('R'); const b = props(st).barbell;
	const mid = L.clone().add(R).multiplyScalar(0.5); const d = L.clone().sub(R).normalize();
	b.position.copy(mid.addScaledVector(d, off)); b.quaternion.setFromUnitVectors(V(1, 0, 0), d); b.scale.setScalar(1); b.visible = true; return b;
}
/** гнутые грифы в кулаках; bendK 0..1 */
export function bentBars(st: Stage, c: Char, bendK: number) {
	const p = props(st);
	for (const [m, side] of [[p.bentL, 'L'], [p.bentR, 'R']] as [THREE.Mesh, 'L' | 'R'][]) {
		const h = c.handPos(side); m.position.copy(h).add(V(0, 0.55, 0)); m.rotation.set(0, side === 'L' ? PI : 0, (side === 'L' ? -1 : 1) * 0.15 * bendK); m.scale.set(1 + bendK * 0.8, 1, 1); m.visible = true;
	}
}
export function prop1(o: THREE.Object3D, pos: THREE.Vector3, rot: [number, number, number] = [0, 0, 0], s = 1) { o.position.copy(pos); o.rotation.set(rot[0], rot[1], rot[2]); o.scale.setScalar(s); o.visible = true; return o; }

/** кушак на поясе героя (кости pelvis/spine_01), хвост свисает справа и качается от t */
export function heroSash(st: Stage, c: Char, t = 0) {
	const p = props(st).sash; c.root.updateMatrixWorld(true);
	const a = wp(c, 'pelvis'), b = wp(c, 'spine_01'); const k = c.root.scale.y;
	const d = b.clone().sub(a).normalize();
	p.position.copy(a.clone().lerp(b, 0.35)); c.root.getWorldQuaternion(p.quaternion); void d;
	const band = p.userData.band as THREE.Mesh; band.scale.set(0.17 * k, 0.07 * k, 0.13 * k);
	const tail = p.userData.tail as THREE.Mesh; tail.position.set(0.12 * k, 0, 0.08 * k); tail.rotation.set(Math.sin(t * 5) * 0.12, 0, 0.15 + Math.sin(t * 3.3) * 0.08); tail.scale.set(1.6 * k, k, 0.5 * k);
	p.visible = true; return p;
}

/** штанга «битой»: обе руки вместе, ось d (от рук к ближним блинам), блины на расстоянии beyond за руками */
export function batGrip(st: Stage, c: Char, d: THREE.Vector3, beyond = 0.25) {
	const L = c.handPos('L'), R = c.handPos('R'); const mid = L.add(R).multiplyScalar(0.5); const b = props(st).barbell;
	b.position.copy(mid).addScaledVector(d, beyond - 0.89); b.quaternion.setFromUnitVectors(V(1, 0, 0), d.clone().normalize()); b.scale.setScalar(1); b.visible = true;
	b.children.forEach((o) => (o.visible = true)); return b;
}
/** гриф, обвитый вокруг шеи: от ближних блинов через руки к шее и подковой вокруг; k 0..1 — насколько обвит */
export function wrapBar(st: Stage, from: THREE.Vector3, neck: THREE.Vector3, k: number) {
	const w = props(st).wrap; const d = neck.clone().sub(from); d.y = 0; d.normalize(); const sd = V(-d.z, 0, d.x); const R = 0.13;
	const pts: THREE.Vector3[] = [from.clone(), from.clone().lerp(neck, 0.5), neck.clone().addScaledVector(d, -R * 1.4)];
	const n = 8;
	for (let i = 0; i <= n; i++) {
		const a = (i / n) * PI * 1.45 * k;
		const straight = neck.clone().addScaledVector(d, -R + (i / n) * 0.9);   // без обвивки — гриф дальше прямо
		const wrapped = neck.clone().addScaledVector(d, -Math.cos(a) * R).addScaledVector(sd, Math.sin(a) * R).add(V(0, -0.02 * i / n, 0));
		pts.push(straight.lerp(wrapped, k));
	}
	w.geometry.dispose(); w.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.026, 8); w.castShadow = true; w.visible = true; return w;
}

// ---------------------------------------------------------------- IK рук: кисть точно на грифе
const bw = (c: Char, n: string) => { const v = V(); c.bones[n].getWorldPosition(v); return v; };
/** двухзвенный IK: запястье в target, локоть в сторону pole */
export function ikArm(c: Char, side: 'L' | 'R', target: THREE.Vector3, pole: THREE.Vector3) {
	c.root.updateMatrixWorld(true);
	const s = side === 'L' ? '_l' : '_r';
	const S = bw(c, 'upperarm' + s), E0 = bw(c, 'lowerarm' + s), H0 = bw(c, 'hand' + s);
	const a = S.distanceTo(E0), b = E0.distanceTo(H0);
	const to = target.clone().sub(S); const dist = Math.min(Math.max(to.length(), Math.abs(a - b) + 1e-3), a + b - 1e-3); const n = to.normalize();
	const ca = (a * a + dist * dist - b * b) / (2 * a * dist); const sa = Math.sqrt(Math.max(0, 1 - ca * ca));
	const pp = pole.clone().addScaledVector(n, -pole.dot(n)).normalize();
	const E = S.clone().addScaledVector(n, a * ca).addScaledVector(pp, a * sa);
	const W = S.clone().addScaledVector(n, dist);
	c.arm(side, E.clone().sub(S), W.clone().sub(E));
	c.hand(side, 'bar');
}
/** точка груди (между плечами, чуть ниже) и базис персонажа */
export function chestFrame(c: Char) {
	c.root.updateMatrixWorld(true);
	const l = bw(c, 'upperarm_l'), r = bw(c, 'upperarm_r'); const C = l.clone().add(r).multiplyScalar(0.5).add(V(0, -0.12, 0));
	const yaw = c.root.rotation.y; const f = V(Math.sin(yaw), 0, Math.cos(yaw)); const left = V(Math.cos(yaw), 0, -Math.sin(yaw));
	return {C, f, left, up: V(0, 1, 0), k: c.root.scale.y};
}
/** штанга по оси d с центром center; хваты в точках gL, gR: руки тянутся IK, кисть обхватывает гриф */
export function holdBar(st: Stage, c: Char, center: THREE.Vector3, d: THREE.Vector3, gL: THREE.Vector3, gR: THREE.Vector3) {
	const {left, k} = chestFrame(c);
	const wristOff = (g: THREE.Vector3, sideSign: number) => { const {C} = chestFrame(c); const back = C.clone().sub(g).normalize(); return g.clone().addScaledVector(back, 0.06 * k).add(V(0, 0.01, 0)).addScaledVector(left, sideSign * 0.0); };
	ikArm(c, 'L', wristOff(gL, 1), V(0, -1, 0).addScaledVector(left, 0.7));
	ikArm(c, 'R', wristOff(gR, -1), V(0, -1, 0).addScaledVector(left, -0.7));
	const b = props(st).barbell; b.position.copy(center); b.quaternion.setFromUnitVectors(V(1, 0, 0), d.clone().normalize()); b.scale.setScalar(1); b.visible = true;
	b.children.forEach((o) => (o.visible = true)); return b;
}
