#!/bin/bash
# tools/part.sh <chapter> <from s> <to s> <name> — draft sheet of a part of a chapter (needs shots_<ch>.json), 2 workers
cd "$(dirname "$0")/.."; sed 's/} 4 | sort/} 2 | sort/;s/timeout 280/timeout 900/' tools/quick.sh > out/q2_$4.sh; sed -i "s#\$(dirname \"\$0\")/..#$PWD#" out/q2_$4.sh; SJ=out/shots_$1.json CH=$1 SS=${SS:-.35} bash out/q2_$4.sh $4 $2 $3 ${5:-6} > out/$4.log 2>&1
