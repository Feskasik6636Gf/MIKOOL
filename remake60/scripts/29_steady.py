"""29_steady.py [shots] : steady cameras. The frame-by-frame camera fits are noisy, the reference moves smoothly: this keeps where the fits put the picture on average, and takes the motion from frame
to frame from the optical flow of the reference background. Needs render/dump/d_NN.json (cameras in use) and raw frames with depth and ids (RAW dirs). Writes blend/cam/k_NN.json for every frame,
one fixed turn of the arena bowl per shot, and moves the measured props along (blend/place)."""
import sys,os,json,glob,cv2,numpy as np
from multiprocessing import Pool
cv2.setNumThreads(1); ST=json.load(open('blend/shots.json')); RAW=os.environ.get('RAW','render/try3/calh').split(','); TURN='blend/bowl_turn.json'; W,H=640,360; AR=16/9
sm=lambda n,x:x
def cam_of(c):   # dump camera -> eye az el ro lt
    e,d,r,u,fov=[np.array(q,float) for q in c]; az=np.arctan2(d[0],d[1]); el=-np.arcsin(np.clip(d[2],-1,1)); r0=np.array((np.cos(az),-np.sin(az),0)); u0=np.cross(r0,d); ro=np.arctan2(r@u0,r@r0); return np.array([*e,az,el,ro,np.log(np.tan(np.radians(fov)/2))])
def axes(C):
    az,el,ro=C[:,3],C[:,4],C[:,5]; o=np.zeros_like(az); d=np.stack((np.sin(az)*np.cos(el),np.cos(az)*np.cos(el),-np.sin(el)),-1); r=np.stack((np.cos(az),-np.sin(az),o),-1); u=np.cross(r,d); c,s=np.cos(ro)[:,None],np.sin(ro)[:,None]; return d,r*c+u*s,u*c-r*s
def proj(C,X):
    """C (T,7), X (N,3) -> picture (T,N,2) in frame heights from the middle, depth"""
    d,r,u=axes(C); q=X[None]-C[:,None,:3]; z=np.einsum('tni,ti->tn',q,d); zz=np.maximum(z,.05); t=2*np.exp(C[:,6])[:,None]; return np.stack((np.einsum('tni,ti->tn',q,r)/zz/t,-np.einsum('tni,ti->tn',q,u)/zz/t),-1),z
AN=float(os.environ.get('AN','3'))   # how many pixels the old fits may be wrong
SG=float(os.environ.get('SG','1'))
def rz(a): a=a*SG; c,s=np.cos(a),np.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def shot(n):
    a,b=ST[n-1]; p=f'render/dump/d_{n:02d}.json'
    if not os.path.exists(p): return n,None
    D=json.load(open(p)); F=list(range(a,b+1)); T=len(F); K=np.array([cam_of(D['cam'][str(f)]) for f in F]); K[:,3]=np.unwrap(K[:,3]); K[:,5]=np.unwrap(K[:,5])
    tj=json.load(open(TURN)).get(str(n)) if os.path.exists(TURN) else None; tq=np.zeros(T)
    if tj: x=sorted(map(int,tj)); tq=np.radians(np.interp(F,x,[tj[str(k)] for k in x]))
    t0=float(np.median(tq)); P=[]; B=[]
    for R in RAW:   # 3D points of the set from depth pictures
        for q in glob.glob(R+'/m_*.png'):
            f=int(q[-8:-4])
            if not a<=f<=b: continue
            m=cv2.imread(q,-1); m=(m if m.ndim==2 else m[...,0]).astype(float); i=cv2.imread(q.replace('/m_','/i_'),-1); i=i if i.ndim==2 else i[...,0]; h,w=m.shape; i=cv2.dilate((i>0).astype(np.uint8),np.ones((15,15)))
            c=K[f-a:f-a+1]; d,r,u=axes(c); y,x=np.mgrid[.05:.96:12j,.03:.98:20j]; x,y=x.ravel(),y.ravel(); px,py=(x*w).astype(int),(y*h).astype(int); D_=100*(m[py,px]/65535)**2; ok=(i[py,px]==0)&(D_>.3)&(m[py,px]>0); D_=np.where(m[py,px]>=65500,160.,D_)
            t=2*np.exp(c[0,6]); v=d[0]+np.outer((x-.5)*AR*t,r[0])-np.outer((y-.5)*t,u[0]); v/=np.linalg.norm(v,axis=1)[:,None]; X=(c[0,:3]+v*D_[:,None])[ok]
            pj=f'blend/place/p{n:02d}.json'
            if n<=4 and os.path.exists(pj):   # the flying bus is not a part of the set
                k_={int(u_):v_ for u_,v_ in json.load(open(pj))['bus']['keys'].items()}; o_=np.array(k_[min(k_,key=lambda u_:abs(u_-f))][:3]); X=X[~((np.linalg.norm(X-o_,axis=1)<8)&(X[:,2]>.25))]
            if n in(52,57,61,65): X=X[~((np.abs(X[:,0]+1.66)<1.6)&(X[:,2]>.15))]   # the lane of the van
            bowl=(np.hypot(X[:,0],X[:,1])>13)|(X[:,2]>1) if tj else np.zeros(len(X),bool); X[bowl]=X[bowl]@rz(tq[f-a]).T; P.append(X); B.append(bowl)   # bowl points are kept in the axes of the bowl
    if not P: return n,None
    P=np.concatenate(P); B=np.concatenate(B); Xt=lambda q:np.where(B[:,None],P@rz(-q).T,P)
    A0=np.stack([proj(K[i:i+1],Xt(tq[i]))[0][0] for i in range(T)]); X=Xt(t0)   # where the old cameras put every point
    # flow of the reference background
    dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); I=[cv2.resize(cv2.imread(f'frames/f_{f:04d}.png',0),(W,H),interpolation=cv2.INTER_AREA) for f in F]; fl=[]; bk=[]
    for p_,q_ in zip(I,I[1:]): fl.append(cv2.GaussianBlur(dis.calc(p_,q_,None),(0,0),2.)); bk.append(cv2.GaussianBlur(dis.calc(q_,p_,None),(0,0),2.))
    tex=[cv2.GaussianBlur(np.abs(cv2.Laplacian(i.astype(np.float32),cv2.CV_32F)),(0,0),4) for i in I]
    C=K.copy(); C[:,3]+=(t0-tq)*-1 if tj else 0
    # start: smooth curve through the old cameras
    k=np.arange(T)-(T-1)/2; deg=min(3,max(0,T//5)); V=np.vander(k/max(1,T/2),deg+1); C=V@np.linalg.lstsq(V,C,rcond=None)[0]
    S0=C.copy(); sc=np.array([.05,.05,.05,.01,.01,.01,.01]); flat=lambda c:c.reshape(-1)
    def res(C):
        U,z=proj(C,X); vis=(z>.2)&(np.abs(U[...,0])<.5*AR-.01)&(np.abs(U[...,1])<.49); r_=(U[1:]-U[:-1]-Fm)*Wm[...,None]*H/.25; q=(U-A0)*H/3.5; w=vis*1.; q=q*w[...,None]*np.sqrt(9/max(9,1)); return r_,q
    hist=[]
    for it in range(12):
        U,z=proj(C,X); vis=(z>.2)&(np.abs(U[...,0])<.5*AR-.012)&(np.abs(U[...,1])<.488); Fm=np.zeros((T-1,len(X),2)); Wm=np.zeros((T-1,len(X)))
        for i in range(T-1):
            v=np.nonzero(vis[i]&vis[i+1])[0]
            if len(v)<8: continue
            x,y=np.clip(U[i,v,0]*H+W/2,0,W-1).astype(np.float32),np.clip(U[i,v,1]*H+H/2,0,H-1).astype(np.float32); g=cv2.remap(fl[i],x[None],y[None],cv2.INTER_LINEAR)[0]; bb=cv2.remap(bk[i],(x+g[:,0])[None],(y+g[:,1])[None],cv2.INTER_LINEAR)[0]; good=(np.linalg.norm(g+bb,axis=1)<.4+.05*np.linalg.norm(g,axis=1))&(cv2.remap(tex[i],x[None],y[None],cv2.INTER_LINEAR)[0]>1.2)
            Q=np.stack((x,y),1); 
            if good.sum()>=8: hm,inl=cv2.findHomography(Q[good],(Q+g)[good],cv2.RANSAC,.7,maxIters=800); gi=np.nonzero(good)[0][inl.ravel()>0] if inl is not None else np.array([],int)
            else: gi=np.array([],int)
            if len(gi)<8 or len(gi)<.35*good.sum(): continue
            Fm[i,v[gi]]=g[gi]/H; Wm[i,v[gi]]=1/np.sqrt(len(gi))
        # one Gauss-Newton step, robust weights
        U0,z0=proj(C,X); J=np.zeros((T,len(X),2,7))
        for j in range(7): e=C.copy(); e[:,j]+=sc[j]*.01; J[...,j]=(proj(e,X)[0]-U0)/.01      # parameters are counted in units of sc
        N=T*7; M=np.zeros((N,N)); G=np.zeros(N); va=vis&np.isfinite(A0).all(-1)
        for i in range(T):
            v=va[i]; r_=(U0[i,v]-A0[i,v])*H/AN; w=1/np.sqrt(1+(r_**2).sum(-1))/max(1,v.sum()); j=J[i,v]*H/AN; s=slice(7*i,7*i+7); M[s,s]+=np.einsum('nac,nad,n->cd',j,j,w); G[s]+=np.einsum('nac,na,n->c',j,r_,w)
            if i<T-1:
                v=Wm[i]>0
                if v.any(): r_=(U0[i+1,v]-U0[i,v]-Fm[i,v])*H/.12; w=Wm[i,v]**2/np.sqrt(1+(r_**2).sum(-1)/4); j=np.concatenate((-J[i,v],J[i+1,v]),-1)*H/.12; s=slice(7*i,7*i+14); M[s,s]+=np.einsum('nac,nad,n->cd',j,j,w); G[s]+=np.einsum('nac,na,n->c',j,r_,w)
        c_=(C-S0)/sc; y=C/sc
        for i in range(1,T-1):   # what the picture cannot tell stays smooth
            for j,l in zip(range(7),(.35,.35,.35,.25,.25,.25,.8)): s=[7*(i-1)+j,7*i+j,7*(i+1)+j]; q=np.array((1.,-2.,1.)); M[np.ix_(s,s)]+=l*np.outer(q,q); G[s]+=l*q*(y[i-1,j]-2*y[i,j]+y[i+1,j])
        M[np.arange(N),np.arange(N)]+=np.tile([.02,.02,.02,.004,.004,.004,.02],T); G+=flat(c_*np.array([.02,.02,.02,.004,.004,.004,.02])); st=-np.linalg.solve(M,G).reshape(T,7); st=np.clip(st,-6,6); C=C+st*sc
        if np.abs(st).max()<.02: break
    U,z=proj(C,X); U1=A0; px=lambda x:round(float(np.median(x)),2); e=lambda P_:np.linalg.norm((P_[1:]-P_[:-1]-Fm)*H,axis=-1)[Wm>0]
    out=dict(old=px(e(A0)) if (Wm>0).any() else None,new=px(e(U)) if (Wm>0).any() else None,off=px(np.linalg.norm((U-A0)*H,axis=-1)[vis]),seen=round(float((Wm>0).any(1).mean()),2)); return n,(F,K,C,t0,bool(tj),out)
if __name__=='__main__':   # 53 is solved on the van, 54 rides with it
    N=[int(q) for q in sys.argv[1:]] or [n for n in range(1,74) if n not in(53,54)]; dry=os.environ.get('DRY'); TJ=json.load(open(TURN))
    with Pool(4) as p:
        for n,r in p.imap_unordered(shot,N):
            if not r: print(n,'no data'); continue
            F,K,C,t0,tj,o=r; print(n,'px per frame against the reference: before',o['old'],'after',o['new'],'| moved by',o['off'],'px | flow in',o['seen'],flush=True)
            if dry: continue
            json.dump({str(f):dict(eye=[round(float(v),5) for v in c[:3]],az=round(float(c[3]),6),el=round(float(c[4]),6),ro=round(float(c[5]),6),lt=round(float(c[6]),6)) for f,c in zip(F,C)},open(f'blend/cam/k_{n:02d}.json','w'))
            pj=f'blend/place/p{n:02d}.json'
            if os.path.exists(pj):   # measured props keep their place in the picture: same position in the axes of the camera
                from scipy.spatial.transform import Rotation as Q_
                q=json.load(open(pj)); bas=lambda c:(lambda d,r,u:np.stack((r[0],u[0],-d[0]),1))(*axes(c[None]))
                for v in q.values():
                    for k_,w in v['keys'].items():
                        i=min(max(int(k_)-F[0],0),len(F)-1); M0,M1=bas(K[i]),bas(C[i]); R_=M1@M0.T; e=C[i,:3]+R_@(np.array(w[:3])-K[i,:3])*np.exp(K[i,6]-C[i,6]); z=(Q_.from_matrix(R_)*Q_.from_quat([w[4],w[5],w[6],w[3]])).as_quat(); v['keys'][k_]=[round(float(x_),5) for x_ in(*e,z[3],z[0],z[1],z[2])]
                    X_=sorted(v['keys'],key=int)   # one sign of the quaternion all the way
                    for a_,b_ in zip(X_,X_[1:]):
                        if np.dot(v['keys'][a_][3:7],v['keys'][b_][3:7])<0: v['keys'][b_][3:7]=[-x_ for x_ in v['keys'][b_][3:7]]
                json.dump(q,open(pj,'w'))
            if tj: TJ[str(n)]={str(F[0]):round(float(np.degrees(t0)),3)}
    if not dry: json.dump(TJ,open(TURN,'w'))
