"""python3 sound/mix.py <raw dir with NNNN.mp3> <voice.mp3> <shots.json>  ->  sound/mix.wav
Every effect is a recording from bigsoundbank.com (CC0). Times come from the film itself (shots.json: HITS)."""
import sys,json,subprocess,os,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve,resample
raw,voice,sj=sys.argv[1:4];SR=48000;D=float(json.load(open(sj))['shots'][-1]['t1']);N=int(D*SR);here=os.path.dirname(os.path.abspath(__file__))
def dec(f,ch=1):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float);return a.reshape(-1,ch).T if ch>1 else a
J=json.load(open(sj));H=J['hits'];S=J['shots'];used={}
_c={}
def src(n):
    if n not in _c:_c[n]=dec(f'{raw}/{n}.mp3')
    used[n]=1;return _c[n]
def filt(x,kind,f):return sosfilt(butter(2,f,kind,fs=SR,output='sos'),x)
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
fx=np.zeros((2,N));bed=np.zeros((2,N));log=[]
def add(t,y,db,pan=0,to=None,name=''):
    to=fx if to is None else to;i=int(round(t*SR))
    if i<0:y=y[-i:];i=0
    y=y[:max(0,N-i)]*10**(db/20);a=(pan+1)*np.pi/4;to[0,i:i+len(y)]+=y*np.cos(a)*1.2;to[1,i:i+len(y)]+=y*np.sin(a)*1.2
    if name:log.append((round(t,3),name))
rng=np.random.RandomState(4)
def room(y,T=.35,w=.35):
    n=int(T*SR);ir=rng.randn(n)*np.exp(-np.linspace(0,7,n));ir=filt(ir,'low',3500);w2=fftconvolve(y,ir)[:len(y)+n];w2*=w*abs(y).max()/(abs(w2).max()+1e-9);w2[:len(y)]+=y;return w2
Sx=[s['t0'] for s in S]+[D]
F=1/30
# ---- beds: one real place per scene
def amb(t0,t1,n,a,db,**k):add(t0-.06,seg(n,a,t1-t0+.12,fi=.06,fo=.08,**k),db,0,bed)
lift=[s for s in S if s['scene']=='lift'];
amb(0,Sx[2],'1711',9,-8,lp=1800);amb(Sx[2],Sx[4],'2372',8,-16,lp=1400);amb(Sx[4],Sx[5],'1711',12,-8,lp=1800)
c0=Sx[5];wall=[s for s in S if s['scene']=='wall'][0];amb(c0,wall['t1'],'2762',20,-10);amb(Sx[8],Sx[9],'1632',30,-7)
ey=[s for s in S if s['scene']=='eyes'][0];amb(ey['t0'],ey['t1'],'1632',60,-14,lp=500)
pn=[s for s in S if s['scene']=='city'][-1];amb(pn['t0'],pn['t1'],'1632',42,-6);amb(pn['t0'],pn['t1'],'2762',60,-18)
st=[s for s in S if s['scene']=='street'][0];amb(st['t0'],st['t1'],'2372',20,-6)
cl=[s for s in S if s['scene']=='class' and s['t0']<33.3];amb(cl[0]['t0'],H['switch'],'2740',120,-19,lp=1600);amb(H['switch'],cl[-1]['t1'],'2740',300,-27,lp=700)
# ---- helpers for the big blows: boom + body + crack on one frame, whoosh five frames earlier
def blow(t,g,body,pan=0,name=''):
    add(t,hit('1023',0,1.6,pitch=.8,lp=260),g,pan);(body is not None) and add(t,body,g-2,pan);add(t,hit('1807',0,.25,hp=900),g-8,pan);add(t-5*F,hit('1797',0,.5),g-9,pan);log.append((round(t,3),name))
# lift
add(H['stop'],hit('3061',0,.25),-9,-.35,name='stop button');d=H['doors'];add(d-.42,seg('1804',3,.42,fi=.08,fo=.03),-2,0,name='doors run');blow(d,-2,room(hit('0303',0,.9)),0,'lift doors slam');add(d+.16,hit('0303',2,.4,lp=1500),-14,.3,name='sign swings')
# kitchen
t=Sx[2];add(t+.15,seg('1251',6,.55,fi=.05,fo=.15),-3,-.2,name='paper bag');add(t+.75,seg('1251',14,.75,fi=.08,fo=.2),-3,.1,name='bag handed over')
c=H['cut'];add(c-.30,seg('1247',.4,.62,fi=.03,fo=.08),1,.05,name='bread knife');add(c+.02,hit('2436',1,.3),-13,.1,name='blade on the board');add(c+.24,hit('1220',0,.25,lp=2500),-14,.2,name='crust drops')
add(Sx[4]+.1,seg('1249',.6,.35,lp=2600,fo=.12),-7,.3,name='bite');add(Sx[4]+.75,seg('1249',2,.35,lp=1500,fo=.12),-12,.3,name='chewing')
# giant hand
g=H['grab'];add(g-.62,seg('0573',.6,.62,lp=1400,fi=.35,fo=.03,pitch=.7),0,-.2,name='hand comes down');blow(g,1,room(hit('0303',0,1.3,pitch=.55),.6),0,'the grab');add(g,hit('0543',0,.9,pitch=.5),-6,.1);add(g+.16,seg('0435',1,.85,lp=1800,fi=.1,fo=.3,pitch=.6),-3,.1,name='arm lifts')
t=Sx[8]
for i in range(3):add(t+.08+i*.40,hit('1788',i,.4),-13,.35,name='cape flaps')
for i,x in enumerate(H['slaps']):
    p=[0,-.45,.45][i];add(x-4*F,hit('1795',0,.5),-14,p);add(x,hit('0597',i,.35),-3,p,name='poster slap');add(x,hit('1220',0,.4,pitch=.85),-8,p);add(x,hit('2436',0,.35,lp=500),-7,p);add(x+.12,seg('0671',2+i*3,.16,fo=.1),-14,p)
add(ey['t0']+.60,hit('1797',0,.4,lp=900),-15,0,name='eyelids')
add(H['flick'],hit('0339',0,.5),-9,-.25,name='penny flicked');add(H['penny'],hit('0193',0,.35),-5,.3,name='penny on forehead');add(H['penny'],hit('2436',2,.2,lp=900),-10,.3)
# street
t=st['t0'];add(t+.30,seg('0840',.1,1.5,fi=.1,fo=.5),-3,-.4,name='pigeons');
v=1.05
for i in range(8):
    x=t+.10+i*.33
    if x<st['t1']-.1:add(x,hit('1318',i,.25),-17+i*.8,.1*(-1)**i-.1,name='step')
# classroom
p=H['drop']
for i in range(6):add(p-.02+i*.035,hit('0666',i,.35),-14,-.6+i*.24,name='chair and desk');add(p+.28+i*.035,hit('0516',i,.35,lp=1100),-9,-.6+i*.24,name='body on the floor')
b=H['books']
for i in range(5):x=b-.12+i*.13+.42;add(x,room(hit('0516',i+1,.4)),-7,-.3+i*.17,name='book on desk');add(x,hit('1220',0,.3,pitch=.7),-13,-.3+i*.17)
th=[w for w in json.load(open(here+'/../voice/words.json')) if w[0].lower().startswith('thursday')][0][1]
for q in (.07,.21):add(th+q,hit('1220',0,.18,lp=3000),-12,-.3,name='finger on the calendar')
s=H['switch'];add(s,room(hit('3061',0,.4),.4),-3,.35,name='light switch')
f=H['fall'];add(f-.50,seg('0616',4,.48,fi=.1,fo=.05,hp=250),-8,0,name='desk creaks');blow(f,1,room(hit('0516',0,1.0),.5),0,'desk falls');add(f+.01,hit('2436',0,.5),-5,-.1);add(f+.05,seg('1251',20,.7,fi=.03,fo=.3),-8,.2,name='papers')
for i in range(4):add(f+.18+i*.07,hit('1195',i+3,.2,hp=1500),-15,-.4+i*.25,name='pencils')
gv=[q for q in cl if q['t0']>f][0]['t0'];add(gv+.12,hit('1195',1,.3),-11,.2,name='spoons');add(gv+.40,hit('1195',4,.3),-13,.2)
add(H['spoon'],hit('1195',0,.4),-6,0,name='spoon in palm');add(H['spoon'],hit('0597',2,.12,lp=1200),-14,0)
def knock(x,g,far=0,pan=0,k=0,name=''):
    y=hit('0543',k,.8,pitch=1.5,hp=300);z=hit('0404',k,.5);n=max(len(y),len(z));m=np.zeros(n);m[:len(y)]+=.6*y;m[:len(z)]+=z
    if far:m=filt(m,'low',1500)
    m/=abs(m).max();add(x,room(m,.7,.5 if far else .3),g,pan,name=name)
for i,x in enumerate(H['kn']):knock(x,-1,0,-.1,0,'knock on pipe')
for i,x in enumerate(H['kn2']):knock(x,-4,1,.25,0,'answer in the pipe')
# Eddie: the same two hands as in the picture
T8,bt=H['T8'],H['beat'];n=0
while bt+n*T8<cl[-1]['t1']-.05:
    x=bt+n*T8;acc=[0,-7,-4,-7,-1,-6,-3,-5][n%8]
    if n%2==0:
        k=((n//2)*7)%5%3;pit=[1.0,.8,1.0][k];add(x,hit('0543',1,.3,pitch=pit),-5+acc,-.2,name='pail' if n<2 else '');add(x,hit(['2338','2339','2338'][k],0,.5),-6+acc,-.2)
    else:
        k=(((n+1)//2)*7)%5%3
        if k==1:add(x,hit('0543',2,.3,pitch=.8),-6+acc,-.1);add(x,hit('2340',0,.4),-8+acc,-.1)
        else:knock(x,-5+acc,0,.25,0)
    n+=1
W_=json.load(open(here+'/../voice/words.json'))
def wd(x):
    k=min(W_,key=lambda a:abs(a[1]-x));assert abs(k[1]-x)<.17,x;return k[1]
import glob
for p_ in sorted(glob.glob(here+'/ch*.py')):exec(open(p_).read())
# ---- balance
vo=dec(voice)[:N];vo[-240:]*=np.linspace(1,0,240)
def lufs(x):
    import re;x=np.atleast_2d(x);x=np.vstack([x,x]) if len(x)==1 else x;p=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-af','ebur128=peak=true','-f','null','-'],input=x.T.astype(np.float32).tobytes(),capture_output=True).stderr.decode();return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',p)[-1]),float(re.findall(r'Peak:\s+(-?[\d.]+|-inf) dBFS',p)[-1])
L0,vp=lufs(vo);vo*=10**(-1.1/20)   # one plain level step so the peaks stay under -1.5 dB; nothing else touches the voice
h=int(.02*SR);m=N//h;env=np.sqrt((vo[:m*h].reshape(m,h)**2).mean(1));act=(env>10**(-38/20)).astype(float)
k=np.ones(9)/9;act=np.clip(np.convolve(act,k,'same')*1.6,0,1);duck=np.interp(np.arange(N),np.arange(m)*h,10**(-8*act/20))
fx*=1.15;bed*=.95;mix=(fx+bed)*duck
# nothing under a spoken word may come nearer than 9 dB: look at 0.4 s windows and hold the effects down there
W=int(.4*SR);w=np.ones(W)/W;pv=np.maximum(fftconvolve(vo**2,w,'same'),1e-12);pf=np.maximum(fftconvolve((mix**2).mean(0),w,'same'),1e-12)
gap=10*np.log10(pv/pf);talk=np.interp(np.arange(N),np.arange(m)*h,act)>.6;red=np.where(talk,np.minimum(0,gap-9.5),0);from scipy.ndimage import minimum_filter1d
red=minimum_filter1d(np.minimum(red,0),int(.16*SR));kk=np.hanning(int(.12*SR));kk/=kk.sum();red=fftconvolve(red,kk,'same');mix*=10**(red/20)
e=int(.18*SR);mix[:,-e:]*=np.linspace(1,0,e)
from scipy.ndimage import maximum_filter1d
pk=10**(-2.5/20)   # only the effects give way where the sum would go over, the voice is never touched
a=np.maximum(pk-abs(vo),.004);need=np.minimum(1,a/np.maximum(abs(mix).max(0),1e-9));need=minimum_filter1d(need,int(.005*SR));sm=np.hanning(int(.004*SR));sm/=sm.sum();mix*=np.minimum(fftconvolve(need,sm,'same'),1);out=mix+vo
pf=np.maximum(fftconvolve((mix**2).mean(0),w,'same'),1e-12);gap=10*np.log10(pv/pf)[talk]
print('voice LUFS, peak',L0,vp,'| film LUFS, true peak',lufs(out),'| voice over effects while speaking, dB: median %.1f, worst 5%% %.1f, min %.1f'%(np.median(gap),np.percentile(gap,5),gap.min()),'| effects held back in %.2f%% of samples'%((need<.999).mean()*100))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-c:a','flac','-sample_fmt','s16',here+'/mix.flac'],input=out.T.astype(np.float32).tobytes(),check=True)
json.dump(sorted(log),open(here+'/cues.json','w'));print(len(log),'named cues',sorted(used))
