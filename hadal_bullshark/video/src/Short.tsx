import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, clamp, FONT, FPS, prog, WORDS } from "./lib";
import { Rich } from "./components/text";

export type ShortProps = { segs: [number, number][]; title: string };

export const SHORTS: Record<string, ShortProps> = {
  Short1: { segs: [[0, 33.15], [239.68, 251.01]], title: "SOMETHING JUST\n{BUMPED} YOUR LEG.." },
  Short2: { segs: [[161.1, 217.07]], title: "THIS SHARK\nSWIMS {UP RIVERS}" },
  Short3: { segs: [[327.48, 375.89]], title: "A BULL SHARK BUMPS YOU.\n{WHAT DO YOU DO?}" },
};
export const shortFrames = (p: ShortProps) => Math.round(p.segs.reduce((a, [s, e]) => a + (e - s), 0) * FPS);

/** words of the short, re-timed to the short's own clock, grouped into caption chunks */
const chunks = (segs: [number, number][]) => {
  const out: { words: { w: string; s: number }[]; s: number; e: number }[] = [];
  let off = 0;
  for (const [a, b] of segs) {
    const ws = WORDS.filter((w) => w.s >= a && w.s < b - 0.02);
    let cur: { w: string; s: number }[] = [];
    ws.forEach((w, i) => {
      cur.push({ w: w.w, s: w.s - a + off });
      const end = /[.,?!]$/.test(w.w) || cur.length >= 3 || i === ws.length - 1;
      if (end) {
        out.push({ words: cur, s: cur[0].s, e: (ws[i + 1] ? ws[i + 1].s : b) - a + off });
        cur = [];
      }
    });
    off += b - a;
  }
  return out;
};

export const Short: React.FC<ShortProps> = ({ segs, title }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const cs = chunks(segs);
  const c = cs.find((k) => t >= k.s - 0.05 && t < k.e);
  let from = 0;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#0A1D26 0%,#04101A 45%,#000406 100%)" }}>
      {/* hook title */}
      <div style={{ position: "absolute", left: 70, right: 70, top: 300, textAlign: "center", fontFamily: FONT.head, fontSize: 78, lineHeight: 1.12, letterSpacing: "0.03em", color: C.white, whiteSpace: "pre-line", transform: `scale(${0.92 + 0.08 * prog(t, 0, 0.3)})`, opacity: prog(t, 0, 0.2) }}>
        <Rich text={title} base={C.white} />
      </div>
      {/* the landscape video, full width */}
      <div style={{ position: "absolute", left: 0, top: 640, width: 1080, height: 608, overflow: "hidden", boxShadow: "0 0 60px rgba(0,0,0,0.6)" }}>
        {segs.map(([a, b], i) => {
          const d = Math.round((b - a) * FPS);
          const el = (
            <Sequence key={i} from={from} durationInFrames={d}>
              <OffthreadVideo src={staticFile("full.mp4")} startFrom={Math.round(a * FPS)} muted style={{ width: 1080, height: 608 }} />
            </Sequence>
          );
          from += d;
          return el;
        })}
      </div>
      {/* word-by-word captions */}
      {c && (
        <div style={{ position: "absolute", left: 90, right: 90, top: 1330, textAlign: "center", fontFamily: FONT.head, fontSize: 70, lineHeight: 1.15, letterSpacing: "0.02em", textTransform: "uppercase", textShadow: "0 4px 0 #000, 0 0 18px rgba(0,0,0,0.8)" }}>
          {c.words.map((w, i) => (
            <span key={i} style={{ color: t >= w.s - 0.03 ? (i === c.words.filter((q) => t >= q.s - 0.03).length - 1 ? C.accent : C.white) : "rgba(238,234,224,0.35)" }}>
              {w.w.replace(/[,]$/, "")}{" "}
            </span>
          ))}
        </div>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, textAlign: "center", fontFamily: FONT.head, fontSize: 34, letterSpacing: "0.3em", color: C.accent, opacity: 0.85 }}>HADAL</div>
      <div style={{ position: "absolute", left: 0, top: 1912, height: 8, width: `${clamp(t / (from / FPS || 1)) * 100}%`, background: C.accent, opacity: 0.8 }} />
    </AbsoluteFill>
  );
};
