"""28_timing.py DIR out.json : does everything move at the same moment as in the reference? Per shot: where motion happens in every frame (optical flow size on a coarse grid),
correlation of the motion curves and the best shift in frames; hard cuts are compared as well"""
import sys,os,json,cv2,numpy as np
from multiprocessing import Pool
D,O=sys.argv[1:3]; ST=json.load(open('blend/shots.json')); G=lambda p:cv2.resize(cv2.imread(p,0),(320,180),interpolation=cv2.INTER_AREA)
def shot(n):
    a,b=ST[n-1]; F=[f for f in range(a,b+1) if os.path.exists(f'{D}/f_{f:04d}.png')]
    if len(F)<max(4,b-a): return n,None
    C=[]
    for d in('frames',D):
        I=[G(f'{d}/f_{f:04d}.png') for f in F]; C.append(np.array([np.sqrt((cv2.calcOpticalFlowFarneback(p,q,None,.5,3,15,3,5,1.1,0)**2).sum(-1)).mean() for p,q in zip(I,I[1:])]))
    x,y=[np.log(c+.15) for c in C]; k=min(4,len(x)//3); r={}
    for l in range(-k,k+1):
        u,v=(x[max(0,-l):len(x)-max(0,l)],y[max(0,l):len(y)-max(0,-l)]); r[l]=float(np.corrcoef(u,v)[0,1]) if u.std()>.02 and v.std()>.02 else 0
    l=max(r,key=lambda q:r[q]-.01*abs(q)); return n,dict(corr=round(r[0],2),best=round(r[l],2),shift=l,speed=round(float(np.exp(np.mean(y-x))),2))
def diff(f): return f,[float(np.abs(G(f'{d}/f_{f:04d}.png').astype(np.float32)-G(f'{d}/f_{f-1:04d}.png')).mean()) for d in('frames',D)]
if __name__=='__main__':
    with Pool(4) as p:
        R={n:r for n,r in p.imap_unordered(shot,range(1,len(ST)+1)) if r}; cuts=[a for a,b in ST[1:] if all(os.path.exists(f'{D}/f_{q:04d}.png') for q in(a-1,a))]; Q=dict(p.map(diff,cuts))
    ok=[f for f,(u,v) in Q.items() if v>.45*u]; v=list(R.values())
    print('shots',len(v),'motion correlation, median',round(float(np.median([x['corr'] for x in v])),2),'shift 0 frames in',sum(x['shift']==0 for x in v),', 1 frame in',sum(abs(x['shift'])==1 for x in v),', cuts on the same frame',len(ok),'of',len(cuts)); print('look at:',[(n,x['corr'],x['shift'],x['speed']) for n,x in sorted(R.items()) if abs(x['shift'])>1 or x['corr']<.3])
    json.dump(dict(shots={k:R[k] for k in sorted(R)},cuts_ok=len(ok),cuts=len(cuts)),open(O,'w'))
