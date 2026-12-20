#!/bin/bash
# usage: run_prev.sh "01 02 ..."   renders mid frame of each shot (preview)
B=/opt/blender/blender-5.3.1-linux-x64/blender
for n in $1; do
  echo "== s$n"; ST_SAMPLES=8 timeout 900 $B -b --factory-startup --python story/s$n.py -- still "${2:--}" preview 2>&1 | grep -E "Error|error|Traceback|File \"|STILL|DONE|Exception" | head -12
done
