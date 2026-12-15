#!/usr/bin/env node
// Bundles the project once and renders many single stills (design checks, QC contact sheets). Never a full render.
// usage: node scripts/stills.mjs out/dir 120,480,3000 [compositionId]
import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const [outDir = "out/stills", frames = "0", id = "Film"] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/film/index.ts"), publicDir: path.resolve("public") });
const comp = await selectComposition({ serveUrl, id, inputProps: {} });
for (const fr of frames.split(",").map(Number)) {
  const output = path.join(outDir, `${id}-${String(fr).padStart(5, "0")}.png`);
  await renderStill({ composition: comp, serveUrl, output, frame: id === "Film" ? fr : 0, imageFormat: "png", scale: Number(process.env.SCALE ?? 0.5) });
  console.log("wrote", output);
}
