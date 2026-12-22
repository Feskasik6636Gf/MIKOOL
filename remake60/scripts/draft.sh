#!/bin/bash
# draft.sh "1 2 3 ..." per outdir [w] [spp] : low-res previews, 4 shots at a time
cd "$(dirname "$0")/.."; mkdir -p $3; for n in $1; do echo $n; done | xargs -P 4 -I{} sh -c "timeout -s KILL 100 blender -b -t 1 --python-exit-code 1 -P blend/render.py -- --shots {} --per $2 --w ${4:-384} --spp ${5:-2} --out $3 2>&1 | grep -E 'SHOT|Error|shots_|anim.py|render.py|actor.py|props.py|night.py|sunset.py' | head -6"
