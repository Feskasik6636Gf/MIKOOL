#!/bin/bash
# tools/long.sh <frames dir> <from> <to> <workers> [chunk=240] — the whole film in the background, in short runs; what is drawn already is left alone, so it can be started again at any time
cd "$(dirname "$0")/.."; D=$1; mkdir -p "$D"; C=${5:-240}
seq $2 $C $3 | xargs -P $4 -I{} bash -c 'a={}; b=$((a+'$C'-1)); [ $b -gt '$3' ] && b='$3'; L=""; for f in $(seq $a $b); do [ -s '"$D"'/$(printf %05d $f).jpg ] || L="$L,$f"; done; [ -z "$L" ] && exit 0; QUIET=1 node tools/render.mjs '"$D"' "${L#,}" 1 1 > '"$D"'/log_$a.txt 2>&1 || echo "FAIL $a" >> '"$D"'/fail.txt'
echo done >> "$D/done.txt"
