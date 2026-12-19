#!/usr/bin/env python3
"""Сведение «Yard-Kai» (полный фильм 817.6 с): голос без обработки, бэды локаций из списка сцен, SFX Freesound (ручные события + авто: мел на надписях, свист на склейках),
музыка с дакингом -21 дБ под речью, loudnorm -14 LUFS.  python tools/mix_full.py -> audio/mix.wav"""
import numpy as np, soundfile as sf, librosa, json, os, re, subprocess, random, warnings
from scipy.ndimage import uniform_filter1d
warnings.filterwarnings('ignore')
SR = 48000; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = lambda *p: os.path.join(ROOT, *p)
DUR = float(re.search(r'DUR = ([\d.]+)', open(A('src', 'film', 'film.ts')).read()).group(1)); N = int(DUR * SR)
_c = {}
def ld(name):
    if name not in _c:
        y, _ = librosa.load(A('audio', 'sfx', name + '.mp3'), sr=SR, mono=False); y = np.stack([y, y]) if y.ndim == 1 else y; _c[name] = y.astype(np.float32)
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
def bed(bus, name, t0, t1, db, xf=0.7):
    """зацикленный бэд t0..t1 (кроссфейды на стыках петли и по краям), складывается в bus"""
    t1 = min(t1, DUR); L = int((t1 - t0) * SR)
    if L <= 0: return
    y = norm(ld(name), 0.5); n = y.shape[1]; x = min(int(xf * SR), n // 3); seg = np.zeros((2, L + n), np.float32); pos = 0
    while pos < L:
        c = y.copy()
        if pos > 0: c[:, :x] *= np.linspace(0, 1, x)
        c[:, -x:] *= np.linspace(1, 0, x) if pos + n < L else 1
        seg[:, pos:pos + n] += c; pos += n - x
    seg = seg[:, :L]; f = int(min(1.0, (t1 - t0) / 3) * SR); seg[:, :f] *= np.linspace(0, 1, f); seg[:, -f:] *= np.linspace(1, 0, f)
    i = int(t0 * SR); bus[:, i:i + L] += seg * 10 ** (db / 20)

voice, _ = sf.read(A('voice', 'narr.wav')); voice = np.stack([voice, voice]).astype(np.float32)[:, :N]
if voice.shape[1] < N: voice = np.pad(voice, ((0, 0), (0, N - voice.shape[1])))
env = uniform_filter1d(np.abs(voice[0]), int(0.06 * SR)); speech = (env > 0.02 * env.max())
def talking(t): return bool(speech[min(int(t * SR), N - 1)])

# ---------------- сцены из story*.ts
src = ''.join(open(A('src', 'tl', f'story{n}.ts'), encoding='utf-8').read() for n in range(1, 8))
scenes = [(float(a), float(b), loc, body) for a, b, loc, body in re.findall(r"\{a: ([\d.]+), b: ([\d.]+), loc: '(\w+)'(.*?)\n\t\ttr:", src, re.S)]
shots = sorted(set(float(m) for m in re.findall(r"\b[HA]\((\d+\.?\d*),", src)))
chalks = sorted(float(m) for m in re.findall(r"\{a: (\d+\.\d+)(?:, b: [\d.]+)?, s: '", src))
amb = np.zeros((2, N), np.float32)
# первая минута (как в v2)
bed(amb, 'amb_bedroom', 0.0, 6.4, -23, 0.6); bed(amb, 'amb_kitchen', 6.0, 23.3, -24, 1.0); bed(amb, 'amb_bedroom', 22.9, 28.9, -21, 0.6); bed(amb, 'amb_bowling', 28.6, 42.9, -23, 1.2)
bed(amb, 'amb_gym', 42.3, 56.4, -23, 1.2); bed(amb, 'amb_bedroom', 56.0, 57.9, -23, 0.4); bed(amb, 'amb_gym', 57.6, 61.9, -25, 0.6)
BEDS = {'bowling': ('amb_bowling', -23), 'gym': ('amb_gym', -23), 'yard': ('amb_yard', -21), 'street': ('amb_street', -23), 'shop': ('amb_street', -24), 'dentist': ('amb_room', -25), 'ohio': ('amb_room', -25), 'aus': ('amb_room', -25), 'house': ('amb_room', -25)}
sc = sorted(scenes)
ends = [s[0] for s in sc[1:]] + [DUR]
for (a, b, loc, body), e in zip(sc, ends):
    name, db = BEDS[loc]
    if loc == 'house' and ('mom' in body or "focus: [3" in body or "focus: [2" in body or "focus: [1." in body): name = 'amb_kitchen'
    bed(amb, name, max(61.6, a) - 0.4, e + 0.4, db, 0.6)
# ветер во дворе в паузах
for a, b, loc, body in sc:
    if loc == 'yard' and b - a > 10 and 'amb_yard' in BEDS['yard'][0]: bed(amb, 'wind_howl', a + 2, min(b, a + 10), -33, 1.5)
EV = eval(re.search(r'EV = (\[.*?\n\])', open(A('tools', 'mix_yk.py'), encoding='utf-8').read(), re.S).group(1))
M = lambda t, n, db=-16, pan=0.0, md=None: (t, n, db, pan, {'maxd': md} if md else {})
EV += [M(101.0, 'bell', -17, 0, 2.2), M(101.2, 'hit_big', -14, 0, 1.0), M(104.0, 'whoosh2', -20, 0, .6), M(116.8, 'thud', -16, 0, .5), M(119.2, 'foot_grass', -24, -0.2, 1.5), M(128.8, 'laugh', -30, 0, 0.8),
 M(149.2, 'thunk', -13, .2), M(150.4, 'grass', -22, 0, 2.4), M(152.0, 'grass', -22, 0, 2.0), M(154.0, 'grass', -24, 0, 1.4), M(160.1, 'whoosh2', -18, 0, .6), M(160.9, 'foot_grass', -24, .2, 1.6),
 M(168.2, 'foot_grass', -24, 0, .5), M(169.2, 'whoosh', -17), M(170.7, 'thud', -15, 0, .5), M(174.0, 'foot_grass', -26, 0, 1.4), M(178.9, 'whoosh2', -17, 0, .6), M(180.1, 'punch', -10, 0, .9), M(181.0, 'thud', -18, 0, .5),
 M(187.2, 'hit_big', -16, 0, 1.0), M(189.6, 'whoosh', -20), M(193.0, 'rustle', -24), M(205.0, 'foot_grass', -24, 0, 2.0), M(210.0, 'whoosh2', -16, 0, .6), M(210.4, 'punch', -11, 0, .9), M(211.0, 'thud', -15, 0, .5), M(217.0, 'thud', -15, 0, .5),
 M(222.1, 'whoosh', -17), M(234.1, 'whoosh2', -15, 0, .7), M(237.1, 'punch', -11, 0, .9), M(238.3, 'thud', -15, 0, .5), M(243.7, 'rustle', -24), M(257.8, 'wind_howl', -30, 0, 4), M(263.7, 'notes3', -16, 0, 2.4),
 M(274.2, 'pop_lamp', -12, 0, 1.5), M(274.5, 'magic', -22, 0, 1.2), M(287.5, 'rustle', -22, 0, 1.0), M(305.5, 'bell', -17, 0, 2.2), M(306.7, 'whoosh', -19, 0, 1.0), M(308.0, 'whoosh2', -22, 0, .7), M(316.4, 'punch', -20, 0, .5),
 M(318.6, 'laugh', -15, 0, 2.0), M(319.5, 'crowd', -27, 0, 3.0), M(322.0, 'whoosh', -22), M(324.0, 'whoosh2', -23, 0, .6), M(328.5, 'gasp', -20), M(334.5, 'gasp', -24), M(340.5, 'gasp', -24), M(343.6, 'sting', -22, 0, 0.7),
 M(352.3, 'whoosh', -22), M(355.0, 'whoosh2', -23, 0, .6), M(357.5, 'whoosh', -23), M(363.1, 'bell', -17, 0, 2.2), M(363.3, 'crowd', -20, 0, 3.0), M(365.6, 'rustle', -20), M(367.3, 'thud', -13, 0, .5), M(367.6, 'thud', -15, 0, .5),
 M(368.8, 'engine', -17, 0, 3.8), M(372.9, 'rustle', -20), M(376.4, 'rustle', -22, 0, 1.0), M(386.3, 'splash', -17, 0, 1.9), M(388.5, 'splash', -21, 0, 1.4), M(391.4, 'goat', -15, -0.3, .8), M(392.5, 'goat', -17, .3, .8), M(393.4, 'elev_ding', -17, 0, .5),
 M(394.2, 'goat', -17, 0, .8), M(395.8, 'thud', -15, 0, .5), M(398.4, 'whoosh', -17), M(399.8, 'thud', -15, 0, .5), M(402.4, 'whoosh2', -22, 0, .6), M(411.7, 'thunk', -13), M(412.2, 'thud', -15, 0, .5),
 M(417.4, 'magic', -20, 0, 2.4), M(425.5, 'wood_crack', -24, 0, .4), M(436.9, 'whoosh2', -24, 0, .6), M(450.0, 'foot_grass', -25, 0, 2.0), M(482.3, 'alarm', -22, 0, 1.2), M(483.2, 'alarm', -25, 0, .6), M(490.2, 'whoosh', -17), M(491.0, 'thud', -13, 0, .5),
 M(494.0, 'thud', -15, 0, .5), M(496.0, 'beep', -26), M(498.6, 'beep', -26), M(512.3, 'goat', -26, 0, .5), M(548.4, 'trombone', -22, 0, 1.4), M(551.0, 'thud', -16, 0, .5), M(554.0, 'thud', -16, 0, .5), M(556.1, 'whoosh2', -22, 0, .6),
 M(595.7, 'punch', -11, 0, .9), M(605.3, 'punch', -11, 0, .9), M(605.5, 'punch', -13, 0, .9), M(605.9, 'thud', -14, 0, .5), M(615.5, 'hit_big', -12, 0, 1.2), M(616.5, 'wall_crash', -12, 0, 2.4), M(616.7, 'rubble', -20, 0, 3.0),
 M(630.0, 'goat', -16, 0, .8), M(631.6, 'chew', -15, 0, 1.2), M(632.5, 'chew', -16, 0, 1.2), M(644.0, 'thud', -15, 0, .5), M(649.8, 'punch', -10, 0, .9), M(650.9, 'wood_crack', -14, 0, .8), M(654.7, 'scream', -12, 0, 3.5),
 M(657.8, 'rumble', -20, 0, 4.0), M(668.6, 'grass', -17, 0, 2.5), M(670.6, 'wind_howl', -26, 0, 4.0), M(677.0, 'rumble', -22, 0, 6.0), M(685.6, 'rumble', -20, 0, 4.0), M(706.0, 'thunk', -16), M(707.6, 'thunk', -14), M(720.6, 'rustle', -24),
 M(723.4, 'thunk', -20, 0, .4), M(726.1, 'rumble', -12, 0, 11.0), M(728.0, 'wind_howl', -22, 0, 8.0), M(735.0, 'hit_big', -12, 0, 1.2), M(736.5, 'thud', -13, 0, .5), M(737.4, 'thud', -15, 0, .5), M(743.2, 'rumble', -18, 0, 9.0),
 M(751.2, 'sting', -20, 0, .8), M(756.8, 'rumble', -24, 0, 3.0), M(760.5, 'rustle', -22), M(763.7, 'thud', -15, 0, .5), M(767.1, 'whoosh', -19), M(768.2, 'thud', -12, 0, .5), M(768.4, 'fridge', -16, 0, 1.2), M(776.9, 'toaster', -13, 0, 1.0),
 M(779.8, 'chew', -16, 0, 1.2), M(781.0, 'chew', -18, 0, 1.2), M(782.3, 'flush', -16, 0, 4.0), M(783.5, 'door_slide', -15, 0, 1.1), M(784.3, 'door_slide', -16, 0, 1.1), M(785.1, 'door_slide', -16, 0, 1.1), M(796.9, 'engine', -16, 0, 4.0),
 M(799.9, 'rustle', -22), M(806.5, 'foot_grass', -22, 0, 2.5), M(808.6, 'thunk', -22), M(816.1, 'notes3', -22, 0, 2.4)]
fx = np.zeros((2, N), np.float32); log = []
def addev(t, name, db, pan, o):
    y = norm(trim(ld(name)), 0.7)
    if 'loop' in o: a, b = o['loop']; need = int((b - a) * SR); y = np.tile(y, (1, need // y.shape[1] + 1))[:, :need]
    if o.get('maxd'): y = y[:, :int(o['maxd'] * SR)]
    put(fx, y, t, db, pan, fout=min(0.25, 0.4 * y.shape[1] / SR)); log.append((t, name, db, talking(t)))
for e in EV: addev(*e)
rnd = random.Random(7)
for t in chalks:
    if t >= 61.5: addev(t, rnd.choice(['chalk', 'chalk2']), -18, rnd.uniform(-.3, .3), {'maxd': 0.7})
last = -9
for i, t in enumerate(shots):
    if t < 61.6 or t - last < 1.2: continue
    if i % 3 == 0: addev(t - 0.05, rnd.choice(['whoosh', 'whoosh2']), -24, rnd.uniform(-.3, .3), {'maxd': 0.6}); last = t
# музыка
mus = np.zeros((2, N), np.float32); pos = 0
for m in [norm(ld('music1'), .5), norm(ld('music3'), .5), norm(ld('music2'), .5)] * 4:
    n = m.shape[1]; x = int(1.5 * SR); c = m.copy(); c[:, :x] *= np.linspace(0, 1, x); c[:, -x:] *= np.linspace(1, 0, x); k = min(n, N - pos)
    if k <= 0: break
    mus[:, pos:pos + k] += c[:, :k]; pos += n - x
f = int(1.5 * SR); mus[:, :f] *= np.linspace(0, 1, f); mus[:, -f:] *= np.linspace(1, 0, f)
duck = 1 - 0.55 * uniform_filter1d(speech.astype(np.float32), int(0.35 * SR)); mus *= duck[None, :]
rms_db = lambda y: 20 * np.log10(np.sqrt((y ** 2).mean()) + 1e-9)
vr = rms_db(voice[:, speech]); mus *= 10 ** ((vr - 21 - rms_db(mus[:, speech])) / 20); amb *= 10 ** ((vr - 21 - rms_db(amb[:, speech])) / 20)
fx *= 10 ** ((vr + 5) / 20) / 0.1; fx *= 10 ** (-4 / 20)
mix = voice + amb + mus + fx
print('rms in speech dB: voice %.1f amb %.1f music %.1f fx %.1f' % tuple(rms_db(b[:, speech]) for b in (voice, amb, mus, fx)))
sf.write(A('audio', 'pre.wav'), mix.T, SR)
r = subprocess.run(['ffmpeg', '-y', '-i', A('audio', 'pre.wav'), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json', '-ar', '48000', A('audio', 'mix.wav')], capture_output=True, text=True)
y, _ = sf.read(A('audio', 'mix.wav')); pk = 20 * np.log10(np.abs(y).max())
print('events', len(log), 'in speech', sum(1 for l in log if l[3]), 'peak', round(pk, 2), 'dur', len(y) / SR)
