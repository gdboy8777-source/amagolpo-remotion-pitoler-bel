#!/usr/bin/env node
/**
 * AmaGolpo — narration analysis.
 *
 * Input : narration WAV (master timeline) + data/story.txt (exact script)
 * Output: src/data/timing.json          sentence + word timings (seconds and frames)
 *         src/data/envelope.json        per-frame (30 fps) loudness 0..255 → drives lip-sync
 *         docs/alignment-report.md      alignment diagnostics (pauses, cost, outliers)
 *
 * Method (no ASR model needed, fully deterministic):
 *  1. 10 ms RMS envelope → adaptive speech/silence threshold → list of pauses.
 *  2. Script is split into sentences (। ? !). Each sentence gets an expected duration
 *     from its grapheme weight × global speaking rate.
 *  3. Dynamic programming picks, for every sentence boundary, one of the detected pauses so that
 *     every sentence's measured speech time is as close as possible to its expected duration and
 *     boundaries prefer long pauses. Paragraph / section breaks are rewarded for very long pauses.
 *  4. Words inside a sentence are placed on the sentence's "speech-only" time axis (internal pauses
 *     removed) proportionally to their grapheme weight, then mapped back to real time.
 */
import fs from "node:fs";

const wavPath = process.argv[2] ?? "public/audio/narration.wav";
const storyPath = process.argv[3] ?? "data/story.txt";
const FPS = 30;

// ---------- WAV ----------
function readWav(p) {
  const b = fs.readFileSync(p);
  let o = 12, fmt = null, data = null;
  while (o < b.length - 8) {
    const id = b.toString("ascii", o, o + 4);
    const sz = b.readUInt32LE(o + 4);
    if (id === "fmt ") fmt = { ch: b.readUInt16LE(o + 10), sr: b.readUInt32LE(o + 12), bits: b.readUInt16LE(o + 22) };
    if (id === "data") { data = b.subarray(o + 8, Math.min(b.length, o + 8 + sz)); break; }
    o += 8 + sz + (sz & 1);
  }
  if (!fmt || !data || fmt.bits !== 16) throw new Error("Expected 16-bit PCM WAV");
  const n = Math.floor(data.length / 2 / fmt.ch);
  const s = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let v = 0;
    for (let c = 0; c < fmt.ch; c++) v += data.readInt16LE((i * fmt.ch + c) * 2);
    s[i] = v / fmt.ch / 32768;
  }
  return { sr: fmt.sr, samples: s };
}

const { sr, samples } = readWav(wavPath);
const duration = samples.length / sr;

// ---------- envelope ----------
const WIN = Math.round(sr * 0.01);
const nWin = Math.floor(samples.length / WIN);
const rms = new Float32Array(nWin);
for (let w = 0; w < nWin; w++) {
  let a = 0;
  for (let i = 0; i < WIN; i++) { const v = samples[w * WIN + i]; a += v * v; }
  rms[w] = Math.sqrt(a / WIN);
}
const sorted = [...rms].sort((a, b) => a - b);
const p95 = sorted[Math.floor(sorted.length * 0.95)];
const floor = sorted[Math.floor(sorted.length * 0.05)];
const thr = Math.max(floor * 3, p95 * 0.035);

// smoothed activity (close <40 ms dips)
const active = new Uint8Array(nWin);
for (let w = 0; w < nWin; w++) active[w] = rms[w] > thr ? 1 : 0;
// pauses ≥ 120 ms
const pauses = [];
{
  let s = -1;
  for (let w = 0; w <= nWin; w++) {
    const a = w < nWin ? active[w] : 1;
    if (!a && s < 0) s = w;
    if (a && s >= 0) {
      const dur = (w - s) * 0.01;
      if (dur >= 0.12) pauses.push({ start: s * 0.01, end: w * 0.01, dur });
      s = -1;
    }
  }
}
const firstOnset = (() => { for (let w = 0; w < nWin; w++) if (active[w]) return w * 0.01; return 0; })();
const lastOffset = (() => { for (let w = nWin - 1; w >= 0; w--) if (active[w]) return (w + 1) * 0.01; return duration; })();
// drop leading/trailing silences from the pause list
const inner = pauses.filter((p) => p.start > firstOnset + 0.05 && p.end < lastOffset - 0.05);

// ---------- script ----------
const raw = fs.readFileSync(storyPath, "utf8").replace(/\r/g, "");
const sentences = [];
let section = 0, para = 0;
for (const line of raw.split("\n")) {
  const t = line.trim();
  if (!t) continue;
  if (/^[—-]{3,}$/.test(t)) { section++; para++; continue; }
  const parts = t.match(/[^।?!]+[।?!]*/g) ?? [t];
  parts.map((s) => s.trim()).filter(Boolean).forEach((s, k, arr) => {
    sentences.push({ text: s, section, para, lastInPara: k === arr.length - 1, firstInPara: k === 0 });
  });
  para++;
}
const graphemeWeight = (s) => {
  let w = 0;
  for (const ch of s.replace(/[\s।?!,—\-"“”‘’'|.]/g, "")) {
    if (/[\u09BE-\u09CC\u09CD\u09D7\u0981-\u0983\u09BC]/.test(ch)) continue; // vowel signs/virama/nukta add no syllable weight
    w += 1;
  }
  // syllable-ish: vowel signs add small weight
  const signs = (s.match(/[\u09BE-\u09CC]/g) ?? []).length;
  return w + signs * 0.35;
};
sentences.forEach((s, i) => { s.i = i; s.weight = graphemeWeight(s.text); });
const totalW = sentences.reduce((a, s) => a + s.weight, 0);
const speechTime = (lastOffset - firstOnset) - inner.reduce((a, p) => a + p.dur, 0);
// rate (seconds per weight) estimated on speech only, then re-estimated after DP
let rate = speechTime / totalW;

// ---------- DP over pauses ----------
const P = inner.length;
const N = sentences.length;
const speechBetween = (aPause, bPause) => {
  // speech time from end of pause a (or onset) to start of pause b (or offset) minus inner pauses < 0.45 s that are commas
  const t0 = aPause < 0 ? firstOnset : inner[aPause].end;
  const t1 = bPause >= P ? lastOffset : inner[bPause].start;
  return { t0, t1 };
};
const INF = 1e18;
function runDP(rate) {
  const dp = Array.from({ length: N }, () => new Float64Array(P + 1).fill(INF));
  const bk = Array.from({ length: N }, () => new Int32Array(P + 1).fill(-2));
  const MAXSKIP = 14;
  for (let i = 0; i < N; i++) {
    const sn = sentences[i];
    const expect = sn.weight * rate;
    const lastS = i === N - 1;
    for (let j = 0; j <= P; j++) {
      if (lastS && j !== P) continue;
      if (!lastS && j === P) continue;
      const bp = lastS ? null : inner[j];
      // reward for boundary at this pause
      let bcost = 0;
      if (bp) {
        const want = sn.lastInPara ? (sn.para !== sentences[i + 1]?.para && sentences[i + 1]?.section !== sn.section ? 1.3 : 0.75) : 0.42;
        bcost = 2.2 * Math.max(0, want - bp.dur) + (sn.lastInPara ? 0 : 0.0);
      }
      const from = i === 0 ? [-1] : null;
      if (i === 0) {
        const { t0, t1 } = speechBetween(-1, j);
        const skipped = inner.slice(0, j).reduce((a, p) => a + p.dur, 0);
        const act = t1 - t0 - skipped;
        const r = Math.log(Math.max(act, 0.05) / expect);
        const sk = inner.slice(0, j).reduce((a, p) => a + 3 * Math.max(0, p.dur - 0.5), 0);
        dp[0][j] = r * r * 4 + sk + bcost;
        bk[0][j] = -1;
      } else {
        for (let jp = Math.max(0, j - MAXSKIP - 1); jp < j || (lastS && jp < P); jp++) {
          if (dp[i - 1][jp] >= INF) continue;
          const { t0, t1 } = speechBetween(jp, j);
          if (t1 <= t0) continue;
          let skipped = 0, sk = 0;
          for (let q = jp + 1; q < j; q++) { skipped += inner[q].dur; sk += 3 * Math.max(0, inner[q].dur - 0.5); }
          const act = t1 - t0 - skipped;
          if (act < 0.12) continue;
          const r = Math.log(act / expect);
          const c = dp[i - 1][jp] + r * r * 4 + sk + bcost;
          if (c < dp[i][j]) { dp[i][j] = c; bk[i][j] = jp; }
        }
      }
    }
  }
  const path = new Array(N);
  let j = P;
  for (let i = N - 1; i >= 0; i--) { path[i] = j; j = bk[i][j]; }
  return { path, cost: dp[N - 1][P] };
}
let { path, cost } = runDP(rate);
// refine rate from the first solution and re-run once
{
  let spoken = 0;
  for (let i = 0; i < N; i++) {
    const a = i === 0 ? -1 : path[i - 1];
    const { t0, t1 } = speechBetween(a, path[i]);
    let skipped = 0;
    for (let q = a + 1; q < path[i]; q++) skipped += inner[q].dur;
    spoken += t1 - t0 - skipped;
  }
  rate = spoken / totalW;
  ({ path, cost } = runDP(rate));
}

// ---------- build timing ----------
const out = [];
for (let i = 0; i < N; i++) {
  const a = i === 0 ? -1 : path[i - 1];
  const b = path[i];
  const { t0, t1 } = speechBetween(a, b);
  const inside = [];
  for (let q = a + 1; q < b; q++) inside.push(inner[q]);
  const spokenLen = t1 - t0 - inside.reduce((s, p) => s + p.dur, 0);
  const words = sentences[i].text.split(/\s+/).filter(Boolean);
  const ww = words.map((w) => Math.max(0.6, graphemeWeight(w)) + (/[,—\-]$/.test(w) ? 0.8 : 0));
  const tw = ww.reduce((s, x) => s + x, 0);
  // speech-axis → real time
  const toReal = (u) => {
    let t = t0, left = u;
    for (const p of inside) {
      const seg = p.start - t;
      if (left <= seg) return t + left;
      left -= seg; t = p.end;
    }
    return t + left;
  };
  let acc = 0;
  const wtimes = words.map((w, k) => {
    const s = toReal((acc / tw) * spokenLen);
    acc += ww[k];
    const e = toReal((acc / tw) * spokenLen);
    return { w, s: +s.toFixed(3), e: +e.toFixed(3) };
  });
  out.push({
    i,
    text: sentences[i].text,
    section: sentences[i].section,
    para: sentences[i].para,
    start: +t0.toFixed(3),
    end: +t1.toFixed(3),
    startFrame: Math.round(t0 * FPS),
    endFrame: Math.round(t1 * FPS),
    words: wtimes,
    pausesInside: inside.map((p) => [+p.start.toFixed(2), +p.end.toFixed(2)]),
  });
}

fs.mkdirSync("src/data", { recursive: true });
fs.writeFileSync(
  "src/data/timing.json",
  JSON.stringify({ fps: FPS, durationSec: +duration.toFixed(3), durationFrames: Math.ceil(duration * FPS), sampleRate: sr, firstOnset, lastOffset, sentences: out }) + "\n"
);

// per-frame envelope (normalized, soft-compressed), used for lip-sync
const nF = Math.ceil(duration * FPS);
const env = new Uint8Array(nF);
const perFrame = Math.round(sr / FPS);
const ref = p95 * 1.1;
for (let f = 0; f < nF; f++) {
  let a = 0, c = 0;
  for (let i = f * perFrame; i < Math.min(samples.length, (f + 1) * perFrame); i++) { a += samples[i] * samples[i]; c++; }
  const v = c ? Math.sqrt(a / c) / ref : 0;
  env[f] = Math.round(Math.min(1, Math.pow(Math.max(0, v - thr / ref * 0.6), 0.6)) * 255);
}
fs.writeFileSync("src/data/envelope.json", JSON.stringify(Array.from(env)) + "\n");

// ---------- report ----------
const durs = out.map((s) => s.end - s.start);
const ratios = out.map((s, i) => durs[i] / (sentences[i].weight * rate));
const bad = out.filter((s, i) => ratios[i] < 0.6 || ratios[i] > 1.6);
let md = `# Narration alignment report\n\n(generated by \`scripts/analyze-audio.mjs\`)\n\n`;
md += `- Audio: ${duration.toFixed(2)} s @ ${sr} Hz → ${nF} frames @ ${FPS} fps\n- Speech onset ${firstOnset.toFixed(2)} s, offset ${lastOffset.toFixed(2)} s\n- RMS threshold ${thr.toFixed(5)} (p95 ${p95.toFixed(4)})\n- Pauses ≥120 ms detected: ${pauses.length}\n- Sentences: ${N}, DP cost ${cost.toFixed(2)}, speaking rate ${(rate * 1000).toFixed(1)} ms/weight\n`;
md += `- Sentences whose measured length differs >40% from the text-length prediction: ${bad.length}\n\n`;
if (bad.length) md += bad.map((s) => `  - #${s.i} (${s.start.toFixed(2)}–${s.end.toFixed(2)} s): ${s.text.slice(0, 50)}…`).join("\n") + "\n";
fs.mkdirSync("docs", { recursive: true });
fs.writeFileSync("docs/alignment-report.md", md);
console.log(md);
