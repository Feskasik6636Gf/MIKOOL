"""Cel materials. Everything is emission with the light step computed in the shader: no light sampling, no noise."""
import bpy, math
def lin(h,a=1.0):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(a,)
def _n(nt,t,**k):
    n=nt.nodes.new(t)
    for a,b in k.items(): setattr(n,a,b)
    return n
def light_group():
    """Shared per-shot controls: light direction, ambient tint, energy glow (position, colour, radius, power)."""
    g=bpy.data.node_groups.get('SHOT_LIGHT')
    if g: return g
    g=bpy.data.node_groups.new('SHOT_LIGHT','ShaderNodeTree')
    for nm,ty in (('Dir','NodeSocketVector'),('Tint','NodeSocketColor'),('GlowPos','NodeSocketVector'),('GlowCol','NodeSocketColor'),('GlowR','NodeSocketFloat'),('GlowK','NodeSocketFloat')):
        g.interface.new_socket(nm,in_out='OUTPUT',socket_type=ty)
    o=_n(g,'NodeGroupOutput')
    d=_n(g,'ShaderNodeCombineXYZ',name='DIR'); p=_n(g,'ShaderNodeCombineXYZ',name='GPOS')
    t=_n(g,'ShaderNodeRGB',name='TINT'); c=_n(g,'ShaderNodeRGB',name='GCOL'); r=_n(g,'ShaderNodeValue',name='GR'); k=_n(g,'ShaderNodeValue',name='GK')
    for i,x in enumerate((d,t,p,c,r,k)): g.links.new(x.outputs[0],o.inputs[i])
    set_light((-.45,-.55,.70)); t.outputs[0].default_value=(1,1,1,1); c.outputs[0].default_value=(1,.4,.05,1); r.outputs[0].default_value=1; k.outputs[0].default_value=0
    return g
def set_light(d=None,tint=None,glow=None):
    g=bpy.data.node_groups['SHOT_LIGHT']; n=g.nodes
    if d:
        l=math.sqrt(sum(x*x for x in d))
        for i in range(3): n['DIR'].inputs[i].default_value=d[i]/l
    if tint: n['TINT'].outputs[0].default_value=lin(tint)
    if glow:
        p,c,r,k=glow
        for i in range(3): n['GPOS'].inputs[i].default_value=p[i]
        n['GCOL'].outputs[0].default_value=lin(c); n['GR'].outputs[0].default_value=r; n['GK'].outputs[0].default_value=k
def toon(name,col,shade='#B08FC4',hl=0.0,thr=-.05,tint=True,tex=None):
    """col: base hex; shade: multiply colour of the shadow step; hl: strength of the narrow highlight step."""
    m=bpy.data.materials.get(name)
    if m: return m
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); L=nt.links.new
    o=_n(nt,'ShaderNodeOutputMaterial'); e=_n(nt,'ShaderNodeEmission'); geo=_n(nt,'ShaderNodeNewGeometry')
    lg=_n(nt,'ShaderNodeGroup'); lg.node_tree=light_group()
    dot=_n(nt,'ShaderNodeVectorMath',operation='DOT_PRODUCT'); L(geo.outputs['Normal'],dot.inputs[0]); L(lg.outputs['Dir'],dot.inputs[1])
    st=_n(nt,'ShaderNodeMapRange'); st.inputs[1].default_value=thr-.012; st.inputs[2].default_value=thr+.012; L(dot.outputs['Value'],st.inputs[0])
    base=_n(nt,'ShaderNodeRGB'); base.outputs[0].default_value=lin(col); src=base.outputs[0]
    if tex:
        im=_n(nt,'ShaderNodeTexImage'); im.image=bpy.data.images.load(tex,check_existing=True); im.interpolation='Linear'; src=im.outputs[0]
    sh=_n(nt,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); sh.inputs['Factor'].default_value=1; L(src,sh.inputs[6]); sh.inputs[7].default_value=lin(shade)
    mx=_n(nt,'ShaderNodeMix',data_type='RGBA'); L(st.outputs[0],mx.inputs['Factor']); L(sh.outputs[2],mx.inputs[6]); L(src,mx.inputs[7]); last=mx.outputs[2]
    if hl:
        s2=_n(nt,'ShaderNodeMapRange'); s2.inputs[1].default_value=.90; s2.inputs[2].default_value=.915; L(dot.outputs['Value'],s2.inputs[0]); s2.inputs[4].default_value=hl
        h=_n(nt,'ShaderNodeMix',data_type='RGBA',blend_type='SCREEN'); L(s2.outputs[0],h.inputs['Factor']); L(last,h.inputs[6]); h.inputs[7].default_value=(1,1,1,1); last=h.outputs[2]
    if tint:
        t=_n(nt,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); t.inputs['Factor'].default_value=1; L(last,t.inputs[6]); L(lg.outputs['Tint'],t.inputs[7]); last=t.outputs[2]
    # energy glow falloff
    ds=_n(nt,'ShaderNodeVectorMath',operation='DISTANCE'); L(geo.outputs['Position'],ds.inputs[0]); L(lg.outputs['GlowPos'],ds.inputs[1])
    dv=_n(nt,'ShaderNodeMath',operation='DIVIDE'); L(ds.outputs['Value'],dv.inputs[0]); L(lg.outputs['GlowR'],dv.inputs[1])
    iv=_n(nt,'ShaderNodeMath',operation='SUBTRACT',use_clamp=True); iv.inputs[0].default_value=1; L(dv.outputs[0],iv.inputs[1])
    pw=_n(nt,'ShaderNodeMath',operation='POWER'); L(iv.outputs[0],pw.inputs[0]); pw.inputs[1].default_value=2
    ml=_n(nt,'ShaderNodeMath',operation='MULTIPLY'); L(pw.outputs[0],ml.inputs[0]); L(lg.outputs['GlowK'],ml.inputs[1])
    ad=_n(nt,'ShaderNodeMix',data_type='RGBA',blend_type='ADD'); L(ml.outputs[0],ad.inputs['Factor']); L(last,ad.inputs[6]); L(lg.outputs['GlowCol'],ad.inputs[7])
    L(ad.outputs[2],e.inputs[0]); L(e.outputs[0],o.inputs[0]); m.diffuse_color=lin(col); return m
def emit(name,col=None,k=1.0,tex=None,alpha=False):
    m=bpy.data.materials.get(name)
    if m: return m
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); L=nt.links.new
    o=_n(nt,'ShaderNodeOutputMaterial'); e=_n(nt,'ShaderNodeEmission'); e.inputs[1].default_value=k
    if col: e.inputs[0].default_value=lin(col)
    out=e.outputs[0]
    if tex:
        im=_n(nt,'ShaderNodeTexImage'); im.image=bpy.data.images.load(tex,check_existing=True); L(im.outputs[0],e.inputs[0])
        if alpha:
            t=_n(nt,'ShaderNodeBsdfTransparent'); mx=_n(nt,'ShaderNodeMixShader'); L(im.outputs[1],mx.inputs[0]); L(t.outputs[0],mx.inputs[1]); L(e.outputs[0],mx.inputs[2]); out=mx.outputs[0]
    L(out,o.inputs[0]); return m
def hull(name,col):
    """Outline: only the inside of the inflated shell is drawn; invisible to reflections cost-free transparency."""
    m=bpy.data.materials.get(name)
    if m: return m
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); L=nt.links.new
    o=_n(nt,'ShaderNodeOutputMaterial'); e=_n(nt,'ShaderNodeEmission'); e.inputs[0].default_value=lin(col); t=_n(nt,'ShaderNodeBsdfTransparent'); g=_n(nt,'ShaderNodeNewGeometry'); mx=_n(nt,'ShaderNodeMixShader')
    L(g.outputs['Backfacing'],mx.inputs[0]); L(e.outputs[0],mx.inputs[1]); L(t.outputs[0],mx.inputs[2]); L(mx.outputs[0],o.inputs[0]); return m
def outline(ob,t=.011,col='#0E0D18',rim=None,rim_t=.004):
    ob.data.materials.append(hull('OUTLINE_'+col,col)); n=len(ob.data.materials)-1
    md=ob.modifiers.new('outline','SOLIDIFY'); md.thickness=t; md.offset=1; md.use_flip_normals=True; md.use_rim=False; md.material_offset=n; md.use_quality_normals=True
def render_setup(w=1920,h=1080,spp=12,denoise=False,bounces=3):
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=False; c.use_denoising=denoise
    c.max_bounces=bounces; c.diffuse_bounces=0; c.glossy_bounces=2; c.transparent_max_bounces=24; c.transmission_bounces=0; c.pixel_filter_type='BLACKMAN_HARRIS'; c.filter_width=1.4; c.sampling_pattern='TABULATED_SOBOL'
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100; s.render.fps=30; s.render.use_persistent_data=True
    s.view_settings.view_transform='Standard'; s.view_settings.look='None'; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGB'
    s.world=s.world or bpy.data.worlds.new('W'); s.world.use_nodes=True; s.world.node_tree.nodes['Background'].inputs[0].default_value=(0,0,0,1)
