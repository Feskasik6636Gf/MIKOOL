// Каст: тест-повтор первой минуты (стадион академии). Герой + силач + соперники + тренер + стартёр + болельщики.
import {HEAD_DESIGNS} from '../engine/heads';
import {ADULTFACE, TEEN, WOMAN} from '../engine/char';
import type {Look} from '../engine/char';
import {defineHead, defineLook, restyleHero} from '../kit/cast';

// герой: жёлтая майка, тёмно-синие брюки, светлые кеды (утяжелители — реквизит в шотах)
restyleHero({top: '#e2b23a', bottom: '#27304f', shoes: '#d8d6cc', kidShape: undefined, hairStyle: 'curl', face: {brow: '#16121c', browThick: 2.9, browLen: 1.2, browArch: 0.05} as any,
	outfit: {top: 'tank', topA: '#e2b23a', topB: '#f4efe2', topC: '#f4efe2', bottom: 'pants', botA: '#27304f', botB: '#27304f', shoes: 'sneaker', shoeA: '#d8d6cc', shoeB: '#4a4a52', shoeC: '#f4f1ea'}});

// силач: рыжий плоский верх, рыжая борода, синее трико, коричневый пояс, золотые напульсники
const strongHead = defineHead({...HEAD_DESIGNS.shkafAdult, key: 'filmStrong'});
defineLook('strong', {skin: '#e7a072', skinShade: '#b06a46', joint: '', top: '#2b4ea6', bottom: '#2b4ea6', shoes: '#f2f0ea', hair: '#a8401c', beard: '#9a3a1a', design: strongHead,
	shape: {len: {neck: 0.8, clav: 1.2}, thick: {neck: 1.5, chest: [1.42, 1.3], spine: [1.3, 1.34], hips: [1.15, 1.2], clav: 1.3, uarm: 1.55, farm: 1.4, thigh: 1.35, calf: 1.3}, head: 0.94, hand: 1.22, foot: 1.1},
	face: {iris: '#3d6a8a', irisLight: '#8ab8d0', brow: '#7a2a12', browThick: 1.75, browLen: 1.1, browArch: 0.1, eyeW: 60, eyeH: 40, mouthW: 1.05, nose: 1.35, cheekLines: 0.9, inkW: 0.8, inkH: 0.9},
	outfit: {top: 'tank', topA: '#2b4ea6', topB: '#1f3a80', topC: '#e8c040', bottom: 'shorts', botA: '#2b4ea6', botB: '#6a4428', botHem: 0.1, shoes: 'sneaker', shoeA: '#f2f0ea', shoeB: '#2b4ea6', socks: '#f2f0ea', bands: '#e8b830', bandB: '#c89020'}}, 'ual1');

// тренер-хронометрист: синий костюм с кремовой вставкой, короткая стрижка
const coachHead = defineHead({...HEAD_DESIGNS.adultM, key: 'filmCoach', hair: {style: 'crop'}, cheekbone: 0.0025, chin: 0.003});
defineLook('coach', {skin: '#efc6a4', skinShade: '#c29676', joint: '', top: '#2c4a86', bottom: '#2c4a86', shoes: '#2a2a33', hair: '#6a4a2a', design: coachHead,
	shape: {...TEEN, len: {neck: 0.9}}, soft: 0.6, face: {...ADULTFACE, iris: '#3a4a5a', brow: '#5a3a22'},
	outfit: {top: 'hoodie', topA: '#2c4a86', topB: '#efe6cc', topC: '#efe6cc', stripes: 1, hood: false, bottom: 'pants', botA: '#2c4a86', botB: '#efe6cc', shoes: 'sneaker', shoeA: '#2a2a33', shoeB: '#efe6cc'}}, 'ual1');

// спринтер: светлая чёлка, бело-красная куртка, чёрные лосины
const sprHead = defineHead({...HEAD_DESIGNS.adultM, key: 'filmSprinter', hair: {style: 'swept', part: 0.5, fringeY: 0.13}, cheekbone: 0.003});
defineLook('sprinter', {skin: '#f1cfb4', skinShade: '#c79c80', joint: '', top: '#f2efe8', bottom: '#1e1e26', shoes: '#e8c030', hair: '#e8cf86', hairHi: '#fff2c0', design: sprHead,
	shape: {...TEEN, len: {neck: 0.95, thigh: 1.05, calf: 1.05}}, soft: 0.5, face: {...ADULTFACE, iris: '#4a7a9a', brow: '#b89a5a'},
	outfit: {top: 'hoodie', topA: '#f2efe8', topB: '#c8262e', topC: '#c8262e', stripes: 1, hood: false, bottom: 'pants', botA: '#1e1e26', botB: '#1e1e26', shoes: 'sneaker', shoeA: '#e8c030', shoeB: '#1e1e26'}}, 'ual1');

// высокий: длинные тёмные волосы, бирюзовая майка, тёмные бриджи
const tallHead = defineHead({...HEAD_DESIGNS.adultM, key: 'filmTall', hair: {style: 'mop', fringeY: 0.11}});
defineLook('tall', {skin: '#e9c2a0', skinShade: '#bf9474', joint: '', top: '#5fc0a8', bottom: '#2e3040', shoes: '#efece4', hair: '#1c1a20', design: tallHead,
	shape: {...TEEN, len: {neck: 1.1, spine: 1.08, chest: 1.05, uarm: 1.1, farm: 1.1, thigh: 1.12, calf: 1.12}, thick: {...TEEN.thick, chest: [0.82, 0.8], uarm: 0.7, farm: 0.72, thigh: 0.76, calf: 0.72}}, soft: 0.5,
	face: {...ADULTFACE, iris: '#2a2030'}, outfit: {top: 'tank', topA: '#5fc0a8', topB: '#3f9a86', bottom: 'shorts', botA: '#2e3040', botHem: -0.12, shoes: 'sneaker', shoeA: '#efece4', shoeB: '#2e3040'}}, 'ual1');

// метатель: тёмная кожа, длинные волосы назад, белая майка, зелёные брюки
const throwHead = defineHead({...HEAD_DESIGNS.adultM, key: 'filmThrower', hair: {style: 'bunback'}, cheekbone: 0.003, chin: 0.003});
defineLook('thrower', {skin: '#8a5a3a', skinShade: '#5e3a24', joint: '', top: '#ece6d8', bottom: '#2f6a46', shoes: '#efece4', hair: '#2a1a12', design: throwHead,
	shape: {...TEEN, thick: {...TEEN.thick, chest: [1.05, 1.0], uarm: 1.0, farm: 0.98}}, soft: 0.5, face: {...ADULTFACE, iris: '#2a1a14'},
	outfit: {top: 'tank', topA: '#ece6d8', topB: '#d8d0c0', bottom: 'pants', botA: '#2f6a46', botB: '#e8e2d4', shoes: 'sneaker', shoeA: '#efece4', shoeB: '#2f6a46'}}, 'ual1');

// стартёр: красная кепка, бежевый пиджак, синие брюки
const starterHead = defineHead({...HEAD_DESIGNS.adultM, key: 'filmStarter', hair: {style: 'crop'}, nose: {root: 0.104, tip: 0.06, h: 0.017, w: 0.012, wing: 0.003}});
defineLook('starter', {skin: '#f0cdb0', skinShade: '#c49c80', joint: '', top: '#e8dcc0', bottom: '#2c3a6a', shoes: '#2a2a33', hair: '#4a3a30', design: starterHead,
	shape: {...TEEN}, soft: 0.8, belly: 0.4, hat: {kind: 'cap', A: '#c43a34', B: '#e8dcc0'}, face: {...ADULTFACE, iris: '#3a3a3a'},
	outfit: {top: 'cardigan', topA: '#e8dcc0', topB: '#d8c8a8', topC: '#c43a34', under: '#f4efe4', bottom: 'pants', botA: '#2c3a6a', shoes: 'flat', shoeA: '#2a2a33'}}, 'ual1');

// болельщики на поле (жёлтые дождевики, зелёные куртки) — массовка у академии
const fanHeadA = defineHead({...HEAD_DESIGNS.adultM, key: 'filmFanA', hair: {style: 'spiky'}});
const fanHeadB = defineHead({...HEAD_DESIGNS.adultF, key: 'filmFanB', hair: {style: 'bob'}});
const fanBase = (c: string, c2: string, skin: string, design: string, female = false): Look => ({skin, skinShade: '#a8785a', joint: '', top: c, bottom: '#2b3150', shoes: '#efece4', hair: '#2a2220', design,
	base: female ? 'female' : 'male', shape: female ? WOMAN : TEEN, soft: 0.8, face: {...ADULTFACE, iris: '#2a2030', lashes: female ? 3 : 1},
	outfit: {top: 'hoodie', topA: c, topB: c2, topC: c2, hood: true, bottom: 'pants', botA: '#2b3150', shoes: 'sneaker', shoeA: '#efece4', shoeB: c}});
defineLook('fan1', fanBase('#e8c430', '#c8a020', '#e9c2a0', fanHeadA));
defineLook('fan2', fanBase('#3a8a5a', '#2a6a44', '#8a5a3a', fanHeadA));
defineLook('fan3', fanBase('#2e5aa8', '#e8e0d0', '#f0cdb0', fanHeadB, true));
defineLook('fan4', fanBase('#d84a3a', '#e8e0d0', '#c98d62', fanHeadB, true));
defineLook('fan5', fanBase('#e8c430', '#c8a020', '#a86f4a', fanHeadB, true));
defineLook('fan6', fanBase('#5fc0a8', '#e8e0d0', '#efc6a4', fanHeadA));
