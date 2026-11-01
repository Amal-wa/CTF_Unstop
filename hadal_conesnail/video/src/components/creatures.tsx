import React from "react";
import { C, useT } from "../lib";

type CreatureProps = {
  x: number;
  y: number;
  s?: number; // scale (1 = 1000 px long)
  flip?: boolean; // face left
  rot?: number;
  lit?: boolean;
  opacity?: number;
  swim?: number; // tail beat speed
  id?: string;
  color?: string;
  belly?: string;
};

/** Shared flat-animal styling (style_notes §8): flat grey, fine vertical striation, lighter top rim, tiny dot eye. */
const Striation: React.FC<{ id: string }> = ({ id }) => (
  <pattern id={`str${id}`} width="7" height="10" patternUnits="userSpaceOnUse">
    <rect width="1.2" height="10" fill="#000" opacity="0.10" />
  </pattern>
);

// ---------- BULL SHARK: stocky, short blunt rounded snout, big first dorsal ----------
const BS_BODY =
  "M988,178 C990,135 955,106 905,98 C830,84 740,68 640,66 C520,66 390,98 270,138 C228,150 196,160 160,166 L160,204 C230,220 330,248 450,272 C590,298 760,292 860,262 C940,240 986,215 988,178 Z";
const BS_TOP = "M988,178 C990,135 955,106 905,98 C830,84 740,68 640,66 C520,66 390,98 270,138 C228,150 196,160 160,166";
const BS_TAIL = "M200,160 C150,140 105,95 58,40 C70,92 98,140 128,182 C108,215 92,245 78,268 C122,242 160,214 205,202 Z";
const BS_DORSAL = "M722,74 C682,20 636,-24 590,-42 C598,8 578,54 516,80 Z";
const BS_DORSAL2 = "M302,130 L266,92 L248,138 Z";
const BS_PEC = "M812,258 C772,312 708,352 640,374 C670,332 702,292 722,272 Z";
const BS_PELVIC = "M476,278 L420,322 L408,274 Z";
const BS_ANAL = "M306,240 L274,278 L256,232 Z";

export const BullShark: React.FC<CreatureProps & { mouthOpen?: number; eyeGlow?: boolean }> = ({
  x, y, s = 0.5, flip, rot = 0, lit, opacity = 1, swim = 1, id = "bs", color, belly, mouthOpen = 0,
}) => {
  const t = useT();
  const body = color ?? (lit ? C.bodyLit : C.body);
  const bel = belly ?? C.belly;
  const tail = Math.sin(t * 3.2 * swim) * 7;
  const pec = Math.sin(t * 1.6 * swim) * 3;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s}) translate(-560,-180)`} opacity={opacity}>
      <defs>
        <Striation id={id} />
        <clipPath id={`bc${id}`}>
          <path d={BS_BODY} />
        </clipPath>
        <linearGradient id={`bg${id}`} x1="0" y1="150" x2="0" y2="370" gradientUnits="userSpaceOnUse">
          <stop offset="0.22" stopColor={bel} stopOpacity="0" />
          <stop offset="0.42" stopColor={bel} stopOpacity="0.75" />
          <stop offset="1" stopColor={bel} stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id={`sh${id}`} x1="0" y1="40" x2="0" y2="370" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="0.5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.18" />
        </linearGradient>
      </defs>
      <g transform={`rotate(${tail} 200 182)`}>
        <path d={BS_TAIL} fill={body} />
      </g>
      <path d={BS_DORSAL2} fill={body} />
      <path d={BS_ANAL} fill={body} />
      <path d={BS_DORSAL} fill={body} />
      {(() => {
        const layer = (
          <>
            <path d={BS_BODY} fill={body} />
            <g clipPath={`url(#bc${id})`}>
              <rect x={140} y={150} width={880} height={220} fill={`url(#bg${id})`} />
              <rect x={140} y={40} width={880} height={330} fill={`url(#str${id})`} />
              <rect x={140} y={40} width={880} height={330} fill={`url(#sh${id})`} />
            </g>
            <path d={BS_TOP} fill="none" stroke={C.rim} strokeWidth={4} opacity={0.5} />
          </>
        );
        if (mouthOpen <= 0.001) return layer;
        // jaw anatomy: cut line from the hinge H (behind the eye, low) to F under the snout; lower jaw pivots on H
        const H = [842, 252], F = [964, 214];
        const ang = mouthOpen * 24;
        const r = (ang * Math.PI) / 180;
        const rot = (p: number[]) => [H[0] + (p[0] - H[0]) * Math.cos(r) - (p[1] - H[1]) * Math.sin(r), H[1] + (p[0] - H[0]) * Math.sin(r) + (p[1] - H[1]) * Math.cos(r)];
        const F2 = rot(F);
        const along = (P: number[], Q: number[], k: number) => [P[0] + (Q[0] - P[0]) * k, P[1] + (Q[1] - P[1]) * k];
        const tooth = (P: number[], Q: number[], k: number, size: number, dir: number, narrow = false) => {
          const [bx, by] = along(P, Q, k);
          const dx = Q[0] - P[0], dy = Q[1] - P[1], L = Math.hypot(dx, dy);
          const ux = dx / L, uy = dy / L; // along the jaw
          const nx = -uy * dir, ny = ux * dir; // into the gap
          const w = narrow ? size * 0.35 : size * 0.55;
          return `M${bx - ux * w},${by - uy * w} L${bx + nx * size - ux * size * 0.15},${by + ny * size - uy * size * 0.15} L${bx + ux * w},${by + uy * w} Z`;
        };
        const up = [0.1, 0.22, 0.34, 0.46, 0.58, 0.7, 0.81].map((k, i) => tooth(F, H, k, 17 - i * 1.3, -1)).join(" ");
        const lo = [0.14, 0.27, 0.4, 0.53, 0.66, 0.78].map((k, i) => tooth(F2, H, k, 15 - i * 1.2, 1, true)).join(" ");
        return (
          <>
            <defs>
              <clipPath id={`ju${id}`}><path d={`M-100,-300 L1300,-300 L1300,110 L${H[0]},${H[1]} L${H[0]},700 L-100,700 Z`} /></clipPath>
              <clipPath id={`jl${id}`}><path d={`M${H[0]},${H[1]} L1300,110 L1300,700 L${H[0]},700 Z`} /></clipPath>
            </defs>
            <path d={`M${H[0]},${H[1]} L${F[0] + 8},${F[1] - 3} Q${(F[0] + F2[0]) / 2 + 16},${(F[1] + F2[1]) / 2} ${F2[0] + 8},${F2[1] + 2} Z`} fill="#140D0E" />
            <path d={`M${H[0] + 10},${H[1] - 2} L${F[0]},${F[1]} L${F2[0]},${F2[1]} Z`} fill="#3A2628" opacity={0.55} />
            <g clipPath={`url(#ju${id})`}>{layer}</g>
            <g transform={`rotate(${ang} ${H[0]} ${H[1]})`}>
              <g clipPath={`url(#jl${id})`}>{layer}</g>
            </g>
            <path d={up} fill="#ECE8DE" />
            <path d={lo} fill="#DAD5CA" />
          </>
        );
      })()}
      <g transform={`rotate(${pec} 770 268)`}>
        <path d={BS_PEC} fill={body} />
        <path d={BS_PEC} fill="#000" opacity="0.18" />
      </g>
      <path d={BS_PELVIC} fill={body} opacity={0.95} />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${812 - i * 16},${146 + i * 2} C${804 - i * 16},${180} ${804 - i * 16},${214} ${810 - i * 16},${240 - i * 2}`} stroke="#000" strokeOpacity={0.22} strokeWidth={3} fill="none" />
      ))}
      {mouthOpen <= 0.001 && <path d="M966,222 C944,236 912,242 884,240" stroke="#000" strokeOpacity={0.3} strokeWidth={3} fill="none" />}
      <circle cx={908} cy={150} r={7} fill="#0A0C0D" />
      <circle cx={910} cy={148} r={2} fill="#fff" opacity={0.5} />
    </g>
  );
};

/** Bull shark seen from above (for maps/top-down scenes). Facing right, ~400 x 160 at s=1. */
export const SharkTop: React.FC<{ x: number; y: number; s?: number; rot?: number; color?: string; opacity?: number }> = ({ x, y, s = 1, rot = 0, color = C.body, opacity = 1 }) => {
  const t = useT();
  const w = Math.sin(t * 3 + x) * 6;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s}) translate(-200,-80)`} opacity={opacity}>
      <path d="M290,54 L236,4 L222,60 Z M290,106 L236,156 L222,100 Z" fill={color} />
      <g transform={`rotate(${w} 60 80)`}>
        <path d="M70,72 L0,58 L16,80 L0,102 L70,88 Z" fill={color} />
      </g>
      <path d="M400,80 C398,58 366,48 306,50 C210,54 120,68 50,76 L50,84 C120,92 210,106 306,110 C366,112 398,102 400,80 Z" fill={color} />
      <path d="M396,80 C390,64 360,58 300,58 C220,60 140,72 60,79" stroke={C.rim} strokeWidth={3} fill="none" opacity={0.4} />
    </g>
  );
};

// ---------- GREAT WHITE: slimmer, pointed conical snout, sharp white belly, lunate tail ----------
export const GreatWhite: React.FC<CreatureProps> = ({ x, y, s = 0.5, flip, rot = 0, opacity = 1, swim = 1, id = "gw", lit }) => {
  const t = useT();
  const tail = Math.sin(t * 2.6 * swim) * 6;
  const body = lit ? "#646B70" : "#4F565B";
  const BODY = "M1010,186 C990,164 950,146 880,134 C780,118 680,106 600,106 C480,106 350,134 250,160 C215,168 190,172 165,174 L165,194 C230,200 330,216 450,228 C600,240 760,236 880,218 C955,208 995,198 1010,186 Z";
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s}) translate(-560,-180)`} opacity={opacity}>
      <defs>
        <Striation id={id} />
        <clipPath id={`gc${id}`}><path d={BODY} /></clipPath>
      </defs>
      <g transform={`rotate(${tail} 195 184)`}>
        <path d="M205,172 C150,140 110,90 70,30 C88,90 110,140 140,182 C110,225 90,272 76,330 C120,280 160,230 205,198 Z" fill={body} />
      </g>
      <path d="M648,110 C616,58 586,22 548,4 C552,44 540,84 508,110 Z" fill={body} />
      <path d={BODY} fill={body} />
      <g clipPath={`url(#gc${id})`}>
        <path d="M1000,192 L930,200 L900,214 L860,206 L800,218 L700,214 L620,222 L520,210 L400,206 L300,196 L160,186 L160,260 L1010,260 Z" fill="#D7DADB" />
        <rect x={150} y={80} width={880} height={200} fill={`url(#str${id})`} />
      </g>
      <path d="M760,214 C730,262 690,300 640,322 C660,284 680,252 690,226 Z" fill={body} />
      <path d="M1010,186 C990,164 950,146 880,134 C780,118 680,106 600,106 C480,106 350,134 250,160" fill="none" stroke={C.rim} strokeWidth={4} opacity={0.45} />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${800 - i * 14},150 C${794 - i * 14},170 ${794 - i * 14},190 ${800 - i * 14},206`} stroke="#000" strokeOpacity={0.22} strokeWidth={3} fill="none" />
      ))}
      <circle cx={930} cy={160} r={6} fill="#050607" />
    </g>
  );
};

// ---------- GREAT HAMMERHEAD (side view): tall sickle dorsal, flat hammer blade at the front ----------
export const Hammerhead: React.FC<CreatureProps> = ({ x, y, s = 0.5, flip, opacity = 1, id = "hh", lit }) => {
  const t = useT();
  const tail = Math.sin(t * 2.6) * 6;
  const body = lit ? "#6A7075" : "#565C61";
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s}) translate(-560,-180)`} opacity={opacity}>
      <g transform={`rotate(${tail} 190 182)`}>
        <path d="M205,170 C150,130 110,70 64,10 C80,80 104,140 140,180 C116,214 104,240 96,262 C130,236 166,210 205,196 Z" fill={body} />
      </g>
      <path d="M676,110 C640,40 610,-40 560,-80 C574,-10 566,60 520,114 Z" fill={body} />
      <path d="M960,176 C940,150 900,136 840,128 C760,116 680,108 600,108 C480,108 350,136 250,160 C215,168 190,172 165,174 L165,194 C230,200 330,216 450,226 C600,236 760,232 860,214 C920,204 950,194 960,176 Z" fill={body} />
      <rect x={942} y={140} width={34} height={78} rx={14} fill={body} />
      <path d="M960,190 L940,200 L880,206 L800,214 L700,212 L560,218 L420,210 L300,198 L170,186 L170,196 C230,200 330,216 450,226 C600,236 760,232 860,214 C920,204 950,194 960,176 Z" fill="#B9BDBF" />
      <path d="M770,214 C740,262 700,296 650,316 C670,280 690,248 700,224 Z" fill={body} />
      <circle cx={962} cy={154} r={5} fill="#050607" />
      <path d="M960,176 C940,150 900,136 840,128 C760,116 680,108 600,108 C480,108 350,136 250,160" fill="none" stroke={C.rim} strokeWidth={4} opacity={0.4} />
    </g>
  );
};

/** Small generic fish, side view facing right, ~120 px at s=1. */
export const Fish: React.FC<{ x: number; y: number; s?: number; flip?: boolean; color?: string; rot?: number; opacity?: number }> = ({ x, y, s = 1, flip, color = "#9AA3A6", rot = 0, opacity = 1 }) => {
  const t = useT();
  const w = Math.sin(t * 9 + x * 0.1) * 10;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s})`} opacity={opacity}>
      <g transform={`rotate(${w} -40 0)`}>
        <path d="M-38,0 L-70,-22 L-62,0 L-70,22 Z" fill={color} />
      </g>
      <path d="M60,0 C50,-22 10,-30 -20,-22 C-34,-16 -42,-6 -44,0 C-42,6 -34,16 -20,22 C10,30 50,22 60,0 Z" fill={color} />
      <path d="M10,-26 L-10,-38 L-18,-22 Z" fill={color} />
      <circle cx={40} cy={-4} r={4} fill="#0A0C0D" />
    </g>
  );
};

/**
 * SWIMMER ("YOU"), cross-section view: head above the waterline, arms sculling at the surface,
 * legs dangling below. Flat, no face detail; cyan cap = HADAL accent (replaces the reference diver's yellow fins).
 * Origin (x,y) = the waterline at the swimmer's neck. s=1 → ~520 px tall.
 */
export const Swimmer: React.FC<{ x: number; y: number; s?: number; kick?: number; jolt?: number; frozen?: boolean; legsOnly?: boolean; opacity?: number; thrash?: number; skin?: string; suit?: string; cap?: string; shrug?: number }> = ({
  x, y, s = 1, kick = 1, jolt = 0, frozen, legsOnly, opacity = 1, thrash = 0, shrug = 0, skin = C.skin, suit = C.suit, cap = C.accent,
}) => {
  const t = useT();
  const k = frozen ? 0 : kick;
  const a1 = Math.sin(t * 2.2) * 10 * k + Math.sin(t * 14) * 25 * thrash;
  const a2 = Math.sin(t * 2.2 + 1.8) * 10 * k + Math.sin(t * 13 + 1) * 25 * thrash;
  const scull = Math.sin(t * 2.4) * 8 * (frozen ? 0 : 1) + Math.sin(t * 15) * 20 * thrash;
  const bob = Math.sin(t * 1.3) * 3 * (frozen ? 0 : 1);
  const legStroke = 30;
  const leg = (hx: number, base: number, ang: number, knee: number, j: number) => {
    const r = ((base + ang) * Math.PI) / 180;
    const kx = hx + Math.sin(r) * 120;
    const ky = 250 + Math.cos(r) * 120;
    const r2 = r - ((knee + j) * Math.PI) / 180;
    const fx = kx + Math.sin(r2) * 125;
    const fy = ky + Math.cos(r2) * 125;
    return (
      <g>
        <path d={`M${hx},250 L${kx},${ky} L${fx},${fy}`} stroke={skin} strokeWidth={legStroke} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={`M${fx},${fy} L${fx + Math.cos(r2) * 26},${fy - Math.sin(r2) * 4 + 6}`} stroke={skin} strokeWidth={18} strokeLinecap="round" />
      </g>
    );
  };
  return (
    <g transform={`translate(${x},${y + bob}) scale(${s}) translate(-100,-78)`} opacity={opacity}>
      {/* legs */}
      {leg(82, 8, a1, -28, jolt * 40)}
      {leg(118, -10, a2, -22, 0)}
      {!legsOnly && (
        <>
          {/* shorts */}
          <path d="M60,212 L140,212 L146,276 L104,276 L100,250 L96,276 L54,276 Z" fill={suit} />
          {/* torso */}
          <rect x={58} y={88} width={84} height={150} rx={30} fill={suit} />
          <rect x={64} y={140} width={72} height={6} rx={3} fill={cap} opacity={0.55} />
          {/* arms sculling at the surface */}
          <path d={shrug ? `M66,${110 - shrug * 14} L20,${150 - shrug * 10} L-40,${110 - shrug * 50}` : `M66,110 L-10,${118 + scull} L-70,${108 - scull * 0.5}`} stroke={skin} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d={shrug ? `M134,${110 - shrug * 14} L180,${150 - shrug * 10} L240,${110 - shrug * 50}` : `M134,110 L210,${118 - scull} L270,${108 + scull * 0.5}`} stroke={skin} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* neck + head */}
          <rect x={88} y={56} width={24} height={40} fill={skin} />
          <circle cx={100} cy={40} r={32} fill={skin} />
          <path d="M68,38 C68,10 86,2 100,2 C114,2 132,10 132,38 Z" fill={cap} />
          <path d="M66,40 L134,40" stroke="#0FB8B4" strokeWidth={4} />
        </>
      )}
    </g>
  );
};

/** translucent water layer drawn over submerged parts */
export const WaterTint: React.FC<{ y: number; color?: string; opacity?: number }> = ({ y, color = C.riverMid, opacity = 0.35 }) => (
  <rect x={-200} y={y + 6} width={2400} height={1400} fill={color} opacity={opacity} />
);
