import React from "react";
// One file per chapter (ch1.tsx … ch8.tsx), each exporting S01…S54 as React.FC. See example_ch1.tsx for the style.
import * as ch1 from "./ch1";
import * as ch1b from "./ch1b";
import * as ch2 from "./ch2";
import * as ch3 from "./ch3";
import * as ch4 from "./ch4";
import * as ch5 from "./ch5";
import * as ch6 from "./ch6";

const all: Record<string, unknown> = {
  ...ch1,
  ...ch1b,
  ...ch2,
  ...ch3,
  ...ch4,
  ...ch5,
  ...ch6,
};
export const SCENE_MAP: Record<string, React.FC> = Object.fromEntries(
  Object.entries(all).filter(([k]) => /^S\d+$/.test(k)),
) as Record<string, React.FC>;
