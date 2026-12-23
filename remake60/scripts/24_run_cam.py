"""cameras of shot 32 (shout at the bus stop, run to the grandstand) from points of the bus stop, the cars and the stand
   python3 scripts/24_run_cam.py [write]      points: scripts/run_pts.txt   frame feature x y ..."""
import sys,json,math,numpy as np
from setfit import axes
from scipy.optimize import least_squares
A=16/9; B=(-9.80,4.39)
W={**{'o'+k:(B[0]+x,B[1]-.014,z) for k,x,z in(('TL',-2.21,3.12),('TR',-.90,3.12),('BL',-2.21,1.22),('BR',-.90,1.22))},**{'w'+k:(B[0]+x,B[1]-.014,z) for k,x,z in(('TL',1.27,3.06),('TR',2.27,3.06),('BL',1.27,1.22),('BR',2.27,1.22))},
   'cl':(-13.01,2.355,3.49),'cr':(-12.55,2.355,3.49),'dl':(-7.41,2.355,3.49),'dr':(-6.95,2.355,3.49)}
for i in range(6):
    for k,d,z in(('L',-1.046,.911),('R',1.046,.911),('P',0,.655)): W[f'{i}{k}']=(-7.02+3.605*i+d,6.15,z)
W.update(mL=(-15.9,7.94,4.65),mR=(-13.88,7.94,4.65))
T_=lambda q:15.3+8.35*q
W.update(Blt=(9.26,4.45,2.192),Blb=(9.26,4.45,1.644),Bmt=(9.26,3.80,2.192),Bmb=(9.26,3.80,1.644),Brt=(9.67,3.80,2.192),Brb=(9.67,3.80,1.644),Alt=(14.42,4.45,2.192),Alb=(14.42,4.45,1.644),w1=(15.07,9.88,1.98),w2=(15.06,13.1,4.97))
ST={'Nl':(T_(.089),9.36,2.13),'Nr':(T_(.18),9.36,2.13),'Or':(T_(.635),9.36,2.13),'Er':(T_(.717),9.36,2.13),'0l':(T_(.88),9.36,2.13),'7r':(T_(1),9.36,2.13),'eE':(15.3,9.36,2.13),'e7':(23.65,9.36,2.13),'rL':(14.65,4.1,2.77),'rR':(21.75,4.1,2.77),'qL':(14.65,5.585,3.56),'qR':(21.75,5.585,3.56),'bBL':(14.9,9.36,1.19),'bBR':(23.8,9.36,1.19),'bTR':(23.8,9.36,2.91)}   # stand: may move as a whole
N=int(__import__('os').environ.get('SHOT','32')); PTS={32:'run',39:'yard'}[N]
def load():
    O={}
    for l in open(f'scripts/{PTS}_pts.txt'):
        w=l.split('#')[0].split()
        if len(w)>3: O.setdefault(int(w[0]),[]).extend((w[i],float(w[i+1]),float(w[i+2])) for i in range(1,len(w)-2,3))
    return O
def pj(v,p):
    d,r,u=map(np.array,axes(*v[3:6])); q=np.array(p)-v[:3]; t=math.exp(v[6]); z=max(q@d,.1); return .5+q@r/(z*2*t*A),.5-q@u/(z*2*t)
O=load(); F=sorted(O); K={int(f):v for f,v in json.load(open(f'blend/cam/k_{N}.json')).items()}
def line(v,x,y):   # y of the road's upper orange line seen at this place of the picture, as an error in the picture
    d,r,u=map(np.array,axes(*v[3:6])); t=math.exp(v[6]); q=d+r*((x-.5)*2*t*A)-u*((y-.5)*2*t); s=(.536-v[1])/q[1]; return (v[2]+q[2]*s)/(max(abs(s),1)*2*t)
LT=float(__import__('os').environ.get('LTW','.4'))
def pos(n,o,m=0): return np.array(ST[n])+o if n in ST else (W[n][0]+m,*W[n][1:]) if n[0]=='m' else W[n]
O0=np.array((0,0,0) if N==32 else (1.60,-1.40,.49))
def res(p,full=False):
    o=np.array(p[:3]); C=p[4:].reshape(-1,7); r=[(.004 if N==32 else .02)*w for w in o-O0]; e={}
    for v,f in zip(C,F):
        for n,x,y in O[f]:
            if n=='u': r.append(line(v,x,y)); continue
            s=pj(v,pos(n,o,p[3])); r+=[(s[0]-x)*A,s[1]-y]; e[(f,n)]=round(math.hypot((s[0]-x)*A,s[1]-y),3)
        r+=[.003*v[5],.02*(v[6]+1.0)]
    for a in range(len(F)-1): g=max(1,F[a+1]-F[a]); r+=[.002*(C[a+1][5]-C[a][5]),LT*(C[a+1][6]-C[a][6])/g**.5,.004*(C[a+1][2]-C[a][2])/g**.5]
    return e if full else np.array(r)
def k0(f): X=sorted(K); return [np.interp(f,X,[K[x]['eye'][i] for x in X]) for i in range(3)]+[np.interp(f,X,[K[x][q] for x in X]) for q in('az','el','ro','lt')]
if __name__=='__main__':
    s=least_squares(res,np.array([*O0,0]+[w for f in F for w in k0(f)]),loss='soft_l1',f_scale=.006,max_nfev=400,x_scale=np.array([1,1,1,1]+[1,1,.3,.1,.1,.1,.1]*len(F))); C=s.x[4:].reshape(-1,7); print('cost',round(s.cost,5),'stand moves',s.x[:3].round(2),'shops move',round(s.x[3],2)); e=res(s.x,True)
    for v,f in zip(C,F): q={n:w for (g,n),w in e.items() if g==f}; print(f,v.round(3),'mean',round(np.mean(list(q.values())),4),{n:w for n,w in q.items() if w>.010})
    if 'write' in sys.argv:
        D={f:dict(eye=[round(float(q),4) for q in v[:3]],az=round(float(v[3]),5),el=round(float(v[4]),5),ro=round(float(v[5]),5),lt=round(float(v[6]),5)) for f,v in zip(F,C)}; N==32 and D.update({665:dict(D[639]),714:D[max(F)]}); json.dump({str(f):D[f] for f in sorted(D)},open(f'blend/cam/k_{N}.json','w')); print('written')
