// ───────────── AmaGolpo core: style tokens, narration timing, lip-sync ─────────────
import timingJson from "../data/timing.json";
import envelopeJson from "../data/envelope.json";

export const W = 1920;
export const H = 1080;
export const FPS = 30;

// Style tokens preserved from the supplied "Chhaya-Cut" style skill.
export const C = {
  ink: "#2b1d33",
  inkSoft: "rgba(43,29,51,0.55)",
  wall: "#ecdfcc",
  wallShade: "#dccbb2",
  floor: "#b98a5c",
  floorDark: "#9a6f46",
  night: "#27345a",
  nightDeep: "#18203d",
  lamp: "#ffc97a",
  paper: "#fffaf0",
  shadow: "rgba(110,52,72,0.16)",
  blush: "#e8788a",
  teal: "#2f7f7a",
  mustard: "#e3a83b",
  plum: "#a14f63",
  sage: "#7f9a55",
  rose: "#d9503f",
};

export type Emotion = "forced" | "neutral" | "happy" | "worried" | "grumpy" | "surprised" | "tired" | "sad" | "cry" | "ashamed";
export type MouthShape = "closed" | "A" | "O" | "E" | "teeth";
export const EMOTIONS: Record<Emotion, { browY: number; browAngle: number; lid: number; mouth: "smile" | "frown" | "flat" | "o" | "wail" | "small"; blush: number }> = {
  neutral: { browY: 0, browAngle: 0, lid: 0.05, mouth: "flat", blush: 0.25 },
  happy: { browY: -5, browAngle: 7, lid: 0.18, mouth: "smile", blush: 0.5 },
  worried: { browY: -7, browAngle: 15, lid: 0.12, mouth: "frown", blush: 0.2 },
  grumpy: { browY: 3, browAngle: -13, lid: 0.32, mouth: "frown", blush: 0.15 },
  surprised: { browY: -16, browAngle: 2, lid: -0.15, mouth: "o", blush: 0.3 },
  tired: { browY: 0, browAngle: 9, lid: 0.45, mouth: "flat", blush: 0.2 },
  sad: { browY: -4, browAngle: 20, lid: 0.3, mouth: "frown", blush: 0.35 },
  cry: { browY: -2, browAngle: 24, lid: 0.42, mouth: "wail", blush: 0.65 },
  ashamed: { browY: -3, browAngle: 14, lid: 0.38, mouth: "small", blush: 0.7 },
  forced: { browY: -4, browAngle: 16, lid: 0.25, mouth: "smile", blush: 0.3 },
};

// ───────────── narration timing (master timeline) ─────────────
export type TimedWord = { w: string; s: number; e: number };
export type TimedSentence = { i: number; text: string; start: number; end: number; startFrame: number; endFrame: number; words: TimedWord[]; section: number };
export const TIMING = timingJson as unknown as { fps: number; durationSec: number; durationFrames: number; sentences: TimedSentence[] };
export const SENT = TIMING.sentences;
export const TAIL = 90; // silent title tail (music outro) after the last narrated word
export const FILM_FRAMES = TIMING.durationFrames + TAIL;
const ENV = envelopeJson as number[];

/** A cue = [sentence, wordIndex?, frameOffset?] or an absolute frame number. */
export type Cue = number | [number, number?, number?];
export function cue(c: Cue): number {
  if (typeof c === "number") return c;
  const [si, wi = 0, dt = 0] = c;
  const s = SENT[Math.min(si, SENT.length - 1)];
  if (wi === 0) return s.startFrame + dt;
  const w = s.words[Math.min(wi, s.words.length - 1)];
  return Math.round(w.s * FPS) + dt;
}
/** Frame at which sentence `si` ends. */
export const cueEnd = (si: number, dt = 0) => SENT[si].endFrame + dt;

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const ramp = (f: number, a: number, b: number) => clamp((f - a) / Math.max(1, b - a), 0, 1);
export const rampE = (f: number, a: number, b: number) => ease(ramp(f, a, b));
export const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h >>> 0) % 100000) / 100000;
};

// ───────────── dialogue (spoken by characters inside the narrated sentences) ─────────────
export type Dialogue = { s: number; w0?: number; w1?: number; who: string; to: string; from?: string };

/** Frame range + text of a dialogue segment inside the narration. */
export function dlgRange(d: Dialogue) {
  const sen = SENT[d.s];
  let w0 = d.w0 ?? 0;
  if (d.from) { const ix = sen.words.findIndex((x) => x.w.includes(d.from!)); if (ix >= 0) w0 = ix; }
  const w1 = d.w1 ?? sen.words.length - 1;
  const a = sen.words[w0];
  const b = sen.words[w1];
  const ws = sen.words.slice(w0, w1 + 1);
  const text = ws.map((x, i) => (i === 0 && x.w.includes("—") ? x.w.split("—").pop()! : x.w)).join(" ").replace(/^[“"]|[”"]$/g, "");
  return { start: Math.round(a.s * FPS), end: Math.round(b.e * FPS), text, words: ws };
}

// ───────────── lip-sync: Bengali grapheme → viseme, gated by the real audio envelope ─────────────
const VOW_A = /[আাঅঐৈ]/;
const VOW_O = /[ওোউুঊূঔৌ]/;
const VOW_E = /[এেইিঈীঋৃ]/;
const LAB = /[পফবভম]/;

function visemeSeq(word: string): MouthShape[] {
  const seq: MouthShape[] = [];
  for (const ch of word) {
    if (VOW_A.test(ch)) seq.push("A");
    else if (VOW_O.test(ch)) seq.push("O");
    else if (VOW_E.test(ch)) seq.push("E");
    else if (LAB.test(ch)) seq.push("closed");
    else if (/[\u0995-\u09B9]/.test(ch)) seq.push("teeth"); // consonant with inherent vowel
  }
  return seq.length ? seq : ["E"];
}
const visCache = new Map<string, MouthShape[]>();

/** mouth at frame f for words list (frames). Returns closed when the audio is silent. */
export function mouthFor(words: TimedWord[], f: number): { shape: MouthShape; open: number; speaking: boolean } {
  const e = (ENV[f] ?? 0) / 255;
  const t = f / FPS;
  for (const w of words) {
    if (t >= w.s - 0.02 && t <= w.e + 0.04) {
      let seq = visCache.get(w.w);
      if (!seq) visCache.set(w.w, (seq = visemeSeq(w.w)));
      const u = clamp((t - w.s) / Math.max(0.05, w.e - w.s), 0, 0.999);
      const shape = seq[Math.floor(u * seq.length)];
      // syllable-rate jaw motion: open peaks mid-syllable
      const syl = Math.abs(Math.sin(u * seq.length * Math.PI));
      const open = clamp(e * 1.6 * (0.35 + 0.65 * syl), 0, 1);
      if (e < 0.04 || open < 0.1) return { shape: "closed", open: 0, speaking: true };
      return { shape: shape === "closed" ? "closed" : open > 0.55 && shape === "A" ? "A" : shape, open, speaking: true };
    }
  }
  return { shape: "closed", open: 0, speaking: false };
}

// ───────────── camera / handheld (style: stateless layered noise) ─────────────
import { noise2D } from "@remotion/noise";
export function handheld(f: number, intensity: number) {
  const t = f / 30;
  const i = intensity;
  const dx = (noise2D("hx", t * 0.55, 0) * 11 + noise2D("hx2", t * 1.9, 5) * 4.5) * i;
  const dy = (noise2D("hy", t * 0.6, 1) * 9 + noise2D("hy2", t * 2.3, 7) * 3.5) * i;
  const rot = (noise2D("hr", t * 0.45, 2) * 0.55 + noise2D("hr2", t * 1.7, 9) * 0.18) * i;
  const zoom = 1 + (noise2D("hz", t * 0.35, 3) * 0.006 + Math.sin(t * 1.3) * 0.0025) * i;
  return { dx, dy, rot, zoom };
}
