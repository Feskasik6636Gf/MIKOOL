"""How far the ring of LED boards is turned in every arena shot (rings alone leave that free): matches the unrolled boards of the reference with the board texture.
python3 scripts/14_bowl_turn.py -> blend/bowl_turn.json {shot:{frame:deg}}"""
import json,glob,math,numpy as np,cv2
T=cv2.imread('assets/tex/boards.png')[30:110].astype(np.float32); st=.15; nT=int(90/st); T=cv2.resize(cv2.GaussianBlur(T,(0,0),6),(nT,1),interpolation=cv2.INTER_AREA)[0]; out={}
# texture runs clockwise seen from inside: azimuth a (from +Y to +X) -> polar angle 90-a -> u=-4*(90-a)/360
for p in sorted(glob.glob('blend/cam/k_*.json')):
    n=int(p[-7:-5]); K=json.load(open(p)); X=sorted(map(int,K)); C={}
    for f in X[::max(1,len(X)//12)]:
        c=K[str(f)]; az,el,ro=c['az'],c['el'],c['ro']; d=np.array([math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),-math.sin(el)]); r=np.array([math.cos(az),-math.sin(az),0]); u=np.cross(r,d); r,u=r*math.cos(ro)+u*math.sin(ro),u*math.cos(ro)-r*math.sin(ro); t=math.exp(c['lt']); e=np.array(c['eye'])
        im=cv2.GaussianBlur(cv2.imread(f'frames/f_{f:04d}.png'),(0,0),1.5).astype(np.float32); A=np.arange(0,360,st); a=np.radians(A)[None]; Z=np.linspace(.95,.35,7)[:,None]; P=np.stack([np.broadcast_to(27.89*np.sin(a),(7,a.shape[1])),np.broadcast_to(27.89*np.cos(a),(7,a.shape[1])),np.broadcast_to(Z,(7,a.shape[1]))],-1)-e; z=P@d; h=2*np.maximum(z,.05)*t; x=.5+P@r/h*9/16; y=.5-P@u/h; ok=(z>.5)&(x>.003)&(x<.997)&(y>.003)&(y<.997); ok=ok.all(0)
        if ok.sum()*st<9: continue
        v=im[(np.clip(y,0,.999)*1080).astype(int),(np.clip(x,0,.999)*1920).astype(int)]; v=np.median(v,0); g=np.median(v[ok].sum(1))/np.median(T.sum(1)); s=[]
        for k in range(nT):   # turn k*st degrees
            tx=T[((A-90)*1.0/st-k).round().astype(int)%nT]; q=np.abs(v-tx*min(1.2,max(.6,g))).sum(1); s.append(np.minimum(q[ok],130).mean())
        s=np.array(s); C[f]=s
    if not C: continue
    F=sorted(C); M=np.stack([C[f] for f in F]); mean=M.mean(0); b=int(mean.argmin()); W=int(9/st); th={}
    for f,s in zip(F,M): i=[(b+j)%nT for j in range(-W,W+1)]; j=int(np.argmin(s[i]+.02*np.abs(np.arange(-W,W+1))*st)); th[f]=round(((b+j-W)*st),2)
    v=np.array([th[f] for f in F]); m=np.median(v); v=np.where(abs(v-m)>4,m,v); k=np.array([np.median(v[max(0,i-1):i+2]) for i in range(len(v))]); out[n]={str(f):round(float(q),2) for f,q in zip(F,k)}
    print(n,'best %.0f second %.0f'%(mean.min(),np.sort(mean[[ (b+j)%nT for j in range(int(12/st),nT-int(12/st))]])[0]),list(out[n].values())[::3],flush=True)
json.dump(out,open('blend/bowl_turn.json','w'))
