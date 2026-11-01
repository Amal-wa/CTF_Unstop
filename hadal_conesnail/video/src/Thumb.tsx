import React from "react";
import { AbsoluteFill } from "remotion";
import { BullShark } from "./components/creatures";

/** Grey-scale shark layer for the engraved thumbnail (tools/thumbnail.py adds the engraving). */
export const ThumbShark: React.FC = () => (
  <AbsoluteFill style={{ background: "transparent" }}>
    <svg width={1280} height={720} viewBox="0 0 1280 720">
      <BullShark x={560} y={560} s={1.12} rot={-22} id="th" color="#8E8E8E" belly="#E2E2E2" swim={0} />
    </svg>
  </AbsoluteFill>
);
