"""joint fit of shot 39: yard points + rings of the arena bowl"""
import sys,os; os.environ['SHOT']='39'; sys.path[:0]=['/home/user/MIKOOL/remake60/scripts']; os.chdir('/home/user/MIKOOL/remake60')
src=open('scripts/24_run_cam.py').read().split("if __name__")[0]; exec(src)
B=dict(t=(25.48,1.12),b=(25.48,0.),f=(29.82,5.81),g=(34.13,11.44))
OB={829:[('t',.703,.533),('b',.703,.569),('t',.9,.519),('b',.9,.5625),('f',.6,.333),('f',.9,.29),('g',.6,.136),('g',.9,.078)],833:[('t',.6,.497),('b',.6,.532),('t',.9,.4945),('b',.9,.536),('f',.6,.2986),('f',.9,.278),('g',.6,.108),('g',.9,.0694)],838:[('t',.75,.488),('b',.75,.537),('f',.6,.274),('f',.8,.279),('g',.6,.066)],825:[('t',.7,.594),('b',.7,.625),('t',.9,.58),('b',.9,.61),('f',.7,.364),('f',.9,.34),('g',.7,.178),('g',.9,.139)]}
LTW=float(os.environ.get('LTW','.3'))
def ring(v,n,x,y,q4):
    cx,cy,k,dz=q4; d,rr,u=map(np.array,axes(*v[3:6])); t=math.exp(v[6]); q=d+rr*((x-.5)*2*t*A)-u*((y-.5)*2*t); R,z=B[n][0]*k,B[n][1]*k+dz; a=q[0]**2+q[1]**2; b=2*(q[0]*(v[0]-cx)+q[1]*(v[1]-cy)); c=(v[0]-cx)**2+(v[1]-cy)**2-R*R; D=max(b*b-4*a*c,1e-3); s=(-b+math.sqrt(D))/2/a; return (v[2]+q[2]*s-z)/(max(s,1)*2*t)
def R_(p,full=False):
    o=p[:3]; lw=p[3:5]; wa=p[5]; bq=p[6:10]; C=p[10:].reshape(-1,7); r=list(.01*(o-np.array((1.5,-1.4,.5))))+[.003*lw[0],.003*lw[1],.02*wa,.01*bq[3],.01*(bq[2]-1)]; e={}
    for v,f in zip(C,F):
        for n,x,y in O[f]:
            if n=='u': r.append(line(v,x,y)); e[(f,n,x)]=round(r[-1],3); continue
            q=np.array(ST[n])+o if n in ST else np.array(W[n],float)
            if n in('w1','w2'): q[:2]+=lw
            if n[:2]=='Al': q[0]+=wa
            s=pj(v,q); r+=[(s[0]-x)*A,s[1]-y]; e[(f,n)]=round(math.hypot(r[-2],r[-1]),3)
        for n,x,y in OB.get(f,()): r.append(.7*ring(v,n,x,y,bq)); e[(f,'ring '+n,x)]=round(r[-1]/.7,3)
        r+=[.003*v[5],.02*(v[6]+1.0)]
    for a in range(len(F)-1): g=(F[a+1]-F[a])**.5; r+=[LTW*(C[a+1][6]-C[a][6])/g,.01*(C[a+1][2]-C[a][2])/g,.02*(C[a+1][5]-C[a][5])/g]
    return e if full else np.array(r)
best=None
for b0 in((15,-8.7,.6,0),(21,3,1,0)):
    s=least_squares(R_,np.array([1.06,-.14,.53,-.5,-1.9,-.5,*b0]+[w for f in F for w in k0(f)]),loss='soft_l1',f_scale=.008,max_nfev=150); print(b0,round(s.cost,5),s.x[:10].round(2)); best=s if best is None or s.cost<best.cost else best
C=best.x[10:].reshape(-1,7); e=R_(best.x,True)
for v,f in zip(C,F): q={k[1:]:w for k,w in e.items() if k[0]==f}; print(f,v.round(3),'mean',round(np.mean(np.abs(list(q.values()))),4),{k:w for k,w in q.items() if abs(w)>.02})
if 'write' in sys.argv: json.dump({str(f):dict(eye=[round(float(q),4) for q in v[:3]],az=round(float(v[3]),5),el=round(float(v[4]),5),ro=round(float(v[5]),5),lt=round(float(v[6]),5)) for f,v in zip(F,C)},open('blend/cam/k_39.json','w')); print('written')
