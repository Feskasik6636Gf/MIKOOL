"""Checks that every skeleton really belongs to its character (torso colour) and measures again where it does not.
python3 scripts/08b_fix.py shots..."""
import sys,json,os; sys.argv=[sys.argv[0],'render/dump']+sys.argv[1:]; SH=sys.argv[2:]; sys.argv=sys.argv[:2]
import importlib.util,cv2,numpy as np
sp=importlib.util.spec_from_file_location('pose','scripts/08_pose.py'); P=importlib.util.module_from_spec(sp); sp.loader.exec_module(P)
def masks(im):
    h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); H,S,V=h[...,0],h[...,1],h[...,2]; b=im.astype(int)
    return dict(hero=((H<7)|(H>172))&(S>175)&(V>120),rival=(H>128)&(H<142)&(S>140)&(V>120),kid=(H>17)&(H<27)&(S>120)&(V>170),old=(H>18)&(H<32)&(S>35)&(S<95)&(V>200))
def own(k,m):
    if k is None: return 0
    k=np.array(k); q=k[[5,6,12,11],:2].astype(int); z=np.zeros(m.shape,np.uint8); cv2.fillConvexPoly(z,cv2.convexHull(q),1); cv2.polylines(z,[q],True,1,9); n=z.sum(); return float(m[z>0].mean()) if n else 0
for n in map(int,SH):
    fn=f'{P.OUT}/p_{n:02d}.json'; d=json.load(open(fn)); dm=json.load(open(f'render/dump/d_{n:02d}.json')); st={}
    for a in d:
        kind=dm['act'].get(a,{}).get('kind'); 
        if kind not in('hero','rival','kid','old'): continue
        fr=sorted(map(int,dm['act'][a]['fr'])); bad=0; fixed=0; prev=None
        for f in fr:
            im=None; k=d[a].get(str(f)); im=cv2.imread(f'frames/f_{f:04d}.png'); m=masks(im)[kind]
            if own(k,m)>.38 and np.array(k)[5:,2].mean()>.3: prev=k; continue
            bad+=1; c=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); c=cv2.morphologyEx(c,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8)); N,l,sta,ce=cv2.connectedComponentsWithStats(c)
            best=None; pc=np.array(prev)[[5,6,11,12],:2].mean(0) if prev is not None else None
            for i in range(1,N):
                x,y,w,h,ar=sta[i]
                if ar<260 or w>4.5*h: continue
                s=ar*(np.exp(-np.hypot(*(ce[i]-pc))/260) if pc is not None else 1)
                if best is None or s>best[0]: best=(s,x,y,w,h)
            r=None
            if best:
                _,x,y,w,h=best; b=[max(0,x-.75*w),max(0,y-.75*h),min(1920,x+1.75*w),min(1080,y+2.1*h)]; q=P.run(im,[b])[0]; g=q[1]>.4; kk=q[0][g]
                if g.sum()>=5:
                    q2=P.run(im,[P.grow([*kk.min(0),*kk.max(0)],.17)])[0]; q=q2 if q2[1][5:].mean()>=q[1][5:].mean()-.03 else q
                r=[[round(float(u),1),round(float(v),1),round(float(c),3)] for (u,v),c in zip(*q)]
            if r and own(r,m)>.30: d[a][str(f)]=r; prev=r; fixed+=1
            elif k: d[a][str(f)]=[[x,y,0.0] for x,y,_ in k]
        st[a]=f'{bad} bad, {fixed} fixed of {len(fr)}'
    json.dump(d,open(fn,'w')); print(n,st,flush=True)
