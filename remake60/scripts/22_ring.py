"""Floor ring of a shot, fitted to points read off the pictures: centre and scale per frame -> blend/place/ring_NN.json {frame:[cx,cy,scale x,scale y]}"""
import json,math,numpy as np,sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scipy.optimize import least_squares
from setfit import axes
# n:{frame:(points of the cyan line, points of the outer edge of the striped band)}
Q={1:{2:([(0.3857, 0.7786), (0.4571, 0.7214), (0.5429, 0.69), (0.6143, 0.7071), (0.66, 0.7571), (0.6429, 0.8143), (0.5857, 0.8714), (0.5, 0.8971)],[]),8:([(0.3086, 0.7346), (0.4012, 0.679), (0.5, 0.6691), (0.5988, 0.6914), (0.6444, 0.7469), (0.6235, 0.821), (0.537, 0.9012), (0.4383, 0.9383), (0.3519, 0.9321)],[(0.6728, 0.7469), (0.6481, 0.8272)]),
13:([(.03,.75),(.2,.665),(.4,.64),(.5,.65),(.6,.70),(.645,.78),(.64,.90)],[]),15:([(.1,.635),(.3,.61),(.5,.63),(.6,.70),(.65,.85),(.64,1.0)],[(.735,.98)]),18:([(0,.62),(.2,.655),(.4,.724),(.5,.776),(.6,.88),(.655,.993)],[(.7,.835),(.815,.982)]),22:([(.1,.80),(.2,.84),(.3,.908),(.43,.985)],[(.2,.79),(.665,.985)]),
54:([(.418,.92),(.445,.945),(.436,.985),(.2,.905)],[(.66,.985)]),56:([(.532,.892),(.45,.945),(.3,.985),(.45,.847),(.3,.815),(0,.795)],[(.75,.94),(.7,.90)]),57:([(.595,.871),(.5,.90),(.3,.932),(0,.976),(.5,.808),(.3,.763),(0,.721)],[(.815,.965),(.77,.90)]),58:([(.668,.832),(.6,.861),(.4,.889),(.2,.902),(0,.916),(.6,.789),(.4,.748),(.2,.70),(0,.671)],[(.9,.934),(.85,.861)]),60:([(0,.89),(.5,.85),(.95,.818)],[(0,.875),(.5,.838),(.95,.808)])}}
RC,RO=10.55,11.60; ORD={1:[2,8,13,15,18,22,60,58,57,56,54]}
for n in map(int,sys.argv[1:]):
    k=json.load(open(f'blend/cam/k_{n:02d}.json')); F=sorted(Q[n]); ax={}
    X=sorted(map(int,k)); iv=lambda f,g:np.array([np.interp(f,X,[np.atleast_1d(k[str(x)][g])[i] for x in X]) for i in range(len(np.atleast_1d(k[str(X[0])][g])))])
    for f in F: v={g:(iv(f,g) if g=='eye' else float(iv(f,g)[0])) for g in('eye','az','el','ro','lt')}; ax[f]=(np.array(v['eye']),*axes(v['az'],v['el'],v['ro']),math.exp(v['lt']))
    def pix(f,c,s,R,q=1.):   # picture points of the circle in front of the camera
        e,d,r,u,t=ax[f]; a=np.linspace(0,2*np.pi,721); w=np.c_[c[0]+s*R*np.cos(a),c[1]+s*q*R*np.sin(a),0*a]-e; z=w@d; m=z>.05; w,z=w[m],z[m]; return np.c_[(.5+w@r/(z*2*t*16/9))*16/9,.5-w@u/(z*2*t)]
    def err(v,f):
        o=[]
        for P,R in zip(Q[n][f],(RC,RO)):
            if P: c=pix(f,v[:2],math.exp(v[2]),R,math.exp(v[3])); p=np.array(P)*(16/9,1); o.append(np.hypot(*(p[:,None]-c[None]).transpose(2,0,1)).min(1).clip(0,.5) if len(c) else np.ones(len(p))*.5)
        return np.concatenate(o)
    out={}; pv=None
    for f in ORD.get(n,F):   # each frame by itself, a little drawn to the frame before
        best=None
        for x0 in([pv] if pv is not None else [])+[np.array([dx,dy,math.log(s0),0.]) for s0 in(.8,.5,.3) for dx,dy in((0,3.5),(3,4),(1,11))]:
            g=(lambda v:np.r_[err(v,f),(v-pv)*(.004,.004,.04,.04)/abs(f-pf)**.5,v[3]*.03]) if pv is not None else (lambda v:np.r_[err(v,f),v[3]*.03]); q=least_squares(g,x0,loss='soft_l1',f_scale=.01,max_nfev=60,x_scale=(1,1,.1,.1))
            if best is None or q.cost<best.cost: best=q
        pv=best.x; pf=f; out[f]=[round(float(pv[0]),3),round(float(pv[1]),3),round(math.exp(pv[2]),4),round(math.exp(pv[2]+pv[3]),4)]; print(n,f,out[f],'px %.1f'%(err(pv,f).mean()*1080))
    json.dump({f:out[f] for f in sorted(out)},open(f'blend/place/ring_{n:02d}.json','w'))
