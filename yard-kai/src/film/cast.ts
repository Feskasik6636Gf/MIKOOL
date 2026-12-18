// Каст ролика «Yard Kai»: герой (шаровая голова) + 7 своих персонажей. Каждый со своей головой, пропорциями и одеждой.
import {HEAD_DESIGNS} from '../engine/heads';
import {ADULTFACE, TEEN, WOMAN, KIDFACE, LOOKS} from '../engine/char';
import {defineHead, defineLook, restyleHero} from '../kit/cast';

// ---- герой в пижаме (утро, спальня): белая шар-голова остаётся, меняем одежду; детское тело не нужно ----
restyleHero({
	top: '#6a8fd8', bottom: '#46508a', shoes: '#f2efe6', kidShape: undefined,
	outfit: {top: 'tee', topA: '#7fa0e0', topB: '#f2efe6', topC: '#f2c040', print: 1, sleeve: 0.1, bottom: 'pants', botA: '#4a5694', botB: '#7fa0e0', botHem: 0.02, shoes: 'sneaker', shoeA: '#f2efe6', shoeB: '#7fa0e0', socks: '#f2efe6'},
});
// ---- он же на подработке в боулинге: рубашка боулинг-клуба, джинсы, прокатные туфли ----
defineLook('youWork', {
	...LOOKS.you, top: '#2f9a8a', bottom: '#33405e',
	outfit: {top: 'tee', topA: '#2fa896', topB: '#f2efe6', topC: '#d8483a', chest: 1, sleeve: 0.12, bottom: 'jeans', botA: '#33405e', shoes: 'sneaker', shoeA: '#d8483a', shoeB: '#f2efe6', shoeC: '#2a2230', socks: '#f2efe6'},
}, 'ual1');

// ---- киллер: бритая голова, узкая челюсть, тёмные очки, строгий чёрный костюм ----
defineHead({
	...HEAD_DESIGNS.adultM, key: 'ykHitman',
	knots: [[-0.014, 0.052, 0.058, -0.082, 2.3], [-0.002, 0.062, 0.082, -0.081, 2.35], [0.010, 0.072, 0.100, -0.081, 2.3], [0.026, 0.080, 0.108, -0.082, 2.2],
		[0.048, 0.085, 0.110, -0.086, 2.1], [0.074, 0.087, 0.109, -0.091, 2.05], [0.100, 0.088, 0.106, -0.097, 2.0], [0.125, 0.088, 0.102, -0.101, 2.0], [0.148, 0.086, 0.097, -0.102, 2.0]],
	nose: {root: 0.104, tip: 0.056, h: 0.017, w: 0.010, wing: 0.003}, brow: 0.005, socket: 0.002, cheekbone: 0.0035, chin: 0.004,
	hair: {style: 'none'},
});
defineLook('hitman', {
	skin: '#e6b896', skinShade: '#b27c60', joint: '', top: '#1c1c26', bottom: '#1c1c26', shoes: '#14141a', hair: '#2a2a2a', design: 'ykHitman',
	shape: {...TEEN, len: {neck: 0.9}, thick: {...TEEN.thick, chest: [1.0, 0.95], spine: [0.95, 0.95]}, head: 1.08}, soft: 0.5,
	face: {...ADULTFACE, stubble: '#6a5a52', iris: '#1a1a1a', browThick: 1.9, brow: '#2a2a2a'},
	outfit: {top: 'cardigan', topA: '#1c1c26', topB: '#14141a', topC: '#8a1f2a', under: '#f0ece0', sleeve: 0.0, hem: -0.2, bottom: 'pants', botA: '#1c1c26', botB: '#2a2a36', shoes: 'flat', shoeA: '#101014'},
}, 'ual1');

// ---- мама: домашний халат, пучок, наушники ----
defineHead({
	...HEAD_DESIGNS.adultF, key: 'ykMom',
	knots: [[-0.012, 0.047, 0.052, -0.076, 2.0], [0.000, 0.055, 0.072, -0.076, 2.0], [0.014, 0.064, 0.090, -0.078, 2.0], [0.034, 0.075, 0.101, -0.081, 2.0],
		[0.058, 0.083, 0.105, -0.086, 2.0], [0.084, 0.087, 0.106, -0.092, 2.0], [0.108, 0.088, 0.104, -0.097, 2.0], [0.132, 0.087, 0.100, -0.100, 2.0], [0.152, 0.085, 0.095, -0.101, 2.0]],
	top: 0.238, nose: {root: 0.098, tip: 0.060, h: 0.011, w: 0.008, wing: 0.002}, brow: 0.001, cheekbone: 0.002, chin: 0.002,
	hair: {style: 'bunback'},
});
defineLook('mom', {
	skin: '#f0c8a4', skinShade: '#c4906e', joint: '', top: '#b8588a', bottom: '#5a4a6a', shoes: '#c9b8d8', hair: '#6a3a2a', hairHi: '#9a5a3a', base: 'female', design: 'ykMom',
	shape: {...WOMAN, head: 1.14}, soft: 0.9, bun: 'top', bunR: 0.045,
	face: {...ADULTFACE, iris: '#4a3a2a', lashes: 3, cheekLines: 0.2, brow: '#4a2a1a'},
	outfit: {top: 'cardigan', topA: '#c8689a', topB: '#a04878', topC: '#f4e0ec', under: '#f4e8e0', hem: -0.2, bottom: 'pants', botA: '#6a5a7a', shoes: 'flat', shoeA: '#d8c0e0'},
}, 'ual2');

// ---- Эдди: лучший друг, рыжий вихор, веснушки, жёлтая толстовка ----
defineLook('eddie', {
	skin: '#f3d0b0', skinShade: '#c9987a', joint: '', top: '#f0b830', bottom: '#3a4a6a', shoes: '#ffffff', hair: '#c4572a', hairShell: 'mop', design: 'adultMmop',
	shape: {...TEEN, head: 1.22, len: {neck: 0.85}}, soft: 0.8,
	face: {...ADULTFACE, freckles: true, iris: '#3a6a3a', browThick: 1.4},
	outfit: {top: 'hoodie', topA: '#f0b830', topB: '#fff6dc', topC: '#d8483a', stripes: 1, hood: false, bottom: 'jeans', botA: '#3a4a6a', shoes: 'sneaker', shoeA: '#ffffff', shoeB: '#d8483a'},
}, 'ual1');

// ---- дядя: усатый хозяин боулинга, пузо, клетчатая рубашка ----
defineHead({
	...HEAD_DESIGNS.adultM, key: 'ykUncle',
	knots: [[-0.014, 0.066, 0.062, -0.084, 2.15], [-0.002, 0.078, 0.086, -0.084, 2.2], [0.010, 0.085, 0.102, -0.083, 2.25], [0.026, 0.088, 0.110, -0.084, 2.2],
		[0.048, 0.090, 0.113, -0.088, 2.1], [0.074, 0.091, 0.112, -0.093, 2.05], [0.100, 0.091, 0.108, -0.098, 2.0], [0.125, 0.090, 0.104, -0.101, 2.0], [0.148, 0.088, 0.098, -0.102, 2.0]],
	nose: {root: 0.102, tip: 0.054, h: 0.019, w: 0.014, wing: 0.004}, brow: 0.004, cheekbone: 0.002, chin: 0.003,
	hair: {style: 'crop'}, beard: {top: 0.03, bulk: 0.35},
});
defineLook('uncle', {
	skin: '#d9a07a', skinShade: '#a96e50', joint: '', top: '#c4402f', bottom: '#3a3a44', shoes: '#2a2a30', hair: '#8a8a90', beard: '#8a8a90', design: 'ykUncle',
	shape: {...TEEN, len: {neck: 0.8}, thick: {...TEEN.thick, chest: [1.12, 1.2], spine: [1.2, 1.3], hips: [1.05, 1.1]}, head: 1.04}, soft: 0.9, belly: 0.9,
	face: {...ADULTFACE, iris: '#3a2a22', brow: '#7a7a82', cheekLines: 0.9, browThick: 1.8},
	outfit: {top: 'tee', topA: '#c4402f', topB: '#2a2a30', stripes: 8, sleeve: 0.14, hem: -0.12, bottom: 'pants', botA: '#3a3a44', shoes: 'sneaker', shoeA: '#2a2a30', shoeB: '#d8c8a0'},
}, 'ual1');

// ---- Дюк Доусон: огромный тяжеловес, лысый, тяжёлая челюсть, золотые трусы ----
defineHead({
	...HEAD_DESIGNS.shkafAdult, key: 'ykDuke',
	knots: [[-0.014, 0.072, 0.066, -0.086, 2.4], [-0.002, 0.082, 0.090, -0.085, 2.5], [0.010, 0.088, 0.106, -0.084, 2.5], [0.026, 0.090, 0.112, -0.085, 2.4],
		[0.048, 0.090, 0.114, -0.088, 2.2], [0.074, 0.090, 0.112, -0.093, 2.1], [0.100, 0.090, 0.108, -0.098, 2.0], [0.125, 0.089, 0.104, -0.101, 2.0], [0.148, 0.087, 0.098, -0.102, 2.0]],
	nose: {root: 0.104, tip: 0.058, h: 0.014, w: 0.012, wing: 0.003}, brow: 0.006, socket: 0.002, cheekbone: 0.003, chin: 0.005,
	hair: {style: 'none'}, beard: undefined,
});
defineLook('duke', {
	skin: '#c98a62', skinShade: '#8e5a40', joint: '', top: '#d8a820', bottom: '#d8a820', shoes: '#7a1f1f', hair: '#222', design: 'ykDuke',
	shape: {...TEEN, len: {neck: 0.7, clav: 1.15}, thick: {neck: 1.5, chest: [1.5, 1.4], spine: [1.4, 1.35], hips: [1.25, 1.2], uarm: 1.5, farm: 1.35, thigh: 1.3, calf: 1.2, clav: 1.2}, head: 0.94, hand: 1.2}, soft: 0.2,
	face: {...ADULTFACE, iris: '#2a1a14', browThick: 2.0, brow: '#222', cheekLines: 0.8, mouthW: 1.1},
	outfit: {top: 'tank', topA: '#1a1a22', topB: '#d8a820', bottom: 'shorts', botA: '#d8a820', botB: '#1a1a22', botHem: 0.0, shoes: 'sneaker', shoeA: '#7a1f1f', shoeB: '#ffffff'},
}, 'ual1');

// ---- последний соперник Дюка: крупный, потный, в красных перчатках, длинная чёлка ----
defineLook('victim', {
	skin: '#f0c4a0', skinShade: '#c08a68', joint: '', top: '#8a8a96', bottom: '#2f6a9a', shoes: '#dddddd', hair: '#5a3a24', hairShell: 'swept', design: 'adultMspiky',
	shape: {...TEEN, thick: {...TEEN.thick, chest: [1.2, 1.2], spine: [1.2, 1.25], hips: [1.15, 1.15], uarm: 1.1, farm: 1.05}, head: 1.14}, soft: 0.9, belly: 0.6,
	face: {...ADULTFACE, iris: '#3a4a6a', brow: '#5a3a24'},
	outfit: {top: 'tank', topA: '#9a9aa6', topB: '#6a6a76', bottom: 'shorts', botA: '#2f6a9a', botB: '#f2efe6', shoes: 'sneaker', shoeA: '#dddddd', shoeB: '#2f6a9a'},
}, 'ual1');
void KIDFACE;

// ================= полная версия: новые персонажи =================
// ---- Рен: ровесник героя, серебристые волосы, льняная рубаха, босиком (во дворе и в доме — один костюм) ----
defineLook('ren', {
	skin: '#ecc6a2', skinShade: '#b88a68', joint: '', top: '#d9dccd', bottom: '#8c7a5e', shoes: '#d4a888', hair: '#c9cdda', hairHi: '#eef0f6', hairShell: 'swept', design: 'adultMspiky',
	shape: {...TEEN, len: {neck: 0.95}, thick: {...TEEN.thick, chest: [1.0, 0.95]}, head: 1.12}, soft: 0.7,
	face: {...ADULTFACE, iris: '#4a6a7a', brow: '#9a9aa8', browThick: 1.2},
	outfit: {top: 'tee', topA: '#d9dccd', topB: '#bfc4b0', sleeve: 0.1, hem: -0.05, bottom: 'pants', botA: '#8c7a5e', botB: '#6e5e46', botHem: 0.02, shoes: 'flat', shoeA: '#d4a888'},
}, 'ual1');
// ---- старик-стоматолог (Португалия): лысый, белый халат ----
defineLook('dentist', {
	skin: '#e2b894', skinShade: '#aa7e5e', joint: '', top: '#f2f4f6', bottom: '#4a5a6a', shoes: '#222', hair: '#cfcfd4', design: 'ykUncle',
	shape: {...TEEN, len: {neck: 0.85}, thick: {...TEEN.thick, chest: [1.0, 1.05]}, head: 1.04}, soft: 0.9,
	face: {...ADULTFACE, iris: '#3a2a22', brow: '#bdbdc4', cheekLines: 1.0, browThick: 1.5},
	outfit: {top: 'cardigan', topA: '#f2f4f6', topB: '#dfe4ea', topC: '#7ab0d8', under: '#7ab0d8', hem: -0.15, bottom: 'pants', botA: '#4a5a6a', shoes: 'flat', shoeA: '#222'},
}, 'ual1');
// ---- женщина из Огайо ----
defineLook('woman', {
	skin: '#efc9a6', skinShade: '#c0906e', joint: '', top: '#6a9a7a', bottom: '#5a4a6a', shoes: '#c9b8d8', hair: '#c8c8d0', hairHi: '#e8e8ee', base: 'female', design: 'ykMom',
	shape: {...WOMAN, head: 1.14}, soft: 0.9, bun: 'top', bunR: 0.05,
	face: {...ADULTFACE, iris: '#4a3a2a', lashes: 3, cheekLines: 0.6, brow: '#aaaab2'},
	outfit: {top: 'cardigan', topA: '#6a9a7a', topB: '#4a7a5a', topC: '#f4e8d8', under: '#f4e8e0', hem: -0.2, bottom: 'pants', botA: '#5a4a6a', shoes: 'flat', shoeA: '#d8c0e0'},
}, 'ual2');
// ---- девочка из Австралии, 12 лет (масштаб 0.8) ----
defineLook('girl', {
	skin: '#f2cfae', skinShade: '#c79874', joint: '', top: '#f06a8a', bottom: '#3a5a9a', shoes: '#ffffff', hair: '#b8742a', hairHi: '#d89a4a', base: 'female', design: 'ykMom',
	shape: {...WOMAN, head: 1.25}, soft: 0.9,
	face: {...ADULTFACE, iris: '#3a6a8a', lashes: 2, brow: '#8a5a22', freckles: true},
	outfit: {top: 'hoodie', topA: '#f06a8a', topB: '#ffe0e8', topC: '#f2c040', stripes: 0, hood: false, bottom: 'jeans', botA: '#3a5a9a', shoes: 'sneaker', shoeA: '#ffffff', shoeB: '#f06a8a'},
}, 'ual2');
// ---- судья: полосатая рубашка, чёрные брюки ----
defineLook('ref', {
	skin: '#e2b894', skinShade: '#aa7e5e', joint: '', top: '#f4f4f4', bottom: '#1a1a22', shoes: '#111', hair: '#3a2a22', hairShell: 'mop', design: 'adultMmop',
	shape: {...TEEN, head: 1.16}, soft: 0.8,
	face: {...ADULTFACE, iris: '#3a2a22', browThick: 1.3},
	outfit: {top: 'tee', topA: '#f4f4f4', topB: '#1a1a22', stripes: 10, sleeve: 0.16, hem: -0.1, bottom: 'pants', botA: '#1a1a22', shoes: 'flat', shoeA: '#111'},
}, 'ual1');
