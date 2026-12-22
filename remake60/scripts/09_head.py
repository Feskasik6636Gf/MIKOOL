"""Head circle, tilt and every face detail (eyes, mouth, earbuds) of the hero and the rival in the reference frames.
python3 scripts/09_head.py shots...  -> analysis/pose/h_NN.json  {actor:{frame:{c:[x,y],r,roll,feat:[[kind,u,v,area],...]}}}   u,v in head radii, tilt removed"""
import sys,json,os,cv2,numpy as np
REF=os.environ.get('REF','frames'); PO=os.environ.get('OUT','analysis/pose')
def red(h): return (((h[...,0]<7)|(h[...,0]>171))&(h[...,1]>150)&(h[...,2]>95)).astype(np.uint8)
def band(h,b): return ((h[...,0]>82)&(h[...,0]<104)&(h[...,1]>50)&(h[...,2]>175)).astype(np.uint8)
def purple(h): return ((h[...,0]>122)&(h[...,0]<144)&(h[...,1]>95)&(h[...,2]>90)).astype(np.uint8)
def comp(m,p,rad,mn=60):
    n,l,st,ce=cv2.connectedComponentsWithStats(m,connectivity=8); best=None
    for i in range(1,n):
        if st[i,4]<mn: continue
        d=np.hypot(*(ce[i]-p))
        if d<rad and (best is None or st[i,4]*np.exp(-(d/rad)**2)>best[0]): best=(st[i,4]*np.exp(-(d/rad)**2),i)
    return None if best is None else (l==best[1])
def hero_head(im,h,k):
    s=np.array(k); face=s[:5]; sh=s[5:7]; 
    if face[:,2].mean()<.25: return None
    e=face[1:3,:2].mean(0); S=sh[:,:2].mean(0); up=e-S; L=np.hypot(*up)
    if L<8: return None
    R=L*1.15; x0,x1=int(max(0,e[0]-2.4*R)),int(min(1920,e[0]+2.4*R)); y0,y1=int(max(0,e[1]-2.6*R)),int(min(1080,e[1]+1.9*R))
    if x1-x0<12 or y1-y0<12: return None
    m=red(h[y0:y1,x0:x1]); yy,xx=np.mgrid[y0:y1,x0:x1]; q=(xx-S[0])*up[0]+(yy-S[1])*up[1]; m[q<.30*L*L]=0   # cut the torso away
    kk=max(3,int(L*.10))|1; m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((kk,kk),np.uint8)); c=comp(m,np.array([e[0]+up[0]*.55-x0,e[1]+up[1]*.55-y0]),1.6*R)
    if c is None: return None
    c=c.astype(np.uint8); o=max(3,int(L*.22))|1; c2=cv2.morphologyEx(c,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(o,o)))
    if c2.sum()<.5*c.sum(): c2=c
    P=np.argwhere(c2)[:,::-1].astype(float)
    if len(P)<120: return None
    ce=P.mean(0); w,v=np.linalg.eigh(np.cov((P-ce).T)); ax=v[:,1]; ax=ax if ax[0]>0 else -ax; upv=np.array([ax[1],-ax[0]])
    if upv@up<0: upv=-upv
    t=(P-ce)@ax; W=np.percentile(t,99.4)-np.percentile(t,.6); mid=(np.percentile(t,99.4)+np.percentile(t,.6))/2
    if W<14: return None
    b=(P-ce)@upv; low=np.percentile(b,1.5); tch=(P[:,0]<2).any() or (P[:,1]<2).any() or P[:,0].max()>x1-x0-3
    cen=ce+ax*mid+upv*(low-.055*W)*0+upv*(low+.055*W); edge=bool(x0==0 and (P[:,0]<2).mean()>.004 or y0==0 and (P[:,1]<2).mean()>.004 or x1==1920 and (P[:,0]>x1-x0-3).mean()>.004)
    return dict(c=[float(cen[0]+x0),float(cen[1]+y0)],r=float(W*.438),roll=float(np.degrees(np.arctan2(ax[1],ax[0]))),edge=edge,asp=float(np.sqrt(w[0]/w[1])))
def rival_head(im,h,k):
    s=np.array(k); face=s[:5]; S=s[5:7,:2].mean(0)
    if face[:,2].mean()<.25: return None
    e=face[1:3,:2].mean(0); up=e-S; L=max(np.hypot(*up),12); R=L*1.2; x0,x1=int(max(0,e[0]-2.4*R)),int(min(1920,e[0]+2.4*R)); y0,y1=int(max(0,e[1]-2.4*R)),int(min(1080,e[1]+1.4*R))
    if x1-x0<12 or y1-y0<12: return None
    m=band(h[y0:y1,x0:x1],0); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)); n,l,st,cc=cv2.connectedComponentsWithStats(m,connectivity=8); best=None
    for i in range(1,n):
        if st[i,4]<.02*L*L: continue
        P=np.argwhere(l==i)[:,::-1].astype(float); ce=P.mean(0); w,v=np.linalg.eigh(np.cov((P-ce).T)); a=np.sqrt(w[1])*3.46; b=np.sqrt(max(w[0],.1))*3.46
        if a/b>2.6 and a>.7*L and np.hypot(ce[0]+x0-e[0],ce[1]+y0-e[1])<1.4*R and (best is None or a>best[0]): best=(a,ce,v[:,1],b)
    if not best: return None
    a,ce,ax,b=best; ax=ax if ax[0]>0 else -ax; upv=np.array([ax[1],-ax[0]]); upv=upv if upv@up>0 else -upv; r=a*.52; cen=ce-upv*r*.52
    return dict(c=[float(cen[0]+x0),float(cen[1]+y0)],r=float(r),roll=float(np.degrees(np.arctan2(ax[1],ax[0]))),edge=False,asp=float(b/a))
def feats(im,h,g,who):
    r=g['r']; cx,cy=g['c']; x0,x1,y0,y1=int(max(0,cx-1.3*r)),int(min(1920,cx+1.3*r)),int(max(0,cy-.75*r)),int(min(1080,cy+1.25*r))
    if x1-x0<8 or y1-y0<8 or r<14: return []
    q=im[y0:y1,x0:x1].astype(int); B,G,Rr=q[...,0],q[...,1],q[...,2]; hh=h[y0:y1,x0:x1]; t=np.radians(g['roll']); ax=np.array([np.cos(t),np.sin(t)]); dn=np.array([-np.sin(t),np.cos(t)])
    dim=max(Rr.max(),1); m=((hh[...,2]>165)&((hh[...,1]<110))).astype(np.uint8) if who=='hero' else ((hh[...,2]>165)&(hh[...,1]<140)).astype(np.uint8)
    n,l,st,ce=cv2.connectedComponentsWithStats(m,connectivity=8); o=[]
    for i in range(1,n):
        ar=st[i,4]/(r*r)
        if ar<.0016 or ar>.35: continue
        d=np.array([ce[i][0]+x0-cx,ce[i][1]+y0-cy])/r; u,v=float(d@ax),float(d@dn)
        if np.hypot(u,v)>1.16 or v<-.42: continue
        w=l==i; cr=float((Rr[w]-B[w]).mean()); 
        # dark skin has to surround the detail
        dl=cv2.dilate(w.astype(np.uint8),np.ones((max(3,int(r*.10))|1,)*2,np.uint8)).astype(bool)&~w; dark=float((hh[...,2][dl]<95).mean())
        if dark<.45: continue
        P=np.argwhere(w)[:,::-1]; pu=((P[:,0]+x0-cx)*ax[0]+(P[:,1]+y0-cy)*ax[1])/r; pv=((P[:,0]+x0-cx)*dn[0]+(P[:,1]+y0-cy)*dn[1])/r
        o.append([round(cr,1),round(u,3),round(v,3),round(float(ar),4),round(float(np.ptp(pu)),3),round(float(np.ptp(pv)),3)])
    return o
if __name__=='__main__':
    for n in map(int,sys.argv[1:]):
        p=json.load(open(f'{PO}/p_{n:02d}.json')); out={}
        fr=sorted({int(f) for a in('hero','rival') if a in p for f in p[a]})
        for f in fr:
            im=cv2.imread(f'{REF}/f_{f:04d}.png'); im=im if im.shape[1]==1920 else cv2.resize(im,(1920,1080)); h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
            for a,fn in(('hero',hero_head),('rival',rival_head)):
                k=p.get(a,{}).get(str(f))
                if not k: continue
                g=fn(im,h,k)
                if g: g['feat']=feats(im,h,g,a); out.setdefault(a,{})[str(f)]=g
        json.dump(out,open(f'{PO}/h_{n:02d}.json','w')); print(n,{a:f'{len(v)}/{len(p[a])}' for a,v in out.items()},flush=True)
