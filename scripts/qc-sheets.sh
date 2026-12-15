#!/usr/bin/env bash
# Renders one still per shot (scale 0.5) and builds contact sheets for human visual QC. Stills only — no video render.
set -euo pipefail
OUT=${1:-out/qc}; mkdir -p "$OUT"
FR=$(npx tsx -e 'import {SHOTS} from "./src/film/shots.ts"; import {cue} from "./src/film/core.ts"; const s=SHOTS.map(x=>cue(x.s)); console.log(s.map((f,i)=>f+Math.min(40,Math.floor(((s[i+1]??f+80)-f)/2))).join(","))')
SCALE=0.5 node scripts/stills.mjs "$OUT/stills" "$FR" Film >/dev/null
ls "$OUT"/stills/Film-*.png | split -l 12 - "$OUT/grp-"
n=0; for g in "$OUT"/grp-*; do n=$((n+1)); rows=(); i=0; files=($(cat "$g")); for ((k=0;k<${#files[@]};k+=3)); do convert "${files[@]:k:3}" +append "$OUT/row-$n-$k.png"; rows+=("$OUT/row-$n-$k.png"); done; convert "${rows[@]}" -append -resize 1800x "$OUT/sheet-$(printf %02d $n).jpg"; done
rm -f "$OUT"/row-*.png "$OUT"/grp-*; ls "$OUT"
