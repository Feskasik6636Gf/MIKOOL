// Процедурный реквизит фильма: мотоцикл, жёлтый домовоз, дом, хот-дог, слаш. Всё — toon + тушь (слой 0), размеры в метрах.
import * as THREE from 'three';
import {toon} from '../engine/core';
import {canvas, tex, rng, shade} from '../engine/sets/paint';
import {inkLine, dryBrush, stain, drips, chips} from '../engine/sets/painted';
import {signTex, decalPlane} from '../kit/location';

const M = (c: string, o: any = {}) => toon(c, {rim: 0.3, ...o});
function mesh(g: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, p: number[], r: number[] = [0, 0, 0], s?: number[]) {
	const m = new THREE.Mesh(geo, mat); m.position.set(p[0], p[1], p[2]); m.rotation.set(r[0], r[1], r[2]); if (s) m.scale.set(s[0], s[1], s[2]);
	m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}

// ---------------- мотоцикл (полицейский), смотрит в +Z ----------------
export type Moto = {g: THREE.Group; wheels: THREE.Object3D[]; lights: THREE.Mesh[]; seat: THREE.Vector3; bars: THREE.Vector3; num: THREE.Mesh; update: (T: number, speed: number) => void};
export function makeMoto(label: string, body = '#f4f2ee', accent = '#2a4a9a'): Moto {
	const g = new THREE.Group(); const wheels: THREE.Object3D[] = [];
	const tyre = M('#1e1c24'), rimM = M('#c8ccd6', {spec: 0.4}), bodyM = M(body), accM = M(accent), dark = M('#2a2830'), chrome = M('#d8dce6', {spec: 0.6});
	for (const z of [-0.72, 0.72]) {
		const w = new THREE.Group(); w.position.set(0, 0.34, z); g.add(w);
		mesh(w, new THREE.TorusGeometry(0.27, 0.075, 12, 28), tyre, [0, 0, 0], [0, Math.PI / 2, 0]);
		mesh(w, new THREE.CylinderGeometry(0.2, 0.2, 0.06, 20), rimM, [0, 0, 0], [0, 0, Math.PI / 2]);
		for (let k = 0; k < 5; k++) mesh(w, new THREE.BoxGeometry(0.03, 0.38, 0.03), dark, [0, 0, 0], [(k / 5) * Math.PI, 0, 0]);
		wheels.push(w);
	}
	// рама, бак, сиденье, обтекатель
	mesh(g, new THREE.BoxGeometry(0.16, 0.12, 1.05), dark, [0, 0.42, 0], [0.15, 0, 0]);
	mesh(g, new THREE.SphereGeometry(1, 20, 12), bodyM, [0, 0.78, 0.22], [0, 0, 0], [0.2, 0.15, 0.36]);
	mesh(g, new THREE.BoxGeometry(0.28, 0.1, 0.62), M('#2a2830'), [0, 0.78, -0.3], [-0.06, 0, 0]);
	mesh(g, new THREE.BoxGeometry(0.34, 0.34, 0.5), bodyM, [0, 0.56, -0.05]);
	mesh(g, new THREE.BoxGeometry(0.36, 0.08, 0.52), accM, [0, 0.62, -0.05]);
	const fair = mesh(g, new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), bodyM, [0, 0.82, 0.6], [0.9, 0, 0], [0.3, 0.3, 0.22]);
	void fair;
	mesh(g, new THREE.BoxGeometry(0.34, 0.24, 0.02), M('#9ad0f0', {transparent: true, opacity: 0.55}), [0, 1.08, 0.68], [-0.5, 0, 0]);
	// вилка, руль
	for (const s of [-1, 1]) mesh(g, new THREE.CylinderGeometry(0.03, 0.03, 0.7, 8), chrome, [s * 0.09, 0.62, 0.66], [-0.35, 0, 0]);
	mesh(g, new THREE.CylinderGeometry(0.025, 0.025, 0.72, 8), chrome, [0, 0.98, 0.5], [0, 0, Math.PI / 2]);
	for (const s of [-1, 1]) mesh(g, new THREE.CylinderGeometry(0.035, 0.035, 0.12, 8), dark, [s * 0.36, 0.98, 0.5], [0, 0, Math.PI / 2]);
	// крылья, выхлоп, кофры
	mesh(g, new THREE.TorusGeometry(0.32, 0.05, 6, 16, Math.PI * 0.7), bodyM, [0, 0.36, 0.72], [0, Math.PI / 2, 0.2]);
	mesh(g, new THREE.TorusGeometry(0.32, 0.05, 6, 16, Math.PI * 0.6), bodyM, [0, 0.36, -0.72], [0, Math.PI / 2, 1.6]);
	mesh(g, new THREE.CylinderGeometry(0.05, 0.06, 0.7, 10), chrome, [0.2, 0.36, -0.45], [Math.PI / 2 - 0.1, 0, 0]);
	for (const s of [-1, 1]) mesh(g, new THREE.BoxGeometry(0.18, 0.32, 0.42), bodyM, [s * 0.27, 0.62, -0.62]);
	// фара, мигалки
	const lights: THREE.Mesh[] = [];
	const head = mesh(g, new THREE.SphereGeometry(0.09, 12, 8), toon('#fff6d0', {emissive: new THREE.Color('#fff2c0'), emissiveIntensity: 1}), [0, 0.86, 0.86]);
	lights.push(head);
	for (const [s, c] of [[-1, '#ff3a3a'], [1, '#3a7aff']] as [number, string][]) lights.push(mesh(g, new THREE.SphereGeometry(0.05, 10, 8), toon(c, {emissive: new THREE.Color(c), emissiveIntensity: 1}), [s * 0.16, 1.16, 0.6]));
	// номер на борту (кружок с цифрой) — обе стороны
	let num: THREE.Mesh = null as any;
	for (const s of [-1, 1]) { const d = decalPlane(signTex(label, 0.3, 0.3, {bg: '#f4f2ee', fg: '#1e2a5a', seed: 3}), 0.26, 0.26); d.position.set(s * 0.181, 0.58, -0.05); d.rotation.y = s * Math.PI / 2; g.add(d); num = d; }
	const pol = (s: number) => { const d = decalPlane(signTex('POLICE', 0.5, 0.12, {bg: '#2a4a9a', fg: '#ffffff', seed: 5}), 0.44, 0.1); d.position.set(s * 0.181, 0.47, 0.02); d.rotation.y = s * Math.PI / 2; g.add(d); };
	pol(-1); pol(1);
	const update = (T: number, speed: number) => { for (const w of wheels) w.rotation.x = (T * speed) / 0.34; const on = Math.floor(T * 6) % 2; (lights[1].material as any).emissiveIntensity = on ? 1.4 : 0.2; (lights[2].material as any).emissiveIntensity = on ? 0.2 : 1.4; };
	return {g, wheels, lights, seat: new THREE.Vector3(0, 0.86, -0.3), bars: new THREE.Vector3(0, 0.98, 0.5), num, update};
}

// ---------------- хот-дог и синий слаш (в руки) ----------------
export function makeHotdog() {
	const g = new THREE.Group();
	mesh(g, new THREE.CapsuleGeometry(0.035, 0.13, 6, 12), M('#e8b070'), [0, 0, 0], [0, 0, Math.PI / 2], [1, 1, 0.75]);
	mesh(g, new THREE.CapsuleGeometry(0.022, 0.16, 6, 10), M('#c8503a'), [0, 0.022, 0], [0, 0, Math.PI / 2]);
	mesh(g, new THREE.TorusGeometry(0.03, 0.006, 4, 16, Math.PI * 3), M('#f2c82a'), [0, 0.045, 0], [Math.PI / 2, 0, 0], [2.6, 0.5, 1]);
	return g;
}
export function makeSlushie() {
	const g = new THREE.Group();
	const cupT = (() => { const [c, x] = canvas(256, 256); const r = rng(4); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#e8483a'; x.fillRect(0, 60, 256, 40); x.fillStyle = '#2a6ad8'; x.fillRect(0, 100, 256, 40); x.font = '900 46px Montserrat'; x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.fillText('FREEZE', 128, 136); inkLine(x, [[0, 60], [256, 60]], 2, r); return tex(c, {repeat: false}); })();
	const cm = M('#ffffff', {map: cupT}); cm.userData.celPaint = 0;
	mesh(g, new THREE.CylinderGeometry(0.05, 0.038, 0.16, 20), cm, [0, 0.08, 0]);
	mesh(g, new THREE.SphereGeometry(0.052, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M('#3a7aff', {emissive: new THREE.Color('#1a3aaa'), emissiveIntensity: 0.35}), [0, 0.16, 0]);
	mesh(g, new THREE.SphereGeometry(0.054, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M('#e8f4ff', {transparent: true, opacity: 0.45}), [0, 0.162, 0]);
	mesh(g, new THREE.CylinderGeometry(0.006, 0.006, 0.18, 8), M('#e8483a'), [0.012, 0.24, 0], [0, 0, -0.15]);
	return g;
}

// ---------------- дом (пригородный, 2 этажа, двускатная крыша), фасад в +Z ----------------
export type House = {g: THREE.Group; w: number; d: number; h: number; win: Record<string, THREE.Vector3>};
function siding(seed: number, base: string, trim: string) {
	const S = 1024; const [c, x] = canvas(S, S); const r = rng(seed);
	x.fillStyle = base; x.fillRect(0, 0, S, S);
	for (let y = 0; y < S; y += 32) { x.fillStyle = shade(base, -0.1); x.fillRect(0, y + 26, S, 6); inkLine(x, [[0, y + 31], [S, y + 31]], 1.6, r, {col: 'rgba(42,31,46,0.35)', wob: 1}); }
	dryBrush(x, 0, 0, S, S, [shade(base, -0.08), shade(base, 0.08)], 900, r, {len: 80, th: 6, alpha: 0.12});
	for (let i = 0; i < 5; i++) stain(x, r() * S, S * (0.5 + r() * 0.5), 40 + r() * 80, '#5a4a3e', 0.1, r);
	drips(x, 0, S, 4, 90, 'rgba(90,70,60,0.22)', 14, r, 3);
	void trim; return tex(c);
}
function windowTex(seed: number, frame: string, curtain: string, lit = false) {
	const W = 256, H = 320; const [c, x] = canvas(W, H); const r = rng(seed);
	x.fillStyle = frame; x.fillRect(0, 0, W, H);
	const gx = 22, gy = 22; const g = x.createLinearGradient(0, gy, 0, H - gy); g.addColorStop(0, lit ? '#ffe2a8' : '#9ec4dc'); g.addColorStop(1, lit ? '#f0b070' : '#4a6a8a');
	x.fillStyle = g; x.fillRect(gx, gy, W - 2 * gx, H - 2 * gy);
	x.fillStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.moveTo(gx + 20, gy); x.lineTo(gx + 70, gy); x.lineTo(gx, gy + 110); x.lineTo(gx, gy + 40); x.fill();
	x.fillStyle = curtain; x.fillRect(gx, gy, 46, H - 2 * gy); x.fillRect(W - gx - 46, gy, 46, H - 2 * gy);
	for (let k = 0; k < 4; k++) { inkLine(x, [[gx + 10 + k * 10, gy], [gx + 12 + k * 10, H - gy]], 1.5, r, {col: 'rgba(42,31,46,0.3)'}); inkLine(x, [[W - gx - 10 - k * 10, gy], [W - gx - 12 - k * 10, H - gy]], 1.5, r, {col: 'rgba(42,31,46,0.3)'}); }
	x.fillStyle = frame; x.fillRect(W / 2 - 6, gy, 12, H - 2 * gy); x.fillRect(gx, H / 2 - 6, W - 2 * gx, 12);
	inkLine(x, [[gx, gy], [W - gx, gy], [W - gx, H - gy], [gx, H - gy], [gx, gy]], 4, r);
	inkLine(x, [[2, 2], [W - 2, 2], [W - 2, H - 2], [2, H - 2], [2, 2]], 5, r);
	chips(x, [0, 0], [W, H], 8, 5, r);
	return tex(c, {repeat: false});
}
function doorTex(seed: number, col: string) {
	const W = 256, H = 512; const [c, x] = canvas(W, H); const r = rng(seed);
	x.fillStyle = col; x.fillRect(0, 0, W, H);
	for (const [y0, y1] of [[40, 220], [260, 470]]) { x.fillStyle = shade(col, -0.08); x.fillRect(36, y0, W - 72, y1 - y0); inkLine(x, [[36, y0], [W - 36, y0], [W - 36, y1], [36, y1], [36, y0]], 3, r); }
	x.fillStyle = '#e8c860'; x.beginPath(); x.arc(W - 46, 270, 12, 0, 7); x.fill();
	inkLine(x, [[3, 3], [W - 3, 3], [W - 3, H - 3], [3, H - 3], [3, 3]], 5, r);
	return tex(c, {repeat: false});
}
const roofTex = (() => { let t: THREE.Texture | null = null; return () => { if (t) return t; const S = 512; const [c, x] = canvas(S, S); const r = rng(8); x.fillStyle = '#ffffff'; x.fillRect(0, 0, S, S);
	for (let y = 0; y < S; y += 32) for (let xx = (y / 32) % 2 ? -24 : 0; xx < S; xx += 48) { x.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.12})`; x.fillRect(xx + 2, y + 2, 44, 28); inkLine(x, [[xx, y + 30], [xx + 48, y + 30]], 1.4, r, {col: 'rgba(42,31,46,0.4)'}); }
	t = tex(c); return t; }; })();

/** дом w×d, 2 этажа. open: {'front:kitchen': true} — проёмы (окна без стекла, видно интерьер); missingWall: убрать стену стороны */
export function makeHouse(seed: number, o: {base?: string; trim?: string; roof?: string; door?: string; curtain?: string; floors?: number; w?: number; d?: number; missing?: 'front' | 'left' | null; lit?: boolean; holes?: string[]; picture?: boolean} = {}): House {
	const g = new THREE.Group(); const r = rng(seed);
	const w = o.w ?? 8.4, d = o.d ?? 7.2, fl = o.floors ?? 2, FH = 2.8, h = fl * FH + 0.3;
	const base = o.base ?? '#e8d8b8', trim = o.trim ?? '#f8f4ea';
	const wallM = M('#ffffff', {map: siding(seed, base, trim)}); (wallM.map as THREE.Texture).repeat.set(w / 4, h / 4);
	const trimM = M(trim), roofM = M(o.roof ?? '#8a4a4a', {map: roofTex()}), found = M('#9a948a');
	mesh(g, new THREE.BoxGeometry(w + 0.3, 0.5, d + 0.3), found, [0, 0.25, 0]);
	// стены: 4 плоских бокса (без передней, если missing)
	const walls: [string, number[], number[]][] = [['back', [0, 0.5 + h / 2, -d / 2 + 0.1], [w, h, 0.2]], ['left', [-w / 2 + 0.1, 0.5 + h / 2, 0], [0.2, h, d]], ['right', [w / 2 - 0.1, 0.5 + h / 2, 0], [0.2, h, d]], ['front', [0, 0.5 + h / 2, d / 2 - 0.1], [w, h, 0.2]]];
	const holes = o.holes ?? [];
	for (const [k, p, s] of walls) {
		if (k === o.missing) continue;
		if (k === 'front' && o.picture) {
			// r8: real front wall with a wide ground-floor picture window (the dollhouse cut-away read as "no walls"),
			// upper-floor holes as usual; built from horizontal bands with gaps
			const z = d / 2 - 0.1; const PX0 = -w / 2 + 0.6, PX1 = w * 0.22 - 0.7, PY0 = 0.5 + 0.8, PY1 = 0.5 + 2.3;
			const band = (y0: number, y1: number, gaps: [number, number][]) => { let x0 = -w / 2; for (const [a, b] of [...gaps, [w / 2, w / 2] as [number, number]]) { if (a > x0 + 1e-3) mesh(g, new THREE.BoxGeometry(a - x0, y1 - y0, 0.2), wallM, [(x0 + a) / 2, (y0 + y1) / 2, z]); x0 = b; } };
			const up = holes.filter((hk) => hk[1] === '1').map((hk) => (hk.endsWith('L') ? -1 : 1) * w * 0.28).sort((a, b) => a - b).map((x) => [x - 0.65, x + 0.65] as [number, number]);
			const uy = 0.5 + FH + 1.5;
			band(0.5, PY0, []); band(PY0, PY1, [[PX0, PX1]]); band(PY1, up.length ? uy - 0.8 : 0.5 + h, []);
			if (up.length) { band(uy - 0.8, uy + 0.8, up); band(uy + 0.8, 0.5 + h, []); }
			// frame, mullions, sill
			for (const y of [PY0, PY1]) mesh(g, new THREE.BoxGeometry(PX1 - PX0 + 0.16, 0.1, 0.26), trimM, [(PX0 + PX1) / 2, y, z + 0.02]);
			for (let i = 0; i <= 3; i++) mesh(g, new THREE.BoxGeometry(i % 3 ? 0.06 : 0.1, PY1 - PY0, i % 3 ? 0.08 : 0.26), trimM, [PX0 + (PX1 - PX0) * i / 3, (PY0 + PY1) / 2, z + 0.02]);
			mesh(g, new THREE.BoxGeometry(PX1 - PX0 + 0.3, 0.08, 0.4), trimM, [(PX0 + PX1) / 2, PY0 - 0.06, z + 0.12]);
			continue;
		}
		if (k === 'front' && holes.length) {
			// фасад с проёмами: режем на вертикальные полосы между окнами
			const hw = 1.3, hh = 1.6; const xs = [-w / 2, w / 2]; const hs = holes.map((hk) => ({x: (hk.endsWith('L') ? -1 : 1) * w * 0.28, y: 0.5 + +hk[1] * FH + 1.5}));
			const cuts = [...new Set(hs.map((q) => q.x))].sort((a, b) => a - b);
			let x0 = xs[0];
			for (const cx of cuts) {
				if (cx - hw / 2 > x0) mesh(g, new THREE.BoxGeometry(cx - hw / 2 - x0, h, 0.2), wallM, [(x0 + cx - hw / 2) / 2, 0.5 + h / 2, d / 2 - 0.1]);
				// колонка над/под проёмами в этой полосе
				const ys = hs.filter((q) => q.x === cx).map((q) => q.y).sort((a, b) => a - b); let y0 = 0.5;
				for (const cy of ys) { mesh(g, new THREE.BoxGeometry(hw, cy - hh / 2 - y0, 0.2), wallM, [cx, (y0 + cy - hh / 2) / 2, d / 2 - 0.1]); y0 = cy + hh / 2; }
				mesh(g, new THREE.BoxGeometry(hw, 0.5 + h - y0, 0.2), wallM, [cx, (y0 + 0.5 + h) / 2, d / 2 - 0.1]);
				x0 = cx + hw / 2;
			}
			mesh(g, new THREE.BoxGeometry(xs[1] - x0, h, 0.2), wallM, [(x0 + xs[1]) / 2, 0.5 + h / 2, d / 2 - 0.1]);
			continue;
		}
		mesh(g, new THREE.BoxGeometry(s[0], s[1], s[2]), wallM, p);
	}
	// интерьер за проёмами: обои внутри, пол
	if (holes.length) { const inM = M('#e8d4b0'); mesh(g, new THREE.BoxGeometry(w - 0.5, h - 0.2, 0.1), inM, [0, 0.5 + h / 2, -d / 2 + 0.25]); mesh(g, new THREE.BoxGeometry(w - 0.5, 0.1, d - 0.5), M('#b88a5a'), [0, 0.56, 0]); }
	// межэтажные перекрытия (видны, если стена снята)
	for (let f = 1; f < fl; f++) mesh(g, new THREE.BoxGeometry(w - 0.3, 0.2, d - 0.3), M('#c8b8a0'), [0, 0.5 + f * FH, 0]);
	// уголки и карниз
	for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(g, new THREE.BoxGeometry(0.22, h, 0.22), trimM, [sx * (w / 2 - 0.05), 0.5 + h / 2, sz * (d / 2 - 0.05)]);
	mesh(g, new THREE.BoxGeometry(w + 0.5, 0.25, d + 0.5), trimM, [0, 0.5 + h, 0]);
	// двускатная крыша вдоль X
	const rh = 2.4; const shape = new THREE.Shape(); shape.moveTo(-d / 2 - 0.5, 0); shape.lineTo(0, rh); shape.lineTo(d / 2 + 0.5, 0); shape.lineTo(-d / 2 - 0.5, 0);
	const rg = new THREE.ExtrudeGeometry(shape, {depth: w + 0.6, bevelEnabled: false}); rg.translate(0, 0, -(w + 0.6) / 2); rg.rotateY(Math.PI / 2);
	mesh(g, rg, roofM, [0, 0.62 + h, 0]);
	mesh(g, new THREE.BoxGeometry(0.7, 1.8, 0.7), M('#a8584a'), [w * 0.28, h + 1.6, -d * 0.15]);
	// окна (декали) и дверь на фасаде +Z
	const win: Record<string, THREE.Vector3> = {};
	const fz = d / 2 + 0.01;
	const cur = o.curtain ?? '#d86a5a';
	for (let f = 0; f < fl; f++) for (const k of [-1, 1]) {
		if (f === 0 && k === 1) continue;
		if (f === 0 && o.picture) { win[`f0${k < 0 ? 'L' : 'R'}`] = new THREE.Vector3(k * w * 0.28, 0.5 + 1.5, fz); continue; }
		if (holes.includes(`f${f}${k < 0 ? 'L' : 'R'}`)) { win[`f${f}${k < 0 ? 'L' : 'R'}`] = new THREE.Vector3(k * w * 0.28, 0.5 + f * FH + 1.5, fz); mesh(g, new THREE.BoxGeometry(1.5, 0.08, 0.4), trimM, [k * w * 0.28, 0.5 + f * FH + 0.7, fz - 0.05]); continue; }
		const wm = decalPlane(windowTex(seed * 10 + f * 3 + k, trim, cur, o.lit), 1.3, 1.6); wm.position.set(k * w * 0.28, 0.5 + f * FH + 1.5, fz); g.add(wm);
		win[`f${f}${k < 0 ? 'L' : 'R'}`] = new THREE.Vector3(k * w * 0.28, 0.5 + f * FH + 1.5, fz);
		// подоконник и ставни
		mesh(g, new THREE.BoxGeometry(1.5, 0.08, 0.18), trimM, [k * w * 0.28, 0.5 + f * FH + 0.66, fz + 0.06]);
		for (const s of [-1, 1]) mesh(g, new THREE.BoxGeometry(0.42, 1.6, 0.06), M(shade(o.door ?? '#3a6a5a', 0.05)), [k * w * 0.28 + s * 0.88, 0.5 + f * FH + 1.5, fz + 0.03]);
	}
	if (o.missing !== 'front') {
		const dm = decalPlane(doorTex(seed, o.door ?? '#3a6a5a'), 1.0, 2.1); dm.position.set(w * 0.22, 0.5 + 1.05, fz); g.add(dm);
		mesh(g, new THREE.BoxGeometry(2.2, 0.18, 1.4), trimM, [w * 0.22, 0.5, fz + 0.7]);
		mesh(g, new THREE.BoxGeometry(2.4, 0.12, 1.5), trimM, [w * 0.22, 0.5 + 2.5, fz + 0.75]);
		for (const s of [-1, 1]) mesh(g, new THREE.CylinderGeometry(0.06, 0.06, 2.4, 8), trimM, [w * 0.22 + s * 1.05, 0.5 + 1.2, fz + 1.35]);
		// почтовый ящик с номером, водосток
		mesh(g, new THREE.BoxGeometry(0.1, 2.0, 0.1), M('#c8ccd6'), [-w / 2 + 0.05, 0.5 + h / 2, fz]);
	}
	void r;
	return {g, w, d, h: h + 0.5, win};
}

// ---------------- жёлтый домовоз: кабина + низкая платформа, смотрит в +Z ----------------
export type Truck = {g: THREE.Group; wheels: THREE.Object3D[]; deck: number; deckLen: number; cab: THREE.Vector3; wheel: THREE.Vector3; update: (T: number, speed: number) => void};
export function makeTruck(seed: number, label = 'MERIDIAN MOVERS'): Truck {
	const g = new THREE.Group(); const wheels: THREE.Object3D[] = [];
	const Y = M('#f2c12e'), Yd = M('#d8a020'), dark = M('#2a2830'), tyre = M('#1e1c24'), chrome = M('#d8dce6', {spec: 0.5}), glass = M('#2a3a4a');
	const DL = 12, cabZ = DL / 2 + 1.6;
	// платформа
	mesh(g, new THREE.BoxGeometry(3.0, 0.3, DL), Yd, [0, 0.95, 0]);
	mesh(g, new THREE.BoxGeometry(3.1, 0.12, DL + 0.1), dark, [0, 0.76, 0]);
	for (const s of [-1, 1]) for (let i = 0; i < 6; i++) mesh(g, new THREE.BoxGeometry(0.08, 0.36, 0.08), Y, [s * 1.5, 1.2, -DL / 2 + 0.8 + i * 2.1]);
	// стальные балки под домом
	for (const s of [-1, 1]) mesh(g, new THREE.BoxGeometry(0.3, 0.3, DL - 0.6), M('#5a5a66'), [s * 0.9, 1.25, 0]);
	// кабина
	// кабина полая: водитель (слева по ходу = +X) виден в открытом окне
	mesh(g, new THREE.BoxGeometry(2.6, 0.12, 2.4), Y, [0, 0.95, cabZ]);
	mesh(g, new THREE.BoxGeometry(2.7, 0.14, 2.5), Y, [0, 2.55, cabZ]);
	mesh(g, new THREE.BoxGeometry(2.6, 1.6, 0.12), Y, [0, 1.75, cabZ - 1.15]);
	mesh(g, new THREE.BoxGeometry(0.12, 1.6, 2.4), Y, [-1.25, 1.75, cabZ]);
	mesh(g, new THREE.BoxGeometry(0.12, 0.8, 2.4), Y, [1.25, 1.35, cabZ]);
	mesh(g, new THREE.BoxGeometry(2.6, 0.75, 0.12), Y, [0, 1.32, cabZ + 1.15]);
	for (const z of [cabZ - 1.1, cabZ + 1.1]) mesh(g, new THREE.BoxGeometry(0.14, 0.85, 0.14), Y, [1.25, 2.15, z]);
	// рамы проёмов: опущенное боковое стекло (кромка в двери), рамка лобового, зеркало — чтобы кабина читалась как закрытая с открытым окном
	mesh(g, new THREE.BoxGeometry(0.06, 0.05, 2.2), dark, [1.27, 1.77, cabZ]);
	mesh(g, new THREE.BoxGeometry(0.1, 0.1, 2.3), Yd, [1.25, 2.5, cabZ]);
	for (const x of [-1.2, 1.2]) mesh(g, new THREE.BoxGeometry(0.14, 0.9, 0.14), Y, [x, 2.15, cabZ + 1.15]);
	mesh(g, new THREE.BoxGeometry(2.3, 0.82, 0.03), glass, [0, 2.12, cabZ + 1.12]);
	mesh(g, new THREE.BoxGeometry(0.08, 0.35, 0.22), dark, [1.45, 2.0, cabZ + 1.05]); mesh(g, new THREE.BoxGeometry(0.25, 0.04, 0.04), chrome, [1.35, 2.0, cabZ + 1.05]);
	mesh(g, new THREE.BoxGeometry(0.06, 0.6, 1.4), glass, [-1.32, 2.05, cabZ]);
	mesh(g, new THREE.BoxGeometry(2.6, 1.3, 1.6), Y, [0, 1.2, cabZ + 1.8]);
	mesh(g, new THREE.BoxGeometry(2.5, 0.9, 0.06), glass, [0, 2.15, cabZ + 1.21], [-0.25, 0, 0]);
	mesh(g, new THREE.BoxGeometry(0.06, 0.75, 1.2), glass, [-1.31, 2.15, cabZ + 0.2]);
	// сиденье, руль, приборная панель
	mesh(g, new THREE.BoxGeometry(0.8, 0.4, 0.7), M('#5a3a30'), [0.55, 1.2, cabZ - 0.55]);
	mesh(g, new THREE.BoxGeometry(0.8, 0.9, 0.18), M('#5a3a30'), [0.55, 1.75, cabZ - 0.95], [-0.12, 0, 0]);
	mesh(g, new THREE.BoxGeometry(2.4, 0.35, 0.5), dark, [0, 1.75, cabZ + 0.9]);
	mesh(g, new THREE.TorusGeometry(0.22, 0.03, 6, 20), dark, [0.55, 1.95, cabZ + 0.5], [-0.9, 0, 0]);
	mesh(g, new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), dark, [0.55, 1.82, cabZ + 0.68], [-0.9 + Math.PI / 2, 0, 0]);
	mesh(g, new THREE.BoxGeometry(2.2, 0.8, 0.1), chrome, [0, 1.05, cabZ + 2.62]);
	for (let k = 0; k < 6; k++) mesh(g, new THREE.BoxGeometry(2.1, 0.05, 0.12), dark, [0, 0.75 + k * 0.12, cabZ + 2.64]);
	for (const s of [-1, 1]) mesh(g, new THREE.CylinderGeometry(0.16, 0.16, 0.08, 14), toon('#fff6d0', {emissive: new THREE.Color('#fff0c0'), emissiveIntensity: 0.6}), [s * 0.95, 1.2, cabZ + 2.64], [Math.PI / 2, 0, 0]);
	mesh(g, new THREE.BoxGeometry(2.8, 0.25, 0.3), dark, [0, 0.55, cabZ + 2.66]);
	for (const s of [-1, 1]) { mesh(g, new THREE.CylinderGeometry(0.1, 0.1, 1.6, 10), chrome, [s * 1.1, 2.6, cabZ - 1.1]); mesh(g, new THREE.BoxGeometry(0.1, 0.4, 0.25), dark, [s * 1.45, 2.3, cabZ + 1.1]); }
	// мигалки на крыше
	mesh(g, new THREE.BoxGeometry(1.4, 0.16, 0.3), toon('#ff9a2a', {emissive: new THREE.Color('#ff8a1a'), emissiveIntensity: 0.6}), [0, 2.63, cabZ + 0.4]);
	// надпись на двери
	for (const s of [-1, 1]) { const d = decalPlane(signTex(label, 2.2, 0.5, {bg: '#f2c12e', fg: '#2a2230', seed: seed + s}), 2.0, 0.45); d.position.set(s * 1.31, 1.35, cabZ - 0.1); d.rotation.y = s * Math.PI / 2; g.add(d); }
	// колёса
	const wz = [cabZ + 1.7, cabZ - 0.6, -DL / 2 + 1.2, -DL / 2 + 2.4, DL / 2 - 2.0];
	for (const z of wz) for (const s of [-1, 1]) {
		const w = new THREE.Group(); w.position.set(s * 1.25, 0.5, z); g.add(w);
		mesh(w, new THREE.CylinderGeometry(0.5, 0.5, 0.4, 20), tyre, [0, 0, 0], [0, 0, Math.PI / 2]);
		mesh(w, new THREE.CylinderGeometry(0.28, 0.28, 0.42, 12), chrome, [0, 0, 0], [0, 0, Math.PI / 2]);
		for (let k = 0; k < 3; k++) mesh(w, new THREE.BoxGeometry(0.44, 0.08, 0.6), M('#3a3840'), [0, 0, 0], [k * Math.PI / 3, 0, 0]);
		wheels.push(w);
	}
	const update = (T: number, speed: number) => { for (const w of wheels) w.rotation.x = (T * speed) / 0.5; };
	return {g, wheels, deck: 1.4, deckLen: DL, cab: new THREE.Vector3(0.55, 1.4, cabZ - 0.5), wheel: new THREE.Vector3(0.55, 1.95, cabZ + 0.5), update};
}

// ---------------- такса (Kevin и щенок): смотрит в +Z, ноги-группы качаются от фазы ----------------
export type Dog = {g: THREE.Group; legs: THREE.Group[]; head: THREE.Group; tail: THREE.Group; update: (ph: number, o?: {sit?: number; wag?: number; look?: number; carried?: number}) => void};
export function makeDog(o: {col?: string; dark?: string; muzzle?: string; s?: number; pup?: boolean} = {}): Dog {
	const g = new THREE.Group(); const s = o.s ?? 1; g.scale.setScalar(s);
	const col = o.col ?? '#9a5a2e', dk = o.dark ?? '#5a3018', mz = o.muzzle ?? col;
	const B = M(col), D = M(dk), Z = M(mz), eyeM = M('#141018'), white = M('#ffffff', {rim: 0});
	const pup = !!o.pup; const len = pup ? 0.22 : 0.42;
	const body = new THREE.Group(); body.position.y = pup ? 0.13 : 0.17; g.add(body);
	mesh(body, new THREE.CapsuleGeometry(pup ? 0.075 : 0.085, len, 6, 14), B, [0, 0, 0], [Math.PI / 2, 0, 0], [1, 1, 1]);
	mesh(body, new THREE.SphereGeometry(pup ? 0.07 : 0.08, 12, 8), M(shade(col, 0.18)), [0, -0.035, 0.05], [0, 0, 0], [0.9, 0.6, 2.2]);
	const head = new THREE.Group(); head.position.set(0, 0.07, len / 2 + 0.07); body.add(head);
	mesh(head, new THREE.SphereGeometry(pup ? 0.085 : 0.075, 14, 10), B, [0, 0.02, 0]);
	mesh(head, new THREE.CapsuleGeometry(pup ? 0.035 : 0.04, pup ? 0.04 : 0.09, 6, 10), Z, [0, -0.005, pup ? 0.07 : 0.1], [Math.PI / 2, 0, 0]);
	mesh(head, new THREE.SphereGeometry(0.022, 10, 8), M('#1a1418'), [0, 0.0, pup ? 0.12 : 0.17]);
	for (const sx of [-1, 1]) {
		mesh(head, new THREE.SphereGeometry(pup ? 0.019 : 0.014, 10, 8), white, [sx * 0.038, 0.045, pup ? 0.06 : 0.05]);
		mesh(head, new THREE.SphereGeometry(pup ? 0.012 : 0.009, 8, 6), eyeM, [sx * 0.04, 0.046, pup ? 0.075 : 0.062]);
		const ear = new THREE.Group(); ear.position.set(sx * 0.06, 0.05, -0.01); ear.rotation.z = sx * 0.25; head.add(ear);
		mesh(ear, new THREE.CapsuleGeometry(0.03, pup ? 0.07 : 0.08, 4, 8), D, [0, -0.05, 0], [0, 0, 0], [0.5, 1, 1]);
	}
	const legs: THREE.Group[] = [];
	for (const [lx, lz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
		const l = new THREE.Group(); l.position.set(lx * 0.05, -0.04, lz * (len / 2 - 0.02)); body.add(l);
		mesh(l, new THREE.CapsuleGeometry(0.022, pup ? 0.05 : 0.07, 4, 8), B, [0, -0.06, 0]);
		mesh(l, new THREE.SphereGeometry(0.026, 8, 6), D, [0, -0.115 + (pup ? 0.02 : 0), 0.012], [0, 0, 0], [1, 0.6, 1.4]);
		legs.push(l);
	}
	const tail = new THREE.Group(); tail.position.set(0, 0.03, -len / 2 - 0.06); body.add(tail);
	mesh(tail, new THREE.CapsuleGeometry(0.014, 0.1, 4, 6), B, [0, 0.04, -0.03], [-0.7, 0, 0]);
	const update: Dog['update'] = (ph, u = {}) => {
		const sit = u.sit ?? 0, wag = u.wag ?? 0, car = u.carried ?? 0;
		legs.forEach((l, i) => { const sw = Math.sin(ph * Math.PI * 2 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.6 * (1 - sit) * (1 - car); l.rotation.x = sw + (i >= 2 ? -1.1 * sit : 0) + car * (i < 2 ? -0.5 : 0.6); });
		body.rotation.x = -0.5 * sit; body.position.y = (pup ? 0.13 : 0.17) - 0.03 * sit + Math.abs(Math.sin(ph * Math.PI * 2)) * 0.012 * (1 - sit);
		tail.rotation.y = Math.sin(ph * 14) * 0.7 * wag; head.rotation.x = 0.35 * sit - (u.look ?? 0); head.rotation.y = 0;
	};
	update(0);
	return {g, legs, head, tail, update};
}

// ---------------- мелочи: туба, сырая курица, поднос, коробка хлопьев с Dash, пачка счетов, баскетбольное кольцо ----------------
export function makeTuba() {
	const g = new THREE.Group(); const br = M('#e8b840', {spec: 0.7});
	mesh(g, new THREE.TorusGeometry(0.22, 0.07, 10, 24), br, [0, 0.35, 0], [0, Math.PI / 2, 0]);
	mesh(g, new THREE.CylinderGeometry(0.28, 0.08, 0.5, 20, 1, true), M('#e8b840', {spec: 0.7, side: THREE.DoubleSide}), [0, 0.85, 0.05]);
	mesh(g, new THREE.CylinderGeometry(0.06, 0.06, 0.5, 10), br, [0, 0.45, 0.2]);
	for (let k = 0; k < 3; k++) mesh(g, new THREE.CylinderGeometry(0.02, 0.02, 0.12, 8), M('#d8dce6'), [0.08, 0.5 + k * 0.06, 0.25], [0, 0, Math.PI / 2]);
	return g;
}
export function makeChicken() {
	const g = new THREE.Group(); const sk = M('#f4cdb8', {rim: 0.4});
	mesh(g, new THREE.SphereGeometry(0.11, 14, 10), sk, [0, 0, 0], [0, 0, 0], [1, 0.8, 1.25]);
	for (const s of [-1, 1]) { mesh(g, new THREE.CapsuleGeometry(0.035, 0.08, 4, 8), sk, [s * 0.07, -0.03, -0.12], [1.9, 0, s * 0.4]); mesh(g, new THREE.SphereGeometry(0.02, 8, 6), M('#fff4e8'), [s * 0.09, -0.04, -0.2]); }
	return g;
}
export function makeTray() {
	const g = new THREE.Group(); mesh(g, new THREE.BoxGeometry(0.45, 0.03, 0.34), M('#e86a4a'), [0, 0, 0]);
	mesh(g, new THREE.SphereGeometry(0.06, 10, 8), M('#f2d06a'), [-0.1, 0.04, 0], [0, 0, 0], [1, 0.5, 1]);
	mesh(g, new THREE.BoxGeometry(0.1, 0.06, 0.1), M('#8ac05a'), [0.1, 0.045, 0.05]);
	mesh(g, new THREE.CylinderGeometry(0.03, 0.03, 0.1, 10), M('#ffffff'), [0.12, 0.065, -0.08]);
	return g;
}
export function cerealTex(seed = 3) {
	const W = 256, H = 360; const [c, x] = canvas(W, H); const r = rng(seed);
	const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f2c12e'); g.addColorStop(1, '#e8783a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
	x.font = '900 52px Montserrat'; x.fillStyle = '#1f4f8a'; x.textAlign = 'center'; x.fillText('DASH', W / 2, 56); x.font = '900 34px Montserrat'; x.fillText('FLAKES', W / 2, 92);
	// портрет: тёмная бритая голова, усы-подкова, повязка, улыбка, медаль
	x.fillStyle = '#8a5a3c'; x.beginPath(); x.ellipse(W / 2, 190, 54, 66, 0, 0, 7); x.fill();
	x.fillStyle = '#f2c33a'; x.fillRect(W / 2 - 56, 150, 112, 14);
	x.fillStyle = '#fff'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(W / 2 + s * 20, 184, 9, 7, 0, 0, 7); x.fill(); }
	x.fillStyle = '#17131c'; for (const s of [-1, 1]) { x.beginPath(); x.arc(W / 2 + s * 20, 185, 4, 0, 7); x.fill(); }
	x.strokeStyle = '#17131c'; x.lineWidth = 7; x.beginPath(); x.moveTo(W / 2 - 22, 238); x.lineTo(W / 2 - 22, 220); x.quadraticCurveTo(W / 2, 208, W / 2 + 22, 220); x.lineTo(W / 2 + 22, 238); x.stroke();
	x.fillStyle = '#fff'; x.beginPath(); x.arc(W / 2, 224, 14, 0, Math.PI); x.fill();
	x.fillStyle = '#1f4f8a'; x.fillRect(W / 2 - 70, 256, 140, 60);
	x.fillStyle = '#f2c33a'; x.beginPath(); x.arc(W / 2, 290, 18, 0, 7); x.fill();
	x.font = '900 30px Montserrat'; x.fillStyle = '#fff'; x.fillText('8.99 s', W / 2, 345);
	inkLine(x, [[3, 3], [W - 3, 3], [W - 3, H - 3], [3, H - 3], [3, 3]], 5, r);
	return tex(c, {repeat: false});
}
export function makeCereal() {
	const g = new THREE.Group(); const t = cerealTex(); const fm = M('#ffffff', {map: t}); fm.userData.celPaint = 0;
	const side = M('#e8a030');
	const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, 0.07), [side, side, side, side, fm, fm]); m.position.y = 0.14; m.castShadow = true; g.add(m);
	return g;
}
export function makeBowl() {
	const g = new THREE.Group();
	mesh(g, new THREE.SphereGeometry(0.08, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M('#f4f0e8', {side: THREE.DoubleSide}), [0, 0.07, 0]);
	mesh(g, new THREE.CylinderGeometry(0.075, 0.075, 0.01, 16), M('#f2d890'), [0, 0.06, 0]);
	for (let i = 0; i < 9; i++) mesh(g, new THREE.TorusGeometry(0.012, 0.005, 4, 8), M(['#f2c12e', '#e8783a', '#e85a8a'][i % 3]), [Math.cos(i * 2.4) * 0.045, 0.068, Math.sin(i * 2.4) * 0.045], [Math.PI / 2, 0, 0]);
	return g;
}
export function makeBills() {
	const g = new THREE.Group(); const t = (() => { const [c, x] = canvas(256, 200); const r = rng(6); x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, 256, 200); x.font = '900 26px Montserrat'; x.fillStyle = '#c83a3a'; x.fillText('MEDICAL BILL', 18, 38); x.font = '800 22px Montserrat'; x.fillStyle = '#2a2a3a'; for (let i = 0; i < 4; i++) x.fillRect(18, 60 + i * 26, 140 + r() * 70, 6); x.font = '900 34px Montserrat'; x.fillStyle = '#2a2a3a'; x.fillText('$ 48,210', 60, 186); inkLine(x, [[2, 2], [254, 2], [254, 198], [2, 198], [2, 2]], 3, r); return tex(c, {repeat: false}); })();
	const pm = M('#ffffff', {map: t}); pm.userData.celPaint = 0; const ed = M('#f0ece0');
	for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.012, 0.23), [ed, ed, pm, ed, ed, ed]); m.position.set((Math.sin(i * 3.1)) * 0.012, i * 0.013, Math.cos(i * 2.3) * 0.01); m.rotation.y = Math.sin(i * 1.7) * 0.08; m.castShadow = true; g.add(m); }
	return g;
}
/** грузовик мороженщика в форме пингвина (смотрит в +Z); dent — вмятина на боку 0..1 */
export function makePenguinTruck() {
	const g = new THREE.Group(); const bl = M('#2a3040'), wh = M('#f8f6f0'), or = M('#f29a2a'), tyre = M('#1e1c24');
	mesh(g, new THREE.BoxGeometry(2.3, 1.1, 5.2), M('#7ac0e8'), [0, 1.0, 0]);
	const body = mesh(g, new THREE.SphereGeometry(1.4, 24, 16), bl, [0, 2.4, -0.4], [0, 0, 0], [0.85, 1.15, 1.6]);
	mesh(g, new THREE.SphereGeometry(1.36, 24, 16), wh, [0, 2.3, -0.2], [0, 0, 0], [0.72, 1.0, 1.62]);
	mesh(g, new THREE.SphereGeometry(0.85, 20, 14), bl, [0, 3.8, 1.2]);
	for (const s of [-1, 1]) { mesh(g, new THREE.SphereGeometry(0.2, 12, 8), wh, [s * 0.34, 3.95, 1.85]); mesh(g, new THREE.SphereGeometry(0.1, 10, 8), M('#141018'), [s * 0.34, 3.95, 2.02]); }
	mesh(g, new THREE.ConeGeometry(0.22, 0.7, 12), or, [0, 3.6, 2.2], [Math.PI / 2, 0, 0]);
	for (const s of [-1, 1]) mesh(g, new THREE.SphereGeometry(0.5, 12, 8), bl, [s * 1.25, 2.3, -0.4], [0, 0, s * 0.3], [0.25, 1.0, 0.7]);
	const sg = decalPlane(signTex('ICE CREAM', 1.8, 0.4, {bg: '#e85a8a', fg: '#ffffff', seed: 9}), 1.8, 0.4); sg.position.set(1.16, 1.15, 0.4); sg.rotation.y = Math.PI / 2; g.add(sg);
	const sg2 = sg.clone(); sg2.position.x = -1.16; sg2.rotation.y = -Math.PI / 2; g.add(sg2);
	for (const z of [-1.7, 1.7]) for (const s of [-1, 1]) mesh(g, new THREE.CylinderGeometry(0.42, 0.42, 0.3, 16), tyre, [s * 1.05, 0.42, z], [0, 0, Math.PI / 2]);
	return {g, body};
}
/** r8: beach cooler (unit height 1: scale.y = seat height), a seat for Dash on the sand */
export function makeCooler() {
	const g = new THREE.Group();
	mesh(g, new THREE.BoxGeometry(0.62, 0.86, 0.42), M('#d8483a'), [0, 0.43, 0]);
	mesh(g, new THREE.BoxGeometry(0.66, 0.14, 0.46), M('#f4f0e8'), [0, 0.93, 0]);
	mesh(g, new THREE.BoxGeometry(0.64, 0.06, 0.44), M('#f4f0e8'), [0, 0.03, 0]);
	g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
	return g;
}
