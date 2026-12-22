"""python3 scripts/cmp.py DIR out.png width cols frames...  (reference above, mine below)"""
import sys,cv2,numpy as np
d,o,w,c=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); L=[]
for f in sys.argv[5:]:
    v=[]
    for r in('frames',d): i=cv2.imread(f'{r}/f_{int(f):04d}.png'); i=np.zeros((9,16,3),np.uint8) if i is None else i; v.append(cv2.resize(i,(w,w*9//16),interpolation=cv2.INTER_AREA))
    cv2.putText(v[0],f,(4,15),0,.5,(0,255,255),1); L.append(cv2.copyMakeBorder(np.vstack(v),0,6,0,4,cv2.BORDER_CONSTANT,value=(255,255,255)))
while len(L)%c: L.append(L[-1]*0)
cv2.imwrite(o,np.vstack([np.hstack(L[k:k+c]) for k in range(0,len(L),c)]))
