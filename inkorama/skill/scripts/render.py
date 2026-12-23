#!/usr/bin/env python3
"""Render an Inkorama project.
  render.py PROJECT stills 1.2 4.0 ...        full-size frames -> PROJECT/out/still_*.jpg
  render.py PROJECT sheet [--per 1]           contact sheet, --per frames for every shot
  render.py PROJECT strip 3.0 4.2             12 frames between two times, to check a movement
  render.py PROJECT video [--from a --to b]   silent video -> PROJECT/out/picture.mp4
      Works in 8 s pieces kept in out/pieces. Stop and run again to carry on; after an edit only changed pieces are redone.
      --budget 540 stops cleanly after that many seconds and says how much is left
Options: --size 1920x1080 | 1080x1920 | 1280x720, --fps 25, --jobs N, --story story.js, --vo vo.json"""
import argparse,base64,functools,hashlib,json,http.server,os,subprocess,sys,threading,shutil,time
from multiprocessing import Process
from playwright.sync_api import sync_playwright
KIT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));MODELS=os.environ.get('INKORAMA_MODELS',os.path.expanduser('~/.cache/inkorama'))
def serve(project):
    roots={'/studio/':KIT+'/studio/','/project/':os.path.abspath(project)+'/','/three/':MODELS+'/node_modules/three/','/fonts/':MODELS+'/node_modules/@fontsource/poppins/files/'}
    class H(http.server.SimpleHTTPRequestHandler):
        extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript','.json':'application/json'}
        def translate_path(self,p):
            p=os.path.normpath(p.split('?')[0]);
            for k,v in roots.items():
                if p.startswith(k): return v+p[len(k):]
            return '/nonexistent'
        def end_headers(self): self.send_header('Cache-Control','no-store'); super().end_headers()
        def log_message(self,*a): pass
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=s.serve_forever,daemon=True).start();return s.server_port
def page(pw,port,a):
    exe=next((p for p in('google-chrome','chromium','chromium-browser') if shutil.which(p)),None)
    b=pw.chromium.launch(executable_path=shutil.which(exe) if exe else None,args=['--no-sandbox','--use-angle='+os.environ.get('INKORAMA_GL','swiftshader'),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    p=b.new_page();p.set_default_timeout(180000);log=[];p.on('console',lambda m:log.append(m.text) if m.type=='error' else None);p.on('pageerror',lambda e:log.append(str(e)))
    w,h=a.size.split('x');vo='&vo='+a.vo if os.path.exists(os.path.join(a.project,a.vo)) else ''
    p.goto(f'http://127.0.0.1:{port}/studio/index.html?w={w}&h={h}&story={a.story}{vo}');p.wait_for_function('window.ready',timeout=180000)
    e=p.evaluate('window.err')
    if e or not p.evaluate('!!window.info'): sys.exit('story failed to load:\n'+str(e)+'\n'+'\n'.join(log[-5:]))
    return b,p
def grab(p,t): return base64.b64decode(p.evaluate('t=>shoot(t)',t).split(',')[1])
def part(port,a,i,todo,end):
    with sync_playwright() as pw:
        b,p=page(pw,port,a)
        while True:
            with todo.get_lock(): k=todo.value;todo.value+=1
            if k>=len(a.jobsleft) or time.time()>end: break
            f0,f1,out=a.jobsleft[k];T=time.time();tmp=out[:-4]+'.tmp.mp4'
            ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-c:v','mjpeg','-r',str(a.fps),'-i','-','-c:v','libx264','-preset','medium','-crf',str(a.crf),'-pix_fmt','yuv420p','-video_track_timescale','12800','-r',str(a.fps),tmp],stdin=subprocess.PIPE)
            for f in range(f0,f1): ff.stdin.write(grab(p,f/a.fps))
            ff.stdin.close()
            if ff.wait(): sys.exit(1)
            os.replace(tmp,out);print(f'{f0/a.fps:.0f}-{f1/a.fps:.0f} s done, {(time.time()-T)/(f1-f0):.2f} s a frame',flush=True)
        b.close()
SIG="""([a,b])=>{const f=(k,v)=>typeof v==='function'?v.toString():(k==='i'?undefined:v);return JSON.stringify([story.shots.filter(s=>s.start<b&&s.start+s.dur>a),story.lines?story.lines.filter(l=>l.start<b&&l.end>a):0,story.cast,story.sets,story.props,story.inserts,story.overlays],f)}"""
def main():
    A=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter);A.add_argument('project');A.add_argument('mode',choices=['stills','sheet','strip','video']);A.add_argument('times',nargs='*',type=float)
    A.add_argument('--size',default='1920x1080');A.add_argument('--fps',type=int,default=25);A.add_argument('--jobs',type=int,default=os.cpu_count());A.add_argument('--per',type=int,default=1);A.add_argument('--crf',type=int,default=17);A.add_argument('--budget',type=float,default=1e9);A.add_argument('--from',dest='a',type=float,default=0);A.add_argument('--to',dest='b',type=float);A.add_argument('--story',default='story.js');A.add_argument('--vo',default='vo.json')
    a=A.parse_args();T0=time.time();out=os.path.join(a.project,'out');os.makedirs(out,exist_ok=True);port=serve(a.project)
    with sync_playwright() as pw:
        full=a.size
        if a.mode in('sheet','strip'): w,h=map(int,a.size.split('x'));a.size=f'{w//3}x{h//3}'
        b,p=page(pw,port,a);info=p.evaluate('info')
        if a.mode=='stills':
            for t in a.times: open(f'{out}/still_{t:07.2f}.jpg','wb').write(grab(p,t));print(f'{out}/still_{t:07.2f}.jpg')
        elif a.mode in('sheet','strip'):
            T=[(s['start']+s['dur']*(k+.6)/a.per,f"{i} {s['id'] or ''} {s['start']:.1f}") for i,s in enumerate(info['shots']) for k in range(a.per)] if a.mode=='sheet' else [(a.times[0]+(a.times[1]-a.times[0])*i/11,f'{a.times[0]+(a.times[1]-a.times[0])*i/11:.2f}') for i in range(12)]
            import cv2,numpy as np
            I=[]
            for t,l in T:
                im=cv2.imdecode(np.frombuffer(grab(p,t),np.uint8),1);cv2.putText(im,l,(8,22),0,.6,(0,0,0),4);cv2.putText(im,l,(8,22),0,.6,(80,255,255),1);I.append(im)
            c=3 if a.mode=='sheet' else 4
            while len(I)%c: I.append(np.zeros_like(I[0]))
            for k in range(0,len(I),c*6):
                f=f'{out}/{a.mode}_{k//(c*6)}.jpg';J=I[k:k+c*6];cv2.imwrite(f,np.vstack([np.hstack(J[j:j+c]) for j in range(0,len(J),c)]),[1,86]);print(f)
        if a.mode=='video':
            F0=round(a.a*a.fps);F1=round((a.b or info['dur'])*a.fps);S=8*a.fps;eng=b''.join(open(os.path.join(KIT,'studio',f),'rb').read() for f in sorted(os.listdir(KIT+'/studio')));pc=out+'/pieces';os.makedirs(pc,exist_ok=True);allp=[]
            for k in range(F0//S,(F1-1)//S+1):
                f0=max(F0,k*S);f1=min(F1,(k+1)*S);h=hashlib.sha256(eng+p.evaluate(SIG,[f0/a.fps,f1/a.fps]).encode()+f'{a.size}{a.fps}{a.crf}'.encode()).hexdigest()[:12];allp.append((f0,f1,f'{pc}/{f0:06d}_{f1:06d}_{h}.mp4'))
        b.close()
    if a.mode=='video':
        from multiprocessing import Value
        a.jobsleft=[q for q in allp if not os.path.exists(q[2])];n=max(1,min(a.jobs,len(a.jobsleft)));print(f'{len(allp)} pieces, {len(a.jobsleft)} to render',flush=True)
        if a.jobsleft:
            todo=Value('i',0);ps=[Process(target=part,args=(port,a,i,todo,T0+a.budget)) for i in range(n)];[q.start() for q in ps];[q.join() for q in ps]
            if any(q.exitcode for q in ps): sys.exit('a render worker failed, finished pieces are kept')
        left=[q for q in allp if not os.path.exists(q[2])]
        if left: sys.exit(f'{len(left)} of {len(allp)} pieces left. Run the same command again to carry on.')
        open(pc+'/list.txt','w').write(''.join(f"file '{os.path.basename(q[2])}'\n" for q in allp));subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-i',pc+'/list.txt','-c','copy',out+'/picture.mp4'],check=True)
        keep={os.path.basename(q[2]) for q in allp}
        if not a.a and not a.b: [os.remove(f'{pc}/{f}') for f in os.listdir(pc) if f.endswith('.mp4') and f not in keep]
        print(out+'/picture.mp4')
if __name__=='__main__': main()
