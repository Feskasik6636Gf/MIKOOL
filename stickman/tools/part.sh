#!/bin/bash
# tools/part.sh <frames file> <from> <count> [cols] [w] — two quick looks side by side: frames from..from+count
F=($(cat $1)); j(){ local IFS=,; echo "$*"; }; h=$(( $3/2 )); export SS=${SS:-.33}
rm -rf out/x1 out/x2 out/x; for k in 0 1; do (tools/look.sh x$((k+1)) $(j ${F[@]:$(($2+k*h)):$h}) 4 480 2>&1 | grep -v "REACH\|Traceback" | cut -c1-300 | head -12) & done; wait; mkdir out/x; cp out/x1/*.jpg out/x2/*.jpg out/x/; python3 tools/sheet.py out/x out/x.jpg ${4:-5} ${5:-400}
