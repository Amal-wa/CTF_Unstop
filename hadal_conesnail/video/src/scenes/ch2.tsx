import React from "react";
import { AbsoluteFill } from "remotion";
import { C, easeInOut, FONT, prog, range, Svg, useScene } from "../lib";
import { Camera, Water } from "../components/bg";
import { BullShark, Fish, GreatWhite, Hammerhead } from "../components/creatures";
import { Caption, Label } from "../components/text";
import { BarCompare, Meter, Ruler } from "../components/viz";
import { Car, Fist, Horse } from "../components/icons";
import { FootageSlot } from "../components/footage";

// S10 — First, the body
export const S10: React.FC = () => {
  const { t, at, dur } = useScene();
  const cut = at("doesn't");
  const fist = at("fist");
  const blunt = at("blunt");
  if (t < cut) {
    return (
      <FootageSlot slot="S10">
        <Water kind="murk" rays />
        <Camera from={1} to={1.08} dur={cut}>
          <Svg>
            <BullShark x={range(t, [0, cut], [700, 1100])} y={560} s={0.85} color="#4A4A42" belly="#7A786C" id="s10a" />
          </Svg>
        </Camera>
      </FootageSlot>
    );
  }
  const zoom = t >= blunt;
  return (
    <AbsoluteFill>
      <Water kind="deep" />
      <Camera from={zoom ? 1.25 : 1} to={zoom ? 1.35 : 1.06} dur={zoom ? dur - blunt : blunt - cut} t0={zoom ? blunt : cut} ox={1300} oy={520}>
        <Svg>
          <BullShark x={860 + Math.sin(t * 0.6) * 8} y={540} s={0.95} id="s10" />
          {t >= fist && (
            <g opacity={prog(t, fist, 0.2)} transform={`translate(1560,330) scale(${0.9 + 0.1 * prog(t, fist, 0.18)})`}>
              <Fist s={1.1} />
            </g>
          )}
          {t >= blunt && <path d="M1440,520 L1560,620" stroke={C.white} strokeWidth={3} opacity={prog(t, blunt, 0.2)} />}
        </Svg>
      </Camera>
      <Label text="SHAPED LIKE A {FIST}" t0={fist} t1={blunt - 0.1} pos="top" />
      <Label text="BLUNT SNOUT" accent t0={blunt} pos={{ x: 1380, y: 840 }} size={50} />
    </AbsoluteFill>
  );
};

// S11 — That's where the name comes from
export const S11: React.FC = () => {
  const { t, at, dur } = useScene();
  const fem = at("females");
  const car = at("car");
  return (
    <AbsoluteFill>
      <Water kind="deep" />
      <Camera from={1} to={1.06} dur={dur} oy={300}>
        <Svg>
          <BullShark x={960 + Math.sin(t * 0.6) * 6} y={290} s={0.95} id="s11" />
          <Ruler x1={430} x2={1490} y={520} t0={fem} label="BIG FEMALES: ~3.5 M" />
          {t >= car && (
            <g transform={`translate(${range(t, [car, car + 0.6], [2400, 960], easeInOut)},850)`}>
              <Car s={3.0} />
            </g>
          )}
        </Svg>
      </Camera>
      <Label text="≈ A SMALL CAR" accent t0={car} pos="top" />
    </AbsoluteFill>
  );
};

// S12 — And then there's the bite (2012 study, bar compare)
export const S12: React.FC = () => {
  const { t, at, dur } = useScene();
  const y12 = at("2012");
  const top = at("top");
  if (t < y12 - 0.05) {
    const open = range(t, [0.3, 0.8], [0, 1]);
    return (
      <AbsoluteFill>
        <Water kind="deep" />
        <Camera from={1.3} to={1.42} dur={y12} ox={1450} oy={560}>
          <Svg>
            <BullShark x={900} y={560} s={1.1} id="s12a" mouthOpen={open} />
          </Svg>
        </Camera>
      </AbsoluteFill>
    );
  }
  const wh = at("white");
  return (
    <AbsoluteFill>
      <Water kind="black" />
      <Camera from={1} to={1.05} dur={dur - y12} t0={y12}>
        <Svg>
          <BarCompare
            x={360} y={760} w={1200} h={470} max={1} barW={170}
            bars={[
              { label: "GREAT WHITE", value: 0.74, t0: at("compared"), icon: <GreatWhite x={0} y={0} s={0.2} id="b1" opacity={t >= wh ? 1 : 0.7} /> },
              { label: "GREAT HAMMERHEAD", value: 0.66, t0: at("compared") + 0.2, icon: <Hammerhead x={0} y={0} s={0.2} id="b2" /> },
              { label: "BULL SHARK", value: 1, t0: top - 1.0, hi: true, icon: <BullShark x={0} y={0} s={0.2} id="b3" /> },
            ]}
          />
        </Svg>
      </Camera>
      <Label text="BITE FORCE ~(POUND FOR POUND)~" pos="top" t0={y12 - 0.05} grow={false} />
      <Caption text="2012 · 13 SPECIES" t0={y12} x={960} y={160} size={26} upper />
      <Label text="#1 POUND FOR POUND" accent t0={top} pos={{ x: 1360, y: 230 }} size={44} />
    </AbsoluteFill>
  );
};

// S13 — For the biggest bull shark in that study (~6,000 N ≈ a large horse)
export const S13: React.FC = () => {
  const { t, at, dur } = useScene();
  const nw = at("newtons");
  const force = at("force");
  const horse = at("horse");
  const press = t >= horse - 0.2;
  return (
    <AbsoluteFill>
      <Water kind="deep" />
      <Camera from={1} to={1.06} dur={dur}>
        <Svg>
          <g transform="translate(-520,40)">
            <BullShark x={900} y={560} s={1.25} id="s13" mouthOpen={press ? 0.15 : range(t, [0, 1], [0.2, 0.6])} />
          </g>
          {!press && <Meter x={1040} y={420} w={700} t0={force} d={Math.max(0.6, nw - force)} to={6000} prefix="~" unit=" N" caption="ESTIMATED · BACK OF THE JAW" />}
          {press && (
            <g transform={`translate(1380,${range(t, [horse - 0.2, horse + 0.5], [-200, 360], easeInOut)})`}>
              <Horse s={1.5} color="#7A6A5E" />
            </g>
          )}
          {press && (
            <g opacity={prog(t, horse + 0.4, 0.2)}>
              <path d="M1380,560 L1380,700" stroke={C.accent} strokeWidth={10} />
              <path d="M1350,690 L1380,740 L1410,690 Z" fill={C.accent} />
            </g>
          )}
        </Svg>
      </Camera>
      {press && <Label text="~6,000 N" t0={horse - 0.2} pos={{ x: 1380, y: 900 }} size={56} grow={false} />}
      <Label text="≈ A LARGE HORSE" accent t0={horse} pos="top" />
    </AbsoluteFill>
  );
};

// S14 — And here's the strange part (way more than it needs)
export const S14: React.FC = () => {
  const { t, at, dur } = useScene();
  const needs = at("needs");
  const why = at("why");
  return (
    <AbsoluteFill>
      <Water kind="deep" />
      <Camera from={1.04} to={1.1} dur={dur}>
        <Svg>
          <g transform="translate(-520,40)">
            <BullShark x={900} y={560} s={1.25} id="s14" mouthOpen={0.4} />
          </g>
          <g opacity={prog(t, 0.6, 0.3)}>
            <Fish x={1180} y={760} s={0.9} flip />
          </g>
          <Meter x={1040} y={420} w={700} t0={-5} d={0.1} to={6000} prefix="~" unit=" N" marker={{ f: 0.06, label: "A FISH", t0: needs - 1.2 }} />
          {t >= why && (
            <text x={1500} y={880} textAnchor="middle" fontFamily={FONT.head} fontSize={180} fill={C.accent} opacity={prog(t, why, 0.12)}>?</text>
          )}
        </Svg>
      </Camera>
      <Label text="WAY MORE THAN IT NEEDS" t0={needs} pos="top" />
      <Label text="WHY?" accent t0={why} pos={{ x: 1200, y: 880 }} size={80} />
    </AbsoluteFill>
  );
};

// S15 — One idea: don't let go
export const S15: React.FC = () => {
  const { t, at, dur } = useScene();
  const clamp = at("mouth");
  const go = at("go");
  const sx = range(t, [clamp - 1.6, clamp], [-300, 760], easeInOut);
  const open = t < clamp - 0.15 ? range(t, [clamp - 1.0, clamp - 0.3], [0, 1]) : t < clamp ? range(t, [clamp - 0.15, clamp], [1, 0]) : 0;
  const tight = t >= clamp;
  return (
    <AbsoluteFill>
      <Camera from={tight ? 1.35 : 1} to={tight ? 1.45 : 1.08} dur={tight ? dur - clamp : clamp} t0={tight ? clamp : 0} ox={1200} oy={560} shake={t > clamp && t < clamp + 0.25 ? 3 : 0}>
        <Water kind="murk" />
        <Svg>
          {t < clamp && <Fish x={1220 + Math.sin(t * 3) * 60} y={560 + Math.cos(t * 2.3) * 30} s={1.1} color="#8C8A78" />}
          <BullShark x={sx} y={600} s={1.0} id="s15" color="#3E3D35" belly="#6E6B5E" mouthOpen={open} />
          <rect x={0} y={0} width={1920} height={1080} fill="#040301" opacity={0.35} />
        </Svg>
      </Camera>
      <Label text="ONE IDEA:" t0={at("idea")} pos="top" />
      <Label text="DON'T LET GO" accent t0={go} pos="bottom" />
    </AbsoluteFill>
  );
};
