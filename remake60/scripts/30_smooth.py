"""30_smooth.py [shots] : takes the tremble out of the measured motion (blend/mocap). Single-frame outliers go, then a short 2nd-order filter that keeps fast hits. The first solve is kept in blend/mocap as it was
if KEEP=DIR is given (a copy is written there)."""
import sys,os,json,glob,shutil,numpy as np
from scipy.signal import savgol_filter
K=('hip','pelvis','chest','head','hL','hR','eL','eR','fL','fR','kL','kR','ho'); keep=os.environ.get('KEEP')
N=[int(q) for q in sys.argv[1:]]
for p in sorted(glob.glob('blend/mocap/s*.json')):
    n=int(p[-7:-5])
    if N and n not in N: continue
    if keep: os.makedirs(keep,exist_ok=True); shutil.copy(p,keep)
    M=json.load(open(p)); mv=0
    for a,D in M.items():
        F=sorted(map(int,D)); T=len(F)
        if T<5: continue
        for k in K:
            G=[f for f in F if k in D[str(f)]]
            if len(G)<5 or G[-1]-G[0]!=len(G)-1: continue
            x=np.array([D[str(f)][k] for f in G],float); y=x.copy()
            q=np.pad(x,((2,2),(0,0)),'edge'); med=np.median(np.stack([q[i:i+len(x)] for i in range(5)]),0); dv=np.abs(x-med); s=1.5*np.median(np.abs(np.diff(x,axis=0)),0)+1e-3; bad=(dv>3*s+(.012 if k in('hip','hL','hR','fL','fR') else .6 if k in('pelvis','chest','head') else .03)); y[bad]=med[bad]
            w=min(9 if len(x)>20 else 7,len(x)-(1-len(x)%2)); y=savgol_filter(y,w,2,axis=0,mode='interp') if w>=5 else y; mv=max(mv,float(np.abs(y-x)[:,:3].max()) if k in('hL','hR') else 0)
            for f,v in zip(G,y): D[str(f)][k]=[round(float(z),4) for z in v]
    json.dump(M,open(p,'w')); print(n,'largest hand correction',round(mv,3),end='; ')
