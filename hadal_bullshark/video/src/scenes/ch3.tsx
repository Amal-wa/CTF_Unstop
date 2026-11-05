import React from "react";
import { AbsoluteFill } from "remotion";
import { C, clamp, easeInOut, FONT, prog, range, rnd, Svg, useScene } from "../lib";
import { Camera, Water } from "../components/bg";
import { BullShark, GreatWhite, SharkTop, Swimmer } from "../components/creatures";
import { Caption, Label, Stamp, Tag } from "../components/text";
import { Counter, DrawPath, Rings } from "../components/viz";
import { Cup, Fin, Flag, Glass, Toggle, Tree } from "../components/icons";
import { FootageSlot } from "../components/footage";
import { geo, MapView } from "../components/map";

const SEA = "#0E3446";
const LAND = "#3A3A2A";

// S16 — Where exactly is this thing hunting? (top-down coast)
export const S16: React.FC = () => {
  const { t, at, dur } = useScene();
  const q = at("hunting");
  const coast = "M1080,-20 C1020,140 1160,260 1060,420 C980,560 1120,700 1040,860 C990,960 1060,1040 1030,1100 L1940,1100 L1940,-20 Z";
  return (
    <AbsoluteFill style={{ background: SEA }}>
      <Camera from={1} to={1.1} dur={dur}>
        <Svg>
          <rect width={1920} height={1080} fill={SEA} />
          <path d={coast} fill={LAND} />
          <path d={coast} fill="none" stroke="#C9B07A" strokeWidth={10} opacity={0.35} />
          <SharkTop x={range(t, [0, dur], [520, 860])} y={range(t, [0, dur], [760, 520])} s={0.9} rot={-35} />
          {t >= q && (
            <text x={1380} y={640} textAnchor="middle" fontFamily={FONT.head} fontSize={300} fill={C.accent} transform={`translate(1380,540) scale(${0.9 + 0.1 * prog(t, q, 0.18)}) translate(-1380,-540)`} opacity={prog(t, q, 0.12)}>?</text>
          )}
        </Svg>
      </Camera>
      <Label text="WHERE DOES IT HUNT?" t0={q} pos="top" />
    </AbsoluteFill>
  );
};

// small illustrated tiles for S17
const Tile: React.FC<{ kind: number; x: number; y: number }> = ({ kind, x, y }) => {
  const w = 300, h = 220;
  return (
    <g transform={`translate(${x - w / 2},${y - h / 2})`}>
      <clipPath id={`tile${kind}`}><rect width={w} height={h} rx={16} /></clipPath>
      <g clipPath={`url(#tile${kind})`}>
        <rect width={w} height={h} fill={kind < 2 ? SEA : "#46502F"} />
        {kind === 0 && <path d="M0,150 C80,130 160,170 300,140 L300,220 L0,220 Z" fill="#9A8A62" />}
        {kind === 1 && (
          <>
            <path d="M0,160 L300,160 L300,220 L0,220 Z" fill="#6A6458" />
            <rect x={60} y={70} width={20} height={90} fill="#6A6458" />
            <rect x={180} y={60} width={20} height={100} fill="#6A6458" />
            <path d="M100,110 L160,110 L150,128 L110,128 Z" fill="#B8B2A4" />
          </>
        )}
        {kind === 2 && (
          <>
            <rect width={110} height={h} fill={SEA} />
            <path d="M100,70 C160,90 220,80 300,100 L300,140 C220,120 160,130 100,150 Z" fill="#6B5534" />
          </>
        )}
        {kind === 3 && <path d="M0,90 C80,60 140,150 200,110 C240,84 270,100 300,90 L300,140 C270,150 240,134 200,160 C140,200 80,110 0,140 Z" fill="#6B5534" />}
        {kind === 4 && (
          <>
            <ellipse cx={150} cy={115} rx={110} ry={62} fill="#5A5034" />
            <Tree x={40} y={40} s={0.6} />
            <Tree x={260} y={190} s={0.6} />
            <Tree x={250} y={40} s={0.5} />
          </>
        )}
      </g>
      <rect width={w} height={h} rx={16} fill="none" stroke="#5A6266" strokeWidth={3} />
    </g>
  );
};

// S17 — Shallow coasts, harbors, river mouths, rivers, lakes
export const S17: React.FC = () => {
  const { t, at, dur } = useScene();
  const words = [0.05, at("harbors"), at("mouths"), at("rivers"), at("lakes")];
  const places = at("places");
  const foot = Math.min(1.8, words[1] - 0.1);
  const xs = [220, 590, 960, 1330, 1700];
  const y = 520;
  if (t < foot) {
    return (
      <AbsoluteFill>
        <FootageSlot slot="S17">
          <AerialRiver t0={0} />
        </FootageSlot>
        <Label text="COASTS" t0={0.05} pos="bottom" />
      </AbsoluteFill>
    );
  }
  let k = 0;
  for (let i = 0; i < 5; i++) if (t >= words[i]) k = i;
  const prev = Math.max(0, k - 1);
  const pp = range(t, [words[k], words[k] + 0.5], [0, 1], easeInOut);
  const fx = k === 0 ? xs[0] : xs[prev] + (xs[k] - xs[prev]) * pp;
  const wide = range(t, [places, places + 0.8], [0, 1], easeInOut);
  const z = 1.7 * (1 - wide) + 1 * wide;
  const cx = fx * (1 - wide) + 960 * wide;
  const pathD = `M${xs[0]},${y} L${xs[4]},${y}`;
  const pathP = clamp((fx - xs[0]) / (xs[4] - xs[0]));
  return (
    <AbsoluteFill>
      <Water kind="deep" />
      <AbsoluteFill style={{ transform: `translate(${960 - cx * z}px, ${540 - y * z}px) scale(${z})`, transformOrigin: "0 0" }}>
        <Svg>
          <path d={pathD} stroke="#3A464C" strokeWidth={6} strokeDasharray="14 14" />
          <DrawPath d={pathD} p={wide > 0 ? 1 : pathP} w={6} />
          {xs.map((x, i) => (
            <g key={i} opacity={t >= words[i] - 0.3 || wide > 0 ? 1 : 0.35}>
              <Tile kind={i} x={x} y={y} />
            </g>
          ))}
          <SharkTop x={wide > 0 ? xs[4] : fx} y={y - 150} s={0.45} />
          {["COASTS", "HARBORS", "RIVER MOUTHS", "RIVERS", "LAKES"].map((l, i) =>
            i === 2 ? null : t >= words[i] ? (
              <text key={l} x={xs[i]} y={y + 170} textAnchor="middle" fontFamily={FONT.head} fontSize={40} letterSpacing="0.04em" fill={i >= 3 ? C.accent : C.white} opacity={prog(t, words[i], 0.2)}>
                {l}
              </text>
            ) : null,
          )}
        </Svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** flat aerial of a winding brown river (fallback for real footage slots) */
export const AerialRiver: React.FC<{ t0: number; mouth?: boolean }> = ({ mouth }) => {
  const { t } = useScene();
  const d = "M-100,860 C300,700 420,980 760,760 C1040,580 980,300 1300,260 C1560,230 1700,60 2040,40";
  return (
    <AbsoluteFill style={{ background: "#3A4430" }}>
      <AbsoluteFill style={{ transform: `scale(${1.05 + t * 0.02}) translate(${-t * 8}px, ${t * 4}px)` }}>
        <Svg>
          {Array.from({ length: 40 }).map((_, i) => (
            <circle key={i} cx={rnd(i) * 1920} cy={rnd(i + 50) * 1080} r={30 + rnd(i + 9) * 50} fill="#2F3826" opacity={0.7} />
          ))}
          {mouth && <path d="M1300,-50 C1500,300 1400,700 1700,1130 L1980,1130 L1980,-50 Z" fill={SEA} />}
          <path d={d} stroke="#5B4528" strokeWidth={150} fill="none" strokeLinecap="round" />
          <path d={d} stroke="#6B5534" strokeWidth={110} fill="none" strokeLinecap="round" />
          <path d={d} stroke="#8B7350" strokeWidth={6} fill="none" strokeDasharray="30 60" strokeDashoffset={-t * 40} opacity={0.5} />
        </Svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.65) 100%)" }} />
    </AbsoluteFill>
  );
};

// osmoregulation cutaway helpers
const Flow: React.FC<{ cx: number; cy: number; inward: boolean; n: number; t: number; t0: number; color: string; shape: "chev" | "dot" | "drop"; rx?: number; ry?: number; scale?: number }> = ({
  cx, cy, inward, n, t, t0, color, shape, rx = 560, ry = 260, scale = 1,
}) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const a = (i / n) * Math.PI * 2 + rnd(i) * 0.4;
      const ph = (((t - t0) * 0.6 + rnd(i * 3)) % 1 + 1) % 1;
      if (t < t0) return null;
      const r0 = inward ? 1.35 : 0.55;
      const r1 = inward ? 0.75 : 1.4;
      const r = r0 + (r1 - r0) * ph;
      const x = cx + Math.cos(a) * rx * r;
      const y = cy + Math.sin(a) * ry * r;
      const op = Math.sin(ph * Math.PI);
      const deg = (a * 180) / Math.PI + (inward ? 180 : 0);
      return shape === "chev" ? (
        <path key={i} d="M-14,-14 L6,0 L-14,14" stroke={color} strokeWidth={6} fill="none" transform={`translate(${x},${y}) rotate(${deg}) scale(${scale})`} opacity={op} strokeLinecap="round" />
      ) : shape === "drop" ? (
        <circle key={i} cx={x} cy={y} r={11 * scale} fill={color} opacity={op * 0.85} />
      ) : (
        <circle key={i} cx={x} cy={y} r={7 * scale} fill={color} opacity={op} />
      );
    })}
  </g>
);

// S18 — For almost every shark, freshwater is a death trap
export const S18: React.FC = () => {
  const { t, at, dur } = useScene();
  const trap = at("trap");
  const fl = at("floods");
  const flash = t >= fl ? 0.5 + 0.5 * Math.sin((t - fl) * 8) : 0;
  return (
    <AbsoluteFill>
      <Water kind="river" />
      <Camera from={1} to={1.08} dur={dur}>
        <Svg>
          <g opacity={0.9}>
            <GreatWhite x={960} y={560} s={1.0} id="s18" />
          </g>
          <ellipse cx={980} cy={570} rx={560} ry={210} fill="none" stroke={C.accent} strokeWidth={6} opacity={flash * 0.8} strokeDasharray="20 14" />
          <Flow cx={980} cy={570} inward n={22} t={t} t0={fl} color="#5FB4E0" shape="chev" />
          <Flow cx={980} cy={570} inward={false} n={18} t={t} t0={fl + 0.4} color="#F2F2F2" shape="dot" />
        </Svg>
      </Camera>
      <Label text="FRESH WATER = {DEATH TRAP}" t0={trap} pos="top" />
      <Caption text="water in  ·  salt out" t0={fl} x={960} y={930} size={34} color={C.white} />
    </AbsoluteFill>
  );
};

// S19 — The bull shark has a workaround (salt gland down, kidneys flush water)
export const S19: React.FC = () => {
  const { t, at, dur } = useScene();
  const gl = at("gland");
  const kid = at("kidneys");
  const glandFlow = 1 - 0.75 * prog(t, gl + 0.6, 1.2);
  return (
    <AbsoluteFill>
      <Water kind="river" />
      <Camera from={1} to={1.06} dur={dur}>
        <Svg>
          <g opacity={0.92}>
            <BullShark x={960} y={560} s={1.0} id="s19" />
          </g>
          {/* salt stays inside */}
          {Array.from({ length: 16 }).map((_, i) => (
            <circle key={i} cx={700 + rnd(i) * 560 + Math.sin(t * 2 + i) * 6} cy={520 + rnd(i + 7) * 90 + Math.cos(t * 2 + i) * 6} r={7} fill="#F2F2F2" opacity={0.85} />
          ))}
          {/* salt gland (near the tail) */}
          {t >= gl && (
            <g opacity={prog(t, gl, 0.25)}>
              <ellipse cx={640} cy={600} rx={40} ry={22} fill={C.accent} />
              <path d={`M640,622 L640,${622 + 160 * glandFlow}`} stroke="#F2F2F2" strokeWidth={10} strokeLinecap="round" />
              <path d={`M622,${606 + 160 * glandFlow} L640,${634 + 160 * glandFlow} L658,${606 + 160 * glandFlow}`} stroke="#F2F2F2" strokeWidth={8} fill="none" />
            </g>
          )}
          {/* kidneys along the back */}
          {t >= kid && (
            <g opacity={prog(t, kid, 0.25)}>
              <path d="M760,505 C800,480 900,480 960,500 C930,520 820,524 760,505 Z" fill={C.accent} />
              {Array.from({ length: 10 }).map((_, i) => {
                const ph = (((t - kid) * 0.8 + i / 10) % 1);
                return <circle key={i} cx={560 - ph * 40 + Math.sin(i) * 20} cy={640 + ph * 300} r={16 * (0.6 + ph * 0.6)} fill="#CFE6EE" opacity={(1 - ph) * prog(t, kid + 0.3, 0.6)} />;
              })}
            </g>
          )}
        </Svg>
      </Camera>
      <Label text="SALT GLAND: {TURNED DOWN}" t0={gl} pos="top" size={42} />
      <Label text="KIDNEYS: {FLUSH WATER}" t0={kid} pos="bottom" size={46} />
    </AbsoluteFill>
  );
};

// S20 — sea mode → river mode; coffee vs water
export const S20: React.FC = () => {
  const { t, at, dur } = useScene();
  const sw = at("switch");
  const flip = at("river");
  const coffee = at("coffee");
  if (t >= coffee - 0.1) {
    return (
      <AbsoluteFill>
        <Water kind="deep" />
        <Camera from={1} to={1.06} dur={dur - coffee} t0={coffee}>
          <Svg>
            <g transform="translate(0,-40)">
              <Cup x={700} y={520} s={1.6} />
              <path d="M840,520 L1040,520" stroke={C.white} strokeWidth={8} />
              <path d="M1020,496 L1050,520 L1020,544" stroke={C.white} strokeWidth={8} fill="none" />
              <path d="M900,450 L990,590" stroke={C.accent} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={`${prog(t, coffee + 0.8, 0.25)} 1`} />
              <Glass x={1200} y={520} s={1.6} />
            </g>
            <g transform="translate(960,980) scale(0.42)">
              <Swimmer x={0} y={-400} s={1} shrug={0.5 + 0.5 * Math.sin(Math.max(0, t - coffee) * 5)} kick={0} />
            </g>
          </Svg>
        </Camera>
      </AbsoluteFill>
    );
  }
  const on = range(t, [flip, flip + 0.25], [0, 1], easeInOut);
  return (
    <AbsoluteFill>
      <Water kind={on > 0.5 ? "river" : "deep"} />
      <Camera from={1} to={1.08} dur={coffee}>
        <Svg>
          <Toggle x={960} y={520} s={1.4} on={on} />
        </Svg>
      </Camera>
      <Label text="SEA MODE → {RIVER MODE}" t0={sw} pos="bottom" />
    </AbsoluteFill>
  );
};

/** helper: translate so that map point (px,py) lands at screen (sx,sy) at scale w/mapW */
const place = (k: keyof typeof geo, w: number, px: number, py: number, sx: number, sy: number) => {
  const g = geo[k] as unknown as { w: number };
  const s = w / g.w;
  return { x: sx - px * s, y: sy - py * s, s };
};

// S21 — 1937, Mississippi River near Alton, Illinois
export const S21: React.FC = () => {
  const { t, at, dur } = useScene();
  const y37 = at("1937");
  const foot = Math.min(2.2, y37 - 0.1);
  if (t < foot) {
    return (
      <FootageSlot slot="S21">
        <AerialRiver t0={0} />
      </FootageSlot>
    );
  }
  const g = geo.us;
  const [gx, gy] = g.gulf as unknown as number[];
  const [ax, ay] = g.alton as unknown as number[];
  const p = place("us", 2700, (gx + ax) / 2, (gy + ay) / 2, 960, 560);
  const grow = range(t, [at("caught"), at("alton")], [0, 1], easeInOut);
  const km = at("kilometers");
  return (
    <AbsoluteFill style={{ background: "#0B1A22" }}>
      <Camera from={1} to={1.08} dur={dur - foot} t0={foot}>
        <Svg>
          <g transform={`translate(${p.x},${p.y}) scale(${p.s})`}>
            <path d={g.land} fill="#26343A" stroke="#3A4A52" strokeWidth={1.5 / p.s} />
            <path d={g.usa} fill="#2E3F46" />
            <path d={g.states} fill="none" stroke="#45565E" strokeWidth={1 / p.s} />
            <path d={g.river} fill="none" stroke="#4E6A78" strokeWidth={3 / p.s} />
            <DrawPath d={g.river} p={grow} w={5 / p.s} glow />
          </g>
          {grow >= 0.999 && <Rings x={p.x + ax * p.s} y={p.y + ay * p.s} t0={at("alton")} n={2} r={60} />}
          {grow >= 0.999 && <circle cx={p.x + ax * p.s} cy={p.y + ay * p.s} r={12} fill={C.accent} />}
          <circle cx={p.x + gx * p.s} cy={p.y + gy * p.s} r={9} fill={C.white} />
        </Svg>
      </Camera>
      <Caption text="GULF OF MEXICO" t0={foot} x={p.x + gx * p.s} y={p.y + gy * p.s + 50} size={24} upper />
      <Caption text="ALTON, ILLINOIS" t0={at("alton")} x={p.x + ax * p.s + 30} y={p.y + ay * p.s} align="left" size={30} color={C.white} upper />
      <Tag text="1937" t0={y37} x={180} y={90} />
      <Label text="1,000+ KM FROM THE SEA" accent t0={km} pos="bottom" />
    </AbsoluteFill>
  );
};

// S22 — ~4,000 km up the Amazon, near Iquitos
export const S22: React.FC = () => {
  const { t, at, dur } = useScene();
  const g = geo.sa;
  const [mx, my] = g.mouth as unknown as number[];
  const [ix, iy] = g.iquitos as unknown as number[];
  const p = place("sa", 2100, (mx + ix) / 2, (my + iy) / 2, 960, 520);
  const start = 0.3;
  const am = at("amazon");
  const grow = range(t, [start, am + 0.3], [0, 1], easeInOut);
  const jungle = at("jungle");
  const IX = p.x + ix * p.s, IY = p.y + iy * p.s;
  return (
    <AbsoluteFill style={{ background: "#0B1A22" }}>
      <Camera from={1} to={1.1} dur={dur} ox={IX} oy={IY}>
        <Svg>
          <g transform={`translate(${p.x},${p.y}) scale(${p.s})`}>
            <path d={g.land} fill="#26343A" stroke="#3A4A52" strokeWidth={1.5 / p.s} />
            <path d={g.river} fill="none" stroke="#4E6A78" strokeWidth={3 / p.s} />
            <DrawPath d={g.river} p={grow} w={5 / p.s} glow />
          </g>
          {t >= jungle &&
            Array.from({ length: 9 }).map((_, i) => (
              <g key={i} opacity={prog(t, jungle + i * 0.05, 0.2)}>
                <Tree x={IX - 160 + (i % 3) * 160 + rnd(i) * 40} y={IY - 120 + Math.floor(i / 3) * 130 + (i === 4 ? 999 : 0)} s={0.9} />
              </g>
            ))}
          {grow >= 0.999 && <circle cx={IX} cy={IY} r={12} fill={C.accent} />}
          <circle cx={p.x + mx * p.s} cy={p.y + my * p.s} r={9} fill={C.white} />
        </Svg>
      </Camera>
      <Caption text="ATLANTIC" t0={0} x={p.x + mx * p.s + 20} y={p.y + my * p.s - 50} size={24} upper />
      <Caption text="IQUITOS, PERU" t0={am} x={IX} y={IY + 60} size={30} color={C.white} upper />
      {t < am + 0.3 && <Counter x={(p.x + mx * p.s + IX) / 2} y={IY - 150} t0={start} d={am + 0.3 - start} to={4000} prefix="~" suffix=" KM" size={60} box />}
      <Label text="~4,000 KM UP THE {AMAZON}" t0={am} t1={jungle - 0.1} pos="bottom" />
      <Label text="IN THE {JUNGLE}" t0={jungle} pos="bottom" />
    </AbsoluteFill>
  );
};

// S23 — Lake Nicaragua: not a new species; jumping rapids
export const S23: React.FC = () => {
  const { t, at, dur } = useScene();
  const rap = at("rapids");
  if (t >= rap - 0.1) return <Rapids t0={rap} jump={at("jumping")} dur={dur} />;
  const g = geo.ni;
  const p = place("ni", 1500, 700, 960, 820, 560);
  const sp = at("species");
  const no = at("weren't");
  const bull = at("bull");
  const car = at("caribbean");
  const riverP = range(t, [car, car + 1.0], [0, 1], easeInOut);
  return (
    <AbsoluteFill style={{ background: "#0B1A22" }}>
      <Camera from={1} to={1.08} dur={rap}>
        <Svg>
          <g transform={`translate(${p.x},${p.y}) scale(${p.s})`}>
            <path d={g.land} fill="#26343A" stroke="#3A4A52" strokeWidth={1.5} />
            <path d={g.nic} fill="#2E3F46" />
            <path d={g.lake} fill={C.accent} opacity={0.25 + 0.15 * Math.sin(t * 3)} stroke={C.accent} strokeWidth={3} />
            <path d={g.river} fill="none" stroke="#4E6A78" strokeWidth={3} />
            {t >= car && <DrawPath d={g.river} p={riverP} w={6} glow />}
          </g>
          {t >= car && <SharkTop x={p.x + 1300 * p.s} y={p.y + 1000 * p.s} s={0.35} rot={160} />}
        </Svg>
        {t >= sp && (
          <div style={{ position: "absolute", left: 1290, top: 300, width: 460, height: 150, background: C.box, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", opacity: prog(t, sp, 0.2), fontFamily: FONT.head, fontSize: 44, color: C.white, letterSpacing: "0.04em" }}>
            NEW SPECIES?
          </div>
        )}
        <Stamp text="NO." t0={no} x={1620} y={440} size={64} />
      </Camera>
      <Caption text="LAKE NICARAGUA" t0={0.2} x={p.x + 700 * p.s} y={p.y + 960 * p.s + 140} size={28} color={C.white} upper />
      <Label text="NO. {BULL SHARKS.}" t0={bull} pos="bottom" />
    </AbsoluteFill>
  );
};

const Rapids: React.FC<{ t0: number; jump: number; dur: number }> = ({ t0, jump, dur }) => {
  const { t } = useScene();
  // steps rise to the left (lake), shark jumps upstream (right → left)
  const steps = [
    [1500, 760],
    [1080, 660],
    [660, 560],
    [-100, 460],
  ];
  let d = "M2000,1100 L2000,860 L1500,860";
  steps.forEach(([x, y], i) => {
    d += ` L${x},${y + 100} L${x},${y}`;
    if (i < steps.length - 1) d += ` L${steps[i + 1][0]},${y}`;
  });
  d += " L-100,1100 Z";
  const j1 = jump - 0.2, j2 = jump + 1.1;
  const hop = (tt: number, a: number) => (tt < a ? 0 : tt < a + 0.7 ? Math.sin(((tt - a) / 0.7) * Math.PI) : 0);
  const x = range(t, [t0, j1, j1 + 0.7, j2, j2 + 0.7, dur], [1800, 1560, 1180, 1140, 760, 620], easeInOut);
  const baseY = range(t, [t0, j1 + 0.7, j2 + 0.7], [900, 800, 700]);
  const y = baseY - 170 * Math.max(hop(t, j1), hop(t, j2));
  return (
    <AbsoluteFill>
      <Water kind="river" particles={false} surfaceY={300} rays />
      <Camera from={1} to={1.06} dur={dur - t0} t0={t0}>
        <Svg>
          <path d={d} fill="#3B2E1B" />
          {steps.slice(0, 3).map(([sx, sy], i) => (
            <g key={i}>
              <rect x={sx - 14} y={sy} width={28} height={100} fill="#E8E2D2" opacity={0.25 + 0.15 * Math.sin(t * 9 + i)} />
              <Rings x={sx} y={sy + 100} t0={t0} n={2} r={30} color="#E8E2D2" w={2} />
            </g>
          ))}
          <BullShark x={x} y={y} s={0.32} flip rot={hop(t, j1) + hop(t, j2) > 0.05 ? 18 : 0} id="s23r" />
          {[j1, j2].map((jj, i) => (t > jj + 0.62 ? <Rings key={i} x={range(t, [jj, jj + 0.7], [1560, 1180])} y={baseY} t0={jj + 0.62} n={2} r={60} color="#E8E2D2" w={3} once /> : null))}
        </Svg>
      </Camera>
      <Label text="{JUMPING} RAPIDS" t0={jump} pos="top" />
    </AbsoluteFill>
  );
};

// S24 — Australia, 1996 flood: sharks washed into a golf course lake
export const S24: React.FC = () => {
  const { t, at, dur } = useScene();
  const y96 = at("1996");
  const down = at("down");
  const stayed = at("stayed");
  const flood = t < down ? range(t, [y96, y96 + 2.5], [0, 1], easeInOut) : range(t, [down, down + 1.5], [1, 0], easeInOut);
  const lake = { x: 1220, y: 560 };
  return (
    <AbsoluteFill style={{ background: "#3E5232" }}>
      <Camera from={1} to={1.22} dur={dur} ox={lake.x} oy={lake.y} dx={-60} dy={-20}>
        <Svg>
          <rect width={1920} height={1080} fill="#3E5232" />
          <path d="M900,180 C1200,120 1600,220 1700,420 C1800,640 1600,900 1250,940 C980,970 820,760 860,520 C880,380 820,240 900,180 Z" fill="#577347" />
          <circle cx={1550} cy={300} r={60} fill="#6E8C5A" />
          <ellipse cx={lake.x} cy={lake.y} rx={210} ry={130} fill="#4A4630" stroke="#C9B07A" strokeWidth={4} strokeOpacity={0.4} />
          <path d="M-50,-50 C200,200 160,500 360,700 C520,860 480,1000 560,1150 L300,1150 C240,1000 260,880 120,720 C-40,540 -40,200 -200,-50 Z" fill="#5B4528" />
          <path d="M-50,-50 C200,200 160,500 360,700 C520,860 480,1000 560,1150 L300,1150 C240,1000 260,880 120,720 C-40,540 -40,200 -200,-50 Z" fill="#6B5534" transform="translate(30,0) scale(0.97)" />
          <rect width={1920} height={1080} fill="#5A4528" opacity={flood * 0.75} />
          {flood > 0.05 &&
            Array.from({ length: 26 }).map((_, i) => {
              const yy = 60 + i * 40;
              const off = ((t * (120 + (i % 5) * 30) + i * 173) % 2400) - 300;
              return <path key={i} d={`M${off},${yy} q 60,-12 120,0 t 120,0`} stroke="#D9C08A" strokeWidth={5} fill="none" opacity={0.6 * flood} />;
            })}
          {[0, 1, 2].map((i) => {
            const sx = range(t, [y96 + 0.8 + i * 0.3, down], [240 + i * 30, lake.x - 80 + i * 70], easeInOut);
            const sy = range(t, [y96 + 0.8 + i * 0.3, down], [500 + i * 90, lake.y - 40 + i * 40], easeInOut);
            const circ = t > down ? (t - down) * 0.8 + i * 2 : 0;
            return (
              <SharkTop key={i} x={t > down ? lake.x + Math.cos(circ) * 120 : sx} y={t > down ? lake.y + Math.sin(circ) * 60 : sy} s={0.38} color="#8E959A" rot={t > down ? (circ * 180) / Math.PI + 90 : 10} opacity={t > y96 + 0.6 ? 1 : 0} />
            );
          })}
        </Svg>
      </Camera>
      <Tag text="AUSTRALIA · 1996 FLOOD" t0={y96} />
      <Label text="THE SHARKS {STAYED.}" t0={stayed} pos="bottom" />
    </AbsoluteFill>
  );
};

// S25 — ~17 years; the safe option
export const S25: React.FC = () => {
  const { t, at, dur } = useScene();
  const yrs = at("17");
  const ball = at("ball");
  const safe = at("safe");
  const fl = ball - 0.9;
  const bp = range(t, [fl, ball], [0, 1]);
  const bx = 300 + (1150 - 300) * bp;
  const by = 520 - Math.sin(bp * Math.PI) * 360 + bp * 160;
  return (
    <AbsoluteFill style={{ background: "#3E5232" }}>
      <Camera from={1} to={1.08} dur={dur}>
        <Svg>
          <rect width={1920} height={1080} fill="#577347" />
          <ellipse cx={1150} cy={700} rx={560} ry={250} fill="#4A4630" stroke="#C9B07A" strokeWidth={5} strokeOpacity={0.35} />
          <circle cx={300} cy={520} r={120} fill="#6E8C5A" />
          <Flag x={300} y={520} s={1} />
          {(() => {
            const fx = 1150 + Math.cos(t * 0.6) * 300;
            const fy = 720 + Math.sin(t * 0.6) * 90;
            return (
              <g>
                <path d={`M${fx - 70},${fy + 4} Q${fx - 20},${fy + 18} ${fx + 30},${fy + 4}`} stroke="#C9B07A" strokeWidth={3} fill="none" opacity={0.5} />
                <Fin x={fx} y={fy} s={0.9} color="#55595C" />
              </g>
            );
          })()}
          {t >= fl && t < ball && <circle cx={bx} cy={by} r={12} fill="#F4F4F0" />}
          <Rings x={1150} y={680} t0={ball} n={3} r={80} color="#E8E2D2" w={3} once />
        </Svg>
      </Camera>
      <Counter x={1500} y={210} t0={yrs - 0.6} d={0.8} from={0} to={17} prefix="~" suffix=" YEARS" size={70} box />
      <Label text="THE {SAFE OPTION.}" t0={safe} pos="bottom" />
    </AbsoluteFill>
  );
};
