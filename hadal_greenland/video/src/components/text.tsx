import React from "react";
import { C, clamp, easeOut, FONT, prog, useT } from "../lib";

/** Inline markup: {word} = accent, ~word~ = secondary grey */
export const Rich: React.FC<{ text: string; base?: string }> = ({ text, base }) => {
  const parts = text.split(/(\{[^}]+\}|~[^~]+~)/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) =>
        p.length > 1 && p.startsWith("{") && p.endsWith("}") ? (
          <span key={i} style={{ color: C.accent }}>{p.slice(1, -1)}</span>
        ) : p.length > 2 && p.startsWith("~") && p.endsWith("~") ? (
          <span key={i} style={{ color: C.grey }}>{p.slice(1, -1)}</span>
        ) : (
          <span key={i} style={{ color: base }}>{p}</span>
        ),
      )}
    </>
  );
};

type Pos = "bottom" | "top" | "center" | "upper" | { x: number; y: number; align?: "left" | "center" | "right" };

const posStyle = (pos: Pos): React.CSSProperties => {
  if (typeof pos === "object") {
    const al = pos.align ?? "center";
    const tx = al === "center" ? "-50%" : al === "right" ? "-100%" : "0";
    return { left: pos.x, top: pos.y, transform: `translate(${tx}, -50%)`, textAlign: al };
  }
  const y = pos === "bottom" ? 930 : pos === "top" ? 92 : pos === "upper" ? 200 : 540;
  return { left: 960, top: y, transform: "translate(-50%, -50%)", textAlign: "center" };
};

/**
 * Label (style_notes §2–§5): Archivo Black uppercase, +0.04em tracking.
 * In: 200ms fade while tracking settles; underline wipes L→R in 150ms; slow ~6% growth while held.
 */
export const Label: React.FC<{
  text: string;
  t0: number;
  t1?: number;
  pos?: Pos;
  accent?: boolean;
  underline?: boolean;
  size?: number;
  color?: string;
  grow?: boolean;
  maxWidth?: number;
  shadow?: boolean;
}> = ({ text, t0, t1, pos = "bottom", accent, underline, size, color, grow = true, maxWidth = 1600, shadow = true }) => {
  const t = useT();
  if (t < t0 || (t1 !== undefined && t > t1 + 0.1)) return null;
  const fs = size ?? (pos === "bottom" ? 54 : 44);
  const pin = prog(t, t0, 0.15);
  const out = t1 !== undefined ? 1 - clamp((t - t1) / 0.1) : 1;
  const ul = underline ?? accent;
  const g = grow ? 1 + 0.06 * clamp((t - t0) / 4.5) : 1;
  const col = color ?? (accent ? C.accent : C.white);
  const ps = posStyle(pos);
  return (
    <div
      style={{
        position: "absolute",
        ...ps,
        transform: `${ps.transform} translateY(${(1 - pin) * 10}px) scale(${g})`,
        opacity: pin * out,
        fontFamily: FONT.head,
        fontWeight: 900,
        fontSize: fs,
        lineHeight: 1.25,
        letterSpacing: 0,
        direction: "rtl",
        color: col,
        whiteSpace: "pre",
        maxWidth,
        textShadow: shadow ? "0 2px 14px rgba(0,0,0,0.9), 0 0 5px rgba(0,0,0,0.75)" : "none",
      }}
    >
      <span style={{ position: "relative", display: "inline-block" }}>
        <Rich text={text} base={col} />
        {ul && (
          <span
            style={{
              position: "absolute",
              right: "-0.15em",
              bottom: "-0.02em",
              height: Math.max(3, fs * 0.075),
              width: `calc((100% + 0.3em) * ${prog(t, t0, 0.12)})`,
              background: col,
            }}
          />
        )}
      </span>
    </div>
  );
};

export const Caption: React.FC<{ text: string; t0: number; t1?: number; x: number; y: number; size?: number; align?: "left" | "center" | "right"; color?: string; upper?: boolean }> = ({
  text,
  t0,
  t1,
  x,
  y,
  size = 22,
  align = "center",
  color = "#B9BDBE",
  upper,
}) => {
  const t = useT();
  if (t < t0 || (t1 !== undefined && t > t1)) return null;
  const tx = align === "center" ? "-50%" : align === "right" ? "-100%" : "0";
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(${tx}, -50%)`,
        fontFamily: FONT.cap,
        fontWeight: 700,
        fontSize: size,
        direction: "rtl",
        color,
        opacity: prog(t, t0, 0.15),
        whiteSpace: "pre",
        letterSpacing: 0,
        textTransform: upper ? "uppercase" : "none",
      }}
    >
      {text}
    </div>
  );
};

export const CheckIcon: React.FC<{ size?: number; color?: string; cross?: boolean }> = ({ size = 46, color = C.hud, cross }) => (
  <svg width={size} height={size} viewBox="0 0 46 46" style={{ display: "block" }}>
    <circle cx={23} cy={23} r={21} fill={color} opacity={0.92} />
    {cross ? (
      <path d="M15 15 L31 31 M31 15 L15 31" stroke="#04131A" strokeWidth={5} strokeLinecap="round" />
    ) : (
      <path d="M13 24 L20 31 L33 16" stroke="#04131A" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    )}
  </svg>
);

/** Bottom-left status chip with ✓ that slides in from the left (style_notes §3.3). */
export const Chip: React.FC<{ text: string; t0: number; t1?: number; y?: number; check?: boolean; cross?: boolean; tick?: number }> = ({ text, t0, t1, y = 930, check = true, cross, tick }) => {
  const t = useT();
  if (t < t0 || (t1 !== undefined && t > t1)) return null;
  const p = prog(t, t0, 0.25, easeOut);
  const ck = tick ?? t0 + 0.15;
  return (
    <div
      style={{
        position: "absolute",
        right: 0,
        top: y,
        transform: `translate(${(1 - p) * 620}px, -50%)`,
        background: C.box,
        padding: "10px 28px 14px 26px",
        display: "flex",
        direction: "rtl",
        alignItems: "center",
        gap: 26,
        borderRadius: "10px 0 0 10px",
        fontFamily: FONT.head,
        fontWeight: 900,
        fontSize: 44,
        letterSpacing: 0,
        color: C.white,
      }}
    >
      <span style={{ whiteSpace: "pre" }}><Rich text={text} base={C.white} /></span>
      {(check || cross) && <div style={{ transform: `scale(${t >= ck ? 0.9 + 0.1 * prog(t, ck, 0.15) : 0})` }}><CheckIcon cross={cross} size={50} /></div>}
    </div>
  );
};

/** Right-side claim rows (style_notes §3.4). */
export const ClaimRows: React.FC<{ rows: { text: string; t0: number; accent?: boolean }[]; x?: number; y?: number; gap?: number; size?: number }> = ({ rows, x = 910, y = 300, gap = 158, size = 38 }) => {
  const t = useT();
  return (
    <>
      {rows.map((r, i) => {
        if (t < r.t0) return null;
        const p = prog(t, r.t0, 0.15);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: -40,
              top: y + i * gap,
              width: x + 40,
              height: 106,
              transform: `translateY(${(1 - p) * 10}px)`,
              opacity: p,
              background: r.accent ? "rgba(195,20,31,0.14)" : C.box,
              borderRadius: "0 10px 10px 0",
              display: "flex",
              direction: "rtl",
              alignItems: "center",
              paddingRight: 30,
              fontFamily: FONT.head,
              fontWeight: 900,
              fontSize: size,
              letterSpacing: 0,
              color: r.accent ? C.accent : C.white,
            }}
          >
            <span style={{ whiteSpace: "pre" }}><Rich text={r.text} base={r.accent ? C.accent : C.white} /></span>
          </div>
        );
      })}
    </>
  );
};

/** Rotated outline stamp (style_notes §3.6). */
export const Stamp: React.FC<{ text: string; t0: number; x: number; y: number; rot?: number; size?: number; color?: string; fill?: string }> = ({ text, t0, x, y, rot = -6, size = 56, color = C.accent, fill }) => {
  const t = useT();
  if (t < t0) return null;
  const p = prog(t, t0, 0.14);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${1.35 - 0.35 * p})`,
        opacity: p,
        border: `${Math.round(size / 11)}px solid ${color}`,
        borderRadius: 8,
        padding: `${size * 0.12}px ${size * 0.35}px`,
        color,
        background: fill ?? "transparent",
        fontFamily: FONT.head,
        fontWeight: 900,
        direction: "rtl",
        fontSize: size,
        letterSpacing: 0,
        whiteSpace: "pre",
      }}
    >
      {text}
    </div>
  );
};

/** Small context tag pill at the top (style_notes §3.7). */
export const Tag: React.FC<{ text: string; t0: number; t1?: number; x?: number; y?: number; light?: boolean }> = ({ text, t0, t1, x = 960, y = 70, light }) => {
  const t = useT();
  if (t < t0 || (t1 !== undefined && t > t1)) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: "translate(-50%,-50%)",
        opacity: prog(t, t0, 0.15),
        background: light ? "rgba(59,47,37,0.85)" : "rgba(10,16,20,0.8)",
        color: light ? C.paper : "#D5D8D9",
        padding: "8px 18px",
        borderRadius: 6,
        fontFamily: FONT.cap,
        fontWeight: 700,
        direction: "rtl",
        fontSize: 30,
        letterSpacing: 0,
        whiteSpace: "pre",
      }}
    >
      {text}
    </div>
  );
};

/** "YOUR OPTIONS" list with active box, strike-through and ✓ (style_notes §4). */
export const ListBuilder: React.FC<{
  title: string;
  items: string[];
  appear: number[];
  active?: number;
  struck?: { i: number; t0: number; dim?: boolean }[];
  checked?: { i: number; t0: number };
  x?: number;
  y?: number;
  scale?: number;
}> = ({ title, items, appear, active = -1, struck = [], checked, x = 960, y = 330, scale = 1 }) => {
  const t = useT();
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,0) scale(${scale})`, transformOrigin: "50% 0", width: 900 }}>
      <div style={{ textAlign: "center", fontFamily: FONT.head, fontWeight: 900, fontSize: 48, letterSpacing: 0, direction: "rtl", color: C.white, marginBottom: 34 }}>{title}</div>
      {items.map((it, i) => {
        if (t < appear[i]) return <div key={i} style={{ height: 78 }} />;
        const s = struck.find((q) => q.i === i && t >= q.t0);
        const ck = checked && checked.i === i && t >= checked.t0;
        const act = active === i;
        const sp = s ? prog(t, s.t0, 0.22) : 0;
        const col = s ? (s.dim ? "rgba(163,22,30,0.55)" : C.accent) : C.accent;
        return (
          <div
            key={i}
            style={{
              position: "relative",
              height: 66,
              marginBottom: 12,
              display: "flex",
              alignItems: "center",
              padding: "0 24px",
              border: act || ck ? `3px solid ${C.accent}` : "3px solid transparent",
              background: act || ck ? "rgba(195,20,31,0.14)" : "transparent",
              borderRadius: 8,
              opacity: prog(t, appear[i], 0.15),
              fontFamily: FONT.head,
              fontWeight: 900,
              direction: "rtl",
              fontSize: 40,
              letterSpacing: 0,
              color: s ? `rgba(238,234,224,${1 - 0.55 * sp})` : C.white,
            }}
          >
            <span style={{ position: "relative" }}>
              <span style={{ direction: "ltr", display: "inline-block", marginLeft: 18, color: C.accent }}>{`${i + 1}.`}</span>{it}
              {s && <span style={{ position: "absolute", right: -6, top: "55%", height: 6, width: `calc((100% + 12px) * ${sp})`, background: col }} />}
            </span>
            {ck && (
              <div style={{ marginLeft: "auto", transform: `scale(${0.9 + 0.1 * prog(t, checked!.t0, 0.15)})` }}>
                <CheckIcon size={44} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
