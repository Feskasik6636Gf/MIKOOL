"""python3 sound/mix.py <raw dir with NNNN.mp3> <voice.mp3> <shots.json>  ->  sound/mix.wav
Every effect is a recording from bigsoundbank.com (CC0). Times come from the film itself (shots.json: HITS)."""
import sys,json,subprocess,os,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve,oaconvolve,resample
from scipy.ndimage import uniform_filter1d
def smooth(x,k):return oaconvolve(x.astype(np.float64),k.astype(np.float64),'same').astype(np.float32)   # in blocks and in double precision: a long file in single precision loses the quiet parts
def power(x):return np.maximum(uniform_filter1d((x.astype(np.float64)**2 if x.ndim==1 else (x.astype(np.float64)**2).mean(0)),W),1e-12)
raw,voice,sj=sys.argv[1:4];SR=48000;D=float(json.load(open(sj))['shots'][-1]['t1']);N=int(D*SR);here=os.path.dirname(os.path.abspath(__file__))
def dec(f,ch=1):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-t','330' if f!=voice else '100000','-i',f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32);return a.reshape(-1,ch).T if ch>1 else a
J=json.load(open(sj));H=J['hits'];S=J['shots'];used={}
_c={}
def src(n):
    if n not in _c:
        while sum(len(v) for v in _c.values())>60*48000*20:_c.pop(next(iter(_c)))
        _c[n]=dec(f'{raw}/{n}.mp3')
    used[n]=1;return _c[n]
def filt(x,kind,f):return sosfilt(butter(2,f,kind,fs=SR,output='sos'),x).astype(np.float32)
def onsets(x):
    h=480;m=len(x)//h;e=np.sqrt((x[:m*h].reshape(m,h)**2).mean(1))+1e-7;p=np.concatenate([[e[0]]*4,e]);r=e/np.array([p[i:i+4].mean() for i in range(m)]);sc=e*np.minimum(r,12);o=[]
    for i in np.argsort(-sc):
        if all(abs(i-j)>18 for j in o):o.append(int(i))
        if len(o)>=14:break
    return [max(0,i*h-int(.004*SR)) for i in o]
def hit(n,k=0,L=.6,pitch=1,lp=0,hp=0,fade=.5):
    x=src(n);o=onsets(x);i=o[k%len(o)];y=x[i:i+int(L*SR*pitch)].copy()
    if pitch!=1:y=np.interp(np.arange(0,len(y)-1,pitch),np.arange(len(y)),y)
    if lp:y=filt(y,'low',lp)
    if hp:y=filt(y,'high',hp)
    m=int(len(y)*fade);y[-m:]*=np.linspace(1,0,m)**1.5;y[:96]*=np.linspace(0,1,96);return y/(abs(y).max()+1e-9)
def seg(n,a,L,lp=0,hp=0,fi=.05,fo=.1,pitch=1):
    x=src(n);T_=len(x)/SR
    if a+L*pitch>T_:a=a%max(.01,T_-L*pitch) if T_>L*pitch else 0   # a short recording: start somewhere that fits
    if L*pitch>T_:x=np.tile(x,int(L*pitch/T_)+2)
    y=x[int(a*SR):int((a+L*pitch)*SR)].copy()
    if pitch!=1:y=np.interp(np.arange(0,len(y)-1,pitch),np.arange(len(y)),y)
    if lp:y=filt(y,'low',lp)
    if hp:y=filt(y,'high',hp)
    a,b=int(fi*SR),int(fo*SR);y[:a]*=np.linspace(0,1,a);y[-b:]*=np.linspace(1,0,b);return y/(np.sqrt((y**2).mean())+1e-9)*.1
fx=np.zeros((2,N),np.float32);bed=np.zeros((2,N),np.float32);log=[]
def add(t,y,db,pan=0,to=None,name=''):
    to=fx if to is None else to;i=int(round(t*SR))
    if i<0:y=y[-i:];i=0
    y=y[:max(0,N-i)]*10**(db/20);a=(pan+1)*np.pi/4;to[0,i:i+len(y)]+=y*np.cos(a)*1.2;to[1,i:i+len(y)]+=y*np.sin(a)*1.2
    if name:log.append((round(t,3),name))
rng=np.random.RandomState(4)
def room(y,T=.35,w=.35):
    n=int(T*SR);ir=rng.randn(n)*np.exp(-np.linspace(0,7,n));ir=filt(ir,'low',3500);w2=fftconvolve(y,ir)[:len(y)+n];w2*=w*abs(y).max()/(abs(w2).max()+1e-9);w2[:len(y)]+=y;return w2
F=1/30
W_=json.load(open(here+'/../voice/words.json'))
def wd(w,a=0):
    for q in W_:
        if q[1]>=a-.25 and q[0].lower().strip('.,?!')==w:return q[1]
    raise SystemExit(f'word {w} after {a}')
exec(open(here+'/cues.py').read())
# ---- balance
vo=dec(voice);assert len(vo)>N-SR,'the voice is cut short: %.1f s of %.1f'%(len(vo)/SR,D);vo=np.pad(vo,(0,max(0,N-len(vo))))[:N];vo[-240:]*=np.linspace(1,0,240)
def lufs(x):
    import re;x=np.atleast_2d(x);x=np.vstack([x,x]) if len(x)==1 else x;p=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-af','ebur128=peak=true','-f','null','-'],input=x.T.astype(np.float32).tobytes(),capture_output=True).stderr.decode();return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',p)[-1]),float(re.findall(r'Peak:\s+(-?[\d.]+|-inf) dBFS',p)[-1])
L0,vp=lufs(vo);# nothing touches the voice before the master
h=int(.02*SR);m=N//h;env=np.sqrt((vo[:m*h].reshape(m,h)**2).mean(1));act=(env>10**(-38/20)).astype(float)
k=np.ones(9)/9;act=np.clip(np.convolve(act,k,'same')*1.6,0,1);duck=np.interp(np.arange(N),np.arange(m)*h,10**(-8*act/20)).astype(np.float32)
fx*=1.75;bed*=1.45;fx+=bed;del bed;_c.clear();mix=fx*duck;del fx,duck
# nothing under a spoken word may come nearer than 9 dB: look at 0.4 s windows and hold the effects down there
W=int(.4*SR);pv=power(vo);pf=power(mix)
gap=10*np.log10(pv/pf);del pf;talk=np.interp(np.arange(N),np.arange(m)*h,act)>.6;red=np.where(talk,np.minimum(0,gap-9.5),0);from scipy.ndimage import minimum_filter1d
red=minimum_filter1d(np.minimum(red,0).astype(np.float32),int(.16*SR));kk=np.hanning(int(.12*SR)).astype(np.float32);kk/=kk.sum();red=smooth(red,kk);mix*=10**(red/20)
e=int(.18*SR);mix[:,-e:]*=np.linspace(1,0,e)
from scipy.ndimage import maximum_filter1d
pk=10**(-1.0/20)   # only the effects give way where the sum would go over, the voice is never touched
a=np.maximum(pk-abs(vo),.004);need=np.minimum(1,a/np.maximum(abs(mix).max(0),1e-9));need=minimum_filter1d(need,int(.005*SR));sm=np.hanning(int(.004*SR)).astype(np.float32);sm/=sm.sum();mix*=np.minimum(smooth(need,sm),1);out=mix+vo
# master: one gain for everything, then a soft look-ahead limiter that only holds the highest peaks
from scipy.signal import resample_poly
def tpeak(x):   # the peak between the samples too (4 times finer), second by second
    o=np.empty(x.shape[1],np.float32)
    for a in range(0,x.shape[1],SR):
        i=max(0,a-64);y=abs(resample_poly(x[:,i:a+SR+64],4,1,axis=1)).max(0);y=np.maximum(y,np.roll(y,1));k=len(y)//4;o[a:a+SR]=y[:k*4].reshape(k,4).max(1)[a-i:a-i+min(SR,x.shape[1]-a)]
    return o
def limit(x,top):
    n=np.minimum(1,top/np.maximum(tpeak(x),1e-9));n=minimum_filter1d(n,int(.010*SR));q=np.hanning(int(.009*SR)).astype(np.float32);q/=q.sum();return x*np.minimum(smooth(n,q),1),n
out0=out;g=-14-lufs(out0)[0]
for _ in range(3):
    out,n_=limit(out0*10**(g/20),10**(-1.8/20));l,_p=lufs(out);g+=-14-l
    if abs(l+14)<.15:break
print('master gain %.1f dB, limiter working in %.2f%% of the time, deepest %.1f dB'%(g,(n_<.999).mean()*100,20*np.log10(n_.min())))
pf=power(mix);gap=10*np.log10(pv/pf)[talk]
print('voice LUFS, peak',L0,vp,'| film LUFS, true peak',lufs(out),'| voice over effects while speaking, dB: median %.1f, worst 5%% %.1f, min %.1f'%(np.median(gap),np.percentile(gap,5),gap.min()),'| effects held back in %.2f%% of samples'%((need<.999).mean()*100))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-c:a','flac','-sample_fmt','s16',here+'/mix.flac'],input=out.T.astype(np.float32).tobytes(),check=True)
json.dump(sorted(log),open(here+'/cues.json','w'));print(len(log),'named cues',sorted(used))
