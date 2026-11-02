import React from "react";
import { AbsoluteFill } from "remotion";
import { clamp, useT } from "../lib";

// ------------------------------------------------------------------ beats (video #2 Fix 1)
/** beat times: 0 + anchors, with extra beats inserted so no gap exceeds maxGap */
export const beatTimes = (anchors: number[], dur: number, maxGap = 2.6) => {
  const a = [0, ...anchors.filter((x) => x > 0.3 && x < dur - 0.35)].sort((x, y) => x - y);
  const b: number[] = [];
  a.forEach((x) => {
    if (!b.length || x - b[b.length - 1] > 0.6) b.push(x);
  });
  const ends = [...b, dur];
  const out: number[] = [];
  for (let i = 0; i < b.length; i++) {
    const gap = ends[i + 1] - ends[i];
    const n = Math.max(0, Math.ceil(gap / maxGap) - 1);
    for (let k = 0; k <= n; k++) out.push(ends[i] + (gap * k) / (n + 1));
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
export const BeatCam: React.FC<React.PropsWithChildren<{ beats: number[]; frames: Frame[]; push?: number }>> = ({ beats, frames, push = 0.06, children }) => {
  const t = useT();
  const i = beatIndex(beats, t);
  const f = frames[i % frames.length];
  const t0 = beats[i];
  const t1 = beats[i + 1] ?? t0 + 2.5;
  const s = Math.max(1, f.z * (1 + push * clamp((t - t0) / Math.max(0.5, t1 - t0))));
  // keep the frame covered: never pan past the world's edges (no black borders)
  const tx = Math.min(0, Math.max(1920 - 1920 * s, 960 - f.x * s));
  const ty = Math.min(0, Math.max(1080 - 1080 * s, 540 - f.y * s));
  return (
    <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${s})` }}>
      {children}
    </AbsoluteFill>
  );
};

