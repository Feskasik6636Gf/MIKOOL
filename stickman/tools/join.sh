#!/bin/bash
# tools/join.sh <folder with seg_AAAAA_BBBBB.mp4> <out.mp4> — puts the pieces in order, checks that no picture is missing and lays sound/mix.flac under them.
# Where two pieces cover the same pictures, the one in <folder>/fix, then <folder>/fix2, wins (a re-drawn shot): every piece is cut to what is still needed, exactly by picture.
set -e; D=$(realpath $1); O=$(realpath -m $2); cd "$(dirname "$0")/.."; T=${CUT:-$D/../cut}; mkdir -p $T; export CRF=${CRF:-20}; python3 - "$D" "$T" <<'P'
import sys,glob,re,os,subprocess
from concurrent.futures import ThreadPoolExecutor
D,T=sys.argv[1:];own={}
for lay in (glob.glob(D+'/seg_*.mp4'),glob.glob(D+'/fix/seg_*.mp4'),glob.glob(D+'/fix2/seg_*.mp4')):
    for f in sorted(lay):
        a,b=map(int,re.search(r'seg_(\d+)_(\d+)',f).groups())
        for i in range(a,b+1):own[i]=(f,a,b)
N=max(own)+1;miss=[i for i in range(N) if i not in own]
early=os.environ.get('EARLY')   # EARLY=1: only prepare the pieces that are here already
if miss and not early:sys.exit(f'missing pictures: {len(miss)}, first {miss[0]}, last {miss[-1]}')
runs=[];s=0
for i in range(1,N+1):
    if i==N or own.get(i)!=own.get(s):
        if s in own:runs.append((s,i-1,*own[s]))
        s=i
def cut(r):
    s,e,f,a,b=r;o=f"{T}/{s:05d}_{e:05d}_{os.environ['CRF']}_{os.path.getsize(f)}.mp4"   # already made pieces are kept, so a long join can be stopped and continued
    if not os.path.exists(o):subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f,'-vf',f'trim=start_frame={s-a}:end_frame={e-a+1},setpts=PTS-STARTPTS','-c:v','libx264','-preset','slow','-crf',os.environ['CRF'],'-g','30','-threads','2','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',o+'.part.mp4'],check=True);os.rename(o+'.part.mp4',o)
    return o
L=list(ThreadPoolExecutor(2).map(cut,runs));open(T+'/l.txt','w').write(''.join(f"file '{o}'\n" for o in L));print(len(runs),'pieces',N,'pictures')
P
[ -z "$EARLY" ] || exit 0
ffmpeg -nostdin -v error -y -f concat -safe 0 -i $T/l.txt -i sound/mix.flac -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart $O
ffprobe -v error -count_packets -show_entries stream=codec_name,width,height,r_frame_rate,nb_read_packets,duration -of csv=p=0 $O; ls -la $O
