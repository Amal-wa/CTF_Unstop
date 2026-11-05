import React from "react";
import { C, clamp, FONT, prog, rnd, useT } from "../lib";

type P = { x: number; y: number; s?: number; rot?: number; opacity?: number; color?: string };
const G: React.FC<React.PropsWithChildren<P>> = ({ x, y, s = 1, rot = 0, opacity = 1, children }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={opacity}>{children}</g>
);
const INK = C.ink;

export const Bullet: React.FC<P> = (p) => (
  <G {...p}>
    <path d="M-80,-22 L40,-22 C70,-22 90,-10 100,0 C90,10 70,22 40,22 L-80,22 Z" fill="#9AA0A3" />
    <rect x={-96} y={-22} width={18} height={44} fill="#7A8084" />
    <path d="M-160,-10 L-110,-10 M-170,10 L-110,10 M-140,0 L-105,0" stroke={C.white} strokeOpacity={0.35} strokeWidth={4} />
  </G>
);

/** vertical gauge with label (blood sugar) */
export const VGauge: React.FC<P & { level: number; label: string }> = ({ level, label, ...p }) => (
  <G {...p}>
    <rect x={-26} y={-150} width={52} height={300} rx={26} fill="#1B252B" stroke="#4A555B" strokeWidth={3} />
    <rect x={-18} y={142 - 284 * level} width={36} height={284 * level} rx={18} fill={C.hud} opacity={0.4 + 0.6 * level} />
    <text x={0} y={200} textAnchor="middle" fontFamily={FONT.head} fontSize={26} letterSpacing="0.05em" fill={C.white}>{label}</text>
  </G>
);

/** full standing YOU (same flat style as the Swimmer). heavy = arms hang lower / shoulders drop */
export const StandingYou: React.FC<P & { heavy?: number }> = ({ heavy = 0, ...p }) => {
  const t = useT();
  const sway = Math.sin(t * 1.5) * 4 * (1 - heavy);
  const arm = (side: number) => `M${side * 52},-250 L${side * (90 - 30 * heavy)},${-130 + 40 * heavy} L${side * (80 - 40 * heavy)},${-20 + 70 * heavy}`;
  return (
    <G {...p}>
      <g transform={`translate(0,${heavy * 14}) rotate(${sway * 0.3})`}>
        <path d="M-34,0 L-40,250 M34,0 L40,250" stroke={C.skin} strokeWidth={44} strokeLinecap="round" />
        <path d="M-60,-40 L60,-40 L66,40 L-66,40 Z" fill={C.suit} />
        <rect x={-62} y={-280} width={124} height={250} rx={40} fill={C.suit} />
        <rect x={-50} y={-200} width={100} height={8} rx={4} fill={C.accent} opacity={0.55} />
        <path d={arm(-1)} stroke={C.skin} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={arm(1)} stroke={C.skin} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <rect x={-14} y={-310} width={28} height={40} fill={C.skin} />
        <circle cx={0} cy={-350} r={48} fill={C.skin} transform={`rotate(${heavy * 14} 0 -310)`} />
        <path d="M-48,-352 C-48,-392 -24,-404 0,-404 C24,-404 48,-392 48,-352 Z" fill={C.accent} transform={`rotate(${heavy * 14} 0 -310)`} />
      </g>
    </G>
  );
};

/** brain → nerve line → muscle; cuts = 0..1 how many breaks are shown */
export const NerveDiagram: React.FC<P & { cuts: number; t0: number }> = ({ cuts, t0, ...p }) => {
  const t = useT();
  const pulse = ((t * 0.8) % 1);
  const breaks = [-240, -40, 160];
  return (
    <G {...p}>
      <path d="M-560,-70 C-610,-70 -640,-20 -620,20 C-640,70 -580,100 -540,80 C-500,110 -440,90 -440,40 C-410,0 -440,-60 -480,-60 C-500,-90 -540,-90 -560,-70 Z" fill="#9AA0A3" />
      <path d="M-590,-20 q20,-20 40,0 t40,0 M-580,30 q20,-14 40,0 t40,0" stroke="#6E7376" strokeWidth={5} fill="none" />
      <path d="M-430,0 L430,0" stroke={C.hud} strokeWidth={8} strokeOpacity={0.5} />
      {cuts < 0.05 && <circle cx={-430 + pulse * 860} cy={0} r={12} fill={C.accent} />}
      {breaks.map((bx, i) => {
        const on = cuts * 3 > i;
        return on ? (
          <g key={i} opacity={prog(t, t0 + i * 0.3, 0.15)}>
            <rect x={bx - 22} y={-30} width={44} height={60} fill="#04101A" />
            <path d={`M${bx - 18},-24 L${bx + 18},24 M${bx + 18},-24 L${bx - 18},24`} stroke={C.white} strokeWidth={6} />
          </g>
        ) : null;
      })}
      <path d="M440,-60 C520,-90 620,-60 640,0 C620,60 520,90 440,60 Z" fill="#8C7470" />
      <path d="M470,-40 C540,-50 590,-30 610,0 M470,40 C540,50 590,30 610,0" stroke="#6E5A57" strokeWidth={4} fill="none" />
      <text x={-540} y={150} textAnchor="middle" fontFamily={FONT.head} fontSize={28} fill={C.white} letterSpacing="0.05em">BRAIN</text>
      <text x={540} y={150} textAnchor="middle" fontFamily={FONT.head} fontSize={28} fill={C.white} letterSpacing="0.05em">MUSCLE</text>
    </G>
  );
};

export const Cigarette: React.FC<P> = (p) => {
  const t = useT();
  return (
    <G {...p}>
      <rect x={-160} y={-16} width={260} height={32} rx={4} fill="#E6E2D8" />
      <rect x={-160} y={-16} width={70} height={32} rx={4} fill="#B98E5E" />
      <rect x={96} y={-16} width={18} height={32} fill="#5A5A5A" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M118,-20 c ${10 + i * 6},-30 ${-20 + Math.sin(t * 2 + i) * 14},-60 ${4 + i * 8},-100`} stroke="#C8CCCE" strokeOpacity={0.35 - i * 0.08} strokeWidth={6} fill="none" />
      ))}
    </G>
  );
};

export const Timer: React.FC<P & { text: string }> = ({ text, ...p }) => (
  <G {...p}>
    <rect x={-150} y={-60} width={300} height={120} rx={14} fill="#0B1418" stroke="#3A464C" strokeWidth={3} />
    <text x={0} y={22} textAnchor="middle" fontFamily={FONT.head} fontSize={60} fill={C.white} letterSpacing="0.04em">{text}</text>
  </G>
);

export const Clapper: React.FC<P> = (p) => (
  <G {...p}>
    <rect x={-110} y={-40} width={220} height={150} rx={8} fill="#2A3035" />
    <g transform="rotate(-14 -110 -40)">
      <rect x={-110} y={-80} width={220} height={40} fill="#E6E2D8" />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${-100 + i * 44},-80 l24,0 l-18,40 l-24,0 Z`} fill="#2A3035" />)}
    </g>
    <path d="M-80,10 L80,10 M-80,50 L80,50" stroke="#5E676C" strokeWidth={6} />
  </G>
);

export const EmptyShelf: React.FC<P> = (p) => (
  <G {...p}>
    <rect x={-300} y={60} width={600} height={20} fill="#5E676C" />
    <rect x={-300} y={-200} width={600} height={20} fill="#5E676C" />
    <rect x={-60} y={-120} width={120} height={180} rx={14} fill="none" stroke={C.white} strokeOpacity={0.5} strokeWidth={4} strokeDasharray="14 12" />
    {[-210, -140, 140, 210].map((bx) => <rect key={bx} x={bx - 22} y={-40} width={44} height={100} rx={8} fill="#3A464C" />)}
  </G>
);

export const HospitalCross: React.FC<P> = (p) => (
  <G {...p}>
    <rect x={-80} y={-80} width={160} height={160} rx={20} fill="none" stroke={C.accent} strokeWidth={6} />
    <path d="M-20,-55 L20,-55 L20,-20 L55,-20 L55,20 L20,20 L20,55 L-20,55 L-20,20 L-55,20 L-55,-20 L-20,-20 Z" fill={C.accent} />
  </G>
);
export const PressIcon: React.FC<P> = (p) => (
  <G {...p}>
    <rect x={-90} y={30} width={180} height={50} rx={10} fill={C.skin} opacity={0.6} />
    <path d="M-50,-80 L50,-80 L50,20 L-50,20 Z" fill={C.skin} />
    <path d="M0,-130 L0,-90 M-16,-106 L0,-90 L16,-106" stroke={C.white} strokeWidth={6} fill="none" />
    <circle cx={0} cy={44} r={8} fill={C.accent} />
  </G>
);
export const StillIcon: React.FC<P> = (p) => (
  <G {...p}>
    <circle cx={0} cy={-90} r={26} fill={C.skin} />
    <path d="M0,-60 L0,40 M0,40 L-30,110 M0,40 L30,110 M0,-40 L-50,10 M0,-40 L50,10" stroke={C.skin} strokeWidth={16} strokeLinecap="round" />
    <path d="M-80,-120 L-80,120 M80,-120 L80,120" stroke={C.white} strokeOpacity={0.35} strokeWidth={4} strokeDasharray="10 10" />
  </G>
);
export const Lungs: React.FC<P & { breathe?: number }> = ({ breathe = 1, ...p }) => {
  const t = useT();
  const k = 1 + 0.06 * Math.sin(t * 2.4) * breathe;
  return (
    <G {...p}>
      <path d="M0,-110 L0,-20 M0,-20 L-30,10 M0,-20 L30,10" stroke="#9AA0A3" strokeWidth={10} strokeLinecap="round" fill="none" />
      <g transform={`scale(${k})`}>
        <path d="M-30,-40 C-90,-60 -130,20 -120,80 C-110,120 -50,120 -30,90 Z" fill="#8C9195" />
        <path d="M30,-40 C90,-60 130,20 120,80 C110,120 50,120 30,90 Z" fill="#8C9195" />
      </g>
      <path d="M150,-30 q20,30 0,60 M175,-50 q30,50 0,100" stroke={C.accent} strokeWidth={6} fill="none" opacity={0.6 + 0.4 * Math.sin(t * 2.4)} />
    </G>
  );
};

export const LabBench: React.FC<P> = (p) => (
  <G {...p}>
    <rect x={-420} y={60} width={840} height={30} fill="#3A464C" />
    <rect x={-400} y={90} width={20} height={160} fill="#2A3035" />
    <rect x={380} y={90} width={20} height={160} fill="#2A3035" />
    <rect x={-220} y={-80} width={160} height={14} fill="#5E676C" />
    {[-200, -150, -100].map((tx, i) => (
      <g key={tx}>
        <rect x={tx} y={-120} width={26} height={180} rx={13} fill="none" stroke="#CFE6EE" strokeOpacity={0.6} strokeWidth={4} />
        <rect x={tx + 4} y={-20 + i * 20} width={18} height={76 - i * 20} rx={9} fill={C.hud} opacity={0.6} />
      </g>
    ))}
    <path d="M120,60 L160,-60 L220,-60 L260,60 Z" fill="none" stroke="#CFE6EE" strokeOpacity={0.6} strokeWidth={4} />
  </G>
);

export const MedicineVial: React.FC<P & { glow?: number }> = ({ glow = 0, ...p }) => (
  <G {...p}>
    {glow > 0 && <circle cx={0} cy={0} r={140} fill={C.accent} opacity={0.08 * glow} />}
    <rect x={-40} y={-120} width={80} height={36} rx={6} fill="#9AA0A3" />
    <rect x={-56} y={-86} width={112} height={200} rx={18} fill="#CFE6EE" opacity={0.25} stroke="#CFE6EE" strokeOpacity={0.7} strokeWidth={4} />
    <rect x={-48} y={-10} width={96} height={116} rx={14} fill={C.accent} opacity={0.75} />
  </G>
);
export const PumpIcon: React.FC<P> = (p) => (
  <G {...p}>
    <rect x={-90} y={-60} width={180} height={120} rx={20} fill="#3A464C" />
    <rect x={-60} y={-36} width={90} height={40} rx={6} fill="#0B1418" />
    <circle cx={50} cy={-16} r={12} fill={C.hud} />
    <path d="M90,0 C150,0 150,80 210,80" stroke="#CFE6EE" strokeOpacity={0.6} strokeWidth={6} fill="none" />
  </G>
);
export const InsulinPen: React.FC<P> = (p) => (
  <G {...p}>
    <rect x={-200} y={-22} width={340} height={44} rx={22} fill="#9AA0A3" />
    <rect x={-60} y={-14} width={120} height={28} rx={6} fill={C.accent} opacity={0.7} />
    <rect x={140} y={-12} width={40} height={24} fill="#7A8084" />
    <path d="M180,0 L230,0" stroke="#CFE6EE" strokeWidth={4} />
  </G>
);
export const PhoneFrame: React.FC<P & { flash?: number }> = ({ flash = 0, ...p }) => (
  <G {...p}>
    <rect x={-200} y={-360} width={400} height={720} rx={50} fill="none" stroke={C.white} strokeWidth={10} />
    <rect x={-60} y={-340} width={120} height={14} rx={7} fill={C.white} opacity={0.6} />
    <circle cx={0} cy={300} r={34} fill="none" stroke={C.white} strokeWidth={8} />
    {flash > 0 && <rect x={-190} y={-350} width={380} height={700} rx={44} fill="#FFFFFF" opacity={flash * 0.7} />}
  </G>
);
export const Moon: React.FC<P> = (p) => (
  <G {...p}>
    <circle r={60} fill="#D8DCD6" opacity={0.85} />
    <circle cx={26} cy={-14} r={56} fill="#05080C" />
  </G>
);
export const FishBones: React.FC<P> = (p) => (
  <G {...p}>
    <path d="M-60,0 L60,0" stroke="#D8DCD6" strokeWidth={4} />
    {[-40, -20, 0, 20, 40].map((bx) => <path key={bx} d={`M${bx},0 l10,-16 M${bx},0 l10,16`} stroke="#D8DCD6" strokeWidth={3} />)}
    <path d="M60,0 l18,-14 l0,28 Z" fill="none" stroke="#D8DCD6" strokeWidth={3} />
    <path d="M-60,0 l-16,-12 l0,24 Z" fill="none" stroke="#D8DCD6" strokeWidth={3} />
  </G>
);

// ---------- ink style (historical, PaperFrame) ----------
/** hand-drawn ink map of small islands (generic, no real map) */
export const InkIslands: React.FC<P & { draw: number }> = ({ draw, ...p }) => {
  const isl = [[-260, -60, 120], [40, 20, 90], [220, -80, 60], [-80, 160, 70], [320, 140, 50], [-420, 120, 40]];
  return (
    <G {...p}>
      {isl.map(([ix, iy, r], i) => {
        const pts = Array.from({ length: 12 }).map((_, k) => {
          const a = (k / 12) * Math.PI * 2;
          const rr = r * (0.7 + rnd(i * 13 + k) * 0.5);
          return `${(ix + Math.cos(a) * rr * 1.3).toFixed(1)},${(iy + Math.sin(a) * rr).toFixed(1)}`;
        });
        return (
          <g key={i}>
            <path d={`M${pts.join(" L")} Z`} fill="#BFA77C" fillOpacity={clamp(draw * 1.5 - 0.5)} stroke={INK} strokeWidth={4} pathLength={1} strokeDasharray={`${clamp(draw * 1.3 - i * 0.05)} 1`} strokeLinejoin="round" />
            {draw > 0.8 && [0, 1, 2].map((k) => <path key={k} d={`M${ix - r * 0.6 + k * r * 0.4},${iy - 6} l8,-14 l8,14`} stroke={INK} strokeWidth={2.5} fill="none" opacity={0.7} />)}
          </g>
        );
      })}
      {draw > 0.6 && Array.from({ length: 14 }).map((_, k) => <path key={k} d={`M${-560 + (k % 5) * 260},${-240 + Math.floor(k / 5) * 220} q 18,-8 36,0 t 36,0`} stroke={INK} strokeWidth={2} fill="none" opacity={0.4} />)}
    </G>
  );
};
/** ink outline of a hand + arm + simple body; spread 0..1 = cyan line creeping from palm to shoulder then body glow */
export const InkArm: React.FC<P & { creep: number; body: number; fade?: number }> = ({ creep, body, fade = 0, ...p }) => (
  <G {...p}>
    <g opacity={1 - fade}>
      <path d="M-420,120 C-380,60 -330,40 -280,40 L120,-40 C180,-50 240,-60 300,-140 L560,-60 L480,320 L300,320 L320,-60 C260,0 200,20 140,40 L-280,170 C-320,190 -380,200 -420,180 Z" fill="#CDB993" opacity={0.9} />
      <path d="M-420,120 C-380,60 -330,40 -280,40 L120,-40 C180,-50 240,-60 300,-140" stroke={INK} strokeWidth={5} fill="none" />
      <path d="M-420,180 C-380,200 -320,190 -280,170 L140,40 C200,20 260,0 320,-60" stroke={INK} strokeWidth={5} fill="none" />
      <path d="M-420,120 C-470,100 -520,90 -560,110 M-420,140 C-480,140 -540,150 -580,170 M-420,160 C-470,180 -520,200 -560,220 M-420,180 C-450,220 -480,250 -510,270" stroke={INK} strokeWidth={5} fill="none" />
      <path d="M300,-140 C340,-200 420,-220 480,-200 L560,-60 L480,320 L300,320 L320,-60" stroke={INK} strokeWidth={4} fill="none" opacity={0.6} />
      <circle cx={430} cy={-290} r={70} fill="none" stroke={INK} strokeWidth={4} opacity={0.6} />
      <path d="M-450,150 C-300,130 -100,80 100,20 C200,-10 260,-60 310,-110" stroke={C.accent} strokeWidth={8} fill="none" pathLength={1} strokeDasharray={`${creep} 1`} strokeLinecap="round" opacity={0.9} />
      {body > 0 && <ellipse cx={440} cy={60} rx={160} ry={300} fill={C.accent} opacity={0.18 * body} />}
    </g>
  </G>
);
export const OldBook: React.FC<P & { open: number; t0: number }> = ({ open, t0, ...p }) => {
  const t = useT();
  if (open < 0.5) {
    return (
      <G {...p}>
        <rect x={-180} y={-240} width={360} height={480} rx={8} fill="#4A3424" stroke={INK} strokeWidth={5} />
        <rect x={-150} y={-210} width={300} height={420} fill="none" stroke="#C9B48E" strokeWidth={3} opacity={0.7} />
        <path d="M-60,-40 C-20,-80 40,-60 60,-20 L-40,40 Z" fill="none" stroke="#C9B48E" strokeWidth={3} opacity={0.8} />
      </G>
    );
  }
  const q = ((t - t0) * 1.2) % 1;
  return (
    <G {...p}>
      <path d="M0,-220 C-120,-250 -260,-240 -360,-210 L-360,240 C-260,210 -120,200 0,230 Z" fill="#E2D6B8" stroke={INK} strokeWidth={4} />
      <path d="M0,-220 C120,-250 260,-240 360,-210 L360,240 C260,210 120,200 0,230 Z" fill="#E9DFC7" stroke={INK} strokeWidth={4} />
      <g transform="translate(-180,-20) scale(0.8)">
        <path d="M-150,0 C-120,-40 -40,-60 60,-40 L150,-10 C160,0 150,10 140,12 L60,40 C-40,60 -120,40 -150,0 Z" fill="none" stroke={INK} strokeWidth={4} />
        {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${-90 + k * 50},-38 q 10,40 0,76`} stroke={INK} strokeWidth={2} fill="none" opacity={0.6} />)}
      </g>
      {Array.from({ length: 9 }).map((_, k) => <path key={k} d={`M${60},${-150 + k * 36} L${300 - (k % 3) * 30},${-150 + k * 36}`} stroke={INK} strokeWidth={3} opacity={k < 1 + Math.floor((t - t0) * 2) ? 0.55 : 0} />)}
      <g transform={`translate(${80 + q * 200},${-170 + Math.floor((t - t0) * 2) % 9 * 36}) rotate(-35)`}>
        <path d="M0,0 L-10,-160 C-30,-200 0,-240 20,-260 C20,-200 10,-170 6,-150 Z" fill="#F2EEE4" stroke={INK} strokeWidth={3} />
      </g>
    </G>
  );
};
