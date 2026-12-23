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
SEAT=.27
RAKE=2.6   # how far the stands lean outwards (measured: light columns and aisles lean when seen from the side)
def lean(nt):
    """angle round the bowl (rad), its shift with height for the lean of the stands, height; in the coordinates of the bowl"""
    L=nt.links.new; M=lambda op,a,b=0:(lambda n:([L(x,n.inputs[i]) if hasattr(x,'links') else setattr(n.inputs[i],'default_value',x) for i,x in enumerate((a,b))],n.outputs[0])[1])(_n(nt,'ShaderNodeMath',operation=op))
    g=_n(nt,'ShaderNodeNewGeometry'); s=_n(nt,'ShaderNodeSeparateXYZ'); L(g.outputs['Position'],s.inputs[0]); i=_n(nt,'ShaderNodeSeparateXYZ'); L(g.outputs['Incoming'],i.inputs[0]); x,y,z=s.outputs; u,v=M('MULTIPLY',i.outputs[0],-1),M('MULTIPLY',i.outputs[1],-1)
    cr=M('SUBTRACT',M('MULTIPLY',u,y),M('MULTIPLY',v,x)); dt=M('MAXIMUM',M('ADD',M('MULTIPLY',u,x),M('MULTIPLY',v,y)),.05); r=M('SQRT',M('ADD',M('MULTIPLY',x,x),M('MULTIPLY',y,y))); t=M('MAXIMUM',M('MINIMUM',M('DIVIDE',cr,dt),1.2),-1.2)
    sh=M('DIVIDE',M('MULTIPLY',M('MULTIPLY',t,RAKE),M('SUBTRACT',z,1.1)),r); tc=_n(nt,'ShaderNodeTexCoord'); o=_n(nt,'ShaderNodeSeparateXYZ'); L(tc.outputs['Object'],o.inputs[0]); return M('ARCTAN2',o.outputs[1],o.outputs[0]),sh,z,M,g
def shafts(m,src,amt,col):
    """soft light columns on the stands above every name plate (22.5 deg apart), the same for crowd and balconies"""
    nt=m.node_tree; L=nt.links.new; at,sh,z,M,g=lean(nt); d=M('SUBTRACT',M('FLOORED_MODULO',M('ADD',M('MULTIPLY',M('SUBTRACT',at,sh),57.29578),3.75+11.25),22.5),11.25)
    p=M('EXPONENT',M('MULTIPLY',M('POWER',M('ABSOLUTE',M('DIVIDE',d,1.75)),2.2),-1)); fl=_n(nt,'ShaderNodeTexNoise',noise_dimensions='3D'); fl.inputs['Scale'].default_value=.22; L(g.outputs['Position'],fl.inputs[0]); fr=_n(nt,'ShaderNodeMapRange'); fr.inputs[1].default_value=.3; fr.inputs[2].default_value=.65; fr.inputs[3].default_value=.45; L(fl.outputs[0],fr.inputs[0])
    hi=_n(nt,'ShaderNodeMapRange'); L(z,hi.inputs[0]); hi.inputs[1].default_value=1; hi.inputs[2].default_value=20; hi.inputs[3].default_value=1; hi.inputs[4].default_value=.55; q=M('MULTIPLY',M('MULTIPLY',M('MULTIPLY',p,fr.outputs[0]),hi.outputs[0]),amt)
    mx=_n(nt,'ShaderNodeMix',data_type='RGBA',blend_type='SCREEN'); L(q,mx.inputs['Factor']); L(src,mx.inputs[6]); mx.inputs[7].default_value=lin(col); return mx.outputs[2],g
def tex_mat(name,tex,amt=.9,col='#6F96F4',gain=1.,vary=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); L=nt.links.new; o=_n(nt,'ShaderNodeOutputMaterial'); e=_n(nt,'ShaderNodeEmission'); L(e.outputs[0],o.inputs[0]); im=_n(nt,'ShaderNodeTexImage'); im.image=bpy.data.images.load(TEX+tex,check_existing=True); src=im.outputs[0]
    if vary:
        _,sh,_z,M,_g=lean(nt); uv=_n(nt,'ShaderNodeSeparateXYZ'); L(_n(nt,'ShaderNodeTexCoord').outputs['UV'],uv.inputs[0]); nu=_n(nt,'ShaderNodeAttribute'); nu.attribute_type='OBJECT'; nu.attribute_name='nu'; cb=_n(nt,'ShaderNodeCombineXYZ'); L(M('ADD',uv.outputs[0],M('MULTIPLY',M('MULTIPLY',nu.outputs['Fac'],sh),1/6.28318)),cb.inputs[0]); L(uv.outputs[1],cb.inputs[1]); L(cb.outputs[0],im.inputs[0])   # groups of seats are lighter or darker
        g=_n(nt,'ShaderNodeNewGeometry'); n=_n(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=.42; L(g.outputs['Position'],n.inputs[0]); r=_n(nt,'ShaderNodeMapRange'); r.inputs[1].default_value=.35; r.inputs[2].default_value=.65; r.inputs[3].default_value=1-vary; r.inputs[4].default_value=1+vary*.6; L(n.outputs[0],r.inputs[0]); v=_n(nt,'ShaderNodeVectorMath',operation='SCALE'); L(src,v.inputs[0]); L(r.outputs[0],v.inputs[3]); src=v.outputs[0]
    c,_=shafts(m,src,amt,col); L(c,e.inputs[0]); e.inputs[1].default_value=gain; return m
def crowd_mat(gain=1.0): return tex_mat('crowd','crowd.png',.86,'#5F86F2',gain,.32)
import json as _j
try: SET=_j.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','arena_set.json')))
except OSError: SET=dict(Rb=25.48,hb=1.38,R=[29.82,34.13,38.49,42.9,47.36],z=[5.81,11.44,16.97,22.37,27.66])
def bowl(c,a0=0,a1=360,tiers=4,k=1.0,pre=''):
    """boards, stands and balconies; sizes solved from the reference (blend/arena_set.json), k scales the whole bowl"""
    cm=bpy.data.materials.get('crowd') or crowd_mat(); bm=bpy.data.materials.get('boards') or tex_mat('boards','boards.png',.18); fm=bpy.data.materials.get('fascia') or tex_mat('fascia','fascia.png',.55,'#A9A2F0'); u=(a1-a0)/360; Rb,hb=SET['Rb'],1.12; o=[grid(pre+'boards',[(Rb*k,0),(Rb*k,hb*k)],bm,c,u=-4*u,a0=a0,a1=a1,n=int(160*u)+2)]; r0,z0=Rb+.15,hb-.02
    for i in range(tiers):
        r1,zl=SET['R'][i],SET['z'][i]; g=1+.05*i; zt,zb=zl+.235*g+1.05*g,zl-.235*g-.62*g; L=math.hypot(r1+.35-r0,zb-z0); n=round(2*math.pi*(r0+r1)/2/SEAT/128); o.append(grid(f'{pre}tier{i}',[(r0*k,z0*k),((r1+.35)*k,(zb+.25)*k)],cm,c,u=-n*u,v=[.21*i,.21*i+L/(SEAT*.5625)/64],a0=a0,a1=a1,n=int(160*u)+2)); o[-1]['nu']=float(n)
        o.append(grid(f'{pre}fascia{i}',[(r1*k,zb*k),(r1*k,zt*k)],fm,c,u=-round(2*math.pi*r1/38)*u,a0=a0,a1=a1,n=int(160*u)+2)); o.append(grid(f'{pre}apron{i}',[((r1+.6)*k,zb*k),(r1*k,zb*k)],toon.emit('apron','#1A1A44'),c,a0=a0,a1=a1,n=int(160*u)+2)); r0,z0=r1+.05,zt-.02
    return o,(r0,z0)
FC=_j.load(open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'floor_cols.json')))
SHOT=0
def glossy_floor(name='arena_floor'):
    """metal-grain floor with ring markings; coloured light columns only show at grazing angles"""
    RZ=SET.get("Rz",11.); m=toon.ground(name,TEX+'metal.png',7.5,(.10,.62),.10,(0,1,1),'#C9D4FF',mul='#C4D4EE'); nt=m.node_tree; L=nt.links.new; fg=[n for n in nt.nodes if n.type=='GROUP'][0]; src=fg.inputs[0].links[0].from_socket
    g=_n(nt,'ShaderNodeNewGeometry'); rc=_n(nt,'ShaderNodeCombineXYZ'); rc.name='RINGC'; rs=_n(nt,'ShaderNodeCombineXYZ'); rs.name='RINGS'; rs.inputs[0].default_value=rs.inputs[1].default_value=1; rv=_n(nt,'ShaderNodeVectorMath',operation='SUBTRACT'); L(g.outputs['Position'],rv.inputs[0]); L(rc.outputs[0],rv.inputs[1]); rw=_n(nt,'ShaderNodeVectorMath',operation='MULTIPLY'); L(rv.outputs[0],rw.inputs[0]); L(rs.outputs[0],rw.inputs[1]); s=_n(nt,'ShaderNodeSeparateXYZ'); L(rw.outputs[0],s.inputs[0]); at=_n(nt,'ShaderNodeMath',operation='ARCTAN2'); L(s.outputs[1],at.inputs[0]); L(s.outputs[0],at.inputs[1]); cb=_n(nt,'ShaderNodeCombineXYZ'); L(s.outputs[0],cb.inputs[0]); L(s.outputs[1],cb.inputs[1]); ln=_n(nt,'ShaderNodeVectorMath',operation='LENGTH'); L(cb.outputs[0],ln.inputs[0]); rad=ln.outputs['Value']   # RINGC, RINGS: where the ring lies and how big it is (1/scale)
    M=lambda op,a,b=0:(lambda n:([L(x,n.inputs[i]) if hasattr(x,'links') else setattr(n.inputs[i],'default_value',x) for i,x in enumerate((a,b))],n.outputs[0])[1])(_n(nt,'ShaderNodeMath',operation=op))
    def mix(f,a,b,t='MIX'):
        n=_n(nt,'ShaderNodeMix',data_type='RGBA',blend_type=t)
        for i,x in((0,f),(6,a),(7,b)): L(x,n.inputs[i]) if hasattr(x,'links') else setattr(n.inputs[i],'default_value',x)
        return n.outputs[2]
    band=lambda r,w:M('LESS_THAN',M('ABSOLUTE',M('SUBTRACT',rad,r)),w/2)
    def rng(x,a,b,c,d_):
        n=_n(nt,'ShaderNodeMapRange',interpolation_type='SMOOTHSTEP'); L(x,n.inputs[0]); [setattr(n.inputs[k+1],'default_value',v) for k,v in enumerate((a,b,c,d_))]; return n.outputs[0]
    def noise(vec,sc,det=0,dim='3D'):
        n=_n(nt,'ShaderNodeTexNoise',noise_dimensions=dim); n.inputs['Scale'].default_value=sc; n.inputs['Detail'].default_value=det; L(vec,n.inputs['W' if dim=='1D' else 0]); return n.outputs[0]
    # brushed metal: long thin streaks across the view, two sizes
    sv=lambda a,b:(lambda n:(L(g.outputs['Position'],n.inputs[0]),setattr(n.inputs[1],'default_value',(a,b,1)),n.outputs[0])[2])(_n(nt,'ShaderNodeVectorMath',operation='MULTIPLY')); st1,st2,st3=noise(sv(.62,5.5),2.),noise(sv(1.5,17),1.),noise(sv(.30,.55),1.); stk=M('ADD',M('ADD',M('MULTIPLY',rng(st1,.32,.68,-1,1),.5),M('MULTIPLY',rng(st2,.30,.70,-1,1),.28)),M('MULTIPLY',rng(st3,.35,.65,-1,1),.32))
    # tone: dark and dusty when seen flat, clear blue from above (measured on 115 frames); light columns follow the viewing direction
    sI=_n(nt,'ShaderNodeSeparateXYZ'); L(g.outputs['Incoming'],sI.inputs[0]); cr=_n(nt,'ShaderNodeValToRGB'); L(sI.outputs[2],cr.inputs[0]); E=cr.color_ramp.elements; T_=((0,(52,53,92)),(.03,(56,58,100)),(.055,(60,62,105)),(.09,(66,72,118)),(.13,(71,83,128)),(.19,(77,96,147)),(.28,(88,110,175)),(.40,(91,121,188)),(.58,(93,129,199)),(.84,(85,121,192)))
    for i,(x,c) in enumerate(T_): e=E[i] if i<len(E) and i<1 else E.new(x) if i<len(T_)-1 else E[len(E)-1]; e.position=x; e.color=lin('#%02X%02X%02X'%c)
    base=cr.outputs[0]
    aI=_n(nt,'ShaderNodeMath',operation='ARCTAN2'); nx=M('MULTIPLY',sI.outputs[0],-1); ny=M('MULTIPLY',sI.outputs[1],-1); L(nx,aI.inputs[0]); L(ny,aI.inputs[1]); cut=_n(nt,'ShaderNodeValue'); cut.name='CUT'; cut.outputs[0].default_value=10; x=M('FLOORED_MODULO',M('SUBTRACT',M('MULTIPLY',aI.outputs[0],57.29578),cut.outputs[0]),FC['period'])
    gs=lambda c,w:M('EXPONENT',M('MULTIPLY',M('POWER',M('ABSOLUTE',M('DIVIDE',M('SUBTRACT',x,c),w)),2),-1)); flat=rng(sI.outputs[2],.16,.55,1,0); brk=rng(stk,-.9,.7,.7,1.15); wm=M('MULTIPLY',M('MULTIPLY',M('ADD',gs(FC['warm'][0],2.3),gs(FC['warm'][1],2.3)),flat),brk); bl=M('MULTIPLY',M('MULTIPLY',M('MULTIPLY',rng(x,1.5,9,1,.50),rng(x,10.5,12.5,1,0)),flat),brk)
    base=mix(M('MULTIPLY',wm,.72),base,lin('#8C5A66')); base=mix(M('MULTIPLY',bl,.58),base,lin('#4A80D8'))
    src=base
    if SHOT==1: src=base=mix(M('MULTIPLY',rng(rad,RZ+.55,RZ+.75,0,1),.92),base,mix(1.0,base,(.52,.44,.47,1),'MULTIPLY'))   # outside the ring the floor is unlit and dusty
    ds=M('LESS_THAN',M('FRACT',M('ADD',M('MULTIPLY',at.outputs[0],224/6.2832),M('MULTIPLY',rad,.85))),.50); src=mix(M('MULTIPLY',band(RZ+.17,.86),ds),src,lin('#F0A088')); src=mix(M('MULTIPLY',band(RZ+.17,.86),M('SUBTRACT',1,ds)),src,lin('#3A3A6C'))
    for r,w,c,q in((RZ-.45,.24,'#74D2F0',.95),(7.72,.10,'#8FB0EC',.75),(7.98,.05,'#8FB0EC',.6),*(((1.64,.055,'#8FB0EC',.75),) if SHOT in(5,6) else ()),(21.2,.13,'#7C8ACC',.6)): src=mix(M('MULTIPLY',band(r,w),q),src,lin(c))
    gn=_n(nt,'ShaderNodeValue'); gn.name='GAIN'; gn.outputs[0].default_value=1; sb=_n(nt,'ShaderNodeVectorMath',operation='SCALE'); L(src,sb.inputs[0]); L(M('MULTIPLY',gn.outputs[0],M('ADD',1.0,M('MULTIPLY',stk,rng(sI.outputs[2],.02,.25,.07,.17)))),sb.inputs[3])
    em=[n for n in nt.nodes if n.type=='EMISSION'][0]; em.inputs[1].default_value=1; L(sb.outputs[0],em.inputs[0]); out=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0]; L(em.outputs[0],out.inputs[0]); return m
def text(body,size,mat,col,loc=(0,0,0),rot=(0,0,0),font='/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',ext=0,sp=1.0):
    c=bpy.data.curves.new('txt','FONT'); c.body=body; c.size=size; c.font=bpy.data.fonts.load(font,check_existing=True); c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=ext; c.space_character=sp; c.materials.append(mat); o=bpy.data.objects.new('txt_'+body[:8],c); o.location=loc; o.rotation_euler=rot; col.objects.link(o); return o
def build(col=None,roof=True,ring=(24,37)):
    c=bpy.data.collections.new('ARENA'); (col or bpy.context.scene.collection).children.link(c)
    fl=glossy_floor(); fl.node_tree.nodes['CUT'].outputs[0].default_value=FC['cut'].get(str(SHOT),10); me=bpy.data.meshes.new('floor'); S=28; me.from_pydata([(-S,-S,0),(S,-S,0),(S,S,0),(-S,S,0)],[],[(0,1,2,3)]); l=me.uv_layers.new(); 
    for q,u in zip(l.data,((0,0),(1,0),(1,1),(0,1))): q.uv=u
    me.materials.append(fl); f=bpy.data.objects.new('arena_floor',me); c.objects.link(f)
    Rb=SET['Rb']; _,(rt,zt)=bowl(c)
    import random; rd=random.Random(11); wm=toon.emit('phoneflash','#D9DEF4'); vs=[]; fs=[]   # small white screens scattered over the crowd
    for i in range(4):
        r0,r1=SET['R'][i],SET['R'][i+1]; z0,z1=SET['z'][i],SET['z'][i+1]
        for k in range(46):
            t=rd.random(); a=rd.random()*2*math.pi; q=rd.uniform(.16,.34); rr=r0+(r1-r0)*t-.45; z=z0+.6+(z1-z0-2.2)*t; n=len(vs); X=(math.cos(a)*rr,math.sin(a)*rr); T_=(-math.sin(a),math.cos(a)); vs+=[(X[0]+T_[0]*q*x,X[1]+T_[1]*q*x,z+q*.8*y) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))]; fs.append((n,n+1,n+2,n+3))
    me=bpy.data.meshes.new('phones'); me.from_pydata(vs,[],fs); me.materials.append(wm); c.objects.link(bpy.data.objects.new('phones',me))
    if roof:
        rm=toon.emit('roofpanel','#272C5C'); rb=toon.emit('roofrib','#464F92'); r1,z1=rt,zt+.05; ring=(SET.get('Rl',29.2),SET.get('zl',27.1)); r2,z2=ring
        grid('roof',[(r1,z1),(r2,z2)],rm,c,n=64); 
        for k in range(40):
            t0=k*9; w=1.35; grid(f'rib{k}',[(r1-.3,z1),(r2+.2,z2-.2)],rb,c,n=1,a0=t0,a1=t0+w)
        grid('ring',[(r2,z2-.45),(r2,z2+.75)],toon.emit('ringdark','#7C88C6'),c); lm=toon.emit('ringlamp',k=1.35,tex=TEX+'lamps.png')
        for k in range(72): t=math.radians(k*5+1.2); grid(f'lamp{k}',[(r2-.12,z2-.36),(r2-.12,z2+.62)],lm,c,n=2,a0=k*5+.5,a1=k*5+4.4)
        import random; rd=random.Random(3); sm=toon.emit('star','#C8D0F4',fogged=False); vs=[];fs=[]
        for _ in range(260):
            a=rd.random()*6.28; r=70*math.sqrt(rd.random()); q=rd.choice((.05,.07,.12)); x,y=r*math.cos(a),r*math.sin(a); n=len(vs); vs+=[(x-q,y,59),(x,y-q,59),(x+q,y,59),(x,y+q,59)]; fs.append((n,n+1,n+2,n+3))
        me=bpy.data.meshes.new('stars'); me.from_pydata(vs,[],fs); me.materials.append(sm); c.objects.link(bpy.data.objects.new('stars',me)); 
        me=bpy.data.meshes.new('sky'); me.from_pydata([(-420,-420,60),(420,-420,60),(420,420,60),(-420,420,60)],[],[(0,1,2,3)]); me.materials.append(toon.emit('nightsky','#0D0F38',fogged=False)); c.objects.link(bpy.data.objects.new('sky',me))
    tn=bpy.data.objects.new('bowlturn',None); c.objects.link(tn)   # everything with a pattern that goes round
    for o in list(c.objects):
        if o.name!='bowlturn' and not o.name.startswith(('arena_floor','sky','stars')) and o.parent is None: o.parent=tn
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
