#!/usr/bin/env node
// Builds the separate (never burned-in) .srt from the frame-accurate word timings. usage: node scripts/build-subtitles.mjs out/pitoler-bel.bn.srt
import fs from "node:fs";
const out = process.argv[2] ?? "subtitles/pitoler-bel.bn.srt";
const t = JSON.parse(fs.readFileSync("src/data/timing.json", "utf8"));
const MAXC = 38;
const cues = [];
for (const s of t.sentences) {
  let cur = [];
  const flush = () => { if (cur.length) { cues.push({ a: cur[0].s, b: cur.at(-1).e, text: cur.map((w) => w.w.replace("—", "— ")).join(" ") }); cur = []; } };
  for (const w of s.words) {
    const len = [...cur.map((x) => x.w).join(" "), ...(" " + w.w)].length;
    if (cur.length && len > MAXC * 2) flush();
    cur.push(w);
  }
  flush();
}
// min duration 0.9 s, no overlaps
for (let i = 0; i < cues.length; i++) {
  const next = cues[i + 1]?.a ?? t.durationSec;
  if (cues[i].b - cues[i].a < 0.9) cues[i].b = Math.min(cues[i].a + 0.9, next - 0.04);
  if (cues[i].b > next - 0.02) cues[i].b = next - 0.02;
}
const ts = (x) => { const ms = Math.round(x * 1000); const p = (n, l = 2) => String(n).padStart(l, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
const wrap = (s) => { if ([...s].length <= MAXC) return s; const w = s.split(" "); let a = ""; let i = 0; while (i < w.length && [...(a + " " + w[i])].length <= Math.ceil([...s].length / 2) + 4) a += (a ? " " : "") + w[i++]; return a + "\n" + w.slice(i).join(" "); };
fs.mkdirSync(out.split("/").slice(0, -1).join("/") || ".", { recursive: true });
fs.writeFileSync(out, cues.map((c, i) => `${i + 1}\n${ts(c.a)} --> ${ts(c.b)}\n${wrap(c.text)}\n`).join("\n"));
console.log(`wrote ${out}: ${cues.length} cues`);
