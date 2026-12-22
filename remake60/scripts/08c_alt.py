"""Second and third opinion on every skeleton: mirrored picture and a close crop of the upper body -> analysis/pose/q_NN.json
python3 scripts/08c_alt.py shots..."""
import sys,json,os; SH=sys.argv[1:]; sys.argv=[sys.argv[0],'render/dump']
import importlib.util,cv2,numpy as np
sp=importlib.util.spec_from_file_location('pose','scripts/08_pose.py'); P=importlib.util.module_from_spec(sp); sp.loader.exec_module(P)
FL=[0,2,1,4,3,6,5,8,7,10,9,12,11,14,13,16,15]
for n in map(int,SH):
    if os.path.exists(f'{P.OUT}/q_{n:02d}.json'): continue
    d=json.load(open(f'{P.OUT}/p_{n:02d}.json')); o={a:{} for a in d}
    for f in sorted({int(f) for a in d for f in d[a]}):
        im=cv2.imread(f'frames/f_{f:04d}.png'); mi=im[:,::-1].copy(); A=[a for a in d if str(f) in d[a] and (np.array(d[a][str(f)])[:,2]>.35).sum()>=5]
        if not A: continue
        b1,b2=[],[]
        for a in A:
            k=np.array(d[a][str(f)]); g=k[:,2]>.35; lo,hi=k[g,:2].min(0),k[g,:2].max(0); s=hi-lo; lo=lo-[.22*max(s[0],.5*s[1]),.24*s[1]]; hi=hi+[.22*max(s[0],.5*s[1]),.12*s[1]]; x0,y0,x1,y1=max(0,lo[0]),max(0,lo[1]),min(1920,hi[0]),min(1080,hi[1]); b1.append([1920-x1,y0,1920-x0,y1])
            t=k[[5,6,11,12],:2]; hy=t[2:,1].mean(); sy=t[:2,1].mean(); L=max(30,abs(hy-sy)); w=k[[7,8,9,10]]; w=w[w[:,2]>.3][:,:2]; X=np.concatenate([t[:,0],w[:,0]]) if len(w) else t[:,0]; b2.append([max(0,X.min()-.45*L),max(0,sy-1.35*L),min(1920,X.max()+.45*L),min(1080,hy+.25*L)])
        r1,r2=P.run(mi,b1),P.run(im,b2)
        for a,u,v in zip(A,r1,r2):
            q=np.concatenate([u[0],u[1][:,None]],1)[FL]; q[:,0]=1919-q[:,0]; e=np.concatenate([v[0],v[1][:,None]],1); e[11:,2]=0; o[a][str(f)]=[[[round(float(x),1),round(float(y),1),round(float(c),3)] for x,y,c in z] for z in(q,e)]
    json.dump(o,open(f'{P.OUT}/q_{n:02d}.json','w')); print(n,{a:len(o[a]) for a in o},flush=True)
