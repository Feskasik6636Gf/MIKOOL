#!/bin/bash
# tools/two.sh <from> <mid> <to> [cols] — two contact sheets at once, joined into out/m.jpg
cd "$(dirname "$0")/.."; rm -f out/_1.jpg out/_2.jpg; node tools/shots.mjs $CH 2>&1 | cut -c1-300 | tail -3
(tools/quick.sh _1 $1 $2 ${4:-8} & tools/quick.sh _2 $2 $3 ${4:-8} & wait) 2>&1 | cut -c1-160 | tail -${N:-30}
python3 -c "
from PIL import Image
I=[Image.open(f'out/_{n}.jpg') for n in (1,2) if __import__('os').path.exists(f'out/_{n}.jpg')]
I=(I*2)[:2] if len(I)<2 else I
W=Image.new('RGB',(I[0].width,I[0].height+I[1].height));W.paste(I[0],(0,0));W.paste(I[1],(0,I[0].height));W.save('out/m.jpg',quality=84)"
