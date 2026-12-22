"""2-D finish: haze/bloom and grade shared by all shots."""
import cv2,numpy as np
def finish(im,bloom=.30,haze=.0,haze_col=(214,150,110),contrast=1.0,sat=1.0,thr=150):
    f=im.astype(np.float32); s=cv2.resize(f,(480,270),interpolation=cv2.INTER_AREA); b=np.clip(s-thr,0,255)*255/(255-thr)
    b=cv2.GaussianBlur(b,(0,0),4)*.6+cv2.GaussianBlur(b,(0,0),14)*.6; b=cv2.resize(b,(f.shape[1],f.shape[0]),interpolation=cv2.INTER_LINEAR)*bloom
    f=255-(255-f)*(255-np.clip(b,0,255))/255
    if haze: f=f*(1-haze)+np.array(haze_col,np.float32)*haze
    if sat!=1 or contrast!=1: g=f.mean(2,keepdims=True); f=g+(f-g)*sat; f=(f-100)*contrast+100
    return np.clip(f,0,255).astype(np.uint8)
