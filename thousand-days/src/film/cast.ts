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


const cp = (base: string, o: any) => ({...(LOOKS as any)[base], ...o, outfit: {...((LOOKS as any)[base].outfit ?? {}), ...(o.outfit ?? {})}});
// Пип: скелет размером с малыша (костяной цвет, рёбра полосками, чёрные дырки-глаза)
defineLook('pip', cp('kidA', {skin: '#ece5d2', skinShade: '#b8b09a', hair: '#ece5d2', hairShell: undefined, hairStyle: 'none', backpack: undefined,
	outfit: {top: 'tee', topA: '#ece5d2', topB: '#8a8472', topC: '#8a8472', stripes: 10, bottom: 'shorts', botA: '#ece5d2', botB: '#ece5d2', shoes: 'sneaker', shoeA: '#ece5d2', shoeB: '#ece5d2', socks: '#ece5d2'}}), 'ual2');
// Артур Белл: паромщик, седой, борода, длинный серо-синий плащ
defineLook('arthur', cp('crowd1', {skin: '#e4c6a8', hair: '#d6d6e2', hairStyle: 'mop', hairShell: 'mop', beard: '#cfd0d8', beardStyle: 'full', design: 'adultMmop',
	outfit: {top: 'cardigan', topA: '#3a4658', topB: '#2a3342', topC: '#8a8a92', under: '#6a7080', hem: -0.38, sleeve: 0.0, bottom: 'pants', botA: '#2a3342', shoes: 'flat', shoeA: '#2a2a2e'}}), 'ual1');
// невеста
defineLook('bride', cp('june', {top: '#f6f1ea', bottom: '#f6f1ea', hair: '#2a1e1a', hairHi: '#4a3a30', shape: {...WOMAN, head: 1.16}, face: {...ADULTFACE, iris: '#4a3a2a', lashes: 3, brow: '#2a1e1a'},
	outfit: {top: 'tee', topA: '#f6f1ea', topB: '#f6f1ea', topC: '#e8d8c8', chest: 1, bottom: 'longskirt', botA: '#f6f1ea', botB: '#e8dcd0', botHem: 0.0, shoes: 'flat', shoeA: '#f6f1ea'}}), 'ual2');
// девочка в оранжевых нарукавниках
defineLook('girl', cp('june', {hair: '#3a2418', hairHi: '#5a3a28', skin: '#e6b890', outfit: {top: 'tee', topA: '#6ab0d8', topB: '#ffffff', topC: '#ffffff', stripes: 0, bottom: 'shorts', botA: '#6ab0d8', shoes: 'sneaker', shoeA: '#ffffff', shoeB: '#ffffff'}}), 'ual2');
// дедушка в белом фартуке
defineLook('grandpa', cp('crowd1', {skin: '#d9a888', hair: '#e6e6ee', hairStyle: 'mop', hairShell: 'mop', design: 'adultMmop', beard: undefined,
	outfit: {top: 'tee', topA: '#f4f1ea', topB: '#f4f1ea', stripes: 0, sleeve: 0.17, bottom: 'pants', botA: '#4a4a56', shoes: 'flat', shoeA: '#2a2a2e'}}), 'ual1');
// мойщик окон, водитель, парамедики
defineLook('cleaner', cp('crowd2', {top: '#e8782a', outfit: {top: 'hoodie', topA: '#e8782a', topB: '#e8c02a', topC: '#e8c02a', stripes: 0, hood: false, bottom: 'pants', botA: '#3a4a6a', shoes: 'sneaker', shoeA: '#2a2a33', shoeB: '#e8782a'}}), 'ual1');
defineLook('driver', cp('crowd4', {skin: '#e0b08c', hair: '#5a4a3a', outfit: {top: 'hoodie', topA: '#6a6a72', topB: '#d8d8de', topC: '#d8d8de', stripes: 0, hood: false, bottom: 'jeans', botA: '#2b3550', shoes: 'sneaker', shoeA: '#2a2a33', shoeB: '#2a2a33'}}), 'ual1');
defineLook('medic1', cp('crowd2', {top: '#2f8a5a', outfit: {top: 'tee', topA: '#2f8a5a', topB: '#d8e8d8', stripes: 0, bottom: 'pants', botA: '#243a34', shoes: 'sneaker', shoeA: '#2a2a33', shoeB: '#2a2a33'}}), 'ual1');
defineLook('medic2', cp('crowd3', {top: '#2f8a5a', outfit: {top: 'tee', topA: '#2f8a5a', topB: '#d8e8d8', chest: 0, bottom: 'pants', botA: '#243a34', shoes: 'sneaker', shoeA: '#2a2a33', shoeB: '#2a2a33'}}), 'ual2');
// мальчик и отец на озере; отец = c1-подобный
defineLook('boy', cp('kidB', {top: '#d84a3a', outfit: {top: 'hoodie', topA: '#d84a3a', topB: '#f2efe6', topC: '#f2efe6', stripes: 0, hood: false, bottom: 'jeans', botA: '#3a4a6a', shoes: 'sneaker', shoeA: '#2a2a33', shoeB: '#d84a3a'}}), 'ual1');
defineLook('dad', cp('crowd1', {top: '#8a4a2a', hair: '#3a2a22', beard: undefined, outfit: {top: 'cardigan', topA: '#a8683a', topB: '#8a4a2a', topC: '#c89a6a', under: '#e8dcc0', hem: -0.3, sleeve: 0.0, bottom: 'jeans', botA: '#2b3550', shoes: 'sneaker', shoeA: '#3a2a22', shoeB: '#3a2a22'}}), 'ual1');
// игроки команды в фиолетовой форме и прочие пассажиры
for (const [id, base, col, sk, hr] of [['sb1', 'crowd1', '#7a3aa8', '#e8b48c', '#3a2a22'], ['sb2', 'crowd2', '#7a3aa8', '#a86f4a', '#17131c'], ['sb3', 'crowd3', '#7a3aa8', '#f2d2b6', '#d2a84a'], ['sb4', 'crowd4', '#7a3aa8', '#d9a078', '#5a2f1c']] as const)
	defineLook(id, cp(base, {skin: sk, hair: hr, outfit: {top: 'jersey', topA: col, topB: '#f4f1ea', bottom: 'shorts', botA: '#2a2a33', botB: col, shoes: 'sneaker', shoeA: '#f4f1ea', shoeB: col, socks: '#f4f1ea'}}), 'ual1');
void ADULTFACE;
// «души» — бледно-голубая кожа
defineLook('boy2', cp('boy', {skin: '#cfe0f0', skinShade: '#8fa8c8'}), 'ual1');
defineLook('cleaner2', cp('cleaner', {skin: '#cfe0f0', skinShade: '#8fa8c8'}), 'ual1');
defineLook('diver', cp('crowd4', {skin: '#e0b08c', outfit: {top: 'tee', topA: '#17171d', topB: '#e8c02a', stripes: 0, bottom: 'pants', botA: '#17171d', shoes: 'flat', shoeA: '#e8c02a'}}), 'ual1');
defineLook('youC', {...LOOKS.you, outfit: {...(LOOKS.you.outfit ?? {})}} as any, 'ual1');
