#!/bin/bash
# tools/list.sh <P> <t1,t2,...> — one picture of each shot that holds a given second (P = place within the shot), in out/m.jpg
cd "$(dirname "$0")/.."; node tools/shots.mjs $CH | tail -1; rm -rf out/a; F=$(node -e "const S=JSON.parse(require('fs').readFileSync('out/shots.json')).shots;console.log([...new Set('$2'.split(',').map(w=>{const s=S.find(x=>x.t0<=+w&&+w<x.t1)||S.at(-1);return Math.round((s.t0+(s.t1-s.t0)*$1)*30)}))].sort((a,b)=>a-b).join())")
timeout 200 node tools/render.mjs out/a $F ${SS:-.4} 4 | sort -u | cut -c1-200 | tail -12
python3 -c "
import glob
from PIL import Image,ImageDraw
g=sorted(glob.glob('out/a/*.jpg'));c=min(${C:-6},len(g));W=Image.new('RGB',(400*c,225*-(-len(g)//c)))
for i,p in enumerate(g):
    m=Image.open(p).resize((400,225));ImageDraw.Draw(m).text((4,2),f'{int(p[-9:-4])/30:.1f}',fill='red',stroke_width=2,stroke_fill='white');W.paste(m,(i%c*400,i//c*225))
W.save('out/m.jpg')"
