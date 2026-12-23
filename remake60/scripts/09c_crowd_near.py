"""crowd as seen from near by: rows of small flat people, 64 x 8 cells of 32 x 44 px -> assets/tex/crowd_near.png"""
import cv2,numpy as np
rd=np.random.default_rng(4); W,H=32,44; s=4; im=np.zeros((8*H*s,64*W*s,3),np.uint8); im[:]=(62,32,30)
BODY=['#2A4C96','#3560B4','#24407E','#8E2E44','#B83A50','#7F92CE','#5A7CC0','#33305E','#D08A3A','#2E5690','#7A2C48','#46508E']; h=lambda c:tuple(int(c[i:i+2],16) for i in(5,3,1))
for r in range(8):
    for c in range(64):
        x,y=int((c+.5)*W*s+rd.integers(-6,7)),int(r*H*s+rd.integers(-6,7)); b=h(BODY[rd.integers(len(BODY))]); l=tuple(min(255,int(v*1.35+22)) for v in b); q=lambda v:int(v*s)
        cv2.rectangle(im,(x-q(10),y+q(19)),(x+q(10),y+q(39)),b,-1); cv2.ellipse(im,(x,y+q(20)),(q(10),q(6)),0,180,360,b,-1); cv2.rectangle(im,(x-q(10),y+q(19)),(x-q(6),y+q(37)),l,-1)
        k=h(('#1C1A30','#2A2238','#E8DCD0','#C49A84')[rd.choice(4,p=(.55,.25,.08,.12))]); cv2.circle(im,(x,y+q(10)),q(5.4),k,-1); cv2.circle(im,(x-q(1.5),y+q(8)),q(1.8),tuple(min(255,v+50) for v in k),-1)
        if rd.random()<.05: cv2.rectangle(im,(x-q(4),y+q(22)),(x+q(5),y+q(29)),(235,225,215),-1)
cv2.imwrite('assets/tex/crowd_near.png',cv2.resize(im,None,fx=1/s,fy=1/s,interpolation=cv2.INTER_AREA))
