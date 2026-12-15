#!/usr/bin/env node
// Renders a deterministic frame range [start,end] (inclusive) of the Film as a muted H.264 file. usage: render-chunk.mjs <start> <end> <out.mp4>
import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
const [s, e, out] = process.argv.slice(2);
fs.mkdirSync(path.dirname(out), { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/film/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "Film", inputProps: { withAudio: false } });
let last = -1;
await renderMedia({ composition, serveUrl, codec: "h264", outputLocation: out, frameRange: [Number(s), Number(e)], muted: true, crf: Number(process.env.CRF ?? 18), pixelFormat: "yuv420p", scale: Number(process.env.SCALE ?? 1), concurrency: Number(process.env.CONCURRENCY ?? 4), inputProps: { withAudio: false },
  onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; console.log(`chunk ${s}-${e}: ${p * 10}%`); } } });
console.log("done", out);
