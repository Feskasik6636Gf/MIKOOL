// Детализация стадиона под оригинал: толпа из нарисованных зрителей (тысячи карточек), травинки вокруг камеры,
// особняк академии (георгианский кирпич, купол, балюстрада), песчаниковая стена, облака, домики с красными крышами.
import * as THREE from 'three';
import {canvas, tex, rng, inkLine, dryBrush, stain, toon, Batch} from '../../kit/location';
import {shade, grain} from '../../engine/sets/paint';

const PI = Math.PI;
const INK = '#2a1f2e';

// ---------------------------------------------------------------- толпа
const SHIRTS = ['#d84a3a', '#2e5aa8', '#e8c430', '#3a8a5a', '#f2efe8', '#e07a3a', '#7a4a9a', '#5fc0a8', '#26304f', '#c8262e', '#f2efe8', '#4a9ad8', '#e85a8a', '#9ac84a', '#f0a030', '#2a7a7a'];
const SKINS = ['#f3d0b0', '#e9c2a0', '#c98d62', '#8a5a3a', '#f0cdb0', '#a86f4a', '#5e3a24', '#efc6a4'];
const HAIRS = ['#2a1a12', '#4a2a1a', '#c89a4a', '#1c1a20', '#8a3a1a', '#e8cf86', '#6a4a2a', '#d8d4cc'];

/** атлас 16×8 зрителей (по пояс), каждый 128×128, с тушью */
function crowdAtlas(seed: number) {
	const S = 128, C = 16, R = 8; const [c, x] = canvas(S * C, S * R); const r = rng(seed);
	x.clearRect(0, 0, S * C, S * R); x.lineJoin = 'round'; x.lineCap = 'round';
	const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
	for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) {
		x.save(); x.translate(i * S + S / 2, j * S + S);
		const shirt = pick(SHIRTS), skin = pick(SKINS), hair = pick(HAIRS);
		const w = 44 + r() * 14, hr = 17 + r() * 4, hy = -62 - r() * 10;
		const arms = r(); const lean = (r() - 0.5) * 6;
		x.lineWidth = 4; x.strokeStyle = INK;
		// поднятые руки (болеют)
		const armUp = arms < 0.3, oneArm = arms >= 0.3 && arms < 0.45;
		const drawArm = (sx: number) => {
			x.strokeStyle = INK; x.lineWidth = 15; x.beginPath(); x.moveTo(sx * w * 0.42, -38); x.lineTo(sx * (w * 0.55 + 6), hy - 26); x.stroke();
			x.strokeStyle = shirt; x.lineWidth = 10; x.beginPath(); x.moveTo(sx * w * 0.42, -38); x.lineTo(sx * (w * 0.5 + 4), hy - 4); x.stroke();
			x.strokeStyle = skin; x.lineWidth = 9; x.beginPath(); x.moveTo(sx * (w * 0.5 + 4), hy - 4); x.lineTo(sx * (w * 0.55 + 6), hy - 26); x.stroke();
			x.fillStyle = skin; x.beginPath(); x.arc(sx * (w * 0.55 + 6), hy - 28, 6, 0, PI * 2); x.fill(); x.lineWidth = 2.5; x.strokeStyle = INK; x.stroke();
		};
		if (armUp) { drawArm(-1); drawArm(1); } else if (oneArm) drawArm(r() < 0.5 ? -1 : 1);
		// туловище
		x.fillStyle = shirt; x.beginPath(); x.moveTo(-w / 2, 0); x.quadraticCurveTo(-w / 2 - 2, -40, -w * 0.32 + lean, -48); x.lineTo(w * 0.32 + lean, -48); x.quadraticCurveTo(w / 2 + 2, -40, w / 2, 0); x.closePath(); x.fill();
		x.lineWidth = 4; x.strokeStyle = INK; x.stroke();
		x.fillStyle = 'rgba(40,30,60,0.22)'; x.fillRect(-w / 2, -16, w, 16);
		if (r() < 0.35) { x.fillStyle = pick(['#f2efe8', '#e8c430', '#26304f']); x.fillRect(-w / 2 + 4, -30, w - 8, 5); }   // полоса
		// шея и голова
		x.fillStyle = skin; x.fillRect(-6 + lean, -54, 12, 10);
		x.beginPath(); x.ellipse(lean, hy, hr, hr * 1.12, 0, 0, PI * 2); x.fill(); x.lineWidth = 3.5; x.strokeStyle = INK; x.stroke();
		// волосы / шапка
		const hs = r();
		x.fillStyle = hair;
		if (hs < 0.18) { x.fillStyle = pick(['#c8262e', '#2e5aa8', '#e8c430', '#f2efe8', '#26304f']); x.beginPath(); x.arc(lean, hy - 2, hr + 1, PI, 0); x.fill(); x.stroke(); x.fillRect(lean - hr - 1, hy - 4, (hr + 1) * 2 + 10, 5); }
		else if (hs < 0.55) { x.beginPath(); x.arc(lean, hy - 3, hr + 1, PI * 1.02, PI * 1.98); x.quadraticCurveTo(lean + hr * 0.4, hy - hr * 0.6, lean - hr, hy - 3); x.fill(); }
		else if (hs < 0.75) { x.beginPath(); x.ellipse(lean, hy - 2, hr + 3, hr * 1.2, 0, PI * 0.95, PI * 2.05); x.lineTo(lean + hr + 3, hy + hr * 0.9); x.lineTo(lean + hr - 4, hy + hr * 0.9); x.lineTo(lean + hr - 3, hy); x.lineTo(lean - hr + 3, hy); x.lineTo(lean - hr + 4, hy + hr * 0.9); x.lineTo(lean - hr - 3, hy + hr * 0.9); x.closePath(); x.fill(); }
		else if (hs < 0.9) { for (let k = 0; k < 7; k++) { x.beginPath(); x.arc(lean - hr + k * hr / 3, hy - hr * 0.8 + Math.sin(k) * 2, 6, 0, PI * 2); x.fill(); } }
		// лицо: глаза и рот
		x.fillStyle = INK; x.beginPath(); x.arc(lean - 6, hy + 2, 2.2, 0, PI * 2); x.arc(lean + 6, hy + 2, 2.2, 0, PI * 2); x.fill();
		x.lineWidth = 2.2; x.beginPath(); if (r() < 0.5) { x.arc(lean, hy + 9, 5, 0.1, PI - 0.1); } else { x.ellipse(lean, hy + 11, 3.5, 4, 0, 0, PI * 2); } x.stroke();
		// флажок или телефон
		if (!armUp && r() < 0.12) { x.fillStyle = INK; x.fillRect(w * 0.3, -110, 3, 72); x.fillStyle = pick(['#2e5aa8', '#e8c430', '#c8262e']); x.fillRect(w * 0.3 + 3, -110, 26, 18); x.strokeRect(w * 0.3 + 3, -110, 26, 18); }
		x.restore();
	}
	const t = tex(c, {repeat: false}); t.magFilter = THREE.LinearFilter; return t;
}

/** зрители на ступенях: одна геометрия (сотни карточек). rows: [{x0,x1,y,z}] вдоль X, лицом к -Z (side=-1 — к +Z) */
function crowdMesh(map: THREE.Texture, seats: {p: THREE.Vector3; yaw: number}[], seed: number) {
	const r = rng(seed); const pos: number[] = [], uv: number[] = [], idx: number[] = [];
	const C = 16, R = 8;
	let n = 0;
	for (const s of seats) {
		if (r() < 0.05) continue;
		const sc = 0.84 + r() * 0.2; const w = sc, h = sc;
		const ci = Math.floor(r() * C), rj = Math.floor(r() * R);
		const ax = Math.cos(s.yaw), az = -Math.sin(s.yaw);
		const jx = (r() - 0.5) * 0.12;
		const bx = s.p.x + ax * jx, bz = s.p.z + az * jx, by = s.p.y + (r() - 0.5) * 0.06;
		const L = [bx - ax * w / 2, by, bz - az * w / 2], Rr = [bx + ax * w / 2, by, bz + az * w / 2];
		pos.push(L[0], L[1], L[2], Rr[0], Rr[1], Rr[2], Rr[0], Rr[1] + h, Rr[2], L[0], L[1] + h, L[2]);
		const u0 = ci / C, u1 = (ci + 1) / C, v1 = 1 - rj / R, v0 = 1 - (rj + 1) / R;
		const flip = r() < 0.5;
		if (flip) uv.push(u1, v0, u0, v0, u0, v1, u1, v1); else uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
		idx.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4;
	}
	const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
	const m = toon('#ffffff', {map, alphaTest: 0.5, side: THREE.DoubleSide}); m.userData.celPaint = 0;
	const me = new THREE.Mesh(g, m); me.layers.set(1); me.receiveShadow = true; me.castShadow = false; me.frustumCulled = false; return me;
}

/** трибуна-ступени со зрителями. origin — нижний передний край по центру, вдоль локальной X (длина len), ступени уходят в +depthDir */
export function grandstand(seed: number, cx: number, cz: number, yaw: number, len: number, tiers: number, y0: number, o: {step?: number; rise?: number; seat?: string; noCrowd?: boolean} = {}) {
	const step = o.step ?? 0.95, rise = o.rise ?? 0.55;
	const grp = new THREE.Group(); grp.position.set(cx, 0, cz); grp.rotation.y = yaw;
	const b = new Batch();
	for (let j = 0; j < tiers; j++) {
		b.box('#8a93b0', 0, y0 + j * rise - 0.3, j * step + step / 2, len, 0.6, step);
		// синие сиденья полосой
		b.box(o.seat ?? '#2e5aa8', 0, y0 + j * rise + 0.12, j * step + step * 0.75, len, 0.22, 0.3);
	}
	// задняя стенка и лестницы
	b.box('#6f7896', 0, (y0 + tiers * rise) / 2, tiers * step + 0.3, len, y0 + tiers * rise + 1.6, 0.6);
	for (let s = -2; s <= 2; s++) b.box('#c8ccd8', s * len / 5, y0 + tiers * rise / 2 - 0.2, tiers * step / 2, 1.0, 0.1, tiers * step, 0, -Math.atan2(rise, step));
	grp.add(b.build({}, {cast: true}));
	if (!o.noCrowd) {
		const seats: {p: THREE.Vector3; yaw: number}[] = [];
		const per = Math.floor(len / 0.5);
		for (let j = 0; j < tiers; j++) for (let sub = 0; sub < 2; sub++) for (let i = 0; i < per; i++) {
			const x = -len / 2 + (i + 0.5 + sub * 0.5) * (len / per);
			if (Array.from({length: 5}, (_, s) => (s - 2) * len / 5).some((sx) => Math.abs(sx - x) < 0.6)) continue;   // проходы
			seats.push({p: new THREE.Vector3(x, y0 + j * rise + 0.08 + sub * 0.22, j * step + step * (0.3 + sub * 0.4)), yaw: 0});
		}
		grp.add(crowdMesh(crowdAtlas(seed), seats, seed + 1));
	}
	return grp;
}

// ---------------------------------------------------------------- трава
/** пул травинок: InstancedMesh, ставится вокруг точки на кадр (place), вне дорожек */
export function grassPool(count = 16000) {
	const blades = 7; const pos: number[] = [], col: number[] = [], idx: number[] = [];
	const r = rng(91); const base = new THREE.Color('#2f7a28'), mid = new THREE.Color('#58ae3a'), tip = new THREE.Color('#a6e06a');
	let n = 0;
	for (let b = 0; b < blades; b++) {
		const a = r() * PI * 2, d = r() * 0.06, h = 0.16 + r() * 0.2, w = 0.014 + r() * 0.01;
		const ox = Math.cos(a) * d, oz = Math.sin(a) * d; const lean = (r() - 0.5) * 0.18, lz = (r() - 0.5) * 0.18;
		const ta = r() * PI; const tx = Math.cos(ta) * w, tz = Math.sin(ta) * w;
		pos.push(ox - tx, 0, oz - tz, ox + tx, 0, oz + tz, ox + tx * 0.5 + lean * 0.5, h * 0.55, oz + tz * 0.5 + lz * 0.5, ox - tx * 0.5 + lean * 0.5, h * 0.55, oz - tz * 0.5 + lz * 0.5, ox + lean, h, oz + lz);
		for (const c of [base, base, mid, mid, tip]) col.push(c.r, c.g, c.b);
		idx.push(n, n + 1, n + 2, n, n + 2, n + 3, n + 3, n + 2, n + 4); n += 5;
	}
	const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
	const m = toon('#ffffff', {vertexColors: true, side: THREE.DoubleSide}); m.userData.celPaint = 0;
	const im = new THREE.InstancedMesh(g, m, count); im.layers.set(1); im.frustumCulled = false; im.castShadow = false; im.receiveShadow = true; im.count = 0;
	const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
	/** cx, cz — центр в локальных координатах; rad — радиус; ok(x,z) — можно ли (не дорожка) */
	const place = (cx: number, cz: number, rad: number, ok: (x: number, z: number) => boolean, o: {n?: number; seed?: number; s?: number} = {}) => {
		const want = Math.min(count, o.n ?? count); const rr = rng(o.seed ?? 5); let k = 0, tries = 0;
		while (k < want && tries < want * 3) {
			tries++;
			const a = rr() * PI * 2, d = Math.sqrt(rr()) * rad; const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
			if (!ok(x, z)) continue;
			const s = (o.s ?? 1) * (0.8 + rr() * 0.8);
			P.set(x, 0, z); Q.setFromAxisAngle(Y, rr() * PI * 2); S.set(s, s * (0.8 + rr() * 0.6), s);
			M.compose(P, Q, S); im.setMatrixAt(k++, M);
		}
		im.count = k; im.instanceMatrix.needsUpdate = true; im.visible = k > 0;
	};
	return {mesh: im, place, hide: () => { im.count = 0; im.visible = false; }};
}

// ---------------------------------------------------------------- особняк
function georgianFacade(seed: number, wM: number, hM: number, floors: number, o: {door?: boolean; quoin?: boolean} = {}) {
	const ppm = 48; const W = Math.round(wM * ppm), H = Math.round(hM * ppm); const [c, x] = canvas(W, H); const r = rng(seed);
	x.fillStyle = '#b4503e'; x.fillRect(0, 0, W, H);
	// кирпичная кладка
	const bh = 0.075 * ppm, bw = 0.22 * ppm;
	for (let j = 0, y = 0; y < H; j++, y += bh) for (let xx = (j % 2) * bw / 2 - bw; xx < W; xx += bw) { x.fillStyle = shade('#b4503e', (r() - 0.5) * 0.14); x.fillRect(xx + 1, y + 1, bw - 2, bh - 1.5); }
	dryBrush(x, 0, 0, W, H, ['#c0604e', '#9a3e30', '#c86a52'], W * 1.5, r, {len: 40, th: 6, alpha: 0.18});
	for (let k = 0; k < 12; k++) stain(x, r() * W, r() * H, 40 + r() * 80, '#7a2a22', 0.08, r);
	const fh = (hM - 1.2) / floors * ppm;
	// карнизный пояс между этажами
	for (let f = 1; f < floors; f++) { const y = H - f * fh - ppm * 0.2; x.fillStyle = '#efe6d4'; x.fillRect(0, y, W, ppm * 0.22); x.fillStyle = 'rgba(42,31,46,0.25)'; x.fillRect(0, y + ppm * 0.22, W, 3); }
	// окна
	const bay = 2.6 * ppm, nb = Math.max(1, Math.floor(W / bay)); const off = (W - nb * bay) / 2;
	for (let f = 0; f < floors; f++) for (let b = 0; b < nb; b++) {
		const ww = bay * 0.46, wh = fh * (f === floors - 1 ? 0.5 : 0.62); const wx = off + b * bay + (bay - ww) / 2, wy = H - f * fh - ppm * 0.5 - wh - fh * 0.12;
		if (o.door && f === 0 && Math.abs(wx + ww / 2 - W / 2) < bay * 0.6) continue;
		x.fillStyle = '#f4efe2'; x.fillRect(wx - 6, wy - 6, ww + 12, wh + 12);
		const g = x.createLinearGradient(wx, wy, wx + ww, wy + wh); g.addColorStop(0, '#9ab8d0'); g.addColorStop(0.5, '#5a7896'); g.addColorStop(1, '#3e5a78'); x.fillStyle = g; x.fillRect(wx, wy, ww, wh);
		x.fillStyle = 'rgba(230,240,250,0.55)'; x.beginPath(); x.moveTo(wx + 3, wy + wh * 0.5); x.lineTo(wx + ww * 0.5, wy + 3); x.lineTo(wx + ww * 0.7, wy + 3); x.lineTo(wx + 3, wy + wh * 0.75); x.fill();
		x.fillStyle = '#f4efe2'; const cols = 3, rows = f === floors - 1 ? 2 : 4;
		for (let k = 1; k < cols; k++) x.fillRect(wx + (ww * k) / cols - 1.5, wy, 3, wh);
		for (let k = 1; k < rows; k++) x.fillRect(wx, wy + (wh * k) / rows - 1.5, ww, 3);
		x.fillRect(wx - 10, wy + wh + 6, ww + 20, 7);                      // подоконник
		x.fillStyle = '#efe6d4'; x.beginPath(); x.moveTo(wx - 10, wy - 6); x.lineTo(wx + ww / 2, wy - 6 - ppm * 0.18); x.lineTo(wx + ww + 10, wy - 6); x.closePath(); x.fill();   // сандрик
		inkLine(x, [[wx - 6, wy - 6], [wx + ww + 6, wy - 6], [wx + ww + 6, wy + wh + 6], [wx - 6, wy + wh + 6], [wx - 6, wy - 6]], 2, r, {col: 'rgba(42,31,46,0.75)'});
	}
	// русты по углам
	if (o.quoin !== false) for (const qx of [0, W - ppm * 0.7]) for (let y = 0, k = 0; y < H; y += ppm * 0.42, k++) { x.fillStyle = shade('#efe6d4', (r() - 0.5) * 0.06); x.fillRect(qx + (k % 2 ? ppm * 0.12 : 0), y + 2, ppm * (k % 2 ? 0.58 : 0.7), ppm * 0.38); }
	// цоколь
	x.fillStyle = '#d8ccb4'; x.fillRect(0, H - ppm * 0.6, W, ppm * 0.6); x.fillStyle = 'rgba(42,31,46,0.3)'; x.fillRect(0, H - ppm * 0.6, W, 3);
	grain(x, W, H, 8, seed, 1);
	return tex(c, {repeat: false});
}
function slateTex(seed: number) {
	const S = 512; const [c, x] = canvas(S, S); const r = rng(seed);
	x.fillStyle = '#5e6a80'; x.fillRect(0, 0, S, S);
	for (let j = 0; j < 24; j++) for (let i = 0; i < 20; i++) { x.fillStyle = shade('#5e6a80', (r() - 0.5) * 0.16); x.fillRect(i * 26 + (j % 2) * 13, j * 22, 24, 20); }
	grain(x, S, S, 6, seed, 1); return tex(c, {repeat: true});
}
/** георгианский особняк академии; фасад смотрит в +Z, центр (0, z). Возвращает группу */
export function mansion(z: number) {
	const g = new THREE.Group(); const b = new Batch();
	const add = (m: THREE.Mesh) => { m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
	const block = (cx: number, w: number, h: number, d: number, dz: number, seed: number, floors: number, door = false) => {
		b.box('#b4503e', cx, h / 2, z - d / 2 + dz, w, h, d);
		const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon('#ffffff', {map: georgianFacade(seed, w, h, floors, {door})})); f.position.set(cx, h / 2, z + dz + 0.02); add(f);
		// карниз с зубчиками и балюстрадой
		b.box('#f2ece0', cx, h + 0.25, z - d / 2 + dz + 0.15, w + 0.6, 0.5, d + 0.3);
		for (let i = 0; i < Math.floor(w / 0.5); i++) b.box('#f2ece0', cx - w / 2 + 0.25 + i * 0.5, h - 0.12, z + dz + 0.12, 0.22, 0.22, 0.2);
		b.box('#f2ece0', cx, h + 1.05, z + dz + 0.05, w, 0.18, 0.4); b.box('#f2ece0', cx, h + 0.55, z + dz + 0.05, w, 0.12, 0.5);
		for (let i = 0; i < Math.floor(w / 0.42); i++) b.cyl('#f2ece0', cx - w / 2 + 0.21 + i * 0.42, h + 0.8, z + dz + 0.05, 0.08, 0.11, 0.5, 6);
		// крыша (вальма)
		const rg = new THREE.CylinderGeometry(0.0001, 1, 1, 4, 1); rg.rotateY(PI / 4);
		const roof = new THREE.Mesh(rg, toon('#ffffff', {map: slateTex(seed)}));
		roof.scale.set(w * 0.72, h * 0.3, d * 0.72); roof.position.set(cx, h + 0.5 + h * 0.16, z - d / 2 + dz); add(roof);
		// трубы
		for (const s of [-1, 1]) { b.box('#9a4a3a', cx + s * w * 0.3, h + h * 0.28, z - d / 2 + dz, 0.8, h * 0.4, 0.8); b.box('#efe6d4', cx + s * w * 0.3, h + h * 0.48, z - d / 2 + dz, 1.0, 0.2, 1.0); }
	};
	block(0, 26, 15, 14, 0, 31, 3, true);                  // центр
	for (const s of [-1, 1]) { block(s * 22, 18, 12, 11, -2.5, 32 + s, 3); block(s * 36, 10, 9.5, 9, -4.5, 40 + s, 2); }
	// фронтон над центром
	const ped = new THREE.Shape(); ped.moveTo(-8, 0); ped.lineTo(8, 0); ped.lineTo(0, 3.2); ped.closePath();
	const pm = new THREE.Mesh(new THREE.ExtrudeGeometry(ped, {depth: 0.6, bevelEnabled: false}), toon('#f2ece0')); pm.position.set(0, 15.5, z - 0.3); add(pm);
	const pin = new THREE.Shape(); pin.moveTo(-6.6, 0.4); pin.lineTo(6.6, 0.4); pin.lineTo(0, 2.6); pin.closePath();
	const pim = new THREE.Mesh(new THREE.ShapeGeometry(pin), toon('#b4503e')); pim.position.set(0, 15.5, z + 0.31); add(pim);
	b.cyl('#f2ece0', 0, 16.9, z + 0.33, 0.7, 0.7, 0.1, 20, PI / 2);          // круглое окно во фронтоне
	b.cyl('#3e5a78', 0, 16.9, z + 0.36, 0.55, 0.55, 0.1, 20, PI / 2);
	// купол: барабан, колонки, медный купол, шпиль с флагом
	const cz = z - 6;
	b.box('#f2ece0', 0, 21, cz, 4.4, 1.2, 4.4);
	b.cyl('#f2ece0', 0, 23, cz, 1.8, 1.9, 2.8, 8);
	for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2 + PI / 8; b.cyl('#ffffff', Math.cos(a) * 1.95, 23, cz + Math.sin(a) * 1.95, 0.12, 0.12, 2.8, 6); }
	b.cyl('#efe6d4', 0, 24.6, cz, 2.2, 2.2, 0.4, 8);
	const dome = new THREE.Mesh(new THREE.SphereGeometry(1.9, 16, 8, 0, PI * 2, 0, PI / 2), toon('#6aa89a')); dome.position.set(0, 24.8, cz); add(dome);
	b.cyl('#3a3a44', 0, 28.4, cz, 0.05, 0.05, 3.4, 6);
	b.box('#2e5aa8', 0.45, 29.6, cz, 0.9, 0.55, 0.03);
	// часы на барабане
	b.cyl('#f4efe2', 0, 23.1, cz + 1.95, 0.7, 0.7, 0.1, 20, PI / 2); b.box('#2a1f2e', 0, 23.25, cz + 2.02, 0.05, 0.4, 0.02); b.box('#2a1f2e', 0.12, 23.1, cz + 2.02, 0.3, 0.05, 0.02);
	// портик: колонны, ступени
	for (const xx of [-4.5, -1.5, 1.5, 4.5]) { b.cyl('#f4efe2', xx, 3.6, z + 2.2, 0.36, 0.42, 7.2, 14); b.box('#f4efe2', xx, 7.3, z + 2.2, 1.0, 0.3, 1.0); b.box('#f4efe2', xx, 0.15, z + 2.2, 1.0, 0.3, 1.0); }
	b.box('#f2ece0', 0, 7.7, z + 1.4, 11.4, 0.7, 2.6);
	for (let i = 0; i < 4; i++) b.box('#e2d8c4', 0, 0.15 + i * 0.3, z + 4.6 - i * 0.5, 13 - i * 0.6, 0.3, 2.2);
	b.box('#2f5a46', 0, 1.9, z + 0.06, 2.4, 3.6, 0.12); b.box('#f4efe2', 0, 3.9, z + 0.07, 2.8, 0.3, 0.14);
	// фонари у входа, клумбы, живая изгородь
	for (const s of [-1, 1]) { b.cyl('#2a2a33', s * 7.2, 1.4, z + 4, 0.06, 0.08, 2.8, 6); b.box('#f4e8b0', s * 7.2, 3.0, z + 4, 0.4, 0.5, 0.4); }
	for (const s of [-1, 1]) for (let i = 0; i < 9; i++) b.box('#3e7a34', s * (9 + i * 3), 0.55, z + 1.6, 2.8, 1.1, 1.4);
	g.add(b.build({}, {cast: true}));
	return g;
}

// ---------------------------------------------------------------- стена из песчаника
export function sandstoneTex(seed: number, wM: number, hM: number) {
	const ppm = 40; const W = Math.round(wM * ppm), H = Math.round(hM * ppm); const [c, x] = canvas(W, H); const r = rng(seed);
	x.fillStyle = '#b8a888'; x.fillRect(0, 0, W, H);
	const bh = 0.62 * ppm;
	for (let j = 0, y = 0; y < H; j++, y += bh) {
		let xx = -(j % 2) * 0.6 * ppm;
		while (xx < W) {
			const bw = (0.9 + r() * 0.7) * ppm;
			const base = shade(['#e6d8ba', '#dccca8', '#eadfc4', '#d6c49e'][Math.floor(r() * 4)], (r() - 0.5) * 0.06);
			x.fillStyle = base; x.fillRect(xx + 2, y + 2, bw - 4, bh - 4);
			x.fillStyle = 'rgba(255,250,235,0.35)'; x.fillRect(xx + 2, y + 2, bw - 4, 4);
			x.fillStyle = 'rgba(120,100,70,0.18)'; x.fillRect(xx + 2, y + bh - 8, bw - 4, 6);
			if (r() < 0.25) stain(x, xx + bw * r(), y + bh * r(), 10 + r() * 20, '#a8946c', 0.15, r);
			xx += bw;
		}
	}
	dryBrush(x, 0, 0, W, H, ['#cbb994', '#f0e6d0'], W * 0.8, r, {ang: PI / 2, len: 40, th: 5, alpha: 0.12});
	// верхний поребрик
	x.fillStyle = '#efe6d2'; x.fillRect(0, 0, W, ppm * 0.25); x.fillStyle = 'rgba(42,31,46,0.35)'; x.fillRect(0, ppm * 0.25, W, 3);
	grain(x, W, H, 8, seed, 1);
	return tex(c, {repeat: false});
}

// ---------------------------------------------------------------- облака и горы
function cloudTex(seed: number) {
	const W = 1024, H = 512; const [c, x] = canvas(W, H); const r = rng(seed); x.clearRect(0, 0, W, H);
	const blobs: [number, number, number][] = [];
	const n = 9 + Math.floor(r() * 5);
	for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; const rr = 60 + Math.sin(u * PI) * (90 + r() * 70); blobs.push([80 + u * (W - 160) + (r() - 0.5) * 40, H - 90 - Math.sin(u * PI) * (90 + r() * 80) + rr * 0.2, rr]); }
	// тень снизу, тело, свет сверху
	x.fillStyle = '#9fb4d6'; for (const [bx, by, br] of blobs) { x.beginPath(); x.arc(bx, by + 18, br, 0, PI * 2); x.fill(); }
	x.fillStyle = '#e8eef8'; for (const [bx, by, br] of blobs) { x.beginPath(); x.arc(bx, by, br * 0.96, 0, PI * 2); x.fill(); }
	x.fillStyle = '#ffffff'; for (const [bx, by, br] of blobs) { x.beginPath(); x.arc(bx - br * 0.15, by - br * 0.2, br * 0.7, 0, PI * 2); x.fill(); }
	x.globalCompositeOperation = 'destination-out'; x.fillRect(0, H - 60, W, 60); x.globalCompositeOperation = 'source-over';
	x.fillStyle = '#b8c8e2'; x.fillRect(60, H - 80, W - 120, 20);
	return tex(c, {repeat: false});
}
export function clouds(seed: number, n: number, rad: number, cx = 0, cz = 0) {
	const g = new THREE.Group(); const r = rng(seed); const ts = [cloudTex(seed), cloudTex(seed + 1), cloudTex(seed + 2)];
	for (let i = 0; i < n; i++) {
		const a = (i / n) * PI * 2 + r() * 0.4; const w = 60 + r() * 70;
		const m = new THREE.MeshBasicMaterial({map: ts[i % 3], transparent: true, depthWrite: false, fog: false});
		const me = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), m);
		const x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad; me.position.set(x, 35 + r() * 40, z); me.lookAt(cx, me.position.y, cz);
		me.layers.set(1); me.renderOrder = -1; g.add(me);
	}
	return g;
}
/** зелёные горы с острой вершиной за особняком (карточка, слой 1) */
export function mountains(seed: number) {
	const W = 2048, H = 512; const [c, x] = canvas(W, H); const r = rng(seed); x.clearRect(0, 0, W, H);
	const peak = (px: number, ph: number, pw: number, col: string, light: string) => {
		x.fillStyle = col; x.beginPath(); x.moveTo(px - pw, H); x.lineTo(px - pw * 0.15, H - ph * 0.92); x.lineTo(px, H - ph); x.lineTo(px + pw * 0.2, H - ph * 0.9); x.lineTo(px + pw, H); x.closePath(); x.fill();
		x.fillStyle = light; x.beginPath(); x.moveTo(px - pw * 0.15, H - ph * 0.92); x.lineTo(px, H - ph); x.lineTo(px - pw * 0.3, H); x.lineTo(px - pw * 0.85, H); x.closePath(); x.fill();
	};
	peak(1500, 420, 330, '#5e9a78', '#86bc94');
	peak(1150, 260, 360, '#6aa282', '#8cc49c');
	peak(380, 230, 420, '#78aa8a', '#9ccaa6');
	peak(760, 170, 300, '#6aa282', '#8cc49c');
	x.fillStyle = '#5a9a5a'; x.beginPath(); x.moveTo(0, H);
	for (let i = 0; i <= 40; i++) x.lineTo((i / 40) * W, H - 60 - Math.sin(i * 0.9 + r()) * 20 - r() * 15);
	x.lineTo(W, H); x.fill();
	const m = new THREE.MeshBasicMaterial({map: tex(c, {repeat: false}), transparent: true, depthWrite: false, fog: false});
	const me = new THREE.Mesh(new THREE.PlaneGeometry(420, 105), m); me.layers.set(1); me.renderOrder = -1; return me;
}

// ---------------------------------------------------------------- домики за стадионом
export function houses(seed: number, pts: [number, number][]) {
	const b = new Batch(); const r = rng(seed);
	const walls = ['#f2ece0', '#e8d8b8', '#f4e4c8', '#d8e0e8', '#f0d8c0'], roofs = ['#c84a36', '#b8402e', '#d0583e', '#a83a2c'];
	for (const [x, z] of pts) {
		const w = 6 + r() * 4, d = 6 + r() * 3, h = 4 + r() * 3, yaw = 0;
		const wc = walls[Math.floor(r() * walls.length)], rc = roofs[Math.floor(r() * roofs.length)];
		b.box(wc, x, h / 2, z, w, h, d, yaw);
		b.box(rc, x, h + d * 0.2, z + d * 0.24, w + 0.6, 0.25, d * 0.62, yaw, 0.62);
		b.box(rc, x, h + d * 0.2, z - d * 0.24, w + 0.6, 0.25, d * 0.62, yaw, -0.62);
		for (let i = 0; i < 3; i++) b.box('#5a7896', x - w / 3 + i * w / 3, h * 0.6, z + d / 2 + 0.02, 0.9, 1.1, 0.05, yaw);
	}
	return b.build({}, {cast: true});
}
