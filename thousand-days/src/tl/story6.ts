// 550–690 с: день 1000 — перекрёсток, мост, падение пикапа, кабина на дне, видения, спасение, разговор на мосту
import * as THREE from 'three';
import type {Scene} from './dsl';
import {PI} from './common';
import {place, hold, link, mkPickup, mkScythe, mkHourglass, mkShoe1, mkPigeon, mkHotdog, mkRing, mkBrassGlass, mkDog, leafCloud} from './props';
import {H, A, clamp01, ease, NIGHT, DEAD, UNDER} from './sh';

const cp = (ch: any, id: string, dy = 0.7) => { const p = ch[id].root.position; return [p.x, p.y + dy, p.z]; };
const SILVER = '#e8f2ff';
const SCY = {pre: (c: any) => { c.hand('R', 'grip'); }};
const CAB_NOWATER = {key: '#a8c8e8', k: 1.7, amb: '#4a6a8a', ambG: '#1a3050', expo: 1.45, hazeColor: '#1a3a58', haze: 0.45};

export const story6: Scene[] = [
	// ---------- 550 перекрёсток, дождь замер ----------
	{a: 550.0, b: 558.5, loc: 'crossing', light: 'overcast_close', lightO: DEAD, focus: [-4, 1, 3], rain: 'frozen', rainK: 1,
		tr: {
			death: [[550.0, -3.0, 2.9, 'you', 'talk', {eye: 'dot', brow: 0.3}, {cut: true}], [555.0, -3.0, 2.9, -PI / 2, 'Idle_Loop', {eye: 'dot', brow: 0.4}]],
			you: [[550.0, -4.6, 3.1, 'death', 'Idle_Loop', {eye: 'wide', brow: 0.6}, {cut: true}], [553.0, -4.6, 3.1, -PI / 2, 'Idle_Loop', {eye: 'sad', brow: 0.7, mouth: 'flat'}], [556.4, -4.6, 3.1, -PI / 2, 'Idle_Loop', {eye: 'wide', brow: 0.9, mouth: 'o'}]],
			june: [[550.0, -8.0, 3.6, PI, 'Hit_Knockback', {eye: 'wide', brow: 1, mouth: 'o'}, {y: 0.4, freeze: 0.25, cut: true}]],
		},
		scale: {death: 1.16, june: 0.66},
		extra: ({st, ch}) => {
			place(st, 'pigeon', mkPigeon, [1000 - 2.0, 1.17, -5.5], PI * 0.2, 1.0, [0, 0, 0]); place(st, 'hotdog', mkHotdog, [1000 - 1.9, 1.3, -5.37], 0.5, 1.0);
			place(st, 'pigeon2', mkPigeon, [1000 - 3.6, 0.14, -5.0], 1.6, 1.0); void ch;
		},
		shots: [
			A(550.0, [-10, 2.6, 8.4], [-4, 1.2, 2.8], 42),
			A(552.4, [-1.8, 1.2, -3.8], [-2.0, 1.2, -5.6], 28),
			H(554.2, 'mcu', 'death', {side: 25, d: 3.4}),
			A(556.0, [-5.0, 0.7, 5.6], [-8.0, 0.4, 3.6], 34),
			H(557.4, 'cu', 'you', {side: 25, d: 2.0})],
		txt: [{a: 550.2, b: 552.8, s: 'DAY 1000', x: 1420, y: 240, size: 170, rot: 0.04}, {a: 556.2, b: 558.4, s: 'INCHES!', x: 480, y: 250, size: 160, rot: -0.04}]},
	// ---------- 558.5 мост: пикап завис над водой ----------
	{a: 558.5, b: 569.0, loc: 'crossing', light: 'overcast_back', lightO: {...DEAD, expo: 1.3}, focus: [18, 1, -3.5], rain: 'frozen', rainK: 1,
		tr: {
			death: [[558.5, 17.0, -3.3, PI, 'Idle_Loop', {eye: 'dot', brow: 0.3}, {cut: true}], [564.0, 17.0, -3.3, 'you', 'Idle_Loop', {eye: 'dot', brow: 0.3}], [565.2, 17.0, -3.3, 'you', 'Interact', {eye: 'dot', brow: 0.3}]],
			you: [[558.5, 19.4, -3.3, PI, 'Idle_Loop', {eye: 'wide', brow: 0.8, mouth: 'o'}, {cut: true}], [564.0, 19.4, -3.3, 'death', 'Idle_Loop', 'determined'], [566.6, 19.4, -3.3, PI, 'Idle_Loop', 'determined']],
		},
		scale: {death: 1.16},
		extra: ({st, ch, T}) => {
			place(st, 'truckA', mkPickup, [1000 + 18.4, 1.2, -8.2], 0.55, 1.0, [0.45, 0, 0.06]);
			hold(ch.death, 'R', 'scytheD', mkScythe, T < 565.6, [0, 0.0, 0.0], [0.2, 0, 0.1], 1.0);
			hold(ch.you, 'R', 'scythe', mkScythe, T >= 565.6, [0, 0.0, 0.0], [0.2, 0, 0.1], 1.0);
		},
		shots: [
			A(558.5, [11, 3.6, 2.0], [18.2, 0.8, -5.0], 42),
			H(560.6, 'mcu', 'you', {side: 30, d: 3.4}),
			A(562.0, [13.0, 1.4, -9.0], [18.4, 1.0, -8.2], 34),
			H(563.8, 'mcu', 'death', {side: -30, d: 3.2}),
			H(565.4, 'two', 'death', {b: 'you', d: 4.4, side: 1}),
			A(566.4, [21.5, 1.4, -2.0], [19.4, 1.3, -3.3], 28)],
		txt: [{a: 566.0, b: 568.6, s: '11', x: 960, y: 330, size: 320, rot: -0.03}]},
	// ---------- 569 дождь идёт, пикап падает, прыжок ----------
	{a: 569.0, b: 571.6, loc: 'crossing', light: 'overcast_back', lightO: NIGHT, focus: [18, 0, -4], rain: 'fall', rainK: 1,
		tr: {you: [[569.0, 19.4, -3.3, PI, 'Idle_Loop', 'determined', {cut: true}], [570.0, 19.4, -3.3, PI, 'Idle_Loop', 'determined'], [570.9, 18.6, -4.6, PI, 'Jump_Loop', 'determined', {y: 0.2}]], death: [[569.0, 17.0, -3.3, 'you', 'Idle_Loop', {eye: 'dot'}, {cut: true}]]},
		scale: {death: 1.16},
		extra: ({st, ch, T}) => {
			const f = clamp01((T - 569.0) / 1.55); const y = 1.2 - 4.4 * f * f; place(st, 'truckA', mkPickup, [1000 + 18.4, y, -8.2], 0.55, 1.0, [0.45 + f * 0.5, 0, 0.06]);
			if (T > 570.5) { const u = (T - 570.5) / 1.1; place(st, 'ring', mkRing, [1000 + 18.4, -2.95, -8.2], 0, 1.0 + u * 4.0, [0, 0, 0]); }
			hold(ch.you, 'R', 'scythe', mkScythe, true, [0, 0.0, 0.0], [0.2, 0, 0.1], 1.0);
		},
		shots: [A(569.0, [14, 2.6, -1.0], [18.4, 0.0, -7.0], 40), A(570.2, [16, 1.0, -9.0], [18.4, -2.0, -8.2], 36), A(570.8, [21.2, 1.0, -1.8], [18.6, 0.2, -4.6], 38)],
		txt: [{a: 569.2, b: 570.6, s: 'RAIN!', x: 1440, y: 250, size: 180, rot: 0.05}]},
	// ---------- 571.6 кабина: герой сквозь лобовое, водитель, лозы ----------
	{a: 571.6, b: 628.6, loc: 'cab', light: 'overcast_back', lightO: CAB_NOWATER, focus: [0, 0.8, 0.4], rain: 'frozen', rainK: 0.4,
		tr: {
			you: [[571.6, -0.4, 1.6, PI, 'Crouch_Idle_Loop', 'shocked', {y: 0.15, cut: true}], [572.4, -0.4, 0.55, PI, 'Crouch_Idle_Loop', 'worried', {y: 0.15}], [578.0, -0.4, 0.55, 'driver', 'Crouch_Idle_Loop', 'worried', {y: 0.15}], [586.0, -0.4, 0.55, 'driver', 'Sword_Attack', 'determined', {y: 0.15, once: true}], [588.0, -0.4, 0.55, 'driver', 'Crouch_Idle_Loop', 'shocked', {y: 0.15}], [592.0, -0.4, 0.55, 'driver', 'Interact', 'worried', {y: 0.15}], [598.0, -0.4, 0.55, 'driver', 'Crouch_Idle_Loop', {eye: 'sad', brow: 0.7, mouth: 'flat'}, {y: 0.15}], [609.0, -0.4, 0.55, 'driver', 'Crouch_Idle_Loop', {eye: 'closed', brow: 0.7, mouth: 'flat'}, {y: 0.15}], [610.4, -0.4, 0.55, 'driver', 'Crouch_Idle_Loop', 'strain', {y: 0.15}], [625.0, -0.4, 0.55, 'driver', 'Crouch_Idle_Loop', {eye: 'wide', brow: 0.9, mouth: 'o'}, {y: 0.15}], [630.0, -0.4, 0.55, 'driver', 'Crouch_Idle_Loop', 'worried', {y: 0.15}], [635.0, -0.4, 0.55, 'driver', 'Crouch_Idle_Loop', 'determined', {y: 0.15}]],
			driver: [[571.6, 0.55, -0.45, PI, 'Crouch_Idle_Loop', {eye: 'closed', brow: 0.8, mouth: 'wavy'}, {y: 0.22, cut: true}], [576.0, 0.55, -0.45, 'you', 'Crouch_Idle_Loop', {eye: 'sad', brow: 0.9, mouth: 'wavy'}, {y: 0.22}], [595.0, 0.55, -0.45, 'you', 'Crouch_Idle_Loop', {eye: 'sad', brow: 0.9, mouth: 'flat'}, {y: 0.22}], [598.0, 0.55, -0.45, 'you', 'Sitting_Talking_Loop', {eye: 'sad', brow: 0.8, mouth: 'wavy'}, {y: 0.0}], [603.0, 0.55, -0.45, 'you', 'Crouch_Idle_Loop', {eye: 'sad', brow: 0.9}, {y: 0.22}]],
		},
		scale: {driver: 0.9},
		extra: ({st, ch, T}) => {
			hold(ch.you, 'R', 'scythe', mkScythe, true, [0, 0.0, 0.0], [0.2, 0, 0.1], 1.0);
			// лозы: растут по кабине с 579 с, обвивают руки с 610
			const g = ease((T - 579.0) / 6.0), arms = ease((T - 610.0) / 3.0);
			const cutT = 636.2;
			if (g > 0 && T < cutT) { const src = [[-0.9, 0.1, -0.8], [0.9, 0.1, -0.8], [0.0, 0.1, 1.4], [-0.9, 0.1, 1.0], [0.9, 0.1, 0.8], [0.0, 1.3, -0.7]]; const hand = new THREE.Vector3(); (ch.you as any).handR.getWorldPosition(hand); const hl = new THREE.Vector3(); (ch.you as any).handL.getWorldPosition(hl);
				for (let i = 0; i < 6; i++) { const a = [7000 + src[i][0], src[i][1], src[i][2]]; const tg = i === 3 ? [hl.x, hl.y, hl.z] : i === 4 ? [hand.x, hand.y, hand.z] : [7000 + Math.sin(i * 1.9) * 0.5, 0.5 + (i % 3) * 0.35, 0.3 + Math.cos(i * 1.7) * 0.5]; const w = (i === 3 || i === 4) ? arms : g;
					const m = [a[0] + (tg[0] - a[0]) * Math.max(w, 0.001), a[1] + (tg[1] - a[1]) * Math.max(w, 0.001) + Math.sin(T * 2 + i) * 0.03, a[2] + (tg[2] - a[2]) * Math.max(w, 0.001)]; link(st, 'cv' + i, a, m, '#101418', 0.1); } }
			const n = T < 586.2 ? Math.round(ease((T - 581.0) / 5.0) * 100) : T < cutT ? Math.round(100 + ease((T - 586.4) / 4.0) * 640) : Math.max(0, Math.round(740 * (1 - (T - cutT) / 0.5)));
			if (n > 0) leafCloud(st, 'cab', n, [7000, 0.8, 0.3], [2.6, 1.7, 3.2], 5, T);
			// серебряные нити: водитель ↔ задняя дорога, герой → дорога
			if (T >= 612.0 && T < 636.4) { link(st, 'tdr', cp(ch, 'driver', 0.9), [7000 + 0.5, 1.2, -9.0], SILVER, 0.04, true); link(st, 'thr', cp(ch, 'you', 0.9), [7000 - 0.2, 1.3, 28.0], SILVER, 0.04, true); }
			if (T >= 648.0) link(st, 'tdr', cp(ch, 'driver', 0.9), cp(ch, 'you', 0.9), SILVER, 0.04, true);
		},
		shots: [
			A(571.6, [3.6, 1.8, 6.0], [0, 0.8, 1.4], 44),
			H(573.4, 'mcu', 'you', {side: 35, d: 3.2}),
			A(575.0, [-2.6, 1.2, -1.6], [0.5, 0.5, -0.45], 36),
			H(576.8, 'cu', 'driver', {side: -25, d: 1.7}),
			A(579.0, [2.4, 1.8, 3.4], [0, 0.8, 0.0], 44),
			H(581.6, 'mcu', 'you', {side: -35, d: 3.0}),
			A(583.4, [-3.0, 1.4, 3.0], [0, 1.0, 0.6], 42),
			A(585.8, [-1.6, 1.3, 2.4], [-0.4, 0.9, 0.55], 32),
			A(587.0, [2.4, 1.6, 3.6], [0, 1.1, 0.6], 44),
			H(589.6, 'cu', 'you', {side: 25, d: 1.9}),
			H(592.0, 'two', 'you', {b: 'driver', d: 3.8, side: 1}),
			H(594.6, 'cu', 'driver', {side: 20, d: 1.6}),
			H(597.0, 'cu', 'driver', {side: -20, d: 1.5}),
			H(600.4, 'cu', 'you', {side: 25, d: 1.9}),
			A(603.0, [2.6, 1.4, 2.8], [0, 0.9, 0.2], 40),
			H(606.0, 'cu', 'you', {side: -25, d: 1.8}),
			H(609.0, 'two', 'you', {b: 'driver', d: 3.8, side: -1}),
			A(611.0, [-1.8, 1.2, 1.9], [-0.4, 0.8, 0.55], 32),
			A(613.4, [3.2, 1.6, -3.2], [0, 1.2, 4.0], 44),
			H(616.0, 'cu', 'driver', {side: 20, d: 1.6}),
			A(618.4, [-3.0, 1.6, 1.0], [-0.2, 1.2, 8.0], 40),
			H(623.0, 'cu', 'you', {side: 25, d: 1.8}),
			H(625.4, 'cu', 'you', {side: -25, d: 1.7}),
			H(627.2, 'two', 'you', {b: 'driver', d: 3.4, side: -1})],
		txt: [{a: 586.8, b: 589.4, s: '100 FACES', x: 1380, y: 240, size: 140, rot: 0.04}, {a: 589.0, b: 592.0, s: '1000', x: 520, y: 260, size: 220, rot: -0.05}, {a: 592.0, b: 594.8, s: '8', x: 960, y: 330, size: 300, rot: 0.03}, {a: 604.0, b: 607.6, s: '6', x: 1500, y: 300, size: 290, rot: 0.04}, {a: 625.0, b: 628.0, s: '4', x: 1500, y: 300, size: 290, rot: -0.04}]},
	// ---------- 628–636: видения (вставки) — июнь вырастает, учит плавать дочку ----------
	{a: 628.6, b: 630.2, loc: 'home', light: 'overcast_close', lightO: {key: '#ffd8a8', k: 2.2, amb: '#8a86b0', ambG: '#3a3450', expo: 1.3, hazeColor: '#2a2a48', haze: 0.2}, focus: [0, 1, 0], box: [-3.6, 3.6, -3.1, 3.1, 0.4, 2.6],
		tr: {june: [[628.6, 0.0, 0.8, 'you', 'Idle_Loop', 'happy', {cut: true}]], you: [[628.6, -0.9, -1.0, PI / 2, 'Idle_Loop', 'calm', {cut: true}]]}, scale: {june: 0.74}, shots: [H(628.6, 'two', 'june', {b: 'you', d: 3.0, side: 1})]},
	{a: 630.2, b: 632.0, loc: 'home', light: 'overcast_close', lightO: {key: '#ffd8a8', k: 2.2, amb: '#8a86b0', ambG: '#3a3450', expo: 1.3, hazeColor: '#2a2a48', haze: 0.2}, focus: [0, 1, 0], box: [-3.6, 3.6, -3.1, 3.1, 0.4, 2.6],
		tr: {june: [[630.2, 0.0, 0.8, 'you', 'Idle_Loop', 'happy', {cut: true}]], you: [[630.2, -0.9, -1.0, PI / 2, 'Idle_Loop', 'calm', {cut: true}]]}, scale: {june: 0.92}, shots: [H(630.2, 'two', 'june', {b: 'you', d: 3.0, side: 1})]},
	{a: 632.0, b: 633.6, loc: 'home', light: 'overcast_close', lightO: {key: '#ffd8a8', k: 2.2, amb: '#8a86b0', ambG: '#3a3450', expo: 1.3, hazeColor: '#2a2a48', haze: 0.2}, focus: [0, 1, 0], box: [-3.6, 3.6, -3.1, 3.1, 0.4, 2.6],
		tr: {june: [[632.0, 0.0, 0.8, 'you', 'Idle_Loop', 'happy', {cut: true}]], you: [[632.0, -0.9, -1.0, PI / 2, 'Idle_Loop', 'calm', {cut: true}]]}, scale: {june: 1.08}, shots: [H(632.0, 'two', 'june', {b: 'you', d: 3.2, side: 1})]},
	{a: 633.6, b: 636.6, loc: 'sea', light: 'overcast_back', lightO: {key: '#ffe2b0', k: 3.0, amb: '#a9bde0', ambG: '#66728f', expo: 1.5, hazeColor: '#9ab8d0', haze: 0.3}, focus: [0, 0, 0],
		tr: {june: [[633.6, 0.0, 0.0, PI, 'Swim_Idle_Loop', 'happy', {y: -0.95, cut: true}]], girl: [[633.6, 0.0, -1.2, 0.0, 'Swim_Idle_Loop', {eye: 'wide', brow: 0.5, mouth: 'smile_open'}, {y: -0.7, cut: true}]]}, scale: {june: 1.04, girl: 0.5},
		shots: [H(633.6, 'two', 'june', {b: 'girl', d: 4.0, side: 1}), H(635.2, 'cu', 'girl', {side: 25, d: 1.6})],
		txt: [{a: 633.8, b: 636.4, s: 'KICK, KICK, KICK', x: 960, y: 200, size: 110, rot: -0.03}]},
	// ---------- 636.6 режешь, вода хлынула, водитель просит прощения ----------
	{a: 636.6, b: 654.0, loc: 'cab', light: 'overcast_back', lightO: UNDER, focus: [0, 0.8, 0.4], rain: 'frozen', rainK: 0.8,
		tr: {
			you: [[636.6, -0.4, 0.55, 'driver', 'Sword_Attack', 'strain', {y: 0.15, once: true, cut: true}], [638.6, -0.4, 0.55, 'driver', 'Crouch_Idle_Loop', 'shocked', {y: 0.15}], [641.4, -0.4, 0.55, 'driver', 'Crouch_Idle_Loop', 'worried', {y: 0.15}], [644.0, -0.4, 0.55, 'driver', 'Interact', 'determined', {y: 0.15}], [648.0, -0.4, 0.55, 'driver', 'Crouch_Idle_Loop', 'determined', {y: 0.15}], [651.8, -0.4, 0.55, PI, 'Crouch_Idle_Loop', 'strain', {y: 0.15}], [653.2, 0.0, 1.2, PI, 'Swim_Fwd_Loop', 'strain', {y: 0.2}]],
			driver: [[636.6, 0.55, -0.45, 'you', 'Crouch_Idle_Loop', {eye: 'sad', brow: 0.8}, {y: 0.22, cut: true}], [639.6, 0.55, -0.45, 'you', 'Sitting_Talking_Loop', {eye: 'sad', brow: 0.9, mouth: 'wavy'}, {y: 0.0}], [643.0, 0.55, -0.45, 'you', 'Sitting_Idle_Loop', {eye: 'sad', brow: 0.8}, {y: 0.0}], [645.8, 0.55, -0.45, 'you', 'Interact', {eye: 'wide', brow: 0.7}, {y: 0.0}], [648.0, 0.2, 0.3, 'you', 'Swim_Idle_Loop', {eye: 'wide', brow: 0.6, mouth: 'o'}, {y: 0.6}], [652.4, 0.2, 0.3, PI, 'Swim_Idle_Loop', {eye: 'wide', brow: 0.8, mouth: 'gritted'}, {y: 0.6}], [653.4, 0.2, 1.4, PI, 'Swim_Fwd_Loop', {eye: 'wide', mouth: 'gritted'}, {y: 0.4}]],
		},
		scale: {driver: 0.9},
		extra: ({st, ch, T}) => {
			hold(ch.you, 'R', 'scythe', mkScythe, T < 645, [0, 0.0, 0.0], [0.2, 0, 0.1], 1.0);
			if (T >= 640) link(st, 'tdr', cp(ch, 'driver', 0.9), [7000 + 0.5, 1.2, -9.0], SILVER, 0.04, true);
			if (T >= 648.0) link(st, 'tdr', cp(ch, 'driver', 0.9), cp(ch, 'you', 0.9), SILVER, 0.04, true);
		},
		shots: [
			A(636.6, [-2.0, 1.2, 2.4], [-0.4, 0.8, 0.5], 34),
			A(638.4, [2.6, 1.6, 3.4], [0, 0.7, 0.3], 44),
			H(640.0, 'cu', 'driver', {side: 20, d: 1.6}),
			H(641.8, 'cu', 'you', {side: -20, d: 1.7}),
			H(643.0, 'cu', 'driver', {side: 25, d: 1.6}),
			H(644.6, 'cu', 'you', {side: 25, d: 1.9}),
			A(646.0, [-1.2, 1.1, 1.6], [0.4, 0.8, 0.2], 28),
			H(648.2, 'two', 'you', {b: 'driver', d: 3.6, side: 1}),
			A(650.2, [2.0, 1.4, -1.6], [0.0, 0.5, 0.5], 34),
			A(652.2, [-0.6, 0.6, 2.6], [0.0, 0.8, 0.7], 30),
			A(653.4, [0.4, 0.4, 3.6], [0.0, 0.9, 1.2], 44)],
		txt: [{a: 637.0, b: 639.6, s: 'COLD!', x: 480, y: 250, size: 190, rot: -0.05}, {a: 641.6, b: 643.6, s: 'FORGIVE ME?', x: 1380, y: 240, size: 120, rot: 0.04}, {a: 644.0, b: 646.0, s: 'I DON\'T KNOW', x: 560, y: 250, size: 110, rot: -0.04}, {a: 648.2, b: 650.4, s: '1', x: 1500, y: 300, size: 300, rot: 0.04}]},
	// ---------- 654 вынырнули: человек с собакой ----------
	{a: 654.0, b: 662.0, loc: 'crossing', light: 'overcast_back', lightO: NIGHT, focus: [18, 0, -6], rain: 'fall', rainK: 1,
		tr: {
			you: [[654.0, 18.4, -9.0, PI, 'Swim_Fwd_Loop', 'strain', {y: -4.2, cut: true}], [656.4, 18.4, -9.0, PI, 'Swim_Idle_Loop', 'strain', {y: -4.2}]],
			driver: [[654.0, 19.4, -9.2, PI, 'Swim_Idle_Loop', {eye: 'wide', mouth: 'gritted'}, {y: -4.2, cut: true}]],
			c3: [[654.0, 25.0, -3.4, -PI / 2, 'Walk_Loop', 'calm', {cut: true}], [657.0, 20.4, -3.4, -PI / 2, 'Idle_Loop', {eye: 'wide', brow: 0.8, mouth: 'o'}], [660.0, 20.4, -3.4, -PI / 2, 'talk', 'shocked']],
		},
		scale: {driver: 0.9},
		extra: ({st, T}) => { const x = T < 656.4 ? 24.0 : Math.min(18.4, 24.0 - (T - 656.4) * 7.0); place(st, 'dog', mkDog, [1000 + x, T < 656.4 ? 0.0 : (x <= 18.5 ? -3.6 : 0.0), -3.4], -PI / 2, 1.0); place(st, 'ring2', mkRing, [1000 + 18.4, -2.95, -9.0], 0, 1.0 + ((T - 654) % 2) * 1.4, [0, 0, 0]); },
		shots: [
			A(654.0, [18.4, -2.4, -4.2], [18.6, -3.6, -9.0], 40),
			A(656.6, [21.4, 0.9, -2.6], [18.4, -3.0, -9.0], 40),
			H(658.0, 'mcu', 'c3', {side: 30, d: 3.4}),
			A(659.8, [17.6, 0.5, -7.0], [18.8, -3.4, -9.0], 36)],
		txt: [{a: 656.6, b: 660.0, s: 'WOOF!', x: 1400, y: 250, size: 190, rot: 0.05}]},
	// ---------- 662 мост: Артур, часы, ботинок ----------
	{a: 662.0, b: 690.5, loc: 'crossing', light: 'overcast_back', lightO: NIGHT, focus: [22, 0.5, -3], rain: 'fall', rainK: 1,
		tr: {
			death: [[662.0, 24.0, -3.5, PI / 2, 'Sitting_Idle_Loop', {eye: 'dot', brow: 0.3, mouth: 'flat'}, {y: -0.36, cut: true}], [667.0, 24.0, -3.5, PI / 2, 'Sitting_Talking_Loop', {eye: 'dot', brow: 0.2}, {y: -0.36}], [670.0, 24.0, -3.5, PI / 2, 'Sitting_Idle_Loop', {eye: 'dot', brow: 0.2, mouth: 'smirk'}, {y: -0.36}], [676.0, 24.0, -3.5, PI / 2, 'Sitting_Talking_Loop', {eye: 'dot', brow: 0.3}, {y: -0.36}], [682.0, 24.0, -3.5, PI / 2, 'Sitting_Talking_Loop', {eye: 'dot', brow: 0.2, mouth: 'smile_open'}, {y: -0.36}], [686.0, 24.0, -3.5, PI / 2, 'Sitting_Talking_Loop', {eye: 'dot', brow: 0.2, mouth: 'smile_open'}, {y: -0.36}]],
			you: [[662.0, 21.8, -1.8, 'death', 'Idle_Loop', 'calm', {cut: true}], [667.0, 21.8, -1.8, 'death', 'Idle_Loop', 'happy'], [671.0, 21.8, -1.8, 'death', 'talk', 'calm'], [678.0, 21.8, -1.8, 'death', 'Idle_Loop', {eye: 'sad', brow: 0.6, mouth: 'flat'}], [682.6, 21.8, -1.8, PI, 'Crouch_Idle_Loop', 'calm'], [685.0, 21.8, -1.8, 'death', 'Idle_Loop', 'calm'], [686.6, 21.8, -1.8, 'death', 'talk', 'happy'], [690.0, 21.8, -1.8, 'death', 'Idle_Loop', 'calm']],
		},
		scale: {death: 1.16},
		extra: ({st, ch, T}) => {
			hold(ch.death, 'L', 'hgD', mkBrassGlass(true), T < 669.4, [0.0, 0.0, 0.1], [0, 0, 0], 1.4);
			hold(ch.you, 'L', 'hgY', mkBrassGlass(true), T >= 669.4, [0.0, 0.0, 0.1], [0, 0, 0], 1.4);
			hold(ch.death, 'R', 'shoeD', mkShoe1, T < 681.6, [0.0, -0.05, 0.08], [1.4, 0, 0], 1.0);
			if (T >= 681.6) place(st, 'shoeFloor', mkShoe1, [1000 + 21.5, 0.0, -1.4], 0.2, 1.3, [0, 0, 0]);
			void st;
		},
		shots: [
			A(662.0, [18.4, 1.3, -1.0], [23.4, 0.7, -3.4], 40),
			H(664.0, 'mcu', 'death', {side: 30, d: 3.6}),
			H(666.2, 'cu', 'death', {side: -25, d: 2.0}),
			H(668.0, 'two', 'death', {b: 'you', d: 4.2, side: 1}),
			H(670.0, 'cu', 'you', {side: 25, d: 1.9}),
			H(671.6, 'mcu', 'you', {side: -25, d: 3.0}),
			H(673.4, 'cu', 'death', {side: 25, d: 2.0}),
			H(675.6, 'cu', 'you', {side: 20, d: 1.9}),
			H(677.6, 'cu', 'death', {side: -25, d: 2.0}),
			A(679.6, [23.4, 0.5, -1.8], [24.0, 0.15, -3.6], 32),
			H(681.2, 'cu', 'death', {side: 20, d: 2.0}),
			A(682.8, [20.2, 0.8, -0.2], [21.6, 0.2, -1.5], 30),
			H(684.2, 'cu', 'you', {side: 25, d: 2.0}),
			H(686.0, 'mcu', 'death', {side: -30, d: 3.2}),
			H(688.0, 'cu', 'you', {side: 25, d: 1.9}),
			A(689.2, [16, 2.2, -1.0], [22.6, 0.9, -2.8], 40)],
		txt: [{a: 667.4, b: 669.4, s: 'YOU PASSED', x: 1380, y: 240, size: 130, rot: 0.04}, {a: 674.2, b: 676.4, s: 'GOT YOUR SHOE', x: 520, y: 240, size: 120, rot: -0.04}, {a: 681.6, b: 684.0, s: 'THE RAIN', x: 1420, y: 250, size: 140, rot: 0.05}]},
];
void clamp01; void ease; void mkHourglass; void mkRing;
