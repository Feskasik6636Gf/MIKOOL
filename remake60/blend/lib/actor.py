"""Original characters (own designs). One flat code-driven rig: poses are solved here (2-bone IK) and baked on every frame."""
import bpy, math
from mathutils import Vector as V, Matrix, Euler
from geo import *; import toon
from toon import toon as T, emit
R=math.radians
def frame(o,y,z):
    y=V(y).normalized(); z=V(z); z=(z-y*z.dot(y)); z=z.normalized() if z.length>1e-6 else y.orthogonal().normalized(); x=y.cross(z)
    m=Matrix.Identity(4); 
    for i in range(3): m[i][0],m[i][1],m[i][2],m[i][3]=x[i],y[i],z[i],o[i]
    return m
SPEC=dict(
 hero=dict(k=1.0,skin='#2C2A44',top='#F2A20C',top_sh='#C98F9A',trim='#FFF4DC',leg='#23213A',shoe='#F6F1EA',accent='#1FA98F',eye='#FFF1BF',head=(.195,.185,.205),he=(.80,.78),line='#7A4308',torsoW=1.0),
 rival=dict(k=1.24,skin='#33242F',top='#12A06E',top_sh='#8E96C8',trim='#E9FFF4',leg='#1D2233',shoe='#F0F3F7',accent='#FF7A1A',eye='#2A0F08',head=(.195,.19,.205),he=(.62,.66),line='#07543A',torsoW=1.16),
)
class Actor:
    def __init__(s,kind,name=None):
        s.c=c=SPEC[kind]; s.kind=kind; s.name=name or kind; s.k=c['k']; s.col=bpy.data.collections.new(s.name); bpy.context.scene.collection.children.link(s.col)
        s.J=J=dict(hipz=.80,chest=V((0,0,.96)),sh=V((.168*c['torsoW'],0,1.215)),neck=V((0,0,1.29)),ua=.265,fa=.245,hip=V((.078,0,.79)),th=.365,sn=.355,ank=.07,headz=1.505)
        s.rest={'pelvis':frame((0,0,.80),(0,0,1),(0,1,0)),'chest':frame(J['chest'],(0,0,1),(0,1,0)),'head':frame(J['neck'],(0,0,1),(0,1,0))}
        for sd,g in(('L',1),('R',-1)):
            S=V((g*J['sh'].x,0,J['sh'].z)); X=V((g,0,0)); s.rest['ua'+sd]=frame(S,X,(0,1,0)); s.rest['fa'+sd]=frame(S+X*J['ua'],X,(0,1,0)); s.rest['ha'+sd]=frame(S+X*(J['ua']+J['fa']),X,(0,1,0))
            H=V((g*J['hip'].x,0,J['hip'].z)); D=V((0,0,-1)); s.rest['th'+sd]=frame(H,D,(0,-1,0)); s.rest['sn'+sd]=frame(H+D*J['th'],D,(0,-1,0)); s.rest['ft'+sd]=frame((H.x,0,J['ank']),(0,-1,0),(0,0,1))
        a=bpy.data.armatures.new(s.name+'_rig'); s.arm=bpy.data.objects.new(s.name+'_rig',a); s.col.objects.link(s.arm); bpy.context.view_layer.objects.active=s.arm; bpy.ops.object.mode_set(mode='EDIT')
        for b,m in s.rest.items(): e=a.edit_bones.new(b); e.head=(0,0,0); e.tail=(0,.1,0); e.matrix=m; e.length=.1
        bpy.ops.object.mode_set(mode='OBJECT'); s.rinv={b:a.bones[b].matrix_local.inverted() for b in s.rest}
        s.arm.show_in_front=True; s.arm.scale=(s.k,)*3
        s.build()
    # ---------- modelling
    def headS(s,x,z):
        """front surface of the head at (x,z) relative to the centre"""
        a,b,h=s.c['head']; e1,e2=s.c['he']; q=min(abs(z/h)**(2/e1),1); r=(1-q)**(e1/2); r=max(r,1e-4); t=min(abs(x/(a*r))**(2/e2),1); y=b*r*(1-t)**(e2/2)
        return V((x,-y,s.J['headz']+z))
    def headP(s,x,z,off=.005):
        p=s.headS(x,z); d=.004; n=(s.headS(x+d,z)-s.headS(x-d,z)).cross(s.headS(x,z+d)-s.headS(x,z-d)); n=n.normalized() if n.length else V((0,-1,0)); n=-n if n.y>0 else n; return p+n*off
    def torso_prof(s):
        w=s.c['torsoW']; return [(.745,.150*w,.112),(.752,.170*w,.128),(.80,.176*w,.134),(.815,.186*w,.142),(.95,.180*w,.138),(1.08,.180*w,.136),(1.17,.176*w,.128),(1.23,.150*w,.112),(1.265,.112*w,.094),(1.28,.085,.080)]
    def torsoS(s,u,z):
        P=s.torso_prof(); u=R(u)
        for i in range(len(P)-1):
            if P[i][0]<=z<=P[i+1][0]: t=(z-P[i][0])/(P[i+1][0]-P[i][0]); a=P[i][1]*(1-t)+P[i+1][1]*t; b=P[i][2]*(1-t)+P[i+1][2]*t; break
        e=.78; q=lambda x: math.copysign(abs(x)**e,x); p=V((a*q(math.sin(u)),-b*q(math.cos(u)),z)); return p,V((p.x/a**2,p.y/b**2,0)).normalized()
    def tw(s,z): t=min(max((z-.88)/.16,0),1); return {'chest':t,'pelvis':1-t}
    def build(s):
        c=s.c; n=s.name; B=Part(); D=Part(); J=s.J; g_=lambda k: T(f'{n}_{k}',c[k])
        skin=T(n+'_skin',c['skin'],'#8C86A8'); top=T(n+'_top',c['top'],c['top_sh'],.0); trim=T(n+'_trim',c['trim'],'#B9AECB'); leg=T(n+'_leg',c['leg'],'#8B86A6'); shoe=T(n+'_shoe',c['shoe'],'#B4ACCB'); acc=T(n+'_acc',c['accent'],'#8E88B8'); line=emit(n+'_line',c['line']); s.M=dict(skin=skin,top=top,trim=trim,leg=leg,shoe=shoe,acc=acc,line=line)
        # torso
        rg=[sring((0,0,z),a,b,(1,0,0),(0,1,0),36,.78) for z,a,b in s.torso_prof()]; v,f=loft(rg); B.add(v,f,top,[s.tw(p.z) for p in v])
        v,f=loft([sring((0,0,z),a*1.012,b*1.012,(1,0,0),(0,1,0),36,.78) for z,a,b in ((.742,.148*c['torsoW'],.110),(.748,.172*c['torsoW'],.130),(.800,.178*c['torsoW'],.136),(.806,.150*c['torsoW'],.110))]); D.add(v,f,trim if s.kind=='hero' else acc,[s.tw(p.z) for p in v])
        # collar
        v,f=loft([sring((0,.004,z),a,b,(1,0,0),(0,1,0),28,.9) for z,a,b in ((1.245,.10,.092),(1.262,.118,.108),(1.318,.112,.104),(1.326,.098,.090),(1.300,.080,.072))]); B.add(v,f,trim if s.kind=='hero' else top,'chest')
        # neck + head
        v,f=loft(tube((0,0,1.24),(0,0,1.37),[(0,.052),(1,.052)],14)); B.add(v,f,skin,'head')
        v,f=sellipsoid((0,0,J['headz']),c['head'],*c['he'],40,24); B.add(v,f,skin,'head')
        for sd,g in(('L',1),('R',-1)):
            x0=J['sh'].x-.035; xe=J['sh'].x+J['ua']; xw=xe+J['fa']; z=J['sh'].z; y=(1 if g>0 else -1)
            prof=[(x0-.03,.030),(x0-.02,.052),(x0+.005,.068),(x0+.05,.075),(x0+.15,.073),(xe-.05,.070),(xe-.02,.069),(xe,.069),(xe+.02,.069),(xe+.05,.070),(xe+.13,.072),(xw-.045,.073),(xw-.032,.060)]
            rr=[sring((g*x,0,z),r,r,(0,1,0),(0,0,1),18) for x,r in prof]; w=[]
            for x,_ in prof: t=min(max((x-xe+.045)/.09,0),1); t=t*t*(3-2*t); w+=[{'fa'+sd:t,'ua'+sd:1-t}]*18
            v,f=loft(rr); B.add(v,f,top,w)
            v,f=loft([sring((g*x,0,z),r,r,(0,1,0),(0,0,1),18) for x,r in ((xw-.040,.050),(xw-.036,.062),(xw+.002,.060),(xw+.006,.046))]); B.add(v,f,trim if s.kind=='hero' else acc,'fa'+sd)
            Sl=lambda u,x,g=g,z=z:(V((g*x,math.cos(R(u))*.0725,z+math.sin(R(u))*.0725)),V((0,math.cos(R(u)),math.sin(R(u)))))
            fw=lambda path:[q for (_,x) in path for q in [{'fa'+sd:min(max((x-xe+.045)/.09,0),1),'ua'+sd:1-min(max((x-xe+.045)/.09,0),1)}]*2]
            # sleeve stripe on the outer (upper) side + elbow folds on both visible sides
            if s.kind=='hero': pts=[(90,x0+.05+i*.026) for i in range(18)]; v,f=ribbon(Sl,pts,.034,.0015); D.add(v,f,trim,fw(pts))
            else:
                for du in (76,104): pts=[(du,x0+.05+i*.026) for i in range(18)]; v,f=ribbon(Sl,pts,.016,.0015); D.add(v,f,trim,fw(pts))
            for a0,a1,xa,xb in((200,262,-.02,.035),(212,255,.03,.055),(-20,-75,-.02,.03),(195,235,-.14,-.115)):
                pts=[(a0+(a1-a0)*i/7,xe+xa+(xb-xa)*i/7+.012*math.sin(i/7*math.pi)) for i in range(8)]; v,f=ribbon(Sl,pts,.0065,.002); D.add(v,f,line,fw(pts))
            # leg
            hz=J['hip'].z; kz=hz-J['th']; az=J['ank']; hx=J['hip'].x*g; r0=.062 if s.kind=='rival' else .057
            pr=[(hz+.03,.040),(hz+.015,.056),(hz-.03,r0+.004),(kz+.05,r0),(kz+.02,r0-.001),(kz,r0-.001),(kz-.02,r0-.001),(kz-.05,r0),(az+.05,r0+.001),(az+.012,r0+.003),(az,r0-.01)]
            rr=[sring((hx,0,q),r,r,(1,0,0),(0,1,0),16) for q,r in pr]; w=[]
            for q,_ in pr: t=min(max((kz+.045-q)/.09,0),1); t=t*t*(3-2*t); w+=[{'sn'+sd:t,'th'+sd:1-t}]*16
            v,f=loft(rr); B.add(v,f,leg,w)
            Lg=lambda u,q,hx=hx,r0=r0:(V((hx+math.sin(R(u))*r0,-math.cos(R(u))*r0,q)),V((math.sin(R(u)),-math.cos(R(u)),0)))
            lw=lambda path:[q_ for (_,q) in path for q_ in [{'sn'+sd:min(max((kz+.045-q)/.09,0),1),'th'+sd:1-min(max((kz+.045-q)/.09,0),1)}]*2]
            for pts in ([(g*78,hz-.06-i*.045) for i in range(15)],): v,f=ribbon(Lg,pts,.006,.002); D.add(v,f,emit(n+'_legline','#5A5680'),lw(pts))
            # shoe
            sh=[]; prof=[(.062,.012,.060,.030),(.058,.040,.090,.055),(.02,.055,.095,.075),(-.05,.054,.080,.062),(-.12,.057,.064,.050),(-.175,.050,.050,.040),(-.205,.028,.036,.022)]
            for yy,hw,top_z,_ in prof: sh.append([V((hx+q[0]*hw,yy,.014+max(0,q[1])*(top_z-.014) if q[1]>0 else .014)) for q in [(math.copysign(abs(math.cos(2*math.pi*j/16))**.8,math.cos(2*math.pi*j/16)),math.sin(2*math.pi*j/16)) for j in range(16)]])
            v,f=loft(sh); B.add(v,f,shoe,'ft'+sd)
            so=[[V((hx+math.cos(2*math.pi*j/18)*hw*1.10,yy-math.sin(2*math.pi*j/18)*0,zz)) for j in range(1)] for yy,hw,zz in ()]
            ring=lambda zz,k:[V((hx+math.sin(t)*(.060*k),-.070-math.cos(t)*.143*k,zz)) for t in [2*math.pi*j/22 for j in range(22)]]
            v,f=loft([ring(0,.96),ring(.004,1),ring(.020,1),ring(.024,.95)]); B.add(v,f,acc if s.kind=='rival' else trim,'ft'+sd)
            v,f=box((hx+g*.052,-.085,.045),(.012,.05,.020)); D.add(v,f,acc,'ft'+sd)
        s.costume(B,D); s.body=B.build(n+'_body',s.arm,s.col); s.detail=D.build(n+'_detail',s.arm,s.col); toon.outline(s.body,.0115)
        s.hands(); s.face()
    def costume(s,B,D):
        c=s.c;M=s.M;hz=s.J['headz']; a,b,h=c['head']; To=s.torsoS; tw=lambda path:[w for (_,z) in path for w in [s.tw(z)]*2]
        rib=lambda path,w,mat,off=.003: D.add(*ribbon(To,path,w,off),mat,tw(path))
        L=lambda a,b,n=9:[(a[0]+(b[0]-a[0])*i/(n-1),a[1]+(b[1]-a[1])*i/(n-1)) for i in range(n)]
        if s.kind=='hero':
            # bomber jacket: zip, chest band, slanted pockets, folds; bucket hat with a band
            rib(L((0,1.262),(0,.803),14),.011,M['line']); 
            for sg in(1,-1):
                rib(L((sg*38,.96),(sg*62,.86)),.016,M['trim']); rib(L((sg*22,.99),(sg*70,1.045)),.0065,M['line']); rib(L((sg*150,1.15),(sg*118,1.02)),.0065,M['line']); rib(L((sg*96,.90),(sg*132,.95)),.006,M['line'])
            bz=[To(-180+360*i/48,z) for z in(1.100,1.134) for i in range(48)]; B0=[q+n*.0025 for q,n in bz]; D.add(B0,[[i,(i+1)%48,48+(i+1)%48,48+i] for i in range(48)],M['trim'],[s.tw(q.z) for q in B0])
            hat=T('hero_hat','#F2A20C','#C98F9A',.55); band=M['trim']; e=c['he'][1]
            pr=[(.026,1.44,1.42),(.020,1.47,1.45),(.034,1.44,1.42),(.082,1.135,1.13),(.090,1.105,1.10),(.150,1.075,1.075),(.205,1.02,1.02),(.245,.90,.90),(.262,.72,.72),(.268,.30,.30)]
            v,f=loft([sring((0,.012,hz+z),a*x,b*y,(1,0,0),(0,1,0),36,.86) for z,x,y in pr]); B.add(v,f,hat,'head')
            v,f=loft([sring((0,.012,hz+z),a*x,b*y,(1,0,0),(0,1,0),36,.86) for z,x,y in ((.090,1.10,1.10),(.094,1.135,1.13),(.140,1.105,1.10),(.144,1.07,1.07))]); B.add(v,f,band,'head')
            v,f=sellipsoid((-.06*0+.0,-.0,hz+.272),(.022,.022,.014),1,1,14,8); B.add(v,f,band,'head')
        else:
            # track jacket: zip, high collar stripes, folds; flat-top hair, visor, goatee
            rib(L((0,1.262),(0,.803),14),.012,M['trim'])
            for sg in(1,-1):
                rib(L((sg*8,1.13),(sg*78,1.17),10),.020,M['trim']); rib(L((sg*8,1.10),(sg*80,1.14),10),.010,M['acc'])
                rib(L((sg*30,.98),(sg*66,.90)),.0065,M['line']); rib(L((sg*140,1.12),(sg*112,1.0)),.0065,M['line']); rib(L((sg*28,1.06),(sg*66,1.02)),.0065,M['line'])
            hair=T('rival_hair','#E8ECF6','#9C9CCB',0); hs=T('rival_hair2','#B9BEDD','#9C9CCB',0)
            # silver mohawk: extruded fin profile (front -> back)
            pf=[(-.175,.075),(-.215,.150),(-.150,.225),(-.135,.205),(-.075,.300),(-.055,.265),(.015,.345),(.035,.295),(.105,.345),(.115,.275),(.185,.285),(.175,.205),(.235,.170),(.205,.060),(.10,.12),(-.08,.13)]
            nP=len(pf); V3=[]
            for x,k in((-.050,.90),(-.022,1.0),(.022,1.0),(.050,.90)): V3+=[V((x,y*k,hz+.10+(z-.10)*k)) for y,z in pf]
            F3=[list(range(nP))[::-1],[3*nP+j for j in range(nP)]]+[[i*nP+j,i*nP+(j+1)%nP,(i+1)*nP+(j+1)%nP,(i+1)*nP+j] for i in range(3) for j in range(nP)]
            B.add(V3,F3,hair,'head',False)
            pass
            vis=T('rival_visor',c['accent'],'#B06A90',0); pts=[]
            for zz,off in((-.052,.004),(-.047,.020),(.047,.020),(.052,.004)):
                pts.append([V((q.x*(1+off/a),q.y*(1+off/b),hz+zz)) for q in sring((0,0,0),a*.985,b*.985,(1,0,0),(0,1,0),40,c['he'][1])])
            v,f=loft(pts); B.add(v,f,vis,'head')
            v,f=loft([sring((0,-b*.80,hz-.165),.055,.030,(1,0,0),(0,1,0),12,.7),sring((0,-b*.86,hz-.20),.050,.034,(1,0,0),(0,1,0),12,.7),sring((0,-b*.80,hz-.252),.012,.010,(1,0,0),(0,1,0),12,.7)]); B.add(v,f,hair,'head',False)
    def hands(s):
        """4 hand shapes, built along the hand bone; visibility is keyed"""
        s.H={}; z0=s.J['sh'].z; r=.0
        for sd,g in(('L',1),('R',-1)):
            xw=s.J['sh'].x+s.J['ua']+s.J['fa']; O=V((g*xw,0,z0)); X=V((g,0,0)); F=V((0,-1,0)); U=V((0,0,1)); P=lambda a,b,c_:O+X*a+F*b+U*c_
            for shp in('fist','open','point','grip'):
                p=Part(); mat=s.M['skin']; cap=lambda A,B_,r,k=4:p.add(*loft(tube(A,B_,round_prof((V(B_)-V(A)).length,r,k),10)),mat,'ha'+sd)
                k=1.0 if s.kind=='hero' else 1.06
                p.add(*box(P(.055*k,0,0),(.095*k,.098*k,.062*k),bev=.022),mat,'ha'+sd)
                p.add(*loft(tube(P(-.02,0,0),P(.03,0,0),[(0,.040),(1,.044)],14)),mat,'ha'+sd)
                for i in range(4):
                    y=(.036-.0245*i)*k; ln=(.070,.080,.074,.058)[i]*k; rr=.0155*k
                    if shp=='open' or (shp=='point' and i==0): cap(P(.085*k,y,.006),P(.100*k+ln,y*(1.25 if shp=='open' else 1),.004),rr)
                    elif shp=='grip': cap(P(.088*k,y,.012),P(.128*k,y,-.016),rr); cap(P(.128*k,y,-.012),P(.112*k,y,-.058*k),rr)
                    else: cap(P(.088*k,y,.022*k),P(.112*k,y,-.012),rr*1.12); cap(P(.110*k,y,-.012),P(.070*k,y,-.040*k),rr*1.05)
                if shp=='open': cap(P(.03,.040,-.006),P(.085*k,.092*k,-.012),.0175*k)
                elif shp=='grip': cap(P(.03,.040,-.012),P(.095*k,.060*k,-.055*k),.0175*k)
                else: cap(P(.03,.045,-.018),P(.098*k,.030*k,-.050*k),.0175*k)
                o=p.build(f'{s.name}_hand{sd}_{shp}',s.arm,s.col); toon.outline(o,.0075,'#0A0912' if s.kind!='x' else ''); s.H[(sd,shp)]=o
    # ---------- face: flat shapes projected on the head, expressions are shape keys
    EY=dict(calm=(.030,.034,.012,.10,-1),open=(.030,.036,1,0,-1),wide=(.036,.044,1,0,-1),half=(.031,.034,.002,0,-1),angry=(.034,.036,.010,-.62,-1),closed=(.034,.036,-.028,0,-.034),happy=(.034,.036,-.026,0,-.034),squeeze=(.036,.036,.004,-.75,-.004),sad=(.031,.034,.010,.55,-1))
    MO=dict(line=(.026,.0032,0,0),smirk=(.030,.0036,.10,.010),smile=(.036,.0040,0,.018),frown=(.034,.0040,0,-.014),open=(.034,.022,0,.004),oh=(.017,.024,0,0),grit=(.046,.014,0,0),yell=(.046,.032,0,.004))
    def face(s):
        hz=s.J['headz']; N=36; c=s.c; s.Fc={}
        def poly(kind,sg,pr):
            w,h,topc,sl,bot=pr; pts=[]
            for j in range(N):
                t=2*math.pi*j/N; x=w*math.copysign(abs(math.cos(t))**.75,math.cos(t)); z=h*math.copysign(abs(math.sin(t))**.75,math.sin(t))
                top=topc+sl*(-x*sg)*-1*-1 if topc<.9 else 1; z=min(z,top); z=max(z,bot+(sl*(-x*sg) if kind=='squeeze' else 0)); 
                if kind=='happy': z+=.018-14*x*x
                if kind=='closed': z+=9*x*x-.004
                pts.append((x,z))
            return pts
        def make(nm,sets,cx,cz,mat,off,base):
            def pos(pts): q=[s.headP(cx+x,cz+z,off) for x,z in pts]; ctr=s.headP(cx+sum(p[0] for p in pts)/N,cz+sum(p[1] for p in pts)/N,off); return q+[ctr]
            p=Part(); v=pos(sets[base]); p.add(v,[[N,j,(j+1)%N] for j in range(N)],mat,'head',False); o=p.build(nm,s.arm,s.col,recalc=False); o.shape_key_add(name='Basis')
            for k,pts in sets.items():
                if k==base: continue
                sk=o.shape_key_add(name=k)
                for i,q in enumerate(pos(pts)): sk.data[i].co=q
            return o
        eye=emit(s.name+'_eye',c['eye']); ex=.072; ez=-.018
        if s.kind=='rival': ez=.0
        for sg,sd in((1,'L'),(-1,'R')):
            s.Fc['eye'+sd]=make(f'{s.name}_eye{sd}',{k:poly(k,sg,p) for k,p in s.EY.items()},sg*ex,ez,eye,.0055 if s.kind!='rival' else .0275,'calm')
        def mouth(sc):
            o={}
            for k,(w,h,sl,cv) in s.MO.items():
                w2,h2=(w,h) if sc==1 else (max(w-.0055,.001),max(h-.0055,.0002)); o[k]=[(w2*math.copysign(abs(math.cos(t))**.6,math.cos(t)),h2*math.copysign(abs(math.sin(t))**.6,math.sin(t))+sl*w2*math.cos(t)+cv*((w2*math.cos(t)/.036)**2-.4)) for t in [2*math.pi*j/N for j in range(N)]]
            return o
        mc=emit(s.name+'_mouth','#FFE9C9' if s.kind=='hero' else '#F4FFFA'); mz=-.110 if s.kind=='hero' else -.118
        s.Fc['mouth']=make(s.name+'_mouth',mouth(1),.0,mz,mc,.005,'line'); s.Fc['mouthin']=make(s.name+'_mouthin',mouth(0),.0,mz,emit(s.name+'_mouthin','#5A1626' if s.kind=='hero' else '#3A0E1C'),.0075,'line')
    def express(s,eye=None,mouth=None,f=None):
        for k,o in s.Fc.items():
            want=eye if k.startswith('eye') else mouth
            if want is None: continue
            for kb in o.data.shape_keys.key_blocks[1:]:
                val=1.0 if kb.name==want else 0.0
                if kb.value!=val or f is not None:
                    kb.value=val
                    if f is not None: kb.keyframe_insert('value',frame=f)
        if s.kind=='rival' and mouth: pass
    # ---------- posing
    def solve(s,p):
        J=s.J; M={}; g=lambda k,d: p.get(k,d); eul=lambda t: Euler((R(t[0]),R(t[1]),R(t[2])),'XYZ').to_matrix().to_4x4()
        hip=V(g('hip',(0,0,0))); pel=Matrix.Translation(hip+V((0,0,J['hipz'])))@eul(g('pelvis',(0,0,0))); toC=Matrix.Translation(-V((0,0,J['hipz'])))
        PM=pel@toC; M['pelvis']=PM@s.rest['pelvis']; cv=J['chest']
        CM=PM@Matrix.Translation(cv)@eul(g('chest',(0,0,0)))@Matrix.Translation(-cv); M['chest']=CM@s.rest['chest']; s.CM=CM
        nk=J['neck']; HM=CM@Matrix.Translation(nk)@eul(g('head',(0,0,0)))@Matrix.Translation(-nk); M['head']=HM@s.rest['head']; s.HM=HM
        def ik(P,Q,l1,l2,h):
            d=Q-P; L=d.length; y=d/L if L else V((0,0,-1)); mx=(l1+l2)*.999; st=1.0
            if L>mx: st=min(L/mx,1.22); L2=mx*st; Q=P+y*min(L,L2); L=(Q-P).length
            a=l1*st;b=l2*st; ca=max(-1,min(1,(a*a+L*L-b*b)/(2*a*L))); h=V(h); h=h-y*h.dot(y); h=h.normalized() if h.length>1e-5 else y.orthogonal().normalized()
            E=P+y*(a*ca)+h*(a*math.sqrt(max(0,1-ca*ca))); return E,Q,h,st
        def seg(A,B,h,l0): m=frame(A,B-A,h); k=(B-A).length/l0; return m@Matrix.Diagonal((1,k,1,1))
        for sd,sg in(('L',1),('R',-1)):
            S=CM@V((sg*J['sh'].x,0,J['sh'].z)); t=g('h'+sd,None)
            if t is None: t=V((sg*.27,-.03,.76))
            elif len(t)==4 and t[0]=='c': t=CM@V(t[1:])
            t=V(t); E,Q,h,st=ik(S,t,J['ua'],J['fa'],g('e'+sd,(sg*.55,1,-.35))); M['ua'+sd]=seg(S,E,h,J['ua']); M['fa'+sd]=seg(E,Q,h,J['fa'])
            o=g('o'+sd,None)
            if o: X=V(o[1])*(-sg); y=V(o[0]).normalized(); z=X.cross(y); M['ha'+sd]=frame(Q,y,z)
            else: M['ha'+sd]=frame(Q,Q-E,h)
            H=PM@V((sg*J['hip'].x,0,J['hip'].z)); ft=g('f'+sd,(sg*.10,0,0,0,sg*12)); ft=tuple(ft)+(0,)*(5-len(ft)); FM=Matrix.Translation(V(ft[:3]))@Matrix.Rotation(R(ft[4]),4,'Z')@Matrix.Rotation(R(ft[3]),4,'X')
            A=FM@V((0,0,J['ank'])); kh=g('k'+sd,None) or (FM.to_3x3()@V((sg*.12,-1,.0))); E,Q,h,st=ik(H,A,J['th'],J['sn'],kh); M['th'+sd]=seg(H,E,h,J['th']); M['sn'+sd]=seg(E,Q,h,J['sn'])
            fr=FM.copy(); fr.translation=Q; M['ft'+sd]=fr@Matrix.Translation(-V((sg*J['hip'].x,0,J['ank'])))@s.rest['ft'+sd]
        return M
    def pose(s,p,f=None):
        M=s.solve(p); x=p.get('pos',(0,0,0)); s.arm.location=x if len(x)==3 else (*x,0); s.arm.rotation_euler=[R(a) for a in p.get('rot',(0,0,p.get('yaw',0)))]
        if f is not None: s.arm.keyframe_insert('location',frame=f); s.arm.keyframe_insert('rotation_euler',frame=f)
        for b,m in M.items():
            pb=s.arm.pose.bones[b]; pb.rotation_mode='QUATERNION'; l,r,sc=(s.rinv[b]@m).decompose(); q=getattr(s,'_q',{}).get(b)
            if q and q.dot(r)<0: r=-r
            s.__dict__.setdefault('_q',{})[b]=r; pb.location=l; pb.rotation_quaternion=r; pb.scale=sc
            if f is not None:
                for ch in('location','rotation_quaternion','scale'): pb.keyframe_insert(ch,frame=f)
        for sd in 'LR':
            want=p.get('s'+sd,'fist')
            for (d,sh),o in s.H.items():
                if d==sd:
                    o.hide_render=o.hide_viewport=(sh!=want)
                    if f is not None: o.keyframe_insert('hide_render',frame=f); o.keyframe_insert('hide_viewport',frame=f)
        if 'eye' in p or 'mouth' in p: s.express(p.get('eye'),p.get('mouth'),f)
