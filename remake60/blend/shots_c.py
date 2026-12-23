"""Shots 40-51: arena finale, broken roof, match cut through the eye, market."""
import bpy, math, random
from mathutils import Vector as V, Matrix, Euler
import toon, props, arena, city, actor
from toon import toon as T, emit, _n
from anim import *
from shots_a import base, rot, smear, glow, HS, RG, CR, prof
RIM='#C98E5E'
def board(S,loc,yaw=0,**k): S.sb=props.scoreboard(S.col,loc,yaw,**k); return S.sb
def board_view(S,f,x,y,H,yaw,**k):
    """scoreboard placed by its position in the frame f"""
    S._c=S.cam_at(f); S._v=S.view(S._c); return board(S,tuple(S.world(x,y,H)),yaw,**k)
EYE=lambda a,sg=-1:tuple(a.W@(a.HM@a.hp(sg*.070,-.066)))
def s40(S):
    base(S,False,0); board(S,(5.6,11.0,9.5),-14); r=S.actor('rival',{841:P(RG,pos=(0,0,0),yaw=-20,hR=(-.34,-.12,.80),hL=(.34,-.05,.84),eL=(1,.4,.1),eR=(-1,.4,.1),head=(2,0,-10),chest=(6,0,0),hip=(0,0,-.06)),848:P(hip=(0,0,-.14),chest=(12,0,0),hR=(-.36,-.14,.78),hL=(.36,-.06,.86)),853:P(hR=(-.42,-.26,.84),hL=(.38,-.06,.88),chest=(10,-6,8),hip=(0,0,-.08)),857:P(hR=(-.46,-.32,.90),hL=(.42,-.08,.90),chest=(8,-8,10),hip=(0,0,-.05)),862:P(hR=(-.48,-.32,.92),hL=(.44,-.06,.92))})
    glow(S,r,{841:0,846:.12,852:.55,857:.9,862:1.0},col='#A8B4FF',r=.40)
    S.camera({841:dict(P=lambda f:r.p['pos'][:2]+(1.72,),az=0,el=-6,H=1.50,at=(.50,.46),fov=27,roll=1),849:dict(H=1.62,at=(.50,.47)),857:dict(H=1.98,at=(.505,.42),el=-8,roll=-2),862:dict(H=2.02,at=(.49,.42))}); S.meta=dict(shine=['glow'])
def dash(ph):
    """rival sprint with the lead arm thrown forward every second step"""
    return P(run(ph,stride=1.0,lift=.38,lean=34,bob=.07),eye='angry',mouth='grit',head=(-26,0,0))
def s41(S):
    base(S,False,0); X=lambda f:curve({863:3.0,866:2.9,888:-4.6},f)
    def fn(f):
        q=dash((f-866)/14.0+.1); a=curve({863:0,866:0,871:1,875:1,878:0,880:.2,884:1,888:1},f); q=P(q,pos=(X(f),0,0),yaw=-66)
        q['hR']=tuple(u*(1-a)+v*a for u,v in zip((-.16,-.30,1.06),(-.16,-.82,1.36))); q['hL']=tuple(u*(1-a)+v*a for u,v in zip((.10,-.42,1.02),(.26,.22,1.06)))
        if f<866: q=P(q,fL=(.10,-.24,0,0,0),fR=(-.10,.62,.10,62,-6),hip=(0,.02,-.38),chest=(30,0,0))
        return q
    r=S.actor('rival',fn=fn); glow(S,r,{863:.6,868:.8,874:.35,882:.6,888:1.0},col='#A8B4FF',r=.40)
    S.camera({863:dict(P=lambda f:(X(f),0,1.1),az=2,el=-9,H=3.35,at=(.555,.535),fov=33,roll=-7),872:dict(at=(.535,.53),H=3.3,roll=-9),880:dict(at=(.52,.56),roll=-6),888:dict(at=(.52,.57),H=3.4,roll=-6)}); S.meta=dict(mb=(14,0,867,888),speed=(867,888),haze=(867,),shine=['glow'],shake=[(867,.01,3)])
def s42(S):
    base(S,True,0); S.cr.location=(-1.2,-2.9,-.10); board(S,(-2.5,5.6,5.6),0); Y=lambda f:3.9-.10*(f-889)
    r=S.actor('rival',fn=lambda f:P(dash((f-889)/13+.35),pos=(0,Y(f),0),yaw=-8,chest=(20,0,0),head=(-20,0,0),hR=(-.30,-.30,1.12),hL=(.30,-.22,1.06))); glow(S,r,{889:.9,896:1},col='#A8B4FF',r=.40)
    S.camera({889:dict(P=(0,3.5,1.15),az=0,el=-3,H=5.3,at=(.505,.575),fov=36,roll=0),896:dict(at=(.51,.60))}); S.meta=dict(shine=['glow'],speed=(890,896))
ORG='#FF4A16'
def s43(S):
    base(S,False,0); h=S.actor('hero',{897:P(HS,pos=(0,0,0),yaw=18,hR=(-.22,-.12,.82),eR=(-1,.6,0),hL=(.34,-.26,1.22),eL=(.8,.2,-1),head=(2,0,6),chest=(0,2,8)),903:P(hR=(-.30,-.06,.86),hL=(.38,-.24,1.30),chest=(-2,3,10)),912:P(hR=(-.44,-.06,.90),hL=(.42,-.20,1.36),chest=(-4,3,8),yaw=14)})
    glow(S,h,{897:0,900:.25,903:.6,906:.45,912:1.0},pt=lambda a:a.W@a.CM@V((-.01,-.15,1.10)),col=ORG,r=.46,name='spark')
    S.camera({897:dict(P=(0,0,1.10),az=0,el=9,H=1.62,at=(.49,.72),fov=33,roll=-4),903:dict(H=1.32,at=(.485,.60),roll=-1),912:dict(H=1.08,at=(.485,.58),el=7,roll=4)}); S.meta=dict(spark='chest')
def energy(S,h,f):
    c=h.W@h.CM@V((-.01,-.15,1.10)); sh=h.pt('uaR',(0,.02,0))+V((.0,-.07,0)); el=h.pt('faR',(0,-.02,0))+V((0,-.06,0)); ha=h.palm('R',(0,.04,0)).translation+V((0,-.04,0)); return V(curve({913:tuple(c),915:tuple(c.lerp(sh,.75)),918:tuple(el),920:tuple(el.lerp(ha,.35)),923:tuple(el.lerp(ha,.85)),925:tuple(ha)},f))
def s44(S):
    base(S,False,0); h=S.actor('hero',{913:P(HS,pos=(0,0,0),yaw=30,hR=(-.42,-.12,.86),eR=(-1,.4,-.2),hL=(.42,-.14,1.44),eL=(.7,.3,-1),chest=(0,-14,6),pelvis=(0,-10,0),head=(0,6,-4)),918:P(hR=(-.62,-.16,1.13),eR=(-.2,.1,-1),chest=(0,-16,6)),925:P(hR=(-.60,-.10,1.20),eR=(-.2,.1,-1),chest=(0,-18,4),pelvis=(0,-14,0),hL=(.48,-.12,1.46))})
    def pt(a):   # the spark goes where the picture has it, a hand's breadth in front of the sleeve
        x,y=curve({913:(.505,.395),915:(.455,.365),916:(.425,.35),918:(.45,.52),920:(.44,.55),922:(.415,.525),925:(.405,.455)},S.f); z=S.proj(a.pt('uaR'))[2]-.10; return S.world(x,y,2*z*math.tan(R(S._c['fov'])/2))
    glow(S,h,{913:1.1,925:.9},pt=pt,col=ORG,r=.40,name='spark'); S.on(lambda f:[S.track(n,p) for n,p in(('en_c',h.W@h.CM@V((-.01,-.15,1.10))),('en_s',h.pt('uaR')),('en_e',h.pt('faR')),('en_h',h.palm('R').translation))])
    S.camera({913:dict(P=(0,0,1.10),az=-2,el=6,H=.84,at=(.50,.20),fov=27,roll=5),918:dict(H=.86,at=(.62,.29),roll=1),925:dict(H=.86,at=(.70,.31),roll=-3)}); S.meta=dict(spark='arm')
def legs_only(h):
    """close-up of the feet: nothing above the hips may hang into the picture"""
    for o in h.col.objects:
        if o.name.endswith(('_body','_detail')):
            for g in('pelvis','chest','head','uaL','uaR','faL','faR','haL','haR')+actor.FACE:
                if g in o.vertex_groups: m=o.modifiers.new('no_'+g,'MASK'); m.vertex_group=g; m.invert_vertex_group=True; o.modifiers.move(len(o.modifiers)-1,0)
        elif '_eye' in o.name or '_mouth' in o.name or '_hand' in o.name: o.data=o.data.copy(); o.data.clear_geometry()
def s45(S):
    base(S,False,0); h=S.actor('hero',{926:P(HS,pos=(0,0,0),yaw=78,fL=(.09,.10,0,0,8),fR=(-.09,-.12,.30,10,-6),hip=(0,-.06,-.02)),928:P(fR=(-.09,-.26,.22,-10,-6),hip=(0,-.12,-.05)),929:P(yaw=55),930:P(yaw=50,fR=(-.09,-.46,0,0,-6),fL=(.09,.10,0,0,8),hip=(0,-.20,-.10)),932:P(hip=(0,-.24,-.12),fL=(.09,.10,0,4,8))},shadow=True)
    from arena import blob
    legs_only(h); S.on(lambda f:S.track('step',tuple(h.W@V(h.p['fR'][:3])+V((.05,-.04,.03))))); bs=[blob(f'fsh{g}',S.col,.30) for g in 'LR']
    S.on(lambda f:[S.put(b,(lambda q:(q.x+.06,q.y,.008))(h.W@V(h.p['f'+g][:3])),scale=(.17,.07,1)) for b,g in zip(bs,'LR')])
    S.camera({926:dict(P=(0,0,.25),az=0,el=5,H=.80,at=(.44,.40),fov=27,roll=-2),930:dict(at=(.42,.36)),932:dict(at=(.42,.36))}); S.meta=dict(puffs=[(930,'step',.16)])
def s46(S):
    base(S,True,0,light=(-.45,-.66,.60)); S.cr.location=(.95,1.2,-.05); S.cr.scale=(1.15,1.15,1.7); q_=props.Mesh(); q_.add([(1.36*math.cos(2*math.pi*k/40),1.36*math.sin(2*math.pi*k/40),.045) for k in range(40)],[list(range(40))],emit('cr_fill','#332F48')); q_.obj('cr_fill',S.col,S.cr,0); BL=(-.02,-.10,1.36)
    r=S.actor('rival',{933:P(RG,pos=(.22,-.7,0),yaw=-56,hR=(-.14,-.40,1.44),hL=(.06,-.40,1.56),eL=(1,.2,-.5),eR=(-1,.2,-.6),head=(4,0,-10),chest=(0,0,0),hip=(0,0,-.02),fL=(.14,.22,0,0,20),fR=(-.12,-.22,0,0,0)),940:P(chest=(0,0,4)),942:P(eye='wide',mouth='line',pos=(.42,-.6,.02),hR=(-.20,-.30,1.40),hL=(.44,.0,1.38),sL='open',chest=(4,0,0),hip=(0,.10,0),head=(-8,0,0)),943:P(pos=(.72,-.5,.06),hip=(0,.22,.0),chest=(26,0,0),pelvis=(14,0,0),hL=(.52,-.10,1.30),hR=(-.06,-.62,1.20),fL=(.14,-.05,0,0,20),fR=(-.12,-.36,0,-10,0)),944:P(pos=(2.6,.4,1.2),vis=False)})
    r.keys[945]=P(pos=(7,1,3),vis=False); 
    def rk(f): p=keyed(r.keys,f); p['vis']=f<=943; return p
    r.fn=rk
    h=S.actor('hero',{933:P(HS,pos=(-1.12,-.35,0),yaw=30,hip=(0,.0,-.22),pelvis=(0,-14,0),chest=(0,-20,8),head=(0,20,-6),hR=(-.66,.10,.84),eR=(-.3,.3,-1),hL=(.50,-.22,1.42),eL=(.6,.3,-1),fL=(.30,-.20,0,0,20),fR=(-.02,.24,0,20,-10)),936:P(hR=(-.65,.12,.84)),938:P(hip=(0,0,-.12),pelvis=(0,0,0),chest=(4,0,0),head=(0,0,0),hR=(-.36,-.10,1.16),hL=(.40,-.10,1.30),pos=(-1.0,-.35,0)),940:P(pos=(-1.0,-.35,0),yaw=62,hip=(0,-.16,-.16),chest=(16,0,26),pelvis=(6,0,10),head=(-10,0,-24),hR=(-.02,-.84,1.24),hL=(.24,.16,1.0),fL=(.10,-.42,0,0,6),fR=(-.10,.44,0,24,-14)),943:P(hR=(-.02,-.86,1.26)),946:P(hR=(-.02,-.86,1.26),pos=(-.98,-.35,0))})
    glow(S,h,{933:.9,936:.8,938:1.1,940:.6,943:.3,946:0},pt=lambda a:a.palm('R',(0,.04,0)).translation+V((0,-.05,0)),col=ORG,r=.40,name='spark'); S.on(lambda f:S.track('hit',tuple(h.palm('R',(0,.10,0)).translation)))
    S.camera({933:dict(P=(-.40,0,1.15),az=0,el=-5,H=2.55,at=(.45,.46),fov=25,roll=2),938:dict(at=(.45,.46),roll=1),940:dict(H=2.5,at=(.46,.44),roll=0),946:dict(H=2.55,at=(.46,.45),roll=0)})
    S.meta=dict(shake=[(940,.03,3)],haze=(940,),negative=941,ringwave=(942,'hit'),burst=(940,'hit'),paledust=(940,946),mb=(18,0,944,946),spark='fist',flyoff=(944,'hit'))
def s47(S):
    base(S,True,0,ring=(26,28.4)); E=V((0,-20,1.7)); S.cr.location=(5.1,9.6,0); a0=R(10.6); 
    S.camera({947:dict(P=tuple(E+V((math.sin(R(36.6))*math.cos(a0),math.cos(R(36.6))*math.cos(a0),math.sin(a0)))*20),az=36.6,el=-10.6,H=15.36,at=(.5,.5),fov=42,roll=0),962:dict(at=(.5,.505))}); board_view(S,950,.965,.30,9.2,-95)
    S.actor('hero',{947:P(HS,pos=(4.4,9.6,0),yaw=70,hR=(-.02,-.86,1.26),fL=(.10,-.42,0,0,6),fR=(-.10,.44,0,24,-14))})
    def fly(f):
        x,y,H=curve({947:(.44,.505,44),950:(.51,.47,38),956:(.62,.42,28),962:(.735,.365,19)},f); p=S.world(x,y,H) if hasattr(S,'_c') else V((0,0,3)); return P(FLY,pos=tuple(p),yaw=80,rot=(-70,0,0))
    S.actor('rival',fn=fly,shadow=False); S.on(lambda f:S.track('crater',(5.1,9.6,.2))); S.meta=dict(floorwave=(947,'crater'))
FLY=P(STAND,hL=(.34,-.40,1.10),hR=(-.34,-.40,1.10),fL=(.12,-.34,.30,0,10),fR=(-.12,-.26,.26,0,-10),hip=(0,.10,0),chest=(26,0,0),eye='wide',mouth='open')
def holed(S,name='sb_hole',c=(0,0)):
    """scoreboard face with a jagged hole; the value node RAD (metres) opens it"""
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); L=nt.links.new; o=_n(nt,'ShaderNodeOutputMaterial'); mxs=_n(nt,'ShaderNodeMixShader'); tr=_n(nt,'ShaderNodeBsdfTransparent'); e=_n(nt,'ShaderNodeEmission'); L(mxs.outputs[0],o.inputs[0]); L(e.outputs[0],mxs.inputs[1]); L(tr.outputs[0],mxs.inputs[2])
    im=_n(nt,'ShaderNodeTexImage'); im.image=bpy.data.images.load(props.TEX+'score.png',check_existing=True); tc=_n(nt,'ShaderNodeTexCoord'); s=_n(nt,'ShaderNodeSeparateXYZ'); L(tc.outputs['Object'],s.inputs[0])
    M=lambda op,a,b=0:(lambda n:([L(x,n.inputs[i]) if hasattr(x,'links') else setattr(n.inputs[i],'default_value',x) for i,x in enumerate((a,b))],n.outputs[0])[1])(_n(nt,'ShaderNodeMath',operation=op))
    x=M('SUBTRACT',s.outputs[0],c[0]); z=M('SUBTRACT',s.outputs[2],c[1]); d=M('SQRT',M('ADD',M('MULTIPLY',x,x),M('MULTIPLY',z,z))); a=M('ARCTAN2',z,x); R_=_n(nt,'ShaderNodeValue'); R_.name='RAD'; nt.nodes['RAD'].outputs[0].default_value=-1
    tri=lambda k,ph:M('ABSOLUTE',M('SUBTRACT',M('FRACT',M('ADD',M('MULTIPLY',a,k/6.28318),ph)),.5)); jag=M('ADD',M('MULTIPLY',tri(11,.2),.36),M('MULTIPLY',tri(5,.6),.30)); rr=M('MULTIPLY',R_.outputs[0],M('ADD',.78,jag)); g=M('SUBTRACT',d,rr)
    L(M('LESS_THAN',g,0),mxs.inputs[0]); rim=_n(nt,'ShaderNodeMix',data_type='RGBA'); L(M('MULTIPLY',M('LESS_THAN',g,.085),M('GREATER_THAN',R_.outputs[0],.02)),rim.inputs[0]); L(im.outputs[0],rim.inputs[6]); rim.inputs[7].default_value=toon.lin('#FFC27A'); L(rim.outputs[2],e.inputs[0]); return m
def s48(S):
    base(S,False,0); c=(0,20.0,8.08); q_=1.45; bk=board(S,c,0,broken=True); bk.scale=(q_,)*3; fr=props.Mesh(); w,h=8.6,4.6; mt=holed(S,c=(.22,-.12)); fr.quad((-w/2+.28,.02,-h/2+.28),(w/2-.28,.02,-h/2+.28),(w/2-.28,.02,h/2-.28),(-w/2+.28,.02,h/2-.28),mt); fp=fr.obj('face',S.col,bk,recalc=False); val=mt.node_tree.nodes['RAD'].outputs[0]; ctr=V(c)+V((.22,0,-.12))*q_
    def hole(f):
        val.default_value=curve({971:0,972:.52,975:1.05,976:1.10,979:3.0,981:5.2,983:7},f) if f>971 else -1
        if S.key: val.keyframe_insert('default_value',frame=f)
        S.put(fp,vis=f<=981)
    S.on(hole); rd=random.Random(5); cr=props.Mesh(); cm=emit('crack','#7E88C8')
    for i in range(13):
        a=i*2*math.pi/13+rd.uniform(-.2,.2); p=V((.22,-.03,-.12)); d=0
        for k in range(rd.randint(3,6)):
            q=p+V((math.cos(a),0,math.sin(a)))*rd.uniform(.28,.52); t=.016*(1-k/8); n=V((-math.sin(a),0,math.cos(a)))*t
            if abs(q.x)<w/2-.35 and abs(q.z)<h/2-.35: cr.quad(p-n,q-n*.7,q+n*.7,p+n,cm)
            else: break
            p=q; a+=rd.uniform(-.5,.5)
    ck=cr.obj('cracks',S.col,bk,recalc=False); S.on(lambda f:S.put(ck,vis=971<=f<=979))
    r=S.actor('rival',fn=lambda f:P(FLY,pos=tuple(V(c)+q_*V(curve({963:(-1.45,-2.4,-.45),971:(-.10,-.5,-.15),976:(.20,1.4,-.1),986:(.5,8,0)},f))-V((0,0,.5))),yaw=172,rot=(-60+4*(f-963),0,-50),vis=f<982),shadow=False); r.k=.80; r.arm.scale=(.80,)*3
    ob=[]; ms=[emit('db_a','#FFE7B4'),emit('db_b','#F2B878'),emit('db_c','#2A2E66'),emit('db_d','#5F88CC'),emit('db_e','#1C1E48'),emit('db_f','#FFF6DC')]
    for i in range(190):
        s=rd.uniform(.08,.27)*q_; m=props.Mesh(); n=rd.choice((4,4,3)); q=rd.random()*6.28; pts=[(s*math.cos(q+6.28*k/n)*rd.uniform(.8,1.2),0,s*math.sin(q+6.28*k/n)*rd.uniform(.8,1.2)) for k in range(n)]; m.poly(pts,(0,.04,0),ms[rd.choice((0,0,1,2,2,3,3,4,5))]); early=i<14
        p0=ctr+V((rd.uniform(-.5,.5),0,rd.uniform(-.5,.5)))*q_ if early else V(c)+V((rd.uniform(-w/2,w/2)*.92,0,rd.uniform(-h/2,h/2)*.92))*q_; d=p0-ctr; t0=rd.choice((972,973,974)) if early else 976+d.length*.55; v=V((d.x*rd.uniform(.5,1.6),rd.uniform(-9,2),d.z*rd.uniform(.3,1.5)+rd.uniform(.2,4.4))); ob.append((m.obj(f'pc{i}',S.col),p0,v,t0,[rd.uniform(-700,700) for _ in range(3)]))
    def dm(f):
        for o,p,v,t0,w_ in ob: t=(f-t0)/30; S.put(o,tuple(p+v*max(t,0)+V((0,0,-3.6*max(t,0)**2))),tuple(x*max(t,0) for x in w_),vis=t>=0)
    S.on(dm); S.on(lambda f:S.track('hit',tuple(ctr)))
    S.camera({963:dict(P=c,az=0,el=3,H=6.0,at=(.535,.52),fov=30,roll=5),975:dict(H=5.9,at=(.545,.49),roll=3),980:dict(at=(.54,.49),roll=1,H=6.1),994:dict(H=6.3,at=(.545,.50),roll=-4)}); S.meta=dict(haze=(976,),burst=(976,'hit'),shake=[(976,.02,4)],streaks=(963,971),sparklines=(977,994,'hit'))
def sky(S):
    c=S.col; m=emit('neb',tex=props.TEX+'sky_neb.png',fogged=False); arena.grid('neb',[(170,-10),(165,40),(140,90),(90,130),(20,150),(.1,152)],m,c,n=48,u=2,v=[0,.25,.5,.75,.95,1]); rd=random.Random(8); st=props.Mesh(); sm=emit('stw','#E6ECFF',fogged=False)
    for i in range(420):
        a=rd.random()*6.28; e=R(rd.uniform(8,88)); d=V((math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e))); x=V((-math.sin(a),math.cos(a),0)); y=d.cross(x); q=rd.choice((.12,.12,.2,.32)); p=d*135; st.add([p+x*q,p+y*q,p-x*q,p-y*q],[[0,1,2,3]],sm)
    st.obj('stars',c,recalc=False)
def s49(S,phones=True):
    base(S,False,0,roof=False); sky(S); E=V((0,-35,14)); d=V((0,math.cos(R(14)),math.sin(R(14)))); S.camera({995:dict(P=tuple(E+d*33.3),az=0,el=-14,H=38.4,at=(.5,.5),fov=60,roll=0),1020:dict(H=37.4,at=(.5,.502))}); board(S,(9.5,13,5.0),-20,broken=True,w=7.6,h=5.0)
    rd=random.Random(11); mts=[(T('slab_a','#7A7EB4','#8A90C8',thr=.2),),(T('slab_b','#53588E','#8A90C8',thr=.2),),(T('slab_c','#363B6E','#8A90C8',thr=.2),)]; sl=[]
    # x, y on screen, frame height there, size, angles
    for i,(x,y,H,sx,sz,ax,ay,az) in enumerate(((.10,.10,36,8,3.4,40,30,20),(.05,.25,34,6,2.4,-20,20,10),(.03,.33,38,9,3,20,8,-20),(.17,.30,40,7,3.2,30,-20,15),(.14,.20,44,2.0,1.6,0,60,0),(.24,.28,46,7,1.0,20,-24,20),(.30,.40,48,5.4,3.4,25,-30,40),(.36,.34,46,5,1.6,10,-16,0),(.41,.42,50,5,2.4,40,20,30),(.50,.45,52,6,3,30,-60,20),(.55,.42,50,5.4,2.2,20,-36,10),(.60,.33,46,8,1.8,20,30,-10),(.70,.35,40,10,3.0,26,26,0),(.72,.30,42,8,1.4,20,22,0),(.80,.20,34,9,4.4,60,-70,10),(.85,.10,34,7,4.4,30,-20,30),(.64,.40,50,4,1.6,10,40,0),(.92,.03,32,8,4,20,40,20))):
        m=props.Mesh(); a,b,c_=mts[0][0],mts[1][0],mts[2][0]; sx*=1.45; sz*=1.45; m.box((0,0,0),(sx,.55,sz),(a,b,c_)[i%3]); m.box((0,-.30,sz*.40),(sx*.96,.10,sz*.10),(b,c_,a)[i%3]); m.box((0,-.30,-sz*.40),(sx*.96,.10,sz*.10),(b,c_,a)[i%3]); o=m.obj(f'slab{i}',S.col,None,.10); sl.append((o,x,y,H,sx,sz,(ax,ay,az),[rd.uniform(-10,10) for _ in range(3)]))
    S.look(995); W0=[S.world(x,y,H) for _,x,y,H,*_r in sl]
    def dr(f):
        t=(f-995)/25
        for i,((o,x,y,H,sx,sz,an,w),p) in enumerate(zip(sl,W0)):
            S.put(o,tuple(p+V((math.sin(i*2.1)*1.0*t,0,-.8*t+math.cos(i*1.7)*.8*t))),tuple(a+b*t for a,b in zip(an,w)))
            if i in(0,3,4,5,7,10,11,13,16): S.track(f'spk{i}',o.location+Euler([R(q) for q in o.rotation_euler]).to_matrix()@V((sx*.48,-.4,sz*.4)) if 0 else o.location+o.rotation_euler.to_matrix()@V((sx*.48,-.4,sz*.4)))
    S.on(dr); pcs=[]
    for i in range(40): q=rd.uniform(.10,.26); m=props.Mesh(); m.box((0,0,0),(q,.05,q),emit(('dba','dbb','dbc')[i%3],('#FFE7B4','#F2B878','#8FB0F0')[i%3])); pcs.append((m.obj(f'cf{i}',S.col),V((9.5+rd.uniform(-7,5),12+rd.uniform(-3,3),rd.uniform(3,14))),rd.uniform(1.0,2.4),rd.uniform(100,400)))
    S.on(lambda f:[S.put(o,(p.x,p.y,max(.1,p.z-v*(f-995)/30)),(v*90*(f-995)/30,w*(f-995)/30,0)) for o,p,v,w in pcs])
    if phones:
        nv=emit('php_n','#1A1838',fogged=False); ed=emit('php_e','#8C86C0',fogged=False); fn=emit('php_f','#2A2838',fogged=False); sc=emit('php_s',tex=props.TEX+'phone_view.png',fogged=False); rec=emit('php_r','#FF4A4A',fogged=False)
        for i,(x,y,w,t0) in enumerate(((.225,.86,.275,1001),(.535,.955,.20,1006),(.83,.80,.265,997))):
            e=props.empty(f'cam{i}',S.col); m=props.Mesh(); H=1.0; W=H*16/9; pw=w*W; ph=pw*.56; m.box((0,0,0),(pw,.02,ph),nv,bev=.012); m.quad((-pw*.455,-.0125,-ph*.42),(pw*.455,-.0125,-ph*.42),(pw*.455,-.0125,ph*.42),(-pw*.455,-.0125,ph*.42),sc); m.box((-pw*.42,-.013,ph*.33),(.010,.004,.010),rec); m.box((0,.03,-ph*.9),(pw*1.02,.02,ph*1.3),fn); m.obj(f'cam{i}_b',S.col,e,.004,'#C9BFA8' if 0 else '#6E6AA8'); q=props.Mesh(); q.ball((pw*.52,-.02,-ph*.12),(ph*.09,ph*.06,ph*.16),fn); q.obj(f'cam{i}_f',S.col,e,.004)
            def up(f,e=e,x=x,y=y,t0=t0): v=curve({t0:.42,t0+9:-.015,t0+13:0},f); g=S.world(x,y+v+.006*math.sin(f*.25+x*9),1.0); e_,d_,r_,u_=S._v; S.put(e,mat=Matrix.Translation(g)@Matrix((r_,d_,u_)).transposed().to_4x4(),vis=f>=t0)
            S.on(up)
    S.meta=dict(sparkle=[f'spk{i}' for i in(0,3,4,5,7,10,11,13,16)])
def eye_flight(S,h,Hs,Fv,az,el,roll,at):
    """camera keys for a flight into (or out of) the right eye: Hs picture height in metres, Fv lens angle, at = where the eye stands in the picture"""
    ept=lambda x:h.W@h.BM['eyR']@h.rest['head'].inverted()@h.hp(x,-.066); S.late=[lambda f:[S.track('eyeA',tuple(ept(-.115))),S.track('eyeB',tuple(ept(-.025)))]]
    def ey(f):
        if not hasattr(h,'W'): return (0,.1,1.5)
        a,b=R(curve(az,f)),R(curve(el,f)); d=V((math.sin(a)*math.cos(b),math.cos(a)*math.cos(b),-math.sin(b))); r=V((math.cos(a),-math.sin(a),0)); u=r.cross(d); p=h.W@h.HM@h.hp(-.07,-.066); H=math.exp(curve({x:math.log(v) for x,v in Hs.items()},f))*getattr(S,'camK',1); D=H/2/math.tan(R(curve(Fv,f))/2)
        for _ in range(4): h.billboard(p-d*D,d,r,u); p=ept(-.07)
        return tuple(p)
    return {f:dict(P=ey,H=Hs[f],at=curve(at,f),az=curve(az,f),el=curve(el,f),roll=curve(roll,f),fov=curve(Fv,f)) for f in Hs}
def s50(S):
    base(S,False,0); h=S.actor('hero',{1021:P(HS,pos=(0,0,0),yaw=34,hL=(.30,-.12,.76),eL=(1,.2,-.7),hR=(.30,-.52,1.24),head=(2,0,4),chest=(0,0,4)),1030:P(yaw=26),1036:P(hR=(.36,-.50,1.32),yaw=26,chest=(0,0,2)),1042:P(hR=(.44,-.42,1.36),yaw=24,chest=(0,0,0),head=(4,-6,2)),1056:P(head=(3,-8,0))}); h.facecam=0
    def post(p,f):
        if f>=1044: p['ho']=tuple(v*max(0,(1046-f)/3) for v in (p.get('ho') or (0,)*4))
        if f>=1046: p.update(hL=('c',.24,-.03,.71),hR=('c',-.24,-.03,.71),oL=None,oR=None)
        if f>=1043: p['roll']=curve({1043:9.5,1044:8,1045:7,1046:5,1049:.5,1052:0,1056:0},f); p['face']=curve({1043:(15,5),1046:(15,7),1049:(12.5,-5),1056:(12.5,-5)},f); p['eyL']=(4,0,0); p['eyR']=(-4,0,0); p['mth']=(-5,0,0); p['erR']=(-4,-7,0); p['erL']=(10,-7,0)
    h.post=post; k=S.kcam[1045]; a,e,r_,fv=math.degrees(k['az']),math.degrees(k['el']),math.degrees(k['ro']),2*math.degrees(math.atan(math.exp(k['lt'])))
    S.kend=1045; S.camera(eye_flight(S,h,{1021:2.1,1044:.50,1045:.345,1046:.287,1049:.187,1052:.1046,1054:.0556,1056:.0275},{1021:fv,1046:fv,1050:18,1053:9,1056:7},{1021:a,1045:a,1052:0},{1021:e,1045:e,1052:-2},{1021:r_,1045:r_,1052:0},{1021:(.5,.4),1045:(.497,.50),1046:(.50,.51),1049:(.505,.505),1054:(.505,.52),1056:(.50,.47)})); S.meta=dict(eyecut=(1049,1056))
def ray(S,f,x,y,Y):
    """point seen at (x,y) of the picture in frame f, on the upright plane at depth Y"""
    k=(S._c,S._v) if hasattr(S,'_v') else None; S.look(f); e,d,r,u=S._v; t=math.tan(R(S._c['fov'])/2); q=d+r*((x-.5)*32/9*t)-u*((y-.5)*2*t); p=e+q*((Y-e.y)/q.y)
    if k: S._c,S._v=k
    return p
def as_keys(S,f,P):
    """measured camera of frame f written as a hand key around the point P"""
    v,fov=S.measured(S.kcam,f,None); e,d,r,u=v; q=V(P)-e; z=q.dot(d); H=2*z*math.tan(R(fov)/2); k={a:S.kcam[f][a] for a in('az','el','ro')}
    return dict(P=tuple(P),az=math.degrees(k['az']),el=math.degrees(k['el']),roll=math.degrees(k['ro']),fov=fov,H=H/getattr(S,'camK',1),at=(.5+q.dot(r)/(H*16/9),.5-q.dot(u)/H))
def s51(S):
    import market
    S.rim=RIM; S.ks=1.30; S.A=market.build(); j,l=props.jar(S.col,market=True,h=.212); JX=lambda f:curve({1057:-.088,1111:-.088,1114:-.07,1118:.055,1122:.090},f); JZ=lambda f:curve({1057:.98,1111:.98,1114:1.0,1118:1.045,1122:1.075},f); sh=lambda f:math.sin(f*2.6)*curve({1057:0,1076:.2,1082:1,1100:1,1106:.2,1109:0},f)
    HL={1072:(.638,.73),1076:(.587,.72),1081:(.573,.747),1089:(.567,.757),1097:(.563,.782),1103:(.559,.787),1110:(.541,.80),1114:(.555,.79),1118:(.583,.77),1122:(.608,.757)}
    HR={1072:(.540,.53),1076:(.520,.55),1081:(.531,.617),1089:(.540,.642),1097:(.504,.658),1103:(.504,.662),1110:(.470,.70),1112:(.42,.72),1115:(.345,.80),1118:(.322,.846),1122:(.312,.845)}
    def post(p,f):
        f0=f; f=max(f,1072); xy=lambda K:(lambda q:(q[0],q[1]-.022))(curve(K,f)); a=curve({1110:0,1116:1},f); s=sh(f)
        L=ray(S,f,*xy(HL),-.225); Q=ray(S,f,*xy(HR),-.16-.09*a); p['hL']=('w',*L); p['hR']=('w',Q.x+.012*s,Q.y,Q.z); up=f<1112
        p['sL']='fist'; p['oL']=((-.30,-1,-.06),(1,-.30,.1)); p['sR']='fist' if up else 'open'; p['oR']=((.72,-.75,-.06),(-.75,-.72,.1)) if up else ((-.85,-.55,-.10),(0,-.12,1)); p['eR']=(-.9,.35,-.75); p['eL']=(.55,.1,-1)
        p['face']=curve({1070:(4,-5),1074:(5,-3),1078:(8,6),1090:(6,8),1094:(0,-2),1098:(0,-5),1104:(8,-5),1110:(30,-5),1114:(42,-5),1122:(44,-4.6)},f0)
        if f0<=1060: x,y,z=(tuple(p['pos'])+(0,))[:3]; p['pos']=(x-.08,y-.22,z+.10); p['hR']=('w',Q.x-.085,Q.y,Q.z-.045); p['hL']=('w',L.x-.075,L.y,L.z)
    def jm(f):
        S.put(j,(JX(f)+.003*sh(f),-.112,JZ(f)),(0,1.2*sh(f),-25 if f<1112 else -20),1.235); S.put(S.A['js'],(JX(f)+.02,-.13,0)); v=f>=1113; S.put(S.A['hs'],vis=v)
        if v: q=S.act[0].palm('R',(0,0,0)).translation; S.put(S.A['hs'],(q.x-.03,q.y,0))
    def fn(f): return keyed({1057:P(HS,pos=(-.10,.30,0),yaw=0,chest=(6,0,0),head=(2,-4,-6),eL=(1,.3,-.4),eR=(-1,.3,-.4),eye='calm'),1078:P(chest=(10,-10,6),head=(6,-14,-8)),1090:P(chest=(14,-12,8),head=(8,-16,-10)),1096:P(chest=(8,-2,4),head=(4,-4,-2)),1103:P(chest=(4,0,0),head=(2,0,0)),1110:P(head=(4,2,-12)),1116:P(chest=(8,-6,-4),head=(6,4,12)),1122:P(chest=(8,-8,-6),head=(8,2,10))},f)
    h=S.actor('hero',fn=fn,shadow=False); h.post=post; S.on(jm); S.on(lambda f:S.track('jar',(JX(f),-.23,1.13)))
    Hs={1061:.066,1062:.0954,1063:.138,1064:.183,1065:.239,1066:.313,1067:.445,1068:.61,1070:.855}; Fv={1061:7,1063:9,1065:15,1067:24,1070:28.3}; jp=(-.088,-.112,1.15); jp=(-.088,-.112,1.11); k58,k70=dict(P=jp,H=.455,az=16,el=10,roll=-2.5,fov=19,at=(.49,.565)),as_keys(S,1070,jp)
    at={1061:(.50,.52),1062:(.50,.52),1063:(.50,.51),1064:(.495,.505),1065:(.495,.495),1066:(.493,.46),1067:(.484,.395),1068:(.474,.312),1070:(.463,.178)}; K={1057:dict(k58,at=(k58['at'][0]-.015,k58['at'][1]-.01)),1058:k58,1060:dict(k58,at=(k58['at'][0]+.025,k58['at'][1]+.01))}
    one=lambda v:{1061:v}; K.update(eye_flight(S,h,Hs,Fv,one(k70['az']),one(k70['el']),one(k70['roll']),at))
    S.kfrom=1070; S.camera(K); S.meta=dict(eyeopen=(1057,1062),shine_glass=(1056,1064),dof=.35); S.on(lambda f:S.track('focus',(JX(f),-.23,1.13) if f<=1060 else tuple(h.pt('head'))))
