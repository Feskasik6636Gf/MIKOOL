"""Spectators of the flying grandstand: flat paper cut-outs that always face the camera (round head, flat hat, tube arms and legs, pill shoes).
Units of a drawing: head radii, origin at the hip, x to the right of the picture, y up."""
import bpy, math
from mathutils import Vector as V
from toon import emit
OUT='#17121F'; SKIN='#302C36'; LEG='#241F33'; CREAM='#FFF0C8'; DARK='#14101A'
# top colour, hat (kind, colour), extras
LOOK=[dict(top='#E2592C',hat=('band','#E8643A'),zip=1),dict(top='#F6AE30',pocket=1),dict(top='#8E62CF',hat=('beanie','#C24A60'),cup=1),dict(top='#17BFA4',hat=('bandana','#17BFA4'),zip=1,pocket=1),dict(top='#F87593',hat=('cap','#F2B95A')),dict(top='#EF8A2E',pocket=1,phone=1),dict(top='#3F95E0',hat=('band','#4E9DE8'),zip=1)]
GREY=[dict(top='#6E6488',hat=('band','#7E7494'),zip=1),dict(top='#4E5F8E',hat=('cap','#C99A55'),pocket=1),dict(top='#3F8088',phone=1,zip=1),dict(top='#8A3A55',hat=('band','#A04560'),zip=1),dict(top='#5A5C80',hat=('band','#5E6A94')),dict(top='#4E4460',pocket=1),dict(top='#5C6A96',hat=('beanie','#A8405A'),pocket=1)]
# head offset x, lean of the chest, elbows and hands (left of the picture first), eye, mouth, foot spread
POSE=[dict(h=(0,0),eL=(-1.25,1.45),wL=(-1.02,2.45),eR=(1.25,1.45),wR=(1.02,2.45),mouth='line'),dict(h=(0,0),eL=(-1.12,.95),wL=(-.92,.05),eR=(1.12,.95),wR=(.98,.05),mouth='line'),dict(h=(0,0),eL=(-1.42,.25),wL=(-.45,.55),eR=(.80,.45),wR=(.52,1.55),mouth='line'),
      dict(h=(.55,-.12),lean=.75,eL=(-.62,1.0),wL=(-1.0,.25),eR=(1.10,1.0),wR=(1.35,1.55),mouth='oh'),dict(h=(-.18,.08),lean=-.12,eL=(-1.25,1.25),wL=(-.95,1.35),eR=(1.05,.95),wR=(1.10,.15),mouth='line'),dict(h=(0,0),eL=(-1.28,1.72),wL=(-1.10,2.62),eR=(1.22,1.35),wR=(.98,2.05),mouth='oh'),dict(h=(.08,.05),lean=.06,eL=(-1.32,2.0),wL=(-.98,2.95),eR=(1.25,2.0),wR=(.98,3.0),mouth='oh')]
def lerp(a,b,t): return tuple(x+(y-x)*t for x,y in zip(a,b))
class Pen:
    def __init__(s): s.v=[];s.f=[];s.m=[];s.z=0;s.mats=[];s.ix={}
    def mat(s,c):
        if c not in s.ix: s.ix[c]=len(s.mats); s.mats.append(emit('cut_'+c,c))
        return s.ix[c]
    def poly(s,P,c): n=len(s.v); s.z+=1; s.v+=[(x,y,s.z) for x,y in P]; s.f.append(tuple(range(n,n+len(P)))); s.m.append(s.mat(c))
    def disc(s,x,y,rx,ry=None,c=SKIN,rot=0,n=40):
        ry=ry or rx; a=math.cos(rot),math.sin(rot); s.poly([(x+rx*math.cos(t)*a[0]-ry*math.sin(t)*a[1],y+rx*math.cos(t)*a[1]+ry*math.sin(t)*a[0]) for t in [2*math.pi*k/n for k in range(n)]],c)
    def cap(s,p,q,w,c):
        a=math.atan2(q[1]-p[1],q[0]-p[0]); H=[a+math.pi/2+math.pi*k/9 for k in range(10)]; K=[a-math.pi/2+math.pi*k/9 for k in range(10)]; s.poly([(p[0]+w*math.cos(t),p[1]+w*math.sin(t)) for t in H]+[(q[0]+w*math.cos(t),q[1]+w*math.sin(t)) for t in K],c)
    def tube(s,P,w,c,o=.075):
        for g,k in((o,OUT),(0,c)):
            for a,b in zip(P,P[1:]): s.cap(a,b,w+g,k)
    def line(s,P,w,c): [s.cap(a,b,w,c) for a,b in zip(P,P[1:])]
    def shape(s,P,c,o=.075):
        cx=sum(x for x,_ in P)/len(P); cy=sum(y for _,y in P)/len(P); L=[(P[i],P[(i+1)%len(P)]) for i in range(len(P))]; [s.cap(a,b,o,OUT) for a,b in L]; s.poly(P,c)
def draw(p,L,q):
    """one spectator; q: pose with every number already mixed for the frame"""
    back=q.get('back'); hx,hy=q['h']; le=q.get('lean',0); T=L['top']; f0,f1=q.get('feet',((-.55,-1.85),(.62,-1.85)))
    for x0,(fx,fy),r in((-.42,f0,q.get('fr',(.6,-.5))[0]),(.42,f1,q.get('fr',(.6,-.5))[1])):
        if back: continue
        k=q['knee'][0 if x0<0 else 1] if 'knee' in q else (x0*.6+.45*fx,-.55); p.tube([(x0,.05),k,(fx,fy)],.24,LEG); d=(math.cos(r)*.28,math.sin(r)*.28); p.tube([(fx-d[0],fy-.05-d[1]),(fx+d[0],fy-.05+d[1])],.19,CREAM); p.cap((fx-d[0]*.8,fy-.05-d[1]*.8),(fx+d[0]*.8,fy-.05+d[1]*.8),.075,T)
    if back:   # only the head shows above the seats, with a sliver of the top under it
        hc=(q['h'][0],3.0+q['h'][1]); p.disc(hc[0],hc[1]-.16,.93,c=T,n=48); p.disc(*hc,1.075,c=OUT,n=56); p.disc(*hc,1.0,c='#38323F',n=56)
        if L.get('hat'):
            k,c=L['hat']; x,y=hc
            if k=='beanie': p.disc(x-.05,y+.78,.24,.22,c)
            else: p.line([(x-.36,y+.52),(x+.36,y+.42)],.17,c)
        return
    B=[(-.78,-.02),(-.79,1.62),(-.62,1.82),(.62,1.82),(.79,1.62),(.78,-.02)]; B=[(x+le*max(0,y)/1.8,y) for x,y in B]; p.shape(B,T); at=lambda x,y:(x+le*y/1.8,y)
    if not back:
        if L.get('zip'): p.line([at(0,.1),at(0,1.7)],.025,CREAM)
        p.line([at(-.20,1.72),at(-.22,1.22)],.032,CREAM); p.line([at(.20,1.72),at(.18,1.22)],.032,CREAM)
        if L.get('pocket'): p.line([at(-.42,.52),at(.42,.52)],.03,'#8E4A44')
    hc=(hx,3.0+hy); arms=[]
    for sd,e,w in((-1,q['eL'],q['wL']),(1,q['eR'],q['wR'])): arms.append((at(sd*.66,1.55),e,w))
    p.disc(*hc,1.075,c=OUT,n=56); p.disc(*hc,1.0,c=SKIN,n=56)
    if not back:
        dx,dy=q.get('look',(0,0)); fx,fy=hc[0]+q.get('face',(0,0))[0],hc[1]+q.get('face',(0,0))[1]
        for sd in(-1,1):
            ex,ey=fx+sd*.38,fy+.02
            if q['eye']=='wide': p.disc(ex,ey,.25,.18,CREAM,n=24); p.disc(ex+dx*.10,ey+dy*.06,.095,.10,DARK,n=16)
            else: p.line([(ex-.17,ey-.02),(ex,ey+.09),(ex+.17,ey-.02)],.035,CREAM)
            if q['eye']!='wide' or q.get('blush'): p.line([(ex-.13+sd*.06,ey-.30),(ex+.13+sd*.06,ey-.30)],.035,'#7A3A4A')
        mo=q['mouth']
        if mo=='oh': p.disc(fx+.04,fy-.45,.12,.19,DARK,n=20)
        elif mo=='line': p.line([(fx-.16,fy-.45),(fx+.16,fy-.43)],.035,DARK)
        else: p.line([(fx+.26*math.cos(t),fy-.36+.18*math.sin(t)) for t in [math.pi+math.pi*k/8 for k in range(9)]],.045,CREAM)
    if L.get('hat'):
        k,c=L['hat']; x,y=hc; t=-.04 if k!='cap' else .13; R=lambda a,b:(x+a*math.cos(t)-b*math.sin(t),y+a*math.sin(t)+b*math.cos(t))
        if k=='beanie': p.disc(*R(-.35,1.06),.27,.24,OUT); p.disc(*R(-.35,1.06),.22,.19,c); p.line([R(-.86,.62),R(.86,.62)],.23,OUT); p.line([R(-.86,.62),R(.86,.62)],.17,c)
        elif k=='bandana': p.shape([R(-1.32,.30),R(-.78,.70),R(-.80,.42)],c,.04); p.line([R(-.80,.62),R(.82,.62)],.16,c); p.line([R(-.62,.66),R(.72,.66)],.02,CREAM)
        elif k=='band': p.line([R(-.66,.70),R(.66,.70)],.16,c); p.line([R(-.5,.74),R(.5,.74)],.02,CREAM)
        else: p.poly([R(-.66,.72),R(.62,.72),R(.62,.92),R(-.66,.92)],c)
    if L.get('cup') and not back:
        x,y=q['wL'][0]+.25,q['wL'][1]+.05; p.shape([(x-.52,y+.60),(x+.56,y+.60),(x+.40,y-.55),(x-.36,y-.55)],'#E5443C',.05); p.poly([(x-.50,y+.48),(x+.54,y+.48),(x+.49,y+.02),(x-.45,y+.02)],CREAM); p.shape([(x-.60,y+.62),(x+.64,y+.62),(x+.62,y+.78),(x-.58,y+.78)],'#F4F0E8',.04); p.line([(x+.10,y+.8),(x+.04,y+1.05),(x-.18,y+1.12)],.055,'#F2B53A')
    if L.get('phone') and not back: x,y=q['wR'][0]+.10,q['wR'][1]+.45; p.shape([(x-.21,y-.42),(x+.21,y-.42),(x+.21,y+.40),(x-.21,y+.40)],DARK,.05); p.poly([(x-.17,y-.30),(x+.17,y-.30),(x+.17,y+.20),(x-.17,y+.20)],'#7FD4F4'); p.disc(x-.06,y+.10,.05,c='#E8404A',n=12)
    for s0,e,w in arms:
        d=V((w[0]-e[0],w[1]-e[1])); d=d.normalized() if d.length>.01 else V((0,1)); c1=(w[0]-d[0]*.28,w[1]-d[1]*.28); p.tube([s0,e,c1],.20,T); p.disc(w[0],w[1],.235,c=OUT,n=24); p.disc(w[0],w[1],.185,c=DARK,n=24)
class Fan:
    """k: seat number; place: matrix of the row, x and height of the seat in the row's space"""
    def __init__(s,col,name,look,pose,row,x,r=.29,zs=.53,seed=0,fy=-.02):
        s.look,s.base,s.row,s.x,s.r,s.zs,s.seed,s.fy=look,pose,row,x,r,zs,seed,fy; me=bpy.data.meshes.new(name); s.o=bpy.data.objects.new(name,me); s.o.pass_index=201; s.o.visible_glossy=True; col.objects.link(s.o)
    def update(s,f,eye,mod={}):
        w=lambda T,j=0:math.sin(2*math.pi*f/T+s.seed*1.7+j); q=dict(s.base); q.setdefault('eye','wide'); q.update(mod); bob=.04*w(17); q['h']=(q['h'][0]+.05*w(23,1),q['h'][1]+bob); q['look']=q.get('look',(.9*w(61),.6*w(47,2))); q['face']=q.get('face',(.16*w(53,1),.08*w(37)))
        for a in('eL','eR','wL','wR'): q[a]=(q[a][0]+.04*w(19,ord(a[1])),q[a][1]+.05*w(21,ord(a[0])))
        M=s.row.matrix_basis if s.row.parent is None else s.row.parent.matrix_basis@s.row.matrix_basis; sc=M.to_scale().x; B=M@V((s.x,s.fy,s.zs)); up=(M.to_3x3()@V((0,0,1))).normalized(); n=(V(eye)-B); D=n.length; n/=D; front=n.dot((M.to_3x3()@V((0,-1,0))).normalized())>0; q['back']=not front; u=(up-n*up.dot(n)).normalized(); rt=u.cross(n)
        if not front:
            for a,b in(('eL','eR'),('wL','wR')): q[a],q[b]=(-q[b][0],q[b][1]),(-q[a][0],q[a][1])
            q['h']=(-q['h'][0],q['h'][1])
        pu=min(.75,D*.25) if front else min(1.0,D*.25); k=s.r*sc*(D-pu)/D; B=B+n*pu
        if front and 'feet' not in q:   # the shoes stand on the deck half a metre in front of the seat
            E=V(eye); g=lambda x,y,z:(lambda d:(lambda Q:(Q.dot(rt)/k,Q.dot(u)/k))(E+d*((B-E).dot(n)/d.dot(n))-B))(M@V((s.x+x,s.fy+y,z))-E); c=s.r/.29; F=[g(x*c,-.50*c,.136) for x in(-.16,.26)]; T=[g((x+w_)*c,-.74*c,.08) for x,w_ in((-.16,-.07),(.26,.09))]; q['feet']=tuple(F); q['knee']=tuple(g(x*c,-.40*c,.45) for x in(-.18,.24)); q['fr']=tuple(math.atan2(t[1]-h[1],t[0]-h[0]) for h,t in zip(F,T))
        p=Pen(); draw(p,s.look,q); me=s.o.data; me.clear_geometry(); me.from_pydata([tuple(B+(rt*x+u*y)*k+n*(z*.0016*k/.3)) for x,y,z in p.v],[],p.f); me.materials.clear(); [me.materials.append(m) for m in p.mats]; me.polygons.foreach_set('material_index',p.m); me.update()
