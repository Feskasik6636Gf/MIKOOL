"""Передняя часть дома: фасад, двор, скаты. Две половины разъезжаются в стороны — дом «разрезают». Плюс линия реза, насос, реквизит крупного плана."""
from dom import *
from lab import Mouse
YF = -.40                                                            # лицо фасада
YR = -.85                                                            # край крыши спереди
YG = -3.3                                                            # край двора спереди


def gh(X, Y): d = np.maximum(np.abs(X) - W2, 0) + np.maximum(YF - Y, 0); return -.36 + .16 * fbm(X, Y, .5, 2) + .10 * fbm(X, Y, 1.7, 7)


class Fasad:
    def __init__(s, d, yard=True):
        s.d = d; m = d.m; s.h = {}; s.snow = {}
        warm = mat('t_win2', (1, .72, .40), .1, emit=(1, .56, .22), es=1.7); fr = mat('t_fr', (.90, .92, .95), .4); door = pbr('t_door', 'plywood', .9, (.62, .20, .10), .25)
        for sd in (-1, 1):
            pre = set(bpy.data.objects); X = lambda a, b: tuple(sorted((sd * a, sd * b)))
            ops = [(1.05, 2.75, F2 + .80, F2 + 2.15)] + ([(1.05, 2.75, .80, 2.25)] if sd > 0 else [(.55, 1.55, 0., 2.15), (2.15, 3.05, .95, 2.15)])
            us = sorted({0, W2, *[o[0] for o in ops], *[o[1] for o in ops]}); zs = sorted({-.02, JT, *[o[2] for o in ops if o[2] > 0], *[o[3] for o in ops]}); bx = []
            for a, b in zip(us, us[1:]):
                for c, e in zip(zs, zs[1:]):
                    if any(o[0] < (a + b) / 2 < o[1] and o[2] < (c + e) / 2 < o[3] for o in ops): continue
                    x = X(a, b); bx.append(((x[0], YF, c), (x[1], -.012, e)))
            multi('fw', bx, m['plas']); x = X(0, W2 + .06); box('ff', (x[0], YF - .05, -1.35), (x[1], -.012, -.02), m['conc']); g = [(0, JT), (sd * W2, JT), (sd * (W2 - .22), ZB - .1), (0, ZR - .06)]; prism('fgab', g if sd > 0 else g[::-1], YF, -.012, old(pbr, 't_gabp', 'dark_planks', 1.5, (1.5, 1.15, .85), .5))
            for a, b, c, e in ops:
                x = X(a, b)
                if c == 0: box('dr', (x[0] + .06, YF + .10, 0), (x[1] - .06, YF + .16, e - .06), door, .01); multi('drf', [((x[0], YF + .06, 0), (x[0] + .07, YF + .2, e)), ((x[1] - .07, YF + .06, 0), (x[1], YF + .2, e)), ((x[0], YF + .06, e - .07), (x[1], YF + .2, e))], fr, .008); box('drg', (x[0] + .30, YF + .085, 1.25), (x[1] - .30, YF + .1, 1.85), warm); box('step', (x[0] - .25, YF - .95, -.30), (x[1] + .25, YF, -.03), m['conc'], .02); box('stsn', (x[0] - .23, YF - .92, -.04), (x[1] + .23, YF - .02, .03), m['snow'], .03); box('koz', (x[0] - .25, YF - .85, e + .22), (x[1] + .25, YF, e + .30), m['tin'], .01); box('kozs', (x[0] - .24, YF - .84, e + .30), (x[1] + .24, YF, e + .42), m['snow'], .05); continue
                q = box('gl2', (x[0], YF + .12, c), (x[1], YF + .14, e), warm); q.visible_shadow = False; multi('fr2', [((x[0], YF + .05, c), (x[0] + .07, YF + .15, e)), ((x[1] - .07, YF + .05, c), (x[1], YF + .15, e)), ((x[0], YF + .05, c), (x[1], YF + .15, c + .07)), ((x[0], YF + .05, e - .07), (x[1], YF + .15, e)), (((x[0] + x[1]) / 2 - .03, YF + .05, c), ((x[0] + x[1]) / 2 + .03, YF + .15, e))], fr, .008); box('sl2', (x[0] - .06, YF - .10, c - .05), (x[1] + .06, YF + .06, c), m['tin'], .006); box('sls2', (x[0] - .04, YF - .09, c), (x[1] + .04, YF + .04, c + .07), m['snow'], .03)
            # свес крыши
            q = lambda a, b, h0, h1: [(float(p[0]), float(p[2])) for p in (slope(sd, a, 0, h0), slope(sd, b, 0, h0), slope(sd, b, 0, h1), slope(sd, a, 0, h1))]
            prism('ply', q(0, LS, -.02, .03), YR, -.002, m['ply']); prism('fas', q(-.03, .0, -.22, .06), YR, -.002, m['tin']); prism('vet', q(-.02, LS, -.20, .085), YR - .03, YR, m['tin']); prism('raf', q(0, LS, -.20, -.02), YR + .02, YR + .09, m['wood']); ny = 19; rows = int(LS / .35); vv, hh = [], []
            for r in range(rows + 1): a, b = r * .35, min(LS, (r + 1) * .35); vv += [a, a + .012, b - .001]; hh += [.045, .078, .048]
            Yg, Vg = np.meshgrid(np.linspace(YR, 0, ny), np.minimum(vv, LS), indexing='ij'); o = grid_mesh('tile', *Yg.shape, m['tile']); setg(o, slope(sd, Vg, Yg, np.array(hh)[None] + .016 * np.sin(Yg * 2 * np.pi / .23))); prism('gut', [(sd * (XE + .02), ZE - .02), (sd * (XE + .15), ZE - .02), (sd * (XE + .15), ZE - .10), (sd * (XE + .11), ZE - .14), (sd * (XE + .02), ZE - .14)], YR, -.002, m['tin'])
            nv = 84; v = np.r_[-.04, np.linspace(-.04, LS + .02, nv)]; y = np.r_[YR - .06, np.linspace(YR - .05, 0, 12)]; YY, VV = np.meshgrid(y, v, indexing='ij'); o = grid_mesh('snow', *YY.shape, snowmat()); s.snow[sd] = (o, YY, VV, fbm(YY, VV, .75, 11 + sd, 4), fbm(YY, VV, 2.3, 21 + sd, 3)); x = X(0, .20); c = [(0, ZR - .10), (sd * .20, ZR - .10), (sd * .20, ZR - .04), (0, ZR + .12)]; prism('cap', c, YR, -.002, m['tile'])
            rs = prism('rsn', [(0, ZR - .2), (sd * .42, ZR - .20), (sd * .30, ZR + .14), (sd * .10, ZR + .33), (0, ZR + .33)], YR, .0, m['snow']); s.h.setdefault('rs', []).append(rs)
            # двор: снег, земля, дорожка
            if yard:
                n = 44; Xg, Yg = np.meshgrid(np.linspace(0, 6.6, n), np.linspace(YG, 0, n), indexing='ij'); H_ = gh(sd * Xg, Yg); path_ = np.exp(-((Xg - 1.05) / .55) ** 4) * (sd < 0); H_ = H_ - .10 * path_; gr = grid_mesh('gr', n, n, m['snow']); setg(gr, np.stack([sd * Xg, Yg, H_], -1)); k = n
                def wallz(P, name, mt, z0, z1): j = len(P); mesh(name, [(*p[:2], a) for p, a in zip(P, z0)] + [(*p[:2], b) for p, b in zip(P, z1)], [(i, i + 1, i + 1 + j, i + j) for i in range(j - 1)], mt)
                for P, zt in (([(sd * x, YG) for x in Xg[:, 0]], H_[:, 0]), ([(sd * 6.6, y) for y in Yg[-1]], H_[-1]), ([(0, y) for y in Yg[0]], H_[0])): lo = np.array([-1.72 + .12 * noise.noise(V((p[0] * .8, p[1] * .8, 6))) for p in P]); wallz(P, 'sf', m['snow'], zt - .16, zt + .005); wallz(P, 'so', m['soil'], lo, zt - .15)
                if sd > 0:                                                # снеговик
                    g_ = -.26; [setattr(bpy.data.objects.new('x', None), 'hide_render', True)]
                    def ball(z, r, x=4.9, y=-1.7): return cloudless(x, y, z, r, m['snow'])
                    ball(g_ + .42, .48); ball(g_ + 1.05, .34); ball(g_ + 1.53, .24); cyl('nos', (4.88, -1.93, g_ + 1.54), (4.80, -2.25, g_ + 1.50), .045, mat('t_car', (.95, .28, .02), .6), .004, 12); bl = mat('t_blk', (.01, .01, .012), .4)
                    [cloudless(4.9 + a, -1.7 + b, g_ + c, r, bl) for a, b, c, r in ((-.10, -.215, 1.61, .030), (.07, -.225, 1.61, .030), (-.02, -.33, 1.15, .030), (-.02, -.345, 1.0, .030))]; cyl('ved', (4.9, -1.7, g_ + 1.70), (4.93, -1.68, g_ + 2.02), .20, mat('t_ved', (.85, .22, .03), .4), .15, 20); cyl('ruk', (4.62, -1.7, g_ + 1.12), (4.16, -1.85, g_ + 1.55), .018, m['wood'], .010, 8); cyl('ruk2', (5.18, -1.7, g_ + 1.12), (5.62, -1.8, g_ + 1.5), .018, m['wood'], .010, 8)
            e = link(bpy.data.objects.new('HALF', None)); [setattr(o, 'parent', e) for o in set(bpy.data.objects) - pre if o.parent is None and o is not e]; s.h[sd] = e
        # сосульки на переднем свесе — в общем облаке не раздвинуть, поэтому свои
        g = np.random.default_rng(18); s.ic = {}
        for sd in (-1, 1):
            P, S = [], []; y = YR + .03
            while y < -.02: big = g.random() < .3; ln = g.uniform(.45, .9) if big else g.uniform(.12, .36); P.append((sd * (XE + g.uniform(.03, .13)), y, ZE - .10)); S.append((g.uniform(.026, .042) if big else g.uniform(.012, .024), 0, ln)); y += g.uniform(.05, .13)
            S = np.array(S); S[:, 1] = S[:, 0]; c = cloud('ic2', bpy.data.objects['ICIC']); c.parent = s.h[sd]; s.ic[sd] = (c, np.array(P), S, np.c_[np.zeros((len(P), 2)), g.uniform(0, 6, len(P))], g.uniform(0, .3, len(P)))
        # линия реза: раскалённая, бежит от конька вниз
        s.cut = grid_mesh('cutl', 2, 40, flat('a_cut', (1, .22, .02), 1., 9., 'a')); s.cut.visible_shadow = False; s.cl = light('cutp', 'POINT', (0, -1.2, 5), 0, (1, .45, .12), .15)
        s.open(0); s.line(0)

    def roof(s, cover, melt, dam, ice):
        k = cover * max(0, 1 - melt * 5)
        for r in s.h['rs']: r.hide_render = k < .05; r.scale = (1, 1, max(k, .01)); r.location.z = (1 - k) * (ZR - .1)
        for sd, (o, Y, Vv, n1, n2) in s.snow.items():
            keep = sm(.95, .55, Vv); th = melt * 1.55 - .25 + .35 * (Vv / LS - .5); k = 1 - (1 - keep) * sm(-.10, .12, th - n1) if melt > 0 else np.ones_like(Vv); edge = np.clip((Vv + .05) / .10, 0, 1) ** .5 * np.clip((Y - YR + .05) / .12, 0, 1) ** .5; h = (.27 + .07 * (n2 - .5)) * cover * k * edge * (1 - .35 * keep * dam); h = np.where(h < .012, -.05, h); h[:, 0] = -.06; h[0] = -.02; setg(o, slope(sd, Vv, Y, .085 + h)); attr(o, 'ice', keep * dam)
            c, P, S, R, q = s.ic[sd]; g = np.clip(ice * 1.35 - q, 0, 1) ** .8; fill_cloud(c, P, S * np.c_[g ** .5, g ** .5, g], R)

    def open(s, k):
        """0 — дом целый, 1 — половины уехали"""
        for sd in (-1, 1): e = s.h[sd]; e.location = (sd * 11.5 * k ** 1.15, -1.2 * math.sin(min(1, k * 1.5) * math.pi / 2) , 0); e.rotation_euler = (0, 0, sd * .30 * k); hide(e, k >= 1)

    def line(s, k, a=1.):
        """k 0..1 — докуда дошёл рез, a — яркость"""
        s.cut.hide_render = k <= 0 or a <= 0; z = ZR + .55 - k * (ZR + 1.9); s.cl.data.energy = 260 * a if 0 < k < 1 else 0; s.cl.location = (0, YR - .5, z)
        if s.cut.hide_render: return
        Z = np.linspace(ZR + .45, z, 40); w = (.018 + .05 * np.exp(-(Z - z) / .35)); yy = np.where(Z > JT, YR - .10, np.where(Z > -.2, YF - .06, YG - .03)); P = np.stack([np.stack([-w, yy, Z], -1), np.stack([w, yy, Z], -1)], 0); setg(s.cut, P); attr(s.cut, 'a', a * np.ones((2, 40)))


def cloudless(x, y, z, r, m):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=r); [setattr(f, 'smooth', True) for f in bm.faces]; me = bpy.data.meshes.new('ball'); bm.to_mesh(me); bm.free(); me.materials.append(m); o = link(bpy.data.objects.new('ball', me)); o.location = (x, y, z); return o


class Dvor:
    """насос во дворе и рукав на чердак"""
    def __init__(s):
        pre = set(bpy.data.objects); g = float(gh(np.array([5.35]), np.array([1.35]))[0]); s.p, _ = old(gear.pump, (5.25, 1.55, g), math.radians(90)); s.o = [o for o in set(bpy.data.objects) - pre]; s.hs = Hose('hose2', .05); s.g = g; s.o.append(s.hs.o)
        s.K = [V((4.75, 2.55, g + .62)), V((4.62, 2.95, g + .45)), V((4.45, 3.25, g + .10)), V((4.25, 3.45, g + .10)), V((4.02, 3.55, .6)), V((3.96, 3.58, 2.2)), V((3.96, 3.6, 4.2)), V((3.97, 3.6, 5.2)), V((3.75, 3.6, 5.86)), V((3.3, 3.6, 5.95)), V((2.7, 3.7, 5.90)), V((2.2, 4.0, 5.88))]; s.show(False)
    def show(s, on): [setattr(o, 'hide_render', not on) for o in s.o]
    def set(s, t): s.hs.set(s.K, t)


class Opyt:
    """крупный план слоя: ящик, вода, мышь"""
    def __init__(s):
        s.zt = C2 + .022 + .335 + .006; s.cr, z = own(ph, 'wooden_crate_01'); s.k = .74 / max(z); s.m = old(Mouse, .15); s.dr = cloud('kap', bpy.data.objects['DRIP']); g = np.random.default_rng(12); s.q = g.random((170, 5)); s.show(0, 0, 0)
    def show(s, a, b, c): hide(s.cr, not a); s.dr.hide_render = not b; hide(s.m.e, not c)
    def set(s, t):
        a, b, c = 26.75 <= t < 31.4, 27.75 <= t < 29.6, 28.9 <= t < 30.75; s.show(a, b, c)
        if a: k = np.clip((t - 26.80) / .30, 0, 1); z = 1.5 * (1 - k * k); j = max(0, t - 27.10); z += .05 * math.exp(-j * 9) * abs(math.sin(j * 17)); put(s.cr, (-.95, .80, s.zt + z), .35, s.k)
        if b:
            q = s.q; u = t - 27.78 - q[:, 0] * .95; x = -.35 + 1.75 * q[:, 1]; y = .12 + .95 * q[:, 2]; fall = np.clip(u / .30, 0, 1); z = s.zt + 1.3 * (1 - fall ** 2); L_ = np.clip((u - .30) / (.35 + .5 * q[:, 3]), 0, 1); y2 = y - (y + .10) * L_ ** 1.6; z = np.where(L_ >= 1, s.zt - 3 * np.clip(u - .65 - .5 * q[:, 3], 0, 1) ** 1.5 * 1.4, z); r = .011 + .010 * q[:, 4]; S = np.stack([r * np.where(fall < 1, .7, 1.25), r * np.where(fall < 1, .7, 1.25), r * np.where(fall < 1, 2.0, .75)], -1) * (u > 0)[:, None] * (z > s.zt - 1.2)[:, None]; fill_cloud(s.dr, np.stack([x, y2, z + r * .5], -1), S)
        if c:
            run = 1 - sm(29.30, 29.45, t) + sm(29.95, 30.08, t); x = 2.45 - 1.95 * float(1 - (1 - np.clip((t - 28.9) / .50, 0, 1)) ** 2) + 2.6 * float(sm(30.0, 30.75, t)) ** 1.2; turn = float(sm(29.80, 30.05, t)); sn = float(sm(29.35, 29.45, t) * (1 - sm(29.72, 29.82, t))); q = math.sin(t * 40) * .10 * sn
            s.m.pose(V((x, .30, s.zt)), math.pi * turn, .22 * math.sin(t * 8) * sn, .16 * sn + q, .7 * math.sin(t * 9), float(min(1, run)), t * 44)


class Final:
    """концовка: приедем (насос и мастер), замерим (рулетка по дому), покажем образцы (блок в кадре)"""
    def __init__(s, dv):
        s.v = dv; s.home = (tuple(dv.p.location), tuple(dv.p.rotation_euler)); s.po = [o for o in dv.o if o is not dv.hs.o]
        s.w = old(gear.Worker, 'worker2', ('732b83eb', '9c16314a', '1300a5ad', '191ddf78', '721cbc17', '992f8f94', '7453048f', 'b2fda865', 'd9b1c859'))
        from lab import make_block
        s.b = make_block((.40, .26, .20), 2, True, .0066, 'BLK'); s.b.scale = (4.2,) * 3; s.bo = [o for o in bpy.data.objects if o.parent is s.b]; [setattr(o, 'visible_shadow', False) for o in s.bo]
        s.bl = light('blk', 'AREA', (0, 0, 0), 0, (1, .86, .66), 1.2, (0, 0, 1)); s.bl.visible_camera = False
        s.dm = link(bpy.data.objects.new('DIM', bpy.data.meshes.new('DIM'))); s.dm.visible_shadow = False; s.dm.data.materials.append(flat('a_dim', (1, .20, .02), 1., 3., 'a')); s.show(0, 0, 0, 0)
    def show(s, a, b, c, d): [setattr(o, 'hide_render', not a) for o in s.po] if a else None; hide(s.w.e, not b); s.dm.hide_render = not c; hide(s.b, not d); s.bl.data.energy = 160 if d else 0
    def drop(s, t, t0, h=4.):
        """падает сверху и подпрыгивает"""
        k = (t - t0) / .30; return h * (1 - k * k) if k < 1 else .16 * math.exp(-(t - t0 - .3) * 8) * abs(math.sin((t - t0 - .3) * 15))
    def set(s, t, cam):
        a, b, c, d = 36.70 <= t, 36.92 <= t, 37.40 <= t, 38.00 <= t; s.show(a, b, c, d); g = lambda x, y: float(gh(np.array([x]), np.array([y]))[0])
        if t < 30: s.v.p.location, s.v.p.rotation_euler = s.home
        if a: s.v.p.location = (2.45, -1.95, g(2.45, -1.95) + s.drop(t, 36.70)); s.v.p.rotation_euler = (0, 0, math.radians(172))
        if b: s.w.pose((.35, -2.15, g(.35, -2.15) + .02 + s.drop(t, 36.92, 3.)), math.radians(165), .12 * math.sin(t * 2.2), .03)
        if c:
            k = float(sm(37.40, 37.85, t)); k2 = float(sm(37.55, 37.95, t)); al = 1; y = YR - .25; V_, F = [], []
            def bar(x0, z0, x1, z1): j = len(V_); V_.extend([(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)]); F.append((j, j + 1, j + 2, j + 3))
            w = .035; L_ = W2 * 2 * k; zz = JT + .02; bar(-W2, zz - w, -W2 + L_, zz + w); bar(-W2 - w, zz - .22, -W2 + w, zz + .22); bar(-W2 + L_ - w, zz - .22, -W2 + L_ + w, zz + .22); [bar(-W2 + i * .38 - .014, zz, -W2 + i * .38 + .014, zz + .13) for i in range(1, int(L_ / .38) + 1)]
            if k2 > 0: x = -XE - .30; h = ZR * k2; bar(x - w, 0, x + w, h); bar(x - .22, -w, x + .22, w); bar(x - .22, h - w, x + .22, h + w); [bar(x, i * .40 - .014, x + .13, i * .40 + .014) for i in range(1, int(h / .40) + 1)]
            me = bpy.data.meshes.new('DIM'); me.from_pydata(V_, [], F); me.materials.append(s.dm.data.materials[0]); od = s.dm.data; s.dm.data = me; bpy.data.meshes.remove(od); attr(s.dm, 'a', np.ones(len(V_)))
        if d:
            M = cam.matrix_basis if cam.parent is None else cam.matrix_world; k = 1 - (1 - min(1, (t - 38.0) / .42)) ** 3; j = max(0, t - 38.42); y = -1.02 - 3.4 * (1 - k) + .05 * math.sin(j * 2.1) + .10 * math.exp(-j * 6) * math.sin(j * 16); p = M @ V((-.72, y, -7.2)); s.b.location = p; s.b.rotation_mode = 'XYZ'; s.b.rotation_euler = (.28 + .10 * math.sin(t * 1.3), .10, cam.rotation_euler.z + .55 - .55 * (t - 38.0) - 1.6 * (1 - k)); s.bl.location = M @ V((-2.6, 1.4, -5.4)); s.bl.rotation_euler = (p - s.bl.location).to_track_quat('-Z', 'Y').to_euler()
