cd /home/user/MIKOOL/stickman; mkdir -p out/sh; rm -f out/sh/*.jpg; timeout 110 node tools/render.mjs sheet=${2:-1} ${1:+shots=$1} w=${3:-960} out=out/sh jobs=4 2>&1 | cut -c1-500 | head -30
