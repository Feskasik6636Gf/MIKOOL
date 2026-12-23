"""Sunset street: cameras + dimensions. Local axes: x to the right along the shop fronts (= -Y of the set), y towards the shops (= X). python3 scripts/16_sun_fit.py"""
import sys,math,numpy as np; sys.path.insert(0,'scripts'); from setfit import *
W=10.4; CC={'C':-.2,'H':-.2-W,'L':-.2-2*W,'F':-.2+W}; FX=8.
TH=dict(C=(3.6,.6),H=(3.2,.8),L=(3.1,.8),F=(1.5,.6),D=(-30.2,1.5),Dw=(2.6,.8),sy=(.67,.2),tz=(4.15,.4),ly=(1.3,.5),lz=(3.2,.5),t0=(-3.9,1),t1=(-1.9,1),t2=(.3,1),t3=(2.5,1),ty=(1.45,.4),tz_=(.6,.25),p1=(5.5,2),p1y=(4.2,1),p2=(-14.,3),p2y=(4.2,1),ky=(3.6,.6),kz=(.145,.02),opx=(-13,2),opz=(2.35,.4),y1=(-2.75,1),y2=(-3.05,1),wh=(2.9,1.))
def point(n,t):
    if '.' in n: a,b=n.split('.'); c=t['D'] if a=='D' else CC[a]; w=t['Dw'] if a=='D' else t[a]; return (c+(w if b=='tr' else -w),FX-t['sy'],t['tz'])
    if n=='lit': return (N,FX-t['ly'],t['lz'])
    if n=='kerb': return (N,t['ky'],t['kz'])
    if n in('t0','t1','t2','t3'): return (t[n],FX-t['ty'],t['tz_'])
    if n=='lp1': return (t['p1'],t['p1y'],N)
    if n=='lp2': return (t['p2'],t['p2y'],N)
    if n=='op': return (t['opx'],FX-.24,t['opz'])
    return (N,t[{'yl1':'y1','yl2':'y2','whl':'wh'}[n]],0)
O=load('scripts/sun_pts.txt')
def start(n,f,v,t):
    xs=[point(k,t)[0] for k,_,_ in O[f]]; xs=[x for x in xs if not math.isnan(x)]; c=np.mean(xs) if xs else 0
    if n in(57,60,65): return [np.array([c+dx,y,1.5,math.radians(a),0,0,l]) for dx in(8,16) for y in(0,2) for a in(-88,-65,-45) for l in(-1.2,-.8)]
    return [np.array([c+dx,y,1.4,-dx*.09,0,0,l]) for dx in(-4,0,4) for y in(-4,1) for l in(-1.4,-.9)]
def world(v): ex,ey=v[0],v[1]; v[0],v[1]=ey,-ex; v[3]+=math.pi/2; return v
fit(TH,point,'scripts/sun_pts.txt',[int(a) for a in sys.argv[1:]] or [55,56,58,59,60,62,65],start,world=world,dims='analysis/sun_dims.json',save='1' if len(sys.argv)<2 else True)
