import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { clamp, useT } from "../lib";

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
 *  Reframes are eased camera moves (≈0.7 s, user fix #4), not instant jumps. */
export const BeatCam: React.FC<React.PropsWithChildren<{ beats: Beats; frames: Frame[]; push?: number; bySeg?: boolean; strong?: boolean; move?: number }>> = ({
  beats, frames, push = 0.05, bySeg, strong, move = 0.7, children,
}) => {
  const t = useT();
  const frameAt = (i: number): Frame => {
    let f = frames[i % frames.length];
    if (bySeg && beats.seg && beats.sub) {
      const a = frames[Math.min(beats.seg[i], frames.length - 1)];
      const k = beats.sub[i];
      f = k === 0 ? a : a.z < 1.5 ? { z: a.z * 1.35, x: a.x + (k % 2 ? 60 : -60), y: a.y + 25 } : { z: Math.max(1, a.z * 0.65), x: a.x, y: a.y };
    }
    if (strong) f = i % 2 ? { z: Math.max(1.75, Math.min(f.z, 2.2)), x: f.x === 960 && f.y === 540 ? 960 + (i % 4 === 1 ? -200 : 200) : f.x, y: f.y } : { z: 1.05, x: 960, y: 540 };
    return f;
  };
  const len = (i: number) => Math.max(0.5, (beats[i + 1] ?? beats[i] + 2.5) - beats[i]);
  const i = beatIndex(beats, t);
  const cur = frameAt(i);
  const t0 = beats[i];
  const sCur = Math.max(1, cur.z * (1 + push * clamp((t - t0) / len(i))));
  let s = sCur, fx = cur.x, fy = cur.y;
  if (i > 0) {
    const prev = frameAt(i - 1);
    const sPrev = Math.max(1, prev.z * (1 + push));
    const d = Math.min(move, 0.5 * len(i));
    const p = Easing.inOut(Easing.cubic)(clamp((t - t0) / d));
    s = Math.exp(Math.log(sPrev) + (Math.log(sCur) - Math.log(sPrev)) * p);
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

