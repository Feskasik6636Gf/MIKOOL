"""tools/segs.py <part 0-29> — which frames this runner draws: lines "first last" from render.json {"ranges":[[a,b],...]}"""
import json,sys
k=int(sys.argv[1]);R=json.load(open('render.json'))['ranges'];N=sum(b-a+1 for a,b in R);P=30;A,B=k*N//P,(k+1)*N//P-1;o=0
for a,b in R:
    n=b-a+1;x,y=max(A,o),min(B,o+n-1)
    if x<=y:print(a+x-o,a+y-o)
    o+=n
