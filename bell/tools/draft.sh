#!/bin/bash
# tools/draft.sh <chapter> <from s> <to s> — shots.json for one chapter, then a sheet with a picture of every shot
cd "$(dirname "$0")/.."; node tools/shots.mjs "$1" && SJ=out/shots_$1.json CH=$1 SS=${SS:-.35} tools/quick.sh d_$1 $2 $3 ${4:-6}
