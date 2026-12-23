#!/usr/bin/env python3
"""Mix: voice + synthesised effects from the shot list + a very quiet room bed, then join with the picture.
  sound.py PROJECT [--no-bed] [--music file.mp3] [--size WxH --story --vo]   -> PROJECT/out/final.mp4
Shot effects: sfx:[{t:seconds into the shot, n:'pop', g:gain}]. Names: """
import sys,os,subprocess,argparse,numpy as np,soundfile as sf
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
SR=48000;R=np.random.default_rng(1);T=lambda d:np.arange(int(d*SR))/SR
def lp(x,f): 
    from scipy.signal import butter,sosfilt
    return sosfilt(butter(2,min(f,SR*.45),'low',fs=SR,output='sos'),x)
def bp(x,a,b):
    from scipy.signal import butter,sosfilt
    return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def sweep(a,b,d,k=1): t=T(d);f=a*(b/a)**((t/d)**k);return np.sin(2*np.pi*np.cumsum(f)/SR)
def E(d,a,r): t=T(d);return np.minimum(t/a,1)*np.exp(-t/r)
N=lambda d:R.standard_normal(int(d*SR))
def lay(d,parts): # place short sounds at their offsets in one buffer
    y=np.zeros(int(d*SR))
    for o,w in parts: i=int(o*SR);w=w[:len(y)-i];y[i:i+len(w)]+=w
    return y
FX={'pop':lambda:sweep(300,1150,.11)*E(.11,.002,.04)*.6,'snap':lambda:(bp(N(.16),1400,5200)*E(.16,.0006,.013)*1.3+sweep(1900,700,.16)*E(.16,.001,.02)*.4),
'whoosh':lambda:bp(N(.34),350,2600)*np.sin(np.pi*T(.34)/.34)**2*.45,'thud':lambda:(sweep(150,46,.32)*E(.32,.002,.1)+lp(N(.32),500)*E(.32,.001,.03))*.9,
'crack':lambda:lay(.45,[(o,bp(N(.1),1800+i*500,9000)*E(.1,.0005,.012+.004*i)) for i,o in enumerate([0,.03,.05,.11,.17,.26])])*.55,
'crunch':lambda:lay(.44,[(o,bp(N(.07),900,4200)*E(.07,.001,.018)) for o in[0,.05,.09,.19,.24]])*.6,
'sparkle':lambda:lay(1.4,[(i*.07,np.sin(2*np.pi*f*T(.8))*E(.8,.002,.2)) for i,f in enumerate([1047,1319,1568,2093,2637])])*.13,
'buzz':lambda:np.sign(np.sin(2*np.pi*155*T(.42)))*(np.sin(2*np.pi*13*T(.42))>-.5)*.1,'rewind':lambda:(sweep(300,2600,.45,1.5)*(.5+.5*np.sin(2*np.pi*34*T(.45)))*.22+bp(N(.45),900,5000)*np.linspace(0,1,int(.45*SR))**2*.4),
'door':lambda:np.concatenate([bp(N(.05),900,3000)*E(.05,.001,.01),np.zeros(int(.06*SR)),lp(N(.25),380)*E(.25,.002,.05)*2.2]),'ding':lambda:(np.sin(2*np.pi*1760*T(.9))+.4*np.sin(2*np.pi*3520*T(.9)))*E(.9,.002,.25)*.22,
'heart':lambda:np.concatenate([sweep(80,44,.16)*E(.16,.004,.06),np.zeros(int(.09*SR)),sweep(70,40,.22)*E(.22,.004,.08)*.8]),'step':lambda:lp(N(.09),700)*E(.09,.001,.02)*1.6,'tick':lambda:bp(N(.03),2500,6000)*E(.03,.0004,.005)*.8}
__doc__+=', '.join(FX)
def main():
    import render;from playwright.sync_api import sync_playwright;from scipy.signal import resample_poly
    A=argparse.ArgumentParser(description=__doc__);A.add_argument('project');A.add_argument('--no-bed',action='store_true');A.add_argument('--music');A.add_argument('--size',default='192x108');A.add_argument('--story',default='story.js');A.add_argument('--vo',default='vo.json');a=A.parse_args()
    with sync_playwright() as pw: b,p=render.page(pw,render.serve(a.project),a);info=p.evaluate('info');b.close()
    n=int(info['dur']*SR);v,sr=sf.read(a.project+'/vo.wav') if os.path.exists(a.project+'/vo.wav') else (print('no vo.wav: effects only') or np.zeros(n),SR);v=v if v.ndim==1 else v.mean(1);v=resample_poly(v,SR,sr) if sr!=SR else v;y=np.zeros(n+SR*2);y[:min(len(v),n)]=v[:n]
    fx=np.zeros((n+SR*2,2));c=0
    for i,s in enumerate(info['shots']):
        for k in s['sfx']:
            if k['n'] not in FX: sys.exit(f"shot {i}: no effect called {k['n']}. Known: {', '.join(FX)}")
            w=FX[k['n']]()*k.get('g',1)*.42;o=int((s['start']+k.get('t',0))*SR);w=w[:max(0,len(fx)-o)];pan=k.get('pan',0);fx[o:o+len(w)]+=np.stack([w*(1-max(0,pan)),w*(1+min(0,pan))],1);c+=1
    m=np.zeros_like(fx)
    if not a.no_bed: m+=np.stack([lp(N((n+SR*2)/SR),420) for _ in(0,1)],1)[:len(m)]*.004
    if a.music:
        q=subprocess.run(['ffmpeg','-nostdin','-v','error','-stream_loop','-1','-i',a.music,'-t',str(info['dur']),'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout;q=np.frombuffer(q,np.float32).reshape(-1,2);e=np.sqrt(np.convolve(y**2,np.ones(9600)/9600,'same'));d=1/(1+18*e);m[:len(q)]+=q*.09*d[:len(q),None]
    mix=(y[:,None]+fx+m)[:n];o=a.project+'/out/';sf.write(o+'mix.wav',np.tanh(mix),SR)
    subprocess.run(['ffmpeg','-nostdin','-y','-v','error','-i',o+'picture.mp4','-i',o+'mix.wav','-af','loudnorm=I=-15:TP=-1.2:LRA=6','-ar','48000','-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',o+'final.mp4'],check=True);print(f'{o}final.mp4 with {c} effects')
if __name__=='__main__': main()
