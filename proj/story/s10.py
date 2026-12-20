# s10 (28.7-30.0 s): "She's missing both front teeth."  Close-up of June's gap-toothed grin.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common30 import *
import assets as A

S = begin(10)
A.build_street_env()
j = A.build_june_head(loc=(0.0, 0.0, 1.2), rot_z=0.0)
for f in range(1, S.n + 1):
    t = sec(f)
    j.rotation_euler = (0.02 * math.sin(t * 4.0), 0.03 * math.sin(t * 3.1), 0.05 * math.sin(t * 2.2))
    j.location = (0, 0, 1.2 + 0.012 * math.sin(t * 6.0))
    j.keyframe_insert("rotation_euler", frame=f)
    j.keyframe_insert("location", frame=f)


def pos(u, f):
    return Vector((0.0, lerp(-1.7, -1.05, ease(u)), 1.2))


def tgt(u, f):
    return Vector((0.0, 0.0, lerp(1.2, 1.1, ease(u))))


cam = make_camera()
key_camera(cam, pos, tgt, lambda u, f: 55.0, fstop=2.4, focus_fn=lambda u, f: (Vector((0, -0.25, 1.1)) - pos(u, f)).length)
finish(cam, look=dict(sky_top="#6a8ed6", sky_mid="#f0b27a", sky_horizon="#ffd9a0", color="#ffd9a8"), sun_dir=(-0.8, 0.45, 0.30),
       energy=4.0, comp=dict(glow=0.3, warm=0.25, vignette=0.2))
