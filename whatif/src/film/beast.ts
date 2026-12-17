// Исполинский шестиногий зверь Meridian (мама, с городом на спине) и детёныш Beans.
// Всё процедурно: тело-эллипсоид с рисованной шкурой, шесть ног с ходьбой «треногой» (2-звенная ИК),
// голова с большими глазами (моргают), рот-линия, ноздри, хвост, гребень мха. update(T) двигает ноги/голову/глаза.
import * as THREE from 'three';
import {toon} from '../engine/core';
import {canvas, tex, rng, shade} from '../engine/sets/paint';
import {inkLine, stain, crack, dryBrush} from '../engine/sets/painted';
import {Batch} from '../engine/sets/city';

export type BeastOpts = {
	seed: number;
	/** полуоси тела, м */
	rx: number; ry: number; rz: number;
	/** высота центра тела над землёй (стоя) */
	hip: number;
	skin: string; belly: string; moss?: number; stripe: string;
	/** голова: радиус, относит. к rx; глаза: радиус относит. к голове */
	head: number; eye: number;
	baby?: boolean;
};
export type Beast = {
	g: THREE.Group; o: BeastOpts;
	/** поза в момент T: шаг (циклов в секунду), фаза, подъём головы (рад), взгляд [x,y] -1..1, моргание 0..1, рот 0..1 */
	update: (T: number, p?: {gait?: number; phase?: number; stride?: number; headUp?: number; headYaw?: number; look?: [number, number]; blink?: number; mouth?: number; crouch?: number; bob?: number; roll?: number}) => void;
	/** прикрепить объект к телу (координаты «над землёй», как у backCity) — едет вместе с покачиванием */
	mount: (o: THREE.Object3D) => void;
	body: THREE.Group;
	/** точка на спине (локальные x,z тела) -> высота поверхности спины над землёй */
	backY: (x: number, z: number) => number;
	headPos: () => THREE.Vector3;
	eyePos: (side: number) => THREE.Vector3;
	/** колено ноги i (0 перед, 1 середина, 2 зад), side +1 = левая (+X) */
	kneePos: (i: number, side: number) => THREE.Vector3;
};

function skinTex(o: BeastOpts) {
	const W = 2048, H = 1024; const [c, x] = canvas(W, H); const r = rng(o.seed);
	// v=0 верх спины, v=1 низ брюха
	const g = x.createLinearGradient(0, 0, 0, H);
	g.addColorStop(0, shade(o.skin, -0.08)); g.addColorStop(0.42, o.skin); g.addColorStop(0.62, shade(o.skin, 0.06)); g.addColorStop(0.72, o.belly); g.addColorStop(1, shade(o.belly, 0.05));
	x.fillStyle = g; x.fillRect(0, 0, W, H);
	dryBrush(x, 0, 0, W, H * 0.7, [shade(o.skin, -0.12), shade(o.skin, 0.1), shade(o.skin, -0.2)], 2600, r, {ang: 0, len: 120, th: 10, alpha: 0.12});
	// поперечные полосы-складки по бокам
	for (let i = 0; i < 46; i++) {
		const u = (i / 46) * W + r() * 20; const pts: [number, number][] = [];
		for (let k = 0; k <= 8; k++) pts.push([u + Math.sin(k * 0.9 + i) * 14, H * (0.18 + k * 0.06)]);
		inkLine(x, pts, 3 + r() * 3, r, {col: shade(o.stripe, -0.1), alpha: 0.35, wob: 3});
	}
	for (let i = 0; i < 26; i++) { x.fillStyle = shade(o.stripe, (r() - 0.5) * 0.1); x.globalAlpha = 0.28; x.beginPath(); x.ellipse(r() * W, H * (0.2 + r() * 0.4), 40 + r() * 90, 14 + r() * 26, 0, 0, Math.PI * 2); x.fill(); }
	x.globalAlpha = 1;
	// пятна мха и лишайника на спине
	const moss = o.moss ?? 0;
	for (let i = 0; i < 260 * moss; i++) stain(x, r() * W, H * Math.pow(r(), 1.6) * 0.38, 18 + r() * 60, r() < 0.5 ? '#6f8f4a' : '#8aa35a', 0.45, r);
	for (let i = 0; i < 40; i++) crack(x, r() * W, H * (0.1 + r() * 0.5), 60 + r() * 140, r() * 6.28, 2.2, r);
	// граница брюха тушью
	const pts: [number, number][] = []; for (let k = 0; k <= 64; k++) pts.push([(k / 64) * W, H * 0.69 + Math.sin(k * 1.3) * 6]);
	inkLine(x, pts, 4, r, {col: 'rgba(42,31,46,0.55)', wob: 2});
	// поперечные пластины брюха
	for (let i = 0; i < 70; i++) inkLine(x, [[(i / 70) * W, H * 0.72], [(i / 70) * W + 6, H * 0.98]], 2.5, r, {col: 'rgba(42,31,46,0.28)', wob: 2});
	return tex(c, {repeat: false});
}
function eyeTex(baby: boolean) {
	const S = 512; const [c, x] = canvas(S, S); const r = rng(baby ? 3 : 7);
	x.fillStyle = '#fbf8f0'; x.fillRect(0, 0, S, S);
	// u вокруг, v сверху вниз; зрачок смотрит в +Z = u 0.25? (SphereGeometry: u=0.25 -> -X... подобрано на кадре) — рисуем радужку по центру u=0.75
	const cx = S * 0.75, cy = S * 0.5;
	x.fillStyle = baby ? '#3a2a4a' : '#5a4a2a'; x.beginPath(); x.ellipse(cx, cy, S * 0.16, S * 0.32, 0, 0, Math.PI * 2); x.fill();
	x.fillStyle = baby ? '#6a4a9a' : '#a88a3a'; x.beginPath(); x.ellipse(cx, cy, S * 0.12, S * 0.25, 0, 0, Math.PI * 2); x.fill();
	x.fillStyle = '#17131c'; x.beginPath(); x.ellipse(cx, cy, S * 0.07, S * 0.15, 0, 0, Math.PI * 2); x.fill();
	x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(cx - S * 0.04, cy - S * 0.09, S * 0.03, S * 0.06, 0, 0, Math.PI * 2); x.fill();
	x.beginPath(); x.ellipse(cx + S * 0.035, cy + S * 0.06, S * 0.012, S * 0.025, 0, 0, Math.PI * 2); x.fill();
	inkLine(x, [[cx - S * 0.16, cy - S * 0.3], [cx - S * 0.18, cy], [cx - S * 0.16, cy + S * 0.3]], 3, r, {col: 'rgba(23,19,28,0.6)'});
	return tex(c, {repeat: false});
}

const UP = new THREE.Vector3(0, 1, 0);
function placeLimb(m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) {
	const d = b.clone().sub(a); const L = d.length();
	m.position.copy(a).add(b).multiplyScalar(0.5);
	m.quaternion.setFromUnitVectors(UP, d.normalize());
	m.scale.set(1, L, 1);
}

export function makeBeast(o: BeastOpts): Beast {
	const g = new THREE.Group();
	const skinM = toon('#ffffff', {map: skinTex(o), rim: 0.3});
	const flat = (c: string) => toon(c, {rim: 0.25});
	const bodyG = new THREE.Group(); g.add(bodyG);
	const body = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), skinM); body.scale.set(o.rx, o.ry, o.rz); body.castShadow = true; body.receiveShadow = true;
	body.rotation.y = Math.PI / 2;   // шов UV сбоку-сзади, полосы поперёк длины
	bodyG.add(body);
	// гребень: ряд мшистых бугров по хребту
	const mossM = flat(o.baby ? shade(o.skin, -0.12) : '#7a9a52');
	const nb = o.baby ? 9 : (o as any).crest === false ? 0 : 14;
	for (let i = 0; i < nb; i++) {
		const z = o.rz * (-0.7 + (1.4 * i) / (nb - 1)); const yy = o.ry * Math.sqrt(Math.max(0, 1 - (z / o.rz) ** 2));
		const s = (o.baby ? 0.09 : 0.06) * o.rx * (0.8 + 0.4 * Math.sin(i * 2.1));
		const b = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), mossM); b.scale.set(s * 1.3, s * 0.7, s * 1.6); b.position.set(0, yy - s * 0.2, z); b.castShadow = true; b.receiveShadow = true; bodyG.add(b);
	}
	// хвост: сужающиеся эллипсоиды назад-вниз
	const tail = new THREE.Group(); tail.position.set(0, -o.ry * 0.15, -o.rz * 0.92); bodyG.add(tail);
	for (let i = 0; i < 5; i++) {
		const s = o.rx * (0.42 - i * 0.07); const t = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), skinM);
		t.scale.set(s, s * 0.8, s * 1.8); t.position.set(0, -i * s * 0.35, -i * s * 2.2); t.castShadow = true; t.receiveShadow = true; tail.add(t);
	}
	// шея и голова
	const HR = o.head * o.rx;
	const neck = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), skinM); neck.scale.set(HR * 0.8, HR * 0.8, HR * 1.4); neck.castShadow = true; neck.receiveShadow = true; bodyG.add(neck);
	const headG = new THREE.Group(); bodyG.add(headG);
	const head = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), skinM); head.scale.set(HR * 1.05, HR * 0.86, HR * 1.12); head.rotation.y = Math.PI / 2; head.castShadow = true; head.receiveShadow = true; headG.add(head);
	// морда — чуть светлее, вперёд
	const snout = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), flat(shade(o.belly, -0.04))); snout.scale.set(HR * 0.62, HR * 0.4, HR * 0.5); snout.position.set(0, -HR * 0.4, HR * 0.78); snout.castShadow = true; headG.add(snout);
	// ноздри
	for (const s of [-1, 1]) { const n = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), flat('#4a2a34')); n.scale.set(HR * 0.05, HR * 0.03, HR * 0.03); n.position.set(s * HR * 0.17, -HR * 0.26, HR * 1.25); headG.add(n); }
	// рот: дуга-трубка тушью
	const mouthCurve = new THREE.CatmullRomCurve3([-0.55, -0.3, 0, 0.3, 0.55].map((u) => new THREE.Vector3(u * HR * 0.8, -HR * 0.66 + Math.abs(u) * HR * (o.baby ? 0.2 : 0.08), HR * 1.0 - Math.abs(u) * HR * 0.3)));
	const mouth = new THREE.Mesh(new THREE.TubeGeometry(mouthCurve, 24, HR * 0.025, 6), toon('#2a1f2e')); headG.add(mouth);
	// глаза: белок с радужкой (текстура), веко = сфера цвета кожи, поворот = моргание
	const eyeR = o.eye * HR; const eyeM = toon('#ffffff', {map: eyeTex(!!o.baby), rim: 0.1}); eyeM.userData.celPaint = 0;
	const lidM = toon(shade(o.skin, 0.04), {rim: 0.25});
	const eyes: {g: THREE.Group; ball: THREE.Mesh; lid: THREE.Mesh; lidLo: THREE.Mesh}[] = [];
	for (const s of [-1, 1]) {
		const eg = new THREE.Group(); eg.position.set(s * HR * 0.46, HR * 0.2, HR * 0.84); eg.rotation.y = s * 0.32; headG.add(eg);
		const ball = new THREE.Mesh(new THREE.SphereGeometry(eyeR, 40, 28), eyeM); eg.add(ball);
		const lid = new THREE.Mesh(new THREE.SphereGeometry(eyeR * 1.06, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), lidM); eg.add(lid);
		const lidLo = new THREE.Mesh(new THREE.SphereGeometry(eyeR * 1.05, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), lidM); lidLo.rotation.x = Math.PI; eg.add(lidLo);
		// бровь-валик
		const brow = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), lidM); brow.scale.set(eyeR * 1.1, eyeR * 0.28, eyeR * 0.5); brow.position.set(0, eyeR * 1.1, eyeR * 0.1); eg.add(brow);
		eyes.push({g: eg, ball, lid, lidLo});
	}
	// уши-лопухи
	for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), skinM); e.scale.set(HR * 0.12, HR * 0.38, HR * 0.24); e.position.set(s * HR * 0.92, HR * 0.4, -HR * 0.2); e.rotation.z = -s * 0.8; e.castShadow = true; headG.add(e); }
	// ноги
	const legM = skinM; const footM = flat(shade(o.skin, -0.18)); const clawM = flat('#efe4cc');
	const LR = o.rx * (o.baby ? 0.24 : 0.2);
	type Leg = {hip: THREE.Vector3; up: THREE.Mesh; lo: THREE.Mesh; foot: THREE.Group; knee: THREE.Mesh; side: number; i: number};
	const legs: Leg[] = [];
	const zs = [0.55, 0.02, -0.55];
	for (let i = 0; i < 3; i++) for (const side of [-1, 1]) {
		const hip = new THREE.Vector3(side * o.rx * 0.78, -o.ry * 0.25, zs[i] * o.rz);
		const up = new THREE.Mesh(new THREE.CylinderGeometry(LR * 0.9, LR, 1, 20, 1), legM); up.castShadow = true; up.receiveShadow = true;
		const lo = new THREE.Mesh(new THREE.CylinderGeometry(LR * 0.85, LR * 0.75, 1, 20, 1), legM); lo.castShadow = true; lo.receiveShadow = true;
		const knee = new THREE.Mesh(new THREE.SphereGeometry(LR * 0.95, 20, 14), legM); knee.castShadow = true;
		const foot = new THREE.Group();
		const pad = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), footM); pad.scale.set(LR * 1.35, LR * 0.55, LR * 1.6); pad.position.y = LR * 0.35; pad.castShadow = true; pad.receiveShadow = true; foot.add(pad);
		for (let k = -1; k <= 1; k++) { const cl = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), clawM); cl.scale.set(LR * 0.22, LR * 0.2, LR * 0.32); cl.position.set(k * LR * 0.6, LR * 0.18, LR * 1.45); foot.add(cl); }
		bodyG.add(up, lo, knee); g.add(foot);
		legs.push({hip, up, lo, foot, knee, side, i});
	}
	const backY = (x: number, z: number) => o.hip + o.ry * Math.sqrt(Math.max(0, 1 - (x / o.rx) ** 2 - (z / o.rz) ** 2));
	const update: Beast['update'] = (T, p = {}) => {
		const gait = p.gait ?? 0.25, stride = p.stride ?? o.rz * 0.32, crouch = p.crouch ?? 0;
		const ph = T * gait * Math.PI * 2 + (p.phase ?? 0);
		const bob = Math.abs(Math.sin(ph)) * o.ry * 0.03 * (p.bob ?? 1);
		bodyG.position.set(0, o.hip - crouch * o.hip * 0.35 + bob, 0);
		bodyG.rotation.set(Math.sin(ph * 2) * 0.006 * (p.bob ?? 1), 0, Math.sin(ph) * 0.012 * (p.bob ?? 1) + (p.roll ?? 0));
		// голова
		const hu = p.headUp ?? 0, hy = p.headYaw ?? 0;
		const nb0 = new THREE.Vector3(0, o.ry * 0.25, o.rz * 0.92);
		const hc = new THREE.Vector3(Math.sin(hy) * HR * 1.4, o.ry * 0.45 + Math.sin(hu) * HR * 1.4 + Math.sin(ph * 2 + 0.6) * HR * 0.04, o.rz * 0.92 + HR * 1.25 * Math.cos(hu));
		neck.position.copy(nb0).lerp(hc, 0.45); neck.lookAt(neck.position.clone().add(hc.clone().sub(nb0)).add(bodyG.position));
		neck.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), hc.clone().sub(nb0).normalize());
		headG.position.copy(hc); headG.rotation.set(-hu * 0.6 + Math.sin(ph * 2) * 0.015, hy, 0);
		// глаза: взгляд и моргание
		const lk = p.look ?? [0, 0]; const bl = p.blink ?? 0;
		for (const e of eyes) {
			e.ball.rotation.set(-lk[1] * 0.35, Math.PI + lk[0] * 0.45, 0);
			e.lid.rotation.x = -Math.PI / 2 - 0.25 + bl * (Math.PI / 2 + 0.2) - 0.0;   // открыто: веко запрокинуто назад-вверх
			e.lidLo.rotation.x = Math.PI + 0.9 - bl * 0.15;
		}
		mouth.scale.set(1, 1 + (p.mouth ?? 0) * 2, 1);
		// ноги: треножник (0,3,4 / 1,2,5), стопа по дуге, колено по 2-звенной ИК, наружу-вверх
		const a = o.hip * 0.62, b = o.hip * 0.62;
		for (const L of legs) {
			const tri = (L.i + (L.side > 0 ? 1 : 0)) % 2;
			const f = ph + tri * Math.PI;
			const sw = Math.sin(f); const lift = Math.max(0, Math.cos(f));
			const hipW = L.hip.clone().add(bodyG.position);
			const foot = new THREE.Vector3(L.side * o.rx * 1.05, lift * o.hip * 0.22, L.hip.z + sw * stride * 0.5);
			const d = foot.clone().sub(hipW); const dl = Math.min(d.length(), a + b - 0.001);
			const mid = hipW.clone().add(d.clone().normalize().multiplyScalar(dl * 0.5));
			const h = Math.sqrt(Math.max(0, a * a - (dl / 2) ** 2));
			const out = new THREE.Vector3(L.side, 0.35, (L.i - 1) * 0.6).normalize();
			const perp = out.sub(d.clone().normalize().multiplyScalar(out.dot(d.clone().normalize()))).normalize();
			const knee = mid.clone().add(perp.multiplyScalar(h));
			const hipB = L.hip.clone(); const kneeB = knee.clone().sub(bodyG.position); const footB = foot.clone().sub(bodyG.position);
			placeLimb(L.up, hipB, kneeB); placeLimb(L.lo, kneeB, footB.clone().add(new THREE.Vector3(0, LR * 0.5, 0)));
			L.knee.position.copy(kneeB);
			L.foot.position.copy(foot); L.foot.rotation.set(-sw * 0.25 * lift, 0, 0);
		}
	};
	update(0);
	const headPos = () => headG.getWorldPosition(new THREE.Vector3());
	const eyePos = (s: number) => eyes[s < 0 ? 0 : 1].g.getWorldPosition(new THREE.Vector3());
	const mount = (ob: THREE.Object3D) => { const w = new THREE.Group(); w.position.y = -o.hip; w.add(ob); bodyG.add(w); };
	const kneePos = (i: number, side: number) => { const L = legs.find((l) => l.i === i && l.side === side)!; L.knee.updateMatrixWorld(true); return L.knee.getWorldPosition(new THREE.Vector3()); };
	return {g, o, update, backY, headPos, eyePos, mount, body: bodyG, kneePos};
}

/** город на спине: дома и улицы, следующие изгибу спины. Возвращает группу (в координатах тела, y = над землёй). */
export function backCity(o: BeastOpts, seed: number, mats: Record<string, THREE.Material>, opts: {zFrom?: number; zTo?: number; density?: number} = {}) {
	const r = rng(seed); const b = new Batch();
	const by = (x: number, z: number) => o.hip + o.ry * Math.sqrt(Math.max(0, 1 - (x / o.rx) ** 2 - (z / o.rz) ** 2));
	const z0 = (opts.zFrom ?? -0.82) * o.rz, z1 = (opts.zTo ?? 0.8) * o.rz;
	const step = 9;
	const roofCols = ['#b8584a', '#8a5a6a', '#5a6a8a', '#c98a4a', '#6a8a6a', '#a86a5a'];
	const wallCols = ['#f0e2c8', '#e8c8a8', '#d8d8e0', '#f2d8b8', '#e0c0b8', '#c8d8c8', '#f4ead8'];
	for (let z = z0; z < z1; z += step) {
		for (let x = -o.rx * 0.62; x < o.rx * 0.62; x += step) {
			if (Math.abs(x) < 3.2) { // главная улица по хребту
				continue;
			}
			if (r() > (opts.density ?? 0.82)) { // сквер: деревья
				const y = by(x, z); for (let q = 0; q < 2; q++) b.add('leaf', new THREE.IcosahedronGeometry(1.8 + r(), 1), new THREE.Matrix4().makeTranslation(x + (r() - 0.5) * 4, y + 2 + r(), z + (r() - 0.5) * 4));
				continue;
			}
			const w = 5 + r() * 3, d = 5 + r() * 3, h = 4 + Math.floor(r() * 4) * 3 + (Math.abs(z) < o.rz * 0.25 && r() < 0.25 ? 9 : 0);
			const xx = x + (r() - 0.5) * 1.5, zz = z + (r() - 0.5) * 1.5;
			const y = Math.min(by(xx - w / 2, zz), by(xx + w / 2, zz), by(xx, zz - d / 2), by(xx, zz + d / 2)) - 0.6;
			const wc = wallCols[Math.floor(r() * wallCols.length)];
			const geo = new THREE.BoxGeometry(w, h, d);
			b.add('wall' + wallCols.indexOf(wc), geo, new THREE.Matrix4().makeTranslation(xx, y + h / 2, zz));
			// крыша: двускатная или плоская с баком
			if (r() < 0.6) {
				const roof = new THREE.CylinderGeometry(0.01, w * 0.72, 2.2, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(1, 1, d / w);
				b.add('roof' + Math.floor(r() * roofCols.length), roof, new THREE.Matrix4().makeTranslation(xx, y + h + 1.1, zz));
			} else {
				b.box('#9a8c84', xx, y + h + 0.2, zz, w + 0.4, 0.4, d + 0.4);
				if (r() < 0.35) { b.cyl('#9a6a48', xx, y + h + 2.6, zz, 1.1, 1.1, 2.2, 10); b.cyl('#6e4c3a', xx, y + h + 4.0, zz, 0.05, 1.25, 0.7, 10); for (const [dx, dz] of [[-0.7, -0.7], [0.7, 0.7], [0.7, -0.7], [-0.7, 0.7]]) b.box('#4a3f3c', xx + dx, y + h + 0.8, zz + dz, 0.15, 1.6, 0.15); }
			}
			// окна полосами (тёмные ленты)
			for (let f = 0; f < Math.floor(h / 3); f++) for (const sd of [-1, 1]) b.box('#4a5a7a', xx, y + 1.6 + f * 3, zz + sd * (d / 2 + 0.02), w * 0.8, 1.0, 0.05);
		}
	}
	// улица-хребет: полоса асфальта по спине, фонари
	for (let z = z0; z < z1; z += 3) { const y = by(0, z); b.box('#5d5a68', 0, y - 0.15, z, 6, 0.3, 3.2, 0, -Math.atan2(by(0, z + 1.5) - by(0, z - 1.5), 3)); }
	for (let z = z0; z < z1; z += 18) { const y = by(3.4, z); b.cyl('#3a3a44', 3.4, y + 2.5, z, 0.08, 0.1, 5, 6); b.box('#f4e0a0', 3.0, y + 5, z, 0.8, 0.2, 0.3); }
	const m: Record<string, THREE.Material> = {...mats};
	wallCols.forEach((c, i) => (m['wall' + i] = toon(c, {rim: 0.2})));
	roofCols.forEach((c, i) => (m['roof' + i] = toon(c, {rim: 0.2})));
	m.leaf ??= toon('#6f9a4e');
	return b.build(m, {cast: true});
}
