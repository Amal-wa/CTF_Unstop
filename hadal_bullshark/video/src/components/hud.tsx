import React from "react";
import { C, FONT, prog, useT } from "../lib";

/** Sonar: concentric arcs, rotating sweep line, faint grid (style_notes §11, green → HADAL cyan). */
export const SonarSweep: React.FC<{ cx: number; cy: number; r?: number; speed?: number; grid?: boolean; opacity?: number }> = ({ cx, cy, r = 900, speed = 0.5, grid = true, opacity = 1 }) => {
  const t = useT();
  const a = t * speed * Math.PI * 2;
  return (
    <g opacity={opacity}>
      <defs>
        <radialGradient id="sweepG" cx="0" cy="0" r="1">
          <stop offset="0" stopColor={C.hud} stopOpacity="0.18" />
          <stop offset="1" stopColor={C.hud} stopOpacity="0" />
        </radialGradient>
      </defs>
      {grid &&
        Array.from({ length: 25 }).map((_, i) => (
          <g key={i} opacity={0.07}>
            <line x1={i * 80} x2={i * 80} y1={0} y2={1080} stroke={C.hud} strokeWidth={1} />
            <line x1={0} x2={1920} y1={i * 80} y2={i * 80} stroke={C.hud} strokeWidth={1} />
          </g>
        ))}
      {[0.2, 0.4, 0.6, 0.8, 1].map((k) => (
        <circle key={k} cx={cx} cy={cy} r={r * k} fill="none" stroke={C.hud} strokeOpacity={0.2} strokeWidth={2} />
      ))}
      <path
        d={`M${cx},${cy} L${cx + Math.cos(a) * r},${cy + Math.sin(a) * r} A${r},${r} 0 0 0 ${cx + Math.cos(a - 0.5) * r},${cy + Math.sin(a - 0.5) * r} Z`}
        fill={C.hud}
        opacity={0.08}
      />
      <line x1={cx} y1={cy} x2={cx + Math.cos(a) * r} y2={cy + Math.sin(a) * r} stroke={C.hud} strokeOpacity={0.5} strokeWidth={3} />
    </g>
  );
};

/** Corner lock-on brackets that close in on a box, with a tag ("LOCKED" / "TRACKING"). */
export const HUDBrackets: React.FC<{ x: number; y: number; w: number; h: number; t0: number; tag?: string; color?: string }> = ({ x, y, w, h, t0, tag = "LOCKED", color = C.accent }) => {
  const t = useT();
  if (t < t0) return null;
  const p = prog(t, t0, 0.35);
  const pad = (1 - p) * 120;
  const L = 34;
  const X0 = x - pad, Y0 = y - pad, X1 = x + w + pad, Y1 = y + h + pad;
  const blink = t - t0 < 0.6 ? (Math.floor((t - t0) * 12) % 2 ? 0.4 : 1) : 1;
  return (
    <g opacity={p * blink} stroke={color} strokeWidth={5} fill="none">
      <path d={`M${X0},${Y0 + L} L${X0},${Y0} L${X0 + L},${Y0}`} />
      <path d={`M${X1 - L},${Y0} L${X1},${Y0} L${X1},${Y0 + L}`} />
      <path d={`M${X0},${Y1 - L} L${X0},${Y1} L${X0 + L},${Y1}`} />
      <path d={`M${X1 - L},${Y1} L${X1},${Y1} L${X1},${Y1 - L}`} />
      {tag && (
        <text x={(X0 + X1) / 2} y={Y0 - 16} textAnchor="middle" stroke="none" fill={color} fontFamily={FONT.cap} fontWeight={700} fontSize={24} letterSpacing="0.12em">
          {tag}
        </text>
      )}
    </g>
  );
};

/** Bottom-right readout "TRACKING: 00:07" */
export const Readout: React.FC<{ label: string; t0: number; x?: number; y?: number; clock?: boolean }> = ({ label, t0, x = 1780, y = 1000, clock = true }) => {
  const t = useT();
  if (t < t0) return null;
  const s = Math.floor(t - t0);
  return (
    <text x={x} y={y} textAnchor="end" fontFamily={FONT.cap} fontWeight={600} fontSize={30} fill={C.hud} fillOpacity={0.65} letterSpacing="0.06em">
      {label}
      {clock ? `: 00:${String(s).padStart(2, "0")}` : ""}
    </text>
  );
};
