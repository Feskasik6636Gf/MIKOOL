"""Joint fit of the dimensions of a set and of the cameras of all frames whose points were read by eye."""
import json,math,numpy as np
from scipy.optimize import least_squares
LTW=float(__import__("os").environ.get("LTW",".02")); ELW=float(__import__("os").environ.get("ELW",".03")); ST=json.load(open('blend/shots.json')); N=float('nan')
def load(p):
    O={}; c=None
    for l in open(p):
        w=l.split('#')[0].split()
        if not w: continue
        if w[0]=='@': c=O.setdefault(int(w[1]),[]); ox,oy=float(w[2]),float(w[3]); sz=(float(w[4]),float(w[5])) if len(w)>4 else (800.,450.)
        else: c.append((w[0],(float(w[1])-ox)/sz[0],(float(w[2])-oy)/sz[1]))
    return O
def axes(az,el,ro):
    d=np.array([math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),-math.sin(el)]); r=np.array([math.cos(az),-math.sin(az),0.]); u=np.cross(r,d); c,s=math.cos(ro),math.sin(ro); return d,r*c+u*s,u*c-r*s
def resid(v,obs):
    d,r,u=axes(*v[3:6]); t=math.exp(v[6]); e=v[:3]; o=[]
    def pr(P): q=P-e; z=max(q@d,.05); return .5+(q@r)/z/(2*t)*9/16,.5-(q@u)/z/(2*t)
    for P,x,y in obs:
        P=np.array(P,float); f=np.isnan(P)
        if f.any(): ray=d+r*((x-.5)*32/9*t)-u*((y-.5)*2*t); j=~f; A=P[j]-e[j]; B=ray[j]; s=max(1e-3,A@B/max(B@B,1e-9)); P[f]=e[f]+ray[f]*s
        a=pr(P); o+=[(a[0]-x)*16/9,a[1]-y]
    return np.array(o)
def _call(i): return _one(i)
def fit(TH,point,pts,shots,start,ground=lambda t:0,sf=.012,lt0=-1.1,world=lambda v:v,save=True,dims=None,extra=lambda n,f,v,t:[],keep=lambda f:True):
    K=list(TH); T0=np.array([TH[k][0] for k in K]); TS=np.array([TH[k][1] for k in K]); O=load(pts); FR=[(n,f) for n in shots for f in sorted(O) if ST[n-1][0]<=f<=ST[n-1][1] and keep(f)]; m=len(FR); nk=len(K); D=lambda q:dict(zip(K,T0+q[:nk]*TS)); q=np.zeros(nk+7*m)
    def one(i):   # camera of one frame with the set fixed, best of several starts
        n,f=FR[i]; t=D(q); ob=[(point(k,t),x,y) for k,x,y in O[f]]; best=None
        for v in start(n,f,q[nk+7*i:nk+7*i+7],t):
            s=least_squares(lambda v:np.concatenate([resid(v,ob),[.2*max(0,.2+ground(t)-v[2]),.03*(v[6]-lt0),.05*v[5],3*ELW*v[4],.01*(v[2]-1.3)],extra(n,f,v,t)]),v,loss='soft_l1',f_scale=.03,max_nfev=80)
            if best is None or s.cost<best.cost: best=s
        return best.x
    import multiprocessing as mp; global _one; _one=one
    with mp.get_context('fork').Pool(4) as po:
        for i,x in enumerate(po.map(_call,range(m),chunksize=1)): q[nk+7*i:nk+7*i+7]=x
    fr=[[k for k,_,_ in O[f]] for n,f in FR]
    def fun(q):
        t=D(q); V=q[nk:].reshape(m,7); o=[q[:nk]*.003]
        for i,(n,f) in enumerate(FR):
            o.append(resid(V[i],[(point(k,t),x,y) for k,x,y in O[f]])); o.append([.02*V[i,5],ELW*V[i,4],.004*(V[i,2]-1.3),.2*max(0,.2+ground(t)-V[i,2]),LTW*(V[i,6]-lt0)]); o.append(extra(n,f,V[i],t))
            if i and FR[i-1][0]==n: o.append((V[i,6:]-V[i-1,6:])*.1); o.append((V[i,:3]-V[i-1,:3])*.002)
        return np.concatenate(o)
    from scipy.sparse import lil_matrix
    V0=np.array([0,0,1.,0,0,0,lt0]); r0=fun(q); S=lil_matrix((len(r0),len(q)),dtype=int); S[:,:nk]=1; row=nk
    for i,(n,f) in enumerate(FR):
        k=2*len(O[f])+5+len(extra(n,f,V0,D(q))); S[row:row+k,nk+7*i:nk+7*i+7]=1; row+=k
        if i and FR[i-1][0]==n: S[row:row+4,nk+7*(i-1):nk+7*(i+1)]=1; row+=4
    s=least_squares(fun,q,jac_sparsity=S,loss='soft_l1',f_scale=sf,max_nfev=int(__import__('os').environ.get('NF','120')),x_scale='jac'); q=s.x; t=D(q); V=q[nk:].reshape(m,7); print({k:round(float(a),3) for k,a in t.items()}); C={}
    for i,(n,f) in enumerate(FR):
        r=resid(V[i],[(point(k,t),x,y) for k,x,y in O[f]]).reshape(-1,2)*1080; e=np.hypot(*r.T); print(n,f,f'px {e.mean():.1f} worst',' '.join(f'{O[f][j][0]}:{e[j]:.0f}' for j in np.argsort(-e)[:4]),'| eye',np.round(V[i][:3],2),'az el ro',np.round(np.degrees(V[i][3:6]),1),'fov',round(2*math.degrees(math.atan(math.exp(V[i][6]))),1)); w=world(V[i].copy()); q0=C.get(n) and list(C[n].values())[-1]['az']; w[3]=w[3]+2*math.pi*round((q0-w[3])/(2*math.pi)) if q0 is not None else (w[3]+math.pi)%(2*math.pi)-math.pi; C.setdefault(n,{})[str(f)]=dict(eye=[round(float(x),4) for x in w[:3]],az=round(float(w[3]),5),el=round(float(w[4]),5),ro=round(float(w[5]),5),lt=round(float(w[6]),5))
    if save:
        for n,k in C.items(): json.dump(k,open(f'blend/cam/k_{n:02d}.json','w'))
    if dims: json.dump({k:round(float(a),4) for k,a in t.items()},open(dims,'w'))
    return t,C

HR=dict(hero=.205*.74,rival=.205*.83*1.22,kid=.185,old=.185)
def actor_terms(contacts,upright,gz,name='s',headh=1.45,s=None):
    """size of the characters against the set: {frame:(who,x,y)} foot on the ground, {frame:who} standing straight; head size gives the distance"""
    H={}
    def head(n,f,w):
        if n not in H: H[n]=json.load(open(f'analysis/pose/h_{n:02d}.json'))
        q=H[n][w]; return q[min((k for k in q if q[k]['r']),key=lambda k:abs(int(k)-f))]
    def extra(n,f,v,t):
        o=[]; d,r,u=axes(*v[3:6]); T=math.exp(v[6]); ray=lambda x,y:d+r*((x-.5)*32/9*T)-u*((y-.5)*2*T); sz=s or t[name]; dh=lambda w:sz*HR[w]*1080/(head(n,f,w)['r']*2*T)
        if f in contacts: w,x,y=contacts[f]; g=ray(x,y)[2]; o.append(.12*np.log(np.clip((gz(t)+.03*sz-v[2])/min(g,-.004),.1,80)/dh(w)))
        if f in upright: w=upright[f]; c=head(n,f,w)['c']; o.append(.10*((v[2]+ray(c[0]/1920,c[1]/1080)[2]*dh(w)-gz(t))/sz-headh*(1.22 if w=='rival' else 1)))
        return o
    return extra
