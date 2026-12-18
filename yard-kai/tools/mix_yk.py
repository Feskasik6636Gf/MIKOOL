#!/usr/bin/env python3
"""Сведение «Yard-Kai» (первая минута): голос автора без обработки, живые бэды (локации), SFX Freesound по таймкодам, лёгкая музыка с дакингом.
  python tools/mix_yk.py   -> audio/mix.wav (48 кГц стерео, -14 LUFS, true peak <= -1.2 dBTP) + audio/mix_report.json"""
import numpy as np, soundfile as sf, librosa, json, os, subprocess, sys, warnings
from scipy.ndimage import uniform_filter1d
warnings.filterwarnings('ignore')
SR = 48000; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = lambda *p: os.path.join(ROOT, *p)
DUR = 61.9; N = int(DUR * SR)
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

# ---------------------------------------------------------------- бэды локаций (кроссфейд на склейках)
amb = np.zeros((2, N), np.float32)
amb += bed('amb_bedroom', 0.0, 6.4, -23, 0.6) + bed('amb_kitchen', 6.0, 23.3, -24, 1.0)
amb += bed('amb_bedroom', 22.9, 28.9, -21, 0.6) + bed('amb_bowling', 28.6, 42.9, -23, 1.2)
amb += bed('amb_gym', 42.3, 56.4, -23, 1.2) + bed('amb_bedroom', 56.0, 57.9, -23, 0.4) + bed('amb_gym', 57.6, DUR, -25, 0.6)
# ---------------------------------------------------------------- события: (t, имя, dB, pan, опции)
EV = [
 (0.0, 'clock_tick', -17, 0, {'loop': (0.0, 3.4)}),
 (0.85, 'rustle', -19, 0, {}), (1.3, 'rustle', -16, -0.1, {}),
 (3.0, 'alarm', -24, 0.2, {'maxd': 0.55}), (4.1, 'alarm', -26, 0.2, {'maxd': 0.55}),
 (3.3, 'knife', -21, -0.2, {}),
 (4.68, 'whoosh', -17, -0.3, {}), (5.45, 'whoosh2', -14, 0, {'maxd': 0.9}),
 (6.15, 'wall_crash', -10, 0, {'maxd': 2.4}), (6.2, 'rubble', -15, 0.2, {'maxd': 3.0}), (6.5, 'crash2', -26, 0.3, {'maxd': 1.5}),
 (6.75, 'whoosh', -22, 0.3, {}), (7.16, 'whoosh2', -22, -0.3, {'maxd': 0.7}),
 (7.34, 'thud', -13, 0.1, {'maxd': 0.6}), (8.3, 'fridge', -13, 0.2, {'maxd': 1.2}),
 (9.62, 'whoosh', -23, 0, {}), (10.2, 'whoosh2', -23, 0, {'maxd': 0.6}), (11.25, 'earbud', -14, 0.1, {}),
 (11.5, 'whoosh', -23, 0.2, {}), (12.3, 'whoosh2', -24, 0, {'maxd': 0.6}),
 (16.4, 'chalk', -16, 0, {'maxd': 1.4}), (17.6, 'ding', -17, 0, {}),
 (17.85, 'chalk', -17, -0.3, {'maxd': 0.5}), (18.17, 'chalk', -17, 0, {'maxd': 0.5}), (18.49, 'chalk', -17, 0.3, {'maxd': 0.5}),
 (19.0, 'whoosh', -22, 0, {}), (20.2, 'whoosh2', -22, 0.2, {'maxd': 0.6}),
 (20.9, 'toaster', -12, 0.3, {}), (21.1, 'gasp', -18, -0.2, {}), (22.1, 'whoosh', -22, -0.3, {}),
 (22.8, 'record', -13, 0, {'maxd': 0.9}),
 (23.4, 'chalk', -17, 0, {'maxd': 1.4}), (24.4, 'whoosh', -23, 0.2, {}), (27.0, 'whoosh2', -22, 0, {'maxd': 0.6}),
 (27.48, 'boing', -17, 0.1, {}), (28.55, 'whoosh', -21, -0.3, {}), (28.85, 'chalk', -17, 0.2, {'maxd': 0.6}),
 (29.4, 'bowl_roll', -22, 0.4, {'maxd': 2.2}), (30.06, 'whoosh2', -23, 0, {'maxd': 0.6}),
 (30.5, 'steps', -26, -0.3, {'maxd': 1.4}), (31.1, 'whoosh', -23, 0, {}), (31.72, 'pins', -19, 0.1, {'maxd': 2.2}),
 (32.45, 'whoosh2', -23, 0, {'maxd': 0.6}), (34.0, 'whoosh', -21, 0, {}),
 (34.26, 'cash', -14, -0.1, {}), (34.4, 'coins', -19, 0.1, {'maxd': 2.0}),
 (35.4, 'whoosh2', -16, 0.3, {'maxd': 0.6}), (36.32, 'punch', -9, 0, {'maxd': 0.9}), (36.34, 'thud', -15, 0, {'maxd': 0.6}),
 (37.3, 'whoosh', -22, 0, {}), (37.9, 'chalk', -17, 0.2, {'maxd': 0.8}), (38.55, 'whoosh2', -23, 0, {'maxd': 0.6}),
 (39.56, 'chalk', -17, 0, {'maxd': 0.9}), (40.5, 'whoosh', -22, 0, {}), (41.3, 'chalk', -17, 0, {'maxd': 0.9}),
 (42.58, 'bell', -17, 0, {'maxd': 2.2}), (42.62, 'whoosh2', -20, 0, {'maxd': 0.7}),
 (43.8, 'bag', -15, -0.4, {'maxd': 0.8}), (44.1, 'bag', -17, -0.4, {'maxd': 0.8}), (44.45, 'bag', -15, -0.4, {'maxd': 0.8}),
 (44.4, 'chalk', -17, -0.2, {'maxd': 0.6}), (44.75, 'chalk', -17, 0.2, {'maxd': 0.6}),
 (45.2, 'whoosh', -22, 0, {}), (46.1, 'whoosh2', -22, 0, {'maxd': 0.7}),
 (46.8, 'ding', -12, 0.3, {}), (46.85, 'crowd', -26, 0, {'maxd': 3.0}),
 (47.3, 'chalk', -19, -0.3, {'maxd': 0.5}), (47.9, 'chalk', -19, 0.3, {'maxd': 0.5}), (48.5, 'chalk', -19, -0.2, {'maxd': 0.5}),
 (49.2, 'whoosh', -22, 0, {}), (49.7, 'thud', -18, 0, {'maxd': 0.5}),
 (50.72, 'whoosh2', -23, 0, {'maxd': 0.6}), (51.8, 'chalk', -17, 0, {'maxd': 0.9}),
 (52.4, 'whoosh', -22, 0, {}), (52.7, 'cash', -13, 0, {}), (52.8, 'coins', -17, 0.1, {'maxd': 2.2}),
 (54.3, 'whoosh2', -22, 0, {'maxd': 0.6}), (54.5, 'thud', -20, 0.3, {'maxd': 0.5}),
 (55.2, 'whoosh', -22, 0, {}), (55.72, 'chalk', -17, 0, {'maxd': 0.9}), (55.95, 'trombone', -17, 0, {'maxd': 2.6}),
 (56.2, 'beep', -18, 0.2, {}), (57.62, 'whoosh2', -21, 0, {'maxd': 0.6}), (57.95, 'glove', -17, -0.2, {}),
 (59.0, 'rustle', -23, 0, {}), (59.3, 'whoosh', -24, 0, {}), (59.9, 'boing', -22, 0.1, {}),
 (60.4, 'glove', -19, 0.2, {}), (60.8, 'thud', -19, 0, {'maxd': 0.5}), (61.1, 'sting', -17, 0, {'maxd': 0.7}),
]
fx = np.zeros((2, N), np.float32); log = []
for t, name, db, pan, o in EV:
    y = trim(ld(name)); y = norm(y, 0.7)
    if 'loop' in o:
        a, b = o['loop']; need = int((b - a) * SR); y = np.tile(y, (1, need // y.shape[1] + 1))[:, :need]
    if o.get('maxd'): y = y[:, :int(o['maxd'] * SR)]
    put(fx, y, t, db, pan, fout=min(0.25, 0.4 * y.shape[1] / SR)); log.append((t, name, db, talking(t)))
# ---------------------------------------------------------------- музыка: лёгкая подложка, дакинг под речью
mus = np.zeros((2, N), np.float32)
m1 = norm(ld('music1'), 0.5); m2 = norm(ld('music2'), 0.5)
pos = 0; seq = [m1, m2, m1]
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
