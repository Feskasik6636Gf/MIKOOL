"""Cloud render helper (GitHub Actions).
  python3 scripts/cloud.py plan            -> job matrix from cloud.json
  python3 scripts/cloud.py render A B OUT  -> frames A..B: Blender raw frames in 4 processes, 2-D stage, checks, retries, progress"""
import sys,json,os,subprocess,time,glob,shutil,threading
os.environ.pop('PWD',None); ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT); C=json.load(open('cloud.json')); ST=json.load(open('blend/shots.json')); FILM='films/'+C['film'] if C.get('film') else ''
if FILM:   # a new film instead of the remake: its own shots
    os.environ['FILM']=FILM; J=json.load(open(FILM+'/scenario.json')); ST=[]; _f=1
    for q in J['shots']: n=max(2,round(q['seconds']*J.get('fps',30))); ST.append([_f,_f+n-1]); _f+=n
    C['from']=C.get('from') or 1; C['to']=min(C.get('to') or _f-1,_f-1)
shot=lambda f:next(i for i,(a,b) in enumerate(ST,1) if a<=f<=b)
cost=lambda f:1.0 if FILM else (lambda n:2.8 if n in(63,64,72,73) else 2.1 if 23<=n<=31 or 34<=n<=36 or 53<=n<=62 else 1.4 if n in(22,32,33,51,52,65) or n>65 else 1.1 if n>8 else .75)(shot(f))   # measured on the runners
def split(F,n):
    t=sum(map(cost,F)); o=[[]]; s=0
    for f in F:
        if s>=t*len(o)/n and len(o)<n: o.append([])
        o[-1].append(f); s+=cost(f)
    return o
if sys.argv[1]=='plan':
    print('matrix='+json.dumps({'include':[{'i':i,'a':p[0],'b':p[-1]} for i,p in enumerate(split(list(range(C['from'],C['to']+1)),C['jobs']))]})); print('name='+C['name']); sys.exit()
A,B,OUT=int(sys.argv[2]),int(sys.argv[3]),os.path.abspath(sys.argv[4]); RAW=OUT+'_raw'; os.makedirs(RAW,exist_ok=True); os.makedirs(OUT,exist_ok=True); F=list(range(A,B+1)); X=F+([1059] if not FILM and any(shot(f) in(50,51) for f in F) and 1059 not in F else [])   # the picture inside the eye
t0=time.time(); have=lambda:{int(os.path.basename(p)[2:6]) for p in glob.glob(RAW+'/f_*.png') if os.path.getsize(p)>20000}
def run(L):
    G={}
    for f in L: G.setdefault(shot(f),[]).append(f)
    for n,q in G.items():
        for i in range(0,len(q),40):   # batches: a break costs at most one of them
            subprocess.run(['blender','-b','-t','1','-P',ROOT+'/blend/render.py','--',*(['--film',ROOT+'/'+FILM] if FILM else []),'--frames',','.join(map(str,q[i:i+40])),'--w',str(C['w']),'--spp',str(C['spp']),'--out',RAW],stdout=open(f'{RAW}/log_{L[0]}.txt','a'),stderr=subprocess.STDOUT)
for attempt in range(3):
    L=[f for f in X if f not in have()]
    if not L: break
    if attempt and not have(): break   # nothing at all came out: no use in trying again
    T=[threading.Thread(target=run,args=(p,)) for p in split(L,4) if p]; [t.start() for t in T]; last=0
    while any(t.is_alive() for t in T):
        time.sleep(5); d=len(have()); e=time.time()-t0
        if time.time()-last>60 and d: last=time.time(); print(f'{A}-{B}: {d}/{len(X)} frames, {e/60:.1f} min, left {e/d*(len(X)-d)/60:.1f} min',flush=True)
miss=[f for f in X if f not in have()]
if miss:
    for p in glob.glob(RAW+'/log_*'): os.system(f"grep -A12 -E 'Error|Traceback' {p} | tail -30")
    sys.exit(f'missing raw frames {miss}')
subprocess.run([sys.executable,'scripts/fx.py',RAW,OUT],check=True)
for p in glob.glob(OUT+'/f_1059.png'):
    if 1059 not in F: os.remove(p)
import cv2
bad=[f for f in F if (i:=cv2.imread(f'{OUT}/f_{f:04d}.png')) is None or i.shape[1]!=C['w']]
if bad: sys.exit(f'bad frames {bad}')
print('black or flat frames:',[f for f in F if cv2.imread(f'{OUT}/f_{f:04d}.png',0).std()<4])
if C.get('raw'):   # a few raw frames per shot for the colour calibration
    K=OUT+'_cal'; os.makedirs(K,exist_ok=True)
    for a,b in ST:
        for j in range(C['raw']):
            f=round(a+(b-a)*(j+.5)/C['raw'])
            if f in F: [shutil.copy(p,K) for p in glob.glob(f'{RAW}/?_{f:04d}.*')]; shutil.copy(f'{RAW}/t_{shot(f):02d}.json',K)
    if 1059 in X: [shutil.copy(p,K) for p in glob.glob(f'{RAW}/?_1059.*')+glob.glob(f'{RAW}/t_51.json')]
print(f'done {A}-{B}: {(time.time()-t0)/60:.1f} min, {(time.time()-t0)/len(F):.1f} s per frame')
