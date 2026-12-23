"""Film from the rendered frames and any sound.
python3 scripts/assemble.py                      settings from project.json
python3 scripts/assemble.py --audio my_voice.wav my own voice-over instead (remembered in project.json with --save)
python3 scripts/assemble.py --side               also side_by_side.mp4: my render left, the reference right
The picture lasts exactly as long as the sound: a longer sound holds the last frame, a shorter one cuts."""
import argparse,json,os,subprocess,glob,re
os.environ.pop('PWD',None); ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT); C=json.load(open('project.json'))
a=argparse.ArgumentParser(); [a.add_argument('--'+k) for k in('audio','frames','name','reference','out')]; a.add_argument('--side',action='store_true'); a.add_argument('--save',action='store_true'); a.add_argument('--preview',action='store_true'); A=a.parse_args()
for k in('audio','frames','name','reference','out'):
    if getattr(A,k): C[k]=getattr(A,k)
if A.save: json.dump(C,open('project.json','w'),indent=1)
run=lambda *c:subprocess.run(['ffmpeg','-y','-v','error',*map(str,c)],check=True)
probe=lambda p,e:subprocess.run(['ffprobe','-v','error','-show_entries',e,'-of','csv=p=0',p],capture_output=True,text=True,check=True).stdout.strip()
if not os.path.exists(C['audio']): raise SystemExit(f"no sound file {C['audio']}: put your voice-over there or pass --audio")
F=sorted(int(re.findall(r'(\d+)\.png$',p)[0]) for p in glob.glob(C['frames']+'/f_*.png'))
if not F: raise SystemExit(f"no frames in {C['frames']}")
miss=sorted(set(range(1,F[-1]+1))-set(F))
if miss: raise SystemExit(f'{len(miss)} frames missing, first {miss[:10]}')
sr=int(probe(C['audio'],'stream=sample_rate').split('\n')[0]); fps=C['fps']; dur=float(probe(C['audio'],'format=duration')); N=round(dur*fps); os.makedirs(C['out'],exist_ok=True); o=f"{C['out']}/{C['name']}.mp4"
v=f"tpad=stop_mode=clone:stop={max(0,N-len(F))},trim=end_frame={N},setpts=PTS-STARTPTS,scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p"
run('-framerate',fps,'-i',C['frames']+'/f_%04d.png','-i',C['audio'],'-filter_complex',f"[0:v]{v}[v];[1:a]apad,atrim=end_sample={round(N*sr/fps)}[a]",'-map','[v]','-map','[a]','-r',fps,'-c:v','libx264','-preset','slow','-crf',C['crf'],'-profile:v','high','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:a','aac','-b:a','256k','-movflags','+faststart',o)
print(o,'frames',probe(o,'stream=nb_frames').split()[0],'length',probe(o,'format=duration'),'sound',round(dur,4),f'{os.path.getsize(o)/1e6:.1f} MB')
if A.preview:
    p=o.replace('.mp4','_preview.mp4'); run('-i',o,'-vf','scale=1280:-2','-c:v','libx264','-preset','slow','-crf',25,'-c:a','aac','-b:a','160k','-movflags','+faststart',p); print(p,f'{os.path.getsize(p)/1e6:.1f} MB')
if A.side:
    p=f"{C['out']}/side_by_side.mp4"; run('-i',o,'-i',C['reference'],'-filter_complex',"[0:v]scale=960:540[l];[1:v]fps=30,scale=960:540[r];[l][r]hstack=shortest=1,format=yuv420p[v]",'-map','[v]','-map','0:a','-c:v','libx264','-preset','slow','-crf',18,'-c:a','copy','-movflags','+faststart',p); print(p,f'{os.path.getsize(p)/1e6:.1f} MB')
