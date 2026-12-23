"""Shots 22-39: night street, broken walls, bus stop, shops, flying grandstand."""
import bpy, math, json, os, random
from mathutils import Vector as V, Matrix, Euler
import toon, props, arena, night, city, actor, cutfan
from toon import toon as T, emit
from anim import *
from shots_a import carry, rot, smear, HS, RG, DUCK
LIP={int(k):v for k,v in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lip.json'))).items()}
RIM='#C98E5E'; KS=1.41   # size of the characters against the night street, from the measured cameras
for i,(t,h) in enumerate((('#4A5274','#5A3E5C'),('#56506E','#4A4668'),('#5A5F86','#7A4458'),('#3E6A74','#3E6A74'),('#6A5270','#6A5A5A'),('#4E5A7A','#4E4A66'),('#5E6890','#4E6A90'))): actor.SPEC[f'g{i}']=dict(actor.SPEC[f'c{i}'],top=t,hatc=h,hatd=h,mark=t)
def lips(f,rest='grit',hi='yell'):
    v=LIP.get(f,0); return rest if v<.10 else 'talk' if v<.28 else 'open' if v<.60 else hi
def street(S,**k): S.rim=RIM; S.A=night.build(**k); S.noglossy=True; return S.A   # the wet road mirrors the street, not the characters
def debris(S,i,t0,keep=0,**k):
    """wall i explodes at frame t0"""
    w=S.A['walls'][i]; B=w['blocks']; night.burst(B,(0,2.6,1.7),t0,S.a,S.b,seed=i+3,**k); [setattr(q,'hide_render',True) for j,o in enumerate(B) if keep and (j%keep or keep>4 and o['r'][1]<2.7) for q in [o]+list(o.children)]
def drag(S,KX,y,yr,yh,rate,ph0=0,gap=1.06,lift=.36):
    """the rival runs with the hero in his arms; KX {frame: x between them}"""
    from shots_a import CARRY, grab
    S.ks=KS; X=lambda f:curve(KX,f,True); f0=min(KX); w=lambda f:math.sin((f-f0)*.55)
    S.actor('rival',fn=lambda f:P(grab(ph0+(f-f0)*rate),pos=(X(f)+gap*.62,y+.08,0),yaw=yr))
    S.actor('hero',fn=lambda f:P(CARRY,pos=(X(f)-gap*.38,y+.25,lift+.03*w(f)),yaw=yh,fL=(.09,-.16+.10*w(f),.10,24+20*w(f),6),fR=(-.09,.26-.12*w(f),.16,46-14*w(f),-6))); return X
def fans(S,row,kinds='ccccccc',poses=None,w=6.4,phase=0,r=.29,fy=-.02,zs=.53,**k):
    """seven flat spectators on a bench; poses(f,k) -> changes of the drawing"""
    n=len(kinds); g=kinds[0]=='g'; F=[]
    for k in range(n): F.append(cutfan.Fan(S.col,f'fan_{row.name}_{k}',(cutfan.GREY if g else cutfan.LOOK)[(k+phase)%7],cutfan.POSE[(k*3+phase)%7 if g else k],row,-w/2+w*(k+.5)/n,r=r,seed=k+phase*2,fy=fy,zs=zs))
    S.late=getattr(S,'late',[])+[lambda f:[a.update(f,S._v[0],poses(f,k) if poses else {}) for k,a in enumerate(F)]]; return F
# ---------- walls and parking lot
CHASE=None
def chase(S,n,rate,ph0,yr,yh,w0=.55):
    """rival drags the hero by the collar; both heads stand where the reference shows them (blend/cam/heads_chase.json)"""
    from shots_a import CARRY, grab, by_head
    import json,os
    D=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cam','heads_chase.json')))[str(n)]; K={a:{int(f):v for f,v in d.items()} for a,d in D.items()}; f0=min(min(v) for v in K.values())
    S.ks=KS; Q=by_head(S,K['rival'],KS*1.22,hs=.83,hz=1.46); H=by_head(S,K['hero'],KS,hs=.74); w=lambda f:math.sin((f-f0)*w0)
    def rk(f): p=seat(P(grab(ph0+(f-f0)*rate)),Q(f),yr,k=KS*1.22); return P(p,vis=n!=23 or f>=489)
    S.actor('rival',fn=rk); S.actor('hero',fn=lambda f:P(CARRY,vis=n!=23 or f>=489,pos=H(f),yaw=yh,chest=(0,0,0),pelvis=(0,0,0),head=(4,0,0),hip=(0,0,0),fL=(.09,-.16+.10*w(f),.10,24+20*w(f),6),fR=(-.09,.26-.12*w(f),.16,46-14*w(f),-6))); return Q,H
def s22(S):
    street(S,shops=False,stop=False,stand=False); toon.set_light((.45,-.70,.55)); Q,H=chase(S,22,.10,.2,-62,70)
    m=night.Mesh(); m.box((10.5,28,3),(3,26,6),T('wall_k0','#4A4478','#7A70A8')); m.box((12.012,28,1.98),(.02,26,.11),emit('wall_ln0','#F4A04A')); m.obj('longwall',S.A['col'])   # long wall of the arena behind the gate
    S.camera({476:dict(P=(15,2.5,1.6),az=-46,el=-2,H=3.6,at=(.66,.60),fov=36,roll=-3)}); S.meta=dict(mb=(22,0,476,486),speed=(476,486))
def s23(S):
    street(S,shops=False,stop=False,stand='sign',front=((9.42,-1.2),)); Q,H=chase(S,23,.095,.3,-64,66)
    for i,t in enumerate((489,501,513)): debris(S,i,t)
    S.on(lambda f:[S.track(f'hit{i}',(x+1.2,3.7,.95)) for i,x in enumerate(night.WX)]); S.on(lambda f:S.track('ground',(Q(f)[0]+1.0,Q(f)[1],.2)))
    S.camera({487:dict(P=(8,3,1.6),az=30,el=0,H=6,at=(.5,.6),fov=36,roll=1)})
    S.meta=dict(shake=[(489,.02,3),(501,.02,3),(513,.02,3)],flash=(489,501,513),mb=(14,0,487,518),dust=[(489,'hit0',.46,.075),(501,'hit1',.40,.06),(513,'hit2',.40,.06)])
def s24(S):
    street(S,shops=False,stand='sign'); S.A['stand'].location.y=.46; chase(S,24,.085,.55,-50,74)
    for i,t in enumerate((489,501,513)): debris(S,i,t,**({'v':(1.5,5.5,4.5),'spread':4.2,'keep':3} if i==2 else {})); S.A['walls'][i]['e'].location.y=.46
    S.camera({519:dict(P=(0,3.3,1.6),az=13,el=2,H=3.6,at=(.52,.56),fov=36,roll=-1)}); S.meta=dict(mb=(20,0,519,540),speed=(526,540))
def shards(S,n,c0,t0,v=(-6.0,-.3,2.4),spread=3.6,seed=4,size=(.10,.34),box=(.05,1.5,2.1)):
    rd=random.Random(seed); ob=[]; ms=[emit('sh_a','#5BA2D0'),emit('sh_b','#3E7CB8'),emit('sh_c','#6FB4DA'),emit('sh_d','#1E2A58'),emit('sh_e','#D8F6FF',1.1)]
    for i in range(n):
        s=rd.uniform(*size); m=props.Mesh(); a=rd.random()*6.28; pts=[(s*math.cos(a+q)*rd.uniform(.5,1),0,s*math.sin(a+q)*rd.uniform(.6,1.2)) for q in(0,2.0,4.1)]; m.poly(pts,(0,.012,0),ms[i%4]); [m.cyl(pts[t],pts[(t+1)%3],.011 if s<.3 else .016,ms[4],4) for t in range(3) if rd.random()<.8]; o=m.obj(f'shard{i}',S.col,None,0) if 0 else m.obj(f'shard{i}',S.col)
        p=V(c0)+V((rd.uniform(-.5,.5)*box[0],rd.uniform(-.5,.5)*box[1],rd.uniform(-.5,.5)*box[2])); d=(p-V(c0)); vel=V(v)*rd.uniform(.3,1.1)+d*spread*rd.uniform(.4,1)+V((rd.uniform(-2,2),rd.uniform(-2.6,1.6),rd.uniform(-.5,2.8))); ob.append((o,p,vel,V((rd.uniform(-500,500),rd.uniform(-500,500),rd.uniform(-500,500)))))
    def up(f):
        t=(f-t0)/30
        for o,p,vel,w in ob:
            if t<0: S.put(o,p,vis=False); continue
            z=p.z+vel.z*t-7.5*t*t; th=(vel.z+math.sqrt(max(0,vel.z**2+30*max(p.z-.04,0))))/15; tt=min(t,th)+max(0,t-th)*.25; S.put(o,(p.x+vel.x*tt,p.y+vel.y*tt,max(z,.03)),tuple(w*min(t,th)),vis=True)
    S.on(up)
def cracks(S,p,q,h=2.72,n=70,seed=5):
    """the partition in the moment of the hit: a web of white lines over small tilted panes"""
    from mathutils.geometry import delaunay_2d_cdt as cdt
    rd=random.Random(seed); L=(q-p).length; c0=(L*.62,1.35); P2=[V((0,0)),V((L,0)),V((L,h)),V((0,h))]+[V((min(L,max(0,c0[0]+rd.gauss(0,L*.30))),min(h,max(0,c0[1]+rd.gauss(0,h*.32))))) for _ in range(n)]; v,_,fs=cdt(P2,[],[],0,.001)[:3]
    m=props.Mesh(); wh=emit('crk','#E6FAFF',1.1); ms=[emit('crk_a','#5F86B4'),emit('crk_b','#39597F'),emit('crk_c','#86AFCB')]; o=[rd.uniform(-.10,.10) for _ in v]; W=lambda i:(v[i].x,o[i],v[i].y)
    for f in fs:
        if rd.random()<.30: m.add([W(i) for i in f],[list(range(len(f)))],ms[rd.randrange(3)])
        for a,b in zip(f,list(f[1:])+[f[0]]):
            if rd.random()<.62: m.cyl(W(a),W(b),.013 if rd.random()<.7 else .024,wh,4)
    ob=m.obj('cracks',S.col,recalc=False); d=q-p; ob.location=p; ob.rotation_euler[2]=math.atan2(d.y,d.x); return ob
def s25(S):
    """the rival, a giant here (k 2), carries the hero in one hand through the glass partition of the bus stop"""
    A=street(S,walls=(0,0,0),stand=False,front=((-9.88,-1.28),)); S.ks=KS; from shots_a import by_head; RK=2.0
    Hh=by_head(S,{541:(.551,.455,.0350),545:(.552,.447,.0350),547:(.555,.452,.0350),549:(.562,.455,.0350),552:(.557,.445,.0350),554:(.553,.442,.0350),556:(.547,.462,.0350),558:(.552,.432,.0350)},KS,hs=.74)
    Hr=by_head(S,{541:(.643,.464,.0589),545:(.642,.474,.0589),547:(.646,.472,.0589),549:(.658,.511,.0589),551:(.650,.486,.0589),552:(.657,.471,.0589),554:(.648,.485,.0589),558:(.641,.444,.0589)},RK,hs=.83,hz=1.46)
    RB=dict(chest=(30,0,0),eye='angry',mouth='grit',sL='grip',sR='fist',hL=(.16,-.62,1.02),hR=(-.24,.20,1.02),eR=(-.3,1,-.4),eL=(.4,.2,-1),oL=((-.1,-1,.25),(.6,-.1,.8)))
    K1=dict(fR=(-.10,-.52,0,0,0),fL=(.10,.42,.12,46,0)); K2=dict(fR=(-.10,-.20,.02,4,0),fL=(.10,.40,.02,20,0)); K3=dict(fR=(-.10,-.50,0,0,0),fL=(.10,.62,.34,60,0))
    HK=dict({541:P(RG,RB,**K1),546:P(RB,**K1),549:P(RB,**K2),552:P(RB,K1),554:P(RB,K2),557:P(RB,K3)})
    S.actor('rival',fn=lambda f:seat(keyed(HK,f),Hr(f),-72,RK),k=RK/1.22)   # the rig itself makes him 1.22 of the given size
    HE=P(HS,yaw=24,hR=(-.06,-.24,.86),sR='fist',oR=((.9,-.3,-.1),(0,-1,.1)),hL=(.10,-.26,1.12),sL='fist',fL=(.14,-.16,.10,62,10),fR=(.02,.02,.10,62,0),eye='angry',mouth='line',hip=(0,0,0))
    S.actor('hero',fn=lambda f:P(HE,pos=Hh(f),rot=(0,0,0))); g=A['stop']['glass']; S.on(lambda f:S.put(g,vis=f<549)); shards(S,70,(-9.9,2.3,1.6),550,v=(-15,-1.5,-.3),spread=1.6,size=(.12,.44),box=(.05,3.0,3.0)); w=cracks(S,*A['stop']['pane'],h=3.4); S.on(lambda f:S.put(w,vis=549<=f<551)); S.on(lambda f:S.track('hit',(-9.7,2.5,1.8))); S.on(lambda f:S.track('ground',(-9.0,2.4,.3)))
    S.camera({541:dict(P=(-9,2.5,2),az=-29,el=9,H=5.2,at=(.5,.5),fov=32,roll=1)}); S.meta=dict(shake=[(549,.02,3)],flash=(549,),dust=[(550,'ground')])
def s26(S):
    street(S,walls=(0,0,0),stand=False,lot=True,front=((-25,-1.2),)); S.ks=KS; S.A['stop']['glass'].hide_render=True; X=lambda f:curve({559:-19.2,562:-21.3,567:-31.2,570:-37.7,573:-44.8},f,True); Z=lambda f:curve({559:1.7,563:2.6,567:2.9,570:2.4,573:1.7},f)
    HP={559:(.560,.412,.031),560:(.5566,.4128,.0318),562:(.5466,.418,.0328),563:(.540,.428,.0335),564:(.538,.435,.035),566:(.534,.450,.0385),568:(.533,.446,.0395),570:(.5344,.423,.0405),571:(.5354,.405,.0425),572:(.539,.392,.0445),573:(.549,.363,.0455)}   # his head in the picture: middle and radius
    def hk(f):
        a=curve({559:-14,562:-48,565:-72,568:-66,571:-34,573:-24},f); w=math.sin((f-559)*.8); rt=(a,0,curve({559:60,566:74,573:40},f)); S.look(f); e,d,r,u=S._v; t=math.tan(R(S._c['fov'])/2); x,y,rr=(curve({q:v[i] for q,v in HP.items()},f) for i in range(3)); D=.205*.98*1.41/(rr*2*t); q=e+(d+r*((x-.5)*32/9*t)-u*((y-.5)*2*t))*D-Euler([R(v) for v in rt],'XYZ').to_matrix()@(V((0,-.05,1.47))*1.41)
        return P(HS,pos=(q.x,q.y,q.z),rot=rt,hL=(.42,-.30,1.25+.1*w),hR=(-.40,-.34,1.20-.1*w),sL='grip',sR='grip',fL=(.12,-.40,.24+.05*w,10,6),fR=(-.12,-.12,.10-.05*w,30,-6),head=(18,0,0),chest=(6,0,0),eL=(1,.2,0),eR=(-1,.2,0))
    S.actor('hero',fn=hk,shadow=False).facecam=0
    S.camera({559:dict(P=lambda f:(X(f),1.9,Z(f)+1),az=-20,el=-8,H=6.0,at=(.56,.52),fov=38,roll=0)}); S.meta=dict(mb=(16,0,559,573),speed=(561,573))
SLIDE=P(HS,hip=(.0,.02,-.48),chest=(24,0,-6),pelvis=(8,0,0),head=(-20,0,4),fL=(.52,-.16,0,0,24),fR=(-.14,.16,.02,34,-12),kR=(-.6,-1,.3),kL=(.3,-1,.6),hR=(-.40,-.26,.07),oR=((-.2,-1,-.1),(0,0,-1)),sR='open',hL=(.56,-.24,.74),oL=((.9,-.2,.5),(0,-1,.2)),sL='fist',eR=(-1,.2,.3),eL=(.6,.3,-1),eye='calm')
def seat(p,q,yaw=None,k=None):
    """the head stays where the picture has it (q from by_head): a low head means low hips, a leaning chest means hips further back"""
    if yaw is not None: p.update(yaw=yaw)
    k=k or KS; a,w=R(p.get('chest',(0,0,0))[0]),R(p.get('yaw',0)); L=.60*k*math.sin(a); p.update(pos=(q[0]-L*math.sin(w),q[1]+L*math.cos(w),max(0,q[2])),hip=(0,.02,min(0,q[2])/k+.60*(1-math.cos(a)))); return p
def s27(S):
    street(S,walls=(0,0,0),stand=False,lot=False,stop=False); S.ks=KS; X=lambda f:curve({574:-49.2,578:-55.0,582:-60.1},f,True)
    from shots_a import by_head
    Q=by_head(S,{574:(.56,-1.30,.106),575:(.56,-.85,.107),576:(.50,-.48,.108),577:(.53,-.26,.109),578:(.505,-.155,.110),579:(.555,-.055,.112),580:(.525,.04,.1105),581:(.4825,.1014,.1054),582:(.4565,.1463,.098)},KS,hs=.74)
    FT=dict(fL=(.34,-.12,.0,-6,72),fR=(-.42,.10,.16,50,62)); A1=P(HS,hL=(.55,-.16,1.30),hR=(-.50,-.10,1.05),sL='open',sR='open',eL=(.6,.4,-1),eR=(-.6,.4,-1),**FT)
    def hk(f): return seat(keyed({574:A1,577:A1,579:P(FT,chest=(4,0,0),fL=(.50,-.16,0,0,72)),580:P(chest=(8,0,4)),582:P(SLIDE,fL=(.56,-.16,0,0,72),fR=(-.10,.10,.02,50,62))},f),Q(f),2)
    S.actor('hero',fn=hk); S.on(lambda f:S.track('foot',(X(f)+.7,2.1,.05)))
    S.camera({574:dict(P=lambda f:(X(f),2.5,0),az=-18,el=-2,H=1.98,at=(.54,.63),fov=35,roll=1)}); S.meta=dict(mb=(34,0,574,582),shake=[(578,.014,3)],trail=(577,'foot'))
def s28(S):
    street(S,walls=(0,0,0),stand=False,lot=False,stop=False); S.ks=KS; from shots_a import by_head
    Q=by_head(S,{583:(.4215,.4535,.0600),585:(.4255,.4504,.0592),587:(.432,.4475,.0588),590:(.4494,.4446,.0578),592:(.4601,.444,.0576),595:(.4678,.4412,.0587),598:(.4723,.4453,.0606),600:(.4738,.4479,.0615)},KS,hs=.74); X=lambda f:Q(f)[0]; Y=lambda f:Q(f)[1]; w=lambda f:math.sin(f*.9)
    S.actor('hero',fn=lambda f:P(SLIDE,pos=(X(f),Y(f),0),yaw=curve({583:-12,592:4,600:22},f),hL=(.56,-.24,.74+.03*w(f)))); S.on(lambda f:S.track('foot',(X(f)+.65,Y(f),.14)))
    S.camera({583:dict(P=(-64,2.2,.75),az=11,el=3,H=4.0,at=(.45,.64),fov=33,roll=0)})
    # the post that passes close to the camera: middle and width in parts of the picture
    bo=city.bollard(S.col,0,0); BX={584:-.17,585:.065,586:.285,587:.462,588:.60,589:.710,590:.81,591:.898,592:.98,593:1.06}; BW={584:.103,585:.095,586:.080,588:.066,590:.063,593:.062}
    BT={584:.17,585:.175,586:.20,587:.21,588:.222,589:.23,590:.24,591:.245,592:.255,593:.262}
    def post(f):
        S.look(f); e,d,r,u=S._v; T=math.tan(R(S._c['fov'])/2); zc=.2*1.22/(curve(BW,f)*2*T*16/9); q=e+d*zc+r*((curve(BX,f,True)-.5)*2*T*16/9*zc); h_=e+(d+r*((curve(BX,f,True)-.5)*2*T*16/9)-u*((curve(BT,f)-.5)*2*T))*zc; S.put(bo,(q.x,q.y,h_.z-1.15*1.22),vis=f<=593)
    S.on(post); bo.scale=(1.22,)*3
    S.meta=dict(mb=(24,0,583,595),bank=[(583,.72,.45,.62,.60),(585,.63,.46,.63,.62),(588,.57,.47,.65,.63),(592,.56,.47,.68,.66),(595,.50,.45,.71,.67),(598,.40,.43,.75,.68),(600,.36,.41,.78,.68)])
def stones(S,n,x,y,s=(.05,.20),seed=3):
    rd=random.Random(seed); m=props.Mesh(); ms=[T('stone_a','#5E5684','#9A90C0'),T('stone_b','#443E6A','#9A90C0')]
    for i in range(n):
        r=rd.uniform(*s)*rd.random()**.6+.02; p=V((rd.uniform(*x),rd.uniform(*y),r*.45)); v=[p+V((math.cos(a)*r*rd.uniform(.7,1.2),math.sin(a)*r*rd.uniform(.7,1.2),z*r)) for z,k in((-.45,0),(.35,.5)) for a in [k+6.283*j/5 for j in range(5)]]+[p+V((0,0,r*.6))]; m.add(v,[[j,(j+1)%5,5+(j+1)%5,5+j] for j in range(5)]+[[5+j,5+(j+1)%5,10] for j in range(5)],ms[i%2])
    return m.obj('stones',S.col,None,recalc=False)
H1=(-68.9,4.75,0); H2=(-66.6,2.6,0); H3=(-65.0,2.2,0)
def s29(S):
    street(S,walls=(0,0,0),stand=False,lot=False,stop=False); S.ks=KS; from shots_a import by_head
    Q=by_head(S,{601:(.556,.40,.186),602:(.545,.41,.186),604:(.508,.425,.185),606:(.484,.432,.183),607:(.487,.436,.182),608:(.4893,.4344,.1774),609:(.4954,.4364,.1746),611:(.4995,.438,.169)},KS,hs=.74); H=dict({601:P(SLIDE,yaw=30,chest=(26,0,0),head=(-10,0,0)),604:P(chest=(26,0,-14),head=(-14,4,8),hL=(.62,-.30,.74),hR=(-.34,-.34,.40),sL='fist',sR='fist',eL=(.8,.3,-.6)),606:P(chest=(26,0,-14),hL=(.56,-.34,.70),hR=(-.36,-.30,.46)),608:P(P(HS),yaw=30,chest=(22,0,-6),head=(-12,0,4),hL=(.40,-.36,.72),hR=(-.40,-.16,.62),sL='fist',sR='fist'),611:P(STAND,yaw=30,chest=(14,0,0),head=(-8,0,0),hL=(.36,-.10,.62),hR=(-.36,-.10,.62),sL='fist',sR='fist',eye='calm',mouth='line')})
    def hk(f): return seat(keyed(H,f),Q(f))
    S.actor('hero',fn=hk)
    S.camera({601:dict(P=(H1[0]-.07,H1[1],1.13),az=-33,el=0,H=1.64,at=(.565,.42),fov=39,roll=3),605:dict(P=(H1[0],H1[1],1.55),at=(.50,.43)),608:dict(P=(H1[0],H1[1],1.97),at=(.48,.38)),611:dict(P=(H1[0],H1[1],2.1),at=(.505,.36),H=1.64,roll=0)}); S.meta=dict(fogdust=[(601,.85,.92),(602,.95,1.),(604,1.,.95),(605,1.,.78),(606,1.,.52),(607,1.,.36),(609,.98,.07),(611,.92,.0)])
def s30(S):
    street(S,walls=(0,0,0),stand=False,lot=False,stop=False); S.ks=KS; stones(S,46,(-72,-62.8),(.6,5.4),(.01,.075)); from shots_a import by_head; Q=by_head(S,{612:(.466,.280,.0700),613:(.4732,.2700,.0695),615:(.484,.2520,.0680),617:(.489,.2452,.0664),619:(.4898,.2378,.0657),621:(.4944,.2317,.0659),623:(.5003,.2384,.0663)},KS,hs=.74); W=lambda f:walk((f-612)/24+.05,stride=.46)
    S.actor('hero',fn=lambda f:P(W(f),pos=(Q(f)[0],Q(f)[1],0),yaw=curve({612:46,623:52},f),hR=curve({612:(-.18,-.22,.76),616:(-.14,-.34,.98),623:(-.08,-.34,1.04)},f),eR=(-1,.2,-.3),eye='calm',mouth='line',hip=(0,0,curve({612:-.16,616:-.05,623:-.03},f))))
    S.camera({612:dict(P=lambda f:(H2[0]+.055*(f-612),H2[1]-.035*(f-612),1.24),az=-55,el=-8,H=3.4,at=(.465,.49),fov=35,roll=-3)}); S.meta=dict(fogdust=[(612,.62,0,.80),(614,.62,0,.80),(618,.12,0,.80),(621,0,0,.80)])
def s31(S):
    street(S,walls=(0,0,0),stand=False,lot=False,stop=False); S.ks=KS; from shots_a import by_head
    X=by_head(S,{624:(.5196,.386,.137),627:(.5165,.4151,.137),629:(.5157,.4044,.137),631:(.5144,.3815,.137),633:(.5115,.3668,.137),635:(.5081,.3758,.137),638:(.5078,.4018,.137)},KS,hs=.74,hz=1.47)
    up=((.12,-.10,1),(0,-1,-.1)); ac=((.9,-.35,.25),(0,-1,.1))
    HK=dict({624:P(HS,yaw=22,hR=(-.02,-.34,1.10),eR=(-1,.1,-.4),sR='fist',oR=ac),627:P(hR=(.13,-.31,1.24),sR='grip',oR=up),629:P(hR=(.11,-.32,1.27)),630:P(hR=(.10,-.33,1.20),sR='fist'),632:P(hR=(.02,-.36,1.06),sR='fist',oR=ac),635:P(hR=(-.16,-.20,.82)),638:P(hR=(-.235,-.03,.712),head=(0,0,2))})
    h=S.actor('hero',fn=lambda f:{**keyed(HK,f),'pos':X(f)}); S.on(lambda f:S.track('puff',(lambda q:(q[0]+.30,q[1]-.30,q[2]+1.80))(X(f))))
    S.camera({624:dict(P=(-65,2.2,2.12),az=-46,el=2,H=1.8,at=(.525,.36),fov=23,roll=0)}); S.meta=dict(puff=(628,638,'puff'))
# ---------- shout, jump and the grandstand
def s32(S):
    A=street(S); [debris(S,i,t,keep=2) for i,t in enumerate((489,501,513))]; A['stop']['glass'].hide_render=True; row=A['stand']['rows'][0]; S.ks=KS
    for k,rw in enumerate(A['stand']['rows'][1:]): fans(S,rw,'g'*7,phase=k*2+1)
    fans(S,row,poses=lambda f,k:dict(mouth='oh') if f>700 and k!=4 else {})
    S.on(lambda f:(lambda c:S.put(row,night.row_at(*c[:3]),(c[4],c[3],c[5])))(curve({639:(18.2,4.1,2.73,0,0,0),701:(18.2,4.1,2.73,0,0,0),707:(18.12,4.05,2.63,.5,0,0),712:(17.35,5.0,2.50,-6.8,0,0),714:(17.2,5.0,2.62,-6.8,0,0)},f)))
    A['stand']['e'].location=(1.60,-1.40,.49); sh=next(o for o in A['col'].objects if o.name.startswith('shops')); sh.location.x+=.6
    for o in A['col'].objects:
        if o.type=='FONT' and 'MART' in o.data.body: o.location.x+=.6
        if o.name.startswith('board') and abs(o.location.x+11.7)<.1: o.location.x=-12.3; o.rotation_euler[2]=0
    [setattr(o,'hide_render',True) for o in A['col'].objects if o.name.split('.')[0] in('fb10','fb11','ff10','ff11')]; from shots_a import by_head; Q=by_head(S,{int(f):v for f,v in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cam','heads_chase.json')))['32']['rival'].items()},KS*1.22,hs=.83,hz=1.46)
    def rk(f):
        v=LIP.get(f,0); p=P(STAND,eye='angry')
        if f<676:
            a=keyed({639:P(hL=(.34,-.18,.98),hR=(-.36,-.22,.98),chest=(6,0,0),yaw=-62),644:P(hR=(-.40,-.30,.96)),649:P(hR=(-.66,-.34,1.30),hL=(.42,-.20,1.34),chest=(2,0,8),sR='open',sL='open',yaw=-54),656:P(hR=(-.72,-.30,1.36),hL=(.44,-.18,1.32),chest=(4,-4,10)),662:P(hR=(-.40,-.40,1.06),hL=(.40,-.26,1.24),sL='fist',sR='fist',chest=(10,0,0),yaw=-62),669:P(hR=(-.38,-.34,1.02),hL=(.38,-.28,1.26),chest=(8,0,0)),675:P(hR=(-.36,-.30,1.0),hL=(.36,-.28,1.14),chest=(10,0,0),yaw=-50)},f)
            return seat(P(p,a,head=(-5-5*v,0,0),mouth=lips(f),fL=(.16,.06,0,0,16),fR=(-.16,-.06,0,0,-16),eL=(1,.2,-.6),eR=(-1,.2,-.6)),Q(f),k=KS*1.22)
        if f<697:
            q=run(.15+(f-676)*.075,stride=.85,lift=.40,lean=26); return seat(P(q,yaw=curve({676:40,679:76,692:80,697:10},f),eye='angry',mouth='grit',**(dict(hR=(-.30,-.72,1.36),hL=(.28,.40,1.10),fL=(.1,-.50,.10,-10,0),fR=(-.1,.62,.30,60,0)) if 681<=f<=687 else {})),Q(f),k=KS*1.22)
        q=keyed({697:P(hip=(0,0,-.34),chest=(14,0,0),fL=(.30,-.10,0,0,24),fR=(-.30,.02,0,0,-24),hL=(.40,-.20,.98),hR=(-.40,-.20,.98),yaw=0),700:P(hip=(0,0,-.36)),704:P(hip=(0,0,-.22),chest=(4,0,0),hL=(.24,-.05,1.80),hR=(-.24,-.05,1.80)),708:P(hip=(0,0,-.24)),714:P(hip=(0,0,-.05),chest=(0,0,0),hL=(.24,-.02,1.98),hR=(-.24,-.02,1.98),fL=(.26,-.02,0,0,24),fR=(-.26,.08,0,0,-24))},f)
        return seat(P(p,q,sL='open',sR='open',mouth='grit',head=(-6,0,0),eL=(1,0,.2),eR=(-1,0,.2)),Q(f),k=KS*1.22)
    r=S.actor('rival',fn=rk); kR=KS*1.22; S.on(lambda f:S.track('mouth',V((Q(f)[0],Q(f)[1],Q(f)[2]+1.46*kR))-S._v[2]*.08*kR))
    S.camera({639:dict(P=(-11.0,3.4,2.35),az=5,el=-1,H=2.5,at=(.70,.47),fov=48,roll=3),677:dict(at=(.60,.44),H=2.6),684:dict(P=(0,1.6,2.8),az=0,el=2,H=7.3,at=(.40,.47),roll=0),690:dict(P=(18,3.3,2),H=8.7,at=(.36,.45),az=0)})
    S.meta=dict(mb=(46,0,677,694),bubble=dict(t=[(640,"WHY WON'T YOU|FIGHT BACK?!")],at_f=[640,642,644,644,646,647,648,649,650,650,651,653,655,656,657,658,659,660,661,661,662,663,665,666,667,667],a=635,b=676,at=(.285,.36),size=(.245,.128),tail='mouth',italic=1))
def rowp(K,off=(0,0,0)): return lambda f:tuple(curve(K,f)[i]+off[i] for i in range(3))
def lifted(S,K,rows=True,xy=None,**k):
    """grandstand row 0 is free; K {frame: middle of its front edge x,y,z (deck top), tilt around Y, tilt around X, yaw}"""
    S.ks=KS; row=S.A['stand']['rows'][0]; row.parent=None
    def up(f):
        x,y,z,ty,tx_,yw=curve(K,f); M=Matrix.Translation((x,y,z))@Euler((R(tx_),R(ty),R(yw))).to_matrix().to_4x4()@Matrix.Translation((0,.72*night.RK,0)); S.put(row,mat=M)
    S.on(up)
    if rows: [fans(S,rw,'g'*7,phase=i*2+1,**{a:k[a] for a in('r','fy','zs') if a in k}) for i,rw in enumerate(S.A['stand']['rows'][1:])]
    return row,fans(S,row,**k)
def s33(S):
    """camera, spacing of the rows and the flying row solved from the picture (rails, deck edges, heads of the fans)"""
    street(S,shops=False,stop=False); [debris(S,i,t,keep=9) for i,t in enumerate((489,501,513))]; st=S.A['stand']
    for k,r in enumerate(st['rows'][1:],1): r.location.y+=(-.187,-.05,0)[k-1]; r.location.z+=(0,.42,.6)[k-1]
    for o in st['e'].children:
        if o.name.startswith('stand_m'): o.location.x+=.74; o.location.y+=.60
    row,F=lifted(S,{715:(17.86,2.50,2.35,-6.4,1.1,3.7),716:(17.85,2.48,2.34,-6.3,1.1,3.8),719:(17.78,2.39,2.30,-4.6,.9,4.0),722:(17.67,2.33,2.29,-.1,-.2,5.0),725:(17.30,2.09,2.25,7.3,-2.6,5.9)},poses=lambda f,k:dict(mouth='line' if k==4 else 'oh'),r=.25,fy=-.14,zs=.52)
    RV=P(STAND,yaw=46,hL=(.24,-.02,.95),hR=(-.24,-.02,.95),eye='angry',mouth='grit',hip=(0,0,-.10)); S.actor('rival',{715:P(RV,pos=(18.5,3.32,0),fL=(0.246,-0.087,0,0,20),fR=(-0.397,0.094,0,0,-20)),719:P(RV,pos=(18.46,3.23,0),fL=(0.35,-0.158,0,0,20),fR=(-0.348,0.159,0,0,-20)),722:P(RV,pos=(18.38,3.21,0),fL=(0.448,-0.164,0,0,20),fR=(-0.18,0.173,0,0,-20)),725:P(RV,pos=(18.18,3.13,0),fL=(0.638,-0.122,0,0,20),fR=(0.03,0.16,0,0,-20))})
    import bmesh; me=bpy.data.objects['rival_body'].data; b=bmesh.new(); b.from_mesh(me); bmesh.ops.delete(b,geom=[v for v in b.verts if v.co.z>1.26 or (abs(v.co.x)>.19 and v.co.z>.62)],context='VERTS'); b.to_mesh(me); b.free()   # only the part below the row is ever seen
    for o in bpy.data.objects:
        if o.name.startswith('rival_') and o.name not in('rival_body','rival_rig'): o.scale=(.001,)*3
    S.camera({715:dict(P=(18,2,2.6),az=-33,el=33,H=8,at=(.45,.62),fov=36,roll=-8)})
def row_cam(S,K,L,lt,a,b):
    """camera measured in the space of the flying row (scripts/26_seat_fit.py): L {f:(eye x,y,z, az, el, roll)} in row units; K is the path of the row"""
    S.kcam={}
    for f in range(a,b+1):
        x,y,z,ty,tx_,yw=curve(K,f); ex,ey,ez,az,el,ro=curve(L,f,True); E3=Euler((R(tx_),R(ty),R(yw))).to_matrix(); e=V((x,y,z))+E3@(V((0,.72*night.RK,0))+V((ex,ey,ez))*night.RK)
        d=V((math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),-math.sin(el))); r=V((math.cos(az),-math.sin(az),0)); u=r.cross(d); r=E3@(r*math.cos(ro)+u*math.sin(ro)); d=E3@d
        A_=math.atan2(d.x,d.y); r0=V((math.cos(A_),-math.sin(A_),0)); u0=r0.cross(d); S.kcam[f]=dict(eye=tuple(e),az=A_,el=-math.asin(d.z),ro=math.atan2(r.dot(u0),r.dot(r0)),lt=lt)
def s34(S):
    street(S,walls=(0,0,0),shops=False,stop=False); K={726:(16.6,2.0,3.6,5,0,-4),738:(7.2,2.3,4.4,-9,0,-10)}; row,F=lifted(S,K,rows=False,poses=lambda f,k:dict(mouth='oh' if k in(3,5,6) else 'line',look=((-.8,.1) if k in(4,) else (.6,0) if k==3 else (.3,.1)),eye='closed' if k==4 and f<729 else 'wide'))
    for o in list(S.A['col'].objects):   # the balcony goes on upwards behind the flying row
        if o.name[:2] in('fb','ff') and o.name[2:].isdigit(): q=o.copy(); S.A['col'].objects.link(q); q.scale=(1.104,1.104,1); q.location=(0,0,9.36)
    row_cam(S,K,{728:(-.399,-2.538,1.142,.243,.015,-.012),735:(-.133,-2.425,1.087,.212,.005,-.088)},math.log(math.tan(R(29.1))),726,738); S.camera({726:dict(P=rowp(K,(.93,.72,1.35)),az=25,el=4,H=2.75,at=(.665,.44),fov=28,roll=-1),738:dict(H=2.6,at=(.675,.44),roll=0)}); S.meta=dict(mb=(12,0,726,738))
def s35(S):
    street(S); [debris(S,i,t,keep=9) for i,t in enumerate((489,501,513))]; K={739:(6.2,2.45,4.5,-9.5,0,0),742:(5.26,2.49,4.44,-8.7,0,0),748:(3.26,2.93,3.77,-1.7,0,0),749:(3.0,3.0,3.65,-1,0,0)}; row,F=lifted(S,K,poses=lambda f,k:dict(mouth='oh' if k in(3,5,6) else 'line'))
    S.camera({739:dict(P=rowp(K),az=-7,el=-13,H=7.3,at=(.50,.57),fov=50,roll=-4)}); S.meta=dict(mb=(26,0,739,749))
HX=12.7; HY=2.1
def s36(S):
    street(S); [debris(S,i,t,keep=9) for i,t in enumerate((489,501,513))]; K={750:(2.6,3.4,3.35,1,0,0),752:(2.0,3.8,2.85,3.6,0,0),754:(1.6,3.95,2.53,4.2,0,0),760:(1.2,3.92,2.26,1,0,0),765:(.93,3.89,2.31,-1,0,0),770:(1.1,4.0,2.5,-.5,0,0),775:(1.25,4.06,2.64,.1,0,0),779:(1.25,4.06,2.66,.1,0,0)}
    row,F=lifted(S,K,poses=lambda f,k:dict(eye='closed' if 757<f<768 and k==0 else 'wide',mouth='oh' if k==5 or (k==3 and f<757) else 'line')); hx,hy=.85,4.5
    def hk(f):
        z=(curve(K,f)[2]-.27)/KS; q=keyed({750:P(HS,hip=(0,0,-.10),hL=(.24,-.04,1.62),hR=(-.24,-.04,1.62),fL=(.18,-.05,0,0,20),fR=(-.18,.05,0,0,-20)),754:P(hip=(0,0,-.08)),760:P(hip=(0,.02,-.33),fL=(.26,-.05,0,0,28),fR=(-.26,.05,0,0,-28)),766:P(hip=(0,0,-.10)),779:P(hip=(0,0,-.03))},f); hz=min(z,1.99); return P(q,pos=(hx,hy,0),yaw=-6,hL=(.23,-.03,hz),hR=(-.23,-.03,hz),sL='open',sR='open',oL=((.5,0,.6),(0,0,1)),oR=((-.5,0,.6),(0,0,1)),eL=(1,-.1,.1),eR=(-1,-.1,.1))
    S.actor('hero',fn=hk); S.camera({750:dict(P=(hx,hy,1.3),az=2,el=1,H=9,at=(.46,.74),fov=36,roll=0)}); S.meta=dict(shake=[(754,.01,3)])
def lifted37(S,K):
    row=S.A['stand']['rows'][0]; row.parent=None; S.on(lambda f:(lambda c:S.put(row,c[:3],(c[4],c[3],c[5])))(curve(K,f))); return row,fans(S,row)
K37=dict(eye=(6.873,10.102,1.529),el=1.99,t=math.tan(R(17.05)),az={780:232.7,784:233.23,797:236.93,805:237.6})   # scripts/18_row_fit.py
def s37(S):
    """the row comes down behind the runner; every wall is laid out from the measured camera"""
    street(S,walls=(0,0,0),stand=False,lot=False,shops=False,stop=False); S.ks=KS; toon.set_light((-.45,.70,.55)); c=S.A['col']; S.A['stand']=night.grandstand(c); [setattr(o,'hide_render',True) for o in S.A['stand']['e'].children if not o.name.startswith('row')]; [setattr(o,'hide_render',True) for r in S.A['stand']['rows'][1:] for o in r.children_recursive]
    E=V(K37['eye']); t=K37['t']; S.kcam={f:dict(eye=tuple(E),az=R(z),el=R(K37['el']),ro=0,lt=math.log(t)) for f,z in K37['az'].items()}; az,el=R(233.23),R(1.99); d=V((math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),-math.sin(el))); r=V((math.cos(az),-math.sin(az),0)); u=r.cross(d)
    ray=lambda x,y:d+r*((x-.5)*32/9*t)-u*((y-.5)*2*t); at=lambda x,D:(lambda p:V((p.x,p.y,0)))(E+ray(x,.443)*D); gr=lambda x,y:(lambda q:E+q*(-E.z/q.z))(ray(x,y)); em=lambda n,h:emit('bw_'+n,h)
    LA,DA,OR,YE,LN,LD=em('a','#64557E'),em('d','#443D67'),em('o','#D48A3C'),em('y','#F6C04C'),em('l','#8C80D0'),em('m','#4E4470'); A,B,C=at(.513,8.2),at(.787,7.4),at(1.12,5.9); m=props.Mesh(); piv=props.empty('piv37',c); piv.location=E
    def face(P,Q,z0,z1,mt,o=0.): n=(Q-P).cross(V((0,0,1))).normalized(); n=n if n.dot(E-P)>0 else -n; m.quad(*[tuple(p+n*o+V((0,0,z))-E) for p,z in((P,z0),(Q,z0),(Q,z1),(P,z1))],mt)
    face(A,B,-6,9,LA); face(A,B,1.98,4.4,OR,.02); face(A,B,1.86,2.0,YE,.03); face(A,B,2.0,2.05,em('w','#FFE28A'),.04); face(B,C,-6,9,DA); face(B,C,3.12,3.7,YE,.02)
    for z in(-.10,5.2): face(A,B,z,z+.045,LN,.03); face(A,B,z-.05,z,LD,.03)
    for z in(-1.5,.9,5.4): face(B,C,z,z+.05,em('e','#3C355C'),.02)
    w_=m.obj('bigwall',c,piv,recalc=False); zw=lambda f:curve({780:-.25,784:0,790:1.15,797:2.40,805:2.55},f); S.on(lambda f:S.put(piv,tuple(E+V((0,0,zw(f)))),(0,0,233.23-curve(K37['az'],f))))
    g=props.Mesh(); g.quad(*[tuple(gr(x,y)+V((0,0,.006))) for x,y in((.513,.735),(.513,1.12),(1.12,1.12),(1.12,.86))],em('f','#5E5078')); g.obj('bigfloor',c,recalc=False)
    P0,P1=at(-.35,13.5),at(.60,12.); h=props.Mesh(); L=(P1-P0).length/12.; q=[tuple(p+V((0,0,z))) for p,z in((P0,-.35),(P1,-.35),(P1,13),(P0,13))]; h.quad(*q,city.etx('towerl1'),((0,0),(L,0),(L,1.11),(0,1.11))); n=(E-P0); n.z=0; n=n.normalized()*.05; h.quad(*[tuple(p+n+V((0,0,z))) for p,z in((P0,0),(P1,0),(P1,.62),(P0,.62))],em('k','#252044')); h.obj('back37',c,recalc=False)
    rd=random.Random(8); bx=props.Mesh()
    for i in range(17): p=gr(-.06+.029*i,.835-.0032*i+rd.uniform(-.02,.02)); hh=rd.uniform(.28,.46); bx.box((p.x,p.y,hh/2),(rd.uniform(.25,.5),.30,hh),T('rb'+str(i%5),('#5A5490','#C98A45','#4D4884','#7E78B8','#43407A')[i%5],'#8A80BC'),bev=.015)
    bx.obj('rub37',c,None)
    row,F=lifted37(S,{f:(1.25,4.8,z,k,0,0) for f,z,k in((780,2.05,-1),(784,1.923,-1.4),(790,1.27,-3),(797,.685,-5),(803,.20,-5),(805,.17,-5))}); e=props.Mesh(); e.box((0,1.10,-.10),(6.46,.10,.28),T('dk_o','#C8762E','#A8809C')); e.box((0,1.11,.035),(6.48,.12,.045),emit('dk_y','#FFC94A')); [e.lathe((2.944-.601*k,1.155,-.10),(0,1,0),[(0,.045),(.02,.045),(.03,.02)],emit('dk_b','#E8C8A8'),12) for k in range(11) if 2.944-.601*k>-3.2]; e.obj('row_back',c,row)
    H0,H1=gr(.575,.945),gr(.58,.838); H0=E+(H0-E)*1.0; hp=lambda f:curve({784:tuple(at(.572,5.5)),797:tuple(at(.585,6.0))},f)
    def hk(f):
        z=curve({780:1.75,784:1.70,790:1.2,797:.85,805:.45},f); q=keyed({780:P(HS,hip=(0,.04,-.06),fL=(.10,-.06,0,0,6),fR=(-.10,.10,0,0,-6)),790:P(hip=(0,.10,-.20),chest=(22,0,0),pelvis=(6,0,0),fR=(-.10,.20,0,10,-6)),797:P(hip=(0,.14,-.40),chest=(38,0,0)),805:P(hip=(0,.16,-.50),chest=(46,0,0),fR=(-.10,.22,.03,34,-6))},f); x,y,_=hp(f); h=V((x,y,0))-r*.62+d*.35; k=V((x,y,0))-r*.45+d*.15; return P(q,pos=(x,y,0),yaw=360-(90+233.23)+8,hL=('w',k.x,k.y,z),hR=('w',h.x,h.y,z),sL='open',sR='open',head=(-curve({780:12,805:22},f),0,0))
    S.actor('hero',fn=hk).facecam=0; S.camera({780:dict(P=tuple(at(.572,5.5))[:2]+(1.2,),az=233,el=2,H=3.4,at=(.565,.63),fov=34,roll=0)})
def s38(S):
    street(S); [debris(S,i,t,keep=9) for i,t in enumerate((489,501,513))]
    def ps(f,k):
        up=min(1,max(0,(f-808-k)/4)); hop=.10*abs(math.sin((f-808)*.55+k))*up; m=lambda a,b:cutfan.lerp(a,b,up); q=dict(h=(cutfan.POSE[k]['h'][0],cutfan.POSE[k]['h'][1]+hop),eye='closed' if f>809+k%3 and k not in(3,5,6) else 'wide',mouth='smile' if f>807+k%2 and k!=5 else 'line',blush=f>808)
        q.update({1:dict(eR=(1.12,1.0),wR=(1.0,.1)),2:dict(eL=(-1.5,.9),wL=(-1.0,1.05),eR=m((.9,.6),(.95,2.1)),wR=m((.55,1.6),(1.10,2.95))),5:dict(eR=(1.22,1.75),wR=(1.10,2.55))}.get(k,{})); return q
    K={806:(1.25,1.4,.32,0,0,0)}; row,F=lifted(S,K,poses=ps); row_cam(S,K,{806:(1.296,-3.991,1.169,-.148,.011,-.015),812:(1.172,-3.853,.982,-.123,-.026,-.024),817:(1.10,-3.76,.90,-.110,-.04,-.026)},math.log(math.tan(R(17.45))),806,817); S.camera({806:dict(P=(1.25+.62,2.4,1.55),az=1,el=3,H=2.95,at=(.56,.43),fov=40,roll=0),817:dict(H=3.0)})
def bowl(c,x=66,y=2,a0=-78,a1=78,k=1.0,z=0):
    g=props.empty('bowl2',c); g.location=(x,y,z)
    for o in arena.bowl(c,a0,a1,pre='b2',k=k)[0]: o.parent=g
def heads(n):
    import os; return {a:{int(f):v for f,v in d.items()} for a,d in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cam','heads_chase.json')))[str(n)].items()}
def floor_boxes(S,n,L,till=9999):
    """fallen blocks put back where the picture shows them: (frame, x0,x1, top, bottom, kind[, distance]) in parts of the frame, through the measured camera of shot n"""
    import os; C={int(f):v for f,v in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cam',f'k_{n}.json'))).items()}
    for i,(f,x0,x1,yt,yb,kd,*D) in enumerate(L):
        v=C[f]; az,el,ro=v['az'],v['el'],v['ro']; t=math.exp(v['lt']); e=V(v['eye']); d=V((math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),-math.sin(el))); r=V((math.cos(az),-math.sin(az),0)); u=r.cross(d); r,u=r*math.cos(ro)+u*math.sin(ro),u*math.cos(ro)-r*math.sin(ro)
        ray=lambda x,y:d+r*((x-.5)*32/9*t)-u*((y-.5)*2*t)
        xc=(x0+x1)/2; q=ray(xc,yb); k=D[0] if D else -e.z/min(q.z,-.02); q=e+q*k; w=(x1-x0)*k*32/9*t; tp=e+ray(xc,yt)*k; h=max(.12,tp.z); lx=.55*w; ly=max(.2,(w-lx*abs(math.cos(az)))/max(.3,math.sin(az)))
        m=night.Mesh(); night.cbox(m,(0,0,0),(lx,ly,h),kd,.5 if i%2 else 0); o=m.obj(f'fbox{i}',S.A['col']); o.location=(q.x+lx*.5*math.sin(az),q.y+lx*.5*math.cos(az),h/2); o.rotation_euler=(0,0,.10*math.sin(i*2.7)); S.on(lambda f,o=o:S.put(o,vis=f<=till))
def s39(S):
    """the hero runs back past the broken walls and under the stand, everything stands in the same yard as in shots 22-24 and 32"""
    from shots_a import by_head
    street(S,shops=False,stop=False); A=S.A; bowl(A['col'],x=12.62,y=-5.57,k=.77,z=-.16,a1=46); S.ks=KS; [setattr(q,'hide_render',True) for w in A['walls'] for o in w['blocks'] for q in[o]+list(o.children)]
    A['stand']['e'].location=(1.20,.03,.61); A['walls'][0]['e'].location.x-=.58
    for o in A['col'].objects:
        if o.name.startswith('longwall'): o.location.y-=1.7; o.location.x+=.23
        if o.name.startswith('stand_r'): o.hide_render=True
    for o in A['walls'][0]['blocks']:   # second column of wall A that is still standing, with gaps
        r=o['r']; k=round(r[2]/.548-.5)
        if 2.81<r[1]<3.8 and k in(1,4,5,6,7): o.location=(.05*math.sin(k*2.3),3.50+.04*math.sin(k*3.1),r[2]-.05*(k==1)); o.scale=(.9,.55,1); o.rotation_euler=(0,0,.09*math.sin(k*1.7)); [setattr(q,'hide_render',False) for q in[o]+list(o.children)]
    floor_boxes(S,39,[(819,.34,.70,.785,1.2,'p',1.5),(819,.62,.88,.80,1.2,'d',1.3),(819,.86,.97,.765,1.15,'#46B4DC',1.7),(819,.96,1.1,.65,1.1,'d',1.4),(819,.64,.775,.66,.785,'#E58A34'),(819,0,.10,.77,.93,'p'),
        (825,.275,.515,.785,1.15,'#E58A34',2.6),(825,0,.215,.84,1.1,'d',2.),(825,.02,.13,.71,.83,'p'),(825,.125,.19,.71,.83,'#E58A34'),(825,.19,.28,.70,.80,'p'),(825,.63,.75,.70,.92,'p'),(825,.73,.87,.68,.88,'d'),(825,.885,1.05,.73,1.1,'p',2.),
        (829,0,.10,.73,.89,'p'),(829,.12,.265,.68,.83,'p'),(829,.51,.67,.785,1.03,'p'),(829,.60,.73,.74,.87,'d'),(829,.73,.86,.765,1.02,'d'),(829,.86,1.05,.79,1.05,'p'),(829,.69,.79,.68,.75,'p'),(829,.81,.89,.63,.72,'p'),(829,.86,1.,.70,.79,'p')],till=835)
    H=by_head(S,heads(39)['hero'],KS,hs=.74,hz=1.47); S.actor('hero',fn=lambda f:seat(P(run((f-818)/14+.45,stride=.72,lift=.34,lean=12),eye='calm',mouth='line'),H(f),curve({818:96,828:104,840:98},f)))
    S.camera({818:dict(P=(10,4,1.35),az=60,el=0,H=3.4,at=(.44,.55),fov=31,roll=0)}); S.meta=dict(mb=(8,0,818,840))
