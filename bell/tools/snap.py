"""python3 tools/snap.py [write] — a switch inside a scene (t>123.4) that lies beside a cut, but not on it, shows for one or more pictures in the wrong shot: puts it on the cut"""
import re,json,math,sys
S=json.load(open('out/shots.json'))['shots'];C=[s['t0'] for s in S];fr=lambda t:math.ceil(t*30-1e-6);tot=[]
for i in range(1,10):
    p=f'web/b{i}.js';s=open(p).read()
    def f(m):
        v=float(m[2]);c=min(C,key=lambda x:abs(x-v))
        if abs(c-v)<.13 and fr(c)!=fr(v):
            tot.append((i,m[0],round(c,3),min(fr(c),fr(v)),max(fr(c),fr(v))));return m[1]+('%.3f'%(c-.002))
        return m[0]
    n=re.sub(r'(\bt(?:>=|<=|>|<))(\d{1,3}\.\d+)\b',f,s)
    if sys.argv[1:]==['write']:open(p,'w').write(n)
print(len(tot));[print(*x) for x in tot];json.dump([x[3:] for x in tot],open('out/snap.json','w'))
