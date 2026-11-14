import React from "react";
import { AbsoluteFill } from "remotion";
import { C, H, rnd, Svg, useT, W } from "../lib";

export type WaterKind = "ocean" | "deep" | "river" | "murk" | "black" | "hud" | "brown";

const GRAD: Record<WaterKind, [string, string, string]> = {
  ocean: [C.litTop, C.litMid, C.litBot],
  deep: [C.bgTop, C.bgMid, C.bgBot],
  river: [C.riverTop, C.riverMid, C.riverBot],
  murk: ["#17130B", "#0E0B06", "#040302"],
  black: ["#081218", "#04090D", "#010304"],
  hud: ["#00100F", "#000909", "#000404"],
  brown: ["#3A2A1E", "#2A1E15", "#140E0A"],
};

/** Full-frame water gradient + vignette + light rays + particles (style_notes §1, §15). */
export const Water: React.FC<{
  kind?: WaterKind;
  rays?: boolean;
  particles?: boolean;
  surfaceY?: number; // if set: water starts here, warm air above (cross-section)
  dim?: number; // 0..1 extra darkness
  seed?: number;
  sky?: [string, string]; // air gradient above the surface (default warm dusk)
  children?: React.ReactNode; // drawn above the air, under rays/particles/vignette (e.g. stars, ice)
}> = ({ kind = "deep", rays, particles = true, surfaceY, dim = 0, seed = 1, sky, children }) => {
  const t = useT();
  const [a, b, c] = GRAD[kind];
  const silt = kind === "river" || kind === "murk" || kind === "brown";
  const top = surfaceY ?? 0;
  return (
    <AbsoluteFill>
      <Svg>
        <defs>
          <linearGradient id={`wg${kind}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={a} />
            <stop offset="0.45" stopColor={b} />
            <stop offset="1" stopColor={c} />
          </linearGradient>
          <linearGradient id="air" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={sky ? sky[0] : "#2F3034"} />
            <stop offset="1" stopColor={sky ? sky[1] : "#8E7B58"} />
          </linearGradient>
          <radialGradient id="vig" cx="0.5" cy="0.45" r="0.75">
            <stop offset="0.45" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.72" />
          </radialGradient>
          <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={silt ? "#E8C98A" : "#BFE6F2"} stopOpacity={silt ? 0.13 : 0.16} />
            <stop offset="1" stopColor={silt ? "#E8C98A" : "#BFE6F2"} stopOpacity="0" />
          </linearGradient>
          <radialGradient id="bok">
            <stop offset="0" stopColor={silt ? "#E9D3A2" : "#D8EEF5"} stopOpacity="0.5" />
            <stop offset="1" stopColor={silt ? "#E9D3A2" : "#D8EEF5"} stopOpacity="0" />
          </radialGradient>
        </defs>
        {surfaceY !== undefined && <rect x={0} y={0} width={W} height={surfaceY + 2} fill="url(#air)" />}
        <rect x={0} y={top} width={W} height={H - top} fill={`url(#wg${kind})`} />
        {children}
        {rays &&
          [0, 1, 2, 3, 4, 5, 6].map((i) => {
            const x = 120 + i * 270 + Math.sin(t * 0.35 + i * 1.7) * 40;
            const w = 70 + rnd(i + seed) * 120;
            const sk = 180 + rnd(i * 3 + seed) * 120;
            return (
              <polygon
                key={i}
                points={`${x},${top} ${x + w},${top} ${x + w + sk},${H} ${x + sk - w * 0.6},${H}`}
                fill="url(#ray)"
                opacity={0.55 + 0.45 * Math.sin(t * 0.6 + i)}
              />
            );
          })}
        {surfaceY !== undefined && <Surface y={surfaceY} silt={silt} />}
        {particles && <Particles silt={silt} seed={seed} top={top} />}
        <rect x={0} y={0} width={W} height={H} fill="url(#vig)" />
        {dim > 0 && <rect x={0} y={0} width={W} height={H} fill="#000" opacity={dim} />}
      </Svg>
    </AbsoluteFill>
  );
};

export const Surface: React.FC<{ y: number; silt?: boolean }> = ({ y, silt }) => {
  const t = useT();
  const pts: string[] = [];
  for (let x = -20; x <= W + 20; x += 20) {
    const yy = y + Math.sin(x / 90 + t * 1.6) * 3 + Math.sin(x / 37 - t * 2.3) * 1.5;
    pts.push(`${x},${yy.toFixed(1)}`);
  }
  return (
    <g>
      <polyline points={pts.join(" ")} fill="none" stroke={silt ? "#C9B07A" : "#9FD3E0"} strokeWidth={3} opacity={0.7} />
      <polyline points={pts.join(" ")} fill="none" stroke="#fff" strokeWidth={1} opacity={0.35} transform="translate(0,4)" />
    </g>
  );
};

export const Particles: React.FC<{ silt?: boolean; seed?: number; top?: number; n?: number }> = ({ silt, seed = 1, top = 0, n = 70 }) => {
  const t = useT();
  const col = silt ? "#D9C391" : "#CFE6EE";
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const r0 = rnd(i * 7 + seed);
        const r1 = rnd(i * 13 + seed * 3);
        const sp = 6 + r1 * 14;
        const x = ((r0 * W + t * sp * (silt ? 1.2 : 0.6) + Math.sin(t * 0.5 + i) * 10) % W + W) % W;
        const y0 = top + rnd(i * 5 + seed) * (H - top);
        const y = top + ((((y0 - top - t * sp * (silt ? 0.3 : 1)) % (H - top)) + (H - top)) % (H - top));
        const s = silt ? 1 + r1 * 2.2 : 0.8 + r1 * 1.6;
        return <circle key={i} cx={x} cy={y} r={s} fill={col} opacity={0.15 + 0.35 * rnd(i + 99)} />;
      })}
      {Array.from({ length: 12 }).map((_, i) => {
        const x = ((rnd(i * 17 + seed) * W + t * 4) % W + W) % W;
        const y = top + ((rnd(i * 23 + seed) * (H - top) - t * 6 + 4 * H) % (H - top));
        const r = 14 + rnd(i * 29) * 26;
        return <circle key={`b${i}`} cx={x} cy={y} r={r} fill="url(#bok)" opacity={0.18} />;
      })}
    </g>
  );
};

/** Slow push-in / drift camera (style_notes §7). */
export const Camera: React.FC<
  React.PropsWithChildren<{ from?: number; to?: number; dur?: number; t0?: number; ox?: number; oy?: number; dx?: number; dy?: number; shake?: number }>
> = ({ children, from = 1, to = 1.06, dur = 2.5, t0 = 0, ox = 960, oy = 540, dx = 0, dy = 0, shake = 0 }) => {
  const t = useT();
  const p = Math.min(1, Math.max(0, (t - t0) / dur));
  const s = from + (to - from) * p;
  const sx = shake ? Math.sin(t * 90) * shake : 0;
  const sy = shake ? Math.cos(t * 77) * shake : 0;
  return (
    <AbsoluteFill
      style={{
        transformOrigin: `${ox}px ${oy}px`,
        transform: `translate(${dx * p + sx}px, ${dy * p + sy}px) scale(${s})`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Desaturated "memory" overlay with grain. */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.12 }) => {
  const t = useT();
  const seed = Math.floor(t * 12);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <filter id={`gr${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
          <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 1.4 -0.4" />
        </filter>
        <rect width={W} height={H} filter={`url(#gr${seed})`} opacity={opacity} />
      </svg>
    </AbsoluteFill>
  );
};
