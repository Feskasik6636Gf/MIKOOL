# s07 (18.4-20.8 s): "And you have eleven seconds to get him out."  Hero runs to the lake with the scythe, 11 -> 10 countdown.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common30 import *
import assets as A, people as PP

S = begin(7)
A.build_lake_env()
truck = A.build_truck(loc=(2.0, 20.0, -0.5), rot=(0.2, 0, 0))
A.build_driver(truck)
for f in range(1, S.n + 1):
    u = (f - 1) / (S.n - 1)
    truck.location = (2.0, 20.0, lerp(-0.45, -0.85, u))
    truck.rotation_euler = (lerp(0.18, 0.26, u), 0.02 * math.sin(sec(f) * 2.0), 0)
    truck.keyframe_insert("location", frame=f)
    truck.keyframe_insert("rotation_euler", frame=f)
A.bubbles((2.0, 19.0, 0.0), 1, S.n, n=22, spread=1.4, rise=1.6, seed=8)
hero = A.make_hero((0.0, -7.0, 0.0), math.pi)
PP.walk_cycle(hero, 1, S.n, speed_m_s=3.6, direction=(0, 1))
scy = A.build_scythe()
scy.rotation_euler = (math.radians(80), 0, 0)
for f in range(1, S.n + 1, 1):
    bpy.context.scene.frame_set(f)
    hp = A.bone_world(hero, "hand.R")
    scy.location = (hp.x, hp.y, hp.z + 0.1)
    scy.keyframe_insert("location", frame=f)
    scy.keyframe_insert("rotation_euler", frame=f)
bpy.context.scene.frame_set(1)
# countdown: ring + digits
ring = T.prim("torus", "Ring", A.F("ring", "#ffe9a8", 2.0), loc=(0, 22.0, 6.0), rot=(math.radians(90), 0, 0), R=2.0, r=0.07, shadow=False)
d11 = A.build_countdown("11", (0, 21.8, 6.0), size=3.0, name="D11")
d10 = A.build_countdown("10", (0, 21.8, 6.0), size=3.0, name="D10")
cut = int(S.n * 0.5)
key_vis([d11], 1, True); key_vis([d11], cut, False)
key_vis([d10], 1, False); key_vis([d10], cut, True)
for f, s_ in ((1, 1.0), (cut - 1, 1.0), (cut, 1.12), (cut + 6, 1.0), (S.n, 1.0)):
    ring.scale = (s_, s_, s_)
    ring.keyframe_insert("scale", frame=f)


def pos(u, f):
    return Vector((lerp(-2.6, -0.8, u), lerp(-13.0, -8.4, u), lerp(1.0, 1.9, u)))


def tgt(u, f):
    return Vector((lerp(0.8, 1.2, u), 12.0, 2.6)) + shake(f, 0.012)


cam = make_camera()
key_camera(cam, pos, tgt, lambda u, f: lerp(30, 36, u), fstop=6.0)
finish(cam, look=A.DUSK, sun_dir=(0.15, 0.95, 0.10), energy=3.4, ambient=0.2, comp=dict(haze=0.2, haze_start=15.0, haze_end=140.0, haze_color="#c0809c", glow=0.4, bloom=0.25))
