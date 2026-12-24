"""Реквизит для «испытаний»: кусок ПСБ, вата, пенопласт, мышь, горелка, вода, дождь, снег, весы."""
from gear import *
from house import multi
ZD = TOP + H0 + .42                                   # верх дощатого помоста на готовой крыше
C0 = V((0, -1.0, ZD))
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))
ease = lambda a, b, x: 1 - (1 - min(1, max(0, (x - a) / (b - a)))) ** 3


def verts(o): n = len(o.data.vertices); a = np.empty(n * 3, np.float32); o.data.vertices.foreach_get('co', a); return a.reshape(-1, 3).astype(float)
def setv(o, a): o.data.vertices.foreach_set('co', np.asarray(a, np.float32).ravel()); o.data.update()
def hide(o, v=True):
    for q in [o, *o.children_recursive]: q.hide_render = v
def proto(name, bm_fn, m, smooth=True):
    o = bpy.data.objects.get(name)
    if o: return o
    bm = bmesh.new(); bm_fn(bm)
    for f in bm.faces: f.smooth = smooth
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(m); o = bpy.data.objects.new(name, me); c = coll('PROTO'); c.objects.link(o); c.hide_render = True; o.location = (0, 0, -500); return o


def ramp(N, K, src, stops, mode='LINEAR'):
    r = N.new('ShaderNodeValToRGB'); K.new(src, r.inputs[0]); r.color_ramp.interpolation = mode; e = r.color_ramp.elements
    for i, (p, c) in enumerate(stops): q = e[i] if i < 2 else e.new(p); q.position = p; q.color = (*c, 1) if len(c) == 3 else c
    return r.outputs[0]


def maths(N, K):
    def M(op, *a):
        n = N.new('ShaderNodeMath'); n.operation = op
        for i, q in enumerate(a): K.new(q, n.inputs[i]) if hasattr(q, 'is_output') else setattr(n.inputs[i], 'default_value', q)
        return n.outputs[0]
    return M


# ---------------------------------------------------------------- кусок полистиролбетона
def make_block(sz=(.40, .26, .20), seed=2, cut=True, st=.0066, name='BLK'):
    from film import block_points
    rng = np.random.default_rng(seed); p, m = block_points(sz, st, cut, seed); n = len(p); r = rng.uniform(.0022, .0036, n) * (1 + .5 * (rng.random(n) > .88)); p -= m * r[:, None] * rng.uniform(.25, 1.0, n)[:, None]; p2, m2 = block_points(sz, st * .73, cut, seed + 5); p2 -= m2 * .0030; r2 = rng.uniform(.0014, .0022, len(p2))
    root = link(bpy.data.objects.new(name, None)); core = mesh(name + 'core', [], [], psb_mix('psb_core', False, 260)); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=36, use_grid_fill=True); a, b, c = [s / 2 for s in sz]
    cn = [((a, -b, c), (.62, -.55, .56), .075), ((-a, -b, -c), (-.7, -.5, -.5), .035)] if cut else []
    for v in bm.verts:
        q = V([v.co[i] * (sz[i] - .0062) for i in range(3)])
        for k, nn, dd in cn:
            nn = V(nn).normalized(); d = q.dot(nn) - (V(k).dot(nn) - dd - .0028) + noise.noise(q * 26) * .010 + noise.noise(q * 70) * .005
            if d > 0: q -= nn * d
        v.co = q
    bm.to_mesh(core.data); bm.free(); c1, c2 = cloud(name + 'b1'), cloud(name + 'b2'); fill_cloud(c1, p, r); fill_cloud(c2, p2, r2)
    for o in (core, c1, c2): o.parent = root
    return root


def pore_mat():
    """пенобетон: серый, в порах"""
    m = bpy.data.materials.get('pore')
    if m: return m
    m = bpy.data.materials.new('pore'); nt, b = nodes(m); N, K = nt.nodes, nt.links; tc = N.new('ShaderNodeTexCoord'); vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 62; K.new(tc.outputs['Object'], vo.inputs[0]); v2 = N.new('ShaderNodeTexVoronoi'); v2.inputs['Scale'].default_value = 150; K.new(tc.outputs['Object'], v2.inputs[0]); no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 9; no.inputs['Detail'].default_value = 8; K.new(tc.outputs['Object'], no.inputs[0]); M = maths(N, K)
    h = M('MINIMUM', M('MULTIPLY', vo.outputs['Distance'], 2.6), M('MULTIPLY', v2.outputs['Distance'], 3.4)); h = M('MINIMUM', h, 1.0); base = ramp(N, K, no.outputs[0], [(.3, (.085, .092, .085)), (.7, (.17, .18, .165))]); dk = ramp(N, K, h, [(.25, (.10, .10, .10)), (.75, (1, 1, 1))]); x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; K.new(base, x.inputs[6]); K.new(dk, x.inputs[7]); K.new(x.outputs[2], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .92; bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 1; bp.inputs['Distance'].default_value = .010; K.new(h, bp.inputs['Height']); K.new(bp.outputs[0], b.inputs['Normal']); return m


def fracture(sz, n, m, seed=1, name='FR'):
    """куб, расколотый на осколки (ячейки Вороного)"""
    rng = np.random.default_rng(seed); S = rng.uniform(-.5, .5, (n, 3)) * sz; out = []
    for i in range(n):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=sz, verts=bm.verts)
        for j in range(n):
            if j == i: continue
            nn = V(S[j] - S[i]); r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=V((S[i] + S[j]) / 2), plane_no=nn, clear_outer=True); ed = [e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
            if ed: bmesh.ops.contextual_create(bm, geom=ed)
        if len(bm.faces) < 4: bm.free(); continue
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(m); o = link(bpy.data.objects.new(name, me)); a = verts(o); c = a.mean(0); setv(o, a - c); out.append((o, c))
    return out


# ---------------------------------------------------------------- помост, свет
def deck(kind='dry', x=(-1.7, 1.7), y=(-3.04, -.30)):
    """доски; kind: dry | wet | frost. Возвращает узел-параметр (0..1)"""
    wd = pbr('deckw_' + kind, 'rough_wood', 1.3, (1.0, .82, .64), .5); nt, b = nodes(wd); N, K = nt.nodes, nt.links; par = N.new('ShaderNodeValue'); par.outputs[0].default_value = 0; M = maths(N, K); col = b.inputs['Base Color'].links[0].from_socket; tc = N.new('ShaderNodeTexCoord'); no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 7; no.inputs['Detail'].default_value = 9; no.inputs['Roughness'].default_value = .65; K.new(tc.outputs['Object'], no.inputs[0])
    if kind == 'wet': x_ = N.new('ShaderNodeMix'); x_.data_type = 'RGBA'; x_.blend_type = 'MULTIPLY'; K.new(par.outputs[0], x_.inputs[0]); K.new(col, x_.inputs[6]); x_.inputs[7].default_value = (.38, .36, .36, 1); K.new(x_.outputs[2], b.inputs['Base Color']); K.new(par.outputs[0], b.inputs['Coat Weight']); b.inputs['Coat Roughness'].default_value = .06
    if kind == 'frost':
        g = M('MULTIPLY', M('SUBTRACT', M('ADD', no.outputs[0], M('MULTIPLY', par.outputs[0], 1.05)), .82), 5.0); g = M('MINIMUM', M('MAXIMUM', g, 0.0), .96); x_ = N.new('ShaderNodeMix'); x_.data_type = 'RGBA'; K.new(g, x_.inputs[0]); K.new(col, x_.inputs[6]); x_.inputs[7].default_value = (.42, .53, .70, 1); K.new(x_.outputs[2], b.inputs['Base Color'])
    n = 11; h = (y[1] - y[0]) / n; rg = random.Random(5)
    multi('deck', [((x[0] + rg.uniform(-.06, .06), y[0] + i * h + .006, ZD - .045 + rg.uniform(-.003, 0)), (x[1] + rg.uniform(-.06, .06), y[0] + (i + 1) * h - .006, ZD)) for i in range(n)], wd, .004); multi('deckb', [((q, y[0] + .04, TOP + H0 - .02), (q + .1, y[1] - .04, ZD - .045)) for q in (x[0] + .2, -.05, x[1] - .3)], wd, .004); return par.outputs[0]


def dim(**k):
    for q, g in k.items():
        for o in bpy.data.objects:
            if o.type == 'LIGHT' and o.name.split('.')[0] == q: o.data.energy *= g


def stage_light(key=26, rim=46, org=9, c=C0, side=1):
    dim(kf=.08, kr=.12, moon=.22, fls=.35)
    light('key', 'AREA', c + V((-.95 * side, -1.15, 1.25)), key * .45, (.86, .92, 1), .55, c + V((0, 0, .08))); light('rimb', 'AREA', c + V((1.15 * side, 1.0, .75)), rim, (.20, .42, 1), .7, c + V((0, 0, .1))); light('riml', 'AREA', c + V((-1.3 * side, .95, .45)), rim * .55, (.22, .46, 1), .5, c + V((0, 0, .1))); light('org', 'AREA', c + V((1.35 * side, -.45, .25)), org, (1, .40, .10), .35, c + V((0, 0, .06)))


def orb(az, el, d, t=(0, 0, .1), lens=30, roll=0., c=C0):
    """камера по орбите вокруг точки на помосте: az=0 — спереди"""
    a, e = math.radians(az), math.radians(el); T = c + V(t); p = T + V((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * d; return (tuple(p), tuple(T), lens, roll)


# ---------------------------------------------------------------- погода
def camd(P): return np.linalg.norm(P - np.array(bpy.context.scene.camera.location), axis=1) if bpy.context.scene.camera else np.full(len(P), 9.)


class Rain:
    def __init__(s, lo, hi, n, sp=6.5, r=.0007, ln=.10, wind=(.10, .03), es=.9, seed=0):
        m = mat('rain', (.6, .75, 1), .2, emit=(.55, .72, 1), es=es); pr = proto('RAIN', lambda b: bmesh.ops.create_cone(b, segments=5, radius1=1, radius2=.35, depth=1), m); s.c = cloud('rain', pr); g = np.random.default_rng(seed); s.lo, s.hi = np.array(lo, float), np.array(hi, float); s.p = g.uniform(0, 1, (n, 3)); s.sp, s.w = sp, wind; s.S = np.stack([np.full(n, r), np.full(n, r), ln * g.uniform(.6, 1.3, n)], -1); s.R = np.tile((-wind[1], wind[0], 0), (n, 1)); s.c.visible_shadow = False; s.c.visible_diffuse = False
    def set(s, t, on=1.0):
        d = s.hi - s.lo; q = s.p.copy(); q[:, 2] = (q[:, 2] - t * s.sp / d[2]) % 1; h = (1 - q[:, 2]) * d[2]; P = s.lo + q * d; P[:, 0] -= h * s.w[0]; fill_cloud(s.c, P, s.S * ((np.arange(len(P)) < on * len(P)) & (camd(P) > .62))[:, None], s.R)


class Snow:
    def __init__(s, lo, hi, n, r=(.0016, .0045), sp=.75, wind=.5, seed=0, es=.22):
        m = mat('snowf', (.85, .92, 1), .7, emit=(.62, .78, 1), es=es); pr = proto('FLAKE', lambda b: (bmesh.ops.create_icosphere(b, subdivisions=1, radius=1), [setattr(v, 'co', v.co * (1 + .45 * noise.noise(v.co * 2.3))) for v in b.verts]), m, False); s.c = cloud('snow', pr); g = np.random.default_rng(seed); s.lo, s.hi = np.array(lo, float), np.array(hi, float); s.p = g.random((n, 3)); s.r = g.uniform(*r, n); s.k = g.uniform(.7, 1.35, n); s.near = max(.4, r[1] * 110); s.f = g.uniform(0, 6.28, (n, 2)); s.sp, s.w = sp, wind; s.R = g.uniform(0, 6.28, (n, 3)); s.c.visible_shadow = False
    def set(s, t):
        d = s.hi - s.lo; P = s.p * d; P[:, 2] = (P[:, 2] - t * s.sp * s.k) % d[2]; P[:, 0] = (P[:, 0] + t * s.w * s.k + .06 * np.sin(t * 2.1 + s.f[:, 0])) % d[0]; P[:, 1] = (P[:, 1] + .06 * np.sin(t * 1.7 + s.f[:, 1])) % d[1]; P += s.lo; fill_cloud(s.c, P, s.r * (camd(P) > s.near), s.R + t * 1.5)


def water():
    m = bpy.data.materials.get('water')
    if m: return m
    m = bpy.data.materials.new('water'); m.use_nodes = True; N, K = m.node_tree.nodes, m.node_tree.links; N.clear(); o = N.new('ShaderNodeOutputMaterial'); mx = N.new('ShaderNodeMixShader'); t = N.new('ShaderNodeBsdfTransparent'); g = N.new('ShaderNodeBsdfGlossy'); f = N.new('ShaderNodeLayerWeight'); f.inputs[0].default_value = .42; t.inputs[0].default_value = (.80, .88, .96, 1); g.inputs[0].default_value = (.85, .93, 1, 1); g.inputs['Roughness'].default_value = .04; K.new(f.outputs['Facing'], mx.inputs[0]); K.new(t.outputs[0], mx.inputs[1]); K.new(g.outputs[0], mx.inputs[2]); K.new(mx.outputs[0], o.inputs[0]); return m


def bead():
    """капля на белой поверхности: почти прозрачная, без синего тона, со светлым краем — иначе блок кажется мокрым и пятнистым"""
    m = water().copy(); m.name = 'bead'
    for n in m.node_tree.nodes:
        if n.type == 'BSDF_TRANSPARENT': n.inputs[0].default_value = (.97, .985, 1, 1)
        if n.type == 'LAYER_WEIGHT': n.inputs[0].default_value = .16
    return m


class Drops:
    """брызги: баллистика из точек удара; at — точки (n,3), циклично"""
    def __init__(s, n, r=(.0012, .004), v=(.35, .9), life=.32, seed=0, name='drops', m=None):
        pr = proto('DROP' if m is None else 'DROP' + m.name, lambda b: bmesh.ops.create_icosphere(b, subdivisions=2, radius=1), m or water()); s.c = cloud(name, pr); g = np.random.default_rng(seed); s.g = g; a = g.uniform(0, 6.283, n); s.v = np.stack([np.cos(a), np.sin(a), g.uniform(1.0, 2.4, n)], -1) * g.uniform(*v, n)[:, None]; s.r = g.uniform(*r, n); s.f = g.random(n); s.u = g.random((n, 2)); s.life = life; s.n = n; s.c.visible_shadow = False
    def set(s, t, pos, on=1.0, floor=None):
        k = t / s.life + s.f; q = (k % 1); h = q * s.life; u = (s.u + np.floor(k)[:, None] * .6180339) % 1; P = pos(u) + s.v * h[:, None]; P[:, 2] -= 4.9 * h ** 2; r = s.r * np.clip((1 - q) * 5, 0, 1) * (s.f < on)
        if floor is not None: P[:, 2] = np.maximum(P[:, 2], floor)
        fill_cloud(s.c, P, r)


class Rings:
    """круги от капель"""
    def __init__(s, n, R=.03, life=.35, seed=3):
        def f(b):
            v = [[b.verts.new((math.cos(a) * q, math.sin(a) * q, z)) for a in np.linspace(0, 2 * math.pi, 20, endpoint=False)] for q, z in ((.82, 0), (.92, .10), (1, 0))]
            for i in range(2):
                for j in range(20): b.faces.new((v[i][j], v[i][(j + 1) % 20], v[i + 1][(j + 1) % 20], v[i + 1][j]))
        s.c = cloud('rings', proto('RING', f, water())); g = np.random.default_rng(seed); s.f = g.random(n); s.u = g.random((n, 2)); s.R, s.life, s.n = R * g.uniform(.5, 1.2, n), life, n; s.c.visible_shadow = False
    def set(s, t, pos, on=1.0): k = t / s.life + s.f; q = k % 1; u = (s.u + np.floor(k)[:, None] * .6180339) % 1; r = s.R * (.15 + q) * (q < .93) * (s.f < on); fill_cloud(s.c, pos(u), np.stack([r, r, r * (1 - q)], -1))


# ---------------------------------------------------------------- минвата
class Wool:
    def __init__(s, sz=(.66, .44, .19), n=52000):
        s.sz = sz; g = np.random.default_rng(4); m = bpy.data.materials.new('fiber'); nt, b = nodes(m); N, K = nt.nodes, nt.links; oi = N.new('ShaderNodeObjectInfo'); s.wet = N.new('ShaderNodeValue'); s.wet.outputs[0].default_value = 0; dry = ramp(N, K, oi.outputs['Random'], [(0, (.62, .36, .05)), (1, (.93, .70, .22))]); wt = ramp(N, K, oi.outputs['Random'], [(0, (.12, .065, .015)), (1, (.30, .19, .055))]); x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; K.new(s.wet.outputs[0], x.inputs[0]); K.new(dry, x.inputs[6]); K.new(wt, x.inputs[7]); K.new(x.outputs[2], b.inputs['Base Color']); M = maths(N, K); K.new(M('SUBTRACT', .8, M('MULTIPLY', s.wet.outputs[0], .52)), b.inputs['Roughness'])
        def f(bm):
            pts = [V((t - .5, .10 * math.sin(t * 5.0), .05 * math.sin(t * 7 + 1))) for t in np.linspace(0, 1, 7)]; rs = [[bm.verts.new(p + V((0, math.cos(a), math.sin(a))) * .011) for a in (0, 2.09, 4.19)] for p in pts]
            for i in range(6):
                for j in range(3): bm.faces.new((rs[i][j], rs[i][(j + 1) % 3], rs[i + 1][(j + 1) % 3], rs[i + 1][j]))
        s.c = cloud('wool', proto('FIB', f, m)); fa = np.array([sz[1] * sz[2], sz[1] * sz[2], sz[0] * sz[2], sz[0] * sz[2], sz[0] * sz[1] * 1.0]); k = g.choice(5, n, p=fa / fa.sum()); u, v = g.uniform(-.5, .5, (2, n)); P = np.zeros((n, 3)); e = np.abs(g.normal(0, .006, n)) * np.where(g.random(n) < .5, 1, -1) - .002
        for i, (ax, sg) in enumerate(((0, -1), (0, 1), (1, -1), (1, 1), (2, 1))): q = k == i; o = [a for a in range(3) if a != ax]; P[q, ax] = sg * sz[ax] / 2 + sg * e[q]; P[q, o[0]] = u[q] * sz[o[0]]; P[q, o[1]] = v[q] * sz[o[1]]
        P[:, 2] += sz[2] / 2; s.P = P; s.S = g.uniform(.028, .075, n); s.R = np.stack([g.uniform(0, 6.28, n), g.normal(0, .22, n) + (k == 4) * g.normal(0, .25, n), g.uniform(0, 6.28, n)], -1); s.lay = .5 + .5 * np.sin(P[:, 2] * 210 + 2 * np.sin(P[:, 0] * 9))
        s.S *= np.where(k < 4, .7 + .5 * s.lay, 1); s.core = box('wcore', (-.5, -.5, 0), (.5, .5, 1), m); bm = bmesh.new(); bm.from_mesh(s.core.data); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=22, use_grid_fill=True); bm.to_mesh(s.core.data); bm.free(); q = verts(s.core); s.Q = q * np.array([sz[0] - .012, sz[1] - .012, sz[2] - .008]); s.e = link(bpy.data.objects.new('WOOL', None)); s.c.parent = s.core.parent = s.e
    def defm(s, P, w):
        z = np.clip(P[:, 2] / s.sz[2], 0, 1.1); x, y = P[:, 0] / s.sz[0] * 2, P[:, 1] / s.sz[1] * 2; ed = np.clip(np.maximum(np.abs(x), np.abs(y)), 0, 1) ** 3; bumps = .5 * np.sin(x * 2.6 + 1) * np.cos(y * 2.1) + .35 * np.sin(x * 6 + y * 3); h = 1 - w * (.50 + .20 * ed + .13 * bumps); b = 1 + w * .13 * (1 - z) * (1 + .4 * np.sin(y * 4 + x * 2)); return np.stack([P[:, 0] * b, P[:, 1] * b, P[:, 2] * h], -1)
    def set(s, wet, sag): s.wet.outputs[0].default_value = wet; fill_cloud(s.c, s.defm(s.P, sag), np.stack([s.S, s.S * (1 + .8 * wet), s.S * (1 + .8 * wet)], -1), s.R); setv(s.core, s.defm(s.Q, sag))


# ---------------------------------------------------------------- пенопласт и мышь
def eps_mat():
    m = bpy.data.materials.get('eps')
    if m: return m
    m = bpy.data.materials.new('eps'); nt, b = nodes(m); N, K = nt.nodes, nt.links; tc = N.new('ShaderNodeTexCoord'); vo = N.new('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = 120; K.new(tc.outputs['Object'], vo.inputs[0]); c = ramp(N, K, vo.outputs[0], [(0, (.50, .56, .64)), (.12, (.86, .89, .93))]); K.new(c, b.inputs['Base Color']); b.inputs['Roughness'].default_value = .6; b.inputs['Subsurface Weight'].default_value = .2; b.inputs['Subsurface Radius'].default_value = (.01, .01, .01); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .004; K.new(vo.outputs[0], bp.inputs['Height']); K.new(bp.outputs[0], b.inputs['Normal']); return m


class Foam:
    """плиты пенопласта, в которых мыши прогрызают ходы"""
    def __init__(s, sz=(.78, .42, .10), k=3):
        s.e = link(bpy.data.objects.new('FOAM', None)); s.cut = []; m = eps_mat(); rg = random.Random(2)
        for i, (c, r) in enumerate((((.33, -.21, .075), .105), ((.40, -.06, .17), .085), ((.05, -.23, .235), .07), ((.21, -.19, .27), .055), ((-.20, -.22, .06), .05))):
            bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1)
            for v in bm.verts: v.co *= 1 + .22 * noise.noise(v.co * 2.2 + V((i * 7, 0, 0))) + .10 * noise.noise(v.co * 6 + V((i, 3, 0))) + .05 * noise.noise(v.co * 15)
            me = bpy.data.meshes.new('cut'); bm.to_mesh(me); bm.free(); me.materials.append(m); o = link(bpy.data.objects.new('cut', me)); o.location = c; o.hide_render = True; o.parent = s.e; s.cut.append((o, r, .30 * i / 5))
        for i in range(k):
            o = box('eps', (-sz[0] / 2 + rg.uniform(-.012, .012), -sz[1] / 2 + rg.uniform(-.01, .01), i * (sz[2] + .001)), (sz[0] / 2 + rg.uniform(-.012, .012), sz[1] / 2, i * (sz[2] + .001) + sz[2]), m, .003); o.parent = s.e
            for q, _, _ in s.cut: b = o.modifiers.new('b', 'BOOLEAN'); b.object = q; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'
    def set(s, g):
        for o, r, d in s.cut: o.scale = (max(.002, r * (.35 + .65 * min(1, max(0, (g - d) / .7))) * (g > d)),) * 3


class Mouse:
    """мышь: голова, хвост, шаг — деформацией сетки. Нос смотрит в −X"""
    def __init__(s, k=.062):
        s.e, _ = glb('mouse'); s.p = []; s.k = k
        for o in s.e.children:
            a = verts(o); M = np.array(o.matrix_basis); a = a @ M[:3, :3].T + M[:3, 3]; o.data = o.data.copy(); o.matrix_basis = Matrix(); s.p.append((o, a))
    def pose(s, loc, rz, yaw=0., pit=0., tail=0., run=0., ph=0., up=0.):
        s.e.location = loc; s.e.rotation_euler = (0, up, rz); s.e.scale = (s.k,) * 3
        for o, a in s.p:
            x, y, z = a.T.copy(); h = np.clip((-.62 - x) / .55, 0, 1); h = h * h * (3 - 2 * h); A = yaw * h; B = pit * h; px, pz = -.85, .92; X, Y = x - px, y; X, Y = X * np.cos(A) - Y * np.sin(A), X * np.sin(A) + Y * np.cos(A); Z = z - pz; X, Z = X * np.cos(B) + Z * np.sin(B), -X * np.sin(B) + Z * np.cos(B); x, y, z = X + px, Y, Z + pz
            q = np.clip((x - .95) / 1.6, 0, 1); y = y + tail * q ** 1.6 * 1.1 * np.sin(q * 3.4 + ph * .5) + .25 * run * q * np.sin(ph + q * 5)
            if run: lg = np.clip((.46 - z) / .46, 0, 1) * (x < 1.0); fr = x < -.35; sd = np.where(y > 0, 1, -1); f = ph + np.where(fr, 0, 2.2) + sd * .7; x = x + run * lg * .30 * np.sin(f); z = z + run * (lg * .16 * np.clip(np.cos(f), 0, 1) + (1 - lg) * .07 * np.sin(ph * 2 + x * 1.2))
            setv(o, np.stack([x, y, z], -1))


# ---------------------------------------------------------------- огонь
def flame(name, L_, R0, R1, S=130., blue=.22, sc=15., pw=.75, grey=False):
    """язык пламени вдоль +Z: объём со светящимся шумом. Возвращает (объект, узел времени)"""
    o = cyl(name, (0, 0, 0), (0, 0, L_), R0 * 1.6 + .004, mat('tmp', (1, 1, 1)), R1 * 1.9, 24); a = verts(o); o.data.transform(o.matrix_world); m = bpy.data.materials.new(name); m.use_nodes = True; N, K = m.node_tree.nodes, m.node_tree.links; N.clear(); out = N.new('ShaderNodeOutputMaterial'); em = N.new('ShaderNodeEmission'); K.new(em.outputs[0], out.inputs['Volume']); M = maths(N, K); tc = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); K.new(tc.outputs['Object'], s.inputs[0]); tm = N.new('ShaderNodeValue'); x = M('DIVIDE', s.outputs[2], L_)
    cb = N.new('ShaderNodeCombineXYZ'); K.new(s.outputs[0], cb.inputs[0]); K.new(s.outputs[1], cb.inputs[1]); K.new(M('SUBTRACT', M('MULTIPLY', s.outputs[2], .55), tm.outputs[0]), cb.inputs[2]); no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = sc; no.inputs['Detail'].default_value = 4; no.inputs['Distortion'].default_value = .7; K.new(cb.outputs[0], no.inputs[0])
    r = M('SQRT', M('ADD', M('MULTIPLY', s.outputs[0], s.outputs[0]), M('MULTIPLY', s.outputs[1], s.outputs[1]))); xp = M('POWER', M('MAXIMUM', x, .0001), pw); R = M('ADD', R0, M('MULTIPLY', xp, R1 - R0)); d = M('SUBTRACT', 1.0, M('DIVIDE', r, R)); d = M('ADD', d, M('MULTIPLY', M('SUBTRACT', no.outputs[0], .52), M('ADD', .35, M('MULTIPLY', x, 3.4)))); d = M('MULTIPLY', M('MAXIMUM', d, 0.0), M('SUBTRACT', 1.0, M('POWER', M('MINIMUM', M('MAXIMUM', x, .0001), 1.0), 3.0))); d = M('POWER', M('MINIMUM', M('MAXIMUM', d, .0001), 1.0), 1.5)
    if grey: em.inputs[0].default_value = (.30, .40, .62, 1)
    else:
        hot = ramp(N, K, d, [(0, (.95, .10, .008)), (.35, (1, .33, .035)), (.8, (1, .72, .25))]); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mr = N.new('ShaderNodeMapRange'); K.new(x, mr.inputs[0]); mr.inputs[1].default_value = blue * .4; mr.inputs[2].default_value = blue * 1.5; K.new(mr.outputs[0], mx.inputs[0]); mx.inputs[6].default_value = (.05, .20, 1, 1); K.new(hot, mx.inputs[7]); K.new(mx.outputs[2], em.inputs[0])
    K.new(M('MULTIPLY', d, S), em.inputs[1]); o.data.materials.clear(); o.data.materials.append(m); o.visible_shadow = False; return o, tm.outputs[0]


def aim(o, a, b): o.location = a; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (V(b) - V(a)).to_track_quat('Z', 'Y')


# ---------------------------------------------------------------- весы
class Balance:
    def __init__(s, k=.5):
        s.e, _ = glb('balance'); s.k = k; s.e.scale = (k,) * 3; s.g = {-1: [], 1: []}; s.pv = V((0, 0, 1.34)); s.h = 1.30
        for o in s.e.children:
            a = verts(o); M = np.array(o.matrix_basis); a = a @ M[:3, :3].T + M[:3, 3]; c = (a.min(0) + a.max(0)) / 2; b0 = o.matrix_basis.copy()
            if np.ptp(a[:, 0]) > 1.2: s.beam = (o, b0)
            elif abs(c[0]) > .33: s.g[1 if c[0] > 0 else -1].append((o, b0))
    def set(s, phi):
        """phi > 0 — левая чаша (−X) вниз; возвращает точки на чашах в мире"""
        R = Matrix.Rotation(-phi, 4, 'Y'); o, b = s.beam; o.matrix_basis = Matrix.Translation(s.pv) @ R @ Matrix.Translation(-s.pv) @ b; out = {}
        for q in (-1, 1):
            p = V((.685 * q, 0, s.h)); d = (R @ (p - s.pv)) + s.pv - p
            for o, b in s.g[q]: o.matrix_basis = Matrix.Translation(d) @ b
            out[q] = s.e.location + V((.685 * q + d.x, 0, .585 + d.z)) * s.k
        return out
