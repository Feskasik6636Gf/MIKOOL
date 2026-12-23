"""python3 tools/check.py <shots.json> — shot lengths, neighbours, cuts against the words."""
import json,sys
J=json.load(open(sys.argv[1]));S=J['shots'];W=json.load(open('voice/words.json'));bad=0
L=[(s['t1']-s['t0'],s) for s in S if s['size']!='graphic'];l=sorted(x for x,_ in L)
print(f"{len(S)} shots, median {l[len(l)//2]:.2f} s, longest {l[-1]:.2f} s, under 3.5 s: {sum(x<3.5 for x in l)/len(l):.0%}")
for a,b in zip(S,S[1:]):
    if a['size']==b['size'] and a['angle']==b['angle']:print('same framing side by side',a['i'],b['i']);bad=1
for s in S:
    n=min(W,key=lambda w:abs(w[1]-2/30-s['t0']));d=s['t0']-n[1]
    print(f"{s['i']:2d} {s['t0']:6.2f} {s['t1']-s['t0']:5.2f}s {s['scene']:8s} {s['size']:20s} {s['angle']:24s} on '{n[0]}' {d*30:+.0f} fr")
sys.exit(bad)
