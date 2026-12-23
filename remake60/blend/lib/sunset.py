"""Sunset street. Runs along Y, truck comes from +Y; shops on the +X side face -X."""
import bpy, math, random
from mathutils import Vector as V, Matrix
import toon, props
from toon import toon as T, emit
from props import Mesh, empty, tx, TEX
from city import *
FX=8.0; KY=.64; KZ=.153; YA,YB=-3.76,-4.10; LK=-8.45; KS=1.456   # facades, right kerb and its height, the two yellow lines, left kerb, size of the people (scripts/16_sun_fit.py)
# local x runs along the fronts to the right (= -Y); name, left, right, kind, letters (centre, half width, colour), sign, awning colours
SH=[('CORNER MARKET',-4.72,4.62,'market',(-.13,3.09,'#EFE9A8'),'#1D4A5E',('#3E9086',)),('FLORA',4.62,13.7,'flora',(9.12,1.87,'#DDE8A6'),'#1C5852',('#2E857C','#F0B898')),('HONEY   BAKERY',-14.3,-4.72,'bakery',(-9.38,3.0,'#EBC45E'),'#224C6A',('#2C6288','#F0B090')),('LUNA  •  RECORDS',-24.6,-14.3,'records',(-19.4,3.45,'#74E6F2'),'#2A2150',('#8E58CC',)),('DAYBREAK  /  COFFEE',-36.4,-24.6,'cafe',(-30.5,5.0,'#EBC98A'),'#224C6A',('#2C6288','#F0B090')),('NOODLE  BAR',-45.4,-36.4,'bakery',(-41,3.2,'#EBC45E'),'#5A2238',('#C8503C',)),('EAT',-55,-45.4,'cafe',(-50.2,1.5,'#EFE9A8'),'#1C5852',('#2E857C','#F0B898')),('BLOOM',-65,-55,'flora',(-60,2.4,'#DDE8A6'),'#2A2150',('#8E58CC',)),('ATLAS',-75,-65,'cafe',(-70,2.4,'#EBC45E'),'#224C6A',('#2C6288','#F0B090')),('HARBOR',-86,-75,'bakery',(-80,2.8,'#EFE9A8'),'#5A2238',('#C8503C',)),('OAK  BOOKS',13.7,23.2,'records',(18.4,3.0,'#74E6F2'),'#2A2150',('#8E58CC',)),('VERDE',23.2,33,'cafe',(28,2.2,'#EFE9A8'),'#224C6A',('#2C6288','#F0B090'))]
BASE=dict(market='#2A5364',flora='#2E6660',bakery='#2C4A66',records='#2B2352',cafe='#2C4A66'); FRM=dict(market='#26586A',flora='#2E8272',bakery='#28506C',records='#2A2350',cafe='#28506C')
def front(c,g,i,name,x0,x1,kind,let,sgn,awn,plain=False):
    """shop front with depth: brick piers, two glazed door bays, a window bay with a counter, lamps, an awning and the lettering. Local axes of the empty g: x along the street, -y to the road"""
    m=Mesh(); E=lambda n,h,k=1.:emit(n+h,h,k); pil=T('dpil','#38223E','#A08098'); brk=T('dbrk','#9A4C5C','#B08098'); trm=E('dtr','#E9A06A'); bs=T('dbs_'+BASE[kind],BASE[kind],'#8E80B0'); fr=E('dfr',FRM[kind]); wd=T('dwd','#9A5648','#B08098'); w2=E('dwd2','#C07A58'); sg=T('dsg_'+sgn,sgn,'#8E80B0'); nl=E('dnl',let[2],1.08); rd=random.Random(i+5)
    zt=3.30; BK=1.35; L=x1-x0; back=etx('in_'+kind); mk=kind=='market'
    A,B=(x0+.55,x0+.60+.62*L) if mk else (x0+2.35,x0+2.35+.50*L)   # window bay
    # interior: back wall, floor glow, side walls
    m.quad((x0,BK,.3),(x1,BK,.3),(x1,BK,zt+.5),(x0,BK,zt+.5),back,((0,0),(L/9.3,0),(L/9.3,1),(0,1))); m.quad((x0,.0,.32),(x1,.0,.32),(x1,BK,.32),(x0,BK,.32),E('dfl','#8A5A60')); m.quad((x0,BK,zt+.45),(x1,BK,zt+.45),(x1,-.1,zt+.45),(x0,-.1,zt+.45),E('dcl','#5A4058'))
    # window bay: base, counter with goods, transom, posts
    m.box(((A+B)/2,-.02,.54),(B-A,.34,1.08),bs); m.box(((A+B)/2,.18,1.13),(B-A,.80,.10),wd); m.box(((A+B)/2,-.23,1.13),(B-A,.03,.10),w2)
    if not mk: m.box(((A+B)/2,-.02,2.93),(B-A,.10,.09),pil); m.box(((A+B)/2,-.02,zt+.05),(B-A,.12,.12),pil)
    np=2
    for k in range(1,np+1): x=A+(B-A)*k/(np+1); m.box((x,-.05,(1.1+(zt if mk else 2.95))/2),(.12,.12,(zt if mk else 2.95)-1.1),fr)
    # posts with the orange edge, piers
    for x in(A-.20,B+.20): m.box((x,-.13,zt/2),(.36,.40,zt),pil); m.box((x+(.21 if x<A else -.21),-.30,zt/2),(.05,.05,zt),trm)
    for x in(x0+.05,): m.box((x,-.10,zt/2+.2),(.55,.52,zt+.4),brk); m.box((x+.36,-.10,zt/2),(.20,.40,zt),pil)
    m.box((x1-.36,-.10,zt/2),(.20,.40,zt),pil)
    if mk:   # recessed brick entrance with a door on its right side
        U,W=B+.42,x1-.50; m.quad((U,1.0,.0),(W,1.0,.0),(W,1.0,zt+.4),(U,1.0,zt+.4),etx('ds_brick'),((0,0),(.9,0),(.9,1.6),(0,1.6))); m.quad((U,-.3,.012),(W,-.3,.012),(W,1.0,.012),(U,1.0,.012),E('dth','#E09A78')); m.box((U-.02,.42,zt/2),(.16,1.1,zt),pil); m.box((U+.10,-.12,zt/2),(.05,.05,zt),trm)
        m.box((W-.30,.42,1.65),(.62,.10,3.3),T('ddoor','#1F4C5E','#8E80B0')); m.box((W-.30,.36,1.75),(.42,.02,2.2),E('dgl','#86746E')); m.box((W-.62,.36,zt/2),(.05,.05,zt),trm); m.box((W+.02,.36,zt/2),(.05,.05,zt),trm)
        m.box(((A+B)/2+.4,.47,3.22),(L-1.2,.05,.055),E('dlit','#FFF0B8',1.15)); m.box(((A+B)/2,.02,1.24),(B-A,.03,.035),E('dlit2','#E8C25E')); m.box(((A+B)/2,-.30,1.02),(B-A,.03,.03),E('dlit2','#E8C25E'))
        gx=B-1.0; gm=E('dfg','#5FA0A6'); m.box((gx,.36,1.45),(1.7,.03,.50),E('dfg2','#9DB8AE')); [m.box((gx,.32,z),(1.75,.06,.07),fr) for z in(1.20,1.74,2.95)]; [m.box((gx+q,.32,2.08),(.07,.06,1.8),fr) for q in(-.87,.87)]; m.box((gx,.28,1.79),(1.75,.03,.03),E('dlit2','#E8C25E'))
        x=A+.12; q=0
        while x<B-.1:   # jars on the counter: red, green, orange
            h_=('#C8453C','#7E9A3E','#E89A3A')[min(2,int((x-A)/(B-A)*2.6))]
            for r_ in(0,.24): m.lathe((x+.10*(r_>0),.12+r_,1.18),(0,0,1),[(0,.115),(.27,.115)],T('dj'+h_,h_,'#A88098'),12); m.lathe((x+.10*(r_>0),.12+r_,1.24),(0,0,1),[(0,.119),(.10,.119)],E('djl','#F0DDB8'),12); m.lathe((x+.10*(r_>0),.12+r_,1.45),(0,0,1),[(0,.12),(.05,.12)],E('djc','#EDB24A'),12)
            x+=.30 if q%5 else .50; q+=1
    else:
        x=A+.35
        while x<B-.35: w_=rd.uniform(.16,.34); h_=rd.uniform(.20,.62); q=rd.choice({'flora':('#2E857C','#F0A05A','#5A4468','#3A2A48'),'records':('#5A3E9A','#E09A6A','#3A2A60','#8E5AC8')}.get(kind,('#2C5A7A','#7E3E50','#4A3658','#A8604A'))); m.box((x,.22,1.18+h_/2),(w_,.24,h_),T('dbk'+q,q,'#A080A8'),bev=.0); x+=w_+(rd.uniform(.02,.06) if rd.random()<.75 else rd.uniform(.3,.6))
        for a,b_,dr in((x0+.50,A-.38,1),(B+.38,x1-.46,0)):   # door bays: low panel, transom, notice
            m.box(((a+b_)/2,.10,.30),(b_-a,.10,.60),bs); m.box(((a+b_)/2,.08,2.93),(b_-a,.08,.09),pil); m.box((a+.20,.03,1.42),(.20,.02,.62),E('dnt','#C8A898'))
        if kind in('bakery','cafe'):
            for x in(A+(.45 if kind=='cafe' else .55),B-.62): m.box((x,.42,2.18),(1.02,.05,1.42),fr); m.quad((x-.47,.39,1.50),(x+.47,.39,1.50),(x+.47,.39,2.85),(x-.47,.39,2.85),etx('specials'))
        if kind=='records':
            for x in(A+1.0,B-1.1): m.lathe((x,.05,2.1),(0,-1,0),[(0,.40),(.03,.40)],T('dvy','#6E4258','#A080A8'),28); m.lathe((x,.015,2.1),(0,-1,0),[(0,.15),(.012,.15)],E('dvc','#5FE0EA'),18); m.lathe((x,-.0,2.1),(0,-1,0),[(0,.05),(.012,.05)],pil,12)
    for k in range(3 if not mk else 4):   # hanging lamps
        x=A+(B-A)*(k+.5)/(3 if not mk else 4); z=2.55 if not mk else 2.72; y=.62; q=E('dlp',FRM[kind]); m.cyl((x,y,z+.2),(x,y,zt+.45),.016,q,6); m.lathe((x,y,z),(0,0,1),[(0,.30),(.05,.29),(.21,.10),(.25,.06),(.25,.0)],q,18); m.lathe((x,y,z-.012),(0,0,1),[(0,0),(0,.27),(.012,.27)],E('dlg','#FFF6C8',1.25),18)
    if not mk:   # light spots of the lamps on the back wall
        for k in range(3):
            for q in(-.42,.42): x=A+(B-A)*(k+.5)/3+q; m.quad((x-.62,.95-.01*k,1.62),(x+.62,.95-.01*k,1.62),(x+.62,.95-.01*k,2.86),(x-.62,.95-.01*k,2.86),emit('dglow_'+('pink' if kind=='records' else 'warm'),tex=TEX+'glow_'+('pink' if kind=='records' else 'warm')+'.png',alpha=True))
    # beam, sign, awning
    m.box(((x0+x1)/2,-.12,zt+.30),(L-.05,.42,.50),pil); z0,z1=3.72,4.72; m.box(((x0+x1)/2,-.24,(z0+z1)/2),(L-.10,.48,z1-z0),sg); [m.box(((x0+x1)/2,-.49,z),(L-.45,.02,.040),nl) for z in(z0+.10,z1-.09)]
    n=max(1,int(L/.46)); dk=lambda c_:'#'+''.join(f'{int(int(c_[k:k+2],16)*.74):02X}' for k in(1,3,5)); W0,W1=x0+.12,x1-.12; n=n if len(awn)>1 else 1
    for k in range(n):
        u,v=W0+(W1-W0)*k/n,W0+(W1-W0)*(k+1)/n; h=awn[k%len(awn)]; m.quad((u,-1.30,3.52),(v,-1.30,3.52),(v,-.48,3.80),(u,-.48,3.80),E('daw',h)); m.quad((u,-1.30,3.24),(v,-1.30,3.24),(v,-1.30,3.52),(u,-1.30,3.52),E('daw',h)); m.quad((u,-1.29,3.24),(u,-.48,3.52),(v,-.48,3.52),(v,-1.29,3.24),E('daw',dk(h)))
    for x in(W0,W1): m.add([(x,-1.30,3.24),(x,-1.30,3.52),(x,-.48,3.80),(x,-.48,3.52)],[[0,1,2,3]],E('daw',dk(awn[0])))
    # upper floors: cornice, tall windows with curtains
    H=15; m.box(((x0+x1)/2,-.16,4.86),(L,.44,.26),T('dcor','#5A3A62','#A080B0')); fw=('fac_day','fac_day2')[i%2]; m.quad((x0,.03,4.95),(x1,.03,4.95),(x1,.03,H),(x0,.03,H),etx(fw),((0,0),(L/12.,0),(L/12.,(H-4.95)/9.8),(0,(H-4.95)/9.8))); m.box(((x0+x1)/2,-.10,H+.12),(L,.5,.34),T('dcor','#5A3A62','#A080B0'))
    o=m.obj('shop_'+name,c,g,recalc=False); t=text(name,.78,nl,c,(let[0],-.505,4.225),(R(90),0,0)); t.parent=g; t.data.align_y='CENTER'; bpy.context.view_layer.update(); k=2*let[1]/max(t.dimensions.x,.01); t.scale=(k,.95,1) if k<1.25 else (1,.95,1)
    if k>=1.25: t.data.space_character=1+(k-1)*1.02*t.dimensions.x/max(1,len(name)-1)/.36; bpy.context.view_layer.update(); t.scale=(2*let[1]/t.dimensions.x,.95,1)
    return o
def tree(c,x,y,h=4.6,seed=0,day=True):
    rd=random.Random(seed); m=Mesh(); tk=T('trunk','#5A3A50','#9A84B0'); g=[T(f'tr{k}',q,'#8A7AA0',thr=.1) for k,q in enumerate(('#4F7F72','#6B8F72','#3E6A70','#86986C'))]; m.cyl((0,0,0),(0,0,h*.72),.10,tk,8,.06)
    for k in range(11):
        a=rd.random()*6.28; r=rd.uniform(.1,1.05); s=rd.uniform(.55,.95); p=V((math.cos(a)*r,math.sin(a)*r,h*.72+rd.uniform(-.2,1.25))); n=6; ps=[]
        M=Matrix.Rotation(rd.random()*3,3,'Z')@Matrix.Rotation(rd.random()*3,3,'X'); v,f=props.geo.sellipsoid((0,0,0),(s,s,s*.8),1,1,7,5); m.add([p+M@V(q) for q in v],f,g[rd.randrange(4)])
    o=m.obj('tree',c); o.location=(x,y,0); return o
def build(lit=(15,24),mul='#8C7496',near=False,far=True,tint=None,lampy=None,skip=(),fog=None,left=True,row=False,trees=None,sky='gold'):
    """lampy: X of the street lamps (default: by the kerb); skip: indices of lamps left out; left False: nothing on the far side (the camera stands there); row: dense row of trees and lamps along the kerb; trees: list of Y instead of the usual ones"""
    c=bpy.data.collections.new('SUNSET'); bpy.context.scene.collection.children.link(c); A={'col':c}; LY=KY+.35 if lampy is None else lampy
    rd=random.Random(3)
    road=toon.ground('road_d',TEX+'road_day.png',9,(.30,.92),.025,(.22,2.2,.5),'#E6C8F0',lines=[(0,YB,.12,'#F2B45A',None,None),(0,YA,.12,'#F2B45A',None,None),(0,KY-.29,.09,'#E8C0C0',None,None),(0,LK+.3,.09,'#E8C0C0',None,None)],dapple=(1.6,(1.9,.70),.535,'#7C5A86',.66),lit=(1,lit[0],lit[1],'#DDA072') if lit else None,mul=mul)
    plane(c,-60,-60,60,190,0,road,'road'); m=Mesh(); wk=toon.ground('walk_d',TEX+'walk_day.png',5,(.10,.70),.03,(.12,2,2),'#E6C8F0',lines=[],mul='#D8B4D8'); cb=T('curb_d','#A48896','#A890B0')
    for a,b in((KY+.13,FX+.3),(-12.6,LK-.30)): m.quad((a,-60,KZ),(b,-60,KZ),(b,170,KZ),(a,170,KZ),wk)
    m.box((KY+.065,55,KZ/2),(.13,230,KZ),cb); m.box((LK-.15,55,KZ/2),(.30,230,KZ),cb); m.obj('walk_d',c,recalc=False)
    g=empty('shops',c); g.location=(FX,0,.0); g.rotation_euler[2]=R(-90)   # local x -> -Y, local -Y -> -X
    for i,q in enumerate(SH): front(c,g,i,*q)
    for x,s_,h in((-12.476,'OPEN','#F2DDA0'),(-22.6,'OPEN','#74E6F2'),(-34.6,'OPEN','#F2DDA0')): m=Mesh(); m.box((0,0,0),(1.10,.05,.44),emit('op_b','#2A2040')); o=m.obj('open',c,g); o.location=(x,-.16,2.24); t=text(s_,.36,emit('op_'+h,h),c,(x,-.20,2.24),(R(90),0,0)); t.parent=g
    for k,(x,col,pr) in enumerate(((-3.64,'#E0503C','$2.49'),(-2.087,'#E0503C','$1.19'),(-.644,'#A9B83E','$1.99'),(.789,'#EE9A34','99¢'))): crate(c,-x,1.50,col,pr)
    for k,x in enumerate((-5.5,-11.3,-16.4,-21.3,-26.8,-33,5.9,12.6,16.5)): plant(c,FX-.80,-x,1.45,k,True)
    q=plant(c,FX-1.05,1.42,1.30,3,True)
    m=Mesh(); dg=T('sg_h','#1C4852','#9A90B8'); nb=emit('dneon2','#E6F0A0',1.1)
    for x,s_ in((4.35,'MARKET'),(-5.1,'HONEY'),(-25.2,'CAFE'),(-37,'EAT'),(13.4,'FLORA')):
        m.box((FX-1.75,-x,4.75),(1.55,.12,1.0),dg); [m.box((FX-1.75,-x+q,4.75+z),(1.42,.02,.045),nb) for z in(.42,-.42) for q in(-.07,.07)]; [m.box((FX-1.75+z,-x+q,4.75),(.045,.02,.86),nb) for z in(.69,-.69) for q in(-.07,.07)]; m.cyl((FX-.4,-x,5.35),(FX-2.3,-x,5.35),.03,dg,6)
        for q,yw in((-.08,0),(.08,180)): t=text(s_,.34,nb,c,(FX-1.75,-x+q,4.75),(R(90),0,R(yw))); bpy.context.view_layer.update(); k=1.2/max(1.2,t.dimensions.x); t.scale=(k,k*1.1,1)
    m.obj('hang',c)
    for i,y in enumerate((-31.2,-19.8,-8.6,10.5,21.4,32.3,43.2,54.1,65,76,87,98,109)):
        if i not in skip: lamp(c,LY,y,(-1,0),True,h=6.4)
        if i>1 and i not in skip: b=Mesh(); b.box((0,0,0),(.80,.05,1.9),emit('bn_d','#2B3F94')); b.lathe((0,-.03,.45),(0,-1,0),[(0,.24),(.01,.24)],emit('bn_o','#F2A83C'),16); [b.box((-.02,-.03,-.10-.16*k),(.42,.012,.05),emit('bn_w','#C8D4F0')) for k in range(3)]; o=b.obj('ban',c); o.location=(LY-.50,y,4.7)
        if y>9 and trees is None: tree(c,KY+1.2,y+5.4,5.2,i); y>20 and tree(c,KY+1.4,y+8.0,4.6,i+20)
        if y>20 and y<80: bulbs(c,(LY,y,6.2),(LY,y+10.9,6.2),1.1,14)
    for i,y in enumerate(trees or ()): tree(c,KY+1.5,y,5.4,i+3)
    for i in range(22 if row else 0): y=-7.5+i*3.7; tree(c,KY+1.0+.5*(i%2),y,5.6+.5*(i%3),i+90); lamp(c,KY+.45,y+1.7,(-1,0),True,h=6.0); q=Mesh(); [q.cyl((KY+1.6+1.1*k,y+.9*k,0),(KY+1.6+1.1*k,y+.9*k,4.2),.09,T('trunk','#5A3A50','#9A84B0'),7) for k in range(3)]; q.obj('row',c)
    for i in range(18 if left else 0): y=-34+i*7.4; lamp(c,LK-.45,y,(1,0),True,h=3.9); tree(c,LK-1.0,y+3.6,2.9,i+50)
    # far side: glowing fence under a pink canopy, then house walls in the evening haze
    m=Mesh(); fn=[emit(f'fence{k}',q) for k,q in enumerate(('#F6C08E','#C9809C','#F2D0A0','#E89C8E','#9A6E9A'))]
    for k in range(260): m.box((-12.6,-46+k*.55,1.25),(.10,.52,2.5),fn[(k*7+k//5)%5])
    m.box((-12.1,30,2.72),(1.3,152,.34),emit('fcan','#E8848E')); m.box((-12.5,30,.2),(.3,152,.4),emit('fbase','#7E4668')); left and m.obj('fence',c); f=Mesh(); fa=emit('left_w','#B4586E'); fb=emit('left_w2','#9A4A6A'); fl=emit('left_l','#F2B890')
    for k in range(13):
        y=-48+k*13.6; h=17+(k*5)%8; f.box((-17,y+6.8,h/2),(6.6,13.5,h),fa if k%2 else fb)
        for a in range(7):
            for b_ in range(int(h/2.1)-1): rd.random()<.30 and f.box((-13.68,y+1.2+a*1.75,3.9+b_*2.1),(.04,.30,.95),fl)
    if left: f.obj('left',c)
    b=Mesh()
    for k in range(16): x=-46+k*6.4; h=rd.uniform(9,24) if abs(x+3)>9 else rd.uniform(6,11); y=118+rd.uniform(0,20); b.box((x,y,h/2),(6.6,8,h),emit(f'far{k%3}',('#B86E94','#C87C94','#A86490')[k%3])); [rd.random()<.5 and b.box((x+rd.uniform(-2,2),y-4.05,rd.uniform(3,h-1)),(1.1,.05,1.5),emit('farl',('#E8A8A0'))) for _ in range(3)]
    b.obj('far',c); s=Mesh(); s.quad((-170,185,-6),(170,185,-6),(170,185,110),(-170,185,110),emit('sky_s',tex=TEX+f'sky_{sky}.png',fogged=False)); s.quad((-90,-60,-6),(-90,185,-6),(-90,185,110),(-90,-60,110),emit('sky_s'),((-.6,0),(.0,0),(.0,1),(-.6,1))); s.obj('sky',c,recalc=False)
    bpy.context.scene.world.node_tree.nodes['Background'].inputs[0].default_value=toon.lin('#C07890'); toon.set_light((-.70,-.35,.62),tint or '#ECEEFF'); toon.set_fog(*(fog or ('#F09A8E',16,95,.88))); return A
def crate(c,y,w,kind,price):
    """plank crate with fruit and a big price tag"""
    m=Mesh(); wd=T('crate','#C0673E','#A07A98'); wl=T('crate2','#9A4E38','#A07A98'); rd=random.Random(int(y*7)); col=T('fr_'+kind,kind,'#A08098',.25)
    for k in range(3): m.box((0,0,.14+.235*k),(.90,w-.05,.215),wd if k%2 else wl)
    for a in(-w/2+.07,w/2-.07): m.box((-.455,a,.38),(.05,.11,.78),wd)
    for i in range(int(w/.20)):
        for j in range(4): m.ball((-.33+.21*j,-w/2+.13+.198*i+.05*(j%2),.80+.045*j+rd.uniform(0,.05)),.118,col,8)
    m.box((-.50,0,.62),(.03,.58,.28),emit('tag','#FBF0D8')); o=m.obj('crate',c); o.location=(FX-.90+.02,y,KZ-.02); t=text(price,.235,emit('ps_ln','#2A1F48'),c,(FX-.88-.53,y,.62+KZ-.02),(R(90),0,R(-90))); return o
def bridge(c,y=6.6,h=6.2):
    """railway bridge across the street with braced posts on the right pavement"""
    m=Mesh(); d=T('br','#4A2C48','#A08AB0'); r=T('br2','#6A4062','#A08AB0'); m.box((-3,y,h+.85),(40,5.5,1.7),d); m.box((-3,y-2.78,h+1.62),(40,.10,.16),r)
    for x in(3.4,6.6): m.box((x,y-1.8,h/2),(.80,.80,h),d); m.poly([(x-.4,y-2.1,h-1.6),(x-.4,y-2.1,h-2.1),(x-2.0,y-2.1,h),(x-1.4,y-2.1,h)],(0,.35,0),d)
    for k in range(34): m.box((-22+k*1.2,y-2.7,h+2.2),(.09,.09,1.1),d)
    m.box((-3,y-2.7,h+2.75),(40,.10,.12),d); return m.obj('bridge',c)
