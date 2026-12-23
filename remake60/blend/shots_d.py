import os
"""Shots 52-73: sunset street, runaway bread truck, one finger."""
import bpy, math, random
from mathutils import Vector as V, Matrix, Euler
import toon, props, sunset, city, actor
from toon import toon as T, emit
from anim import *
from shots_a import rot, HS
from shots_b import LIP
RIM='#C98E5E'; GX=1.0; KS=sunset.KS   # people against the street, from the measured cameras
def street(S,sky=None,dusk=False,**k):
    S.rim=RIM; S.ks=KS; S.camK=KS; S.A=sunset.build(sky='dusk' if sky or dusk else 'gold',**k); sky=None
    if sky:
        nt=bpy.data.materials['sky_s'].node_tree; e=[n for n in nt.nodes if n.type=='EMISSION'][0]; l=e.inputs[0].links; mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; src=l[0].from_socket; nt.links.new(src,mx.inputs[6]); mx.inputs[7].default_value=toon.lin(sky); nt.links.new(mx.outputs[2],e.inputs[0])
    return S.A
PINK='#E6B4F4'; VFOG=('#D8789C',34,230,.55)
def G(x,d=0,az=90,o=(GX,0)):
    """ground point: x metres to the right on screen, d metres away from the camera"""
    a=R(az); x*=KS; d*=KS; return (o[0]+x*math.cos(a)+d*math.sin(a),o[1]-x*math.sin(a)+d*math.cos(a),0.0)
def facing(S):
    """rotation that turns a drawing flat to the picture: x right, z up"""
    e,d,r,u=S._v; r=V((d.y,-d.x,0)).normalized(); u=r.cross(d); return Matrix(((r.x,d.x,u.x,0),(r.y,d.y,u.y,0),(r.z,d.z,u.z,0),(0,0,0,1)))
def hold(S,j,h,sd='L',off=(.0,-.055,-.135),yaw=-90,k=1.0,tilt=(0,0),flat=True):
    """jar hangs in the hand, label turned to the camera"""
    def up(f):
        if not hasattr(h,'W') or h.p.get('vis',True) is False: S.put(j,vis=False); return
        S.put(j,vis=True); p=h.palm(sd,(0,.05,0)).translation; y=yaw(f) if callable(yaw) else yaw; m=facing(S) if flat else Matrix.Rotation(R(y),4,'Z'); S.put(j,mat=Matrix.Translation(p)@m@Matrix.Translation(V(off)*KS)@Matrix.Rotation(R(tilt[0]),4,'X')@Matrix.Rotation(R(tilt[1]),4,'Y')); S.put(j,scale=k*KS)
    S.on(up); return up
JAR=dict(sL='grip',oL=((0,-.5,-1),(1,-.3,0)))
# direction of the kid's face in the original: yaw, pitch, tilt of the head drawing, height of the helmet
KF={1206:(-8.5,-16.0,17.5,0.27),1212:(-18.8,-9.1,15,0.15),1218:(-21.0,-4.9,12,0.2),1225:(-25.7,-14.2,7,0.32),1232:(-25.6,-8.4,5.7,0.26),1291:(-41.6,-5.6,8,0.12),1294:(-41.6,-5.6,8,0.12),1300:(-15.5,0.6,12,0),1310:(-4.6,-9.9,2.5,0.15),1320:(-49.0,-10.7,4,0.25),1321:(-49.0,-10.7,4,0.25),1322:(-50.3,-10.2,5,0.25),1324:(-50.3,-10.2,5,0.25),1330:(-49.3,0.5,5,0.23),1340:(-49.2,-4.3,5.5,0.25),1360:(-38.0,-3.2,6,0.25),1376:(-21.1,-11.4,3,0.25),1377:(-21.1,-11.4,3,0.25),1400:(-1.0,-7.8,3,0.27),1416:(-1.0,-7.8,3,0.27),1420:(-3.4,-7.6,4,0.27),1430:(-6.2,-12.0,4,0.27),1456:(-6.2,-12.0,4,0.27),1600:(-39.8,-7.7,8,0.2),1602:(-39.8,-7.7,8,0.2),1615:(-36.8,-14.6,-4,0.19),1620:(-32.3,-14.1,0,0.2)}
def ride(S,pose,name='kid',wheel=0.0,**k):
    """kid on the scooter; pose(f) -> dict with pos, yaw"""
    hz=k.pop('bar',.735); sc=props.scooter(S.col,name+'_sc',hz)
    def fn(f):
        q=P(STAND,eye='calm',mouth='line',fL=(.07,-.10,0,0,4),fR=(-.07,.14,0,0,-6),**k); q=P(q,pose(f)); x,y,z=(tuple(q['pos'])+(0,))[:3]; w=q['yaw'] if 'yaw' in q else 0; M=Matrix.Translation((x,y,z))@Matrix.Rotation(R(w),4,'Z')@Matrix.Scale(KS,4); S.sM=M; q['pos']=(x,y,z+.13*KS)
        if not q.pop('free',0):
            for g,h in((1,'hL'),(-1,'hR')): p=M@V((g*.132,-.196,hz+.020)); q[h]=('w',p.x,p.y,p.z)
            q.update(sL='grip',sR='grip',eL=(.45,.8,-1),eR=(-.45,.8,-1))
        return q
    a=S.actor('kid',fn=fn,name=name)
    def post(p,f):   # the scooter stays under the feet and the hands on the bar wherever the captured motion moved the rider
        l,r=V(p['fL'][:3]),V(p['fR'][:3]); m=(l+r)/2-V((0,.02,0)); m.z=max(0,min(l.z,r.z)) if m.z>0 else m.z; S.sM=Matrix.Translation(Matrix.Rotation(R(p['yaw']),3,'Z')@m*a.k)@S.sM
        back=f<1206 or 1232<f<1291 or 1377<f<1400 or f>1620
        if back: p['face']=(180,0); p['roll']=5; p['lift']=.36
        else: q=[curve({a:v[i] for a,v in KF.items()},f) for i in range(4)]; p['face']=q[:2]; p['roll'],p['lift']=q[2:]
        if not k.get('loose'):
            for g,h in((1,'hL'),(-1,'hR')): q=S.sM@V((g*.132,-.196,hz+.020)); p[h]=('w',q.x,q.y,q.z)
            p.update(sL='grip',sR='grip',eL=(.45,.8,-1),eR=(-.45,.8,-1))
    a.post=post
    def up(f):
        S.put(sc,mat=S.sM); S.put(sc,scale=KS); [S.put(bpy.data.objects[n],rot=(f*wheel,0,0)) for n in sc['w']]
    S.on(up); return a,sc
def bagged(S,o,off=(.20,-.30,.62),k=1.25,yaw=0,name='bag'):
    """groceries held against the chest with the left arm"""
    b=props.bag(S.col,name); S.on(lambda f:S.put(b,mat=o.W@o.CM@Matrix.Translation(off)@Matrix.Rotation(R(yaw),4,'Z')@Matrix.Scale(k,4)) or S.put(b,scale=k*o.k)); return b
def floor_at(S,f,x,y,z=0.0):
    """point of the ground seen at (x,y) of the picture in frame f"""
    k=(S._c,S._v) if hasattr(S,'_v') else None; S.look(f); e,d,r,u=S._v; t=math.tan(R(S._c['fov'])/2); q=d+r*((x-.5)*32/9*t)-u*((y-.5)*2*t); p=e+q*((z-e.z)/q.z)
    if k: S._c,S._v=k
    return p
def by_head(S,K,k=.68,hs=.98,hz=1.480,deck=.13):
    """rider or actor where the picture has the head: K {f:(x, y of the centre, radius in picture heights)}"""
    def pos(f):
        x,y,r_=(curve({a:v[i] for a,v in K.items()},f) for i in range(3)); o=(S._c,S._v) if hasattr(S,'_v') else None; S.look(f); e,d,r,u=S._v; t=math.tan(R(S._c['fov'])/2); D=.205*hs*k*KS/(r_*2*t); p=e+(d+r*((x-.5)*32/9*t)-u*((y-.5)*2*t))*D
        if o: S._c,S._v=o
        return (p.x,p.y,p.z-hz*k*KS-deck*KS)
    return pos
def cam_az(S,f):
    """where the camera of the frame looks, degrees"""
    o=(S._c,S._v) if hasattr(S,'_v') else None; S.look(f); d=S._v[1]
    if o: S._c,S._v=o
    return math.degrees(math.atan2(d.x,d.y))
def jar_at(S,j,K,o,near=.12,r=.075):
    """jar where the picture has it: K {f:(middle x, top of the lid y, width)}; stands a little nearer than the head of o"""
    H=max(v.co.z for q in [j]+list(j.children_recursive) if q.type=='MESH' for v in q.data.vertices); W=max(v.co.x for q in [j]+list(j.children_recursive) if q.type=='MESH' for v in q.data.vertices)*2
    def up(f):
        x,y,w=(curve({a:v[i] for a,v in K.items()},f) for i in range(3)); e,d,r_,u=S._v; t=math.tan(R(S._c['fov'])/2); D=(o.W@(o.HM@V((0,0,o.J['headz'])))-e).dot(d)-near*KS; p=e+(d+r_*((x-.5)*32/9*t)-u*((y-.5)*2*t))*D; k=w*32/9*t*D/W; m=facing(S); S.put(j,vis=True); S.put(j,mat=Matrix.Translation(p)@m@Matrix.Translation((0,0,-H*k))); S.put(j,scale=k)
    S.on(up)
def bag_seen(S,o,K,dz=.05,name='bag',bread=True):
    """groceries where the picture has them: K {f:(right edge, top of the rim, height, turn)}; dz: depth from the chest of o in body metres, minus is nearer"""
    b=props.bag(S.col,name,bread); w,d_,h_=.36,.22,.345
    def up(f):
        x,y,hh,yw=curve(K,f); e,d,r,u=S._v; z=S.proj(o.pt('chest',(0,.12,0)))[2]+dz*KS; H=2*z*math.tan(R(S._c['fov'])/2); k=hh*H/h_; a=R(yw); xc=x-(w*math.cos(a)+d_*math.sin(a))/2*k/(H*16/9); p=e+d*z+r*((xc-.5)*H*16/9)-u*((y+hh-.5)*H)
        S.put(b,mat=Matrix.Translation(p)@facing(S)@Matrix.Rotation(R(-yw),4,'Z')); S.put(b,scale=(k*1.2,k*1.1,k*.97))
    S.late=getattr(S,'late',[])+[up]; return b
BAGARM=dict(hL=('c',.10,-.52,.80),eL=(1,.2,-.6),sL='grip',oL=((-1,-.2,.2),(0,-1,0)))
def truck(S,pos,yaw=0,bob=.010,spin=60,make=None):
    t=(make or props.truck)(S.col); S.on(lambda f:(lambda p:(S.put(t,(p[0],p[1],bob*math.sin(f*1.1)+(p[2] if len(p)>2 else 0)),(.35*math.sin(f*.9),.5*math.sin(f*.7),yaw+(.4*math.sin(f*.5) if spin else 0))),props.spin(t,S.col,R(-spin*f),f if S.key else None)))(pos(f))); return t
def hide(S,name,f=lambda o:True): [setattr(o,'hide_render',True) for o in S.A['col'].objects if o.name.startswith(name) and f(o)]
def focus(S,p,k=1.0): S.on(lambda f:S.track('focus',p(f) if callable(p) else p)); S.meta['dof']=k
TX=-1.66; TY=11.6; TU=11.0   # lane of the truck, where it stops (measured)
# ---------- the truck without a driver
def sun(S,x,y,r):
    """half sun behind the houses, where frame 1160 has it"""
    e,d,rr,u=S._v; t=math.tan(R(S._c['fov'])/2); D=172; p=e+(d+rr*((x-.5)*32/9*t)-u*((y-.5)*2*t))*D; q=r*2*t*D; m=props.Mesh(); m.add([(q*math.cos(a),0,q*math.sin(a)) for a in [2*math.pi*k/40 for k in range(40)]],[list(range(40))],emit('sun_d','#FFFBE8',1.2,fogged=False)); S._sun=m.obj('sun',S.col,recalc=False); S._sun.location=p
def flats(S,name,col,D,K,pts=((0,0),(1,0),(1,1),(0,1))):
    """flat blocks standing behind (or before) everything: K {f:(x0,y0,x1,y1)} in picture fractions; keeps the picture place in every frame"""
    m=props.Mesh(); m.add([(x,0,z) for x,z in pts],[list(range(len(pts)))],emit('fl_'+col,col,fogged=False)); o=m.obj(name,S.col,recalc=False)
    def up(f):
        x0,y0,x1,y1=curve(K,f); e,d,r,u=S._v; t=math.tan(R(S._c['fov'])/2); p=e+(d+r*((x0-.5)*32/9*t)-u*((y1-.5)*2*t))*D; S.put(o,mat=Matrix(((r.x,d.x,u.x,p.x),(r.y,d.y,u.y,p.y),(r.z,d.z,u.z,p.z),(0,0,0,1)))); S.put(o,scale=((x1-x0)*32/9*t*D,1,(y1-y0)*2*t*D))
    S.late=getattr(S,'late',[])+[up]; return o
def s52(S):
    street(S,lit=None,sky=PINK,fog=VFOG,trees=(30.5,57,78)); Y=lambda f:curve({1123:33.0,1156:24.0},f,True); truck(S,lambda f:(TX,Y(f))); widen(S,5.5)
    S.camera({1123:dict(P=lambda f:(TX,Y(f),1.55),az=33,el=-1,H=7.6,at=(.465,.475),fov=40,roll=0),1136:dict(H=7.0,at=(.455,.46)),1149:dict(H=5.4,at=(.44,.42),az=35),1156:dict(H=4.35,at=(.415,.41),az=37,roll=-4)}); S.meta=dict(mb=(-8,3,1143,1156))
def widen(S,q):
    """the far side of the street stands q metres further away"""
    for o in S.A['col'].objects:
        if o.name.startswith(('sky','road','sun')) or o.type!='MESH' and o.type!='FONT' and o.type!='EMPTY': continue
        if o.parent: continue
        if abs(o.location.x)>.5:
            if o.location.x<-8.2: o.location.x-=q
        elif o.type=='MESH' and len(o.data.vertices):
            for v in o.data.vertices:
                if v.co.x<-8.2: v.co.x-=q
def s53(S):
    street(S,lit=None,sky=PINK,fog=VFOG,trees=(30.5,57,78)); Y=lambda f:curve({1157:30,1186:16.5},f,True); t=truck(S,lambda f:(TX,Y(f)),yaw=2); flats(S,'sunhalf','#FFFBE8',62,{1157:(.193,.19,.228,.335),1161:(.203,.205,.237,.34),1165:(.213,.19,.247,.315),1168:(.222,.20,.252,.315),1171:(.19,.20,.215,.315),1175:(-.2,.2,-.17,.3)},[(0,0),(.55,.02),(.86,.18),(1,.42),(1,.62),(.86,.86),(.55,.98),(0,1)]); widen(S,5.5)
    S.camera({1157:dict(P=lambda f:(TX,Y(f)-2.5,1.55),az=6,el=0,H=3.3,at=(.51,.50),fov=36,roll=-2),1163:dict(H=3.25,at=(.50,.55),roll=-1),1169:dict(H=2.75,at=(.505,.60),roll=0),1174:dict(H=2.25,at=(.50,.70)),1180:dict(H=1.75,at=(.49,.86)),1186:dict(H=.98,at=(.485,1.14),az=4)}); S.meta=dict(mb=(0,3,1157,1186))
def s54(S):
    street(S,lit=None,sky=PINK,fog=VFOG,trees=(30.5,57,78)); Y=lambda f:curve({1187:26,1205:17},f,True); truck(S,lambda f:(TX,Y(f)),spin=47,make=props.truck_side)
    S.camera({1187:dict(P=lambda f:(TX-1.15,Y(f)-1.6,.47),az=50,el=-3,H=2.75,at=(.53,.48),fov=42,roll=-3),1190:dict(H=2.45,at=(.53,.47)),1198:dict(H=1.80,at=(.54,.45),az=62),1205:dict(H=1.38,at=(.575,.44),az=74,roll=-2)}); S.meta=dict(mb=(-24,8,1187,1205),wheelblur=1)
def s55(S):
    street(S,lit=None); az=121; o=(-1.6,5.6); X=lambda f:curve({1206:-.18,1232:.22},f); D=lambda f:curve({1206:.6,1232:-.5},f); way=lambda f:(-1.46+(f-1206)/26*-1.74,6.31+(f-1206)/26*1.30,curve({1206:-.05,1212:0,1218:.01,1228:.06,1232:.09},f))
    k,sc=ride(S,lambda f:P(pos=way(f),yaw=-8-az,chest=(4,0,0),head=(2+2*math.sin(f*.3),0,4 if f<1220 else 12),eye='calm' if f<1221 else 'wide',mouth='line' if f<1221 else 'frown'),wheel=30,bar=.880)
    S.camera({1206:dict(P=lambda f:G(X(f),D(f),az,o)[:2]+(1.05*KS,),az=az,el=8,H=2.35,at=(.385,.36),fov=44,roll=-3),1216:dict(H=2.05,at=(.405,.37)),1232:dict(H=1.52,at=(.425,.42),roll=-2)}); S.meta={}; focus(S,lambda f:k.pt('head'),1.0)
def s56(S):
    street(S,lit=None,skip=(2,)); city.lamp(S.A['col'],3.4,-.936,(-1,0),True,h=6.4); az=115; c=S.A['col']; o=(6.5,.4); j,_=props.jar(S.col)
    w=lambda ph,**q:P(walk(ph,stride=.44,arm=.35),dict(eye='calm',mouth='line'),q)
    S.actor('woman',fn=lambda f:w((f-1233)/30,pos=G(curve({1233:-2.7,1263:-3.2},f,True),curve({1233:-.75,1263:-1.55},f,True),az,o),yaw=-52-az,hL=(.06,-.36,1.06),hR=(-.10,-.38,1.02),sL='grip',sR='grip'))
    S.actor('man',fn=lambda f:w((f-1233)/28+.3,pos=G(curve({1233:3.7,1263:2.55},f,True),curve({1233:2.2,1263:1.2},f,True),az,o),yaw=-30-az,eye='calm'),name='man')
    h=S.actor('hero',fn=lambda f:P(walk((f-1240)/22,stride=.56,arm=.5),JAR,pos=G(curve({1236:2.2,1246:2.1,1263:2.05},f),curve({1236:4.6,1246:3.0,1263:1.35},f),az,o)[:2]+(.153,),yaw=-14-az,hL=(.27,-.26,.98),eL=(1,.6,-.4),eye='calm',mouth='line',vis=f>=1238)); hold(S,j,h,yaw=-az,k=.86)
    m=props.Mesh(); m.cyl((0,0,0),(0,0,6),.075,T('lp_k','#2A1E38','#8E86B8'),14); m.lathe((0,0,0),(0,0,1),[(0,.19),(.5,.17),(.62,.10)],T('lp_k','#2A1E38','#8E86B8'),16); pl=m.obj('pole',S.col,None); q=G(1.55,-2.1,az,o); pl.location=q
    S.camera({1233:dict(P=G(0,2.0,az,o)[:2]+(1.9*KS,),az=az,el=1,H=5.6,at=(.44,.60),fov=40,roll=-1),1245:dict(P=G(.35,2.0,az,o)[:2]+(1.9*KS,)),1263:dict(P=G(.95,1.9,az,o)[:2]+(1.85*KS,),H=4.7)}); S.meta={}
def s57(S):
    street(S,lit=(-40,-30),row=True,fog=('#A8688A',4,110,.78)); Y=lambda f:curve({1264:2.9,1276:2.1,1290:.05},f); tk=truck(S,lambda f:(-1.8,Y(f)),bob=.02); S.on(lambda f:S.put(tk,scale=.835))
    A={1264:(.185,.255,.46,.487),1276:(.155,.165,.46,.49),1290:(.105,-.02,.50,.50)}; flats(S,'blkA','#A56D92',61,A); flats(S,'blkB','#945F78',62,{1264:(.10,.36,.20,.487),1276:(.03,.31,.17,.49),1290:(-.02,.12,.12,.50)}); flats(S,'blkD','#9F6680',63,{1264:(.325,.13,.42,.3),1276:(.335,-.02,.44,.3),1290:(.345,-.1,.6,.3)}); flats(S,'gapA','#F6B490',60,{1264:(.291,.312,.312,.335),1276:(.293,.238,.324,.275),1290:(.291,.103,.337,.15)})
    for i,(x,y) in enumerate(((.03,.16),(.10,.14),(.20,.12),(.03,.42),(.23,.34))): flats(S,f'win{i}','#9A6284',60.5,{f:(lambda a:(a[0]+x*(a[2]-a[0])*1.2,a[1]+y*(a[3]-a[1])*1.6,a[0]+(x+.05)*(a[2]-a[0])*1.2,a[1]+(y+.10)*(a[3]-a[1])*1.6))(a) for f,a in A.items()})
    Zm=lambda x0,y0,x1,y1:{f:tuple((.304,.40)[i%2]+((x0,y0,x1,y1)[i]-(.304,.40)[i%2])*z for i in range(4)) for f,z in((1264,1),(1276,1.38),(1290,1.95))}; OC=((.30,0),(.72,.03),(1,.34),(.94,.72),(.66,1),(.28,.95),(0,.62),(.05,.26))
    flats(S,'trk','#34273A',7.2,Zm(.905,.20,1.10,.80)); flats(S,'fcd','#4A2F45',9.5,Zm(.80,.02,1.2,.40))
    for i,(x,y,w,h,c) in enumerate(((.555,-.02,.10,.25,'#4A6A52'),(.64,-.10,.17,.33,'#464D69'),(.60,.10,.10,.17,'#3F6A5C'),(.72,-.03,.16,.30,'#39615E'),(.68,.16,.10,.14,'#435A64'),(.84,-.12,.20,.30,'#4B6480'),(.90,.08,.16,.28,'#435A64'),(.80,.12,.11,.17,'#3A5A62'))): flats(S,f'fol{i}',c,6.6+.05*i,Zm(x,y,x+w,y+h),OC)
    kp=by_head(S,{1264:(.777,.640,.216),1272:(.773,.652,.238),1280:(.770,.682,.278),1288:(.769,.742,.343),1290:(.767,.762,.364)}); k,sc=ride(S,lambda f:P(pos=kp(f),yaw=192,head=(2*math.sin(f*.2),0,0))); k.facecam=0
    S.camera({1264:dict(P=(-1.5,-9.9,2.6),az=4,el=2,H=.92,at=(.79,.64),fov=33,roll=0),1274:dict(H=.80,at=(.785,.66)),1290:dict(H=.54,at=(.885,.60))}); S.meta={}; focus(S,lambda f:(.35,Y(f)-2.5,1),.35)
def s58(S):
    street(S,lit=None,left=False); az=88; o=(-2.5,5.8); j,_=props.jar(S.col); j2=lambda f:(f-1291)/14
    kp=by_head(S,{1292:(.357,.400,.171),1300:(.378,.422,.164),1308:(.380,.466,.152),1312:(.385,.476,.150),1316:(.383,.484,.147),1321:(.383,.489,.146)}); k,sc=ride(S,lambda f:P(pos=kp(f),yaw=-34-cam_az(S,f),eye='calm' if f<1300 else 'sad',mouth='frown',head=(2,0,curve({1291:-10,1300:-4,1307:8,1321:-10},f))),bar=.80); k.facecam=.2
    h=S.actor('hero',fn=lambda f:P(run(j2(f),stride=.70,lift=.30,lean=12),JAR,pos=G(curve({1291:2.35,1303:1.30,1312:.92,1321:.62},f),curve({1291:4.6,1303:3.0,1312:2.0,1321:1.3},f),az,o)[:2]+(curve({1291:.153,1300:.153,1304:0},f),),yaw=-38-az,hL=(.12,-.34,1.0),eL=(1,.5,-.4),hR=(-.28,-.24+.2*math.sin(f*.45),1.08),eye='calm',mouth='line')); jar_at(S,j,{1291:(.815,.352,.037),1293:(.802,.355,.038),1300:(.763,.368,.043),1306:(.701,.437,.045),1312:(.672,.578,.053),1316:(.641,.61,.058),1320:(.588,.59,.063)},h,.62)
    wp=by_head(S,{1291:(.470,.200,.062),1300:(.385,.345,.054),1308:(.277,.385,.052),1312:(.270,.430,.051),1316:(.263,.435,.050),1321:(.262,.485,.050)},.90,.80,1.465,0); S.actor('woman',fn=lambda f:P(run((f-1291)/18,stride=.5,lift=.2),pos=wp(f),yaw=-60-cam_az(S,f),hL=(.1,-.36,1.0),hR=(-.1,-.36,1.0)))
    S.camera({1291:dict(P=G(0,0,az,o)[:2]+(1.0*KS,),az=az-2,el=4,H=.96,at=(.365,.49),fov=44,roll=0),1303:dict(H=1.02,at=(.395,.52),az=az),1321:dict(H=1.10,at=(.40,.54),az=az+2)}); S.meta={}; focus(S,lambda f:tuple(k.pt('head').lerp(h.pt('head'),curve({1291:0,1304:0,1312:.5,1321:.6},f))),1.0)
def s59(S):
    street(S,lit=None,lampy=3.46); az=91; o=(-1.2,7.2); j,_=props.jar(S.col)
    KX=lambda f:curve({1322:-.10,1333:.35,1344:.72,1355:.98,1377:1.15},f); KD=lambda f:curve({1322:-1.5,1333:-.3,1344:.25,1377:.5},f)
    k,sc=ride(S,lambda f:P(pos=G(KX(f),KD(f),az,o),yaw=curve({1322:-52,1340:-34,1360:-14,1377:-6},f)-az,eye='calm',mouth='line'),wheel=30)
    HX=lambda f:curve({1322:.22,1333:.08,1344:-.05,1355:-.25,1366:-.42,1377:-.62},f); HD=lambda f:curve({1322:-.35,1333:.35,1344:-.2,1377:-.55},f)
    def hf(f):
        q=run((f-1322)/16,stride=.66,lift=.28,lean=10) if f<1346 else walk((f-1346)/22+.2,stride=.62,arm=.4); a=curve({1346:0,1358:.4,1366:1},f)
        q=P(q,JAR,pos=G(HX(f),HD(f),az,o),yaw=curve({1322:-44,1344:-50,1377:-30},f)-az,hL=(.20,-.32,curve({1322:1.04,1350:1.0,1366:.86},f)),eL=(1,.6,-.4),eye='calm',mouth='line',head=(2,0,curve({1340:0,1355:26,1377:22},f))); r=q['hR']; q['hR']=tuple(u*(1-a)+v*a for u,v in zip(r,(-.50,-.12,.98))); q['sR']='open' if f>1358 else 'fist'; return q
    h=S.actor('hero',fn=hf); hold(S,j,h,yaw=-az,k=.86)
    S.actor('woman',fn=lambda f:P(run((f-1322)/18,stride=.5,lift=.2),pos=G(curve({1322:-.55,1377:-5.0},f,True),4.0,az,o)[:2]+(.153,),yaw=-84-az,hL=(.1,-.36,1.0),hR=(-.1,-.36,1.0)))
    S.camera({1322:dict(P=G(0,-.9,az,o)[:2]+(.85*KS,),az=az,el=-1,H=1.95,at=(.46,.50),fov=47,roll=0),1333:dict(H=2.45,at=(.46,.52),P=G(0,-.2,az,o)[:2]+(.85*KS,)),1344:dict(H=2.75,at=(.50,.53)),1355:dict(H=2.85,at=(.475,.53)),1377:dict(H=2.65,at=(.52,.54),az=az+3)}); S.meta={}; focus(S,lambda f:tuple(h.pt('head')),.35)
def s60(S):
    street(S,lit=(22,32),lampy=3.46); az=14; o=(-1.1,7.4); j,_=props.jar(S.col); truck(S,lambda f:(-.8,curve({1378:57,1398:45},f,True)))
    h=S.actor('hero',fn=lambda f:P(walk((f-1378)/26+.30,stride=.66,arm=.5),JAR,pos=G(curve({1378:.0,1398:.35},f),curve({1378:0,1398:-.9},f),az,o),yaw=180-58-az,hL=(.34,-.10,.80),eL=(1,.6,-.3),head=(2,0,-30),eye='calm',mouth='line')); h.facecam=0; hold(S,j,h,yaw=-az,k=.86)
    k,sc=ride(S,lambda f:P(pos=G(curve({1378:.95,1398:1.35},f),curve({1378:-.9,1398:-1.25},f),az,o),yaw=180-10-az)); k.facecam=0
    S.camera({1378:dict(P=G(0,0,az,o)[:2]+(1.0*KS,),az=az,el=12,H=2.72,at=(.555,.65),fov=42,roll=-1),1398:dict(P=G(.35,-.9,az,o)[:2]+(1.0*KS,),H=2.25,at=(.61,.72),el=11)}); S.meta={}
def s61(S):
    street(S,lit=(-60,-50),dusk=True); sunset.bridge(S.A['col'],-6.6,6.2); Y=lambda f:curve({1399:-12.4,1414:-20.25},f,True); truck(S,lambda f:(TX,Y(f)),bob=.03)
    S.camera({1399:dict(P=lambda f:(TX,Y(f)-2.5,1.5),az=6,el=-3,H=5.3,at=(.50,.53),fov=44,roll=0),1405:dict(H=4.5,at=(.50,.54)),1414:dict(H=3.3,at=(.505,.56))}); S.meta=dict(mb=(0,6,1399,1414),petals=1)
def drop(S,h,f0,f1):
    m=props.Mesh(); m.lathe((0,0,0),(0,0,1),[(-.016,.003),(-.012,.010),(-.004,.013),(.008,.008),(.026,.0015)],emit('sweat','#A8DCF6'),14); o=m.obj('sweat',S.col,None,.003); S.on(lambda f:S.put(o,mat=h.W@h.HM@Matrix.Translation(h.hp(.150,-.085-.0012*(f-f0),.012)),vis=f0<=f<=f1))
def s62(S):
    street(S,lit=None); az=107; o=(-1.3,8.8); j,_=props.jar(S.col)
    h=S.actor('hero',{1415:P(HS,JAR,pos=G(0,0,az,o),yaw=2-az,hR=(-.52,-.20,1.22),eR=(-.5,.6,-.6),sR='open',oR=((-.1,-.25,1),(0,-1,-.2)),hL=(.36,-.16,.80),eL=(1,.4,0),head=(2,0,-8),mouth='line'),1419:P(mouth='line'),1421:P(eye='wide',mouth='oh',hR=(-.56,-.22,1.24)),1427:P(hR=(-.58,-.22,1.28)),1429:P(eye='squeeze',mouth='frown',hR=(-.62,-.16,1.46),chest=(-2,12,0),head=(12,14,10),hip=(.03,0,-.06)),1434:P(hR=(-.62,-.18,1.44)),1441:P(hR=(-.64,-.20,1.36),chest=(-2,8,0),head=(8,8,4)),1449:P(hR=(-.66,-.20,1.34),chest=(0,4,0),head=(6,2,4)),1456:P(hR=(-.66,-.20,1.34))}); h.facecam=.2
    def hp_(p,f): p['face']=tuple(curve({1415:(-25,-4)[i],1420:(-22,-8)[i],1428:(-19,-9)[i],1430:(-21,4)[i],1456:(-20,4)[i]},f) for i in(0,1)); p['oR']=((.02,-.03,1),(-1,0,.1)); p['sR']='stop'; p['hfront']=.42*curve({1427:0,1430:1},f)
    h.post=hp_
    hold(S,j,h,yaw=-az,k=.92); drop(S,h,1430,1456)
    kp=by_head(S,{1416:(.771,.602,.0745),1424:(.803,.636,.079),1430:(.821,.640,.085),1436:(.850,.698,.091),1441:(.866,.742,.0955),1446:(.932,.782,.107),1452:(1.02,.83,.119),1456:(1.10,.86,.128)}); k,sc=ride(S,lambda f:P(pos=kp(f),yaw=6-az,eye='sad',mouth='frown'))
    HP=lambda f:tuple(h.pt('head',(0,.05,0))); FP=lambda f:tuple(h.palm('R',(0,.05,0)).translation)
    tr=lambda f:(lambda a,b,t:tuple(a[i]*(1-t)+b[i]*t for i in range(3)))(HP(f),FP(f),curve({1446:0,1456:1},f)); aim_=lambda f:tr(f)
    S.camera({1415:dict(P=G(0,0,az,o)[:2]+(1.50*KS,),az=az,el=0,H=1.78,at=(.50,.32),fov=36,roll=0),1427:dict(H=1.62,at=(.50,.34)),1430:dict(H=1.60,at=(.50,.37)),1441:dict(H=1.18,at=(.52,.40)),1447:dict(P=G(0,0,az,o)[:2]+(1.50*KS,),H=.92,at=(.70,.40)),1450:dict(P=G(-.26,0,az,o)[:2]+(1.45*KS,),H=.84,at=(.62,.44)),1456:dict(P=G(-.72,0,az,o)[:2]+(1.46*KS,),H=.62,at=(.46,.50),roll=2)}); S.meta={}; focus(S,HP,1.0)
OLD=P(HS,eye='calm',mouth='line')
def s63(S):
    street(S,lit=None); az=92; o=(3.6,7.6); h=S.actor('old',{1457:P(OLD,BAGARM,pos=G(0,0,az,o),yaw=-16-az,head=(2,0,-6),hR=(-.44,-.32,1.205),eR=(-1,-.4,-1.6),sR='point',oR=((-.50,-.12,1),(0,-1,-.1)),slimR=.80),1467:P(hR=(-.45,-.33,1.22),oR=((-.54,-.14,1),(0,-1,-.1)))}); h.facecam=0
    S.camera({1457:dict(P=lambda f:tuple(h.palm('R',(0,.05,0)).translation),az=az,el=10,H=.37,at=(.41,.62),fov=26,roll=0),1467:dict(H=.36,at=(.415,.61))}); S.meta={}; focus(S,lambda f:tuple(h.palm('R').translation),1.0)
def legs(S,o_,az,xs,**k): pass
def s64(S):
    street(S,lit=None); az=90; o=(-1.6,4.8)
    def of(f):
        x=curve({1468:-.10,1480:.0,1487:.03,1499:.03},f); q=P(OLD,BAGARM,pos=G(0,0,az,o),yaw=-10-az,hR=(-.24,-.05,.80))
        a=curve({1468:(-.10,-.02,0),1474:(-.06,-.05,0),1480:(-.10,-.08,0)},f); b=curve({1468:(-.22,.28,0),1472:(-.13,.26,.0),1475:(-.03,.20,.10),1478:(.08,.10,.21),1481:(.17,.03,.22),1485:(.24,-.02,.03),1487:(.24,-.04,0)},f); q['fR']=a+(0,-6); q['fL']=b+(curve({1468:20,1474:10,1481:-6,1487:0},f),8); q['hip']=(curve({1468:-.16,1480:-.02,1487:.07},f),.08,-.08+.02*math.sin(f*.3)); return q
    S.actor('old',fn=of); S.actor('hero',{1468:P(HS,pos=G(.76,.24,az,o),yaw=-62-az,fL=(.10,-.30,0,0,6),fR=(-.10,.30,0,10,-6))})
    S.camera({1468:dict(P=G(0,0,az,o)[:2]+(.0*KS,),az=az,el=0,H=.82,at=(.45,.80),fov=30,roll=0),1480:dict(H=.68,at=(.46,.78)),1499:dict(H=.64,at=(.46,.77))}); S.meta=dict(ripple=[(1469,'f1'),(1486,'f2')]); S.on(lambda f:(S.track('f1',G(-.10,0,az,o)),S.track('f2',G(.2,0,az,o)))); focus(S,G(0,0,az,o)[:2]+(.2*KS,),1.0)
def nohead(h):
    """only the arm reaches into the picture"""
    for o in h.col.objects:
        if o.name.endswith(('_body','_detail')):
            for g in('head','ua'+'L','fa'+'L')+tuple(('eyL','eyR','brL','brR','mth','erL','erR','fac','bb')):
                if g in o.vertex_groups: m=o.modifiers.new('no_'+g,'MASK'); m.vertex_group=g; m.invert_vertex_group=True; o.modifiers.move(len(o.modifiers)-1,0)
        elif '_eye' in o.name or '_mouth' in o.name: o.data=o.data.copy(); o.data.clear_geometry()
def s65(S):
    street(S,lit=None,lampy=3.46,trees=[],skip=range(60)); az=27; VX=lambda f:curve({1500:-2.75,1504:-2.53,1510:-2.12,1524:-2.09},f); Y=lambda f:curve({1500:13.55,1504:13.24,1510:12.94,1522:11.95,1524:11.76},f,True); t=truck(S,lambda f:(VX(f),Y(f)),bob=.012); t.scale=(.88,)*3
    m=props.Mesh(); m.box((0,0,3.2),(.17,.17,6.4),emit('post65','#2A1E38')); m.box((-.075,-.09,3.2),(.022,.012,6.4),emit('post65b','#B87A5C')); q=m.obj('post65',S.A['col'],recalc=False); q.location=(.86,8.68,0)
    def of(f):
        a=curve({1500:0,1505:.1,1514:.75,1524:1},f); d=V((-.15,.12,1)).lerp(V((-1,.35,.12)),a); x,y=curve({1500:(.86,.90),1505:(.87,.86),1514:(.82,.70),1524:(.80,.66)},f); S._c=S.cam_at(f); S._v=S.view(S._c); hp=S.world(x,y,curve({1500:.23,1510:.26,1522:.30},f)*KS); r=S._v[2]; u=S._v[3]; q=hp+(r*.36-u*.34-S._v[1]*.10)*KS; YW=180-az; d=r*(-.30+a*-.70)+u*(1-a*.95)+S._v[1]*.25; return P(OLD,pos=(q.x,q.y,q.z-.92*KS),yaw=YW-20,hR=('w',*hp),eR=(.2,.2,-1),sR='point',oR=(tuple(Matrix.Rotation(R(-(YW-20)),3,'Z')@d),tuple(Matrix.Rotation(R(-(YW-20)),3,'Z')@-S._v[1])))
    h=S.actor('old',fn=of); h.facecam=0; nohead(h)
    S.camera({1500:dict(P=lambda f:(TX,Y(f)-2.55,1.3),az=az,el=1,H=3.75,at=(.18,.45),fov=36,roll=-1),1510:dict(H=3.45,at=(.165,.455)),1524:dict(H=2.75,at=(.10,.44),roll=-4)}); S.meta={}
def grille(S,t):
    """the soft nose of the van dents in a wave around the badge"""
    BZ=1.32; o=next(c for c in t.children if c.name.startswith('truck_face')); b0=[v.co.copy() for v in o.data.vertices]
    def up(f):
        A=curve({1538:0,1540:.072,1545:.055,1550:.058,1556:.050,1572:.042,1599:.035},f); w=curve({1538:0,1541:.62,1548:.24,1556:.08,1562:.06,1575:.03,1599:.02},f)
        def D(x,z): h=math.exp(-(math.hypot(x,(z-BZ)*1.6)/.42)**2); return A*h,.075*w*math.exp(-(x/.45)**2)*math.cos(x*7+.3-(f-1541)*.45)+.006*math.sin(x*5.5+.6)*min(1,A*14)*math.exp(-((z-1.35)/.45)**2)-.02*w
        d0=D(0,BZ)
        for v,c in zip(o.data.vertices,b0):
            h,z=(d0[0],d0[1]*.25) if c.y<-2.55-.0945 and abs(c.x)<.105 else D(c.x,c.z); v.co=(c.x,c.y+h,c.z+z)
        o.data.update(); S.key and None
    S.on(up); return o
def s66(S):
    street(S,lit=(9.4,13)); S.camK=1; az=62; T0=(TX,TU); Yt=lambda f:T0[1]+curve({1525:1.95,1527:1.68,1529:1.42,1531:1.16,1533:.88,1535:.595,1537:.29,1539:0},f,True); t=truck(S,lambda f:(T0[0],Yt(f),0.),bob=.0,spin=0); grille(S,t); tip=V((T0[0]+.03,T0[1]-2.55-.070,1.315)); j,_=props.jar(S.col)
    OH={1525:(1.143,.20,.55),1550:(1.30,.25,.55),1562:(1.19,.27,.50),1568:(.886,.332,.362),1572:(.702,.313,.264),1575:(.601,.315,.190),1578:(.572,.327,.172),1582:(.565,.328,.167),1587:(.486,.355,.122),1592:(.422,.381,.0835),1598:(.407,.391,.0765)}; op=by_head(S,OH,.80,.95,1.46,0)
    SL=lambda f:curve({1525:.80,1560:.80,1574:1},f)
    def hp(f):   # the wrist, from where the picture has the finger tip
        S.look(f); e,d,r,u=S._v; T_=math.tan(R(S._c['fov'])/2); x,y=(curve({a:v[i] for a,v in {1525:(.475,.505),1541:(.465,.535),1550:(.475,.53),1562:(.46,.51),1568:(.385,.465),1572:(.355,.44),1575:(.335,.42),1582:(.322,.41),1590:(.31,.47)}.items()},f) for i in(0,1)); D=(tip-e).dot(d)-.10; z=SL(f); return e+(d+r*((x-.5)*32/9*T_)-u*((y-.5)*2*T_))*D+r*.212*z-u*.050*z-d*.02
    def of(f):
        a=curve({1584:0,1587:.18,1591:1},f); q=P(OLD,BAGARM,pos=op(f),yaw=-88,head=(2,0,-6),chest=(0,0,-4),sR='point' if f<1589 else 'fist'); down=V((T0[0]+.20,T0[1]-3.25,.80)); p=hp(f).lerp(down,a); q['hR']=('w',p.x,p.y,p.z); q['eR']=(-.4,.4,-1); d=Matrix.Rotation(R(-q['yaw']),3,'Z')@V((-.47,.86,.12)); q['oR']=(tuple(d.lerp(V((0,-.2,-1)),a)),(-.4,-.8,.3)); q['slimR']=SL(f); return q
    h=S.actor('old',fn=of); h.facecam=0; h.post=lambda p,f:(p.update({k:v for k,v in of(f).items() if k in('hR','oR','sR','slimR')}),S.aim(h,p,curve({1525:-60,1550:-54,1565:-48,1573:-24,1580:-10,1591:0},f),0)) if f<1591 else None; bag_seen(S,h,{1560:(1.45,1.05,.62,15),1567:(1.24,.93,.55,15),1575:(.875,.735,.41,15),1583:(.775,.655,.33,15),1590:(.56,.56,.185,14),1596:(.50,.53,.135,14),1599:(.485,.53,.125,14)},-.27)
    ep=by_head(S,{1570:(1.25,.05,.20),1575:(1.10,.06,.185),1578:(1.06,.065,.175),1582:(1.00,.078,.165),1587:(.797,.171,.121),1592:(.642,.26,.082),1598:(.596,.285,.0685)},1.,.74,1.47,0); he=S.actor('hero',fn=lambda f:P(walk((f-1561)/40+.1,stride=.6,arm=.2),JAR,pos=ep(f),yaw=-34-az,hL=(.27,-.20,.86),eL=(1,.6,-.4),eye='calm',mouth='talk',head=(6,0,14),vis=f>=1570)); hold(S,j,he,yaw=-az,k=.86); S.on(lambda f:S.put(j,vis=f>1586))
    S.KP=None
    def kid_(f):
        if S.KP is None: S.KP=tuple(floor_at(S,1596,.905,.925))
        return P(pos=S.KP,yaw=-118)
    ride(S,kid_)
    S.on(lambda f:S.track('touch',S.world(*curve({1538:(.455,.455),1541:(.435,.475)},f),.4)))
    S.camera({1525:dict(P=tuple(tip),az=60,el=2,H=.44,at=(.44,.48),fov=24,roll=0),1533:dict(az=52),1539:dict(at=(.42,.485),H=.40,az=40),1556:dict(at=(.42,.48),H=.40),1562:dict(H=.44,at=(.40,.46),az=43),1566:dict(H=.52,at=(.375,.445),az=48),1570:dict(H=.68,at=(.345,.42),az=61,fov=19),1575:dict(H=.96,az=73,at=(.325,.405),fov=16),1583:dict(H=1.14,at=(.308,.405),az=77,fov=17),1590:dict(H=1.85,at=(.29,.415),az=80,fov=20,el=1),1596:dict(az=81,H=2.45,at=(.293,.42),fov=21,el=.5),1599:dict(H=2.52)}); S.meta=dict(burst=(1538,'touch','star'),shake=[(1539,.012,3)]); focus(S,lambda f:(T0[0]+.5,Yt(f)-2.5,1.2) if f<1575 else tuple(h.pt('head')),.8)
def s67(S):
    street(S,lit=None); az=90; o=(-1.3,8.1); j,_=props.jar(S.col); kp=by_head(S,{1600:(.758,.532,.110),1602:(.755,.527,.111),1608:(.744,.489,.115),1614:(.725,.482,.122),1620:(.718,.452,.1244)}); k,sc=ride(S,lambda f:P(pos=kp(f),yaw=-44-az,head=(2+3*math.sin(max(0,f-1609)*.7)*(f>1609),curve({1608:0,1611:4,1614:-3,1617:3,1620:0},f),0),eye='calm' if f<1612 else 'half' if f<1618 else 'happy',mouth='line' if f<1612 else 'smile'),bar=.80)
    def hf(f):
        a=curve({1600:0,1603:.35,1608:1},f); q=P(HS,JAR,pos=G(-.10,0,az,o),yaw=24-az,chest=(curve({1600:6,1608:27},f),0,10),head=(4,0,curve({1600:-26,1608:-20},f)),hip=(.0,-.04,-.20),eye='calm',mouth='line'); p=V(G(.12,-.16,az,o)[:2]+(1.10*KS,)).lerp(V(k.pt('head',(0,.0,0)))+V((-.10,.14,.215+.012*math.sin(f*1.1)*(f>1608))) if hasattr(k,'W') else V(G(.5,-.05,az,o)[:2]+(1.3*KS,)),a)
        q['hL']=('w',p.x,p.y,p.z); q['eL']=(.3,.3,-1); q['sL']='open' if f>1602 else 'fist'; q['oL']=((1,-.3,.25),(0,-.3,1)); q['hR']=('w',*G(.18,-.32,az,o)[:2],.66); q['sR']='grip'; q['eR']=(-1,.4,-.2); q['oR']=((.3,-.4,-1),(0,-1,0)); return q
    S.act.reverse(); h=S.actor('hero',fn=hf); jar_at(S,j,{1600:(.535,.858,.072),1602:(.577,.893,.0715),1604:(.605,.918,.071),1605:(.605,.930,.071),1608:(.608,.936,.072),1620:(.600,.925,.0725)},h); h.post=lambda p,f:p.update(hfront=.42*curve({1602:0,1605:1},f)); bag_seen(S,h,{1600:(.028,.71,.34,20),1620:(.026,.68,.34,20)},-.1)
    S.camera({1600:dict(P=G(0,0,az,o)[:2]+(1.25*KS,),az=az,el=-1,H=1.34,at=(.47,.53),fov=27,roll=0),1608:dict(H=1.32,at=(.47,.53)),1620:dict(H=1.28,at=(.47,.51))}); S.meta={}; focus(S,lambda f:tuple(h.pt('head')),1.0)
def s68(S):
    street(S,lit=None); az=90; o=(-3.0,7.3); t=truck(S,lambda f:(TX,TY-.25),bob=0,spin=0); j,_=props.jar(S.col)
    op=by_head(S,{1621:(.334,.376,.177),1622:(.334,.378,.177),1626:(.348,.39,.176),1630:(.355,.406,.176),1634:(.347,.418,.176),1638:(.345,.43,.176),1641:(.341,.444,.176)},.80,.95,1.46,0); ep=by_head(S,{1621:(.750,.350,.160),1622:(.744,.359,.160),1624:(.715,.40,.160),1626:(.684,.437,.161),1630:(.629,.510,.163),1634:(.618,.530,.164),1638:(.635,.537,.163),1641:(.648,.530,.162)},1.,.74,1.47,0)
    hk=lambda f:P(keyed({1621:P(HS,JAR,hip=(0,0,-.06),yaw=-8-az,hL=(.34,-.14,.80),head=(2,0,-8)),1624:P(head=(2,0,-10)),1629:P(head=(8,-6,-14),hip=(0,.0,-.10),eye='half'),1633:P(head=(14,-2,-12),hip=(0,0,-.13),eye='closed'),1638:P(head=(8,4,-10),hip=(0,0,-.08),eye='half',mouth='talk'),1641:P(head=(4,0,-10),eye='calm')},f),pos=ep(f)); h=S.actor('hero',fn=hk); hold(S,j,h,yaw=-az,k=.86)
    HK={1621:(.08,-.36,1.36),1624:(.15,-.36,1.54),1627:(.18,-.36,1.60),1629:(.20,-.36,1.58),1633:(.20,-.36,1.48),1637:(.18,-.36,1.42),1641:(.05,-.38,1.0)}
    def of(f): x,d,z=curve(HK,f); p=G(x,d,az,o); return P(OLD,BAGARM,pos=op(f),yaw=64-az,head=(0,0,curve({1621:-14,1633:-4,1641:-16},f)),hL=('c',.20,-.10,.50),hR=('w',p[0],p[1],z),eR=(-.8,.0,-.8),sR='open',oR=((-.2,-1,.1),(0,.2,1)))
    q=S.actor('old',fn=of); q.facecam=.2; bag_seen(S,q,{1621:(.515,.79,.34,46),1625:(.515,.79,.34,46),1635:(.525,.86,.34,46),1641:(.52,.88,.34,46)},.03,bread=False); 
    S.camera({1621:dict(P=G(0,0,az,o)[:2]+(1.25*KS,),az=az,el=-1,H=1.06,at=(.50,.57),fov=26,roll=0),1641:dict(H=1.04,at=(.50,.58))}); S.meta={}; focus(S,lambda f:tuple(h.pt('head')),1.0)
T68=11.8
def s69(S):
    street(S,lit=None); az=68; o=(-0.7,7.0); t=truck(S,lambda f:(TX,TY-.15),bob=0,spin=0); 
    def of(f): v=LIP.get(f,0) if f<1676 else 0; return P(OLD,BAGARM,pos=G(0,0,az,o),yaw=curve({1642:12.5,1656:13.5,1665:19,1674:24,1687:27},f)-az,head=(2+2*math.sin(f*.21),2*math.sin(f*.13),-4),hR=(-.24,-.05,.80),mouth='line' if v<.10 else 'talk' if v<.28 else 'open' if v<.6 else 'oh',eye='calm' if f%70<66 else 'blink')
    q=S.actor('old',fn=of); q.facecam=.2
    q.post=lambda p,f:(S.aim(q,p,curve({1642:12.5,1656:13.5,1665:19,1674:24,1687:27},f),9),p.update(eye={1663:'half',1664:'closed',1665:'half'}.get(f,'calm'),eyL=(curve({1656:0,1674:8,1687:9},f),0,0),eyR=(0,0,0),mth=(curve({1656:0,1674:-3},f),0,0),brL=(curve({1656:0,1674:6},f),0,0),brR=(0,0,0)))
    bag_seen(S,q,{1642:(.715,1.02,.40,18),1645:(.715,1.05,.40,18),1660:(.735,1.15,.40,18),1680:(.76,1.36,.40,18)},.22,bread=False)
    h=S.actor('hero',fn=lambda f:P(HS,pos=G(curve({1642:.55,1651:.62,1687:.66},f),.35,az,o),yaw=-24-az,head=(8,0,0),mouth='talk' if f<1650 else 'line',hip=(0,0,curve({1642:-.24,1649:-.10,1656:.12},f))))
    S.camera({1642:dict(P=lambda f:tuple(q.pt('head',(0,.05,0))),az=az,el=5,H=.66,at=(.345,.86),fov=27,roll=0),1660:dict(H=.63,at=(.35,.88)),1687:dict(H=.60,at=(.345,.89))}); S.meta=dict(bubble=dict(t=[(1642,"YOU DIDN'T RUN.")],a=1638,b=1687,at=(.622,.225),size=(.168,.118),tail=(.51,.44),italic=1,at_f=[1642,1643,1645,1645,1647,1649,1651,1653,1655,1658,1659,1660,1662,1666,1670])); focus(S,lambda f:tuple(q.pt('head')),1.0)
def jar_seen(S,h,K,L,fing=True,sq=1.0):
    """jar held by the hero: K {f:(x of the middle, y of the bottom, height)} in the picture, L {f:(right, up, tilt)} of the lid in jar heights"""
    j,l=props.jar(S.col); m=props.Mesh(); hm=T('jf','#2C2634','#8E86B8'); [m.ball((0,0,.028*i),(.020,.026,.0135),hm,14) for i in range(3)]; fo=m.obj('jfing',S.col,None,.0035)
    def up(f):
        x,y,hh=curve(K,f); e,d,r,u=S._v; z=S.proj(h.pt('chest',(0,.12,0)))[2]-.33*KS; H=2*z*math.tan(R(S._c['fov'])/2); k=hh*H/.27; p=e+d*z+r*((x-.5)*H*16/9)-u*((y-.5)*H); m0=Matrix.Translation(p)@facing(S); S.put(j,mat=m0); S.put(j,scale=(k,k,k*sq))
        a,b,t=curve(L,f); S.put(l,mat=Matrix.Translation(V((a*.27,0,.258+b*.27)))@Matrix.Rotation(R(t),4,'Y')); S.LP=m0@V(((a*.27-.045)*k,-.02*k,(.285+b*.27)*k*sq)); S.put(fo,mat=m0@Matrix.Translation(V((-.094,-.035,.115))*k)@Matrix.Rotation(R(-14),4,'Y')); S.put(fo,scale=k)
    S.late=getattr(S,'late',[])+[up]; return j,l
def s70(S):
    street(S,lit=None); az=90; o=(-2.5,7.0); JP=V(G(.24,-.30,az,o)[:2]+(.70*KS,))
    h=S.actor('hero',{1688:P(HS,pos=G(.24,.10,az,o),yaw=-12-az,hL=(.12,-.20,.92),eL=(1,.6,-.4),hR=(-.26,-.06,.70),chest=(0,0,4)),1700:P(hip=(0,0,-.02))})
    q=S.actor('old',fn=lambda f:P(OLD,BAGARM,pos=G(-.46,.0,az,o),yaw=74-az,head=(0,0,curve({1688:-20,1712:-26},f)),hL=('c',.14,-.34,.62),hR=(-.30,-.40,1.0),eR=(-.4,.2,-1),sR='open',oR=((-.2,-1,-.35),(-.2,-.3,1)))); q.facecam=0; bag_seen(S,q,{1688:(.42,.655,.36,25),1690:(.42,.66,.36,25),1698:(.432,.685,.38,25),1705:(.44,.775,.40,25),1715:(.485,.92,.44,25),1725:(.50,1.05,.46,25),1730:(.50,1.10,.46,25)},.05)
    jar_seen(S,h,{1688:(.797,.995,.50),1690:(.780,.97,.50),1694:(.70,.965,.54),1698:(.65,.965,.575),1701:(.622,.975,.59),1705:(.617,.995,.61),1709:(.621,1.045,.63),1713:(.625,1.115,.655),1717:(.632,1.185,.665),1719:(.635,1.195,.665),1722:(.645,1.235,.665),1725:(.650,1.300,.665),1730:(.646,1.305,.665)},{1719:(0,0,0),1720:(-.04,.10,-5),1722:(-.13,.33,-9),1725:(-.24,.49,-13),1730:(-.25,.49,-11)},sq=.86)
    S.camera({1688:dict(P=tuple(JP+V((0,0,.13))),az=az,el=9,H=.62,at=(.79,.72),fov=14,roll=0),1696:dict(H=.60,at=(.70,.70)),1705:dict(H=.53,at=(.63,.69)),1713:dict(H=.48,at=(.64,.75)),1722:dict(H=.45,at=(.655,.85)),1730:dict(H=.44,at=(.655,.90))}); S.meta={}; focus(S,lambda f:tuple(h.pt('chest')),1.0)
def s71(S):
    street(S,lit=None,left=False); az=90; o=(-4.0,6.8); truck(S,lambda f:(TX,TY+.70),bob=0,spin=0)
    h=S.actor('hero',{1731:P(HS,pos=G(.28,.10,az,o),yaw=-10-az,hL=(.06,-.15,.92),hR=(-.26,-.04,.72),eL=(1,.6,-.4),head=(8,-4,-14),mouth='talk'),1751:P(mouth='line'),1754:P(head=(4,0,-10))})
    q=S.actor('old',fn=lambda f:P(OLD,BAGARM,pos=G(curve({1731:-.26,1754:-.32},f),.0,az,o),yaw=curve({1731:66,1754:50},f)-az,head=(0,0,-8),hL=('c',.14,-.34,.62),hR=(-.20,-.42,1.02),eR=(-1,.1,-.3),sR='open',oR=((-.2,-1,-.35),(-.2,-.3,1)))); q.facecam=.2; q.post=lambda p,f:S.aim(q,p,curve({1731:46,1745:44,1754:40},f),6); bag_seen(S,q,{1731:(.50,.86,.235,14),1732:(.497,.855,.23,14),1741:(.485,.85,.22,14),1747:(.48,.85,.21,14),1754:(.475,.866,.20,14)},.05,bread=False)
    jar_seen(S,h,{1731:(.582,.935,.25),1735:(.582,.925,.25),1741:(.583,.885,.232),1747:(.581,.862,.215),1754:(.580,.862,.212)},{1731:(-.21,.40,-3),1735:(-.17,.38,-3),1741:(-.10,.30,-2),1745:(0,.12,0),1748:(0,.02,0),1754:(0,.02,6)})
    S.camera({1731:dict(P=G(0,0,az,o)[:2]+(1.25*KS,),az=az,el=-1,H=1.20,at=(.47,.56),fov=27,roll=0),1754:dict(H=1.36,at=(.45,.58))}); S.meta={}; focus(S,lambda f:tuple(h.pt('head')),1.0)
def s72(S):
    street(S,lit=None); az=72; o=(-0.6,8.0); truck(S,lambda f:(TX,TY),bob=0,spin=0); XO=lambda f:curve({1755:.06,1766:.10,1776:.17,1786:.34,1795:.48},f)
    def of(f):
        ph=(f-1757)/32; q=P(walk(ph,stride=.52,lift=.09,arm=.2),OLD if 0 else {},pos=G(XO(f),-.35,az,o),hip=(0,0,.05),yaw=curve({1755:10,1770:30,1780:52,1795:66},f)-az); return P(q,hL=('c',.14,-.34,.62),hR=(-.22,-.10,.72),eye='calm',mouth='line')
    S.actor('old',fn=of); S.actor('hero',{1755:P(HS,pos=G(.78,.20,az,o),yaw=-44-az,fL=(.10,-.24,0,0,8),fR=(-.10,.22,0,8,-10)),1795:P(yaw=-40-az)})
    S.camera({1755:dict(P=G(0,0,az,o)[:2]+(.0*KS,),az=az,el=0,H=.94,at=(.44,.80),fov=30,roll=0),1771:dict(P=G(.10,0,az,o)[:2]+(.0*KS,),H=.94,at=(.44,.80),az=az+4),1795:dict(P=G(.50,0,az,o)[:2]+(.0*KS,),H=.90,at=(.46,.80),az=az+12)}); S.meta={}; focus(S,G(0,0,az,o)[:2]+(.3*KS,),.9)
def s73(S):
    street(S,lit=None,left=False); az=90; o=(-.6,7.6); truck(S,lambda f:(-5.35,TY+.04),bob=0,spin=0); j,_=props.jar(S.col)
    h=S.actor('hero',{1796:P(HS,JAR,pos=G(.15,.35,az,o),yaw=30-az,hL=(.20,-.22,.92),eL=(1,.6,-.4),head=(4,0,4))}); hold(S,j,h,yaw=-az,k=.86)
    q=S.actor('old',fn=lambda f:P(walk((f-1790)/32,stride=.42,lift=.08,arm=.2),pos=G(.42+.012*(f-1796),-.1,az,o),yaw=62-az,hL=('c',.10,-.44,.80),hR=(-.22,-.08,.74),eye='calm',mouth='line')); bag_seen(S,q,{1796:(.655,.527,.085,26),1800:(.657,.527,.085,26)},.0)
    ride(S,lambda f:P(pos=G(2.02+.004*(f-1796),.2,az,o),yaw=112-az))
    S.camera({1796:dict(P=G(0,0,az,o)[:2]+(1.0*KS,),az=az,el=-1,H=3.35,at=(.50,.57),fov=30,roll=0),1800:dict(H=3.33)}); S.meta={}; focus(S,lambda f:tuple(q.pt('head')),.45)
