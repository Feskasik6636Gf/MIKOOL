"""Паузы короче и темп чуть выше: voice_original.mp3 + vo_original.json -> voice.mp3, vo.wav, vo.json"""
import json,os,subprocess,sys,numpy as np,soundfile as sf
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SR=24000;TEMPO=1.1
sys.path.insert(0,D+'/../../skill/scripts');import timing
KEEP={11:.35,12:.5,13:.4,20:.3,22:.35,38:.5,43:.45}   # паузы, которые работают на шутку
GAP=.15;INNER=.2
raw=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',D+'/voice_original.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
x=np.frombuffer(raw,np.float32).copy();V=json.load(open(D+'/vo_original.json'));L=V['lines']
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
subprocess.run(['ffmpeg','-nostdin','-y','-v','error','-i',D+'/vo.wav','-b:a','192k',D+'/voice.mp3'],check=True)
z,_=sf.read(D+'/vo.wav')
for l in L:
    l['start'],l['end']=round(mp(l['start']),3),round(mp(l['end']),3);l['words']=[[w,round(mp(a),3),round(mp(b),3)] for w,a,b in l['words']];l['env']=timing.env(z[int(l['start']*SR):max(int(l['end']*SR),int(l['start']*SR)+SR//10)],SR)
json.dump(dict(dur=round(len(z)/SR+.3,3),lines=L),open(D+'/vo.json','w'),ensure_ascii=False,indent=0)
print(len(cuts),'пауз укорочено;',round(len(x)/SR,1),'->',round(len(z)/SR,1),'с')
for l in L[:52]: print(l['i'],l['start'],l['end'],l['who'],l['text'][:60])
