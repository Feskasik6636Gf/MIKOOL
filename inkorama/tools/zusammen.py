"""Hängt fertige Teile zu einem Film: zusammen.py AUSGABE.mp4 PROJEKT1 PROJEKT2 ... (jeder Teil braucht out/picture.mp4 und out/mix.wav)"""
import os,subprocess,sys,tempfile,numpy as np,soundfile as sf
O,PP=os.path.abspath(sys.argv[1]),sys.argv[2:];SR=48000;D=tempfile.mkdtemp();run=lambda *a:subprocess.run(['ffmpeg','-nostdin','-y','-v','error',*a],check=True)
ff=lambda f,*e:subprocess.run(['ffprobe','-v','error','-select_streams','v',*e,'-of','csv=p=0',f],capture_output=True,text=True,check=True).stdout
l='';ton=[];N=0
for i,p in enumerate(PP):
    f=os.path.abspath(p+'/out/picture.mp4');n=int(ff(f,'-count_packets','-show_entries','stream=nb_read_packets').strip().strip(','));N+=n
    l+=f"file '{f}'\nduration {n/25:.3f}\n"
    w=f'{D}/{i}.wav';run('-i',p+'/out/mix.wav','-af','loudnorm=I=-15:TP=-2:LRA=6,alimiter=limit=0.7:level=false:attack=2:release=60','-ar',str(SR),w)
    y=sf.read(w)[0];m=n*SR//25;y=y[:m];y=np.concatenate([y,np.zeros((m-len(y),y.shape[1]))]);k=int(.04*SR);r=np.linspace(0,1,k)[:,None];y[:k]*=r;y[-k:]*=r[::-1];ton.append(y)
open(D+'/l.txt','w').write(l);sf.write(D+'/ton.wav',np.concatenate(ton),SR)
run('-f','concat','-safe','0','-i',D+'/l.txt','-i',D+'/ton.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart',O)
t=sorted(float(x.strip(',')) for x in ff(O,'-show_entries','packet=pts_time').split())
if len(t)!=N or any(abs(x-t[0]-i/25)>.005 for i,x in enumerate(t)): sys.exit('Bilder oder Zeitstempel stimmen nicht')
print(O,N,'Bilder,',round(N/25,2),'s')
