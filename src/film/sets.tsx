// Bangladeshi locations. Every set returns three depth planes (back / mid / front) in 1920×1080 world space,
// overscanned to −700…2620 so camera moves never show an edge. Ground contact line for characters ≈ y 620-1000.
import React from "react";
import { random } from "remotion";
import { C } from "./core";
import { Hen, Lantern, Chowki, Stool, Table, Cup, Sack, Scale, Ledger } from "./props";

const INK = C.ink;
const S = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
export type SetOut = { back: React.ReactNode; mid: React.ReactNode; front?: React.ReactNode; sky: string; ground: number };
export type SetProps = { f: number; v: string; camX: number };

const SKY: Record<string, [string, string]> = {
  day: ["#b9dde6", "#f7ebd2"],
  rain: ["#7f8da0", "#c3c8cd"],
  dusk: ["#5a4a7a", "#f6a96b"],
  night: [C.nightDeep, C.night],
  wedding: ["#a8dcea", "#fff0cf"],
  dust: ["#e9c98d", "#fbeccb"],
  grey: ["#8e98a3", "#cfd0cc"],
  warm: ["#f3d8a7", "#fff0d2"],
};
const GroundColor: Record<string, string> = { day: "#b98a5c", rain: "#8d6a4c", dusk: "#a47650", night: "#3c3a52", wedding: "#c29563", dust: "#cfa56c", grey: "#8f7456", warm: "#c4975f", mud: "#7a5a40" };

const Sky: React.FC<{ v: string; id: string }> = ({ v, id }) => {
  const [a, b] = SKY[v] ?? SKY.day;
  return (
    <>
      <defs>
        <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect x={-800} y={-500} width={3600} height={1200} fill={`url(#sky-${id})`} />
    </>
  );
};

const Cloud: React.FC<{ x: number; y: number; s: number; c?: string }> = ({ x, y, s, c = "#fff" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} fill={c} opacity={0.85}>
    <ellipse rx={90} ry={26} /><ellipse cx={-50} cy={-14} rx={46} ry={28} /><ellipse cx={26} cy={-24} rx={54} ry={34} />
  </g>
);

const Palm: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#4f7a4a" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M -9,0 Q -4,-130 6,-260 L 18,-260 Q 8,-130 12,0 Z" fill="#8a6a4a" {...S} />
    {[-70, -40, -10, 20, 50, 80].map((a, i) => (
      <path key={i} d={`M 12,-262 Q ${12 + Math.sin((a * Math.PI) / 180) * 120},${-262 - 50 + Math.abs(a) * 0.4} ${12 + Math.sin((a * Math.PI) / 180) * 190},${-262 + 30 + Math.abs(a) * 0.5}`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
    ))}
    {[-70, -40, -10, 20, 50, 80].map((a, i) => (
      <path key={i} d={`M 12,-262 Q ${12 + Math.sin((a * Math.PI) / 180) * 120},${-262 - 50 + Math.abs(a) * 0.4} ${12 + Math.sin((a * Math.PI) / 180) * 190},${-262 + 30 + Math.abs(a) * 0.5}`} stroke={c} strokeWidth={5} fill="none" strokeLinecap="round" />
    ))}
  </g>
);

const BananaTree: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M -12,0 L -9,-120 L 9,-120 L 12,0 Z" fill="#a8b57a" {...S} />
    {[-1, 1, -0.5, 0.5, 0].map((k, i) => (
      <path key={i} d={`M 0,-120 Q ${k * 70},-190 ${k * 130},${-120 + Math.abs(k) * 60}  Q ${k * 70},-150 0,-118 Z`} fill={i % 2 ? "#6c9a4a" : "#7fae55"} {...S} strokeWidth={3} />
    ))}
  </g>
);

const Bamboo: React.FC<{ x: number; y: number; s?: number; seed?: number }> = ({ x, y, s = 1, seed = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {[0, 1, 2, 3, 4].map((i) => {
      const lean = (random(`b${seed}${i}`) - 0.5) * 60;
      const h = 300 + random(`bh${seed}${i}`) * 120;
      return (
        <g key={i}>
          <path d={`M ${i * 14 - 28},0 Q ${i * 14 - 28 + lean * 0.4},${-h / 2} ${i * 14 - 28 + lean},${-h}`} stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" />
          <path d={`M ${i * 14 - 28},0 Q ${i * 14 - 28 + lean * 0.4},${-h / 2} ${i * 14 - 28 + lean},${-h}`} stroke="#8fa95a" strokeWidth={5} fill="none" strokeLinecap="round" />
          {[0.3, 0.55, 0.8].map((t) => (
            <ellipse key={t} cx={i * 14 - 28 + lean * t} cy={-h * t} rx={9} ry={3} fill="#c7d78e" stroke={INK} strokeWidth={2} />
          ))}
          <path d={`M ${i * 14 - 28 + lean},${-h} q 40,-10 70,20 M ${i * 14 - 28 + lean},${-h} q -40,-6 -64,26`} stroke="#6c9a4a" strokeWidth={9} fill="none" strokeLinecap="round" />
        </g>
      );
    })}
  </g>
);

const TinRoof: React.FC<{ x: number; y: number; w: number; h: number; c?: string; slope?: number }> = ({ x, y, w, h, c = "#8e8f98", slope = 0.18 }) => (
  <g>
    <path d={`M ${x - 24},${y} L ${x + w * (0.5 - slope)},${y - h} L ${x + w * (0.5 + slope)},${y - h} L ${x + w + 24},${y} Z`} fill={c} {...S} strokeWidth={5} />
    {Array.from({ length: Math.floor(w / 34) }).map((_, i) => (
      <path key={i} d={`M ${x + 6 + i * 34},${y - 2} L ${x + w * (0.5 - slope) + (i / Math.floor(w / 34)) * w * slope * 2},${y - h + 4}`} stroke={INK} strokeWidth={2} opacity={0.35} />
    ))}
    <path d={`M ${x - 24},${y} L ${x + w + 24},${y}`} stroke="#6a5b4a" strokeWidth={9} />
    <path d={`M ${x + w * 0.2},${y - h * 0.55} l 50,0 M ${x + w * 0.62},${y - h * 0.3} l 60,0`} stroke="#b4562b" strokeWidth={5} opacity={0.5} strokeLinecap="round" />
  </g>
);

const MudWall: React.FC<{ x: number; y: number; w: number; h: number; c?: string; seed?: number }> = ({ x, y, w, h, c = "#cfae82", seed = 1 }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={c} {...S} strokeWidth={5} />
    <rect x={x} y={y + h - 38} width={w} height={38} fill="#a98760" opacity={0.7} />
    {Array.from({ length: 9 }).map((_, i) => {
      const px = x + random(`mw${seed}${i}`) * w;
      const py = y + random(`mx${seed}${i}`) * (h - 40);
      return <path key={i} d={`M ${px},${py} q 8,30 -4,${40 + random(`l${i}`) * 60}`} stroke="#8d6f4a" strokeWidth={5} opacity={0.35} fill="none" strokeLinecap="round" />;
    })}
    {Array.from({ length: 4 }).map((_, i) => (
      <ellipse key={i} cx={x + random(`pm${seed}${i}`) * w} cy={y + 30 + random(`pn${seed}${i}`) * (h - 80)} rx={30 + random(`po${i}`) * 30} ry={14} fill="#e0c9a0" opacity={0.6} />
    ))}
  </g>
);

const Pole: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M -7,0 L -5,-420 L 5,-420 L 7,0 Z" fill="#7d7a72" {...S} />
    <path d="M -60,-400 L 60,-400 M -48,-366 L 48,-366" stroke={INK} strokeWidth={7} strokeLinecap="round" />
    <path d="M -60,-400 q 0,10 0,16 M 60,-400 q 0,10 0,16 M -48,-366 v 12 M 48,-366 v 12" stroke="#cfd4d8" strokeWidth={7} strokeLinecap="round" />
  </g>
);
const Wires: React.FC<{ x0: number; x1: number; y: number; n?: number }> = ({ x0, x1, y, n = 3 }) => (
  <g stroke={INK} strokeWidth={2.6} fill="none" opacity={0.85}>
    {Array.from({ length: n }).map((_, i) => (
      <path key={i} d={`M ${x0},${y + i * 14} Q ${(x0 + x1) / 2},${y + 60 + i * 12} ${x1},${y + i * 14}`} />
    ))}
  </g>
);

const Rain: React.FC<{ f: number; n?: number; w?: number; yy?: number }> = ({ f, n = 90, w = 3300, yy = 0 }) => (
  <g stroke="#e6f0ff" strokeWidth={2.6} strokeLinecap="round" opacity={0.55}>
    {Array.from({ length: n }).map((_, i) => {
      const x = -700 + random(`rx${i}`) * w;
      const sp = 38 + random(`rs${i}`) * 20;
      const y = ((f * sp + random(`ry${i}`) * 1300) % 1400) - 200 + yy;
      return <line key={i} x1={x - y * 0.12} y1={y} x2={x - y * 0.12 - 7} y2={y + 38} />;
    })}
  </g>
);

const Puddle: React.FC<{ x: number; y: number; w: number; f: number; rain: boolean; c?: string }> = ({ x, y, w, f, rain, c = "#9fb6c8" }) => (
  <g>
    <ellipse cx={x} cy={y} rx={w} ry={w * 0.16} fill={c} stroke={INK} strokeWidth={3} opacity={0.9} />
    <ellipse cx={x - w * 0.25} cy={y - 2} rx={w * 0.4} ry={w * 0.05} fill="#fff" opacity={0.35} />
    {rain && [0, 1, 2].map((k) => {
      const t = ((f * 0.06 + k / 3 + x * 0.003) % 1);
      return <ellipse key={k} cx={x + Math.sin(k * 7 + x) * w * 0.5} cy={y} rx={4 + t * 24} ry={1 + t * 4} fill="none" stroke="#fff" strokeWidth={2} opacity={1 - t} />;
    })}
  </g>
);

const Mud: React.FC<{ v: string; y0?: number; seedKey?: string }> = ({ v, y0 = 640, seedKey = "g" }) => (
  <g>
    <rect x={-800} y={y0} width={3600} height={900} fill={GroundColor[v] ?? GroundColor.day} />
    {Array.from({ length: 50 }).map((_, i) => (
      <ellipse key={i} cx={-700 + random(`${seedKey}a${i}`) * 3300} cy={y0 + 20 + random(`${seedKey}b${i}`) * 420} rx={16 + random(`${seedKey}c${i}`) * 50} ry={3 + random(`${seedKey}d${i}`) * 8} fill={i % 3 ? "#000" : "#fff"} opacity={i % 3 ? 0.07 : 0.1} />
    ))}
    <rect x={-800} y={y0} width={3600} height={6} fill="#000" opacity={0.12} />
  </g>
);

const Grass: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#6c9a4a" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={INK} strokeWidth={3} strokeLinecap="round" fill={c}>
    {[-26, -12, 0, 14, 28].map((k, i) => <path key={i} d={`M ${k - 5},0 Q ${k + k * 0.3},${-50 - (i % 2) * 20} ${k * 1.9},${-70 - (i % 3) * 18} Q ${k + 4},-40 ${k + 6},0 Z`} />)}
  </g>
);

// ─────────────────── 1. COURTYARD (আমতলা — শ্বশুরবাড়ির উঠান) ───────────────────
const Yard = ({ f, v }: SetProps): SetOut => {
  const night = v === "night";
  const rain = v === "rain";
  const sk = v === "wedding" ? "wedding" : v;
  const wall = rain ? "#b79c78" : "#cfae82";
  return {
    sky: sk,
    ground: 640,
    back: (
      <g>
        <Sky v={sk} id={`y-${v}`} />
        {!night && <Cloud x={300} y={120} s={1.4} c={rain ? "#8b95a4" : "#fff"} />}
        {!night && <Cloud x={1400} y={80} s={1.1} c={rain ? "#8b95a4" : "#fff"} />}
        {rain && <rect x={-800} y={-500} width={3600} height={1100} fill="#4a5568" opacity={0.18} />}
        <g opacity={0.9}>
          <Palm x={-80} y={600} s={1.1} c="#5a7f55" />
          <Palm x={1760} y={610} s={0.9} c="#5a7f55" />
          <BananaTree x={170} y={622} s={1.1} />
          <Bamboo x={1980} y={630} s={1} seed={3} />
          <Bamboo x={-330} y={630} s={1.1} seed={5} />
        </g>
        <rect x={-800} y={560} width={3600} height={90} fill="#6f9a5a" opacity={0.55} />
      </g>
    ),
    mid: (
      <g>
        <Mud v={night ? "night" : rain ? "rain" : sk} />
        {/* bamboo fence */}
        {Array.from({ length: 22 }).map((_, i) => (
          <path key={i} d={`M ${-640 + i * 60},650 L ${-640 + i * 60},560`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
        ))}
        {Array.from({ length: 22 }).map((_, i) => (
          <path key={i} d={`M ${-640 + i * 60},650 L ${-640 + i * 60},560`} stroke="#c9a76a" strokeWidth={4} strokeLinecap="round" />
        ))}
        <path d="M -660,590 L 2700,590 M -660,624 L 2700,624" stroke={INK} strokeWidth={6} />
        {/* house: mud-plaster walls, tin roof, raised plinth + veranda (1 m = 140 px at this depth) */}
        <MudWall x={760} y={250} w={1240} h={340} c={wall} seed={2} />
        <TinRoof x={720} y={262} w={1330} h={150} c={rain ? "#757c88" : "#8e8f98"} />
        <path d="M 700,262 q 20,36 0,40 M 2070,262 q -20,36 0,40" stroke={INK} strokeWidth={4} fill="none" />
        {/* plinth + veranda floor (top y≈ 600, mud-plastered) */}
        <rect x={720} y={590} width={1340} height={50} fill="#b78f63" {...S} />
        <rect x={720} y={590} width={1340} height={14} fill="#d2ac7c" />
        {[1080, 1500].map((x) => (
          <g key={x}>
            <rect x={x - 62} y={640} width={124} height={16} fill="#a97f55" {...S} strokeWidth={3} />
            <rect x={x - 78} y={652} width={156} height={16} fill="#9a7048" {...S} strokeWidth={3} />
          </g>
        ))}
        {/* door (1.9 m ≈ 266 px) & window */}
        <rect x={1290} y={334} width={150} height={266} fill="#6b4a31" {...S} strokeWidth={5} />
        <rect x={1300} y={344} width={130} height={246} fill="#7d5738" />
        <path d="M 1365,344 V 590 M 1300,468 H 1430" stroke={INK} strokeWidth={3} opacity={0.6} />
        <circle cx={1344} cy={470} r={5} fill="#d9a431" stroke={INK} strokeWidth={2} />
        <rect x={900} y={360} width={120} height={110} fill={night || v === "dusk" ? "#ffcf7a" : "#2c3550"} {...S} strokeWidth={5} />
        <path d="M 930,360 V 470 M 960,360 V 470 M 990,360 V 470" stroke={INK} strokeWidth={4} />
        <path d="M 900,415 H 1020" stroke={INK} strokeWidth={3} />
        {/* veranda posts (2.2 m) + low bamboo rail */}
        {[760, 1160, 1560, 1960].map((x) => (
          <g key={x}>
            <rect x={x - 8} y={290} width={16} height={310} fill="#7a4d2e" {...S} strokeWidth={4} />
          </g>
        ))}
        <path d="M 770,518 H 1950" stroke={INK} strokeWidth={5} opacity={0.0} />
        {/* gamcha & clothes on a line, hanging pots, wall stains */}
        <path d="M 1680,330 q 80,24 160,0" stroke={INK} strokeWidth={3} fill="none" />
        <path d="M 1700,335 l -4,70 l 36,2 l 4,-70 Z" fill="#d9503f" {...S} strokeWidth={3} />
        <path d="M 1770,340 l -3,56 l 30,-2 l 4,-54 Z" fill="#e3a83b" {...S} strokeWidth={3} />
        <g transform="translate(1850,360)"><ellipse rx={20} ry={24} fill="#b4562b" {...S} strokeWidth={3} /><rect x={-9} y={-34} width={18} height={12} fill="#b4562b" {...S} strokeWidth={3} /></g>
        {/* guava tree */}
        <g transform="translate(300,640)">
          <path d="M -16,0 Q -14,-120 -34,-220 M 14,0 Q 10,-120 40,-210 M 0,-130 Q 4,-190 -4,-250" stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" />
          <path d="M -16,0 Q -14,-120 -34,-220 M 14,0 Q 10,-120 40,-210 M 0,-130 Q 4,-190 -4,-250" stroke="#8a6a4a" strokeWidth={15} fill="none" strokeLinecap="round" />
          <g fill="#5f9150" stroke={INK} strokeWidth={5}>
            <ellipse cx={-50} cy={-250} rx={96} ry={64} /><ellipse cx={46} cy={-270} rx={100} ry={66} /><ellipse cx={-4} cy={-318} rx={92} ry={58} />
          </g>
          <g fill="#7fae55" opacity={0.7}><ellipse cx={-70} cy={-270} rx={46} ry={26} /><ellipse cx={50} cy={-292} rx={44} ry={24} /></g>
          {[[-60, -222], [30, -236], [70, -250], [-10, -290]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={11} fill="#d6e28f" stroke={INK} strokeWidth={3} />)}
        </g>
        {/* tulsi mancha & kolshi */}
        <g transform="translate(620,660)">
          <path d="M -34,0 L -28,-60 L 28,-60 L 34,0 Z" fill="#c9a76a" {...S} strokeWidth={4} />
          <path d="M 0,-60 q -20,-30 -6,-52 M 0,-60 q 18,-26 10,-46" stroke="#5f9150" strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
        <g transform="translate(1030,740) scale(1.05)">
          <ellipse cy={3} rx={30} ry={7} fill={C.shadow} />
          <path d="M -20,-60 Q -34,-26 -22,0 L 22,0 Q 34,-26 20,-60 Z" fill="#b4562b" {...S} strokeWidth={4} />
          <rect x={-14} y={-72} width={28} height={14} rx={4} fill="#b4562b" {...S} strokeWidth={4} />
        </g>
        {[[520, 705, 0], [700, 745, 3]].map(([x, y, s]) => <g key={x} transform={`translate(${x},${y}) scale(0.72)`}><Hen f={f} seed={s} /></g>)}
        {rain && <>
          <Puddle x={600} y={790} w={150} f={f} rain />
          <Puddle x={1100} y={930} w={210} f={f} rain />
          <Puddle x={1700} y={820} w={170} f={f} rain />
          <Puddle x={250} y={900} w={120} f={f} rain />
        </>}
        {v === "wedding" && (
          <g>
            {Array.from({ length: 16 }).map((_, i) => (
              <g key={i} transform={`translate(${-100 + i * 140},${170 + Math.sin(i) * 8})`}>
                <path d="M 0,0 L 0,34" stroke={INK} strokeWidth={2.4} />
                <path d="M -12,34 L 12,34 L 9,76 L -9,76 Z" fill={["#d9503f", "#e3a83b", "#2f7f7a", "#a14f63"][i % 4]} {...S} strokeWidth={3} />
              </g>
            ))}
            <path d="M -100,170 Q 700,230 1500,170 Q 1900,150 2100,176" stroke={INK} strokeWidth={4} fill="none" />
            {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={120 + i * 340} cy={206 + (i % 2) * 14} r={12} fill="#ffe08a" stroke={INK} strokeWidth={3} />)}
            <g transform="translate(250,650)">
              <rect x={-10} y={-260} width={20} height={260} fill="#c9d6a0" {...S} />
              <path d="M -60,-180 Q 0,-120 60,-180 L 40,-250 Q 0,-200 -40,-250 Z" fill="#5f9150" {...S} />
              {[-36, -12, 12, 36].map((x) => <circle key={x} cx={x} cy={-196} r={10} fill="#f2a61e" stroke={INK} strokeWidth={3} />)}
            </g>
          </g>
        )}
        {/* lantern glow at dusk/night */}
        {(night || v === "dusk") && <g transform="translate(1230,598)"><Lantern f={f} /></g>}
      </g>
    ),
    front: (
      <g>
        <Grass x={-60} y={1110} s={2.6} c="#5f8a45" />
        <Grass x={1890} y={1120} s={2.2} c="#5f8a45" />
        <Grass x={1500} y={1130} s={1.8} c="#4f7a3a" />
        {rain && <Rain f={f} n={150} />}
      </g>
    ),
  };
};

// ─────────────────── 2. BAZAAR (গাবতলি বাজার) ───────────────────
const SignBoard: React.FC<{ x: number; y: number; w: number; h: number; text: string; bg: string; fg?: string; size?: number }> = ({ x, y, w, h, text, bg, fg = "#fffaf0", size = 38 }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={6} fill={bg} {...S} strokeWidth={5} />
    <text x={x + w / 2} y={y + h / 2 + size * 0.34} textAnchor="middle" fontSize={size} fontWeight={700} fill={fg} fontFamily="'Hind Siliguri', sans-serif">{text}</text>
  </g>
);
const Bazaar = ({ f, v, camX }: SetProps): SetOut => {
  const rain = v === "rain";
  const sk = rain ? "rain" : v === "dusk" ? "dusk" : v === "dust" ? "dust" : "day";
  const shop = (x: number, w: number, label: string, bg: string, roof: string, seed: number, extra?: React.ReactNode) => (
    <g key={x}>
      <rect x={x} y={300} width={w} height={340} fill="#d8c3a0" {...S} strokeWidth={5} />
      <rect x={x} y={560} width={w} height={80} fill="#b99b72" opacity={0.65} />
      <path d={`M ${x - 18},370 L ${x + w + 18},370 L ${x + w + 40},330 L ${x - 40},330 Z`} fill={roof} {...S} strokeWidth={5} />
      <path d={`M ${x - 18},370 q ${w / 8},26 ${w / 4},0 t ${w / 4},0 t ${w / 4},0 t ${w / 4 + 36},0`} fill="none" stroke={INK} strokeWidth={3} opacity={0.5} />
      <SignBoard x={x + 20} y={382} w={w - 40} h={56} text={label} bg={bg} size={34} />
      <rect x={x + 18} y={450} width={w - 36} height={190} fill="#6b5740" opacity={0.55} />
      {Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M ${x + 40 + i * ((w - 80) / 4)},460 q 6,40 -2,${44 + random(`sp${seed}${i}`) * 50}`} stroke="#e3a83b" strokeWidth={10} strokeLinecap="round" opacity={0.0} />)}
      {extra}
    </g>
  );
  return {
    sky: sk,
    ground: 640,
    back: (
      <g>
        <Sky v={sk} id={`b-${v}`} />
        <Cloud x={500} y={110} s={1.2} c={rain ? "#8b95a4" : "#fff"} />
        {[...Array(5)].map((_, i) => <Palm key={i} x={-300 + i * 700} y={610} s={0.8} />)}
        <rect x={-800} y={540} width={3600} height={110} fill="#8a9a74" opacity={0.5} />
        {/* distant shop roofs & posters */}
        {[...Array(9)].map((_, i) => <g key={i}><rect x={-500 + i * 400} y={470} width={330} height={170} fill="#c9b08a" stroke={INK} strokeWidth={3} /><path d={`M ${-520 + i * 400},470 l 185,-44 l 185,44 Z`} fill="#8e8f98" stroke={INK} strokeWidth={3} /></g>)}
      </g>
    ),
    mid: (
      <g>
        <rect x={-800} y={640} width={3600} height={900} fill={rain ? "#7d6a58" : "#a8895f"} />
        <rect x={-800} y={640} width={3600} height={50} fill="#000" opacity={0.08} />
        {[...Array(8)].map((_, i) => <path key={i} d={`M ${-700 + i * 450},${700 + (i % 3) * 120} q 80,-14 180,0`} stroke={INK} strokeWidth={3} opacity={0.2} fill="none" />)}
        {shop(-160, 330, "মুদি দোকান", "#a14f63", "#8e8f98", 1, <g>{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-110 + i * 48} y={452} width={34} height={44} rx={5} fill={["#e3a83b", "#d9503f", "#2f7f7a"][i % 3]} stroke={INK} strokeWidth={3} />)}</g>)}
        {/* the fertiliser shop: সার-বীজ ভাণ্ডার (main location of Farhad's work) */}
        {shop(250, 640, "সার-বীজ ভাণ্ডার", "#2f7f7a", "#9a6a4a", 2, (
          <g>
            <rect x={280} y={472} width={580} height={20} fill="#7a4d2e" {...S} strokeWidth={4} />
            <path d="M 310,460 L 310,360 M 830,460 L 830,360" stroke={INK} strokeWidth={7} />
            {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${340 + i * 70},640) scale(1.05)`}><Sack /></g>)}
            {[0, 1, 2].map((i) => <g key={i} transform={`translate(${380 + i * 70},556) scale(1.05)`}><Sack /></g>)}
            <g transform="translate(700,640)"><Table w={170} h={118} /></g>
            <g transform="translate(700,520) scale(0.9)"><path d="M -40,0 l 0,-40 h 80 v 40 Z" fill="#fffaf0" {...S} strokeWidth={3} /></g>
            <path d="M 560,380 v 40" stroke={INK} strokeWidth={3} />
            <g transform="translate(560,432)"><circle r={18} fill="#d9a431" {...S} strokeWidth={3} /><path d="M -30,0 h 60" stroke={INK} strokeWidth={4} /></g>
          </g>
        ))}
        {shop(960, 360, "ফার্মেসি", "#3b5b8c", "#8e8f98", 3, <g><rect x={1000} y={470} width={280} height={150} fill="#e7e0cf" {...S} strokeWidth={3} />{[0, 1, 2].map((i) => <rect key={i} x={1020 + i * 86} y={486} width={70} height={110} fill="#f7f0e0" stroke={INK} strokeWidth={3} />)}</g>)}
        {shop(1400, 420, "চায়ের স্টল", "#d9503f", "#9a6a4a", 4, <g>{[0, 1].map((i) => <g key={i} transform={`translate(${1500 + i * 150},640)`}><Stool h={70} /></g>)}</g>)}
        {shop(1900, 360, "টেইলার্স", "#e3a83b", "#8e8f98", 5)}
        {/* electric poles + tangled wires */}
        <Pole x={170} y={680} s={1.15} /><Pole x={1350} y={690} s={1.15} /><Pole x={2300} y={680} s={1.15} />
        <Wires x0={170} x1={1350} y={296} n={4} /><Wires x0={1350} x1={2300} y={296} n={3} /><Wires x0={-500} x1={170} y={300} n={3} />
        {/* bunting banner */}
        <path d="M 1000,250 Q 1200,290 1400,250" stroke={INK} strokeWidth={3} fill="none" />
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${1030 + i * 62},${262 + Math.sin(i * 0.9) * 8} l 22,0 l -11,28 Z`} fill={["#d9503f", "#e3a83b", "#2f7f7a"][i % 3]} stroke={INK} strokeWidth={2} />)}
        {rain && <><Puddle x={400} y={800} w={190} f={f} rain /><Puddle x={1200} y={900} w={240} f={f} rain /></>}
        {/* a rickshaw far down the street (puller + passenger) — scale reference for the world */}
        <g transform={`translate(${1750 + Math.sin(f / 80) * 6},690) scale(0.62)`}>
          <ellipse cy={4} rx={110} ry={8} fill={C.shadow} />
          {[-70, 70].map((x) => <circle key={x} cx={x} cy={-48} r={48} fill="none" stroke={INK} strokeWidth={8} />)}
          <path d="M -70,-48 L 0,-60 L 70,-48 M -20,-60 L -20,-140 L 60,-140 L 60,-60" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
          <path d="M -30,-160 Q 20,-230 80,-160 Z" fill="#d9503f" {...S} />
          <rect x={-22} y={-136} width={78} height={28} rx={8} fill="#2f7f7a" {...S} strokeWidth={3} />
        </g>
      </g>
    ),
    front: <g>{rain && <Rain f={f} n={150} />}<Grass x={-40} y={1120} s={2.4} c="#6a8f4a" /><g opacity={0}>{camX}</g></g>,
  };
};

// ─────────────────── 3. TEA STALL (করিম মিয়ার চায়ের দোকান) ───────────────────
const TeaStall = ({ f }: SetProps): SetOut => ({
  sky: "day",
  ground: 640,
  back: (
    <g>
      <Sky v="day" id="tea" />
      {[...Array(4)].map((_, i) => <Palm key={i} x={-200 + i * 700} y={620} s={0.9} />)}
      <rect x={-800} y={540} width={3600} height={120} fill="#8a9a74" opacity={0.55} />
      {[...Array(5)].map((_, i) => <g key={i}><rect x={-400 + i * 560} y={450} width={420} height={200} fill="#c9b08a" stroke={INK} strokeWidth={3} /><path d={`M ${-420 + i * 560},450 l 230,-50 l 230,50 Z`} fill="#8e8f98" stroke={INK} strokeWidth={3} /></g>)}
    </g>
  ),
  mid: (
    <g>
      <rect x={-800} y={640} width={3600} height={900} fill="#b6925f" />
      <rect x={-800} y={640} width={3600} height={40} fill="#000" opacity={0.07} />
      {/* stall: bamboo posts + tin chala, back wall with shelves */}
      <rect x={560} y={330} width={900} height={310} fill="#c7a67a" {...S} strokeWidth={5} />
      <path d="M 520,350 L 1500,350 L 1560,290 L 460,290 Z" fill="#8e8f98" {...S} strokeWidth={5} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M ${520 + i * 140},352 L ${470 + i * 148},292`} stroke={INK} strokeWidth={2} opacity={0.35} />)}
      <SignBoard x={880} y={364} w={180} h={64} text="চা" bg="#d9503f" size={48} />
      {[580, 1440].map((x) => <rect key={x} x={x - 9} y={340} width={18} height={300} fill="#a8693d" {...S} />)}
      {/* shelves with glass biscuit jars, banana bunch, calendar */}
      <rect x={600} y={450} width={420} height={12} fill="#7a4d2e" {...S} strokeWidth={3} />
      {[0, 1, 2].map((i) => <g key={i}><rect x={620 + i * 130} y={394} width={90} height={56} rx={8} fill="#e8f1f0" opacity={0.85} {...S} strokeWidth={3} /><rect x={628 + i * 130} y={418} width={74} height={28} rx={4} fill={["#e3a83b", "#c98b4e", "#f2cf4a"][i]} /></g>)}
      <g transform="translate(1200,372)"><rect x={0} y={0} width={110} height={150} fill="#fffaf0" {...S} strokeWidth={3} /><rect x={0} y={0} width={110} height={36} fill="#d9503f" {...S} strokeWidth={3} /><path d="M 14,60 h 82 M 14,80 h 82 M 14,100 h 82 M 14,120 h 60" stroke={INK} strokeWidth={2.5} opacity={0.4} /></g>
      <path d="M 1100,350 q 6,70 -4,90" stroke={INK} strokeWidth={3} fill="none" />
      <g transform="translate(1100,436)"><path d="M -8,0 Q -24,34 0,58 M 0,0 Q -10,34 10,58 M 8,0 Q 4,32 24,52" stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" /><path d="M -8,0 Q -24,34 0,58 M 0,0 Q -10,34 10,58 M 8,0 Q 4,32 24,52" stroke="#f2cf4a" strokeWidth={7} fill="none" strokeLinecap="round" /></g>
      {/* counter + clay stove with kettle */}
      <rect x={640} y={552} width={760} height={90} fill="#8b5a36" {...S} strokeWidth={5} />
      <rect x={640} y={540} width={760} height={18} fill="#b97a47" {...S} strokeWidth={4} />
      <g transform="translate(780,540)">
        <path d="M -50,0 L -40,-60 L 40,-60 L 50,0 Z" fill="#a8693d" {...S} />
        <path d="M -30,-60 q 0,-50 30,-50 q 30,0 30,50 Z" fill="#8d8a93" {...S} />
        <path d="M 30,-84 q 40,-4 50,-30" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
        {[0, 1].map((k) => { const t = ((f * 0.025 + k * 0.5) % 1); return <path key={k} d={`M ${70 + k * 8},${-124 - t * 40} q 8,-10 0,-20`} stroke="#fff" strokeWidth={4} fill="none" opacity={1 - t} strokeLinecap="round" />; })}
      </g>
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${1000 + i * 70},540)`}><Cup steam={0.6} f={f + i * 7} /></g>)}
      {/* bench for customers */}
      <g transform="translate(1700,760)"><rect x={-130} y={-70} width={260} height={18} rx={4} fill="#a8693d" {...S} /><rect x={-110} y={-52} width={14} height={52} fill="#7a4d2e" {...S} strokeWidth={3} /><rect x={96} y={-52} width={14} height={52} fill="#7a4d2e" {...S} strokeWidth={3} /></g>
      <Pole x={1900} y={700} s={1.1} /><Wires x0={1900} x1={2600} y={280} n={3} />
    </g>
  ),
});

// ─────────────────── 4. ROOMS (Farhad's home / hospital ward / Gias's chowki room) ───────────────────
const Room = ({ f, v }: SetProps): SetOut => {
  const night = v === "night";
  const dusk = v === "dusk";
  const ward = v === "ward";
  const wallC = ward ? "#cfe3dd" : night ? "#5d5470" : v === "gias" ? "#d3b48a" : "#ecdfcc";
  const floorC = ward ? "#b8c4c0" : night ? "#3a3350" : v === "gias" ? "#a47a50" : "#b98a5c";
  const light = night || dusk;
  return {
    sky: "warm",
    ground: 700,
    back: (
      <g>
        <rect x={-800} y={-500} width={3600} height={1900} fill={wallC} />
        <rect x={-800} y={560} width={3600} height={24} fill={C.wallShade} opacity={night ? 0.2 : 1} />
        {/* wall stains + plaster damage */}
        {[...Array(7)].map((_, i) => <path key={i} d={`M ${-300 + i * 380},${-100 + (i % 3) * 40} q 20,160 -10,${240 + i * 12}`} stroke="#8d6f4a" strokeWidth={22} opacity={0.1} fill="none" strokeLinecap="round" />)}
        <ellipse cx={1500} cy={90} rx={160} ry={70} fill="#c9b08a" opacity={0.35} />
        {/* window with bars: light from the right */}
        <g transform="translate(1380,150)">
          <rect x={0} y={0} width={290} height={330} fill={night ? "#1f2748" : dusk ? "#f6a96b" : ward ? "#d6ecf2" : "#bfe0e8"} {...S} strokeWidth={7} />
          {night && [[50, 60], [200, 120], [120, 220]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill="#fff" />)}
          {night && <circle cx={220} cy={70} r={26} fill="#fff6d0" />}
          {[48, 96, 144, 192, 240].map((x) => <path key={x} d={`M ${x},0 V 330`} stroke={INK} strokeWidth={6} />)}
          <path d="M 0,165 H 290" stroke={INK} strokeWidth={5} />
          <rect x={-14} y={330} width={318} height={18} fill="#a8693d" {...S} />
        </g>
        {!light && <path d="M 1380,480 L 1000,860 L 1700,860 L 1670,480 Z" fill="#fff6d0" opacity={0.18} />}
        {/* calendar + wedding photo (family details) */}
        {!ward && <g transform="translate(300,190)"><rect x={0} y={0} width={150} height={200} fill="#fffaf0" {...S} strokeWidth={4} /><rect x={0} y={0} width={150} height={52} fill="#2f7f7a" {...S} strokeWidth={4} /><path d="M 20,80 h 110 M 20,108 h 110 M 20,136 h 110 M 20,164 h 70" stroke={INK} strokeWidth={3} opacity={0.35} /><circle cx={100} cy={136} r={14} fill="none" stroke={C.rose} strokeWidth={4} /></g>}
        {!ward && <g transform="translate(620,210)"><rect x={0} y={0} width={190} height={140} fill="#7a4d2e" {...S} strokeWidth={5} /><rect x={12} y={12} width={166} height={116} fill="#e6d7b8" /><circle cx={70} cy={60} r={20} fill="#d8a678" stroke={INK} strokeWidth={3} /><circle cx={118} cy={60} r={20} fill="#f0cca6" stroke={INK} strokeWidth={3} /><path d="M 50,128 L 50,92 H 140 V 128" fill="#a73a2e" stroke={INK} strokeWidth={3} /></g>}
        {ward && <g transform="translate(300,150)"><rect x={0} y={0} width={420} height={36} rx={8} fill="#f4f8f6" {...S} strokeWidth={4} /><circle cx={30} cy={18} r={6} fill="#fff" /><SignBoard x={60} y={30} w={330} h={56} text="উপজেলা স্বাস্থ্য কমপ্লেক্স" bg="#2f7f7a" size={26} /></g>}
        {light && <rect x={-800} y={-500} width={3600} height={1900} fill={night ? "#0f1430" : "#7b3e46"} opacity={night ? 0.2 : 0.14} />}
      </g>
    ),
    mid: (
      <g>
        <rect x={-800} y={700} width={3600} height={900} fill={floorC} />
        <rect x={-800} y={700} width={3600} height={14} fill="#000" opacity={0.15} />
        {[...Array(9)].map((_, i) => <path key={i} d={`M ${-760 + i * 380},700 L ${-900 + i * 420},1100`} stroke={INK} strokeWidth={2.5} opacity={0.12} />)}
        {v === "gias" && (
          <g>
            <g transform="translate(620,700)"><Chowki w={420} /></g>
            <g transform="translate(420,640)"><rect x={-40} y={-120} width={80} height={120} rx={6} fill="#8d8a93" {...S} /><rect x={-34} y={-114} width={68} height={50} fill="#a9a5b0" /></g>
            <g transform="translate(1290,700)"><Table w={200} h={120} /></g>
            <g transform="translate(1290,580)"><Lantern f={f} glow={false} /></g>
            <path d="M 150,260 q 80,40 0,100" stroke={INK} strokeWidth={4} fill="none" opacity={0.0} />
          </g>
        )}
        {!ward && v !== "gias" && (
          <g>
            <g transform="translate(1090,700)"><Table w={300} h={120} /></g>
            <g transform="translate(250,730)"><Chowki w={430} /><path d="M -215,-124 q 215,-24 430,0 l 20,-170 q -235,-40 -470,0 Z" fill="#fff" opacity={0.28} {...S} strokeWidth={3} /></g>
            <g transform="translate(1600,700)"><path d="M -60,0 L -60,-120 L 60,-120 L 60,0 Z" fill="#7d7a72" {...S} /><path d="M -60,-70 H 60" stroke={INK} strokeWidth={4} /></g>
            {light && <g transform="translate(1090,570)"><Lantern f={f} /></g>}
          </g>
        )}
        {ward && (
          <g>
            <g transform="translate(560,760)">
              <ellipse cy={6} rx={230} ry={12} fill={C.shadow} />
              <rect x={-210} y={-130} width={420} height={30} rx={8} fill="#8d8a93" {...S} />
              <rect x={-200} y={-102} width={400} height={22} fill="#f4f8f6" {...S} strokeWidth={3} />
              <rect x={-210} y={-230} width={20} height={110} fill="#8d8a93" {...S} strokeWidth={3} />
              {[-190, 190].map((x) => <rect key={x} x={x - 8} y={-100} width={16} height={100} fill="#8d8a93" {...S} strokeWidth={3} />)}
              <path d="M -190,-134 Q 0,-170 190,-134 L 190,-104 L -190,-104 Z" fill="#a7d1c6" {...S} strokeWidth={3} />
              <rect x={-190} y={-170} width={120} height={36} rx={14} fill="#fff" {...S} strokeWidth={3} />
            </g>
            <g transform="translate(1010,760)"><path d="M 0,0 V -330 M -60,0 H 60 M -40,-330 H 40" stroke={INK} strokeWidth={8} /><rect x={-22} y={-310} width={44} height={70} rx={14} fill="#bfe6ff" {...S} strokeWidth={3} /><path d="M 0,-240 q 30,100 -20,220" stroke="#bfe6ff" strokeWidth={4} fill="none" /></g>
          </g>
        )}
      </g>
    ),
    front: (
      <g>
        {light && <rect x={-800} y={-500} width={3600} height={1900} fill="#000" opacity={0.0} />}
        <path d="M -700,1090 Q -300,980 0,1090 Z" fill="#000" opacity={0.0} />
      </g>
    ),
  };
};

// ─────────────────── 5. VILLAGE ROAD (rain / dust / sunset) — scrolls with camX ───────────────────
const Road = ({ f, v, camX }: SetProps): SetOut => {
  const rain = v === "rain" || v === "mud";
  const sk = v === "mud" ? "rain" : v === "sunset" ? "dusk" : v;
  const gc = v === "dust" ? "dust" : rain ? "mud" : v === "sunset" ? "dusk" : "day";
  const rep = (period: number, parallax: number, render: (x: number, i: number) => React.ReactNode) => {
    const off = camX * (1 - parallax);
    const base = Math.floor((camX - 1500 - off) / period);
    return Array.from({ length: Math.ceil(3600 / period) + 2 }).map((_, k) => {
      const i = base + k;
      return <g key={i}>{render(i * period + off, i)}</g>;
    });
  };
  return {
    sky: sk === "mud" ? "rain" : sk,
    ground: 650,
    back: (
      <g>
        <Sky v={sk} id={`r-${v}`} />
        {v === "sunset" && <circle cx={camX + 300} cy={430} r={110} fill="#ffd27a" opacity={0.95} />}
        <Cloud x={camX * 0.9 + 200} y={120} s={1.3} c={rain ? "#8b95a4" : "#fff"} />
        {rep(900, 0.85, (x) => <Cloud x={x + 120} y={150} s={1.1} c={rain ? "#8b95a4" : "#fff6e4"} />)}
        <rect x={camX - 1800} y={540} width={3600} height={130} fill="#7a9a62" opacity={0.65} />
        {rep(520, 0.8, (x, i) => (
          <g transform={`translate(${x},620)`}>
            <Palm x={0} y={0} s={0.7 + random(`rp${i}`) * 0.3} c="#557d50" />
            {i % 2 === 0 && <g transform="translate(110,0)"><MudWall x={0} y={-90} w={150} h={90} c="#c2a47a" seed={i} /><TinRoof x={0} y={-90} w={150} h={60} c="#80838c" /></g>}
          </g>
        ))}
      </g>
    ),
    mid: (
      <g>
        <rect x={camX - 1800} y={650} width={3600} height={900} fill={GroundColor[gc]} />
        {/* the road: darker mud band with wheel ruts, grassy verges */}
        <rect x={camX - 1800} y={690} width={3600} height={230} fill={rain ? "#6f5238" : v === "dust" ? "#d7b078" : "#a98055"} />
        <path d={`M ${camX - 1800},760 H ${camX + 1800} M ${camX - 1800},840 H ${camX + 1800}`} stroke={INK} strokeWidth={4} opacity={0.18} />
        {rep(380, 1, (x, i) => <ellipse cx={x} cy={716 + (i % 3) * 70} rx={60 + (i % 4) * 14} ry={7} fill={rain ? "#8aa4b8" : "#fff"} opacity={rain ? 0.8 : 0.08} stroke={rain ? INK : "none"} strokeWidth={2} />)}
        {rep(440, 1, (x, i) => <Grass x={x + 60} y={690 + (i % 2) * 8} s={0.8 + (i % 3) * 0.25} c={rain ? "#5f8a45" : v === "dust" ? "#a89a54" : "#6c9a4a"} />)}
        {rep(1000, 1, (x) => <g transform={`translate(${x + 300},690)`}><Pole x={0} y={0} s={1.2} /><Wires x0={0} x1={1000} y={-452} n={3} /></g>)}
        {rep(720, 1, (x, i) => <g transform={`translate(${x},660)`}><BananaTree x={0} y={0} s={0.9 + (i % 2) * 0.3} /></g>)}
        {rain && rep(380, 1, (x, i) => <Puddle x={x + 100} y={800 + (i % 3) * 60} w={110 + (i % 3) * 30} f={f} rain />)}
        {v === "dust" && rep(300, 1, (x, i) => <ellipse cx={x} cy={880 + (i % 3) * 20} rx={160} ry={20} fill="#fff" opacity={0.12 + 0.05 * Math.sin(f / 20 + i)} />)}
      </g>
    ),
    front: <g>{rain && <Rain f={f} n={170} w={3600} />}{rep(900, 1.5, (x, i) => <Grass x={x} y={1130} s={2.4 + (i % 2)} c="#4f7a3a" />)}</g>,
  };
};

// ─────────────────── 6. FLOODED CHAR (বন্যা) with PAAN BOROJ ───────────────────
const Flood = ({ f, v }: SetProps): SetOut => {
  const level = v === "rising" ? 0 : v === "high" ? 1 : 0.2; // water level index
  const mud = v === "mud";
  return {
    sky: "grey",
    ground: 640,
    back: (
      <g>
        <Sky v="grey" id={`fl-${v}`} />
        <Cloud x={300} y={120} s={1.8} c="#7d8696" /><Cloud x={1300} y={100} s={1.5} c="#7d8696" /><Cloud x={1800} y={190} s={1.3} c="#8b95a4" />
        <rect x={-800} y={520} width={3600} height={100} fill="#6f8a62" opacity={0.7} />
        {[...Array(6)].map((_, i) => <Palm key={i} x={-300 + i * 520} y={610 + (level > 0.5 ? 40 : 0)} s={0.8} c="#4f6f4a" />)}
        {[...Array(4)].map((_, i) => <g key={i} transform={`translate(${100 + i * 560},${600 + level * 24})`}><MudWall x={0} y={-90} w={140} h={90} c="#bda07a" seed={i + 9} /><TinRoof x={0} y={-90} w={140} h={50} c="#767a84" /></g>)}
      </g>
    ),
    mid: (
      <g>
        {mud ? (
          <g>
            <rect x={-800} y={640} width={3600} height={900} fill="#6b4c34" />
            {[...Array(14)].map((_, i) => <path key={i} d={`M ${-600 + i * 260},${720 + (i % 4) * 70} q 40,-14 90,0 q 30,10 70,-4`} stroke={INK} strokeWidth={4} fill="none" opacity={0.35} />)}
            {[...Array(7)].map((_, i) => <Puddle key={i} x={-300 + i * 420} y={780 + (i % 3) * 80} w={160} f={f} rain={false} c="#8aa4b8" />)}
          </g>
        ) : (
          <g>
            <rect x={-800} y={640 - level * 20} width={3600} height={900} fill="#9a7a4c" />
            {[...Array(12)].map((_, i) => (
              <path key={i} d={`M ${-700 + i * 300 + Math.sin(f / 18 + i) * 14},${700 + (i % 4) * 85} q 40,-12 90,0 t 90,0`} stroke="#d2b585" strokeWidth={5} fill="none" opacity={0.55} strokeLinecap="round" />
            ))}
            {/* drowned paddy tips */}
            {[...Array(20)].map((_, i) => <g key={i} transform={`translate(${-500 + i * 170},${760 + (i % 5) * 55})`} opacity={level > 0.5 ? 0.45 : 0.95}>{[-10, 0, 10].map((x) => <path key={x} d={`M ${x},0 q ${x},${-42 + level * 22} ${x * 2},${-50 + level * 26}`} stroke="#8fb05a" strokeWidth={5} fill="none" strokeLinecap="round" />)}</g>)}
          </g>
        )}
      </g>
    ),
    front: <g><Rain f={f} n={120} /></g>,
  };
};
export const BorojPole: React.FC<{ i: number; f: number }> = ({ i }) => (
  <g>
    <path d="M 0,0 L 0,-300" stroke={INK} strokeWidth={13} strokeLinecap="round" />
    <path d="M 0,0 L 0,-300" stroke="#9fb35a" strokeWidth={6} strokeLinecap="round" />
    {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M ${-4 + (k % 2) * 8},${-60 - k * 52} q ${k % 2 ? 24 : -24},-14 ${k % 2 ? 36 : -36},4`} stroke="#5f9150" strokeWidth={9} fill="none" strokeLinecap="round" />)}
    <path d={`M -90,-290 L ${90 + i * 0},-290`} stroke={INK} strokeWidth={7} />
  </g>
);

// ─────────────────── 7. TEA-LEAF WAREHOUSE (চা-পাতার আড়ত) ───────────────────
const Aratgh = ({ f }: SetProps): SetOut => ({
  sky: "warm",
  ground: 700,
  back: (
    <g>
      <rect x={-800} y={-500} width={3600} height={1900} fill="#d6bf98" />
      {[...Array(6)].map((_, i) => <path key={i} d={`M ${-300 + i * 450},-100 L ${-100 + i * 450},700`} stroke="#fff3c0" strokeWidth={80} opacity={0.12} />)}
      <TinRoof x={-100} y={280} w={2100} h={240} c="#8e8f98" slope={0.3} />
      {[...Array(8)].map((_, i) => <rect key={i} x={-300 + i * 340} y={300} width={16} height={400} fill="#7a4d2e" {...S} strokeWidth={3} />)}
      {[...Array(4)].map((_, r) => <g key={r}>{[...Array(14)].map((__, i) => <g key={i} transform={`translate(${-500 + i * 190},${470 + r * 0})`} opacity={0.0} />)}</g>)}
      {/* stacked tea chests & sacks along the back wall */}
      {[...Array(9)].map((_, i) => (
        <g key={i} transform={`translate(${-420 + i * 300},700)`}>
          {[0, 1, 2].map((k) => <rect key={k} x={-60 + (k % 2) * 10} y={-80 - k * 84} width={120} height={80} fill={k % 2 ? "#b97a47" : "#a8693d"} {...S} strokeWidth={4} />)}
          <rect x={-48} y={-52} width={96} height={20} fill="#e8d6a8" opacity={0.85} />
        </g>
      ))}
    </g>
  ),
  mid: (
    <g>
      <rect x={-800} y={700} width={3600} height={900} fill="#9b8a76" />
      {[...Array(9)].map((_, i) => <path key={i} d={`M ${-700 + i * 380},700 L ${-900 + i * 440},1100`} stroke={INK} strokeWidth={2.5} opacity={0.12} />)}
      <g transform="translate(300,720) scale(0.9)"><Scale tilt={Math.sin(f / 30) * 0.12} left={<Sack />} right={<g />} /></g>
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${1250 + i * 120},${760 + (i % 2) * 20}) scale(1.4)`}><Sack /></g>)}
      <g transform="translate(1000,760)"><Table w={260} h={120} /></g>
      <g transform="translate(1000,624)"><Ledger open={false} /></g>
    </g>
  ),
});

// ─────────────────── 8. VOID — soft painted backdrop for metaphors / memories / thoughts ───────────────────
const Void = ({ v }: SetProps): SetOut => {
  const cols: Record<string, [string, string]> = { dream: ["#ffe9bd", "#ffd3c2"], memory: ["#e8d6b5", "#cdb38b"], dark: ["#2a2336", "#46375a"], paper: ["#f7ecd4", "#ead9b6"], night: [C.nightDeep, C.night] };
  const [a, b] = cols[v] ?? cols.paper;
  return {
    sky: "warm",
    ground: 800,
    back: (
      <g>
        <defs><radialGradient id={`vd-${v}`} cx="0.5" cy="0.45" r="0.8"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></radialGradient></defs>
        <rect x={-800} y={-500} width={3600} height={1900} fill={`url(#vd-${v})`} />
        {[...Array(18)].map((_, i) => <circle key={i} cx={random(`vx${i}`) * 1920} cy={random(`vy${i}`) * 1080} r={4 + random(`vr${i}`) * 14} fill="#fff" opacity={v === "dark" ? 0.12 : 0.28} />)}
      </g>
    ),
    mid: <g><ellipse cx={960} cy={880} rx={760} ry={90} fill="#000" opacity={0.08} /></g>,
  };
};

export const SETS: Record<string, (p: SetProps) => SetOut> = {
  yard: Yard,
  bazaar: Bazaar,
  tea: TeaStall,
  room: Room,
  road: Road,
  flood: Flood,
  aratgh: Aratgh,
  void: Void,
};
