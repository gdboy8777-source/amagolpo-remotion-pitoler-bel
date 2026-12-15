# AmaGolpo — পিতলের বেল (The Brass Bell)
A code-based 2D cinematic film in **Remotion** (React + SVG), rendered on **GitHub Actions**.

- **Repository (verified public):** https://github.com/gdboy8777-source/amagolpo-remotion-pitoler-bel
- Master timeline = the supplied narration (874.36 s, 26 231 frames @ 30 fps) + 90-frame silent title tail.

## Layout
```
src/film/        core.ts (tokens, timing, lip-sync) · Puppet.tsx (rig) · engine.tsx (IK, acts, gaze) · sets.tsx · props.tsx · stage.tsx · shots.ts (the direction) · Film.tsx (camera, bubbles, grade)
src/thumbnails/  three original thumbnails + comparison sheet
src/data/        timing.json (sentence+word frames) · envelope.json (per-frame loudness → mouth)
data/story.txt   exact script · docs/ storyboard, beat map CSV, reference board, continuity, QC · subtitles/ final SRT
scripts/         analyze-audio · build-subtitles · build-audio (SFX + ducked mix) · build-docs · validate · render-chunk · assemble · qc · stills
.github/workflows/ validate · render-preview · render-final · quality-check
src/App.tsx      Vite dashboard with an in-browser (silent) Remotion Player preview
```
## Inputs that are NOT in git
Narration WAV and music MP3 are fetched at workflow time from Actions secrets `NARRATION_URL` / `MUSIC_URL` (the supplied share links). `GH_TOKEN` is also stored as a secret but workflows use the least-privilege `GITHUB_TOKEN`. The style ZIP is not redistributed; its design is documented in `docs/style-audit.md` and re-implemented.
## Run
1. Actions → **render-preview** (low-res, labelled PREVIEW-NOT-FINAL, + one still per shot as contact sheets).
2. After approval: **render-final** (20 parallel deterministic frame-range chunks → ordered concat → FFmpeg mix → QC → artifacts).
3. **quality-check** re-runs the automated checks on any final run. Human inspection: `docs/quality-control.md`.
Local dev: `npm i && npm run studio` (needs `public/audio/narration.wav` for audio). Do not render the full film locally.
## Status / limitations
See the final handoff in the production report. Word timings are derived from silence-aligned proportional alignment (no ASR model) — sentence boundaries are audio-verified, word boundaries are estimates.
