"""Shots 22-39: night street, broken walls, bus stop, shops, flying grandstand."""
import bpy, math, json, os, random
from mathutils import Vector as V, Matrix, Euler
import toon, props, arena, night, city, actor
from toon import toon as T, emit
from anim import *
from shots_a import carry, rot, smear, HS, RG, DUCK
LIP={int(k):v for k,v in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lip.json'))).items()}
RIM='#C98E5E'
for i,(t,h) in enumerate((('#4A5274','#5A3E5C'),('#56506E','#4A4668'),('#5A5F86','#7A4458'),('#3E6A74','#3E6A74'),('#6A5270','#6A5A5A'),('#4E5A7A','#4E4A66'),('#5E6890','#4E6A90'))): actor.SPEC[f'g{i}']=dict(actor.SPEC[f'c{i}'],top=t,hatc=h,hatd=h,mark=t)
def lips(f,rest='grit',hi='yell'):
    v=LIP.get(f,0); return rest if v<.10 else 'talk' if v<.28 else 'open' if v<.60 else hi
def street(S,**k): S.rim=RIM; S.A=night.build(**k); return S.A
def debris(S,i,t0,**k):
    """wall i explodes at frame t0"""
    w=S.A['walls'][i]; night.burst(w['blocks'],(0,2.2,1.5),t0,S.a,S.b,seed=i+3,**k)
def fans(S,row,kinds='ccccccc',poses=None,w=6.4,bob=.02,phase=0,look=None):
    """seven spectators sitting on a bench; they live in the bench's space"""
    n=len(kinds); out=[]
    base=[P(hR=(-.27,-.14,1.22),hL=(.22,-.30,.90),sL='open',eye='wide',mouth='oh'),P(hR=(-.16,-.24,.62),hL=(.17,-.24,.62),eye='wide',mouth='line',sL='grip',sR='grip'),P(hR=(-.06,-.34,.80),hL=(.14,-.24,1.14),sR='grip',eye='wide',mouth='line'),
          P(hR=(-.22,-.16,.66),hL=(.30,-.10,.95),eye='wide',mouth='oh'),P(hL=(.24,-.16,.64),hR=(-.24,-.16,.64),eye='wide',mouth='smile'),P(hR=(-.27,-.18,1.16),hL=(.25,-.24,1.14),eR=(-1,0,-.6),eL=(1,0,-.6),eye='wide',mouth='line'),P(hR=(-.24,-.24,1.14),hL=(.26,-.16,1.18),eR=(-1,0,-.6),eL=(1,0,-.6),eye='wide',mouth='line')]
    for k,c in enumerate(kinds):
        x=-w/2+w*(k+.5)/n
        def fn(f,k=k,x=x):
            s=math.sin((f+phase)*.38+k*1.3); p=P(SIT,base[k],pos=(x,.13,0),yaw=0); q=poses(f,k) if poses else {}
            p=P(p,q); p['hip']=(p['hip'][0],p['hip'][1],p['hip'][2]+bob*.5*(1+s)); h=p['head']; p['head']=(h[0]+3*s,h[1]+3*math.sin(f*.27+k),h[2]); p['chest']=(p['chest'][0]+2*s,p['chest'][1],p['chest'][2]); return p
        a=S.actor(f'{c}{k}',fn=fn,name=f'fan_{row.name}_{k}',shadow=False); a.facecam=0; a.arm.parent=row; out.append(a)
    if kinds[2]=='c':
        cp=props.cup(S.col); cp.parent=row; S.on(lambda f:S.put(cp,mat=Matrix.Translation(out[2].palm('R',(0,.05,0)).translation+V((0,-.05,-.07)))))
        for k in(5,6):
            ph=props.phone(S.col,f'phone{k}'); ph.parent=row; S.on(lambda f,ph=ph,k=k:S.put(ph,mat=Matrix.Translation(out[k].palm('R' if k==6 else 'L',(0,.06,0)).translation+V((0,-.03,.05)))))
    return out
# ---------- walls and parking lot
def s22(S):
    street(S,shops=False,stop=False); toon.set_light((.45,-.70,.55)); X,h,r=carry(S,35.6,.45,476,y=2.1,yr=-30,yh=70,rate=.10,lift=.36,ph0=.2)
    S.camera({476:dict(P=lambda f:(X(f),2.1,1.12),az=-46,el=-2,H=2.55,at=(.66,.60),fov=36,roll=-3),486:dict(H=2.5,at=(.68,.57),az=-42)}); S.meta=dict(mb=(22,0,476,486),speed=(476,486))
def s23(S):
    street(S,shops=False,stop=False); X,h,r=carry(S,30.5,.455,487,y=2.1,yr=-64,yh=66,rate=.095,lift=.34,ph0=.3)
    for i,t in enumerate((489,501,513)): debris(S,i,t)
    S.on(lambda f:[S.track(f'hit{i}',(x,1.9,1.3)) for i,x in enumerate((29.6,24.2,18.8))]); S.on(lambda f:S.track('ground',(X(f)+1.2,2.1,.2)))
    S.camera({487:dict(P=lambda f:(X(f),2.1,1.1),az=40,el=1,H=5.2,at=(.60,.62),fov=34,roll=1),490:dict(az=32,H=4.4,at=(.50,.60)),493:dict(az=22,H=4.1,at=(.47,.57)),499:dict(az=9,H=4.6,at=(.55,.57)),506:dict(az=5,H=4.5,at=(.50,.55)),512:dict(az=5,H=4.5,at=(.55,.56)),518:dict(az=8,H=4.1,at=(.49,.56))})
    S.meta=dict(shake=[(489,.02,3),(501,.02,3),(513,.02,3)],flash=(489,501,513),mb=(14,0,487,518),dust=[(489,'hit0'),(501,'hit1'),(513,'hit2')])
def s24(S):
    street(S,shops=False); X,h,r=carry(S,16.6,.50,519,y=2.1,yr=-50,yh=74,rate=.085,lift=.32,ph0=.55)
    for i,t in enumerate((489,501,513)): debris(S,i,t)
    S.camera({519:dict(P=lambda f:(X(f),2.1,1.12),az=13,el=2,H=2.5,at=(.52,.56),fov=36,roll=-1),540:dict(H=2.5,at=(.53,.56),az=9,roll=0)}); S.meta=dict(mb=(20,0,519,540),speed=(526,540))
def shards(S,n,c0,t0,v=(-6.0,-.3,2.4),spread=3.6,seed=4,size=(.10,.34),box=(.05,1.5,2.1)):
    rd=random.Random(seed); ob=[]; ms=[emit('sh_a','#8FD8F4'),emit('sh_b','#3E7CB8'),emit('sh_c','#D8F4FF'),emit('sh_d','#2A5688')]
    for i in range(n):
        s=rd.uniform(*size); m=props.Mesh(); a=rd.random()*6.28; pts=[(s*math.cos(a+q)*rd.uniform(.5,1),0,s*math.sin(a+q)*rd.uniform(.6,1.2)) for q in(0,2.0,4.1)]; m.poly(pts,(0,.012,0),ms[i%4]); o=m.obj(f'shard{i}',S.col,None,0) if 0 else m.obj(f'shard{i}',S.col)
        p=V(c0)+V((rd.uniform(-.5,.5)*box[0],rd.uniform(-.5,.5)*box[1],rd.uniform(-.5,.5)*box[2])); d=(p-V(c0)); vel=V(v)*rd.uniform(.3,1.1)+d*spread*rd.uniform(.4,1)+V((rd.uniform(-2,2),rd.uniform(-2.6,1.6),rd.uniform(-.5,2.8))); ob.append((o,p,vel,V((rd.uniform(-500,500),rd.uniform(-500,500),rd.uniform(-500,500)))))
    def up(f):
        t=(f-t0)/30
        for o,p,vel,w in ob:
            if t<0: S.put(o,p,vis=False); continue
            z=p.z+vel.z*t-7.5*t*t; th=(vel.z+math.sqrt(max(0,vel.z**2+30*max(p.z-.04,0))))/15; tt=min(t,th)+max(0,t-th)*.25; S.put(o,(p.x+vel.x*tt,p.y+vel.y*tt,max(z,.03)),tuple(w*min(t,th)),vis=True)
    S.on(up)
def s25(S):
    A=street(S,walls=(0,0,0),stand=False,front=((-5.0,-.6),)); A['stop']['e'].rotation_euler[2]=R(48); XR=lambda f:curve({541:2.7,549:-1.30,552:-2.2,558:-2.6},f,True); YR=lambda f:curve({541:1.15,547:1.40,549:1.42,558:1.30},f)
    r=S.actor('rival',fn=lambda f:P(run(.1+(f-541)*.09,stride=.80,lift=.36,lean=24) if f<551 else P(RG,fL=(.14,.34,0,20,10),fR=(-.10,-.34,0,0,0),hip=(0,0,-.16),chest=(18,0,10)),hR=(-.10,-.62,1.12) if f<551 else (-.14,-.66,1.10),hL=(.10,-.58,1.10) if f<551 else (.22,-.52,1.06),sL='grip' if f<551 else 'open',sR='grip' if f<551 else 'open',eye='angry',mouth='grit',pos=(XR(f)+.55,YR(f)+.08,0),yaw=curve({541:-52,549:-70,558:-64},f)))
    from shots_a import CARRY
    def hk(f):
        t=max(0,(f-550)/30); x=XR(f)-.38 if f<=550 else XR(550)-.38-10.5*t; z=.30 if f<=550 else .30+2.4*t-1.2*t*t; k=min(1,max(0,(f-550)/6)); return P(CARRY,pos=(x,YR(f)-.06,z),rot=(-22*k,0,66),hL=(.12+.30*k,-.34,1.18-.05*k),hR=(-.16-.28*k,-.36,1.16+.1*k),fL=(.09,-.16-.2*k,.10+.2*k,24,6),fR=(-.09,.26-.3*k,.16,46-30*k,-6))
    S.actor('hero',fn=hk); g=A['stop']['glass']; S.on(lambda f:S.put(g,vis=f<549)); shards(S,95,(-1.35,1.45,1.45),549); S.on(lambda f:S.track('hit',(-1.35,1.4,1.3))); S.on(lambda f:S.track('ground',(-1.2,1.1,.3)))
    S.camera({541:dict(P=(0,2.3,1.5),az=-20,el=6,H=5.2,at=(.40,.50),fov=36,roll=1),548:dict(H=5.4,at=(.56,.50)),551:dict(H=5.2,at=(.70,.50)),555:dict(H=4.9,at=(.86,.51)),558:dict(H=4.6,at=(.96,.52),az=-24)}); S.meta=dict(shake=[(549,.02,3)],flash=(549,),dust=[(550,'ground')])
def s26(S):
    street(S,walls=(0,0,0),stand=False,lot=True,front=((-25,-1.2),)); S.A['stop']['e'].location.x=-13.2; S.A['stop']['glass'].hide_render=True; X=lambda f:curve({559:-18.6,564:-28,568:-35,573:-46},f,True); Z=lambda f:curve({559:1.0,563:3.0,567:3.9,570:3.5,573:2.3},f)
    def hk(f):
        a=curve({559:-14,562:-48,565:-72,568:-66,571:-34,573:-24},f); w=math.sin((f-559)*.8); return P(HS,pos=(X(f),3.0,Z(f)),rot=(a,0,curve({559:60,566:74,573:40},f)),hL=(.42,-.30,1.25+.1*w),hR=(-.40,-.34,1.20-.1*w),sL='open',sR='open',fL=(.12,-.40,.24+.05*w,10,6),fR=(-.12,-.12,.10-.05*w,30,-6),head=(18,0,0),chest=(6,0,0),eL=(1,.2,0),eR=(-1,.2,0))
    S.actor('hero',fn=hk,shadow=False).facecam=0
    S.camera({559:dict(P=lambda f:(X(f)-.55,3.0,Z(f)+.75),az=-10,el=1,H=6.0,at=(.56,.52),fov=82,roll=1),562:dict(el=-3,H=5.6,at=(.56,.46),az=-9,fov=76),566:dict(el=-8,fov=70,H=5.6,at=(.54,.45),az=-8,roll=0),570:dict(el=-9,roll=-6,at=(.55,.46),H=5.1,fov=60),573:dict(el=-3,roll=-11,at=(.55,.50),H=4.6,az=-10,fov=52)}); S.meta=dict(mb=(16,0,559,573),speed=(561,573))
SLIDE=P(HS,hip=(.0,.02,-.48),chest=(24,0,-6),pelvis=(8,0,0),head=(-20,0,4),fL=(.52,-.16,0,0,24),fR=(-.14,.16,.02,34,-12),kR=(-.6,-1,.3),kL=(.3,-1,.6),hR=(-.40,-.26,.07),oR=((-.2,-1,-.1),(0,0,-1)),sR='open',hL=(.56,-.24,.74),oL=((.9,-.2,.5),(0,-1,.2)),sL='open',eR=(-1,.2,.3),eL=(.6,.3,-1),eye='calm')
def s27(S):
    street(S,walls=(0,0,0),stand=False,lot=False,stop=False); X=lambda f:curve({574:-50.6,578:-56.6,582:-61.2},f,True)
    A1=P(HS,hL=(.55,-.16,1.30),hR=(-.50,-.10,1.05),sL='open',sR='open',eL=(.6,.4,-1),eR=(-.6,.4,-1),fL=(.34,-.30,.0,0,16),fR=(-.20,.30,.20,40,-10),hip=(0,0,-.08))
    def hk(f):
        z=curve({574:3.0,576:1.05,577:.45,578:.05,579:0,582:0},f); p=keyed({574:A1,577:A1,579:P(hip=(0,0,-.40),fL=(.50,-.20,0,0,20),fR=(-.16,.22,.02,40,-12),chest=(4,0,0)),580:P(hip=(0,0,-.44)),582:P(SLIDE,hip=(0,.02,-.48))},f); return P(p,pos=(X(f),1.3,z),yaw=14)
    S.actor('hero',fn=hk); S.on(lambda f:S.track('foot',(X(f)+.5,1.0,.05)))
    S.camera({574:dict(P=lambda f:(X(f),1.3,0),az=-4,el=3,H=1.98,at=(.54,.63),fov=34,roll=1),578:dict(at=(.52,.62),H=1.95),582:dict(at=(.52,.61),H=1.95,roll=-1)}); S.meta=dict(mb=(34,0,574,582),shake=[(578,.014,3)],trail=(577,'foot'))
def s28(S):
    street(S,walls=(0,0,0),stand=False,lot=False,stop=False,front=((-60.6,-1.4),(-64.4,-1.4),(-69.5,-1.4))); city.tlight(S.A['col'],-59.6,5.2); X=lambda f:curve({583:-57.6,586:-60.0,590:-63.3,594:-65.6,600:-67.4},f); w=lambda f:math.sin(f*.9)
    S.actor('hero',fn=lambda f:P(SLIDE,pos=(X(f),1.3,0),yaw=30,hL=(.56,-.24,.74+.03*w(f)))); S.on(lambda f:S.track('foot',(X(f)+.45,1.3,.10)))
    S.camera({583:dict(P=lambda f:(X(f),1.3,.55),az=11,el=3,H=3.0,at=(.45,.64),fov=34,roll=0),600:dict(H=3.2,at=(.46,.62))}); S.meta=dict(mb=(24,0,583,595),trail=(576,'foot'),dustfull=(592,600))
H1=(-67.4,2.4,0)
def s29(S):
    street(S,walls=(0,0,0),stand=False,lot=False,stop=False); S.actor('hero',{601:P(SLIDE,pos=H1,yaw=34,hip=(0,.02,-.50),chest=(26,0,0),head=(10,24,0)),605:P(hip=(0,0,-.34),chest=(16,0,8),head=(4,10,0),hL=(.50,-.30,.62),hR=(-.34,-.20,.52)),608:P(P(HS,chest=(6,0,4)),hip=(0,0,-.12),hL=(.36,-.24,.74),hR=(-.32,-.10,.74)),611:P(STAND,eye='calm',mouth='line')})
    S.camera({601:dict(P=(H1[0]-.05,H1[1],.80),az=-24,el=5,H=1.16,at=(.565,.42),fov=30,roll=3),605:dict(P=(H1[0],H1[1],1.10),at=(.50,.43)),608:dict(P=(H1[0],H1[1],1.40),at=(.48,.38)),611:dict(P=(H1[0],H1[1],1.50),at=(.505,.36),H=1.16,roll=0)}); S.meta=dict(fogdust=[(601,.85),(605,.72),(608,.45),(611,.30)])
def s30(S):
    street(S,walls=(0,0,0),stand=False,lot=False,stop=False); W=lambda f:walk((f-612)/24+.05,stride=.46)
    S.actor('hero',fn=lambda f:P(W(f),pos=(H1[0]+.055*(f-612),H1[1]-.035*(f-612),0),yaw=curve({612:46,623:52},f),hR=curve({612:(-.18,-.22,.76),616:(-.14,-.34,.98),623:(-.08,-.34,1.04)},f),eR=(-1,.2,-.3),eye='calm',mouth='line',hip=(0,0,curve({612:-.16,616:-.05,623:-.03},f))))
    S.camera({612:dict(P=lambda f:(H1[0]+.055*(f-612),H1[1]-.035*(f-612),.88),az=-50,el=-6,H=2.42,at=(.465,.49),fov=38,roll=-3),623:dict(H=2.38,at=(.49,.49),roll=-1,az=-52)}); S.meta=dict(fogdust=[(612,.42),(618,.20),(623,.08)])
def s31(S):
    street(S,walls=(0,0,0),stand=False,lot=False,stop=False); X=(H1[0]+.6,H1[1]-.4,0)
    S.actor('hero',{624:P(HS,pos=X,yaw=52,hR=(-.02,-.34,1.10),eR=(-1,.1,-.4)),627:P(hR=(.13,-.31,1.24),sR='open'),628:P(hR=(.16,-.28,1.18)),629:P(hR=(.11,-.32,1.27)),630:P(hR=(.10,-.33,1.20)),632:P(hR=(.02,-.36,1.06),sR='fist'),635:P(hR=(-.16,-.20,.82)),638:P(hR=(-.235,-.03,.712),head=(0,0,2))}); S.on(lambda f:S.track('puff',(X[0]+.22,X[1]-.12,1.30)))
    S.camera({624:dict(P=(X[0],X[1],1.505),az=-38,el=2,H=1.30,at=(.525,.36),fov=30,roll=0),638:dict(H=1.36,at=(.515,.38))}); S.meta=dict(puff=(630,638,'puff'))
# ---------- shout, jump and the grandstand
def s32(S):
    A=street(S,walls=(1,0,0)); debris(S,0,640,v=(-7,0,2)); A['stop']['glass'].hide_render=True; row=A['stand']['rows'][0]; row.parent=None; RX=36.5; YR=4.55
    for k,rw in enumerate(A['stand']['rows'][1:]): fans(S,rw,'g'*7,phase=k*9)
    fans(S,row,poses=lambda f,k:P(hR=(-.28,-.16,.66),hL=(.28,-.16,.66),sL='grip',sR='grip') if f>700 and k in(0,1,3,4) else {})
    rz=lambda f:curve({695:3.0,702:3.0,708:2.74,714:3.08},f); rt=lambda f:curve({695:0,701:0,707:-6,714:-9},f); S.on(lambda f:S.put(row,(RX,YR+.6,rz(f)),(0,rt(f),0)))
    X=lambda f:curve({639:-3.1,676:-3.15,678:-1.6,684:5.0,690:24,695:RX+.1,714:RX},f); Y=lambda f:curve({639:2.3,675:2.3,679:.9,684:1.6,695:3.4,701:YR,714:YR},f)
    g2=props.empty('mart2',S.A['col']); g2.location=(-2.5,7.7,.12); g2.rotation_euler=(0,0,R(-30)); city.shop(S.A['col'],-6.6,10.6,'24 MART','#FFE9B0','ns_amber',('#8E3F5E','#EADFD0'),'#FFD98A',parent=g2); bd=city.board(S.A['col'],-1.75,4.9,-20); S.on(lambda f:(S.put(g2,vis=f<677),S.put(bd,vis=f<677)))
    def rk(f):
        v=LIP.get(f,0); p=P(STAND,eye='angry')
        if f<676:
            a=keyed({639:P(hL=(.34,-.18,.98),hR=(-.36,-.22,.98),chest=(6,0,0),yaw=-62),644:P(hR=(-.40,-.30,.96)),649:P(hR=(-.66,-.34,1.30),hL=(.42,-.20,1.34),chest=(2,0,8),sR='open',sL='open',yaw=-54),656:P(hR=(-.72,-.30,1.36),hL=(.44,-.18,1.32),chest=(4,-4,10)),662:P(hR=(-.40,-.40,1.06),hL=(.40,-.26,1.24),sL='fist',sR='fist',chest=(10,0,0),yaw=-62),669:P(hR=(-.38,-.34,1.02),hL=(.38,-.28,1.26),chest=(8,0,0)),675:P(hR=(-.34,-.26,.96),hL=(.34,-.26,1.02),chest=(16,0,0),yaw=20)},f)
            return P(p,a,pos=(X(f),Y(f),0),head=(-5-5*v,0,0),mouth=lips(f),fL=(.16,.06,0,0,16),fR=(-.16,-.06,0,0,-16),eL=(1,.2,-.6),eR=(-1,.2,-.6))
        if f<697:
            j=curve({676:0,681:.7,686:1.7,690:1.3,694:0},f); q=run(.15+(f-676)*.075,stride=.85,lift=.40,lean=26); return P(q,pos=(X(f),Y(f),j),yaw=curve({676:40,679:76,692:80,697:10},f),eye='angry',mouth='grit',**(dict(hR=(-.30,-.72,1.36),hL=(.28,.40,1.10),fL=(.1,-.50,.10,-10,0),fR=(-.1,.62,.30,60,0)) if 681<=f<=687 else {}))
        q=keyed({697:P(hip=(0,0,-.34),chest=(14,0,0),fL=(.30,-.10,0,0,24),fR=(-.30,.02,0,0,-24),hL=(.40,-.20,.98),hR=(-.40,-.20,.98),yaw=0),700:P(hip=(0,0,-.36)),704:P(hip=(0,0,-.22),chest=(4,0,0),hL=(.24,-.05,1.80),hR=(-.24,-.05,1.80)),708:P(hip=(0,0,-.24)),714:P(hip=(0,0,-.05),chest=(0,0,0),hL=(.24,-.02,1.98),hR=(-.24,-.02,1.98),fL=(.26,-.02,0,0,24),fR=(-.26,.08,0,0,-24))},f)
        return P(p,q,pos=(X(f),Y(f),0),sL='open',sR='open',mouth='grit',head=(-6,0,0),eL=(1,0,.2),eR=(-1,0,.2))
    r=S.actor('rival',fn=rk); S.on(lambda f:S.track('mouth',r.pt('head',(0,0,0))))
    S.camera({639:dict(P=(-3.1,2.3,1.74),az=36,el=1,H=1.98,at=(.755,.44),fov=52,roll=0),677:dict(at=(.75,.44),H=1.95),684:dict(P=(5.0,1.6,2.0),az=0,el=2,H=5.2,at=(.40,.47)),690:dict(P=(24,2.6,2.2),H=6.2,at=(.36,.45),az=0),696:dict(P=(RX,YR,1.0),az=0,el=-2,H=5.8,at=(.42,.74),fov=48,roll=0),714:dict(H=5.0,at=(.49,.71))})
    S.meta=dict(mb=(46,0,677,694),bubble=dict(t=[(642,'WHY'),(648,"WHY WON'T"),(653,"WHY WON'T YOU"),(659,"WHY WON'T YOU|FIGHT"),(665,"WHY WON'T YOU|FIGHT BACK?!")],a=635,b=677,at=(.28,.36),size=(.27,.135),tail='mouth',italic=1))
def rowp(K,off=(0,0,0)): return lambda f:tuple(curve(K,f)[i]+off[i] for i in range(3))
def lifted(S,K,rows=True,xy=None,**k):
    """grandstand row 0 is free; K {frame: (x,y,z, tilt around Y, tilt around X, yaw)}"""
    row=S.A['stand']['rows'][0]; row.parent=None; S.on(lambda f:(lambda c:S.put(row,c[:3],(c[4],c[3],c[5])))(curve(K,f)))
    if rows: [fans(S,rw,'g'*7,phase=i*9) for i,rw in enumerate(S.A['stand']['rows'][1:])]
    return row,fans(S,row,**k)
def s33(S):
    street(S,walls=(1,1,0),shops=False,stop=False); [debris(S,i,600) for i in(0,1)]; [setattr(o,'hide_render',True) for o in S.A['col'].objects if o.name[:2] in('fb','ff')]
    row,F=lifted(S,{715:(36.4,2.4,3.05,-2,0,0),720:(36.4,2.3,3.10,4,-2,0),725:(36.3,2.2,3.0,15,-3,0)},poses=lambda f,k:P(chest=(0,curve({715:0,725:-8},f),0),head=(-4,0,(-1)**k*14)))
    S.actor('rival',{715:P(STAND,pos=(36.4,1.9,0),yaw=-10,hL=(.24,-.02,1.96),hR=(-.24,-.02,1.96),sL='open',sR='open',fL=(.26,-.08,0,0,20),fR=(-.24,.14,0,0,-20),eye='angry',mouth='grit'),725:P(hL=(.30,-.02,1.80),hR=(-.20,.02,1.98),pos=(36.6,1.9,0),hip=(0,0,-.12))})
    S.camera({715:dict(P=(36.4,2.0,2.6),az=-33,el=33,H=6.6,at=(.45,.62),fov=46,roll=-8),725:dict(H=6.4,at=(.47,.60),roll=-13)})
def s34(S):
    street(S,walls=(0,0,0),shops=False,stop=False); K={726:(36.0,1.6,3.4,-5,0,0),738:(26.5,.8,4.6,-9,0,0)}; row,F=lifted(S,K,rows=False,poses=lambda f,k:P(eye=('blink' if (f+k*5)%23<3 else 'wide'),head=(0,0,(24 if k in(2,3) else -20)*math.sin(f*.12+k)),chest=(0,3*math.sin(f*.2+k),0)))
    S.camera({726:dict(P=rowp(K,(.85,-.1,1.15)),az=25,el=4,H=2.35,at=(.665,.44),fov=28,roll=-1),738:dict(H=2.2,at=(.675,.44),roll=0)}); S.meta=dict(mb=(12,0,726,738))
def s35(S):
    street(S,walls=(0,0,0),shops=False,stop=False); K={739:(27.0,1.0,5.2,-3,0,0),749:(17.0,1.6,5.9,0,0,0)}; row,F=lifted(S,K,rows=False,poses=lambda f,k:P(chest=(0,-6,0)))
    S.camera({739:dict(P=rowp(K),az=-7,el=-13,H=7.3,at=(.50,.57),fov=50,roll=-4),749:dict(H=7.4,at=(.50,.42),el=-3)}); S.meta=dict(mb=(26,0,739,749))
HX=12.7; HY=2.1
def s36(S):
    street(S,walls=(0,0,0),shops=False,stop=False)
    K={750:(HX+1.3,HY,3.25,-3,0,0),753:(HX+.55,HY,2.66,-2,0,0),755:(HX+.35,HY,2.38,-2,0,0),760:(HX+.3,HY,2.08,-4,0,0),766:(HX+.3,HY,2.24,-1,0,0),779:(HX+.3,HY,2.28,0,0,0)}
    row,F=lifted(S,K,rows=False,poses=lambda f,k:P(eye='closed' if 754<f<768 and k%2 else 'wide'))
    def hk(f):
        z=curve(K,f)[2]-.27; q=keyed({750:P(HS,hip=(0,0,-.10),hL=(.24,-.04,1.62),hR=(-.24,-.04,1.62),fL=(.18,-.05,0,0,20),fR=(-.18,.05,0,0,-20)),754:P(hip=(0,0,-.08)),760:P(hip=(0,.02,-.33),fL=(.26,-.05,0,0,28),fR=(-.26,.05,0,0,-28)),766:P(hip=(0,0,-.10)),779:P(hip=(0,0,-.03))},f); hz=min(z,1.99); return P(q,pos=(HX,HY,0),yaw=-6,hL=(.23,-.03,hz),hR=(-.23,-.03,hz),sL='open',sR='open',oL=((.5,0,.6),(0,0,1)),oR=((-.5,0,.6),(0,0,1)),eL=(1,-.1,.1),eR=(-1,-.1,.1))
    S.actor('hero',fn=hk); S.camera({750:dict(P=(HX,HY,.9),az=2,el=1,H=6.5,at=(.46,.74),fov=48,roll=0),756:dict(at=(.46,.70),H=6.4),779:dict(H=6.3,at=(.455,.69))}); S.meta=dict(shake=[(754,.01,3)])
def s37(S):
    street(S,walls=(0,0,0),stand=False,lot=False,shops=False,stop=False); toon.set_light((-.45,.70,.55)); c=S.A['col']; S.A['stand']=night.grandstand(c); S.A['stand']['e'].location=(120,5.6,0)
    for k,(x,y) in enumerate(((34,-26),(50,-6),(16,-44),(-4,-52))): city.tower(c,x,y,19,14,46,k%3)
    m=props.Mesh(); AZ=138; HXX=HX-.75-3.2-.42; em=lambda n,h:emit('bw_'+n,h); LA,LB,OR,YE,DK=em('a','#736C9C'),em('b','#6A6392'),em('o','#D9853A'),em('y','#F2B94A'),em('d','#4E4778')
    for i in range(12):
        z=.42*i+.21; m.box((.62,1.5,z),(1.36,.9,.42),OR if i in(5,6,7) else (LA if i%2 else LB)); m.box((.62,1.045,.42*i),(1.36,.012,.012),DK)
        m.box((3.6,2.6,z),(5.0,.9,.42),YE if i==6 else (LB if i%2 else em('c','#5F5888'))); m.box((3.6,2.14,.42*i),(5.0,.012,.012),DK)
    w_=m.obj('bigwall',c); w_.location=(HXX,HY+1.0,0); w_.rotation_euler[2]=R(-AZ); K={780:(HX-.75,HY,1.72,3,0,0),790:(HX-.75,HY,1.10,2,0,0),797:(HX-.75,HY,.50,1,0,0),803:(HX-.75,HY,.30,0,0,0),805:(HX-.75,HY,.29,0,0,0)}
    row,F=lifted(S,K,rows=False); e=props.Mesh(); e.box((0,1.03,-.09),(6.46,.10,.26),T('dk_o','#C8762E','#A8809C')); e.box((0,1.04,.035),(6.48,.12,.035),emit('dk_y','#FFC94A')); [e.box((-3.2+6.4*(k+.5)/12,1.085,-.10),(.05,.02,.05),emit('dk_b','#FFE2A8')) for k in range(12)]; e.obj('row_back',c,row,.010)
    def hk(f):
        z=curve(K,f)[2]-.12; q=keyed({780:P(HS,hip=(0,.04,-.06),fL=(.10,-.06,0,0,6),fR=(-.10,.10,0,0,-6)),790:P(hip=(0,.10,-.20),chest=(22,0,0),pelvis=(6,0,0),fR=(-.10,.20,0,10,-6)),797:P(hip=(0,.14,-.40),chest=(38,0,0)),805:P(hip=(0,.16,-.50),chest=(46,0,0),fR=(-.10,.22,.03,34,-6))},f); return P(q,pos=(HXX,HY+1.25,0),yaw=100,hL=('w',HXX+.50,HY+1.22,z),hR=('w',HXX+.48,HY+.92,z),sL='open',sR='open',head=(-curve({780:12,805:22},f),0,0))
    S.actor('hero',fn=hk).facecam=0; S.camera({780:dict(P=(HXX,HY+1.25,.85),az=AZ,el=-2,H=2.75,at=(.575,.64),fov=44,roll=-1),790:dict(at=(.56,.63)),805:dict(H=2.6,at=(.54,.61),el=1,roll=0)})
def s38(S):
    street(S,walls=(0,0,0),shops=False,stop=False)
    def ps(f,k):
        up=min(1,max(0,(f-808-k)/4)); hop=.05*abs(math.sin((f-808)*.55+k))*up
        q={1:P(hR=(-.24,-.10,.70+.3*up)),2:P(hR=(-.18,-.32,.84),hL=(.24,-.18,1.10+.22*up),sL='open',sR='grip'),3:P(hR=(-.24,-.16,.70),hL=(.32,-.16,1.02)),4:P(hR=(-.30,-.14,1.0),hL=(.32,-.12,.72)),5:P(hR=(-.30,-.14,1.12),hL=(.28,-.20,1.16)),6:P(hR=(-.27,-.20,1.12),hL=(.24,-.10,.70))}.get(k,P())
        return P(q,hip=(0,.10,-.33+hop),eye='happy' if f>809+k%3 and k not in(3,5,6) else 'wide',mouth='smile' if f>807+k%2 and k!=5 else 'line',head=(0,0,(18 if k==3 else -14 if k==4 else 0)*(1-up)))
    row,F=lifted(S,{806:(HX,HY,.29,0,0,0)},rows=False,poses=ps,bob=.0); S.camera({806:dict(P=(HX+.55,HY,1.25),az=1,el=3,H=1.98,at=(.56,.43),fov=40,roll=0),817:dict(H=2.0)})
def bowl(c,x=66,y=2,a0=-78,a1=78):
    g=props.empty('bowl2',c); g.location=(x,y,0); Rb=22; cm=bpy.data.materials.get('crowd') or arena.crowd_mat(); bm=emit('boards',tex=arena.TEX+'boards.png'); fm=emit('fascia',tex=arena.TEX+'fascia.png'); u=(a1-a0)/360
    L=[arena.grid('b2',[(Rb,0),(Rb,1.25)],bm,c,u=-5*u,a0=a0,a1=a1)]
    for i in range(4): r0=Rb+.5+i*5.4; z0=1.35+i*5.1; L+=[arena.grid(f't2{i}',[(r0,z0),(r0+5.2,z0+3.7)],cm,c,u=(-7-i*1.6)*u,v=[.2*i,.2*i+.62],a0=a0,a1=a1),arena.grid(f'f2{i}',[(r0+5.0,z0+3.6),(r0+5.0,z0+5.1)],fm,c,u=(-10-i*2)*u,a0=a0,a1=a1)]
    for o in L: o.parent=g
def s39(S):
    street(S,walls=(1,1,0),shops=False,stop=False); bowl(S.A['col']); [debris(S,i,700-20*i,v=(-4.5,-.4,2.0)) for i in(0,1)]; S.A['stand']['rows'][0].location=(0,-.2,60)
    for w in S.A['walls'][:2]:
        for k,o in enumerate(w['blocks']):
            hit=o.matrix_basis.translation; o.hide_render=k%5!=0; o.scale=(.62,)*3
    X=lambda f:20.8+.56*(f-818); Y=lambda f:curve({818:-.5,840:-.2},f); S.actor('hero',fn=lambda f:P(run((f-818)/14+.45,stride=.72,lift=.34,lean=12),pos=(X(f),Y(f),0),yaw=curve({818:96,828:104,840:98},f),eye='calm',mouth='line'))
    S.camera({818:dict(P=lambda f:(X(f),Y(f),.95),az=32,el=2,H=2.45,at=(.44,.55),fov=54,roll=-6),827:dict(az=52,at=(.44,.52),H=2.5,roll=0),836:dict(az=70,at=(.45,.53),roll=4),840:dict(az=80,at=(.45,.54),H=2.6,roll=4)}); S.meta=dict(mb=(8,0,818,840))
