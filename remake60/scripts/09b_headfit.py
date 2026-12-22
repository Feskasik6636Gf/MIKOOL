"""Exact place, size and tilt of the hero's hat drawing and the rival's hair drawing in the reference frames (the heads are flat drawings, so a similarity transform is enough).
python3 scripts/09b_headfit.py shots...  -> updates analysis/pose/h_NN.json: c, r, roll, q (0..1 match), feat"""
import sys,json,os,cv2,numpy as np,importlib.util
sp=importlib.util.spec_from_file_location('h9','scripts/09_head.py'); H9=importlib.util.module_from_spec(sp); sp.loader.exec_module(H9); PO=H9.PO; rng=np.random.default_rng(1); G=200
def ras(polys):
    m=np.zeros((int(3.8*G),int(3.6*G)),np.uint8)
    for p in polys: cv2.fillPoly(m,[np.round((np.array(p)+(1.8,2.1))*G).astype(np.int32)],1)
    return m
def pts(m,n):
    q=np.argwhere(m); q=q[rng.choice(len(q),min(n,len(q)),replace=False)]; return q[:,::-1]/G-(1.8,2.1)
er=lambda m,k:cv2.erode(m,np.ones((k,k),np.uint8)); di=lambda m,k:cv2.dilate(m,np.ones((k,k),np.uint8))
hh=json.load(open('blend/hero_hat.json')); f=ras([hh[k] for k in('dome','cuff','pompom')]); b=ras([hh['black']]); near=di(f,25)
HERO=dict(fill=[pts(er(f,7)&~er(f,31),420),pts(er(f,31),120)],ring=pts(er(b,5)&~di(f,7),360),out=pts(di(b,41)&~di(b,9)&(np.arange(b.shape[0])[:,None]<2.05*G),220),r=1.0)
q=lambda L,ox=283,oy=390,r=232:[((x-ox)/r,(y-oy)/r) for x,y in L]
rb=ras([q([(44,268),(122,198),(76,150),(233,156),(292,54),(343,122),(509,58),(478,150),(584,157),(470,284),(455,336),(418,364),(392,312),(345,296),(62,352),(48,320)])]); rf=ras([q([(88,292),(146,192),(126,168),(243,172),(290,108),(330,158),(480,94),(447,188),(546,184),(474,284),(345,240)])]); rc=ras([q([(62,304),(345,240),(476,284),(456,336),(343,293),(62,352)])]); rf=rf&~di(rc,7)
RIV=dict(fill=[pts(er(rf,7),420)],cy=pts(er(rc,9),220),ring=pts(er(rb,5)&~di(rf|rc,9),320),out=pts(di(rb,41)&~di(rb,9),220))
def masks(im,h,who):
    v=h[...,2]; dk=((v<62)).astype(np.float32); R,Gc,B=[im[...,i].astype(int) for i in(2,1,0)]
    if who=='hero': return dict(fill=((R>75)&(R>2.0*Gc)&(R>1.6*B)).astype(np.float32),ring=dk)
    return dict(fill=H9.purple(h).astype(np.float32),cy=H9.band(h,0).astype(np.float32),ring=dk)
def crop(M,mu,R0,pad=3.4):
    """window around the head, shrunk so that its radius is about R0 pixels; outside the picture = nan mask"""
    k=min(1.5,R0/mu[2]); w=int(2*pad*mu[2]*k); A=np.float32([[k,0,w/2-k*mu[0]],[0,k,w/2-k*mu[1]]]); fl=cv2.INTER_AREA if k>.6 else cv2.INTER_LINEAR; o={}
    for n,m in M.items(): o[n]=cv2.warpAffine(cv2.blur(m,(max(1,int(1/k)),)*2) if k<.6 else m,A,(w,w),flags=cv2.INTER_LINEAR)
    o['in']=cv2.warpAffine(np.ones(M['fill'].shape,np.float32),A,(w,w),flags=cv2.INTER_NEAREST); return o,k,np.array([w/2-k*mu[0],w/2-k*mu[1]])
def fit(M,T,S0,sg,it=6,N=700,blur=(.10,.05,.02)):
    """S0 list of starts (cx,cy,r,roll); cross-entropy search"""
    best=(-9,None,0)
    for S in S0:
        mu=np.array(S,float)
        if not(5<mu[2]<900): continue
        for R0,its,bls,g in((55,4,(.12,.10,.06,.05),1.),(150,3,(.03,.02,.0),.16)):
            C,k,o=crop(M,mu,min(R0,max(mu[2],24)*1.5)); L={0:C}; s=np.array(sg)*(mu[2],mu[2],mu[2],1)*g
            for bl in bls:
                q=bl*mu[2]*k; B={n:(cv2.GaussianBlur(m,(0,0),q) if q>.6 and n!='in' else m) for n,m in C.items()}; Q=mu+rng.normal(size=(N,4))*s; Q[0]=mu; Q[:,2]=np.maximum(Q[:,2],6); sc,_=score(B,T,Q,k,o); j=np.argsort(-sc)[:N//18]; mu=Q[j].mean(0); s=Q[j].std(0)*1.15+np.array((.0008*mu[2],.0008*mu[2],.0008*mu[2],.05))
        sc,v=score(C,T,mu[None],k,o)
        if sc[0]>best[0]: best=(float(sc[0]),mu,float(v[0]))
    return best
def score(M,T,Q,k,o):
    t=np.radians(Q[:,3]); ca,sa=np.cos(t)*Q[:,2]*k,np.sin(t)*Q[:,2]*k; X0=Q[:,0]*k+o[0]; Y0=Q[:,1]*k+o[1]; H,W=M['in'].shape; tot=0; vis=[]
    def ix(P):
        x=np.round(X0[:,None]+ca[:,None]*P[None,:,0]-sa[:,None]*P[None,:,1]).astype(np.int32); y=np.round(Y0[:,None]+sa[:,None]*P[None,:,0]+ca[:,None]*P[None,:,1]).astype(np.int32); i=np.clip(y,0,H-1)*W+np.clip(x,0,W-1); ok=M['in'].ravel()[i]; return i,ok,np.maximum(ok.sum(1),1)
    smp=lambda m,I:(m.ravel()[I[0]]*I[1]).sum(1)/I[2]
    for P,w in zip(T['fill'],(1.0,.35)): I=ix(P); tot=tot+w*smp(M['fill'],I); vis.append(I[1].mean(1))
    r=ix(T['ring']); tot=tot+.8*smp(M['ring'],r)-1.0*smp(M['fill'],r)-.45*smp(M['fill'],ix(T['out']))
    if 'cy' in T: tot=tot+.9*smp(M['cy'],ix(T['cy']))-.6*smp(M['cy'],r)
    v=vis[0]; return np.where(v>.22,tot,-5)-.25*(1-v),v
def track(n,who,k,h,T):
    fr=sorted(map(int,k)); out={}; prev=None
    for f in fr:
        im=cv2.imread(f'{H9.REF}/f_{f:04d}.png'); hs=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); M=masks(im,hs,who); S=[]; g=h.get(str(f)); kp=np.array(k[str(f)])
        if g: S.append((*g['c'],g['r'],g['roll']))
        if prev is not None: S.append(tuple(prev))
        if kp[:3,2].mean()>.3 and kp[5:7,2].mean()>.3: e=kp[1:3,:2].mean(0); sh=kp[5:7,:2].mean(0); u=e-sh; L=np.hypot(*u); S.append((*(e-u*.05),max(L*.85,9),np.degrees(np.arctan2(u[0],-u[1]))))
        if not S: continue
        s,mu,v=fit(M,T,S,(.18,.18,.10,7)); full=2.15 if who=='hero' else 2.7; qn=s/full
        if qn>.55 and mu[2]>10: prev=mu; g=dict(c=[float(mu[0]),float(mu[1])],r=float(mu[2]),roll=float((mu[3]+180)%360-180),edge=bool(v<.97),q=round(qn,3)); g['feat']=H9.feats(im,hs,g,who); out[str(f)]=g
        else: prev=None
    return out
if __name__=='__main__':
    for n in map(int,sys.argv[1:]):
        p=json.load(open(f'{PO}/p_{n:02d}.json')); hf=f'{PO}/h_{n:02d}.json'; h=json.load(open(hf)) if os.path.exists(hf) else {}; os.path.exists(hf+'.old') or json.dump(h,open(hf+'.old','w')); h0=json.load(open(hf+'.old')); o={}
        for a,T in(('hero',HERO),('rival',RIV)):
            if p.get(a):
                t=track(n,a,p[a],h0.get(a,{}),T)
                if t: o[a]=t
        json.dump(o,open(hf,'w')); print(n,{a:f"{len(v)}/{len(p[a])} q {np.median([g['q'] for g in v.values()]):.2f} was {len(h0.get(a,{}))}" for a,v in o.items()},flush=True)
