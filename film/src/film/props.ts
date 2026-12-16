// Реквизит фильма кодом: золотая рыбка Банан, круглый аквариум, атлас игральных карт.
import * as THREE from 'three';
import {toon, canvas, tex, rng, inkLine} from '../kit/location';

const PI = Math.PI;

// ---------- стекло / вода: френель, блики «софтбоксов», тушевой край силуэта ----------
const GLASS_VS = `varying vec3 vN; varying vec3 vV; varying vec3 vW;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; vW = (modelMatrix * vec4(position,1.0)).xyz; gl_Position = projectionMatrix * mv; }`;
const GLASS_FS = `uniform vec3 tint; uniform vec3 ink; uniform float base; uniform float fres; uniform float inkT; uniform float hiK; uniform float time;
varying vec3 vN; varying vec3 vV; varying vec3 vW;
void main(){
	vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec3 v = normalize(vV);
	float f = 1.0 - abs(dot(n, v)); float fr = pow(f, 3.2);
	vec3 col = mix(tint, vec3(1.0), fr * 0.3);
	float a = base + fres * fr;
	vec3 rf = reflect(-v, n);
	// два «окна»-софтбокса: прямоугольники с перекладиной
	float w1 = step(abs(rf.x + 0.42), 0.16) * step(abs(rf.y - 0.42), 0.24) * (1.0 - step(abs(rf.y - 0.42), 0.018)) * (1.0 - step(abs(rf.x + 0.42), 0.012));
	float w2 = step(abs(rf.x - 0.55), 0.07) * step(abs(rf.y - 0.25), 0.3);
	float hi = (w1 + 0.6 * w2) * step(0.0, rf.z) * hiK * (gl_FrontFacing ? 1.0 : 0.35);
	col = mix(col, vec3(1.0, 0.99, 0.95), clamp(hi, 0.0, 1.0)); a += hi * 0.75;
	// тушевой контур по силуэту (мультяшное стекло)
	float e = smoothstep(inkT, inkT + 0.02, f) * (gl_FrontFacing ? 1.0 : 0.0);
	col = mix(col, ink, e); a = mix(a, 0.92, e);
	gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
}`;
export function glassMat(o: {tint?: string; base?: number; fres?: number; inkT?: number; hi?: number} = {}) {
	const m = new THREE.ShaderMaterial({vertexShader: GLASS_VS, fragmentShader: GLASS_FS, transparent: true, depthWrite: false, side: THREE.DoubleSide,
		uniforms: {tint: {value: new THREE.Color(o.tint ?? '#d8f0fa')}, ink: {value: new THREE.Color('#17132a')}, base: {value: o.base ?? 0.03}, fres: {value: o.fres ?? 0.55},
			inkT: {value: o.inkT ?? 0.93}, hiK: {value: o.hi ?? 1}, time: {value: 0}}});
	return m;
}

/** реквизит «как персонаж»: без живописного осветления декораций */
export function noLift(o: THREE.Object3D) { o.traverse((x: any) => { if (x.isMesh) for (const m of Array.isArray(x.material) ? x.material : [x.material]) if (m && m.isMeshToonMaterial) m.userData.celPaint = 0; }); }

// ---------- Банан ----------
export type FishRig = {g: THREE.Group; body: THREE.Group; tail: THREE.Object3D; finL: THREE.Object3D; finR: THREE.Object3D; eyeL: THREE.Mesh; eyeR: THREE.Mesh};
let FISH_TEX: {skin: THREE.Texture; fin: THREE.Texture} | null = null;
function fishTex() {
	if (FISH_TEX) return FISH_TEX;
	// кожа: сверху густо-оранжевая, к брюху золотая и кремовая; чешуя дугами, блёстки
	const [c, x] = canvas(512, 256); const r = rng(11);
	const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#d8500a'); g.addColorStop(0.38, '#ff7a14'); g.addColorStop(0.62, '#ffa83a'); g.addColorStop(0.85, '#ffe0a0'); g.addColorStop(1, '#fff2d8');
	x.fillStyle = g; x.fillRect(0, 0, 512, 256);
	for (let row = 0; row < 14; row++) for (let i = 0; i < 34; i++) {
		const cx = i * 15.5 + (row % 2) * 7.7, cy = 18 + row * 16; const l = cy / 256;
		x.strokeStyle = `rgba(${l < 0.6 ? '150,40,0' : '200,120,40'},${0.35 - l * 0.2})`; x.lineWidth = 2.2; x.beginPath(); x.arc(cx, cy, 8.5, 0.15 * PI, 0.85 * PI); x.stroke();
		if (r() < 0.12) { x.fillStyle = 'rgba(255,250,220,0.55)'; x.beginPath(); x.arc(cx + 2, cy + 3, 2.2, 0, 7); x.fill(); }
	}
	// пятнышки «банан» на спине
	for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(255,220,90,0.55)'; x.beginPath(); x.ellipse(40 + r() * 430, 30 + r() * 50, 10 + r() * 14, 6 + r() * 6, r() * 3, 0, 7); x.fill(); }
	const skin = tex(c, {repeat: false});
	// плавник: лучи, прозрачный край
	const [c2, x2] = canvas(256, 256);
	const g2 = x2.createRadialGradient(0, 128, 10, 0, 128, 250); g2.addColorStop(0, 'rgba(240,90,10,1)'); g2.addColorStop(0.55, 'rgba(255,130,30,0.95)'); g2.addColorStop(1, 'rgba(255,190,90,0.85)');
	x2.fillStyle = g2; x2.fillRect(0, 0, 256, 256);
	for (let i = 0; i < 22; i++) { const a = -1.2 + (i / 21) * 2.4; x2.strokeStyle = 'rgba(190,60,0,0.55)'; x2.lineWidth = 2.5; x2.beginPath(); x2.moveTo(0, 128); x2.lineTo(Math.cos(a) * 260, 128 + Math.sin(a) * 260); x2.stroke(); }
	const fin = tex(c2, {repeat: false});
	FISH_TEX = {skin, fin}; return FISH_TEX;
}
export function makeFish(): FishRig {
	const g = new THREE.Group(); const body = new THREE.Group(); g.add(body);
	const T = fishTex();
	const skin = toon('#ffffff', {map: T.skin, rim: 0.6, emissive: new THREE.Color('#7a2800'), emissiveIntensity: 0.5});
	// тело: веретено (lathe вдоль X), с горбиком на спине
	const prof: THREE.Vector2[] = []; for (let i = 0; i <= 16; i++) { const t = i / 16; const rr = Math.sin(Math.pow(t, 0.85) * PI) * 0.042 * (1 - 0.25 * t); prof.push(new THREE.Vector2(Math.max(0.0015, rr), -0.05 + t * 0.105)); }
	const bg = new THREE.LatheGeometry(prof, 28); bg.rotateZ(-PI / 2);
	const b = new THREE.Mesh(bg, skin); b.scale.set(1, 1.05, 0.7); b.castShadow = true; body.add(b);
	const finM = (op = 0.95) => { const m = toon('#ffffff', {map: T.fin, side: THREE.DoubleSide, transparent: true, opacity: op, rim: 0.3}); m.depthWrite = false; return m; };
	// вуалевый хвост: два лепестка с лучами
	const tail = new THREE.Group(); tail.position.set(-0.05, 0.002, 0); body.add(tail);
	for (const sd of [1, -1]) { const ts = new THREE.Shape(); ts.moveTo(0, 0); ts.bezierCurveTo(-0.03, sd * 0.03, -0.07, sd * 0.075, -0.1, sd * 0.06); ts.bezierCurveTo(-0.085, sd * 0.03, -0.075, sd * 0.012, -0.08, sd * 0.002); ts.lineTo(0, 0);
		const geo = new THREE.ShapeGeometry(ts, 12); const uv = geo.attributes.uv; const pos = geo.attributes.position;
		for (let i = 0; i < uv.count; i++) uv.setXY(i, -pos.getX(i) / 0.1, 0.5 + pos.getY(i) / 0.2);
		const tm = new THREE.Mesh(geo, finM(1)); tm.rotation.x = sd * 0.12; tail.add(tm); }
	// спинной плавник (гребень) и анальный
	const sail = (w: number, h: number, y: number, flip: number) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.bezierCurveTo(-w * 0.3, flip * h * 1.2, w * 0.2, flip * h, w / 2, 0); sh.lineTo(-w / 2, 0);
		const geo = new THREE.ShapeGeometry(sh, 10); const uv = geo.attributes.uv; const pos = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, Math.abs(pos.getY(i)) / h, 0.5 + pos.getX(i) / w * 0.5);
		const m = new THREE.Mesh(geo, finM()); m.position.y = y; body.add(m); return m; };
	sail(0.06, 0.03, 0.036, 1); sail(0.025, 0.014, -0.035, -1);
	const fin = (s: number) => { const p = new THREE.Group(); p.position.set(0.014, -0.016, s * 0.025); body.add(p);
		const fs = new THREE.Shape(); fs.moveTo(0, 0); fs.bezierCurveTo(-0.015, -0.02, -0.035, -0.02, -0.04, -0.006); fs.lineTo(0, 0);
		const geo = new THREE.ShapeGeometry(fs, 8); const uv = geo.attributes.uv; const pos = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, -pos.getX(i) / 0.04, 0.5 + pos.getY(i) * 10);
		const m = new THREE.Mesh(geo, finM()); m.rotation.x = s * 0.6; p.add(m); return p; };
	const finL = fin(1), finR = fin(-1);
	// жабры: тонкая дуга
	for (const s of [1, -1]) { const gl = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0013, 4, 16, 1.6), toon('#b8400a')); gl.position.set(0.02, 0.0, s * 0.0255); gl.rotation.set(0, s > 0 ? 0 : PI, PI * 0.7); body.add(gl); }
	// глаза: белок, золотая радужка, зрачок, два блика
	const eyeW = toon('#fdfbf2', {rim: 0}); const iris = new THREE.MeshBasicMaterial({color: '#e0a020'}); const eyeB = new THREE.MeshBasicMaterial({color: '#120e1e'});
	const eye = (s: number) => { const w = new THREE.Mesh(new THREE.SphereGeometry(0.0125, 16, 12), eyeW); w.position.set(0.03, 0.012, s * 0.02); body.add(w);
		const ir = new THREE.Mesh(new THREE.CircleGeometry(0.0085, 18), iris); ir.position.set(0.038, 0.0125, s * 0.0265); ir.rotation.y = s > 0 ? 0.9 : PI - 0.9; body.add(ir);
		const p = new THREE.Mesh(new THREE.SphereGeometry(0.006, 12, 8), eyeB); p.position.set(0.0395, 0.0128, s * 0.0255); body.add(p);
		for (const [dx, dy, rr] of [[0.002, 0.004, 0.0021], [-0.002, -0.002, 0.0011]]) { const hl = new THREE.Mesh(new THREE.SphereGeometry(rr, 6, 4), new THREE.MeshBasicMaterial({color: '#ffffff'})); hl.position.set(0.0425 + dx * 0.5, 0.0135 + dy, s * (0.027 + dx)); hl.layers.set(1); body.add(hl); }
		return p; };
	const eyeL = eye(1), eyeR = eye(-1);
	// губы-бантик
	const lipM = toon('#e0601e'); for (const dy of [0.0035, -0.0035]) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.0055, 0.0024, 6, 14), lipM); l.position.set(0.052, -0.004 + dy * 0.4, 0); l.scale.set(1, 0.55, 1); l.rotation.y = PI / 2; body.add(l); }
	noLift(g);
	return {g, body, tail, finL, finR, eyeL, eyeR};
}
/** поза рыбки: swim — круг по аквариуму; turn — разворот к камере (+Z аквариума); freeze — замерла и смотрит; startle — дёрнулась */
export function setFish(f: FishRig, t: number, mode: 'swim' | 'turn' | 'freeze' | 'startle', k = 1) {
	const R = 0.05;
	let a = t * 1.3, x = Math.cos(a) * R, z = Math.sin(a) * R * 0.8, y = 0.14 + Math.sin(t * 2.1) * 0.012, yaw = -a - PI / 2, wag = Math.sin(t * 14) * 0.5;
	if (mode === 'turn') { const q = Math.min(1, k); x = x * (1 - q); z = z * (1 - q) + 0.03 * q; yaw = yaw * (1 - q) + (-PI / 2) * q; wag = Math.sin(t * 9) * 0.35; }
	if (mode === 'freeze') { x = 0; z = 0.035; y = 0.14; yaw = -PI / 2; wag = 0.02 * Math.sin(t * 3); }
	if (mode === 'startle') { const j = Math.exp(-k * 7); y += 0.04 * j; wag = Math.sin(t * 40) * 0.9 * j + Math.sin(t * 14) * 0.4; }
	f.g.position.set(x, y, z); f.g.rotation.set(0, yaw, 0);
	f.tail.rotation.y = wag; f.finL.rotation.y = 0.3 + 0.3 * Math.sin(t * 9); f.finR.rotation.y = -0.3 - 0.3 * Math.sin(t * 9 + 1);
	f.body.rotation.z = mode === 'freeze' ? 0 : Math.sin(t * 2.1) * 0.12;
}

// ---------- аквариум ----------
const BR = 0.145, BCY = 0.155, WY = 0.235;   // радиус шара, центр, уровень воды
const bowlR = (y: number) => Math.sqrt(Math.max(0, BR * BR - (y - BCY) * (y - BCY)));
function causticTex() {
	const [c, x] = canvas(256, 256); const r = rng(21);
	const g = x.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, 'rgba(160,230,255,0.55)'); g.addColorStop(1, 'rgba(160,230,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
	x.strokeStyle = 'rgba(235,252,255,0.8)'; x.lineWidth = 3; x.lineJoin = 'round';
	for (let i = 0; i < 26; i++) { const cx = 40 + r() * 176, cy = 40 + r() * 176; x.beginPath(); for (let k = 0; k <= 6; k++) { const a = k / 6 * PI * 2; const rr = 12 + r() * 9; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.stroke(); }
	return tex(c, {repeat: false});
}
export type BowlRig = THREE.Group & {userData: {weeds: THREE.Mesh[]; bubbles: THREE.Mesh[]; caust: THREE.Mesh; surf: THREE.Mesh; flakes: THREE.Group}};
export function makeBowl(): THREE.Group {
	const g = new THREE.Group();
	// стекло: профиль «шар на ножке с отогнутым горлышком»
	const pts: THREE.Vector2[] = [new THREE.Vector2(0.0, 0.0), new THREE.Vector2(0.07, 0.0), new THREE.Vector2(0.078, 0.006), new THREE.Vector2(0.072, 0.014)];
	for (let i = 0; i <= 24; i++) { const th = 0.42 + (i / 24) * (PI - 0.42 - 0.66); pts.push(new THREE.Vector2(BR * Math.sin(th), BCY - BR * Math.cos(th))); }
	pts.push(new THREE.Vector2(0.088, 0.284), new THREE.Vector2(0.096, 0.296), new THREE.Vector2(0.1, 0.3));
	const glass = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), glassMat({tint: '#d8f2fb', base: 0.015, fres: 0.32, inkT: 0.955}));
	glass.layers.set(1); glass.renderOrder = 4; g.add(glass); if ((globalThis as any).__NOGLASS) glass.visible = false;
	// толстое дно стекла и кромка горлышка (видимые объёмы)
	const lipT = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.0045, 8, 48), glassMat({tint: '#eaf8ff', base: 0.35, fres: 0.5, inkT: 0.9})); lipT.rotation.x = PI / 2; lipT.position.y = 0.3; lipT.layers.set(1); lipT.renderOrder = 5; g.add(lipT);
	const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.08, 0.014, 32), glassMat({tint: '#cfeaf5', base: 0.18, fres: 0.5, inkT: 0.9})); foot.position.y = 0.007; foot.layers.set(1); foot.renderOrder = 4; g.add(foot);
	// вода: тот же шар, срезанный по уровню, с голубым объёмом
	const wp: THREE.Vector2[] = [new THREE.Vector2(0.0, 0.016)];
	for (let i = 0; i <= 20; i++) { const y = 0.016 + (i / 20) * (WY - 0.016); wp.push(new THREE.Vector2(bowlR(y) * 0.975, y)); }
	const water = new THREE.Mesh(new THREE.LatheGeometry(wp, 48), glassMat({tint: '#3a9ad0', base: 0.06, fres: 0.05, inkT: 2, hi: 0})); water.layers.set(1); water.renderOrder = 2; g.add(water); if ((globalThis as any).__NOGLASS) water.visible = false;
	// поверхность воды: рябь + светлый мениск
	const [sc, sx] = canvas(256, 256); { const r = rng(5); sx.fillStyle = 'rgba(190,235,250,0.35)'; sx.beginPath(); sx.arc(128, 128, 127, 0, 7); sx.fill();
		sx.strokeStyle = 'rgba(255,255,255,0.75)'; sx.lineWidth = 7; sx.beginPath(); sx.arc(128, 128, 122, 0, 7); sx.stroke();
		sx.strokeStyle = 'rgba(255,255,255,0.45)'; sx.lineWidth = 2.5; for (let i = 0; i < 14; i++) { sx.beginPath(); sx.arc(128 + (r() - 0.5) * 120, 128 + (r() - 0.5) * 120, 8 + r() * 30, r() * 6, r() * 6 + 1.6); sx.stroke(); } }
	const surf = new THREE.Mesh(new THREE.CircleGeometry(bowlR(WY) * 0.975, 48), new THREE.MeshBasicMaterial({map: tex(sc, {repeat: false}), transparent: true, depthWrite: false, side: THREE.DoubleSide}));
	surf.rotation.x = -PI / 2; surf.position.y = WY; surf.layers.set(1); surf.renderOrder = 3; g.add(surf);
	// хлопья корма на поверхности
	const flakes = new THREE.Group(); g.add(flakes);
	{ const r = rng(8); for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.004 + r() * 0.003, 5), toon(['#c8642a', '#e8b040', '#7a9a3a'][i % 3], {side: THREE.DoubleSide})); const a = r() * 7, rr = r() * 0.06; f.position.set(Math.cos(a) * rr, WY + 0.001, Math.sin(a) * rr); f.rotation.x = -PI / 2; flakes.add(f); } }
	// дно: пёстрые камешки (инстансы)
	{ const n = 170; const geo = new THREE.IcosahedronGeometry(0.0095, 0); const m = toon('#ffffff', {rim: 0.25, vertexColors: false}); const im = new THREE.InstancedMesh(geo, m, n); const r = rng(14);
		const cols = ['#e8604a', '#f2c040', '#5aa0d8', '#f4ecd8', '#8ac060', '#c070c0', '#f08a2a', '#3a3a48'];
		const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3();
		for (let i = 0; i < n; i++) { const layer = i < 110 ? 0 : 1; const y = 0.024 + layer * 0.012 + r() * 0.006; const rmax = bowlR(y) * 0.9; const a = r() * PI * 2, rr = Math.sqrt(r()) * rmax;
			p.set(Math.cos(a) * rr, y, Math.sin(a) * rr); e.set(r() * 3, r() * 3, r() * 3); q.setFromEuler(e); const s0 = 0.7 + r() * 0.7; sc.set(s0, s0 * 0.7, s0); mm.compose(p, q, sc); im.setMatrixAt(i, mm); im.setColorAt(i, new THREE.Color(cols[Math.floor(r() * cols.length)])); }
		im.castShadow = false; im.receiveShadow = true; g.add(im); }
	// замок: башни, зубцы, арка, флажок
	{ const cg = new THREE.Group(); cg.position.set(-0.045, 0.03, -0.035); g.add(cg); const st = toon('#c8b89a', {rim: 0.3}); const roof = toon('#5a7ab8'); const dark = toon('#2a2230');
		const tw = (x: number, z: number, h: number, r0: number) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(r0, r0 * 1.1, h, 10), st); t.position.set(x, h / 2, z); cg.add(t);
			const c = new THREE.Mesh(new THREE.ConeGeometry(r0 * 1.3, h * 0.5, 10), roof); c.position.set(x, h + h * 0.25, z); cg.add(c);
			const w = new THREE.Mesh(new THREE.BoxGeometry(r0 * 0.6, r0 * 0.9, 0.002), dark); w.position.set(x, h * 0.65, z + r0 + 0.0005); cg.add(w); };
		tw(-0.025, 0, 0.07, 0.014); tw(0.025, 0, 0.055, 0.013); tw(0, -0.018, 0.09, 0.016);
		const wall = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.016), st); wall.position.set(0, 0.0175, 0.004); cg.add(wall);
		for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.008, 0.016), st); m.position.set(-0.018 + i * 0.012, 0.039, 0.004); cg.add(m); }
		const door = new THREE.Mesh(new THREE.CircleGeometry(0.009, 12, 0, PI), dark); door.position.set(0, 0.006, 0.0125); cg.add(door);
		const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.016, 0.01), toon('#e84a3a', {side: THREE.DoubleSide})); fl.position.set(0.008, 0.14, -0.018); cg.add(fl);
		const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.03, 4), dark); pole.position.set(0, 0.13, -0.018); cg.add(pole); }
	// водоросли (качаются)
	const weeds: THREE.Mesh[] = [];
	for (const [x, z, h, col] of [[0.06, -0.02, 0.14, '#3a9a4a'], [0.045, 0.035, 0.11, '#5ab85a'], [-0.075, 0.03, 0.12, '#2e8a5a'], [0.0, -0.075, 0.13, '#4aa04a']] as [number, number, number, string][]) {
		const geo = new THREE.PlaneGeometry(0.018, h, 1, 10); geo.translate(0, h / 2, 0); const pos = geo.attributes.position; const base = Float32Array.from(pos.array as Float32Array);
		for (let i = 0; i < pos.count; i++) { const yy = pos.getY(i) / h; pos.setX(i, pos.getX(i) * (1 - yy * 0.6)); }
		base.set(pos.array as Float32Array);
		const m = new THREE.Mesh(geo, toon(col, {side: THREE.DoubleSide, rim: 0.4})); m.position.set(x, 0.03, z); m.rotation.y = x * 20; m.userData.base = base; m.userData.h = h; g.add(m); weeds.push(m); }
	// пузырьки (поднимаются от замка)
	const bubbles: THREE.Mesh[] = []; const bm = glassMat({tint: '#f0fbff', base: 0.08, fres: 0.8, inkT: 0.85});
	for (let i = 0; i < 12; i++) { const bb = new THREE.Mesh(new THREE.SphereGeometry(0.004 + (i % 3) * 0.002, 10, 8), bm); bb.layers.set(1); bb.renderOrder = 3; g.add(bb); bubbles.push(bb); }
	// каустика на столешнице под шаром
	const caust = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({map: causticTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.35}));
	caust.rotation.x = -PI / 2; caust.position.set(0.05, 0.002, 0.08); caust.layers.set(1); g.add(caust);
	noLift(g);
	g.userData = {weeds, bubbles, caust, surf, flakes};
	return g;
}
/** живое в аквариуме на время t */
export function updateBowl(g: THREE.Group, t: number) {
	const U = g.userData as any; if (!U.weeds) return;
	for (const w of U.weeds as THREE.Mesh[]) { const pos = w.geometry.attributes.position; const base = w.userData.base as Float32Array; const h = w.userData.h;
		for (let i = 0; i < pos.count; i++) { const y = base[i * 3 + 1] / h; pos.setX(i, base[i * 3] + Math.sin(t * 2.2 + y * 3 + w.position.x * 50) * 0.012 * y * y); pos.setZ(i, Math.cos(t * 1.7 + y * 2.5) * 0.008 * y * y); }
		pos.needsUpdate = true; }
	(U.bubbles as THREE.Mesh[]).forEach((b, i) => { const ph = ((t * 0.45 + i / 12) % 1); const y = 0.06 + ph * (WY - 0.07); b.position.set(-0.045 + Math.sin(t * 5 + i) * 0.006 + (i % 3) * 0.004, y, -0.05 + Math.cos(t * 4 + i) * 0.005); b.scale.setScalar(0.7 + ph * 0.6); b.visible = ph < 0.97; });
	U.caust.rotation.z = t * 0.15; (U.caust.material as THREE.MeshBasicMaterial).opacity = 0.3 + 0.08 * Math.sin(t * 2.3);
	U.surf.rotation.z = t * 0.2; U.surf.position.y = WY + Math.sin(t * 3) * 0.0012;
	(U.flakes as THREE.Group).rotation.y = t * 0.12;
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
