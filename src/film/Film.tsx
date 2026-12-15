import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile } from "remotion";
import { C, Cue, FILM_FRAMES, FPS, H, TIMING, W, clamp, cue, handheld, ramp } from "./core";
import { Puppet } from "./Puppet";
import { SETS } from "./sets";
import { SHOTS, Shot } from "./shots";
import { DlgWin, NAMES, Pt, Resolved, dlgWindows, gazeFor, headWorld, puppetState, resolveTrack } from "./engine";
import { Coins, FxWorld, ObjR, Special, ThoughtIcon, objVisible } from "./stage";
import "./fonts";
import { FONT } from "./fonts";

// ───────── shot table (resolved once) ─────────
const STARTS = SHOTS.map((s) => cue(s.s));
const NARR_END = TIMING.durationFrames;
export const shotIndexAt = (f: number) => {
  let i = 0;
  while (i < SHOTS.length - 1 && f >= STARTS[i + 1]) i++;
  return i;
};
const DLG_CACHE = new Map<number, DlgWin[]>();
const dlgOf = (i: number) => {
  let d = DLG_CACHE.get(i);
  if (!d) DLG_CACHE.set(i, (d = dlgWindows(SHOTS[i].dlg ?? [])));
  return d;
};

export function shotInfo(i: number) {
  const start = STARTS[i];
  const end = i + 1 < SHOTS.length ? STARTS[i + 1] : NARR_END;
  return { start, end, dur: Math.max(1, end - start) };
}

// ───────── camera ─────────
function cameraAt(shot: Shot, f: number, start: number, dur: number, actors: Record<string, Resolved>) {
  const ks = shot.cam.map((c) => ({ t: typeof c.at === "number" && c.at <= 1 ? start + c.at * dur : cue(c.at as Cue), cx: c.cx, cy: c.cy, z: c.z }));
  let i = 0;
  while (i < ks.length - 1 && f >= ks[i + 1].t) i++;
  const a = ks[i];
  const b = ks[Math.min(i + 1, ks.length - 1)];
  const t = interpolate(f, [a.t, Math.max(a.t + 1, b.t)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  let cx = a.cx + (b.cx - a.cx) * t;
  let cy = a.cy + (b.cy - a.cy) * t;
  let z = a.z + (b.z - a.z) * t;
  if (shot.follow) {
    const r = actors[shot.follow.id];
    if (r) {
      cx = r.x + (shot.follow.dx ?? 0);
      cy = shot.follow.cy;
      z = shot.follow.z;
    }
  }
  return { cx, cy, z };
}

type Box = { x: number; y: number; w: number; h: number };
const overlap = (a: Box, b: Box) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/** finds a box position next to `head` that never covers any face (checks 7 candidates, takes the first clean one) */
function placeBox(w: number, h: number, head: { x: number; y: number; r: number }, faces: Box[], prefer: "above" | "side" = "above"): Box {
  const m = 36;
  const g = 26;
  const cands: Box[] = [
    { x: head.x - w / 2, y: head.y - head.r - g - h, w, h },
    { x: head.x - w + head.r * 0.5, y: head.y - head.r - g - h, w, h },
    { x: head.x - head.r * 0.5, y: head.y - head.r - g - h, w, h },
    { x: head.x + head.r + g, y: head.y - head.r - h * 0.2, w, h },
    { x: head.x - head.r - g - w, y: head.y - head.r - h * 0.2, w, h },
    { x: head.x + head.r + g, y: head.y - h - head.r * 1.4, w, h },
    { x: head.x - head.r - g - w, y: head.y - h - head.r * 1.4, w, h },
  ];
  if (prefer === "side") cands.unshift(...cands.splice(3, 4));
  let best = cands[0];
  let bestScore = Infinity;
  for (const c0 of cands) {
    const c = { ...c0, x: clamp(c0.x, m, W - m - w), y: clamp(c0.y, m, H - m - h) };
    let s = 0;
    for (const fc of faces) s += overlap(c, fc);
    s += Math.hypot(c.x - c0.x, c.y - c0.y) * 40; // penalise being pushed by the frame edge
    if (s < bestScore) { bestScore = s; best = c; }
    if (s === 0) break;
  }
  return best;
}

export const Film: React.FC<{ frame: number; withAudio?: boolean }> = ({ frame: f, withAudio }) => {
  const si = shotIndexAt(f);
  const shot = SHOTS[si];
  const { start, dur } = shotInfo(si);
  const lt = f - start;
  const dlgs = dlgOf(si);
  const tracks = shot.cast ?? [];

  // resolve all actors
  const actors: Record<string, Resolved> = {};
  for (const tr of tracks) actors[tr.id] = resolveTrack(tr, f);
  const cam = cameraAt(shot, f, start, dur, actors);
  const hd = handheld(f, shot.hh ?? 0);
  const z = cam.z * hd.zoom;

  const set = SETS[shot.set]({ f, v: shot.v ?? "day", camX: cam.cx });
  const layer = (depth: number) => {
    const zd = 1 + (z - 1) * depth;
    const cxd = W / 2 + (cam.cx - W / 2) * depth;
    const cyd = H / 2 + (cam.cy - H / 2) * depth;
    return `translate(${W / 2 + hd.dx}px, ${H / 2 + hd.dy}px) rotate(${hd.rot}deg) scale(${zd}) translate(${-cxd}px, ${-cyd}px)`;
  };
  const project = (p: Pt): Pt => {
    const r = (hd.rot * Math.PI) / 180;
    const x = (p[0] - cam.cx) * z;
    const y = (p[1] - cam.cy) * z;
    return [W / 2 + hd.dx + x * Math.cos(r) - y * Math.sin(r), H / 2 + hd.dy + x * Math.sin(r) + y * Math.cos(r)];
  };

  // ───────── gaze ─────────
  const trackMap = Object.fromEntries(tracks.map((t) => [t.id, t]));
  const posAt = (id: string, fr: number): Pt => {
    const tr = trackMap[id];
    if (!tr) return [W / 2, 500];
    return headWorld(resolveTrack(tr, fr));
  };
  const targetFn = (me: Resolved) => (fr: number): Pt => {
    const g = me.gazeKey;
    const hy = me.y - 405 * me.s;
    const spk = dlgs.find((w) => fr >= w.start - 7 && fr <= w.end + 6 && w.d.who !== me.id && trackMap[w.d.who]);
    const mine = dlgs.find((w) => w.d.who === me.id && fr >= w.start - 6 && fr <= w.end + 4);
    const dflt = (): Pt => {
      if (mine && trackMap[mine.d.to]) {
        // thinking glance before the first words, short glances away mid-line (style rules)
        const t = fr - mine.start;
        if (t < 9) return [me.x + me.flip * 120, hy - 140];
        if (fr % 52 < 7 && Math.floor(fr / 52) % 3 === 1 && mine.end - fr > 14) return [me.x + me.flip * 300, hy + 110];
        return posAt(mine.d.to, fr);
      }
      if (spk) return posAt(spk.d.who, fr);
      const other = tracks.find((t) => t.id !== me.id);
      if (other) return posAt(other.id, fr);
      return [me.x + me.flip * 500, hy + 20];
    };
    if (g === "auto") return mine || spk ? dflt() : dflt();
    if (Array.isArray(g)) return g as Pt;
    if (g === "cam") return [me.x, hy];
    if (g === "down") return [me.x + me.flip * 30, me.y + 20];
    if (g === "up") return [me.x + me.flip * 60, hy - 420];
    if (g === "away") return [me.x - me.flip * 500, hy - 20];
    if (trackMap[g]) return posAt(g, fr);
    return dflt();
  };

  // ───────── entities (actors + objects) sorted by ground y ─────────
  type Ent = { y: number; node: React.ReactNode };
  const ents: Ent[] = [];
  const faces: Box[] = [];
  const scr: { id: string; head: Pt; r: number; res: Resolved }[] = [];
  const world = (x: number, y: number): Pt => [x, y];
  for (const tr of tracks) {
    const r = actors[tr.id];
    if (!r.visible) continue;
    const gz = gazeFor(r, f, targetFn(r));
    let ring = 0;
    if (r.act === "ring") { const lt2 = r.lt; ring = lt2 >= 2 && lt2 < 16 ? (lt2 - 2) / 14 : lt2 >= 16 && lt2 < 30 ? (lt2 - 16) / 14 : 0; }
    const ps = puppetState(r, f, gz, dlgs, 0, ring, world);
    ents.push({
      y: r.y,
      node: (
        <g key={tr.id} transform={`translate(${r.x},${r.y}) scale(${r.s * r.flip},${r.s})`}>
          <Puppet uid={`${tr.id}${si}`} look={r.look} f={f} st={ps.st} heldL={ps.heldL} heldR={ps.heldR} front={ps.front} />
        </g>
      ),
    });
    const hw = headWorld(r);
    const hs = project(hw);
    const rr = 118 * r.s * z;
    faces.push({ x: hs[0] - rr, y: hs[1] - rr * 1.02, w: rr * 2, h: rr * 2.1 });
    scr.push({ id: tr.id, head: hs, r: rr, res: r });
  }
  for (const [i, o] of (shot.objs ?? []).entries()) {
    if (!objVisible(o, f)) continue;
    ents.push({ y: o.z ?? o.y, node: <ObjR key={`o${i}`} o={o} f={f} /> });
  }
  ents.sort((a, b) => a.y - b.y);

  // ───────── overlays ─────────
  const bubbles: React.ReactNode[] = [];
  dlgs.forEach((win, i) => {
    const appear = win.start - 3;
    const vanish = win.end + 14;
    if (f < appear || f > vanish) return;
    const sp = scr.find((s) => s.id === win.d.who);
    if (!sp) return;
    const chars = [...win.text].length;
    const w = clamp(chars * 29 + 110, 330, 760);
    const lines = Math.ceil((chars * 27) / (w - 80));
    const h = lines * 64 + 58;
    const others = faces.filter((_, k) => scr[k].id !== win.d.who);
    const box = placeBox(w, h, { x: sp.head[0], y: sp.head[1], r: sp.r }, [...others, { x: sp.head[0] - sp.r, y: sp.head[1] - sp.r, w: sp.r * 2, h: sp.r * 2.1 }]);
    const pop = spring({ frame: f - appear, fps: FPS, config: { damping: 11, stiffness: 190, mass: 0.6 } });
    const out = interpolate(f, [win.end + 2, vanish], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
    const scale = (0.45 + pop * 0.55) * (0.92 + out * 0.08);
    // tail points to the speaker's mouth-side of the head, clipped to the box
    const tx = clamp(sp.head[0], box.x + 54, box.x + w - 54);
    const below = box.y + h < sp.head[1];
    const who = NAMES[win.d.who];
    const t = f / FPS;
    bubbles.push(
      <div key={i} style={{ position: "absolute", left: box.x, top: box.y, width: w, opacity: out, transform: `scale(${scale})`, transformOrigin: `${clamp(sp.head[0] - box.x, 0, w)}px ${below ? h + 40 : h / 2}px` }}>
        <div style={{ position: "relative", boxSizing: "border-box", minHeight: h, padding: "22px 34px 22px", background: C.paper, border: `5px solid ${C.ink}`, borderRadius: 38, boxShadow: "7px 9px 0 rgba(43,29,51,0.22)", fontFamily: FONT, fontWeight: 600, fontSize: 46, lineHeight: 1.34, color: C.ink, textAlign: "center" }}>
          <div style={{ position: "absolute", top: -26, left: 24, padding: "2px 18px 4px", background: who.color, color: "#fff", border: `4px solid ${C.ink}`, borderRadius: 999, fontSize: 26, fontWeight: 700, lineHeight: 1.3 }}>{who.name}</div>
          {win.words.map((wd, k) => {
            const raw = k === 0 && wd.w.includes("—") ? wd.w.split("—").pop()! : wd.w;
            return <span key={k} style={{ visibility: t >= wd.s - 0.04 ? "visible" : "hidden" }}>{raw}{k < win.words.length - 1 ? " " : ""}</span>;
          })}
        </div>
        {below && (
          <svg width={52} height={46} viewBox="0 0 52 46" style={{ position: "absolute", left: tx - box.x - 26, top: "calc(100% - 7px)", overflow: "visible" }}>
            <path d={`M 4,0 L ${26 + clamp(sp.head[0] - tx, -20, 20)},40 L 48,0`} fill={C.paper} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
            <rect x={7} y={-4} width={38} height={8} fill={C.paper} />
          </svg>
        )}
      </div>,
    );
  });

  // thought bubbles (screen space; never over a face)
  const thoughts: React.ReactNode[] = [];
  (shot.fx ?? []).forEach((fx, i) => {
    if (fx.k !== "thought" || !fx.at) return;
    const a = cue(fx.at[0]);
    const b = cue(fx.at[1] as Cue);
    if (f < a || f > b) return;
    const sp = scr.find((s) => s.id === fx.who);
    if (!sp) return;
    const w = 300;
    const h = 220;
    const box = placeBox(w, h, { x: sp.head[0], y: sp.head[1], r: sp.r }, faces.filter((_, k) => scr[k].id !== fx.who), "above");
    const pop = spring({ frame: f - a, fps: FPS, config: { damping: 12, stiffness: 150, mass: 0.7 } }) * (1 - ramp(f, b - 10, b));
    thoughts.push(
      <g key={`t${i}`} transform={`translate(${box.x + w / 2},${box.y + h / 2})`}>
        <g transform={`scale(${pop})`}>
          {[0.3, 0.6].map((u, k) => <circle key={k} cx={(sp.head[0] - (box.x + w / 2)) * (0.55 + u * 0.4)} cy={(sp.head[1] - sp.r - (box.y + h / 2)) * (0.55 + u * 0.4)} r={9 + (1 - u) * 14} fill={C.paper} stroke={C.ink} strokeWidth={4} />)}
          <ellipse rx={w / 2} ry={h / 2} fill={C.paper} stroke={C.ink} strokeWidth={5} />
          {[[-0.36, -0.3], [0.38, -0.3], [-0.4, 0.28], [0.36, 0.32], [0, -0.45]].map(([x, y], k) => <circle key={k} cx={x * w} cy={y * h} r={w * 0.14} fill={C.paper} stroke={C.ink} strokeWidth={5} />)}
          <ellipse rx={w / 2 - 3} ry={h / 2 - 3} fill={C.paper} />
          <g transform="scale(1.35)"><ThoughtIcon icon={fx.icon as string} f={f} lt={f - a} /></g>
        </g>
      </g>,
    );
  });

  // ───────── grade ─────────
  const grade = shot.grade;
  const night = grade === "night";
  const inTail = f >= NARR_END;
  const tailU = ramp(f, NARR_END, FILM_FRAMES - 14);
  const fadeIn = ramp(f, 0, 12);

  const hasSpecial = !!shot.special && !["farhouse", "phone"].includes(shot.special.k);
  const overlaySpecial = shot.special && ["farhouse", "phone"].includes(shot.special.k);

  return (
    <AbsoluteFill style={{ background: "#120d1c", overflow: "hidden", fontFamily: FONT }}>
      {withAudio && <Audio src={staticFile("audio/narration.wav")} />}
      <div style={{ position: "absolute", inset: 0, filter: grade === "memory" ? "sepia(0.75) saturate(0.8) contrast(0.96) brightness(1.04)" : undefined, opacity: fadeIn }}>
        {!hasSpecial && (
          <>
            <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", transformOrigin: "0 0", transform: layer(0.85) }}>{set.back}</svg>
            <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", transformOrigin: "0 0", transform: layer(1) }}>
              {set.mid}
              {ents.map((e, i) => <React.Fragment key={i}>{e.node}</React.Fragment>)}
              {(shot.fx ?? []).map((fx, i) => (fx.k === "thought" || fx.k === "coins" ? null : <FxWorld key={i} fx={fx} f={f} actors={actors} />))}
            </svg>
            <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", transformOrigin: "0 0", transform: layer(1.35) }}>{set.front}</svg>
          </>
        )}
        {(shot.fx ?? []).some((x) => x.k === "coins") && <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}><Coins f={f} t0={cue(shot.fx!.find((x) => x.k === "coins")!.at![0])} /></svg>}
        {hasSpecial && <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}><Special sp={shot.special!} f={f} lt={lt} /></svg>}
        {overlaySpecial && <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}><Special sp={shot.special!} f={f} lt={lt} /></svg>}
        {thoughts.length > 0 && <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>{thoughts}</svg>}
      </div>

      {/* colour grade + finish (warm vignette, very light grain; NO line boil) */}
      {night && <AbsoluteFill style={{ background: "#26356a", mixBlendMode: "multiply", opacity: 0.55 }} />}
      {(shot.v === "dusk" || grade === "dusk") && <AbsoluteFill style={{ background: "#ff9a5c", mixBlendMode: "multiply", opacity: 0.22 }} />}
      {grade === "dream" && <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(255,236,190,0.35), rgba(255,200,170,0.12) 70%)", mixBlendMode: "screen" }} />}
      {grade === "memory" && <AbsoluteFill style={{ boxShadow: "inset 0 0 220px 40px rgba(60,35,20,0.55)", border: "0px solid #000" }} />}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, rgba(110,52,72,0.34) 100%)", mixBlendMode: "multiply" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.07, mixBlendMode: "multiply", pointerEvents: "none" }}>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={7} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width={W} height={H} filter="url(#grain)" />
      </svg>

      <div style={{ position: "absolute", inset: 0, opacity: fadeIn }}>{bubbles}</div>

      {/* tail: silent title card while the music outro plays */}
      {inTail && (
        <AbsoluteFill style={{ background: `rgba(24,16,32,${0.15 + tailU * 0.85})`, alignItems: "center", justifyContent: "center", opacity: 1 }}>
          <div style={{ opacity: ramp(f, NARR_END + 6, NARR_END + 36) * (1 - ramp(f, FILM_FRAMES - 14, FILM_FRAMES - 1)), textAlign: "center", color: C.paper }}>
            <div style={{ fontSize: 120, fontWeight: 700, letterSpacing: 2 }}>আমাগল্প</div>
            <div style={{ fontSize: 46, opacity: 0.8, marginTop: 8 }}>পিতলের বেল</div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
