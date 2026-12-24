from common import *


def render_setup(res=100, spp=64, threads=0, fog=None, exposure=0.0, bloom=.35, shutter=.20, fogcol=(.0095, .0215, .070)):
    s = bpy.context.scene; r = s.render; r.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .02 if spp >= 56 else .04
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transmission_bounces = 4; c.transparent_max_bounces = 16; c.sample_clamp_indirect = 4; c.sample_clamp_direct = 0
    c.caustics_reflective = c.caustics_refractive = False; c.use_light_tree = True; r.use_persistent_data = True
    w = res if res > 100 else 1080; r.resolution_x, r.resolution_y, r.resolution_percentage, r.fps = w, w * 16 // 9, 100 if res > 100 else res, FPS   # res: проценты или ширина в пикселях
    if threads: r.threads_mode = 'FIXED'; r.threads = threads
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = exposure
    r.image_settings.file_format = 'PNG'; r.image_settings.color_depth = '8'; r.use_motion_blur = True; r.motion_blur_shutter = shutter
    s.use_nodes = True; nt = s.node_tree; N, K = nt.nodes, nt.links; N.clear(); rl = N.new('CompositorNodeRLayers'); out = N.new('CompositorNodeComposite'); cur = rl.outputs['Image']
    if fog:
        bpy.context.view_layer.use_pass_mist = True; m = s.world.mist_settings; m.start, m.depth, m.falloff = fog[0], fog[1], 'LINEAR'
        mu = N.new('CompositorNodeMath'); mu.operation = 'MULTIPLY'; lt = N.new('CompositorNodeMath'); lt.operation = 'LESS_THAN'; K.new(rl.outputs['Mist'], lt.inputs[0]); lt.inputs[1].default_value = .9995   # небо не трогаем
        m2 = N.new('CompositorNodeMath'); m2.operation = 'MULTIPLY'; K.new(rl.outputs['Mist'], m2.inputs[0]); K.new(lt.outputs[0], m2.inputs[1]); K.new(m2.outputs[0], mu.inputs[0]); mu.inputs[1].default_value = fog[2]
        mx = N.new('CompositorNodeMixRGB'); K.new(mu.outputs[0], mx.inputs[0]); K.new(cur, mx.inputs[1]); mx.inputs[2].default_value = (*fogcol, 1); cur = mx.outputs[0]
    if bloom:
        g = N.new('CompositorNodeGlare'); g.glare_type = 'BLOOM'; g.quality = 'HIGH'; K.new(cur, g.inputs['Image'])
        g.inputs['Threshold'].default_value = 1.2; g.inputs['Strength'].default_value = bloom; g.inputs['Size'].default_value = .45; cur = g.outputs['Image']
    K.new(cur, out.inputs[0])


def camera(lens=32, clip=(.01, 600)):
    C = bpy.data.cameras.new('cam'); o = link(bpy.data.objects.new('cam', C)); bpy.context.scene.camera = o; C.sensor_fit = 'HORIZONTAL'; C.sensor_width = 24; C.lens = lens; C.clip_start, C.clip_end = clip; return o
