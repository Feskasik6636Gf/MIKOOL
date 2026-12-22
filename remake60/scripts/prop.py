"""Limb lengths of the reference characters in head radii (percentiles over all well-seen frames)."""
import json,glob,numpy as np,sys
PO=sys.argv[1] if len(sys.argv)>1 else 'analysis/pose'; R={}
for q in sorted(glob.glob(PO+'/h_*.json')):
    h=json.load(open(q)); p=json.load(open(q.replace('/h_','/p_')))
    for a in h:
        for f,g in h[a].items():
            if g['edge']: continue
            k=np.array(p[a][f]); r=g['r']; d=lambda i,j:(np.hypot(*(k[i,:2]-k[j,:2]))/r if min(k[i,2],k[j,2])>.55 else np.nan); S=(k[5]+k[6])/2; Hh=(k[11]+k[12])/2; ok=min(k[5,2],k[6,2],k[11,2],k[12,2])>.55; c=np.array(g['c'])
            v=dict(torso=np.hypot(*(S-Hh)[:2])/r if ok else np.nan,head_sh=np.hypot(*(c-S[:2]))/r if ok else np.nan,sh_w=d(5,6),hip_w=d(11,12),ua=np.nanmax([d(5,7),d(6,8),0]),fa=np.nanmax([d(7,9),d(8,10),0]),th=np.nanmax([d(11,13),d(12,14),0]),sn=np.nanmax([d(13,15),d(14,16),0]))
            for m,x in v.items(): R.setdefault(a,{}).setdefault(m,[]).append(x if x else np.nan)
for a in R: print(a,{m:[round(float(np.nanpercentile(x,q)),2) for q in(50,80,92)]+[int(np.isfinite(x).sum())] for m,x in R[a].items()})
