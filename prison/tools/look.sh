#!/bin/bash
# tools/look.sh <name> <frames> [cols] [w] — quick look at a few frames
rm -rf out/$1; timeout 110 node tools/render.mjs out/$1 $2 ${SS:-.5} 4 | sort | uniq; python3 tools/sheet.py out/$1 out/$1.jpg ${3:-4} ${4:-640}
