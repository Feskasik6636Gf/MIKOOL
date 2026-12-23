#!/usr/bin/env python3
"""Timing for the animation. The animation needs vo.json: when every line and word is spoken.
  timing.py read PROJECT                script.md (rows of "NAME: text") -> script.json
  timing.py time PROJECT recording.mp3  script.json + a finished voiceover -> vo.wav + vo.json
  timing.py silent PROJECT [words a minute]   no voice yet: estimated timing and a silent track
  timing.py shots PROJECT               vo.json -> shotlist.md, a timed shot table to fill in"""
import sys,json,os,re,subprocess,difflib
import numpy as np,soundfile as sf
M=os.environ.get('INKORAMA_MODELS',os.path.expanduser('~/.cache/inkorama'));SR=24000
def trim(x,sr,th=.012):
    i=np.where(np.abs(x)>th)[0];return x[max(0,i[0]-int(.015*sr)):i[-1]+int(.05*sr)] if len(i) else x
def env(x,sr,fps=25):
    n=sr//fps;e=np.array([np.sqrt(np.mean(x[i:i+n]**2)) for i in range(0,len(x),n)]);return [round(float(v),2) for v in np.clip(e/(np.percentile(e,92)+1e-6),0,1)**.8]
def spread(text,a,b):
    w=text.split();k=[len(re.sub(r'\W','',q))+1.6+(2.5 if q[-1] in ',;:' else 0) for q in w];c=np.cumsum([0]+k)/sum(k);return [[q,round(a+(b-a)*c[i],3),round(a+(b-a)*c[i+1],3)] for i,q in enumerate(w)]
def read(P):
    L=[];names={};title='';sec=''
    for r in open(P+'/script.md',encoding='utf-8'):
        r=r.strip().replace('**','')
        if not r or re.match(r'(?i)^characters?\s*:',r): continue
        if r.startswith('#'):
            h=r.lstrip('# ').strip()
            if not title and r.startswith('# '): title=h
            else: sec=h
            continue
        if re.fullmatch(r'\[?\(?(long )?pause\)?\]?',r,re.I):
            if L: L[-1]['gap']=1.0 if 'long' in r.lower() else .7
            continue
        m=re.match(r"^([A-Z][A-Z0-9 .'\-]{0,24}?)\s*(?:\([^)]*\))?\s*:\s*(.+)$",r);n,x=(m[1],m[2]) if m else ('NARRATOR',r) # rows without a name belong to the narrator
        who='N' if n.upper() in('NARRATOR','N') else re.sub(r'[^a-z0-9]+','_',n.lower()).strip('_');names[who]='Narrator' if who=='N' else n.title();L.append(dict(who=who,text=re.sub(r'^[\[(][^\])]+[\])]\s*','',x),sec=sec))
    if not L: sys.exit('no lines found')
    json.dump(dict(title=title,names=names,lines=L),open(P+'/script.json','w'),ensure_ascii=False,indent=1);print(f"{len(L)} lines, {sum(len(l['text'].split()) for l in L)} words, speakers: {', '.join(names.values())}")
def silent(P,wpm=200):
    S=json.load(open(P+'/script.json'));t=.05;L=[]
    for i,l in enumerate(S['lines']):
        d=max(.45,len(l['text'].split())/wpm*60*.94);L.append(dict(i=i,who=l['who'],text=l['text'],start=round(t,3),end=round(t+d,3),words=spread(l['text'],t,t+d)));t+=d+l.get('gap',.12)
    sf.write(P+'/vo.wav',np.zeros(int((t+1)*SR)),SR);json.dump(dict(dur=round(t+1,3),lines=L),open(P+'/vo.json','w'),ensure_ascii=False,indent=0);print(f'{len(L)} lines, {t+1:.1f} s, estimated. Run "time" when the real voice exists: the shots follow by themselves.')
def listen(wav):
    import sherpa_onnx as so
    d=M+'/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8/';r=so.OfflineRecognizer.from_transducer(d+'encoder.int8.onnx',d+'decoder.int8.onnx',d+'joiner.int8.onnx',d+'tokens.txt',num_threads=os.cpu_count(),model_type='nemo_transducer')
    x,sr=sf.read(wav,dtype='float32');e=np.sqrt(np.convolve(x**2,np.ones(1600)/1600,'same'));pos=0;W=[]
    while pos<len(x):
        end=len(x) if len(x)-pos<30*sr else pos+18*sr+int(np.argmin(e[pos+18*sr:pos+28*sr]));s=r.create_stream();s.accept_waveform(sr,x[pos:end]);r.decode_stream(s)
        for k,ts in zip(s.result.tokens,s.result.timestamps):
            T=pos/sr+ts
            if k[0] in ' ▁' or not W: W.append([k.strip(' ▁'),T,T+.12])
            else: W[-1][0]+=k;W[-1][2]=T+.12
        pos=end
    return W
def timing(P,rec):
    S=json.load(open(P+'/script.json'));subprocess.run(['ffmpeg','-nostdin','-y','-v','error','-i',rec,'-ac','1','-ar',str(SR),P+'/vo.wav'],check=True);subprocess.run(['ffmpeg','-nostdin','-y','-v','error','-i',rec,'-ac','1','-ar','16000',P+'/_16.wav'],check=True)
    W=listen(P+'/_16.wav');os.remove(P+'/_16.wav');x,_=sf.read(P+'/vo.wav');n=lambda s:re.sub(r'\W','',s.lower());J=[(i,w) for i,l in enumerate(S['lines']) for w in l['text'].split()]
    m={}
    for a,b,k in difflib.SequenceMatcher(None,[n(w) for _,w in J],[n(w[0]) for w in W],autojunk=False).get_matching_blocks():
        for q in range(k): m[a+q]=b+q
    if len(m)<.5*len(J): print(f'WARNING: only {len(m)} of {len(J)} script words were heard. Is this the right recording?')
    n5=SR//200;rms=np.sqrt(np.convolve(x**2,np.ones(n5*3)/(n5*3),'same'))[::n5];loud=rms>np.percentile(rms,90)*.07 # speech or not, every 5 ms
    ks=sorted(m);xs=[-1]+ks+[len(J)];ys=[0]+[W[m[k]][1] for k in ks]+[len(x)/SR];st=np.interp(range(len(J)+1),xs,ys);L=[];j=0
    for i,l in enumerate(S['lines']):
        w=l['text'].split();a=st[j];last=j+len(w)-1;b=W[m[last]][2]+.12 if last in m else st[j+len(w)]-.05;z=st[j+len(w)];q=np.where(loud[int((a-.04)*200) if a>.04 else 0:max(1,int((z-.03)*200))])[0]+max(0,int((a-.04)*200))
        if len(q): a=q[0]/200;b=q[-1]/200+.02
        b=max(b,a+.15);L.append(dict(i=i,who=l['who'],text=l['text'],start=round(a,3),end=round(b,3),words=[[q,round(float(st[j+k]),3),round(float(st[j+k+1]) if k+1<len(w) else b,3)] for k,q in enumerate(w)],env=env(x[int(a*SR):int(b*SR)],SR)));j+=len(w)
    json.dump(dict(dur=round(len(x)/SR+.3,3),lines=L),open(P+'/vo.json','w'),ensure_ascii=False,indent=0);print(f'matched {len(m)}/{len(J)} words');check(P)
def f0(x,sr):
    n=int(.04*sr);h=int(.02*sr);o=[]
    for i in range(0,len(x)-n,h):
        s=x[i:i+n]-np.mean(x[i:i+n])
        if np.sqrt(np.mean(s**2))<.02: continue
        F=np.fft.rfft(s*np.hanning(n),4*n);a=np.fft.irfft(np.abs(F)**2)[:n];lo,hi=sr//500,sr//75;k=lo+int(np.argmax(a[lo:hi]))
        if a[k]>.35*a[0]: o.append(sr/k)
    return np.median(o) if len(o)>3 else None
def check(P):
    V=json.load(open(P+'/vo.json'));L=V['lines'];x,sr=sf.read(P+'/vo.wav');w=sum(len(l['words']) for l in L);sp=L[-1]['end']-L[0]['start'];g=[b['start']-a['end'] for a,b in zip(L,L[1:])];N=L[0]['who'] if not any(l['who']=='N' for l in L) else 'N'
    F={0:[],1:[]}
    for l in L:
        v=f0(x[int(l['start']*sr):int(l['end']*sr)],sr)
        if v: F[int(l['who']!=N)].append(v)
    print(f"pace {w/sp*60:.0f} words/min (reference 222-229 in French; aim for 185-215 in English)\nmedian line {np.median([len(l['words']) for l in L]):.0f} words (reference 7), lines of 3 words or fewer {np.mean([len(l['words'])<=3 for l in L])*100:.0f}% (reference 17-18%)")
    if g: print(f"gaps between lines: median {np.median(g):.2f} s, longest {max(g):.2f} s (keep the median near 0.1, save 0.4+ for the one or two turns that matter)")
    if F[0] and F[1]: print(f"character voices sit {12*np.log2(np.median(F[1])/np.median(F[0])):+.1f} semitones from the narrator (reference: shouted lines +8 to +10, questions +4 to +5)")
def shots(P):
    V=json.load(open(P+'/vo.json'));S=json.load(open(P+'/script.json'));nm=S.get('names',{});o=['# Shot list: '+S.get('title',''),'','Fill in the last column: size, set, who acts, what changes, sound. Rows marked **split** need two shots or more.','','| Line | Start | Len | Who | Words | Shot |','|---|---|---|---|---|---|'];sec=None
    for i,(l,s) in enumerate(zip(V['lines'],S['lines'])):
        nx=V['lines'][i+1]['start'] if i+1<len(V['lines']) else V['dur'];d=nx-l['start']
        if s.get('sec')!=sec: sec=s.get('sec');o.append(f"| | {l['start']:.1f} | | | **{sec}** | |")
        o.append(f"| {i} | {l['start']:.2f} | {d:.1f} | {nm.get(l['who'],l['who'])} | {l['text']} | {'**split** ' if d>3.2 else ''}|")
    open(P+'/shotlist.md','w').write('\n'.join(o)+'\n');print(f"{P}/shotlist.md: {len(V['lines'])} lines, {V['dur']:.0f} s, plan about {V['dur']/1.7:.0f} shots")
if __name__=='__main__':
    if len(sys.argv)<3: sys.exit(__doc__)
    c,P=sys.argv[1],sys.argv[2].rstrip('/')
    {'read':lambda:read(P),'time':lambda:timing(P,sys.argv[3]),'silent':lambda:silent(P,float(sys.argv[3]) if len(sys.argv)>3 else 200),'shots':lambda:shots(P)}[c]()
