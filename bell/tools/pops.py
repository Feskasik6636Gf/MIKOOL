"""python3 tools/pops.py <shots.json> <seg_A_B.mp4>... — the first picture after a cut that does not belong to the shot (a pop), and the scan of tools/scan.py's kind for dark frames"""
import sys,json,re,subprocess,numpy as np
cuts=[int(np.ceil(s['t0']*30-1e-6)) for s in json.load(open(sys.argv[1]))['shots']]
for f in sys.argv[2:]:
    b=int(re.search(r'seg_(\d+)_',f)[1]);a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','scale=320:180,format=gray','-f','rawvideo','-'],capture_output=True).stdout,np.uint8).reshape(-1,180,320).astype(float);d=np.r_[0,abs(np.diff(a,axis=0)).mean((1,2)),0]
    near={c+k for c in cuts for k in (0,1)}
    print(b,len(a),'pops',[(c,round(float(d[c-b+1]),1),round(float(d[c-b+2]),1)) for c in cuts if 0<=c-b and c-b+3<len(a) and d[c-b+1]>1.2 and d[c-b+1]>2.2*max(d[c-b+2],d[c-b+3],.2)],'jumps',[(b+i,round(float(d[i]),1)) for i in range(2,len(a)-1) if d[i]>5 and d[i]>2.2*max(d[i-1],d[i+1]) and b+i not in near],'dark',[b+i for i in range(len(a)) if a[i].mean()<12][:5])
