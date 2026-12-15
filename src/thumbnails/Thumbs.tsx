// Three original, purpose-built YouTube thumbnails (1280×720) — illustrated from scratch in the Chhaya-Cut style,
// NOT video frames. Bengali text, strong hierarchy, face-first compositions, no major spoilers.
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, EMOTIONS, Emotion } from "../film/core";
import { LOOKS, ik } from "../film/engine";
import { Puppet, PuppetState } from "../film/Puppet";
import * as P from "../film/props";
import { FONT } from "../film/fonts";

const ps = (em: Emotion, o: Partial<PuppetState> = {}): PuppetState => ({
  em: EMOTIONS[em], gaze: { eyeX: 0, eyeY: 0, headX: 0, headY: 0 }, mouth: { shape: "closed", open: 0, speaking: false }, blink: 0,
  arms: { L: { a: 7, b: 3 }, R: { a: 7, b: 3 } }, pose: "stand", walk: 0, seat: 158, lean: 0, tears: 0, headDip: 0, speakEnv: 0, ...o,
});

const Rays: React.FC<{ c1: string; c2: string; cx: number; cy: number }> = ({ c1, c2, cx, cy }) => (
  <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
    <defs><radialGradient id={`g${c1}`} cx={cx / 1280} cy={cy / 720} r="0.85"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></radialGradient></defs>
    <rect width={1280} height={720} fill={`url(#g${c1})`} />
    {Array.from({ length: 18 }).map((_, i) => <path key={i} d={`M ${cx},${cy} L ${cx + Math.cos(i * 0.35) * 1600},${cy + Math.sin(i * 0.35) * 1600} L ${cx + Math.cos(i * 0.35 + 0.15) * 1600},${cy + Math.sin(i * 0.35 + 0.15) * 1600} Z`} fill="#fff" opacity={0.07} />)}
  </svg>
);
const RainLines: React.FC<{ o?: number }> = ({ o = 0.35 }) => (
  <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }} stroke="#e6f0ff" strokeWidth={3} strokeLinecap="round" opacity={o}>
    {Array.from({ length: 70 }).map((_, i) => { const x = (i * 211) % 1400 - 60; const y = (i * 97) % 760 - 40; return <line key={i} x1={x} y1={y} x2={x - 14} y2={y + 54} />; })}
  </svg>
);
const Title: React.FC<{ lines: string[]; size: number; x: number; y: number; align?: "left" | "center"; colors?: string[]; rot?: number }> = ({ lines, size, x, y, align = "left", colors = ["#fff3b0", "#ffd23f"], rot = -3 }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.12, textAlign: align, transform: `rotate(${rot}deg)`, transformOrigin: "0 0" }}>
    {lines.map((l, i) => (
      <div key={i} style={{ color: colors[i % colors.length], WebkitTextStroke: `${size * 0.14}px ${C.ink}`, paintOrder: "stroke fill", textShadow: `0 ${size * 0.07}px 0 ${C.ink}, 0 ${size * 0.12}px 18px rgba(0,0,0,.35)` }}>{l}</div>
    ))}
  </div>
);

/** A — close-up: Farhad, hand on chest, a cracked heart, the brass bell glowing. */
export const ThumbA: React.FC = () => (
  <AbsoluteFill style={{ background: "#3b2a4a", overflow: "hidden" }}>
    <Rays c1="#f6a96b" c2="#4b3566" cx={900} cy={420} />
    <RainLines />
    <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
      <ellipse cx={940} cy={520} rx={230} ry={230} fill="#ffd27a" opacity={0.28} />
      <g transform="translate(980,610) scale(5.2)"><P.Bell shine /></g>
      <g transform="translate(560,300) rotate(10) scale(1.7)"><P.Heart crack={1} s={1} /></g>
      <g transform="translate(330,905) scale(1.62)"><Puppet uid="tA" look={LOOKS.farhadP} f={0} st={ps("sad", { tears: 0.5, arms: { L: { a: 7, b: 3 }, R: ik("R", 26, -258) }, gaze: { eyeX: 0.5, eyeY: 0.2, headX: 0.4, headY: 0.05 } })} /></g>
    </svg>
    <Title lines={["বেলের শব্দে", "বুক ভেঙে গেল!"]} size={92} x={690} y={34} colors={["#ffffff", "#ffd23f"]} />
  </AbsoluteFill>
);

/** B — conflict: proud, arms-crossed son-in-law vs a quietly hurt father-in-law offering an old cycle. */
export const ThumbB: React.FC = () => (
  <AbsoluteFill style={{ background: "#51607a", overflow: "hidden" }}>
    <Rays c1="#9fb3cc" c2="#2a3350" cx={640} cy={380} />
    <RainLines o={0.5} />
    <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
      <rect y={590} width={1280} height={140} fill="#6b5036" />
      <g transform="translate(1010,640) scale(1.55)"><P.Cycle newCable /></g>
      <g transform="translate(250,930) scale(1.5)"><Puppet uid="tB1" look={LOOKS.farhadP} f={0} st={ps("grumpy", { arms: { L: ik("L", 26, -250), R: ik("R", -26, -246) }, gaze: { eyeX: -0.7, eyeY: -0.1, headX: -0.7, headY: 0 } })} /></g>
      <g transform="translate(640,930) scale(-1.5,1.5)"><Puppet uid="tB2" look={LOOKS.giasOld} f={0} st={ps("forced", { arms: { L: { a: 7, b: 3 }, R: ik("R", 150, -300) }, gaze: { eyeX: 0.6, eyeY: 0.1, headX: 0.3, headY: 0 }, headDip: 3 })} /></g>
    </svg>
    <Title lines={["“লাগবে না, আব্বা!”"]} size={104} x={80} y={22} colors={["#ffffff"]} rot={-2} />
  </AbsoluteFill>
);

/** C — symbol: the glittering motorbike vs the old cycle with its brass bell — a question, not an answer. */
export const ThumbC: React.FC = () => (
  <AbsoluteFill style={{ background: "#222", overflow: "hidden" }}>
    <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
      <defs><clipPath id="cl"><path d="M 0,0 L 700,0 L 560,720 L 0,720 Z" /></clipPath><clipPath id="cr"><path d="M 700,0 L 1280,0 L 1280,720 L 560,720 Z" /></clipPath></defs>
      <g clipPath="url(#cl)"><rect width={1280} height={720} fill="#ffcf6b" /><circle cx={300} cy={420} r={330} fill="#fff0b8" opacity={0.7} /><g transform="translate(330,590) scale(1.55)"><P.Motorbike shine={1} /></g>
        <g transform="translate(330,330)"><rect x={-132} y={-32} width={264} height={64} rx={14} fill="#fffaf0" stroke={C.ink} strokeWidth={6} transform="rotate(-5)" /><text x={0} y={14} textAnchor="middle" fontSize={46} fontWeight={700} fill={C.ink} fontFamily={FONT} transform="rotate(-5)">২৫,০০০ টাকা</text></g></g>
      <g clipPath="url(#cr)"><rect width={1280} height={720} fill="#3d4a66" /><circle cx={960} cy={440} r={300} fill="#ffd27a" opacity={0.22} /><g transform="translate(940,610) scale(1.7)"><P.Cycle newCable dust={0.3} /></g><g transform="translate(1018,300) scale(2.4)"><P.Bell shine /></g></g>
      <path d="M 700,0 L 560,720" stroke={C.ink} strokeWidth={10} />
      <g transform="translate(630,360)"><circle r={54} fill={C.rose} stroke={C.ink} strokeWidth={8} /><text y={26} textAnchor="middle" fontSize={72} fontWeight={700} fill="#fff" fontFamily={FONT}>?</text></g>
    </svg>
    <RainLines o={0.2} />
    <Title lines={["কোনটার দাম", "বেশি?"]} size={96} x={380} y={26} align="center" colors={["#ffffff", "#ffd23f"]} rot={0} />
  </AbsoluteFill>
);

export const ThumbSheet: React.FC = () => {
  const items = [
    { C: ThumbA, name: "A — ক্লোজ-আপ: বেলের শব্দে বুক ভেঙে গেল", note: "Close-up emotion + cracked heart + glowing bell" },
    { C: ThumbB, name: "B — দ্বন্দ্ব: “লাগবে না, আব্বা!”", note: "Two-character conflict in the rain" },
    { C: ThumbC, name: "C — প্রতীক: কোনটার দাম বেশি?", note: "Motorbike vs old cycle — a question, no answer" },
  ];
  return (
    <AbsoluteFill style={{ background: "#18101f", fontFamily: FONT, color: "#fff" }}>
      <div style={{ position: "absolute", left: 40, top: 22, fontSize: 40, fontWeight: 700 }}>পিতলের বেল — Thumbnail comparison (1280×720 each)</div>
      {items.map((it, i) => (
        <div key={i} style={{ position: "absolute", left: 40 + i * 620, top: 100, width: 600 }}>
          <div style={{ width: 600, height: 338, overflow: "hidden", border: i === 0 ? "6px solid #ffd23f" : "3px solid #555", boxSizing: "content-box", borderRadius: 10 }}><div style={{ width: 1280, height: 720, transform: "scale(0.46875)", transformOrigin: "0 0", position: "relative" }}><it.C /></div></div>
          <div style={{ marginTop: 12, fontSize: 28, fontWeight: 700 }}>{it.name}{i === 0 ? "  ★ সুপারিশকৃত" : ""}</div>
          <div style={{ fontSize: 22, opacity: 0.75 }}>{it.note}</div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 40, top: 560, display: "flex", gap: 40 }}>
        {items.map((it, i) => <div key={i} style={{ width: 168, height: 94, overflow: "hidden", border: "2px solid #555" }}><div style={{ width: 1280, height: 720, transform: "scale(0.13125)", transformOrigin: "0 0", position: "relative" }}><it.C /></div></div>)}
        <div style={{ fontSize: 24, opacity: 0.8, alignSelf: "center" }}>← mobile-size legibility check (168 px wide)</div>
      </div>
      <div style={{ position: "absolute", left: 40, top: 700, width: 1840, fontSize: 30, lineHeight: 1.5 }}>
        <b style={{ color: "#ffd23f" }}>Recommended: A.</b> One dominant focal point (a crying face), a cracked heart that explains the emotion without the story, and the brass bell as the mystery object. The line “বেলের শব্দে বুক ভেঙে গেল” raises a question (why would a bell break a heart?) and reveals nothing about the outcome. B has the clearest conflict but shows the key rejection; C is the most symbolic but needs a second to read at phone size. None shows the land mortgage or the ending.
      </div>
    </AbsoluteFill>
  );
};
