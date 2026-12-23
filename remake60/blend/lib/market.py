"""Shop interior, measured with scripts/20_market_fit.py: back edge of the counter is y=0, its top z=.98; the hero stands behind it."""
import bpy, math
from mathutils import Vector as V, Matrix
import toon, props, geo
from toon import toon as T, emit
from props import Mesh, tx, TEX
from city import *
L_=V((-.50,-.62,.60)).normalized()
def mixc(a,b,t): A=[int(a[i:i+2],16) for i in(1,3,5)]; B=[int(b[i:i+2],16) for i in(1,3,5)]; return '#%02X%02X%02X'%tuple(int(p+(q-p)*t) for p,q in zip(A,B))
def flat(c): return emit('mkf_'+c,c)
def gem(m,c,r,tones,rot=0,n=7):
    """cut-gem fruit: big flat facets in four baked tones"""
    ring=[(-90,0),(-55,.5),(-12,0),(30,.5),(62,0),(90,0)]; P=[]
    for el,o in ring: P.append([V((math.cos(R(el))*math.cos(2*math.pi*(k+o)/n+rot),math.cos(R(el))*math.sin(2*math.pi*(k+o)/n+rot),math.sin(R(el))*.93)) for k in range(n)])
    for i in range(len(P)-1):
        for k in range(n):
            for f in((P[i][k],P[i][(k+1)%n],P[i+1][(k+1)%n],P[i+1][k]),):
                q=[p for j,p in enumerate(f) if all((p-g).length>1e-4 for g in f[:j])]
                if len(q)<3: continue
                nn=sum(q,V()).normalized(); d=nn.dot(L_); t=tones[0 if d>.80 else 1 if d>.42 else 2 if d>-.05 else 3]; m.add([V(c)+p*r for p in q],[list(range(len(q)))],flat(t))
def jar8(m,x,y,z,col,h=.225,r=.080):
    """shelf jar: prism with a few flat tones, paper label with a dot, yellow lid"""
    A=[-92,-58,-28,34,66,92]; tn=[mixc(col,'#FFFFFF',.22),mixc(col,'#FFE9C0',.38),col,mixc(col,'#1A2A50',.10),mixc(col,'#2A1A50',.30)]; ln=['#C9C6A8','#E9E0BC','#DDD5B2','#D0C6A6','#A89E96']
    def ring(rr,zz): return [V((x+rr*math.sin(R(a)),y-rr*math.cos(R(a)),z+zz*h)) for a in A]
    for (r0,z0),(r1,z1),c in(((r*.90,0),(r,.05),tn),((r,.05),(r,.22),tn),((r*1.01,.22),(r*1.01,.60),ln),((r,.60),(r,.68),tn),((r,.68),(r*.66,.84),tn)):
        a,b=ring(r0,z0),ring(r1,z1)
        for k in range(5): m.quad(a[k],a[k+1],b[k+1],b[k],flat(c[k]))
    a,b=ring(r*.70,.83),ring(r*.70,.985)
    for k,c in enumerate(('#F0C860','#F7D478','#DDA23C','#CC8E30','#A86C2C')): m.quad(a[k],a[k+1],b[k+1],b[k],flat(c))
    m.quad(*[V((x+g*r*.7,y-q,z+.985*h)) for g,q in((-1,0),(1,0),(.55,r*.6),(-.55,r*.6))],flat('#F7DC8A'))
    c=V((x-r*.30,y-r*.95,z+.41*h)); d=V((-.30,-.95,0)).normalized(); s=V((-d.y,d.x,0)); m.add([c+d*.012+(s*math.cos(2*math.pi*k/12)+V((0,0,1))*math.sin(2*math.pi*k/12))*r*.40 for k in range(12)],[list(range(12))],flat(mixc(col,'#8A3A20',.12)))
def cbox(m,c,d,front,top,side,side2=None,bev=0):
    """box with its own flat colour per visible face"""
    x,y,z=c; a,b,h=d[0]/2,d[1]/2,d[2]/2; m.quad((x-a,y-b,z-h),(x+a,y-b,z-h),(x+a,y-b,z+h),(x-a,y-b,z+h),flat(front)); m.quad((x-a,y-b,z+h),(x+a,y-b,z+h),(x+a,y+b,z+h),(x-a,y+b,z+h),flat(top)); m.quad((x-a,y+b,z-h),(x-a,y-b,z-h),(x-a,y-b,z+h),(x-a,y+b,z+h),flat(side)); m.quad((x+a,y-b,z-h),(x+a,y+b,z-h),(x+a,y+b,z+h),(x+a,y-b,z+h),flat(side2 or side)); m.quad((x-a,y-b,z-h),(x-a,y+b,z-h),(x+a,y+b,z-h),(x+a,y-b,z-h),flat(side))
def rbox(m,x0,x1,z0,z1,y,mat,b=.03,n=4):
    """flat plate with round corners"""
    q=[]
    for cx,cz,a0 in((x1-b,z1-b,0),(x0+b,z1-b,90),(x0+b,z0+b,180),(x1-b,z0+b,270)): q+=[(cx+b*math.cos(R(a0+90*k/n)),y,cz+b*math.sin(R(a0+90*k/n))) for k in range(n+1)]
    m.add(q,[list(range(len(q)))],mat)
def soft(c,x,y,w,d,k='',z=.9815):
    m=Mesh(); m.quad((x-w/2,y-d/2,z),(x+w/2,y-d/2,z),(x+w/2,y+d/2,z),(x-w/2,y+d/2,z),emit('mk_soft'+k,tex=TEX+f'soft{k}.png',alpha=True)); return m.obj('mk_soft',c,recalc=False)
def build():
    c=bpy.data.collections.new('MARKET'); bpy.context.scene.collection.children.link(c); A={'col':c}; Y=2.17; F=flat
    # wall, tiles with the light of the hidden lamp, window
    m=Mesh(); m.quad((-1.42,2.34,1.16),(.30,2.34,1.16),(.30,2.34,2.20),(-1.42,2.34,2.20),emit('mk_tile',tex=TEX+'mk_tiles.png')); m.quad((-5,Y+.1,0),(-1.42,Y+.1,0),(-1.42,Y+.1,4),(-5,Y+.1,4),F('#184B6C')); m.quad((-5,Y+.18,0),(6,Y+.18,0),(6,Y+.18,1.2),(-5,Y+.18,1.2),F('#40305A'))
    m.box((.322,Y+.02,2.2),(.062,.20,2.9),F('#3E2F55')); m.box((.274,Y-.03,1.68),(.013,.012,1.0),F('#F5DE92')); m.box((.291,Y-.01,1.68),(.020,.05,1.0),F('#241F3C'))
    for k in range(-3,2):   # wall cupboards
        x=-.0365-.675*(1-k); m.box((x,2.26,2.78),(.675,.20,1.10),F('#26304C')); m.box((x,2.15,2.79),(.632,.03,1.05),F('#1F6E86'),bev=.012); rbox(m,x-.288,x+.288,2.286,3.2,2.132,F('#2A90A5'),.02); m.box((x+.01,2.115,2.312),(.150,.03,.040),F('#F2C544'),bev=.012)
    m.box((-.56,2.25,2.212),(1.72,.20,.030),F('#26233E')); m.box((-.56,2.143,2.192),(1.72,.012,.022),emit('mk_led','#FFE9A0',1.05)); m.box((-.56,2.25,2.166),(1.72,.19,.030),F('#2B2644'))
    # lower cupboards, worktop
    m.box((0,2.02,.55),(12,.30,1.10),F('#40305A'))
    for k in range(-5,7):
        x=-.905+.784*k; m.box((x,1.875,.88),(.735,.05,.37),F('#1D5670'),bev=.012); m.quad((x+.05,1.847,.70),(x+.36,1.847,.70),(x+.36,1.847,1.058),(x+.20,1.847,1.058),F('#2B5C72')); m.box((x+.02,1.835,1.025),(.262,.03,.030),F('#EFC04A'),bev=.010)
    m.box((0,2.09,1.120),(12,.50,.075),F('#C8703A')); m.quad((-6,1.843,1.1585),(6,1.843,1.1585),(6,2.34,1.1585),(-6,2.34,1.1585),F('#E08848')); m.box((0,1.843,1.147),(12,.010,.018),F('#F8DE96')); m.quad((-6,1.848,1.03),(6,1.848,1.03),(6,1.845,1.084),(-6,1.845,1.084),F('#33264A'))
    m.box((3.15,Y+.0,1.205),(5.6,.10,.09),F('#7A4A5E')); m.box((3.15,Y-.055,1.243),(5.6,.012,.016),F('#F0C878'))
    # window bars; the awning outside
    m.box((3.15,Y-.0,2.44),(5.6,.14,.088),F('#73405B')); m.box((3.15,Y-.075,2.486),(5.6,.012,.020),F('#F5DE92'))
    for x in(1.595,3.02): m.box((x,Y-.03,2.6),(.185,.20,2.8),F('#47335E')); m.box((x-.05,Y-.131,2.6),(.085,.006,2.8),F('#2E2750')); m.box((x+.008,Y-.135,2.6),(.017,.012,2.8),F('#F0D48C'))
    for k in range(-2,14): x=.573+.284*k; m.quad((x,Y+.18,2.565),(x+.284,Y+.18,2.565),(x+.284,Y+.18,3.6),(x,Y+.18,3.6),F('#FBFEC7' if k%2 else '#FEA668'))
    m.obj('mk_back',c,recalc=False)
    w=Mesh(); Q=5.4; w.quad((-1.5,Q+.6,.8),(7.5,Q+.6,.8),(7.5,Q+.6,4.2),(-1.5,Q+.6,4.2),emit('mk_sky',tex=TEX+'sky_shop.png',fogged=False),((0,0),(1,0),(1,1),(0,1)))
    w.ball((2.32,Q+.4,1.96),.16,F('#FFF0B8'),18)
    for i,(x,h,ww,cb,cw) in enumerate(((.10,2.1,.6,'#B582B0','#FBCF9C'),(.90,2.22,.68,'#D98AA0','#F7C49A'),(1.72,1.98,.96,'#B582B0','#FBCF9C'),(1.50,2.07,.29,'#A878AC','#B582B0'),(2.48,2.23,.53,'#C887A4','#F7C49A'),(2.93,1.95,.5,'#A878AC','#C48AB4'),(3.39,2.14,.57,'#A070AC','#B582B0'),(4.15,2.97,.88,'#D8A0AC','#FFDC8C'),(5.0,2.2,.7,'#B582B0','#F7C49A'),(5.8,2.45,.8,'#C887A4','#FBCF9C'))):
        y=Q-.02*i; w.quad((x-ww/2,y,0),(x+ww/2,y,0),(x+ww/2,y,h),(x-ww/2,y,h),F(cb)); w.quad((x-ww/2-.02,y-.004,h-.045),(x+ww/2+.02,y-.004,h-.045),(x+ww/2+.02,y-.004,h),(x-ww/2-.02,y-.004,h),F(mixc(cb,'#6A4A8A',.25)))
        if ww>.4:
            for a in range(int(ww/.20)):
                for b in range(8):
                    if (a*3+b*5+i)%4==0: continue
                    q=x-ww/2+.07+.20*a; z=h-.22-.20*b; w.quad((q,y-.006,z),(q+.09,y-.006,z),(q+.09,y-.006,z+.11),(q,y-.006,z+.11),F(cw if (a+b*2+i)%3 else mixc(cb,'#6A4A8A',.3)))
    w.obj('mk_win',c,recalc=False)
    # tins under the lamp
    for x,q in((-.896,'#E0763A'),(-.660,'#2FA9B4'),(-.424,'#7E4F98')):
        t=Mesh(); A_=[-92,-55,-22,30,62,92]; y=2.0; tn=[mixc(q,'#FFFFFF',.10),mixc(q,'#FFFFFF',.32),q,mixc(q,'#20204A',.10),mixc(q,'#20204A',.32)]
        for k in range(5):
            a,b=[V((x+.098*math.sin(R(g)),y-.098*math.cos(R(g)),0)) for g in A_[k:k+2]]; t.quad(a+V((0,0,1.155)),b+V((0,0,1.155)),b+V((0,0,1.425)),a+V((0,0,1.425)),F(tn[k])); a2,b2=[V((x+.103*math.sin(R(g)),y-.103*math.cos(R(g)),0)) for g in A_[k:k+2]]; t.quad(a2+V((0,0,1.42)),b2+V((0,0,1.42)),b2+V((0,0,1.455)),a2+V((0,0,1.455)),F('#241F48' if k!=1 else '#3A3466'))
        for r0,r1,z_,q_,yy in((.056,.060,1.285,'#F6E7C8',-.1005),(.030,.022,1.300,q,-.1025)): t.add([(x-.010+r0*math.cos(2*math.pi*k/20),y+yy,z_+r1*math.sin(2*math.pi*k/20)) for k in range(20)],[list(range(20))],F(q_))
        t.obj('tin',c,recalc=False)
    # tall shelf with the sign
    s=Mesh(); yf=1.118; cs=dict(r='#EE7A6C',o='#E8923C',a='#F0A850',g='#6FA83C',G='#5AA860',t='#38A8BC',p='#9A5CAE',P='#8E5AB0'); s.quad((-3.4,yf+.42,.2),(-.88,yf+.42,.2),(-.88,yf+.42,2.4),(-3.4,yf+.42,2.4),F('#221F48')); cbox(s,(-.915,yf+.24,1.36),(.075,.46,1.62),'#1C5478','#2A78A0','#1F4A72','#1C4468')
    for z,row in((1.874,'aroagG'),(1.552,'gtprao'),(1.221,'pgGtPr'),(.89,'taogpr')):
        s.quad((-3.4,yf-.002,z),(-.955,yf-.002,z),(-.955,yf+.42,z),(-3.4,yf+.42,z),F('#1D3A62')); s.quad((-3.4,yf-.004,z-.062),(-.955,yf-.004,z-.062),(-.955,yf-.004,z-.012),(-3.4,yf-.004,z-.012),F('#327CA1')); s.quad((-3.4,yf-.005,z-.014),(-.955,yf-.005,z-.014),(-.955,yf-.005,z+.002),(-3.4,yf-.005,z+.002),F('#62C2DA')); s.quad((-.955,yf-.004,z-.062),(-.955,yf+.1,z-.062),(-.955,yf+.1,z),(-.955,yf-.004,z),F('#24587E'))
        for k,ch in enumerate(row): jar8(s,-1.127-.1945*(5-k),yf+.10,z+.002,cs[ch])
        for x in(-1.24,-1.80,-2.36): rbox(s,x-.081,x+.081,z-.068,z-.008,yf-.012,F('#F6C64A'),.008); [s.quad((x+q-.012,yf-.014,z-.049),(x+q+.012,yf-.014,z-.049),(x+q+.012,yf-.014,z-.025),(x+q-.012,yf-.014,z-.025),F('#3A2A4A')) for q in(-.02,.02)]
    s.obj('mk_shelf',c,recalc=False)
    g=Mesh(); g.box((-1.965,yf+.13,2.262),(2.04,.30,.262),F('#241F3E'),bev=.05); rbox(g,-2.95,-.948,2.130,2.392,yf-.036,F('#241F3E'),.05); rbox(g,-2.95,-.965,2.145,2.378,yf-.040,F('#2A9A9E'),.045); rbox(g,-2.93,-.985,2.162,2.361,yf-.044,F('#184156'),.036); g.quad((-1.72,yf-.048,2.193),(-1.19,yf-.048,2.193),(-1.19,yf-.048,2.334),(-1.72,yf-.048,2.334),emit('mk_mt',tex=TEX+'market.png',alpha=True),((0,0),(1,0),(1,1),(0,1))); g.obj('mk_sign',c,recalc=False)
    # counter
    k=Mesh(); k.quad((-4,-2.0,.98),(4,-2.0,.98),(4,0,.98),(-4,0,.98),emit('mk_ct',tex=TEX+'counter.png'),((0,0),(2,0),(2,.55),(0,.55))); k.box((0,.01,.94),(8,.02,.08),F('#402F4D')); p0,p1=V((-.02,-.245,.9808)),V((.62,-.785,.9808)); q=V((.032,.036,0)); k.quad(p0,p1,p1+q*1.4,p0+q*.6,F('#C4713F')); p0,p1=V((-.72,-.62,.9808)),V((-.30,-.98,.9808)); k.quad(p0,p1,p1+q*1.4,p0+q*.8,F('#C4713F')); k.obj('mk_counter',c,recalc=False)
    # till
    r=Mesh(); X0,X1=.517,1.42; r.poly([(X0-.02,-0.665,.985),(X0-.02,-0.265,.985),(X0-.02,-0.235,1.10),(X0-.02,-0.665,1.075)],(X1-X0,0,0),F('#1E1B39')); r.poly([(X0,-0.62,1.075),(X0,-0.235,1.085),(X0,-0.235,1.20),(X0,-0.585,1.165),(X0,-0.62,1.155)],(X1-X0,0,0),F('#1F4F7E')); r.poly([(X0,-0.485,1.16),(X0,-0.235,1.18),(X0,-0.235,1.297),(X0,-0.435,1.299),(X0,-0.485,1.288)],(X1-X0,0,0),F('#3A94BC'))
    r.quad((X0+.004,-0.621,1.072),(X1,-0.621,1.072),(X1,-0.621,1.156),(X0+.004,-0.621,1.156),F('#257690')); r.quad((X0+.004,-0.621,1.156),(X1,-0.621,1.156),(X1,-0.49,1.176),(X0+.004,-0.49,1.176),F('#1F5F80')); r.quad((X0+.004,-0.4865,1.172),(X1,-0.4865,1.172),(X1,-0.4865,1.286),(X0+.004,-0.4865,1.286),F('#43C5C3')); r.quad((X0+.02,-0.4865,1.286),(X1,-0.4865,1.286),(X1,-0.435,1.3005),(X0+.02,-0.435,1.3005),F('#8CF0E4')); r.quad((X0+.004,-0.435,1.3005),(X1,-0.435,1.3005),(X1,-0.235,1.2985),(X0+.004,-0.235,1.2985),F('#50D8D0'))
    for j,(y0,z0) in enumerate(((-0.605,1.160),(-0.53,1.172))):
        for i in range(9): x=X0+.05+.098*i; cbox(r,(x+.035,y0+.026,z0+.012),(.074,.044,.026),'#B9C6E0','#F2F6FA','#8EA4C8')
    r.quad((X0+.12,-0.6665,1.030),(X1,-0.6665,1.030),(X1,-0.6665,1.050),(X0+.12,-0.6665,1.050),F('#14122B')); cbox(r,(.592,-.43,1.37),(.062,.05,.16),'#1F1E3E','#1F1E3E','#2C2A50','#15142E')
    x0,x1,z0,z1=.356,.818,1.432,1.657; r.box(((x0+x1)/2,-.43,(z0+z1)/2),(x1-x0,.10,z1-z0),F('#181639'),bev=.04); rbox(r,x0,x1,z0,z1,-.485,F('#181639'),.05); rbox(r,x0+.036,x1-.014,z0+.019,z1-.019,-.488,F('#2B9AA0'),.030); rbox(r,x0+.043,x1-.020,z0+.026,z1-.026,-.490,F('#124050'),.024)
    cbox(r,(.955,-.24,1.312),(.23,.10,.026),'#241F3C','#3A3458','#241F3C'); r.quad((.860,-.245,1.320),(1.000,-.245,1.320),(1.005,-.230,1.478),(.862,-.230,1.478),F('#F3E2B8')); [r.quad((.880+q0,-.252+.0012*i,1.36+.020*i),(.980+q1,-.252+.0012*i,1.36+.020*i),(.980+q1,-.252+.0012*i,1.3645+.020*i),(.880+q0,-.252+.0012*i,1.3645+.020*i),F('#5A3A6A')) for i,(q0,q1) in enumerate(((0,0),(.012,-.012),(0,0),(.012,-.03),(0,-.02)))]
    r.obj('mk_reg',c,None,.0035,recalc=False); text('$ 2.99',.100,emit('rg_t','#A9F2C0',1.03),c,(.601,-.494,1.536),(R(90),0,0))
    # crate with fruit
    q=Mesh(); X1=-.650; X0=-1.55; ya,yb=-.80,-.56
    for z in(1.021,1.121): cbox(q,((X0+X1-.03)/2,ya-.012,z),(X1-X0-.03,.028,.094),'#C9783F','#E29A5C','#8A4A30'); q.quad((X0,ya-.0268,z-.044),(X1-.03,ya-.0268,z-.044),(X1-.03,ya-.0268,z-.030),(X0,ya-.0268,z-.030),F('#A85F34')); q.add([(X1-.085+.011*math.cos(2*math.pi*k/12),ya-.028,z+.011*math.sin(2*math.pi*k/12)) for k in range(12)],[list(range(12))],F('#28243E'))
    cbox(q,(X1-.015,(ya+yb)/2,1.105),(.045,yb-ya+.03,.250),'#8E4638','#A4574A','#7A3A34','#813D39'); [cbox(q,(X1+.010,yb+.006,z),(.030,.022,.075),'#BB745A','#D08A60','#A05A40') for z in(1.021,1.121)]
    q.obj('mk_crate',c,None,.0035,recalc=False); f=Mesh(); O=('#FFC46A','#F59034','#EC7A2A','#A8502A'); Yl=('#FFE67C','#F6C63E','#DDA030','#96702A'); lf=T('mk_leaf','#4FA045','#2F7A48',thr=.1)
    for i,(x,y,z,o,rt) in enumerate(((-.790,-.70,1.170,0,.2),(-.960,-.70,1.175,1,.9),(-1.125,-.70,1.165,0,.5),(-1.29,-.70,1.17,1,1.3),(-.800,-.60,1.262,0,.6),(-.965,-.60,1.300,1,.1),(-1.13,-.60,1.262,0,1.0),(-1.29,-.60,1.30,1,.4),(-.88,-.55,1.18,1,.3),(-1.05,-.55,1.19,0,.8))):
        gem(f,(x,y,z),.096,Yl if o else O,rt); a=V((x-.045,y-.05,z+.108)); 
        if i<8: b=a+V((.085,-.012,-.030 if i%2 else .02)); v,fc=geo.loft(geo.tube(a,b,geo.round_prof((b-a).length,.021,5),10)); f.add(v,fc,lf,smooth=True)
        p=V((x-.050,y-.088,z+.040)); f.quad(p,p+V((.026,-.006,.014)),p+V((.030,-.002,.024)),p+V((.002,.004,.012)),F('#FFF2C8'))
    f.obj('mk_fruit',c,None,.0035,recalc=False)
    soft(c,-.63,-.66,.32,.44); soft(c,.50,-.44,.34,.60); A['js']=soft(c,0,0,.42,.26); A['hs']=soft(c,0,0,.30,.20); toon.set_light((-.40,-.65,.65),'#FFF6EC'); toon.set_fog('#F0A08C',50,120,0); bpy.context.scene.world.node_tree.nodes['Background'].inputs[0].default_value=toon.lin('#F0B090'); return A
