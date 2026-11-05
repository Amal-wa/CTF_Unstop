import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT, H, useT, W } from "../lib";

type P = { x?: number; y?: number; s?: number; color?: string; opacity?: number; rot?: number };
const G: React.FC<React.PropsWithChildren<P>> = ({ x = 0, y = 0, s = 1, opacity = 1, rot = 0, children }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={opacity}>{children}</g>
);

/** Small dorsal fin (centered at waterline, ~80 px) */
export const Fin: React.FC<P> = (p) => (
  <G {...p}>
    <path d="M-40,0 C-10,-10 10,-50 20,-80 C24,-50 30,-20 46,0 Z" fill={p.color ?? C.body} />
  </G>
);

/** Ocean/river tile icons for S02 (~360x240) */
export const WaterTile: React.FC<P & { river?: boolean }> = ({ river, ...p }) => (
  <G {...p}>
    <rect x={-180} y={-120} width={360} height={240} rx={18} fill={river ? "#3A2E1A" : "#0F3A4E"} />
    {river ? (
      <>
        <rect x={-180} y={-120} width={360} height={60} rx={18} fill="#4C5A3A" />
        <rect x={-180} y={-80} width={360} height={20} fill="#4C5A3A" />
        <path d="M-180,-60 C-100,-50 -40,-70 20,-60 C90,-50 140,-62 180,-58" stroke="#C9B07A" strokeWidth={3} fill="none" opacity={0.6} />
      </>
    ) : (
      <path d="M-180,-50 C-120,-60 -60,-40 0,-50 C60,-60 120,-40 180,-50" stroke="#9FD3E0" strokeWidth={3} fill="none" opacity={0.6} />
    )}
  </G>
);

export const Car: React.FC<P> = (p) => (
  <G {...p}>
    {/* ~350 px long hatchback, side view, flat */}
    <path d="M-175,30 L-175,-10 C-170,-25 -150,-30 -120,-32 L-80,-75 C-70,-85 -50,-90 -20,-90 L70,-90 C100,-90 120,-80 135,-60 L160,-32 C172,-28 178,-18 178,0 L178,30 Z" fill={p.color ?? "#6E7C83"} />
    <path d="M-70,-36 L-36,-76 L20,-76 L20,-36 Z M34,-36 L34,-76 L72,-76 C92,-76 104,-66 116,-36 Z" fill="#23303A" />
    <circle cx={-105} cy={32} r={34} fill="#15191C" />
    <circle cx={-105} cy={32} r={14} fill="#8E979B" />
    <circle cx={110} cy={32} r={34} fill="#15191C" />
    <circle cx={110} cy={32} r={14} fill="#8E979B" />
  </G>
);

export const Horse: React.FC<P> = (p) => (
  <G {...p}>
    <path
      d="M-150,-40 C-120,-70 -40,-74 40,-66 C70,-64 90,-80 110,-110 L118,-150 L132,-126 L150,-128 C170,-110 180,-90 178,-78 C176,-66 160,-66 150,-72 C140,-78 128,-74 122,-64 C112,-44 106,-20 96,0 L104,100 L88,100 L80,8 C40,16 -20,16 -80,6 L-92,100 L-108,100 L-112,-4 C-130,-10 -146,-20 -150,-40 Z M-150,-40 C-170,-30 -186,-6 -180,30 C-172,0 -162,-20 -146,-28 Z"
      fill={p.color ?? "#6A5A4E"}
    />
  </G>
);

export const Fist: React.FC<P> = (p) => (
  <G {...p}>
    <path d="M-70,-50 C-70,-75 -40,-80 -20,-70 C-10,-85 20,-85 30,-70 C45,-82 70,-74 70,-50 L72,40 C72,70 40,90 0,90 C-40,90 -72,70 -72,40 Z" fill="#9C8A7E" />
    <path d="M-70,-10 C-50,-30 -10,-28 10,-10 C20,0 10,14 -6,12 L-56,8" fill="#8A786C" />
    <path d="M-20,-70 L-20,-30 M30,-70 L30,-30" stroke="#7A6A5F" strokeWidth={4} />
  </G>
);

export const Cup: React.FC<P> = (p) => (
  <G {...p}>
    <path d="M-50,-50 L50,-50 L42,40 C40,52 30,60 18,60 L-18,60 C-30,60 -40,52 -42,40 Z" fill="#E6DED0" />
    <path d="M48,-30 C80,-30 80,20 44,20" stroke="#E6DED0" strokeWidth={12} fill="none" />
    <rect x={-46} y={-50} width={92} height={14} fill="#5B3A26" />
    <path d="M-10,-70 C-20,-90 0,-100 -8,-120 M14,-70 C4,-90 24,-100 16,-120" stroke="#CFC6B8" strokeWidth={5} fill="none" opacity={0.6} />
  </G>
);

export const Glass: React.FC<P> = (p) => (
  <G {...p}>
    <path d="M-44,-70 L44,-70 L34,60 L-34,60 Z" fill="#9FC9D6" opacity={0.35} stroke="#CFE6EE" strokeWidth={4} />
    <path d="M-38,-20 L38,-20 L34,60 L-34,60 Z" fill="#9FC9D6" opacity={0.5} />
  </G>
);

export const EyeIcon: React.FC<P & { closed?: boolean }> = ({ closed, ...p }) => (
  <G {...p}>
    <path d="M-90,0 C-50,-55 50,-55 90,0 C50,55 -50,55 -90,0 Z" fill="none" stroke={p.color ?? C.white} strokeWidth={8} />
    <circle cx={0} cy={0} r={26} fill={p.color ?? C.white} />
    {closed && <path d="M-80,-60 L80,60" stroke={C.accent} strokeWidth={10} strokeLinecap="round" />}
  </G>
);

export const Tree: React.FC<P> = (p) => (
  <G {...p}>
    <rect x={-6} y={0} width={12} height={40} fill="#3A3A2E" />
    <circle cx={0} cy={-10} r={30} fill={p.color ?? "#3E5A43"} />
    <circle cx={-22} cy={4} r={20} fill={p.color ?? "#3E5A43"} />
    <circle cx={22} cy={4} r={20} fill={p.color ?? "#3E5A43"} />
  </G>
);

export const Dam: React.FC<P> = (p) => (
  <G {...p}>
    <path d="M-60,-120 L60,-120 L90,120 L-90,120 Z" fill="#7A8186" />
    {[-80, -40, 0, 40, 80].map((y) => (
      <line key={y} x1={-70} x2={70} y1={y} y2={y} stroke="#5E666B" strokeWidth={4} />
    ))}
  </G>
);

export const Pipe: React.FC<P> = (p) => {
  const t = useT();
  return (
    <G {...p}>
      <rect x={-140} y={-24} width={150} height={48} fill="#6E767B" />
      <rect x={6} y={-32} width={20} height={64} fill="#5B6267" />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={40 + ((t * 60 + i * 30) % 120)} cy={10 + ((t * 40 + i * 20) % 60)} r={8} fill="#6B7A4A" opacity={0.7} />
      ))}
    </G>
  );
};

export const Buildings: React.FC<P> = (p) => (
  <G {...p}>
    {[[-120, 160, 70], [-40, 230, 80], [50, 190, 70], [130, 260, 60]].map(([x, h, w], i) => (
      <g key={i}>
        <rect x={x} y={-h} width={w} height={h} fill={["#59626A", "#4C555C", "#636C73", "#545D64"][i]} />
        {Array.from({ length: Math.floor(h / 40) }).map((_, j) => (
          <rect key={j} x={x + 12} y={-h + 16 + j * 40} width={w - 24} height={14} fill="#2A3036" />
        ))}
      </g>
    ))}
  </G>
);

export const Flag: React.FC<P> = (p) => (
  <G {...p}>
    <rect x={-3} y={-140} width={6} height={140} fill="#D8D8D0" />
    <path d="M3,-140 L80,-118 L3,-96 Z" fill="#E6DED0" />
  </G>
);

export const InkCross: React.FC<P> = (p) => (
  <G {...p}>
    <path d="M-22,-22 L22,22 M22,-22 L-22,22" stroke={p.color ?? C.ink} strokeWidth={9} strokeLinecap="round" />
  </G>
);

export const Bandage: React.FC<P> = (p) => (
  <G {...p}>
    <rect x={-38} y={-16} width={76} height={32} rx={16} fill={p.color ?? C.ink} transform="rotate(-30)" />
    <rect x={-12} y={-12} width={24} height={24} fill={C.paper} transform="rotate(-30)" />
  </G>
);

export const Person: React.FC<P> = (p) => (
  <G {...p}>
    <circle cx={0} cy={-34} r={14} fill={p.color ?? C.white} />
    <path d="M-20,30 L-20,-6 C-20,-16 -12,-18 0,-18 C12,-18 20,-16 20,-6 L20,30 Z" fill={p.color ?? C.white} />
  </G>
);

/** Simple ink stick figure for historical scenes (style_notes §12). */
export const StickFigure: React.FC<P & { hat?: boolean; point?: number; shake?: boolean }> = ({ hat, point = 0, shake, ...p }) => {
  const t = useT();
  const head = shake ? Math.sin(t * 9) * 8 : 0;
  const col = p.color ?? C.ink;
  return (
    <G {...p}>
      <circle cx={head} cy={-150} r={24} fill="none" stroke={col} strokeWidth={6} />
      {hat && <path d={`M${-34 + head},-166 L${34 + head},-166 L${22 + head},-196 L${-22 + head},-196 Z`} fill={col} />}
      <path d="M0,-126 L0,-40 M0,-40 L-26,40 M0,-40 L26,40" stroke={col} strokeWidth={6} strokeLinecap="round" fill="none" />
      <path d={`M0,-104 L-34,-60 M0,-104 L${point ? 70 : 34},${point ? -130 : -60}`} stroke={col} strokeWidth={6} strokeLinecap="round" fill="none" />
    </G>
  );
};

/** Reeds and mangrove roots for the nursery scenes. */
export const Reeds: React.FC<P & { n?: number; h?: number }> = ({ n = 14, h = 300, ...p }) => {
  const t = useT();
  return (
    <G {...p}>
      {Array.from({ length: n }).map((_, i) => {
        const x = i * 46 + ((i * 37) % 19);
        const hh = h * (0.6 + ((i * 53) % 40) / 100);
        const sw = Math.sin(t * 0.8 + i) * 10;
        return <path key={i} d={`M${x},0 C${x + 4},${-hh * 0.4} ${x + sw},${-hh * 0.8} ${x + sw * 1.4},${-hh}`} stroke={p.color ?? "#3B3A22"} strokeWidth={7} fill="none" strokeLinecap="round" />;
      })}
    </G>
  );
};

export const Roots: React.FC<P> = (p) => (
  <G {...p}>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <path key={i} d={`M${i * 70},-260 C${i * 70 - 30},-140 ${i * 70 + 40},-80 ${i * 70 - 20},0`} stroke={p.color ?? "#2A2116"} strokeWidth={14} fill="none" strokeLinecap="round" />
    ))}
    <rect x={-40} y={-300} width={420} height={50} rx={20} fill={p.color ?? "#2A2116"} />
  </G>
);

/** Toggle switch SEA / RIVER (S20). */
export const Toggle: React.FC<P & { on: number }> = ({ on, ...p }) => (
  <G {...p}>
    <rect x={-170} y={-60} width={340} height={120} rx={60} fill="#1B252B" stroke="#4A555B" strokeWidth={4} />
    <circle cx={-110 + 220 * on} cy={0} r={48} fill={on > 0.5 ? C.accent : "#9AA3A6"} />
    <text x={-260} y={14} textAnchor="end" fontFamily={FONT.head} fontSize={40} fill={on < 0.5 ? C.white : "#5F676B"}>SEA</text>
    <text x={260} y={14} fontFamily={FONT.head} fontSize={40} fill={on > 0.5 ? C.accent : "#5F676B"}>RIVER</text>
  </G>
);

/** Parchment / old paper full frame (style_notes §12). */
export const PaperFrame: React.FC<React.PropsWithChildren<{ dark?: number }>> = ({ children, dark = 0 }) => (
  <AbsoluteFill>
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <filter id="paperNoise">
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={4} seed={7} />
          <feColorMatrix values="0 0 0 0 0.36  0 0 0 0 0.27  0 0 0 0 0.16  0 0 0 0.55 0" />
        </filter>
        <filter id="paperFine">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={3} />
          <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.24  0 0 0 0 0.16  0 0 0 0.25 0" />
        </filter>
        <radialGradient id="paperVig" cx="0.5" cy="0.5" r="0.72">
          <stop offset="0.55" stopColor="#3B2F25" stopOpacity="0" />
          <stop offset="1" stopColor="#2A1F16" stopOpacity="0.75" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={C.paper} />
      <rect width={W} height={H} filter="url(#paperNoise)" opacity={0.28} />
      <rect width={W} height={H} filter="url(#paperFine)" />
    </svg>
    {children}
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <rect width={W} height={H} fill="url(#paperVig)" />
      {dark > 0 && <rect width={W} height={H} fill="#000" opacity={dark} />}
    </svg>
  </AbsoluteFill>
);

/** Cream paper card on a dark background (official-document look). */
export const PaperCard: React.FC<React.PropsWithChildren<{ x: number; y: number; w: number; h: number; rot?: number; opacity?: number }>> = ({ x, y, w, h, rot = -2, opacity = 1, children }) => (
  <div
    style={{
      position: "absolute",
      left: x - w / 2,
      top: y - h / 2,
      width: w,
      height: h,
      transform: `rotate(${rot}deg)`,
      background: "linear-gradient(160deg, #EFE6CF 0%, #E2D6B8 100%)",
      boxShadow: "0 30px 60px rgba(0,0,0,0.6)",
      opacity,
      overflow: "hidden",
    }}
  >
    {children}
  </div>
);
