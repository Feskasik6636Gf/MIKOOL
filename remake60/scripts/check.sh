#!/bin/bash
# scripts/arena.sh "shots" per DIR sheet.png [w] : draft + effects + comparison sheet
cd "$(dirname "$0")/.."; rm -rf $3 $3x; scripts/draft.sh "$1" $2 $3 384 2 | grep -v SHOT; python3 scripts/fx.py $3 $3x | grep -v "fx frames"; python3 scripts/qa.py $3x $(echo $1 | awk '{print $1"-"$NF}') $4 ${5:-460}
