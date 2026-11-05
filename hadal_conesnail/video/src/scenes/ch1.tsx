import React from "react";
import { AbsoluteFill } from "remotion";
import { C, clamp, easeInOut, FONT, prog, range, rnd, Svg, useScene } from "../lib";
import { Water } from "../components/bg";
import { Chip, ClaimRows, Label, Stamp } from "../components/text";
import { FootageSlot } from "../components/footage";
import { BeatCam, beatIndex, beatTimes, ConeShell, ConeSnail, Hand, JellyIcon, Legs, RayIcon, SharkIcon, Shallows } from "../components/cone";
import { Fin } from "../components/icons";

const W1 = { z: 1, x: 960, y: 540 };

// ---------- shared environments ----------
/** night reef: deep ocean bg + dark sandy floor + flat coral/rock shapes (spec 2.1) */
export const NightReef: React.FC<{ floorY?: number }> = ({ floorY = 820 }) => (
  <>
    <Water kind="deep" />
    <Svg>
      <path d={`M-20,${floorY} C300,${floorY - 20} 700,${floorY + 14} 1100,${floorY - 6} C1500,${floorY - 24} 1800,${floorY + 10} 1940,${floorY} L1940,1100 L-20,1100 Z`} fill="#1E1C16" />
      {[[120, 0.9], [1520, 1.2], [1780, 0.7]].map(([x, s], i) => (
        <g key={i} transform={`translate(${x},${floorY + 6}) scale(${s})`} fill="#2A2F33">
          <path d="M-90,0 C-80,-60 -30,-90 10,-80 C60,-70 90,-30 96,0 Z" />
          <path d="M-20,-70 L-30,-150 L-10,-150 L0,-90 L20,-170 L40,-170 L24,-80 Z" opacity={0.9} />
        </g>
      ))}
    </Svg>
  </>
);

/** flat aerial of a beach at low tide (fallback for the S01 footage slot) */
const AerialBeach: React.FC = () => {
  const { t } = useScene();
  return (
    <AbsoluteFill style={{ background: "#4A4434" }}>
      <AbsoluteFill style={{ transform: `scale(${1.05 + t * 0.03})` }}>
        <Svg>
          <rect width={1920} height={1080} fill="#4A4434" />
          <path d="M-20,-20 L1940,-20 L1940,380 C1500,430 1100,330 700,420 C400,480 150,400 -20,440 Z" fill="#123A3E" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <ellipse key={i} cx={200 + rnd(i) * 1500} cy={560 + rnd(i + 9) * 380} rx={90 + rnd(i + 3) * 140} ry={30 + rnd(i + 4) * 40} fill="#1C4A4C" opacity={0.85} />
          ))}
          <path d={`M-20,${400 + Math.sin(t) * 8} C400,${470} 900,${360} 1940,${410}`} stroke="#CFE6E0" strokeWidth={6} fill="none" opacity={0.5} />
        </Svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.65) 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------- S01 — Picture this… low tide ----------
export const S01: React.FC = () => {
  const { t, at, dur } = useScene();
  const foot = 2.0;
  if (t < foot) {
    return (
      <FootageSlot slot="S01">
        <AerialBeach />
      </FootageSlot>
    );
  }
  const beats = beatTimes([foot, at("warm"), at("clear")], dur);
  const lx = 520 + (t - foot) * 55;
  return (
    <AbsoluteFill>
      <BeatCam beats={beats} frames={[{ z: 1, x: 960, y: 540 }, { z: 1, x: 960, y: 540 }, { z: 2.3, x: lx + 20, y: 780 }, { z: 1.25, x: 1000, y: 520 }]}>
        <Shallows surfaceY={150} sandY={790} />
        <Svg>
          <Legs x={lx} y={820} s={0.85} walk={1} />
          <ConeShell x={1640} y={815} s={0.7} id="s1" opacity={0.85} />
        </Svg>
      </BeatCam>
      <Label text="LOW TIDE" t0={at("tide")} pos="bottom" />
    </AbsoluteFill>
  );
};

// ---------- S02 — And there it is (the shell, like an old map) ----------
export const S02: React.FC = () => {
  const { t, at, dur } = useScene();
  const beats = beatTimes([at("beautiful"), at("smooth"), at("covered"), at("map")], dur);
  const i = beatIndex(beats, t);
  const glide = i === 0 ? range(t, [0, beats[1] ?? 1.8], [-700, 0], easeInOut) : 0;
  const shine = ((t * 0.5) % 1) * 600 - 200;
  return (
    <AbsoluteFill>
      <BeatCam beats={beats} frames={[{ z: 1.3, x: 1100, y: 640 }, { z: 1.35, x: 1180, y: 700 }, { z: 2.4, x: 1300, y: 770 }, { z: 3.0, x: 1330, y: 770 }, { z: 3.4, x: 1290, y: 775 }]}>
        <AbsoluteFill>
          <Shallows surfaceY={-60} sandY={720} shore={false} />
          <Svg style={{ transform: `translateX(${glide}px)` }}>
            <defs>
              <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#E9F6EE" stopOpacity="0.28" />
                <stop offset="1" stopColor="#E9F6EE" stopOpacity="0.05" />
              </linearGradient>
            </defs>
            <polygon points="1120,-60 1300,-60 1480,860 1160,860" fill="url(#beam)" opacity={0.6 + 0.2 * Math.sin(t * 2)} />
            <ConeShell x={1300} y={770} s={1.3} id="s2" />
            {i >= 2 && <rect x={1100 + shine} y={700} width={40} height={140} fill="#FFFFFF" opacity={0.12} transform={`skewX(-20)`} />}
          </Svg>
        </AbsoluteFill>
      </BeatCam>
      <Label text="LIKE AN {OLD MAP}" t0={at("map")} pos="bottom" />
    </AbsoluteFill>
  );
};

// ---------- S03 — You've done your homework (checklist) ----------
const Tile: React.FC<{ x: number; on: number; children: React.ReactNode; label: string }> = ({ x, on, children, label }) => (
  <g opacity={0.35 + 0.65 * on}>
    <rect x={x - 200} y={300} width={400} height={360} rx={18} fill="#0F2A30" stroke={on ? "#2E5462" : "#1C2C32"} strokeWidth={3} />
    {children}
    <text x={x} y={620} textAnchor="middle" fontFamily={FONT.head} fontSize={34} letterSpacing="0.05em" fill={C.white}>{label}</text>
  </g>
);
export const S03: React.FC = () => {
  const { t, at, dur } = useScene();
  const j = at("jellyfish"), sh = at("sharks"), se = at("shell"), rule = at("rule");
  if (t >= rule - 0.05) {
    return (
      <AbsoluteFill>
        <BeatCam beats={[rule]} frames={[{ z: 1.2, x: 1100, y: 600 }]}>
          <Shallows surfaceY={150} sandY={790} />
          <Svg>
            <ConeShell x={1250} y={815} s={1.1} id="s3r" />
          </Svg>
        </BeatCam>
        <Stamp text="THAT'S THE RULE." t0={rule} x={1250} y={330} color={C.hud} fill="rgba(0,20,20,0.35)" size={50} />
      </AbsoluteFill>
    );
  }
  const beats = beatTimes([j, sh, se], rule);
  const xs = [520, 960, 1400];
  const fr = [{ z: 1, x: 960, y: 500 }, { z: 1.7, x: xs[0], y: 470 }, { z: 1.7, x: xs[1], y: 470 }, { z: 1.7, x: xs[2], y: 470 }];
  return (
    <AbsoluteFill>
      <Water kind="deep" />
      <BeatCam beats={beats} frames={fr}>
        <Svg>
          <g opacity={prog(t, 0, 0.15)}>
            <Tile x={xs[0]} on={t >= j ? 1 : 0} label="JELLYFISH"><JellyIcon x={xs[0]} y={420} s={1.3} /></Tile>
            <Tile x={xs[1]} on={t >= sh ? 1 : 0} label="SHARKS"><Fin x={xs[1]} y={500} s={1.6} color="#8E9498" /></Tile>
            <Tile x={xs[2]} on={t >= se ? 1 : 0} label="SHELLS"><ConeShell x={xs[2]} y={460} s={0.9} id="s3t" /></Tile>
          </g>
        </Svg>
      </BeatCam>
      <Chip text="JELLYFISH: AVOID" t0={j} t1={sh} />
      <Chip text="SHARKS: AVOID" t0={sh} t1={se} />
      <Chip text="SHELLS: {HARMLESS}" t0={se} />
    </AbsoluteFill>
  );
};

// ---------- S04 — So you pick it up… a tiny prick ----------
export const S04: React.FC = () => {
  const { t, at, dur } = useScene();
  const up = at("up"), feel = at("feel"), prick = at("prick"), mos = at("mosquito"), bar = at("barely");
  if (t < up) {
    // the hand reaches down into the water toward the shell
    const hy = range(t, [0, up], [-120, 330], easeInOut);
    return (
      <AbsoluteFill>
        <BeatCam beats={[0]} frames={[{ z: 1.15, x: 1050, y: 560 }]}>
          <Shallows surfaceY={-100} sandY={880} shore={false} />
          <Svg>
            <ConeShell x={1100} y={900} s={1.4} id="s4a" />
            <Hand x={1100} y={hy} s={1.15} rot={180} back curl={range(t, [up - 0.4, up], [0.1, 0.5])} />
          </Svg>
        </BeatCam>
      </AbsoluteFill>
    );
  }
  const beats = beatTimes([up, feel, prick, mos, bar], dur);
  const shake = t > prick && t < prick + 0.25 ? Math.sin(t * 120) * 1 : 0;
  const lift = range(t, [up, up + 0.5], [80, 0], easeInOut);
  // zoom only moves in: hand+shell → palm → the prick → close on the dot → pan to the shell
  const fr = [W1, { z: 1.0, x: 960, y: 560 }, { z: 1.4, x: 940, y: 570 }, { z: 1.9, x: 975, y: 620 }, { z: 2.4, x: 975, y: 628 }, { z: 2.4, x: 860, y: 520 }];
  return (
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${-shake}px)` }}>
      <BeatCam bySeg beats={beats} frames={fr}>
        <Shallows surfaceY={980} sandY={1400} shore={false} rays={false} />
        <Svg>
          <g transform={`translate(0,${lift})`}>
            <Hand x={960} y={620} s={1.25} prick={t >= prick ? clamp(1 - (t - prick) / 3) * 0.7 + 0.3 : 0} curl={0.15} />
            <ConeShell x={940} y={600} s={1.0} rot={-24} id="s4b" shadow={false} />
          </g>
        </Svg>
      </BeatCam>
      <Label text="A TINY PRICK." accent t0={prick} pos="bottom" />
    </AbsoluteFill>
  );
};

// ---------- S05 — You look at your hand… just an itch ----------
export const S05: React.FC = () => {
  const { t, at, dur } = useScene();
  const noth = at("nothing"), itch = at("itch"), hold = at("hold"), back = at("back");
  const beats = beatTimes([noth, itch, hold, back], dur);
  const dot = 0.35 * clamp(1 - t / dur) + 0.1;
  const fr = [{ z: 1, x: 960, y: 560 }, { z: 2.2, x: 968, y: 636 }, { z: 1.7, x: 968, y: 620 }, { z: 3.2, x: 968, y: 636 }, { z: 1.05, x: 960, y: 560 }];
  return (
    <AbsoluteFill>
      <BeatCam beats={beats} frames={fr}>
        <Shallows surfaceY={980} sandY={1400} shore={false} rays={false} dim={t >= back ? 0.25 : 0} />
        <Svg>
          <Hand x={960} y={620} s={1.25} prick={dot} itch={t >= itch ? prog(t, itch, 0.4) : 0} />
        </Svg>
      </BeatCam>
      <Label text="JUST AN {ITCH.}" t0={itch} pos="bottom" />
    </AbsoluteFill>
  );
};

// ---------- S06 — Dangerous sea animals? ----------
const Card: React.FC<{ x: number; t0: number; t: number; label: string; children: React.ReactNode; move: number }> = ({ x, t0, t, label, children, move }) => {
  if (t < t0) return null;
  const p = prog(t, t0, 0.15);
  return (
    <g opacity={p} transform={`translate(${x},${470 + Math.sin(t * 4 + x) * 8 * move}) scale(${0.9 + 0.1 * p})`}>
      <rect x={-190} y={-200} width={380} height={420} rx={14} fill="#0F2A30" stroke="#2E5462" strokeWidth={2} />
      <g transform={`translate(${Math.sin(t * 3 + x) * 22 * move},0)`}>{children}</g>
      <text x={0} y={180} textAnchor="middle" fontFamily={FONT.head} fontSize={32} letterSpacing="0.05em" fill={C.white}>{label}</text>
    </g>
  );
};
export const S06: React.FC = () => {
  const { t, at, dur } = useScene();
  const foot = Math.min(2.2, at("animals"));
  const sh = at("sharks"), je = at("jellyfish"), st = at("stingray"), mv = at("move"), te = at("teeth");
  const title = <Label text="DANGEROUS SEA ANIMALS?" t0={at("dangerous")} pos="top" />;
  if (t < foot) {
    return (
      <AbsoluteFill>
        <FootageSlot slot="S06">
          <Water kind="deep" />
          <Svg><JellyIcon x={960} y={420} s={3} color="#C9D6DC" /></Svg>
        </FootageSlot>
        {title}
      </AbsoluteFill>
    );
  }
  const beats = beatTimes([foot, sh, je, st, mv, te], dur);
  const fr = [{ z: 1, x: 960, y: 540 }, { z: 1, x: 960, y: 540 }, { z: 1.25, x: 560, y: 520 }, { z: 1.25, x: 960, y: 520 }, { z: 1.25, x: 1360, y: 520 }, { z: 1.0, x: 960, y: 540 }, { z: 1.7, x: 560, y: 470 }];
  return (
    <AbsoluteFill>
      <Water kind="black" />
      <BeatCam beats={beats} frames={fr}>
        <Svg>
          <Card x={560} t0={sh} t={t} label="SHARK" move={t >= mv ? 1 : 0}><SharkIcon x={0} y={-10} s={1.6} /></Card>
          <Card x={960} t0={je} t={t} label="JELLYFISH" move={t >= mv ? 1 : 0}><JellyIcon x={0} y={-60} s={1.4} /></Card>
          <Card x={1360} t0={st} t={t} label="STINGRAY" move={t >= mv ? 1 : 0}><RayIcon x={0} y={-40} s={1.5} /></Card>
        </Svg>
      </BeatCam>
      {title}
    </AbsoluteFill>
  );
};

// ---------- S07 — But the cone snail is in a different category ----------
export const S07: React.FC = () => {
  const { t, at, dur } = useScene();
  const cat = at("category"), fast = at("fastest"), ins = at("insulin"), anti = at("antivenom");
  const beats = beatTimes([cat, fast, ins, anti], dur);
  const sx = range(t, [0, 1.4], [-300, 430], easeInOut);
  // zoom only moves in, one step per claim: wide → snail → closer → shell pattern → siphon
  const fr = [W1, { z: 1.3, x: 640, y: 680 }, { z: 1.65, x: 560, y: 700 }, { z: 2.0, x: 500, y: 720 }, { z: 2.4, x: 470, y: 735 }];
  return (
    <AbsoluteFill>
      <BeatCam bySeg beats={beats} frames={fr}>
        <NightReef floorY={800} />
        <Svg>
          <ConeSnail x={sx} y={760} s={0.85} id="s7" />
        </Svg>
      </BeatCam>
      <ClaimRows rows={[
        { text: "ONE OF THE {FASTEST} STRIKES", t0: fast },
        { text: "INSULIN ~AS A~ WEAPON", t0: ins },
        { text: "NO ANTIVENOM", t0: anti, accent: true },
      ]} />
    </AbsoluteFill>
  );
};

// ---------- S08 — And it's a snail. ----------
export const S08: React.FC = () => {
  const { at, dur } = useScene();
  const sn = at("snail");
  return (
    <AbsoluteFill>
      <BeatCam beats={beatTimes([sn], dur)} frames={[{ z: 1, x: 960, y: 560 }, { z: 1.25, x: 960, y: 600 }]} push={0.02}>
        <Shallows surfaceY={-100} sandY={700} shore={false} rays={false} />
        <Svg>
          <ConeSnail x={960} y={690} s={1.3} id="s8" />
        </Svg>
      </BeatCam>
      <Label text="IT'S A SNAIL." t0={sn} pos="bottom" />
    </AbsoluteFill>
  );
};

// ---------- S09 — So let's talk about why… (thumbnail composition, animated) ----------
export const S09: React.FC = () => {
  const { t, dur } = useScene();
  const beats = beatTimes([1.6], dur);
  const hy = range(t, [0, dur], [-260, 120], easeInOut);
  return (
    <AbsoluteFill>
      <BeatCam beats={beats} frames={[{ z: 1, x: 960, y: 540 }, { z: 1.35, x: 1180, y: 520 }]}>
        <Shallows surfaceY={-100} sandY={820} shore={false} />
        <Svg>
          <ConeShell x={1180} y={830} s={1.5} id="s9" />
          <Hand x={1260} y={hy} s={1.1} rot={200} back curl={0.2} />
        </Svg>
      </BeatCam>
    </AbsoluteFill>
  );
};
