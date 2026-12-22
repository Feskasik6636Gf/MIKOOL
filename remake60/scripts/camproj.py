"""where a world point lies in the picture of the measured cameras: python3 scripts/camproj.py x y z shot:frame..."""
import sys,json,math,numpy as np
def cam(n,f):
    K=json.load(open(f'blend/cam/k_{n:02d}.json')); X=sorted(map(int,K)); b=min(X,key=lambda x:abs(x-f)); c=K[str(b)]; az,el,ro=c['az'],c['el'],c['ro']; d=np.array([math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),-math.sin(el)]); r=np.array([math.cos(az),-math.sin(az),0]); u=np.cross(r,d); return np.array(c['eye']),d,r*math.cos(ro)+u*math.sin(ro),u*math.cos(ro)-r*math.sin(ro),math.exp(c['lt'])
def proj(c,p): e,d,r,u,t=c; q=np.array(p,float)-e; z=q@d; h=2*max(z,.01)*t; return .5+q@r/h*9/16,.5-q@u/h,z
if __name__=='__main__':
    p=list(map(float,sys.argv[1:4]))
    for a in sys.argv[4:]: n,f=map(int,a.split(':')); c=cam(n,f); print(a,[round(float(x),3) for x in proj(c,p)],'eye',c[0].round(2))
