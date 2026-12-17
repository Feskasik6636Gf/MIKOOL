// Сборка фильма: каст, шоты по порядку, длительность.
import './cast';
import type {Shot} from '../tl/common';
import {act1} from '../tl/act1';
import {act2} from '../tl/act2';
import {act3} from '../tl/act3';
import {act4} from '../tl/act4';
import {act5} from '../tl/act5';

export const SHOTS: Shot[] = [...act1, ...act2, ...act3, ...act4, ...act5];
/** длительность первой минуты, с (речь до «highway» 59.7, «Dad!» начинается в 60.25) */
export const DUR = 60.2;
