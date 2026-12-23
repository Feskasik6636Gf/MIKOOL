"""close comparison: python3 scripts/zoomcmp.py DIR out.png f:x:y:w ...   (x,y,w in picture fractions of the 1920x1080 frame) reference left, mine right"""
import sys,glob,cv2,numpy as np
R=[]
for a in sys.argv[3:]:
    f,x,y,w=a.split(':'); f=int(f); x,y,w=map(float,(x,y,w)); o=[]
    for p in(f'frames/f_{f:04d}.png',[g for g in glob.glob(sys.argv[1]+'/*') if f'{f:04d}' in g][0]):
        i=cv2.imread(p); H,W=i.shape[:2]; n=int(w*W); o.append(cv2.resize(i[int(y*H):int(y*H)+int(n*.9),int(x*W):int(x*W)+n],(600,540)))
    R.append(np.hstack(o))
if len(R)%2: R.append(R[0]*0)
cv2.imwrite(sys.argv[2],np.vstack([np.hstack(R[i:i+2]) for i in range(0,len(R),2)]))
