"""Shot 51: camera path and the size of the shop from points read by eye. python3 scripts/20_market_fit.py"""
import numpy as np, math, json
from scipy.optimize import least_squares
O={1058:dict(ctL=(.05,.845),ctR=(.95,.655),h3=(.845,.253),jb=(.49,.935)),
1070:dict(h0=(.055,.593),h3=(.85,.47),t0=(.05,.47),t1=(.142,.455),t2=(.225,.445),jx=(.622,.62),p2b=(.822,.335)),
1072:dict(ctL=(.19,.836),ctR=(.70,.756),ct3=(1.0,.703),h0=(.11,.53),h3=(.827,.443),t0=(.105,.425),t1=(.18,.41),t2=(.255,.40),jb=(.578,.862),dBL=(.945,.29),rTL=(.97,.436),crT=(.185,.695),p2b=(.805,.33)),
1076:dict(ctL=(.25,.815),ctR=(.80,.76),h0=(.175,.58),h3=(.818,.527),t0=(.173,.495),t1=(.24,.485),t2=(.307,.48),jb=(.545,.845),dTL=(.85,.115),dBL=(.85,.368),rTL=(.885,.495),crT=(.185,.673),p2b=(.797,.43)),
1081:dict(cS=(.375,.13),cR=(.518,.14),ctL=(.30,.825),ctR=(.75,.79),h0=(.25,.63),h3=(.793,.606),t0=(.253,.55),t1=(.313,.547),t2=(.365,.545),jb=(.54,.855),dTL=(.785,.28),dBL=(.785,.47),rTL=(.82,.575),crT=(.245,.70),crB=(.248,.885),p2b=(.787,.52)),
1089:dict(sTR=(.250,.062),sBR=(.250,.165),cS=(.410,.189),cR=(.542,.196),wL=(.545,.553),p2t=(.785,.125),p2b=(.788,.545),dTL=(.748,.352),dTR=(.938,.356),dBR=(.938,.521),dBL=(.748,.512),rTL=(.785,.61),crT=(.283,.708),crB=(.290,.886),ctL=(.35,.80),ctR=(.70,.794),h0=(.297,.643),h2=(.630,.637),t0=(.300,.574),t1=(.350,.573),jb=(.54,.843)),
1097:dict(sTR=(.275,.05),sBR=(.275,.165),cS=(.425,.20),cR=(.565,.20),p2t=(.815,.11),dTL=(.748,.345),dTR=(.955,.348),dBR=(.955,.53),dBL=(.748,.525),rTL=(.79,.615),crT=(.27,.715),crB=(.272,.90),ctL=(.33,.815),ctR=(.70,.81),h0=(.335,.643),h2=(.652,.642),t0=(.32,.575),t1=(.372,.575),jb=(.53,.86)),
1103:dict(cS=(.445,.20),cR=(.588,.205),p2t=(.84,.10),dTL=(.75,.34),dTR=(.97,.34),dBR=(.97,.53),dBL=(.75,.525),rTL=(.79,.62),crT=(.25,.72),crB=(.255,.91),ctL=(.30,.825),ctR=(.72,.825),h0=(.325,.646),h2=(.674,.645),t0=(.332,.577),t1=(.386,.577),t2=(.436,.577),jb=(.527,.87)),
1110:dict(sTR=(.275,.046),sBR=(.275,.16),cS=(.453,.196),cR=(.597,.20),wL=(.602,.548),p2t=(.867,.093),dTL=(.740,.343),dTR=(.968,.343),dBR=(.968,.534),dBL=(.740,.527),rTL=(.792,.633),crT=(.215,.735),crB=(.223,.93),ctL=(.30,.842),ctR=(.70,.842),h0=(.327,.654),h2=(.685,.655),t0=(.336,.582),t1=(.387,.582),t2=(.4375,.582),jb=(.509,.893)),
1118:dict(sTR=(.245,.043),sBR=(.245,.157),cS=(.430,.20),cR=(.572,.203),wL=(.585,.559),p2t=(.848,.10),dTL=(.700,.342),dTR=(.935,.345),dBR=(.935,.548),dBL=(.700,.536),rTL=(.760,.648),crT=(.160,.758),crB=(.165,.945),ctL=(.30,.857),ctR=(.70,.857),h0=(.315,.669),h2=(.668,.669),t0=(.312,.592),t1=(.369,.592),t2=(.422,.592)),
1122:dict(sTR=(.232,.043),sBR=(.232,.157),cS=(.425,.20),cR=(.568,.206),wL=(.575,.559),p2t=(.842,.10),dTL=(.690,.342),dTR=(.925,.345),dBR=(.925,.548),dBL=(.690,.536),rTL=(.752,.651),crT=(.148,.758),crB=(.152,.945),ctL=(.30,.86),ctR=(.70,.86),h0=(.308,.674),h2=(.660,.674))}
D=dict(sx=(-1.0,.3),sy=(.75,.2),s1=(2.2,.3),s0=(1.95,.3),cx=(-.35,.2),cx2=(.1,.2),cy=(.75,.15),cz=(1.9,.2),wx=(.12,.2),wy=(1.1,.15),wz=(1.12,.05),px=(1.1,.3),pz=(2.2,.3),d0=(.75,.3),d1=(1.3,.3),dz0=(1.35,.15),dz1=(1.7,.15),dy=(-.15,.15),rx=(.85,.3),rz=(1.2,.1),ry=(-.2,.1),kx=(-.75,.2),ky=(-.35,.12),k1=(1.25,.1),k0=(1.0,.03),by=(.70,.12),bz=(1.08,.04),h0x=(-.51,.2),hp=(.437,.1),h3x=(.80,.2),hz=(1.0,.06),t0x=(-.51,.2),tp=(.131,.03),ty=(1.14,.15),tz=(1.08,.05),jx=(0,.15),jy=(-.13,.1))
K=list(D); T0=np.array([D[k][0] for k in K]); TS=np.array([D[k][1] for k in K]); F=sorted(O); N=None
def pt(n,t):
    return dict(sTR=(t['sx'],t['sy'],t['s1']),sBR=(t['sx'],t['sy'],t['s0']),cS=(t['cx'],t['cy'],t['cz']),cR=(t['cx2'],t['cy'],t['cz']),wL=(t['wx'],t['wy'],t['wz']),p2t=(t['px'],t['wy'],t['pz']),p2b=(t['px'],t['wy'],t['wz']),dTL=(t['d0'],t['dy'],t['dz1']),dTR=(t['d1'],t['dy'],t['dz1']),dBR=(t['d1'],t['dy'],t['dz0']),dBL=(t['d0'],t['dy'],t['dz0']),rTL=(t['rx'],t['ry'],t['rz']),crT=(t['kx'],t['ky'],t['k1']),crB=(t['kx'],t['ky'],t['k0']),jb=(t['jx'],t['jy']-.05,.98),jx=(t['jx'],t['jy'],1.15),h0=(t['h0x'],t['by'],t['hz']),h2=(t['h0x']+2*t['hp'],t['by'],t['hz']),h3=(t['h3x'],t['by'],t['hz']),t0=(t['t0x'],t['ty'],t['tz']),t1=(t['t0x']+t['tp'],t['ty'],t['tz']),t2=(t['t0x']+2*t['tp'],t['ty'],t['tz']))[n]
def axes(az,el,ro):
    d=np.array([math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),-math.sin(el)]); r=np.array([math.cos(az),-math.sin(az),0]); u=np.cross(r,d); return d,r*math.cos(ro)+u*math.sin(ro),u*math.cos(ro)-r*math.sin(ro)
def res(v,f,t):
    d,r,u=axes(*v[3:6]); T=math.exp(v[6]); o=[]
    for n,(x,y) in O[f].items():
        if n[:2] in('ct','bd'):   # points on a line along x: height where the ray crosses the plane of the edge
            q=d+r*((x-.5)*32/9*T)-u*((y-.5)*2*T); Y,Z=(0,.98) if n[:2]=='ct' else (t['by'],t['bz']-.05); s=(Y-v[1])/q[1]; o.append((v[2]+q[2]*s-Z)/s/(2*T))
        else:
            p=np.array(pt(n,t))-v[:3]; z=max(p@d,.05); o+=[(p@r)/z/(2*T)-(x-.5)*16/9,((p@u)/z/(2*T)+(y-.5))*(n!='jx')]
    return o
V0=np.array([.1,-2.4,1.88,0,.17,0,math.log(.325)]); m=len(K)
def fun(q):
    t=dict(zip(K,T0+q[:m]*TS)); V=q[m:].reshape(-1,7); o=list(q[:m]*.004)
    for i,f in enumerate(F): o+=res(V[i],f,t); o+=[.01*(V[i,2]-1.88),.02*(V[i,4]-.17),.03*(V[i,5]),.03*(V[i,6]-math.log(.325))]
    for i in range(1,len(F)): o+=list((V[i]-V[i-1])*np.array([.004]*3+[.01]*3+[.05])*3/max(3,F[i]-F[i-1]))
    return np.array(o)
s=least_squares(fun,np.concatenate([np.zeros(m)]+[V0]*len(F)),loss='soft_l1',f_scale=.01,max_nfev=400,x_scale='jac'); t=dict(zip(K,T0+s.x[:m]*TS)); V=s.x[m:].reshape(-1,7)
print({k:round(float(v)*1.75 if k[-1]!='z' and k not in('s0','s1','pz','dz0','dz1','rz','k0','k1') else .98+(float(v)-.98)*1.75,3) for k,v in t.items()})
for v,f in zip(V,F): e=np.abs(res(v,f,t))*1080; print(f,'px %.1f max %.1f'%(e.mean(),e.max()),'eye',v[:3].round(2),'az el ro',np.degrees(v[3:6]).round(1),'fov',round(2*math.degrees(math.atan(math.exp(v[6]))),1))
K_=1.75   # the picture gives no absolute size: this one makes the shop fit the hero
json.dump({str(f):dict(eye=[round(float(v[0])*K_,4),round(float(v[1])*K_,4),round(.98+(float(v[2])-.98)*K_,4)],az=round(float(v[3]),5),el=round(float(v[4]),5),ro=round(float(v[5]),5),lt=round(float(v[6]),5)) for v,f in zip(V,F)},open('blend/cam/k_51.json','w'))
