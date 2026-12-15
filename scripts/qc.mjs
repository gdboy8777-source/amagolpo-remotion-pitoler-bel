#!/usr/bin/env node
// Automated output checks → qc-report.md. usage: node scripts/qc.mjs <dir with amagolpo-pitoler-bel.mp4, .srt, thumbnails>
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { FILM_FRAMES, FPS } from "../src/film/core.ts";
const dir = process.argv[2] ?? "out/final";
const rows = [];
const check = (name, ok, detail) => { rows.push({ name, ok, detail }); console.log(ok ? "PASS" : "FAIL", name, detail); };
const probe = (f) => JSON.parse(execFileSync("ffprobe", ["-v", "error", "-print_format", "json", "-show_streams", "-show_format", f]).toString());
const video = `${dir}/amagolpo-pitoler-bel.mp4`;
check("final MP4 present", fs.existsSync(video), video);
if (fs.existsSync(video)) {
  const p = probe(video); const v = p.streams.find((s) => s.codec_type === "video"); const a = p.streams.find((s) => s.codec_type === "audio");
  check("resolution 1920×1080", v.width === 1920 && v.height === 1080, `${v.width}×${v.height}`);
  check("frame rate 30 fps", v.r_frame_rate === "30/1", v.r_frame_rate);
  check("16:9 display", v.display_aspect_ratio === "16:9" || v.width / v.height === 16 / 9, v.display_aspect_ratio ?? "n/a");
  const expected = FILM_FRAMES / FPS; const dur = parseFloat(p.format.duration);
  check("duration matches master timeline", Math.abs(dur - expected) < 0.25, `${dur.toFixed(2)} s vs ${expected.toFixed(2)} s`);
  if (v.nb_frames) check("frame count exact", Number(v.nb_frames) === FILM_FRAMES, `${v.nb_frames} vs ${FILM_FRAMES}`);
  check("audio stream present", !!a, a ? `${a.codec_name} ${a.sample_rate} Hz ${a.channels} ch` : "none");
  if (a) {
    const m = execFileSync("ffmpeg", ["-hide_banner", "-nostats", "-i", video, "-af", "ebur128=peak=true", "-f", "null", "-"], { stdio: ["ignore", "pipe", "pipe"] });
    void m;
  }
}
const srt = `${dir}/amagolpo-pitoler-bel.bn.srt`;
check("SRT present", fs.existsSync(srt), srt);
if (fs.existsSync(srt)) {
  const txt = fs.readFileSync(srt, "utf8"); const re = /(\d+):(\d+):(\d+),(\d+) --> (\d+):(\d+):(\d+),(\d+)/g; let m, prevEnd = -1, ok = true, n = 0;
  while ((m = re.exec(txt))) { const a = +m[1] * 3600 + +m[2] * 60 + +m[3] + +m[4] / 1000; const b = +m[5] * 3600 + +m[6] * 60 + +m[7] + +m[8] / 1000; if (a < prevEnd - 0.001 || b <= a) ok = false; prevEnd = b; n++; }
  check("SRT timing monotonic, no overlaps", ok && n > 100, `${n} cues, last end ${prevEnd.toFixed(2)} s`);
  check("SRT is Bengali script", /[\u0980-\u09FF]/.test(txt), "");
}
for (const t of ["thumbnail-A.png", "thumbnail-B.png", "thumbnail-C.png", "thumbnail-comparison-sheet.png"]) {
  const f = `${dir}/${t}`; const ok = fs.existsSync(f); check(`${t} present`, ok, "");
  if (ok && t !== "thumbnail-comparison-sheet.png") { const v = probe(f).streams[0]; check(`${t} is 1280×720`, v.width === 1280 && v.height === 720, `${v.width}×${v.height}`); }
}
let md = `# Automated quality-check report\n\n| Check | Result | Detail |\n|---|---|---|\n` + rows.map((r) => `| ${r.name} | ${r.ok ? "✅ PASS" : "❌ FAIL"} | ${r.detail} |`).join("\n") + `\n\n> Automated checks only. Human visual inspection (faces, scale, continuity, lip-sync, handheld feel, audio on phone/laptop) is a separate mandatory step — see docs/quality-control.md.\n`;
fs.writeFileSync(`${dir}/qc-report.md`, md);
process.exit(rows.every((r) => r.ok) ? 0 : 1);
