"""Groups the LED points of a frame into curves: 0 = boards at the floor, 1.. = balcony strips going up"""
import numpy as np
def curves(P,tol=.0055,seed=0,need=.20):
    """P [(x,top,bottom,kind,thick)] -> list of dict(c=(a,b,c), idx, tier share, thick) from bottom to top, x centred on the frame"""
    P=np.array(P,float).reshape(-1,5); X=P[:,0]-.889; Y=(P[:,1]+P[:,2])/2; left=np.ones(len(P),bool); rng=np.random.default_rng(seed); out=[]
    for _ in range(9):
        I=np.nonzero(left)[0]
        if len(I)<6: break
        T=I[rng.integers(0,len(I),(2500,3))]; x=X[T]; y=Y[T]; ok=(np.ptp(x,axis=1)>.4)&(np.abs(x[:,0]-x[:,1])>.12)&(np.abs(x[:,1]-x[:,2])>.12)&(np.abs(x[:,0]-x[:,2])>.12); x,y=x[ok],y[ok]
        if not len(x): break
        M=np.stack([x*0+1,x,x*x],-1); C=np.linalg.solve(M,y[...,None])[...,0]; C=C[(np.abs(C[:,1])<.7)&(C[:,2]>-.12)&(C[:,2]<.45)]
        if not len(C): break
        r=np.abs(C[:,:1]+C[:,1:2]*X[I]+C[:,2:]*X[I]**2-Y[I]); hit=r<tol; bins=np.clip(((X[I]+.889)/1.778*24).astype(int),0,23); B=np.zeros((len(C),24),bool)
        for b in range(24): B[:,b]=hit[:,bins==b].any(1)
        s=B.sum(1)+.01*hit.sum(1); k=int(s.argmax())
        if B[k].sum()<24*need: break
        J=I[hit[k]]
        for _ in range(3): c=np.polyfit(X[J],Y[J],2)[::-1]; J=I[np.abs(c[0]+c[1]*X[I]+c[2]*X[I]**2-Y[I])<tol*1.2]
        near=I[np.abs(c[0]+c[1]*X[I]+c[2]*X[I]**2-Y[I])<tol*2.6]; left[near]=False; out.append(dict(c=[float(q) for q in c],idx=J,tier=float((P[J,3]==1).mean()),thick=float(np.median(P[J,4])),cov=int(B[k].sum())))
    # the rings of one picture have similar slopes and never cross: throw out lines that belong to other things
    if len(out)>2:
        m=float(np.median(np.repeat([q['c'][1] for q in out],[q['cov'] for q in out]))); out=[q for q in out if abs(q['c'][1]-m)<.11 and q['c'][2]<.07 and q['cov']>=7]
        keep=[]
        for q in sorted(out,key=lambda q:-q['cov']):
            if all(abs(q['c'][0]-o['c'][0])>.045 for o in keep): keep.append(q)
        out=keep
    return sorted(out,key=lambda q:-q['c'][0]),P
if __name__=='__main__':
    import sys,json
    for a in sys.argv[1:]:
        n,f=map(int,a.split(':')); d=json.load(open(f'analysis/pose/a_{n:02d}.json')); f=str(f) if str(f) in d else str(f+1); o,_=curves(d[f]); print(n,f,' | '.join('y%.3f s%+.2f k%+.2f t%.1f th%.0f c%d'%(*q['c'],q['tier'],q['thick'],q['cov']) for q in o))
