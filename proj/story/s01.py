# s01 (0.0-3.8 s): "Death has spent a thousand days teaching you how to save a human life."
# Training room, wall of tally marks (1000 days). Hero does CPR compressions on a dummy, Death stands behind and watches,
# slow push-in.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common30 import *
import assets as A, people as PP

S = begin(1)
floor = A.M("floor", "#3a3350")
T.prim("cube", "Floor", floor, loc=(0, 0, -0.05), size=(14, 14, 0.05), smooth=False)
A.build_tally_wall(loc=(0, 3.6, 2.4), w=16.0, h=4.8, groups=200)

# table + dummy (lying along X, head at +X)
wood = A.M("tbl", "#6d4c3a")
T.prim("cube", "Table", wood, loc=(0, -0.45, 0.80), size=(1.05, 0.38, 0.05), outline=0.01)
for sx in (-0.95, 0.95):
    for sy in (-0.7, -0.2):
        T.prim("cube", "Leg", wood, loc=(sx, sy, 0.4), size=(0.03, 0.03, 0.4))
dskin = A.M("dum", "#e8c9a0", rim=True)
dshirt = A.M("dumsh", "#5a86c9")
T.prim("sphere", "DumTorso", dshirt, loc=(-0.1, -0.45, 0.97), size=(0.30, 0.16, 0.10), outline=0.01)
T.prim("sphere", "DumHead", dskin, loc=(0.38, -0.45, 0.97), size=(0.11, 0.10, 0.11), outline=0.01)
T.prim("sphere", "DumLegs", dshirt, loc=(-0.62, -0.45, 0.93), size=(0.32, 0.11, 0.08), outline=0.01)

# hero (build_person fan male) leaning over the dummy
hero = A.make_hero((0.0, 0.25, 0.0), 0.0)
tbl_chest = Vector((-0.05, -0.28, 0.0))
pole = {"L": Vector((0.7, 0.5, -0.2)), "R": Vector((-0.7, 0.5, -0.2))}
for f in range(1, S.n + 1):
    t = sec(f)
    pump = (math.sin(t * math.pi * 2 * 1.8) + 1) * 0.5      # ~108 compressions / min
    zc = 0.98 - 0.045 * pump
    # targets are in rig-local space, where table-top chest is ~ (0, -0.20)
    tgt = {"L": (0.03, -0.66, zc), "R": (-0.03, -0.66, zc)}
    hd = (0, -0.10 - 0.02 * pump, -0.03)
    ex = {"spine": PP._rx(20), "chest": PP._rx(34)}
    A.ik_arms(hero, tgt, pole=pole, hips_d=hd, extra=ex, frame=f)

# Death stands behind the hero's shoulder, gesturing like a teacher
death = A.build_death(loc=(1.05, 1.5, 0.0), rot_z=math.radians(-20))
d_root = death["root"]
for f in range(1, S.n + 1):
    t = sec(f)
    bob = math.sin(t * 1.4) * 0.01
    d_root.location = (1.05, 1.5, bob)
    d_root.keyframe_insert("location", frame=f)
    tw = Vector((0.35, -0.2, 1.05 + 0.05 * math.sin(t * 3.6)))
    A.arm_aim(death, "L", (d_root.location.x + 0.1, d_root.location.y - 0.8, 1.15 + 0.1 * math.sin(t * 3.6)), frame=f, bend=-0.5 - 0.15 * math.sin(t * 3.6))
    A.arm_pose(death, "R", (0.15, 0, -0.1), (-0.25, 0, 0), frame=f)


def pos(u, f):
    return Vector((lerp(3.0, 2.0, ease(u)), lerp(-3.8, -2.9, ease(u)), lerp(2.3, 1.9, u)))


def tgt(u, f):
    return Vector((0.25, 0.1, 1.15))


cam = make_camera()
key_camera(cam, pos, tgt, lambda u, f: 32.0, fstop=4.0)
finish(cam, look=dict(sky_top="#241d3a", sky_mid="#2b2445", sky_horizon="#3d2f55", ambient_color="#8a7fc0"),
       sun_dir=(0.3, 0.6, 0.45), energy=3.2, ambient=0.18)
