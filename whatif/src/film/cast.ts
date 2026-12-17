// Каст фильма BEANS. Выполняется при импорте (до создания сцены).
// Герой: 'you' = сейчас (через 1000 дней: стройный, белая футболка, розовые шорты); 'you2' = 999 дней назад (пухлый, оранжевое худи).
import type {HeadDesign} from '../engine/heads';
import type {Look} from '../engine/char';
import type {Shape} from '../engine/cast';
import {ADULTFACE, KIDFACE, LOOKS} from '../engine/char';
import {defineHead, defineLook, restyleHero} from '../kit/cast';

// ---------- герой ----------
restyleHero({
	top: '#f6f3ec', bottom: '#f08aa8', shoes: '#f2efe6', kidShape: undefined,
	outfit: {top: 'tee', topA: '#f6f3ec', topB: '#e0dcd2', topC: '#f08aa8', sleeve: 0.11, hood: undefined as any,
		bottom: 'shorts', botA: '#f08aa8', botB: '#ffffff', botHem: 0.12, shoes: 'sneaker', shoeA: '#f2efe6', shoeB: '#3a8fd6', shoeC: '#ffffff', socks: '#ffffff'},
});
// 999 дней назад: тяжелее (16 лет, 190 фунтов), оранжевое худи, серые треники — второй Char того же облика получает alts[0]
LOOKS.you.alts = [{
	top: '#f08a24', bottom: '#8d8a94', shoes: '#e8e2d6', soft: 1, belly: 1,
	shape: {len: {neck: 1.15}, thick: {neck: 0.9, chest: [1.12, 1.18], spine: [1.3, 1.42], hips: [1.2, 1.24], uarm: 1.1, farm: 1.02, thigh: 1.16, calf: 1.0}, hand: 1.1, foot: 1.04},
	outfit: {top: 'hoodie', topA: '#f08a24', topB: '#fff3dc', topC: '#ffffff', hood: 'draped' as any, stripes: 0, bottom: 'pants', botA: '#8d8a94', botB: '#6f6c78', shoes: 'sneaker', shoeA: '#e8e2d6', shoeB: '#d85a30', shoeC: '#ffffff', sleeve: 0.025, botHem: 0.035, socks: undefined},
}];

// ---------- Dash Mercer: длинное лицо, высокие скулы, квадратный подбородок, бритая голова, усы-подкова ----------
const DASH_HEAD: HeadDesign = {
	key: 'beansDash',
	knots: [[-0.016, 0.058, 0.064, -0.082, 2.3], [-0.004, 0.066, 0.084, -0.081, 2.35], [0.010, 0.071, 0.099, -0.080, 2.3], [0.028, 0.075, 0.106, -0.081, 2.2],
		[0.054, 0.081, 0.108, -0.085, 2.1], [0.082, 0.085, 0.108, -0.091, 2.05], [0.108, 0.086, 0.105, -0.097, 2.0], [0.134, 0.085, 0.100, -0.100, 2.0], [0.154, 0.083, 0.094, -0.100, 2.0]],
	top: 0.236, eyeY: 0.104, eyeX: 0.033, mouthY: 0.034, chinY: 0.002,
	nose: {root: 0.104, tip: 0.058, h: 0.014, w: 0.0125, wing: 0.0034},
	brow: 0.0045, socket: 0.0018, muzzle: 0.0024, cheekbone: 0.0032, chin: 0.0032,
	ear: {y: 0.092, z: -0.012, h: 0.029, s: 1.0},
	hair: {style: 'none'},
	beard: {top: 0.046, bulk: 0.35},
};
// ---------- папа: широкое круглое лицо, мясистый нос, полная короткая борода, кепка ----------
const DAD_HEAD: HeadDesign = {
	key: 'beansDad',
	knots: [[-0.012, 0.066, 0.060, -0.084, 2.1], [0.000, 0.078, 0.082, -0.083, 2.15], [0.012, 0.086, 0.098, -0.083, 2.15], [0.028, 0.091, 0.106, -0.084, 2.1],
		[0.050, 0.093, 0.109, -0.087, 2.05], [0.076, 0.093, 0.108, -0.092, 2.0], [0.100, 0.092, 0.105, -0.097, 2.0], [0.125, 0.090, 0.100, -0.100, 2.0], [0.146, 0.088, 0.095, -0.101, 2.0]],
	top: 0.228, eyeY: 0.098, eyeX: 0.034, mouthY: 0.036, chinY: 0.004,
	nose: {root: 0.100, tip: 0.056, h: 0.017, w: 0.0135, wing: 0.0038},
	brow: 0.004, socket: 0.0015, muzzle: 0.003, cheekPuff: 0.003, cheekbone: 0.0015, chin: 0.002,
	ear: {y: 0.088, z: -0.013, h: 0.031, s: 1.06},
	hair: {style: 'crop'},
	beard: {top: 0.052, bulk: 0.9},
};
// ---------- младший брат, ~8 лет: круглое лицо, вздёрнутый нос, лохматая чёлка ----------
const BRO_HEAD: HeadDesign = {
	key: 'beansBro',
	knots: [[-0.012, 0.056, 0.054, -0.080, 2.0], [0.000, 0.066, 0.073, -0.079, 2.0], [0.012, 0.076, 0.090, -0.080, 2.0], [0.028, 0.085, 0.100, -0.082, 2.05],
		[0.050, 0.092, 0.106, -0.086, 2.05], [0.074, 0.095, 0.107, -0.091, 2.0], [0.098, 0.095, 0.105, -0.096, 2.0], [0.124, 0.093, 0.100, -0.100, 2.0], [0.148, 0.090, 0.094, -0.101, 2.0]],
	top: 0.244, eyeY: 0.088, eyeX: 0.035, mouthY: 0.040, chinY: 0.013,
	nose: {root: 0.086, tip: 0.063, h: 0.007, w: 0.0085, wing: 0.002},
	brow: 0.0006, socket: 0.0008, muzzle: 0.0016, cheekPuff: 0.0045, chin: 0.0014,
	ear: {y: 0.079, z: -0.012, h: 0.027, s: 1.05},
	hair: {style: 'mop', fringeY: 0.112},
};
// ---------- учёный: узкое лицо, длинный нос, залысины-ёжик ----------
const SCI_HEAD: HeadDesign = {
	key: 'beansSci',
	knots: [[-0.012, 0.046, 0.056, -0.078, 2.0], [0.000, 0.054, 0.076, -0.078, 2.0], [0.014, 0.062, 0.093, -0.079, 2.05], [0.032, 0.070, 0.103, -0.081, 2.05],
		[0.058, 0.078, 0.106, -0.086, 2.0], [0.086, 0.082, 0.106, -0.092, 2.0], [0.110, 0.083, 0.103, -0.097, 2.0], [0.136, 0.082, 0.098, -0.100, 2.0], [0.156, 0.080, 0.092, -0.100, 2.0]],
	top: 0.240, eyeY: 0.106, eyeX: 0.031, mouthY: 0.040, chinY: 0.006,
	nose: {root: 0.106, tip: 0.054, h: 0.018, w: 0.0085, wing: 0.0024},
	brow: 0.002, socket: 0.0014, muzzle: 0.0014, cheekbone: 0.0022, chin: 0.0024,
	ear: {y: 0.092, z: -0.012, h: 0.030},
	hair: {style: 'flattop', flatY: 0.21},
};
// ---------- учёная: овальное лицо, пучок ----------
const SCIF_HEAD: HeadDesign = {
	key: 'beansSciF',
	knots: [[-0.012, 0.045, 0.050, -0.074, 2.0], [0.000, 0.053, 0.070, -0.074, 2.0], [0.013, 0.061, 0.087, -0.076, 2.0], [0.032, 0.072, 0.099, -0.079, 2.05],
		[0.056, 0.081, 0.104, -0.085, 2.0], [0.082, 0.086, 0.105, -0.091, 2.0], [0.106, 0.087, 0.103, -0.096, 2.0], [0.130, 0.086, 0.099, -0.099, 2.0], [0.150, 0.084, 0.093, -0.100, 2.0]],
	top: 0.236, eyeY: 0.100, eyeX: 0.034, mouthY: 0.041, chinY: 0.010,
	nose: {root: 0.098, tip: 0.063, h: 0.010, w: 0.0075, wing: 0.002},
	brow: 0.0008, cheekbone: 0.0016, chin: 0.0016, muzzle: 0.0012,
	ear: {y: 0.087, z: -0.012, h: 0.026},
	hair: {style: 'bunback'},
};
// ---------- горожане: «другой конец» (кепка, бакенбарды), соседи с кухни ----------
const TOWN_HEAD: HeadDesign = {
	key: 'beansTown',
	knots: [[-0.014, 0.062, 0.060, -0.083, 2.25], [-0.002, 0.071, 0.082, -0.082, 2.3], [0.010, 0.077, 0.098, -0.081, 2.25], [0.026, 0.081, 0.106, -0.082, 2.15],
		[0.050, 0.084, 0.108, -0.086, 2.1], [0.078, 0.086, 0.107, -0.091, 2.0], [0.102, 0.087, 0.104, -0.097, 2.0], [0.128, 0.086, 0.100, -0.100, 2.0], [0.148, 0.084, 0.095, -0.101, 2.0]],
	top: 0.230, eyeY: 0.099, eyeX: 0.032, mouthY: 0.036, chinY: 0.004,
	nose: {root: 0.100, tip: 0.059, h: 0.015, w: 0.0105, wing: 0.003},
	brow: 0.0035, socket: 0.0016, muzzle: 0.0022, cheekbone: 0.0022, chin: 0.0026,
	ear: {y: 0.088, z: -0.012, h: 0.029},
	hair: {style: 'mop', fringeY: 0.135},
};
const TOWNF_HEAD: HeadDesign = {
	key: 'beansTownF',
	knots: [[-0.012, 0.048, 0.052, -0.075, 2.0], [0.000, 0.057, 0.072, -0.075, 2.0], [0.013, 0.065, 0.088, -0.076, 2.0], [0.031, 0.075, 0.099, -0.079, 2.05],
		[0.054, 0.083, 0.104, -0.084, 2.0], [0.080, 0.087, 0.105, -0.090, 2.0], [0.104, 0.088, 0.103, -0.096, 2.0], [0.130, 0.087, 0.099, -0.099, 2.0], [0.150, 0.085, 0.094, -0.100, 2.0]],
	top: 0.236, eyeY: 0.098, eyeX: 0.034, mouthY: 0.041, chinY: 0.010,
	nose: {root: 0.096, tip: 0.064, h: 0.009, w: 0.0075, wing: 0.002},
	brow: 0.0006, cheekbone: 0.0014, chin: 0.0015, muzzle: 0.0012, cheekPuff: 0.002,
	ear: {y: 0.086, z: -0.012, h: 0.026},
	hair: {style: 'swept', part: 0.4, fringeY: 0.122},
};
for (const d of [DASH_HEAD, DAD_HEAD, BRO_HEAD, SCI_HEAD, SCIF_HEAD, TOWN_HEAD, TOWNF_HEAD]) defineHead(d);

const ATHLETE: Shape = {len: {neck: 0.92, uarm: 1.04, farm: 1.04, thigh: 1.06, calf: 1.06}, thick: {neck: 1.02, chest: [1.08, 1.0], spine: [0.92, 0.9], hips: [0.94, 0.94], uarm: 1.04, farm: 0.98, thigh: 1.04, calf: 0.96, clav: 1.08}, head: 1.02, hand: 1.06};
const BIGDAD: Shape = {len: {neck: 0.8, clav: 1.08}, thick: {neck: 1.25, chest: [1.22, 1.26], spine: [1.34, 1.44], hips: [1.18, 1.2], clav: 1.12, uarm: 1.18, farm: 1.1, thigh: 1.14, calf: 1.04}, head: 1.04, hand: 1.14};
const SLIM: Shape = {len: {neck: 0.92}, thick: {neck: 0.84, chest: [0.88, 0.86], spine: [0.84, 0.84], hips: [0.9, 0.9], uarm: 0.8, farm: 0.82, thigh: 0.84, calf: 0.82}, head: 1.12};
const BOY: Shape = {len: {neck: 0.6, spine: 0.92, chest: 0.92, clav: 0.78, uarm: 0.88, farm: 0.88, thigh: 0.9, calf: 0.9},
	thick: {neck: 0.72, chest: [0.82, 0.84], spine: [0.82, 0.88], hips: [0.86, 0.88], uarm: 0.66, farm: 0.7, thigh: 0.76, calf: 0.72, clav: 0.8}, head: 1.56, hand: 1.04, foot: 1.06};

const dash: Look = {
	skin: '#8a5a3c', skinShade: '#5e3a28', joint: '', top: '#1f4f8a', bottom: '#1d2230', shoes: '#f2c33a', hair: '#17131c', beard: '#17131c', design: 'beansDash',
	shape: ATHLETE, soft: 0.25,
	face: {...ADULTFACE, iris: '#2a1a14', brow: '#17131c', browThick: 1.8, eyeW: 60, eyeH: 40, nose: 1.25, cheekLines: 0.7},
	outfit: {top: 'hoodie', topA: '#1f4f8a', topB: '#f2c33a', topC: '#ffffff', stripes: 1, hood: false, sleeve: 0.06,
		bottom: 'shorts', botA: '#1d2230', botB: '#f2c33a', botHem: 0.1, shoes: 'sneaker', shoeA: '#f2c33a', shoeB: '#1d2230', shoeC: '#ffffff', socks: '#ffffff', bands: '#f2c33a', bandB: '#1f4f8a'},
};
const dad: Look = {
	skin: '#e3a882', skinShade: '#b07050', joint: '', top: '#4f7a5a', bottom: '#3a4458', shoes: '#5a4030', hair: '#5a3a28', beard: '#6a4430', design: 'beansDad',
	shape: BIGDAD, soft: 0.8, belly: 0.8,
	hat: {kind: 'cap', A: '#f2c12e', B: '#2a2a33'},
	face: {...ADULTFACE, iris: '#3a5a6a', brow: '#4a2e1e', browThick: 1.9, nose: 1.35, cheekLines: 0.8},
	outfit: {top: 'tee', topA: '#4f7a5a', topB: '#3e6248', topC: '#f2c12e', chest: 1, sleeve: 0.13, bottom: 'jeans', botA: '#3a4458', shoes: 'sneaker', shoeA: '#5a4030', shoeB: '#3a2a20'},
};
const bro: Look = {
	skin: '#f3cdb0', skinShade: '#c99878', joint: '', top: '#5a7ac8', bottom: '#5a7ac8', shoes: '#e8e2d6', hair: '#6a3a1e', design: 'beansBro',
	shape: BOY, soft: 0.9,
	face: {...KIDFACE, iris: '#4a6a3a', irisLight: '#9ac08a', brow: '#5a3018', freckles: true, cheek: 0.4},
	outfit: {top: 'tee', topA: '#5a7ac8', topB: '#f2d86a', stripes: 0, print: 1, topC: '#f2d86a', bottom: 'pants', botA: '#5a7ac8', botB: '#f2d86a', shoes: 'flat', shoeA: '#e8e2d6'},
};
const sci: Look = {
	skin: '#f0caa8', skinShade: '#c2967a', joint: '', top: '#f4f2ee', bottom: '#4a4a5a', shoes: '#3a3040', hair: '#8a8a96', design: 'beansSci',
	shape: SLIM, soft: 0.7,
	face: {...ADULTFACE, iris: '#3a4a6a', brow: '#6a6a76', glasses: true, nose: 1.3, wrinkles: true},
	outfit: {top: 'cardigan', topA: '#f4f2ee', topB: '#dcd8d0', topC: '#9ab0c8', under: '#9ab0c8', bottom: 'pants', botA: '#4a4a5a', shoes: 'sneaker', shoeA: '#3a3040', shoeB: '#e8e2d6'},
};
const scif: Look = {
	skin: '#c98a62', skinShade: '#985a3e', joint: '', top: '#f4f2ee', bottom: '#2f4a5a', shoes: '#2a2a33', hair: '#2a1c18', base: 'female', design: 'beansSciF',
	shape: {...SLIM, head: 1.14}, soft: 0.8,
	face: {...ADULTFACE, iris: '#2a1a14', brow: '#2a1c18', lashes: 3, cheekLines: 0.2, glasses: true},
	outfit: {top: 'cardigan', topA: '#f4f2ee', topB: '#dcd8d0', topC: '#e07a5a', under: '#e07a5a', bottom: 'pants', botA: '#2f4a5a', shoes: 'flat', shoeA: '#2a2a33'},
};
const town: Look = {
	skin: '#eec3a0', skinShade: '#bf8f70', joint: '', top: '#8a3a3a', bottom: '#2e3550', shoes: '#2a2a33', hair: '#2a2420', design: 'beansTown',
	shape: SLIM, soft: 0.7, hat: {kind: 'beanie', A: '#3a6a8a', B: '#e8e0cc'},
	face: {...ADULTFACE, iris: '#3a2a22', brow: '#2a2420', stubble: '#4a3a30'},
	outfit: {top: 'tee', topA: '#8a3a3a', topB: '#e8e0cc', stripes: 18, bottom: 'jeans', botA: '#2e3550', shoes: 'sneaker', shoeA: '#2a2a33', shoeB: '#e8e0cc'},
	alts: [{skin: '#d29a72', hair: '#1a1614', hat: {kind: 'cap', A: '#d8a030', B: '#3a2a2e'}, outfit: {top: 'hoodie', topA: '#3a6a5a', topB: '#e8e0cc', stripes: 1, hood: false, bottom: 'pants', botA: '#4a4040', shoeA: '#e8e2d6'}}],
};
const townf: Look = {
	skin: '#f2cdb0', skinShade: '#c99a7c', joint: '', top: '#d8a030', bottom: '#3a4a7a', shoes: '#b8485a', hair: '#b5532a', base: 'female', design: 'beansTownF',
	shape: {...SLIM, head: 1.14}, soft: 0.8,
	face: {...ADULTFACE, iris: '#3a6a3a', brow: '#8a3a1a', lashes: 3, cheekLines: 0.2, freckles: true},
	outfit: {top: 'blouse', topA: '#d8a030', topB: '#f4ecd8', sleeve: 0.2, bottom: 'pants', botA: '#3a4a7a', shoes: 'flat', shoeA: '#b8485a'},
	alts: [{skin: '#a86f4a', hair: '#17131c', outfit: {top: 'cardigan', topA: '#7a4a8a', topB: '#5e3a6c', topC: '#f0e6d8', under: '#f0e6d8', bottom: 'jeans', botA: '#2e3550', shoeA: '#efe9dc'}}],
};
defineLook('dash', dash, 'ual1');
defineLook('dad', dad, 'ual1');
defineLook('bro', bro, 'ual1');
defineLook('sci', sci, 'ual1');
defineLook('scif', scif, 'ual2');
defineLook('town', town, 'ual1'); defineLook('town2', town, 'ual1');
defineLook('townf', townf, 'ual1'); defineLook('townf2', townf, 'ual1');
// ---------- герой «в пути» (дни 90–900): постройнел, серая футболка, тёмно-синие беговые шорты (розовые будут только в день 999) ----------
{
	const y = LOOKS.you as Look;
	const mid: Look = {...y, alts: undefined, top: '#9aa0ae', bottom: '#2a3450', shoes: '#f2efe6',
		shape: {thick: {chest: [1.04, 1.06], spine: [1.08, 1.12], hips: [1.06, 1.08], thigh: 1.06}},
		outfit: {...(y.outfit ?? {}), top: 'tee', topA: '#9aa0ae', topB: '#7c8292', topC: '#2a3450', hood: undefined as any, stripes: 0, sleeve: 0.11,
			bottom: 'shorts', botA: '#2a3450', botB: '#f2c33a', botHem: 0.12, shoes: 'sneaker', shoeA: '#f2efe6', shoeB: '#3a8fd6', shoeC: '#ffffff', socks: '#ffffff'}};
	defineLook('you3', mid, 'ual1');
}
