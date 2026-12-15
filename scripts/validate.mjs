#!/usr/bin/env node
// Project validation: required files, timing integrity, shot-list coverage/order, dialogue lookup, handheld share.
import fs from "node:fs";
import { SHOTS } from "../src/film/shots.ts";
import { SENT, cue, dlgRange, FILM_FRAMES, TIMING } from "../src/film/core.ts";
const errors = [], warns = [];
const need = ["src/data/timing.json", "src/data/envelope.json", "data/story.txt", "docs/storyboard.md", "docs/narration-beat-map.csv", "docs/reference-board.md", "src/film/index.ts", "README.md"];
for (const f of need) if (!fs.existsSync(f)) errors.push(`missing required file ${f}`);
for (let i = 1; i < SENT.length; i++) if (SENT[i].startFrame < SENT[i - 1].endFrame - 1) errors.push(`sentence ${i} starts before ${i - 1} ends`);
if (SENT.at(-1).endFrame > TIMING.durationFrames) errors.push("last sentence beyond audio");
const st = SHOTS.map((s) => cue(s.s));
if (st[0] !== 0) errors.push("first shot must start at frame 0");
st.forEach((f, i) => { if (i && f <= st[i - 1]) errors.push(`shot ${i + 1} not after shot ${i}`); if (f >= TIMING.durationFrames) errors.push(`shot ${i + 1} beyond narration`); });
SHOTS.forEach((s, i) => {
  const end = st[i + 1] ?? TIMING.durationFrames;
  for (const d of s.dlg ?? []) {
    try { const r = dlgRange(d); if (r.start < st[i] - 6 || r.end > end + 20) warns.push(`shot ${i + 1}: dialogue of sentence ${d.s} (${r.start}-${r.end}) outside shot ${st[i]}-${end}`); } catch { errors.push(`shot ${i + 1}: bad dialogue sentence ${d.s}`); }
  }
  for (const tr of s.cast ?? []) {
    let prev = -1;
    for (const k of tr.keys) { const t = cue(k.t); if (t < prev) errors.push(`shot ${i + 1} ${tr.id}: key times not increasing`); prev = t; }
    if (cue(tr.keys[0].t) > end) errors.push(`shot ${i + 1} ${tr.id}: starts after shot ends`);
    if (cue(tr.keys[0].t) < st[i] - 1) errors.push(`shot ${i + 1} ${tr.id}: key before shot start (visual before narration)`);
  }
  if (!s.note) errors.push(`shot ${i + 1} has no note`);
});
const hh = SHOTS.reduce((a, s, i) => a + ((s.hh ?? 0) > 0 ? (st[i + 1] ?? TIMING.durationFrames) - st[i] : 0), 0) / TIMING.durationFrames;
if (hh < 0.15 || hh > 0.27) warns.push(`handheld share ${(hh * 100).toFixed(1)} % outside 15-27 %`);
console.log(`shots ${SHOTS.length}, sentences ${SENT.length}, frames ${FILM_FRAMES}, handheld ${(hh * 100).toFixed(1)} %`);
warns.forEach((w) => console.log("WARN", w));
errors.forEach((e) => console.log("ERROR", e));
process.exit(errors.length ? 1 : 0);
