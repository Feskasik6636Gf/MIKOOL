"""Reference frames with a grid in frame fractions, to read points off by eye: python3 scripts/grid.py out.png width cols frames... (rNNN = my render from DIR env)"""
import sys,cv2,numpy as np,os
o,w,c=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); T=[]
for a in sys.argv[4:]:
    p=f"{os.environ.get('DIR','render/m2')}/f_{int(a[1:]):04d}.png" if a[0]=='r' else f'frames/f_{int(a):04d}.png'
    im=cv2.resize(cv2.imread(p),(w,w*9//16),interpolation=cv2.INTER_AREA); h=im.shape[0]
    for i in range(1,20):
        q=im.copy(); cv2.line(q,(w*i//20,0),(w*i//20,h),(255,255,255),1); cv2.line(q,(0,h*i//20),(w,h*i//20),(255,255,255),1); im=cv2.addWeighted(q,.55 if i%2==0 else .22,im,.45 if i%2==0 else .78,0)
        if i%2==0:
            for t,xy in((f'.{i*5:02d}',(w*i//20+2,11)),(f'.{i*5:02d}',(2,h*i//20-3))): cv2.putText(im,t,xy,0,.38,(0,0,0),3); cv2.putText(im,t,xy,0,.38,(0,255,255),1)
    cv2.putText(im,a,(w-70,h-10),0,.7,(0,0,0),4); cv2.putText(im,a,(w-70,h-10),0,.7,(0,255,0),2); T.append(im)
while len(T)%c: T.append(T[-1]*0)
cv2.imwrite(o,np.vstack([np.hstack(T[i:i+c]) for i in range(0,len(T),c)]))
