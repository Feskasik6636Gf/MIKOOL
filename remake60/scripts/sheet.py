"""reference | my render, side by side. python3 scripts/sheet.py DIR out.png width cols frames..."""
import sys,cv2,numpy as np
D,o,w,c=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); L=[]
for f in map(int,sys.argv[5:]):
    a,b=cv2.imread(f'frames/f_{f:04d}.png'),cv2.imread(f'{D}/f_{f:04d}.png')
    if b is None: continue
    q=np.hstack([cv2.resize(x,(w,w*9//16),interpolation=cv2.INTER_AREA) for x in(a,b)]); cv2.putText(q,str(f),(6,22),0,.7,(0,255,255),2); L.append(q)
while len(L)%c: L.append(L[-1]*0)
cv2.imwrite(o,np.vstack([np.hstack(L[i:i+c]) for i in range(0,len(L),c)]))
