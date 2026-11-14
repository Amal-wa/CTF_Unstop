import React, { createContext, useContext } from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import timing from "./timing.json";

export const FPS = 30;
export const W = 1920;
export const H = 1080;

export const C = {
  bgTop: "#0A1D26",
  bgMid: "#04101A",
  bgBot: "#000406",
  litTop: "#3A697C",
  litMid: "#12445B",
  litBot: "#072635",
  riverTop: "#3A3220",
  riverMid: "#2B2414",
  riverBot: "#0D0B06",
  body: "#52575B",
  bodyLit: "#6B7074",
  rim: "#7A868C",
  belly: "#8C9195",
  white: "#EEEAE0",
  grey: "#8A8D8A",
  accent: "#C3141F", // user request (video #3): dark red replaces the cyan accent
  hud: "#A3161E",
  hudBg: "#0A0203",
  box: "rgba(6,20,28,0.78)",
  bubble: "rgba(27,32,38,0.88)",
  dash: "#636D73",
  paper: "#E9DFC7",
  ink: "#3B2F25",
  suit: "#1E2A33",
  skin: "#A38D7E",
};

/** Arabic video: Cairo Black (wide, geometric — closest Arabic match to Archivo Black), Tajawal for small captions. */
export const FONT = {
  head: "'Cairo', 'Archivo Black', 'Noto Sans Math', sans-serif",
  cap: "'Tajawal', 'Poppins', 'Noto Sans Math', sans-serif",
  latin: "'Archivo Black', 'Noto Sans Math', sans-serif",
  old: "'Old Standard TT', Georgia, serif",
};

// ---------- word timing ----------
type Word = { w: string; n?: string; s: number; e: number };
type Scene = { id: string; start: number; end: number };
export const SCENES: Scene[] = timing.scenes;
export const WORDS: Word[] = timing.words;
export const AUDIO_END: number = timing.audioEnd;

// Arabic normalisation (mirrors tools/align_ar.py): strip diacritics, unify letter variants
const MAP: Record<string, string> = { "ڨ": "ق", "أ": "ا", "إ": "ا", "آ": "ا", "ٱ": "ا", "ة": "ه", "ى": "ي", "ؤ": "و", "ئ": "ي", "گ": "ق", "ڤ": "ف" };
export const norm = (s: string) =>
  s
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
    .split("")
    .map((c) => MAP[c] ?? c)
    .join("")
    .toLowerCase()
    .replace(/[^\u0621-\u064A0-9a-z]/g, "");
/** a trigger matches the word itself or the word with a clitic prefix (و ف ب ل ال وال بال …) */
const PRE = ["", "و", "ف", "ب", "ل", "ال", "وال", "بال", "فال", "لل", "ول", "وب", "ك"];
const matches = (tok: string, key: string) => PRE.some((p) => tok === p + key) || (key.length >= 4 && tok.startsWith(key));

export type SceneCtx = {
  id: string;
  start: number;
  dur: number;
  /** local time (s) at which `word` is first spoken in this scene (nth occurrence) */
  at: (word: string, nth?: number) => number;
  /** all occurrences */
  atAll: (word: string) => number[];
};

export const makeCtx = (sc: Scene): SceneCtx => {
  const ws = WORDS.filter((w) => w.s >= sc.start - 0.2 && w.s < sc.end);
  const atAll = (word: string) => {
    const k = norm(word);
    return ws.filter((w) => matches(w.n ?? norm(w.w), k)).map((w) => Math.max(0, w.s - sc.start - 0.05));
  };
  return {
    id: sc.id,
    start: sc.start,
    dur: sc.end - sc.start,
    atAll,
    at: (word, nth = 1) => {
      const a = atAll(word);
      if (a.length >= nth) return a[nth - 1];
      // eslint-disable-next-line no-console
      console.warn(`[trigger] ${sc.id}: '${word}' not found -> midpoint`);
      return (sc.end - sc.start) / 2;
    },
  };
};

export const SceneContext = createContext<SceneCtx>(makeCtx(SCENES[0]));
export const useScene = () => {
  const ctx = useContext(SceneContext);
  const f = useCurrentFrame();
  return { ...ctx, f, t: f / FPS };
};
export const useT = () => useCurrentFrame() / FPS;

// ---------- animation helpers ----------
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = Easing.bezier(0.25, 0.1, 0.25, 1);
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
/** 0..1 progress from t0 over d seconds */
export const prog = (t: number, t0: number, d: number, e = easeOut) => e(clamp((t - t0) / Math.max(d, 1e-3)));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const range = (t: number, ins: number[], outs: number[], e = ease) =>
  interpolate(t, ins, outs, { easing: e, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
/** spring-ish pop 0.9 -> 1 in 150ms (video #2 Fix 1) */
export const pop = (t: number, t0: number) => {
  const p = clamp((t - t0) / 0.15);
  return p <= 0 ? 0 : 0.9 + 0.1 * Easing.out(Easing.back(2.2))(p);
};
export const fadeIn = (t: number, t0: number, d = 0.2) => clamp((t - t0) / d);
export const visible = (t: number, t0: number, t1 = 1e9) => t >= t0 && t < t1;
/** deterministic random */
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const useDims = () => useVideoConfig();

export const Abs: React.FC<React.PropsWithChildren<{ style?: React.CSSProperties }>> = ({ children, style }) => (
  <div style={{ position: "absolute", inset: 0, ...style }}>{children}</div>
);

/** full-frame svg layer with 1920x1080 user units */
export const Svg: React.FC<React.PropsWithChildren<{ style?: React.CSSProperties; vb?: string }>> = ({ children, style, vb }) => (
  <svg viewBox={vb ?? `0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible", ...style }}>
    {children}
  </svg>
);
