"""Rendert Teil I von N eines Projekts, zwei Hälften gleichzeitig: part.py PROJEKT I N ZIELORDNER [GRÖSSE]"""
import argparse,os,shutil,subprocess,sys
K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','skill','scripts');sys.path.insert(0,K);import render
from playwright.sync_api import sync_playwright
P,I,N,OUT=sys.argv[1].rstrip('/'),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4];SIZE=sys.argv[5] if len(sys.argv)>5 else '1920x1080'
with sync_playwright() as pw:
    b,p=render.page(pw,render.serve(P),argparse.Namespace(project=P,size='64x36',story='story.js',vo='vo.json'));F=round(p.evaluate('info.dur')*25);b.close()
os.makedirs(OUT,exist_ok=True);cut=[round(F*(2*I+j)/(2*N)) for j in range(3)];run=[]
for j in range(2):
    d=f'{P}__{I}_{j}';shutil.copytree(P,d,ignore=shutil.ignore_patterns('out'),dirs_exist_ok=True)
    run.append((d,j,subprocess.Popen([sys.executable,K+'/render.py',d,'video','--size',SIZE,'--from',str(cut[j]/25),'--to',str(cut[j+1]/25)])))
bad=[j for d,j,q in run if q.wait()]
if bad: sys.exit(f'Teil {I}: Hälfte {bad} fehlgeschlagen')
for d,j,_ in run: shutil.copy(d+'/out/picture.mp4',f'{OUT}/seg_{I:03d}_{j}.mp4');shutil.rmtree(d)
print('Bilder',cut)
