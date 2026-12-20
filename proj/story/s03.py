# s03 (7.2-10.8 s): "Then he points to a man drowning inside a yellow pickup truck."
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common30 import *
import assets as A, people as PP

S = begin(3)
A.build_lake_env()
hero = A.make_hero((-1.3, -4.4, 0.0), math.pi)
PP.pose(hero, "stand")
death = A.build_death(loc=(0.55, -4.3, 0.0), rot_z=math.pi)
scy = A.build_scythe()
hp = A.bone_world(hero, "hand.R")
scy.location = (hp.x, hp.y, hp.z + 0.35)
truck = A.build_truck(loc=(3.0, 19.0, -0.2), rot=(0.0, 0.0, 0))
A.build_driver(truck)
for f in range(1, S.n + 1):
    u = (f - 1) / (S.n - 1)
    truck.location = (3.0 + 0.05 * math.sin(sec(f) * 1.7), 19.0, lerp(-0.25, -0.75, u))
    truck.rotation_euler = (lerp(0.10, 0.20, u) + 0.01 * math.sin(sec(f) * 2.0), 0.015 * math.sin(sec(f) * 1.3), 0)
    truck.keyframe_insert("location", frame=f)
    truck.keyframe_insert("rotation_euler", frame=f)
    raise_ = ease(u / 0.35)
    A.arm_aim(death, "R", (3.0, 19.0, 1.8), frame=f, bend=lerp(-0.9, 0.0, raise_)) if raise_ > 0 else None
    if raise_ <= 0:
        A.arm_pose(death, "R", (0, 0, 0), (0, 0, 0), frame=f)
A.arm_pose(death, "L", (0.0, 0, 0.1), (-0.2, 0, 0))
A.bubbles((3.0, 18.2, 0.0), 1, S.n, n=22, spread=1.4, rise=1.6, seed=2)
A.ripple((3.0, 17.0), 0, 1, S.n, rmax=4.0)
A.ripple((3.0, 17.0), 0, 40, S.n, name="Ripple2", rmax=3.0)


def pos(u, f):
    return Vector((lerp(-0.9, -0.2, ease(u)), lerp(-9.6, -8.2, ease(u)), lerp(1.2, 1.55, ease(u))))


def tgt(u, f):
    return Vector((lerp(0.8, 2.0, ease(u)), 19.0, lerp(1.9, 1.4, ease(u))))


cam = make_camera()
key_camera(cam, pos, tgt, lambda u, f: lerp(26, 34, ease(u)), fstop=5.6)
finish(cam, look=A.DUSK, sun_dir=(0.15, 0.95, 0.10), energy=3.4, ambient=0.2, comp=dict(haze=0.25, haze_start=15.0, haze_end=140.0, haze_color="#c0809c", glow=0.3))
