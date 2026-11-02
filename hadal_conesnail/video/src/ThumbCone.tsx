import React from "react";
import { AbsoluteFill } from "remotion";
import { ConeShell, Hand } from "./components/cone";

/** grey layers for the engraved thumbnail (tools/thumbnail_cone.py) */
export const ThumbConeLayer: React.FC<{ layer: "shell" | "hand" }> = ({ layer }) => (
  <AbsoluteFill style={{ background: "transparent" }}>
    <svg width={1280} height={720} viewBox="0 0 1280 720" style={{ filter: "grayscale(1) contrast(1.35)" }}>
      {layer === "shell" && <ConeShell x={790} y={500} s={2.15} rot={-8} id="thc" shadow={false} />}
      {layer === "hand" && <Hand x={1130} y={70} s={0.95} rot={208} back curl={0.12} />}
    </svg>
  </AbsoluteFill>
);
