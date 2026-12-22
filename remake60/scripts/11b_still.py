"""Camera of a standing shot from hand-read points: rings of the bowl and floor circles. python3 scripts/11b_still.py 47"""
import json,sys,math,numpy as np
from scipy.optimize import least_squares
S=json.load(open('blend/arena_set.json')); Rb,hb=S['Rb'],S['hb']; RZ=S['Rz']
OBS={47:dict(fr=(947,962),rings=[(Rb,hb/2,[(0,.73),(.3,.735),(.6,.735),(.95,.738)]),(S['R'][0],S['z'][0],[(0,.565),(.2,.584),(.4,.586),(.6,.574),(.72,.56)]),(S['R'][1],S['z'][1],[(0,.43),(.2,.462),(.4,.47),(.6,.452),(.73,.425)]),(S['R'][2],S['z'][2],[(0,.30),(.2,.345),(.4,.36),(.6,.34),(.73,.31)]),(S['R'][3],S['z'][3],[(0,.205),(.2,.25),(.4,.265),(.6,.24),(.75,.195)]),
      (RZ+.6,0,[(.60,.785),(.2,.847),(.4,.825),(.5,.812),(.05,.853)]),(21.2,0,[(.955,.83),(.90,.88),(.70,.96),(.5,1.0)])],pts=[((0,0,0),(.165,.775))],ext=[(RZ+.6,.60),(21.2,.96)],x0=(-4,-18,1,.64,-.18,0,-.95))}
n=int(sys.argv[1]); o=OBS[n]; A=np.linspace(0,2*np.pi,1440,endpoint=False)
def cam(v):
    ex,ey,ez,az,el,ro,lt=v; d=np.array([math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),-math.sin(el)]); r=np.array([math.cos(az),-math.sin(az),0]); u=np.cross(r,d); ca,sa=math.cos(ro),math.sin(ro); return np.array([ex,ey,ez]),d,r*ca+u*sa,u*ca-r*sa,math.exp(lt)
def pr(c,P):
    e,d,r,u,t=c; q=np.asarray(P,float)-e; z=q@d; zz=np.where(z<.1,np.nan,z); return .5+(q@r)/zz/(2*t)*9/16,.5-(q@u)/zz/(2*t)
def res(v,full=False):
    c=cam(v); o_=[]
    for R,z,L in o['rings']:
        x,y=pr(c,np.stack([R*np.cos(A),R*np.sin(A),np.full_like(A,z)],-1))
        for px,py in L: d=np.hypot((x-px)*16/9,y-py); k=np.nanargmin(d); o_+=[(x[k]-px)*16/9 if k is not None else 1,y[k]-py]
    for P,(px,py) in o['pts']: x,y=pr(c,P); o_+=[3*(x-px)*16/9,3*(y-py)]
    for R,px in o['ext']: x,y=pr(c,np.stack([R*np.cos(A),R*np.sin(A),A*0],-1)); m=np.hypot(R*np.cos(A)-v[0],R*np.sin(A)-v[1])>3; o_.append(3*(np.nanmax(np.where(m&(x<1.5),x,np.nan))-px))
    o_.append(max(0,math.hypot(v[0],v[1])-26.6)*.5); return np.nan_to_num(np.array(o_),nan=1)
best=None
for ey in(-18,-24):
    for ex in(-7,-3):
        for ez in(1.2,):
            for lt in(-1.1,-.9):
                s=least_squares(res,(ex,ey,ez,*o['x0'][3:6],lt),loss='soft_l1',f_scale=.01,max_nfev=80)
                if best is None or s.cost<best.cost: best=s
v=best.x; print('px',np.round(np.abs(res(v)).mean()*1080,1),np.round(v,3),'fov v',2*math.degrees(math.atan(math.exp(v[6])))); print(np.round(res(v)*1080).astype(int))
json.dump({str(f):dict(eye=[round(float(x),4) for x in v[:3]],az=round(float(v[3]),5),el=round(float(v[4]),5),ro=round(float(v[5]),5),lt=round(float(v[6]),5)) for f in o['fr']},open(f'blend/cam/k_{n:02d}.json','w'))
