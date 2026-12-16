// Каст фильма «1000 дней. Маршрут №9». Выполняется при импорте (до создания сцены).
import type {Look} from '../engine/char';
import type {HeadDesign} from '../engine/heads';
import {ADULTFACE, KIDFACE, TEEN, WOMAN} from '../engine/char';
import {defineHead, defineLook, restyleHero} from '../kit/cast';

// Герой: шаровая голова без изменений; горчичное худи с синей полосой, тёмно-синие брюки, красные кеды
restyleHero({top: '#d23a35', bottom: '#2b3352', shoes: '#f4ecd8',
	outfit: {top: 'hoodie', topA: '#d23a35', topB: '#f4ecd8', topC: '#2f4f8f', stripes: 1, bottom: 'pants', botA: '#2b3352', botB: '#d23a35',
		shoes: 'sneaker', shoeA: '#f4ecd8', shoeB: '#d23a35', socks: '#f4ecd8'}});

// Чемпион: длинное узкое лицо, острый подбородок, высокие скулы, зачёс набок
const CHAMP_HEAD: HeadDesign = {
	key: 'champHead',
	knots: [[-0.012, 0.040, 0.048, -0.074, 2.0], [0.000, 0.049, 0.068, -0.075, 2.05], [0.014, 0.059, 0.088, -0.077, 2.1], [0.034, 0.069, 0.100, -0.080, 2.1],
		[0.058, 0.077, 0.104, -0.085, 2.05], [0.084, 0.081, 0.104, -0.091, 2.0], [0.110, 0.082, 0.102, -0.096, 2.0], [0.134, 0.081, 0.098, -0.099, 2.0], [0.156, 0.079, 0.093, -0.100, 2.0]],
	top: 0.248, eyeY: 0.108, eyeX: 0.031, mouthY: 0.040, chinY: 0.004,
	nose: {root: 0.106, tip: 0.060, h: 0.017, w: 0.0085, wing: 0.0025},
	brow: 0.003, socket: 0.0016, muzzle: 0.0012, cheekbone: 0.003, chin: 0.0032,
	ear: {y: 0.094, z: -0.012, h: 0.030},
	hair: {style: 'mop', fringeY: 0.17},
};
// Ведущий: широкая квадратная челюсть, мясистый нос, высокий плоский кок
const HOST_HEAD: HeadDesign = {
	key: 'hostHead',
	knots: [[-0.014, 0.070, 0.068, -0.086, 2.25], [-0.002, 0.080, 0.090, -0.085, 2.35], [0.010, 0.086, 0.106, -0.084, 2.35], [0.026, 0.088, 0.112, -0.085, 2.25],
		[0.048, 0.089, 0.113, -0.088, 2.15], [0.074, 0.089, 0.111, -0.092, 2.05], [0.100, 0.089, 0.108, -0.097, 2.0], [0.125, 0.088, 0.103, -0.100, 2.0], [0.148, 0.085, 0.097, -0.101, 2.0]],
	top: 0.236, eyeY: 0.100, eyeX: 0.034, mouthY: 0.036, chinY: 0.002,
	nose: {root: 0.100, tip: 0.054, h: 0.019, w: 0.014, wing: 0.004},
	brow: 0.004, socket: 0.0014, muzzle: 0.003, cheekbone: 0.002, chin: 0.004, cheekPuff: 0.003,
	ear: {y: 0.088, z: -0.012, h: 0.031, s: 1.05},
	hair: {style: 'flattop', flatY: 0.262},
};
// Оператор: круглое лицо, нос-картошка, щетина (под бини)
const CAM_HEAD: HeadDesign = {
	key: 'camHead',
	knots: [[-0.012, 0.058, 0.060, -0.080, 2.0], [0.000, 0.068, 0.082, -0.080, 2.05], [0.014, 0.077, 0.099, -0.081, 2.05], [0.032, 0.083, 0.107, -0.083, 2.0],
		[0.056, 0.086, 0.109, -0.087, 2.0], [0.082, 0.087, 0.108, -0.092, 2.0], [0.106, 0.087, 0.105, -0.097, 2.0], [0.130, 0.086, 0.100, -0.100, 2.0], [0.150, 0.083, 0.094, -0.101, 2.0]],
	top: 0.232, eyeY: 0.098, eyeX: 0.033, mouthY: 0.038, chinY: 0.004,
	nose: {root: 0.098, tip: 0.058, h: 0.017, w: 0.014, wing: 0.004},
	brow: 0.002, muzzle: 0.002, cheekPuff: 0.004, chin: 0.002,
	ear: {y: 0.088, z: -0.012, h: 0.030},
	hair: {style: 'crop'},
};
// Охранник: тяжёлая челюсть, низкий лоб, ёжик
const GUARD_HEAD: HeadDesign = {
	key: 'guardHead',
	knots: [[-0.016, 0.074, 0.070, -0.088, 2.35], [-0.004, 0.084, 0.092, -0.087, 2.4], [0.010, 0.089, 0.108, -0.086, 2.4], [0.026, 0.091, 0.114, -0.087, 2.3],
		[0.048, 0.091, 0.115, -0.089, 2.2], [0.074, 0.090, 0.112, -0.093, 2.1], [0.098, 0.089, 0.108, -0.097, 2.0], [0.120, 0.087, 0.102, -0.100, 2.0], [0.140, 0.084, 0.095, -0.100, 2.0]],
	top: 0.222, eyeY: 0.096, eyeX: 0.033, mouthY: 0.034, chinY: 0.0,
	nose: {root: 0.098, tip: 0.056, h: 0.016, w: 0.012, wing: 0.0035},
	brow: 0.006, socket: 0.002, muzzle: 0.003, cheekbone: 0.0025, chin: 0.005,
	ear: {y: 0.086, z: -0.012, h: 0.030, s: 1.05},
	hair: {style: 'crop'},
};
// Зрительница: мягкое овальное лицо, пучок сзади
const FANA_HEAD: HeadDesign = {
	key: 'fanAHead',
	knots: [[-0.012, 0.046, 0.052, -0.075, 2.0], [0.000, 0.055, 0.072, -0.075, 2.0], [0.014, 0.064, 0.090, -0.077, 2.0], [0.034, 0.074, 0.101, -0.080, 2.0],
		[0.058, 0.082, 0.105, -0.085, 2.0], [0.084, 0.086, 0.105, -0.091, 2.0], [0.108, 0.086, 0.102, -0.096, 2.0], [0.132, 0.085, 0.098, -0.099, 2.0], [0.152, 0.082, 0.093, -0.100, 2.0]],
	top: 0.236, eyeY: 0.100, eyeX: 0.033, mouthY: 0.040, chinY: 0.006,
	nose: {root: 0.098, tip: 0.062, h: 0.011, w: 0.008, wing: 0.002},
	brow: 0.0008, muzzle: 0.0012, cheekPuff: 0.002, chin: 0.0016,
	ear: {y: 0.088, z: -0.012, h: 0.027},
	hair: {style: 'bunback'},
};
// Мальчик-зритель: детское круглое лицо, «шапка» волос
const FANB_HEAD: HeadDesign = {
	key: 'fanBHead',
	knots: [[-0.010, 0.050, 0.054, -0.074, 2.0], [0.002, 0.060, 0.074, -0.074, 2.0], [0.016, 0.070, 0.092, -0.076, 2.0], [0.034, 0.079, 0.102, -0.079, 2.0],
		[0.056, 0.085, 0.106, -0.084, 2.0], [0.082, 0.088, 0.106, -0.090, 2.0], [0.106, 0.088, 0.103, -0.095, 2.0], [0.130, 0.087, 0.099, -0.098, 2.0], [0.150, 0.084, 0.094, -0.099, 2.0]],
	top: 0.238, eyeY: 0.092, eyeX: 0.034, mouthY: 0.042, chinY: 0.012,
	nose: {root: 0.090, tip: 0.066, h: 0.008, w: 0.0075, wing: 0.0018},
	brow: 0.0005, cheekPuff: 0.006, chin: 0.0012,
	ear: {y: 0.082, z: -0.012, h: 0.026},
	hair: {style: 'mop', fringeY: 0.125},
};
// Пожилой фанат: длинный нос, впалые щёки, лысина с венчиком (crop низко)
const FANC_HEAD: HeadDesign = {
	key: 'fanCHead',
	knots: [[-0.012, 0.050, 0.056, -0.078, 2.1], [0.000, 0.060, 0.076, -0.078, 2.1], [0.014, 0.068, 0.092, -0.079, 2.05], [0.034, 0.075, 0.101, -0.082, 2.0],
		[0.058, 0.081, 0.104, -0.087, 2.0], [0.084, 0.084, 0.104, -0.092, 2.0], [0.108, 0.085, 0.102, -0.097, 2.0], [0.132, 0.084, 0.098, -0.100, 2.0], [0.152, 0.081, 0.093, -0.101, 2.0]],
	top: 0.236, eyeY: 0.104, eyeX: 0.032, mouthY: 0.038, chinY: 0.004,
	nose: {root: 0.104, tip: 0.054, h: 0.019, w: 0.010, wing: 0.003},
	brow: 0.003, socket: 0.002, cheekbone: 0.003, chin: 0.003,
	ear: {y: 0.090, z: -0.012, h: 0.033, s: 1.1},
	hair: {style: 'crop'},
};
for (const d of [CHAMP_HEAD, HOST_HEAD, CAM_HEAD, GUARD_HEAD, FANA_HEAD, FANB_HEAD, FANC_HEAD]) defineHead(d);

const champ: Look = {
	skin: '#f0cfb4', skinShade: '#c29a82', joint: '', top: '#23305a', bottom: '#5a5a66', shoes: '#2a2228', hair: '#2a1e24', design: 'champHead',
	shape: {len: {neck: 1.05, spine: 1.04, thigh: 1.04, calf: 1.04}, thick: {neck: 0.78, chest: [0.86, 0.82], spine: [0.8, 0.8], hips: [0.88, 0.88], uarm: 0.76, farm: 0.78, thigh: 0.8, calf: 0.78}, head: 1.1},
	soft: 0.5,
	face: {...ADULTFACE, browThick: 1.3, browArch: 0.5, eyeW: 58, eyeH: 36, nose: 1.1, cheekLines: 0.4, iris: '#3a4a6a', brow: '#2a1e24', lowerLid: 0.5, lashes: 1},
	outfit: {top: 'cardigan', topA: '#23305a', topB: '#c9a23a', topC: '#e8c860', under: '#f2efe8', sleeve: 0.02, bottom: 'pants', botA: '#5a5a66', botB: '#4a4a56',
		shoes: 'sneaker', shoeA: '#2a2228', shoeB: '#c9a23a'},
};
const host: Look = {
	skin: '#e2ad88', skinShade: '#b07a5c', joint: '', top: '#1f6a70', bottom: '#1e1a24', shoes: '#1e1a24', hair: '#3a2420', design: 'hostHead',
	shape: {len: {neck: 0.8}, thick: {neck: 1.15, chest: [1.16, 1.2], spine: [1.24, 1.32], hips: [1.14, 1.16], uarm: 1.05, farm: 1.0, thigh: 1.08, calf: 1.0}, head: 1.04, hand: 1.08},
	soft: 0.8, belly: 0.8,
	face: {...ADULTFACE, browThick: 1.9, eyeW: 62, eyeH: 42, nose: 1.35, cheekLines: 0.7, iris: '#4a2e22', brow: '#3a2420'},
	outfit: {top: 'cardigan', topA: '#1f6a70', topB: '#d8b048', topC: '#f0d070', under: '#f4f0e8', bottom: 'pants', botA: '#1e1a24', shoes: 'flat', shoeA: '#1e1a24'},
};
const cam1: Look = {
	skin: '#c98e6a', skinShade: '#9a6248', joint: '', top: '#6c7280', bottom: '#2e3440', shoes: '#3a3a40', hair: '#2a2220', design: 'camHead',
	shape: {...TEEN, thick: {...TEEN.thick, chest: [1.0, 1.02], spine: [1.04, 1.08]}, head: 1.12}, soft: 0.7, belly: 0.5,
	hat: {kind: 'beanie', A: '#d27a2e', B: '#f0e0c0'},
	face: {...ADULTFACE, iris: '#3a2a22', brow: '#2a2220', stubble: '#3a2a26', cheekLines: 0.5},
	outfit: {top: 'hoodie', topA: '#6c7280', topB: '#e8e4da', topC: '#d27a2e', stripes: 0, hood: true, bottom: 'jeans', botA: '#2e3440', shoes: 'sneaker', shoeA: '#3a3a40', shoeB: '#e8e4da'},
};
const guard: Look = {
	skin: '#8a5a40', skinShade: '#64402e', joint: '', top: '#1e1e26', bottom: '#2a2a34', shoes: '#141418', hair: '#141016', design: 'guardHead',
	shape: {len: {neck: 0.8, clav: 1.15}, thick: {neck: 1.35, chest: [1.32, 1.26], spine: [1.28, 1.22], hips: [1.12, 1.12], uarm: 1.38, farm: 1.3, thigh: 1.18, calf: 1.1}, head: 0.98, hand: 1.2},
	soft: 0.4, hat: {kind: 'cap', A: '#1e1e26', B: '#e8c860'},
	face: {...ADULTFACE, browThick: 2.0, eyeW: 56, eyeH: 36, nose: 1.25, iris: '#2a1a12', brow: '#141016'},
	outfit: {top: 'tee', topA: '#1e1e26', topB: '#e8c860', topC: '#e8c860', sleeve: 0.12, chest: 1, bottom: 'pants', botA: '#2a2a34', shoes: 'sneaker', shoeA: '#141418', shoeB: '#2a2a34'},
};
const fanA: Look = {
	skin: '#f2c9a8', skinShade: '#c69878', joint: '', top: '#4f7a5a', bottom: '#3a3448', shoes: '#4a3038', hair: '#8a4a2a', base: 'female', design: 'fanAHead',
	shape: {...WOMAN}, soft: 0.85,
	face: {...ADULTFACE, lashes: 3, browThick: 1.1, nose: 0.9, cheekLines: 0.3, iris: '#4a6a3a', brow: '#6a3a22'},
	outfit: {top: 'cardigan', topA: '#4f7a5a', topB: '#3e6248', topC: '#f0e0c0', under: '#f4e6d0', bottom: 'pants', botA: '#3a3448', shoes: 'flat', shoeA: '#4a3038'},
};
const fanB: Look = {
	skin: '#e8b892', skinShade: '#ba8a6a', joint: '', top: '#3d78b8', bottom: '#2e3550', shoes: '#efe9dc', hair: '#2a1a14', design: 'fanBHead',
	shape: {len: {neck: 0.66, spine: 0.95, chest: 0.94, clav: 0.82, uarm: 0.92, farm: 0.92, thigh: 0.95, calf: 0.95},
		thick: {neck: 0.7, chest: [0.8, 0.8], spine: [0.78, 0.82], hips: [0.84, 0.86], uarm: 0.66, farm: 0.7, thigh: 0.74, calf: 0.72, clav: 0.82}, head: 1.45},
	soft: 0.9,
	face: {...KIDFACE, iris: '#3a2a1a'},
	outfit: {top: 'tee', topA: '#3d78b8', topB: '#f0e6d8', stripes: 18, bottom: 'shorts', botA: '#2e3550', shoes: 'sneaker', shoeA: '#efe9dc', shoeB: '#3d78b8', socks: '#f0e6d8'},
};
const fanC: Look = {
	skin: '#eabf9e', skinShade: '#ba8e70', joint: '', top: '#a8763a', bottom: '#4a4a52', shoes: '#3a2a22', hair: '#d8d8e0', hairHi: '#f4f4fa', design: 'fanCHead',
	shape: {len: {neck: 0.85, spine: 0.94}, thick: {chest: [0.94, 0.96], spine: [1.0, 1.06], hips: [1.0, 1.0], uarm: 0.82, farm: 0.82, thigh: 0.86, calf: 0.82}, head: 1.08},
	soft: 0.9, belly: 0.6,
	face: {...ADULTFACE, wrinkles: true, browThick: 1.4, brow: '#c8c8d0', iris: '#5a6a7a', nose: 1.3},
	outfit: {top: 'cardigan', topA: '#a8763a', topB: '#8a5e2c', topC: '#e8d8b8', under: '#e8e0d0', bottom: 'pants', botA: '#4a4a52', shoes: 'flat', shoeA: '#3a2a22'},
};
defineLook('champ', champ); defineLook('host', host); defineLook('cam1', cam1);
defineLook('guard', guard); defineLook('fanA', fanA); defineLook('fanB', fanB); defineLook('fanC', fanC);
