"""python3 scripts/zoom.py out.png cols actor frames...   crops round a character with a grid in frame fractions (for reading joints by eye); raw picture"""
import cv2,json,sys,numpy as np
ST=json.load(open('blend/shots.json')); o=[]; ac=sys.argv[3]
for q in sys.argv[4:]:
    f,*bx=q.split(':'); f=int(f); n=next(i for i,(a,b) in enumerate(ST,1) if a<=f<=b); im=cv2.imread(f'frames/f_{f:04d}.png')
    if bx: cx,cy,hh=[float(v) for v in bx[0].split(',')]
    else:
        K=json.load(open(f'analysis/pose/p_{n:02d}.json')).get(ac,{}); k=np.array(K[min(K,key=lambda x:abs(int(x)-f))]); g=k[k[:,2]>.5] if (k[:,2]>.5).sum()>4 else k; x0,y0=g[:,:2].min(0); x1,y1=g[:,:2].max(0); cx,cy=(x0+x1)/3840,(y0+y1)/2160; hh=min(1,max((y1-y0)/1080*1.45,(x1-x0)/1080*1.1,.25))
    s=480/(hh*1080); w=hh*1080; X0,Y0=cx*1920-w/2,cy*1080-w/2; M=np.array([[s,0,-X0*s],[0,s,-Y0*s]]); c=cv2.warpAffine(im,M,(480,480),flags=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC,borderValue=(60,60,60)); st=.05 if hh<.75 else .1
    for i in range(-10,40):
        v=i*st; x=int((v*1920-X0)*s); y=int((v*1080-Y0)*s)
        if 0<=x<480: cv2.line(c,(x,0),(x,480),(200,200,200),1); cv2.putText(c,('%.2f'%v)[-3:] if v<1 else '%.2f'%v,(x+2,474),0,.42,(0,255,255),1)
        if 0<=y<480: cv2.line(c,(0,y),(480,y),(200,200,200),1); cv2.putText(c,('%.2f'%v)[-3:] if v<1 else '%.2f'%v,(1,y-2),0,.42,(0,255,0),1)
    cv2.putText(c,str(f),(380,24),0,.8,(0,255,255),2); o.append(c)
n=int(sys.argv[2]); o+=[np.zeros_like(o[0])]*(-len(o)%n); cv2.imwrite(sys.argv[1],np.vstack([np.hstack(o[i:i+n]) for i in range(0,len(o),n)]))
