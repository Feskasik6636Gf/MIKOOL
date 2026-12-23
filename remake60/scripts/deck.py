"""Where the free grandstand row is: two ends of its yellow front edge read by eye -> place, tilt. python3 scripts/deck.py half_width"""
import sys,json,math,numpy as np; sys.path.insert(0,'scripts'); from setfit import axes; from scipy.optimize import least_squares
ST=json.load(open('blend/shots.json'))
def cam(f):
    n=next(i for i,(a,b) in enumerate(ST,1) if a<=f<=b); K=json.load(open(f'blend/cam/k_{n:02d}.json')); q=K[str(f)]; return (np.array(q['eye']),*axes(q['az'],q['el'],q['ro']),math.exp(q['lt']))
def ray(c,x,y): e,d,r,u,t=c; g=d+r*((x-.5)*32/9*t)-u*((y-.5)*2*t); return g
# frame: left end x,y, right end x,y (fractions), yellow top edge
D={717:(.1845,.585,.627,.789),723:(.162,.501,.6436,.913),742:(.218,.622,.777,.4525),697:(.1675,.4275,.7305,.432),700:(.206,.453,.769,.455),707:(.207,.449,.811,.49),713:(.182,.497,.789,.339),748:(.219,.605,.788,.508),754:(.1665,.427,.769,.477),765:(.164,.483,.775,.428),775:(.167,.457,.787,.443)}
if __name__=='__main__':
    for bw in map(float,sys.argv[1:] or ['4.5']):
        for f,(x0,y0,x1,y1) in D.items():
            c=cam(f); g0,g1=ray(c,x0,y0),ray(c,x1,y1); e=c[0]
            def res(q): a=e+g0*q[0]; b=e+g1*q[1]; return [np.linalg.norm(b-a)-2*bw,(b-a)[1]]   # no yaw: both ends at one depth
            s=least_squares(res,[8,8]); a,b=e+g0*s.x[0],e+g1*s.x[1]; m=(a+b)/2; print(bw,f,'mid',np.round(m,2),'tilt',round(math.degrees(math.asin(np.clip((a-b)[2]/(2*bw),-1,1))),1),'res',np.round(s.fun,2))
