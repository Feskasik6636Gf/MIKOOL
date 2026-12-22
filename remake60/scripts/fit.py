"""fit.py DIR shots [gain]: compares costume boxes of my drafts with the measured reference boxes and corrects the camera (blend/fit.json)"""
import sys,json,os,math,cv2,numpy as np
D,sh=sys.argv[1:3]; G=float(sys.argv[3]) if len(sys.argv)>3 else 1.0; ST=json.load(open('blend/shots.json')); FJ='blend/fit.json'; FT=json.load(open(FJ)) if os.path.exists(FJ) else {}
def big(m,mn):
    m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)); n,l,s,c=cv2.connectedComponentsWithStats(m)
    if n<2: return None
    k=1+int(np.argmax(s[1:,4])); x,y,w,h,a=s[k]; H,W=m.shape; return None if a<mn else (x/W,y/H,(x+w)/W,(y+h)/H,a/m.size)
def boxes(p):
    im=cv2.resize(cv2.imread(p),(480,270),interpolation=cv2.INTER_AREA); H,S,V=cv2.split(cv2.cvtColor(im,cv2.COLOR_BGR2HSV)); return big(((H<5)|(H>174))&(S>185)&(V>105),60),big((H>126)&(H<142)&(S>160)&(V>95),60)
a,b=(sh.split('-')+[sh])[:2]; W=json.load(open('blend/fit_who.json')) if os.path.exists('blend/fit_who.json') else {}
for n in range(int(a),int(b)+1):
    who=W.get(str(n),'red'); lo,hi=0,9999
    if isinstance(who,list): who,lo,hi=who

    if who=='none': continue
    old={int(k):v for k,v in FT.get(str(n),{}).items()}; new={}
    for f in range(ST[n-1][0],ST[n-1][1]+1):
        q=f'{D}/f_{f:04d}.png'
        if not os.path.exists(q) or not lo<=f<=hi: continue
        i=0 if who=='red' else 1; r,m=boxes(f'frames/f_{f:04d}.png')[i],boxes(q)[i]
        if not r or not m: continue
        cut=lambda e:max(r[3],m[3])>.985; w=(r[2]-r[0])/(m[2]-m[0]); h=(r[3]-r[1])/(m[3]-m[1]); xc=max(r[2],m[2])>.985 or min(r[0],m[0])<.015
        k=math.sqrt(r[4]/m[4]) if not(cut(0) or xc) else (w if not xc else h); k=max(.45,min(2.2,k)); 
        # position: centre, or top edge when the bottom is cut
        cx=lambda e:(e[0]+e[2])/2; dy=(r[1]-m[1]) if cut(0) else ((r[1]+r[3])-(m[1]+m[3]))/2; dx=cx(r)-cx(m) if not xc else 0
        # scaling happens around the camera anchor, so only part of the shift is left after it; damped updates converge
        o=old.get(f) or [0,0,0]; new[f]=[round(o[0]-G*math.log(k),4),round(o[1]+G*dx*.8,4),round(o[2]+G*dy*.8,4)]; (len(sys.argv)>4) and print(n,f,who,f'k {k:.2f} dx {dx:+.3f} dy {dy:+.3f}')
    if new:
        F=sorted(new); X=np.array(F,float); X=(X-X[0])/max(1,X[-1]-X[0]); d=min(2,len(F)-2) if len(F)>2 else 0; Y=np.array([new[f] for f in F])
        for _ in range(3): # robust smooth trend instead of frame noise
            c=[np.polyfit(X,Y[:,i],d) for i in range(3)]; E=np.stack([np.polyval(q,X) for q in c],1); Y=np.where(np.abs(Y-E)>np.median(np.abs(Y-E),0)*3+1e-3,E,Y)
        E=np.stack([np.polyval(np.polyfit(X,Y[:,i],d),X) for i in range(3)],1); new={f:[round(float(v),4) for v in e] for f,e in zip(F,E)}
        FT[str(n)]={str(k):v for k,v in sorted(new.items())}
json.dump(FT,open(FJ,'w'))
