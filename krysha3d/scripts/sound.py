#!/usr/bin/env python3
"""Звук ролика: голос + тёмный пульс + стройка (насос, струя, гранулы) + переходы. -> audio/mix.m4a (−14 LUFS)"""
import os, subprocess, sys, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SFX = os.path.join(ROOT, 'sfx'); SR = 48000; DUR = 1650 / 30; N = int(DUR * SR); rng = np.random.default_rng(7); T = np.arange(N) / SR; db = lambda g: 10 ** (g / 20)


def dec(p): return np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', p, '-f', 'f64le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, dtype=np.float64).copy()
_c = {}
def S(n, g=0.0, maxlen=None, rate=1.0):
    if n not in _c: x = dec(f'{SFX}/{n}.wav'); _c[n] = x / (np.abs(x).max() + 1e-9)
    x = _c[n]
    if rate != 1: x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
    if maxlen and len(x) > maxlen * SR: x = x[:int(maxlen * SR)].copy(); f = min(int(.12 * SR), len(x) // 2); x[-f:] *= np.linspace(1, 0, f)
    return x * db(g)
def band(n, f0, f1, seed=0):
    X = np.fft.rfft(np.random.default_rng(seed).standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); X *= 1 / (1 + (f0 / np.maximum(f, 1)) ** 4) / (1 + (f / f1) ** 4); x = np.fft.irfft(X, n); return x / (np.abs(x).max() + 1e-9)
def seg(a, b, fi=.12, fo=.15): return np.clip((T - a) / fi, 0, 1) * np.clip((b - T) / fo, 0, 1)
buf = np.zeros((N, 2))
def put(x, at, g=0.0, pan=0.0):
    p = int(at * SR); e = min(N, p + len(x)); k = db(g)
    if p < N: buf[p:e, 0] += x[:e - p] * k * np.sqrt((1 - pan) / 2) * 1.414; buf[p:e, 1] += x[:e - p] * k * np.sqrt((1 + pan) / 2) * 1.414
def bed(x, g, pan=0.0): put(x, 0, g, pan)


def music():
    bpm = 112; b = 60 / bpm; mt = lambda m: 440 * 2 ** ((m - 69) / 12); out = np.zeros((N, 2)); prog = [(33, (57, 60, 64, 69)), (29, (53, 57, 60, 65)), (36, (55, 60, 64, 67)), (31, (55, 59, 62, 67))]
    def add(x, at, g, pan=0.):
        p = int(at * SR); e = min(N, p + len(x))
        if 0 <= p < N: out[p:e, 0] += x[:e - p] * g * (1 - max(0, pan)); out[p:e, 1] += x[:e - p] * g * (1 + min(0, pan))
    kt = np.arange(int(.32 * SR)) / SR; kick = np.sin(2 * np.pi * np.cumsum(48 + 110 * np.exp(-kt * 38)) / SR) * np.exp(-kt * 11); hat = band(int(.05 * SR), 6000, 16000, 3) * np.exp(-np.arange(int(.05 * SR)) / SR * 85); clap = band(int(.2 * SR), 900, 6000, 4) * np.exp(-np.arange(int(.2 * SR)) / SR * 24)
    for i in range(int(DUR / b) + 1):
        at = i * b; r, ch = prog[(i // 4) % 4]
        full = 1.28 <= at < 14.4 or 18.9 <= at < 29.7 or 32.7 <= at < 40.7 or 41.8 <= at < 53.9; calm = not full and at > 14
        if full or (calm and i % 4 == 0): add(kick, at, .42 if full else .30)
        if at >= 3.7 and i % 2 and full: add(clap, at, .10 if at < 32.7 else .13)
        if at >= 32.7 and full: add(kick, at + b * .75, .16 if i % 4 == 3 else 0)
        for h in (.5,) if at < 3.7 else (.25, .5, .75): add(hat, at + h * b, .05 if h == .5 else .028, .4 if h == .25 else -.4)
        for q in range(2):                                             # пульс баса восьмыми
            n = int(b * .5 * SR); t = np.arange(n) / SR; f = mt(r + (12 if q else 0)); s = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.4 for k in range(1, 7)); add(s * np.exp(-t * 7) * np.minimum(1, t / .004), at + q * b / 2, .085)
        n = int(b * .5 * SR); t = np.arange(int(.5 * SR)) / SR                                                     # щипковая мелодия
        for q, k in enumerate((0, 2, 1, 3)[i % 4:] + (0, 2, 1, 3)[:i % 4]):
            if q < 2 and at > 1.2: add((np.sin(2 * np.pi * mt(ch[k] + 12) * t) + .3 * np.sin(4 * np.pi * mt(ch[k] + 12) * t)) * np.exp(-t * 9) * np.minimum(1, t / .003), at + q * b / 2, .030, .5 - q)
    for i in range(int(DUR / b / 4) + 1):                              # пад
        r, ch = prog[i % 4]; n = int(b * 4.6 * SR); t = np.arange(n) / SR; e = np.minimum(1, t / .5) * np.minimum(1, (n / SR - t) / .5)
        for j, m in enumerate(ch):
            for d in (-.07, .07): add((np.sin(2 * np.pi * mt(m + d) * t) + .25 * np.sin(4 * np.pi * mt(m + d) * t)) * e, i * 4 * b, .017 if i * 4 * b < 40 else .025, d * 8)
    return out * (np.clip(T / .25, 0, 1) * np.clip((DUR - T) / .9, 0, 1) ** .7)[:, None]


def squeak(f0=5200, n=3):
    o = []
    for i in range(n): t = np.arange(int(.075 * SR)) / SR; k = t / t[-1]; o += [np.sin(2 * np.pi * np.cumsum(f0 * (1 + .30 * np.sin(np.pi * k)) * (1 + .05 * i)) / SR) * np.sin(np.pi * k) ** 1.2, np.zeros(int(.035 * SR))]
    return np.concatenate(o)


def rest(eng):
    """10–55 c. Время ударов = кадры сцен из scenes2.py"""
    U = rng.uniform; F = lambda f: f / 30
    rain = lambda a, b, g: (bed(band(N, 1800, 11000, 21) * (.8 + .2 * band(N, 1, 9, 22)) * seg(a, b, .15, .10), g, -.2), bed(band(N, 900, 7000, 23) * seg(a, b, .15, .10), g - 2, .3), [put(S('plop', 0, None, U(1.1, 2.4)), U(a, b), -30 - U(0, 6), U(-.8, .8)) for _ in range(int((b - a) * 26))])
    jet = lambda a, b, g: bed(band(N, 500, 5200, 6) * (.7 + .3 * band(N, 2, 14, 8)) * seg(a, b, .1, .08), g, .1)
    # F: тепло из-под плиты, пласт запирает его
    bed(band(N, 90, 700, 31) * (1 + .5 * np.sin(T * 31)) * seg(10.0, 10.6, .15, .08), -14); put(S('air2'), 10.12, -14); put(S('heavy_soft', 0, None, .7), F(317), -5); put(S('slam', 0, None, .8), F(317), -13); put(S('stones', 0, None, 1.1), F(318), -20)
    # G: дождь и сток
    put(S('sweep'), 10.76, -12, .3); rain(10.86, 12.2, -21); bed(band(N, 250, 1300, 24) * (1 + .5 * band(N, 3, 11, 25)) * seg(11.0, 12.2, .4, .06), -19); [put(S('plop', 0, None, .45 + .05 * i), 11.15 + i * .16, -19, U(-.4, .4)) for i in range(6)]; put(S('heavy_soft'), 11.50, -13)
    # H, I: быстро, чисто, без мешков
    put(S('woosh_long'), 11.86, -10, -.3); jet(12.2, 12.93, -17); bed(eng * seg(12.2, 12.95, .05, .05), -23); put(S('impact_soft'), 12.26, -8)
    put(S('sweep', 0, None, 1.15), 12.80, -11, -.4); put(S('pop_in'), 12.95, -14); [put(S('swoosh', 0, .4, U(1.0, 1.7)), F(404) + i * .062, -19 - U(0, 3), -.7 + i * .1) for i in range(15)]; [put(S('pop_up', 0, None, U(.5, .9)), F(404) + U(0, .85), -20 - U(0, 5), U(-.7, .7)) for _ in range(22)]; put(S('slam'), 13.50, -13); put(S('air'), 13.55, -11)
    # J: вата мокнет и садится
    put(S('slide', 0, None, .5), 14.36, -13); put(S('big_hit', 0, 2.2, .7), 14.50, -15); rain(14.62, 16.92, -20); put(S('big_hit', 0, 2.0, .45), 15.40, -11); [put(S('plop', 0, None, U(.35, .6)), U(15.5, 16.85), -18 - U(0, 6), U(-.4, .4)) for _ in range(14)]; put(S('creak', 0, None, .42), 16.05, -15); put(S('heavy_soft', 0, None, .6), 16.55, -12)
    # K: мыши
    put(S('swipe_q'), 16.88, -12); [put(S('tick', 0, None, U(1.3, 2.2)), t + U(-.012, .012), -20 - U(0, 6), .4) for t in np.arange(17.0, 18.72, .062)]; [put(S('stones', 0, .09, U(1.8, 2.6)), t, -22 - U(0, 5), .4) for t in np.arange(17.05, 18.7, .118)]; put(squeak(), 17.62, -25, -.3); put(squeak(5900, 2), 18.30, -25, .4); [put(S('tick', 0, None, U(.8, 1.1)), 16.98 + i * .055, -25, -.5) for i in range(16)]
    # L: удар куска
    put(S('air', 0, None, 1.2), 18.62, -10); put(S('big_hit', 0, 2.4), F(569), -7); put(S('slam', 0, None, .75), F(569), -8); put(S('stones', 0, None, 1.3), F(570), -13); [put(S('pop_up', 0, None, U(.9, 1.9)), F(570) + abs(rng.normal(0, .32)), -24 - U(0, 8), U(-.8, .8)) for _ in range(40)]; put(band(int(.8 * SR), 1500, 9000, 11) * np.sin(np.linspace(0, np.pi, int(.8 * SR))) ** 1.5, F(576), -22)
    # M: метель и лёд
    put(S('swoosh', 0, None, .8), 20.0, -11, .3); w1 = band(N, 260, 1500, 41) * (1 + .7 * np.sin(T * 5.2)) + .5 * band(N, 1500, 5000, 42) * (1 + .7 * np.sin(T * 7.1 + 1)); bed(w1 / np.abs(w1).max() * seg(20.05, 21.24, .12, .1), -12); [put(S('triangle', 0, .25, U(1.8, 3.2)), U(20.2, 21.0), -30 - U(0, 6), U(-.8, .8)) for _ in range(16)]; [put(S('tick', 0, None, U(1.6, 2.8)), U(20.15, 21.1), -24 - U(0, 6), U(-.6, .6)) for _ in range(24)]; put(S('heavy_soft'), 20.72, -11)
    # N: горелка
    fr = band(N, 160, 3800, 51) * (.8 + .2 * band(N, 8, 30, 52)); bed(fr * seg(21.22, F(674), .12, .12), -11, .25); put(S('swoosh', 0, None, .6), 21.14, -9, .5); [put(S('tick', 0, None, U(.7, 1.8)), U(21.4, 22.4), -20 - U(0, 8), U(-.3, .5)) for _ in range(34)]; put(S('air2'), F(668), -11, .4); put(S('heavy_soft'), 22.12, -11)
    # O: ливень
    put(S('swoosh', 0, None, 1.1), 22.58, -12, -.3); rain(22.66, 23.92, -17); [put(S('plop', 0, None, U(.5, 1.0)), U(22.8, 23.85), -19 - U(0, 6), U(-.5, .5)) for _ in range(18)]; put(S('heavy_soft'), 23.48, -11)
    # P: мышь передумала
    st = lambda a, b, g: [put(S('tick', 0, None, U(.8, 1.2)), t, g - U(0, 4), .3) for t in np.arange(a, b, .048)]; st(23.95, 24.42, -20); put(squeak(4800, 1), 24.52, -26, .3); put(squeak(6000, 3), F(742), -22, .3); put(S('swipe_q'), F(745), -13, .4); st(24.95, 25.5, -19); put(S('impact_soft'), 24.80, -11)
    # Q, R: лёгкий, весы
    put(S('air2', 0, None, 1.2), 25.44, -13); put(S('rise', 0, .8, 1.3), 25.5, -20); put(S('pop_in'), 25.80, -14); put(S('triangle', 0, 1.0, 1.3), 25.84, -26)
    put(S('swoosh'), 26.32, -14, .3); put(S('heavy_soft', 0, None, .75), F(802), -5, .3); put(S('slam', 0, None, .9), F(802), -11, .3); put(S('triangle', 0, 1.6, .55), F(803), -17); put(S('creak', 0, None, .8), F(804), -17); put(S('creak', 0, None, 1.0), F(816), -21); put(S('impact_soft'), 27.40, -10)
    # S: годы идут
    [put(S('air', 0, None, 1.1), F(844 + 16 * i) - .12, -14, (-1) ** i * .5) for i in range(3)]; [put(S('tick'), 28.15 + i * .125, -17 - 2 * (i % 2), .2 * (-1) ** i) for i in range(13)]; put(S('heavy_soft'), 29.08, -12)
    # T, U: а какой вам зальют?
    put(S('big_hit', 0, 2.4, .6), 29.74, -11); jet(29.74, 31.08, -16); [put(S('plop', 0, None, U(.6, 1.2)), U(29.8, 31.0), -23 - U(0, 6), U(-.6, .6)) for _ in range(22)]; put(S('impact_soft'), 30.60, -9)
    put(S('heavy_soft', 0, None, .7), F(940), -5, -.4); put(S('stones', 0, None, .7), F(940), -15, -.4); put(S('slam', 0, None, .85), F(947), -8, .4); put(S('stones', 0, None, 1.4), F(948), -15, .4); put(S('big_hit', 0, 1.8, .8), F(958), -14)
    # W: настоящий
    put(S('rise', 0, .9, 1.2), 32.10, -16); put(S('big_hit', 0, 2.4), 32.80, -8); put(band(int(1.5 * SR), 1500, 9000, 12) * np.sin(np.linspace(0, np.pi, int(1.5 * SR))) ** 1.5, 32.85, -22); put(S('triangle', 0, 1.6), 33.60, -20); put(S('heavy_soft'), 33.60, -10)
    # X: песок сдуло
    put(S('air2'), 34.30, -17); sd = band(N, 2500, 12000, 61) * (.7 + .3 * band(N, 5, 25, 62)); bed(sd * seg(F(1039), 35.24, .08, .25), -13, .3); put(S('woosh_long'), F(1036), -8, .3); put(S('impact_soft'), 34.76, -8)
    # Y: пенобетон вдребезги
    put(S('air', 0, None, 1.3), 35.30, -13); put(S('big_hit', 0, 2.0, .85), F(1069), -7); put(S('slam', 0, None, .6), F(1069), -7); put(S('stones', 0, None, .8), F(1069), -9); put(S('stones', 0, None, 1.2), F(1073), -13, .4); put(S('stones', 0, None, 1.0), F(1078), -16, -.4)
    # Z: честные весы
    put(S('swoosh'), 36.24, -13, -.3); put(S('heavy_soft', 0, None, .9), F(1101), -7, -.2); put(S('triangle', 0, .8, .8), F(1102), -24); [put(S('tick', 0, None, 1.25), F(1102) + .055 * i ** 1.12, -19, .2) for i in range(15)]; put(S('impact_soft'), 37.20, -10); put(S('pop_in'), 37.90, -14)
    # ZA: сделал и забыл
    put(S('woosh_long'), 38.52, -10, .3); [put(S('air', 0, None, .9), F(1163 + 20 * i), -16, (-1) ** i * .5) for i in range(3)]; [put(S('tick'), 38.8 + i * .125, -21, .2 * (-1) ** i) for i in range(10)]; bed(w1 / np.abs(w1).max() * seg(39.3, 40.3, .3, .3), -20); put(S('slam'), 40.06, -11)
    # ZB: финал
    put(S('sweep', 0, None, .8), 40.58, -11, -.3); put(S('big_hit', 0, 2.4), 40.92, -10); put(S('woosh_long', 0, None, .8), 41.35, -10); put(S('heavy_soft'), 42.04, -9); bed(band(N, 300, 1400, 71) * (1 + .5 * np.sin(T * 2.1)) * seg(40.8, DUR, .6, .6), -25); put(S('impact_soft'), 43.04, -9); put(S('big_hit', 0, 2.4, .9), 44.06, -13); put(S('triangle', 0, 1.4), 44.10, -20)
    # ZC: образцы, рулетка, плашка
    put(S('swoosh', 0, None, .9), 45.44, -12, .3); [(put(S('heavy_soft', 0, None, .8 + .12 * i), F(1375 + 6 * i), -7, -.4 + .4 * i), put(S('slam', 0, None, .9 + .1 * i), F(1375 + 6 * i), -14, -.4 + .4 * i), put(S('stones', 0, .5, 1.3), F(1376 + 6 * i), -20, -.4 + .4 * i)) for i in range(3)]; put(S('slide', 0, None, 1.3), F(1393), -13); [put(S('tick', 0, None, 1.7), F(1393) + .9 * (i / 26) ** 1.8, -21, -.4 + i * .03) for i in range(26)]; put(S('air', 0, None, 1.2), F(1437), -12); put(S('woosh_long', 0, None, 1.1), F(1446), -17, .2); put(S('swoosh'), F(1502), -13); put(S('heavy_soft', 0, None, .85), F(1511), -6); put(S('slam'), F(1511), -9); put(S('big_hit', 0, 2.0), F(1511), -12); put(S('stones', 0, None, 1.2), F(1512), -15); put(S('pop_in'), 51.50, -8); put(S('impact_soft'), 51.52, -11); put(S('triangle', 0, 1.6), 51.54, -19); [(put(S('heavy_soft', 0, None, .9 + .12 * i), F(1553 + i), -11, -.4 + .4 * i), put(S('stones', 0, .5, 1.3), F(1554 + i), -21, -.4 + .4 * i)) for i in range(3)]; put(S('swoosh', 0, None, .8), 52.9, -19, -.3); put(S('heavy_soft'), 54.0, -10); put(S('triangle', 0, 1.0, .8), 54.0, -18)


def main():
    global buf
    v = np.zeros(N); x = dec(f'{ROOT}/audio/voice.mp3')[:N]; v[:len(x)] = x; p2 = f'{ROOT}/audio/voice2.mp3'; x2 = dec(p2) * db(-1.7) if os.path.exists(p2) else np.zeros(1); a2 = int(45.62 * SR); e2 = min(N, a2 + len(x2)); v[a2:e2] += x2[:e2 - a2]; v /= np.abs(v).max()
    m = music()
    # ночь: ветер, далёкий город
    bed(band(N, 180, 700, 1) * (1 + .4 * np.sin(T * 1.1)) * seg(1.33, DUR, .3, .5), -27); bed(band(N, 40, 130, 2) * seg(1.33, DUR, .3, .5), -26)
    # A: гранулы слетаются, удар титра
    put(S('rise', 0, .9, 1.5), 0, -17); put(S('big_hit', 0, 2.2), .12, -12); [put(S('pop_up', 0, None, rng.uniform(.8, 1.7)), rng.uniform(.0, .62), -24 - rng.uniform(0, 8), rng.uniform(-.8, .8)) for _ in range(46)]; put(S('stones', 0, None, 1.5), .42, -20)
    # B: пролёт к дому
    put(S('woosh_long'), 1.12, -11, -.3); put(S('impact_soft'), 2.30, -12); put(S('pop_in'), 1.62, -17); put(S('pop_in', 0, None, .9), 2.72, -16)
    # C: насос стучит, рукав пульсирует, взлёт камеры
    eng = sum(np.sin(2 * np.pi * 27 * k * T + k) / k for k in range(1, 9)) * (.6 + .4 * np.sin(2 * np.pi * 13.5 * T)) + .5 * band(N, 200, 1800, 5) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 13.5 * T))); eng /= np.abs(eng).max(); bed(eng * seg(3.62, 5.25, .08, .4), -16, -.25); bed(eng * seg(1.4, 3.7, .5, .1), -33); bed(eng * seg(5.0, 7.7, .3, .1), -31)
    put(S('sweep'), 3.58, -11, .3); put(S('heavy_soft'), 4.46, -11); [put(S('plop', 0, None, rng.uniform(.6, .8)), 3.8 + i * .3, -19, .3) for i in range(5)]; put(S('swoosh', 0, None, .75), 4.72, -10); put(S('air'), 4.75, -12); put(S('impact_soft'), 5.38, -9)
    # струя и гранулы
    fl = band(N, 500, 5200, 6) * (.7 + .3 * band(N, 2, 14, 8)); bed(fl * seg(5.05, 7.66, .3, .06), -20, .2); [put(S('plop', 0, None, rng.uniform(.7, 1.5)), rng.uniform(5.3, 7.5), -25 - rng.uniform(0, 7), rng.uniform(-.6, .6)) for _ in range(34)]
    # D: масса разливается
    put(S('sweep', 0, None, .8), 5.98, -13, -.3); bed(band(N, 60, 420, 9) * seg(6.15, 7.66, .7, .06), -17); put(S('heavy_soft'), 6.60, -11); put(S('heavy_soft', 0, None, .85), 7.23, -10)
    # E: сетка швов вспыхивает и стирается лучом
    put(S('swipe_q'), 7.62, -12); [put(S('tick'), 7.68 + i * .022, -21, -.7 + i * .12) for i in range(12)]; sh = band(int(.95 * SR), 1500, 9000, 11) * np.sin(np.linspace(0, np.pi, int(.95 * SR))) ** 1.5; put(sh, 7.92, -19); put(S('slide', 0, None, .55), 8.0, -14); put(S('slam'), 8.50, -10); put(S('triangle', 0, 1.6), 8.52, -21)
    # F: пласт выходит из крыши
    put(S('air2'), 8.95, -12); put(S('creak', 0, None, .6), 9.02, -20); put(S('stones', 0, None, .7), 9.05, -16); put(S('heavy_soft', 0, None, .8), 9.14, -9); put(S('impact_soft'), 9.48, -9)
    rest(eng)
    w = int(.12 * SR); e = np.convolve(np.abs(v), np.ones(w) / w, 'same'); k = np.clip(e / (e.max() * .22), 0, 1); mix = v[:, None] * .80 + m * (1 - .45 * k)[:, None] * .95 + buf * (1 - np.where(T < 10, .22, .40) * k)[:, None] * .85; mix *= np.clip((DUR - T) / .06, 0, 1)[:, None]; mix /= np.abs(mix).max() / .9
    print('дБ RMS голос %.1f музыка %.1f эффекты %.1f' % tuple(20 * np.log10(np.sqrt((q ** 2).mean()) + 1e-9) for q in (v * .8, m, buf)))
    t = '/tmp/mix.f32' if len(sys.argv) < 2 else sys.argv[1]; mix.astype(np.float32).tofile(t); subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', t, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'pcm_s16le', f'{ROOT}/audio/mix.wav'], check=True); os.remove(t)


if __name__ == '__main__': main()
