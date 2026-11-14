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
 *  Reframes are eased camera moves (≈0.7 s, user fix #4), not instant jumps, and only ever move IN within a scene (user fix #5). */
export const BeatCam: React.FC<React.PropsWithChildren<{ beats: Beats; frames: Frame[]; push?: number; bySeg?: boolean; strong?: boolean; move?: number; subZ?: number; subDx?: number }>> = ({
  beats, frames, push = 0.05, bySeg, strong, move = 0.7, subZ = 1.2, subDx = 60, children,
}) => {
  const t = useT();
  // raw framing for beat i (per anchor with bySeg; strong = progressive push-in for low-contrast scenes)
  const raw = (i: number): Frame => {
    let f = frames[i % frames.length];
    if (bySeg && beats.seg && beats.sub) {
      const a = frames[Math.min(beats.seg[i], frames.length - 1)];
      const k = beats.sub[i];
      f = k === 0 ? a : { z: a.z * Math.pow(subZ, k), x: a.x + (k % 2 ? subDx : -subDx), y: a.y + 25 * (subZ > 1.1 ? 1 : 0.4) };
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


/** gentle camera for data boards: progressive small push-ins + side pans; content should stay inside x 260–1660, y 150–900 */
export const BoardCam: React.FC<React.PropsWithChildren<{ anchors: number[]; dur: number; cx?: number; cy?: number; step?: number }>> = ({ anchors, dur, cx = 960, cy = 520, step = 0.05, children }) => {
  const b = beatTimes(anchors, dur);
  const n = anchors.length + 1;
  const frames = Array.from({ length: n }).map((_, i) => ({ z: Math.min(1.3, 1 + step * i), x: cx + (i === 0 ? 0 : i % 2 ? 50 : -50), y: cy }));
  return (
    <BeatCam bySeg beats={b} frames={frames} subZ={1.03} subDx={40} push={0.03}>
      {children}
    </BeatCam>
  );
};
