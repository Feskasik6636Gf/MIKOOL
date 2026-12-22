"""Cast of the show on one code-driven rig. Poses are solved here (2-bone IK) and baked on every frame."""
import bpy, math
from mathutils import Vector as V, Matrix, Euler
from geo import *; import toon
from toon import toon as T, emit
R=math.radians
def frame(o,y,z):
    y=V(y).normalized(); z=V(z); z=(z-y*z.dot(y)); z=z.normalized() if z.length>1e-6 else y.orthogonal().normalized(); x=y.cross(z)
    m=Matrix.Identity(4)
    for i in range(3): m[i][0],m[i][1],m[i][2],m[i][3]=x[i],y[i],z[i],o[i]
    return m
SK='#26232E'; HL='#6A6780'
SPEC=dict(
 hero=dict(k=1.0,hs=1.0,skin=SK,top='#DB1B27',sh='#B2949C',leg='#24222E',shoe='#F6F3EE',mark='#D8202A',eye='#F7E8B8',mouth='#F3E2B4',cut='hoodie',line='#8E0F1B',string='#FFF4E6',hat='beanie',hatc='#CE1722',hatd='#A30F1C',w=1.0),
 rival=dict(k=1.27,hs=.93,skin='#312A36',top='#812DDB',sh='#B5A0C6',leg='#24222E',shoe='#EEF6F2',mark='#7C4BE0',eye='#B6FBEB',mouth='#C6FCF0',cut='hoodie',line='#4E1C98',string='#F4F0FF',hat='spikes',w=1.02),
 kid=dict(k=.66,hs=1.16,skin='#2B2635',top='#F2BC45',sh='#C79C9C',leg='#3B3852',shoe='#FBF7F0',mark='#2F8F96',eye='#FFF8E6',mouth='#CFC6DA',cut='chevron',line='#9A5F2C',hat='helmet',w=.98),
 old=dict(k=.84,hs=1.10,skin='#2C2634',top='#EFE0B8',sh='#C9B4B0',leg='#3B3748',shoe='#25746C',mark='#E8D9A0',eye='#F6EFC8',mouth='#FFFFFF',cut='tunic',line='#A98E6C',hat='tufts',w=.98),
 woman=dict(k=.90,hs=1.0,skin='#2B2635',top='#9A6394',sh='#B6A0B8',leg='#3A3550',shoe='#F6EFE8',mark='#C9B8C8',eye='#FFF6E6',mouth='#CFC6DA',cut='plain',line='#5E3A66',hat='pony',w=.92),
 man=dict(k=.98,hs=.98,skin='#2B2635',top='#4E88A6',sh='#A8A4BC',leg='#3A3754',shoe='#F6EFE8',mark='#C9B8C8',eye='#FFF6E6',mouth='#CFC6DA',cut='band',line='#2C5470',hat='cap',w=.98),
)
for i,(n,t,h,hc) in enumerate((('c0','#E8622E','beret','#C8452A'),('c1','#F2B02E','none',''),('c2','#9068DE','beret','#B84458'),('c3','#1FBF9C','band','#22C7A4'),('c4','#F8748E','strip','#EDBE58'),('c5','#EE8A28','none',''),('c6','#4490E4','bandb','#4FA0F0'))):
    SPEC[n]=dict(k=.94,hs=1.12,skin='#2A2833',top=t,sh='#C2A8C0',leg='#2A2838',shoe='#FFF6E8',mark=t,eye='#FFF3D0',mouth='#FFF3D0',cut='zip' if n in('c3','c6') else 'crowd',line='#5A2A40',string='#FFE9C0',hat=h,hatc=hc,hatd=hc,w=.86,round=True)
EYES=dict(calm=(.041,.002,.021,.20),open=(.040,.016,.026,.05),wide=(.040,.034,.036,0),half=(.040,.001,.013,.10),angry=(.046,.004,.028,.48),sad=(.040,.006,.024,-.28),closed=('arc',.036,.0045,.012),happy=('arc',.034,.0050,-.018),squeeze=('chev',.038,.020,.0060),blink=('arc',.036,.0035,.004))
MOUTH=dict(line=(.017,.0028,-.10,0),smirk=(.026,.0042,.16,.006),smile=(.034,.0048,0,.020),frown=(.026,.0040,0,-.012),open=(.026,.018,.05,.004),oh=(.014,.020,0,0),grit=(.056,.0115,0,0),yell=(.058,.036,.06,.004),talk=(.024,.014,-.05,0))
class Actor:
    def __init__(s,kind,name=None,rim='#C98E5E',col=None):
        s.c=c=SPEC[kind]; s.kind=kind; s.name=name or kind; s.k=c['k']; s.col=bpy.data.collections.new(s.name); (col or bpy.context.scene.collection).children.link(s.col); s.keys=[]
        s.J=J=dict(hipz=.80,chest=V((0,0,.96)),sh=V((.170*c['w'],0,1.205)),neck=V((0,0,1.285)),ua=.265,fa=.245,hip=V((.080,0,.79)),th=.365,sn=.355,ank=.07,headz=1.285+.225*c['hs'])
        s.rest={'pelvis':frame((0,0,.80),(0,0,1),(0,1,0)),'chest':frame(J['chest'],(0,0,1),(0,1,0)),'head':frame(J['neck'],(0,0,1),(0,1,0))}
        for sd,g in(('L',1),('R',-1)):
            S=V((g*J['sh'].x,0,J['sh'].z)); X=V((g,0,0)); s.rest['ua'+sd]=frame(S,X,(0,1,0)); s.rest['fa'+sd]=frame(S+X*J['ua'],X,(0,1,0)); s.rest['ha'+sd]=frame(S+X*(J['ua']+J['fa']),X,(0,1,0))
            H=V((g*J['hip'].x,0,J['hip'].z)); D=V((0,0,-1)); s.rest['th'+sd]=frame(H,D,(0,-1,0)); s.rest['sn'+sd]=frame(H+D*J['th'],D,(0,-1,0)); s.rest['ft'+sd]=frame((H.x,0,J['ank']),(0,-1,0),(0,0,1))
        a=bpy.data.armatures.new(s.name+'_rig'); s.arm=bpy.data.objects.new(s.name+'_rig',a); s.col.objects.link(s.arm); bpy.context.view_layer.objects.active=s.arm; bpy.ops.object.mode_set(mode='EDIT')
        for b,m in s.rest.items(): e=a.edit_bones.new(b); e.head=(0,0,0); e.tail=(0,.1,0); e.matrix=m; e.length=.1
        bpy.ops.object.mode_set(mode='OBJECT'); s.rinv={b:a.bones[b].matrix_local.inverted() for b in s.rest}
        s.arm.scale=(s.k,)*3; s.rimc=rim; s.build()
    # ---------- modelling helpers
    r0=.205
    def hp(s,x,z,off=.005):
        """point on the head sphere seen from the front at (x,z), head-local metres"""
        r=s.r0; x,z=x,z; y=math.sqrt(max(r*r-x*x-z*z,1e-6)); p=V((x,-y,z)); return s.H0+(p+p.normalized()*off)*s.c['hs']
    def hv(s,p): return s.H0+V(p)*s.c['hs']
    def tprof(s):
        w=s.c['w']; z0=.60 if s.c['cut']=='tunic' else .725
        lo=[(z0,.160*w,.118),(z0+.008,.182*w,.138),(z0+.05,.190*w,.146)] if z0<.7 else [(z0,.150*w,.112),(z0+.010,.172*w,.132),(z0+.035,.182*w,.140)]
        return lo+[(.86,.186*w,.143),(.98,.185*w,.142),(1.10,.183*w,.140),(1.175,.176*w,.132),(1.225,.152*w,.116),(1.255,.110*w,.094),(1.268,.080,.078)]
    def torsoS(s,u,z):
        P=s.tprof(); u=R(u)
        for i in range(len(P)-1):
            if P[i][0]<=z<=P[i+1][0]: t=(z-P[i][0])/(P[i+1][0]-P[i][0]); a=P[i][1]*(1-t)+P[i+1][1]*t; b=P[i][2]*(1-t)+P[i+1][2]*t; break
        q=lambda x: math.copysign(abs(x)**.74,x); p=V((a*q(math.sin(u)),-b*q(math.cos(u)),z)); return p,V((p.x/a**2,p.y/b**2,0)).normalized()
    def tw(s,z): t=min(max((z-.88)/.16,0),1); return {'chest':t,'pelvis':1-t}
    def build(s):
        c=s.c; n=s.name; B=Part(); D=Part(); J=s.J; s.H0=V((0,0,J['headz'])); M=s.M={}
        M['skin']=T(n+'_skin',c['skin'],'#8E86A2'); M['top']=T(n+'_top',c['top'],c['sh'],thr=-.12); M['leg']=T(n+'_leg',c['leg'],'#8B86A6'); M['shoe']=T(n+'_shoe',c['shoe'],'#B4ACCB'); M['line']=emit(n+'_line',c['line']); M['mark']=emit(n+'_mark',c['mark']); M['hl']=emit(n+'_hl',HL)
        if c.get('string'): M['str']=emit(n+'_str',c['string'])
        top=M['top']; gaunt=s.kind=='rival'
        v,f=loft([sring((0,0,z),a,b,(1,0,0),(0,1,0),40,.74) for z,a,b in s.tprof()]); B.add(v,f,top,[s.tw(p.z) for p in v])
        if c['cut']=='hoodie':   # hood roll around the neck, dips at the front
            rings=[]
            for j in range(28):
                t=2*math.pi*j/28; bk=.5-.5*math.cos(t); cz=1.252+.028*bk; ctr=V((math.sin(t)*.108,-math.cos(t)*.090+.012,cz)); o=V((math.sin(t),-math.cos(t),0)); rr=.036+.016*bk; rings.append(sring(ctr,rr*1.0,rr*1.02,o,(0,0,1),10))
            v=[p for r in rings for p in r]; f=[[i*10+j,i*10+(j+1)%10,((i+1)%28)*10+(j+1)%10,((i+1)%28)*10+j] for i in range(28) for j in range(10)]; B.add(v,f,top,'chest')
        elif c['cut'] in('chevron','tunic','plain','band'):
            v,f=loft([sring((0,.004,z),a,b,(1,0,0),(0,1,0),28,.9) for z,a,b in ((1.24,.085,.080),(1.25,.100,.092),(1.285,.092,.086),(1.292,.078,.072))]); B.add(v,f,top,'chest')
        v,f=loft(tube((0,0,1.22),(0,0,1.36),[(0,.050),(1,.050)],14)); B.add(v,f,M['skin'],'head')
        v,f=sellipsoid(s.H0,[s.r0*c['hs']]*3,1,1,40,24); B.add(v,f,M['skin'],'head')
        for sd,g in(('L',1),('R',-1)): s.arm_mesh(B,D,sd,g,gaunt); s.leg_mesh(B,D,sd,g)
        s.costume(B,D); s.headgear(B,D)
        s.body=B.build(n+'_body',s.arm,s.col); s.detail=D.build(n+'_detail',s.arm,s.col); s.ot=.0165/ (s.k**.5); toon.outline(s.body,s.ot); s.addrim(s.body)
        s.hands(); s.face()
    def addrim(s,o,extra=.0030):
        if not s.rimc: return
        r=bpy.data.objects.new(o.name+'_rim',o.data); s.col.objects.link(r); r.parent=s.arm
        md=r.modifiers.new('arm','ARMATURE'); md.object=s.arm; toon.shell(r,s.ot+extra,s.rimc)
    def arm_mesh(s,B,D,sd,g,gaunt):
        J=s.J;M=s.M;c=s.c; x0=J['sh'].x-.035; xe=J['sh'].x+J['ua']; xw=xe+J['fa']; z=J['sh'].z; bl=lambda x:(lambda t:t*t*(3-2*t))(min(max((x-xe+.075)/.15,0),1)); W=lambda x:{'fa'+sd:bl(x),'ua'+sd:1-bl(x)}
        prof=[(x0-.03,.030),(x0-.02,.052),(x0+.005,.068),(x0+.05,.076),(x0+.15,.074),(xe-.075,.072),(xe-.05,.070),(xe-.025,.068),(xe,.067),(xe+.025,.068),(xe+.05,.070)]
        if gaunt:
            f0=[(xe-.06,.056),(xe-.02,.062),(xe,.063),(xe+.03,.066),(xe+.07,.072),(xe+.13,.071),(xw-.03,.064),(xw+.004,.058)]
            v,f=loft([sring((g*x,0,z),r,r,(0,1,0),(0,0,1),18) for x,r in f0]); B.add(v,f,M['skin'],[W(x) for x,_ in f0 for _ in range(18)])
            rr=[sring((g*x,0,z),r*1.05,r*1.05,(0,1,0),(0,0,1),18) for x,r in prof]; jag=sring((g*(xe+.062),0,z),.076,.076,(0,1,0),(0,0,1),18)
            for j,p in enumerate(jag): p.x+=g*(.036 if j%3==0 else -.012 if j%3==1 else .006)
            rr.append(jag); v,f=loft(rr); B.add(v,f,M['top'],[W(abs(p.x)) for p in v])
        else:
            rs=[(xe+.13,.071),(xw-.030,.069),(xw-.006,.066),(xw,.050)]; pr=prof+rs; v,f=loft([sring((g*x,0,z),r,r,(0,1,0),(0,0,1),18) for x,r in pr]); B.add(v,f,M['top'],[W(x) for x,_ in pr for _ in range(18)])
            if c['cut']=='tunic':
                teal=T('teal','#2E7E74','#A8A0B8')
                for a,b,r in ((xw-.060,xw-.040,.074),(xw-.028,xw+.004,.075)): v,f=loft([sring((g*x,0,z),q,q,(0,1,0),(0,0,1),18) for x,q in ((a,r-.01),(a+.002,r),(b-.002,r),(b,r-.012))]); (B if b>xw else D).add(v,f,teal,'fa'+sd)
        Sl=lambda u,x:(V((g*x,math.cos(R(u))*.0735,z+math.sin(R(u))*.0735)),V((0,math.cos(R(u)),math.sin(R(u)))))
        k=1.05 if gaunt else 1
        if gaunt: Sl=lambda u,x:(V((g*x,math.cos(R(u))*.0775,z+math.sin(R(u))*.0775)),V((0,math.cos(R(u)),math.sin(R(u)))))
        if not c.get('round'):
            for a0,a1,xa,xb in((200,262,-.02,.035),(-20,-75,-.02,.03),(195,235,-.14,-.115),(212,255,.03,.05)):
                pts=[(a0+(a1-a0)*i/7,xe+xa+(xb-xa)*i/7+.012*math.sin(i/7*math.pi)) for i in range(8)]; v,f=ribbon(Sl,pts,.0055,.002); D.add(v,f,M['line'],[q for (_,x) in pts for q in [W(x)]*2])
    def leg_mesh(s,B,D,sd,g):
        J=s.J;M=s.M; hz=J['hip'].z; kz=hz-J['th']; az=J['ank']; hx=J['hip'].x*g; r0=.057; bl=lambda q:(lambda t:t*t*(3-2*t))(min(max((kz+.035-q)/.07,0),1)); W=lambda q:{'sn'+sd:bl(q),'th'+sd:1-bl(q)}
        pr=[(hz+.03,.040),(hz+.015,.056),(hz-.03,r0+.004),(kz+.05,r0),(kz+.02,r0-.001),(kz,r0-.001),(kz-.02,r0-.001),(kz-.05,r0),(az+.05,r0+.001),(az+.012,r0+.003),(az,r0-.01)]
        v,f=loft([sring((hx,0,q),r,r,(1,0,0),(0,1,0),16) for q,r in pr]); B.add(v,f,M['leg'],[W(q) for q,_ in pr for _ in range(16)])
        Lg=lambda u,q:(V((hx+math.sin(R(u))*r0,-math.cos(R(u))*r0,q)),V((math.sin(R(u)),-math.cos(R(u)),0)))
        if not s.c.get('round'):
            for u in (g*62,g*-62): pts=[(u,hz-.06-i*.045) for i in range(15)]; v,f=ribbon(Lg,pts,.0055,.002); D.add(v,f,M['hl'],[q_ for (_,q) in pts for q_ in [W(q)]*2])
        old=s.c['cut']=='tunic'; ft='ft'+sd
        P=[(.062,.012,.060),(.058,.042,.092),(.02,.056,.097),(-.05,.056,.084),(-.12,.058,.066),(-.175,.052,.052),(-.207,.030,.036)] if not old else [(.070,.012,.055),(.064,.050,.095),(.02,.064,.115),(-.05,.070,.112),(-.12,.072,.095),(-.170,.060,.072),(-.200,.034,.050)]
        b0=.012 if not old else .034; sh=[]
        for yy,hw,tz in P: sh.append([V((hx+qx*hw,yy,b0+max(0,qz)*(tz-b0))) for qx,qz in [(math.copysign(abs(math.cos(2*math.pi*j/16))**.8,math.cos(2*math.pi*j/16)),math.sin(2*math.pi*j/16)) for j in range(16)]])
        v,f=loft(sh); B.add(v,f,M['shoe'],ft)
        ring=lambda zz,k,w=.060,l=.143:[V((hx+math.sin(t)*(w*k),-.070-math.cos(t)*l*k,zz)) for t in [2*math.pi*j/22 for j in range(22)]]
        if old:
            sole=T('slipsole','#D9AE6A','#B898A0'); v,f=loft([ring(.0,.98,.074,.146),ring(.003,1,.074,.146),ring(.036,1,.074,.146),ring(.040,.94,.074,.146)]); B.add(v,f,sole,ft)
            for yy in(-.045,-.095): D.add(*loft([[V((hx+math.cos(a)*(.0725 if yy>-.06 else .074),yy+o,.034+math.sin(a)*((.117 if yy>-.06 else .108)-.034)+.002)) for a in [math.pi*j/12 for j in range(13)]] for o in(-.005,.005)],cap=False),M['mark'],ft)
        else:
            v,f=loft([ring(0,.96),ring(.004,1),ring(.018,1),ring(.022,.95)]); B.add(v,f,M['shoe'],ft); v,f=box((hx+g*.054,-.105,.034),(.010,.040,.018)); D.add(v,f,M['mark'],ft); v,f=box((hx-g*.054,-.105,.034),(.010,.040,.018)); D.add(v,f,M['mark'],ft)
            if s.c.get('round'): v,f=box((hx,-.10,.076),(.05,.085,.010)); D.add(v,f,M['mark'],ft)
    def costume(s,B,D):
        c=s.c;M=s.M; To=s.torsoS; cut=c['cut']; tw=lambda path:[w for (_,z) in path for w in [s.tw(z)]*2]
        rib=lambda path,w,mat,off=.003: D.add(*ribbon(To,path,w,off),mat,tw(path)); L=lambda a,b,n=9:[(a[0]+(b[0]-a[0])*i/(n-1),a[1]+(b[1]-a[1])*i/(n-1)) for i in range(n)]
        if cut in('hoodie','crowd','zip'):
            x=.034
            if 'str' in M and cut!='zip':
                for g,ln in((1,.150),(-1,.165)): v,f=loft(tube((g*x,-.146,1.220),(g*(x+.010),-.156,1.220-ln),[(0,.0055),(.85,.0055),(.86,.0082),(1,.0082)],8)); D.add(v,f,M['str'],'chest')
            if cut=='zip': rib(L((6,1.24),(-10,.80),10),.012,M['str'])
            if cut in('crowd','zip'): rib(L((-26,.845),(26,.845)),.010,M['line'])
        if cut=='hoodie':
            for g in(1,-1): rib(L((g*30,.895),(g*44,.800)),.0060,M['line']); rib(L((g*12,1.165),(g*40,1.06)),.0065,M['line']); rib(L((g*48,1.14),(g*78,1.00)),.0060,M['line']); rib(L((g*150,1.15),(g*118,1.02)),.0060,M['line']); rib(L((g*44,.800),(g*46,.775),4),.0060,M['line'])
            rib(L((-30,.895),(30,.895)),.0060,M['line']); rib([(u,.785) for u in range(120,241,10)],.0055,M['line'])
        if cut=='chevron':
            teal=emit('kidteal','#2F8F96'); 
            for g in(1,-1): rib(L((0,1.095),(g*52,1.19)),.026,teal)
            rib([(u,.790) for u in range(-180,181,10)],.0055,M['line']); [rib(L((g*40,.98),(g*62,.90)),.0060,M['line']) for g in(1,-1)]
        if cut=='band': gr=emit('manband','#B9C4CC'); rib([(u,1.06) for u in range(-180,181,10)],.050,gr)
        if cut=='plain': [rib(L((g*30,1.02),(g*70,.90)),.0060,M['line']) for g in(1,-1)]; rib([(u,.790) for u in range(-180,181,10)],.0055,M['line'])
        if cut=='tunic':
            teal=T('teal','#2E7E74','#A8A0B8'); tl=emit('teal_l','#4DA596')
            for g in(1,-1):
                rib(L((g*52,1.205),(-g*50,.845),12),.056,teal,.004); rib(L((g*49,1.205),(-g*53,.845),12),.006,tl,.006); rib(L((180-g*52,1.205),(180+g*50,.845),12),.056,teal,.004)
            rib([(u,.825) for u in range(-180,181,8)],.050,teal,.005); rib([(u,.655) for u in range(-180,181,8)],.012,teal,.003)
            p,n=To(34,.825); q=n.orthogonal().normalized(); 
            v,f=loft([[p+n*h+(q*math.cos(a)+n.cross(q)*math.sin(a))*r for a in [2*math.pi*j/20 for j in range(20)]] for h,r in((-.01,.040),(.018,.040),(.022,.034))]); B.add(v,f,teal,s.tw(.825) and [s.tw(.825)]*len(v)); v,f=loft([[p+n*h+(q*math.cos(a)+n.cross(q)*math.sin(a))*r for a in [2*math.pi*j/16 for j in range(16)]] for h,r in((.02,.017),(.025,.017))]); D.add(v,f,emit('buckle','#EBC46A'),[s.tw(.825)]*len(v))
            for dx in(-.03,.03): v,f=box(p+n*.012+V((dx,0,-.090)),(.036,.014,.130),Matrix.Rotation(dx*7,3,'Y'),.005); B.add(v,f,teal,'pelvis')
    def headgear(s,B,D):
        c=s.c;h=c['hat'];M=s.M;hs=c['hs']; hv=s.hv; tilt=lambda d:Matrix.Rotation(R(d),3,'X'); add=lambda P,rr,mat,sm=True:P.add([hv(q) for r in rr for q in r],loft(rr)[1],mat,'head',sm)
        circ=lambda z,r,n=36,m=None,cy=0:[(m or Matrix.Identity(3))@V((r*math.sin(2*math.pi*j/n),cy-r*math.cos(2*math.pi*j/n),z)) for j in range(n)]
        if h=='beanie':
            m=tilt(-7); hm=T(s.name+'_hat',c['hatc'],'#B09AA0',.055,thr=-.25); hd=T(s.name+'_cuff',c['hatd'],'#A8909C',thr=-.25)
            dome=[(z,math.sqrt(max(1-(z/.232)**2,0))*.219) for z in (.03,.06,.09,.12,.15,.175,.195,.212,.224,.231)]; add(B,[circ(z,r,36,m) for z,r in dome],hm)
            add(B,[circ(z,r,36,m) for z,r in((-.026,.206),(-.034,.218),(-.022,.230),(.0,.234),(.035,.230),(.052,.222),(.056,.205))],hd)
            v,f=sellipsoid((0,0,0),(.040,.040,.036),1,1,20,12); v=[hv(m@(V(p)+V((0,0,.252)))) for p in v]; B.add(v,f,hm,'head')
            if s.kind=='hero':
                S=lambda u,z:(hv(m@V((.2335*math.sin(R(u)),-.2335*math.cos(R(u)),z))),V((math.sin(R(u)),-math.cos(R(u)),0)))
                for u in range(-174,186,12): v,f=ribbon(S,[(u,-.014+.007*i+(u%5)*.0015) for i in range(6)],.0045,.0028); D.add(v,f,M['line'],'head')
                wh=T('earbud','#FFFFFF','#C8C4D8')
                for g in(1,-1):
                    v,f=sellipsoid(hv((g*.203,-.045,-.066)),(.020,.026,.026),1,1,16,10); B.add(v,f,wh,'head'); v,f=loft(tube(hv((g*.214,-.052,-.072)),hv((g*.206,-.058,-.140)),round_prof(.07,.0125,3),10)); B.add(v,f,wh,'head')
        elif h=='spikes':
            hr=T('rival_hair','#7B49E0','#9A8CC8',thr=.05); hl=T('rival_hair_l','#B98CFF','#9A8CC8',thr=-.5); hd=T('rival_hair_d','#5B2FBE','#9A8CC8')
            def spike(t,w,yb,k=1.0):
                t=V((t[0]*.96+.02,t[1],.10+(t[2]-.10)*(.62 if k else .52))); d=t.normalized(); b=V((d.x*.150,yb,.050+d.z*.105)); a=d.cross(V((0,1,0))).normalized(); e=V((0,1,0)); base=[b+a*w,b+e*w*.75,b-a*w,b-e*w*.75]; pts=[hv(q) for q in base+[t]]
                for tri in ([0,1,4],[1,2,4],[2,3,4],[3,0,4]):
                    c0=[pts[i] for i in tri]; n=(c0[1]-c0[0]).cross(c0[2]-c0[0]).normalized(); m0=sum(c0,V())/3; n=n if n.dot(m0-s.H0)>0 else -n; B.add(c0,[[0,1,2]],hl if (n.x<-.05 and n.y<.2 and k>0) else hd if n.y>.35 else hr,'head',False)
            for t,w,yb in (((-.235,-.10,.205),.105,-.07),((-.135,-.09,.335),.115,-.08),((.035,-.06,.330),.115,-.08),((.185,-.04,.405),.120,-.06),((.285,-.02,.275),.115,-.03),((.265,.05,.120),.095,.04)): spike(t,w,yb)
            for t,w,yb in (((-.20,.14,.26),.11,.09),((-.05,.17,.35),.12,.10),((.13,.17,.36),.12,.10),((.25,.18,.22),.11,.12),((-.20,.24,.12),.10,.14),((.05,.28,.20),.12,.15),((.18,.27,.08),.10,.15)): spike(t,w,yb,0)
            v,f=sellipsoid(hv((0,.012,.045)),(.200*hs,.200*hs,.190*hs),1,1,20,12); B.add(v,f,hd,'head')
            m=tilt(-9); bd=T('rival_band','#9BE6F7','#8FA8DC',thr=-.3); add(B,[circ(z,r,12,m) for z,r in((.070,.205),(.068,.219),(.120,.215),(.120,.193))],bd,False)
            v,f=sellipsoid(hv((.198,-.040,-.010)),(.016,.016,.016),1,1,14,8); ear=emit('rival_ear','#8FEBFF'); B.add(v,f,ear,'head'); v,f=sellipsoid(hv((-.198,-.040,-.010)),(.016,.016,.016),1,1,14,8); B.add(v,f,ear,'head')
            S=lambda x,z:(s.hp(x,z,.004),(s.hp(x,z,1)-s.H0).normalized()); D.add(*ribbon(S,[(.128+.004*i-.004*i*i/9,.040-.0125*i) for i in range(9)],.012,.001),emit('scar','#8AA0D8'),'head')
        elif h=='helmet':
            m=tilt(-6); hm=T('kid_helmet','#3FC6D6','#8E9CC8',.55,thr=-.10); dome=[(z,math.sqrt(max(1-(z/.246)**2,0))*.236) for z in(-.015,.03,.07,.11,.15,.185,.215,.236,.2455)]; add(B,[circ(z,r,36,m) for z,r in dome],hm)
            add(B,[circ(z,r,36,m) for z,r in((-.024,.222),(-.030,.240),(-.008,.243),(-.004,.226))],T('kid_brim','#2A96B0','#8E9CC8'))
            S=lambda u,z:((lambda r:(hv(m@V((r*math.sin(R(u)),-r*math.cos(R(u)),z))),(m@V((r*math.sin(R(u)),-r*math.cos(R(u)),z))).normalized()))(math.sqrt(max(1-(z/.246)**2,0))*.236)); ln=emit('kid_hline','#1F7C98')
            for u in(-120,-60,0,60,120,180): D.add(*ribbon(S,[(u,.0+.029*i) for i in range(8)],.006,.0025),ln,'head')
            ctr=m@V((0,-.215,.085)); n=ctr.normalized(); a=V((1,0,0)); e=n.cross(a).normalized(); disc=lambda r,h,nn=20:[hv(ctr+n*h+(a*math.cos(2*math.pi*j/nn)+e*math.sin(2*math.pi*j/nn))*r) for j in range(nn)]
            v,f=loft([disc(.052,-.02),disc(.052,.014),disc(.049,.017)]); B.add(v,f,T('kid_badge','#FFF3DC','#C8B4BE'),'head'); st=[hv(ctr+n*.0205+(a*math.sin(math.pi*j/5)-e*math.cos(math.pi*j/5)*(1 if e.z<0 else -1)*-1)*(.036 if j%2==0 else .016)) for j in range(10)]; D.add(st+[hv(ctr+n*.0205)],[[10,j,(j+1)%10] for j in range(10)],emit('kid_star','#E59A32'),'head',False)
            wd=emit('kid_dot','#F5EEE4'); 
            for g in(1,-1):
                for p in((.198,-.045,-.050),(.150,-.075,-.130)): v,f=sellipsoid(hv((g*p[0],p[1],p[2])),(.009,.009,.009),1,1,10,6); D.add(v,f,wd,'head')
        elif h=='tufts':
            wh=T('old_white','#F7F4F2','#B9B2CE')
            for g in(1,-1):
                pf=[(-.075,-.045),(-.060,.055),(-.02,.070),(.055,.150),(.050,.095),(.110,.120),(.085,.060),(.135,.060),(.095,.005),(.115,-.030),(.060,-.040),(.045,-.090),(-.01,-.070)]; nP=len(pf); P3=[]
                for off,k_ in((.165,.96),(.215,1),(.250,.80)): P3+=[hv((g*(off+max(0,zz)*.35+max(0,yy)*.15),yy*k_+.01,zz*k_+.030)) for yy,zz in pf]
                B.add(P3,[list(range(nP))[::-1],[2*nP+j for j in range(nP)]]+[[i*nP+j,i*nP+(j+1)%nP,(i+1)*nP+(j+1)%nP,(i+1)*nP+j] for i in range(2) for j in range(nP)],wh,'head',False)
            def flat(pts,th,mat): # raised patch on the face
                q=[s.hp(x,z,.004) for x,z in pts]; t=[s.hp(x,z,.004+th) for x,z in pts]; k=len(pts); B.add(q+t,[list(range(k)),[k+j for j in range(k)][::-1]]+[[j,(j+1)%k,k+(j+1)%k,k+j] for j in range(k)],mat,'head',False)
            for g in(1,-1):
                flat([(g*x,z) for x,z in((.018,.030),(.024,.052),(.070,.070),(.118,.058),(.140,.032),(.118,.038),(.108,.030),(.066,.042))],.010,wh)
                flat([(g*x,z) for x,z in((.0,-.070),(.022,-.058),(.050,-.066),(.074,-.092),(.096,-.090),(.080,-.114),(.050,-.112),(.024,-.098),(.0,-.100))],.012,wh)
        elif h=='pony':
            hb=T('hair_br','#5A3A48','#A894B4',thr=-.1); add(B,[circ(z,r,30,tilt(-22)) for z,r in((.015,.212),(.02,.226),(.08,.216),(.14,.182),(.19,.125),(.225,.05))],hb); v,f=loft(tube(hv((0,.19,.09)),hv((0,.30,-.13)),[(0,.02),(.08,.045),(.35,.062),(.75,.045),(1,.006)],12)); B.add(v,f,hb,'head')
        elif h=='cap':
            cp=T('man_cap','#3C5C92','#A0A0C0',thr=-.1); add(B,[circ(z,r,30,tilt(-8)) for z,r in((.0,.212),(.01,.226),(.07,.219),(.13,.188),(.18,.135),(.215,.05))],cp); add(B,[circ(z,r,30,tilt(-8)) for z,r in((.004,.222),(.006,.232),(.034,.230),(.036,.215))],T('man_capb','#C8CCD8','#A0A0C0'))
        elif h=='beret':
            hm=T(s.name+'_hat',c['hatc'],'#B09AB0'); add(B,[circ(z,r,30,tilt(-4)) for z,r in((.105,.19),(.102,.232),(.125,.240),(.150,.225),(.155,.19))],hm); v,f=sellipsoid(hv((-.05,0,.185)),(.05,.05,.045),1,1,16,10); B.add(v,f,hm,'head')
        elif h in('band','bandb','strip'):
            hm=T(s.name+'_hat',c['hatc'],'#B09AB0'); w=.040; add(B,[circ(z,r,24,tilt(-8)) for z,r in((.088,.186),(.086,.205),(.086+w,.196),(.086+w,.17))],hm)
            if h=='band': v=[hv(p) for p in((-.17,.06,.13),(-.27,.10,.10),(-.17,.10,.085),(-.18,.04,.09))]; B.add(v,[[0,1,2],[0,2,3],[0,3,1],[1,3,2]],hm,'head',False)
    def hands(s):
        """4 hand shapes along the hand bone; visibility is keyed. Light inner lines between fingers, dark silhouette."""
        s.H={}; z0=s.J['sh'].z; k=1.12 if s.kind=='rival' else 1.0; sm=s.c.get('round')
        for sd,g in(('L',1),('R',-1)):
            xw=s.J['sh'].x+s.J['ua']+s.J['fa']; O=V((g*xw,0,z0)); X=V((g,0,0)); F=V((0,-1,0)); U=V((0,0,1)); P=lambda a,b,c_:O+X*a+F*b+U*c_
            for shp in('fist','open','point','grip'):
                p=Part(); mat=s.M['skin']; cap=lambda A,B_,r,q=4:p.add(*loft(tube(A,B_,round_prof((V(B_)-V(A)).length,r,q),10)),mat,'ha'+sd)
                p.add(*box(P(.055*k,0,0),(.100*k,.100*k,.066*k),bev=.024),mat,'ha'+sd); p.add(*loft(tube(P(-.02,0,0),P(.03,0,0),[(0,.044*k),(1,.046*k)],14)),mat,'ha'+sd)
                for i in range(4):
                    y=(.036-.0245*i)*k; ln=(.070,.080,.074,.058)[i]*k; rr=.0160*k
                    if shp=='open' or (shp=='point' and i==0): cap(P(.085*k,y,.006),P(.100*k+ln*(1.15 if shp=='point' else 1),y*(1.25 if shp=='open' else 1),.004),rr*(1.12 if shp=='point' else 1))
                    elif shp=='grip': cap(P(.088*k,y,.012),P(.128*k,y,-.016),rr); cap(P(.128*k,y,-.012),P(.112*k,y,-.058*k),rr)
                    else: cap(P(.088*k,y,.022*k),P(.112*k,y,-.012),rr*1.12); cap(P(.110*k,y,-.012),P(.070*k,y,-.040*k),rr*1.05)
                if shp=='open': cap(P(.03,.040,-.006),P(.085*k,.092*k,-.012),.0175*k)
                elif shp=='grip': cap(P(.03,.040,-.012),P(.095*k,.060*k,-.055*k),.0175*k)
                else: cap(P(.03,.045,-.018),P(.098*k,.030*k,-.050*k),.0175*k)
                o=p.build(f'{s.name}_hand{sd}_{shp}',s.arm,s.col); obs=[o]
                if sm: toon.outline(o,s.ot)
                else:
                    toon.outline(o,.0019,HL if s.kind!='old' else '#7C7690'); d=bpy.data.objects.new(o.name+'_o',o.data); s.col.objects.link(d); d.parent=s.arm
                    md=d.modifiers.new('arm','ARMATURE'); md.object=s.arm; toon.shell(d,.0085,'#0E0D18'); obs.append(d)
                s.H[(sd,shp)]=obs
    # ---------- face
    def face(s):
        c=s.c; s.Fc={}; n=s.name; rnd=c.get('round'); K=12; N=2*K
        def eye(sg,pr,q=1.0,dx=0,dz=0):
            if pr[0]=='arc': _,w,t,cv=pr; up=[(x,t+cv*(1-(x/w)**2)*-1+cv*.5*1) for x in [w*(-1+2*i/(K-1)) for i in range(K)]]; lo=[(x,z-2*t) for x,z in up[::-1]]; pts=up+lo
            elif pr[0]=='chev':
                _,w,h_,t=pr; co=[(-w,h_+t),(w,0),(-w,-h_-t),(-w,-h_+t),(w-3.2*t,0),(-w,h_-t)]; pts=[]
                for i in range(6): a,b=co[i],co[(i+1)%6]; pts+=[(a[0]+(b[0]-a[0])*j/4,a[1]+(b[1]-a[1])*j/4) for j in range(4)]
                pts=[(-x*sg*1,z) for x,z in pts]
            else:
                w,bt,bb,sl=pr; w*=q; xs=[w*math.sin(math.pi/2*(-1+2*i/(K-1))) for i in range(K)]; f_=lambda x:math.sqrt(max(0,1-(x/w)**2)); pts=[(x,sl*x*sg+bt*q*f_(x)) for x in xs]+[(x,sl*x*sg-bb*q*f_(x)) for x in xs[::-1]]
            return [(x+dx,z+dz) for x,z in pts]
        def make(nm,sets,cx,cz,mat,off,base):
            def pos(pts): return [s.hp(cx+x,cz+z,off) for x,z in pts]+[s.hp(cx+sum(p[0] for p in pts)/len(pts),cz+sum(p[1] for p in pts)/len(pts),off)]
            p=Part(); v=pos(sets[base]); k=len(v)-1; p.add(v,[[k,j,(j+1)%k] for j in range(k)],mat,'head',False); o=p.build(nm,s.arm,s.col,recalc=False); o.shape_key_add(name='Basis')
            for kk,pts in sets.items():
                if kk!=base:
                    sk=o.shape_key_add(name=kk)
                    for i,q in enumerate(pos(pts)): sk.data[i].co=q
            return o
        riv=s.kind=='rival'; ex,ez={'hero':(.070,-.064),'rival':(.076,-.004),'kid':(.066,-.062),'old':(.068,.004)}.get(s.kind,(.060,.010) if rnd else (.064,-.045))
        E=dict(EYES)
        if rnd: E['calm']=(.030,.026,.026,0); E['open']=(.032,.030,.030,0)
        if s.kind=='kid': E['calm']=(.046,.012,.036,-.22); E['open']=E['calm']; E['wide']=(.048,.030,.040,-.1); E['sad']=(.046,.004,.030,-.35)
        if s.kind=='old': E['calm']=(.046,.004,.028,-.10); E['half']=(.046,.002,.016,-.10)
        if riv: E['wide']=(.040,.040,.040,0); E['angry']=(.053,.004,.031,.44)
        for sg,sd in((1,'L'),(-1,'R')): s.Fc['eye'+sd]=make(f'{n}_eye{sd}',{k:eye(sg,p) for k,p in E.items()},sg*ex,ez,emit(n+'_eye',c['eye']),.004,'calm')
        if riv or rnd:   # iris
            z0={'closed','happy','squeeze','blink'}
            for sg,sd in((1,'L'),(-1,'R')):
                ir={k:eye(sg,((.0165,.0215,.0215,0) if riv else (.0115,.014,.014,0)) if k not in z0 else (.0004,.0004,.0004,0),1,dx=(.004*-sg if riv else .010),dz=-.006 if riv and k!='wide' else 0) for k in E}
                s.Fc['eyeI'+sd]=make(f'{n}_iris{sd}',ir,sg*ex+(0 if riv else 0),ez,emit(n+'_iris','#9C96E8' if riv else '#1B1826'),.0062,'calm')
        if riv:   # heavy brows
            for sg,sd in((1,'L'),(-1,'R')):
                br={k:[(x,(.58 if k!='wide' else -.1)*x*sg+(.017 if k!='wide' else .062)+t) for x,t in [(.076*(-1+2*i/(K-1)),.0125) for i in range(K)]+[(.076*(1-2*i/(K-1)),-.0075) for i in range(K)]] for k in E}
                s.Fc['eyeB'+sd]=make(f'{n}_brow{sd}',br,sg*ex,ez,emit(n+'_brow','#0D0B14'),.0070,'calm')
        if rnd: # cheeks
            p=Part(); ch=emit(n+'_cheek','#8A4A5E')
            for g in(1,-1): v=[s.hp(g*.078+x,-.040+z,.004) for x,z in((-.018,-.004),(.018,-.004),(.018,.004),(-.018,.004))]; p.add(v,[[0,1,2,3]],ch,'head',False)
            p.build(n+'_cheeks',s.arm,s.col,recalc=False)
        def mouth(ins,dz=0,sq=1.0,only=None):
            o={}
            for k,(w,h_,sl,cv) in MOUTH.items():
                if s.kind=='rival': w,h_=w*1.18,h_*1.22
                w2,h2=max(w-ins,.0004),max(h_*sq-ins,.0002)
                if only and k not in only: w2,h2=.0004,.0002
                e=.45 if k=='grit' else .8; q=[2*math.pi*j/N for j in range(N)]; cp=lambda v,e:math.copysign(abs(v)**e,v)
                o[k]=[(w2*cp(math.cos(t),e),h2*cp(math.sin(t),e)+sl*w2*cp(math.cos(t),e)+cv*((w2*math.cos(t)/.034)**2-.4)+(dz if k in('yell','talk','open') else 0)) for t in q]
            return o
        mx,mz={'hero':(.018,-.140),'rival':(-.004,-.100),'kid':(.006,-.138),'old':(.0,-.122)}.get(s.kind,(0,-.062) if rnd else (0,-.13))
        ops={'yell','talk','open','oh'}
        s.Fc['mouthA']=make(n+'_mouthA',mouth(0),mx,mz,emit(n+'_mouth',c['mouth']),.004,'line'); s.Fc['mouthB']=make(n+'_mouthB',mouth(.0045,-.006 if s.kind in('rival','old') else 0,1,ops),mx,mz,emit(n+'_mouthin','#17111C'),.0060,'line')
        s.Fc['mouthC']=make(n+'_mouthC',mouth(.012,-.020,.75,{'yell','talk'}),mx,mz,emit(n+'_tongue','#7B4FC0' if riv else '#B4596A'),.0075,'line')
    def express(s,eye=None,mouth=None,f=None):
        for k,o in s.Fc.items():
            want=eye if k.startswith('eye') else mouth
            if want is None: continue
            for kb in o.data.shape_keys.key_blocks[1:]:
                kb.value=1.0 if kb.name==want else 0.0
                if f is not None: kb.keyframe_insert('value',frame=f)
    # ---------- posing
    def solve(s,p):
        J=s.J; M={}; g=lambda k,d: d if p.get(k) is None else p[k]; eul=lambda t: Euler((R(t[0]),R(t[1]),R(t[2])),'XYZ').to_matrix().to_4x4()
        hip=V(g('hip',(0,0,0))); pv=g('pelvis',(0,0,0)); c0=g('chest',(0,0,0)); pv=(pv[0]+c0[0]*.7,pv[1]+c0[1]*.6,pv[2]+c0[2]*.25); PM=Matrix.Translation(hip+V((0,0,J['hipz'])))@eul(pv)@Matrix.Translation(-V((0,0,J['hipz']))); M['pelvis']=PM@s.rest['pelvis']; cv=J['chest']
        ch=(c0[0]*.3,c0[1]*.4,c0[2]*.75); CM=PM@Matrix.Translation(cv)@eul(ch)@Matrix.Translation(-cv); M['chest']=CM@s.rest['chest']; s.CM=CM
        nk=J['neck']; HM=CM@Matrix.Translation(nk)@eul(g('head',(0,0,0)))@Matrix.Translation(-nk); M['head']=HM@s.rest['head']; s.HM=HM
        def ik(P,Q,l1,l2,h):
            d=Q-P; L=d.length; y=d/L if L>1e-6 else V((0,0,-1)); mx=(l1+l2)*.999; st=1.0; L=max(L,.05)
            if L>mx: st=min(L/mx,1.30); Q=P+y*min(L,mx*st); L=(Q-P).length
            a=l1*st;b=l2*st; ca=max(-1,min(1,(a*a+L*L-b*b)/(2*a*L))); h=V(h); h=h-y*h.dot(y); h=h.normalized() if h.length>1e-5 else y.orthogonal().normalized()
            return P+y*(a*ca)+h*(a*math.sqrt(max(0,1-ca*ca))),Q,h
        def seg(A,B,h,l0): return frame(A,B-A,h)@Matrix.Diagonal((1,(B-A).length/l0,1,1))
        for sd,sg in(('L',1),('R',-1)):
            S=CM@V((sg*J['sh'].x,0,J['sh'].z)); t=g('h'+sd,('c',sg*.24,-.03,.71)); t=CM@V(t[1:]) if len(t)==4 else V(t)
            E,Q,h=ik(S,t,J['ua'],J['fa'],CM.to_3x3()@V(g('e'+sd,(sg*.8,1,-.5)))); M['ua'+sd]=seg(S,E,h,J['ua']); M['fa'+sd]=seg(E,Q,h,J['fa']); o=g('o'+sd,None)
            if o and V(o[0]).length>.01: X=V(o[1])*(-sg); y=V(o[0]).normalized(); M['ha'+sd]=frame(Q,y,X.cross(y))
            else: M['ha'+sd]=frame(Q,Q-E,h)
            H=PM@V((sg*J['hip'].x,0,J['hip'].z)); ft=tuple(g('f'+sd,(sg*.10,0,0,0,sg*12))); ft+=(0,)*(5-len(ft)); FM=Matrix.Translation(V(ft[:3]))@Matrix.Rotation(R(ft[4]),4,'Z')@Matrix.Rotation(R(ft[3]),4,'X')
            A=FM@V((0,0,J['ank'])); kh=g('k'+sd,None) or (Matrix.Rotation(R(ft[4]),3,'Z')@V((sg*.12,-1,.0))); E,Q,h=ik(H,A,J['th'],J['sn'],kh); M['th'+sd]=seg(H,E,h,J['th']); M['sn'+sd]=seg(E,Q,h,J['sn'])
            fr=FM.copy(); fr.translation=Q-FM.to_3x3()@V((0,0,J['ank'])); M['ft'+sd]=fr@Matrix.Translation(-V((sg*J['hip'].x,0,0)))@s.rest['ft'+sd]
        return M
    def world(s,p):
        """root matrix of a pose dict"""
        x=p.get('pos',(0,0,0)); x=tuple(x)+(0,)*(3-len(x)); r=p.get('rot') or (0,0,p.get('yaw',0)); return Matrix.Translation(x)@Euler([R(a) for a in r],'XYZ').to_matrix().to_4x4()@Matrix.Diagonal((s.k,)*3+(1,))
    def pose(s,p,f=None):
        M=s.solve(p); x=p.get('pos',(0,0,0)); s.arm.location=tuple(x)+(0,)*(3-len(x)); s.arm.rotation_euler=[R(a) for a in (p.get('rot') or (0,0,p.get('yaw',0)))]
        if f is not None: s.arm.keyframe_insert('location',frame=f); s.arm.keyframe_insert('rotation_euler',frame=f)
        Q=s.__dict__.setdefault('_q',{})
        for b,m in M.items():
            pb=s.arm.pose.bones[b]; pb.rotation_mode='QUATERNION'; l,r,sc=(s.rinv[b]@m).decompose(); q=Q.get(b)
            if q and q.dot(r)<0: r=-r
            Q[b]=r; pb.location=l; pb.rotation_quaternion=r; pb.scale=sc
            if f is not None:
                for ch in('location','rotation_quaternion','scale'): pb.keyframe_insert(ch,frame=f)
        for sd in 'LR':
            want=p.get('s'+sd) or 'fist'
            for (d,sh),obs in s.H.items():
                if d==sd:
                    for o in obs:
                        o.hide_render=o.hide_viewport=(sh!=want)
                        if f is not None: o.keyframe_insert('hide_render',frame=f); o.keyframe_insert('hide_viewport',frame=f)
        s.express(p.get('eye') or 'calm',p.get('mouth') or 'line',f)
    def show(s,on,f=None):
        for o in s.col.objects:
            if o.type!='ARMATURE' and '_hand' not in o.name: o.hide_render=o.hide_viewport=not on; f is not None and (o.keyframe_insert('hide_render',frame=f),o.keyframe_insert('hide_viewport',frame=f))
        if not on:
            for obs in s.H.values():
                for o in obs: o.hide_render=o.hide_viewport=True; f is not None and (o.keyframe_insert('hide_render',frame=f),o.keyframe_insert('hide_viewport',frame=f))
