// Сборка фильма: каст, шоты по порядку, длительность. Первая минута — ручные акты 1–3, дальше — сцены на движке dsl.ts.
import './cast';
import type {Shot} from '../tl/common';
import {act1} from '../tl/act1';
import {act2} from '../tl/act2';
import {act3} from '../tl/act3';
import {regLoc, buildShots, driftWrap, qaWrap} from '../tl/dsl';
import {useHouse} from './sets/house';
import {useGym} from './sets/gym';
import {useBowling} from './sets/bowling';
import {useYard} from './sets/yard';
import {useGarages} from './sets/garages';
import {useStreet, useDentist, useOhio, useAus, CALL_BOX} from './sets/extras';
import {story1} from '../tl/story1';

regLoc('house', useHouse, 1000, [-4.3, 5.2, -1.9, 6.4, 0.3, 2.5]);
regLoc('gym', useGym, 1400, [-12.6, 12.6, -14.6, 8.6, 0.3, 5.6]);
regLoc('bowling', useBowling, 1200, [-9.6, 9.6, -14.6, 7.6, 0.3, 4.2]);
regLoc('yard', useYard, 1600, [-60, 60, -60, 60, 0.2, 60]);
regLoc('shop', useGarages, 1000, [-18, 18, -5.5, 18, 0.3, 6]);
regLoc('street', useStreet, 1800, [-30, 30, -12, 30, 0.3, 40]);
regLoc('dentist', useDentist, 2000, CALL_BOX);
regLoc('ohio', useOhio, 2200, CALL_BOX);
regLoc('aus', useAus, 2400, CALL_BOX);

import {story2} from '../tl/story2';
import {story3} from '../tl/story3';
import {story4} from '../tl/story4';
import {story5} from '../tl/story5';
import {story6} from '../tl/story6';
import {story7} from '../tl/story7';
const SCENES = [...story1, ...story2, ...story3, ...story4, ...story5, ...story6, ...story7];
const story: Shot[] = buildShots(SCENES).map(driftWrap({})).map(qaWrap);

export const SHOTS: Shot[] = [...act1, ...act2, ...act3, ...story];
/** длительность фильма, с (= конец речи + хвост; см. kit/words.ts voEnd()) */
export const DUR = 817.6;
