// Общие помощники сцен второй части
import type {ShotSpec} from './dsl';
export const H = (a: number, k: any, who: string, o: any = {}): ShotSpec => ({a, c: {k, who, ...o}});
export const A = (a: number, p: number[], l: number[], fov = 36, o: any = {}): ShotSpec => ({a, c: {k: 'at', p, l, fov, ...o}});
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ease = (x: number) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const NIGHT = {key: '#9ab4d8', k: 2.3, amb: '#4a5a82', ambG: '#2a3050', expo: 1.3, hazeColor: '#2a3550', haze: 0.5};
export const DEAD = {key: '#c8d4e4', k: 2.4, amb: '#7e8aa8', ambG: '#4a5070', expo: 1.35, hazeColor: '#5a6580', haze: 0.55, setSat: 0.7};
export const STN = {key: '#ffd8a0', k: 2.3, amb: '#9a8aa0', ambG: '#4a4048', expo: 1.32, hazeColor: '#3a3040', haze: 0.22};
export const STN_RED = {key: '#ffb090', k: 2.0, amb: '#9a6a78', ambG: '#4a3038', expo: 1.3, hazeColor: '#3a2430', haze: 0.3};
export const UNDER = {key: '#7ab8e0', k: 1.9, amb: '#3a6a90', ambG: '#143450', expo: 1.45, hazeColor: '#0e3a5a', haze: 0.75};
export const SNOWY = {key: '#f2f5ff', k: 2.6, amb: '#b0c0dc', ambG: '#7a88a8', expo: 1.45, hazeColor: '#c8d8ea', haze: 0.35};
export const HOMEN = {key: '#ffd8a8', k: 2.2, amb: '#8a86b0', ambG: '#3a3450', expo: 1.3, hazeColor: '#2a2a48', haze: 0.2};
/** циклическая нарезка: (начало, конец, шаг, список [вид, кто, опции...]) -> шоты */
export const cyc = (a: number, b: number, step: number, list: any[][]): ShotSpec[] => { const out: ShotSpec[] = []; let i = 0; for (let t = a; t < b - 0.6; t += step, i++) { const q = list[i % list.length]; out.push(H(+t.toFixed(2), q[0], q[1], q[2] ?? {})); } return out; };
