import bpy, bmesh, math, os, random
import numpy as np
from mathutils import Vector as V, Matrix, Euler, noise
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, 'assets')
FPS = 30
# ---- габариты дома, м ----
L, D, TOP, PAR, PT = 12.0, 9.0, 6.5, 0.55, 0.3      # длина, глубина, верх плиты, парапет: высота и толщина
H0 = 0.24                                            # слой полистиролбетона
X0, X1, Y0, Y1 = -L / 2 + PT, L / 2 - PT, -D / 2 + PT, D / 2 - PT


def link(o, c=None):
    (c or bpy.context.scene.collection).objects.link(o); return o


def coll(name):
    c = bpy.data.collections.get(name)
    if not c:
        c = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(c)
    return c


def nodes(m):
    m.use_nodes = True; nt = m.node_tree
    b = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    return nt, b


def mat(name, col=(.8, .8, .8), rough=.5, metal=0., emit=None, es=0., **kw):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); nt, b = nodes(m)
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = es
    for k, v in kw.items(): b.inputs[k.replace('_', ' ')].default_value = v
    return m


def img(path, cs='sRGB'):
    i = bpy.data.images.load(path, check_existing=True); i.colorspace_settings.name = cs; return i


def pbr(name, tex, size=2.0, tint=(1, 1, 1), bump=.3, rmul=1.0, rmin=0.0, mix=0.0, mixcol=(1, 1, 1)):
    """материал из фототекстуры Poly Haven, проекция кубом по мировым метрам (size — сколько метров на плитку)"""
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); nt, b = nodes(m); N, K = nt.nodes, nt.links
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / size,) * 3
    K.new(tc.outputs['Object'], mp.inputs[0])
    def t(a, cs):
        p = [f'{A}/tex/{tex}_{a}.{e}' for e in ('jpg', 'png') if os.path.exists(f'{A}/tex/{tex}_{a}.{e}')]
        if not p: return None
        n = N.new('ShaderNodeTexImage'); n.image = img(p[0], cs); n.projection = 'BOX'; n.projection_blend = .15; K.new(mp.outputs[0], n.inputs[0]); return n
    d, r, h = t('diff', 'sRGB'), t('rough', 'Non-Color'), t('disp', 'Non-Color')
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1
    K.new(d.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (*tint, 1); out = mx.outputs[2]
    if mix:
        m2 = N.new('ShaderNodeMix'); m2.data_type = 'RGBA'; m2.inputs[0].default_value = mix; K.new(out, m2.inputs[6]); m2.inputs[7].default_value = (*mixcol, 1); out = m2.outputs[2]
    K.new(out, b.inputs['Base Color'])
    if r:
        mr = N.new('ShaderNodeMath'); mr.operation = 'MULTIPLY_ADD'; K.new(r.outputs[0], mr.inputs[0]); mr.inputs[1].default_value = rmul; mr.inputs[2].default_value = rmin; K.new(mr.outputs[0], b.inputs['Roughness'])
    if h and bump:
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02 * size; K.new(h.outputs[0], bp.inputs['Height']); K.new(bp.outputs[0], b.inputs['Normal'])
    return m


def box(name, lo, hi, m, bevel=0.0, c=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    lo, hi = V(lo), V(hi)
    for v in bm.verts: v.co = V([(lo[i] + hi[i]) / 2 + v.co[i] * (hi[i] - lo[i]) for i in range(3)])
    if bevel: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=2, affect='EDGES', profile=.5)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(m)
    return link(bpy.data.objects.new(name, me), c)


def cyl(name, a, b, r, m, r2=None, seg=24, c=None):
    a, b = V(a), V(b); d = b - a; bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=d.length)
    bm.transform(Matrix.Translation((a + b) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4())
    for f in bm.faces: f.smooth = len(f.verts) == 4
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(m)
    return link(bpy.data.objects.new(name, me), c)


def tube(name, pts, r, m, c=None, order=4, res=24):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 5; cu.resolution_u = res; cu.use_fill_caps = True
    s = cu.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
    for p, q in zip(s.bezier_points, pts): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
    cu.materials.append(m); return link(bpy.data.objects.new(name, cu), c)


def mesh(name, verts, faces, m, smooth=False, c=None):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    me.update(); return link(bpy.data.objects.new(name, me), c)


def grab(objs, name, scale=1.0, zero=True):
    """собрать импортированные объекты под одну пустышку: центр по XY, низ на 0"""
    bpy.context.view_layer.update()
    ms = [o for o in objs if o.type == 'MESH']
    P = np.array([list(o.matrix_world @ V(k)) for o in ms for k in o.bound_box]); lo, hi = P.min(0), P.max(0)
    e = link(bpy.data.objects.new(name, None))
    mv = Matrix.Scale(scale, 4) @ Matrix.Translation(-V(((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]))) if zero else Matrix.Scale(scale, 4)
    for o in ms:
        w = mv @ o.matrix_world.copy(); o.parent = e; o.matrix_parent_inverse = Matrix(); o.matrix_basis = w
    for o in objs:
        if o.type != 'MESH': bpy.data.objects.remove(o, do_unlink=True)
    return e, (hi - lo) * scale


def glb(k, scale=1.0):
    pre = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{A}/obj/{k}.glb'); return grab([o for o in bpy.data.objects if o not in pre], k, scale)


def ph(n, only=None, scale=1.0):
    with bpy.data.libraries.load(f'{A}/models/{n}/{n}.blend') as (f, t): t.objects = list(f.objects)
    os_ = [o for o in t.objects if o]
    keep = [o for o in os_ if o.type == 'MESH' and (only is None or only(o.name))]
    for o in os_:
        if o in keep: link(o)
    bpy.context.view_layer.update()
    e, s = grab(keep, n, scale)
    for o in os_:
        if o not in keep:
            try: bpy.data.objects.remove(o, do_unlink=True)
            except Exception: pass
    return e, s


def put(e, loc, rz=0.0, s=1.0):
    e.location = loc; e.rotation_euler = (0, 0, rz); e.scale = (s,) * 3; return e


def dup(e, loc, rz=0.0, s=1.0):
    n = link(bpy.data.objects.new(e.name + '_d', None))
    for o in e.children:
        k = o.copy(); link(k); k.parent = n
    return put(n, loc, rz, s)


# ---------- материалы полистиролбетона ----------
def psb_mix(name='psb_wet', wet=True, dots=115.0):
    """цементная масса, забитая белыми гранулами: гранулы — ячейки Вороного в метрах"""
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); nt, b = nodes(m); N, K = nt.nodes, nt.links
    tc = N.new('ShaderNodeTexCoord')
    vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = dots; vo.inputs['Randomness'].default_value = .85; K.new(tc.outputs['Object'], vo.inputs[0])
    cr = N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = .33; cr.color_ramp.elements[1].position = .43
    cr.color_ramp.elements[0].color = (1, 1, 1, 1); cr.color_ramp.elements[1].color = (0, 0, 0, 1); K.new(vo.outputs['Distance'], cr.inputs[0])
    n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 3.0; n1.inputs['Detail'].default_value = 8; K.new(tc.outputs['Object'], n1.inputs[0])
    sp = N.new('ShaderNodeSeparateColor'); K.new(vo.outputs['Color'], sp.inputs[0])
    bc = N.new('ShaderNodeValToRGB'); K.new(sp.outputs[0], bc.inputs[0]); e = bc.color_ramp.elements
    e[0].color = (.26, .275, .30, 1) if wet else (.45, .47, .50, 1); e[1].color = (.66, .68, .71, 1) if wet else (.80, .82, .85, 1)
    gr = N.new('ShaderNodeValToRGB'); K.new(n1.outputs[0], gr.inputs[0]); g = gr.color_ramp.elements; g[0].position = .3; g[1].position = .7
    g[0].color = (.075, .082, .094, 1) if wet else (.17, .18, .195, 1); g[1].color = (.20, .213, .23, 1) if wet else (.30, .31, .325, 1)
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; K.new(cr.outputs[0], mx.inputs[0]); K.new(gr.outputs[0], mx.inputs[6]); K.new(bc.outputs[0], mx.inputs[7]); K.new(mx.outputs[2], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .5 if wet else .85
    if wet: b.inputs['Coat Weight'].default_value = .25; b.inputs['Coat Roughness'].default_value = .3
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .7; bp.inputs['Distance'].default_value = .004; K.new(cr.outputs[0], bp.inputs['Height'])
    if wet:                                                              # крупная зернистость и комки свежей массы
        n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 17; n2.inputs['Detail'].default_value = 7; n2.inputs['Roughness'].default_value = .62; K.new(tc.outputs['Object'], n2.inputs[0]); b2 = N.new('ShaderNodeBump'); b2.inputs['Strength'].default_value = .55; b2.inputs['Distance'].default_value = .03; K.new(n2.outputs[0], b2.inputs['Height']); K.new(b2.outputs[0], bp.inputs['Normal'])
        dk = N.new('ShaderNodeMix'); dk.data_type = 'RGBA'; dk.blend_type = 'MULTIPLY'; dk.inputs[0].default_value = 1; r2 = N.new('ShaderNodeValToRGB'); K.new(n2.outputs[0], r2.inputs[0]); q = r2.color_ramp.elements; q[0].position = .36; q[0].color = (.52, .54, .58, 1); q[1].position = .62; q[1].color = (1, 1, 1, 1); K.new(mx.outputs[2], dk.inputs[6]); K.new(r2.outputs[0], dk.inputs[7]); K.new(dk.outputs[2], b.inputs['Base Color'])
    K.new(bp.outputs[0], b.inputs['Normal'])
    return m


def bead_mat(name='bead', cement=.35):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); nt, b = nodes(m); N, K = nt.nodes, nt.links
    oi = N.new('ShaderNodeObjectInfo'); cr = N.new('ShaderNodeValToRGB'); K.new(oi.outputs['Random'], cr.inputs[0]); e = cr.color_ramp.elements
    e[0].color = (.27, .285, .31, 1); e[0].position = 0; e[1].position = max(.01, cement); e[1].color = (.86, .87, .89, 1)
    K.new(cr.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .55
    b.inputs['Subsurface Weight'].default_value = .15; b.inputs['Subsurface Radius'].default_value = (.002, .002, .002)
    tc = N.new('ShaderNodeTexCoord'); vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 3.2; K.new(tc.outputs['Object'], vo.inputs[0])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .25; bp.inputs['Distance'].default_value = .15; K.new(vo.outputs['Distance'], bp.inputs['Height']); K.new(bp.outputs[0], b.inputs['Normal'])
    return m


def bead_proto():
    """одна гранула вспененного полистирола: чуть мятый шарик радиуса 1"""
    o = bpy.data.objects.get('BEAD')
    if o: return o
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1)
    for v in bm.verts: v.co *= 1 + .1 * noise.noise(v.co * 1.7)
    for f in bm.faces: f.smooth = True
    me = bpy.data.meshes.new('BEAD'); bm.to_mesh(me); bm.free(); me.materials.append(bead_mat())
    o = bpy.data.objects.new('BEAD', me); c = coll('PROTO'); c.objects.link(o); c.hide_render = True; c.hide_viewport = False; o.location = (0, 0, -500)
    return o


def cloud(name, proto=None):
    """объект-облако точек с инстансами гранул (Geometry Nodes): атрибуты radius и rot"""
    proto = proto or bead_proto()
    ng = bpy.data.node_groups.get('INST_' + proto.name)
    if not ng:
        ng = bpy.data.node_groups.new('INST_' + proto.name, 'GeometryNodeTree')
        ng.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry'); ng.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
        N, K = ng.nodes, ng.links; gi, go = N.new('NodeGroupInput'), N.new('NodeGroupOutput')
        mp = N.new('GeometryNodeMeshToPoints'); oi = N.new('GeometryNodeObjectInfo'); oi.inputs['Object'].default_value = proto; oi.inputs['As Instance'].default_value = True
        ip = N.new('GeometryNodeInstanceOnPoints'); a = N.new('GeometryNodeInputNamedAttribute'); a.data_type = 'FLOAT_VECTOR'; a.inputs['Name'].default_value = 'scl'
        r = N.new('GeometryNodeInputNamedAttribute'); r.data_type = 'FLOAT_VECTOR'; r.inputs['Name'].default_value = 'rot'
        e2r = N.new('FunctionNodeEulerToRotation')
        K.new(gi.outputs[0], mp.inputs[0]); K.new(mp.outputs[0], ip.inputs['Points']); K.new(oi.outputs['Geometry'], ip.inputs['Instance'])
        K.new(a.outputs['Attribute'], ip.inputs['Scale']); K.new(r.outputs['Attribute'], e2r.inputs[0]); K.new(e2r.outputs[0], ip.inputs['Rotation']); K.new(ip.outputs[0], go.inputs[0])
    o = link(bpy.data.objects.new(name, bpy.data.meshes.new(name))); md = o.modifiers.new('i', 'NODES'); md.node_group = ng
    return o


def fill_cloud(o, P, S, R=None):
    """P (n,3) позиции, S (n,) или (n,3) радиусы"""
    n = len(P); me = bpy.data.meshes.new(o.name); old = o.data
    me.vertices.add(n); me.vertices.foreach_set('co', np.asarray(P, np.float32).ravel())
    S = np.asarray(S, np.float32); S = np.repeat(S[:, None], 3, 1) if S.ndim == 1 else S
    a = me.attributes.new('scl', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', S.ravel())
    R = np.zeros((n, 3), np.float32) if R is None else np.asarray(R, np.float32)
    a = me.attributes.new('rot', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', R.ravel())
    o.data = me; bpy.data.meshes.remove(old)


def grid_mesh(name, X, Y, m):
    """сетка-поверхность (ny,nx), потом меняем только высоты"""
    ny, nx = X.shape; i = np.arange(ny * nx).reshape(ny, nx)
    q = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    me = bpy.data.meshes.new(name); me.vertices.add(ny * nx); me.loops.add(q.size); me.polygons.add(len(q))
    me.loops.foreach_set('vertex_index', q.ravel()); me.polygons.foreach_set('loop_start', np.arange(0, q.size, 4)); me.polygons.foreach_set('use_smooth', np.ones(len(q), bool))
    me.vertices.foreach_set('co', np.stack([X, Y, X * 0], -1).astype(np.float32).ravel()); me.update(calc_edges=True); me.materials.append(m)
    return link(bpy.data.objects.new(name, me))


def set_heights(o, X, Y, Z):
    o.data.vertices.foreach_set('co', np.stack([X, Y, Z], -1).astype(np.float32).ravel()); o.data.update()


def look(o, p, t, roll=0.0):
    o.location = p; q = (V(t) - V(p)).to_track_quat('-Z', 'Y'); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q @ Euler((0, 0, roll)).to_quaternion()


def light(name, typ, loc, energy, col, size=1.0, target=None, **kw):
    l = bpy.data.lights.new(name, typ); l.energy = energy; l.color = col
    if typ == 'AREA': l.size = size
    elif typ == 'SUN': l.angle = size
    else: l.shadow_soft_size = size
    for k, v in kw.items(): setattr(l, k, v)
    o = link(bpy.data.objects.new(name, l)); o.location = loc
    if target is not None: o.rotation_euler = (V(target) - V(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


def night_world(horizon=(.030, .062, .17), zenith=(.0022, .0045, .016), k=1.0):
    """чёрно-синий фон: градиент от тёмно-синего горизонта к чёрному верху"""
    w = bpy.data.worlds.new('night'); bpy.context.scene.world = w; w.use_nodes = True; N, K = w.node_tree.nodes, w.node_tree.links
    bg = N['Background']; tc = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); r = N.new('ShaderNodeValToRGB')
    K.new(tc.outputs['Generated'], s.inputs[0]); K.new(s.outputs[2], r.inputs[0]); K.new(r.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = k
    e = r.color_ramp.elements; e[0].position = 0; e[0].color = (*horizon, 1); e[1].position = .55; e[1].color = (*zenith, 1); r.color_ramp.interpolation = 'EASE'
    return w
