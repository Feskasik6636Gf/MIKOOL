"""qa.py DIR shots out.png [w]: reference row above, my row below, for every rendered frame"""
import sys,glob,json,os
from PIL import Image,ImageDraw
D,sh,out=sys.argv[1:4]; w=int(sys.argv[4]) if len(sys.argv)>4 else 330; h=w*9//16; ST=json.load(open('blend/shots.json')); a,b=(sh.split('-')+[sh])[:2]; rows=[]
for n in range(int(a),int(b)+1):
    F=[f for f in range(ST[n-1][0],ST[n-1][1]+1) if os.path.exists(f'{D}/f_{f:04d}.png')]; F and rows.append((n,F))
C=max(len(F) for _,F in rows); I=Image.new('RGB',(C*w,len(rows)*(2*h+4)),(255,255,255))
for i,(n,F) in enumerate(rows):
    for j,f in enumerate(F):
        for k,p in enumerate((f'frames/f_{f:04d}.png',(f'{D}/p_{f:04d}.png' if os.path.exists(f'{D}/p_{f:04d}.png') else f'{D}/f_{f:04d}.png'))): I.paste(Image.open(p).convert('RGB').resize((w,h),Image.LANCZOS),(j*w,i*(2*h+4)+k*h))
        ImageDraw.Draw(I).text((j*w+3,i*(2*h+4)+2),f'{n}:{f}',fill=(255,255,0))
I.save(out)
