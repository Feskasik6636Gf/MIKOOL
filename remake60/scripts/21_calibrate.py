"""Fits the lens blur and the colour of the set to the reference, shot by shot, from a folder of raw renders.
python3 scripts/21_calibrate.py RAW_DIR [shots]   writes blend/look.json  {shot: {dof, max, scale[3], shift[[y, dL, da, db]...]}}"""
import sys,os,json,cv2,numpy as np
sys.path.insert(0,'scripts'); import fx; from multiprocessing import Pool
D=sys.argv[1]; ST=fx.ST; OUT='blend/look.json'; W,H=640,360
lab=lambda i:cv2.cvtColor(i.astype(np.float32)/255,cv2.COLOR_BGR2LAB)
def masks(F):
    p=f'{D}/i_{F.f:04d}.png'; i=cv2.imread(p,-1); i=i if i.ndim==2 else i[:,:,0]; k=cv2.dilate((i>0).astype(np.uint8),np.ones((3,3))); k=cv2.resize(k,(W,H),interpolation=cv2.INTER_NEAREST); return cv2.dilate(k,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(27,27)))==0
def sharp(i,m):
    """share of fine detail in all detail: falls with blur, does not care about contrast"""
    g=cv2.cvtColor(cv2.resize(i,(960,540),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY).astype(np.float32); m=cv2.resize(m.astype(np.uint8),(960,540),interpolation=cv2.INTER_NEAREST)>0; b=[cv2.GaussianBlur(g,(0,0),s) for s in(1.7,3.4,6.8,13.6)]
    e=[float(np.sqrt(np.mean((x-y)[m]**2))) for x,y in zip(b,b[1:])]; return np.log((e[0]+.10)/(e[2]+.3))   # coarse bands: the fine ones hold the compression noise of the reference
def run(f,look):
    fx.LOOK={}; F=fx.Frame(D,f); fx.LOOK={F.n:look}; return F.run(),F
def shot(n):
    a,b=ST[n-1]; fr=[f for f in range(a,b+1) if os.path.exists(f'{D}/f_{f:04d}.png')]
    if not fr: return n,None
    R={f:cv2.imread(f'frames/f_{f:04d}.png') for f in fr}; base=json.load(open(f'{D}/t_{n:02d}.json'))['meta'].get('dof',0) or .0; look={'dof':base}
    M={f:masks(fx.Frame(D,f)) for f in fr}; use=[f for f in fr if M[f].mean()>.10]
    if not use: return n,None
    ref={f:sharp(R[f],M[f]) for f in use}; best=None; cur=[]
    for k in(0,.4,.8,1.3,2.,3.2,5.,8.,13.):
        L=dict(dof=k,max=.0115*max(1,min(2.2,k/1.6))); d=[sharp(run(f,L)[0],M[f])-ref[f] for f in use]; cur.append((k,float(np.median(d))))
    ks=[c[0] for c in cur]; ds=[c[1] for c in cur]
    if ds[0]<=0: k=0
    elif min(ds)>0: k=min(3.2,next(q for q,d in zip(ks,ds) if d<=min(ds)+.05))   # never gets as soft as the reference: the first value close to the best one
    else: j=next(i for i,d in enumerate(ds) if d<=0); t=ds[j-1]/(ds[j-1]-ds[j]+1e-6); k=ks[j-1]+(ks[j]-ks[j-1])*t
    if os.environ.get('BLUR'): return n,dict(dof=round(k,2),max=round(.0115*max(1,min(2.2,k/1.6)),4),sharp=[round(x,2) for x in ds],err=0)
    look=dict(dof=round(k,2),max=round(.0115*max(1,min(2.2,k/1.6)),4),scale=[1,1,1],shift=[[.17,0,0,0],[.5,0,0,0],[.83,0,0,0]]); e0=None
    for it in range(3):
        S=[]; T=[[],[],[]]; E=[]
        for f in use:
            m=M[f]; x=lab(cv2.resize(run(f,look)[0],(W,H),interpolation=cv2.INTER_AREA)); y=lab(cv2.resize(R[f],(W,H),interpolation=cv2.INTER_AREA)); S.append(y[m].std(0)/np.maximum(x[m].std(0),1.5)); E.append(np.abs(x[m].mean(0)-y[m].mean(0)))
            for j,(p,q) in enumerate(((0,.34),(.33,.67),(.66,1))):
                z=np.zeros_like(m); z[int(p*H):int(q*H)]=1; z&=m
                if z.mean()>.03: T[j].append(np.median(y[z],0)*.35+y[z].mean(0)*.65-np.median(x[z],0)*.35-x[z].mean(0)*.65)
        if e0 is None: e0=np.mean(E,0)
        s=np.median(S,0); look['scale']=[round(float(np.clip(a*(1+.6*(np.clip(b,.6,1.6)-1)),lo,hi)),3) for a,b,lo,hi in zip(look['scale'],s,(.78,.72,.72),(1.25,1.35,1.35))]
        g=np.median(np.concatenate([np.array(t) for t in T if t]),0)
        for j in range(3): d=np.median(np.array(T[j]),0) if T[j] else g; look['shift'][j][1:]=[round(float(np.clip(a+.75*b,-l,l)),2) for a,b,l in zip(look['shift'][j][1:],d,(14,16,16))]
    look['err']=[[round(float(v),1) for v in e0],[round(float(v),1) for v in np.mean(E,0)]]; look['sharp']=[round(ds[0],2),round(min(ds),2)]; return n,look
if __name__=='__main__':
    N=[int(q) for q in sys.argv[2:]] or [n for n in range(1,len(ST)+1)]; J=json.load(open(OUT)) if os.path.exists(OUT) else {}
    with Pool(4) as p:
        for n,l in p.imap_unordered(shot,N):
            if l: J[str(n)]={**J.get(str(n),{}),**l,'err':l['err'] or J.get(str(n),{}).get('err',0)}; print(n,'blur',l['dof'],l['sharp'],'Lab error',l['err'],flush=True)
    json.dump({k:J[k] for k in sorted(J,key=int)},open(OUT,'w'),indent=0)
