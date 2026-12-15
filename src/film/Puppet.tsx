// Parametric 2D puppet — the supplied style's rig (huge round head, capsule limbs, 5px aubergine ink,
// flat toon shading, blush on everyone), generalised so every pose is driven by props.
// NOTE: no feTurbulence / line-boil filter anywhere. Outlines are constant between frames.
import React from "react";
import { noise2D } from "@remotion/noise";
import { C, EMOTIONS, Emotion, MouthShape } from "./core";

export type Arm = { a: number; b: number };
export type Look = {
  skin: string;
  headwear: "scarf" | "hair" | "cap" | "braids" | "bald";
  cloth: string; // scarf / hair / cap colour
  hairBack?: string;
  top: string;
  topLight: string;
  bottom: "lungi" | "dress" | "saree" | "pants";
  bottomColor: string;
  hem: string;
  brow: string;
  glasses?: boolean;
  wrinkles?: boolean;
  lashes?: boolean;
  flower?: boolean;
  moustache?: string;
  beard?: string;
  forearm: "sleeve" | "skin";
  kurta?: boolean; // long tunic over the lower garment
  gamcha?: boolean;
  shoes?: string;
  age?: number;
};

const INK = C.ink;
const SW = 5;
export const UPPER = 72;
export const FORE = 66;
export const HEAD_CENTER = 405;

export const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
};

export function handLocal(side: "L" | "R", arm: Arm) {
  const s = side === "L" ? -1 : 1;
  const t1 = (arm.a * Math.PI) / 180;
  const t2 = ((arm.a + arm.b) * Math.PI) / 180;
  const ex = s * 50 + s * Math.sin(t1) * UPPER;
  const ey = -287 + Math.cos(t1) * UPPER;
  return { x: ex + s * Math.sin(t2) * FORE, y: ey + Math.cos(t2) * FORE };
}

export type PuppetState = {
  em: { browY: number; browAngle: number; lid: number; blush: number; mouth: (typeof EMOTIONS)[Emotion]["mouth"] };
  gaze: { eyeX: number; eyeY: number; headX: number; headY: number };
  mouth: { shape: MouthShape; open: number; speaking: boolean };
  blink: number;
  arms: { L: Arm; R: Arm };
  pose: "stand" | "walk" | "sit";
  walk: number; // phase
  seat: number; // hip height when sitting (units). <70 = cross-legged on a surface
  lean: number; // torso lean degrees
  tears: number; // 0..1
  headDip: number; // extra head tilt/droop
  speakEnv: number;
};

const Seg: React.FC<{ len: number; color: string }> = ({ len, color }) => (
  <rect x={-6.5} y={-6} width={13} height={len + 8} rx={6.5} fill={color} stroke={INK} strokeWidth={4} />
);

const ArmShape: React.FC<{ side: "L" | "R"; arm: Arm; look: Look; held?: React.ReactNode }> = ({ side, arm, look, held }) => {
  const s = side === "L" ? -1 : 1;
  return (
    <g transform={`translate(${s * 50},-287) rotate(${-s * arm.a})`}>
      <g transform={`translate(0,${UPPER}) rotate(${-s * arm.b})`}>
        <Seg len={FORE} color={look.forearm === "skin" ? look.skin : look.top} />
        <circle cy={FORE + 2} r={11.5} fill={look.skin} stroke={INK} strokeWidth={4} />
        {held && <g transform={`translate(0,${FORE + 2}) rotate(${s * (arm.a + arm.b)})`}>{held}</g>}
      </g>
      <Seg len={UPPER} color={look.top} />
    </g>
  );
};

const Eye: React.FC<{ uid: string; side: -1 | 1; look: Look; lid: number; px: number; py: number }> = ({ uid, side, look, lid, px, py }) => {
  const rx = 19;
  const ry = 22;
  const L = Math.max(-0.2, Math.min(1, lid));
  const lidY = -ry + 2 * ry * L;
  const clip = `eye-${uid}-${side}`;
  return (
    <g transform={`translate(${side * 40},-2)`}>
      <clipPath id={clip}>
        <ellipse rx={rx} ry={ry} />
      </clipPath>
      <ellipse rx={rx} ry={ry} fill="#fffdf6" />
      <g clipPath={`url(#${clip})`}>
        <circle cx={px} cy={py} r={11.5} fill={INK} />
        <circle cx={px + 3.5} cy={py - 4.5} r={3.6} fill="#fff" />
        {L > 0.01 && <rect x={-rx - 3} y={-ry - 3} width={rx * 2 + 6} height={lidY + ry + 3} fill={look.skin} />}
      </g>
      <ellipse rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={4} />
      {L > 0.04 && <path d={`M ${-rx},${lidY} Q 0,${lidY + 3} ${rx},${lidY}`} stroke={INK} strokeWidth={4} fill="none" />}
      {look.lashes && <path d={`M ${side * 16},-15 l ${side * 10},-8 M ${side * 19},-8 l ${side * 10},-3`} stroke={INK} strokeWidth={3.5} strokeLinecap="round" />}
      {look.glasses && <circle r={29} fill="rgba(255,255,255,0.18)" stroke={INK} strokeWidth={3.5} />}
    </g>
  );
};

const Mouth: React.FC<{ shape: MouthShape; open: number; speaking: boolean; rest: string }> = ({ shape, open, speaking, rest }) => {
  const dark = "#5a2330";
  const line = { stroke: INK, strokeWidth: 4.5, fill: "none", strokeLinecap: "round" as const };
  if (!speaking || shape === "closed") {
    if (speaking && shape === "closed") return <path d="M -13,2 Q 0,5 13,2" {...line} />;
    if (rest === "smile") return <path d="M -24,-2 Q 0,22 24,-2" {...line} />;
    if (rest === "frown") return <path d="M -17,9 Q 0,-5 17,9" {...line} />;
    if (rest === "small") return <path d="M -9,6 Q 0,1 9,6" {...line} />;
    if (rest === "wail") return <path d="M -24,14 Q -12,-8 0,2 Q 12,-8 24,14 Q 0,-2 -24,14 Z" fill={dark} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
    if (rest === "o") return <ellipse rx={10} ry={13} fill={dark} stroke={INK} strokeWidth={4} />;
    return <path d="M -14,3 Q 0,6 14,3" {...line} />;
  }
  const k = 0.7 + open * 0.5;
  switch (shape) {
    case "A":
      return (
        <g transform={`scale(1,${k})`}>
          <ellipse rx={17} ry={15} fill={dark} stroke={INK} strokeWidth={4} />
          <ellipse cy={8} rx={10} ry={5} fill="#e0707f" />
        </g>
      );
    case "O":
      return <ellipse rx={9 + open * 2} ry={8 + open * 5} fill={dark} stroke={INK} strokeWidth={4} />;
    case "E":
      return <path d={`M -22,0 Q 0,${8 + open * 8} 22,0 Q 0,-4 -22,0 Z`} fill={dark} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
    default:
      return (
        <g>
          <path d={`M -21,-2 Q 0,${10 + open * 10} 21,-2 Q 0,-6 -21,-2 Z`} fill={dark} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M -15,-1 Q 0,-4 15,-1 L 13,4 Q 0,2 -13,4 Z" fill="#fffdf6" />
        </g>
      );
  }
};

const Head: React.FC<{ uid: string; look: Look; f: number; st: PuppetState }> = ({ uid, look, f, st }) => {
  const g = st.gaze;
  const em = st.em;
  const lid = em.lid + st.blink * (1 - em.lid);
  const turn = g.headX * 0.9;
  const fx = turn * 30;
  const fy = g.headY * 10;
  const tilt = g.headX * 2.5 + noise2D(uid + "t", f / 40, 0) * 1.8 + st.headDip + Math.sin(f / 5.5) * 1.6 * st.speakEnv;
  const bob = Math.sin(f / 4.3) * 2.2 * st.speakEnv;
  const px = g.eyeX * 8.5;
  const py = g.eyeY * 9;
  const RX = 104;
  const RY = 110;
  const holeCx = fx * 0.35;
  const hair = look.headwear === "hair" || look.headwear === "braids" || look.headwear === "cap";

  return (
    <g transform={`translate(${turn * 8},${-HEAD_CENTER + bob}) rotate(${tilt},0,100)`}>
      {look.hairBack && <circle cx={-92} cy={-98} r={38} fill={look.hairBack} stroke={INK} strokeWidth={SW} />}
      {look.headwear === "braids" && (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              <path d={`M ${s * 96},-30 Q ${s * 128},40 ${s * 106},120 Q ${s * 100},150 ${s * 88},140`} fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
              <path d={`M ${s * 96},-30 Q ${s * 128},40 ${s * 106},120 Q ${s * 100},150 ${s * 88},140`} fill="none" stroke={look.cloth} strokeWidth={21} strokeLinecap="round" />
              <ellipse cx={s * 90} cy={142} rx={10} ry={8} fill={C.rose} stroke={INK} strokeWidth={3} />
            </g>
          ))}
        </g>
      )}
      {(look.headwear === "hair" || look.headwear === "cap" || look.headwear === "bald") && (
        <g>
          <circle cx={-RX + 2} cy={10} r={19} fill={look.skin} stroke={INK} strokeWidth={SW} />
          <circle cx={RX - 2} cy={10} r={19} fill={look.skin} stroke={INK} strokeWidth={SW} />
          <path d={`M ${-RX},10 q 8,-2 10,8 M ${RX},10 q -8,-2 -10,8`} stroke={INK} strokeWidth={3} fill="none" />
        </g>
      )}
      <clipPath id={`head-${uid}`}>
        <ellipse rx={RX} ry={RY} />
      </clipPath>
      <ellipse rx={RX} ry={RY} fill={look.skin} />
      <g clipPath={`url(#head-${uid})`}>
        <ellipse rx={RX} ry={RY} fill={shade(look.skin, -34)} opacity={0.5} />
        <ellipse cx={15} cy={-8} rx={RX} ry={RY} fill={look.skin} />
      </g>
      <ellipse rx={RX} ry={RY} fill="none" stroke={INK} strokeWidth={SW} />

      <g transform={`translate(${fx},${fy})`}>
        <circle cx={-62} cy={38} r={20} fill={C.blush} opacity={em.blush} />
        <circle cx={62} cy={38} r={20} fill={C.blush} opacity={em.blush} />
        {look.wrinkles && (
          <g stroke={INK} strokeWidth={2.5} opacity={0.55} fill="none" strokeLinecap="round">
            <path d="M -48,-72 Q 0,-82 48,-72" />
            <path d="M -40,-62 Q 0,-70 40,-62" />
            <path d="M -66,-8 l -14,-6 M -66,2 l -16,2" />
            <path d="M 66,-8 l 14,-6 M 66,2 l 16,2" />
            <path d="M -34,60 q -6,12 0,24 M 34,60 q 6,12 0,24" />
          </g>
        )}
        <Eye uid={uid} side={-1} look={look} lid={lid} px={px} py={py} />
        <Eye uid={uid} side={1} look={look} lid={lid} px={px} py={py} />
        {look.glasses && <path d="M -11,-4 Q 0,-12 11,-4" stroke={INK} strokeWidth={3.5} fill="none" />}
        <g transform={`translate(-40,${-46 + em.browY}) rotate(${-em.browAngle})`}>
          <path d="M -19,2 Q 0,-8 19,0" stroke={look.brow} strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
        <g transform={`translate(40,${-46 + em.browY}) rotate(${em.browAngle})`}>
          <path d="M -19,0 Q 0,-8 19,2" stroke={look.brow} strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
        <path d={`M ${turn * 4},12 Q ${turn * 4 - 9},32 ${turn * 4 + 5},34`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        {look.beard && (
          <path d="M -70,40 Q -66,118 0,124 Q 66,118 70,40 Q 40,70 0,66 Q -40,70 -70,40 Z" fill={look.beard} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        )}
        {look.moustache && (
          <path d="M -30,52 Q -14,40 0,48 Q 14,40 30,52 Q 14,58 0,53 Q -14,58 -30,52 Z" fill={look.moustache} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        )}
        <g transform="translate(0,66)">
          <Mouth shape={st.mouth.shape} open={st.mouth.open} speaking={st.mouth.speaking} rest={em.mouth} />
        </g>
        {/* tears: two streams running down the cheeks, driven by time (deterministic) */}
        {st.tears > 0.02 &&
          [-1, 1].map((s) => (
            <g key={s} opacity={Math.min(1, st.tears * 1.4)}>
              <path d={`M ${s * 40},22 Q ${s * 52},60 ${s * 46},${70 + st.tears * 40}`} stroke="#9ed0ff" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.85} />
              {[0, 1, 2].map((k) => {
                const t = ((f * 0.045 + k / 3 + (s > 0 ? 0.15 : 0)) % 1);
                return <ellipse key={k} cx={s * (40 + 9 * t)} cy={26 + t * 120} rx={6.5} ry={9.5} fill="#bfe1ff" stroke={INK} strokeWidth={2.5} opacity={1 - t * 0.9} />;
              })}
            </g>
          ))}
      </g>

      {look.headwear === "scarf" && (
        <g>
          <path
            fillRule="evenodd"
            fill={look.cloth}
            stroke={INK}
            strokeWidth={SW}
            strokeLinejoin="round"
            d={`M -122,-6 C -128,-140 128,-140 122,-6 C 124,60 106,130 70,170 C 30,146 -30,146 -70,170 C -106,130 -124,60 -122,-6 Z M ${holeCx - 90},4 a 90,100 0 1,0 180,0 a 90,100 0 1,0 -180,0 Z`}
          />
          <path d="M -108,-76 Q -60,-120 -8,-126" stroke="#fff" strokeWidth={5} opacity={0.2} fill="none" strokeLinecap="round" />
          {look.flower && (
            <g transform="translate(-84,-92)">
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cx={0} cy={-13} rx={8} ry={12} fill="#ffd45e" stroke={INK} strokeWidth={3} transform={`rotate(${a})`} />
              ))}
              <circle r={7} fill="#d9503f" stroke={INK} strokeWidth={3} />
            </g>
          )}
        </g>
      )}
      {(look.headwear === "hair" || look.headwear === "braids") && hair && (
        <g>
          <path
            clipPath={`url(#head-${uid})`}
            d="M -120,-20 C -124,-134 124,-134 120,-20 C 104,-66 70,-84 30,-72 C 6,-96 -40,-80 -64,-62 C -86,-50 -104,-38 -120,-20 Z"
            fill={look.cloth}
            stroke={INK}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
          <path d="M -60,-100 Q -10,-122 40,-104" stroke="#fff" strokeWidth={5} opacity={0.28} fill="none" strokeLinecap="round" />
        </g>
      )}
      {look.headwear === "cap" && (
        <g>
          <path d="M -98,-52 C -100,-140 100,-140 98,-52 Q 0,-76 -98,-52 Z" fill={look.cloth} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M -80,-66 Q 0,-84 80,-66 M -62,-84 Q 0,-100 62,-84 M -38,-104 Q 0,-114 38,-104" stroke={INK} strokeWidth={2.5} opacity={0.35} fill="none" />
          <path d="M -98,-52 Q 0,-76 98,-52" stroke={INK} strokeWidth={4} fill="none" />
        </g>
      )}
    </g>
  );
};

export const Puppet: React.FC<{
  uid: string;
  look: Look;
  f: number;
  st: PuppetState;
  heldL?: React.ReactNode;
  heldR?: React.ReactNode;
  front?: React.ReactNode; // drawn in body space after the arms (e.g. a plate in the lap)
  back?: React.ReactNode;
}> = ({ uid, look, f, st, heldL, heldR, front, back }) => {
  const seed = uid.length * 7;
  const breathe = 1 + Math.sin(f / 21 + seed) * 0.013;
  const sway = Math.sin(f / 67 + seed) * 3 + noise2D(uid + "w", f / 50, 2) * 2;
  const stride = st.pose === "walk" ? Math.sin(st.walk * 0.42) : 0;
  const bob = st.pose === "walk" ? Math.abs(stride) * -7 : 0;
  const sit = st.pose === "sit";
  const drop = sit ? 158 - st.seat : 0;
  const cross = sit && st.seat < 70;
  const isLungi = look.bottom === "lungi";
  const isPants = look.bottom === "pants";
  const hemY = isLungi ? -48 : -52;

  return (
    <g>
      <ellipse cx={0} cy={6} rx={92} ry={15} fill={C.shadow} />
      {back}
      <g transform={`translate(${sway},${bob})`}>
        {/* legs */}
        {!sit &&
          [-1, 1].map((s) => {
            const swing = stride * 20 * s;
            const lift = st.pose === "walk" ? Math.max(0, stride * s) * 14 : 0;
            return (
              <g key={s} transform={`translate(${s * 24 + swing},${-lift})`}>
                <rect x={-6} y={-70} width={12} height={64} rx={5} fill={isPants ? look.bottomColor : look.skin} stroke={INK} strokeWidth={4} />
                <path d="M -17,-4 Q -17,-17 -2,-15 Q 14,-14 19,-5 Q 20,3 12,3 L -13,3 Q -18,3 -17,-4 Z" fill={look.shoes ?? INK} />
              </g>
            );
          })}
        {sit && !cross &&
          [-1, 1].map((s) => (
            <g key={s}>
              <rect x={s * 46 - 7} y={-st.seat + 6} width={14} height={st.seat - 8} rx={6} fill={isPants ? look.bottomColor : look.skin} stroke={INK} strokeWidth={4} />
              <path d={`M ${s * 46 - 17},-3 Q ${s * 46 - 17},-16 ${s * 46 - 2},-14 Q ${s * 46 + 14},-13 ${s * 46 + 19},-4 Q ${s * 46 + 20},3 ${s * 46 + 12},3 L ${s * 46 - 13},3 Q ${s * 46 - 18},3 ${s * 46 - 17},-3 Z`} fill={look.shoes ?? INK} />
            </g>
          ))}
        {sit && cross && (
          <g>
            <ellipse cx={-62} cy={-8} rx={30} ry={14} fill={look.skin} stroke={INK} strokeWidth={4} />
            <ellipse cx={62} cy={-8} rx={30} ry={14} fill={look.skin} stroke={INK} strokeWidth={4} />
          </g>
        )}

        <g transform={`translate(0,${drop}) rotate(${st.lean},0,-150)`}>
          {/* lower garment */}
          {isPants ? (
            <path d="M -50,-162 L 50,-162 L 48,-70 L 8,-70 L 0,-120 L -8,-70 L -48,-70 Z" fill={look.bottomColor} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          ) : isLungi ? (
            <g>
              <defs>
                <pattern id={`chk-${uid}`} width={26} height={26} patternUnits="userSpaceOnUse">
                  <rect width={26} height={26} fill={look.bottomColor} />
                  <rect width={13} height={26} fill="#fff" opacity={0.2} />
                  <rect width={26} height={13} fill="#fff" opacity={0.2} />
                </pattern>
              </defs>
              <path d={cross ? "M -50,-158 L 50,-158 L 118,-30 L -118,-30 Z" : "M -50,-158 L 50,-158 L 62,-48 L -62,-48 Z"} fill={`url(#chk-${uid})`} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
              {!cross && <path d="M -61,-58 L 61,-58 L 62,-48 L -62,-48 Z" fill={look.hem} stroke={INK} strokeWidth={3} />}
            </g>
          ) : (
            <g>
              <path
                d={cross ? "M -50,-162 Q -110,-100 -128,-26 L 128,-26 Q 110,-100 50,-162 Z" : `M -50,-162 Q -76,-100 -84,${hemY} L 84,${hemY} Q 76,-100 50,-162 Z`}
                fill={look.bottomColor}
                stroke={INK}
                strokeWidth={SW}
                strokeLinejoin="round"
              />
              {!cross && <path d={`M -83,${hemY - 10} L 83,${hemY - 10} L 84,${hemY} L -84,${hemY} Z`} fill={look.hem} stroke={INK} strokeWidth={3} />}
            </g>
          )}

          {/* torso */}
          <g transform={`translate(0,-150) scale(1,${breathe}) translate(0,150)`}>
            <clipPath id={`torso-${uid}`}>
              <path d="M -54,-285 Q 0,-308 54,-285 L 48,-148 L -48,-148 Z" />
            </clipPath>
            <path d="M -54,-285 Q 0,-308 54,-285 L 48,-148 L -48,-148 Z" fill={look.top} />
            <g clipPath={`url(#torso-${uid})`}>
              <rect x={-60} y={-300} width={34} height={160} fill={shade(look.top, -30)} opacity={0.4} />
              {look.bottom === "saree" && <path d="M -54,-290 L -18,-290 L 56,-170 L 56,-140 L 10,-140 Z" fill={look.topLight} opacity={0.75} />}
              {look.bottom === "dress" && <path d="M -30,-290 L 30,-290 L 22,-250 L -22,-250 Z" fill={look.topLight} opacity={0.55} />}
              {(look.bottom === "lungi" || look.bottom === "pants") && (
                <g>
                  <path d="M 0,-296 L 0,-148" stroke={INK} strokeWidth={3} opacity={0.5} />
                  <circle cx={9} cy={-250} r={3} fill={INK} />
                  <circle cx={9} cy={-214} r={3} fill={INK} />
                  <circle cx={9} cy={-178} r={3} fill={INK} />
                </g>
              )}
            </g>
            <path d="M -54,-285 Q 0,-308 54,-285 L 48,-148 L -48,-148 Z" fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            {look.kurta && (
              <g>
                <path d="M -50,-152 L 50,-152 L 66,-62 L -66,-62 Z" fill={look.top} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
                <path d="M -50,-152 L -18,-152 L -30,-62 L -66,-62 Z" fill={shade(look.top, -30)} opacity={0.35} />
                <path d="M -66,-70 L 66,-70" stroke={look.topLight} strokeWidth={4} />
                <path d="M -40,-122 L -22,-122 L -22,-98" stroke={INK} strokeWidth={3} fill="none" strokeLinejoin="round" />
              </g>
            )}
            {look.gamcha && (
              <g transform="translate(32,-292) rotate(-6)">
                <path d="M -16,0 L 16,0 L 20,92 L -14,92 Z" fill="#d9503f" stroke={INK} strokeWidth={4} />
                <path d="M -15,22 H 17 M -14,50 H 19 M -13,76 H 20" stroke="#fff3df" strokeWidth={3} opacity={0.8} />
              </g>
            )}
          </g>

          {/* neck */}
          <rect x={-15} y={-312} width={30} height={30} fill={look.skin} stroke={INK} strokeWidth={4} />
          <rect x={-11} y={-314} width={22} height={10} fill={look.skin} />

          <ArmShape side="L" arm={st.arms.L} look={look} held={heldL} />
          <ArmShape side="R" arm={st.arms.R} look={look} held={heldR} />
          <Head uid={uid} look={look} f={f} st={st} />
          {front}
        </g>
      </g>
    </g>
  );
};
