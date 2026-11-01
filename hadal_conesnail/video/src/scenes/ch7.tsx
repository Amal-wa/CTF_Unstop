import React from "react";
import { AbsoluteFill } from "remotion";
import { C, easeInOut, FONT, prog, range, Svg, useScene } from "../lib";
import { Camera, Particles, Water } from "../components/bg";
import { BullShark, GreatWhite, Swimmer, WaterTint } from "../components/creatures";
import { Caption, Label, Stamp } from "../components/text";
import { IconArray } from "../components/viz";
import { Buildings, Dam, Person, Pipe, Reeds, Roots } from "../components/icons";
import { FootageSlot } from "../components/footage";
import { AerialRiver } from "./ch3";

const MiniShark: React.FC<{ color: string }> = ({ color }) => (
  <path d="M22,0 C20,-6 10,-8 0,-7 L-14,-6 L-22,-12 L-19,0 L-22,12 L-14,6 L0,7 C10,8 20,6 22,0 Z M2,-7 L-4,-14 L-8,-6 Z" fill={color} />
);

// S44 — Easy to decide it's a river monster
export const S44: React.FC = () => {
  const { t, at, dur } = useScene();
  return (
    <AbsoluteFill>
      <Camera from={1} to={1.12} dur={dur} oy={400}>
        <Water kind="river" surfaceY={-20} rays />
        <Svg>
          <BullShark x={range(t, [0, dur], [880, 1000])} y={range(t, [0, dur], [700, 640])} s={1.5} rot={-24} id="s44" color="#4A4A42" belly="#6E6B5E" />
          <rect width={1920} height={1080} fill="#0A0703" opacity={0.18} />
        </Svg>
      </Camera>
      <Stamp text="RIVER MONSTER?" t0={at("monster")} x={1400} y={860} size={70} />
    </AbsoluteFill>
  );
};

// S45 — It's not hunting you: 500+ species, only 3; ~5–10 deaths a year
export const S45: React.FC = () => {
  const { t, at, dur } = useScene();
  const n500 = at("500");
  const three = at("three");
  const year = at("year");
  const together = at("together") - 0.1;
  const hi = [{ i: 87, w: "white", l: "GREAT WHITE" }, { i: 262, w: "tiger", l: "TIGER" }, { i: 413, w: "bull", l: "BULL" }];
  if (t < n500 - 0.2) {
    return (
      <AbsoluteFill>
        <Camera from={1} to={1.06} dur={n500}>
          <Water kind="river" surfaceY={220} rays />
          <Svg>
            <Swimmer x={1300} y={220} s={0.5} />
            <WaterTint y={220} opacity={0.3} />
            <BullShark x={range(t, [0, n500], [900, 200])} y={760} s={0.7} flip id="s45a" color="#45453D" belly="#6E6B5E" />
          </Svg>
        </Camera>
      </AbsoluteFill>
    );
  }
  if (t >= together) {
    return (
      <AbsoluteFill>
        <Water kind="deep" />
        <Camera from={1} to={1.06} dur={dur - together} t0={together}>
          <Svg>
            <g opacity={prog(t, together, 0.3)}>
              <Person x={960} y={470} s={4} color="#B9BDBE" />
            </g>
          </Svg>
          <div style={{ position: "absolute", left: 0, right: 0, top: 660, textAlign: "center", fontFamily: FONT.head, fontSize: 84, color: C.white, letterSpacing: "0.03em", opacity: prog(t, together + 0.2, 0.25) }}>~5–10 / YEAR</div>
        </Camera>
        <Label text="~5–10 DEATHS A {YEAR}" t0={year} pos="bottom" />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Water kind="deep" />
      <Camera from={1} to={1.05} dur={together - n500} t0={n500}>
        <Svg>
          <IconArray n={500} cols={25} x={300} y={250} dx={54} dy={30} t0={n500 - 0.2} fill={1.4} render={(i) => {
            const h = hi.find((q) => q.i === i);
            const on = h && t >= at(h.w);
            return <g transform="scale(1.05)"><MiniShark color={on ? C.accent : "#5E676C"} /></g>;
          }} />
          {hi.map((h) => {
            const tt = at(h.w);
            if (t < tt) return null;
            const x = 300 + (h.i % 25) * 54;
            const y = 250 + Math.floor(h.i / 25) * 30;
            return (
              <g key={h.i} opacity={prog(t, tt, 0.2)}>
                <circle cx={x} cy={y} r={34} fill="none" stroke={C.accent} strokeWidth={4} />
              </g>
            );
          })}
        </Svg>
        {hi.map((h) => (
          <Caption key={h.i} text={h.l} t0={at(h.w)} x={300 + (h.i % 25) * 54} y={250 + Math.floor(h.i / 25) * 30 - 56} size={26} color={C.white} upper />
        ))}
      </Camera>
      <Caption text="EACH ICON = 1 SHARK SPECIES" t0={n500} x={300} y={1000} align="left" size={22} upper />
      <Label text="500+ SPECIES · ONLY {3}" t0={three} pos="top" />
    </AbsoluteFill>
  );
};

// S46 — Now flip it around: people kill ~100 million sharks a year
export const S46: React.FC = () => {
  const { t, at, dur } = useScene();
  const flip = range(t, [0, 0.6], [180, 0], easeInOut);
  const st = at("study");
  const hund = at("100");
  return (
    <AbsoluteFill style={{ background: "#000", perspective: 1800 }}>
      <AbsoluteFill style={{ transform: `rotateY(${flip}deg)`, backfaceVisibility: "hidden" }}>
        <Water kind="deep" />
        <Camera from={1} to={1.05} dur={dur}>
          <Svg>
            <IconArray n={100} cols={20} x={420} y={340} dx={56} dy={78} t0={Math.max(0.6, st)} fill={Math.max(0.8, hund + 1.2 - st)} render={() => (
              <g transform="scale(1.3)"><MiniShark color={C.hud} /></g>
            )} />
          </Svg>
        </Camera>
        <Caption text="EACH ICON = 1,000,000 SHARKS" t0={0.6} x={160} y={1000} align="left" size={22} upper />
        <Caption text="one study · Worm et al. 2013" t0={st} x={1760} y={1000} align="right" size={24} />
        <Label text="PEOPLE KILL {~100,000,000} SHARKS / YEAR" t0={hund} pos="top" size={46} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// S47 — 100 million against 5 to 10
export const S47: React.FC = () => {
  const { t, at, dur } = useScene();
  const ag = at("against");
  const p = prog(t, 0.05, 0.8, easeInOut);
  return (
    <AbsoluteFill>
      <Water kind="black" />
      <Camera from={1} to={1.04} dur={dur}>
        <Svg>
          <line x1={380} x2={1540} y1={930} y2={930} stroke="#5A6266" strokeWidth={2} />
          <rect x={500} y={930 - 760 * p} width={260} height={760 * p} rx={6} fill={C.hud} />
          <rect x={1160} y={928} width={260} height={2} fill={C.white} />
          <text x={630} y={150 + 760 * (1 - p)} textAnchor="middle" fontFamily={FONT.head} fontSize={40} fill={C.white} opacity={p}>~100,000,000</text>
          <text x={1290} y={890} textAnchor="middle" fontFamily={FONT.head} fontSize={40} fill={C.white}>5–10</text>
          <text x={630} y={990} textAnchor="middle" fontFamily={FONT.head} fontSize={24} fill={C.white} letterSpacing="0.05em">SHARKS KILLED BY PEOPLE</text>
          <text x={1290} y={990} textAnchor="middle" fontFamily={FONT.head} fontSize={24} fill={C.white} letterSpacing="0.05em">PEOPLE KILLED BY SHARKS</text>
        </Svg>
      </Camera>
      <Label text="100,000,000 {vs} 5–10" t0={ag} pos={{ x: 1300, y: 330 }} size={56} />
    </AbsoluteFill>
  );
};

/** cross-section of a shallow river mouth: sea left, brown river right, LOW SALT line */
const RiverMouth: React.FC<{ squeeze?: number; young?: boolean; big?: boolean; showLine?: boolean }> = ({ squeeze = 0, young = true, big = true, showLine = true }) => {
  const { t } = useScene();
  return (
    <>
      <Svg>
        <defs>
          <linearGradient id="mouthG" x1="0" x2="1">
            <stop offset="0" stopColor="#0E3446" />
            <stop offset="0.42" stopColor="#123540" />
            <stop offset="0.55" stopColor="#3A3220" />
            <stop offset="1" stopColor="#2B2414" />
          </linearGradient>
        </defs>
        <rect width={1920} height={1080} fill="url(#mouthG)" />
        <rect width={1920} height={140} fill="#2F3034" />
        <path d="M0,980 C400,960 800,940 1100,900 C1400,860 1700,820 1920,800 L1920,1080 L0,1080 Z" fill="#1E1A12" />
        {showLine && (
          <g>
            <line x1={900} x2={900} y1={150} y2={950} stroke={C.white} strokeWidth={4} strokeDasharray="16 16" opacity={0.7} />
            <text x={920} y={210} fontFamily={FONT.head} fontSize={30} fill={C.white} letterSpacing="0.05em">LOW SALT</text>
          </g>
        )}
        {big &&
          [0, 1].map((i) => {
            const x = 600 + Math.sin(t * 0.8 + i * 2) * 60 + i * -120;
            return <GreatWhite key={i} x={x} y={420 + i * 260} s={0.55} id={`bm${i}`} opacity={0.85} />;
          })}
        {young &&
          [0, 1, 2, 3, 4].map((i) => (
            <BullShark key={i} x={1200 + i * 120 + Math.sin(t * 0.7 + i) * 50} y={380 + ((i * 137) % 400)} s={0.22} flip={i % 2 === 0} id={`yg${i}`} color="#5A5A50" belly="#8A877A" />
          ))}
        <Reeds x={1560} y={900} n={8} h={360} />
        <Roots x={1380} y={980} />
        {squeeze > 0 && (
          <g>
            <rect x={1920 - 520 * squeeze} y={0} width={600} height={1080} fill="#1A1712" />
            <rect x={900} y={1080 - 360 * squeeze} width={1100} height={400} fill="#1A1712" />
          </g>
        )}
        <Particles silt seed={4} top={140} />
      </Svg>
    </>
  );
};

// S48 — Born in river mouths; big sharks can't follow
export const S48: React.FC = () => {
  const { t, at, dur } = useScene();
  const foot = Math.min(2.4, at("birth") - 0.2);
  if (t < foot) {
    return (
      <FootageSlot slot="S48">
        <AerialRiver t0={0} mouth />
      </FootageSlot>
    );
  }
  return (
    <AbsoluteFill>
      <Camera from={1} to={1.06} dur={dur - foot} t0={foot}>
        <RiverMouth />
      </Camera>
      <Label text="BORN IN RIVER MOUTHS" t0={at("birth")} t1={at("follow") - 0.1} pos="bottom" />
      <Label text="BIG SHARKS {CAN'T FOLLOW}" t0={at("follow")} pos="bottom" />
    </AbsoluteFill>
  );
};

// S49 — Not a hunting ground: a nursery
export const S49: React.FC = () => {
  const { at, dur } = useScene();
  return (
    <AbsoluteFill>
      <Camera from={1.25} to={1.5} dur={dur} ox={1450} oy={560}>
        <RiverMouth big={false} showLine={false} />
      </Camera>
      <Label text="NOT A HUNTING GROUND" t0={at("hunting")} t1={at("nursery") - 0.1} pos="top" />
      <Label text="A NURSERY" accent t0={at("nursery")} pos="bottom" />
    </AbsoluteFill>
  );
};

// S50 — Nurseries squeezed by dams, pollution, building
export const S50: React.FC = () => {
  const { t, at, dur } = useScene();
  const d = at("dams");
  const sq = range(t, [d, dur], [0, 1], easeInOut);
  return (
    <AbsoluteFill>
      <Camera from={1.2} to={1.1} dur={dur} ox={1450} oy={560}>
        <RiverMouth big={false} showLine={false} squeeze={sq} />
        <Svg>
          <g opacity={prog(t, d, 0.3)}><Dam x={1920 - 520 * sq + 40} y={540} s={1.2} /></g>
          <g opacity={prog(t, at("pollution"), 0.3)}><Pipe x={1260} y={210} s={1.3} /></g>
          <g opacity={prog(t, at("building"), 0.3)}><Buildings x={1500} y={150} s={0.8} /></g>
        </Svg>
      </Camera>
      <Label text="DAMS · POLLUTION · BUILDING" t0={d} pos="bottom" />
    </AbsoluteFill>
  );
};
