# python3 tools/fix.py <chapter file> <end time> <frames file> — shot times go to the nearest spoken word; frames for a look at every shot
import re,json,sys
p,E,out=sys.argv[1],float(sys.argv[2]),sys.argv[3]
s=open(p).read();st=[w[1] for w in json.load(open('voice/words.json'))];L=s.split('\n');R=r"(shot|A|one)\((\d+\.\d+)"
for i,l in enumerate(L):
    m=re.match(R,l)
    if not m:continue
    x=m[2];n=min(st,key=lambda a:abs(a-float(x)))
    if abs(n-float(x))>.1:y=f"{n:.2f}";print(x,y,end=' | ');L[i]=l.replace(m[1]+'('+x,m[1]+'('+y).replace('T0='+x,'T0='+y)
s='\n'.join(L);open(p,'w').write(s);t=[float(m[1]) for m in re.findall('(?m)^'+R,s)];print('order',t==sorted(t),len(t));e=t[1:]+[E]
open(out,'w').write(' '.join(str(round((a+(b-a)*.6)*30)) for a,b in zip(t,e)));print([(a,round(b-a,2)) for a,b in zip(t,e) if b-a>2.3 or b-a<.7])
