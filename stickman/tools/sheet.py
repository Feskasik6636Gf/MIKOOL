# python3 tools/sheet.py <frames dir> <out.jpg> [cols] [width]   — numbered contact sheet
import sys,glob,os
from PIL import Image,ImageDraw
d,o=sys.argv[1:3];c=int((sys.argv+[3])[3]) if len(sys.argv)>3 else 3;w=int(sys.argv[4]) if len(sys.argv)>4 else 640
F=sorted(glob.glob(d+'/*.jpg'));h=w*9//16;S=Image.new('RGB',(c*w,-(-len(F)//c)*h))
for i,f in enumerate(F):
    m=Image.open(f).resize((w,h),Image.LANCZOS);ImageDraw.Draw(m).text((6,4),os.path.basename(f)[:-4],fill='red',font_size=22);S.paste(m,(i%c*w,i//c*h))
S.save(o,quality=88)
