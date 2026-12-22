"""Light columns on the arena floor: where the warm bands and the sharp-edged blue band sit, by viewing direction (degrees), per shot -> blend/floor_cols.json"""
import json,glob,math,numpy as np,cv2,sys
out={}; S=sys.argv[1] if len(sys.argv)>1 else None; rows=[]
for p in sorted(glob.glob('blend/cam/k_*.json')):
    n=int(p[-7:-5]); K=json.load(open(p)); X=sorted(map(int,K)); H=[]
    if n in(2,48,49): continue
    A=np.arange(-60,60,.25); 
    for f in X[::max(1,len(X)//8)]:
        c=K[str(f)]; az,el,ro=c['az'],c['el'],c['ro']; d=np.array([math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),-math.sin(el)]); r=np.array([math.cos(az),-math.sin(az),0]); u=np.cross(r,d); r,u=r*math.cos(ro)+u*math.sin(ro),u*math.cos(ro)-r*math.sin(ro); t=math.exp(c['lt']); e=np.array(c['eye'])
        im=cv2.imread(f'frames/f_{f:04d}.png'); im=cv2.GaussianBlur(im,(0,0),4).astype(np.float32); g=np.array([.05,.065,.08,.1,.12,.145,.17,.2,.24])[:,None]; a=np.radians(A)[None]+(0 if abs(az)<math.pi else 0); k=np.sqrt(1-g*g); D=np.stack([np.sin(a)*k,np.cos(a)*k,-g*np.ones_like(a)],-1); z=D@d; h=2*np.maximum(z,1e-3)*t; x=.5+D@r/h*9/16; y=.5-D@u/h; s=e[2]/g; R_=np.hypot(e[0]+D[...,0]*s,e[1]+D[...,1]*s); ok=(z>.1)&(x>.004)&(x<.996)&(y>.004)&(y<.996)&(R_<27)&(abs(R_-11.7)>.9)
        v=im[(np.clip(y,0,.999)*1080).astype(int),(np.clip(x,0,.999)*1920).astype(int)]; hs=cv2.cvtColor(v.astype(np.uint8),cv2.COLOR_BGR2HSV); bad=(hs[...,1]>165)&((hs[...,0]<10)|(hs[...,0]>166)|(hs[...,0]>122)&(hs[...,0]<150))|(hs[...,2]<48)|((hs[...,2]>200)&(hs[...,1]<110)); v[~ok|bad]=np.nan; H.append(v)
    if not H: continue
    V=np.stack(H); base=np.nanmedian(V,axis=2,keepdims=True) ; q=np.nanmedian((V-base).reshape(-1,len(A),3),0) if np.isfinite(V).any() else None
    if q is None or np.isfinite(q[:,0]).sum()<30: continue
    ok=np.isfinite(q[:,0]); q[~ok]=0; w=q[:,2]-.45*q[:,1]-.25*q[:,0]; b=q[:,0]-.3*q[:,2]; ks=np.ones(9)/9; w=np.where(ok,np.convolve(w,ks,'same'),-99); jump=np.where(ok&np.roll(ok,8)&np.roll(ok,-8),(np.roll(b,-4)-np.roll(b,4)),0); 
    pk=[i for i in range(8,len(A)-8) if w[i]==w[max(0,i-24):i+25].max() and w[i]>4]; j=int(np.argmax(np.abs(jump))); out[n]=dict(warm=[(float(A[i]),round(float(w[i]),1)) for i in pk],cut=(float(A[j]),round(float(jump[j]),1)),range=(float(A[ok].min()),float(A[ok].max())))
    print(n,out[n]); st=np.zeros((22,len(A)*3,3),np.uint8); st[:]=np.repeat(np.clip(q*2+100,0,255)*ok[:,None],3,0).astype(np.uint8)[None]; cv2.putText(st,str(n),(2,14),0,.45,(0,255,255),1); rows.append(st)
json.dump(out,open('blend/floor_cols.json','w'))
if S:
    ax=np.zeros((16,len(A)*3,3),np.uint8); [cv2.putText(ax,str(a),(int((a+60)*12),12),0,.4,(255,255,255),1) for a in range(-60,60,10)]; cv2.imwrite(S,np.vstack([ax]+rows))
