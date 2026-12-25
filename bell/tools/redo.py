"""python3 tools/redo.py <frames dir> <frame>... — takes away every picture of the shots these frames are in (a-b: just those frames); long.sh then draws them again"""
import json,math,os,sys
S=json.load(open(os.path.dirname(__file__)+'/../out/shots.json'))['shots'];f0=lambda t:math.ceil(t*30-1e-6);R=set()
for a in sys.argv[2:]:
    if '-' in a:x,y=map(int,a.split('-'));R|=set(range(x,y+1));continue
    f=int(a)
    for s in S:
        if f0(s['t0'])<=f<f0(s['t1']):R|=set(range(f0(s['t0']),f0(s['t1'])))
n=0
for f in R:
    p=f'{sys.argv[1]}/{f:05d}.jpg'
    if os.path.exists(p):os.remove(p);n+=1
print(n,'to draw again')
