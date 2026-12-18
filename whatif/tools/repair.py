# repair.py: concat parts, replace isolated 1-frame pops with previous frame, write film_video.mp4
import subprocess,numpy as np,sys,os
P=sys.argv[1]; OUT=sys.argv[2]; N=64
lst=os.path.join(P,'list.txt'); open(lst,'w').write(''.join(f"file '{os.path.abspath(P)}/part-{i}/part.mp4'\n" for i in range(N)))
src=['ffmpeg','-v','error','-f','concat','-safe','0','-i',lst]
r=subprocess.run(src+['-vf','scale=160:90,format=gray','-f','rawvideo','-'],capture_output=True).stdout
a=np.frombuffer(r,np.uint8).reshape(-1,90,160).astype(np.float32); n=len(a); print('frames',n)
d=lambda x,y: np.abs(x-y).mean(axis=(1,2))
d1=d(a[1:-1],a[:-2]); d2=d(a[1:-1],a[2:]); d0=d(a[:-2],a[2:]); m=np.minimum(d1,d2)
fl=set((np.where((m>3)&(d0<0.6*m))[0]+1).tolist())
bad=sorted(f for f in fl if not any(g in fl for g in (f-2,f-1,f+1,f+2)))
print('flagged',len(fl),'isolated fixed',len(bad),bad)
W,H=1920,1080; fs=W*H*3//2
dec=subprocess.Popen(src+['-f','rawvideo','-pix_fmt','yuv420p','-'],stdout=subprocess.PIPE)
enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','yuv420p','-s',f'{W}x{H}','-r','30','-i','-',
  '-vf','tpad=stop_mode=clone:stop=1','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',OUT],stdin=subprocess.PIPE)
B=set(bad); prev=None
for i in range(n):
    fr=dec.stdout.read(fs)
    if len(fr)<fs: break
    if i in B and prev is not None: fr=prev
    enc.stdin.write(fr); prev=fr
enc.stdin.close(); enc.wait(); dec.wait(); print('done')
