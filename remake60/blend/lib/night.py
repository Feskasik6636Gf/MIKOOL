"""Night street. Runs along X, everything stands on the +Y side: arena (x>40), 3 walls, parking, bus stop at x=0, crossing, shops to x=-85."""
import bpy, math, random
from mathutils import Vector as V, Matrix, Euler
import toon, props, arena
from toon import toon as T, emit
from props import Mesh, empty, tx, TEX
from city import *
FY=8.5; CURB=5.75; HT=(13.5,13.5,8.6,8.2,12.4,9.0,13.5)
def cbox(m,p,s,kind,line=0):
    """block with its own light, middle and dark faces, so that tumbling pieces stay readable"""
    c={'p':('#847EA6','#675F8E','#504979','#403A64'),'d':('#7A749C','#5E5784','#494271','#3B355C'),'#E58A34':('#F2B27C','#DD9054','#B66C40','#8E5238'),'#46B4DC':('#9AE4F2','#54B6D4','#3288AE','#28688E')}[kind]; e=[emit('cb_'+x,x) for x in c]; X,Y,Z=[q/2 for q in s]; v=[V(p)+V((a*X,b*Y,d*Z)) for a in(-1,1) for b in(-1,1) for d in(-1,1)]
    for q,mt in(((0,4,5,1),e[1]),((6,2,3,7),e[1]),((1,5,7,3),e[0]),((0,2,6,4),e[3]),((2,0,1,3),e[2]),((4,6,7,5),e[2])): m.quad(*[v[t] for t in q],mt)
    if line:
        for g in(-1,1): z=Z*(line-.5)*1.4; a=V(p)+V((0,g*(Y+.004),z)); m.quad(a+V((-X,0,-.012)),a+V((X,0,-.012)),a+V((X,0,.012)),a+V((-X,0,.012)),e[3]); a=V(p)+V((g*(X+.004),0,z)); m.quad(a+V((0,-Y,-.012)),a+V((0,Y,-.012)),a+V((0,Y,.012)),a+V((0,-Y,.012)),e[3])
SH=[('24 MART','#FFE9B0','ns_amber',('#8E3F5E','#EADFD0'),'#FFD98A'),('VINYL','#7FD8F2','ns_blue',None,'#62D2F0'),('ARCADE','#FFD79A','ns_blue',('#2E4C78','#D8D4E4'),'#F0A070'),('MOON CAFE','#FF9E72','ns_warm',('#8E3F5E','#EADFD0'),'#FF9E72'),('MARKET','#7FEBD0','ns_teal',None,'#62E0C4'),('NIGHT OWL','#FFE2A0','ns_warm',('#3C4C86','#E6DCC8'),'#FFD98A'),('METRO','#BFE0FF','ns_blue',('#3C4C86','#E6DCC8'),'#8FC8FF')]
def build(walls=(1,1,1),stand=True,shops=True,lot=True,stop=True,front=()):
    c=bpy.data.collections.new('NIGHT'); bpy.context.scene.collection.children.link(c); A={'col':c}
    road=toon.ground('road_n',TEX+'road_night.png',9,(.16,.74),.085,(.34,.40,5.0),'#C8C0F0',lines=[(1,.434,.085,'#E8925E',None,None),(1,.596,.085,'#E8925E',None,None)]+[(0,-19.6+k*.92,.46,'#8A7FB4',None,(-4.2,5.2)) for k in range(10)]+[(0,3.7+3.0*k,.10,'#A79CCB',None,(3.6,9)) for k in range(6)])
    plane(c,-140,-40,90,60,0,road,'road')
    m=Mesh(); wk=toon.ground('walk_n',TEX+'walk_night.png',6,(.06,.45),.10,(.4,2,2),'#C8C0F0'); cb=T('curb','#7A6E9C','#8E86B8'); yl=emit('curb_y','#B98A3C'); m.quad((-140,CURB,.14),(-6.4,CURB,.14),(-6.4,FY+.2,.14),(-140,FY+.2,.14),wk); m.box((-73.2,CURB-.08,.07),(133.6,.16,.14),cb); [m.box((-13-9.1*k,CURB-.085,.075),(3.0,.17,.145),yl) for k in range(9)]; m.obj('walk',c,recalc=False)
    if shops:
        g=empty('shops',c); g.location=(0,FY,.18)
        for i,(n,sc,gl,aw,bd) in enumerate(SH): shop(c,-9.6-10.6*(i+1),10.6,n,sc,gl,aw,bd,parent=g,H=HT[i])
        rd=random.Random(5); ps=(('#F2B04A','#8FE8F0'),('#A0405E','#FFE9B0'),('#3F7FB8','#FFE9A0'),('#F2B04A','#8FE8F0'),('#A0405E','#FFE9B0'))
        for i in range(8):
            x=-9.6-10.6*i; poster(c,x-1.31,FY-.42,2.01,ps[i%5]); poster(c,x+1.31,FY-.42,2.01,ps[(i+2)%5]) if i else None; plant(c,x-1.45,FY-1.1,1.25,i); plant(c,x+1.5,FY-1.0,1.1,i+20) if i else None
            lamp(c,x+3.6,CURB+.30); b=Mesh(); b.box((0,-.75,0),(.05,.85,2.0),emit('bnr','#A8304C')); q=b.obj('banner',c); q.location=(x+.1,FY-.1,5.9)
            bulbs(c,(x-10.6,FY-.6,6.6),(x,CURB+.5,6.4),.7,16); bulbs(c,(x-10.6,CURB+.5,6.4),(x,FY-.6,6.6),.8,16)
        for x in(-26,-47,-63.5,-71): board(c,x,FY-1.3)
        for x in(-24,-44.5,-55,-66.3,-76): hydrant(c,x,CURB+.9)
        for x in(-34,-52,-68.5): bench(c,x,FY-1.4)
        for k,(x,y,w,h) in enumerate(((-93,14,14,40),(-98,-4,18,52),(-95,-24,16,34),(-30,40,30,34),(-62,44,28,30))): tower(c,x,y,w,14,h,k%3)
        tlight(c,-16.8,4.48); tlight(c,-60.0,CURB+.25)
    if lot:
        cols=[('#8E95C8',5.2),('#23285A',8.2),('#D9A13A',11.2),('#2F55B8',14.2),('#8E95C8',17.2),('#7E86C0',20.35),('#2F55B8',22.65),('#B8385A',25.75),('#23285A',28.05),('#D9A13A',31.4)]
        A['cars']=[]
        for i,(cc,cx) in enumerate(cols): o=props.car(c,cc,f'car{i}'); o.location=(cx,5.6,0); A['cars'].append(o)
        for k,(x,y,w,h) in enumerate(((2,30,17,44),(20,27,16,38),(37,32,17,50),(56,30,18,40))): tower(c,x,y,w,12,h,k%3)
        lamp(c,8,6.2); lamp(c,24,6.2); far_crowd(c)
        for x in(13.6,33.4): m=Mesh(); m.box((0,0,2.2),(.5,.5,4.4),T('col_n','#3F3A6C','#8E86B8')); m.box((0,0,3.2),(.53,.53,.5),emit('cyb','#57C4E8')); o=m.obj('pil',c); o.location=(x,12.2,0)
    if stop: A['stop']=busstop(c)
    A['walls']=[wall(c,x,i) if walls[i] else None for i,x in enumerate((29.6,24.2,18.8))]
    if stand: A['stand']=grandstand(c)
    for x,y in front: bollard(c,x,y)
    sky(c); toon.set_light((-.35,-.75,.55),'#DCD2F6'); toon.set_fog('#2A2458',30,150,.45); return A
def sky(c,col='#120E2C'):
    s=bpy.context.scene; s.world.node_tree.nodes['Background'].inputs[0].default_value=toon.lin(col); rd=random.Random(2); vs=[];fs=[]
    for _ in range(140): a=rd.random()*6.28; e=rd.uniform(.25,1.3); p=V((math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e)))*260; u=p.orthogonal().normalized()*rd.uniform(.25,.5); w=u.cross(p.normalized()); n=len(vs); vs+=[p-u,p-w,p+u,p+w]; fs.append((n,n+1,n+2,n+3))
    me=bpy.data.meshes.new('st'); me.from_pydata(vs,[],fs); me.materials.append(emit('star','#DCE4FF',fogged=False)); c.objects.link(bpy.data.objects.new('stars_n',me))
def far_crowd(c):
    """pieces of the arena bowl behind the lot"""
    g=empty('bowl',c); g.location=(62,2,0); cm=arena.crowd_mat() if 'crowd' not in bpy.data.materials else bpy.data.materials['crowd']
    for i in range(4):
        r0=21+i*4.6; z0=6.5+i*3.6
        for a0,a1 in((118,172),(176,205)): o=arena.grid(f'fb{i}{a0}',[(r0,z0),(r0+4.4,z0+2.7)],cm,c,n=16,u=-1.4,a0=a0,a1=a1,v=[.2*i,.2*i+.62]); o.parent=g
        o=arena.grid(f'ff{i}',[(r0+4.3,z0+2.6),(r0+4.3,z0+3.6)],emit('fas_c',['#3C78B8','#A8344C'][i%2]),c,n=16,a0=118,a1=205); o.parent=g
def busstop(c):
    """shelter 3.6 x 1.7 m, open to -Y, glass on the left breaks"""
    e=empty('busstop',c); e.location=(-9.74,1.93,0); e.scale=(1.148,1.148,1.196); m=Mesh(); bl=T('bs_f','#1F4C86','#8E86C8'); lt=T('bs_l','#3F7FD0','#8E86C8'); cy=emit('bs_c','#8FF0FF',1.1); wd=T('bs_w','#8A5248','#9A84B0'); gl=T('bs_g','#2F78A8','#8E86C8')
    X=1.84; m.box((0,-.02,2.52),(2*X+.50,1.95,.10),lt,bev=.02); rb=emit('bs_r','#2B4FA6'); [m.box((-X-.15+k*.30,-.02,2.465),(.04,1.9,.04),rb) for k in range(14)]
    for x in(-X,X):
        for y in(-.647,.70): m.box((x,y,1.24),(.11,.11,2.48),bl)
    m.box((0,.73,1.32),(2*X,.05,2.24),gl); m.box((X-.01,.03,1.32),(.05,1.3,2.24),gl); m.box((.28,.45,.57),(2*X-.8,.38,.09),wd); [m.box((x,.45,.27),(.09,.34,.54),bl) for x in(-.8,1.4)]
    gs=emit('bs_gs','#4A7FB4'); [m.poly([(x,.698,.22),(x+.08,.698,.22),(x+.08-1.0,.698,2.42),(x-1.0,.698,2.42)],(0,-.004,0),gs) for x in(-.30,.62)]
    w0,w1,z0,z1=.679,1.319,1.212,2.316; m.quad((w0,.690,z0),(w1,.690,z0),(w1,.690,z1),(w0,.690,z1),emit('bs_pw','#F6EBD8')); q=lambda u,v:(w0+u*(w1-w0),.680,z0+v*(z1-z0))
    for (a,b,k) in(((.22,.80),(.92,.86),'#2F8F96'),((.22,.80),(.88,.70),'#C8433E'),((.22,.80),(.78,.58),'#2F6F96')): m.cyl(q(*a),q(*b),.016,emit('bs'+k,k),6)
    for k in range(6): m.box(q(.60,.46-.055*k),(.47,.006,.027),emit('ps_ln','#2A1F48'))
    m.quad((-1.50,.690,1.216),(-.677,.690,1.216),(-.677,.690,2.355),(-1.50,.690,2.355),emit('bs_or','#F6A42E')); m.box((-1.62,-.96,2.52),(.62,.09,.08),cy); m.box((1.62,-.96,2.46),(.62,.09,.08),cy); m.obj('bs_body',c,e,.010); t=text('07',.68,emit('ps_ln','#2A1F48'),c,(-1.088,.678,1.79),(R(90),0,0)); t.parent=e
    s=Mesh(); s.box((0,-1.01,2.74),(3.10,.13,.48),T('bs_sg','#2050B0','#8E86C8')); s.obj('bs_sign',c,e,.012); t=text('07   BUS STOP',.46,emit('bs_t','#FFF2C0',1.1),c,(0,-1.082,2.73),(R(90),0,0)); t.parent=e
    g=Mesh(); g.box((-X+.01,.03,1.32),(.05,1.3,2.24),T('bs_g2','#2A6EA0','#8E86C8')); [g.box((-X+.04,-.25+.13*k,1.85),(.012,.04,.48),cy,Matrix.Rotation(R(-18),3,'X')) for k in range(3)]; g.box((-X+.04,.03,1.28),(.012,1.15,.045),cy); A=g.obj('bs_glass',c,e); return {'e':e,'glass':A}
def wall(c,x,i,y0=.3,y1=8.0,h=6.2,th=.62,hole=(2.2,1.55),seed=0):
    """concrete-plank wall across the street. solid parts + loose blocks in the hole. returns dict"""
    e=empty(f'wall{i}',c); e.location=(x,0,0); rd=random.Random(20+i+seed); pl=T('wall_p','#635789','#B0A4CC'); pd=T('wall_d','#5C5083','#B0A4CC'); band=('#E58A34','#46B4DC','#E58A34')[i]; wt=emit('wall_w','#FFF6DC'); bz,by=.62,.96
    ny=int(round((y1-y0)/by)); nz=int(round(h/bz)); m=Mesh(); L=[]
    for a in range(ny):
        for b in range(nz):
            p=V((0,y0+(a+.5)*by,(b+.5)*bz)); mt=band if b in(3,8) else ('p' if (a+b)%3 else 'd'); loose=a>=1
            if loose: L.append((p,mt,b))
            else: cbox(m,p,(th,by*.995,bz*.985),mt,.2+.6*rd.random())
    for b in(.62,1.66,2.70,3.74): 
        for s in(1,-1): m.box((s*.10,y0-.012,b+s*0),(.30,.02,.07),wt,Matrix.Rotation(R(38 if s>0 else -38),3,'Y')) if 0 else None
        m.box((-.02,y0-.012,b+.085),(.26,.02,.075),wt,Matrix.Rotation(R(-38),3,'Y')); m.box((-.02,y0-.012,b-.085),(.26,.02,.075),wt,Matrix.Rotation(R(38),3,'Y'))
    m.obj(f'wall{i}_s',c,e); bl=[]
    for k,(p,mt,b) in enumerate(L):
        for q in(-1,1):
            g=Mesh(); cbox(g,(0,0,0),(th*.98,by*.49,bz*.975),mt,.2+.6*rd.random()); o=g.obj(f'wall{i}_b{k}{q}',c,e); o.location=p+V((0,q*by*.25,0)); o['r']=tuple(o.location); bl.append(o)
    return {'e':e,'x':x,'blocks':bl,'c':V((x,hole[0],hole[1]))}
def burst(blocks,c0,t0,f0,f1,v=(-7,0,2.2),spread=6.2,g=16,seed=1,origin=(0,0,0)):
    """ballistic debris in the parent's space; frame t0 = hit"""
    rd=random.Random(seed); c0=V(c0)
    for o in blocks:
        p0=V(o['r']); d=(p0-c0); d=d.normalized() if d.length>.01 else V((0,0,1)); fo=1/(1+((p0-c0).length/2.6)**2); vel=V(v)*rd.uniform(.35,1.1)*fo+d*spread*rd.uniform(.4,1.1)*(.35+.65*fo)+V((rd.uniform(-1,1),rd.uniform(-1.4,.8),rd.uniform(0,2.6))); w=V((rd.uniform(-7,7),rd.uniform(-7,7),rd.uniform(-7,7)))
        for f in range(f0,f1+1):
            t=max(0,(f-t0)/30); z=p0.z+vel.z*t-g*t*t/2; zz=max(z,.22); tg=t if z>.22 else t; k=1.0
            if z<.22: # slide to rest
                th=(vel.z+math.sqrt(vel.z**2+2*g*(p0.z-.22)))/g; dt=t-th; k=(th+(1-math.exp(-5*dt))/5)/t
            q=p0+V((vel.x,vel.y,0))*t*k; o.location=(q.x,q.y,zz); a=t*k; o.rotation_euler=(w.x*a,w.y*a,w.z*a); o.keyframe_insert('location',frame=f); o.keyframe_insert('rotation_euler',frame=f)
def row(c,name,n=7,w=6.4,parent=None):
    """bench of seats on a deck with the yellow edge: deck top z=0, front edge at y=-1.0, faces -Y"""
    e=empty(name,c); e.parent=parent; m=Mesh(); og=T('dk_o','#C8762E','#A8809C'); yl=emit('dk_y','#FFC94A'); bt=emit('dk_b','#FFE2A8'); un=emit('dk_u','#8C86C4'); st=T('seat','#27408E','#8A86C8',.0); sb=T('seat_b','#1E3278','#8A86C8'); dk=T('dk_t','#4A4684','#8A80BC'); rl=T('rail','#8E88C0','#8A80BC')
    m.box((0,0,-.07),(w,2.0,.14),dk); m.box((0,-1.03,-.055),(w+.06,.10,.17),og); m.box((0,-1.04,.035),(w+.08,.12,.035),yl); [m.box((-w/2+w*(k+.5)/12,-1.085,-.055),(.045,.02,.045),bt) for k in range(12)]; m.box((0,.05,-.19),(w-.2,1.8,.10),un)
    for k in range(n):
        x=-w/2+w*(k+.5)/n; q=w/n; m.box((x,.30,.44),(q*.80,.62,.10),T('seat_s','#5B62B8','#8A86C8'),bev=.03); m.box((x,.68,.92),(q*.88,.12,.95),st,bev=.05); m.box((x,.755,.80),(q*.55,.03,.10),sb); m.box((x,.755,.98),(q*.55,.03,.05),sb); m.box((x,.35,.20),(.12,.12,.42),sb)
    for g in(1,-1): m.cyl((g*(w/2-.05),.85,0),(g*(w/2-.05),.85,1.9),.045,rl,8); m.cyl((g*(w/2-.05),-.95,0),(g*(w/2-.05),-.95,1.05),.04,rl,8); m.cyl((g*(w/2-.05),-.95,1.05),(g*(w/2-.05),.85,1.65),.04,rl,8)
    m.obj(name+'_m',c,e,.010); return e
def grandstand(c,x=36.5,y=5.6):
    e=empty('stand',c); e.location=(x,y,0); m=Mesh(); p=T('lamp_p','#262350','#8E86B8'); bk=T('st_bk','#4A4070','#8A80BC'); sg=T('st_sg','#171B46','#8A80BC'); br=T('st_br','#6E6AAE','#8A80BC')
    for gx in(-4.0,4.0):
        for gy,h in((-.6,3.2),(4.2,5.4)): m.box((gx,gy,h/2),(.22,.22,h),p)
        m.cyl((gx*.98,-.6,1.7),(gx*.72,-.6,3.1),.07,br,8)
    m.box((0,5.4,2.4),(11,.3,4.8),bk); m.box((0,4.9,2.15),(10.2,.14,1.75),sg); m.box((7.6,4.8,2.2),(4.2,.6,4.4),bk); m.box((8.2,4.45,1.9),(1.5,.06,2.1),T('st_door','#24608C','#8A80BC')); m.box((6.4,4.45,3.65),(6,.08,.10),emit('cyb','#57C4E8'))
    m.obj('stand_m',c,e); t=text('END ZONE  07',1.42,emit('bs_t','#FFF2C0',1.1),c,(0,4.82,2.15),(R(90),0,0)); t.parent=e
    rows=[row(c,f'row{k}',parent=e) for k in range(4)]
    for k,r in enumerate(rows): r.location=(0,-.2+1.35*k,3.35+.72*k)
    return {'e':e,'rows':rows}
