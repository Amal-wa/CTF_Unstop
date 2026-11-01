import React from "react";
import { AbsoluteFill } from "remotion";
import { C, clamp, easeInOut, FONT, prog, range, Svg, useScene } from "../lib";
import { Camera, Water } from "../components/bg";
import { BullShark, Fish, GreatWhite, Swimmer, WaterTint } from "../components/creatures";
import { Chip, ClaimRows, Label, Stamp, Tag } from "../components/text";
import { Rings } from "../components/viz";
import { HUDBrackets, Readout, SonarSweep } from "../components/hud";
import { Fin, WaterTile } from "../components/icons";
import { FootageSlot } from "../components/footage";

/** Cross-section river view with the swimmer — reused across the video. */
export const RiverCross: React.FC<{ surf?: number; sx?: number; s?: number; children?: React.ReactNode; dim?: number; kind?: "river" | "murk"; swimmer?: boolean; jolt?: number; thrash?: number; frozen?: boolean }> = ({
  surf = 300, sx = 960, s = 0.9, children, dim = 0, kind = "river", swimmer = true, jolt = 0, thrash, frozen,
}) => (
  <>
    <Water kind={kind} surfaceY={surf} rays dim={0} />
    <Svg>
      {children}
      {swimmer && <Swimmer x={sx} y={surf} s={s} jolt={jolt} thrash={thrash} frozen={frozen} />}
      <WaterTint y={surf} opacity={0.3} />
      {dim > 0 && <rect x={0} y={surf + 6} width={1920} height={1080} fill="#050402" opacity={dim} />}
    </Svg>
  </>
);

// S01 — Picture this
export const S01: React.FC = () => {
  const { at, dur } = useScene();
  return (
    <AbsoluteFill>
      <Camera from={1} to={1.16} dur={dur} oy={330} dy={-40}>
        <RiverCross surf={330} s={0.85} />
      </Camera>
      <Label text={"HUNDREDS OF KM FROM THE {SEA}"} t0={at("sea")} pos="bottom" />
    </AbsoluteFill>
  );
};

// S02 — You've done your homework
export const S02: React.FC = () => {
  const { t, at, dur } = useScene();
  const rule = at("rule");
  if (t >= rule - 0.05) {
    return (
      <AbsoluteFill>
        <Camera from={1.05} to={1.12} dur={dur - rule} t0={rule} oy={330}>
          <RiverCross surf={330} s={0.85} />
        </Camera>
        <Stamp text="THAT'S THE RULE." t0={rule} x={1300} y={240} color={C.hud} fill="rgba(0,20,20,0.35)" size={50} />
      </AbsoluteFill>
    );
  }
  const ocean = at("ocean");
  const fresh = at("fresh");
  return (
    <AbsoluteFill>
      <Water kind="deep" />
      <Camera from={1} to={1.06} dur={rule}>
        <Svg>
          <g opacity={prog(t, 0, 0.3)}>
            <WaterTile x={600} y={460} s={1.2} />
            <Fin x={600} y={430} s={1.1} />
            <text x={600} y={660} textAnchor="middle" fontFamily={FONT.head} fontSize={34} fill={C.white} letterSpacing="0.05em">OCEAN</text>
          </g>
          <g opacity={prog(t, ocean + 0.4, 0.3)}>
            <WaterTile x={1320} y={460} s={1.2} river />
            <Fin x={1320} y={430} s={1.1} opacity={0.5} />
            {t > fresh && <path d="M1250,300 L1390,440" stroke={C.accent} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={`${prog(t, fresh, 0.2)} 1`} />}
            <text x={1320} y={660} textAnchor="middle" fontFamily={FONT.head} fontSize={34} fill={C.white} letterSpacing="0.05em">RIVER</text>
          </g>
        </Svg>
      </Camera>
      <Chip text="SHARKS: OCEAN" t0={ocean} t1={fresh} />
      <Chip text="RIVER: NO SHARKS" t0={fresh} />
    </AbsoluteFill>
  );
};

// S03 — Then something bumps your leg
export const S03: React.FC = () => {
  const { t, at, dur } = useScene();
  const bump = at("bumps");
  const drop = range(t, [0, 0.9], [0, 1], easeInOut);
  const surf = 330 - drop * 520;
  const sharkX = range(t, [0, bump, bump + 2.5, dur], [2300, 1240, 1450, 2100], easeInOut);
  const jolt = t > bump ? Math.exp(-(t - bump) * 4) * Math.sin((t - bump) * 30) : 0;
  const shake = t > bump && t < bump + 0.35 ? 2 : 0;
  const late = at("firm");
  return (
    <AbsoluteFill>
      <Camera from={1} to={t > late ? 1.14 : 1.05} dur={t > late ? dur - late : late} t0={t > late ? late : 0} oy={620} shake={shake}>
        <Water kind="river" surfaceY={surf} rays />
        <Svg>
          <BullShark x={sharkX} y={surf + 760} s={0.95} flip opacity={0.55} color="#2A2A22" belly="#38362C" id="s3" />
          <Swimmer x={960} y={surf} s={0.85} jolt={jolt} />
          <WaterTint y={surf} opacity={0.3} />
          <Rings x={1000} y={surf + 470} t0={bump} n={3} r={180} once />
        </Svg>
      </Camera>
      <Label text="A BUMP." accent t0={at("bump")} pos="bottom" />
    </AbsoluteFill>
  );
};

// S04 — You can't see it
export const S04: React.FC = () => {
  const { t, at, dur } = useScene();
  const d = range(t, [0, dur * 0.8], [0.25, 0.9]);
  return (
    <AbsoluteFill>
      <Camera from={1.1} to={1.2} dur={dur} oy={700}>
        <Water kind="murk" surfaceY={-190} />
        <Svg>
          <Swimmer x={960} y={-190} s={0.85} legsOnly opacity={1} />
          <rect x={0} y={0} width={1920} height={1080} fill="#060402" opacity={d} />
        </Svg>
      </Camera>
      <Chip text="VISIBILITY: ~0" t0={at("anything")} check={false} />
    </AbsoluteFill>
  );
};

// S05 — But it can tell exactly where you are
export const S05: React.FC = () => {
  const { t, at, dur } = useScene();
  const ex = at("exactly");
  const ang = t * 0.5;
  return (
    <AbsoluteFill style={{ background: C.hudBg }}>
      <Camera from={1} to={1.08} dur={dur}>
        <Svg>
          <SonarSweep cx={960} cy={560} r={900} />
          <g opacity={0.95}>
            <Swimmer x={960} y={180} s={0.9} legsOnly skin={C.hud} />
          </g>
          <g transform={`rotate(${(ang * 180) / Math.PI} 960 560)`}>
            <BullShark x={960} y={560 + 420} s={0.45} color="#3E4A4C" belly="#4C5A5C" id="s5" opacity={0.7} />
          </g>
          <HUDBrackets x={820} y={260} w={280} h={300} t0={ex} tag="LOCKED" />
          <Readout label="TRACKING" t0={ex} />
        </Svg>
      </Camera>
      <Label text="IT KNOWS WHERE YOU ARE" accent t0={ex} t1={at("deciding") - 0.15} pos="bottom" />
      <Label text="STILL DECIDING…" t0={at("deciding")} pos="bottom" />
    </AbsoluteFill>
  );
};

// S06 — When most people think of a dangerous shark
export const S06: React.FC = () => {
  const { t, at, dur } = useScene();
  const gw = at("great");
  const card = t >= gw - 0.1;
  return (
    <AbsoluteFill>
      {!card && (
        <FootageSlot slot="S06">
          <Water kind="ocean" rays />
          <Camera from={1} to={1.1} dur={gw}>
            <Svg>
              <GreatWhite x={range(t, [0, gw], [700, 1250])} y={600} s={0.75} lit id="s6a" />
            </Svg>
          </Camera>
        </FootageSlot>
      )}
      {card && (
        <>
          <Water kind="black" />
          <Camera from={1} to={1.06} dur={dur - gw} t0={gw}>
            <div
              style={{
                position: "absolute", left: 960 - 300, top: 300, width: 600, height: 480, borderRadius: 14,
                background: "linear-gradient(180deg,#123542,#0A1F28)", border: "2px solid #2E5462",
                transform: `scale(${0.9 + 0.1 * prog(t, gw, 0.18)})`, opacity: prog(t, gw, 0.15),
              }}
            />
            <Svg>
              <g opacity={prog(t, gw, 0.2)}>
                <GreatWhite x={range(t, [gw, dur], [930, 990])} y={560} s={0.42} lit id="s6b" />
              </g>
            </Svg>
          </Camera>
          <Label text="GREAT WHITE" t0={at("white")} pos={{ x: 960, y: 360 }} size={38} grow={false} />
        </>
      )}
      <Label text="DANGEROUS SHARKS?" t0={at("dangerous")} pos="top" />
    </AbsoluteFill>
  );
};

// S07 — But the bull shark is in a different category
export const S07: React.FC = () => {
  const { t, at, dur } = useScene();
  const cat = at("category");
  const x = range(t, [0, 1.6], [-500, 470], easeInOut) + Math.sin(t * 0.7) * 10;
  return (
    <AbsoluteFill>
      <Water kind="deep" />
      <Camera from={t < cat ? 1 : 1.05} to={t < cat ? 1.04 : 1.1} dur={t < cat ? cat : dur - cat} t0={t < cat ? 0 : cat} ox={500}>
        <Svg>
          <BullShark x={x} y={560} s={0.82} id="s7" />
        </Svg>
      </Camera>
      <ClaimRows rows={[
        { text: "STRONGEST BITE ~(POUND FOR POUND)~", t0: at("strongest") },
        { text: "HUNTS BLIND IN MUD", t0: at("murky") },
      ]} />
    </AbsoluteFill>
  );
};

// S08 — And it can leave the ocean
export const S08: React.FC = () => {
  const { t, at, dur } = useScene();
  const lv = at("leave");
  const turn = lv + 0.6;
  const x = t < turn ? 470 + Math.sin(t * 0.7) * 10 : range(t, [turn, dur], [470, -500], easeInOut);
  return (
    <AbsoluteFill>
      <Water kind="deep" />
      <Camera from={1.1} to={1.14} dur={dur} ox={500}>
        <Svg>
          <BullShark x={x} y={560} s={0.82} id="s8" flip={t >= turn} />
        </Svg>
      </Camera>
      <ClaimRows rows={[
        { text: "STRONGEST BITE ~(POUND FOR POUND)~", t0: -1 },
        { text: "HUNTS BLIND IN MUD", t0: -1 },
        { text: "LEAVES THE OCEAN", t0: lv, accent: true },
      ]} />
    </AbsoluteFill>
  );
};

// S09 — So let's talk about why you'd never want to meet one
export const S09: React.FC = () => {
  const { t, dur } = useScene();
  return (
    <AbsoluteFill>
      <Camera from={1.12} to={1.0} dur={dur} oy={300}>
        <Water kind="river" surfaceY={170} rays />
        <Svg>
          <Swimmer x={960} y={170} s={0.32} />
          <WaterTint y={170} opacity={0.3} />
          <BullShark x={range(t, [0, dur], [1150, 880])} y={830} s={0.62} color="#3B3A33" belly="#5A574C" id="s9" opacity={0.85} />
          <rect x={0} y={170} width={1920} height={1000} fill="#0A0804" opacity={0.25} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};
