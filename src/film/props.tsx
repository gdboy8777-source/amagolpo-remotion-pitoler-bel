// Story props, all drawn at ONE real-world scale: 1 metre = 200 px (a 1.65 m person at puppet scale 0.6 ≈ 330 px).
// Origin = ground contact point (centre), +x right. Style: flat fills, ink outline 4 px, one flat shadow side.
import React from "react";
import { C } from "./core";

const INK = C.ink;
const st = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const BRASS = "#d9a431";
const BRASS_D = "#a97a1c";

/** Sound arcs radiating from a ringing bell. t = 0..1 progress of one ring. */
export const RingWaves: React.FC<{ t: number; x?: number; y?: number; s?: number }> = ({ t, x = 0, y = 0, s = 1 }) => {
  if (t <= 0 || t >= 1) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={1 - t} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round">
      {[0, 1].map((k) => {
        const r = 20 + (t + k * 0.25) * 46;
        return (
          <g key={k}>
            <path d={`M ${-r * 0.8},${-r * 0.55} A ${r},${r} 0 0 1 ${-r * 0.2},${-r * 0.97}`} />
            <path d={`M ${r * 0.8},${-r * 0.55} A ${r},${r} 0 0 0 ${r * 0.2},${-r * 0.97}`} />
          </g>
        );
      })}
    </g>
  );
};

/** Brass bicycle bell (dome + base + thumb lever). `ring` 0..1 = quiver/lever flick, `dust` 0..1 dust layer. */
export const Bell: React.FC<{ ring?: number; dust?: number; shine?: boolean }> = ({ ring = 0, dust = 0, shine = true }) => {
  const q = ring > 0 && ring < 1 ? Math.sin(ring * Math.PI * 7) * (1 - ring) * 4 : 0;
  const lever = ring > 0 && ring < 0.3 ? -Math.sin((ring / 0.3) * Math.PI) * 26 : 0;
  return (
    <g>
      <g transform={`rotate(${q})`}>
        <ellipse cx={0} cy={4} rx={26} ry={7} fill={BRASS_D} {...st} />
        <path d="M -24,2 C -24,-34 24,-34 24,2 Z" fill={BRASS} {...st} />
        <path d="M -24,2 C -24,-12 -8,-26 8,-24 C 0,-18 -8,-10 -8,2 Z" fill={BRASS_D} opacity={0.35} />
        {shine && <path d="M 8,-20 Q 17,-14 18,-4" stroke="#fff6c8" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.9} />}
        <circle cx={0} cy={-27} r={3.5} fill={BRASS_D} {...st} strokeWidth={3} />
        {dust > 0 && <path d="M -22,-4 C -16,-26 16,-26 22,-4 C 12,-14 -12,-14 -22,-4 Z" fill="#cdbfae" opacity={0.78 * dust} />}
      </g>
      <g transform={`rotate(${lever},22,6)`}>
        <path d="M 20,6 L 44,12 L 42,19 L 16,13 Z" fill={BRASS_D} {...st} strokeWidth={3} />
      </g>
      <RingWaves t={ring} y={-18} s={1.1} />
    </g>
  );
};

const Wheel: React.FC<{ x: number; r?: number }> = ({ x, r = 68 }) => (
  <g transform={`translate(${x},${-r})`}>
    <circle r={r} fill="none" stroke={INK} strokeWidth={9} />
    <circle r={r - 1} fill="none" stroke="#8d8a93" strokeWidth={3.5} />
    <circle r={r - 7} fill="none" stroke={INK} strokeWidth={2} opacity={0.4} />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={0} y1={0} x2={Math.cos((i * Math.PI) / 6) * (r - 8)} y2={Math.sin((i * Math.PI) / 6) * (r - 8)} stroke="#9b97a3" strokeWidth={1.6} />
    ))}
    <circle r={7} fill="#b9b4c0" {...st} strokeWidth={3} />
  </g>
);

/** Old roadster "carrier" bicycle, ≈ 1.75 m long, handle at ≈ 1.0 m. Facing right; origin at ground below the middle. */
export const Cycle: React.FC<{ bell?: boolean; ring?: number; dust?: number; newCable?: boolean; brake?: number; flip?: boolean; bellScale?: number }> = ({
  bell = true,
  ring = 0,
  dust = 0,
  newCable = true,
  brake = 0,
  flip,
  bellScale = 1,
}) => (
  <g transform={flip ? "scale(-1,1)" : undefined}>
    <ellipse cx={0} cy={4} rx={190} ry={9} fill={C.shadow} />
    <Wheel x={-112} />
    <Wheel x={112} />
    {/* mudguards */}
    <path d="M 52,-72 Q 112,-150 172,-72" fill="none" stroke={INK} strokeWidth={9} />
    <path d="M 52,-72 Q 112,-146 172,-72" fill="none" stroke="#3b5b8c" strokeWidth={4.5} />
    <path d="M -172,-72 Q -112,-150 -52,-72" fill="none" stroke={INK} strokeWidth={9} />
    <path d="M -172,-72 Q -112,-146 -52,-72" fill="none" stroke="#3b5b8c" strokeWidth={4.5} />
    {/* frame */}
    <g fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round">
      <path d="M -112,-68 L -30,-132 L 82,-132 L 112,-68 M -30,-132 L 0,-68 L 82,-132 M -112,-68 L 0,-68 M 82,-132 L 70,-168" />
    </g>
    <g fill="none" stroke="#2f7f7a" strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M -112,-68 L -30,-132 L 82,-132 L 112,-68 M -30,-132 L 0,-68 L 82,-132 M -112,-68 L 0,-68 M 82,-132 L 70,-168" />
    </g>
    {/* fork + handle */}
    <path d="M 82,-132 L 112,-68" stroke={INK} strokeWidth={11} strokeLinecap="round" />
    <path d="M 70,-168 L 62,-198 M 62,-198 L 100,-206 M 62,-198 L 30,-204" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
    <path d="M 100,-206 L 118,-204" stroke={INK} strokeWidth={14} strokeLinecap="round" />
    {/* brake lever + cable (new = bright, tightly bound) */}
    <path d={`M 96,-204 L ${90 + brake * 8},${-196 + brake * 10}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
    <path d="M 92,-200 Q 118,-170 104,-92" fill="none" stroke={INK} strokeWidth={5} />
    <path d="M 92,-200 Q 118,-170 104,-92" fill="none" stroke={newCable ? "#f4efe2" : "#6f6a74"} strokeWidth={2.6} />
    {newCable && [-170, -150, -130].map((y, i) => <path key={i} d={`M ${112 + i * 1.5},${y} l 8,-3`} stroke={C.rose} strokeWidth={4} strokeLinecap="round" />)}
    {/* bell on the handle */}
    {bell ? (
      <g transform={`translate(52,-205) scale(${0.62 * bellScale})`}>
        <Bell ring={ring} dust={dust} shine={false} />
      </g>
    ) : (
      <g><circle cx={52} cy={-203} r={4} fill="#8d8a93" stroke={INK} strokeWidth={2} /><circle cx={60} cy={-203} r={4} fill="#8d8a93" stroke={INK} strokeWidth={2} /></g>
    )}
    {/* saddle */}
    <path d="M -50,-176 Q -10,-190 22,-170 Q 8,-160 -46,-160 Z" fill="#3a2b2f" {...st} />
    <path d="M -2,-168 L -14,-134" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    {/* carrier rack (rear) */}
    <path d="M -178,-116 L -70,-116 M -150,-116 L -128,-80 M -92,-116 L -112,-78" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
    <path d="M -178,-116 L -70,-116" stroke="#8d8a93" strokeWidth={3} />
    {/* pedals & chainwheel */}
    <circle cx={0} cy={-68} r={22} fill="none" stroke={INK} strokeWidth={5} />
    <path d="M 0,-68 L 12,-38 M 0,-68 L -12,-98" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <rect x={2} y={-36} width={22} height={7} rx={3} fill={INK} />
    <circle cx={112} cy={-68} r={4} fill="#fff" opacity={0.0} />
    <path d="M 40,-8 L 112,-8" stroke="none" />
  </g>
);

/** Shiny red motorcycle (the imagined ₹25,000 bike). ≈ 2 m long. */
export const Motorbike: React.FC<{ shine?: number }> = ({ shine = 0 }) => (
  <g>
    <ellipse cx={0} cy={4} rx={210} ry={10} fill={C.shadow} />
    {[-128, 128].map((x) => (
      <g key={x} transform={`translate(${x},-62)`}>
        <circle r={62} fill="#2a2230" {...st} strokeWidth={5} />
        <circle r={36} fill="#b9b4c0" {...st} />
        {Array.from({ length: 8 }).map((_, i) => <line key={i} x1={0} y1={0} x2={Math.cos(i * 0.785) * 34} y2={Math.sin(i * 0.785) * 34} stroke={INK} strokeWidth={2} />)}
        <circle r={7} fill={INK} />
      </g>
    ))}
    <path d="M -128,-62 L -40,-60 L 20,-110 L 128,-62" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M -70,-96 L 26,-96 Q 78,-96 96,-136 L 100,-168 L -76,-150 Z" fill="#d9503f" {...st} />
    <path d="M -70,-96 L 26,-96 Q 70,-98 80,-120 L -60,-112 Z" fill="#a73a2e" opacity={0.5} />
    <path d="M -100,-146 Q -40,-176 20,-150 L 14,-130 L -90,-128 Z" fill="#2a2230" {...st} />
    <path d="M -90,-156 L -150,-150" stroke={INK} strokeWidth={9} strokeLinecap="round" />
    <path d="M 96,-168 L 118,-212 L 168,-204 M 118,-212 L 100,-218" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
    <ellipse cx={152} cy={-168} rx={22} ry={18} fill="#fff3c0" {...st} />
    <path d="M -20,-58 L -150,-44 L -168,-58 L -30,-80 Z" fill="#b9b4c0" {...st} />
    <rect x={-40} y={-98} width={70} height={36} rx={10} fill="#8d8a93" {...st} />
    {shine > 0 && (
      <g opacity={shine} stroke="#fff" strokeWidth={4} strokeLinecap="round">
        <path d="M 40,-190 l 0,-24 M 28,-202 l 24,0" />
        <path d="M -60,-180 l 0,-16 M -68,-188 l 16,0" />
      </g>
    )}
  </g>
);

export const Cup: React.FC<{ steam?: number; f?: number; fill?: number }> = ({ steam = 1, f = 0, fill = 1 }) => (
  <g>
    <ellipse cx={0} cy={2} rx={24} ry={6} fill="#efe6d2" {...st} strokeWidth={3} />
    <path d="M -17,-30 L 17,-30 L 14,-2 L -14,-2 Z" fill="#fff6e3" {...st} strokeWidth={3} />
    <path d={`M -16,${-30 + (1 - fill) * 16} L 16,${-30 + (1 - fill) * 16} L 14,-2 L -14,-2 Z`} fill="#c98b4e" opacity={0.95} />
    <path d="M 17,-24 Q 30,-22 26,-12 Q 22,-6 15,-8" fill="none" stroke={INK} strokeWidth={3} />
    {steam > 0 &&
      [0, 1].map((k) => {
        const t = ((f * 0.03 + k * 0.5) % 1);
        return <path key={k} d={`M ${-6 + k * 12},${-34 - t * 30} q 6,-8 0,-16 q -6,-8 0,-16`} stroke="#fff" strokeWidth={3.5} fill="none" opacity={(1 - t) * 0.8 * steam} strokeLinecap="round" />;
      })}
  </g>
);

export const Lantern: React.FC<{ f?: number; glow?: boolean }> = ({ f = 0, glow = true }) => {
  const fl = 0.9 + Math.sin(f / 5) * 0.05 + Math.sin(f / 2.3) * 0.03;
  return (
    <g>
      {glow && <circle cy={-60} r={130 * fl} fill={C.lamp} opacity={0.2} />}
      <ellipse cx={0} cy={2} rx={24} ry={6} fill={C.shadow} />
      <rect x={-20} y={-18} width={40} height={16} rx={4} fill="#6f6a74" {...st} strokeWidth={3} />
      <path d="M -17,-18 L -17,-80 Q 0,-92 17,-80 L 17,-18 Z" fill="#ffe3a6" {...st} strokeWidth={3} />
      <ellipse cx={0} cy={-44} rx={6 * fl} ry={14 * fl} fill="#ffa43a" />
      <path d="M -20,-82 L 20,-82 L 12,-100 L -12,-100 Z" fill="#6f6a74" {...st} strokeWidth={3} />
      <path d="M -14,-98 Q 0,-128 14,-98" fill="none" stroke={INK} strokeWidth={4} />
    </g>
  );
};

export const Chowki: React.FC<{ w?: number }> = ({ w = 320 }) => (
  <g>
    <ellipse cx={0} cy={4} rx={w / 2 + 14} ry={9} fill={C.shadow} />
    {[-w / 2 + 14, w / 2 - 14].map((x) => <rect key={x} x={x - 8} y={-100} width={16} height={100} rx={4} fill="#7a4d2e" {...st} />)}
    <rect x={-w / 2} y={-122} width={w} height={26} rx={6} fill="#a8693d" {...st} />
    <path d={`M ${-w / 2 + 10},-122 l 0,-12 q ${w / 2 - 10},-8 ${w - 20},0 l 0,12 Z`} fill="#e2c88a" {...st} strokeWidth={3} />
    <path d={`M ${-w / 2 + 20},-132 H ${w / 2 - 20} M ${-w / 2 + 20},-127 H ${w / 2 - 20}`} stroke={INK} strokeWidth={1.8} opacity={0.35} />
  </g>
);

export const Stool: React.FC<{ h?: number }> = ({ h = 90 }) => (
  <g>
    <ellipse cx={0} cy={3} rx={46} ry={8} fill={C.shadow} />
    <path d={`M -34,${-h} L -42,0 M 34,${-h} L 42,0`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
    <path d={`M -34,${-h} L -42,0 M 34,${-h} L 42,0`} stroke="#a8693d" strokeWidth={4} strokeLinecap="round" />
    <ellipse cx={0} cy={-h} rx={46} ry={11} fill="#c98b4e" {...st} />
    <path d={`M -36,${-h + 4} Q 0,${-h + 14} 36,${-h + 4}`} fill="none" stroke={INK} strokeWidth={2} opacity={0.35} />
  </g>
);

export const Table: React.FC<{ w?: number; h?: number }> = ({ w = 220, h = 140 }) => (
  <g>
    <ellipse cx={0} cy={4} rx={w / 2 + 10} ry={9} fill={C.shadow} />
    {[-w / 2 + 14, w / 2 - 14].map((x) => <rect key={x} x={x - 7} y={-h} width={14} height={h} rx={3} fill="#7a4d2e" {...st} />)}
    <rect x={-w / 2} y={-h - 16} width={w} height={20} rx={5} fill="#b97a47" {...st} />
  </g>
);

export const Plate: React.FC<{ rice?: number }> = ({ rice = 1 }) => (
  <g>
    <ellipse cx={0} cy={0} rx={34} ry={9} fill="#e8e2d6" {...st} strokeWidth={3} />
    {rice > 0 && <path d={`M -22,-2 Q -18,${-16 * rice} 0,${-18 * rice} Q 18,${-16 * rice} 22,-2 Z`} fill="#fffaf0" {...st} strokeWidth={3} />}
    <path d="M 24,-1 q 14,-8 20,0" stroke="#d9a431" strokeWidth={6} fill="none" strokeLinecap="round" opacity={rice > 0 ? 1 : 0} />
  </g>
);

export const Ledger: React.FC<{ open?: boolean }> = ({ open = true }) => (
  <g>
    {open ? (
      <>
        <path d="M -34,-4 L 0,-10 L 34,-4 L 34,-46 L 0,-52 L -34,-46 Z" fill="#fffaf0" {...st} strokeWidth={3} />
        <path d="M 0,-10 L 0,-52" stroke={INK} strokeWidth={3} />
        {[-38, -30, -22, -14].map((y) => <g key={y}><path d={`M -28,${y - 8} L -6,${y - 6}`} stroke={INK} strokeWidth={1.8} opacity={0.5} /><path d={`M 6,${y - 6} L 28,${y - 8}`} stroke={INK} strokeWidth={1.8} opacity={0.5} /></g>)}
      </>
    ) : (
      <>
        <rect x={-26} y={-46} width={52} height={44} rx={4} fill="#a73a2e" {...st} strokeWidth={3} />
        <rect x={-18} y={-38} width={36} height={14} fill="#fffaf0" {...st} strokeWidth={2} />
      </>
    )}
  </g>
);

export const Phone: React.FC<{ lit?: number }> = ({ lit = 0 }) => (
  <g>
    <rect x={-11} y={-36} width={22} height={40} rx={5} fill="#2a2230" {...st} strokeWidth={3} />
    <rect x={-8} y={-32} width={16} height={28} rx={2} fill={lit > 0 ? "#bfe6ff" : "#3d3548"} />
  </g>
);

export const Sack: React.FC = () => (
  <g>
    <path d="M -32,0 L -36,-84 Q -20,-96 0,-90 Q 20,-96 36,-84 L 32,0 Z" fill="#e9dfc4" {...st} />
    <path d="M -34,-70 Q 0,-62 34,-70" stroke={INK} strokeWidth={2.5} fill="none" opacity={0.5} />
    <rect x={-22} y={-62} width={44} height={26} rx={3} fill="#d9503f" opacity={0.9} />
    <path d="M -14,-54 h 28 M -14,-46 h 20" stroke="#fff3df" strokeWidth={3} strokeLinecap="round" />
  </g>
);

export const Umbrella: React.FC<{ open?: boolean }> = () => (
  <g>
    <path d="M 0,-20 L 0,-170" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <path d="M -110,-150 Q 0,-250 110,-150 Q 74,-166 55,-150 Q 28,-168 0,-150 Q -28,-168 -55,-150 Q -74,-166 -110,-150 Z" fill="#33283b" {...st} />
    <path d="M 0,-196 L 0,-150 M -52,-188 L -30,-152 M 52,-188 L 30,-152" stroke="#fff" strokeWidth={2.4} opacity={0.18} />
  </g>
);

export const Bananas: React.FC = () => (
  <g>
    {[-14, -5, 5, 14].map((x, i) => (
      <path key={i} d={`M ${x - 4},-4 Q ${x - 22 + i * 3},34 ${x + 6},58`} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
    ))}
    {[-14, -5, 5, 14].map((x, i) => (
      <path key={i} d={`M ${x - 4},-4 Q ${x - 22 + i * 3},34 ${x + 6},58`} fill="none" stroke="#f2cf4a" strokeWidth={8} strokeLinecap="round" />
    ))}
    <path d="M -16,-8 L 14,-8" stroke="#6b8f3c" strokeWidth={8} strokeLinecap="round" />
  </g>
);

export const SareeBag: React.FC = () => (
  <g>
    <rect x={-22} y={-8} width={44} height={46} rx={6} fill="#f3e6c4" {...st} strokeWidth={3} />
    <path d="M -22,8 H 22 M 0,-8 V 38" stroke="#d9503f" strokeWidth={4} />
    <path d="M -22,16 L 22,34" stroke="#a14f63" strokeWidth={3} opacity={0.6} />
  </g>
);

export const Wrench: React.FC = () => (
  <g>
    <path d="M 0,0 L 0,-70" stroke={INK} strokeWidth={14} strokeLinecap="round" />
    <path d="M 0,0 L 0,-70" stroke="#b9b4c0" strokeWidth={7} strokeLinecap="round" />
    <path d="M -12,-70 Q -16,-92 0,-92 Q 16,-92 12,-70 L 5,-76 L 0,-70 L -5,-76 Z" fill="#b9b4c0" {...st} strokeWidth={3} />
  </g>
);

export const Coin: React.FC = () => (
  <g>
    <circle r={13} fill="#e8c34a" {...st} strokeWidth={3} />
    <circle r={8} fill="none" stroke={INK} strokeWidth={1.8} opacity={0.4} />
  </g>
);

export const Note: React.FC<{ c?: string }> = ({ c = "#8dbf7a" }) => (
  <g>
    <rect x={-26} y={-12} width={52} height={24} rx={3} fill={c} {...st} strokeWidth={3} />
    <circle r={6} fill="#fff" opacity={0.45} />
  </g>
);

export const Heart: React.FC<{ crack?: number; s?: number; color?: string }> = ({ crack = 0, s = 1, color = C.rose }) => (
  <g transform={`scale(${s})`}>
    <path d="M 0,34 C -52,-4 -34,-48 0,-24 C 34,-48 52,-4 0,34 Z" fill={color} {...st} />
    <path d="M -30,-30 Q -40,-16 -30,-4" stroke="#fff" strokeWidth={4} fill="none" opacity={0.4} strokeLinecap="round" />
    {crack > 0 && <path d={`M 4,-22 L -8,-8 L 6,2 L -6,${10 + crack * 20}`} stroke={INK} strokeWidth={4 + crack * 2} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={crack} />}
  </g>
);

export const Hen: React.FC<{ f: number; seed?: number }> = ({ f, seed = 0 }) => {
  const peck = Math.max(0, Math.sin((f + seed * 17) / 9)) * 14;
  return (
    <g>
      <ellipse cy={3} rx={30} ry={6} fill={C.shadow} />
      <path d="M 8,-26 L 36,-52 L 40,-26 Z" fill="#b5532c" {...st} strokeWidth={3} />
      <ellipse cx={0} cy={-26} rx={30} ry={22} fill="#e7d3b0" {...st} strokeWidth={3} />
      <g transform={`rotate(${peck},-22,-40)`}>
        <circle cx={-26} cy={-44} r={11} fill="#e7d3b0" {...st} strokeWidth={3} />
        <path d="M -36,-44 L -46,-40 L -36,-39 Z" fill="#e8a83b" stroke={INK} strokeWidth={2} />
        <path d="M -28,-56 q 3,-8 7,0" fill="#d9503f" stroke={INK} strokeWidth={2} />
      </g>
      <path d="M -6,-4 v 6 M 8,-4 v 6" stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** Dandi-palla (hand scale) used in the bazaar / metaphor shots. tilt: -1 left heavy … +1 right heavy */
export const Scale: React.FC<{ tilt: number; left?: React.ReactNode; right?: React.ReactNode }> = ({ tilt, left, right }) => {
  const a = tilt * 16;
  const arm = 230;
  const lx = -Math.cos((a * Math.PI) / 180) * arm;
  const ly = -Math.sin((a * Math.PI) / 180) * arm;
  return (
    <g>
      <rect x={-8} y={-360} width={16} height={360} rx={5} fill="#7a4d2e" {...st} />
      <rect x={-60} y={-8} width={120} height={14} rx={5} fill="#7a4d2e" {...st} />
      <g transform={`translate(0,-340) rotate(${a})`}>
        <path d={`M ${-arm},0 L ${arm},0`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <path d={`M ${-arm},0 L ${arm},0`} stroke="#b97a47" strokeWidth={7} strokeLinecap="round" />
        <circle r={12} fill={BRASS} {...st} />
      </g>
      {[
        { x: lx, y: ly, c: left },
        { x: -lx, y: -ly, c: right },
      ].map((p, i) => (
        <g key={i} transform={`translate(${p.x},${-340 + p.y})`}>
          <path d="M 0,0 L -90,160 M 0,0 L 90,160" stroke={INK} strokeWidth={4} fill="none" />
          <path d="M -110,160 Q 0,208 110,160 Z" fill={BRASS} {...st} />
          <g transform="translate(0,158)">{p.c}</g>
        </g>
      ))}
    </g>
  );
};

export const MedBox: React.FC = () => (
  <g>
    <rect x={-40} y={-44} width={80} height={44} rx={6} fill="#f4efe2" {...st} />
    <rect x={-40} y={-44} width={80} height={14} rx={5} fill="#d9503f" {...st} />
    <path d="M -4,-26 h 8 M 0,-30 v 8" stroke="#fff" strokeWidth={4} />
    {[-24, -8, 8, 24].map((x, i) => <rect key={x} x={x - 6} y={-24} width={12} height={20} rx={3} fill={i === 2 ? "#fffaf0" : "#e8a83b"} stroke={INK} strokeWidth={2} />)}
  </g>
);

export const Thought: React.FC<{ w?: number; h?: number; children?: React.ReactNode; pop?: number; tailTo?: { x: number; y: number } }> = ({ w = 260, h = 190, children, pop = 1, tailTo }) => (
  <g transform={`scale(${0.4 + pop * 0.6})`} opacity={Math.min(1, pop * 1.5)}>
    {tailTo && [0.25, 0.55, 0.8].map((t, i) => <circle key={i} cx={tailTo.x * t} cy={tailTo.y * t + (h / 2) * (1 - t)} r={7 + i * 6} fill={C.paper} {...st} strokeWidth={4} />)}
    <ellipse rx={w / 2} ry={h / 2} fill={C.paper} {...st} strokeWidth={5} />
    {[[-0.38, -0.3], [0.4, -0.28], [-0.42, 0.28], [0.38, 0.32], [0, -0.46], [0, 0.46]].map(([x, y], i) => <circle key={i} cx={x * w} cy={y * h} r={w * 0.15} fill={C.paper} {...st} strokeWidth={5} />)}
    <ellipse rx={w / 2 - 3} ry={h / 2 - 3} fill={C.paper} />
    {children}
  </g>
);
