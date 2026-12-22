"""Per-frame measurement of the reference: actor boxes (by costume colour), camera motion of the background,
luma/saturation statistics, sharpness map, palette. Output: analysis/frames.json, analysis/measure.json"""
import cv2, numpy as np, json
from concurrent.futures import ProcessPoolExecutor as P
SH=json.load(open('analysis/shots.json'))
def load(i): return cv2.imread(f'frames/f_{i:04d}.png')
def box(m,mn=60):
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); n,l,s,c=cv2.connectedComponentsWithStats(m)
    if n<2: return None
    k=1+int(np.argmax(s[1:,4]))
    if s[k,4]<mn: return None
    x,y,w,h,a=s[k]; return [round(x/m.shape[1],4),round(y/m.shape[0],4),round((x+w)/m.shape[1],4),round((y+h)/m.shape[0],4),round(a/m.size,5)]
def shot(s):
    out=[]; prev=None; orb=cv2.ORB_create(900,fastThreshold=8); bf=cv2.BFMatcher(cv2.NORM_HAMMING,True)
    for f in range(s['start'],s['end']+1):
        im=cv2.resize(load(f),(640,360),interpolation=cv2.INTER_AREA); hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); H,S,V=cv2.split(hsv)
        g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
        red=(((H<5)|(H>174))&(S>190)&(V>110)).astype(np.uint8)
        pur=((H>126)&(H<142)&(S>170)&(V>110)).astype(np.uint8)
        yel=((H>19)&(H<28)&(S>130)&(V>170)).astype(np.uint8); cy=((H>86)&(H<94)&(S>120)&(V>170)).astype(np.uint8)
        r=dict(f=f,red=box(red),purple=box(pur),yellow=box(yel),cyan=box(cy))
        L=g.astype(np.float32); r['luma']=[round(float(x),1) for x in np.percentile(L,[2,25,50,75,98])]; r['sat']=round(float(S.mean()),1)
        r['mean']=round(float(L.mean()),1)
        lap=np.abs(cv2.Laplacian(L,cv2.CV_32F)); r['sharp']=[[round(float(lap[y*120:y*120+120,x*160:x*160+160].mean()),1) for x in range(4)] for y in range(3)]
        mask=np.full(g.shape,255,np.uint8)
        for k in ('red','purple'):
            if r[k]: x0,y0,x1,y1,_=r[k]; w=x1-x0;hh=y1-y0; cv2.rectangle(mask,(int((x0-.05)*640),int((y0-.05)*360)),(int((x1+.05)*640),int((y1+hh*.9)*360)),0,-1)
        kp,d=orb.detectAndCompute(g,mask); r['cam']=None
        if prev is not None and d is not None and prev[1] is not None and len(kp)>12:
            m=bf.match(prev[1],d)
            if len(m)>12:
                a=np.float32([prev[0][x.queryIdx].pt for x in m])-[320,180]; b=np.float32([kp[x.trainIdx].pt for x in m])-[320,180]
                M,inl=cv2.estimateAffinePartial2D(a,b,method=cv2.RANSAC,ransacReprojThreshold=2)
                if M is not None and inl.sum()>10:
                    sc=float(np.hypot(M[0,0],M[1,0])); r['cam']=dict(dx=round(float(M[0,2])/640,5),dy=round(float(M[1,2])/360,5),scale=round(sc,5),rot=round(float(np.degrees(np.arctan2(M[1,0],M[0,0]))),3),inl=int(inl.sum()))
        prev=(kp,d); out.append(r)
    mid=(s['start']+s['end'])//2; im=cv2.resize(load(mid),(320,180),interpolation=cv2.INTER_AREA)
    lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).reshape(-1,3).astype(np.float32)
    cv2.setRNGSeed(1); _,l,c=cv2.kmeans(lab,10,None,(3,30,.5),2,cv2.KMEANS_PP_CENTERS); n=np.bincount(l.ravel(),minlength=10)
    bgr=cv2.cvtColor(np.uint8(c)[None],cv2.COLOR_LAB2BGR)[0]
    pal=[dict(hex='#%02X%02X%02X'%tuple(int(v) for v in bgr[k][::-1]),share=round(float(n[k]/n.sum()),3)) for k in np.argsort(-n)]
    return s['shot'],out,pal
if __name__=='__main__':
    cv2.setNumThreads(1)
    with P(4) as p: R=list(p.map(shot,sorted(SH,key=lambda s:-s['frames'])))
    R.sort(); fr=[]; M=[]
    for (k,o,pal),s in zip(R,SH):
        fr+=o; c=[x['cam'] for x in o if x['cam']]
        z=float(np.prod([x['scale'] for x in c])) if c else None
        M.append(dict(shot=k,palette=pal,mean_luma=round(float(np.mean([x['mean'] for x in o])),1),luma_p2_p98=[round(float(np.mean([x['luma'][0] for x in o])),1),round(float(np.mean([x['luma'][4] for x in o])),1)],
          saturation=round(float(np.mean([x['sat'] for x in o])),1),
          camera=dict(tracked_frames=len(c),zoom_total=z and round(z,3),pan_x=round(sum(x['dx'] for x in c),3),pan_y=round(sum(x['dy'] for x in c),3),roll=round(sum(x['rot'] for x in c),2),
            speed_per_frame=[round(float(np.hypot(x['dx'],x['dy'])+abs(x['scale']-1)),4) for x in c])))
    json.dump(fr,open('analysis/frames.json','w')); json.dump(M,open('analysis/measure.json','w'))
    print(len(fr)); [print(m['shot'],m['mean_luma'],m['saturation'],{k:v for k,v in m['camera'].items() if k!='speed_per_frame'},[p['hex'] for p in m['palette'][:5]]) for m in M]
