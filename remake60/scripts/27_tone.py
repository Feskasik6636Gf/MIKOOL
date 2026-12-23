"""Colour of the characters, shot by shot: a gain and an offset per channel that bring my flat colours to the measured ones.
python3 scripts/27_tone.py RAW_DIR [shots]   adds 'tone' [[gain,offset]*3] to blend/look.json"""
import sys,os,json,cv2,numpy as np
sys.path.insert(0,'scripts'); import fx; from multiprocessing import Pool
D=sys.argv[1]; ST=fx.ST; OUT='blend/look.json'; W,H=960,540
lab=lambda q:cv2.cvtColor((np.float32(q)/255)[None],cv2.COLOR_RGB2LAB)[0]
def shot(n):
    a,b=ST[n-1]; fr=[f for f in range(a,b+1) if os.path.exists(f'{D}/f_{f:04d}.png') and os.path.exists(f'{D}/i_{f:04d}.png')]; X=[]; Y=[]
    L=dict(fx.LOOK.get(n,{})); L.pop('tone',None); fx.LOOK[n]=L
    for f in fr:
        F=fx.Frame(D,f); x=cv2.resize(F.run(),(W,H),interpolation=cv2.INTER_AREA)[...,::-1]; y=cv2.resize(cv2.imread(f'frames/f_{f:04d}.png'),(W,H),interpolation=cv2.INTER_AREA)[...,::-1]
        i=cv2.imread(f'{D}/i_{f:04d}.png',-1); i=i if i.ndim==2 else i[:,:,0]; m=cv2.resize((i>0).astype(np.uint8),(W,H),interpolation=cv2.INTER_NEAREST); m=cv2.erode(m,np.ones((5,5)))>0
        fl=lambda q:cv2.dilate(q.max(2),np.ones((5,5)))-cv2.erode(q.min(2)*0+q.mean(2).astype(np.uint8),np.ones((5,5)))   # flat places only
        g=lambda q:cv2.morphologyEx(cv2.cvtColor(q,cv2.COLOR_RGB2GRAY),cv2.MORPH_GRADIENT,np.ones((5,5))); m&=(g(x)<14)&(g(y)<14)
        if m.sum()<150: continue
        x,y=x[m],y[m]; d=np.linalg.norm(lab(x)-lab(y),axis=1); k=d<30; X.append(x[k]); Y.append(y[k])
    if not X or sum(map(len,X))<300: return n,None,0,0,0
    x=np.concatenate(X).astype(float); y=np.concatenate(Y).astype(float); q=np.round(x/14).astype(int); key=q[:,0]*400+q[:,1]*20+q[:,2]; A=[];B=[];w=[]
    for u in np.unique(key):   # every flat colour counts by the root of its area, its partner is the median colour of the reference there
        s=key==u
        if s.sum()>40: A.append(x[s].mean(0)); B.append(np.median(y[s],0)); w.append(s.sum()**.5)
    if len(A)<2: return n,None,0,0,0
    A,B,w=np.array(A),np.array(B),np.array(w); T=[]
    for c in range(3):
        g=1e-9+w.sum(); a_,b_=1.,0.
        for it in range(6):
            r=np.abs(A[:,c]*a_+b_-B[:,c]); v=w/np.maximum(r,4); lam=.10*v.sum(); M=np.array([[(v*A[:,c]**2).sum()+lam*90**2,(v*A[:,c]).sum()],[(v*A[:,c]).sum(),v.sum()+lam*.5]]); a_,b_=np.linalg.solve(M,[(v*A[:,c]*B[:,c]).sum()+lam*90**2,(v*B[:,c]).sum()])
        T.append([round(float(np.clip(a_,.7,1.3)),3),round(float(np.clip(b_,-30,30)),1)])
    fit=lambda A:np.clip(A*[t[0] for t in T]+[t[1] for t in T],0,255); P=fit(A); R=[]   # then the flat colours one by one: what is still missing after the gain
    for u in np.argsort(-w)[:60]:
        if any(np.linalg.norm(A[u]-np.array(r[:3]))<17 for r in R) or len(R)>=16 or w[u]<11: continue
        s=np.linalg.norm(x-A[u],axis=1)<13; z=y[s]; m=np.median(z,0); sp=np.median(np.abs(z-m)); 
        if s.sum()>120 and sp<11: R.append([round(float(v),1) for v in (*A[u],*np.clip(m-fit(np.median(x[s],0)),-34,34))])
    P2=fx.palette(P*0+A,T,R); e=lambda p:float((np.linalg.norm(lab(p)-lab(B),axis=1)*w).sum()/w.sum()); return n,[T,R],e(A),e(P2),len(x)
if __name__=='__main__':
    N=[int(q) for q in sys.argv[2:]] or list(range(1,len(ST)+1)); J=json.load(open(OUT)); cv2.setNumThreads(1)
    with Pool(4) as p:
        for n,t,a,b,k in p.imap_unordered(shot,N):
            if t: J[str(n)]={**J.get(str(n),{}),'tone':t}; print(n,t[0],len(t[1]),f'{a:.1f} -> {b:.1f}',k,flush=True)
            elif str(n) in J: J[str(n)].pop('tone',None)
    if not os.environ.get('DRY'): json.dump(J,open(OUT,'w'),indent=0)
