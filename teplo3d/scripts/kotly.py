"""Два котла за одной стеной: горят, потом свет отключают — экраны и пламя гаснут разом."""
from dom import *


class Kotly:
    def __init__(s):
        pre = set(bpy.data.objects); wl = pbr('b_wall', 'concrete_wall_008', 1.6, (.55, .62, .74), .35); fl = pbr('b_fl', 'laminate_floor_02', 1.2, (.7, .6, .5), .2); br = pbr('b_br', 'red_brick_03', 1.1, (1.05, .82, .74), .5); box('bst', (-2.2, .30, -.1), (2.2, .4, 3.4), wl); box('bfl', (-2.2, -3, -.12), (2.2, .4, 0), fl); box('bper', (-.055, -1.05, 0), (.055, .30, 3.4), br); wh = mat('b_wh', (.80, .82, .85), .22); wh.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = .5; gr = mat('b_gr', (.10, .11, .13), .35); cu = mat('b_cu', (.80, .36, .16), .28, 1); st = mat('b_st', (.55, .57, .60), .3, .9); bk = mat('b_bk', (.008, .009, .012), .12); s.em = []; s.fl = []; s.li = []; ft = bpy.data.fonts.load(os.path.join(K3, 'fonts/InterDisplay-ExtraBold.otf'), check_existing=True)
        def em(n, c, e): m = mat(n, tuple(q * .15 for q in c), .3, emit=c, es=e); s.em.append((m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'], e)); return m
        ek = em('b_ek', (.10, .55, 1), 1.0); dg = em('b_dg', (.75, .95, 1), 7); gn = em('b_gn', (.10, 1, .25), 12); fm = flat('b_fm', (.12, .34, 1), 1., 9., 'a'); fo = flat('b_fo', (1, .50, .12), 1., 8., 'a')
        for sd in (-1, 1):
            x = sd * .56; box('bk1', (x - .24, -.02, 1.16), (x + .24, .30, 1.90), wh, .028); box('bk2', (x - .236, -.034, 1.17), (x + .236, -.018, 1.33), gr, .010); box('bshv', (x - .242, -.021, 1.338), (x + .242, .29, 1.342), bk)
            box('scr', (x - .085, -.040, 1.205), (x + .085, -.034, 1.295), bk, .004); box('scr2', (x - .078, -.0415, 1.212), (x + .078, -.040, 1.288), ek); t = bpy.data.curves.new('cif', 'FONT'); t.body = '60°'; t.size = .070; t.align_x = t.align_y = 'CENTER'; t.font = ft; t.extrude = .0003; t.materials.append(dg); o = link(bpy.data.objects.new('cif', t)); o.location = (x + .006, -.0425, 1.249); o.rotation_euler = (math.pi / 2, 0, 0)
            for k in (-.165, .165): cyl('ruch', (x + k, -.034, 1.25), (x + k, -.060, 1.25), .026, wh, .023, 36); box('ris', (x + k - .002, -.062, 1.256), (x + k + .002, -.0595, 1.274), bk)
            cyl('led', (x - .115, -.034, 1.288), (x - .115, -.038, 1.288), .005, gn, seg=16)
            # окошко с пламенем
            box('ok0', (x - .125, -.026, 1.415), (x + .125, -.018, 1.535), st, .012); box('ok1', (x - .112, -.028, 1.427), (x + .112, -.0255, 1.523), bk, .004)
            n = 9; F_ = []
            for q in range(n): xx = x - .092 + .184 * q / (n - 1); f = grid_mesh('ogn', 7, 14, fm); g = grid_mesh('ogo', 5, 9, fo); F_.append((f, g, xx, q))
            s.fl += F_; l = light('okl', 'AREA', (x, -.10, 1.475), 1.3, (.35, .55, 1), .2, (x, -.6, 1.2)); l.visible_camera = False; s.li.append((l, 1.3)); l = light('ekl', 'AREA', (x, -.12, 1.25), .8, (.25, .6, 1), .16, (x, -.7, 1.0)); l.visible_camera = False; s.li.append((l, .8))
            l = light('lamp', 'AREA', (x + .1 * sd, -1.1, 3.0), 34, (1, .78, .50), .5, (x, .1, 1.5)); l.visible_camera = False; s.li.append((l, 34))
            # трубы, краны, дымоход
            for k, c in ((-.15, cu), (-.05, st), (.05, cu), (.15, cu)): cyl('tr', (x + k, .13, 1.17), (x + k, .13, .42 + .05 * abs(k) * 10), .013, c); cyl('gk', (x + k, .13, 1.10), (x + k, .13, 1.135), .021, st, seg=6)
            for k, c in ((-.15, (.85, .05, .03)), (.05, (.05, .20, .85))): cyl('kr1', (x + k, .13, .80), (x + k, .13, .87), .022, st, seg=6); box('kr2', (x + k - .045, .085, .825), (x + k + .012, .098, .845), mat('b_r%d' % (k > 0), c, .35), .005)
            for z in (.60, 1.02): multi('hom', [((x + k - .02, .14, z), (x + k + .02, .30, z + .016)) for k in (-.15, -.05, .05, .15)], gr, .003)
            cyl('dym', (x, .14, 1.90), (x, .14, 2.16), .055, wh, seg=36); [cyl('dyk', (x, .14, 2.15 + i * .012), (x, .14 + 0, 2.162 + i * .012), .062, wh, seg=36) for i in (0, 2)]; cyl('dy2', (x, .14, 2.20), (x, .30, 2.24), .055, wh, seg=36)
            cyl('man', (x + .20, .13, .98), (x + .20, .06, .98), .038, st, seg=40); cyl('mad', (x + .20, .06, .98), (x + .20, .058, .98), .034, mat('b_dl', (.92, .92, .90), .4), seg=40); q = box('mas', (-.0015, -.001, -.004), (.0015, .001, .027), mat('b_ma', (.8, .03, .02), .4)); q.location = (x + .20, .0565, .98); s.ma = getattr(s, 'ma', []) + [q]; cyl('mat', (x + .15, .13, .98), (x + .20, .13, .98), .010, cu)
        s.a = light('b_am', 'AREA', (0, -2.6, 2.6), 17, (.34, .52, 1), 2.2, (0, .2, 1.4)); s.a.visible_camera = False; s.o = set(bpy.data.objects) - pre
    def set(s, t, k):
        """k 1 — работают, 0 — погасли"""
        for i, e in s.em: i.default_value = e * k + .0
        for l, e in s.li: l.data.energy = e * k
        for j, (f, g, x, q) in enumerate(s.fl):
            f.hide_render = g.hide_render = k <= .02
            if k <= .02: continue
            h = (.052 + .012 * math.sin(t * 17 + q * 2.1) + .008 * math.sin(t * 29 + q)) * k; dx = .004 * math.sin(t * 13 + q * 1.7)
            for o, nu, nv, w, hh, y in ((f, 7, 14, .0125, h, -.0290), (g, 5, 9, .005, h * .55, -.0296)):
                U, Q = np.meshgrid(np.linspace(-1, 1, nu), np.linspace(0, 1, nv), indexing='ij'); W = w * np.sin(np.pi * np.clip(Q * .86 + .14, 0, 1)) ** .8; setg(o, np.stack([x + U * W + dx * Q ** 2, 0 * U + y, 1.432 + Q * hh], -1)); attr(o, 'a', (1 - np.abs(U) ** 2) * (1 - Q ** 3) * (.25 + .75 * np.clip(Q * 4, 0, 1)))
        for q in s.ma: q.rotation_euler = (0, math.radians(-60 + 85 * k + 3 * k * math.sin(t * 9)), 0)
