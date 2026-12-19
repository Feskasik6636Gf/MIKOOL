// Сборка фильма «A Thousand Days with Death»: каст, шоты по порядку, длительность.
import './cast';
import type {Shot} from '../tl/common';
import {regLoc, buildShots, driftWrap, qaWrap} from '../tl/dsl';
import {useCrossing, CROSSING_BOX} from './sets/crossing';
import {story1} from '../tl/story1';

regLoc('crossing', useCrossing, 1000, CROSSING_BOX);

const SCENES = [...story1];
export const SHOTS: Shot[] = buildShots(SCENES).map(driftWrap({})).map(qaWrap);
/** длительность этого рендера, с (первая минута; полный фильм = 797.4 + хвост) */
export const DUR = 66.0;
