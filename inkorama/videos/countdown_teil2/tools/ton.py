"""Голос + гонг из четырёх нот, дождь, кассета, громкоговорители: vo.wav + vo.json -> voice.mp3 (его берёт рендер)"""
import json,os,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));x,SR=sf.read(D+'/vo.wav');V=json.load(open(D+'/vo.json'));L=V['lines'];R=np.random.default_rng(7)
S=lambda i:L[i]['start'];E=lambda i:L[i]['end']
n=int((V['dur']+3)*SR);y=np.zeros(n);y[:len(x)]=x;fx=np.zeros(n)
bp=lambda q,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),q)
def ton(f,d=1.1):
    t=np.arange(int(d*SR))/SR;return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*2*f*t)*np.exp(-t/.2)+.12*np.sin(2*np.pi*3*f*t)*np.exp(-t/.1))*np.minimum(t/.004,1)*np.exp(-t/.38)
def gong(t,g,dt=.3,falsch=0,fern=0):
    for i,f in enumerate([523.3,659.3,784,587.3]):
        w=ton(f*(2**(-1.35/12) if falsch and i==3 else 1))*g
        if fern: w=bp(w,500,2600)
        k=int((t+i*dt)*SR);fx[k:k+len(w)]+=w[:max(0,n-k)]
        if fern:
            k+=int(.21*SR);fx[k:k+len(w)]+=.35*w[:max(0,n-k)]
G={'melodie':E(52)-.55,'pass':E(55)+.15,'wieder':S(57)+.1,'noch1':E(58)-.25,'noch2':E(59)+.05,'regen':E(116)-.5,'gong':E(117)+.05,'dach':E(118)+.05,'markt':E(119)+.05,'zahn':E(120)+.05}
gong(G['melodie'],.10,fern=1);gong(G['pass'],.17);gong(G['wieder'],.035,fern=1);gong(G['noch1'],.06,.24,fern=1);gong(G['noch2'],.11,falsch=1,fern=1)
gong(G['regen'],.06,fern=1);gong(G['gong'],.2);gong(G['dach'],.15,.22,fern=1);gong(G['markt'],.12,.22,fern=1);gong(G['zahn'],.15,.27,falsch=1,fern=1)
# Kassette: schmales Band, leichtes Rauschen
for i in(39,40,196,198,202,204):
    a,b=int((S(i)-.03)*SR),int((E(i)+.1)*SR);y[a:b]=np.tanh(bp(y[a:b],380,3300)*2.0)*.62;fx[a-1200:b+1200]+=bp(R.standard_normal(b-a+2400),900,6000)*.006
# Lautsprecher: Hall aus der Stadt
for i in(174,175,176,177):
    a,b=int((S(i)-.03)*SR),int((E(i)+.12)*SR);w=np.tanh(bp(y[a:b],330,3600)*1.9)*.6;y[a:b]=.35*y[a:b]+.75*w
    for d,g in((.17,.2),(.36,.13),(.6,.08)): k=a+int(d*SR);fx[k:k+len(w)]+=w*g
a,b=int(S(177)*SR),int(E(177)*SR);w=np.tanh(bp(x[a:b],400,3000)*1.9)*.6   # „aus allen Richtungen“
for d,g in((1.5,.17),(2.15,.12),(2.8,.08)): k=a+int(d*SR);fx[k:k+len(w)]+=w*g
k=int((S(173)+.95)*SR);q=bp(R.standard_normal(int(.7*SR)),700,7000)*(R.random(int(.7*SR))>.985);fx[k:k+len(q)]+=q*1.3   # Knacken
# Regen: draußen lauter, drinnen dumpf
r=R.standard_normal(n);hell=bp(r,900,9000);dumpf=bp(r,150,900);t=np.arange(n)/SR
P=[(0,0,0),(S(21),0,0),(S(22),.6,.5),(S(23),1,.5),(S(27)-.1,1,.6),(S(27)+.2,.16,.8),(S(39),.14,.7),(S(50)-.05,.14,.7),(S(50),0,0),(S(53),0,0),(S(53)+.1,.14,.7),(S(66),.14,.7),(S(73),.14,.7),(S(84),.2,.8),(S(92),1.1,.7),(S(97),.3,.8),(S(105),.5,.8),(S(115),1.1,.8),(S(122),.8,.8),(S(129),.2,.7),(S(130),1.0,.6),(E(130),1.0,.6),(S(131),.15,.7),(S(172),.2,.7),(S(173),.9,.7),(S(184)-.2,.9,.6),(S(184),.08,.3),(S(185),.4,.4),(S(186),.05,.25),(S(191),0,.1),(V['dur'],0,0)]
h=np.interp(t,[p[0] for p in P],[p[1] for p in P]);u=np.interp(t,[p[0] for p in P],[p[2] for p in P]);fx+=hell*h*.016+dumpf*u*.02
m=y+fx;m=np.tanh(m*1.02);sf.write('/tmp/_m.wav',m[:int(V['dur']*SR)+SR],SR)
subprocess.run(['ffmpeg','-nostdin','-y','-v','error','-i','/tmp/_m.wav','-b:a','192k',D+'/voice.mp3'],check=True)
print(round(len(m)/SR,1),G)
