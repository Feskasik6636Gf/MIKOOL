# assets.py - new assets for "A Thousand Days with Death": Death, scythe, yellow pickup, lake, tally wall, shards,
# plus an IK pose helper for lib/people.py characters. Built only with toonlib (T) prims.
import math, random
import bpy, bmesh
from mathutils import Vector, Matrix, Euler
import toonlib as T
import people as P

_MC = {}


def M(name, color, **kw):
    if name not in _MC:
        _MC[name] = T.toon(name, color, **kw)
    return _MC[name]


def F(name, color, strength=1.0):
    k = "F" + name
    if k not in _MC:
        _MC[k] = T.flat(name, color, strength)
    return _MC[k]


def empty(name, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    e.location, e.rotation_euler = loc, rot
    if parent:
        e.parent = parent
    return e


def mesh_obj(name, verts, faces, mat, loc=(0, 0, 0), outline=0.0, parent=None, solid=0.0):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = loc
    ob.data.materials.append(mat)
    if solid:
        s = ob.modifiers.new("Solid", "SOLIDIFY")
        s.thickness = solid
        s.offset = 0
    if outline:
        sol = ob.modifiers.new("Outline", "SOLIDIFY")
        sol.thickness = outline
        sol.offset = 1.0
        sol.use_flip_normals = True
        sol.use_rim = False
        sol.material_offset = len(ob.data.materials)
        ob.data.materials.append(T.ink_for(mat))
    if parent:
        ob.parent = parent
    return ob


# ------------------------------------------------------------------ SCYTHE
def build_scythe(name="Scythe", parent=None, length=2.1):
    root = empty(name, parent=parent)
    wood = M(name + "_wood", "#5b3a2a")
    steel = M(name + "_steel", "#cfd6e6", rim=True, hi=True)
    T.limb(name + "_shaft", (0, 0, -length * 0.45), (0, 0, length * 0.55), 0.028, wood, outline=0.008, parent=root)
    T.prim("sphere", name + "_cap", wood, loc=(0, 0, -length * 0.45), size=(0.04, 0.04, 0.04), outline=0.006, parent=root)
    # blade: crescent in the XZ plane, sweeping toward -X from the top of the shaft
    top = length * 0.55
    n = 14
    outer, inner = [], []
    R, cx, cz = 0.62, -0.50, top
    for i in range(n + 1):
        a = math.radians(8 + 78 * i / n)          # arc from the shaft out and down
        outer.append((cx + R * math.cos(a) * 0.0 + (-R * math.sin(a)) + 0.62 * 0, 0, cz + R * math.cos(a) * 0.55 - 0.18))
    verts, faces = [], []
    pts_o, pts_i = [], []
    for i in range(n + 1):
        t = i / n
        x = -0.95 * t
        z = top + 0.05 + 0.34 * math.sin(math.pi * (0.15 + 0.85 * t) * 0.9) - 0.42 * t * t
        w = 0.17 * (1 - t) ** 0.8 + 0.008
        pts_o.append((x, 0, z + w * 0.5))
        pts_i.append((x, 0, z - w * 0.5))
    verts = pts_o + pts_i
    for i in range(n):
        faces.append((i, i + 1, n + 1 + i + 1, n + 1 + i))
    mesh_obj(name + "_blade", verts, faces, steel, outline=0.007, parent=root, solid=0.02)
    return root


# ------------------------------------------------------------------ DEATH
def build_death(loc=(0, 0, 0), rot_z=0.0, name="Death"):
    """Tall hooded reaper, ~2.1 m. Faces -Y. Returns dict with root, arms (shoulder/elbow empties), hand empties."""
    root = empty(name + "_Root", loc, (0, 0, rot_z))
    robe = M(name + "_robe", "#2a2740", rim=True, rim_amt=0.6)
    robe2 = M(name + "_robe2", "#1c1a2e")
    bone = M(name + "_bone", "#efe7d2", rim=True, hi=True)
    void = F(name + "_void", "#07060d")
    glow = F(name + "_glow", "#9dffd0", 3.0)
    # body: layered cones
    T.limb(name + "_skirt", (0, 0, 0.02), (0, 0, 1.55), 0.62, robe, r2=0.24, outline=0.014, parent=root)
    T.limb(name + "_hem", (0, 0, 0.0), (0, 0, 0.16), 0.66, robe2, r2=0.62, outline=0.012, parent=root)
    T.prim("sphere", name + "_shoulders", robe, loc=(0, 0, 1.52), size=(0.44, 0.27, 0.17), outline=0.013, parent=root)
    # hood
    T.prim("sphere", name + "_hood", robe, loc=(0, 0.04, 1.82), size=(0.30, 0.33, 0.37), outline=0.014, parent=root)
    T.prim("sphere", name + "_hoodpt", robe, loc=(0, 0.2, 2.0), size=(0.12, 0.14, 0.2), rot=(0.7, 0, 0), outline=0.01, parent=root)
    T.prim("sphere", name + "_hole", void, loc=(0, -0.06, 1.80), size=(0.215, 0.13, 0.27), parent=root)
    # skull
    T.prim("sphere", name + "_skull", bone, loc=(0, -0.20, 1.82), size=(0.145, 0.13, 0.165), outline=0.006, parent=root)
    T.prim("sphere", name + "_jaw", bone, loc=(0, -0.205, 1.70), size=(0.085, 0.08, 0.06), outline=0.005, parent=root)
    for sx in (-1, 1):
        T.prim("sphere", name + "_eye%d" % sx, void, loc=(sx * 0.052, -0.305, 1.84), size=(0.034, 0.022, 0.044), parent=root)
        T.prim("sphere", name + "_pupil%d" % sx, glow, loc=(sx * 0.052, -0.322, 1.84), size=(0.011, 0.007, 0.014), parent=root)
    T.prim("sphere", name + "_nose", void, loc=(0, -0.318, 1.775), size=(0.014, 0.01, 0.026), parent=root)
    for i in range(5):
        x = (i - 2) * 0.028
        T.prim("cube", name + "_tooth%d" % i, void, loc=(x, -0.296, 1.688), size=(0.003, 0.004, 0.024), parent=root, shadow=False)
    T.prim("cube", name + "_teethline", void, loc=(0, -0.296, 1.70), size=(0.075, 0.004, 0.003), parent=root, shadow=False)
    # arms (sleeves + bony hands)
    arms = {}
    for sd, sx in (("L", 1), ("R", -1)):
        sh = empty(name + "_sh" + sd, (sx * 0.40, 0.0, 1.50), parent=root)
        T.limb(name + "_up" + sd, (0, 0, 0), (0, 0, -0.52), 0.115, robe, r2=0.10, outline=0.011, parent=sh)
        el = empty(name + "_el" + sd, (0, 0, -0.52), parent=sh)
        T.limb(name + "_fo" + sd, (0, 0, 0), (0, 0, -0.50), 0.10, robe, r2=0.13, outline=0.011, parent=el)   # bell sleeve
        T.prim("sphere", name + "_elb" + sd, robe, loc=(0, 0, 0), size=(0.105, 0.105, 0.105), outline=0.01, parent=el)
        wr = empty(name + "_wr" + sd, (0, 0, -0.50), parent=el)
        T.prim("sphere", name + "_palm" + sd, bone, loc=(0, 0, -0.07), size=(0.05, 0.03, 0.07), outline=0.005, parent=wr)
        for k in range(4):
            fx = (k - 1.5) * 0.02
            T.limb(name + "_fi%s%d" % (sd, k), (fx, -0.004, -0.11), (fx * 1.1, -0.01, -0.235), 0.011, bone, r2=0.006, outline=0.004, parent=wr)
        T.limb(name + "_th" + sd, (sx * -0.04, -0.01, -0.07), (sx * -0.075, -0.05, -0.16), 0.012, bone, r2=0.007, outline=0.004, parent=wr)
        arms[sd] = dict(sh=sh, el=el, wr=wr)
    return dict(root=root, arms=arms)


def arm_pose(d, sd, sh_rot, el_rot, wr_rot=(0, 0, 0), frame=None):
    a = d["arms"][sd]
    a["sh"].rotation_euler = Euler(sh_rot)
    a["el"].rotation_euler = Euler(el_rot)
    a["wr"].rotation_euler = Euler(wr_rot)
    if frame is not None:
        for k in ("sh", "el", "wr"):
            a[k].keyframe_insert("rotation_euler", frame=frame)


def arm_aim(d, sd, target_world, frame=None, bend=0.0):
    """Point Death's sleeve at a world target (straight arm + optional elbow bend). Arm hangs along -Z at rest."""
    root = d["root"]
    sh = d["arms"][sd]["sh"]
    bpy.context.view_layer.update()
    inv = root.matrix_world.inverted()
    tl = inv @ Vector(target_world)
    v = (tl - sh.location)
    q = Vector((0, 0, -1)).rotation_difference(v.normalized())
    arm_pose(d, sd, q.to_euler(), (bend, 0, 0), (0, 0, 0), frame)


# ------------------------------------------------------------------ people IK helper
def ik_arms(person, targets, pole=None, hips_d=(0, 0, 0), extra=None, frame=None, base="stand"):
    """targets = {"L": (x,y,z) | None, "R": ...} in the person's ROOT-LOCAL rig space (metres, rig faces -Y).
    Starts from the `stand` pose arms, overrides the arms with two-bone IK."""
    rig = person["rig"]
    R = P._rest(rig)
    A = {"head": P.I3}
    for sd, sx in (("L", 1), ("R", -1)):
        P._relaxed_arm(R, A, sd, sx)
    A["foot.L"], A["foot.R"] = P._rz(-4), P._rz(4)
    if extra:
        A.update(extra)
    Pp, _ = P._fk(R, A, hips_d)
    for sd, sx in (("L", 1), ("R", -1)):
        t = targets.get(sd)
        if t is None:
            continue
        pl = (pole or {}).get(sd, Vector((sx * 0.5, 0.6, -0.4)))
        P._limb_A(R, A, "upper_arm." + sd, "forearm." + sd, Pp["upper_arm." + sd], Vector(t), pl)
        A["hand." + sd] = A["forearm." + sd]
    P._apply(person, A, hips_d, frame)
    return A


# ------------------------------------------------------------------ yellow pickup (front toward -Y)
def build_truck(loc=(0, 0, 0), rot=(0, 0, 0), name="Truck"):
    root = empty(name, loc, rot)
    yel = M(name + "_y", "#f2c316", rim=True, rim_amt=0.6, hi=True)
    yel2 = M(name + "_y2", "#d9a60e")
    glass = M(name + "_g", "#7fa8c9", rim=True, hi=True)
    blk = M(name + "_k", "#1d1b28")
    chrome = M(name + "_c", "#d9dde8", rim=True, hi=True)
    lamp = F(name + "_lamp", "#fffbe0", 4.0)
    red = F(name + "_tail", "#ff3b30", 1.6)
    # chassis + hood + cab + bed (front = -Y, length ~5 m)
    T.prim("cube", name + "_chassis", yel2, loc=(0, 0.1, 0.62), size=(0.98, 2.45, 0.34), outline=0.02, parent=root, subsurf=1)
    T.prim("cube", name + "_hood", yel, loc=(0, -1.55, 1.02), size=(0.95, 0.95, 0.20), outline=0.02, parent=root, subsurf=1)
    for sx in (-1, 1):
        T.prim("cube", name + "_door%d" % sx, yel, loc=(sx * 0.93, -0.12, 1.30), size=(0.03, 0.72, 0.17), outline=0.012, parent=root)
        T.prim("cube", name + "_apil%d" % sx, yel, loc=(sx * 0.88, -0.90, 1.70), size=(0.04, 0.05, 0.34), rot=(math.radians(-14), 0, 0), outline=0.01, parent=root)
        T.prim("cube", name + "_cpil%d" % sx, yel, loc=(sx * 0.88, 0.55, 1.68), size=(0.05, 0.05, 0.34), outline=0.01, parent=root)
    T.prim("cube", name + "_roof", yel2, loc=(0, -0.16, 2.04), size=(0.96, 0.78, 0.05), outline=0.015, parent=root)
    T.prim("cube", name + "_cback", yel2, loc=(0, 0.58, 1.58), size=(0.9, 0.03, 0.40), outline=0.012, parent=root)
    T.prim("cube", name + "_dash", blk, loc=(0, -0.80, 1.34), size=(0.86, 0.14, 0.10), outline=0.01, parent=root)
    T.prim("cube", name + "_cowl", yel, loc=(0, -0.93, 1.16), size=(0.92, 0.04, 0.16), outline=0.012, parent=root)
    T.prim("cube", name + "_seat", blk, loc=(0, 0.28, 1.30), size=(0.46, 0.14, 0.22), outline=0.01, parent=root)
    T.prim("torus", name + "_wheelring", blk, loc=(0, -0.68, 1.52), rot=(math.radians(70), 0, 0), R=0.19, r=0.018, parent=root)
    # bed
    T.prim("cube", name + "_bedfloor", blk, loc=(0, 1.55, 0.98), size=(0.90, 1.18, 0.03), outline=0.012, parent=root)
    for sx in (-1, 1):
        T.prim("cube", name + "_bedwall%d" % sx, yel, loc=(sx * 0.9, 1.55, 1.18), size=(0.06, 1.18, 0.24), outline=0.014, parent=root)
    T.prim("cube", name + "_bedback", yel, loc=(0, 2.7, 1.18), size=(0.92, 0.06, 0.24), outline=0.014, parent=root)
    T.prim("cube", name + "_bedfront", yel, loc=(0, 0.4, 1.28), size=(0.92, 0.06, 0.34), outline=0.014, parent=root)
    # bumpers, grille, lamps
    T.prim("cube", name + "_bump", chrome, loc=(0, -2.55, 0.75), size=(1.0, 0.09, 0.11), outline=0.012, parent=root)
    T.prim("cube", name + "_grille", blk, loc=(0, -2.50, 1.02), size=(0.62, 0.03, 0.13), outline=0.008, parent=root)
    for sx in (-1, 1):
        T.prim("sphere", name + "_head%d" % sx, lamp, loc=(sx * 0.72, -2.52, 1.04), size=(0.15, 0.06, 0.12), parent=root, shadow=False)
        T.prim("sphere", name + "_headrim%d" % sx, chrome, loc=(sx * 0.72, -2.50, 1.04), size=(0.18, 0.05, 0.15), outline=0.008, parent=root)
        T.prim("cube", name + "_tail%d" % sx, red, loc=(sx * 0.82, 2.76, 1.1), size=(0.10, 0.03, 0.10), parent=root, shadow=False)
    # wheels
    for sx in (-1, 1):
        for y in (-1.55, 1.7):
            w = empty(name + "_wheel", (sx * 1.0, y, 0.52), parent=root)
            T.prim("cyl", name + "_tire", blk, loc=(0, 0, 0), size=(0.52, 0.52, 0.17), rot=(0, math.radians(90), 0), outline=0.015, parent=w)
            T.prim("cyl", name + "_hub", chrome, loc=(sx * 0.17, 0, 0), size=(0.26, 0.26, 0.02), rot=(0, math.radians(90), 0), outline=0.008, parent=w)
    return root


def build_driver(truck_root, name="Driver"):
    """Man at the wheel, seen through the open windscreen: panicked, hands gripping the wheel."""
    skin = M(name + "_skin", "#f1c9a5", rim=True, hi=True)
    hair = M(name + "_hair", "#3a2a1f")
    shirt = M(name + "_shirt", "#4a6fa5")
    blk = F(name + "_ink", "#1a1520")
    wht = F(name + "_wh", "#ffffff", 1.0)
    r = empty(name, (0.0, -0.40, 1.50), parent=truck_root)
    T.prim("sphere", name + "_torso", shirt, loc=(0, 0.12, -0.24), size=(0.32, 0.18, 0.30), outline=0.01, parent=r)
    T.prim("sphere", name + "_head", skin, loc=(0, 0.0, 0.17), size=(0.16, 0.16, 0.185), outline=0.01, parent=r)
    T.prim("sphere", name + "_hair", hair, loc=(0, 0.05, 0.27), size=(0.165, 0.14, 0.10), outline=0.008, parent=r)
    for sx in (-1, 1):
        T.prim("sphere", name + "_eyew%d" % sx, wht, loc=(sx * 0.062, -0.14, 0.19), size=(0.042, 0.02, 0.052), outline=0.004, parent=r)
        T.prim("sphere", name + "_eyep%d" % sx, blk, loc=(sx * 0.062, -0.158, 0.19), size=(0.016, 0.008, 0.022), parent=r)
        T.limb(name + "_brow%d" % sx, (sx * 0.105, -0.145, 0.245), (sx * 0.035, -0.15, 0.275), 0.008, hair, outline=0.0, parent=r)   # worried: inner ends up
        T.limb(name + "_arm%d" % sx, (sx * 0.28, 0.08, -0.14), (sx * 0.17, -0.22, -0.04), 0.05, shirt, outline=0.008, parent=r)
        T.prim("sphere", name + "_hand%d" % sx, skin, loc=(sx * 0.17, -0.23, -0.03), size=(0.05, 0.05, 0.05), outline=0.006, parent=r)
    T.prim("sphere", name + "_mouth", blk, loc=(0, -0.152, 0.085), size=(0.035, 0.012, 0.045), parent=r)
    return r


# ------------------------------------------------------------------ water / lake
def build_water(color="#1d4a62", size=400.0, z=0.0, name="Water"):
    mat = M(name + "_m", color, paint=True, paint_amt=0.05, paint_scale=1.2)
    ob = T.prim("grid", name, mat, loc=(0, 0, z), size=(size, size, 1), xs=64, ys=64, smooth=True)
    return ob


def ripple(center, t_frames, f0, f1, name="Ripple", color="#9ad0e6", rmax=2.6, z=0.02):
    """Expanding flat ring keyed between frames f0..f1."""
    mat = F(name + "_m", color, 1.0)
    ob = T.prim("torus", name, mat, loc=(center[0], center[1], z), R=1.0, r=0.018, shadow=False)
    ob.scale = (0.01, 0.01, 0.01)
    ob.keyframe_insert("scale", frame=f0)
    ob.scale = (rmax, rmax, 1.0)
    ob.keyframe_insert("scale", frame=f1)
    return ob


def bubbles(center, f0, f1, n=14, spread=0.9, rise=3.0, seed=3, name="Bub"):
    rnd = random.Random(seed)
    mat = F(name + "_m", "#d8f4ff", 1.0)
    out = []
    for i in range(n):
        st = f0 + rnd.randint(0, max(1, (f1 - f0) // 2))
        en = min(f1, st + rnd.randint(18, 40))
        x, y = center[0] + rnd.uniform(-spread, spread), center[1] + rnd.uniform(-spread, spread)
        z0 = center[2] + rnd.uniform(-0.2, 0.2)
        s = rnd.uniform(0.03, 0.09)
        ob = T.prim("sphere", "%s%d" % (name, i), mat, loc=(x, y, z0), size=(s, s, s), shadow=False)
        for f, zz, hide in ((st - 1, z0, True), (st, z0, False), (en, z0 + rise, False), (en + 1, z0 + rise, True)):
            ob.location = (x + math.sin(f * 0.4 + i) * 0.04, y, zz)
            ob.hide_render = hide
            ob.keyframe_insert("location", frame=max(1, f))
            ob.keyframe_insert("hide_render", frame=max(1, f))
        out.append(ob)
    return out


# ------------------------------------------------------------------ tally wall (1000 days)
def build_tally_wall(loc=(0, 0, 0), w=14.0, h=4.6, groups=200, name="Tally", color="#efe9d6"):
    wall = M(name + "_wall", "#2b2540")
    T.prim("cube", name + "_plane", wall, loc=loc, size=(w / 2, 0.08, h / 2))
    rnd = random.Random(5)
    verts, faces = [], []

    def quad(x0, z0, x1, z1, wd=0.012):
        i = len(verts)
        dx, dz = x1 - x0, z1 - z0
        L = math.hypot(dx, dz) or 1
        nx, nz = -dz / L * wd, dx / L * wd
        for p in ((x0 - nx, z0 - nz), (x0 + nx, z0 + nz), (x1 + nx, z1 + nz), (x1 - nx, z1 - nz)):
            verts.append((p[0], -0.13, p[1]))
        faces.append((i, i + 1, i + 2, i + 3))

    cols, rows = 20, 10
    gw, gh = (w - 0.8) / cols, (h - 0.6) / rows
    for g in range(groups):
        c, r = g % cols, g // cols
        gx = -w / 2 + 0.5 + c * gw
        gz = h / 2 - 0.45 - r * gh
        jx, jz = rnd.uniform(-0.02, 0.02), rnd.uniform(-0.02, 0.02)
        for k in range(4):
            x = gx + jx + k * 0.1
            quad(x, gz + jz + rnd.uniform(-0.01, 0.01), x + rnd.uniform(-0.01, 0.01), gz + jz - 0.32)
        quad(gx + jx - 0.05, gz + jz - 0.06, gx + jx + 0.4, gz + jz - 0.26)
    ob = mesh_obj(name + "_marks", verts, faces, F(name + "_ink", color, 1.4), loc=loc)
    return ob


# ------------------------------------------------------------------ glass shards (dream headlight pieces)
def shards(center, n=40, spread=4.0, seed=7, name="Shard", f0=1, f1=120):
    rnd = random.Random(seed)
    mat = F(name + "_m", "#fff7c8", 3.0)
    mat2 = M(name + "_g", "#cfe6ff", rim=True, hi=True)
    out = []
    for i in range(n):
        v = [(0, 0, 0.5), (0.18, 0, -0.3), (-0.12, 0.05, -0.25)]
        sc_ = rnd.uniform(0.25, 0.8)
        pts = [(x * sc_, y * sc_, z * sc_) for x, y, z in v]
        m = mesh_obj("%s%d" % (name, i), pts, [(0, 1, 2)], mat if i % 3 == 0 else mat2, solid=0.02,
                     loc=(center[0] + rnd.uniform(-spread, spread), center[1] + rnd.uniform(-spread * 0.6, spread * 0.6),
                          center[2] + rnd.uniform(-spread * 0.5, spread * 0.7)))
        m.rotation_euler = (rnd.uniform(0, 6), rnd.uniform(0, 6), rnd.uniform(0, 6))
        m.keyframe_insert("rotation_euler", frame=f0)
        m.keyframe_insert("location", frame=f0)
        sp = rnd.uniform(-1.2, 1.2)
        m.rotation_euler = (m.rotation_euler[0] + sp * 2.2, m.rotation_euler[1] + 1.5, m.rotation_euler[2] - sp)
        m.location = (m.location[0] + rnd.uniform(-0.6, 0.6), m.location[1] + rnd.uniform(-0.6, 0.6), m.location[2] + rnd.uniform(0.2, 1.0))
        m.keyframe_insert("rotation_euler", frame=f1)
        m.keyframe_insert("location", frame=f1)
        out.append(m)
    return out


# ------------------------------------------------------------------ helpers shared by the shots
def to_local(person, world_pt):
    """world point -> the person's rig-local space (what ik_arms expects)."""
    bpy.context.view_layer.update()
    return person["root"].matrix_world.inverted() @ Vector(world_pt)


def hero_hands_to(person, world_L, world_R, frame=None, pole=None, extra=None, hips_d=(0, 0, 0)):
    tg = {}
    if world_L is not None:
        tg["L"] = to_local(person, world_L)
    if world_R is not None:
        tg["R"] = to_local(person, world_R)
    return ik_arms(person, tg, pole=pole, hips_d=hips_d, extra=extra, frame=frame)


def build_june_head(loc=(0, 0, 0), rot_z=0.0, name="June"):
    """Close-up head of June (8 y.o.): big round head, ponytails, big grin with BOTH FRONT TEETH MISSING."""
    r = empty(name, loc, (0, 0, rot_z))
    skin = M(name + "_skin", "#f0bf96", rim=True, hi=True)
    hair = M(name + "_hair", "#8a4b25", rim=True)
    ink = F(name + "_ink", "#1c1424")
    wht = F(name + "_wh", "#ffffff", 1.1)
    teeth = M(name + "_teeth", "#fffdf4")
    mouthc = F(name + "_mouth", "#5a1424", 0.6)
    pink = F(name + "_cheek", "#f4a08a", 0.8)
    top = M(name + "_top", "#4cb6e0")
    T.prim("sphere", name + "_head", skin, loc=(0, 0, 0), size=(0.30, 0.27, 0.30), outline=0.012, parent=r)
    T.prim("sphere", name + "_hairtop", hair, loc=(0, 0.045, 0.06), size=(0.315, 0.27, 0.27), outline=0.012, parent=r)
    T.prim("sphere", name + "_fringe", hair, loc=(0, -0.17, 0.19), size=(0.27, 0.10, 0.10), outline=0.01, parent=r)
    for sx in (-1, 1):
        T.prim("sphere", name + "_tail%d" % sx, hair, loc=(sx * 0.33, 0.08, 0.04), size=(0.10, 0.10, 0.20), rot=(0, sx * 0.4, 0), outline=0.01, parent=r)
        T.prim("sphere", name + "_bobble%d" % sx, F(name + "_bob", "#ff5c8a", 1.0), loc=(sx * 0.29, 0.05, 0.20), size=(0.04, 0.04, 0.04), parent=r)
        T.prim("sphere", name + "_ear%d" % sx, skin, loc=(sx * 0.295, 0.02, -0.02), size=(0.04, 0.03, 0.06), outline=0.008, parent=r)
        T.prim("sphere", name + "_ew%d" % sx, wht, loc=(sx * 0.115, -0.245, 0.035), size=(0.060, 0.025, 0.075), outline=0.005, parent=r)
        T.prim("sphere", name + "_ep%d" % sx, ink, loc=(sx * 0.115, -0.262, 0.03), size=(0.036, 0.012, 0.048), parent=r)
        T.prim("sphere", name + "_ec%d" % sx, wht, loc=(sx * 0.103, -0.272, 0.048), size=(0.012, 0.006, 0.014), parent=r)
        T.limb(name + "_brow%d" % sx, (sx * 0.17, -0.24, 0.135), (sx * 0.06, -0.255, 0.12), 0.012, hair, outline=0.0, parent=r)
        T.prim("sphere", name + "_chk%d" % sx, pink, loc=(sx * 0.19, -0.24, -0.075), size=(0.05, 0.01, 0.03), parent=r, shadow=False)
        T.prim("sphere", name + "_fr%d" % sx, skin, loc=(sx * 0.07, -0.265, -0.065), size=(0.001, 0.001, 0.001), parent=r)
    T.prim("sphere", name + "_nose", skin, loc=(0, -0.265, -0.04), size=(0.025, 0.02, 0.02), outline=0.004, parent=r)
    # big open grin
    T.prim("sphere", name + "_mouth", mouthc, loc=(0, -0.245, -0.125), size=(0.125, 0.03, 0.07), parent=r, shadow=False)
    # upper teeth row: side teeth present, the TWO FRONT ONES MISSING (gap in the middle)
    for i, x in enumerate((-0.10, -0.075, -0.05, 0.05, 0.075, 0.10)):
        T.prim("cube", name + "_t%d" % i, teeth, loc=(x, -0.272, -0.1 + (0.004 if abs(x) < 0.07 else 0.0)), size=(0.0125, 0.008, 0.021), outline=0.003, parent=r)
    for i, x in enumerate((-0.07, -0.025, 0.025, 0.07)):
        T.prim("cube", name + "_b%d" % i, teeth, loc=(x, -0.268, -0.155), size=(0.012, 0.007, 0.016), outline=0.003, parent=r)
    T.prim("sphere", name + "_tongue", F(name + "_tg", "#ff7b8a", 0.8), loc=(0, -0.262, -0.158), size=(0.04, 0.012, 0.016), parent=r, shadow=False)
    T.prim("sphere", name + "_body", top, loc=(0, 0.02, -0.52), size=(0.26, 0.17, 0.24), outline=0.01, parent=r)
    T.limb(name + "_neck", (0, 0.0, -0.22), (0, 0.0, -0.36), 0.06, skin, outline=0.008, parent=r)
    return r


def build_lake_env(dusk=True, name="Lake"):
    """Shore on the near side (y < 0), big lake beyond, far hills + dark trees, a road barrier."""
    shore = M(name + "_shore", "#3d3a33", paint=True)
    grass = M(name + "_grass", "#27402f", paint=True)
    T.prim("cube", name + "_bank", grass, loc=(0, -14, -0.4), size=(60, 14, 0.5), smooth=False)
    T.prim("cube", name + "_edge", shore, loc=(0, -0.2, -0.3), size=(60, 0.6, 0.35), smooth=False)
    build_water("#1b3f58", 600.0, 0.0, name + "_water")
    hill = M(name + "_hill", "#2b2748")
    rnd = random.Random(11)
    for i in range(14):
        x = -150 + i * 24 + rnd.uniform(-6, 6)
        T.prim("sphere", name + "_h%d" % i, hill, loc=(x, 170 + rnd.uniform(-20, 20), -5), size=(rnd.uniform(40, 70), 30, rnd.uniform(20, 36)), shadow=False)
    tree = M(name + "_tree", "#16261f")
    for i in range(18):
        x = -36 + i * 4.2 + rnd.uniform(-1, 1)
        y = -9 - rnd.uniform(0, 14)
        h = rnd.uniform(3.2, 6.0)
        T.limb(name + "_tr%d" % i, (x, y, 0), (x, y, h), 0.9, tree, r2=0.05, outline=0.0)
    return None


def build_street_env(name="Street"):
    """Sunny suburban street along X (y=0 centre). Sidewalk at y=-3.2."""
    road = M(name + "_road", "#5b5f6e", paint=True)
    walk = M(name + "_walk", "#c9c4b8", paint=True)
    grass = M(name + "_grass", "#6fbf4e", paint=True)
    T.prim("cube", name + "_gr", grass, loc=(0, 0, -0.06), size=(120, 60, 0.05), smooth=False)
    T.prim("cube", name + "_rd", road, loc=(0, 5.5, -0.02), size=(120, 3.2, 0.03), smooth=False)
    T.prim("cube", name + "_sw", walk, loc=(0, 0.0, -0.01), size=(120, 1.6, 0.03), smooth=False)
    T.prim("cube", name + "_curb", walk, loc=(0, 2.3, 0.0), size=(120, 0.12, 0.07), smooth=False)
    fillers = ["#f2b8a0", "#9fd0e8", "#f6e1a1", "#b5d8a5", "#e8a6c0"]
    rnd = random.Random(3)
    for i in range(9):
        x = -40 + i * 10 + rnd.uniform(-1, 1)
        c = fillers[i % 5]
        hm = M(name + "_house%d" % i, c, rim=True)
        T.prim("cube", name + "_hb%d" % i, hm, loc=(x, -9.0, 2.2), size=(3.4, 2.6, 2.2), outline=0.02, smooth=False)
        T.prim("cube", name + "_hr%d" % i, M(name + "_roof%d" % i, "#7a4b46"), loc=(x, -9.0, 4.6), size=(3.8, 3.0, 0.35), outline=0.02, smooth=False,
               rot=(0, 0, 0))
        T.prim("cube", name + "_hd%d" % i, M(name + "_door%d" % i, "#7b4b32"), loc=(x, -6.35, 1.0), size=(0.55, 0.05, 1.0), smooth=False)
        T.prim("cube", name + "_hw%d" % i, M(name + "_win%d" % i, "#9ed4ef", hi=True), loc=(x - 1.7, -6.38, 2.2), size=(0.7, 0.04, 0.55), outline=0.008, smooth=False)
        tx = x + 5.0
        T.limb(name + "_tt%d" % i, (tx, -3.8, 0), (tx, -3.8, 2.4), 0.16, M(name + "_trunk", "#6b4a32"), outline=0.012)
        T.prim("sphere", name + "_tc%d" % i, M(name + "_leaf%d" % (i % 3), ["#3f9e4a", "#52b356", "#2f8a45"][i % 3], rim=True), loc=(tx, -3.8, 3.6), size=(1.3, 1.3, 1.5), outline=0.02)
    return None


def build_countdown(text, loc, size=1.6, color="#ffe9a8", name="Count"):
    m = F(name + "_m", color, 2.2)
    ob = T.text(name, text, m, loc, (math.radians(90), 0, 0), size)
    return ob


def make_hero(loc=(0, 0, 0), rot_z=0.0):
    return P.build_person("fan", location=loc, rotation_z=rot_z, seed=4, sex="m", hair="short",
                          colors={"top": "#d94f3a", "bottom": "#2c3550"}, height=1.78)


def make_june(loc=(0, 0, 0), rot_z=0.0):
    return P.build_person("fan", location=loc, rotation_z=rot_z, seed=9, sex="f", hair="ponytail",
                          colors={"top": "#4cb6e0", "bottom": "#f2d16b", "hair": "#8a4b25"}, height=1.2)


def bone_world(person, bone, tail=False):
    bpy.context.view_layer.update()
    rig = person["rig"]
    pb = rig.pose.bones[bone]
    return rig.matrix_world @ (pb.tail if tail else pb.head)


DUSK = dict(sky_top="#1b2048", sky_mid="#693d6c", sky_horizon="#f29a62", ambient_color="#9a8fd0", color="#ffd2a0")
NIGHT = dict(sky_top="#05050d", sky_mid="#0a0a18", sky_horizon="#11101f", ambient_color="#6a6aa0")
