"""metrics.py DIR out.json : per frame SSIM, colour histogram correlation, mean colour error and mean difference against frames/ (local reference)"""
import sys,os,json,cv2,numpy as np
from skimage.metrics import structural_similarity as ssim
from multiprocessing import Pool
D,O=sys.argv[1:3]; ST=json.load(open('blend/shots.json'))
def one(f):
    a,b=[cv2.resize(cv2.imread(p),(480,270),interpolation=cv2.INTER_AREA) for p in(f'frames/f_{f:04d}.png',f'{D}/f_{f:04d}.png')]
    g=[cv2.GaussianBlur(cv2.cvtColor(x,cv2.COLOR_BGR2GRAY),(0,0),1.5) for x in(a,b)]; h=[cv2.normalize(cv2.calcHist([cv2.cvtColor(x,cv2.COLOR_BGR2LAB)],[0,1,2],None,[8,12,12],[0,256]*3),None).flatten() for x in(a,b)]
    m=[x.reshape(-1,3).mean(0)[::-1] for x in(a,b)]; return f,dict(ssim=round(float(ssim(*g)),3),hist=round(float(cv2.compareHist(*h,cv2.HISTCMP_CORREL)),3),mean=[round(float(v),1) for v in m[1]-m[0]],diff=round(float(np.abs(a.astype(float)-b).mean()),1))
if __name__=='__main__':
    F=[int(x[2:6]) for x in sorted(os.listdir(D)) if x.startswith('f_') and len(x)==10 and int(x[2:6])<=1800]
    with Pool(4) as p: R=dict(p.map(one,F))
    out={}; print('shot  ssim  hist  diff  mean RGB error')
    for n,(a,b) in enumerate(ST,1):
        q=[R[f] for f in F if a<=f<=b]
        if q: s={k:round(float(np.mean([x[k] for x in q])),3) for k in('ssim','hist','diff')}; s['mean']=[round(float(v),1) for v in np.mean([x['mean'] for x in q],0)]; out[n]=s; print(f"{n:3d}  {s['ssim']:.2f}  {s['hist']:+.2f}  {s['diff']:5.1f}  {s['mean']}")
    A={k:round(float(np.mean([v[k] for v in R.values()])),3) for k in('ssim','hist','diff')}; print('ALL',A); json.dump(dict(all=A,shots=out,frames=R),open(O,'w'))
