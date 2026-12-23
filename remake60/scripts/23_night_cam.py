"""camera of the night street shots from points of the shops seen in the picture
   python3 scripts/23_night_cam.py N      points are in scripts/night_pts.txt:  shot frame feature x y  (parts of the picture)
   features: tN+t tN+b tN-t tN-b   neon tube at the right (+) or left (-) end of shop N, top or bottom
             pN+TL pN-BR ..        frame corner of the poster at the right (+) or left (-) end of shop N
             mN.k  bN.k            mullion k (0..6) of shop N at the cross bar / at the foot of the glass
             sN-T sN-B sN+T sN+B   corner of the sign frame
             lK lKb lKt            lamp pole K at the ground / top of the dark base / bend
             kt/kf                 any point of the kerb's front top edge / of its foot on the road"""
import os,sys,math,json,re,numpy as np
from collections import defaultdict
from setfit import axes
from scipy.optimize import least_squares
A=16/9; X0=lambda i:-9.6-10.6*(i+1); W=10.6
def P(n):
    m=re.match(r't(\d)([+-])([tb])$',n)
    if m: i,s,q=m.groups(); i=int(i); return (X0(i)+(.358 if s=='-' else W-.358),7.945,3.664 if q=='t' else 1.573)
    m=re.match(r'p(\d)([+-])([TB])([LR])$',n)
    if m: i,s,v,h=m.groups(); i=int(i); c=X0(i)+(1.316 if s=='-' else W-1.316); return (c+(-.483 if h=='L' else .483),8.223,2.711 if v=='T' else 1.348)
    m=re.match(r'([mb])(\d)\.(\d)$',n)
    if m: q,i,k=m.groups(); i=int(i); return (X0(i)+0.538+(W-1.076)*int(k)/6,8.48 if q=='m' else 8.486,3.388 if q=='m' else 0.585)
    m=re.match(r's(\d)([+-])([TB])$',n)
    if m: i,s,q=m.groups(); i=int(i); return (X0(i)+(0.499 if s=='-' else W-0.499),7.978,5.147 if q=='T' else 4.312)
    m=re.match(r'l(\d)([bt]?)$',n)
    if m: k,q=m.groups(); return (-13.736-12.197*int(k),6.855-(0 if q=='t' else .17),{'':.284,'b':3.323,'t':6.23}[q])
    return None
def project(v,lt,p):
    d,r,u=map(np.array,axes(*v[3:6])); q=np.array(p)-v[:3]; t=math.exp(lt); z=max(q@d,.1); return .5+q@r/(z*2*t*A),.5-q@u/(z*2*t)
KZ=dict(kt=.305,kf=0)
def kerb(v,lt,c,z):
    d,r,u=map(np.array,axes(*v[3:6])); t=math.exp(lt); q=d+r*((c[0]-.5)*2*t*A)-u*((c[1]-.5)*2*t); s=(6.056-v[1])/q[1]; return (v[2]+q[2]*s-z)/(max(abs(s),1)*2*t)
SMO=float(os.environ.get('SMO','.05'))
def load(n):
    O=defaultdict(list)
    for l in open('scripts/night_pts.txt'):
        w=l.split('#')[0].split()
        if len(w)>=5 and int(w[0])==n: [O[int(w[1])].append((w[i],float(w[i+1]),float(w[i+2]))) for i in range(2,len(w)-2,3)]
    return O
def main(n):
    O=load(n); F=sorted(O); K={int(f):v for f,v in json.load(open(f'blend/cam/k_{n:02d}.json')).items()}; k0=lambda f:K[min(K,key=lambda a:abs(a-f))]
    if len(sys.argv)>2: B=json.load(open(sys.argv[2]))['cam']; K={int(q.split()[1]):dict(eye=v[:3],az=v[3],el=v[4],ro=v[5],lt=v[6]) for q,v in B.items() if q.split()[0]==str(n)} or K
    def res(p):
        r=[]; lt=p[-1]
        for i,f in enumerate(F):
            v=p[6*i:6*i+6]
            for nm,x,y in O[f]:
                if nm in KZ: r.append(kerb(v,lt,(x,y),KZ[nm])); continue
                a=project(v,lt,P(nm)); r+=[(a[0]-x)*A,a[1]-y]
            r+=[.004*(v[5]),.002*(v[2]-1.5)]
        if len(F)>3:   # smooth camera path: height nearly even, depth and way along the street close to a straight line
            Q=p[:-1].reshape(-1,6); t=np.array(F,float)-F[0]
            for i,w,d in((2,SMO,0),(1,SMO*.5,1),(0,SMO*.15,2)): r+=list(w*(Q[:,i]-np.polyval(np.polyfit(t,Q[:,i],d),t)))
        return np.array(r)
    best=None
    for lt in(k0(F[0])['lt'],)if len(sys.argv)>2 else(k0(F[0])['lt'],-1.05,-1.45):
        for dz in(0,)if len(sys.argv)>2 else(0,-3):
            s=least_squares(res,np.array([w for f in F for w in(k0(f)['eye'][0],k0(f)['eye'][1]+dz,k0(f)['eye'][2],k0(f)['az'],k0(f)['el'],k0(f)['ro'])]+[lt]),loss='soft_l1',f_scale=.008,max_nfev=300)
            if best is None or s.cost<best.cost: best=s
    p=best.x; out={}; print('lt',round(p[-1],3),'cost',round(best.cost,5))
    for i,f in enumerate(F):
        v=p[6*i:6*i+6]; e={nm:round(math.hypot((project(v,p[-1],P(nm))[0]-x)*A,project(v,p[-1],P(nm))[1]-y),3) for nm,x,y in O[f] if nm not in KZ}; print(f,v.round(3),{a:b for a,b in e.items() if b>.012},'mean',round(np.mean(list(e.values())),4)); out[f]=v
    R=json.load(open('blend/shots.json'))[n-1]
    def at(f):
        if len(F)==1 or f in out: v=out.get(f,out[F[0]])
        else: a,b=(F[0],F[1]) if f<F[0] else (F[-2],F[-1]); v=out[a]+(out[b]-out[a])*(f-a)/(b-a)
        return dict(eye=[round(float(q),4) for q in v[:3]],az=round(float(v[3]),5),el=round(float(v[4]),5),ro=round(float(v[5]),5),lt=round(float(p[-1]),5))
    json.dump({str(f):at(f) for f in sorted({R[0],*F,R[1]})},open(f'blend/cam/k_{n:02d}.json','w')); print('written')
if __name__=='__main__': main(int(sys.argv[1]))
