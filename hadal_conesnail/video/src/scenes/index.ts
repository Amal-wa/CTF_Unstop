import React from "react";
import * as ch1 from "./ch1";

const all: Record<string, unknown> = { ...ch1 };
export const SCENE_MAP: Record<string, React.FC> = Object.fromEntries(
  Object.entries(all).filter(([k]) => /^S\d\d$/.test(k)),
) as Record<string, React.FC>;
