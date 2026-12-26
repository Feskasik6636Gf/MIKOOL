"""Двухэтажный дом в разрезе: плоскость среза y=0, дом уходит вглубь по +y. Чердак, стропила, старая вата, полистиролбетон, черепица, снег, наледь, сосульки, стрелки тепла."""
from base import *
import gear
from gear import Worker, Hose, Nozzle, HAND_L, HAND_R
FIR = 'fir_sapling_a'
W2, T, DP = 3.8, .40, 7.6                                            # полуширина по наружной грани, толщина стен, глубина
F1, C1, F2, C2, JT = 0., 2.70, 2.97, 5.55, 5.77                      # полы, потолки, верх балок чердака
AN = math.radians(38); OV = .62; ZB = 5.98; ca, sa, ta = math.cos(AN), math.sin(AN), math.tan(AN); XE = W2 + OV; ZR = ZB + (W2 - .2) * ta; ZE = ZR - XE * ta; LS = XE / ca
XI = W2 - T
def slope(s, v, y, h=0.0):
    """точка на скате: v от карниза вверх, h — над стропилами"""
    v, y, h = np.broadcast_arrays(np.asarray(v, float), np.asarray(y, float), np.asarray(h, float)); return np.stack([s * (XE - v * ca + h * sa), y, ZE + v * sa + h * ca], -1)


def prism(name, sec, y0, y1, m):
    """призма: сечение (x,z) тянется по y"""
    n = len(sec); v = [(x, y0, z) for x, z in sec] + [(x, y1, z) for x, z in sec]; return mesh(name, v, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)], m)


def snowy(o, amt=.55, lo=.25):
    """присыпать модель снегом: где поверхность смотрит вверх — белое"""
    for q in o.children_recursive if o.type == 'EMPTY' else [o]:
        for i, m in enumerate(q.data.materials):
            if not m or m.get('sn'): continue
            nt = m.node_tree; N, K = nt.nodes, nt.links; b = next((n for n in N if n.type == 'BSDF_PRINCIPLED'), None)
            if not b: continue
            m['sn'] = 1; M = maths(N, K); g = N.new('ShaderNodeNewGeometry'); s = N.new('ShaderNodeSeparateXYZ'); K.new(g.outputs['Normal'], s.inputs[0]); f = M('MINIMUM', M('MAXIMUM', M('MULTIPLY', M('SUBTRACT', M('ABSOLUTE', s.outputs[2]), lo), 3.0), 0.0), amt); x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; K.new(f, x.inputs[0]); c = b.inputs['Base Color']
            if c.links: K.new(c.links[0].from_socket, x.inputs[6])
            else: x.inputs[6].default_value = c.default_value
            x.inputs[7].default_value = (.80, .87, .97, 1); K.new(x.outputs[2], c)
    return o


def mats():
    q = {}
    q['brick'] = pbr('t_brick', 'red_brick_03', 1.25, (1.25, .92, .80), .35); q['plas'] = pbr('t_plas', 'white_plaster_rough_01', 2.0, (1.6, 1.6, 1.6), .4, 1, 0, .62, (.74, .76, .80)); q['conc'] = pbr('t_conc', 'concrete_wall_008', 2.4, (.92, .95, 1.0), .3); q['floor'] = pbr('t_floor', 'laminate_floor_02', 1.6, (1.15, .95, .78), .2)
    q['wood'] = pbr('t_wood', 'rough_wood', 1.1, (1.55, 1.12, .72), .3); q['ply'] = pbr('t_ply', 'plywood', 1.5, (.95, .72, .50), .2); q['gyp'] = mat('t_gyp', (.86, .86, .84), .8); q['soil'] = pbr('t_soil', 'excavated_soil_wall', 3.2, (.80, .62, .48), .6); q['snow'] = pbr('t_snow', 'snow_02', 2.6, (1.15, 1.22, 1.32), .5, .8, .15)
    q['wool'] = pbr('t_wool', 'wool_boucle', .55, (1.6, 1.12, .36), 1.0); q['tile'] = mat('t_tile', (.035, .042, .055), .42, .25); q['tin'] = mat('t_tin', (.045, .055, .075), .38, .5); q['psb'] = psbmat(); q['ice'] = mat('t_ice', (.50, .76, .96), .12, emit=(.30, .60, .95), es=.10); q['ice'].node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = .6
    for k, c in dict(living=(.72, .52, .34), kitchen=(.42, .56, .46), bed=(.36, .48, .66), kid=(.80, .50, .38), hall=(.70, .66, .58)).items(): q[k] = mat('w_' + k, c, .85)
    return q


class Dom:
    def __init__(s, furniture=True):
        s.m = m = mats(); s.t = 0.; s.shell(); s.attic(); s.roof(); s.outside()
        if furniture: s.rooms()
        s.lights(); s.crew(); s.arrows = bpy.data.objects.new('ARR', bpy.data.meshes.new('ARR')); link(s.arrows); s.arrows.visible_shadow = False
        s.cold = bpy.data.objects.new('ARC', bpy.data.meshes.new('ARC')); link(s.cold); s.cold.visible_shadow = False

    # ---------------------------------------------------------------- коробка
    def shell(s):
        m = s.m; Y1 = DP + T; WIN = [(1.3, 2.9), (4.4, 6.0)]
        for sd in (-1, 1):
            a, b = sorted((sd * W2, sd * XI)); us = [0, *sum([list(w) for w in WIN], []), Y1]
            bx = [((a, us[i], -.02), (b, us[i + 1], JT)) for i in (0, 2, 4)] + [((a, w0, z0), (b, w1, z1)) for w0, w1 in WIN for z0, z1 in ((-.02, .85), (2.25, F2 + .85), (F2 + 2.2, JT))]; multi('wall', bx, m['brick'])
            o = sorted((sd * W2, sd * (W2 + .035))); multi('plo', [((o[0], q[0][1] + (0 if i else 0), q[0][2]), (o[1], q[1][1], q[1][2])) for i, q in enumerate(bx)], m['plas']); i_ = sorted((sd * XI, sd * (XI - .02)))
            for w0, w1 in WIN:
                for z0, z1 in ((.85, 2.25), (F2 + .85, F2 + 2.2)):
                    x = sd * (W2 - .10); g = box('gl', (min(x, x - sd * .02), w0, z0), (max(x, x - sd * .02), w1, z1), mat('t_win', (1, .72, .40), .1, emit=(1, .60, .26), es=1.5)); g.visible_shadow = False; f = mat('t_fr', (.90, .92, .95), .4); c = sorted((x + sd * .03, x - sd * .05))
                    multi('fr', [((c[0], w0, z0), (c[1], w0 + .07, z1)), ((c[0], w1 - .07, z0), (c[1], w1, z1)), ((c[0], w0, z0), (c[1], w1, z0 + .07)), ((c[0], w0, z1 - .07), (c[1], w1, z1)), ((c[0], (w0 + w1) / 2 - .03, z0), (c[1], (w0 + w1) / 2 + .03, z1))], f, .008); c = sorted((sd * (W2 - .06), sd * (W2 + .10))); box('sill', (c[0], w0 - .05, z0 - .04), (c[1], w1 + .05, z0), m['tin'], .006); box('sls', (c[0] + .01, w0 - .04, z0), (c[1] - .01, w1 + .04, z0 + .07), m['snow'], .03)
        box('back', (-W2, DP, -.02), (W2, Y1, JT), m['brick']); box('slab0', (-W2, 0, -.30), (W2, Y1, -.02), m['conc']); multi('fund', [((-W2 - .06, 0, -1.35), (-XI + .06, Y1, -.30)), ((XI - .06, 0, -1.35), (W2 + .06, Y1, -.30)), ((-.35, 0, -1.35), (.15, Y1, -.30))], m['conc'])
        multi('slab1', [((-XI, 0, C1 + .02), (XI, DP, F2 - .03))], m['conc']); multi('flr', [((-XI, 0, -.02), (XI, DP, 0)), ((-XI, 0, F2 - .03), (XI, DP, F2))], m['floor']); multi('gyp', [((-XI, 0, C1), (XI, DP, C1 + .02)), ((-XI, 0, C2), (XI, DP, C2 + .02))], m['gyp'])
        # перегородки: комнаты неглубокие, чтобы свет и мебель читались
        for k, (x0, x1, z0, z1, d) in dict(living=(-XI, .35, F1, C1, 3.5), kitchen=(.47, XI, F1, C1, 3.5), bed=(-XI, -.10, F2, C2, 3.5), kid=(.02, XI, F2, C2, 3.5)).items():
            multi('w' + k, [((x0, d, z0), (x1, d + .06, z1)), ((x0, .001, z0), (x0 + .012, d, z1)), ((x1 - .012, .001, z0), (x1, d, z1))], m[k]); multi('sk' + k, [((x0 + .012, d - .02, z0), (x1 - .012, d, z0 + .09))], m['gyp'])
        multi('part', [((.36, 0, F1), (.46, 3.5, C1)), ((-.09, 0, F2), (.01, 3.5, C2))], m['conc'])

    # ---------------------------------------------------------------- чердак
    def attic(s):
        m = s.m; n = 11; s.jx = jx = np.linspace(-XI + .03, XI - .03, n); multi('joist', [((x - .035, 0, C2 + .02), (x + .035, DP, JT)) for x in jx], m['wood'], .004)
        rf = []; nb = 9
        for i in range(nb):
            y = .02 + i * (DP - .1) / (nb - 1)
            for sd in (-1, 1): P = [slope(sd, v, y, h) for v, h in ((.0, -.02), (LS, -.02), (LS, -.20), (.0, -.20))]; prism('raf', [(float(p[0]), float(p[2])) for p in P], y, y + .07, m['wood'])
            zc = ZR - .80; hw = (ZR - zc) / ta - .12; rf += [((-hw, y + .07, zc - .07), (hw, y + .11, zc + .07)), ((-.05, y, JT), (.05, y + .07, ZR - .32))] if i % 2 == 0 and i > 3 else [((-hw, y + .07, zc - .07), (hw, y + .11, zc + .07))]
        multi('raf2', rf, m['wood'], .004); prism('ridge', [(-.17, ZR - .44), (.17, ZR - .44), (.17, ZR - .19), (0, ZR - .05), (-.17, ZR - .19)], .005, DP, m['wood']); multi('maur', [((-W2 + .08, 0, JT), (-XI - .10, DP + T, JT + .14)), ((XI + .10, 0, JT), (W2 - .08, DP + T, JT + .14))], m['wood'], .004)
        prism('gab', [(-W2, JT), (W2, JT), (W2 - .3, ZB - .1), (0, ZR - .06), (-W2 + .3, ZB - .1)], DP + .02, DP + T, m['ply'])
        # старая вата: тонкая, просевшая, со щелями
        s.wool = []; rng = np.random.default_rng(4)
        for i in range(n - 1):
            y = 0.0; a, b = jx[i] + .035, jx[i + 1] - .035
            while y < DP - .2:
                ln = rng.uniform(.9, 1.5); g0, g1 = rng.uniform(.0, .10), rng.uniform(.03, .16); w = grid_mesh('wool', 9, 12, m['wool']); U, Q = np.meshgrid(np.linspace(0, 1, 9), np.linspace(0, 1, 12), indexing='ij'); X = a + g0 + (b - a - g0 - g1) * U; Y = y + ln * Q * .96; e = np.minimum(np.minimum(U, 1 - U) * 6, np.minimum(Q + (1 if y == 0 else 0), 1 - Q) * 9).clip(0, 1) ** .5
                h = (.065 + .07 * fbm(X, Y, 2.6, 3 + i)) * e * rng.uniform(.75, 1.15); P = np.stack([X, Y, C2 + .021 + h], -1); setg(w, P); s.wool.append((w, P.copy()))
                if y == 0: k = 9; f = mesh('woolf', [(P[j, 0, 0], .0, C2 + .021) for j in range(k)] + [tuple(P[j, 0]) for j in range(k)], [(j, j + 1, j + 1 + k, j + k) for j in range(k - 1)], m['wool']); s.wool.append((f, None))
                y += ln
        # полистиролбетон
        s.pn = (150, 70); s.psb = grid_mesh('PSB', s.pn[0], s.pn[1] + 1, m['psb']); x = np.linspace(-XI, XI, s.pn[0]); y = np.r_[0, np.linspace(0, DP, s.pn[1])]; s.PX, s.PY = np.meshgrid(x, y, indexing='ij'); s.pz = fbm(s.PX, s.PY, 1.3, 9); s.pz2 = fbm(s.PX, s.PY, 6.0, 5); s.fill(0)
        # тёплое / холодное свечение чердака
        tri = [(-W2 + .25, JT + .02), (W2 - .25, JT + .02), (0, ZR - .30)]; s.glow = {}
        for k, c, es in (('hot', (1, .20, .015), 1.0), ('ice', (.05, .32, 1), .9)):
            nn = 30; o = grid_mesh('glow' + k, nn, nn, flat('g_' + k, c, 0., es, 'a')); U, Q = np.meshgrid(np.linspace(0, 1, nn), np.linspace(0, 1, nn), indexing='ij'); hw = (W2 - .22) * (1 - Q); setg(o, np.stack([(U * 2 - 1) * hw, 0 * U - (.012 if k == 'ice' else .018), JT + .0 + Q * (ZR - .22 - JT)], -1)); attr(o, 'a', .55 + .45 * Q); o.visible_shadow = False; s.glow[k] = o; [setattr(o, 'visible_' + z, False) for z in ('diffuse', 'glossy')]

    def fill(s, k):
        """k 0..1 — слой заполняет чердак слева направо"""
        s.psb.hide_render = k <= 0
        if k <= 0: return
        fr = XI + .5 - k * (2 * XI + 1.6) + .55 * (s.pz - .5) + .25 * np.sin(s.PY * 1.1); d = -s.PX - fr; h = .335 * np.clip(d / .55, 0, 1) ** .42 + .018 * (s.pz - .5) * (d > 0) + .012 * (s.pz2 - .5); h = np.where(d < 0, -.012, h); h[:, 0] = -.004; setg(s.psb, np.stack([s.PX, s.PY - .003, C2 + .022 + h], -1))

    # ---------------------------------------------------------------- крыша
    def roof(s):
        m = s.m; Y1 = DP + T + .35; s.Y1 = Y1; s.snow = {}; s.dam = {}
        for sd in (-1, 1):
            q = lambda a, b, h0, h1: [(float(p[0]), float(p[2])) for p in (slope(sd, a, 0, h0), slope(sd, b, 0, h0), slope(sd, b, 0, h1), slope(sd, a, 0, h1))]
            prism('ply', q(0, LS, -.02, .03), 0, Y1, m['ply']); prism('fas', q(-.03, .0, -.22, .06), 0, Y1, m['tin']); prism('sof', q(.0, .72, -.24, -.20), 0, Y1, m['ply'])
            # металлочерепица: волна поперёк, ступень каждые 35 см
            ny = int(Y1 / .046); rows = int(LS / .35); vv, hh = [], []
            for r in range(rows + 1): a, b = r * .35, min(LS, (r + 1) * .35); vv += [a, a + .012, b - .001]; hh += [.045, .078, .048]
            Yg, Vg = np.meshgrid(np.linspace(0, Y1, ny), np.minimum(vv, LS), indexing='ij'); Hg = np.array(hh)[None] + .016 * np.sin(Yg * 2 * np.pi / .23); o = grid_mesh('tile', *Yg.shape, m['tile']); setg(o, slope(sd, Vg, Yg, Hg)); prism('gut', [(sd * (XE + .02), ZE - .02), (sd * (XE + .15), ZE - .02), (sd * (XE + .15), ZE - .10), (sd * (XE + .11), ZE - .14), (sd * (XE + .02), ZE - .14)], .0, Y1, m['tin'])
            # снег
            nv, nyy = 84, 96; v = np.r_[-.04, np.linspace(-.04, LS + .02, nv)]; y = np.r_[0, np.linspace(0, Y1, nyy), Y1]; YY, VV = np.meshgrid(y, v, indexing='ij'); o = grid_mesh('snow', *YY.shape, snowmat()); s.snow[sd] = (o, YY, VV, fbm(YY, VV, .75, 11 + sd, 4), fbm(YY, VV, 2.3, 21 + sd, 3)); s.dam[sd] = None
        s.rs = prism('rsn', [(-.42, ZR - .20), (-.30, ZR + .14), (-.10, ZR + .33), (.10, ZR + .33), (.30, ZR + .14), (.42, ZR - .20)], .02, Y1, m['snow']); prism('cap', [(-.20, ZR - .10), (0, ZR + .05), (.20, ZR - .10), (.20, ZR - .04), (0, ZR + .12), (-.20, ZR - .04)], 0, Y1, m['tile'])
        pr = proto('ICIC', lambda b: [bmesh.ops.create_cone(b, segments=9, radius1=1, radius2=.12, depth=1, matrix=Matrix.Rotation(math.pi, 4, 'X') @ Matrix.Translation((0, 0, .5)))], m['ice']); s.ic = cloud('icicles', pr); g = np.random.default_rng(8); P, S = [], []
        for sd in (-1, 1):
            y = .04
            while y < Y1 - .05: big = g.random() < .28; ln = g.uniform(.45, .95) if big else g.uniform(.10, .36); P.append((sd * (XE + g.uniform(.03, .13)), y, ZE - .10)); S.append((g.uniform(.026, .042) if big else g.uniform(.012, .024), 0, ln)); y += g.uniform(.05, .15)
        s.iP, s.iS = np.array(P), np.array(S); s.iS[:, 1] = s.iS[:, 0]; s.iR = np.c_[g.uniform(-.05, .05, (len(P), 2)), g.uniform(0, 6, len(P))]; s.iq = g.uniform(0, .35, len(P))
        dr = proto('DRIP', lambda b: [bmesh.ops.create_uvsphere(b, u_segments=8, v_segments=6, radius=1)], mat('t_drip', (.02, .22, .85), .1, emit=(.02, .30, 1), es=1.6)); s.dr = cloud('drips', dr); s.dq = np.random.default_rng(3).random((170, 4))

    def setroof(s, cover=1., melt=0., dam=0., ice=0., run=0., t=0.):
        """cover — толщина снега, melt 0..1 — сколько стаяло сверху, dam — наледь у карниза, ice — сосульки, run — ручьи"""
        k = cover * max(0, 1 - melt * 5); s.rs.hide_render = k < .05; s.rs.scale = (1, 1, k); s.rs.location = (0, 0, (1 - k) * (ZR - .1))
        for sd, (o, Y, Vv, n1, n2) in s.snow.items():
            keep = sm(.95, .55, Vv); th = melt * 1.55 - .25 - .35 * (Vv / LS - .5) * -1; k = 1 - (1 - keep) * sm(-.10, .12, th - n1) if melt > 0 else np.ones_like(Vv); edge = np.minimum(1, np.minimum((Vv + .05) / .10, 9)) ** .5 * np.clip((s.Y1 + .02 - Y) / .12, 0, 1) ** .5; h = (.27 + .07 * (n2 - .5)) * cover * k * edge * (1 - .35 * keep * dam)
            h = np.where(h < .012, -.05, h); h[:, 0] = -.06; h[0] = -.02; h[-1] = -.02; setg(o, slope(sd, Vv, Y, .085 + h)); attr(o, 'ice', keep * dam)
        g = np.clip((ice * 1.35 - s.iq), 0, 1) ** .8; S = s.iS * np.c_[g ** .5, g ** .5, g]; fill_cloud(s.ic, s.iP, S, s.iR); q = s.dq; n = int(len(q) * run); v = LS * .92 * (1 - (q[:, 1] + t * (.22 + .2 * q[:, 2])) % 1); P = np.array([slope(1 if a < .8 else -1, b, .15 + c * (s.Y1 - .3), .082) for a, b, c in zip(q[:, 3], v, q[:, 0])]).reshape(-1, 3); R = np.zeros((len(q), 3)); sg = np.where(q[:, 3] < .8, 1, -1); R[:, 1] = sg * AN; fill_cloud(s.dr, P[:n] if n else P[:1], (np.c_[.075 + .05 * q[:, 2], np.full(len(q), .016), np.full(len(q), .014)])[:max(n, 1)] * (1 if n else 0), R[:max(n, 1)])

    # ---------------------------------------------------------------- двор
    def outside(s):
        m = s.m; X, Y0_, Y1_ = 6.6, -2.3, 10.4; n = 90; Yg, Xg = np.meshgrid(np.linspace(Y0_, Y1_, n), np.linspace(-X, X, n), indexing='ij'); ins = (np.abs(Xg) < W2 + .02) & (Yg > -.001) & (Yg < DP + T + .02); d = np.maximum(np.abs(Xg) - W2, 0) + np.maximum(-Yg, 0); h = -.36 + .16 * fbm(Xg, Yg, .5, 2) + .10 * fbm(Xg, Yg, 1.7, 7) + .12 * np.exp(-d * 2.2) * (np.abs(Xg) > W2); h = np.where(ins, -.6, h)
        # перед срезом земля тоже срезана: видно фундамент
        sel = Yg < 0; h = np.where(sel, -9, h); s.g = grid_mesh('ground', n, n, m['snow']); P = np.stack([Xg, np.maximum(Yg, .0), np.where(sel, -.30 + .12 * fbm(Xg, 0 * Yg, .9, 3), h)], -1); setg(s.g, P); xs = np.linspace(-X, X, 120); zt = -.30 + .10 * fbm(xs, 0 * xs, .9, 3); zt = np.where(np.abs(xs) < W2 + .04, -.36, zt + .08)
        def strip(name, za, zb, mt, y=-.004): k = len(xs); mesh(name, [(x, y, a) for x, a in zip(xs, za)] + [(x, y, b) for x, b in zip(xs, zb)], [(i, i + 1, i + 1 + k, i + k) for i in range(k - 1)], mt)
        out = [i for i in range(119)]; lo = np.full(120, -1.75) + .12 * fbm(xs, 0 * xs + 5, .8, 6)
        for a, b in ((0, 1), ): pass
        for sd in (-1, 1):
            k = [i for i in range(120) if xs[i] * sd > W2 + .02]; x_ = xs[k]; z_ = zt[k]; l_ = lo[k]; c = len(k); mesh('sn_f', [(x, -.004, z - .20) for x, z in zip(x_, z_)] + [(x, -.004, z) for x, z in zip(x_, z_)], [(i, i + 1, i + 1 + c, i + c) for i in range(c - 1)], m['snow']); mesh('so_f', [(x, 0, z) for x, z in zip(x_, l_)] + [(x, 0, z - .19) for x, z in zip(x_, z_)], [(i, i + 1, i + 1 + c, i + c) for i in range(c - 1)], m['soil'])
        k = [i for i in range(120) if abs(xs[i]) < W2 + .15]; c = len(k); mesh('so_c', [(xs[i], .004, lo[i]) for i in k] + [(xs[i], .004, -.30) for i in k], [(i, i + 1, i + 1 + c, i + c) for i in range(c - 1)], m['soil']); mesh('so_r', [(X, 0, lo[-1]), (X, Y1_, -1.7), (X, Y1_, -.3), (X, 0, zt[-1] - .1)], [(0, 1, 2, 3)], m['soil']); mesh('so_l', [(-X, 0, lo[0]), (-X, Y1_, -1.7), (-X, Y1_, -.3), (-X, 0, zt[0] - .1)], [(3, 2, 1, 0)], m['soil'])
        f, sz = own(ph, 'fir_sapling', lambda n: n == FIR); k = 4.2 / sz[2]; snowy(f, .75, .15); put(f, (5.55, 2.2, -.28), .4, k * .95); dup(f, (-5.6, 3.4, -.28), 2.1, k * 1.2); dup(f, (5.7, 6.6, -.28), 3.3, k * 1.35); dup(f, (-5.7, 7.6, -.28), 4.6, k * 1.0); [dup(f, (x, y, -.28), a, k * q) for x, y, a, q in ((5.55, 2.2, 1.9, .9), (5.55, 2.2, 3.5, .85), (-5.6, 3.4, 3.9, 1.1), (-5.6, 3.4, 5.2, 1.15), (5.7, 6.6, 1.0, 1.2), (5.7, 6.6, 5.0, 1.3))]
        lp, sz = old(ph, 'street_lamp_01'); put(lp, (-5.35, .75, -.30), 0, 3.4 / sz[2]); light('lampp', 'POINT', (-5.35, .55, 2.85), 60, (1, .66, .34), .12)

    # ---------------------------------------------------------------- рабочий на чердаке
    def crew(s):
        s.wk, s.nz, s.hs = old(Worker), Nozzle(), Hose('hose'); s.st = grid_mesh('strm', 26, 15, s.m['psb']); s.bd = multi('bord', [((-.1, y, JT), (3.3, y + .24, JT + .035)) for y in (1.55, 1.82, 2.09)], s.m['wood'], .004); s.show_crew(False)
    def show_crew(s, on): [hide(o, not on) for o in (s.wk.e, s.nz.e, s.hs.o, s.bd, s.st)]; s.wl.data.energy = 300 if on else 0
    def pour(s, t, loc=(.62, 1.95, 0), rz=math.radians(172), tw=0., sd=1):
        """рабочий ведёт сопло, густая масса падает короткой толстой колбасой — не вода"""
        s.wk.pose((loc[0], loc[1], JT + .035 + loc[2] * .55), rz, tw + .20 * math.sin(t * 1.7), .06); a, b = s.wk.w(HAND_L), s.wk.w(HAND_R); d = (b - a).normalized(); d.z -= .95; d.normalize(); tip = s.nz.set(b - d * .12, b + d); back = a - d * .35; h = V((d.x, d.y, 0)).normalized()
        s.hs.set([V((2.0, 7.3, JT + .10)), V((2.3, 6.3, JT + .08)), V((1.9, 5.2, JT + .08)), V((2.25, 4.0, JT + .10)), V((loc[0] + .95 * sd, loc[1] + .75, JT + .22 + loc[2] * .5)), back + V((.16 * sd, .20, -.22)), back, a, a.lerp(b, .5), b], t); land = V((tip.x + h.x * .38, tip.y + h.y * .38, C2 + .30)); return s.stream(tip, d, land, t)
    def stream(s, tip, d, land, t):
        U, A_ = np.meshgrid(np.linspace(0, 1, 26), np.linspace(0, 2 * np.pi, 15), indexing='ij'); p0, p2 = np.array(tip), np.array(land); p1 = p0 + np.array(d) * .30; u = U[..., None]; C = (1 - u) ** 2 * p0 + 2 * u * (1 - u) * p1 + u * u * p2; tn = np.array(V(p2 - p0).normalized()); e1 = np.cross(tn, (0, 0, 1.)); e1 /= np.linalg.norm(e1) + 1e-9; e2 = np.cross(tn, e1)
        r = .040 + .055 * sm(.55, 1, U) + .016 * np.sin(U * 21 - t * 26 + np.sin(A_ * 2) * .8) + .010 * np.sin(A_ * 3 + U * 13 - t * 19); setg(s.st, C + r[..., None] * (np.cos(A_)[..., None] * e1 + np.sin(A_)[..., None] * e2)); return tip, land


    # ---------------------------------------------------------------- мебель
    def rooms(s):
        def P(n, x, y, z, rz=0., k=1.0, fit=None, ax=0): e, sz = own(ph, n); return put(e, (x, y, z), rz, k if fit is None else fit / sz[ax])
        d = 3.48
        # гостиная
        P('sofa_03', -2.15, 2.75, F1, 0, fit=2.0); P('modern_coffee_table_01', -2.05, 1.45, F1, 0, fit=1.05); P('potted_plant_04', -3.12, 1.0, F1, .4, fit=1.15, ax=2); P('modern_arm_chair_01', -.35, 1.55, F1, -1.15, fit=.85); P('fancy_picture_frame_01', -1.15, d - .04, F1 + 1.45, 0, fit=.42); P('wooden_bookshelf_worn', -.25, d - .22, F1, 0, fit=1.95, ax=2)
        box('rug', (-2.95, .55, F1), (-1.05, 2.2, F1 + .02), pbr('t_rug', 'wool_boucle', .5, (.30, .38, .62), .6), .008)
        # кухня
        P('electric_stove', 2.98, 2.95, F1, 0, fit=.92, ax=2); P('drawer_cabinet', 2.05, 3.08, F1, 0, fit=.92, ax=2); P('round_wooden_table_01', 1.55, 1.35, F1, 0, fit=1.0); P('dining_chair_02', .85, 1.45, F1, -1.4, fit=.95, ax=2); P('dining_chair_02', 2.30, 1.25, F1, 1.5, fit=.95, ax=2); P('wall_clock', 1.05, d - .05, F1 + 1.55, 0, fit=.34)
        multi('hood', [((2.6, 3.05, F1 + 1.62), (3.34, 3.48, F1 + 1.74)), ((2.82, 3.2, F1 + 1.74), (3.12, 3.48, C1))], mat('t_steel', (.55, .57, .6), .3, .9), .01)
        # спальня
        s.bed(-2.0, 1.55, F2); P('painted_wooden_nightstand', -.65, 3.15, F2, 0, fit=.55, ax=2); P('hanging_picture_frame_01', -.95, d - .04, F2 + 1.35, 0, fit=.5); P('side_table_tall_01', -3.12, 3.1, F2, 0, fit=.6, ax=2)
        box('tv', (-2.75, d - .06, F1 + 1.12), (-1.55, d - .02, F1 + 1.80), mat('t_tv', (.01, .012, .016), .12), .01); box('tvs', (-2.72, d - .064, F1 + 1.15), (-1.58, d - .061, F1 + 1.77), mat('t_tvs', (.02, .05, .10), .2, emit=(.10, .30, .62), es=.9))
        # детская
        P('metal_office_desk', 2.45, 2.95, F2, 0, fit=1.45); P('SchoolChair_01', 2.35, 2.15, F2, 2.9, fit=.85, ax=2); P('desk_lamp_arm_01', 2.95, 2.95, F2 + .76, -.5, fit=.55, ax=2); P('modern_wooden_cabinet', .70, 3.10, F2, 0, fit=1.0); P('wicker_basket_01', 1.35, .9, F2, 0, fit=.45); P('fancy_picture_frame_01', 1.75, d - .04, F2 + 1.4, 0, fit=.5)
        box('rug2', (.55, .5, F2), (2.6, 1.95, F2 + .02), pbr('t_rug2', 'wool_boucle', .5, (.95, .62, .30), .6), .008); w = mat('t_rad', (.88, .89, .9), .35)
        for x, z in ((-XI + .06, F1), (XI - .06, F1), (-XI + .06, F2), (XI - .06, F2)): multi('rad', [((x - .045, 1.45 + i * .085, z + .14), (x + .045, 1.45 + i * .085 + .07, z + .68)) for i in range(15)], w, .014)
        l, sz = own(ph, 'modern_ceiling_lamp_01'); k = .55 / sz[0]; H = sz[2] * k
        for i, (x, z) in enumerate(((-1.7, C1), (1.75, C1), (-1.75, C2), (1.75, C2))): (put if i == 0 else dup)(l, (x, 1.7, z - H), 0, k)

    def bed(s, x, y, z):
        w = pbr('t_bedw', 'plywood', .9, (.62, .40, .24), .2); l = mat('t_linen', (.86, .88, .92), .9); b = pbr('t_blank', 'wool_boucle', .45, (.95, .42, .20), .8)
        box('b1', (x - .85, y, z + .12), (x + .85, y + 1.9, z + .32), w, .02); box('b2', (x - .92, y + 1.84, z), (x + .92, y + 1.92, z + 1.02), w, .02); box('b3', (x - .80, y + .04, z + .32), (x + .80, y + 1.84, z + .52), l, .06); box('b4', (x - .87, y - .02, z + .26), (x + .87, y + 1.22, z + .57), b, .07)
        for k in (-.40, .40): box('pil', (x + k - .33, y + 1.35, z + .50), (x + k + .33, y + 1.78, z + .68), l, .08)

    def lights(s):
        s.rl = [light('room', 'AREA', (x, 1.7, z - .42), 70, (1, .60, .30), .9) for x, z in ((-1.6, C1), (1.9, C1), (-1.7, C2), (1.75, C2))]
        for l in s.rl: l.visible_camera = False
        s.al = light('atl', 'AREA', (0, 2.2, JT + .5), 0, (1, .34, .08), 3.4); s.al.rotation_euler = (math.pi, 0, 0); s.al.visible_camera = False; s.ab = light('abl', 'POINT', (0, 1.4, ZR - 1.0), 40, (.72, .84, 1), .5)
        s.wl = light('work', 'AREA', (1.35, .8, ZR - 1.70), 0, (1, .84, .64), .55, (-1.2, 1.4, JT)); s.wl.visible_camera = False
        light('sun', 'SUN', (0, 0, 30), 3.6, (.86, .92, 1.0), .10).rotation_euler = (math.radians(44), math.radians(16), math.radians(24)); light('rim', 'SUN', (0, 0, 30), 1.6, (.42, .62, 1), .2).rotation_euler = (math.radians(-55), math.radians(25), 0)

    # ---------------------------------------------------------------- состояние
    def heat(s, hot=1., cold=0.): s.glow['hot'].hide_render, s.glow['ice'].hide_render = hot <= 0, cold <= 0; alpha(s.glow['hot'].data.materials[0], .42 * hot); alpha(s.glow['ice'].data.materials[0], .26 * cold); s.al.data.energy = 210 * hot; s.ab.data.energy = 60 + 130 * cold
    def setwool(s, on=True): [setattr(w, 'hide_render', not on) for w, _ in s.wool]
    def arr(s, o, paths, m):
        """paths: список (функция u->(x,y,z), голова u, длина, толщина, прозрачность). Плоская широкая стрелка с хвостом"""
        VV, FF, AA = [], [], []
        for fn, hd, ln, w, al in paths:
            n = 16; us = np.linspace(hd - ln, hd, n); P = np.array([fn(u) for u in us], float); assert np.isfinite(P).all(), 'стрелка: не число'; tn = np.gradient(P, axis=0); tn /= np.linalg.norm(tn, axis=1)[:, None] + 1e-9; side = np.cross(tn, (0, 1, 0)); side /= np.linalg.norm(side, axis=1)[:, None] + 1e-9; ww = w * (.35 + .65 * np.linspace(0, 1, n)); b = len(VV); yy = np.array([0, .05, 0])
            for i in range(n): VV += [tuple(P[i] - side[i] * ww[i]), tuple(P[i] - yy * .8), tuple(P[i] + side[i] * ww[i])]; AA += [al * min(1, (i / n) * 1.7)] * 3
            for i in range(n - 1): a = b + i * 3; FF += [(a, a + 1, a + 4, a + 3), (a + 1, a + 2, a + 5, a + 4)]
            c = len(VV); t = tn[-1]; sd = side[-1]; q = P[-1]; VV += [tuple(q - sd * w * 2.6 - t * w * .3), tuple(q + t * w * 4.2), tuple(q + sd * w * 2.6 - t * w * .3), tuple(q + t * w * .7 - yy * 1.4)]; AA += [al] * 4; FF += [(c, c + 3, c + 1), (c + 3, c + 2, c + 1), (c, c + 2, c + 3)]
        me = bpy.data.meshes.new(o.name); me.from_pydata(VV, [], FF); me.materials.append(m); od = o.data; o.data = me; bpy.data.meshes.remove(od); attr(o, 'a', AA); o.hide_render = not VV


def snowmat():
    m = bpy.data.materials.get('t_rsnow')
    if m: return m
    m = pbr('t_snow', 'snow_02', 2.6, (1.15, 1.22, 1.32), .5, .8, .15).copy(); m.name = 't_rsnow'; nt, b = nodes(m); N, K = nt.nodes, nt.links; at = N.new('ShaderNodeAttribute'); at.attribute_name = 'ice'; x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; K.new(at.outputs['Fac'], x.inputs[0]); K.new(b.inputs['Base Color'].links[0].from_socket, x.inputs[6]); x.inputs[7].default_value = (.32, .66, .95, 1); K.new(x.outputs[2], b.inputs['Base Color']); return m


def psbmat():
    """полистиролбетон светлее и теплее, чем в прошлом ролике: чтобы не путался с холодным снегом"""
    m = psb_mix('t_psb', False, 34.); nt, b = nodes(m); N, K = nt.nodes, nt.links; c = b.inputs['Base Color']; x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[0].default_value = .30; K.new(c.links[0].from_socket, x.inputs[6]); x.inputs[7].default_value = (.36, .33, .28, 1); K.new(x.outputs[2], c); return m
