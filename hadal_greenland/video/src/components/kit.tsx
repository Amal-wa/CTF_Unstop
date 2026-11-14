import React from "react";
import { AbsoluteFill } from "remotion";
import { C, clamp, easeInOut, FONT, prog, rnd, Svg, useT, W } from "../lib";
import { Water } from "./bg";
import { GEO } from "../geo";

// ------------------------------------------------------------------ Arabic SVG text (no letter-spacing: keeps letters joined)
export const T: React.FC<{ x: number; y: number; size?: number; color?: string; anchor?: "start" | "middle" | "end"; cap?: boolean; opacity?: number; children: React.ReactNode }> = ({
  x, y, size = 40, color = C.white, anchor = "middle", cap, opacity = 1, children,
}) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={cap ? FONT.cap : FONT.head} fontWeight={cap ? 700 : 900} fontSize={size} fill={color} opacity={opacity} direction="rtl">
    {children}
  </text>
);

// ------------------------------------------------------------------ backgrounds
export const Deep: React.FC<React.PropsWithChildren<{ rays?: boolean; dim?: number; kind?: "deep" | "black" | "ocean" }>> = ({ children, rays = true, dim = 0, kind = "deep" }) => (
  <>
    <Water kind={kind} rays={rays} dim={dim} />
    <Svg>{children}</Svg>
  </>
);
/** dark data board (HUD-ish black-teal) */
export const Board: React.FC<React.PropsWithChildren> = ({ children }) => (
  <>
    <Water kind="black" rays={false} />
    <Svg>{children}</Svg>
  </>
);

// ------------------------------------------------------------------ people (flat, no face detail; skin/suit palette)
/** Person lying on the ground, head to the right, length L px (≈ 1.8 m). */
export const LyingMan: React.FC<{ x: number; y: number; L?: number; opacity?: number; tint?: string }> = ({ x, y, L = 300, opacity = 1, tint }) => {
  const k = L / 300;
  const suit = tint ?? C.suit;
  return (
    <g transform={`translate(${x},${y}) scale(${k})`} opacity={opacity}>
      <rect x={0} y={-22} width={120} height={20} rx={10} fill={suit} />
      <rect x={0} y={-4} width={120} height={20} rx={10} fill={suit} opacity={0.85} />
      <rect x={110} y={-30} width={130} height={52} rx={22} fill={suit} />
      <rect x={130} y={-40} width={90} height={14} rx={7} fill={C.skin} />
      <circle cx={268} cy={-6} r={28} fill={C.skin} />
      <rect x={-8} y={-26} width={16} height={46} rx={7} fill="#2B2B2B" />
    </g>
  );
};
/** Walking person seen from the side (YOU), optional phone. ~200 px tall at s=1, origin = feet. */
export const Walker: React.FC<{ x: number; y: number; s?: number; phone?: boolean; speed?: number; old?: boolean; flip?: boolean; opacity?: number }> = ({ x, y, s = 1, phone, speed = 1, old, flip, opacity = 1 }) => {
  const t = useT();
  const ph = t * 5 * speed;
  const a = Math.sin(ph) * 22 * Math.min(1, speed * 2);
  const suit = old ? "#5A4A5E" : C.suit;
  const leg = (ang: number) => (
    <path d={`M0,-90 L${Math.sin((ang * Math.PI) / 180) * 90},0`} stroke={old ? "#3A3340" : "#151E24"} strokeWidth={22} strokeLinecap="round" />
  );
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`} opacity={opacity}>
      {leg(a)}
      {leg(-a)}
      <rect x={-26} y={old ? -180 : -190} width={52} height={old ? 100 : 108} rx={22} fill={suit} transform={old ? "rotate(12 0 -90)" : ""} />
      <circle cx={old ? 22 : 4} cy={old ? -196 : -218} r={26} fill={C.skin} />
      {old && <circle cx={6} cy={-220} r={13} fill="#C9C4BC" />}
      {old && <path d="M40,-120 L58,0" stroke="#7A5A3A" strokeWidth={7} strokeLinecap="round" />}
      {phone ? (
        <>
          <path d="M10,-160 L34,-150 L40,-178" stroke={C.skin} strokeWidth={14} strokeLinecap="round" fill="none" />
          <rect x={34} y={-200} width={16} height={28} rx={3} fill="#0E1418" stroke={C.accent} strokeWidth={2} />
        </>
      ) : (
        <path d={`M0,-160 L${Math.sin(ph + Math.PI) * 22},-100`} stroke={C.skin} strokeWidth={14} strokeLinecap="round" />
      )}
    </g>
  );
};

/** Scuba diver, side view, facing right, ~420 px long at s=1, origin = torso centre. */
export const Diver: React.FC<{ x: number; y: number; s?: number; flip?: boolean; rot?: number; kick?: number; opacity?: number; you?: boolean; tint?: string }> = ({
  x, y, s = 1, flip, rot = 0, kick = 1, opacity = 1, you = true, tint,
}) => {
  const t = useT();
  const k1 = Math.sin(t * 2.4) * 14 * kick, k2 = Math.sin(t * 2.4 + Math.PI) * 14 * kick;
  const suit = tint ?? C.suit;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s})`} opacity={opacity}>
      {/* legs + fins */}
      {[k1, k2].map((k, i) => (
        <g key={i} transform={`rotate(${k} -70 ${i ? 8 : -6})`}>
          <path d={`M-70,${i ? 8 : -6} L-200,${i ? 18 : 0}`} stroke={suit} strokeWidth={30} strokeLinecap="round" />
          <path d={`M-196,${i ? 6 : -12} L-276,${i ? -6 : -26} L-280,${i ? 34 : 16} L-196,${i ? 32 : 14} Z`} fill={i ? "#2E3B44" : "#3A4A54"} />
        </g>
      ))}
      {/* tank */}
      <rect x={-70} y={-62} width={150} height={34} rx={16} fill="#8E979B" />
      <rect x={70} y={-58} width={14} height={26} rx={4} fill="#5E676C" />
      {/* torso */}
      <rect x={-90} y={-34} width={200} height={62} rx={28} fill={suit} />
      {you && <rect x={-40} y={-4} width={110} height={7} rx={3} fill={C.accent} opacity={0.8} />}
      {/* arm */}
      <path d="M70,0 L130,30 L180,22" stroke={suit} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx={186} cy={22} r={12} fill={C.skin} />
      {/* head + hood + mask */}
      <circle cx={146} cy={-12} r={34} fill={suit} />
      <rect x={150} y={-30} width={36} height={26} rx={8} fill="#1B2A33" stroke="#9AA3A6" strokeWidth={4} />
      <path d="M176,0 C190,8 196,22 186,34" stroke="#2A2F33" strokeWidth={8} fill="none" />
      <path d="M84,-58 C110,-80 140,-56 150,-40" stroke="#2A2F33" strokeWidth={6} fill="none" />
    </g>
  );
};

/** rising bubbles from (x,y) */
export const Bubbles: React.FC<{ x: number; y: number; n?: number; rate?: number; h?: number; seed?: number }> = ({ x, y, n = 8, rate = 1, h = 260, seed = 1 }) => {
  const t = useT();
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const p = (t * 0.6 * rate + i / n + rnd(i + seed) * 0.3) % 1;
        return <circle key={i} cx={x + Math.sin(t * 3 + i) * 8 + (rnd(i * 3 + seed) - 0.5) * 20} cy={y - p * h} r={3 + rnd(i + 7) * 6} fill="none" stroke="#CFE6EE" strokeWidth={2} opacity={(1 - p) * 0.7} />;
      })}
    </g>
  );
};

// ------------------------------------------------------------------ animals / objects (flat icons)
export const Reindeer: React.FC<{ x: number; y: number; s?: number; color?: string; opacity?: number }> = ({ x, y, s = 1, color = "#6E6156", opacity = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={opacity}>
    <path d="M-120,-30 C-110,-60 -20,-66 50,-58 C70,-56 80,-70 92,-92 L112,-96 C126,-86 132,-74 128,-64 C120,-58 108,-62 100,-56 C94,-40 92,-20 84,-4 L90,90 L76,90 L68,6 C30,14 -30,14 -84,4 L-92,90 L-106,90 L-108,-4 C-122,-10 -126,-20 -120,-30 Z" fill={color} />
    <path d="M100,-94 C90,-130 70,-150 50,-160 M88,-122 C100,-140 104,-150 100,-166 M112,-96 C124,-130 140,-146 160,-152 M126,-126 C140,-128 150,-140 150,-150" stroke="#B7A58C" strokeWidth={7} strokeLinecap="round" fill="none" />
  </g>
);
export const BearLeg: React.FC<{ x: number; y: number; s?: number; opacity?: number; rot?: number }> = ({ x, y, s = 1, opacity = 1, rot = -10 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={opacity}>
    <path d="M-40,-110 C-10,-124 30,-120 46,-100 L52,40 C54,70 40,86 10,88 L-60,88 C-80,86 -84,66 -66,58 L-44,48 Z" fill="#E4E0D3" />
    <path d="M-40,-110 C-10,-124 30,-120 46,-100" stroke="#B9B2A2" strokeWidth={6} fill="none" />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-62 + i * 14},86 l-4,12`} stroke="#2A2A2A" strokeWidth={5} strokeLinecap="round" />)}
  </g>
);
export const Phone: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-40} y={-74} width={80} height={148} rx={12} fill="#0E1418" stroke="#5E676C" strokeWidth={4} />
    <rect x={-32} y={-62} width={64} height={116} rx={4} fill="#1C2A31" />
  </g>
);
/** satellite / acoustic tag pinned near the dorsal fin */
export const TagDevice: React.FC<{ x: number; y: number; s?: number; blink?: boolean }> = ({ x, y, s = 1, blink = true }) => {
  const t = useT();
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M0,0 L0,-30" stroke="#8E979B" strokeWidth={3} />
      <rect x={-14} y={-70} width={28} height={44} rx={8} fill="#C9CDCF" />
      <path d="M0,-70 L6,-110" stroke="#C9CDCF" strokeWidth={3} />
      <circle cx={0} cy={-48} r={5} fill={C.accent} opacity={blink ? 0.4 + 0.6 * (Math.sin(t * 6) > 0 ? 1 : 0) : 1} />
    </g>
  );
};
export const Ship: React.FC<{ x: number; y: number; s?: number; flip?: boolean; old?: boolean }> = ({ x, y, s = 1, flip, old }) => {
  const t = useT();
  return (
    <g transform={`translate(${x},${y + Math.sin(t * 1.4) * 4}) rotate(${Math.sin(t * 1.1) * 1.5}) scale(${flip ? -s : s},${s})`}>
      <path d="M-260,-10 L260,-10 L220,60 L-230,60 Z" fill={old ? "#4A3A2C" : "#2E3B44"} />
      <rect x={-140} y={-80} width={160} height={70} fill={old ? "#6A5440" : "#5E676C"} />
      <rect x={60} y={-40} width={110} height={30} fill={old ? "#6A5440" : "#4A555B"} />
      {old ? <path d="M-60,-80 L-60,-200 M-60,-190 L40,-110" stroke="#3A2E22" strokeWidth={8} /> : <path d="M140,-40 L200,-150 M200,-150 L240,-20" stroke="#3A464E" strokeWidth={6} />}
      <path d="M200,-150 L200,40" stroke="#9AA3A6" strokeWidth={2} opacity={0.6} />
    </g>
  );
};
export const OilLamp: React.FC<{ x: number; y: number; s?: number; lit?: number }> = ({ x, y, s = 1, lit = 1 }) => {
  const t = useT();
  const fl = 1 + Math.sin(t * 13) * 0.06 + Math.sin(t * 7) * 0.05;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {lit > 0 && <circle cx={0} cy={-120} r={160 * fl} fill="#F2B45A" opacity={0.12 * lit} />}
      <rect x={-50} y={-10} width={100} height={20} rx={6} fill="#6A5440" />
      <path d="M-40,-10 C-40,-60 -30,-80 0,-84 C30,-80 40,-60 40,-10 Z" fill="#8C7454" />
      <path d="M-30,-84 L30,-84 L36,-200 L-36,-200 Z" fill="#D9E6E8" opacity={0.22} stroke="#C9D3D5" strokeWidth={3} />
      {lit > 0 && <path d={`M0,${-100} C${-14 * fl},${-120} ${-6},${-150 * fl} 0,${-160 * fl} C6,${-150 * fl} ${14 * fl},${-120} 0,-100 Z`} fill="#F7C46A" opacity={lit} />}
      <path d="M-36,-200 L36,-200 L24,-214 L-24,-214 Z" fill="#6A5440" />
    </g>
  );
};
export const Barrel: React.FC<{ x: number; y: number; s?: number; label?: string }> = ({ x, y, s = 1, label }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-60,-90 C-75,-40 -75,40 -60,90 L60,90 C75,40 75,-40 60,-90 Z" fill="#7A5A3A" />
    {[-60, 0, 60].map((yy) => <rect key={yy} x={-70} y={yy - 6} width={140} height={12} fill="#4A3A2A" />)}
    {label && <T x={0} y={14} size={30} color="#F2D9A0">{label}</T>}
  </g>
);
/** fishing net / trawl mesh panel */
export const NetMesh: React.FC<{ x: number; y: number; w: number; h: number; p?: number; opacity?: number }> = ({ x, y, w, h, p = 1, opacity = 0.7 }) => {
  const lines: React.ReactNode[] = [];
  const st = 46;
  for (let i = -h; i < w; i += st) lines.push(<path key={`a${i}`} d={`M${x + i},${y} L${x + i + h},${y + h}`} stroke="#B9C2C6" strokeWidth={2} />);
  for (let i = 0; i < w + h; i += st) lines.push(<path key={`b${i}`} d={`M${x + i},${y} L${x + i - h},${y + h}`} stroke="#B9C2C6" strokeWidth={2} />);
  return (
    <g opacity={opacity}>
      <defs><clipPath id={`net${x}${y}`}><rect x={x} y={y} width={w * p} height={h} /></clipPath></defs>
      <g clipPath={`url(#net${x}${y})`}>{lines}</g>
    </g>
  );
};
export const Hook: React.FC<{ x: number; y: number; s?: number; line?: number }> = ({ x, y, s = 1, line = 400 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d={`M0,${-line} L0,0`} stroke="#B9C2C6" strokeWidth={2} />
    <path d="M0,0 L0,40 C0,70 -40,70 -40,40 L-40,30" stroke="#C9CDCF" strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M-40,30 L-30,42" stroke="#C9CDCF" strokeWidth={6} strokeLinecap="round" />
  </g>
);

// ------------------------------------------------------------------ eye, lens, rings, DNA
/** big Greenland-shark eye close-up with the pale copepod hanging from the cornea */
export const BigEye: React.FC<{ x: number; y: number; r?: number; parasite?: number; retina?: number; blue?: number; glint?: number }> = ({ x, y, r = 160, parasite = 1, retina = 0, blue = 0, glint = 0 }) => {
  const t = useT();
  const sw = Math.sin(t * 0.8) * 8;
  return (
    <g>
      <ellipse cx={x} cy={y} rx={r * 2.4} ry={r * 1.7} fill="#4E5356" />
      <ellipse cx={x} cy={y} rx={r * 1.2} ry={r * 0.95} fill="#3C4144" />
      <circle cx={x} cy={y} r={r * 0.82} fill="#16191B" />
      <circle cx={x} cy={y} r={r * 0.56} fill="#050607" />
      {blue > 0 && <circle cx={x} cy={y} r={r * 0.56} fill="#2F6DB5" opacity={0.55 * blue} />}
      {retina > 0 && (
        <g opacity={retina}>
          {[0.62, 0.68, 0.74].map((k, i) => <circle key={i} cx={x} cy={y} r={r * k} fill="none" stroke={C.accent} strokeWidth={4 - i} opacity={0.7 - i * 0.15} />)}
        </g>
      )}
      <circle cx={x - r * 0.22} cy={y - r * 0.24} r={r * 0.09} fill="#fff" opacity={0.35 + 0.5 * glint} />
      {parasite > 0 && (
        <g opacity={parasite}>
          <path d={`M${x + r * 0.1},${y + r * 0.1} C${x + r * 0.05 + sw},${y + r * 0.7} ${x + r * 0.25 - sw},${y + r * 1.2} ${x + r * 0.1 + sw * 1.5},${y + r * 1.7}`} stroke="#D8D0B0" strokeWidth={r * 0.13} strokeLinecap="round" fill="none" />
          <path d={`M${x + r * 0.1 + sw * 1.5},${y + r * 1.7} l-${r * 0.12},${r * 0.28} M${x + r * 0.1 + sw * 1.5},${y + r * 1.7} l${r * 0.14},${r * 0.26}`} stroke="#D8D0B0" strokeWidth={r * 0.07} strokeLinecap="round" />
          <ellipse cx={x + r * 0.1} cy={y + r * 0.12} rx={r * 0.12} ry={r * 0.09} fill="#E6DFC4" />
        </g>
      )}
    </g>
  );
};
/** eye lens cross-section: nucleus (formed before birth) + growth layers added through life */
export const Lens: React.FC<{ x: number; y: number; r?: number; core?: number; layers?: number; scan?: number }> = ({ x, y, r = 220, core = 1, layers = 1, scan = 0 }) => (
  <g>
    <ellipse cx={x} cy={y} rx={r} ry={r * 0.78} fill="#C9D9DD" opacity={0.18} stroke="#C9D9DD" strokeWidth={3} />
    {Array.from({ length: 9 }).map((_, i) => {
      const k = 0.92 - i * 0.07;
      return <ellipse key={i} cx={x} cy={y} rx={r * k} ry={r * k * 0.78} fill="none" stroke="#C9D9DD" strokeWidth={2} opacity={0.5 * clamp(layers * 9 - (8 - i))} />;
    })}
    <ellipse cx={x} cy={y} rx={r * 0.28} ry={r * 0.22} fill={C.accent} opacity={0.85 * core} />
    {scan > 0 && <line x1={x - r * 1.1 + r * 2.2 * scan} x2={x - r * 1.1 + r * 2.2 * scan} y1={y - r} y2={y + r} stroke={C.white} strokeWidth={3} opacity={0.6} />}
  </g>
);
export const TreeRings: React.FC<{ x: number; y: number; r?: number; p?: number }> = ({ x, y, r = 200, p = 1 }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#8A6A48" />
    {Array.from({ length: 14 }).map((_, i) => (
      <circle key={i} cx={x + Math.sin(i) * 3} cy={y + Math.cos(i * 1.3) * 3} r={r * (0.08 + i * 0.065)} fill="none" stroke="#5A4230" strokeWidth={3} opacity={clamp(p * 14 - i)} />
    ))}
    <circle cx={x} cy={y} r={r} fill="none" stroke="#4A3626" strokeWidth={14} />
  </g>
);
export const DNA: React.FC<{ x: number; y: number; h?: number; p?: number; glow?: number[] }> = ({ x, y, h = 700, p = 1, glow = [] }) => {
  const t = useT();
  const n = 28;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const yy = y - h / 2 + (i / (n - 1)) * h;
        const ph = i * 0.45 + t * 0.8;
        const a = Math.sin(ph) * 90, b = -a;
        const vis = clamp(p * n - i);
        const g = glow.includes(i);
        return (
          <g key={i} opacity={vis}>
            <line x1={x + a} x2={x + b} y1={yy} y2={yy} stroke={g ? C.accent : "#5E7A88"} strokeWidth={g ? 8 : 5} opacity={Math.abs(Math.cos(ph)) * 0.6 + 0.3} />
            <circle cx={x + a} cy={yy} r={9} fill={Math.cos(ph) > 0 ? "#C9D3D5" : "#7C8C94"} />
            <circle cx={x + b} cy={yy} r={9} fill={Math.cos(ph) > 0 ? "#7C8C94" : "#C9D3D5"} />
          </g>
        );
      })}
    </g>
  );
};
/** tiny worker icon (maintenance crew) */
export const Worker: React.FC<{ x: number; y: number; s?: number; t0?: number }> = ({ x, y, s = 1, t0 = 0 }) => {
  const t = useT();
  const sw = Math.sin((t - t0) * 9) * 25;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={prog(t, t0, 0.15)}>
      <circle cx={0} cy={-62} r={14} fill={C.skin} />
      <path d="M-16,-70 C-16,-88 16,-88 16,-70 Z" fill={C.accent} />
      <rect x={-16} y={-46} width={32} height={46} rx={10} fill={C.suit} />
      <g transform={`rotate(${sw} 14 -40)`}><path d="M14,-40 L40,-58" stroke={C.skin} strokeWidth={8} strokeLinecap="round" /><rect x={34} y={-74} width={10} height={24} rx={2} fill="#9AA3A6" /></g>
    </g>
  );
};
export const Mushroom: React.FC<{ x: number; y: number; s?: number; p?: number }> = ({ x, y, s = 1, p = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s * (0.6 + 0.4 * p)})`} opacity={p}>
    <rect x={-26} y={-260} width={52} height={260} fill="#8A8178" />
    <ellipse cx={0} cy={-300} rx={170} ry={90} fill="#A39A8E" />
    <ellipse cx={0} cy={-330} rx={130} ry={60} fill="#C2B9AC" />
    <ellipse cx={0} cy={-20} rx={160} ry={24} fill="#8A8178" />
  </g>
);

// ------------------------------------------------------------------ timeline (years) + range bar
export const Timeline: React.FC<{
  x1: number; x2: number; y: number; from: number; to: number; ticks: number[]; t0: number; marks?: { year: number; label: string; t0: number; up?: boolean; hi?: boolean }[];
  band?: { a: number; b: number; label: string; t0: number; color?: string };
}> = ({ x1, x2, y, from, to, ticks, t0, marks = [], band }) => {
  const t = useT();
  const X = (yr: number) => x1 + ((yr - from) / (to - from)) * (x2 - x1);
  const p = prog(t, t0, 0.6, easeInOut);
  return (
    <g>
      {band && t > band.t0 && (
        <g opacity={prog(t, band.t0, 0.3)}>
          <rect x={X(band.a)} y={y - 90} width={(X(band.b) - X(band.a)) * prog(t, band.t0, 0.6, easeInOut)} height={70} rx={8} fill={band.color ?? "rgba(195,20,31,0.22)"} stroke={C.accent} strokeWidth={2} />
          <T x={(X(band.a) + X(band.b)) / 2} y={y - 44} size={30}>{band.label}</T>
        </g>
      )}
      <line x1={x1} x2={x1 + (x2 - x1) * p} y1={y} y2={y} stroke="#C8CCCE" strokeWidth={4} />
      {ticks.map((yr) => t > t0 + 0.4 * ((yr - from) / (to - from)) && (
        <g key={yr} opacity={prog(t, t0 + 0.4 * ((yr - from) / (to - from)), 0.2)}>
          <line x1={X(yr)} x2={X(yr)} y1={y - 10} y2={y + 10} stroke="#C8CCCE" strokeWidth={3} />
          <text x={X(yr)} y={y + 46} textAnchor="middle" fontFamily={FONT.latin} fontSize={26} fill="#AEB4B7">{yr}</text>
        </g>
      ))}
      {marks.map((m, i) => t >= m.t0 && (
        <g key={i} opacity={prog(t, m.t0, 0.15)}>
          <circle cx={X(m.year)} cy={y} r={12} fill={m.hi ? C.accent : C.white} />
          <line x1={X(m.year)} x2={X(m.year)} y1={y + (m.up ? -14 : 14)} y2={y + (m.up ? -70 : 70)} stroke={m.hi ? C.accent : C.white} strokeWidth={3} />
          <T x={X(m.year)} y={y + (m.up ? -86 : 112)} size={32} color={m.hi ? C.accent : C.white}>{m.label}</T>
        </g>
      ))}
    </g>
  );
};

// ------------------------------------------------------------------ maps
type MapKey = keyof typeof GEO;
export const MapG: React.FC<React.PropsWithChildren<{ k: MapKey; x?: number; y?: number; w?: number; hi?: string[]; land?: string }>> = ({ k, x = 0, y = 0, w = W, hi = [], land = "#26343A", children }) => {
  const g = GEO[k] as unknown as { w: number; h: number; land: string; hi: Record<string, string> };
  const s = w / g.w;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d={g.land} fill={land} stroke="#3A4A52" strokeWidth={1.5 / s} />
      {hi.map((n) => g.hi[n] && <path key={n} d={g.hi[n]} fill="#3E5560" stroke="#6E8792" strokeWidth={2 / s} />)}
      {children}
    </g>
  );
};
export const mapPt = (k: MapKey, p: string, x = 0, y = 0, w = W): [number, number] => {
  const g = GEO[k] as unknown as { w: number; pts: Record<string, number[]> };
  const s = w / g.w;
  const q = g.pts[p];
  return [x + q[0] * s, y + q[1] * s];
};
/** pulsing map pin + label */
export const Pin: React.FC<{ x: number; y: number; t0: number; label?: string; dx?: number; dy?: number; size?: number }> = ({ x, y, t0, label, dx = 0, dy = -40, size = 34 }) => {
  const t = useT();
  if (t < t0) return null;
  const p = prog(t, t0, 0.2);
  return (
    <g opacity={p}>
      <circle cx={x} cy={y} r={14 + 22 * ((t - t0) % 1.2) / 1.2} fill="none" stroke={C.accent} strokeWidth={3} opacity={1 - ((t - t0) % 1.2) / 1.2} />
      <circle cx={x} cy={y} r={11} fill={C.accent} />
      {label && <T x={x + dx} y={y + dy} size={size}>{label}</T>}
    </g>
  );
};
/** full-frame clip of real footage helper (no camera) */
export const Full: React.FC<React.PropsWithChildren> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** horse, side view facing right, ~360 px long at s=1, origin = hooves centre */
export const Horse2: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = "#7A6656" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-150,-60 C-182,-50 -196,-10 -200,30 C-188,0 -176,-20 -160,-30 Z" fill="#4A3C32" />
    <path d="M-150,-170 C-120,-196 40,-196 92,-180 C112,-200 128,-236 150,-262 C164,-280 196,-282 214,-262 C222,-252 226,-236 222,-228 C214,-220 200,-224 190,-226 C176,-210 160,-190 150,-160 C144,-140 136,-120 120,-104 C80,-96 -100,-96 -140,-104 C-160,-120 -166,-150 -150,-170 Z" fill={color} />
    <path d="M128,-246 C112,-226 100,-206 92,-182" stroke="#4A3C32" strokeWidth={14} strokeLinecap="round" fill="none" />
    {[-130, -96, 70, 104].map((lx, i) => (
      <g key={i}>
        <rect x={lx - 11} y={-112} width={22} height={112} rx={8} fill={i % 2 ? color : "#6A5848"} />
        <rect x={lx - 13} y={-14} width={26} height={14} rx={3} fill="#2A2420" />
      </g>
    ))}
    <circle cx={196} cy={-252} r={4} fill="#1A1614" />
  </g>
);

/** darkness everywhere except a small soft circle of visibility around (x,y) */
export const DarkMask: React.FC<{ x: number; y: number; r: number; opacity?: number; id?: string }> = ({ x, y, r, opacity = 0.96, id = "dm" }) => (
  <g>
    <defs>
      <radialGradient id={id} cx={x} cy={y} r={r} gradientUnits="userSpaceOnUse">
        <stop offset="0.35" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity={opacity} />
      </radialGradient>
    </defs>
    <rect x={-400} y={-400} width={2720} height={1880} fill={`url(#${id})`} />
  </g>
);
/** eyeball cross-section with the retina at the back (side view, light enters from the right) */
export const EyeSection: React.FC<{ x: number; y: number; r?: number; retina?: number; ok?: number }> = ({ x, y, r = 260, retina = 1, ok = 0 }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#1A2025" stroke="#8E979B" strokeWidth={6} />
    <ellipse cx={x + r * 0.62} cy={y} rx={r * 0.2} ry={r * 0.38} fill="#C9D9DD" opacity={0.35} />
    <path d={`M${x + r * 0.95},${y - r * 0.32} A${r * 0.34},${r * 0.34} 0 0 1 ${x + r * 0.95},${y + r * 0.32}`} fill="none" stroke="#C9D9DD" strokeWidth={5} opacity={0.6} />
    <path d={`M${x - r * 0.35},${y - r * 0.9} A${r * 0.94},${r * 0.94} 0 0 0 ${x - r * 0.35},${y + r * 0.9}`} fill="none" stroke={C.accent} strokeWidth={22 * retina} opacity={0.4 + 0.6 * retina} strokeLinecap="round" />
    {ok > 0 && <circle cx={x - r * 0.95} cy={y} r={r * 0.22 * ok} fill="none" stroke={C.white} strokeWidth={4} opacity={ok} />}
    <path d={`M${x + r},${y} L${x + r * 1.5},${y - 30} M${x + r},${y} L${x + r * 1.5},${y + 30}`} stroke="#F2E6B0" strokeWidth={3} opacity={0.5} />
  </g>
);
/** depth-colour column: which colours of sunlight survive with depth (blue last) */
export const DepthColors: React.FC<{ x: number; y: number; h: number; p: number; hiBlue?: number }> = ({ x, y, h, p, hiBlue = 0 }) => {
  const cols = [["#C3141F", 0.12], ["#E07A1F", 0.22], ["#E8C83A", 0.34], ["#3AAA5A", 0.5], ["#2F6DB5", 0.98]] as [string, number][];
  return (
    <g>
      {cols.map(([c, d], i) => {
        const w = 70;
        const hh = h * d * p;
        return (
          <g key={i}>
            <rect x={x + i * (w + 22)} y={y} width={w} height={hh} rx={10} fill={c} opacity={i === 4 ? 0.9 : 0.75} />
            {i === 4 && hiBlue > 0 && <rect x={x + i * (w + 22) - 8} y={y - 8} width={w + 16} height={hh + 16} rx={14} fill="none" stroke={C.white} strokeWidth={4} opacity={hiBlue} />}
          </g>
        );
      })}
    </g>
  );
};

export const Hourglass: React.FC<{ x: number; y: number; s?: number; p?: number }> = ({ x, y, s = 1, p = 0.5 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-120} y={-200} width={240} height={20} rx={6} fill="#8C7454" />
    <rect x={-120} y={180} width={240} height={20} rx={6} fill="#8C7454" />
    <path d="M-100,-180 L100,-180 C100,-80 20,-30 20,0 C20,30 100,80 100,180 L-100,180 C-100,80 -20,30 -20,0 C-20,-30 -100,-80 -100,-180 Z" fill="#C9D9DD" opacity={0.15} stroke="#C9D9DD" strokeWidth={4} />
    <path d={`M${-80 * (1 - p)},${-160 + 150 * p} L${80 * (1 - p)},${-160 + 150 * p} L0,-6 Z`} fill="#D9B870" />
    <path d={`M-90,176 L90,176 L${60 * (1 - p)},${176 - 120 * p} L${-60 * (1 - p)},${176 - 120 * p} Z`} fill="#D9B870" />
    <line x1={0} x2={0} y1={-6} y2={176} stroke="#D9B870" strokeWidth={3} opacity={0.8} />
  </g>
);
export const Thermo: React.FC<{ x: number; y: number; level?: number }> = ({ x, y, level = 0.15 }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-26} y={-260} width={52} height={300} rx={26} fill="#1E262B" stroke="#8E979B" strokeWidth={4} />
    <circle cx={0} cy={60} r={50} fill="#5E9FD0" stroke="#8E979B" strokeWidth={4} />
    <rect x={-12} y={30 - 270 * level} width={24} height={270 * level} fill="#5E9FD0" />
    <text x={46} y={30 - 270 * 0.15} fontFamily="'Archivo Black'" fontSize={30} fill="#AEB4B7">0°</text>
  </g>
);
export const Cake: React.FC<{ x: number; y: number; s?: number; n?: number; t?: number }> = ({ x, y, s = 1, n = 40 }) => {
  const tt = useT();
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect x={-260} y={-60} width={520} height={160} rx={16} fill="#B98A62" />
      <rect x={-260} y={-60} width={520} height={34} rx={14} fill="#F2E6D0" />
      {Array.from({ length: n }).map((_, i) => {
        const cx = -240 + (i % 20) * 25 + (Math.floor(i / 20) % 2) * 12, cy = -70 - Math.floor(i / 20) * 26;
        return (
          <g key={i}>
            <rect x={cx - 3} y={cy - 40} width={6} height={40} fill={i % 3 ? "#F2E6D0" : C.accent} />
            <ellipse cx={cx} cy={cy - 48 + Math.sin(tt * 12 + i) * 1.5} rx={4} ry={8} fill="#F7C46A" />
          </g>
        );
      })}
    </g>
  );
};

export const Lungs: React.FC<{ x: number; y: number; s?: number; inflate?: number; danger?: number }> = ({ x, y, s = 1, inflate = 0, danger = 0 }) => {
  const k = 1 + inflate * 0.35;
  const col = danger > 0 ? `rgba(195,20,31,${0.4 + 0.6 * danger})` : "#C98A8A";
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M0,-150 L0,-40 M0,-40 L-50,0 M0,-40 L50,0" stroke="#C9D3D5" strokeWidth={12} strokeLinecap="round" fill="none" />
      <g transform={`scale(${k})`}>
        <path d="M-30,-60 C-90,-100 -170,-40 -170,60 C-170,150 -110,180 -50,160 C-30,150 -26,100 -30,-60 Z" fill={col} />
        <path d="M30,-60 C90,-100 170,-40 170,60 C170,150 110,180 50,160 C30,150 26,100 30,-60 Z" fill={col} />
      </g>
    </g>
  );
};
export const TankGauge: React.FC<{ x: number; y: number; v: number; r?: number }> = ({ x, y, v, r = 110 }) => {
  const a = Math.PI * (1.25 - 1.5 * v);
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#10181D" stroke="#8E979B" strokeWidth={6} />
      <path d={`M${x + r * 0.78 * Math.cos(Math.PI * 1.25)},${y - r * 0.78 * Math.sin(Math.PI * 1.25)} A${r * 0.78},${r * 0.78} 0 0 1 ${x + r * 0.78 * Math.cos(Math.PI * 0.95)},${y - r * 0.78 * Math.sin(Math.PI * 0.95)}`} stroke={C.accent} strokeWidth={10} fill="none" />
      <line x1={x} y1={y} x2={x + r * 0.7 * Math.cos(a)} y2={y - r * 0.7 * Math.sin(a)} stroke={C.white} strokeWidth={6} strokeLinecap="round" />
      <circle cx={x} cy={y} r={10} fill={C.white} />
    </g>
  );
};
export const Regulator: React.FC<{ x: number; y: number; s?: number; ice?: number }> = ({ x, y, s = 1, ice = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-70} y={-50} width={140} height={100} rx={40} fill="#3A464E" />
    <rect x={-20} y={-120} width={40} height={80} rx={10} fill="#2A3035" />
    <circle cx={0} cy={0} r={30} fill="#1A2025" />
    {ice > 0 && Array.from({ length: 10 }).map((_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return <path key={i} d={`M${Math.cos(a) * 50},${Math.sin(a) * 40} l${Math.cos(a) * 30 * ice},${Math.sin(a) * 30 * ice}`} stroke="#DDF2FA" strokeWidth={6} strokeLinecap="round" opacity={ice} />;
    })}
    {ice > 0 && <rect x={-70} y={-50} width={140} height={100} rx={40} fill="#DDF2FA" opacity={0.35 * ice} />}
  </g>
);
