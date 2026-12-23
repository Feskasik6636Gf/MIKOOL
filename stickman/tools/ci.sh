#!/bin/bash
# tools/ci.sh — state of the newest stickman run; once it is done, fetch film.mp4 to out/
R=repos/feskasik6636gf/mikool/actions; I=$(gh api "$R/workflows/stickman.yml/runs?per_page=1" -q '.workflow_runs[0].id')
for i in $(seq ${1:-1}); do S=$(gh api $R/runs/$I -q '"\(.status) \(.conclusion)"'); [[ $S == completed* ]] && break; sleep 10; done
echo "$I $S"; gh api "$R/runs/$I/jobs?per_page=20" -q '.jobs[]|"\(.name) \(.status) \(.conclusion) \([.steps[]|select(.status=="in_progress")|.name])"'
[[ $S == "completed success" ]] && { A=$(gh api $R/runs/$I/artifacts -q '.artifacts[]|select(.name=="film")|.id'); gh api $R/artifacts/$A/zip > out/film.zip && unzip -oq out/film.zip -d out && ls -la out/film.mp4; }
