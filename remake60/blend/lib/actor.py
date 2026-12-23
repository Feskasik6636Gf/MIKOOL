"""Cast of the show on one code-driven rig. Poses are solved here (2-bone IK) and baked on every frame."""
import json,os,bpy, math, numpy as np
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
 hero=dict(k=1.0,hs=.74,skin=SK,top='#DB1B27',sh='#B2949C',leg='#24222E',shoe='#F6F3EE',mark='#D8202A',eye='#F7E8B8',mouth='#F3E2B4',cut='hoodie',line='#8E0F1B',string='#FFF4E6',hat='beanie',hatc='#CE1722',hatd='#A30F1C',w=1.0),
 rival=dict(k=1.22,hs=.83,skin='#312A36',top='#812DDB',sh='#B5A0C6',leg='#24222E',shoe='#EEF6F2',fs=.86,mark='#7C4BE0',eye='#B6FBEB',mouth='#C6FCF0',cut='hoodie',line='#4E1C98',string='#F4F0FF',hat='spikes',w=1.02),
 kid=dict(k=.68,hs=.98,skin='#372C3E',top='#F6C354',sh='#CF9A86',leg='#3B3852',shoe='#FBF7F0',mark='#2F8F96',eye='#FFF8E6',mouth='#CFC6DA',cut='chevron',line='#9A5F2C',hat='helmet',w=.90),
 old=dict(k=.80,hs=.95,skin='#3A2D40',top='#EFE0B8',sh='#C9B4B0',leg='#3B3748',shoe='#25746C',mark='#E8D9A0',eye='#F5E8D0',mouth='#FFFFFF',cut='tunic',line='#A98E6C',hat='tufts',w=.98),
 woman=dict(k=.90,hs=.80,skin='#372C3E',top='#9A6394',sh='#B6A0B8',leg='#3A3550',shoe='#F6EFE8',mark='#C9B8C8',eye='#FFF6E6',mouth='#CFC6DA',cut='plain',line='#5E3A66',hat='pony',w=.92),
 man=dict(k=.98,hs=.78,skin='#372C3E',top='#4E88A6',sh='#A8A4BC',leg='#3A3754',shoe='#F6EFE8',mark='#C9B8C8',eye='#FFF6E6',mouth='#CFC6DA',cut='band',line='#2C5470',hat='cap',w=.98),
)
for i,(n,t,h,hc) in enumerate((('c0','#E8622E','beret','#C8452A'),('c1','#F2B02E','none',''),('c2','#9068DE','beret','#B84458'),('c3','#1FBF9C','band','#22C7A4'),('c4','#F8748E','strip','#EDBE58'),('c5','#EE8A28','none',''),('c6','#4490E4','bandb','#4FA0F0'))):
    SPEC[n]=dict(k=.94,hs=1.12,skin='#2A2833',top=t,sh='#C2A8C0',leg='#2A2838',shoe='#FFF6E8',mark=t,eye='#FFF3D0',mouth='#FFF3D0',cut='zip' if n in('c3','c6') else 'crowd',line='#5A2A40',string='#FFE9C0',hat=h,hatc=hc,hatd=hc,w=.86,round=True)
_P=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','style_preset.json')))   # the style file has the last word
for _k,_v in _P.get('characters',{}).items(): SPEC[_k]=dict(SPEC.get(_k,{}),**_v)
EYES=dict(calm=(.041,.002,.021,.20),open=(.040,.016,.026,.05),wide=(.040,.034,.036,0),half=(.040,.001,.013,.10),angry=(.046,.004,.028,.48),sad=(.040,.006,.024,-.28),closed=('arc',.036,.0045,.012),happy=('arc',.034,.0050,-.018),squeeze=('chev',.038,.020,.0060),blink=('arc',.036,.0035,.004))
MOUTH=dict(line=(.017,.0028,-.10,0),smirk=(.026,.0042,.16,.006),smile=(.034,.0048,0,.020),frown=(.026,.0040,0,-.012),open=(.026,.018,.05,.004),oh=(.014,.020,0,0),grit=(.056,.0115,0,0),yell=(.058,.036,.06,.004),talk=(.024,.014,-.05,0))
FACE=('eyL','eyR','brL','brR','mth','erL','erR','fac','bb')   # face details: every one slides over the head on its own
class Actor:
    def __init__(s,kind,name=None,rim='#C98E5E',col=None):
        s.c=c=SPEC[kind]; s.kind=kind; s.name=name or kind; s.k=c['k']; s.col=bpy.data.collections.new(s.name); (col or bpy.context.scene.collection).children.link(s.col); s.keys=[]
        s.J=J=dict(hipz=.80,chest=V((0,0,.96)),sh=V(((.158 if kind!='rival' else .170)*c['w'] if kind!='kid' else .168,0,1.205)),neck=V((0,0,1.285)),ua=.265,fa=.245,hip=V((.080,0,.79)),th=.365,sn=.355,ank=.07,headz=1.285+.225*c['hs'] if kind!='kid' else 1.480)
        s.rest={'pelvis':frame((0,0,.80),(0,0,1),(0,1,0)),'chest':frame(J['chest'],(0,0,1),(0,1,0)),'head':frame(J['neck'],(0,0,1),(0,1,0))}
        for b in FACE: s.rest[b]=s.rest['head'].copy()
        for sd,g in(('L',1),('R',-1)):
            S=V((g*J['sh'].x,0,J['sh'].z)); X=V((g,0,0)); s.rest['ua'+sd]=frame(S,X,(0,1,0)); s.rest['fa'+sd]=frame(S+X*J['ua'],X,(0,1,0)); s.rest['ha'+sd]=frame(S+X*(J['ua']+J['fa']),X,(0,1,0))
            H=V((g*J['hip'].x,0,J['hip'].z)); D=V((0,0,-1)); s.rest['th'+sd]=frame(H,D,(0,-1,0)); s.rest['sn'+sd]=frame(H+D*J['th'],D,(0,-1,0)); s.rest['ft'+sd]=frame((H.x,0,J['ank']),(0,-1,0),(0,0,1))
        a=bpy.data.armatures.new(s.name+'_rig'); s.arm=bpy.data.objects.new(s.name+'_rig',a); s.col.objects.link(s.arm); bpy.context.view_layer.objects.active=s.arm; bpy.ops.object.mode_set(mode='EDIT')
        for b,m in s.rest.items(): e=a.edit_bones.new(b); e.head=(0,0,0); e.tail=(0,.1,0); e.matrix=m; e.length=.1
        bpy.ops.object.mode_set(mode='OBJECT'); s.rinv={b:a.bones[b].matrix_local.inverted() for b in s.rest}
        s.arm.scale=(s.k,)*3; s.rimc=rim; toon.CAM=True; s.build(); toon.CAM=False
    # ---------- modelling helpers
    r0=.205
    def hp(s,x,z,off=.005):
        """point on the head sphere seen from the front at (x,z), head-local metres"""
        r=s.r0; x,z=x,z; y=math.sqrt(max(r*r-x*x-z*z,1e-6)); p=V((x,-y,z)); return s.H0+(p+p.normalized()*off)*s.c['hs']
    def hv(s,p): return s.H0+V(p)*s.c['hs']
    def plate(s,P,uv,dep,mat,bone,name=None):
        """flat painted piece in front of the head ball"""
        r=s.r0*s.c['hs']; v=[s.H0+V((u*r,-dep*r,-w*r)) for u,w in uv]
        import mathutils.geometry as mg
        P.add(v,[list(t) for t in mg.tessellate_polygon([[V((a.x,a.z,0)) for a in v]])],mat,bone,False)
    def tprof(s):
        w=s.c['w']
        if s.kind=='kid': return [(.725,.150*w,.105),(.735,.172*w,.128),(.76,.180*w,.136),(.98,.180*w,.136),(1.12,.176*w,.130),(1.205,.170*w,.122),(1.240,.160*w,.112),(1.252,.130*w,.095),(1.256,.050,.045)]   # a box with a straight neckline
        z0=.60 if s.c['cut']=='tunic' else .725
        lo=[(z0,.160*w,.118),(z0+.008,.182*w,.138),(z0+.05,.190*w,.146)] if z0<.7 else [(z0,.150*w,.112),(z0+.010,.172*w,.132),(z0+.035,.182*w,.140)]
        return lo+[(.86,.186*w,.143),(.98,.185*w,.142),*([(1.10,.183*w,.140),(1.175,.176*w,.132),(1.225,.152*w,.116),(1.255,.110*w,.094),(1.268,.080,.078)] if s.kind=='rival' or s.c.get('round') else [(1.10,.172*w,.130),(1.175,.164*w,.120),(1.225,.146*w,.106),(1.254,.110*w,.084),(1.264,.070,.060)])]
    def hood(s): q=1.300 if s.kind=='rival' else 1.312; return [(1.205,.128,.100),(1.238,.124,.101),(1.268,.112,.096),(q-.020,.096,.086),(q-.006,.080,.073),(q,.062,.058),(q+.001,.030,.030)]
    def front(s,x,z):
        """point and normal on the front of the hoodie by x and z"""
        H=s.hood()
        if z<=1.212: P=s.tprof(); a=np.interp(z,[p[0] for p in P],[p[1] for p in P]); return s.torsoS(math.degrees(math.asin(max(-1,min(1,math.copysign(abs(x/a)**(1/.74),x))))),z)
        a,b=(float(np.interp(z,[h[0] for h in H],[h[i] for h in H])) for i in(1,2)); t=math.sqrt(max(0,1-(x/a)**2)); return V((x,.012-b*t,z)),V((x/a**2,-t/b,0)).normalized()
    def torsoS(s,u,z):
        P=s.tprof(); u=R(u)
        for i in range(len(P)-1):
            if P[i][0]<=z<=P[i+1][0]: t=(z-P[i][0])/(P[i+1][0]-P[i][0]); a=P[i][1]*(1-t)+P[i+1][1]*t; b=P[i][2]*(1-t)+P[i+1][2]*t; break
        q=lambda x: math.copysign(abs(x)**.74,x); p=V((a*q(math.sin(u)),-b*q(math.cos(u)),z)); return p,V((p.x/a**2,p.y/b**2,0)).normalized()
    def tw(s,z): t=min(max((z-.88)/.16,0),1); return {'chest':t,'pelvis':1-t}
    def build(s):
        c=s.c; n=s.name; B=Part(); D=Part(); J=s.J; s.H0=V((0,0,J['headz'])); M=s.M={}
        sk_={'old':((( '#EBD9B0',.930,.955,112,166,.95),('#6A5A7C',.850,.868,120,172,.9),('#5A4C6C',.90,.925,196,262,.8))),'hero':(('#4A4656',.905,.935,176,250,.85),),'rival':(('#4A4458',.90,.93,170,245,.7),)}.get(s.kind,()); M['skin']=T(n+'_skin',c['skin'],'#8E86A2',arcs=sk_); M['top']=T(n+'_top',c['top'],c['sh'],thr=-.12,arcs={'hero':(('#F0665F',.84,.985,38,152,.95),),'rival':(('#9A55F0',.86,.985,40,150,.8),)}.get(s.kind,())); M['leg']=T(n+'_leg',c['leg'],'#8B86A6'); M['shoe']=T(n+'_shoe',c['shoe'],'#B4ACCB'); M['line']=emit(n+'_line',c['line']); M['mark']=emit(n+'_mark',c['mark']); M['hl']=emit(n+'_hl',HL)
        if c.get('string'): M['str']=emit(n+'_str',c['string'])
        top=M['top']; gaunt=s.kind=='rival'
        v,f=loft([sring((0,0,z),a,b,(1,0,0),(0,1,0),40,.74) for z,a,b in s.tprof()]); B.add(v,f,top,[s.tw(p.z) for p in v])
        if c['cut']=='hoodie':   # hood roll around the neck, dips at the front
            # the hood stands up to the chin and hides the neck
            v,f=loft([sring((0,.012,z),a_,b_,(1,0,0),(0,1,0),30,.92) for z,a_,b_ in s.hood()]); B.add(v,f,top,'chest')
        elif c['cut'] in('tunic','plain','band'):
            v,f=loft([sring((0,.004,z),a,b,(1,0,0),(0,1,0),28,.9) for z,a,b in ((1.24,.085,.080),(1.25,.100,.092),(1.285,.092,.086),(1.292,.078,.072))]); B.add(v,f,top,'chest')
        v,f=loft(tube((0,0,1.22),(0,0,1.36),[(0,.038 if s.kind!='rival' else .048),(1,.036 if s.kind!='rival' else .046)],14)); B.add(v,f,M['skin'],'head' if s.kind not in('hero','kid') else 'chest')
        v,f=sellipsoid(s.H0,[s.r0*c['hs']]*3,1,1,40,24); B.add(v,f,M['skin'],'head')
        for sd,g in(('L',1),('R',-1)): s.arm_mesh(B,D,sd,g,gaunt); s.leg_mesh(B,D,sd,g)
        s.costume(B,D); s.headgear(B,D)
        s.body=B.build(n+'_body',s.arm,s.col); s.detail=D.build(n+'_detail',s.arm,s.col); s.ot=(_P['outline']['character'] if not c.get('round') else _P['outline']['crowd'])/(s.k**.5); toon.outline(s.body,s.ot); s.addrim(s.body)
        s.hands(); s.face()
        Actor.count=getattr(Actor,'count',0)%40+1; s.index=Actor.count
        for o in s.col.objects: o.pass_index=s.index
    def addrim(s,o,extra=.0030):
        return   # the coloured rim is drawn in 2-D from the object index (scripts/fx.py)
        r=bpy.data.objects.new(o.name+'_rim',o.data); s.col.objects.link(r); r.parent=s.arm
        md=r.modifiers.new('arm','ARMATURE'); md.object=s.arm; toon.shell(r,s.ot+extra,s.rimc)
    def arm_mesh(s,B,D,sd,g,gaunt):
        J=s.J;M=s.M;c=s.c; x0=J['sh'].x-.035; xe=J['sh'].x+J['ua']; xw=xe+J['fa']; z=J['sh'].z; bl=lambda x:(lambda t:t*t*(3-2*t))(min(max((x-xe+.075)/.15,0),1)); W=lambda x:{'fa'+sd:bl(x),'ua'+sd:1-bl(x)}
        prof=[(x0-.03,.030),(x0-.02,.052),(x0+.005,.068),(x0+.05,.076),(x0+.15,.074),(xe-.075,.072),(xe-.05,.070),(xe-.025,.068),(xe,.067),(xe+.025,.068),(xe+.05,.070)]
        slim=1.0 if gaunt or c.get('round') else .70 if s.kind in('hero','woman','man') else .82; prof=[(x,r*(slim+(1-slim)*.55*max(0,1-(x-x0)/.14))) for x,r in prof]
        if gaunt:
            f0=[(xe-.06,.056),(xe-.02,.062),(xe,.063),(xe+.03,.066),(xe+.07,.072),(xe+.13,.071),(xw-.03,.064),(xw+.004,.058)]
            v,f=loft([sring((g*x,0,z),r,r,(0,1,0),(0,0,1),18) for x,r in f0]); B.add(v,f,M['skin'],[W(x) for x,_ in f0 for _ in range(18)])
            rr=[sring((g*x,0,z),r*1.05,r*1.05,(0,1,0),(0,0,1),18) for x,r in prof]; jag=sring((g*(xe+.062),0,z),.076,.076,(0,1,0),(0,0,1),18)
            for j,p in enumerate(jag): p.x+=g*(.036 if j%3==0 else -.012 if j%3==1 else .006)
            rr.append(jag); v,f=loft(rr); B.add(v,f,M['top'],[W(abs(p.x)) for p in v])
        else:
            rs=[(xe+.13,.071*slim),(xw-.030,.070*slim),(xw-.006,.068*slim),(xw,.044)]; pr=prof+rs; v,f=loft([sring((g*x,0,z),r,r,(0,1,0),(0,0,1),18) for x,r in pr]); B.add(v,f,M['top'],[W(x) for x,_ in pr for _ in range(18)])
            if c['cut']=='tunic':
                teal=T('teal','#235F61','#A8A0B8'); q=.0655; v,f=loft([sring((g*x,0,z),r,r,(0,1,0),(0,0,1),24) for x,r in ((xw-.058,q-.004),(xw-.056,q),(xw+.002,q),(xw+.004,q-.004))]); B.add(v,f,teal,'fa'+sd)
                for a,b,c_ in ((xw-.076,xw-.058,'#DBC59B'),(xw-.058,xw-.049,'#1E4F58'),(xw-.049,xw-.030,'#55AC95'),(xw-.006,xw+.0025,'#7C968C')): v,f=loft([sring((g*x,0,z),q+.0014,q+.0014,(0,1,0),(0,0,1),24) for x in (a,b)]); D.add(v,f,emit('cuf_'+c_[1:],c_),'fa'+sd)
        Sl=lambda u,x:(V((g*x,math.cos(R(u))*.0735*slim,z+math.sin(R(u))*.0735*slim)),V((0,math.cos(R(u)),math.sin(R(u)))))
        k=1.05 if gaunt else 1
        if gaunt: Sl=lambda u,x:(V((g*x,math.cos(R(u))*.0775,z+math.sin(R(u))*.0775)),V((0,math.cos(R(u)),math.sin(R(u)))))
        if s.kind=='kid':
            u0=140 if g<0 else 220; pts=[(u0,x0+.05+.019*i) for i in range(11)]; v,f=ribbon(Sl,pts,.011,.002); D.add(v,f,emit('kidhl','#FCE7A2'),[q for (_,x) in pts for q in [W(x)]*2])
        if not c.get('round'):
            for a0,a1,xa,xb in((200,262,-.02,.035),(-20,-75,-.02,.03),(195,235,-.14,-.115),(212,255,.03,.05)):
                pts=[(a0+(a1-a0)*i/7,xe+xa+(xb-xa)*i/7+.012*math.sin(i/7*math.pi)) for i in range(8)]; v,f=ribbon(Sl,pts,.0055,.002); D.add(v,f,M['line'],[q for (_,x) in pts for q in [W(x)]*2])
    def leg_mesh(s,B,D,sd,g):
        J=s.J;M=s.M; hz=J['hip'].z; kz=hz-J['th']; az=J['ank']; hx=J['hip'].x*g; r0=.057 if s.c.get('round') else .050; bl=lambda q:(lambda t:t*t*(3-2*t))(min(max((kz+.035-q)/.07,0),1)); W=lambda q:{'sn'+sd:bl(q),'th'+sd:1-bl(q)}
        pr=[(hz+.03,.040),(hz+.015,.056),(hz-.03,r0+.004),(kz+.05,r0-.003),(kz+.02,r0-.004),(kz,r0-.004),(kz-.02,r0-.004),(kz-.05,r0-.004),(az+.05,r0-.006),(az+.012,r0-.004),(az,r0-.014)]
        v,f=loft([sring((hx,0,q),r,r,(1,0,0),(0,1,0),16) for q,r in pr]); B.add(v,f,M['leg'],[W(q) for q,_ in pr for _ in range(16)])
        Lg=lambda u,q:(V((hx+math.sin(R(u))*(r0-.0025),-math.cos(R(u))*(r0-.0025),q)),V((math.sin(R(u)),-math.cos(R(u)),0)))
        if not s.c.get('round'):
            for u in (g*62,g*-62): pts=[(u,hz-.06-i*.045) for i in range(15)]; v,f=ribbon(Lg,pts,.0055,.002); D.add(v,f,M['hl'],[q_ for (_,q) in pts for q_ in [W(q)]*2])
        old=s.c['cut']=='tunic'; ft='ft'+sd
        P=[(.062,.012,.060),(.058,.042,.092),(.02,.056,.097),(-.05,.056,.084),(-.12,.058,.066),(-.175,.052,.052),(-.207,.030,.036)] if not old else [(.070,.012,.055),(.064,.050,.095),(.02,.064,.115),(-.05,.070,.112),(-.12,.072,.095),(-.170,.060,.072),(-.200,.034,.050)]
        fs=s.c.get('fs',1); P=[(yy*fs,hw*fs,tz*fs) for yy,hw,tz in P]; b0=.012 if not old else .034; sh=[]
        for yy,hw,tz in P: sh.append([V((hx+qx*hw,yy,b0+max(0,qz)*(tz-b0))) for qx,qz in [(math.copysign(abs(math.cos(2*math.pi*j/16))**.8,math.cos(2*math.pi*j/16)),math.sin(2*math.pi*j/16)) for j in range(16)]])
        v,f=loft(sh); B.add(v,f,M['shoe'],ft)
        ring=lambda zz,k,w=.060,l=.143:[V((hx+math.sin(t)*(w*k*fs),-.070*fs-math.cos(t)*l*k*fs,zz*fs)) for t in [2*math.pi*j/22 for j in range(22)]]
        if old:
            sole=T('slipsole','#D9AE6A','#B898A0'); v,f=loft([ring(.0,.98,.074,.146),ring(.003,1,.074,.146),ring(.036,1,.074,.146),ring(.040,.94,.074,.146)]); B.add(v,f,sole,ft)
            for yy in(-.045,-.095): D.add(*loft([[V((hx+math.cos(a)*(.0725 if yy>-.06 else .074),yy+o,.034+math.sin(a)*((.117 if yy>-.06 else .108)-.034)+.002)) for a in [math.pi*j/12 for j in range(13)]] for o in(-.005,.005)],cap=False),M['mark'],ft)
        else:
            v,f=loft([ring(0,.96),ring(.004,1),ring(.018,1),ring(.022,.95)]); B.add(v,f,M['shoe'],ft); lc=T('shoelace','#BDB8BC','#A098B8')
            for q in(1,-1):
                v,f=box((hx+q*.044*fs,-.150*fs,.036*fs),(.016*fs,.036*fs,.020*fs)); D.add(v,f,M['mark'],ft)
                for yy,zz in((-.035,.074),(-.062,.066),(-.089,.058)): v,f=box((hx+q*.047*fs,yy*fs,zz*fs),(.014*fs,.017*fs,.008*fs)); D.add(v,f,lc,ft)
            if s.c.get('round'): v,f=box((hx,-.10,.076),(.05,.085,.010)); D.add(v,f,M['mark'],ft)
    def costume(s,B,D):
        c=s.c;M=s.M; To=s.torsoS; cut=c['cut']; tw=lambda path:[w for (_,z) in path for w in [s.tw(z)]*2]
        rib=lambda path,w,mat,off=.003: D.add(*ribbon(To,path,w,off),mat,tw(path)); L=lambda a,b,n=9:[(a[0]+(b[0]-a[0])*i/(n-1),a[1]+(b[1]-a[1])*i/(n-1)) for i in range(n)]
        if cut in('hoodie','crowd','zip'):
            x=.034
            if 'str' in M and cut!='zip':
                for g,ln in((1,.150),(-1,.165)):
                    if cut=='hoodie': p0,p1,p2=(s.front(g*x_,z_) for x_,z_ in((.038,1.172),(.034,1.10),(.046,1.172-ln-.02))); q=[p0[0]+p0[1]*.010,p1[0]+p1[1]*.012,p2[0]+p2[1]*.012]; [D.add(*loft(tube(tuple(u_),tuple(w_),[(0,.0055),(1,.0055)],8)),M['str'],'chest') for u_,w_ in zip(q,q[1:])]; e_=(q[2]-q[1]).normalized(); D.add(*loft(tube(tuple(q[2]),tuple(q[2]+e_*.022),[(0,.0078),(1,.0078)],8)),M['str'],'chest')
                    else: v,f=loft(tube(tuple(To(g*13,1.218)[0]+V((0,-.012,0))),tuple(To(g*15,1.220-ln)[0]+V((0,-.012,0))),[(0,.0055),(.85,.0055),(.86,.0082),(1,.0082)],8)); D.add(v,f,M['str'],'chest')
            if cut=='zip': rib(L((6,1.24),(-10,.80),10),.012,M['str'])
            if cut in('crowd','zip'): rib(L((-26,.845),(26,.845)),.010,M['line'])
        if cut=='hoodie':
            for g in(1,-1): rib(L((g*30,.895),(g*44,.800)),.0060,M['line']); D.add(*ribbon(s.front,[(g*(.070-.032*i/8),1.282-.110*i/8) for i in range(9)],.0072,.0035),M['line'],'chest'); rib(L((g*48,1.14),(g*78,1.00)),.0060,M['line']); rib(L((g*150,1.15),(g*118,1.02)),.0060,M['line']); rib(L((g*44,.800),(g*46,.775),4),.0060,M['line'])
            rib(L((-30,.895),(30,.895)),.0060,M['line']); rib([(u,.785) for u in range(120,241,10)],.0055,M['line'])
        if cut=='chevron':
            teal=emit('kidteal','#2F7488'); og=emit('kidhem','#D98A3C'); a_=.17*c['w']; ux=lambda x:math.degrees(math.asin(max(-1,min(1,math.copysign(abs(x/a_)**(1/.74),x)))))
            rib([(ux(.0085*i),1.150+.0068*abs(i)) for i in range(-10,11)],.025,teal,.006)
            rib([(u,.752) for u in range(-180,181,5)],.050,og,.0060); rib([(u,.779) for u in range(-180,181,5)],.0055,M['line'],.0065)
            zg=[(-.017,1.045),(.068,1.030),(.043,.968),(.085,.973),(-.026,.892),(.017,.970),(-.020,.970)]; q=[To(ux(x),z) for x,z in zg]; D.add([p_+n_*.007 for p_,n_ in q],[[0,1,2,6],[2,3,5],[3,4,5],[2,5,6]],emit('kidbolt','#FBE38C'),[s.tw(z) for _,z in zg])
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
            if s.kind=='hero':   # the hat is one flat drawing, it only tilts together with the head
                H=json.load(open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'hero_hat.json'))); PL=lambda k,dep,col: s.plate(D,H[k],dep,emit('hat_'+k,col),'bb')
                PL('black',1.11,'#120F17'); PL('dome',1.125,'#C81623'); PL('dome_dark',1.135,'#7C122D'); PL('light',1.135,'#DE343B'); PL('cuff',1.125,'#9A101B'); PL('cuff_dark',1.135,'#70112A'); PL('pompom',1.125,'#C81623')
                cl=sorted((u,w) for u,w in H['cuff'] if w>.02 and abs(u)<1.09); us=[-.98+1.96*i/28 for i in range(29)]; cw=lambda u:float(np.interp(u,[q[0] for q in cl],[q[1] for q in cl])); lo=[(u,min(cw(u)+.17,math.sqrt(max(0,.985**2-u*u)))) for u in us]; lo=[(u,w) for u,w in lo if w>cw(u)-.03]; s.plate(D,[(u,cw(u)-.04) for u,_ in lo[::-1]]+lo,1.02,emit('hat_shade','#17131E'),'bb')   # shadow of the hat on the forehead
                for i,u in enumerate((-1.0,-.78,-.57,-.365,-.145,.06,.285,.50,.71,.92)): t=.055+.02*(i%3); s.plate(D,[(u-.004,-.235+.1*u*u*.4-t*.3),(u+.010,-.20-.02*(i%2)),(u+.012,-.07),(u+.002,.0+.02*(i%3)),(u-.010,-.08)],1.145,emit('hat_rib','#5E0B17'),'bb')
            else:
                m=tilt(-7); hm=T(s.name+'_hat',c['hatc'],'#C08AA6',0,thr=-.10); hd=T(s.name+'_cuff',c['hatd'],'#B884A8',thr=-.10); dome=[(z,math.sqrt(max(1-(z/.232)**2,0))*.219) for z in (.03,.06,.09,.12,.15,.175,.195,.212,.224,.231)]; add(B,[circ(z,r,36,m) for z,r in dome],hm)
                add(B,[circ(z,r,36,m) for z,r in((-.040,.204),(-.050,.216),(-.040,.230),(-.010,.235),(.035,.231),(.060,.222),(.064,.205))],hd); add(D,[circ(z,r,36,m) for z,r in((.0615,.2180),(.0650,.2275),(.0720,.2275),(.0755,.2160))],emit('hat_seam','#120E18'))
            if s.kind=='hero':   # earbud: flat drawing with its own thick outline, slides along the edge of the face
                ci=lambda x,y,r,t0,t1,n=14:[(x+r*math.cos(math.radians(t0+(t1-t0)*i/n)),y+r*math.sin(math.radians(t0+(t1-t0)*i/n))) for i in range(n+1)]
                bud=lambda g:[(-.118-g,-.105-g),(.118+g,-.075-g)]+ci(0,.0,.118+g,0,180); stem=lambda g:[(-.058-g,.155-g),(.058+g,.155-g)]+ci(0,.31,.058+g,0,180,10)
                for g,b_ in((1,'erL'),(-1,'erR')):
                    for sh in(bud,stem): s.plate(B,sh(.066),1.075,emit('hat_black','#120F17'),b_); s.plate(B,sh(0),1.09,emit('earbud','#F8F3EA'),b_)
        elif h=='spikes':
            q=lambda L,ox=283,oy=390,r=232:[((x-ox)/r,(y-oy)/r) for x,y in L]; PL=s.plate; bk=emit('rv_black','#120E1A')
            PL(B,q([(44,268),(122,198),(76,150),(233,156),(292,54),(343,122),(509,58),(478,150),(584,157),(470,284),(455,336),(418,364),(392,312),(345,296),(62,352),(48,320)]),1.02,bk,'bb')
            PL(B,q([(88,292),(146,192),(126,168),(243,172),(290,108),(330,158),(480,94),(447,188),(546,184),(474,284),(345,240)]),1.035,emit('rv_hair','#7A45DA'),'bb')
            PL(B,q([(92,290),(148,190),(300,160),(480,94),(382,206),(330,176),(206,212)]),1.045,emit('rv_hair_l','#B67CF6'),'bb'); PL(B,q([(206,212),(330,176),(382,206),(345,236),(210,268),(120,290)]),1.045,emit('rv_hair_m','#8B55E6'),'bb')
            PL(B,q([(62,304),(345,240),(476,284),(456,336),(343,293),(62,352)]),1.055,emit('rv_band_d','#7F9BDC'),'bb'); PL(B,q([(62,316),(345,252),(470,297),(461,322),(343,280),(62,341)]),1.065,emit('rv_band','#9DEBFA'),'bb')
            ci=lambda x,y,r:[(x+r*math.cos(2*math.pi*k/22),y+r*math.sin(2*math.pi*k/22)) for k in range(22)]; PL(B,q(ci(456,413,29)),1.03,bk,'erL'); PL(B,q(ci(456,413,20)),1.045,emit('rv_ear','#8FEBFB'),'erL')
            PL(B,q([(327,338),(338,342),(306,489),(292,485)]),1.05,emit('rv_scar','#8696C4'),'fac')
        elif h=='helmet':   # one flat drawing measured from the original; it only tilts with the head, the badge slides with the face
            H=json.load(open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'kid_head.json'))); H={k:([-1*v[0]*-1,-v[1]] if not isinstance(v[0],list) else [[a,-b] for a,b in v]) for k,v in H.items()}; PL=lambda k,dep,mat,bone='bb': s.plate(D,H[k],dep,mat,bone); PH=lambda k,dep,mat:PL(k,dep,mat,'erR'); bk=emit('kid_bk','#17131F'); cd=emit('kid_hd','#33859A'); ci=lambda x,y,r,m=24:[(x+r*math.cos(2*math.pi*k/m),y+r*math.sin(2*math.pi*k/m)) for k in range(m)]
            PH('black',1.11,bk); PH('dome',1.12,emit('kid_h','#54D3DC')); PH('dark',1.13,cd); PH('seam1',1.128,cd); PH('seam2',1.128,cd); PH('brim',1.12,emit('kid_br','#2F7488')); PH('brim_l',1.13,emit('kid_brl','#5FAFBE')); hl=emit('kid_hshine','#ABEBE8'); PH('hl',1.132,hl); PH('hl2',1.132,hl)
            st=emit('kid_st','#41405A'); wd=emit('kid_dot','#F6EFDF')
            for k in 'LR': PL('strap'+k+'b',1.03,bk); PL('strap'+k,1.04,st); s.plate(D,ci(*H['dot'+k],.075),1.05,bk,'bb'); s.plate(D,ci(*H['dot'+k],.050),1.06,wd,'bb')
            x,y=0,-.632; s.plate(D,ci(x,y,.322,32),1.15,emit('kid_br','#2F7488'),'erL'); s.plate(D,ci(x,y,.272,32),1.16,emit('kid_badge','#F6F0DA'),'erL')
            s.plate(D,[(x+q*math.sin(math.pi*j/5+.12),y-q*math.cos(math.pi*j/5+.12)) for j in range(10) for q in [.225 if j%2==0 else .098]],1.17,emit('kid_star','#E59A32'),'erL')
        elif h=='tufts':
            wv=emit('old_whsh','#BCB1D4'); wc=emit('old_wh','#F6F0DC'); rr=s.r0*hs; th,ro=R(12.5),R(9); XR=V((math.cos(ro),0,math.sin(ro)))
            def pic(q,sheet=False):   # point of the drawing -> head space (unit ball), camera turn and roll undone
                u,v=(q[0]-603)/285,(302-q[1])/285; u,v=u*math.cos(ro)+v*math.sin(ro),-u*math.sin(ro)+v*math.cos(ro)
                if sheet: x=(u-(.57+3.05*.88)*math.sin(th))/(math.cos(th)+3.05*math.sin(th)); return x,.57+3.05*(x+.88),v
                w=math.sqrt(max(.02,1-u*u-v*v)); return u*math.cos(th)-w*math.sin(th),w*math.cos(th)+u*math.sin(th),v
            TF=[(395,441),(387,200),(330,215),(270,215),(225,195),(200,172),(215,215),(222,245),(206,240),(222,280),(238,318),(215,312),(240,360),(280,405),(335,435)]
            TC=[(383,392),(379,214),(325,228),(268,228),(232,212),(243,250),(250,276),(238,272),(262,318),(256,330),(300,372),(346,404),(342,366)]
            def shf(q): u,v=(q[0]-603)/285,(302-q[1])/285; return u*math.cos(ro)+v*math.sin(ro),-u*math.sin(ro)+v*math.cos(ro)
            WR=[(262,302),(300,312),(355,308),(355,313),(300,318),(262,308)]
            for g in(1,-1):   # side whiskers: a flat sheet each, turned to the camera by tufts()
                for L,mt,y0,y1 in((TF,wv,-.006,.006),(TC,wc,-.0085,-.007),(WR,emit('old_whl','#DAD3D6'),-.0100,-.0088)):
                    nP=len(L); P3=[s.H0+V((-g*x*rr,off,v*rr)) for off in(y0,y1) for x,v in map(shf,L)]
                    (B if mt is wv else D).add(P3,[list(range(nP))[::-1],[nP+j for j in range(nP)]]+[[j,(j+1)%nP,nP+(j+1)%nP,nP+j] for j in range(nP)],mt,'erL' if g>0 else 'erR',False)
            def flat(pts,th,mat,bone,g=1,o0=0,B=B): # raised patch on the face
                q=[pic(z) for z in pts]; k=len(q); f3=lambda h:[s.H0+V((-g*x,-w,v))*(rr+h) if 0 else s.H0+V((-g*x*(rr+h),-w*(rr+h),v*(rr+h))) for x,w,v in q]; B.add(f3(o0)+f3(o0+th),[list(range(k)),[k+j for j in range(k)][::-1]]+[[j,(j+1)%k,k+(j+1)%k,k+j] for j in range(k)],mat,bone,False)
            for g in(1,-1):
                bn='brL' if g>0 else 'brR'
                flat([(410,232),(440,215),(505,190),(570,178),(632,188),(610,228),(550,235),(480,250),(425,262),(440,245)],.012,wv,bn,g); flat([(422,230),(447,217),(507,193),(570,181),(626,190),(617,209),(555,217),(500,230),(462,236)],.0012,wc,bn,g,.012,D)
            for L,C in(([(662,378),(630,375),(595,392),(560,415),(527,408),(535,425),(525,428),(548,448),(600,440),(640,420),(662,400)],[(659,382),(630,379),(597,396),(562,419),(536,413),(545,425),(585,424),(630,404),(659,393)]),([(669,383),(705,372),(745,388),(782,378),(768,398),(780,405),(755,416),(715,416),(669,403)],[(673,386),(705,376),(745,392),(772,384),(760,398),(715,400),(673,394)])):
                flat(L,.013,wv,'mth',-1); flat(C,.0012,wc,'mth',-1,.013,D)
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
            for shp in('fist','open','point','grip')+(('stop',) if s.kind=='hero' else ()):
                p=Part(); mat=s.M['skin']
                if shp=='stop':   # the drawn mitten of the "stop" sign, seen from its edge
                    q=lambda x,y:((585-y)/2538,(x-1420)/2538); L=[q(*a) for a in((1340,560),(1285,440),(1290,380),(1312,300),(1340,230),(1380,150),(1420,110),(1470,105),(1490,150),(1520,185),(1555,200),(1560,240),(1540,290),(1520,340),(1520,380),(1505,470),(1490,540),(1440,592),(1380,592))]; n_=len(L)
                    p.add([P(a,b,c_) for b,e_ in((-.026,.97),(-.018,1),(.018,1),(.026,.97)) for a,c_ in((.10+(a-.10)*e_,c_*e_) for a,c_ in L)],[list(range(n_))[::-1],[3*n_+j for j in range(n_)]]+[[i*n_+j,i*n_+(j+1)%n_,(i+1)*n_+(j+1)%n_,(i+1)*n_+j] for i in range(3) for j in range(n_)],mat,'ha'+sd)
                    li=emit('hero_hl2','#6A6780')
                    for W_ in(((1455,170),(1415,200),(1385,245),(1360,300),(1340,370),(1340,415),(1365,437),(1395,425),(1405,395),(1420,370),(1480,360),(1492,335),(1480,315),(1440,310),(1395,320),(1365,340)),((1385,265),(1420,245),(1470,235),(1495,255),(1490,285),(1440,290)),((1415,425),(1420,390),(1450,372))):
                        for g_ in(1,-1):
                            r_=[]; 
                            for i,(x,y) in enumerate(W_):
                                a_,b_=W_[max(0,i-1)],W_[min(len(W_)-1,i+1)]; dx,dy=b_[0]-a_[0],b_[1]-a_[1]; l=math.hypot(dx,dy); r_+=[P(*(lambda z:(z[0],g_*.0285,z[1]))(q(x-dy/l*3.2,y+dx/l*3.2))),P(*(lambda z:(z[0],g_*.0285,z[1]))(q(x+dy/l*3.2,y-dx/l*3.2)))]
                            p.add(r_,[[2*i,2*i+1,2*i+3,2*i+2] for i in range(len(W_)-1)],li,'ha'+sd,False)
                    s.hand_obj(p,sd,shp,sm); continue
                cap=lambda A,B_,r,q=4:p.add(*loft(tube(A,B_,round_prof((V(B_)-V(A)).length,r,q),10)),mat,'ha'+sd)
                p.add(*box(P(.055*k,0,0),(.100*k,.100*k,.066*k),bev=.024),mat,'ha'+sd); p.add(*loft(tube(P(-.02,0,0),P(.03,0,0),[(0,.044*k),(1,.046*k)],14)),mat,'ha'+sd)
                for i in range(4):
                    y=(.036-.0245*i)*k; ln=(.070,.080,.074,.058)[i]*k; rr=.0160*k
                    if shp=='open' or (shp=='point' and i==0): cap(P(.085*k,y,.006),P(.100*k+ln*(1.55 if shp=='point' else 1),y*(1.25 if shp=='open' else 1),.004),rr*(1.12 if shp=='point' else 1))
                    elif shp=='grip': cap(P(.088*k,y,.012),P(.128*k,y,-.016),rr); cap(P(.128*k,y,-.012),P(.112*k,y,-.058*k),rr)
                    else: cap(P(.088*k,y,.022*k),P(.112*k,y,-.012),rr*1.12); cap(P(.110*k,y,-.012),P(.070*k,y,-.040*k),rr*1.05)
                if shp=='open': cap(P(.03,.040,-.006),P(.085*k,.092*k,-.012),.0175*k)
                elif shp=='grip': cap(P(.03,.040,-.012),P(.095*k,.060*k,-.055*k),.0175*k)
                else: cap(P(.03,.045,-.018),P(.098*k,.030*k,-.050*k),.0175*k)
                s.hand_obj(p,sd,shp,sm)
    def hand_obj(s,p,sd,shp,sm):
        o=p.build(f'{s.name}_hand{sd}_{shp}',s.arm,s.col); obs=[o]
        if sm: toon.outline(o,s.ot)
        else:
            toon.outline(o,.0019,HL if s.kind!='old' else '#7C7690'); d=bpy.data.objects.new(o.name+'_o',o.data); s.col.objects.link(d); d.parent=s.arm
            md=d.modifiers.new('arm','ARMATURE'); md.object=s.arm; toon.shell(d,.0085,'#0E0D18'); obs.append(d)
        s.H[(sd,shp)]=obs
    # ---------- face
    def kid_eyes(s,n,N2=24):
        r=s.r0*s.c['hs']; L0=[(290,400),(330,390),(395,403),(438,438),(420,470),(380,500),(350,495),(315,455),(295,420)]; R0=[(165,375),(237,385),(230,420),(205,460),(165,485),(135,475),(100,435),(110,400),(135,382)]; t=R(5)
        def rs(P):
            d=[0]; m=len(P)
            for a in range(m): d.append(d[-1]+math.dist(P[a],P[(a+1)%m]))
            o=[]
            for a in range(N2):
                q=d[-1]*a/N2; e=max(k for k in range(m) if d[k]<=q+1e-9); w=(q-d[e])/(d[e+1]-d[e]); A_,B_=P[e],P[(e+1)%m]; o.append((A_[0]+(B_[0]-A_[0])*w,A_[1]+(B_[1]-A_[1])*w))
            return o
        for sd,sg,P in(('L',1,L0),('R',-1,R0)):
            cx,cy=sum(x for x,_ in P)/len(P),sum(y for _,y in P)/len(P); P=rs([((x-cx)/258*math.cos(t)-(cy-y)/258*math.sin(t),(x-cx)/258*math.sin(t)+(cy-y)/258*math.cos(t)) for x,y in P]); fl=[(.25*math.cos(2*math.pi*k/N2),(-.105 if math.sin(2*math.pi*k/N2)<0 else .01)*abs(math.sin(2*math.pi*k/N2))+.02*sg*math.cos(2*math.pi*k/N2)) for k in range(N2)]
            ln=lambda cv:[(x*1.0,(.018 if k<N2//2 else -.018)+cv*(1-(x/.25)**2)) for k,x in enumerate([.25*math.cos(2*math.pi*k/N2) for k in range(N2)])]; sq=lambda k,j=1:[(x*j,y*k) for x,y in P]
            sets=dict(calm=P,open=P,wide=sq(1.1,1.04),half=fl,angry=P,sad=P,closed=ln(-.05),happy=ln(.09),squeeze=ln(0),blink=ln(-.03)); pos=lambda Q:[s.H0+V(((x+sg*.39)*r,-1.03*r,(y-.215)*r)) for x,y in Q+[(sum(q[0] for q in Q)/N2,sum(q[1] for q in Q)/N2)]]
            p=Part(); p.add(pos(P),[[N2,k,(k+1)%N2] for k in range(N2)],emit(n+'_eye',s.c['eye']),'ey'+sd,False); o=p.build(f'{n}_eye{sd}',s.arm,s.col,recalc=False); o.shape_key_add(name='Basis')
            for kk,Q in sets.items():
                if kk!='calm':
                    sk=o.shape_key_add(name=kk)
                    for i,q in enumerate(pos(Q)): sk.data[i].co=q
            s.Fc['eye'+sd]=o
    def face(s):
        c=s.c; s.Fc={}; n=s.name; rnd=c.get('round'); K=12; N=2*K
        def eye(sg,pr,q=1.0,dx=0,dz=0):
            if pr[0]=='arc': _,w,t,cv=pr; up=[(x,t+cv*(1-(x/w)**2)*-1+cv*.5*1) for x in [w*(-1+2*i/(K-1)) for i in range(K)]]; lo=[(x,z-2*t) for x,z in up[::-1]]; pts=up+lo
            elif pr[0]=='chev':
                _,w,h_,t=pr; co=[(-w,h_+t),(w,0),(-w,-h_-t),(-w,-h_+t),(w-3.2*t,0),(-w,h_-t)]; pts=[]
                for i in range(6): a,b=co[i],co[(i+1)%6]; pts+=[(a[0]+(b[0]-a[0])*j/4,a[1]+(b[1]-a[1])*j/4) for j in range(4)]
                pts=[(-x*sg*1,z) for x,z in pts]
            else:
                w,bt,bb,sl=pr; w*=q; hr_=s.kind in('hero','old') and bt<.012; xs=[w*math.sin(math.pi/2*(-1+2*i/(K-1))) for i in range(K)]; f_=lambda x:math.sqrt(max(0,1-(x/w)**2)); pts=[(x,sl*x*sg+bt*q*f_(x)) for x in xs]+[(x,sl*x*sg-bb*q*(f_(x) if not hr_ else 1.10*(1-abs(x/w-(.08*sg))**1.75/(1+.08)**1.75))) for x in xs[::-1]]
            return [(x+dx,z+dz) for x,z in pts]
        def make(nm,sets,cx,cz,mat,off,base,bone='mth'):
            def pos(pts): return [s.hp(cx+x,cz+z,off) for x,z in pts]+[s.hp(cx+sum(p[0] for p in pts)/len(pts),cz+sum(p[1] for p in pts)/len(pts),off)]
            p=Part(); v=pos(sets[base]); k=len(v)-1; p.add(v,[[k,j,(j+1)%k] for j in range(k)],mat,bone,False); o=p.build(nm,s.arm,s.col,recalc=False); o.shape_key_add(name='Basis')
            for kk,pts in sets.items():
                if kk!=base:
                    sk=o.shape_key_add(name=kk)
                    for i,q in enumerate(pos(pts)): sk.data[i].co=q
            return o
        riv=s.kind=='rival'
        if riv:
            N2=24; r=s.r0*c['hs']; o0,o1,rr=283,390,232
            def rs(L):   # polygon -> N2 points of even spacing, starting at the first corner
                d=[0]; m=len(L)
                for a in range(m): d.append(d[-1]+math.dist(L[a],L[(a+1)%m]))
                o=[]
                for a in range(N2):
                    t=d[-1]*a/N2; e=max(k for k in range(m) if d[k]<=t+1e-9); w=(t-d[e])/(d[e+1]-d[e]); A_,B_=L[e],L[(e+1)%m]; o.append((A_[0]+(B_[0]-A_[0])*w,A_[1]+(B_[1]-A_[1])*w))
                return o
            def mk(nm,sets,dep,mat,bone,base='angry'):
                pos=lambda L:(lambda q:[s.H0+V(((x-o0)/rr*r,-dep*r,-(y-o1)/rr*r)) for x,y in q+[(sum(a[0] for a in q)/N2,sum(a[1] for a in q)/N2)]])(rs(L)); p=Part(); p.add(pos(sets[base]),[[N2,k,(k+1)%N2] for k in range(N2)],mat,bone,False); o=p.build(nm,s.arm,s.col,recalc=False); o.shape_key_add(name='Basis')
                for kk,L in sets.items():
                    if kk!=base:
                        sk=o.shape_key_add(name=kk)
                        for a,q in enumerate(pos(L)): sk.data[a].co=q
                return o
            ell=lambda x,y,a,b:[(x+a*math.cos(2*math.pi*k/N2),y+b*math.sin(2*math.pi*k/N2)) for k in range(N2)]; sq=lambda L,k:(lambda cy:[(x,cy+(y-cy)*k) for x,y in L])(sum(y for _,y in L)/len(L)); nil=lambda x,y:ell(x,y,.05,.05)
            el=[(50,364),(166,408),(136,425),(86,428),(62,402)]; er=[(208,406),(330,349),(306,410),(241,421),(226,416)]; rc=lambda x0,y0,x1,y1,t=0:[(x0,y0),(x1,y0-t),(x1,y1-t),(x0,y1)]
            Ek=('calm','open','wide','half','angry','sad','closed','happy','squeeze','blink')
            es=lambda L,cx,cy,sl:{k:(ell(cx,cy-6,33,35) if k=='wide' else sq(L,1.18) if k=='open' else sq(L,.62) if k=='half' else [(cx-46,cy-sl*30),(cx+46,cy+sl*30),(cx+46,cy+sl*30+7),(cx-46,cy-sl*30+7)] if k in('closed','squeeze','blink','happy') else L) for k in Ek}
            EM=emit(n+'_eye','#C9FBEE'); BKm=emit('rv_black','#120E1A'); IR=emit(n+'_iris','#9A94E4')
            s.Fc['eyeL']=mk(n+'_eyeL',es(el,105,400,.8),1.035,EM,'eyL'); s.Fc['eyeR']=mk(n+'_eyeR',es(er,268,392,-.8),1.035,EM,'eyR')
            for sd,x,y in(('L',103,406),('R',251,403)): s.Fc['eyeI'+sd]=mk(n+'_iris'+sd,{k:(ell(x+4,y-14,11,12) if k=='wide' else nil(x,y) if k in('closed','squeeze','blink','happy') else ell(x,y,9.5,16*(.55 if k=='half' else 1))) for k in Ek},1.045,BKm if 0 else IR,'ey'+sd)
            bl=[(44,342),(60,340),(180,398),(176,414),(150,408),(52,370)]; br=[(188,400),(320,336),(336,336),(332,356),(212,412),(190,414)]
            up=lambda L,d:[(x,y-d) for x,y in L]
            s.Fc['eyeBL']=mk(n+'_browL',{k:(up([(60,352),(150,340),(152,352),(62,364)],14) if k=='wide' else bl) for k in Ek},1.055,BKm,'brL'); s.Fc['eyeBR']=mk(n+'_browR',{k:(up([(212,342),(300,350),(300,362),(212,354)],14) if k=='wide' else br) for k in Ek},1.055,BKm,'brR')
            cm=lambda a,b,d=0,t=0:rc(192-a,497-b+d,192+a,497+b+d,t)
            MS=dict(line=(62,6,0,8),smirk=(62,7,0,14),smile=(60,8,0,0),frown=(60,7,0,4),open=(56,26,10,4),oh=(28,30,12,0),grit=(67,13,0,2),yell=(66,42,16,6),talk=(58,20,6,6)); ops={'yell','talk','open','oh'}
            s.Fc['mouthO']=mk(n+'_mouthO',{k:cm(a+13,b+13,d,t) for k,(a,b,d,t) in MS.items()},1.03,BKm,'mth','grit'); s.Fc['mouthA']=mk(n+'_mouthA',{k:cm(a,b,d,t) for k,(a,b,d,t) in MS.items()},1.04,emit(n+'_mouth','#C9FBEE'),'mth','grit')
            s.Fc['mouthB']=mk(n+'_mouthB',{k:cm(a-11,b-11,d,t) if k in ops else nil(192,497) for k,(a,b,d,t) in MS.items()},1.05,emit(n+'_mouthin','#17111C'),'mth','grit'); s.Fc['mouthC']=mk(n+'_mouthC',{k:cm(a-24,8,d+b-20,t) if k in('yell','talk') else nil(192,497) for k,(a,b,d,t) in MS.items()},1.055,emit(n+'_tongue','#7B4FC0'),'mth','grit')
            return
        ex,ez={'hero':(.070,-.070),'rival':(.076,-.004),'kid':(.066,-.062),'old':(.079,.018)}.get(s.kind,(.060,.010) if rnd else (.064,-.045))
        E=dict(EYES)
        if rnd: E['calm']=(.030,.026,.026,0); E['open']=(.032,.030,.030,0)
        if s.kind=='hero': E['calm']=(.055,.003,.036,.16); E['open']=(.050,.010,.036,.12); E['half']=(.050,.001,.018,.14); E['angry']=(.052,.003,.034,.34); E['wide']=(.040,.016,.034,-.20)
        if s.kind=='kid': E['calm']=(.046,.012,.036,-.22); E['open']=E['calm']; E['wide']=(.048,.030,.040,-.1); E['sad']=(.046,.004,.030,-.35)
        if s.kind=='old': E['calm']=(.063,.002,.043,-.13); E['open']=(.063,.006,.046,-.10); E['half']=(.063,.002,.022,-.13); E['closed']=E['blink']=('arc',.062,.0034,.010)
        if riv: E['wide']=(.040,.040,.040,0); E['angry']=(.053,.004,.031,.44)
        if s.kind=='kid': s.kid_eyes(n)
        else:
            for sg,sd in((1,'L'),(-1,'R')): s.Fc['eye'+sd]=make(f'{n}_eye{sd}',{k:eye(sg,p) for k,p in E.items()},sg*ex,ez,emit(n+'_eye',c['eye']),.004,'calm','ey'+sd)
        if riv or rnd:   # iris
            z0={'closed','happy','squeeze','blink'}
            for sg,sd in((1,'L'),(-1,'R')):
                ir={k:eye(sg,((.0165,.0215,.0215,0) if riv else (.0115,.014,.014,0)) if k not in z0 else (.0004,.0004,.0004,0),1,dx=(.004*-sg if riv else .010),dz=-.006 if riv and k!='wide' else 0) for k in E}
                s.Fc['eyeI'+sd]=make(f'{n}_iris{sd}',ir,sg*ex+(0 if riv else 0),ez,emit(n+'_iris','#9C96E8' if riv else '#1B1826'),.0062,'calm','ey'+sd)
        if riv:   # heavy brows
            for sg,sd in((1,'L'),(-1,'R')):
                br={k:[(x,(.58 if k!='wide' else -.1)*x*sg+(.017 if k!='wide' else .062)+t) for x,t in [(.076*(-1+2*i/(K-1)),.0125) for i in range(K)]+[(.076*(1-2*i/(K-1)),-.0075) for i in range(K)]] for k in E}
                s.Fc['eyeB'+sd]=make(f'{n}_brow{sd}',br,sg*ex,ez,emit(n+'_brow','#0D0B14'),.0070,'calm','br'+sd)
        if rnd: # cheeks
            p=Part(); ch=emit(n+'_cheek','#8A4A5E')
            for g in(1,-1): v=[s.hp(g*.078+x,-.040+z,.004) for x,z in((-.018,-.004),(.018,-.004),(.018,.004),(-.018,.004))]; p.add(v,[[0,1,2,3]],ch,'head',False)
            p.build(n+'_cheeks',s.arm,s.col,recalc=False)
        def mouth(ins,dz=0,sq=1.0,only=None):
            o={}
            for k,(w,h_,sl,cv) in MOUTH.items():
                if s.kind=='hero' and k in('line','frown'): w=w*1.75
                if s.kind=='rival': w,h_=w*1.18,h_*1.22
                w2,h2=max(w-ins,.0004),max(h_*sq-ins,.0002)
                if only and k not in only: w2,h2=.0004,.0002
                e=.45 if k=='grit' else .8; q=[2*math.pi*j/N for j in range(N)]; cp=lambda v,e:math.copysign(abs(v)**e,v)
                o[k]=[(w2*cp(math.cos(t),e),h2*cp(math.sin(t),e)+sl*w2*cp(math.cos(t),e)+cv*((w2*math.cos(t)/.034)**2-.4)+(dz if k in('yell','talk','open') else 0)) for t in q]
                if s.kind=='hero' and k=='talk': wd,hd,zt=(.045,.034,.014) if not ins else (.045-ins*3.6,.034-ins*3.1,.014-ins*1.6); o[k]=[(wd*math.cos(t),zt+.004*math.cos(t)-(hd*(-math.sin(t))**.85 if math.sin(t)<0 else 0)) for t in q] if ins<.01 else [(0.0002*math.cos(t),.0002*math.sin(t)) for t in q]
            return o
        if s.kind=='old':
            arcp=lambda w,cv,t,z=0:[(w*(-1+2*i/(K-1)),z-cv*(-1+2*i/(K-1))**2+t/2) for i in range(K)]+[(w*(1-2*i/(K-1)),z-cv*(1-2*i/(K-1))**2-t/2) for i in range(K)]
            blob_=lambda w,h_,z:[(w*(-1+2*i/(K-1)),z-.010*(-1+2*i/(K-1))**2+.007) for i in range(K)]+[(w*(1-2*i/(K-1)),z-.012-(h_-.012)*math.sqrt(max(0,1-(1-2*i/(K-1))**2))) for i in range(K)]
            op=dict(line=0,smirk=0,smile=0,frown=0,grit=0,talk=.030,open=.040,oh=.050,yell=.060); nil_=arcp(.0004,0,.0004)
            A_={k:(arcp(.030,.010,.0080) if v else arcp(.034,.015*(1 if k=='frown' else -1),.0056,-.010)) for k,v in op.items()}; B_={k:(blob_(.036,v,0) if v else arcp(.034,-.015,.0030,-.004) if k!='frown' else nil_) for k,v in op.items()}; C_={k:(arcp(.021,.006,.0085,-v*.70) if v else nil_) for k,v in op.items()}
            for nm,S_,cl,of in(('mouthB',B_,'#17101C',.004),('mouthA',A_,'#F2E8CC',.0055),('mouthC',C_,'#B9596A',.0062)): s.Fc[nm]=make(n+'_'+nm,S_,.004,-.106,emit(n+'_'+nm,cl),of,'line')
            for sg,sd in((1,'L'),(-1,'R')): s.Fc['bag'+sd]=make(f'{n}_bag{sd}',{'calm':[(x*sg,z) for x,z in [(.045-.086*i/(K-1),.010*(2*i/(K-1)-1)**2-.0024) for i in range(K)]+[(-.041+.086*i/(K-1),.010*(1-2*i/(K-1))**2+.0024) for i in range(K)]]},sg*ex,ez-.066,emit(n+'_bag','#564962'),.003,'calm','ey'+sd)
            return
        mx,mz={'hero':(.018,-.148),'rival':(-.004,-.100),'kid':(.006,-.138),'old':(.0,-.122)}.get(s.kind,(0,-.062) if rnd else (0,-.13))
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
        nk=J['neck']; HM=CM@Matrix.Translation(nk)@eul(g('head',(0,0,0)))@Matrix.Translation(-nk); hc=V((0,0,J['headz'])); HM=HM if p.get('HR') is None else Matrix.Translation(HM@hc)@p['HR'].to_4x4()@Matrix.Translation(-hc); M['head']=HM@s.rest['head']; s.HM=HM; fy,fp=(tuple(g('face',(0,0)))+(0,0))[:2]
        for b in FACE:   # (yaw, pitch, turn) around the head centre: slides along the sphere, never leaves it
            y,q,w=(tuple(g(b,(0,0,0)))+(0,0,0))[:3]; y+=(78 if b=='erL' else -78 if b=='erR' else 0) if s.kind=='hero' else 0; M[b]=HM@Matrix.Translation(hc)@Matrix.Rotation(R(max(-100,min(100,fy+y))),4,'Z')@Matrix.Rotation(R(max(-50,min(50,fp+q))),4,'X')@(Matrix.Rotation(R(w),4,'Y') if w else Matrix.Identity(4))@Matrix.Translation(-hc)@s.rest['head']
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
            if p.get('slim'+sd): q_=p['slim'+sd]; M['ha'+sd]=M['ha'+sd]@Matrix.Diagonal((q_,q_,q_,1)); M['fa'+sd]=M['fa'+sd]@Matrix.Diagonal((q_,1,q_,1))
            z_=g('hs'+sd,None)   # (length, thickness) of the drawn hand
            if z_ and o: y=V(o[0]).normalized(); n=V(o[1]); n=(n-y*n.dot(y)).normalized(); D3=Matrix([[(i==j)+(z_[0]-1)*y[i]*y[j]+(z_[1]-1)*n[i]*n[j] for j in range(3)] for i in range(3)]).to_4x4(); M['ha'+sd]=Matrix.Translation(Q)@D3@Matrix.Translation(-Q)@M['ha'+sd]
            H=PM@V((sg*J['hip'].x,0,J['hip'].z)); ft=tuple(g('f'+sd,(sg*.10,0,0,0,sg*12))); ft+=(0,)*(5-len(ft)); FM=Matrix.Translation(V(ft[:3]))@Matrix.Rotation(R(ft[4]),4,'Z')@Matrix.Rotation(R(ft[3]),4,'X')
            A=FM@V((0,0,J['ank'])); kh=g('k'+sd,None) or (Matrix.Rotation(R(ft[4]),3,'Z')@V((sg*.12,-1,.0))); E,Q,h=ik(H,A,J['th'],J['sn'],kh); M['th'+sd]=seg(H,E,h,J['th']); M['sn'+sd]=seg(E,Q,h,J['sn'])
            fr=FM.copy(); fr.translation=Q-FM.to_3x3()@V((0,0,J['ank'])); M['ft'+sd]=fr@Matrix.Translation(-V((sg*J['hip'].x,0,0)))@s.rest['ft'+sd]
        return M
    def tufts(s,eye,f=None):
        """side whiskers of the old man: the near one lies over the ball, the far one hides behind it, both keep facing the camera"""
        hc=V((0,0,s.J['headz'])); T=Matrix.Translation; k=s.r0*s.c['hs']; c=s.HM.inverted()@(s.W.inverted()@V(eye))-hc; D=c.length/k; th=math.atan2(-c.x,-c.y); td=math.degrees(th); Q=s.__dict__.setdefault('_q',{})
        for b,g in(('erL',1),('erR',-1)):
            t=-g*td; n=max(0,min(1,(t+6)/10)); a=min(abs(td),80); near=(.800-.0042*a,.76,1.); far=(.79-.0055*max(0,a-24),-.30,.80); x,w,sx=[f_+(n_-f_)*n for n_,f_ in zip(near,far)]; q=s.q.get(b) or (0,0,0); m_=(D-w)/D
            M=s.HM@T(hc)@Matrix.Rotation(-th,4,'Z')@T((g*x*k*m_,-w*k,0))@Matrix.Rotation(R(q[2] if len(q)>2 else 0),4,'Y')@Matrix.Diagonal((sx*m_,1,m_,1))@T((-g*.738*k,0,0))@T(-hc)@s.rest['head']
            pb=s.arm.pose.bones[b]; pb.rotation_mode='QUATERNION'; l,q,sc=(s.rinv[b]@M).decompose(); o=Q.get(b)
            if o and o.dot(q)<0: q=-q
            Q[b]=q; pb.location=l; pb.rotation_quaternion=q; pb.scale=sc
            if f is not None: [pb.keyframe_insert(ch,frame=f) for ch in('location','rotation_quaternion','scale')]
    def billboard(s,eye,d,r,u,f=None):
        """hero and rival: the head is a drawing that always looks at the camera; only its tilt turns, the face details slide over it"""
        if s.kind=='old': return s.tufts(eye,f)
        if s.kind not in('hero','rival','kid'): return
        p=s.q; W=s.W; RW=W.to_3x3().normalized(); hc=V((0,0,s.J['headz'])); c=W@(s.HM@hc); D_=(c-V(eye)).length; d=(c-V(eye)).normalized(); r=(V(r)-d*V(r).dot(d)).normalized(); u=r.cross(d); HR=RW@s.HM.to_3x3(); z=HR@V((0,0,1)); a,b=z.dot(r),z.dot(u); l=math.hypot(a,b)
        if l<.08: a,b=0,1
        else: a,b=a/l,b/l
        ho=p.get('ho') or (0,0,0,0); q=math.atan2(a,b)+R(ho[3]) if p.get('roll') is None else R(p['roll']); a,b=math.sin(q),math.cos(q)   # rest to the measured drawing: right, down (head radii), log size, tilt
        up=r*a+u*b; rt=r*b-u*a; Q=Matrix((rt,d,up)).transposed(); BB=Matrix.Translation(s.HM@hc+RW.transposed()@(r*ho[0]-u*ho[1])*(s.r0*s.c['hs']))@(RW.transposed()@Q).to_4x4()@Matrix.Diagonal((math.exp(ho[2]),)*3+(1,)); rest=s.rest['head']; T=Matrix.Translation; g=lambda k,n=3:(tuple(p.get(k) or ())+(0,)*n)[:n]; M={}
        if s.kind!='rival':
            hero=s.kind=='hero'; fw=HR@V((0,-1,0)); fy,fp=(p['face'][:2] if p.get('face') else (math.degrees(math.atan2(fw.dot(rt),-fw.dot(d))),max(-16,min(16,-math.degrees(math.asin(max(-1,min(1,fw.dot(up)))))))))
            M['head']=BB@T(-hc)@rest
            k=s.r0*s.c['hs']; K=min(k*s.k*math.exp(ho[2])/D_,.8); g_=1/math.sqrt(1-K*K); ch,ce=(1-1.125*K)*g_,(1-1.065*K)*g_   # drawings in front of the ball must not grow when the camera comes close
            M['bb']=BB@Matrix.Diagonal((ch,1,ch,1))@T(-hc)@rest; Bf=lambda back,dep=1.065:BB@T((0,(1.2 if back else -dep)*k,0))@Matrix.Diagonal((ce,.03,ce,1))   # flat layer between the forehead shadow and the hat
            for b_ in('erL','erR') if hero else ():   # ears: place on the picture plane, behind the ball when the face turns away
                y,q,w=g(b_); a_=R(fy+y+(78 if b_=='erL' else -78)); e_=R(max(-50,min(60,fp+q+24))); fr=math.cos(a_)>.04; cp=1-1.06*K if fr else 1; M[b_]=BB@T((math.sin(a_)*math.cos(e_)*k*(cp if fr else .90),0 if fr else 1.35*k,-math.sin(e_)*k*cp))@Matrix.Rotation(R(w*.4),4,'Y')@Matrix.Diagonal((1-1.03*K,1,1-1.03*K,1) if fr else (1,1,1,1))@T(-hc)@rest
            for b_ in FACE:
                if b_=='bb' or hero and b_[:2]=='er': continue
                y,q,w=g(b_); x0,z0,hw={'eyL':(.341,-.341,.27),'eyR':(-.341,-.341,.27),'mth':(.088,-.722,.14)}.get(b_,(0,0,.1)) if hero else {'eyL':(.39,-.215,.29),'eyR':(-.39,-.215,.29),'mth':(.02,-.63,.13),'erL':(0,.632,.30)}.get(b_,(0,0,.1)); lf=p.get('lift') or 0
                if b_=='erR' and not hero: M[b_]=BB@Matrix.Diagonal((ch,1,ch,1))@T((0,0,lf*k))@T(-hc)@rest; continue
                e0=math.asin(z0); a0=math.asin(x0/math.cos(e0)); a_=a0+R(fy+y); e_=max(-1.2,min(1.2,e0-R(max(-55,min(55,fp+q))))); x,z=math.sin(a_)*math.cos(e_),math.sin(e_); back=math.cos(a_)<.08; ed=math.sqrt(max(0,1-z*z))*(.97 if b_!='erL' else 1.35); z+=lf*(b_=='erL')
                fx=max(.25,min(1,(ed-abs(x))/hw)); x=math.copysign(min(abs(x),ed-hw*fx),x)   # the drawing slides over the ball, keeps its shape and is squeezed only by the edge of the face
                M[b_]=Bf(back,1.15 if b_=='erL' else 1.065)@T((x*k,0,z*k))@Matrix.Rotation(R(w),4,'Y')@Matrix.Diagonal((fx,1,1,1))@T((-x0*k,0,-z0*k))@T(-hc)@rest
        else:
            k=s.r0*s.c['hs']; M['head']=BB@T(-hc)@rest; F=g('face',2); lim=lambda x:max(-.22,min(.22,x))
            for b_ in FACE: x,y,w=(0,0,0) if b_=='bb' else g(b_); q=(0,0) if b_ in('bb',) else F; M[b_]=BB@T(((lim(x)+q[0])*k,0,-(lim(y)+q[1])*k))@T(-hc)@rest
        if s.kind=='kid':
            to=-(RW.transposed()@d)
            for sd,sg in(('L',1),('R',-1)):
                w=(s.CM.to_3x3()@V((sg,0,0))).dot(to); w=max(0,min(1,(w+.42)/.25)); m=T(to*(.135*w))
                for b_ in('ua','fa','ha'): M[b_+sd]=m@s.LM[b_+sd]
        if p.get('hfront') and s.kind=='hero':   # the head is drawn over the body: nearer to the lens, same size in the picture
            e=RW.transposed()@(V(eye)-W.translation)/s.k; a_=p['hfront']/max(.5,D_/s.k); m=T(e*a_)@Matrix.Diagonal((1-a_,)*3+(1,)) 
            for b_ in list(M): M[b_]=m@M[b_]
        s.BM=M; Q_=s.__dict__.setdefault('_q',{})
        for b_,m in M.items():
            pb=s.arm.pose.bones[b_]; pb.rotation_mode='QUATERNION'; l,q,sc=(s.rinv[b_]@m).decompose(); o=Q_.get(b_)
            if o and o.dot(q)<0: q=-q
            Q_[b_]=q; pb.location=l; pb.rotation_quaternion=q; pb.scale=sc
            if f is not None: [pb.keyframe_insert(ch,frame=f) for ch in('location','rotation_quaternion','scale')]
    def world(s,p):
        """root matrix of a pose dict"""
        x=p.get('pos',(0,0,0)); x=tuple(x)+(0,)*(3-len(x)); r=p.get('rot') or (0,0,p.get('yaw',0)); return Matrix.Translation(x)@Euler([R(a) for a in r],'XYZ').to_matrix().to_4x4()@Matrix.Diagonal((s.k,)*3+(1,))
    def pose(s,p,f=None):
        M=s.LM=s.solve(p); x=p.get('pos',(0,0,0)); s.arm.location=tuple(x)+(0,)*(3-len(x)); s.arm.rotation_euler=[R(a) for a in (p.get('rot') or (0,0,p.get('yaw',0)))]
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
