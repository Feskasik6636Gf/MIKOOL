"""Сцены 10–45 с. Каждая функция возвращает (траектория камеры, up(f), настройки рендера, глубина резкости)"""
from lab import *
MORE = [('G', 326, 366), ('H', 366, 388), ('I', 388, 434), ('J', 434, 508), ('K', 508, 563), ('L', 563, 603), ('M', 603, 637), ('N', 637, 681), ('O', 681, 717), ('P', 717, 766), ('Q', 766, 790), ('R', 790, 844), ('S', 844, 892), ('T', 892, 932), ('U', 932, 984), ('W', 984, 1032), ('X', 1032, 1058), ('Y', 1058, 1090), ('Z', 1090, 1163), ('ZA', 1163, 1222), ('ZB', 1222, 1366), ('ZC', 1366, 1650)]
KW = dict(fog=(17, 80, .93), exposure=.75, bloom=.35); KS = dict(KW, exposure=.62); FL = lambda f, p, t: (p - t).length


def okeys(*k):
    from film import path
    return path([(q[0], *orb(*q[1:])) for q in k])


def stage(kind='dry', gear=False, light_=None, dk=True):
    from film import world_house
    G = world_house(gear, False); M = G['mass']; M.set(M.h(99, None) + .003 * M.n2); par = deck(kind) if dk else None
    if light_ is not None: stage_light(**light_)
    return G, par


class Burst:
    """разлёт частиц от удара: баллистика с падением на пол"""
    def __init__(s, P, v, r, name='burst', pr=None, seed=0, drag=2.2): s.P, s.v, s.r, s.c, s.k = np.asarray(P, float), v, r, cloud(name, pr), drag; s.R = np.random.default_rng(seed).uniform(-6, 6, (len(P), 3))
    def set(s, t, floor=ZD, g=9.8):
        if t <= 0: fill_cloud(s.c, s.P, s.r * 0); return
        q = (1 - math.exp(-s.k * t)) / s.k; P = s.P + s.v * q; P[:, 2] -= g * .5 * t * t / (1 + .5 * s.k * t); lo = floor + s.r * .8; h = P[:, 2] < lo; P[h, 2] = lo[h]; fill_cloud(s.c, P, s.r, s.R * (~h)[:, None] * t)


def ring_burst(c, n, R=.22, v=(.4, 1.8), up=(.2, 1.6), r=(.002, .0045), seed=0, sx=1., sy=1., **k):
    g = np.random.default_rng(seed); a = g.uniform(0, 6.283, n); d = np.stack([np.cos(a), np.sin(a), 0 * a], -1); s = g.uniform(*v, n)[:, None]; w = d * s; w[:, 2] = g.uniform(*up, n); q = g.uniform(.75, 1.05, n)[:, None]; return Burst(np.array(c) + d * q * R * np.array((sx, sy, 0)) + np.array((0, 0, .006)), w, g.uniform(*r, n), seed=seed, **k)


def noglare(*n):
    for o in bpy.data.objects:
        if o.name.split('.')[0] in (*n, 'fls', 'flg', 'moon', 'rim', 'kf', 'kr', 'org'): o.visible_glossy = False


def emis(name, col, es): return mat(name, (0, 0, 0), .6, emit=col, es=es)
def noise_shake(f, a, t0, k=4.): t = (f - t0) / 30; return 0 if t < 0 else a * math.exp(-t * k * 2.2) * math.sin(t * 60)


# ---------------------------------------------------------------- 10–12 c: уклон для воды
def shot_G():
    G, _ = stage(dk=False); M = G['mass']; dx, dy = .9, -2.2; R = np.hypot(M.X - dx, M.Y - dy); H = H0 * (.55 + .45 * np.clip(R / 4.2, 0, 1)) + .05 * np.clip(R - 4.2, 0, 3) + .002 * M.n2; H[R < .16] = H0 * .40; M.set(H); hz = lambda x, y: TOP + H0 * (.55 + .45 * np.clip(np.hypot(x - dx, y - dy) / 4.2, 0, 1)) + .05 * np.clip(np.hypot(x - dx, y - dy) - 4.2, 0, 3)
    nt, b = nodes(bpy.data.materials['psb_wet']); b.inputs['Coat Weight'].default_value = .8; b.inputs['Coat Roughness'].default_value = .07
    st = mat('steel', (.6, .62, .65), .25, 1); z0 = TOP + H0 * .55; cyl('dr', (dx, dy, z0 - .06), (dx, dy, z0 + .012), .185, st, seg=48); cyl('dr2', (dx, dy, z0 + .012), (dx, dy, z0 + .016), .15, mat('black', (.015, .016, .02), .4, .4), seg=48)
    for i in range(12): a = i * math.pi / 6; cyl('gr', (dx + .035 * math.cos(a), dy + .035 * math.sin(a), z0 + .02), (dx + .15 * math.cos(a), dy + .15 * math.sin(a), z0 + .02), .006, st)
    [setattr(cyl('gc', (dx, dy, z0 + .014), (dx, dy, z0 + .028), r, st, seg=40), 'scale', (1, 1, 1)) for r in (.036,)]
    dim(kf=.4, kr=.5, fls=.6); light('kb', 'AREA', (dx - 1.4, dy + 2.6, 8.4), 85, (.30, .52, 1), 1.2, (dx, dy, 6.7)); noglare('kb', 'ko'); light('ko', 'AREA', (dx + 2.4, dy + 1.0, 7.5), 34, (1, .5, .16), .7, (dx, dy, 6.7))
    # ручьи: вытянутые капли бегут к воронке
    g = np.random.default_rng(3); n = 2100; a0 = g.uniform(0, 6.283, n); lane = np.round(a0 / (6.283 / 26)) * 6.283 / 26; a0 = np.where(g.random(n) < .75, lane + g.normal(0, .025, n), a0); ph_ = g.random(n); w0 = g.uniform(.004, .010, n); wm = mat('flow', (.35, .6, 1), .04, emit=(.04, .22, 1), es=.55); c = cloud('flow', proto('FLOW', lambda b: bmesh.ops.create_icosphere(b, subdivisions=2, radius=1), wm)); c.visible_shadow = False
    rn = Rain((dx - 2.4, dy - 1.9, TOP + .2), (dx + 2.4, dy + 3.2, TOP + 3.0), 2600, sp=8, ln=.13, r=.0009, es=.5); rg = Rings(420, .05, .33); sp = Drops(900, (.002, .006), (.35, .9), .28)
    def pos(u): x, y = dx - 2.2 + 4.4 * u[:, 0], dy - 1.4 + 4.2 * u[:, 1]; return np.stack([x, y, hz(x, y) + .004], -1)
    def up(f):
        t = f / 30; q = (ph_ + t * .85) % 1; r = .14 + 2.7 * (1 - q) ** .75; a = a0 + .22 * np.sin(r * 2.6 + lane * 5) * np.clip(r - .2, 0, 1); x, y = dx + r * np.cos(a), dy + r * np.sin(a); k = np.clip(np.minimum(q * 8, 1), 0, 1); fill_cloud(c, np.stack([x, y, hz(x, y) + .003], -1), np.stack([w0 * (3.2 + 3.5 * q), w0 * .8, w0 * .5], -1) * k[:, None], np.stack([0 * a, 0 * a, a], -1)); rn.set(t); rg.set(t, pos); sp.set(t, pos)
    from film import path
    return path([(326, (3.5, -4.0, 8.5), (.9, -1.5, 6.72), 27, .10), (343, (2.4, -4.25, 7.75), (.85, -1.9, 6.72), 27, .03), (366, (.1, -4.05, 7.42), (.9, -1.95, 6.74), 28, -.05)]), up, dict(KW, shutter=.3), None


# ---------------------------------------------------------------- 12–14 c: быстро, чисто, без мешков
def shot_H():
    from film import world_house, land_of, path
    G = world_house(True, False); M = G['mass']; T0 = [0]
    def st(f): return land_of(G, 366 + (f - 366) * 1.0)
    tip, l = st(366); d = V((l[0] - tip.x, l[1] - tip.y, 0)).normalized(); s = V((d.y, -d.x, 0)); s = s if s.y < 0 else -s; w = V((4.35, .75, TOP + 1.5)); L_ = V((*l, TOP + .3))
    light('hb', 'AREA', L_ + V((-1.0, 2.2, 1.5)), 120, (.3, .52, 1), 1, L_); light('hk', 'AREA', w + s * 2.2 + V((0, 0, 1.0)), 55, (1, .92, .82), .6, tip)
    c0 = (w + L_) / 2; at = path([(366, c0 + s * 4.6 - d * 1.6 + V((0, 0, .75)), c0 - d * .55 + V((0, 0, -.25)), 25, .08), (377, c0 + s * 4.1 - d * .2 + V((0, 0, .55)), c0 - d * .55 + V((0, 0, -.25)), 25, .0), (388, c0 + s * 3.7 + d * 1.2 + V((0, 0, .80)), c0 - d * .45 + V((0, 0, -.25)), 25, -.07)])
    def up(f): tip, l = st(f); H = M.h(-2.6 + (f - 366) * .20, l, f / 30); M.set(H); G['sr'].set(tip, (*l, TOP + M.at(*l)), f / 30)
    return at, up, dict(KW, shutter=.15), None


def shot_I():
    from film import world_house, path
    G = world_house(True, True); M = G['mass']; M.set(M.h(99, None)); hide(G['sr'].c); hide(G['sr'].core); hide(G['hs'].o); hide(G['nz'].e); hide(G['w'].e); G['w2'].pose((1.6, -7.95, .012), math.radians(150))
    for o in list(bpy.data.objects):
        if o.name.split('.')[0] in ('PAL', 'bb') and o.parent is None: hide(o); o.location.z = -90
    # площадка заставлена мешками: они взлетают один за другим
    b0 = bpy.data.objects['CB']; g = np.random.default_rng(8); it = []; wd = pbr('pal', 'wood_planks', 1.2); pl = []
    for i, (x, y, rz) in enumerate(((-2.7, -7.0, .1), (-1.1, -8.6, -.2), (-3.6, -9.0, .4), (.9, -9.9, .15), (-1.4, -10.4, -.1), (5.6, -8.9, -.3), (7.3, -8.2, .2))):
        e = link(bpy.data.objects.new('PL', None)); e.location = (x, y, .012); e.rotation_euler = (0, 0, rz); bx = [((-.6, q, .11), (.6, q + .1, .135)) for q in np.arange(-.5, .45, .15)] + [((q, -.5, 0), (q + .1, .5, .025)) for q in (-.6, -.05, .5)] + [((q, r, .025), (q + .1, r + .1, .11)) for q in (-.6, -.05, .5) for r in (-.5, -.05, .4)]; p = multi('pl', bx, wd, .004); p.parent = e; pl.append((e, i))
        for k in range(5):
            for j in (0, 1): q = V((-.29 + .58 * j + g.uniform(-.02, .02), g.uniform(-.03, .03), .135 + k * .135)); q = V((q.x * math.cos(rz) - q.y * math.sin(rz) + x, q.x * math.sin(rz) + q.y * math.cos(rz) + y, q.z)); d = dup(b0, q, rz + g.uniform(-.06, .06) + math.pi * (k % 2)); d.scale = (1.15, 1.25, .8); d.rotation_mode = 'XYZ'; it.append((d, q, d.rotation_euler.z, 404 + (x + 3.6) * .9 + (4 - k) * 1.5 + g.uniform(0, 1.5), g.normal(size=3), i))
    n = 5200; P = np.stack([g.uniform(-4.5, 8.2, n), g.uniform(-11, -6.4, n), np.full(n, .02)], -1); v = np.stack([g.normal(0, .8, n), g.normal(0, .8, n), g.uniform(1.5, 6.5, n)], -1); r = g.uniform(.004, .011, n); du = cloud('dust'); t1 = 404 + (P[:, 0] + 3.6) * .9 + g.uniform(0, 5, n)
    sw = light('sw', 'AREA', (-6, -8.5, 3.0), 0, (1, .72, .42), 1, (-6, -8.5, 0)); sw.data.shape = 'RECTANGLE'; sw.data.size = .3; sw.data.size_y = 8; dim(kf=1.5)
    def up(f):
        for d, q, rz, t0, w, i in it:
            t = max(0, (f - t0) / 30); d.location = q + V((w[0] * .8 * t, w[1] * .5 * t, 16 * t * t + 4.5 * t if t else 0)); d.rotation_euler = (w[0] * 2.2 * t, w[1] * 2.2 * t, rz + w[2] * 2 * t); hide(d, t > .75)
        for e, i in pl: x = e.location.x; q = 1 - sm(0, 5, f - (415 + (x + 3.6) * .9)); e.scale = (q, q, q) if q > .02 else (0, 0, 0)
        t = np.clip((f - t1) / 30, 0, None); Q = P + v * t[:, None]; Q[:, 2] -= 3 * t * t; fill_cloud(du, Q, r * (t > 0) * np.clip(1.5 - t * 1.4, 0, 1)); x = -6 + (f - 400) * .62; sw.location.x = x; sw.data.energy = 900 * sm(398, 403, f) * (1 - sm(424, 432, f))
    return path([(388, (-6.4, -13.4, 2.1), (-1.0, -7.6, 1.0), 26, -.10), (404, (-3.4, -14.4, 1.7), (.4, -7.6, 1.3), 25, -.02), (420, (.8, -14.8, 1.9), (1.6, -7.2, 1.7), 25, .02), (434, (4.2, -14.2, 2.7), (2.2, -7.0, 1.9), 26, .06)]), up, dict(KW, shutter=.22), None


# ---------------------------------------------------------------- 14–17 c: вата мокнет и слёживается
def shot_J():
    G, par = stage('wet', light_=dict(key=34, rim=60, org=12)); noglare('rimb', 'riml', 'key'); W = Wool(); W.e.location = C0; W.e.rotation_euler = (0, 0, .12); rn = Rain(C0 + V((-1.7, -1.3, -.02)), C0 + V((1.7, 1.5, 1.5)), 2600, sp=5.5, r=.00055, ln=.085, es=.42); dr, rg, d2 = Drops(900, (.0014, .0042), (.25, .7), .26), Rings(300, .035, .32), Drops(260, (.0018, .0042), (.02, .06), .30, 5, 'drip'); S = {}
    def top(u): x, y = (u[:, 0] - .5) * .64, (u[:, 1] - .5) * .42; q = W.defm(np.stack([x, y, 0 * x + W.sz[2]], -1), S['s']); q[:, :2] = q[:, :2]; return q + np.array(C0)
    def dk(u): return np.stack([C0.x - 1.5 + 3 * u[:, 0], C0.y - .68 + 1.3 * u[:, 1], 0 * u[:, 0] + ZD + .002], -1)
    def edge(u): a = u[:, 0] * 2 - 1; q = np.stack([a * .34, 0 * a - .235, W.sz[2] * (.2 + .5 * u[:, 1]) * (1 - .5 * S['s'])], -1); return q + np.array(C0)
    def up(f): t = f / 30; wet, sag = sm(452, 486, f), sm(478, 507, f); S['s'] = sag; W.set(wet, sag); par.default_value = sm(444, 470, f); on = sm(440, 456, f); rn.set(t, on); dr.set(t, top, on); rg.set(t, dk, on); d2.set(t, edge, wet, ZD + .002)
    return okeys((434, -38, 20, 1.72, (0, 0, .10), 30, -.10), (456, -14, 15, 1.50, (0, 0, .11), 30, -.02), (482, 12, 13, 1.40, (0, 0, .09), 30, .02), (508, 34, 17, 1.32, (0, 0, .06), 30, .05)), up, dict(KS, shutter=.35), (FL, 6)


# ---------------------------------------------------------------- 17–18.6 c: пенопласт и мыши
def shot_K():
    G, _ = stage('dry', light_=dict(key=20, rim=42, org=12)); F_ = Foam(); F_.e.location = C0; a, b, c = Mouse(), Mouse(), Mouse(.054); g = np.random.default_rng(1)
    cr = Drops(420, (.0016, .0050), (.25, .75), .30, 2, 'crumb', eps_mat()); n = 900; q = np.stack([C0.x + .42 + g.normal(0, .13, n), C0.y - .30 + g.normal(0, .07, n), np.full(n, ZD + .003)], -1); q[:, 1] = np.minimum(q[:, 1], C0.y - .225); lay = cloud('lay', proto('CRL', lambda b_: bmesh.ops.create_icosphere(b_, subdivisions=1, radius=1), eps_mat())); r = g.uniform(.002, .0055, n); o = g.random(n)
    def up(f):
        t = f / 30; k = sm(506, 556, f); F_.set(.25 + .75 * k); gn = .5 + .5 * math.sin(t * 34)
        a.pose(C0 + V((.475 - .03 * k, -.315 + .02 * k, 0)), -.55, .16 * math.sin(t * 9), .10 + .13 * gn, .5 * math.sin(t * 5), .10, t * 12)
        x = -.62 + .60 * ease(508, 540, f); m = 1 - sm(532, 541, f); b.pose(C0 + V((x, -.02, .303)), math.pi + .15 * math.sin(t * 7), .3 * math.sin(t * 11) * (1 - m), .25 * gn * (1 - m), .5 * math.sin(t * 6 + 1), m, t * 42)
        x = -1.25 + .72 * ease(516, 552, f); m = 1 - sm(544, 552, f); c.pose(C0 + V((x, -.34, 0)), math.pi - .12, .3 * math.sin(t * 9 + 2) * (1 - m), .2 * gn * (1 - m), .4 * math.sin(t * 6), m, t * 44)
        cr.set(t, lambda u: np.array(C0) + np.stack([.345 + .05 * u[:, 0], -.235 + 0 * u[:, 0], .05 + .05 * u[:, 1]], -1), 1, ZD + .003); fill_cloud(lay, q, r * (o < .15 + .85 * k))
    return okeys((508, 38, 9, 1.36, (.24, -.08, .13), 30, .10), (530, 20, 11, 1.44, (.12, -.05, .15), 30, .03), (563, -10, 16, 1.52, (.05, 0, .14), 30, -.04)), up, dict(KS, shutter=.25), (lambda f, p, t: (p - t).length - .12, 7)


# ---------------------------------------------------------------- 19–20 c: кусок полистиролбетона
def block_on(rz=.35, **k): b = make_block(**k); b.rotation_euler = (0, 0, rz); b.location = C0 + V((0, 0, .1)); return b
def shot_L():
    G, _ = stage('dry', light_=dict(key=22, rim=60, org=12)); b = make_block(); br = ring_burst(C0, 2600, .20, (.5, 2.6), (.2, 2.2), sx=1.1, sy=.8); sw = light('sw', 'AREA', (0, 0, 0), 0, (1, .95, .88), .14)
    def up(f): z = .62 * max(0, 1 - ((f - 562) / 7.0) ** 2) if f < 569 else .018 * max(0, math.sin((f - 569) / 3.2 * math.pi)) * (f < 572.2); b.location = C0 + V((0, 0, .1 + z)); b.rotation_euler = (.5 * z, -.8 * z, .30 + 1.6 * z - (f - 563) * .006); br.set((f - 569) / 30 * .85); x = -.9 + 1.9 * sm(576, 600, f); sw.location = C0 + V((x, -.75, .62)); sw.rotation_euler = (C0 + V((0, 0, .1)) - sw.location).to_track_quat('-Z', 'Y').to_euler(); sw.data.energy = 3.2 * sm(574, 580, f)
    return okeys((563, -36, 6, 1.30, (0, 0, .20), 29, -.12), (570, -24, 8, 1.10, (0, 0, .13), 30, -.04), (584, -2, 12, .98, (0, 0, .11), 31, 0), (603, 24, 14, .90, (0, 0, .10), 31, .04)), up, dict(KS, shutter=.3), (lambda f, p, t: (p - t).length - .12, 7)


# ---------------------------------------------------------------- мороз, огонь, вода, мышь
def shot_M():
    G, par = stage('frost', light_=dict(key=20, rim=70, org=4)); b = block_on(.30); s1 = Snow(C0 + V((-1.7, -1.25, -.02)), C0 + V((1.7, 1.6, 1.5)), 2600, wind=2.0, sp=.9); s2 = Snow((-6, -4.4, TOP + .2), (6, 4.4, TOP + 5), 5200, (.006, .014), 1.2, 2.2, 4)
    # иней: ледяные иголки вырастают на гранях
    from film import block_points
    p, m = block_points((.40, .26, .20), .0085, True, 7); g = np.random.default_rng(3); k = g.random(len(p)) < np.where(m[:, 2] > .5, 1, np.where(m[:, 2] < -.5, 0, .55)); p, m = p[k], m[k]; ic = mat('ice', (.80, .90, 1), .18, emit=(.35, .55, 1), es=.10, Subsurface_Weight=.2); c = cloud('ice', proto('ICE', lambda b_: bmesh.ops.create_cone(b_, segments=5, radius1=.32, radius2=.02, depth=2), ic, False)); c.parent = b; j = g.normal(0, .45, p.shape); d = m + j; d /= np.linalg.norm(d, axis=1)[:, None]; R = np.stack([0 * d[:, 0], np.arccos(np.clip(d[:, 2], -1, 1)), np.arctan2(d[:, 1], d[:, 0])], -1); r = g.uniform(.0025, .0075, len(p)); th = np.clip((p[:, 2] / .2 + .5) * .5 + g.random(len(p)) * .5, 0, 1)
    def up(f): t = f / 30; q = sm(600, 630, f); par.default_value = .10 + .66 * q; s1.set(t); s2.set(t); a = np.clip((q * 1.5 - (1 - th)) * 3, 0, 1); fill_cloud(c, p, r * a, R)
    return okeys((603, 40, 9, 1.16, (0, 0, .12), 30, .08), (620, 18, 12, 1.00, (0, 0, .11), 30, .01), (637, -6, 13, .92, (0, 0, .10), 30, -.04)), up, dict(KS, shutter=.3), (lambda f, p, t: (p - t).length - .1, 7)


def shot_N():
    G, _ = stage('dry', light_=dict(key=11, rim=34, org=3)); b = block_on(.22); to, _ = ph('propane_torch'); to.scale = (1.35,) * 3; A_ = math.radians(-75); to.rotation_euler = (0, A_, 0); R = Matrix.Rotation(A_, 3, 'Y'); tl = R @ V((-.0345, 0, .325)) * 1.35; dr_ = (R @ V((-.55, 0, .83))).normalized(); hit = C0 + V((.185, -.05, .150))
    f1, t1 = flame('jet', .30, .010, .030, 420, .42, 24, .8); fs = [flame(f'lick{i}', *q) for i, q in enumerate(((.26, .020, .040, 95, .10, 13), (.20, .016, .034, 95, .10, 15), (.17, .014, .030, 90, .1, 17)))]; gl = light('fire', 'POINT', hit, 0, (1, .42, .10), .05); bl = light('fir2', 'POINT', hit, 0, (.35, .5, 1), .02)
    g = np.random.default_rng(5); n = 260; em = cloud('emb', proto('EMB', lambda b_: bmesh.ops.create_icosphere(b_, subdivisions=1, radius=1), emis('emb', (1, .30, .04), 26))); e0 = g.random(n); ev = np.stack([g.normal(-.05, .22, n), g.normal(-.10, .16, n), g.uniform(.35, 1.0, n)], -1); er = g.uniform(.0007, .0019, n)
    def up(f):
        t = f / 30; k = sm(638, 646, f) * (1 - sm(667, 676, f)); away = V((.55, -.12, .10)) * (1 - sm(634, 646, f)) + V((.75, -.25, .16)) * sm(668, 684, f); tip = hit - dr_ * .155 + away + V((0, .004 * math.sin(t * 7), .006 * math.sin(t * 5))); to.location = tip - tl; on = f < 672
        aim(f1, tip + dr_ * .004, tip + dr_ * .3); t1.default_value = t * 5.5; f1.hide_render = not on; f1.scale = (1, 1, .62 + .38 * (1 - k))
        for i, (o, tn) in enumerate(fs): u = V(((-.10, -.12, 1), (-.45, -.30, .85), (.10, -.55, .8))[i]).normalized(); s = hit + V(((0, -.02, 0), (-.02, -.09, .01), (.005, -.10, -.03))[i]); aim(o, s, s + u); tn.default_value = t * 2.6 + i * 3; q = k * (1 + .16 * math.sin(t * 23 + i * 2)); o.scale = (q, q, max(.01, q)); o.hide_render = q < .05
        fl = 1 + .25 * math.sin(t * 31) + .15 * math.sin(t * 47 + 1); gl.location = hit + V((.05, -.12, .06)); gl.data.energy = 7.5 * k * fl; bl.location = tip + dr_ * .06; bl.data.energy = 1.6 * on
        q = (e0 + t * 1.6) % 1; h = q * .6; P = np.array(hit) + ev * h[:, None] + np.stack([.02 * np.sin(q * 20 + e0 * 50), 0 * q, 0 * q], -1); fill_cloud(em, P, er * k * (1 - q))
    return okeys((637, -24, 8, 1.62, (.26, 0, .17), 30, -.08), (655, -8, 9, 1.48, (.27, 0, .17), 30, 0), (668, 2, 10, 1.42, (.24, 0, .16), 30, .02), (681, 14, 11, 1.18, (.06, 0, .13), 30, .05)), up, dict(KW, exposure=.6, bloom=.55, shutter=.2), (lambda f, p, t: (p - t).length - .1, 8)


def shot_O():
    G, par = stage('wet', light_=dict(key=24, rim=74, org=11)); noglare('rimb', 'riml', 'key'); par.default_value = 1; b = block_on(-.25); rn = Rain(C0 + V((-1.7, -1.3, -.02)), C0 + V((1.7, 1.5, 1.6)), 3800, sp=6.5, r=.0006, ln=.095, es=.42); s = Drops(1900, (.0014, .0048), (.35, 1.15), .30, 1); rg = Rings(420, .04, .3); ed = Drops(500, (.0018, .0044), (.03, .10), .22, 9, 'ed'); g = np.random.default_rng(4); c_, s_ = math.cos(-.25), math.sin(-.25)
    rot = lambda P: np.stack([P[:, 0] * c_ - P[:, 1] * s_, P[:, 0] * s_ + P[:, 1] * c_, P[:, 2]], -1) + np.array(C0)
    top = lambda u: rot(np.stack([(u[:, 0] - .5) * .38 * (1 - .22 * (u[:, 1] < .3) * (u[:, 0] > .6)), (u[:, 1] - .5) * .24, 0 * u[:, 0] + .204], -1)); dk = lambda u: np.stack([C0.x - 1.5 + 3 * u[:, 0], C0.y - .68 + 1.3 * u[:, 1], 0 * u[:, 0] + ZD + .002], -1)
    n = 170; fx = g.uniform(-.19, .13, n); side = g.random(n) < .3; ph_ = g.random(n); sp_ = g.uniform(.25, .9, n); r = g.uniform(.0018, .0042, n); run = cloud('run', proto('BEAD', lambda b_: bmesh.ops.create_icosphere(b_, subdivisions=2, radius=1), bead())); run.visible_shadow = False; light('wetf', 'AREA', C0 + V((-.35, -1.5, .75)), 9, (.86, .93, 1), .7, C0 + V((0, 0, .10))).visible_glossy = False
    def up(f):
        t = f / 30; rn.set(t); s.set(t, top, 1, None); rg.set(t, dk); ed.set(t, lambda u: rot(np.stack([(u[:, 0] - .5) * .38, 0 * u[:, 0] - .136, .20 * (1 - u[:, 1] * .2)], -1)), 1, ZD + .002); q = (ph_ + t * sp_ * 2.2) % 1; z = .195 * (1 - q); x = np.where(side, -.2045, fx + .004 * np.sin(z * 60 + ph_ * 40)); y = np.where(side, fx * .65, -.1345 + .002 * np.sin(z * 90)); fill_cloud(run, rot(np.stack([x, y, z], -1)), np.stack([r, r, r * (1.5 + 2.6 * sp_)], -1))
    return okeys((681, -34, 24, 1.10, (0, 0, .12), 30, -.07), (700, -8, 16, .96, (0, 0, .11), 30, .0), (717, 14, 11, .90, (0, 0, .10), 30, .05)), up, dict(KS, shutter=.35), (lambda f, p, t: (p - t).length - .1, 8)


def shot_P():
    G, _ = stage('dry', light_=dict(key=22, rim=46, org=12)); b = block_on(.18); m = Mouse()
    def up(f):
        t = f / 30; run = 1 - sm(728, 734, f) + sm(748, 753, f); x = 1.05 - .69 * ease(715, 735, f) + .035 * sm(741, 744, f) + 1.05 * sm(749, 770, f) ** 1.2; turn = sm(744, 751, f); sn = sm(733, 736, f) * (1 - sm(741, 743, f)); q = math.sin(t * 40) * .10 * sn
        m.pose(C0 + V((x, -.145 - .11 * math.sin(turn * math.pi) - .03 * turn, .02 * math.sin(math.pi * sm(741, 745, f)))), math.pi * turn - .08 * (1 - turn), .22 * math.sin(t * 8) * sn, -.12 * sn + q + .35 * sm(741, 743, f) * (1 - turn), .7 * math.sin(t * 9), min(1, run), t * 44)
    return okeys((717, 40, 8, 1.40, (.30, 0, .11), 30, .08), (735, 20, 8, 1.24, (.22, 0, .11), 30, .02), (750, 8, 9, 1.26, (.24, 0, .11), 30, 0), (766, -8, 12, 1.36, (.28, 0, .11), 30, -.04)), up, dict(KS, shutter=.25), (lambda f, p, t: (p - t).length - .1, 8)


# ---------------------------------------------------------------- лёгкий: парит, весы, без просадки
def shot_Q():
    G, _ = stage('dry', light_=dict(key=22, rim=70, org=14)); b = make_block(); g = np.random.default_rng(2); n = 700; P = g.uniform((-.7, -.5, 0), (.7, .6, 1.2), (n, 3)); r = g.uniform(.0018, .0045, n); c = cloud('fl'); ln = g.uniform(.5, 1.3, n)
    def up(f): t = (f - 766) / 24; z = .10 + .42 * ease(0, 1, t) + .012 * math.sin(f / 6); b.location = C0 + V((0, 0, z)); b.rotation_euler = (.30 * sm(0, 1, t), -.22 * sm(0, 1, t), .35 - 1.5 * t); Q = P.copy(); Q[:, 2] = (Q[:, 2] + ln * .8 * f / 30) % 1.2; k = np.hypot(Q[:, 0], Q[:, 1]) > .26; fill_cloud(c, np.array(C0) + Q, r * k)
    return okeys((766, -22, 6, 1.22, (0, 0, .18), 29, -.06), (790, 14, -4, 1.10, (0, 0, .46), 29, .05)), up, dict(KS, shutter=.3), (FL, 7)


def shot_R():
    G, _ = stage('dry', light_=dict(key=30, rim=60, org=13)); B = Balance(.62); B.e.location = C0 + V((0, .06, 0)); a = make_block((.20, .17, .16), 3, True, .0058, 'LB'); cm = pbr('cnc', 'concrete_wall_008', .5, (.62, .64, .68), .6); cb = box('cnc', (-.10, -.085, -.08), (.10, .085, .08), cm, .006)
    br = ring_burst((0, 0, 0), 500, .10, (.2, .9), (.2, .9), (.0014, .003), 3)
    def up(f):
        t = (f - 802) / 30; phi = .035 * math.sin(f / 5) * (1 - sm(798, 802, f)) - (.30 * (1 - math.exp(-t * 6.5) * math.cos(t * 13)) if t > 0 else 0); Q = B.set(phi); dz = .75 * max(0, 1 - ((f - 790) / 12) ** 2) if f < 802 else 0
        a.location = Q[-1] + V((0, 0, .088)); a.rotation_euler = (0, 0, .25); cb.location = Q[1] + V((0, 0, .086 + dz)); cb.rotation_euler = (.2 * dz, .3 * dz, -.2 + dz)
    return okeys((790, 24, 6, 2.05, (.06, 0, .48), 30, .07), (806, 8, 5, 1.98, (.0, 0, .46), 30, .02), (844, -20, 8, 1.92, (0, 0, .46), 30, -.04)), up, dict(KS, shutter=.3), (FL, 8)


def shot_S():
    """годы идут: тени бегут, снег ложится и тает, а луч уровня лежит ровно по плите"""
    G, _ = stage(dk=False); M = G['mass']; H = M.h(99, None) + .002 * M.n2; M.set(H); z = TOP + H0; dim(kf=.35, kr=.5, moon=.0, rim=.6, fls=.35)
    sn = pbr('snowt', 'snow_02', .9, (.80, .88, 1), .6, 1, 0, .86, (.62, .70, .82)); so = grid_mesh('SNOW', M.X, M.Y, sn); yb = mat('lvl', (.85, .30, .02), .4); L = V((-2.35, -1.55, z))
    multi('lv', [((L.x - .11, L.y - .09, z + .02), (L.x + .11, L.y + .09, z + .23))], yb, .02); multi('lvb', [((L.x - .07, L.y - .095, z + .07), (L.x + .07, L.y - .088, z + .18))], mat('black', (.015, .016, .02), .4, .4), .004); cyl('lvt', (L.x, L.y, z + .23), (L.x, L.y, z + .30), .05, mat('black'), seg=32); [cyl('lvl', (L.x + .13 * math.cos(q), L.y + .13 * math.sin(q), z), (L.x + .05 * math.cos(q), L.y + .05 * math.sin(q), z + .04), .012, mat('black')) for q in (.5, 2.6, 4.7)]
    lm = emis('laser', (1, .045, .02), 22); ln = [box('ls', (L.x + .1, L.y - .005, z + .115), (X1, L.y + .005, z + .125), lm)]; ln[0].visible_shadow = False; tk = [box('tick', (x - .006, L.y + .012, z + .0), (x + .006, L.y + .018, z + .24), mat('steel', (.6, .62, .65), .25, 1)) for x in np.arange(-1.6, 5.4, .8)]; sun = light('day', 'SUN', (0, 0, 40), 0, (.80, .88, 1), .015); light('lg', 'AREA', (1, L.y, z + .5), 20, (1, .12, .05), .3, (1, L.y, z)).data.size = .4
    def up(f):
        q = (f - 844) / 48 * 3.0; d = q % 1; a = math.pi * (d - .5) * 1.7; sun.rotation_euler = (math.radians(38), a * .80, .3); e = max(0, math.cos(a)); sun.data.energy = 2.5 * e ** .7; sun.data.color = (1 - .10 * e, .74 + .16 * e, .50 + .5 * e)
        w = sm(.75, 1.2, q) * (1 - sm(1.55, 2.0, q)); W_ = H + .040 * w + .085 * (M.n1 + .6 * M.n2) * w - .035 * (1 - w) - .012; set_heights(so, M.X, M.Y, W_ + TOP); so.hide_render = w < .02
    from film import path
    return path([(844, (-3.1, -3.9, 7.30), (-1.9, -1.0, 6.92), 26, .06), (866, (-1.6, -4.1, 7.12), (-1.45, -1.0, 6.95), 26, .0), (892, (.5, -4.15, 7.22), (-1.0, -1.0, 6.95), 26, -.04)]), up, dict(KW, shutter=.1), None


# ---------------------------------------------------------------- 30–38.5 c: какой полистиролбетон зальют
def shot_T():
    from film import world_house, land_of, path
    G = world_house(True, False); M = G['mass']; tip, l = land_of(G, 892); light('tb', 'AREA', (l[0] - 1.6, l[1] + 2.4, 8.7), 150, (.3, .52, 1), 1, (*l, 6.8)); light('to', 'AREA', (l[0] + 2.0, l[1] - 1.8, 7.6), 24, (1, .55, .2), .5, (*l, 6.7))
    def up(f): tip, l = land_of(G, f); H = M.h(l[0] + .15 + (f - 892) * .020, l, f / 30); M.set(H); G['sr'].set(tip, (*l, TOP + M.at(*l)), f / 30)
    x, y = l; return path([(892, (x + 1.9, y - 3.0, 7.75), (x + .55, y, 7.0), 25, .08), (912, (x + 1.2, y - 3.0, 7.9), (x + .40, y, 6.92), 25, .0), (932, (x + .4, y - 2.8, 8.1), (x + .2, y, 6.82), 26, -.05)]), up, dict(KW, shutter=.14), None


def fake_block(sz=(.27, .24, .22)):
    o = box('fake', [-s / 2 for s in sz], [s / 2 for s in sz], pore_mat()); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=26, use_grid_fill=True)
    for v in bm.verts:
        q = v.co; k = sum(abs(q[i]) > sz[i] / 2 - .02 for i in range(3)); v.co = q * (1 - .012 * k * k * abs(noise.noise(q * 30))) + V([noise.noise(q * 24 + V((i * 9, 0, 0))) * .004 for i in range(3)])
    for f in bm.faces: f.smooth = True
    bm.to_mesh(o.data); bm.free(); return o


def shot_U():
    G, _ = stage('dry', light_=dict(key=20, rim=58, org=0)); a = make_block((.27, .24, .22), 6, True, .0062, 'RL'); b = fake_block(); xa, xb = .21, -.21; ba = ring_burst(C0 + V((xa, 0, 0)), 1500, .16, (.4, 1.8), (.2, 1.6), seed=1); gm = mat('grit', (.22, .225, .23), .9); bb = ring_burst(C0 + V((xb, 0, 0)), 1500, .16, (.3, 1.3), (.1, .9), (.0014, .0045), 2, pr=proto('GRIT', lambda q: bmesh.ops.create_icosphere(q, subdivisions=1, radius=1), gm, False))
    s1 = light('s1', 'SPOT', C0 + V((xa + .15, -.7, 1.5)), 0, (1, .80, .58), .06, C0 + V((xa, 0, .08)), spot_size=.42, spot_blend=.6); s2 = light('s2', 'SPOT', C0 + V((xb - .15, -.7, 1.5)), 0, (.72, .85, 1), .06, C0 + V((xb, 0, .08)), spot_size=.42, spot_blend=.6); dr = lambda f, t0: .8 * max(0, 1 - ((f - t0 + 8) / 8) ** 2) if f < t0 else 0
    def up(f):
        for o, x, t0, rz in ((b, xb, 940, -.28), (a, xa, 947, .28)): z = dr(f, t0) if f >= t0 - 8 else .8; o.location = C0 + V((x, 0, .11 + z)); o.rotation_euler = (z * .5, -z * .4, rz + z)
        ba.set((f - 947) / 30); bb.set((f - 940) / 30); s2.data.energy = 90 * sm(938, 942, f) * (1 - .75 * sm(958, 970, f)); s1.data.energy = 110 * sm(945, 949, f) * (1 + .5 * sm(958, 970, f))
    return okeys((932, -26, 8, 1.50, (-.03, 0, .16), 30, -.07), (948, -10, 10, 1.40, (0, 0, .14), 30, -.01), (984, 18, 12, 1.26, (.02, 0, .13), 30, .05)), up, dict(KS, shutter=.3), (lambda f, p, t: (p - t).length - .1, 8)


def shot_W():
    """макро: косой свет по излому, видно каждую гранулу"""
    G, _ = stage('dry', light_=dict(key=3, rim=40, org=10)); b = make_block((.40, .26, .20), 2, True, .0066, 'BLK'); b.location = C0 + V((0, 0, .1)); b.rotation_euler = (0, 0, .15); s = light('sw', 'AREA', (0, 0, 0), 1.7, (1, .94, .86), .08); g = np.random.default_rng(2); n = 260; P = g.uniform((-.35, -.40, 0), (.35, .1, .45), (n, 3)); r = g.uniform(.0014, .0034, n); c = cloud('fl')
    def up(f): x = -.55 + 1.1 * (f - 984) / 48; s.location = C0 + V((x, -.34, .36)); s.rotation_euler = (C0 + V((x * .3, 0, .11)) - s.location).to_track_quat('-Z', 'Y').to_euler(); Q = P.copy(); Q[:, 2] = (Q[:, 2] + .10 * f / 30) % .45; fill_cloud(c, np.array(C0) + Q, r)
    return okeys((984, 42, 20, .60, (.06, -.05, .13), 30, .12), (1004, 18, 16, .74, (.03, -.03, .12), 30, .04), (1032, -14, 11, 1.00, (0, 0, .11), 30, -.03)), up, dict(KS, shutter=.2), (lambda f, p, t: (p - t).length - .03, 9)


def shot_X():
    G, _ = stage('dry', light_=dict(key=26, rim=58, org=12)); g = np.random.default_rng(9); sm_ = pbr('sand', 'damp_sand', .5, (.78, .72, .60), .6); n = 90; x = np.linspace(-.55, .55, n); X_, Y_ = np.meshgrid(x, x * .75); R = np.hypot(X_, Y_ / .85); nz = np.array([[noise.noise(V((a * 9, b * 9, 2))) * .02 + noise.noise(V((a * 30, b * 30, 5))) * .006 for a in x] for b in x * .75]); Hs = np.clip(.30 * np.exp(-(R / .27) ** 1.7) + nz * np.exp(-(R / .4) ** 2) - .012, -.01, None); o = grid_mesh('SAND', X_, Y_, sm_); o.location = C0
    sp, _ = ph('rusted_spade_01'); sp.scale = (.62,) * 3; N_ = 26000; i = g.integers(0, n * n, N_ * 4); i = i[Hs.ravel()[i] > .004][:N_]; P0 = np.stack([X_.ravel()[i], Y_.ravel()[i], g.random(len(i)) * Hs.ravel()[i] + .001], -1) + g.normal(0, .004, (len(i), 3)); c = cloud('sg', proto('SG', lambda b: bmesh.ops.create_icosphere(b, subdivisions=1, radius=1), mat('sandg', (.34, .25, .14), .9), False)); r = g.uniform(.0009, .0026, len(i)); t0 = 1040 + (P0[:, 0] + .55) * 10 + g.uniform(0, 5, len(i)); v = np.stack([g.uniform(2.0, 5.2, len(i)), g.normal(0, .5, len(i)), g.uniform(.1, 1.6, len(i))], -1)
    def up(f):
        k = np.clip((f - 1040 - (X_ + .55) * 10) / 6, 0, 1); set_heights(o, X_, Y_, Hs * (1 - k) - .012 * k); t = np.clip((f - t0) / 30, 0, None); Q = P0 + v * t[:, None]; Q[:, 2] = np.maximum(Q[:, 2] - 1.2 * t * t, .002); fill_cloud(c, Q + np.array(C0), r * (t > 0))
        q = sm(1041, 1056, f); sp.location = C0 + V((.02 + 1.6 * q * q, .02, .08 + .5 * q)); sp.rotation_euler = (.20 + 1.5 * q, .24 + 2.4 * q, .5)
    return okeys((1032, -20, 11, 1.72, (0, 0, .24), 30, -.06), (1044, -4, 10, 1.60, (.02, 0, .22), 30, .0), (1058, 14, 12, 1.50, (.04, 0, .16), 30, .05)), up, dict(KS, shutter=.4), (FL, 9)


def shot_Y():
    G, _ = stage('dry', light_=dict(key=24, rim=60, org=10)); sz = (.30, .26, .24); fr = fracture(np.array(sz), 26, pore_mat(), 5); g = np.random.default_rng(4); S_ = [(o, c, V((c[0] * 5 + g.normal(0, .3), c[1] * 5 + g.normal(0, .3) - .25, abs(c[2]) * 3 + g.uniform(.3, 1.3))), g.normal(0, 5, 3)) for o, c in fr]; gm = mat('grit', (.30, .305, .31), .9); br = ring_burst(C0 + V((0, 0, .02)), 5200, .13, (.3, 2.6), (.1, 2.4), (.0010, .0042), 3, pr=proto('GRIT', lambda q: bmesh.ops.create_icosphere(q, subdivisions=1, radius=1), gm, False)); T0 = 1069
    def up(f):
        z = .85 * max(0, 1 - ((f - 1058) / (T0 - 1058)) ** 2) if f < T0 else 0; t = max(0, (f - T0) / 30)
        for o, c, v, w in S_:
            q = (1 - math.exp(-2.2 * t)) / 2.2; p = V(c) + v * q; p.z -= 4.9 * t * t; r = .035; p.z = max(p.z, -sz[2] / 2 + r) if t else p.z; o.location = C0 + V((0, 0, sz[2] / 2 + z)) + p; k = q if p.z > -sz[2] / 2 + r + .001 else q * .8; o.rotation_euler = (w[0] * k, w[1] * k, w[2] * k)
        br.set(t)
    return okeys((1058, 18, 9, 1.26, (0, 0, .20), 30, .06), (1069, 8, 8, 1.12, (0, 0, .15), 30, .02), (1090, -14, 13, 1.12, (0, 0, .10), 30, -.05)), up, dict(KS, shutter=.3), (FL, 9)


def shot_Z():
    G, _ = stage('dry', light_=dict(key=22, rim=52, org=12)); e, _ = glb('shopscale'); e.scale = (1.0,) * 3; e.location = C0 + V((.08, 0, 0)); b = make_block((.17, .17, .17), 8, False, .0058, 'SB'); nd = []; pv = V((.1005, 0, .508)); br = ring_burst(C0 + V((-.04, 0, .14)), 420, .09, (.1, .7), (.1, .7), (.0014, .003), 5)
    for o in e.children:
        if o.name.startswith(('Plane003', 'Plane004')): nd.append((o, o.matrix_basis.copy()))
    light('dl', 'AREA', C0 + V((.25, -.9, .75)), 6, (1, .95, .88), .25, C0 + V((.18, 0, .5))); noglare('dl', 'key')
    def up(f):
        t = (f - 1101) / 30; z = .5 * max(0, 1 - ((f - 1090) / 11) ** 2) if f < 1101 else 0; q = 0 if t < 0 else 1 - math.exp(-t * 4.2) * math.cos(t * 13); a = math.radians(88) * q - math.radians(2); dz = -.006 * min(1, max(0, q)); b.location = C0 + V((.08 - .118, 0, .141 + .085 + z + dz)); b.rotation_euler = (.3 * z, -.3 * z, .12 + z)
        for o, m in nd: o.matrix_basis = Matrix.Translation(pv) @ Matrix.Rotation(a, 4, 'Y') @ Matrix.Translation(-pv) @ m
        br.set(t)
    return okeys((1090, -34, 9, 1.42, (.02, 0, .32), 30, -.07), (1106, -20, 9, 1.16, (.04, 0, .33), 30, -.01), (1130, -4, 7, 1.04, (.08, 0, .37), 30, .02), (1163, 26, 9, .92, (.08, 0, .40), 30, .06)), up, dict(KS, shutter=.25), (lambda f, p, t: (p - t).length - .06, 9)


# ---------------------------------------------------------------- 39–45 c: сделал и забыл, финал
def warm_house(k=1.6): dim(room=k, bral=1.2, brau=1.2)


def shot_ZA():
    """один раз сделал — и забыл: ночи пролетают над домом, крыша на месте"""
    from film import world_house, path
    G = world_house(False, True); M = G['mass']; M.set(M.h(99, None) + .002 * M.n2); warm_house(); w = bpy.context.scene.world.node_tree; mp = next(n for n in w.nodes if n.type == 'MAPPING'); s = Snow((-13, -15, 0), (13, 8, 15), 9000, (.012, .028), 2.2, 1.2, 3, .3); moon = bpy.data.objects['moon']; e0 = 3.0
    def up(f):
        q = (f - 1163) / 59 * 3; d = q % 1; a = math.pi * (d - .5) * 1.5; moon.rotation_euler = (math.radians(46), a, .5); moon.data.energy = e0 * max(0, math.cos(a)) ** .6; mp.inputs['Location'].default_value = ((f - 1163) * .035, 0, (f - 1163) * .004); s.set(f / 30); s.c.hide_render = not 1183 <= f < 1205; r = sm(1183, 1190, f) * (1 - sm(1198, 1205, f)); s.c.scale = (1, 1, 1) if r else (0, 0, 0)
    return path([(1163, (-12.2, -14.2, 13.8), (0, -.2, 5.2), 25, -.06), (1192, (.4, -18.8, 15.0), (0, 0, 5.0), 25, .0), (1222, (13.0, -13.2, 13.4), (0, .1, 5.2), 25, .06)]), up, dict(KW, shutter=.15), None


def shot_ZB():
    """финал: от поверхности крыши камера отлетает и опускается к светящемуся дому, идёт снег"""
    from film import world_house, path
    G = world_house(False, True); M = G['mass']; M.set(M.h(99, None) + .0035 * M.n2); warm_house(2.6); ra = next(n for n in bpy.data.materials['asph'].node_tree.nodes if n.type == 'MATH' and n.operation == 'MULTIPLY_ADD'); ra.inputs[1].default_value = .22; g1 = Snow((-9, -20, 0), (9, 6, 14), 15000, (.009, .022), 1.0, .35, 3, .35); sm1, tn = flame('smoke', 3.2, .16, .75, .20, .1, 1.9, .8, True); sm1.location = (1.65, 2.85, TOP + 1.6); sm1.rotation_euler = (0, .28, 0); w = light('heat', 'AREA', (0, -9.5, .8), 0, (1, .55, .22), 5, (0, -4.5, 3.5)); lt = light('rs', 'AREA', (-1.5, -2.5, 8.2), 40, (.8, .88, 1), 1.2, (0, -.8, 6.75))
    def up(f): t = f / 30; g1.set(t); tn.default_value = t * .55; k = sm(1284, 1312, f); w.data.energy = 260 * k; lt.data.energy = 16 * (1 - sm(1240, 1262, f))
    return path([(1222, (-.9, -2.9, 7.10), (.7, .6, 6.95), 27, -.10), (1238, (-.3, -4.6, 7.9), (.5, -.2, 6.7), 27, -.03), (1258, (1.2, -10.6, 10.6), (.3, 0, 5.4), 26, .02), (1282, (6.4, -14.8, 7.4), (.2, -.6, 4.1), 26, .03), (1308, (8.4, -17.0, 3.0), (.3, -1, 3.9), 26, .01), (1366, (-2.6, -19.2, 1.6), (.0, -1, 4.05), 26, -.01)]), up, dict(KW, shutter=.2), None


def shot_ZC():
    """концовка: образцы на столе и рулетка — бесплатный замер"""
    G, _ = stage('dry', light_=dict(key=22, rim=60, org=26)); st = mat('steel', (.6, .62, .65), .25, 1)
    a = link(bpy.data.objects.new('SA', None)); q = [box('sc', (-.12, -.11, 0), (.12, .11, .075), pbr('sconc', 'concrete_floor_02', .7, (.8, .84, .92), .6), .004), box('sm', (-.121, -.111, .185), (.121, .111, .197), pbr('sbit', 'bitumen', .6, (.85, .9, 1), .5), .002)]; pb = make_block((.24, .22, .11), 11, False, .0060, 'SAb'); pb.location = (0, 0, .130); [setattr(o, 'parent', a) for o in q + [pb]]
    b = make_block((.25, .23, .23), 12, True, .0066, 'SB'); c = make_block((.19, .18, .17), 13, True, .0046, 'SC'); it = [(a, -.315, 1375, 0, .20), (b, .0, 1381, .115, .10), (c, .285, 1387, .085, -.22)]; br = [ring_burst(C0 + V((x, 0, 0)), 520, .13, (.2, 1.3), (.15, 1.2), seed=i) for i, (_, x, _, _, _) in enumerate(it)]
    # рулетка: лента выезжает вправо вдоль образцов; до корпуса она невидима
    x0, y0, L_ = -.40, -.30, .80; tp, _ = ph('measuring_tape_01'); tp.scale = (1.5,) * 3; tp.location = C0 + V((x0, y0, 0)); tp.rotation_euler = (0, 0, math.pi / 2)
    def masked(n, col, ro):
        m = mat(n, col, ro); nt, bs = nodes(m); N, K = nt.nodes, nt.links; g = N.new('ShaderNodeNewGeometry'); sx = N.new('ShaderNodeSeparateXYZ'); K.new(g.outputs['Position'], sx.inputs[0]); gt = N.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; K.new(sx.outputs[0], gt.inputs[0]); gt.inputs[1].default_value = C0.x + x0 + .03; K.new(gt.outputs[0], bs.inputs['Alpha']); return m
    ye, bk = masked('tapey', (.86, .56, .02), .35), masked('tapeb', (.01, .01, .012), .5); T_ = link(bpy.data.objects.new('TAPE', None)); w = .015; ob = [box('tb', (-L_, -w, 0), (0, w, .0008), ye), multi('tt', [((-L_ + i * .01 - .0005, w - (.017 if i % 5 == 0 else .009), .0009), (-L_ + i * .01 + .0005, w, .0013)) for i in range(2, 80)], bk), box('hk', (-.001, -w * .9, -.012), (.002, w * .9, .002), st)]
    for i in range(1, 8): t = bpy.data.curves.new('num', 'FONT'); t.body = str(i * 10); t.size = .017; t.align_x = 'CENTER'; t.align_y = 'CENTER'; t.extrude = .0003; t.font = bpy.data.fonts.load(f'{ROOT}/fonts/Inter-Bold.otf', check_existing=True); t.materials.append(bk); o = link(bpy.data.objects.new('num', t)); o.location = (-L_ + i * .1, -.0065, .0012); ob.append(o)
    for o in ob: o.parent = T_
    gl, _ = ph('garden_gloves_01'); put(gl, C0 + V((.17, .44, 0)), 2.2, 1.0); lt = light('wb', 'AREA', C0 + V((.9, -1.2, .9)), 9, (1, .62, .30), .5, C0 + V((0, 0, .1))); s2 = Snow((-6, -.2, TOP + .2), (6, 4.4, TOP + 5), 3200, (.006, .014), .8, .4, 4)
    # «покажем образцы» — средний кусок поднимается и поворачивается вокруг себя, на «бесплатно» падает; на «звоните» всё подпрыгивает
    b2 = ring_burst(C0, 900, .15, (.3, 1.7), (.3, 1.7), seed=21); b3 = [ring_burst(C0 + V((x, 0, 0)), 420, .13, (.2, 1.1), (.2, 1.1), seed=31 + i) for i, (_, x, _, _, _) in enumerate(it)]
    def up(f):
        for i, (o, x, t0, z0, rz) in enumerate(it):
            z = .62 * max(0, 1 - ((f - t0 + 9) / 9) ** 2) if t0 - 9 <= f < t0 else (0 if f >= t0 else .9); hide(o, f < t0 - 9); br[i].set((f - t0) / 30); q = (f - 1544 - i) / 9; h = .20 * q * (1 - q) if 0 < q < 1 else 0; tx, ty, tz = z * .5 + h * 1.2, -z * .4 - h * (1.6 - 1.6 * i), rz + z; b3[i].set((f - 1553 - i) / 30)
            if i == 1 and 1437 < f < 1511: k = ease(1437, 1462, f); d = max(0, (f - 1503) / 8); h = (.165 * k + .010 * k * math.sin((f - 1437) * .13)) * (1 - d * d); tx += .16 * k * (1 - d) * math.sin((f - 1437) * .085); tz += 2 * math.pi * ease(1440, 1506, f)
            o.location = C0 + V((x, 0, z0 + z + h)); o.rotation_euler = (tx, ty, tz)
        b2.set((f - 1511) / 30)
        k = ease(1393, 1420, f); T_.location = C0 + V((x0 + .035 + .74 * k, y0, .018)); T_.rotation_euler = (math.radians(38), 0, 0); s2.set(f / 30)
    cam = okeys((1366, -30, 9, 1.95, (.0, -.05, .20), 30, -.06), (1392, -16, 13, 1.72, (.0, -.06, .15), 30, -.02), (1470, 4, 15, 1.50, (-.01, -.06, .13), 30, .0), (1561, 24, 13, 1.54, (-.01, -.06, .13), 30, .03)); q0 = cam(1561); m0 = cam(1562) - q0; q1 = okeys((1650, 37, 11, 1.40, (.0, -.06, .115), 30, -.01), (1651, 37, 11, 1.40, (.0, -.06, .115), 30, -.01))(1650); m1 = (q1 - q0) / 89 * .55
    def at(f):                                              # после 1561 — плавный наезд к образцам с той же скорости
        if f <= 1561: return cam(f)
        t = min(1, (f - 1561) / 89); return (2 * t ** 3 - 3 * t * t + 1) * q0 + (t ** 3 - 2 * t * t + t) * 89 * m0 + (-2 * t ** 3 + 3 * t * t) * q1 + (t ** 3 - t * t) * 89 * m1 + max(0, f - 1650) * m1
    return at, up, dict(KS, shutter=.25), (lambda f, p, t: (p - t).length - .1, 9)


FN = {k: globals()['shot_' + k] for k, _, _ in MORE}
