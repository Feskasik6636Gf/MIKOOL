"""World positions of the actors from the measured cameras: head size gives the distance, ankles the floor point. python3 scripts/actpos.py shots..."""
import sys,json,math,numpy as np; sys.path.insert(0,'scripts'); from setfit import axes,ST,HR
def cam(n,f,K):
    X=sorted(map(int,K)); f=max(X[0],min(X[-1],f)); g=lambda k,i=None:np.interp(f,X,[K[str(x)][k] if i is None else K[str(x)][k][i] for x in X]); return np.array([g('eye',i) for i in range(3)]),*axes(g('az'),g('el'),g('ro')),math.exp(g('lt'))
if __name__=='__main__':
    for n in map(int,sys.argv[1:]):
        S=json.load(open('analysis/street_dims.json'))['s'] if 25<=n<=32 else json.load(open('analysis/sun_dims.json')).get('s',1); K=json.load(open(f'blend/cam/k_{n:02d}.json')); H=json.load(open(f'analysis/pose/h_{n:02d}.json')); P=json.load(open(f'analysis/pose/p_{n:02d}.json')); a,b=ST[n-1]
        for w in P:
            hr=HR[w]*S
            for f in sorted(set(np.linspace(a,b,6).round().astype(int))):
                e,d,r,u=cam(n,f,K)[:4]; t=cam(n,f,K)[4]; ray=lambda x,y:d+r*((x/1920-.5)*32/9*t)-u*((y/1080-.5)*2*t); o=[]
                h=H.get(w,{}).get(str(f))
                if h and h['r']: z=hr*1080/(h['r']*2*t); g=ray(*h['c']); o.append('head '+str(np.round(e+g*z,2)))
                k=P[w].get(str(f))
                if k:
                    for i in(15,16):
                        if k[i][2]>.4:
                            g=ray(*k[i][:2]); s=(.09-e[2])/g[2]; o.append(f'ank{i} '+(str(np.round(e+g*s,2)[:2]) if 0<s<60 else 'sky'))
                print(n,w,f,' '.join(o))
