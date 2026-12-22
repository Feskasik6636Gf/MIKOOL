"""Sunset street. Runs along Y, truck comes from +Y; shops on the +X side face -X."""
import bpy, math, random
from mathutils import Vector as V, Matrix
import toon, props
from toon import toon as T, emit
from props import Mesh, empty, tx, TEX
from city import *
FX=8.0; CX=3.6
SH=[('CORNER MARKET',-5,10.4,'market',('#3E8F88','#3E8F88')),('FLORA',-15.4,10.4,'flora',('#2F7F78','#E8C8A8')),('HONEY   BAKERY',5.4,10.4,'bakery',('#DDAA88','#2E5E74')),('LUNA  •  RECORDS',15.8,10.4,'records',None),('DAYBREAK  /  COFFEE',26.2,8.4,'cafe',('#DDAA88','#2E5E74')),('NOODLE  BAR',34.6,7.4,'bakery',('#DDAA88','#2E5E74')),('EAT',42,8,'cafe',None),('BLOOM',50,9,'flora',('#2F7F78','#E8C8A8')),('ATLAS',59,9,'cafe',None),('HARBOR',68,10,'bakery',None),('VERDE',-25.8,10.4,'cafe',('#2F7F78','#E8C8A8')),('OAK',-36.2,10.4,'bakery',None)]
def tree(c,x,y,h=4.6,seed=0,day=True):
    rd=random.Random(seed); m=Mesh(); tk=T('trunk','#5A3A50','#9A84B0'); g=[T(f'tr{k}',q,'#8A7AA0',thr=.1) for k,q in enumerate(('#4F7F72','#6B8F72','#3E6A70','#86986C'))]; m.cyl((0,0,0),(0,0,h*.72),.10,tk,8,.06)
    for k in range(11):
        a=rd.random()*6.28; r=rd.uniform(.1,1.05); s=rd.uniform(.55,.95); p=V((math.cos(a)*r,math.sin(a)*r,h*.72+rd.uniform(-.2,1.25))); n=6; ps=[]
        M=Matrix.Rotation(rd.random()*3,3,'Z')@Matrix.Rotation(rd.random()*3,3,'X'); v,f=props.geo.sellipsoid((0,0,0),(s,s,s*.8),1,1,7,5); m.add([p+M@V(q) for q in v],f,g[rd.randrange(4)])
    o=m.obj('tree',c); o.location=(x,y,0); return o
def fruit(c,y,w,kind,parent=None,x=FX-.95):
    m=Mesh(); wd=T('crate','#A8603E','#A07A98'); wl=T('crate2','#8A4A38','#A07A98'); rd=random.Random(int(y*7)); col=T('fr_'+kind,kind,'#A08098',.25)
    for k in range(3): m.box((-.02*k,0,.20+.21*k),(.86,w-.06,.185),wd if k%2 else wl)
    for a in(-w/2+.06,w/2-.06): m.box((-.44,a,.38),(.05,.09,.76),wl)
    for i in range(int(w/.155)):
        for j in range(5): m.ball((-.34+.17*j,-w/2+.10+.155*i,.73+.05*j+rd.uniform(0,.04)),.092,col,8)
    m.box((-.47,0,.60),(.02,.44,.24),emit('tag','#FBF0D8')); o=m.obj('crate',c,parent); o.location=(x,y,0); t=text(rd.choice(('$1.99','99¢','$1.19','$2.49')),.17,emit('ps_ln','#2A1F48'),c,(x-.485,y,.60),(R(90),0,R(-90))); return o
def build(lit=(15,24),mul='#8C7496',near=False,far=True,tint=None):
    c=bpy.data.collections.new('SUNSET'); bpy.context.scene.collection.children.link(c); A={'col':c}
    rd=random.Random(3); dl=lambda x:(1,x)
    road=toon.ground('road_d',TEX+'road_day.png',9,(.30,.92),.025,(.22,2.2,.5),'#E6C8F0',lines=[(0,-3.05,.11,'#F2B45A',None,None),(0,-2.75,.11,'#F2B45A',None,None),(0,2.9,.09,'#E8C0C0',None,None),(0,-8.6,.09,'#E8C0C0',None,None)],dapple=(1.05,(1.7,.75),.535,'#7C5A86',.66),lit=(1,lit[0],lit[1],'#DDA072') if lit else None,mul=mul)
    plane(c,-60,-60,60,190,0,road,'road'); m=Mesh(); wk=toon.ground('walk_d',TEX+'walk_day.png',5,(.10,.70),.03,(.12,2,2),'#E6C8F0',lines=[(1,-40+1.6*k,.03,'#6E4A72',None,None) for k in range(80)] if 0 else [],mul='#D8B4D8'); cb=T('curb_d','#8E6E8C','#A890C0')
    for a,b in((CX,FX+.3),(-13.2,-9.2)): m.quad((a,-60,.14),(b,-60,.14),(b,170,.14),(a,170,.14),wk)
    m.box((CX-.09,55,.07),(.18,230,.145),cb); m.box((-9.2+.09,55,.07),(.18,230,.145),cb); m.obj('walk_d',c,recalc=False)
    g=empty('shops',c); g.location=(FX,0,.12); g.rotation_euler[2]=R(-90)   # local x -> -Y, local -Y -> -X
    for i,(n,y0,w,gl,aw) in enumerate(SH): shop(c,-(y0+w),w,n,'#F0E2A4' if 'LUNA' not in n else '#8FEFF2','ds_'+gl,aw,day=True,fac='fac_day' if i%2 else 'fac_day2',parent=g,H=14)
    m=Mesh(); m.quad((FX-.06,-2.35,.14),(FX-.06,-4.75,.14),(FX-.06,-4.75,3.62),(FX-.06,-2.35,3.62),etx('ds_door')); m.obj('door',c,recalc=False)
    ov=[(5.6,'OPEN'),(24.8,'OPEN')]
    for y,s in ov: m=Mesh(); m.box((0,0,0),(.06,1.05,.46),emit('op_b','#2A2040')); o=m.obj('open',c); o.location=(FX-.20,y+1.0,2.35); text(s,.33,emit('op_t','#F2DDA0'),c,(FX-.24,y+1.0,2.35),(R(90),0,R(-90)))
    for k,(y,w,col) in enumerate(((4.6,1.5,'#C8463A'),(2.9,1.5,'#D9A03E'),(.8,1.5,'#8CA843'),(-.9,1.5,'#DE8C3A'))): fruit(c,y,w,col)
    for k,y in enumerate((14.9,9.6,6.0,1.86,-6.2,-10,-14.4,17.0,21.2,24.9,30,36)): plant(c,FX-.95,y,1.35,k,True)
    m=Mesh(); dg=T('sg_h','#1C4852','#9A90B8'); nb=emit('dneon','#8FE8D0')
    for y,s in((-4.6,'MARKET'),(15.4,'HONEY'),(26.6,'CAFE'),(35,'EAT'),(-15,'FLORA')): m.box((FX-1.75,y,4.75),(1.5,.12,.8),dg); m.box((FX-1.75,y-.07,4.75+.36),(1.45,.02,.04),nb); m.box((FX-1.75,y-.07,4.75-.36),(1.45,.02,.04),nb); text(s,.32,emit('st_#F0E2A4','#F0E2A4',1.1),c,(FX-1.75,y-.075,4.75),(R(90),0,0))
    m.obj('hang',c)
    for y in range(-28,110,9):
        lamp(c,CX+.45,y+2.6,(-1,0),True); lamp(c,-9.7,y+2.6,(1,0),True); 
        if y>12: tree(c,CX+.9,y+7,4.4,y); 
        if y>4: tree(c,-10.3,y+6.4,4.4,y+50)
        if y>14 and y<70: bulbs(c,(CX+.45,y+2.6,5.3),(CX+.45,y+11.6,5.3),.8,12)
        if y%18==8: b=Mesh(); b.box((0,0,0),(.75,.05,1.7),emit('bn_d','#2B4A94')); b.lathe((0,-.03,.35),(0,-1,0),[(0,.2),(.01,.2)],emit('bn_o','#F2A83C'),16); o=b.obj('ban',c); o.location=(CX+.95,y+2.6,4.0)
    m=Mesh(); fn=[emit(f'fence{k}',q) for k,q in enumerate(('#F6C08E','#E89C8E','#F2D0A0'))]
    for k in range(150): m.box((-13.2,-30+k*.9,1.5),(.10,.8,3.0),fn[k%3])
    m.obj('fence',c); f=Mesh()
    for k in range(9): y=-20+k*14; h=11+(k*5)%7; f.quad((-14.5,y,0),(-14.5,y+13.6,0),(-14.5,y+13.6,h),(-14.5,y,h),etx('fac_day2'),((0,0),(1.3,0),(1.3,1),(0,1))); f.box((-15.6,y+6.8,h),(2.4,13.8,.5),T('trim_d','#1F5A62','#8E86B8'))
    f.obj('left',c,recalc=False)
    b=Mesh(); 
    for k in range(16): x=-46+k*6.4; h=rd.uniform(9,24) if abs(x+3)>9 else rd.uniform(5,8); y=118+rd.uniform(0,20); b.box((x,y,h/2),(6.6,8,h),emit(f'far{k%3}',('#D8829A','#E09090','#C87494')[k%3]))
    b.obj('far',c); s=Mesh(); s.quad((-170,185,-6),(170,185,-6),(170,185,110),(-170,185,110),emit('sky_s',tex=TEX+'sky_sunset.png',fogged=False)); s.quad((-90,-60,-6),(-90,185,-6),(-90,185,110),(-90,-60,110),emit('sky_s'),((-.6,0),(.0,0),(.0,1),(-.6,1))); s.obj('sky',c,recalc=False)
    bpy.context.scene.world.node_tree.nodes['Background'].inputs[0].default_value=toon.lin('#C07890'); toon.set_light((-.70,-.35,.62),tint or '#ECEEFF'); toon.set_fog('#F09A8E',16,95,.88); return A
def bridge(c,y=22,h=5.4,right=True):
    m=Mesh(); d=T('br','#5E3E58','#A08AB0'); m.box((-3,y,h+1.6),(26,7,3.2),d); [m.box((x,y,h/2),(1.0,6.4,h),d) for x in((-9.4,5.6) if right else (-9.4,))]; return m.obj('bridge',c)
