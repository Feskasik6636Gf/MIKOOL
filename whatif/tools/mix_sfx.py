#!/usr/bin/env python3
"""Звуковой мир первой минуты: голос (без изменений, 1:1) + эффекты Freesound (sfx/*.mp3, лицензии в sfx/credits.json).
Эффекты под речью автоматически приглушаются (sidechain по огибающей голоса), сумма никогда не выходит за 0 dBFS:
запас считается от голоса, ограничивается только шина эффектов.   python3 tools/mix_sfx.py -> audio/mix.wav (48 кГц, стерео)"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
DUR = 60.2
voice, sr = sf.read(os.path.join(ROOT, 'voice/narr.wav'), dtype='float64')
assert sr == SR
voice = voice[: int(DUR * SR)]
N = len(voice)
cache = os.path.join(ROOT, 'out/sfxwav'); os.makedirs(cache, exist_ok=True)

def load(name, rate=1.0):
    w = os.path.join(cache, f'{name}_{rate:.2f}.wav')
    if not os.path.exists(w):
        af = [] if rate == 1.0 else ['-af', f'asetrate={int(SR * rate)},aresample={SR}']
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(ROOT, 'sfx', name + '.mp3'), *af, '-ac', '1', '-ar', str(SR), w], check=True)
    x, _ = sf.read(w, dtype='float64'); return x

L = np.zeros(N); R = np.zeros(N)
SFX_GAIN = 10.0   # общий уровень шины эффектов, дБ
def db(g): return 10 ** (g / 20)
def put(name, t0, gain, t1=None, off=0.0, fade=0.05, fout=0.3, pan=0.0, rate=1.0, loop=False):
    x = load(name, rate)
    a = int(off * SR); x = x[a:]
    n = int(((t1 if t1 else t0 + len(x) / SR) - t0) * SR)
    if loop and n > len(x): x = np.tile(x, n // len(x) + 1)
    x = x[:n].copy(); n = len(x)
    fi = min(n, int(fade * SR)); fo = min(n, int(fout * SR))
    if fi: x[:fi] *= np.linspace(0, 1, fi)
    if fo: x[-fo:] *= np.linspace(1, 0, fo)
    i0 = int(t0 * SR); i1 = min(N, i0 + n); x = x[: i1 - i0] * db(gain + SFX_GAIN)
    L[i0:i1] += x * np.sqrt(0.5 * (1 - pan)); R[i0:i1] += x * np.sqrt(0.5 * (1 + pan))

# ---------------- акт 1: закатная коса, погоня (0–19.2) ----------------
put('waves', 0, -21, 19.25, off=4, fade=0.5, fout=0.15, loop=True, pan=-0.3)
put('wind', 0, -26, 19.25, off=10, fade=0.5, fout=0.15, loop=True, pan=0.3)
put('gulls', 0, -30, 7, off=3, fade=0.8, fout=1.5, pan=0.5)
put('moto_loop', 0, -21, 2.7, off=2, fade=0.3, fout=0.05)
put('moto_loop', 2.7, -16, 7.8, off=4.7, fade=0.05, fout=0.05)
put('moto_loop', 7.8, -19, 13.3, off=9.8, fade=0.05, fout=0.05)
put('moto_loop', 13.3, -15, 15.25, off=15.3, fade=0.05, fout=0.05)
put('moto_loop', 15.25, -24, 19.25, off=17.3, fade=0.05, fout=0.3)
for t in (0.6, 5.3, 13.6): put('siren', t, -24, t + 1.2, fout=0.3, pan=0.2)
put('run_sand', 0, -19, 6.1, off=1, loop=True, fout=0.05)
put('run_sand', 6.1, -11, 7.8, off=7, loop=True, fade=0.02, fout=0.05)
put('run_sand', 7.8, -18, 19.25, off=9, loop=True, fade=0.02, fout=0.2)
put('tick', 2.7, -15, 4.05, off=0.2, fade=0.02, fout=0.05)
put('splash', 4.3, -24, pan=-0.4); put('splash', 4.9, -28, pan=0.4)
for t in (4.05, 7.8, 13.3): put('whoosh2', t - 0.18, -17)
put('whoosh2', 11.55, -8); put('dust', 11.6, -14); put('wave_hand', 11.75, -18, pan=0.3)
put('riser', 16.4, -22, 17.95, fout=0.2)
put('boom', 17.95, -9); put('rumble', 17.95, -16, 19.25, fout=0.4); put('boom', 18.75, -11)
put('creature2', 18.35, -15, 19.25, off=0.3, rate=0.7, fout=0.3)
# ---------------- акт 2: утро на улице (19.2–25.4) ----------------
put('whoosh', 19.1, -14)
put('chalk', 19.25, -15, 20.7, fout=0.2)
put('suburb', 19.2, -22, 25.45, off=5, fade=0.3, fout=0.1, loop=True)
put('truck', 19.2, -22, 25.45, off=2, fade=0.3, fout=0.1, loop=True, pan=-0.2)
put('truck_pass', 19.9, -16, 21.55, off=2, fout=0.3)
put('dog', 20.6, -30, pan=0.7)
put('pant', 21.5, -15, 25.4, loop=True, fade=0.1, fout=0.4)
put('run_sand', 21.5, -20, 22.75, off=3, loop=True, fout=0.1)
put('townbell', 23.6, -27, pan=0.5)
# ---------------- акт 3: Meridian (25.4–42.1) ----------------
put('whoosh2', 25.2, -15)
put('meadow', 25.37, -21, 27.6, off=8, fade=0.2, fout=0.1, loop=True)
put('boom', 25.9, -15); put('rumble', 25.9, -24, 27.6, fout=0.3)
put('birds_fly', 26.2, -24, pan=-0.4)
put('crowd', 27.57, -22, 29.75, off=10, fade=0.1, fout=0.1)
put('boom', 28.6, -22)
put('wind', 29.75, -21, 32.22, off=40, fade=0.1, fout=0.1, loop=True)
put('click', 30.85, -16, pan=-0.2)
put('market', 32.21, -20, 35.6, off=20, fade=0.1, fout=0.1)
put('meadow', 35.59, -21, 40.0, off=30, fade=0.1, fout=0.2, loop=True)
put('creature2', 35.9, -18, 37.0, off=0.5, rate=0.6, fout=0.4)
put('boom', 36.6, -16)
put('yawn', 37.55, -17, pan=0.3)
put('boom', 38.83, -12); put('rumble', 38.83, -22, 40.0, fout=0.3)
put('scrape', 39.97, -9, 42.1, loop=True, fade=0.05, fout=0.5)
put('boom2', 39.9, -13)
put('rockfall', 40.3, -12, pan=-0.3); put('rockfall', 41.0, -14, rate=0.85, pan=0.2); put('dust', 41.6, -14)
put('wind', 39.97, -24, 42.1, off=60, fade=0.1, fout=0.1, loop=True)
# ---------------- акт 4: кухня без стены (42.1–44.6) ----------------
put('whoosh2', 41.95, -16)
put('wind', 42.1, -17, 44.62, off=70, fade=0.05, fout=0.1, loop=True, pan=-0.4)
put('dishes', 42.2, -19, 44.6, fout=0.2)
put('napkin', 42.7, -20, pan=-0.5)
put('suburb', 42.1, -28, 44.62, off=30, loop=True, fade=0.1, fout=0.1)
# ---------------- акт 5: грузовики, заправка, шоссе (44.6–60.2) ----------------
put('truck', 44.61, -18, 50.63, off=10, fade=0.05, fout=0.2, loop=True)
put('wave_hand', 44.95, -18, pan=0.4); put('horn', 45.05, -17, 45.9, fout=0.3)
put('truck_pass', 46.59, -15, 48.55, off=1, fade=0.05, fout=0.2, pan=0.3)
put('hydraulic', 47.3, -17, pan=-0.3)
put('suburb', 44.61, -27, 52.35, off=20, loop=True, fade=0.1, fout=0.2)
put('spoon', 48.6, -15, 50.6, fout=0.2)
put('truck', 50.63, -28, 52.35, off=20, fade=0.05, fout=0.2, loop=True)
put('whoosh', 52.25, -15)
put('doorbell', 52.45, -12)
put('gas_amb', 52.35, -23, 57.0, off=5, fade=0.1, fout=0.2)
put('traffic', 52.35, -27, 60.2, off=10, fade=0.2, fout=0.1, loop=True)
put('slurp', 55.7, -9, 57.0, fout=0.2)
put('whoosh2', 56.9, -16)
put('blinker', 57.0, -17, 60.2, loop=True, fade=0.02, fout=0.05, pan=-0.3)
put('truck', 57.0, -17, 60.2, off=5, loop=True, fade=0.1, fout=0.05, pan=-0.3)
put('truck_pass', 57.3, -18, 60.2, off=0, fout=0.1, pan=-0.5)
put('horn', 58.3, -20, 59.0, fout=0.3, pan=-0.6)
put('fallwhistle', 59.05, -14, 59.75, fout=0.05)
put('plop', 59.75, -10)

# ---------------- sidechain + защита от перегруза ----------------
def env(x, att, rel):
    a = np.exp(-1 / (att * SR)); r = np.exp(-1 / (rel * SR)); y = np.zeros_like(x); e = 0.0
    ax = np.abs(x)
    for i in range(0, len(x), 48):           # 1 мс шаг
        v = ax[i:i + 48].max()
        e = v + (e - v) * (a ** 48 if v > e else r ** 48)
        y[i:i + 48] = e
    return y
ve = env(voice, 0.01, 0.35)
duck = 1 - (1 - db(-7)) * np.clip(ve / 0.08, 0, 1)            # до -7 дБ под речью
L *= duck; R *= duck
# запас до 0 dBFS (0.98) от голоса; шину эффектов ограничиваем мягко
head = np.clip(0.98 - np.abs(voice), 0.0, 1.0)
need = np.maximum(np.abs(L), np.abs(R))
g = np.minimum(1.0, head / np.maximum(need, 1e-9))
gs = np.minimum(1.0, np.exp(-env(-np.log(np.maximum(g, 1e-6)), 0.0005, 0.08)))   # мгновенная атака, плавный отпуск
L *= gs; R *= gs
outL = voice + L; outR = voice + R
peak = max(np.abs(outL).max(), np.abs(outR).max())
os.makedirs(os.path.join(ROOT, 'audio'), exist_ok=True)
sf.write(os.path.join(ROOT, 'audio/mix.wav'), np.stack([outL, outR], 1), SR, subtype='PCM_24')
sp = ve > 0.05
print(f'speech: voice {20*np.log10(np.sqrt((voice[sp]**2).mean())):.1f} / sfx {20*np.log10(np.sqrt(((L[sp]+R[sp])**2/4).mean())):.1f} dBFS;  pauses: sfx {20*np.log10(np.sqrt(((L[~sp]+R[~sp])**2/4).mean())):.1f} dBFS')
print(f'mix.wav {N / SR:.2f}s peak {20 * np.log10(peak):.2f} dBFS; sfx rms {20 * np.log10(np.sqrt(((L + R) ** 2 / 4).mean()) + 1e-12):.1f} dBFS; voice rms {20 * np.log10(np.sqrt((voice ** 2).mean())):.1f} dBFS')
