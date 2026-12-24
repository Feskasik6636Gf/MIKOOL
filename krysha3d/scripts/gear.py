"""Рабочий с рукавом, насосная станция, рукав, струя, растекание массы."""
from common import *
from house import multi

NZ = (.894, .447)                      # куда смотрит сопло в системе рабочего
HAND_L, HAND_R = V((-.28, .086, 1.135)), V((.08, .265, 1.15))


def sweep(o, pts, rad, seg=14):
    """трубка по точкам: numpy, параллельный перенос"""
    P = np.asarray(pts, float); n = len(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    u = np.cross(T[0], (0, 0, 1.0)); u = u if np.linalg.norm(u) > 1e-3 else np.array((1.0, 0, 0)); u /= np.linalg.norm(u); U = np.empty_like(P)
    for i in range(n): u = u - T[i] * (u @ T[i]); u /= np.linalg.norm(u); U[i] = u
    W = np.cross(T, U); a = np.linspace(0, 2 * math.pi, seg, endpoint=False); R = np.broadcast_to(np.asarray(rad, float), (n,))
    Q = P[:, None] + R[:, None, None] * (U[:, None] * np.cos(a)[None, :, None] + W[:, None] * np.sin(a)[None, :, None])
    if len(o.data.vertices) != n * seg:
        i = np.arange(n * seg).reshape(n, seg); j = np.roll(i, -1, 1); q = np.stack([i[:-1], j[:-1], j[1:], i[1:]], -1).reshape(-1, 4); me = o.data; me.clear_geometry()
        me.vertices.add(n * seg); me.loops.add(q.size); me.polygons.add(len(q)); me.loops.foreach_set('vertex_index', q.ravel()); me.polygons.foreach_set('loop_start', np.arange(0, q.size, 4)); me.polygons.foreach_set('use_smooth', np.ones(len(q), bool)); me.vertices.foreach_set('co', Q.astype(np.float32).ravel()); me.update(calc_edges=True)
    else: o.data.vertices.foreach_set('co', Q.astype(np.float32).ravel()); o.data.update()


def spline(K, n):
    """Катмулл — Ром с равномерным шагом"""
    K = np.asarray(K, float); K = np.vstack([2 * K[0] - K[1], K, 2 * K[-1] - K[-2]]); out = []
    for i in range(1, len(K) - 2):
        t = np.linspace(0, 1, 60, endpoint=False)[:, None]; a, b, c, d = K[i - 1:i + 3]; out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    P = np.vstack(out + [K[-2][None]]); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; q = np.linspace(0, s[-1], n); return np.stack([np.interp(q, s, P[:, i]) for i in range(3)], -1), s[-1]


class Hose:
    def __init__(s, name, r=.042, col=(.62, .11, .015)):
        me = bpy.data.meshes.new(name); s.o = link(bpy.data.objects.new(name, me)); m = mat('hose', col, .42); me.materials.append(m); s.r = r
    def set(s, K, t=0.0, pulse=.16, step=.011):
        P, ln = spline(K, 40); n = int(ln / step); P, ln = spline(K, n); d = np.linspace(0, ln, n)
        rib = 1 + .055 * np.sign(np.sin(d * 2 * math.pi / .05)) * .5; pu = 1 + pulse * np.exp(-((((d - t * 5.0) % 1.5) - .75) / .13) ** 2)      # волна подачи бежит по рукаву
        sweep(s.o, P, s.r * rib * pu); return P


class Worker:
    def __init__(s, k='worker', drop=('02e8c9ea',)):
        s.e, _ = glb(k)
        for o in list(s.e.children):
            if any(d in o.name for d in drop): bpy.data.objects.remove(o, do_unlink=True)
        bpy.context.view_layer.update(); s.p = []
        for o in s.e.children:
            n = len(o.data.vertices); a = np.empty(n * 3, np.float32); o.data.vertices.foreach_get('co', a); a = a.reshape(-1, 3); M = np.array(o.matrix_basis); w = a @ M[:3, :3].T + M[:3, 3]
            o.data = o.data.copy(); o.matrix_basis = Matrix(); o.matrix_parent_inverse = Matrix(); s.p.append((o, w))
    @staticmethod
    def bend(w, tw, lean, piv=(-.13, -.12)):
        """поворот корпуса от пояса и наклон — чтобы рабочий водил соплом"""
        w = np.asarray(w, float).reshape(-1, 3); k = np.clip((w[:, 2] - .72) / .42, 0, 1); k = k * k * (3 - 2 * k); a = tw * k; x, y = w[:, 0] - piv[0], w[:, 1] - piv[1]
        X = x * np.cos(a) - y * np.sin(a); Y = x * np.sin(a) + y * np.cos(a); b = lean * k; z = w[:, 2] - .85; return np.stack([X + piv[0], Y * np.cos(b) + z * np.sin(b) + piv[1], .85 + z * np.cos(b) - Y * np.sin(b)], -1)
    def pose(s, loc, rz, tw=0., lean=0.):
        s.e.location = loc; s.e.rotation_euler = (0, 0, rz); s.tw, s.lean, s.loc, s.rz = tw, lean, V(loc), rz
        for o, w in s.p: o.data.vertices.foreach_set('co', s.bend(w, tw, lean).astype(np.float32).ravel()); o.data.update()
    def w(s, p):
        q = s.bend([tuple(p)], s.tw, s.lean)[0]; c, k = math.cos(s.rz), math.sin(s.rz); return V((c * q[0] - k * q[1], k * q[0] + c * q[1], q[2])) + s.loc


class Nozzle:
    def __init__(s):
        st = mat('steel', (.6, .62, .65), .25, 1); bl = mat('black', (.015, .016, .02), .4, .4); s.e = link(bpy.data.objects.new('NOZ', None)); P = [cyl('n1', (0, 0, -.04), (0, 0, .12), .052, st, seg=32), cyl('n2', (0, 0, .12), (0, 0, .5), .044, bl, seg=32), cyl('n3', (0, 0, .5), (0, 0, .62), .05, st, .036, 32), cyl('n4', (0, 0, .1), (0, 0, .14), .06, st, seg=6), cyl('n5', (0, 0, .47), (0, 0, .51), .056, st, seg=32), cyl('n6', (0, .04, .24), (0, .17, .22), .014, st), cyl('n7', (0, .15, .16), (0, .17, .32), .018, mat('red', (.6, .03, .02), .4))]
        for p in P: p.parent = s.e
    def set(s, a, b):
        s.e.location = a; s.e.rotation_mode = 'QUATERNION'; s.e.rotation_quaternion = (V(b) - V(a)).to_track_quat('Z', 'Y'); return V(a) + (V(b) - V(a)).normalized() * .62


def wet_bead():
    """гранула, обмазанная цементом: серее сухой"""
    o = bpy.data.objects.get('WBEAD')
    if o: return o
    o = bead_proto().copy(); o.data = o.data.copy(); o.name = 'WBEAD'; coll('PROTO').objects.link(o); m = bead_mat('bead_w', .9); e = next(n for n in m.node_tree.nodes if n.type == 'VALTORGB').color_ramp.elements; e[0].color = (.13, .14, .15, 1); e[1].color = (.62, .64, .66, 1); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .8; o.data.materials.clear(); o.data.materials.append(m); return o


class Stream:
    """густая масса из рукава: толстый комковатый жгут, гранулы сидят в цементе и не разлетаются"""
    def __init__(s, n=15000):
        me = bpy.data.meshes.new('core'); s.core = link(bpy.data.objects.new('core', me)); me.materials.append(psb_mix()); s.c = cloud('stream', wet_bead()); s.n = n; r = np.random.default_rng(1); s.u = r.random(n); s.a = r.uniform(0, 6.283, n); s.z = r.uniform(.0035, .0072, n); s.v = r.normal(size=(n, 3)); s.d = r.uniform(-.35, .55, n)
    def set(s, p0, p1, t, T=.42):
        p0, p1 = np.array(p0), np.array(p1); p1 = p1 - np.array((0, 0, .05)); vz = (p1[2] - p0[2] + 4.905 * T * T) / T; vx = (p1[:2] - p0[:2]) / T; m = 120
        def at(k): q = k * T; return np.stack([p0[0] + vx[0] * q, p0[1] + vx[1] * q, p0[2] + vz * q - 4.905 * q * q], -1)
        k = np.linspace(0, 1, m); ph = lambda f, o: np.array([noise.noise(V((i / m * f - t / T * f * .55, o, 0))) for i in range(m)]); wob = lambda o: ph(4.5, o) * .016 * k
        rad = (.050 + .016 * k + .045 * np.clip((k - .82) / .18, 0, 1) ** 2) * (1 + .42 * np.abs(ph(7, 3.1)) * 2 - .16 + .22 * ph(17, 8.3)); P0 = at(k) + np.stack([wob(1.7), wob(5.2), 0 * k], -1); sweep(s.core, P0, rad, 28)
        c = np.array(s.core.data.vertices[0].co) * 0; u = (s.u + t / T * .55) % 1; C = np.stack([np.interp(u, k, P0[:, i]) for i in range(3)], -1); R = np.interp(u, k, rad); Tn = np.stack([np.interp(u, k, np.gradient(P0, axis=0)[:, i]) for i in range(3)], -1); Tn /= np.linalg.norm(Tn, axis=1)[:, None]
        l = np.cross(Tn, (0, 0, 1.0)); l /= np.linalg.norm(l, axis=1)[:, None]; w = np.cross(l, Tn); P = C + (np.cos(s.a) * (R + s.z * s.d))[:, None] * l + (np.sin(s.a) * (R + s.z * s.d))[:, None] * w; fill_cloud(s.c, P, s.z, s.v * 3); return at


class Mass:
    """полистиролбетон на крыше: густой, как каша. Крутой округлый край, комки, горка под рукавом, сзади уже разглажено"""
    def __init__(s, st=.024):
        s.x = np.arange(X0 + .012, X1 - .01, st); s.y = np.arange(Y0 + .012, Y1 - .01, st); s.X, s.Y = np.meshgrid(s.x, s.y); s.o = grid_mesh('MASS', s.X, s.Y, psb_mix())
        def g(f, o, k=3, b=2):
            a = np.array([[noise.noise(V((x * f, y * f, o))) for x in s.x[::k]] for y in s.y[::k]]); a = np.stack([np.interp(s.x, s.x[::k], r) for r in a]); return blur(np.stack([np.interp(s.y, s.y[::k], c) for c in a.T], 1), b)
        s.n1, s.n2, s.n3 = g(1.3, 0, 4, 3), g(4.5, 7), g(8.5, 13, 2, 1); s.lump = 1 - 2.6 * np.abs(g(3.1, 21)); s.lump2 = 1 - 2.6 * np.abs(g(7.3, 33, 2, 1)); s.ny = [np.array([noise.noise(V((y * f, 5.5 * f, 9))) for y in s.y]) for f in (.55, 1.7, 4.6)]
        r = np.random.default_rng(12); s.gn = 0; s.gc = None; n = 190000; s.gu = r.random((n, 2)); s.gr = r.uniform(.0030, .0066, n); s.gv = r.normal(size=(n, 3)) * 3; s.gk = r.random(n)
    def h(s, xf, land=None, t=0.0, flat=False):
        """xf — где сейчас край (идёт от -x к +x)"""
        X, Y = s.X, s.Y; f = xf + .45 * s.ny[0] + .30 * s.ny[1] + .14 * s.ny[2]
        if land is not None: f = f + .35 * np.exp(-((s.y - land[1]) / .8) ** 2)
        d = f[:, None] - X + .085 * s.lump + .045 * s.lump2; k = np.clip(d, 0, None)
        if land is not None: r = np.hypot(X - land[0], Y - land[1]) + .06 * s.lump; k = np.maximum(k, np.clip(.62 - r, 0, None))
        H = H0 * (1 - np.exp(-k / .055)) ** .55; fresh = np.exp(-(k / 1.15) ** 2) * (1 - np.exp(-k / .05)); H = H + fresh * (.050 * s.lump + .030 * s.lump2 + .018 * s.n3) + .004 * s.n1 * (k > 0) * (1 - np.exp(-k / .3))
        if land is not None: H = H + .17 * np.exp(-(r / .33) ** 2) * (1 + .35 * s.lump + .25 * s.lump2)
        return np.where(H > .004, H, -.02)
    def set(s, H, base=TOP): set_heights(s.o, s.X, s.Y, H + base); s.H = H
    def at(s, x, y): return float(s.H[np.clip(int((y - s.y[0]) / (s.y[1] - s.y[0])), 0, len(s.y) - 1), np.clip(int((x - s.x[0]) / (s.x[1] - s.x[0])), 0, len(s.x) - 1)])
    def beads(s, c, w=(3.0, 2.6), base=TOP):
        """настоящие гранулы, утопленные в поверхности вокруг точки c"""
        if s.gc is None: s.gc = cloud('mbead', wet_bead())
        st = s.x[1] - s.x[0]; P = np.stack([c[0] + (s.gu[:, 0] * 2 - 1) * w[0], c[1] + (s.gu[:, 1] * 2 - 1) * w[1]], -1); i = (P[:, 0] - s.x[0]) / st; j = (P[:, 1] - s.y[0]) / st; ok = (s.gk < np.exp(-(np.hypot((P[:, 0] - c[0]) / w[0], (P[:, 1] - c[1]) / w[1]) / .62) ** 2) * 1.3) & (i > 1) & (j > 1) & (i < len(s.x) - 2) & (j < len(s.y) - 2); i, j, P, r, v = i[ok], j[ok], P[ok], s.gr[ok], s.gv[ok]; a, b = i.astype(int), j.astype(int); u, w_ = i - a, j - b
        z = (s.H[b, a] * (1 - u) + s.H[b, a + 1] * u) * (1 - w_) + (s.H[b + 1, a] * (1 - u) + s.H[b + 1, a + 1] * u) * w_; q = z > .03; fill_cloud(s.gc, np.stack([P[q, 0], P[q, 1], z[q] + base + r[q] * .15], -1), r[q], v[q])


def blur(a, n):
    for _ in range(n): p = np.pad(a, 1, 'edge'); a = (p[1:-1, 1:-1] * 4 + p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 8
    return a


def pump(loc=(3.2, -6.35, .012), rz=0.0):
    pre = 5e-5; e, _ = glb('pump', pre)
    for o in list(e.children):
        if o.name.startswith(('Curve0', 'Layer:0_', 'Plane0')): bpy.data.objects.remove(o, do_unlink=True)
    own = {m.name.split('.')[0]: m for o in e.children for m in o.data.materials}
    def fix(n, col, r, mt=0., dirt=.5):
        m = own.get(n)
        if not m: return
        m.use_nodes = True; nt, b = nodes(m); N, K = nt.nodes, nt.links; b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = mt; b.inputs['Alpha'].default_value = 1
        tc = N.new('ShaderNodeTexCoord'); no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 3.2; no.inputs['Detail'].default_value = 10; no.inputs['Roughness'].default_value = .7; g = N.new('ShaderNodeNewGeometry'); K.new(g.outputs['Position'], no.inputs[0])
        c = N.new('ShaderNodeValToRGB'); K.new(no.outputs[0], c.inputs[0]); el = c.color_ramp.elements; el[0].position = .5; el[0].color = (*col, 1); el[1].position = .74; el[1].color = (*[(x * (1 - dirt) + y * dirt) for x, y in zip(col, (.42, .42, .42))], 1); K.new(c.outputs[0], b.inputs['Base Color'])
    fix('orange_paint', (.85, .22, .012), .34, 0, .45); fix('Black', (.02, .022, .028), .42, .2, .35); fix('Metal_Brushed', (.45, .47, .5), .32, 1, .3); fix('MetalCopperObjec', (.6, .62, .65), .28, 1, .2); fix('cables', (.02, .02, .025), .5); fix('rubber', (.018, .018, .02), .8, 0, .25); fix('gume_2', (.018, .018, .02), .8, 0, .25); fix('cboss', (.5, .52, .55), .35, .9); fix('cboss_2', (.5, .52, .55), .35, .9); fix('06_-_Default', (.5, .52, .55), .35, .9)
    put(e, loc, rz)
    # масса в бункере и наклейка
    w = lambda x, y, z: V(loc) + Matrix.Rotation(rz, 3, 'Z') @ V((x, y, z))
    x_ = np.arange(-.72, .78, .03); y_ = np.arange(-.9, -.22, .03); X, Y = np.meshgrid(x_, y_); q = np.array([[noise.noise(V((a * 5, b * 5, 1))) * .05 + noise.noise(V((a * 13, b * 13, 4))) * .02 for a in x_] for b in y_]); m = grid_mesh('hop', X, Y, psb_mix()); set_heights(m, X, Y, 1.10 + q - .12 * ((Y + .56) / .34) ** 2 * 0); m.parent = e
    for y, r in ((-.956, 0), (-.170, math.pi)):
        t = bpy.data.curves.new('lab', 'FONT'); t.body = 'ПОЛИСТИРОЛБЕТОН'; t.size = .155; t.align_x = 'CENTER'; t.align_y = 'CENTER'; t.extrude = .001; t.space_character = 1.0; t.font = bpy.data.fonts.load(f'{ROOT}/fonts/Inter-Bold.otf', check_existing=True); t.materials.append(mat('white', (.85, .87, .9), .4)); o = link(bpy.data.objects.new('lab', t)); o.parent = e; o.location = (-.13, y, .95); o.rotation_euler = (math.pi / 2, 0, r)
    return e, w


def bags(loc, n=(2, 5), rz=0.0):
    """паллета с мешками цемента"""
    wd = pbr('pal', 'wood_planks', 1.2, (1, .85, .7), .4); e = link(bpy.data.objects.new('PAL', None)); bx = [((-.6, y, .11), (.6, y + .1, .135)) for y in (-.5, -.35, -.2, -.05, .1, .25, .4)] + [((x, -.5, 0), (x + .1, .5, .025)) for x in (-.6, -.05, .5)] + [((x, y, .025), (x + .1, y + .1, .11)) for x in (-.6, -.05, .5) for y in (-.5, -.05, .4)]
    p = multi('pal', bx, wd, .004); p.parent = e; b = bpy.data.objects.get('CB')
    if not b: b, _ = ph('cement_bag'); b.name = 'CB'; b.location = (0, 0, -300)
    random.seed(3)
    for k in range(n[1]):
        for i in range(n[0]): d = dup(b, (-.29 + .58 * i + random.uniform(-.02, .02), random.uniform(-.03, .03), .135 + k * .135), random.uniform(-.06, .06) + math.pi * (k % 2)); d.parent = e; d.scale = (1.15, 1.25, .8)
    e.location = loc; e.rotation_euler = (0, 0, rz); return e


def bigbag(loc, s=1.0, seed=0):
    """биг-бэг с гранулами полистирола: ткань, петли, горка белых шариков сверху"""
    m = mat('bagcloth', (.70, .74, .80), .8, Subsurface_Weight=.1); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=14, use_grid_fill=True)
    for v in bm.verts:
        c = v.co; k = 1 + .16 * math.cos(c.z * math.pi) * (1 - 2.2 * abs(c.x * c.y)); c.x *= .9 * k; c.y *= .9 * k; c.z = (c.z + .5) * 1.1; nz = noise.noise(V((c.x * 3 + seed, c.y * 3, c.z * 6))) * .035 + noise.noise(V((c.x * 9, c.y * 9 + seed, c.z * 2.5))) * .014; h = V((c.x, c.y, 0)); c += h.normalized() * nz if h.length > .05 else V((0, 0, nz))
        if c.z > 1.05: c.z += -.06 + .1 * nz
    for f in bm.faces: f.smooth = True
    me = bpy.data.meshes.new('bb'); bm.to_mesh(me); bm.free(); me.materials.append(m); o = link(bpy.data.objects.new('bb', me)); o.location = loc; o.scale = (s,) * 3
    for sx in (-1, 1):
        for sy in (-1, 1): t = tube('loop', [(sx * .38, sy * .42, 1.0), (sx * .36, sy * .40, 1.32), (sx * .18, sy * .40, 1.34), (sx * .16, sy * .42, 1.0)], .014, mat('strap', (.05, .16, .5), .7)); t.parent = o
    r = np.random.default_rng(seed); n = 9000; a = r.uniform(0, 6.283, n); q = r.random(n) ** .5; x, y = q * np.cos(a) * .44, q * np.sin(a) * .44; c = cloud('bbb'); fill_cloud(c, np.stack([x, y, 1.04 + .16 * (1 - q ** 2) + r.uniform(-.012, .012, n)], -1), r.uniform(.006, .011, n)); c.parent = o; return o
