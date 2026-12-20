# s08 (20.8-25.5 s): "The last thing you remember about being alive is arguing with your little sister over a dollar."
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common30 import *
import assets as A, people as PP

S = begin(8)
A.build_street_env()
V0 = 1.25
hero = A.make_hero((-3.0, 0.2, 0.0), math.radians(90))
june = A.make_june((-2.3, 0.9, 0.0), math.radians(90))
PP.walk_cycle(hero, 1, S.n, speed_m_s=V0, direction=(1, 0))
PP.walk_cycle(june, 1, S.n, speed_m_s=V0 * 0.95, direction=(1, 0), start_phase=0.35)
# "$1" bubbles popping above them alternately (comic argument)
for i, (who, x_off) in enumerate((("h", 0.0), ("j", 0.0))):
    m = A.F("dollar%d" % i, "#7fe08a" if who == "h" else "#ffffff", 1.6)
    txt = T.text("Dollar_" + who, "$1", m, (0, 0, 0), (math.radians(90), 0, 0), 0.6)
    n_pops = 4
    for k in range(S.n):
        f = k + 1
        bpy.context.scene.frame_set(f)
        t = sec(f)
        phase = (t * 1.5 + (0.5 if who == "j" else 0.0)) % 1.0
        vis = phase < 0.5
        base = A.bone_world(hero if who == "h" else june, "head")
        sc_ = 0.5 + ease_out(phase / 0.15) * 0.8 if vis else 0.01
        txt.location = (base.x, base.y - 0.2, base.z + 0.25 + phase * 0.25)
        txt.scale = (sc_, sc_, sc_)
        txt.keyframe_insert("location", frame=f)
        txt.keyframe_insert("scale", frame=f)


def cx(f):
    return -2.65 + V0 * sec(f)


def pos(u, f):
    return Vector((cx(f) + lerp(1.9, 2.6, ease(u)), lerp(-3.4, -2.8, ease(u)), lerp(1.15, 1.35, u)))


def tgt(u, f):
    return Vector((cx(f) + 0.2, 0.55, 1.05))


cam = make_camera()
key_camera(cam, pos, tgt, lambda u, f: 36.0, fstop=5.6)
finish(cam, look=dict(sky_top="#3d74d6", sky_mid="#5d9be4", sky_horizon="#b9ddf6"), sun_dir=(-0.35, 0.7, 0.55),
       comp=dict(vignette=0.14, glow=0.25, rays=0.0))
