# s02 (3.8-7.2 s): "Today, he finally lets you pick up his scythe."  Death hands the scythe to the hero.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common30 import *
import assets as A, people as PP

S = begin(2)
T.prim("cube", "Floor", A.M("floor", "#3a3350"), loc=(0, 0, -0.05), size=(16, 16, 0.05), smooth=False)
A.build_tally_wall(loc=(0, 3.6, 2.4), w=16.0, h=4.8, groups=200)
hero = A.make_hero((-1.0, 0.0, 0.0), math.radians(90))
death = A.build_death(loc=(1.25, 0.0, 0.0), rot_z=math.radians(-90))
scy = A.build_scythe()
scy.rotation_euler = (0, 0, math.radians(90))      # blade points toward the viewer's left... keep blade over the hero
pole = {"L": Vector((0, 0.5, -0.5)), "R": Vector((0, -0.5, -0.5))}
ex = {"head": PP.I3}
for f in range(1, S.n + 1):
    u = (f - 1) / (S.n - 1)
    take = ease((u - 0.30) / 0.45)            # scythe travels from Death to the hero
    x = lerp(0.62, -0.38, take)
    z = 1.0 + 0.04 * math.sin(sec(f) * 2.2) + 0.12 * take
    scy.location = (x, -0.02, z)
    scy.rotation_euler = (0, math.radians(lerp(0, -6, take)), 0)
    scy.keyframe_insert("location", frame=f)
    scy.keyframe_insert("rotation_euler", frame=f)
    hi, lo = Vector((x, -0.02, z + 0.35)), Vector((x, -0.02, z - 0.1))
    A.arm_aim(death, "L", hi + Vector((0.14, 0, 0)) if take < 1 else hi + Vector((0.14, 0, 0)), frame=f, bend=-0.2)
    A.arm_aim(death, "R", lo + Vector((0.14, 0, 0)), frame=f, bend=-0.2)
    # hero hands go from the sides up to the shaft
    rest_l, rest_r = Vector((-0.85, 0.2, 0.9)), Vector((-0.85, -0.2, 0.9))
    w = ease((u - 0.45) / 0.35)
    tl = rest_l.lerp(hi, w)
    tr = rest_r.lerp(lo, w)
    A.hero_hands_to(hero, tl, tr, frame=f, pole=pole, extra=ex)
A.arm_aim(death, "L", (1.2, 0, 1.2))     # (defaults are keyed above)


def pos(u, f):
    return Vector((lerp(0.35, 0.05, ease(u)), lerp(-5.2, -3.9, ease(u)), lerp(0.85, 1.1, ease(u))))


def tgt(u, f):
    return Vector((0.05, 0.0, 1.35))


cam = make_camera()
key_camera(cam, pos, tgt, lambda u, f: 36.0, fstop=4.0)
finish(cam, look=dict(sky_top="#241d3a", sky_mid="#2b2445", sky_horizon="#3d2f55", ambient_color="#8a7fc0"),
       sun_dir=(0.3, 0.6, 0.45), energy=3.2, ambient=0.18)
