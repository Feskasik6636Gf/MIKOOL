"""Детская ночью без света: кровать, двое спят спиной к нам, будильник, свеча, градусник, окно в инее. Одна комната, два состояния: холодно / тепло."""
from dom import *
DATA = os.path.join(ROOT, 'data'); BX = .35; TX = -.88                # кровать и тумбочка по x
YB = 2.06                                                             # задняя стена


def tint(img, name, fur=(1.0, .80, .55), cloth=None):
    """куртка: убираем нашивку с рукава, мех — тёплый беж, ткань при желании перекрашиваем"""
    w, h = img.size; a = np.empty(w * h * 4, np.float32); img.pixels.foreach_get(a); a = a.reshape(h, w, 4); y, x = np.mgrid[0:h, 0:w]; cx, cy, r = int(w * .558), int(h * .56), int(w * .030); m = (x - cx) ** 2 + (y - cy) ** 2 < r * r; a[m] = np.roll(a, (0, int(r * 2.4)), (0, 1))[m]
    c = a[..., :3]; f = c[..., 1] > c[..., 2] * 1.12; l = c.mean(-1, keepdims=True); out = np.where(f[..., None], l * np.array(fur) * 1.35, c if cloth is None else l * np.array(cloth) * 3.0); a[..., :3] = np.clip(out, 0, 1); n = bpy.data.images.new(name, w, h); n.colorspace_settings.name = img.colorspace_settings.name; n.pixels.foreach_set(a.ravel()); n.pack(); return n


def norm(e):
    """габариты модели: центр и размер в её собственных координатах"""
    bpy.context.view_layer.update(); P = np.array([o.matrix_world @ V(c) for o in e.children_recursive if o.type == 'MESH' for c in o.bound_box]); return (P.min(0) + P.max(0)) / 2, P.max(0) - P.min(0)


def pivot(e, name):
    """обернуть модель в пустышку с центром в её середине"""
    c, sz = norm(e); p = link(bpy.data.objects.new(name, None)); e.parent = p; e.location = V(e.location) - V(c); return p, sz


class Komnata:
    def __init__(s):
        pre = set(bpy.data.objects); s.steny(); q = set(bpy.data.objects); s.krovat(); s.kr = [o for o in set(bpy.data.objects) - q if not o.name.startswith('od_')]; s.tumba(); s.deti(); s.svet(); s.o = set(bpy.data.objects) - pre; s.set(0, 0, 0)

    def steny(s):
        w = pbr('k_wall', 'white_plaster_rough_01', 1.6, (.50, .66, .92), .25, 1, 0, .55, (.42, .56, .80)); fl = pbr('k_fl', 'laminate_floor_02', 1.4, (1.05, .82, .62), .2); g = mat('k_white', (.82, .84, .88), .5); X0, X1, H = -2.0, 2.75, 2.7; WX, WZ = (.12, 1.42), (1.22, 2.36); s.win = (WX, WZ)
        multi('kst', [((X0, YB, 0), (WX[0], YB + .2, H)), ((WX[1], YB, 0), (X1, YB + .2, H)), ((WX[0], YB, 0), (WX[1], YB + .2, WZ[0])), ((WX[0], YB, WZ[1]), (WX[1], YB + .2, H)), ((X0 - .1, -3, 0), (X0, YB + .2, H)), ((X1, -3, 0), (X1 + .1, YB + .2, H))], w); box('kfl', (X0, -3, -.05), (X1, YB, 0), fl); box('kpt', (X0, -3, H), (X1, YB + .2, H + .05), g)
        multi('kpl', [((X0, YB - .02, 0), (X1, YB, .09)), ((X0, -3, 0), (X0 + .02, YB, .09)), ((X1 - .02, -3, 0), (X1, YB, .09))], g, .004)
        a, b = WX; c, e = WZ; m = (a + b) / 2; multi('krm', [((a, YB + .06, c), (a + .06, YB + .13, e)), ((b - .06, YB + .06, c), (b, YB + .13, e)), ((a, YB + .06, c), (b, YB + .13, c + .06)), ((a, YB + .06, e - .06), (b, YB + .13, e)), ((m - .035, YB + .06, c), (m + .035, YB + .13, e))], g, .008); box('kpd', (a - .06, YB - .14, c - .045), (b + .06, YB + .06, c), g, .012)
        # стекло: ночь снаружи и иней, который растёт от краёв
        n = 60; U, Q = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, n), indexing='ij'); gl = grid_mesh('kgl', n, n, s.iney()); setg(gl, np.stack([a + (b - a) * U, 0 * U + YB + .10, c + (e - c) * Q], -1)); u = np.minimum(U % .5, .5 - U % .5) * 2 * (b - a) / 2; d = np.minimum(u, np.minimum(Q, 1 - Q) * (e - c)); attr(gl, 'kr', d / .32); gl.visible_shadow = False
        # шторы
        cu = pbr('k_cur', 'wool_boucle', .5, (1.5, 1.35, 1.1), .4, 1, 0, .55, (.72, .62, .46))
        for x0, x1 in ((a - .34, a + .06), (b - .06, b + .34)): k = 70; U, Q = np.meshgrid(np.linspace(0, 1, k), np.linspace(0, 1, 24), indexing='ij'); o = grid_mesh('shtora', k, 24, cu); pin = 1 - .12 * np.sin(Q * math.pi); setg(o, np.stack([(x0 + x1) / 2 + (U - .5) * (x1 - x0) * pin, YB - .10 - .035 * np.sin(U * 2 * math.pi * 5.5 + Q * .8) - .01 * np.sin(U * 31), 2.50 - Q * 1.72], -1))
        cyl('karn', (a - .48, YB - .10, 2.52), (b + .48, YB - .10, 2.52), .014, mat('k_met', (.25, .20, .14), .3, .9)); own_ = lambda n, loc, rz, fit, ax=0: (lambda q: put(q[0], loc, rz, fit / q[1][ax]))(own(ph, n))
        own_('hanging_picture_frame_01', (-1.42, YB - .03, 1.62), 0, .36); own_('wicker_basket_01', (-1.45, 1.45, 0), .4, .42); own_('modern_wooden_cabinet', (1.62, 1.80, 0), 0, .42); box('krug', (-1.75, -1.6, 0), (-.62, 1.15, .02), pbr('k_rug', 'wool_boucle', .5, (.85, .55, .34), .6), .008)
        # угол у вешалки: коврик, стул, кубики, мяч, книги
        box('krug2', (1.38, -.55, 0), (2.68, 1.42, .022), pbr('k_rug2', 'wool_boucle', .5, (.42, .62, .95), .6), .008); own_('SchoolChair_01', (2.36, .62, .02), -2.3, .46); own_('decorative_book_set_01', (2.44, 1.80, 0), .5, .30)
        from fasad import cloudless
        cloudless(1.70, 1.02, .022 + .115, .115, mat('k_ball', (.85, .16, .05), .35)); q = cyl('pol', (1.70, 1.02, .127), (1.70, 1.02, .147), .1165, mat('k_bal2', (.95, .90, .75), .4), seg=48); q.name = 'pol'
        KB = [(.95, .55, .08), (.10, .35, .75), (.75, .10, .08), (.15, .50, .22)]
        for i, (x, y, z, r) in enumerate(((1.98, 1.16, 0, .2), (2.09, 1.14, 0, -.3), (2.035, 1.15, 1, .1), (1.86, .72, 0, .7), (2.16, .30, 0, -.5), (1.62, .42, 0, .3))): h = .088; q = box('kub', (-h / 2, -h / 2, 0), (h / 2, h / 2, h), mat('k_kb%d' % (i % 4), KB[i % 4], .4), .008); q.location = (x, y, .023 + z * h); q.rotation_euler = (0, 0, r)
        # крючки
        s.hook = box('krk', (1.74, YB - .025, 1.60), (2.62, YB, 1.70), pbr('k_wd', 'plywood', .8, (.62, .40, .24), .2), .006); [cyl('kr', (x, YB - .02, 1.64), (x, YB - .10, 1.67), .012, bpy.data.materials['k_met']) for x in (1.93, 2.26)]

    def iney(s):
        m = bpy.data.materials.new('INEY'); m.use_nodes = True; N, K = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; M = maths(N, K); g = N.new('ShaderNodeNewGeometry'); a = N.new('ShaderNodeAttribute'); a.attribute_name = 'kr'; v = N.new('ShaderNodeValue'); v.name = 'I'; s.iv = v
        t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 16; t.inputs['Detail'].default_value = 8; t.inputs['Distortion'].default_value = 2.6; K.new(g.outputs['Position'], t.inputs['Vector']); vo = N.new('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = 26; mx = N.new('ShaderNodeVectorMath'); mx.operation = 'ADD'; K.new(g.outputs['Position'], mx.inputs[0]); K.new(t.outputs['Color'], mx.inputs[1]); K.new(mx.outputs[0], vo.inputs['Vector'])
        fr = M('MINIMUM', 1.0, M('MAXIMUM', 0.0, M('MULTIPLY', M('SUBTRACT', M('ADD', v.outputs[0], M('MULTIPLY', M('SUBTRACT', t.outputs['Fac'], .5), 1.7)), a.outputs['Fac']), 2.4))); cr = M('MINIMUM', 1.0, M('ADD', .45, M('MULTIPLY', M('SUBTRACT', 1.0, M('MINIMUM', 1.0, M('MULTIPLY', vo.outputs['Distance'], 9.0))), .75))); f = M('MULTIPLY', fr, cr)
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; K.new(f, x.inputs[0]); x.inputs[6].default_value = (.010, .022, .065, 1); x.inputs[7].default_value = (.42, .60, .90, 1); K.new(x.outputs[2], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .50; b.inputs['Base Color'].default_value = (.01, .015, .03, 1); K.new(M('ADD', .05, M('MULTIPLY', f, .6)), b.inputs['Roughness']); return m

    def krovat(s):
        w = pbr('k_bed', 'plywood', .9, (.70, .46, .28), .2); l = pbr('k_lin', 'wool_boucle', .22, (.92, .94, 1.0), .12, 1, 0, .5, (.86, .89, .95)); x = BX; box('kb1', (x - .88, .08, .10), (x + .88, 2.0, .30), w, .02); box('kb2', (x - .93, 1.96, 0), (x + .93, 2.04, 1.02), w, .03); box('kb3', (x - .93, .02, 0), (x + .93, .09, .46), w, .02); box('kb4', (x - .81, .12, .28), (x + .81, 1.96, .52), l, .06)
        # подушки: мягкие, примятые
        for dx, r in ((-.40, .05), (.40, -.04)):
            n, k = 44, 30; U, Q = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, k), indexing='ij'); e = (np.clip(1 - np.abs(U) ** 3.2, 0, 1) * np.clip(1 - np.abs(Q) ** 3.2, 0, 1)) ** .45; dent = .055 * np.exp(-((U / .42) ** 2 + ((Q + .1) / .6) ** 2)); wr = .008 * np.sin(U * 9 + Q * 5) * np.sin(Q * 11 - U * 3); o = grid_mesh('pod', n, k, l); cz, sz = math.cos(r), math.sin(r); X, Y = U * .36 * (1 - .05 * Q ** 2), Q * .24 * (1 - .06 * U ** 2); setg(o, np.stack([x + dx + X * cz - Y * sz, 1.69 + X * sz + Y * cz, .515 + e * .155 - dent + wr * e], -1))
        s.od = {}
        for k, c in (('teplo', (1.7, .85, .40)), ('holod', (1.7, .85, .40))):
            P = np.load(f'{DATA}/odeyalo_{k}.npz')[k].astype(np.float32); P[..., 1] = np.where(P[..., 2] < .52, np.maximum(P[..., 1], .105), P[..., 1]); m = pbr('k_od', 'wool_boucle', .30, c, .9); o = grid_mesh('od_' + k, *P.shape[:2], m); setg(o, P); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .022; q.offset = 1; q = o.modifiers.new('u', 'SUBSURF'); q.levels = q.render_levels = 1; s.od[k] = o
        # клетка на одеяле
        nt = m.node_tree; N, K = nt.nodes, nt.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); M = maths(N, K); at = N.new('ShaderNodeAttribute'); at.attribute_name = 'uvk'; sp = N.new('ShaderNodeSeparateXYZ'); K.new(at.outputs['Vector'], sp.inputs[0]); ln = lambda q: M('LESS_THAN', M('ABSOLUTE', M('SUBTRACT', M('FRACT', M('MULTIPLY', q, 5.0)), .5)), .09); f = M('MULTIPLY', M('ADD', ln(sp.outputs[0]), ln(sp.outputs[1])), .42); x_ = N.new('ShaderNodeMix'); x_.data_type = 'RGBA'; c = b.inputs['Base Color']; K.new(f, x_.inputs[0]); K.new(c.links[0].from_socket, x_.inputs[6]); x_.inputs[7].default_value = (.95, .88, .74, 1); K.new(x_.outputs[2], c)
        for o in s.od.values(): nu, nv = 130, 100; U, Q = np.meshgrid(np.linspace(-1.16, 1.16, nu), np.linspace(-.2, 1.3, nv), indexing='ij'); a = o.data.attributes.new('uvk', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', np.stack([U, Q, 0 * U], -1).astype(np.float32).ravel())

    def tumba(s):
        e, sz = own(ph, 'painted_wooden_nightstand'); s.zt = .56; put(e, (TX, 1.80, 0), 0, s.zt / sz[2]); wx = mat('k_wax', (.92, .84, .66), .45, emit=(1, .42, .10), es=.35); br = mat('k_brass', (.70, .46, .16), .28, 1)
        x, y = TX + .13, 1.70; s.cd = (x, y); cyl('blud', (x, y, s.zt), (x, y, s.zt + .012), .062, br, .070, 40); cyl('blu2', (x, y, s.zt + .010), (x, y, s.zt + .035), .026, br, .024, 28); cyl('voc', (x, y, s.zt + .03), (x, y, s.zt + .155), .019, wx, .018, 28); cyl('fit', (x, y, s.zt + .154), (x, y, s.zt + .168), .0016, mat('k_blk', (.01, .01, .01), .8))
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=16, radius=1)
        for v in bm.verts: k = (v.co.z + 1) / 2; r = (1 - k) ** .55 * (k * 3.2 if k < .3 else 1) * .95; v.co.x *= r * .0080 / max(1e-3, 1); v.co.y *= r * .0080; v.co.z = k * .042
        me = bpy.data.meshes.new('ogon'); bm.to_mesh(me); bm.free(); me.materials.append(mat('k_fl0', (1, .7, .3), .5, emit=(1, .52, .13), es=26)); s.fl = link(bpy.data.objects.new('ogon', me)); s.fl.location = (x, y, s.zt + .160); s.fl.visible_shadow = False
        # будильник: корпус-модель, циферблат и стрелки свои
        e, _ = own(glb, 'clock'); p, sz = pivot(e, 'BUD'); k = .165 / sz[2]; p.scale = (k,) * 3; cx, cy = TX - .10, 1.70; s.ck = (cx, cy); p.location = (cx, cy, s.zt + .0825); p.rotation_euler = (0, 0, math.pi / 2); rd = mat('k_red', (.55, .045, .03), .25, .3); s.bud = p
        for o in e.children_recursive:
            if o.type == 'MESH': o.data.materials.clear(); o.data.materials.append(rd); [setattr(f, 'material_index', 0) for f in o.data.polygons]
        s.dial = link(bpy.data.objects.new('DIAL', None)); s.dial.location = (cx, cy - sz[0] * k / 2 - .001, s.zt + .066); wh = mat('k_dial', (.93, .90, .82), .4); bk = bpy.data.materials['k_blk']; P = [cyl('df', (0, 0, 0), (0, -.002, 0), .046, wh, seg=60), cyl('drm', (0, .004, 0), (0, -.004, 0), .050, bpy.data.materials['k_brass'], seg=60)]; P[1].scale = (1, .4, 1)
        for i in range(12): a = i * math.pi / 6; r0 = .034 if i % 3 else .031; q = box('tk', (-.0011 if i % 3 else -.002, -.0032, r0), (.0011 if i % 3 else .002, -.0022, .042), bk); q.rotation_euler = (0, a, 0); P.append(q)
        s.hh = box('hh', (-.0022, -.0045, -.006), (.0022, -.0036, .024), bk, .0004); s.mh = box('mh', (-.0014, -.0058, -.008), (.0014, -.0050, .037), bk, .0004); P += [s.hh, s.mh, cyl('os', (0, -.003, 0), (0, -.0068, 0), .003, bpy.data.materials['k_brass'], seg=16)]; [setattr(q, 'parent', s.dial) for q in P]
        # градусник на стене
        X, Y, Z = TX, YB - .012, 1.02; s.gz = Z; box('gb', (X - .040, Y - .008, Z), (X + .040, Y + .012, Z + .36), pbr('k_gr', 'plywood', .5, (.95, .72, .46), .15), .010); box('gw', (X - .028, Y - .0095, Z + .05), (X + .028, Y - .006, Z + .335), wh, .003); s.gt = lambda c: Z + .075 + (c + 5) / 40 * .235; ft = bpy.data.fonts.load(os.path.join(K3, 'fonts/InterDisplay-ExtraBold.otf'), check_existing=True)
        for c in range(-5, 36, 1): L_ = .014 if c % 10 == 0 else .010 if c % 5 == 0 else .006; box('gd', (X + .006, Y - .0105, s.gt(c) - .0005), (X + .006 + L_, Y - .0092, s.gt(c) + .0005), bk)
        for c in (0, 10, 20, 30): t = bpy.data.curves.new('gn', 'FONT'); t.body = str(c); t.size = .0135; t.align_x = 'RIGHT'; t.align_y = 'CENTER'; t.font = ft; t.extrude = .0002; t.materials.append(bk); o = link(bpy.data.objects.new('gn', t)); o.location = (X - .008, Y - .0102, s.gt(c)); o.rotation_euler = (math.pi / 2, 0, 0)
        cyl('gst', (X, Y - .011, Z + .055), (X, Y - .011, Z + .325), .0042, mat('k_gls', (.75, .82, .90), .08), seg=16); rr = mat('k_spirt', (.75, .01, .01), .25, emit=(1, .03, .01), es=.9); cyl('gsh', (X, Y - .013, Z + .052), (X, Y - .0131, Z + .0521), .001, rr); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=14, radius=.0088); me = bpy.data.meshes.new('gsr'); bm.to_mesh(me); bm.free(); me.materials.append(rr); o = link(bpy.data.objects.new('gsr', me)); o.location = (X, Y - .013, Z + .056); s.st = cyl('gsp', (0, 0, 0), (0, 0, 1), .0033, rr, seg=14); s.st.location = (X, Y - .0135, Z + .056)

    def deti(s):
        s.H, s.W, s.KR = [], [], []; e, _ = own(glb, 'jacket'); p, sz = pivot(e, 'KUR0'); s.jz = sz; im = next(n.image for o in e.children_recursive if o.type == 'MESH' for m in o.data.materials for n in m.node_tree.nodes if n.type == 'TEX_IMAGE'); k = .66 / sz[2]
        def kurtka(name, img, src=None):
            """копия куртки со своей раскраской"""
            r = link(bpy.data.objects.new(name, None)); md = {}
            for o in e.children_recursive:
                if o.type != 'MESH': continue
                c = o.copy(); c.data = o.data.copy(); link(c); c.parent = r; c.matrix_parent_inverse = Matrix(); c.matrix_basis = p.matrix_world.inverted() @ o.matrix_world
                for i, m in enumerate(c.data.materials):
                    if m.name not in md: q = m.copy(); [setattr(n, 'image', img) for n in q.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image == im]; bs = next((n for n in q.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None); md[m.name] = q; bs and (setattr(bs.inputs['Roughness'], 'default_value', .75) if not bs.inputs['Roughness'].links else None)
                    c.data.materials[i] = md[m.name]
            r.scale = (k,) * 3; return r
        bpy.context.view_layer.update(); I = [tint(im, 'kur_a'), tint(im, 'kur_b', cloth=(.62, .13, .08))]; hat = [(.80, .20, .10), (.95, .80, .50)]; hr = [(.030, .013, .006), (.115, .055, .020)]
        for i, (x, sd) in enumerate(((-.05, -1), (.74, 1))):
            j = kurtka(f'KUR{i + 1}', I[i]); j.location = (x + .015 * sd, 1.42, .735); j.rotation_mode = 'XYZ'; j.rotation_euler = (math.radians(86), math.radians(14 * sd), math.radians(180 + 7 * sd)); s.H.append(j); h = kurtka(f'KRU{i + 1}', I[i]); h.location = (1.93 + .33 * i, YB - .17, 1.37); h.rotation_euler = (0, 0, math.radians(6 * sd)); h.scale = (k * .92,) * 3; s.KR.append(h)
        for o in list(e.children_recursive) + [e, p]: bpy.data.objects.remove(o, do_unlink=True)
        for i, (x, sd) in enumerate(((-.05, -1), (.74, 1))):
            e, _ = own(glb, 'hair2'); p, sz = pivot(e, 'VOL%d' % i); p.scale = (.235 / sz[2],) * 3; m = mat('k_hair%d' % i, hr[i], .42); nt = m.node_tree; N, K = nt.nodes, nt.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 34; t.inputs['Detail'].default_value = 5; tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (9, 9, .8); K.new(tc.outputs['Generated'], mp.inputs[0]); K.new(mp.outputs[0], t.inputs['Vector']); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .01; K.new(t.outputs['Fac'], bp.inputs['Height']); K.new(bp.outputs[0], b.inputs['Normal'])
            for o in e.children_recursive:
                if o.type == 'MESH': o.data.materials.clear(); o.data.materials.append(m)
            g = cloudhead(x, m); p.rotation_mode = 'XYZ'; p.location = (x + .01 * sd, 1.60, .745); p.rotation_euler = (math.radians(98), math.radians(32 * sd), math.radians(180 + 10 * sd)); s.W += [p, g]
        s.sobaka()
        s.breath = cloud('par', s.disk()); s.pq = np.random.default_rng(4).random((150, 6))

    def sobaka(s):
        """спящая собака между детьми: вырезаем её из скана с простынёй по контуру и кладём на одеяло"""
        e, _ = own(glb, 'dog'); o = next(q for q in e.children_recursive if q.type == 'MESH'); me = o.data.copy(); [bpy.data.objects.remove(q, do_unlink=True) for q in [*e.children_recursive, e]]; o = link(bpy.data.objects.new('SOB', me)); P = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); u = int(np.argmin(np.ptp(P, 0))); a, b = [i for i in range(3) if i != u]; lo = P.min(0); L = (P - lo) / np.ptp(P, 0); m = np.any((L[:, [a, b]] < .08) | (L[:, [a, b]] > .92), 1); A_ = np.c_[P[:, a], P[:, b], np.ones(len(P))]; k = np.linalg.lstsq(A_[m], P[m, u], rcond=None)[0]; h = P[:, u] - A_ @ k; h = h if h.max() > -h.min() else -h
        X, Y = (P[:, a] - lo[a]) * 500 / .902, (P[:, b] - lo[b]) * 500 / .902; G = [(128, 348), (126, 288), (150, 218), (166, 186), (232, 178), (272, 140), (268, 118), (258, 88), (290, 78), (300, 34), (345, 26), (394, 52), (412, 120), (424, 190), (402, 262), (340, 312), (235, 328)]; ins = np.zeros(len(P), bool)
        for i in range(len(G)): (x0, y0), (x1, y1) = G[i], G[i - 1]; ins ^= ((y0 > Y) != (y1 > Y)) & (X < (x1 - x0) * (Y - y0) / (y1 - y0 + 1e-9) + x0)
        x, y = (X - 270) / 500 * .902 * 1.05, (Y - 190) / 500 * .902 * 1.05; r = math.radians(64); x, y = x * math.cos(r) - y * math.sin(r), x * math.sin(r) + y * math.cos(r); D = np.load(f'{DATA}/odeyalo_teplo.npz')['teplo'].astype(np.float32).reshape(-1, 3); cx, cy = .345, .98; near = D[np.hypot(D[:, 0] - cx, D[:, 1] - cy) < .16]; z0 = float(np.median(near[:, 2])); me.vertices.foreach_set('co', np.stack([cx + x, cy + y, z0 + .012 + h * 1.05], -1).astype(np.float32).ravel()); bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not ins[v.index]], context='VERTS'); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); [setattr(f, 'smooth', True) for f in bm.faces]; bm.to_mesh(me); bm.free(); s.W.append(o); print('SOB', len(me.vertices), round(z0, 3))
        im = next(n.image for m in me.materials for n in m.node_tree.nodes if n.type == 'TEX_IMAGE'); m = mat('k_dog', (1, 1, 1), .85); N, K = m.node_tree.nodes, m.node_tree.links; tx = N.new('ShaderNodeTexImage'); tx.image = im; mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[7].default_value = (.95, .90, .82, 1); K.new(tx.outputs[0], mx.inputs[6]); K.new(mx.outputs[2], N['Principled BSDF'].inputs['Base Color']); me.materials.clear(); me.materials.append(m)

    @staticmethod
    def disk():
        """мягкий кружок: к краю сходит на нет"""
        k, h = 24, 6; Vv = [(0, 0, 0)] + [(math.cos(a) * j / h, math.sin(a) * j / h, 0) for j in range(1, h + 1) for a in np.linspace(0, 2 * math.pi, k, endpoint=False)]; F = [(0, 1 + i, 1 + (i + 1) % k) for i in range(k)] + [(1 + (j - 1) * k + i, 1 + j * k + i, 1 + j * k + (i + 1) % k, 1 + (j - 1) * k + (i + 1) % k) for j in range(1, h) for i in range(k)]; o = mesh('PARD', Vv, F, flat('k_par', (.55, .68, .92), .045, .55, 'a')); attr(o, 'a', [1.] + [(1 - (j / h) ** 2) ** 2 for j in range(1, h + 1) for _ in range(k)]); [c.objects.unlink(o) for c in list(o.users_collection)]; coll('PROTO').objects.link(o); return o

    def svet(s):
        x, y = s.cd; s.cl = light('svecha', 'POINT', (x, y - .01, s.zt + .20), 5, (1, .50, .16), .018); s.fil = light('kfil', 'AREA', (-.9, -1.0, 2.4), 0, (1, .66, .38), 1.6, (.9, 1.6, .8)); s.fi2 = light('kfi2', 'AREA', (1.5, -1.0, 2.35), 0, (1, .64, .34), 1.2, (2.0, 1.8, 1.0)); (a, b), (c, e) = s.win; s.ml = light('kmoon', 'AREA', ((a + b) / 2, YB - .16, (c + e) / 2 + .1), 20, (.36, .56, 1), 1.1, (.35, .5, .4)); s.ml2 = light('kmoon2', 'AREA', (-1.3, -.9, 2.5), 6, (.30, .48, 1), 1.8, (.1, 1.5, .5)); [setattr(l, a, False) for l in (s.fil, s.fi2, s.ml, s.ml2) for a in ('visible_camera', 'visible_glossy')]; s.rl = light('kred', 'AREA', (TX + .02, 1.45, 1.35), .35, (1, .75, .5), .25, (TX, YB, 1.2)); s.rl.visible_camera = False

    def set(s, warm, t=0., c=None, hh=0., frost=.5):
        """warm 0/1 — первый/второй дом, c — градусы на стене, hh — часы (0..12), frost — иней 0..1"""
        c = (21.5 if warm else 12.) if c is None else c; [hide(o, bool(warm)) for o in s.H]; [hide(o, not warm) for o in s.W + s.KR]; hide(s.od['teplo'], not warm); hide(s.od['holod'], bool(warm)); s.st.scale = (1, 1, s.gt(c) - s.gz - .056); s.hh.rotation_euler = (0, hh / 12 * 2 * math.pi, 0); s.mh.rotation_euler = (0, hh * 2 * math.pi, 0); s.iv.outputs[0].default_value = -.35 if warm else -.25 + 1.35 * frost
        fk = 1 + .10 * math.sin(t * 13) + .07 * math.sin(t * 23.7 + 1); s.fl.scale = (1, 1, .94 + .10 * math.sin(t * 11)); s.fl.rotation_euler = (.05 * math.sin(t * 5), .06 * math.sin(t * 7.3), 0); s.cl.data.energy = (17 if warm else 3.4) * fk; s.fil.data.energy = 82 if warm else 0; s.fi2.data.energy = 34 if warm else 0; s.ml.data.energy = 8 if warm else 15; s.ml2.data.energy = 2.0 if warm else 11
        # пар изо рта: только в холодной комнате
        if warm: s.breath.hide_render = True
        else:
            s.breath.hide_render = False; q = s.pq; n = len(q); cr = np.array(bpy.context.scene.camera.rotation_euler) if bpy.context.scene.camera else np.zeros(3); who = (np.arange(n) % 2); per = 3.0; ph_ = (t / per + who * .45) % 1; u = np.clip((ph_ - q[:, 0] * .34) / .60, 0, 1); x = np.where(who == 0, -.05 - .02, .74 - .10); X_ = x + np.where(who == 0, 1, -1) * (.02 + .09 * u) + (q[:, 1] - .5) * (.03 + .22 * u) + .03 * np.sin(u * 5 + q[:, 4] * 6); P = np.stack([X_, 1.80 + (q[:, 2] - .5) * (.03 + .10 * u), .84 + .05 * q[:, 3] + .36 * u ** .8], -1); r = (.018 + .080 * u) * np.clip(u * 8, 0, 1) * np.clip((1 - u) * 1.6, 0, 1) ** .6; fill_cloud(s.breath, P, r, np.tile(cr, (n, 1)))


def cloudhead(x, m):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=20, radius=1); [setattr(f, 'smooth', True) for f in bm.faces]; me = bpy.data.meshes.new('golova'); bm.to_mesh(me); bm.free(); me.materials.append(m); o = link(bpy.data.objects.new('golova', me)); o.location = (x, 1.58, .715); o.scale = (.070, .085, .070); return o
