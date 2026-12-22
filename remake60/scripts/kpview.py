"""python3 scripts/kpview.py out.png cols frames...   measured joints over the reference (check of the capture)"""
import cv2,json,sys,numpy as np
ST=json.load(open('blend/shots.json')); B=[(5,7,9),(6,8,10),(11,13,15),(12,14,16)]; C={0:(80,255,80),1:(80,200,255),2:(255,255,80),3:(255,120,255)}
o=[]
for f in map(int,sys.argv[3:]):
    n=next(i for i,(a,b) in enumerate(ST,1) if a<=f<=b); im=cv2.imread(f'frames/f_{f:04d}.png'); K=json.load(open(f'analysis/pose/p_{n:02d}.json'))
    for a in K:
        k=K[a].get(str(f))
        if not k: continue
        for i,l in enumerate(B):
            l=[j for j in l if k[j][2]>.33]
            for u,v in zip(l,l[1:]): cv2.line(im,tuple(int(x) for x in k[u][:2]),tuple(int(x) for x in k[v][:2]),C[i],3)
            for j in l: cv2.circle(im,tuple(int(x) for x in k[j][:2]),6,C[i],-1); cv2.putText(im,'%d'%(k[j][2]*10),tuple(int(x)+10 for x in k[j][:2]),0,1.1,(255,255,255),3)
    for q in range(1,10):
        for a_,b_ in(((q*192,0),(q*192,1080)),((0,q*108),(1920,q*108))): im=cv2.addWeighted(im,1,im,0,0); cv2.line(im,a_,b_,(255,255,255) if q==5 else (190,190,190),1)
        cv2.putText(im,str(q),(q*192+4,1076),0,1,(0,255,255),2); cv2.putText(im,str(q),(2,q*108-4),0,1,(0,255,255),2)
    cv2.putText(im,str(f),(20,60),0,2,(0,255,255),4); o.append(cv2.resize(im,(960,540)))
c=int(sys.argv[2]); o+= [np.zeros_like(o[0])]*(-len(o)%c); cv2.imwrite(sys.argv[1],np.vstack([np.hstack(o[i:i+c]) for i in range(0,len(o),c)]))
