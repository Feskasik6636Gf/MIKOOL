"""Паузы короче и темп чуть выше: voice_original.mp3 + vo_original.json -> voice.mp3, vo.wav, vo.json"""
import json,os,subprocess,sys,numpy as np,soundfile as sf
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SR=24000;TEMPO=1.1
sys.path.insert(0,D+'/../../skill/scripts');import timing
KEEP={12:.35,17:.25,20:.35,28:.3,30:.3,31:.3,44:.5,45:.45,59:.35,60:.3,77:.3,87:.35,113:.3,114:.55,115:.35,121:.4,123:.35,130:.7,139:.35,171:.35,172:.55,173:.45,177:.7,183:.4,188:.35,190:.4,193:.5,195:.3,196:.6,197:.35,198:.75,200:.4,202:.55,203:.4,204:.9,205:.55}   # паузы, которые работают на шутку или на чувство
GAP=.15;INNER=.2
ADD={52:1.5,55:1.7,58:.5,59:1.3,117:1.5,118:1.0,119:1.0,120:1.5}   # тишина после реплики: здесь играет гонг
raw=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',D+'/voice_original.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
x=np.frombuffer(raw,np.float32).copy();V=json.load(open(D+'/vo_original.json'));L=V['lines']
for k in sorted(ADD,reverse=True):
    m=(L[k]['end']+L[k+1]['start'])/2;i=int(m*SR);n=int(ADD[k]*SR);x=np.concatenate([x[:i],np.zeros(n,np.float32),x[i:]]);KEEP[k]=ADD[k]
    for l in L[k+1:]:
        l['start']+=ADD[k];l['end']+=ADD[k];l['words']=[[w,a+ADD[k],b+ADD[k]] for w,a,b in l['words']]
h=SR//100;rms=np.array([np.sqrt(np.mean(x[i:i+3*h]**2)) for i in range(0,len(x)-3*h,h)]);q=rms<np.percentile(rms,90)*.045
cuts=[];i=0
while i<len(q):
    if q[i]:
        j=i
        while j<len(q) and q[j]: j+=1
        a,b=i/100+.015,j/100+.015;k=[n for n,l in enumerate(L[:-1]) if a-.25<=l['end'] and L[n+1]['start']<=b+.25 and (l['end']+L[n+1]['start'])/2>=a-.2 and (l['end']+L[n+1]['start'])/2<=b+.2]
        want=KEEP.get(k[0],GAP) if k else INNER
        if b-a>want+.02: m=(a+b)/2;cut=(b-a-want);cuts.append((m-cut/2,m+cut/2))
        i=j
    else: i+=1
def mp(t):
    return (t-sum(min(max(t-a,0),b-a) for a,b in cuts))/TEMPO
out=[];p=0;f=int(.006*SR)
for a,b in cuts:
    s=x[int(p*SR):int(a*SR)].copy();s[:f]*=np.linspace(0,1,f);s[-f:]*=np.linspace(1,0,f);out.append(s);p=b
out.append(x[int(p*SR):]);y=np.concatenate(out);sf.write('/tmp/_t.wav',y,SR)
subprocess.run(['ffmpeg','-nostdin','-y','-v','error','-i','/tmp/_t.wav','-af',f'atempo={TEMPO}','-ar',str(SR),D+'/vo.wav'],check=True)
z,_=sf.read(D+'/vo.wav')
for l in L:
    l['start'],l['end']=round(mp(l['start']),3),round(mp(l['end']),3);l['words']=[[w,round(mp(a),3),round(mp(b),3)] for w,a,b in l['words']];l['env']=timing.env(z[int(l['start']*SR):max(int(l['end']*SR),int(l['start']*SR)+SR//10)],SR)
NACH=1.6   # Nachklang für das Schlussbild
z=np.concatenate([z,np.zeros(int(NACH*SR),z.dtype)]);sf.write(D+'/vo.wav',z,SR)
json.dump(dict(dur=round(len(z)/SR+.05,3),lines=L),open(D+'/vo.json','w'),ensure_ascii=False,indent=0)
print(len(cuts),'пауз укорочено;',round(len(x)/SR,1),'->',round(len(z)/SR,1),'с')
