import React from "react";
import { C, clamp, easeInOut, easeOut, FONT, prog, useT } from "../lib";

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

/** Ruler (style_notes §10): thin light line, value centered below. */
export const Ruler: React.FC<{ x1: number; x2: number; y: number; t0: number; label?: string; ticks?: boolean }> = ({ x1, x2, y, t0, label, ticks = true }) => {
  const t = useT();
  if (t < t0) return null;
  const p = prog(t, t0, 0.45, easeInOut);
  const cx = (x1 + x2) / 2;
  const hw = ((x2 - x1) / 2) * p;
  return (
    <g>
      <line x1={cx - hw} x2={cx + hw} y1={y} y2={y} stroke="#C8CCCE" strokeWidth={3} />
      {ticks && p > 0.98 && (
        <>
          <line x1={x1} x2={x1} y1={y - 12} y2={y + 12} stroke="#C8CCCE" strokeWidth={3} />
          <line x1={x2} x2={x2} y1={y - 12} y2={y + 12} stroke="#C8CCCE" strokeWidth={3} />
        </>
      )}
      {label && (
        <text x={cx} y={y + 58} textAnchor="middle" fontFamily={FONT.head} fontSize={44} letterSpacing="0.04em" fill={C.white} opacity={prog(t, t0 + 0.25, 0.2)}>
          {label}
        </text>
      )}
    </g>
  );
};

/** Horizontal meter that fills (style_notes §10: rounded dark track, gradient fill, big value below). */
export const Meter: React.FC<{
  x: number; y: number; w: number; t0: number; d?: number; from?: number; to: number; unit?: string; prefix?: string; caption?: string; frac?: number; marker?: { f: number; label: string; t0: number };
}> = ({ x, y, w, t0, d = 1.6, from = 0, to, unit = "", prefix = "", caption, frac = 1, marker }) => {
  const t = useT();
  const p = prog(t, t0, d, easeInOut);
  const val = from + (to - from) * p;
  const h = 34;
  return (
    <g>
      <defs>
        <linearGradient id="mfill" x1="0" x2="1">
          <stop offset="0" stopColor={C.hud} stopOpacity={0.55} />
          <stop offset="1" stopColor={C.accent} />
        </linearGradient>
      </defs>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill="#2A3035" />
      <rect x={x} y={y} width={Math.max(h, w * frac * p)} height={h} rx={h / 2} fill="url(#mfill)" opacity={t >= t0 ? 1 : 0.4} />
      {marker && t >= marker.t0 && (
        <g opacity={prog(t, marker.t0, 0.25)}>
          <rect x={x} y={y} width={Math.max(h, w * marker.f)} height={h} rx={h / 2} fill="#FFFFFF" opacity={0.85} />
          <text x={x + w * marker.f + 20} y={y - 18} fontFamily={FONT.cap} fontWeight={600} fontSize={26} fill={C.white}>{marker.label}</text>
          <line x1={x + w * marker.f} x2={x + w * marker.f + 14} y1={y - 4} y2={y - 14} stroke={C.white} strokeWidth={2} />
        </g>
      )}
      <text x={x + w / 2} y={y + 120} textAnchor="middle" fontFamily={FONT.head} fontSize={78} letterSpacing="0.03em" fill={C.white}>
        {prefix}{fmt(val)}{unit}
      </text>
      {caption && (
        <text x={x + w / 2} y={y + 160} textAnchor="middle" fontFamily={FONT.cap} fontWeight={600} fontSize={22} fill="#9AA0A3">{caption}</text>
      )}
    </g>
  );
};

/** Counting number (html) */
export const Counter: React.FC<{ x: number; y: number; t0: number; d?: number; from?: number; to: number; prefix?: string; suffix?: string; size?: number; color?: string; caption?: string; box?: boolean }> = ({
  x, y, t0, d = 1.2, from = 0, to, prefix = "", suffix = "", size = 84, color = C.white, caption, box,
}) => {
  const t = useT();
  if (t < t0) return null;
  const p = prog(t, t0, d, easeOut);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", textAlign: "center", opacity: prog(t, t0, 0.2), background: box ? C.box : undefined, padding: box ? "18px 34px" : 0, borderRadius: 10 }}>
      <div style={{ fontFamily: FONT.head, fontSize: size, color, letterSpacing: "0.03em", whiteSpace: "pre" }}>
        {prefix}{fmt(from + (to - from) * p)}{suffix}
      </div>
      {caption && <div style={{ fontFamily: FONT.cap, fontWeight: 600, fontSize: 22, color: "#9AA0A3", marginTop: 4, letterSpacing: "0.06em" }}>{caption}</div>}
    </div>
  );
};

/** Vertical bars with silhouettes under them (style_notes §10 bar compare). */
export const BarCompare: React.FC<{
  bars: { label: string; value: number; t0: number; hi?: boolean; icon?: React.ReactNode; valueLabel?: string }[];
  x: number; y: number; w: number; h: number; max: number; gap?: number; barW?: number;
}> = ({ bars, x, y, w, h, max, gap, barW = 130 }) => {
  const t = useT();
  const step = gap ?? w / bars.length;
  return (
    <g>
      <line x1={x - 20} x2={x + w} y1={y} y2={y} stroke="#5A6266" strokeWidth={2} />
      {bars.map((b, i) => {
        const cx = x + step * (i + 0.5);
        const p = prog(t, b.t0, 1.1, easeInOut);
        const bh = Math.max(0, (b.value / max) * h * p);
        return (
          <g key={i}>
            <rect x={cx - barW / 2} y={y - bh} width={barW} height={bh} rx={6} fill={b.hi ? C.accent : "#5E676C"} />
            {b.valueLabel && t > b.t0 + 0.9 && (
              <text x={cx} y={y - bh - 22} textAnchor="middle" fontFamily={FONT.head} fontSize={34} fill={b.hi ? C.accent : C.white} opacity={prog(t, b.t0 + 0.9, 0.2)}>{b.valueLabel}</text>
            )}
            <g transform={`translate(${cx},${y + 70})`}>{b.icon}</g>
            <text x={cx} y={y + 150} textAnchor="middle" fontFamily={FONT.head} fontSize={26} letterSpacing="0.05em" fill={b.hi ? C.accent : C.white}>{b.label}</text>
          </g>
        );
      })}
    </g>
  );
};

/** Icon array. render(i, state) draws one icon at (0,0). */
export const IconArray: React.FC<{
  n: number; cols: number; x: number; y: number; dx: number; dy: number; t0: number; fill?: number; render: (i: number, on: boolean, p: number) => React.ReactNode;
}> = ({ n, cols, x, y, dx, dy, t0, fill = 1.5, render }) => {
  const t = useT();
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const ti = t0 + (i / n) * fill;
        const on = t >= ti;
        const p = clamp((t - ti) / 0.15);
        return (
          <g key={i} transform={`translate(${x + (i % cols) * dx},${y + Math.floor(i / cols) * dy})`} opacity={on ? p : 0}>
            {render(i, on, p)}
          </g>
        );
      })}
    </g>
  );
};

/** Animated line drawing helper (uses pathLength=1). */
export const DrawPath: React.FC<{ d: string; p: number; stroke?: string; w?: number; dash?: string; opacity?: number; glow?: boolean }> = ({ d, p, stroke = C.accent, w = 6, opacity = 1, glow }) => (
  <g opacity={opacity}>
    {glow && <path d={d} pathLength={1} fill="none" stroke={stroke} strokeWidth={w * 3} strokeOpacity={0.25} strokeLinecap="round" strokeDasharray={`${p} 1`} />}
    <path d={d} pathLength={1} fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${p} 1`} />
  </g>
);

/** Pulsing ring(s) at a point. */
export const Rings: React.FC<{ x: number; y: number; t0: number; n?: number; r?: number; color?: string; w?: number; period?: number; once?: boolean }> = ({ x, y, t0, n = 3, r = 160, color = C.accent, w = 4, period = 0.35, once }) => {
  const t = useT();
  if (t < t0) return null;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const tt = t - t0 - i * period;
        if (tt < 0) return null;
        const life = 1.4;
        const ph = once ? tt / life : (tt % (life + n * period)) / life;
        if (ph > 1) return null;
        return <circle key={i} cx={x} cy={y} r={20 + r * easeOut(ph)} fill="none" stroke={color} strokeWidth={w} opacity={(1 - ph) * 0.9} />;
      })}
    </g>
  );
};

/** Pie (2 slices) */
export const Pie: React.FC<{ cx: number; cy: number; r: number; frac: number; t0: number; a?: string; b?: string }> = ({ cx, cy, r, frac, t0, a = C.accent, b = "#5E7A88" }) => {
  const t = useT();
  const p = prog(t, t0, 0.8, easeInOut) * frac;
  const ang = p * Math.PI * 2 - Math.PI / 2;
  const large = p > 0.5 ? 1 : 0;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={b} />
      {p > 0 && <path d={`M${cx},${cy} L${cx},${cy - r} A${r},${r} 0 ${large} 1 ${cx + r * Math.cos(ang)},${cy + r * Math.sin(ang)} Z`} fill={a} />}
    </g>
  );
};
