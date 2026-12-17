// Сборка фильма: каст, шоты по порядку, длительность.
import './cast';
import './sets/tunnel';
import './sets/town';
import type {Shot} from '../tl/common';
import {act1} from '../tl/act1';
import {act2} from '../tl/act2';
import {act3} from '../tl/act3';
import {act4} from '../tl/act4';
import {act5} from '../tl/act5';
import {act6} from '../tl/act6';
import {act7} from '../tl/act7';
import {act7b} from '../tl/act7b';
import {act8} from '../tl/act8';
import {act9} from '../tl/act9';
import {act10} from '../tl/act10';
import {act11} from '../tl/act11';

export const SHOTS: Shot[] = [...act1, ...act2, ...act3, ...act4, ...act5, ...act6, ...act7, ...act7b, ...act8, ...act9, ...act10, ...act11];
/** длительность первой минуты, с (речь до «highway» 59.7, «Dad!» начинается в 60.25) */
export const DUR = 429.3;
