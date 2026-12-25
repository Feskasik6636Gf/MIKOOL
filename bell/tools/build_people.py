"""Builds every figure once: one distance function per garment, smooth joins, marching cubes, bone weights.
Rest pose: arms 45 deg down, palm facing the thigh. Bones are world aligned at rest."""
import numpy as np, json, sys, os
from skimage.measure import marching_cubes
OUT=os.path.join(os.path.dirname(__file__),'../web/people')
V=lambda *a:np.array(a,float)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k=.007): return -smin(-a,-b,k)
def cone(p,a,b,r1,r2):
    ab=b-a; t=np.clip(((p-a)@ab)/(ab@ab),0,1); return np.linalg.norm(p-(a+t[...,None]*ab),axis=-1)-(r1+(r2-r1)*t)
def ell(p,c,r):
    r=np.array(r); q=(p-np.array(c)); k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/(r*r),axis=-1)+1e-9
    return k0*(k0-1)/k1
def rbox(p,c,ax,h,r):
    q=(p-c)@np.stack(ax).T; q=np.abs(q)-(np.array(h)-r)
    return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def sect(p,S,grow=0):
    S=np.array(S); y=np.clip(p[...,1],S[0,0],S[-1,0])
    from scipy.interpolate import PchipInterpolator as I
    w=I(S[:,0],S[:,1])(y)+grow; d=I(S[:,0],S[:,2])(y)+grow; z=I(S[:,0],S[:,3])(y)
    f=(np.sqrt((p[...,0]/w)**2+((p[...,2]-z)/d)**2)-1)*np.minimum(w,d)
    ext=np.maximum(S[0,0]-p[...,1],p[...,1]-S[-1,0]); return np.maximum(f,ext)

class Fig:
    def __init__(s,**k): s.__dict__.update(k); s.bones(); s.parts=[]
    def bones(s):
        B={}; 
        def b(n,par,p,q=None): B[n]=(par,np.array(p,float),np.array(q if q is not None else p,float))
        b('hips',None,(0,s.hipy,0),(0,s.waisty,0)); b('spine','hips',(0,s.waisty,0),(0,s.chesty,0))
        b('chest','spine',(0,s.chesty,0),(0,s.shy,0)); b('neck','chest',(0,s.necky,0),(0,s.heady-s.headr*.8,0)); b('head','neck',(0,s.heady-s.headr*.85,0),(0,s.heady,0))
        s.hand={}
        for sd,x in (('L',1),('R',-1)):
            a=V(x*.70711,-.70711,0); c=V(-x*.70711,-.70711,0); z=V(0,0,1)
            sh=V(x*s.shx,s.shy,0); el=sh+a*s.ua; wr=el+a*s.fa
            b('clav'+sd,'chest',(x*.05,s.shy,0),sh); b('uarm'+sd,'clav'+sd,sh,el); b('farm'+sd,'uarm'+sd,el,wr); hs=s.hs
            b('hand'+sd,'farm'+sd,wr,wr+a*.085*hs)
            F=[]
            for i,(zz,L,r) in enumerate([(.0345,.074,.0112),(.0118,.082,.0116),(-.0115,.076,.0112),(-.0340,.060,.0100)]):
                o=wr+(a*.084+z*zz)*hs; pts=[o]
                for f in (.42,.32,.26): pts.append(pts[-1]+(a+z*zz*2.2)/np.linalg.norm(a+z*zz*2.2)*L*f*hs)
                par='hand'+sd
                for j in range(3): b(f'f{i}{j}{sd}',par,pts[j],pts[j+1]); par=f'f{i}{j}{sd}'
                F.append((pts,r*hs))
            td=(a*.62+z*.72+c*.30); td/=np.linalg.norm(td); o=wr+(a*.022+z*.030+c*.004)*hs; pts=[o]
            for L in (.036,.030,.024): pts.append(pts[-1]+td*L*hs); td=(td+a*.22)/np.linalg.norm(td+a*.22)
            par='hand'+sd
            for j in range(3): b(f't{j}{sd}',par,pts[j],pts[j+1]); par=f't{j}{sd}'
            F.append((pts,.0145*hs)); s.hand[sd]=(wr,a,c,z,F)
            h=V(x*s.hipx,s.hipy,0); k=h+V(0,-s.th,0); an=k+V(0,-s.sn,0)
            b('thigh'+sd,'hips',h,k); b('shin'+sd,'thigh'+sd,k,an); b('foot'+sd,'shin'+sd,an,an+V(0,-.03,.10*s.fs))
        s.B=B; s.names=list(B)
    def arm(s,p,sd,g=0,k=1):
        B=s.B; a=B['uarm'+sd]; f=B['farm'+sd]; r=s.ar
        return smin(cone(p,a[1],a[2],r[0]*k+g,r[1]*k+g),cone(p,f[1],f[2],r[1]*k+g,r[2]*k+g),.02)
    def handf(s,p,sd):
        wr,a,c,z,F=s.hand[sd]; hs=s.hs
        d=rbox(p,wr+a*.044*hs,(a,z,c),(.043*hs,.042*hs,.0165*hs),.015*hs)
        d=smin(d,cone(p,wr-a*.03,wr+a*.03*hs,s.ar[2],s.ar[2]*.92),.02)
        for i,(pts,r) in enumerate(F):
            f=None
            for j in range(3):
                q=cone(p,pts[j],pts[j+1],r*(1-.07*j),r*(1-.07*(j+1))); f=q if f is None else np.minimum(f,q)
            d=smin(d,f,.014*hs if i==4 else .004*hs)
        return d
    def trunk(s,p,g=0): return sect(p,s.tr,g)
    def add(s,name,fn,lo,hi,res,bones,blend=.05,mat='cloth',ink=.0065):
        s.parts.append(dict(name=name,fn=fn,lo=lo,hi=hi,res=res,bones=bones,blend=blend,mat=mat,ink=ink))
    def sleeves(s,g,end,k=1,kk=.035,folds=.0018):
        """torso + arms cut at `end` metres from the shoulder"""
        def f(p,hem,wave=.006,flare=0,neck=None,yt=None):
            gg=g+flare*np.clip((s.waisty-p[...,1])/.2,0,1)
            d=s.trunk(p,0)-gg
            for sd,x in (('L',1),('R',-1)):
                sh=s.B['uarm'+sd][1]; a=s.hand[sd][1]
                arm=smin(s.arm(p,sd,g,k),cone(p,V(x*.08,s.shy-.02,0),sh,s.ar[0]*1.25+g,s.ar[0]*1.08+g),.03)
                t=(p-sh)@a
                arm=arm-folds*np.sin(t*95+p[...,2]*40)*np.exp(-((t-s.ua)/.07)**2)*1.8
                arm=smax(arm,t-end)
                d=smin(d,arm,kk)
            d=d-folds*np.sin(p[...,1]*70+np.abs(p[...,0])*45)*np.exp(-((p[...,1]-s.waisty)/.07)**2)
            hemy=hem+wave*np.sin(np.arctan2(p[...,2],p[...,0])*5)
            d=smax(d,hemy-p[...,1])
            if neck: d=smax(d,-ell(p,neck[0],neck[1]))
            if yt: d=smax(d,p[...,1]-yt)
            return d
        return f
    def legs(s,g,bottom,top,k=1.,flare=0):
        def f(p):
            d=np.maximum(s.trunk(p,0)-g,p[...,1]-(s.waisty+.1))
            for sd in 'LR':
                t,q=s.B['thigh'+sd],s.B['shin'+sd]; r=s.lr
                l=smin(cone(p,t[1],t[2],r[0]*k+g,r[1]*k+g),cone(p,q[1],q[2],r[1]*k+g,r[2]*k+g+flare),.03)
                l=l-.0022*np.sin(p[...,1]*85+p[...,0]*60)*(np.exp(-((p[...,1]-s.B['shin'+sd][1][1])/.05)**2)+1.2*np.exp(-((p[...,1]-bottom-.05)/.05)**2))
                d=smin(d,l,.03)
            # keep the two legs apart below the crotch
            gap=np.where(p[...,1]<s.hipy-.06,.006-np.abs(p[...,0]),-1); d=np.maximum(d,gap)
            return smax(d,np.maximum(bottom-p[...,1],p[...,1]-top))
        return f
    def shoe(s,p,sd,boot=0):
        an=s.B['foot'+sd][1]; q=(p-V(an[0],0,0))/s.fs
        d=smin(ell(q,(0,.040,.095),(.050,.042,.072)),ell(q,(0,.050,-.005),(.042,.050,.058)),.05)
        d=smin(d,ell(q,(0,.055,.045),(.040,.045,.06)),.03)
        sole=np.maximum(ell(q,(0,.012,.052),(.055,.05,.118)),np.maximum(-q[...,1]+.0,q[...,1]-.022))
        d=np.minimum(d,sole); d=np.maximum(d,-q[...,1])
        if boot: d=smin(d,np.maximum(cone(q,V(0,.05,-.008),V(0,.05+boot,-.008),.047,.052),q[...,1]-.05-boot),.02)
        return d*s.fs
    def mesh(s,pt):
        lo,hi,r=np.array(pt['lo'],float),np.array(pt['hi'],float),pt['res']
        n=np.ceil((hi-lo)/r).astype(int)+1
        ax=[lo[i]+np.arange(n[i])*r for i in range(3)]
        P=np.stack(np.meshgrid(*ax,indexing='ij'),-1); d=pt['fn'](P)
        v,f,_,_=marching_cubes(d,0,spacing=(r,r,r)); v=v+lo; f=f[:,::-1]
        e=r*.6; N=np.stack([pt['fn'](v+e*np.eye(3)[i])-pt['fn'](v-e*np.eye(3)[i]) for i in range(3)],-1); N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
        a=v[f]; g=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]); 
        if (g*N[f[:,0]]).sum()<0: f=f[:,::-1]
        return v,N,f
    def weights(s,v,bones,blend):
        idx={n:i for i,n in enumerate(s.names)}
        D=np.stack([cone(v,s.B[b][1],s.B[b][2]+1e-6,0,0) for b in bones],1)
        if getattr(s,'lat',0):   # the flank under a raised arm belongs to the trunk: away from the arm's own thickness the arm bones lose their pull
            for i,b in enumerate(bones):
                if b.startswith(('uarm','farm')):
                    o_=s.B['uarm'+b[-1]][1]; ax=s.hand[b[-1]][1]; q=v-o_; per=np.linalg.norm(q-(q@ax)[:,None]*ax,axis=1); D[:,i]+=3*np.maximum(0,per-s.ar[0]*1.22)
        fing=[('hand' if not b[0] in 'ft' or b.startswith(('farm','foot','thigh')) else b[:2] if b[0]=='f' else 't') for b in bones]
        near=np.array(fing)[D.argmin(1)]; M=np.stack([(np.array(fing)=='hand')|(np.array(fing)==n) for n in near]) if len(v) else D>0
        D=np.where(M,D,9); bl=np.where(np.isin(near,['hand']),blend,min(blend,.024))
        W=np.clip(1-(D-D.min(1)[:,None])/bl[:,None],0,1)**2
        o=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,o,1)
        if w.shape[1]<4: o=np.pad(o,((0,0),(0,4-w.shape[1]))); w=np.pad(w,((0,0),(0,4-w.shape[1])))
        w/=w.sum(1)[:,None]; return np.array([idx[b] for b in bones])[o],w
    def save(s,name):
        blob=b''; man=dict(bones=[[n,s.names.index(s.B[n][0]) if s.B[n][0] else -1,*map(float,s.B[n][1]),*map(float,s.B[n][2])] for n in s.names],
          headr=s.headr,heady=s.heady,hs=s.hs,fs=s.fs,parts=[]); tot=0
        for pt in s.parts:
            v,N,f=s.mesh(pt); si,sw=s.weights(v,pt['bones'],pt['blend']); tot+=len(f)
            e=dict(name=pt['name'],nv=len(v),nf=len(f),mat=pt['mat'],ink=pt['ink'],off=len(blob))
            blob+=v.astype('<f4').tobytes()+N.astype('<f4').tobytes()+sw.astype('<f4').tobytes()+si.astype('<u2').tobytes()+f.astype('<u4').tobytes()
            man['parts'].append(e)
        open(f'{OUT}/{name}.bin','wb').write(blob); json.dump(man,open(f'{OUT}/{name}.json','w')); print(name,len(blob)//1024,'KB',tot,'tris',flush=True)

TOR=['hips','spine','chest','clavL','clavR','uarmL','farmL','uarmR','farmR']
LEG=['hips','spine','thighL','shinL','thighR','shinR']
def armparts(s,start,bare=False):
    for sd,x in (('L',1),('R',-1)):
        wr,a,c,z,F=s.hand[sd]; sh=s.B['uarm'+sd][1]
        fn=lambda p,sd=sd,sh=sh,a=a:np.maximum(smin(s.arm(p,sd),s.handf(p,sd),.012),start-((p-sh)@a))
        A=sh+a*start; Bp=wr+a*.2*s.hs; pad=max(.075,s.ar[0]*1.3+.015)
        lo=np.minimum(A,Bp)-pad; hi=np.maximum(A,Bp)+pad
        fb=[n for n in s.names if n.endswith(sd) and (n[0]=='t' and n[1].isdigit() or n[0]=='f' and n[1].isdigit())]
        s.add('arm'+sd,fn,lo,hi,.0025,['uarm'+sd,'farm'+sd,'hand'+sd]+fb,.03,'skin',.0045)
def shoes(s,boot=0):
    for sd,x in (('L',1),('R',-1)):
        an=s.B['foot'+sd][1]
        s.add('shoe'+sd,lambda p,sd=sd:s.shoe(p,sd,boot),(an[0]-.08*s.fs,-.012,-.1*s.fs),(an[0]+.08*s.fs,.12*s.fs+boot*s.fs,.21*s.fs),.0045,['foot'+sd],.03,'shoe',.006)
def bounds(s): 
    m=s.shx+.5; return m
HERO=dict(hipy=.76,waisty=.86,chesty=1.02,shy=1.13,shx=.20,necky=1.17,heady=1.475,headr=.225,ua=.26,fa=.24,ar=(.052,.040,.030),hipx=.078,th=.34,sn=.35,lr=(.080,.062,.050),hs=1.,fs=1.,
  tr=[(.68,.12,.09,0),(.76,.150,.104,-.004),(.86,.128,.088,0),(1.0,.152,.098,.004),(1.09,.163,.098,0),(1.145,.135,.082,-.004),(1.185,.085,.068,-.004),(1.215,.066,.064,0),(1.30,.066,.064,0)])
def neck(s,y0,y1): s.add('neck',lambda p:np.maximum(s.trunk(p),np.maximum(y0-p[...,1],p[...,1]-y1)),(-.14,y0-.02,-.12),(.14,y1+.02,.12),.005,['chest','neck','head'],.04,'skin',.0045)
def hero(kind):
    s=Fig(**HERO); 
    if kind=='kid':
        t=s.sleeves(.018,.155,1.22); s.add('top',lambda p:t(p,.715,flare=.018,neck=((0,1.235,.012),(.088,.06,.088)),yt=1.212),(-.42,.66,-.17),(.42,1.27,.17),.0065,TOR,.038,'top')
        g=s.legs(.006,.115,.78,1.08,.012); shoes(s,.03); armparts(s,.13)
        neck(s,1.10,1.29)
    if kind=='janitor':
        t=s.sleeves(.013,.29,1.12)
        # turned-up sleeves, stand collar
        def top(p):
            d=t(p,.80,neck=((0,1.245,.030),(.078,.055,.10)),yt=1.185)
            for sd in 'LR':
                sh=s.B['uarm'+sd][1]; a=s.hand[sd][1]; u=(p-sh)@a
                d=np.minimum(d,np.maximum(s.arm(p,sd,.022,1.1),np.maximum(.235-u,u-.29)))
            col=np.maximum(np.abs(sect(p,[(1.15,.118,.092,-.004),(1.19,.094,.088,0),(1.235,.098,.092,0)],0))-.006,np.maximum(1.165-p[...,1],p[...,1]-1.232-.02*np.clip(-p[...,2]/.08,-1,1)))
            col=np.maximum(col,.030-np.abs(p[...,0])*1-np.where(p[...,2]>0,0,9)); return np.minimum(d,col)
        s.add('top',top,(-.48,.74,-.18),(.48,1.29,.18),.0062,TOR,.038,'top')
        g=s.legs(.011,.115,.835,1.04,.006); shoes(s,.055); armparts(s,.26)
        def belt(p): 
            d=np.maximum(np.abs(s.trunk(p,0)-.026)-.008,np.abs(p[...,1]-.835)-.021)
            for x,z,w,h in ((-.135,.055,.030,.050),(.145,.045,.032,.042),(.10,-.09,.034,.045)):
                n=V(x/.15,0,z/.1); n/=np.linalg.norm(n); d=np.minimum(d,rbox(p,V(x,.815,z)+n*.03,(n,V(0,1,0),np.cross(n,V(0,1,0))),(.020,h,w),.008))
            return d
        s.add('belt',belt,(-.24,.74,-.2),(.24,.885,.2),.0045,['hips','spine'],.05,'belt')
        neck(s,1.11,1.29)
    if kind=='boss':
        t=s.sleeves(.018,.475,1.18)
        def top(p):
            d=t(p,.655,flare=.022,neck=((0,1.245,.03),(.082,.06,.10)),yt=1.205)
            for sd,x in (('L',1),('R',-1)): d=smin(d,ell(p,(x*.175,1.140,0),(.055,.026,.058)),.02)
            # front vent
            return np.maximum(d,-np.maximum(np.maximum(np.abs(p[...,0])-(.79-p[...,1])*.35,p[...,1]-.79),.02-p[...,2]))
        s.add('top',top,(-.56,.61,-.2),(.56,1.27,.2),.0065,TOR,.038,'top')
        def shirt(p):
            d=np.maximum(np.abs(sect(p,[(1.15,.10,.086,-.002),(1.20,.080,.078,0),(1.25,.079,.077,0)],0))-.005,np.maximum(1.15-p[...,1],p[...,1]-1.244))
            for sd in 'LR':
                sh=s.B['farm'+sd][1]; a=s.hand[sd][1]; u=(p-sh)@a
                d=np.minimum(d,np.maximum(s.arm(p,sd,.013,1.05),np.maximum(.17-u,u-.232)))
            return d
        s.add('shirt',shirt,(-.58,.70,-.16),(.58,1.27,.16),.005,TOR,.05,'shirt')
        g=s.legs(.012,.085,.80,1.06,.010); shoes(s); armparts(s,.45); neck(s,1.13,1.29)
        def mask(p):
            q=p-V(0,s.heady,0); r=np.linalg.norm(q,axis=-1); ang=np.arctan2(q[...,0],q[...,2])
            top=-.036-.052*np.exp(-(q[...,0]/.032)**2)*0+.030*np.exp(-(q[...,0]/.045)**2)*(q[...,2]>0)
            d=np.abs(r-.233)-.0065
            d=np.maximum(d,q[...,1]-top); d=np.maximum(d,-.175-q[...,1])
            back=np.maximum(np.abs(q[...,1]+.078)-.030,0)-0.; 
            d=np.where(q[...,2]<-.02,np.maximum(d,np.abs(q[...,1]+.078)-.028),np.where(q[...,2]<.05,np.maximum(d,np.abs(q[...,1]+.078)-(.028+.10*np.clip((q[...,2]+.02)/.07,0,1))),d))
            for x in (-1,1): d=np.minimum(d,ell(q,(x*.236,-.078,0),(.012,.028,.028)))
            return d
        s.add('mask',mask,(-.27,1.28,-.26),(.27,1.48,.26),.0045,['head'],.05,'mask')
    if kind=='hoodie':
        t=s.sleeves(.024,.478,1.30,folds=.0026)
        def top(p):
            d=t(p,.735,flare=.012,neck=((0,1.250,.035),(.092,.070,.105)),yt=1.215)
            # ribbed cuffs and hem pull in, the hood lies on the back
            for sd in 'LR':
                sh=s.B['farm'+sd][1]; a=s.hand[sd][1]; u=(p-sh)@a
                d=smin(d,np.maximum(s.arm(p,sd,.017,1.05),np.maximum(.17-u,u-.232)),.006)
            hood=smax(ell(p,(0,1.165,-.085),(.150,.075,.082)),-ell(p,(0,1.225,-.055),(.108,.060,.062)),.012)
            roll=np.maximum(np.abs(sect(p,[(1.13,.150,.115,-.004),(1.18,.122,.108,-.006),(1.225,.104,.100,-.010)],0))-.013,np.maximum(1.135-p[...,1],p[...,1]-1.222-.02*np.clip(-p[...,2]/.08,-1,1)))
            roll=np.maximum(roll,.012-np.abs(p[...,0])-np.where(p[...,2]>0,0,9))
            return smin(smin(d,hood,.02),roll,.012)
        s.add('top',top,(-.58,.67,-.22),(.58,1.29,.20),.0066,TOR,.038,'top')
        g=s.legs(.008,.095,.80,1.08,.012); shoes(s,.03); armparts(s,.45); neck(s,1.13,1.29)
    if kind=='shirt':
        t=s.sleeves(.015,.30,1.14)
        def top(p):
            d=t(p,.800,neck=((0,1.245,.030),(.078,.055,.10)),yt=1.190)
            for sd in 'LR':
                sh=s.B['uarm'+sd][1]; a=s.hand[sd][1]; u=(p-sh)@a
                d=np.minimum(d,np.maximum(s.arm(p,sd,.025,1.1),np.maximum(.240-u,u-.305)))
            col=np.maximum(np.abs(sect(p,[(1.15,.118,.092,-.004),(1.19,.094,.088,0),(1.240,.090,.086,0)],0))-.006,np.maximum(1.165-p[...,1],p[...,1]-1.238))
            col=np.maximum(col,.022-np.abs(p[...,0])-np.where(p[...,2]>0,0,9)); d=np.minimum(d,col)
            # the tie: a knot and a blade standing off the shirt
            z=np.where(p[...,1]>1.10,.112,.114-.05*np.clip((1.10-p[...,1])/.25,0,1)*0)
            w=.015+.012*np.clip((1.16-p[...,1])/.25,0,1); w=np.where(p[...,1]<.895,np.maximum(.027-(.895-p[...,1])*.9,.0),w)
            fr=-(s.trunk(p,0)-.017); bl=np.maximum(np.maximum(np.abs(p[...,0])-w,np.abs(fr+.006)-.007),np.maximum(p[...,1]-1.185,.865-p[...,1])); bl=np.where(p[...,2]>0,bl,1.)
            return np.minimum(d,np.minimum(bl,ell(p,(0,1.178,.092),(.024,.020,.017))))
        s.add('top',top,(-.48,.74,-.18),(.48,1.29,.18),.0058,TOR,.038,'top')
        g=s.legs(.012,.085,.835,1.06,.010); shoes(s); armparts(s,.27); neck(s,1.11,1.29)
    if kind=='robe':
        t=s.sleeves(.026,.175,1.34,folds=.0026)
        def top(p):
            d=t(p,.665,flare=.030,neck=((0,1.225,.050),(.080,.105,.10)),yt=1.205)
            return d
        s.add('top',top,(-.44,.60,-.2),(.44,1.27,.2),.0066,TOR,.038,'top')
        tee=s.sleeves(.012,.10,1.1); s.add('tee',lambda p:tee(p,1.09,neck=((0,1.240,.012),(.086,.052,.088)),yt=1.212),(-.36,.93,-.15),(.36,1.25,.15),.006,TOR,.038,'tee')
        g=s.legs(.014,.085,.80,1.14,.016); shoes(s); armparts(s,.15); neck(s,1.11,1.29)
    s.add('legs',g,(-.25,.05,-.17),(.25,.86,.17),.0065,LEG,.055,'legs'); s.save('hero_'+kind)

ADULT=dict(hipy=.93,waisty=1.06,chesty=1.24,shy=1.44,shx=.19,necky=1.49,heady=1.665,headr=.112,ua=.29,fa=.26,ar=(.050,.040,.028),hipx=.088,th=.42,sn=.43,lr=(.085,.058,.045),hs=.98,fs=1.12)
def headf(s,p,o):
    q=(p-V(0,s.heady,.012))/o.get('sc',1)
    d=ell(q,(0,.022,-.022),(.079,.090,.096)); d=smin(d,ell(q,(0,-.040,.016),(o.get('jw',.060),.062,.064)),.03)
    d=smin(d,ell(q,(0,-.088,.052),(o.get('cw',.026),.021,.024)),.028)
    d=smin(d,ell(q,(0,.026,.072),(.050,.012,.014)),.02)
    n=o.get('nose',(.020,.013)); d=smin(d,cone(q,V(0,.012,.080),V(0,-.026,.088+n[0]),.007,n[1]),.012)
    for x in (-1,1):
        d=smin(d,ell(q,(x*.040,-.022,.050),(.024,.022,.020)),.02)
        E_=o.get('ear',1); e=np.maximum(ell(q,(x*(.077+.008*E_),-.004,-.010),(.013*E_,.028*E_**.5,.017*E_**.5)),-ell(q,(x*(.083+.017*E_),-.002,-.002),(.010*E_,.017*E_**.5,.010*E_**.5))); d=smin(d,e,.006)
    if o.get('jowl'): d=smin(d,ell(q,(0,-.088,.020),(.066,.034,.056)),.03)
    return d*o.get('sc',1)
def person(name,o,tr,top,hair,extra=None,**k):
    s=Fig(**{**ADULT,**k,'tr':tr}); y=s.heady
    s.add('head',lambda p:headf(s,p,o),(-.14,y-.17,-.17),(.14,y+.16,.18),.0042,['head'],.05,'face',.0045)
    s.add('neck',lambda p:np.maximum(cone(p,V(0,s.shy,-.012),V(0,y-.05,-.006),o.get('nk',.054),o.get('nk',.054)*.94),np.maximum(s.shy-.02-p[...,1],p[...,1]-y+.045)),(-.09,s.shy-.04,-.09),(.09,y,.09),.004,['chest','neck','head'],.04,'skin',.0045)
    s.add('hair',lambda p:hair((p-V(0,y,.012))/o.get('sc',1),p)*o.get('sc',1),(-.19,y-.24,-.23),(.19,y+.21,.18),.0045,['head'],.05,'hair',.0045)
    top(s); s.save(name)
def cap(q,g,line,front=.05):
    d=ell(q,(0,.026,-.026),(.079+g,.090+g*1.25,.096+g)); return np.maximum(d,line(q))
def mayor():
    tr=[(.80,.13,.11,0),(.93,.172,.150,.01),(1.06,.196,.185,.032),(1.18,.192,.180,.028),(1.32,.182,.145,.01),(1.42,.160,.108,-.004),(1.48,.10,.078,-.008),(1.53,.062,.062,-.008)]
    def hair(q,p):
        d=cap(q,.013,lambda q:np.maximum(np.where(q[...,2]>.01,.052-q[...,1]+.35*np.abs(q[...,0]),np.where(q[...,2]>-.03,-.005-q[...,1],-.052-q[...,1])),-9))
        d=smin(d,ell(q,(.030,.105,.040),(.055,.022,.040)),.02); d=smin(d,ell(q,(-.045,.092,.030),(.034,.022,.040)),.012)
        d-=.0022*np.sin(q[...,0]*150+q[...,1]*60)*(q[...,1]>-.02)
        for x in (-1,1): d=smin(d,cone(q,V(x*.006,-.044,.098),V(x*.040,-.056,.080),.0085,.004),.004)   # moustache
        return d
    def top(s):
        t=s.sleeves(.016,.515,1.16,.045)
        def coat(p):
            d=t(p,.80,flare=.018,neck=((0,1.52,.04),(.072,.075,.12)),yt=1.512)
            for x in (-1,1): d=smin(d,ell(p,(x*.16,1.442,0),(.058,.026,.062)),.02)
            return np.maximum(d,-np.maximum(np.maximum(np.abs(p[...,0])-(.95-p[...,1])*.4,p[...,1]-.95),.02-p[...,2]))
        s.add('top',coat,(-.62,.76,-.24),(.62,1.55,.28),.0072,TOR,.038,'top')
        def shirt(p):
            d=np.maximum(np.abs(sect(p,[(1.44,.088,.083,.0),(1.49,.071,.072,-.006),(1.54,.066,.068,-.004)],0))-.005,np.maximum(1.45-p[...,1],p[...,1]-1.535-.012*np.clip(-p[...,2]/.06,-1,1)))
            for sd in 'LR':
                sh=s.B['farm'+sd][1]; a=s.hand[sd][1]; u=(p-sh)@a; d=np.minimum(d,np.maximum(s.arm(p,sd,.013,1.05),np.maximum(.19-u,u-.247)))
            return d
        s.add('shirt',shirt,(-.62,.98,-.12),(.62,1.56,.13),.005,TOR,.05,'shirt')
        s.add('legs',s.legs(.012,.09,.99,1.06,.012),(-.27,.06,-.2),(.27,1.03,.27),.0072,LEG,.055,'legs'); shoes(s); armparts(s,.49)
        def chain(p):   # mayoral chain: links lying on the coat
            d=np.full(p.shape[:-1],9.)
            for i in range(19):
                u=(i-9)/9; x=.118*np.sign(u)*abs(u)**.8; yy=1.462-.215*(1-abs(u)**1.7)
                ys=np.array([[x,yy,z] for z in np.linspace(0,.26,200)]); f=coat(ys); z=np.linspace(0,.26,200)[np.where(f<0)[0].max()] if (f<0).any() else .1
                d=np.minimum(d,ell(p,(x,yy,z+.002),(.0125,.0125,.007) if i!=9 else (.036,.040,.009)))
            return d
        s.add('chain',chain,(-.15,1.19,.02),(.15,1.50,.27),.004,['chest','spine'],.05,'gold',.004)
    person('mayor',dict(jw=.068,cw=.034,nose=(.012,.0155),jowl=1,nk=.062,sc=1.17),tr,top,hair,ar=(.058,.047,.031),shx=.182)
def mom():
    tr=[(.74,.12,.10,-.004),(.86,.168,.122,-.008),(.985,.128,.094,0),(1.10,.138,.104,.010),(1.20,.146,.118,.020),(1.30,.140,.088,0),(1.355,.09,.066,-.006),(1.41,.050,.052,-.006)]
    def hair(q,p):
        d=cap(q,.022,lambda q:np.where(q[...,2]>.0,.082-q[...,1]-.55*np.abs(q[...,0]-.022),np.where(q[...,2]>-.02,-.03-q[...,1],-.085-q[...,1])))
        for x in (-1,1):
            d=smin(d,ell(q,(x*.086,-.030,-.004),(.026,.078,.044)),.022); d=smin(d,ell(q,(x*.074,-.092,.012),(.026,.026,.032)),.012)
            d=smin(d,cone(q,V(x*.020+.012,.106,.056),V(x*.086,.010,.040),.020,.017),.024)
        d=smin(d,ell(q,(0,-.055,-.088),(.074,.066,.040)),.03)
        return d-.0028*np.sin(q[...,0]*120+q[...,1]*70+q[...,2]*60)
    def top(s):
        t=s.sleeves(.013,.36,1.14,.035)
        def card(p):
            d=t(p,.80,flare=.012,neck=((0,1.40,.035),(.070,.075,.10)),yt=1.374)
            for sd in 'LR':
                sh=s.B['uarm'+sd][1]; a=s.hand[sd][1]; u=(p-sh)@a; d=np.minimum(d,np.maximum(s.arm(p,sd,.022,1.1),np.maximum(.32-u,u-.36)))
            return d
        s.add('top',card,(-.52,.76,-.2),(.52,1.43,.22),.0066,TOR,.038,'top')
        s.add('shirt',lambda p:np.maximum(s.trunk(p)-.004,np.maximum(np.maximum(1.18-p[...,1],p[...,1]-1.372),np.abs(p[...,0])-.02-.30*np.clip(p[...,1]-1.18,0,1))),(-.16,1.16,-.1),(.16,1.40,.17),.005,TOR,.05,'shirt')
        s.add('legs',s.legs(.010,.09,.93,1.03,.006),(-.25,.06,-.19),(.25,.96,.19),.0066,LEG,.055,'legs'); shoes(s); armparts(s,.335)
    person('mom',dict(jw=.052,cw=.021,nose=(.001,.0095),nk=.044,sc=1.16),tr,top,hair,hipy=.86,waisty=.985,chesty=1.14,shy=1.325,shx=.158,necky=1.375,heady=1.530,headr=.108,ua=.265,fa=.235,ar=(.041,.034,.024),hipx=.080,th=.385,sn=.395,lr=(.082,.054,.040),hs=.88,fs=.96)
def glasses(s,sc):
    y=s.heady; 
    def f(p):
        q=(p-V(0,y,.012))/sc; d=np.full(p.shape[:-1],9.)
        for x in (-1,1):
            r=np.linalg.norm((q[...,:2]-np.array([x*.034,.011]))*np.array([1,1.15]),axis=-1)
            d=np.minimum(d,np.maximum(np.abs(r-.027)-.0034,np.abs(q[...,2]-.092)-.0035))
            d=np.minimum(d,cone(q,V(x*.060,.014,.090),V(x*.088,.010,-.005),.003,.003))
        d=np.minimum(d,cone(q,V(-.008,.016,.096),V(.008,.016,.096),.003,.003)); return d*sc
    s.add('glasses',f,(-.13,y-.07,-.02),(.13,y+.08,.14),.0028,['head'],.05,'glasses',.0025)
def teacher():
    tr=[(.83,.11,.09,0),(.97,.138,.104,0),(1.10,.122,.096,.004),(1.24,.140,.102,.004),(1.38,.146,.098,0),(1.48,.128,.084,-.006),(1.54,.080,.066,-.008),(1.59,.05,.052,-.008)]
    def hair(q,p):   # bald crown, grey sides, thin comb-over
        d=cap(q,.011,lambda q:np.maximum(q[...,1]-.052,np.where(q[...,2]>.012,.9,np.where(q[...,2]>-.03,-.012-q[...,1],-.055-q[...,1]))))
        for i in range(4): d=np.minimum(d,cone(q,V(-.070,.060+.004*i,-.040+.020*i),V(.052,.106-.003*i,-.030+.020*i),.0045,.0028))
        for x in (-1,1): d=smin(d,cone(q,V(x*.030,.040,.088),V(x*.056,.040,.074),.006,.005),.003)
        return d-.0016*np.sin(q[...,1]*190+q[...,2]*90)
    def top(s):
        t=s.sleeves(.013,.55,1.12,.035)
        def coat(p):
            d=t(p,.84,flare=.034,neck=((0,1.58,.035),(.066,.07,.10)),yt=1.56)
            for x in (-1,1): d=smin(d,ell(p,(x*.158,1.492,0),(.05,.024,.056)),.02)
            return np.maximum(d,-np.maximum(np.maximum(np.abs(p[...,0])-(.99-p[...,1])*.35,p[...,1]-.99),.02-p[...,2]))
        s.add('top',coat,(-.62,.80,-.19),(.62,1.60,.2),.0075,TOR,.038,'top')
        def shirt(p):
            d=np.maximum(np.abs(sect(p,[(1.50,.076,.070,-.004),(1.545,.062,.062,-.006),(1.595,.057,.059,-.006)],0))-.005,np.maximum(1.50-p[...,1],p[...,1]-1.588))
            for sd in 'LR':
                sh=s.B['farm'+sd][1]; a=s.hand[sd][1]; u=(p-sh)@a; d=np.minimum(d,np.maximum(s.arm(p,sd,.011,1.05),np.maximum(.20-u,u-.262)))
            return d
        s.add('shirt',shirt,(-.62,1.0,-.12),(.62,1.62,.13),.0055,TOR,.05,'shirt')
        s.add('legs',s.legs(.011,.09,1.02,1.04,.008),(-.25,.06,-.19),(.25,1.06,.19),.0075,LEG,.055,'legs'); shoes(s); armparts(s,.525); glasses(s,1.12)
    person('teacher',dict(jw=.050,cw=.022,nose=(.016,.0125),nk=.046,sc=1.12),tr,top,hair,hipy=.98,waisty=1.12,chesty=1.30,shy=1.495,shx=.168,necky=1.545,heady=1.735,ua=.305,fa=.275,ar=(.043,.035,.026),th=.445,sn=.455,lr=(.076,.052,.040))
KTR=[(.52,.09,.075,0),(.65,.116,.092,0),(.75,.104,.086,.006),(.88,.116,.086,.004),(.97,.112,.076,0),(1.025,.078,.058,-.004),(1.075,.040,.042,-.004)]
KID=dict(hipy=.65,waisty=.75,chesty=.88,shy=1.0,shx=.132,necky=1.04,heady=1.175,headr=.104,ua=.205,fa=.185,ar=(.036,.030,.022),hipx=.062,th=.295,sn=.30,lr=(.062,.046,.036),hs=.74,fs=.80)
def kid(name,o,hair,long=False,extra=None):
    def top(s):
        end=.375 if long else .13; t=s.sleeves(.013,end,1.2,.03)
        s.add('top',lambda p:t(p,.60,flare=.014,neck=((0,1.075,.012),(.062,.045,.066)),yt=1.052),(-.45,.56,-.15),(.45,1.09,.16),.0065,TOR,.032,'top')
        s.add('legs',s.legs(.005,.10,.70,1.06,.008),(-.2,.07,-.14),(.2,.73,.14),.0065,LEG,.045,'legs'); shoes(s,.02); armparts(s,.35 if long else .11)
        if extra: extra(s)
    person(name,dict(dict(jw=.054,cw=.018,nose=(-.006,.0088),nk=.036,sc=1.12),**o),KTR,top,hair,**KID)
def eddie():
    def hair(q,p):   # a cloud of tight curls
        d=cap(q,.024,lambda q:np.where(q[...,2]>.0,.064-q[...,1]-.10*np.abs(q[...,0]),np.where(q[...,2]>-.03,.012-q[...,1],-.052-q[...,1])))
        n=np.sin(q[...,0]*115+1)*np.sin(q[...,1]*110)*np.sin(q[...,2]*115+2); return d-.0085*n-.004
    def phones(s):
        y=s.shy
        def f(p):   # headphones round the neck
            q=p-V(0,y+.045,.012); r=np.linalg.norm(q[...,[0,2]]/np.array([1,.92]),axis=-1)
            d=np.maximum(np.maximum(np.abs(r-.077)-.008,np.abs(q[...,1])-.010),q[...,2]-.035)
            for x in (-1,1): d=np.minimum(d,rbox(p,V(x*.062,y+.026,.074),(V(x*.55,0,.83),V(0,1,0),V(-.83,0,x*.55)),(.017,.034,.030),.012))
            return d
        s.add('phones',f,(-.13,y-.05,-.1),(.13,y+.09,.14),.0035,['chest'],.05,'phones',.004)
    kid('eddie',dict(jw=.056,ear=1.75),hair,True,phones)
def girl():
    def hair(q,p):
        d=cap(q,.016,lambda q:np.where(q[...,2]>.0,.066-q[...,1]-.25*np.abs(q[...,0]),np.where(q[...,2]>-.02,-.0-q[...,1],-.07-q[...,1])))
        for x in (-1,1):
            d=np.minimum(d,ell(q,(x*.118,.060,-.028),(.016,.016,.016))); d=smin(d,ell(q,(x*.146,.026,-.028),(.032,.052,.030)),.006); d=smin(d,cone(q,V(x*.150,.0,-.028),V(x*.158,-.058,-.022),.024,.004),.01)
        return d-.0022*np.sin(q[...,0]*130+q[...,1]*60)
    kid('girl',{},hair)
def boy():
    def hair(q,p):
        d=cap(q,.013,lambda q:np.where(q[...,2]>.0,.060-q[...,1]-.12*np.abs(q[...,0]),np.where(q[...,2]>-.03,.015-q[...,1],-.045-q[...,1])))
        for i,(x,z) in enumerate([(-.05,.05),(-.018,.066),(.018,.062),(.05,.045),(0,.02),(-.045,0),(.045,0)]): d=smin(d,cone(q,V(x,.092,z),V(x*1.25+.012,.138,z+.022),.022,.004),.010)
        return d
    kid('boy',dict(jw=.058),hair)
if __name__=='__main__':
    J=dict(kid=lambda:hero('kid'),janitor=lambda:hero('janitor'),boss=lambda:hero('boss'),hoodie=lambda:hero('hoodie'),shirt=lambda:hero('shirt'),robe=lambda:hero('robe'),mayor=mayor,mom=mom,teacher=teacher,eddie=eddie,girl=girl,boy=boy)
    from concurrent.futures import ProcessPoolExecutor
    names=sys.argv[1:] or list(J)
    ps=[os.fork() or (J[n](),os._exit(0)) for n in names]
    bad=[os.waitpid(p,0)[1] for p in ps]; sys.exit(any(bad))
