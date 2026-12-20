#!/usr/bin/env python3
"""Полный микс «A Thousand Days with Death» (0–800.4 с): голос без обработки, бэды по сценам, SFX Freesound, музыка с дакингом, loudnorm -14 LUFS.
  python tools/mix_full.py -> audio/mix_full.wav"""
import numpy as np, soundfile as sf, librosa, json, os, re, subprocess, glob, warnings
from scipy.ndimage import uniform_filter1d
warnings.filterwarnings('ignore')
SR = 48000; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = lambda *p: os.path.join(ROOT, *p)
DUR = 800.4; N = int(DUR * SR)
_c = {}
def ld(name):
    if name not in _c:
        y, _ = librosa.load(A('audio', 'sfx', name + '.mp3'), sr=SR, mono=False)
        _c[name] = (np.stack([y, y]) if y.ndim == 1 else y).astype(np.float32)
    return _c[name]
def trim(y, db=-45):
    m = np.abs(y).max(0); idx = np.where(m > 10 ** (db / 20) * m.max())[0]
    return y[:, idx[0]:idx[-1] + 1] if len(idx) else y
def norm(y, peak=0.7): p = np.abs(y).max(); return y / p * peak if p > 0 else y
def put(bus, y, t, db=0.0, pan=0.0, fin=0.004, fout=0.06):
    i = int(round(t * SR)); g = 10 ** (db / 20)
    if i >= N or i < 0: return
    y = y.copy(); n = y.shape[1]; na = min(int(fin * SR), n // 2); nb = min(int(fout * SR), n // 2)
    if na: y[:, :na] *= np.linspace(0, 1, na)
    if nb: y[:, -nb:] *= np.linspace(1, 0, nb)
    m = min(n, N - i); l = min(1, 1 - pan); r = min(1, 1 + pan)
    bus[0, i:i + m] += y[0, :m] * g * l; bus[1, i:i + m] += y[1, :m] * g * r
def bed(bus, name, t0, t1, db, xf=1.0):
    """зацикленный бэд t0..t1 с плавным входом/выходом"""
    y = norm(ld(name), 0.5); L = int((t1 - t0) * SR)
    if L <= 0: return
    reps = L // y.shape[1] + 1; seg = np.tile(y, (1, reps))[:, :L].copy()
    f = min(int(xf * SR), L // 2); seg[:, :f] *= np.linspace(0, 1, f); seg[:, -f:] *= np.linspace(1, 0, f)
    i = int(t0 * SR); m = min(L, N - i); bus[:, i:i + m] += seg[:, :m] * 10 ** (db / 20)

# ---- сцены и титры из сценариев
scenes = []; txts = []
for f in sorted(glob.glob(A('src', 'tl', 'story*.ts'))):
    for line in open(f):
        m = re.match(r"\s*\{a: ([\d.]+), b: ([\d.]+), loc: '(\w+)'(.*)", line)
        if m: scenes.append((float(m[1]), float(m[2]), m[3], m[4]))
        for t in re.findall(r"\{a: ([\d.]+), b: [\d.]+, s: '", line): txts.append(float(t))
scenes.sort()
W = json.load(open(A('src', 'film', 'words.json')))
voice, _ = sf.read(A('voice', 'narr.wav')); voice = voice if voice.ndim == 1 else voice[:, 0]
voice = np.stack([voice, voice]).astype(np.float32)[:, :N]
if voice.shape[1] < N: voice = np.pad(voice, ((0, 0), (0, N - voice.shape[1])))
env = uniform_filter1d(np.abs(voice[0]), int(0.06 * SR)); speech = env > 0.02 * env.max()

amb = np.zeros((2, N), np.float32)
for a, b, loc, rest in scenes:
    under = 'lightO: UNDER' in rest
    if loc == 'crossing':
        if "rain: 'fall'" in rest: bed(amb, 'amb_rain', a, b, -21); bed(amb, 'amb_river', a, b, -24)
        else: bed(amb, 'dark_drone', a, b, -22); bed(amb, 'amb_street', a, b, -30)
    elif loc == 'train': bed(amb, 'engine', a, b, -26); bed(amb, 'wind_howl', a, b, -27)
    elif loc == 'station': bed(amb, 'amb_room', a, b, -24); bed(amb, 'crowd', a, b, -31)
    elif loc == 'glassroom': bed(amb, 'dark_drone', a, b, -24); bed(amb, 'clock_tick', a, b, -34)
    elif loc in ('lake', 'sea'):
        if under: bed(amb, 'dark_drone', a, b, -20); bed(amb, 'bubbles', a, b, -30)
        else: bed(amb, 'wind_howl', a, b, -25); bed(amb, 'amb_river', a, b, -28)
    elif loc == 'tower': bed(amb, 'wind_howl', a, b, -23)
    elif loc == 'ferry': bed(amb, 'crowd', a, b, -30); bed(amb, 'rumble', a, b, -29); bed(amb, 'amb_river', a, b, -30)
    elif loc == 'cab': bed(amb, 'amb_river', a, b, -23); bed(amb, 'dark_drone', a, b, -27)
    elif loc == 'home': bed(amb, 'amb_bedroom', a, b, -24)
    elif loc == 'cottage': bed(amb, 'amb_kitchen', a, b, -26)
EV = []
for t in txts: EV.append((t, 'chalk', -17, 0, {'maxd': 1.1}))
for a, b, loc, rest in scenes[1:]:
    EV.append((a - 0.05, 'whoosh' if int(a * 10) % 2 else 'whoosh2', -24, 0, {'maxd': 0.8}))
    if loc == 'station' and a > 100: EV.append((a + 1.0, 'engine', -30, 0.3, {'maxd': 4.0}))
    if loc == 'crossing' and "rain: 'fall'" in rest: EV.append((a + 0.1, 'thunder', -22, 0, {'maxd': 4.0}))
EV += [
 (0.2, 'thunder', -22, 0, {'maxd': 4.0}), (16.7, 'heartbeat', -16, 0, {}), (17.7, 'heartbeat', -16, 0, {}), (18.5, 'clock_tick', -18, 0, {'loop': (18.5, 2.4)}),
 (40.0, 'car_pass', -16, -0.4, {'maxd': 4.4}), (41.9, 'car_horn', -13, -0.2, {'maxd': 2.0}), (42.2, 'tire_screech', -15, -0.2, {'maxd': 1.8}),
 (43.95, 'truck_crash', -8, 0, {'maxd': 2.4}), (44.05, 'whoosh_hit', -12, 0, {'maxd': 2.5}), (45.2, 'heartbeat', -15, 0, {}), (46.3, 'heartbeat', -17, 0, {}),
 (53.0, 'pigeon', -19, 0.2, {'maxd': 2.8}), (56.4, 'metal_clink', -22, 0, {}), (60.4, 'metal_clink', -22, 0.1, {}), (64.0, 'metal_clink', -20, 0, {}),
 (118.6, 'rumble', -18, 0, {'maxd': 3}), (192.8, 'rumble', -18, 0, {'maxd': 3}), (200.3, 'rumble', -18, 0, {'maxd': 3}),
 (254.6, 'splash', -14, 0, {'maxd': 2.5}), (275.4, 'splash', -16, 0, {'maxd': 2.5}), (281.2, 'gasp', -18, 0, {'maxd': 1.5}), (282.0, 'splash', -22, 0.2, {'maxd': 2}),
 (364.0, 'thunder', -20, 0, {'maxd': 4}), (372.0, 'wood_crack', -16, 0, {'maxd': 1.5}), (384.0, 'crowd', -22, 0, {'maxd': 6}),
 (441.4, 'ding', -24, 0, {'maxd': 2}), (460.0, 'wind_howl', -22, 0, {'maxd': 5}), (500.4, 'laugh', -26, 0, {'maxd': 2}),
 (567.0, 'clock_tick', -18, 0, {'loop': (567.0, 2.2)}), (569.2, 'thunder', -14, 0, {'maxd': 4}), (569.8, 'car_splash', -14, 0, {'maxd': 3}),
 (574.0, 'wood_crack', -20, 0, {'maxd': 1.2}), (583.5, 'rubble', -20, 0, {'maxd': 2}),
 (628.6, 'heartbeat', -16, 0, {}), (629.4, 'heartbeat', -16, 0, {}), (660.0, 'goat', -40, 0, {'maxd': 0.1}),
 (700.0, 'bell', -24, 0, {'maxd': 3}), (722.0, 'car_pass', -17, 0.4, {'maxd': 4.4}), (726.5, 'engine', -20, 0.2, {'maxd': 5}),
 (741.0, 'gasp', -20, 0, {'maxd': 1.5}), (765.0, 'car_horn', -22, 0, {'maxd': 1.5}), (786.0, 'bell', -22, 0, {'maxd': 4}), (797.5, 'bell', -24, 0, {'maxd': 3}),
]
fx = np.zeros((2, N), np.float32)
for t, name, db, pan, o in sorted(EV):
    try: y = norm(trim(ld(name)), 0.7)
    except Exception as e: print('skip', name, e); continue
    if 'loop' in o: y = np.tile(y, (1, int(o['loop'][1] * SR) // y.shape[1] + 1))[:, :int(o['loop'][1] * SR)]
    if o.get('maxd'): y = y[:, :int(o['maxd'] * SR)]
    put(fx, y, t, db, pan, fout=min(0.25, 0.4 * y.shape[1] / SR))
# музыка
mus = np.zeros((2, N), np.float32); pos = 0; seq = ['dark_drone', 'music3', 'music1', 'music2', 'music3', 'music1', 'music2', 'music3']
k = 0
while pos < N:
    m = norm(ld(seq[k % len(seq)]), 0.5); n = m.shape[1]; x = int(1.5 * SR); c = m.copy(); c[:, :x] *= np.linspace(0, 1, x); c[:, -x:] *= np.linspace(1, 0, x)
    kk = min(n, N - pos); mus[:, pos:pos + kk] += c[:, :kk]; pos += n - x; k += 1
f = int(3 * SR); mus[:, :f] *= np.linspace(0, 1, f); mus[:, -f:] *= np.linspace(1, 0, f)
mus *= (1 - 0.55 * uniform_filter1d(speech.astype(np.float32), int(0.35 * SR)))[None, :]
def rms_db(y): return 20 * np.log10(np.sqrt((y ** 2).mean()) + 1e-9)
vr = rms_db(voice[:, speech])
mus *= 10 ** ((vr - 21 - rms_db(mus[:, speech])) / 20)
amb *= 10 ** ((vr - 21 - rms_db(amb[:, speech])) / 20)
fx *= 10 ** ((vr + 5) / 20) / 0.1; fx *= 10 ** (-4 / 20)
mix = voice + amb + mus + fx
print('rms in speech dB: voice %.1f amb %.1f music %.1f fx %.1f' % tuple(rms_db(b[:, speech]) for b in (voice, amb, mus, fx)), 'scenes', len(scenes), 'txts', len(txts), 'events', len(EV))
sf.write('/tmp/pre_full.wav', mix.T, SR)
r = subprocess.run(['ffmpeg', '-y', '-i', '/tmp/pre_full.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9', '-ar', '48000', A('audio', 'mix_full.wav')], capture_output=True, text=True)
y, _ = sf.read(A('audio', 'mix_full.wav')); print('peak dB', 20 * np.log10(np.abs(y).max()), 'dur', len(y) / SR)
