#!/bin/bash
# tools/place.sh <new> <seg> — pieces that replace pictures already drawn go to <seg>/fix, the rest to <seg>
mkdir -p "$2/fix"; for f in "$1"/seg_*.mp4; do b=$(basename $f); A=$((10#$(echo $b|cut -d_ -f2))); r=$(readlink -f $f); if [ $A -ge 996 ] && [ $A -lt 13646 ]; then ln -sf $r "$2/fix/$b"; else ln -sf $r "$2/$b"; fi; done
