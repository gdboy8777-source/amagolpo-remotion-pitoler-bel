// Scene objects, world-space effects, thought icons and the symbolic set-pieces.
import React from "react";
import { random, spring } from "remotion";
import { C, Cue, FPS, cue, ease, ramp, clamp, lerp } from "./core";
import { Obj, Fx } from "./shots";
import { Resolved, depthScale } from "./engine";
import * as P from "./props";
import { BorojPole } from "./sets";

const INK = C.ink;
const st = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/** progress 0..1 of the most recent ring (26 frames) from a list of cues */
export const ringProgress = (cues: Cue[] | undefined, f: number) => {
  let r = 0;
  for (const c of cues ?? []) {
    const d = f - cue(c);
    if (d >= 0 && d < 26) r = d / 26;
  }
  return r;
};

export const objVisible = (o: { at?: [Cue, Cue?] }, f: number) => !o.at || (f >= cue(o.at[0]) && (o.at[1] === undefined || f < cue(o.at[1]!)));

export const ObjR: React.FC<{ o: Obj; f: number }> = ({ o, f }) => {
  let x = o.x;
  let y = o.y;
  if (o.mv) {
    const u = ease(clamp((f - cue(o.mv.t[0])) / Math.max(1, cue(o.mv.t[1]) - cue(o.mv.t[0])), 0, 1));
    x = lerp(o.x, o.mv.x, u);
    y = lerp(o.y, o.mv.y, u);
  }
  const sc = (o.s ?? 1) * (o.k === "cycle" && o.s === undefined ? depthScale(y) / 0.6 : 1);
  const p = (o.p ?? {}) as Record<string, any>;
  const rg = ringProgress(p.ring, f);
  let body: React.ReactNode = null;
  switch (o.k) {
    case "cycle": {
      const br = (p.brake as Cue[] | undefined)?.reduce((a: number, c: Cue) => { const d = f - cue(c); return d >= 0 && d < 10 ? Math.sin((d / 10) * Math.PI) : a; }, 0) ?? 0;
      let dust = 0;
      if (typeof p.dust === "number") dust = p.dust;
      else if (Array.isArray(p.dust)) dust = (p.dust[1] as number) * (1 - ramp(f, cue(p.dust[0] as Cue), cue(p.dust[0] as Cue) + 50));
      body = <P.Cycle flip={o.flip} ring={rg} dust={dust} newCable={p.newCable !== false} brake={br} bell={p.bell !== false} />;
      break;
    }
    case "moto": body = <P.Motorbike shine={0.6 + 0.4 * Math.sin(f / 5)} />; break;
    case "stool": body = <P.Stool />; break;
    case "chowki": body = <P.Chowki w={420} />; break;
    case "table": body = <P.Table w={300} h={120} />; break;
    case "plate": body = <P.Plate />; break;
    case "cup": body = <P.Cup f={f} />; break;
    case "lantern": body = <P.Lantern f={f} />; break;
    case "medbox": body = <g><P.MedBox /><path d="M -30,-12 h 14" stroke="#d9503f" strokeWidth={5} /></g>; break;
    case "note": body = <P.Note />; break;
    case "coin": body = <P.Coin />; break;
    case "book": body = <P.Ledger open={false} />; break;
    case "ledger": body = <P.Ledger />; break;
    case "jar": body = <g><ellipse cy={3} rx={36} ry={8} fill={C.shadow} /><path d="M -30,0 L -34,-70 Q 0,-84 34,-70 L 30,0 Z" fill="#b4562b" {...st} /><rect x={-34} y={-86} width={68} height={14} rx={5} fill="#8d3f1f" {...st} /><path d="M -14,-86 h 28" stroke={INK} strokeWidth={5} /></g>; break;
    case "basin": body = <g><ellipse cy={2} rx={54} ry={9} fill={C.shadow} /><path d="M -54,-40 L -42,0 L 42,0 L 54,-40 Z" fill="#b9b4c0" {...st} /><ellipse cy={-40} rx={54} ry={10} fill="#9fb6c8" {...st} /></g>; break;
    case "deed": body = <g><rect x={-46} y={-8} width={92} height={10} fill="#fffaf0" {...st} strokeWidth={3} transform="skewX(-30)" /><rect x={34} y={-6} width={26} height={14} rx={4} fill="#a73a2e" {...st} strokeWidth={3} /></g>; break;
    case "boroj": {
      const fall = p.fall ? ease(ramp(f, cue(p.fall[0] as Cue), cue(p.fall[0] as Cue) + 26)) : 0;
      body = <g transform={`rotate(${fall * (80 + (o.x % 3) * 4)},0,0)`}><BorojPole i={0} f={f} /></g>;
      break;
    }
    default: break;
  }
  return <g transform={`translate(${x},${y}) scale(${sc})`}>{body}</g>;
};

// ───────────── thought icons ─────────────
export const ThoughtIcon: React.FC<{ icon: string; f: number; lt: number }> = ({ icon, f, lt }) => {
  switch (icon) {
    case "moto": return <g transform={`translate(0,${40 + Math.sin(f / 9) * 4}) scale(0.36)`}><P.Motorbike shine={0.5 + 0.5 * Math.sin(f / 4)} /></g>;
    case "cycle": return <g transform="translate(0,46) scale(0.36)"><P.Cycle /></g>;
    case "sugar": return <g transform="translate(0,34)"><path d="M -34,0 L -26,-70 Q 0,-90 26,-70 L 34,0 Z" fill="#fffaf0" {...st} /><path d="M -22,-48 Q 0,-40 22,-48" stroke={INK} strokeWidth={3} fill="none" /><rect x={-18} y={-34} width={36} height={22} rx={4} fill={C.mustard} /><text x={0} y={-17} textAnchor="middle" fontSize={20} fontWeight={700} fill={INK} fontFamily="'Hind Siliguri'">চিনি</text></g>;
    case "money": return <g><g transform="translate(-26,10) rotate(-12) scale(1.5)"><P.Note /></g><g transform="translate(24,-4) rotate(10) scale(1.5)"><P.Note c="#d9b97a" /></g><text x={0} y={52} textAnchor="middle" fontSize={34} fontWeight={700} fill={INK}>?</text></g>;
    case "eyes": return <g>{[-34, 34].map((x) => <g key={x} transform={`translate(${x},0)`}><ellipse rx={26} ry={32} fill="#fffdf6" {...st} /><circle cx={Math.sin(f / 12) * 6} cy={4} r={12} fill={INK} /></g>)}<path d="M -66,-44 L -14,-36 M 66,-44 L 14,-36" stroke={INK} strokeWidth={6} strokeLinecap="round" /></g>;
    case "eyes3": return <g transform="scale(0.55)">{[[-70, 20], [60, -26], [78, 44]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}>{[-18, 18].map((e) => <g key={e}><ellipse cx={e} rx={14} ry={19} fill="#fffdf6" {...st} strokeWidth={3} /><circle cx={e + Math.sin(f / 10 + i) * 4} cy={3} r={7} fill={INK} /></g>)}</g>)}<text x={0} y={72} textAnchor="middle" fontSize={50} fontWeight={700} fill={INK}>?!</text></g>;
    case "flag": return <g transform="translate(0,52)"><path d="M 0,0 V -110" stroke={INK} strokeWidth={7} strokeLinecap="round" /><path d={`M 4,-108 Q ${34 + Math.sin(f / 6) * 6},-98 70,-100 Q ${40 + Math.sin(f / 6) * 6},-70 4,-72 Z`} fill="#fff" {...st} /></g>;
    case "wrench": return <g><g transform="translate(-26,40) rotate(28) scale(0.8)"><P.Wrench /></g><text x={30} y={20} fontSize={70} fontWeight={700} fill={INK}>?</text><text x={58} y={-20} fontSize={40} fontWeight={700} fill={INK} opacity={0.6}>?</text></g>;
    case "shop": return <g transform="translate(0,30)"><rect x={-46} y={-60} width={92} height={60} fill="#d8c3a0" {...st} /><path d="M -56,-60 L 56,-60 L 46,-82 L -46,-82 Z" fill="#2f7f7a" {...st} /><rect x={-14} y={-40} width={28} height={40} fill="#6b5740" /><path d="M 34,-90 L 56,-112 M 56,-90 L 34,-112" stroke={C.rose} strokeWidth={7} strokeLinecap="round" opacity={0} /></g>;
    case "guava": return <g transform="translate(0,34)"><path d="M 0,0 L 0,-50" stroke={INK} strokeWidth={9} strokeLinecap="round" /><ellipse cy={-70} rx={46} ry={34} fill="#5f9150" {...st} /><circle cx={-18} cy={-64} r={10} fill="#d6e28f" {...st} strokeWidth={3} /><circle cx={20} cy={-80} r={10} fill="#d6e28f" {...st} strokeWidth={3} /></g>;
    case "paper": return <g transform="translate(0,36)"><rect x={-34} y={-90} width={68} height={86} fill="#fffaf0" {...st} /><path d="M -22,-70 h 44 M -22,-54 h 44 M -22,-38 h 30" stroke={INK} strokeWidth={3} opacity={0.5} /><path d="M 6,-30 l 8,10 l 16,-24" stroke={C.rose} strokeWidth={6} fill="none" strokeLinecap="round" /></g>;
    case "land": return <g transform="translate(0,34)"><path d="M -60,-20 L 60,-20 L 76,-70 L -44,-70 Z" fill="#8fb05a" {...st} /><path d="M -30,-24 L -14,-66 M 0,-24 L 16,-66 M 30,-24 L 46,-66" stroke={INK} strokeWidth={2} opacity={0.4} /><rect x={-68} y={-30} width={10} height={24} fill="#a8693d" {...st} strokeWidth={3} /><rect x={58} y={-30} width={10} height={24} fill="#a8693d" {...st} strokeWidth={3} /></g>;
    case "stone": return <g transform="translate(0,34)"><path d="M -54,0 Q -62,-50 -20,-72 Q 30,-84 56,-40 Q 66,-8 44,0 Z" fill="#8d8a93" {...st} /><path d="M -30,-50 Q -10,-64 10,-58" stroke="#fff" strokeWidth={5} fill="none" opacity={0.4} strokeLinecap="round" /></g>;
    case "laugh": return <g><g transform="translate(0,46) scale(0.26)"><P.Cycle /></g>{[[-70, -30], [66, -24], [-30, -62]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y + Math.sin(f / 4 + i) * 3})`}><path d="M -16,-4 Q 0,26 16,-4 Z" fill="#5a2330" {...st} strokeWidth={3} /><path d="M -12,-4 h 24" stroke="#fff" strokeWidth={4} /></g>)}</g>;
    case "morph": { const m = ramp(lt, 4, 26); return <g><g opacity={1 - m} transform="translate(0,40) scale(0.34)"><P.Motorbike /></g><g opacity={m} transform="translate(0,46) scale(0.34)"><P.Cycle /></g></g>; }
    default: return null;
  }
};

// ───────────── world-space FX ─────────────
export const FxWorld: React.FC<{ fx: Fx; f: number; actors: Record<string, Resolved> }> = ({ fx, f, actors }) => {
  const a = fx.who ? actors[fx.who] : undefined;
  const t0 = fx.at ? cue(fx.at[0]) : 0;
  const t1 = fx.at ? cue(fx.at[1] as Cue) : 1e9;
  if (f < t0 || f > t1) return null;
  const k = a ? a.s / 0.6 : 1;
  switch (fx.k) {
    case "heart": {
      if (!a) return null;
      const crack = ramp(f, cue((fx.crack as Cue[])[0]), cue((fx.crack as Cue[])[1])) * (1 - ramp(f, cue((fx.mend as Cue[])[0]), cue((fx.mend as Cue[])[1])) * 0.7);
      const mend = ramp(f, cue((fx.mend as Cue[])[0]), cue((fx.mend as Cue[])[1]));
      const pop = spring({ frame: f - t0, fps: FPS, config: { damping: 12, stiffness: 140 } });
      const sh = Math.sin(f * 1.7) * 3 * (crack > 0 && crack < 1 ? 1 : 0);
      return (
        <g transform={`translate(${a.x + 130 * k + sh},${a.y - 215 * k}) scale(${k * 0.8 * pop})`} opacity={1 - ramp(f, t1 - 24, t1)}>
          <P.Heart crack={Math.max(crack, mend * 0.8)} s={1.6} />
          {mend > 0 && [[-30, -6, 20], [8, 8, -24], [30, -20, 14]].map(([x, y, r], i) => <g key={i} transform={`translate(${x * 1.6},${y * 1.6}) rotate(${r})`} opacity={mend}><rect x={-14} y={-4} width={28} height={8} rx={2} fill="#e8d6a8" {...st} strokeWidth={2.5} /></g>)}
        </g>
      );
    }
    case "sparkle": {
      if (!a) return null;
      return <g transform={`translate(${a.x},${a.y - 250 * k})`} stroke="#ffd45e" strokeWidth={6} strokeLinecap="round">{[0, 1, 2, 3, 4].map((i) => { const t = (f * 0.04 + i / 5) % 1; const ang = i * 1.26 + 0.4; return <g key={i} opacity={1 - t} transform={`translate(${Math.cos(ang) * (60 + t * 90) * k},${Math.sin(ang) * (60 + t * 90) * k})`}><path d="M 0,-14 V 14 M -14,0 H 14" /></g>; })}</g>;
    }
    case "smudge": {
      if (!a) return null;
      const hand = { x: a.x + 74 * a.s * a.flip, y: a.y - 208 * a.s };
      return <g transform={`translate(${hand.x},${hand.y})`}><ellipse rx={14 * k * 1.2} ry={9 * k * 1.2} fill="#1d1620" opacity={0.85} /><path d={`M ${-10 * k},${3 * k} q ${6 * k},${8 * k} ${14 * k},${2 * k}`} stroke="#1d1620" strokeWidth={5 * k} fill="none" strokeLinecap="round" /></g>;
    }
    case "ghostbell": {
      if (!a) return null;
      const u = ramp(f, t0, t0 + 10) * (1 - ramp(f, t1 - 12, t1));
      return <g transform={`translate(${a.x - 70 * a.s * a.flip * 0.7},${a.y - 150 * a.s})`} opacity={u * (0.55 + 0.25 * Math.sin(f / 3))}><g transform={`scale(${a.s * 2.2})`}><P.Bell shine={false} /></g></g>;
    }
    case "darkcloud": {
      if (!a) return null;
      return <g transform={`translate(${a.x},${a.y - 520 * k})`} opacity={ramp(f, t0, t0 + 16) * (1 - ramp(f, t1 - 14, t1))}>{[[-90, 0, 90], [0, -20, 110], [90, 0, 90], [-40, 30, 80], [50, 34, 80]].map(([x, y, r], i) => <ellipse key={i} cx={x * k + Math.sin(f / 9 + i) * 6} cy={y * k} rx={r * k} ry={r * 0.62 * k} fill="#3a2f48" stroke={INK} strokeWidth={5} />)}<path d={`M 0,${40 * k} l ${-18 * k},${50 * k} l ${24 * k},${-8 * k} l ${-14 * k},${54 * k}`} stroke="#ffd45e" strokeWidth={8} fill="none" opacity={Math.max(0, Math.sin(f / 3))} strokeLinejoin="round" /></g>;
    }
    case "rope": {
      if (!a) return null;
      const u = ramp(f, t0, t0 + 18);
      return <g opacity={u} transform={`translate(${a.x},${a.y - 205 * a.s})`}><path d={`M ${-64 * a.s} 0 Q 0 ${40 * a.s} ${64 * a.s} 0`} stroke={INK} strokeWidth={14 * k} fill="none" strokeLinecap="round" /><path d={`M ${-64 * a.s} 0 Q 0 ${40 * a.s} ${64 * a.s} 0`} stroke="#c9a76a" strokeWidth={7 * k} fill="none" strokeLinecap="round" /><g transform={`translate(${-150 * k},${-80 * k}) scale(${k})`}><path d="M -16,-30 h 32 l -14,30 l 14,30 h -32 l 14,-30 Z" fill="#f2cf4a" {...st} /></g><g transform={`translate(${150 * k},${-80 * k}) scale(${k})`}><path d="M -26,0 Q -34,-30 -10,-36 L 10,-36 Q 34,-30 26,0 Z" fill="#b4562b" {...st} /><path d="M -14,-44 L 14,-44" stroke={INK} strokeWidth={5} /></g></g>;
    }
    case "water": {
      const u = ease(ramp(f, t0, t1));
      const y = lerp(fx.from as number, fx.to as number, u);
      return <g><path d={`M -800,${y} ${Array.from({ length: 40 }).map((_, i) => `Q ${-800 + i * 100 + 25},${y - 10 + Math.sin(f / 10 + i) * 8} ${-800 + i * 100 + 50},${y} T ${-800 + (i + 1) * 100},${y}`).join(" ")} V 1500 H -800 Z`} fill="#a9825a" opacity={0.86} stroke={INK} strokeWidth={4} /></g>;
    }
    default: return null;
  }
};

/** screen-space coins falling for "দাম দিতে হয়" */
export const Coins: React.FC<{ f: number; t0: number }> = ({ f, t0 }) => (
  <g>{Array.from({ length: 22 }).map((_, i) => { const t = (f - t0 - random(`c${i}`) * 40) / 60; if (t < 0 || t > 1.2) return null; return <g key={i} transform={`translate(${200 + random(`cx${i}`) * 1500},${-60 + t * 1100}) rotate(${t * 360})`}><g transform="scale(2)"><P.Coin /></g></g>; })}</g>
);

// ───────────── symbolic set-pieces (screen space 1920×1080) ─────────────
const MONTHS = ["শ্রাবণ", "আষাঢ়", "জ্যৈষ্ঠ", "বৈশাখ", "চৈত্র", "ফাল্গুন", "মাঘ", "পৌষ", "অগ্রহায়ণ", "কার্তিক", "আশ্বিন", "ভাদ্র"];
export const Special: React.FC<{ sp: { k: string; [k: string]: unknown }; f: number; lt: number }> = ({ sp, f, lt }) => {
  switch (sp.k) {
    case "calendar": {
      const dir = (sp.dir as number) ?? 1;
      const flipLen = 11;
      const idx = Math.floor(lt / flipLen);
      const ph = (lt % flipLen) / flipLen;
      const m = (i: number) => MONTHS[((dir < 0 ? i : -i) % 12 + 12) % 12];
      const page = (name: string, yy: number) => (
        <g>
          <rect x={-250} y={-300} width={500} height={600} rx={18} fill="#fffaf0" {...st} strokeWidth={6} />
          <rect x={-250} y={-300} width={500} height={120} rx={18} fill={C.rose} {...st} strokeWidth={6} />
          <text x={0} y={-212} textAnchor="middle" fontSize={78} fontWeight={700} fill="#fff" fontFamily="'Hind Siliguri'">{name}</text>
          {Array.from({ length: 5 }).map((_, r) => Array.from({ length: 7 }).map((__, c) => <rect key={`${r}${c}`} x={-210 + c * 60} y={-150 + r * 80} width={46} height={52} rx={8} fill="none" stroke={INK} strokeWidth={2.4} opacity={0.3} />))}
          <circle cx={-90 + (yy % 4) * 60} cy={-70 + (yy % 3) * 80} r={30} fill="none" stroke={C.rose} strokeWidth={6} opacity={0.8} />
        </g>
      );
      return (
        <g transform="translate(960,560) scale(1.5)">
          <ellipse cx={0} cy={330} rx={300} ry={26} fill={C.shadow} />
          {page(m(idx + 1), idx + 1)}
          <g transform={`scale(1,${1 - ph * 1.0})`} style={{ transformOrigin: "0 -300px" }}>{ph < 1 ? page(m(idx), idx) : null}</g>
          <circle cx={-120} cy={-306} r={10} fill={INK} /><circle cx={120} cy={-306} r={10} fill={INK} />
        </g>
      );
    }
    case "cups": {
      const breathe = 1 + Math.sin(lt / 40) * 0.01;
      const cup = (x: number, y: number, k: number) => (
        <g transform={`translate(${x},${y})`}>
          <ellipse cx={8} cy={12} rx={118} ry={118} fill={C.shadow} />
          <circle r={118} fill="#efe6d2" {...st} strokeWidth={6} />
          <circle r={86} fill="#fff6e3" {...st} strokeWidth={5} />
          <circle r={70} fill="#c98b4e" stroke={INK} strokeWidth={4} />
          <circle cx={-18} cy={-18} r={22} fill="#fff" opacity={0.3} />
          <path d="M 86,-10 Q 150,-14 142,26 Q 134,52 92,40" fill="none" stroke={INK} strokeWidth={9} />
          {[0, 1, 2].map((i) => { const t = ((lt * 0.025 + i / 3 + k) % 1); return <circle key={i} r={30 + t * 50} cx={Math.sin(t * 6 + i) * 20} cy={-t * 30} fill="none" stroke="#fff" strokeWidth={5} opacity={(1 - t) * 0.7} />; })}
        </g>
      );
      return (
        <g>
          <rect width={1920} height={1080} fill="#a8693d" />
          {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M 0,${i * 130} H 1920`} stroke={INK} strokeWidth={3} opacity={0.25} />)}
          <g transform={`translate(960,540) scale(${breathe}) translate(-960,-540)`}>
            {cup(430, 540, 0)}
            {cup(1490, 540, 0.4)}
            <path d="M 600,540 H 1320" stroke="#fff6e3" strokeWidth={8} strokeDasharray="6 22" strokeLinecap="round" opacity={0.7} />
            <path d="M 620,540 l 30,-22 M 620,540 l 30,22 M 1300,540 l -30,-22 M 1300,540 l -30,22" stroke="#fff6e3" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
          </g>
          <rect width={1920} height={1080} fill="#1d1620" opacity={0.12 * ramp(lt, 0, 20)} />
        </g>
      );
    }
    case "clues": {
      const t = (c: Cue) => f - cue(c);
      const frames = [
        { c: [159] as Cue, from: [-500, 280], to: [560, 330], label: "হাতের কালচে তেল", art: <g><path d="M -70,40 Q -80,-30 -50,-40 L 50,-40 Q 80,-30 70,40 Z" fill="#d8a678" {...st} /><path d="M -50,-40 V -90 M -20,-40 V -104 M 10,-40 V -100 M 38,-40 V -88" stroke={INK} strokeWidth={16} strokeLinecap="round" /><path d="M -50,-40 V -90 M -20,-40 V -104 M 10,-40 V -100 M 38,-40 V -88" stroke="#d8a678" strokeWidth={9} strokeLinecap="round" /><ellipse cx={10} cy={-96} rx={30} ry={12} fill="#1d1620" opacity={0.9} /></g> },
        { c: [160] as Cue, from: [2400, 300], to: [1360, 330], label: "পকেটের দিকে চাওয়া", art: <g><path d="M -64,-70 H 64 V 60 H -64 Z" fill="#3f6fb5" {...st} /><path d="M -34,-10 H 34 V 44 Q 0,56 -34,44 Z" fill="#2f5896" {...st} strokeWidth={3} /><g transform="translate(0,-92)"><ellipse rx={36} ry={20} fill="#fffdf6" {...st} /><circle cx={4} cy={6} r={12} fill={INK} /></g></g> },
        { c: [161] as Cue, from: [960, 1400], to: [960, 760], label: "ব্রেকের নতুন তার", art: <g transform="scale(0.7) translate(0,70)"><P.Cycle /></g> },
      ];
      const merge = ease(ramp(f, cue([162]), cue([162, 8])));
      return (
        <g>
          <rect width={1920} height={1080} fill="#241c32" />
          <circle cx={960} cy={540} r={380 + merge * 90} fill="#ffd27a" opacity={0.08 + merge * 0.2} />
          {frames.map((fr, i) => {
            const u = ease(clamp(t(fr.c) / 20, 0, 1));
            const x = lerp(fr.from[0], fr.to[0], u) * (1 - merge) + 960 * merge;
            const y = lerp(fr.from[1], fr.to[1], u) * (1 - merge) + 540 * merge;
            return (
              <g key={i} transform={`translate(${x},${y}) scale(${1 - merge * 0.2}) rotate(${(1 - u) * (i - 1) * 14})`} opacity={1 - merge * 0.55}>
                <rect x={-210} y={-170} width={420} height={340} rx={22} fill="#fffaf0" {...st} strokeWidth={7} />
                <g transform="translate(0,20)">{fr.art}</g>
                <text x={0} y={150} textAnchor="middle" fontSize={34} fontWeight={700} fill={INK} fontFamily="'Hind Siliguri'">{fr.label}</text>
              </g>
            );
          })}
          {t([161]) > 18 && <g stroke="#ffd27a" strokeWidth={8} opacity={(1 - merge) * ramp(t([161]), 18, 30)} strokeLinecap="round" strokeDasharray="14 14"><path d="M 560,330 L 1360,330 L 960,760 Z" fill="none" /></g>}
          {merge > 0.4 && <g transform="translate(960,540)" opacity={ramp(merge, 0.4, 1)}><P.Heart s={3.4} crack={0} color="#ffd27a" /></g>}
        </g>
      );
    }
    case "balance":
    case "pawn": {
      const isBal = sp.k === "balance";
      const tilt = isBal ? lerp(0.0, -0.9, ease(ramp(f, cue([212, 2]), cue([212, 10])))) * -1 + (-1) * 0 : 0;
      const sh = (c: Cue, d = 14) => spring({ frame: f - cue(c), fps: FPS, config: { damping: 11, stiffness: 160, mass: 0.6 }, durationInFrames: d + 20 });
      const extra = isBal ? ramp(f, cue([213, 4]), cue([213, 30])) * 0.3 : 0;
      const tt = clamp(tilt + extra, -1, 1);
      const left = isBal ? <g transform="translate(0,-50) scale(0.4)"><P.Motorbike /><g transform="translate(0,-260)"><rect x={-90} y={-30} width={180} height={56} rx={10} fill="#fffaf0" {...st} /><text x={0} y={10} textAnchor="middle" fontSize={44} fontWeight={700} fill={INK} fontFamily="'Hind Siliguri'">২৫,০০০ ৳</text></g></g> : <g transform="translate(0,-20) scale(1.3)"><g transform={`scale(${sh([209])})`}><path d="M -60,0 L 60,0 L 76,-50 L -44,-50 Z" fill="#8fb05a" {...st} /><path d="M -30,-4 L -14,-46 M 0,-4 L 16,-46 M 30,-4 L 46,-46" stroke={INK} strokeWidth={2} opacity={0.4} /></g></g>;
      const right = isBal ? <g transform="translate(0,-34) scale(0.42)"><P.Cycle /></g> : <g transform={`translate(0,-34) scale(${sh([210]) * 1.5})`}><P.Heart s={0.9} /><path d="M -24,-4 q 12,-22 24,0 q 12,22 24,0" stroke="#ffd45e" strokeWidth={5} fill="none" /></g>;
      const hidden = isBal ? (
        <g transform="translate(-210,-210)">
          <g transform={`translate(760,450) scale(${sh([213, 5])})`}><path d="M -50,-36 H 50 Q 64,-36 64,-20 V 20 Q 64,36 50,36 H 10 L -14,60 L -12,36 H -50 Q -64,36 -64,20 V -20 Q -64,-36 -50,-36 Z" fill="#fffaf0" {...st} /><path d="M -34,0 h 68" stroke={INK} strokeWidth={5} strokeDasharray="4 12" /><path d="M 4,-34 l -8,22 l 10,10 l -8,24" stroke={INK} strokeWidth={4} fill="none" /></g>
          <g transform={`translate(900,400) scale(${sh([213, 12])})`}><circle r={40} fill="#fff6c8" {...st} /><circle cx={14} cy={-8} r={34} fill="#cfe0f0" opacity={0.0} /><path d="M -20,50 h 40 l 8,40 h -56 Z" fill="#6f6a74" {...st} /><path d="M 0,60 v -12" stroke="#ffa43a" strokeWidth={8} /></g>
          <g transform={`translate(1020,452) scale(${sh([213, 20]) * 1.0})`}><P.Heart s={0.8} color="#d9503f" /></g>
        </g>
      ) : null;
      return (
        <g>
          <rect width={1920} height={1080} fill="#f7ecd4" />
          <ellipse cx={960} cy={940} rx={600} ry={40} fill="#000" opacity={0.1} />
          <g transform="translate(960,900) scale(1.5)"><P.Scale tilt={tt} left={left} right={right} /></g>
          {hidden && tt > 0.1 && <g opacity={ramp(f, cue([213, 4]), cue([213, 18]))} transform="translate(120,0)">{hidden}</g>}
          {!isBal && <g fontFamily="'Hind Siliguri'" fontWeight={700} fontSize={54} fill={INK}><g transform="translate(560,320)" opacity={sh([209])}><rect x={-100} y={-40} width={200} height={76} rx={10} fill="#e3a83b" {...st} /><text x={0} y={14} textAnchor="middle">বন্ধক</text></g><g transform="translate(1360,320)" opacity={sh([210])}><rect x={-100} y={-40} width={200} height={76} rx={10} fill="#e3a83b" {...st} /><text x={0} y={14} textAnchor="middle">বন্ধক</text></g></g>}
        </g>
      );
    }
    case "farhouse": {
      const u = ramp(lt, 0, 300);
      const sc = lerp(0.9, 0.3, u);
      return (
        <g transform={`translate(1560,${640 - (1 - sc) * 10}) scale(${sc})`} opacity={0.95}>
          <rect x={-190} y={-170} width={380} height={170} fill="#cfae82" {...st} /><path d="M -220,-170 L -70,-250 L 70,-250 L 220,-170 Z" fill="#8e8f98" {...st} /><rect x={-26} y={-110} width={52} height={110} fill="#6b4a31" {...st} />
          <circle cx={-260} cy={-170} r={70} fill="#5f9150" {...st} />
        </g>
      );
    }
    case "phone": {
      const u = ramp(f, cue([217, 2]), cue([217, 14]));
      return u > 0 ? (
        <g transform={`translate(1480,560) rotate(${Math.sin(f * 1.2) * 4 * (1 - ramp(f, cue([217, 18]), cue([217, 26])))})`} opacity={u}>
          <rect x={-120} y={-220} width={240} height={440} rx={34} fill="#2a2230" {...st} strokeWidth={7} />
          <rect x={-102} y={-196} width={204} height={392} rx={18} fill="#bfe6ff" />
          <circle cy={-70} r={46} fill="#f0cca6" {...st} /><path d="M -50,10 Q 0,-30 50,10 V 40 H -50 Z" fill="#a14f63" {...st} />
          <text y={110} textAnchor="middle" fontSize={34} fontWeight={700} fill={INK} fontFamily="'Hind Siliguri'">প্রিয় মানুষ</text>
          <g transform="translate(0,160)"><circle r={26} fill="#4caf6a" {...st} strokeWidth={3} /><path d="M -10,6 q -4,-22 4,-22 l 6,8 l -4,6 q 4,6 8,8 l 6,-4 l 8,6 q 0,8 -12,12 q -12,0 -16,-14 Z" fill="#fff" /></g>
          <g stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8}>{[0, 1].map((i) => <path key={i} d={`M ${150 + i * 26},-60 q 20,60 0,120`} opacity={1 - ((f * 0.05 + i * 0.4) % 1)} />)}</g>
        </g>
      ) : null;
    }
    default: return null;
  }
};
