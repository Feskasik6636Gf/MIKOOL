# s05 (12.2-16.4 s): "You spent the last thousand nights picking pieces of its headlights out of your dreams."
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common30 import *
import assets as A, people as PP

S = begin(5)
T.prim("cube", "Floor", A.M("dfloor", "#0f0d1e"), loc=(0, 0, -0.05), size=(60, 60, 0.05), smooth=False)
hero = A.make_hero((0, 0, 0), 0.0)
# hero kneels/picks: arms down, reaching toward shards in front
A.ik_arms(hero, {"L": A.to_local(hero, (0.25, -0.55, 0.95)), "R": A.to_local(hero, (-0.25, -0.55, 0.95))},
          pole={"L": Vector((0.7, 0.5, -0.3)), "R": Vector((-0.7, 0.5, -0.3))}, extra={"spine": PP._rx(14), "chest": PP._rx(22)}, frame=1)
A.shards((0, -0.5, 1.35), n=46, spread=3.4, seed=7, f0=1, f1=S.n)
lamp = A.F("hl", "#fffbe0", 5.0)
lights = []
for sx in (-1, 1):
    o = T.prim("sphere", "HL%d" % sx, lamp, loc=(sx * 1.1, 40, 1.0), size=(0.45, 0.45, 0.45), shadow=False)
    lights.append(o)
    for f, y, s_ in ((1, 40.0, 0.45), (S.n, 8.0, 1.5)):
        o.location = (sx * 1.1, y, 1.0)
        o.scale = (s_, s_, s_)
        o.keyframe_insert("location", frame=f)
        o.keyframe_insert("scale", frame=f)


def pos(u, f):
    a = math.radians(lerp(-18, 24, u))
    r = lerp(4.6, 3.7, u)
    return Vector((math.sin(a) * r, -math.cos(a) * r, lerp(1.1, 1.7, u)))


def tgt(u, f):
    return Vector((0, 0, 1.25))


cam = make_camera()
key_camera(cam, pos, tgt, lambda u, f: 32.0, fstop=3.5)
finish(cam, look=A.NIGHT, sun_dir=(0.1, 0.9, 0.3), energy=1.2, ambient=0.12, comp=dict(glow=0.5, bloom=0.45, bloom_threshold=0.7, vignette=0.35))
