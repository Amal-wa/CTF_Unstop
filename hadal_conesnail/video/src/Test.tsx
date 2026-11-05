import React from "react";
import { AbsoluteFill } from "remotion";
import { Svg } from "./lib";
import { Water } from "./components/bg";
import { ConeShell, ConeSnail, FishSchool, Hand, HarpoonTooth, Legs, Shallows, ChemCloud } from "./components/cone";

export const TestA: React.FC = () => (
  <AbsoluteFill>
    <Shallows surfaceY={150} sandY={760} />
    <Svg>
      <Legs x={700} y={790} s={0.9} walk={1} />
      <ConeShell x={1350} y={790} s={1.3} id="t1" />
    </Svg>
  </AbsoluteFill>
);
export const TestB: React.FC = () => (
  <AbsoluteFill>
    <Water kind="deep" />
    <Svg>
      <ConeSnail x={500} y={330} s={1.2} harpoon={1} loaded={1} id="t2" />
      <ConeSnail x={500} y={760} s={1.0} net={1} id="t3" />
      <FishSchool x={1350} y={300} n={6} />
      <ChemCloud x={1100} y={760} t0={-3} r={300} />
      <HarpoonTooth x={1350} y={560} s={0.5} draw={1} glow={1} />
    </Svg>
  </AbsoluteFill>
);
export const TestC: React.FC = () => (
  <AbsoluteFill>
    <Shallows surfaceY={-100} sandY={900} shore={false} />
    <Svg>
      <Hand x={760} y={520} s={1.2} prick={1} itch={1} />
      <Hand x={1400} y={360} s={1.0} rot={180} back curl={0.3} />
      <ConeShell x={1400} y={760} s={1.1} id="t4" />
    </Svg>
  </AbsoluteFill>
);
