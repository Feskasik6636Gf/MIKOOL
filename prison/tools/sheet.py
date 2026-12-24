"""tools/sheet.py <shots.json> <folder with seg_*.mp4> <first frame> <last frame> <out prefix> — two pictures from the middle part of every finished shot, 30 to a sheet"""
import sys,json,math,glob,re,subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw
import io
J,D,A,B,O=sys.argv[1:];A,B=int(A),int(B);S=json.load(open(J))['shots'];seg=[(*map(int,re.search(r'seg_(\d+)_(\d+)',f).groups()),f) for f in glob.glob(D+'/seg_*.mp4')]
F=[]
for s in S:
    a,b=math.ceil(s['t0']*30-1e-6),math.ceil(s['t1']*30-1e-6)-1
    if b<A or a>B:continue
    F+=[a+(b-a)//4,b-2]
def g(f):
    c=[x for x in seg if x[0]<=f<=x[1]]
    if not c:return None
    a,_,p=c[0];d=subprocess.run(['ffmpeg','-nostdin','-v','error','-ss',f'{(f-a+.2)/30:.4f}','-i',p,'-frames:v','1','-vf','scale=330:-1','-f','image2pipe','-c:v','ppm','-'],capture_output=True).stdout
    if not d:return None
    i=Image.open(io.BytesIO(d)).convert('RGB');ImageDraw.Draw(i).text((4,2),str(f),fill='red');return i
im=[i for i in ThreadPoolExecutor(4).map(g,F) if i]
for k in range(0,len(im),30):
    W=Image.new('RGB',(1980,930))
    for j,i in enumerate(im[k:k+30]):W.paste(i,(j%6*330,j//6*186))
    W.save(f'{O}{k//30}.jpg',quality=88)
print(len(im),'pictures')
