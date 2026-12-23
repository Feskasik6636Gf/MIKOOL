#!/bin/bash
# tools/ci.sh [n] [run] — state of the newest stickman run (checks n times, 10 s apart); finished pieces go to $PARTS
R=repos/feskasik6636gf/mikool/actions; I=${2:-$(gh api "$R/workflows/stickman.yml/runs?per_page=1" -q '.workflow_runs[0].id')}; P=${PARTS:-/tmp/claude-0/s/808245980558/scratchpad/parts}; mkdir -p $P
for i in $(seq ${1:-1}); do S=$(gh api $R/runs/$I -q '"\(.status) \(.conclusion)"'); [[ $S == completed* ]] && break; sleep 10; done
echo "$I $S"; gh api "$R/runs/$I/jobs?per_page=20" -q '.jobs[]|"\(.name) \(.status) \(.conclusion)"' | sort | uniq -c | sort -rn | cut -c1-60
if [[ $S == completed* ]]; then gh api "$R/runs/$I/artifacts?per_page=50" -q '.artifacts[]|"\(.id) \(.name)"' | while read A N; do [ -f $P/.$A ] && continue; gh api $R/artifacts/$A/zip > $P/$A.zip && mkdir -p $P/$N-$I && unzip -oq $P/$A.zip -d $P/$N-$I && rm $P/$A.zip && touch $P/.$A; done; find $P -name '*.mp4' | wc -l; fi
