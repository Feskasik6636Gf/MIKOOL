set -e
node tools/build_chars.mjs $@
(timeout 115 node tools/shot.mjs sheet 'p=hero&k=2' out/hero.png & timeout 115 node tools/shot.mjs sheet 'p=cast&k=2' out/cast.png & wait) | grep -E 'ERR|PE|ERROR|GRIP|WebGL:' || true
