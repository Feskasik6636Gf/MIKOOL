"""Cel materials. Everything is emission with the light step computed in the shader: no light sampling, no noise."""
import bpy, math, json, os
_P=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","style_preset.json")))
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
    for nm,ty in (('Dir','NodeSocketVector'),('Tint','NodeSocketColor'),('GlowPos','NodeSocketVector'),('GlowCol','NodeSocketColor'),('GlowR','NodeSocketFloat'),('GlowK','NodeSocketFloat'),('CDir','NodeSocketVector'),('CRight','NodeSocketVector'),('CUp','NodeSocketVector')):
        g.interface.new_socket(nm,in_out='OUTPUT',socket_type=ty)
    o=_n(g,'NodeGroupOutput')
    d=_n(g,'ShaderNodeCombineXYZ',name='DIR'); p=_n(g,'ShaderNodeCombineXYZ',name='GPOS')
    t=_n(g,'ShaderNodeRGB',name='TINT'); c=_n(g,'ShaderNodeRGB',name='GCOL'); r=_n(g,'ShaderNodeValue',name='GR'); k=_n(g,'ShaderNodeValue',name='GK')
    q=[_n(g,'ShaderNodeCombineXYZ',name=z) for z in('CDIR','CRIGHT','CUP')]
    for i,x in enumerate((d,t,p,c,r,k,*q)): g.links.new(x.outputs[0],o.inputs[i])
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
CAM=False   # True while characters are built: their light, shine and contour lines follow the camera
def set_cam(d,r,u,key=None,ld=tuple(_P['light']['character_dir'])):
    """camera forward/right/up -> light from the upper left of the picture"""
    n=bpy.data.node_groups['SHOT_LIGHT'].nodes; v=[r[i]*ld[0]-d[i]*ld[1]+u[i]*ld[2] for i in range(3)]; l=math.sqrt(sum(x*x for x in v))
    for nm,w in(('CDIR',[x/l for x in v]),('CRIGHT',r),('CUP',u)):
        for i in range(3): n[nm].inputs[i].default_value=w[i]; key is not None and n[nm].inputs[i].keyframe_insert('default_value',frame=key)
def _arc(nt,geo,lg,src,col,r0,r1,a0,a1,k,fade=None):
    """painted mark in the picture plane of a ball: ring r0..r1 (parts of the radius), angles a0..a1 in degrees (0 right, 90 up)"""
    L=nt.links.new; dt=[]
    for s_ in('CRight','CUp'): q=_n(nt,'ShaderNodeVectorMath',operation='DOT_PRODUCT'); L(geo.outputs['Normal'],q.inputs[0]); L(lg.outputs[s_],q.inputs[1]); dt.append(q.outputs['Value'])
    m=lambda op,a,b=0.0,cl=False:(lambda n:([L(x,n.inputs[i]) if hasattr(x,'links') else setattr(n.inputs[i],'default_value',x) for i,x in enumerate((a,b))],n.outputs[0])[1])(_n(nt,'ShaderNodeMath',operation=op,use_clamp=cl))
    rad=m('SQRT',m('ADD',m('MULTIPLY',dt[0],dt[0]),m('MULTIPLY',dt[1],dt[1]))); c=math.radians((a0+a1)/2); h=math.radians((a1-a0)/2)
    x=m('ADD',m('MULTIPLY',dt[0],math.cos(c)),m('MULTIPLY',dt[1],math.sin(c))); y=m('SUBTRACT',m('MULTIPLY',dt[1],math.cos(c)),m('MULTIPLY',dt[0],math.sin(c))); an=m('ARCTAN2',y,x)
    st=lambda v,e,w,s=1: m('MULTIPLY_ADD' if 0 else 'ADD',m('MULTIPLY',m('SUBTRACT',v,e),s/w),.5,True)
    f=m('MULTIPLY',m('MULTIPLY',st(rad,r0,.018),st(rad,r1,.018,-1)),m('MULTIPLY',st(an,-h,.05),st(an,h,.05,-1)))
    if fade: f=m('MULTIPLY',f,m('ADD',m('MULTIPLY',an,fade/h),1-abs(fade),True))
    x=_n(nt,'ShaderNodeMix',data_type='RGBA'); L(m('MULTIPLY',f,k),x.inputs['Factor']); L(src,x.inputs[6]); x.inputs[7].default_value=lin(col); return x.outputs[2]
def toon(name,col,shade='#B08FC4',hl=0.0,thr=_P['light']['shade_step'],tint=True,tex=None,arcs=()):
    """col: base hex; shade: multiply colour of the shadow step; hl: strength of the narrow highlight step."""
    m=bpy.data.materials.get(name)
    if m: return m
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); L=nt.links.new
    o=_n(nt,'ShaderNodeOutputMaterial'); e=_n(nt,'ShaderNodeEmission'); geo=_n(nt,'ShaderNodeNewGeometry')
    lg=_n(nt,'ShaderNodeGroup'); lg.node_tree=light_group()
    dot=_n(nt,'ShaderNodeVectorMath',operation='DOT_PRODUCT'); L(geo.outputs['Normal'],dot.inputs[0]); L(lg.outputs['CDir' if CAM else 'Dir'],dot.inputs[1])
    st=_n(nt,'ShaderNodeMapRange'); st.inputs[1].default_value=thr-.012; st.inputs[2].default_value=thr+.012; L(dot.outputs['Value'],st.inputs[0])
    base=_n(nt,'ShaderNodeRGB'); base.outputs[0].default_value=lin(col); src=base.outputs[0]
    if tex:
        im=_n(nt,'ShaderNodeTexImage'); im.image=bpy.data.images.load(tex,check_existing=True); im.interpolation='Linear'; src=im.outputs[0]
    sh=_n(nt,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); sh.inputs['Factor'].default_value=1; L(src,sh.inputs[6]); sh.inputs[7].default_value=lin(shade)
    mx=_n(nt,'ShaderNodeMix',data_type='RGBA'); L(st.outputs[0],mx.inputs['Factor']); L(sh.outputs[2],mx.inputs[6]); L(src,mx.inputs[7]); last=mx.outputs[2]
    if hl:
        s2=_n(nt,'ShaderNodeMapRange'); s2.inputs[1].default_value=.925; s2.inputs[2].default_value=.95; L(dot.outputs['Value'],s2.inputs[0]); s2.inputs[4].default_value=hl
        h=_n(nt,'ShaderNodeMix',data_type='RGBA',blend_type='SCREEN'); L(s2.outputs[0],h.inputs['Factor']); L(last,h.inputs[6]); h.inputs[7].default_value=(1,1,1,1); last=h.outputs[2]
    for a_ in arcs: last=_arc(nt,geo,lg,last,*a_)
    if tint:
        t=_n(nt,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); t.inputs['Factor'].default_value=1; L(last,t.inputs[6]); L(lg.outputs['Tint'],t.inputs[7]); last=t.outputs[2]
    # energy glow falloff
    ds=_n(nt,'ShaderNodeVectorMath',operation='DISTANCE'); L(geo.outputs['Position'],ds.inputs[0]); L(lg.outputs['GlowPos'],ds.inputs[1])
    dv=_n(nt,'ShaderNodeMath',operation='DIVIDE'); L(ds.outputs['Value'],dv.inputs[0]); L(lg.outputs['GlowR'],dv.inputs[1])
    iv=_n(nt,'ShaderNodeMath',operation='SUBTRACT',use_clamp=True); iv.inputs[0].default_value=1; L(dv.outputs[0],iv.inputs[1])
    pw=_n(nt,'ShaderNodeMath',operation='POWER'); L(iv.outputs[0],pw.inputs[0]); pw.inputs[1].default_value=2
    ml=_n(nt,'ShaderNodeMath',operation='MULTIPLY'); L(pw.outputs[0],ml.inputs[0]); L(lg.outputs['GlowK'],ml.inputs[1])
    ad=_n(nt,'ShaderNodeMix',data_type='RGBA',blend_type='ADD'); L(ml.outputs[0],ad.inputs['Factor']); L(last,ad.inputs[6]); L(lg.outputs['GlowCol'],ad.inputs[7])
    L(fog(nt,ad.outputs[2]),e.inputs[0]); L(e.outputs[0],o.inputs[0]); m.diffuse_color=lin(col); return m
def emit(name,col=None,k=1.0,tex=None,alpha=False,fogged=True):
    m=bpy.data.materials.get(name)
    if m: return m
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); L=nt.links.new
    o=_n(nt,'ShaderNodeOutputMaterial'); e=_n(nt,'ShaderNodeEmission'); e.inputs[1].default_value=k
    rgb=_n(nt,'ShaderNodeRGB'); rgb.outputs[0].default_value=lin(col or '#FFFFFF'); src=rgb.outputs[0]
    out=e.outputs[0]
    if tex:
        im=_n(nt,'ShaderNodeTexImage'); im.image=bpy.data.images.load(tex,check_existing=True); src=im.outputs[0]
        if alpha:
            t=_n(nt,'ShaderNodeBsdfTransparent'); mx=_n(nt,'ShaderNodeMixShader'); L(im.outputs[1],mx.inputs[0]); L(t.outputs[0],mx.inputs[1]); L(e.outputs[0],mx.inputs[2]); out=mx.outputs[0]
    if fogged: src=fog(nt,src)
    L(src,e.inputs[0]); L(out,o.inputs[0]); return m
def hull(name,col):
    """Outline: only the inside of the inflated shell is drawn; invisible to reflections cost-free transparency."""
    m=bpy.data.materials.get(name)
    if m: return m
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); L=nt.links.new
    o=_n(nt,'ShaderNodeOutputMaterial'); e=_n(nt,'ShaderNodeEmission'); e.inputs[0].default_value=lin(col); t=_n(nt,'ShaderNodeBsdfTransparent'); g=_n(nt,'ShaderNodeNewGeometry'); mx=_n(nt,'ShaderNodeMixShader')
    L(g.outputs['Backfacing'],mx.inputs[0]); L(e.outputs[0],mx.inputs[1]); L(t.outputs[0],mx.inputs[2]); L(mx.outputs[0],o.inputs[0]); return m
def outline(ob,t=.011,col='#0E0D18',rim=None,rim_t=.004):
    ob.data.materials.append(hull('OUTLINE_'+col,col)); n=99
    md=ob.modifiers.new('outline','SOLIDIFY'); md.thickness=t; md.offset=1; md.use_flip_normals=True; md.use_rim=False; md.material_offset=n; md.use_quality_normals=True
def render_setup(w=1920,h=1080,spp=12,denoise=False,bounces=3):
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=False; c.use_denoising=denoise
    c.max_bounces=bounces; c.diffuse_bounces=0; c.glossy_bounces=2; c.transparent_max_bounces=24; c.transmission_bounces=0; c.pixel_filter_type='BLACKMAN_HARRIS'; c.filter_width=1.4; c.sampling_pattern='TABULATED_SOBOL'
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100; s.render.fps=30; s.render.use_persistent_data=True
    s.view_settings.view_transform='Standard'; s.view_settings.look='None'; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGB'
    s.world=s.world or bpy.data.worlds.new('W'); s.world.use_nodes=True; s.world.node_tree.nodes['Background'].inputs[0].default_value=(0,0,0,1)
def clear():
    m=bpy.data.materials.get('CLEAR')
    if m: return m
    m=bpy.data.materials.new('CLEAR'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); o=_n(nt,'ShaderNodeOutputMaterial'); t=_n(nt,'ShaderNodeBsdfTransparent'); nt.links.new(t.outputs[0],o.inputs[0]); return m
def shell(o,t,col):
    """copy of a mesh pushed out along its normals and drawn only from the inside (second outline / rim line)"""
    m=bpy.data.materials.get('SHELL_'+col)
    if not m:
        m=bpy.data.materials.new('SHELL_'+col); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); L=nt.links.new
        q=_n(nt,'ShaderNodeOutputMaterial'); e=_n(nt,'ShaderNodeEmission'); e.inputs[0].default_value=lin(col); c=_n(nt,'ShaderNodeBsdfTransparent'); g=_n(nt,'ShaderNodeNewGeometry'); mx=_n(nt,'ShaderNodeMixShader')
        L(g.outputs['Backfacing'],mx.inputs[0]); L(c.outputs[0],mx.inputs[1]); L(e.outputs[0],mx.inputs[2]); L(mx.outputs[0],q.inputs[0])
    for sl in o.material_slots: sl.link='OBJECT'; sl.material=m
    d=o.modifiers.new('shell','DISPLACE'); d.mid_level=0; d.strength=t; d.direction='NORMAL'; o.visible_glossy=False
def fog_group():
    g=bpy.data.node_groups.get('FOG')
    if g: return g
    g=bpy.data.node_groups.new('FOG','ShaderNodeTree'); g.interface.new_socket('Color',in_out='INPUT',socket_type='NodeSocketColor'); g.interface.new_socket('Color',in_out='OUTPUT',socket_type='NodeSocketColor')
    i=_n(g,'NodeGroupInput'); o=_n(g,'NodeGroupOutput'); c=_n(g,'ShaderNodeCameraData'); r=_n(g,'ShaderNodeMapRange',name='RANGE',interpolation_type='SMOOTHSTEP'); r.inputs[1].default_value=20; r.inputs[2].default_value=90; r.inputs[4].default_value=0; k=_n(g,'ShaderNodeRGB',name='COL'); m=_n(g,'ShaderNodeMix',data_type='RGBA'); L=g.links.new
    L(c.outputs['View Distance'],r.inputs[0]); L(r.outputs[0],m.inputs['Factor']); L(i.outputs[0],m.inputs[6]); L(k.outputs[0],m.inputs[7]); L(m.outputs[2],o.inputs[0]); return g
def fog(nt,src): n=_n(nt,'ShaderNodeGroup'); n.node_tree=fog_group(); nt.links.new(src,n.inputs[0]); return n.outputs[0]
def set_fog(col,a,b,k): g=fog_group(); g.nodes['COL'].outputs[0].default_value=lin(col); r=g.nodes['RANGE']; r.inputs[1].default_value=a; r.inputs[2].default_value=b; r.inputs[4].default_value=k
def ground(name,tex,tile,refl=(.15,.75),rough=.05,ripple=(.0,1,1),tint='#FFFFFF',lines=(),dapple=None,lit=None,mul='#FFFFFF'):
    """flat wet ground in world xy. lines: (axis,'pos',width,col,(dash,gap)|None,(a,b)|None). dapple: (scale,(sx,sy),thr,col,amount). lit: (axis,a,b,col) blend to sunlit colour"""
    m=bpy.data.materials.get(name)
    if m: return m
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); L=nt.links.new; o=_n(nt,'ShaderNodeOutputMaterial'); e=_n(nt,'ShaderNodeEmission'); g=_n(nt,'ShaderNodeNewGeometry'); sp=_n(nt,'ShaderNodeSeparateXYZ'); L(g.outputs['Position'],sp.inputs[0])
    mt=lambda op,a,b=0,cl=False:(lambda n:([L(x,n.inputs[i]) if hasattr(x,'links') else setattr(n.inputs[i],'default_value',x) for i,x in enumerate((a,b))],n.outputs[0])[1])(_n(nt,'ShaderNodeMath',operation=op,use_clamp=cl))
    mix=lambda f,a,b,t='MIX':(lambda n:([L(x,n.inputs[i]) if hasattr(x,'links') else setattr(n.inputs[i],'default_value',x) for i,x in((0,f),(6,a),(7,b))],n.outputs[2])[1])(_n(nt,'ShaderNodeMix',data_type='RGBA',blend_type=t))
    vm=_n(nt,'ShaderNodeVectorMath',operation='SCALE'); L(g.outputs['Position'],vm.inputs[0]); vm.inputs['Scale'].default_value=1/tile; im=_n(nt,'ShaderNodeTexImage'); im.image=bpy.data.images.load(tex,check_existing=True); L(vm.outputs[0],im.inputs[0]); c=mix(1.0,im.outputs[0],lin(mul),'MULTIPLY')
    def noise(scale,st,det=2):
        mp=_n(nt,'ShaderNodeMapping'); mp.inputs['Scale'].default_value=(st[0],st[1],1); L(g.outputs['Position'],mp.inputs[0]); z=_n(nt,'ShaderNodeTexNoise'); z.inputs['Scale'].default_value=scale; z.inputs['Detail'].default_value=det; L(mp.outputs[0],z.inputs['Vector']); return z.outputs[0]
    wet=None
    if lit:
        ax,a,b,col=lit; r=_n(nt,'ShaderNodeMapRange',interpolation_type='SMOOTHSTEP'); r.inputs[1].default_value=a; r.inputs[2].default_value=b; L(sp.outputs[ax],r.inputs[0]); wet=mt('SUBTRACT',1.0,r.outputs[0]); c=mix(r.outputs[0],c,mix(1.0,im.outputs[0],lin(col),'SCREEN') if 0 else lin(col))
    if dapple:
        sc,st,thr,col,am=dapple; n=noise(sc,st,1.5); r=_n(nt,'ShaderNodeMapRange'); r.inputs[1].default_value=thr; r.inputs[2].default_value=thr+.012; r.inputs[4].default_value=am; L(n,r.inputs[0]); c=mix(r.outputs[0],c,lin(col),'MULTIPLY')
    for ax,p,w,col,dash,rg in lines:
        f=mt('LESS_THAN',mt('ABSOLUTE',mt('SUBTRACT',sp.outputs[ax],p)),w/2); q=sp.outputs[1-ax]
        if dash: f=mt('MULTIPLY',f,mt('LESS_THAN',mt('PINGPONG',q,(dash[0]+dash[1])/2),dash[0]/2))
        if rg: f=mt('MULTIPLY',f,mt('MULTIPLY',mt('GREATER_THAN',q,rg[0]),mt('LESS_THAN',q,rg[1])))
        c=mix(mt('MULTIPLY',f,.92),c,lin(col))
    L(fog(nt,c),e.inputs[0]); gl=_n(nt,'ShaderNodeBsdfAnisotropic'); gl.inputs['Color'].default_value=lin(tint); gl.inputs['Roughness'].default_value=rough
    if ripple[0]: b=_n(nt,'ShaderNodeBump'); b.inputs['Strength'].default_value=ripple[0]; b.inputs['Distance'].default_value=.02; L(noise(1.0,ripple[1:],2),b.inputs['Height']); L(b.outputs[0],gl.inputs['Normal'])
    fr=_n(nt,'ShaderNodeLayerWeight'); fr.inputs[0].default_value=.4; mr=_n(nt,'ShaderNodeMapRange'); mr.inputs[3].default_value=refl[0]; mr.inputs[4].default_value=refl[1]; L(fr.outputs['Facing'],mr.inputs[0]); k=mr.outputs[0]
    if wet is not None: k=mt('MULTIPLY',k,mt('ADD',mt('MULTIPLY',wet,.88),.12))
    mx=_n(nt,'ShaderNodeMixShader'); L(k,mx.inputs[0]); L(e.outputs[0],mx.inputs[1]); L(gl.outputs[0],mx.inputs[2]); L(mx.outputs[0],o.inputs[0]); return m
