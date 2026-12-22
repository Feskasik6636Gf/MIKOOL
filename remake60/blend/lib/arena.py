"""Arena set: bowl with 5 crowd tiers, LED boards, reflective floor, roof ring, scoreboard."""
import bpy, math, os
from mathutils import Vector as V
import toon; from toon import _n, lin, emit
TEX=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets','tex')+'/'
def grid(name,prof,mat,col,n=160,u=1.0,a0=0,a1=360,v=None):
    """surface of revolution; prof [(r,z)], uv u repeats, v per profile point"""
    vs=[];fs=[];uv=[]; v=v or [i/(len(prof)-1) for i in range(len(prof))]
    for i in range(n+1):
        t=math.radians(a0+(a1-a0)*i/n)
        for r,z in prof: vs.append((r*math.cos(t),r*math.sin(t),z))
    k=len(prof)
    for i in range(n):
        for j in range(k-1): fs.append((i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1)); uv+=[(i/n*u,v[j]),((i+1)/n*u,v[j]),((i+1)/n*u,v[j+1]),(i/n*u,v[j+1])]
    me=bpy.data.meshes.new(name); me.from_pydata(vs,[],fs); l=me.uv_layers.new(); 
    for q,c in zip(l.data,uv): q.uv=c
    me.materials.append(mat); me.polygons.foreach_set('use_smooth',[True]*len(fs)); o=bpy.data.objects.new(name,me); col.objects.link(o); return o
def crowd_mat(gain=1.0):
    m=bpy.data.materials.new('crowd'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); L=nt.links.new; o=_n(nt,'ShaderNodeOutputMaterial'); e=_n(nt,'ShaderNodeEmission'); L(e.outputs[0],o.inputs[0])
    im=_n(nt,'ShaderNodeTexImage'); im.image=bpy.data.images.load(TEX+'crowd.png',check_existing=True)
    g=_n(nt,'ShaderNodeNewGeometry'); s=_n(nt,'ShaderNodeSeparateXYZ'); L(g.outputs['Position'],s.inputs[0]); at=_n(nt,'ShaderNodeMath',operation='ARCTAN2'); L(s.outputs[1],at.inputs[0]); L(s.outputs[0],at.inputs[1])
    # vertical light shafts: smooth 1-D noise over the angle, slightly slanted with height
    sl=_n(nt,'ShaderNodeMath',operation='MULTIPLY_ADD'); sl.inputs[1].default_value=.006; L(s.outputs[2],sl.inputs[0]); L(at.outputs[0],sl.inputs[2])
    nz=_n(nt,'ShaderNodeTexNoise',noise_dimensions='1D'); nz.inputs['Scale'].default_value=7.5; nz.inputs['Detail'].default_value=1; L(sl.outputs[0],nz.inputs['W'])
    r=_n(nt,'ShaderNodeMapRange',interpolation_type='SMOOTHSTEP'); r.inputs[1].default_value=.54; r.inputs[2].default_value=.80; r.inputs[4].default_value=.62; L(nz.outputs[0],r.inputs[0])
    mx=_n(nt,'ShaderNodeMix',data_type='RGBA',blend_type='SCREEN'); L(r.outputs[0],mx.inputs['Factor']); tn=_n(nt,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); tn.inputs[0].default_value=1; L(im.outputs[0],tn.inputs[6]); tn.inputs[7].default_value=lin('#D6EEFF'); L(tn.outputs[2],mx.inputs[6]); mx.inputs[7].default_value=lin('#7FA0F2'); L(mx.outputs[2],e.inputs[0]); e.inputs[1].default_value=gain; return m
def glossy_floor(name='arena_floor'):
    """metal-grain floor with ring markings; coloured light columns only show at grazing angles"""
    m=toon.ground(name,TEX+'metal.png',7.5,(.10,.62),.10,(0,1,1),'#C9D4FF',mul='#C4D4EE'); nt=m.node_tree; L=nt.links.new; fg=[n for n in nt.nodes if n.type=='GROUP'][0]; src=fg.inputs[0].links[0].from_socket
    g=_n(nt,'ShaderNodeNewGeometry'); s=_n(nt,'ShaderNodeSeparateXYZ'); L(g.outputs['Position'],s.inputs[0]); at=_n(nt,'ShaderNodeMath',operation='ARCTAN2'); L(s.outputs[1],at.inputs[0]); L(s.outputs[0],at.inputs[1]); cb=_n(nt,'ShaderNodeCombineXYZ'); L(s.outputs[0],cb.inputs[0]); L(s.outputs[1],cb.inputs[1]); ln=_n(nt,'ShaderNodeVectorMath',operation='LENGTH'); L(cb.outputs[0],ln.inputs[0]); rad=ln.outputs['Value']
    M=lambda op,a,b=0:(lambda n:([L(x,n.inputs[i]) if hasattr(x,'links') else setattr(n.inputs[i],'default_value',x) for i,x in enumerate((a,b))],n.outputs[0])[1])(_n(nt,'ShaderNodeMath',operation=op))
    def mix(f,a,b,t='MIX'):
        n=_n(nt,'ShaderNodeMix',data_type='RGBA',blend_type=t)
        for i,x in((0,f),(6,a),(7,b)): L(x,n.inputs[i]) if hasattr(x,'links') else setattr(n.inputs[i],'default_value',x)
        return n.outputs[2]
    band=lambda r,w:M('LESS_THAN',M('ABSOLUTE',M('SUBTRACT',rad,r)),w/2)
    dk=_n(nt,'ShaderNodeMapRange',interpolation_type='SMOOTHSTEP'); dk.inputs[1].default_value=10; dk.inputs[2].default_value=21; dk.inputs[4].default_value=.72; L(rad,dk.inputs[0]); src=mix(dk.outputs[0],src,lin('#3A4680'))
    ds=M('LESS_THAN',M('FRACT',M('ADD',M('MULTIPLY',at.outputs[0],240/6.2832),M('MULTIPLY',rad,.75))),.52); src=mix(M('MULTIPLY',band(10.9,.74),ds),src,lin('#F09A86'))
    for r,w,c in((10.25,.16,'#7FD6F2'),(8.15,.045,'#8FA6E2'),(7.95,.045,'#8FA6E2'),(1.75,.040,'#7C96DA'),(14.5,.07,'#8FA6E2')): src=mix(M('MULTIPLY',band(r,w),.85),src,lin(c))
    sI=_n(nt,'ShaderNodeSeparateXYZ'); L(g.outputs['Incoming'],sI.inputs[0]); aI=_n(nt,'ShaderNodeMath',operation='ARCTAN2'); L(sI.outputs[1],aI.inputs[0]); L(sI.outputs[0],aI.inputs[1])   # columns follow the view direction like real reflections
    lw=_n(nt,'ShaderNodeLayerWeight'); lw.inputs[0].default_value=.5; gz=_n(nt,'ShaderNodeMapRange',interpolation_type='SMOOTHSTEP'); gz.inputs[1].default_value=.38; gz.inputs[2].default_value=.90; L(lw.outputs['Facing'],gz.inputs[0])
    for sc,cc,lo,hi,am in ((5.2,'#C4846E',.57,.68,.62),(9.5,'#7CA6F4',.50,.74,.60)):
        nz=_n(nt,'ShaderNodeTexNoise',noise_dimensions='1D'); nz.inputs['Scale'].default_value=sc; nz.inputs['Detail'].default_value=0; L(aI.outputs[0],nz.inputs['W']); r=_n(nt,'ShaderNodeMapRange',interpolation_type='SMOOTHSTEP'); r.inputs[1].default_value=lo; r.inputs[2].default_value=hi; r.inputs[4].default_value=am; L(nz.outputs[0],r.inputs[0]); src=mix(M('MULTIPLY',M('MULTIPLY',r.outputs[0],gz.outputs[0]),M('GREATER_THAN',rad,2.0)),src,lin(cc))
    src=mix(M('MULTIPLY',gz.outputs[0],.20),src,lin('#A29CC4')); L(src,fg.inputs[0]); em=[n for n in nt.nodes if n.type=='EMISSION'][0]; out=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0]; L(em.outputs[0],out.inputs[0]); return m   # reference floor shows light columns only, no mirror image
def text(body,size,mat,col,loc=(0,0,0),rot=(0,0,0),font='/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',ext=0,sp=1.0):
    c=bpy.data.curves.new('txt','FONT'); c.body=body; c.size=size; c.font=bpy.data.fonts.load(font,check_existing=True); c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=ext; c.space_character=sp; c.materials.append(mat); o=bpy.data.objects.new('txt_'+body[:8],c); o.location=loc; o.rotation_euler=rot; col.objects.link(o); return o
def build(col=None,roof=True,ring=(24,37)):
    c=bpy.data.collections.new('ARENA'); (col or bpy.context.scene.collection).children.link(c)
    fl=glossy_floor(); me=bpy.data.meshes.new('floor'); S=28; me.from_pydata([(-S,-S,0),(S,-S,0),(S,S,0),(-S,S,0)],[],[(0,1,2,3)]); l=me.uv_layers.new(); 
    for q,u in zip(l.data,((0,0),(1,0),(1,1),(0,1))): q.uv=u
    me.materials.append(fl); f=bpy.data.objects.new('arena_floor',me); c.objects.link(f)
    cm=crowd_mat(); bm=emit('boards',tex=TEX+'boards.png'); fm=emit('fascia',tex=TEX+'fascia.png'); Rb=22.0
    grid('boards',[(Rb,0),(Rb,1.25)],bm,c,u=-5); 
    for i in range(5):
        r0=Rb+.5+i*5.4; z0=1.35+i*5.1; grid(f'tier{i}',[(r0,z0),(r0+5.2,z0+3.7)],cm,c,u=-7-i*1.6,v=[.2*i,.2*i+.62])
        grid(f'fascia{i}',[(r0+5.0,z0+3.6),(r0+5.0,z0+5.1)],fm,c,u=-10-i*2)
    if roof:
        rm=toon.emit('roofpanel','#272C5C'); rb=toon.emit('roofrib','#434C8C'); r1,z1=Rb+27.5,26.8; r2,z2=ring
        grid('roof',[(r1,z1),(r2,z2)],rm,c,n=64); 
        for k in range(40):
            t0=k*9; w=.55; grid(f'rib{k}',[(r1-.3,z1),(r2+.2,z2-.2)],rb,c,n=1,a0=t0,a1=t0+w)
        grid('ring',[(r2,z2),(r2,z2+2.2)],toon.emit('ringdark','#7C88C6'),c); lm=toon.emit('ringlamp','#F4FAFF',1.6)
        for k in range(72): t=math.radians(k*5+1.2); grid(f'lamp{k}',[(r2-.15,z2+.3),(r2-.15,z2+1.9)],lm,c,n=2,a0=k*5+.5,a1=k*5+4.4)
        import random; rd=random.Random(3); sm=toon.emit('star','#DCE4FF'); vs=[];fs=[]
        for _ in range(260):
            a=rd.random()*6.28; r=95*math.sqrt(rd.random()); q=rd.choice((.10,.14,.22)); x,y=r*math.cos(a),r*math.sin(a); n=len(vs); vs+=[(x-q,y,119),(x,y-q,119),(x+q,y,119),(x,y+q,119)]; fs.append((n,n+1,n+2,n+3))
        me=bpy.data.meshes.new('stars'); me.from_pydata(vs,[],fs); me.materials.append(sm); c.objects.link(bpy.data.objects.new('stars',me)); 
        me=bpy.data.meshes.new('sky'); me.from_pydata([(-160,-160,120),(160,-160,120),(160,160,120),(-160,160,120)],[],[(0,1,2,3)]); me.materials.append(toon.emit('nightsky','#0E1238')); c.objects.link(bpy.data.objects.new('sky',me))
    return c
def camera(name='CAM'):
    c=bpy.data.cameras.new(name); o=bpy.data.objects.new(name,c); bpy.context.scene.collection.objects.link(o); c.sensor_width=36; c.clip_end=600; bpy.context.scene.camera=o; return o
def aim(o,eye,tgt,fov=40,roll=0,f=None):
    """fov: horizontal degrees"""
    d=(V(tgt)-V(eye)); q=d.to_track_quat('-Z','Y'); m=q.to_matrix().to_4x4()
    from mathutils import Matrix; m=m@Matrix.Rotation(math.radians(roll),4,'Z'); o.location=eye; o.rotation_mode='QUATERNION'; r=m.to_quaternion(); p=o.get('_q'); 
    o.rotation_quaternion=r; o.data.lens=18/math.tan(math.radians(fov)/2)
    if f is not None: o.keyframe_insert('location',frame=f); o.keyframe_insert('rotation_quaternion',frame=f); o.data.keyframe_insert('lens',frame=f)
def blob(name,col,r=.42):
    """soft contact shadow"""
    m=bpy.data.materials.get('blob')
    if not m:
        m=bpy.data.materials.new('blob'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); L=nt.links.new; o=_n(nt,'ShaderNodeOutputMaterial'); t=_n(nt,'ShaderNodeBsdfTransparent'); e=_n(nt,'ShaderNodeEmission'); e.inputs[0].default_value=lin('#1B2150'); tc=_n(nt,'ShaderNodeTexCoord'); g=_n(nt,'ShaderNodeTexGradient',gradient_type='SPHERICAL'); mp=_n(nt,'ShaderNodeMapRange',interpolation_type='SMOOTHSTEP'); mp.inputs[2].default_value=.75; mp.inputs[4].default_value=.62; mx=_n(nt,'ShaderNodeMixShader'); L(tc.outputs['Object'],g.inputs[0]); L(g.outputs[1],mp.inputs[0]); L(mp.outputs[0],mx.inputs[0]); L(t.outputs[0],mx.inputs[1]); L(e.outputs[0],mx.inputs[2]); L(mx.outputs[0],o.inputs[0])
    me=bpy.data.meshes.new(name); me.from_pydata([(-1,-1,0),(1,-1,0),(1,1,0),(-1,1,0)],[],[(0,1,2,3)]); me.materials.append(m); o=bpy.data.objects.new(name,me); o.scale=(r,r*.62,1); o.location=(0,0,.006); col.objects.link(o); return o
