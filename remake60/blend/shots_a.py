"""Shots 1-21: arena."""
import bpy, math
from mathutils import Vector as V, Matrix, Euler
import toon, props, arena
from anim import *
CR=(0,0,0)
def base(S,crater=True,score=52,roof=True,sbk=1.0,fl=1.0,light=(-.40,-.62,.68),tint='#FFFFFF',ring=(24,37)):
    arena.build(roof=roof,ring=ring); fn=bpy.data.materials['arena_floor'].node_tree; [setattr(n.inputs[1],'default_value',fl) for n in fn.nodes if n.type=='EMISSION']; toon.set_light(light,tint); toon.set_fog('#4A55A0',14,95,.34); 
    if score: S.sb=props.scoreboard(S.col,(19.6*math.sin(R(score)),19.6*math.cos(R(score)),7.8),-score); S.sb.scale=(sbk,)*3
    if crater: S.cr=props.crater(S.col,c=CR)
def bus_rig(S): b=props.bus(S.col); b.rotation_mode='XYZ'; return b
def rot(z=0,x=0,y=0): return Euler((R(x),R(y),R(z)),'XYZ').to_matrix().to_4x4()
def smear(S,a,sd,rng,back=.55):
    """marks frames where the post stage draws the translucent fist trail"""
    def up(f):
        if rng[0]<=f<=rng[1]: S.track(f'sm_{a.name}_{sd}_w',a.W@a.LM['ha'+sd].translation); S.track(f'sm_{a.name}_{sd}_s',a.W@a.LM['ua'+sd].translation)
    S.on(up)
def glow(S,a,K,pt=lambda a:a.CM and (a.W@a.CM@V((0,-.16,1.10))),col='#B58CFF',r=.62,name='glow'):
    """energy light on the body; K {frame: power}"""
    def up(f):
        k=curve(K,f); p=pt(a); toon.set_light(glow=(p,col,r,k)); S.key and [bpy.data.node_groups['SHOT_LIGHT'].nodes['GK'].outputs[0].keyframe_insert('default_value',frame=f),bpy.data.node_groups['SHOT_LIGHT'].nodes['GPOS'].inputs[0].keyframe_insert('default_value',frame=f)]
        if k>.03: S.track(name,p); S.pts[name][f].append(round(k,3))
    S.on(up)
# rival fighting poses (right hand leads towards the hero, body turned to camera)
RG=P(GUARD,hL=(.13,-.33,1.20),eL=(.8,.4,-1.2),hR=(-.13,-.52,1.36),eye='angry',mouth='grit',fL=(.13,.24,0,0,20),fR=(-.10,-.30,0,0,0),head=(-4,0,20),chest=(12,0,0))
RCR=P(RG,hR=(-.06,-.98,1.36),hL=(.14,-.24,1.30),chest=(20,0,24),pelvis=(6,0,10),hip=(0,-.08,-.08),head=(-14,0,0))   # right straight
RCL=P(RG,hL=(.02,-.92,1.36),hR=(-.17,-.24,1.36),chest=(20,0,-20),pelvis=(6,0,-10),hip=(0,-.08,-.08),head=(-14,0,36))  # left straight
def by_head(S,K,k,hs=1.22,hz=1.46):
    """actor where the picture has the head: K {f:(x, y of the centre, radius in picture heights)}; k size of the actor"""
    def pos(f):
        x,y=(curve({a:v[i] for a,v in K.items()},f) for i in range(2)); r_=math.exp(curve({a:math.log(v[2]) for a,v in K.items()},f)); o=(S._c,S._v) if hasattr(S,'_v') else None; S.look(f); e,d,r,u=S._v; t=math.tan(R(S._c['fov'])/2); D=.205*hs*k/(r_*2*t); p=e+(d+r*((x-.5)*32/9*t)-u*((y-.5)*2*t))*D
        if o: S._c,S._v=o
        return (p.x,p.y,p.z-hz*k)
    return pos
OL=dict(oL=((-1,-.15,.10),(0,-.25,-1)),oR=((-.75,-.25,.55),(.1,1,.1))); OS=dict(oL=((0,-1,.10),(0,-.1,-1)))
RK1={1:P(STAND,yaw=-5,**OL,hL=(.30,-.06,1.70),hR=(-.42,-.30,1.36),eye='angry',mouth='grit',sL='open',sR='grip',fL=(.28,.12,0,0,20),fR=(-.30,-.20,0,0,-10),hip=(0,0,-.10),head=(0,0,-14)),25:P(hR=(-.62,-.22,1.18),hL=(.40,-.10,1.62)),48:P(hR=(-.66,-.26,1.10),hL=(.46,-.06,1.60),yaw=-5),52:P(yaw=-32,hR=(-.40,-.20,1.05),hL=(.38,-.02,1.70)),54:P(yaw=-84,**OS,hL=(.10,-.10,1.90),fL=(.14,.46,0,20,10),fR=(-.12,-.30,0,0,-6)),56:P(yaw=-86,hL=(-.02,-.62,1.52),chest=(26,0,0)),60:P(yaw=-80,hL=(.02,-.50,1.16),hR=(-.3,.1,1.0),chest=(30,0,0))}
def s01(S):
    """people, bus and board are built at .68 here: the arena has to look huge from the phone"""
    base(S,False,0); q=.68; b=bus_rig(S); S.sb=props.scoreboard(S.col,(13.7,10.2,8.0),-38,w=11,h=5.6); R0=(9.6,5.2,0); k=1.06*q   # a little nearer to the lens than the bus, so that the palm shows in front of the belly
    kp=by_head(S,{2:(0.6271,0.6729,.0080),8:(0.6105,0.6568,.0098),13:(0.5985,0.6130,0.0145),15:(0.5885,0.5770,0.0187),18:(0.5540,0.5840,0.0238),20:(0.5310,0.5920,0.0340),22:(0.5292,0.5851,0.0506),25:(0.5309,0.5717,0.0756),30:(0.5024,0.5661,0.0928),36:(0.4890,0.5627,0.1054),42:(0.4947,0.5569,0.1220),48:(0.4850,0.5371,0.1331),52:(0.4405,0.5382,0.0945),54:(0.4745,0.5400,0.0680),56:(0.5550,0.5770,0.0570),57:(0.6140,0.5800,0.0500),58:(0.6840,0.5800,0.0450),60:(0.8590,0.6600,0.0300)},k,.83,1.47)
    r=S.actor('rival',fn=lambda f:P(keyed(RK1,f),pos=kp(f)),k=k)
    hp=by_head(S,{2:(0.4657,0.7400,.0068),8:(0.4099,0.7370,.0078),13:(.197,.745,.0100)},q,.74,1.47); S.actor('hero',fn=lambda f:P(STAND,yaw=70,pos=hp(min(f,13)),vis=f<18),k=q)
    def bm(f):
        # x,y on screen, frame height at the bus depth, heading, pitch (nose up), roll of the belly towards the camera
        x,y,Hb,yw,pit,rol=curve({1:(.62,.600,42,-90,0,0),6:(.615,.605,36,-90,0,0),10:(.605,.610,30,-90,0,0),13:(.595,.565,21.8,-90,3,0),17:(.580,.45,11.2,-91,10,4),20:(.555,.32,6.5,-93,22,0),24:(.62,.17,3.7,-94,25,-14),27:(.64,.10,2.85,-94,26,-22),45:(.58,-.06,2.05,-92,9,-22),50:(.56,.0,2.4,-91,0,-20),53:(.50,.13,2.95,-90,-7,-18),57:(.44,.28,5.0,-82,-8,-6),60:(.46,.32,5.0,-66,-3,-4)},f)
        S.put(b,mat=Matrix.Translation(S.world(x,y,Hb))@rot(yw)@Matrix.Rotation(R(-pit),4,'X')@Matrix.Rotation(R(-rol),4,'Y')@Matrix.Translation((0,0,-1.75*q))); S.put(b,scale=q)
    S.on(bm); S.on(lambda f:[S.track('pl_'+n,p) for n,p in(('chest',r.W@r.CM@V((-.03,-.17,1.00))),('sh',r.W@r.LM['uaL'].translation),('el',r.W@r.LM['faL'].translation),('wr',r.W@r.LM['haL'].translation))]); W=(9.6,5.2,.72); C=(0,0,0); lr=lambda t:tuple(C[i]+(W[i]-C[i])*t for i in range(3))
    S.camera({1:dict(P=C,az=0,el=15,H=33,at=(.485,.715),fov=71,roll=0),6:dict(H=28,at=(.45,.735)),10:dict(H=20.8,at=(.385,.80),el=13),13:dict(P=W,H=18.3,at=(.595,.64),el=8),17:dict(H=10.2,at=(.555,.62),el=3,fov=68),20:dict(H=4.6,at=(.52,.72),el=-8,fov=60,roll=-2),27:dict(P=(9.6,5.2,1.0),H=1.5,at=(.50,.64),el=-20,fov=52,roll=0),45:dict(H=1.16,at=(.49,.72),el=-20),49:dict(H=1.30,at=(.48,.70)),53:dict(H=2.05,at=(.455,.62),el=-17,az=4),57:dict(H=3.6,at=(.62,.72),el=-13),60:dict(H=6.4,at=(.87,.75),el=-11,az=8)})
    S.meta=dict(phone=(1,12),live=(1,58),lower=(1,20),pulse=dict(chest={22:0,25:.35,28:.85,31:.5,39:.5,42:.75,44:1.25,46:1.0,47:.55,48:.2,49:0},sh={43:0,44:.45,46:.75,47:.5,48:.15,49:0},el={45:0,46:.6,47:1.0,48:1.2,49:1.0,50:.55,51:0},wr={47:0,48:.7,49:1.15,50:1.3,51:1.15,52:.75,53:.5,54:.15,55:0}),kick=(54,60,{54:(.655,.985),55:(.67,.94),56:(.695,.905),57:(.755,.88),58:(.825,.865),60:(.935,.812)}))
def s02(S):
    base(S,False,fl=1.18); b=bus_rig(S); H=(-1.0,0,0); hand=('w',-.38,-.12,1.66); BY=-75
    h=S.actor('hero',{61:P(STAND,pos=H,yaw=46,hL=(.02,-.62,1.40),oL=((0,-.3,1),(0,-1,.2)),sL='open',hR=(-.24,.02,.74),fL=(.10,-.36,0,0,6),fR=(-.08,.32,0,14,-10),eye='calm'),63:P(hL=hand,hip=(0,.05,-.05)),65:P(hL=hand,hip=(0,.24,-.20),chest=(-8,0,10),hR=(-.46,.10,.98),fL=(.12,-.30,0,0,8),fR=(-.10,.42,0,10,-20)),69:P(hL=hand,hip=(0,.26,-.20),hR=(-.45,.16,.86)),77:P(hL=hand,hip=(0,.08,-.04),chest=(0,0,6),hR=(-.25,.06,.74))})
    def bm(f):
        x,y,z,pit,yw=curve({61:(2.5,1.0,1.3,4,-4),63:(.06,.05,.42,2,0),65:(-.10,-.05,.44,-3,0),69:(0,0,.38,0,0),77:(.05,.03,.34,0,0)},f); d=V((math.sin(R(BY)),-math.cos(R(BY)),0)); c=V((-.36,-.12,0))-d*4.86*.92+V((x,y,z-.04)); S.put(b,mat=Matrix.Translation(c)@rot(BY+yw)@Matrix.Rotation(R(-pit),4,'X')); S.put(b,scale=.92); props.spin(b,S.col,f*.10,f if S.key else None)
    S.on(bm); S.on(lambda f:S.track('hit',(-.36,-.2,1.6))); S.on(lambda f:S.track('ground',(-1.0,-.3,0)))
    S.camera({61:dict(P=(-1,0,.9),az=0,el=3,H=3.35,at=(.385,.64),fov=40,roll=0),64:dict(at=(.38,.64),H=3.9),69:dict(H=3.75,at=(.34,.66)),77:dict(H=3.7,at=(.355,.65))}); S.meta=dict(shake=[(63,.022,3)],flash=(63,))
def s03(S):
    base(S,False); b=bus_rig(S); H=(-1.0,0,0); BY=-66; d=V((math.sin(R(BY)),-math.cos(R(BY)),0)); hp=V((-.48,-.12,1.68)); piv=V((-.75,.27,-.17))-d*4.86
    def bm(f):
        pit=curve({78:0,90:-2,95:-7,99:-30},f); up=curve({78:0,90:.03,99:.10},f); M=Matrix.Translation(piv+V((0,0,up)))@rot(BY); q=Matrix.Translation((0,-4.7,1.5))@Matrix.Rotation(R(-pit),4,'X')@Matrix.Translation((0,4.7,-1.5)); S.bM=M@q; S.put(b,mat=S.bM); S.put(b,scale=1.0)
    S.on(bm)
    hp=by_head(S,{79:(.364,.46,.180),84:(.328,.452,.185),90:(.322,.485,.190),95:(.341,.566,.195),98:(.233,.701,.198),99:(.172,.72,.201)},1.,.74,1.47)
    hk=lambda f:P(keyed({78:P(STAND,yaw=56,hip=(0,.04,-.03),chest=(2,0,4),head=(0,0,-20),face=(16,0),eye='calm',hL=(.52,-.30,1.62),oL=((-.05,-.2,1),(-.95,.30,.1)),sL='open'),99:P(chest=(10,-6,8),head=(-6,6,-30),oL=((-.35,-.2,1),(-.95,.30,.1)))},f),pos=hp(f))
    h=S.actor('hero',fn=hk); h.post=lambda p,f:p.update(eyL=(0,-38,0),nostr=True); S.on(lambda f:S.track('hit',h.W@h.LM['haL'].translation))
    S.camera({78:dict(P=(-1,0,1.505),az=2,el=-5,H=1.12,at=(.36,.42),fov=34,roll=0),90:dict(at=(.33,.41),el=-7),95:dict(at=(.29,.44),roll=-1),99:dict(at=(.19,.49),el=-13,roll=-6,H=1.14)})
def s04(S):
    from shots_c import sky
    base(S,False,42,sbk=2.0,ring=(27,31)); sky(S); b=bus_rig(S); H=(-1.2,0,0)
    h=S.actor('hero',{100:P(STAND,pos=H,yaw=60,hR=(-.10,-.30,1.70),hL=(.26,-.20,1.55),sR='open',sL='open',hip=(0,-.04,-.10),chest=(-8,0,0),fL=(.12,-.28,0,0,8),fR=(-.10,.28,0,12,-20)),103:P(hR=(-.08,-.48,1.78),hL=(.18,-.42,1.74),hip=(0,-.05,.02),chest=(-14,0,0),head=(-16,0,0)),110:P(hR=(-.10,-.52,1.70)),120:P(hR=(-.16,-.40,1.50),hL=(.2,-.2,1.3))})
    def bm(f):
        x,y,z,pit,rol,yw=curve({100:(1.5,2.2,5.3,-50,0,-66),102:(2.6,5.2,10.4,-66,14,-54),104:(6.0,11.0,19,-80,30,-30),108:(13.5,34,62,-130,80,20),112:(21,75,150,-200,120,60),120:(24,90,190,-240,150,80)},f); S.put(b,mat=Matrix.Translation((x,y,z))@rot(yw)@Matrix.Rotation(R(rol),4,'Y')@Matrix.Rotation(R(-pit),4,'X')@Matrix.Translation((0,0,-1.6)),vis=f<112); S.track('star',S.world(*curve({112:(.505,.325),120:(.505,.31)},f),30))
    S.on(bm)
    S.camera({100:dict(P=(-1.2,0,1.2),az=14,el=-9,H=4.6,at=(.39,.68),fov=60,roll=0),102:dict(el=-20,at=(.38,.82)),104:dict(H=5.0,el=-34,at=(.375,1.0),az=17),108:dict(P=(-1.2,0,1.66),H=5.2,el=-42,at=(.36,.965),az=18),120:dict(H=5.3,el=-42,at=(.38,.95),az=18)}); S.meta=dict(starflash=(112,118),flare=1)
FALL=P(STAND,hL=(.10,-.26,1.74),hR=(-.12,-.16,1.66),eL=(.8,-.2,.2),eR=(-.8,-.2,.2),fL=(.10,-.12,.38,40,6),fR=(-.10,.50,.26,55,-6),hip=(0,0,0),chest=(6,0,0),eye='angry',mouth='grit')
def s05(S):
    from shots_c import sky
    base(S,False,0,ring=(27,31)); sky(S); S.actor('hero',{121:P(STAND,pos=(-6.4,-3.8,0),yaw=70)}); r=S.actor('rival',{121:P(FALL,pos=(0,0,15.5),yaw=-38),128:P(pos=(0,0,9.0),yaw=-46,fL=(.10,-.14,.36,40,6)),134:P(pos=(0,0,3.6),yaw=-62,hL=(.08,-.36,1.68),fL=(.10,-.10,.34,44,6),fR=(-.10,.44,.20,50,-6))},shadow=False)
    S.camera({121:dict(P=lambda f:(0,0,r.p['pos'][2]+1.15),az=6,el=-42,H=3.6,at=(.49,.45),fov=58,roll=0),126:dict(el=-29,at=(.50,.43),H=3.2),130:dict(el=-13,at=(.47,.44),H=2.9),134:dict(el=0,at=(.41,.52),H=2.8,roll=1)}); S.meta=dict(mb=(0,-26,121,134))
def s06(S):
    base(S,True,False,False); r=S.actor('rival',{135:P(FALL,pos=(.15,.55,4.4),yaw=-40),143:P(pos=(.10,.35,2.9),hL=(.16,-.36,1.45),hR=(-.18,-.34,1.40),hip=(0,0,-.1),chest=(16,0,0)),150:P(pos=(.0,.05,.6),hL=(.22,-.44,.70),hR=(-.24,-.42,.72),hip=(0,0,-.25),chest=(38,0,0),fL=(.18,-.20,.2,0,20),fR=(-.18,.20,.2,20,-20)),152:P(pos=(0,-.05,-.42),hL=(.30,-.42,.50),hR=(-.30,-.42,.50),hip=(0,.05,-.34),chest=(40,0,0),fL=(.24,-.05,0,0,30),fR=(-.24,.2,0,30,-20)),160:P(pos=(0,-.05,-.45),chest=(28,0,0),hip=(0,.05,-.32))})
    S.on(lambda f:S.put(S.cr,vis=f>=152,scale=curve({151:.2,152:.3,154:.72,157:.68},f)))
    H0=(-1.0,-.45,0); S.actor('hero',{135:P(STAND,pos=(-1.0,-.2,0),yaw=80,hL=(.3,-.3,1.1),hR=(-.35,-.2,1.0),hip=(0,.1,-.26),fL=(.14,-.38,0,0,8),fR=(-.12,.42,0,20,-20)),143:P(pos=(-1.25,-.3,0)),149:P(pos=(-1.55,-.35,0),hip=(0,.2,-.34),chest=(-14,0,0)),153:P(pos=(-1.75,-.35,0),hip=(0,.05,-.30),chest=(8,0,0),hL=(.25,-.42,1.0),hR=(-.25,-.38,1.0)),160:P(pos=(-1.80,-.35,0),hip=(0,0,-.10),yaw=66)})
    rk=[props.rock(S.col,f'dr{i}',.10+.10*((i*7)%5)/5,i) for i in range(34)]
    def dm(f):
        for i,o in enumerate(rk):
            t=max(0,(f-152)/30); a=i*2.4; v=(1.4+.9*((i*13)%7)/7); z=.2+(4.6+3.0*((i*5)%6)/6)*t-9*t*t; rr=1.0+v*t*2.0; S.put(o,(rr*math.cos(a),rr*math.sin(a),max(z,.05)),(t*300+i*40,t*200,0),vis=f>=152)
    S.on(dm); S.on(lambda f:S.track('ctr',CR))
    S.camera({135:dict(P=(0,0,0),az=8,el=60,H=9.0,at=(.64,.60),fov=36,roll=-4),142:dict(H=8.0,at=(.60,.62)),150:dict(H=6.9,at=(.56,.55),el=57),153:dict(H=6.7,at=(.53,.54)),160:dict(H=6.3,at=(.53,.54),el=55)}); S.meta=dict(shake=[(152,.02,3)],flash=(152,),puffs=[(153,'ctr',.55),(157,'ctr',.45)])
def s07(S):
    base(S,score=0); k=props.heldrock(S.col); rp=by_head(S,{161:(.655,.745,.190),162:(.718,.815,.215),163:(.757,.905,.238),164:(.862,.985,.262),165:(.945,1.0,.272),166:(1.045,1.02,.285),167:(1.16,1.04,.30)},1.22,.83,1.46); r=S.actor('rival',fn=lambda f:P(STAND,pos=rp(min(f,167)),yaw=-62,eye='angry',mouth='grit',head=(4,0,0),hL=(.28,-.1,.75),hR=(-.28,-.1,.75),vis=f<167),shadow=False)
    WK=P(STAND,pos=(-2.5,.0,0),yaw=30,eye='calm'); w=lambda ph,**q:P({k_:v for k_,v in walk(ph).items()},**q)
    h=S.actor('hero',{161:P(w(.10),pos=(-2.65,.35,0),yaw=28,hR=(-.20,-.30,1.08),sR='open',oR=((.2,-.5,.6),(0,-1,0)),eye='calm',mouth='line'),165:P(w(.35),pos=(-2.50,.10,0),hR=(-.16,-.34,1.16),sR='open'),167:P(hR=(.12,-.16,1.24),sR='open',oR=((.1,-.2,1),(0,-1,0)),eR=(-.6,-.3,-.8)),169:P(STAND,pos=(-2.42,-.02,0),yaw=30,hR=(.26,-.13,1.24),sR='grip',oR=((.1,-.3,1),(0,-1,0)),eR=(-.6,-.3,-.8)),181:P(hR=(.26,-.13,1.24),head=(0,0,2))})
    def rm(f):
        x,y=curve({161:(.60,.41),163:(.555,.455),165:(.50,.475),167:(.53,.52),169:(.56,.58),171:(.57,.61),176:(.598,.645),181:(.61,.67)},f); t=min(1,(f-161)/8); D=S.proj(h.W@V((h.p.get('hip',(0,0,0))[0],h.p.get('hip',(0,0,0))[1],1.3)))[2]; D=min(D-.2,S.proj(h.palm('R',(0,.05,0)).translation)[2]-.10); S.put(k,S.world(x,y,D*2*math.tan(R(S._c['fov'])/2)),(-8,10+(1-t)*500,20+(1-t)*300),.50)
    S.on(rm); rk=[props.rock(S.col,f'dr{i}',.05+.07*((i*7)%5)/5,i+3) for i in range(22)]
    def dm(f):
        for i,o in enumerate(rk): t=(f-161)/30+.16; x=-3.2+4.0*((i*11+3*(i//2))%22)/22; y=2.5+1.8*((i*5)%7)/7; z=1.45+1.3*((i*3)%5)/5-1.0*t-4.2*t*t; S.put(o,(x,y,z),(t*200+i*50,t*160,i*30),vis=z>.05)
    S.on(dm)
    S.camera({161:dict(P=lambda f:(curve({161:-2.65,165:-2.50,169:-2.42},f),curve({161:.35,165:.10,169:-.02},f),1.25),az=2,el=5,H=1.95,at=(.25,.36),fov=36,roll=5),165:dict(H=1.70,at=(.36,.55),roll=4),169:dict(H=1.36,at=(.42,.61),el=2,roll=2,az=0),181:dict(H=1.31,at=(.44,.64),roll=0,az=-2)})
def s08(S):
    base(S,False,0); k=props.heldrock(S.col); h=S.actor('hero',{182:P(STAND,pos=(-2.42,0,0),yaw=30,hR=(.30,-.13,1.06),sR='grip',oR=((.8,-.3,.25),(0,-.35,-1)),eR=(-.6,-.3,-.8),hL=(.26,.04,.78),mouth='smirk',head=(4,0,6)),186:P(mouth='smirk'),187:P(hR=(.31,-.13,1.05)),190:P(hR=(.32,-.13,.98),oR=((.8,-.3,.2),(0,-.3,-1)),sR='open',mouth='line'),192:P(hR=(.32,-.13,.92),oR=((.8,-.3,.1),(0,-.3,-1)),head=(4,0,0))})
    def rm(f):
        x,y=curve({182:(.65,.75),185:(.665,.76),188:(.672,.80),190:(.69,.90),191:(.70,.985),192:(.705,1.08)},f); t=max(0,(f-186)/30); D=S.proj(h.W@V((h.p.get('hip',(0,0,0))[0],h.p.get('hip',(0,0,0))[1],1.3)))[2]; D=min(D-.2,S.proj(h.palm('R',(0,.05,0)).translation)[2]-.10); S.put(k,S.world(x,y,D*2*math.tan(R(S._c['fov'])/2)),(-6,8+t*300,20),.52)
    S.on(rm); S.camera({182:dict(P=(-2.42,0,1.505),az=-4,el=9,H=1.24,at=(.485,.40),fov=32,roll=0),192:dict(at=(.485,.385),H=1.22,el=8)})
def prof(p,dy,dc):
    """legs closer to profile, chest turned back to the camera"""
    q=P(p)
    if 'yaw' in q: q['yaw']+=dy
    if 'chest' in q: c=q['chest']; q['chest']=(c[0],c[1],c[2]+dc)
    return q
def swap(p):
    """same pose, gestures done by the other arm"""
    q=P(p)
    for a in 'hoes':
        for x,y in(('L','R'),('R','L')):
            q.pop(a+x,None)
            if a+y in p:
                v=p[a+y]; q[a+x]=v if a=='s' or v is None else tuple((-t[0],)+tuple(t[1:]) for t in v) if a=='o' else ((v[0],-v[1])+tuple(v[2:]) if isinstance(v[0],str) else (-v[0],)+tuple(v[1:]))
    if 'yaw' in q: q['yaw']=q['yaw']-10
    return q
def fight(S,hk,rk,cam,sm=(),score=52,**k):
    base(S,score=score,**k); h=S.actor('hero',{f:prof(swap(p),12,-16) for f,p in hk.items()}); r=S.actor('rival',{f:prof(p,-16,20) for f,p in rk.items()}); S.camera(cam); [smear(S,r,sd,g) for sd,g in sm]
    def far(p,f):   # while the near arm hits, the other fist stays at the chin on the far side of the head
        if any(a<=f<=b for a,b in((223,227),(251,256),(275,279),(291,293),(303,308))): p['hR']=('c',-.24,-.20,1.33); p['eR']=(-.6,-.2,-1)
    r.post=far; return h,r
HS=P(STAND,eye='calm',mouth='line')
DODGE=P(HS,hip=(0,.06,-.28),chest=(-30,0,0),pelvis=(-10,0,0),head=(26,0,0),hL=(.20,-.22,.82),hR=(-.20,-.20,.80),fL=(.11,-.42,0,0,8),fR=(-.10,.26,0,20,-12))
DUCK=P(HS,hip=(0,.04,-.42),chest=(18,0,0),pelvis=(6,0,0),head=(-16,0,0),hL=(.22,-.34,.80),hR=(-.22,-.10,.78),fL=(.12,-.34,0,0,8),fR=(-.12,.38,0,40,-12))
def s09(S):
    fight(S,{193:P(HS,pos=(-2.95,0,0),yaw=66,hR=(-.12,-.46,.98),sR='open',fL=(.09,-.26,0,0,6),fR=(-.09,.22,0,10,-10)),201:P(hR=(-.16,-.20,.80),sR='fist',yaw=58),210:P(hR=(-.14,-.16,.80),yaw=55,fL=(.09,-.20,0,0,6))},
    {193:P(RG,pos=(-1.05,.1,.02),yaw=-68,hR=(-.20,-.52,1.05),hL=(.30,.05,1.05),hip=(0,.05,-.16),chest=(14,0,0),sR='open'),196:P(pos=(-1.10,.1,.10),hR=(-.18,-.70,.86),chest=(30,0,20),hip=(0,0,-.36),hL=(.34,.10,.92)),200:P(pos=(-1.25,.1,.22),hR=(-.12,-.80,1.05),chest=(24,0,24),hip=(0,-.10,-.24),fR=(-.10,-.42,0,0,0),fL=(.12,.56,-.05,30,30),sR='fist'),205:P(pos=(-1.55,.1,.30),hR=(-.14,-.52,1.30),hL=(.20,-.18,1.36),chest=(12,0,10),hip=(0,-.05,-.10),fL=(.14,.44,.10,50,20)),210:P(RG,pos=(-1.62,.1,.30),yaw=-64,hip=(0,0,-.05))},
    {193:dict(P=(-1.9,0,1.1),az=2,el=-6,H=3.45,at=(.475,.62),fov=36,roll=-7),201:dict(roll=-5,at=(.46,.63),el=-4,H=3.2),210:dict(roll=0,at=(.485,.60),el=-2,H=3.15)})
def s10(S):
    fight(S,{211:P(HS,pos=(-2.95,0,0),yaw=66,hR=(-.10,-.44,.98),sR='open'),217:P(hR=(-.08,-.52,1.08)),221:P(hR=(-.10,-.44,1.06)),224:P(DODGE,yaw=66,hip=(0,.10,-.36),chest=(-34,0,0)),232:P(DODGE,yaw=62,chest=(-22,0,0),hip=(0,.05,-.26))},
    {211:P(RG,pos=(-1.75,.1,.30),yaw=-66),220:P(RG,chest=(4,0,-12)),223:P(RCR,hR=(-.06,-.92,1.36)),226:P(RCR),229:P(RG,hR=(-.10,-.60,1.34),chest=(16,0,8)),232:P(RG,hip=(0,-.04,-.10),chest=(14,0,6))},
    {211:dict(P=(-2.0,0,1.1),az=3,el=0,H=3.55,at=(.575,.56),fov=36,roll=-1),221:dict(at=(.55,.58),el=3,H=3.4),226:dict(roll=-8,el=7,at=(.53,.62)),232:dict(roll=-10,el=9,at=(.52,.63),H=3.35)},[('L',(223,227))])
def s11(S):
    fight(S,{233:P(HS,pos=(-2.95,0,0),yaw=64,hR=(-.12,-.40,1.04),fR=(-.08,.26,0,10,-10),fL=(.1,-.22,0,0,6)),238:P(hR=(-.10,-.46,1.10)),243:P(DUCK,yaw=64),247:P(DUCK,yaw=66,hR=(-.10,-.62,.80),sR='open'),252:P(DUCK,yaw=60,hip=(0,.02,-.48)),257:P(DUCK,yaw=60,hR=(-.14,-.42,.95),hip=(0,.02,-.36))},
    {233:P(RG,pos=(-1.72,.1,.30),yaw=-64),239:P(RG,chest=(2,0,-10)),243:P(RCR,hR=(-.06,-.90,1.36),hL=(.16,-.12,1.50)),247:P(RG,hR=(-.12,-.50,1.35),chest=(18,0,10),hip=(0,-.06,-.10)),252:P(RCR,chest=(26,0,28)),257:P(RG,chest=(18,0,8),hip=(0,-.10,-.10))},
    {233:dict(P=(-2.0,0,1.1),az=5,el=-9,H=3.05,at=(.56,.61),fov=36,roll=1),243:dict(H=2.75,at=(.60,.60),el=-7),257:dict(H=2.65,at=(.61,.66),el=-5,roll=0)},[('R',(243,246)),('L',(251,253))])
def s12(S):
    fight(S,{258:P(DUCK,pos=(-2.95,-.2,0),yaw=66,hip=(0,.05,-.40)),263:P(DODGE,yaw=66,chest=(-28,0,0),hip=(0,.10,-.38)),268:P(DODGE,yaw=60,chest=(-18,0,0),hip=(0,.05,-.20)),274:P(HS,yaw=58,hR=(-.10,-.50,1.0),sR='open',hip=(0,0,-.10),fR=(-.1,.3,0,15,-10)),279:P(HS,hR=(-.06,-.62,1.08),hip=(0,0,-.12)),284:P(DUCK,yaw=64,hR=(-.10,-.50,1.0),sR='open')},
    {258:P(RG,pos=(-1.72,.05,.28),yaw=-64,hR=(-.18,-.46,1.28),hL=(.20,-.25,1.0),hip=(0,0,-.16)),262:P(RCR,hip=(0,-.06,-.14)),267:P(RG,hR=(-.12,-.55,1.34),hip=(0,-.04,-.14)),274:P(RG),279:P(RCR,hR=(-.08,-.72,1.30),chest=(18,0,16)),283:P(RCR),284:P(RCR)},
    {258:dict(P=(-2.0,0,1.0),az=8,el=33,H=3.6,at=(.50,.50),fov=36,roll=6),265:dict(el=30,at=(.50,.53),roll=3),274:dict(el=16,at=(.485,.60),roll=0,H=2.95),284:dict(el=8,at=(.55,.62),roll=-4,H=2.95)},[('R',(262,266)),('L',(275,278)),('R',(283,284))],fl=1.24)
def s13(S):
    fight(S,{285:P(DUCK,pos=(-2.95,-.1,0),yaw=66,hR=(-.14,-.40,1.0)),290:P(DUCK,hR=(-.08,-.62,1.05),sR='open',hip=(0,.05,-.44)),295:P(DODGE,yaw=60,hR=(-.10,-.50,.95),sR='open',hip=(0,.10,-.42)),301:P(DUCK,yaw=56,chest=(-6,0,0),hR=(-.02,-.58,.95),hip=(0,.05,-.44)),306:P(DUCK,yaw=60,hR=(-.06,-.60,1.06)),311:P(DUCK,yaw=56,chest=(-4,0,0),hR=(-.05,-.56,1.02))},
    {285:P(RCR,pos=(-1.72,.05,.28),yaw=-46,hL=(.40,-.05,1.24)),290:P(RCL,hL=(-.06,-.52,1.36),hip=(0,0,-.05)),295:P(RG,hR=(-.24,-.42,1.26),hL=(.18,-.36,1.30)),301:P(RG,hR=(-.20,-.50,1.30),chest=(18,0,8),hip=(0,-.08,-.10)),305:P(RCR,chest=(24,0,30),hR=(-.04,-.88,1.42)),311:P(RG,hip=(0,0,-.05),yaw=-42)},
    {285:dict(P=(-2.0,0,1.1),az=8,el=10,H=3.0,at=(.52,.66),fov=36,roll=-3),295:dict(at=(.52,.64),H=2.75,el=8,roll=0),311:dict(H=2.55,at=(.53,.66),el=5,roll=1,az=4)},[('R',(285,287)),('L',(291,293)),('R',(296,299)),('L',(303,306))])
def s14(S):
    fight(S,{312:P(DUCK,pos=(-2.95,-.1,0),yaw=52,chest=(-6,0,0),hR=(-.06,-.52,.96),sR='open',hip=(0,.05,-.34)),317:P(DODGE,yaw=60,chest=(-20,0,8),hip=(0,.12,-.40)),321:P(DODGE,yaw=58,chest=(-20,0,6),hip=(0,.10,-.38)),326:P(HS,yaw=54,hR=(-.04,-.52,.96),sR='open',chest=(-10,0,0),hip=(0,.05,-.12)),330:P(HS,yaw=58,hR=(-.06,-.50,1.02),hL=(.05,-.42,1.02),sL='open',sR='open',hip=(0,0,-.04),chest=(0,0,0))},
    {312:P(RG,pos=(-.80,.05,.28),yaw=-64,hR=(-.24,-.40,1.24)),316:P(RCR,pos=(-.74,.05,.28)),320:P(RCR,hL=(.14,-.1,1.3)),324:P(RG,pos=(-.72,.05,.28)),330:P(RG,pos=(-.55,.1,.28))},
    {312:dict(P=(-2.95,-.1,1.505),az=0,el=6,H=2.0,at=(.36,.55),fov=32,roll=1),317:dict(at=(.33,.58),H=1.95),323:dict(at=(.38,.46)),330:dict(at=(.52,.28),H=1.72,el=5)},[('R',(315,319))])
HOLD=P(RG,mouth='grit',sL='grip',sR='grip')
T8=(0,.42,.50,.58,.66,.76,.88,1)
def ln2(a,b): return tuple((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t) for t in T8)
POLE={15:({331:ln2((.457,.83),(.527,-1.4)),340:ln2((.43,.85),(.59,-1.4)),346:ln2((.443,.905),(.722,-1.4)),349:ln2((.46,.765),(.926,-1.33)),352:ln2((.47,.70),(1.22,-1.12))},{}),
 16:({353:ln2((.455,.65),(.835,.17)),361:ln2((.46,.665),(.905,-.01)),370:ln2((.485,.665),(.735,-.06)),377:ln2((.603,.605),(.613,-.5)),382:ln2((.605,.64),(.142,-.5)),385:ln2((.58,.555),(-.35,.32)),387:((.55,.64),(.39,.525),(.33,.48),(.22,.40),(.10,.30),(-.05,.18),(-.2,.06),(-.35,-.05)),391:((.54,.655),(.365,.50),(.32,.495),(.22,.485),(.12,.465),(0,.42),(-.12,.36),(-.25,.28)),397:((.547,.65),(.37,.505),(.32,.505),(.285,.515),(.245,.585),(.205,.73),(.165,.745),(.12,.735))},{353:(.885,.11,.33,54),361:(.955,.02,.33,50),370:(.765,-.04,.25,35),372:(.76,-.4,.25,20),389:(-.3,.4,.21,60),392:(-.12,.50,.21,80),395:(.03,.63,.21,90),397:(.07,.65,.21,90)}),
 17:({398:((.755,.915),(.50,.64),(.42,.55),(.36,.545),(.31,.62),(.28,.78),(.285,.90),(.30,1.0)),401:((.912,.735),(.50,.505),(.42,.53),(.36,.56),(.31,.64),(.26,.76),(.215,.88),(.225,1.05)),404:((.982,.555),(.52,.45),(.44,.47),(.37,.545),(.31,.64),(.245,.75),(.225,.90),(.225,1.08)),410:((.99,.51),(.54,.41),(.46,.43),(.395,.49),(.32,.59),(.25,.70),(.235,.87),(.235,1.06)),417:((.925,.685),(.53,.45),(.45,.44),(.37,.46),(.30,.58),(.255,.69),(.215,.83),(.235,1.05)),422:((.815,.82),(.54,.575),(.45,.49),(.36,.49),(.29,.565),(.265,.75),(.30,.92),(.50,.93))},{398:(.265,.69,.31,90),401:(.605,.86,.38,90),404:(.75,.95,.46,90),410:(.80,.96,.47,90),417:(.695,.93,.46,90),422:(.635,.88,.31,98)}),
 18:({423:((.595,.545),(.42,.42),(.36,.405),(.30,.42),(.24,.50),(.20,.66),(.215,.80),(.39,.80)),430:((.57,.605),(.37,.54),(.33,.525),(.28,.54),(.225,.62),(.20,.74),(.235,.80),(.38,.795)),436:((.52,.68),(.38,.705),(.34,.71),(.31,.72),(.285,.755),(.275,.785),(.34,.79),(.46,.775)),441:((.49,.775),(.40,.785),(.36,.787),(.33,.79),(.30,.79),(.27,.785),(.262,.775),(.258,.765))},{423:(.45,.72,.255,90),430:(.45,.715,.235,90),436:(.62,.68,.23,90),441:(.625,.655,.23,90)})}
def pole(S,h,r):
    """light pole and lamp panel follow points read off the reference frames; depth: in front of the rival, behind the hero"""
    K,B=POLE[S.n]; cap,sg,rg=props.polechain(S.col); lb=props.lampbox(S.col) if B else None; Kf={f:tuple(c for p in v for c in p) for f,v in K.items()}
    def up(f):
        e,d,rr,u=S._v; dep=lambda a,z:S.proj(a.W@V((a.p.get('hip',(0,0,0))[0],a.p.get('hip',(0,0,0))[1],z)))[2]; dr,dh=dep(r,1.2)-.42*1.27,dep(h,1.2)+.30; q=curve(Kf,f); T_=math.tan(R(S._c['fov'])/2)*2; hit=f>=386
        pt=[S.world(q[2*i],q[2*i+1],T_*(dr if i==0 or not hit else dh)) for i in range(8)]
        for i in range(7):
            a,b=pt[i],pt[i+1]; z=(b-a); L=z.length; m=z.normalized().to_track_quat('Z','Y').to_matrix().to_4x4(); S.put(sg[i],mat=Matrix.Translation(a)@m); S.put(sg[i],scale=(1,1,L))
            if i: S.put(rg[i-1],mat=Matrix.Translation(a)@m)
            else: S.put(cap,mat=Matrix.Translation(a)@m); S.pb,S.pd=a,z.normalized()
        if lb:
            x,y,s_,an=curve(B,f); D=dh+(.35 if S.n>16 or hit else 0); H=T_*D; k=s_*H*1.06/1.54; c=S.world(x,y,H); a=R(an-90); X=rr*math.cos(a)-u*math.sin(a); Z=u*math.cos(a)+rr*math.sin(a); M=Matrix((X,-(-d),Z)).transposed().to_4x4(); S.put(lb,mat=Matrix.Translation(c-Z*.76*k)@M); S.put(lb,scale=k)
    S.on(up)
HOLD=P(RG,mouth='grit',sL='grip',sR='grip')
def s15(S):
    base(S,score=0); h=S.actor('hero',{331:P(HS,pos=(-3.35,-.3,0),yaw=42),341:P(yaw=46,hR=(-.26,.02,.76)),352:P(yaw=48)})
    def rk(f):
        q=keyed({331:P(HOLD,pos=(-1.42,.12,.28),yaw=-72,hip=(0,0,-.03),fR=(-.10,-.30,0,0,0),fL=(.14,.28,0,10,20)),341:P(hip=(0,.02,-.24),chest=(22,0,0),yaw=-60),345:P(hip=(0,.02,-.26),chest=(22,0,0)),349:P(hip=(0,.05,-.04),chest=(4,0,0)),352:P(hip=(0,.05,-.02),chest=(-2,0,0),yaw=-66)},f); return P(q,hR=(-.10,-.42,1.0),hL=(.08,-.44,1.45))
    r=S.actor('rival',fn=rk); pole(S,h,r)
    S.on(lambda f:S.track('ground',(-1.9,-.3,.2)))
    S.camera({331:dict(P=(-2.0,0,1.1),az=6,el=-10,H=3.0,at=(.47,.68),fov=42,roll=-3),341:dict(H=2.95,at=(.45,.66)),352:dict(H=3.9,at=(.43,.90),el=-15,roll=0)}); S.meta=dict(shake=[(346,.012,3)],flash=(346,))
def s16(S):
    base(S,score=0); h=S.actor('hero',{353:P(HS,pos=(-2.75,-.2,0),yaw=50),379:P(yaw=56,hR=(-.24,-.06,.82)),384:P(hR=(-.16,-.36,1.30),hL=(.20,-.30,1.20),hip=(0,.02,-.08)),386:P(hR=(-.10,-.42,1.46),hL=(.16,-.36,1.44),hip=(0,.06,-.16),chest=(-6,0,10),fL=(.12,-.24,0,0,6),fR=(-.12,.34,0,12,-20)),397:P(hR=(-.10,-.42,1.40),hL=(.14,-.36,1.42),hip=(0,.05,-.12))})
    def rk(f):
        q=keyed({353:P(HOLD,pos=(-.95,.05,.05),yaw=-69,hip=(0,0,-.08),chest=(0,0,-14)),371:P(chest=(-4,0,-18),pos=(-1.0,.05,.22)),379:P(pos=(-1.05,.05,.28),chest=(4,0,0),fR=(-.12,-.40,0,0,0)),386:P(pos=(-1.15,.05,.28),chest=(22,0,16),hip=(0,-.04,-.14)),397:P(chest=(20,0,14),hip=(0,-.04,-.14))},f); return P(q,hR=(-.10,-.42,1.0),hL=(.08,-.44,1.45))
    r=S.actor('rival',fn=rk); pole(S,h,r); S.on(lambda f:S.track('hit',(-2.45,-.5,1.6)))
    S.camera({353:dict(P=(-1.6,0,1.0),az=14,el=26,H=8.8,at=(.46,.62),fov=46,roll=3),362:dict(H=7.4,el=17,at=(.45,.62)),371:dict(H=6.0,el=-4,at=(.45,.76),roll=0,az=8),379:dict(H=5.2,el=2,at=(.50,.68),az=5),386:dict(H=4.7,el=6,at=(.46,.66),az=3,roll=-2),397:dict(H=4.55,el=6,at=(.455,.67),roll=0)}); S.meta=dict(shake=[(386,.02,3)],flash=(386,))
def s17(S):
    base(S); h=S.actor('hero',{398:P(HS,pos=(-2.62,-.12,0),yaw=48,hR=(-.14,-.36,1.42),hL=(.14,-.40,1.40),hip=(0,.04,-.10),chest=(-6,0,6),sR='open'),403:P(hR=(-.12,-.38,1.24),hL=(.18,-.34,1.52)),410:P(hR=(-.10,-.40,1.20),hL=(.18,-.34,1.54)),422:P(hR=(-.12,-.40,1.24),hL=(.16,-.36,1.46))})
    r=S.actor('rival',{398:P(RG,pos=(-1.10,.10,.28),yaw=-70,hR=(-.16,-.64,1.12),hL=(.24,-.30,.95),chest=(22,0,16),hip=(0,-.05,-.12)),403:P(hR=(-.10,-.60,.98),chest=(16,0,10)),410:P(hR=(-.12,-.50,.96),chest=(12,0,8)),422:P(hR=(-.14,-.70,1.10),chest=(20,0,14),hL=(.20,-.55,1.05))})
    pole(S,h,r)
    S.camera({398:dict(P=(-2.62,-.12,1.505),az=3,el=8,H=2.35,at=(.41,.44),fov=36,roll=0),410:dict(H=2.2,at=(.455,.41),el=3),422:dict(H=2.35,at=(.455,.41),el=5,roll=1)})
def s18(S):
    base(S,score=0); h=S.actor('hero',{423:P(HS,pos=(-2.62,-.12,0),yaw=50,hR=(-.12,-.40,1.24),hL=(.16,-.36,1.46)),429:P(hR=(-.14,-.36,1.12),hL=(.20,-.30,1.30)),436:P(hR=(-.10,-.32,1.00),hL=(.22,-.2,.95)),445:P(hR=(-.26,-.04,.78),hL=(.26,-.04,.78)),450:P(yaw=46)})
    r=S.actor('rival',{423:P(RG,pos=(-1.10,.10,.28),yaw=-70,hR=(-.14,-.66,1.10),chest=(18,0,14),hip=(0,-.05,-.12)),434:P(hR=(-.12,-.72,1.12)),450:P(hR=(-.14,-.66,1.08),chest=(20,0,12))})
    pole(S,h,r)
    S.camera({423:dict(P=(-2.0,0,1.0),az=3,el=4,H=3.75,at=(.48,.62),fov=36,roll=0),436:dict(H=3.65,at=(.48,.62)),450:dict(H=3.6,at=(.47,.63))})
def s19(S):
    base(S); r=S.actor('rival',{451:P(RG,pos=(-1.10,.10,.28),yaw=-38,hR=(-.24,-.1,.95),hL=(.24,-.1,.95),chest=(4,0,0)),456:P(yaw=-40,chest=(8,0,2))},shadow=False)
    S.camera({451:dict(P=(-1.10,.10,.28+1.485*1.27),az=-6,el=8,H=.84,at=(.50,.50),fov=33,roll=-3),456:dict(at=(.485,.52),H=.90,roll=-4,az=-2)})
def s20(S):
    base(S); h=S.actor('hero',{457:P(HS,pos=(-2.62,-.12,0),yaw=44),460:P(chest=(4,0,0)),462:P(chest=(-6,0,-6),hip=(0,.05,-.02),head=(8,0,6),eye='half'),466:P(chest=(-4,0,-10),hip=(0,.06,-.06),yaw=52,eye='calm')})
    def rk(f):
        x=curve({457:-1.12,459:-1.28,461:-1.38,466:-1.62},f); t=curve({457:(-2.02,-.42,1.26),459:(-2.40,-.40,1.26),461:(-2.46,-.36,1.22),466:(-2.46,-.36,1.20)},f); return P(RG,pos=(x,.10,.10),yaw=-62,chest=(24,0,22),hip=(0,-.06,-.36),hR=('w',*t),hL=(.26,-.20,1.0),mouth='grit',eye='angry')
    S.actor('rival',fn=rk); S.on(lambda f:S.track('hit',(-2.42,-.4,1.2)))
    S.camera({457:dict(P=(-2.62,-.12,1.50),az=-6,el=4,H=1.22,at=(.535,.21),fov=34,roll=3),459:dict(H=1.05,at=(.53,.17)),461:dict(H=.76,at=(.49,.16),roll=1),463:dict(H=.76,at=(.50,.16)),466:dict(H=1.04,at=(.47,.24),roll=0,az=0)}); S.meta=dict(shake=[(460,.012,2)])
def grab(ph,sp=1.0):
    """rival runs holding the hero by the collar"""
    return P(run(ph,stride=.80,lift=.36,lean=26),hR=(-.10,-.64,.98),hL=(.10,-.60,.96),sL='grip',sR='grip',eye='angry',mouth='grit')
CARRY=P(HS,hip=(0,.05,0),hL=(.12,-.34,1.18),hR=(-.16,-.36,1.16),sL='open',sR='open',fL=(.09,-.16,.16,24,6),fR=(-.09,.30,.22,52,-6),chest=(-10,0,0),pelvis=(-8,0,0),head=(12,0,0))
def carry(S,x0,v,f0,z=0,ph0=0,y=0,yr=-62,yh=60,gap=.80,rate=.085,lift=.16):
    """hero is pushed along -X in front of the running rival; returns fn(f)->x"""
    X=lambda f:x0-v*(f-f0)
    r=S.actor('rival',fn=lambda f:P(grab(ph0+(f-f0)*rate),pos=(X(f)+gap*.62,y+.08,z),yaw=yr)); w=lambda f:math.sin((f-f0)*.55)
    h=S.actor('hero',fn=lambda f:P(CARRY,pos=(X(f)-gap*.38,y-.06,z+lift+.03*w(f)),yaw=yh,fL=(.09,-.16+.10*w(f),.10,24+20*w(f),6),fR=(-.09,.26-.12*w(f),.16,46-14*w(f),-6))); return X,h,r
def s21(S):
    base(S,score=0); X,h,r=carry(S,-2.05,.16,467,.0,.10,rate=.075,lift=.06)
    S.camera({467:dict(P=lambda f:(X(f),0,1.15),az=-2,el=-13,H=2.5,at=(.51,.60),fov=44,roll=2),471:dict(at=(.50,.62),H=2.7),475:dict(at=(.49,.66),H=2.9,roll=0)}); S.meta=dict(mb=(26,0,467,475),speed=(469,475))
