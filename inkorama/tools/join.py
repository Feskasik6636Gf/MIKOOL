"""Fügt alle seg_*.mp4 zusammen und prüft die Bildzahl: join.py PROJEKT SEGMENTORDNER"""
import argparse,glob,os,subprocess,sys
K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','skill','scripts');sys.path.insert(0,K);import render
from playwright.sync_api import sync_playwright
P,D=sys.argv[1],sys.argv[2]
with sync_playwright() as pw:
    b,p=render.page(pw,render.serve(P),argparse.Namespace(project=P,size='64x36',story='story.js',vo='vo.json'));F=round(p.evaluate('info.dur')*25);b.close()
S=sorted(glob.glob(D+'/seg_*.mp4'));open(D+'/list.txt','w').write(''.join(f"file '{os.path.basename(s)}'\n" for s in S));os.makedirs(P+'/out',exist_ok=True)
subprocess.run(['ffmpeg','-nostdin','-y','-v','error','-f','concat','-i',D+'/list.txt','-c','copy',P+'/out/picture.mp4'],check=True)
n=int(subprocess.run(['ffprobe','-v','error','-count_packets','-select_streams','v','-show_entries','stream=nb_read_packets','-of','csv=p=0',P+'/out/picture.mp4'],capture_output=True,text=True,check=True).stdout.strip().strip(','))
print(len(S),'Teile,',n,'von',F,'Bildern')
if n!=F: sys.exit('Bildzahl stimmt nicht')
