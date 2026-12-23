#!/usr/bin/env bash
# One-time setup. Usage: bash setup.sh [--listen]
#   --listen  also fetch the Parakeet speech model for timing a real recording (490 MB, 25 languages)
set -e
K="$(cd "$(dirname "$0")/.." && pwd)"; M="${INKORAMA_MODELS:-$HOME/.cache/inkorama}"; mkdir -p "$M"
command -v ffmpeg >/dev/null || { echo "ffmpeg is missing: install it first"; exit 1; }
if [ ! -d "$M/node_modules/three/build" ] || [ ! -d "$M/node_modules/@fontsource/poppins" ]; then (cd "$M" && { [ -f package.json ] || npm init -y >/dev/null; } && npm i three@0.188.0 @fontsource/poppins@5.3.1 --no-audit --no-fund); fi
python3 -c "import playwright" 2>/dev/null || pip install --break-system-packages -q playwright
python3 -c "import numpy,soundfile,scipy,cv2" 2>/dev/null || pip install --break-system-packages -q numpy soundfile scipy opencv-python-headless
command -v google-chrome >/dev/null || command -v chromium >/dev/null || python3 -m playwright install chromium
get(){ [ -e "$M/$2" ] && return; curl -fSL -o "$M/x.tar.bz2" "https://github.com/k2-fsa/sherpa-onnx/releases/download/$1/$2.tar.bz2"; tar xf "$M/x.tar.bz2" -C "$M"; rm "$M/x.tar.bz2"; }
for a in "$@"; do python3 -c "import sherpa_onnx" 2>/dev/null || pip install --break-system-packages -q sherpa-onnx
  case $a in --listen) get asr-models sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8;; esac; done
echo "ready (kit: $K, models: $M)"
