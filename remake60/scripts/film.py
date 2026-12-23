"""A new film from films/NAME/scenario.json in one command.
python3 scripts/film.py NAME             full quality: films/NAME/out/NAME.mp4
python3 scripts/film.py NAME --draft     quick small preview
python3 scripts/film.py NAME --lip       only the mouth movements from the voice (needed before a cloud render)
The voice (scenario "audio", a file next to the scenario) opens the mouths of the actors with "speaks": true."""
import sys,os,json,subprocess,argparse,wave; import numpy as np
os.environ.pop('PWD',None); ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
a=argparse.ArgumentParser(); a.add_argument('name'); a.add_argument('--draft',action='store_true'); a.add_argument('--lip',action='store_true'); a.add_argument('--w',type=int,default=0); a.add_argument('--jobs',type=int,default=os.cpu_count()); A=a.parse_args()
D=f'films/{A.name}'; J=json.load(open(D+'/scenario.json')); fps=J.get('fps',30); voice=os.path.join(D,J.get('audio') or 'voice.wav'); N=sum(max(2,round(s['seconds']*fps)) for s in J['shots'])
if os.path.exists(voice):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',voice,'-ac','1','-ar','16000','-af','highpass=f=140,lowpass=f=3800','-f','s16le','-'],capture_output=True,check=True).stdout,np.int16)/32768; h=16000/fps
    e=np.array([np.sqrt(np.mean(x[int(k*h):int((k+1)*h)+1]**2)) if int(k*h)<len(x) else 0 for k in range(N)]); top=np.percentile(e[e>1e-4],92) if (e>1e-4).any() else 1; e=np.clip(e/top,0,1); e[1:-1]=.25*e[:-2]+.5*e[1:-1]+.25*e[2:]
    json.dump({k+1:round(float(v),2) for k,v in enumerate(e) if v>.05},open(D+'/lip.json','w')); print(f'voice {len(x)/16000:.2f} s, picture {N/fps:.2f} s'+('' if abs(len(x)/16000-N/fps)<.1 else ' <- change "seconds" of the shots so that they match'))
if A.lip: sys.exit()
W,spp=(A.w or 640,2) if A.draft else (A.w or 1920,10); O=f"{D}/out/{'draft' if A.draft else 'full'}"; os.makedirs(O+'/raw',exist_ok=True); os.makedirs(O+'/f',exist_ok=True); T=[]; f=1
for s in J['shots']:
    n=max(2,round(s['seconds']*fps)); T+=[(f+i,min(f+i+29,f+n-1)) for i in range(0,n,30)]; f+=n
ok=lambda k:os.path.exists(f'{O}/raw/f_{k:04d}.png') and os.path.getsize(f'{O}/raw/f_{k:04d}.png')>2000
from concurrent.futures import ThreadPoolExecutor
def job(q):
    if A.draft or not all(ok(k) for k in range(q[0],q[1]+1)):   # finished batches are kept: start again after a break and it goes on
        r=subprocess.run(['blender','-b','-t','1','-P','blend/render.py','--','--film',D,'--frames',f'{q[0]}-{q[1]}','--w',str(W),'--spp',str(spp),'--out',O+'/raw']+([] if A.draft else ['--skip']),capture_output=True,text=True)
        if not all(ok(k) for k in range(q[0],q[1]+1)): print(r.stdout[-1500:],r.stderr[-800:])
    print('frames',*q,'ready',flush=True)
with ThreadPoolExecutor(A.jobs) as p: list(p.map(job,T))
subprocess.run([sys.executable,'scripts/fx.py',O+'/raw',O+'/f'],env={**os.environ,'FILM':D},check=True)
if not os.path.exists(voice): voice=O+'/silence.wav'; w=wave.open(voice,'wb'); w.setparams((1,2,48000,0,'NONE','')); w.writeframes(b'\0\0'*int(48000*N/fps)); w.close()
subprocess.run([sys.executable,'scripts/assemble.py','--frames',O+'/f','--audio',voice,'--name',A.name+('_draft' if A.draft else ''),'--out',f'{D}/out'],check=True)
