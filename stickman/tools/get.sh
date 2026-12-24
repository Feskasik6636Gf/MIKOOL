#!/bin/bash
# tools/get.sh <run> <parts folder> <folder for links> — takes the finished pieces of a run (even while others are still drawing), checks their length and links them
set -e; R=repos/feskasik6636gf/mikool/actions; I=${1:?}; P=${2:?}; L=${3:?}; mkdir -p "$P" "$L"
gh api "$R/runs/$I/artifacts?per_page=50" -q '.artifacts[]|"\(.id) \(.name)"' | while read A N; do [ -f "$P/.$A" ] && continue; gh api $R/artifacts/$A/zip > "$P/$A.zip"; mkdir -p "$P/$N-$I"; unzip -oq "$P/$A.zip" -d "$P/$N-$I"; touch "$P/.$A"; done
for f in "$P"/*-$I/seg_*.mp4; do b=$(basename $f .mp4); A=$((10#$(echo $b|cut -d_ -f2))); B=$((10#$(echo $b|cut -d_ -f3))); n=$(ffprobe -v error -count_packets -show_entries stream=nb_read_packets -of csv=p=0 $f); if [ "$n" = $((B-A+1)) ]; then ln -sf $f "$L/$b.mp4"; echo $b; else echo "BAD $b: $n"; fi; done
