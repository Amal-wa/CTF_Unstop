import React from "react";
import { AbsoluteFill } from "remotion";
import { GreenlandShark } from "./components/arctic";

/** Grey-scale Greenland-shark layer for the engraved thumbnail (tools/thumbnail.py adds the engraving). Rising toward the surface, facing left. */
export const ThumbShark: React.FC = () => (
  <AbsoluteFill style={{ background: "transparent" }}>
    <svg width={1280} height={720} viewBox="0 0 1280 720">
      <GreenlandShark x={720} y={500} s={1.15} rot={16} flip id="th" color="#8E8E8E" belly="#D2D2D2" swim={0} still parasite />
    </svg>
  </AbsoluteFill>
);
