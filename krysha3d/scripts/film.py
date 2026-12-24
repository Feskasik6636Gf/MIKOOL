"""Ролик: сцены по кадрам. blender -b --python scripts/film.py -- --frames 0-39 --res 100 --spp 64 --out out/frames"""
import sys, os, time, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from house import *; from setup import *; from gear import *

SHOTS = [('A', 0, 40), ('B', 40, 112), ('C', 112, 183), ('D', 183, 230), ('E', 230, 271), ('F', 271, 326)]
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))
ease = lambda a, b, x: 1 - (1 - min(1, max(0, (x - a) / (b - a)))) ** 3


def path(keys):
    """ключи (кадр, позиция, цель, фокусное): гладкая кривая Эрмита, камера никогда не стоит"""
    F = np.array([k[0] for k in keys], float); Q = np.array([[*k[1], *k[2], k[3], *(k[4:5] or (0,))] for k in keys], float); m = np.gradient(Q, F, axis=0) if len(F) > 2 else np.repeat((Q[1:] - Q[:1]) / (F[1] - F[0]), 2, 0)
    def at(f):
        i = int(np.clip(np.searchsorted(F, f, 'right') - 1, 0, len(F) - 2)); h = F[i + 1] - F[i]; t = (f - F[i]) / h
        if t < 0 or t > 1: j = 0 if t < 0 else -1; return Q[j] + m[j] * (f - F[j])
        return (2 * t ** 3 - 3 * t * t + 1) * Q[i] + (t ** 3 - 2 * t * t + t) * h * m[i] + (-2 * t ** 3 + 3 * t * t) * Q[i + 1] + (t ** 3 - t * t) * h * m[i + 1]
    return at


def bake(cam, at, a, b, dof=None):
    cam.rotation_mode = 'QUATERNION'; pr = None
    for f in range(a - 1, b + 2):
        q = at(f); look(cam, q[:3], q[3:6], q[7]); 
        if pr is not None and pr.dot(cam.rotation_quaternion) < 0: cam.rotation_quaternion.negate()
        pr = cam.rotation_quaternion.copy(); cam.data.lens = q[6]
        for p in ('location', 'rotation_quaternion'): cam.keyframe_insert(p, frame=f)
        cam.data.keyframe_insert('lens', frame=f)
        if dof: cam.data.dof.use_dof = True; cam.data.dof.focus_distance = dof[0](f, V(q[:3]), V(q[3:6])); cam.data.dof.aperture_fstop = dof[1]; cam.data.dof.keyframe_insert('focus_distance', frame=f)


# ---------------------------------------------------------------- A: образец
def block_points(sz, st, cut=True, seed=0):
    """точки по поверхности куска: грани с неровностями и сколотый угол; возвращает точки и нормали"""
    rng = np.random.default_rng(seed); out, nr = [], []
    for ax in range(3):
        for sg in (-1, 1):
            u, v = [i for i in range(3) if i != ax]; a = np.arange(-sz[u] / 2, sz[u] / 2, st); b = np.arange(-sz[v] / 2, sz[v] / 2, st); A_, B_ = np.meshgrid(a, b); n = A_.size
            p = np.zeros((n, 3)); p[:, u] = A_.ravel() + rng.uniform(-.42, .42, n) * st; p[:, v] = B_.ravel() + rng.uniform(-.42, .42, n) * st; p[:, ax] = sg * sz[ax] / 2; m = np.zeros((n, 3)); m[:, ax] = sg; out.append(p); nr.append(m)
    p, m = np.vstack(out), np.vstack(nr)
    if cut:
        for c, nn in (((sz[0] * .5, -sz[1] * .5, sz[2] * .5), (.62, -.55, .56)), ((-sz[0] * .5, -sz[1] * .5, -sz[2] * .5), (-.7, -.5, -.5))):
            nn = np.array(nn) / np.linalg.norm(nn); d0 = np.array(c) @ nn - (.075 if nn[2] > 0 else .035); w = np.array([noise.noise(V(q * 26)) * .010 + noise.noise(V(q * 70)) * .005 for q in p]); d = p @ nn - d0 + w; k = d > 0; p[k] -= nn * d[k][:, None]; m[k] = nn
    w = np.array([noise.noise(V(q * 40)) for q in p]); p -= m * (.0016 + .0022 * w)[:, None]; return p, m


def shot_A():
    night_world((.010, .024, .075), (.001, .002, .008), 1.0); sz = (.40, .26, .20); rng = np.random.default_rng(2)
    p, m = block_points(sz, .0066); n = len(p); r = rng.uniform(.0022, .0036, n) * (1 + .5 * (rng.random(n) > .88)); p -= m * r[:, None] * rng.uniform(.25, 1.0, n)[:, None]; p2, m2 = block_points(sz, .0048, seed=5); p2 -= m2 * .0030; r2 = rng.uniform(.0014, .0022, len(p2))
    root = link(bpy.data.objects.new('ROOT', None)); body = []
    core = mesh('core', [], [], psb_mix('psb_core', False, 260)); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=40, use_grid_fill=True)
    cn = [((.2, -.13, .1), (.62, -.55, .56), .075), ((-.2, -.13, -.1), (-.7, -.5, -.5), .035)]
    for v in bm.verts:
        q = V([v.co[i] * (sz[i] - .0062) for i in range(3)])
        for c, nn, dd in cn:
            nn = V(nn).normalized(); d = q.dot(nn) - (V(c).dot(nn) - dd - .0028) + noise.noise(q * 26) * .010 + noise.noise(q * 70) * .005
            if d > 0: q -= nn * d
        v.co = q
    bm.to_mesh(core.data); bm.free(); core.parent = root
    c1, c2 = cloud('b1'), cloud('b2'); c1.parent = c2.parent = root; fill_cloud(c2, p2, r2)
    # прилетающие гранулы
    t0 = 1 + 15 * np.clip((p[:, 0] / sz[0] + .5) * .7 + rng.random(n) * .5, 0, 1); far = m * rng.uniform(.12, .75, n)[:, None] + rng.normal(size=(n, 3)) * .16 + np.array((0, -.05, .08)); spin = rng.normal(size=(n, 3)); fly = rng.random(n) < .30
    # россыпь на мокром тёмном полу и гранулы в воздухе
    fl = pbr('floor', 'concrete_floor_worn_001', .9, (.10, .13, .20), .12, .35, .05); mesh('fl', [(-6, -6, -.215), (6, -6, -.215), (6, 6, -.215), (-6, 6, -.215)], [(0, 1, 2, 3)], fl)
    k = 1900; a = rng.uniform(0, 6.283, k); q = rng.gamma(1.9, .30, k); rr = rng.uniform(.0022, .0045, k); x, y = q * np.cos(a), q * np.sin(a) * .8; c = cloud('fl'); fill_cloud(c, np.stack([x, y, -.215 + rr * .8], -1), rr)
    fc = cloud('air'); K = 260; fp = rng.uniform((-.75, -.55, -.2), (.75, .8, .65), (K, 3)); fp = fp[(np.abs(fp[:, 0]) > .27) | (np.abs(fp[:, 1]) > .2) | (np.abs(fp[:, 2]) > .17)]; fr = rng.uniform(.0018, .0048, len(fp)); fv = rng.normal(size=(len(fp), 3)) * .05 + np.array((0, 0, .05))
    light('key', 'AREA', (-.9, -1.2, 1.3), 13, (.80, .88, 1), .5, (0, 0, 0)); light('rimb', 'AREA', (1.1, 1.1, .7), 60, (.16, .38, 1), .7, (0, 0, 0)); light('riml', 'AREA', (-1.3, .9, .4), 38, (.18, .42, 1), .6, (0, 0, 0)); light('org', 'AREA', (1.35, -.35, .05), 4.5, (1, .36, .08), .35, (0, 0, 0))
    sw = light('sweep', 'AREA', (0, -1, .9), 7, (1, .95, .88), .12, (0, 0, 0))
    # светящийся синий задник
    b = mesh('back', [(-5, 4, -1), (5, 4, -1), (5, 4, 5), (-5, 4, 5)], [(0, 1, 2, 3)], None or mat('bk', (0, 0, 0), 1)); nt, bs = nodes(b.data.materials[0]); N, K_ = nt.nodes, nt.links; tc = N.new('ShaderNodeTexCoord'); gr = N.new('ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'; mp = N.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (0, -4 / 3.4, -.55 / 3.4); mp.inputs['Scale'].default_value = (1 / 3.4,) * 3; K_.new(tc.outputs['Object'], mp.inputs[0]); K_.new(mp.outputs[0], gr.inputs[0]); cr = N.new('ShaderNodeValToRGB'); K_.new(gr.outputs[0], cr.inputs[0]); e = cr.color_ramp.elements; e[0].color = (.0008, .0016, .006, 1); e[1].color = (.0075, .022, .092, 1); K_.new(cr.outputs[0], bs.inputs['Emission Color']); bs.inputs['Emission Strength'].default_value = 1
    cam = camera(50); at = path([(0, (.52, -1.02, .30), (.0, 0, .02), 44, .10), (14, (.10, -1.22, .28), (0, 0, .035), 46, .03), (40, (-.40, -1.10, .16), (0, 0, .045), 50, -.02)]); bake(cam, at, 0, 40, (lambda f, p_, t_: (p_ - t_).length - .12, 5.6))
    def up(f):
        s = np.clip((f - t0) / 9.0, 0, 1); s = 1 - (1 - s) ** 3; s = np.where(fly, s, 1); d = (1 - s)[:, None]; sw_ = np.cross(far, (0, 0, 1.0)) * d * .8; fill_cloud(c1, p + far * d + sw_ * d, r, spin * d * 3); fill_cloud(fc, fp + fv * f / 12, fr); root.rotation_euler = (math.radians(4), math.radians(-5), math.radians(16 - f * .75)); root.location = (0, 0, .012 * math.sin(f / 9)); x = -1.1 + f / 40 * 2.4; sw.location = (x, -.8, .75); sw.rotation_euler = (V((0, 0, 0)) - V(sw.location)).to_track_quat('-Z', 'Y').to_euler()
    render_kw = dict(fog=None, exposure=.55, bloom=.25); return cam, up, render_kw


# ---------------------------------------------------------------- дом и стройка
WL = V((4.35, .75, TOP + .42)); WR = math.radians(168)
PX = V((3.2, -6.35, .012))


def world_house(gear=True, near=True):
    sky(); house(); yard(grass=near); city()
    kz, _ = glb('kamaz'); put(kz, (9.75, .3, .01), .03, .96); cc, _ = ph('covered_car'); put(cc, (-10.2, 2.2, -.02), .15)
    # прожекторы на заднем парапете и на трубе
    for x, y, z, tx, ty in ((-4.7, 4.28, TOP + PAR + .035, -.5, -1), (5.0, 4.28, TOP + PAR + .035, 2, -1)):
        fl, _ = ph('flood_lights', lambda n: 'standing_double_c' in n) if 'FLD' not in bpy.data.objects else (dup(bpy.data.objects['FLD'], (0, 0, 0)), 0)
        if 'FLD' not in bpy.data.objects: fl.name = 'FLD'
        put(fl, (x, y - .32, TOP), 0, 1.25)
        d = (V((tx, ty, TOP)) - V((x, y - .4, TOP + 1.85))).normalized(); light('fls', 'SPOT', V((x, y - .4, TOP + 1.85)) + d * .15, 420, (1, .83, .62), .12, (tx, ty, TOP), spot_size=2.1, spot_blend=.7)
        for sx in (-.27, .27): q = box('flg', (x + sx * 1.25 - .11, y - .52, TOP + 1.76), (x + sx * 1.25 + .11, y - .5, TOP + 1.92), mat('flm', (1, .9, .75), .5, emit=(1, .86, .64), es=30)); q.visible_shadow = False
    light('kf', 'AREA', (-9, -15, 16), 1000, (.62, .76, 1), 6, (0, -1, 5)); light('kr', 'AREA', (15, -9, 12), 700, (.42, .60, 1), 5, (2, 0, 5))
    # направляющие-маяки, доски
    wd = pbr('board', 'rough_wood', 1.3, (1.25, 1.05, .85), .5); st = mat('steel', (.6, .62, .65), .25, 1); G = {}
    if gear:
        L_ = [multi('board', [((3.0, .1, TOP + .36), (5.55, .36, TOP + .41)), ((3.02, .38, TOP + .36), (5.6, .64, TOP + .41)), ((2.96, .66, TOP + .362), (5.58, .92, TOP + .412)), ((3.0, .94, TOP + .36), (5.6, 1.2, TOP + .41)), ((3.03, 1.22, TOP + .361), (5.57, 1.48, TOP + .411)), ((2.98, 1.5, TOP + .36), (5.6, 1.78, TOP + .41))], wd, .004), multi('beam', [((x, .0, TOP), (x + .1, 1.86, TOP + .36)) for x in (3.2, 4.3, 5.4)], wd, .004)]
        w = Worker(); nz = Nozzle(); hs = Hose('hose'); sr = Stream(); G.update(w=w, nz=nz, hs=hs, sr=sr, board=L_)
        pump(PX); bags((.55, -7.5, .012), rz=.15); bags((7.9, -7.6, .012), (2, 4), -.3); bigbag((8.9, -6.2, .012), 1.0, 1); bigbag((10.0, -7.0, .012), 1.05, 5); bigbag((9.8, -5.6, .012), .95, 9)
        g, _ = ph('portable_generator'); put(g, (6.9, -5.4, .012), .5); b, _ = ph('wooden_bucket_01'); put(b, (5.0, -7.5, .012), 0); c, _ = ph('tool_cart'); put(c, (-1.9, -6.9, .012), .4); j, _ = ph('metal_jerrycan'); put(j, (7.6, -5.0, .012), 2)
        w2 = Worker('worker2', ('732b83eb', '9c16314a', '1300a5ad', '191ddf78', '721cbc17', '992f8f94', '7453048f', 'b2fda865', 'd9b1c859')); w2.pose((1.6, -7.95, .012), math.radians(150)); G['w2'] = w2
        cyl('cable', (0, 0, -9), (0, 0, -8.9), .01, st); tube('cab', [(6.7, -5.5, .2), (6.2, -6.1, .025), (5.2, -6.0, .02), (4.4, -7.2, .025), (3.0, -7.4, .03), (1.6, -7.1, .3)], .012, mat('black', (.015, .016, .02), .4, .4))
        multi('saddle', [((5.42, -4.86, TOP + PAR + .034), (5.78, -4.1, TOP + PAR + .07))], wd, .006)
    G['mass'] = Mass(); return G


def hose_set(G, f, tw):
    t = f / 30; w = G['w']; w.pose(WL, WR, tw, .05 + .02 * math.sin(t * 5)); a, b = w.w(HAND_L), w.w(HAND_R); d = (b - a).normalized(); d.z -= .80; d.normalize(); tip = G['nz'].set(b - d * .12, b + d); back = a - d * .35 + V((0, 0, -.03)); s = math.sin(t * 9) * .006
    # от насоса по земле, вверх по стене, через парапет, по крыше к рабочему
    K = [PX + V(q) for q in ((.96, -.563, .63), (1.28, -.56, .60), (1.75, -.68, .22), (2.3, -.98, .055), (3.0, -.98, .055), (3.55, -.45, .055), (3.4, .25, .055), (2.75, .55, .07), (2.42, .92, .16), (2.4, 1.42, .75))]
    K += [V((5.6, -4.76 + s, 2.0)), V((5.6, -4.76 - s, 3.0)), V((5.6, -4.79, 4.4)), V((5.6, -4.79 + s, 5.8)), V((5.6, -4.79, 6.75)), V((5.6, -4.58, 7.13)), V((5.6, -4.12, 7.13)), V((5.58, -3.75, 6.95)), V((5.4, -3.2, TOP + .42)), V((5.1, -2.2, TOP + .34)), V((5.2, -1.0, TOP + .36)), V((5.42, .0, TOP + .47)), V((5.46, .75, TOP + .6)), back + V((.22, .12, -.22)), back, a, a.lerp(b, .5), b]
    G['hs'].set(K, t); return tip, d


def land_of(G, f):
    """куда бьёт струя: рабочий водит соплом туда-сюда"""
    t = f / 30; tw = .26 * math.sin(t * 1.9 + .4) + .03 * math.sin(t * 4.7); tip, d = hose_set(G, f, tw); h = V((d.x, d.y, 0)).normalized(); r = 1.08 + .07 * math.sin(t * 2.1); return tip, (tip.x + h.x * r, tip.y + h.y * r)


def shot_house(k):
    G = world_house(k in 'CDB', True); M = G['mass']; hide = lambda o, v=True: (setattr(o, 'hide_render', v), [setattr(c, 'hide_render', v) for c in o.children_recursive])
    kw = dict(fog=(17, 80, .93), exposure=.75, bloom=.35); dof = None
    if k == 'B':
        at = path([(40, (-12.5, -15.5, 2.3), (-1.6, -1.5, 4.4), 25, -.06), (62, (-6.5, -18.0, 6.2), (-.5, -1, 4.3), 26, -.02), (90, (7.0, -17.0, 11.2), (.3, -.4, 4.5), 27, .02), (112, (12.0, -13.2, 13.0), (.4, 0, 4.7), 27.5, .03)])
        def up(f): tip, l = land_of(G, f); H = M.h(1.7, l, f / 30); M.set(H); G['sr'].set(tip, (*l, TOP + M.at(*l)), f / 30)
    if k == 'C':
        at = path([(112, (8.0, -11.7, 2.15), (3.45, -6.3, 1.35), 27, .03), (130, (7.2, -11.5, 1.6), (3.45, -6.2, 1.5), 28, .01), (143, (7.4, -11.1, 2.3), (4.3, -5.4, 2.5), 28, 0), (152, (7.9, -9.9, 6.6), (4.4, -3.2, 5.6), 27, -.03), (162, (6.6, -6.6, 9.5), (3.0, .3, 7.2), 27, .0), (183, (4.4, -5.7, 8.7), (3.15, .5, 7.25), 28, .02)])
        def up(f): tip, l = land_of(G, f); H = M.h(l[0] - .25 + (f - 112) * .004, l, f / 30); M.set(H); G['sr'].set(tip, (*l, TOP + M.at(*l)), f / 30)
    if k == 'D':
        at = path([(183, (5.6, -6.8, 10.2), (2.3, .2, 6.9), 27, .04), (200, (5.2, -9.4, 13.2), (1.0, 0, 6.6), 26, .02), (230, (1.2, -12.2, 16.2), (0, .1, 6.3), 26, -.03)])
        def up(f): tip, l = land_of(G, f); H = M.h(2.55 + 5.2 * sm(183, 232, f), l if f < 226 else None, f / 30); M.set(H); G['sr'].set(tip, (*l, TOP + M.at(*l)), f / 30)
    if k == 'E':                                                         # сетка швов, как у плит утеплителя, — и луч её стирает
        z = TOP + H0; H = M.h(99, None) + .003 * M.n2; M.set(H)
        at = path([(230, (-3.9, -6.3, z + 3.5), (-1.7, -.9, z - .25), 25, .09), (246, (-2.6, -6.0, z + 3.0), (-.5, -.5, z - .1), 26, .03), (271, (-.2, -5.5, z + 2.45), (1.1, .1, z + .05), 27, -.04)])
        bx = []; zz = z + .010
        for r, y in enumerate(np.arange(Y0 + .6, Y1 - .1, .6)): bx.append(((X0 + .02, y - .011, zz), (X1 - .02, y + .011, zz + .003)))
        for r, y in enumerate(np.arange(Y0, Y1 - .1, .6)):
            for x in np.arange(X0 + (1.2 if r % 2 else .6), X1, 1.2): bx.append(((x - .011, y + .011, zz), (x + .011, min(y + .589, Y1), zz + .003)))
        m = bpy.data.materials.new('seam'); m.use_nodes = True; N, K = m.node_tree.nodes, m.node_tree.links; N.clear(); o = N.new('ShaderNodeOutputMaterial'); mx = N.new('ShaderNodeMixShader'); tr = N.new('ShaderNodeBsdfTransparent'); em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = (1, .20, .02, 1); g = N.new('ShaderNodeNewGeometry'); sx_ = N.new('ShaderNodeSeparateXYZ'); K.new(g.outputs['Position'], sx_.inputs[0])
        d = N.new('ShaderNodeMath'); d.operation = 'SUBTRACT'; K.new(sx_.outputs[0], d.inputs[0]); mr = N.new('ShaderNodeMapRange'); K.new(d.outputs[0], mr.inputs[0]); mr.inputs[1].default_value = 0; mr.inputs[2].default_value = .25; fa = N.new('ShaderNodeMath'); fa.operation = 'MULTIPLY'; K.new(mr.outputs[0], fa.inputs[0]); K.new(fa.outputs[0], mx.inputs[0]); hot = N.new('ShaderNodeMapRange'); K.new(d.outputs[0], hot.inputs[0]); hot.inputs[1].default_value = .1; hot.inputs[2].default_value = .9; hot.inputs[3].default_value = 14; hot.inputs[4].default_value = 2.6; K.new(hot.outputs[0], em.inputs[1]); K.new(tr.outputs[0], mx.inputs[1]); K.new(em.outputs[0], mx.inputs[2]); K.new(mx.outputs[0], o.inputs[0]); q_ = multi('seams3', bx, m); q_.visible_shadow = False
        s1 = light('sw', 'AREA', (0, 0, z + .8), 260, (1, .72, .42), 1, (0, 0, z)); kw = dict(kw, shutter=.14); s1.data.shape = 'RECTANGLE'; s1.data.size = .12; s1.data.size_y = 9; [setattr(bpy.data.objects[q].data, 'energy', bpy.data.objects[q].data.energy * g_) for q, g_ in (('kf', .30), ('kr', .5), ('moon', .45))]
        def up(f): x = -5.6 + 11.6 * sm(238, 266, f); d.inputs[1].default_value = x; fa.inputs[1].default_value = sm(229, 234, f); s1.location = (x, 0, z + .75); s1.rotation_euler = (0, math.radians(-28), 0); s1.data.energy = 260 * sm(233, 240, f)
    if k == 'F':
        kw = dict(kw, shutter=.12); z = TOP + H0; H = M.h(99, None) + .0035 * M.n2; cx, cy, sx, sy = .2, -.7, 1.0, .68; H[(np.abs(M.X - cx) < sx) & (np.abs(M.Y - cy) < sy)] = -.03; M.set(H)
        e = link(bpy.data.objects.new('PIE', None)); ob = [box('rc', (-sx, -sy, 0), (sx, sy, .2), pbr('pconc', 'concrete_floor_02', 1.6, (.9, .95, 1.05), .5, 1, 0, .72, (.30, .32, .35)), .006), box('pr', (-sx, -sy, .2), (sx, sy, .206), mat('black', (.015, .016, .02), .4, .4)), box('ps', (-sx, -sy, .206), (sx, sy, .206 + H0), psb_mix('psb_dry', False, 150)), box('mb', (-sx, -sy, .206 + H0), (sx, sy, .218 + H0), pbr('bit', 'bitumen', 1.4, (.8, .85, 1), .5), .002)]
        rs = [cyl('rb', (-sx - .035, y, .1), (sx + .035, y, .1), .008, mat('rebar', (.28, .16, .10), .6, .8)) for y in np.arange(-sy + .12, sy, .22)] + [cyl('rb', (x, -sy - .035, .117), (x, sy + .035, .117), .008, mat('rebar')) for x in np.arange(-sx + .12, sx, .22)]
        rng = np.random.default_rng(6); P = []
        for ax, sg, w_ in (('y', -1, sx), ('x', 1, sy), ('x', -1, sy), ('y', 1, sx)):
            a = np.arange(-w_, w_, .0085); b = np.arange(.21, .204 + H0, .0085); A_, B_ = np.meshgrid(a, b); n = A_.size; u = A_.ravel() + rng.uniform(-.4, .4, n) * .0085; q = B_.ravel() + rng.uniform(-.4, .4, n) * .0085; o = np.full(n, sg * (sy if ax == 'y' else sx)); P.append(np.stack([u, o, q] if ax == 'y' else [o, u, q], -1))
        P = np.vstack(P); c = cloud('pb'); fill_cloud(c, P, rng.uniform(.0035, .0062, len(P)))
        for o in ob + rs + [c]: o.parent = e
        [setattr(bpy.data.objects[q].data, 'energy', bpy.data.objects[q].data.energy * g) for q, g in (('kf', .35), ('kr', .35), ('moon', .4))]; light('pk', 'AREA', (-1.8, -4.9, 9.4), 110, (.86, .92, 1), .9, (.2, -.7, 7.6)); light('pr', 'AREA', (3.4, 1.4, 9.2), 200, (.22, .44, 1), 1.0, (.2, -.7, 7.6)); light('po', 'AREA', (3.0, -3.4, 7.3), 14, (1, .5, .18), .7, (.2, -.7, 7.6))
        at = path([(271, (2.5, -4.3, 8.5), (.2, -.8, 7.0), 27, -.06), (284, (1.6, -4.6, 8.65), (.2, -.75, 7.6), 27, -.01), (300, (.75, -4.6, 8.5), (.2, -.7, 7.85), 28, .02)])
        hp = box('hot', (cx - sx + .02, cy - sy + .02, TOP + .003), (cx + sx - .02, cy + sy - .02, TOP + .008), mat('hotm', (0, 0, 0), .9, emit=(1, .15, .008), es=0)); hp.hide_render = True; hl = light('hol', 'AREA', (cx, cy, TOP + .05), 0, (1, .36, .08), 1.1, (cx, cy, TOP + 3)); hl.data.shape = 'RECTANGLE'; hl.data.size, hl.data.size_y = 1.7, 1.1; hb = nodes(bpy.data.materials['hotm'])[1]; n = 900; g_ = np.random.default_rng(3); hu = g_.random((n, 3)); hv = g_.uniform(.5, 1.5, n); hr = g_.uniform(.0022, .0060, n); hc = cloud('hotp', proto_hot())
        def hot(f):
            k = sm(300, 307, f) * (1 - sm(314, 320, f)); hp.hide_render = k < .01; hb.inputs['Emission Strength'].default_value = 1.7 * k; hl.data.energy = 150 * k; z = (hu[:, 2] + hv * (f - 300) / 30 * 1.3) % 1; fill_cloud(hc, np.stack([cx + (hu[:, 0] - .5) * 1.9, cy + (hu[:, 1] - .5) * 1.25, TOP + .05 + z * 1.5], -1), hr * k * (1 - z))
        def up(f):
            hot(f) if f >= 300 else fill_cloud(hc, np.zeros((1, 3)), np.zeros(1)); pose(f)
        def pose(f):
            q = ease(270, 293, f) * (1 - sm(306, 317, f) ** 1.6); e.location = (cx, cy, TOP - .2 + 1.18 * q); e.rotation_euler = (math.radians(9 * q), math.radians(-4 * q), math.radians((4 if f < 300 else 4 * (1 - sm(306, 316, f))) + 30 * q))
    a, b = next((a, b) for n, a, b in SHOTS if n == k); cam = camera(28); bake(cam, at, a, b, dof); return cam, up, kw


def proto_hot():
    from lab import proto; return proto('HOTP', lambda b: bmesh.ops.create_icosphere(b, subdivisions=1, radius=1), mat('hotp', (0, 0, 0), .6, emit=(1, .32, .05), es=9))


def shot_new(k, a, b):
    import scenes2; at, up, kw, dof = scenes2.FN[k](); cam = camera(28); bake(cam, at, a, b, dof); return cam, up, kw


if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('--frames'); p.add_argument('--res', type=int, default=100); p.add_argument('--spp', type=int, default=64); p.add_argument('--out', default='out/frames'); p.add_argument('--threads', type=int, default=0); p.add_argument('--ext', default='png'); a = p.parse_args(sys.argv[sys.argv.index('--') + 1:])
    fr = []
    for q in a.frames.split(','): x, *y = q.split('-'); fr += range(int(x), int(y[0] if y else x) + 1)
    import scenes2; SHOTS += scenes2.MORE; os.makedirs(a.out, exist_ok=True); cur = None
    for f in fr:
        k, x, y = next(q for q in SHOTS if q[1] <= f < q[2]); t = time.time()
        if k != cur:
            bpy.ops.wm.read_factory_settings(use_empty=True); cam, up, kw = shot_A() if k == 'A' else shot_house(k) if k in 'BCDEF' else shot_new(k, x, y); render_setup(a.res, a.spp, a.threads, **kw); cur = k; print(f'BUILD {k} {time.time() - t:.1f}s', flush=True); t = time.time()
        s = bpy.context.scene; s.frame_set(f); up(f); s.render.filepath = os.path.abspath(f'{a.out}/{f:04d}.png'); bpy.ops.render.render(write_still=True); print(f'FRAME {f} {k} {time.time() - t:.1f}s', flush=True)
