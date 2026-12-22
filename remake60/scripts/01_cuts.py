"""Shot detection on all 1800 frames: HSV histogram distance + mean abs diff + ORB-free block change."""
import cv2, numpy as np, json
from concurrent.futures import ProcessPoolExecutor as P
def feat(i):
    im=cv2.imread(f'frames/f_{i:04d}.png'); s=cv2.resize(im,(160,90),interpolation=cv2.INTER_AREA)
    hsv=cv2.cvtColor(s,cv2.COLOR_BGR2HSV); h=[]
    for y in range(3):
        for x in range(4):
            b=hsv[y*30:y*30+30,x*40:x*40+40]
            c=cv2.calcHist([b],[0,2],None,[12,8],[0,180,0,256]).ravel(); h.append(c/c.sum())
    return s.astype(np.float32),np.array(h),float(s.mean())
if __name__=='__main__':
    with P(4) as p: F=list(p.map(feat,range(1,1801),chunksize=25))
    rows=[]
    for i in range(1,1800):
        d=np.abs(F[i][0]-F[i-1][0]).mean(); hh=0.5*np.abs(F[i][1]-F[i-1][1]).sum(1).mean()
        rows.append((i+1,round(float(d),2),round(float(hh),3),round(F[i][2],1)))
    json.dump(rows,open('analysis/diffs.json','w'))
    d=np.array([r[1] for r in rows]); h=np.array([r[2] for r in rows])
    for k,r in enumerate(rows):
        lo=max(0,k-6); nb=np.r_[d[lo:k],d[k+1:k+7]]
        if (r[1]>14 and r[2]>.25 and r[1]>1.8*np.median(nb)) or r[2]>.5: print(*r, 'x%.1f'%(r[1]/max(np.median(nb),.1)))
