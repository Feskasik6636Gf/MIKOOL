// «Двор» (Yard): белая трава до горизонта, две луны... то есть два солнца и три луны, табличка, квадрат в земле, каменные домики, тропа.
// Локальные координаты: (0,0,0) — квадрат в земле, табличка на z=-9 лицом к +z, домики уходят вправо вдоль z=-26.
import * as THREE from 'three';
import {defineLocation, signTex, decalPlane, tiledPlane, Batch, toon, canvas, tex, rng, grain, noOutline, paintedWall} from '../../kit/location';

export const YARD_FOLD_A = 726.0, YARD_FOLD_B = 729.0;   // поле складывается пополам
export const YARD_LINE_A = 743.0, YARD_LINE_B = 751.0;   // чёрная линия бежит к горизонту
export const useYard = defineLocation('yard', [1600, 0, 0], (k) => {
	const PI = Math.PI, r = rng(21);
	k.ground('#5a4838', 1400);
	// ---------- ковёр белой травы: две половины (вторая складывается), тёмная земля под ними ----------
	const carpetTex = (() => { const [c, x] = canvas(512, 512); x.fillStyle = '#eef2e6'; x.fillRect(0, 0, 512, 512); const q = rng(4);
		for (let i = 0; i < 1400; i++) { x.fillStyle = ['#f9fbf3', '#e0e8d8', '#d6dfe0', '#ffffff'][i % 4]; x.fillRect(q() * 512, q() * 512, 2 + q() * 3, 7 + q() * 14); }
		grain(x, 512, 512, 8, 3, 2); return tex(c); })();
	const carpetM = toon('#ffffff', {map: carpetTex});
	const halfA = new THREE.Group(), halfB = new THREE.Group(); halfB.position.set(0, 0.02, 0); k.add(halfA); k.add(halfB);
	const pa = new THREE.Mesh(tiledPlane(240, 120, 6), carpetM); pa.rotation.x = -PI / 2; pa.position.set(0, 0.01, 60); pa.receiveShadow = true; halfA.add(pa);
	const pb = new THREE.Mesh(tiledPlane(240, 120, 6), carpetM); pb.rotation.x = -PI / 2; pb.position.set(0, 0, -60); pb.receiveShadow = true; halfB.add(pb);
	// пучки травы (конусы) вокруг: плотнее у квадрата
	const tufts = (zsign: number, n: number, seed: number) => { const q = rng(seed); const b = new Batch();
		for (let i = 0; i < n; i++) { const a = q() * 6.28, d = 2.2 + Math.pow(q(), 1.5) * 55; const x = Math.cos(a) * d, z = Math.abs(Math.sin(a) * d) * zsign; if (Math.abs(x) < 2.0 && Math.abs(z) < 2.0) continue;
			for (let j = 0; j < 3; j++) b.cyl(['#fbfdf6', '#e6eee2', '#d9e4e8', '#ffffff'][(i + j) % 4], x + (q() - 0.5) * 0.25, 0.07, z + (q() - 0.5) * 0.25, 0.0, 0.05 + q() * 0.03, 0.14 + q() * 0.1, 5, (q() - 0.5) * 0.5, (q() - 0.5) * 0.5); }
		const gr = b.build({}, {cast: false}); gr.traverse((o: any) => { if (o.isMesh) noOutline(o); }); return gr; };
	halfA.add(tufts(1, 3200, 3)); halfB.add(tufts(-1, 3200, 5));
	// ---------- квадрат в земле 3×3 ----------
	const dirt = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), toon('#7a5a40', {map: (() => { const [c, x] = canvas(256, 256); x.fillStyle = '#7a5a40'; x.fillRect(0, 0, 256, 256); const q = rng(9); for (let i = 0; i < 300; i++) { x.fillStyle = q() > 0.5 ? '#6a4a34' : '#8a6a4c'; x.fillRect(q() * 256, q() * 256, 3 + q() * 8, 2 + q() * 4); } return tex(c); })()}));
	dirt.rotation.x = -PI / 2; dirt.position.set(0, 0.045, 0); dirt.receiveShadow = true; k.add(dirt);
	const rim = new Batch(); for (const [x, z, w, d] of [[0, -1.5, 3.1, 0.07], [0, 1.5, 3.1, 0.07], [-1.5, 0, 0.07, 3.1], [1.5, 0, 0.07, 3.1]]) rim.box('#4a3626', x, 0.05, z, w, 0.06, d);
	const rimG = rim.build({}); k.add(rimG);
	k.loc.parts.dirt = dirt; k.loc.parts.rim = rimG;
	// ---------- табличка: двусторонняя ----------
	const sign = new THREE.Group(); sign.position.set(0, 0, -9); k.add(sign);
	const sb = new Batch(); sb.box('#8a6a46', -0.65, 0.9, -0.02, 0.12, 1.8, 0.1); sb.box('#8a6a46', 0.65, 0.9, -0.02, 0.12, 1.8, 0.1); sign.add(sb.build({}, {cast: true}));
	const board = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.9, 0.07), toon('#a07848')); board.position.set(0, 1.75, 0.075); board.castShadow = true; sign.add(board);
	const front = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), toon('#ffffff', {map: tex(canvas(512, 256)[0])}));   // перерисовывается ниже
	const mkFace = (t1: string, t2: string, size: number) => { const [c, x] = canvas(768, 400); x.fillStyle = '#b08a56'; x.fillRect(0, 0, 768, 400); const q = rng(8);
		for (let i = 0; i < 120; i++) { x.fillStyle = q() > 0.5 ? '#9a7646' : '#c09a66'; x.fillRect(0, q() * 400, 768, 2 + q() * 3); }
		x.fillStyle = '#2a1c10'; x.font = `900 ${size}px Caveat Brush, Neucha, sans-serif`; x.textAlign = 'center'; const L = t1.split('|'); L.forEach((s, i) => x.fillText(s, 384, 140 + i * size * 1.05));
		x.font = `700 40px Neucha, sans-serif`; x.fillText(t2, 384, 360); return tex(c); };
	(front.material as THREE.MeshToonMaterial).map = mkFace('KEEP OFF|THE GRASS', '', 108); front.position.set(0, 1.75, 0.115); sign.add(front);
	const back = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), toon('#ffffff', {map: mkFace('THE CHAMPION|REMAINS IN THE YARD', 'please tell my sister I waited', 62)})); back.rotation.y = PI; back.position.set(0, 1.75, 0.035); sign.add(back);
	k.loc.parts.sign = sign;
	// ---------- каменные домики вдоль дуги до горизонта ----------
	const houses = new Batch(); const roofs = new Batch();
	for (let i = 0; i < 46; i++) { const t = i / 46; const x = 9 + i * 3.4, z = -26 - Math.sin(t * 2.4) * 18 - i * 0.7; const w = 2.2 + (i % 3) * 0.3, h = 1.6 + (i % 4) * 0.12, d = 2.2;
		houses.box(['#a8a39a', '#b4aea2', '#9a958c'][i % 3], x, h / 2, z, w, h, d, (i % 5) * 0.04); roofs.box(['#6a6a74', '#7a6a62'][i % 2], x, h + 0.12, z, w + 0.3, 0.24, d + 0.3, (i % 5) * 0.04); }
	k.add(houses.build({}, {cast: true})); k.add(roofs.build({}, {cast: true}));
	// самый старый домик (крыша плоская, с трубой) — ближе, на нём сидят: x=9,z=-26 уже есть; делаем крупнее отдельно
	const old = new Batch(); old.box('#9a958c', 14, 1.4, -9, 3.6, 2.8, 3.2); old.box('#6a6a74', 14, 2.9, -9, 3.9, 0.22, 3.5); old.box('#8a857c', 14.9, 3.4, -9.4, 0.5, 1.0, 0.5);
	old.box('#6a4a30', 14, 0.9, -7.38, 0.9, 1.5, 0.08); k.add(old.build({}, {cast: true}));
	// ---------- свой купол неба (без городского силуэта): светлый персиково-лавандовый градиент ----------
	{ const [c, x] = canvas(8, 256); const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#aab4dc'); g.addColorStop(0.5, '#dcd0e4'); g.addColorStop(0.78, '#f6dcd0'); g.addColorStop(1, '#fbeede'); x.fillStyle = g; x.fillRect(0, 0, 8, 256);
		const t = tex(c, {repeat: false}); const dm = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 24, 0, PI * 2, 0, PI / 2 + 0.12), new THREE.MeshBasicMaterial({map: t, side: THREE.BackSide, fog: false, depthWrite: false})); dm.renderOrder = -10; noOutline(dm); k.add(dm); }
	// ---------- небо: два солнца, три луны, холмы ----------
	const glowList: any[] = [];
	const glow = (col: string, rad: number, p: number[], op = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(rad, 24, 16), new THREE.MeshBasicMaterial({color: col, fog: false})); m.position.set(p[0], p[1], p[2]); noOutline(m); k.add(m); (glowList as any[]).push(m);
		const h = new THREE.Mesh(new THREE.CircleGeometry(rad * 2.1, 32), new THREE.MeshBasicMaterial({color: col, transparent: true, opacity: 0.22 * op, depthWrite: false, fog: false})); h.position.set(p[0], p[1], p[2] + 0.1); h.lookAt(0, 4, 0); noOutline(h); k.add(h); (glowList as any[]).push(h); };
	glow('#fff4c8', 17, [-120, 95, -400]); glow('#ffd9a0', 13, [70, 70, -400]);
	glow('#e8eeff', 10, [-250, 140, -330], 0.4); glow('#dde6f8', 14, [210, 170, -360], 0.4); glow('#f0e8ff', 7, [20, 190, -320], 0.4);
	const hills = new Batch(); for (let i = 0; i < 12; i++) hills.cyl(['#dfe6dc', '#d2dcd6', '#e6ece0'][i % 3], -260 + i * 52, 6, -170 - (i % 3) * 30, 38 + (i % 4) * 8, 4, 26, 12);
	k.add(hills.build({}, {cast: false}));
	// ---------- корни и тёмная линия (оживают в tick) ----------
	const roots = new THREE.Group(); roots.position.set(0, 0, 0); k.add(roots); k.loc.parts.roots = roots;
	for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; const pts = [0, 1, 2, 3, 4].map((s) => new THREE.Vector3(Math.cos(a) * (1.2 + s * 0.35), Math.max(0, 0.15 + Math.sin(s * 0.9 + i) * 0.5 * s * 0.4), Math.sin(a) * (1.2 + s * 0.35)));
		const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.07, 6), toon('#f4f1e6')); tube.castShadow = true; tube.userData.a = a; roots.add(tube); }
	roots.visible = false;
	const line = new THREE.Mesh(new THREE.BoxGeometry(1, 0.05, 1.1), toon('#14101a')); line.position.set(0, 0.07, -3); line.visible = false; noOutline(line); k.add(line); k.loc.parts.line = line;
	// ---------- ожившая «куча» под полем: показываем в траншее (видна, когда траншея открыта) ----------
	const lump = new THREE.Mesh(new THREE.SphereGeometry(2.4, 24, 16), toon('#b86a7a')); lump.scale.set(1.5, 0.8, 1.2); lump.position.set(0, -2.2, 0); lump.castShadow = true; lump.visible = false; k.add(lump); k.loc.parts.lump = lump;
	const trench = new Batch(); for (const [x, z, w, d] of [[0, -2.2, 6.4, 0.9], [0, 2.2, 6.4, 0.9], [-2.2, 0, 0.9, 4.0], [2.2, 0, 0.9, 4.0]]) trench.box('#3a2a20', x, -0.06, z, w, 0.04, d);
	const trenchG = trench.build({}); trenchG.visible = false; k.add(trenchG); k.loc.parts.trench = trenchG;
	// ---------- tick: складывание, линия, корни, куча ----------
	k.loc.tick = (T) => {
		dirt.visible = rimG.visible = T > 164.2;
		const sd = T < 270 ? Math.min(1, Math.max(0, (T - 257.8) / 7.5)) : T > 480 && T < 495 ? Math.min(1, Math.max(0, (T - 480.4) / 5.0)) : 0; for (let i = 0; i < 4; i++) { const g = glowList[i]; if (!g.userData.y0) g.userData.y0 = g.position.y; g.position.y = g.userData.y0 - sd * (g.userData.y0 + 8); }
		const dk = T > 756.8 ? 1 : 0; for (const g of glowList) { if (!g.material.userData.c0) g.material.userData.c0 = g.material.color.clone(); g.material.color.copy(g.material.userData.c0).multiplyScalar(dk ? 0.05 : 1); }
		const f = Math.min(1, Math.max(0, (T - YARD_FOLD_A) / (YARD_FOLD_B - YARD_FOLD_A))); const e = f * f * (3 - 2 * f);
		halfB.rotation.x = e * Math.PI * 0.985; halfB.position.y = 0.02 + e * 0.0;
		const lg = Math.min(1, Math.max(0, (T - YARD_LINE_A) / (YARD_LINE_B - YARD_LINE_A))); line.visible = lg > 0; line.scale.x = Math.max(0.01, lg * 260); line.position.x = lg * 130;
		const rg = T > 733 && T < 740 ? Math.min(1, (T - 733) / 1.2) : 0; roots.visible = rg > 0; roots.scale.setScalar(Math.max(0.01, rg));
		trenchG.visible = T > 677 && T < 690; lump.visible = trenchG.visible; if (lump.visible) lump.scale.set(1.5 + 0.04 * Math.sin(T * 7), 0.8 + 0.06 * Math.sin(T * 7), 1.2 + 0.04 * Math.sin(T * 7));
	};
});
