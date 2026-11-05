import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import footage from "../footage.json";

const FOOT = footage as Record<string, { file: string; trimStart?: number }>;

/**
 * Real-footage slot (spec 4.5). If public/footage/<slot>.mp4 exists (registered in footage.json by tools/footage.py)
 * it plays graded toward the palette; otherwise the flat-animation fallback is shown.
 */
export const FootageSlot: React.FC<React.PropsWithChildren<{ slot: string }>> = ({ slot, children }) => {
  const f = FOOT[slot];
  if (!f) return <>{children}</>;
  return (
    <AbsoluteFill>
      <OffthreadVideo
        src={staticFile(`footage/${f.file}`)}
        startFrom={Math.round((f.trimStart ?? 0) * 30)}
        muted
        style={{ width: "100%", height: "100%", objectFit: "cover", filter: "saturate(0.72) brightness(0.82) contrast(1.05)" }}
      />
      <AbsoluteFill style={{ background: "rgba(4,40,48,0.22)", mixBlendMode: "color" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.7) 100%)" }} />
    </AbsoluteFill>
  );
};
