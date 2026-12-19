// Сборка фильма «A Thousand Days with Death»: каст, шоты по порядку, длительность.
import './cast';
import type {Shot} from '../tl/common';
import {regLoc, buildShots, driftWrap, qaWrap} from '../tl/dsl';
import {useCrossing, CROSSING_BOX} from './sets/crossing';
import {useTrain, TRAIN_BOX, useStation, STATION_BOX, useGlassroom, GLASSROOM_BOX} from './sets/trainstation';
import {useLake, LAKE_BOX, useTower, TOWER_BOX, useFerry, FERRY_BOX, useCab, CAB_BOX, useHome, HOME_BOX, useCottage, COTTAGE_BOX} from './sets/world3';
import {story1} from '../tl/story1';
import {story2} from '../tl/story2';

regLoc('crossing', useCrossing, 1000, CROSSING_BOX);
regLoc('train', useTrain, 2000, TRAIN_BOX);
regLoc('station', useStation, 3000, STATION_BOX);
regLoc('glassroom', useGlassroom, 3600, GLASSROOM_BOX);
regLoc('lake', useLake, 4000, LAKE_BOX);
regLoc('tower', useTower, 5000, TOWER_BOX);
regLoc('ferry', useFerry, 6000, FERRY_BOX);
regLoc('cab', useCab, 7000, CAB_BOX);
regLoc('home', useHome, 8000, HOME_BOX);
regLoc('cottage', useCottage, 8500, COTTAGE_BOX);

const SCENES = [...story1, ...story2];
export const SHOTS: Shot[] = buildShots(SCENES).map(driftWrap({})).map(qaWrap);
/** длительность фильма, с */
export const DUR = 230.0;
