import React, { useMemo, useState } from "react";
import { Player } from "@remotion/player";
import { useCurrentFrame } from "remotion";
import { FILM_FRAMES, FPS, H, W, TIMING, cue } from "./film/core";
import { Film } from "./film/Film";
import { SHOTS } from "./film/shots";
import { ThumbA, ThumbB, ThumbC } from "./thumbnails/Thumbs";

const REPO = "https://github.com/gdboy8777-source/amagolpo-remotion-pitoler-bel";

const FilmComp: React.FC = () => {
  const f = useCurrentFrame();
  return <Film frame={f} />;
};

const mmss = (f: number) => `${Math.floor(f / FPS / 60)}:${String(Math.floor((f / FPS) % 60)).padStart(2, "0")}`;

const Thumb: React.FC<{ c: React.FC; title: string }> = ({ c: C, title }) => (
  <figure className="space-y-2">
    <div className="overflow-hidden rounded-xl border-2 border-[#2b1d33] shadow-[6px_8px_0_rgba(43,29,51,0.25)]" style={{ width: 400, height: 225 }}>
      <div style={{ width: 1280, height: 720, transform: "scale(0.3125)", transformOrigin: "0 0", position: "relative" }}>
        <C />
      </div>
    </div>
    <figcaption className="text-sm text-[#2b1d33]">{title}</figcaption>
  </figure>
);

export default function App() {
  const [open, setOpen] = useState(false);
  const rows = useMemo(() => SHOTS.map((s, i) => ({ i, t: cue(s.s), s })), []);
  const hh = useMemo(() => {
    let a = 0;
    rows.forEach((r, i) => { if ((r.s.hh ?? 0) > 0) a += (rows[i + 1]?.t ?? TIMING.durationFrames) - r.t; });
    return (100 * a) / TIMING.durationFrames;
  }, [rows]);

  return (
    <div className="min-h-screen bg-[#f4e9d4] text-[#2b1d33]" style={{ fontFamily: "'Hind Siliguri', system-ui, sans-serif" }}>
      <header className="mx-auto max-w-6xl px-6 pt-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-[#a14f63]">AmaGolpo · Remotion production</p>
        <h1 className="mt-1 text-5xl font-bold">পিতলের বেল</h1>
        <p className="mt-2 max-w-3xl text-lg">
          A code-built 2D film in the Chhaya-Cut style — {SHOTS.length} directed shots locked to a {TIMING.durationSec.toFixed(0)}-second narration ({FILM_FRAMES} frames @ {FPS} fps),
          rendered on GitHub Actions. This page is a silent in-browser preview; the narration and music stay out of the public repo.
        </p>
        <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
          <a className="rounded-full border-2 border-[#2b1d33] bg-[#fffaf0] px-4 py-1.5 shadow-[3px_4px_0_rgba(43,29,51,.25)]" href={REPO}>GitHub repository</a>
          <a className="rounded-full border-2 border-[#2b1d33] bg-[#fffaf0] px-4 py-1.5 shadow-[3px_4px_0_rgba(43,29,51,.25)]" href={`${REPO}/actions`}>Actions runs &amp; artifacts</a>
          <a className="rounded-full border-2 border-[#2b1d33] bg-[#fffaf0] px-4 py-1.5 shadow-[3px_4px_0_rgba(43,29,51,.25)]" href={`${REPO}/blob/main/docs/storyboard.md`}>Storyboard</a>
          <a className="rounded-full border-2 border-[#2b1d33] bg-[#fffaf0] px-4 py-1.5 shadow-[3px_4px_0_rgba(43,29,51,.25)]" href={`${REPO}/blob/main/docs/narration-beat-map.csv`}>Narration beat map</a>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-12 px-6 py-10">
        <section>
          <div className="overflow-hidden rounded-2xl border-4 border-[#2b1d33] bg-black shadow-[8px_10px_0_rgba(43,29,51,.28)]">
            <Player component={FilmComp} durationInFrames={FILM_FRAMES} fps={FPS} compositionWidth={W} compositionHeight={H} controls style={{ width: "100%" }} acknowledgeRemotionLicense />
          </div>
          <p className="mt-2 text-sm opacity-70">Preview is silent (video only). Handheld camera share: {hh.toFixed(1)} % of runtime.</p>
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-bold">Thumbnails (1280×720, original illustrations)</h2>
          <div className="flex flex-wrap gap-8">
            <Thumb c={ThumbA} title="A ★ recommended — বেলের শব্দে বুক ভেঙে গেল!" />
            <Thumb c={ThumbB} title="B — “লাগবে না, আব্বা!”" />
            <Thumb c={ThumbC} title="C — কোনটার দাম বেশি?" />
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Shot list</h2>
            <button className="rounded-full border-2 border-[#2b1d33] bg-[#e3a83b] px-4 py-1 text-sm font-bold" onClick={() => setOpen((o) => !o)}>{open ? "Collapse" : `Show all ${SHOTS.length}`}</button>
          </div>
          <ol className="mt-3 divide-y divide-[#2b1d33]/15 rounded-xl border-2 border-[#2b1d33] bg-[#fffaf0]">
            {(open ? rows : rows.slice(0, 8)).map(({ i, t, s }) => (
              <li key={i} className="flex gap-4 p-3 text-sm">
                <span className="w-14 shrink-0 font-mono text-[#a14f63]">{mmss(t)}</span>
                <span className="w-24 shrink-0 font-semibold">{s.set}{s.v ? `/${s.v}` : ""}</span>
                <span className="flex-1">{s.money && <b className="mr-1 text-[#d9503f]">★</b>}{s.note}</span>
                {(s.hh ?? 0) > 0 && <span className="shrink-0 rounded bg-[#2f7f7a] px-2 text-xs font-bold text-white">handheld</span>}
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
}
