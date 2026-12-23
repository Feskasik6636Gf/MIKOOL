"""python3 tools/scan.py <mp4> <first frame> <shots.json> — dark, frozen or jumping frames away from the cuts"""
import sys,json,subprocess,numpy as np
f,b,j=sys.argv[1],int(sys.argv[2]),sys.argv[3]
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','scale=160:90,format=gray','-f','rawvideo','-'],capture_output=True).stdout,np.uint8).reshape(-1,90,160).astype(float);d=abs(np.diff(a,axis=0)).mean((1,2))
cuts=[round(s['t0']*30) for s in json.load(open(j))['shots']];near=lambda i:any(abs(i-c)<=1 for c in cuts)
print(f,len(a),'dark',[b+i for i in range(len(a)) if a[i].mean()<12],'jumps',[(b+i+1,round(d[i],1)) for i in range(1,len(d)-1) if d[i]>5 and d[i]>2.2*max(d[i-1],d[i+1]) and not near(b+i+1)],'frozen',[b+i+1 for i in range(len(d)) if d[i]<.04])
