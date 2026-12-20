# common30.py - 30 fps framework for the "A Thousand Days with Death" 30 s cut.
# Each shot: story/sNN.py ->  from common30 import *;  S = begin(N);  build;  cam...;  finish(cam, look)
# Run: blender -b --factory-startup --python story/sNN.py -- <still|anim> <frames "1,20" or -> <preview|final>
#   still -> previews/st/sNN_fXXX.png      anim -> renders/st/sNN/####.png   (frames are shot-local, 1..S.n)
import sys, os, math, time
HERE = os.path.dirname(os.path.abspath(__file__))
WD = os.path.dirname(HERE)
LIB = os.path.join(WD, "lib")
for p in (LIB, HERE, os.path.join(WD, "shots2")):
    if p not in sys.path:
        sys.path.insert(0, p)
import bpy
from mathutils import Vector, Quaternion, Euler, Matrix
import toonlib as T
import lighting as L

ARGV = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
MODE = ARGV[0] if len(ARGV) > 0 else "still"
FR = ARGV[1] if len(ARGV) > 1 and ARGV[1] != "-" else ""
QUAL = ARGV[2] if len(ARGV) > 2 else "preview"
FPS = 30

# shot boundaries in seconds (from the voiceover); shot n = CUTS[n-1] .. CUTS[n]
CUTS = [0.0, 3.8, 7.2, 10.8, 12.2, 16.4, 18.4, 20.8, 25.5, 28.7, 30.0]


class Shot:
    pass


def begin(n):
    S = Shot()
    S.n_id = n
    S.t0, S.t1 = CUTS[n - 1], CUTS[n]
    S.dur = S.t1 - S.t0
    S.n = int(round(S.t1 * FPS)) - int(round(S.t0 * FPS))
    S.t_start = time.time()
    T.reset_scene()
    sc = bpy.context.scene
    sc.frame_start, sc.frame_end = 1, S.n
    sc.render.fps, sc.render.fps_base = FPS, 1.0
    sc.frame_set(1)
    S.scene = sc
    globals()["_S"] = S
    print("SHOT %02d %.2f-%.2f s  %d frames@30" % (n, S.t0, S.t1, S.n))
    return S


def ease(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def ease_out(t):
    t = max(0.0, min(1.0, t))
    return 1 - (1 - t) ** 3


def lerp(a, b, t):
    return a + (b - a) * t


def sec(f):
    return (f - 1) / float(FPS)


def shake(f, amp, seed=1.0):
    return Vector((math.sin(f * 2.31 + seed) * amp, math.sin(f * 1.73 + seed * 2) * amp * 0.5,
                   math.sin(f * 2.97 + seed * 3) * amp))


def make_camera(name="Cam"):
    cd = bpy.data.cameras.new(name)
    cd.clip_start, cd.clip_end = 0.02, 3000.0
    cam = bpy.data.objects.new(name, cd)
    bpy.context.scene.collection.objects.link(cam)
    bpy.context.scene.camera = cam
    return cam


def key_camera(cam, pos_fn, tgt_fn, lens_fn, fstop=None, focus_fn=None, roll_fn=None):
    """pos/tgt/lens(/focus/roll) = functions of (u, f): u = 0..1 over the shot, f = shot frame (30 fps)."""
    S = _S
    if fstop:
        cam.data.dof.use_dof = True
        cam.data.dof.aperture_fstop = fstop
    cam.rotation_mode = "QUATERNION"
    for f in range(1, S.n + 1):
        u = (f - 1) / max(1, S.n - 1)
        p, t = Vector(pos_fn(u, f)), Vector(tgt_fn(u, f))
        q = (t - p).to_track_quat("-Z", "Y")
        if roll_fn:
            q = q @ Quaternion((0, 0, 1), roll_fn(u, f))
        cam.location = p
        cam.rotation_quaternion = q
        cam.data.lens = lens_fn(u, f)
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_quaternion", frame=f)
        cam.data.keyframe_insert("lens", frame=f)
        if fstop:
            cam.data.dof.focus_distance = focus_fn(u, f) if focus_fn else (t - p).length
            cam.data.keyframe_insert("dof.focus_distance", frame=f)


def key_all(obj, f, loc=True, rot=True, scale=False):
    if loc:
        obj.keyframe_insert("location", frame=f)
    if rot:
        obj.keyframe_insert("rotation_euler", frame=f)
    if scale:
        obj.keyframe_insert("scale", frame=f)


def key_vis(objs, f, vis):
    for o in objs:
        o.hide_render = not vis
        o.hide_viewport = not vis
        o.keyframe_insert("hide_render", frame=f)
        o.keyframe_insert("hide_viewport", frame=f)


COMP = dict(haze=0.0, glow=0.15, rays=0.0, bloom=0.14, bloom_threshold=1.0, saturation=1.05, lift=0.02,
            warm=0.1, vignette=0.22, contrast=2.5, outline_strength=0.6, grain=0.008)


def finish(cam, look=None, comp=None, sun_dir=None, energy=None, ambient=None):
    """look: dict of setup_lighting kwargs (sky colours etc.); comp: compositor overrides."""
    S = _S
    sc = bpy.context.scene
    kw = dict(COMP)
    if comp:
        kw.update(comp)
    lk = dict(look or {})
    if sun_dir is not None:
        lk["sun_dir"] = sun_dir
    if energy is not None:
        lk["energy"] = energy
    if ambient is not None:
        lk["ambient"] = ambient
    L.setup_lighting(sc, **lk)
    L.render_settings(sc, QUAL)
    sc.render.fps, sc.render.fps_base = FPS, 1.0
    sc.render.use_motion_blur = False          # 30 fps, keep renders cheap on the CPU box
    for o in bpy.data.objects:
        if o.type == "MESH" and o.modifiers.get("Outline") and o.name.startswith(("Ppl_", "Hero_")):
            o["outline_base"] = o.modifiers["Outline"].thickness * 1.4
    sc.frame_start, sc.frame_end = 1, S.n
    if not os.environ.get("ST_NOCOMP"):
        L.setup_compositor(sc, cam, sun_object=None, **kw)
    else:
        sc.render.use_compositing = False
    if os.environ.get("ST_SAMPLES"):
        sc.eevee.taa_render_samples = int(os.environ["ST_SAMPLES"])
    if os.environ.get("ST_RES"):
        sc.render.resolution_x, sc.render.resolution_y = [int(x) for x in os.environ["ST_RES"].split("x")]
        sc.render.resolution_percentage = 100
    tag = "s%02d" % S.n_id
    print("READY %.1fs" % (time.time() - S.t_start))
    if MODE == "still":
        out = os.path.join(WD, "previews", "st")
        os.makedirs(out, exist_ok=True)
        frames = [int(x) for x in FR.split(",")] if FR else sorted({1, max(1, S.n // 2), S.n})
        for f in frames:
            sc.frame_set(f)
            sc.render.filepath = os.path.join(out, "%s_f%03d.png" % (tag, f))
            bpy.ops.render.render(write_still=True)
            print("STILL", f, "%.1fs" % (time.time() - S.t_start))
    else:
        out = os.path.join(WD, "renders", "st", tag)
        os.makedirs(out, exist_ok=True)
        sc.render.filepath = os.path.join(out, "####")
        sc.render.image_settings.file_format = "PNG"
        if FR:
            a, b = [int(x) for x in FR.split(",")]
            sc.frame_start, sc.frame_end = a, b
        bpy.ops.render.render(animation=True)
    print("DONE %.1fs" % (time.time() - S.t_start))
