// Cast, IK arm solver, acts library and per-frame actor resolution. Pure functions of the frame number → deterministic renders.
import React from "react";
import { noise2D } from "@remotion/noise";
import { random } from "remotion";
import { C, EMOTIONS, Emotion, Cue, Dialogue, cue, dlgRange, mouthFor, clamp, lerp, ease, ramp, hash } from "./core";
import { Arm, HEAD_CENTER, Look, PuppetState, UPPER, FORE } from "./Puppet";
import { Bell, Bananas, Cup, Ledger, Phone, Plate, SareeBag, Sack, Wrench } from "./props";

// ───────────────────────── cast (looks stay consistent in every shot) ─────────────────────────
export const NAMES: Record<string, { name: string; color: string }> = {
  farhad: { name: "ফরহাদ", color: "#3f6fb5" },
  aleya: { name: "আলেয়া", color: "#2f7f7a" },
  gias: { name: "গিয়াস উদ্দিন", color: "#8b5a36" },
  karim: { name: "আব্বা", color: "#7f9a55" },
  shiuli: { name: "শিউলি", color: "#a14f63" },
  ammu: { name: "আম্মা", color: "#b4562b" },
  owner: { name: "মালিক", color: "#6b6f8a" },
  kader: { name: "কাদের চাচা", color: "#5a7f55" },
  farhadY: { name: "ফরহাদ", color: "#3f6fb5" },
};
const base = { forearm: "sleeve" as const };
export const LOOKS: Record<string, Look> = {
  // Farhad, 23-24 — shop shirt & trousers
  farhad: { ...base, skin: "#d8a678", headwear: "hair", cloth: "#2b1d33", top: "#c9d6e8", topLight: "#e6eef8", bottom: "pants", bottomColor: "#4b4f66", hem: "#4b4f66", brow: C.ink, shoes: "#3a2b2f", age: 23 },
  // Farhad in the blue panjabi Aleya bought him
  farhadP: { ...base, skin: "#d8a678", headwear: "hair", cloth: "#2b1d33", top: "#3f6fb5", topLight: "#7fa3d8", bottom: "pants", bottomColor: "#e8d9b8", hem: "#e8d9b8", brow: C.ink, kurta: true, shoes: "#3a2b2f", age: 23 },
  aleya: { ...base, skin: "#f0cca6", headwear: "scarf", cloth: "#d9a441", top: "#3d8a6a", topLight: "#7fc1a0", bottom: "dress", bottomColor: "#3d8a6a", hem: "#f4dca0", brow: C.ink, lashes: true, flower: false, age: 21 },
  gias: { ...base, skin: "#c99870", headwear: "cap", cloth: "#f2ecdd", top: "#8fa27a", topLight: "#b9c79e", bottom: "lungi", bottomColor: "#6b4b3e", hem: "#e8d9b8", brow: "#8b8591", moustache: "#cfcad2", beard: "#d9d4dc", wrinkles: true, forearm: "skin", gamcha: true, age: 58 },
  karim: { ...base, skin: "#d8a678", headwear: "hair", cloth: "#2b1d33", top: "#9a7a55", topLight: "#c2a47a", bottom: "lungi", bottomColor: "#3b5b8c", hem: "#e8d9b8", brow: C.ink, moustache: "#2b1d33", forearm: "skin", age: 50 },
  shiuli: { ...base, skin: "#f0cca6", headwear: "braids", cloth: "#2b1d33", top: "#f7f3ea", topLight: "#cfe0f0", bottom: "dress", bottomColor: "#3b5b8c", hem: "#e8e1d0", brow: C.ink, lashes: true, age: 14 },
  ammu: { ...base, skin: "#dcb792", headwear: "scarf", cloth: "#a14f63", hairBack: "#9a929e", top: "#b4562b", topLight: "#e6a27a", bottom: "saree", bottomColor: "#a14f63", hem: "#ecd0a3", brow: "#8b8591", wrinkles: true, age: 50 },
  owner: { ...base, skin: "#c99870", headwear: "cap", cloth: "#d9d2c4", top: "#6b6f8a", topLight: "#9a9eb8", bottom: "lungi", bottomColor: "#4b6a5c", hem: "#e8d9b8", brow: C.ink, moustache: "#2b1d33", forearm: "skin", age: 45 },
  kader: { ...base, skin: "#c99870", headwear: "cap", cloth: "#f2ecdd", top: "#d7d0be", topLight: "#efe9d8", bottom: "lungi", bottomColor: "#5a7f55", hem: "#e8d9b8", brow: "#8b8591", beard: "#e6e1e8", forearm: "skin", wrinkles: true, age: 62 },
};
LOOKS.farhadY = LOOKS.farhad;
LOOKS.aleyaB = { ...LOOKS.aleya, top: "#c0392b", topLight: "#e8786a", bottomColor: "#c0392b", cloth: "#e3a83b", hem: "#f3d27a", flower: true };
LOOKS.giasOld = { ...LOOKS.gias, top: "#8d9a85", topLight: "#a9b59f" };
LOOKS.giasGrey = { ...LOOKS.gias, top: "#b9c0b0", topLight: "#d6dccc", cloth: "#fbf7ee" };

// ───────────────────────── types ─────────────────────────
export type GazeT = string | [number, number] | "cam" | "down" | "up" | "away" | "auto";
export type Key = {
  t: Cue;
  x: number;
  y?: number;
  s?: number; // override puppet scale (default = depth scale)
  pose?: "stand" | "sit";
  seat?: number;
  em?: Emotion;
  g?: GazeT;
  act?: string; // see ACTS
  flip?: 1 | -1;
  tears?: number;
  lean?: number;
  look?: string;
};
export type Track = { id: string; look?: string; keys: Key[]; vis?: [Cue, Cue?] };
export type Pt = [number, number];

export const depthScale = (y: number) => 0.42 + (y - 600) * 0.00105;

// ───────────────────────── 2-bone IK (hands really touch what they touch) ─────────────────────────
const RAD = 180 / Math.PI;
export function ik(side: "L" | "R", tx: number, ty: number): Arm {
  const s = side === "L" ? -1 : 1;
  const sx = s * 50;
  const sy = -287;
  let dx = (tx - sx) * s; // mirror so the maths is always for the right arm
  let dy = ty - sy;
  let d = Math.hypot(dx, dy);
  const max = UPPER + FORE - 3;
  if (d > max) { dx *= max / d; dy *= max / d; d = max; }
  d = Math.max(d, 24);
  const phi = Math.atan2(dx, dy) * RAD;
  const al = Math.acos(clamp((UPPER * UPPER + d * d - FORE * FORE) / (2 * UPPER * d), -1, 1)) * RAD;
  const be = Math.acos(clamp((FORE * FORE + d * d - UPPER * UPPER) / (2 * FORE * d), -1, 1)) * RAD;
  return { a: phi - al, b: al + be };
}
export const REST: { L: Arm; R: Arm } = { L: { a: 7, b: 3 }, R: { a: 7, b: 3 } };
const mixArm = (x: Arm, y: Arm, t: number): Arm => ({ a: lerp(x.a, y.a, t), b: lerp(x.b, y.b, t) });

// ───────────────────────── acts: what the hands do ─────────────────────────
export type ActCtx = { f: number; lt: number; speak: number; ring: number; world: (x: number, y: number) => Pt; ringN: number };
export type ActOut = { L?: Arm; R?: Arm; heldL?: React.ReactNode; heldR?: React.ReactNode; front?: React.ReactNode; lean?: number; headDip?: number };
const MOUTH: Pt = [10, -334];
const wob = (id: number, t: number, a = 1) => noise2D("w" + id, t, 0) * a;

export const ACTS: Record<string, (c: ActCtx) => ActOut> = {
  none: () => ({}),
  // ring: holds the brass bell at belly height and flicks the lever with the thumb
  ring: (c) => ({ R: ik("R", 62, -238 - (c.ring > 0 && c.ring < 0.4 ? 8 : 0)), heldR: <g transform="translate(0,-16) scale(1.5)"><Bell ring={c.ring} /></g>, headDip: 0 }),
  // holds the bell still (dust, looking)
  holdbell: (c) => ({ R: ik("R", 58, -244), heldR: <g transform="translate(0,-16) scale(1.5)"><Bell ring={c.ring} dust={0} /></g> }),
  // wipes dust off the bell with the other hand
  wipebell: (c) => ({ R: ik("R", 58, -244), heldR: <g transform="translate(0,-16) scale(1.5)"><Bell dust={1 - ramp(c.lt, 10, 60)} /></g>, L: ik("L", -44 + Math.sin(c.lt * 0.6) * 22, -246 + Math.cos(c.lt * 0.6) * 4) }),
  // offers the bell on an open palm toward `world` target (set by act args)
  offerbell: () => ({ R: ik("R", 104, -236), heldR: <g transform="translate(0,-14) scale(1.5)"><Bell /></g>, lean: 3 }),
  takebell: (c) => ({ R: ik("R", 96, -238), heldR: c.lt > 14 ? <g transform="translate(0,-14) scale(1.5)"><Bell ring={c.ring} /></g> : undefined }),
  sip: (c) => {
    const p = (c.lt % 100) / 100;
    const up = ease(ramp(p, 0.1, 0.32)) * (1 - ease(ramp(p, 0.62, 0.84)));
    const t = ik("R", lerp(66, MOUTH[0] + 24, up), lerp(-212, MOUTH[1] + 6, up));
    return { R: t, heldR: <g transform={`translate(0,-8) rotate(${up * -24})`}><Cup steam={1 - up} f={c.f} fill={1 - up * 0.25} /></g>, headDip: -up * 5 };
  },
  holdcup: (c) => ({ R: ik("R", 70, -222), heldR: <g transform="translate(0,-8)"><Cup steam={1} f={c.f} /></g> }),
  eat: (c) => {
    const p = (c.lt % 66) / 66;
    const up = ease(ramp(p, 0.15, 0.4)) * (1 - ease(ramp(p, 0.55, 0.8)));
    return { R: ik("R", lerp(44, MOUTH[0] + 8, up), lerp(-190, MOUTH[1] + 14, up)), L: ik("L", -52, -190), headDip: -up * 3, heldR: up > 0.05 ? <circle cy={6} r={7} fill="#fffaf0" stroke={C.ink} strokeWidth={2.5} /> : undefined };
  },
  pushplate: (c) => ({ R: ik("R", lerp(40, 120, ease(ramp(c.lt, 0, 14))), -176), L: ik("L", -52, -190), lean: 4 }),
  wipeeyes: (c) => {
    const w = Math.sin(c.lt * 0.55) * 7;
    return { R: ik("R", 40 + w, -410), L: ik("L", -40 - w, -404), headDip: 4 };
  },
  coverface: (c) => ({ R: ik("R", 22, -402 + Math.sin(c.lt * 0.5) * 3), L: ik("L", -22, -402), headDip: 6 }),
  chest: (c) => ({ R: ik("R", 26 + wob(1, c.lt / 30, 2), -258), L: REST.L, lean: 2 }),
  chestboth: () => ({ R: ik("R", 24, -256), L: ik("L", -24, -250), lean: 3 }),
  clasp: (c) => ({ R: ik("R", 16, -186 + wob(2, c.lt / 25, 2)), L: ik("L", -16, -186), headDip: 5, lean: 2 }),
  hips: () => ({ R: ik("R", 74, -200), L: ik("L", -74, -200) }),
  crossarms: () => ({ R: ik("R", -26, -250), L: ik("L", 26, -246) }),
  fold: () => ({ R: ik("R", -4, -196), L: ik("L", 4, -196) }),
  phone: (c) => ({ R: ik("R", 86, -392), heldR: <g transform="translate(-4,-6) rotate(-90)"><Phone lit={1} /></g>, headDip: -4, L: REST.L, lean: 0 * c.f }),
  phonedown: () => ({ R: ik("R", 56, -228), heldR: <Phone lit={1} /> }),
  holdphone: () => ({ R: ik("R", 56, -230), heldR: <g transform="translate(0,-6)"><Phone lit={1} /></g> }),
  holdsack: () => ({ L: ik("L", -66, -196), R: ik("R", 66, -196), front: <g transform="translate(0,-130) scale(1.7)"><Sack /></g>, lean: -3 }),
  panjabi: () => ({ R: ik("R", 60, -230), L: ik("L", -60, -236), front: <g transform="translate(0,-146) scale(1.1)"><rect x={-44} y={-40} width={88} height={76} rx={6} fill="#3f6fb5" stroke={C.ink} strokeWidth={4} /><path d="M -14,-40 L 0,-10 L 14,-40" fill="#7fa3d8" stroke={C.ink} strokeWidth={3} /></g> }),
  bananas: () => ({ R: ik("R", 74, -170), heldR: <g transform="translate(0,2) scale(0.9)"><Bananas /></g>, L: ik("L", -70, -188), heldL: <g transform="translate(0,2) scale(0.8)"><SareeBag /></g> }),
  bag: () => ({ R: ik("R", 76, -176), heldR: <g transform="translate(0,4) scale(0.8)"><SareeBag /></g> }),
  ledger: (c) => ({ L: ik("L", -42, -188), R: ik("R", 22 + Math.sin(c.lt * 0.35) * 14, -188 + Math.abs(Math.sin(c.lt * 0.2)) * 4), front: <g transform="translate(-4,-172) scale(1.6)"><Ledger /></g>, headDip: 7 }),
  ledgerread: (c) => ({ L: ik("L", -46, -210), R: ik("R", 46, -210 + wob(3, c.lt / 40, 4)), front: <g transform="translate(0,-196) scale(1.5)"><Ledger /></g>, headDip: 5 }),
  wash: (c) => ({ L: ik("L", -46 + Math.sin(c.lt * 0.45) * 12, -160), R: ik("R", 46 - Math.sin(c.lt * 0.45) * 12, -164), headDip: 4 }),
  rub: (c) => ({ L: ik("L", -18 + Math.sin(c.lt * 0.7) * 16, -190), R: ik("R", 18 - Math.sin(c.lt * 0.7) * 16, -194), heldR: <g transform="translate(-8,-6) rotate(20)"><rect x={-18} y={-4} width={36} height={22} rx={6} fill="#d9503f" stroke={C.ink} strokeWidth={3} /></g> }),
  wrench: (c) => ({ R: ik("R", 62 + Math.sin(c.lt * 0.4) * 8, -180 + Math.cos(c.lt * 0.4) * 5), heldR: <g transform="translate(0,6) rotate(110) scale(0.8)"><Wrench /></g>, L: ik("L", -30, -190), headDip: 6 }),
  hold: (c) => ({ R: ik("R", 66, -226), heldR: c.lt >= 0 ? <g transform="translate(0,-6)"><Plate rice={0} /></g> : undefined }),
  wave: (c) => ({ R: ik("R", 100 + Math.sin(c.lt * 0.5) * 12, -420) }),
  point: () => ({ R: ik("R", 150, -300), lean: 2 }),
  palmup: () => ({ R: ik("R", 106, -232), L: ik("L", -106, -232) }),
  gesture: (c) => ({ R: ik("R", 90 + wob(4, c.lt / 18, 14), -250 + wob(5, c.lt / 14, 24)), L: ik("L", -70 + wob(6, c.lt / 20, 8), -210 + wob(7, c.lt / 17, 12)) }),
  dust: (c) => ({ R: ik("R", 58, -246 + Math.sin(c.lt * 0.6) * 5), L: ik("L", -50, -200) }),
  clutchcycle: () => ({ R: ik("R", 118, -244), L: REST.L, lean: 3 }),
  slide: () => ({ R: ik("R", 70, -176), L: ik("L", -70, -176), lean: 6 }),
  limp: (c) => ({ lean: Math.sin(c.f * 0.2) * 5 + 3, headDip: 3 }),
  hover: (c) => ({ R: ik("R", 40 + 20 * ease(ramp(c.lt, 4, 30)), -240 - 120 * Math.sin(Math.PI * ramp(c.lt, 4, 60) * 0.9)) }),
  // generic reach to a world point stored on the key's act as "reach:x,y"
};

/** parses "name" or "name@x,y" (world target for the right hand: used by reach/touch) */
export function actFor(act: string | undefined) {
  if (!act) return { name: "none", tgt: undefined as Pt | undefined, side: "R" as "L" | "R" };
  const m = act.match(/^(reach[LR]?|touch[LR]?)@(-?[\d.]+),(-?[\d.]+)$/);
  if (m) return { name: m[1], tgt: [parseFloat(m[2]), parseFloat(m[3])] as Pt, side: (m[1].endsWith("L") ? "L" : "R") as "L" | "R" };
  return { name: act, tgt: undefined, side: "R" as "L" | "R" };
}

// ───────────────────────── resolution ─────────────────────────
export type Resolved = {
  id: string;
  look: Look;
  x: number;
  y: number;
  s: number;
  flip: 1 | -1;
  visible: boolean;
  pose: "stand" | "walk" | "sit";
  walk: number;
  seat: number;
  moving: boolean;
  act: string;
  lt: number;
  em: Emotion;
  emPrev: Emotion;
  emT: number;
  tears: number;
  lean: number;
  gazeKey: GazeT;
};


export function resolveTrack(tr: Track, f: number): Resolved {
  const keys = tr.keys;
  const times = keys.map((k) => cue(k.t));
  let i = 0;
  while (i < keys.length - 1 && f >= times[i + 1]) i++;
  const k0 = keys[i];
  const k1 = keys[Math.min(i + 1, keys.length - 1)];
  const t0 = times[i];
  const t1 = times[Math.min(i + 1, keys.length - 1)];
  const y0 = k0.y ?? 760;
  const y1 = k1.y ?? y0;
  const dist = Math.hypot(k1.x - k0.x, y1 - y0);
  const glide = !!k0.act?.startsWith("slide");
  const moving = i < keys.length - 1 && dist > 8 && f >= t0;
  const u = moving ? ease(clamp((f - t0) / Math.max(1, t1 - t0), 0, 1)) : 0;
  const x = lerp(k0.x, k1.x, moving ? u : 0);
  const y = lerp(y0, y1, moving ? u : 0);
  const s = k0.s !== undefined ? (moving && k1.s !== undefined ? lerp(k0.s, k1.s, u) : k0.s) : depthScale(y);
  let flip: 1 | -1 = k0.flip ?? 1;
  if (moving && Math.abs(k1.x - k0.x) > 6) flip = k1.x > k0.x ? 1 : -1;
  const sc = k0.s !== undefined ? k0.s : depthScale(y);
  // distance based walk phase → no foot sliding
  const traveled = dist * (moving ? ease(clamp((f - t0) / Math.max(1, t1 - t0), 0, 1)) : 0);
  const walk = moving && !glide ? (15 * traveled) / (250 * (sc / 0.6)) + 0 : 0;
  // pose blend (stand/sit): seat eases over 10 frames after the key
  const pose0 = k0.pose ?? "stand";
  const seat0 = pose0 === "sit" ? k0.seat ?? 100 : 158;
  const prev = keys[Math.max(0, i - 1)];
  const prevSeat = (prev.pose ?? "stand") === "sit" ? prev.seat ?? 100 : 158;
  const seat = i > 0 ? lerp(prevSeat, seat0, ease(ramp(f, t0, t0 + 10))) : seat0;
  const em = k0.em ?? "neutral";
  const emPrev = i > 0 ? prev.em ?? "neutral" : em;
  const vis = tr.vis ? f >= cue(tr.vis[0]) && (tr.vis[1] === undefined || f < cue(tr.vis[1]!)) : true;
  const tearsPrev = i > 0 ? prev.tears ?? 0 : k0.tears ?? 0;
  const tears = lerp(tearsPrev, k0.tears ?? 0, ramp(f, t0, t0 + 20));
  return {
    id: tr.id,
    look: LOOKS[k0.look ?? tr.look ?? tr.id] ?? LOOKS.farhad,
    x,
    y,
    s,
    flip,
    visible: vis,
    pose: moving && !glide ? "walk" : seat < 150 ? "sit" : "stand",
    walk,
    seat,
    moving,
    act: k0.act ?? "none",
    lt: f - t0,
    em,
    emPrev,
    emT: ramp(f, t0, t0 + 9),
    tears,
    lean: k0.lean ?? 0,
    gazeKey: k0.g ?? "auto",
  };
}

export const headWorld = (r: Resolved): Pt => [r.x, r.y - HEAD_CENTER * r.s];
export const faceRect = (r: Resolved) => ({ x: r.x - 125 * r.s, y: r.y - (HEAD_CENTER + 125) * r.s, w: 250 * r.s, h: 250 * r.s });

type GazeOut = { eyeX: number; eyeY: number; headX: number; headY: number };

/** gaze with eyes leading and head following (box filters over past frames, as in the style spec) */
export function gazeFor(
  me: Resolved,
  f: number,
  targetAt: (frame: number) => Pt,
): GazeOut {
  const smooth = (n: number) => {
    let sx = 0, sy = 0;
    for (let k = 0; k < n; k++) { const p = targetAt(f - k); sx += p[0]; sy += p[1]; }
    return [sx / n, sy / n] as Pt;
  };
  const eye = smooth(4);
  const head = smooth(14);
  const hx = me.x;
  const hy = me.y - HEAD_CENTER * me.s;
  const norm = (p: Pt, ax: number) => ({ x: (p[0] - hx) * me.flip / (Math.abs(p[0] - hx) + ax), y: (p[1] - hy) / (Math.abs(p[1] - hy) + ax) });
  const e = norm(eye, 240 * me.s / 0.6);
  const h = norm(head, 240 * me.s / 0.6);
  const sx = (random(`${me.id}sx${Math.floor(f / 17)}`) - 0.5) * 0.12;
  const sy = (random(`${me.id}sy${Math.floor(f / 23)}`) - 0.5) * 0.1;
  return { eyeX: e.x + sx, eyeY: e.y + sy, headX: h.x, headY: h.y };
}

export function blinkAt(id: string, f: number): number {
  const P = 104;
  const k = Math.floor(f / P);
  const start = k * P + Math.floor(random(`${id}b${k}`) * 80);
  const d = f - start;
  if (d >= 0 && d < 6) return 1 - Math.abs(d - 2.5) / 3;
  return 0;
}

export function blendEm(r: Resolved) {
  const a = EMOTIONS[r.emPrev];
  const b = EMOTIONS[r.em];
  const t = r.emT;
  return { browY: lerp(a.browY, b.browY, t), browAngle: lerp(a.browAngle, b.browAngle, t), lid: lerp(a.lid, b.lid, t), blush: lerp(a.blush, b.blush, t), mouth: t > 0.5 ? b.mouth : a.mouth };
}

export type DlgWin = { d: Dialogue; start: number; end: number; text: string; words: ReturnType<typeof dlgRange>["words"] };
export const dlgWindows = (list: Dialogue[]): DlgWin[] => list.map((d) => ({ d, ...dlgRange(d) }));

/** assembles the Puppet state for an actor in a frame */
export function puppetState(
  r: Resolved,
  f: number,
  gaze: GazeOut,
  dlgs: DlgWin[],
  ringN: number,
  ringProgress: number,
  world: (x: number, y: number) => Pt,
): { st: PuppetState; heldL?: React.ReactNode; heldR?: React.ReactNode; front?: React.ReactNode } {
  const speakingWin = dlgs.find((w) => w.d.who === r.id && f >= w.start - 2 && f <= w.end + 6);
  const mouth = speakingWin ? mouthFor(speakingWin.words, f) : { shape: "closed" as const, open: 0, speaking: false };
  const env = speakingWin ? clamp(Math.min((f - (speakingWin.start - 4)) / 8, (speakingWin.end + 8 - f) / 10), 0, 1) : 0;
  const { name, tgt, side } = actFor(r.act);
  const ctx: ActCtx = { f, lt: r.lt, speak: env, ring: ringProgress, world, ringN };
  let out: ActOut = {};
  if (tgt) {
    const [lx, ly] = [(tgt[0] - r.x) / (r.s * r.flip), (tgt[1] - r.y) / r.s];
    const arm = ik(side, side === "L" ? lx : lx, ly);
    out = side === "L" ? { L: arm } : { R: arm };
  } else if (ACTS[name]) out = ACTS[name](ctx);
  // idle / talking gestures for hands with no explicit act
  const n1 = noise2D(r.id + "a1", f / 14, 0);
  const n2 = noise2D(r.id + "a2", f / 11, 3);
  const talkR: Arm = { a: 22 + n1 * 10, b: 62 + n2 * 38 };
  const talkL: Arm = { a: 10 + n2 * 4, b: 8 };
  const rest = r.pose === "sit" ? { L: { a: 14, b: 18 }, R: { a: 14, b: 18 } } : REST;
  const swing = r.pose === "walk" ? Math.sin(r.walk * 0.42) * 22 : 0;
  const walkArms = { L: { a: 7 - swing, b: 6 }, R: { a: 7 + swing, b: 6 } };
  const baseArms = r.pose === "walk" ? walkArms : rest;
  const R = out.R ?? mixArm(baseArms.R, talkR, env);
  const L = out.L ?? mixArm(baseArms.L, talkL, env);
  const st: PuppetState = {
    em: blendEm(r),
    gaze,
    mouth,
    blink: blinkAt(r.id, f),
    arms: { L, R },
    pose: r.pose,
    walk: r.walk,
    seat: r.seat,
    lean: (out.lean ?? 0) + r.lean + (r.pose === "walk" ? 2 : 0),
    tears: r.tears,
    headDip: (out.headDip ?? 0) + (r.em === "sad" || r.em === "cry" || r.em === "ashamed" ? 4 : 0),
    speakEnv: env,
  };
  return { st, heldL: out.heldL, heldR: out.heldR, front: out.front };
}

export { hash };
