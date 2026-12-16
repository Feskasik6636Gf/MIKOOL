// Сборка фильма: каст, шоты по порядку, длительность. Новый фильм: src/tl/act1.ts ... actN.ts -> SHOTS = [...act1, ...act2, ...].
import './cast';
import type {Shot} from '../tl/common';
import './sets/studio';
import './sets/mind';

import {act1} from '../tl/act1';
import {act2} from '../tl/act2';
import {act3} from '../tl/act3';
export const SHOTS: Shot[] = [...act1, ...act2, ...act3];
/** длительность фильма, с (= конец речи + хвост; см. kit/words.ts voEnd()) */
export const DUR = 64.4;
