#!/usr/bin/env python3
"""Звук ролика: музыка синтезируется здесь, эффекты — сэмплы из sfx/ (пак пользователя), голос — public/voice.mp3.
Времена эффектов записаны во «времени сцен» и переводятся в время ролика по src/warp.json.
  python3 tools/sound.py   ->  public/mix.m4a
"""
import os, json, subprocess, numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
DUR = 45.0
WARP = json.load(open(os.path.join(ROOT, 'src', 'warp.json')))
VO_OFF = WARP['voiceOffset']
ANC = np.array(WARP['anchors'])


def W(t_old):
    """время сцен -> время ролика"""
    return float(np.interp(t_old, ANC[:, 0], ANC[:, 1]))


_cache = {}


def S(name, gain_db=0.0, maxlen=None):
    if name not in _cache:
        raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', os.path.join(ROOT, 'sfx', name + '.wav'), '-f', 'f64le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
        x = np.frombuffer(raw, dtype=np.float64).copy()
        x /= (np.abs(x).max() + 1e-9)  # пик = 0 dBFS
        _cache[name] = x
    x = _cache[name]
    if maxlen and len(x) > maxlen * SR:
        x = x[:int(maxlen * SR)].copy(); f = int(0.15 * SR); x[-f:] *= np.linspace(1, 0, f)
    return x * 10 ** (gain_db / 20)
rng = np.random.default_rng(7)
N = int(DUR * SR)


def t_(d):
    return np.arange(int(d * SR)) / SR


def env(n, a, r):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.exp(-np.linspace(0, 6, nr))
    return e


def lp(x, cut):  # однополюсный ФНЧ
    a = np.exp(-2 * np.pi * cut / SR)
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s = (1 - a) * x[i] + a * s; y[i] = s
    return y


def bp_noise(d, f0, f1, q=0.15):
    """шум, отфильтрованный полосой, центр скользит f0->f1 (через FFT по кускам)"""
    n = int(d * SR); x = rng.standard_normal(n)
    out = np.zeros(n); hop = 1024; win = np.hanning(2 * hop)
    for st in range(0, n - 2 * hop, hop):
        seg = x[st:st + 2 * hop] * win
        fc = f0 + (f1 - f0) * (st / max(1, n))
        F = np.fft.rfft(seg); fr = np.fft.rfftfreq(len(seg), 1 / SR)
        F *= np.exp(-((np.log(fr + 1) - np.log(fc)) ** 2) / (2 * q))
        out[st:st + 2 * hop] += np.fft.irfft(F)
    return out / (np.abs(out).max() + 1e-9)


# ---------- эффекты ----------
def whoosh(d=0.45, up=False):
    x = bp_noise(d, 400 if up else 2500, 2500 if up else 500, 0.3)
    n = len(x); e = np.sin(np.linspace(0, np.pi, n)) ** 1.6
    return x * e * 0.5


def pop(f=900):
    t = t_(0.12); fr = f * (1 + 1.5 * np.exp(-t * 60))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 35) * 0.45


def tick():
    t = t_(0.03); return np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 220) * 0.25


def thud(f=70, d=0.45, g=0.9):
    t = t_(d); fr = f * (1 + 2.5 * np.exp(-t * 30))
    s = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 9)
    c = rng.standard_normal(len(t)) * np.exp(-t * 80) * 0.25
    return (s + lp(c, 1500)) * g


def plink():
    t = t_(0.35); fr = 1400 * np.exp(-t * 6) + 500
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 14) * 0.35


def saw_stroke(d=0.19):
    x = bp_noise(d, 3000, 4500, 0.2)
    t = t_(d)[:len(x)]
    gr = 0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 60 * t))  # «зубья»
    return x * np.sin(np.linspace(0, np.pi, len(x))) * gr * 0.35


def crack():
    t = t_(0.3); x = rng.standard_normal(len(t)) * np.exp(-t * 25)
    return (lp(x, 2500) * 0.9 + thud(90, 0.3, 0.5)[:len(t)])


def slam():
    t = t_(0.5)
    return thud(55, 0.5, 1.0) + lp(rng.standard_normal(len(t)) * np.exp(-t * 30), 4000) * 0.3


def chime():
    t = t_(2.5); s = np.zeros(len(t))
    for f, a in [(880, 1), (1318.5, 0.6), (1760, 0.35), (2637, 0.2)]:
        s += np.sin(2 * np.pi * f * t) * a * np.exp(-t * (1.6 + f / 2000))
    return s * 0.18


def riser(d=1.2):
    x = bp_noise(d, 300, 4000, 0.25)
    return x * np.linspace(0, 1, len(x)) ** 2 * 0.35


def rattle(d):
    out = np.zeros(int(d * SR))
    for _ in range(int(d * 70)):
        p = int(rng.uniform(0, d - 0.05) * SR); tk = tick() * rng.uniform(0.2, 0.7)
        out[p:p + len(tk)] += tk
    return out


# ---------- музыка: тёплый пад + мягкий бит, 100 bpm ----------
def music():
    bpm = 100; beat = 60 / bpm; bar = beat * 4
    out = np.zeros(N)
    chords = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 67]]  # Am7 Fmaj7 C G
    mt = lambda m: 440 * 2 ** ((m - 69) / 12)
    t_all = np.arange(N) / SR
    for b in range(int(DUR / bar) + 1):
        st = int(b * bar * SR); n = int(bar * SR * 1.15)
        ch = chords[b % 4]; t = np.arange(n) / SR; s = np.zeros(n)
        for m in ch:
            for det in (-0.08, 0.08):
                s += np.sin(2 * np.pi * mt(m + det) * t) + 0.3 * np.sin(4 * np.pi * mt(m + det) * t)
        s *= env(n, 0.6, 0.6) * 0.03
        e = min(N, st + n); out[st:e] += s[:e - st]
        # бас
        nb = int(bar * SR); tb = np.arange(nb) / SR
        bs = np.sin(2 * np.pi * mt(ch[0] - 12) * tb) * env(nb, 0.02, 0.3) * 0.09
        e = min(N, st + nb); out[st:e] += bs[:e - st]
    # мягкий бит с 0.8 c, затихает к финалу и возвращается
    k = thud(55, 0.35, 0.35); h = lp(rng.standard_normal(int(0.05 * SR)), 9000) * np.exp(-t_(0.05) * 90) * 0.05
    nbeats = int(DUR / beat)
    for i in range(nbeats):
        tt = 0.8 + i * beat
        if tt > 44 or W(35.3) < tt < W(38.1): continue
        p = int(tt * SR)
        if p + len(k) < N: out[p:p + len(k)] += k
        ph = int((tt + beat / 2) * SR)
        if ph + len(h) < N: out[ph:ph + len(h)] += h
    out = lp(out, 5000)
    fade = np.clip((t_all - 0) / 0.6, 0, 1) * np.clip((DUR - t_all) / 2.0, 0, 1)
    return out * fade


def place(buf, x, at, g=1.0):
    p = int(at * SR); e = min(len(buf), p + len(x))
    if p < len(buf): buf[p:e] += x[:e - p] * g


def sfx():
    b = np.zeros(N)
    P = lambda x, at, g=1.0: place(b, x, W(at), g)
    # S1: карточки влетают
    for at in (0.62, 1.9, 3.5): P(S('swoosh', -6), at)
    P(S('pop_in', -4), 0.95); P(S('pop_in', -6), 2.2); P(S('pop_in', -6), 3.8)
    # перебивки
    for at, nm in ((4.72, 'sweep'), (7.3, 'sweep'), (11.88, 'air'), (20.6, 'sweep'), (28.4, 'sweep')):
        P(S(nm, -5), at)
    for at in (16.75, 24.1, 26.72, 33.0): P(S('air2', -5), at)
    # S2: блок падает
    P(S('heavy_soft', -1), 5.1); P(S('impact_soft', -6), 5.12)
    # S3: пилюли + гранулы
    for at in (8.45, 9.2, 9.85): P(S('pop', -4), at); P(S('tick_soft', -6), at + 0.42)
    rr = np.random.default_rng(3)
    for i in range(28): P(S('pop_up', -16 - rr.uniform(0, 6)), 9.95 + rr.uniform(0, 1.6))
    for at in (10.1, 10.6, 11.1): P(S('stones', -14), at)
    # счётчики
    for at, n in ((13.8, 1.0), (19.0, 0.9), (21.15, 0.9), (25.65, 1.0), (31.45, 1.0)):
        for i in range(14): P(S('tick', -9), at + (i / 14) ** 1.6 * n)
    # S6: весы
    P(S('creak', -10), 21.45); P(S('wood_hit', -6), 21.7)
    # S7: кирпичи и стена
    for i in range(23): P(S('chip', -12), 25.42 + i * 0.04)
    for r in range(7):
        for k in range(4): P(S('plank', -13), 27.15 + r * 0.17 + k * 0.035)
    # S8: карточки, капли, галочка
    P(S('swipe_q', -6), 29.0); P(S('swipe_q', -6), 30.05); P(S('swipe_q', -6), 30.7)
    for at in (29.85, 31.15, 32.45): P(S('plop', -5), at)
    P(S('tick_soft', -4), 30.55)
    # S9: пила и раскол
    t = 33.45
    while t < 34.8:
        P(S('saw', -6), t); t += 1 / (2.6 * 2)
    P(S('chop', -2), 34.88)
    # S10: клякса + удары
    P(S('woosh_long', -6), 35.25)
    for at in (35.5, 36.25, 37.2): P(S('slam', -3), at)
    P(S('rise', -8, 1.0), 37.2)
    # S11: финал
    P(S('cinema', -6, 2.5), 38.1); P(S('triangle', -10), 38.2); P(S('slide', -8), 39.2)
    return b


def load_voice():
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(ROOT, 'public', 'voice.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    v = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    out = np.zeros(N); place(out, v, VO_OFF)
    return out


def main():
    v = load_voice(); m = music(); s = sfx()
    # дакинг музыки под голос
    e = np.abs(v); w = int(0.15 * SR); e = np.convolve(e, np.ones(w) / w, mode='same')
    duck = 1 - 0.55 * np.clip(e / (e.max() * 0.25), 0, 1)
    mix = v * 1.0 + m * duck * 0.9 + s * 0.5
    mix /= np.abs(mix).max() / 0.92
    st = np.stack([mix, mix], 1).astype(np.float32)
    tmp = os.path.join(ROOT, 'public', 'mix.f32')
    st.tofile(tmp)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', os.path.join(ROOT, 'public', 'mix.m4a')], check=True)
    os.remove(tmp)
    print('mix.m4a ok')


if __name__ == '__main__':
    main()
