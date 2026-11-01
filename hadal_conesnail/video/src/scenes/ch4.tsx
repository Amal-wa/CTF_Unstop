import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { C, easeInOut, FONT, makeCtx, prog, range, SceneContext, SCENES, Svg, useScene } from "../lib";
import { Camera, Grain, Water } from "../components/bg";
import { BullShark, Fish, Swimmer, WaterTint } from "../components/creatures";
import { Label } from "../components/text";
import { Rings } from "../components/viz";
import { HUDBrackets } from "../components/hud";
import { EyeIcon } from "../components/icons";
import { S03 } from "./ch1";

// S26 — So it can follow rivers inland. Why brown water?
export const S26: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <Camera from={1} to={1.08} dur={dur}>
        <Water kind="river" surfaceY={160} rays />
        <Svg>
          <Swimmer x={1500} y={160} s={0.35} />
          <WaterTint y={160} opacity={0.3} />
          <BullShark x={range(t, [0, dur], [300, 1100])} y={680} s={0.85} color="#45453D" belly="#6E6B5E" id="s26" />
          <rect x={0} y={166} width={1920} height={1000} fill="#0A0804" opacity={0.2} />
        </Svg>
      </Camera>
      <Label text="WHY {BROWN} WATER?" t0={at("brown")} pos="bottom" />
    </AbsoluteFill>
  );
};

// S27 — It doesn't need to see: vibrations + electric fields
export const S27: React.FC = () => {
  const { t, at, dur } = useScene();
  const vib = at("vibrations");
  const el = at("electric");
  const legsX = 1400, legsY = -60;
  return (
    <AbsoluteFill>
      <Camera from={1} to={1.1} dur={dur} ox={900} oy={600}>
        <Water kind="murk" surfaceY={-60} />
        <Svg>
          <Swimmer x={legsX} y={legsY} s={1.1} legsOnly />
          <rect x={0} y={0} width={1920} height={1080} fill="#060402" opacity={0.25} />
          <BullShark x={560} y={760} s={1.25} rot={-14} id="s27" color="#4A4A42" belly="#6E6B5E" />
          {t >= vib &&
            [0, 1, 2, 3, 4].map((i) => {
              const ph = ((t - vib) * 0.7 + i / 5) % 1;
              const x = 1350 - ph * 420;
              const y = 420 + ph * 170;
              return (
                <path key={i} d={`M${x},${y - 70} q 18,23 0,46 q -18,23 0,46 q 18,23 0,46`} stroke={C.hud} strokeWidth={5} fill="none" opacity={(1 - ph) * 0.8} transform={`rotate(-20 ${x} ${y})`} />
              );
            })}
          {t >= el &&
            [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const a = (i / 8) * Math.PI * 2 + t * 0.6;
              const cx = 1430 + Math.cos(a) * 150;
              const cy = 460 + Math.sin(a) * 210;
              const j = Math.floor(t * 14 + i) % 3;
              return (
                <path key={i} d={`M${cx},${cy} l ${10 + j * 4},-14 l -6,10 l 16,-16`} stroke={C.accent} strokeWidth={4} fill="none" opacity={0.5 + 0.5 * Math.sin(t * 12 + i)} />
              );
            })}
          {t >= el && <ellipse cx={1430} cy={460} rx={170} ry={240} fill="none" stroke={C.hud} strokeOpacity={0.35} strokeWidth={3} strokeDasharray="10 12" />}
        </Svg>
      </Camera>
      <Label text="VIBRATIONS" t0={vib} pos={{ x: 760, y: 200 }} size={46} />
      <Label text="ELECTRIC FIELDS" accent t0={el} pos="bottom" />
    </AbsoluteFill>
  );
};

// S28 — In murky water, eyes are almost useless
export const S28: React.FC = () => {
  const { t, at, dur } = useScene();
  const fillA = 0.07 * prog(t, 0.6, 0.8);
  const fillB = prog(t, 1.0, 1.2, easeInOut);
  return (
    <AbsoluteFill style={{ background: "#020304" }}>
      <Camera from={1} to={1.05} dur={dur}>
        <Svg>
          <rect x={0} y={0} width={958} height={1080} fill="#030405" />
          <rect x={962} y={0} width={958} height={1080} fill="#06191C" />
          <EyeIcon x={480} y={420} s={1.4} color="#4E5559" />
          <g transform="translate(1440,420)">
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M${-90 + i * 50},-80 q 24,40 0,80 q -24,40 0,80`} stroke={C.hud} strokeWidth={8} fill="none" opacity={0.6 + 0.4 * Math.sin(t * 4 + i)} />
            ))}
            {[0, 1, 2].map((i) => (
              <path key={`e${i}`} d={`M${70 + i * 10},${-60 + i * 50} l 24,-28 l -10,24 l 28,-26`} stroke={C.accent} strokeWidth={6} fill="none" />
            ))}
          </g>
          {[
            [480, fillA, "SIGHT", "#5E676C"],
            [1440, fillB, "OTHER SENSES", C.accent],
          ].map(([x, f, l, col]) => (
            <g key={l as string}>
              <text x={x as number} y={640} textAnchor="middle" fontFamily={FONT.head} fontSize={40} letterSpacing="0.05em" fill={C.white}>{l as string}</text>
              <rect x={(x as number) - 260} y={690} width={520} height={30} rx={15} fill="#2A3035" />
              <rect x={(x as number) - 260} y={690} width={Math.max(30, 520 * (f as number))} height={30} rx={15} fill={col as string} />
            </g>
          ))}
        </Svg>
      </Camera>
      <Label text="EYES: {ALMOST USELESS}" t0={at("useless")} pos="bottom" />
    </AbsoluteFill>
  );
};

// S29 — Remember that bump? Bump-and-bite
export const S29: React.FC = () => {
  const { t, at, dur } = useScene();
  const diag = at("safety") - 0.1;
  if (t < diag) {
    const s3 = SCENES.find((s) => s.id === "S03")!;
    const ctx = makeCtx(s3);
    const off = Math.round(Math.max(0, ctx.at("bumps") - 1.0) * 30);
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ filter: "grayscale(0.85) sepia(0.25) contrast(1.05) brightness(0.9)" }}>
          <SceneContext.Provider value={ctx}>
            <Sequence from={-off} layout="none">
              <S03 />
            </Sequence>
          </SceneContext.Provider>
        </AbsoluteFill>
        <Grain opacity={0.18} />
        <Label text="REMEMBER?" t0={at("remember")} pos="top" />
      </AbsoluteFill>
    );
  }
  const bite = at("bite");
  const nudge = at("nudges");
  return (
    <AbsoluteFill>
      <Water kind="murk" />
      <Camera from={1} to={1.06} dur={dur - diag} t0={diag}>
        <Svg>
          {/* panel 1: bump */}
          <g>
            <rect x={140} y={250} width={780} height={520} rx={18} fill="rgba(0,0,0,0.35)" stroke="#4A4A42" strokeWidth={3} />
            <circle cx={720} cy={510} r={60} fill="#7A766A" />
            <BullShark x={range(t, [diag, diag + 0.8, diag + 1.0, diag + 1.6], [360, 420, 400, 420])} y={540} s={0.5} id="s29a" color="#55554C" belly="#7A766A" />
            <Rings x={662} y={515} t0={Math.min(diag + 0.8, nudge)} n={2} r={60} w={3} />
            <text x={530} y={830} textAnchor="middle" fontFamily={FONT.head} fontSize={44} fill={C.white} letterSpacing="0.05em">1. BUMP</text>
          </g>
          {/* panel 2: bite */}
          <g opacity={prog(t, bite, 0.2)}>
            <rect x={1000} y={250} width={780} height={520} rx={18} fill="rgba(0,0,0,0.35)" stroke={C.accent} strokeWidth={3} />
            <circle cx={1600} cy={510} r={60} fill="#7A766A" opacity={t > bite + 0.8 ? 0 : 1} />
            <BullShark x={range(t, [bite, bite + 0.8], [1220, 1290], easeInOut)} y={540} s={0.5} id="s29b" color="#55554C" belly="#7A766A" mouthOpen={t < bite + 0.6 ? range(t, [bite, bite + 0.4], [0, 1]) : range(t, [bite + 0.6, bite + 0.8], [1, 0])} />
            <text x={1390} y={830} textAnchor="middle" fontFamily={FONT.head} fontSize={44} fill={C.accent} letterSpacing="0.05em">2. BITE</text>
          </g>
          <path d="M935,510 L985,510" stroke={C.white} strokeWidth={6} opacity={prog(t, bite, 0.2)} />
        </Svg>
      </Camera>
      <Label text="BUMP-AND-BITE" t0={at("bump", 2)} pos="top" />
    </AbsoluteFill>
  );
};

// S30 — That bump was a question. The bite is the answer.
export const S30: React.FC = () => {
  const { at, dur } = useScene();
  return (
    <AbsoluteFill>
      <Water kind="black" />
      <Camera from={1} to={1.05} dur={dur}>
        <Label text="THE BUMP = A QUESTION" t0={at("question")} pos={{ x: 960, y: 470 }} size={64} />
        <Label text="THE BITE = THE ANSWER" accent t0={at("answer")} pos={{ x: 960, y: 600 }} size={64} />
      </Camera>
    </AbsoluteFill>
  );
};

// S31 — Can mistake a kicking leg for a struggling fish
export const S31: React.FC = () => {
  const { t, at, dur } = useScene();
  const fish = at("fish");
  const tell = at("tell");
  const blur = range(t, [fish, fish + 2.0], [0, 10]);
  const murk = range(t, [fish, fish + 2.0], [0, 0.45]);
  return (
    <AbsoluteFill>
      <Water kind="murk" />
      <Camera from={1} to={1.06} dur={dur}>
        <AbsoluteFill style={{ filter: `blur(${blur}px)` }}>
          <Svg>
            <Swimmer x={500} y={-80} s={1.05} legsOnly kick={4} />
            <g transform={`translate(1420,560) rotate(${Math.sin(t * 13) * 18}) scale(${2.4})`}>
              <Fish x={0} y={0} s={1} color="#8C8A78" />
            </g>
          </Svg>
        </AbsoluteFill>
        <AbsoluteFill style={{ background: "#0A0703", opacity: murk }} />
        <Svg>
          <line x1={960} y1={140} x2={960} y2={940} stroke="#4A4A42" strokeWidth={3} strokeDasharray="12 12" opacity={1 - murk * 1.5} />
          <HUDBrackets x={360} y={250} w={300} h={420} t0={at("kicking")} tag="LOCKED" />
        </Svg>
      </Camera>
      <Label text="LEG ≈ STRUGGLING FISH" t0={fish} t1={tell - 0.1} pos="bottom" />
      <Label text="IT CAN'T {TELL}" t0={tell} pos="bottom" />
    </AbsoluteFill>
  );
};
