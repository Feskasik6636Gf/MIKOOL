# s09 (25.5-28.7 s): "You're walking her home from the pool. June is eight."  Golden hour, pool bag and towel.
import re
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common30 import *
import assets as A, people as PP

S = begin(9)
A.build_street_env()
fence = A.M("fence", "#8a96a6")
for i in range(40):
    T.prim("cube", "Fp%d" % i, fence, loc=(-20 + i * 1.0, 2.0, 0.9), size=(0.02, 0.02, 0.9), smooth=False)
T.prim("cube", "FenceTop", fence, loc=(0, 2.0, 1.75), size=(40, 0.03, 0.03), smooth=False)
T.prim("cube", "FenceMid", fence, loc=(0, 2.0, 0.9), size=(40, 0.02, 0.02), smooth=False)
sign = T.text("PoolSign", "POOL", A.F("sign", "#2a7fd8", 1.5), (0.0, 1.9, 1.55), (math.radians(90), 0, 0), 0.5)
V0 = 1.25
hero = A.make_hero((-2.0, 0.2, 0.0), math.radians(90))
june = A.make_june((-1.3, 0.9, 0.0), math.radians(90))
PP.walk_cycle(hero, 1, S.n, speed_m_s=V0, direction=(1, 0))
PP.walk_cycle(june, 1, S.n, speed_m_s=V0 * 0.95, direction=(1, 0), start_phase=0.2)
# pool bag on the hero's shoulder
bag = A.M("bag", "#2fa8c4", rim=True)
bagob = T.prim("sphere", "Bag", bag, loc=(0, 0, 0), size=(0.16, 0.10, 0.22), outline=0.008)
for f in range(1, S.n + 1):
    bpy.context.scene.frame_set(f)
    sh = A.bone_world(hero, "upper_arm.R")
    bagob.location = (sh.x, sh.y + 0.0, sh.z - 0.28)
    bagob.keyframe_insert("location", frame=f)
bpy.context.scene.frame_set(1)


def cx(f):
    return -1.7 + V0 * sec(f)


def pos(u, f):
    return Vector((cx(f) + lerp(2.4, 1.5, ease(u)), lerp(-2.6, -2.3, u), 0.7))


def tgt(u, f):
    return Vector((cx(f) + 0.1, 0.6, 1.05))


cam = make_camera()
key_camera(cam, pos, tgt, lambda u, f: 28.0, fstop=4.0)
finish(cam, look=dict(sky_top="#6a8ed6", sky_mid="#f0b27a", sky_horizon="#ffd9a0", color="#ffd9a8"), sun_dir=(-0.8, 0.45, 0.30),
       energy=4.2, comp=dict(glow=0.4, warm=0.3, vignette=0.2))
