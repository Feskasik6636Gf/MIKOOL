// Каст «A Thousand Days with Death»: герой (шаровая голова), Смерть, Джун (сестра, 8 лет).
import {HEAD_DESIGNS} from '../engine/heads';
import {ADULTFACE, TEEN, WOMAN, LOOKS} from '../engine/char';
import {defineHead, defineLook, restyleHero} from '../kit/cast';

// ---- герой: бирюзовая толстовка, джинсы, белые кроссовки (носки видны, когда нет ботинка) ----
restyleHero({
	top: '#2f9a8a', bottom: '#33405e', shoes: '#f2efe6', kidShape: undefined,
	outfit: {top: 'hoodie', topA: '#2fa896', topB: '#f2efe6', topC: '#f2c040', stripes: 0, hood: false, sleeve: 0.1, bottom: 'jeans', botA: '#33405e', shoes: 'sneaker', shoeA: '#f2efe6', shoeB: '#d8483a', socks: '#f2efe6'},
});

// ---- Смерть: очень высокий, бледный, узкая длинная голова, глубокие глазницы, чёрное длинное пальто ----
defineHead({
	...HEAD_DESIGNS.adultM, key: 'tdDeath',
	knots: [[-0.014, 0.050, 0.056, -0.082, 2.3], [-0.002, 0.060, 0.080, -0.081, 2.35], [0.010, 0.070, 0.098, -0.081, 2.3], [0.026, 0.078, 0.106, -0.082, 2.2],
		[0.048, 0.083, 0.108, -0.086, 2.1], [0.074, 0.085, 0.107, -0.091, 2.05], [0.100, 0.086, 0.104, -0.097, 2.0], [0.125, 0.086, 0.100, -0.101, 2.0], [0.148, 0.084, 0.095, -0.102, 2.0]],
	nose: {root: 0.104, tip: 0.054, h: 0.015, w: 0.009, wing: 0.003}, brow: 0.008, socket: 0.006, cheekbone: 0.006, chin: 0.004,
	hair: {style: 'none'},
});
defineLook('death', {
	skin: '#dcd9cf', skinShade: '#9a98a0', joint: '', top: '#17171d', bottom: '#17171d', shoes: '#101014', hair: '#222', design: 'tdDeath',
	shape: {...TEEN, len: {neck: 1.15, spine: 1.08, thigh: 1.12, calf: 1.12}, thick: {...TEEN.thick, chest: [0.95, 0.9], spine: [0.9, 0.9], uarm: 0.9, farm: 0.9}, head: 1.02}, soft: 0.5,
	face: {...ADULTFACE, iris: '#9ad0e8', brow: '#3a3a44', browThick: 1.1, cheekLines: 0.7},
	outfit: {top: 'cardigan', topA: '#17171d', topB: '#101014', topC: '#5a5a66', under: '#2a2a34', sleeve: 0.0, hem: -0.45, bottom: 'pants', botA: '#17171d', botB: '#101014', shoes: 'flat', shoeA: '#101014'},
}, 'ual1');

// ---- Джун: 8 лет, без двух передних зубов, рыжая, купальник под жёлтой толстовкой, мокрые волосы ----
defineLook('june', {
	skin: '#f4d2b2', skinShade: '#c99a76', joint: '', top: '#f2c040', bottom: '#3a5a9a', shoes: '#ffffff', hair: '#b8742a', hairHi: '#d89a4a', base: 'female', design: 'adultFbun',
	shape: {...WOMAN, head: 1.3}, soft: 0.9,
	face: {...ADULTFACE, iris: '#3a6a8a', lashes: 2, brow: '#8a5a22', freckles: true},
	outfit: {top: 'hoodie', topA: '#f2c040', topB: '#fff0c0', topC: '#f06a8a', stripes: 0, hood: false, bottom: 'jeans', botA: '#3a5a9a', shoes: 'sneaker', shoeA: '#ffffff', shoeB: '#f06a8a'},
}, 'ual2');
void LOOKS;
