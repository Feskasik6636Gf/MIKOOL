"""Shot runtime: keyed poses, screen-space camera, contact shadows, 2D tracks for the post stage."""
import bpy, math, json
from mathutils import Vector as V, Matrix, Euler
import toon, props
from actor import Actor
from arena import blob
R=math.radians
# ---------- curves
def _pchip(xs,ys,x):
    n=len(xs)
    if n==1 or x<=xs[0]: return ys[0]
    if x>=xs[-1]: return ys[-1]
    h=[xs[i+1]-xs[i] for i in range(n-1)]; d=[(ys[i+1]-ys[i])/h[i] for i in range(n-1)]; m=[0.0]*n
    m[0]=d[0]*.0 if n>2 else d[0]*0; m[-1]=0.0
    for i in range(1,n-1): m[i]=0 if d[i-1]*d[i]<=0 else 3*(h[i-1]+h[i])/((2*h[i]+h[i-1])/d[i-1]+(h[i]+2*h[i-1])/d[i])
    i=max(k for k in range(n-1) if xs[k]<=x); t=(x-xs[i])/h[i]
    return ys[i]*(2*t**3-3*t*t+1)+h[i]*m[i]*(t**3-2*t*t+t)+ys[i+1]*(3*t*t-2*t**3)+h[i]*m[i+1]*(t**3-t*t)
def curve(K,f,lin=False):
    """K {frame: number | tuple}; smooth without overshoot"""
    xs=sorted(K); v=K[xs[0]]
    if isinstance(v,(int,float)):
        if lin:
            if f<=xs[0]: return K[xs[0]]
            if f>=xs[-1]: return K[xs[-1]]
            i=max(k for k in range(len(xs)-1) if xs[k]<=f); t=(f-xs[i])/(xs[i+1]-xs[i]); return K[xs[i]]*(1-t)+K[xs[i+1]]*t
        return _pchip(xs,[K[x] for x in xs],f)
    n=max(len(K[x]) for x in xs); g=lambda x,i: K[x][i] if i<len(K[x]) else 0.0
    return tuple(curve({x:g(x,i) for x in xs},f,lin) for i in range(n))
DRIFT=dict(hero=5,rival=4,kid=5,old=5,woman=4,man=4)   # degrees
STEP={'eye','mouth','sL','sR'}; HAND={'hL','hR'}
class Pose(dict):
    def __or__(s,o): d=Pose(s); d.update(o); return d
def P(*base,**k):
    d=Pose()
    for b in base: d.update(b)
    d.update(k); return d
def mirror(p):
    q=Pose()
    for k,v in p.items():
        kk={'L':'R','R':'L'}.get(k[-1]) if len(k)==2 else None
        if kk: k2=k[0]+kk
        else: k2=k
        if k[0] in'hek' and len(k)==2 and isinstance(v,tuple): v=(v[0],-v[1])+v[2:] if isinstance(v[0],str) else (-v[0],)+v[1:]
        elif k in('fL','fR'): v=(-v[0],)+tuple(v[1:4])+((-v[4],) if len(v)>4 else ())
        elif k in('oL','oR'): v=tuple((-a[0],a[1],a[2]) for a in v)
        elif k in('chest','pelvis','head'): v=(v[0],-v[1],-v[2])
        elif k=='hip': v=(-v[0],)+tuple(v[1:])
        q[k2]=v
    return q
def keyed(K,f,act=None):
    """K {frame: partial pose}: channels carry over from the previous key"""
    xs=sorted(K); out=Pose(); names=set().union(*[set(K[x]) for x in xs])
    for n in names:
        ks=[x for x in xs if n in K[x]]
        if n in STEP or isinstance(K[ks[0]][n],(str,type(None))) or n in('oL','oR'):
            v=K[ks[0]][n]
            for x in ks:
                if x<=f: v=K[x][n]
            if n in('oL','oR') and v:
                a=max([x for x in ks if x<=f] or [ks[0]]); b=min([x for x in ks if x>f] or [a])
                if b!=a and K[a][n] and K[b][n]: t=(f-a)/(b-a); t=t*t*(3-2*t); v=tuple(tuple(p*(1-t)+q*t for p,q in zip(u,w)) for u,w in zip(K[a][n],K[b][n]))
            out[n]=v
        elif n in HAND and any(isinstance(K[x][n][0],str) for x in ks):
            a=max([x for x in ks if x<=f] or [ks[0]]); b=min([x for x in ks if x>f] or [a]); out[n]=('mix',K[a][n],K[b][n],0 if a==b else (lambda t:t*t*(3-2*t))((f-a)/(b-a)))
        else: out[n]=curve({x:tuple(K[x][n]) if hasattr(K[x][n],'__len__') else K[x][n] for x in ks},f)
    return out
# ---------- pose library (character space: -Y forward, +X = character's left)
STAND=P(hL=(.235,-.03,.712),hR=(-.235,-.03,.712),eL=(.35,1,-.2),eR=(-.35,1,-.2),fL=(.095,-.02,0,0,12),fR=(-.095,.02,0,0,-12),hip=(0,0,0),chest=(0,0,0),pelvis=(0,0,0),head=(0,0,0),sL='fist',sR='fist')
GUARD=P(STAND,hL=(.03,-.30,1.40),hR=(-.12,-.56,1.34),eL=(1,.1,-.7),eR=(-.7,.2,-1),fL=(.13,-.22,0,0,8),fR=(-.13,.24,0,0,-35),hip=(0,0,-.05),chest=(8,0,0),head=(-4,0,0))
def run(ph,stride=.62,lift=.34,lean=14,arm=1.0,bob=.05,back=None):
    """phase 0..1; feet relative to the hips, in place"""
    def foot(p,sg):
        p%=1.0
        if p<.42: t=p/.42; return (sg*.07,-stride*.5+stride*t,0.0,-14+26*t if t>.6 else -10*(1-t),sg*4)
        t=(p-.42)/.58; y=stride*.5-stride*t-.10*math.sin(math.pi*t); return (sg*.07,y,lift*math.sin(math.pi*min(1,t*1.05))**.8*(1.15-.5*t),62*math.sin(math.pi*min(1,t*1.25)) if t<.8 else -10,sg*4)
    s=math.sin(2*math.pi*ph); c=math.cos(2*math.pi*ph)
    return P(STAND,fL=foot(ph,1),fR=foot(ph+.5,-1),hip=(0,-.02,-.07+bob*abs(math.sin(2*math.pi*(ph+.10)))),pelvis=(lean*.4,0,8*c),chest=(lean*.6,0,-18*c),head=(-lean*.7,0,8*c),hL=(.22,.02+.26*c*arm,1.00-.06*c),hR=(-.22,.02-.26*c*arm,1.00+.06*c),eL=(.5,1,-.2),eR=(-.5,1,-.2))
def walk(ph,stride=.50,lift=.10,arm=.5,lean=2):
    def foot(p,sg):
        p%=1.0
        if p<.58: t=p/.58; return (sg*.075,-stride*.5+stride*t,0.0 if t<.82 else .05*(t-.82)/.18,-16*(1-t*5) if t<.2 else (26*(t-.72)/.28 if t>.72 else 0),sg*8)
        t=(p-.58)/.42; return (sg*.075,stride*.5-stride*t,.05*(1-t)+lift*math.sin(math.pi*t),26*(1-t)-16*t,sg*8)
    c=math.cos(2*math.pi*ph)
    return P(STAND,fL=foot(ph,1),fR=foot(ph+.5,-1),hip=(0,0,-.035+.022*abs(math.sin(2*math.pi*ph+.4))),pelvis=(lean,0,5*c),chest=(lean,0,-8*c),head=(-lean,0,3*c),hL=(.25,-.03+.26*c*arm,.79+.03*abs(c)),hR=(-.25,-.03-.26*c*arm,.79+.03*abs(c)),eL=(.6,1,-.2),eR=(-.6,1,-.2))
SIT=P(STAND,hip=(0,.10,-.33),fL=(.11,-.30,0,0,8),fR=(-.11,-.30,0,0,-8),hL=(.17,-.24,.62),hR=(-.17,-.24,.62),kL=(.2,-1,.3),kR=(-.2,-1,.3))
# ---------- shot
class Shot:
    def __init__(s,n,a,b,W=1920,Hh=1080): s.n,s.a,s.b=n,a,b; s.act=[]; s.ups=[]; s.cams=None; s.tr={}; s.meta={}; s.pts={}; s.f=a; s.W,s.Hh=W,Hh; s.key=False; s.col=bpy.context.scene.collection
    def cam_obj(s):
        c=bpy.data.cameras.new('CAM'); o=bpy.data.objects.new('CAM',c); s.col.objects.link(o); c.sensor_width=36; c.clip_start=.05; c.clip_end=800; bpy.context.scene.camera=o; s.cam_o=o
    def actor(s,kind,keys=None,fn=None,name=None,shadow=True,rim='shot',ground=0.0,k=None):
        """keys {frame: pose} or fn(f)->pose"""
        k=k or getattr(s,'ks',None); a=Actor(kind,name,rim=getattr(s,'rim',None) if rim=='shot' else rim); a.keys=keys; a.fn=fn; k=k and k*a.k; k and (setattr(a,'k',k),setattr(a.arm,'scale',(k,)*3)); a.ground=ground; a.blob=blob(a.name+'_sh',s.col,.42*a.k) if shadow else None; s.act.append(a); getattr(s,'noglossy',False) and [setattr(o,'visible_glossy',False) for o in a.col.objects]; return a
    def on(s,fn): s.ups.append(fn); return fn
    def camera(s,K,lin=False):
        """K {frame: dict(P=(x,y,z) or fn(f), az, el, H, at=(x,y), fov=vertical deg, roll)}; values carry over"""
        full={}; cur=dict(P=(0,0,1),az=0,el=5,H=3,at=(.5,.5),fov=32,roll=0)
        for f in sorted(K): cur={**cur,**K[f]}; full[f]=cur
        s.cams=(full,lin)
    def cam_at(s,f):
        K,lin=s.cams; c={k:curve({x:(K[x][k]) for x in K},f,lin) for k in('az','el','at','fov','roll')}; c['H']=math.exp(curve({x:math.log(K[x]['H']) for x in K},f,lin))*getattr(s,'camK',1)
        def pt(v): v=v(f) if callable(v) else v; return tuple(v)
        xs=sorted(K); c['P']=curve({x:pt(K[x]['P']) for x in xs},f,lin) if not all(callable(K[x]['P']) and K[x]['P'] is K[xs[0]]['P'] for x in xs) else pt(K[xs[0]]['P'])
        ft=getattr(s,'fit',None)
        if ft: k,dx,dy=curve(ft,f); c['H']*=math.exp(k); c['at']=(c['at'][0]+dx,c['at'][1]+dy)
        sh=s.meta.get('shake'); 
        if sh: # list of (frame, amplitude in frame heights, decay frames)
            for f0,am,dc in sh:
                if f>=f0: e=am*math.exp(-(f-f0)/dc); c['at']=(c['at'][0]+e*math.sin(f*2.9+f0),c['at'][1]+e*math.cos(f*3.7)); c['roll']+=e*40*math.sin(f*2.3)
        return c
    def view(s,c):
        az,el=R(c['az']),R(c['el']); d=V((math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),-math.sin(el))); r=V((math.cos(az),-math.sin(az),0)); u=r.cross(d); a=R(c['roll']); r2=r*math.cos(a)+u*math.sin(a); u2=u*math.cos(a)-r*math.sin(a)
        H=c['H']; D=H/2/math.tan(R(c['fov'])/2); eye=V(c['P'])-d*D-r2*((c['at'][0]-.5)*H*16/9)+u2*((c['at'][1]-.5)*H); return eye,d,r2,u2
    def measured(s,K,f,v):
        """camera solved from the reference {frame: eye az el ro lt}; between and outside the solved frames it is interpolated"""
        X=sorted(K); g=lambda k,i=None:curve({x:(K[x][k] if i is None else K[x][k][i]) for x in X},max(X[0],min(X[-1],f)),True); az,el,a=g('az'),g('el'),g('ro'); d=V((math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),-math.sin(el))); r=V((math.cos(az),-math.sin(az),0)); u=r.cross(d); return (V([g('eye',i) for i in range(3)]),d,r*math.cos(a)+u*math.sin(a),u*math.cos(a)-r*math.sin(a)),2*math.degrees(math.atan(math.exp(g('lt'))))
    def placed(s,nm,q,f):
        """prop stands where the reference shows it: {frame: x y z quaternion}, straight-line motion between the solved frames"""
        ob=next((o for o in bpy.data.objects if o.name.split('.')[0]==nm and o.type=='EMPTY'),None)
        if ob is None: return
        K={int(k):v for k,v in q['keys'].items()}; X=sorted(K); g=max(X[0],min(X[-1],f)); a=max(x for x in X if x<=g); b=min(x for x in X if x>=g); t=0 if a==b else (g-a)/(b-a); from mathutils import Quaternion
        A_,B_=K[a],K[b]; e=s._v[0]; pa,pb=V(A_[:3])-e,V(B_[:3])-e; la,lb=pa.length,pb.length; p=e+(pa.normalized().lerp(pb.normalized(),t)).normalized()*(la**(1-t)*lb**t) if q.get('fly') else V(A_[:3]).lerp(V(B_[:3]),t); s.put(ob,mat=Matrix.Translation(p)@Quaternion(A_[3:]).slerp(Quaternion(B_[3:]),t).to_matrix().to_4x4()); s.put(ob,scale=q['scale'])
    def look(s,f):
        """camera of frame f, for placing things while the shot is built"""
        s._c=s.cam_at(f); s._v=s.view(s._c)
        if getattr(s,'kcam',None): s._v,s._c['fov']=s.measured(s.kcam,f,s._v)
    def proj(s,p):
        """world -> (x,y) in frame fractions, depth, frame height at that depth"""
        e,d,r,u=s._v; q=V(p)-e; z=q.dot(d); H=2*max(z,.01)*math.tan(R(s._c['fov'])/2); return (.5+q.dot(r)/(H*16/9),.5-q.dot(u)/H,z,H)
    def world(s,x,y,H):
        """point seen at frame position (x,y) at the depth where the frame is H metres high"""
        e,d,r,u=s._v; D=H/2/math.tan(R(s._c['fov'])/2); return e+d*D+r*((x-.5)*H*16/9)-u*((y-.5)*H)
    def track(s,name,p): s.pts.setdefault(name,{})[s.f]=[round(x,4) for x in s.proj(p)]
    def update(s,f,key=False):
        s.f=f; s.key=key; k=f if key else None
        for a in s.act:
            p=a.fn(f) if a.fn else keyed(a.keys,f); a.p=p; vis=p.get('vis',True)
            fc=getattr(a,'facecam',.45)
            if fc and s.cams: el=curve({x:v['el'] for x,v in s.cams[0].items()},f); hd=p.get('head',(0,0,0)); p['head']=(hd[0]-max(-9,min(14,fc*el)),hd[1],hd[2])   # faces turn a little towards the camera
            if a.kind in DRIFT:   # small free wandering of the face details; measured values below win
                sd=sum(map(ord,a.name)); am=DRIFT[a.kind]
                for i,b in enumerate(('eyL','eyR','mth','erL','erR','brL','brR')):
                    w=lambda j,T:math.sin(2*math.pi*(f/T)+sd*.7+i*2.1+j*1.3); e=1 if b[:2]!='ey' else .55; a.kind!='rival' and p.setdefault(b,(am*e*(.6*w(0,31)+.4*w(1,17)),am*.6*e*(.6*w(2,27)+.4*w(3,14)),am*.5*w(4,37)))
            mc=getattr(s,'moc',None) and s.moc.get(a.name,{}).get(str(f))
            if mc: p.update({k_:tuple(v_) if isinstance(v_,list) else v_ for k_,v_ in mc.items()})   # captured motion replaces the keyed pose
            if getattr(a,'post',None): a.post(p,f)
            if vis!=getattr(a,'_vis',True) or key: a.show(vis,k); a._vis=vis
            if vis is not False: a.apply(p,k)
            if a.blob:
                a.blob.hide_render=vis is False; W=a.arm.matrix_basis if 0 else a.world(p); h=W@V((p.get('hip',(0,0,0))[0],p.get('hip',(0,0,0))[1],0.0)); lo=min((W@V(p.get(q,(0,0,0))[:3])).z for q in('fL','fR'))-a.ground; g=max(.15,1-lo*.28); a.blob.location=(h.x,h.y,a.ground+.007); a.blob.scale=(.46*a.k*g,.30*a.k*g,1)
                if key: a.blob.keyframe_insert('location',frame=f); a.blob.keyframe_insert('scale',frame=f)
        s._c=c=s.cam_at(f); s._v=(e,d,r,u)=s.view(c); kc=getattr(s,'kcam',None) if getattr(s,'kfrom',0)<=f<=getattr(s,'kend',9999) else None
        if kc: (s._v,c['fov'])=s.measured(kc,f,s._v); e,d,r,u=s._v
        m=Matrix.Identity(4)
        for i in range(3): m[i][0],m[i][1],m[i][2]=r[i],u[i],-d[i]
        toon.set_cam(d,r,u,k); [a.billboard(e,d,r,u,k) for a in s.act if getattr(a,'_vis',True) is not False and hasattr(a,'W')]; o=s.cam_o; o.rotation_mode='QUATERNION'; o.location=e; o.rotation_quaternion=m.to_quaternion(); o.data.lens=18/(math.tan(R(c['fov'])/2)*16/9)
        if key: o.keyframe_insert('location',frame=f); o.keyframe_insert('rotation_quaternion',frame=f); o.data.keyframe_insert('lens',frame=f)
        s.pts.setdefault('cam',{})[f]=[round(c['H']/2/math.tan(R(c['fov'])/2),4),round(c['H'],4)]
        for u_ in s.ups: u_(f)
        for u_ in getattr(s,'late',[]): u_(f)   # drawings that turn to the camera, after everything has moved
        for nm,q in(getattr(s,'place',None) or {}).items(): s.placed(nm,q,f)
        if getattr(s,'ring',None) and 'arena_floor' in bpy.data.materials:
            K={int(k):v for k,v in s.ring.items()}; v=curve({k:tuple(v) for k,v in K.items()},max(min(K),min(max(K),f)),True); nd=bpy.data.materials['arena_floor'].node_tree.nodes; q=nd['RINGC'].inputs; w=nd['RINGS'].inputs; q[0].default_value,q[1].default_value,w[0].default_value,w[1].default_value=v[0],v[1],1/v[2],1/v[3]
            if s.key: [i.keyframe_insert('default_value',frame=f) for i in(q[0],q[1],w[0],w[1])]
        if getattr(s,'turn',None) and 'bowlturn' in bpy.data.objects: s.put(bpy.data.objects['bowlturn'],rot=(0,0,-curve(s.turn,max(min(s.turn),min(max(s.turn),f)),True)))
    def aim(s,a,p,turn,roll=0,pitch=0):
        """point a real 3D head: degrees seen on the picture (turn right, lean right side up, look up)"""
        e,d,r,u=s.measured(s.kcam,s.f,getattr(s,'_v',None))[0]; B=Matrix((r,d,u)).transposed(); p['HR']=a.world(p).to_3x3().normalized().inverted()@B@Matrix.Rotation(R(-roll),3,'Y')@Matrix.Rotation(R(turn),3,'Z')@Matrix.Rotation(R(-pitch),3,'X')
    def put(s,ob,loc=None,rot=None,scale=None,mat=None,vis=None):
        """place an object for the current frame (rot in degrees)"""
        if mat is not None: l,q,sc=mat.decompose(); ob.rotation_mode='QUATERNION'; ob.location=l; ob.rotation_quaternion=q; s.key and (ob.keyframe_insert('location',frame=s.f),ob.keyframe_insert('rotation_quaternion',frame=s.f))
        if loc is not None: ob.location=loc; s.key and ob.keyframe_insert('location',frame=s.f)
        if rot is not None: ob.rotation_euler=[R(x) for x in rot]; s.key and ob.keyframe_insert('rotation_euler',frame=s.f)
        if scale is not None: ob.scale=(scale,)*3 if isinstance(scale,(int,float)) else scale; s.key and ob.keyframe_insert('scale',frame=s.f)
        if vis is not None:
            for o in [ob]+list(ob.children_recursive): o.hide_render=o.hide_viewport=not vis; s.key and (o.keyframe_insert('hide_render',frame=s.f),o.keyframe_insert('hide_viewport',frame=s.f))
def _hand(a,sd,v,p,W):
    if isinstance(v[0],str):
        if v[0]=='mix': A,B=_hand(a,sd,v[1],p,W),_hand(a,sd,v[2],p,W); return A.lerp(B,v[3])
        if v[0]=='w': return W.inverted()@V(v[1:4])
        if v[0]=='c': return a.CM@V(v[1:4])
        if v[0]=='h': return a.HM@V(v[1:4])
    return V(v)
FACE_REST=dict(erL=(78,0,0),erR=(-78,0,0))
def _apply(a,p,f=None):
    W=a.world(p); q=Pose(p)
    if any(isinstance(p.get(h,(0,))[0],str) for h in('hL','hR')):
        a.solve({k:v for k,v in p.items() if k not in('hL','hR')})
        for h in('hL','hR'):
            if h in p: q[h]=tuple(_hand(a,h[1],p[h],p,W))
    a.pose(q,f); a.W=W; a.Ms=a.solve(q); a.q=q
def _palm(a,sd,off=(0,.055,0)):
    """world matrix at the palm: y along the hand"""
    return a.W@a.Ms['ha'+sd]@Matrix.Translation(off)
def _pt(a,bone,off=(0,0,0)): return (a.W@a.Ms[bone]@Matrix.Translation(off)).translation
Actor.apply=_apply; Actor.palm=_palm; Actor.pt=_pt
