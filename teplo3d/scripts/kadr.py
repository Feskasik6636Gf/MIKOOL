"""Настройка рендера, фон и пробные кадры: blender -b --python scripts/kadr.py -- ИМЯ,ИМЯ ВЫХОД [ширина] [сэмплы]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dom import *
import time, json
from bpy_extras.object_utils import world_to_camera_view as w2c


def setup(w=720, spp=16):
    [bpy.data.objects.remove(o, do_unlink=True) for o in list(bpy.data.objects)]; s = bpy.context.scene; r = s.render; r.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .05; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.denoising_prefilter = 'FAST'
    c.max_bounces = 3; c.diffuse_bounces = 1; c.glossy_bounces = 1; c.transmission_bounces = 1; c.transparent_max_bounces = 10; c.sample_clamp_indirect = 3; c.caustics_reflective = c.caustics_refractive = False; c.use_light_tree = True; c.use_fast_gi = True; c.fast_gi_method = 'REPLACE'; c.ao_bounces_render = 1; r.use_persistent_data = True
    r.resolution_x, r.resolution_y, r.resolution_percentage, r.fps = w, w * 16 // 9, 100, 30; r.image_settings.file_format = 'PNG'; r.image_settings.compression = 15; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Punchy'; s.view_settings.exposure = .35
    wd = bpy.data.worlds.new('w'); s.world = wd; wd.light_settings.distance = 1.6; wd.light_settings.ao_factor = 1; wd.use_nodes = True; N, K = wd.node_tree.nodes, wd.node_tree.links; N.clear(); o = N.new('ShaderNodeOutputWorld'); mx = N.new('ShaderNodeMixShader'); lp = N.new('ShaderNodeLightPath'); a = N.new('ShaderNodeBackground'); b = N.new('ShaderNodeBackground'); a.inputs[0].default_value = (.46, .60, .86, 1); a.inputs[1].default_value = .95
    tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); K.new(tc.outputs['Window'], sp.inputs[0]); q = ramp(N, K, sp.outputs[1], [(0, (.045, .13, .33)), (.30, (.14, .36, .74)), (.55, (.21, .47, .86)), (1, (.012, .045, .17))]); K.new(q, b.inputs[0]); b.inputs[1].default_value = 1.0; K.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); K.new(a.outputs[0], mx.inputs[1]); K.new(b.outputs[0], mx.inputs[2]); K.new(mx.outputs[0], o.inputs[0])
    C = bpy.data.cameras.new('cam'); cam = link(bpy.data.objects.new('cam', C)); s.camera = cam; C.sensor_fit = 'HORIZONTAL'; C.sensor_width = 24; C.clip_end = 300; return cam


def look(cam, az, el, dist, tgt, lens=42):
    a, e = math.radians(az), math.radians(el); T_ = V(tgt); p = T_ + V((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * dist; cam.location = p; cam.rotation_euler = (T_ - p).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = lens


def up_arrows(d, t, through=True):
    """горячий воздух: из комнат вверх, сквозь щели на чердак и к скатам"""
    P = []; xs = [-2.75, -1.35, 1.05, 2.70, -2.1, -.55, .65, 2.05, 3.0, -3.0]
    for i, x in enumerate(xs):
        z0, z1 = (F1 + .5, C1 - .25) if i < 4 else (F2 + .35, ZR - .9 - abs(x) * .62)
        f = lambda u, x=x, z0=z0, z1=z1, i=i: (x + .13 * math.sin(u * 7 + i * 1.7), -.10, z0 + (z1 - z0) * u); ln = .85 / (z1 - z0) if i >= 4 else .48; hd = ((t * (.42 if i >= 4 else .5) + i * .377) % 1) * (1 + ln); al = min(1, hd / ln) * min(1, max(0, (1 + ln - hd) / (ln * .6))); P.append((f, min(hd, 1), ln, .055, al))
    d.arr(d.arrows, P, flat('a_hot', (1, .045, .004), 1., 1.5, 'a'))


ANCH = dict(room=(-1.0, 0, F1 + 1.95), room2=(-.95, 0, F2 + 1.75), attic=(0, 0, JT + 1.05), sky=(-XE + .25, 0, ZR - .9), layer=(-2.2, 0, C2 + .20))
def marks(cam): bpy.context.view_layer.update(); return {k: [round(q, 4) for q in w2c(bpy.context.scene, cam, V(p))] for k, p in ANCH.items()}


SHOTS = {}
def shot(f): SHOTS[f.__name__] = f; return f
@shot
def do(d, cam): d.show_crew(False); d.setwool(True); d.fill(0); d.heat(1); d.setroof(1, 0, 0, .0); up_arrows(d, 1.3); look(cam, 13, 9, 20.5, (.10, 1.5, 5.0))
@shot
def led(d, cam): d.show_crew(False); d.setwool(True); d.fill(0); d.heat(1); d.setroof(1, .92, 1, 1, .8, 1.0); up_arrows(d, .9); look(cam, 41, 12, 15.5, (2.1, 2.0, 5.75))
@shot
def posle(d, cam): d.show_crew(False); d.setwool(False); d.fill(1); d.heat(0, 1); d.setroof(1, 0, 0, 0); d.arr(d.arrows, [], flat('a_hot', (1, .045, .004), 1., 1.5, 'a')); look(cam, 13, 9, 20.5, (.10, 1.5, 5.0))
@shot
def zaliv(d, cam): d.setwool(False); d.fill(.50); d.heat(0, .0); d.setroof(1, 0, 0, 0); d.arr(d.arrows, [], flat('a_hot', (1, .045, .004), 1., 1.5, 'a')); d.show_crew(True); print('СОПЛО', d.pour(1.0)); look(cam, 7, 12, 9.4, (.10, 1.2, 6.95))


if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]; t = time.time(); cam = setup(int(a[2]) if len(a) > 2 else 720, int(a[3]) if len(a) > 3 else 16); d = Dom(); print('BUILD', round(time.time() - t, 1), flush=True)
    for n in a[0].split(','): t = time.time(); SHOTS[n](d, cam); u = time.time(); json.dump(marks(cam), open(f'{a[1]}/{n}.json', 'w')); bpy.context.scene.render.filepath = f'{a[1]}/{n}.png'; bpy.ops.render.render(write_still=True); print('FRAME', n, 'правка', round(u - t, 2), 'рендер', round(time.time() - u, 1), flush=True)
