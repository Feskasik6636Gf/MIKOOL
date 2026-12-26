#!/usr/bin/env python3
"""Звук «Два дома. Одна ночь»: голос + музыка (своя, синтез) + эффекты по сценам. -> audio/mix_noch.wav (−14 LUFS)"""
import os, subprocess, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from plan import N as NF, FPS, W_TERM, W_OPEN
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SFX = os.path.join(R, '../krysha3d/sfx'); SR = 48000; DUR = NF / FPS; N = int(DUR * SR); T = np.arange(N) / SR; db = lambda g: 10 ** (g / 20); rng = np.random.default_rng(11); U = rng.uniform
dec = lambda p: np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', p, '-f', 'f64le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, dtype=np.float64).copy()
C_ = {}
def S(n, maxlen=None, rate=1.):
    if n not in C_: x = dec(f'{SFX}/{n}.wav'); C_[n] = x / (np.abs(x).max() + 1e-9)
    x = C_[n]
    if rate != 1: x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
    if maxlen and len(x) > maxlen * SR: x = x[:int(maxlen * SR)].copy(); f = min(int(.12 * SR), len(x) // 2); x[-f:] *= np.linspace(1, 0, f)
    return x
def band(n, f0, f1, seed=0):
    X = np.fft.rfft(np.random.default_rng(seed).standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); X *= 1 / (1 + (f0 / np.maximum(f, 1)) ** 4) / (1 + (f / f1) ** 4); x = np.fft.irfft(X, n); return x / (np.abs(x).max() + 1e-9)
seg = lambda a, b, fi=.12, fo=.15: np.clip((T - a) / fi, 0, 1) * np.clip((b - T) / fo, 0, 1)
fx, mu, dr = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2))
def put(b, x, at, g=0., pan=0.):
    p = int(at * SR); e = min(N, p + len(x)); k = db(g)
    if 0 <= p < N: b[p:e, 0] += x[:e - p] * k * np.sqrt((1 - pan) / 2) * 1.414; b[p:e, 1] += x[:e - p] * k * np.sqrt((1 + pan) / 2) * 1.414
bed = lambda x, g, pan=0.: put(fx, x, 0, g, pan)
mt = lambda m: 440 * 2 ** ((m - 69) / 12); tt = lambda d: np.arange(int(d * SR)) / SR
def reverb(b, dur=2.6, wet=.35, seed=5):
    n = int(dur * SR); t = np.arange(n) / SR; o = np.zeros_like(b); L = 1 << int(np.ceil(np.log2(len(b) + n)))
    for c in range(2): h = band(n, 200, 5200, seed + c) * np.exp(-t * 6.9 / dur) * np.clip(t / .012, 0, 1); h /= np.sqrt((h ** 2).sum()); o[:, c] = np.fft.irfft(np.fft.rfft(b[:, c], L) * np.fft.rfft(h, L), L)[:len(b)]
    return b + o * wet


# ---------------------------------------------------------------- музыка
def pad(ch, a, b, g=-24, bright=1., fi=.9, fo=1.2):
    d = b - a + fo; t = tt(d); e = np.clip(t / fi, 0, 1) ** 1.3 * np.clip((d - t) / fo, 0, 1) ** 1.3
    for i, m in enumerate(ch):
        for q, dt in enumerate((-.08, .05, .11)): f = mt(m + dt); x = sum(np.sin(2 * np.pi * f * k * t + rng.uniform(0, 6)) / k ** (2.1 - .5 * bright) for k in range(1, 7)) * (1 + .12 * np.sin(2 * np.pi * (.21 + .07 * q) * t + i)); put(mu, x * e, a, g, (-.7, 0, .7)[q])
def key(m, at, g=-16, d=2.6, pan=0., soft=1.):
    """мягкое пианино / шкатулка"""
    t = tt(d); f = mt(m); x = sum(a * np.sin(2 * np.pi * f * k * np.sqrt(1 + .0004 * k * k) * t) * np.exp(-t * (1.5 + .9 * k) * soft) for k, a in ((1, 1), (2, .42), (3, .20), (4, .10), (5, .05))); x += .05 * band(len(t), 1500, 5000, m) * np.exp(-t * 90); put(mu, x * np.minimum(1, t / .003) * np.clip((d - t) / .3, 0, 1), at, g, pan)
def bass(m, at, d, g=-15): t = tt(d); f = mt(m); put(mu, np.tanh(1.4 * sum(np.sin(2 * np.pi * f * k * t) / k ** 1.5 for k in range(1, 6))) * np.minimum(1, t / .01) * np.clip((d - t) / .12, 0, 1), at, g)
def boom(at, g=-8, f=42, d=2.2): t = tt(d); put(dr, np.sin(2 * np.pi * np.cumsum(f + 70 * np.exp(-t * 22)) / SR) * np.exp(-t * 2.6) + .25 * band(len(t), 60, 900, int(at * 10)) * np.exp(-t * 9), at, g)
def kick(at, g=-10): t = tt(.34); put(dr, np.sin(2 * np.pi * np.cumsum(46 + 105 * np.exp(-t * 36)) / SR) * np.exp(-t * 10), at, g)
def heart(at, g=-12): [put(dr, np.sin(2 * np.pi * np.cumsum(40 + 34 * np.exp(-tt(.26) * 30)) / SR) * np.exp(-tt(.26) * 14), at + o, g + q) for o, q in ((0, 0), (.23, -4))]
def riser(a, b, g=-16, f0=300, f1=7000):
    d = b - a; t = tt(d); k = t / d; x = np.zeros(len(t))
    for i in range(7): lo = f0 * (f1 / f0) ** (i / 7); x += band(len(t), lo, lo * 1.6, 90 + i) * np.exp(-((k * 7 - i) / 1.1) ** 2)
    put(fx, x * k ** 1.4, a, g)


def music():
    # вечер, свет горит: тёплый спокойный аккорд — и обрыв вместе со светом
    pad((57, 60, 64, 69), 0, 2.6, -27, .6, .5, .9); [key(m, at, -19, 2.2, p) for m, at, p in ((76, .10, .3), (72, .76, -.3), (69, 1.40, .2), (64, 2.05, -.2))]
    # темнота: низкий гул и сердце
    pad((33, 45, 52), 3.4, 13.4, -23, .3, 1.6, .5); pad((57, 58), 8.6, 13.3, -33, .4, 2.5, .3); [heart(3.98 + i * 1.02, -13 - (1 if i > 2 else 0)) for i in range(9)]; [key(m, at, -21, 3.2, p, .8) for m, at, p in ((57, 3.98, -.3), (60, 5.08, .3), (56, 6.20, 0), (57, 8.90, -.3), (52, 10.24, .3), (53, 11.50, 0), (52, 12.90, 0))]
    # второй дом: шкатулка и тепло
    pad((53, 57, 60, 65), 13.55, 15.1, -25, .7, .35, .7); pad((48, 55, 60, 64), 15.1, 16.75, -25, .7, .4, .35); bass(41, 13.6, 1.45, -20); bass(36, 15.1, 1.5, -20); [key(m, 13.62 + i * .375, -18, 1.9, (-1) ** i * .35) for i, m in enumerate((77, 72, 81, 76, 79, 72, 76, 84))]
    # почему? — пауза; тепловизор — ход вперёд
    boom(16.94, -11, 38); pad((45, 52, 57), 17.6, 19.2, -27, .5, .8, .3); b = .6; g0 = 19.24; pr = [(33, (57, 60, 64)), (29, (53, 57, 60)), (36, (55, 60, 64)), (31, (55, 59, 62))]
    for i in range(int((31.3 - g0) / b)):
        at = g0 + i * b; r, ch = pr[(i // 4) % 4]; calm = 28.95 < at < 31.4
        if not calm: kick(at, -12 if i % 2 == 0 else -15)
        for q in range(4): m = ch[(q + i) % 3] + 12 * (q % 2); key(m, at + q * b / 4, -25 if calm else -22, .5, (-.5, .5, -.2, .2)[q], 2.6)
        if i % 4 == 0: pad(ch, at, at + 4 * b, -29 if not calm else -26, .7, .3, .5); bass(r, at, 3.8 * b, -19)
        if i % 2 and not calm: put(dr, band(int(.09 * SR), 5000, 14000, i) * np.exp(-tt(.09) * 60), at, -28, .3)
    # метель: нарастание
    pad((33, 45, 52, 57), 31.3, 33.4, -23, .9, .5, .2); [kick(31.44 + i * .3, -16 + i * .8) for i in range(6)]
    # зима проверит
    for i, (at, r, ch) in enumerate(((33.50, 33, (57, 60, 64, 69)), (34.54, 29, (53, 57, 60, 65)))): boom(at, -8); pad(ch, at, at + 1.05, -23, 1., .08, .3); bass(r, at, 1.0, -16); [key(m + 12, at + q * .15, -20, 1.2, (-.4, .4, 0, .3)[q % 4]) for q, m in enumerate(ch)]
    boom(35.98, -7, 36, 2.6); pad((40, 52, 56, 59), 35.58, 37.0, -28, .5, .6, .25)
    # концовка: светлый аккорд
    boom(37.22, -9, 44); pad((41, 53, 57, 60, 65), 37.2, 38.9, -23, .9, .1, .6); pad((43, 55, 59, 62, 67), 38.9, 39.8, -23, .9, .25, .4); pad((36, 48, 55, 60, 64, 72), 39.75, 40.45, -22, .9, .15, .55); bass(29, 37.22, 1.7, -17); bass(31, 38.9, .9, -17); bass(36, 39.75, 1.2, -16); [key(m, at, -17, 1.9, p) for m, at, p in ((77, 37.45, .3), (81, 37.75, -.3), (84, 38.05, .2), (79, 38.9, -.2), (83, 39.2, .3), (84, 39.75, 0), (88, 40.0, .2))]


# ---------------------------------------------------------------- эффекты
def beep(f, d=.07): t = tt(d); return np.sin(2 * np.pi * f * t) * np.minimum(1, t / .004) * np.clip((d - t) / .015, 0, 1)
def powerdown(d=.9, f=240): t = tt(d); k = t / d; ph = 2 * np.pi * np.cumsum(f * np.exp(-k * 3.2)) / SR; return sum(np.sin(ph * q) / q for q in (1, 2, 3, 5)) * (1 - k) ** 1.5 * np.minimum(1, t / .01)
def effects():
    g_ = 1 + .55 * np.sin(T * .9 + 1) * np.sin(T * .37); w1, w2 = band(N, 170, 620, 1) * g_, band(N, 420, 1500, 2) * (1 + .7 * np.sin(T * 1.3) * np.sin(T * .53 + 2)); out = seg(0, 5.55, .2, .05) + seg(16.93, 31.42, .15, .1) + seg(33.4, DUR, .3, .8); inn = seg(5.55, 13.5, .05, .1) + .35 * seg(13.55, 16.93, .2, .05); bed(w1 * (out + .45 * inn), -21, -.2); bed(w2 * (out + .25 * inn), -25, .3)
    # ток в проводах, лампы — и щелчок
    hum = sum(np.sin(2 * np.pi * 100 * k * T) / k for k in (1, 2, 3, 5)); bed(hum * seg(0, 3.34, .3, .03), -33); put(fx, powerdown(1.1, 260), 3.30, -13); put(fx, S('slam', None, .7), 3.32, -9); [put(fx, S('tick', None, U(.6, .9)), 2.82 + i * .075, -17 - .4 * i, -.6 + i * .15) for i in range(9)]; boom(3.36, -8, 40)
    put(fx, S('swoosh', None, .9), 3.84, -15); put(fx, S('impact_soft'), 4.42, -14); put(fx, S('impact_soft', None, 1.15), 5.06, -15)
    # котлы гудят и встают
    fl = band(N, 90, 900, 3) * (.8 + .2 * band(N, 8, 30, 4)); bed(fl * seg(5.55, 6.20, .04, .10), -13); bed(np.sin(2 * np.pi * 50 * T) * seg(5.55, 6.20, .04, .06), -27); put(fx, powerdown(.8, 180), 6.14, -14); [put(fx, S('tick', None, .55), at, -8, p) for at, p in ((6.12, -.5), (6.155, .5))]; put(fx, S('heavy_soft', None, .7), 6.16, -11); [put(fx, S('triangle', .12, U(1.5, 2.4)), 6.5 + i * .19, -34, U(-.6, .6)) for i in range(5)]
    # часы: стрелки бегут, потом обычный ход
    put(fx, S('swoosh', None, 1.1), 7.44, -16); [put(fx, S('tick', None, 1.5 + .1 * (i % 2)), at, -17, -.3) for i, at in enumerate(np.concatenate([np.arange(7.62, 8.5, .055), np.arange(11.10, 11.86, .045)]))]; [put(fx, S('tick', None, .95 + .12 * (i % 2)), at, -21 - 3 * (at > 9.2), -.3) for i, at in enumerate([*np.arange(8.75, 11.05, .5), *np.arange(12.0, 13.5, .5)])]; put(fx, S('triangle', 1., .8), 8.18, -26); put(fx, S('triangle', 1.2, .7), 11.50, -24)
    # дом остывает: скрипы, иней
    put(fx, S('creak', None, .55), 9.3, -23, .4); put(fx, S('creak', None, .45), 10.5, -23, -.4); [put(fx, S('triangle', .2, U(2.2, 3.6)), U(9, 13.3), -36 - U(0, 5), U(-.8, .8)) for _ in range(20)]; put(fx, S('swoosh', None, .6), 11.95, -16); bed(band(N, 500, 1900, 8) * seg(12.0, 13.45, .5, .1), -24)
    for at in (12.35, 13.0): n = int(.55 * SR); put(fx, band(n, 900, 4200, int(at * 9)) * np.sin(np.linspace(0, np.pi, n)) ** 2, at, -26, .2)
    # тёплая волна, свеча
    put(fx, S('woosh_long', None, .9), 13.36, -13); put(fx, S('triangle', 1.6, 1.0), 13.78, -25); [put(fx, S('tick', None, U(1.8, 3.)), U(13.9, 16.8), -33 - U(0, 6), U(-.6, .2)) for _ in range(24)]
    # прибор включается, луч
    put(fx, S('swoosh', None, 1.), 16.84, -16); [put(fx, beep(f), at, -21, .2) for f, at in ((1320, 17.80), (1760, 17.90), (2640, 18.02))]; riser(17.9, 18.40, -19); n = int((W_TERM[1] - W_TERM[0]) * SR); t = np.arange(n) / SR; put(fx, (np.sin(2 * np.pi * np.cumsum(420 + 1700 * t / t[-1]) / SR) * .4 + band(n, 1500, 9000, 12)) * np.sin(np.linspace(0, np.pi, n)) ** .7, W_TERM[0], -16); put(fx, S('heavy_soft', None, .8), W_TERM[1], -9); put(fx, S('triangle', 1.2, 1.2), W_TERM[1], -26)
    bed(sum(np.sin(2 * np.pi * f * T) for f in (221, 331.5)) * (.7 + .3 * np.sin(2 * np.pi * 6 * T)) * seg(18.0, 25.3, .3, .05), -41)
    for at in (19.32, 22.77): [put(fx, beep(f, .06), at + q, -20, .3) for f, q in ((1980, 0), (1980, .11))]
    put(fx, S('woosh_long', None, .85), 19.9, -15, -.3); st = band(N, 1600, 8000, 13) * (.75 + .25 * band(N, 2, 9, 14)); bed(st * seg(20.5, 22.4, .5, .5), -20, -.2); put(fx, S('air', None, .7), 21.42, -13); put(fx, S('woosh_long', None, .75), 22.10, -12, .4); put(fx, S('impact_soft', None, .7), 23.28, -13); put(fx, S('impact_soft'), 24.80, -13)
    # разрез
    put(fx, S('big_hit', 2., .8), 25.32, -11); put(fx, S('slide', None, .75), W_OPEN[0], -11); n = int(.65 * SR); put(fx, band(n, 700, 5000, 15) * np.sin(np.linspace(0, np.pi, n)), W_OPEN[0], -18); put(fx, S('slam', None, .75), W_OPEN[1], -11); put(fx, S('woosh_long', None, .9), 26.45, -11, .3)
    # заливка: насос глухо, масса ложится шлепками
    e = sum(np.sin(2 * np.pi * 24 * k * T + k) / k for k in range(1, 8)) * (.6 + .4 * np.sin(2 * np.pi * 6 * T)); e /= np.abs(e).max(); bed(e * seg(27.2, 29.05, .25, .35), -21, .2); sd = band(N, 900, 5200, 16) * (.6 + .4 * band(N, 5, 22, 17)); bed(sd * seg(27.35, 29.02, .15, .2), -20); [put(fx, S('plop', None, U(.38, .62)), at, -17 - U(0, 5), U(-.2, .4)) for at in np.arange(27.45, 28.95, .13)]; put(fx, S('heavy_soft', None, .7), 28.44, -10)
    put(fx, S('swoosh', None, 1.05), 27.16, -14, .3); put(fx, S('impact_soft', None, .8), 27.30, -12);
    put(fx, S('swoosh', None, .7), 29.05, -14, -.3); put(fx, S('impact_soft'), 29.44, -13); put(fx, S('triangle', 1.6, .9), 30.62, -27)
    # метель
    bz = band(N, 260, 1700, 21) * (1 + .6 * np.sin(T * 4.3)) + .55 * band(N, 1500, 5200, 22) * (1 + .7 * np.sin(T * 6.7 + 1)); bz /= np.abs(bz).max(); bed(bz * (seg(31.35, 33.5, .25, .4) + .30 * seg(33.3, 36.5, .3, 1.5)), -10); t = T; wh = np.sin(2 * np.pi * np.cumsum(620 + 170 * np.sin(t * 2.3) + 60 * np.sin(t * 5.1)) / SR) * (.5 + .5 * np.sin(t * 1.9)); bed(wh * seg(31.5, 33.4, .5, .4), -30, .4); riser(32.0, 33.48, -14); put(fx, S('woosh_long', None, .8), 31.24, -10)
    # вопрос и концовка
    put(fx, S('woosh_long', None, .75), 33.22, -11, -.2); put(fx, S('woosh_long', None, .85), 35.0, -16, .3)
    put(fx, S('slam', None, .7), 33.52, -13); put(fx, S('slam', None, .8), 34.56, -13); put(fx, S('big_hit', 2.2, .75), 35.98, -9); put(fx, S('swoosh'), 37.08, -13); put(fx, S('pop_in'), 37.45, -9); put(fx, S('impact_soft'), 37.47, -11); put(fx, S('triangle', 1.6), 37.49, -20)


sm_ = lambda a, b: (lambda k: k * k * (3 - 2 * k))(np.clip((T - a) / (b - a), 0, 1))[:, None]
if __name__ == '__main__':
    v = np.zeros(N); x = dec(f'{R}/audio/noch.mp3')[:N]; v[:len(x)] = x; v /= np.abs(v).max(); music(); effects(); m = reverb(mu, 2.8, .45) * .27 * (1 + .35 * sm_(36.6, 37.6)) + dr * .55; rm0 = lambda q: 20 * np.log10(np.sqrt((q ** 2).mean()) + 1e-9); print('барабаны %.1f' % rm0(dr * .55)); f = reverb(fx, 1.4, .10, 9); print('пики: музыка %.2f эффекты %.2f' % (np.abs(m).max(), np.abs(f).max()))
    w = int(.10 * SR); e = np.convolve(np.abs(v), np.ones(w) / w, 'same'); k = np.clip(e / (e.max() * .22), 0, 1); k = np.convolve(k, np.ones(w) / w, 'same'); mix = v[:, None] * .82 + m * (1 - .42 * k)[:, None] * 1.0 + f * (1 - .38 * k)[:, None] * .95; mix *= (np.clip(T / .03, 0, 1) * np.clip((DUR - T) / .35, 0, 1))[:, None]; mix /= np.abs(mix).max() / .9
    rm = lambda q: 20 * np.log10(np.sqrt((q ** 2).mean()) + 1e-9); print('дБ RMS: голос %.1f музыка %.1f эффекты %.1f' % (rm(v * .82), rm(m), rm(f)))
    [print(f'{a:5.1f}-{a + 2:4.1f}  голос {rm(v[int(a * SR):int((a + 2) * SR)] * .82):6.1f}  музыка {rm(m[int(a * SR):int((a + 2) * SR)]):6.1f}  эффекты {rm(f[int(a * SR):int((a + 2) * SR)]):6.1f}') for a in np.arange(0, DUR - 1, 2)]
    t = os.path.join(os.environ.get('TMPDIR', '/tmp'), 'mixn.f32'); mix.astype(np.float32).tofile(t); subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', t, '-af', 'alimiter=limit=0.85:attack=4:release=60,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'pcm_s16le', f'{R}/audio/mix_noch.wav'], check=True); os.remove(t)
