#!/bin/bash
# tools/fixfree.sh <chapter> — marks shots that do not start on a word with free:1, then writes shots_<ch>.json
cd "$(dirname "$0")/.."; for i in $(seq 25); do o=$(node tools/shots.mjs $1 2>&1 | head -4); e=$(echo "$o" | grep -oE 'no word at [0-9.]+' | grep -oE '[0-9.]+$'); [ -z "$e" ] && { echo "$o"; break; }; echo "free $e"; python3 - "$1" "$e" <<'P'
import re,sys
f=f'web/{sys.argv[1]}.js';e=float(sys.argv[2]);s=open(f).read()
x=[x for x in re.finditer(r"\[([0-9.]+),('[^']*:[a-z]+',[^{\[]*)\{",s) if abs(float(x[1])-e)<.001][0]
open(f,'w').write(s[:x.end()]+'free:1,'+s[x.end():])
P
done
