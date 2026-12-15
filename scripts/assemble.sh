#!/usr/bin/env bash
# Concatenate the deterministic chunks in order, mux the mixed audio, copy deliverables. usage: assemble.sh <chunk dir> <mix.wav> <outdir>
set -euo pipefail
CH=$1; MIX=$2; OUT=$3; mkdir -p "$OUT"
ls "$CH"/chunk-*.mp4 | sort | sed "s|^|file '$PWD/|; s|$|'|" > "$OUT/list.txt"
ffmpeg -y -f concat -safe 0 -i "$OUT/list.txt" -c copy "$OUT/video-only.mp4"
ffmpeg -y -i "$OUT/video-only.mp4" -i "$MIX" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$OUT/amagolpo-pitoler-bel.mp4"
rm -f "$OUT/video-only.mp4" "$OUT/list.txt"
