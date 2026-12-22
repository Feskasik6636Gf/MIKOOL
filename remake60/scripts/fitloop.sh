#!/bin/bash
# fitloop.sh "shots" rounds : draft -> compare boxes -> correct camera
cd "$(dirname "$0")/.."; for i in $(seq $2); do rm -rf render/fit; scripts/draft.sh "$1" 4 render/fit 256 1 | grep -v SHOT; for n in $1; do python3 scripts/fit.py render/fit $n .9 $3; done; done
