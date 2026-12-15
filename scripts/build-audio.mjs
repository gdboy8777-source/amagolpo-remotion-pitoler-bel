#!/usr/bin/env node
// Synthesises the sparse SFX/ambience bed from the shot list (bell rings, footsteps, rain), then mixes with ffmpeg:
// narration (−16 LUFS, dominant) + supplied music (≈ −30 dB under narration, side-chain ducked) + SFX (low).
// usage: node scripts/build-audio.mjs public/audio/narration.wav public/audio/music.mp3 out/audio
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { SHOTS } from "../src/film/shots.ts";
import { cue, FILM_FRAMES, FPS } from "../src/film/core.ts";

const [nar, mus, dir = "out/audio"] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
const SR = 48000;
const total = FILM_FRAMES / FPS;
const buf = new Float32Array(Math.ceil(total * SR));
let seed = 12345;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
const add = (i, v) => { if (i >= 0 && i < buf.length) buf[i] += v; };

function bell(t0, amp = 0.22) {
  for (const [f, a, d] of [[2093, 1, 9], [3136, 0.5, 12], [4186, 0.28, 15], [5230, 0.12, 20]]) {
    const n = Math.floor(0.9 * SR);
    for (let i = 0; i < n; i++) { const t = i / SR; add(Math.floor(t0 * SR) + i, amp * a * Math.sin(2 * Math.PI * f * t) * Math.exp(-t * d) * Math.min(1, t * 800)); }
  }
}
function thud(t0, amp = 0.1) { let lp = 0; const n = Math.floor(0.09 * SR); for (let i = 0; i < n; i++) { lp += (rnd() * 0.5 - lp) * 0.06; add(Math.floor(t0 * SR) + i, amp * lp * Math.exp(-i / (0.025 * SR)) * 8); } }
function rain(a, b, amp = 0.02) {
  let lp = 0, hp = 0;
  const i0 = Math.floor(a * SR), i1 = Math.floor(b * SR);
  for (let i = i0; i < i1 && i < buf.length; i++) { const w = rnd(); lp += (w - lp) * 0.35; hp += (lp - hp) * 0.02; const env = Math.min(1, (i - i0) / (SR * 1.5), (i1 - i) / (SR * 1.5)); add(i, (lp - hp) * amp * env * 3); }
}
const rings = [];
const starts = SHOTS.map((s) => cue(s.s));
SHOTS.forEach((sh, i) => {
  const a = starts[i] / FPS, b = (starts[i + 1] ?? FILM_FRAMES) / FPS;
  for (const o of sh.objs ?? []) for (const c of ((o.p?.ring) ?? [])) rings.push(cue(c) / FPS);
  for (const tr of sh.cast ?? []) {
    tr.keys.forEach((k, j) => {
      if (k.act === "ring") rings.push((cue(k.t) + 2) / FPS, (cue(k.t) + 16) / FPS);
      const n = tr.keys[j + 1];
      if (n && Math.hypot(n.x - k.x, (n.y ?? 760) - (k.y ?? 760)) > 8 && !k.act?.startsWith("slide")) {
        const t0 = cue(k.t) / FPS, t1 = cue(n.t) / FPS; const dist = Math.hypot(n.x - k.x, (n.y ?? 760) - (k.y ?? 760));
        const steps = Math.max(2, Math.round(dist / 130));
        for (let s = 0; s < steps; s++) thud(t0 + ((s + 0.5) / steps) * (t1 - t0), 0.07);
      }
    });
  }
  if (["rain", "mud"].includes(sh.v ?? "")) rain(a, b, 0.02);
});
[...new Set(rings.map((r) => r.toFixed(2)))].forEach((r) => bell(parseFloat(r)));
const pcm = Buffer.alloc(buf.length * 2);
for (let i = 0; i < buf.length; i++) pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(buf[i] * 32767))), i * 2);
const h = Buffer.alloc(44); h.write("RIFF", 0); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVEfmt ", 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(pcm.length, 40);
fs.writeFileSync(`${dir}/sfx.wav`, Buffer.concat([h, pcm]));
console.log(`sfx.wav: ${rings.length} bell rings, ${total.toFixed(2)} s`);
if (nar && mus) {
  const T = total.toFixed(3);
  const fc = `[0:a]aresample=${SR},loudnorm=I=-16:TP=-1.5:LRA=11,apad=whole_dur=${T},asplit=2[nar][nsc];` +
    `[1:a]aresample=${SR},loudnorm=I=-16:TP=-1.5:LRA=11,volume=-30dB,asetpts=N/SR/TB,atrim=0:${T},afade=t=in:d=2,afade=t=out:st=${(total - 4).toFixed(2)}:d=4[m0];` +
    `[m0][nsc]sidechaincompress=threshold=0.02:ratio=6:attack=20:release=500[mus];` +
    `[2:a]aresample=${SR},volume=-4dB[sfx];` +
    `[nar][mus][sfx]amix=inputs=3:normalize=0,alimiter=limit=0.93,atrim=0:${T},aformat=channel_layouts=stereo[out]`;
  execFileSync("ffmpeg", ["-y", "-i", nar, "-stream_loop", "-1", "-i", mus, "-i", `${dir}/sfx.wav`, "-filter_complex", fc, "-map", "[out]", "-ar", String(SR), "-ac", "2", `${dir}/mix.wav`], { stdio: "inherit" });
}
