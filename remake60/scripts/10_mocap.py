"""Puts the joints of the rig where the joints of the reference characters are, frame by frame.
python3 scripts/10_mocap.py DUMP_DIR shots...  -> blend/mocap/sNN.json (animation curves of the rig)"""
import sys,json,os,math,numpy as np,torch
torch.set_num_threads(1); D=sys.argv[1]; PO=os.environ.get('OUT','analysis/pose'); MO=os.environ.get('MOC','blend/mocap'); os.makedirs(MO,exist_ok=True); IT=int(os.environ.get('IT','420')); V=torch.tensor; A=16/9
def eul(t):
    x,y,z=[torch.deg2rad(t[:,i]) for i in range(3)]; c,s=torch.cos,torch.sin; o=torch.zeros_like(x); l=o+1; m=lambda r:torch.stack([torch.stack(q,-1) for q in r],-2)
    return m([[c(z),-s(z),o],[s(z),c(z),o],[o,o,l]])@m([[c(y),o,s(y)],[o,l,o],[-s(y),o,c(y)]])@m([[l,o,o],[o,c(x),-s(x)],[o,s(x),c(x)]])
ap=lambda R,p:(R@p.unsqueeze(-1)).squeeze(-1)
nz=lambda v:v/(v.norm(dim=-1,keepdim=True)+1e-6)
def ik(P,Q,l1,l2,h):
    d=Q-P; L=d.norm(dim=-1,keepdim=True).clamp(min=.05); y=d/L; mx=(l1+l2)*.999; st=torch.clamp(L/mx,1.0,1.30); L2=torch.minimum(L,mx*st); a=l1*st; b=l2*st; ca=torch.clamp((a*a+L2*L2-b*b)/(2*a*L2),-1,1); h=h-y*(h*y).sum(-1,keepdim=True); h=nz(h); return P+y*(a*ca)+h*(a*torch.sqrt(torch.clamp(1-ca*ca,min=1e-6))),P+y*L2,L/mx
def fk(p,J):
    T=p['hip'].shape[0]; e=lambda *v:V(v,dtype=torch.float32).expand(T,3); c0=p['chest']; pv=p['pelvis']+c0*V([.7,.6,.25]); RP=eul(pv); o=e(0,0,J['hipz']); PM=lambda q:ap(RP,q-o)+o+p['hip']; RC=RP@eul(c0*V([.3,.4,.75])); cv=e(*J['chest']); CM=lambda q:ap(RC,q-cv)+PM(cv); RH=RC@eul(p['head']); nk=e(*J['neck']); HM=lambda q:ap(RH,q-nk)+CM(nk)
    j=dict(head=HM(e(0,0,J['headz'])),eyec=HM(e(0,-.205*(J['headz']-1.285)/.225,J['headz']+.004)),neck=CM(nk)); st=[]
    for sd,g in(('L',1),('R',-1)):
        S=CM(e(g*J['sh'][0],0,J['sh'][2])); E,Q,k=ik(S,p['h'+sd],J['ua'],J['fa'],ap(RC,p['e'+sd])); st.append(k); H=PM(e(g*J['hip'][0],0,J['hip'][2])); f=p['f'+sd]; z=torch.zeros(T); RF=eul(torch.stack([f[:,3],z,f[:,4]],-1)); An=f[:,:3]+ap(RF,e(0,0,J['ank'])); kh=p['k'+sd]; K,Q2,k2=ik(H,An,J['th'],J['sn'],kh); st.append(k2)
        j.update({'sh'+sd:S,'el'+sd:E,'wr'+sd:Q,'hp'+sd:H,'kn'+sd:K,'an'+sd:Q2,'toe'+sd:f[:,:3]+ap(RF,e(0,-.19,.03))})
    return j,RH,torch.cat(st,-1)
KP=dict(shL=5,shR=6,elL=7,elR=8,wrL=9,wrR=10,hpL=11,hpR=12,knL=13,knR=14,anL=15,anR=16); WT=dict(sh=1.,el=1.1,wr=1.2,hp=.9,kn=1.,an=1.2)
def sides(C,F,sx,Pr,ref,Lm):
    """C [S,T,17,3]: S readings of every skeleton. For the arms and for the legs one reading and its left/right labels are chosen per frame:
    possible limb lengths, body turn, closeness to the keyed pose and to the previous frame. Lm [T,4]: longest upper arm, forearm, thigh, shin"""
    T=C.shape[1]; out=C[0].copy()
    for (A_,B_),wt,(l1,l2) in((((5,7,9),(6,8,10)),1.0,(0,1)),(((11,13,15),(12,14,16)),.6,(2,3))):
        ix=list(A_)+list(B_); xi=list(B_)+list(A_); X=[];own=[]
        for s in range(len(C)):
            for sw in(0,1): X.append(C[s][:,xi if sw else ix].copy()); own.append(s)
        if l1==0 and len(C)>1:   # one arm from one reading, the other arm from another
            for a in range(len(C)):
                for b in range(len(C)):
                    if a!=b:
                        for sw in(0,1): u,v=C[a][:,list(A_)],C[b][:,list(B_)]; X.append(np.concatenate([v,u] if sw else [u,v],1)); own.append(.5)
        X=np.stack(X); N=len(X); U=np.zeros((N,T))
        for s in range(N):
            c=X[s]; w=c[...,2].clip(0,1); p=c[...,:2]/1080; dx=p[:,0,0]-p[:,3,0]; U[s]=-1.1*wt*np.tanh(dx/ref*np.sign(sx)*3)*w[:,0]*np.minimum(1,np.abs(sx)/ref*3)+.45*(np.hypot(*(p-Pr[:,ix]).transpose(2,0,1))*w).mean(1)/ref+(0 if own[s]==0 else .10 if own[s]>=1 else .22)
            for g in(0,3):
                a=np.hypot(*(p[:,g]-p[:,g+1]).T)/Lm[:,l1]; b=np.hypot(*(p[:,g+1]-p[:,g+2]).T)/Lm[:,l2]; U[s]+=np.clip(a-1.12,0,1)*2.2*w[:,g+1]+np.clip(b-1.12,0,1)*2.6*w[:,g+2]-.35*w[:,g+1:g+3].mean(1)
            for q in(1,2): U[s]+=.5*np.exp(-(np.hypot(*(p[:,q]-p[:,q+3]).T)/ref/.16)**2)*w[:,q]*w[:,q+3]*(1 if l1==0 else .5)   # both hands in one place is mostly one hand seen twice
        J=X[:,:,:,:2]/1080; W_=X[...,2].clip(0,1); K=U[:,0].copy(); bk=np.zeros((N,T),int)
        for i in range(1,T): d=np.hypot(*np.moveaxis(J[None,:,i]-J[:,None,i-1],-1,0)); Q=2.2*(d*W_[None,:,i]*W_[:,None,i-1]).mean(-1)/ref[i]; z=K[:,None]+Q; bk[:,i]=z.argmin(0); K=z.min(0)+U[:,i]
        s=int(K.argmin())
        for i in range(T-1,-1,-1):
            c=X[s][i].copy(); p=c[:,:2]/1080
            for g in(0,3):
                if np.hypot(*(p[g]-p[g+1]))>1.30*Lm[i,l1]: c[g+1:g+3,2]=0
                elif np.hypot(*(p[g+1]-p[g+2]))>1.32*Lm[i,l2]: c[g+2,2]=0
            out[i,ix]=c; s=bk[s,i]
    return out
MUTE={}
FRONT=set()
HAND={}
if os.path.exists('scripts/hand_pose.txt'):
    for l_ in open('scripts/hand_pose.txt'):
        w_=l_.split('#')[0].split()
        if len(w_)<4: continue
        d_=HAND.setdefault(w_[0],{}).setdefault(w_[1],{}).setdefault(w_[2],{}); i_=3
        while i_<len(w_):
            if w_[i_+1]=='-': d_[w_[i_]]=0; i_+=2
            else: d_[w_[i_]]=(float(w_[i_+1]),float(w_[i_+2])); i_+=3
HEAD={}
if os.path.exists('scripts/hand_head.txt'):
    for l_ in open('scripts/hand_head.txt'):
        w_=l_.split('#')[0].split()
        if len(w_) in(7,9): HEAD.setdefault((int(w_[0]),w_[1]),{})[int(w_[2])]=[float(x) for x in w_[3:]]
def heads(n,a,hd,F):
    """head circles read by eye, straight lines between the read frames"""
    H=HEAD.get((n,a))
    if not H: return hd
    X=sorted(H); g=lambda f,i:float(np.interp(f,X,[H[x][i] for x in X])); return {str(f):dict(c=[g(f,0)*1920,g(f,1)*1080],r=g(f,2)*1080,roll=g(f,3),edge=False,q=1,feat=(hd.get(str(f)) or {}).get('feat',[]),man=1,**(dict(ec=[g(f,4),g(f,5)]) if len(H[X[0]])>4 else {})) for f in F}
SKIP={(57,'kid'),(33,'rival'),(58,'woman'),(59,'woman'),(55,'kid'),(58,'kid'),(62,'kid'),(67,'kid')}   # half hidden people the solver would pull to the lens: they keep the keyed pose
HOLD={(50,'hero'):1045}   # the body has left the picture: it keeps the last seen pose
SHIFT={}   # the hand hides the wrist: reading moved by px   # readings known to be wrong: COCO point, first and last frame
def solve(n,a,act,cam,kp,hd,corr=None,alt=None):
    F=sorted(map(int,act['fr'])); T=len(F); J=act['J']; q=[act['fr'][str(f)] for f in F]; tt=lambda x:V(np.array(x),dtype=torch.float32); W=tt([z['W'] for z in q]); C=[cam[str(f)] for f in F]; e,d,r,u=[tt([c[i] for c in C]) for i in range(4)]; fv=torch.tan(torch.deg2rad(tt([c[4] for c in C]))/2)*2
    P0={m:tt([z[m] for z in q]) for m in('hip','pelvis','chest','head','hL','hR','eL','eR','fL','fR','kL','kR')}
    for sd,g in(('L',1),('R',-1)):
        zr=P0['k'+sd].abs().sum(-1)<1e-6; w=torch.deg2rad(P0['f'+sd][:,4]); dflt=torch.stack([torch.cos(w)*g*.12+torch.sin(w),torch.sin(w)*g*.12-torch.cos(w),torch.zeros(T)],-1); P0['k'+sd]=torch.where(zr[:,None],dflt,P0['k'+sd])
    P={m:v.clone().requires_grad_(True) for m,v in P0.items()}
    def pr(p): w=ap(W[:,:3,:3],p)+W[:,:3,3]; x=w-e; z=(x*d).sum(-1).clamp(min=.05); h=z*fv; return torch.stack([.5*A+(x*r).sum(-1)/h,.5-(x*u).sum(-1)/h,z],-1),h
    K=np.zeros((T,17,3)); 
    for i,f in enumerate(F):
        if str(f) in kp: K[i]=np.array(kp[str(f)])
    if (n,a) in FRONT: K=K[:,[0,2,1,4,3,6,5,8,7,10,9,12,11,14,13,16,15]]; alt=None
    C_=[K]
    if alt:
        for m in(0,1):
            q=K.copy()
            for i,f in enumerate(F):
                if str(f) in alt: v=np.array(alt[str(f)][m]); g=v[:,2]>0; q[i][g]=v[g]
            C_.append(q)
    with torch.no_grad():   # keyed place behind or right at the measured camera: put the character in front of it first
        j0,_,_=fk(P0,J); td=((ap(W[:,:3,:3],j0['neck'])+W[:,:3,3]-e)*d).sum(-1)
        if float(td.min())<1.0:
            fl=d*torch.tensor([1.,1.,0.]); fl=fl/((fl*d).sum(-1,keepdim=True)); dv=ap(torch.linalg.inv(W[:,:3,:3]),fl*(4.0-td)[:,None])
            for m in('hip','hL','hR'): P[m]+=dv; P0[m]=P0[m]+dv
            for m in('fL','fR'): P[m][:,:3]+=dv; P0[m][:,:3]+=dv
    j0,_,_=fk(P0,J); sx=(pr(j0['shL'])[0]-pr(j0['shR'])[0])[:,0].detach().numpy()
    dx=(K[:,5,0]-K[:,6,0])/1080; hx=(K[:,11,0]-K[:,12,0])/1080; ref=np.hypot(K[:,5,0]-K[:,11,0],K[:,5,1]-K[:,11,1]).clip(20)/1080
    Pr=np.zeros((T,17,2)); hx_=[g_['r']/1080 if (g_:=hd.get(str(f))) and not g_['edge'] else np.nan for f in F]; hr_=.205*{'hero':.74,'rival':.83,'kid':.98}.get(act['kind'],.9)*act['k']; h0_=pr(j0['neck'])[1].detach().numpy()
    if np.isnan(hx_).all():   # head never seen: size from the longest limbs of the reading
        q=np.full(T,np.nan)
        for i in range(T):
            v=[np.hypot(*(K[i,a_,:2]-K[i,b_,:2]))/1080/(J[m_]*act['k']) for a_,b_,m_ in((5,7,'ua'),(7,9,'fa'),(6,8,'ua'),(8,10,'fa'),(11,13,'th'),(13,15,'sn'),(12,14,'th'),(14,16,'sn')) if min(K[i,a_,2],K[i,b_,2])>.5]
            if v: q[i]=max(v)
        if (~np.isnan(q)).any(): hx_=[hr_*np.nanmedian(q)]*T
    h1_=np.where(np.isnan(hx_),h0_,hr_/np.nan_to_num(np.array(hx_),nan=1.)); Lm=np.array([J['ua'],J['fa'],J['th'],J['sn']])[None]*act['k']/h1_[:,None]
    for m,i in KP.items(): Pr[:,i]=pr(j0[m])[0][:,:2].detach().numpy()
    w4=K[:,[5,6,11,12],2]+1e-3; off=((K[:,[5,6,11,12],:2]/1080-Pr[:,[5,6,11,12]])*w4[...,None]).sum(1)/w4.sum(1)[:,None]; K=sides(np.stack(C_),F,sx,Pr+off[:,None],ref,Lm)
    Y=tt(K[:,:,:2]/1080); S=tt(np.clip((K[:,:,2]-.30)/.40,0,1)**1.3)
    for i_,f0,f1 in MUTE.get((n,a),()): S[[f0<=f<=f1 for f in F],i_]=0
    for i_,f0,f1,x_,y_ in SHIFT.get((n,a),()): m_=torch.tensor([f0<=f<=f1 for f in F]); Y[m_,i_,0]+=x_/1080; Y[m_,i_,1]+=y_/1080
    # out-of-frame points carry no information
    S=S*((Y[...,0]>.012)&(Y[...,0]<A-.012)&(Y[...,1]>.012)&(Y[...,1]<.986)).float()
    HL=HAND.get(str(n),{}).get(a,{})   # joints read off the picture by eye where the detector fails: {frame:{joint:[x,y] in picture widths/heights or 0 = unknown}}
    if HL:
        for m,i in KP.items():
            X_={int(f):v[m] for f,v in HL.items() if m in v}; ks=sorted(X_)
            if not ks: continue
            pad=4
            for t_,f in enumerate(F):
                if f<ks[0]-pad or f>ks[-1]+pad: continue
                k0=max([k for k in ks if k<=f],default=ks[0]); k1=min([k for k in ks if k>=f],default=ks[-1]); v0,v1=X_[k0],X_[k1]
                if not v0 or not v1:
                    if (not v0 and f-k0<=k1-f) or (not v1 and k1-f<=f-k0) : S[t_,i]=0
                    continue
                if k1-k0>14: 
                    if min(f-k0,k1-f)>pad: continue
                    k0=k1=k0 if f-k0<k1-f else k1; v0=v1=X_[k0]
                w=0 if k1==k0 else (f-k0)/(k1-k0); Y[t_,i]=tt([(v0[0]*(1-w)+v1[0]*w)*A,v0[1]*(1-w)+v1[1]*w]); S[t_,i]=1.
    if corr is not None:
        for m,i in KP.items():
            if m in corr: Y[:,i]+=tt(corr[m])
    HC=np.zeros((T,5)); EC=tt([[hd[str(f)]['ec'][0]*A,hd[str(f)]['ec'][1]] for f in F]) if hd.get(str(F[0]),{}).get('ec') else None
    for i,f in enumerate(F):
        g=hd.get(str(f))
        if g and i<len(K) and not g.get('man'):   # the circle has to sit where the skeleton has its face
            fc=K[i,:5]; fc=fc[fc[:,2]>.30]
            if len(fc)==0 or np.hypot(*(fc[:,:2].mean(0)-np.array(g['c'])))>1.5*g['r']: g=None
        if g: HC[i]=[g['c'][0]/1080,g['c'][1]/1080,g['r']/1080,g['roll'],0 if g['edge'] else 1]
    HC=tt(HC); sm=tt([1.0]*T); th=torch.deg2rad(HC[:,3]); hr=(.205*{'hero':.74,'rival':.83,'kid':.98}.get(act['kind'],.9))*act['k']
    seen=float((S[:,5:].sum(1)>1.2).float().mean()); vis=(S[:,5:].sum(1)>.8).float()
    if seen<.15: return None,seen
    lr={'hip':.012,'pelvis':1.4,'chest':1.8,'head':1.4,'h':.014,'e':.05,'f':.014,'k':.05}; opt=torch.optim.Adam([{'params':[v],'lr':lr.get(m) or lr[m[0]]} for m,v in P.items()])
    # start: distance from the size of the head, then move everything so the torso sits on the measured torso
    with torch.no_grad():
        Rt=torch.linalg.inv(W[:,:3,:3]); zc,hc=pr(j0['head'])[0][:,2],pr(j0['head'])[1]; ok=(HC[:,4]>0)&(HC[:,2]>.008); zt=zc.clone()
        if int(ok.sum())<3:   # no head in the picture: distance from the longest limbs
            li=[(5,7,'ua'),(7,9,'fa'),(6,8,'ua'),(8,10,'fa'),(11,13,'th'),(13,15,'sn'),(12,14,'th'),(14,16,'sn')]; q=np.full(T,np.nan)
            for i in range(T):
                v=[float((Y[i,a_]-Y[i,b_]).norm())/(J[m_]*sc_) for a_,b_,m_ in li for sc_ in[act['k']] if S[i,a_]>.5 and S[i,b_]>.5]
                if v: q[i]=max(v) if len(v)<3 else sorted(v)[-2]
            g_=np.nonzero(~np.isnan(q))[0]
            if len(g_)>=3: ok=torch.tensor(~np.isnan(q)); HC[:,4]=0; HC[ok,2]=tt(hr*q[g_]).float()
        if int(ok.sum())>=3:
            from scipy.ndimage import median_filter,gaussian_filter1d
            ii=torch.nonzero(ok)[:,0].numpy(); full=np.interp(np.arange(T),ii,(hr/HC[ii,2]/fv[ii]).numpy()); zt=tt(gaussian_filter1d(median_filter(full,9,mode='nearest'),2.5,mode='nearest'))
            fl=d*torch.tensor([1.,1.,0.]); fl=fl/((fl*d).sum(-1,keepdim=True)); dw=fl*(zt-zc)[:,None]; dv=ap(Rt,dw)   # along the floor
            for m in('hip','hL','hR'): P[m]+=dv; P0[m]=P0[m]+dv
            for m in('fL','fR'): P[m][:,:3]+=dv; P0[m][:,:3]+=dv
            j0,_,_=fk(P,J)
        w=S[:,[5,6,11,12]]; few=(w.sum(1)<=1.2).float()[:,None]; w=S[:,list(KP.values())]*torch.tensor([1. if m[:2] in('sh','hp') else 0. for m in KP])[None]*(1-few)+S[:,list(KP.values())]*few; tgt=(Y[:,list(KP.values())]*w[...,None]).sum(1)/w.sum(1,keepdim=True).clamp(min=1e-3); cur=torch.stack([pr(j0[m])[0][:,:2] for m in KP],1); cur=(cur*w[...,None]).sum(1)/w.sum(1,keepdim=True).clamp(min=1e-3); ok=(w.sum(1)>1.2).float()[:,None]; dl=(tgt-cur)*ok; idx=torch.nonzero(ok[:,0])[:,0].numpy()
        if len(idx): dl=tt(np.stack([np.interp(np.arange(T),idx,dl[idx,i].numpy()) for i in(0,1)],-1))
        h0=pr(j0['neck'])[1]; dw=r*(dl[:,:1]*h0[:,None])-u*(dl[:,1:]*h0[:,None]); Ri=torch.linalg.inv(W[:,:3,:3]); dv=ap(Ri,dw)
        for m in('hip','hL','hR'): P[m]+=dv
        air=(W[:,2,3]>.5).float() if float(S[:,[13,14,15,16]].max(1)[0].mean())>.06 else torch.ones(T); go=torch.stack([air*0+1,air*0+1,air],-1)
        for m in('fL','fR'): P[m][:,:3]+=dv*go
    Zd=lambda p:((ap(W[:,:3,:3],p)+W[:,:3,3]-e)*d).sum(-1)
    z0={m:Zd(P0[m][:,:3]).detach() for m in('hL','hR','fL','fR')}; zh=Zd(P0['hip']).detach(); sc=act['k']; pl={sd:(P0['f'+sd][:,2]<.03).float() for sd in'LR'}
    acc=lambda x:((x[2:]-2*x[1:-1]+x[:-2])**2).sum() if T>2 else 0*x.sum()
    for it in range(IT):
        opt.zero_grad(); j,RH,st=fk(P,J); L=0
        for m,i in KP.items():
            x=(pr(j[m])[0][:,:2]-Y[:,i]).norm(dim=-1); h=.030; L=L+(S[:,i]*WT[m[:2]]*(h*h*(torch.sqrt(1+(x/h)**2)-1))).sum()*900
        if EC is not None: x=(pr(j['eyec'])[0][:,:2]-EC).norm(dim=-1); L=L+(.0009*(torch.sqrt(1+(x/.03)**2)-1)).sum()*2600
        c,hh=pr(j['head']); x=(c[:,:2]-HC[:,:2]).norm(dim=-1); L=L+(HC[:,4]*(.0016*(torch.sqrt(1+(x/.04)**2)-1))).sum()*2200
        up=ap(W[:,:3,:3]/sc,ap(RH,V([0.,0.,1.]).expand(T,3))); ux,uy=(up*r).sum(-1),(up*u).sum(-1); L=L+(HC[:,4]*((ux-torch.sin(th))**2+(uy-torch.cos(th)).clamp(max=0)**2*.3)).sum()*6
        if a not in('hero','rival'):   # face points give the head of the others
            m=(S[:,1]*S[:,2]); em=(Y[:,1]+Y[:,2])/2; x=(c[:,:2]-em).norm(dim=-1); L=L+(m*.0016*(torch.sqrt(1+(x/.04)**2)-1)).sum()*900
        # weak pull to the keyed pose: decides depth and everything the picture does not show
        zz=Zd(P['hip']); L=L+((zz-zh)**2).sum()*.5+sum(((Zd(P[m][:,:3])-z0[m]-(zz-zh))**2).sum()*(2.2 if m[0]=='h' else 1.6) for m in z0)
        L=L+((P['pelvis']-P0['pelvis'])**2).sum()*.00035+((P['chest']-P0['chest'])**2).sum()*.00030+((P['head']-P0['head'])**2).sum()*(.00035 if EC is None else .00004)+sum(((nz(P[m])-nz(P0[m]))**2).sum()*.12 for m in('eL','eR','kL','kR'))+sum(((P['f'+s][:,3:]-P0['f'+s][:,3:])**2).sum()*.00012 for s in'LR')
        for s in'LR': z=P['f'+s][:,2]; L=L+((1-air)*z.clamp(max=0)**2).sum()*60+((1-air)*pl[s]*z**2).sum()*4.0
        L=L+(torch.relu(st-1.0)**2).sum()*30+((1-S[:,[5,6,11,12]].max(1)[0])*(P['hip'][:,2]-P0['hip'][:,2])**2).sum()*12
        if int(ok.sum())>=3: L=L+((torch.log(c[:,2])-torch.log(zt))**2).sum()*6
        # limbs outside the picture stay where the keyed pose has them, relative to the hips
        dh=P['hip']-P0['hip']; L=L+sum(((1-S[:,i_])[:,None]*(P[m_][:,:3]-P0[m_][:,:3]-dh)**2).sum()*w_ for m_,i_,w_ in(('hL',9,1.6),('hR',10,1.6),('fL',15,.8),('fR',16,.8)))
        # smooth over time, more where nothing is seen
        L=L+acc(P['hip'])*8+acc(P['pelvis'])*.0035+acc(P['chest'])*.0035+acc(P['head'])*.0035+sum(acc(P[m][:,:3])*2.2 for m in('hL','hR','fL','fR'))+sum(acc(nz(P[m]))*1.2 for m in('eL','eR','kL','kR'))+sum(acc(P['f'+s][:,3:])*.0012 for s in'LR')
        L.backward(); opt.step()
        if it==int(IT*.6):
            for g in opt.param_groups: g['lr']*=.3
    with torch.no_grad():
        j,RH,st=fk(P,J); er=[]
        for m,i in KP.items(): x=(pr(j[m])[0][:,:2]-Y[:,i]).norm(dim=-1); er.append(x[S[:,i]>.5].numpy())
        er=np.concatenate(er) if er else np.zeros(1); 
        out={str(f):{m:[round(float(x),4) for x in P[m][i]] for m in P} for i,f in enumerate(F)}
        # what is left between the rig's head and the measured drawing: right, down (head radii), log size, tilt
        if a in('hero','rival'):
            c,hh=pr(j['head']); up=ap(W[:,:3,:3]/sc,ap(RH,V([0.,0.,1.]).expand(T,3))); ro=torch.rad2deg(torch.atan2((up*r).sum(-1),(up*u).sum(-1))); rr=hr/hh; ho={}
            for i,f in enumerate(F):
                g=hd.get(str(f))
                if g and float(HC[i,2])>0 and HC[i,4]>=0 and g.get('q',1)>.6: q=g['r']/1080; ho[f]=((g['c'][0]/1080-float(c[i,0]))/q,(g['c'][1]/1080-float(c[i,1]))/q,math.log(q/float(rr[i])),(g['roll']-float(ro[i])+180)%360-180)
            if ho:
                X=sorted(ho); M_=np.array([ho[x] for x in X]); M_[:,:2]=M_[:,:2].clip(-.7,.7); M_[:,2]=M_[:,2].clip(-.22,.22); M_[:,3]=M_[:,3].clip(-60,60)
                for f in F: w=max(0,1-max(0,min(abs(f-x) for x in X)-3)/8); out[str(f)]['ho']=[round(float(np.interp(f,X,M_[:,j_]))*w,4) for j_ in range(4)]
        # face details
        if hd: face(out,F,hd,act['kind'])
    return out,(seen,float(np.median(er))*1080,float(np.percentile(er,90))*1080)
EY=dict(hero=(.070,-.070),rival=(.076,-.004)); MZ=dict(hero=(.018,-.148),rival=(-.004,-.100)); R0=.205
RV=json.load(open('blend/rival_face.json')) if os.path.exists('blend/rival_face.json') else {}
def face(out,F,hd,kind):
    """measured places of eyes, mouth and earbuds: hero -> angles on the ball, rival -> shifts in head radii"""
    raw={}; med=lambda D,f,w,j:float(np.median([np.interp(f+t,sorted(D),[D[k][j] for k in sorted(D)]) for t in range(-w,w+1)]))
    for f in F:
        g=hd.get(str(f))
        if not g or not g['feat']: continue
        q=g['feat']; o={}
        if kind=='hero':
            loc=lambda z:(lambda x,y:(math.degrees(math.asin(max(-1,min(1,x/max(.2,math.sqrt(max(1-y*y,.04))))))),math.degrees(math.asin(y))))(*[c*min(1,.985/max(.01,math.hypot(z[1],z[2]))) for c in z[1:3]])
            stem=[z for z in q if z[4]<.19 and z[5]>.11 and z[0]<26 and z[2]>.30]; bud=[z for z in q if z not in stem and z[0]<22 and z[3]>.008 and any(abs(z[1]-s[1])<.14 and 0<s[2]-z[2]<.4 for s in stem)]; ears=bud or [[0,s[1],s[2]-.24,0] for s in stem]
            mo=[z for z in q if z[2]>.52 and z[5]<.20 and z not in stem and z not in bud]; ey=[z for z in q if z not in stem and z not in bud and z not in mo and z[3]>.012 and z[0]>=16 and z[2]<.62]
            ey=sorted(ey,key=lambda z:-z[3])[:2]; ey.sort(key=lambda z:z[1]); o=dict(ey=[loc(z) for z in ey],mo=[loc(z) for z in mo[:1]],er=[loc(z) for z in ears[:2]])
        else:
            w=lambda L:(sum(z[1]*z[3] for z in L)/sum(z[3] for z in L),sum(z[2]*z[3] for z in L)/sum(z[3] for z in L)) if L else None
            o=dict(eyL=w([z for z in q if z[1]<-.42 and -.40<z[2]<.30 and z[3]>.008]),eyR=w([z for z in q if -.42<=z[1]<.36 and -.40<z[2]<.30 and z[3]>.008]),mth=w([z for z in q if z[2]>.30 and z[4]>.25 and z[4]>1.7*z[5]]),erL=w([z for z in q if z[1]>.55 and z[4]<.3 and .5<z[4]/max(z[5],.01)<2]))
        raw[f]=o
    if len(raw)<3: return
    if kind=='rival':
        for k in('eyL','eyR','mth','erL'):
            D={f:o[k] for f,o in raw.items() if o[k]}; b=RV.get(k)
            if len(D)<3 or not b: continue
            for f in F:
                w=max(0,1-max(0,min(abs(f-x) for x in D)-3)/8); v=[round((med(D,f,1,j)-b[j])*w,3) for j in(0,1)]; out[str(f)][k]=v+[0]
                if k[:2]=='ey': out[str(f)]['br'+k[2]]=v+[0]
        return
    # hero: rest angles of the eyes 20 deg from the middle, mouth 5 deg
    EP,MY,MP,EB=22.0,5.0,46.0,24.0; fy={}
    for f,o in raw.items():
        if len(o['ey'])==2: a,b=o['ey']; fy[f]=((a[0]+b[0])/2,(a[1]+b[1])/2-EP)
        elif len(o['ey'])==1 and o['er']: a=o['ey'][0]; e=o['er'][0]; fy[f]=(a[0]+(20 if a[0]>e[0] else -20),a[1]-EP)
    if not fy: return
    own={k:{} for k in('eyL','eyR','mth','erL','erR')}
    for f in F: t=out[str(f)]; near=min(abs(f-x) for x in fy); 
    fs={f:(med(fy,f,1,0),max(-22,min(22,med(fy,f,1,1)))) for f in F}
    for f,o in raw.items():
        y0,p0=fs[f]
        if len(o['ey'])==2: a,b=o['ey']; own['eyR'][f]=(a[0]+20-y0,a[1]-EP-p0); own['eyL'][f]=(b[0]-20-y0,b[1]-EP-p0)
        if o['mo']: m=o['mo'][0]; own['mth'][f]=(m[0]-MY-y0,m[1]-MP-p0)
        for e in o['er']: k='erR' if e[0]<y0 else 'erL'; own[k][f]=(e[0]-(78 if k=='erL' else -78)-y0,e[1]-EB-p0)
    lim=dict(eyL=(26,18),eyR=(26,18),mth=(34,24),erL=(70,30),erR=(70,30))
    for f in F:
        t=out[str(f)]; t['face']=[round(x,2) for x in fs[f]]
        for k,D in own.items():
            if len(D)>=2: w=max(0,1-max(0,min(abs(f-x) for x in D)-4)/8); t[k]=[round(max(-l,min(l,med(D,f,1,j)))*w,2) for j,l in enumerate(lim[k])]+[0]
if __name__=='__main__':
    for n in map(int,sys.argv[2:]):
        g=json.load(open(f'{D}/d_{n:02d}.json')); pf=f'{PO}/p_{n:02d}.json'
        if not os.path.exists(pf): continue
        kp=json.load(open(pf)); hf=f'{PO}/h_{n:02d}.json'; hd=json.load(open(hf)) if os.path.exists(hf) else {}; cf=f'{PO}/c_{n:02d}.json'; co=json.load(open(cf)) if os.path.exists(cf) else {}; qf=f'{PO}/q_{n:02d}.json'; al=json.load(open(qf)) if os.path.exists(qf) else {}; out={}; msg=[]
        for a in list(kp)+[a_ for a_ in HAND.get(str(n),{}) if a_ not in kp]:
            if a not in g['act'] or (n,a) in SKIP or not(kp.get(a) or a in HAND.get(str(n),{})): continue
            o,s=solve(n,a,g['act'][a],g['cam'],kp.get(a) or {},heads(n,a,hd.get(a,{}),sorted(map(int,g['act'][a]['fr']))),co.get(a),al.get(a)); msg.append(f'{a} '+(f'seen {s[0]:.2f} err {s[1]:.1f}/{s[2]:.1f}px' if o else f'skipped (seen {s:.2f})'))
            if o and (n,a) in HOLD: o={f:(o[str(HOLD[n,a])] if int(f)>HOLD[n,a] else v) for f,v in o.items()}
            if o: out[a]=o
        json.dump(out,open(f'{MO}/s{n:02d}.json','w'),separators=(',',':')); print(n,'; '.join(msg),flush=True)
