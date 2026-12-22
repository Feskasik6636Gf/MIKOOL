"""Measured tone of the arena floor: viewing direction (deg from the sharp edge of the blue band, period 45) x how flat it is seen -> median colour.
Only a small table of numbers goes to blend/floor_tone.json."""
import cv2,json,numpy as np,math,os
FC=json.load(open('blend/floor_cols.json')); NA,EL=30,[0,.02,.04,.07,.11,.16,.23,.33,.48,.68,1.]; B={}; per={}
ST=json.load(open('blend/shots.json'))
for n in range(2,51):
    p=f'blend/cam/k_{n:02d}.json'
    if not os.path.exists(p) or str(n) not in FC['cut']: continue
    K=json.load(open(p)); F=sorted(map(int,K)); F=F[::max(1,len(F)//5)]
    for f in F:
        q=K[str(f)]; im=cv2.imread(f'frames/f_{f:04d}.png'); im=cv2.GaussianBlur(im,(0,0),4)[::14,::14,::-1].astype(float); h,w=im.shape[:2]; y,x=np.mgrid[0:h,0:w]; x=(x*14+7)/1080-.889; y=.5-(y*14+7)/1080
        az,el,ro,t=q['az'],q['el'],q['ro'],math.exp(q['lt']); d=np.array([math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),-math.sin(el)]); r0=np.array([math.cos(az),-math.sin(az),0]); u0=np.cross(r0,d); ca,sa=math.cos(ro),math.sin(ro); r=r0*ca+u0*sa; u=u0*ca-r0*sa
        v=d+x[...,None]*2*t*r+y[...,None]*2*t*u; v/=np.linalg.norm(v,axis=-1,keepdims=True); e=np.array(q['eye']); s=-e[2]/np.minimum(v[...,2],-1e-4); P=e+v*s[...,None]; R=np.hypot(P[...,0],P[...,1]); m=(v[...,2]<-.004)&(R<26)&(R>2.2)
        mx,mn=im.max(-1),im.min(-1); m&=(mx>38)&~((im[...,0]>150)&(im[...,1]<90))&~((im[...,2]>im[...,1]*2.2))&~(mn>190)   # no hoodies, no black, no white
        a=(np.degrees(np.arctan2(v[...,0],v[...,1]))-FC['cut'][str(n)])%45; g=-v[...,2]
        ia=(a/45*NA).astype(int)%NA; ie=np.clip(np.searchsorted(EL,g)-1,0,len(EL)-2)
        for i,j,c in zip(ia[m],ie[m],im[m]): per.setdefault((i,j),{}).setdefault(n,[]).append(c)
T=np.full((len(EL)-1,NA,3),np.nan); N=np.zeros((len(EL)-1,NA),int)
for (i,j),D in per.items():
    c=[np.median(v,0) for v in D.values() if len(v)>=6]
    if c: T[j,i]=np.median(c,0); N[j,i]=len(c)
np.set_printoptions(linewidth=250)
for j in range(len(EL)-1): print('g%.2f'%EL[j],' '.join('%3d,%3d,%3d'%tuple(T[j,i]) if N[j,i] else '    -      ' for i in range(0,NA,2)))
print(N)
np.save('analysis/floor_tone.npy',T); np.save('analysis/floor_tone_n.npy',N)
