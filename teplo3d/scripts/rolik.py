"""Ролик «Куда уходит тепло». blender -b --python scripts/rolik.py -- --frames 0,30 | 0:1260:2 --res 720 --spp 12 --out ПАПКА [--marks файл.json]
Время — по словам озвучки (audio/voice.mp3)."""
import argparse, sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fasad import *
from kadr import *                                                   # после fasad: look() нужен отсюда, а не из common
from lab import Snow
camd = lambda P: np.linalg.norm(P - np.array(bpy.context.scene.camera.location), axis=1)
END = 42.0; N = 1260; S = lambda a, b, t: float(sm(a, b, t)); E3 = lambda a, b, t: 1 - (1 - min(1, max(0, (t - a) / (b - a)))) ** 3
CUT = 21.60
# время, азимут, высота, расстояние, куда смотрим, объектив
KEYS = [
    [(0.0, 64, -13, 3.3, (4.40, 1.25, 5.02), 38), (.75, 58, -9, 3.7, (4.38, 1.0, 5.02), 38), (1.35, 50, -3, 5.0, (4.0, .7, 5.0), 40), (2.15, 27, 7, 24.0, (.15, -.2, 5.0), 42), (3.5, 19, 9, 23.0, (.10, -.2, 4.95), 42), (4.5, 13, 9, 21.5, (.10, .6, 4.95), 42), (5.7, 9, 8, 19.6, (.05, 1.3, 4.75), 42), (6.8, 4, 9, 16.0, (0, 1.3, 5.3), 42), (7.8, -8, 15, 7.2, (-.6, .8, 6.35), 42), (9.0, -3, 17, 5.4, (-.4, .5, 6.02), 42), (10.35, 9, 17, 5.2, (.7, .5, 6.02), 42),
     (11.6, 17, 11, 16.8, (.3, 1.5, 5.7), 42), (12.7, 27, 14, 17.0, (.8, 1.8, 6.0), 42), (13.9, 44, 21, 14.2, (2.0, 2.4, 6.9), 42), (15.4, 53, 16, 9.6, (3.2, 2.2, 6.3), 42), (16.8, 59, 2, 6.2, (4.2, 1.5, 5.25), 41), (18.25, 54, -8, 4.4, (4.35, 1.05, 5.0), 40), (19.0, 20, 12, 13.0, (.6, 1.2, 6.2), 42), (19.75, 6, 13, 9.2, (.1, 1.2, 6.75), 42), (21.0, -4, 14, 7.8, (-.1, 1.3, 6.55), 42), (21.7, -8, 14, 7.2, (-.2, 1.3, 6.5), 42)],
    [(21.5, 52, 7, 6.6, (4.9, 1.8, .75), 40), (22.0, 47, 8, 6.9, (4.7, 1.9, 1.3), 40), (22.65, 24, 17, 8.6, (1.6, 1.5, 6.1), 42), (23.7, 6, 17, 7.9, (.4, 1.3, 6.45), 42), (24.9, -13, 17, 6.7, (1.35, .9, 6.35), 42), (25.7, 0, 16, 6.0, (.6, .6, 6.25), 42), (26.65, 12, 14, 4.4, (-.5, .5, 6.22), 42), (27.6, 7, 14, 3.8, (-.35, .5, 6.18), 42), (28.8, 2, 13, 3.2, (.25, .45, 6.08), 42), (29.5, -3, 12, 2.6, (.50, .35, 6.04), 42), (30.3, -7, 12, 2.7, (.70, .35, 6.05), 42),
     (31.5, 5, 9, 19.0, (.05, 1.3, 5.0), 42), (32.9, 13, 9, 19.6, (.10, 1.4, 4.95), 42), (34.1, 38, 9, 15.4, (2.0, 1.6, 5.3), 42), (34.7, 36, 9, 16.0, (1.8, 1.4, 5.3), 42), (36.0, 26, 10, 27.5, (.15, -.2, 4.35), 42), (37.6, 16, 11, 25.5, (.10, -.2, 4.10), 42), (39.2, 6, 11, 26.0, (.05, -.2, 4.05), 42), (42.0, -12, 10, 24.8, (.0, -.2, 4.05), 42), (42.6, -15, 10, 24.7, (.0, -.2, 4.05), 42)]]


class Sneg(Snow):
    """снег: у самой камеры хлопья мельче, иначе летят камни"""
    def set(s, t):
        d = s.hi - s.lo; P = s.p * d; P[:, 2] = (P[:, 2] - t * s.sp * s.k) % d[2]; P[:, 0] = (P[:, 0] + t * s.w * s.k + .06 * np.sin(t * 2.1 + s.f[:, 0])) % d[0]; P[:, 1] = (P[:, 1] + .06 * np.sin(t * 1.7 + s.f[:, 1])) % d[1]; P += s.lo; q = camd(P); fill_cloud(s.c, P, np.minimum(s.r, .0030 * q) * (q > .6), s.R + t * 1.5)


def pchip(xs, ys, x):
    """гладкая кривая без перелётов"""
    xs, ys = np.array(xs, float), np.array(ys, float); h = np.diff(xs); d = np.diff(ys) / h; m = np.zeros(len(xs)); m[0], m[-1] = d[0] * .5, d[-1] * .5
    for i in range(1, len(xs) - 1):
        if d[i - 1] * d[i] > 0: a, b = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / d[i - 1] + b / d[i])
    i = int(np.clip(np.searchsorted(xs, x, 'right') - 1, 0, len(xs) - 2)); t = np.clip((x - xs[i]) / h[i], 0, 1); return (2 * t ** 3 - 3 * t * t + 1) * ys[i] + (t ** 3 - 2 * t * t + t) * h[i] * m[i] + (-2 * t ** 3 + 3 * t * t) * ys[i + 1] + (t ** 3 - t * t) * h[i] * m[i + 1]


HITS = [(3.62, .05), (4.18, .10), (17.64, .05), (21.80, .05), (27.10, .07), (35.75, .10)]     # толчки камеры: рез, распад, сосульки, ящик, дом закрылся
def camera_at(cam, t, part=None):
    K = KEYS[(t >= CUT) if part is None else part]; T_ = [k[0] for k in K]; v = [pchip(T_, q, t) for q in ([k[1] for k in K], [k[2] for k in K], [math.log(k[3]) for k in K], *[[k[4][i] for k in K] for i in range(3)], [k[5] for k in K])]; ds = math.exp(v[2])
    n = lambda s, f: noise.noise(V((t * f, s, 0))); az, el = v[0] + .9 * n(1, .5), v[1] + .6 * n(2, .45); look(cam, az, el, ds, (v[3] + .010 * ds * n(3, .4), v[4], v[5] + .008 * ds * n(4, .5)), v[6])
    k = sum(a * math.exp(-(t - t0) * 9) * math.sin((t - t0) * 60) for t0, a in HITS if t >= t0 and t - t0 < .8); cam.location.z += k * ds * .06; cam.rotation_euler.rotate_axis('Z', .010 * n(5, .35))


def blur(cam, f):
    """размытие от хода камеры: ключи на соседних кадрах, склейку не пересекаем"""
    s = bpy.context.scene; p = f / 30 >= CUT; cam.animation_data_clear()
    for k in (-1, 1, 0): camera_at(cam, (f + k) / 30, p); cam.keyframe_insert('location', frame=f + k); cam.keyframe_insert('rotation_euler', frame=f + k)
    s.render.use_motion_blur = True; s.render.motion_blur_shutter = .35; s.frame_set(f)


# ---------------------------------------------------------------- стрелки
def path_up(x, z0, z1, i, y=-.10): return lambda u: (x + .13 * math.sin(u * 7 + i * 1.7), y, z0 + (z1 - z0) * u)
def path_loop(x0, x1, z0, z1, i):
    """тепло упирается в потолок и возвращается: круг по комнате"""
    cx, cz, rx, rz = (x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2; return lambda u: (cx + rx * math.cos(2 * math.pi * u + i), -.10, cz + rz * math.sin(2 * math.pi * u + i))
def life(h, ln): return min(1, max(0, h) / ln) * min(1, max(0, (1 + ln - h) / (ln * .6)))
def arrows(d, t):
    P, C = [], []; hot = flat('a_hot', (1, .045, .004), 1., 1.5, 'a'); cold = flat('a_cold', (.02, .30, 1), 1., 1.5, 'a')
    a1 = S(5.3, 6.0, t) * (1 - S(18.4, 18.9, t))
    if a1 > 0:
        for i, x in enumerate((-2.75, -1.35, 1.05, 2.70)): ln = .48; h = ((t * .5 + i * .377) % 1) * (1 + ln); P.append((path_up(x, F1 + .5, C1 - .25, i), min(h, 1), ln, .055, a1 * life(h, ln)))
        for i, x in enumerate((-2.1, -.62, .68, 1.98, 3.0, -3.05, -1.3, 1.32)):
            z0, z1 = F2 + .35, ZR - .75 - abs(x) * .70; ln = .85 / (z1 - z0); h = ((t * .46 + i * .381) % 1) * (1 + ln); P.append((path_up(x, z0, z1, i + 4), min(h, 1), ln, .055, a1 * life(h, ln)))
    a0 = S(1.55, 1.95, t) * (1 - S(3.7, 4.1, t)) + S(10.7, 11.3, t) * (1 - S(16.2, 17.0, t))        # тепло сквозь крышу на улицу
    if a0 > 0:
        for i in range(11):
            sd = 1 if i % 3 else -1; v = 1.1 + (i * .61 % 1) * 3.6; y = (-.5 if t < 5 else .5) + (i * .377 % 1) * 6.6; q = slope(sd, v, y, .30); ln = .52; h = ((t * .62 + i * .29) % 1) * (1 + ln); f = lambda u, q=q, sd=sd, i=i: (float(q[0]) + sd * u * .55 + .10 * math.sin(u * 6 + i), float(q[1]), float(q[2]) + u * 1.75); P.append((f, min(h, 1), ln, .075, a0 * life(h, ln)))
    a2 = S(31.0, 31.7, t) * (1 - S(35.0, 35.4, t))
    if a2 > 0:
        for i, (x0, x1, z0, z1) in enumerate(((-3.0, -.2, F1 + .7, C1 - .35), (.9, 3.0, F1 + .7, C1 - .35), (-3.0, -.5, F2 + .7, C2 - .35), (.5, 3.0, F2 + .7, C2 - .35))):
            for j in (0, .5): P.append((path_loop(x0, x1, z0, z1, i * 1.3), t * (.26 if i % 2 else -.26) + j if i % 2 else 1 - ((t * .26 + j) % 1) + 1, .17, .05, a2 * .9))
        P = [(f if True else f, h, ln, w, al) for f, h, ln, w, al in P]
        for i, (sd, y) in enumerate(((-1, 0), (1, 0), (-1, .5), (1, .5))): ln = .30; h = ((t * .5 + i * .25) % 1) * (1 + ln); f = lambda u, sd=sd: (sd * (3.45 - 3.2 * u), -.08, JT + .52 + (ZR - 1.15 - JT) * max(u, 0) ** 1.05 * .92); C.append((f, min(h, 1), ln, .05, a2 * life(h, ln)))
    d.arr(d.arrows, P, hot); d.arr(d.cold, C, cold)


# ---------------------------------------------------------------- всё по времени
class Film:
    def __init__(s, cam):
        s.cam = cam; s.d = d = Dom(); s.f = Fasad(d); s.v = Dvor(); s.o = Opyt(); g = np.random.default_rng(5); s.wr = [(g.uniform(-1, 1), g.uniform(.6, 1.2), g.uniform(-7, 7, 3), g.uniform(0, .28)) for _ in d.wool]; s.base = {id(w): None for w, _ in d.wool}
        s.sn = [Sneg((-9, -9, -1.5), (9, -1.1, 12), 1500, (.012, .028), 1.0, .5, 3, .55), Sneg((5.4, -1.2, -1.5), (13, 11, 12), 700, (.012, .028), 1.0, .5, 4, .55)]
        s.fin = Final(s.v)
    def wool(s, t):
        k0 = t - 18.80
        for (w, _), (a, b, r, dl) in zip(s.d.wool, s.wr):
            k = k0 - dl; w.hide_render = k > .95 or t > 20.2
            if k <= 0: w.location = (0, 0, 0); w.rotation_euler = (0, 0, 0); continue
            # вылет вперёд-влево, вокруг собственного центра
            c = V(np.mean([v.co for v in w.data.vertices], 0)) if not w.get('c') else V(w['c']); w['c'] = tuple(c); R = Euler(tuple(x * k for x in r)); p = V((-2.2 * k * b + a * 1.6 * k, -(c.y * 1.25 + 4.5) * k ** 1.1 * b, .45 * math.sin(min(1, k * 4) * math.pi / 2) + 1.0 * k - 6.5 * k * k)); w.rotation_euler = R; w.location = c + p - R.to_matrix() @ c
    def set(s, t):
        d, f = s.d, s.f; camera_at(s.cam, t); bpy.context.view_layer.update()                     # камера первой: от неё зависят снег и блок
        # крыша
        if t < 7.9: cover, melt, dam, ice, run = 1, .92 * (1 - S(5.6, 7.3, t)), 1 - S(5.4, 6.8, t), 1 - S(5.2, 6.6, t), 1 - S(4.4, 5.6, t)
        elif t < CUT: cover, melt, dam, ice, run = 1, .95 * S(12.7, 15.2, t), S(15.4, 17.0, t), S(16.4, 18.1, t), S(13.5, 14.4, t) * (1 - S(18.3, 19.0, t))
        else: cover, melt, dam, ice, run = S(30.6, 31.7, t) if t > 30.5 else 1, 0 if t > 30.5 else .95, 0, 0, 0
        d.setroof(cover, melt, dam, ice, run, t); f.roof(cover, melt, dam, ice)
        # фасад
        k = 0 if t < 4.12 else S(4.12, 5.15, t) if t < 30 else 1 - S(34.75, 35.75, t); f.open(k); c = min(1, max(0, (t - 3.58) / .55)) ** 1.3; f.line(c if t < 5 else 0, 1 - S(4.35, 4.7, t))
        # чердак
        d.heat(S(1.4, 2.0, t) * (.9 + .1 * math.sin(t * 5)) * (1 + .35 * S(11.9, 12.4, t) * (1 - S(13.4, 14, t))) * (1 - S(18.5, 19.2, t)), S(30.6, 31.6, t)); s.wool(t)
        # заливка: до склейки слева к середине, после — до правого угла
        if t < 19.35: d.fill(0)
        elif t < CUT: d.fill(.20 + .30 * (t - 19.35) / 2.25)
        else: d.fill(.52 + .48 * S(22.2, 24.85, t) ** .9 if t < 24.9 else 1)
        on = 19.2 <= t < 26.2; d.show_crew(on); s.v.show(19.2 <= t < 30.6)
        if 19.2 <= t < 30.6: s.v.set(t)
        if on:
            if t < CUT: tip, land = d.pour(t)
            else: q = .52 + .48 * S(22.2, 24.85, t) ** .9; tip, land = d.pour(t, (-.10 + 1.15 * S(22.2, 24.6, t), 1.75, .30), math.radians(-112), .0, -1); d.bd.hide_render = True; d.st.hide_render = t > 24.85
        elif 26.2 <= t < 30.55: d.wl.data.energy = 330
        s.o.set(t); arrows(d, t); [q.set(t) for q in s.sn]; s.fin.set(t, s.cam)
        for l in d.rl: l.data.energy = 70


if __name__ == '__main__':
    p = argparse.ArgumentParser(); [p.add_argument('--' + k, default=v) for k, v in dict(frames='0', res='720', spp='12', out='/tmp', marks='', threads='0').items()]; a = p.parse_args(sys.argv[sys.argv.index('--') + 1:]); t0 = time.time(); cam = setup(int(a.res), int(a.spp)); s = bpy.context.scene; F_ = Film(cam); os.makedirs(a.out, exist_ok=True); print('BUILD', round(time.time() - t0, 1), flush=True)
    if int(a.threads): s.render.threads_mode = 'FIXED'; s.render.threads = int(a.threads)
    if a.marks:
        M = []
        for f in range(N): camera_at(cam, f / 30); M.append(marks(cam))
        json.dump(M, open(a.marks, 'w')); print('MARKS', len(M))
    else:
        fr = sum([list(range(*map(int, q.split(':')))) if ':' in q else [int(q)] for q in a.frames.split(',')], [])
        for f in fr:
            o = f'{a.out}/{f:04d}.png'
            if os.path.exists(o): continue
            t = time.time(); F_.set(f / 30); u = time.time(); blur(cam, f); s.cycles.seed = 7; s.render.filepath = o + '.tmp.png'; bpy.ops.render.render(write_still=True); os.replace(o + '.tmp.png', o); print('FRAME', f, 'правка', round(u - t, 2), 'рендер', round(time.time() - u, 1), flush=True)
