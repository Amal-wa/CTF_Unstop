import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, easeInOut, FONT, prog, range, Svg, useScene } from "../lib";
import { Camera, Water } from "../components/bg";
import { BullShark } from "../components/creatures";
import { Label } from "../components/text";
import { Rings } from "../components/viz";
import { RiverCross } from "./ch1";
import footage from "../footage.json";

// S51 — We tell ourselves sharks live in the sea (callback to S01)
export const S51: React.FC = () => {
  const { at, dur } = useScene();
  return (
    <AbsoluteFill>
      <Camera from={1} to={1.12} dur={dur} oy={330}>
        <RiverCross surf={330} s={0.85} />
      </Camera>
      <Label text="SHARKS LIVE IN THE {SEA.}" t0={at("sea")} pos="bottom" />
    </AbsoluteFill>
  );
};

// S52 — But somewhere, far up a warm brown river… not looking for you
export const S52: React.FC = () => {
  const { t, at, dur } = useScene();
  const sink = range(t, [0, 2.2], [0, 1], easeInOut);
  const surf = 330 - sink * 900;
  const far = range(t, [1.6, dur], [0, 1]);
  return (
    <AbsoluteFill>
      <Camera from={1.12} to={1.2} dur={dur}>
        <RiverCross surf={surf} s={0.85} />
        <Svg>
          <rect width={1920} height={1080} fill="#050402" opacity={0.25 + far * 0.35} />
          <BullShark x={range(t, [1.2, dur], [1150, 1000])} y={range(t, [1.2, dur], [700, 610])} s={0.7 - 0.45 * far} id="s52" color="#3B3A33" belly="#5A574C" opacity={range(t, [1.2, 2.2, dur - 0.5, dur], [0, 0.9, 0.6, 0.4])} />
        </Svg>
      </Camera>
      <Label text="NOT LOOKING FOR YOU" t0={at("looking")} pos="bottom" />
    </AbsoluteFill>
  );
};

// S53 — If you ever feel a bump, don't wait for the answer
export const S53: React.FC = () => {
  const { at, dur } = useScene();
  return (
    <AbsoluteFill>
      <Water kind="black" />
      <Camera from={1} to={1.05} dur={dur}>
        <Svg>
          <Rings x={960} y={440} t0={at("bump")} n={1} r={260} once w={5} />
        </Svg>
        <Label text="DON'T WAIT FOR THE ANSWER." accent t0={at("answer")} pos={{ x: 960, y: 600 }} size={64} />
      </Camera>
    </AbsoluteFill>
  );
};

// S54 — End screen (style_notes §14)
export const S54: React.FC = () => {
  const { t, at } = useScene();
  const t1 = at("thanks");
  const t2 = at("creature");
  const t3 = at("read") + 1.2;
  const shim = range(t, [t1, t1 + 1.2], [0, 1]);
  const hasLogo = Boolean((footage as Record<string, unknown>)["__logo"]);
  return (
    <AbsoluteFill>
      <Water kind="deep" />
      <Svg>
        <BullShark x={range(t, [0, 14], [-300, 1100])} y={930} s={0.42} id="s54" opacity={0.85} />
      </Svg>
      <div
        style={{
          position: "absolute", left: 117, top: 318, transform: "translateY(-50%)", fontFamily: FONT.head, fontSize: 68, letterSpacing: "0.04em",
          opacity: prog(t, t1, 0.25),
          color: shim < 1 ? `rgb(${Math.round(138 + (238 - 138) * shim)},${Math.round(141 + (234 - 141) * shim)},${Math.round(138 + (224 - 138) * shim)})` : C.white,
        }}
      >
        THANKS FOR WATCHING
      </div>
      {t >= t2 && (
        <div style={{ position: "absolute", left: 116, top: 395, width: 740, height: 157, opacity: prog(t, t2, 0.25), transform: `translateY(${(1 - prog(t, t2, 0.25)) * 10}px)` }}>
          <div style={{ position: "absolute", inset: 0, background: C.bubble, borderRadius: 18, display: "flex", alignItems: "center", paddingLeft: 42, fontFamily: FONT.cap, fontWeight: 600, fontSize: 42, color: C.white }}>
            Which creature next?
          </div>
          <svg width={60} height={40} style={{ position: "absolute", left: 70, top: 155 }}>
            <path d="M0,0 L60,0 L22,38 Z" fill="rgba(27,32,38,0.88)" />
          </svg>
        </div>
      )}
      {t >= t3 - 0.6 && (
        <>
          <div style={{ position: "absolute", left: 1046, top: 288, width: 764, height: 429, border: `3px dashed ${C.dash}`, borderRadius: 10, opacity: prog(t, t3 - 0.6, 0.3) }} />
          <div style={{ position: "absolute", left: 1428, top: 772, transform: "translate(-50%,-50%)", fontFamily: FONT.head, fontSize: 44, letterSpacing: "0.05em", color: C.accent, opacity: prog(t, t3, 0.25) }}>WATCH NEXT</div>
        </>
      )}
      {hasLogo && <Img src={staticFile("logo.png")} style={{ position: "absolute", left: 117, bottom: 70, height: 90 }} />}
    </AbsoluteFill>
  );
};
