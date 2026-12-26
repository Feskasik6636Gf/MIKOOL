"""«Два дома. Одна ночь»: ночной посёлок в мороз, два одинаковых дома, свет гаснет волной, вид через тепловизор."""
from dom import *
from fasad import Fasad
HX = 5.35                                                            # дома стоят в x = −HX (холодный, старая вата) и +HX (полистиролбетон)
YR0 = -12.5                                                          # ось улицы


class DomN(Dom):
    """дом без диорамы: двор общий, посёлок"""
    def outside(s): pass
    def show_crew(s, on): [hide(o, not on) for o in (s.wk.e, s.nz.e, s.hs.o, s.bd, s.st, *([s.gr, s.ku] if hasattr(s, 'gr') else []))]   # свет рабочего — в noch.py
    def gustota(s):
        """густая масса с шариками: серая колбаса, облепленная гранулами, и горка под ней — чтобы не было похоже на воду"""
        c = pbr('t_cem', 'concrete_wall_008', .5, (.62, .60, .57), .9, .6, .4); bpy.data.objects.remove(s.st, do_unlink=True); s.st = grid_mesh('strm', 40, 22, c); s.ku = grid_mesh('kucha', 30, 14, c); s.gr = cloud('GRAN'); q = np.random.default_rng(8); s.gq = q.random((900, 5)); s.kq = q.random((420, 5))
    def stream(s, tip, d, land, t):
        p0, p2 = np.array(tip), np.array(land); p1 = p0 + np.array(d) * .26; tn = np.array(V(p2 - p0).normalized()); e1 = np.cross(tn, (0, 0, 1.)); e1 /= np.linalg.norm(e1) + 1e-9; e2 = np.cross(tn, e1); C = lambda u: (1 - u) ** 2 * p0 + 2 * u * (1 - u) * p1 + u * u * p2
        rad = lambda u, a: .050 + .012 * sm(0, .15, u) + .050 * sm(.70, 1, u) + .009 * np.sin(a * 3 + u * 9 - t * 9) * np.sin(u * 23 - t * 17) + .007 * np.sin(a * 5 - u * 31 + t * 23)
        U, A_ = np.meshgrid(np.linspace(0, 1, 40), np.linspace(0, 2 * np.pi, 22), indexing='ij'); u = U[..., None]; r = rad(U, A_)[..., None]; setg(s.st, C(u) + r * (np.cos(A_)[..., None] * e1 + np.sin(A_)[..., None] * e2))
        g = s.gq; u = (g[:, 0] + t * 1.15) % 1; a = g[:, 1] * 2 * np.pi + u * 1.2; u_ = u[:, None]; r = rad(u, a)[:, None] * (.93 + .10 * g[:, 2:3]); P = C(u_) + r * (np.cos(a)[:, None] * e1 + np.sin(a)[:, None] * e2); S1 = .0075 + .0085 * g[:, 3]
        H, Rk = .17, .36; hz = lambda q, a: H * np.clip(1 - q ** 2, 0, 1) ** 1.3 * (1 + .10 * np.sin(a * 4 + t * 5) * q); rr = lambda a: Rk * (1 + .10 * np.sin(a * 3 + 1) + .05 * np.sin(a * 7 + t * 4)); Q, B = np.meshgrid(np.linspace(0, 1, 14), np.linspace(0, 2 * np.pi, 30)); z0 = p2[2] + .035; setg(s.ku, np.stack([p2[0] + np.cos(B) * Q * rr(B), p2[1] + np.sin(B) * Q * rr(B), z0 - .03 + hz(Q, B)], -1))
        k = s.kq; q = ((k[:, 0] + t * .55) % 1) ** .6; b = k[:, 1] * 2 * np.pi; K_ = np.stack([p2[0] + np.cos(b) * q * rr(b), p2[1] + np.sin(b) * q * rr(b), z0 - .03 + hz(q, b)], -1); S2 = (.008 + .009 * k[:, 3]) * np.clip((1 - q) * 6, 0, 1); fill_cloud(s.gr, np.concatenate([P, K_]), np.concatenate([S1, S2])); return tip, land


def wave_window(name, es):
    """стекло: пока волна отключения не дошла — светится, потом тёмное, отражает небо"""
    m = bpy.data.materials[name]; nt = m.node_tree; N, K = nt.nodes, nt.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); M = maths(N, K); g = N.new('ShaderNodeNewGeometry'); d = N.new('ShaderNodeVectorMath'); d.operation = 'DISTANCE'; K.new(g.outputs['Position'], d.inputs[0]); d.inputs[1].default_value = WC; v = N.new('ShaderNodeValue'); v.name = 'R'; v.outputs[0].default_value = -1
    c = N.new('ShaderNodeAttribute'); c.attribute_type = 'INSTANCER'; c.attribute_name = 'svecha'; o = N.new('ShaderNodeAttribute'); o.attribute_type = 'OBJECT'; o.attribute_name = 'spal'
    K.new(M('ADD', M('MULTIPLY', M('GREATER_THAN', d.outputs['Value'], v.outputs[0]), es), M('MULTIPLY', c.outputs['Fac'], o.outputs['Fac'])), b.inputs['Emission Strength']); b.inputs['Base Color'].default_value = (.012, .018, .03, 1); b.inputs['Roughness'].default_value = .06; return v


WC = (0., 60., 0.)                                                   # откуда идёт волна темноты: из глубины посёлка


class Selo:
    def __init__(s, inside=True):
        col, FS, A, B = [bpy.data.collections.new(n) for n in ('HOUSE', 'HF', 'HA', 'HB')]; pre = set(bpy.data.objects); s.d = d = DomN(inside); d.gustota(); p2 = set(bpy.data.objects); s.f = Fasad(d, False); fs = set(bpy.data.objects) - p2; cr = {d.nz.e, *d.nz.e.children_recursive, d.wk.e, *d.wk.e.children_recursive, d.hs.o, d.bd, d.st, d.gr, d.ku, d.psb}; d.setroof(1, 0, 0, 0); s.f.roof(1, 0, 0, 0); s.f.open(0); d.fill(1); d.heat(0, 0); d.show_crew(False)
        lights = [o for o in bpy.data.objects if o.type == 'LIGHT']; [bpy.data.objects.remove(o, do_unlink=True) for o in lights]; wool = {w for w, _ in d.wool}
        for o in set(bpy.data.objects) - pre:
            if o.name.startswith(('ICIC', 'DRIP', 'FLAKE')) or not o.users_scene: continue
            [c.objects.unlink(o) for c in list(o.users_collection)]; (A if o in wool else B if o in cr else FS if o in fs else col).objects.link(o)
        s.col, s.FS, s.A, s.B = col, FS, A, B; s.krovati(); s.R = [wave_window('t_win', 5.5), wave_window('t_win2', 5.5)]; s.inst = []
        def inst(c, x, y, rz=0., k=1., **kw):
            e = link(bpy.data.objects.new('I_' + c.name, None)); e.instance_type = 'COLLECTION'; e.instance_collection = c; e.location = (x, y, 0); e.rotation_euler = (0, 0, rz); e.scale = (k,) * 3; [e.__setitem__(a, float(b)) for a, b in dict(dict(isb=0., svecha=0., other=0.), **kw).items()]; s.inst.append(e); return e
        s.a = [inst(c, -HX, 0) for c in (col, A, FS)]; s.b = [inst(c, HX, 0, isb=1) for c in (col, B, FS)]; s.zf = [s.a[2], s.b[2]]; [setattr(inst(c, x - 2.0 - .35, 1.50, isb=i), 'location', (x - 2.35, 1.50, F2)) for c, x, i in ((s.KH, -HX, 0), (s.KT, HX, 1))]; s.put = inst; g = np.random.default_rng(6)
        for x, y, r, k in ((-21.5, 1.5, .05, .96), (22, 1, -.06, 1.02), (-39, 3, .1, 1.0), (41, 2, -.1, .97), (-14, 27, .1, .95), (4, 30, -.05, 1.05), (23, 27, .15, .98), (-36, 31, -.1, 1.0), (46, 32, .1, 1.0), (-26, 56, .1, 1.), (-4, 58, -.1, 1.), (17, 60, .05, 1.), (39, 62, -.1, 1.), (-48, 62, .1, 1.)): [inst(c, x, y, r, k, other=1) for c in (col, FS)]
        s.zemlya(); s.ulica(); s.dvor(); s.gory(); s.svet(); s.temps()

    def krovati(s):
        """кровати с детьми из детской — в спальни обоих домов"""
        from detskaya import Komnata
        k = Komnata(); s.k = k; s.KT, s.KH = bpy.data.collections.new('KT'), bpy.data.collections.new('KH'); T_ = {k.od['teplo'], *k.W, *[c for o in k.W for c in o.children_recursive]}; H_ = {k.od['holod'], *k.H, *[c for o in k.H for c in o.children_recursive]}
        for o in list(k.o): [c.objects.unlink(o) for c in list(o.users_collection) if not c.name.startswith('PROTO')]
        for c, q in ((s.KT, T_), (s.KH, H_)): [c.objects.link(o) for o in [*k.kr, *q]]; [setattr(o, 'hide_render', False) for o in q]
        for o in [q for q in s.col.objects if q.name.startswith('modern_ceiling_lamp_01') and q.type == 'EMPTY' and q.location.z > F2 + .5 and q.location.x < 0]: [bpy.data.objects.remove(q, do_unlink=True) for q in [*o.children_recursive, o]]   # люстра над кроватью: света нет, горит свеча
        for o in list(s.col.objects):
            if o.name.split('.')[0] in ('b1', 'b2', 'b3', 'b4', 'pil'): bpy.data.objects.remove(o, do_unlink=True)
        for o in s.FS.objects:
            if o.name.startswith('gl2'): c = sum((V(q) for q in o.bound_box), V()) / 8; o['spal'] = 1.0 if c.z > F2 and c.x < 0 else .35 if c.x > 0 and c.z < F2 else 0.0

    # ---------------------------------------------------------------- земля, улица, горы
    @staticmethod
    def hz(X, Y):
        r = np.abs(Y - YR0); road = sm(3.4, 2.5, r); berm = np.exp(-((r - 3.7) / .55) ** 2); near = np.zeros_like(X)
        for hx in (-HX, HX): d = np.hypot(np.maximum(np.abs(X - hx) - W2, 0), np.maximum(np.abs(Y - 3.8) - 4.2, 0)); near = np.maximum(near, np.exp(-d / 1.1))
        path = sum(np.exp(-((X - hx + 1.05) / .55) ** 4) * sm(.2, -.4, Y) * sm(-9.6, -8.8, Y) for hx in (-HX, HX)); n = .22 * fbm(X, Y, .35, 2) + .12 * fbm(X, Y, 1.5, 7); return -.42 + n * (1 - road * .8) * (1 - path * .6) - .10 * road + .42 * berm * (.6 + .6 * fbm(X, Y, .9, 4)) * (1 - path) - .14 * path + .10 * near, road

    def zemlya(s):
        m = s.d.m; x = np.r_[np.linspace(-340, -95, 26)[:-1], np.linspace(-95, -22, 40)[:-1], np.linspace(-22, 22, 190), np.linspace(22, 95, 40)[1:], np.linspace(95, 340, 26)[1:]]; y = np.r_[np.linspace(-46, -19, 22)[:-1], np.linspace(-19, 1, 96), np.linspace(1, 110, 60)[1:], np.linspace(110, 215, 24)[1:]]; X, Y = np.meshgrid(x, y, indexing='ij'); Z, road = s.hz(X, Y); Z = Z + sm(70, 200, Y) * (9 + 22 * fbm(X, Y, .018, 31, 4)); g = pbr('t_snowg', 'snow_02', 3.2, (1.05, 1.16, 1.34), .55, .8, .15); nt = g.node_tree; N, K = nt.nodes, nt.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); at = N.new('ShaderNodeAttribute'); at.attribute_name = 'road'; mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; c = b.inputs['Base Color']; K.new(at.outputs['Fac'], mx.inputs[0]); K.new(c.links[0].from_socket, mx.inputs[6]); mx.inputs[7].default_value = (.33, .38, .46, 1); K.new(mx.outputs[2], c)
        # колеи
        tr = sum(np.exp(-((np.abs(Y - YR0 - q) - .78) / .16) ** 2) for q in (-1.25, 1.25)); o = grid_mesh('zem', *X.shape, g); setg(o, np.stack([X, Y, Z - .05 * tr * road], -1)); attr(o, 'road', road * (.35 + .65 * np.clip(tr, 0, 1))); s.zem = o
        # ёлки
        f, sz = own(ph, 'fir_sapling', lambda n: n == FIR); k = 4.6 / sz[2]; snowy(f, .85, .10); q = np.random.default_rng(3); P = [(0, 11.5), (.8, 15.5), (-12.6, 6.5), (13.0, 7.5), (-15, 13), (16, 15), (-30, 9), (32, 8), (-52, 6), (53, 7), (-5, 21), (14, 21), (-24, 23), (36, 24), (-12, 42), (7, 44), (27, 46), (-32, 45)]; first = 1
        for x, y in P:
            for j in range(2): a = (x, y, float(s.hz(np.array([x * 1.]), np.array([y * 1.]))[0][0]) - .1); (put if first else dup)(f, a, q.uniform(0, 6), k * q.uniform(.75, 1.35) * (.8 if j else 1)); first = 0
        for _ in range(110): x, y = q.uniform(-125, 125), q.uniform(56, 118); z = float(s.hz(np.array([x]), np.array([y]))[0][0] + sm(70, 200, y) * (9 + 22 * fbm(np.array([x]), np.array([y]), .018, 31, 4)[0])); dup(f, (x, y, z - .15), q.uniform(0, 6), k * q.uniform(1.2, 2.3))      # лес у подножия

    def ulica(s):
        """столбы с проводами и фонари вдоль улицы"""
        e, _ = own(glb, 'pole'); bpy.context.view_layer.update(); H = 7.6; X_ = [-57, -42, -27, -12.4, 12.4, 27, 42, 57]; yp = YR0 + 4.6; w = mat('t_wire', (.01, .01, .012), .5); st = mat('t_lampm', (.10, .11, .13), .4, .7); gl = mat('t_lamp', (1, .8, .5), .3, emit=(1, .68, .34), es=9); wave_window('t_lamp', 14.); s.R.append(gl.node_tree.nodes['R']); s.L = []
        for i, x in enumerate(X_):
            (put if i == 0 else dup)(e, (x, yp, -.35), 0, H / s.polez(e))
            if i % 2 == 1 or True:
                cyl('arm', (x, yp, 6.0), (x, yp - 1.75, 6.55), .035, st); box('lh', (x - .14, yp - 2.25, 6.50), (x + .14, yp - 1.65, 6.60), st, .02); q = box('lg', (x - .11, yp - 2.2, 6.47), (x + .11, yp - 1.7, 6.50), gl); q.visible_shadow = False; l = light('ful', 'SPOT', (x, yp - 1.95, 6.42), 900, (1, .70, .38), .12); l.data.spot_size = math.radians(128); l.data.spot_blend = .8; s.L.append((l, 900.))
        for dx, z in ((-.75, 7.0), (0, 7.05), (.75, 7.0)):
            for a, b in zip(X_, X_[1:]):
                t = np.linspace(0, 1, 15); P = [(a + (b - a) * u, yp + dx * .5, z - .75 * 4 * u * (1 - u)) for u in t]; c = bpy.data.curves.new('wire', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = .014; c.bevel_resolution = 1; sp = c.splines.new('POLY'); sp.points.add(len(P) - 1); [setattr(sp.points[i], 'co', (*p, 1)) for i, p in enumerate(P)]; c.materials.append(w); link(bpy.data.objects.new('wire', c))
        # провод к каждому дому
        for hx in (-HX, HX): sg = 1 if hx > 0 else -1; px = 12.4 * sg; hx = hx + sg * (W2 + .05); P = [(hx + (px - hx) * u, .1 + (yp - .1) * u - .5 * (1 - u), 5.55 + 1.45 * u - 2.2 * u * (1 - u)) for u in np.linspace(0, 1, 16)]; c = bpy.data.curves.new('wire', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = .012; sp = c.splines.new('POLY'); sp.points.add(15); [setattr(sp.points[i], 'co', (*p, 1)) for i, p in enumerate(P)]; c.materials.append(w); link(bpy.data.objects.new('wire', c))
    def dvor(s):
        """забор с калитками, снеговик, машина под снегом"""
        zg = lambda x, y: float(s.hz(np.array([float(x)]), np.array([float(y)]))[0][0]); wd = pbr('t_fen', 'rough_wood', 1.0, (.95, .80, .66), .3); sn = s.d.m['snow']; y = -6.4; B_, C_, R_ = [], [], []; x = -21.
        while x < 21:
            if all(abs(x - hx + 1.05) > .75 for hx in (-HX, HX)) and abs(x) > .0:
                z = zg(x, y); h = .98 + .05 * math.sin(x * 3.1); B_.append(((x - .045, y - .012, z - .1), (x + .045, y + .012, z + h))); C_.append(((x - .055, y - .03, z + h - .01), (x + .055, y + .03, z + h + .05 + .02 * math.sin(x * 7))))
            x += .155
        for a, b in ((-21, -HX - 1.85), (-HX - .25, HX - 1.85), (HX - .25, 21)):
            q = a
            while q < b: e = min(b, q + 2.2); z = zg((q + e) / 2, y); R_ += [((q, y + .012, z + k), (e, y + .05, z + k + .07)) for k in (.28, .72)]; B_.append(((q - .05, y + .01, z - .2), (q + .05, y + .11, z + 1.08))); C_.append(((q - .07, y - .01, z + 1.08), (q + .07, y + .13, z + 1.17))); q = e
        multi('zab', B_ + R_, wd, .004); multi('zabs', C_, sn, .018)
        from fasad import cloudless
        x, y = .55, -4.4; z = zg(x, y); bl = mat('t_blk', (.01, .01, .012), .4); [cloudless(x, y, z + h, r, sn) for h, r in ((.40, .50), (1.05, .35), (1.55, .25))]; cyl('nos', (x - .02, y - .24, z + 1.56), (x - .10, y - .56, z + 1.52), .045, mat('t_car', (.95, .28, .02), .6), .004, 12); [cloudless(x + a, y + b, z + c, r, bl) for a, b, c, r in ((-.10, -.215, 1.63, .030), (.07, -.225, 1.63, .030), (-.02, -.335, 1.15, .030), (-.02, -.350, 1.0, .030))]; cyl('ved', (x, y, z + 1.72), (x + .03, y + .02, z + 2.04), .20, mat('t_ved', (.75, .10, .03), .4), .15, 20); [cyl('ruk', (x + a, y, z + 1.12), (x + b, y - .15, z + 1.52), .018, wd, .010, 8) for a, b in ((-.28, -.74), (.28, .72))]
        e, sz = old(ph, 'covered_car'); snowy(e, .95, -.05); k = 4.3 / max(sz[0], sz[1]); put(e, (-1.3, -9.75, zg(-1.3, -10.6) - .02), (0 if sz[0] > sz[1] else math.pi / 2) + .04, k)
    @staticmethod
    def polez(e):
        if 'h0' not in e: P = [(o.matrix_world @ V(c)).z for o in e.children_recursive if o.type == 'MESH' for c in o.bound_box]; e['h0'] = (max(P) - min(P)) / max(e.scale[2], 1e-9)
        return e['h0']

    def gory(s):
        n, k = 240, 60; X, Y = np.meshgrid(np.linspace(-330, 330, n), np.linspace(130, 330, k), indexing='ij'); rg = lambda f, sd, o: 1 - np.abs(2 * fbm(X, Y, f, sd, o) - 1); H = (rg(.0085, 5, 6) ** 2.2 * 62 + 15 * rg(.035, 8, 5) + 5 * fbm(X, Y, .11, 3, 4)) * sm(120, 230, Y) * (.85 + .25 * np.cos(X / 95. + .6)); o = grid_mesh('gora', n, k, mat('t_gora', (.045, .070, .135), .95)); setg(o, np.stack([X, Y, H - 6], -1))

    def svet(s):
        l = light('luna', 'SUN', (0, 0, 40), 1.9, (.48, .66, 1.0), .02); l.rotation_euler = (math.radians(52), 0, math.radians(-38)); s.luna = l; l = light('luna2', 'SUN', (0, 0, 40), .22, (.45, .62, 1.0), .3); l.rotation_euler = (math.radians(58), 0, math.radians(28)); w = bpy.context.scene.world; N, K = w.node_tree.nodes, w.node_tree.links; bg = [n for n in N if n.type == 'BACKGROUND']; bg[0].inputs[0].default_value = (.20, .34, .72, 1); bg[0].inputs[1].default_value = .15
        r = next(n for n in N if n.type == 'VALTORGB').color_ramp.elements
        for e, c, p in zip(r, ((.012, .026, .075), (.012, .026, .075), (.030, .070, .19), (.003, .007, .026)), (0, .38, .55, 1)): e.position = p; e.color = (*c, 1)
        # звёзды
        tc = N.new('ShaderNodeNewGeometry'); v = N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 190; K.new(tc.outputs['Incoming'], v.inputs['Vector']); M = maths(N, K); q = M('MULTIPLY', M('LESS_THAN', v.outputs['Distance'], .055), M('MULTIPLY', M('POWER', v.outputs['Color'], 3.0), 1.6)); a = N.new('ShaderNodeMix'); a.data_type = 'RGBA'; a.blend_type = 'ADD'; a.inputs[0].default_value = 1; src = bg[1].inputs[0].links[0].from_socket; K.new(src, a.inputs[6]); K.new(q, a.inputs[7]); K.new(a.outputs[2], bg[1].inputs[0])

    def dark(s, r):
        """r — радиус волны темноты от глубины посёлка (0 — всё горит, 200 — всё погасло)"""
        for v in s.R: v.outputs[0].default_value = r
        for l, e in s.L: l.data.energy = e if (V(l.location) - V(WC)).length > r else 0

    # ---------------------------------------------------------------- тепловизор
    def temps(s):
        """TA — дом с ватой, TB — с полистиролбетоном; TG — прибавка к коньку, TS — полосы по стропилам"""
        T_ = [(('gl', 'drg'), .66, .34), (('fr',), .52, .26), (('tile', 'snow', 'cap', 'rsn', 'fas', 'vet', 'ply', 'gut', 'raf'), .60, .10), (('dr',), .50, .26), (('fund', 'ff', 'slab0', 'step'), .44, .22), (('sls', 'stsn', 'koz', 'sill', 'sl2'), .22, .14), (('plo', 'plas', 'wall', 'fw', 'fgab', 'gab', 'back'), .40, .19), (('ic',), .20, .1)]
        for o in [*s.col.objects, *s.FS.objects]:
            n = o.name; a = next(((x, y) for k, x, y in T_ if n.startswith(k)), (.40, .19)); o['TA'], o['TB'] = a; roof = n.startswith(('tile', 'snow', 'cap', 'rsn')); o['TG'] = .26 if roof else 0.; o['TS'] = .10 if roof else 0.
        for o in bpy.context.scene.objects:
            if 'TA' not in o: v = .10 if o.name.startswith('zem') else .05 if o.name.startswith('gora') else .08; o['TA'] = o['TB'] = v; o['TG'] = o['TS'] = 0.
        m = bpy.data.materials.new('TEPLO'); m.use_nodes = True; N, K = m.node_tree.nodes, m.node_tree.links; N.clear(); M = maths(N, K); O = N.new('ShaderNodeOutputMaterial'); E = N.new('ShaderNodeEmission'); K.new(E.outputs[0], O.inputs[0])
        def A(n, t='OBJECT'): q = N.new('ShaderNodeAttribute'); q.attribute_type = t; q.attribute_name = n; return q.outputs['Fac']
        b = A('isb', 'INSTANCER'); oth = A('other', 'INSTANCER'); ta, tb = A('TA'), A('TB'); g = N.new('ShaderNodeNewGeometry'); xyz = N.new('ShaderNodeSeparateXYZ'); K.new(g.outputs['Position'], xyz.inputs[0]); nr = N.new('ShaderNodeSeparateXYZ'); K.new(g.outputs['Normal'], nr.inputs[0]); lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .4; ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = .9; ns.inputs['Detail'].default_value = 3; K.new(g.outputs['Position'], ns.inputs['Vector'])
        hot = M('SUBTRACT', 1.0, b); rise = M('DIVIDE', M('SUBTRACT', xyz.outputs[2], ZE), ZR - ZE); st = M('POWER', M('ABSOLUTE', M('SINE', M('MULTIPLY', xyz.outputs[1], math.pi / .938))), 6.0); t = M('ADD', M('MULTIPLY', ta, hot), M('MULTIPLY', tb, b)); t = M('ADD', t, M('MULTIPLY', hot, M('ADD', M('MULTIPLY', A('TG'), M('MAXIMUM', 0.0, rise)), M('MULTIPLY', A('TS'), M('SUBTRACT', st, .6))))); t = M('MULTIPLY', t, M('SUBTRACT', 1.0, M('MULTIPLY', oth, .45)))
        t = M('MULTIPLY', t, M('ADD', .82, M('MULTIPLY', ns.outputs['Fac'], .36))); t = M('MULTIPLY', t, M('SUBTRACT', 1.0, M('MULTIPLY', lw.outputs['Facing'], .22))); t = M('ADD', t, M('MULTIPLY', nr.outputs[2], .012)); K.new(t, E.inputs[1]); s.tm = m
        w = bpy.data.worlds.new('WT'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.02, .02, .02, 1); s.wt = w; s.w0 = bpy.context.scene.world

    def teplo(s, on):
        """переключить на вид тепловизора (серый кадр 0..1, палитра — потом)"""
        c = bpy.context.scene; bpy.context.view_layer.material_override = s.tm if on else None; c.world = s.wt if on else s.w0; c.view_settings.view_transform = 'Raw' if on else 'AgX'; c.view_settings.look = 'None' if on else 'AgX - Punchy'; c.view_settings.exposure = 0 if on else .55; c.cycles.use_fast_gi = not on
