#!/bin/bash
# tools/quick.sh <name> <from s> <to s> [cols] — one small picture from the middle of every shot between two times
cd "$(dirname "$0")/.."; set -e; F=$(node -e "
const S=JSON.parse(require('fs').readFileSync('${SJ:-out/shots.json}')).shots;const a=$2,b=$3;const L=[];for(const s of S)if(s.t1>a&&s.t0<b){const d=s.t1-s.t0;L.push(Math.round((s.t0+d*(${P:-.6}))*30));}console.log(L.join())")
rm -rf "out/$1"; timeout 280 node tools/render.mjs "out/$1" "$F" ${SS:-.5} 4 | sort | uniq | head -40
python3 - "$1" "${4:-5}" <<'P'
import sys,glob
from PIL import Image,ImageDraw
n,c=sys.argv[1],int(sys.argv[2]);f=sorted(glob.glob(f'out/{n}/*.jpg'));w=400;h=225
W=Image.new('RGB',(w*c,h*-(-len(f)//c)))
for i,p in enumerate(f):
    m=Image.open(p).resize((w,h));ImageDraw.Draw(m).text((4,2),p[-9:-4]+f' {int(p[-9:-4])/30:.1f}',fill='red',stroke_width=2,stroke_fill='white');W.paste(m,(i%c*w,i//c*h))
W.save(f'out/{n}.jpg',quality=86);print(len(f))
P
