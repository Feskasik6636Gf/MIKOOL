"""Sunset street: cameras + dimensions. Local axes: x to the right along the shop fronts (= -Y of the set), y towards the shops (= X). python3 scripts/16_sun_fit.py"""
import sys,math,numpy as np; sys.path.insert(0,'scripts'); from setfit import *
W=10.4; CC={'C':-.2,'H':-.2-W,'L':-.2-2*W,'F':-.2+W}; FX=8.
TH=dict(cF=(10.2,.6),cH=(-10.6,.5),cL=(-21.,.7),s=(1.2,.25),C=(3.6,.6),H=(3.2,.8),L=(3.1,.8),F=(1.5,.6),D=(-30.2,1.5),Dw=(2.6,.8),sy=(.67,.2),tz=(4.15,.4),ly=(1.3,.5),lz=(3.2,.5),t0=(-3.9,1),t1=(-1.9,1),t2=(.3,1),t3=(2.5,1),ty=(1.45,.4),tz_=(.6,.25),p1=(5.5,2),py=(1.3,.5),p1y=(3.4,.8),p2=(-14.,3),yw=(0.,.6),ky=(1.,.6),kz=(.145,.02),opx=(-13,2),opz=(2.35,.4),y1=(-2.75,1),y2=(-3.05,1),wh=(2.9,1.))
# the street as solved from the shop fronts alone; frozen, so every shot is measured against the same set
DIM=dict(cF=9.115,cH=-9.379,cL=-19.398,s=1.456,C=3.092,H=2.998,L=3.447,F=1.87,D=-30.532,Dw=5.16,sy=.491,tz=4.487,ly=-.472,lz=3.22,t0=-3.641,t1=-2.087,t2=-.644,t3=.789,ty=.878,tz_=.748,p1=.936,p1y=3.401,p2=-10.5,p2y=3.465,py=.95,ky=.64,kz=.153,yw=.35,opx=-12.476,opz=2.278,y1=-3.76,y2=-4.1)
if '--free' not in sys.argv: TH={k:(DIM.get(k,v[0]),1e-4) for k,v in {**TH,'p2y':(3.4,1)}.items()}; TH['TY']=(11.15,.6); TH['TU']=(11.3,.8); TH['TV']=(12.4,1)
else: sys.argv.remove('--free')
def point(n,t):
    if '.' in n: a,b=n.split('.'); c=t['D'] if a=='D' else CC['C'] if a=='C' else t['c'+a]; w=t['Dw'] if a=='D' else t[a]; return (c+(w if b=='tr' else -w),FX-t['sy'],t['tz'])
    if n=='lit': return (N,FX-t['ly'],t['lz'])
    if n=='kerb': return (N,t['ky'],t['kz'])
    if n in('t0','t1','t2','t3'): return (t[n],FX-t['ty'],t['tz_'])
    if n=='lp1': return (t['p1'],t['p1y'],N)
    if n=='lp2': return (t['p2'],t.get('p2y',3.4),N)
    if n=='lb': return (N,t['py'],t['kz'])
    if n=='wl': return (N,t['yw'],0)
    q={'pier':(-4.67,FX-.36,N),'pierL':(-14.25,FX-.36,N),'post':(-6.96,FX-.33,N),'postL':(-11.75,FX-.33,N),'aw':(N,FX-1.3,3.24),'ct':(N,FX-.25,1.13),'gb':(N,FX-.2,t['kz']),'kb':(N,t['ky'],0)}
    if n in q: return q[n]
    T={'thub':(-1.18,-1.6,.43),'tplate':(0,-2.78,.58),'tbadge':(0,-2.70,1.35),'thlR':(-.905,-2.64,1.18),'thlL':(.905,-2.64,1.18),'tgTR':(.66,-2.68,1.40),'tstR':(1.14,-2.57,1.56)}
    if n in T: a=T[n]; return (-t['TY']-a[1],-1.66+a[0],a[2])
    U={'badge':(0,-2.72,1.31),'bL':(-.075,-2.74,1.31),'bR':(.075,-2.74,1.31),'bT':(0,-2.74,1.383),'bB':(0,-2.74,1.237),'gTR':(.66,-2.68,1.40),'gBR':(.66,-2.68,.84),'gTL':(-.66,-2.68,1.40),'gBL':(-.66,-2.68,.84),'hlR':(-.905,-2.64,1.18),'hlL':(.905,-2.64,1.18),'plate':(0,-2.78,.58),'stL':(1.14,-2.57,1.56)}
    if n[0] in 'uv' and n[1:] in U: a=U[n[1:]]; return (-t['TU' if n[0]=='u' else 'TV']-a[1],-1.66+a[0],a[2])
    if n=='op': return (t['opx'],FX-.24,t['opz'])
    return (N,t[{'yl1':'y1','yl2':'y2','whl':'wh'}[n]],0)
O=load('scripts/sun_pts.txt')
def start(n,f,v,t):
    xs=[point(k,t)[0] for k,_,_ in O[f]]; xs=[x for x in xs if not math.isnan(x)]; c=np.mean(xs) if xs else 0
    if n==66: return [np.array([x,y,1.3,math.radians(a),0,0,-1.5]) for x,y,a in((-7.5,-2.6,-55),(-7.8,-3.5,-40),(-8,-5,-20),(-7.5,-8,-8),(-10,-4,-20))]
    if n>62 and n!=65: return [np.array([x,y,1.2,math.radians(-22 if n==69 else 0),0,0,-1.35]) for x in(-10,-7.5,-5) for y in(-10,-6,-3)]
    if n==57: return [np.array([12.,y,z,math.radians(a),.1,0,-1.13]) for y in(-2,-.6,.4) for z in(1.5,2.5) for a in(-80,-72)]
    if n in(60,61,65): return [np.array([c+dx,y,1.5,math.radians(a),0,0,l]) for dx in(8,16) for y in(0,2) for a in(-88,-65,-45) for l in(-1.2,-.8)]
    return [np.array([c+dx,y,1.4,-dx*.09,0,0,l]) for dx in(-4,0,4) for y in(-4,1) for l in(-1.4,-.9)]
def world(v): ex,ey=v[0],v[1]; v[0],v[1]=ey,-ex; v[3]+=math.pi/2; return v
# shoes on the road or the pavement and people standing straight give the size of the characters
CT={1345:('hero',.500,.785),1360:('hero',.385,.750),1375:('hero',.415,.850),1385:('hero',.500,.970),1330:('kid',.565,.885),1596:('hero',.505,.93),1797:('hero',.525,.818)}
PV={1246:('hero',.575,.745),1316:('hero',.665,.985)}
ex=actor_terms(CT,{1420:'hero',1397:'hero'},lambda t:0.)
ex2=actor_terms(PV,{},lambda t:t['kz'])
fit(TH,point,'scripts/sun_pts.txt',[int(a) for a in sys.argv[1:]] or [55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,71,72,73],start,extra=lambda n,f,v,t:ex(n,f,v,t)+ex2(n,f,v,t)+([1.0*v[5],(.12 if n!=66 or f>1590 else .3)*(v[6]+(1.36 if n!=66 or f>1590 else 1.5)),.3*(v[3]-(-.38 if n==69 else 0))*(n!=66)] if n>62 and n!=65 else [0,0,0])+[(1.0 if n in(57,61) else .1 if n in(59,60) else 0)*v[5]],world=world,dims='analysis/sun_dims.json',save='1' if len(sys.argv)<2 else True)
