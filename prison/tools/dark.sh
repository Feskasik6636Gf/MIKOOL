#!/bin/bash
# tools/dark.sh <folder> — black pictures in finished pieces
ls "$1"/seg_*.mp4 | xargs -P4 -I{} sh -c 'r=$(ffmpeg -nostdin -hide_banner -threads 1 -i {} -vf "scale=160:-1,blackdetect=d=0.03:pic_th=.98:pix_th=.03" -an -f null - 2>&1 | grep -o "black_start:[0-9.]* black_end:[0-9.]*" | tr "\n" " "); echo "$(basename {}) $r"' | grep black_start | sort; echo "dark: done"
