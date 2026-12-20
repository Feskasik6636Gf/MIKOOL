# s06 (16.4-18.4 s): "That's the man who killed you."  Truck sinking, camera pushes in on the driver.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common30 import *
import assets as A

S = begin(6)
A.build_lake_env()
truck = A.build_truck(loc=(0, 0, 0), rot=(0.0, 0, 0))
A.build_driver(truck)
for f in range(1, S.n + 1):
    u = (f - 1) / (S.n - 1)
    truck.location = (0, 0, lerp(-0.1, -0.55, u))
    truck.rotation_euler = (lerp(0.12, 0.2, u) + 0.01 * math.sin(sec(f) * 2.5), 0.02 * math.sin(sec(f) * 1.6), 0)
    truck.keyframe_insert("location", frame=f)
    truck.keyframe_insert("rotation_euler", frame=f)
A.bubbles((0, -2.5, 0.2), 1, S.n, n=14, spread=1.0, rise=1.0, seed=5)
A.ripple((0, -3.4), 0, 1, S.n, rmax=2.6)


def pos(u, f):
    return Vector((lerp(2.2, 0.2, ease(u)), lerp(-7.2, -2.9, ease(u)), lerp(1.0, 1.75, ease(u))))


def tgt(u, f):
    return Vector((0, -0.4, lerp(1.0, 1.7, ease(u)))) + shake(f, 0.006)


cam = make_camera()
key_camera(cam, pos, tgt, lambda u, f: lerp(38, 62, ease(u)), fstop=2.8, focus_fn=lambda u, f: (Vector((0, -0.4, 1.7)) - pos(u, f)).length)
finish(cam, look=A.DUSK, sun_dir=(0.15, 0.95, 0.10), energy=3.0, ambient=0.2, comp=dict(haze=0.12, haze_start=12.0, haze_end=100.0, glow=0.3))
