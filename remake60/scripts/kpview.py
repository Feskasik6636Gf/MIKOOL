"""reference with the captured skeleton: left side green, right side red. python3 scripts/kpview.py out.png shot:frame..."""
import sys,cv2,json,numpy as np
o=[]; B=[(5,7),(7,9),(11,13),(13,15)]
for a in sys.argv[2:]:
    n,f=map(int,a.split(':')); im=cv2.imread(f'frames/f_{f:04d}.png'); d=json.load(open(f'analysis/pose/p_{n:02d}.json'))
    for who,D in d.items():
        k=D.get(str(f)); 
        if not k: continue
        k=np.array(k)
        for i,j in B:
            for s,c in((0,(0,255,0)),(1,(0,0,255))):
                p,q=k[i+s],k[j+s]
                if min(p[2],q[2])>.3: cv2.line(im,tuple(p[:2].astype(int)),tuple(q[:2].astype(int)),(255,255,255),9); cv2.line(im,tuple(p[:2].astype(int)),tuple(q[:2].astype(int)),c,5)
        for p,q in((5,6),(11,12),(5,11),(6,12)): cv2.line(im,tuple(k[p,:2].astype(int)),tuple(k[q,:2].astype(int)),(0,220,255),3)
    im=cv2.resize(im,(800,450),interpolation=cv2.INTER_AREA); cv2.putText(im,f'{n}:{f}',(6,24),0,.8,(0,255,255),2); o.append(im)
while len(o)%3: o.append(o[-1]*0)
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(o[i:i+3]) for i in range(0,len(o),3)]))
