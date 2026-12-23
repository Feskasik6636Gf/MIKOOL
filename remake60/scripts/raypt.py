"""Where a picture point lies on a plane: python3 scripts/raypt.py FRAME AXIS VALUE x y [x y ...]   (axis x|y|z, x y = fractions of the picture)"""
import sys,json,math,numpy as np; sys.path.insert(0,'scripts'); from setfit import axes,ST
f=int(sys.argv[1]); a='xyz'.index(sys.argv[2]); v=float(sys.argv[3]); L=list(map(float,sys.argv[4:])); n=next(i for i,(p,q) in enumerate(ST,1) if p<=f<=q); K=json.load(open(f'blend/cam/k_{n:02d}.json')); X=sorted(map(int,K)); b=min(X,key=lambda x:abs(x-f)); c=K[str(b)]; d,r,u=axes(c['az'],c['el'],c['ro']); t=math.exp(c['lt']); e=np.array(c['eye'])
for i in range(0,len(L),2): g=d+r*((L[i]-.5)*32/9*t)-u*((L[i+1]-.5)*2*t); s=(v-e[a])/g[a]; print(b,L[i],L[i+1],'->',np.round(e+g*s,2))
