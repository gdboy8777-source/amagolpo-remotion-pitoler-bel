# Quality-control plan (human step is mandatory)
Automated (Actions): `validate.yml` (type-check, shot/timing integrity, composition loads), `quality-check.yml` / final job (`scripts/qc.mjs`: 1920×1080, 30 fps, duration vs master timeline, audio stream, SRT monotonic, thumbnails 1280×720).
Human checklist — complete with the PREVIEW contact sheets (`scripts/qc-sheets.sh`, one still per shot) and the final MP4:
1. Sync: open `docs/narration-beat-map.csv`; at every row confirm the on-screen action begins with the listed words, never earlier.
2. Faces/hands/props unobstructed; bubbles never over faces (the compositor tries 7 positions and picks the first with zero face overlap).
3. Scale & physics: feet on ground, hands on handle/cup/mouth (IK), cycle larger than a standing child's waist, door taller than people.
4. Lip-sync only on dialogue lines (narrator voice-over never moves a mouth).
5. No line boil: outlines are static SVG strokes; there is **no** turbulence/displacement filter on characters.
6. Handheld ≈ 20 % (see storyboard header) and only in tense scenes.
7. Audio: narration dominant, music ≈ −30 dB + side-chain ducking, SFX sparse; check on phone + laptop.
8. Thumbnails proofread (Bengali spelling) and story-accurate, no major spoiler.
Record the outcome of this step in the final handoff — it is **not** something the pipeline can certify.
