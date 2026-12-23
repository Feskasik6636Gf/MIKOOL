#!/usr/bin/env python3
"""Sound of the film: voice untouched (one gain), recorded effects placed on the frames, one gain and a limiter at the end.
python3 tools/mix.py out/mix.wav"""
import subprocess,sys,json,re,numpy as np
SR=48000;FPS=30;END=30.5;N=int(END*SR);R=np.random.default_rng(4)
def load(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,2).astype(np.float64)
S={}
def snd(k):
    if k not in S:
        x=load(f'sound/{k}.ogg');h=480;e=np.sqrt((x[:len(x)//h*h].reshape(-1,h*2)**2).mean(1));S[k]=x/max(1e-6,np.sort(e)[-max(1,len(e)//20):].mean())   # loud part = 0 dB RMS
    return S[k]
def filt(x,lo=None,hi=None):
    F=np.fft.rfft(x,axis=0);f=np.fft.rfftfreq(len(x),1/SR)[:,None]
    if hi:F*=1/np.sqrt(1+(f/hi)**6)
    if lo:F*=1/np.sqrt(1+(lo/np.maximum(f,1))**4)
    return np.fft.irfft(F,len(x),axis=0)
fx=np.zeros((N,2));hit=np.zeros((N,2));mus=np.zeros((N,2))
def put(bus,k,t,db,a=0,d=None,rate=1,fi=.004,fo=.03,lo=None,hi=None,pan=0,rev=False):
    x=snd(k)[int(a*SR):]
    if rate!=1:
        n=int(len(x)/rate);p=np.arange(n)*rate;x=np.stack([np.interp(p,np.arange(len(x)),x[:,c]) for c in (0,1)],1)
    if d:
        n=int(d*SR)
        if len(x)<n:   # loop with a cross-fade
            f=min(int(.4*SR),len(x)//3);w=np.linspace(0,1,f)[:,None];o=x
            while len(o)<n:o=np.concatenate([o[:-f],o[-f:]*np.sqrt(1-w)+x[:f]*np.sqrt(w),x[f:]])
            x=o
        x=x[:n]
    x=x.copy()
    if lo or hi:x=filt(x,lo,hi)
    if rev:x=x[::-1].copy()
    i=min(len(x),int(fi*SR));o=min(len(x),int(fo*SR))
    if i:x[:i]*=np.linspace(0,1,i)[:,None]
    if o:x[-o:]*=np.linspace(1,0,o)[:,None]
    x*=10**(db/20)*np.array([min(1,1-pan),min(1,1+pan)]);s=int(round(t*FPS)/FPS*SR)   # on a frame
    e=min(N,s+len(x))
    if e>s:bus[s:e]+=x[:e-s]
W=json.load(open('voice/words.json'));W=W if isinstance(W,list) else W['words']
W=[(w['s'],w['e']) if 's' in w else (w['start'],w['end']) for w in W] if isinstance(W[0],dict) else [(w[1],w[2]) for w in W]
st=json.load(open('sound/starts.json'));C=lambda n:st[n-1]     # start of shot n, seconds
HIT=C(16)
# --- places
night=lambda a,b:(put(fx,'night',a,-36,d=b-a,fi=.12,fo=.12,a=a%4),put(fx,'lap',a,-37,d=b-a,fi=.12,fo=.12,a=a%5))
sea=lambda a,b,db=0:(put(fx,'under',a,-28+db,d=b-a,fi=.03,fo=.05,hi=900),put(fx,'bubbles',a,-34+db,d=b-a,fi=.03,fo=.05,hi=3500))
day=lambda a,b:(put(fx,'birds',a,-34,d=b-a,fi=.10,fo=.05),put(fx,'pool',a,-42,d=b-a,fi=.10,fo=.05,hi=2500))
night(0,C(8));sea(C(8),C(9));night(C(9),C(11));put(fx,'under',C(11),-38,d=C(14)-C(11),hi=300,fi=.1);sea(C(14),C(15))
put(fx,'rain',C(15),-27,d=HIT-C(15)-.10,fi=.02,fo=.03);sea(C(17),C(18),2);night(C(18),C(19));day(C(19),END)
# --- 1,3: compressions, 100-120 a minute
from math import floor
CPR=json.load(open('sound/cues.json'))
for t in CPR['press']:put(fx,'bodyhit',t,-29,a=.42+.78*(int(t*10)%2),d=.22,hi=700,rate=.8);put(fx,'cloth',t+.05,-38,a=.3,d=.25)
# 2: board
put(fx,'flip',C(2)+.36,-24,a=.28,d=.22);put(fx,'flip',C(2)+.70,-20,a=.68,d=.4);put(fx,'knock',C(2)+.70,-27,a=.1,d=.2,rate=.7)
put(fx,'cloth',C(3)+.2,-34,d=.8,a=.2);put(fx,'cloth',C(4)+.1,-32,a=.2,d=.7,pan=.2);put(fx,'blade',C(4)+.2,-36,a=.1,d=.5)
# 5: hand takes the scythe; 6: the swing
put(fx,'grab',C(5)+.42,-22,hi=2600);put(fx,'cloth',C(5)+.08,-32,a=.2,d=.35);put(fx,'knock',C(5)+.42,-28,a=.1,d=.16,rate=1.3)
put(fx,'bigwhoosh',C(6)-.10,-22,a=.12,d=1.0,fi=.05,fo=.4,pan=-.1);put(fx,'blade',C(6)+.42,-24,a=.15,d=.8,fo=.4)
put(fx,'cloth',C(7)+.10,-31,a=.2,d=.5,pan=.1);put(fx,'swish',C(7)+.12,-34,hi=2500)
# 8: palms on the glass
for q in (.05,.42,.80):put(fx,'knock',C(8)+q,-22,a=.32,d=.25,hi=900,rate=.8)
put(fx,'bubbles',C(9),-34,a=3,d=1.2,fi=.05,fo=.3,pan=.4)
put(fx,'drone',C(10),-30,a=4,d=1.2,fi=.8,fo=.2,hi=200)
# 11-13: the dream
put(fx,'swish',C(11)-.05,-28,rate=.7);put(fx,'bed',C(11)+.2,-34);put(fx,'shards',C(11)+.1,-36,d=1.4,lo=1500,fi=.3,fo=.4)
put(fx,'tink',C(12)+.10,-29,lo=900);put(fx,'tink',C(12)+.42,-31,a=.85,lo=1200,rate=1.2)
for k in (0,.62,1.2):put(fx,'heart',C(13)+k+.05,-20,a=.25,d=.5,hi=300)
put(fx,'pass',C(13)+.5,-27,a=0,d=1.4,fi=.9,fo=.04,hi=1200)
put(fx,'cloth',C(14)+.08,-33,a=.2,d=.4,hi=900)
# 15: it comes; everything dies three frames before the hit
put(fx,'pass',C(15),-19,a=1.4,d=HIT-C(15)-.10,fi=.12,fo=.02);put(fx,'horn',C(15)+.06,-22,a=1.3,d=HIT-C(15)-.16,fo=.02);put(fx,'skid',C(15)+.10,-28,a=.5,d=HIT-C(15)-.20,fo=.02)
put(hit,'whoosh',HIT-5/FPS,-19,d=.16,fo=.05)
# 16: boom, metal, crack on one frame
put(hit,'boom',HIT,-8,d=1.6,fo=1.0,hi=2000);put(hit,'boom2',HIT,-12,d=.7,fo=.5,hi=160);put(hit,'metal',HIT,-13,d=.5,fo=.35,hi=3500);put(hit,'crack',HIT,-14,d=.35,fo=.2)
# slow motion: only low hum, then small glass
put(fx,'drone',HIT+2/FPS,-24,a=3,d=.68,hi=180,fo=.1);put(fx,'rain',HIT+2/FPS,-31,d=.68,hi=600,rate=.5)
put(fx,'tink',HIT+.28,-30,rate=.6,hi=3500);put(fx,'swish',C(17)-.10,-32)
# 17
put(fx,'beep',C(17)+.23,-29,d=.12);put(fx,'heart',C(17)+.06,-21,a=.25,d=.4,hi=300);put(fx,'heart',C(17)+.62,-21,a=.25,d=.4,hi=300);put(fx,'lap',C(17),-28,a=11,d=1.1)
# 18: run, jump
for q in (.03,.24):put(fx,'woodrun',C(18)+q,-20,a=.33,d=.2)
put(fx,'woodrun',C(18)+.38,-17,a=.33,d=.3,rate=.85);put(fx,'bigwhoosh',C(18)+.40,-23,a=.3,d=.75,fi=.08,fo=.2);put(fx,'cloth',C(18)+.42,-31,a=.2,d=.5)
# the street
put(fx,'swish',C(19)-.08,-30);put(fx,'coin2',C(19)+.22,-31,lo=900,fo=.4)
for n in (19,20,22):
    for t in CPR['hero'][str(n)]:put(fx,'steps',t,-28,a=[.38,1.12,1.92,2.75][int(t*7)%4],d=.22,rate=.92,pan=-.15)
    for t in CPR['june'].get(str(n),[]):put(fx,'steps',t,-32,a=[1.36,3.52,4.32][int(t*7)%3],d=.18,rate=1.25,pan=.2)
put(fx,'coin2',C(21)+.05,-31,lo=900,fo=.5);put(fx,'cloth',C(21)+.02,-34,a=.2,d=.3)
for a,b in ((.18,.62),(.98,1.46)):put(fx,'swish',C(21)+a,-36,rate=1.2);put(fx,'steps',C(21)+a,-33,a=1.36,d=.12,rate=1.3);put(fx,'steps',C(21)+b,-24,a=.38,d=.22,rate=1.1);put(fx,'coin2',C(21)+b+.05,-37,lo=1500,d=.4)
put(fx,'swish',C(23)+.45,-31);put(fx,'cloth',C(23)+.5,-34,a=.2,d=.4);put(fx,'swish',C(24)+.2,-33);put(fx,'grab',C(24)+.55,-33,hi=1500)
# --- music: low hum at night, stops before the hit; soft tune in the street
put(mus,'drone',0,-31,a=0,d=C(15)+.05,fi=1.0,fo=.35,hi=900);put(mus,'music',C(19)+.05,-31,d=END-C(19)-.05,fi=.6,fo=.9)
# --- duck by 8 dB while someone speaks
g=np.zeros(N)
for a,b in W:
    if a<30.3:g[int(max(0,a-.05)*SR):int(min(b+.08,END)*SR)]=1
k=int(.06*SR);g=np.convolve(g,np.hanning(k)/np.hanning(k).sum(),'same')[:N];duck=10**(-8*g/20)
# the hit falls in the pause after "killed you."; its tail steps back for the next words
rest=(fx+mus)*duck[:,None]*10**(5/20)+hit*(10**(-26*g/20))[:,None]*10**(5/20)
v=load('voice/voice30.flac');v=np.pad(v,((0,max(0,N-len(v))),(0,0)))[:N];s=int(30.30*SR);e=int(30.40*SR);v[s:e]*=np.linspace(1,0,e-s)[:,None];v[e:]=0
def lufs(x):
    p=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','ebur128=peak=true','-f','null','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stderr.decode()
    s=p[p.rindex('Summary'):];return float(re.search(r'I:\s*(-?[\d.]+)',s)[1]),float(re.search(r'Peak:\s*(-?[\d.]+)',s)[1])
v*=10**((-15-lufs(v)[0])/20)
out=v+rest
def limit(x,c):
    p=np.abs(x).max(1);L=int(.004*SR);from_=np.lib.stride_tricks.sliding_window_view(np.pad(p,(L,L)),2*L+1).max(1)
    q=np.minimum(1,c/np.maximum(from_,1e-9));w=np.hanning(2*L+1);w/=w.sum();return x*np.convolve(np.pad(q,(L,L),'edge'),w,'valid')[:,None]
gain=-14-lufs(out)[0]
for _ in range(4):
    y=limit(out*10**(gain/20),10**(-2.0/20));I,P=lufs(y);gain+=-14-I
fade=int(.12*SR);y[-fade:]*=np.linspace(1,0,fade)[:,None]
I,P=lufs(y);print('final LUFS',I,'true peak',P)
# checks: rest at least 9 dB under the voice on every word; quiet before the hit
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);bad=[]
lines=[];
for a,b in W:
    if a>=30.3:break
    if lines and a-lines[-1][1]<.25:lines[-1][1]=b
    else:lines.append([a,b])
for a,b in lines:
    i,j=int(a*SR),int(b*SR);d=rms(v[i:j])-rms(rest[i:j]);print('line %.2f-%.2f voice over rest %.1f dB%s'%(a,b,d,'' if d>=9 else '  <-- under 9'))
for a in np.arange(16.6,20.6,.2):
    i,j=int(a*SR),int((a+.2)*SR);print('  %.1f v %.0f r %.0f'%(a,rms(v[i:j]),rms(rest[i:j])),end='')
print()
print('before hit (3 frames): rest %.1f dB'%rms(rest[int((HIT-.1)*SR):int(HIT*SR)-10]),' hit 0.1 s: %.1f dB'%rms(rest[int(HIT*SR):int((HIT+.1)*SR)]))
out=sys.argv[1] if len(sys.argv)>1 else 'out/mix.wav'
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_s24le',out],input=y.astype(np.float32).tobytes(),check=True)
