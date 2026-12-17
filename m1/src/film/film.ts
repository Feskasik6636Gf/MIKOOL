// Сборка фильма: тест-повтор первой минуты.
import './cast';
import './sets/stadium';
import type {Shot} from '../tl/common';
import {act1} from '../tl/act1';

export const SHOTS: Shot[] = act1.filter((s) => s.a < 30);
/** длительность фильма, с */
export const DUR = 30.0;
