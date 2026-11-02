import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { C, clamp, easeInOut, H, prog, rnd, Svg, useT, W } from "../lib";
import { Particles, Surface } from "./bg";
import { Fish } from "./creatures";

// ------------------------------------------------------------------ beats (video #2 Fix 1)
/** beat times: 0 + anchors, with extra beats inserted so no gap exceeds maxGap */
export type Beats = number[] & { seg?: number[]; sub?: number[] };
export const beatTimes = (anchors: number[], dur: number, maxGap = 2.6): Beats => {
  const a = [0, ...anchors.filter((x) => x > 0.3 && x < dur - 0.35)].sort((x, y) => x - y);
  const b: number[] = [];
  a.forEach((x) => {
    if (!b.length || x - b[b.length - 1] > 0.6) b.push(x);
  });
  const ends = [...b, dur];
  const out: Beats = [];
  out.seg = [];
  out.sub = [];
  for (let i = 0; i < b.length; i++) {
    const gap = ends[i + 1] - ends[i];
    const n = Math.max(0, Math.ceil(gap / maxGap) - 1);
    for (let k = 0; k <= n; k++) {
      out.push(ends[i] + (gap * k) / (n + 1));
      out.seg.push(i); // which anchor segment (0 = scene start)
      out.sub.push(k); // 0 = the anchor itself, >0 = inserted beat
    }
  }
  return out;
};
export type Frame = { z: number; x: number; y: number };
export const beatIndex = (beats: number[], t: number) => {
  let i = 0;
  for (let k = 0; k < beats.length; k++) if (t >= beats[k]) i = k;
  return i;
};
/** Hard-cut camera: each beat has its own framing (zoom z centered on x,y) + a 1.00→1.06 push. */
/** frames are per beat; with bySeg, frames are per anchor (scene start + each trigger word) and inserted beats get an automatic reframe.
 *  strong = alternate wide / close-up so every beat reads as a visible change even in dark or low-contrast scenes.
 *  Reframes are eased camera moves (≈0.7 s, user fix #4), not instant jumps, and only ever move IN within a scene (user fix #5). */
export const BeatCam: React.FC<React.PropsWithChildren<{ beats: Beats; frames: Frame[]; push?: number; bySeg?: boolean; strong?: boolean; move?: number }>> = ({
  beats, frames, push = 0.05, bySeg, strong, move = 0.7, children,
}) => {
  const t = useT();
  // raw framing for beat i (per anchor with bySeg; strong = progressive push-in for low-contrast scenes)
  const raw = (i: number): Frame => {
    let f = frames[i % frames.length];
    if (bySeg && beats.seg && beats.sub) {
      const a = frames[Math.min(beats.seg[i], frames.length - 1)];
      const k = beats.sub[i];
      f = k === 0 ? a : { z: a.z * 1.2, x: a.x + (k % 2 ? 60 : -60), y: a.y + 25 };
    }
    if (strong) f = { z: i === 0 ? 1 : Math.min(1.85, 1 + 0.3 * i), x: f.x === 960 && f.y === 540 ? 960 + (i % 2 ? -200 : 200) : f.x, y: f.y };
    return f;
  };
  // user fix #5: the camera only moves IN within a scene (never zooms back out).
  // base[i] = max(wanted zoom, where the previous beat ended); a wider framing becomes a pan at the current zoom.
  const MAXZ = 2.4;
  const len = (k: number) => Math.max(0.5, (beats[k + 1] ?? beats[k] + 2.5) - beats[k]);
  const i = beatIndex(beats, t);
  const base: number[] = [];
  for (let k = 0; k <= i; k++) base.push(Math.min(MAXZ, Math.max(1, raw(k).z, k ? base[k - 1] * (1 + push) : 0)));
  const cur = raw(i);
  const t0 = beats[i];
  const sCur = Math.min(MAXZ * (1 + push), base[i] * (1 + push * clamp((t - t0) / len(i))));
  let s = sCur, fx = cur.x, fy = cur.y;
  if (i > 0) {
    const prev = raw(i - 1);
    const sPrev = Math.min(MAXZ * (1 + push), base[i - 1] * (1 + push));
    const d = Math.min(move, 0.5 * len(i));
    const p = Easing.inOut(Easing.cubic)(clamp((t - t0) / d));
    s = Math.exp(Math.log(sPrev) + (Math.log(Math.max(sCur, sPrev)) - Math.log(sPrev)) * p);
    fx = prev.x + (cur.x - prev.x) * p;
    fy = prev.y + (cur.y - prev.y) * p;
  }
  // keep the frame covered: never pan past the world's edges (no black borders)
  const tx = Math.min(0, Math.max(1920 - 1920 * s, 960 - fx * s));
  const ty = Math.min(0, Math.max(1080 - 1080 * s, 540 - fy * s));
  return (
    <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${s})` }}>
      {children}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ tropical shallows (spec 2.1)
export const SHALLOWS = { waterTop: "#123A3E", waterBot: "#0A2226", sandTop: "#4A4434", sandBot: "#2E2A20", night: "#1E1C16" };

export const Shallows: React.FC<{ surfaceY?: number; sandY?: number; rays?: boolean; night?: boolean; shore?: boolean; dim?: number }> = ({
  surfaceY = 150, sandY = 760, rays = true, night, shore = true, dim = 0,
}) => {
  const t = useT();
  const sand: string[] = [];
  for (let x = -20; x <= W + 20; x += 40) sand.push(`${x},${sandY + Math.sin(x / 140) * 14 + Math.sin(x / 47) * 5}`);
  return (
    <AbsoluteFill>
      <Svg>
        <defs>
          <linearGradient id="shAir" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={night ? "#05080C" : "#2C3236"} />
            <stop offset="1" stopColor={night ? "#141A20" : "#5E655B"} />
          </linearGradient>
          <linearGradient id="shWater" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={night ? "#0A1A1D" : SHALLOWS.waterTop} />
            <stop offset="1" stopColor={night ? "#041012" : SHALLOWS.waterBot} />
          </linearGradient>
          <linearGradient id="shSand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={night ? "#2A281E" : SHALLOWS.sandTop} />
            <stop offset="1" stopColor={night ? "#141209" : SHALLOWS.sandBot} />
          </linearGradient>
          <linearGradient id="shRay" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#CFEFE8" stopOpacity="0.16" />
            <stop offset="1" stopColor="#CFEFE8" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="shVig" cx="0.5" cy="0.45" r="0.75">
            <stop offset="0.45" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.7" />
          </radialGradient>
          <radialGradient id="bok">
            <stop offset="0" stopColor="#D8EEF5" stopOpacity="0.5" />
            <stop offset="1" stopColor="#D8EEF5" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={W} height={surfaceY + 2} fill="url(#shAir)" />
        <rect y={surfaceY} width={W} height={H - surfaceY} fill="url(#shWater)" />
        {rays && !night &&
          [0, 1, 2, 3, 4, 5].map((i) => {
            const x = 140 + i * 320 + Math.sin(t * 0.5 + i * 1.7) * 40;
            const w = 80 + rnd(i) * 110;
            return <polygon key={i} points={`${x},${surfaceY} ${x + w},${surfaceY} ${x + w + 200},${sandY} ${x + 120},${sandY}`} fill="url(#shRay)" opacity={0.6 + 0.4 * Math.sin(t * 0.8 + i)} />;
          })}
        {/* caustic shimmer on the sand */}
        <polygon points={`${sand.join(" ")} ${W + 20},${H} -20,${H}`} fill="url(#shSand)" />
        {!night &&
          Array.from({ length: 14 }).map((_, i) => (
            <path key={i} d={`M${rnd(i) * W},${sandY + 30 + rnd(i + 5) * 220} q 30,-10 60,0 t 60,0`} stroke="#8E9A86" strokeWidth={2} fill="none" opacity={0.12 + 0.12 * Math.sin(t * 2 + i)} />
          ))}
        {Array.from({ length: 22 }).map((_, i) => (
          <path key={`r${i}`} d={`M${rnd(i + 30) * W - 60},${sandY + 40 + rnd(i + 60) * 260} q 40,-12 80,0`} stroke="#23201A" strokeWidth={3} fill="none" opacity={0.35} />
        ))}
        {shore && <path d={`M${W - 420},${surfaceY - 2} C${W - 300},${surfaceY - 30} ${W - 160},${surfaceY - 60} ${W + 20},${surfaceY - 80} L${W + 20},${surfaceY + 4} Z`} fill={night ? "#1C1A14" : "#6A604A"} />}
        <Surface y={surfaceY} />
        <Particles seed={7} top={surfaceY} n={50} />
        <rect width={W} height={H} fill="url(#shVig)" />
        {dim > 0 && <rect width={W} height={H} fill="#000" opacity={dim} />}
      </Svg>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ ConeShell (geography cone), the only warm colours
const SHELL = "M0,66 C14,44 38,30 72,24 L284,57 C298,61 300,70 286,75 L72,110 C38,104 14,90 0,66 Z";
const smooth = (pts: [number, number][]) => {
  // closed Catmull-Rom → cubic Bézier path (soft, map-like patches instead of jagged polygons)
  const n = pts.length;
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + " Z";
};
const blobs = Array.from({ length: 30 }).map((_, i) => {
  const cx = 60 + rnd(i * 3.1) * 235;
  const cy = 26 + rnd(i * 7.3) * 84;
  const r = 5 + rnd(i * 1.7) * 14;
  const pts = Array.from({ length: 9 }).map((__, k) => {
    const a = (k / 9) * Math.PI * 2;
    const rr = r * (0.6 + rnd(i * 11 + k) * 0.6);
    return [cx + Math.cos(a) * rr * 1.6, cy + Math.sin(a) * rr] as [number, number];
  });
  return smooth(pts);
});
const dots = Array.from({ length: 70 }).map((_, i) => [62 + rnd(i * 5.7) * 230, 28 + rnd(i * 2.9) * 80, 0.8 + rnd(i) * 1.6]);
const contours = Array.from({ length: 7 }).map((_, i) => {
  const y0 = 30 + i * 12 + rnd(i) * 6;
  let d = `M60,${y0}`;
  for (let x = 80; x <= 300; x += 20) d += ` L${x},${(y0 + Math.sin(x / 17 + i) * 5 + (x - 60) * 0.02 * (i - 3)).toFixed(1)}`;
  return d;
});

export const ConeShell: React.FC<{ x: number; y: number; s?: number; rot?: number; id?: string; glow?: number; opacity?: number; shadow?: boolean }> = ({ x, y, s = 1, rot = 0, id = "cs", glow = 0, opacity = 1, shadow = true }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s}) translate(-150,-66)`} opacity={opacity}>
    <defs>
      <clipPath id={`shc${id}`}><path d={SHELL} /></clipPath>
      <linearGradient id={`shg${id}`} x1="0" y1="20" x2="0" y2="112" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.22" />
        <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0" />
        <stop offset="1" stopColor="#000000" stopOpacity="0.32" />
      </linearGradient>
    </defs>
    {shadow && <ellipse cx={150} cy={116} rx={150} ry={12} fill="#000" opacity={0.25} />}
    <path d={SHELL} fill="#D9C3B5" />
    <g clipPath={`url(#shc${id})`}>
      {blobs.map((d, i) => <path key={i} d={d} fill="#7A5A44" opacity={0.55 + 0.35 * rnd(i + 2)} />)}
      {contours.map((d, i) => <path key={i} d={d} stroke="#7A5A44" strokeWidth={1.4} fill="none" opacity={0.6} />)}
      {dots.map(([dx, dy, r], i) => <circle key={`d${i}`} cx={dx} cy={dy} r={r} fill="#7A5A44" opacity={0.7} />)}
      <rect x={110} y={0} width={18} height={140} fill="#7A5A44" opacity={0.35} transform="skewX(-12)" />
      <rect x={205} y={0} width={14} height={140} fill="#7A5A44" opacity={0.3} transform="skewX(-12)" />
      <rect x={0} y={0} width={300} height={140} fill={`url(#shg${id})`} />
      <path d="M78,104 L282,73" stroke="#5A4334" strokeWidth={3} opacity={0.7} />
    </g>
    {/* crowned spire */}
    {[0, 1, 2, 3, 4].map((i) => (
      <path key={i} d={`M${12 + i * 13},${54 - i * 6} q 5,-6 10,0`} stroke="#B9A193" strokeWidth={2} fill="none" />
    ))}
    {glow > 0 && <path d={SHELL} fill="none" stroke={C.accent} strokeWidth={3} opacity={glow} />}
  </g>
);

/** ConeSnail: shell + soft grey body + siphon; harpoon mode (proboscis + glowing tooth) or net mode (false mouth). */
export const ConeSnail: React.FC<{
  x: number; y: number; s?: number; flip?: boolean; id?: string;
  harpoon?: number; // 0..1 proboscis extension
  target?: [number, number]; // local coords of the proboscis tip at full extension
  loaded?: number; // 0..1 tooth glow
  net?: number; // 0..1 false-mouth opening
  opacity?: number;
}> = ({ x, y, s = 1, flip, id = "sn", harpoon = 0, target = [520, 20], loaded = 0, net = 0, opacity = 1 }) => {
  const t = useT();
  const sway = Math.sin(t * 2.2) * 8;
  const [tx, ty] = target;
  const px = 292 + (tx - 292) * harpoon;
  const py = 92 + (ty - 92) * harpoon;
  const prob = `M292,92 C${330 + 40 * harpoon},${110 - 10 * harpoon} ${px - 60},${py + 30 + Math.sin(t * 3) * 6} ${px},${py}`;
  const nw = 300 * net, nh = 210 * net;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s}) translate(-150,-66)`} opacity={opacity}>
      {/* foot */}
      <path d="M40,108 C80,126 220,128 296,104 C306,100 304,92 292,92 L60,100 Z" fill="#8A8F92" />
      {/* net-like false mouth */}
      {net > 0.01 && (
        <g>
          <path d={`M286,58 C${300 + nw * 0.4},${40 - nh * 0.6} ${292 + nw},${66 - nh} ${300 + nw},${66 - nh * 0.9} C${310 + nw * 1.05},66 ${310 + nw * 1.05},66 ${300 + nw},${66 + nh * 0.9} C${292 + nw},${66 + nh} ${300 + nw * 0.4},${92 + nh * 0.6} 286,92 Z`} fill="#9AA0A3" opacity={0.28} stroke="#C8CCCE" strokeOpacity={0.55} strokeWidth={3} />
          {[0.25, 0.5, 0.75].map((k) => (
            <path key={k} d={`M286,${66 + (k - 0.5) * 20} Q${300 + nw * 0.6},${66 + (k - 0.5) * nh * 1.3} ${300 + nw},${66 + (k - 0.5) * nh * 1.8}`} stroke="#C8CCCE" strokeOpacity={0.3} strokeWidth={2} fill="none" />
          ))}
        </g>
      )}
      {/* proboscis + harpoon tooth */}
      {harpoon > 0.01 && (
        <g>
          <path d={prob} stroke="#A79E9C" strokeWidth={9} fill="none" strokeLinecap="round" />
          <g transform={`translate(${px},${py}) rotate(${(Math.atan2(py - 80, px - 260) * 180) / Math.PI})`}>
            {loaded > 0 && <circle r={18} fill={C.accent} opacity={0.25 * loaded} />}
            <path d="M-14,0 L12,0 M6,-4 L12,0 L6,4" stroke={loaded > 0 ? C.accent : "#E8E4DA"} strokeWidth={3} fill="none" strokeLinecap="round" />
          </g>
        </g>
      )}
      <ConeShell x={150} y={66} id={id} />
      {/* siphon */}
      <path d={`M270,52 C300,${36 + sway * 0.3} 330,${26 + sway} 350,${20 + sway}`} stroke="#8A8F92" strokeWidth={12} fill="none" strokeLinecap="round" />
      <circle cx={350} cy={20 + sway} r={7} fill="#6E7376" />
    </g>
  );
};

/** HarpoonTooth close-up, technical-diagram style (cyan-dim lines). Horizontal, tip at the right; ~900 px long at s=1. */
export const HarpoonTooth: React.FC<{ x: number; y: number; s?: number; draw?: number; glow?: number }> = ({ x, y, s = 1, draw = 1, glow = 0 }) => {
  const col = C.hud;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {glow > 0 && <path d="M-450,-30 L380,-10 L450,0 L380,10 L-450,30 Z" fill={C.accent} opacity={0.12 * glow} stroke="none" />}
      <path pathLength={1} strokeDasharray={`${draw} 1`} d="M-450,-30 L380,-10 L450,0 L380,10 L-450,30 Z" stroke={col} strokeWidth={4} />
      <path pathLength={1} strokeDasharray={`${draw} 1`} d="M-450,-10 L370,-3 M-450,10 L370,3" stroke={col} strokeOpacity={0.6} strokeWidth={2.5} />
      {/* barbs */}
      <path opacity={draw} d="M330,-12 L290,-40 L300,-11 M330,12 L290,40 L300,11 M250,-14 L215,-36 L222,-13" stroke={col} strokeWidth={4} />
      {/* hollow channel arrow */}
      <path opacity={draw} d="M-300,0 L200,0 M180,-10 L200,0 L180,10" stroke={C.accent} strokeWidth={3} strokeDasharray="14 10" />
      <circle cx={-450} cy={0} r={28} stroke={col} strokeWidth={3} opacity={draw} />
    </g>
  );
};

/** 5–7 small flat grey fish; dart=1 makes them shoot across quickly. */
export const FishSchool: React.FC<{ x: number; y: number; n?: number; s?: number; dart?: number; t0?: number; flip?: boolean; spread?: number; drift?: number; tilt?: number; opacity?: number }> = ({
  x, y, n = 6, s = 0.8, dart = 0, t0 = 0, flip, spread = 1, drift = 0, tilt = 0, opacity = 1,
}) => {
  const t = useT();
  const dt = Math.max(0, t - t0);
  return (
    <g opacity={opacity}>
      {Array.from({ length: n }).map((_, i) => {
        const ox = (rnd(i * 5) - 0.5) * 260 * spread;
        const oy = (rnd(i * 9) - 0.5) * 160 * spread;
        const run = dart * easeInOut(clamp(dt / 0.7)) * 1500 * (flip ? -1 : 1);
        const wob = Math.sin(t * 3 + i) * 8;
        return <Fish key={i} x={x + ox + run + drift * dt * 20} y={y + oy + wob + tilt * i * 6} s={s * (0.8 + rnd(i) * 0.4)} flip={flip} rot={tilt * (10 + i * 4)} color="#9AA3A6" />;
      })}
    </g>
  );
};

/** ChemCloud: a spreading cloud of tiny cyan-dim particles. */
export const ChemCloud: React.FC<{ x: number; y: number; t0: number; r?: number; n?: number; dx?: number; glow?: boolean }> = ({ x, y, t0, r = 420, n = 160, dx = 1, glow }) => {
  const t = useT();
  if (t < t0) return null;
  const g = easeInOut(clamp((t - t0) / 3));
  return (
    <g>
      <defs>
        <radialGradient id="chemHaze">
          <stop offset="0" stopColor={C.hud} stopOpacity={glow ? 0.35 : 0.18} />
          <stop offset="1" stopColor={C.hud} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={x + r * 0.5 * g * dx} cy={y} rx={r * g} ry={r * 0.6 * g} fill="url(#chemHaze)" />
      {Array.from({ length: n }).map((_, i) => {
        const a = rnd(i * 3) * Math.PI * 2;
        const rr = Math.sqrt(rnd(i * 7)) * r * g;
        const px = x + r * 0.5 * g * dx + Math.cos(a) * rr + Math.sin(t * 0.8 + i) * 6;
        const py = y + Math.sin(a) * rr * 0.6 + Math.cos(t * 0.7 + i) * 6;
        return <circle key={i} cx={px} cy={py} r={1.5 + rnd(i) * 2.5} fill={C.hud} opacity={0.35 + 0.4 * rnd(i + 3)} />;
      })}
    </g>
  );
};

/** Flat human hand (YOU), palm view, fingers up at rot=0; ~420 px tall at s=1. prick = cyan dot on the palm. */
export const Hand: React.FC<{ x: number; y: number; s?: number; rot?: number; curl?: number; prick?: number; itch?: number; back?: boolean }> = ({ x, y, s = 1, rot = 0, curl = 0, prick = 0, itch = 0, back }) => {
  const t = useT();
  const fingers = [
    { x: -66, l: 150, a: -8 },
    { x: -22, l: 175, a: -2 },
    { x: 22, l: 165, a: 3 },
    { x: 64, l: 130, a: 9 },
  ];
  const skin = C.skin;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      {/* wrist / forearm */}
      <path d="M-70,90 L-80,420 L80,420 L72,90 Z" fill={skin} />
      <path d="M-80,330 L80,330 L80,420 L-80,420 Z" fill={C.suit} opacity={0.9} />
      {fingers.map((f, i) => {
        const L = f.l * (1 - 0.55 * curl);
        return (
          <g key={i} transform={`translate(${f.x},-70) rotate(${f.a})`}>
            <rect x={-20} y={-L} width={40} height={L + 30} rx={20} fill={skin} />
            {!back && <path d={`M-12,${-L * 0.45} L12,${-L * 0.45}`} stroke="#8C766A" strokeWidth={2} opacity={0.6} />}
          </g>
        );
      })}
      {/* palm */}
      <path d="M-92,-80 C-96,0 -84,80 -66,110 L70,110 C88,80 98,0 92,-80 Z" fill={skin} />
      {/* thumb */}
      <g transform={`rotate(${-38 + curl * 30} -88 30)`}>
        <rect x={-110} y={-70} width={44} height={130} rx={22} fill={skin} />
      </g>
      {!back && (
        <g stroke="#8C766A" strokeWidth={3} fill="none" opacity={0.55}>
          <path d="M-70,-30 C-30,-10 30,-20 80,-40" />
          <path d="M-60,20 C-20,40 30,30 60,0" />
          <path d="M-40,90 C-50,40 -40,0 -10,-20" />
        </g>
      )}
      {prick > 0 && (
        <g>
          <circle cx={6} cy={12} r={30 * prick} fill={C.accent} opacity={0.25 * prick} />
          <circle cx={6} cy={12} r={6} fill={C.accent} opacity={prick} />
        </g>
      )}
      {itch > 0 &&
        Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2 + t * 0.7;
          const r = 30 + ((t * 40 + i * 9) % 50);
          return <circle key={i} cx={6 + Math.cos(a) * r} cy={12 + Math.sin(a) * r} r={2.5} fill={C.hud} opacity={itch * 0.6 * (1 - ((t * 40 + i * 9) % 50) / 50)} />;
        })}
    </g>
  );
};

/** Bare legs from above the frame down to feet standing on the sand (cross-section). walk=1 animates a slow step. */
export const Legs: React.FC<{ x: number; y: number; s?: number; walk?: number; step?: number }> = ({ x, y, s = 1, walk = 0, step = 0 }) => {
  const t = useT();
  const leg = (dx: number, ph: number, back: boolean) => {
    const st = walk ? Math.sin(t * 2.2 + ph) * walk : step * (back ? -1 : 1);
    const lift = walk ? Math.max(0, Math.cos(t * 2.2 + ph)) * walk * 40 : 0;
    const hipX = dx, hipY = -620;
    const footX = dx + st * 90, footY = -10 - lift;
    const kneeX = (hipX + footX) / 2 + 26 + Math.abs(st) * 20, kneeY = -330 - lift * 0.5;
    const shade = back ? "#8E7A6D" : C.skin;
    return (
      <g key={dx}>
        <path d={`M${hipX},${hipY} L${kneeX},${kneeY}`} stroke={shade} strokeWidth={84} strokeLinecap="round" />
        <path d={`M${kneeX},${kneeY} L${footX},${footY - 30}`} stroke={shade} strokeWidth={60} strokeLinecap="round" />
        <path d={`M${kneeX - 6},${kneeY + 60} Q${kneeX + 30},${(kneeY + footY) / 2} ${footX + 14},${footY - 70}`} stroke="#000" strokeOpacity={0.08} strokeWidth={20} fill="none" />
        <path d={`M${footX - 34},${footY - 50} C${footX - 30},${footY - 10} ${footX + 40},${footY - 26} ${footX + 104},${footY - 6} C${footX + 118},${footY} ${footX + 112},${footY + 12} ${footX + 96},${footY + 12} L${footX - 30},${footY + 12} C${footX - 44},${footY + 8} ${footX - 46},${footY - 30} ${footX - 34},${footY - 50} Z`} fill={shade} />
      </g>
    );
  };
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {leg(40, Math.PI, true)}
      <path d="M-110,-900 L120,-900 L132,-600 C80,-560 0,-560 -10,-610 C-30,-560 -110,-560 -122,-600 Z" fill={C.suit} />
      {leg(-50, 0, false)}
    </g>
  );
};

/** small flat icons for this video */
export const JellyIcon: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = "#B9C9D0" }) => {
  const t = useT();
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M-50,0 C-50,-60 50,-60 50,0 Z" fill={color} />
      {[-36, -18, 0, 18, 36].map((dx, i) => (
        <path key={i} d={`M${dx},0 q ${8 * Math.sin(t * 3 + i)},20 0,40 q ${-8 * Math.sin(t * 3 + i)},20 0,40`} stroke={color} strokeWidth={4} fill="none" />
      ))}
    </g>
  );
};
export const RayIcon: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = "#8E9498" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M0,-40 C40,-30 80,-10 90,0 C80,10 40,30 0,40 C-40,30 -80,10 -90,0 C-80,-10 -40,-30 0,-40 Z" fill={color} />
    <path d="M0,30 L6,120" stroke={color} strokeWidth={5} />
  </g>
);
export const SharkIcon: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = "#8E9498" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M90,0 C70,-22 20,-26 -40,-18 L-80,-40 L-70,-6 L-96,24 L-40,10 C20,18 70,18 90,0 Z M0,-24 L-14,-58 L-30,-22 Z" fill={color} />
  </g>
);
