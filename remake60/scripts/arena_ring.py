"""orange dashed ring on the floor: its curve in every frame -> analysis/pose/z_NN.json. python3 scripts/arena_ring.py shots..."""
import sys,os,json,cv2,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from arena_curves import curves
def ring(f,L=None):
    im=cv2.imread(f'frames/f_{f:04d}.png').astype(int); B,G,R=im[...,0],im[...,1],im[...,2]; m=((R>165)&(R-B>28)&(R-G>38)&(G>85)&(R-G<130)).astype(np.uint8)
    n,l,st,ce=cv2.connectedComponentsWithStats(m); P=[]
    for i in range(1,n):
        x,y,w,h,a=st[i]
        if a<14 or w<7 or w>95 or h>26 or w<1.15*h or a<.35*w*h: continue
        X,Y=ce[i]
        if L is not None and Y/1080<L[0]+L[1]*(X/1080-.889)+L[2]*(X/1080-.889)**2+.018: continue
        P.append([X/1080,Y/1080,Y/1080,2,int(h)])
    if len(P)<7: return None
    o,_=curves(P,tol=.005,need=.24); o=[q for q in o if len(q['idx'])>=7]
    return max(o,key=lambda q:q['cov']*10+len(q['idx'])) if o else None
if __name__=='__main__':
    ST=json.load(open('blend/shots.json'))
    for n in map(int,sys.argv[1:]):
        D={int(k):v for k,v in json.load(open(f'analysis/pose/a_{n:02d}.json')).items()}; o={}
        for f in sorted(D):
            c,_=curves(D[f]); L=next((q['c'] for q in c if q['tier']<.12 and q['thick']>24),None); r=ring(f,L)
            if r: o[f]=r['c']+[r['cov']]
        json.dump(o,open(f'analysis/pose/z_{n:02d}.json','w')); print(n,f'{len(o)}/{len(D)}',[round(x,3) for x in o[min(o)]] if o else '',flush=True)
