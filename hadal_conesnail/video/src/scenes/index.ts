import React from "react";
import * as ch1 from "./ch1";
import * as ch2 from "./ch2";
import * as ch3 from "./ch3";

const all: Record<string, unknown> = { ...ch1, ...ch2, ...ch3 };
export const SCENE_MAP: Record<string, React.FC> = Object.fromEntries(
  Object.entries(all).filter(([k]) => /^S\d\d$/.test(k)),
) as Record<string, React.FC>;
