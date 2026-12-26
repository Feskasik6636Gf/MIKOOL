"""Ролик «Два дома. Одна ночь».
blender -b --python scripts/noch.py -- --frames 0,30 | 0:1215:30 --res 720 --spp 16 --out ПАПКА
Кадры NNNN.png; на вытеснениях ещё NNNN_b.png (второе состояние: холодная комната / дом в разрезе), вид тепловизора — серый NNNN_t.png (палитра в post2.py).
Время — по словам озвучки audio/noch.mp3."""
import argparse, sys, os, json, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from selo import *
from detskaya import Komnata, TX
from kotly import Kotly
from kadr import setup, look
from fasad import cloudless
from lab import Snow
from plan import *
S_ = lambda a, b, t: float(sm(a, b, t))
camd = lambda P: np.linalg.norm(P - np.array(bpy.context.scene.camera.location), axis=1)


class Sneg(Snow):
    """снег; storm 0..1 — метель: быстрее, косо, штрихами"""
    def go(s, t, storm=0.):
        d = s.hi - s.lo; P = s.p * d; vz, vx = s.sp * (1 + 2.2 * storm), .5 + 11 * storm; T = t if not storm else t
        P[:, 2] = (P[:, 2] - T * vz * s.k) % d[2]; P[:, 0] = (P[:, 0] + T * vx * s.k + .06 * np.sin(t * 2.1 + s.f[:, 0])) % d[0]; P[:, 1] = (P[:, 1] + .06 * np.sin(t * 1.7 + s.f[:, 1]) + storm * T * 1.5) % d[1]; P += s.lo; q = camd(P); r = np.minimum(s.r, .0028 * q) * np.clip((q - 2) / 3, 0, 1); R = s.R + t * 1.5; S = np.stack([r, r, r], -1)
        if storm: R = np.zeros_like(s.R); R[:, 1] = math.atan2(vz, vx); S[:, 0] *= 1 + 10 * storm; S[:, 1:] *= 1 - .45 * storm
        fill_cloud(s.c, P, S, R)


def pchip(xs, ys, x):
    """гладкая кривая без перелётов"""
    xs, ys = np.array(xs, float), np.array(ys, float)
    if len(xs) == 2: k = np.clip((x - xs[0]) / (xs[1] - xs[0]), 0, 1); return ys[0] + (ys[1] - ys[0]) * k
    h = np.diff(xs); d = np.diff(ys) / h; m = np.zeros(len(xs)); m[0], m[-1] = d[0] * .7, d[-1] * .7
    for i in range(1, len(xs) - 1):
        if d[i - 1] * d[i] > 0: a, b = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / d[i - 1] + b / d[i])
    i = int(np.clip(np.searchsorted(xs, x, 'right') - 1, 0, len(xs) - 2)); t = np.clip((x - xs[i]) / h[i], 0, 1); return (2 * t ** 3 - 3 * t * t + 1) * ys[i] + (t ** 3 - 2 * t * t + t) * h[i] * m[i] + (-2 * t ** 3 + 3 * t * t) * ys[i + 1] + (t ** 3 - t * t) * h[i] * m[i + 1]


def camera_at(cam, t, n=None):
    n = shot_of(t) if n is None else n; K = SHOTS[n][3]; T_ = [k[0] for k in K]; v = [pchip(T_, q, t) for q in ([k[1] for k in K], [k[2] for k in K], [math.log(k[3]) for k in K], *[[k[4][i] for k in K] for i in range(3)], [k[5] for k in K])]; ds = math.exp(v[2]); st = SHOTS[n][2]; sh = {'komn': .5, 'kotly': .4}.get(st, 1.) * (2.4 if n == 'burya' else 1.); q = lambda s, f: noise.noise(V((t * f, s, 0)))
    look(cam, v[0] + .7 * sh * q(1, .5), v[1] + .5 * sh * q(2, .45), ds, (v[3] + .007 * sh * ds * q(3, .4), v[4], v[5] + .006 * sh * ds * q(4, .5)), v[6]); k = sum(a * math.exp(-(t - t0) * 9) * math.sin((t - t0) * 60) for t0, a in HITS if t >= t0 and t - t0 < .8); cam.location.z += k * ds * .05; cam.rotation_euler.rotate_axis('Z', .008 * sh * q(5, .35))


def blur(cam, f):
    s = bpy.context.scene; n = shot_of(f / FPS); cam.animation_data_clear()
    for k in (-1, 1, 0): camera_at(cam, (f + k) / FPS, n); cam.keyframe_insert('location', frame=f + k); cam.keyframe_insert('rotation_euler', frame=f + k)
    s.render.use_motion_blur = True; s.render.motion_blur_shutter = .35; s.frame_set(f)


class Film:
    """наборы (посёлок, детская, котлы) собираются по требованию и лежат в своих коллекциях"""
    def __init__(s, cam): s.cam = cam; s.S = {}; s.cur = None; w = bpy.context.scene.world; s.w = w; w.name = 'BASE'
    def use(s, n):
        c = bpy.context.scene
        if n not in s.S:
            pre = set(bpy.data.objects); w = s.w.copy(); c.world = w; col = bpy.data.collections.new('S_' + n)
            if n == 'selo': q = Selo(); q.sn = [Sneg((-15, -36, -1), (15, 1.5, 17), 2600, (.016, .034), 1.0, .5, 3, .5), Sneg((-34, 2, -1), (34, 40, 22), 1500, (.03, .06), 1.0, .5, 4, .5)]; s.extra(q)
            else:
                bg = [x for x in w.node_tree.nodes if x.type == 'BACKGROUND']; bg[0].inputs[0].default_value = (.20, .32, .70, 1); bg[0].inputs[1].default_value = .05; q = Komnata() if n == 'komn' else Kotly()
            q.w0 = c.world; c.collection.children.link(col)
            for o in set(bpy.data.objects) - pre:
                if o.name in c.collection.objects: c.collection.objects.unlink(o); col.objects.link(o)
            s.S[n] = (q, col)
        q, col = s.S[n]
        if s.cur != n: [setattr(l, 'exclude', l.name != col.name) for l in bpy.context.view_layer.layer_collection.children if l.name.startswith('S_')]; c.world = q.w0; s.cur = n
        return q
    def extra(s, q):
        """свет внутри разрезанных домов и стрелки для тепловизора"""
        L = lambda n, *a: (lambda l: (setattr(l, 'visible_camera', False), l)[1])(light(n, *a)); q.la = L('va', 'AREA', (-HX - 1.8, .9, C2 - .35), 0, (.40, .60, 1), 1.2, (-HX - 2.0, 1.9, F2 + .3)); q.lb = L('vb', 'AREA', (HX - 1.9, .7, C2 - .35), 0, (1, .60, .28), 1.0, (HX - 2.0, 2.4, F2 + .4)); q.lb2 = L('vb2', 'POINT', (HX - .70, 3.02, F2 + .86), 0, (1, .52, .18), .05); q.sv = [cyl('sv1', (HX - .70, 3.05, F2 + .55), (HX - .70, 3.05, F2 + .575), .075, mat('s_br', (.70, .46, .16), .3, 1), .085), cyl('sv2', (HX - .70, 3.05, F2 + .57), (HX - .70, 3.05, F2 + .73), .024, mat('s_wx', (.92, .84, .66), .5, emit=(1, .42, .10), es=.6)), cloudless(HX - .70, 3.05, F2 + .775, .017, mat('s_fl', (1, .7, .3), .5, emit=(1, .52, .13), es=30))]; q.sv[2].scale = (.8, .8, 2.1); q.sv[2].visible_shadow = False; q.ea = L('ea', 'POINT', (-HX, 1.2, ZR - 1.0), 0, (.55, .74, 1), .5); q.eb = L('eb', 'POINT', (HX, 1.2, ZR - 1.0), 0, (.80, .86, 1), .5); q.lf = L('lf', 'AREA', (0, -9, 6.5), 0, (.40, .58, 1), 5., (0, 2, 2.5)); q.lo = L('lo', 'AREA', (HX - 1.9, -.75, F2 + 1.5), 0, (1, .50, .16), .9, (HX - 2.4, -8, -.4)); q.lc = L('lc', 'AREA', (HX + .3, -2.6, C2 + 1.1), 0, (1, .84, .64), 1.5, (HX, 0, C2 + .18)); q.wk = L('wk', 'AREA', (HX + 1.35, .8, ZR - 1.70), 0, (1, .82, .58), .55, (HX - 1.0, 1.4, JT))
        q.ar = link(bpy.data.objects.new('ARH', bpy.data.meshes.new('ARH'))); q.ar['TA'] = q.ar['TB'] = .98; q.ar['TG'] = q.ar['TS'] = 0.; q.ar.hide_render = True; q.am = flat('a_hot', (1, .045, .004), 1., 1.5, 'a')
    def set(s, t, therm=False, open_=False):
        n = shot_of(t); st = SHOTS[n][2]; q = s.use(st); camera_at(s.cam, t); bpy.context.view_layer.update(); c = bpy.context.scene
        if st == 'komn':
            c.view_settings.exposure = .8; warm = n == 'teplo' and not open_
            hh = S_(7.62, 8.50, t) if t < 11 else 1 + 2 * S_(11.10, 11.85, t); gr = 21 - 5 * S_(8.75, 10.75, t) - 6 * S_(11.1, 11.9, t); fr = .15 + .35 * S_(8.6, 10.8, t) + .40 * S_(11.1, 11.9, t); q.set(warm, t, 21.5 if warm else gr, 3.0 if warm else hh, fr); return
        if st == 'kotly': c.view_settings.exposure = .8; k = 1 - S_(6.12, 6.34, t); k *= 1 if t < 6.12 else (.55 + .45 * (math.sin(t * 95) > -.2)); q.set(t, k); return
        c.view_settings.exposure = .55; q.teplo(therm); q.dark(150 * S_(2.70, 3.75, t) ** 1.25 if t < 4 else 400); storm = S_(31.3, 31.9, t) * (1 - .75 * S_(33.3, 34.6, t)) if t > 31 else 0; [x.go(t, round(storm, 3)) for x in q.sn]; [hide(x.c, therm or (i == 0 and open_ and t > 26.9)) for i, x in enumerate(q.sn)]
        [hide(e, open_) for e in q.zf]; [hide(e, not open_ or therm) for e in q.sv]; q.sv[2].scale[2] = 2.1 + .25 * math.sin(t * 12); on = 1. if open_ else 0.; sv = 3.6 * S_(29, 30, t) if t > 25 else 0.; [e.__setitem__('svecha', sv * (1 + .10 * math.sin(t * 11) + .07 * math.sin(t * 19))) for e in q.b]; [e.update_tag() for e in q.b]
        q.la.data.energy = 26 * on; q.lb.data.energy = 42 * on; q.lb2.data.energy = 14 * on * (1 + .08 * math.sin(t * 13)); q.ea.data.energy = 90 * on; q.eb.data.energy = 170 * on; q.lf.data.energy = 520 * on * (1 - .55 * S_(27.0, 27.3, t)); q.lc.data.energy = 85 * on * S_(27.0, 27.4, t); q.lo.data.energy = 60 * min(1, sv / 3.6) * (not open_) * (1 + .10 * math.sin(t * 11)); d = q.d; pour = open_ and 27.30 <= t < 29.05; d.show_crew(pour); q.wk.data.energy = 210 * S_(27.2, 27.5, t) * (1 - S_(29.0, 29.5, t)) if open_ else 0
        d.fill(.30 + .70 * S_(27.45, 28.95, t) if pour else 1)
        if pour: d.pour(t, (-.15 + 1.2 * S_(27.45, 28.9, t), 1.75, .30), math.radians(-112), 0., -1); d.bd.hide_render = True; [hide(o, t > 28.90) for o in (d.st, d.gr, d.ku)]
        if therm:
            a = S_(20.4, 20.9, t) * (1 - S_(24.9, 25.3, t)); P = []
            for i in range(20): sd = 1 if i % 2 else -1; v = 1.0 + (i * .61 % 1) * 3.8; y = .1 + (i * .377 % 1) * 6.4; p = slope(sd, v, y, .34); ln = .5; h = ((t * .60 + i * .29) % 1) * (1 + ln); k = min(1, h / ln) * min(1, (1 + ln - h) / (ln * .6)) * a; f = lambda u, p=p, i=i: (-HX + float(p[0]) + .12 * math.sin(u * 6 + i), float(p[1]), float(p[2]) + u * 3.3); (k > .05) and P.append((f, min(h, 1), ln, .135 * k, 1.))
            d.arr(q.ar, P, q.am); q.ar['TA'] = q.ar['TB'] = .98
        else: q.ar.hide_render = True


if __name__ == '__main__':
    p = argparse.ArgumentParser(); [p.add_argument('--' + k, default=v) for k, v in dict(frames='0', res='720', spp='16', out='/tmp', marks='', threads='0').items()]; a = p.parse_args(sys.argv[sys.argv.index('--') + 1:]); cam = setup(int(a.res), int(a.spp)); c = bpy.context.scene; F_ = Film(cam); os.makedirs(a.out, exist_ok=True); c.render.use_persistent_data = True
    if int(a.threads): c.render.threads_mode = 'FIXED'; c.render.threads = int(a.threads)
    if a.marks:
        from bpy_extras.object_utils import world_to_camera_view as w2c
        A_ = dict(rA=slope(1, 2.6, 1.6, .3) + np.array([-HX, 0, 0]), rB=slope(-1, 2.6, 1.6, .3) + np.array([HX, 0, 0]), wA=(-HX - .2, YF_, 2.6), wB=(HX + .2, YF_, 2.6), tA=(-HX, -.8, ZR + .9), tB=(HX, -.8, ZR + .9), aA=(-HX, 0, JT + 1.1), aB=(HX, 0, JT + 1.1), sB=(HX - 2.0, .5, F2 + 1.9), lay=(HX - 2.3, 0, C2 + .19), gr=(TX, 2.03, 1.2)); M = []
        for f in range(N): camera_at(cam, f / FPS); bpy.context.view_layer.update(); M.append({k: [round(x, 4) for x in w2c(c, cam, V([float(z) for z in p_]))] for k, p_ in A_.items()})
        json.dump(M, open(a.marks, 'w')); print('MARKS', len(M))
    else:
        for f in sum([list(range(*map(int, q.split(':')))) if ':' in q else [int(q)] for q in a.frames.split(',')], []):
            for sfx, th, op in passes(f):
                o = f'{a.out}/{f:04d}{sfx}.png'
                if os.path.exists(o): continue
                t = time.time(); F_.set(f / FPS, th, op); blur(cam, f); r = int(a.res) if not th else int(a.res) * 5 // 6; c.render.resolution_x, c.render.resolution_y = r, r * 16 // 9; c.cycles.samples = 5 if th else int(a.spp); c.cycles.use_denoising = not th; c.cycles.seed = 7; c.render.filepath = o + '.tmp.png'; u = time.time(); bpy.ops.render.render(write_still=True); os.replace(o + '.tmp.png', o); print('FRAME', f, sfx, 'правка', round(u - t, 2), 'рендер', round(time.time() - u, 1), flush=True)
