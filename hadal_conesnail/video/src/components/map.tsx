import React from "react";
import { GEO } from "../geo";

type Key = keyof typeof GEO;
/** Places a projected map (from tools/geo.py) into a box; children are drawn in map coordinates. */
export const MapView: React.FC<React.PropsWithChildren<{ k: Key; x: number; y: number; w: number; land?: string; sea?: string; stroke?: string; extra?: React.ReactNode }>> = ({
  k, x, y, w, land = "#26343A", sea, stroke = "#3A4A52", children,
}) => {
  const g = GEO[k] as unknown as { w: number; h: number; land?: string; coast?: string };
  const s = w / g.w;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {sea && <rect x={-2000} y={-2000} width={g.w + 4000} height={g.h + 4000} fill={sea} />}
      {g.land && <path d={g.land} fill={land} stroke={stroke} strokeWidth={1.5 / s} />}
      {children}
    </g>
  );
};
export const geo = GEO;
