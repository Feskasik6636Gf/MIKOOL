#!/usr/bin/env python3
"""Сведение «A Thousand Days with Death» (первая минута): голос автора без обработки, живые бэды (локации), SFX Freesound по таймкодам, лёгкая музыка с дакингом.
  python tools/mix_yk.py   -> audio/mix.wav (48 кГц стерео, -14 LUFS, true peak <= -1.2 dBTP) + audio/mix_report.json"""
import numpy as np, soundfile as sf, librosa, json, os, subprocess, sys, warnings
from scipy.ndimage import uniform_filter1d
warnings.filterwarnings('ignore')
SR = 48000; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = lambda *p: os.path.join(ROOT, *p)
DUR = 66.0; N = int(DUR * SR)
def ld(name):
    y, _ = librosa.load(A('audio', 'sfx', name + '.mp3'), sr=SR, mono=False)
    y = np.stack([y, y]) if y.ndim == 1 else y
    return y.astype(np.float32)
def trim(y, db=-45):
    m = np.abs(y).max(0); idx = np.where(m > 10 ** (db / 20) * m.max())[0]
    return y[:, idx[0]:idx[-1] + 1] if len(idx) else y
def put(bus, y, t, db=0.0, pan=0.0, fin=0.004, fout=0.06):
    i = int(round(t * SR)); g = 10 ** (db / 20)
    if i >= N: return
    y = y.copy(); n = y.shape[1]; na = min(int(fin * SR), n // 2); nb = min(int(fout * SR), n // 2)
    if na: y[:, :na] *= np.linspace(0, 1, na)
    if nb: y[:, -nb:] *= np.linspace(1, 0, nb)
    m = min(n, N - i); l = min(1, 1 - pan); r = min(1, 1 + pan)
    bus[0, i:i + m] += y[0, :m] * g * l; bus[1, i:i + m] += y[1, :m] * g * r
def norm(y, peak=0.7): p = np.abs(y).max(); return y / p * peak if p > 0 else y
def bed(name, t0, t1, db, xf=0.8, lp=None):
    """зацикленный бэд с кроссфейдом"""
    y = ld(name); y = y[:, :]; out = np.zeros((2, N), np.float32); y = norm(y, 0.5)
    L = int((t1 - t0) * SR); seg = np.zeros((2, L), np.float32); pos = 0; x = int(xf * SR)
    while pos < L:
        c = y.copy(); n = c.shape[1]
        if pos > 0: c[:, :x] *= np.linspace(0, 1, x); seg[:, pos:pos + x] *= 1  # перекрытие
        m = min(n, L - pos); seg[:, pos:pos + m] += c[:, :m] if pos == 0 else c[:, :m]
        pos += n - x
        if pos < L and n > 2 * x: seg[:, max(0, pos):pos + x] *= np.linspace(1, 0, min(x, L - pos))[None, :] if False else 1
    f = int(min(1.2, (t1 - t0) / 3) * SR); seg[:, :f] *= np.linspace(0, 1, f); seg[:, -f:] *= np.linspace(1, 0, f)
    i = int(t0 * SR); out[:, i:i + L] = seg[:, :N - i]
    return out * 10 ** (db / 20)

W = json.load(open(A('src', 'film', 'words.json')))
voice, _ = sf.read(A('voice', 'narr.wav')); voice = np.stack([voice, voice]).astype(np.float32)[:, :N]
if voice.shape[1] < N: voice = np.pad(voice, ((0, 0), (0, N - voice.shape[1])))
# огибающая речи (для дакинга и проверки пауз)
env = uniform_filter1d(np.abs(voice[0]), int(0.06 * SR))
speech = (env > 0.02 * env.max())
def talking(t): i = int(t * SR); return bool(speech[min(i, N - 1)])


amb = np.zeros((2, N), np.float32)
amb += bed('amb_rain', 0.0, 21.8, -21, 0.8) + bed('amb_river', 0.0, 21.8, -24, 0.8)
amb += bed('amb_street', 21.0, 45.0, -22, 1.0)
amb += bed('dark_drone', 44.5, DUR, -22, 1.2)
EV = [
 (0.2, 'thunder', -22, 0, {'maxd': 4.0}), (2.0, 'bridge_creak', -30, 0.2, {}), (5.0, 'rustle', -22, 0, {}), (6.3, 'rustle', -24, 0.2, {}),
 (8.7, 'bubbles', -22, -0.2, {}), (12.5, 'metal_clink', -26, 0, {}), (10.9, 'sting', -20, 0, {'maxd': 1.2}), (14.5, 'bubbles', -25, 0.2, {}),
 (16.7, 'heartbeat', -16, 0, {}), (17.7, 'heartbeat', -16, 0, {}), (18.5, 'clock_tick', -18, 0, {'loop': (18.5, 2.4)}), (19.0, 'chalk', -17, 0, {'maxd': 1.2}),
 (20.7, 'whoosh', -20, 0, {}), (20.9, 'whoosh_hit', -22, 0, {'maxd': 2.0}),
 (21.6, 'steps', -26, 0, {'maxd': 3.0}), (26.5, 'kid_giggle', -20, 0.2, {'maxd': 2.2}), (27.2, 'chalk', -17, 0, {'maxd': 1.0}), (30.6, 'chalk', -17, 0, {'maxd': 1.0}), (30.9, 'coins', -24, 0.1, {'maxd': 1.5}),
 (33.0, 'steps', -26, 0, {'maxd': 3.0}), (36.4, 'steps', -26, 0, {'maxd': 4.5}),
 (40.0, 'car_pass', -16, -0.4, {'maxd': 4.4}), (41.9, 'car_horn', -13, -0.2, {'maxd': 2.0}), (42.2, 'tire_screech', -15, -0.2, {'maxd': 1.8}),
 (43.95, 'truck_crash', -8, 0, {'maxd': 2.4}), (44.0, 'whoosh_hit', -12, 0, {'maxd': 2.5}), (44.05, 'chalk', -18, 0, {'maxd': 0.8}), (44.2, 'thud', -16, 0, {'maxd': 0.6}),
 (45.2, 'heartbeat', -15, 0, {}), (46.3, 'heartbeat', -17, 0, {}), (53.0, 'pigeon', -19, 0.2, {'maxd': 2.8}),
 (56.4, 'metal_clink', -22, -0.1, {}), (58.0, 'metal_clink', -24, 0, {}), (60.4, 'metal_clink', -22, 0.1, {}), (62.4, 'chalk', -17, 0, {'maxd': 1.0}), (64.0, 'metal_clink', -20, 0, {}), (65.2, 'rustle', -24, 0, {}),
]
for tc in (2.4, 4.3, 7.0, 8.7, 12.3, 16.6, 18.5, 23.0, 26.0, 28.8, 34.0, 38.2, 39.4, 41.2, 42.0, 43.2, 44.7, 47.2, 49.3, 53.0, 56.2, 60.0, 63.9):
    EV.append((tc - 0.05, 'whoosh' if int(tc * 10) % 2 else 'whoosh2', -29, 0, {'maxd': 0.7}))
fx = np.zeros((2, N), np.float32); log = []
for t, name, db, pan, o in sorted(EV):
    y = trim(ld(name)); y = norm(y, 0.7)
    if 'loop' in o:
        a, d = o['loop']; need = int(d * SR); y = np.tile(y, (1, need // y.shape[1] + 1))[:, :need]
    if o.get('maxd'): y = y[:, :int(o['maxd'] * SR)]
    put(fx, y, t, db, pan, fout=min(0.25, 0.4 * y.shape[1] / SR)); log.append((t, name, db, talking(t)))
# ---------------------------------------------------------------- музыка: лёгкая подложка, дакинг под речью
mus = np.zeros((2, N), np.float32)
m1 = norm(ld('music3'), 0.5); m2 = norm(ld('dark_drone'), 0.5)
pos = 0; seq = [m2, m1, m1]
for m in seq:
    n = m.shape[1]; x = int(1.0 * SR); c = m.copy(); c[:, :x] *= np.linspace(0, 1, x); c[:, -x:] *= np.linspace(1, 0, x)
    k = min(n, N - pos)
    if k <= 0: break
    mus[:, pos:pos + k] += c[:, :k]; pos += n - x
mus *= np.linspace(0, 1, N)[None, :].clip(0, 1) ** 0 
f = int(1.5 * SR); mus[:, :f] *= np.linspace(0, 1, f); mus[:, -f:] *= np.linspace(1, 0, f)
duck = 1 - 0.55 * uniform_filter1d(speech.astype(np.float32), int(0.35 * SR))
mus *= duck[None, :]
def rms_db(y): return 20 * np.log10(np.sqrt((y ** 2).mean()) + 1e-9)
vr = rms_db(voice[:, speech[:N]] if speech.any() else voice)
mus *= 10 ** ((vr - 21 - rms_db(mus[:, speech])) / 20)      # музыка на 21 дБ ниже голоса в речи
# ---------------------------------------------------------------- микс
amb *= 10 ** ((vr - 21 - rms_db(amb[:, speech])) / 20)
fx_boost = 10 ** (0 / 20)
vg = 10 ** ((vr + 0) / 20) / 10 ** (vr / 20)
fx *= 10 ** ((vr + 5) / 20) / 0.1   # эффекты задаются в dB относительно 0.7 пика -> привязка к уровню голоса
fx = fx * (10 ** (-4 / 20))
mix = voice + amb + mus + fx
sp = speech[:N]
print('rms in speech dB: voice %.1f amb %.1f music %.1f fx %.1f' % tuple(rms_db(b[:, sp]) for b in (voice, amb, mus, fx)))
print('fx peak %.1f dB, voice peak %.1f dB' % (20*np.log10(np.abs(fx).max()), 20*np.log10(np.abs(voice).max())))
sf.write(A('audio', 'pre.wav'), mix.T, SR)
r = subprocess.run(['ffmpeg', '-y', '-i', A('audio', 'pre.wav'), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json', '-ar', '48000', A('audio', 'mix.wav')], capture_output=True, text=True)
rep = r.stderr[r.stderr.rfind('{'):]
y, _ = sf.read(A('audio', 'mix.wav')); pk = 20 * np.log10(np.abs(y).max())
json.dump({'sfx_count': len(EV), 'in_speech': sum(1 for l in log if l[3]), 'peak_db': float(pk), 'loudnorm_pass1': rep}, open(A('audio', 'mix_report.json'), 'w'), indent=1)
print('events', len(EV), 'in speech', sum(1 for l in log if l[3]), 'peak', round(pk, 2)); print(rep[:300])
