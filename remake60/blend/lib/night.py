"""Night street. Runs along X, everything stands on the +Y side: arena (x>40), 3 walls, parking, bus stop at x=0, crossing, shops to x=-85."""
import bpy, math, random
from mathutils import Vector as V, Matrix, Euler
import toon, props, arena
from toon import toon as T, emit
from props import Mesh, empty, tx, TEX
from city import *
FY=8.5; CURB=6.21; HT=(8.87,15.7,10.17,12.07,15.7,10.17,15.7,10.17,8.87)
RW=(('SNPYN',),('ysPSY','PsNPN','yynpn'),('NNnnS',),('Ynnnn','ynsyp'),('nPnns','nsYpy','ynnNn'),('nYnsN',),('ypYns','sNyPy','nnpyn'),('ysynY',),('nysNp',))   # windows of every block, read from the picture where it shows them
def cbox(m,p,s,kind,line=0):
    """block with its own light, middle and dark faces, so that tumbling pieces stay readable"""
    c={'p':('#847EA6','#675F8E','#504979','#403A64'),'d':('#7A749C','#5E5784','#494271','#3B355C'),'#E58A34':('#F2B27C','#DD9054','#B66C40','#8E5238'),'#46B4DC':('#9AE4F2','#54B6D4','#3288AE','#28688E'),'#E0A850':('#F2C274','#DB9C46','#B98240','#8E6238')}[kind]; e=[emit('cb_'+x,x) for x in c]; X,Y,Z=[q/2 for q in s]; v=[V(p)+V((a*X,b*Y,d*Z)) for a in(-1,1) for b in(-1,1) for d in(-1,1)]
    for q,mt in(((0,4,5,1),e[1]),((6,2,3,7),e[1]),((1,5,7,3),e[0]),((0,2,6,4),e[3]),((2,0,1,3),e[2]),((4,6,7,5),e[2])): m.quad(*[v[t] for t in q],mt)
    if line:
        for g in(-1,1): z=Z*(line-.5)*1.4; a=V(p)+V((0,g*(Y+.004),z)); m.quad(a+V((-X,0,-.012)),a+V((X,0,-.012)),a+V((X,0,.012)),a+V((-X,0,.012)),e[3]); a=V(p)+V((g*(X+.004),0,z)); m.quad(a+V((0,-Y,-.012)),a+V((0,Y,-.012)),a+V((0,Y,.012)),a+V((0,-Y,.012)),e[3])
SH=[('24  MART','#FFE9B0','ns_amber',('#8E3F5E','#EADFD0'),'#FFD98A'),('VINYL','#7FD8F2','ns_blue',None,'#62D2F0'),('ARCADE','#FFD79A','ns_plum',('#2E6A8C','#EACBBE'),'#F0A070'),('MOON  CAFE','#FF9E72','ns_warm',('#8E3F5E','#EADFD0'),'#FF9E72'),('MARKET','#7FEBD0','ns_teal',None,'#62E0C4'),('NIGHT OWL','#FFE2A0','ns_warm',('#434A94','#EACBBE'),'#FFD98A'),('METRO','#BFE0FF','ns_lilac',('#2E7A80','#EACBBE'),'#8FC8FF'),('','#FFE2A0','ns_amber',None,'#8A6A4A'),('','#FFE2A0','ns_warm',None,'#8A6A4A')]
PS=(('#3F7FB8','#FFE9A0'),('#FFC65C','#7CF2EE'),('#C25484','#FFE69A'),('#3F7FB8','#F0A878'),('#FFC65C','#7CF2EE'),('#C25484','#FFE69A'),('#4688C0','#C4D4FF'),('#FFC65C','#7CF2EE'),('#4688C0','#C4D4FF'))   # every shop has its own pair of posters
def build(walls=(1,1,1),stand=True,shops=True,lot=True,stop=True,front=()):
    c=bpy.data.collections.new('NIGHT'); bpy.context.scene.collection.children.link(c); A={'col':c}
    road=toon.ground('road_n',TEX+'road_night.png',9,(.16,.74),.085,(.34,.40,5.0),'#C8C0F0',lines=[(1,.374,.085,'#E8925E',None,None),(1,.536,.085,'#E8925E',None,None)]+[(0,-19.6+k*.92,.46,'#7A6FA2',None,(-4.6,5.5)) for k in range(11)]+[(0,3.7+3.0*k,.10,'#A79CCB',None,(3.6,9)) for k in range(6)])
    plane(c,-140,-40,90,60,0,road,'road')
    m=Mesh(); wk=toon.ground('walk_n',TEX+'walk_night.png',6,(.06,.45),.10,(.4,2,2),'#C8C0F0'); cb=T('curb','#7A6E9C','#8E86B8'); yl=emit('curb_y','#B98A3C'); cj=emit('curb_j','#8E84AC'); m.quad((-140,CURB-.16,.305),(-6.4,CURB-.16,.305),(-6.4,FY+.2,.305),(-140,FY+.2,.305),wk); m.box((-73.2,CURB-.08,.15),(133.6,.16,.30),cb); [m.quad((x-1.45,CURB-.166,.05),(x+1.45,CURB-.166,.05),(x+1.45,CURB-.166,.225),(x-1.45,CURB-.166,.225),yl) for x in(-14.05-9.5*k for k in range(9))]; [m.quad((x-.014,CURB-.168,.03),(x+.014,CURB-.168,.03),(x+.014,CURB-.168,.25),(x-.014,CURB-.168,.25),cj) for x in(-10-1.585*k for k in range(80))]; m.obj('walk',c,recalc=False)
    if shops:
        g=empty('shops',c); g.location=(0,FY,.285)
        for i,(n,sc,gl,aw,bd) in enumerate(SH): shop(c,-9.6-10.6*(i+1),10.6,n,sc,gl,aw,bd,parent=g,H=HT[i],rows=RW[i])
        for i in range(9):
            x=-9.6-10.6*i; poster(c,x-1.316,FY-.235,2.03,PS[i],s=1.42); poster(c,x+1.316,FY-.235,2.03,PS[i-1],s=1.42) if i else None; plant(c,x-1.4,FY-.95,1.75,i,z=.30); plant(c,x+1.1,FY-.95,1.6,i+20,z=.30) if i else None
        for k in range(7):   # lamp poles with banners; strings of bulbs from pole to house
            x=-13.736-12.197*k; lamp(c,x,6.855); b=Mesh(); b.box((.13,.52,3.98),(.04,.84,1.74),emit('bnr','#B23A56')); b.box((.07,.50,4.86),(.05,.95,.05),emit('wireTrue','#2A2C54')); q=b.obj('banner',c); q.location=(x,6.855,.10)
            bulbs(c,(x-12.197,6.855,6.2),(x-6.1,FY-.5,6.85),.35,6,sq=True); bulbs(c,(x-6.1,FY-.5,6.85),(x,6.855,6.2),.35,6,sq=True)
        for x in(-11.7,-33.2,-55.0,-76.2): board(c,x,7.05)
        for x in(-33.0,-50.45,-69.4,-82.5): hydrant(c,x,6.5)
        for x in(-16.2,-28.6,-38.4,-49.7,-60.6,-70.6): bench(c,x,FY-.95)
        for k,(x,y,w,h) in enumerate(((-112,22,14,44),(-118,2,18,60),(-110,-24,16,40),(-76,30,14,46),(-97,34,20,30))): tower(c,x,y,w,14,h,k%3)
        tlight(c,-17.17,6.0); tlight(c,-58.8,6.6)
    if shops: m=Mesh(); m.quad((-9.63,FY,0),(-9.63,FY+9.6,0),(-9.63,FY+9.6,13.5),(-9.63,FY,13.5),etx('brick_n'),((0,0),(1.92,0),(1.92,2.7),(0,2.7))); m.obj('mart_side',c,recalc=False)
    if lot:
        A['cars']=[]   # everything here is measured from the reference: cars, blocks with their windows, lamps, lines
        for i,cc in enumerate(('#5A6496','#23224A','#C9923A','#24409A','#7C78AE','#A62B4C')): o=props.lotcar(c,cc,f'car{i}',seat=i in(1,2)); o.location=(-7.02+3.605*i,6.15,0); A['cars'].append(o)
        mapped(c,4.6,13.9,23.4,14,40,5.8,1.73,2.15,2.45,('POOOO','PddPB','YYBPY','-B-dP','BBBY-'),1.18,1.55,seed=3)
        mapped(c,-5.4,4.5,29.7,12,44,-4.25,1.79,1.85,2.52,('dPPPP','-dLdP','BPdPd','LBOPd','-PLOO','-dPPL'),1.2,1.6,seed=4)
        mapped(c,-24,-3.3,20.7,8.5,30,-10.37,1.47,2.34,2.12,('PBOOY','-OBdP','YYdB-','-dOd-','-B-BB'),1.0,1.36,seed=5)
        for x0,x1,y,h,k in((18.6,23.4,36,24,1),(41,49,40,40,0)): tower(c,(x0+x1)/2,y+6,x1-x0,12,h,f'l{k}',s=22)
        for x in(-1.6,10.75,22.9): lamp(c,x,6.6); m=Mesh(); m.box((.13,.52,3.98),(.04,.84,1.74),emit('bnr','#B23A56')); m.box((.07,.50,4.86),(.05,.95,.05),emit('wireTrue','#2A2C54')); o=m.obj('banner',c); o.location=(x,6.6,.10)
        m=Mesh(); m.box((2,4.35,.004),(20,.08,.004),emit('ln_w','#A79CCB')); [m.box((x,6.8,.004),(.10,4.8,.004),emit('ln_o','#9A8684')) for x in(-8.82,-5.21,-1.61,2.0,5.6,9.2)]; m.obj('lotlines',c,recalc=False); far_crowd(c)
    if stop: A['stop']=busstop(c)
    A['walls']=[wall(c,x,i) if walls[i] else None for i,x in enumerate(WX)]
    if stand: A['stand']=endzone(c) if stand=='sign' else grandstand(c)
    for x,y in front: bollard(c,x,y)
    sky(c); toon.set_light((-.35,-.75,.55),'#DCD2F6'); toon.set_fog('#2A2458',30,150,.45); return A
def sky(c,col='#120E2C'):
    s=bpy.context.scene; s.world.node_tree.nodes['Background'].inputs[0].default_value=toon.lin(col); rd=random.Random(2); vs=[];fs=[]
    for _ in range(140): a=rd.random()*6.28; e=rd.uniform(.25,1.3); p=V((math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e)))*260; u=p.orthogonal().normalized()*rd.uniform(.25,.5); w=u.cross(p.normalized()); n=len(vs); vs+=[p-u,p-w,p+u,p+w]; fs.append((n,n+1,n+2,n+3))
    me=bpy.data.meshes.new('st'); me.from_pydata(vs,[],fs); me.materials.append(emit('star','#DCE4FF',fogged=False)); c.objects.link(bpy.data.objects.new('stars_n',me))
def far_crowd(c):
    """balcony of the arena behind the lot: twelve steps with two rows of people each, the ring and its stepped end are fitted to the reference"""
    g=empty('bowl',c); g.location=(41.5,-36.5,0); cm=arena.tex_mat('crowd_near','crowd_near.png',.30,'#5F86F2',1.3); dk=emit('fas_n','#1A1838')
    for i in range(12):
        r0,z0=56.55+.49*i,4.6+.78*i; a0,a1=62,119.5-.165*i; L=2*math.pi*r0*(a1-a0)/360; o=arena.grid(f'fb{i}',[(r0,z0),(r0+.10,z0+.74)],cm,c,n=30,u=-L/(64*.40),a0=a0,a1=a1,v=[(2*i%8)/8,(2*i%8+2)/8]); o.parent=g
        o=arena.grid(f'ff{i}',[(r0+.55,z0-.05),(r0,z0-.05),(r0,z0)],dk,c,n=30,a0=a0,a1=a1); o.parent=g
def endzone(c):
    """sign of the grandstand as it stands during the run through the walls"""
    e=empty('endzone',c); m=Mesh(); bk=T('st_bk','#51467A','#8A80BC'); sg=T('st_sg','#1B1C42','#8A80BC'); cy=emit('cyb','#57C4E8'); og=emit('st_o','#F2B048')
    m.box((23.5,9.75,2.1),(14.2,.3,4.2),bk); [m.box((x,9.56,4.26),(1.5,.10,.17),cy) for x in(17.2,18.95,20.7,22.45)]; m.box((20.55,9.42,2.62),(8.3,.10,1.62),sg); [m.box((x,9.5,4.1),(.10,.10,.5),og) for x in(18.08,19.83,21.58,23.6)]
    m.obj('endzone_m',c,e); t=text('END ZONE   07',1.52,emit('bs_t','#FFF2C0',1.1),c,(20.5,9.36,2.68),(R(90),0,0)); t.parent=e; return e
def busstop(c):
    """shelter 4.9 x 2.1 m measured on the original, open to -Y, a glass partition in the middle breaks; origin: middle of the back wall on the ground"""
    e=empty('busstop',c); e.location=(-9.80,4.39,0); m=Mesh(); bl=T('bs_f','#1B3E72','#8E86C8'); dk=T('bs_k','#1D2C5C','#8E86C8'); wd=T('bs_w','#8A5248','#9A84B0'); gl=emit('bs_gl2','#234C7C'); gs=emit('bs_gs','#4A7FB4'); sd=T('bs_s','#3A7CA4','#8E86C8'); rf=emit('bs_rf2','#4776DA'); cy=emit('bs_c','#8FF0FF',1.1); X=2.45
    m.box((-.20,-.60,3.72),(6.12,2.90,.32),rf); rb=emit('bs_r','#2B4FA6'); [m.box((-3.0+k*.45,-.60,3.555),(.05,2.8,.03),rb) for k in range(13)]
    m.box((0,.05,1.78),(2*X,.10,3.56),gl); m.box((X+.12,-.06,1.78),(.23,.22,3.56),dk); m.box((X+.24,.42,1.78),(.04,1.10,3.56),sd); m.box((-X-.05,-.06,1.78),(.12,.14,3.56),dk)
    m.box((0,-.52,.88),(2*X-.02,.54,.17),wd); [m.box((x,-.50,.40),(.11,.42,.80),bl) for x in(-1.3,1.95)]
    [m.poly([(x,-.004,.35),(x+.12,-.004,.35),(x+.12-1.45,-.004,3.5),(x-1.45,-.004,3.5)],(0,-.004,0),gs) for x in(-.75,.95)]; lt=emit('bs_lt','#3D7CA6'); m.poly([(1.35,-.002,.3),(2.33,-.002,.3),(2.33,-.002,3.5),(.95,-.002,3.5)],(0,-.004,0),lt)
    w0,w1,z0,z1=1.27,2.27,1.22,3.06; m.quad((w0,-.014,z0),(w1,-.014,z0),(w1,-.014,z1),(w0,-.014,z1),emit('bs_pw','#F6EBD8')); q=lambda u,v:(w0+u*(w1-w0),-.024,z0+v*(z1-z0))
    for (a,b,k) in(((.22,.80),(.92,.86),'#2F8F96'),((.22,.80),(.88,.70),'#C8433E'),((.22,.80),(.78,.58),'#2F6F96')): m.cyl(q(*a),q(*b),.024,emit('bs'+k,k),6)
    for k in range(6): m.box(q(.60,.46-.055*k),(.73,.006,.042),emit('ps_ln','#2A1F48'))
    m.quad((-2.21,-.014,1.22),(-.90,-.014,1.22),(-.90,-.014,3.12),(-2.21,-.014,3.12),emit('bs_or','#F6A42E')); m.box((-2.98,-1.99,3.49),(.46,.09,.10),cy); m.box((2.62,-1.99,3.49),(.46,.09,.10),cy); m.obj('bs_body',c,e); t=text('07',1.0,emit('ps_ln','#2A1F48'),c,(-1.555,-.03,2.18),(R(90),0,0)); t.parent=e
    s=Mesh(); s.box((-.085,-2.055,3.825),(5.09,.14,.81),emit('bs_sg2','#2650A4')); s.obj('bs_sign',c,e); t=text('07   BUS STOP',.93,emit('bs_t','#FFF2C0',1.1),c,(-.10,-2.133,3.815),(R(90),0,0)); t.parent=e
    p,q_=V((-9.80,1.13,0)),V((-9.53,4.24,0)); d=(q_-p).normalized(); L=(q_-p).length; g=Mesh(); g.box((L/2,0,1.72),(L,.05,3.44),T('bs_g2','#25608F','#8E86C8')); g.box((.05,0,1.72),(.12,.14,3.44),dk); g.box((L/2+.1,-.028,3.13),(L-.35,.012,.42),emit('bs_g3','#3F6A9C'))
    [g.box((.86+.235*k,-.035,2.23),(.075,.012,.80),cy,Matrix.Rotation(R(-31),3,'Y')) for k in range(3)]; g.box((1.43,-.035,1.565),(2.58,.012,.10),cy,Matrix.Rotation(R(-2.4),3,'Y')); A=g.obj('bs_glass',c); A.location=p; A.rotation_euler[2]=math.atan2(d.y,d.x)
    return {'e':e,'glass':A,'pane':(p,q_)}
KEEP=(6,3,3)   # courses that stay standing at the rear end of the three walls
WX=(14.79,9.66,4.87)   # middle of the walls
def wall(c,x,i,h=6.03,th=.41,hole=(2.2,1.55)):
    """concrete-plank wall across the street: the part y .34-4.45 flies apart but for the lower courses of its last column; behind it a dark slab with a line of light"""
    e=empty(f'wall{i}',c); e.location=(x,0,0); rd=random.Random(20+i); band=('#E58A34','#46B4DC','#E0A850')[i]; wt=emit('wall_w','#FFF6DC'); dm=emit('wall_o','#F0A03C'); ln=emit(f'wall_ln{i}',('#F4A04A','#66E6F6','#F8CC54')[i]); bz=.548; m=Mesh(); L=[]; nz=11; fl=(9,6,5)[i]
    Y=[(.34,1.17),(1.17,1.99),(1.99,2.81),(2.81,3.80),(3.80,4.45)]
    def cap(g,o,by): [g.box((o[0]+q*(th/2+.004),o[1],o[2]+w*bz/2),(.014,by,.028),ln) for q in(1,-1) for w in(1,-1)]
    for a,b in ((a,b) for a in range(5) for b in range(nz)):
            y0,y1=Y[a]; p=V((0,(y0+y1)/2,(b+.5)*bz)); mt=band if b%3==0 and b else ('p' if (a+b)%3 else 'd'); by=y1-y0
            if a==4 and (b<=KEEP[i] or b==fl): cbox(m,p,(th,by*.99,bz*.985),mt,0); cap(m,p,by) if b==3 else None
            else: L.append((p,mt,by,b%3==0 and b))
    dk=T('wall_k','#3A3666','#7A70A8'); H=h if i==0 else 4.12; m.box((0,4.93,H/2),(th*.92,.92,H),dk)
    for g in(1,-1): m.box((g*(th*.46+.012),4.91,1.98),(.02,.86,.11),ln); m.box((g*(th*.46+.012),4.91,H-.38),(.02,.86,.17),ln)
    m.box((0,4.46,H-.38),(th*.92,.02,.17),ln)
    if i==0:   # the first wall goes on to the back of the lot, with a gate of orange lights
        q=Mesh(); q.box((.92,18.4,2.8),(1.26,17.0,5.6),T('wall_k0','#4A4478','#7A70A8')); q.box((.28,18.4,1.98),(.02,17.0,.11),ln); q.box((.28,13.0,4.97),(.02,.55,.14),emit('cyb','#57C4E8')); q.obj('longwall',c,e,recalc=False)   # long wall of the arena
        for k in range(12):
            for g in(1,): z=.28+.50*k; X=g*(th*.46+.012); m.quad((X,5.12,z-.13),(X,5.30,z-.02),(X,5.30,z+.20),(X,5.12,z+.09),dm)
    m.obj(f'wall{i}_s',c,e,recalc=False); bl=[]
    for k,(p,mt,by,bd) in enumerate(L):
        g=Mesh(); cbox(g,(0,0,0),(th*.98,by*.985,bz*.975),mt,.5 if k%3==0 else 0); cap(g,(0,0,0),by*.97) if bd else None; o=g.obj(f'wall{i}_b{k}',c,e); o.location=p; o['r']=tuple(o.location); bl.append(o)
    for z in(.82,1.92,3.01,4.11,5.21) if i else ():   # chevrons on the street end of the wall, they fly with their block
        o=min(bl,key=lambda o:(o['r'][1]-.5)**2*9+(o['r'][2]-z)**2); g=Mesh(); dz=z-o['r'][2]; [g.box((-.02,0,dz+s_*.085),(.27,.02,.075),wt,Matrix.Rotation(R(-35*s_),3,'Y')) for s_ in(1,-1)]; w=g.obj(f'wall{i}_v',c,o); w.location=(0,-(Y[0][1]-Y[0][0])*.5-.012,0)
    return {'e':e,'x':x,'blocks':bl,'c':V((x,hole[0],hole[1]))}
def burst(blocks,c0,t0,f0,f1,v=(-1.6,.4,1.4),spread=3.3,g=7.5,seed=1,origin=(0,0,0)):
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
    m.box((0,.15,-.07),(w,1.7,.14),dk); m.box((0,-.72,-.055),(w+.06,.10,.17),og); m.box((0,-.73,.035),(w+.08,.12,.035),yl); [m.box((-w/2+w*(k+.5)/12,-.775,-.055),(.045,.02,.045),bt) for k in range(12)]; m.box((0,.15,-.19),(w-.2,1.5,.10),un)
    for k in range(n):
        x=-w/2+w*(k+.5)/n; q=w/n; m.box((x,.24,.44),(q*.92,.74,.12),T('seat_s','#5B62B8','#8A86C8'),bev=.03); m.box((x,.68,.84),(q*.955,.12,.98),st,bev=.05); m.box((x,.755,.80),(q*.55,.03,.10),sb); m.box((x,.755,.98),(q*.55,.03,.05),sb); m.box((x,.35,.20),(.12,.12,.42),sb)
    for g in(1,-1): m.cyl((g*(w/2-.05),.85,0),(g*(w/2-.05),.85,1.9),.045,rl,8); m.cyl((g*(w/2-.05),-.64,0),(g*(w/2-.05),-.64,1.05),.04,rl,8); m.cyl((g*(w/2-.05),-.64,1.05),(g*(w/2-.05),.85,1.65),.04,rl,8)
    m.obj(name+'_m',c,e); return e
RK=1.1; ROW=(18.2,4.1,2.73)   # size of the rows; middle of the front edge of the lowest row at rest (deck top)
def row_at(x,y,z): return (x,y+.72*RK,z)
def grandstand(c):
    e=empty('stand',c); m=Mesh(); p=T('st_p','#3E4A8E','#8E86B8'); lg=T('lamp_p','#262350','#8E86B8'); bk=emit('st_bk2','#50426F'); dk=emit('st_dk2','#4A4468'); sg=T('st_sg','#1B1C42','#8A80BC'); br=T('st_br','#6E6AAE','#8A80BC'); cy=emit('cyb','#57C4E8'); og=emit('st_o','#F2B048')
    for x in(15.5,20.6):
        for y,h in((4.2,2.55),(5.8,3.3),(7.2,4.0)): m.box((x,y,h/2),(.20,.20,h),p)
        g=1 if x>18 else -1; m.cyl((x-.55*g,4.05,.95),(x+.25*g,4.0,2.52),.085,br,8); m.box((x+.18*g,3.98,2.52),(.42,.16,.17),og); m.box((x+.75*g,4.6,2.45),(1.5,.12,.12),br)
    m.box((18.6,9.75,1.9),(10.4,.3,3.8),bk); m.box((18.6,9.56,3.78),(10.6,.10,.13),cy); m.box((19.35,9.42,2.05),(8.9,.10,1.72),sg)
    for x in(15.2,17.2,19.2,21.3,23.4): m.box((x,9.45,.6),(.16,.10,1.2),lg)
    r=Mesh(); r.box((29.6,10.2,2.6),(11.4,1.2,5.2),dk); r.box((27.0,9.55,3.75),(6.2,.10,.13),cy); r.box((29.5,9.55,1.75),(2.4,.06,2.3),emit('st_door2','#3C5688')); r.box((29.6,9.53,3.2),(1.9,.06,.12),og); [r.box((x,9.5,2.2),(.35,.3,4.4),bk) for x in(24.6,27.6)]
    for k in range(5): r.cyl((28.7+.35*k,9.50,.75),(29.0+.35*k,9.50,2.8),.012,emit('st_gl','#5FA8CC'),4)
    r.box((24.05,9.0,3.9),(.10,.10,.5),og); r.obj('stand_r',c,e); m.obj('stand_m',c,e); t=text('END ZONE   07',1.673,emit('bs_t','#FFF2C0',1.1),c,(15.286+3.54*1.185,9.36,2.13),(R(90),0,0)); t.parent=e
    rows=[row(c,f'row{k}',parent=e) for k in range(4)]
    for k,r in enumerate(rows): r.location=row_at(ROW[0],ROW[1]+1.35*RK*k,ROW[2]+.72*RK*k); r.scale=(RK,)*3
    return {'e':e,'rows':rows}
