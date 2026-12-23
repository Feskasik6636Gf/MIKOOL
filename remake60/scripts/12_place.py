"""Props put where the reference shows them: known points of the model + points read off the pictures + solved camera -> pose.
python3 scripts/12_place.py DUMP_DIR   -> blend/place/pNN.json {object:{scale,keys:{frame:[x,y,z,qw,qx,qy,qz]}}}"""
import sys,json,os,math,numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Ro
A=16/9; DD=sys.argv[1]
BUS=dict(band=(1.25,-4.67,1.77),low=(1.25,-4.8,.62),dl=(1.25,-4.56,1.047),dr=(1.25,-3.58,1.047),wh=(1.32,-2.90,.58),wr=(1.32,3.17,.58),ptl=(1.25,-1.60,1.42),pbl=(1.25,-1.60,.896),pc=(1.25,-.2,1.16),ptr=(1.25,1.2,1.42),pbr=(1.25,1.2,.896),bdr=(1.25,1.488,1.767),dsl=(1.25,1.53,.796),dsr=(1.25,2.376,.796),sf=(1.25,-1.95,.62),rr=(1.25,4.8,1.767),fw=(-1.0,-2.90,.58),gtr=(.70,-4.76,1.43),gbr=(.70,-4.80,.93),gtl=(-.70,-4.76,1.43),gbl=(-.70,-4.80,.93),l1=(.83,-4.80,1.22),l2=(1.06,-4.80,1.22),k1=(-.83,-4.80,1.22),am=(.72,-4.82,.955),tf=(1.25,-4.7,3.0),tr=(1.25,4.7,3.0),ln=(.945,-4.77,1.22),lf=(-.945,-4.77,1.22),wfl=(-1.125,-4.68,1.75),wfr=(1.125,-4.68,1.75),wft=(-1.125,-4.56,2.66),sl=(-1.15,-4.58,2.84),sr=(1.15,-4.58,2.84))
W,H_=8.6,4.6; BRD=dict(TL=(-W/2,0,H_/2),TR=(W/2,0,H_/2),BL=(-W/2,0,-H_/2),BR=(W/2,0,-H_/2)); EDGE=dict(T=('TL','TR'),B=('BL','BR'),L=('TL','BL'),R=('TR','BR'))
# frame -> {point: (x,y) in frame fractions}
P={1:dict(bus=dict(pts=BUS,scale=.68,lines={36:(.99,.475),42:(1.,.43),45:(1.,.36),48:(1.,.30),50:(1.,.27),52:(1.,.225)},joint=(2,13,15,18,25,30,36,52,54,56,57,58,60),keys={2:dict(wh=(0.6071, 0.66),wr=(0.6443, 0.66),tf=(0.5829, 0.6143),tr=(0.6629, 0.6114)),8:dict(wh=(0.584, 0.6383),wr=(0.6358, 0.6407),tf=(0.5605, 0.5852),tr=(0.6506, 0.5877)),13:dict(wh=(.557,.595),wr=(.652,.605),pc=(.595,.587),tf=(.525,.503),tr=(.685,.533)),15:dict(wh=(.533,.547),wr=(.666,.573),pc=(.588,.54),tf=(.482,.41),tr=(.708,.472)),
18:dict(wh=(.452,.472),wr=(.70,.583),pc=(.559,.49),ptl=(.50,.438),pbr=(.612,.525),tf=(.403,.22),tr=(.775,.42)),20:dict(wh=(.376,.37),wr=(.763,.608),ptl=(.464,.344),ptr=(.63,.426),pbr=(.627,.494),bdr=(.657,.404)),22:dict(wh=(.319,.215),wr=(.8545,.627),ptl=(.45,.182),ptr=(.6775,.361),pbr=(.662,.436),pbl=(.435,.271),bdr=(.706,.3475)),
25:dict(wh=(.234,-.02),wr=(.995,.629),ptl=(.423,.02),ptr=(.749,.254),pbr=(.727,.3816),pbl=(.40,.095),bdr=(.797,.242)),30:dict(pbr=(.756,.349),ptr=(.773,.213),pbl=(.34,0.),bdr=(.8325,.165),dsl=(.811,.392),dsr=(.916,.463)),36:dict(pbr=(.785,.293),ptr=(.811,.128),bdr=(.874,.085),dsl=(.852,.332),dsr=(.984,.409),sf=(.21,.085)),
42:dict(pbr=(.83,.191),ptr=(.85,.02),dsl=(.919,.225),sf=(.1885,.109),fw=(.25,.39)),45:dict(pbr=(.85,.13),dsl=(.945,.15),sf=(.18,.13),fw=(.29,.395)),48:dict(pbr=(.84,.065),dsl=(.947,.07),sf=(.18,.14),fw=(.32,.40)),50:dict(pbr=(.765,.035),dsl=(.87,.025),sf=(.14,.155),fw=(.31,.41)),52:dict(wh=(.027,.182),ptl=(.2125,.017),pbl=(.198,.15),ptr=(.6077,-.005),pbr=(.601,.126),dsl=(.667,.121),dsr=(.825,.114),sf=(.161,.271)),
54:dict(wh=(.0593,.279),wr=(.859,.198),ptl=(.201,.1465),pbl=(.196,.254),ptr=(.493,.112),pbr=(.491,.218),dsl=(.531,.211)),56:dict(wh=(.137,.464),wr=(.735,.3525),ptl=(.248,.344),pbl=(.247,.422),ptr=(.477,.302),pbr=(.477,.388),dsl=(.513,.382),rr=(.917,.13)),57:dict(wh=(.165,.434),wr=(.657,.344),ptl=(.255,.344),ptr=(.444,.314),pbr=(.444,.388),rr=(.829,.1556)),
58:dict(wh=(.183,.43),wr=(.582,.348),ptl=(.253,.338),ptr=(.411,.305),pbr=(.411,.37),rr=(.731,.181)),60:dict(wh=(.5417,.471),wr=(.83,.526),ptl=(.592,.373),ptr=(.7317,.434),pbr=(.731,.4815),ln=(.286,.3556),lf=(.172,.452),wfr=(.308,.193))})),
   3:dict(bus=dict(pts=BUS,scale=1.,rel=1,joint=(79,84),wl={f:[((-1.125,-4.68,1.70),(1.125,-4.68,1.70),q) for q in Q] for f,Q in {79:((.475,.30),(.90,.035)),84:((.447,.315),(.92,.0)),90:((.449,.366),(.97,0)),95:((.447,.446),(1.,.037)),98:((.349,.534),(.674,0)),99:((.29,.551),(.586,0))}.items()},
keys={79:dict(gtr=(.795,.535),gbr=(.80,.94),l1=(.8645,.752),l2=(.969,.741)),84:dict(gtr=(.779,.549),gbr=(.785,.983),l1=(.832,.782),l2=(.94,.774)),90:dict(gtr=(.762,.629),l1=(.803,.893),l2=(.918,.893)),95:dict(gtr=(.773,.764),l1=(.818,1.054),l2=(.935,1.06)),98:dict(gtr=(.762,.60),l1=(.865,.866),l2=(.975,.806)),99:dict(gtr=(.7055,.527),gbr=(.863,.917),l1=(.849,.784),l2=(.949,.704))})),
   2:dict(bus=dict(pts=BUS,scale=.92,z=(.10,1.6),keys={62:dict(wfl=(.607,.365),wfr=(.825,.265),low=(.868,.575),band=(.852,.275),ln=(.782,.435),lf=(.614,.482),dl=(.874,.445)),63:dict(band=(.568,.33),low=(.578,.692),dl=(.593,.522),dr=(.683,.53),wh=(.825,.665),ptl=(.907,.505),pbl=(.908,.62),ln=(.505,.515),wfr=(.553,.318),wfl=(.41,.408)),64:dict(band=(.534,.366),low=(.55,.682),dl=(.568,.525),dr=(.648,.518),wh=(.79,.61),ptl=(.862,.447),pbl=(.867,.55),ln=(.489,.538),wfr=(.518,.36),wfl=(.402,.46)),65:dict(band=(.503,.383),low=(.52,.702),dl=(.537,.548),dr=(.62,.54),wh=(.765,.63),ptl=(.848,.455),pbl=(.855,.565),ln=(.461,.56),wfr=(.49,.378)),66:dict(band=(.478,.365),low=(.495,.705),dl=(.515,.54),dr=(.605,.535),wh=(.752,.625),ptl=(.838,.445),pbl=(.84,.55),ln=(.434,.548),wfl=(.355,.42)),70:dict(band=(.47,.295),low=(.475,.685),dl=(.503,.495),dr=(.603,.49),wh=(.765,.62),ptl=(.86,.435),pbl=(.858,.56),ln=(.412,.505),wfl=(.322,.385)),76:dict(band=(.518,.285),low=(.535,.68),dl=(.545,.485),dr=(.648,.48),wh=(.80,.615),ptl=(.892,.435),pbl=(.89,.555),ln=(.455,.49),wfl=(.357,.36))})),
   4:dict(bus=dict(pts=BUS,scale=.92,keys={101:dict(wh=(.643,.415),ln=(.525,.65),lf=(.458,.715),sl=(.325,.56),sr=(.372,.45),pc=(.655,.19)),103:dict(wh=(.628,.335),wr=(.636,.115),ln=(.588,.45),lf=(.543,.525),sl=(.47,.455),sr=(.507,.375),pc=(.613,.225)),105:dict(wh=(.602,.365),wr=(.587,.215),ln=(.588,.428),lf=(.557,.48),sl=(.515,.445),sr=(.55,.37)),107:dict(wh=(.565,.365),wr=(.55,.285),ln=(.565,.405),lf=(.545,.42),sl=(.522,.41),sr=(.54,.365))}),
         score=dict(board=1,pan=1,keys={103:dict(TL=(.703,.585),BL=(.74,.875),T=[(.85,.51),(1,.44)],B=[(1,.83)]),105:dict(TL=(.663,.705),TR=(.965,.59),BL=(.695,.995)),107:dict(TL=(.617,.748),TR=(.90,.695),L=[(.645,1.)]),110:dict(TL=(.565,.785),TR=(.835,.77)),120:dict(TL=(.545,.79),TR=(.80,.785))},guess=(8,14,9,-20))),
   40:dict(score=dict(board=1,keys={848:dict(BL=(.34,.065),B=[(.70,-.03)]),856:dict(BL=(.37,.205),B=[(.70,.115),(1,.03)],L=[(.385,.02)])},guess=(5,14,9,-10))),
   42:dict(score=dict(board=1,keys={890:dict(BL=(0.,.235),BR=(.605,.258),L=[(.012,.02)],R=[(.60,.05)],F=(.10,.645))},guess=(-3,14,8,0))),
   47:dict(score=dict(board=1,keys={950:dict(TL=(.73,.22),BL=(.745,.54),T=[(.90,.065)],B=[(1,.455)]),956:dict(TL=(.73,.225),BL=(.735,.545),T=[(.90,.075)],B=[(1,.465)],F=(.80,.765)),961:dict(TL=(.722,.225),BL=(.733,.545))},guess=(14,2,8,-40))),
   48:dict(score=dict(board=1,keys={971:dict(TL=(.185,.10),TR=(.945,.11),BR=(.915,.925),BL=(.145,.82)),979:dict(TL=(.175,.125),TR=(.915,.075),BR=(.92,.895),BL=(.155,.83)),991:dict(TL=(.185,.19),TR=(.855,.07),BR=(.89,.85),BL=(.17,.85))},guess=(6,10,9,0)))}
def proj(c,p): e,d,r,u,fv=[np.array(x,float) for x in c]; q=p-e; z=(q*d).sum(-1); zz=np.maximum(z,.2); h=2*zz*math.tan(math.radians(float(fv))/2); return np.stack([.5+(q*r).sum(-1)/h/A,.5-(q*u).sum(-1)/h],-1),z
def camera(n):
    C={int(k):v for k,v in json.load(open(f'{DD}/d_{n:02d}.json'))['cam'].items()}
    return lambda f:C[min(C,key=lambda x:abs(x-f))]
os.makedirs('blend/place',exist_ok=True); S_=np.array([A,1.])
for n in(map(int,sys.argv[2:]) if len(sys.argv)>2 else P):
    cam=camera(n); out={}; dz={}
    def turn(c,a): R_=Ro.from_euler('z',-a,degrees=True).as_matrix(); return [c[0],R_@np.array(c[1]),R_@np.array(c[2]),R_@np.array(c[3]),c[4]]
    for name,o in P[n].items():
        K=o['keys']
        if o.get('board'):   # one standing board for the whole shot
            def res(v,full=False):
                M=Ro.from_euler('z',v[3],degrees=True).as_matrix(); r=[]
                for f,q in K.items():
                    c=cam(f); i_=sorted(K).index(f); c=turn(c,v[4+i_]) if o.get('pan') and i_ else c
                    for k,x in q.items():
                        if k in BRD: a,z=proj(c,M@np.array(BRD[k])*v[4]+v[:3]); r+=list((a-np.array(x))*S_)
                        elif k=='F': a,z=proj(c,np.append((M@np.array([-W*.34,.28,0])*v[4]+v[:3])[:2],0.)); r+=list((a-np.array(x))*S_*.5)
                        else:
                            a,_=proj(c,M@np.array(BRD[EDGE[k][0]])*v[4]+v[:3]); b,_=proj(c,M@np.array(BRD[EDGE[k][1]])*v[4]+v[:3]); t=(b-a)*S_; t/=np.linalg.norm(t)+1e-6
                            for y in x: w=(np.array(y)-a)*S_; r.append((w[0]*t[1]-w[1]*t[0])*.7)
                r+=[(v[4]-1.45)*o.get('ws',1.),(v[2]-8.08)*.3*o.get('ws',1.)]; return np.array(r)
            best=None; g=o['guess']; e,d=np.array(cam(sorted(K)[0])[0]),np.array(cam(sorted(K)[0])[1])
            for D in(9,14,20,26):
                for yw in(-50,-25,0,25,50):
                    s=least_squares(res,[*(e+d*D)[:2],8.08,yw+math.degrees(-math.atan2(d[0],d[1])),1.45]+([0.]*(len(K)-1) if o.get('pan') else []),loss='soft_l1',f_scale=.03)
                    if best is None or s.cost<best.cost: best=s
            v=best.x; r=res(v)
            if o.get('pan'):   # the tripod turns: write the turn into the camera of the shot
                X=sorted(K); da=[0.,*v[5:]]; fn=f'blend/cam/k_{n:02d}.json'; kc=json.load(open(fn)); [q_.__setitem__('az',round(q_['az']+math.radians(float(np.interp(int(f_),X,da))),5)) for f_,q_ in kc.items()]; json.dump(kc,open(fn,'w')); print('turn',dict(zip(X,np.round(da,1))))
            if 1: print(n,name,'px %.1f'%(np.abs(r[:-2]).mean()*1080),v.round(2),'r %.1f'%np.hypot(*v[:2]),'bottom %.1f'%(v[2]-H_/2*v[4]),(np.abs(r)*1080).round()); q=Ro.from_euler('z',v[3],degrees=True).as_quat(); out[name]=dict(scale=round(float(v[4]),4),keys={min(K):[*v[:3].round(4).tolist(),*[round(float(x),5) for x in(q[3],q[0],q[1],q[2])]]})
        else:
            out[name]=dict(scale=o['scale'],keys={}); prev=None
            for f,q in sorted(K.items()):
                L=np.array([o['pts'][k] for k in q],float)*o['scale']; X=np.array(list(q.values())); c=cam(f); e,d,r_,u_=[np.array(x) for x in c[:4]]
                def res(v): a,z=proj(c,Ro.from_rotvec(v[3:]).apply(L)+v[:3]); return np.concatenate([((a-X)*S_).ravel(),np.minimum(z-1,0)])
                best=None; G=[prev] if prev is not None else []
                for D in(4,7,12,20,35):
                    for yw in range(-180,180,45):
                        for pit in((0,) if n==2 else (0,60,-60,110)): G.append(np.concatenate([e+d*D,(Ro.from_euler('z',yw,degrees=True)*Ro.from_euler('x',pit,degrees=True)).as_rotvec()]))
                for g in G:
                    s=least_squares(res,g,loss='soft_l1',f_scale=.02,max_nfev=60)
                    if best is None or s.cost<best.cost*(.8 if prev is not None else 1): best=s
                v=best.x; prev=v; print(n,name,f,'px %.1f'%(np.abs(res(v)).mean()*1080),v[:3].round(2),Ro.from_rotvec(v[3:]).as_euler('zxy',degrees=True).round(1),flush=True); z=Ro.from_rotvec(v[3:]).as_quat(); out[name]['keys'][f]=[*v[:3].round(4).tolist(),*[round(float(x),5) for x in(z[3],z[0],z[1],z[2])]]
        if o.get('joint'):   # one smooth motion through all frames, started from a sound frame
            F=sorted(K); JR=o['joint']; Q0=out[name]['keys']; from scipy.spatial.transform import Slerp; sl=Slerp(JR,Ro.from_quat([[*Q0[f][4:],Q0[f][3]] for f in JR])); X0=np.array([np.r_[[np.interp(f,JR,[Q0[g][i] for g in JR]) for i in range(3)],sl(min(JR[-1],max(JR[0],f))).as_rotvec()] for f in F]); Cc={f:[np.array(x) if i<4 else x for i,x in enumerate(cam(f))] for f in F}; E_={f:Cc[f][0]*(1 if o.get('rel') else 0) for f in F}
            if o.get('rel'): X0[:,:3]=[X0[F.index(JR[0]),:3]-E_[JR[0]]+E_[f] for f in F]
            def J(x,full=False):
                V=x.reshape(-1,6); r=[]; px={}
                for v,f in zip(V,F):
                    L=np.array([o['pts'][k] for k in K[f]],float)*o['scale']; a,z=proj(Cc[f],Ro.from_rotvec(v[3:]).apply(L)+v[:3]); w=((a-np.array(list(K[f].values())))*S_).ravel(); px[f]=np.abs(w).mean()*1080; lq=o.get('lines',{}).get(f)
                    for A3,B3,lp in o.get('wl',{}).get(f,()): b_,_=proj(Cc[f],Ro.from_rotvec(v[3:]).apply(np.array([A3,B3])*o['scale'])+v[:3]); p_,q_=b_*S_; g_=q_-p_; r.append([((lp[0]*S_[0]-p_[0])*g_[1]-(lp[1]*S_[1]-p_[1])*g_[0])/(np.hypot(*g_)+1e-6)])
                    if lq: b_,_=proj(Cc[f],Ro.from_rotvec(v[3:]).apply(np.array([[1.25,-1.95,.62],[1.25,.6,.62]])*o['scale'])+v[:3]); p_,q_=b_*S_; g_=q_-p_; r.append([((lq[0]*S_[0]-p_[0])*g_[1]-(lq[1]*S_[1]-p_[1])*g_[0])/(np.hypot(*g_)+1e-6)])
                    r.append(np.r_[w,np.minimum(z-1,0)])
                for i in range(1,len(F)): d=F[i]-F[i-1]; r.append((V[i,:3]-E_[F[i]]-V[i-1,:3]+E_[F[i-1]])*.012/d**.5); r.append((Ro.from_rotvec(V[i,3:])*Ro.from_rotvec(V[i-1,3:]).inv()).as_rotvec()*.025/d**.5)
                return px if full else np.concatenate(r)
            s=least_squares(J,X0.ravel(),loss='soft_l1',f_scale=.02,max_nfev=400); px=J(s.x,True)
            for f,v in zip(F,s.x.reshape(-1,6)): print(n,name,'joint',f,'px %.1f'%px[f],v[:3].round(2),Ro.from_rotvec(v[3:]).as_euler('zxy',degrees=True).round(1)); z=Ro.from_rotvec(v[3:]).as_quat(); out[name]['keys'][f]=[*v[:3].round(4).tolist(),*[round(float(x),5) for x in(z[3],z[0],z[1],z[2])]]
    if n==4:   # the bus becomes a dot: same heading, 2.8 times further along the line of sight
        c=cam(110); e,d,r_,u_=[np.array(x) for x in c[:4]]; h=2*math.tan(math.radians(c[4])/2); q=out['bus']['keys'][107]; D=np.linalg.norm(np.array(q[:3])-e)*2.8; v=d+r_*(.018*A*h)+u_*(.17*h); out['bus']['keys'][110]=[*(e+v/np.linalg.norm(v)*D).round(3).tolist(),*q[3:]]; out['bus']['fly']=1
    json.dump(out,open(f'blend/place/p{n:02d}.json','w'))
