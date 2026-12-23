"""Props built from code: vehicles, light tower, scoreboard, crater, jar, groceries, scooter, stands."""
import bpy, math, random, os
from mathutils import Vector as V, Matrix, Euler
import toon, geo
from toon import toon as T, emit
TEX=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets','tex')+'/'
R=math.radians; LK='#0E0D18'
class Mesh:
    """polygon soup with uv and per-face materials"""
    def __init__(s): s.v=[];s.f=[];s.m=[];s.uv=[];s.mats=[];s.sm=[]
    def add(s,v,f,mat,uv=None,smooth=False):
        o=len(s.v); s.v+=[tuple(p) for p in v]
        if mat not in s.mats: s.mats.append(mat)
        k=s.mats.index(mat)
        for i,q in enumerate(f): s.f.append([j+o for j in q]); s.m.append(k); s.sm.append(smooth); s.uv+=(uv[i] if uv else [(0,0)]*len(q))
        return s
    def box(s,c,d,mat,rot=None,bev=0): v,f=geo.box(c,d,rot,bev); return s.add(v,f,mat)
    def plate(s,c,w,h,d,r,mat,edge=None,n=24,rows=1):
        """rounded plate looking at -Y: c = middle of its face, d = depth behind the face; cut in columns so that it can be bent"""
        r=min(r,w/2,h/2); X=[-w/2+r*(1-math.cos(math.pi/2*k/6)) for k in range(6)]+[-w/2+r+(w-2*r)*k/n for k in range(n+1)]+[w/2-r*(1-math.cos(math.pi/2*k/6)) for k in range(5,-1,-1)]
        e=lambda x:h/2-r+math.sqrt(max(0,r*r-max(0,abs(x)-w/2+r)**2)); c=V(c); up=[(x,e(x)) for x in X]; lo=[(x,-e(x)) for x in X]
        for i in range(len(X)-1):
            for j in range(rows): s.quad(*[c+V((a[0],0,a[1]+(b[1]-a[1])*k/rows)) for a,b,k in((lo[i],up[i],j),(lo[i+1],up[i+1],j),(lo[i+1],up[i+1],j+1),(lo[i],up[i],j+1))],mat)
        q=up+lo[::-1]; q=[a for i,a in enumerate(q) if math.dist(a,q[i-1])>1e-6]
        for a,b in zip(q,q[1:]+q[:1]): s.quad(c+V((a[0],0,a[1])),c+V((b[0],0,b[1])),c+V((b[0],d,b[1])),c+V((a[0],d,a[1])),edge or mat)
    def quad(s,a,b,c,d,mat,uv=((0,0),(1,0),(1,1),(0,1))): return s.add([a,b,c,d],[[0,1,2,3]],mat,[list(uv)])
    def cyl(s,p,q,r,mat,n=20,r1=None,smooth=True,cap=True): v,f=geo.loft(geo.tube(p,q,[(0,r),(1,r if r1 is None else r1)],n),cap); return s.add(v,f,mat,smooth=smooth)
    def lathe(s,c,ax,prof,mat,n=32):
        """prof [(offset along axis, radius)]"""
        v,f=geo.loft([geo.sring(V(c)+V(ax)*o,r,r,*perp(ax),n) for o,r in prof]); return s.add(v,f,mat,smooth=True)
    def ball(s,c,r,mat,n=20): v,f=geo.sellipsoid(c,(r,r,r) if not hasattr(r,'__len__') else r,1,1,n,max(6,n//2)); return s.add(v,f,mat,smooth=True)
    def poly(s,pts,off,mat): # extruded outline
        n=len(pts); o=V(off); return s.add([V(p) for p in pts]+[V(p)+o for p in pts],[list(range(n))[::-1],[n+i for i in range(n)]]+[[i,(i+1)%n,n+(i+1)%n,n+i] for i in range(n)],mat)
    def obj(s,name,col,parent=None,out=0,ocol=LK,recalc=True,refl=True):
        me=bpy.data.meshes.new(name); me.from_pydata(s.v,[],s.f); [me.materials.append(m) for m in s.mats]; l=me.uv_layers.new(); l.data.foreach_set('uv',[x for q in s.uv for x in q])
        me.polygons.foreach_set('material_index',s.m); me.polygons.foreach_set('use_smooth',s.sm); me.update(); o=bpy.data.objects.new(name,me); col.objects.link(o)
        if recalc:
            import bmesh; b=bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(me); b.free()
        if parent: o.parent=parent
        if out: outline(o,out,ocol)
        return o
def perp(ax): a=V(ax).normalized(); b=a.orthogonal().normalized(); return b,a.cross(b)
def outline(o,t,col=LK):
    """outline shell as a separate object so that flat uv quads and open meshes work too"""
    import bmesh; me=o.data.copy(); b=bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-4); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(me); b.free()
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); d=bpy.data.objects.new(o.name+'_o',me); o.users_collection[0].objects.link(d); d.parent=o; toon.shell(d,t,col); return d
def empty(name,col): e=bpy.data.objects.new(name,None); col.objects.link(e); return e
def tx(name,shade='#A89AC4',**k): return T('tx_'+name,'#FFFFFF',shade,tex=TEX+name+'.png',**k)
def wheel(name,col,parent,c,r=.50,w=.30,side=1,hub='#9C98BC',ring=False,cap=True,rim=False,blur=False):
    """rotating wheel, axis x; side = outward x direction. returns the object to spin around its local x"""
    m=Mesh(); tyre=T('tyre','#23203A','#8A84A8'); h=T('hub',hub,'#8E86B4'); d=T('hubdark','#4A4870','#8E86B4'); y=T('hubcap','#EDAE3C','#B08A94'); x=V((side,0,0)); q=V((0,0,0))
    if blur:   # spinning van wheel: bolts smeared into rings
        e_=[emit('wb_'+c_,c_) for c_ in('#9691BE','#14162E','#474C74','#D8CDEA','#1F2B4B','#FDB03E','#A6A2C6','#4A4260','#2A2748')]; m.lathe(q,x,[(-w/2,r*.9),(-w/2+.03,r),(w/2-.06,r),(w/2-.015,r*.97),(w/2,r*.93)],tyre,56)
        for i,(a_,b_,c_) in enumerate(((.93,.90,7),(.90,.655,1),(.655,.515,0),(.515,.50,1),(.50,.384,2),(.384,.236,3),(.236,.155,4),(.155,0,5))): m.lathe(q,x,[(w/2+.002+.002*i,r*a_),(w/2+.0025+.002*i,r*max(b_,.002))],tyre if i==1 else e_[c_],56)
        for a0 in(.4,2.5,4.6):
            for k in range(6): a=a0+k*.07; m.box(x*(w/2+.0135)+V((0,math.cos(a),math.sin(a)))*r*.31,(.002,r*.055,r*(.05+.05*math.sin(k/5*math.pi))),e_[6],Matrix.Rotation(a,3,'X'))
        for k in range(12): a=5.55+k*.035; m.box(x*(w/2+.006)+V((0,math.cos(a),math.sin(a)))*r*.77,(.002,r*(.20-.004*k),r*.010),e_[7],Matrix.Rotation(a,3,'X'))
        o=m.obj(name,col,parent); o.location=c; return o
    if ring:   # bus: tyre with deep steps, light rim, dark disc with ten holes and a toothed hub
        e_=[emit('rb_'+c_,c_) for c_ in('#4A4A70','#1C2851','#0B0B1D','#8088C4','#4A4C70','#131028','#7E7EA2','#32314B','#9698B0')]; m.lathe(q,x,[(-w/2,r*.9),(-w/2+.03,r),(w/2-.07,r),(w/2-.02,r*.965),(w/2,r*.93)],tyre,48)
        for i,(a_,b_,c_) in enumerate(((.93,.885,0),(.885,.79,1),(.79,.735,0),(.735,.68,2),(.68,.535,3),(.535,.20,4),(.20,.115,6),(.115,.0,7))): m.lathe(q,x,[(w/2+.002+.002*i,r*a_),(w/2+.0025+.002*i,r*max(b_,.002))],e_[c_],48)
        for k in range(10):
            a=k*math.pi/5; c0=x*(w/2+.0185)+V((0,math.cos(a),math.sin(a)))*r*.43; m.lathe(c0,x,[(0,r*.066),(.0005,.001)],e_[5],14); m.box(x*(w/2+.018)+V((0,math.cos(a+.3),math.sin(a+.3)))*r*.215,(.004,r*.042,r*.042),e_[8],Matrix.Rotation(a+.3,3,'X'))
        o=m.obj(name,col,parent); o.location=c; return o
    if rim:   # wide two-tone rim, light disc, amber cap
        e_=[emit('rm_'+c_,c_) for c_ in('#8F8EC4','#2A2A56','#A9A6D6','#DDD6F0','#232650','#F2A531')]; m.lathe(q,x,[(-w/2,r*.9),(-w/2+.03,r),(w/2-.04,r),(w/2,r*.94),(w/2,r*.62)],tyre,44)
        for i,(a_,b_) in enumerate(((.655,.55),(.55,.525),(.525,.44),(.44,.215),(.215,.135),(.135,.0))): m.lathe(q,x,[(w/2+.004+.003*i,r*a_),(w/2+.0045+.003*i,r*max(b_,.002))],e_[i],44)
        for k in range(5): a=k*2*math.pi/5+.3; m.box(x*(w/2+.018)+V((0,math.cos(a),math.sin(a)))*r*.355,(.004,r*.055,r*.055),e_[4],Matrix.Rotation(a,3,'X'))
        for a in(.9,.9+math.pi): m.box(x*(w/2+.010)+V((0,math.cos(a),math.sin(a)))*r*.60,(.004,r*.05,r*.085),e_[3],Matrix.Rotation(a,3,'X'))
        o=m.obj(name,col,parent); o.location=c; return o
    m.lathe(q,x,[(-w/2,r*.9),(-w/2+.03,r),(w/2-.04,r),(w/2,r*.94),(w/2,r*.70)],tyre,40); m.lathe(q,x,[(w/2-.01,r*.70),(w/2+.012,r*.68),(w/2+.012,r*.58),(w/2-.03,r*.55),(w/2-.03,.01)],h,36)
    for k in range(8):
        a=k*math.pi/4; m.box(x*(w/2-.022)+V((0,math.cos(a),math.sin(a)))*r*.40,(.012,r*.13,r*.13),d,Matrix.Rotation(a,3,'X'))
    m.lathe(q,x,[(w/2-.03,r*.22),(w/2+.03,r*.21),(w/2+.035,r*.16)],h,24); cap and m.lathe(q,x,[(w/2+.03,r*.13),(w/2+.05,r*.12),(w/2+.052,.01)],y,20); o=m.obj(name,col,parent); o.location=c; return o
def bus(col,name='bus'):
    """front faces -Y; origin on the ground under the middle. returns empty"""
    e=empty(name,col); L,W,z0,z1=9.6,2.5,.62,3.02; y0,y1=-L/2,L/2; w=W/2; m=Mesh(); ye=T('bus_y','#D8962A','#A8828C'); nv=T('bus_n','#22264C','#8E86B8'); si=tx('bus_side','#B09CC0'); fr=tx('bus_front','#B09CC0'); gr=T('bus_g','#5C5E92','#8E86B8'); st=emit('bus_stripe','#5E6EB4')
    H=lambda y,z:(y,z); fx=.26
    # sides: uv u=0 at front for the +x side, mirrored text avoided on the other one
    m.quad((-w,y0+fx*0,z0),(-w,y1,z0),(-w,y1,z1),(-w,y0+fx,z1),si,((1,0),(0,0),(0,1),(.97,1)))
    m2=[(w,y1,z0),(w,y0,z0),(w,y0+fx,z1),(w,y1,z1)]; m.quad(*m2,si,((1,0),(0,0),(.03,1),(1,1)))
    fc=lambda t:(y0+fx*t); zf=lambda t:z0+(z1-z0)*t
    m.quad((-w,y0,z0),(w,y0,z0),(w,fc(1),z1),(-w,fc(1),z1),fr); m.quad((-w,y1,z0),(w,y1,z0),(w,y1,z1),(-w,y1,z1),ye); m.box((0,fx/2,z1+.05),(W-.10,L-fx-.05,.14),T('bus_roof','#B9BAD8','#8E86B8'),bev=.05); m.box((0,1.6,z1+.20),(1.5,2.2,.22),gr,bev=.05); m.box((0,-1.8,z1+.17),(1.3,1.4,.16),gr,bev=.05)
    m.box((0,.05,z0-.05),(W-.12,L-.3,.12),T('bus_ubase','#5E66A6','#6E72AA'))   # belly: long pipes, short cross blades, a pale rail and the plate in the middle
    ub=T('bus_under','#7C82B8','#8E90BC'); ul=T('bus_under2','#B9B2CE','#C0B8D2')
    for i,x in enumerate((-1.02,-.72,-.42,-.12,.18,.48,.78)): m.box((x,.1,z0-.13),(.15,L-1.4,.10),ub,bev=.03)
    for k in range(9):
        for x in(-.87,-.27,.33,.93): m.box((x+.0,y0+.9+k*.98+(.3 if x>0 else 0),z0-.14),(.13,.05,.14),T('bus_blade','#8E90C0','#A8A4C8'))
    m.box((1.04,-.95,z0-.20),(.07,2.1,.06),ul); m.box((.62,.62,z0-.215),(.86,1.30,.05),T('bus_uplate','#A896BC','#B49EBC'))
    # nose: grille with blue slats, lamps, bumper, plate, wipers mirrors
    yy=lambda z:y0+fx*(z-z0)/(z1-z0)
    m.box((0,yy(1.235)-.02,1.235),(1.40,.05,.42),nv,bev=.015)
    for k in range(5): m.box((0,yy(1.235)-.058,1.06+.087*k),(1.34,.02,.036),st)
    lm=emit('bus_lamp','#FFFBE6',1.15); am=emit('bus_amber','#FFA62E')
    for g in(1,-1):
        m.box((g*.94,yy(1.18)-.015,1.20),(.50,.05,.32),nv,bev=.02)
        for q in(.83,1.06): m.lathe((g*q,yy(1.2)-.035,1.22),(0,-1,0),[(0,.110),(.02,.105),(.026,.08)],lm,24)
        m.box((g*.94,yy(.98)-.03,.99),(.44,.03,.07),am); m.box((g*(w+.13),y0-.10,2.25),(.14,.10,.42),nv,bev=.03); m.box((g*(w+.04),y0-.04,2.40),(.12,.04,.05),nv)
    m.box((0,y0-.06,.66),(W+.04,.20,.26),nv,bev=.05); m.box((0,y0-.175,.70),(.60,.012,.20),emit('plate_y','#F6C24A')); m.box((0,y1+.05,.66),(W,.18,.26),nv,bev=.05)
    for k in range(5): m.box((-.8+k*.4,fc(1)+.02,z1+.10),(.12,.10,.05),am)
    b=m.obj(name+'_body',col,e); from arena import text
    t=text('A 7100',.17,emit('plate_t','#1C1A30'),col,(0,y0-.184,.70),(R(90),0,0)); t.parent=e
    e['w']=[wheel(f'{name}_w{i}',col,e,(g*(w-.10),yw,.58),.62,.34,side=g,hub='#8F8DB4',ring=True).name for i,(g,yw) in enumerate(((1,-2.90),(-1,-2.90),(1,3.17),(-1,3.17)))]
    for g in(1,-1):
        for yw in(-2.90,3.17):
            a=Mesh(); a.lathe((g*(w-.03),yw,.60),(g,0,0),[(0,.76),(.045,.76)],nv,32); a.obj(name+'_arch',col,e)
    return e
def tower(col,name='tower',L=9.0,lamps=True,sl=None):
    """light tower built of 4 segments along +Z; joints are empties to bend. returns [j0..j3]"""
    js=[]; sl0=sl; pm=T('pole','#7F86C2','#8E86BE'); pd=T('poled','#4F5590','#8E86BE'); ye=emit('pole_y','#F0B23E'); sl=sl0 or [3.0,2.0,2.0,L-7.0]; par=None
    for i,l in enumerate(sl):
        e=empty(f'{name}_j{i}',col); 
        if par: e.parent=par; e.location=(0,0,sl[i-1])
        r0,r1=.155-.010*i,.150-.010*i; m=Mesh(); m.cyl((0,0,-.05),(0,0,l+.05),r0,pm,20,r1); m.cyl((0,0,l-.09),(0,0,l+.06),r1+.022,pd,20)
        if i==0:
            m.cyl((0,0,-.42),(0,0,.02),.185,pd,20)
            for k in range(10): a=k*math.pi/5; m.box((.157*math.cos(a),.157*math.sin(a),.10),(.012,.045,.12),ye,Matrix.Rotation(a,3,'Z'))
        for z in [.5+k*.5 for k in range(int(l/.5))]: m.cyl((0,0,z),(0,0,z+.02),r0+.004,pd,20)
        m.obj(f'{name}_s{i}',col,e); par=e; js.append(e)
    if lamps: lampbox(col,name+'_lamps',js[-1]).location=(0,0,sl[-1])
    return js
def polechain(col,n=8,r=.10):
    """light pole as a chain of n-1 straight pieces between given points; piece = unit cylinder stretched along z"""
    pm=T('pole','#7D82BC','#8E86BE'); pd=T('poled','#5E639E','#8E86BE'); hl=emit('pole_h','#A6AADA'); sh=emit('pole_s','#5A5E98'); ln=emit('pole_l','#3C3F70'); ye=emit('pole_y','#F0B23E'); o=[]; m=Mesh(); m.cyl((0,0,-.36),(0,0,.0),r*1.05,pd,20); m.cyl((0,0,-.02),(0,0,.16),r*1.01,pm,20)
    for k in range(9):
        a=k*math.pi/4.5
        for z in(.035,.115): m.box((r*1.015*math.cos(a),r*1.015*math.sin(a),z),(.008,.034,.042),ye,Matrix.Rotation(a,3,'Z'),bev=.006)
    cap=m.obj('polecap',col,None)
    for i in range(n-1):   # three flat tones along the tube
        m=Mesh(); q=r*(1-.022*i); m.cyl((0,0,0),(0,0,1),q,pm,20,q*.985); o.append(m.obj(f'poleseg{i}',col,None))
    rg=[]
    for i in range(n-2): m=Mesh(); m.cyl((0,0,-.008),(0,0,.008),r*(1-.022*i)*1.02,ln,20); rg.append(m.obj(f'polering{i}',col,None,0))
    return cap,o,rg
def lampbox(col,name='lampbox',parent=None):
    """panel of 2 x 3 lamps, stands on its short side"""
    h=Mesh(); nv=T('lampbox','#22264C','#8E86B8'); w=emit('lampwhite','#FFFFF4',1.25); h.box((0,0,.76),(1.30,.24,1.54),nv,bev=.07)
    for a in(-.31,.31):
        for b in(.27,.76,1.25):
            for g in(1,-1): h.box((a,g*.125,b),(.54,.03,.42),w,bev=.05)
    return h.obj(name,col,parent)
def scoreboard(col,c=(9.5,17.5,8.6),yaw=0,w=8.6,h=4.6,name='score',broken=False):
    """board faces -Y at yaw 0"""
    e=empty(name,col); e.location=c; e.rotation_euler=(0,0,R(yaw)); m=Mesh(); nv=T('sb_frame','#242A58','#8E86B8'); cy=emit('sb_cyan','#7FE3EE'); wh=emit('sb_wh','#FFFBEA',1.2); po=T('sb_pole','#F0B078','#8E6EA0'); pd=T('sb_pole2','#2A2C5A','#8E86B8')
    if not broken:
        m.box((0,.20,0),(w,.40,h),nv,bev=.05); m.quad((-w/2+.30,-.012,-h/2+.30),(w/2-.30,-.012,-h/2+.30),(w/2-.30,-.012,h/2-.30),(-w/2+.30,-.012,h/2-.30),emit('sb_tex',tex=TEX+'score.png'))
    else:
        for a,b in(((0,.2,h/2-.15),(w,.4,.30)),((0,.2,-h/2+.15),(w,.4,.30)),((-w/2+.15,.2,0),(.30,.4,h)),((w/2-.15,.2,0),(.30,.4,h))): m.box(a,b,nv,bev=.03)
    for z in(h/2+.02,-h/2-.02): m.box((0,.0,z),(w+.1,.06,.05),cy)
    n=26
    for k in range(n):
        for z in(h/2+.13,-h/2-.13): m.box((-w/2+w*(k+.5)/n,.1,z),(w/n*.72,.16,.10),wh)
    for g in(-1,1): m.box((g*w*.34+.02,.28,(-h/2-c[2])/2),(.20,.12,c[2]-h/2),pd); m.box((g*w*.34-.10,.18,(-h/2-c[2])/2),(.055,.05,c[2]-h/2),emit('sb_edge','#F2A878'))
    m.obj(name+'_b',col,e); return e
def crater(col,name='crater',R0=.84,R1=1.40,c=(0,0,0),dark=True,seed=4):
    e=empty(name,col); e.location=c; rd=random.Random(seed); m=Mesh(); a=emit('cr_a','#332F48'); b=emit('cr_b','#3B3652'); d=emit('cr_c','#2C2941'); sd=emit('cr_s','#4C4B74'); s2=emit('cr_s2','#3E3C5E'); ed=emit('cr_e','#62618C'); n=26; hole=emit('cr_hole','#0F0E22')
    m.add([(R0*1.10*math.cos(2*math.pi*k/40),R0*1.10*math.sin(2*math.pi*k/40),.012) for k in range(40)],[list(range(40))],hole)
    for ring,(ra,rb,h0,h1) in enumerate(((R0*.94,R0*1.24,.20,.38),(R0*1.20,R1*.90,.15,.30),(R1*.84,R1*1.06,.05,.13))):
        k=0; ang=rd.random()
        while k<2*math.pi:
            da=(.20+.16*rd.random())*(1.25-.18*ring); a0,a1=ang+k+.012,ang+min(k+da,2*math.pi)-.012; k+=da; h=h0+(h1-h0)*rd.random(); tilt=rd.uniform(-.05,.10); ra2,rb2=ra+rd.uniform(-.05,.05),rb+rd.uniform(-.06,.10)
            P=lambda r,t,z:(r*math.cos(t),r*math.sin(t),z); m.add([P(ra2,a0,0),P(rb2,a0,0),P(rb2,a1,0),P(ra2,a1,0),P(ra2,a0,h+tilt),P(rb2,a0,h*.62),P(rb2,a1,h*.62),P(ra2,a1,h+tilt)],[[4,5,6,7]],rd.choice((a,a,b,d))); m.add([P(ra2,a0,0),P(rb2,a0,0),P(rb2,a1,0),P(ra2,a1,0),P(ra2,a0,h+tilt),P(rb2,a0,h*.62),P(rb2,a1,h*.62),P(ra2,a1,h+tilt)],[[1,2,6,5]],sd); m.add([P(ra2,a0,0),P(rb2,a0,0),P(rb2,a1,0),P(ra2,a1,0),P(ra2,a0,h+tilt),P(rb2,a0,h*.62),P(rb2,a1,h*.62),P(ra2,a1,h+tilt)],[[0,1,5,4],[2,3,7,6],[3,0,4,7]],rd.choice((s2,sd))); m.add([P(rb2-.012,a0,h*.62+.004),P(rb2+.004,a0,h*.62-.004),P(rb2+.004,a1,h*.62-.004),P(rb2-.012,a1,h*.62+.004)],[[0,1,2,3]],ed)
    o=m.obj(name+'_rock',col,e,0)
    ck=Mesh(); lk=emit('crack','#171630')
    for k in range(15):
        t=2*math.pi*(k+rd.random()*.6)/15; p=V((math.cos(t),math.sin(t),0))*R1*.98; w=.030; pts=[p]; q=t
        for _ in range(5): q+=rd.uniform(-.6,.6); pts.append(pts[-1]+V((math.cos(q),math.sin(q),0))*rd.uniform(.12,.30)); 
        vs=[];fs=[]
        for i,p in enumerate(pts):
            s=V((-math.sin(t),math.cos(t),0))*w*(1-i/5); vs+=[p+s+V((0,0,.010)),p-s+V((0,0,.010))]
            if i: fs.append([2*i-2,2*i-1,2*i+1,2*i])
        ck.add(vs,fs,lk)
    ck.obj(name+'_cracks',col,e,recalc=False); return e
def rock(col,name,s=1,seed=0,mats=None,out=.008,flat=1.0):
    rd=random.Random(seed); m=Mesh(); a=mats or T('rock','#5C5470','#8478A0'); n=7; v=[];f=[]
    for z,r in((-.5,.55),(.05,1.0),(.5,.62)):
        for k in range(n): t=2*math.pi*k/n; q=r*(.75+.4*rd.random()); v.append((q*math.cos(t)*s*.5,q*math.sin(t)*s*.5,(z+rd.uniform(-.1,.1))*s*.8*flat))
    for i in range(2):
        for k in range(n): f.append([i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k])
    f+=[list(range(n))[::-1],[2*n+k for k in range(n)]]; m.add(v,f,a); return m.obj(name,col,None,out)
def heldrock(col,name='held'):
    m=Mesh(); a=T('hr_a','#5A5068','#8478A0'); b=emit('hr_o','#F2A83C'); d=T('hr_l','#A9A2C8','#8478A0')
    P=[(-.115,-.07,.055),(.03,-.105,.075),(.135,-.03,.055),(.10,.09,.05),(-.06,.10,.06),(-.045,-.03,-.115),(.05,-.035,-.105),(.05,.045,-.10)]; m.add(P,[[0,1,2,3,4],[5,7,6],[0,5,6,1],[1,6,2],[2,6,7,3],[3,7,5,4],[4,5,0]],a)
    m.add([(p[0]*.98,p[1]*.98,p[2]+.004) for p in P[:5]],[[0,1,2],[0,2,3,4]],d); m.add([(P[0][0],P[0][1]-.004,P[0][2]-.004),(P[1][0],P[1][1]-.004,P[1][2]-.004),(P[2][0]+.002,P[2][1]-.004,P[2][2]-.004),(P[1][0]+.02,P[1][1]-.002,P[1][2]-.040),(-.04,-.092,.03)],[[0,4,3,2,1]],b); return m.obj(name,col,None,recalc=False)
def truck(col,name='truck'):
    """DAILY BREAD step van, front -Y, grille centre z 1.15"""
    e=empty(name,col); W=2.30; w=W/2; m=Mesh(); te=T('tk_t','#1A7FA6','#7F86B8'); lv=T('tk_lv','#D3C6DA','#9A90C4'); bx=T('ts_b','#1C9EB0','#7F86B8'); lt=T('tk_l','#2791B6','#7F86B8'); dk=T('tk_d','#136A8C','#7F86B8'); nv=T('tk_n','#1B2246','#8E86B8'); wh=emit('tk_w','#FFF0CE'); si=T('tk_s','#AEB0D8','#9A90C4'); lm=emit('tk_lamp','#FFFFFF',1.15); am=emit('tk_am','#FFB92E'); st=emit('tk_sl','#2E5E90'); gl=T('tk_gl','#16202F','#8E86B8')
    yF,yC,yB=-2.55,-1.02,3.05; z0=.62; F=Mesh(); tf=T('tk_f','#0D719F','#7F86B8'); hl=T('tk_h','#3298C0','#7F86B8'); hd=T('tk_h2','#2585AF','#7F86B8'); sf=T('tk_sf','#A9A1CC','#9A90C4'); se=T('tk_se','#D9CDE6','#9A90C4'); ni=emit('tk_ni','#11102A')
    # cab: lower nose box, pillars, roof
    m.box((0,(yF+yC)/2,1.08),(W-.04,yC-yF,.98),tf,bev=.07); F.plate((0,yF-.035,1.55),W-.05,.098,.06,.045,wh,wh)
    for g in(1,-1): m.box((g*(w-.012),(yF+yC)/2,1.56),(.045,yC-yF,.085),wh)
    zt=2.80; sl=.20
    for g in(1,-1):
        m.poly([(g*(w-.03),yF+.02,1.60),(g*(w-.03),yF+.17,1.60),(g*(w-.10),yF+sl+.15,zt),(g*(w-.10),yF+sl,zt)],(-g*.13,0,0),te); m.box((g*(w-.07),yC-.05,2.2),(.10,.14,1.25),dk); m.box((g*(w-.035),(yF+yC)/2+.05,1.70),(.05,1.36,.20),te)
        m.box((g*(w+.18),yF-.02,2.08),(.21,.13,.50),nv,bev=.06); m.box((g*(w+.18),yF-.088,2.08),(.15,.014,.42),T('tk_mir','#1E86AE','#7F86B8'),bev=.006); m.cyl((g*(w-.06),yF+.12,1.76),(g*(w+.12),yF,1.78),.026,nv,8); m.cyl((g*(w+.12),yF,1.78),(g*(w+.14),yF,1.90),.026,nv,8)
        m.poly([(g*(w-.16),yF+.045,1.66),(g*(w-.10),yF+.045,1.66),(g*(w-.17),yF+sl+.02,zt-.08),(g*(w-.23),yF+sl+.02,zt-.08)],(0,.05,0),nv)
    m.box((0,yF+sl+.02,zt-.07),(W-.20,.10,.16),dk); m.box((0,(yF+yC)/2+.12,zt+.07),(W-.06,yC-yF-.02,.17),lv,bev=.05); F.plate((0,yF-.004,1.655),W-.08,.11,.05,.03,hl,hd); m.quad((-w+.04,yF,1.71),(w-.04,yF,1.71),(w-.06,yF+.16,1.725),(-w+.06,yF+.16,1.725),hl); [m.cyl((x0,yF+.06,1.70),(x1,yF+.12,1.86),.014,nv,6) for x0,x1 in((-.80,-.22),(-.62,-.18),(.35,.92),(.52,.96))]; m.box((0,yC+.02,2.2),(W-.10,.05,1.25),nv); m.box((0,yC-.02,2.32),(.52,.03,.36),T('tk_win','#8793AE','#8E86B8'),bev=.008); m.box((0,yF+.50,1.60),(W-.16,.62,.10),nv); m.box((0,yF+.9,1.30),(W-.20,1.2,.06),nv)
    for k in range(5): m.box((-.80+k*.40,yF+.22,zt+.19),(.17,.12,.075),nv,bev=.015); m.box((-.80+k*.40,yF+.155,zt+.195),(.13,.03,.05),am)
    # seats, wheel
    s1=T('tk_seat','#C87848','#9A7A9C'); s2=T('tk_seat2','#E2AD78','#9A7A9C'); s3=T('tk_seat3','#E0924F','#9A7A9C')
    for x in(-.52,.52):
        F.plate((x-.02,yC-.36,1.95),.80,.86,.10,.13,nv,nv,8); F.plate((x,yC-.40,1.93),.72,.80,.06,.12,s1,s1,8); F.plate((x,yC-.45,1.88),.50,.64,.03,.05,s2,s2,6); F.plate((x-.01,yC-.34,2.49),.50,.30,.10,.10,nv,nv,8); F.plate((x,yC-.38,2.49),.44,.25,.06,.09,s3,s3,8)
        for k in range(4): m.box((x,yC-.475,1.70+k*.13),(.40,.012,.014),s1)
    c=V((.50,yF+.62,1.93)); ax=V((0,-.90,.42)).normalized(); a,b=perp(ax); pts=[c+(a*math.cos(2*math.pi*k/22)+b*math.sin(2*math.pi*k/22))*.26 for k in range(22)]
    for k in range(22): m.cyl(pts[k],pts[(k+1)%22],.036,nv,8)
    for q in(0,7,15): m.cyl(c,pts[q],.022,nv,8)
    m.ball(c,.055,nv,12); m.cyl(c,c-V((0,-.05,.4)),.03,nv,8)
    ib=T('tk_in','#1E2450','#8E86B8'); m.box((0,yC-.02,2.2),(W-.16,.05,1.30),ib); m.box((0,yF+.42,1.70),(W-.20,.62,.13),ib,bev=.03); m.box((.50,yF+.50,1.80),(.62,.46,.16),ib,bev=.05); m.box((0,yC-.05,2.32),(.62,.02,.30),T('tk_rw','#8088A8','#8E86B8')); m.box((0,yF+sl+.02,zt-.18),(W-.26,.06,.10),nv)
    # face
    F.plate((0,yF-.065,1.18),1.43,.626,.07,.095,sf,se,40,16); F.plate((0,yF-.082,1.182),1.23,.570,.018,.075,ni,ni,40,16)
    for k in range(6): F.plate((0,yF-.092,1.385-.083*k),1.20,.028,.01,.010,st,st,40)
    F.plate((0,yF-.132,1.321),.198,.130,.036,.045,wh,wh,6); F.plate((0,yF-.140,1.321),.112,.066,.014,.016,emit('tk_bd','#0D719F'),hd,4)
    for g in(1,-1):
        F.plate((g*.875,yF-.030,1.195),.44,.35,.05,.06,nv,nv,4); F.plate((g*.865,yF-.080,1.174),.385,.245,.06,.055,sf,se,4); F.plate((g*.862,yF-.090,1.174),.305,.175,.012,.040,lm,lm,4); F.plate((g*.862,yF-.055,.972),.362,.062,.06,.022,am,am,4)
    m.box((0,yF-.10,.58),(W+.06,.24,.21),si,bev=.05); m.box((0,yF+.5,.50),(W-.4,1.0,.16),nv); m.box((0,yF-.228,.58),(.54,.012,.19),emit('plate_y2','#FFBE36'),bev=.004)
    m.box((0,yF-.10,.77),(W-.1,.12,.18),dk)
    # cargo box
    m.box((0,(yC+yB)/2+.03,2.07),(W+.08,yB-yC,2.08),lv,bev=.03); m.box((0,(yC+yB)/2+.03,3.10),(W+.12,yB-yC+.04,.09),lv,bev=.03); m.box((0,(yC+yB)/2+.03,1.035),(W+.12,yB-yC+.04,.10),wh); m.box((0,(yC+yB)/2+.03,.93),(W-.1,yB-yC,.14),nv)
    for g in(1,-1):
        X=g*(w+.045); m.box((X,yC+.05,2.05),(.05,.05,2.0),si); m.box((X,yB,2.05),(.05,.05,2.0),si); m.box((X-g*.010,(yC+yB)/2+.03,2.13),(.03,yB-yC-.34,1.58),bx,bev=.012); m.box((X+g*.008,(yC+yB)/2,1.19),(.03,yB-yC-.1,.06),am)
        m.quad(*( [(X+g*.012,yC+.25,1.42),(X+g*.012,yB-.2,1.42),(X+g*.012,yB-.2,2.80),(X+g*.012,yC+.25,2.80)] if g>0 else [(X+g*.012,yB-.2,1.42),(X+g*.012,yC+.25,1.42),(X+g*.012,yC+.25,2.80),(X+g*.012,yB-.2,2.80)]),tx('bread','#B8A8D0'))
        for k in range(3): m.box((g*(w-.06),.82,.62+k*.125),(.06,1.7,.075),si,bev=.012)
        for q in(yF+.95,2.05):
            m.lathe((g*(w-.02),q,.47),(g,0,0),[(0,.55),(.012,.55)],nv,32)
            if q<0:   # flared front arch
                A_=[math.pi*k/16-.05+.1*k/16 for k in range(17)]; pt=lambda a,rr,xx:(g*xx,q+rr*math.cos(a),.45+rr*math.sin(a))
                for k in range(16):
                    a0,a1=A_[k],A_[k+1]; m.quad(pt(a0,.52,w+.075),pt(a1,.52,w+.075),pt(a1,.60,w+.075),pt(a0,.60,w+.075),nv); m.quad(pt(a0,.60,w+.075),pt(a1,.60,w+.075),pt(a1,.64,w+.01),pt(a0,.64,w+.01),te); m.quad(pt(a0,.52,w+.075),pt(a1,.52,w+.075),pt(a1,.52,w-.10),pt(a0,.52,w-.10),nv)
    F.obj(name+'_face',col,e,recalc=False); m.obj(name+'_body',col,e); from arena import text
    t=text('B7  218',.155,emit('plate_t','#1C1A30'),col,(0,yF-.238,.58),(R(90),0,0)); t.parent=e
    e['w']=[wheel(f'{name}_w{i}',col,e,(g*(w-.06),yw,.43),.43,.26,g,'#A8A6CC',rim=True).name for i,(g,yw) in enumerate(((1,yF+.95),(-1,yF+.95),(1,2.05),(-1,2.05)))]; return e
def truck_side(col,name='truck'):
    """the same van for the wheel close-up: only the left side, long body, guards, step, mud flap, turned front wheels (all sizes solved from the picture)"""
    e=empty(name,col); w=1.15; m=Mesh(); te=T('ts_t','#1787A8','#7F86B8'); bx=T('ts_b','#1C9EB0','#7F86B8'); dk=T('ts_d','#115372','#7F86B8'); nv=T('ts_n','#14152C','#8E86B8'); n2=T('ts_n2','#11203F','#8E86B8'); wh=emit('tk_w','#FFF0CE'); si=T('ts_s','#A49CCB','#9A90C4'); sl=T('ts_l','#C6B2D6','#9A90C4'); am=emit('tk_am','#FFB92E'); lm=emit('tk_lamp','#FFFFFF',1.15); st=emit('tk_sl','#2E5E90')
    yC,yB,yF=-.12,4.5,-2.86; X=-w-.03
    # box: body, corner post, stripes, dashes
    m.box((0,(yC+yB)/2,1.98),(2*w+.06,yB-yC,2.0),bx); m.box((X+.01,yC+.09,1.98),(.05,.20,2.0),si); m.box((X-.02,yC+.17,1.98),(.012,.012,2.0),n2); m.box((X+.02,yC-.10,1.95),(.05,.20,1.4),sl)
    for k in range(5): m.box((X-.02,yC+.06,1.06+k*.22),(.012,.03,.03),n2)
    m.box((X+.005,(yB+.1)/2,1.20),(.03,yB-.1,.105),am); m.box((X+.004,(yB+.1)/2,1.285),(.03,yB-.1,.05),wh); m.box((X+.004,(yB+.1)/2,1.125),(.03,yB-.1,.03),wh); m.box((X+.002,(yB+.1)/2,1.315),(.03,yB-.1,.012),n2); m.box((X+.01,(yB+.1)/2,1.0),(.03,yB-.1,.17),dk); m.box((0,yB/2,.86),(2*w-.1,yB,.12),nv)
    for k in range(13): m.box((X-.008,.24+k*.36,1.035),(.02,.21,.06),am if k%2==0 else wh,bev=.01)
    m.quad((X-.004,4.49,1.28),(X-.004,.03,1.28),(X-.004,.03,3.21),(X-.004,4.49,3.21),tx('bread','#B8A8D0'))
    # guard rails between the wheels
    m.box((-w+.10,.86,.56),(.04,2.12,.52),T('ts_g','#8A84AE','#8E86B8')); m.box((X+.04,.86,.755),(.06,2.12,.125),sl,bev=.012); m.box((X+.04,.86,.385),(.06,2.12,.125),sl,bev=.012)
    for y in(.10,1.62): m.box((X+.055,y,.56),(.05,.07,.54),nv)
    m.box((X+.05,.86,.60),(.05,2.0,.05),si)
    # cab: door panel, seam, sill, step, flap, inner wheel house
    m.box((0,(yC+yF)/2,1.75),(2*w,yC-yF,1.70),te); m.box((X+.005,-.62,.68),(.05,.62,.62),dk,bev=.03); m.box((X-.004,-.55,.425),(.13,.74,.15),si,bev=.02); m.box((X-.004,-.50,.355),(.12,.60,.05),sl,bev=.01); m.box((X+.03,-.40,.30),(.06,1.1,.12),nv); m.box((X+.02,-1.00,.42),(.10,.045,.64),nv); m.box((-w+.14,-1.6,.62),(.05,1.5,.72),nv); m.box((-w+.10,-1.13,.60),(.10,.10,.62),te)
    m.poly([(X+.004,yC,1.29),(X+.004,yC,1.375),(X+.004,yF,1.24),(X+.004,yF,1.155)],(.02,0,0),wh); m.poly([(X+.012,-.9,1.005),(X+.012,-.9,1.02),(X+.012,yF,.905),(X+.012,yF,.89)],(.02,0,0),n2)
    m.box((X+.02,-.42,1.42),(.05,.05,.05),nv); m.box((X-.01,-.52,1.47),(.03,.26,.035),nv,bev=.01)
    # nose block, bumper, lamp, grille
    m.box((0,(-2.30+yF)/2,.62),(2*w+.08,-2.30-yF,.58),dk,bev=.05); m.box((0,yF-.02,.52),(2*w+.02,.34,.34),n2,bev=.06); m.box((0,-2.62,.33),(2*w-.12,.56,.10),nv); m.box((.98,.8,.50),(.05,7.2,.72),nv); m.box((.05,.8,.004),(2.5,7.6,.004),emit('ts_sh','#100E20')); m.box((0,yF-.10,.655),(2*w+.10,.26,.19),si,bev=.03); m.box((0,yF-.10,.735),(2*w+.06,.22,.05),sl,bev=.02); m.box((0,yF-.236,.62),(.54,.012,.19),emit('plate_y2','#FFBE36'))
    m.box((0,yF-.01,1.12),(1.44,.09,.60),si,bev=.04); m.box((0,yF-.05,1.12),(1.30,.05,.52),n2,bev=.02); [m.box((0,yF-.08,.92+k*.082),(1.2,.02,.018),st) for k in range(6)]; m.box((0,yF-.10,1.33),(.19,.05,.125),wh,bev=.02)
    for g in(1,-1): m.box((g*.90,yF-.02,1.10),(.40,.09,.32),si,bev=.035); m.box((g*.90,yF-.065,1.10),(.31,.04,.24),lm,bev=.015); m.box((g*.92,yF-.05,.845),(.40,.08,.10),am,bev=.02)
    # wheel arch: dark band and the flare below it
    A_=[-.10+(math.pi*.93)*k/22 for k in range(23)]; pt=lambda a,rr,xx:(xx,-1.62-rr*1.03*math.cos(a),.43+rr*math.sin(a))
    for k in range(22):
        a0,a1=A_[k],A_[k+1]; m.quad(pt(a0,.505,X-.03),pt(a0,.555,X-.03),pt(a1,.555,X-.03),pt(a1,.505,X-.03),nv); m.quad(pt(a0,.555,X-.03),pt(a0,.555,X+.03),pt(a1,.555,X+.03),pt(a1,.555,X-.03),nv); m.quad(pt(a0,.47,X+.02),pt(a0,.505,X-.03),pt(a1,.505,X-.03),pt(a1,.47,X+.02),te)
    m.obj(name+'_body',col,e,recalc=False)
    e['w']=[wheel(f'{name}_w{i}',col,e,(g*(w-.08),yw,.43),.43,.30,g,blur=True).name for i,(g,yw) in enumerate(((1,-1.6),(-1,-1.6),(1,3.09),(-1,3.09)))]
    for n in e['w'][:2]: bpy.data.objects[n].rotation_euler[2]=.315
    return e
def spin(e,col,ang,f=None):
    for n in e['w']: o=bpy.data.objects[n]; o.rotation_euler[0]=ang; f is not None and o.keyframe_insert('rotation_euler',frame=f)
def car(col,color,name='car',k=1.0,back=True):
    """parked car seen from behind/front, long axis Y, tail at -Y"""
    e=empty(name,col); m=Mesh(); b=T('car_'+color,color,'#8E80BC'); nv=T('tk_n','#1B2246','#8E86B8'); gl=T('car_gl','#2C5A74','#8E86B8'); rd=emit('car_red','#FF5A38',1.1); wh=emit('car_wh','#F4F2FF'); L=4.2; w=.92
    m.box((0,0,.72),(w*2,L,.58),b,bev=.10); m.poly([(-w+.10,-1.55,1.00),(-w+.10,1.15,1.00),(-w+.18,.55,1.52),(-w+.18,-1.35,1.52)],(2*w-.24,0,0),b)
    m.quad((-w+.22,-1.555,1.05),(w-.22,-1.555,1.05),(w-.28,-1.385,1.45),(-w+.28,-1.385,1.45),gl); [m.quad((g*(w-.095),-1.3,1.06),(g*(w-.095),.95,1.06),(g*(w-.165),.48,1.44),(g*(w-.165),-1.2,1.44),gl) for g in(1,-1)]
    m.box((0,-L/2-.02,.52),(w*2+.02,.14,.20),nv,bev=.03); m.box((0,-L/2-.012,.80),(1.70,.03,.20),nv)
    for g in(1,-1): m.box((g*.70,-L/2-.03,.80),(.34,.03,.13),rd)
    m.box((0,-L/2-.03,.80),(.52,.03,.17),wh); [m.box((-.18+.09*i,-L/2-.047,.80),(.045,.008,.10),nv) for i in range(5)]
    for g in(1,-1):
        for y in(-1.25,1.25): m.lathe((g*(w-.10),y,.33),(g,0,0),[(-.1,.33),(.10,.33),(.11,.24),(.115,.10)],T('tyre','#23203A','#8A84A8'),20)
    m.obj(name+'_b',col,e); e.scale=(k,)*3; return e
def lotcar(col,color,name='lotcar',seat=False):
    """car of the night parking lot at its measured size: tail plate at y=0, long axis +Y, wheels on z=0"""
    e=empty(name,col); m=Mesh(); b=T('car_'+color,color,'#8E80BC'); dk=emit('lc_dk','#17132E'); gl=emit('lc_gl','#1D3C56'); gs=emit('lc_gs','#2F6C96'); st=emit('lc_st','#3F6F90'); rd=emit('lc_red','#FF4938',1.05); og=emit('lc_og','#FFBE78',1.05); wh=emit('lc_wh','#FBFAF4'); L=5.4
    m.box((0,L/2,.80),(3.0,L,1.12),b,bev=.17); m.box((0,L/2+.02,1.36),(2.84,L-.5,.12),b,bev=.03)
    m.box((0,2.35,1.86),(2.70,3.3,.92),b,bev=.05); m.box((0,2.35,2.31),(2.80,3.44,.10),b,bev=.04)   # cabin and roof plate
    y=.70-.012; m.quad((-1.13,y,1.46),(1.13,y,1.46),(1.13,y,2.16),(-1.13,y,2.16),gl)
    for x,a,w,h in((-.45,24,.16,.5),(-.20,-18,.10,.34),(.30,26,.08,.42),(.46,24,.10,.5),(.70,-20,.07,.26),(.84,22,.12,.36)):   # brush strokes on the glass
        c,s_=math.cos(R(a)),math.sin(R(a)); P=[(x+u*c+v*s_,y-.004,1.80-u*s_+v*c) for u,v in((-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2))]; m.quad(*[(q[0],q[1],min(2.15,max(1.47,q[2]))) for q in P],st)
    if seat: Q=[(-.86+.30*math.cos(R(t)),y-.006,1.46+.27*math.sin(R(t))) for t in range(0,181,15)]; m.add(Q,[list(range(len(Q)))],emit('lc_seat','#7C4C50'))
    for g in(1,-1):
        X=g*(1.35+.012); m.quad((X,.95,1.46),(X,3.75,1.46),(X,3.75,2.18),(X,.95,2.18),gs); m.box((g*1.355,2.45,1.82),(.03,.13,.74),b)
        for yy in(1.05,4.2): m.lathe((g*1.28,yy,.40),(g,0,0),[(-.12,.40),(.16,.40),(.17,.28),(.175,.10)],T('tyre','#23203A','#8A84A8'),20)
        m.box((g*1.046,-.02,.911),(.85,.10,.24),rd); m.quad((g*1.046-.235,-.075,.845),(g*1.046+.235,-.075,.845),(g*1.046+.235,-.075,.925),(g*1.046-.235,-.075,.925),og)
    m.box((0,-.005,.695),(2.34,.05,.19),dk); m.box((0,-.03,.31),(2.42,.12,.18),dk); m.box((0,-.05,.655),(.76,.06,.27),wh); [m.box((-.22+.11*i,-.085,.655),(.055,.008,.15),dk) for i in range(5)]
    m.obj(name+'_b',col,e); return e
def jar(col,name='jar',parent=None,h=.27,r=.088,split=True,market=False):
    """origin at the bottom centre; label faces -Y. returns (jar, lid)"""
    r=.0976 if market else r; e=empty(name,col); e.parent=parent; m=Mesh(); g1=T('jar_g','#9CCB3C' if market else '#74A04C','#8FA070',.0,thr=-.25); g2=emit('jar_hl','#DDF59A' if market else '#A9C47C'); lb=T('jar_lb','#F6EDC2','#C8B0B0',thr=-.5); gd=T('jar_gd','#4F7A3A','#8FA070')
    m.lathe((0,0,0),(0,0,1),[(0,r*.86),(.012,r*.97),(.03,r),(h*.80,r),(h*.88,r*.90),(h*.93,r*.80),(h,r*.80)] if market else [(0,r*.94),(.006,r*.99),(.014,r),(h*.875,r),(h*.90,r*.97),(h*.905,r*.88),(h,r*.88)],g1,32)
    m.lathe((0,0,0),(0,0,1),[(h*.27,r+.0005),(h*.271,r+.003),(h*.68,r+.003),(h*.681,r+.0005)],lb,32)
    for a,b,z0,z1 in((-62,-50,.03,h*.22),(-62,-50,h*.73,h*.82),(-44,-38,.03,h*.22),(48,56,.03,h*.20)):
        P=lambda t,z:((r+.0012)*math.sin(R(t)),-(r+.0012)*math.cos(R(t)),z); m.quad(P(a,z0),P(b,z0),P(b,z1),P(a,z1),g2)
    if not market: m.lathe((0,0,0),(0,0,1),[(h*.90,r*.98),(h*.905,r*.90),(h*.955,r*.90),(h*.965,r*.94),(h*.99,r*.94)],T('jar_nk','#9DBD84','#8FA070',thr=-.4),28)
    m.obj(name+'_b',col,e,.0065); W=.112 if market else .128; q=Mesh(); H=h*(.13 if market else .20); y_=-(r+.0065); q.quad((-W/2,y_,h*.47-H/2),(W/2,y_,h*.47-H/2),(W/2,y_,h*.47+H/2),(-W/2,y_,h*.47+H/2),emit('pickles',tex=TEX+'pickles.png'),((0,0),(1,0),(1,1),(0,1)))
    q.obj(name+'_t',col,e,recalc=False); l=empty(name+'_lid',col); l.parent=e; l.location=(0,0,h*.955); k=Mesh(); yl=T('jar_lid','#E3A63C','#B8909A',thr=-.3); yd=emit('jar_lidl','#C98A22'); k.lathe((0,0,0),(0,0,1),[(0,r*.96),(.004,r*1.0),(.042,r*1.0),(.050,r*.94)],yl,32)
    for i in range(16): t=2*math.pi*i/16; k.box(((r*1.003)*math.sin(t),-(r*1.003)*math.cos(t),.022),(.0022,.003,.022),yd,Matrix.Rotation(t,3,'Z'))
    k.obj(name+'_l',col,l,.0065); return e,l
def bag(col,name='bag',bread=True):
    e=empty(name,col); m=Mesh(); b=emit('bag_b2','#DB9650'); s=emit('bag_s2','#A65F35'); t=emit('bag_t2','#F4DEA4'); t2=emit('bag_t3','#DDB27C'); w,d,h=.30,.20,.33
    m.box((0,0,h/2),(w,d,h),s); m.quad((-w/2,-d/2-.001,0),(w/2,-d/2-.001,0),(w/2,-d/2-.001,h),(-w/2,-d/2-.001,h),b); m.box((0,0,h+.012),(w+.016,d+.016,.036),t2); m.quad((-w/2-.008,-d/2-.009,h-.006),(w/2+.008,-d/2-.009,h-.006),(w/2+.008,-d/2-.009,h+.030),(-w/2-.008,-d/2-.009,h+.030),t); m.box((w/2-.004,-d/2-.002,h/2),(.012,.006,h),t); m.add([(.0755*math.cos(a)*1.0,-d/2-.002,.165+.0755*math.sin(a)) for a in [2*math.pi*k/24 for k in range(24)]],[list(range(24))],emit('bag_c','#F2DDA8'))
    lf=emit('bag_lf','#2E7A56'); m.add([(-.036,-d/2-.004,.135),(-.030,-d/2-.004,.180),(.012,-d/2-.004,.200),(.040,-d/2-.004,.198),(.034,-d/2-.004,.160),(.006,-d/2-.004,.138)],[list(range(6))],lf); m.quad((-.055,-d/2-.0045,.112),(-.049,-d/2-.0045,.106),(.014,-d/2-.0045,.172),(.008,-d/2-.0045,.178),lf); m.obj(name+'_b',col,e,.007)
    f=Mesh(); br=emit('bread3','#E39A3E'); bl=emit('bread_l','#F7DDA0'); cu=emit('cuc2','#76B948'); cu2=emit('cuc3','#9AC653'); cl=emit('cuc_l','#C9E68A'); og=emit('orng2','#F0772C')
    p0,p1=V((-.10,0,.22)),V((-.135,-.02,.60)); bread and f.add(*geo.loft(geo.tube(p0,p1,geo.round_prof((p1-p0).length,.062,5),16)),br,smooth=True); f.ball((-.075,.045,.40),.060,emit('let1','#4FA05A'),18); f.ball((.035,.05,.375),.052,emit('let2','#4E9A46'),18)
    for k in range(4 if bread else 0): q=p0.lerp(p1,.50+.12*k); f.box(q+V((0,-.060,0)),(.070,.012,.014),bl,Matrix.Rotation(R(-24),3,'Y'))
    for ci,(a,b,r) in enumerate((((.0,.02,.25),(.015,.02,.47),.056),((.05,.03,.25),(.215,.0,.545),.050),((.05,-.03,.25),(.125,-.05,.440),.056))):
        a,b=V(a),V(b); f.add(*geo.loft(geo.tube(a,b,geo.round_prof((b-a).length,r,5),14)),cu2 if ci==2 else cu,smooth=True); q=a.lerp(b,.55); w_=b-a; f.cyl(q+V((0,-r*.97,0)),b.lerp(a,.12)+V((0,-r*.97,0)),.0045,cl,6)
    f.ball((-.012,-.055,.392),.055,og,18); f.box((-.012,-.055,.450),(.012,.012,.018),lf); f.obj(name+'_f',col,e,.007); return e
def scooter(col,name='scooter',h=.735):
    """rider faces -Y; deck along Y"""
    e=empty(name,col); m=Mesh(); wh=emit('sc_w','#E4DAD8'); te=emit('sc_t','#43BCAC'); og=T('sc_o','#F0A84A','#B8909A',thr=-.2); gr=T('sc_g','#C9C4DE','#A8A0CC',thr=-.2); nv=T('tyre','#23203A','#8A84A8')
    m.box((0,.02,.115),(.115,.52,.030),og,bev=.012); m.cyl((0,-.27,.12),(0,-.213,h-.008),.0135,wh,12); m.box((0,-.213,h),(.232,.020,.034),te); m.box((0,-.255,.13),(.05,.09,.05),wh)
    m.obj(name+'_b',col,e); w=[]
    for i,y in enumerate((-.315,.315)):
        k=Mesh(); k.lathe((0,0,0),(1,0,0),[(-.022,.068),(-.018,.074),(.018,.074),(.022,.068)],nv,24); [k.lathe((g*.021,0,0),(g,0,0),[(0,.058),(.006,.057),(.007,.026)],gr,18) for g in(1,-1)]; [k.lathe((g*.027,0,0),(g,0,0),[(0,.026),(.003,.024)],nv,12) for g in(1,-1)]
        o=k.obj(f'{name}_w{i}',col,e); o.location=(0,y,.078); w.append(o.name)
    e['w']=w; return e
def phone(col,name='phone'):
    m=Mesh(); m.box((0,0,0),(.075,.010,.15),T('tk_n','#1B2246','#8E86B8'),bev=.004); m.quad((-.033,-.0056,-.065),(.033,-.0056,-.065),(.033,-.0056,.065),(-.033,-.0056,.065),emit('ph_sc','#7EC8F2')); m.quad((-.033,.0056,-.065),(.033,.0056,-.065),(.033,.0056,.065),(-.033,.0056,.065),emit('ph_sc','#7EC8F2')); m.quad((-.012,.0058,.02),(.012,.0058,.02),(.012,.0058,.044),(-.012,.0058,.044),emit('ph_r','#E8505A')); return m.obj(name,col,None,.006)
def cup(col,name='cup',coffee=False):
    m=Mesh(); a=T('cup_r','#E2463E' if not coffee else '#F0E2D0','#B08A98',thr=-.3); w=T('cup_w','#FFF3E2','#C0A8B8',thr=-.3); m.lathe((0,0,0),(0,0,1),[(0,.045),(.16,.062)],a,20); m.lathe((0,0,0),(0,0,1),[(.05,.0505),(.051,.0525),(.095,.056),(.096,.054)],w if not coffee else T('cup_s','#8A5A48','#B08A98'),20); m.lathe((0,0,0),(0,0,1),[(.158,.066),(.176,.066)],w if not coffee else T('cup_l','#3A2A3E','#B08A98'),20)
    if not coffee: m.cyl((0,0,.17),(.0,0,.25),.007,emit('straw','#F7C34A'),8); m.cyl((0,0,.25),(-.035,0,.268),.007,emit('straw','#F7C34A'),8)
    return m.obj(name,col,None,.007)
def _held(fn):
    """things in the hands belong to the characters: no lens blur, their colours are measured with them"""
    def g(col,*a,**k):
        r=fn(col,*a,**k)
        if not k.get('market'):
            for e in (r if isinstance(r,tuple) else (r,)):
                if hasattr(e,'children_recursive'): [setattr(o,'pass_index',60) for o in (e,*e.children_recursive)]
        return r
    return g
jar,bag,heldrock,scooter=map(_held,(jar,bag,heldrock,scooter))
