import React from "react";
// One file per chapter (ch1.tsx … ch8.tsx), each exporting S01…S54 as React.FC. See example_ch1.tsx for the style.
import * as ch1 from "./ch1";
import * as ch1b from "./ch1b";
import * as ch2 from "./ch2";

const all: Record<string, unknown> = {
  ...ch1,
  ...ch1b,
  ...ch2,
};
export const SCENE_MAP: Record<string, React.FC> = Object.fromEntries(
  Object.entries(all).filter(([k]) => /^S\d+$/.test(k)),
) as Record<string, React.FC>;
