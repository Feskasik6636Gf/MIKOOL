"""Дом с плоской крышей, двор, улица, соседи. Всё ночью, чёрно-синий фон."""
from common import *
import random


def multi(name, boxes, m, bevel=0.0, c=None):
    bm = bmesh.new()
    for lo, hi in boxes:
        r = bmesh.ops.create_cube(bm, size=1)
        for v in r['verts']: v.co = V([(lo[i] + hi[i]) / 2 + v.co[i] * (hi[i] - lo[i]) for i in range(3)])
    if bevel: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=2, affect='EDGES', profile=.5)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(m)
    return link(bpy.data.objects.new(name, me), c)


def P3(ax, n, u, z): return (u, n, z) if ax == 'y' else (n, u, z)
def B3(ax, n0, n1, u0, u1, z0, z1):
    a, b = P3(ax, min(n0, n1), min(u0, u1), min(z0, z1)), P3(ax, max(n0, n1), max(u0, u1), max(z0, z1)); return a, b


def wall(name, ax, n0, n1, u0, u1, z0, z1, ops, m):
    us = sorted({u0, u1, *[o[0] for o in ops], *[o[1] for o in ops]}); zs = sorted({z0, z1, *[o[2] for o in ops], *[o[3] for o in ops]}); bx = []
    for a, b in zip(us, us[1:]):
        for c, d in zip(zs, zs[1:]):
            uc, zc = (a + b) / 2, (c + d) / 2
            if any(o[0] < uc < o[1] and o[2] < zc < o[3] for o in ops): continue
            bx.append(B3(ax, n0, n1, a, b, c, d))
    return multi(name, bx, m)


def glass():
    m = bpy.data.materials.get('glass')
    if m: return m
    m = bpy.data.materials.new('glass'); m.use_nodes = True; N, K = m.node_tree.nodes, m.node_tree.links; N.clear()
    o = N.new('ShaderNodeOutputMaterial'); mx = N.new('ShaderNodeMixShader'); t = N.new('ShaderNodeBsdfTransparent'); g = N.new('ShaderNodeBsdfGlossy'); f = N.new('ShaderNodeFresnel')
    t.inputs[0].default_value = (.86, .92, .95, 1); g.inputs['Roughness'].default_value = .02; f.inputs[0].default_value = 1.6
    K.new(f.outputs[0], mx.inputs[0]); K.new(t.outputs[0], mx.inputs[1]); K.new(g.outputs[0], mx.inputs[2]); K.new(mx.outputs[0], o.inputs[0]); return m


def window(name, ax, face, inn, u0, u1, z0, z1, mull=(), trans=None, sill=True):
    """окно: рама, импосты, стекло, откос, отлив; face — наружная плоскость стены, inn — направление внутрь (+1/-1)"""
    fr = mat('frame', (.018, .02, .024), .35, .3); w = .065; n0, n1 = face + inn * .13, face + inn * .2; bx = []
    bx += [B3(ax, n0, n1, u0, u0 + w, z0, z1), B3(ax, n0, n1, u1 - w, u1, z0, z1), B3(ax, n0, n1, u0 + w, u1 - w, z0, z0 + w), B3(ax, n0, n1, u0 + w, u1 - w, z1 - w, z1)]
    for k in mull:
        u = u0 + (u1 - u0) * k; bx.append(B3(ax, n0, n1, u - w * .6, u + w * .6, z0 + w, z1 - w))
    if trans: bx.append(B3(ax, n0, n1, u0 + w, u1 - w, z0 + (z1 - z0) * trans - .03, z0 + (z1 - z0) * trans + .03))
    multi(name + '_fr', bx, fr, .006)
    gn = face + inn * .165; q = [P3(ax, gn, u, z) for u, z in ((u0 + w * .5, z0 + w * .5), (u1 - w * .5, z0 + w * .5), (u1 - w * .5, z1 - w * .5), (u0 + w * .5, z1 - w * .5))]
    if (inn > 0) != (ax == 'y'): q = q[::-1]                             # нормаль наружу
    if ax == 'x' and inn < 0: q = q[::-1]
    g = mesh(name + '_gl', q, [(0, 1, 2, 3)], glass()); g.visible_shadow = False
    if sill: a, b = B3(ax, face - inn * .06, face + inn * .14, u0 - .04, u1 + .04, z0 - .035, z0); box(name + '_sill', a, b, mat('tin', (.05, .055, .065), .35, .9), .008)


def curtain(ax, n, u0, u1, z0, z1, m, amp=.035, k=34):
    nu = 90; vs, fs = [], []
    for j, z in enumerate((z0, z1)):
        for i in range(nu + 1):
            u = u0 + (u1 - u0) * i / nu; vs.append(P3(ax, n + amp * math.sin(u * k) + .4 * amp * math.sin(u * k * 2.3 + 1), u, z))
    for i in range(nu): fs.append((i, i + 1, nu + 2 + i, nu + 1 + i))
    return mesh('curt', vs, fs, m, True)


def lamp_warm(loc, e, r=.1): return light('room', 'POINT', loc, e, (1, .62, .3), r)


def house(rooms=True, roofkit=True):
    hx, hy = L / 2, D / 2
    pl = pbr('plaster', 'white_plaster_rough_01', 2.0, (.95, .96, 1.0), .5, 1, 0, .35, (.72, .74, .78)); wd = pbr('planks', 'dark_planks', 2.4, (1.5, 1.05, .72), .5)
    cn = pbr('concrete', 'concrete_wall_008', 3.0, (.9, .93, 1), .35); br = pbr('brick', 'brick_wall_10', 1.8, (.8, .8, .85), .6)
    tin = mat('tin', (.05, .055, .065), .35, .9); inn = mat('inwall', (.62, .55, .46), .9); lin = mat('linen', (.75, .70, .62), .9, Transmission_Weight=0.0)
    blk = mat('black', (.015, .016, .02), .4, .4)
    T = .3; z1 = 3.25                                                    # отметка межэтажного пояса
    F1 = [(-5.3, -1.5, .42, 2.75), (.05, 1.25, .18, 2.55), (2.5, 5.2, .95, 2.65)]
    F2 = [(-5.2, -3.2, 3.95, 5.75), (-1.7, 1.7, 3.5, 5.85), (3.2, 5.2, 3.95, 5.75)]
    S1 = [(-3.2, -.8, .95, 2.65), (1.3, 3.4, .95, 2.65)]; S2 = [(-3.4, -1.6, 3.95, 5.75), (.6, 3.2, 3.95, 5.75)]
    # цоколь
    multi('plinth', [((-hx - .05, -hy - .05, -.3), (hx + .05, hy + .05, .16))], cn, .015)
    # стены: низ — доска и кирпич, верх — штукатурка
    wall('w_f1', 'y', -hy, -hy + T, -hx, hx, .16, z1, F1, wd); wall('w_f2', 'y', -hy - .12, -hy + T, -hx - .12, hx - T, z1 + .12, TOP + PAR, F2, pl)
    wall('w_b', 'y', hy - T, hy, -hx, hx, .16, TOP + PAR, [(-4, -2, 1, 2.6), (2, 4, 3.9, 5.7)], pl)
    wall('w_r1', 'x', hx - T, hx, -hy + T, hy - T, .16, z1, S1, br); wall('w_r2', 'x', hx - T, hx + .12, -hy - .12 + .0, hy, z1 + .12, TOP + PAR, S2, pl)
    wall('w_l', 'x', -hx, -hx + T, -hy + T, hy - T, .16, TOP + PAR, [(-2.5, -.8, .95, 2.6), (-2.5, -.8, 3.95, 5.7), (1, 3, 3.95, 5.7)], pl)
    multi('belt', [((-hx - .17, -hy - .17, z1), (hx + .17, hy + .05, z1 + .12))], tin, .01)
    # плиты
    multi('slab1', [((-hx + T, -hy + T, 3.0), (hx - T, hy - T, 3.24)), ((-hx + T, -hy + T, .1), (hx - T, hy - T, .17))], cn)
    multi('roofslab', [((X0, Y0, TOP - .24), (X1, Y1, TOP))], pbr('roofconc', 'concrete_floor_02', 3.2, (.62, .66, .74), .4))
    # парапет: колпак с фаской, капельник, стыки
    cp = []; o_, i_ = .19, .05; z = TOP + PAR
    for a, b in (((-hx - o_, -hy - o_), (hx + o_, -hy + T + i_)), ((-hx - .06, hy - T - i_), (hx + o_, hy + .06)), ((-hx - .06, -hy + T + i_), (-hx + T + i_, hy - T - i_)), ((hx - T - i_, -hy + T + i_), (hx + o_, hy - T - i_))): cp.append(((*a, z), (*b, z + .035)))
    multi('coping', cp, tin, .008); st = []
    for i in range(-2, 3): st.append(((i * 2.3 - .02, -hy - o_ - .004, z - .003), (i * 2.3 + .02, -hy + T + i_ + .004, z + .045)))
    for i in range(-1, 2): st.append(((hx - T - i_ - .004, i * 2.3 - .02, z - .003), (hx + o_ + .004, i * 2.3 + .02, z + .045)))
    multi('seams', st, tin, .003)
    # внутренняя сторона парапета
    ip = pbr('parin', 'concrete_floor_worn_001', 2.4, (.72, .76, .84), .4); e = .012
    multi('parin', [((X0, Y0, TOP), (X1, Y0 + e, z)), ((X0, Y1 - e, TOP), (X1, Y1, z)), ((X0, Y0, TOP), (X0 + e, Y1, z)), ((X1 - e, Y0, TOP), (X1, Y1, z))], ip)
    # окна
    f = -hy; g = -hy - .12
    window('a', 'y', f, 1, *F1[0], (.333, .666)); window('c', 'y', f, 1, *F1[2], (.5,))
    window('d', 'y', g, 1, *F2[0], (.5,)); window('e', 'y', g, 1, *F2[1], (.3, .7), sill=False); window('g', 'y', g, 1, *F2[2], (.5,))
    for i, s in enumerate(S1): window(f'h{i}', 'x', hx, -1, *s, (.5,))
    for i, s in enumerate(S2): window(f'i{i}', 'x', hx + .12, -1, *s, (.5,))
    # дверь с остеклением, козырёк, ступени, ручка, номер
    x0, x1, a, b = F1[1]; box('door', (x0 + .06, f + .15, a), (x1 - .28, f + .21, b - .06), pbr('doorw', 'wood_floor_deck', 1.6, (.8, .5, .3), .3), .01)
    box('door2', (x1 - .26, f + .16, a + .05), (x1 - .06, f + .17, b - .08), mat('milk', (.9, .8, .6), .6, emit=(1, .6, .28), es=1.6)); multi('dfr', [((x0, f + .13, a), (x0 + .06, f + .22, b)), ((x1 - .06, f + .13, a), (x1, f + .22, b)), ((x0, f + .13, b - .06), (x1, f + .22, b)), ((x1 - .29, f + .13, a), (x1 - .25, f + .22, b))], mat('frame'), .005)
    cyl('handle', (x1 - .36, f + .09, 1.0), (x1 - .36, f + .09, 1.75), .016, mat('steel', (.6, .62, .65), .25, 1)); multi('hh', [((x1 - .37, f + .09, z_), (x1 - .35, f + .16, z_ + .02)) for z_ in (1.1, 1.63)], mat('steel'))
    multi('canopy', [((-.55, f - 1.35, 2.78), (1.85, f, 2.94))], tin, .01); multi('cansof', [((-.52, f - 1.32, 2.765), (1.82, f, 2.782))], wd)
    multi('led', [((-.4, f - 1.2, 2.756), (1.7, f - 1.17, 2.766))], mat('ledm', (1, .8, .5), .5, emit=(1, .68, .36), es=14)); light('canl', 'AREA', (.65, f - .7, 2.74), 22, (1, .66, .36), .9, (.65, f - .7, 0))
    multi('steps', [((-.35, f - 1.25, -.02), (1.65, f, .16)), ((-.35, f - 1.6, -.02), (1.65, f - 1.25, .08))], cn, .012)
    # ограждение французского балкона
    ry = g - .1; multi('rail', [((-1.75, ry - .02, 4.5), (1.75, ry + .02, 4.54)), ((-1.75, ry - .02, 3.42), (1.75, ry + .02, 3.46))] + [((x - .012, ry - .012, 3.44), (x + .012, ry + .012, 4.52)) for x in np.linspace(-1.73, 1.73, 26)], mat('frame'))
    # водостоки
    for x in (-hx - .2, 2.15):
        y = g - .02 if x > 0 else g + .3
        cyl('dp', (x, y - .06, .25), (x, y - .06, TOP + .1), .05, blk); box('hop', (x - .11, y - .16, TOP + .05), (x + .11, y + .02, TOP + .3), blk, .012); tube('dpe', [(x, y - .06, .3), (x, y - .1, .16), (x, y - .3, .1)], .05, blk)
        for z_ in (1, 2.4, 4.2, 5.7): cyl('cl', (x, y - .06, z_), (x, y - .06, z_ + .04), .062, tin)
    # бра
    for x, z_ in ((-.45, 2.15), (1.85, 2.15), (-5.75, 2.15)):
        box('bra', (x - .045, f - .1, z_ - .14), (x + .045, f, z_ + .14), blk, .01); light('bral', 'SPOT', (x, f - .1, z_ - .15), 26, (1, .66, .36), .03, (x, f - .02, 0), spot_size=1.5, spot_blend=.8); light('brau', 'SPOT', (x, f - .1, z_ + .15), 18, (1, .66, .36), .03, (x, f - .02, 9), spot_size=1.3, spot_blend=.8)
    # комнаты
    if rooms:
        bx = []
        for zz0, zz1 in ((.17, 3.0), (3.24, TOP - .24)):
            bx += [((-hx + T, -1.05, zz0), (hx - T, -1.0, zz1)), ((-1.15 if zz0 < 1 else -2.4, -hy + T, zz0), (-1.1 if zz0 < 1 else -2.35, -1.0, zz1)), ((1.9 if zz0 < 1 else 2.3, -hy + T, zz0), (1.95 if zz0 < 1 else 2.35, -1.0, zz1)), ((-hx + T, -hy + T, zz1 - .02), (hx - T, hy - T, zz1))]
        multi('rooms', bx, inn); multi('floors', [((-hx + T, -hy + T, .17), (hx - T, -1.05, .19)), ((-hx + T, -hy + T, 3.24), (hx - T, -1.05, 3.26))], pbr('parket', 'wood_floor_deck', 1.6, (1, .8, .6), .1))
        for x, zz, e in ((-3.4, 2.35, 52), (.6, 2.4, 20), (4, 2.35, 38), (-4, 5.5, 32), (0, 5.5, 48), (4, 5.5, 28)):
            lamp_warm((x, -2.6, zz), e); cyl('cord', (x, -2.6, zz), (x, -2.6, zz + .55), .006, blk)
            s = cyl('shade', (x, -2.6, zz - .04), (x, -2.6, zz + .16), .24, mat('shade', (1, .8, .5), .8, emit=(1, .62, .3), es=5), .1)
            s.visible_shadow = False
        for (a, b, c, d), n in ((F1[0], f), (F1[2], f), (F2[0], g), (F2[1], g), (F2[2], g)):
            w = (b - a) * .17; curtain('y', n + .36, a - .05, a + w, c - .1 if c > 1 else c, d + .1, lin); curtain('y', n + .36, b - w, b + .05, c - .1 if c > 1 else c, d + .1, lin)
        so = mat('sofa', (.10, .16, .22), .9); multi('sofa', [((-4.6, -1.95, .19), (-2.4, -1.1, .62)), ((-4.6, -1.35, .6), (-2.4, -1.1, 1.0)), ((-4.8, -1.95, .19), (-4.55, -1.1, .82)), ((-2.45, -1.95, .19), (-2.2, -1.1, .82))], so, .05)
        multi('pics', [((-4.3, -1.09, 1.35), (-3.5, -1.06, 2.3)), ((-3.3, -1.09, 1.35), (-2.7, -1.06, 2.3)), ((3.3, -1.09, 1.4), (4.6, -1.06, 2.2)), ((-.7, -1.09, 4.3), (.6, -1.06, 5.3))], mat('pic', (.12, .2, .3), .6), .01)
        multi('table', [((3.0, -2.9, .9), (4.8, -2.1, .95))] + [((x, y, .19), (x + .06, y + .06, .9)) for x in (3.05, 4.7) for y in (-2.85, -2.2)], mat('tab', (.3, .17, .09), .5), .008)
        for y in (2.2, ): lamp_warm((4.3, y, 2.3), 45); lamp_warm((4.3, y, 5.4), 45)
        lamp_warm((-4.3, 2, 5.4), 30)
    # кондиционер, щиток, труба
    ac, _ = ph('exterior_aircon_unit', lambda n: n == 'exterior_aircon_unit'); put(ac, (hx + .34, -.1, 4.35), math.pi / 2); multi('acb', [((hx + .1, -.4, 4.3), (hx + .55, -.36, 4.35)), ((hx + .1, .16, 4.3), (hx + .55, .2, 4.35))], blk)
    ub, _ = ph('utility_box_01'); put(ub, (hx + .3, 3.9, 0), math.pi / 2)
    if roofkit:
        gal = pbr('galv', 'concrete_floor_worn_001', 1.0, (.9, .95, 1.05), .05, .5); gal.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = .85
        for x, y, r, h in ((-3.9, 3.1, .13, 1.25), (-3.35, 3.1, .09, 1.0), (4.4, 3.2, .16, 1.35)):
            cyl('vent', (x, y, TOP), (x, y, TOP + h), r, gal, seg=40); cyl('cap', (x, y, TOP + h + .07), (x, y, TOP + h + .22), r * 1.75, gal, .02, 40); cyl('col', (x, y, TOP + h - .05), (x, y, TOP + h), r * 1.15, gal, seg=40)
            for k in range(3): t = k * 2.09; cyl('leg', (x + r * math.cos(t), y + r * math.sin(t), TOP + h - .04), (x + r * 1.3 * math.cos(t), y + r * 1.3 * math.sin(t), TOP + h + .08), .008, gal)
        multi('chim', [((1.2, 2.5, TOP), (2.1, 3.2, TOP + 1.5))], br); multi('chimc', [((1.1, 2.4, TOP + 1.5), (2.2, 3.3, TOP + 1.57))], tin, .01)


def grass_protos():
    out = []
    with bpy.data.libraries.load(f'{A}/models/grass_medium_01/grass_medium_01.blend') as (f, t): t.objects = [n for n in f.objects if n.endswith('LOD0')]
    c = coll('PROTO'); c.hide_render = True
    for o in t.objects:
        if o and o.type == 'MESH' and o.dimensions.z > .09: c.objects.link(o); o.location = (0, 0, -500); out.append(o)
    return out


def yard(grass=True, trees=True):
    random.seed(4); rng = np.random.default_rng(4)
    gr = pbr('lawn', 'leafy_grass', 3.0, (.30, .42, .34), .6); pv = pbr('paver', 'concrete_pavers_02', 2.4, (.78, .82, .92), .6); asp = pbr('asph', 'asphalt_02', 4.0, (.6, .66, .8), .5, .75)
    mesh('lawn', [(-90, -90, -.03), (90, -90, -.03), (90, 90, -.03), (-90, 90, -.03)], [(0, 1, 2, 3)], gr)
    multi('pave', [((-7.4, -8.6, -.05), (11.6, -4.4, .012)), ((6.0, -4.4, -.05), (11.6, 6.2, .012)), ((-.6, -12.0, -.05), (1.9, -8.6, .012))], pv)
    kb = pbr('kerb', 'concrete_wall_008', 2.0, (.95, 1, 1.05), .3)
    multi('kerbs', [((-7.52, -8.72, -.05), (-.6, -8.6, .07)), ((1.9, -8.72, -.05), (11.72, -8.6, .07)), ((11.6, -8.6, -.05), (11.72, 6.2, .07)), ((-7.52, -8.6, -.05), (-7.4, -4.4, .07)), ((-60, -12.12, -.05), (60, -12.0, .1)), ((-60, -19.1, -.05), (60, -18.95, .1))], kb, .01)
    multi('road', [((-60, -18.95, -.06), (60, -12.12, -.012))], asp); multi('dash', [((x, -15.6, -.012), (x + 2, -15.48, -.009)) for x in range(-50, 50, 5)], mat('line', (.75, .78, .82), .6))
    # фонари
    for x, y in ((-9.5, -11.4), (13.5, -11.4), (-24, -11.4), (29, -11.4), (14.5, 9)):
        e, _ = ph('street_lamp_01') if 'street_lamp_01' not in bpy.data.objects else (dup(bpy.data.objects['street_lamp_01'], (0, 0, 0)), 0)
        put(e, (x, y, 0), 0, 1.15); light('sl', 'POINT', (x, y, 3.9), 150, (1, .62, .3), .12)
        b = cyl('bulb', (x, y, 3.78), (x, y, 3.98), .05, mat('bulb', (1, .8, .5), .5, emit=(1, .66, .34), es=60)); b.visible_shadow = False
    # забор из доски с бетонными столбами позади и сбоку
    wd = pbr('fence', 'dark_planks', 2.0, (.95, .85, .8), .5); bx, ps = [], []
    for x in np.arange(-14, 17.6, .16): bx.append(((x, 11, .12), (x + .135, 11.03, 1.85)))
    for y in np.arange(-8.4, 11, .16): bx.append(((-14.03, y, .12), (-14, y + .135, 1.85))); bx.append(((17.6, y, .12), (17.63, y + .135, 1.85)))
    for x in np.arange(-14, 18, 2.6): ps.append(((x - .09, 10.93, 0), (x + .09, 11.11, 2.0)))
    for y in np.arange(-8.4, 11, 2.6): ps += [((-14.1, y - .09, 0), (-13.92, y + .09, 2.0)), ((17.52, y - .09, 0), (17.7, y + .09, 2.0))]
    multi('fence', bx, wd); multi('posts', ps, kb, .01)
    if trees:
        for i, (x, y, s, r) in enumerate(((-10.6, -2.5, 1.35, .3), (-11.2, 6.5, 1.7, 2.1), (15, 2.8, 1.5, 4), (-3, 14.5, 1.9, 1.2), (8, 14.8, 1.8, 5), (-12, -9.6, 1.2, 3.3), (22, -3, 1.9, .7), (-21, 2, 2, 2.7))):
            if i == 0: t, _ = ph('tree_small_02', lambda n: n in ('tree_small_02_LOD1',)); t.name = 'TREE'; put(t, (x, y, -.05), r, s)
            else: dup(bpy.data.objects['TREE'], (x, y, -.05), r, s)
        for n, pts in (('shrub_01', [(-6.6, -5.0), (-5.6, -5.05), (-4.4, -5.0), (-3.4, -5.1), (-2.4, -5.0), (3.3, -5.05), (4.4, -5.0), (5.3, -5.1)]),):
            k, _ = ph(n, lambda q: q.endswith('h_LOD1')); k.name = 'SHR'; put(k, (-6.6, -5, 0), 0, 1.6)
            for x, y in pts[1:]:
                for q in range(2): dup(k, (x + random.uniform(-.25, .25), y + random.uniform(-.12, .1), 0), random.uniform(0, 6), random.uniform(1.3, 2.1))
        multi('bed', [((-7.0, -5.45, -.02), (-1.2, -4.56, .05)), ((2.6, -5.45, -.02), (6.0, -4.56, .05))], mat('soil', (.035, .028, .022), .95), .01)
    if grass:
        pr = grass_protos()
        n = 46000; x = rng.uniform(-14, 17.6, n); y = rng.uniform(-11.9, 11, n)
        ok = ~((x > -7.55) & (x < 11.75) & (y > -8.75) & (y < 6.25)) & ~((x > -.7) & (x < 2) & (y < -8.5)) & ~((np.abs(x) < 6.1) & (np.abs(y) < 4.6)); ok |= (x > -7.4) & (x < 11.6) & (y > 6.3); x, y = x[ok], y[ok]; n = len(x)
        ix = rng.integers(0, len(pr), n)
        for i, o in enumerate(pr):
            q = ix == i; c = cloud(f'grass{i}', o); fill_cloud(c, np.stack([x[q], y[q], np.full(q.sum(), -.03)], -1), rng.uniform(1.0, 1.9, q.sum()), np.stack([np.zeros(q.sum()), np.zeros(q.sum()), rng.uniform(0, 6.28, q.sum())], -1))


def glow_windows(name, share=.42):
    """случайные окна соседей горят тёплым"""
    m = bpy.data.materials[name]; nt, b = nodes(m); N, K = nt.nodes, nt.links; tc = N.new('ShaderNodeTexCoord'); vm = N.new('ShaderNodeVectorMath'); vm.operation = 'SNAP'; K.new(tc.outputs['Object'], vm.inputs[0]); vm.inputs[1].default_value = (2.4, 2.9, 2.4); ge = N.new('ShaderNodeTexWhiteNoise'); K.new(vm.outputs[0], ge.inputs[0]); col = b.inputs['Base Color'].links[0].from_socket
    c = N.new('ShaderNodeValToRGB'); K.new(ge.outputs[0], c.inputs[0]); c.color_ramp.interpolation = 'CONSTANT'; e = c.color_ramp.elements
    e[0].position = 0; e[0].color = (1, .5, .17, 1); e[1].position = share * .6; e[1].color = (1, .68, .34, 1); q = e.new(share * .85); q.color = (.35, .55, 1, 1); q = e.new(share); q.color = (0, 0, 0, 1)
    bw = N.new('ShaderNodeRGBToBW'); K.new(col, bw.inputs[0]); r = N.new('ShaderNodeMapRange'); K.new(bw.outputs[0], r.inputs[0]); r.inputs[1].default_value = .30; r.inputs[2].default_value = .12; r.inputs[3].default_value = .02; r.inputs[4].default_value = 1
    K.new(c.outputs[0], b.inputs['Emission Color']); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; K.new(r.outputs[0], mu.inputs[0]); mu.inputs[1].default_value = 1.35
    # чтобы окна не были залиты одним цветом: переплёты, свет от люстры сверху, шторы
    M = lambda op, a, v=None, w=None: (lambda n: (setattr(n, 'operation', op), [K.new(q, n.inputs[i]) if hasattr(q, 'is_output') else setattr(n.inputs[i], 'default_value', q) for i, q in enumerate((a, v, w)) if q is not None], n.outputs[0])[2])(N.new('ShaderNodeMath'))
    sx = N.new('ShaderNodeSeparateXYZ'); K.new(tc.outputs['Object'], sx.inputs[0]); u = M('ADD', sx.outputs[0], sx.outputs[2]); z = M('MULTIPLY', sx.outputs[1], -1.0)   # в модели вверх смотрит −Y
    fu, fz = M('FRACT', M('DIVIDE', u, .68)), M('FRACT', M('DIVIDE', z, 1.45)); fr = M('MULTIPLY', M('GREATER_THAN', fu, .085), M('GREATER_THAN', fz, .05)); top = M('MULTIPLY_ADD', M('POWER', M('FRACT', M('DIVIDE', z, 2.9)), 1.6), .95, .30)
    cu = M('MULTIPLY_ADD', M('SINE', M('MULTIPLY', u, 34.0)), .16, .84); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.1; K.new(tc.outputs['Object'], nz.inputs[0]); sh = M('MULTIPLY_ADD', nz.outputs[0], 1.5, .12)
    K.new(M('MULTIPLY', M('MULTIPLY', mu.outputs[0], M('MULTIPLY_ADD', fr, .93, .07)), M('MULTIPLY', M('MULTIPLY', top, cu), sh)), b.inputs['Emission Strength'])


def city():
    """соседние дома: модели, уходящие в тёмно-синюю дымку"""
    pk, s = glb('panelka'); glow_windows('m_building_windows'); k = 17.0 / s[2]; put(pk, (-21, 27, 0), .25, k); dup(pk, (28, 34, 0), -.4, k); dup(pk, (2, 48, 0), 0, k * 1.25); dup(pk, (-48, 40, 0), .5, k * 1.1); dup(pk, (52, 30, 0), -.8, k)
    bl, s = glb('block'); k = 11.5 / s[2]; put(bl, (27, 10, 0), math.pi / 2 + .1, k); dup(bl, (-32, 8, 0), -math.pi / 2, k)
    br, s = glb('brick'); k = 10.5 / s[2]; put(br, (-27, -5, 0), .5, k); dup(br, (12, 24, 0), -.1, k); dup(br, (42, 4, 0), -.8, k)
    mn, s = glb('manor'); k = 9.0 / s[2]; put(mn, (-5, 27, 0), math.pi, k); dup(mn, (36, -30, 0), 0, k)
    # тёплые огни дальних окон и города
    rng = np.random.default_rng(8); n = 420; a = rng.uniform(-math.pi, math.pi, n); r = rng.uniform(75, 170, n); z = rng.gamma(2.2, 3.2, n)
    bm = bpy.data.meshes.new('CL'); b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=1, radius=1); b.to_mesh(bm); b.free(); bm.materials.append(mat('citylight', (1, .7, .4), .5, emit=(1, .62, .28), es=26))
    o = bpy.data.objects.new('CL', bm); coll('PROTO').objects.link(o); coll('PROTO').hide_render = True; c = cloud('citylights', o); fill_cloud(c, np.stack([np.sin(a) * r, np.cos(a) * r, z + .5], -1), rng.uniform(.05, .16, n)); c.visible_diffuse = c.visible_glossy = False


def sky(stars=True):
    """чёрно-синее небо: градиент, рваные облака, звёзды"""
    w = night_world((.0105, .024, .078), (.0009, .0019, .0075)); N, K = w.node_tree.nodes, w.node_tree.links; bg = N['Background']; base = bg.inputs[0].links[0].from_socket; tc = next(n for n in N if n.type == 'TEX_COORD')
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.6, 1.6, 5.5); K.new(tc.outputs['Generated'], mp.inputs[0]); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.5; n.inputs['Detail'].default_value = 9; n.inputs['Roughness'].default_value = .58; n.inputs['Distortion'].default_value = .5; K.new(mp.outputs[0], n.inputs[0])
    r = N.new('ShaderNodeValToRGB'); K.new(n.outputs[0], r.inputs[0]); e = r.color_ramp.elements; e[0].position = .48; e[0].color = (0, 0, 0, 1); e[1].position = .8; e[1].color = (.010, .022, .066, 1)
    a = N.new('ShaderNodeMix'); a.data_type = 'RGBA'; a.blend_type = 'ADD'; a.inputs[0].default_value = 1; K.new(base, a.inputs[6]); K.new(r.outputs[0], a.inputs[7]); out = a.outputs[2]
    if stars:
        v = N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 130; K.new(tc.outputs['Generated'], v.inputs[0]); q = N.new('ShaderNodeValToRGB'); K.new(v.outputs['Distance'], q.inputs[0]); e = q.color_ramp.elements; e[0].position = .03; e[0].color = (.5, .62, 1, 1); e[1].position = .065; e[1].color = (0, 0, 0, 1)
        sp = N.new('ShaderNodeSeparateColor'); K.new(v.outputs['Color'], sp.inputs[0]); t = N.new('ShaderNodeMath'); t.operation = 'GREATER_THAN'; t.inputs[1].default_value = .84; K.new(sp.outputs[0], t.inputs[0])
        b = N.new('ShaderNodeMix'); b.data_type = 'RGBA'; b.blend_type = 'ADD'; K.new(t.outputs[0], b.inputs[0]); K.new(out, b.inputs[6]); K.new(q.outputs[0], b.inputs[7]); out = b.outputs[2]
    K.new(out, bg.inputs[0]); w.cycles.sampling_method = 'MANUAL'; w.cycles.sample_map_resolution = 256
    light('moon', 'SUN', (0, 0, 30), 2.3, (.40, .58, 1), .02).rotation_euler = (math.radians(50), math.radians(14), math.radians(42))
    light('rim', 'SUN', (0, 0, 30), 1.2, (.24, .42, 1), .1).rotation_euler = (math.radians(62), 0, math.radians(165))
