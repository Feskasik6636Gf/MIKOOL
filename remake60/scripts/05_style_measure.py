import cv2,numpy as np,json
def L(f): return cv2.imread(f'frames/f_{f:04d}.png')
out={}
# tones per costume (dominant clusters inside one hue)
def tones(f,h0,h1,smin,name,vmin=60,box=None):
    im=L(f); 
    if box: x0,y0,x1,y1=box; im=im[y0:y1,x0:x1]
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); H,S,V=cv2.split(hsv)
    m=((H>=h0)&(H<=h1) if h0<=h1 else ((H>=h0)|(H<=h1)))&(S>smin)&(V>vmin)
    p=im[m]; q=(p//6)*6+3; u,c=np.unique(q.reshape(-1,3),axis=0,return_counts=True); o=np.argsort(-c)[:40]
    got=[]
    for k in o:
        if all(np.abs(u[k].astype(int)-g[0].astype(int)).sum()>45 for g in got) and c[k]/len(p)>.01: got.append((u[k],c[k]/len(p)))
    out[name]=[('#%02X%02X%02X'%tuple(int(v) for v in g[0][::-1]),round(float(g[1]),3)) for g in got[:6]]; print(name,out[name])
tones(190,174,5,150,'red cloth/hat f190'); tones(453,126,142,140,'purple cloth f453'); tones(1150,88,102,120,'truck f1150'); tones(1100,85,100,100,'market teal f1100')
im=L(190)[620:820,700:1050]; tones(190,115,150,20,'dark skin f190',30,(700,1480//2,1080,840))
# outline thickness: run of near-black pixels between costume and background along rows
def outline(f,h0,h1,rows):
    im=L(f); hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); H,S,V=cv2.split(hsv); r=[]
    for y in rows:
        c=((H[y]>=h0)&(H[y]<=h1) if h0<=h1 else ((H[y]>=h0)|(H[y]<=h1)))&(S[y]>170)&(V[y]>110); xs=np.where(c)[0]
        if len(xs)<30: continue
        x=xs[0]-1; n=0
        while x>0 and V[y,x]>60 and n<4: x-=1;n+=1
        k=0
        while x>0 and V[y,x]<=60: x-=1;k+=1
        if 1<k<40: r.append(k)
    return (float(np.median(r)) if r else None,len(r))
for f,h0,h1,rows in [(190,174,5,range(860,1060,6)),(72,174,5,range(560,720,4)),(453,126,142,range(960,1070,4)),(1100,174,5,range(800,950,4)),(1590,174,5,range(600,800,5))]:
    hsv=cv2.cvtColor(L(f),cv2.COLOR_BGR2HSV); print('outline px f',f,outline(f,h0,h1,rows))
# grain: temporal+spatial residual on flat patches
for f in (190,453,1100,1460):
    g=cv2.cvtColor(L(f),cv2.COLOR_BGR2GRAY).astype(np.float32); d=g-cv2.GaussianBlur(g,(0,0),1.5)
    s=[d[y:y+24,x:x+24].std() for y in range(0,1056,24) for x in range(0,1896,24)]; print('grain sigma (10th pct of patches) f',f,round(float(np.percentile(s,10)),2))
# vignette: mean luma radial profile over all frames
acc=np.zeros((108,192)); 
for f in range(1,1801,6): acc+=cv2.resize(cv2.cvtColor(L(f),cv2.COLOR_BGR2GRAY),(192,108),interpolation=cv2.INTER_AREA)
acc/=300; yy,xx=np.mgrid[0:108,0:192]; r=np.hypot((xx-96)/96,(yy-54)/54)/1.414
prof=[round(float(acc[(r>=a)&(r<a+.1)].mean()),1) for a in np.arange(0,1,.1)]; print('radial luma',prof); out['radial_luma_mean']=prof
# chromatic aberration: edge shift R vs B near corners
im=L(1141).astype(np.float32); 
for nm,sl in (('corner TL',(slice(0,270),slice(0,480))),('corner BR',(slice(810,1080),slice(1440,1920))),('center',(slice(405,675),slice(720,1200)))):
    a,b=im[sl][...,2],im[sl][...,0]; w=cv2.createHanningWindow(a.shape[::-1],cv2.CV_32F); print('R-B shift',nm,[round(v,2) for v in cv2.phaseCorrelate(cv2.Laplacian(a,cv2.CV_32F),cv2.Laplacian(b,cv2.CV_32F),w)[0]])
json.dump(out,open('analysis/style_measure.json','w'),indent=1)
