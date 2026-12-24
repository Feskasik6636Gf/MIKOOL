#!/usr/bin/env python3
"""Звук первых 10 секунд: голос + тёмный пульс + стройка (насос, струя, гранулы) + переходы. -> audio/mix.m4a (−14 LUFS)"""
import os, subprocess, sys, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SFX = os.path.join(ROOT, 'sfx'); SR = 48000; DUR = 10.0; N = int(DUR * SR); rng = np.random.default_rng(7); T = np.arange(N) / SR; db = lambda g: 10 ** (g / 20)


def dec(p): return np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', p, '-f', 'f64le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, dtype=np.float64).copy()
_c = {}
def S(n, g=0.0, maxlen=None, rate=1.0):
    if n not in _c: x = dec(f'{SFX}/{n}.wav'); _c[n] = x / (np.abs(x).max() + 1e-9)
    x = _c[n]
    if rate != 1: x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
    if maxlen and len(x) > maxlen * SR: x = x[:int(maxlen * SR)].copy(); f = int(.12 * SR); x[-f:] *= np.linspace(1, 0, f)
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
        if at >= 1.33 - .05: add(kick, at, .42)
        if at >= 3.7 and i % 2: add(clap, at, .10)
        for h in (.5,) if at < 3.7 else (.25, .5, .75): add(hat, at + h * b, .05 if h == .5 else .028, .4 if h == .25 else -.4)
        for q in range(2):                                             # пульс баса восьмыми
            n = int(b * .5 * SR); t = np.arange(n) / SR; f = mt(r + (12 if q else 0)); s = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.4 for k in range(1, 7)); add(s * np.exp(-t * 7) * np.minimum(1, t / .004), at + q * b / 2, .085)
        n = int(b * .5 * SR); t = np.arange(int(.5 * SR)) / SR                                                     # щипковая мелодия
        for q, k in enumerate((0, 2, 1, 3)[i % 4:] + (0, 2, 1, 3)[:i % 4]):
            if q < 2 and at > 1.2: add((np.sin(2 * np.pi * mt(ch[k] + 12) * t) + .3 * np.sin(4 * np.pi * mt(ch[k] + 12) * t)) * np.exp(-t * 9) * np.minimum(1, t / .003), at + q * b / 2, .030, .5 - q)
    for i in range(5):                                                 # пад
        r, ch = prog[i % 4]; n = int(b * 4.6 * SR); t = np.arange(n) / SR; e = np.minimum(1, t / .5) * np.minimum(1, (n / SR - t) / .5)
        for j, m in enumerate(ch):
            for d in (-.07, .07): add((np.sin(2 * np.pi * mt(m + d) * t) + .25 * np.sin(4 * np.pi * mt(m + d) * t)) * e, i * 4 * b, .017, d * 8)
    return out * (np.clip(T / .25, 0, 1) * np.clip((DUR - T) / .35, 0, 1))[:, None]


def main():
    global buf
    v = np.zeros(N); x = dec(f'{ROOT}/audio/voice.mp3')[:N]; v[:len(x)] = x; v *= np.clip((9.985 - T) / .05, 0, 1); v /= np.abs(v).max()
    m = music()
    # ночь: ветер, далёкий город
    bed(band(N, 180, 700, 1) * (1 + .4 * np.sin(T * 1.1)) * seg(1.33, 10, .3, .3), -27); bed(band(N, 40, 130, 2) * seg(1.33, 10, .3, .3), -26)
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
    w = int(.12 * SR); e = np.convolve(np.abs(v), np.ones(w) / w, 'same'); k = np.clip(e / (e.max() * .22), 0, 1); mix = v[:, None] * .80 + m * (1 - .45 * k)[:, None] * .95 + buf * (1 - .22 * k)[:, None] * .85; mix *= np.clip((DUR - T) / .06, 0, 1)[:, None]; mix /= np.abs(mix).max() / .9
    print('дБ RMS голос %.1f музыка %.1f эффекты %.1f' % tuple(20 * np.log10(np.sqrt((q ** 2).mean()) + 1e-9) for q in (v * .8, m, buf)))
    t = '/tmp/mix.f32' if len(sys.argv) < 2 else sys.argv[1]; mix.astype(np.float32).tofile(t); subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', t, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'pcm_s16le', f'{ROOT}/audio/mix.wav'], check=True); os.remove(t)


if __name__ == '__main__': main()
