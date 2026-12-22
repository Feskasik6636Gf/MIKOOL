#!/bin/bash
# quick look: scripts/check.sh OUT_DIR WIDTH frames...   renders, applies the 2-D stage into OUT_DIR/x
O=$1; W=$2; shift 2; rm -rf $O; mkdir -p $O/x
python3 - "$@" > $O/groups.txt <<'P'
import sys,json
ST=json.load(open('blend/shots.json')); G={}
for f in map(int,sys.argv[1:]): G.setdefault(next(i for i,(a,b) in enumerate(ST,1) if a<=f<=b),[]).append(f)
for n,F in G.items(): print(','.join(map(str,F)))
P
xargs -P 4 -I{} sh -c "blender -b -t 1 -P blend/render.py -- --frames {} --w $W --spp ${SPP:-3} --out $O 2>&1 | grep -E 'Error|line '" < $O/groups.txt
python3 scripts/fx.py $O $O/x
