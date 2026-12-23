"""where a picture point lies on a plane of the sunset street: python3 scripts/sunray.py plane frame x,y ...   plane: y=<local depth> or z=<height>; prints local x (= -Y), local y (= X), z"""
import sys,json,math,glob,numpy as np; sys.path.insert(0,'scripts'); from setfit import axes
K={}
for p in glob.glob('blend/cam/k_[56]?.json'):
    for f,v in json.load(open(p)).items(): K[int(f)]=v
def cam(f):
    if f in K: return K[f]
    f=min(max(f,min(K)),max(K))
    if f in K: return K[f]
    a=max((k for k in K if k<f),default=None); b=min((k for k in K if k>f)); t=(f-a)/(b-a); A,B=K[a],K[b]; m=lambda x,y:np.array(x)*(1-t)+np.array(y)*t; return {k:m(A[k],B[k]) for k in A}
def at(f,x,y,pl):
    c=cam(f); d,r,u=axes(c['az'],c['el'],c['ro']); t=math.exp(c['lt']); e=np.array(c['eye'],float); q=d+r*((x-.5)*32/9*t)-u*((y-.5)*2*t); k,v=pl.split('='); v=float(v); s=(v-e[0])/q[0] if k=='y' else (v-e[2])/q[2]; p=e+q*s; return -p[1],p[0],p[2]
if __name__=='__main__':
    pl=sys.argv[1]
    for a in sys.argv[2:]:
        if ',' not in a: f=int(a); print(f); continue
        x,y=map(float,a.split(',')); print('  ',a,'->',np.round(at(f,x,y,pl),2))
