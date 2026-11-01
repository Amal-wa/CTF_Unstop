import React from "react";
import { AbsoluteFill } from "remotion";
import { C, easeInOut, FONT, prog, range, Svg, useScene } from "../lib";
import { Camera, Water } from "../components/bg";
import { BullShark, Swimmer, WaterTint } from "../components/creatures";
import { Label, ListBuilder } from "../components/text";
import { Rings } from "../components/viz";
import { HUDBrackets } from "../components/hud";

const ITEMS = ["SWIM AWAY FAST", "STAY PERFECTLY STILL", "FIGHT", "GET OUT OF THE WATER"];
const ALL = [-1, -1, -1, -1];

/** Full-frame options card (reference "YOUR OPTIONS" screen). */
const Options: React.FC<{ active?: number; struck?: { i: number; t0: number; dim?: boolean }[]; checked?: { i: number; t0: number }; t0?: number; dur?: number }> = ({ active, struck = [], checked, t0 = 0, dur = 3 }) => (
  <AbsoluteFill>
    <Water kind="deep" />
    <Camera from={1} to={1.04} dur={dur} t0={t0}>
      <ListBuilder title="YOUR OPTIONS" items={ITEMS} appear={ALL} active={active} struck={struck} checked={checked} y={300} />
    </Camera>
  </AbsoluteFill>
);

const PREV = (n: number) => Array.from({ length: n }).map((_, i) => ({ i, t0: -1, dim: i === 2 }));

// S38 — So I know the question… what do you actually do?
export const S38: React.FC = () => {
  const { t, at, dur } = useScene();
  const bump = at("bumps");
  const list = at("actually") - 0.3;
  const appear = [0, 1, 2, 3].map((i) => list + i * 0.18);
  return (
    <AbsoluteFill>
      <Camera from={1} to={1.08} dur={dur} oy={300}>
        <Water kind="river" surfaceY={260} rays />
        <Svg>
          <BullShark x={range(t, [0, dur], [80, 300])} y={860} s={0.6} color="#3B3A33" belly="#5A574C" id="s38" opacity={0.75} />
          <Swimmer x={t < list ? 960 : range(t, [list, list + 0.6], [960, 470], easeInOut)} y={260} s={0.8} jolt={t > bump ? Math.exp(-(t - bump) * 4) * Math.sin((t - bump) * 30) : 0} />
          <WaterTint y={260} opacity={0.3} />
          <Rings x={t < list ? 1000 : 510} y={650} t0={bump} n={2} r={110} once />
        </Svg>
      </Camera>
      {t >= list && (
        <div style={{ position: "absolute", left: 900, top: 190, width: 900, height: 640, background: "rgba(4,10,14,0.82)", borderRadius: 16, opacity: prog(t, list, 0.2) }} />
      )}
      <ListBuilder title="YOUR OPTIONS" items={ITEMS} appear={appear.map((a) => (t >= list ? a : 1e9))} x={1350} y={240} />
    </AbsoluteFill>
  );
};

// S39 — Swim away: splashing = struggling fish → dinner bell
export const S39: React.FC = () => {
  const { t, at, dur } = useScene();
  const intro = 1.2;
  const back = dur - 1.3;
  if (t < intro) return <Options active={0} dur={intro} />;
  if (t >= back) return <Options active={-1} struck={[{ i: 0, t0: back + 0.2 }]} t0={back} dur={dur - back} />;
  const sp = at("splashing");
  const turn = range(t, [sp, sp + 1.2], [0, 1], easeInOut);
  return (
    <AbsoluteFill>
      <Camera from={1} to={1.08} dur={back - intro} t0={intro} oy={300}>
        <Water kind="river" surfaceY={300} rays />
        <Svg>
          <Swimmer x={960} y={300} s={0.85} thrash={1} />
          <WaterTint y={300} opacity={0.3} />
          {[0, 1, 2].map((i) => (
            <Rings key={i} x={860 + i * 100} y={300 + 20 * i} t0={intro + i * 0.2} n={3} r={160} color="#E8DCC0" w={3} />
          ))}
          <BullShark x={range(t, [intro, back], [260, 420])} y={range(t, [sp, sp + 1.2], [900, 820])} s={0.75} rot={-22 * turn} id="s39" color="#3E3D35" belly="#6E6B5E" />
        </Svg>
      </Camera>
      <Label text="SPLASHING = STRUGGLING FISH" t0={sp} t1={at("bell") - 0.1} pos="bottom" />
      <Label text="DINNER BELL" accent t0={at("bell")} pos="bottom" />
    </AbsoluteFill>
  );
};

// S40 — Stay perfectly still: it senses your muscles
export const S40: React.FC = () => {
  const { t, at, dur } = useScene();
  const intro = 1.1;
  const back = dur - 1.3;
  if (t < intro) return <Options active={1} struck={PREV(1)} dur={intro} />;
  if (t >= back) return <Options struck={[...PREV(1), { i: 1, t0: back + 0.2 }]} t0={back} dur={dur - back} />;
  const mus = at("muscles");
  return (
    <AbsoluteFill>
      <Camera from={1} to={1.1} dur={back - intro} t0={intro} oy={500}>
        <Water kind="murk" surfaceY={60} />
        <Svg>
          <Swimmer x={960} y={60} s={0.95} frozen />
          <WaterTint y={60} color="#0E0B06" opacity={0.35} />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
            const a = (i / 10) * Math.PI * 2 + t * 0.4;
            const cx = 960 + Math.cos(a) * 170;
            const cy = 430 + Math.sin(a) * 240;
            const j = Math.floor(t * 14 + i) % 3;
            return <path key={i} d={`M${cx},${cy} l ${10 + j * 4},-14 l -6,10 l 16,-16`} stroke={C.accent} strokeWidth={4} fill="none" opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 6 + i))} />;
          })}
          <g transform={`rotate(${(t - intro) * 14} 960 520)`}>
            <BullShark x={960} y={1010} s={0.6} id="s40" color="#3E3D35" belly="#6E6B5E" />
          </g>
          <HUDBrackets x={790} y={200} w={340} h={480} t0={intro + 0.4} tag="TRACKING" />
        </Svg>
      </Camera>
      <Label text="IT SENSES YOUR {MUSCLES}" t0={mus} pos="bottom" />
    </AbsoluteFill>
  );
};

// S41 — Fight: eyes and gills — a last resort, not a plan
export const S41: React.FC = () => {
  const { t, at, dur } = useScene();
  const intro = 0.9;
  const resort = at("resort");
  const back = Math.min(resort - 0.3, dur - 1.0);
  if (t < intro) return <Options active={2} struck={PREV(2)} dur={intro} />;
  if (t >= back) {
    return (
      <AbsoluteFill>
        <Options struck={[...PREV(2), { i: 2, t0: back + 0.2, dim: true }]} t0={back} dur={dur - back} />
        <Label text="LAST RESORT" accent t0={resort} pos="bottom" />
      </AbsoluteFill>
    );
  }
  const eyes = at("eyes");
  const gills = at("gills");
  return (
    <AbsoluteFill>
      <Water kind="deep" />
      <Camera from={1} to={1.06} dur={back - intro} t0={intro}>
        <Svg>
          <g transform="translate(-300,0)">
            <BullShark x={960} y={560} s={1.45} id="s41" />
          </g>
          {t >= eyes && (
            <g opacity={prog(t, eyes, 0.2)}>
              <circle cx={1165} cy={516} r={46} fill="none" stroke={C.accent} strokeWidth={6} />
              <path d="M1165,446 L1165,476 M1165,556 L1165,586 M1095,516 L1125,516 M1205,516 L1235,516" stroke={C.accent} strokeWidth={6} />
              <text x={1165} y={420} textAnchor="middle" fontFamily={FONT.head} fontSize={38} fill={C.accent} letterSpacing="0.05em">EYES</text>
            </g>
          )}
          {t >= gills && (
            <g opacity={prog(t, gills, 0.2)}>
              <ellipse cx={968} cy={586} rx={80} ry={100} fill="none" stroke={C.accent} strokeWidth={6} />
              <text x={968} y={740} textAnchor="middle" fontFamily={FONT.head} fontSize={38} fill={C.accent} letterSpacing="0.05em">GILLS</text>
            </g>
          )}
        </Svg>
      </Camera>
      <Label text="EYES · GILLS" t0={eyes} pos="top" />
    </AbsoluteFill>
  );
};

// S42 — Or get out of the water. Calmly. Steadily.
export const S42: React.FC = () => {
  const { t, at, dur } = useScene();
  const intro = 1.3;
  if (t < intro) return <Options checked={{ i: 3, t0: 0.15 }} struck={[...PREV(3)]} dur={intro} />;
  const p = range(t, [intro, dur - 0.6], [0, 1], easeInOut);
  const sx = 700 + 800 * p;
  const sy = 330 - (p > 0.8 ? (p - 0.8) * 5 * 140 : 0);
  return (
    <AbsoluteFill>
      <Camera from={1} to={1.06} dur={dur - intro} t0={intro} oy={330}>
        <Water kind="river" surfaceY={330} rays />
        <Svg>
          <path d="M1480,330 C1560,250 1680,210 1960,200 L1960,1100 L1600,1100 C1560,800 1520,500 1480,330 Z" fill="#2A2418" />
          <Swimmer x={sx} y={sy} s={0.8} kick={0.6} />
          <WaterTint y={330} opacity={0.3} />
          <BullShark x={range(t, [intro, dur], [700, 120])} y={range(t, [intro, dur], [820, 900])} s={0.6} flip id="s42" color="#3B3A33" belly="#5A574C" opacity={range(t, [intro, dur], [0.8, 0.2])} />
          <path d="M1480,334 L1960,334" stroke="#2A2418" strokeWidth={0} />
        </Svg>
      </Camera>
      <Label text="CALMLY. STEADILY." accent t0={at("calmly")} pos="bottom" />
    </AbsoluteFill>
  );
};

// S43 — The best defense: don't be in its water
export const S43: React.FC = () => {
  const { at, dur } = useScene();
  return (
    <AbsoluteFill>
      <Water kind="black" />
      <Camera from={1} to={1.05} dur={dur}>
        <Label text="THE BEST DEFENSE:" t0={at("best")} pos={{ x: 960, y: 470 }} size={64} />
        <Label text="DON'T BE IN ITS WATER." accent t0={at("water")} pos={{ x: 960, y: 600 }} size={64} />
      </Camera>
    </AbsoluteFill>
  );
};
