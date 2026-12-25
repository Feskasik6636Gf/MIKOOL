#!/bin/bash
# tools/view.sh <out.jpg> <cols> "<look query>"... — several stills of empty places on one sheet (960x540 each)
cd "$(dirname "$0")/.."; O=$1; C=$2; shift 2; A=(); i=0; rm -rf out/vw; mkdir -p out/vw; for q in "$@"; do A+=("out/vw/$(printf %02d $i).png" "m=look&w=960&h=540&$q"); i=$((i+1)); done
timeout 170 node tools/shot.mjs "${A[@]}"; python3 - $O $C <<'P'
import sys,glob
from PIL import Image
f=sorted(glob.glob('out/vw/*.png'));c=int(sys.argv[2]);W=Image.new('RGB',(960*c,540*-(-len(f)//c)))
for i,p in enumerate(f):W.paste(Image.open(p).convert('RGB'),(i%c*960,i//c*540))
W.save(sys.argv[1])
P
